(() => {
  const Z = globalThis.Zoomies,
    key = 'zoomies.save.v1';
  const validTime = (x) => typeof x === 'number' && isFinite(x) && x > 0;
  const medals = ['–', 'Bronze', 'Silber', 'Gold'];
  const outfits = [
    'Ohne Extras',
    'General Ted',
    'Sonnenbrille',
    'Büro-Ted',
    'Weihnachts-Ted',
    'Rennfahrer',
    'Burger-Mütze',
  ];
  function wardrobe(save) {
    const won = save.entries.filter((e) => e?.medal).length;
    const gold = save.entries.filter((e) => e?.medal === 3).length;
    const chaos = save.entries.filter((e) => e?.chaosMedal).length;
    return [
      ['Ted', true, 'British Shorthair'],
      ['Mandarine', won >= 1, '1 Medaille'],
      ['Minze', gold >= 3, '3 Goldmedaillen'],
      ['Mitternacht', chaos >= 3, '3 Schadensziele'],
      ['Sternenstaub', won === 32, '32 Medaillen'],
    ];
  }
  // Old paths are in another coordinate system. Leave their keys in place.
  function ghostKey(e, id) {
    if (e.momentum?.time) return 'zoomies.ghost.routes.' + id;
    return (e.classic?.time ? 'zoomies.ghost.momentum.' : 'zoomies.ghost.') + id;
  }
  function read(storage, reduced) {
    const save = {
      version: 1,
      layout: 3,
      skin: 0,
      outfit: 0,
      unlocked: 0,
      entries: [],
      endless: 0,
      scatter: 0,
      music: true,
      effects: true,
      reduced,
      ghost: true,
      touch: false,
      voices: true,
    };
    try {
      const raw = storage.getItem(key);
      if (!raw) return save;
      const data = JSON.parse(raw);
      if (data?.version !== 1 || !Array.isArray(data.entries)) throw Error('save');
      for (const flag of ['music', 'effects', 'reduced', 'ghost', 'touch', 'voices'])
        if (typeof data[flag] === 'boolean') save[flag] = data[flag];
      for (const [i, e] of data.entries.slice(0, 32).entries())
        if (e) {
          const entry = (save.entries[i] = {
            paws: [1, 2, 3].includes(e.paws) ? e.paws : 0,
            photo: e.photo === true,
            yarn: e.yarn === true,
          });
          for (const mode of ['time', 'campaign']) {
            if (data.layout === 3 && validTime(e[mode])) entry[mode] = e[mode];
            const previous = data.layout === 2 ? e[mode] : e.momentum?.[mode];
            if (validTime(previous)) (entry.momentum ??= {})[mode] = previous;
            const old = data.layout >= 2 ? e.classic?.[mode] : e[mode];
            if (validTime(old)) (entry.classic ??= {})[mode] = old;
          }
          for (const metric of ['points', 'peak', 'damage', 'gold', 'medal', 'chaosMedal'])
            if (Number.isSafeInteger(e[metric]) && e[metric] > 0)
              entry[metric] = ['medal', 'chaosMedal'].includes(metric) ? Math.min(e[metric], 3) : e[metric];
          entry.clean = e.clean === true;
          if (Array.isArray(e.routes)) {
            entry.routes = Z.routeKeys(i).filter((key) => e.routes.includes(key));
          }
        }
      if (Number.isInteger(data.skin) && wardrobe(save)[data.skin]?.[1]) save.skin = data.skin;
      if (Number.isInteger(data.outfit) && outfits[data.outfit]) save.outfit = data.outfit;
      if (Number.isInteger(data.unlocked)) save.unlocked = Z.clamp(data.unlocked, 0, 31);
      if (Number.isSafeInteger(data.scatter) && data.scatter > 0) save.scatter = data.scatter;
      if (Number.isSafeInteger(data.endless) && data.endless > 0) save.endless = data.endless;
    } catch {
      try {
        const raw = storage.getItem(key);
        if (raw) storage.setItem(key + '.backup.' + Date.now(), raw);
      } catch {}
    }
    return save;
  }
  function write(storage, data) {
    try {
      storage.setItem(key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
  function result(storage, save, m) {
    const id = m.level.id,
      mode = m.mode;
    let record = false,
      ghostFailed = false;
    const before = wardrobe(save);
    if (mode === 'endless') {
      const key = m.loseAll ? 'scatter' : 'endless';
      save[key] = Math.max(save[key], Math.floor(m.p.x / 10));
    }
    if (mode === 'campaign' || mode === 'time' || mode === 'damage') {
      const entry = (save.entries[id] ??= { paws: 0 });
      const r = Z.rating(m);
      if (m.done && m.map.branch) {
        const route = '' + m.map.branch.i + m.map.branch.j;
        entry.routes = Z.routeKeys(id).filter((key) => key === route || entry.routes?.includes(key));
      }
      entry.peak = Math.max(entry.peak || 0, Math.round(m.peak * 0.1));
      entry.points = Math.max(entry.points || 0, m.points);
      entry.gold = Math.max(entry.gold || 0, m.gold);
      entry.clean ||= r.clean;
      if (mode === 'damage') {
        record = m.damage > (entry.damage || 0);
        entry.damage = Math.max(entry.damage || 0, m.damage);
        entry.chaosMedal = Math.max(entry.chaosMedal || 0, r.medal);
      } else entry.medal = Math.max(entry.medal || 0, r.medal);
      if (mode === 'campaign') {
        save.unlocked = Math.max(save.unlocked, Math.min(id + 1, 31));
        entry.paws = Math.max(entry.paws, r.paws);
        entry.photo ||= !!m.photo;
        entry.yarn ||= !!m.yarn;
      }
      if (mode !== 'damage' && (!entry[mode] || m.time < entry[mode])) {
        record = true;
        entry[mode] = m.time;
        if (mode === 'time')
          try {
            storage.setItem(ghostKey(entry, id), JSON.stringify({ time: m.time, path: m.record }));
          } catch {
            ghostFailed = true;
          }
      }
    }
    const unlocked = wardrobe(save)
      .filter((v, i) => v[1] && !before[i][1])
      .map((v) => v[0]);
    return { record, saved: write(storage, save), unlocked, ghostFailed };
  }
  function ghost(storage, save, id) {
    if (!save.ghost || !save.entries[id]?.time) return;
    try {
      const g = JSON.parse(storage.getItem(ghostKey(save.entries[id], id)));
      if (
        g?.time === save.entries[id]?.time &&
        Array.isArray(g?.path) &&
        g.path.length <= 7200 &&
        g.path.every((r) => Array.isArray(r) && r.length === 8 && r.every(Number.isFinite))
      )
        return g.path;
    } catch {}
  }
  Object.assign(Z, { read, write, result, ghost, medals, wardrobe, outfits });
})();

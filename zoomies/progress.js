(() => {
  const Z = globalThis.Zoomies,
    key = 'zoomies.save.v1';
  const validTime = (x) => typeof x === 'number' && isFinite(x) && x > 0;
  function read(storage, reduced) {
    const save = {
      version: 1,
      unlocked: 0,
      entries: [],
      endless: 0,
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
          for (const mode of ['time', 'campaign']) if (validTime(e[mode])) entry[mode] = e[mode];
        }
      if (Number.isInteger(data.unlocked)) save.unlocked = Z.clamp(data.unlocked, 0, 31);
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
    let record = false;
    if (mode === 'endless') save.endless = Math.max(save.endless, Math.floor(m.p.x / 10));
    if (mode === 'campaign' || mode === 'time') {
      const entry = (save.entries[id] ??= { paws: 0 });
      if (mode === 'campaign') {
        save.unlocked = Math.max(save.unlocked, Math.min(id + 1, 31));
        entry.paws = Math.max(entry.paws, Z.rating(m).paws);
        entry.photo ||= !!m.photo;
        entry.yarn ||= !!m.yarn;
      }
      if (!entry[mode] || m.time < entry[mode]) {
        record = true;
        entry[mode] = m.time;
        if (mode === 'time')
          try {
            storage.setItem('zoomies.ghost.' + id, JSON.stringify({ time: m.time, path: m.record }));
          } catch {}
      }
    }
    return { record, saved: write(storage, save) };
  }
  function ghost(storage, save, id) {
    if (!save.ghost) return;
    try {
      const g = JSON.parse(storage.getItem('zoomies.ghost.' + id));
      if (
        g?.time === save.entries[id]?.time &&
        Array.isArray(g?.path) &&
        g.path.every((r) => Array.isArray(r) && r.length === 4 && r.every(Number.isFinite))
      )
        return g.path;
    } catch {}
  }
  Object.assign(Z, { read, write, result, ghost });
})();

'use strict';
ST.storage = (() => {
  const key = 'serious-ted-v1',
    fallback = {};
  function valid(k, value, def) {
    if (value == null) return def;
    if (k === 'save') {
      const p = value.p;
      if (
        !Number.isInteger(value.id) ||
        !ST.missions[value.id] ||
        !Number.isInteger(value.area) ||
        value.area < 0 ||
        value.area > 2 ||
        !p ||
        !ST.weapons[p.weapon] ||
        !Array.isArray(p.ammo) ||
        !Array.isArray(p.owned) ||
        !Array.isArray(value.rooms) ||
        value.rooms.length !== 5 ||
        !value.rooms.every(Array.isArray) ||
        !Array.isArray(value.items) ||
        !Array.isArray(value.log) ||
        ![p.x, p.y, p.z, p.hp, value.time, value.score].every(Number.isFinite)
      )
        return def;
    }
    if (k === 'victories' && !Array.isArray(value)) return def;
    if (k === 'scores')
      return Array.isArray(value)
        ? value.filter(
            (s) =>
              s && ST.missions[s.id] && Number.isFinite(s.score) && Number.isFinite(s.time) && Number.isFinite(s.round),
          )
        : def;
    if (k === 'finds' && (!Object.values(value).every(Array.isArray) || typeof value !== 'object')) return def;
    return value;
  }
  function read(k, def) {
    if (Object.prototype.hasOwnProperty.call(fallback, k)) return valid(k, fallback[k], def);
    try {
      return valid(k, JSON.parse(localStorage.getItem(key + k)), def);
    } catch {
      return def;
    }
  }
  function write(k, value) {
    fallback[k] = value;
    try {
      localStorage.setItem(key + k, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
  function record(g) {
    const scores = read('scores', []),
      entry = {
        mode: g.mode,
        id: g.id,
        score: g.score,
        kills: g.kills,
        round: g.round,
        time: Math.floor(g.time),
        difficulty: g.difficulty,
      };
    scores.push(entry);
    scores.sort((a, b) => b.score - a.score);
    write(
      'scores',
      scores.filter((s, i) => scores.slice(0, i).filter((a) => a.mode === s.mode).length < 10),
    );
  }
  return { read, write, record };
})();

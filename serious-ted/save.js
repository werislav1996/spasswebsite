'use strict';
ST.storage = (() => {
  const key = 'serious-ted-v1',
    fallback = {};
  function read(k, def) {
    if (Object.prototype.hasOwnProperty.call(fallback, k)) return fallback[k] ?? def;
    try {
      return JSON.parse(localStorage.getItem(key + k)) ?? def;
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

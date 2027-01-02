/* Keep the original key untouched. A partially written v2 must not wipe a valid v1. */
(() => {
  'use strict';
  const key = 'tedple-run.save.v2';
  const previousKey = 'tedple-run.save.v1';
  const prices = [100, 250];
  const kinds = ['magnet', 'ghost', 'boost', 'can'];
  const count = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
  const valid = (v) => v && typeof v === 'object' && !Array.isArray(v);
  function read(storage, collarCount, reduced) {
    const data = {
      version: 2,
      classic: 0,
      strict: 0,
      best: 0,
      bank: 0,
      runs: 0,
      owned: [0],
      collar: 0,
      music: true,
      effects: true,
      hints: true,
      buttons: false,
      motion: !reduced,
      levels: { magnet: 0, ghost: 0, boost: 0, can: 0 },
    };
    let writable = true;
    try {
      const saved = storage.getItem(key);
      let current;
      if (saved !== null) {
        try {
          current = JSON.parse(saved);
          if (!valid(current) || current.version !== 2) throw new Error('Unknown save format');
        } catch {
          try {
            storage.setItem(key + '.backup.' + Date.now(), saved);
          } catch {
            writable = false;
          }
          current = null;
        }
      }
      let v = current;
      if (!v) {
        const old = storage.getItem(previousKey);
        // A broken legacy save remains available for manual recovery.
        // It must not prevent writing a new, independent v2 slot.
        try {
          v = JSON.parse(old);
        } catch {
          v = null;
        }
      }
      if (valid(v)) {
        data.classic = count(current ? v.classic : v.best);
        data.strict = count(v.strict);
        data.best = current ? count(v.best) : 0;
        data.runs = count(v.runs);
        data.bank = count(v.bank);
        if (Array.isArray(v.owned)) {
          for (let i = 1; i < collarCount; i++) if (v.owned.includes(i)) data.owned.push(i);
        }
        if (data.owned.includes(v.collar)) data.collar = v.collar;
        for (const field of ['music', 'effects', 'hints', 'buttons', 'motion']) {
          if (typeof v[field] === 'boolean') data[field] = v[field];
        }
        if (current && valid(v.levels)) {
          for (const kind of kinds) data.levels[kind] = Math.min(2, count(v.levels[kind]));
        }
      }
    } catch {
      writable = false;
    }
    function persist() {
      if (writable)
        try {
          storage.setItem(key, JSON.stringify(data));
        } catch {
          writable = false;
        }
      return writable;
    }
    return { data, persist };
  }
  function upgrade(data, kind) {
    if (!kinds.includes(kind)) return false;
    const cost = prices[data.levels[kind]];
    if (!cost || data.bank < cost) return false;
    data.bank -= cost;
    data.levels[kind]++;
    return true;
  }
  const api = { read, upgrade, prices, kinds };
  if (typeof window !== 'undefined') window.TedProgress = api;
  if (typeof module !== 'undefined') module.exports = api;
})();

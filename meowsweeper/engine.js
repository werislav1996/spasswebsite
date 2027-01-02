/* The same rules run in the browser, generator worker and Node checks. */
(function (root) {
  'use strict';

  const presets = [[9, 9, 10], [16, 16, 40], [30, 16, 99]];
  function valid(w, h, count) {
    return [w, h, count].every(Number.isInteger) && w >= 3 && w <= 40 &&
      h >= 3 && h <= 30 && count > 0 && count < w * h;
  }

  function board(w, h, count, mask) {
    if (!valid(w, h, count)) throw RangeError('Ungültiges Spielfeld');
    const cells = [], near = Array(w * h).fill(null);
    for (let i = 0; i < near.length; i++) {
      if (mask && mask[Math.floor(i / w)]?.[i % w] !== '#') continue;
      cells.push(i);
      near[i] = [];
    }
    if (count >= cells.length) throw RangeError('Zu viele Katzen');
    for (const i of cells) {
      const x = i % w, y = Math.floor(i / w);
      for (let row = Math.max(0, y - 1); row <= Math.min(h - 1, y + 1); row++) {
        for (let col = Math.max(0, x - 1); col <= Math.min(w - 1, x + 1); col++) {
          const j = row * w + col;
          if (i !== j && near[j]) near[i].push(j);
        }
      }
    }
    return { w, h, count, near, cells };
  }

  function random(seed) {
    let state = 2166136261;
    for (const ch of String(seed)) state = Math.imul(state ^ ch.charCodeAt(0), 16777619);
    return () => {
      let a = state = (state + 0x6D2B79F5) | 0;
      a = Math.imul(a ^ (a >>> 15), 1 | a);
      a ^= a + Math.imul(a ^ (a >>> 7), 61 | a);
      return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
    };
  }

  function place(b, first, rng = Math.random) {
    if (!b.near[first]) throw RangeError('Ungültiger Start');
    const protect = b.cells.length - b.count > b.near[first].length;
    const pool = b.cells.filter(i => i !== first && (!protect || !b.near[first].includes(i)));
    for (let i = 0; i < b.count; i++) {
      const pick = i + Math.floor(rng() * (pool.length - i));
      [pool[i], pool[pick]] = [pool[pick], pool[i]];
    }
    return pool.slice(0, b.count);
  }

  // Sole interface to a hidden layout during a simulation. One ordinary reveal at a time.
  function makeReveal(b, positions) {
    const cats = new Set(positions);
    if (cats.size !== b.count || positions.some(i => !b.near[i])) throw RangeError('Ungültige Belegung');
    return i => cats.has(i) ? 9 : b.near[i].reduce((n, j) => n + Number(cats.has(j)), 0);
  }

  function round(b, start = null) {
    if (start !== null && !b.near[start]) throw RangeError('Ungültiger Start');
    return { b, start, layout: null, shown: Array(b.w * b.h).fill(-1), flags: new Set(), questions: new Set(),
      status: 'ready', hit: null, opened: 0, elapsed: 0, since: null };
  }

  function elapsed(g, now = Date.now()) {
    return g.elapsed + (g.since === null ? 0 : Math.max(0, now - g.since));
  }

  function pause(g, now = Date.now()) {
    g.elapsed = elapsed(g, now);
    g.since = null;
  }

  function playable(g, i) {
    return !!g.b.near[i] && (g.status === 'ready' || g.status === 'playing');
  }

  function begin(g, now = Date.now()) {
    if (g.status === 'ready') g.status = 'playing';
    if (g.status === 'playing' && g.since === null) g.since = now;
  }

  function mark(g, i, now, questions = false) {
    if (!playable(g, i) || g.shown[i] >= 0 || (g.start === i && !g.layout)) return false;
    begin(g, now);
    if (g.flags.delete(i)) {
      if (questions) g.questions.add(i);
    } else if (!g.questions.delete(i) || !questions) g.flags.add(i);
    return true;
  }

  function canOpen(g, i) {
    return playable(g, i) && !g.flags.has(i) &&
      (g.layout || g.start === null || g.start === i) && g.shown[i] !== 0;
  }

  // A second click on an open number is a chord. A bad flag can really lose the round.
  function open(g, i, layout = null, now = Date.now()) {
    if (!canOpen(g, i)) return [];
    const { b, flags, shown } = g;
    let queue = [i];
    if (shown[i] > 0) {
      if (b.near[i].filter(j => flags.has(j)).length !== shown[i]) return [];
      queue = b.near[i].filter(j => shown[j] < 0 && !flags.has(j));
      if (!queue.length) return [];
    }
    begin(g, now);
    if (!g.layout) {
      const positions = layout ?? place(b, i);
      if (positions.includes(i)) throw RangeError('Unsicherer Start');
      g.layout = Object.freeze(positions.slice());
    }
    const reveal = makeReveal(b, g.layout), changed = [];
    for (const j of queue) {
      if (shown[j] >= 0 || flags.has(j)) continue;
      g.questions.delete(j);
      const n = reveal(j);
      if (n === 9) {
        g.hit = j;
        g.status = 'lost';
        break;
      }
      changed.push(j);
      g.opened++;
      shown[j] = n;
      if (!n) queue.push(...b.near[j]);
    }
    if (g.status !== 'lost' && g.opened === b.cells.length - b.count) {
      g.status = 'won';
      g.questions.clear();
      g.flags = new Set(g.layout);
    }
    if (g.status !== 'playing') pause(g, now);
    return changed;
  }

  function snapshot(g, now) {
    return { flags: [...g.flags], questions: [...g.questions], layout: g.layout, open: g.b.cells.filter(i => g.shown[i] >= 0),
      elapsed: elapsed(g, now) };
  }

  function restore(b, start, save, now = Date.now()) {
    const g = round(b, start);
    if (!save || !Array.isArray(save.flags) || !Array.isArray(save.open) ||
        !Number.isFinite(save.elapsed) || save.elapsed < 0) return g;
    try {
      if (save.layout) {
        const reveal = makeReveal(b, save.layout);
        if (start !== null && !save.open.includes(start)) return g;
        g.layout = Object.freeze(save.layout.slice());
        for (const i of save.open) {
          if (!b.near[i] || g.shown[i] !== -1 || reveal(i) > 8) throw Error();
          g.shown[i] = reveal(i);
          g.opened++;
        }
        if (!g.opened || g.opened >= b.cells.length - b.count) throw Error();
      } else if (save.open.length) return g;
      for (const i of save.flags) {
        if (!b.near[i] || g.shown[i] >= 0 || start === i) throw Error();
        g.flags.add(i);
      }
      for (const i of save.questions || []) {
        if (!Number.isInteger(i) || !b.near[i] || g.shown[i] >= 0 || start === i || g.flags.has(i)) throw Error();
        g.questions.add(i);
      }
      g.elapsed = save.elapsed;
      begin(g, now);
      return g;
    } catch {
      return round(b, start);
    }
  }

  function dateKey(d = new Date()) {
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0')].join('-');
  }

  function daily(key) {
    const b = board(12, 12, 23), seed = 'meow-day-v1/' + key;
    const rng = random(seed);
    return { b, seed, start: (3 + Math.floor(rng() * 6)) * b.w + 3 + Math.floor(rng() * 6) };
  }

  function streak(wins, today = new Date()) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
    if (!wins[dateKey(day)]) day.setDate(day.getDate() - 1);
    let n = 0;
    while (wins[dateKey(day)]) { n++; day.setDate(day.getDate() - 1); }
    return n;
  }

  root.Meow = { presets, valid, board, random, place, makeReveal, round, elapsed, pause, begin,
    mark, canOpen, open, snapshot, restore, dateKey, daily, streak };
  if (typeof module !== 'undefined') module.exports = root.Meow;
})(globalThis);

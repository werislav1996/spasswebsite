/* Deduction has no access to flags or the layout. Each constraint means
   "exactly n of these still-unknown cells contain a cat". */
(function (root) {
  'use strict';
  const M = root.Meow;

  function infer(b, shown, known) {
    const rules = [], seen = new Set(), moves = new Map();
    function add(cells, n, clues, type) {
      if (!cells.length) return;
      const id = cells.join(',');
      if (seen.has(id)) return;
      seen.add(id);
      if (n === 0 || n === cells.length) {
        for (const at of cells) if (!moves.has(at)) {
          moves.set(at, { at, cat: n > 0, cells, clues, type });
        }
      } else rules.push({ cells, n, clues, type });
    }
    const unknown = [];
    for (const i of b.cells) {
      if (shown[i] < 0) {
        if (!known.has(i)) unknown.push(i);
        continue;
      }
      const cells = [];
      let n = shown[i];
      for (const j of b.near[i]) {
        if (known.has(j)) n--;
        else if (shown[j] < 0) cells.push(j);
      }
      add(cells, n, [i], 'number');
    }
    const left = b.count - known.size;
    add(unknown, left, [], 'total');
    if (moves.size) return [...moves.values()];

    // A local constraint can exhaust all cats (or safe cells) outside it.
    // Index small constraints by cell so disjoint pairs never need comparison.
    const links = new Map();
    const limit = rules.length + 200;
    for (let i = 0; i < rules.length && i < limit; i++) {
      const a = rules[i];
      if (a.type === 'total') continue;
      if (left === a.n || left - a.n === unknown.length - a.cells.length) {
        add(unknown.filter(j => !a.cells.includes(j)), left - a.n, a.clues, 'total');
        if (moves.size) break;
      }
      const peers = new Set();
      for (const j of a.cells) {
        if (!links.has(j)) links.set(j, []);
        const group = links.get(j);
        for (const peer of group) peers.add(peer);
        group.push(a);
      }
      for (const p of peers) {
        // If A and B overlap, bound cats in A ∩ B from both sides.
        // When the bounds coincide, A\B, B\A and A ∩ B are all exact.
        const common = a.cells.filter(j => p.cells.includes(j));
        const min = Math.max(0, a.n - a.cells.length + common.length,
          p.n - p.cells.length + common.length);
        const max = Math.min(common.length, a.n, p.n);
        if (min !== max) continue;
        const clues = [...new Set([...a.clues, ...p.clues])];
        const kind = common.length === Math.min(a.cells.length, p.cells.length) ? 'subset' : 'overlap';
        add(a.cells.filter(j => !p.cells.includes(j)), a.n - min, clues, kind);
        add(p.cells.filter(j => !a.cells.includes(j)), p.n - min, clues, kind);
        add(common, min, clues, kind);
        if (moves.size || rules.length >= limit) break;
      }
      if (moves.size) break;
    }
    return [...moves.values()];
  }

  // A replay can only call reveal(i) for the given start and proven-safe cells.
  function solve(b, start, reveal) {
    const shown = Array(b.w * b.h).fill(-1), known = new Set();
    let next = [{ at: start, cat: false }], opened = 0;
    while (next.length) {
      for (const { at, cat } of next) {
        if (cat) known.add(at);
        else {
          const value = reveal(at);
          if (value < 0 || value > 8) return false;
          shown[at] = value;
          opened++;
        }
      }
      if (opened === b.cells.length - b.count) return true;
      next = infer(b, shown, known);
    }
    return false;
  }

  function hint(b, shown, flags) {
    const known = new Set();
    let flagMove, moves;
    do {
      moves = infer(b, shown, known);
      const safe = moves.find(m => !m.cat);
      if (safe) return { ...safe, known: [...known] };
      for (const m of moves) {
        if (!flagMove && !flags.has(m.at)) flagMove = { ...m, known: [...known] };
        known.add(m.at);
      }
    } while (moves.length);
    return flagMove;
  }

  // Finite, reproducible sequence. Daily puzzles never depend on machine speed.
  function* candidates(b, first, seed, attempts = 400) {
    const rng = M.random(seed);
    for (let i = 0; i < attempts; i++) yield M.place(b, first, rng);
    // Dense custom boards rarely work with uniform placement. Try contiguous
    // banks along the far edge, still requiring a full proof before acceptance.
    const x = first % b.w, y = Math.floor(first / b.w);
    const protect = b.cells.length - b.count > b.near[first].length;
    const pool = b.cells.filter(i => first !== i && (!protect || !b.near[first].includes(i)));
    // Keep the day-v1 sequence intact. For dense custom boards grow a
    // safe area with four independent slopes and an irregular shoreline.
    if (b.count * 3 >= b.cells.length && !String(seed).startsWith('meow-day-v1/')) {
      for (let n = 0; n < 40; n++) {
        const slopes = Array.from({length:4}, () => .35 + 1.6 * rng());
        const score = pool.map(i => {
          const dx = i % b.w - x, dy = Math.floor(i / b.w) - y;
          return {i, d: Math.abs(dx) * slopes[dx < 0 ? 0 : 1] +
            Math.abs(dy) * slopes[dy < 0 ? 2 : 3] + rng() * 1.6};
        });
        yield score.sort((a,c) => c.d - a.d).slice(0,b.count).map(cell => cell.i);
      }
    }
    for (const [sx, sy] of [[1, 1], [2, 1], [1, 2], [5, 1], [1, 5], [0, 1], [1, 0]]) {
      const distance = i => sx * Math.abs(x - i % b.w) + sy * Math.abs(y - Math.floor(i / b.w));
      yield pool.slice().sort((a, c) => distance(c) - distance(a)).slice(0, b.count);
    }
  }

  function generate(b, first, seed, attempts) {
    for (const layout of candidates(b, first, seed, attempts)) {
      if (solve(b, first, M.makeReveal(b, layout))) return layout;
    }
    return null;
  }
  Object.assign(M, { infer, solve, hint, candidates, generate });
  if (typeof module !== 'undefined') module.exports = M;
})(globalThis);

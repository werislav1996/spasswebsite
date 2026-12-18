// Offline search only. Each branch is a fresh replay prefix followed by actual controls.
// No movement commands, course shortcuts or checkpoint resets.
const { tracks, bikes } = require('../trials-and-errors/tracks.js');
const { create, step } = require('../trials-and-errors/physics.js');
const fs = require('node:fs');
const copy = (s) => ({
  ...s,
  wheels: s.wheels.map((w) => ({ ...w })),
  stats: { ...s.stats },
  splits: [...s.splits],
});
const choices = [
  [1, 0, 0],
  [1, 0, 1],
  [1, 0, -1],
  [0, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
  [0, 0, -1],
  [0.6, 0, 0],
  [0.6, 0, 1],
  [1, 0, 0.45],
  [1, 0, -0.35],
];
function solve(t, b, width, span, wait = 0, task = false, checkpoint = 0, cap = 40) {
  let beam = [{ s: create(t, b), keys: [], cost: 0 }];
  if (checkpoint) {
    beam[0].s.cp = checkpoint;
    require('../trials-and-errors/physics.js').reset(beam[0].s);
  }
  for (let k = 0; k < wait; k++) step(beam[0].s, 0, 1, 0);
  for (let i = 0; i < 15500 / span; i++) {
    const next = [];
    for (const { s, keys, cost } of beam) {
      for (const [k, cmd] of choices.entries()) {
        const a = copy(s);
        for (let j = 0; j < span && !a.finished && !a.wreck; j++) step(a, ...cmd);
        if (
          a.wreck ||
          (task === 'lower' && a.choice === 1) ||
          (task === true && t.zones.some((z) => !(a.hits & z.star) && a.x > z.X + 2))
        )
          continue;
        const path = keys.concat(k);
        if (a.finished) {
          if ((task === true && !a.reward) || (task === 'platin' && !a.tech && t.id)) continue;
          const seq = [];
          for (const id of path) {
            if (seq.at(-1)?.[1] === id) seq.at(-1)[0] += span;
            else seq.push([span, id]);
          }
          seq.at(-1)[0] -= wait + path.length * span - a.ticks;
          return {
            id: t.id,
            bonus: !!a.reward,
            lane: a.choice,
            bike: bikes.indexOf(b),
            ticks: a.ticks,
            seq: [...(wait ? [[wait, 0, 1, 0]] : []), ...seq.map(([n, id]) => [n, ...choices[id]])],
          };
        }
        if (width === 1 && k > 0) continue;
        let x = a.x,
          angle = a.a,
          v = a.vx,
          omega = a.w;
        const loop = t.loops[a.loop];
        for (let j = 0; j < a.loop; j++) x += Math.PI * 2 * (t.loops[j].r - 0.55);
        if (loop && (a.stage || a.x > loop.x)) {
          let q = Math.atan2(a.x - loop.x, loop.y + loop.r - a.y);
          if (q < 0) q += Math.PI * 2;
          x += loop.x - a.x + q * (loop.r - 0.55);
          angle -= q;
          v = Math.hypot(a.vx, a.vy);
          omega -= v / loop.r;
        }
        const penalty = cost + (k === 0 ? 0 : k < 3 ? 0.045 : 0.09);
        const stop = task === true && t.rule === 'stop' && !a.reward && a.x > t.zones[0].x - 12;
        const reward =
          task === 'platin'
            ? a.tech
              ? 50
              : a.aligned
                ? 3
                : 0
            : task
              ? (a.hits.toString(2).split('1').length - 1) * 32 +
                (a.choice === 1 ? 8 : 0) +
                (t.rule === 'roll' || t.rule === 'coast' ? a.distanceOnZone * 4 : 0) +
                (stop ? (a.lastZone ? 20 : 0) - Math.abs(a.vx) * 2.75 + a.steady * 90 : 0)
              : 0;
        const limit =
          task === 'lower' && !a.choice && t.forks[0].x - a.x < 30
            ? cap
            : loop && loop.x - a.x < 31
              ? 28
              : task === 'lower'
                ? 20
                : cap;
        const value =
          reward -
          Math.max(0, v - limit) * 2.2 +
          x +
          0.46 * v -
          2.4 * Math.abs(Math.sin(angle * 0.5)) -
          0.4 * Math.abs(omega) -
          penalty;
        next.push({
          s: a,
          keys: path,
          cost: penalty,
          value,
          bin: [
            a.hits,
            a.lane,
            Math.round(angle * 4),
            Math.round(omega * 2),
            Math.round(v),
            Math.round(x * 2),
          ].join('/'),
        });
      }
    }
    const seen = new Set();
    beam = [];
    for (const c of next.sort((a, b) => b.value - a.value)) {
      if (seen.has(c.bin)) continue;
      seen.add(c.bin);
      beam.push(c);
      if (beam.length >= width) break;
    }
    if (!beam.length) return;
  }
}

function search(t, bike, task = false, cp = 0, deep = false) {
  const one = (w, n, wait = 0, cap = 40) => solve(t, bike, w, n, wait, task, cp, cap);
  if (task === 'lower')
    for (const cap of [8, 6, 5, 4, 7, 3, 9, 2]) {
      const r = one(6, 58, 0, cap);
      if (r) return r;
    }
  let r =
    deep === 'retry' ? null : (task !== 'platin' || !t.id ? one(1, 96) : null) || one(4, 60) || one(7, 43);
  if (!r) r = one(4, 70, 0, 12) || one(6, 64, 0, 14) || one(7, 46, 0, 10) || one(8, 82, 65, 13);
  if (deep === 'deep' && !r) {
    for (const [w, n, d] of [
      [15, 57, 0],
      [9, 75, 120],
      [17, 40, 0],
      [9, 54, 340],
      [22, 36, 0],
      [14, 51, 500],
      [24, 72, 0],
    ]) {
      r = one(w, n, d);
      if (r) break;
    }
  }
  return r;
}
module.exports = { solve, search };
if (require.main === module) {
  const [dir, kind = 'race', ids = 'all', which = '0', deep] = process.argv.slice(2);
  if (!dir)
    throw Error(
      'Usage: node tests/trials-solve.cjs OUTPUT_DIRECTORY race|bonus|platin|lower all|1,2,3 0 [deep]'
    );
  const selected = ids === 'all' ? tracks : ids.split(',').map((n) => tracks[+n - 1]);
  const b = +which,
    results = [];
  for (const t of selected) {
    const r = search(t, bikes[b], ['platin', 'lower'].includes(kind) ? kind : kind === 'bonus', 0, deep);
    console.log(t.id + 1, b, r ? [(r.ticks / 240).toFixed(2), r.seq.length, r.bonus, r.lane] : 'FAILED');
    if (r) results.push(r);
  }
  fs.writeFileSync(
    require('node:path').join(dir, kind + '-' + b + '-' + ids + '.json'),
    JSON.stringify(results)
  );
}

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
];
function solve(t, b, width, span, wait = 0) {
  let beam = [{ s: create(t, b), keys: [], cost: 0 }];
  for (let k = 0; k < wait; k++) step(beam[0].s, 0, 1, 0);
  for (let i = 0; i < 16000 / span; i++) {
    const next = [];
    for (const { s, keys, cost } of beam) {
      for (const [k, cmd] of choices.entries()) {
        const a = copy(s);
        for (let j = 0; j < span && !a.finished && !a.wreck; j++) step(a, ...cmd);
        if (a.wreck) continue;
        const path = keys.concat(k);
        if (a.finished) {
          const seq = [];
          for (const id of path) {
            if (seq.at(-1)?.[1] === id) seq.at(-1)[0] += span;
            else seq.push([span, id]);
          }
          seq.at(-1)[0] -= wait + path.length * span - a.ticks;
          return {
            id: t.id,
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
        const value = x + 0.46 * v - 2.4 * Math.abs(Math.sin(angle * 0.5)) - 0.4 * Math.abs(omega) - penalty;
        next.push({
          s: a,
          keys: path,
          cost: penalty,
          value,
          bin: [Math.round(angle * 4), Math.round(omega * 2), Math.round(v), Math.round(x * 2)].join('/'),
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
const results = [];
for (const t of tracks) {
  const b = bikes[0];
  let r = solve(t, b, 1, 120) || solve(t, b, 6, 60) || solve(t, b, 20, 48);
  for (let i = 1; !r && i <= 14; i++) r = solve(t, b, 8, 60, 96 * i);
  console.log(t.id + 1, t.name, r ? [(r.ticks / 240).toFixed(2), r.seq.length] : 'FAILED');
  if (r) results.push(r);
}
for (const b of bikes.slice(1)) {
  const r = solve(tracks[0], b, 10, 48) || solve(tracks[0], b, 25, 36);
  console.log(b.name, r?.ticks);
  if (r) results.push(r);
}
if (results.length !== 53) throw Error('Not all courses were solved');
fs.writeFileSync(
  __dirname + '/trials-routes.json',
  JSON.stringify(results, null, 0).replaceAll('},{', '},\n{') + '\n'
);

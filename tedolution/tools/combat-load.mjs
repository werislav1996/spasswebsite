// Measures simulation CPU only. An active battle changes the number of surviving units.
import { performance } from 'node:perf_hooks';
import { createCombat } from '../combat.js';
import { readFileSync } from 'node:fs';

const geometry = process.argv[2]
  ? JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, ''))[5]
  : (await import('../world/export-obstacles.mjs')).exportObstacles()[5];
for (const count of [10, 25, 50, 100]) {
  let deaths = 0;
  const s = createCombat({
    obstacles: geometry,
    emit: (e) => {
      if (e.type === 'death' && e.unit.spec) deaths++;
    },
  });
  let serial = 0;
  function add() {
    const n = serial++;
    s.spawn(n % 24, -13 + ((n * 13) % 29) * 0.91, -8 - ((n * 19) % 51));
  }
  for (let i = 0; i < count; i++) add();
  const samples = [];
  for (let frame = 0; frame < 660; frame++) {
    const t = performance.now();
    s.step(1 / 60, { god: true, fire: true, yaw: 0.43 * Math.sin(frame * 0.04), mz: frame < 280 ? -1 : 0 });
    while (s.units.filter((u) => u.spec && !u.dead).length < count) add();
    if (frame >= 60) samples.push(performance.now() - t);
  }
  samples.sort((a, b) => a - b);
  console.log(
    JSON.stringify({
      initial: count,
      frames: samples.length,
      deaths,
      meanMs: +(samples.reduce((a, b) => a + b) / samples.length).toFixed(3),
      p95Ms: +samples[Math.floor(samples.length * 0.95)].toFixed(3),
      worstMs: +samples.at(-1).toFixed(3),
    })
  );
}

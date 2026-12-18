// Exercise persisted layout selection and actual checkpoints from the input routes.
import assert from 'node:assert/strict';
import { harness, play } from './lara-route.mjs';
import { expedition } from './lara-sanctuaries.mjs';
import { start, enter, recover } from '../lara-die-verlorene-dose/simulation.js';
import { floor, blocked } from '../lara-die-verlorene-dose/terrain.js';

const snapshot = (s) => JSON.parse(JSON.stringify(s));
const checked = new Set();
function checkPoint(g) {
  const key = JSON.stringify([g.s.id, g.s.check, g.s.locks.map((a) => a.done), g.s.escape]);
  if (checked.has(key)) return;
  const copy = harness();
  enter(copy, snapshot(g.s));
  assert.equal(copy.s.layoutVersion, 2);
  assert.deepEqual(copy.s.found, g.s.found);
  recover(copy);
  const { x, z, y } = copy.s.p;
  const ground = floor(copy.level, x, z, y + 0.12);
  assert.ok(ground && Math.abs(y - ground.top) < 0.14, 'missing floor after recovery ' + key);
  assert.ok(!blocked(copy.level, x, z, y), 'obstructed recovery ' + key);
  checked.add(key);
}
for (let id = 0; id <= 14; id++) {
  const legacy = snapshot(start(id, null, 1));
  delete legacy.layoutVersion;
  const g = harness();
  enter(g, legacy);
  assert.ok(!g.level.custom, 'unversioned slot ' + id);
  enter(g, start(id));
  assert.equal(!!g.level.custom, id !== 0 && id !== 4);
  checkPoint(g);
  for (const e of g.level.enemies) {
    if (e.origin === undefined) continue;
    for (let i = -10; i <= 10; i++) {
      const x = e.origin + i * 0.1 * e.span;
      assert.equal(floor(g.level, x, e.z, e.groundY)?.top, e.groundY, 'patrol ground ' + id);
      assert.ok(!blocked(g.level, x, e.z, e.groundY), 'patrol obstacle ' + id);
    }
  }
  if (!id) continue;
  g.save = () => checkPoint(g);
  const stats = (id <= 8 ? play : expedition)(g);
  assert.equal(stats.finds, 5);
  assert.equal(stats.solved, 3);
  assert.equal(stats.areas, g.level.areas.length);
  checkPoint(g);
}
console.log(
  '15 unversioned slots, 14 routes, safe patrols and ' + checked.size + ' restored checkpoint states OK'
);

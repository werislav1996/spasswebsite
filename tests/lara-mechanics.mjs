// Isolated simulation fixtures. End-to-end routes in lara-route and lara-sanctuaries use inputs only.
import assert from 'node:assert/strict';
import { harness } from './lara-route.mjs';
import {
  start,
  enter,
  tick,
  blocked,
  floor,
  nearby,
  recover,
} from '../lara-die-verlorene-dose/simulation.js';
import { lastChapter } from '../lara-die-verlorene-dose/expedition.js';
import { command, path } from '../lara-die-verlorene-dose/companion.js';

function setup(id) {
  const g = harness();
  // These exhaustive coordinate fixtures cover the unversioned layout used by existing saves.
  const saved = start(id, null, 1);
  delete saved.layoutVersion;
  enter(g, saved);
  command(g, 'wait');
  return g;
}
function run(g, n, input = {}) {
  for (let j = 0; j < n; j++) tick(g, { x: 0, y: 0, ...input }, 1 / 90);
}
const clone = (g) => {
  const copy = harness();
  enter(copy, JSON.parse(JSON.stringify(g.s)));
  return copy;
};
// Sample actual landings, including a short drop below the damage threshold.
for (const [speed, damage] of [[13, 0], [15, 9], [18, 30], [25, 79]]) {
  const g = setup(1), p = g.s.p;
  Object.assign(p, { ground: false, y: p.y + 0.05, vy: -speed, flash: 0 });
  run(g, 1);
  assert.equal(p.hp, 100 - damage, 'landing at ' + speed);
}
let checks = 0,
  climbs = 0,
  pools = 0;
for (let id = 0; id <= lastChapter; id++) {
  const level = setup(id).level;
  for (const [index, c] of level.climbs.entries()) {
    const g = setup(id),
      p = g.s.p,
      side = c.side || 1;
    Object.assign(p, { x: c.x, z: c.z - side * 0.54, y: c.base });
    const where = JSON.stringify({ id, index, ...c });
    assert(!blocked(g.level, p.x, p.z, p.y), where + ' obstructed foot');
    assert.equal(nearby(g)?.kind, 'climb', where);
    run(g, 1, { hit: true });
    run(g, 24, { y: 1 });
    const saved = clone(g);
    for (const test of [g, saved]) {
      for (let n = 0; n < 330 && (test.s.p.climb || test.s.p.pull); n++) run(test, 1, { y: 1 });
      run(test, 2);
      const top = test.s.p;
      assert(
        top.ground && Math.abs(top.y - c.top) < 0.05 && !blocked(test.level, top.x, top.z, top.y),
        where + JSON.stringify(top)
      );
      assert(Math.abs(top.x - c.x) < 0.01 && (top.z - c.z) * side > 0.32, where + ' top');
      run(test, 1, { hit: 1 });
      if (top.climb) {
        for (let n = 0; n < 330 && top.climb; n++) run(test, 1, { y: -1 });
        assert(!top.climb && !top.pull, where + ' descend');
      }
    }
    climbs++;
  }
  for (const pool of level.pools) {
    const g = setup(id),
      p = g.s.p;
    const k = level.pools.indexOf(pool),
      w = g.level.pools[k];
    if (w.k === -3) {
      g.s.escape = true;
      g.s.surge = 0;
      run(g, 1200);
      assert(w.y > 0.5, 'rising water');
    }
    if (w.k >= 0 && w.y === w.low) {
      g.s.locks[w.k].done = true;
      run(g, 300);
    }
    let wet = false;
    for (let x = w.x - w.w / 2 + 0.55; x < w.x + w.w / 2 - 0.5 && !wet; x += 0.7)
      for (let z = w.z - w.d / 2 + 0.55; z < w.z + w.d / 2 - 0.5 && !wet; z += 0.7) {
        const y = floor(g.level, x, z, w.y + 0.5)?.top;
        if (y == null || w.y - y < 2.15 || blocked(g.level, x, z, y, w.y - y)) continue;
        Object.assign(p, { x, z, y });
        run(g, 60, { crouch: true });
        assert(p.dive && p.air < 100, 'dive ' + id);
        const copy = clone(g);
        run(copy, 132, { rise: 1 });
        assert(!copy.s.p.dive && copy.s.p.air > p.air, 'surface ' + id);
        wet = true;
      }
    assert(wet, 'No swimmable point in ' + id + ' ' + JSON.stringify(w));
    pools++;
  }
  const points = [[0, 3]];
  if (id) for (const q of level.locks) points.push([q.gx, q.end - 1.6], [q.gx, q.end + 1.4]);
  if (id === 8) points.push([0, 72]);
  if (id >= 9) points.push([0, 89]);
  for (const pos of points) {
    const g = setup(id);
    g.s.check = pos;
    g.s.fallen = { 0: 5 };
    g.s.locks.forEach((a) => (a.done = true));
    const restored = clone(g);
    recover(restored);
    run(restored, 3);
    const { p } = restored.s;
    assert(
      p.ground && p.y === 0 && !blocked(restored.level, p.x, p.z, p.y) && p.hp === 100,
      'checkpoint ' + id + ' ' + pos
    );
    assert.deepEqual(restored.s.fallen, {});
    checks++;
  }
}
console.log({ climbs, pools, checks });
for (const [x, y, pose] of [
  [0, 1, 'jump'],
  [0, -1, 'backjump'],
  [1, 0, 'sidejump'],
  [-1, 0, 'sidejump'],
]) {
  const g = setup(1);
  g.s.p.z = 7;
  run(g, 1, { x, y, jump: 1 });
  assert.equal(g.s.p.pose, pose);
  run(g, 74, { x, y });
  assert(g.s.p.ground);
  assert(g.s.p.x * x + (g.s.p.z - 7) * y > 2.9, 'jump range');
}
const sprint = setup(1);
run(sprint, 24, { y: 1, run: 1 });
const begin = sprint.s.p.z;
run(sprint, 1, { y: 1, run: 1, jump: 1 });
assert(sprint.s.p.long);
run(sprint, 72, { y: 1, run: 1 });
assert(sprint.s.p.z - begin > 5.8);
const dodge = setup(1);
run(dodge, 1, { x: 1, roll: 1 });
run(dodge, 20);
assert(dodge.s.p.roll && dodge.s.p.x > 1 && dodge.s.p.pose === 'roll');
run(dodge, 40);
assert(!dodge.s.p.roll);
const gate = setup(1);
run(gate, 530, { y: 1, run: 1 });
assert(gate.s.p.z < 22);
const test = setup(1);
command(test, 'wait');
run(test, 620);
assert.equal(test.s.ted.pose, 'groom');
run(test, 1000);
assert(test.s.ted.sleep);
command(test, 'follow');
run(test, 2);
assert(!test.s.ted.sleep);
command(test, 'inspect');
run(test, 280);
assert.equal(test.s.ted.mode, 'follow');
const floorBlock = { x: 0, z: 0, d: 12, w: 12, top: 0, base: -3, type: 'floor' };
const wall = { x: 0, z: 0, w: 4, d: 0.6, top: 3, base: 0, type: 'wall' };
const detour = path(
  { walls: [floorBlock, wall], traps: [], pools: [] },
  { x: 0, z: -2, y: 0 },
  { x: 0, z: 2, y: 0 }
);
assert(
  detour.some((v) => Math.abs(v.x) > 2),
  'detour'
);
const leap = path(
  {
    walls: [
      { ...floorBlock, z: -3, d: 5 },
      { ...floorBlock, z: 3, d: 5, top: 0.65 },
    ],
    traps: [],
    pools: [],
  },
  { x: 0, z: -2, y: 0 },
  { x: 0, z: 2, y: 0.65 }
);
assert(
  leap.some((v) => v.jump),
  'jump'
);
const chasm = path(
  {
    walls: [
      { ...floorBlock, z: -4, d: 3 },
      { ...floorBlock, z: 4, d: 3 },
    ],
    traps: [],
    pools: [],
  },
  { x: 0, z: -4, y: 0 },
  { x: 0, z: 4, y: 0 }
);
assert.equal(chasm.length, 0);
for (const id of [1, 3, 7, 9, 13, 14]) {
  const g = setup(id),
    q = g.level.locks.find((q) => q.hatch),
    h = q.hatch,
    a = g.s.locks[q.k];
  Object.assign(g.s.p, { x: h.x, z: h.z - 0.6 });
  Object.assign(g.s.ted, { x: h.x + 1, z: h.z, y: 0 });
  if (q.needsKey) {
    command(g, 'press');
    assert(!a.called);
    a.key = true;
  }
  const ceiling = g.level.walls.find((w) => w.type === 'lintel' && w.x === h.x && w.z === h.z + 1.8);
  ceiling.base = 0;
  command(g, 'press');
  run(g, 1100);
  assert(!a.done && !a.pressed && !a.through, 'sealed passage ' + id);
  ceiling.base = 0.76;
  run(g, 250);
  assert(a.pressed, 'retry ' + id);
  if (q.kind === 'duet') assert(!a.done, 'second plate');
  const old = setup(id);
  delete old.s.ted.mode;
  Object.assign(old.s.p, { x: h.x, z: h.z - 0.6 });
  Object.assign(old.s.ted, { x: h.x + 1, z: h.z, y: 0 });
  Object.assign(old.s.locks[q.k], { catTime: 19, called: true, key: true });
  const restored = clone(old);
  run(restored, 1);
  assert(!restored.s.locks[q.k].done);
  let pressing = false;
  for (let j = 0; j < 200; j++) {
    run(restored, 1);
    if (restored.s.ted.pose === 'press' && !restored.s.locks[q.k].pressed) {
      pressing = true;
      const mid = clone(restored);
      run(mid, 100);
      assert(mid.s.locks[q.k].pressed);
      break;
    }
  }
  assert(pressing, 'visible action ' + id);
}
console.log(
  'Jump directions, run-up, roll, closed door, companion orders, detour, gap, blocked passage, legacy calls and mid-action saves passed.'
);

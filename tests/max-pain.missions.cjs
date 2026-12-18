'use strict';
const assert = require('node:assert/strict');
global.window = global;
for (const file of ['last-boarding/mobility', 'max-pain/story', 'max-pain/maps', 'max-pain/game'])
  require('../' + file + '.js');
const { Game, walk } = Pain;
function room(index, phase, x, z) {
  const cues = [];
  const g = new Game(index, 0, (kind, value) => {
    if (kind === 'sound') cues.push(value);
  });
  for (let i = 0; i < phase; i++) {
    g.collect(i);
    g.phase++;
    g.openDoor(i);
  }
  Object.assign(g.p, { x, z, y: g.map.height(z) });
  assert(walk(g.map.blocks, x, z));
  return { g, cues };
}
function step(g, n) {
  for (let i = 0; i < n; i++) g.step(1 / 120);
}
function reload(g) {
  return new Game(g.index, 0, () => {}, {}, g.snapshot());
}
// Edition 4 predates the new B2 run-up and lower residential ceilings.
{
  const garage = new Game(1, 0);
  const post = garage.map.blocks.find((b) => b.kind === 'pillar' && b.z === -14.75);
  const old = garage.snapshot();
  old.state.blocks[post.id].x = -9;
  const restored = new Game(1, 0, () => {}, {}, old);
  assert.equal(restored.map.blocks[post.id].x, post.x);
  assert(walk(restored.map.blocks, -9, -14.75));
  const flat = new Game(0, 0);
  const wall = flat.map.blocks.find((b) => b.kind === 'wall');
  const pane = flat.map.blocks.find((b) => b.kind === 'window');
  const saved = flat.snapshot();
  saved.state.blocks[wall.id].h = 5;
  Object.assign(saved.state.blocks[pane.id], { y: 1.45, gone: true, hp: 0 });
  const loaded = new Game(0, 0, () => {}, {}, saved);
  assert.equal(loaded.map.blocks[wall.id].h, wall.h);
  assert.equal(loaded.map.blocks[pane.id].y, pane.y);
  assert(loaded.map.blocks[pane.id].gone);
}
function compare(g) {
  g.collect(4);
  assert(g.compare(0, 4));
}
{
  const { g } = room(2, 1, 0, -5.72);
  step(g, 90);
  const [watch, runner] = g.enemies;
  assert.equal(g.posts[watch.id], g.map.serviceBell);
  assert.equal(g.posts[runner.id].kind, 'coldcase');
  assert(Math.cos(watch.yaw) < 0 && Math.cos(runner.yaw) > 0);
  assert(!watch.hot && !runner.hot);
}
{
  const { g } = room(8, 2, -7, -57.5);
  const w = g.active[0];
  assert.equal(g.nearest.kind, 'book');
  w.hot = true;
  assert(!g.blocked, 'a distant guard at receiving cannot lock the customs ledger');
  Object.assign(w, { x: -2, z: -56 });
  assert(!g.blocked, 'the customs partition shields Martin');
  Object.assign(w, { x: -7, z: -56, hot: false });
  assert(!g.blocked, 'a quiet sentry cannot lock the ledger');
  w.hot = true;
  assert.equal(g.threats, 1);
  g.use();
  assert(!g.ending);
  compare(g);
  assert(!g.blocked && g.progress.trackClear);
  const movers = g.active.filter((e) => e.zone === 1).map((e) => ({ id: e.id, x: e.x, z: e.z }));
  assert(movers.length > 0);
  step(g, 50);
  const restored = reload(g);
  step(g, 120);
  step(restored, 120);
  for (const start of movers) {
    const e = g.enemies[start.id];
    assert(e.clearing && !e.hot);
    assert(Math.hypot(start.x - e.x, start.z - e.z) > 0.75);
    assert(walk(g.map.blocks, e.x, e.z, 0.36));
    assert.deepEqual([e.x, e.z], [restored.enemies[start.id].x, restored.enemies[start.id].z]);
  }
  const guard = g.enemies[movers[0].id];
  g.damage(guard, 1, guard);
  assert(guard.hot && !guard.clearing);
  g.use();
  assert(g.ending > 0);
}
{
  const { g } = room(9, 1, -5, -31.9);
  assert.equal(g.target, g.map.doors[1]);
  // Approach the stair sensor on foot, without an interaction at the lift.
  for (let i = 0; i < 90 && g.phase === 1; i++) g.step(1 / 120, { forward: 1 });
  assert.equal(g.phase, 2);
  assert.equal(g.progress.officeRoute, 'stairs');
  assert(g.has(1) && g.map.doors[1].gone);
  const restored = reload(g);
  assert.equal(restored.progress.officeRoute, 'stairs');
  assert(restored.map.doors[1].unlocked);
}
{
  const { g } = room(9, 1, -8.92, -30.9);
  const guard = g.active[0];
  Object.assign(guard, { x: -8, z: -29, hot: true });
  assert.equal(g.nearest.kind, 'lift');
  assert(g.blocked);
  g.use();
  assert.equal(g.phase, 1);
  compare(g);
  assert.equal(g.target, g.map.items[1]);
  g.use();
  assert.equal(g.progress.officeRoute, 'lift');
  assert.equal(g.phase, 2);
  g.use();
  assert.equal(g.p.y, g.map.rise);
}
for (const slowed of [false, true]) {
  const { g, cues } = room(5, 1, -5, -23.8);
  g.sim = 0.2;
  assert.equal(g.clubBeat, 1);
  if (slowed) g.toggleTime();
  g.use();
  assert(g.progress.waiting > 0);
  for (let frame = 0; frame < 600 && g.phase === 1; frame++) g.step(1 / 120);
  assert.equal(g.clubBeat, 4);
  assert.equal(g.phase, 2);
  assert.equal(cues.filter((v) => v === 'channel').length, 1);
}
{
  const { g, cues } = room(5, 1, -5, -23.8);
  g.sim = 0.2;
  g.use();
  g.p.z = -20;
  step(g, 1);
  assert(!g.progress.waiting && g.phase === 1);
  g.p.z = -23.8;
  compare(g);
  g.use();
  assert.equal(g.phase, 2);
  assert(cues.includes('channel'));
}
for (const linked of [false, true]) {
  const { g } = room(10, 2, 0, -53);
  if (linked) compare(g);
  g.use();
  assert.equal(g.progress.sendDuration, linked ? 1 : 3);
  step(g, 30);
  const p = g.sendProgress;
  assert(p > 0 && p < 1);
  const next = reload(g);
  assert.equal(next.sendProgress, p);
  Object.assign(next.p, { x: -2.3, z: -50 });
  assert(walk(next.map.blocks, next.p.x, next.p.z), 'free cover by western fans');
  step(next, linked ? 94 : 334);
  assert(next.ending && next.sendProgress === 1);
}
console.log(
  'Watch posts, local danger, freight clearance, stairs and lift, fourth beat, roof cover and save restoration passed',
);

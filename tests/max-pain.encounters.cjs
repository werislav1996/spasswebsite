'use strict';
// Live first patrols on the real B2 and diner floors. Only the approach
// positions are staged. Shots, damage, routes and controls use Game.step.
const assert = require('node:assert/strict');
global.window = global;
for (const file of ['last-boarding/mobility', 'max-pain/story', 'max-pain/maps', 'max-pain/game'])
  require('../' + file + '.js');

const { Game, walk, trace, playerPose } = Pain;
const dt = 1 / 120;
const delta = (a, b) => ({ x: b.x - a.x, y: b.y - a.y, z: b.z - a.z });
function encounter(index, x, z) {
  const events = [];
  const g = new Game(index, 0, (type, name, pan) => events.push({ type, name, pan, time: g.sim }));
  g.combatSeed = 740;
  g.advance();
  assert(walk(g.map.blocks, x, z));
  Object.assign(g.p, { x, z });
  assert.equal(g.active.length, 2);
  assert.equal(g.enemies.length, 4);
  return { g, events };
}
function until(g, condition, ticks = 480) {
  for (let i = 0; i < ticks && !condition(); i++) g.step(dt);
  assert(condition(), 'unreached state after ' + ticks + ' ticks');
}
function approach(g, x, z) {
  const p = g.p;
  for (let i = 0; i < 360 && Math.hypot(x - p.x, z - p.z) >= 0.06; i++) {
    g.step(dt, { side: Pain.clamp(3 * (x - p.x), -1, 1), forward: Pain.clamp(3 * (p.z - z), -1, 1) });
    assert.equal(p.pose, 'walk');
    assert.equal(g.clock, 'normal');
  }
  assert(Math.hypot(x - p.x, z - p.z) < 0.06, 'walking route blocked at ' + x + '/' + z);
}

{
  const { g, events } = encounter(1, -9.25, -16);
  const p = g.p,
    e = g.enemies[1],
    rail = g.map.blocks.find((b) => b.vault && b.support);
  assert.equal(rail.h, 0.47);
  g.equip(0);
  until(g, () => e.ready > 0);
  const start = g.sim;
  assert(events.some((a) => a.name === 'cock' && a.pan > 0.5));
  until(g, () => e.committed);
  assert(g.sim - start > 0.49 && e.ready === 1);
  const mark = { ...e.mark };
  assert(Math.abs(mark.x - e.x) > 2 * Math.abs(mark.z - e.z), 'aim across the lane');

  // Two continuations of the same locked shot, with the same random state.
  const still = new Game(1, 0, () => {}, {}, g.snapshot());
  until(still, () => still.enemies[1].kick > 0);
  for (let i = 0; i < 24; i++) still.step(dt);
  assert(still.p.hp < 100);
  g.dive(0, 1);
  assert.equal(p.vault.id, rail.id);
  until(g, () => e.kick > 0, 160);
  const raisedFor = g.sim - start;
  assert(p.z < rail.z && p.pose === 'fly');
  const shot = g.shots.find((q) => q.enemy && Math.hypot(q.x - e.x, q.z - e.z) < 1.5);
  assert(shot && shot.vx < 0 && shot.vz > 0, 'shot follows the mark behind Martin');
  assert(mark.z > p.z + 2);
  until(g, () => p.pose === 'slide');
  for (let i = 0; i < 12; i++) g.step(dt);
  assert(p.z < rail.z - 2.5 && p.hp === 100 && p.pose === 'slide');
  p.yaw = Math.atan2(e.x - p.x, p.z - e.z);
  p.pitch = 0.16;
  g.step(dt, { fire: true });
  until(g, () => e.hp < e.max, 16);
  assert.equal(g.stats.shots, 1);
  assert.equal(e.max - e.hp, Pain.guns[0].damage);
  assert.equal(g.stats.manualSeconds, 0);
  assert.equal(events.filter((a) => a.name === 'vault').length, 1);
  console.log('B2: raised for', raisedFor.toFixed(2), 's, standing / diving HP', still.p.hp, '/', p.hp);
}

{
  const { g } = encounter(1, -9, -16);
  const e = g.enemies[1];
  approach(g, -10.88, -16);
  approach(g, -10.88, -21.8);
  approach(g, -8.1, -21.8);
  g.p.duck = true;
  const shoulder = { x: e.x, y: e.y + 1.365, z: e.z };
  assert.equal(trace(g.map.blocks, shoulder, delta(shoulder, playerPose(g.p).chest)).target?.kind, 'box');
  approach(g, -8, -23.9);
  approach(g, -5.9, -25.5);
  assert.equal(g.nearest, g.map.items[1]);
  assert(g.p.hp > 0 && !g.stats.dives && !g.stats.shots && !g.stats.manualSeconds);
  g.use();
  assert.equal(g.phase, 2);
  console.log('B2: walked around the rail and crouched behind the box to the van, HP', g.p.hp);
}

for (const z of [-16, -17.9]) {
  const { g, events } = encounter(2, 2, z);
  const table = g.map.tableFour,
    e = g.enemies[0],
    home = g.map.enemies[0];
  g.p.duck = true;
  g.impact(table, table);
  const hp = table.hp;
  until(g, () => e.committed);
  assert.equal(table.tip, 1);
  assert.equal(e.mark.object, table.id);
  until(g, () => e.kick > 0);
  assert.equal(e.x, home.x);
  assert.equal(e.z, home.z);
  const first = g.shots.find((q) => q.enemy && q.gun === e.gun);
  assert(first);
  assert.equal(trace(g.map.blocks, first, { x: first.vx, y: first.vy, z: first.vz }).target, table);
  until(g, () => table.hp < hp, 16);
  assert.equal(table.hp, hp - 1);
  assert.equal(g.p.hp, 100);

  until(g, () => Math.abs(e.peek) > 0.5);
  assert(e.cover?.exposed && e.cover.id === table.id);
  assert(walk(g.map.blocks, e.cover.edge.x, e.cover.edge.z));
  const steps = events.filter((a) => a.name === 'runnerStep');
  assert.equal(steps.length, 1);
  assert(Number.isFinite(steps[0].pan) && !e.committed);
  const sounds = [];
  const loaded = new Game(2, 0, (type, name) => sounds.push(name), {}, g.snapshot());
  for (let i = 0; i < 240 && !e.kick; i++) {
    g.step(dt);
    loaded.step(dt);
    assert(walk(g.map.blocks, e.x, e.z, 0.36));
  }
  assert(e.kick && Math.abs(e.x - table.x) > table.w / 2 && Math.abs(e.peek) > 0.8);
  assert(g.sim - steps[0].time > 0.35);
  assert.deepEqual(loaded.enemies[0], e);
  assert(!sounds.includes('runnerStep'), 'no repeated step after loading the sidestep');
  const second = g.shots.find((q) => q.enemy && q.gun === e.gun);
  assert(second && !trace(g.map.blocks, second, delta(second, playerPose(g.p).chest)).target);
  assert(!table.gone && !g.map.flankPane.gone && !g.stats.kills && !g.stats.manualSeconds);
  console.log('Table four: blocked round, step and shoulder, clear shot at x =', e.x.toFixed(2), 'z =', z);
}

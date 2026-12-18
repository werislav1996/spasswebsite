'use strict';
const assert = require('node:assert/strict');
global.window = global;
for (const name of ['last-boarding/mobility', 'max-pain/story', 'max-pain/maps', 'max-pain/game'])
  require('../' + name + '.js');
const { Game, airPhase, motion } = Pain;
const close = (x, y, eps = 1e-8) => assert(Math.abs(x - y) <= eps, [x, y, eps].join(' '));
function advance(g, ticks, input = {}, step = 1) {
  for (let t = 0; t < ticks; t += step) g.step(Math.min(step, ticks - t) / 120, input);
}
function openFloor() {
  const g = new Game(0, 0);
  g.map.blocks = [];
  Object.assign(g.p, { x: 0, z: 0, yaw: 0.37 });
  return g;
}
const ticks = 163,
  player = 0.52,
  world = 0.16;
const straight = (ticks / 120) * player * motion.diveSpeed;
let extremes = [];
for (const hz of [30, 60, 120])
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4,
      side = Math.round(Math.sin(angle)),
      forward = Math.round(Math.cos(angle)),
      len = Math.hypot(side, forward);
    function fly(turn, across, until = 163, held = false) {
      const g = openFloor(),
        p = g.p;
      g.dive(side, forward);
      const ref = p.diveYaw;
      const input = held
        ? { side, forward }
        : { side: (across * forward) / len, forward: (-across * side) / len };
      advance(g, 16, input, 120 / hz);
      close(p.steerAngle, 0);
      p.yaw += turn;
      advance(g, Math.min(68, until) - 16, input, 120 / hz);
      close(Math.hypot(p.vx, p.vz), motion.diveSpeed);
      assert(airPhase(p) > 0 && airPhase(p) < 1);
      assert(Math.abs(p.steerAngle) <= Math.PI / 18 + 1e-10);
      if (until > 68) advance(g, Math.min(until, 162) - 68, input, 120 / hz);
      advance(g, 162 - Math.min(until, 162), {}, 120 / hz);
      assert.equal(p.pose, 'fly');
      advance(g, 1, until === 163 ? input : {});
      assert.equal(p.pose, 'slide');
      close(g.sim, (ticks / 120) * world);
      close(p.land, 0.18);
      close(p.steerAngle, 0);
      const cross = p.x * Math.cos(ref) + p.z * Math.sin(ref);
      const along = p.x * Math.sin(ref) - p.z * Math.cos(ref);
      advance(g, 40, until === 163 ? input : {}, 120 / hz);
      assert.equal(p.pose, 'prone');
      const range = Math.hypot(p.x, p.z);
      assert(range <= 6.94 && range >= 6.74);
      return { cross, along, range };
    }
    for (const turn of [Math.PI / 2, Math.PI]) {
      for (const held of [false, true]) {
        const f = fly(turn, 0, 163, held);
        close(f.cross, 0);
        close(f.along, straight);
      }
    }
    const full = fly(Math.PI, 1),
      opposite = fly(-Math.PI / 2, -1),
      partial = fly(0, 0.5),
      pulse = fly(0, 1, 49);
    close(full.cross, -opposite.cross);
    assert(full.cross > 0.7 && full.cross < 0.9);
    extremes.push(full.cross);
    close(fly(0, 0.14).cross, 0);
    assert(partial.cross > 0 && partial.cross < full.cross && pulse.cross > 0 && pulse.cross < partial.cross);
  }
console.log(
  '30/60/120 Hz · 8 ways · 90/180° · lateral correction (m)',
  Math.min(...extremes),
  Math.max(...extremes),
);
{
  const g = openFloor();
  g.dive(1, 0);
  advance(g, 247, { forward: 1 });
  assert.equal(g.p.pose, 'prone');
  advance(g, 275, { fire: true, forward: 1 });
  assert.equal(g.p.pose, 'prone');
  advance(g, 1, {});
  assert.equal(g.p.pose, 'rise');
  for (const intent of [{ side: -1 }, { forward: 1 }]) {
    const h = openFloor();
    h.dive(1, 0);
    advance(h, 247, { forward: 1 });
    if (intent.forward) advance(h, 1);
    advance(h, 1, intent);
    assert.equal(h.p.pose, 'rise');
  }
}
{
  const g = new Game(0, 0);
  g.toggleTime();
  g.dive(1, 0);
  advance(g, 57, { forward: 1 });
  g.p.yaw += 2.4;
  const state = g.snapshot();
  const h = new Game(0, 0, () => {}, {}, state);
  assert(!h.timeSwitch && !h.landingInput);
  for (const k of ['launchYaw', 'diveYaw', 'steerAngle', 'safe', 'vx', 'vy', 'vz', 'poseTime'])
    close(g.p[k], h.p[k]);
  advance(g, 106, { forward: 1 });
  advance(h, 106, { forward: 1 });
  for (const k of ['x', 'y', 'z', 'vx', 'vz', 'steerAngle']) close(g.p[k], h.p[k]);
  assert.equal(h.p.pose, 'slide');
  const old = state.state.p;
  for (const key of ['launchYaw', 'steerAngle', 'steerBlocked', 'landImpact']) delete old[key];
  old.vx = 0;
  old.vz = -2;
  const j = new Game(0, 0, () => {}, {}, state);
  advance(j, 20, { side: 1 });
  close(j.p.vx, 0);
  close(j.p.vz, -2);
}
{
  const g = openFloor();
  g.p.yaw = 0;
  g.map.blocks = [{ x: 0, y: 0, z: -1.3, w: 14, h: 5, d: 0.2 }];
  g.dive(1, 1);
  advance(g, 72, { side: 1 });
  assert(g.p.steerBlocked && g.p.vx > 4 && g.p.vz === 0);
  const z = g.p.z;
  advance(g, 78, { forward: 1 });
  close(z, g.p.z);
  assert(g.p.x > 3 && g.p.vz === 0);
}
{
  const g = openFloor();
  const saveRandom = Math.random;
  const seed = g.combatSeed;
  try {
    Math.random = () => assert.fail('VFX consumed gameplay RNG');
    g.burst(g.p, 'shell', 40);
    g.burst(g.p, 'glass', 160);
    assert.equal(g.effects.length, 128);
    assert.equal(g.combatSeed, seed);
    assert(g.effects.every((f) => Math.abs(f.spin) >= 4 && Number.isFinite(f.angle)));
  } finally {
    Math.random = saveRandom;
  }
  const copy = new Game(0, 0, () => {}, {}, g.snapshot());
  assert.equal(copy.random(), g.random());
}
console.log(
  'Held input, prone fire, curved save, old wall slide, glancing collision and VFX randomness passed',
);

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

/* MP_VAULT. Record the full approach window on the real garage floor. */
function garageRun(distance, upper = false) {
  const cues = [];
  const g = new Game(1, 0, (event, name) => {
    if (event === 'sound') cues.push(name);
  });
  for (const e of g.enemies) e.hp = 0;
  g.phase = upper ? 2 : 1;
  for (let i = 0; i < g.phase; i++) g.openDoor(i);
  const obstacle = g.map.blocks.find((b) => b.vault && b.h === (upper ? 0.74 : 0.47));
  assert(obstacle, 'garage hurdle must be explicitly tagged');
  Object.assign(g.p, { x: obstacle.x, y: obstacle.y, z: obstacle.z + distance, yaw: 0 });
  assert(Pain.walk(g.map.blocks, g.p.x, g.p.z));
  g.dive(0, 1);
  return { g, obstacle, cues };
}

function cross(g, obstacle, hz, input = {}) {
  const p = g.p,
    vault = p.vault;
  assert(vault && vault.id === obstacle.id);
  let peak = 0,
    contact = false,
    skid;
  for (let i = 0; i < hz * 3 && ['fly', 'slide'].includes(p.pose); i++) {
    g.step(1 / hz, input);
    peak = Math.max(peak, vault.amount);
    if (
      Math.abs(p.x - obstacle.x) < obstacle.w / 2 + 0.39 &&
      Math.abs(p.z - obstacle.z) < obstacle.d / 2 + 0.39
    ) {
      assert(p.y > obstacle.y + obstacle.h);
      assert.equal(p.pose, 'fly');
      contact = true;
    }
    if (!skid && p.pose === 'slide') skid = { x: p.x, z: p.z };
  }
  assert.equal(p.pose, 'prone');
  assert.equal(p.vault, undefined);
  assert(contact && peak > 0.98 && vault.crossed && !p.steerBlocked);
  assert(Pain.dist(skid, p) > 0.45, 'room to slide behind the obstacle');
  close(p.y, g.map.height(p.z));
}
function flatHurdle(angle = 0) {
  const g = openFloor(),
    x = Math.sin(angle),
    z = -Math.cos(angle);
  g.p.yaw = 0;
  const b = { id: 0, kind: 'pallet', x: 2.65 * x, y: 0, z: 2.65 * z, h: 0.4, w: 3, d: 0.58, vault: true };
  if (Math.abs(x) > Math.abs(z)) [b.w, b.d] = [b.d, b.w];
  g.map.blocks = [b];
  return g;
}
for (const hz of [30, 60, 120]) {
  for (let cm = 200; cm <= 260; cm += 10) {
    const { g, obstacle, cues } = garageRun(cm / 100);
    cross(g, obstacle, hz);
    assert(g.p.z < obstacle.z - 2);
    assert.equal(cues.filter((name) => name === 'vault').length, 1);
    assert.equal(cues.filter((name) => name === 'bodyLand').length, 1);
    assert.equal(g.p.energy, 100);
  }
  const upper = garageRun(3, true);
  assert.equal(upper.obstacle.takeoff, 3);
  cross(upper.g, upper.obstacle, hz);
  assert(upper.g.p.z < upper.obstacle.z - 2);
  // Fire the input on each actual painted line as well as the range tests.
  for (const chapter of [1, 2, 8]) {
    const g = new Game(chapter, 0);
    for (const e of g.enemies) e.hp = 0;
    g.phase = 2;
    g.openDoor(0);
    g.openDoor(1);
    const mark = g.map.blocks.find((b) => b.vault && b.h < 0.5);
    assert.equal(mark.takeoff, 2.3);
    Object.assign(g.p, { x: mark.x, y: mark.y, z: mark.z + mark.takeoff, yaw: 0 });
    assert(Pain.walk(g.map.blocks, g.p.x, g.p.z));
    g.dive(0, 1);
    cross(g, mark, hz);
  }
  for (const chapter of [2, 8]) {
    const g = new Game(chapter, 0);
    for (const e of g.enemies) e.hp = 0;
    g.phase = 2;
    g.openDoor(0);
    g.openDoor(1);
    const pallet = g.map.blocks.find((b) => b.kind === 'pallet');
    assert(pallet?.vault && !pallet.support);
    Object.assign(g.p, { x: pallet.x, y: pallet.y, z: pallet.z + 2.6, yaw: 0 });
    assert(Pain.walk(g.map.blocks, g.p.x, g.p.z));
    g.dive(0, 1);
    advance(g, 69);
    assert(g.p.vault?.crossed);
    const resumed = new Game(chapter, 0, () => {}, {}, g.snapshot());
    close(resumed.p.z, g.p.z);
    assert.deepEqual(resumed.p.vault, g.p.vault);
    cross(resumed, pallet, hz);
    assert(resumed.p.z < pallet.z - 3);
  }
  for (let i = 0; i < 8; i++) {
    const theta = (i * Math.PI) / 4,
      g = flatHurdle(theta);
    g.dive(Math.round(Math.sin(theta)), Math.round(Math.cos(theta)));
    const aim = g.p.diveYaw;
    g.p.yaw += Math.PI;
    cross(g, g.map.blocks[0], hz, { side: Math.cos(aim) * 0.5, forward: -Math.sin(aim) * 0.5, fire: true });
    close(g.p.yaw, Math.PI);
    assert(g.stats.air > 0);
    assert(g.p.x * Math.cos(aim) + g.p.z * Math.sin(aim) > 0.2, 'gentle course correction');
  }
}
{
  // Flight plan, steering and one-shot sounds survive a save over the lip.
  const { g, cues } = garageRun(2.3);
  advance(g, 78);
  assert(g.p.vault.crossed && cues.includes('vault'));
  const replay = [];
  const restored = new Game(1, 0, (event, name) => replay.push(name), {}, g.snapshot());
  assert.deepEqual(restored.p.vault, g.p.vault);
  for (const a of [g, restored]) advance(a, 180);
  for (const key of ['x', 'y', 'z', 'vy', 'poseTime']) close(restored.p[key], g.p[key]);
  assert.equal(restored.p.pose, 'prone');
  assert(!replay.includes('vault'));
  const landed = new Game(1, 0, () => {}, {}, restored.snapshot());
  assert.equal(landed.p.pose, 'prone');
  assert.equal(landed.p.vault, undefined);
  close(landed.p.z, g.p.z);
}
{
  // An ordinary jump may still cross the load-bearing B2 hurdle. A tagged
  // pallet does not become walkable, jumpable or roll-through scenery.
  const g = new Game(1, 0);
  const b = g.map.blocks.find((o) => o.support);
  Object.assign(g.p, { x: b.x, z: b.z + 2.21, y: 0, yaw: 0, vz: -6 });
  g.jump();
  advance(g, 87, { forward: 1 });
  assert(g.p.z < b.z - 0.6 && !g.p.vault);
  for (const action of ['jump', 'roll', 'sprint']) {
    const h = flatHurdle();
    h.p.vz = -6;
    if (action === 'jump') h.jump();
    if (action === 'roll') h.dive(0, 1, true);
    advance(h, 154, { forward: 1, run: true });
    assert(!h.p.vault && h.p.z > -2.0);
  }
}
for (const change of [
  (b) => {
    b.vault = false;
  },
  (b) => {
    b.gone = true;
  },
  (b) => {
    b.h = 0.85;
  },
  (b) => {
    b.d = 1.25;
  },
  (b) => {
    b.x = 1.61;
  },
  (b) => {
    b.z = -0.9;
  },
  (b) => {
    b.z = -4.9;
  },
  (b, g) => g.map.blocks.push({ x: 0, z: -4.4, y: 0, w: 4, d: 0.18, h: 4 }),
  (b, g) => g.map.blocks.push({ x: 0, z: -2.65, y: 1.6, w: 4, d: 0.1, h: 0.2, overhead: true }),
  (b, g) => g.map.blocks.push({ x: 0, z: -6.3, y: 1.55, w: 4, d: 0.1, h: 0.2, overhead: true }),
]) {
  const g = flatHurdle();
  change(g.map.blocks[0], g);
  g.dive(0, 1);
  assert(!g.p.vault);
  close(g.p.vy, motion.lift);
}
{
  // Contact after launch: no bypass of a wall that moves across the runout.
  const g = flatHurdle();
  g.dive(0, 1);
  advance(g, 48);
  const wall = { id: 1, x: 0, z: -4.3, y: 0, w: 4, d: 0.2, h: 3 };
  g.map.blocks.push(wall);
  advance(g, 180, { side: 0.3 });
  assert(g.p.steerBlocked && g.p.z >= wall.z + 0.49);
  assert.equal(g.p.vault, undefined);
}
{
  // Being forced down on a dive-only obstacle must never trap the player.
  const g = flatHurdle(),
    b = g.map.blocks[0];
  g.dive(0, 1);
  advance(g, 49);
  g.map.blocks.push({ id: 1, x: 0, z: -3.15, y: 0, w: 4, d: 0.2, h: 3 });
  advance(g, 190);
  close(g.p.y, b.h);
  assert.equal(g.p.bracedOn, b.id);
  advance(g, 155, { forward: -1 });
  assert(g.p.z > b.z + 1 && g.p.bracedOn === undefined);
  close(g.p.y, 0);
}
{
  const g = flatHurdle();
  g.dive(0, 1);
  advance(g, 48);
  const vault = g.p.vault;
  g.map.blocks[0].gone = true;
  advance(g, 177);
  assert(!vault.crossed && !g.p.vault && g.p.pose === 'prone');
  close(g.p.y, 0);
}
console.log(
  'Vault: B2 2.00–2.60 m, upper deck, both pallets, 8 directions, mid-air saves, clearance and moving blockers passed',
);

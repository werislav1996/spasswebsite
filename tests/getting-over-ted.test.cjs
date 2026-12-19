'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Climb = require('../getting-over-ted/model.js');

// Interpolate a continuous swipe in body coordinates. These helpers only send
// input and advance time. No teleports, checkpoint reloads or physics overrides.
function move(m, x, y, duration, wait) {
  const x0 = m.tx,
    y0 = m.ty,
    frames = Math.round(duration * 60);
  for (let i = 1; i <= frames; i++) {
    m.aim(x0 + ((x - x0) * i) / frames, y0 + ((y - y0) * i) / frames);
    m.step(1 / 60);
  }
  m.step(wait);
}

function climb(m, a, [beats = 0, variant = 0] = []) {
  if (a.gateExit) {
    // Reach the ring, swing the box to the pennant and release on the apex.
    m.step(beats * 0.2);
    const g = m.map.gates[a.index],
      hook = m.map.ledges[g.hook];
    const x = hook.x - m.x,
      y = hook.y + Climb.pad - m.y;
    move(m, x, y + 0.17, 0.35, 0.07);
    move(m, x, y - 0.14, 0.14, 0.06);
    assert.equal(m.held?.id, g.hook);
    assert.ok(m.pivot);
    move(m, -g.dir * 0.45, 0.76, 0.21, 0.02);
    for (let j = 0; j < 15; j++) {
      if (j > 6 && m.cleared & (1 << g.index) && m.vy < 1.5) break;
      m.step(0.05);
    }
    m.nudge(0, 0.32);
    m.step(0.42);
    assert.equal(m.stand, a.id, 'swing failed at ' + a.id);
    return;
  }
  const b = m.map.switches[a.zone];

  if (m.grip) move(m, m.tx, 0.43, 0.16, 0.27);
  if (m.map.rooms[a.zone].bone === m.on?.key && m.mode === 1) {
    const t = m.map.bones[a.zone];
    move(m, t.x - m.x, t.y - m.y, 0.27, 0.13);
  }
  if (a.key === m.map.rooms[a.zone].device && !(m.flags & (1 << a.zone))) {
    move(m, b.x - m.x, b.y - m.y, 0.24, 0.15);
    if (b.zone === 2) move(m, m.tx - 0.41, m.ty, 0.2, 0.1);
    m.step(0.48);
  }
  if (m.grip) move(m, m.tx, 0.5, 0.15, 0.24);
  m.step(beats * 0.22);
  const d = Math.sign(a.x - m.x),
    jump = (m.on?.boost && a.challenge) || m.on?.kind === 'toaster';
  if (jump) {
    // Set the paw under the centre of mass, then reach up while airborne.
    if (a.kind === 'butter') {
      for (let j = 0; j < 90 && m.on; j++) m.step(1 / 120);
    } else {
      move(m, 0, 0.35, 0.21, 0.05);
      move(m, -d * (variant % 3) * 0.12, -1.64, 0.067, 0.16);
    }
    move(m, 0, 1.2, 0.16, 0.03);
  } else if (variant !== 3 && Math.abs(a.x - m.x) > (variant === 1 ? 1.54 : 1.8)) {
    move(m, -d * 0.28, 0.24, 0.25, 0.08);
    move(m, -d * 0.28, -0.34, 0.2, 0.08);
    if (m.grip)
      move(
        m,
        -d * (0.28 + Math.min(0.62, Math.abs(a.x - m.x) - (variant === 1 ? 1.24 : 1.56))),
        -0.32,
        0.33,
        0.12,
      );
    move(m, m.tx, 0.36, 0.14, 0.23);
  }
  let h = a.y + 0.105 - m.y,
    dx = a.x - m.x;
  let q = Math.min(Math.abs(dx) - 0.05, Math.sqrt(Math.max(0.1, 2.06 ** 2 - (h + 0.18) ** 2)));
  let side = Math.sign(dx);
  move(m, q * side, h + 0.26, jump ? 0.115 : 0.29, jump ? 0.01 : 0.08);
  move(m, q * side, jump ? a.y - m.y - 0.44 : h - (a.round ? 0.34 : 0.19), jump ? 0.1 : 0.13, 0.08);
  if (m.grip?.id === a.id) {
    let xx = m.grip.u;
    move(m, xx, -0.49, variant === 2 ? 0.68 : 0.52, 0.19);
    move(m, xx, 0.27, 0.17, a.kind === 'toaster' ? 0.02 : 0.32);
  }
  assert.equal(m.stand, a.id, 'missed ' + a.id + ' (' + a.kind + ')');
}
// Each entry specifies the wait in 220 ms beats and the approach to the
// edge (1 = longer shuffle, 2 = stronger jump or slower pull, 3 = stay put).
const waits = [
  {
    11: [0, 2],
    23: [1],
    36: [6, 1],
    46: [14],
    49: [0, 3],
    50: [0, 1],
    52: [3],
    53: [1],
    58: [1],
    60: [1],
    67: [5],
    70: [0, 2],
  },
  {
    11: [0, 2],
    23: [1],
    26: [3],
    36: [0, 2],
    45: [4],
    47: [3],
    49: [0, 3],
    52: [6],
    58: [1],
    60: [1],
    70: [18, 1],
    72: [15],
  },
  {
    11: [0, 2],
    36: [3, 1],
    40: [3],
    47: [3],
    48: [0, 2],
    51: [2],
    52: [2],
    60: [0, 2],
    66: [1],
    67: [9],
    70: [0, 2],
  },
];
for (const [mode, timings] of waits.entries()) {
  test('Getting Over Ted · continuous summit run with all eight tasks, mode ' + mode, () => {
    const m = new Climb(mode);
    assert.equal(m.map.mainCount, 72);
    assert.equal(m.map.top, 100);
    for (const next of m.map.ledges.slice(1, m.map.mainCount + 1)) climb(m, next, timings[next.id]);
    assert.ok(m.finished);
    assert.equal(m.flags, 255);
    assert.equal(m.floorHigh, 72);
    assert.equal(m.cleared, 7);
    const events = m.drain();
    assert.equal(events.filter((e) => e.type === 'swing').length, 3);
    assert.deepEqual(
      events.filter((e) => e.type === 'crux').map((e) => e.id),
      [18, 45, 72],
    );
    assert.equal(events.filter((e) => e.type === 'switch').length, 8);
    assert.equal(events.filter((e) => e.type === 'win').length, 1);
    assert.ok(events.some((e) => e.type === 'toast'));
    if (mode === 1) {
      assert.equal(m.fish, 255);
      assert.equal(events.filter((e) => e.type === 'fish').length, 8);
      assert.ok(!events.some((e) => e.type === 'net'));
    }
    const time = m.time;
    m.step(2);
    assert.equal(m.time, time);
  });
}

test('Getting Over Ted · free paw movement applies no force, a floor stroke launches and falls back', () => {
  const m = new Climb();
  m.aim(-8, 4);
  m.step(0.5);
  assert.ok(Math.hypot(m.tx, m.ty) <= Climb.reach + 1e-9);
  assert.equal(m.height, 0);
  assert.equal(m.x, 0);
  m.aim(0.2, 0.5);
  m.step(0.25);
  m.aim(0.2, -1.6);
  m.step(0.4);
  assert.ok(m.height > 2);
  assert.equal(m.grip, null);
  assert.deepEqual(
    m.drain().map((e) => e.type),
    ['grip', 'release'],
  );
  m.aim(0.2, 0.5); // Tuck the paw back in to land on the box.
  m.step(1.5);
  assert.equal(m.stand, 0);
  assert.equal(m.height, 0);
  assert.equal(m.falls, 1);
  assert.equal(m.rescue(), false);
});

test('Getting Over Ted · an outstretched paw can catch a shelf during a fall', () => {
  const m = new Climb();
  m.aim(0.2, 0.5);
  m.step(0.25);
  m.aim(0.2, -1.6);
  m.step(0.4);
  assert.ok(m.vy > 0 && !m.grip);
  m.aim(1.5, 0.34);
  m.step(0.6);
  assert.equal(m.grip?.id, 3);
  assert.ok(m.height > 2 && !m.on);
  assert.equal(m.py, m.held.y + Climb.pad);
  m.nudge(0, 0.3);
  m.step(0.1);
  assert.ok(!m.grip && m.vy < 0);
});

test('Getting Over Ted · save and restore a loaded grip between simulation ticks', () => {
  const m = new Climb();
  m.aim(1.4, 1.1);
  m.step(0.32);
  assert.equal(m.grip, null);
  m.aim(1.4, 0.45);
  m.step(0.21);
  assert.equal(m.grip.id, 1);
  assert.equal(m.pivot, null);
  assert.ok(m.height > 0);
  const restored = new Climb(0, JSON.parse(JSON.stringify(m.save())));
  assert.deepEqual(restored.grip, m.grip);
  for (const sim of [m, restored]) {
    move(sim, 0.01, -0.49, 0.52, 0.19);
    sim.nudge(0, 0.32);
    assert.equal(sim.grip, null);
    sim.step(0.5);
    assert.equal(sim.stand, 1);
  }
  assert.deepEqual(restored.save(), m.save());
});

test('Getting Over Ted · same physical trajectory at 30, 60 and 120 Hz', () => {
  const traces = [30, 60, 120].map((fps) => {
    const m = new Climb();
    m.aim(0.1, -1.4);
    const samples = [];
    for (let frame = 0; frame < fps * 2; frame++) {
      m.step(1 / fps);
      if ((frame + 1) % (fps / 30) === 0) samples.push([m.x, m.y, m.vy, m.stand]);
    }
    return samples;
  });
  assert.deepEqual(traces[0], traces[1]);
  assert.deepEqual(traces[1], traces[2]);
});

test('Getting Over Ted · tangential load slips on ice and holds on rubber', () => {
  function swipe(material) {
    const m = new Climb();
    m.map.ledges[1].mat = material;
    m.aim(1.4, 1.1);
    m.step(0.32);
    m.aim(1.4, 0.45);
    m.step(0.21);
    const start = m.grip.u;
    m.aim(0.4, 0.38);
    m.step(0.14);
    return Math.abs(start - m.grip.u);
  }
  assert.ok(swipe('ice') > 0.1);
  assert.equal(swipe('rubber'), 0);
});

test('Getting Over Ted · pushing on the side of a ledge moves the box away', () => {
  const m = new Climb();
  m.aim(0.45, 0.53);
  m.step(0.3);
  m.aim(1.67, 0.53);
  m.step(0.25);
  assert.ok(m.x < -0.25);
  assert.equal(m.grip, null);
  assert.ok(m.drain().some((e) => e.type === 'tap' && e.mat === 'card'));
});

test('Getting Over Ted · a sideways fall swings automatically and an upward swipe releases with momentum', () => {
  const m = new Climb();
  m.aim(0.2, 0.5);
  m.step(0.25);
  m.aim(0.2, -1.6);
  m.step(0.4);
  m.aim(1.5, 0.34);
  m.step(0.6);
  assert.ok(m.pivot);
  const radius = m.pivot.radius;
  for (let i = 0; i < 36; i++) {
    m.step(1 / 120);
    assert.ok(Math.abs(Math.hypot(m.x - m.px, m.y - m.py) - radius) < 0.025);
  }
  assert.ok(m.vx > 4 && m.x > 1.3);
  const velocity = m.vx;
  m.nudge(0, 0.32);
  assert.equal(m.grip, null);
  assert.equal(m.vx, velocity);
  assert.equal(m.pivot, null);
});

test('Getting Over Ted · offset push creates torque, solid steel stops the box and paw underneath', () => {
  const m = new Climb();
  m.aim(1.4, 1.1);
  m.step(0.32);
  m.aim(1.4, 0.45);
  m.step(0.21);
  assert.ok(m.angle > 0.08);
  const v = new Climb();
  const l = v.map.ledges.find((l) => l.kind === 'steel');
  v.x = l.x;
  v.y = l.y - l.solid - Climb.half - 0.02;
  v.stand = -1;
  v.vy = 7;
  v.step(1 / 120);
  assert.ok(v.vy < 0 && v.y + Climb.half <= l.y - l.solid + 0.001);
  v.y = l.y - 1;
  v.rx = 0;
  v.ry = 0.95;
  v.seek(v.x, v.y + 0.24);
  assert.ok(Math.abs(v.y + v.ry + Climb.pad - (l.y - l.solid)) < 0.001);
});

test('Getting Over Ted · fragile holds break, survive a reload and return after a delay', () => {
  for (const id of [3, 28, 59, 65, 70]) {
    const m = new Climb(),
      l = m.map.ledges[id];
    m.x = l.x;
    m.y = l.y + Climb.half;
    m.stand = id;
    m.floorHigh = id;
    m.updatePaw();
    m.step(l.fragile + 0.06);
    assert.equal(l.active, false);
    assert.notEqual(m.stand, id);
    assert.equal(m.drain().filter((e) => e.type === 'break').length, 1);
    const resumed = new Climb(0, JSON.parse(JSON.stringify(m.save())));
    assert.equal(resumed.map.ledges[id].active, false);
    resumed.step(3.1);
    assert.ok(resumed.map.ledges[id].active);
  }
});

test('Getting Over Ted · curved and sloped surfaces have height profiles, shortcuts only hold the paw', () => {
  const m = new Climb();
  const tyre = m.map.ledges[4],
    roof = m.map.ledges[43];
  assert.ok(m.topAt(tyre, tyre.x) > m.topAt(tyre, tyre.x + 0.52));
  assert.ok(m.topAt(roof, roof.x - 0.3) > m.topAt(roof, roof.x + 0.3));
  const rings = m.map.ledges.filter((l) => l.shortcut);
  assert.equal(rings.length, 3);
  for (const ring of rings) {
    const a = new Climb();
    a.stand = -1;
    a.x = ring.x - 0.5;
    a.y = ring.y - 0.5;
    a.rx = 0.5;
    a.ry = 0.5;
    a.seek(ring.x, ring.y + 0.35);
    assert.equal(a.grip.id, ring.id);
    assert.ok(a.drain().some((e) => e.type === 'shortcut'));
    a.release();
    a.x = ring.x;
    a.y = ring.y + Climb.half + 0.04;
    a.vy = -4;
    a.step(0.04);
    assert.notEqual(a.stand, ring.id);
  }
});

test('Getting Over Ted · high steps require a launch and deep falls leave persistent creases', () => {
  const m = new Climb();
  const launch = m.map.ledges.filter((l) => l.boost || l.kind === 'toaster');
  assert.equal(launch.length, 5);
  for (const l of launch) {
    const gap = m.map.ledges[l.id + 1].oy - l.oy;
    assert.ok(gap > Climb.reach + Climb.half - Climb.pad);
  }
  m.stand = -1;
  m.x = -4.1;
  m.y = 8;
  m.peak = 7.6;
  m.updatePaw();
  m.step(1.4);
  assert.ok(m.bigFalls > 0 && m.wear > 0);
  assert.equal(new Climb(0, m.save()).wear, m.wear);
});

test('Getting Over Ted · all three ring shortcuts lead past three main ledges by paw input', () => {
  const main = new Climb();
  const detours = new Map([
    [10, [73, 0, 0, 0, 0.067]],
    [28, [74, 0, 0, 0.41, 0.03]],
    [55, [75, 0.24, 0, 0.41, 0.067, 0.7]],
  ]);
  function reach(m, target, wait) {
    move(m, 0, 1.2, 0.16, wait);
    const h = target.y + Climb.pad - m.y,
      dx = target.x - m.x;
    const q =
      Math.sign(dx) * Math.min(Math.abs(dx) - 0.02, Math.sqrt(Math.max(0.1, 2.06 ** 2 - (h + 0.18) ** 2)));
    move(m, q, h + 0.26, 0.115, 0.01);
    move(m, q, target.y - m.y - 0.44, 0.1, 0.08);
    assert.equal(m.grip?.id, target.id);
    const u = m.grip.u;
    move(m, u, -0.49, 0.52, 0.19);
  }
  for (let id = 1; id <= 55; id++) {
    climb(main, main.map.ledges[id], waits[0][id]);
    if (!detours.has(id)) continue;
    const [ring, push, delay, kick, speed, wait = 0] = detours.get(id);
    const m = new Climb(0, main.save()),
      goal = m.map.ledges[id + 4];
    m.step(wait);
    move(m, 0, 0.35, 0.21, 0.05);
    move(m, -Math.sign(m.map.ledges[ring].x - m.x) * push, -1.64, 0.067, 0.16);
    reach(m, m.map.ledges[ring], delay);
    assert.equal(m.pivot, null);
    move(m, m.tx - Math.sign(goal.x - m.x) * kick, -1.68, speed, 0.185);
    reach(m, goal, 0.03);
    move(m, m.tx, 0.27, 0.17, 0.32);
    assert.equal(m.stand, id + 4);
  }
});

test('Getting Over Ted · all blue rings take the weight without any further input', () => {
  for (const g of new Climb().map.gates) {
    const m = new Climb();
    m.stand = m.floorHigh = g.start;
    m.cleared = (1 << g.index) - 1;
    m.flags = 255;
    m.open.fill(1);
    m.ticks = 6000;
    m.animate(true);
    m.x = m.on.x;
    m.y = m.on.y + Climb.half;
    m.zone = m.zoneAt(m.height);
    m.updatePaw();
    const pin = m.map.ledges[g.hook],
      x = pin.x - m.x,
      y = pin.y + Climb.pad - m.y;
    move(m, x, y + 0.17, 0.35, 0.07);
    move(m, x, y - 0.14, 0.14, 0);
    assert.equal(m.held?.id, g.hook);
    const before = m.x;
    m.step(0.26);
    assert.ok(m.pivot?.travel > 0.12);
    assert.ok((m.x - before) * g.dir > 0.12);
    assert.ok(m.vx * g.dir > 1);
    assert.equal(m.drain().filter((e) => e.type === 'swing').length, 1);
    // A small vertical wobble while steering must not release the paw.
    m.nudge(-g.dir * 0.25, 0.06);
    assert.ok(m.pivot);
    m.nudge(0, 0.25);
    assert.equal(m.grip, null);
  }
});

test('Getting Over Ted · a saved swing resumes with identical momentum, grip and pulley travel', () => {
  const m = new Climb();
  for (let id = 1; id < 18; id++) climb(m, m.map.ledges[id], waits[0][id]);
  const pin = m.map.ledges[m.map.gates[0].hook];
  const x = pin.x - m.x,
    y = pin.y + Climb.pad - m.y;
  move(m, x, y + 0.17, 0.35, 0.07);
  move(m, x, y - 0.14, 0.14, 0.06);
  // Previous versions could save a ring grip while waiting for a button.
  const old = m.save();
  old.pivot = null;
  const resumed = new Climb(0, old);
  resumed.step(0.2);
  assert.ok(resumed.pivot?.travel > 0);
  move(m, 0.45, 0.76, 0.21, 0.02);
  assert.ok(m.pivot && m.pivot.travel > 0);
  const copy = new Climb(0, JSON.parse(JSON.stringify(m.save())));
  const landing = new Climb(0, m.save());
  landing.step(1.4);
  assert.equal(landing.stand, 18);
  assert.equal(landing.pivot, null);
  assert.equal(landing.grip, null);
  assert.equal(landing.drain().filter((e) => e.type === 'release').length, 1);
  for (const sim of [m, copy]) {
    sim.step(0.45);
    sim.nudge(0, 0.32);
    sim.step(0.42);
    assert.equal(sim.stand, 18);
  }
  assert.deepEqual(copy.save(), m.save());
});

test('Getting Over Ted · the hatch blocks direct launches and cannot be opened with a static grip', () => {
  for (const g of new Climb().map.gates) {
    const m = new Climb(),
      ledge = m.map.ledges[g.start];
    m.cleared = (1 << g.index) - 1;
    m.animate(true);
    m.x = ledge.x;
    m.y = ledge.y + Climb.half;
    m.stand = ledge.id;
    m.updatePaw();
    m.aim(0, 0.35);
    m.step(0.25);
    m.aim(0, -1.8);
    for (let step = 0; step < 95; step++) {
      m.step(1 / 120);
      assert.ok(m.y + Climb.half <= g.bottom + 0.001);
    }
    assert.equal(m.map.ledges[g.exit].active, false);
    assert.ok(!(m.cleared & (1 << g.index)));
  }
});

test('Getting Over Ted · falls are counted at the actual departure ledge below a previous record', () => {
  const m = new Climb();
  m.floorHigh = 54;
  const repeats = [];
  for (const id of [24, 24, 13, 13, 13]) {
    const start = m.map.ledges[id];
    m.support = id;
    m.peak = start.oy;
    m.y = Climb.half;
    m.land(m.map.ledges[0], 9);
    const fall = m.drain().find((e) => e.type === 'fall');
    assert.equal(fall.from, id);
    repeats.push(fall.repeat);
  }
  assert.deepEqual(repeats, [1, 2, 1, 2, 3]);
  assert.equal(m.floorHigh, 54);
});

// Give the box a stable initial perch, then use normal motion and collisions.
function onLedge(id, offset = 0) {
  const m = new Climb();
  m.flags = 255;
  m.open.fill(1);
  m.ticks = 6000;
  m.stand = m.floorHigh = m.support = id;
  m.cleared = m.map.gates.filter((g) => g.exit <= id).reduce((bits, g) => bits | (1 << g.index), 0);
  m.animate(true);
  m.x = m.on.x + offset;
  m.y = m.topAt(m.on, m.x) + Climb.half;
  m.zone = m.zoneAt(m.height);
  m.peak = m.height;
  m.updatePaw();
  return m;
}
function graspRing(index, delay) {
  const g = new Climb().map.gates[index],
    m = onLedge(g.start);
  const pin = m.map.ledges[g.hook],
    dx = pin.x - m.x,
    dy = pin.y + Climb.pad - m.y;
  move(m, dx, dy + 0.17, 0.35, 0.07);
  move(m, dx, dy - 0.14, 0.14, delay);
  assert.equal(m.held?.id, g.hook);
  return m;
}
test('Getting Over Ted · the release prompt predicts a reachable exit, even at the last blue ring', () => {
  for (const index of [0, 1, 2])
    for (const delay of [0.06, 0.25]) {
      const m = graspRing(index, delay),
        g = m.map.gates[index];
      move(m, -g.dir * 0.45, 0.76, 0.21, 0.02);
      for (let i = 0; i < 175 && !m.canDisembark; i++) m.step(1 / 120);
      if (index === 2 && delay === 0.25) {
        assert.ok(m.cleared & 4, 'a latch can open before the box has sufficient speed');
        assert.equal(m.canDisembark, false);
        continue;
      }
      assert.ok(m.canDisembark);
      m.nudge(0, 0.32);
      m.step(1.1);
      assert.equal(m.stand, g.exit);
    }
});
test('Getting Over Ted · a dangling cat never earns the nap, even across a reload', () => {
  for (const index of [0, 1, 2]) {
    const m = graspRing(index, 0.06);
    m.step(17);
    const copy = new Climb(0, m.save());
    copy.step(12);
    assert.ok(copy.held?.pendulum);
    assert.equal(copy.perched, 0);
    assert.equal(copy.slept, false);
    assert.equal(
      copy.drain().some((e) => e.type === 'sleep'),
      false,
    );
  }
  const m = new Climb();
  m.step(24);
  m.aim(0.7, 0.29);
  m.step(5);
  assert.ok(!m.slept);
  m.step(25);
  assert.ok(m.slept);
  assert.equal(m.drain().filter((e) => e.type === 'sleep').length, 1);
});
test('Getting Over Ted · riding the TV, laundry hoist and chocolate seesaw survives a mid-ride reload', () => {
  for (const id of [13, 34, 62]) {
    const m = onLedge(id, id === 62 ? 0.25 : 0),
      l = m.on;
    m.step(0.5);
    assert.equal(l.x, l.ox);
    assert.equal(l.y, l.oy);
    assert.equal(l.tilt, 0);
    m.step(0.49);
    assert.equal(m.drain().filter((e) => e.type === 'travel').length, 1);
    const copy = new Climb(0, m.save());
    for (const sim of [m, copy]) {
      sim.step(1.24);
      assert.equal(sim.stand, id);
      assert.ok(Math.abs(sim.height - sim.topAt(sim.on, sim.x)) < 1e-7);
      assert.ok(!sim.drain().some((e) => e.type === 'travel' || e.type === 'tap'));
    }
    for (const k of ['x', 'y', 'vx', 'vy', 'angle']) assert.equal(m[k], copy[k]);
    if (id === 13) assert.ok(Math.abs(m.x - l.ox - 0.64) < 0.001);
    if (id === 34) assert.ok(l.y - l.oy > 0.57 && m.x < l.ox - 0.4);
    if (id === 62) assert.ok(l.tilt > 0.16 && m.x > l.ox + 0.25);
  }
});
test('Getting Over Ted · the height history stays bounded and preserves the longest fall in old and new saves', () => {
  const m = new Climb();
  for (const drop of [4, 11, 3]) {
    m.peak = drop;
    m.land(m.on, 6);
  }
  assert.equal(m.longestFall, 11);
  m.trace = Array.from({ length: 1024 }, (_, i) => i % 100);
  m.ticks = 1024 * 120 - 1;
  m.step(1 / 120);
  assert.equal(m.trace.length, 513);
  assert.equal(m.traceEvery, 240);
  assert.deepEqual(m.trace.slice(0, 4), [0, 2, 4, 6]);
  const s = m.save(),
    copy = new Climb(0, s);
  assert.deepEqual(copy.trace, m.trace);
  assert.equal(copy.longestFall, 11);
  assert.equal(copy.traceEvery, 240);
  delete s.trace;
  delete s.traceEvery;
  delete s.longestFall;
  delete s.perched;
  const old = new Climb(0, s);
  assert.deepEqual(old.trace, [old.height]);
  assert.equal(old.traceEvery, 120);
  assert.equal(old.longestFall, 0);
});
test('Getting Over Ted · an unreachable golden bone gets a look but is never collected by an idle animation', () => {
  const m = onLedge(2);
  m.step(4.55);
  assert.equal(m.temptation, m.map.bones[0]);
  assert.equal(m.fish, 0);
  m.step(3);
  assert.equal(m.temptation, null);
  assert.equal(m.fish, 0);
});

function pushAcross(m, d, force = 1.25) {
  move(m, -d * 0.12, 0.29, 0.17, 0.09);
  move(m, -d * 0.12, -0.35, 0.17, 0.08);
  move(m, -d * force, -0.35, 0.27, 0.06);
  move(m, -d * 0.12, 0.7, 0.13, 0.06);
}
const crossings = [
  { tv: [2, 0], fridge: [0, 3], hammock: [9], dish: [15, 3], beam: [11], bed: [2] },
  { hammock: [9], dish: [15], beam: [11, 3], steel: [15, 1] },
  { tv: [2], fridge: [0, 3], hammock: [9], dish: [15, 3], pipe: [1], beam: [11], steel: [1, 2], bed: [2] },
];

for (const [mode, timings] of crossings.entries()) {
  test('V2 continuous climb across the city and glacier, mode ' + mode, () => {
    const m = new Climb(mode, null, 2);
    for (const route of m.map.paths.slice(0, m.map.rooms.length)) {
      assert.equal(m.on.key, route[0]);
      for (const key of route.slice(1)) {
        if (key === 'chute') {
          pushAcross(m, 1, 1.14);
          for (let j = 0; j < 500 && (!m.on || m.on.smooth || m.on.key === 'saddle'); j++) m.step(1 / 120);
          assert.equal(m.on?.key, 'lip');
        } else if (m.on?.key !== key) climb(m, m.map.at(key), timings[key]);
      }
    }
    assert.equal(m.on.key, 'bed');
    assert.equal(m.flags, 255);
    assert.equal(m.cleared, 7);
    assert.equal(m.falls, 0);
    assert.ok(m.finished);
    const events = m.drain();
    assert.ok(!events.some((e) => e.type === 'split'), 'tram and chute bypass the timed routes');
    for (const e of events.filter((e) => e.type === 'grip' || e.type === 'arrive')) {
      const ledge = m.map.ledges[e.id];
      assert.ok(!ledge.rescueFrom && ledge.kind !== 'wool-loop', 'main ascent used ' + ledge.key);
    }
    const trips = events
      .filter((e) => e.type === 'travel')
      .map((e) => e.motion);
    for (const expected of ['line', 'tram', 'ferry']) assert.ok(trips.includes(expected), expected);
  });
}

function startOn(key, mode = 0, offset = 0) {
  const m = new Climb(mode, null, 2);
  const a = m.map.at(key);
  m.stand = m.floorHigh = m.support = a.id;
  m.flags = (1 << a.stage) - 1;
  if (key === m.map.rooms[a.zone].device) m.flags |= 1 << a.zone;
  m.open = m.map.rooms.map((_, i) => Number(!!(m.flags & (1 << i))));
  m.cleared = m.map.gates.reduce((s, g) => s | (m.map.ledges[g.exit].oy <= a.oy ? 1 << g.index : 0), 0);
  m.ticks = 12000;
  m.zone = a.zone;
  m.animate(true);
  m.x = a.x + offset;
  m.y = m.topAt(a, m.x) + Climb.half;
  m.peak = m.high = m.height;
  m.updatePaw();
  m.highZone = m.stage;
  return m;
}
function chimney(mode) {
  const m = startOn('plank', mode);
  for (const key of ['ice', 'sign', 'pine', 'bell', 'saddle']) climb(m, m.map.at(key));
  return m;
}
function leaveAlps(m, timing) {
  climb(m, m.map.at('gondola'), timing);
  for (const key of ['chalet', 'chocolate', 'pass']) climb(m, m.map.at(key));
  assert.equal(m.on.key, 'pass');
  assert.equal(m.flags, 127);
  assert.equal(m.gondola, true);
}
function checkSplit(m, route, ticks) {
  const events = m.drain();
  const result = events.filter((e) => e.type === 'split');
  assert.deepEqual(result, [{ type: 'split', route, ticks }]);
  assert.deepEqual(events[events.indexOf(result[0]) - 1], { type: 'arrive', id: m.on.id });
  assert.equal(m.passage, null);
  const copy = new Climb(m.mode, JSON.parse(JSON.stringify(m.save())));
  assert.equal(copy.on.key, m.on.key);
  copy.land(copy.on, 0);
  assert.ok(!copy.drain().some((e) => e.type === 'split'));
}
const ridgePushes = [
  [1.36, 1.63, 1.5, 1.36],
  [1.14, 1.36, 1.14, 1.36],
  [1.14, 1.36, 1.14, 1.36],
];
for (let mode = 0; mode < 3; mode++) {
  test('A braked jump lands in deep snow. Both rescue holds lead back to the landing, mode ' + mode, () => {
    const m = chimney(mode);
    pushAcross(m, 1, 1.14);
    m.step(28 / 120);
    m.aim(-0.45, -1.72);
    m.step(130 / 120);
    assert.ok(!m.grip);
    m.aim(0.14, 0.3);
    for (let i = 0; i < 300 && m.on?.key !== 'powder'; i++) m.step(1 / 120);
    assert.equal(m.on?.key, 'powder');
    for (const k of ['rescue-low', 'rescue-high', 'lip']) climb(m, m.map.at(k));
    assert.equal(m.on?.key, 'lip');
    assert.equal(m.floorHigh, m.map.at('saddle').id);
    for (const k of ['spur', 'ledge', 'snow']) climb(m, m.map.at(k));
    assert.equal(m.passage, null);
    assert.ok(!m.drain().some((e) => e.type === 'split'));
    leaveAlps(m, [[4, 3], [], [5]][mode]);
    assert.equal(m.falls, 1);
  });
  test('The high ridge, bone and descent to the bell use ordinary paw gestures, mode ' + mode, () => {
    const m = chimney(mode);
    for (const k of ['ridge-0', 'ridge-1', 'ridge-2', 'ridge-3']) climb(m, m.map.at(k));
    const f = m.map.bones[6];
    move(m, f.x - m.x, f.y - m.y, 0.27, 0.13);
    assert.equal(m.fish, 64);
    for (const [i, key] of ['ridge-4', 'ridge-5', 'ridge-6', 'snow'].entries()) {
      assert.equal(m.passage.index, i + 4);
      pushAcross(m, 1, ridgePushes[mode][i]);
      m.step(0.48);
      assert.equal(m.on?.key, key);
    }
    checkSplit(m, 'ridge', [1524, 1516, 1694][mode]);
    leaveAlps(m, [[13], [], [2]][mode]);
    assert.equal(m.falls, 0);
  });
  test('A stopped box has a way out of the ice bowl, mode ' + mode, () => {
    const m = startOn('chute', mode, 1.8);
    for (const k of ['ice-step', 'ice-step-east', 'crossing', 'arete', 'ridge-6', 'snow'])
      climb(m, m.map.at(k));
    assert.equal(m.on.key, 'snow');
    assert.ok(!m.drain().some((e) => e.type === 'split'));
  });
}

test('Ridge timing resumes at the saved tick, including a previously collected bone', () => {
  const m = chimney(0);
  m.fish |= 64;
  for (const k of ['ridge-0', 'ridge-1', 'ridge-2', 'ridge-3']) climb(m, m.map.at(k));
  m.step(0.4); // Wait for the swinging bell without reaching for the bone.
  assert.equal(m.passage.index, 4);
  const paused = JSON.parse(JSON.stringify(m.save()));
  const resumed = new Climb(0, paused);
  assert.equal(resumed.ticks, m.ticks);
  assert.deepEqual(resumed.passage, m.passage);
  for (const sim of [m, resumed]) {
    for (const force of ridgePushes[0]) {
      pushAcross(sim, 1, force);
      sim.step(0.48);
    }
    assert.equal(sim.on?.key, 'snow');
    assert.equal(sim.fish, 64);
    assert.ok(!sim.events.some((e) => e.type === 'fish'));
    checkSplit(sim, 'ridge', 1516);
  }
  assert.equal(paused.passage.index, 4);
});

test('The ice follows the drawn contour, loses energy and leaves along the tangent', () => {
  const mountain = require('../getting-over-ted/mountain.js');
  const m = startOn('chute', 0, -3.99);
  const surface = m.on;
  m.aim(0.25, 0.54);
  let energy = 16 * m.height,
    peak = 0;
  for (let i = 0; i < 550 && m.on; i++) {
    m.step(1 / 120);
    assert.equal(m.grip, null);
    assert.ok(Math.abs(m.height - mountain.sample(surface, m.x)) < 1e-8);
    const next = 16 * m.height + 0.5 * (m.vx * m.vx + m.vy * m.vy);
    assert.ok(next <= energy + 1e-8);
    energy = next;
    peak = Math.max(peak, m.glide);
  }
  assert.equal(m.on, undefined);
  assert.ok(peak > 8 && m.vx > 5.6 && m.vx < 6);
  assert.ok(Math.abs(m.vy / m.vx - 0.745) < 1e-8);
  assert.equal(m.falls, 0);
  assert.equal(m.perched, 0);
});
test('Ice has no positive grip, even at low speed. Flat material coast is symmetric', () => {
  for (const d of [-1, 1]) {
    const m = startOn('chute', 0, 1.8);
    const l = m.on;
    l.contour = [
      [-8, m.height, 0],
      [0, m.height, 0],
    ];
    m.vx = d * 2;
    m.step(0.5);
    assert.ok(Math.abs(m.vx - d * 1.79) < 1e-6);
    m.aim(-d * 0.13, -0.85);
    m.step(0.19);
    assert.ok(m.brake > 0 && Math.abs(m.vx) < 1.65);
    assert.equal(m.grip, null);
    for (const key of ['powder', 'floor']) {
      const ground = startOn(key);
      ground.vx = d * 2;
      ground.step(0.5);
      assert.ok(Math.abs(ground.vx) < 0.2);
    }
  }
});
test('The training patch slides left into the snow clear of the main chute', () => {
  const m = startOn('first-frost', 0, 0.55);
  m.aim(0.12, 0.64);
  m.step(1.5);
  assert.equal(m.on?.key, 'soft-bank');
  assert.equal(m.falls, 0);
});
test('A rock arch permits passage below but blocks a rising box. A vertical wall blocks the side.', () => {
  const m = startOn('chute');
  const b = m.map.at('bridge');
  m.stand = -1;
  m.x = b.x;
  m.y = b.oy - 1.4;
  m.block(m.x - 0.1, m.y);
  assert.equal(m.y, b.oy - 1.4);
  const underside = m.topAt(b, m.x) - b.solid;
  m.y = underside - Climb.half + 0.03;
  m.vy = 6;
  m.block(m.x, m.y - 0.06);
  assert.ok(m.vy < 0 && m.y <= underside - Climb.half);
  const wall = m.map.at('west-wall');
  m.y = wall.y - 4;
  m.x = wall.x + wall.width / 2 + 0.35;
  m.vx = -7;
  m.block(m.x + 0.06, m.y);
  assert.ok(m.vx > 0);
});
test('Cracking ice gives one warning before breaking and comes back unloaded', () => {
  const m = startOn('ridge-2');
  const tile = m.on;
  m.step(1);
  assert.ok(tile.active && tile.stress > 0);
  assert.equal(
    m.drain().some((e) => e.type === 'crackle'),
    false,
  );
  m.step(0.5);
  assert.equal(m.drain().filter((e) => e.type === 'crackle').length, 1);
  assert.equal(tile.active, true);
  m.step(1.22);
  assert.equal(tile.active, false);
  assert.ok(m.drain().some((e) => e.type === 'break' && e.kind === 'floe'));
  m.step(3.2);
  assert.ok(tile.active && !tile.stress);
});
test('V2 reload preserves slide, flight, fracture, rope, tram, crane and cable car', () => {
  for (const [key, elapsed] of [
    ['chute', 0.6],
    ['chute', 2.02],
    ['ridge-2', 1.75],
    ['laundry', 1.6],
    ['tram', 1.9],
    ['cargo', 2.2],
    ['gondola', 0.65],
  ]) {
    const m = startOn(key, 0, key === 'chute' ? -3.99 : 0);
    m.aim(0.17, 0.39);
    m.step(elapsed);
    if (key === 'chute' && elapsed > 1) assert.ok(!m.on && m.vx > 0);
    const copy = new Climb(0, JSON.parse(JSON.stringify(m.save())));
    assert.equal(copy.returned, undefined, key);
    m.step(0.91);
    copy.step(0.91);
    for (const field of ['stand', 'support', 'floorHigh', 'flags', 'ticks', 'x', 'y', 'vx', 'vy'])
      assert.ok(Math.abs(m[field] - copy[field]) < 1e-7, key + ' ' + field);
  }
});
test('Legacy progress lands safely once and preserves every mode’s history', () => {
  for (const [mode, key] of ['tree', 'ice', 'gondola'].entries()) {
    const m = startOn(key, mode);
    const legacy = new Climb(mode);
    legacy.stand = legacy.support = legacy.floorHigh = legacy.map.at(key).id;
    legacy.flags = m.flags;
    legacy.ticks = 12000;
    legacy.high = 85;
    legacy.falls = 7;
    legacy.fish = 27;
    legacy.longestFall = 12;
    const original = legacy.save();
    const v2 = new Climb(mode, original, 2);
    assert.equal(v2.on.key, ['tree', 'plank', 'snow'][mode]);
    assert.equal(v2.returned, v2.on.key);
    assert.equal(v2.grip, null);
    assert.equal(v2.vx, 0);
    assert.deepEqual(legacy.save(), original);
    const resumed = new Climb(mode, v2.save());
    assert.equal(resumed.returned, undefined);
    for (const field of ['mode', 'ticks', 'high', 'flags', 'falls', 'fish', 'longestFall'])
      assert.equal(resumed[field], legacy[field]);
  }
});

test('Crossing a boundary in a fall keeps the horizontal position, tasks and rewards', () => {
  const reference = new Climb(0, null, 2);
  for (const room of reference.map.rooms.slice(1)) {
    for (const sign of [-1, 1]) {
      const m = startOn(room.entry);
      m.x = sign > 0 ? room.right - 0.1 : room.left + 0.1;
      m.y = room.start + Climb.half + 0.015;
      m.zone = m.zoneAt(m.height);
      m.stand = -1;
      m.vy = -12;
      m.fish = 255;
      m.flags = 255;
      m.cool = 0.2;
      const before = m.x;
      m.step(1 / 120);
      assert.ok(Math.abs(m.x - before) < 0.08, room.key);
      assert.equal(m.flags, 255);
      assert.equal(m.fish, 255);
    }
  }
});

test('Geometry and material braking remain stable at 30, 60 and 120 frames per second', () => {
  const landings = [];
  for (const fps of [30, 60, 120]) {
    const m = startOn('chute', 0, -3.99);
    m.aim(0.15, 0.55);
    for (let i = 0; i < fps * 3; i++) m.step(1 / fps);
    assert.equal(m.on.key, 'lip');
    landings.push(m.x);
  }
  assert.ok(Math.max(...landings) - Math.min(...landings) < 0.01);
});

test('Unknown anchor or a saved grip on smooth ice returns safely without losing history', () => {
  const m = startOn('saddle');
  m.fish = 33;
  for (const id of [999, m.map.at('chute').id]) {
    const resumed = new Climb(0, {
      ...m.save(),
      grip: { id, u: 0, age: 1 },
      pivot: { radius: 1, start: 0.7 },
    });
    assert.equal(resumed.on?.key, 'plank');
    assert.equal(resumed.grip, null);
    assert.equal(resumed.pivot, null);
    assert.equal(resumed.fish, 33);
    assert.equal(resumed.ticks, m.ticks);
  }
});

test('Moving an ID in the save file still restores the named stop, motion and highest point', () => {
  const m = startOn('tram');
  m.step(1.46);
  const save = m.save();
  save.names.unshift('retired-prop');
  save.mechanisms.unshift(null);
  save.loads.unshift(null);
  for (const k of ['stand', 'support', 'floorHigh', 'lastSafe']) save[k]++;
  const n = new Climb(0, save);
  assert.equal(n.on.key, 'tram');
  assert.equal(n.on.timer, m.on.timer);
  assert.equal(n.floorHigh, m.floorHigh);
  assert.equal(n.x, m.x);
});

test('An occupied tram carries the box once per tick, with no accumulated sideways impulse', () => {
  const m = startOn('tram'),
    offset = m.x - m.on.x;
  m.aim(0.15, 0.67);
  m.step(2.4);
  assert.ok(m.on.x < 2);
  assert.ok(Math.abs(m.x - m.on.x - offset) < 0.001);
  assert.ok(Math.abs(m.vx) < 0.001);
  m.step(3);
  assert.equal(m.drain().filter((e) => e.type === 'travel').length, 1);
  assert.ok(Math.abs(m.on.x + 4.04) < 1e-8);
});

// Alternative routes start at their actual fork. Numbers are the distance
// of a lateral push. Pairs select a wait and a reach, as on the main climb.
const detours = {
  crate: {},
  ottoman: {},
  spoon: { burger: [1.63, 1.5, 1.5] },
  balustrade: { 'awning-east': [[0, 1], 1.36, [0, 1]], trough: [1.5, 1.14, 1.14] },
  'pylon-0': {
    'pylon-0': [[], [0, 1], []],
    'pylon-4': [[0, 1], [], [0, 1]],
    'pylon-5': [1.36, 1.14, 1.36],
    'pylon-6': [1.36, 1.14, 1.36],
  },
  joist: { rungs: [[1], [], []] },
  wool: { wool: [[], [3, 1], []], scratch: [1.14, 1.14, 1.14] },
};
for (let mode = 0; mode < 3; mode++) {
  test('All seven other rooms offer a climbable detour, mode ' + mode, () => {
    for (const [start, moves] of Object.entries(detours)) {
      const path = new Climb(mode, null, 2).map.paths.find((p) => p[1] === start);
      const m = startOn(path[0], mode);
      if (start === 'joist') {
        m.flags |= 32;
        m.open[5] = 1;
        m.animate(true);
      }
      for (const k of path.slice(1)) {
        const a = m.map.at(k),
          step = moves[k]?.[mode];
        if (typeof step === 'number') {
          pushAcross(m, Math.sign(a.ox - m.x), step);
          m.step(k === 'burger' && mode === 2 ? 1.28 : 0.48);
          assert.equal(m.on?.key, k, start + ' to ' + k);
        } else climb(m, a, step);
        if (start === 'pylon-0' && k !== 'dish') assert.equal(m.passage.index, path.indexOf(k));
      }
      assert.equal(m.falls, 0, start);
      if (start === 'pylon-0') checkSplit(m, 'roofs', [1870, 1697, 1870][mode]);
      else assert.ok(!m.drain().some((e) => e.type === 'split'));
    }
  });
}

test('The roof clock starts at lift-off and survives a repeated landing on the antenna', () => {
  const m = startOn('antenna');
  m.step(1.5);
  m.aim(0.12, 0.29);
  m.step(0.26);
  m.aim(0.12, -0.35);
  for (let i = 0; i < 90 && m.on; i++) {
    assert.equal(m.passage, null);
    m.step(1 / 120);
  }
  assert.ok(!m.on && m.held?.key === 'antenna');
  const lap = { route: 'roofs', start: m.ticks, index: 0 };
  const copy = new Climb(0, JSON.parse(JSON.stringify(m.save())));
  for (const sim of [m, copy]) {
    assert.deepEqual(sim.passage, lap);
    sim.step(0.27);
    sim.aim(0.12, 0.7);
    sim.step(0.35);
    assert.equal(sim.on?.key, 'antenna');
    assert.deepEqual(sim.passage, lap);
  }
});

test('Skipping a pylon, falling on the route or using the net cancels just the attempt', () => {
  const m = startOn('antenna', 1);
  m.fish = 5;
  climb(m, m.map.at('pylon-0'), [0, 1]);
  assert.equal(m.passage.index, 1);
  const saved = m.save();
  for (const reason of ['skip', 'fall', 'net']) {
    const n = new Climb(1, saved);
    assert.deepEqual(n.passage, m.passage);
    n.land(n.on, 0);
    assert.deepEqual(n.passage, m.passage);
    if (reason === 'skip') n.land(n.map.at('pylon-2'), 0);
    if (reason === 'fall') {
      n.peak = n.height + 3;
      n.land(n.on, 7);
      assert.equal(n.falls, 1);
    }
    if (reason === 'net') assert.ok(n.rescue());
    assert.equal(n.passage, null);
    assert.equal(n.fish, saved.fish);
    assert.equal(n.floorHigh, reason === 'skip' ? n.map.at('pylon-2').id : saved.floorHigh);
    for (let i = 1; i < 7; i++) n.land(n.map.at('pylon-' + i), 0);
    n.land(n.map.at('dish'), 0);
    assert.ok(!n.drain().some((e) => e.type === 'split'));
  }
});

test('Missing, invalid or already finished V2 attempts cannot post a time on reload', () => {
  const m = startOn('pylon-6');
  const save = m.save();
  const good = { route: 'roofs', start: 11000, index: 7 };
  for (const passage of [
    undefined, { ...good, start: m.ticks + 1 }, { ...good, index: 8 },
    { ...good, index: 3 }, { ...good, route: 'ridge' }, { ...good, route: 'invalid' },
  ]) {
    const copy = new Climb(0, { ...save, passage });
    assert.equal(copy.passage, null);
    assert.equal(copy.on.key, 'pylon-6');
    copy.land(copy.map.at('dish'), 0);
    assert.ok(!copy.drain().some((e) => e.type === 'split'));
  }
});

for (let mode = 0; mode < 3; mode++) {
  test('Each of the eight bones is within reach, mode ' + mode, () => {
    for (const [zone, room] of new Climb(mode, null, 2).map.rooms.entries()) {
      const m = startOn(room.bone, mode),
        f = m.map.bones[zone];
      move(m, f.x - m.x, f.y - m.y, 0.27, 0.13);
      assert.ok(m.fish & (1 << zone), room.key);
    }
  });
  test('All three gold shortcuts reach their named exits without a reset, mode ' + mode, () => {
    const launches = {
      sofa: [
        [0.24, 0],
        [0.24, 0],
        [0, 0.06],
      ],
      pot: [
        [0, 0.24],
        [0, 0],
        [0, 0.24],
      ],
      ice: [
        [0.41, 0],
        [0.41, 0.06],
        [0.41, 0],
      ],
    };
    for (const [name, launch] of Object.entries(launches)) {
      const m = startOn(name, mode),
        hook = m.map.at(name + '-hook'),
        goal = m.map.at(hook.to);
      const [kick, wait] = launch[mode];
      const x = hook.x - m.x,
        y = hook.y + Climb.pad - m.y;
      move(m, x, y + 0.23, 0.34, 0.07);
      move(m, x, y - 0.24, 0.16, 0.06);
      assert.equal(m.held?.key, hook.key);
      move(m, m.grip.u, -0.49, 0.52, 0.19);
      move(m, m.tx - Math.sign(goal.x - m.x) * kick, -1.68, 0.067, 0.185);
      move(m, 0, 1.2, 0.16, wait);
      const h = goal.y + Climb.pad - m.y,
        dx = goal.x - m.x;
      const q =
        Math.sign(dx) * Math.min(Math.abs(dx) - 0.02, Math.sqrt(Math.max(0.1, 2.06 ** 2 - (h + 0.18) ** 2)));
      move(m, q, h + 0.26, 0.115, 0.01);
      move(m, q, goal.y - m.y - 0.44, 0.1, 0.08);
      if (m.held === goal) {
        move(m, m.grip.u, -0.49, 0.52, 0.19);
        move(m, m.tx, 0.27, 0.17, 0.32);
      }
      assert.equal(m.on?.key, goal.key);
    }
  });
  test('Releasing a pulley too early leaves its gate closed, mode ' + mode, () => {
    for (const gate of new Climb(mode, null, 2).map.gates) {
      const m = startOn(['tree', 'mast', 'crown'][gate.index], mode);
      const pin = m.map.ledges[gate.hook],
        x = pin.x - m.x,
        y = pin.y + Climb.pad - m.y;
      move(m, x, y + 0.17, 0.35, 0.07);
      move(m, x, y - 0.14, 0.14, 0);
      assert.equal(m.held?.key, pin.key);
      assert.ok(m.pivot);
      assert.equal(m.canDisembark, false);
      m.nudge(0, 0.32);
      assert.equal(m.grip, null);
      m.step(0.23);
      assert.equal(m.cleared & (1 << gate.index), 0);
    }
  });
}

test('A deep miss from the sky can reach the construction site with progress intact', () => {
  const m = startOn('pass');
  Object.assign(m, {
    zone: 7,
    flags: 255,
    fish: 255,
    stand: -1,
    x: -7.2,
    y: 87,
    vx: -3.75,
    vy: -5,
    rx: 0,
    ry: 0.18,
  });
  m.peak = m.height;
  m.aim(0, 0.18);
  m.updatePaw();
  for (let tick = 0; tick < 300 && !m.on; tick++) m.step(1 / 120);
  assert.equal(m.on?.key, 'girder');
  assert.equal(m.zone, 5);
  assert.equal(m.stage, 7);
  assert.equal(m.flags, 255);
  assert.equal(m.fish, 255);
  assert.equal(m.bigFalls, 1);
});
test('A short flight can still catch the opposite rim and swing automatically', () => {
  const m = startOn('chute', 0, -2.9);
  m.aim(0.72, 0.7);
  for (let tick = 0; tick < 520 && !m.grip; tick++) m.step(1 / 120);
  assert.equal(m.held?.key, 'lip');
  assert.ok(m.pivot);
});

test('The 120 Hz sweep catches a fast paw on ice rims and ropes, and a box leaving the edge mid-tick', () => {
  const m = startOn('ridge-2');
  const tile = m.on,
    edge = tile.x + tile.width * 0.5 + 0.26;
  assert.equal(m.contactHeight(tile, edge - 0.031, edge + 0.019, tile.y + 0.02, tile.y - 0.09), tile.y);
  assert.equal(m.contactHeight(tile, edge + 0.002, edge + 0.052, tile.y + 0.02, tile.y - 0.09), -Infinity);
  for (const key of ['ridge-2', 'laundry', 'sofa-hook', 'landing-ring']) {
    const n = startOn('saddle'),
      a = n.map.at(key);
    n.cleared = 0;
    n.animate(true);
    n.stand = -1;
    n.x = a.x - 0.2;
    n.y = a.y - 0.8;
    n.rx = 0.2;
    n.ry = 0.65;
    n.seek(a.x, a.y + 0.34);
    assert.equal(n.held?.key, key);
  }
});

// Each attempt starts on a genuine fork. From there the player only swipes or waits.
const recoveries = [
  ['cartons', 'packing-box'],
  ['novels', 'floor-cushion'],
  ['drawer', 'cutting-board'],
  ['bench', 'sunshade'],
  ['eaves', 'rain-gutter'],
  ['steel', 'safety-plank'],
];
test('Fallbacks leave the original eight paths first and distribute branches beyond the Alps', () => {
  const map = new Climb(0, null, 2).map;
  assert.deepEqual(map.rooms.map((r) => r.alternatives.length), [2, 2, 2, 2, 2, 2, 7, 2]);
  for (const [zone, [from, key]] of recoveries.entries()) {
    assert.deepEqual(map.rooms[zone].alternatives.at(-1), [from, key, from]);
    assert.equal(map.at(key).rescueFrom, from);
    const path = map.paths[zone];
    assert.equal(map.ledges[map.at(from).next[0]].key, path[path.indexOf(from) + 1]);
  }
  assert.deepEqual(map.rooms[7].alternatives.at(-1), ['cloud', 'wool-loop', 'star']);
});

for (let mode = 0; mode < 3; mode++) {
  for (const [from, key] of recoveries) {
    test('Falling paw catches ' + key + ' and climbs back to ' + from + ', mode ' + mode, () => {
      const m = startOn(from, mode), a = m.map.at(key);
      const previous = m.floorHigh;
      pushAcross(m, Math.sign(a.x - m.x), 1.36);
      m.step(0.08);
      m.aim(0, -0.65);
      for (let i = 0; i < 100 && !m.grip && !m.on; i++) m.step(1 / 120);
      assert.equal(m.held?.key, key);
      assert.ok(!m.on && m.vy < -4 && m.peak - m.height > 1.1);
      m.step(0.2);
      m.aim(0, 0.45);
      m.step(0.5);
      assert.equal(m.on?.key, key);
      assert.equal(m.floorHigh, previous);
      assert.equal(m.focus.key, from);
      const saved = JSON.parse(JSON.stringify(m.save()));
      for (const sim of [m, new Climb(mode, saved, 2)]) {
        assert.equal(sim.on?.key, key);
        climb(sim, sim.map.at(from));
        assert.equal(sim.on?.key, from);
        assert.ok(!sim.drain().some((e) => e.type === 'net'));
      }
    });
  }
  test('Falling from the cloud, swing on the loose yarn and release onto the star, mode ' + mode, () => {
    const m = startOn('cloud', mode);
    // The ascent to this cloud has already rung the bell and deployed the star.
    m.flags |= 128;
    m.open[7] = 1;
    m.animate(true);
    pushAcross(m, -1);
    m.step(0.23);
    m.aim(1.44, 0.7);
    for (let i = 0; i < 95 && !m.pivot; i++) m.step(1 / 120);
    assert.equal(m.held?.key, 'wool-loop');
    assert.ok(m.pivot && m.vy < -6 && !m.on);
    const start = m.x;
    m.nudge(-0.19, -0.13);
    m.step(0.3);
    const events = m.drain();
    assert.equal(events.filter((e) => e.type === 'swing').length, 1);
    assert.equal(events.filter((e) => e.type === 'saveGrip').length, 1);
    const saved = JSON.parse(JSON.stringify(m.save()));
    for (const sim of [m, new Climb(mode, saved, 2)]) {
      assert.equal(sim.held?.key, 'wool-loop');
      assert.ok(sim.pivot);
      sim.step(mode === 1 ? 0.5 : 0.25);
      assert.ok(sim.x - start > 2.4 && sim.vy > 2);
      sim.nudge(0, 0.35);
      assert.ok(!sim.pivot && !sim.grip);
      sim.step(0.115);
      sim.aim(0, 0.21);
      for (let i = 0; i < 290 && !sim.on; i++) sim.step(1 / 120);
      assert.equal(sim.on?.key, 'star');
      assert.equal(sim.cleared, saved.cleared);
      assert.equal(sim.flags, 255);
      assert.ok(!sim.drain().some((e) => e.type === 'net' || e.type === 'crux'));
    }
  });
}

// Drive the actual DOM listeners, render loop and V2 profile code. Only the
// browser shell and the two output devices (WebGL and audio) are stubs.
const gameScript = new (require('node:vm').Script)(
  require('node:fs').readFileSync(require.resolve('../getting-over-ted/game.js'), 'utf8'),
);
const Pose = require('../getting-over-ted/pose.js');
const unit = Math.min(844 / 5.86, 390 / 5.91);
const ms = (tick) => (tick * 1000) / 120;
function playGame(profile = null, version = 2) {
  const handlers = {},
    nodes = {},
    contacts = [];
  let now = 0,
    nextFrame,
    model;
  const store = new Map([['getting-over-ted.v' + version, JSON.stringify(profile)]]);
  const addEventListener = (name, fn) => {
    handlers[name] = fn;
  };
  const el = (id) =>
    (nodes[id] ??= {
      addEventListener,
      lastElementChild: {},
      setPointerCapture() {},
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
    });
  const click = (id) => handlers.click({ target: { closest: () => ({ dataset: { do: id } }) } });
  gameScript.runInNewContext({
    document: { getElementById: el, addEventListener, body: {} },
    location: { hostname: 'example.test', protocol: 'https:' },
    navigator: {},
    localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
    matchMedia: () => ({ matches: false }),
    addEventListener,
    performance: { now: () => now, timeOrigin: 1.7e12 },
    requestAnimationFrame(fn) {
      nextFrame = fn;
      return 1;
    },
    TedMountain: require('../getting-over-ted/mountain.js'),
    TedClimb: class extends Climb {
      emit(type, e) {
        if (['grip', 'release', 'arrive', 'split'].includes(type))
          contacts.push([type, this.ticks, this.map.ledges[e?.id]?.key || e?.route]);
        super.emit(type, e);
      }
    },
    ClimbView: class {
      unit = unit;
      cat = { skin() {} };
      reset(m) {
        model = m;
      }
      draw() {}
      act() {}
    },
    ClimbSound: class {
      stop() {}
      begin() {}
      act() {}
      update() {}
      pause() {}
      apply() {}
    },
  });
  click('start');
  return {
    contacts,
    click,
    handlers,
    el,
    get m() {
      return model;
    },
    frame(tick) {
      nextFrame((now = ms(tick)));
    },
    read() {
      return JSON.parse(store.get('getting-over-ted.v2'));
    },
  };
}

function point(tick, dx = 0, dy = 0, pointerId = 1) {
  return {
    timeStamp: ms(tick),
    pointerId,
    pointerType: 'touch',
    button: 0,
    preventDefault() {},
    clientX: 210 + (dx * unit) / 1.14,
    clientY: 210 + (dy * unit) / 1.14,
  };
}
function replay(hz, fps, bundle, slow, offset = 0) {
  const game = playGame(),
    h = game.handlers;
  let t = slow ? 29 * 120 : 0,
    x = 0,
    y = 0;
  const frameTicks = 120 / fps;
  let next = frameTicks;
  function renderUntil(end) {
    while (next <= end) {
      game.frame(next);
      next += frameTicks;
    }
  }
  renderUntil(t);
  h.pointerdown(point(t + offset));
  const points = [];
  function swipe(dx, dy, ticks) {
    for (let i = 120 / hz; i <= ticks; i += 120 / hz)
      points.push(point(t + i + offset, x + (dx * i) / ticks, y + (dy * i) / ticks));
    t += ticks;
    x += dx;
    y += dy;
  }
  if (slow) swipe(0.1, 0, 48);
  else {
    swipe(-0.79, -0.27, 20);
    swipe(0, 0, 12);
    swipe(-0.8, 2.25, 8);
  }
  for (let i = 0; i < points.length; i += bundle) {
    const group = points.slice(i, i + bundle);
    const last = group.at(-1);
    renderUntil(last.timeStamp * 0.12);
    // Some dispatchers also include the parent endpoint, others omit it.
    const samples = (i / bundle) % 2 ? group.slice(0, -1) : group;
    h.pointermove({ ...last, getCoalescedEvents: () => samples });
    assert.ok(game.m.ticks >= Math.floor(last.timeStamp * 0.12 - 1e-8));
  }
  assert.ok(game.m.tx !== 0.79, 'target moves while the finger is down');
  if (!slow && !offset) {
    assert.equal(game.m.held?.key, 'floor');
    assert.ok(Math.abs(game.m.grip.u + 0.26790181448) < 1e-9);
    assert.ok(Math.abs(game.m.vy - 2.0097312793) < 1e-9);
  }
  h.pointerup(points.at(-1));
  renderUntil(t + (slow ? 2 : 240));
  game.frame(t + (slow ? 2 : 240) + offset);
  game.click('pause');
  return { ...game, slot: game.read().saved[0] };
}

for (const hz of [30, 60, 120]) {
  for (const slow of [false, true]) {
    test('Live input at ' + hz + ' Hz · ' + (slow ? 'wake' : 'launch') + ' across frames and batches', () => {
      for (const fps of [30, 60, 120]) {
        for (const batch of [...new Set([1, hz / 30])]) {
          const { m, contacts, slot } = replay(hz, fps, batch, slow);
          if (slow) {
            assert.equal(m.tx.toFixed(4), '0.8599');
            assert.equal(m.perched.toFixed(3), '0.017');
            assert.equal(Pose.tuck(m.perched), 0);
            assert.equal(m.slept, true);
            assert.equal(m.ticks, 3530);
            assert.deepEqual(contacts, []);
          } else {
            assert.equal(m.ticks, 280);
            assert.equal(m.on.key, 'cartons');
            assert.equal(m.high.toFixed(3), '3.195');
            assert.ok(Math.abs(slot.x - 0.59527052553) < 1e-9);
            assert.ok(Math.abs(slot.y - 3.51891448502) < 1e-9);
            assert.deepEqual(contacts, [
              ['grip', 39, 'floor'],
              ['release', 67, undefined],
              ['arrive', 122, 'cartons'],
            ]);
          }
          const copy = new Climb(0, slot, 2);
          for (const k of ['x', 'y', 'vx', 'vy', 'tx', 'ty', 'stand', 'perched', 'ticks'])
            assert.equal(copy[k], m[k], k);
          assert.ok(Math.abs(copy.rest - m.rest) < 1e-9);
        }
      }
    });
  }
}

test('Fractional tick phase does not depend on sample or display frequency', () => {
  const a = replay(30, 120, 1, false, 0.37);
  for (const hz of [60, 120]) {
    const b = replay(hz, 30, hz / 30, false, 0.37);
    assert.deepEqual(a.contacts, b.contacts);
    for (const k of ['x', 'y', 'vx', 'vy', 'tx', 'ty', 'high', 'rest'])
      assert.ok(Math.abs(a.slot[k] - b.slot[k]) < 1e-9, k);
  }
});

test('Replant, same timestamp, stale samples, holds and cancellation never replay travel', () => {
  const g = playGame(),
    h = g.handlers,
    m = g.m;
  h.pointerdown(point(0));
  h.pointermove(point(0, 0.12));
  const tx = m.tx;
  assert.ok(Math.abs(tx - 0.91) < 1e-10);
  h.pointerdown(point(1, 3, 2, 2));
  h.pointermove(point(3, 4, 3, 2));
  h.pointerup(point(4, 4, 3, 2));
  assert.equal(m.tx, tx);
  g.frame(12);
  g.frame(18);
  h.pointermove(point(2, 1));
  h.pointermove(point(1, -1));
  assert.equal(m.tx, tx);
  h.pointermove(point(20, 1.1));
  assert.ok(Math.abs(m.tx - tx - 0.1) < 1e-10);
  h.pointermove(point(20.4, 1.2));
  h.pointercancel(point(21, 2));
  g.frame(22);
  h.pointermove(point(22, 3));
  assert.ok(Math.abs(m.tx - tx - 0.1) < 1e-10);
  h.pointerdown(point(22, -3, -2, 3));
  for (let i = 23; i < 121; i++) g.frame(i);
  assert.equal(m.ticks, 120);
  const rx = m.rx;
  h.pointermove(point(122, -2.7, -2, 3));
  assert.ok(Math.abs(m.rx - rx) < 1e-8, 'no movement spread backwards over the hold');
  h.lostpointercapture(point(123, 2, 3, 3));
  assert.ok(Math.abs(m.tx - tx - 0.4) < 1e-10);
});

test('A busy browser can deliver a correction late without losing it or advancing twice', () => {
  const { m, frame, handlers: h } = playGame();
  h.pointerdown(point(0));
  frame(9);
  h.pointermove(point(2, 0.05)); // Delivered about 58 ms late, after the frame has run.
  assert.equal(m.ticks, 9);
  assert.ok(Math.abs(m.tx - 0.84) < 1e-9);
  h.pointerup(point(2, 0.05));
  frame(12);
  assert.equal(m.ticks, 12);
  assert.ok(Math.abs(m.tx - 0.84) < 1e-9);
});

test('Sleep withstands small jitter, then ends on directed motion or a slow reversal after reload', () => {
  const m = new Climb(0, null, 2);
  m.step(35);
  assert.equal(Pose.tuck(m.perched), 1);
  assert.equal(m.drain().filter((e) => e.type === 'sleep').length, 1);
  for (let i = 0; i < 360; i++) {
    m.aim(0.79 + (i % 2 ? 0.001 : -0.001), 0.18);
    m.step(1 / 120);
  }
  assert.ok(m.perched > 37.9);
  const n = new Climb(0, m.save(), 2);
  assert.equal(Pose.tuck(n.perched), 1);
  const before = n.tx;
  for (const d of [0.001, 0.002, 0.001, 0, -0.001, -0.002]) {
    n.aim(before + d, n.ty);
    n.step(1 / 120);
    assert.equal(Pose.tuck(n.perched), 1);
  }
  n.nudge(-0.0011, 0);
  n.step(1 / 120);
  assert.equal(Pose.tuck(n.perched), 0);
  assert.ok(n.perched <= 1 / 120);
  assert.ok(Math.abs(n.tx - before + 0.0031) < 1e-10);
  assert.equal(n.vx, 0);
  assert.equal(n.vy, 0);
});

test('Contact · the paw seats first, the shoulder takes load in 75 ms and rebounds on release', () => {
  const m = new Climb(0, null, 2),
    p = new Pose();
  function draw() {
    for (const event of m.drain()) p.act(event);
    const state = m.save();
    p.update(m, 1 / 60, m.angle, false, false);
    const arm = p.arm(m.px - m.x, m.py - m.y, true, 0.443 + p.y);
    assert.deepEqual(arm.joints.at(-2).slice(0, 2), [m.px - m.x, m.py - m.y]);
    assert.deepEqual(m.save(), state);
  }
  m.aim(0.2, -0.36);
  m.step(9 / 120);
  assert.equal(m.held.mat, 'wood');
  draw();
  assert.ok(p.squeeze > 0 && p.load === 0);
  m.step(4 / 120);
  draw();
  assert.ok(p.load > 0 && p.load < 0.18 + 0.82 * m.strain);
  m.step(5 / 120);
  draw();
  const load = p.load;
  assert.ok(Math.abs(load - (0.18 + 0.82 * m.strain)) < 1e-9);
  m.nudge(0, 0.32);
  draw();
  assert.equal(p.squeeze, 0);
  assert.equal(p.load, load);
  m.step(0.05);
  draw();
  assert.ok(p.load > 0 && p.load < load);
  m.step(0.06);
  draw();
  assert.equal(p.load, 0);
});

test('Contact · material, slip and brake change the joints even with reduced motion', () => {
  function contact(mat, sliding = 0, still = false) {
    const m = new Climb(0, null, 2);
    m.aim(0.2, -0.36);
    m.step(0.2);
    m.held.mat = mat;
    m.sliding = sliding;
    const p = new Pose().update(m, 1 / 60, 0, still, false);
    const arm = p.arm(m.px - m.x, m.py - m.y, true, 0.443);
    return { bend: arm.elbowX, shoulder: arm.joints[2][1], ...p };
  }
  for (const still of [false, true]) {
    const wood = contact('wood', 0, still),
      card = contact('card', 0, still),
      sliding = contact('wood', 1, still);
    assert.ok(card.flex > wood.flex && card.shoulder < wood.shoulder);
    assert.ok(wood.squeeze > card.squeeze && wood.squeeze > sliding.squeeze);
    assert.ok(sliding.scratch > 0 && sliding.bend !== wood.bend);
    const m = new Climb(0, null, 2),
      p = new Pose();
    m.scrabble = 0.34;
    p.update(m, 0, 0, still, false);
    assert.ok(p.scratch > 0);
    m.stand = m.map.at('chute').id;
    m.brake = 0.85;
    p.update(m, 0, 0, still, false);
    assert.ok(p.brace > 0 && p.squeeze > 0 && p.scratch === 0 && !m.grip);
  }
});

test('Contact · a harder landing folds deeper, the low corner leads, an edge catch stays asymmetric', () => {
  function landing(speed, angle = 0, edge = false) {
    const m = new Climb(0, null, 2),
      p = new Pose();
    m.angle = angle;
    if (edge) m.x = m.on.x + m.on.width / 2 + 0.2;
    m.land(m.on, speed);
    for (const e of m.drain()) p.act(e);
    const wear = m.wear;
    m.ticks += 5;
    p.update(m, 0, 0, false, false);
    const { impact, corner } = p;
    m.ticks += 30;
    p.update(m, 0, 0, false, false);
    assert.equal(p.impact, 0);
    assert.equal(Math.abs(p.corner), 0);
    assert.equal(m.wear, wear);
    return { impact, corner };
  }
  const full = landing(11);
  assert.ok(full.impact > landing(5).impact && full.corner === 0);
  assert.ok(landing(11, 0.25).corner < 0 && landing(11, -0.25).corner > 0);
  const edge = landing(11, 0, true);
  assert.ok(edge.corner < 0 && edge.impact < full.impact);
});

test('Contact · multiple physics ticks trigger the claw layers, release and landing only once per frame', () => {
  const context = { TedAudio: class {}, window: {} };
  const file = require.resolve('../getting-over-ted/sound.js');
  require('node:vm').runInNewContext(require('node:fs').readFileSync(file, 'utf8'), context);
  const sound = new context.window.ClimbSound({ effects: true });
  const m = new Climb(0, null, 2);
  const sounds = [];
  sound.ctx = { currentTime: 1 };
  for (const method of ['_air', '_tone', 'sample', 'collar']) sound[method] = () => sounds.push(method);
  for (const event of [
    { type: 'grip', mat: 'wood', speed: 8, catchSpeed: 5 },
    { type: 'release', mat: 'wood', vy: 5 },
    { type: 'land', mat: 'card', speed: 10, edge: 0.5 },
  ]) {
    sounds.length = 0;
    sound.act(event, m);
    const count = sounds.length;
    assert.ok(count > 0);
    sound.act(event, m);
    assert.equal(sounds.length, count);
  }
});

test('V1 profile migration keeps summit records, skins and bones without inventing splits', () => {
  const old = new Climb(2);
  old.step(0.75);
  old.fish = 17;
  const profile = {
    mode: 2,
    best: [340.5, 398, 421],
    wins: 4,
    skin: 6,
    bones: 255,
    badges: 9,
    saved: [null, null, old.save()],
    history: [{ runs: 5 }, { runs: 4 }, { runs: 7 }],
  };
  const game = playGame(profile, 1);
  game.click('pause');
  const migrated = game.read();
  for (const k of ['mode', 'best', 'wins', 'skin', 'bones', 'badges'])
    assert.deepEqual(migrated[k], profile[k], k);
  assert.deepEqual(
    migrated.history.map((h) => h.runs),
    [5, 4, 7],
  );
  assert.deepEqual(
    migrated.history.map((h) => h.splits),
    [{}, {}, {}],
  );
  assert.equal(migrated.saved[2].v, 2);
  assert.equal(migrated.saved[2].fish, 17);
  assert.equal(migrated.saved[2].ticks, old.ticks);
  assert.equal(playGame(migrated).m.fish, 17);
});

test('Only a faster finish replaces the selected mode’s split, even across pause and reload', () => {
  const m = chimney(0);
  for (const key of ['ridge-0', 'ridge-1', 'ridge-2', 'ridge-3']) climb(m, m.map.at(key));
  const bone = m.map.bones[6];
  move(m, bone.x - m.x, bone.y - m.y, 0.27, 0.13);
  for (const force of ridgePushes[0].slice(0, 3)) {
    pushAcross(m, 1, force);
    m.step(0.48);
  }
  assert.equal(m.on.key, 'ridge-6');
  const saved = [m.save(), null, null];
  for (const previous of [undefined, 1630, 1524, 1400]) {
    const game = playGame({
      saved,
      prefs: { guide: false },
      bones: 64,
      history: [{ splits: { roofs: 1870, ridge: previous } }, { splits: { ridge: 1516 } }],
    });
    assert.doesNotMatch(game.el('hint').textContent, /Über den Grat/);
    game.click('pause');
    game.frame(36000);
    game.click('resume');
    game.frame(36000);
    assert.equal(game.m.ticks, m.ticks);
    assert.deepEqual(game.m.passage, m.passage);
    assert.equal(game.read().history[0].splits.ridge, previous);
    pushAcross(game.m, 1, ridgePushes[0][3]);
    game.m.step(0.48);
    // Blur between the landing tick and the next render must commit both
    // the position and the result, even if the page closes immediately.
    if (previous === undefined) game.handlers.blur();
    else game.frame(36000);
    const result = game.read();
    const best = Math.min(previous ?? Infinity, 1524);
    assert.deepEqual(
      result.history.map((h) => h.splits),
      [{ roofs: 1870, ridge: best }, { ridge: 1516 }, {}],
    );
    assert.equal(result.saved[0].stand, m.map.at('snow').id);
    assert.equal(result.saved[0].passage, undefined);
    assert.equal(game.contacts.filter(([type]) => type === 'split').length, 1);
    if (previous === undefined) {
      game.click('resume');
      game.frame(36000);
    }
    assert.match(game.el('hint').textContent, /Über den Grat · 12,700 s/);
    assert.equal(game.el('hint').textContent.includes('Bestzeit!'), !previous || previous > 1524);

    const reloaded = playGame(result);
    reloaded.frame(10);
    assert.ok(!reloaded.contacts.some(([type]) => type === 'split'));
    assert.doesNotMatch(reloaded.el('hint').textContent, /Über den Grat/);
    reloaded.click('pause');
    reloaded.click('home');
    reloaded.click('records');
    assert.match(reloaded.el('sheet').innerHTML, /Über den Dächern.*15,583 s/);
    assert.match(reloaded.el('sheet').innerHTML, best === 1524 ? /12,700 s/ : /11,667 s/);
    reloaded.click('back');
    reloaded.click('modes');
    reloaded.click('mode1');
    reloaded.click('records');
    assert.match(reloaded.el('sheet').innerHTML, /Über den Grat.*12,633 s/);
    assert.doesNotMatch(reloaded.el('sheet').innerHTML, /Über den Dächern/);
  }
});

test('Releasing a finger preserves a loaded grip. Blur drops only pending input, not momentum', () => {
  const game = playGame(),
    { m, handlers: h } = game;
  h.pointerdown(point(0));
  for (let i = 1; i <= 20; i++) h.pointermove(point(i, (-0.79 * i) / 20, (-0.27 * i) / 20));
  h.pointermove(point(32, -0.79, -0.27));
  for (let i = 1; i <= 8; i++) h.pointermove(point(32 + i, -0.79 - (0.8 * i) / 8, -0.27 + (2.25 * i) / 8));
  assert.equal(m.held?.key, 'floor');
  h.pointerup(point(40, -1.59, 1.98));
  h.pointerdown(point(40, 2, 2, 7));
  assert.equal(m.held?.key, 'floor');
  h.pointermove(point(40.5, 2.05, 2, 7));
  assert.ok(m.vy > 1.9);
  assert.ok(Math.abs(m.rest - 1 / 240) < 1e-9);
  h.blur();
  const saved = game.read();
  const copy = playGame(saved);
  assert.deepEqual(copy.m.grip, m.grip);
  for (const k of ['vx', 'vy', 'x', 'y', 'rest', 'tx', 'ty']) assert.equal(copy.m[k], m[k], k);
  game.click('resume');
  h.pointermove(point(41, 1, 1, 7));
  for (let tick = 1; tick <= 240; tick += 3) {
    game.frame(tick);
    copy.frame(tick);
  }
  assert.equal(JSON.stringify(m.save()), JSON.stringify(copy.m.save()));
  assert.equal(m.on?.key, 'cartons');
});

test('Hover consumes only the missing endpoint, Shift and right-button reposition work across batches', () => {
  const { m, handlers: h } = playGame();
  const mouse = (x, movementX, timeStamp) => ({
    clientX: x,
    clientY: 130,
    movementX,
    movementY: 0,
    pointerType: 'mouse',
    timeStamp,
  });
  for (const [last, total] of [
    [110, 10],
    [120, 12],
  ]) {
    const from = m.tx;
    const batch = [mouse(last - 6, 4, last), mouse(last, 6, last + 1)];
    h.pointermove({ ...mouse(last + total - 10, total, last + 2), getCoalescedEvents: () => batch });
    assert.ok(Math.abs(m.tx - from - (total * 1.14) / unit) < 1e-10);
  }
  const from = m.tx;
  h.pointermove({ ...mouse(180, 58, 131), buttons: 2 });
  assert.equal(m.tx, from);
  h.pointermove({ ...mouse(190, 10, 140), shiftKey: true });
  assert.ok(Math.abs(m.tx - from - (10 * 1.14 * 0.39) / unit) < 1e-10);
});

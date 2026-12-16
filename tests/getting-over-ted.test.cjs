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
  if (a.n === 5 && m.mode === 1) {
    const t = m.map.bones[a.zone];
    move(m, t.x - m.x, t.y - m.y, 0.27, 0.13);
  }
  if (a.n === 6 && !(m.flags & (1 << a.zone))) {
    move(m, b.x - m.x, b.y - m.y, 0.24, 0.15);
    if (b.zone === 2) move(m, m.tx - 0.41, m.ty, 0.2, 0.1);
    m.step(0.48);
  }
  if (m.grip) move(m, m.tx, 0.5, 0.15, 0.24);
  m.step(beats * 0.22);
  const d = Math.sign(a.x - m.x),
    jump = m.on?.boost || m.on?.kind === 'toaster';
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

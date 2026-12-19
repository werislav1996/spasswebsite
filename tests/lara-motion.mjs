import assert from 'node:assert/strict';
import { harness, driver, villa } from './lara-route.mjs';
import { enter, recover, start, blocked } from '../lara-die-verlorene-dose/simulation.js';
import { indexTerrain } from '../lara-die-verlorene-dose/terrain.js';
import { T, human, animate, renderPose } from './lara-model.mjs';

const pos = (o, y = 0) => o.localToWorld(new T.Vector3(0, y, 0));
const copy = (s) => JSON.parse(JSON.stringify(s));
const actor = () => human(new T.Scene());
const point = (h, at) => new T.Vector3(h.axis === 'x' ? h.edge : at, h.top, h.axis === 'z' ? -h.edge : -at);
const error = (v, h) => Math.hypot(v.y - h.top, (h.axis === 'x' ? v.x : -v.z) - h.edge);
function setup(s = start(0)) {
  const g = harness(), a = actor(), sounds = [];
  enter(g, s);
  const original = g.level.afterStep;
  g.sound = name => sounds.push(name);
  g.level.afterStep = function (game, dt) {
    original?.call(this, game, dt);
    renderPose(a, game, dt);
  };
  return { g, a, p: g.s.p, sounds, ...driver(g) };
}

// Run the unmodified villa first. The earlier rope/ladder affects the arm's
// Euler order in the original rig, so rendering only the last jump can hide bugs.
const v = setup();
let hanging, ledge, branch, approach = 0, switching, lastSupport;
let frames = 0, kneeFrames = 0, footFrames = 0, drift = 0, hold = 0, swaps = 0;
const update = v.g.level.afterStep;
function support(a, h) {
  const { top } = h;
  const hands = a.limbs.map(l => pos(l.hand));
  const feet = a.limbs.map(l => pos(l.foot, -0.102));
  const knees = a.limbs.map(l => pos(l.knee));
  const on = (pt, height) => Math.abs(pt.y - top - height) <= 0.012 &&
    ((h.axis === 'x' ? pt.x : -pt.z) - h.edge) * h.sign >= 0.02;
  return {
    hands, feet, knees,
    hand: hands.some(pt => error(pt, h) <= 0.012),
    knee: knees.some(pt => on(pt, 0.082)),
    foot: feet.some(pt => on(pt, 0)),
  };
}
function lengths(a) {
  for (const l of a.limbs) {
    assert(Math.abs(pos(l.arm).distanceTo(pos(l.elbow)) - 0.314) < 1e-6);
    assert(Math.abs(pos(l.hand).distanceTo(pos(l.elbow)) - 0.297) < 1e-6);
    assert(Math.abs(pos(l.leg).distanceTo(pos(l.knee)) - 0.403) < 1e-6);
    assert(Math.abs(pos(l.knee).distanceTo(pos(l.foot)) - 0.364) < 1e-6);
    assert(l.elbow.rotation.x <= 0 && l.knee.rotation.x >= 0);
  }
}
v.g.level.afterStep = function (g, dt) {
  update.call(this, g, dt);
  const { p } = g.s;
  if (!g.s.race || p.z < 41 || p.z > 43 || branch) return;
  if (p.reaching) approach++;
  if (p.hang && p.hang.edge === 42) {
    ledge = copy(p.hang);
    if (p.pose === 'hang') {
      hanging = copy(g.s);
      for (const l of v.a.limbs) assert(error(pos(l.hand), ledge) < 0.012, 'rest grip');
    }
    lastSupport = pos(v.a.limbs[p.hang.support].hand);
  }
  if (!ledge || (!p.pull && !frames)) return;
  // Retain the last *measured* support through the state change. Do not
  // condition the rest of this test on the continued existence of p.pull.
  const now = support(v.a, ledge);
  if (!frames) switching = now.hands.map(hand => error(hand, ledge));
  frames++;
  lengths(v.a);
  assert(now.hand || now.foot || now.knee, 'unsupported pull frame ' + frames);
  if (now.knee) kneeFrames++;
  if (now.foot) footFrames++;
  if (!footFrames) {
    assert(now.hand, 'hand released before foot placement');
    drift = Math.max(drift, now.hands[ledge.support].distanceTo(lastSupport));
  }
  for (const joint of [...now.knees, ...now.feet])
    assert(-joint.z <= ledge.edge || joint.y >= ledge.top - 0.004, 'joint through deck');
  if (frames === 3) console.log('Grip error at transfer and two ticks later (m)', switching, now.hands.map(h => error(h, ledge)));
  if (p.ground) {
    assert(now.foot && -now.feet[0].z > 42.3 && -now.feet[1].z > 42.3);
    assert(Math.abs(p.z - 42.55) < 1e-6 && p.y === 2.6);
    branch = copy(g.s);
  }
};
villa(v.g);
assert(approach > 1 && hanging && branch && frames === 56 && kneeFrames >= 3 && footFrames >= 12);
console.log('Villa', { frames, kneeFrames, footFrames, approach });

for (const dir of [1, -1]) {
  const { p, run, a, sounds } = setup(copy(hanging));
  const h = p.hang;
  run(12);
  let anchor, active, samples = 0, freeTravel = 0;
  for (const x of [dir, -dir, dir]) {
    const start = p.x;
    let changes = 0;
    for (let k = 0; k < 32; k++) {
      const old = a.limbs.map(l => pos(l.hand));
      run(1, { x });
      assert(p.pose === 'shimmy' && p.hang);
      lengths(a);
      const at = h.support, hand = pos(a.limbs[at].hand);
      if (at !== active) {
        if (active != null) {
          assert(samples >= 7 && freeTravel >= 0.12, 'no real reaching motion');
          swaps++;
          changes++;
        }
        anchor = point(h, h.hands[at].at);
        active = at;
        samples = freeTravel = 0;
      }
      samples++;
      hold++;
      drift = Math.max(drift, anchor.distanceTo(hand));
      freeTravel += old[1 - at].distanceTo(pos(a.limbs[1 - at].hand));
      if (!k && x !== dir) assert(hand.distanceTo(old[at]) < 0.025, 'reversal');
    }
    assert(changes >= 2 && Math.abs((p.x - start) * x - 32 * 2.15 / 90) < 1e-6);
  }
  for (let k = 0; k < 130; k++) {
    run(1, { x: dir });
    for (const l of a.limbs) assert(Math.abs(pos(l.hand).x) < 2, 'glove beyond lip');
  }
  const { x, step } = p, before = a.limbs.map(l => pos(l.hand));
  sounds.length = 0;
  run(45, { x: dir });
  assert(p.x === x && p.step === step && p.pose === 'hang' && !sounds.length);
  assert(Math.abs(x - (dir > 0 ? h.max : h.min)) < 1e-9);
  a.limbs.forEach((l, i) => assert(pos(l.hand).distanceTo(before[i]) < 0.001));
}
// Short counter-inputs must not restart every reach before the hand lands.
for (const x of [1, -1]) {
  const { p, run, a } = setup(copy(hanging));
  let changes = 0, last = p.hang.support;
  for (let k = 0; k < 90; k++) {
    run(1, { x: k % 9 === 8 ? -x : x });
    const h = p.hang, at = h.support;
    const hand = pos(a.limbs[at].hand);
    assert(hand.distanceTo(point(h, h.hands[at].at)) <= 0.025);
    assert(Math.abs(pos(a.hips).x - p.x) < 0.12);
    if (at !== last) changes++;
    last = at;
  }
  assert(changes >= 6 && Math.abs(p.x - hanging.p.x) > 1.5);
}

assert(hold > 150 && swaps >= 12 && drift <= 0.025);
console.log('Loaded hands', { hold, swaps, drift });

{
  const { g, p, run, go, a } = setup(copy(branch));
  run(25);
  go(p.x, 42.275);
  assert(Math.abs(p.z - 42.431) < 0.01);
  const from = new T.Vector3(p.x, p.y, p.z);
  run(1, { hit: 1 });
  assert(p.pull?.down && from.distanceTo(new T.Vector3(p.x, p.y, p.z)) < 0.001);
  let peak = 0, turns = 0, n = 0;
  const h = p.pull.h;
  const pivot = pos(a.limbs[0].foot, -0.102);
  let toe;
  while (!p.hang && n++ < 95) {
    const before = new T.Vector3(p.x, p.y, p.z), yaw = p.yaw;
    run(1);
    const now = support(a, h);
    assert(now.hand || now.foot || now.knee, 'unsupported descent ' + n);
    if (n <= 6) assert(now.feet[0].distanceTo(pivot) < 0.004);
    if (n >= 7 && n <= 22) {
      toe ??= now.feet[1];
      assert(now.feet[1].distanceTo(toe) < 0.004, 'slipping while turning');
    }
    assert(!blocked(g.level, p.x, p.z, p.y, 1.72, 0.28), 'descent through wall');
    if (Math.abs(yaw - p.yaw) > 0.001) turns++;
    peak = Math.max(peak, before.distanceTo(new T.Vector3(p.x, p.y, p.z)));
  }
  assert(n === 81 && turns >= 12 && peak < 0.07 && p.hang && Math.abs(p.y - 0.7) < 1e-6);
  console.log('Descent', { n, turns, peak });
  run(1, { drop: 1 });
  assert(!p.hang && !p.pull && p.vy < 0);
  run(50);
  assert(p.ground && p.y === 0);
}

function obstacle(g, x, z, base, top, w = 2, d = 0.16) {
  const b = { x, z, base, top, w, d, type: 'wall' };
  g.level.walls.push(b);
  indexTerrain(g.level);
  return b;
}
{
  const { g, p, run, sounds } = setup(copy(hanging));
  obstacle(g, 0.83, 41.65, 0, 3, 0.2);
  run(45, { x: 1 });
  const { step, x } = p;
  sounds.length = 0;
  run(45, { x: 1 });
  assert(x < 0.5 && p.x === x && p.pose === 'hang' && p.step === step && !sounds.length);
  const roof = obstacle(g, 0, 42.55, 3.66, 4.8);
  run(1, { jump: 1 });
  assert(p.hang && !p.pull, 'low exit');
  roof.disabled = true;
  run(1, { jump: 1 });
  run(15);
  assert(p.pull);
  roof.disabled = false;
  run(28);
  assert(p.hang && !p.pull && !p.ground, 'lost exit returns to hang');
  recover(g);
  assert(!g.s.p.hang && !g.s.p.pull && g.s.p.pose === 'idle');
}
{
  const { g, p, run } = setup(copy(branch));
  obstacle(g, p.x, 41.66, 2.7, 3.5);
  run(1, { hit: 1 });
  assert(p.ground && !p.pull && !p.hang);
}
{
  const { g, p, run } = setup(copy(branch));
  Object.assign(p, { x: 0, z: 42.431, yaw: Math.PI });
  // Neither end touches the side wall, but the turning head would hit it.
  obstacle(g, 0.5, 42.34, 2.6, 4.5, 0.16, 0.6);
  run(1, { hit: 1 });
  assert(p.ground && !p.pull && !p.hang && p.y === 2.6);
}
for (const climbing of [false, true]) {
  const { p, g, run } = setup(start(8, null, 1));
  const plate = g.level.walls.find(b => b.type === 'break' && b.j === 1);
  Object.assign(p, { x: plate.x, z: plate.z - plate.d / 2 - 0.36, ground: false, y: -1.8 });
  run(1, { grip: 1 });
  assert(p.hang?.fragile === 1);
  g.s.fallen[1] = 1.47;
  run(1, { jump: climbing });
  assert(climbing ? p.pull : p.hang);
  run(6);
  assert(!plate.disabled && (p.hang || p.pull));
  run(1);
  assert(plate.disabled && !p.hang && !p.pull && p.vy < 0 && p.pose === 'fall');
}
{
  const legacy = copy(hanging);
  delete legacy.layoutVersion;
  for (const k of ['hands', 'support', 'sway', 'dir', 'move', 'age', 'swing']) delete legacy.p.hang[k];
  const { run, p } = setup(legacy);
  run(1, { jump: 1 });
  run(64);
  assert(p.ground && p.y === 2.6 && !p.pull);
}

// The same actual villa stone on both X faces and its far Z face.
for (const [axis, edge, sign] of [['x', -2, 1], ['x', 2, -1], ['z', 46, -1]]) {
  const { p, run, a } = setup();
  Object.assign(p, { x: 0, z: 44, y: 0.67, ground: false, [axis]: edge - sign * 0.37 });
  run(1, { grip: 1 });
  const h = p.hang;
  assert(h && h.axis === axis && h.sign === sign && h.edge === edge);
  for (let k = 0; k < 49; k++) {
    run(1, { x: k < 25 ? 1 : -1 });
    const hand = pos(a.limbs[h.support].hand);
    assert(hand.distanceTo(point(h, h.hands[h.support].at)) < 0.025);
  }
  run(1, { jump: 1 });
  for (let n = 0; n < 55; n++) {
    run(1);
    const now = support(a, h);
    assert(now.hand || now.foot || now.knee);
  }
  assert(p.ground && Math.abs(p[axis] - (edge + sign * 0.55)) < 1e-6);
}

// Use the real wall, ladder and rope. Keep the hands fixed at the lip through
// the switch from a rung to an edge with no horizontal bounds.
for (const type of ['ladder', 'wall', 'rope']) {
  const { g, p, a, run } = setup();
  const c = g.level.climbs.find(c => c.type === type && c.z === 40.9);
  Object.assign(p, { x: c.x, z: c.z - 0.54, y: c.base });
  run(1, { hit: 1 });
  assert.equal(p.climb?.type, type);
  run(21, { y: 1 });
  const phase = p.step;
  run(20);
  assert.equal(phase, p.step);
  let contacts = 0;
  for (let k = 0; k < 220 && !p.ground; k++) {
    run(1, { y: 1 });
    if (!p.pull) continue;
    assert(!p.pull.h.along);
    const now = support(a, p.pull.h);
    if (now.hand) contacts++;
    assert(now.hand || now.knee || now.foot);
  }
  assert(contacts > 20 && p.ground && p.y === c.top);
}

// Project a fixed point on each upper arm into the world YZ plane. The
// direction must advance through two full strokes (also catches a frozen rig).
for (const hz of [30, 60, 90, 120]) {
  const a = actor(), prior = [], total = [0, 0];
  let max = 0, back = 0;
  for (let k = 0; k <= 5 * hz; k++) {
    const t = k / hz;
    animate(a, 'swim', t, 4 * t, 1 / hz, { swim: true, ground: false, roll: 0, action: 0 });
    a.root.updateMatrixWorld(true);
    for (const [i, l] of a.limbs.entries()) {
      const arm = pos(l.elbow).sub(pos(l.arm));
      const angle = Math.atan2(-arm.z, -arm.y);
      if (k > hz) {
        const d = angle - prior[i], diff = Math.atan2(Math.sin(d), Math.cos(d));
        total[i] += diff;
        max = Math.max(max, Math.abs(diff));
        back = Math.max(back, -diff);
      }
      prior[i] = angle;
    }
  }
  assert(total.every(n => n > 4 * Math.PI && Math.abs(n - 16) < 0.02));
  assert(back < 0.001 && max <= Math.PI / 15 * 30 / hz);
  for (const pose of ['dive', 'swim', 'idle']) {
    let angle = a.limbs[1].arm.rotation.x;
    for (let n = 0; n < hz; n++) {
      animate(a, pose, 5 + n / hz, 20 + 4 * n / hz, 1 / hz,
        { swim: pose !== 'idle', ground: pose === 'idle', stroke: 0 });
      const next = a.limbs[1].arm.rotation.x;
      const diff = Math.atan2(Math.sin(next - angle), Math.cos(next - angle));
      assert(Math.abs(diff) < 10 / hz, 'turn when changing stroke');
      angle = next;
    }
  }
  console.log('Swim (deg/frame)', { hz, max: max * 180 / Math.PI, back });
}

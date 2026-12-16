'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Climb = require('../getting-over-ted/model.js');
const Pose = require('../getting-over-ted/pose.js');

function poseAt(m, pose = new Pose(), dt = 1 / 60) {
  pose.update(m, dt, m.angle, false, false);
  const arm = pose.arm(m.px - m.x, m.py - m.y, true, 0.443 + pose.y * 0.84);
  for (const point of arm.joints) assert.ok(point.every(Number.isFinite));
  const [x, y] = arm.joints.at(-2);
  assert.ok(Math.abs(m.x + x - m.px) < 1e-9 && Math.abs(m.y + y - m.py) < 1e-9);
  return arm;
}

test('Getting Over Ted · symmetric reaches shorten the exposed arm without shortening the stroke', () => {
  for (const side of [-1, 1]) {
    const m = new Climb();
    m.aim(side * 2.03, 0.43);
    m.step(0.4);
    const before = m.save();
    const arm = poseAt(m);
    assert.equal(m.pawSide, side);
    assert.ok(side * arm.x > 2.02);
    const [x, y] = arm.joints[2];
    const span = Math.hypot(arm.x - x, arm.y - y);
    // The old shoulder was fixed 0.275 from centre, even on the opposite reach.
    const sameSide = Math.hypot(arm.x - side * 0.275, arm.y - 0.401);
    assert.ok(span > sameSide * 0.75 && span < sameSide * 0.8);
    assert.deepEqual(m.save(), before);
  }
});

test('Getting Over Ted · the steering dead band keeps a vertical stroke on one side', () => {
  const m = new Climb(),
    p = new Pose();
  m.aim(-1.7, 0.85);
  m.step(0.32);
  poseAt(m, p);
  assert.equal(p.side, -1);
  for (const x of [-0.09, 0.09, -0.1, 0.03]) {
    m.aim(x, 0.89);
    m.step(0.1);
    poseAt(m, p);
    assert.equal(m.pawSide, -1);
  }
  m.aim(1.72, 0.89);
  m.step(0.14);
  poseAt(m, p);
  assert.equal(m.pawSide, 1);
  assert.ok(p.side > -1 && p.side < 0);
  for (let i = 0; i < 18; i++) poseAt(m, p);
  assert.ok(p.side > 0.99);
});

test('Getting Over Ted · a swing retains its original paw across the centre line and a reload', () => {
  const m = new Climb(),
    p = new Pose();
  m.stand = m.floorHigh = 17;
  m.x = m.on.x;
  m.y = m.on.y + Climb.half;
  m.updatePaw();
  m.aim(-1.06, 1.38);
  m.step(0.4);
  m.aim(-1.06, 1.07);
  m.step(0.12);
  assert.ok(m.pivot && m.px < m.x);
  m.aim(0.45, 0.76);
  for (let i = 0; i < 32; i++) {
    m.step(1 / 60);
    poseAt(m, p);
    assert.equal(m.pawSide, -1);
  }
  assert.ok(m.px > m.x + 0.6);
  const saved = m.save();
  const copy = new Climb(0, JSON.parse(JSON.stringify(saved)));
  assert.equal(copy.pawSide, -1);
  assert.ok(copy.pivot);
  copy.nudge(0, 0.4);
  copy.step(0.025);
  assert.equal(copy.grip, null);
  assert.equal(copy.pawSide, 1);
  delete saved.pawSide;
  const old = new Climb(0, saved);
  assert.ok(old.pivot && old.grip);
  poseAt(old);
});

test('Getting Over Ted · the paw clears the rim on pushes and passes behind the head overhead', () => {
  const m = new Climb(),
    p = new Pose();
  m.aim(0.2, 0.5);
  m.step(0.25);
  m.aim(0.2, -1.6);
  m.step(0.335);
  const down = poseAt(m, p);
  assert.ok(down.elbowX > 0.58 && down.elbowZ > 0.5);
  const high = new Climb();
  high.aim(0.12, 2.05);
  high.step(0.4);
  const up = poseAt(high);
  assert.ok(up.z < 0 && up.joints[2][1] > 0.7);
});

test('Getting Over Ted · both resting paws stay on opposite ends of the tilted rim', () => {
  const m = new Climb(),
    p = new Pose();
  for (const angle of [-0.74, 0, 0.74]) {
    p.update(m, 1 / 60, angle, true, true);
    const [lx, ly] = p.rim(-0.324, 0.96, -0.02),
      [rx, ry] = p.rim(0.324, 0.96, -0.02);
    const left = p.arm(lx, ly, false, 0.443),
      right = p.arm(rx, ry, true, 0.443);
    assert.ok(left.elbowX < right.elbowX);
    assert.ok(Math.abs(Math.atan2(ry - ly, rx - lx) - angle) < 1e-10);
    assert.equal(p.lag, 0);
    assert.equal(p.tip, 0);
  }
});

test('Getting Over Ted · a close paw stays in front of the muzzle, then clears the ears', () => {
  const m = new Climb();
  for (const x of [-0.18, 0.18]) {
    m.aim(x, 0.81);
    m.step(0.35);
    const arm = poseAt(m);
    assert.ok(arm.z > 0.78 && arm.elbowZ > 0.5);
  }
  m.aim(0.1, 1.95);
  m.step(0.4);
  assert.ok(poseAt(m).z < 0);
});

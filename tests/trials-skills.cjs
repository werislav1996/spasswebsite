// Run with node tests/trials-skills.cjs. Only the fixtures below supply inputs.
const assert = require('node:assert/strict');
const P = require('../trials-and-errors/physics.js');
const { skills, bikes, arena } = require('../trials-and-errors/tracks.js');
const inputs = [
  [0, 540, 715, 35, 742],
  [240, 470, 680, 35, 672],
  [0, 400, 650, 30, 610],
  [360, 440, 685, 35, 644],
  [240, 430, 665, 35, 644],
  [340, 420, 680, 40, 480],
];
// Landing tick, position, finish tick, points, stop tick, position, points.
const expected = [
  [896, 27.203, 1657, 100, 1236, 34.637, 97],
  [859, 27.329, 1614, 95, 1176, 34.546, 99],
  [829, 27.265, 1556, 98, 1151, 34.344, 96],
  [862, 27.250, 1629, 98, 1161, 34.513, 100],
  [843, 27.282, 1605, 97, 1150, 34.605, 97],
  [855, 27.192, 1635, 100, 1148, 34.460, 99],
];
const create = (id, i = 0) => P.create(arena(id), bikes[i]);
function input(i, jump, t) {
  const [forward, takeoff, back, duration, brake] = inputs[i];
  const pause = i === 5 && t >= 125 && t < 225;
  const gas = !pause && t < (jump ? takeoff : brake);
  return [+gas, +(!jump && t >= brake), t < forward ? 1 : jump && t >= back && t < back + duration ? -1 : 0];
}
assert.deepEqual(skills.map(([id]) => id), [
  'wheelie', 'jump', 'back', 'balance', 'slow', 'tricks', 'precision', 'braking',
]);
assert.equal(arena(6).end.x, 48);
assert.equal(arena(7).gate, 24);
assert.equal(arena(7).parts.at(-1).x, 30);
assert.equal(arena(7).end.x, 50);
for (const [i, bike] of bikes.entries()) {
  const [land, lx, finish, points, stop, sx, brakes] = expected[i];
  for (const jump of [true, false]) {
    const s = create(jump ? 6 : 7, i), key = s.track.skill;
    assert.equal(s.stats.precision, 0);
    assert.equal(s.stats.braking, 0);
    let held = 0;
    while (!s.finished && s.ticks < 7200) {
      assert.equal(s.stats[key], 0);
      const air = s.air;
      P.step(s, ...input(i, jump, s.ticks));
      assert(!s.wreck);
      if (jump && s.attempt.tick === s.ticks) {
        assert(s.ground && air > 0.12 && !s.air && s.impact < 10 && P.cos(s.a) >= 0.9);
        assert(!s.finished && s.stats.precision === 0);
      }
      if (!jump) {
        held = s.x > 30 && s.wheels.every((w) => w.contact.loaded) &&
          Math.abs(s.vx) < 0.45 && P.cos(s.a) > 0.96 ? held + 1 : 0;
        assert.equal(s.attempt.hold, held);
        assert.equal(s.finished, held === 96);
      }
    }
    assert(s.finished && s.finish === s.time && !s.faults);
    assert(jump ? s.x >= 48 : s.attempt.entry >= 8 && s.x < s.track.end.x);
    assert.equal(s.attempt.tick, jump ? land : stop);
    assert.equal(+s.attempt.x.toFixed(3), jump ? lx : sx);
    assert.equal(s.ticks, jump ? finish : stop);
    assert.equal(s.stats[key], jump ? points : brakes);
    console.log(bike.name, s.track.name, s.attempt.tick, s.attempt.x.toFixed(3), 'm, finish', s.ticks, s.stats[key], 'pt');
  }
}

function ride(id, cmd) {
  const s = create(id);
  while (!s.finished && s.ticks < 7200 && !s.wreck) P.step(s, ...cmd(s.ticks));
  assert(s.finished && !s.wreck);
  return s;
}
const wide = ride(6, () => [1]);
assert.equal(+wide.attempt.x.toFixed(2), 30.73);
assert.equal(wide.stats.precision, 0);
for (const [until, x] of [[770, 37.07], [700, 32.05]]) {
  const s = ride(7, (t) => [+(t < until), +(t >= until)]);
  assert.equal(+s.x.toFixed(2), x);
  assert.equal(s.attempt.reason, 'outside');
  assert.equal(s.stats.braking, 0);
}
const through = ride(7, () => [1]);
assert(through.x >= 50 && !through.attempt.hold && !through.stats.braking);
const steep = ride(6, (t) => [+(t < 540)]);
assert(steep.attempt.reason === 'angle' && !steep.stats.precision);
const front = ride(6, (t) => [+(t < 540), 0, -(t >= 715 && t < 740)]);
assert(front.stats.precision > 0 && front.wheels[1].landed === front.attempt.tick);

// Isolate strict thresholds, same-tick contacts, interrupted holds and deadlines.
function landAt(x, air, vy, origin = 19.4) {
  const s = create(6);
  Object.assign(s, { x, y: 0.75, air, vy, flight: { x: origin, a: 0 } });
  P.step(s);
  assert(s.ground === 2 && !s.wreck);
  return s;
}
assert.equal(landAt(27.2, 0.12, -5).attempt.reason, 'flight');
assert.equal(landAt(27.2, 0.5, -5, 23).attempt.reason, 'flight');
assert.equal(landAt(27.2, 0.5, -10).attempt.reason, 'impact');
const first = landAt(30, 0.5, -5);
Object.assign(first, { x: 27.2, y: 0.75, vy: -3, air: 0.25, flight: { x: 25, a: 0 } });
P.step(first);
assert.equal(first.attempt.x, 30);
assert.equal(first.attempt.tick, 1);
for (const crash of [false, true]) {
  const s = create(6);
  while (s.ticks < 896) P.step(s, ...input(0, true, s.ticks));
  assert(s.attempt.tick && !s.stats.precision);
  if (crash) {
    s.y = -9;
    P.step(s);
    assert(s.wreck && s.attempt.tick == null && !s.stats.precision);
  }
  P.retry(s);
  assert(!s.wreck && !s.x && !s.stats.precision && s.attempt.tick == null);
}
for (const tick of [7200, 7201]) {
  const s = landAt(27.2, 0.5, -5);
  Object.assign(s, { x: 47.99, vx: 6, ticks: tick - 1 });
  P.step(s);
  assert(s.finished && s.ticks === tick);
  assert.equal(s.stats.precision, tick === 7200 ? 100 : 0);
}
const slow = create(7);
Object.assign(slow, { x: 23.99, y: 1.3, vx: 4 });
P.step(slow);
assert(slow.attempt.reason === 'slow' && slow.attempt.entry < 8);
Object.assign(slow, { x: 23.99, vx: 12 });
P.step(slow);
assert(slow.attempt.entry < 8 && slow.attempt.entryTick === 1);
Object.assign(slow, { x: 34.5, y: 0.705, vx: 0 });
for (let t = 0; t < 96; t++) P.step(slow, 0, 1);
assert(slow.finished && !slow.stats.braking);
const hold = create(7);
while (hold.ticks < 1235) P.step(hold, ...input(0, false, hold.ticks));
assert(hold.attempt.hold === 95 && !hold.finished);
hold.vx = 1;
P.step(hold, 0, 1);
assert(!hold.attempt.hold && !hold.finished);
P.retry(hold);
assert(hold.attempt.entry == null && !hold.attempt.hold && !hold.stats.braking);
console.log('12 measured runs, overshoots, short stop, bypass, landing limits, entry, retries and deadline OK');

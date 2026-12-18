// Run from any directory with node tests/trials-classic.cjs.
const assert = require('node:assert/strict');
const { tracks, bikes, riders } = require('../trials-and-errors/classic/tracks.js');
const P = require('../trials-and-errors/classic/physics.js');
const routes = require('./trials-classic-routes.json');
const run = (s, n, ...input) => {
  for (let k = 0; k < n; k++) P.step(s, ...input);
  return s;
};
assert.equal(tracks.length, 48);
assert.equal(new Set(tracks.map((t) => JSON.stringify(t.parts))).size, 48);
assert.equal(new Set(tracks.map((t) => t.name)).size, 48);
assert.equal(riders.flatMap((r) => r.lines).length, 52);
assert.equal(routes.length, 53);
assert.equal(new Set(routes.filter((r) => r.bike === 0).map((r) => r.id)).size, 48);
assert.equal(new Set(routes.map((r) => r.bike)).size, 6);
let vmax = 0,
  takeoff = 0,
  travel = 0,
  landings = 0,
  loops = 0,
  stops = 0;
for (const { id, bike, ticks, seq } of routes) {
  const t = tracks[id],
    s = P.create(t, bikes[bike]);
  assert.equal(s.x, t.cps[0].x);
  assert.equal(s.vx, 0);
  assert(
    seq[0].slice(1).some((v) => v !== 0),
    'timer must start on first input'
  );
  for (const [count, g, b, l] of seq) {
    assert(g >= 0 && g <= 1 && b >= 0 && b <= 1 && Math.abs(l) <= 1 && Number.isInteger(count) && count > 0);
    for (let i = 0; i < count; i++) {
      const x = s.x,
        y = s.y,
        air = s.air;
      assert(!s.finished);
      P.step(s, g, b, l);
      assert(!s.wreck, t.name + ' crash at ' + s.ticks);
      assert(Math.hypot(s.x - x, s.y - y) < 0.19, t.name + ' discontinuity');
      assert(Math.abs(s.x - x - s.vx * P.dt) < 1e-10 && Math.abs(s.y - y - s.vy * P.dt) < 1e-10);
      vmax = Math.max(vmax, s.vx);
      travel = Math.max(travel, ...s.wheels.map((w) => w.travel));
      if (!air && s.air > 0) takeoff++;
      if (air > 0.1 && s.ground) landings++;
    }
  }
  assert(s.finished && s.x >= t.end.x && s.faults === 0, t.name);
  assert.equal(s.ticks, ticks);
  assert.equal(s.splits.length, t.cps.length - 1);
  assert.equal(s.loop, t.loops.length);
  assert(s.time <= t.limits[3][0]);
  if (!bike) {
    loops += s.loop;
    stops += s.cp;
  }
  console.log(String(id + 1).padStart(2, 0), t.name, bikes[bike].name, s.time.toFixed(3) + ' s', s.cp + ' CP');
}
assert(vmax > 19 && travel > 0.14 && landings >= 48 && takeoff > landings && loops === 5);
const flat = { ...tracks[0], parts: [{ x: -6, y: 0, X: 100, Y: 0, type: 'c' }], cps: [{ x: 0, y: 0 }] };
const starter = () => P.create(flat, bikes[0]);
const acceleration = run(starter(), 360, 1),
  braked = run(run(starter(), 360, 1), 240, 0, 1);
assert(acceleration.vx > 8 && braked.vx < 2 && braked.a < acceleration.a);
assert(acceleration.wheels[0].travel > acceleration.wheels[1].travel);
assert(braked.wheels[1].travel > braked.wheels[0].travel);
const forward = run(starter(), 180, 1, 0, 1),
  back = run(starter(), 180, 1, 0, -1);
assert(P.com(forward) > P.com(back) + 0.35);
assert(forward.a < back.a && back.wheels[0].down && !back.wheels[1].down && back.stats.wheelie > 0.3);
run(back, 150, 1, 0, -1);
assert(back.wreck && back.faults === 1 && back.doll.pts.length === 11);
const y = back.doll.pts[2].y;
run(back, 60);
assert(Math.abs(y - back.doll.pts[2].y) > 0.025);
P.retry(back);
assert(!back.wreck && !back.doll && back.faults === 1);
const cp = P.create(tracks[0], bikes[0]);
run(cp, 1170, 1);
assert.equal(cp.cp, 1);
const t0 = cp.time;
P.retry(cp);
assert.equal(cp.x, cp.track.cps[1].x);
assert.equal(cp.time, t0);
assert.equal(cp.faults, 1);
const ramp = {
  ...flat,
  parts: [
    { x: -6, y: 0, X: 20, Y: 0, type: 's' },
    { x: 20, y: 0, X: 26, Y: 3.6, type: 'w' },
    { x: 31, y: 0, X: 100, Y: 0, type: 's' },
  ],
};
for (const lean of [-1, 1]) {
  const s = P.create(ramp, bikes[0]);
  let airControls = 0;
  while (s.x < 55 && !s.wreck && s.time < 10) {
    if (s.x > 25) airControls++;
    P.step(s, 1, 0, airControls > 0 && airControls <= (lean < 0 ? 132 : 150) ? lean : 0);
  }
  assert(!s.wreck && s.ground && s.stats.tricks === 1);
  assert(s.stats[lean < 0 ? 'back' : 'front'] > 10);
}
const speedTest = P.create(
  { ...flat, parts: [{ x: -6, y: 0, X: 400, Y: 0, type: 'c' }], end: { x: 300, y: 0 } },
  bikes[5]
);
for (let i = 0; i < 2880; i++) {
  P.step(speedTest, i < 640 ? 0.6 : 1, 0, i < 720 ? 1 : 0);
  assert(!speedTest.wreck && speedTest.y > 0.6 && speedTest.y < 0.9);
}
assert(speedTest.vx > 23);
console.log({ vmax, travel, takeoff, landings, loops, stops, flatSpeed: speedTest.vx });

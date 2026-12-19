// Run from any directory with node tests/trials-physics.cjs.
const assert = require('node:assert/strict');
const { tracks, bikes, riders } = require('../trials-and-errors/tracks.js');
const P = require('../trials-and-errors/physics.js');
const routes = require('./trials-routes.json');
const run = (s, n, ...input) => {
  for (let k = 0; k < n; k++) P.step(s, ...input);
  return s;
};
assert.equal(tracks.length, 48);
assert.equal(new Set(tracks.map((t) => JSON.stringify(t.parts))).size, 48);
assert.equal(new Set(tracks.map((t) => t.name)).size, 48);
assert.equal(riders.flatMap((r) => r.lines).length, 52);
assert.equal(routes.length, 288);
assert.equal(new Set(routes.map((r) => r.id * 6 + r.bike)).size, 288);
assert.equal(new Set(routes.filter((r) => r.bike === 0).map((r) => r.id)).size, 48);
assert.equal(new Set(routes.map((r) => r.bike)).size, 6);
const firstLanding = { rear: 0, front: 0, both: 0 };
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
        air = s.air,
        hadTech = s.tech;
      assert(!s.finished);
      P.step(s, g, b, l);
      assert(!s.wreck, t.name + ' crash at ' + s.ticks);
      assert(Math.hypot(s.x - x, s.y - y) < 0.19, t.name + ' discontinuity');
      assert(Math.abs(s.x - x - s.vx * P.dt) < 1e-10 && Math.abs(s.y - y - s.vy * P.dt) < 1e-10);
      vmax = Math.max(vmax, s.vx);
      travel = Math.max(travel, ...s.wheels.map((w) => w.travel));
      if (!air && s.air > 0) takeoff++;
      if (air > 0.1 && s.ground) landings++;
      if (!hadTech && s.tech) {
        const [rear, front] = s.wheels;
        assert(air > 0.12 && (rear.down || front.down));
        for (const wheel of s.wheels) assert.equal(wheel.landed === s.ticks, wheel.down);
        firstLanding[rear.down && front.down ? 'both' : rear.down ? 'rear' : 'front']++;
      }
    }
  }
  assert(s.finished && s.x >= t.end.x && s.faults === 0, t.name);
  assert.equal(s.ticks, ticks);
  assert.equal(s.splits.length, t.cps.length - 1);
  assert.equal(s.loop, t.loops.length);
  if (!bike) assert.equal(P.medal(s), 3, t.name);
  assert.equal(s.choice, routes.find((r) => r.bike === bike && r.id === id).lane);
  if (!bike) {
    loops += s.loop;
    stops += s.cp;
  }
  if (!bike)
    console.log(
      String(id + 1).padStart(2, 0),
      t.name,
      bikes[bike].name,
      s.time.toFixed(3) + ' s',
      s.cp + ' CP'
    );
}
assert(vmax > 19 && travel > 0.14 && landings >= 48 && takeoff > landings && loops === 5);
assert.deepEqual(firstLanding, { rear: 182, front: 82, both: 8 });
console.log({ firstLanding });
const flat = {
  ...tracks[0],
  bins: null,
  parts: [{ x: -6, y: 0, X: 100, Y: 0, type: 'c' }],
  cps: [{ x: 0, y: 0 }],
};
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
for (let i = 0; i < 150 && !back.wreck; i++) P.step(back, 1, 0, -1);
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
    P.step(s, 1, 0, airControls > 0 && airControls <= (lean < 0 ? 138 : 144) ? lean : 0);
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

// Optional stars exercise actual tyre contacts. Bonus runs need not match the
// personal best, and their clock starts on a real input.
const bonus = require('./trials-bonus.json');
assert.equal(new Set(bonus.map((r) => r.id)).size, 48);
function play(s, seq) {
  for (const [n, ...cmd] of seq) {
    assert(Number.isInteger(n) && n > 0);
    run(s, n, ...cmd);
    assert(!s.wreck, s.track.name + ' at ' + s.ticks);
  }
}
for (const r of bonus) {
  const t = tracks[r.id],
    s = P.create(t, bikes[0]);
  assert(!s.reward && r.seq[0].slice(1).some(Boolean));
  play(s, r.seq);
  assert(s.finished && s.reward && s.hits === t.all && s.ticks === r.ticks, t.name);
}
const aprons = require('./trials-checkpoints.json');
const paths = new Set();
for (const { id, cp, seq, lower } of aprons) {
  const t = tracks[id],
    s = P.create(t, bikes[0]);
  s.cp = cp;
  P.retry(s);
  assert.equal(s.x, t.cps[cp].x);
  assert.equal(s.ground, 2);
  play(s, seq);
  assert(t.cps[cp + 1] ? s.cp === cp + 1 : s.finished, t.name + ' CP ' + cp);
  if (lower) assert.equal(s.choice, -1, t.name);
  paths.add([id, cp, !!lower].join('/'));
}
for (const t of tracks) {
  assert(t.zones.length > 0 && t.parts.every((p) => p.idx >= 0 && Number.isFinite(p.Y)));
  for (let i = 1; i < t.cps.length; i++) assert(paths.has([t.id, i, false].join('/')));
  for (const fork of t.forks) {
    const cp = t.cps.findLastIndex((p) => p.x < fork.x);
    assert(paths.has([t.id, cp, true].join('/')));
    assert([...routes, ...bonus].some((r) => r.id === t.id && r.lane === 1));
  }
}
const gas = starter();
run(gas, 21, 1);
assert(gas.gas < 1);
run(gas, 1, 1);
assert.equal(gas.gas, 1);
run(gas, 14);
assert(gas.gas > 0);
run(gas, 1);
assert(Math.abs(gas.gas) < 1e-12);
run(gas, 34, 0, 0, -1);
assert.equal(gas.lean, -1);
run(gas, 66, 0, 0, 1);
assert(gas.lean < 1);
run(gas, 1, 0, 0, 1);
assert.equal(gas.lean, 1);
for (const n of [14, 24, 48]) {
  const s = run(starter(), n, 0.5, 0, 1);
  assert.equal(s.gas, 0.5);
  assert(s.lean > 0 && s.vx > 0);
  run(s, n, 0, 0, -1);
  assert(s.lean < 0.001);
}
for (const bike of bikes) {
  const s = P.create(flat, bike);
  while (s.time < 3 && s.vx < 10) P.step(s, 1, 0, 1);
  assert(!s.wreck && s.vx >= 10);
  assert.equal(s.time.toFixed(2).replace('.', ','), bike.sprint);
}
const roof = tracks[6].parts.find((p) => p.type === 'n');
const test = P.create(tracks[6], bikes[0]);
while (test.triggers[roof.idx] == null || test.time < test.triggers[roof.idx] + 0.14) {
  P.step(test, 1);
  assert(!test.wreck && test.time < 8);
}
assert(P.platform(roof, test.time, test).y < roof.y);
P.retry(test);
assert.equal(P.platform(roof, test.time, test).y, roof.y);
const boom = tracks[9].parts.find((p) => p.type === 'm');
assert.deepEqual(P.platform(boom, test.time, test), P.platform(boom, 0));
const plateau = tracks[46],
  attempt = P.create(plateau, bikes[0]);
attempt.savedHits = 3;
P.retry(attempt);
assert.equal(attempt.hits, 0);
assert(!attempt.reward);
for (const t of tracks) {
  for (let i = 0; i < t.limits.length; i++) {
    const [time, faults] = t.limits[i];
    assert.equal(P.medal({ track: t, time, faults, tech: true }), i);
    assert(P.medal({ track: t, time: time + P.dt, faults, tech: true }) < i);
    assert(P.medal({ track: t, time, faults: faults + 1, tech: true }) < i);
  }
}
// Neutral posture alone cannot earn gold or platinum after the tutorial.
for (const bike of bikes)
  for (const amount of [1, 0.75, 0.5]) {
    let platinum = 0;
    for (const t of tracks) {
      const s = P.create(t, bike);
      for (let n = 0; n < 12000 && !s.finished && !s.wreck; n++) P.step(s, amount);
      if (s.finished && P.medal(s) === 3) platinum++;
      if (t.id && s.finished) assert(P.medal(s) < 2);
    }
    assert(platinum <= 1);
    if (bike === bikes[0] && amount === 1) assert.equal(platinum, 1);
  }
console.log(
  '288 rides, 48 stars, 126 restarts, 16 lower lanes, six sprints, 864 constant-throttle attempts OK'
);

// Both lanes use actual full runs and the unmodified steering recordings.
for (const id of [3, 14, 28]) {
  const t = tracks[id];
  assert.equal(t.rule, 'forkLanding');
  assert.equal(t.all, 1);
  assert.deepEqual(t.parts.filter((p) => p.star).map((p) => [p.lane, p.star]), [[-1, 1], [1, 1]]);
  for (const sign of [-1, 1]) {
    const r = (sign === 1 ? bonus : routes).find((r) => r.id === id && r.lane === sign);
    const s = P.create(t, bikes[r.bike]);
    let awards = 0;
    for (const [n, ...cmd] of r.seq) {
      for (let i = 0; i < n; i++) {
        const had = s.reward, air = s.air;
        P.step(s, ...cmd);
        if (!had && s.reward) {
          awards++;
          assert.equal(s.lane, sign);
          assert.ok(s.ground && air > 0.12 && s.impact < 10 && Math.cos(s.a) > 0.9);
        }
      }
    }
    assert.ok(s.finished && s.reward && !s.wreck, t.name + ' / ' + sign);
    assert.equal(s.ticks, r.ticks);
    assert.equal(awards, 1);
    assert.equal(s.hits, 1);
  }
}
// The long jump clears the gallery but misses the marked landing entirely.
const miss = routes.find((r) => r.id === 3 && r.bike === 3);
const wide = P.create(tracks[miss.id], bikes[miss.bike]);
play(wide, miss.seq);
assert.ok(wide.finished && wide.choice === 1 && !wide.reward);
console.log('Six clean fork landings, one award per run, overshoot rejected.');

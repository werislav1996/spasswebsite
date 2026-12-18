// node --test tests/flappy-ted.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const F = require('../flappy-ted/flight.js');
function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Feedback controller: read the next opening at 30 Hz. The only control it
// sends is a single flap. It cannot reposition Ted, change speed or skip hits.
function fly(f, fps = 60, target = 100) {
  F.flap(f);
  const snapshots = [];
  for (let frame = 0; frame < fps * 260 && f.state === 'flying' && f.passed < target; frame++) {
    if (frame % (fps / 30) === 0) {
      const gate = f.gates.find((g) => g.x >= (f.mode === 'chaos' ? -52 : -60)) || f.gates.at(-1);
      if (f.y >= gate.y + 29 && f.vy >= -35) F.flap(f);
    }
    F.advance(f, 1 / fps);
    if ((frame + 1) % fps === 0) snapshots.push([f.y, f.vy, f.angle, f.passed, f.score, f.flaps]);
  }
  return snapshots;
}
test('same flight at 30, 60 and 120 FPS, including score and rotation', () => {
  const run = (fps) => fly(F.make('classic', 0, random(2026)), fps, 35);
  const path = run(30);
  assert.ok(path.length > 40);
  assert.deepEqual(run(60), path);
  assert.deepEqual(run(120), path);
});
test('single input sets speed, rapid taps reset it, terminal velocity and crash', () => {
  const f = F.make();
  F.advance(f, 1);
  assert.equal(f.y, 360);
  F.flap(f);
  assert.equal(f.vy, F.FLAP);
  F.advance(f, 0.1);
  assert.ok(f.vy > F.FLAP && f.vy < 0);
  for (let i = 0; i < 20; i++) {
    F.flap(f);
    assert.equal(f.vy, F.FLAP);
    F.step(f);
  }
  assert.equal(f.flaps, 21);
  F.advance(f, 2);
  assert.equal(f.state, 'crash');
  assert.equal(f.fails, 1);
  assert.equal(f.vy, F.TERMINAL);
  assert.equal(F.flap(f), false);
  const retry = F.make();
  assert.equal(retry.flaps + retry.fails + retry.score + retry.t, 0);
});
test('32 individual courses are solvable at all three frame rates', () => {
  assert.equal(F.levels.length, 32);
  assert.equal(new Set(F.levels.map((l) => l.route)).size, 32);
  F.worlds.forEach((_, i) => assert.equal(F.levels.filter((l) => l.world === i).length, 4));
  for (const [i, l] of F.levels.entries()) {
    for (const fps of [30, 60, 120]) {
      const f = F.make('campaign', i);
      fly(f, fps);
      assert.equal(f.state, 'won', l.name + ' at ' + fps);
      assert.equal(f.score, l.route.length);
      assert.equal(f.fails, 0);
      assert.equal(f.events.filter((e) => e === 'won').length, 1);
    }
  }
});
test('generated classic courses stay flyable, constant and bounded over 1,000 gates', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const f = F.make('classic', 0, random(seed));
    fly(f, 60, 100);
    assert.equal(f.passed, 100);
    assert.equal(f.score, 100);
    assert.equal(f.items, 0);
    assert.equal(f.gravity, F.GRAVITY);
    assert.equal(f.velocity, f.speed);
    assert.ok(f.gates.length < 12);
  }
});
test('training survives missed gates, never awards a failed passage', () => {
  const f = F.make('training');
  assert.ok(f.speed < F.make().speed && f.gap > F.make().gap);
  F.flap(f);
  F.advance(f, 24);
  assert.equal(f.state, 'flying');
  assert.ok(f.fails > 10);
  assert.equal(f.score, 0);
});
test('collision circles ignore decorative extremities, score only after full passage', () => {
  const f = F.make('classic', 0, () => 0.5);
  const g = f.gates[0];
  g.x = 0;
  const [top, bottom] = F.limits(g);
  assert.ok(F.clearance(top + 27, g) > 0);
  assert.ok(F.clearance(top + 13, g) < 0);
  assert.ok(F.clearance(bottom - 15, g) < 0);
  // Ted can be alongside a narrow cord even though the lamp below is wider.
  g.x = 53;
  assert.ok(F.clearance(top - 115, g) > 0);
  assert.ok(F.clearance(top - 18, g) < 0);
  F.flap(f);
  g.x = -65;
  F.step(f);
  assert.equal(f.score, 0);
  g.x = -100;
  F.step(f);
  assert.equal(f.score, 1);
  F.advance(f, 0.2);
  assert.equal(f.score, 1);
});
test('all chaos pickups, changing wind, timed effects and rescue', () => {
  const f = F.make('chaos', 0, () => 0.5);
  F.flap(f);
  F.step(f);
  const start = f.velocity;
  F.pickup(f, 0);
  F.pickup(f, 1);
  F.step(f);
  assert.ok(f.velocity > start && f.gravity < F.GRAVITY);
  F.pickup(f, 2);
  f.y = 1;
  F.step(f);
  assert.equal(f.shield, false);
  assert.ok(f.safe > 0);
  F.pickup(f, 3);
  assert.equal(f.score, 3);
  F.pickup(f, 4);
  assert.equal(F.flap(f), false);
  F.pickup(f, 5);
  assert.ok(f.bubble > 0);
  assert.equal(f.items, 6);
  F.advance(f, 3.7);
  assert.equal(f.auto, 0);
  assert.equal(f.boost, 0);
  for (let seed = 1; seed <= 40; seed++) {
    const other = F.make('chaos', 0, random(seed));
    fly(other, 60, 55);
    assert.equal(other.passed, 55, 'chaos seed ' + seed);
    assert.ok(other.weather > 5 && other.items > 0);
    assert.ok(other.events.filter((e) => e === 'weather').length >= 6);
  }
});
test('lightning gives advance warning and leaves a safe opening', () => {
  const f = F.make('campaign', 17);
  const g = f.gates[1];
  F.flap(f);
  let warning = 0;
  while (!g.strike && f.state === 'flying') {
    const next = f.gates.find((g) => g.x >= -60);
    if (f.y >= next.y + 29 && f.vy > -35) F.flap(f);
    F.step(f);
    if (g.warn) warning += F.STEP;
  }
  assert.ok(g.strike && warning > 1 && g.x > 100);
  assert.equal(g.gap, f.gap - 28);
  assert.equal(g.y, g.base + 14);
});
test('all accessories unlock via statistics and survive profile validation', () => {
  const complete = {
    done: F.levels.map((_, i) => i),
    meters: 1000,
    items: 5,
    fails: 10,
    flaps: 50,
    best: { classic: 15 },
  };
  const empty = F.profile();
  assert.equal(F.gear.length, 10);
  for (const [i, [name, , allowed]] of F.gear.entries()) {
    assert.ok(!allowed(empty), name);
    const profile = F.profile({ ...complete, gear: i });
    assert.ok(allowed(profile), name);
    assert.equal(profile.gear, i);
    assert.deepEqual(F.profile(JSON.parse(JSON.stringify(profile))), profile);
  }
  assert.deepEqual(F.profile(null), empty);
  assert.deepEqual(F.profile({ done: ['0', -4, 50, 0, 0], gear: 7, flaps: -2 }), { ...empty, done: [0] });
});

test('Satellitenslalom: identische Eingaben auf beiden Wegen bei 30, 60 und 120 Hz', () => {
  const routes = F.levels.map(l => {
    const r = l.route, mirror = r.replace(/./g, x => 7 - Number(x));
    return [r,mirror,...[r,mirror].map(v => [...v].reverse().join(''))].sort()[0];
  });
  assert.equal(new Set(routes).size, 32);
  const common = [0,22,38,54,78,94,110,119,134,151,160,178,202,220,239,255,273];
  for (const high of [false,true]) {
    const taps = common.concat(high ? [282,291,300,315,339,356,365,380,400,428,447,456,470,494,509,526]
      : [296,312,336,352,363,380,399,408,422,442,451,465,484,506,522]);
    function replay(fps) {
      const f=F.make('campaign',25), path=[], motion=new Set();
      for(let i=0;i<650;i++){
        if(taps.includes(i)) F.flap(f);
        for(let z=0;z<fps/30;z++) F.advance(f,1/fps);
        const g=f.gates.find(v=>v.i===6);
        if(g?.orbit) motion.add(g.orbit.top);
        path.push([f.y,f.vy,f.score,f.items]);
        if(f.state!=='flying')break;
      }
      assert.ok(motion.size>30);
      assert.deepEqual([f.state,f.passed,f.score,f.items],['won',12,high?21:12,high?3:0]);
      return path;
    }
    const reference=replay(30);
    for(const fps of [60,120])assert.deepEqual(replay(fps),reference);
  }
});

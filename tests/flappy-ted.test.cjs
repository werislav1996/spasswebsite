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
  assert.deepEqual([F.STEP, F.FLAP, F.GRAVITY, F.TERMINAL], [1 / 120, -360, 1190, 545]);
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
  for (const [upper, route] of [
    [0, [296,312,336,352,363,380,399,408,422,442,451,465,484,506,522]],
    [2, [282,291,300,315,339,356,383,401,410,426,446,455,468,487,509,525]],
    [3, [282,291,300,315,339,356,365,380,400,428,447,456,470,494,509,526]],
  ]) {
    const taps = common.concat(route);
    function replay(fps) {
      const f=F.make('campaign',25), path=[], motion=new Set();
      for(let i=0;i<650;i++){
        if(taps.includes(i)) F.flap(f);
        for(let z=0;z<fps/30;z++) F.advance(f,1/fps);
        const g=f.gates.find(v=>v.i===6);
        if(g?.orbit) motion.add(g.orbit.top);
        // The mixed route crosses 7 and 8 above the satellite, then 9 below.
        assert.equal(f.upperRoute, Math.max(0, Math.min(upper, f.passed - 6)));
        path.push([f.y,f.vy,f.score,f.items]);
        if(f.state!=='flying')break;
      }
      assert.ok(motion.size>30);
      assert.deepEqual([f.state,f.passed,f.score,f.items],['won',12,12 + 3 * upper,upper]);
      return { path, events: f.events, close: f.close };
    }
    const reference=replay(30);
    for(const fps of [60,120])assert.deepEqual(replay(fps),reference);
  }
});

// Record the controller's taps once at 120 Hz, then replay those exact ticks.
// The independent 110 px scan must see all four physics steps of a 30 Hz frame.
function diagnostic(make, offset, limit = 120 * 90) {
  const taps = new Set([0]);
  function run(fps) {
    const f = make(), minima = new Map(), events = [], near = [];
    let tick = 0;
    function observe() {
      if (f.events.length) events.push([tick, f.passed, ...f.events]);
      if (f.plan && f.state !== 'crash') {
        for (const g of f.gates) {
          if (Math.abs(g.x) > 110 || minima.get(g)?.done) continue;
          const d = F.clearance(f.y, g, f.angle);
          if (!minima.has(g) || d < minima.get(g).d) minima.set(g, { d, x: g.x });
          if (!g.passed) continue;
          const m = minima.get(g);
          m.done = true;
          const close = m.d > 0 && m.d < 12;
          assert.deepEqual(f.events.filter(e => e === 'near' || e === 'point'), [close ? 'near' : 'point']);
          if (close) {
            assert.equal(g.near, m.d);
            near.push([g.i + 1, m.d, m.x]);
          }
        }
      }
      f.events.length = 0;
      tick++;
    }
    for (let frame = 0; frame < limit * fps / 120; frame++) {
      if (fps === 120 && tick % 4 === 0 && tick > 0) {
        const g = f.gates.find(g => g.x >= (f.mode === 'chaos' ? -52 : -60)) || f.gates.at(-1);
        if (f.y >= g.y + offset && f.vy >= -35) taps.add(tick);
      }
      if (taps.has(tick)) F.flap(f);
      F.advance(f, 1 / fps, observe);
      if (f.state !== 'flying') break;
    }
    assert.equal(tick, Math.round(f.t / F.STEP));
    const { state, passed, score, close, tightest } = f;
    const crashTick = state === 'crash' ? tick - 1 : null;
    assert.equal(events.filter(e => e.includes('near') || e.includes('point')).length, passed);
    assert.equal(events.filter(e => e.includes('near')).length, close);
    return { f, trace: { state, passed, score, close, tightest, near, events, crashTick } };
  }
  const reference = run(120);
  for (const fps of [30, 60]) assert.deepEqual(run(fps).trace, reference.trace);
  return reference;
}

test('Tormitte als Ziel: 353 Tore, alle elf knappen Passagen und die zwei engsten im Finale', () => {
  let won = 0, passed = 0, measured = 0, close = 0;
  for (const level of F.levels) {
    const { f, trace } = diagnostic(() => F.make('campaign', level.number - 1), 0);
    won += Number(f.state === 'won');
    passed += f.passed;
    measured += trace.near.length;
    close += f.close;
    if (level.number !== 32) continue;
    assert.deepEqual(trace.near.map(([gate]) => gate), [3, 7, 12, 13, 16]);
    assert.deepEqual(trace.near.filter(([n]) => n === 7 || n === 16)
      .map(([n, d, x]) => [n, d.toFixed(2), x.toFixed(2)]), [[7, '10.59', '61.12'], [16, '2.26', '58.36']]);
    const best = trace.near.toSorted((a, b) => a[1] - b[1]).slice(0, 2);
    assert.deepEqual(f.tightest, best.map(([gate, distance]) => ({ gate, distance })));
    assert.deepEqual(f.tightest.map(m => [m.gate, m.distance.toFixed(2)]), [[16, '2.26'], [13, '4.49']]);
    assert.deepEqual(F.make('campaign', 31).tightest, []);
  }
  assert.deepEqual({ won, passed, measured, close }, { won: 32, passed: 353, measured: 11, close: 11 });
});

test('Chaos, Seed 18: Ballon an Tor 24 rettet bei Tick 4491, danach nur der reguläre Punkt', () => {
  const { f, trace } = diagnostic(() => F.make('chaos', 0, random(18)), 70, 4512);
  assert.deepEqual(trace.events.filter(([i]) => i === 4491 || i === 4511), [[4491, 23, 'save'], [4511, 24, 'point']]);
  const g = f.gates.find(g => g.i === 23);
  assert.ok(g.contact && g.passed && !g.hit);
  assert.equal(f.rescue.kind, 'balloon');
  assert.ok(!f.shield && Math.abs(f.safe - (0.72 - 20 * F.STEP)) < 1e-9);
  assert.deepEqual(trace.events.filter(e => e.includes('near')).map(e => e[1]), [4, 12, 16, 23]);
  assert.deepEqual([f.state, f.passed, f.score, f.close], ['flying', 24, 30, 4]);
});

test('Absturz innerhalb eines Renderbilds beendet den Flug auf demselben Physiktick ohne Torpunkt', () => {
  const { trace } = diagnostic(() => F.make('campaign', 0), 115);
  assert.deepEqual([trace.crashTick, trace.passed, trace.score, trace.close], [242, 0, 0, 0]);
  assert.deepEqual(trace.events.at(-1), [242, 0, 'crash']);
});

// Isolated contacts: cancel gravity for one tick so exact tangencies remain exact.
function fixture(mode = 'classic', level = 0) {
  const f = F.make(mode, level, () => 0.5);
  F.flap(f);
  f.events.length = 0;
  return f;
}
function sample(f, g, x, y) {
  g.x = x + f.speed * F.STEP;
  f.y = y;
  f.vy = -F.GRAVITY * F.STEP;
  F.step(f);
}
function pass(f, g) {
  const width = Math.max(F.cap[g.upper], F.cap[g.lower], F.stem[g.upper], F.stem[g.lower]);
  sample(f, g, -42 - 6 - width, g.y);
  assert.equal(g.passed, false);
  F.step(f);
  assert.equal(g.passed, true);
}

test('An der oberen Lippe zählt das offene Intervall (0, 12) vor jeder Rundung', () => {
  for (const [d, event] of [[0, 'crash'], [0.001, 'near'], [11.999, 'near'], [12, 'point']]) {
    const f = fixture(), g = f.gates[0];
    sample(f, g, 0, F.limits(g)[0] + 23 + d);
    if (d) pass(f, g);
    assert.deepEqual(f.events, [event]);
    assert.equal(f.score, Number(d > 0));
    assert.equal(f.close, Number(event === 'near'));
  }
});

test('Einflug am Kopf und Ausflug am Bauch bleiben auch mit unbenutztem Ballon knapp', () => {
  for (const [x, edge] of [[64, 'top'], [-68, 'bottom']]) {
    const f = fixture(), g = f.gates[0];
    const [top, bottom] = F.limits(g);
    f.shield = true;
    sample(f, g, x, x > 0 ? top + 25 : bottom - 25);
    const d = F.clearance(f.y, g, f.angle);
    assert.ok(d > 0 && d < 12);
    pass(f, g);
    assert.equal(g.near, d);
    assert.equal(g.closest.edge, edge);
    assert.deepEqual([g.closest.x, g.closest.y], x > 0 ? [-33, top] : [44, bottom]);
    assert.ok(f.shield && !g.contact);
    assert.deepEqual(f.events, ['near']);
  }
});

test('Die gedrehten Kreise für Kopf und Bauch sowie die verengte Blitzöffnung bestimmen den Abstand', () => {
  const g = fixture().gates[0], a = -0.32;
  g.x = 0;
  const [top, bottom] = F.limits(g);
  const head = top + 17 - 15 * Math.sin(a) + 6 * Math.cos(a);
  const belly = bottom - 22 + 12 * Math.sin(a) - Math.cos(a);
  for (const y of [head + 2, belly - 2]) assert.ok(Math.abs(F.clearance(y, g, a) - 2) < 1e-9);

  const f = fixture('campaign', 17), bolt = f.gates[1];
  const before = F.limits(bolt)[0];
  sample(f, bolt, 15, before + 28 + 23 + 4);
  pass(f, bolt);
  assert.deepEqual([bolt.near, bolt.closest.y, ...f.events], [4, before + 28, 'bolt', 'near']);
});

test('Beide Kanten des Satelliten liefern den Abstand auf der jeweiligen Fluglinie', () => {
  const f = fixture('campaign', 25);
  // Let the two openings move independently before measuring the divider.
  F.advance(f, 1.2);
  const g = f.gates.find(g => g.orbit);
  g.x = 0;
  const [top] = F.limits(g);
  for (const [y, edge, rim] of [[g.orbit.bottom - 26, 'bottom', g.orbit.bottom], [top + 26, 'top', top]]) {
    const at = {};
    assert.ok(Math.abs(F.clearance(y, g, 0, at) - 3) < 1e-9);
    assert.deepEqual([at.edge, at.y], [edge, rim]);
  }
});

test('Ballon, Blase und Schutzzeit entwerten nur berührte Passagen, Trainingsfehler den ganzen Punkt', () => {
  for (const kind of ['shield', 'bubble', 'safe', 'training']) {
    const training = kind === 'training';
    const f = fixture(training ? 'training' : 'classic'), [g, next] = f.gates;
    if (!training) f[kind] = kind === 'shield' ? true : 0.5;
    const top = F.limits(g)[0];
    sample(f, g, 0, top + 25);
    assert.equal(g.near, 2);
    sample(f, g, 0, top + 22);
    assert.equal(g.contact, true);
    assert.equal(g.hit, training);
    if (kind === 'shield' || kind === 'bubble') {
      assert.equal(f.rescue.kind, kind === 'shield' ? 'balloon' : 'bubble');
      assert.equal(f.rescue.y, top + 22);
      assert.equal(f.rescue.contactY, top);
      assert.equal(f.y, g.y);
      assert.equal(f.shield, false);
      assert.equal(f.bubble > 0, kind === 'bubble');
    }
    pass(f, g);
    assert.deepEqual(f.events, training ? ['miss'] : kind === 'safe' ? ['point'] : ['save', 'point']);
    assert.deepEqual([f.score, f.close, f.fails], [Number(!training), 0, Number(training)]);
    sample(f, next, 0, F.limits(next)[0] + 25);
    pass(f, next);
    assert.ok(f.safe > 0 && !next.contact);
    assert.equal(f.events.at(-1), 'near');
    assert.equal(f.close, 1);
  }
});

test('Erster Anprall speichert Richtung und unbeschnittene Bewegung an Tor, Decke oder Boden', () => {
  for (const [side, x, y] of [['top', 0, 285], ['bottom', 0, 435], ['side', 70, 243]]) {
    const f = fixture();
    sample(f, f.gates[0], x, y);
    assert.equal(f.impact.side, side);
    assert.deepEqual(f.events, ['crash']);
    assert.equal(f.score, 0);
  }
  for (const side of ['top', 'bottom']) {
    const f = fixture();
    f.y = side === 'top' ? 23 : F.H - 23;
    if (side === 'bottom') f.vy = 500;
    F.step(f);
    assert.equal(f.impact.side, side);
    assert.ok(side === 'top' ? f.impact.y < 23 : f.impact.y > F.H - 23);
    assert.deepEqual([f.impact.vy, f.impact.angle], [f.vy, f.angle]);
  }
});

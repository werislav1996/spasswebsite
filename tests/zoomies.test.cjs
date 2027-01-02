const test = require('node:test');
const assert = require('node:assert/strict');
for (const file of ['physics', 'contours', 'branches', 'levels', 'lab', 'race', 'progress', 'ted'])
  require('../zoomies/' + file + '.js');
require('./zoomies-route.js');
require('./zoomies-checks.js');
test('ZOOMIES physics, routes, every campaign prize and all modes', () => console.log(Zoomies.checks()));

test('Routes have independent saves and ghosts, even with two older race layouts', () => {
  const Z = Zoomies,
    data = new Map(),
    storage = { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) };
  data.set(
    'zoomies.save.v1',
    JSON.stringify({
      version: 1,
      layout: 2,
      unlocked: 18,
      entries: [{ paws: 3, photo: true, classic: { time: 17 }, time: 19, campaign: 31 }],
    }),
  );
  data.set('zoomies.ghost.0', 'first');
  data.set('zoomies.ghost.momentum.0', 'second');
  const save = Z.read(storage);
  assert.equal(save.layout, 3);
  assert.equal(save.unlocked, 18);
  assert.equal(save.entries[0].time, undefined);
  assert.equal(save.entries[0].momentum.campaign, 31);
  assert.equal(save.entries[0].classic.time, 17);
  assert.equal(Z.ghost(storage, save, 0), undefined);
  for (const route of ['01', '22', '01']) Z.result(storage, save, Z.drive(Z.levels[0], route, 65, 'time'));
  const restored = Z.read(storage);
  assert.deepEqual(restored.entries[0].routes.sort(), ['01', '22']);
  assert.equal(restored.entries[0].paws, 3);
  assert.ok(restored.entries[0].photo);
  assert.equal(data.get('zoomies.ghost.0'), 'first');
  assert.equal(data.get('zoomies.ghost.momentum.0'), 'second');
  assert.ok(Z.ghost(storage, restored, 0).length > 200);
});

test('A single tap chooses the quay and the stairs, and Ted actually flies over the tram', () => {
  const Z = Zoomies,
    m = new Z.Race(Z.levels[4]),
    b = m.map.branch;
  let first = false,
    second = false,
    air = 0,
    landed = false;
  while (m.p.x < b.join && m.time < 14) {
    const k = { dir: 1 };
    if (!first && m.p.x > b.x - 680) first = k.down = true;
    if (!second && m.p.x > b.turn - 560) second = k.jump = true;
    m.tick(k);
    if (m.p.x > b.split && m.p.x < b.end) {
      if (!m.p.rail) air++;
      else if (air && m.p.rail === b.finals[1]) landed = true;
    }
    assert.equal(m.taskDone, landed, 'the branch choice alone cannot complete the flight');
  }
  assert.equal(Z.branchName(b), 'Limmatsteg › Tramplatz');
  assert.ok(m.p.x >= b.join && air > 55 && landed && !m.stats.respawns);
  assert.equal(m.taskDone, true);
});

test('A campaign start reaches cruising speed in 0.81 seconds', () => {
  const m = new Zoomies.Race(Zoomies.levels[0]);
  for (let n = 0; n < 97; n++) m.tick({ dir: 1 });
  assert.equal(m.p.v, 960);
});

test('Planted paws compensate for travel at both display scales and all gaits', () => {
  const Z = Zoomies;
  for (const speed of [105, 385, 825, 1480, 1820])
    for (const scale of [1.62, 1.71]) {
      const contacts = new Set();
      for (let i = 0; i < 100; i++)
        for (const front of [false, true])
          for (const far of [false, true]) {
            const pose = (phase) => Z.stepPose(phase, speed, scale, front, far);
            const a = pose(i / 100),
              b = pose(i / 100 + 1 / Z.stride(speed));
            if (a.lift !== 0 || b.lift !== 0) continue;
            contacts.add([front, far].join());
            assert.ok(Math.abs((a.dx - b.dx) * scale - 1) < 1e-9);
          }
      assert.equal(contacts.size, 4);
    }
});

test('Wake, takeoff, landing, roll speed and checkpoint reactions use race time', () => {
  const Z = Zoomies,
    m = new Z.Race(Z.levels[0]);
  for (let i = 0; i < 1480; i++) m.tick();
  assert.ok(m.p.idle > 12);
  m.tick({ dir: 1, jump: true });
  assert.equal(m.p.idle, 0);
  assert.equal(m.p.takeoffAt, m.time);
  assert.ok(!m.p.rail && m.p.shock && m.p.vx > 0);
  for (let i = 0; i < 120; i++) m.tick({ dir: 1, jump: true });
  assert.ok(m.p.landedAt > m.p.takeoffAt && m.p.flight > 0.68);
  const before = m.p.spin;
  for (let i = 0; i < 30; i++) m.tick({ dir: 1, down: true });
  assert.ok(m.p.curl > 0.99 && m.p.spin > before && m.p.spin - before <= 14 * 30 * Z.DT + 1e-8);
  m.events('near');
  assert.equal(m.p.alarmAt, m.time);
  m.reset('Test');
  assert.equal(m.p.spin, 0);
  assert.equal(m.p.landedAt, undefined);
});

test('Costume choice is optional and independent of existing unlocks and records', () => {
  const Z = Zoomies;
  const old = {
    version: 1,
    layout: 2,
    skin: 1,
    unlocked: 1,
    entries: [{ campaign: 28, time: 21, damage: 1700, medal: 2, paws: 3 }],
  };
  let raw = JSON.stringify(old);
  const store = { getItem: () => raw, setItem: (_, json) => (raw = json) };
  const save = Z.read(store);
  assert.equal(save.outfit, 0);
  for (const outfit of Z.outfits.keys()) {
    assert.ok(Z.write(store, { ...save, outfit }));
    assert.deepEqual(Z.read(store), { ...save, outfit });
  }
  Z.write(store, { ...save, outfit: 47 });
  assert.deepEqual(Z.read(store), save);
});

test('Roll gates stop an upright runner and one tap on the strip clears the whole lintel', () => {
  const Z = Zoomies;
  for (const l of [...Z.levels, Z.training].filter((l) => l.score.includes('|'))) {
    const m = new Z.Race(l);
    const gate = m.map.boxes.find((b) => b.kind === 'gate');
    const contacts = [];
    let sounds = 0;
    m.callback = (name, data) => {
      if (name === 'step') sounds++;
      if (name === 'brace' || (name === 'bump' && data === gate)) contacts.push(name);
    };
    assert.equal(-gate.y - gate.h, 82);
    while (m.p.x < gate.x - 460 && m.time < 50) m.tick(Z.steering(m, 1));
    for (let i = 0; i < 140; i++) m.tick({ dir: 1 });
    assert.ok(m.p.x < gate.x && m.p.x > gate.x - 74 && m.p.v === 0, l.name);
    const { x, s, steps, gait, spin, bracedAt } = m.p;
    assert.ok(m.p.braced && bracedAt > 0, l.name);
    sounds = 0;
    for (let i = 0; i < 240; i++) m.tick({ dir: 1 });
    assert.deepEqual([m.p.x, m.p.s, m.p.spin, m.p.bracedAt, sounds], [x, s, spin, bracedAt, 0], l.name);
    assert.ok(Math.abs(m.p.steps - steps) < 1e-6 && Math.abs(m.p.gait - gait) < 1e-6, l.name);
    assert.deepEqual(contacts, ['brace', 'bump'], l.name);
    const count = m.stats.boosts;
    m.tick({ down: true });
    assert.ok(!m.p.braced);
    assert.equal(m.stats.boosts, count + 1);
    assert.ok(m.p.v >= 1099 && !m.p.dash);
    let inside = 0;
    const ticks = Math.ceil(((gate.w + 340) * 120) / 1100) + 8;
    for (let i = 0; i < ticks; i++) {
      m.tick({ jump: i === 12 });
      if (m.p.x >= gate.x && m.p.x <= gate.x + gate.w) {
        inside++;
        assert.equal(m.p.curl, 1);
        assert.ok(m.p.rail && m.p.passage === gate);
      }
    }
    assert.ok(inside > 10 && m.p.x > gate.x + gate.w && !m.p.passage && m.p.curl === 0);
    assert.equal(m.stats.boosts, count + 1);
    m.tick({ dir: 1, jump: true });
    assert.ok(!m.p.rail && m.p.vy < 0);
  }
});

test('A sprint strip rewards a forward run once and can be bypassed by rolling or jumping', () => {
  const Z = Zoomies;
  for (const choice of ['run', 'roll', 'jump']) {
    const m = new Z.Race(Z.levels[0]);
    const strip = m.map.items.find((o) => o.kind === 'booster');
    let before, after;
    while (m.p.x < strip.x + 150 && m.time < 4) {
      const near = m.p.x > strip.x - 275;
      const speed = m.p.v;
      m.tick({ dir: 1, down: near && choice === 'roll', jump: near && choice === 'jump' });
      if (!before && m.stats.boosts) [before, after] = [speed, m.p.v];
    }
    assert.ok(m.p.x > strip.x);
    assert.equal(m.stats.boosts, choice === 'run' ? 1 : 0);
    if (choice === 'run') assert.ok(after > before + 290 && after <= 1540 && !m.p.cooldown);
  }
});

test('A full star line pays once and uses the regular Zoomies meter', () => {
  const Z = Zoomies;
  const m = new Z.Race({ ...Z.levels[0], score: 'S125:stars' });
  const log = [];
  m.callback = (name) => {
    if (name === 'star' || name === 'flight') log.push([name, m.points, m.meter]);
  };
  while (!m.done && m.time < 6) m.tick({ dir: 1 });
  assert.deepEqual(
    log.map((a) => a[0]),
    ['star', 'star', 'star', 'flight'],
  );
  assert.equal(log[3][1] - log[2][1], 750);
  assert.ok(Math.abs(log[3][2] - log[2][2] - 12) < 1e-9);
  assert.equal(m.stats.stars, 3);
  assert.equal(m.stats.flights, 1);
});

function near(actual, expected, tolerance = 1e-7) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${actual} should be within ${tolerance} of ${expected}`,
  );
}

test('First sofa from spawn: the last grounded and first two airborne inputs land on the same shelf', () => {
  const Z = Zoomies,
    level = Z.levels[28];
  const scout = new Z.Race(level),
    lift = scout.map.platforms[0];
  while (scout.p.rail !== lift && scout.time < 42 && !scout.done) scout.tick(Z.steering(scout, 7));
  assert.equal(scout.p.rail, lift);
  while (scout.p.rail === lift && scout.time < 42) scout.tick(Z.steering(scout, 7));
  assert.ok(!scout.p.rail && scout.p.coyote && scout.p.ignore === lift);
  const landings = [-1, 0, 1].map((offset) => {
    const m = new Z.Race(level),
      sofa = m.map.platforms[0],
      start = scout.frame + offset;
    const shelves = m.map.rails.filter((r) => r.kind === 'mid' && r.left > sofa.right);
    let landed,
      top = Infinity,
      y,
      jumped = 0;
    m.callback = (name) => {
      if (name === 'jump' && m.p.ignore === sofa) jumped++;
    };
    while (!m.done && m.time < 42) {
      const k = Z.steering(m, 7);
      if (m.frame === start) {
        assert.equal(m.p.rail, offset < 0 ? sofa : null);
        y = m.p.y;
      }
      if (m.frame >= start && m.frame < start + 90) k.jump = true;
      m.tick(k);
      if (m.frame <= start || landed) continue;
      top = Math.min(top, m.p.y);
      if (m.p.rail) {
        assert.equal(m.p.rail, shelves[1], 'first contact must be on the second mid shelf');
        landed = m.p.x;
      }
    }
    assert.ok(m.done && m.taskDone && landed && jumped === 1);
    assert.deepEqual([m.stats.stars, m.stats.hits, m.stats.respawns], [7, 0, 0]);
    near(y - top, 88, 4);
    return landed;
  });
  near(landings[0], 18995, 1);
  near(landings[1], landings[0], 20);
  near(landings[2], landings[0], 20);
});

test('Both lift directions retain the takeoff velocity and apex across the edge', () => {
  const Z = Zoomies;
  for (const [phase, baseline] of [
    [8, 85.19],
    [9, 237.1],
  ]) {
    const heights = [0, 1, 2].map((delay) => {
      const m = new Z.Race(Z.levels[28]),
        r = m.map.platforms[0];
      m.frame = Math.round((phase * Math.PI - r.phase) / 2.8 / Z.DT);
      const p = (m.p = Z.rider(r, r.len - 1));
      m.map.animate(m.frame * Z.DT, p);
      p.v = p.vx = 880;
      let deckVy;
      for (let i = 0; i < delay; i++) {
        m.tick({ dir: 1 });
        if (!i) deckVy = r.vy;
        assert.ok(!p.rail && p.ignore === r);
      }
      const start = p.y;
      m.tick({ dir: 1, jump: true });
      near(p.vy, (deckVy ?? r.vy) - 710 + Z.G * Z.DT);
      assert.ok(p.vx >= 880 && !p.edge && !p.coyote);
      let top = p.y;
      for (let i = 1; i < 110 && p.vy < 0; i++) {
        m.tick({ dir: 1, jump: true });
        top = Math.min(top, p.y);
      }
      assert.equal(m.stats.jumps, 1);
      return start - top;
    });
    near(heights[0], baseline, 1);
    assert.ok(Math.max(...heights) - Math.min(...heights) < 4, heights.join(', '));
  }
});

function leaveEdge(rise = 0, dir = 1) {
  const Z = Zoomies,
    track = new Z.Track();
  const r = track.path([
    [0, 0],
    [400, rise],
  ]);
  const p = Z.rider(r, dir > 0 ? r.len - 0.5 : 0.5);
  p.v = 600 * dir;
  let along;
  Z.move(p, { dir }, track, undefined, () => {
    // Capture the actual departure before the remaining substeps steer in air.
    if (!p.rail && along === undefined) along = p.v;
  });
  assert.ok(!p.rail && p.coyote && p.ignore === r);
  near(p.steps, 0.5);
  return { track, p, r, along };
}

test('Sloped and flat departures retain both tangent components, reversals and airborne dash', () => {
  const Z = Zoomies;
  for (const rise of [-140, 0, 140])
    for (const dir of [1, -1])
      for (const dash of [false, true]) {
        const { track, p, r, along } = leaveEdge(rise, dir);
        const { tx, ty } = Z.point(r, p.s);
        Z.move(p, { dir: -dir, dash }, track);
        const { x, y, vx } = p;
        if (dash) assert.ok(vx * dir <= -1200);
        else assert.ok(vx * dir < along * tx * dir);
        let jumps = 0;
        const emit = (name) => {
          if (name !== 'jump') return;
          jumps++;
          near(p.x, x);
          near(p.y, y);
          near(p.vx, vx + ty * 710);
          near(p.vy, along * ty - tx * 710);
        };
        for (let i = 0; i < 15; i++) Z.move(p, { jump: true }, track, emit);
        assert.equal(jumps, 1);
        assert.ok(!p.edge && !p.coyote);
      }
});

test('90 ms grace and 115 ms input buffer end on the correct ticks, and release cuts a late jump', () => {
  const Z = Zoomies;
  for (const delay of [10, 11]) {
    const { p, track } = leaveEdge();
    for (let i = 1; i < delay; i++) Z.move(p, {}, track);
    Z.move(p, { jump: true }, track);
    assert.ok(!p.edge && !p.coyote);
    if (delay === 11) assert.ok(p.vy > 0 && p.buffer > 0);
    else {
      near(p.vy, -710 + Z.G * Z.DT);
      const vy = p.vy;
      Z.move(p, {}, track);
      near(p.vy, vy * 0.48 + Z.G * Z.DT);
    }
  }
  for (const ticks of [13, 14]) {
    const { track, p } = Z.lab('flat');
    Z.detach(p);
    p.skip = 0;
    p.y = 0.5 - ticks;
    p.vy = 120;
    const hold = () => Z.move(p, { jump: true }, track, undefined, undefined, { gravity: 0 });
    for (let i = 0; i < ticks; i++) hold();
    assert.ok(p.rail);
    hold();
    assert.equal(p.vy < 0 && !p.rail, ticks === 13);
  }
});

test('Landing, forced launch, rope, warp, tube, checkpoint, hit and reset invalidate the edge', () => {
  const Z = Zoomies;
  for (const reason of [
    'land',
    'detach',
    'bounce',
    'rope',
    'warp',
    'tube',
    'check',
    'hurt',
    'guard',
    'reset',
  ]) {
    const m = new Z.Race(Z.levels[0]),
      { p, track } = leaveEdge();
    m.p = p;
    if (reason === 'land') {
      track.path([
        [400, p.y + 0.01],
        [800, p.y + 0.01],
      ]);
      Z.move(p, {}, track);
      assert.ok(p.rail);
    } else if (reason === 'detach') Z.detach(p);
    else if (reason === 'bounce') m.bounce(818);
    else if (reason === 'warp' || reason === 'tube') {
      if (reason === 'warp') p.warp = { exit: 900, carry: 960 };
      else {
        p.rail = track.path([
          [400, p.y],
          [900, p.y],
        ]);
        p.rail.tube = true;
        p.s = 0;
      }
      Z.move(p, { jump: true }, track);
    } else if (reason === 'guard' || reason === 'hurt') {
      m.fish = 5;
      m.shield = reason === 'guard';
      m.hit();
    } else if (reason === 'reset') m.reset('test');
    else m.events(reason);
    assert.ok(!m.p.edge && !m.p.coyote, reason);
  }
});

test('Stride follows resolved arc length while accelerating, braking, reversing and crossing loop seams', () => {
  const Z = Zoomies,
    { track, p } = Z.lab('flat');
  let x = p.x,
    speed = 0,
    distance = 0,
    phase = 0,
    braking = false;
  const contacts = new Set();
  for (let i = 0; i < 225; i++) {
    Z.move(
      p,
      { dir: i < 100 ? 1 : -1 },
      track,
      (name, front) => {
        if (name !== 'step') return;
        assert.ok(p.rail && !p.brake && !p.rolling);
        near(Z.stepPose(p.gait, Math.abs(p.v), 1.62, front, false).lift, 0);
        contacts.add(front);
      },
      () => {
        const dx = Math.abs(p.x - x);
        distance += dx;
        phase += dx / Z.stride(speed);
        x = p.x;
        speed = Math.abs(p.v);
        braking ||= p.brake;
        near(p.steps, distance);
        near(p.gait, phase);
      },
    );
  }
  assert.ok(braking && p.v < -400 && contacts.size === 2);
  const loop = Z.lab('loop', 'wood', 100),
    q = loop.p,
    start = q.rail;
  q.v = q.vx = 1200;
  for (let i = 0; q.rail !== start.next && i < 160; i++) Z.move(q, { dir: 1 }, loop.track);
  assert.equal(q.rail, start.next);
  near(q.steps, start.len - 80 + start.fork.len + q.s);
  const back = Z.rider(start.next, 1);
  back.v = back.vx = -400;
  Z.move(back, { dir: -1 }, loop.track);
  assert.equal(back.rail, start);
  near(back.steps, 1 + start.len - back.s);
});

test('Ground roll and aerial spin are independent. Idle lifts, warps and resets add no steps', () => {
  const Z = Zoomies,
    { track, p } = Z.lab('flat', 'ice');
  p.v = p.vx = 310;
  Z.move(p, { down: true }, track);
  assert.ok(p.slide && p.rolling && p.steps > 0);
  near(p.spin, p.steps / 34);
  const { steps, gait, spin } = p;
  Z.move(p, { jump: true, down: true }, track);
  assert.ok(!p.rail && p.spin > spin && p.spin - spin <= 14 * Z.DT);
  assert.deepEqual([p.steps, p.gait], [steps, gait]);
  const deck = track.platform(0, -200, 200, 30, 0);
  const q = Z.rider(deck);
  for (let i = 1; i < 60; i++) {
    track.animate(i * Z.DT, q);
    Z.move(q, {}, track);
  }
  assert.ok(q.y > -180);
  q.warp = { exit: 180, carry: 1300 };
  Z.move(q, {}, track);
  assert.ok(q.x > 90);
  assert.deepEqual([q.steps, q.gait, q.spin], [0, 0, 0]);
  const m = new Z.Race(Z.levels[0]);
  m.tick({ dir: 1 });
  m.reset('test');
  assert.deepEqual([m.p.steps, m.p.gait, m.p.spin], [0, 0, 0]);
});

test('Impact measures the surface normal before projection, relative to the deck, independently of flight', () => {
  const Z = Zoomies;
  function land(vx, vy, slope, deckVy = 0) {
    const track = new Z.Track();
    const target = deckVy
      ? track.platform(0, 0, 500, 10, 0)
      : track.path([
          [0, 0],
          [500, 500 * slope],
        ]);
    if (deckVy) {
      target.vy = deckVy;
      target.offset = deckVy * Z.DT;
    }
    const p = Z.rider(target);
    Z.detach(p);
    Object.assign(p, { skip: 0, vx, vy, airTime: 0.7, y: p.y - (target.offset || 0) - 0.01 });
    let flight;
    Z.move(
      p,
      {},
      track,
      (name, data) => {
        if (name === 'land') flight = data;
      },
      undefined,
      { gravity: 0 },
    );
    assert.ok(p.rail === target && flight > 0.7 && flight < 0.71);
    return p.impact;
  }
  const graze = land(900, 470, 0.5),
    hard = land(0, 900, 0);
  near(graze, 20 / Math.hypot(1, 0.5));
  near(hard, 900);
  assert.ok(Z.impactWeight(graze) < 0.1 && Z.impactWeight(hard) > 0.95);
  near(land(0, 350, 0, 150), 200);
  near(land(0, 350, 0, -150), 500);
});

test('Optional lines require the actual transfer, leave alternatives open and never change rewards', () => {
  const Z = Zoomies;
  for (const route of Z.routeKeys(4)) {
    const m = Z.drive(Z.levels[4], route);
    assert.ok(m.done);
    assert.equal(m.taskDone, route === '21', route);
  }
  for (const style of [7, 1]) {
    const m = Z.drive(Z.levels[28], style);
    assert.ok(m.done && !m.taskDone && !m.stats.respawns);
    assert.equal(m.trace.visited.has(m.map.platforms[0]), style === 7);
    assert.ok(m.trace.junction.has(style === 7 ? 'low' : 'high'));
  }
  const level = Z.levels[4],
    control = Z.drive({ ...level, task: undefined }, '21', 65, 'time');
  const race = Z.drive(level, '21', 65, 'time');
  assert.ok(race.taskDone && !control.taskDone);
  assert.deepEqual(race.stats, control.stats);
  assert.deepEqual(Z.rating(race), Z.rating(control));
  const saved = (m) => {
    const data = new Map(),
      storage = { setItem: (k, v) => data.set(k, v), getItem: (k) => data.get(k) };
    Z.result(storage, Z.read(storage), m);
    return data;
  };
  assert.deepEqual(saved(race), saved(control));
  race.reset('test');
  assert.ok(race.taskDone);
});

test('A shielded hit during either transfer invalidates the goal even if Ted reaches the right landing', () => {
  const Z = Zoomies;
  for (const id of [4, 28]) {
    const m = new Z.Race(Z.levels[id]);
    let interrupted = false,
      landed = false,
      hold = 0;
    m.callback = (name) => {
      if (name === 'land' && interrupted) {
        const target = id === 4 ? m.p.rail === m.map.branch.finals[1] : m.map.sofa.landings.has(m.p.rail);
        if (target) landed = true;
      }
    };
    while (!m.done && m.time < 45) {
      const k = Z.steering(m, id === 4 ? '21' : 7);
      const onSofa = id === 28 && m.p.rail === m.map.platforms[0];
      if (onSofa) hold = m.frame + 90;
      if (m.frame < hold) k.jump = true;
      m.tick(k);
      if (interrupted || !(id === 4 ? m.p.rail === m.map.branch.links['21'] : onSofa && !m.p.rail)) continue;
      assert.ok(!m.taskDone);
      m.shield = true;
      m.hit();
      interrupted = true;
    }
    assert.ok(interrupted && landed && m.stats.guards === 1 && m.done && !m.taskDone);
  }
});

test('Alles verlieren streut höchstens 16 Fischlis, Schutz blockiert weiterhin', () => {
  const m = new Zoomies.Race(Zoomies.levels[0],'endless');
  m.loseAll=true;
  m.p.safe=0;
  m.shield=true;
  m.fish=64;
  m.hit();
  assert.equal(m.fish,64);
  m.p.safe=0;
  m.hit();
  assert.equal(m.fish,0);
  assert.equal(m.drops.length,16);
});

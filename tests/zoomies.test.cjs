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
      else if (air) landed = true;
    }
  }
  assert.equal(Z.branchName(b), 'Limmatsteg › Tramplatz');
  assert.ok(m.p.x >= b.join && air > 55 && landed && !m.stats.respawns);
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
    assert.equal(-gate.y - gate.h, 82);
    while (m.p.x < gate.x - 460 && m.time < 50) m.tick(Z.steering(m, 1));
    for (let i = 0; i < 140; i++) m.tick({ dir: 1 });
    assert.ok(m.p.x < gate.x && m.p.x > gate.x - 74 && m.p.v === 0, l.name);
    const count = m.stats.boosts;
    m.tick({ down: true });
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

// node --test tests/tedple-run-clearance.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const Run = require('../tedple-run/model.js');
const Progress = require('../tedple-run/progress.js');

const tick = 1 / 120;
const feedback = (m) => m.drainEvents().map(e => e.type).filter(t => t !== 'fish');
const approach = [[48, 'right'], [367, 'left'], [720, 'right'], [1150, 'right'], [1497, 'up']];

for (const [first, second, duration] of [['up', 'down', 82], ['down', 'up', 78]]) {
  test(`${first} → ${second}: only the final eleven ticks, once at transition`, () => {
    for (let left = 12; left > 0; left--) {
      const m = new Run(42);
      assert.ok(m.input(first));
      m.step((duration - left) * tick);
      assert.equal(m.input(first), false);
      assert.equal(m.input(second), left <= 11);
      assert.equal(m.input(second), false);
      m.step((left - 1) * tick);
      assert.ok(first === 'up' ? m.jump && !m.slide : m.slide && !m.jump);
      m.step(tick);
      assert.equal(Boolean(second === 'up' ? m.jump : m.slide), left <= 11);
      const expected = first === 'up' ? ['jump', 'land', 'slide'] : ['slide', 'jump'];
      assert.deepEqual(feedback(m), left <= 11 ? expected :
        first === 'up' ? ['jump', 'land'] : ['slide', 'rise']);
      m.step(0.7);
      assert.ok(!m.jump && !m.slide);
      assert.equal(feedback(m).filter(t => ['jump', 'slide'].includes(t)).length, 0);
    }
    for (const reason of ['pause', 'hit', 'over', 'fall']) {
      const m = new Run(42);
      m.input(first);
      m.step((duration - 4) * tick);
      assert.ok(m.input(second));
      if (reason === 'pause') m.clearInput();
      else if (reason === 'fall') {
        m.obstacles = [{ z: m.distance + .25, half: .1, prop: 'gap', kind: 'jump' }];
      } else {
        if (reason === 'over') m.danger = 1;
        m._hit('box');
      }
      m.step(10 * tick);
      assert.equal(m._followUp, null);
      assert.equal(m.over, reason === 'fall' || reason === 'over');
      assert.ok(!(second === 'up' ? m.jump : m.slide));
    }
  });
}

test('jump and two independent lane changes keep their input order', () => {
  const m = new Run(42);
  m.input('left');
  m.step(.2);
  for (const action of ['up', 'right', 'right']) assert.ok(m.input(action));
  m.step(.4);
  assert.equal(m.x, 1.65);
  assert.ok(m.y > 1);
  m.step(33 * tick);
  assert.ok(m.input('down'));
  m.step(2 * tick);
  assert.ok(m.slide && !m.jump);
  assert.deepEqual(feedback(m), ['lane', 'jump', 'lane', 'lane', 'land', 'slide']);
});

function shutter(downAt) {
  const m = new Run(42);
  const plan = new Map([...approach, [downAt, 'down']]);
  const gate = m.obstacles.find(o => o.kind === 'slide');
  assert.equal(gate.prop, 'shutter');
  let entry, exit;
  const events = [];
  for (let k = 0; k < 1850 && !m.over; k++) {
    if (plan.has(k)) assert.ok(m.input(plan.get(k)));
    m.step(tick);
    if (!entry && gate.z - m.distance <= .46) {
      entry = { tick: k + 1, danger: m.danger, tuck: m.tuck, head: m.headTop, combo: m.combo };
    }
    if (entry && !gate.passed) {
      assert.ok(m.tuck + 1e-9 >= entry.tuck && m.headTop <= .645);
      assert.equal(m.combo, entry.combo);
    }
    if (gate.passed && !exit) exit = k + 1;
    for (const e of m.drainEvents()) if (['hit', 'near', 'over'].includes(e.type)) {
      if (e.type === 'near') assert.ok(gate.passed && m.distance > gate.z + m.clearance(gate).rear);
      events.push(e.type);
    }
  }
  assert.equal(entry.tick, 1774);
  return { entry, exit, events, m };
}

test('seed 42: shutter edges, measured pose and the original last-tick false positive', () => {
  const regular = shutter(1729);
  assert.equal(regular.entry.tuck, 1);
  assert.ok(Math.abs(regular.entry.head - .59) < 1e-6);
  assert.equal(regular.m.combo, regular.entry.combo + 1);
  assert.deepEqual(regular.events, []);
  const late = shutter(1773);
  assert.ok(Math.abs(late.entry.tuck - .028) < 1e-6 && late.entry.head > 1);
  for (const trial of [shutter(1690), shutter(-1), shutter(1767), late]) {
    assert.equal(trial.entry.danger, 6);
    assert.deepEqual(trial.events, ['hit']);
    assert.equal(trial.m.combo, 0);
  }
  for (const down of [1705, 1766]) {
    const close = shutter(down);
    assert.deepEqual(close.events, ['near']);
    assert.ok(close.exit > 1790 && !close.m.slide);
    assert.equal(close.m.combo, close.entry.combo + 1);
  }
});

// One isolated row on the ordinary acceleration curve. All timings are in
// integer simulation ticks. Test every indication, including both endpoints.
function row(at, risk, kind, prop) {
  const m = new Run(5);
  m._ticks = at * 120;
  m._trackTicks = m._ticks * 10;
  m.trackTime = m.time = at;
  m._through = Infinity;
  m.risk = risk;
  m.pickups = m.powers = m.turns = [];
  m.rooms = [m.section];
  const t = at + 1;
  const z = t < 90 ? t * (6.3 + 5.7 * t / 180) : 823.5 + (t - 90) * 12;
  m.obstacles = [{ z, at: t, prop, kind, lane: 0, openLane: 0,
    half: prop === 'gap' ? (t < 90 ? 6.3 + 5.7 * t / 90 : 12) * .14 : undefined }];
  m.step(tick);
  return m;
}

test('every yellow tick fits through both edges at start, mid-run, maximum and balcony speeds', () => {
  for (const [at, risk] of [[0, false], [40, false], [100, false], [20, true], [100, true]]) {
    for (const prop of ['shelf', 'pipe', 'shutter', 'rack', 'line', 'bar', 'gap']) {
      const kind = ['bar', 'gap'].includes(prop) ? 'jump' : 'slide';
      const probe = row(at, risk, kind, prop);
      const active = [];
      for (let i = 0; i < 120; i++) {
        if (probe.prompt?.active) active.push(i);
        probe.step(tick);
      }
      assert.ok(active.length >= 22 && active.at(-1) - active[0] === active.length - 1);
      for (const i of active) {
        const m = row(at, risk, kind, prop);
        m.step(i * tick);
        assert.ok(m.input(m.prompt.action));
        m.step(1);
        assert.ok(!m.over && !m.danger && m.combo === 1, JSON.stringify({ at, risk, prop, i }));
      }
    }
  }
});

test('holding an early slide is local to the gate and a rail is cosmetic', () => {
  const m = row(0, false, 'slide', 'pipe');
  const gate = m.obstacles[0];
  m.obstacles.push({ ...gate, z: gate.z + 2.3 });
  m.step(.37);
  m.input('down');
  m.step(.74);
  assert.ok(!gate.passed && m.slide && m.tuck > .99);
  m.step(.4);
  assert.ok(gate.passed && m.danger);
  assert.deepEqual(feedback(m).filter(t => t === 'hit'), ['hit']);
  const rail = row(0, false, 'slide', 'pipe');
  rail.room = 6;
  rail.step(.95);
  assert.equal(rail.rail, 1);
  assert.equal(rail.tuck, 0);
  assert.ok(rail.danger);
});

test('only the last edge can award a two-prop row, a late hit cancels both rewards', () => {
  const m = row(0, false, 'box', 'box');
  const gate = m.obstacles[0];
  gate.lane = -1;
  m.obstacles.push({ ...gate, lane: 1 });
  m.combo = 4;
  m.x = -.8;
  m.step(1.07);
  assert.ok(gate.tight && !gate.passed);
  m.x = .89;
  m.step(.25);
  assert.deepEqual(feedback(m), ['hit', 'smash']);
  assert.equal(m.combo, 0);
  assert.ok(m.danger);
});

test('ghost on the last entry tick covers the entire opening without awarding a row', () => {
  const m = row(0, false, 'slide', 'rack');
  while (m.obstacles[0].z - m.distance > .46 + m.speed * tick) m.step(tick);
  m.effects.ghost = tick;
  m.step(.5);
  assert.ok(m.obstacles[0].protected && !m.danger && !m.effects.ghost);
  assert.equal(m.combo, 0);
  assert.deepEqual(feedback(m), ['expire']);
});

test('time-stamped misses, tight passages and row scores agree at all three render rates', () => {
  function play(fps, downAt) {
    const m = new Run(42);
    const plan = new Map([...approach, [downAt, 'down']]);
    const events = [];
    for (let end = 120 / fps; end <= 1812; end += 120 / fps) {
      for (const [time, action] of plan) {
        if (time < m._ticks || time >= end) continue;
        m.step((time - m._ticks) * tick);
        assert.ok(m.input(action));
      }
      m.step((end - m._ticks) * tick);
      events.push(...m.drainEvents());
    }
    return { events, distance: m.distance, lane: m.lane, combo: m.combo, danger: m.danger,
      rows: m.obstacles.map(o => [o.z, o.lane, o.kind, o.passed]) };
  }
  const regular = play(120, 1729);
  for (const down of [1690, 1729, 1766, 1773]) {
    const result = play(120, down);
    assert.deepEqual(result.rows, regular.rows);
    assert.equal(result.events.filter(e => e.type === 'hit').length, Number(down === 1690 || down === 1773));
    for (const fps of [30, 60]) assert.deepEqual(play(fps, down), result);
  }
});

test('v1 and v2 survive write, reload, upgrades, blocked storage and a corrupt current slot', () => {
  const key = 'tedple-run.save.v2', legacy = 'tedple-run.save.v1';
  const old = { best: 456, bank: 900, owned: [0, 1, 4], collar: 4, runs: 13,
    effects: false, music: true, hints: false, buttons: true, motion: false };
  const files = new Map([[legacy, JSON.stringify(old)], [key, '{broken']]);
  const store = { getItem: k => files.get(k) ?? null, setItem: (k, v) => files.set(k, v) };
  const migrated = Progress.read(store, 6, false);
  assert.equal(migrated.data.best, 0);
  assert.equal(migrated.data.classic, old.best);
  assert.ok(migrated.persist());
  assert.ok([...files.keys()].find(k => k.startsWith(key + '.backup.')));
  assert.deepEqual(JSON.parse(files.get(legacy)), old);
  for (const k of Object.keys(old).filter(k => k !== 'best')) assert.deepEqual(migrated.data[k], old[k]);
  migrated.data.best = 301;
  for (const kind of Progress.kinds) assert.ok(Progress.upgrade(migrated.data, kind));
  migrated.persist();
  const restored = Progress.read(store, 6, true);
  assert.deepEqual(restored.data, migrated.data);
  assert.equal(restored.data.bank, 500);
  assert.deepEqual(restored.data.levels, { boost: 1, magnet: 1, can: 1, ghost: 1 });
  store.setItem = () => { throw Error('quota'); };
  assert.equal(restored.persist(), false);
  assert.equal(Progress.read(null, 6, false).persist(), false);
});

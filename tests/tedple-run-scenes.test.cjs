// node tests/tedple-run-scenes.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Game = require('../tedple-run/model.js');

const plans = {
  chase: ['SWJ', 'JCS', 'WSJ'],
  flood: ['JBJ', 'SJW', 'WJS'],
  parcels: ['LCW', 'CWR', 'WBL'],
  escape: ['JSJ', 'JWL', 'JCS'],
};
const props = {
  chase: ['rack chair bar', 'bar basket rack', 'chair rack bar'],
  flood: ['water fridge water', 'shutter water robot', 'robot water shutter'],
  parcels: ['parcel parcel cart', 'parcel cart parcel', 'cart parcel parcel'],
  escape: ['window line ledge', 'window chair planter', 'window planter line'],
};

test('50 Seeds × 4800 m, drei echte Folgen pro Ort und eindeutige Fischli-Spur', () => {
  const groups = {}, first = {};
  for (let seed = 1; seed <= 50; seed++) {
    const m = new Game(seed);
    m._extend(4800);
    const guide = new Map(m.pickups.filter(f => !f.bonus).map(f => [f.z, f]));
    for (const [i, r] of m.rooms.entries()) {
      const next = m.rooms[i + 1];
      if (!r.scene || !next) continue;
      const gates = m.obstacles.filter(o => o.z >= r.z && o.z < next.z);
      const rows = [...new Set(gates.map(o => o.z))];
      assert.equal(rows.length, 3);
      const kinds = rows.map(z => gates.find(o => o.z === z).kind).join(' ');
      const count = groups[r.scene] ??= {};
      count[kinds] = (count[kinds] || 0) + 1;
      if (!r.visit) (first[r.scene] ??= new Set()).add(r.variant);
      const v = 'ABC'.indexOf(r.variant);
      assert.equal(r.rows.map(row => row.prop).join(' '), props[r.scene][v]);
      assert.equal(r.rows[2].openLane, m.turns[i].lane);
      assert.ok(Math.abs(r.rows[0].at - r.start - 2.65) < 1e-8);
      if (r.scene === 'escape') {
        assert.equal(r.portal, rows[0]);
        assert.equal(Game.floorAt(r, r.portal - 0.1), 2);
        assert.equal(Game.floorAt(r, rows[1]), 5);
        assert.equal(Game.floorAt(r, rows[2] + 0.1), r.variant === 'C' ? 2 : 5);
      }
      let previous = r.entryLane, at = r.start;
      for (const [j, z] of rows.entries()) {
        const group = gates.filter(o => o.z === z);
        const row = group[0], lane = guide.get(z).lane;
        const code = plans[r.scene][v][j];
        assert.equal(row, r.rows[j]);
        assert.ok(group.every(o => o.openLane === lane && o.prop === row.prop));
        assert.equal(row.kind, { W: 'cart', J: 'jump', S: 'slide' }[code] || 'box');
        // Includes two changes (400 ms) plus a reaction reserve after exit.
        assert.ok(row.at - at >= 1.4);
        if (code === 'W') assert.equal(row.lane, -lane);
        else if (code === 'B') {
          assert.deepEqual(group.map(o => o.lane), [previous]);
          assert.notEqual(previous, lane);
        } else if ('LCR'.includes(code)) {
          assert.equal(lane, ('LCR'.indexOf(code) - 1) * (r.mirror ? -1 : 1) || 0);
          assert.deepEqual(group.map(o => o.lane), [-1, 0, 1].filter(x => x !== lane));
        }
        previous = lane;
        at = row.at;
      }
    }
  }
  for (const key of Object.keys(plans)) {
    assert.deepEqual(Object.values(groups[key]), [50, 50, 50]);
    assert.equal(first[key].size, 3);
  }
});

// One recording per orientation, independent of the cue logic. The three
// words are inputs before the respective row, L/R at −114 and −83 ticks,
// U/D at −40 ticks. A lane switch can accompany a vertical action.
const tapes = [
  ['chase', 'A', false, 3, 1, 'D LL U'],
  ['chase', 'A', true, 22, -1, 'D RR U'],
  ['chase', 'B', false, 16, 1, 'U L LD'],
  ['chase', 'B', true, 10, -1, 'U R RD'],
  ['chase', 'C', false, 29, 1, 'LL D U'],
  ['chase', 'C', true, 14, -1, 'RR D U'],
  ['flood', 'A', false, 6, 1, 'U L LU'],
  ['flood', 'A', true, 4, -1, 'U R RU'],
  ['flood', 'B', false, 3, 1, 'D U LL'],
  ['flood', 'B', true, 1, -1, 'D U RR'],
  ['flood', 'C', false, 2, 1, 'LL U D'],
  ['flood', 'C', true, 10, -1, 'RR U D'],
  ['parcels', 'A', false, 48, 0, 'L R R'],
  ['parcels', 'A', true, 44, 0, 'R L L'],
  ['parcels', 'B', false, 5, -1, 'R L RR'],
  ['parcels', 'B', true, 7, 1, 'L R LL'],
  ['parcels', 'C', false, 1, 1, 'LL R L'],
  ['parcels', 'C', true, 2, -1, 'RR L R'],
  ['escape', 'A', false, 14, -1, 'U D U'],
  ['escape', 'A', true, 4, 1, 'U D U'],
  ['escape', 'B', false, 5, -1, 'U RR LL'],
  ['escape', 'B', true, 19, 1, 'U LL RR'],
  ['escape', 'C', false, 3, -1, 'U R LD'],
  ['escape', 'C', true, 6, 1, 'U L RD'],
];

const metres = t => t < 90 ? t * (6.3 + 5.7 * t / 180) : 823.5 + (t - 90) * 12;

function replay([scene, variant, mirror, seed, lane, tape], start, fps, protectedWindow = false) {
  const m = new Game(seed);
  m._extend(1800);
  const r = m.rooms.find(s => s.scene === scene);
  assert.deepEqual([r.variant, r.mirror, r.entryLane], [variant, mirror, lane]);
  // Place these exact three rows on the acceleration ramp or at top speed.
  // Keep their measured spacing in seconds and all colliders per row.
  const offset = start - r.start;
  m.obstacles = m.obstacles.filter(o => r.rows.some(row => row.z === o.z));
  for (const gate of m.obstacles) {
    gate.at += offset;
    gate.z = metres(gate.at);
    if (gate.settleAt) gate.settleAt += offset;
  }
  r.start = start;
  r.z = metres(start);
  if (scene === 'escape') {
    r.portal = r.rows[0].z;
    if (r.apartment) r.apartment = r.rows[2].z;
  }
  m.turns = [];
  m.pickups = [];
  m.powers = [];
  m.rooms = [r];
  m.room = r.room;
  m.section = r;
  m.distance = r.z;
  m._ticks = 120 * start;
  m._trackTicks = m._ticks * 10;
  m.trackTime = m.time = start;
  m.lane = lane;
  m.x = lane * 1.65;
  if (protectedWindow) m.effects.ghost = 2.82;
  const actions = new Map();
  for (const [i, word] of tape.split(' ').entries()) {
    if (protectedWindow && !i) continue;
    const gate = r.rows[i];
    for (const [j, key] of [...word].entries()) {
      const advance = 'UD'.includes(key) ? 40 : j ? 83 : 114;
      actions.set(Math.round(gate.at * 120) - advance, {
        action: { U: 'up', D: 'down', L: 'left', R: 'right' }[key], gate,
      });
    }
  }
  const events = [];
  let windowAirborne = false;
  const finalTick = Math.ceil(r.rows[2].at * 120) + 66;
  while (m._ticks < finalTick) {
    const end = Math.min(m._ticks + 120 / fps, finalTick);
    // Split a render interval at a timestamped gesture, including 30 Hz.
    while (m._ticks < end) {
      const item = actions.get(m._ticks);
      if (item) {
        const { action, gate } = item;
        if (gate.kind === 'box' || gate.kind === 'cart' || ['up', 'down'].includes(action)) {
          assert.equal(m.prompt?.action, action);
          assert.equal(m.prompt.active, true);
        }
        assert.ok(m.input(action));
      }
      let next = m._ticks + 1;
      while (next < end && !actions.has(next)) next++;
      m.step((next - m._ticks) / 120);
      assert.ok(!m.over && !m.danger, scene + variant + ' ' + tape + ' at ' + m.time);
      if (m.throughWindow && Math.abs(m.distance - r.portal) <= 0.45) {
        assert.ok(m.y > 1.2);
        windowAirborne = true;
      }
      events.push(...m.drainEvents());
    }
  }
  assert.equal(windowAirborne, scene === 'escape');
  assert.equal(m.combo, protectedWindow ? 2 : 3);
  assert.equal(m.lane, r.exitLane);
  assert.ok(m.obstacles.every(o => o.passed && (!!o.protected === (protectedWindow && o.prop === 'window'))));
  if (protectedWindow) assert.equal(events.filter(e => e.type === 'jump').length, variant === 'A' ? 2 : 1);
  return { events, distance: m.distance, lane: m.lane, combo: m.combo, speed: m.speed };
}

test('24 gespeicherte Eingabefolgen ohne Schutz, Anlauf und Höchsttempo bei 30/60/120 Hz', () => {
  for (const tape of tapes) {
    for (const start of [5, 100]) {
      const result = replay(tape, start, 120);
      assert.equal(result.speed === 12, start === 100);
      for (const fps of [30, 60]) assert.deepEqual(replay(tape, start, fps), result);
    }
  }
});

test('Fenstersprung mit Schutz startet in allen Varianten genau einmal', () => {
  for (const tape of tapes.filter(t => t[0] === 'escape')) replay(tape, 100, 60, true);
});

function realVisits(seed, lookahead) {
  const m = new Game(seed);
  if (lookahead) m._extend(10_000);
  const visits = { chase: [], flood: [], parcels: [], escape: [] };
  const course = [];
  let forks = 0, returns = 0;
  for (let i = 0; i < 900 * 30; i++) {
    // Skip pickups, including Zoomies. The reserved landing must repopulate.
    for (const p of m.powers) p.taken = true;
    const cue = m.prompt;
    if (cue?.active) {
      const risk = cue.fork && (forks++ % 4 === 0);
      assert.ok(m.input(risk ? 'right' : cue.action));
    }
    m.step(1 / 30);
    assert.ok(!m.danger && !m.over);
    for (const e of m.drainEvents()) {
      if (e.type !== 'room') continue;
      const r = m.section;
      if (r.scene) visits[r.scene].push(r.variant);
      if (r.detour) returns++;
      course.push([m._ticks, m.distance, r.room, r.scene, r.variant, m.combo, m.fish]);
    }
  }
  assert.ok(returns >= 4 && forks > returns);
  for (const order of Object.values(visits)) {
    assert.ok(order.length >= 3);
    for (let i = 2; i < order.length; i++) assert.equal(new Set(order.slice(i - 2, i + 1)).size, 3);
  }
  return course;
}

test('Gespielte Besuche nach Balkonwahl stimmen bei 32 s und 10 km Vorlauf überein', () => {
  assert.deepEqual(realVisits(42, true), realVisits(42, false));
});

test('Gezeichnete Unterkanten bleiben bis hinter Teds Rücken auf Kollisionshöhe', () => {
  const context = { window: {}, TedRunModel: Game };
  vm.runInNewContext(fs.readFileSync(require.resolve('../tedple-run/world.js'), 'utf8'), context);
  context.TedWorld = context.window.TedWorld;
  vm.runInNewContext(fs.readFileSync(require.resolve('../tedple-run/action.js'), 'utf8'), context);
  const world = Object.create(context.TedWorld.prototype);
  const m = new Game(42);
  m.turns = m.powers = m.pickups = [];
  m.time = m.trackTime = 4;
  let position, bottom, flutter;
  world.path = { move(s) { position = s; } };
  world.draw = (type, color, x, y, z, width, height, depth, ry, rx, rz) => {
    if (type === 'cloth') flutter += Math.abs(rx) + Math.abs(rz);
    // The lowest horizontal trim, including the pipe's middle strap.
    if (type !== 'box' || x !== 0 || rx || ry || rz) return;
    if (y - height / 2 < bottom.y) bottom = { y: y - height / 2, at: position };
  };
  for (const prop of ['shutter', 'rack', 'pipe', 'line', 'shelf']) {
    const gate = { prop, kind: 'slide', z: 20, at: 4, lane: 0 };
    m.obstacles = [gate];
    const { front, rear, height, offset } = m.clearance(gate);
    for (const motion of [false, true]) {
      world.motion = motion;
      for (const dz of [front, 0, -rear + 1e-6, -rear - 0.25]) {
        m.distance = gate.z - dz;
        bottom = { y: Infinity };
        flutter = 0;
        world.obstacles(m);
        assert.equal(bottom.at, gate.z + offset);
        if (dz >= -rear) assert.ok(Math.abs(bottom.y - height) < 1e-8, prop);
        else assert.ok(bottom.y > height + 1);
        if (prop === 'line') assert.equal(flutter > 0, motion && dz < -rear);
      }
    }
  }
});

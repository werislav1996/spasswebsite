// node --test tests/tedple-run.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Game = require('../tedple-run/model.js');

function near(actual, expected, eps = 1e-6) {
  assert.ok(Math.abs(actual - expected) < eps, `${actual} should be near ${expected}`);
}

function steer(game) {
  const cue = game.prompt;
  if (cue?.active) assert.ok(game.input(cue.action), JSON.stringify(cue));
}

function drive(game, seconds, fps = 30) {
  const events = [];
  for (let i = 0; i < Math.round(seconds * fps); i++) {
    steer(game);
    game.step(1 / fps);
    events.push(...game.drainEvents());
  }
  return events;
}

test('same seed and API in a plain browser script and Node', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(require.resolve('../tedple-run/model.js'), 'utf8'), context);
  const web = new context.window.TedRunModel(215);
  const node = new Game(215);
  assert.equal(JSON.stringify(web), JSON.stringify(node));
  assert.notDeepEqual(node.obstacles, new Game(216).obstacles);
  assert.equal(node.input('x'), false);
  for (const dt of [0, -2, Infinity, NaN]) node.step(dt);
  assert.equal(node.time, 0);
  const empty = node.drainEvents();
  assert.ok(node.input('up'));
  assert.deepEqual(empty, []);
  assert.deepEqual(node.drainEvents(), [{ type: 'jump' }]);
  assert.deepEqual(node.drainEvents(), []);
});

test('smooth lane changes, queued double swipe, jump height and exclusive crouch', () => {
  const g = new Game();
  assert.ok(g.input('left'));
  assert.equal(g.input('left'), false);
  g.step(0.1);
  near(g.x, -0.825);
  g.step(0.1);
  near(g.x, -1.65);
  assert.ok(g.input('right'));
  assert.ok(g.input('right'));
  assert.equal(g.input('right'), false);
  g.step(0.2);
  near(g.x, 0);
  g.step(0.2);
  near(g.x, 1.65);
  assert.ok(g.input('left'));
  assert.ok(g.input('up'));
  assert.equal(g.input('up'), false);
  assert.equal(g.input('down'), false);
  g.step(0.34);
  near(g.y, 1.3, 0.001);
  g.step(0.36);
  assert.equal(g.y, 0);
  assert.equal(g.jump, 0);
  assert.ok(g.input('down'));
  assert.equal(g.input('up'), false);
  g.step(0.65);
  assert.equal(g.slide, 0);
  assert.equal(g.drainEvents().filter((e) => e.type === 'land').length, 1);
});

test('failed gate starts a single chase, clean escape resets it, idle run ends once', () => {
  const g = new Game(0);
  g.step(3.2);
  assert.equal(g.prompt.action, 'left');
  g.step(1.5);
  assert.ok(g.invulnerable > 0 && g.danger > 5);
  assert.deepEqual(
    g.drainEvents().filter((e) => e.type === 'hit'),
    [{ type: 'hit', kind: 'box' }],
  );
  const escaped = drive(g, 7.5);
  assert.equal(g.danger, 0);
  assert.equal(escaped.filter((e) => e.type === 'safe').length, 1);
  assert.equal(g.over, false);

  const inactive = new Game(0);
  inactive.step(10);
  assert.equal(inactive.over, true);
  const events = inactive.drainEvents();
  assert.deepEqual(events.at(-1), { type: 'over', kind: 'turn' });
  assert.equal(events.filter((e) => e.type === 'hit').length, 1);
  assert.equal(events.filter((e) => e.type === 'fish').length, inactive.fish);
  const distance = inactive.distance;
  assert.equal(inactive.input('up'), false);
  inactive.step(100);
  assert.equal(inactive.distance, distance);
  assert.equal(inactive.prompt, null);
  assert.deepEqual(inactive.drainEvents(), []);
});

test('turn consumes the directional gesture, preserves the lane and changes rooms on exit', () => {
  const g = new Game(0);
  drive(g, 5.5);
  g.step(0.5);
  assert.equal(g.prompt.kind, 'turn');
  assert.equal(g.prompt.action, 'left');
  assert.equal(g.input('right'), false);
  assert.ok(g.input('left'));
  assert.equal(g.input('left'), false);
  assert.equal(g.prompt, null);
  g.step(1.2);
  assert.equal(g.turns[0].passed, true);
  assert.equal(g.input('left'), false);
  assert.equal(g.room, 0);
  assert.equal(g.lane, -1);
  g.step(1.6);
  assert.equal(g.room, 1);
  assert.equal(g.danger, 0);
  assert.deepEqual(
    g.drainEvents().filter((e) => ['turn', 'room'].includes(e.type)),
    [
      { type: 'turn', dir: -1 },
      { type: 'room', room: 1 },
    ],
  );

  const missed = new Game(0);
  drive(missed, 5.6);
  missed.step(3.3);
  assert.ok(missed.danger > 0);
  assert.equal(missed.room, 1);
  assert.deepEqual(
    missed.drainEvents().filter((e) => e.type === 'hit'),
    [{ type: 'hit', kind: 'turn' }],
  );
});

const maxLevels = { magnet: 2, ghost: 2, boost: 2, can: 2 };
const seconds = (z) =>
  z >= 823.5 ? 90 + (z - 823.5) / 12 : (2 * z) / (6.3 + Math.sqrt(6.3 ** 2 + 2 * (5.7 / 90) * z));

function decline(game) {
  // Same geometry as an upgraded game. Pass every offer without collecting it.
  for (const item of game.powers) item.taken = true;
}

test('unboosted acceleration and the full turn warning at top speed', () => {
  const g = new Game(0);
  const speeds = [6.3, 8.2, 10.1, 12, 12, 12];
  const turns = new Map();
  let lateTurn;
  for (let i = 0; i <= 150 * 120; i++) {
    if (i % 3600 === 0) near(g.speed, speeds[i / 3600]);
    const cue = g.prompt;
    if (cue?.kind === 'turn' && !turns.has(cue.z)) {
      turns.set(cue.z, cue.seconds);
      assert.ok(cue.seconds > 1.2 - 1 / 120 - 1e-8);
      if (g.speed === 12) lateTurn = cue.z - g.distance;
    }
    if (i === 150 * 120) break;
    decline(g);
    steer(g);
    g.step(1 / 120);
  }
  assert.ok(lateTurn > 14.29);
  assert.equal(g.time, g.trackTime);
  near(g.distance, 1543.5);
  assert.ok(!g.over);
});

test('all three upgrade tiers, refresh, overlap, pausing and final warning', () => {
  for (let level = 0; level < 3; level++) {
    const g = new Game(0, { magnet: level, boost: level, ghost: level, can: level });
    for (const kind of ['magnet', 'ghost', 'boost', 'can']) g._activate(kind);
    const start = g.drainEvents();
    assert.deepEqual(
      start.map((e) => e.type),
      Array(4).fill('power'),
    );
    assert.equal(g.fish, [15, 25, 40][level]);
    assert.equal(g.effects.magnet, 6 + 2 * level);
    assert.equal(g.effects.ghost, 5 + level);
    assert.equal(g.effects.boost, 3 + level);
    assert.equal(start[3].amount, g.fish);
    const paused = JSON.stringify(g);
    g.step(0);
    assert.equal(JSON.stringify(g), paused);
    g.step(0.5);
    near(g.trackTime, 0.65);
    near(g.effects.ghost, 4.5 + level);
    g._activate('magnet');
    assert.equal(g.effects.magnet, 6 + 2 * level);
    g.step(2.5 + level);
    assert.equal(g.effects.boost, 0);
    near(g.trackTime, (3 + level) * 1.3);
    near(g.recovery, 1.5);
    const events = g.drainEvents().filter((e) => e.kind === 'boost');
    assert.deepEqual(
      events.map((e) => e.type),
      ['warning', 'expire'],
    );
  }
});

test('a magnet pulls distant lanes, leaves the guide, and credits each fish once', () => {
  const g = new Game(0);
  const events = drive(g, 12);
  assert.equal(events.find((e) => e.type === 'power').kind, 'magnet');
  assert.ok(g.effects.magnet > 5.9);
  const extra = g.pickups.find((item) => item.bonus && item.z > g.distance);
  assert.ok(extra);
  assert.ok(g.pickups.some((item) => item.z === extra.z && !item.bonus));
  while (extra.z - g.distance > 4) {
    steer(g);
    g.step(1 / 60);
  }
  assert.ok(extra.pull > 0 && extra.pull < 1);
  const items = drive(g, 1);
  assert.equal(items.filter((e) => e.type === 'fish' && e.id === extra.id && e.magnet).length, 1);
  for (const z of [299.99, 300, 799.99, 800]) g._fish(z, 0);
  assert.deepEqual(
    g.pickups.slice(-4).map((item) => item.value),
    [1, 2, 2, 3],
  );
});

test('ghost clears an overlapping box, but never steers around corners', () => {
  const g = new Game(0);
  g.step(4.25);
  g.effects.ghost = 0.21;
  g.step(0.5);
  assert.equal(g.effects.ghost, 0);
  assert.equal(g.danger, 0);
  drive(g, 0.5);
  g._activate('ghost');
  g.step(1);
  assert.equal(g.prompt.kind, 'turn');
  g.step(1);
  assert.ok(g.effects.ghost && g.danger);
  assert.ok(g.drainEvents().some((e) => e.type === 'hit' && e.kind === 'turn'));
});

test('a cart crosses two lanes, leaving exactly the marked outside lane open', () => {
  for (const openLane of [-1, 1]) {
    for (const lane of [-1, 0, 1]) {
      const g = new Game();
      const cart = { kind: 'cart', z: 12, x: -openLane * 2.55, openLane, lane: -openLane, passed: false };
      g.obstacles = [cart];
      if (lane) g.input(lane < 0 ? 'left' : 'right');
      g.step(1);
      assert.ok(Math.abs(cart.x) < 2.55 && Math.abs(cart.x) > 0.825);
      g.step(1.1);
      near(cart.x, -openLane * 0.825);
      assert.equal(g.danger === 0, lane === openLane);
    }
  }
});

test('recorded inputs give identical events and distance at 30, 60 and 120 Hz', () => {
  const tape = new Map();
  function run(fps, record) {
    const g = new Game(127, maxLevels);
    const events = [];
    let peak = 0;
    for (let i = 0; i < 200 * fps; i++) {
      const tick = i * (120 / fps);
      if (record && g.prompt?.active) tape.set(tick, g.prompt.action);
      if (tape.has(tick)) assert.ok(g.input(tape.get(tick)));
      g.step(1 / fps);
      peak = Math.max(peak, g.speed);
      events.push(...g.drainEvents());
    }
    assert.equal(g.time, 200);
    assert.equal(peak, 15.6);
    assert.ok(!events.some((e) => e.type === 'hit' || e.type === 'over'));
    assert.ok(events.some((e) => e.type === 'turn' && e.auto));
    const boostSeconds =
      events.filter((e) => e.type === 'power' && e.kind === 'boost').reduce((sum, e) => sum + e.duration, 0) -
      g.effects.boost;
    near(g.distance, 823.5 + (110 + boostSeconds * 0.3) * 12);
    return { events, distance: g.distance, fish: g.fish, x: g.x };
  }
  const reference = run(30, true);
  assert.deepEqual(run(60, false), reference);
  assert.deepEqual(run(120, false), reference);
});

test('1,000 seeds give safe rows, reachable offers and a straight exit at every boost tier', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const g = new Game(seed);
    g._extend(1700);
    const fish = new Map(g.pickups.filter((f) => !f.bonus).map((f) => [f.z, f]));
    const rows = new Map();
    for (const item of g.obstacles) {
      if (!rows.has(item.z)) rows.set(item.z, []);
      rows.get(item.z).push(item);
    }
    let previous = 0;
    for (const [z, row] of rows) {
      assert.ok(seconds(z) - previous > 1.39999);
      previous = seconds(z);
      const guide = fish.get(z);
      assert.equal(guide.lane, row[0].openLane);
      if (row[0].kind === 'box') {
        assert.ok(row.length <= 2);
        assert.ok(row.every((b) => b.kind === 'box' && b.lane !== guide.lane));
      } else if (row[0].kind === 'cart') {
        assert.equal(Math.abs(guide.lane), 1);
        assert.equal(row[0].lane, -guide.lane);
      } else {
        assert.equal(row.length, 1);
        assert.ok(row[0].kind === 'jump' ? guide.y > 1.4 : guide.y < 0.45);
      }
    }
    assert.equal(g.rooms.length, g.turns.length + 1);
    for (const [i, turn] of g.turns.entries()) {
      const room = g.rooms[i + 1];
      assert.equal(room.z, turn.z + 8);
      assert.notEqual(room.room, g.rooms[i].room);
      for (const row of rows.keys()) {
        if (row < turn.z) assert.ok(seconds(turn.z) - seconds(row) > 2.24);
        else assert.ok(seconds(row) - seconds(room.z) > 2.6);
      }
    }
    assert.equal(g.powers[0].kind, 'magnet');
    near(seconds(g.powers[0].z), 12);
    assert.equal(new Set(g.powers.map((o) => o.kind)).size, 4);
    for (const [i, offer] of g.powers.entries()) {
      const t = seconds(offer.z);
      const previousPower = g.powers[i - 1];
      if (previousPower) {
        const dt = t - seconds(previousPower.z);
        assert.ok(dt - (previousPower.kind === 'boost' ? 1.5 : 0) >= 14 && dt <= 22);
      }
      for (const turn of g.turns) assert.ok(offer.z < turn.z || offer.z > turn.z + 8);
      for (const o of g.obstacles) {
        const delta = t - seconds(o.z);
        assert.ok(Math.abs(delta) >= 0.48);
        if (delta > 0 && ['jump', 'slide'].includes(o.kind)) assert.ok(delta >= 0.9);
      }
      if (offer.kind !== 'boost') continue;
      for (const duration of Game.effects.boost) {
        const end = t + duration * 1.3;
        for (const turn of g.turns) {
          assert.ok(seconds(turn.z + 8) < end - 0.2 || seconds(turn.z) > end + 1.9);
        }
        for (const z of rows.keys()) assert.ok(seconds(z) < end - 0.2 || seconds(z) > end + 1.9);
      }
    }
  }
});

test('1,000 actual runs through the parcel hall with alternating upgrades and skipped offers', () => {
  let moving = 0;
  for (let seed = 0; seed < 1000; seed++) {
    const g = new Game(seed, { boost: seed % 3, ghost: seed % 3, magnet: seed % 3 });
    let parcelHall = false;
    for (let frame = 0; frame < 30 * 115; frame++) {
      if (seed % 2 === 0) decline(g);
      steer(g);
      g.step(1 / 30);
      if (g.danger || g.over) assert.fail(`seed ${seed} failed at ${g.time}`);
      if (g.room === 4) {
        parcelHall = true;
        const cart = g.obstacles.find((o) => o.kind === 'cart' && !o.passed);
        if (cart && Math.abs(cart.x) < 2.5 && Math.abs(cart.x) > 0.83) moving++;
      }
    }
    assert.equal(g.time, 115);
    assert.ok(parcelHall);
  }
  assert.ok(moving > 1000);
});

for (const collect of [false, true]) {
  test(`thirty minutes ${collect ? 'with' : 'without'} effects keep a bounded course and correct score`, () => {
    const g = new Game(127, maxLevels);
    const rooms = new Set([g.room]);
    let collected = 0,
      boosts = 0;
    for (let i = 0; i < 1800 * 30; i++) {
      if (!collect) decline(g);
      steer(g);
      g.step(1 / 30);
      for (const event of g.drainEvents()) {
        assert.notEqual(event.type, 'hit');
        assert.notEqual(event.type, 'over');
        if (event.type === 'room') rooms.add(event.room);
        if (event.type === 'fish') collected += event.value;
        if (event.type === 'power') {
          collected += event.amount;
          if (event.kind === 'boost') boosts++;
        }
      }
      assert.ok(
        g.pickups.length < 200 && g.obstacles.length < 80 && g.turns.length < 7 && g.powers.length < 7,
      );
      assert.ok(g.rooms[0].z <= g.distance && g.rooms.at(-1).z >= g.distance + 90);
      assert.ok(g.pickups[0].z >= g.distance - 28);
    }
    near(g.distance, 21343.5 + (boosts * 5 - g.effects.boost) * 3.6);
    assert.equal(rooms.size, 11);
    assert.equal(collected, g.fish);
    assert.ok(collect ? boosts > 10 : boosts === 0);
    assert.ok(g.fish > 6500);
  });
}

test('missed magnets never award hidden side fish and a started pull finishes', () => {
  const g = new Game(97);
  g.pickups = [];
  g._fish(0.25, 0, 0.61, true);
  g.step(1 / 60);
  assert.equal(g.fish, 0);
  assert.equal(g.pickups[0].taken, false);
  g._fish(1.5, 1, 0.61, true);
  g.effects.magnet = 2 / 120;
  g.step(0.25);
  assert.equal(g.effects.magnet, 0);
  const last = g.pickups.find((f) => f.z === 1.5);
  assert.equal(last.taken, true);
  assert.ok(last.pull > 0);
});

test('starts vary, the robot arrives early and each scene keeps its three rows', () => {
  const starts = new Set();
  const props = new Set();
  for (let seed = 0; seed < 128; seed++) {
    const g = new Game(seed);
    const first = seconds(g.turns[0].z);
    assert.ok(first >= 6 && first <= 9);
    starts.add(
      g.obstacles
        .filter((o) => o.z < g.turns[0].z)
        .map((o) => o.kind + o.lane)
        .join('/'),
    );
    const firstCart = g.obstacles.find((o) => o.kind === 'cart');
    assert.equal(firstCart.prop, 'robot');
    assert.ok(firstCart.at >= 10 && firstCart.at <= 15);
    g._extend(3300);
    for (const o of g.obstacles) props.add(o.prop);
    for (let minute = 0; minute < 4; minute++) {
      const n = g.turns.filter((t) => Math.floor(seconds(t.z) / 60) === minute).length;
      assert.ok(n >= 6 && n <= 9);
    }
    let previous = 0;
    const scenes = [];
    for (const [i, room] of g.rooms.entries()) {
      if (!room.scene || !g.turns[i]) continue;
      const rows = g.obstacles.filter((o) => o.z >= room.z && o.z < g.turns[i].z);
      assert.equal(new Set(rows.map((o) => o.z)).size, 3);
      if (room.scene === 'escape') assert.equal(rows[0].prop, 'window');
      assert.ok(room.start - previous >= 25 && room.start - previous <= 40);
      previous = room.start;
      scenes.push(room.scene);
    }
    assert.deepEqual(scenes.slice(0, 4), ['chase', 'flood', 'parcels', 'escape']);
  }
  assert.equal(starts.size, 12);
  for (const prop of [
    'rack',
    'fridge',
    'martin',
    'peel',
    'parcel',
    'collapse',
    'water',
    'shutter',
    'chair',
    'chimney',
    'gap',
    'trolley',
    'line',
    'belt',
    'pipe',
  ])
    assert.ok(props.has(prop), prop);
});

test('a fork accepts either direction once and doubles only balcony fish', () => {
  for (const right of [true, false]) {
    const g = new Game(13);
    while (!g.prompt?.fork && g.time < 20) drive(g, 1 / 30);
    assert.ok(g.prompt?.fork && g.prompt.seconds > 1.8);
    const dir = right ? 'right' : 'left';
    assert.ok(g.input(dir));
    assert.equal(g.input(dir), false);
    let counted = 0;
    while (g.time < 33 && !g.over) {
      const risk = g.risk;
      const items = new Map(g.pickups.map((item) => [item.id, item.value]));
      const events = drive(g, 1 / 30);
      if (g.section.fork) {
        assert.equal(g.room, right ? 5 : 0);
        assert.equal(g.risk, right);
        near(g.speed, (6.3 + g.trackTime * (5.7 / 90)) * (right ? 1.1 : 1));
      }
      for (const e of events.filter((e) => e.type === 'fish')) {
        assert.equal(e.value, items.get(e.id) * (risk ? 2 : 1));
        if (risk) counted++;
      }
    }
    assert.equal(g.risk, false);
    assert.equal(counted > 0, right);
    assert.equal(g.over, false);
    assert.equal(g.danger, 0);
  }
});

test('the risk route is playable with delayed input and skipped boosts restore the hidden room', () => {
  for (let seed = 0; seed < 72; seed++) {
    const g = new Game(seed, { boost: seed % 3, ghost: seed % 3 });
    const fps = [20, 30, 60][seed % 3];
    let next = 0,
      restored = 0,
      forks = 0;
    for (let i = 0; i < 165 * fps; i++) {
      const p = g.prompt;
      if (p?.active) {
        if (!next) next = i + Math.ceil(0.13 * fps);
        if (i >= next) {
          assert.ok(g.input(p.fork ? 'right' : p.action));
          if (p.fork) forks++;
          next = 0;
        }
      } else next = 0;
      const power = g.powers.find((item) => item.reserve && item.z < g.distance + 1);
      if (seed % 2 === 0) decline(g);
      const hidden = power?.reserve?.cleared;
      g.step(1 / fps);
      if (hidden && !power.reserve && seed % 2 === 0) {
        assert.ok(hidden.length && hidden.every((o) => g.obstacles.includes(o)));
        restored++;
      }
      if (g.danger || g.over) assert.fail('risk route ' + seed + ' at ' + g.time);
    }
    assert.ok(forks >= 3);
    if (seed % 2 === 0) assert.ok(restored >= 2);
  }
});

test('jumping the robot works, close calls count once and peels reset the streak', () => {
  const g = new Game(8);
  const robot = g.obstacles.find((o) => o.prop === 'robot');
  g.obstacles = [robot];
  g.turns[0].accepted = true;
  g.step(robot.at - 0.35);
  g.input('up');
  g.step(0.6);
  assert.ok(robot.passed && !g.danger && g.combo === 1);
  g.combo = 4;
  const a = g.distance + 2;
  g.obstacles = [
    { z: a, kind: 'box', lane: -1 },
    { z: a, kind: 'box', lane: 1 },
    { z: a + 4, kind: 'box', lane: 0, prop: 'peel' },
  ];
  g.x = 0.77;
  g.step(0.5);
  const events = g.drainEvents();
  assert.equal(events.filter((e) => e.type === 'near').length, 1);
  assert.deepEqual(
    events.filter((e) => e.type === 'combo'),
    [{ type: 'combo', count: 5 }],
  );
  g.step(0.5);
  assert.equal(g.combo, 0);
  assert.ok(g.slip && g.danger);
});


function brokenRow(prop, lane = 0) {
  const g = new Game(5);
  g.pickups = [];
  g.powers = [];
  g.obstacles = [{
    prop, lane, z: 10, half: prop === 'gap' ? 0.9 : 2,
    kind: prop === 'gap' ? 'jump' : 'box', openLane: -1, passed: false,
  }];
  return g;
}

test('missing lanes are fatal only where the floor is gone, including after a late switch', () => {
  for (const lane of [-1, 0, 1]) {
    const g = brokenRow('breach', lane);
    g.x = g.lane = 0;
    if (lane) g.input(lane < 0 ? 'left' : 'right');
    g.step(seconds(8) - 0.02);
    assert.equal(g.over, false);
    g.step(0.06);
    assert.ok(g.fell && g.over);
    g.step(2);
    assert.deepEqual(g.drainEvents().filter(e => e.type === 'over'), [{ type: 'over', kind: 'fall' }]);
  }
  const safe = brokenRow('breach', 1);
  safe.step(seconds(12) + 0.1);
  assert.ok(!safe.over && !safe.danger);
  const late = brokenRow('breach', 1);
  late.step(seconds(10));
  late.input('right');
  late.step(0.2);
  assert.ok(late.fell);
});

test('a roof jump must clear both lips and a landing in the opening ends the run', () => {
  for (const fps of [20, 30, 60, 120]) {
    const g = brokenRow('gap');
    drive(g, 2.4, fps);
    assert.ok(!g.over && !g.danger && g.combo === 1);
  }
  const early = brokenRow('gap');
  early.step(seconds(10) - 0.61);
  early.input('up');
  early.step(0.62);
  assert.ok(!early.over);
  early.step(0.1);
  assert.ok(early.fell);
});

test('ghost and boost protect the full gap even if they expire over it', () => {
  for (const effect of ['ghost', 'boost']) {
    const g = brokenRow('gap');
    g.step(seconds(9) - 0.03);
    g.effects[effect] = 0.09;
    g.step(0.55);
    assert.equal(g.effects[effect], 0);
    assert.ok(g.obstacles[0].protected && !g.over && !g.danger);
  }
});

test('each courtyard bridge has one continuous central lane and the fish guide stays on it', () => {
  let bridges = 0;
  for (let seed = 0; seed < 64; seed++) {
    const g = new Game(seed);
    g._extend(3500);
    for (const room of g.rooms.filter(r => r.room === 9)) {
      const turn = g.turns.find(t => t.z > room.z);
      if (!turn) continue;
      const gaps = g.obstacles.filter(o => o.half && o.z > room.z && o.z < turn.z);
      if (!gaps.length) {
        assert.ok(g.powers.some(p => p.reserve?.cleared.some(o => o.half && o.z > room.z && o.z < turn.z)));
        continue;
      }
      assert.deepEqual(gaps.map(o => o.lane), [-1, 1]);
      const [o, other] = gaps;
      assert.equal(o.z, other.z);
      const fish = g.pickups.filter(f => !f.bonus && Math.abs(f.z - o.z) < o.half);
      assert.ok(fish.length && fish.every(f => f.lane === 0));
      bridges++;
    }
  }
  assert.ok(bridges > 40);
});


test('the visible floor stays closed until fracture, falls in strips and leaves only the safe lane', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(require.resolve('../tedple-run/world.js'), 'utf8'), context);
  const world = Object.create(context.window.TedWorld.prototype);
  const g = brokenRow('breach', 1);
  const rows = [];
  world.floors = [{ slice: (a, b, from, to, age = 0) => rows.push({ from, to, age }) }];
  world.rooms = g.rooms;
  world.motion = true;
  const row = g.obstacles[0];
  function sample(t) {
    g.trackTime = seconds(row.z - row.half) - 1.55 + t;
    rows.length = 0;
    world.deckSlice({ s: 9.5 }, { s: 10 }, [row], g);
    return rows.filter(r => r.from < 1.65 && r.to > 1.65);
  }
  assert.equal(sample(-0.1)[0].age, 0);
  assert.ok(sample(0.4)[0].age > 0);
  assert.equal(sample(1.4).length, 0);
  assert.ok(rows.some(r => r.from < 0 && r.to > 0 && r.age === 0));
  world.motion = false;
  assert.equal(sample(-0.1).length, 0);
  world.motion = true;
  world.rooms = [{ z: 0, room: 9 }];
  world.floors[9] = world.floors[0];
  g.distance = 11.1;
  rows.length = 0;
  world.deckSlice({ s: 9.5 }, { s: 10 }, [], g);
  assert.ok(rows.length && rows.every(r => r.age > 0));
  rows.length = 0;
  world.deckSlice({ s: 11 }, { s: 11.5 }, [], g);
  assert.ok(rows.every(r => r.age === 0));
});

test('only the balcony choice breaks the wall and commits the harder route', () => {
  for (const dir of ['left', 'right']) {
    const g = new Game(2);
    while (!g.prompt?.fork && g.time < 20) drive(g, 1 / 30);
    const turn = g._nextTurn();
    assert.equal(turn.brokenAt, undefined);
    assert.ok(g.input(dir));
    assert.equal(turn.brokenAt, dir === 'right' ? g.time : undefined);
    assert.equal(g.rooms.find(r => r.z === turn.z + 8).room, dir === 'right' ? 5 : 0);
  }
});

test('a fallen wardrobe is smashed once behind Ted, never when he dodges it', () => {
  for (const dodge of [true, false]) {
    const g = new Game(1);
    const o = { z: 12, at: seconds(12), lane: 1, openLane: 0, kind: 'box', prop: 'wardrobe' };
    g.obstacles = [o];
    if (!dodge) g.input('right');
    g.step(o.at);
    assert.ok(o.landed);
    assert.equal(o.smashedAt, undefined);
    assert.equal(!!g.danger, !dodge);
    g.step(0.7);
    const events = g.drainEvents();
    assert.equal(events.filter(e => e.type === 'slam').length, 1);
    assert.equal(events.filter(e => e.type === 'smash').length, dodge ? 0 : 1);
    if (!dodge) assert.ok(o.smashedAt > o.at);
  }
});

test('the conservatory has three alternating narrow spans with reachable changeovers', () => {
  const g = new Game(0);
  g._extend(5000);
  // The earlier conservatories on this tape now sit in a reserved Zoomies
  // landing. Test a complete, unreserved crossing at maximum speed.
  const room = g.rooms.find(r => r.room === 3 && r.z >= 823.5 &&
    g.obstacles.some(o => o.z > r.z && o.z < r.z + 90));
  assert.ok(room);
  const rows = g.obstacles.filter(o => o.z > room.z && o.z < room.z + 90);
  assert.equal(rows.length, 6);
  for (let i = 0; i < 6; i += 2) {
    const gate = rows[i];
    assert.equal(gate.prop, 'breach');
    assert.equal(gate.z, rows[i + 1].z);
    assert.ok(gate.half > 5);
    if (!i) continue;
    const prior = rows[i - 2];
    assert.equal(Math.abs(prior.openLane - gate.openLane), 1);
    assert.ok(seconds(gate.z - gate.half) - seconds(prior.z + prior.half) >= 0.5);
  }
  assert.equal(rows[0].openLane, -rows[4].openLane);
});


test('both fork signs and the landing stay in place through early and last-instant choices', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(require.resolve('../tedple-run/world.js'), 'utf8'), context);
  const world = Object.create(context.window.TedWorld.prototype);
  const geometry = [];
  world.path = { move: (s) => geometry.push(['anchor', s]) };
  world.draw = (...args) => geometry.push(args);
  world.breakWall = () => {};
  for (const dir of ['left', 'right']) {
    for (const lead of [1.8, 0.05]) {
      const g = new Game(2);
      while (!g.prompt?.fork && g.time < 20) drive(g, 1 / 60);
      const turn = g._nextTurn();
      g.step(g.prompt.seconds - lead);
      function junction() {
        geometry.length = 0;
        world.junction(turn, g);
        return geometry.filter(([kind], i) => i < 2 || kind === 'safe' || kind === 'fast');
      }
      const before = junction();
      assert.equal(before.length, 4);
      const lane = g.lane;
      assert.ok(g.input(dir));
      assert.equal(turn.chosenAt, g.time);
      assert.deepEqual(junction(), before);
      g.step(lead + 0.25);
      assert.ok(turn.passed && !g.over);
      assert.equal(g.lane, lane);
      assert.deepEqual(junction(), before);
      drive(g, 1.2, 60);
      assert.equal(g.room, dir === 'right' ? 5 : 0);
    }
  }
});

test('1.000 Seeds: zwei andere Räume, identische Rückkehr und freie Boost-Landungen',()=>{
  for(let seed=0;seed<1000;seed++){
    const left=new Game(seed),right=new Game(seed);
    left._extend(1800);right._extend(1800);
    for(const fork of right.turns.filter(t=>t.fork)){
      const i=right.turns.indexOf(fork);
      if(!right.turns[i+3])continue;
      right._balcony(fork);
      for(const j of [i+1,i+2,i+3]){
        const room=right.rooms[j];
        const row=g=>g.obstacles.filter(o=>o.z>=room.z&&o.z<g.turns[j].z);
        if(j===i+3){
          assert.deepEqual(room,left.rooms[j]);
          assert.deepEqual(row(right),row(left));
        }else{
          assert.notEqual(room.room,left.rooms[j].room);
          assert.notDeepEqual(row(right).map(o=>[o.kind,o.lane]),row(left).map(o=>[o.kind,o.lane]));
          for(const gate of row(right)) {
            const fish=right.pickups.find(f=>!f.bonus&&Math.abs(f.z-gate.z)<1e-6);
            assert.equal(fish.lane,gate.openLane);
          }
        }
      }
    }
    assert.equal(right._rng,left._rng);assert.equal(right._id,left._id);
    for(const power of right.powers.filter(p=>p.kind==='boost')){
      for(const duration of Game.effects.boost){
        const end=seconds(power.z)+duration*1.3;
        assert.ok(right.obstacles.every(o=>o.at<end-.2||o.at>end+1.9));
      }
    }
  }
});

test('Fehlkurve beendet nur im strengen Modus sofort den Lauf', () => {
  for (const strict of [true,false]) {
    const g = new Game(1,{},strict);
    g._hit('turn');
    assert.equal(g.over,strict);
    if (!strict) assert.equal(g.danger,6);
  }
  const g = new Game(1,{},true);
  g._hit('jump');
  assert.equal(g.over,false);
  g._hit('turn');
  assert.equal(g.over,true);
});

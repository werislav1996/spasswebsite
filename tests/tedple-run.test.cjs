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
  const g = new Game();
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

  const inactive = new Game();
  inactive.step(10);
  assert.equal(inactive.over, true);
  const events = inactive.drainEvents();
  assert.deepEqual(events.at(-1), { type: 'over', kind: 'jump' });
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
  drive(g, 15);
  g.step(0.6);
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
  assert.equal(g.lane, 0);
  g.step(1.6);
  assert.equal(g.room, 1);
  assert.equal(g.danger, 0);
  assert.deepEqual(
    g.drainEvents().filter((e) => e.type !== 'fish'),
    [
      { type: 'turn', dir: -1 },
      { type: 'room', room: 1 },
    ],
  );

  const missed = new Game(0);
  drive(missed, 15.2);
  missed.step(3.3);
  assert.ok(missed.danger > 0);
  assert.equal(missed.room, 1);
  assert.deepEqual(
    missed.drainEvents().filter((e) => e.type === 'hit'),
    [{ type: 'hit', kind: 'turn' }],
  );
});

test('same timed inputs at 30, 60 and 120 Hz give the same events and travelled distance', () => {
  function run(fps) {
    const g = new Game(314);
    const events = [];
    for (let i = 0; i < 200 * 30; i++) {
      steer(g);
      for (let j = 0; j < fps / 30; j++) g.step(1 / fps);
      events.push(...g.drainEvents());
    }
    assert.equal(g.time, 200);
    assert.equal(g.speed, 9);
    assert.equal(g.distance, 1462.5);
    assert.ok(!events.some((e) => e.type === 'hit' || e.type === 'over'));
    return { events, distance: g.distance, fish: g.fish, x: g.x };
  }
  const reference = run(30);
  assert.deepEqual(run(60), reference);
  assert.deepEqual(run(120), reference);
});

test('1,000 seeds keep a path through rows, turns and room seams up to top speed', () => {
  // Independent inverse of the speed integral. Judge the time available
  // to a player, even for rows generated while the pace is still changing.
  const seconds = (z) =>
    z >= 1012.5 ? 150 + (z - 1012.5) / 9 : (Math.sqrt(4.5 ** 2 + 0.06 * z) - 4.5) / 0.03;
  for (let seed = 0; seed < 1000; seed++) {
    const g = new Game(seed);
    g._extend(1450);
    const fish = new Map(g.pickups.map((f) => [f.z, f]));
    const rows = new Map();
    for (const item of g.obstacles) {
      if (!rows.has(item.z)) rows.set(item.z, []);
      rows.get(item.z).push(item);
    }
    let previous = 0;
    for (const [z, row] of rows) {
      assert.ok(seconds(z) - previous > 1.54);
      previous = seconds(z);
      const guide = fish.get(z);
      assert.ok(guide);
      if (row[0].kind === 'box') {
        assert.ok(row.length <= 2);
        assert.ok(row.every((b) => b.kind === 'box' && b.lane !== guide.lane));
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
        if (row < turn.z) assert.ok(seconds(turn.z) - seconds(row) > 2.3);
        else assert.ok(seconds(row) - seconds(room.z) > 2.6);
      }
    }
  }
});

test('thirty minutes on the public controls recycle geometry and stay playable', () => {
  const g = new Game(127);
  const rooms = new Set([g.room]);
  let collected = 0;
  for (let elapsed = 0; elapsed < 1800; elapsed += 5) {
    const events = drive(g, 5);
    assert.ok(!events.some((e) => e.type === 'hit' || e.type === 'over'));
    for (const event of events) {
      if (event.type === 'room') rooms.add(event.room);
      if (event.type === 'fish') collected++;
    }
    assert.ok(g.pickups.length < 150 && g.obstacles.length < 70 && g.turns.length < 6);
    assert.ok(g.rooms[0].z <= g.distance && g.rooms.at(-1).z >= g.distance + 90);
    assert.ok(g.pickups[0].z >= g.distance - 28);
  }
  assert.equal(g.distance, 15862.5);
  assert.equal(rooms.size, 4);
  assert.equal(collected, g.fish);
  assert.ok(g.fish > 2500);
});

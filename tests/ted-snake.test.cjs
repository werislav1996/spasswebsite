const test = require('node:test');
const assert = require('node:assert/strict');
const {
  create,
  enqueue,
  tick,
  at,
  interval,
  meters,
  nextCell,
  foods,
  free,
  objective,
  fishPreview,
} = require('../ted-snake/engine.js');
const { levels, mazes } = require('../ted-snake/levels.js');
const vm = require('node:vm'),
  fs = require('node:fs'),
  path = require('node:path');
const ctx = { window: {}, Snake: require('../ted-snake/engine.js') };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../ted-snake/fur.js'), 'utf8'), ctx);
const { runs, smooth, measure, contour } = ctx.window.Fur;
const right = 0,
  down = 1,
  left = 2,
  up = 3;
function rng(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function put(s, coords, dir, i = 0) {
  const c = s.cats[i];
  c.body = coords.map(([x, y]) => at(s, x, y));
  c.dir = dir;
  return c;
}
test('Input buffer validates against the last pending turn, one turn per tick', () => {
  const s = create(),
    c = s.cats[0];
  assert.equal(enqueue(c, left), false);
  assert.equal(enqueue(c, right), false);
  assert.ok(enqueue(c, up));
  assert.equal(enqueue(c, down), false);
  assert.ok(enqueue(c, left));
  assert.ok(enqueue(c, down));
  assert.equal(enqueue(c, right), false);
  for (const [x, y] of [
    [7, 7],
    [6, 7],
    [6, 8],
  ]) {
    tick(s);
    assert.equal(c.body[0], at(s, x, y));
  }
  assert.equal(s.status, 'playing');
});
test('The tip can be entered only if it moves away', () => {
  for (const growth of [0, 1]) {
    const s = create(),
      c = put(
        s,
        [
          [3, 3],
          [3, 4],
          [4, 4],
          [4, 3],
        ],
        up
      );
    c.growth = growth;
    enqueue(c, right);
    tick(s);
    assert.equal(c.dead, growth ? 'self' : null);
  }
  const s = create(),
    c = put(
      s,
      [
        [3, 3],
        [3, 4],
        [4, 4],
        [4, 3],
        [4, 2],
      ],
      up
    );
  enqueue(c, right);
  tick(s);
  assert.equal(c.dead, 'self');
  assert.equal(s.status, 'lost');
});
// Measure each half-step in its own local coordinates. A line between
// opposite edges or between the two portals would cut across the board.
function checkSeam(s, c, from, dir) {
  const [dx, dy] = ctx.Snake.directions[dir];
  for (const f of [0, 0.2, 0.49, 0.5, 0.51, 0.9, 1]) {
    const pieces = runs(s, c, f).map(smooth);
    assert.ok(Math.abs(measure(pieces) - 2) < 1e-6);
    assert.equal(pieces.length, f > 0.5 ? 2 : 1);
    const [x, y] = ctx.Snake.xy(s, f > 0.5 ? c.body[0] : from);
    const h = pieces[0][0], step = f > 0.5 ? f - 1 : f;
    assert.ok(Math.hypot(h.x - x - 0.5 - dx * step, h.y - y - 0.5 - dy * step) < 1e-6);
  }
}
test('Walls stop a cat, wrapping splits geometry for every axis', () => {
  const s = create();
  put(
    s,
    [
      [16, 3],
      [15, 3],
      [14, 3],
    ],
    right
  );
  tick(s);
  assert.equal(s.cats[0].dead, 'wall');
  for (const [x, y, dir] of [
    [16, 3, right],
    [0, 3, left],
    [8, 0, up],
    [8, 16, down],
  ]) {
    const w = create({ mode: 'wrap', maze: 0 }),
      c = w.cats[0];
    const id = at(w, x, y),
      back = (dir + 2) % 4;
    c.body = [id, nextCell(w, id, back), nextCell(w, nextCell(w, id, back), back)];
    c.dir = dir;
    tick(w);
    assert.equal(c.body[0], nextCell(w, id, dir));
    checkSeam(w, c, id, dir);
  }
});
test('All four maze layouts place fish on a free cell', () => {
  mazes.forEach((_, maze) => {
    const s = create({ mode: 'wrap', maze });
    for (const cell of s.food.keys()) assert.ok(!s.walls.has(cell) && !s.cats[0].body.includes(cell));
  });
});
test('Last free cell wins without respawn, including the 1 km board', () => {
  for (const size of [17, 25, 33]) {
    const s = create({ size }),
      c = s.cats[0],
      route = [];
    for (let y = 0; y < size; y++)
      for (let j = 0; j < size; j++) route.push(at(s, y % 2 ? size - 1 - j : j, y));
    const last = route.pop();
    c.body = route.reverse();
    c.dir = right;
    s.food = new Map([[last, 0]]);
    tick(s);
    assert.equal(s.status, 'won');
    assert.equal(free(s).length, 0);
    assert.equal(s.food.size, 0);
    assert.equal(c.body.length, size ** 2);
    if (size === 33) assert.ok(meters(c) >= 1000);
  }
});
test('No duplicate meals and all nine food effects, including timed boosts and protection', () => {
  assert.equal(foods.length, 9);
  for (let kind = 0; kind < 9; kind++) {
    const s = create({ mode: 'chaos', random: rng(1337) }),
      c = s.cats[0],
      normal = interval(s);
    c.body.push(c.body.at(-1) - 1, c.body.at(-1) - 2);
    s.food = new Map([[c.body[0] + 1, kind]]);
    tick(s);
    assert.equal(c.body.length + c.growth, 5 + foods[kind][1]);
    assert.equal(c.eaten, 1);
    assert.equal(s.food.size, 4);
    assert.equal(new Set(s.food.values()).size, 4);
    assert.ok(c.score >= foods[kind][2] * 2);
    for (const pos of s.food.keys())
      assert.ok(!c.body.includes(pos) && !s.portals.includes(pos) && !s.movers.some((m) => m.pos === pos));
    if (kind === 1 || kind === 3) {
      s.food.clear();
      s.food.set(0, 0);
      const expected = 5 + foods[kind][1];
      while (c.growth) tick(s);
      assert.equal(c.body.length, expected);
    }
    if (kind === 3) assert.ok(c.fat > s.ms);
    if (kind === 4) assert.ok(interval(s) < normal);
    if (kind === 5) assert.ok(interval(s) > normal);
    if (kind === 7) assert.ok([2, 5, 8].includes(s.events[0].bonus));
    if (kind === 8) {
      put(
        s,
        [
          [16, 3],
          [15, 3],
          [14, 3],
        ],
        right
      );
      tick(s);
      assert.equal(c.shield, 0);
      assert.equal(s.status, 'playing');
      assert.equal(s.events[0].type, 'shield');
    }
    s.ms += 10000;
    assert.equal(interval(s), normal);
  }
});
test('Portal jumps are disconnected even when the body still spans the entry', () => {
  const s = create({ mode: 'chaos' }),
    c = put(
      s,
      [
        [2, 3],
        [2, 4],
        [2, 5],
      ],
      up
    );
  tick(s);
  assert.equal(c.body[0], at(s, 14, 14));
  assert.ok(c.links[0]?.entry);
  checkSeam(s, c, at(s, 2, 3), up);
});
test('Duel resolves same destination and head swaps as draws in both orders', () => {
  for (const reverse of [false, true])
    for (const gap of [1, 2]) {
      const s = create({ mode: 'duo' });
      put(
        s,
        [
          [6, 8],
          [5, 8],
          [4, 8],
        ],
        right
      );
      put(
        s,
        [
          [6 + gap, 8],
          [7 + gap, 8],
          [8 + gap, 8],
        ],
        left,
        1
      );
      if (reverse) s.cats.reverse();
      tick(s);
      assert.equal(s.status, 'draw');
      assert.ok(s.cats.every((c) => c.dead === 'head'));
    }
});
test('Duel considers planned opposing tail removal and simultaneous growth', () => {
  for (const grow of [false, true]) {
    const s = create({ mode: 'duo' });
    put(
      s,
      [
        [3, 8],
        [2, 8],
        [1, 8],
      ],
      right
    );
    put(
      s,
      [
        [6, 8],
        [5, 8],
        [4, 8],
      ],
      right,
      1
    );
    if (grow) s.food = new Map([[at(s, 7, 8), 0]]);
    tick(s);
    assert.equal(s.status, grow ? 'won' : 'playing');
    assert.equal(s.winner, grow ? 1 : null);
  }
});
test('Long ribbon, tight turns, two independent bulges and no effect on logic', () => {
  const s = create({ size: 33 }),
    c = s.cats[0];
  c.body = [];
  for (let y = 0; y < 25; y++) for (let x = 0; x < 33; x++) c.body.push(at(s, y % 2 ? 32 - x : x, y));
  const original = c.body.slice(),
    paths = runs(s, c, 1).map(smooth),
    len = measure(paths);
  assert.ok(len > 800 && len < 825);
  const [mesh] = contour(paths, len, 0.41, [4, 37]);
  for (const d of [4, 37]) assert.ok(mesh.some((p) => Math.abs(p.d - d) < 0.08 && p.r > 0.51));
  assert.ok(mesh.every((p) => Number.isFinite(p.tx + p.ty + p.r + p.d)));
  assert.deepEqual(c.body, original);
});

// A player that plans one step at a time, without moving pickups or skipping ticks.
// The search state includes heading for ice and conveyor belts.
function route(s, random) {
  const c = s.cats[0],
    blocked = new Set([...s.walls, ...c.body.slice(1), ...s.movers.map((m) => m.pos)]);
  const goal = s.mission.goal;
  const targets =
    goal === 'switch' && s.pads.size
      ? s.pads
      : goal === 'switch' || goal === 'exit'
        ? new Set([s.exit])
        : new Set(s.food.keys());
  const queue = [[c.body[0], c.dir, null]],
    seen = new Set();
  let firstSafe = null;
  for (let j = 0; j < queue.length; j++) {
    const [from, d, first] = queue[j];
    if (targets.has(from) && first !== null) return first;
    const ground = s.terrain.get(from);
    const order = random() < 0.5 ? [d, (d + 1) % 4, (d + 3) % 4] : [d, (d + 3) % 4, (d + 1) % 4];
    const options = ground === 'ice' ? [d] : ground === 'belt' && d !== left ? [right] : order;
    for (const dir of options) {
      const entry = nextCell(s, from, dir),
        p = s.portals.indexOf(entry);
      const id = p < 0 ? entry : s.portals[1 - p],
        key = id * 4 + dir;
      if (entry < 0 || blocked.has(entry) || blocked.has(id) || seen.has(key)) continue;
      seen.add(key);
      if (firstSafe === null) firstSafe = dir;
      queue.push([id, dir, first ?? dir]);
    }
  }
  return firstSafe ?? c.dir;
}
function playLevel(level, seed, speed = 1) {
  const s = create({ mode: 'campaign', level, speed, random: rng(seed) }),
    c = s.cats[0],
    random = rng(seed + 122);
  while (s.status === 'playing' && s.ticks < 900) {
    const ground = s.terrain.get(c.body[0]);
    if (ground !== 'ice' && !(ground === 'belt' && c.dir !== left)) {
      const target = s.mission.timedFish?.[s.fishIndex] && s.food.size > 0;
      let d;
      if (s.mission.goal === 'time' && !target) {
        const safe = [c.dir, (c.dir + 1) % 4, (c.dir + 3) % 4].filter((dir) => {
          const next = nextCell(s, c.body[0], dir);
          return (
            next >= 0 && !s.walls.has(next) && !c.body.includes(next) && !s.movers.some((m) => m.pos === next)
          );
        });
        d = safe.includes(c.dir) ? c.dir : (safe[Math.floor(random() * safe.length)] ?? c.dir);
      } else d = route(s, random);
      if (d !== c.dir) assert.ok(enqueue(c, d));
    }
    tick(s);
  }
  return s.status === 'won';
}
test('The 30 authored levels are winnable with legal inputs', () => {
  assert.equal(levels.length, 30);
  const solved = [];
  for (let i = 0; i < levels.length; i++) {
    const s = create({ mode: 'campaign', level: i });
    const positions = [
      ...s.cats[0].body,
      ...s.food.keys(),
      ...s.pads,
      ...s.portals,
      ...s.movers.map((m) => m.pos),
    ];
    if (s.exit !== null) positions.push(s.exit);
    assert.equal(new Set(positions).size, positions.length);
    assert.ok(positions.every((id) => !s.walls.has(id)));
    assert.equal(s.mission.world, Math.floor(i / 5));
    let seed = 1;
    while (seed <= 120 && !playLevel(i, seed)) seed++;
    if (seed <= 120) solved.push(seed);
    else solved.push('failed ' + (i + 1));
  }
  console.log('Winning seeds:', solved.join(','));
  assert.ok(solved.every(Number.isInteger));
});

const timeRoutes = require('./ted-snake-time-routes.json');
const timed = [
  [4, 20, [[11, 5], [5, 10]]],
  [9, 28, [[14, 5], [3, 10]]],
  [14, 35, [[7, 4], [11, 13], [4, 11]]],
  [18, 38, [[9, 5], [13, 11], [3, 14]]],
  [29, 50, [[13, 3], [3, 14], [12, 11], [3, 5]]],
];

// Each command records the heading and the number of ticks, including any
// forced movement on ice. Only a real change of direction sends an input.
function drive(s, text, after = () => {}) {
  const c = s.cats[0];
  for (const command of text.split(' ')) {
    const dir = 'RDLU'.indexOf(command[0]);
    if (dir !== c.dir) assert.ok(enqueue(c, dir), command + ' at tick ' + s.ticks);
    for (let i = 0; i < Number(command.slice(1)); i++) {
      assert.equal(s.status, 'playing');
      tick(s);
      assert.equal(c.dir, dir);
      assert.equal(c.dead, null);
      after();
    }
  }
}

test('Only five timed missions have ordered targets, clear of every patrol lane', () => {
  assert.deepEqual(levels.flatMap((m, i) => m.timedFish ? [i + 1] : []), timed.map(([n]) => n));
  assert.deepEqual(timeRoutes.map(([n, speed]) => [n, speed]),
    timed.flatMap(([n]) => [1, 2, 3, 4, 5].map(speed => [n, speed])));
  for (const [n, seconds, fish] of timed) {
    const s = create({ mode: 'campaign', level: n - 1, random: assert.fail });
    assert.equal(s.mission.goal, 'time');
    assert.equal(s.mission.target, seconds);
    assert.deepEqual(s.mission.timedFish, fish);
    assert.equal(objective(s), seconds + ' s überleben · ' + fish.length + ' Fischli');
    assert.equal(fishPreview(s), null);
    assert.deepEqual([...s.food], [[at(s, ...fish[0]), 0]]);
    const clear = new Set([...free(s), ...s.food.keys()]);
    for (const { x, y, dx, dy, range } of s.movers)
      for (let i = 0; i <= range; i++) clear.delete(at(s, x + dx * i, y + dy * i));
    for (const coord of fish) assert.ok(clear.has(at(s, ...coord)));
  }
});

for (const [number, seconds, fish] of timed) {
  test('Level ' + number + ' · five winning replays with timed meals and ordinary growth', () => {
    for (const [n, speed, seed, text] of timeRoutes) {
      if (number !== n) continue;
      const s = create({ mode: 'campaign', level: n - 1, speed: speed - 1, random: rng(seed) });
      const c = s.cats[0], cells = fish.map(p => at(s, ...p));
      let eaten = 0;
      drive(s, text, () => {
        const meal = s.events.find(e => e.type === 'eat');
        if (meal && eaten < cells.length) {
          assert.deepEqual(meal, { type: 'eat', i: 0, kind: 0, bonus: 0, cell: cells[eaten] });
          eaten++;
          assert.equal(c.body.length, 3 + eaten);
          assert.equal(c.score, 10 * speed * eaten);
        }
        assert.equal(s.fishIndex, eaten);
        if (eaten < cells.length) {
          const id = cells[eaten], due = 1000 * seconds * eaten / cells.length;
          const ready = s.ms >= due && !c.motion.cells.includes(id);
          assert.deepEqual([...s.food], ready ? [[id, 0]] : []);
          assert.equal(s.served, 0);
        } else if (s.status === 'playing') {
          const menu = s.mission.menu ?? [0];
          assert.equal(s.served, c.eaten - cells.length + 1);
          assert.deepEqual([...s.food.values()], [menu[(s.served - 1) % menu.length]]);
          assert.ok(s.ms < 1000 * seconds);
        }
      });
      assert.equal(eaten, cells.length);
      assert.equal(s.status, 'won');
      assert.ok(s.ms >= 1000 * seconds && s.ms - interval(s) < 1000 * seconds);
    }
  });
}

const square = [up, left, down, right];
test('A four-cell loop remains legal but cannot win at any speed, even past 50 s', () => {
  for (const [number, , fish] of timed) for (let speed = 0; speed < 5; speed++) {
    const s = create({ mode: 'campaign', level: number - 1, speed, random: assert.fail });
    const c = s.cats[0], seen = new Set();
    for (let i = 0; i < 700; i++) {
      seen.add(c.body[0]);
      assert.ok(enqueue(c, square[i % 4]));
      tick(s);
    }
    assert.equal(seen.size, 4);
    assert.ok(s.ms > 50000);
    assert.equal(s.status, 'playing');
    assert.equal(c.eaten, 0);
    assert.deepEqual([...s.food], [[at(s, ...fish[0]), 0]]);
    assert.equal(fishPreview(s), at(s, ...fish[1]));
  }
});

test('Nachtschicht keeps its timer, all 250 first meals and the belt breaking the loop', () => {
  const make = (speed, i) => create({ mode: 'campaign', level: 23, speed, random: () => (i + 0.5) / 250 });
  assert.equal(objective(make(1, 0)), 'Überlebe noch 42 s');
  for (let speed = 0; speed < 5; speed++) {
    const starts = new Set();
    for (let i = 0; i < 250; i++) {
      const s = make(speed, i), c = s.cats[0];
      starts.add([...s.food.keys()][0]);
      for (let t = 0; t < 700 && s.status === 'playing' && !c.eaten; t++) {
        enqueue(c, square[t % 4]);
        tick(s);
      }
      assert.ok(c.eaten || s.status === 'lost');
    }
    assert.equal(starts.size, 250);
  }
});

test('Time first allows a late return, a fresh round starts from the original first meal', () => {
  const options = { mode: 'campaign', level: 3, random: assert.fail };
  const s = create(options);
  for (let i = 0; i < 29; i++) drive(s, 'U1 L1 D1 R1');
  assert.equal(objective(s), 'Zeit geschafft · Noch 2 Fischli');
  drive(s, 'R4 U3');
  assert.equal(objective(s), 'Zeit geschafft · Noch 1 Fischli');
  assert.deepEqual([...s.food], [[at(s, 5, 10), 0]]);
  const fresh = create(options);
  assert.equal(fresh.fishIndex, 0);
  assert.deepEqual([...fresh.food], [[at(s, 11, 5), 0]]);
  drive(s, 'L6 D5');
  assert.equal(s.status, 'won');
  assert.equal(s.ms, 23450);
  assert.equal(s.cats[0].score, 40);
  tick(s);
  assert.equal(s.ms, 23450);
  assert.equal(s.cats[0].score, 40);
});

test('Collision on the last timed tick beats a complete meal sequence', () => {
  const s = create({ mode: 'campaign', level: 3, random: rng(1) });
  drive(s, 'R4 U8 L11 D16 R16 U5 L5 U1 L11 U10 R16 D11');
  assert.equal(s.fishIndex, 2);
  assert.equal(s.status, 'playing');
  assert.ok(s.ms < 20000);
  assert.ok(enqueue(s.cats[0], right));
  tick(s);
  assert.ok(s.ms >= 20000);
  assert.equal(s.status, 'lost');
  assert.equal(s.cats[0].dead, 'wall');
});

test('The cue is passable, the meal waits for the interpolated tail to clear', () => {
  const s = create({ mode: 'campaign', level: 3, random: assert.fail });
  drive(s, 'R4 U3');
  const target = at(s, 5, 10);
  const c = put(s, [[4, 10], [3, 10], [2, 10], [1, 10]], right);
  s.ms = 8999;
  assert.equal(fishPreview(s), null);
  s.ms = 9000;
  assert.equal(fishPreview(s), target);
  s.ms = 10000 - 2 * interval(s);
  drive(s, 'R5', () => {
    assert.equal(c.eaten, 1);
    assert.equal(s.food.size, 0);
    assert.equal(fishPreview(s), target);
  });
  assert.ok(!c.body.includes(target) && c.motion.cells.includes(target));
  drive(s, 'D1');
  assert.deepEqual([...s.food], [[target, 0]]);
  assert.equal(fishPreview(s), null);
});

test('Blocked targets never get random substitutes and release on the first clear tick', () => {
  for (const obstacle of ['wall', 'gate', 'portal', 'patrol']) {
    const s = create({ mode: 'campaign', level: 3, random: assert.fail });
    drive(s, 'R4 U3');
    const id = at(s, 5, 10);
    s.ms = 10000 - interval(s);
    if (obstacle === 'wall') s.walls.add(id);
    if (obstacle === 'gate') s.gates.push({ pad: 0, cells: [id], state: 'open' });
    if (obstacle === 'portal') s.portals.push(id, 0);
    if (obstacle === 'patrol') s.movers.push({
      type: 'bot', x: 5, y: 10, dx: 1, dy: 0, range: 2, sign: 1, progress: 0, pos: id, from: id,
    });
    drive(s, 'U1');
    assert.equal(s.ms, 10000);
    assert.equal(s.food.size, 0);
    assert.equal(fishPreview(s), id);
    s.walls.delete(id);
    s.gates.length = s.portals.length = 0;
    if (obstacle === 'patrol') {
      drive(s, 'U1');
      assert.equal(s.movers.at(-1).from, id);
      assert.notEqual(s.movers.at(-1).pos, id);
      assert.equal(s.food.size, 0);
    }
    drive(s, 'U1');
    assert.deepEqual([...s.food], [[id, 0]]);
  }
});

test('Ice and belt keep the first valid buffered turn for the first free step', () => {
  const ice = create({ mode: 'campaign', level: 17 }), ted = ice.cats[0];
  drive(ice, 'R2 U2');
  assert.equal(ice.terrain.get(ted.body[0]), 'ice');
  assert.ok(enqueue(ted, right));
  tick(ice);
  assert.equal(ted.body[0], at(ice, 9, 5));
  assert.equal(ice.fishIndex, 1);
  assert.deepEqual(ted.turns, [right]);
  tick(ice);
  assert.equal(ted.body[0], at(ice, 10, 5));

  const belt = create({ mode: 'campaign', level: 23, random: () => 0 }), c = belt.cats[0];
  drive(belt, 'U1');
  assert.ok(enqueue(c, left));
  tick(belt);
  assert.equal(c.dir, right);
  assert.deepEqual(c.turns, []);
  for (const d of [down, left, up]) assert.ok(enqueue(c, d));
  for (let x = 9; x <= 13; x++) {
    tick(belt);
    assert.equal(c.body[0], at(belt, x, 7));
    assert.deepEqual(c.turns, [down, left, up]);
  }
  tick(belt);
  assert.equal(c.body[0], at(belt, 13, 8));
  assert.deepEqual(c.turns, [left, up]);
});

test('Each patrol exposes only the current step, including its stationary and reversing ticks', () => {
  const s = create({ mode: 'chaos', random: rng(1) });
  s.food = new Map([[0, 0], [1, 3], [2, 4], [3, 5]]);
  for (const m of s.movers) assert.equal(m.from, m.pos);
  for (let t = 1; t <= 75; t++) {
    const before = s.movers.map(m => m.pos);
    assert.ok(enqueue(s.cats[0], square[(t - 1) % 4]));
    tick(s);
    assert.equal(s.status, 'playing');
    for (const [i, m] of s.movers.entries()) {
      const period = m.type === 'bot' ? 3 : 2;
      const phase = Math.floor(t / period) % (2 * m.range);
      const distance = Math.min(phase, 2 * m.range - phase);
      assert.equal(m.from, before[i]);
      assert.equal(m.pos, at(s, m.x + distance * m.dx, m.y + distance * m.dy));
      assert.equal(m.from === m.pos, t % period !== 0);
      assert.equal(m.turning, t >= period && (distance === m.range || distance === 0));
    }
  }
  // After a full cycle plus one step, food blocks the robot's next cell.
  const robot = s.movers[0], before = robot.pos;
  s.food.set(before + 1, 0);
  drive(s, 'R1 U1 L1');
  assert.equal(robot.from, before);
  assert.equal(robot.pos, before);
  assert.ok(robot.turning);
  drive(s, 'D1 R1 U1');
  assert.equal(robot.from, before);
  assert.equal(robot.pos, before - 1);
});

test('Ted and the moving robot can target the same cell without moving Ted through it', () => {
  const s = create({ mode: 'campaign', level: 3 });
  const c = put(s, [[3, 9], [3, 10], [3, 11]], up);
  drive(s, 'U2');
  tick(s);
  assert.equal(c.dead, 'mover');
  assert.equal(c.body[0], at(s, 3, 7));
  assert.equal(s.movers[0].from, at(s, 2, 6));
  assert.equal(s.movers[0].pos, at(s, 3, 6));
});

for (const [level, seed, sequence, routeText] of require('./ted-snake-gate-routes.cjs')) {
  test('Level ' + level + ' · ' + sequence + ' with a long Ted and an occupied gate', () => {
    const s = create({ mode: 'campaign', level: level - 1, random: rng(seed) });
    const c = s.cats[0], original = new Set(s.walls);
    let pressed = '', passed = '', deferred = 0, closures = 0;
    assert.equal(s.gates.length, 2);
    for (const command of routeText.split(' ')) {
      const dir = 'RDLU'.indexOf(command[0]);
      for (let i = 0; i < Number(command.slice(1)); i++) {
        assert.equal(s.status, 'playing');
        const floor = s.terrain.get(c.body[0]);
        if (floor !== 'ice' && !(floor === 'belt' && c.dir !== left)) enqueue(c, dir);
        const points = c.score, before = s.gates.map(g => g.state);
        tick(s);
        assert.equal(c.dir, dir);
        assert.equal(c.dead, null);
        assert.ok(c.body.every(id => !s.walls.has(id)));
        for (const [index, gate] of s.gates.entries()) {
          assert.ok(!s.food.has(gate.pad) && gate.cells.every(id => !s.food.has(id)));
          assert.ok(gate.cells.every(id => original.has(id) && s.walls.has(id) === (gate.state === 'closed')));
          if (gate.pad === c.body[0]) {
            assert.ok(c.body.length >= 20);
            assert.equal(c.score - points, pressed.includes(gate.letter) ? 0 : 50);
            assert.equal(gate.state, 'open');
            assert.ok(!s.pads.has(gate.pad));
            pressed += gate.letter;
          }
          if (gate.cells.includes(c.body[0])) passed += gate.letter;
          if (gate.state === 'waiting' && c.body.some(id => gate.cells.includes(id))) deferred++;
          if (gate.state === 'closed' && before[index] === 'waiting') {
            assert.ok(!c.motion.cells.some(id => gate.cells.includes(id)));
            closures++;
          }
        }
      }
    }
    assert.equal(pressed, sequence);
    assert.ok(passed.includes('A') && passed.includes('B'));
    assert.ok(deferred > 0);
    assert.equal(closures, 2);
    assert.equal(s.pads.size, 0);
    assert.equal(s.status, 'won');
    assert.equal(c.body[0], s.exit);
    const fresh = create({ mode: 'campaign', level: level - 1 });
    assert.deepEqual(fresh.walls, original);
    assert.ok(fresh.gates.every(gate => gate.state === 'closed'));
  });
}

test('Reselecting a waiting passage cancels the closure without awarding more points', () => {
  const s = create({ mode: 'campaign', level: 19, random: rng(2) });
  const [a, b] = s.gates;
  for (const gate of s.gates) {
    for (const id of gate.cells) s.walls.delete(id);
    s.pads.delete(gate.pad);
  }
  a.state = 'waiting';
  b.state = 'open';
  const c = put(s, [[3,3], [4,3], [5,3], [5,4], [5,5], [5,6]], left);
  tick(s);
  assert.equal(c.body[0], a.pad);
  assert.equal(c.score, 0);
  assert.equal(a.state, 'open');
  assert.equal(b.state, 'closed');
  assert.ok(a.cells.every(id => !s.walls.has(id)));
  assert.equal(s.status, 'playing');
});

test('A shut passage blocks the head, even though the furniture has a shortcut', () => {
  const s = create({ mode: 'campaign', level: 19 });
  const c = put(s, [[5, 3], [5, 2], [5, 1]], down);
  tick(s);
  assert.equal(c.dead, 'block');
  assert.equal(s.status, 'lost');
});

const motion = require('../ted-snake/motion.js');
test('All five gaits keep a grounded toe fixed and lift it for its return stroke', () => {
  const strides = new Set();
  for (let speed = 0; speed < 5; speed++) {
    const state = create({ speed });
    const cat = state.cats[0];
    const v = {};
    tick(state);
    motion.advance(v, state, cat);
    const w = motion.walk(v, 0, state, cat);
    strides.add(w.length);
    const pose = (phase) => motion.foot({ ...w, front: phase }, false, -1);
    const a = pose(0.02),
      b = pose(0.19);
    assert.ok(a.planted && b.planted);
    assert.ok(Math.abs(b.d - a.d - 0.17 * w.length) < 1e-8);
    assert.equal(a.height, 0);
    assert.ok(pose((w.stance + 1) * 0.5).height > 0.07);
    assert.ok(Math.abs(pose(0.9999999).d - pose(0).d) < 1e-5);
  }
  assert.equal(strides.size, 5);
});

test('A growing cat walks at the front and holds the rump, with independent boost and freeze gaits', () => {
  const state = create({ speed: 1 });
  const cat = state.cats[0],
    v = {};
  state.food = new Map([[nextCell(state, cat.body[0], 0), 3]]);
  tick(state);
  motion.advance(v, state, cat);
  const start = motion.walk(v, 0, state, cat),
    end = motion.walk(v, 1, state, cat);
  assert.ok(end.front > start.front);
  assert.equal(end.rear, start.rear);
  assert.equal(end.index, 1);
  cat.rush = state.ms + 2000;
  motion.advance(v, state, cat);
  assert.equal(motion.walk(v, 0, state, cat).index, 4);
  cat.rush = 0;
  cat.slow = state.ms + 2000;
  motion.advance(v, state, cat);
  assert.equal(motion.walk(v, 0, state, cat).index, 0);
});

test('Tail takes the short turn across ±π and freezes on a paused clock', () => {
  const v = {};
  motion.tailAngles(v, 0, Math.PI - 0.03);
  const bent = motion.tailAngles(v, 0.08, -Math.PI + 0.03);
  assert.ok(bent.every((value) => Math.abs(value) > 3));
  const held = bent.slice();
  assert.deepEqual(motion.tailAngles(v, 0.08, -Math.PI + 0.03), held);
  assert.ok(Math.abs(bent[8] - bent[7]) > 0);
});

test('Menu alternates hunting, grooming and rest, and petting wakes Ted', () => {
  for (const seed of [0, 0.15, 0.6, 0.88]) {
    const list = [0, 7.4, 14.8].map((t) => motion.menuPose(t + 0.01, seed).action);
    assert.equal(list[0], 'hunt');
    assert.equal(new Set(list).size, 3);
    const rest = list.indexOf('nap') * 7.4,
      wash = list.indexOf('wash') * 7.4;
    assert.ok(motion.menuPose(rest + 1.45, seed).yawn > 0.99);
    assert.equal(motion.menuPose(rest + 4, seed).sleep, 1);
    assert.ok(motion.menuPose(rest + 4, seed, rest + 3.78).sleep < 0.01);
    assert.ok(motion.menuPose(wash + 0.88, seed).lick > 0.99);
    assert.ok(motion.menuPose(wash + 1.93, seed).wipe > 0.99);
  }
});

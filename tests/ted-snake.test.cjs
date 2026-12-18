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
    for (const f of [0, 0.2, 0.5, 0.6, 0.9, 1]) {
      const pieces = runs(w, c, f).map(smooth);
      assert.ok(Math.abs(measure(pieces) - 2) < 1e-6);
      if (f > 0.5) assert.equal(pieces.length, 2);
    }
  }
});
test('All four maze layouts place fish on a free cell', () => {
  mazes.forEach((_, maze) => {
    const s = create({ mode: 'wrap', maze });
    for (const cell of s.food.keys()) assert.ok(!s.walls.has(cell) && !s.cats[0].body.includes(cell));
  });
});
test('Last free cell wins without respawn, including the 1 km board', () => {
  for (const size of [17, 33]) {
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
  const pieces = runs(s, c, 1);
  assert.equal(pieces.length, 2);
  assert.ok(measure(pieces) <= 2.01);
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
function playLevel(level, seed) {
  const s = create({ mode: 'campaign', level, random: rng(seed) }),
    c = s.cats[0],
    random = rng(seed + 122);
  while (s.status === 'playing' && s.ticks < 550) {
    const ground = s.terrain.get(c.body[0]);
    if (ground !== 'ice' && !(ground === 'belt' && c.dir !== left)) {
      let d = route(s, random);
      if (s.mission.goal === 'time') {
        const safe = [c.dir, (c.dir + 1) % 4, (c.dir + 3) % 4].filter((dir) => {
          const next = nextCell(s, c.body[0], dir);
          return (
            next >= 0 && !s.walls.has(next) && !c.body.includes(next) && !s.movers.some((m) => m.pos === next)
          );
        });
        d = safe.length ? safe[Math.floor(random() ** 2 * safe.length)] : c.dir;
      }
      enqueue(c, d);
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

'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  Game,
  jump,
  gravity,
  stride,
  powers,
  center,
  dx,
  hash,
  reachable,
  zone,
} = require('../tedoodle-jump/model.js');
const { read, key, week, dateKey } = require('../tedoodle-jump/progress.js');

test('Ted jumps through cushions on the way up and lands only on descent', () => {
  const g = new Game();
  g.step(0.375);
  assert.ok(Math.abs(g.y - 144) < 1e-6 && Math.abs(g.vy) < 1e-6);
  assert.equal(g.landings, 0);
  g.step(0.275);
  assert.equal(g.landings, 1);
  assert.equal(g.y, g.pads[1].y);
  assert.equal(g.vy, jump);
  assert.equal(g.hearts, 1);
  assert.ok(g.freeze > 0);
  g.step(0.1);
  assert.ok(g.y > g.pads[1].y);
});

test('fixed simulation ticks give identical inputs the same outcome at 30, 60 and 120 Hz', () => {
  function replay(fps) {
    const g = new Game(hash('napf-2026-12-16'));
    for (let part = 0; part < 32; part++) {
      const axis = [0, 0, 0.6, 0, -0.4, 0, 0, 0.25][part % 8];
      if (part === 4) g.meow();
      if (part === 6) g.activate('prop');
      for (let i = 0; i < fps / 5; i++) g.step(1 / fps, axis);
    }
    // Compare the complete replay, including an early fall if this route ends.
    assert.ok(g.ticks >= 480);
    assert.ok(g.gone || g.ticks === 32 * (120 / 5));
    return [g.gone, g.ticks, g.x, g.y, g.top, g.vx, g.vy, g.fish, g.camera, g.rng, g.drain()];
  }
  assert.deepEqual(replay(30), replay(60));
  assert.deepEqual(replay(60), replay(120));
});
test('world edges join for movement, collisions and collecting a fish', () => {
  const g = new Game();
  g.x = 399;
  g.vx = 300;
  g.step(1 / 120, 1);
  assert.equal(g.wraps, 2);
  g.vx = -300;
  g.step(1 / 120, -1);
  assert.equal(g.wraps, 3);
  const p = g.pads[1];
  p.x = 3;
  g.y = p.y + 1;
  g.vy = -510;
  g.vx = 0;
  g.fishes = [{ pad: p, y: p.y + 22, offset: 0, value: 1 }];
  g.step(1 / 120);
  assert.equal(g.hearts, 1);
  assert.equal(g.fish, 1);
  assert.equal(g.y, p.y);
  g.bounce(p);
  g.collect();
  assert.equal(g.hearts, 1);
  assert.equal(g.fish, 1);
});

test('three fresh centres make one safety net, and game over is terminal', () => {
  const g = new Game();
  for (const p of g.pads.slice(1, 4)) {
    g.x = center(p, g.time);
    g.bounce(p);
  }
  assert.equal(g.hearts, 3);
  assert.equal(g.bestCombo, 3);
  function miss() {
    g.freeze = 0;
    g.vy = -490;
    g.y = g.camera + 49;
    g.step(1 / 120);
  }
  miss();
  assert.equal(g.rescues, 1);
  assert.ok(g.net && g.vy > 0 && !g.hearts);
  miss();
  g.step(0.5);
  assert.ok(g.gone);
  const t = g.time;
  g.step(1);
  assert.equal(g.time, t);
  assert.equal(g.meow(), false);
  assert.equal(g.drain().filter((e) => e.type === 'over').length, 1);
});

test('a spring fires once, breakable boxes disappear, and a vent adds lift', () => {
  const g = new Game();
  const p = g.pads[8];
  assert.equal(p.power, 'spring');
  g.bounce(p);
  assert.ok(Math.abs(g.vy ** 2 / (2 * gravity) - 144 * 2.2) < 0.0001);
  g.bounce(p);
  assert.equal(g.vy, jump);
  assert.equal(g.picked, 1);
  for (const kind of ['box', 'foam']) {
    const b = g.pad(-50, 100, 500, 120, kind, 0);
    g.bounce(b);
    assert.ok(b.vanish);
  }
  g.bounce(g.pad(-51, 100, 630, 110, 'vent', 0));
  assert.ok(g.vy > jump);
});

test('powered flight yields a safe descent, queues a second flight and keeps passive items', () => {
  const g = new Game();
  for (const k of ['bubble', 'magnet', 'prop', 'can']) g.activate(k);
  assert.equal(g.queue, 'can');
  assert.equal(g.effects.can, 0);
  g.step(3);
  assert.equal(g.effects.prop, 0);
  assert.ok(g.transit > 0 && g.effects.bubble > 0);
  assert.ok((2 * g.vy) / gravity >= 0.47, 'time to line up a propeller landing');
  assert.ok(g.effects.magnet > 0 && g.height >= 13);
  g.bounce(g.pads.filter((p) => p.y < g.y && !p.power).at(-1));
  assert.equal(g.flight, 'can');
  assert.equal(g.queue, '');
  g.step(1.6);
  assert.ok(g.transit > 0 && g.effects.can === 0);
  assert.ok((2 * g.vy) / gravity >= 0.47, 'time to line up a can landing');
  g.activate('umbrella');
  for (let i = 0; i < 3; i++) {
    assert.equal(g.effects.umbrella, 3 - i);
    g.bounce(g.pads[i]);
  }
  assert.equal(g.effects.umbrella, 0);
  g.fishes = [{ pad: { ...g.pads[0], amp: 0, x: g.x + 110 }, offset: 0, y: g.y + 22, value: 1 }];
  const before = g.fish;
  for (let i = 0; i < 35; i++) g.collect();
  assert.equal(g.fish, before + 1);
});

test('a meow crosses the seam, startles birds, stops planes and has a cooldown', () => {
  const g = new Game();
  g.x = 397;
  g.foes = ['bird', 'plane'].map((kind) => ({
    kind,
    x: 3,
    y: 25,
    age: 0,
    phase: 0,
    pad: g.pads[0],
    side: 1,
  }));
  assert.ok(g.meow());
  assert.equal(g.meow(), false);
  assert.equal(g.stuns, 2);
  assert.ok(g.foes[0].gone);
  assert.equal(g.foes[1].stop, 2);
  g.x = 200;
  g.step(1.2);
  g.x = 397;
  assert.ok(g.meow());
  assert.ok(g.foes[1].stop > 0);
});

test('bubbles absorb a side impact once and a diving cat can bounce off a plane', () => {
  const g = new Game();
  const o = { kind: 'plane', x: 200, y: 20, side: 1, phase: 0, age: 2, pad: { x: 43 }, stop: 0 };
  g.foes = [o];
  g.activate('bubble');
  g.updateFoes();
  assert.equal(g.effects.bubble, 0);
  assert.equal(g.knock, 0);
  g.hit = 0;
  g.updateFoes();
  assert.ok(g.knock > 0);
  g.hit = 0;
  g.y = 22;
  g.vy = -260;
  g.updateFoes();
  assert.equal(g.vy, jump);
  assert.equal(o.stop, 1);
});

test('daily courses are deterministic and all six rooms recur after the first picnic', () => {
  const seed = hash('napf-' + dateKey(new Date(2026, 11, 16, 23, 59)));
  assert.deepEqual(new Game(seed).pads, new Game(seed).pads);
  assert.notDeepEqual(new Game(seed).pads, new Game(hash('napf-2026-12-17')).pads);
  assert.deepEqual(
    [0, 40, 100, 180, 300, 450].map((m) => zone(m * 100, seed)),
    [0, 1, 2, 3, 4, 5],
  );
  const rooms = Array.from({ length: 6 }, (_, i) => zone(50000 + i * 10000, seed));
  assert.notEqual(rooms[0], 5);
  assert.equal(new Set(rooms).size, 6);
});

test('1,000 courses have a reachable main route, distinct two-way branches and all six items', () => {
  for (let seed = 0; seed < 1000; seed++) {
    const g = new Game(seed);
    for (let j = 0; j < 140; j++) g.make();
    const route = g.pads.filter((p) => !p.bonus);
    for (const p of route.slice(1)) {
      const prev = route[p.id - 1];
      assert.ok(reachable(prev, p) && p.y - prev.y <= 110);
      if (prev.power) {
        assert.ok(
          p.y - route[p.id - 2].y > 144,
          `platform above ${prev.power} blocks pickup on seed ${seed}`,
        );
      }
    }
    assert.deepEqual(new Set(route.filter((p) => p.power).map((p) => p.power)), new Set(powers));
    for (const b of g.pads.filter((p) => p.bonus)) {
      const i = -b.id,
        main = route[i];
      assert.ok(reachable(route[i - 1], b) && reachable(b, route[i + 1]));
      assert.ok(Math.abs(dx(b.x, main.x)) >= (b.w + main.w) / 2 + b.amp + main.amp + 14);
    }
  }
});

// Steer using only visible geometry, 30 input samples per second. A second route
// can stay on the closest step when the first controller tries to skip a step.
function climb(seed, help, closest = false) {
  const g = new Game(seed);
  if (!help) g.activate = () => {};
  const found = new Set(),
    rooms = new Set([0]),
    hazards = new Set();
  for (let i = 0; i < 1800 * 30 && !g.gone; i++) {
    const apex = g.y + Math.max(0, g.vy) ** 2 / (2 * gravity);
    const candidates = g.pads.filter((p) => !p.bonus && !p.vanish && p.y <= apex + 0.001);
    const target =
      candidates.find((p) => p.y > g.from + 0.01 && ((closest && g.force === jump) || p.y >= g.y - 6)) ||
      candidates.at(-1);
    let delta = target ? dx(center(target, g.time + 0.12), g.x) : 0;
    if (g.effects.prop || g.effects.can) delta = dx(center(candidates.at(-1), g.time), g.x);
    if (!help) g.hearts = 0;
    g.step(1 / 30, Math.max(-1, Math.min(1, delta / 32)));
    for (const e of g.drain()) {
      if (e.type === 'stage') rooms.add(e.stage);
      if (e.type === 'foe') hazards.add(e.kind);
      if (e.type === 'power') found.add(e.kind);
    }
  }
  return { g, rooms, hazards, found };
}
test('30-minute climbs with and without power-ups, no meowing required', () => {
  // Set TEDOODLE_STRESS=1 to repeat both runs for all 1,000 courses.
  const seeds = process.env.TEDOODLE_STRESS ? Array.from({ length: 1000 }, (_, i) => i) : [0, 53, 649];
  for (const seed of seeds)
    for (const help of [false, true]) {
      let result = climb(seed, help);
      if (result.g.gone) result = climb(seed, help, true);
      const { g, found, hazards, rooms } = result;
      assert.equal(g.time, 1800, `seed ${seed}, help ${help}`);
      assert.ok(g.height > 2000 && !g.gone && g.pads.length < 70);
      assert.equal(g.stuns, 0);
      assert.equal(rooms.size, 6);
      assert.equal(found.size, help ? 6 : 0);
      assert.equal(hazards.size, 2);
      if (!help) assert.equal(g.rescues, 0);
    }
});

function memory() {
  const map = new Map();
  return { map, getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
}
test('daily and endless scores, weekly bonuses and badges settle once per run', () => {
  const device = memory(),
    save = read(device),
    day = new Date(2026, 11, 20, 23, 59);
  const next = new Date(2026, 11, 21, 0, 1);
  const first = new Game();
  Object.assign(first, { top: 50100, used: 63, fish: 100, landings: 200, picked: 12, rescues: 3 });
  const r = save.finish(first, 'daily', day),
    bank = save.s.bank;
  assert.equal(save.finish(first, 'daily', day), null);
  assert.equal(save.s.bank, bank);
  assert.equal(bank, 100 + r.reward);
  assert.equal(save.s.day, '2026-12-20');
  assert.equal(save.s.daily, 501);
  assert.equal(save.s.best, 0);
  assert.equal(save.s.week, week(day).id);
  assert.notEqual(week(day).id, week(next).id);
  const second = new Game();
  second.top = 700;
  save.finish(second, 'endless', day);
  assert.equal(save.s.daily, 501);
  assert.equal(save.s.best, 7);
  save.finish(new Game(), 'daily', next);
  const back = read(device).s;
  assert.equal(back.runs, 3);
  assert.equal(back.daily, 0);
  assert.equal(back.best, 7);
  assert.deepEqual(back.progress, [0, 0, 0]);
  assert.equal(back.week, week(next).id);
  assert.ok(back.badges.includes(9) && back.badges.includes(11));
});
test('the wardrobe charges once, persists purchases and rejects invalid selections', () => {
  const device = memory(),
    save = read(device);
  assert.equal(save.buy(1), false);
  assert.equal(save.buy(-1), false);
  assert.equal(save.buy(12), false);
  save.s.bank = 205;
  for (const id of [1, 6, 11, 0, 1]) assert.ok(save.buy(id));
  const back = read(device).s;
  assert.deepEqual(back.wear, [1, 2, 3]);
  assert.equal(back.bank, 0);
});
test('malformed saves are backed up, inaccessible storage supports session play', () => {
  const device = memory();
  device.setItem(key, '{');
  const save = read(device, true);
  assert.equal(save.s.motion, false);
  assert.equal(device.map.size, 2);
  assert.equal(save.s.best, 0);
  const blocked = read(undefined);
  assert.equal(blocked.writable, false);
  const g = new Game();
  g.fish = 9;
  blocked.finish(g, 'endless', new Date(2026, 11, 14));
  assert.equal(blocked.s.bank, 9);
  assert.equal(blocked.persist(), false);
  const full = read({
    getItem: () => null,
    setItem() {
      throw Error('quota');
    },
  });
  assert.equal(full.persist(), false);
  assert.equal(full.writable, false);
});

test('every platform and backdrop can be painted, including both kinds of moving platform', () => {
  const fs = require('node:fs'),
    vm = require('node:vm');
  const context = new Proxy(
    {
      createLinearGradient() {
        return { addColorStop() {} };
      },
    },
    {
      get(target, prop) {
        return target[prop] ?? (() => {});
      },
    },
  );
  const canvas = { clientWidth: 400, getContext: () => context };
  const sandbox = {
    window: {},
    document: { createElement: () => canvas },
    Image: class {},
    devicePixelRatio: 1,
    JumpGame: require('../tedoodle-jump/model.js'),
    JumpProgress: require('../tedoodle-jump/progress.js'),
  };
  vm.runInNewContext(fs.readFileSync(require.resolve('../tedoodle-jump/art.js'), 'utf8'), sandbox);
  const paint = new sandbox.window.JumpArt.Painter(canvas);
  const g = new Game(92);
  const seen = new Set();
  for (let n = 0; n < 915; n++) g.make();
  const rows = g.pads.slice();
  for (const pad of rows) {
    const k = pad.zone + '-' + pad.kind + '-' + (pad.power || '');
    if (seen.has(k)) continue;
    seen.add(k);
    g.y = g.top = pad.y;
    g.camera = pad.y - 322;
    g.stage = pad.zone;
    g.time += 1.33;
    paint.render(g, 1 / 60, { motion: true, wear: [0, 3, 1] });
  }
  assert.ok(seen.has('1-plant-') && seen.has('2-basket-'));
  assert.equal(new Set(rows.map((p) => p.zone)).size, 6);
});

test('an aimed note reaches a distant fish and a bird beyond the local meow wave just once', () => {
  const g = new Game(101);
  const fish = { pad: { ...g.pads[0], x: 260 }, y: 205, offset: 0, value: 1 };
  const bird = { kind: 'bird', x: 300, y: 325, pad: g.pads[0], age: 0, stop: 0, phase: 0, side: 1 };
  g.fishes = [fish];
  g.foes = [bird];
  assert.ok(g.meow(300, 325));
  assert.equal(g.stuns, 0);
  assert.equal(g.meow(80, 400), false);
  g.step(0.22);
  assert.equal(g.fish, 1);
  assert.ok(fish.taken);
  g.step(0.13);
  assert.equal(g.stuns, 1);
  assert.ok(bird.gone);
  assert.equal(g.note, null);
  g.step(0.25);
  assert.equal(g.fish, 1);
});
test('the note travels vertically by default and expires above the viewport', () => {
  const g = new Game();
  g.meow();
  g.step(0.08, 1);
  assert.equal(g.note.x, 200);
  assert.ok(g.x > g.note.x);
  g.step(0.8);
  assert.equal(g.note, null);
});
test('Ted reverses in the air and releases the landing after exactly three simulation ticks', () => {
  const g = new Game();
  g.step(0.1, 1);
  assert.equal(g.vx, stride);
  g.step(0.1, -1);
  assert.ok(g.vx < 0);
  const p = g.pads[1];
  g.bounce(p);
  g.step(3 / 120);
  assert.equal(g.freeze, 0);
  assert.equal(g.y, p.y);
  g.step(1 / 120);
  assert.ok(g.y > p.y);
});

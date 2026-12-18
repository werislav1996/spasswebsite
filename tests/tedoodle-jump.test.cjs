'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  Game,
  enemies,
  makeFoe,
  clearLane,
  foePosition,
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
  assert.equal(g.netCharge, 1);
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
  assert.equal(g.netCharge, 1);
  assert.equal(g.fish, 1);
  assert.equal(g.y, p.y);
  g.bounce(p);
  g.collect();
  assert.equal(g.netCharge, 1);
  assert.equal(g.fish, 1);
});

test('three fresh centres make one safety net, and game over is terminal', () => {
  const g = new Game();
  for (const p of g.pads.slice(1, 4)) {
    g.x = center(p, g.time);
    g.bounce(p);
  }
  assert.equal(g.netCharge, 3);
  assert.equal(g.bestCombo, 3);
  function miss() {
    g.freeze = 0;
    g.vy = -490;
    g.y = g.camera + 49;
    g.step(1 / 120);
  }
  miss();
  assert.equal(g.rescues, 1);
  assert.ok(g.net && g.vy > 0 && !g.netCharge);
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
  g.foes = ['bird', 'plane'].map((kind) => makeFoe(kind, 3 - enemies[kind].span, 25));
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
  const o = makeFoe('plane', 161, 20);
  o.phase = 'active';
  g.foes = [o];
  g.activate('bubble');
  g.updateFoes();
  assert.equal(g.effects.bubble, 0);
  assert.equal(g.knock, 0);
  g.hit = 0;
  g.updateFoes();
  assert.ok(g.knock > 0);
  g.hit = 0;
  g.y = 26;
  g.vy = -260;
  g.updateFoes(28);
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
    const bonus = new Map(g.pads.filter((p) => p.bonus).map((p) => [-p.id, p]));
    assert.ok(bonus.size >= 3 && bonus.size % 3 === 0);
    for (const entry of route.filter((p) => p.leg === 1)) {
      const start = entry.id;
      let previous = route[start - 1];
      for (let i = 0; i < 3; i++) {
        const star = bonus.get(start + i);
        const heart = route[start + i];
        assert.equal(star.fork, start);
        assert.equal(star.leg, i + 1);
        assert.equal(heart.leg, star.leg);
        assert.equal(star.y, heart.y);
        assert.equal(star.next, i < 2 ? -start - i - 1 : start + 3);
        assert.ok(reachable(previous, star), 'star jump on seed ' + seed);
        assert.ok(!heart.wind && !heart.power);
        previous = star;
      }
      const joined = route[start + 3];
      assert.equal(joined.join, start);
      assert.ok(reachable(previous, joined));
      if (route[start + 4]) {
        const maxRise = previous.kind === 'vent' ? 144 * 1.04 ** 2 : 144;
        assert.ok(route[start + 4].y - previous.y > maxRise, 'no pad intercepts the return');
      }
    }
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

// The route log records physical landings from the sofa, including seam crossings.
// No edits to the simulation, jump height, pickups or positions.
function forkLog(seed, lanes) {
  const g = new Game(seed);
  const log = [];
  let count = 0;
  for (let frame = 0; frame < 900 && !g.gone && g.highestPad < 19; frame++) {
    const apex = g.from + g.force ** 2 / (2 * gravity);
    const target = g.pads.filter((p) => p.y > g.from && p.y <= apex + 0.001 &&
      (p.fork ? p.bonus === (lanes[p.leg - 1] === 's') : !p.bonus)).at(-1);
    const delta = dx(center(target, g.time + 0.1), g.x);
    g.step(1 / 30, Math.abs(delta) < 10 ? 0 : Math.sign(delta));
    if (count === g.landings) continue;
    count = g.landings;
    const p = g.pads.find((q) => q.y === g.from && q.used);
    if (p.fork || p.join) log.push([p.id, p.x, p.y]);
  }
  assert.ok(!g.gone && !g.trail && !g.rescues && g.highestPad === 19, 'return, seed ' + seed);
  assert.equal(g.trailsFinished, Number(lanes === 'sss'));
  const rewards = g.drain().filter((e) => e.type === 'trail');
  assert.equal(rewards.length, g.trailsFinished);
  if (rewards.length) {
    const fish = g.fish;
    g.bounce(g.pads.find((p) => p.join === 16));
    assert.equal(g.fish, fish, 'return cannot pay twice');
    assert.equal(rewards[0].amount, 3);
  }
  return log;
}

test('1,000 starts land on both continuations and the common heart, even across a screen edge', (t) => {
  const opening = new Set();
  for (let seed = 0; seed < 1000; seed++) {
    if (seed < 50) opening.add(new Game(seed).pads.slice(1, 8).map((p) => p.x).join(','));
    const hearts = forkLog(seed, 'hhh');
    const stars = forkLog(seed, 'sss');
    assert.deepEqual(hearts.map((row) => row[0]), [16, 17, 18, 19]);
    assert.deepEqual(stars.map((row) => row[0]), [-16, -17, -18, 19]);
    assert.deepEqual(stars[3], hearts[3]);
    if (seed === 0) {
      t.diagnostic('Seed 0 · [ID, X, Y] · Herzweg ' + JSON.stringify(hearts));
      t.diagnostic('Seed 0 · [ID, X, Y] · Sternweg ' + JSON.stringify(stars));
    }
  }
  assert.equal(opening.size, 50);
});

test('A player can change lanes at each step without receiving a full trail reward', () => {
  for (const lanes of ['shh', 'hss', 'ssh', 'hhs', 'shs', 'hsh']) {
    for (let seed = 0; seed < 12; seed++) {
      const log = forkLog(seed, lanes);
      assert.deepEqual(log.slice(0, 3).map(([id]) => id < 0 ? 's' : 'h').join(''), lanes);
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
    if (!help) g.netCharge = 0;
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
      assert.deepEqual([...hazards].sort(), Object.keys(enemies).sort());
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
    Path2D: class {},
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
  // Sample each actual pose. A passive foe outside the viewport doesn't exercise its warning or exit.
  for (const kind of Object.keys(enemies)) {
    const o = makeFoe(kind, 4, g.camera + 450);
    g.foes = [o];
    o.phase = 'warn';
    o.age = 0.77;
    for (const motion of [true, false]) paint.render(g, 1 / 60, { motion, wear: [0, 0, 0] });
    o.phase = 'active';
    o.time = 0.7;
    Object.assign(o, foePosition(o, o.time));
    paint.render(g, 1 / 60, { motion: true, wear: [0, 0, 0] });
    g.shoo(o);
    paint.render(g, 1 / 60, { motion: true, wear: [0, 0, 0] });
    sandbox.window.JumpArt.enemyIcon(canvas, kind, 0.5);
  }
  assert.ok(seen.has('1-plant-') && seen.has('2-basket-'));
  assert.equal(new Set(rows.map((p) => p.zone)).size, 6);
});

test('an aimed note reaches a distant fish and a bird beyond the local meow wave just once', () => {
  const g = new Game(101);
  const fish = { pad: { ...g.pads[0], x: 260 }, y: 205, offset: 0, value: 1 };
  const bird = makeFoe('bird', 262, 301);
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

function encounter(kind, x = 200, y = 190) {
  const g = new Game(98);
  g.foes = [makeFoe(kind, x, y)];
  g.y = 56;
  g.x = x;
  g.drain();
  return [g, g.foes[0]];
}
function advanceFoe(g, n) {
  for (let i = 0; i < n; i++) g.updateFoes();
}

test('each enemy warns once before moving, respects protection and leaves the home route clear', () => {
  for (const kind of Object.keys(enemies)) {
    const [g, o] = encounter(kind);
    g.x = o.x;
    g.y = o.y - 19;
    g.metSock = true;
    advanceFoe(g, Math.round(enemies[kind].warn * 120) - 1);
    assert.equal(g.hit, 0, kind);
    assert.equal(o.phase, 'warn');
    g.updateFoes();
    assert.equal(o.phase, 'active');
    assert.equal(g.drain().filter((e) => e.type === 'foe').length, 1);
    assert.equal(g.hit, 1.5, kind);
    assert.equal(g.lives, 2, kind);
    assert.equal(g.knock, 0.18);
    for (const effect of ['can', 'prop', 'bubble', 'transit']) {
      const [guard, f] = encounter(kind);
      guard.x = f.x;
      guard.y = f.y - 19;
      f.phase = 'active';
      if (effect === 'transit') guard.transit = 0.72;
      else guard.activate(effect);
      guard.updateFoes();
      assert.equal(guard.knock, 0);
      assert.equal(guard.lives, 3, kind);
      if (effect === 'bubble') {
        assert.equal(guard.effects.bubble, 0);
        assert.equal(guard.hit, 1.5);
        guard.updateFoes();
        assert.equal(guard.knock, 0);
      }
    }
  }
});

test('a single meow counters each guest once, including across the screen seam', () => {
  for (const kind of Object.keys(enemies)) {
    const [g, o] = encounter(kind, 2, 193);
    g.x = 399;
    g.y = 22;
    assert.ok(g.meow(2, 193));
    g.step(0.21);
    assert.equal(g.stuns, 1);
    assert.equal(g.drain().filter((e) => e.type === 'shoo').length, 1);
    if (['plane', 'cream'].includes(kind)) {
      assert.ok(o.stop > 1.7);
      g.shoo(o);
      assert.ok(o.stop < 1.99);
    } else assert.ok(o.gone);
  }
});

test('stopped wings and milk foam only bounce falling paws crossing the top', () => {
  for (const kind of ['plane', 'cream']) {
    const [g, o] = encounter(kind);
    g.shoo(o);
    const top = o.y + (kind === 'plane' ? 7 : 6);
    g.x = o.x;
    g.y = top + 2;
    g.vy = 100;
    g.updateFoes(top - 1);
    assert.equal(g.vy, 100);
    g.y = top - 7;
    g.vy = -100;
    g.updateFoes(top - 2);
    assert.equal(g.vy, -100);
    g.y = top - 1;
    g.updateFoes(top + 1);
    assert.equal(g.vy, jump);
    assert.equal(g.netCharge, 0);
    assert.equal(g.landings, 0);
    assert.equal(g.drain().filter((e) => e.type === 'stomp').length, 1);
    if (kind === 'cream') assert.ok(o.gone);
    else {
      g.y = 0;
      advanceFoe(g, 237);
      assert.equal(o.phase, 'active');
      assert.equal(o.stop, 0);
    }
    const [other, stopped] = encounter(kind);
    other.shoo(stopped);
    advanceFoe(other, 240);
    assert.equal(stopped.stop, 0);
    assert.equal(stopped.gone, kind === 'cream');
  }
});

test('first sock tickles and Saugbert makes one pass', () => {
  const [g, sock] = encounter('sock');
  g.y = sock.y - 19;
  advanceFoe(g, 150);
  assert.ok(sock.practice);
  assert.ok(sock.gone);
  assert.equal(g.knock, 0);
  assert.ok(g.drain().some((e) => e.type === 'tickle'));
  const [vacuum, v] = encounter('vacuum');
  advanceFoe(vacuum, 180 + 310);
  assert.ok(v.gone);
  assert.equal(v.reason, 'away');
});

test('Sardini competes only for the extra fish and can never pay twice', () => {
  for (const mode of ['miss', 'magnet', 'meow']) {
    const g = new Game(1);
    while (g.last.y < 51000) g.make();
    const o = g.foes.find((o) => o.kind === 'sardine');
    assert.ok(o && o.loot);
    g.foes = [o];
    g.fishes = [o.loot];
    g.fish = 11;
    g.x = o.homeX;
    g.y = o.homeY - 168;
    g.top = g.y;
    if (mode === 'meow') g.meow();
    if (mode === 'magnet') g.activate('magnet');
    for (let i = 0; i < 386; i++) {
      g.collect();
      g.updateFoes();
    }
    assert.equal(g.fish, mode === 'miss' ? 11 : 12);
    assert.equal(g.drain().filter((e) => e.type === 'fish').length, mode === 'miss' ? 0 : 1);
    assert.equal(o.loot.taken, true);
    assert.ok(o.gone);
  }
});

test('1,000 seeds preserve the previous platform and item sequences, including the first remix', () => {
  const seen = new Set();
  for (let seed = 0; seed < 1000; seed++) {
    const g = new Game(seed),
      classic = new Game(seed, 0, true);
    while (g.last.y < 63500) {
      g.make();
      classic.make();
    }
    assert.equal(g.rng, classic.rng);
    assert.equal(g.pads.length, classic.pads.length);
    for (const [i, p] of g.pads.entries()) {
      const before = classic.pads[i];
      assert.equal(p.x, before.x);
      assert.equal(p.y, before.y);
      assert.equal(p.power, before.power);
    }
    const blocks = new Set();
    for (const o of g.foes) {
      seen.add(o.kind);
      const p = o.homeY - 44;
      assert.ok(p >= 100 * enemies[o.kind].from);
      const nearby = g.pads.filter((q) => Math.abs(q.y - p) < 250);
      assert.ok(clearLane(o.kind, o.homeX, o.homeY, nearby), 'seed ' + seed + ' ' + o.kind);
      if (o.kind === 'vacuum') {
        const block = Math.floor(p / 10000);
        assert.ok(!blocks.has(block));
        blocks.add(block);
      }
      for (let t = 0; t < 2.56; t += 0.16) {
        const pos = foePosition(o, t),
          spec = enemies[o.kind];
        assert.ok(Math.abs(dx(pos.x, o.homeX)) <= spec.span + 1e-7);
        assert.ok(pos.y >= o.homeY && pos.y <= o.homeY + spec.rise + 1e-7);
      }
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(enemies).sort());
});

test('the six attack timelines and voice counters replay identically at three frame rates', () => {
  function replay(fps) {
    return Object.keys(enemies).map((kind) => {
      const [g, o] = encounter(kind, 375, 174);
      g.x = 200;
      g.y = 0;
      g.pads = [g.pads[0]];
      g.fishes = [];
      for (let i = 0; i < fps * 4; i++) {
        if (i === 2 * fps) g.meow(370, 190);
        g.step(1 / fps);
      }
      assert.equal(g.gone, false);
      assert.ok(o.gone || o.phase === 'active' || o.phase === 'stopped');
      return [o.phase, o.x, o.y, g.stuns, g.drain()];
    });
  }
  assert.deepEqual(replay(30), replay(60));
  assert.deepEqual(replay(60), replay(120));
});

test('each warning and reaction has a distinct sound on the effects bus and honours mute', () => {
  const fs = require('node:fs'),
    vm = require('node:vm');
  const calls = [];
  const sandbox = {
    window: {},
    TedAudio: class {
      _tone(...args) {
        calls.push(['tone', ...args.slice(0, 6)]);
      }
      _note(...args) {
        calls.push(['note', ...args.slice(0, 4)]);
      }
      _air(...args) {
        calls.push(['air', ...args.slice(0, 4)]);
      }
    },
  };
  vm.runInNewContext(fs.readFileSync(require.resolve('../tedoodle-jump/sound.js'), 'utf8'), sandbox);
  const audio = new sandbox.window.JumpSound();
  audio.sfx = {};
  audio.ctx = {
    currentTime: 1,
    createGain() {
      return {
        connect(to) {
          assert.equal(to, audio.sfx);
        },
        gain: { setTargetAtTime() {} },
      };
    },
  };
  for (const type of ['foe', 'approach', 'shoo']) {
    const tracks = new Set();
    for (const kind of Object.keys(enemies)) {
      calls.length = 0;
      audio.effects = false;
      audio.event({ type, kind });
      assert.equal(calls.length, 0);
      audio.effects = true;
      audio.paused = true;
      audio.event({ type, kind });
      assert.equal(calls.length, 0);
      audio.paused = false;
      audio.event({ type, kind });
      assert.ok(calls.length);
      tracks.add(JSON.stringify(calls));
    }
    assert.equal(tracks.size, 6);
  }
});

test('overlapping hits take one life per 1.5 seconds and a full net cannot cancel defeat', () => {
  const [g, o] = encounter('cream');
  g.netCharge = 3;
  g.foes.push({ ...o });
  for (const f of g.foes) f.phase = 'active';
  g.y = o.y - 19;
  assert.equal(g.lives, 3);
  g.updateFoes();
  assert.equal(g.lives, 2);
  for (let i = 0; i < 179; i++) g.timers();
  g.updateFoes();
  assert.equal(g.lives, 2);
  g.timers();
  g.updateFoes();
  assert.equal(g.lives, 1);
  for (let i = 0; i < 180; i++) g.timers();
  g.vy = -100;
  g.camera = g.y - 40;
  g.step(1 / 120);
  assert.equal(g.lives, 0);
  assert.equal(g.defeatedBy, 'cream');
  assert.ok(g.gone);
  assert.equal(g.rescues, 0);
  assert.equal(g.netCharge, 3);
  assert.deepEqual(g.drain().map((e) => e.type), ['hit', 'hit', 'hit', 'over']);
  g.step(2);
  assert.deepEqual(g.drain(), []);
});

test('five fresh centres heal independently of the net without banking at full lives', () => {
  const g = new Game();
  const land = (p, offset = 0) => {
    g.x = center(p, g.time) + offset;
    g.bounce(p);
  };
  const pad = () => ({ ...g.pads[1], used: false, power: null });
  land(pad());
  assert.equal(g.healing, 0);
  g.lives = 2;
  const first = pad();
  land(first);
  land(first);
  land({ ...pad(), bonus: true });
  land(pad(), first.w / 3);
  assert.equal(g.healing, 1);
  for (let i = 0; i < 3; i++) land(pad());
  assert.equal(g.lives, 2);
  assert.equal(g.netCharge, 3);
  land(pad());
  assert.equal(g.lives, 3);
  assert.equal(g.healing, 0);
  assert.equal(g.netCharge, 3);
  assert.equal(g.drain().filter((e) => e.type === 'heal').length, 1);
});

test('targeted attacks respect wrapped coordinates, warnings and the safe corridor', () => {
  const [bird, b] = encounter('bird', 390);
  bird.x = 10;
  bird.updateFoes();
  bird.x = 300;
  const dive = foePosition(b, Math.PI / 5.2);
  assert.ok(Math.abs(dx(dive.x, 10)) < 1e-6);
  const [fish, f] = encounter('sardine', 390);
  f.phase = 'active';
  fish.x = 50;
  advanceFoe(fish, 120);
  assert.equal(dx(f.x, 390), enemies.sardine.span);
  fish.x = 300;
  advanceFoe(fish, 10);
  assert.equal(dx(f.x, 390), enemies.sardine.span);
  const [vacuum, v] = encounter('vacuum', 350);
  vacuum.x = 70;
  vacuum.y = v.y - 19;
  vacuum.updateFoes();
  assert.equal(vacuum.x, 70);
  v.phase = 'active';
  vacuum.updateFoes();
  assert.ok(vacuum.x < 70);
  const foam = makeFoe('cream', 100, 100);
  assert.ok(foePosition(foam, 0.41).y > 160);
  assert.equal(foePosition(foam, 0.83).y, 100);
  assert.ok(foePosition(foam, 1.27).y > 160);
});

test('later encounters get faster and mixed pairs only appear from 500 m', () => {
  const g = new Game(1);
  while (g.last.y < 150000) g.make();
  let pairs = 0;
  for (const [i, o] of g.foes.entries()) {
    const prev = g.foes[i - 1];
    if (prev && o.row - prev.row <= 2) {
      assert.ok(prev.homeY >= 50000);
      assert.notEqual(o.kind, prev.kind);
      pairs++;
    }
    if (prev) assert.ok(o.speed >= prev.speed);
    assert.ok(clearLane(o.kind, o.homeX, o.homeY, g.pads));
  }
  assert.ok(pairs > 0);
  assert.ok(g.foes.at(-1).speed > g.foes[0].speed);
});

test('a third warning waits until there is room in a high-altitude pair', () => {
  const g = new Game();
  g.top = g.y = 52000;
  g.foes = ['bird', 'plane', 'cream'].map((kind, i) => makeFoe(kind, 20, g.y + 60 + 70 * i));
  g.updateFoes();
  assert.deepEqual(g.foes.map((o) => o.phase), ['warn', 'warn', 'waiting']);
  g.shoo(g.foes[0]);
  g.updateFoes();
  assert.deepEqual(g.foes.map((o) => o.phase), ['exit', 'warn', 'warn']);
});

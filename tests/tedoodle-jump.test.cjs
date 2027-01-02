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
  wrap,
  zone,
} = require('../tedoodle-jump/model.js');
const { read, key, week, dateKey } = require('../tedoodle-jump/progress.js');

const tick = 1 / 120;
const near = (value, expected) => assert.ok(Math.abs(value - expected) < 1e-7, value + ' ≠ ' + expected);

test('seed 2 scores the paws at impact, before the end of tick 77', () => {
  // Measured with the original free trajectory. Keep the table independent
  // of any correction made to Ted's position after the collision.
  for (const [neutral, atImpact, freeEnd, points] of [
    [43, 71.628, 74.094, 0],
    [44, 68.728, 71.194, 0],
    [61, 19.428, 21.894, 1],
    [62, 16.528, 18.994, 1],
  ]) {
    const g = new Game(2), p = g.pads[1];
    assert.deepEqual([p.x, p.y, p.w], [212, 75, 124]);
    g.step(neutral / 120);
    g.step((76 - neutral) / 120, 1);
    assert.equal(Number((g.x + 348 / 120 - 212).toFixed(3)), freeEnd);
    g.step(tick, 1);
    const c = g.contact;
    assert.equal(c, p.contact);
    assert.equal(c.id, 1);
    assert.equal(Number(c.offset.toFixed(3)), atImpact);
    near(c.time, 0.634581995716189);
    near(c.speed, 531.623927226756);
    near(g.x, 212 + c.offset);
    assert.deepEqual([p.used, g.landings, g.combo, g.netCharge], [true, 1, points, points]);
    g.step(3 * tick);
    const events = g.drain();
    assert.equal(events.filter((e) => e.type === 'stitch').length, points);
    for (const type of ['land', 'jump', ...(points ? ['stitch'] : [])]) {
      const matches = events.filter((e) => e.type === type);
      assert.equal(matches.length, 1);
      assert.equal(matches[0].contact, c);
      near(matches[0].time, type === 'jump' ? 80 / 120 : c.time);
    }
  }
});

test('the same contact spans a batched land/jump and all three fixed ground ticks', () => {
  for (const [hz, frames] of [[30, 0], [60, 1], [120, 3]]) {
    const g = new Game(2);
    let frozen = 0, batched = false;
    for (let i = 0; i < hz; i++) {
      g.step(1 / hz);
      if (g.freeze) frozen++;
      const events = g.drain().map((e) => e.type);
      if (events.includes('land') && events.includes('jump')) batched = true;
    }
    assert.deepEqual([g.landings, g.netCharge, g.combo, frozen, batched], [1, 1, 1, frames, hz === 30]);
    near(g.contact.time, 0.634581995716189);
  }
  const miss = new Game(2);
  miss.x = 280;
  miss.step(70 * tick);
  assert.equal(miss.approach.id, 1);
  assert.ok(miss.approach.time - miss.time > 0.045 && miss.approach.time - miss.time < 0.07);
  miss.step(7 * tick, 1);
  assert.equal(miss.approach, null);
  assert.equal(miss.contact, null);
});

// A controlled drop reaches y = 100 at a known fraction of one tick.
function drop(x, vx, tau = tick / 2, scale = 1) {
  const g = new Game(2);
  g.x = x;
  g.vx = vx;
  g.vy = -512;
  g.y = 100 + scale * (512 * tau + gravity * tau ** 2 / 2);
  g.pads = [g.pads[0]];
  g.fishes = [];
  return g;
}

test('both seam directions catch the outgoing paw and reject an incoming late paw', () => {
  for (const side of [-1, 1]) {
    for (const catchEdge of [true, false]) {
      const g = drop(wrap(-side), side * stride);
      const p = g.pad(4, wrap((catchEdge ? -49 : 51) * side), 100, 80, 'board', 0);
      g.pads.push(p);
      g.step(tick, side);
      assert.equal(g.wraps, side > 0 ? 2 : 1);
      assert.equal(p.used, catchEdge);
      if (catchEdge) {
        near(g.contact.offset, 49.45 * side);
        near(g.contact.support, 0.55 / 20);
        near(g.x, wrap(0.45 * side));
      }
    }
    const short = drop(wrap(-side * 2), side * stride);
    short.pads.push(short.pad(5, 0, 100, 80, 'soft', 0));
    short.step(tick, side);
    assert.equal(short.wraps, 0, 'landing interrupted the movement before the seam');
  }
});

test('a moving edge carries the contact offset through wind, reversal and push-off', () => {
  for (const kind of ['basket', 'plant']) {
    const g = drop(350.3, 130.25);
    const p = Object.assign(g.pad(10, 0, 100, 80, kind, 20), { phase: 0, rate: 5, wind: -1 });
    g.pads.push(p);
    g.step(tick, -1);
    const c = g.contact;
    near(c.time, tick / 2);
    near(c.vx, 37);
    near(c.offset, 350.3 + 37 / 240 - 400 - 20 * Math.sin(5 / 240));
    assert.ok(c.offset > -50 && c.offset < -49);
    for (let i = 0; i < 4; i++) {
      near(dx(g.x, center(p, g.time)), c.offset);
      if (i < 3) g.step(tick, 1);
    }
    assert.equal(g.freeze, 0);
  }
});

test('earliest solid contact wins, then full paw support, then stable id', () => {
  for (const reverse of [true, false]) {
    for (const [highX, expected] of [[249, 8], [251, 3]]) {
      const g = drop(200, 0);
      const pads = [
        g.pad(1, 200, 101.7, 80, 'box', 0),
        g.pad(8, highX, 101, 80, 'soft', 0),
        g.pad(2, 249, 100, 80, 'board', 0),
        g.pad(5, 200, 100, 80, 'board', 0),
        g.pad(3, 200, 100, 80, 'soft', 0),
      ];
      pads[0].vanish = 0.05;
      g.pads = reverse ? pads.reverse() : pads;
      g.step(tick);
      assert.equal(g.contact.id, expected);
      assert.equal(g.landings, 1);
      assert.equal(g.netCharge, Number(expected === 3));
      assert.equal(g.drain().filter((e) => e.type === 'land').length, 1);
    }
  }
});

test('umbrella scales the descent and contact speed, while powered climbs cross from below', () => {
  const g = drop(200, stride, tick / 2, 0.5);
  g.activate('umbrella');
  g.pads.push(g.pad(7, 191, 100, 60, 'soft', 0));
  g.step(tick, 1);
  near(g.contact.time, tick / 2);
  near(g.contact.offset, 10.45);
  near(g.contact.speed, (512 + gravity / 240) / 2);
  assert.deepEqual([g.combo, g.netCharge, g.effects.umbrella], [0, 0, 2]);
  for (const power of ['prop', 'can']) {
    const fly = drop(200, 0);
    fly.y = 99;
    fly.pads.push(fly.pad(1, 200, 100, 90, 'board', 0));
    fly.activate(power);
    fly.step(tick);
    assert.ok(fly.y > 100 && !fly.contact && !fly.approach);
  }
});

test('a 144-unit summit supports the first descending step, the chimney keeps its full lift', () => {
  const g = new Game(2);
  g.pads = [g.pad(1, 200, 144, 100, 'vent', 0)];
  g.step(45 * tick);
  near(g.y, 144);
  assert.equal(g.contact, null);
  g.step(tick);
  near(g.contact.time, 45 * tick);
  near(g.vy, jump * 1.3);
  g.step((3 + 58) * tick);
  near(g.y, 144 + jump * 1.3 * 58 / 120 - gravity / 2 * (58 / 120) ** 2);
});

test('wing and stopped crown use relative motion at impact, even over the seam', () => {
  for (const kind of ['plane', 'cream']) {
    const plane = kind === 'plane';
    for (const hit of [true, false]) {
      const direction = hit ? 1 : -1;
      const g = drop(0.1 + enemies[kind].rx - direction, direction * stride, tick / 4);
      const o = makeFoe(kind, 0.1, plane ? 93 : 94);
      if (plane) {
        o.phase = 'active';
        o.time = Math.PI / (2 * 3.25);
        Object.assign(o, foePosition(o, o.time));
      } else g.shoo(o);
      g.foes = [o];
      g.step(tick, direction);
      const stomps = g.drain().filter((e) => e.type === 'stomp');
      assert.equal(stomps.length, Number(hit));
      assert.deepEqual([g.lives, g.landings, g.netCharge], [3, 0, 0]);
      if (!hit) continue;
      assert.equal(stomps[0].contact, g.contact);
      near(g.contact.time, tick / 4);
      near(g.x, 0.1 + enemies[kind].rx - 1 + stride / 480);
      assert.ok(g.contact.offset < enemies[kind].rx);
      if (plane) assert.ok(o.x > 399 && o.stop > 0);
      else assert.ok(o.gone);
    }
  }
});

test('a stopped crown supports contact only until the exact end of the meow', () => {
  for (const remaining of [tick / 4, 3 * tick / 4]) {
    const g = drop(200, 0), o = makeFoe('cream', 200, 94);
    g.foes = [o];
    g.shoo(o);
    o.stop = remaining;
    g.step(tick);
    assert.equal(g.contact?.kind === 'cream', remaining > tick / 2);
    assert.ok(o.gone && !o.stop && g.lives === 3);
  }
});

test('a wing and a pad in the same tick cannot both launch Ted', () => {
  for (const higher of [true, false]) {
    const g = drop(200, 0);
    g.pads.push(g.pad(5, 200, higher ? 101 : 99, 80, 'board', 0));
    g.foes = [Object.assign(makeFoe('plane', 161, 93), { phase: 'active' })];
    g.step(tick);
    assert.equal(g.contact.kind, higher ? 'board' : 'plane');
    assert.equal(g.drain().filter((e) => ['land', 'stomp'].includes(e.type)).length, 1);
  }
});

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

const { MoonGame, sections: moonSections } = require('../tedoodle-jump/moon.js');

// Eingabeprotokoll der Mondpost. Alle 1/hz Sekunden links oder rechts halten,
// innerhalb von 12 Einheiten loslassen. Positive IDs bezeichnen den Herzweg.
// Der Hauptlauf zielt auf dem Sofa absichtlich neben die Naht. Der Postlauf
// nimmt die Abstecher, überspringt mit dem Kamin zwei Bretter und miaut beim
// Absprung von 57. Nur reguläre Eingaben, keine Versetzung zu den Zielen.
const heartRoute = Array.from({ length: 78 }, (_, i) => i + 1);
const postRoute = heartRoute.filter((id) => id !== 45 && id !== 47).map((id) =>
  id === 58 ? 'cream' : [19, 20, 31, 32, 33, 44, 46, 75, 76, 77].includes(id) ? -id : id);
function flyPost(g, route, hz = 30, edges = false) {
  const events = g.drain();
  for (const id of route) {
    const crown = id === 'cream';
    const pad = crown ? g.foes[0] : g.pads.find((p) => p.id === id);
    if (crown) assert.ok(g.meow());
    let hit;
    for (let i = 0; i < 2 * hz && !hit && !g.gone; i++) {
      const x = crown ? pad.x : center(pad, g.time + 0.1) + (edges && id < 13 ? 38 : 0);
      const delta = dx(x, g.x);
      g.step(1 / hz, Math.abs(delta) < 12 ? 0 : Math.sign(delta));
      const batch = g.drain();
      events.push(...batch);
      hit = batch.find((e) => e.type === 'land' || e.type === 'stomp');
    }
    assert.equal(hit?.type, crown ? 'stomp' : 'land', 'Anflug ' + id);
    assert.equal(hit.contact.id, crown ? 58 : id);
  }
  return events;
}

test('Mondpost climbs all six rooms with zero or six stamps using only directions and meow', () => {
  for (const hz of [30, 60, 120]) {
    for (const route of [heartRoute, postRoute]) {
      const g = new MoonGame();
      const post = route === postRoute;
      assert.ok(g.pads.every((p) => !p.power && p.zone === g.zoneAt(p.y)));
      const events = flyPost(g, route, hz, !post);
      assert.ok(g.complete && g.gone && g.contact.id === 78);
      const counts = [0];
      for (const e of events) {
        if (e.type === 'land' || e.type === 'stomp') counts[counts.length - 1]++;
        if (e.type === 'stage') counts.push(0);
      }
      assert.deepEqual(counts, [13, 13, 12, post ? 12 : 14, 13, 13]);
      assert.deepEqual([g.stamps, g.lives, g.rescues, g.trailsFinished], [post ? 63 : 0, 3, 0, Number(post)]);
      assert.deepEqual(events.filter((e) => e.type === 'stage').map((e) => e.stage), [1, 2, 3, 4, 5]);
      assert.deepEqual(events.filter((e) => e.type === 'stamp').map((e) => e.section), post ? [0, 1, 2, 3, 4, 5] : []);
      assert.equal(events.filter((e) => e.type === 'over' && e.complete).length, 1);
      if (post) {
        assert.equal(events.filter((e) => e.type === 'wrap').length, 1);
        assert.equal(events.filter((e) => e.type === 'vent').length, 1);
        assert.equal(events.filter((e) => e.type === 'meow').length, 1);
        assert.equal(events.filter((e) => e.type === 'stomp' && e.kind === 'cream').length, 1);
      }
      const elapsed = g.time;
      g.step(2, -1);
      assert.ok(!g.meow() && g.time === elapsed && !g.drain().length);
    }
  }
});

test('Mondpost retries reset each room and never credit the same stamp twice', () => {
  for (const [index, room] of moonSections.entries()) {
    const mask = (1 << index) - 1;
    const lost = new MoonGame(index, mask);
    lost.meow();
    lost.step(2, -1);
    assert.ok(lost.gone && !lost.complete && lost.section === index);
    const fresh = new MoonGame(lost.section, lost.stamps);
    assert.deepEqual([fresh.y, fresh.stage, fresh.meowWait, fresh.time, fresh.stamps], [room.y, index, 0, 0, mask]);
    assert.ok(fresh.foes.every((o) => o.phase === 'waiting' && !o.stop && !o.gone));
    const tail = postRoute.slice(postRoute.indexOf(fresh.highestPad + 1));
    const events = flyPost(fresh, tail);
    assert.ok(fresh.complete && fresh.stamps === 63);
    assert.equal(events.filter((e) => e.type === 'stamp').length, 6 - index);
    const again = new MoonGame(index, fresh.stamps);
    const replay = flyPost(again, tail);
    assert.ok(again.complete && !replay.some((e) => e.type === 'stamp'));
    const trace = (log) => log.filter((e) => ['land', 'foe', 'wrap', 'stomp'].includes(e.type));
    assert.deepEqual(trace(replay), trace(events));
  }
});

test('Mondpost only stamps a complete action, including the table after all three stars', () => {
  const g = new MoonGame();
  const land = (id) => {
    const p = g.pads.find((q) => q.id === id);
    g.x = center(p, g.time);
    g.bounce(p);
  };
  land(1);
  land(1);
  land(2);
  assert.equal(g.stampProgress, 2);
  land(13);
  land(-19);
  land(-20); // Kein Randwechsel
  land(26);
  land(-31);
  land(32);
  land(-32);
  land(-33);
  assert.equal(g.stampProgress, 2);
  land(39);
  land(-41);
  assert.equal(g.force, 1.04 * jump);
  land(-46); // Übungskamin statt Aufwind zur Dachkante
  land(-44);
  assert.equal(g.force, 1.3 * jump);
  land(48);
  land(-46);
  land(52);
  land(-44);
  land(-46); // Kein nachträglicher Stempel aus dem vorigen Zimmer
  assert.equal(g.section, 4);
  land(57);
  g.meow();
  assert.ok(g.foes[0].stop > 0);
  land(58); // Gestoppt, aber auf dem Brett gelandet
  land(65);
  land(-75);
  land(76);
  land(-77);
  land(78);
  assert.ok(g.complete && !g.stamps && !g.trailsFinished);
});

test('Mondpost practice ledges lead back to both the safe path and the stamp', () => {
  for (const [room, route] of [
    [1, [14, 15, 16, 17, -18, -19, -20, 21]],
    [2, [27, -28, 29, 30, -31, -32, -33, 34]],
    [3, [39, 40, -41, 42, 43, -44, -46, 48]],
    [4, [53, -54, 55, 56, 57, 'cream', 59]],
  ]) {
    const g = new MoonGame(room);
    const events = flyPost(g, route);
    assert.deepEqual([g.stamps, g.lives, g.rescues], [1 << room, 3, 0]);
    assert.equal(events.filter((e) => e.type === 'stamp').length, 1);
  }
});

test('the stamp album survives retry and replay without touching the v1 wardrobe, goals or daily date', () => {
  const { moonKey } = require('../tedoodle-jump/progress.js');
  const device = memory(), old = read(device);
  const day = new Date(2026, 11, 18);
  Object.assign(old.s, { bank: 101, best: 25, daily: 8, runs: 19, day: dateKey(day),
    progress: [2, 1, 3], week: week(day).id, found: 18, badges: [1, 7], music: false });
  assert.ok(old.buy(6));
  const before = device.getItem(key), save = read(device);
  const run = new MoonGame();
  flyPost(run, heartRoute.slice(0, 13));
  save.post(run);
  assert.equal(read(device).moon.stamps, 1);
  save.finish(run, 'moon', day);
  assert.equal(save.finish(run, 'moon', day), null);
  const retry = new MoonGame(run.section, run.stamps);
  flyPost(retry, postRoute.slice(13));
  assert.equal(retry.fish, 3);
  assert.deepEqual(save.finish(retry, 'moon', day), { reward: 0, earned: [] });
  const complete = device.getItem(moonKey);
  assert.deepEqual(JSON.parse(complete), { version: 1, stamps: 63, complete: true });
  const replay = new MoonGame();
  flyPost(replay, heartRoute, 30, true);
  save.finish(replay, 'moon', new Date(2027, 1, 8));
  assert.equal(device.getItem(moonKey), complete);
  assert.equal(device.getItem(key), before);
  assert.deepEqual(save.s, JSON.parse(before));
  assert.deepEqual(read(device).s, old.s);
  device.setItem(moonKey, '{');
  const clean = read(device);
  assert.deepEqual(clean.moon, { version: 1, stamps: 0, complete: false });
  assert.ok([...device.map.keys()].some((k) => k.startsWith(moonKey + '.backup.')));
  assert.equal(device.getItem(key), before);
  const blocked = read({ getItem: () => null, setItem() { throw Error('full'); } });
  blocked.post(retry);
  assert.equal(blocked.writable, false);
  assert.deepEqual(blocked.moon, save.moon);
});

test('material and impact shape each beat, including batched land and jump, without bypassing mute', () => {
  const sound = require.resolve('../tedoodle-jump/sound.js');
  const notes = [], window = {};
  class TedAudio {
    _tone(...args) { notes.push(['tone', ...args]); }
    _air(...args) { notes.push(['air', ...args]); }
    _note(...args) { notes.push(['note', ...args]); }
    play(name) { notes.push(['play', name]); }
  }
  require('node:vm').runInNewContext(require('node:fs').readFileSync(sound, 'utf8'), { TedAudio, window });
  const audio = new window.JumpSound();
  Object.assign(audio, { ctx: { currentTime: 2 }, effects: true, sfx: {} });
  const g = new Game(2);
  g.step(80 / 120);
  const batch = g.drain();
  const land = batch.find((e) => e.type === 'land'), launch = batch.find((e) => e.type === 'jump');
  audio.event(land);
  near(notes[0][1], 2);
  notes.length = 0;
  audio.event(launch);
  near(notes[0][1] - 2, launch.time - land.time);
  const trace = (type, kind, speed, support) => {
    notes.length = 0;
    audio.event({ type, kind, contact: { speed, support }, mid: true });
    return JSON.stringify(notes);
  };
  for (const type of ['land', 'jump']) {
    const materials = new Set();
    for (const kind of ['soft', 'board', 'basket', 'box', 'foam', 'plant']) {
      const ref = trace(type, kind, 600, 1);
      materials.add(ref);
      assert.notEqual(ref, trace(type, kind, 200, 1));
      assert.notEqual(ref, trace(type, kind, 600, 0.05));
    }
    assert.equal(materials.size, 6);
  }
  notes.length = 0;
  const stitch = batch.find((e) => e.type === 'stitch');
  audio.event(stitch);
  assert.ok(notes.some(([kind, , , volume]) => kind === 'air' && volume < 0.05));
  for (const state of [{ effects: false }, { effects: true, paused: true }]) {
    Object.assign(audio, state);
    notes.length = 0;
    for (const ev of [land, launch, stitch, { type: 'meow' }, { type: 'stamp' }]) audio.event(ev);
    assert.equal(notes.length, 0);
  }
});

test('Ein Herz schützt mit Blase und endet beim nächsten ungeschützten Kontakt', () => {
  const g = new Game(13,0,false,true);
  const hit = () => {
    g.foes = [Object.assign(makeFoe('plane',161,20),{phase:'active'})];
    g.x = 200;
    g.y = 1;
    g.hit = 0;
    g.updateFoes();
  };
  g.effects.bubble=2;
  hit();
  assert.equal(g.lives,1);
  assert.equal(g.effects.bubble,0);
  hit();
  assert.equal(g.gone,true);
  assert.equal(g.lives,0);
});

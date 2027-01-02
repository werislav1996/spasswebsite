// node --test tests/dianas-road-rage-physics.mjs
// node tests/dianas-road-rage-physics.mjs --measure [path/to/dianas-road-rage]
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const measuring = process.argv[2] === '--measure';
const root = measuring && process.argv[3] || fileURLToPath(new URL('../dianas-road-rage/', import.meta.url));
const read = name => readFileSync(join(root, name), 'utf8');
const scripts = [...read('index.html').matchAll(/<script src="([\w.-]+\.js)(?:\?[^"]*)?"/g)]
  .map(match => match[1]).filter(name => !['workshop.js', 'heads.js', 'cast3d.js', 'world.js'].includes(name));

// One fresh classic-script scope per ride. Keep the real renderer's fixed-step
// clock, input, road sampling, traffic and replay. Only pixels and audio are inert.
const load = new Function('document', 'window', 'localStorage', 'muted', 'matchMedia', 'navigator', `
  'use strict';
  const noop = () => {}, requestAnimationFrame = noop, addEventListener = noop, castCue = noop;
  const Image = class {}, MutationObserver = class { observe() {} };
  const innerWidth = 390, innerHeight = 844, devicePixelRatio = 1;
  const performance = { now: () => 0 }, endDuel = () => window.endDuel();
  ${scripts.map(read).join('\n')}
  tone = (...args) => muted.push(['tone', ...args]);
  noise = (...args) => muted.push(['noise', ...args]);
  drawScene = () => { if (g && typeof ridePose === 'function') ridePose(g); };
  let ticks = 0;
  const advance = simulate;
  simulate = dt => { advance(dt); ticks++; };
  return {
    get r() { return g }, get peer() { return window.duelPeer }, get state() { return state },
    get ticks() { return ticks }, save, muted, road: raceRoad, bikes, start, press, action, finish, pause, resume,
    animate, snapshot, replayRider, watchReplay, replayStep, stopReplay, wheeliePose,
    pose: rider => ridePose(rider), insert: a => roadTraffic.insert(g, a, true),
    duel: window.restartDuel, step(n = 1) { while (n-- && state === 'play') simulate(1/120); }
  };`);

function session(storage = new Map()) {
  const noop = () => {};
  const element = {
    style: { setProperty: noop }, dataset: {}, classList: { add: noop, remove: noop, toggle: noop },
    append: noop, setAttribute: noop, getContext: () => ({ setTransform: noop }),
    querySelector: () => element, querySelectorAll: () => [],
  };
  const document = { getElementById: () => element, createElement: () => element,
    querySelectorAll: () => [], addEventListener: noop };
  const events = [];
  return load(document, {}, {
    getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v),
  }, events, () => ({ matches: false }), { vibrate: ms => events.push(['vibrate', ms]) });
}

function ride(speed = 32, z = 120, x = -.5, track = 0, bike = 0) {
  const game = session();
  game.save.bike = bike;
  game.start('time', track);
  Object.assign(game.r, { x, z, t: 1, speed, next: 10000, traffic: [], npc: [] });
  game.muted.length = 0;
  return game;
}

function car(speed = 15, z = 122, x = -.5, kind = 0) {
  return { x, target: x, z, speed, base: speed, kind, signal: 0, passed: false,
    personality: 0, eventRoll: .65, brakeTime: 0, blink: 0, sprint: 0, timer: 0 };
}

function standstill() {
  const game = ride(0);
  game.press('ArrowDown', true);
  game.press('ArrowRight', true);
  game.step(60);
  return game;
}

function laneChange(bike) {
  const game = ride(32, 120, -.5, 0, bike);
  game.press('ArrowRight', true);
  while (game.r.x < .5 && game.ticks < 240) game.step();
  assert.ok(game.r.x >= .5 && game.r.x < .55);
  return game.ticks;
}

function overlap(speed, other) {
  const game = ride(speed), a = car(other);
  assert.ok(game.insert(a));
  game.step();
  return { game, gap: a.z - game.r.z, damage: game.r.damage, type: game.r.crashType };
}

function flight(game) {
  const { r } = game;
  let peak = 0, takeoff = null, firstTick;
  for (let n = 1; n <= 240; n++) {
    game.step();
    if (!r.jumps) continue;
    firstTick ??= game.ticks;
    takeoff ??= r.z;
    peak = Math.max(peak, r.jump);
    if (r.airborne != null) {
      const road = game.road.sample(r, r.z);
      assert.ok(Math.abs(r.y - road.y - r.jump) < 1e-6, 'wheel height follows the selected road');
    }
    if (!r.airtime && !r.airborne) break;
  }
  assert.ok(!r.airborne && !r.airtime && !r.jump, 'flight has to end on the road');
  return { jumps: r.jumps, rage: r.rage, peak, takeoff, firstTick,
    seconds: firstTick ? (game.ticks - firstTick) / 120 : 0, distance: takeoff == null ? 0 : r.z - takeoff };
}

function cutIn() {
  const game = ride(24, 65, -.2), a = car(24, 66.9, .5);
  assert.ok(game.insert(a));
  Object.assign(a, { target: -.5, blink: -1 });
  game.step(90);
  return { r: game.r, gap: a.x - game.r.x };
}

function airborneWheelie(speed) {
  const game = ride(speed, 165);
  game.step(34);
  game.action('KeyW');
  game.step(34);
  const { r } = game;
  return { height: r.jump, lift: game.wheeliePose(r)?.lift || 0, rage: r.rage };
}

if (measuring) {
  const { x, z } = standstill().r;
  console.log('stand', { x, z });
  console.log('lane change at 32 m/s (ticks)', session().bikes.map((_, i) => laneChange(i)));
  for (const speed of [0, 20, 50]) {
    for (const from of speed ? [165, 160] : [165]) {
      const game = ride(speed, from);
      if (!speed) game.press('ArrowDown', true);
      console.log('ramp', { speed, from, ...flight(game) });
    }
    if (speed) console.log('wheelie', { speed, ...airborneWheelie(speed) });
  }
  for (const speed of [15, 25]) {
    const { gap, damage, type } = overlap(speed, 40 - speed);
    console.log('contact', { speed, gap, damage, type });
  }
  const { r, gap } = cutIn();
  console.log('cut-in after 90 ticks', { gap, damage: r.damage, side: r.damageSide, type: r.crashType });
  process.exit(0);
}

test('Bellevue: braking at rest turns the bars immediately but keeps both tyres in the lane', () => {
  const game = standstill(), { r } = game;
  assert.deepEqual([r.z, r.speed, r.damage, r.vx], [120, 0, 0, 0]);
  assert.ok(Math.abs(r.x + .5) < .01 && Math.abs(r.lean) < .01);
  assert.ok(game.pose(r).steer > 0);
  const first = ride(0);
  first.press('ArrowRight', true);
  first.step();
  assert.ok(first.pose(first.r).steer > 0);
  assert.ok(Math.abs(first.r.x + .5) < .001);
  first.step(50);
  assert.ok(first.r.x > -.45 && first.r.lean > 0);
});

test('32 m/s dry lane change stays within 10% for every bike, countersteering settles once', () => {
  // Measured at game.js 50ecf2d41a53 with --measure above.
  const previous = [34, 32, 34, 36, 33];
  const ticks = previous.map((_, bike) => laneChange(bike));
  ticks.forEach((n, i) => assert.ok(Math.abs(n / previous[i] - 1) <= .1, 'bike ' + i + ': ' + n));
  assert.ok(new Set(ticks).size > 1);
  const game = ride(32, 25), { r } = game;
  game.press('ArrowRight', true);
  game.step(12);
  assert.ok(r.vx > 0);
  game.press('ArrowRight', false);
  game.press('ArrowLeft', true);
  game.step(8);
  assert.ok(r.vx < 0);
  game.step(10);
  game.press('ArrowLeft', false);
  for (let i = 0; i < 80; i++) {
    const v = r.vx;
    game.step();
    assert.ok(r.vx >= v - 1e-8 && r.vx <= 1e-8, 'no overshoot after release');
  }
  assert.ok(Math.abs(r.vx) < .01 && Math.abs(r.lean) < .01);
});

test('Ramp only fires on a forward crossing with sufficient speed and ground contact', () => {
  const stopped = ride(0, 165);
  stopped.press('ArrowDown', true);
  stopped.step(240);
  assert.deepEqual([stopped.r.z, stopped.r.jumps, stopped.r.rage, stopped.r.jump, stopped.save.jumps], [165, 0, 0, 0, 0]);
  assert.deepEqual(stopped.muted, []);
  assert.ok(stopped.r.markers.some(m => m.z === 165 && !m.used));
  stopped.r.speed = 30;
  stopped.press('ArrowDown', false);
  stopped.step(2);
  assert.deepEqual([stopped.r.jumps, stopped.r.rage, stopped.save.jumps], [1, 14, 1]);
  assert.equal(stopped.muted.filter(s => s[0] === 'tone').length, 1);
  const slow = ride(7, 164.98);
  slow.step(100);
  assert.ok(slow.r.z > 165 && !slow.r.jumps && !slow.r.rage);
  const late = ride(32, 165.1, -1.05);
  late.press('ArrowRight', true);
  late.step(20);
  assert.ok(late.r.x > -1 && !late.r.jumps);
  const crash = ride(34, 164);
  assert.ok(crash.insert(car(10, 166)));
  crash.step(20);
  assert.ok(crash.r.z > 165 && crash.r.damage === 1 && !crash.r.jumps);
  const airborne = ride(38, 164);
  airborne.r.markers.push({ kind: 'jump', x: -.5, z: 170 });
  airborne.step(180);
  assert.deepEqual([airborne.r.jumps, airborne.save.jumps, airborne.r.rage], [1, 1, 14]);
});

test('A ramp crossed while landing cannot fire on the next tick at exactly the same z', () => {
  const probe = ride(36, 164.9);
  flight(probe);
  const game = ride(36, 164.9);
  // Put a second lip at the end of the landing tick using the actual ride.
  game.r.markers.push({ kind: 'jump', x: probe.r.x, z: probe.r.z });
  game.step(probe.ticks + 1);
  assert.deepEqual([game.r.jumps, game.r.rage, game.r.airborne], [1, 14, false]);
});

test('The x coordinate at the edge decides, even if a tyre changes sides inside one tick', () => {
  for (const [key, x, expected] of [
    ['ArrowLeft', -.998, 1], ['ArrowRight', -1.022, 0],
  ]) {
    const game = ride(36, 150, x), { r } = game;
    game.press(key, true);
    game.step(16);
    Object.assign(r, { x, z: 164.97 });
    game.step();
    assert.ok(r.z > 165);
    assert.equal(r.jumps, expected);
    assert.equal(Math.abs(r.x + .5) > .51, !!expected, 'tick endpoint would give the opposite result');
  }
});

test('Launch speed changes height, range and landing load, with one damped compression', () => {
  const slow = ride(20, 160), normal = ride(38, 160), fast = ride(50, 160);
  const a = flight(slow), b = flight(normal), c = flight(fast);
  for (const f of [a, b, c]) {
    assert.ok(f.takeoff >= 165 && f.takeoff < 165.5);
    assert.equal(f.jumps, 1);
    assert.equal(f.rage, 14);
  }
  assert.ok(b.seconds > .8 && b.seconds < 1.25);
  assert.ok(c.peak > a.peak + .3 && c.distance > a.distance + 5);
  assert.ok(fast.r.impactSpeed > slow.r.impactSpeed && slow.r.impactSpeed > 0);
  const samples = [normal.r.landing];
  for (let i = 0; i < 120; i++) {
    normal.step();
    samples.push(normal.r.landing);
  }
  const peak = Math.max(...samples), at = samples.indexOf(peak);
  assert.ok(peak > .15 && at < 24 && samples.at(-1) < .05);
  assert.ok(samples.every((v, i) => !i || (i <= at ? samples[i - 1] <= v : samples[i - 1] >= v)));
  assert.equal(normal.r.damage, 0);
});

test('Wheelie input in the air is ignored through touchdown, and a running stunt yields to the ramp', () => {
  for (const v of [20, 50]) {
    const measure = airborneWheelie(v);
    assert.deepEqual([measure.lift, measure.rage], [0, 14]);
    const game = ride(v, 165);
    game.step(34);
    assert.ok(game.r.airborne);
    game.press('ArrowUp', true);
    game.step(155);
    game.press('ArrowUp', true);
    assert.ok(!game.r.airborne && !game.r.wheel && game.r.rage === 14);
    game.press('ArrowUp', false);
    game.press('ArrowUp', true);
    assert.ok(game.r.wheel > 0 && game.r.rage === 22);
  }
  const game = ride(32, 150);
  game.press('KeyW', true);
  game.step(34);
  assert.ok(game.wheeliePose(game.r).lift > .5);
  game.step(30);
  assert.ok(game.r.airborne && game.r.jump > 0);
  assert.equal(game.wheeliePose(game.r), null);
  assert.equal(game.r.rage, 22);
});

test('Flight preserves lateral momentum, limits steering and does not apply full ground braking', () => {
  const game = ride(35, 161, -.76), { r } = game;
  game.press('ArrowRight', true);
  game.step(15);
  assert.ok(r.airborne && r.vx > 1);
  const speed = r.speed;
  game.press('ArrowRight', false);
  game.press('ArrowLeft', true);
  game.press('ArrowDown', true);
  game.step(8);
  assert.ok(r.vx > 0);
  game.step(20);
  assert.ok(r.speed > speed - 3);
  assert.ok(r.airborne && r.z > 170);
});

test('Every authored ramp in all eight districts launches and returns to the sampled road', () => {
  const { courses } = session().road;
  assert.equal(courses.length, 8);
  let ramps = 0, descents = 0;
  for (const [i, course] of courses.entries()) {
    for (const [z, slot, kind] of course.pads) {
      if (kind !== 'jump') continue;
      const game = ride(36, z - 3, slot - 1.5, i), { r } = game;
      const start = game.road.sample(r, z);
      const f = flight(game);
      assert.equal(f.jumps, 1, 'track ' + i + ', ramp ' + z);
      assert.ok(f.distance > 10 && f.distance < 90 && r.impactSpeed > 0);
      if (game.road.sample(r, r.z).y < start.y - .3) descents++;
      assert.ok(!r.damage && !r.airborne && !r.jump);
      ramps++;
    }
  }
  assert.equal(ramps, 29);
  assert.ok(descents >= 3);
});

test('From rest on all five bikes, even full tuning plus turbo lands before the next event', t => {
  const results = [];
  for (const bike of [0, 1, 2, 3, 4]) {
    for (const upgraded of [false, true]) {
      const game = ride(0, 0, -.5, 0, bike), { r } = game;
      if (upgraded) {
        game.save.grades.fill(3);
        r.rage = 100;
        game.action('Space');
      }
      while (r.z < 165 && game.ticks < 900) game.step();
      assert.equal(r.jumps, 1, 'bike ' + bike + ', turbo ' + upgraded);
      const speed = r.speed;
      const f = flight(game);
      assert.ok(f.distance > 10 && f.distance < 130 && r.impactSpeed > 0);
      assert.ok(r.z < game.road.courses[0].events[0][0] - 43);
      results.push([speed, f.peak, r.z - 165].map(value => +value.toFixed(2)));
    }
  }
  t.diagnostic('Bike 0–4, stock then fully tuned + turbo [m/s, apex m, range m]: ' + JSON.stringify(results));
});

test('Maximum tune: clear every crest and descent, land before the next event on that road', t => {
  let longest = 0, highest = 0, fastest = 0, slowest = Infinity, crest = 0, descent = 0;
  for (const [track, course] of session().road.courses.entries()) {
    for (const [z, slot, kind, branch] of course.pads) {
      if (kind !== 'jump') continue;
      const lane = slot - 1.5;
      const game = ride(0, z - 160, lane, track, 4), { r } = game;
      game.save.grades.fill(3);
      r.rage = 100;
      game.action('Space');
      while (r.z < z && game.ticks < 700) {
        game.press('ArrowRight', r.x < lane - .08);
        game.press('ArrowLeft', r.x > lane + .08);
        game.step();
      }
      game.press('ArrowLeft', false);
      game.press('ArrowRight', false);
      assert.ok(r.airborne && r.boost && r.speed > 110, 'launch ' + track + ' / ' + z);
      slowest = Math.min(slowest, r.speed);
      fastest = Math.max(fastest, r.speed);
      const from = game.road.sample(r, z);
      const f = flight(game); // checks world y against the actual road at every tick
      const to = game.road.sample(r, r.z);
      assert.ok(r.impactSpeed > 0 && Math.abs(to.y - r.y) < 1e-6);
      if (from.grade > 0 && to.grade < 0) crest++;
      if (to.y < from.y - 1) descent++;
      const next = course.events.find(([at, , , side]) => at > z && (!side || side === branch));
      if (next) assert.ok(r.z < next[0] - 43, 'land before the lead-in pickups');
      longest = Math.max(longest, r.z - z);
      highest = Math.max(highest, f.peak);
    }
  }
  assert.ok(crest >= 2 && descent >= 3 && longest < 90);
  t.diagnostic(JSON.stringify({ slowest, fastest, longest, highest, crest, descent }));
});

test('Overlapping traffic only hits while closing, including a faster follower', () => {
  const opening = overlap(15, 25), closing = overlap(25, 15);
  assert.ok(opening.gap > 2 && !opening.damage && !opening.type);
  assert.deepEqual(opening.game.muted, []);
  assert.ok(closing.gap < 2 && closing.damage === 1 && closing.type === 'rear');
  closing.game.step(12);
  assert.equal(closing.game.r.damage, 1);
  assert.equal(closing.game.muted.filter(s => s[0] === 'tone').length, 1);
  const behind = ride(15, 80), follower = car(25, 78);
  assert.ok(behind.insert(follower));
  behind.step();
  assert.equal(behind.r.damage, 1);
  assert.ok(behind.r.speed > 16 && follower.speed < 24);
  const away = ride(25, 80);
  assert.ok(away.insert(car(15, 78)));
  away.step();
  assert.ok(!away.r.damage && !away.r.passes);
});

test('A graze between two clear endpoints counts, a later crossing of the same corner misses', () => {
  for (const [gap, expected] of [[2.402, 1], [2.46, 0]]) {
    const game = ride(32, 80), { r } = game;
    const a = car(15, r.z + gap, r.x + .476);
    a.target = .5;
    r.traffic.push(a);
    game.step();
    assert.ok(a.z - r.z < 2.35 && a.x - r.x > .48);
    assert.equal(r.damage, expected);
    if (expected) assert.deepEqual([r.crashType, r.damageSide], ['scrape', 1]);
  }
  // Deliberately extreme speed to cross both longitudinal faces in one 120 Hz step.
  const game = ride(800, 80);
  assert.ok(game.insert(car(12, 83)));
  game.step();
  assert.ok(game.r.traffic[0].z < game.r.z - 2.35);
  assert.equal(game.r.damage, 1);
  assert.equal(game.r.passes, 0);
});

test('Cut-ins, separation and lateral spins use the side that first met the tyre', () => {
  for (const side of [-1, 1]) {
    const game = ride(25, 80), { r } = game;
    const a = car(25, 80.1, r.x + side * .484);
    a.target = r.x;
    r.traffic.push(a);
    game.step();
    assert.deepEqual([r.damage, r.crashType, r.damageSide, r.crashDir], [1, 'scrape', side, -side]);
    assert.ok(Math.abs(r.x + .5) < .12 && Math.abs(r.speed - 25) < 1);
    const opening = ride(25, 80);
    const b = car(24, 80.1, -.5 + side * .477);
    b.target += side;
    opening.r.traffic.push(b);
    opening.step();
    assert.equal(opening.r.damage, 0);
    const spin = ride(25, 65);
    spin.press(side > 0 ? 'ArrowRight' : 'ArrowLeft', true);
    spin.step(20);
    const target = car(spin.r.speed, spin.r.z, spin.r.x + side * .491);
    spin.r.traffic.push(target);
    spin.step();
    assert.deepEqual([spin.r.crashType, spin.r.damageSide], ['spin', side]);
    assert.ok(Math.abs(spin.r.x - target.x) < .65);
  }
});

test('An interrupted lane change yields after the graze instead of driving through the rider', () => {
  const { r, gap } = cutIn();
  assert.deepEqual([r.damage, r.damageSide, r.crashType], [1, 1, 'scrape']);
  assert.ok(gap >= .45);
});

test('Earliest contact wins in either traffic order, taking one life and vibrating once', () => {
  for (const reverse of [true, false]) {
    const game = session();
    game.save.haptics = true;
    game.start('endless', 0);
    const { r } = game, first = car(10, 82.4, -.89), later = car(10, 82.59, -.11);
    Object.assign(r, { t: 1, z: 80, x: -.5, speed: 46, next: 10000,
      traffic: reverse ? [later, first] : [first, later] });
    game.muted.length = 0;
    game.step(12);
    assert.deepEqual([r.damage, r.lives, r.damageSide], [1, 2, -1]);
    assert.equal(game.muted.filter(s => s[0] === 'vibrate').length, 1);
    assert.equal(game.muted.filter(s => s[0] === 'noise').length, 1);
    assert.ok(first.damage && !later.damage);
  }
});

test('A sustained overlap cannot rearm even after protection expires, a second approach can', () => {
  const game = ride(25, 10), { r } = game, a = car(15, 12);
  assert.ok(game.insert(a));
  game.step();
  const first = r.crashAt;
  assert.ok(a.contact && r.damage === 1);
  for (let n = 0; n < 270; n++) {
    Object.assign(a, { x: r.x, target: r.x, z: r.z + 2, speed: r.speed - 2, base: r.speed - 2 });
    game.step();
  }
  assert.ok(!r.hit && a.contact && r.crashAt === first && r.damage === 1);
  Object.assign(a, { x: r.x + .85, target: r.x + .85 });
  game.step();
  assert.ok(!a.contact);
  Object.assign(a, { x: r.x, target: r.x, z: r.z + 2, speed: 12, base: 12 });
  game.step();
  assert.ok(r.crashAt > first && r.damage === 2);
});

test('A clear pass over a car, a tall truck and a low jump give different contact outcomes', () => {
  for (const [speed, kind, z, hits] of [[38, 0, 184, 0], [38, 2, 184, 1], [13, 0, 169, 1]]) {
    const game = ride(speed, 164.9);
    assert.ok(game.insert(car(0, z, -.5, kind)));
    game.step(185);
    assert.equal(game.r.jumps, 1);
    assert.equal(game.r.damage, hits, 'speed ' + speed + ' kind ' + kind);
    assert.equal(game.r.passes, 0);
  }
});

test('Roof clearance is checked at entry and while descending over an occupied footprint', () => {
  const probe = ride(38, 164.9);
  let start;
  while (probe.r.jump < 1.5 && probe.ticks < 60) {
    start = probe.r.z;
    probe.step();
  }
  assert.ok(probe.r.jump >= 1.5);
  for (const late of [false, true]) {
    const game = ride(38, 164.9), { r } = game;
    game.step(probe.ticks - 1);
    assert.ok(r.jump < 1.5);
    const at = late ? probe.r.z - .0001 : start + .0001;
    r.traffic.push(car(0, at + 2.35, r.x));
    game.step();
    assert.equal(r.damage, late ? 0 : 1);
  }
  const game = ride(38, 164.9), { r } = game;
  game.step(76);
  assert.ok(r.jump > 1.5 && r.vy < 0);
  r.traffic.push(car(r.speed, r.z, r.x));
  game.step();
  assert.equal(r.damage, 0);
  while (r.jump > 1.5 && game.ticks < 160) game.step();
  assert.ok(r.airborne && r.damage === 1);
});

test('Near miss, protective effects, food and rival are resolved through the race loop', () => {
  const near = ride(34, 80);
  near.r.traffic.push(car(15, 80.1, .16));
  near.step(12);
  assert.deepEqual([near.r.passes, near.r.damage, near.r.rage], [1, 0, 15]);
  const follower = ride(15, 80);
  follower.r.traffic.push(car(25, 78, .1));
  follower.step(12);
  assert.deepEqual([follower.r.passes, follower.r.damage, follower.r.rage], [0, 0, 0]);
  for (const key of ['boost', 'friendTime']) {
    const game = ride(26, 80);
    game.r[key] = 1;
    assert.ok(game.insert(car(15, 82)));
    game.step(6);
    assert.ok(!game.r.damage);
  }
  const snack = ride(24, 80);
  assert.ok(snack.insert(car(0, 81, -.5, 6)));
  snack.step(12);
  assert.deepEqual([snack.r.snacks, snack.r.damage], [1, 0]);
  const rival = session();
  rival.start('quick', 0);
  Object.assign(rival.r, { t: 1, z: 80, x: -.5, speed: 33, next: 10000 });
  Object.assign(rival.r.npc[0], { z: 82, x: -.5, speed: 14 });
  rival.step(5);
  assert.equal(rival.r.damage, 1);
  assert.ok(rival.r.npc[0].contact);
});

test('Gotthard keeps the median closed, then permits contact at the merge', () => {
  for (const sign of [-1, 1]) {
    const game = ride(36, 679.9, sign * .19, 2), { r } = game;
    game.press(sign === 1 ? 'ArrowLeft' : 'ArrowRight', true);
    game.step(240);
    assert.equal(r.route, sign === -1 ? 'Pass' : 'Tunnel');
    assert.ok(r.x * sign >= .18);
    Object.assign(r, { x: .18 * sign, z: 1110 });
    r.traffic.push(car(18, 1112, -.18 * sign));
    game.step(10);
    assert.ok(!r.damage && r.x * sign >= .18);
    assert.ok(game.road.sample(r, 1110, -1).y > game.road.sample(r, 1110, 1).y + 10);
    game.press(sign === 1 ? 'ArrowLeft' : 'ArrowRight', false);
    r.traffic.length = 0;
    Object.assign(r, { x: .18 * sign, z: 1740 });
    r.traffic.push(car(18, 1742, -.18 * sign));
    game.step();
    assert.equal(r.damage, 1);
    assert.equal(r.damageSide, -sign);
  }
  const bore = ride(36, 1143, .18, 2);
  // At a separated median, even overlapping lane boxes are on different roads.
  bore.r.markers.push({ x: -.18, z: 1144, kind: 'jump', branch: -1 });
  bore.step(25);
  assert.equal(bore.r.jumps, 0);
});

test('The suspension, body and wheel phase are simulated once and the pose is read-only', () => {
  const game = ride(22, 20), { r } = game;
  game.step(20);
  const accel = game.pose(r);
  assert.ok(accel.rear > accel.front && accel.accel > 0);
  game.press('ArrowDown', true);
  game.step(24);
  const brake = game.pose(r);
  assert.ok(brake.front > brake.rear && brake.brake > 0 && brake.spin !== accel.spin);
  const jump = ride(38, 155);
  jump.step(23);
  assert.ok(jump.r.tuck > .2 && !jump.r.airborne);
  jump.step(20);
  const early = jump.pose(jump.r);
  assert.ok(early.air && early.front < 0 && early.pitch > 0);
  jump.step(80);
  const late = jump.pose(jump.r);
  assert.ok(late.air && late.pitch < 0 && late.spin !== early.spin);
  const saved = structuredClone(jump.r);
  for (let i = 0; i < 5; i++) assert.deepEqual(jump.pose(jump.r), late);
  assert.deepEqual(jump.r, saved);
});

test('A crash on touchdown owns the sound, and an unopposed landing is heard only once', () => {
  const normal = ride(36, 164.9);
  flight(normal);
  const tick = normal.ticks;
  normal.step(25);
  const landingTones = game => game.muted.filter(([kind, hz]) => kind === 'tone' && hz === 110);
  assert.equal(landingTones(normal).length, 1);
  const game = ride(36, 164.9);
  game.step(tick - 1);
  const { r } = game;
  assert.ok(r.airborne);
  r.traffic.push(car(0, r.z + 2.4, r.x));
  game.step();
  assert.ok(!r.airborne && r.damage === 1 && r.impactSpeed > 0);
  assert.equal(landingTones(game).length, 0);
});

test('Replay switches stunt, contact and damage on exact ticks and never replays audio or rewards', () => {
  const game = ride(34, 150), { r } = game;
  game.step(2);
  game.action('KeyW');
  const stunt = r.t;
  while (!r.airborne && game.ticks < 90) game.step();
  const launch = r.t;
  while (r.airborne && game.ticks < 270) game.step();
  const landing = r.t;
  game.step(3);
  r.traffic.push(car(12, r.z + 2, r.x + .22));
  game.step();
  const impact = r.t;
  game.step(20);
  game.finish();
  assert.ok(r.recording.length <= 92);
  const frames = r.recording.map(f => f.rider);
  for (const [time, key, value] of [
    [stunt, 'wheel', 2], [launch, 'airborne', true], [landing, 'airborne', false], [impact, 'damage', 1],
  ]) {
    const n = frames.findIndex(f => f.t === time);
    assert.ok(n > 0, 'missing ' + key + ' transition');
    const a = frames[n - 1], b = frames[n];
    assert.notEqual(a[key], value);
    assert.equal(game.replayRider(a, b, .99)[key], a[key]);
    assert.equal(game.replayRider(a, b, 1)[key], value);
  }
  const [a, b] = frames.filter(f => f.airborne);
  const between = game.replayRider(a, b, .5);
  for (const key of ['airtime', 'jump', 'vy', 'spin']) {
    assert.ok(Math.abs(between[key] - (a[key] + b[key]) / 2) < 1e-8, key);
  }
  for (const key of ['markers', 'tips', 'quips', 'traffic', 'features', 'npc']) {
    assert.notEqual(a[key], b[key]);
    assert.notEqual(a[key], between[key]);
  }
  const final = structuredClone(r.recording), profile = structuredClone(game.save);
  game.muted.length = 0;
  game.watchReplay();
  for (let i = 0; i < 900 && game.state === 'replay'; i++) {
    game.action('KeyW');
    game.replayStep(1 / 120);
  }
  assert.equal(game.state, 'result');
  assert.deepEqual(r.recording, final);
  assert.deepEqual(game.save, profile);
  assert.deepEqual(game.muted, []);
});

test('Each duel perspective owns only its jump, crash and recording, without career jump credit', () => {
  for (const swap of [false, true]) {
    const game = session();
    game.duel();
    const [fly, crash] = swap ? [game.peer, game.r] : [game.r, game.peer];
    for (const r of [fly, crash]) Object.assign(r, { t: 1, z: 164.9, speed: 36, next: 10000 });
    fly.x = -.5;
    crash.x = .5;
    crash.traffic.push(car(12, 166.9, .72));
    game.step(18);
    assert.ok(fly.airborne && fly.jump > 0 && !fly.damage && !fly.crash);
    assert.ok(!crash.airborne && !crash.jump && crash.damage === 1 && crash.crash);
    assert.equal(game.save.jumps, 0);
    assert.equal(fly.rage, 14);
    const { rider, peer } = game.r.recording.at(-1);
    assert.deepEqual([rider.airborne, peer.airborne], [!swap, swap]);
    assert.notEqual(rider.markers, peer.markers);
    assert.notEqual(rider.traffic, peer.traffic);
    assert.notEqual(rider.tips, peer.tips);
    game.step(185);
    assert.ok(fly.impactSpeed > 0 && !crash.impactSpeed);
  }
});

test('Legacy save migration and 5 Hz ghosts stay grounded and independent of the modern route', () => {
  const storage = new Map([['diana.rage.v1', JSON.stringify({
    coins: 100, records: { 0: 48 }, bikes: [0, 5], bike: 5, grades: [1, 0, 2],
  })]]);
  const migrated = session(storage);
  assert.ok(storage.has('diana.rage.v2'));
  assert.deepEqual([migrated.save.bike, migrated.save.coins, migrated.save.legacyRecords[0]], [4, 100, 48]);
  assert.deepEqual(session(storage).save.grades, [1, 0, 2, 0]);
  const ghost = [[0, -.5], [5, -.49], [10, -.42]];
  const classic = session(new Map([['diana.rage.v2', JSON.stringify({ records: { 0: 52 }, ghost: { 0: ghost } })]]));
  classic.start('time', 0, 1);
  assert.deepEqual(classic.r.ghost, ghost);
  const pose = classic.pose({ z: ghost[1][0], x: ghost[1][1] });
  assert.ok(!pose.air && !pose.jump && !pose.landing);
  classic.start('time', 0);
  assert.equal(classic.r.ghost, undefined);
  assert.deepEqual(classic.save.classicTour.ghost[0], ghost);
});

test('All seven modes handle countdown, steering plus brake, pause, resume and restart', () => {
  for (const mode of ['career', 'quick', 'time', 'boss', 'chase', 'endless', 'duel']) {
    const game = session(), start = () => mode === 'duel' ? game.duel() : game.start(mode, 0);
    start();
    game.step(480);
    const { r } = game, speed = r.speed, x = r.x;
    game.press('KeyD', true);
    game.press('KeyS', true);
    game.step(24);
    assert.ok(r.z > 0 && r.speed < speed && r.x > x, mode);
    game.pause();
    const z = r.z;
    game.step(30);
    assert.equal(r.z, z);
    game.resume();
    game.step(65);
    assert.ok(r.z > z && !r.braking && Math.abs(r.steer) < .01);
    start();
    assert.notEqual(game.r, r);
    assert.ok(game.r.t < 0 && !game.r.damage && !game.r.jumps && !game.r.airborne && !game.r.speed);
  }
});

test('The real frame accumulator finishes identically at 30, 60 and 120 Hz', t => {
  function run(hz) {
    const game = ride(38, 155), { r } = game;
    r.traffic.push(car(0, 237, -1.08));
    const inputs = new Map([[24, ['ArrowDown', true]], [36, ['ArrowDown', false]],
      [100, ['KeyW', true]], [120, ['KeyW', false]], [368, ['ArrowLeft', true]],
      [392, ['ArrowLeft', false]], [448, ['ArrowRight', true]], [488, ['ArrowRight', false]]]);
    const sample = () => [r.x, r.z, r.speed, r.damage, r.damageSide, r.jumps, r.rage, r.passes, r.jump, r.spin];
    const log = [];
    for (let frame = 0; frame < 100 * hz && game.state === 'play'; frame++) {
      const command = inputs.get(game.ticks);
      if (command) game.press(...command);
      game.animate((frame + 1) * 1000 / hz);
      if (game.state === 'play') assert.equal(game.ticks, (frame + 1) * 120 / hz);
      if (game.ticks % 12 === 0) log.push(sample());
    }
    assert.equal(game.state, 'result');
    assert.ok(r.z >= r.len && r.jumps >= 1 && r.crashAt > 0);
    assert.equal(game.save.records[0], r.t);
    assert.ok(log.some(row => row[4] !== 0) && log.some(row => row[8] > 0));
    return { log, end: sample(), ticks: game.ticks, time: r.t, jumps: game.save.jumps, coins: game.save.coins };
  }
  const baseline = run(120);
  for (const hz of [30, 60]) assert.deepEqual(run(hz), baseline);
  const { ticks, time, jumps, end: [x, z, , damage, side] } = baseline;
  t.diagnostic(JSON.stringify({ ticks, time, x, z, jumps, damage, side }));
});

if(!measuring)test('Manuelles Gas · stehen, beschleunigen, ausrollen, separater Zeitrekord',()=>{
  const game=session();
  game.save.manual=true;
  game.start('time',0);
  Object.assign(game.r,{t:1,next:10000,traffic:[],npc:[]});
  game.step(60);
  assert.equal(game.r.speed,0);
  game.press('KeyG',true);game.step(120);
  const fast=game.r.speed;assert.ok(fast>10);
  game.press('KeyG',false);game.step(60);assert.ok(game.r.speed<fast);
  game.finish();
  assert.equal(game.save.records[0],undefined);
  assert.ok(game.save.manualTour.records[0]>0);
});

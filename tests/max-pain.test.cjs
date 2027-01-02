'use strict';
const assert = require('node:assert/strict');
global.window = global;
global.THREE = {};
for (const name of [
  'last-boarding/mobility',
  'max-pain/story',
  'max-pain/maps',
  'max-pain/game',
  'max-pain/view',
])
  require('../' + name + '.js');
const { Game, navigation, dist, walk, chapters, guns, trace, boom } = Pain;
let seed = 742;
Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
function tick(g, time, opts = {}, dt = 1 / 60) {
  for (let t = 0; t < time - 1e-7; t += dt) g.step(Math.min(dt, time - t), opts);
}
assert.equal(new Set(chapters.flatMap((c) => c.lines).concat(Pain.ending)).size, 117);
for (const dt of [1 / 30, 1 / 60, 1 / 120]) {
  for (const [x, z] of [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]) {
    const g = new Game(1, 1);
    g.map.blocks = [];
    g.p.z = 0;
    g.p.gun = 1;
    g.dive(x, z);
    g.p.yaw = 0.45;
    tick(g, 0.6, { fire: true }, dt);
    assert.equal(g.p.pose, 'fly');
    assert(g.stats.air >= 2);
    assert(g.p.y > 0.5);
    assert(Math.abs(Math.atan2(g.p.x, -g.p.z) - Math.atan2(x, z)) < 0.01);
    assert(g.shots[0].vx > 0);
    tick(g, 0.8, {}, dt);
    assert.equal(g.p.pose, 'slide');
    const d = dist(g.p, { x: 0, z: 0 });
    tick(g, 0.34, {}, dt);
    assert.equal(g.p.pose, 'prone');
    assert(dist(g.p, { x: 0, z: 0 }) > d);
    const shots = g.stats.shots;
    tick(g, 0.2, { fire: true }, dt);
    assert(g.stats.shots > shots);
    tick(g, 0.56, { forward: 1 }, dt);
    assert.equal(g.p.pose, 'walk');
    assert.equal(g.p.y, 0);
  }
}
console.log('24 directional dives at 30/60/120 Hz, midair and prone fire, slide and rise');
{
  // The open left leaf reaches into the room and used to fill half the
  // screen once the camera settled behind a sideways diner landing.
  const g = new Game(2, 0);
  const door = g.map.doors[0];
  g.openDoor(0);
  g.animateDoors(1);
  Object.assign(g.p, { x: door.x - door.w / 2, z: -16.3, pose: 'prone', yaw: 0 });
  assert(boom(g, 3.56, 0).z < door.z - door.w / 2);
  g.p.x = door.x;
  assert(boom(g, 3.56, 0).t > 0.95);
}
{
  const g = new Game(0, 1);
  g.dive(0, -1);
  tick(g, 1.6);
  assert(g.p.z < 1.61);
  const cam = boom(g);
  assert(cam.z < 2 && cam.t < 0.5);
  g.p.z = 0;
  g.p.pose = 'walk';
  g.dive(0, 1, true);
  tick(g, 0.53);
  assert.equal(g.p.pose, 'walk');
  const pane = { x: 0, y: 0, z: -5, w: 10, h: 5, d: 0.01 };
  assert(trace([pane], { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -40 }).target === pane);
  g.p.z = 0;
  g.p.x = 0;
  g.p.energy = 100;
  const t = g.sim;
  tick(g, 2, { slow: true });
  assert(Math.abs(g.sim - t - 0.6) < 0.00001);
  assert(Math.abs(g.p.energy - 56) < 0.01);
  tick(g, 3, { slow: true });
  assert.equal(g.p.energy, 0);
  assert.equal(g.scale, 1);
  const e = g.enemies[0];
  g.damage(e, 40, e);
  assert(g.p.energy > 0);
  g.burst(g.p, 'glass', 400);
  assert.equal(g.effects.length, 128);
  tick(g, 1.5);
  assert.equal(g.effects.length, 0);
}
for (const w of guns) {
  const g = new Game(11, 1);
  g.p.owned = guns.map((a) => a.id);
  g.equip(w.id);
  tick(g, 0.4);
  g.step(1 / 120, { fire: true });
  assert.equal(g.shots.length, w.pellets);
  g.reload();
  tick(g, w.load + (g.warp ? 1.1 : 0.1));
  assert.equal(g.p.ammo[w.id][0], w.mag);
  assert.equal(g.p.ammo[w.id][1], w.mag * 4 - (w.melee ? 0 : 1));
  g.cycle(1);
  assert.equal(g.p.gun, (w.id + 1) % guns.length);
}
console.log('Bullet time, recharge, collision, camera, limits, 26 weapons / switching / reload');
{
  const g = new Game(0, 1);
  g.phase = 2;
  g.openDoor(0);
  g.openDoor(1);
  const door = g.map.doors[0],
    e = g.enemies[0];
  g.sensors(4);
  assert(!door.gone);
  e.x = door.x;
  e.z = door.z - 1.6;
  g.sensors(0.01);
  assert(door.gone);
  const lift = new Game(9, 1);
  lift.phase = 2;
  lift.p.x = lift.map.items[1].x;
  lift.p.z = -30.9;
  lift.use();
  assert.equal(lift.p.y, 3);
  assert(walk(lift.map.blocks, lift.p.x, lift.p.z));
  for (let difficulty = 0; difficulty < 4; difficulty++) {
    const events = [],
      run = new Game(0, difficulty, (t) => events.push(t));
    run.p.hp = 22;
    run.heal();
    assert.equal(run.p.hp, 22);
    assert.equal(run.p.med, 2);
    tick(run, 1);
    assert(Math.abs(run.p.hp - 49) < 1e-6);
    const restored = new Game(0, difficulty, () => {}, {}, run.snapshot());
    tick(restored, 1);
    assert(Math.abs(restored.p.hp - 76) < 1e-6);
    tick(run, 1);
    assert(Math.abs(run.p.hp - 76) < 1e-6);
    run.heal();
    run.heal();
    assert.equal(run.p.med, 1);
    assert(Math.abs(run.p.healing - 24) < 1e-6);
    run.shots.push({
      x: 0,
      y: 1,
      z: run.p.z - 1,
      vx: 0,
      vy: 0,
      vz: 50,
      life: 1,
      gun: 0,
      enemy: true,
      damage: 100,
    });
    run.step(0.05);
    assert.equal(run.p.hp, 0);
    assert(events.includes('dead'));
  }
}
console.log('Door sensor, office lift, healing and death callbacks');
// Find a reachable interaction cell, including the occlusion check used in play.
function pathTo(g, item) {
  const m = g.map,
    p = g.p,
    field = navigation(m, p),
    target = m.items[item],
    start = { x: p.x, z: p.z };
  let best = Infinity,
    finish = -1;
  for (let i = 0; i < field.next.length; i++) {
    if (field.next[i] < 0) continue;
    const point = field.point(i);
    if (dist(point, target) > 4.9) continue;
    Object.assign(p, point);
    p.y = m.height(p.z);
    if (g.nearest === target && dist(point, start) < best) {
      best = dist(point, start);
      finish = i;
    }
  }
  Object.assign(p, start);
  p.y = m.height(p.z);
  assert(finish >= 0, 'unreachable ' + m.theme + ' #' + item);
  const path = [];
  while (field.next[finish] !== finish) {
    path.unshift(field.point(finish));
    finish = field.next[finish];
  }
  path.unshift(field.point(finish));
  return path;
}
function walkTo(g, i) {
  for (const cell of pathTo(g, i)) {
    const p = g.p;
    Pain.move(g.map.blocks, p, cell.x - p.x, cell.z - p.z);
    p.y = g.map.height(p.z);
    assert(dist(p, cell) < 0.01, 'blocked ' + g.map.theme + ' ' + JSON.stringify(cell));
  }
  assert.equal(g.nearest, g.map.items[i]);
  if (g.index === 6 && i === 4) {
    const target = g.map.items[i];
    g.p.yaw = Math.atan2(target.x - g.p.x, g.p.z - target.z);
    tick(g, 2.1);
    assert(g.progress.observed);
  }
  g.use();
  if (g.progress.waiting) tick(g, 3.1);
}
function boardTrain(g) {
  assert(g.arriving);
  tick(g, 2.7);
  assert(!g.arriving);
  for (let z = -9; z >= -26; z--) {
    Pain.move(g.map.blocks, g.p, -g.p.x, z - g.p.z);
    g.step(1 / 60);
  }
  assert(g.progress.chased);
}
let total = 0,
  stats;
for (let i = 0; i < 12; i++) {
  const events = [],
    emit = (t) => events.push(t);
  let g = new Game(i, 0, emit, { stats });
  assert.equal(g.active.length, 0);
  for (const e of g.enemies) assert(walk(g.map.blocks, e.x, e.z, 0.36), 'embedded enemy ' + i + ' ' + e.kind);
  for (let j = 0; j < 2; j++) {
    if (j === 1 && [0, 2, 6].includes(i)) walkTo(g, 4);
    walkTo(g, j);
    if (i === 3 && !j) boardTrain(g);
    assert.equal(g.phase, j + 1);
    if (i || j) assert(g.active.length >= 1);
    const checkpoint = g.snapshot();
    g = new Game(i, 0, emit, {}, checkpoint);
    assert.equal(g.phase, j + 1);
    assert(g.map.doors[j].unlocked);
    tick(g, 0.2, { slow: true });
    for (const e of g.active) {
      assert(walk(g.map.blocks, e.x, e.z, 0.36));
      // Isolate each encounter for route tests. Bullet damage is exercised below.
      g.damage(e, 500, e);
      total++;
    }
    g.step(1 / 60); // Commit the checkpoint after resolving remaining projectiles.
  }
  if (!g.has(4)) walkTo(g, 4);
  if (i === 0) walkTo(g, 5);
  assert(g.has(4), 'missing lead ' + i);
  assert.equal(g.compare(4, 4), false);
  assert(g.compare(4, chapters[i].lead.pair), 'missing pair ' + i);
  assert(g.linked);
  walkTo(g, 3);
  walkTo(g, 2);
  tick(g, 4);
  assert(events.includes('next'));
  assert(events.includes('event'));
  assert(events.includes('secret'));
  assert(events.filter((e) => e === 'checkpoint').length >= 4);
  assert.equal(g.stats.found.length, i + 1);
  stats = g.stats;
  if (i >= 2) assert(g.p.owned.includes(11));
  if (i >= 4) assert(g.p.owned.includes(25));
  if (i >= 6) assert(g.p.owned.includes(24));
  if (i >= 9) assert(g.p.owned.includes(23));
}
console.log(
  'All 12 routes, 24 encounters, ' + total + ' hostile starts, 12 events/secrets, checkpoint round trips',
);
{
  const g = new Game(0, 1);
  g.phase = 1;
  g.map.doors[0].gone = true;
  g.p.x = 0;
  g.p.z = -12;
  g.p.pitch = -0.02;
  const e = g.enemies[0];
  e.x = 0.22;
  e.z = -17;
  g.p.energy = 0;
  tick(g, 0.65, { fire: true });
  assert(e.hp <= 0);
  assert(g.stats.kills === 1);
  assert(g.p.energy > 0);
  const prop = g.map.blocks.find((b) => b.kind === 'glass');
  g.impact(prop, prop);
  assert(prop.gone);
  const save = g.snapshot(),
    other = new Game(0, 1, () => {}, {}, save);
  assert(other.map.blocks[prop.id].gone);
  assert(other.enemies[0].hp <= 0);
}
console.log('Live projectile kill, destructible pane and save restoration');

// MP_PLAYTHROUGH. A deterministic input driver. No teleporting, damage calls,
// ammo grants, cleared doors or modified health in this second campaign.
function pilot(g) {
  const dt = 1 / 30,
    p = g.p,
    m = g.map;
  let route = [],
    previous = '',
    age = 0,
    stuck = 0;
  for (let step = 0; step < 30 * 160 && !g.complete; step++) {
    if (g.ending) {
      g.step(dt);
      continue;
    }
    const enemies = g.active.sort((a, b) => dist(a, p) - dist(b, p));
    const visible = enemies.filter((e) => {
      const a = { x: p.x, y: p.y + 1.36, z: p.z },
        v = { x: e.x - a.x, y: e.y + 1.12 - a.y, z: e.z - a.z };
      return !trace(m.blocks, a, v, 0.105).target;
    })[0];
    if (p.hp < 55) g.heal();
    if (g.arriving || g.progress.waiting) {
      g.step(dt);
      continue;
    }
    if (g.index === 3 && g.phase === 1 && !g.progress.chased && p.z < -8) {
      p.yaw = Math.atan2(-p.x, 28 + p.z);
      g.step(dt, { forward: 1 });
      continue;
    }
    if (!enemies.length && g.nearest === m.items[g.required]) {
      if (g.index === 6 && g.required === 4 && !g.progress.observed) {
        p.yaw = Math.atan2(m.items[4].x - p.x, p.z - m.items[4].z);
        g.step(dt);
        continue;
      }
      g.use();
      route = [];
      continue;
    }
    if (visible) {
      const r = dist(p, visible),
        angle = Math.atan2(visible.x - p.x, p.z - visible.z);
      p.yaw = angle - Math.asin(Math.min(0.88, 0.22 / Math.max(0.23, r)));
      p.pitch = Math.atan2(visible.y + 1.12 - p.y - 1.41, r);
      if (p.gun === 1 || p.gun === 6 || p.gun === 10) g.equip(0);
      g.step(dt, { fire: true, slow: p.energy > 10, forward: r < 1.9 ? -0.8 : 0 });
      route = [];
    } else {
      const goal = enemies[0],
        tag = goal ? goal.id + '/' + Math.round(goal.x) + '/' + Math.round(goal.z) : 'goal' + g.phase;
      if (!route.length || tag !== previous || age > 45) {
        previous = tag;
        age = 0;
        if (!goal) route = pathTo(g, g.required);
        else {
          const field = navigation(m, goal);
          let v = field.cell(p.x, p.z);
          route = [];
          while (field.next[v] >= 0 && field.next[v] !== v) {
            v = field.next[v];
            route.push(field.point(v));
          }
          if (!route.length) route.push(field.toward(p));
        }
      }
      age++;
      while (route.length > 1 && dist(p, route[0]) < 0.25) route.shift();
      const q = route[0];
      p.yaw = Math.atan2(q.x - p.x, p.z - q.z);
      p.pitch = 0;
      const x = p.x,
        z = p.z;
      g.step(dt, { forward: 1, walk: dist(q, p) < 0.4 });
      stuck = Math.hypot(p.x - x, p.z - z) < 0.001 ? stuck + 1 : 0;
      if (stuck > 10) {
        g.step(0.16, { side: Math.sign(Math.sin(step)) });
        stuck = 0;
        route = [];
      }
    }
  }
  assert(
    g.complete && p.hp > 0,
    JSON.stringify({
      level: g.index + 1,
      phase: g.phase,
      hp: p.hp,
      x: p.x,
      z: p.z,
      remaining: g.active.map((e) => [e.kind, e.hp, e.x, e.z]),
      gun: p.gun,
      shots: g.stats.shots,
    }),
  );
}
let run;
for (let i = 0; i < 12; i++) {
  const g = new Game(i, 0, () => {}, { stats: run });
  pilot(g);
  run = g.stats;
  console.log('Live chapter', i + 1, 'time', g.elapsed.toFixed(1), 'health', g.p.hp.toFixed(0));
}
assert.equal(run.kills, 69);
console.log('Input-driven campaign:', run);

// Fixed input timeline. Verify click buffering even when no full tick elapsed.
function trajectory(hz) {
  const g = new Game(1, 1);
  g.dive(1, -1);
  g.p.gun = 1;
  tick(g, 1.8, { fire: true, slow: true }, 1 / hz);
  return [g.sim, g.p.x, g.p.z, g.p.energy, g.p.pose, g.stats.shots];
}
for (const hz of [15, 24, 30, 60, 90, 144, 240]) assert.deepEqual(trajectory(hz), trajectory(120));
{
  const g = new Game(1, 1);
  g.p.gun = 0;
  g.step(0.001, { tap: true });
  g.step(0.01);
  assert.equal(g.stats.shots, 1);
  g.p.gun = 1;
  g.p.cool = 0;
  g.fire();
  assert.equal(g.p.hand, -1);
  assert(g.effects.some((f) => f.kind === 'shell' && f.vx < 0));
  g.p.cool = 0;
  g.fire();
  assert.equal(g.p.hand, 1);
  for (const state of ['roll', 'rise']) {
    g.pose(state);
    g.p.safe = 0.39;
    g.shots = [
      { x: g.p.x, y: g.p.y + 0.3, z: g.p.z, vx: 0, vy: 0, vz: 6, life: 1, gun: 0, enemy: true, damage: 95 },
    ];
    g.step(0.02);
    assert.equal(g.p.hp, 100);
  }
}
for (const id of [12, 13]) {
  const g = new Game(1, 0);
  g.phase = 1;
  g.p.gun = id;
  const e = g.enemies[0];
  Object.assign(e, { x: 0, z: g.p.z - 1.4 });
  const slab = { x: 0, y: 0, z: g.p.z - 0.55, w: 6, h: 3, d: 0.01 };
  g.map.blocks.push(slab);
  g.fire();
  assert.equal(e.hp, e.max);
  slab.gone = true;
  g.fire();
  assert.equal(e.hp, e.max - guns[id].damage);
  assert.equal(g.shots.length, 0);
  assert.equal(g.p.ammo[id][0], 0);
}
{
  const g = new Game(5, 0);
  g.p.gun = 22;
  g.p.pitch = -0.58;
  g.fire();
  tick(g, 0.25);
  assert.equal(g.fires.length, 1);
  const copy = new Game(5, 0, () => {}, {}, g.snapshot());
  assert.deepEqual(copy.fires, g.fires);
  copy.phase = 1;
  const e = copy.active[0];
  Object.assign(e, { x: copy.fires[0].x, z: copy.fires[0].z - 0.1 });
  tick(copy, 0.21);
  assert(e.hp < e.max);
  tick(copy, 4);
  assert(!copy.fires.length);
}
{
  const g = new Game(1, 0),
    m = g.map;
  walkTo(g, 0);
  const e = g.active[0];
  g.noise(80, m.items[0]);
  assert(e.search && !e.hot);
  const z = e.z;
  tick(g, 0.25);
  assert.notEqual(e.z, z);
  const car = m.blocks.find((b) => b.kind === 'car' && !b.motor);
  g.impact(car, car);
  assert(car.alarm > 0);
  const pipe = m.blocks.find((b) => b.kind === 'pipe');
  g.impact(pipe, pipe);
  tick(g, 0.08);
  assert(g.effects.some((f) => f.kind === 'water'));
  const box = m.blocks.find((b) => b.kind === 'box'),
    start = box.x;
  g.impact(box, box);
  assert.notEqual(box.x, start);
}
{
  const g = new Game(2, 0);
  const table = g.map.blocks.find((b) => b.kind === 'table'),
    child = g.map.blocks.find((b) => b.parent === table.id);
  g.impact(table, table);
  tick(g, 0.55);
  assert.equal(table.tip, 1);
  assert.equal(child.y, 0);
  const copy = new Game(2, 0, () => {}, {}, g.snapshot());
  assert.equal(copy.map.blocks[table.id].tip, 1);
  assert.equal(copy.map.blocks[child.id].y, 0);
  const pane = g.map.blocks.find((b) => b.kind === 'window');
  g.impact(pane, pane);
  assert(pane.gone);
}
{
  const g = new Game(0, 0);
  walkTo(g, 0);
  walkTo(g, 1);
  assert.equal(g.phase, 1, 'a witness or trace must precede the call');
  walkTo(g, 5);
  walkTo(g, 1);
  assert.equal(g.phase, 2);
  assert(g.active.length > 0);
  walkTo(g, 2);
  assert(g.ending > 0 && g.stats.kills === 0);
}
{
  const g = new Game(1, 0);
  walkTo(g, 4);
  walkTo(g, 0);
  walkTo(g, 1);
  // The shortcut bypasses actual danger at the barrier, not a distant sentry.
  Object.assign(g.active[0], { x: 7, z: -48, y: g.map.height(-48), hot: true });
  walkTo(g, 2);
  assert(!g.ending && g.blocked);
  assert(g.compare(4, 0));
  assert(!g.blocked);
  walkTo(g, 2);
  assert(g.ending && !g.stats.kills);
}
{
  const g = new Game(3, 0);
  walkTo(g, 0);
  tick(g, 0.85);
  const restored = new Game(3, 0, () => {}, {}, g.snapshot());
  assert(restored.arriving && !restored.map.doors[0].gone);
  boardTrain(restored);
  assert(restored.map.carriage.parts.filter((b) => b.kind === 'gate').every((b) => b.gone));
}
{
  const g = new Game(4, 0),
    m = g.map;
  walkTo(g, 4);
  walkTo(g, 0);
  assert(g.compare(0, 4));
  Object.assign(g.p, { x: -3.5, z: -17.9 });
  assert.equal(g.nearest, m.roomDoor);
  g.use();
  assert(m.roomDoor.gone);
  walkTo(g, 1);
  assert(m.balcony.gone && walk(m.blocks, -7.55, -m.b));
  Object.assign(g.p, { x: 7, z: -27.7 });
  g.use();
  assert.equal(g.p.y, m.rise);
}
{
  const g = new Game(6, 0);
  walkTo(g, 0);
  walkTo(g, 4);
  walkTo(g, 1);
  assert.equal(g.progress.escape, 12);
  g.progress.escape = 0.2;
  tick(g, 0.25);
  assert(!g.map.shutter.gone);
  assert(g.compare(0, 4));
  assert(g.map.shutter.gone);
}
{
  const g = new Game(10, 0);
  walkTo(g, 0);
  walkTo(g, 4);
  assert(g.compare(0, 4));
  walkTo(g, 1);
  Object.assign(g.p, { x: 0, z: -53 });
  g.use();
  assert.equal(g.progress.waiting, 1);
  g.p.x = 4;
  tick(g, 0.05);
  assert(!g.ending && g.progress.waiting > 0 && g.sendProgress > 0);
  g.p.z = -44;
  tick(g, 0.05);
  assert(!g.ending && !g.progress.waiting && g.sendProgress === 0);
  Object.assign(g.p, { x: 0, z: -53 });
  g.use();
  tick(g, 1.05);
  assert(g.ending);
}
for (const on of [true, false]) {
  const g = new Game(1, 0);
  g.phase = 1;
  g.cameraEnabled = on;
  for (const e of g.active) {
    e.x = 0;
    e.z = -6;
    g.damage(e, 500, e);
  }
  assert.equal(!!g.footage, on);
  g.step(0.05, { side: 1 });
  assert(!g.footage);
}
{
  const twins = new Game(11, 0, () => {}, { challenge: 'twins' });
  assert.deepEqual(twins.p.owned, [0, 1]);
  const dry = new Game(1, 1, () => {}, { challenge: 'dry' });
  dry.p.hp = 15;
  dry.p.med = 3;
  dry.heal();
  assert.equal(dry.p.hp, 15);
  assert.equal(new Game(1, 1, () => {}, {}, dry.snapshot()).challenge, 'dry');
}
let cameraTests = 0;
for (let index = 0; index < 12; index++) {
  const g = new Game(index, 0);
  for (const side of [-1, 1])
    for (const yaw of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      Object.assign(g.p, { x: side * (g.map.w - 0.55), z: 1.47, yaw, shoulder: side, pose: 'walk' });
      g.dive(side, -1);
      for (let j = 0; j < 18; j++) {
        tick(g, 0.095);
        const a = boom(g);
        assert(walk(g.map.blocks, g.p.x, g.p.z, 0.38), 'dive clipped ' + index);
        assert(a.x < g.map.w && a.x > -g.map.w && a.z < 2 && a.y > g.map.height(a.z));
        assert(!trace(g.map.blocks, a, { x: 0, y: 0, z: 0 }, 0.03).target, 'camera clipped ' + index);
        cameraTests++;
      }
    }
}
console.log(
  'Alternative routes, mission gates, observation, protection, effects, challenges and',
  cameraTests,
  'camera samples passed',
);

// A tight passage is a different case from the perimeter. Sweep both
// shoulders at steep pitch inside the train, bedroom, office and hotel.
let interiors = 0;
for (const [index, x, z] of [
  [0, -1.35, -19],
  [3, 1.1, -17],
  [4, -1.9, -18],
  [9, 0.67, -30],
]) {
  const g = new Game(index, 1);
  g.phase = 1;
  g.progress.trainAt = -4;
  g.syncScenery();
  Object.assign(g.p, { x, z });
  assert(walk(g.map.blocks, x, z));
  for (const shoulder of [-1, 1])
    for (let j = 0; j < 24; j++)
      for (const pitch of [-1.1, 0, 0.9]) {
        Object.assign(g.p, { shoulder, pitch, yaw: (Math.PI * j) / 12 });
        const cam = boom(g);
        assert(!trace(g.map.blocks, cam, { x: 0, y: 0, z: 0 }, 0.02).target);
        assert(cam.y >= g.map.height(cam.z) + 0.23);
        if (index === 3 && Math.abs(cam.x) < 2.6) assert(cam.y < 3);
        interiors++;
      }
}
{
  const g = new Game(1, 1);
  g.phase = 2;
  const vehicle = g.map.traffic;
  Object.assign(g.p, { x: 0, z: vehicle.z });
  for (let j = 0; j < 300; j++) {
    g.environment(1 / 120);
    assert(walk(g.map.blocks, g.p.x, g.p.z));
  }
  const at = vehicle.x;
  g.environment(0.1);
  assert.equal(vehicle.x, at);
  g.p.z += 3;
  g.environment(0.1);
  assert(vehicle.x > at);
}
console.log(interiors, 'interior camera samples and braking traffic passed');
// MP_INPUT_CLOCKS. Transient requests survive fractional frames only in this run.
{
  const g = new Game(0, 0),
    p = g.p;
  const start = [p.x, p.y, p.z, p.pose, g.stats.dives];
  g.toggleTime();
  tick(g, 2, {}, 1 / 240);
  assert.deepEqual([p.x, p.y, p.z, p.pose, g.stats.dives], start);
  assert(Math.abs(g.sim - 0.6) < 1e-8 && Math.abs(p.energy - 56) < 1e-8);
  tick(g, 0.25, { slow: true });
  assert(Math.abs(p.energy - 50.5) < 1e-8);
  g.toggleTime();
  tick(g, 0.25, { slow: true });
  assert.equal(g.clock, 'manual');
  tick(g, 0.1);
  assert.equal(g.scale, 1);
  g.warp = 0.5;
  g.toggleTime();
  const energy = p.energy;
  tick(g, 0.25);
  assert.equal(g.clock, 'special');
  assert.equal(p.energy, energy);
  g.dive(1, 0);
  tick(g, 0.5);
  assert.equal(p.energy, energy);
  assert.equal(g.clock, 'dive');
  g.toggleTime();
  tick(g, 1);
  assert.equal(g.scale, 1);
  p.energy = 1;
  g.toggleTime();
  tick(g, 0.1, { slow: true });
  assert(!g.timeSwitch && !p.energy);
  g.collect(3);
  tick(g, 0.1, { slow: true });
  assert.equal(g.scale, 1);
  tick(g, 0.1);
  tick(g, 0.1, { slow: true });
  assert.equal(g.scale, 0.3);
  g.clearInput();
  assert(!g.timeSwitch && !g.manual);
}
{
  const g = new Game(0, 0),
    p = g.p;
  g.jump();
  tick(g, 0.4, { fire: true });
  assert(Math.abs(p.y - 0.8) < 0.001 && p.z === -1.56 && g.stats.shots && g.scale === 1);
  g.jump();
  tick(g, 0.45);
  assert.equal(p.pose, 'walk');
  assert.equal(g.stats.jumps, 1);
  g.jump();
  tick(g, 0.75);
  g.dive(1, 0, true);
  tick(g, 0.1, { fire: true });
  assert.equal(p.pose, 'roll');
  const n = g.stats.shots;
  tick(g, 0.25, { fire: true });
  assert.equal(p.safe, 0);
  assert.equal(g.stats.shots, n);
  g.shots.push({ x: p.x, y: 0.45, z: p.z, vx: 0, vy: 0, vz: 4, life: 1, enemy: true, gun: 0, damage: 15 });
  tick(g, 0.02);
  assert.equal(p.hp, 85);
  tick(g, 0.25);
  assert.equal(p.pose, 'walk');
  assert.equal(g.stats.rolls, 1);
}
for (const tagged of [true, false]) {
  const g = new Game(0, 0),
    p = g.p;
  const obstacle = { x: 0, z: -4.4, y: 0, w: 3, d: 0.28, h: 0.47, support: tagged };
  g.map.blocks = [obstacle];
  tick(g, 0.25, { forward: 1 });
  g.jump();
  tick(g, 1, { forward: 1 });
  assert.equal(p.z < -5, tagged);
  assert.equal(p.pose, 'walk');
  assert.equal(p.y, 0);
}
console.log(
  'Manual time, priority, depletion, jump, buffered roll, vulnerable recovery and clearance passed',
);

// A wall stops only the normal component of a diagonal dive.
for (const side of [0, 1]) {
  const g = new Game(0, 0);
  g.map.blocks = [{ x: 0, y: 0, z: -2.06, w: 12, h: 4, d: 0.2 }];
  g.dive(side, 1);
  g.p.yaw = Math.PI / 2;
  tick(g, 0.1);
  assert.equal(g.p.vz, 0);
  assert(g.p.brace > 0 && g.p.z >= -1.57);
  if (side) assert(Math.abs(g.p.x - (8.3 * 0.52 * 0.1) / Math.SQRT2) < 0.001 && g.p.pose === 'fly');
  else assert(g.p.pose === 'slide' && !g.p.y);
}
{
  // The camera sees over the wall and the arm reaches past the near plane.
  // The projectile still has to hit the wall first.
  const g = new Game(0, 0);
  const wall = { kind: 'wall', x: 0, y: 0, z: -2.1, w: 4, h: 1.65, d: 0.18 };
  g.map.blocks = [wall];
  g.eye = { x: 0.8, y: 2.1, z: 0 };
  g.muzzle = () => ({ x: 0.25, y: 1.4, z: -2.45 });
  g.p.pitch = 0;
  g.fire();
  assert(g.shots[0].z > wall.z + wall.d / 2);
  g.bullets(0.05);
  assert.equal(g.marks.length, 1);
  assert.equal(g.shots.length, 0);
}
console.log('Frontal impact, glancing wall and obstructed muzzle passed');

// MP_REPLAY. Mid-action saves must resume the same pose, not restart a timer.
function roundtrip(g) {
  const save = g.snapshot();
  const loaded = new Game(g.index, g.difficulty, () => {}, {}, save);
  assert.equal(save.version, 1);
  assert.equal(save.state.edition, 4);
  assert.deepEqual(loaded.snapshot().state, save.state);
  assert(!loaded.timeSwitch && !loaded.manual && !loaded.buffer);
  return loaded;
}
{
  let g = roundtrip(new Game(2, 0));
  g.nav = g.searchField = {};
  g.impact(g.map.flankPane, g.map.flankPane);
  assert(!g.nav && !g.searchField && g.map.flankPane.gone);
  g = roundtrip(g);
  const id = g.map.tableFour.id,
    bottle = g.map.blocks.find((o) => o.parent === id);
  const z = bottle.z;
  g.impact(g.map.tableFour, g.map.tableFour);
  tick(g, 0.15);
  assert(bottle.z < z && bottle.y > 0);
  g = roundtrip(g);
  tick(g, 0.4);
  const plate = g.map.tableFour;
  assert.equal(plate.tip, 1);
  assert(Math.abs(plate.d - 0.144) < 1e-6 && Math.abs(plate.h - 1.3) < 1e-6);
  const shot = (x) => ({ x, y: 0.55, z: -17, vx: 0, vy: 0, vz: -80, life: 1, gun: 0, damage: 23 });
  const victim = g.enemies[0];
  Object.assign(victim, { x: 2, z: -21 });
  g.shots.push(shot(2));
  g.bullets(0.08);
  assert.equal(victim.hp, victim.max);
  assert.equal(plate.hp, 2);
  victim.x = 3.14;
  g.shots.push(shot(victim.x));
  g.bullets(0.08);
  assert.equal(victim.hp, victim.max - 23);
  roundtrip(g);
  for (let i = 0; i < 2; i++) g.impact(plate, plate);
  assert(plate.gone);
  roundtrip(g);
}
{
  let g = new Game(0, 0);
  g.jump();
  tick(g, 0.38);
  g = roundtrip(g);
  tick(g, 0.52);
  assert.equal(g.p.pose, 'walk');
  g.dive(1, 0, true);
  tick(g, 0.09);
  g = roundtrip(g);
  assert(g.p.safe < 0.13);
  tick(g, 0.48);
  assert.equal(g.p.safe, 0);
  g.toggleTime();
  g.dive(-1, 0);
  tick(g, 0.6, { fire: true });
  const x = g.p.x;
  g = roundtrip(g);
  g.p.yaw += Math.PI / 2;
  tick(g, 0.8, { fire: true });
  assert(g.p.x < x - 2 && Math.abs(g.p.z + 1.56) < 0.001 && g.p.pose === 'slide');
}
{
  const g = new Game(1, 0);
  g.p.energy = 0;
  g.dive(0.3, 0.7);
  tick(g, 0.1);
  assert.equal(g.clock, 'dive');
  assert(Math.abs(Math.atan2(g.p.vx, -g.p.vz) - Math.atan2(0.3, 0.7)) < 1e-10);
  const low = g.map.blocks.find((b) => b.support);
  Object.assign(g.p, { x: low.x, z: low.z, y: low.h, pose: 'walk', vx: 0, vy: 0, vz: 0 });
  const r = roundtrip(g);
  tick(r, 0.3);
  assert.equal(r.p.y, low.h);
  const obstacle = r.map.blocks[low.id];
  while (!obstacle.gone) r.impact(obstacle, obstacle);
  tick(r, 0.5);
  assert.equal(r.p.y, 0);
}
for (let i = 0; i < 12; i++) {
  const g = new Game(i, 0),
    gate = g.map.doors[0];
  Object.assign(g.p, { x: gate.x, z: gate.z + 1.08 });
  g.jump();
  tick(g, 1.1, { forward: 1, run: true });
  assert(g.p.z > gate.z && g.phase === 0, 'locked jump in ' + i);
}
{
  const g = new Game(3, 0);
  walkTo(g, 4);
  walkTo(g, 0);
  assert(g.compare(4, 0));
  assert(g.arriving);
  tick(g, 2.7);
  assert(g.map.carriage.early.gone && !g.progress.chased);
  assert(!g.map.carriage.gap.gone);
  assert(walk(g.map.blocks, 2.65, -16));
  g.damage(g.enemies[0], 999, g.enemies[0]);
  Object.assign(g.p, { x: 4, z: -21 });
  tick(g, 0.05);
  assert(g.progress.platform && g.progress.chased);
  walkTo(g, 1);
  walkTo(g, 2);
  assert(g.ending);
}
{
  const g = new Game(10, 0);
  walkTo(g, 0);
  for (const e of g.active) g.damage(e, 999, e);
  walkTo(g, 1);
  Object.assign(g.p, { x: 0, z: -53 });
  g.use();
  assert.equal(g.progress.waiting, 3);
  g.toggleTime();
  tick(g, 2);
  assert(Math.abs(g.progress.waiting - 2.4) < 1e-7);
  g.p.x = 3.12;
  tick(g, 0.1);
  assert(Math.abs(g.progress.waiting - 2.37) < 1e-7);
  g.p.z = -44;
  tick(g, 0.1);
  assert(!g.progress.waiting && !g.ending);
}
{
  const cues = [],
    g = new Game(0, 0, (k, v) => {
      if (k === 'whizz') cues.push(v);
    });
  g.shots.push({ x: 0.72, y: 1.34, z: -3, vx: 0, vy: 0, vz: 24, gun: 0, life: 2, enemy: true, damage: 9 });
  tick(g, 0.12);
  assert.deepEqual(cues, [1]);
}
{
  const cues = [];
  const g = new Game(11, 0, (kind, name) => {
    if (kind === 'sound' && name === 'shutdown') cues.push(name);
  });
  walkTo(g, 0);
  walkTo(g, 4);
  walkTo(g, 1);
  const bot = g.active.find((e) => e.kind === 'B');
  assert(bot && g.compare(4, 1));
  assert(bot.offline && !bot.hp && !g.active.includes(bot));
  assert(!g.compare(4, 1));
  assert.deepEqual(cues, ['shutdown']);
  assert(roundtrip(g).enemies[bot.id].offline);
}
console.log(
  'Edition 4, table face and edge, falling supports, mission barriers, express, antenna, shutdown and fly-by passed',
);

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
    tick(g, 0.58, {}, dt);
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
  const g = new Game(0, 1);
  g.dive(0, -1);
  tick(g, 1.6);
  assert(g.p.z < 1.61);
  const cam = boom(g);
  assert(cam.z < 2 && cam.t < 0.5);
  g.p.z = 0;
  g.p.pose = 'walk';
  g.dive(0, 1, true);
  tick(g, 1.1);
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
  g.step(0.001, { fire: true });
  assert.equal(g.shots.length, w.pellets);
  g.reload();
  tick(g, w.load + 0.1);
  assert.equal(g.p.ammo[w.id][0], w.mag);
  assert.equal(g.p.ammo[w.id][1], w.mag * 4 - 1);
  g.cycle(1);
  assert.equal(g.p.gun, (w.id + 1) % 12);
}
console.log('Bullet time, recharge, collision, camera, limits, 12 magazines / switching / reload');
{
  const g = new Game(0, 1);
  g.phase = 1;
  g.openDoor(0);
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
  lift.p.x = -5;
  lift.p.z = -30.9;
  lift.use();
  assert.equal(lift.p.y, 3);
  assert(walk(lift.map.blocks, lift.p.x, lift.p.z));
  for (let difficulty = 0; difficulty < 4; difficulty++) {
    const events = [],
      run = new Game(0, difficulty, (t) => events.push(t));
    run.p.hp = 22;
    run.heal();
    assert.equal(run.p.hp, 76);
    assert.equal(run.p.med, 2);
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
  g.use();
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
    walkTo(g, j);
    assert.equal(g.phase, j + 1);
    assert(g.active.length >= 1);
    const checkpoint = g.snapshot();
    g = new Game(i, 0, emit, {}, checkpoint);
    assert.equal(g.phase, j + 1);
    assert(g.map.doors[j].gone);
    tick(g, 0.2, { slow: true });
    for (const e of g.active) {
      assert(walk(g.map.blocks, e.x, e.z, 0.36));
      // Isolate each encounter for route tests. Bullet damage is exercised below.
      g.damage(e, 500, e);
      total++;
    }
    g.step(1 / 60); // Commit the checkpoint after resolving remaining projectiles.
  }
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
    if (!enemies.length && g.nearest === m.items[g.phase]) {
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
        if (!goal) route = pathTo(g, g.phase);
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

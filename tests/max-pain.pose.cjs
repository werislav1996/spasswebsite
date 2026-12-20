'use strict';
// Measure the rendered joints independently of the simulation. Only GPU work is omitted.
const assert = require('node:assert/strict');
global.window = global;
for (const file of [
  'assets/cast/three.min',
  'last-boarding/mobility',
  'max-pain/story',
  'max-pain/maps',
  'max-pain/game',
  'max-pain/actors',
])
  require('../' + file + '.js');
const { Game, hitbox, guns, playerPose, motion } = Pain;
const dt = 1 / 120;
const close = (a, b, eps = 1e-8) => assert(Math.abs(a - b) < eps, a + ' != ' + b);
const world = (node) => node.getWorldPosition(new THREE.Vector3());
function group(parent) {
  const node = new THREE.Group();
  parent?.add(node);
  return node;
}
function part(parent, x, y, z, w, h, d) {
  const node = group(parent);
  node.position.set(x, y, z);
  node.scale.set(w, h, d);
  return node;
}
// The curved portrait in view.js fits the front half of this ellipsoid.
const face = (p, name, x, y, z, w, h) => part(p, x, y + 0.014, z + 0.152, w, h, 0.304);
const rig = Pain.actor({ group, box: part, oval: part, bar: part, face });
function pose(p) {
  rig.pose(p);
  const head = world(rig.head);
  const chest = rig.chest.localToWorld(new THREE.Vector3(0, 0.34, 0));
  const target = playerPose(p);
  for (const k of ['x', 'y', 'z']) {
    close(head[k], target.head[k]);
    close(chest[k], target.chest[k]);
  }
  return { head, chest };
}
// Support distance of each rotated ellipsoid, including ears and hair. Test the
// near half-space so even jumping completely through a thin wall would fail.
function contour(axis, sign = 1) {
  const row = 'xyz'.indexOf(axis);
  rig.head.updateWorldMatrix(true, true);
  return Math.max(
    ...rig.head.children.map((part) => {
      const m = part.matrixWorld.elements;
      return sign * m[12 + row] + 0.5 * Math.hypot(m[row], m[4 + row], m[8 + row]);
    }),
  );
}
function advance(g, n, input = {}) {
  for (let i = 0; i < n; i++) g.step(dt, input);
}
function fixture(events = []) {
  const g = new Game(0, 0, (event, name, amount) => {
    if (event === 'sound') events.push({ name, amount });
  });
  g.combatSeed = 42;
  return g;
}
function incoming({ x, y, z }) {
  return { x, y, z: z - 1.4, vx: 0, vy: 0, vz: 84, enemy: true, damage: 9, gun: 0, life: 1 };
}
function probe(g, point, damage) {
  const before = g.p.hp;
  g.shots = [incoming(point)];
  for (let i = 0; i < 4; i++) g.bullets(dt);
  const lost = before - g.p.hp;
  assert.equal(lost, damage, g.p.pose + ' at ' + JSON.stringify(point));
  if (damage) assert.equal(g.shots.length, 0);
  g.p.hp = before;
  g.p.hurt = 0;
  g.shots = [];
  return lost;
}

for (const duck of [false, true]) {
  const g = fixture(),
    p = g.p;
  p.duck = duck;
  assert.equal(p.safe, 0);
  const { head, chest } = pose(p),
    top = contour('y');
  close(hitbox(p).h, duck ? 1.15 : 1.86);
  if (duck) assert(top <= hitbox(p).h, 'duck must keep the low cover profile');
  const headDamage = probe(g, head, 9);
  probe(g, chest, 9);
  const controlDamage = probe(g, { ...head, y: 0.88 }, 9);
  probe(g, { ...head, y: top + 0.08 }, 0);
  probe(g, { ...head, y: 1.362 }, duck ? 0 : 9);
  const wall = { kind: 'wall', x: head.x, y: 0, z: head.z - 0.58, w: 2, h: 1.2, d: 0.02 };
  g.map.blocks.push(wall);
  probe(g, head, duck ? 0 : 9);
  wall.h = 2.2;
  probe(g, head, 0);
  assert.equal(g.marks.length, duck ? 2 : 1);
  console.log(duck ? 'duck' : 'stand', { head: head.y, top, headDamage, controlDamage });
}
{
  const g = fixture();
  g.p.duck = true;
  g.map.blocks = [{ overhead: true, x: 0, y: 1.2, z: -3, w: 8, h: 1, d: 8 }];
  assert(Pain.walk(g.map.blocks, 0, -3) && !Pain.clearBody(g.map, { ...g.p, duck: false }, 0, -3));
  for (let i = 1; i <= 96; i++) {
    g.step(dt, { forward: 1 });
    const { head } = pose(g.p);
    assert(contour('y') <= 1.2, 'walking under low cover');
    close(Math.min(...rig.legs.map(({ foot }) => world(foot).y)), 0.148, 0.02);
    if (i % 8 === 0) probe(g, head, 9);
  }
  assert(g.p.z < -3);
}

// Fire in both directions through the same tabletop. Each face must stop
// one round, and a parallel lane outside its edge must remain open.
{
  const g = new Game(2, 0),
    b = g.map.tableFour,
    e = g.enemies[0];
  g.impact(b, b);
  g.environment(0.19);
  const under = { x: b.x, y: 0.32, z: b.z + 2 },
    delta = { x: 0, y: 0, z: -4 };
  assert(Pain.segment(under, delta, b) < 1 && !Pain.trace([b], under, delta).target);
  g.environment(0.25);
  assert.equal(b.tip, 1);
  g.map.blocks = [b];
  g.enemies = [e];
  Object.assign(g.p, { y: 0, z: b.z + 1.7, duck: true });
  Object.assign(e, { y: 0, z: b.z - 1.7, hot: true });
  for (const blocked of [true, false]) {
    g.p.x = e.x = blocked ? b.x : b.x + b.w / 2 + 0.2;
    const hp = b.hp,
      point = pose(g.p).head;
    for (const enemy of [true, false]) {
      const target = enemy ? g.p : e,
        before = target.hp;
      g.shots = [{ ...incoming(point), enemy, z: (enemy ? e : g.p).z, vz: enemy ? 84 : -84 }];
      g.bullets(0.06);
      assert.equal(before - target.hp, blocked ? 0 : 9);
      assert.equal(g.shots.length, 0);
    }
    assert.equal(hp - b.hp, blocked ? 2 : 0);
  }
}

// Exercise the real hand transforms with a camera that sees over the wall.
// Only one of the two barrels crosses this narrow obstacle.
for (const side of [-1, 1]) {
  const g = fixture(),
    p = g.p;
  p.gun = 1;
  p.pitch = 0;
  p.ammo[1][0] = side === -1 ? 26 : 25;
  const b = { kind: 'wall', x: side * 0.21, y: 0, z: p.z - 0.55, w: 0.24, d: 0.02, h: 1.8 };
  const near = b.z + b.d / 2;
  g.map.blocks = [b];
  g.eye = { x: 0, y: 2.1, z: p.z + 1 };
  g.muzzle = (s) => {
    rig.pose({ ...p, kick: 0 });
    return rig.arms[s > 0 ? 1 : 0].hand.localToWorld(new THREE.Vector3(0, 0.108, -guns[p.gun].length));
  };
  for (const blocked of [true, false]) {
    g.fire();
    const shot = g.shots[0];
    assert.equal(p.hand, blocked ? side : -side);
    assert.equal(shot.z > near, blocked);
    rig.pose(p, g.map.blocks);
    const arm = rig.arms[p.hand > 0 ? 1 : 0];
    assert(arm.flash.visible && !rig.arms[p.hand > 0 ? 0 : 1].flash.visible);
    const flash = world(arm.flash);
    for (const k of ['x', 'y', 'z']) close(flash[k], shot[k]);
    const tip = arm.hand.localToWorld(new THREE.Vector3(0, 0.108, -guns[p.gun].length));
    assert.equal(tip.z > near, blocked);
    if (blocked) {
      const m = arm.flash.matrixWorld.elements;
      assert(flash.z - 0.5 * Math.hypot(m[2], m[6], m[10]) > near);
    }
    g.bullets(0.035);
    assert.equal(g.shots.length, blocked ? 0 : 1);
    assert.equal(g.marks.length, 1);
    assert(g.marks[0].z >= near && g.marks[0].z < near + 0.05);
  }
}

function wall(axis, position) {
  const w = { kind: 'wall', x: 0, y: 0, z: 0, w: 24, h: 3.5, d: 24 };
  w[axis] = position;
  w[axis === 'x' ? 'w' : 'd'] = 0.012;
  return w;
}
function contact(name, side, forward, blocks, slow = false) {
  const sounds = [],
    g = fixture(sounds),
    p = g.p;
  if (blocks) {
    g.map.blocks = blocks;
    p.z = 0;
  } else {
    const wall = g.map.blocks.find(
      (b) => b.kind === 'wall' && Math.abs(b.x - b.w / 2 - 5.82) < 1e-6 && Math.abs(b.z - p.z) < b.d / 2,
    );
    assert(wall, 'Wiedikon east wall');
    close(wall.x + wall.w / 2, 6.08);
    blocks = [wall];
  }
  const visited = new Set();
  if (slow) g.toggleTime();
  g.dive(side, forward);
  let minimum = Infinity,
    last,
    gliding = false,
    slide = 0;
  for (let tick = 1; tick <= 720; tick++) {
    const before = { x: p.x, z: p.z, pose: p.pose };
    if (tick > 220 && tick <= 400) p.yaw += Math.PI / 90;
    g.step(dt);
    if (before.pose === 'slide') {
      const travel = Pain.dist(before, p);
      slide += travel;
      close(p.slideDistance, slide);
      if (!travel) assert.equal(p.skid, 0);
    }
    visited.add(p.pose);
    const { head } = pose(p);
    for (const b of blocks) {
      const axis = b.w < b.d ? 'x' : 'z',
        sign = Math.sign(b[axis]);
      const near = Math.abs(b[axis]) - Math.min(b.w, b.d) / 2;
      const gap = near - contour(axis, sign);
      assert(gap >= 0, [name, tick, p.pose, axis, 'head penetration', -gap].join(' '));
      minimum = Math.min(minimum, gap);
      assert((p[axis] - before[axis]) * sign >= -1e-7, name + ' bounced off ' + axis);
    }
    if (p.catchFlight && last) assert(head.distanceTo(last) < 0.18, 'snapped during interrupted ascent');
    if (p.pose === 'prone' && last) assert(head.distanceTo(last) < 0.08, name + ' snapped while turning');
    if (p.pose === 'fly' && p.vx === 0 && Math.abs(p.vz) > 4) gliding = true;
    if (tick === 220 && name === 'Wohnung') {
      assert.equal(p.pose, 'prone');
      console.log('Wiedikon tick 220', { root: p.x, head: head.x, clearance: 5.82 - contour('x') });
    }
    if (p.pose === 'walk') break;
    last = head;
  }
  assert.deepEqual([...visited], ['fly', 'slide', 'prone', 'rise', 'walk']);
  assert(minimum < 0.4, name + ' never approached the wall');
  if (name === 'streifen') assert(gliding, 'lost tangential speed');
  assert.equal(sounds.filter(({ name }) => name.startsWith('skid')).length, slide > 0.001 ? 1 : 0);
  const shoulder = sounds.filter(({ name }) => name === 'shoulder');
  assert.equal(shoulder.length, 1, name + ' contact sounds');
  assert.equal(sounds.filter(({ name }) => name === 'bodyLand').length, 1);
  assert.equal(sounds.filter(({ name }) => /^(wood|tile|concrete|metal)Land$/.test(name)).length, 1);
  console.log(name, 'min clearance (m)', minimum.toFixed(4), 'shoulder', shoulder[0].amount);
  return shoulder[0].amount;
}
const stop = contact('Wohnung', 1, 0);
contact('links', -1, 0, [wall('x', -3.7)]);
contact('früher Kontakt', 1, 0, [wall('x', 1.8)]);
contact('rückwärts', 0, -1, [wall('z', 3.6)]);
contact('Ecke', -1, 1, [wall('x', -3), wall('z', -3)]);
const glance = contact('streifen', 0.5, 1, [wall('x', 1.9)]);
assert(glance > 0 && glance < stop);
contact('Rutschen', 1, 0, [wall('x', 6.85)]);
contact('Zeitlupe', 1, 0, [wall('x', 6.85)], true);

{
  const diner = new Game(2, 0),
    b = diner.map.tableFour;
  diner.impact(b, b);
  diner.environment(0.4);
  b.x = 0;
  b.restZ += -6.85 - b.z;
  b.z = -6.85;
  contact('Tisch vier', 0, 1, [b]);
}
{
  const g = fixture(),
    b = wall('x', 3.25);
  g.map.blocks = [b];
  g.dive(1, 0);
  advance(g, 220);
  const folded = pose(g.p).head.x;
  b.gone = true;
  advance(g, 1);
  const first = pose(g.p).head.x;
  advance(g, 48);
  const free = pose(g.p).head.x;
  assert(free - folded > 0.1 && first > folded && first - folded < (free - folded) / 2);
}

// A fast change of aim can release the guard while Martin stays prone.
// His upper body should turn progressively, leaving the root in place.
for (const turn of [-Math.PI, Math.PI / 2]) {
  const g = fixture(),
    p = g.p;
  g.map.blocks = [wall('x', 3.25)];
  g.dive(1, 0);
  advance(g, 220);
  const start = pose(p).head,
    root = p.x;
  let last = start;
  assert(p.guard?.fold > 0);
  p.yaw += turn;
  for (let i = 0; i < 120; i++) {
    g.step(dt);
    const { head } = pose(p);
    assert(contour('x') < 3.244 && head.distanceTo(last) < 0.04);
    if (!i) assert(p.guard?.fold > 0);
    close(p.x, root);
    last = head;
  }
  assert(p.pose === 'prone' && !p.guard && start.x - last.x > 0.08);
}

// The coarse prone box overlaps this 12 mm wall. The visible head is clear
// on the inside, so a shot from outside must still hit the near face first.
{
  const g = fixture(),
    cover = wall('z', -0.4);
  g.p.z = 0;
  g.map.blocks = [wall('x', 3.2), cover];
  g.dive(1, 0);
  advance(g, 220);
  const { head } = pose(g.p);
  assert(contour('z', -1) < 0.394);
  probe(g, head, 0);
  assert.equal(g.marks.length, 1);
  cover.gone = true;
  probe(g, head, 9);
}

// Keep the launch vector while turning the sights through 90° and 180°.
// A projectile through a sideways extended head can miss the entire root box.
let outside = 0;
for (const hz of [30, 60, 120])
  for (let i = 0; i < 8; i++)
    for (const turn of [Math.PI / 2, Math.PI]) {
      const g = fixture(),
        p = g.p;
      g.map.blocks = [];
      p.z = 0;
      const theta = (i * Math.PI) / 4;
      const input = { side: Math.round(Math.sin(theta)), forward: Math.round(Math.cos(theta)) };
      g.dive(input.side, input.forward);
      for (let t = 0; t < 220; t += 120 / hz) {
        if (t === 20) p.yaw += turn;
        g.step(1 / hz, t ? input : { ...input, fire: true });
        if (!t) assert.equal(g.stats.air, 1);
        const ticks = t + 120 / hz;
        if (ticks % 20) continue;
        const { head, chest } = pose(p);
        if (ticks <= 160) {
          const travel = ticks * dt * 0.52 * motion.diveSpeed;
          close(p.x, travel * Math.sin(theta));
          close(p.z, -travel * Math.cos(theta));
          close(g.sim, ticks * dt * 0.16);
          close(p.poseTime, ticks * dt * 0.52);
        }
        if (Math.abs(head.x - p.x) > hitbox(p).w / 2 + 0.035) outside++;
        probe(g, head, 9);
        probe(g, chest, 9);
      }
      assert.equal(p.pose, 'prone');
      close(p.yaw, turn);
      assert.equal(p.energy, 100);
    }
assert(outside > 0);
console.log('8 directions × 3 rates × 2 camera turns, head rays outside body box', outside);

{
  const g = fixture(),
    p = g.p;
  g.dive(1, 0, true);
  const torso = () => ({ x: p.x, y: p.y + 0.58, z: p.z });
  advance(g, 20);
  assert(p.pose === 'roll' && p.safe > 0);
  probe(g, torso(), 0);
  probe(g, pose(p).head, 0);
  advance(g, 12);
  assert(p.pose === 'roll' && !p.safe);
  probe(g, torso(), 9);
  probe(g, pose(p).head, 9);
  advance(g, 32);
  assert.equal(p.pose, 'walk');
  g.map.blocks = [];
  g.dive(-1, 0);
  advance(g, 220);
  assert.equal(p.pose, 'prone');
  advance(g, 230, { fire: true });
  assert(p.pose === 'prone' && g.stats.shots > 0);
  advance(g, 1);
  assert(p.pose === 'rise' && p.safe > 0);
  probe(g, pose(p).head, 0);
  advance(g, 50);
  assert(p.pose === 'walk' && p.safe === 0);
  probe(g, pose(p).head, 9);
}

// A roll can interrupt a reload while aiming down. Check the entire turn,
// including the long rifle returning to the firing position.
for (const gun of guns) {
  const g = fixture(),
    p = g.p;
  Object.assign(p, { gun: gun.id, pitch: -1.13, reload: gun.load / 2 });
  g.dive(1, 0, true);
  for (let i = 1; i * dt < motion.roll; i++) {
    g.step(dt);
    pose(p);
    assert(contour('y', -1) <= 0);
    for (const arm of rig.arms) {
      assert(world(arm.hand).y >= 0.082 && world(arm.elbow).y >= 0.086);
      if (!arm.weapon.visible || gun.melee || gun.thrown) continue;
      const tip = arm.hand.localToWorld(new THREE.Vector3(0, 0.108, -gun.length));
      assert(tip.y > 0.032, gun.name + ' through floor at tick ' + i);
    }
  }
}

// Save before impact, with an active brace, on touchdown and while prone.
// Preserve a live incoming projectile and compare the full subsequent sound sequence.
for (const phase of ['fly', 'contact', 'slide', 'prone']) {
  const a = [],
    b = [];
  const record = (log) => (type, name, amount) => {
    if (type === 'sound' || type === 'bang') log.push([type, name, amount]);
  };
  const g = new Game(0, 0, record(a), { challenge: 'twins' });
  g.stats.notes = ['0.0', '0.5'];
  g.p.gun = 1;
  g.combatSeed = 75;
  g.dive(1, 0);
  advance(g, 60);
  for (let i = 0; i < 200 && (phase === 'contact' ? !g.p.steerBlocked : g.p.pose !== phase); i++) g.step(dt);
  assert.equal(g.p.pose, phase === 'contact' ? 'fly' : phase);
  g.fire();
  g.shots.push({ ...incoming(g.p), y: g.p.y + 0.26, z: g.p.z + 1.4, vz: -84 });
  const save = g.snapshot();
  a.length = 0;
  const h = new Game(0, 0, record(b), {}, save);
  assert.equal(save.version, 1);
  assert.equal(h.p.ammo.length, 26);
  assert.equal(h.challenge, 'twins');
  assert.deepEqual(h.stats.notes, g.stats.notes);
  assert.deepEqual(h.p.ammo, g.p.ammo);
  for (const game of [g, h]) advance(game, 220);
  assert.equal(g.p.hp, 91);
  assert.equal(h.p.hp, g.p.hp);
  assert.deepEqual(h.p.ammo, g.p.ammo);
  assert.deepEqual(h.shots, g.shots);
  assert.equal(h.p.pose, g.p.pose);
  for (const key of ['x', 'y', 'z', 'poseTime', 'safe']) close(h.p[key], g.p[key]);
  assert.deepEqual(b, a);
}
console.log('Roll and rise protection, flight, wall, landing and prone save/replay passed');

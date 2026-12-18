'use strict';
// CPU-only checks of the same rig transforms and weapon poses used in Chrome.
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

const { Game, actor, enemyPose, guns, tactics, hitbox } = Pain;
let seed = 749;
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const dt = 1 / 120;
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
const kit = { group, box: part, oval: part, bar: part };
function fixture(kind = 'W') {
  const events = [];
  const g = new Game({ W: 1, R: 2, H: 11, S: 3, M: 5, B: 11, E: 11 }[kind], 1, (type, value, side) =>
    events.push({ type, value, side }),
  );
  const e = g.enemies.find((o) => o.kind === kind);
  Object.assign(e, { x: 0, y: 0, z: -9, wait: 0, hot: true });
  g.map.blocks = [];
  return { g, e, events };
}
function advance(g, e, frames = 1) {
  for (let i = 0; i < frames; i++) {
    g.sim += dt;
    g.enemyAttack(e, dt, false);
  }
}
function close(a, b) {
  assert(Math.abs(a - b) < 1e-8, a + ' differs from ' + b);
}
for (const [kind, spec] of Object.entries(tactics)) {
  const { g, e, events } = fixture(kind);
  const rig = actor(kit, kind, e);
  for (const pitch of [-0.31, 0, 0.42]) {
    for (const ready of [0, 0.43, 1]) {
      const body = { ...e, yaw: 1.93, pitch, ready, moving: 1, stride: 1.3, vx: -1, vz: 2 };
      rig.pose(body);
      const muzzle = rig.arms[1].hand.localToWorld(new THREE.Vector3(0, 0.108, -guns[e.gun].length));
      const actual = enemyPose(body).muzzle;
      for (const k of ['x', 'y', 'z']) close(muzzle[k], actual[k]);
    }
  }
  advance(g, e, Math.floor((spec.raise - spec.hold) / dt) + 1);
  assert(e.committed && e.ready === 1 && !g.shots.length, 'windup ' + kind);
  const mark = { ...e.mark },
    origin = enemyPose(e).muzzle;
  g.p.x += 2;
  const loaded = new Game(g.index, 1, () => {}, {}, g.snapshot());
  assert.deepEqual(loaded.enemies[e.id].mark, mark);
  assert.equal(loaded.enemies[e.id].aiming, e.aiming);
  advance(g, e, Math.ceil(spec.hold / dt) + 1);
  assert.equal(g.shots.length, 1);
  const shot = g.shots[0];
  assert.equal(shot.gun, e.gun);
  assert.deepEqual(
    events.map(({ type, value }) => [type, value]),
    [
      ['sound', 'cock'],
      ['bang', spec.gun],
    ],
  );
  for (const k of ['x', 'y', 'z']) close(shot[k], origin[k]);
  close(Math.hypot(shot.vx, shot.vy, shot.vz), spec.speed);
  g.bullets(0.5);
  assert.equal(g.p.hp, 100, 'late sidestep can dodge ' + kind);
}
console.log('7 roles, 63 rig/muzzle comparisons, commitment, save, shot speed, sound and late dodge passed');

const pane = () => ({ id: 0, kind: 'glass', x: 0, y: 0, z: -5, w: 4, h: 3, d: 0.1, hp: 1 });
{
  const { g, e } = fixture();
  const glass = pane();
  g.map.blocks.push(glass);
  advance(g, e, 48);
  assert.equal(g.shots.length, 1);
  assert.equal(glass.hp, 1);
  g.bullets(dt);
  assert.equal(glass.hp, 1);
  g.bullets(0.2);
  assert(glass.gone && !g.shots.length && g.p.hp === 100);
}
for (const reason of ['distant', 'flank', 'door', 'wall']) {
  const { g, e } = fixture();
  const glass = pane();
  g.map.blocks.push(glass);
  if (reason === 'distant') e.z = -18;
  if (reason === 'flank') g.map.flankPane = glass;
  if (reason === 'door') glass.style = 'glass';
  if (reason === 'wall') g.map.blocks.push({ ...glass, id: 1, kind: 'wall', z: -4 });
  advance(g, e, 100);
  assert(!e.committed && !g.shots.length && !glass.gone, reason);
}
{
  const { g, e } = fixture();
  advance(g, e, 36);
  assert(e.committed);
  const wall = { ...pane(), kind: 'wall' };
  g.map.blocks.push(wall);
  advance(g, e, 20);
  assert(!g.shots.length && !e.aiming && !e.committed);
  wall.gone = true;
  advance(g, e, 20);
  assert(!g.shots.length && e.aiming);
  g.p.safe = 0.4;
  advance(g, e, 48);
  assert(!g.shots.length && !e.committed);
  g.p.safe = 0;
  advance(g, e, 16);
  assert.equal(g.shots.length, 1);
}
{
  const { g, e } = fixture('H');
  // An obstruction between the shoulder and muzzle must prevent the shot,
  // even when the ray from the centre of the body would clear it.
  const wall = { ...pane(), kind: 'wall', z: -8.42, x: -0.05, w: 0.036 };
  g.map.blocks.push(wall);
  advance(g, e, 120);
  assert(!g.shots.length);
}
console.log('Physical pane, protected openings, lost sight, roll protection and occluded muzzle passed');

{
  const { g, e } = fixture('M');
  g.phase = 1;
  e.heal = 0;
  const ally = g.enemies[0];
  Object.assign(ally, { x: 3, z: -8, hp: 8 });
  for (let i = 0; i < 45; i++) g.ai(dt);
  assert(e.treating > 0.35 && ally.hp === 8);
  g.damage(e, 1, { ...e, y: e.y + hitbox(e).h * 0.85 });
  assert(!e.treating && e.reaction === 'head');
  for (let i = 0; i < 60; i++) g.ai(dt);
  assert.equal(ally.hp, 8);
}
{
  const { g, e } = fixture('H');
  e.yaw = Math.PI / 2;
  g.damage(e, 1, { x: e.x, y: e.y + hitbox(e).h * 0.2, z: e.z - 0.2 });
  assert(e.lean < 0 && e.reaction === 'leg');
  e.aiming = 0.2;
  g.damage(e, 1, { x: e.x, y: e.y + hitbox(e).h * 0.6, z: e.z + 0.2 });
  assert(e.lean > 0 && e.reaction === 'body' && e.aiming > 0);
}
{
  const g = new Game(2, 0);
  g.phase = 1;
  g.openDoor(0);
  Object.assign(g.p, { x: 3, z: -12 });
  const times = [];
  let previous = 0;
  for (let i = 0; i < 190; i++) {
    g.sim += dt;
    g.ai(dt);
    if (g.shots.length > previous) times.push(g.sim);
    g.bullets(dt);
    previous = g.shots.length;
  }
  assert(g.map.decoy.gone && !g.map.flankPane.gone);
  assert(times.length >= 2 && times[1] - times[0] >= 0.24 - 1e-9);
  assert(g.enemies[1].wide && !g.stats.kills);
}
console.log('Interrupted medical action, local hit reactions, diner bottle and staggered fire passed');

// A single shield, two elite guards. The first claims it, takes a visible
// step to one side, then returns behind it. Removing the prop frees the slot.
{
  const g = new Game(10, 1);
  g.phase = 1;
  const [a, b] = g.enemies;
  for (const e of [a, b]) Object.assign(e, { x: e === a ? -2 : 2, y: 0, z: -10, hot: true, wait: 2 });
  const sofa = { id: 0, kind: 'sofa', x: 0, y: 0, z: -8.5, w: 1.65, d: 0.8, h: 1.6, hp: 1 };
  g.map.blocks = [sofa];
  let tucked = false,
    exposed = false,
    returned = false;
  for (let i = 0; i < 330; i++) {
    g.sim += dt;
    g.ai(dt);
    assert(!(a.cover && b.cover), 'double reservation');
    if (a.cover && !a.cover.exposed && Math.abs(a.x) < 0.35) tucked = true;
    if (tucked && a.cover?.exposed && Math.abs(a.x) > 1.1 && a.ready) exposed = true;
    if (exposed && a.cover && !a.cover.exposed && Math.abs(a.x) < 0.7) {
      returned = true;
      break;
    }
  }
  assert(tucked && exposed && returned);
  g.impact(sofa, sofa);
  assert(sofa.gone && !a.cover && !b.cover && !g.nav && !g.searchField);
}
console.log('Exclusive cover, peek, return and destruction passed');

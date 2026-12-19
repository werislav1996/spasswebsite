const test = require('node:test');
const assert = require('node:assert/strict');
const { MetalGame, METAL_GRENADE, METAL_MUZZLE } = require('../metal-ted/game.js');
require('../metal-ted/renderer.js');
require('../metal-ted/audio.js');
const tick = 1 / 120;
const fresh = (missionId = 'burgerhof') => new MetalGame().start({ missionId, seed: 732 });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' ≠ ' + b);
const enemy = (g, x, role = 'gunner') => g._spawnEnemy(role, x, { preplaced: true });
const wall = (g, x, extra = {}) => g.solids.push({
  id: 'wall-' + x, x, y: 300, w: 2, h: 120, material: 'metal', blockShots: true, ...extra,
});
function scene() {
  const g = fresh(), log = [];
  g.enemies = [];
  g.props = [];
  g.solids = [];
  g.platforms = [];
  g.ramps = [];
  g.onEvent = (e) => log.push(e);
  return { g, log, hits: () => log.filter((e) => e.type === 'hit') };
}
function bullet(g, data = {}) {
  return g._projectile({ team: 'player', kind: 'pistol', x: 134, y: 381, r: 3, vx: 900, vy: 0, damage: 10, ...data });
}
function prop(g, x, type = 'crate', extra = {}) {
  const q = { id: type + x, x, y: 420, w: 12, h: 56, hp: 40, maxHp: 40, type, ...extra };
  g.props.push(q);
  return q;
}

// Diagnose 1. Mirror the actual spawn, keeping IDs fixed when reversing the list.
test('First contact wins in either direction, with either list order and with the shield facing away', () => {
  for (const side of [1, -1]) for (const reverse of [false, true]) for (const front of [true, false]) {
    const { g, hits } = scene(), p = g.player;
    Object.assign(p, { x: side === 1 ? 105 : 305, facing: side, aim: { x: side, y: 0 } });
    const shield = enemy(g, p.x + side * 55, 'shield'), gunner = enemy(g, p.x + side * 56);
    shield.dir = front ? -side : side;
    if (reverse) g.enemies.reverse();
    g._shoot();
    const q = g.projectiles.at(-1);
    near(q.x, p.x + side * 29);
    g._updateProjectiles(tick);
    near(q.x, p.x + side * 31);
    near(shield.maxHp - shield.hp, front ? 1.6 : 10);
    assert.equal(gunner.hp, gunner.maxHp);
    assert.deepEqual([q.life, g.hits, hits().length, hits()[0].blocked], [0, 1, 1, front]);
    assert.deepEqual([hits()[0].x, hits()[0].y], [q.x, 381]);
  }
});

test('Only true ties use cover, shield and stable IDs in that order', () => {
  for (const delta of [-0.001, 0, 0.001]) {
    const { g, hits } = scene();
    enemy(g, 157);
    enemy(g, 160, 'shield');
    wall(g, 139 + delta);
    g._shoot();
    g._updateProjectiles(tick);
    assert.deepEqual(hits().map((e) => e.material), [delta <= 0 ? 'metal' : 'shield']);
    near(hits()[0].x, 136 + Math.min(0, delta));
    assert.equal(g.hits, Number(delta > 0));
  }
  for (const reverse of [false, true]) {
    const { g } = scene(), pair = [enemy(g, 160), enemy(g, 160)];
    if (reverse) g.enemies.reverse();
    g._shoot();
    g._updateProjectiles(tick);
    assert.equal(pair.find((e) => e.hp < e.maxHp).id, pair.map((e) => e.id).sort()[0]);
  }
});

test('Piercing spends the same hit budget inside the barrel and beyond it, with one audible impact', () => {
  const { g, hits } = scene();
  const last = enemy(g, 180), second = enemy(g, 170), first = enemy(g, 128);
  Object.assign(g.player, { weapon: 'paper', ammo: 2 });
  g._shoot();
  const q = g.projectiles[0];
  assert.equal(q.hitIds.has(first.id), true);
  assert.equal(q.pierce, 2);
  wall(g, 158);
  g._updateProjectiles(0.05);
  assert.deepEqual([...q.hitIds], [first.id, second.id]);
  assert.deepEqual([first, second, last].map((e) => e.maxHp - e.hp), [17, 17, 0]);
  assert.deepEqual([q.pierce, g.hits, g.shots, q.x], [1, 1, 1, 151]);
  assert.deepEqual(hits().map((e) => e.x), [103, 145, 151]);
  const sounds = [], audio = new MetalAudio();
  Object.assign(audio, { scene: 'play', unlocked: true, context: { state: 'running', currentTime: 1 },
    _allow: () => true, _sample: (s) => sounds.push(s) });
  for (const e of hits()) audio.event(e);
  assert.deepEqual(sounds, ['flesh']);
  const two = scene().g;
  for (const x of [178, 164, 158]) enemy(two, x);
  const limited = bullet(two, { pierce: 1 });
  two._updateProjectiles(0.05);
  assert.equal(limited.hitIds.size, 2);
  assert.equal(limited.life, 0);
  near(limited.x, 143);
});

test('An authored solid and destructible wall with one ID consume one hit, even outside the splash radius', () => {
  for (const explosive of [0, 48]) {
    const { g, hits, log } = scene();
    const panel = prop(g, 208, 'wall', { w: 120, h: 126 });
    wall(g, 148, { id: panel.id, w: 120 });
    const q = bullet(g, { explosive, kind: explosive ? 'mini' : 'pistol' });
    g._updateProjectiles(0.08);
    g._updateProjectiles(0.08);
    assert.deepEqual([q.x, panel.hp, g.hits], [145, 30, 1]);
    assert.deepEqual(hits().map((e) => [e.target, e.x]), [['prop', 145]]);
    assert.deepEqual(log.filter((e) => e.type === 'explosion').map((e) => e.x), explosive ? [145] : []);
  }
});

test('Ted, crates and terrain share the enemy shot segment, including ties', () => {
  for (const cover of ['crate', 'terrain']) for (const delta of [-1, 0, 1]) {
    const { g, hits } = scene();
    // Travelling left. Ted starts at x=128, so the blocking right edge is x=125.
    if (cover === 'crate') prop(g, 119 + delta);
    else wall(g, 123 + delta);
    bullet(g, { team: 'enemy', x: 132, vx: -900 });
    g._updateProjectiles(tick);
    assert.equal(g.player.hp, delta < 0 ? 4 : 5);
    assert.equal(hits().length, 1);
    near(hits()[0].x, 128 + Math.max(0, delta));
    assert.equal(hits()[0].target, delta < 0 ? 'player' : 'terrain');
    assert.equal(g.hits, 0);
  }
});

test('A visible boss opening, armor and live parts respect intervening bodies and real contact times', () => {
  for (const mode of ['open', 'closed', 'cover', 'enemy', 'part']) {
    const { g, hits } = scene();
    g._beginBoss();
    const b = g.boss;
    Object.assign(b, { x: 400, firstAttack: true, weakOpen: mode !== 'closed', parts: [] });
    const spot = g.getBossWeakspot(), y = spot.y + spot.h / 2;
    if (mode === 'cover') wall(g, 360);
    if (mode === 'enemy') enemy(g, 380);
    if (mode === 'part') b.parts = [{ x: -50, y: y - b.y, hp: 30, name: 'Nah' },
      { x: 20, y: y - b.y, hp: 30, name: 'Fern' }].reverse();
    const q = bullet(g, { x: 230, y });
    g._updateProjectiles(0.07);
    if (mode !== 'closed') assert.equal(hits().length, 0);
    g._updateProjectiles(0.2);
    const expected = { open: spot.x - 3, closed: 400 - b.w / 2 + 7, part: 326, cover: 357, enemy: 359 };
    near(q.x, expected[mode]);
    assert.equal(hits().length, 1);
    assert.equal(!!hits()[0].weakpoint, mode === 'open');
    if (mode === 'part') assert.deepEqual(b.parts.map((p) => p.hp), [30, 20]);
    if (mode === 'open') near(b.maxHp - b.hp, 19);
    if (mode === 'cover' || mode === 'enemy') assert.equal(b.hp, b.maxHp);
  }
});

test('Plasma travels only the remaining time on the reflected ray, without backwards hits', () => {
  const { g, hits } = scene();
  wall(g, 144);
  const behind = enemy(g, 105), beyond = enemy(g, 168);
  const q = bullet(g, { kind: 'plasma', vx: 750 });
  g._updateProjectiles(12 / 750);
  near(q.x, 135.999);
  assert.deepEqual([q.bounces, q.vx, hits()[0].x], [1, -750, 141]);
  assert.equal(behind.hp, behind.maxHp);
  g._updateProjectiles(11 / 750);
  near(q.x, 126);
  assert.equal(behind.maxHp - behind.hp, 10);
  assert.equal(beyond.hp, beyond.maxHp);
  assert.deepEqual([g.hits, hits().length, hits()[1].silent], [1, 2, true]);
  const bounded = scene().g;
  wall(bounded, 120);
  wall(bounded, 144);
  const plasma = bullet(bounded, { kind: 'plasma' });
  bounded._updateProjectiles(0.1);
  assert.equal(plasma.bounces, 3);
  assert.equal(plasma.life, 0);
  near(plasma.x, 125);
});

test('A slope tying an enemy on the last point of the step blocks from either side', () => {
  for (const side of [-1, 1]) {
    const { g, hits } = scene();
    const e = enemy(g, 100), surface = side === 1 ? 330 : 420;
    const mid = surface + side * 3.75;
    g.ramps.push({ id: 'r', x1: 50, y1: mid + 37.5, x2: 150, y2: mid - 37.5, blockShots: true });
    bullet(g, { x: 100, y: surface - side * 6, vx: 0, vy: side * 720 });
    g._updateProjectiles(tick);
    assert.deepEqual(hits().map((h) => [h.target, h.y]), [['terrain', surface]]);
    assert.equal(e.hp, e.maxHp);
  }
});

test('A ramp normal redirects plasma and grenade flight still matches its preview through every bounce', () => {
  const { g } = scene();
  g.ramps.push({ id: 'r', x1: 100, y1: 420, x2: 200, y2: 320, blockShots: true, blockGrenades: true });
  const q = bullet(g, { kind: 'plasma', x: 120, y: 370, vx: 750 });
  g._updateProjectiles(0.06);
  assert.ok(q.bounces === 1 && q.vy < 0 && q.y < 360);
  near(q.vx, 0);
  const preview = METAL_GRENADE.trajectory(g.player, g);
  g._throwGrenade();
  const grenade = g.projectiles.at(-1);
  let elapsed = 0;
  for (const point of preview.slice(1)) {
    while (elapsed < point.t - 1e-7) {
      g._updateProjectiles(tick);
      elapsed += tick;
    }
    near(grenade.x, point.x);
    near(grenade.y, point.y);
  }
  assert.ok(grenade.bounces > 0 && grenade.life === 0);
});

// Diagnose 2. Reach the objects using only regular input from spawn.
test('All six near-muzzle distances register one horizontal hit by hand or automatic trigger', () => {
  for (const [id, distances] of [['express', [28, 17, 12, 8]], ['chefetage', [12, 4]]]) {
    for (const gap of distances) for (const autoFire of [false, true]) {
      const g = fresh(id), p = g.player, target = g.props[0], aim = { aimX: 1, aimY: 0 };
      for (let i = 0; i < 210 && p.x < target.x - gap; i++) g.update(tick, { ...aim, move: 1 });
      const hp = target.hp;
      assert.equal(g.shots, 0);
      assert.ok(target.x - p.x <= gap);
      g.update(tick, { ...aim, fire: !autoFire, autoFire });
      assert.deepEqual([p.assistTargetId, p.aim.y, p.weapon], [target.id, 0, 'pistol']);
      for (let i = 0; i < 9; i++) g.update(tick, aim);
      assert.deepEqual([g.shots, g.hits, hp - target.hp], [1, 1, 10]);
    }
  }
});

test('Independent reverse movement, crouching, jumping and disabled assistance preserve the actual bore line', () => {
  for (const side of [-1, 1]) for (const pose of ['jump', 'crouch', 'stand']) {
    const { g } = scene(), p = g.player;
    g.assist = false;
    const target = enemy(g, p.x + 18 * side);
    g.update(tick, { move: -side, aimX: side, aimY: 0, fire: true, [pose]: true });
    assert.equal(p.moveFacing, -side);
    assert.equal(p.facing, side);
    assert.equal(p.aim.x, side);
    assert.equal(p.assistOffset, 0);
    assert.equal(target.maxHp - target.hp, 10);
    assert.equal(g.hits, 1);
    assert.equal(g.shots, 1);
    assert.equal(p.grounded, pose !== 'jump');
    assert.equal(p.crouch, pose === 'crouch');
  }
});

test('Pivot excludes targets behind Ted, hidden or open objects, and other floors. No snap through cover', () => {
  for (const fire of [false, true]) {
    const { g, hits } = scene();
    const behind = enemy(g, METAL_MUZZLE.pivot(g.player).x - 2);
    enemy(g, 106).hidden = true;
    enemy(g, 107).routeId = 'underground';
    prop(g, 109, 'door', { open: 0.81 });
    prop(g, 112, 'crate', { destroyed: true });
    wall(g, 103, { blockShots: false });
    wall(g, 115);
    const target = prop(g, 132, 'lamp');
    g.update(tick, { fire, autoFire: !fire, aimX: 1, aimY: 0 });
    assert.equal(g.player.assistTargetId, null);
    assert.equal(g.shots, +fire);
    assert.deepEqual(hits().map((e) => e.x), fire ? [112] : []);
    assert.equal(behind.hp, behind.maxHp);
    assert.equal(target.hp, target.maxHp);
  }
  for (const assist of [true, false]) {
    const { g } = scene();
    g.assist = assist;
    const target = prop(g, 127, 'window');
    g.update(tick, { fire: true, aimX: 0, aimY: -1 });
    g.update(tick, { autoFire: true, aimX: 0, aimY: -1 });
    assert.deepEqual([g.shots, g.hits, target.hp, g.player.aim.y], [1, 0, 40, -1]);
  }
});

test('A car behind the pivot stays excluded past the muzzle, but is hittable on a later reflection', () => {
  const { g } = scene(), car = prop(g, 95, 'car', { w: 145, h: 79 });
  const gunner = enemy(g, 221);
  assert.equal(g._findAimTarget().target, gunner);
  g._shoot();
  for (let i = 0; i < 10; i++) g._updateProjectiles(tick);
  assert.deepEqual([car.hp, gunner.maxHp - gunner.hp, g.hits], [40, 10, 1]);
  wall(g, 191);
  Object.assign(g.player, { weapon: 'plasma', ammo: 2 });
  g._shoot();
  for (let i = 0; i < 12; i++) g._updateProjectiles(tick);
  assert.equal(car.hp, 14);
});

test('A ramming boss cannot trigger auto-fire or take a shot aimed away from its armor', () => {
  const { g } = scene();
  g._beginBoss();
  const b = g.boss;
  b.x = b.left + 610;
  g.cameraX = b.left;
  g.player.x = b.x - 70;
  g.update(tick, { autoFire: true, aimX: -1, aimY: 0 });
  assert.equal(g.player.assistTargetId, null);
  assert.equal(g.shots, 0);
  g._shoot();
  for (let i = 0; i < 12; i++) g._updateProjectiles(tick);
  assert.deepEqual([g.hits, b.hp], [0, b.maxHp]);
});

test('Exo armor reacts at contact, except when the shot clears the plate', () => {
  for (const y of [340, 381]) {
    const { g, hits, log } = scene(), exo = enemy(g, 160, 'exo');
    exo.armor = 4;
    bullet(g, { y });
    g._updateProjectiles(tick);
    near(exo.maxHp - exo.hp, y === 340 ? 10 : 4.6);
    assert.equal(hits()[0].material, y === 340 ? 'flesh' : 'metal');
    assert.deepEqual(log.filter((e) => e.kind === 'armor').map((e) => [e.x, e.y]), y === 340 ? [] : [[139, y]]);
  }
});

test('Material, contact flash and break origin stay distinct, including a shield hit with a special weapon', () => {
  for (const [kind, material] of [['window', 'glass'], ['crate', 'wood'], ['metal', 'metal']]) {
    const { g, log, hits } = scene();
    prop(g, 135, kind, { hp: 10 });
    g._shoot();
    assert.deepEqual(hits().map((e) => [e.material, e.x, e.y]), [[material, 126, 381]]);
    assert.deepEqual(log.filter((e) => e.type === 'propBreak').map((e) => [e.x, e.y]), [[135, 392]]);
    assert.deepEqual(log.map((e) => e.type), ['shoot', 'hit', 'propBreak']);
    const samples = [], audio = new MetalAudio();
    Object.assign(audio, { scene: 'play', unlocked: true, context: { state: 'running', currentTime: 1 },
      _allow: () => true, _sample: (id) => samples.push(id) });
    for (const event of log) audio.event(event);
    assert.deepEqual(samples, ['pistol', { glass: 'metal', metal: 'armor', wood: 'wood' }[material]]);
  }
  const { g, hits } = scene();
  enemy(g, 160, 'shield');
  bullet(g, { kind: 'ice' });
  g._updateProjectiles(tick);
  const r = Object.assign(Object.create(MetalRenderer.prototype), {
    particles: [], bursts: [], _particlePool: [], floaters: [], ghosts: [],
  });
  r.event(hits()[0]);
  assert.deepEqual(r.bursts.map((b) => [b.kind, b.x, b.y]), [['ricochet', 136, 381]]);
});

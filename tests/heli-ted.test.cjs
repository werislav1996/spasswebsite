// node --test tests/heli-ted.test.cjs
const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { guns, fleet, bosses, maps, lines, formations, challenges, mods } = require('../heli-ted/data.js');
const { HeliGame, pivot, grip, muzzle, contact, FLOOR, cockpitCenter, heliPose } = require('../heli-ted/game.js');
const dt = 1 / 120;
function seeded(seed = 17) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function create(opts = {}) {
  return new HeliGame({ rand: seeded(), ...opts });
}
function advance(g, seconds, input = {}) {
  for (let j = 0; j < Math.round(seconds / dt); j++) g.step(dt, input);
}
function near(a, b) {
  assert(Math.abs(a - b) < 0.00001, a + ' vs ' + b);
}
function range(weapon = 8, emit) {
  const g = create({ weapon, emit, rand: () => 0.5 });
  g.enemies = [];
  g.boxes = [];
  g.spawnWait = 20;
  return g;
}
function snipe(g, pos, angle = -Math.PI / 2, extra = {}) {
  const w = guns[8];
  return g.bullet(pos, angle, w.speed, {
    kind: w.type, damage: w.damage, pierce: 1, r: 3, focus: true, ...extra,
  });
}
function projectX(p, y) {
  const m = muzzle(p);
  return m.x + (y - m.y) * m.dx / m.dy;
}
test('vertical stick holds either facing for 120 aims and projects through the selected point', () => {
  for (const weapon of [0, 8]) for (const face of [-1, 1]) {
    const g = range(weapon), e = g.spawn(11, 640, 245), p = g.player;
    Object.assign(e, { vx: 0, vy: 0, dir: 1 });
    Object.assign(p, { x: 640, y: 567, face });
    const target = weapon === 8 ? cockpitCenter(e) : e;
    for (let n = 0; n < 120; n++) {
      g.aim({ aimX: 0, aimY: -1, assist: true });
      assert.equal(p.face, face);
      assert.equal(g.aimTarget, e.id);
      assert(Math.abs(projectX(p, target.y) - target.x) < 1);
    }
    for (let n = 0; n < 8; n++) {
      g.step(dt, { aimX: 0, aimY: -1, assist: true });
      assert.equal(p.face, face);
    }
  }
});
test('stick follows a crossing target through jitter, releases blocked and lost targets and turns immediately', () => {
  const g = range(0), p = g.player, up = { aimX: 0, aimY: -1, assist: true };
  const x = grip(p).x, a = g.spawn(0, x, 250), b = g.spawn(1, x + 12, 250);
  g.aim(up);
  assert.equal(g.aimTarget, a.id);
  for (let n = 0; n < 120; n++) {
    a.x = x + (n - 60) * 0.4;
    b.x = x - (n - 60) * 0.4 + (n % 2 ? 2 : -2);
    g.aim(up);
    assert.equal(g.aimTarget, a.id);
    near(projectX(p, a.y), a.x);
  }
  a.hp = 0;
  g.aim(up);
  assert.equal(g.aimTarget, b.id);
  g.boxes.push({ x, y: 460, w: 70, h: 30, hp: 80 });
  g.aim(up);
  assert.equal(g.aimTarget, null);
  near(p.angle, -Math.PI / 2);
  g.boxes = [];
  g.aim({ ...up, assist: false });
  near(p.angle, -Math.PI / 2);
  g.aim({ ...up, aimX: -1, aimY: 0 });
  assert.equal(p.face, -1);
  near(p.angle, Math.PI);
  for (let j = 0; j < 32; j++) {
    g.step(dt, { ...up, aimX: j % 2 ? 0.07 : -0.07, move: 1, jump: j === 0, roll: j === 4, fire: j === 0 });
    assert.equal(p.face, -1);
    if (!j) assert.equal(g.stats.shots, 1);
  }
  assert(p.vx > 0 && p.roll > 0 && !p.ground);
  g.aim({ ...up, aimX: 1, aimY: 0 });
  assert.equal(p.face, 1);
  near(p.angle, 0);
  g.aim({ x: p.x, y: 150, assist: true });
  near(projectX(p, 150), p.x);
  assert.equal(g.aimTarget, null);
});
test('vertical rifle diagnostic: 24 pilot hits, no centre or rear bonuses, both directions', () => {
  function vertical(id, dir, localX) {
    const g = range(), e = g.spawn(id, 640, 245);
    Object.assign(e, { dir, vx: 0, vy: 0 });
    snipe(g, { x: e.x + localX * dir * e.def.size, y: 510 });
    for (let n = 0; n < 22; n++) g.projectiles(dt);
    assert.equal(g.stats.hits, 1);
    return [g.stats.precision, e.max - e.hp];
  }
  for (const x of [22, 0, -22]) {
    let total = 0;
    for (let id = 0; id < 12; id++) for (const dir of [-1, 1]) {
      const [bonus, damage] = vertical(id, dir, x);
      total += bonus;
      assert.equal(damage, x === 22 ? 336 : 168);
    }
    assert.equal(total, x === 22 ? 24 : 0);
  }
  for (const id of [16, 17, 18]) for (const x of [0, 22]) {
    assert.deepEqual(vertical(id, 1, x), [0, 168]);
  }
});

test('12 different locations, 24 weapons, 60 recorded comments and local art', () => {
  assert.equal(new Set(maps.map((m) => m.name)).size, 12);
  assert.equal(new Set(guns.map((g) => g.type)).size, 24);
  assert.equal(new Set(lines).size, 60);
  for (const m of maps) {
    assert(m.decks.length >= 3 && m.decks.some((d) => d[3]));
    assert(fs.statSync(path.join(__dirname, '../heli-ted/art/sector-' + m.art + '.webp')).size > 30000);
  }
  for (const id of lines.keys())
    assert(fs.statSync(path.join(__dirname, '../heli-ted/audio/' + id + '.mp3')).size > 1200);
});
test('independent movement, full circle, muzzle, shot direction, crouch and backwards fire', () => {
  const g = create({ mode: 'training', rand: () => 0.5 }),
    p = g.player;
  advance(g, 0.26, { move: -1, x: 1000, y: 210 });
  assert(p.vx < 0 && p.face === 1);
  advance(g, 0.35, { move: 1, x: 100, y: 325 });
  assert(p.vx > 0 && p.face === -1);
  for (const down of [false, true])
    for (const weapon of guns)
      for (let n = 0; n < 24; n++) {
        const a = (n * Math.PI) / 12;
        p.crouch = down;
        g.equip(weapon.id);
        g.bullets = [];
        p.face = Math.cos(a) < 0 ? -1 : 1;
        const base = grip(p);
        g.aim({ x: base.x + Math.cos(a) * 420, y: base.y + Math.sin(a) * 420 });
        g.shoot();
        const q = g.bullets[0],
          m = muzzle(p);
        near(q.x, m.x);
        near(q.y, m.y);
        if (q.hand === -1) {
          const tx = base.x + Math.cos(a) * 420, ty = base.y + Math.sin(a) * 420;
          near((tx - q.x) * m.dy - (ty - q.y) * m.dx, 0);
          near((q.x - base.x) * m.dx + (q.y - base.y) * m.dy, weapon.length - 7);
        } else {
          near(q.x - base.x, Math.cos(a) * weapon.length);
          near(q.y - base.y, Math.sin(a) * weapon.length);
        }
        const avg = g.bullets.reduce((sum, b) => sum + b.vy * m.dx - b.vx * m.dy, 0);
        near(avg, 0);
      }
});
test('all 24 guns collide, consume magazines, reload and produce distinct projectiles', () => {
  for (const w of guns) {
    const g = create({ mode: 'training', weapon: w.id, rand: () => 0.5 }),
      p = g.player,
      e = g.enemies[0];
    e.x = p.x;
    e.y = p.y - 230;
    e.hp = e.max = 5000;
    p.angle = -Math.PI / 2;
    g.shoot();
    const q = g.bullets[0];
    assert.equal(q.kind, w.type);
    assert.equal(g.bullets.length, w.count);
    assert.equal(p.bag[w.id].mag, w.mag - 1);
    near(p.cool, 1 / w.rate);
    for (let j = 0; j < 85; j++) g.projectiles(dt);
    assert(e.hp < 5000, w.name);
    assert(g.stats.hits <= g.stats.shots);
    if (w.id === 17) assert(e.ice > 0);
    if (w.id === 18) assert(g.fields.length > 0);
    g.reload();
    near(p.reload, w.reload);
    advance(g, w.reload + 0.05);
    assert.equal(p.bag[w.id].mag, w.mag);
  }
});
test('segment collisions, cover, grenades, chain lightning, rail penetration and one-hit protection', () => {
  near(contact({ x: 0, y: 0 }, { x: 500, y: 0 }, 235, 0, 10, 20), 0.46);
  assert.equal(contact({ x: 5, y: 0 }, { x: 5, y: 500 }, 0, 300, 6, 20), Infinity);
  const g = create(),
    p = g.player,
    b = g.boxes[0];
  g.bullet({ x: b.x, y: 200 }, Math.PI / 2, 10000, { enemy: true, damage: 200 });
  g.projectiles(0.05);
  assert(b.hp <= 0);
  g.step(dt, { grenade: true, x: 550, y: 50 });
  assert.equal(p.grenades, 3);
  assert(g.bullets.some((q) => q.kind === 'grenade'));
  for (const id of [15, 16]) {
    const h = create({ weapon: id });
    h.enemies = [];
    const a = h.spawn(2, 563, 400),
      z = h.spawn(2, 563, 210);
    h.player.angle = -Math.PI / 2;
    h.shoot();
    for (let j = 0; j < 36; j++) h.projectiles(dt);
    assert(a.hp < a.max && z.hp < z.max);
    assert.equal(h.stats.hits, 1);
    assert.equal(a.max - a.hp, guns[id].damage);
  }
});
test('world time slows independently, charges, drains, regenerates, protects on rolls and rewards near misses', () => {
  const a = create(),
    b = create();
  for (const g of [a, b]) g.bullet({ x: 0, y: 70 }, 0, 130, { enemy: true, damage: 8 });
  advance(a, 1, { move: 1, slow: true });
  advance(b, 1, { move: 1 });
  near(a.world, 0.28);
  near(a.real, 1);
  near(a.player.x, b.player.x);
  near(a.bullets[0].x, b.bullets[0].x * 0.28);
  near(a.enemies[0].rotation, b.enemies[0].rotation * 0.28);
  near(a.player.energy, 77);
  a.step(dt, { roll: true });
  const before = a.player.shield;
  a.hurt(80);
  assert.equal(a.player.shield, before);
  advance(a, 5, { slow: true });
  assert.equal(a.scale, 1);
  assert(a.timeLock);
  const energy = a.player.energy;
  advance(a, 0.4);
  assert(a.player.energy > energy);
  const g = create();
  g.player.energy = 0;
  g.bullet({ x: g.player.x + 51, y: 470 }, Math.PI / 2, 300, { enemy: true, damage: 10 });
  for (let k = 0; k < 70; k++) g.projectiles(dt);
  assert(g.player.energy >= 7);
});
test('double and unlocked triple jump, moving platform ride, drop-through and supply pickup', () => {
  for (const unlocked of [0, 4]) {
    const g = create({ unlocked }),
      p = g.player;
    for (let k = 0; k < 4; k++) g.step(dt, { jump: true });
    assert.equal(p.jumps, unlocked === 4 ? 3 : 2);
    const deck = g.decks[1];
    Object.assign(p, { x: deck.x + 25, y: deck.y, vy: 0, deck, ground: true });
    advance(g, 0.2);
    near(p.x, deck.x + 25);
    g.step(dt, { down: true });
    assert(p.y > deck.y);
    g.drop('gun', p.x, p.y - 25);
    g.step(dt);
    assert(p.gun > 0);
    g.select(0);
    g.cycle(1);
    assert(p.gun > 0);
  }
});
test('all non-boss airframes fly, animate, announce and execute role-specific attacks', () => {
  for (const f of fleet.filter((f) => !f.boss)) {
    const g = create();
    g.enemies = [];
    const e = g.spawn(f.id, 455, 200),
      friend = g.spawn(0, 600, 200);
    friend.hp = 10;
    let warned = false;
    for (let j = 0; j < 520; j++) {
      g.fly(e, dt);
      warned ||= e.warn > 0;
    }
    assert(warned && e.attack >= 1 && e.x !== 455 && e.rotation > 0, f.name);
    if ([7, 17].includes(f.id)) assert(friend.hp > 10);
    else assert(g.bullets.length > 0);
    if ([3, 6].includes(f.id)) assert(g.enemies.length > 2);
    if (f.id === 11) assert(friend.shield > 0);
  }
});
test('four boss phase transitions, warnings, component damage and all rush transitions', () => {
  const g = create({ mode: 'rush' });
  for (let id = 12; id <= 15; id++) {
    const b = g.boss;
    assert.equal(b.def.id, id);
    assert.equal(new Set(bosses[id - 12][1]).size, 3);
    if (id === 15) {
      for (const part of b.parts) {
        g.bullet({ x: b.x + part.dx, y: b.y + 150 }, -Math.PI / 2, 3000, { kind: 'rail', damage: 311 });
        for (let n = 0; n < 6; n++) g.projectiles(dt);
        assert(part.hp <= 0, part.label);
      }
      assert(b.hp > 0);
    }
    for (let phase = 1; phase <= 3; phase++) {
      b.hp = b.max * (1 - (phase - 1) / 3) - 1;
      g.fly(b, dt);
      assert.equal(b.phase, phase);
      const shots = g.bullets.length;
      g.attack(b);
      assert(g.bullets.length > shots);
    }

    g.damage(b, 9000, { kind: 'test' });
    advance(g, 2.03);
  }
  assert(g.over && g.win && g.stage === 3);
});
test('checkpoint snapshots, restart and protected target failures', () => {
  for (const level of [2, 5, 7]) {
    const g = create({ level });
    g.progress = g.map.goal / 2;
    g.step(dt);
    assert(g.checkpoint);
    const copy = create({ level, checkpoint: JSON.parse(JSON.stringify(g.checkpoint)) });
    near(copy.progress, g.progress);
    copy.ally.hp = 0;
    copy.step(dt);
    assert(copy.over && !copy.win);
  }
});
test('survival escalates and ends after three lives', () => {
  const g = create({ mode: 'survival' });
  advance(g, 25);
  assert.match(g.objective, /Welle 2/);
  for (let n = 0; n < 3; n++) {
    g.player.immune = 0;
    g.hurt(1000);
  }
  assert(g.over && !g.win);
});

// Play using ordinary inputs. No hit point, time, spawn or objective overrides.
function pilot(g, k) {
  const p = g.player,
    c = pivot(p),
    e = g.boss || g.enemies.find((o) => o.def.id === g.targetType()) || g.enemies[0];
  const supply = g.drops.find((b) => b.kind === 'supply');
  const crate =
    supply || g.drops.find((b) => b.kind === 'gun' && b.ground && Math.abs(b.x - p.x) < 185 && p.gun === 0);
  let move = 0,
    jump = false,
    down = false;
  if (crate) {
    move = Math.abs(crate.x - p.x) > 13 ? Math.sign(crate.x - p.x) : 0;
    jump = Math.abs(crate.x - p.x) < 150 && p.y > crate.y + 74 && (p.ground || p.vy >= -65);
    down = p.y < crate.y - 30;
  } else if (e) {
    const tx = Math.min(1030, Math.max(245, e.x - 120));
    move = Math.abs(tx - p.x) > 115 ? Math.sign(tx - p.x) : 0;
    jump = k % 263 === 0;
  }
  const lead = e ? Math.hypot(e.x - c.x, e.y - c.y) / g.gun.speed : 0;
  const ammo = p.bag[p.gun];
  return {
    move,
    jump,
    down,
    fire: !!e,
    x: e?.x + e?.vx * lead,
    y: e?.y + e?.vy * lead,
    slot: !ammo.mag && !ammo.reserve ? 0 : undefined,
    grenade: !!e && k % 252 === 0,
    roll: k % 296 === 0 && !crate,
  };
}
for (const m of maps)
  test('campaign with controls only · ' + m.name, () => {
    const g = create({ level: m.id, unlocked: m.id, weapon: m.id >= 6 ? 13 : m.id >= 1 ? 3 : 0 });
    const restarts = [];
    g.emit = (name, value) => {
      if (name === 'checkpoint') restarts.push(JSON.parse(JSON.stringify(value)));
    };
    for (let j = 0; j < 120 * 140 && !g.over; j++) g.step(dt, pilot(g, j));
    assert(g.win, m.name + ' ' + g.objective + ' ' + g.reason + ' ' + g.stats.kills);
    assert(g.checkpoint);
    assert(g.report().accuracy <= 100);
    assert(g.stats.kills > 0);
    assert.equal(restarts.length, m.boss ? 2 : 1);
    for (const checkpoint of restarts) {
      const resumed = create({ level: m.id, unlocked: m.id, checkpoint });
      assert.equal(resumed.score, checkpoint.score);
      assert.equal(resumed.progress, checkpoint.progress);
      assert.equal(resumed.player.gun, checkpoint.gun);
      if (checkpoint.progress === m.goal) assert.equal(resumed.boss.def.id, m.boss);
      for (let j = 0; j < 120 * 140 && !resumed.over; j++) resumed.step(dt, pilot(resumed, j));
      assert(
        resumed.win,
        m.name + ' restart ' + checkpoint.progress + ' ' + resumed.objective + ' ' + resumed.reason,
      );
      assert(resumed.report().accuracy <= 100);
    }
  });

test('original loadout IDs and JSON checkpoints with twenty usage counters survive migration', () => {
  assert.deepEqual(
    guns.slice(0, 20).map((g) => g.type),
    'ball twin smg rifle buck auto belt spin snipe lob rocket seeker flame laser plasma arc rail ice vortex can'.split(
      ' ',
    ),
  );
  const usage = Array(20).fill(0);
  usage[19] = 7;
  for (const map of maps) {
    const cp = {
      level: map.id,
      progress: map.goal / 2,
      score: 741,
      real: 14.6,
      gun: 19,
      ally: 201,
      stats: { usage, kills: 2, combo: 2, deaths: 0, damage: 150, shots: 7, hits: 3, slow: 1 },
    };
    const g = create({ level: map.id, checkpoint: cp });
    assert.equal(g.player.gun, 19);
    assert.equal(g.report().favorite, 'Nassfutterwerfer');
    assert.equal(g.stats.usage.length, 24);
    assert.equal(g.stats.precision, 0);
    g.equip(23);
    g.shoot();
    assert.equal(g.stats.usage[23], 1);
    assert.equal(cp.stats.usage.length, 20);
    assert.equal(g.progress, map.goal / 2);
  }
});
test('every order enters from its assigned side and every hazard is warned before activation', () => {
  const seen = new Set();
  for (const m of maps) {
    for (const [name, ...ids] of m.orders) {
      seen.add(name);
      const g = create({ level: m.id, mode: 'survival' });
      g.enemies = [];
      g.world = 96;
      g.spawnWait = 20;
      g.formation(name, ids);
      const slots = g.pending.slice();
      advance(g, 0.55);
      assert.equal(g.enemies.length, ids.length, m.name);
      assert.deepEqual(
        g.enemies.map((e) => e.def.id),
        ids,
      );
      for (const [j, e] of g.enemies.entries()) {
        assert.equal(e.formation, name);
        assert.equal(Math.sign(e.x - slots[j].x), slots[j].side);
        assert(Number.isFinite(e.y) && e.y >= 111 && e.y <= 425);
      }
    }
    const g = create({ level: m.id });
    g.eventWait = 0;
    g.step(dt);
    assert(g.hazard && g.eventLeft <= 0);
    advance(g, 1.2);
    assert(!g.hazard && g.eventLeft > 0, m.name);
    if ([1, 2, 3, 5, 6, 7, 8, 11].includes(m.id))
      assert(
        g.bullets.some((q) => q.hazard),
        m.name,
      );
    if (m.id === 10) assert(g.player.shield < 25);
    if (m.id === 4) assert(g.enemies.some((e) => e.dive));
  }
  assert.deepEqual([...seen].sort(), Object.keys(formations).sort());
});
test('short grace on ledges, buffered landing, lateral rotor wash and crouch resistance', () => {
  const g = create(),
    p = g.player;
  Object.assign(p, { ground: false, jumps: 1, grace: 0.07, y: 450 });
  g.step(dt, { jump: true });
  assert.equal(p.jumps, 1);
  Object.assign(p, { ground: false, jumps: g.maxJumps, y: 617, vy: 255 });
  g.step(dt, { jump: true });
  g.step(dt);
  assert(p.vy < 0 && p.jumps === 1);
  function pushed(down) {
    const h = create();
    h.enemies = [];
    const x = h.player.x;
    h.spawn(3, x - 50, 382);
    advance(h, 0.35, { down });
    return h.player.x - x;
  }
  assert(pushed(false) > 8 && pushed(true) < pushed(false) * 0.25);
});
test('burst, spin-up, crouched belt, quick switch and all three equipment variants', () => {
  const g = create({ weapon: 3, mode: 'training' }),
    p = g.player;
  g.step(dt, { fire: true });
  advance(g, 0.3);
  assert.equal(g.stats.usage[3], 3);
  g.equip(7);
  advance(g, 0.9, { fire: true });
  assert(g.stats.usage[7] > 22);
  g.equip(6);
  p.angle = 0;
  g.rand = () => 1;
  g.shoot();
  const wide = g.bullets.at(-1).vy;
  p.crouch = true;
  g.shoot();
  assert(g.bullets.at(-1).vy < wide * 0.35);
  g.equip(16);
  g.shoot();
  g.select(0);
  assert(p.cool <= 0.09);
  assert.equal(mods.length, 3);
  const a = create({ variants: guns.map(() => true) });
  a.shoot();
  a.reload();
  near(a.player.reload, guns[0].reload * 0.7);
  a.equip(1);
  a.player.energy = 0;
  a.shoot();
  a.damage(a.enemies[0], 5, a.bullets.at(-1));
  assert(a.player.energy > 3);
  a.equip(2);
  for (let n = 0; n < 4; n++) a.shoot();
  a.damage(a.enemies[0], 3, a.bullets.at(-1));
  assert(a.enemies[0].ice > 0);
});
test('burn persists, laser builds heat, wet food splashes, fish chains, mint redirects, burgers charge and vacuum reflects', () => {
  const target = (weapon) => {
    const g = create({ weapon, rand: () => 0.5 });
    g.enemies = [];
    g.boxes = [];
    const a = g.spawn(3, 577, 374),
      b = g.spawn(1, 632, 330);
    g.player.angle = -Math.PI / 2;
    g.shoot();
    for (let n = 0; n < 42; n++) g.projectiles(dt);
    return { g, a, b };
  };
  const flame = target(12);
  const hp = flame.a.hp;
  flame.g.fly(flame.a, dt);
  assert(flame.a.hp < hp);
  assert(target(13).a.heat > 0);
  const can = target(19);
  assert(can.a.sauce > 0 && can.b.sauce > 0);
  const fish = target(20);
  assert(fish.b.hp < fish.b.max);
  const mint = target(21);
  mint.g.attack(mint.a);
  assert(mint.g.bullets.some((q) => q.source === mint.a.id && !q.enemy));
  const burger = create({ weapon: 22 });
  burger.player.angle = -Math.PI / 2;
  burger.shoot();
  const b = burger.bullets[0];
  for (let n = 0; n < 43; n++) burger.projectiles(dt);
  assert(b.charged && b.pierce === 2 && b.vy < -950);
  const v = create({ weapon: 23 });
  v.player.angle = -Math.PI / 2;
  v.shoot();
  const round = v.bullet({ x: 577, y: 504 }, Math.PI / 2, 240, { enemy: true, damage: 11, kind: 'round' });
  v.projectiles(dt);
  assert(!round.enemy && round.vy < 0 && v.stats.reflected === 1);
});
test('manual focus rewards only precise shots, cinema expires, damage throws debris and wrecks hit the ground', () => {
  const g = create({ weapon: 8, rand: () => 0.5 });
  g.enemies = [];
  g.spawnWait = 20;
  const e = g.spawn(0, 577, 350);
  g.step(dt, { fire: true, slow: true, ...cockpitCenter(e) });
  advance(g, 0.13, { slow: true });
  assert.equal(g.stats.precision, 1);
  assert(g.score >= 125 + e.def.hp * 2 && g.player.gloat && g.cinema);
  assert(g.fx.some((f) => f.type === 'scrap') && g.fx.some((f) => f.type === 'wreck'));
  advance(g, 1.65);
  assert.equal(g.scale, 1);
  assert(!g.fx.some((f) => f.type === 'wreck'));
  const h = create({ weapon: 0 });
  const enemy = h.enemies[0];
  h.bullet({ x: enemy.x - 86, y: enemy.y + 19 }, 0, 800, { kind: 'ball', focus: true, damage: 10 });
  for (let j = 0; j < 20; j++) h.projectiles(dt);
  assert(enemy.hp < enemy.max);
  assert.equal(h.stats.precision, 0);
});
test('moving, banked and damaged helicopters mirror the same local pilot and glass', () => {
  for (const dir of [-1, 1]) for (const damaged of [false, true]) {
    const g = range(), e = g.spawn(11, 640, 245);
    Object.assign(e, { dir, vx: dir * 340, age: Math.PI / 36 });
    if (damaged) e.hp = e.max * 0.25;
    const tilt = 0.18 + (damaged ? 0.12 : 0), s = e.def.size;
    near(heliPose(e).angle, tilt);
    const c = cockpitCenter(e);
    near(c.x, e.x + dir * s * (22 * Math.cos(tilt) + 7.5 * Math.sin(tilt)));
    near(c.y, e.y + s * (22 * Math.sin(tilt) - 7.5 * Math.cos(tilt)));
    // Match lateral velocity while crossing several individual simulation segments.
    const q = snipe(g, { x: c.x, y: c.y + 140 });
    q.vx = e.vx;
    for (let k = 0; k < 12; k++) {
      e.x += e.vx * dt;
      e.age += dt;
      g.projectiles(dt);
    }
    assert.equal(g.stats.precision, 1);
    assert.equal(q.hit.size, 1);
  }
});
test('a rifle round must reach clear glass before the end of its passage, cover or expiry', () => {
  for (const [localX, startY, wall, life, damage] of [
    [3.9, 510, 0, 5, 168],  // touches the black frame
    [2.9, 510, 0, 5, 168],  // outside the glass despite the projectile radius
    [50, 510, 0, 5, 168],   // front rim of the nose
    [65, 510, 0, 5, 0],     // complete miss
    [22, 218, 0, 5, 168],   // already beyond the pilot, heading away
    [22, 510, 340, 5, 0],   // cover in front of the hull
    [22, 510, 262, 5, 168], // cover inside the hull, before the window
    [22, 510, 0, 0.099, 168],
    [22, 510, 205, 5, 336], // reached the glass before the cover
  ]) for (const tick of [dt, 0.16]) {
    const g = range(), e = g.spawn(11, 640, 245);
    Object.assign(e, { dir: 1, vx: 0 });
    const x = e.x + localX * e.def.size;
    if (wall) g.boxes.push({ x, y: wall, w: 18, h: 8, hp: 600 });
    const q = snipe(g, { x, y: startY }, -Math.PI / 2, { life });
    for (let k = 0; k < 22; k++) g.projectiles(tick);
    assert.equal(e.max - e.hp, damage, JSON.stringify({ localX, startY, wall, life, tick }));
    assert.equal(g.stats.precision, Number(damage === 336));
    assert.equal(q.hit.size, Number(damage > 0));
    if (wall) assert.equal(g.boxes[0].hp, 600 - guns[8].damage);
  }
});
test('penetration hits only the first two targets and awards one focus bonus and precision cue', () => {
  for (const focus of [true, false]) for (const tick of [dt, 0.2]) {
    const sounds = [], g = range(8, (name) => sounds.push(name));
    const fleet = [155, 400, 275].map((y) => g.spawn(11, 640, y));
    for (const e of fleet) Object.assign(e, { vx: 0, dir: 1 });
    const q = snipe(g, { x: cockpitCenter(fleet[0]).x, y: 510 }, -Math.PI / 2, { focus });
    for (let n = 0; n < 26; n++) g.projectiles(tick);
    assert.deepEqual(fleet.map((e) => e.max - e.hp), [0, 336, 336]);
    assert.deepEqual([...q.hit], [fleet[1].id, fleet[2].id]);
    assert.equal(g.stats.hits, 1);
    assert.equal(g.stats.precision, Number(focus));
    assert.equal(g.score, focus ? 125 : 0);
    assert.equal(sounds.filter((name) => name === 'precision').length, 1);
    assert.equal(sounds.filter((name) => name === 'impact').length, 2);
  }
});
test('actual rifle paths reach all four cores from below and obliquely unless a live module intervenes', () => {
  for (const id of [12, 13, 14, 15]) {
    for (const slope of [0, -0.58, 0.58]) for (const intact of [false, true]) {
      const g = range();
      g.startBoss(id);
      const e = g.boss;
      g.fly(e, dt);
      if (!intact) for (const part of e.parts) part.hp = 0;
      const a = Math.atan2(-1, slope);
      const q = snipe(g, {
        x: e.x + e.core.dx - 200 * Math.cos(a),
        y: e.y + e.core.dy - 200 * Math.sin(a),
      }, a);
      for (let k = 0; k < 22; k++) g.projectiles(dt);
      const blocked = id === 15 && intact;
      near(e.max - e.hp, guns[8].damage * (blocked ? 1 : 2 * 1.85));
      if (blocked) near(e.parts[2].max - e.parts[2].hp, guns[8].damage);
      assert.equal(g.stats.precision, Number(!blocked));
      assert.equal(q.hit.size, 1);
    }
    const g = range();
    g.startBoss(id);
    const e = g.boss, module = e.parts[0];
    g.fly(e, dt);
    snipe(g, { x: e.x + module.dx - 60, y: e.y + module.dy + 160 }, Math.atan2(-160, 60));
    for (let k = 0; k < 22; k++) g.projectiles(dt);
    near(module.max - module.hp, guns[8].damage);
    assert.equal(g.stats.precision, 0);
    // An unmarked patch of hull still receives shield and generator reductions.
    e.shield = 1;
    const before = e.hp;
    snipe(g, { x: e.x + 35, y: e.y + 200 });
    for (let k = 0; k < 22; k++) g.projectiles(dt);
    near(before - e.hp, guns[8].damage * 0.2 * (id === 15 ? 0.42 : 1));
    assert.equal(g.stats.precision, 0);
  }
});
test('boss cores move and each destructible component changes the encounter', () => {
  for (const id of [12, 13, 14, 15]) {
    const g = create();
    g.startBoss(id);
    const b = g.boss;
    assert(b.parts.length >= 2);
    g.fly(b, 0.2);
    assert.notEqual(b.core.dx, 0);
    const health = b.hp;
    g.damage(b, 10, { kind: 'ball' }, b.core);
    near(health - b.hp, 18.5);
    for (const part of b.parts) {
      g.damage(b, part.hp + 1, { kind: 'rail' }, part);
      assert(part.hp <= 0);
    }
    assert(b.hp > 0);
    assert.equal(g.stats.modules, b.parts.length);
    b.phase = 1;
    g.attack(b);
    if (id === 12) assert.equal(g.bullets.length, 2);
    if (id === 13) {
      b.phase = 3;
      g.attack(b);
      assert(!g.bullets.some((q) => q.kind === 'rocket'));
    }
    if (id === 14) {
      assert.equal(g.enemies.length, 1);
      b.phase = 2;
      g.attack(b);
      assert(!b.shield);
    }
    if (id === 15) assert.equal(g.bullets.length, 3);
  }
});
for (const [id, task] of challenges.entries())
  test('fixed loadout, success and timeout · ' + task.name, () => {
    const g = create({ mode: 'challenge', challenge: id, weapon: 14, variants: guns.map(() => true) });
    g.equip(7);
    g.cycle(1);
    g.select(0);
    assert.equal(g.player.gun, task.gun);
    assert.equal(g.variant, -1);
    assert.equal(g.player.grenades, 0);
    for (let k = 0; k < (task.limit + 2) * 120 && !g.over; k++) {
      const input = pilot(g, k);
      if (task.kind === 'focus') {
        const e = g.enemies.find((o) => o.x > 40 && o.x < 1240);
        const aim = e && (Math.hypot(e.x - g.player.x, e.y - g.player.y) / g.gun.speed) * 0.35;
        input.slow = !!e && g.player.energy > 2 && !g.player.reload && g.player.cool < 0.035;
        input.x = e?.x + e?.vx * aim;
        input.y = e?.y + e?.vy * aim;
        input.fire = input.slow;
        input.move = 0;
        input.jump = input.roll = false;
      }
      if (task.kind === 'reflect') {
        const q = g.bullets.filter((q) => q.enemy && !q.hazard).sort((a, b) => b.y - a.y)[0];
        input.fire = !!q;
        input.x = q?.x;
        input.y = q?.y;
        input.move = 0;
        input.roll = input.jump = false;
      }
      g.step(dt, input);
    }
    assert(g.win, task.name + ' ' + g.objective + ' ' + g.reason);
    assert(g.stats.usage.every((n, idx) => idx === task.gun || n === 0));
    assert(!g.checkpoint);
    const timeout = create({ mode: 'challenge', challenge: id });
    timeout.real = task.limit;
    timeout.step(dt);
    assert(!timeout.win && timeout.reason === 'Zeit abgelaufen');
  });

test('Boss-Rush clears all encounters with ordinary controls and shared lives', () => {
  const g = create({ mode: 'rush', unlocked: 12, weapon: 13 });
  const bossesPlayed = new Set();
  for (let k = 0; k < 120 * 235 && !g.over; k++) {
    if (g.boss) bossesPlayed.add(g.boss.def.id);
    g.step(dt, pilot(g, k));
  }
  assert(g.win, g.objective + ' ' + g.reason);
  assert.deepEqual([...bossesPlayed], [12, 13, 14, 15]);
  assert(!g.checkpoint);
});

test('medals distinguish completion, bonus and accuracy and keep scores independent', () => {
  for (const [deaths, hits, expected] of [
    [1, 5, 1],
    [0, 2, 2],
    [0, 5, 3],
  ]) {
    const g = create();
    Object.assign(g.stats, { deaths, hits, shots: 10 });
    g.finish(true);
    assert.equal(g.report().medal, expected);
    assert.equal(g.score, deaths ? 0 : 2500);
  }
  const g = create({ mode: 'survival' });
  g.finish(false);
  assert.equal(g.report().medal, 0);
});

// Campaign inputs only. Ignore the optional relay and avoid shooting through it on the right route.

function flyFactory(g, reverse) {
  let warning = false, changed = false, firstAt = null;
  for (let k = 0; k < 120*120 && !g.over; k++) {
    const lead = g.enemies.find((e) => e.leader);
    const a = (reverse && lead) || g.enemies.find((o) => o.def.id === g.targetType());
    const input = pilot(g, k);
    input.fire = !!a;
    input.grenade = false;
    if (a) {
      const distance = Math.hypot(a.x - g.player.x, a.y - g.player.y);
      const aim = distance / g.gun.speed;
      input.x = a.x + a.vx * aim;
      input.y = a.y + a.vy * aim;
      if (lead && !reverse) {
        const theta = Math.atan2(input.y - g.player.y, input.x - g.player.x);
        const delta = theta - Math.atan2(lead.y - g.player.y, lead.x - g.player.x);
        if (Math.abs(Math.sin(delta)) < 0.27) input.fire = false;
      }
    }
    g.step(dt, input);
    if (g.belt.pending > 0) {
      warning = true;
      firstAt ??= g.world;
    }
    if (g.belt.direction === -1) changed = true;
  }
  return { warning, changed, firstAt };
}
test('Factory: both choices win with controls only, including checkpoints before, during and after reversal', () => {
  const stages = new Set();
  for (const seed of [17, 18, 43, 108, 761]) {
    for (const [weapon, reverse] of [[13, false], [13, true], [0, true]]) {
      const g = create({ level: 6, unlocked: 6, rand: seeded(seed), weapon });
      const path = flyFactory(g, reverse);
      assert.ok(g.win && g.progress === 4);
      assert.equal(path.warning, reverse);
      assert.equal(path.changed, reverse);
      assert.equal(g.enemies.some((e) => e.leader), !reverse);
      const cp = JSON.parse(JSON.stringify(g.checkpoint));
      assert.equal(cp.progress, 2);
      stages.add(cp.belt.pending ? 'warning' : cp.belt.direction);
      const h = create({ level: 6, unlocked: 6, rand: seeded(seed), checkpoint: cp });
      near(h.belt.offset, cp.belt.offset);
      near(h.belt.pending, cp.belt.pending);
      near(h.belt.direction, cp.belt.direction);
      assert.equal(h.enemies.some((e) => e.leader), !reverse);
      flyFactory(h, reverse);
      assert.ok(h.win && h.progress === 4);
      assert.equal(h.belt.direction, reverse ? -1 : 1);
    }
  }
  assert.deepEqual([...stages].sort(), [-1, 1, 'warning']);
});
test('Only the marked pilot warns once, the countdown follows world time, drops and Ted ride together', () => {
  const calls = [];
  const g = create({ level: 6, emit: (k) => calls.push(k) });
  const leader = g.enemies.find((e) => e.leader);
  assert.notEqual(leader.def.id, g.targetType());
  g.damage(g.spawn(leader.def.id, 140, 161), 500, { kind: 'laser' });
  assert.equal(g.belt.pending, 0);
  g.damage(leader, 500, { kind: 'laser' });
  g.damage(leader, 500, { kind: 'laser' });
  assert.equal(g.progress, 0);
  assert.equal(calls.filter((k) => k === 'warning').length, 1);
  g.alert('Andere Meldung');
  assert.match(g.beltAlert, /nach links/);
  g.enemies = [];
  g.spawnWait = 50;
  g.drops = [{ x: 250, y: FLOOR - 17, kind: 'shield', ground: true, life: 10 }];
  const start = g.player.x;
  advance(g, 1, { slow: true });
  near(g.belt.pending, g.map.conveyor.warning - .28);
  near(g.player.x - start, g.map.conveyor.speed * .28);
  near(g.drops[0].x - 250, g.player.x - start);
  advance(g, 1.5);
  assert.ok(g.belt.pending > 0 && g.belt.direction === 1);
  advance(g, .04);
  assert.match(g.beltAlert, /läuft links/);
  assert.equal(g.belt.direction, -1);
  const x = g.player.x, box = g.drops[0].x;
  advance(g, .25);
  near(g.player.x - x, -g.map.conveyor.speed / 4);
  near(g.drops[0].x - box, g.player.x - x);
  const deck = g.decks[0];
  Object.assign(g.player, { deck, x: deck.x + 25, y: deck.y, vy: 0, ground: true });
  advance(g, .25);
  near(g.player.x, deck.x + 25);
  assert.equal(g.belt.direction, -1);
});
test('Factory preserves boost, mirrored cans, live relay damage, old saves and a slot for the next carrier', () => {
  const g = create({ level: 6 });
  const leader = g.enemies.find((e) => e.leader);
  g.damage(leader, 41, { kind: 'rifle' });
  g.eventWait = 0;
  g.step(dt);
  g.saveCheckpoint();
  const before = JSON.parse(JSON.stringify(g.checkpoint));
  const loaded = create({ level: 6, checkpoint: before });
  near(loaded.hazard.wait, g.hazard.wait);
  near(loaded.enemies.find((e) => e.leader).hp, leader.hp);
  advance(loaded, 1.2);
  assert.ok(loaded.eventLeft > 0);
  const rightCans = loaded.bullets.filter((q) => q.hazard);
  assert.ok(rightCans.length === 2 && rightCans.every((q) => q.vx > 0));
  loaded.damage(loaded.enemies.find((e) => e.leader), 500, { kind: 'laser' });
  advance(loaded, 2);
  assert.equal(loaded.belt.direction, -1);
  loaded.saveCheckpoint();
  const again = create({ level: 6, checkpoint: JSON.parse(JSON.stringify(loaded.checkpoint)) });
  near(again.eventLeft, loaded.eventLeft);
  again.step(dt);
  near(again.belt.dx, -again.map.conveyor.surge * dt);
  again.environment();
  const cans = again.bullets.filter((q) => q.hazard);
  assert.ok(cans.length === 2 && cans.every((q) => q.vx < 0));
  assert.equal(before.belt.direction, 1);
  delete before.belt;
  const legacy = create({ level: 6, checkpoint: before });
  assert.equal(legacy.belt.direction, 1);
  assert.equal(legacy.enemies.filter((e) => e.leader).length, 1);
  legacy.enemies = legacy.enemies.filter((e) => e.leader);
  for (let j = 0; j < 7; j++) legacy.spawn(16, 250, 330);
  legacy.formation('line', [16]);
  advance(legacy, .65);
  assert.ok(legacy.enemies.some((e) => e.def.id === legacy.targetType()));
  for (const options of [{ level: 1 }, { level: 6, mode: 'survival' }, { level: 6, mode: 'training' }]) {
    const h = create(options);
    assert.ok(!h.belt && !h.enemies.some((e) => e.leader));
  }
  assert.notDeepEqual(maps[1].orders.map(([key]) => key), maps[6].orders.map(([key]) => key));
});

test('Überflug announces three passes, keeps free controls and gives no results for misses', () => {
  const g = create({ mode: 'training', flyby: true, weapon: 20 }), p = g.player;
  assert.equal(g.gun.id, 8);
  assert.equal(g.boxes.length, 0);
  assert.match(g.banner, /Späher von links/);
  g.step(dt, { aimX: -1, aimY: 0, move: 1, roll: true, jump: true, slow: true });
  assert(p.roll && p.vy < 0 && p.vx > 0 && p.face === -1 && g.focus && p.energy < 100);
  const flights = new Map(), waits = [];
  let lastClear = 0, crossing = false;
  for (let n = 0; n < 3600 && !g.over; n++) {
    g.step(dt);
    if (!g.enemies.length) continue;
    if (g.enemies.length === 2) crossing = true;
    for (const e of g.enemies) {
      if (!flights.has(e.id)) {
        assert(e.x < 0 || e.x > 1280);
        if (g.flyby.round > waits.length) waits.push(g.world - lastClear);
        flights.set(e.id, [g.flyby.round, e.def.id, e.dir, false]);
      }
      if ((e.x - p.x) * e.dir > 0) flights.get(e.id)[3] = true;
    }
    lastClear = g.world;
  }
  assert.deepEqual([...flights.values()], [[1, 0, 1, true], [2, 1, -1, true], [3, 2, 1, true], [3, 1, -1, true]]);
  assert(crossing && waits.length === 3 && waits.every((t) => t >= 1 && t < 2));
  assert(g.over && !g.win && !g.flyby.hits && !g.stats.kills && !g.stats.shots && !g.checkpoint);
  assert.equal(p.face, -1);
  const range = create({ mode: 'training', weapon: 20 });
  assert(!range.flyby && range.gun.id === 20 && range.enemies.length === 1);
  assert(!create({ flyby: true }).flyby);
});

test('Überflug scores only the first cockpit per pass, with and without manual focus', () => {
  const g = create({ mode: 'training', flyby: true, rand: () => 0.5 });
  // Fire through the usual input path. Lead each moving cockpit by the bullet flight time.
  for (let n = 0; n < 3600 && !g.over; n++) {
    const e = g.enemies.find((e) => Math.abs(e.x - g.player.x) < 170);
    const slow = g.flyby.round === 2 && !!e;
    if (!e || g.player.cool) {
      g.step(dt, { slow });
      continue;
    }
    const c = cockpitCenter(e), base = grip(g.player);
    const travel = (Math.hypot(c.x - base.x, c.y - base.y) - g.gun.length) / g.gun.speed;
    const time = travel * (slow ? 0.35 : 1);
    g.step(dt, { fire: true, slow, x: c.x + e.vx * time, y: c.y + e.vy * time });
  }
  assert(g.over && g.win && !g.checkpoint);
  assert.equal(g.stats.shots, 4);
  assert.equal(g.stats.kills, 4);
  assert.equal(g.stats.precision, 1);
  assert.equal(g.flyby.hits, 3);
  assert.deepEqual(g.flyby.results.map((r) => r.hit), ['Späher', 'Sturmfalke', 'Panzerheli']);
});

test('both pistol barrels start the shot and flash together before recoil, even overhead and running backwards', () => {
  const { aimAngle, nextHand } = require('../heli-ted/game.js');
  for (const face of [-1, 1])
    for (const angle of [-Math.PI / 2 + face * 0.001, face === 1 ? -0.21 : Math.PI + 0.21]) {
      const sounds = [];
      const g = create({ weapon: 1, rand: () => 0.5, emit: (name) => sounds.push(name) }),
        p = g.player;
      Object.assign(p, { face, vx: -face * 240 });
      for (const hand of [1, -1, 1, -1]) {
        const base = grip(p),
          x = base.x + Math.cos(angle) * 420,
          y = base.y + Math.sin(angle) * 420;
        assert.equal(nextHand(p), hand);
        p.angle = aimAngle(p, x, y);
        g.shoot();
        const q = g.bullets.at(-1),
          dx = Math.cos(p.angle),
          dy = Math.sin(p.angle),
          along = guns[1].length - (hand === -1 ? 7 : 0),
          across = hand === -1 ? -9 * face : 0;
        assert.equal(q.hand, hand);
        assert.equal(p.kick, 0);
        near(q.x, base.x + along * dx - across * dy);
        near(q.y, base.y + along * dy + across * dx);
        near((x - q.x) * q.vy - (y - q.y) * q.vx, 0);
        g.move(dt, dt, { move: -face });
        assert(p.kick > 0 && p.flash > 0 && p.vx * face < 0);
        near(p.flashOrigin.x, q.x);
        near(p.flashOrigin.y, q.y);
        near(p.flashOrigin.dx, dx);
        near(p.flashOrigin.dy, dy);
        while (p.cool) g.move(dt, dt, { move: -face });
        assert.equal(p.kick, 0);
        assert.equal(p.flashOrigin, null);
      }
      assert.equal(sounds.filter((name) => name === 'shot').length, 4);
    }
});

test('Ted recoils, spins down and reloads on his own clock, switching guns cancels the previous action', () => {
  for (const weapon of [0, 7, 8, 9]) {
    const a = create({ weapon }), b = create({ weapon });
    const p = a.player, q = b.player;
    advance(a, 0.025, { fire: true, slow: true });
    advance(b, 0.025, { fire: true });
    assert(p.kick > 0 && a.world < b.world);
    near(p.kick, q.kick);
    near(p.flash, q.flash);
    near(p.spinAngle, q.spinAngle);
    if (weapon === 7) {
      advance(a, 0.75, { fire: true, slow: true });
      near(p.spin, 1);
      const angle = p.spinAngle;
      a.step(dt);
      assert(p.spin > 0 && p.spin < 1 && angle !== p.spinAngle);
      advance(a, 0.7);
      near(p.spin, 0);
      const stopped = p.spinAngle;
      advance(a, 0.1);
      near(p.spinAngle, stopped);
    }
    if (weapon === 9) {
      Object.assign(p.bag[9], { mag: 1, reserve: 2 });
      a.reload();
      assert.equal(p.reloadRounds, 2);
      advance(a, 0.4, { slow: true });
      near(p.reload, guns[9].reload - 0.4);
    }
    if (weapon === 0) a.equip(8);
    else a.select(0);
    assert.equal(p.flashOrigin, null);
    for (const key of ['hand', 'spin', 'spinAngle', 'kick', 'recoil', 'flash', 'burst', 'reload'])
      assert.equal(p[key], 0, key);
  }
});

test('Single-life scores exclude deaths and checkpoint starts', () => {
  const g=create(); g.win=true;
  assert.equal(g.report().singleLife,true);
  g.saveCheckpoint();
  const resumed=create({checkpoint:g.checkpoint});
  resumed.win=true;
  assert.equal(resumed.report().singleLife,false);
  g.stats.deaths=1;
  assert.equal(g.report().singleLife,false);
});

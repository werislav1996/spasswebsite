// node --test tests/heli-ted.test.cjs
const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { guns, fleet, bosses, maps, lines } = require('../heli-ted/data.js');
const { HeliGame, pivot, grip, muzzle, contact, FLOOR } = require('../heli-ted/game.js');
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
test('12 different locations, 20 weapons, 60 recorded comments and local art', () => {
  assert.equal(new Set(maps.map((m) => m.name)).size, 12);
  assert.equal(new Set(guns.map((g) => g.type)).size, 20);
  assert.equal(new Set(lines).size, 60);
  for (const m of maps) {
    assert(m.decks.length >= 3 && m.decks.some((d) => d[3]));
    assert(fs.statSync(path.join(__dirname, '../heli-ted/art/sector-' + (m.id + 1) + '.webp')).size > 30000);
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
        near(q.x - base.x, Math.cos(a) * weapon.length);
        near(q.y - base.y, Math.sin(a) * weapon.length);
        const avg = g.bullets.reduce((sum, b) => sum + b.vy * Math.cos(a) - b.vx * Math.sin(a), 0);
        near(avg, 0);
      }
});
test('all 20 guns collide, consume magazines, reload and produce distinct projectiles', () => {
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
test('all twelve ships fly, animate, announce and execute role-specific attacks', () => {
  for (const f of fleet.slice(0, 12)) {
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
    if (f.id === 7) assert(friend.hp > 10);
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
    for (let j = 0; j < 120 * 140 && !g.over; j++) g.step(dt, pilot(g, j));
    assert(g.win, m.name + ' ' + g.objective + ' ' + g.reason + ' ' + g.stats.kills);
    assert(g.checkpoint);
    assert(g.report().accuracy <= 100);
    assert(g.stats.kills > 0);
  });

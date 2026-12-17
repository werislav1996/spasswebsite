'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
for (const name of ['data', 'levels', 'radio', 'player', 'weapons', 'projectiles', 'enemies', 'waves', 'save'])
  require('../serious-ted/' + name + '.js');
const { game, spawn, update, level, dist, fire, missiles, hit, crowd, move } = ST;
function fresh(mode = 'lab', id = 2) {
  const g = game({ mode, id });
  g.enemies.length = 0;
  g.p.z = 12;
  return g;
}
test('All 15 primary and secondary attacks damage a target and respect cooldowns', () => {
  for (const w of ST.weapons)
    for (const alt of [false, true]) {
      const g = fresh(),
        p = g.p;
      p.weapon = w.id;
      const e = spawn(g, 0, 0, w.id === 0 ? 10 : 3);
      e.hp = 2000;
      p.pitch = Math.atan2(e.y - p.y, dist(e, p));
      fire(g, alt);
      fire(g, alt);
      assert.equal(g.shots, 1);
      for (let i = 0; i < 160; i++) missiles(g, 0.016, 0.016);
      assert.ok(e.hp < 2000, w.name + (alt ? ' secondary' : ' primary'));
    }
});
test('Scatter, penetration, chain, reflection, roll-through, frost and lost ammunition', () => {
  for (const id of [5, 9, 11, 12, 13, 14]) {
    const g = fresh(),
      p = g.p;
    p.weapon = id;
    const a = spawn(g, 0, 0, 2),
      b = spawn(g, 0, 0, 0);
    fire(g);
    for (let i = 0; i < 100; i++) missiles(g, 0.016, 0.016);
    assert.ok(a.hp < a.max && b.hp < b.max, 'gun ' + id);
    if (id === 12) assert.ok(a.ice);
  }
  const g = fresh('survival');
  g.p.weapon = 0;
  ST.launch(g, { x: 0, y: 1, z: 10 }, { x: 0, y: 0, z: 6 }, 3, 15, true);
  fire(g);
  assert.ok(g.bullets[0].vz < 0 && !g.bullets[0].enemy);
  g.p.weapon = 7;
  g.p.cool = 0;
  g.p.ammo[3] = 0;
  fire(g);
  assert.equal(g.p.weapon, 1);
});
test('Enemies wind up, execute attacks and expose the phases and weak spots of all four bosses', () => {
  for (const t of ST.types) {
    const g = fresh('survival');
    g.p.power[3] = 60;
    const e = spawn(g, t.id, 0, 12 - (t.range ? 9 : 1.9));
    e.cool = 0;
    crowd(g, 0.016);
    assert.ok(e.wind > 0, t.name);
    for (let j = 0; j < 99; j++) crowd(g, 0.016);
    assert.ok(e.turn >= 1, t.name + ' did not attack');
    if (t.boss) {
      for (const phase of [2, 3]) {
        e.hp = e.max * (phase === 2 ? 0.57 : 0.27);
        crowd(g, 0.016);
        assert.equal(e.phase, phase);
        e.cool = e.think = e.dash = e.wind = 0;
        e.x = 0;
        e.z = 0;
        const turns = e.turn;
        for (let j = 0; j < 101; j++) crowd(g, 0.016);
        assert.ok(e.turn > turns, t.name + ' phase ' + phase);
      }
      const w = fresh(),
        b = spawn(w, t.id, 0, -9);
      w.p.weapon = 9;
      w.p.pitch = Math.atan2(t.weak - w.p.y, dist(w.p, b));
      fire(w);
      assert.ok(b.hp < b.max - 125, t.name + ' weak point');
    }
  }
});
test('All power-ups and ammo are functional and timed powers expire', () => {
  const g = fresh('survival'),
    p = g.p;
  p.hp = 35;
  p.armor = 0;
  ST.pickup(g, 0);
  assert.equal(p.hp, 75);
  ST.pickup(g, 1);
  assert.equal(p.hp, 200);
  ST.pickup(g, 2);
  assert.equal(p.armor, 50);
  for (let i = 3; i < 10; i++) {
    ST.pickup(g, i);
    assert.ok(p.power[i] > 0);
  }
  ST.hurt(g, 500, p);
  assert.equal(p.hp, 200);
  const n = p.ammo[2];
  p.weapon = 6;
  fire(g);
  assert.equal(p.ammo[2], n);
  ST.pickup(g, 10);
  assert.ok(p.ammo[2] > n);
  for (let i = 0; i < 1100; i++) ST.walk(g, {}, 0.016);
  assert.deepEqual(p.power, {});
});
test('The five secret chambers in each map open from the floor and grant their rewards', () => {
  for (const m of ST.missions) {
    const g = game({ id: m.id });
    g.cleared = 3;
    assert.equal(g.map.rooms.length, 5);
    for (const a of g.map.rooms) {
      g.area = a.i;
      const p = g.p;
      p.x = a.door.x - a.side * 2;
      p.z = a.z;
      assert.ok(g.map.legal(p.x, p.z, 0.45, 3));
      assert.ok(!g.map.legal(a.x, a.z, 0.45, 3));
      ST.interact(g);
      assert.ok(a.open);
      for (let j = 0; j < 48; j++) {
        move(g, p, 0.2 * a.side, 0);
        ST.walk(g, {}, 0.01);
      }
      assert.ok(a.found, m.name + ' room ' + a.id);
      assert.ok(dist(a, p) < 1);
    }
  }
});
// Navigate the same walkable rectangles as a player. Defeat the wave via the damage
// API, leaving checkpoint, wait, spawn, gate, extraction and save code unchanged.
test('24 checkpoints, 72 waves, 16 bridge crossings and eight extractions', () => {
  for (let id = 0; id < 8; id++) {
    const saves = [],
      g = game({
        id,
        emit: (k, s) => {
          if (k === 'save') saves.push(s);
        },
      });
    const p = g.p;
    function go(x, z) {
      for (let k = 0; k < 2500 && Math.hypot(x - p.x, z - p.z) > 0.14; k++) {
        const d = Math.hypot(x - p.x, z - p.z);
        move(g, p, (0.14 * (x - p.x)) / d, (0.14 * (z - p.z)) / d);
        update(g, {}, 0.001);
      }
      assert.ok(
        Math.hypot(x - p.x, z - p.z) < 0.2,
        'route ' + id + ' / ' + g.area + ' from ' + p.x + ',' + p.z + ' to ' + x + ',' + z,
      );
    }
    for (let i = 0; i < 3; i++) {
      assert.equal(g.area, i);
      assert.equal(saves.length, i + 1);
      const restored = game({ save: JSON.parse(JSON.stringify(saves.at(-1))) });
      assert.equal(restored.area, i);
      assert.equal(restored.id, id);
      assert.equal(restored.score, g.score);
      assert.deepEqual(restored.p.owned, p.owned);
      for (let j = 1; j <= 3; j++) {
        assert.equal(g.wave, j);
        assert.ok(g.enemies.length > 0);
        if (i === 2 && j === 3 && g.map.m.boss) assert.equal(g.enemies[0].id, g.map.m.boss);
        for (const e of g.enemies) hit(g, e, 100000);
        update(g, {}, 0.016);
        if (j < 3) for (let k = 0; k < 282; k++) update(g, {}, 0.016);
      }
      assert.equal(g.cleared, i + 1);
      const c = g.map.centres[i],
        link = g.map.links[i] || g.map.exit;
      go(c.x, c.z + 37);
      go(c.x, c.z - 40);
      go(link.x, c.z - 40);
      go(link.x, link.z - (i < 2 ? 24 : 0));
    }
    ST.interact(g);
    assert.equal(g.status, 'won');
    assert.equal(g.round, 9);
  }
});
test('Rush, crowd cap, pooling, demo and comments', () => {
  const g = game({ mode: 'rush', id: 7 });
  for (let j = 0; j < 4; j++) {
    const b = g.enemies[0];
    assert.equal(b.id, 18 + j);
    hit(g, b, 10000);
    for (let i = 0; i < 321; i++) update(g, {}, 0.016);
  }
  assert.equal(g.status, 'won');
  const s = fresh('survival');
  s.p.power[3] = 45;
  for (let i = 0; i < 150; i++) spawn(s, i % 18, (i % 15) * 3 - 20, Math.floor(i / 15) * 3 - 21);
  assert.equal(s.enemies.length, 128);
  hit(s, s.enemies[0], 20000);
  crowd(s, 0.016);
  assert.ok(s.grave.length);
  spawn(s, 8, 0, 0);
  assert.equal(s.grave.length, 0);
  for (let i = 0; i < 300; i++) update(s, {}, 0.016);
  assert.ok(s.enemies.every((e) => Number.isFinite(e.x + e.y + e.z)));
  const d = game({ mode: 'survival', id: 2, demo: true });
  for (let i = 0; i < 660; i++) update(d, ST.demoInput(d, 0.016), 0.016);
  assert.ok(d.kills > 0 && d.shots > 0);
  assert.ok(!d.save);
  assert.ok(new Set(Object.values(ST.lines).flat()).size >= 100);
});
test('All campaign pickups are reachable, all guns are represented, gated routes stay closed', () => {
  const arsenal = new Set([0, 1]);
  for (const m of ST.missions) {
    const map = level(m.id);
    for (const a of map.items) {
      if (a.g >= 0) arsenal.add(a.g);
      assert.ok(map.legal(a.x, a.z, 0.45, 3));
    }
    for (const link of map.links) {
      assert.ok(!map.legal(link.x, link.z, 0.45, link.link - 1));
      assert.ok(map.legal(link.x, link.z, 0.45, link.link));
    }
  }
  assert.equal(arsenal.size, 15);
});
test('Checkpoints persist recovered gear, drops and documents. A death cannot overwrite one', () => {
  const g = game({ id: 1 });
  g.p.owned[14] = true;
  g.p.weapon = 14;
  g.map.rooms[0].open = g.map.rooms[0].found = true;
  for (let i = 0; i < 3; i++) {
    for (const e of g.enemies) hit(g, e, 1e5);
    for (let j = 0; j < 300; j++) update(g, {}, 0.016);
  }
  g.p.x = g.map.links[0].x;
  g.p.z = -86;
  update(g, {}, 0.016);
  assert.equal(g.area, 1);
  const saved = g.save;
  assert.ok(saved.drops.length > 0);
  ST.hurt(g, 10000, g.p);
  assert.equal(g.status, 'lost');
  const restored = game({ save: saved });
  assert.ok(restored.p.hp > 0 && restored.map.rooms[0].found && restored.p.owned[14]);
  assert.equal(restored.map.items.length, g.map.items.length);
  assert.equal(restored.map.items.filter((a) => a.slot !== undefined).length, saved.drops.length);
  const backup = global.localStorage;
  try {
    global.localStorage = {
      getItem() {
        throw Error('disabled');
      },
      setItem() {
        throw Error('disabled');
      },
    };
    assert.equal(ST.storage.write('save', saved), false);
    assert.equal(ST.storage.read('save').area, 1);
  } finally {
    global.localStorage = backup;
  }
});
test('Omega pulls in loose supplies and incoming rockets, freeze stops regular attackers', () => {
  const g = fresh('survival');
  const boss = spawn(g, 20, 0, 0);
  boss.wind = 1;
  const item = g.map.items[0];
  item.x = 0;
  item.z = 8;
  ST.launch(g, { x: 0, y: 1, z: 5.4 }, { x: 0, y: 0, z: -23 }, 7, 220, false, 8);
  crowd(g, 0.016);
  missiles(g, 0.016, 0.016);
  assert.equal(g.bullets.length, 0);
  assert.equal(boss.hp, boss.max);
  assert.ok(item.z < 8 && g.p.z < 12);
  const e = spawn(g, 0, 0, 5);
  e.ice = 1;
  crowd(g, 0.1);
  assert.equal(e.z, 5);
});

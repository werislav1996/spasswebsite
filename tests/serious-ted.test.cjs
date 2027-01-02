'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
for (const name of [
  'data',
  'levels',
  'radio',
  'player',
  'weapons',
  'projectiles',
  'enemies',
  'encounters',
  'waves',
  'reactions',
  'save',
])
  require('../serious-ted/' + name + '.js');
const { game, spawn, update, level, dist, fire, missiles, hit, crowd, move } = ST;
function fresh(mode = 'lab', id = 2) {
  const g = game({ mode, id });
  g.enemies.length = 0;
  g.p.z = 12;
  return g;
}
test('All 26 weapons hit at their intended range, including secondary fire and scope', () => {
  for (const w of ST.weapons)
    for (const alt of [false, true]) {
      const g = fresh(),
        p = g.p;
      p.weapon = w.id;
      const e = spawn(g, 0, 0, [0, 15, 16].includes(w.id) ? 10 : 3);
      e.hp = 2000;
      p.pitch = Math.atan2(e.y - p.y, dist(e, p));
      if (w.id === 20 && alt) {
        fire(g, true);
        assert.equal(p.zoom, true);
        assert.equal(g.shots, 0);
      }
      fire(g, alt && w.id !== 20);
      fire(g, alt && w.id !== 20);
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
test('Enemies wind up, execute attacks and expose the phases and weak spots of all seven bosses', () => {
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
      fire(w, true);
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
      p.vx = p.vz = p.vy = 0;
      p.y = 1.68;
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
      if (a.id === 3) {
        assert.ok(p.vy > 0 && p.launchTime > 0);
        p.launchTime = 0;
      } else assert.ok(dist(a, p) < 1);
      assert.ok(g.p.owned[g.map.rooms[0].reward]);
      assert.ok(a.name);
    }
  }
});
// Fast path for script assertions. The input-only pilot covers real travel and combat.
function resolveStage(g) {
  const t = g.task,
    p = g.p;
  if (t && !t.done) {
    p.x = t.x;
    p.z = t.z;
    p.y = g.map.height(p.x, p.z) + 1.68;
    if (t.kind === 'generator') {
      p.z += 7;
      p.y = t.y;
      p.yaw = p.pitch = p.cool = 0;
      p.weapon = 17;
      fire(g);
    }
  }
  for (const e of [...g.enemies]) hit(g, e, 1e5);
  update(g, { use: true }, 0.025);
}
function finishSection(g) {
  const i = g.area;
  for (let k = 0; k < 1700 && (g.cleared === i || g.flight) && g.status === 'play'; k++) resolveStage(g);
  assert.equal(g.cleared, i + 1, g.id + '/' + i + ' ' + ST.objective(g));
}
function cross(g) {
  const link = g.map.links[g.area],
    c = g.map.centres[g.area + 1];
  g.p.x = link.x;
  g.p.z = link.z;
  update(g, {}, 0.016);
  for (const e of g.enemies) hit(g, e, 1e5);
  g.p.z = c.z + c.d / 2 - 3;
  update(g, {}, 0.016);
}
test('Valley pickup stays in view on a new campaign and on a saved terrace-edge spawn', () => {
  const g = game({ id: 1 });
  const terrace = g.map.floors[0];
  const edge = terrace.z + terrace.d / 2;
  assert.ok(g.p.z < edge && g.p.z > edge - 0.1);
  assert.equal(g.save.p.z, g.p.z);
  const save = g.save;
  save.p.z = edge;
  assert.equal(game({ save }).p.z, g.p.z);
  save.p.z = edge - 7;
  assert.equal(game({ save }).p.z, edge - 7);
});

test('Every campaign script, 24 checkpoints, 16 crossings and eight extractions', () => {
  const seen = new Set();
  for (let id = 0; id < 8; id++) {
    const saves = [],
      g = game({
        id,
        emit: (k, s) => {
          if (k === 'save') saves.push(s);
          if (k === 'spawn' && s.t.boss) seen.add(s.id);
        },
      });
    for (let i = 0; i < 3; i++) {
      assert.equal(g.area, i);
      const extra = i === 2 ? (id === 5 ? 3 : id === 6 ? 1 : 0) : 0;
      assert.equal(saves.length, i + 1 + extra);
      assert.equal(saves.at(-1).area, i);
      const restored = game({ save: JSON.parse(JSON.stringify(saves.at(-1))) });
      assert.equal(restored.id, id);
      assert.equal(restored.area, i);
      assert.equal(restored.score, saves.at(-1).score);
      assert.deepEqual(restored.p.owned, g.p.owned);
      assert.equal(restored.cursor, 1);
      finishSection(g);
      assert.equal(g.cursor, ST.scripts[id][i].length);
      if (i < 2) cross(g);
    }
    assert.equal(g.round, ST.scripts[id].flat().filter((a) => ['boss', 'army'].includes(a.kind)).length);
    Object.assign(g.p, g.map.exit);
    update(g, {}, 0.016);
    assert.equal(g.status, 'play');
    ST.interact(g);
    assert.equal(g.status, 'won');
  }
  assert.deepEqual([...seen].sort(), ST.bosses);
});
test('Rush, crowd cap, pooling, demo and comments', () => {
  const g = game({ mode: 'rush', id: 7 });
  for (let j = 0; j < ST.bosses.length; j++) {
    const b = g.enemies[0];
    assert.equal(b.id, ST.bosses[j]);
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
  const arsenal = new Set(ST.player(0).owned.flatMap((v, i) => (v ? [i] : [])));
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
  assert.equal(arsenal.size, ST.weapons.length);
});
test('Checkpoints persist recovered gear, drops and documents. A death cannot overwrite one', () => {
  const g = game({ id: 1 });
  g.p.owned[14] = true;
  g.p.weapon = 14;
  g.map.rooms[0].open = g.map.rooms[0].found = true;
  finishSection(g);
  cross(g);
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

test('Charge/release, scope edge, spin-up, hot barrel, swarm, ricochets and bomb scarcity', () => {
  const g = fresh(),
    p = g.p;
  p.weapon = 21;
  for (let i = 0; i < 110; i++) update(g, { fire: true }, 0.01);
  assert.equal(g.shots, 0);
  assert.equal(p.charge, 1);
  update(g, {}, 0.01);
  assert.equal(g.shots, 1);
  assert.ok(g.bullets[0].radius > 1);
  const a = spawn(g, 15, 0, 0),
    b = spawn(g, 15, 0, -4);
  for (let i = 0; i < 40; i++) update(g, {}, 0.01);
  assert.ok(a.hp <= 0 && b.hp <= 0);
  ST.equip(g, 20);
  for (let i = 0; i < 10; i++) update(g, { alt: true }, 0.016);
  assert.ok(p.zoom);
  update(g, {}, 0.02);
  update(g, { alt: true }, 0.02);
  assert.ok(!p.zoom);
  ST.equip(g, 6);
  update(g, { fire: true }, 0.1);
  const cold = p.cycleLength;
  for (let i = 0; i < 50; i++) update(g, { fire: true }, 0.016);
  assert.ok(p.spin === 1 && p.cycleLength < cold);
  ST.equip(g, 19);
  const e = spawn(g, 17, 0, 3);
  update(g, { fire: true }, 0.1);
  assert.ok(e.burn > 0);
  ST.equip(g, 23);
  update(g, { fire: true }, 0.1);
  assert.equal(g.bullets.filter((b) => b.id === 23 && b.lock === e).length, 6);
  const ric = fresh();
  ric.p.weapon = 8;
  fire(ric);
  for (let i = 0; i < 89; i++) missiles(ric, 0.01, 0.01);
  assert.ok(ric.bullets[0].vy > 0);
  const s = fresh('survival');
  s.p.weapon = 22;
  s.p.power[4] = 30;
  s.p.ammo[7] = 1;
  fire(s);
  assert.equal(s.p.ammo[7], 0);
  ST.pickup(s, 10);
  assert.equal(s.p.ammo[7], 0);
  s.p.cool = 0;
  fire(s);
  assert.equal(s.shots, 1);
});
test('Director waits for the actual action. A failed rescue and a missed deadline stop the run', () => {
  const g = game();
  while (!g.task) resolveStage(g);
  assert.equal(g.task.kind, 'bait');
  const n = g.cursor;
  for (let i = 0; i < 100; i++) update(g, { use: true }, 0.02);
  assert.equal(n, g.cursor);
  resolveStage(g);
  assert.equal(g.enemies.length, 33);
  const gen = game({ id: 6 });
  while (!gen.task) resolveStage(gen);
  const t = gen.task;
  assert.equal(t.kind, 'generator');
  gen.p.x = t.x;
  gen.p.z = t.z;
  update(gen, { use: true }, 0.01);
  assert.equal(t.hp, 330);
  finishSection(gen);
  cross(gen);
  resolveStage(gen);
  assert.equal(gen.task.kind, 'escape');
  gen.task.deadline = gen.time;
  update(gen, {}, 0.01);
  assert.equal(gen.status, 'lost');
  const rescue = game({ id: 3 });
  finishSection(rescue);
  cross(rescue);
  resolveStage(rescue);
  assert.ok(rescue.task.started);
  rescue.task.hp = 0;
  update(rescue, {}, 0.01);
  assert.equal(rescue.status, 'lost');
});
test('Legacy v1 checkpoint keeps slots, inventory, drops and discoveries through two loads', () => {
  const s = game({ id: 3 }).save;
  delete s.version;
  delete s.round;
  s.area = 2;
  s.p.z = -217;
  s.p.weapon = 14;
  s.p.owned = s.p.owned.slice(0, 15);
  s.p.owned[14] = true;
  s.p.ammo = s.p.ammo.slice(0, 7);
  s.rooms[1] = [true, true];
  s.items = s.items.slice(0, 34);
  s.items[6] = true;
  s.drops = [{ slot: 1, key: 34, x: 1, z: -130, k: 2, g: -1 }];
  s.items.push(true);
  const g = game({ save: s }),
    h = game({ save: g.save });
  for (const a of [g, h]) {
    assert.ok(a.map.legal(a.p.x, a.p.z, 0.45, 2));
    assert.equal(a.p.weapon, 14);
    assert.equal(a.p.ammo.length, 8);
    assert.ok(a.p.owned[14] && a.p.owned[17]);
    assert.ok(a.map.rooms[1].found && a.map.items[6].taken);
    assert.ok(!a.map.items[34].taken && a.map.items.at(-1).taken);
    assert.equal(a.map.items.at(-1).z, -172);
  }
});
test('No reserve is discarded at low capacity and a full 300-enemy grid stays finite', () => {
  const g = game({ id: 2, limit: 32 });
  assert.equal(g.enemies.length, 32);
  assert.equal(g.reserves.length, 1);
  finishSection(g);
  assert.ok(g.kills >= 142);
  const large = game({ mode: 'survival', id: 2, limit: 300 });
  large.enemies.length = 0;
  large.p.power[3] = 30;
  for (let i = 0; i < 300; i++) spawn(large, i % 18, ((i % 25) - 12) * 3, -54 + Math.floor(i / 25) * 4);
  assert.equal(large.enemies.length, 300);
  for (let j = 0; j < 120; j++) update(large, {}, 1 / 90);
  assert.ok(large.enemies.every((e) => Number.isFinite(e.x + e.y + e.z)));
});

test('Boss counters interrupt attacks. The two phase transitions destroy real cover', () => {
  for (const [i, id] of ST.bosses.entries()) {
    const g = fresh('survival');
    const e = spawn(g, id, 0, -21);
    const weapon = [2, 19, 11, 7, 12, 20, 21][i];
    e.wind = 0.66;
    hit(g, e, 40, false, false, weapon);
    assert.equal(e.wind, 0, e.t.name);
    assert.ok(e.hp < e.max - 40);
    for (const phase of [2, 3]) {
      hit(g, e, 1e5, false, false, weapon);
      assert.ok(e.hp > 0);
      crowd(g, 0.01);
      assert.equal(e.phase, phase);
      assert.equal(g.map.blocks.filter((a) => a.owner === e.serial).length, 3 - phase);
    }
    hit(g, e, 1e5, false, false, weapon);
    assert.ok(e.hp <= 0);
  }
});
test('Abandoned lift waits, lowers and can be boarded again. Disembarkation stays clear', () => {
  const g = game({ id: 4 });
  finishSection(g);
  cross(g);
  const lift = g.map.platforms[0];
  for (let i = 0; i < 130; i++) resolveStage(g);
  assert.ok(lift.active && lift.h > 4);
  const z = lift.z;
  g.p.x += 8;
  g.p.y = 1.68;
  g.p.power[3] = 30;
  for (let i = 0; i < 145; i++) update(g, {}, 0.02);
  assert.equal(lift.z, z);
  assert.ok(lift.h < 2);
  for (let i = 0; i < 430 && lift.active; i++) resolveStage(g);
  assert.ok(!lift.active && lift.h < 0.1 && lift.z === lift.end);
});
test('Guard attackers hurt Martin, and the rescue is not completed on a timer alone', () => {
  const g = game({ id: 3 });
  finishSection(g);
  cross(g);
  for (let i = 0; i < 900; i++) update(g, {}, 0.025);
  assert.ok(!g.task.started && !g.protectedMartin);
  resolveStage(g);
  const t = g.task;
  g.p.power[3] = 30;
  for (let i = 0; i < 750 && t.hp === 160; i++) update(g, {}, 0.025);
  assert.ok(t.hp < 160);
});
test('Survival grows through two bosses, replenishes and respects a low cap', () => {
  const g = game({ mode: 'survival', limit: 36 });
  for (let round = 1; round <= 11; round++) {
    assert.equal(g.round, round);
    assert.ok(g.enemies.length <= 36);
    assert.equal(g.enemies.filter((e) => e.t.boss).length, round % 5 === 0 ? 1 : 0);
    for (const e of g.enemies) hit(g, e, 1e5);
    for (let j = 0; j < 300 && g.round === round; j++) update(g, {}, 0.02);
  }
  assert.equal(g.round, 12);
});
test('Invalid JSON or a corrupt checkpoint is ignored without clearing unrelated storage', () => {
  const backup = global.localStorage;
  try {
    for (const raw of ['{', 'null', '{"id":91}', '{}']) {
      // A fresh module has no tab-local writes from other tests.
      delete require.cache[require.resolve('../serious-ted/save.js')];
      require('../serious-ted/save.js');
      global.localStorage = { getItem: () => raw };
      assert.equal(ST.storage.read('save', null), null);
    }
  } finally {
    global.localStorage = backup;
  }
});

test('The tomb opens only after taking the seal and a closing press hits its actual row', () => {
  const tomb = game({ id: 2 });
  finishSection(tomb);
  cross(tomb);
  const wall = tomb.map.blocks.find((a) => a.coffin);
  assert.ok(!tomb.map.legal(wall.x, wall.z));
  assert.equal(tomb.task.kind, 'key');
  resolveStage(tomb);
  assert.equal(tomb.task.kind, 'switch');
  assert.equal(tomb.keys, 1);
  resolveStage(tomb);
  assert.ok(tomb.map.legal(wall.x, wall.z));
  const g = game({ id: 6 });
  finishSection(g);
  cross(g);
  resolveStage(g);
  const t = g.task;
  assert.equal(t.kind, 'escape');
  const hp = g.p.hp;
  g.p.x = t.x;
  g.p.z = t.z + 79;
  g.time = ST.pressTime(t, 0);
  update(g, {}, 0.01);
  assert.equal(t.crushed, 1);
  assert.ok(g.p.hp < hp);
});

// Flood from an actual entry point, using player collision and the current gate limit.
// A legal coordinate alone is insufficient when two decks do not connect.
function reachable(map, p, cleared) {
  const width = 420,
    queue = [],
    seen = new Set();
  const key = (x, z) => x + z * width;
  function visit(x, z) {
    const k = key(x, z);
    if (seen.has(k) || !map.legal(x, z, 0.45, cleared)) return;
    seen.add(k);
    queue.push([x, z]);
  }
  visit(Math.round(p.x), Math.round(p.z));
  for (let i = 0; i < queue.length; i++) {
    const [x, z] = queue[i];
    visit(x + 1, z);
    visit(x - 1, z);
    visit(x, z + 1);
    visit(x, z - 1);
  }
  return (a) =>
    [Math.floor(a.x), Math.ceil(a.x)].some((x) => [Math.floor(a.z), Math.ceil(a.z)].some((z) => seen.has(key(x, z))));
}
test('24 sector starts connect to all 40 closed doorsteps, pickups and exits before the next lock', () => {
  let doors = 0,
    sectors = 0;
  for (const m of ST.missions) {
    const g = game({ id: m.id });
    for (let i = 0; i < 3; i++) {
      const loaded = game({ save: structuredClone(g.save) });
      assert.equal(loaded.area, i);
      const walk = reachable(loaded.map, loaded.p, i);
      assert.ok(walk(loaded.p));
      for (const a of loaded.map.rooms.filter((a) => a.i === i)) {
        assert.ok(walk({ x: a.door.x - a.side * 2, z: a.z }), m.name + ' ' + a.name);
        assert.ok(!walk(a));
        doors++;
      }
      for (const a of loaded.map.items.filter((a) => a.slot === undefined && Math.abs(a.z + 174 * i) < 70))
        assert.ok(walk(a), m.name + ' ' + a.key);
      if (i < 2) {
        assert.ok(!walk(loaded.map.links[i]));
        assert.ok(!walk(loaded.map.centres[i + 1]));
      } else assert.ok(walk(loaded.map.exit));
      sectors++;
      finishSection(g);
      if (i < 2) cross(g);
    }
  }
  assert.equal(doors, 40);
  assert.equal(sectors, 24);
});
test('All six sluice orders persist after each defence, including deferred waves and pickups', () => {
  const initial = game({ id: 5 });
  finishSection(initial);
  cross(initial);
  const walk = reachable(initial.map, initial.p, 1);
  assert.ok(initial.map.stations.every(walk));
  for (const order of ['012', '021', '102', '120', '201', '210']) {
    let g = game({ save: initial.save, limit: 4 });
    for (const id of order) {
      const station = g.map.stations[Number(id)];
      Object.assign(g.p, { x: station.x, z: station.z });
      update(g, { use: true }, 0.025);
      assert.equal(g.task.id, station.id);
      assert.ok(g.task.started && g.reserves.length);
      const before = g.defended.length;
      for (let j = 0; j < 300 && g.defended.length === before; j++) {
        for (const e of g.enemies) assert.ok(walk(e), station.name + ' blocked attacker');
        resolveStage(g);
      }
      assert.equal(g.defended.join(''), order.slice(0, before + 1));
      assert.equal(g.cleared, before === 2 ? 2 : 1);
      assert.equal(g.enemies.length + g.reserves.length, 0);
      const saved = JSON.parse(JSON.stringify(g.save));
      g = game({ save: saved, limit: 4 });
      assert.deepEqual(g.defended, saved.defended);
      assert.equal(g.score, saved.score);
      assert.deepEqual(g.p.ammo, saved.p.ammo);
      update(g, { use: true }, 0.025);
      assert.equal(g.enemies.length, 0, 'No second reward for a secured post');
    }
    assert.equal(g.cleared, 2);
  }
});
test('Unattended sluices are damaged by real melee attacks and losing keeps the last good checkpoint', () => {
  const g = game({ id: 5 });
  finishSection(g);
  cross(g);
  const a = g.map.stations[1];
  Object.assign(g.p, { x: a.x, z: a.z });
  update(g, { use: true }, 0.025);
  g.p.power[3] = 120;
  g.p.x = g.map.centres[1].x;
  for (let i = 0; i < 2000 && g.status === 'play'; i++) update(g, {}, 0.025);
  assert.equal(g.status, 'lost');
  assert.ok(g.task.hp <= 0 && g.p.hp > 0);
  assert.deepEqual(game({ save: g.save }).defended, []);
});
test('Flight checkpoint restores a fresh pursuit at both caps, open lanes and a real second deadline', () => {
  const g = game({ id: 6 });
  finishSection(g);
  cross(g);
  resolveStage(g);
  const first = reachable(g.map, g.p, g.cleared);
  assert.ok(g.enemies.length && g.enemies.every(first));
  assert.ok(g.map.runways.every((a) => !first(a)));
  const kills = g.kills;
  Object.assign(g.p, { x: g.task.x, z: g.task.z });
  update(g, {}, 0.025);
  assert.equal(g.kills, kills);
  assert.ok(g.flight && g.save.flight);
  assert.equal(g.save.area, 1);
  const walk = reachable(g.map, g.p, g.cleared);
  for (const limit of [3, 128]) {
    const retry = game({ save: structuredClone(g.save), limit });
    assert.equal(retry.task.leg, 2);
    assert.equal(retry.task.deadline - retry.time, 12);
    assert.ok(retry.enemies.every(walk));
    assert.ok(retry.map.runways.every(walk));
    assert.equal(retry.enemies.length, Math.min(limit, 27));
    assert.equal(retry.score, g.save.score);
    retry.time = retry.task.deadline;
    update(retry, {}, 0.025);
    assert.equal(retry.status, 'lost');
    assert.ok(retry.save.flight);
    for (const index of [0, 1]) {
      const h = game({ save: retry.save, limit });
      const lane = h.map.runways[index];
      Object.assign(h.p, { x: lane.x, z: lane.z - 1 });
      update(h, {}, 0.025);
      assert.ok(h.task.crossed && walk(h.task));
      Object.assign(h.p, { x: h.task.x, z: h.task.z });
      update(h, {}, 0.025);
      assert.equal(h.enemies.length + h.bullets.length + h.marks.length + h.reserves.length, 0);
      update(h, {}, 0.025);
      assert.equal(h.area, 2);
      assert.equal(h.task.kind, 'generator');
      assert.ok(!h.flight && !h.save.flight);
      assert.equal(h.kills, kills);
    }
  }
});
test('Alternative modes keep their original arena geometry and no campaign state', () => {
  for (const mode of ['survival', 'rush', 'lab'])
    for (const id of [5, 6]) {
      const g = game({ mode, id });
      assert.equal(g.map.floors.length, 5);
      assert.equal(g.map.runways.length + g.map.stations.length, 0);
      assert.equal(g.save, undefined);
    }
});

// Exercise the actual local Three.js meshes and pivots without a browser or a mock scene.
global.window = global;
require('../assets/cast/three.min.js');
for (const name of ['models', 'weapon-parts', 'arsenal', 'weapon-animation']) require('../serious-ted/' + name + '.js');
const nearValue = (actual, expected, epsilon = 1e-7) =>
  assert.ok(Math.abs(actual - expected) < epsilon, actual + ' != ' + expected);
const worldPoint = (node) => node.getWorldPosition(new THREE.Vector3());
function armed(id) {
  const g = fresh();
  g.p.weapon = id;
  return { g, p: g.p, gun: ST.weaponModel(id) };
}
test('Main weapon balance and live cooldowns are unchanged for both modes and overdrive', () => {
  // Pool, nominal cadence, damage, projectiles, speed, splash from 93820b7.
  const original = [
    [-1, 0.37, 135, 1, 0, 3.8],
    [-1, 0.144, 38, 1, 0, 0],
    [1, 0.72, 22, 14, 0, 0],
    [1, 0.235, 15, 8, 0, 0],
    [0, 0.066, 23, 1, 0, 0],
    [0, 0.113, 48, 1, 0, 0],
    [2, 0.045, 29, 1, 0, 0],
    [3, 0.69, 255, 1, 35, 8],
    [3, 0.48, 185, 1, 32, 9],
    [4, 0.094, 66, 1, 94, 0],
    [4, 0.19, 82, 1, 39, 4.7],
    [4, 0.38, 100, 1, 0, 12],
    [4, 0.156, 47, 1, 47, 5],
    [5, 0.74, 320, 1, 32, 3],
    [6, 1.05, 690, 1, 36, 18],
    [-1, 0.19, 112, 1, 0, 3.2],
    [-1, 0.065, 51, 1, 0, 3.8],
    [-1, 0.31, 118, 1, 0, 0],
    [1, 0.49, 22, 10, 0, 0],
    [4, 0.068, 38, 1, 0, 16],
    [0, 0.86, 455, 1, 0, 0],
    [5, 0.82, 350, 1, 51, 0],
    [7, 1.4, 1250, 1, 0, 74],
    [6, 0.68, 110, 6, 32, 3],
    [3, 0.82, 165, 3, 28, 6],
    [-1, 0.174, 70, 1, 0, 0],
  ];
  assert.deepEqual(
    ST.weapons.map((w) => [w.pool, w.delay, w.damage, w.pellets, w.speed, w.blast]),
    original,
  );
  const g = fresh(),
    p = g.p;
  g.mode = 'campaign';
  for (const w of ST.weapons)
    for (const alt of [false, true])
      for (const fast of [false, true]) {
        p.weapon = w.id;
        p.cool = 0;
        p.spin = 0.72;
        p.power[9] = fast ? 2 : 0;
        p.ammo.fill(500);
        const before = g.shots;
        fire(g, alt);
        if (alt && w.id === 20) {
          assert.equal(g.shots, before);
          continue;
        }
        const secondary = alt && w.id !== 22;
        nearValue(p.cool, (w.id === 6 ? 0.12 - 0.082 * 0.72 : w.delay) * (secondary ? 1.55 : 1) * (fast ? 0.54 : 1));
        if (w.pool >= 0) assert.equal(p.ammo[w.pool], 500 - (secondary ? 2 : 1));
        fire(g, alt);
        assert.equal(g.shots, before + 1);
      }
});
test('All 26 rigs have connected grips and muzzles, finite transforms and a real stroke at four frame rates', () => {
  const isChild = (child, parent) => {
    for (let a = child; a; a = a.parent) if (a === parent) return true;
    return false;
  };
  for (const w of ST.weapons) {
    const { g, p, gun } = armed(w.id),
      units = gun.userData.units;
    assert.equal(units.length, [1, 25].includes(w.id) ? 2 : 1);
    ST.weaponPose(gun, g, 0);
    const before = units.map((u) => worldPoint(u.muzzles[0]));
    if (w.id === 21) p.charge = 1;
    fire(g);
    const count = g.shots;
    let reference;
    for (const fps of [30, 60, 120, 144]) {
      let t = 0;
      const snapshot = [];
      for (const part of [0.058, 0.21, 0.45, 0.66, 0.87, 1]) {
        const end = p.cycleLength * part;
        while (t < end - 1e-10) {
          const dt = Math.min(1 / fps, end - t);
          g.time = t += dt;
          ST.weaponPose(gun, g, dt, 16 / 9, false);
        }
        gun.traverse((obj) => {
          assert.ok(obj.matrixWorld.elements.every(Number.isFinite), w.name + ' ' + obj.name);
          if (obj.isGroup) snapshot.push(...obj.matrixWorld.elements);
        });
        if (part === 0.21)
          assert.ok(
            units.some((u, i) => worldPoint(u.muzzles[0]).distanceTo(before[i]) > 0.0001),
            w.name,
          );
        for (const u of units) {
          assert.ok(u.grips.length && u.muzzles.length, w.name);
          for (const anchor of [...u.muzzles, ...u.grips, ...u.ports]) {
            assert.ok(isChild(anchor, u.root), w.name + ' ' + anchor.name);
            const p = worldPoint(anchor);
            assert.ok(p.length() < 4 && p.length() > 0.02, w.name + ' ' + anchor.name);
          }
        }
      }
      if (reference) snapshot.forEach((v, i) => nearValue(v, reference[i]));
      reference = snapshot;
    }
    assert.equal(g.shots, count);
    assert.equal(p.cool, p.cycleLength);
  }
});
test('Break action, pump, breeches, ejectors and indexing use their own local pivots', () => {
  for (const id of [2, 3, 4, 5, 8, 17, 18, 20]) {
    const { g, p, gun } = armed(id),
      u = gun.userData.units[0],
      n = u.nodes;
    const sample = (t) => {
      g.time = t * p.cycleLength;
      ST.weaponPose(gun, g, 0.01);
    };
    fire(g);
    sample(id === 2 || id === 18 || id === 20 ? 0.478 : 0.218);
    if (id === 2) {
      assert.equal(n.support.parent, n.hinge);
      assert.equal(n.shells.parent, n.hinge);
      assert.ok(n.hinge.rotation.x < -0.6);
      assert.ok(!n.shells.visible);
      assert.ok(u.ports.length === 2 && u.ports.every((a) => a.parent === n.hinge));
      assert.ok(u.muzzles.length === 2 && u.muzzles.every((a) => a.parent === n.hinge));
      sample(0.58);
      assert.ok(n.shells.visible && n.shells.position.z > n.shells.userData.rest.z);
      sample(1);
      nearValue(n.hinge.rotation.x, 0);
    }
    if (n.bolt) {
      assert.ok(n.bolt.position.z > n.bolt.userData.rest.z + 0.05);
      assert.equal(u.ports[0].parent, n.bolt);
      if (id === 18) {
        assert.equal(n.support.parent, n.pump);
        assert.ok(n.pump.position.z > n.pump.userData.rest.z + 0.16);
        const grip = worldPoint(n.support);
        nearValue(n.pump.worldToLocal(grip).distanceTo(n.support.userData.rest), 0);
      }
      sample(1);
      nearValue(n.bolt.position.z, n.bolt.userData.rest.z);
    }
    if (id === 8 || id === 17) {
      if (id === 17) {
        assert.ok(n.hammer.rotation.x > 0.5 && n.trigger.rotation.x < 0);
        assert.equal(u.ports.length, 0);
      }
      for (let j = 1; j <= 6; j++) {
        if (j > 1) {
          p.cool = 0;
          fire(g);
        }
        g.time += p.cycleLength;
        ST.weaponPose(gun, g, 0.025);
        nearValue(n.drum.rotation.z, (j * Math.PI) / 3);
      }
    }
  }
});
test('Dual slides and revolvers alternate independently, even across an interrupted draw', () => {
  for (const id of [1, 25]) {
    const { g, p, gun } = armed(id),
      units = gun.userData.units;
    for (let i = 0; i < 4; i++) {
      const prev = p.hand;
      p.cool = 0;
      fire(g);
      assert.equal(p.hand, -prev);
      g.time += p.cool * 0.18;
      ST.weaponPose(gun, g, 0.016);
      const a = units.find((u) => u.side === p.hand),
        b = units.find((u) => u.side !== p.hand);
      assert.ok(a.root.rotation.x > b.root.rotation.x);
      if (id === 1) assert.ok(a.nodes.slide.position.z > b.nodes.slide.position.z);
      else {
        assert.ok(a.nodes.hammer.rotation.x > b.nodes.hammer.rotation.x);
        assert.ok(units.every((u) => u.ports.length === 0));
      }
      g.time += p.cool;
    }
    const count = g.shots;
    ST.equip(g, 18);
    ST.weaponPose(gun, g, 0.02);
    assert.equal(p.previous, id);
    assert.ok(p.swap > 0);
    ST.equip(g, id);
    ST.weaponPose(gun, g, 0.02);
    for (const u of units) assert.equal(ST.weaponAction(g, id, u.side).age, Infinity);
    assert.equal(g.shots, count);
    if (id === 25) for (const u of units) nearValue(u.nodes.drum.rotation.z, (2 * Math.PI) / 3);
  }
});
test('Six spinning muzzle anchors, coast and heat use elapsed simulation time', () => {
  let ref;
  for (const fps of [30, 60, 120, 144]) {
    const { g, p, gun } = armed(6),
      u = gun.userData.units[0];
    assert.equal(u.muzzles.length, 6);
    assert.ok(u.muzzles.every((a) => a.parent === u.nodes.barrels));
    for (let i = 0; i < fps; i++) ST.trigger(g, { fire: true }, 1 / fps);
    assert.equal(p.spin, 1);
    assert.ok(p.heat > 0);
    ST.weaponPose(gun, g, 0.01);
    const initial = worldPoint(u.muzzles[0]);
    for (let i = 0; i < fps; i++) ST.trigger(g, {}, 1 / fps);
    ST.weaponPose(gun, g, 0.01);
    assert.equal(p.spin, 0);
    assert.ok(initial.distanceTo(worldPoint(u.muzzles[0])) > 0.03);
    if (ref != null) nearValue(p.barrelAngle, ref);
    ref = p.barrelAngle;
  }
});
test('Each invader and boss has independent geometry and an animated silhouette in both detail tiers', () => {
  const digest = require('node:crypto').createHash;
  for (const low of [false, true]) {
    const seen = new Set();
    for (const t of ST.types) {
      const parts = ST.monster(t.id, low);
      assert.ok(parts.length >= 3, t.name);
      const hash = digest('sha256');
      for (const geo of parts) {
        assert.ok(geo.index.count > 0 && geo.attributes.position.array.every(Number.isFinite), t.name);
        hash.update(geo.attributes.position.array);
      }
      const key = hash.digest('hex');
      assert.ok(!seen.has(key), t.name);
      seen.add(key);
      if (t.boss) {
        assert.equal(parts.filter((g) => g.userData.role === 'breakaway').length, 2);
        assert.ok(parts.some((g) => g.userData.role === 'weak'));
      }
    }
    assert.equal(seen.size, 29);
  }
});
test('Gravity sockets break independently and cannot be triggered through the opposite side', () => {
  for (const id of [20, 27]) {
    const g = fresh(),
      e = spawn(g, id, 0, 0);
    const y = e.y + (id === 20 ? -0.456 : 0.024) * (e.t.fly ? e.r : e.t.y);
    const right = ST.socket(e, e.x + 0.7 * e.r, y, e.z);
    assert.equal(right, 1);
    hit(g, e, e.max * 0.084, false, false, 1, right);
    assert.ok(e.nodes[1] <= 0 && e.nodes[0] > 0);
    assert.equal(ST.socket(e, e.x + 0.7 * e.r, y, e.z), -1);
    assert.equal(ST.socket(e, e.x - 0.7 * e.r, y, e.z), 0);
  }
});
test('Survey footprints, roof headroom, projectile stops and v2 arrivals match all eight maps', () => {
  const plans = new Set();
  for (const m of ST.missions) {
    const g = game({ id: m.id }),
      map = g.map;
    for (const c of map.centres) {
      plans.add([c.x, c.z, c.w, c.d].join('/'));
      const old = structuredClone(g.save);
      delete old.survey;
      const slot = game({ save: old });
      assert.ok(slot.map.legal(slot.p.x, slot.p.z, 0.45, c.i), m.name);
      assert.deepEqual(slot.p.ammo, old.p.ammo);
      assert.deepEqual(slot.p.owned, old.p.owned);
      assert.equal(slot.score, old.score);
      const walk = reachable(slot.map, slot.p, c.i);
      for (const a of slot.map.items.filter((a) => a.slot === undefined && Math.abs(a.z - c.z) < c.d / 2))
        assert.ok(walk(a), m.name + ' pickup ' + a.key);
      for (const roof of slot.map.canopies.filter((r) => r.i === c.i)) {
        let samples = 0;
        // Roof centres may sit directly on the barn, garage or a support.
        for (let x = roof.x - roof.w / 2 + 1; x < roof.x + roof.w / 2; x += 4)
          for (let z = roof.z - roof.d / 2 + 1; z < roof.z + roof.d / 2; z += 4) {
            if (!slot.map.legal(x, z, 0.45, c.i)) continue;
            const y = slot.map.datum(roof.z) + roof.base - 0.5;
            assert.ok(!slot.map.solid(x, y, z), m.name + ' headroom ' + x + '/' + z);
            assert.equal(slot.map.solid(x, y + 1, z), roof);
            nearValue(slot.map.trace({ x, y, z }, { x: 0, y: 1, z: 0 }, 2), 0.5);
            samples++;
          }
        assert.ok(samples > 0, m.name + ' has no accessible roof span');
      }
      if (c.i < 2) {
        finishSection(g);
        cross(g);
      }
    }
  }
  assert.equal(plans.size, 24);
});
test('Flying units cannot tunnel through a tall facade while walking paths route around it', () => {
  const g = game({ id: 0 }),
    wall = g.map.blocks.find((b) => b.site === 'home');
  const e = spawn(g, 6, wall.x, wall.z + wall.d / 2 + 2);
  e.y = 3;
  move(g, e, 0, -2, 0.7, true);
  assert.ok(e.z > wall.z + wall.d / 2 + 1);
  const next = g.flow(e, { x: wall.x, z: wall.z - wall.d / 2 - 2 });
  assert.ok(g.map.legal(next.x, next.z, 0.45, 0));
});

// Observe the live formations, not the regular grid used for the historical GPU benchmark.
test('The vanguard, both wings and the rear keep depth during the approach', () => {
  const spread = (group, axis) => {
    const a = group.map((e) => e[axis]).sort((a, b) => a - b);
    return a[Math.floor(0.9 * a.length)] - a[Math.floor(0.1 * a.length)];
  };
  for (const [mode, limit] of [
    ['campaign', 32],
    ['campaign', 120],
    ['survival', 64],
    ['survival', 300],
  ]) {
    const g = game({ mode, id: 2, limit });
    if (limit === 300) {
      g.enemies.length = 0;
      ST.enlist(g, 300, [0, 11, 8, 6, 23, 9, 24, 15, 5, 17, 14, 28]);
    }
    const n = mode === 'survival' && limit === 64 ? 24 : limit;
    assert.equal(g.enemies.length, n);
    const nearest = () => Math.min(...g.enemies.map((e) => dist(e, g.p)));
    const start = nearest();
    assert.ok(start > 16);
    for (let sample = 0; sample < 3; sample++) {
      if (sample) for (let j = 0; j < 120; j++) update(g, {}, 1 / 60);
      assert.ok(spread(g.enemies, 'z') > 24, 'No flat rank in ' + mode);
      assert.ok(spread(g.enemies, 'x') > 48, 'The wings must not funnel into single file');
      for (const sign of [-1, 1]) assert.ok(g.enemies.filter((e) => e.x * sign > 12).length >= n * 0.15);
      for (const e of g.enemies) assert.ok(g.map.legal(e.x, e.z, Math.min(e.r, 0.82), g.cleared, e.t.fly));
    }
    assert.ok(nearest() < start - 10, 'Units must actually advance');
  }
});
test('Chargers hit once at contact and cannot come to rest in the camera', () => {
  for (const id of [8, 10, 22, 23]) {
    const g = fresh('survival'),
      p = g.p,
      e = spawn(g, id, 0, p.z - 5);
    e.yaw = 0;
    e.dash = 0.48;
    p.armor = 0;
    p.grace = 0;
    const hp = p.hp;
    for (let i = 0; i < 18; i++) crowd(g, 1 / 90);
    assert.ok(p.hp < hp, e.t.name + ' missed');
    assert.equal(e.dash, 0);
    assert.ok(dist(e, p) > e.r + 1);
    const after = p.hp;
    for (let i = 0; i < 8; i++) crowd(g, 1 / 90);
    assert.equal(p.hp, after);
  }
});
test('Pooled reinforcements lose the last formation and flanking teleports use separate positions', () => {
  const g = fresh('survival');
  ST.enlist(g, 12, [12]);
  const group = [...g.enemies];
  for (const e of group) {
    e.warp = 0;
    e.think = 0;
  }
  crowd(g, 1 / 90);
  assert.ok(new Set(group.map((e) => Math.round(e.x))).size > 4);
  for (const e of group) e.hp = 0;
  crowd(g, 1 / 90);
  const freshUnit = spawn(g, 1, 0, 0);
  assert.ok(group.includes(freshUnit));
  assert.deepEqual(
    [freshUnit.wing, freshUnit.muster, freshUnit.pace, freshUnit.altitude, freshUnit.march],
    [0, 0, 1, 0, 0],
  );
});

require('../serious-ted/materials.js');
require('../serious-ted/combustion.js');
test('Plumes have a hard capacity and the flame jet follows the muzzle, detaches and expires', () => {
  const scene = new THREE.Scene(),
    puffs = ST.plumes(scene, 6);
  for (let i = 0; i < 50; i++) puffs.put(i, 0, 0, 1, 1, 0xff8822, 0.6, i);
  puffs.finish();
  const plume = scene.children[0];
  assert.equal(plume.geometry.instanceCount, 6);
  puffs.clear();
  puffs.finish();
  assert.equal(plume.visible, false);
  const jet = ST.flameJet(scene),
    mesh = scene.children[1],
    g = fresh(),
    cam = new THREE.PerspectiveCamera();
  g.p.weapon = 19;
  const origin = new THREE.Vector3(0.25, -0.24, -1);
  jet.feed(cam.position, new THREE.Vector3(0, 0, -1), 8);
  jet.tick(g, 1 / 60, 0, cam, origin);
  assert.ok(mesh.visible);
  const positions = mesh.geometry.attributes.position;
  const middle = (i) =>
    new THREE.Vector3()
      .fromBufferAttribute(positions, i)
      .lerp(new THREE.Vector3().fromBufferAttribute(positions, i + 1), 0.5);
  assert.ok(middle(0).distanceTo(origin) < 1e-5);
  const first = middle(positions.count - 2).z;
  for (let i = 1; i < 8; i++) jet.tick(g, 1 / 60, i / 60, cam, origin);
  assert.ok(middle(0).z < origin.z && middle(positions.count - 2).z < first);
  for (const v of positions.array) assert.ok(Number.isFinite(v));
  for (let i = 8; i < 18; i++) jet.tick(g, 1 / 60, i / 60, cam, origin);
  assert.equal(mesh.visible, false);
});

test('A dense wave keeps room for the camera even when Ted stands still', () => {
  const g = game({ id: 2 });
  g.p.z = 13;
  g.p.power[3] = 40;
  for (let i = 0; i < 8 * 96; i++) update(g, {}, 1 / 96);
  const close = g.enemies.filter((e) => dist(g.p, e) < 8 && Math.abs(e.y - g.p.y) < 2);
  assert.ok(close.length >= 18, 'The front must reach Ted');
  let overlaps = 0;
  for (const e of close) {
    assert.ok(dist(g.p, e) > e.r + 0.8);
    for (const other of close) {
      if (e.serial < other.serial && dist(e, other) < 0.65 * (e.r + other.r)) overlaps++;
    }
  }
  assert.ok(overlaps < close.length * 0.15, 'Attackers must spread around the front rank');
});

test('Either pasture entrance triggers exactly one herd and the extra hit point is optional', () => {
  for (const x of [7, 54]) {
    const g = game();
    while (!g.task) resolveStage(g);
    const hp = g.p.hp;
    Object.assign(g.p, { x: 21, z: -45 });
    ST.direct(g, {}, 0.02);
    assert.equal(g.p.hp, hp);
    assert.equal(g.map.state.bypassed, true);
    assert.equal(g.formation, 'sides');
    assert.equal(g.enemies.length, 33);
    finishSection(g);
    cross(g);
    assert.equal(g.task.kind, 'position');
    Object.assign(g.p, { x, z: -119 });
    assert.ok(g.map.legal(x, g.p.z, 0.45, 1));
    ST.direct(g, {}, 0.02);
    assert.equal(g.enemies.length, 68);
    const stamp = g.map.state.herd;
    g.time += 1;
    g.world += 1;
    g.p.z += 12;
    ST.direct(g, {}, 0.02);
    g.p.z -= 12;
    ST.direct(g, {}, 0.02);
    assert.equal(g.map.state.herd, stamp);
    assert.equal(g.wave, 1);
  }
  const map = level(0);
  const bench = map.blocks.find((a) => a.site === 'bench');
  const saw = map.items.find((a) => a.g === 16);
  assert.ok(dist(bench, saw) < 5 && map.legal(saw.x, saw.z, 0.45, 1));
  assert.equal(map.solid(bench.x, 1, bench.z), bench);
  assert.ok(map.solid(7, 10.3, -155).workshop);
});

test('A surviving pursuer follows through the gate and only a real kill grants credit, including after reload', () => {
  const g = game({ id: 2 });
  while (g.cursor < 2) resolveStage(g);
  for (const e of g.enemies.slice(1)) hit(g, e, 1e5);
  const survivor = g.enemies[0];
  update(g, {}, 0.01);
  assert.equal(g.cleared, 1);
  assert.equal(g.save.area, 0);
  assert.ok(survivor.pursuing);
  const kills = g.kills,
    score = g.score;
  Object.assign(g.p, { x: -42, z: -119 });
  ST.direct(g, {}, 0.01);
  assert.equal(g.area, 1);
  assert.equal(g.task.kind, 'key');
  assert.equal(g.kills, kills);
  assert.equal(g.score, score);
  const reloaded = game({ save: structuredClone(g.save) });
  assert.equal(reloaded.enemies.length, g.save.followers.length);
  assert.equal(reloaded.task.kind, 'key');
  const enemy = reloaded.enemies.find((e) => e.serial === survivor.serial);
  assert.equal(enemy.hp, survivor.hp);
  assert.ok(enemy.pursuing && enemy.t === ST.types[enemy.id]);
  hit(reloaded, enemy, 1e5);
  hit(reloaded, enemy, 1e5);
  assert.equal(reloaded.kills, kills + 1);
  assert.equal(g.save.followers[0].hp, survivor.hp);
  const old = structuredClone(g.save);
  delete old.followers;
  delete old.switches;
  assert.equal(game({ save: old }).task.kind, 'key');
});

test('The procession and west gallery remain walkable and take the seal forward to its lock', () => {
  const paths = [
    [
      [-42, -118],
      [-42, -134],
      [-39, -164],
      [-40, -197],
      [-35, -225],
      [-23, -246],
      [-3, -262],
      [-3, -272],
    ],
    [
      [-42, -118],
      [-42, -134],
      [-71, -157],
      [-77, -176.5],
      [-77, -205.5],
      [-73, -220],
      [-53, -225],
      [-35, -225],
      [-23, -246],
      [-3, -262],
      [-3, -272],
    ],
  ];
  for (const path of paths) {
    const g = game({ id: 2 });
    finishSection(g);
    cross(g);
    assert.equal(g.task.kind, 'key');
    assert.equal(ST.guide(g, { guide: 1 }), false);
    g.time += 8.01;
    assert.ok(ST.guide(g, { guide: 1 }));
    assert.equal(ST.guide(g, { guide: 0 }), false);
    g.guideUntil = g.time + 6;
    assert.ok(ST.guide(g, { guide: 0 }));
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        [u, v] = path[j];
      const n = Math.ceil(Math.hypot(x - u, z - v) * 10);
      for (let k = 0; k <= n; k++) {
        const px = x + ((u - x) * k) / n,
          pz = z + ((v - z) * k) / n;
        assert.ok(g.map.legal(px, pz, 0.45, 2), 'obstruction at ' + px + '/' + pz);
      }
      if (v === -225 && u === -35) {
        Object.assign(g.p, { x: u, z: v });
        ST.direct(g, {}, 0.01);
        assert.equal(g.keys, 1);
        assert.equal(g.task.kind, 'switch');
        assert.deepEqual([g.task.x, g.task.z], [-23, -246]);
        assert.ok(g.map.blocks.some((a) => a.coffin));
        Object.assign(g.p, { x: g.task.x, z: g.task.z });
        ST.direct(g, { use: true }, 0.01);
        assert.ok(!g.map.blocks.some((a) => a.coffin));
        assert.equal(g.enemies.length + g.reserves.reduce((n, q) => n + q.n - q.placed, 0), 75);
      }
    }
    assert.equal(g.keys, 1);
  }
});

test('New spans are gated, covered approaches stop shots and all three drained sills join their banks', () => {
  for (const id of [1, 4, 7]) {
    const map = level(id);
    const a = map.floors.find((f) => f.bypass && f.link === (id === 4 ? 1 : 2));
    assert.ok(!map.legal(a.x, a.z, 0.45, a.link - 1));
    for (let v = -a.d / 2 - 1; v < a.d / 2 + 1; v += 0.24)
      assert.ok(map.legal(a.x, a.z + v, 0.45, a.link), 'crossing ' + id + ' z ' + (a.z + v));
    if (id === 1) assert.ok(map.height(map.links[1].x, a.z) - map.height(a.x, a.z) > 3);
    else {
      const top = map.trace({ x: a.x, y: 1.6, z: a.z }, { x: 0, y: 1, z: 0 }, 44);
      assert.ok(top > 4 && top < 10);
    }
  }
  const m = level(5);
  for (const [i, x, z] of [
    [0, 5, -174],
    [1, 57, -174],
    [2, 5, -225],
  ]) {
    assert.ok(!m.legal(x, z, 0.45, 1));
    m.state.defended.push(i);
    assert.ok(m.legal(x, z, 0.45, 1));
    for (let u = x - 7; u < x + 7; u += 0.2) assert.ok(m.legal(u, z, 0.45, 1));
  }
});

test('Saw clutch, metal contact, free revs and release use the blade independently of delayed damage', () => {
  for (const alt of [false, true]) {
    const g = fresh(),
      p = g.p;
    ST.equip(g, 16);
    const run = (n, press) => {
      for (let i = 0; i < n; i++) update(g, press ? { fire: !alt, alt } : {}, 0.01);
    };
    run(80, false);
    assert.ok(p.sawRPM < 0.2 && p.chainDistance === 0);
    const other = spawn(g, 7, 6, 1);
    hit(g, other, 14, false, false, 7);
    run(55, true);
    assert.ok(p.sawRPM > 0.95 && p.sawLoad === 0);
    assert.ok(p.chainDistance > 0);
    const tank = spawn(g, 7, 0, p.z - 3.2);
    run(18, true);
    assert.ok(tank.hp < tank.max && p.sawMetal);
    assert.ok(p.sawRPM < 0.8 && p.sawLoad > 0.7);
    run(65, true);
    assert.ok(p.sawRPM > 0.93 && p.sawLoad === 0);
    const before = p.chainDistance;
    run(85, false);
    assert.ok(p.chainDistance > before && p.sawRPM < 0.2);
    const still = p.chainDistance;
    run(10, false);
    nearValue(still, p.chainDistance);
    ST.equip(g, 17);
    assert.equal(p.sawLoad, 0);
    assert.equal(p.sawRPM, 0);
  }
});

test('A shot groups its pellets and hit poses recover without cancelling an attack', () => {
  const events = [],
    g = fresh(),
    e = spawn(g, 7, 0, 0);
  g.emit = (k) => events.push(k);
  e.wind = 0.4;
  const pt = { x: e.x + 0.48, y: e.y + 0.81, z: e.z };
  for (let j = 0; j < 5; j++) hit(g, e, 4, false, false, 2, -1, pt);
  assert.equal(events.filter((k) => k === 'impact').length, 1);
  assert.ok(e.region > 0.25 && e.sideHit === 1 && e.impactZ < -0.95 && e.impulse > 0.3);
  assert.equal(e.wind, 0.4);
  update(g, {}, 0.31);
  assert.equal(e.flinch, 0);
  assert.equal(e.flash, 0);
  hit(g, e, 9, false, false, 2, -1, { ...pt, x: -0.56, y: e.y - 0.75 });
  assert.ok(e.region < 0 && e.sideHit === -1);
});

test('Four flight envelopes, smooth pull-out and low ceilings preserve the entire hull', () => {
  for (const [id, lo, hi] of [
    [1, 4, 7],
    [6, 8, 13],
    [13, 6, 10],
    [14, 12, 18],
  ]) {
    const g = fresh('survival', 4);
    const e = spawn(g, id, 0, -11);
    e.cool = 99;
    let low = 100,
      high = 0;
    for (let j = 0; j < 150; j++) {
      const y = e.y;
      crowd(g, 0.01);
      const h = e.y - g.map.height(e.x, e.z);
      assert.ok(Math.abs(e.y - y) < 0.112);
      assert.ok(h > lo - 0.09 && h < hi + 0.09, [id, h]);
      low = Math.min(h, low);
      high = Math.max(h, high);
    }
    assert.ok(high - low > 0.035);
    const m = level(0),
      roof = m.canopies.find((a) => a.workshop);
    const height = m.airspace(roof.x, roof.z, 5, e.r, hi);
    assert.ok(height + e.r < roof.base);
    assert.ok(m.airspace(roof.x, roof.z, 25, e.r, 22) > roof.h + e.r);
    assert.ok(!m.solid(roof.x, height, roof.z));
  }
});

test('Death poses are independent of pooled actors, all seven finales differ and a crash only lands once', () => {
  const poses = new Set();
  for (const t of ST.types) {
    const g = fresh(),
      e = spawn(g, t.id, 0, 0),
      slots = [{ until: 0 }],
      events = [];
    g.emit = (k, v) => {
      events.push(k);
      if (k === 'kill') ST.collapse(g, slots, v);
    };
    hit(g, e, 1e5, false, false, 7, -1, { blast: true, originX: 5, originZ: 3 });
    hit(g, e, 1e5);
    const f = slots[0];
    assert.equal(g.kills, 1);
    assert.equal(events.filter((k) => k === 'kill').length, 1);
    assert.ok(Number.isFinite(f.ey) && f.ex <= f.ox);
    e.x = 50;
    e.z = -60;
    if (e.nodes) e.nodes[0] = 0;
    assert.notEqual(e.x, f.x);
    if (e.nodes) assert.ok(f.nodes[0] > 0);
    const rot = ST.fallPose(f, 0.8);
    assert.ok(rot.every(Number.isFinite));
    if (t.boss) poses.add(rot.map((n) => n.toFixed(2)).join('/'));
    g.world = f.span * 0.4;
    ST.advanceFall(g, f);
    if (f.flying) assert.ok(events.includes('trail'));
    g.world = f.span + 0.01;
    ST.advanceFall(g, f);
    ST.advanceFall(g, f);
    assert.equal(events.filter((k) => k === 'body').length, 1);
    if (f.flying) assert.equal(events.filter((k) => k === 'wreck').length, 1);
  }
  assert.equal(poses.size, 7);
});

test('A full wave of fallen actors cannot evict a nearby kill or a boss with distant debris', () => {
  const g = fresh(),
    slots = Array.from({ length: 32 }, () => ({ until: 0 }));
  g.p.z = 5;
  ST.collapse(g, slots, spawn(g, 25, 0, 0));
  ST.collapse(g, slots, spawn(g, 0, 0, 3));
  for (let i = 0; i < 298; i++) {
    const actor = spawn(g, i % 4, 0, -40 + (i % 12));
    ST.collapse(g, slots, actor);
    g.enemies.pop();
  }
  assert.equal(slots.length, 32);
  assert.ok(slots.some((e) => e.id === 25) && slots.some((e) => e.oz === 3));
});

test('Pillar, open lane and workshop reproduce both sides of cover at 30, 60 and 120 Hz', () => {
  for (const hz of [30, 60, 120]) {
    const dt = 1 / (hz * Math.ceil(90 / hz));
    function fly(g) {
      for (let t = 0; t < 1 && g.bullets.length; t += dt) missiles(g, dt, dt);
    }
    for (const [weapon, x, charge, radius, connects] of [
      [7, -15, 0, 0.24, false],
      [7, -9, 0, 0.24, true],
      [21, -12, 0, 0.53, true],
      [21, -12, 1, 1.32, false],
      [21, -11.3, 1, 1.32, true],
    ]) {
      const g = fresh('campaign', 2),
        m = g.map,
        p = g.p;
      const z = weapon === 7 ? 12.5 : 10;
      Object.assign(p, { x, z: 28, y: m.height(x, 28) + 1.68, yaw: 0, pitch: 0, weapon, charge });
      p.ammo[ST.weapons[weapon].pool] = 10;
      const e = spawn(g, 0, x, z);
      assert.ok(m.legal(x, p.z, 0.86, g.cleared));
      assert.deepEqual([e.x, e.z], [x, z]);
      // Offset this control from the rocket's path so it can only take splash.
      const front = x === -15 && spawn(g, 0, -13, 21);
      const impacts = [],
        surfaces = [];
      g.emit = (key, a) => {
        if (key === 'impact') impacts.push(a);
        if (key === 'surface') surfaces.push(a);
      };
      fire(g);
      nearValue(g.bullets[0].radius, radius);
      fly(g);
      if (connects) assert.ok(e.hp <= 0, [hz, weapon, x, charge].join('/'));
      else assert.equal(e.hp, e.max);
      assert.equal(impacts.length, connects || front ? 1 : 0);
      assert.equal(g.hits, impacts.length);
      if (front) {
        assert.ok(front.hp < front.max);
        assert.deepEqual([impacts[0].x, impacts[0].z], [front.x, front.z]);
        assert.equal(e.flash, 0);
        assert.equal(g.kills, 1);
      }
      if (!connects) {
        assert.equal(surfaces.length, 1);
        const a = surfaces[0];
        assert.equal(a.block.site, 'pillar');
        assert.ok(!m.solid(a.x, a.y, a.z));
        assert.ok(a.normal.z > 0 && a.z > 18.2);
        nearValue(a.normal.x, weapon === 7 ? 0 : 0.8 / radius);
      }
    }
    for (const wall of [true, false]) {
      const g = game({ id: 0 }),
        p = g.p;
      g.area = g.cleared = 1;
      Object.assign(p, { x: -2.2, z: -150, y: g.map.height(-2.2, -150) + 1.68 });
      const walls = g.map.blocks,
        i = walls.findIndex((b) => b.site === 'workshop' && b.x < 0);
      assert.ok(i >= 0);
      if (!wall) walls.splice(i, 1);
      const hp = p.hp,
        armor = p.armor;
      let hurts = 0;
      g.emit = (k) => {
        if (k === 'hurt') hurts++;
      };
      ST.launch(g, { x: -12, y: 1.74, z: -150 }, { x: 17, y: 0, z: 0 }, 7, 11, true, 2.7);
      fly(g);
      assert.deepEqual([hp - p.hp, armor - p.armor, hurts], wall ? [0, 0, 0] : [4, 7, 1]);
    }
  }
});

test('The first contact follows the rounded edge, tangent, corner and underside of the real roof', () => {
  const m = level(2),
    v = { x: 0, y: 0, z: -18 };
  const shot = (x, y = 1.68, z = 28) => m.sweep({ x, y, z }, v, 1.32);
  nearValue(shot(-12).t, (28 - 18.2 - Math.sqrt(1.32 ** 2 - 0.8 ** 2)) / 18);
  nearValue(shot(-11.48).t, (28 - 18.2) / 18);
  assert.equal(shot(-11.479), null);
  assert.equal(shot(-15, 1.68, 19).t, 0);
  assert.equal(m.sweep({ x: -15, y: 1.68, z: 19 }, { x: 0, y: 0, z: 4 }, 1.32), null);
  // The centre fits underneath at y=16.8 but the full sphere grazes the lintel.
  const low = shot(0, 16.8, 41);
  assert.equal(low.block, m.canopies[0]);
  nearValue(low.normal.y, -1.2 / 1.32);
  assert.equal(m.sweep({ x: 0, y: 16.8, z: 41 }, v, 0.53), null);
  assert.equal(shot(27, 17, 41), null); // Inside expanded bounds, outside the rounded corner.
  const corner = shot(26.8, 17.2, 41);
  nearValue(corner.t, (41 - 35.5 - Math.sqrt(1.32 ** 2 - 2 * 0.8 ** 2)) / 18);
  assert.ok(corner.normal.x > 0 && corner.normal.y < 0 && corner.normal.z > 0);
  const door = m.shells.find((a) => a.link === 1);
  assert.equal(shot(door.x, 1.68, door.z + 5).block, door);
  m.state.cleared = 1;
  assert.equal(shot(door.x, 1.68, door.z + 5), null);
  const tomb = shot(-42, 9, -113);
  assert.equal(tomb.block, m.canopies[1]);
  nearValue(tomb.y, m.datum(tomb.block.z) + tomb.block.base, 0.002);
});

test('Ridge and ramp normals follow the terrain. Bowling rolls and grenades rebound', () => {
  const g = fresh('campaign', 2),
    m = g.map;
  const a = { x: 24, y: 1.68, z: 21 },
    v = { x: 18, y: 0, z: 0 };
  const ridge = m.sweep(a, v, 1.32);
  assert.ok(ridge.normal.x < 0 && ridge.normal.y > 0);
  nearValue(ridge.y, m.height(ridge.x, ridge.z), 0.002);
  nearValue(24 + 18 * ridge.t, 28.5 + ((1.68 - 1.32 * Math.hypot(1, 4 / 7)) * 7) / 4);
  const ramp = m.sweep({ x: -42, y: -3.3, z: -108 }, { x: 0, y: 0, z: 26 }, 1.32);
  assert.ok(ramp.normal.z < 0 && ramp.normal.y > 0);
  nearValue(ramp.y, m.height(ramp.x, ramp.z), 0.002);
  const roll = ST.launch(g, a, v, 13, 5, false);
  missiles(g, 1, 1);
  nearValue(roll.x, 42);
  nearValue(roll.y, m.height(42, 21) + 0.85);
  const arc = ST.launch(g, { x: 0, y: 0.3, z: 6 }, { x: 0, y: -5, z: -3 }, 8, 5, false, 9);
  missiles(g, 0.02, 0.02);
  assert.ok(arc.vy > 0 && arc.y >= arc.radius);
});

test('A shoulder receives grazing splash, full cover shields the generator and distant targets cost no rays', () => {
  const g = fresh(),
    b = { x: 0, y: 1.68, z: 9, id: 7 };
  const e = spawn(g, 15, 0, 3);
  const wall = { x: -0.7, z: 6, w: 2, d: 0.3, h: 5 };
  const core = (g.task = { kind: 'generator', x: 0, y: 1.9, z: 2, hp: 330 });
  const blast = () => {
    e.hp = e.max;
    ST.explode(g, b, 8, 60);
    return e.max - e.hp;
  };
  const all = blast();
  assert.ok(all > 0);
  assert.equal(core.hp, 270);
  g.map.blocks.push(wall);
  nearValue(blast(), all / 3);
  wall.w = 5;
  g.p.hit = e.flash = 0;
  assert.equal(blast(), 0);
  assert.equal(core.hp, 270);
  assert.equal(g.p.hit + e.flash, 0);
  g.map.trace = () => assert.fail('out of range');
  ST.explode(g, { ...b, y: 40 }, 8, 60);
  assert.equal(core.hp, 270);
  assert.equal(e.hp, e.max);
});

test('Column collapse immediately opens both the blast path and the flight path', () => {
  const g = fresh('survival'),
    boss = spawn(g, 25, 0, -21);
  const column = g.map.blocks.find((a) => a.owner === boss.serial);
  const origin = { x: column.x, y: 1.68, z: column.z + 2, id: 7 };
  const behind = spawn(g, 0, column.x, column.z - 3);
  const path = () => g.map.sweep(origin, { x: 0, y: 0, z: -6 }, 0.24);
  assert.equal(path().block, column);
  ST.explode(g, origin, 8, 60);
  assert.equal(behind.hp, behind.max);
  hit(g, boss, 1e5, false, false, 12);
  crowd(g, 0.01);
  assert.equal(boss.phase, 2);
  assert.equal(path(), null);
  ST.explode(g, origin, 8, 60);
  assert.ok(behind.hp < behind.max);
});

test('Direct rockets damage once, use armour and grace, and keep marked areas and superbomb distinct', () => {
  const g = fresh('campaign', 2),
    p = g.p;
  g.difficulty = 1.55;
  Object.assign(p, { x: -15, z: 12.5, y: 1.68 });
  const shoot = () => {
    ST.launch(g, { x: -15, y: 1.3, z: 9 }, { x: 0, y: 0, z: 20 }, 7, 11, true, 2.7);
    missiles(g, 0.25, 0.25);
  };
  shoot();
  shoot();
  assert.deepEqual([p.hp, p.armor], [93, 24]);
  assert.equal(p.grace, 0.22);
  p.grace = 0;
  ST.explode(g, { x: -15, y: 1.68, z: 19 }, 9, 28, true);
  assert.deepEqual([p.hp, p.armor], [93, 24]);
  g.marks.push({ x: -15, z: 19, r: 9, t: 0.01 });
  missiles(g, 0.02, 0.02);
  assert.ok(p.hp < 93);
  const e = spawn(g, 0, -15, 20);
  g.marks.push({ x: p.x, z: p.z, r: 9, t: 0.01, friendly: true });
  missiles(g, 0.02, 0.02);
  assert.ok(e.hp <= 0);
  const next = spawn(g, 0, -15, 20);
  p.weapon = 22;
  p.ammo[7] = 1;
  fire(g);
  assert.ok(next.hp <= 0);
  const lab = fresh();
  const core = (lab.task = { kind: 'generator', x: 0, z: 7, y: 1.9, hp: 330 });
  lab.p.weapon = 7;
  fire(lab);
  missiles(lab, 0.2, 0.2);
  assert.equal(core.hp, 330 - ST.weapons[7].damage);
});

test('One long sweep hits in flight order, once each before the wall, including after a swap', () => {
  const g = fresh('campaign', 2),
    p = g.p;
  Object.assign(p, { x: -15, z: 28, y: 1.68, weapon: 21, charge: 1 });
  const hidden = spawn(g, 0, -15, 11),
    far = spawn(g, 15, -15, 20.5),
    near = spawn(g, 0, -15, 24);
  for (const e of g.enemies) e.hp = 5000;
  const events = [];
  g.emit = (k, a) => {
    if (k === 'impact') events.push([a.t.id, a.source]);
    if (k === 'surface') events.push([a.block.site, a.id]);
  };
  fire(g);
  const bolt = g.bullets[0];
  ST.equip(g, 17);
  missiles(g, 0.02, 0.02);
  missiles(g, 0.25, 0.25);
  assert.deepEqual(events, [
    [0, 21],
    [15, 21],
    ['pillar', 21],
  ]);
  assert.equal(near.hp, 5000 - bolt.damage);
  assert.equal(far.hp, near.hp);
  assert.equal(hidden.hp, 5000);
  assert.deepEqual([...bolt.seen], [near.serial, far.serial]);
  assert.equal(g.bullets.length, 0);
  const reused = ST.launch(g, p, { x: 0, y: 0, z: -5 }, 7, 11, true, 2.7);
  assert.equal(reused, bolt);
  assert.deepEqual(
    [reused.radius, reused.seen, reused.bounces, reused.lock, reused.serial],
    [0.24, null, 0, null, undefined],
  );
});

test('Manual hold and release set the actual radius, including release under auto-fire and the 400-shot cap', () => {
  for (const steps of [9, 99]) {
    const g = fresh(),
      p = g.p;
    p.weapon = 21;
    spawn(g, 0, 0, 2);
    const events = [];
    g.emit = (k, id, shot) => {
      if (k === 'fire') {
        events.push([id, shot.serial]);
        nearValue(g.bullets[0].radius, 0.53 + 0.79 * shot.charge);
      }
    };
    for (let i = 0; i < steps; i++) update(g, { fire: true, auto: true }, 1 / 90);
    const charge = Math.min(1, steps / 90 / 1.05);
    nearValue(p.charge, charge);
    assert.equal(g.shots + g.bullets.length, 0);
    update(g, { auto: true }, 1 / 90);
    assert.deepEqual(events, [[21, 1]]);
    const bolt = g.bullets[0];
    nearValue(bolt.radius, 0.53 + 0.79 * charge);
    ST.equip(g, 17);
    missiles(g, 0.4, 0.4);
    assert.equal(g.hits, 1);
    nearValue(bolt.radius, 0.53 + 0.79 * charge);
  }
  const g = fresh('campaign', 2),
    p = g.p;
  Object.assign(p, { x: 0, y: 1.68, z: 28, weapon: 21 });
  const add = (enemy) => ST.launch(g, { x: 0, y: 2, z: 8 }, { x: 1, y: 0, z: 0 }, 7, 11, enemy);
  const friend = add(false),
    hostile = add(true);
  for (let i = 2; i < 400; i++) assert.ok(add(true));
  assert.equal(add(false), undefined);
  const ammo = p.ammo[5];
  ST.trigger(g, { fire: true }, 0.05);
  ST.trigger(g, {}, 0.01);
  assert.deepEqual([g.bullets.length, p.charge, g.shots, p.flash, p.ammo[5]], [400, 0, 0, 0, ammo]);
  missiles(g, 0.1, 0.034);
  nearValue(friend.x, 0.1);
  nearValue(hostile.x, 0.034);
});

require('../serious-ted/effects.js');
require('../serious-ted/weapon-effects.js');
test('Cannon dial, spring, muzzle and flash follow the released shot through recoil and switching', () => {
  function sample(held) {
    const { g, p, gun } = armed(21),
      unit = gun.userData.units[0],
      n = unit.nodes,
      scene = new THREE.Scene(),
      fx = ST.weaponEffects(scene),
      lamp = scene.children.find((o) => o.isPointLight),
      smoke = scene.children.find((o) => o.geometry?.isInstancedBufferGeometry);
    function draw() {
      ST.weaponPose(gun, g, 1 / 120, 16 / 9, false);
      fx.tick(gun, g, 1 / 120);
    }
    for (let i = 0; i < held; i++) ST.trigger(g, { fire: true }, 1 / 120);
    draw();
    const charge = p.charge,
      needle = n.gauge.rotation.z,
      ready = n.cannon.position.z;
    assert.equal(g.shots, 0);
    assert.equal(lamp.intensity, 0);
    nearValue(needle, 1.1 - 2.2 * charge);
    ST.trigger(g, {}, 1 / 120);
    draw();
    assert.equal(ST.weaponAction(g, 21, 1).charge, charge);
    assert.equal(p.charge, 0);
    nearValue(n.gauge.rotation.z, needle);
    nearValue(n.cannon.position.z, ready);
    const flash = lamp.intensity;
    assert.ok(flash > 0 && smoke.visible);
    g.time += 0.05;
    draw();
    const recoil = n.cannon.position.z - n.cannon.userData.rest.z,
      compression = 1 - n.tension.scale.z;
    assert.ok(n.gauge.rotation.z > needle && n.gauge.rotation.z < 1.1);
    assert.ok(n.cannon.position.z > ready && n.tension.position.z > n.tension.userData.rest.z);
    assert.equal(unit.muzzles[0].parent, n.cannon);
    g.time += 0.15;
    draw();
    assert.ok(n.cannon.position.z < recoil + n.cannon.userData.rest.z);
    ST.equip(g, 17);
    ST.equip(g, 21);
    draw();
    nearValue(n.cannon.position.z, n.cannon.userData.rest.z);
    nearValue(n.tension.scale.z, 1);
    nearValue(n.gauge.rotation.z, 1.1);
    assert.equal(lamp.intensity, 0);
    assert.ok(!smoke.visible);
    assert.equal(g.bullets.length, 1);
    return { recoil, compression, flash };
  }
  const small = sample(10),
    full = sample(130);
  assert.ok(full.recoil > 2 * small.recoil && full.compression > 2 * small.compression);
  assert.ok(full.flash > 1.5 * small.flash);
});

test('Surface cues distinguish wood, metal and stone on real hitscan paths', () => {
  for (const [id, x, z, yaw, site, material] of [
    [0, -12, -150, Math.PI / 2, 'workshop', 'wood'],
    [0, 73, -178, 0, 'tractor', 'metal'],
    [2, -15, 28, 0, 'pillar', 'stone'],
  ]) {
    const g = fresh('campaign', id);
    Object.assign(g.p, { x, z, yaw, pitch: 0, y: g.map.height(x, z) + 1.68, weapon: 17 });
    const surfaces = [];
    g.emit = (k, a, b) => {
      if (k === 'surface') surfaces.push([a, b]);
    };
    fire(g);
    assert.equal(surfaces.length, 1);
    const [[contact, mission]] = surfaces;
    assert.equal(contact.block.site, site);
    assert.equal(ST.surfaceMaterial(contact.block, mission), material);
    nearValue(contact.normal.x, -Math.sin(yaw));
    nearValue(contact.normal.z, Math.cos(yaw));
  }
});

test('The west gallery gives advance warning on the way to the seal, then the blade ranks and flank share 75 slots', () => {
  const cues = [];
  const g = game({
    id: 2,
    emit: (k, a, b) => {
      if (k === 'flank') cues.push([a.x, a.z, b]);
    },
  });
  g.enemies.length = 0;
  ST.enter(g, 1);
  const step = (x, z, seconds, use = false) => {
    Object.assign(g.p, { x, z, y: g.map.height(x, z) + 1.68 });
    g.time += seconds;
    g.world += seconds;
    ST.direct(g, { use }, 0.01);
  };
  step(-77, -176, 0);
  assert.equal(g.enemies.length + cues.length, 0);
  step(-77, -189, 1);
  assert.deepEqual(cues, [[-72, -220, 'gallery']]);
  assert.equal(g.task.kind, 'key');
  step(-77, -195, 0.5);
  assert.equal(g.enemies.length, 0);
  step(-77, -200, 0.25);
  assert.equal(g.enemies.length, 6);
  assert.ok(g.enemies.every((e) => e.z < -220 && dist(e, g.p) >= 16));
  assert.equal(cues.length, 1);
  g.enemies.length = 0;
  step(-35, -225, 1);
  step(-23, -246, 1, true);
  const c = g.map.centres[1];
  assert.equal(g.enemies.length, 48);
  assert.ok(g.enemies.every((e) => Math.abs(e.x - c.x) < 15 && dist(e, g.p) >= 16));
  assert.equal(new Set(g.enemies.map((e) => Math.round(e.x))).size, 8);
  step(-23, -246, 2.5);
  assert.equal(g.enemies.length, 48);
  step(-23, -246, 0.15);
  assert.equal(g.enemies.length, 75);
  assert.ok(g.enemies.slice(48).every((e) => e.x < c.x - 24 && dist(e, g.p) >= 16));
  assert.equal(g.reserves.length, 0);
  assert.deepEqual(
    [23, 12, 11].map((id) => g.enemies.filter((e) => e.id === id).length),
    [38, 19, 18],
  );
});

test('Pasture keeps both rosters, sends claws through the west gate and warns before the east run', () => {
  const cues = [];
  const g = game({
    emit: (k, a, b) => {
      if (k === 'flank') cues.push([a.x, a.z, b]);
    },
  });
  g.enemies.length = 0;
  ST.enter(g, 1);
  Object.assign(g.p, { x: 24, z: -113 });
  ST.direct(g, {}, 0.01);
  const count = (id) => g.enemies.filter((e) => e.id === id).length;
  assert.deepEqual([5, 0, 22, 9].map(count), [13, 28, 14, 13]);
  assert.ok(g.enemies.slice(0, 13).every((e) => e.id === 5 && e.x > 15 && e.x < 27 && e.z < -172));
  assert.ok(g.enemies.slice(13).every((e) => e.z < -198));
  for (let i = 0; i < 100; i++) update(g, {}, 0.02);
  assert.ok(g.enemies.some((e) => e.id === 5 && e.z > -172 && e.x > 15 && e.x < 27));
  assert.ok(g.enemies.every((e) => e.id === 5 || e.z < -172));
  g.enemies.length = 0;
  ST.direct(g, {}, 0.01);
  assert.equal(g.wave, 2);
  assert.deepEqual(cues, [[68, -181, 'pasture']]);
  assert.deepEqual([22, 1, 3].map(count), [11, 10, 0]);
  for (let i = 0; i < 50; i++) update(g, {}, 0.02);
  assert.equal(count(3), 0);
  for (let i = 0; i < 10; i++) update(g, {}, 0.02);
  assert.equal(g.enemies.length, 32);
  assert.equal(count(3), 11);
  assert.ok(g.enemies.filter((e) => e.id === 3).every((e) => e.x > 63 && e.x < 75 && e.z < -181));
  assert.equal(cues.length, 1);
});

test('Overlapping hit zones never reach through a thin partition, even before the next flight step', () => {
  for (const victim of ['ted', 'generator', 'enemy']) {
    const g = fresh('campaign', 2);
    g.map.blocks.push({ x: 0, z: 6, w: 8, d: 0.12, h: 5 });
    const core = { kind: 'generator', x: 0, y: 1.68, z: 4.8, hp: 330 };
    if (victim === 'generator') g.task = core;
    const e = victim === 'enemy' && spawn(g, 17, 0, 4.8);
    if (victim === 'ted') Object.assign(g.p, { x: 0, y: 1.68, z: 5.48 });
    const events = [];
    g.emit = (k) => events.push(k);
    ST.launch(g, { x: 0, y: 1.68, z: 10 }, { x: 0, y: 0, z: -30 }, 7, 55, victim === 'ted', 6);
    for (let i = 0; i < 20; i++) missiles(g, 0.01, 0.01);
    assert.deepEqual(events, ['surface', 'boom'], victim);
    assert.equal(core.hp, 330);
    assert.equal(g.p.armor, 35);
    if (e) assert.equal(e.hp, e.max);
  }
});

test('The heavy end cue belongs to the wall alone. A reused ball can pierce the same living targets again', () => {
  const g = fresh(),
    p = g.p,
    events = [];
  const a = spawn(g, 15, 0, 7),
    b = spawn(g, 15, 0, 4);
  g.emit = (k) => events.push(k);
  function launch() {
    const bolt = ST.launch(g, p, { x: 0, y: 0, z: -40 }, 21, 20, false);
    bolt.radius = 1.32;
    bolt.life = 0.25;
    assert.equal(bolt.seen.size, 0);
    for (let i = 0; i < 30; i++) missiles(g, 0.01, 0.01);
    assert.equal(bolt.seen.size, 2);
    return bolt;
  }
  const first = launch();
  g.world += 1;
  assert.equal(launch(), first);
  assert.deepEqual(events, Array(4).fill('impact'));
  assert.deepEqual([a.max - a.hp, b.max - b.hp], [40, 40]);
  assert.equal(g.bullets.length, 0);
});

test('A cleared front never waits for the flank, including when Ted stands in the reserve lane', () => {
  for (const limit of [4, 32, 64]) {
    for (const id of [0, 2]) {
      const g = game({ id, limit });
      g.enemies.length = 0;
      ST.enter(g, 1);
      const positions =
        id === 0
          ? [[24, -113]]
          : [
              [-35, -225],
              [-23, -246],
            ];
      let placed = 0;
      g.emit = (k, e) => {
        if (k !== 'spawn') return;
        assert.ok(dist(e, g.p) >= 16);
        placed++;
      };
      for (const [x, z] of positions) {
        Object.assign(g.p, { x, z });
        ST.direct(g, { use: true }, 0.01);
      }
      Object.assign(g.p, id === 0 ? { x: 66, z: -202 } : { x: -76, z: -223 });
      for (let i = 0; i < 50 && g.cleared === 1; i++) {
        assert.ok(g.enemies.length > 0 && g.enemies.length <= limit);
        g.enemies.length = 0;
        ST.direct(g, {}, 0.01);
      }
      assert.equal(g.cleared, 2);
      assert.equal(placed, id === 0 ? 100 : 75);
      assert.equal(g.reserves.length, 0);
    }
  }
});

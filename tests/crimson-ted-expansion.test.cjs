'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
require('./crimson-ted-run.cjs');
require('../crimson-ted/profile');
const { Game, weapons, enemies, perks, bosses, Profile, dist } = CT;
const step = 1 / 60;
test('273 neue Gegner unterscheiden sich bei Bewegung oder Angriff auch mit identischen Grundwerten', () => {
  const seen = new Map();
  for (const spec of enemies.filter((o) => o.skill)) {
    const g = scene();
    const e = target(g, 120, 0, spec.id);
    const neighbor = target(g, 160, 47);
    neighbor.hp = 3;
    g.drop(e, 2, 1);
    g.trail = [{ x: 15, y: 26, t: -2 }];
    g.lastWorld = step;
    g.p.a = 0;
    g.p.da = 0.6;
    e.max = 200;
    e.hp = 60;
    e.r = 16;
    e.speed = 90;
    e.lastCast = 0;
    e.cool = 1;
    e.flash = 0.08;
    const path = [];
    for (const [t, d] of [
      [0.13, 88],
      [0.36, 110],
      [0.91, 160],
      [1.87, 230],
      [2.6, 329],
    ]) {
      e.age = t;
      e.cool = t < 1.2 ? 0.8 : 2.8;
      g.specialMove(e, d, -Math.PI, -Math.PI, 90);
      path.push([e.a, e.velocity, e.hp, e.ghost, e.air, e.plate]);
    }
    e.lock = Math.PI;
    e.point = { x: 0, y: 0 };
    e.cast = 1;
    g.castAbility(e);
    const result = JSON.stringify([
      path,
      e.x,
      e.y,
      e.wait,
      e.plate,
      e.forced,
      e.forceUntil,
      !!e.cargo,
      neighbor.hp,
      neighbor.wait,
      neighbor.ice,
      neighbor.plate,
      neighbor.forced,
      neighbor.forceUntil,
      neighbor.x,
      neighbor.y,
      g.enemies.length,
      g.p.x,
      g.p.y,
      g.bullets.map((b) => [b.x, b.y, b.a, b.kind, b.v]),
      g.fields.map((f) => [f.x, f.y, f.r, f.life, f.kind]),
      g.zones.map((z) => [z.x, z.y, z.kind, z.r, z.life, z.delay, z.offset]),
    ]);
    assert.ok(!seen.has(result), spec.name + ' reagiert wie ' + seen.get(result));
    seen.set(result, spec.name);
  }
  assert.equal(seen.size, 273);
});
test('Keine Doppelangebote, alle 300 Karten erreichbar, Kampagne und Modussperren bleiben wirksam', () => {
  const seen = new Set();
  for (let mode = 0; mode < 8; mode++) {
    const g = new Game({ mode, seed: mode + 12, mission: 9, day: '2026-12-17' });
    for (let i = 0; i < 10000; i++) {
      if (i === 1200) {
        g.grant(byKey('board'));
        g.grant(byKey('board'));
      }
      if (i % 100 === 0) {
        g.level = 2 + Math.floor(i / 100);
        g.equip(Math.floor(i / 100) % weapons.length, i % 3);
        g.p.shield = 15;
      }
      if (i === 2000)
        for (const key of ['ammo', 'burn', 'chain', 'double', 'bounce', 'pierce']) g.grant(byKey(key));
      g.offer();
      assert.equal(new Set(g.choices.map((o) => o.key)).size, 3 + g.k.board);
      for (const o of g.choices) {
        assert.ok(g.eligible(o));
        assert.ok(g.k[o.key] < o.max);
        assert.ok(o.key !== 'triple' || g.k.double);
        if (g.locked)
          assert.ok(!['options', 'luck', 'recycle', 'handover'].includes(o.key) && o.trigger !== 'swap');
        if (mode === 5) assert.ok(!['nine', 'life'].includes(o.key));
        seen.add(o.key);
      }
    }
  }
  assert.deepEqual(
    perks.filter((o) => !seen.has(o.key)).map((o) => o.name),
    [],
  );
});
function scene(options = {}) {
  const g = new Game({ seed: 37, ...options });
  g.enemies = [];
  g.props = [];
  g.clock = 99999;
  g.nextBoss = Infinity;
  return g;
}
const byKey = (key) => perks.find((o) => o.key === key);
function target(g, x, y = 0, id = 0) {
  const e = g.spawn(id, { x, y }, false, { speed: 0, hp: 10000, max: 10000 });
  g.grid.put(e);
  return e;
}
function frames(g, n, input = {}) {
  for (let j = 0; j < n; j++) g.step(step, input);
}
test('800 verschiedene Einträge und acht separate Bosse mit stabilen Nummern', () => {
  const all = [...weapons, ...perks, ...enemies];
  assert.equal(all.length, 800);
  assert.equal(new Set(all.map((o) => o.name)).size, 800);
  for (const list of [weapons, perks, enemies]) {
    for (const field of ['id', 'name', 'desc', 'signature']) {
      assert.ok(list.every((o) => (field === 'id' ? o.id >= 0 : !!o[field])));
      assert.equal(new Set(list.map((o) => o[field])).size, list.length, field);
    }
  }
  assert.equal(new Set(perks.map((o) => o.key)).size, 300);
  assert.ok(perks.every((o) => byKey(o.pair) && /^[a-zA-Z0-9-]+$/.test(o.key)));
  assert.deepEqual(
    bosses.map((o) => o.id),
    [27, 28, 29, 30, 31, 32, 33, 34],
  );
  assert.deepEqual(
    CT.packs.map((a) => a.length),
    [32, 32, 32, 32, 32, 32, 32, 32, 17],
  );
  const g = scene();
  for (const e of [...enemies, ...bosses]) {
    const mob = g.spawn(e.id, { x: 320, y: 10 });
    assert.equal(mob.name, e.name);
    assert.equal(mob.boss, e.ai === 'boss');
  }
  assert.equal(g.spawn(35, { x: 0, y: 10 }).ai, 'nest');
});
test('Waffenziehung ohne Zurücklegen, auch bei Bossbeute und Weapon Chaos', () => {
  for (let seed = 0; seed < 12; seed++) {
    const g = scene({ seed });
    const drawn = new Set([g.id]);
    for (let j = 1; j < 200; j++) {
      const id = g.nextWeapon(j % 18 === 0);
      assert.ok(!drawn.has(id), seed + ' / ' + id);
      drawn.add(id);
      if (j % 3 === 0) g.equip(id);
    }
    assert.equal(drawn.size, 200);
    const a = g.nextWeapon();
    assert.notEqual(a, g.id);
    g.drop(g.p, a, 1);
    const b = g.nextWeapon(false, a);
    assert.notEqual(weapons[a].family, weapons[b].family);
    assert.notEqual(a, b);
    for (let j = 0; j < 450; j++) {
      const id = g.nextWeapon();
      assert.ok(!g.drops.some((o) => o.id === id));
      g.drop(g.p, id, 1);
    }
  }
  const chaos = scene({ mode: 3 });
  const ids = new Set([chaos.id]);
  for (let j = 1; j < 200; j++) {
    chaos.time = chaos.nextGun;
    chaos.step(step);
    ids.add(chaos.id);
  }
  assert.equal(ids.size, 200);
  const daily = scene({ mode: 7, day: '2026-12-20' });
  const withHistory = scene({ mode: 7, day: '2026-12-20', recentGuns: [1, 2, 3, 4, 5] });
  assert.deepEqual(daily.history, withHistory.history);
  assert.equal(daily.nextWeapon(), withHistory.nextWeapon());
});
test('Alle 200 Waffen wirken unterschiedlich auf Flugbahn, Salvenfolge oder Ziel', () => {
  const traces = new Map();
  for (const w of weapons) {
    const g = scene();
    g.equip(w.id);
    g.rand = () => 0.5;
    const e = target(g, 133),
      friend = target(g, 200, 18);
    g.p.hp = 50;
    const trace = [];
    for (let j = 0; j < 4; j++) {
      if (j === 3) g.p.ammo = 1;
      g.shoot();
      const b = g.bullets.findLast((b) => b.main);
      if (!j) {
        for (let k = 0; k < 36; k++) {
          b.age += step;
          g.steerRound(b, step);
          if (k % 6 === 5)
            trace.push([b.r, b.a, b.v, b.x, b.y, g.bullets.length, g.zones.length].map((n) => +n.toFixed(3)));
        }
      }
      if (j === 1) e.hp = 1;
      if (j === 2) {
        e.dead = false;
        e.hp = 10000;
      }
      g.impact(b, e);
      trace.push([
        g.p.hp,
        g.p.shield,
        b.dmg,
        b.ice,
        b.pierce,
        b.chain,
        b.bounce,
        b.fire,
        b.a,
        e.hp,
        e.panic,
        e.wait,
        e.x,
        e.y,
        e.marked,
        e.sideStep,
        friend.hp,
        friend.ice,
        g.fields.map((f) => f.kind),
        g.zones.map((f) => [f.kind, f.r]),
        g.bullets.map((t) => [t.kind, t.a, t.r, t.v]),
      ]);
      g.time += 0.14;
      for (const b of g.bullets) if (b.weapon) g.endRound(b);
      g.bullets = [];
    }
    const signature = JSON.stringify(trace);
    assert.ok(!traces.has(signature), w.name + ' hat dieselbe Testwirkung wie ' + traces.get(signature));
    traces.set(signature, w.name);
  }
  assert.equal(traces.size, 200);
});
test('Deckel trifft in beiden Richtungen, Fangbonus und Waffentausch bleiben getrennt', () => {
  const g = scene();
  g.equip(38);
  const e = target(g, 145);
  g.rand = () => 0.5;
  g.shoot();
  assert.equal(g.p.ammo, 5);
  frames(g, 65);
  assert.equal(g.p.ammo, 6);
  assert.equal(e.hp, 10000 - 120);
  assert.equal(g.aux.lids, 0);
  g.shoot();
  g.equip(0);
  g.p.ammo = 3;
  frames(g, 60);
  assert.equal(g.p.ammo, 3);
});
test('Alle Spezialangriffe sind erreichbar, begrenzt und bleiben nach dem Tod aufräumbar', () => {
  for (const spec of enemies.filter((e) => e.skill)) {
    const g = scene();
    g.p.inv = 20;
    const e = target(g, 215, 0, spec.id);
    target(g, 192, 45).hp = 5;
    g.drop(e, 1, 2);
    e.cool = 0.1;
    frames(g, 75);
    assert.ok(e.cast >= 1, e.name);
    assert.ok(Number.isFinite(e.x + e.y + g.p.hp));
    g.hit(e, 1e6);
    frames(g, 185);
    assert.ok(!g.zones.some((z) => z.owner === e), e.name);
    assert.ok(g.zones.length <= 72 && g.fields.length <= 128 && g.bullets.length <= 900);
  }
});
test('Kabelwarnung, zerstörbare Pole und Isolierpfoten verändern die sichere Route', () => {
  for (const action of ['wait', 'shoot', 'dash']) {
    const g = scene();
    const e = target(g, 185, 0, 45);
    g.barrier(e, g.p, Math.PI / 2, 'wire');
    assert.equal(g.zones.length, 1);
    frames(g, 25);
    assert.equal(g.p.hp, 100);
    if (action === 'shoot') {
      g.p.a = Math.PI / 2;
      g.shoot();
    }
    if (action === 'dash') g.grant(byKey('insulate'));
    frames(g, 34);
    if (action === 'dash') g.step(step, { dash: true, y: 1 });
    frames(g, 12);
    assert.equal(g.p.hp, action === 'wait' ? 88 : 100, action);
    if (action !== 'wait') assert.equal(g.zones.length, 0, action);
  }
});
test('225 Ereigniskarten lösen ihre Wirkung aus, respektieren die Abklingzeit und bleiben eindeutig', () => {
  const seen = new Set();
  for (const o of perks.filter((o) => o.trigger)) {
    const g = scene();
    const e = target(g, 67);
    g.p.ammo = 2;
    g.p.hp = 40;
    g.p.dodge = 1;
    g.p.special = 4;
    g.comboTime = 1;
    g.launch(g.p, 0, 5, 2, 5, 'orb', '#fff', { hostile: true });
    const state = () =>
      JSON.stringify([
        g.p,
        e,
        g.comboTime,
        g.bullets,
        g.buffs,
        g.zones,
        g.fields,
        Object.entries(g.timers).filter(([k]) => !k.startsWith('cd-')),
      ]);
    g.grant(o);
    const before = state();
    g.trigger(o.trigger);
    const after = state();
    assert.notEqual(before, after, o.name);
    g.trigger(o.trigger);
    assert.equal(state(), after, o.name);
    assert.ok(!seen.has(o.trigger + after), o.name);
    seen.add(o.trigger + after);
  }
  assert.equal(seen.size, 225);
});
test('23 statt 25 reguläre Angebote, keine Verluste beim Übertrag oder Bossbonus', () => {
  for (const [budget, count] of [
    [80, 1],
    [221, 2],
    [421, 3],
    [713, 3],
    [714, 4],
    [22082, 23],
    [93168, 46],
    [220585, 69],
    [409643, 92],
  ]) {
    const g = scene();
    g.xp = budget;
    g.pending = 1;
    g.step(step);
    assert.equal(g.level, 1);
    assert.equal(g.state, 'perk');
    g.select(0);
    for (let i = 0; i < count; i++) {
      g.step(step);
      assert.equal(g.state, 'perk');
      g.select(0);
    }
    g.step(step);
    assert.equal(g.state, 'play');
    assert.equal(g.level, count + 1);
    assert.equal(
      g.xp + Array.from({ length: count }, (_, i) => CT.levelCost(i + 1)).reduce((s, c) => s + c, 0),
      budget,
    );
  }
});
test('Training speichert nichts, alte Sammlungen funktionieren unverändert', () => {
  const log = [];
  global.localStorage = { getItem: () => null, setItem: (k, v) => log.push(v) };
  const p = new Profile(),
    g = scene({ practice: { section: 'guns', id: 199 } });
  assert.deepEqual(p.record(g), []);
  assert.equal(log.length, 0);
  const real = scene();
  real.defeated[45] = true;
  real.defeated[27] = true;
  for (const w of weapons.slice(0, 38)) real.found[w.id] = true;
  for (const o of perks.slice(0, 52)) real.k[o.key] = 1;
  real.found[199] = true;
  real.k[perks.at(-1).key] = 1;
  p.record(real);
  global.localStorage.getItem = () => log.at(-1);
  const saved = new Profile().s;
  assert.ok(saved.unlocks[10] && saved.unlocks[20]);
  assert.ok(saved.defeated[27] && saved.defeated[45] && saved.found[199] && saved.perks[perks.at(-1).key]);
});

const stillCards = perks.filter(card => card.trigger === 'still');
assert.equal(stillCards.length, 9);
for (const card of stillCards) {
  test(card.name + ' · echter Stillstand, Perk-Pause und sechs Sekunden Abklingzeit', () => {
    const g = scene(), p = g.p;
    p.hp = 50;
    g.props.push({ x: p.r + 30, y: 0, r: 30, fixed: true });
    const e = target(g, -80);
    g.grant(card);
    const blocked = { x: 1 }, cooldown = 'cd-' + card.key;
    const active = {
      lucky: () => g.timers.lucky > g.time,
      turret: () => g.buffs[11] > 0,
      cold: () => e.ice > 0,
      pull: () => g.fields.some(f => f.kind === 'void'),
      guard: () => p.shield === 11,
      heal: () => p.hp === 56,
      fire: () => g.zones.some(z => z.kind === 'flame'),
      wall: () => p.inv > 0,
      pierce: () => g.timers.pierce > g.time,
    };
    frames(g, 119, blocked);
    assert.ok(!g.lastTalent && !g.timers[cooldown]);
    frames(g, 3, blocked);
    assert.equal(g.lastTalent.name, card.name);
    assert.ok(active[card.reward]());
    const expiry = g.timers[cooldown];
    assert.equal(card.cd, 6);
    assert.ok(expiry >= 8 && expiry <= 8 + 2 * step);
    frames(g, 28, blocked);
    assert.equal(p.walk, 0);
    assert.equal(p.stride, 0);
    g.offer();
    const state = () => JSON.stringify([g.time, g.sinceMove, p, e, g.fields, g.zones, g.buffs, g.timers, g.lastTalent]);
    const paused = state();
    frames(g, 420, { y: 1, dash: true, special: true, fire: true });
    assert.equal(state(), paused);
    g.select(0);
    frames(g, 329, blocked);
    assert.equal(g.timers[cooldown], expiry);
    frames(g, 4, blocked);
    assert.ok(g.timers[cooldown] >= expiry + 6);
  });
}

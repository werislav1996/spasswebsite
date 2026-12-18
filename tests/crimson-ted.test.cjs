'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
for (const file of ['data', 'campaign', 'game', 'combat', 'horde', 'arsenal', 'bestiary', 'talents', 'profile'])
  require('../crimson-ted/' + file);
const { Game, missions, perks, weapons, enemies, Profile, dist, angle, vec } = CT;
const dt = 1 / 60;
function arena(options = {}) {
  const g = new Game({ mode: 1, seed: 71, ...options });
  g.enemies = [];
  g.props = [];
  g.clock = 9999;
  return g;
}
function advance(g, n, input = {}) {
  for (let i = 0; i < n; i++) g.step(dt, input);
}
function grant(g, k) {
  g.grant(perks.find((o) => o.key === k));
}
test('Alle Waffen schiessen, treffen, verbrauchen Munition und laden nach', () => {
  assert.equal(weapons.length, 200);
  for (const w of weapons) {
    const g = arena();
    g.equip(w.id);
    const target = g.spawn(2, { x: w.kind === 'lob' ? 310 : w.kind === 'dig' ? 240 : 148, y: 0 }, false, {
      speed: 0,
      hp: 100000,
      max: 100000,
      r: 29,
      cool: 100,
    });
    g.step(dt, { fire: true, aim: 0 });
    assert.equal(g.p.ammo, w.mag - 1, w.name);
    assert.equal(g.shots, w.n, w.name);
    advance(g, 55);
    assert.ok(target.hp < 100000, w.name);
    assert.ok(g.hits <= g.shots);
    g.step(dt, { reload: true });
    advance(g, 210);
    assert.equal(g.p.ammo, w.mag, w.name);
  }
});
test('Perk-Auswahl stoppt die Welt, kombiniert Stufen und sperrt unpassende Angebote', () => {
  assert.equal(perks.length, 300);
  for (const o of perks) {
    const g = arena();
    g.xp = 100;
    g.step(dt);
    assert.equal(g.state, 'perk');
    assert.equal(g.choices.length, 3);
    const t = g.time;
    advance(g, 30, { fire: true });
    assert.equal(g.time, t);
    g.choices[0] = o;
    g.select(0);
    assert.equal(g.k[o.key], 1);
    assert.equal(g.state, 'play');
    advance(g, 90, { fire: true, aim: 0, x: 1 });
    assert.ok(Number.isFinite(g.p.hp) && g.shots > 0, o.name);
  }
  for (const mode of [3, 5, 7]) {
    const g = arena({ mode });
    grant(g, 'board');
    grant(g, 'board');
    grant(g, 'vamp');
    for (let i = 0; i < 150; i++) {
      g.offer();
      assert.equal(new Set(g.choices).size, 5);
      for (const p of g.choices) {
        assert.ok(!['triple', 'food', 'board'].includes(p.key));
        if (mode === 5) assert.ok(!['nine', 'life'].includes(p.key));
        if (mode === 3) assert.ok(!['luck', 'options'].includes(p.key));
      }
    }
  }
  const g = arena();
  for (const k of [
    'double',
    'triple',
    'blast',
    'chain',
    'burn',
    'pierce',
    'ammo',
    'bounce',
    'power',
    'crit',
    'glass',
    'hp',
    'roll',
    'dash',
  ])
    grant(g, k);
  assert.equal(g.p.max, 65);
  g.step(dt, { fire: true });
  assert.equal(g.bullets.length, 3);
  g.step(dt, { dash: true });
  assert.equal(g.p.ammo, g.capacity);
});
test('Power-ups, Qualität, Waffenwechsel und Wiederbelebung', () => {
  for (let id = 0; id < 14; id++) {
    const g = arena();
    g.p.hp = 30;
    g.p.inv = 20;
    const e = g.spawn(0, { x: 90, y: 0 });
    g.grid.put(e);
    g.drop(g.p, id);
    g.step(dt);
    if (id < 2) assert.ok(g.p.hp > 30);
    else if (id === 8) assert.ok(g.p.shield);
    else if (id === 9) assert.ok(e.dead);
    else {
      assert.ok(g.buffs[id] > 0);
      if (id === 13) assert.equal(g.gun.id, 37);
      advance(g, 930);
      assert.equal(g.buffs[id], 0);
    }
  }
  const g = arena();
  g.drop(g.p, 7, 4);
  g.step(dt);
  assert.equal(g.id, 0);
  g.step(dt, { take: true });
  assert.equal(g.id, 7);
  assert.equal(g.rank, 4);
  grant(g, 'nine');
  for (let i = 0; i < 3; i++) {
    g.p.inv = 0;
    g.hurt(400, g.p);
  }
  assert.equal(g.revives, 2);
  assert.equal(g.state, 'lost');
});
test('300 Gegnertypen mit Bewegung, Spezialangriff und Tod', () => {
  assert.equal(enemies.length, 300);
  for (const e of enemies) {
    const g = arena();
    const pos = { x: e.ai === 'bomb' ? 65 : 229, y: 0 };
    const mob = g.spawn(e.id, pos, false, { cool: 0.05 });
    if (e.ai === 'heal') g.spawn(0, { x: 230, y: 5 }, false, { hp: 1 });
    advance(g, 65);
    assert.ok(dist(mob, pos) > 0 || mob.dead, e.name);
    if (['spit', 'lob'].includes(e.ai)) assert.ok(g.bullets.length || g.fields.length);
    if (e.ai === 'call') assert.ok(g.enemies.length > 1);
    if (e.ai === 'slime') assert.ok(g.fields.length);
    if (e.ai === 'bomb') assert.ok(mob.dead);
    mob.ghost = false;
    g.hit(mob, 99999);
    assert.ok(mob.dead);
    if (e.ai === 'split') assert.ok(g.enemies.length > 1);
  }
});
test('Alle Missionsgrenzen, Begleiter, Tore, Zeitablauf und Checkpoints', () => {
  assert.equal(missions.length, 48);
  const pr = new Profile();
  for (const m of missions) {
    const g = new Game({ mode: 0, mission: m.id, seed: 71 });
    g.step(dt);
    assert.equal(g.state, 'play', m.name);
    const approach = (o) => {
      g.p.x = o.x;
      g.p.y = o.y;
    };
    const kill = (e) => {
      e.guard = false;
      e.ghost = false;
      g.hit(e, 1e6);
    };
    switch (m.type) {
      case 'boss': {
        const b = g.boss;
        assert.ok(b);
        assert.ok(g.speech.includes(b.name));
        for (const pct of [0.95, 0.58, 0.24]) {
          b.hp = b.max * pct;
          b.cool = 0;
          g.command(b, dt);
          b.cool = 0;
          g.command(b, dt);
        }
        assert.equal(b.phase, 2);
        assert.equal(b.cast, 6);
        for (const part of g.enemies.filter((e) => e.parent)) kill(part);
        assert.equal(b.parts, 0);
        kill(b);
        assert.equal(g.bossKills, 1);
        assert.ok(g.finish > 0);
        advance(g, 100);
        break;
      }
      case 'clear':
        while (g.spawned < m.goal) g.reinforce(0.3, 355);
        for (const e of g.enemies.slice(1)) kill(e);
        g.handleMission(dt);
        assert.equal(g.state, 'play');
        kill(g.enemies[0]);
        g.handleMission(dt);
        break;
      case 'hunt':
        kill(g.spawn((m.focus + 1) % 27, { x: 570, y: 280 }));
        assert.equal(g.progress, 0);
        for (let j = 0; j < m.goal; j++) kill(g.spawn(m.focus, { x: 530, y: 250 }));
        g.handleMission(dt);
        break;
      case 'collect':
      case 'escape':
        for (const o of [...g.targets]) {
          assert.equal(g.state, 'play');
          approach(o);
          g.handleMission(dt);
        }
        if (m.type === 'escape') {
          const fail = new Game({ mode: 0, mission: m.id });
          fail.handleMission(m.goal);
          assert.equal(fail.state, 'lost');
        }
        break;
      case 'nest':
        for (const o of g.enemies.filter((e) => e.nest)) {
          assert.equal(g.state, 'play');
          kill(o);
          g.handleMission(dt);
        }
        break;
      case 'escort':
      case 'rescue':
        approach(g.targets[0]);
        g.handleMission(dt);
        assert.equal(g.state, 'play');
        if (m.type === 'rescue') {
          assert.equal(g.progress, 0);
          approach(g.ally);
          g.handleMission(dt);
        }
        for (let n = 0; n < 2300 && g.state === 'play'; n++) {
          approach(g.targets[0]);
          g.handleMission(dt);
        }
        break;
      default:
        if (m.type === 'defend') {
          g.p.x = 315;
          const before = g.progress;
          g.handleMission(4);
          assert.equal(before, g.progress);
          g.p.x = 0;
        }
        if (m.type === 'fixed') assert.ok(g.locked);
        if (m.type === 'protect') {
          const fail = new Game({ mode: 0, mission: m.id });
          fail.ally.hp = 0;
          fail.handleMission(dt);
          assert.equal(fail.state, 'lost');
        }
        g.progress = m.goal - 0.05;
        g.handleMission(dt);
        assert.equal(g.state, 'play');
        g.handleMission(0.1);
    }
    assert.equal(g.state, 'won', m.name);
    assert.equal(pr.next, m.id);
    pr.record(g);
    pr.record(g);
    assert.equal(pr.s.plays, m.id + 1);
  }
  assert.equal(pr.next, -1);
  assert.equal(pr.s.bosses, 8);
  assert.equal(pr.s.unlocks[3], true);
});
test('Modusregeln, Bossfolge, Rekorde und reproduzierbare Tagesläufe', () => {
  const rush = arena({ mode: 2 });
  rush.time = 89.99;
  rush.step(dt);
  assert.equal(rush.state, 'won');
  const chaos = arena({ mode: 3 });
  advance(chaos, 722);
  assert.notEqual(chaos.id, 0);
  const hard = arena({ mode: 5 });
  hard.p.hp = 20;
  hard.heal(20);
  assert.equal(hard.p.hp, 30);
  const fast = arena({ mode: 6 });
  fast.step(dt, { x: 1, fire: true });
  assert.equal(fast.shots, 2);
  const marathon = new Game({ mode: 4, seed: 6 });
  for (let i = 0; i < 8; i++) {
    assert.equal(marathon.boss.id, 27 + i);
    if (marathon.boss.guard) {
      marathon.hit(marathon.boss, 1e7);
      assert.ok(marathon.boss);
      advance(marathon, 88);
    }
    marathon.hit(marathon.boss, 1e7);
    for (let j = 0; j < 240 && !marathon.boss; j++) {
      if (marathon.state === 'perk') marathon.select(0);
      marathon.step(dt);
    }
  }
  assert.equal(marathon.state, 'won');
  assert.equal(marathon.bossKills, 8);
  const s = arena();
  s.time = 82;
  s.step(dt);
  assert.equal(s.boss.id, 27);
  const runs = [1, 2].map((seed) => {
    const g = new Game({ mode: 7, day: '2026-12-17', seed });
    advance(g, 180, { x: 1, fire: true, aim: 0.3 });
    return [g.daily, g.enemies.map((e) => [e.x, e.y, e.id]), g.p, g.score];
  });
  assert.deepEqual(runs[0], runs[1]);
  assert.notDeepEqual(CT.daily('2026-12-16'), CT.daily('2026-12-17'));
});
test('Profil, Erfolge, Highscores, ungültiger und blockierter Speicher', () => {
  let val = '!';
  global.localStorage = {
    getItem() {
      return val;
    },
    setItem(k, v) {
      val = v;
    },
  };
  const pr = new Profile();
  assert.ok(pr.failed);
  let g = arena();
  g.score = 111111;
  g.kills = 1020;
  g.cans = 100;
  g.damage = 1100000;
  g.shots = 100;
  g.hits = 88;
  g.revives = 2;
  const a = pr.record(g);
  assert.ok(a.length >= 6);
  assert.equal(CT.awards.length, 35);
  const loaded = new Profile();
  assert.equal(loaded.s.kills, 1020);
  assert.equal(loaded.s.score, g.score);
  assert.equal(loaded.s.records[1], g.score);
  global.localStorage.setItem = () => {
    throw Error('quota');
  };
  loaded.record(arena());
  assert.ok(loaded.failed);
  assert.equal(loaded.s.score, g.score);
});

test('35 Erfolgsbedingungen schalten genau einmal frei', () => {
  global.localStorage = { getItem: () => null, setItem: () => {} };
  const p = new Profile();
  assert.ok(!CT.awards.some((a) => a[2](p.s)));
  for (let i = 0; i < 48; i++) {
    const g = arena();
    g.m = missions[i];
    g.state = 'won';
    g.mode = i % 8;
    g.bossKills = 1;
    g.trophies = [27 + (i % 8)];
    g.time = 650;
    g.level = 21;
    g.kills = 1200;
    g.cans = 103;
    g.revives = 2;
    g.peak = 150;
    g.score = 200000;
    g.shots = 100;
    g.hits = 90;
    g.damage = 1e6;
    if (g.mode === 7) g.daily = { day: '2026-12-' + (i + 1) };
    for (const w of weapons) {
      g.found[w.id] = true;
      g.gunUse[w.id] = 1;
    }
    for (const perk of perks) g.k[perk.key] = 1;
    p.record(g);
    assert.deepEqual(p.record(g), []);
  }
  assert.equal(Object.keys(p.s.unlocks).length, CT.awards.length);
});
test('Treffer stoppen an Hindernissen, zerstörbare Deckung zählt einmal', () => {
  const g = arena();
  g.equip(25);
  const o = { x: 83, y: 0, r: 23, hp: 90 };
  g.props = [o];
  const e = g.spawn(0, { x: 172, y: 0 });
  g.step(dt, { fire: true });
  advance(g, 8);
  assert.equal(e.hp, 22);
  assert.equal(g.props.length, 0);
  const lost = g.damage;
  g.damageProp(o, 500);
  assert.equal(g.damage, lost);
  advance(g, 50, { fire: true });
  assert.ok(e.dead);
});
test('Kein Gegner erscheint direkt auf Ted, auch am Arenarand', () => {
  const g = arena();
  for (const [x, y] of [
    [0, 0],
    [1104, 1104],
    [-1104, 1104],
    [1104, -1104],
    [-1104, -1104],
  ]) {
    g.p.x = x;
    g.p.y = y;
    for (let n = 0; n < 80; n++) assert.ok(dist(g.p, g.reinforce(n / 10, 570)) > 240);
  }
});
test('Hohe Projektilzahl bleibt begrenzt und der Pool wird erneut verwendet', () => {
  const g = arena();
  for (let i = 0; i < 1200; i++) g.launch(g.p, i, 880, 0.5, 6, 'slug', '#ffcaaa');
  assert.equal(g.bullets.length, 900);
  const old = g.bullets[450];
  advance(g, 35);
  assert.equal(g.bullets.length, 0);
  assert.ok(g.pool.includes(old));
  g.step(dt, { fire: true });
  assert.equal(g.pool.length, 899);
  assert.equal(g.bullets.length, 1);
});

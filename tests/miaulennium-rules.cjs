'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
for (const s of ['maps', 'physics', 'combat', 'bots', 'game']) require('../miaulennium/' + s);
const M = globalThis.MIA,
  dt = 1 / 60;
const place = (a, { x, y, z }) => Object.assign(a, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: true, grace: 0 });
function match(mode, opts = {}) {
  let seed = 33;
  const g = new M.Game({
    count: 4,
    mode,
    rng: () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    ...opts,
  });
  for (const a of g.actors) {
    a.bot = false;
    a.grace = 0;
  }
  return g;
}
test('CTC · kein Punkt bei gestohlener eigener Dose, Rückgabe, Eroberung und Verlängerung', () => {
  const g = match('ctc', { limit: 1 }),
    [red, blue, helper] = g.actors;
  const [r, b] = g.map.bases;
  place(red, b);
  place(blue, r);
  g.flags(dt);
  assert.equal(red.carry, 1);
  assert.equal(blue.carry, 0);
  place(red, r);
  place(blue, { x: 0, y: 0, z: 0 });
  g.flags(dt);
  assert.deepEqual(g.scores, [0, 0]);
  g.remaining = 0;
  g.check();
  assert(g.overtime && !g.done);
  g.hurt(blue, red, 300, 2);
  assert.equal(g.cans[0].carrier, null);
  assert(!g.cans[0].home);
  place(helper, blue);
  g.flags(dt);
  assert.equal(helper.returns, 1);
  assert.equal(helper.adrenaline, 25);
  g.flags(dt);
  g.check();
  assert.equal(red.captures, 1);
  assert.equal(red.adrenaline, 75);
  assert.deepEqual(g.scores, [1, 0]);
  assert(g.won && g.done);
  assert(g.cans.every((c) => c.home && !c.carrier));
  assert.equal(red.carry, -1);
});
test('CTC · Dosen bleiben nach dem Tod liegen und kehren nach 18 Sekunden allein zurück', () => {
  const g = match('ctc'),
    a = g.player;
  place(a, g.map.bases[1]);
  g.flags(dt);
  place(a, { x: 0, y: 0, z: 0 });
  g.hurt(a, null, 500, -1);
  g.flags(17);
  const c = g.cans[1];
  assert(!c.home && !c.carrier);
  assert.equal(c.x, 0);
  g.flags(1.01);
  assert(c.home);
  assert.equal(c.x, g.map.bases[1].x);
});
test('DM · Selbsteliminierung, Respawn und Gleichstand', () => {
  const g = match('dm', { minutes: 1 }),
    a = g.player;
  g.hurt(a, a, 500, 9);
  assert(a.dead);
  assert.equal(a.score, -1);
  for (let j = 0; j < 140; j++) g.step(dt);
  assert(!a.dead);
  assert.equal(a.health, 100);
  g.remaining = 0.001;
  g.step(dt);
  assert(g.overtime);
  g.hurt(g.actors[1], g.actors[2], 500, 4);
  g.step(dt);
  assert(g.done && !g.won);
  assert.equal(g.winner, 2);
});
test('TDM · Teamschutz, Teamkill und gemeinsame Punkte', () => {
  const g = match('tdm', { limit: 1 }),
    [a, b, c, d] = g.actors;
  g.hurt(c, a, 500, 9);
  assert(!c.dead);
  g.friendly = true;
  g.hurt(c, a, 500, 9);
  assert.equal(g.scores[0], -1);
  g.hurt(b, a, 500, 9);
  g.hurt(d, a, 500, 9);
  g.check();
  assert(g.won && g.done);
});
test('DOM · Berührung übernimmt, nur gehaltene Relais zählen im Zweitakt', () => {
  const g = match('dom'),
    [a, b] = g.actors,
    p = g.points[0];
  place(a, p);
  g.step(dt);
  assert.equal(p.team, 0);
  for (let i = 0; i < 120; i++) g.step(dt);
  assert.deepEqual(g.scores, [1, 0]);
  place(a, g.map.bases[0]);
  place(b, p);
  for (let i = 0; i < 120; i++) g.step(dt);
  assert.deepEqual(g.scores, [1, 1]);
  assert.equal(p.team, 1);
});
test('LMS · ohne Restleben kein Respawn, letzter lebender Teilnehmer gewinnt', () => {
  const g = match('lms', { lives: 1 }),
    [a, b, c, d] = g.actors;
  g.hurt(a, b, 600, 8);
  for (let j = 0; j < 180; j++) g.step(dt);
  assert.equal(a.lives, 0);
  assert(a.dead);
  g.hurt(c, b, 600, 8);
  g.hurt(d, b, 600, 8);
  g.check();
  assert(g.done && !g.won && g.winner === 1);
});
test('Instagib · Rüstung schützt nicht, kein Waffenwechsel oder Pickup', () => {
  const g = match('insta'),
    [a, b] = g.actors;
  b.armor = 150;
  assert.equal(g.items.length, 0);
  g.step(dt, { weapon: 2 });
  assert.equal(a.weapon, 4);
  g.hurt(b, a, 1, 4);
  assert(b.dead);
  for (let j = 0; j < 70; j++) g.step(dt);
  assert(!b.dead);
});
test('Munition, Schockgewehr und Schutz erscheinen erneut. Kein passives Heilen', () => {
  const g = match('ctc'),
    a = g.player;
  a.health = 61;
  for (const [type, weapon] of [
    ['weapon', 4],
    ['ammo', 4],
    ['shield', undefined],
    ['weapon', 11],
  ]) {
    const i = g.items.find((i) => i.type === type && i.weapon === weapon);
    place(a, i);
    g.step(dt);
    assert(i.wait > 0);
    const wait = i.wait;
    if (type === 'shield') assert(a.shield > 0);
    const before = a.ammo.slice();
    place(a, g.map.bases[0]);
    for (let j = 0; j < Math.round(wait * 60) - 1; j++) g.step(dt);
    assert(i.wait > 0);
    g.step(dt);
    g.step(dt);
    assert.equal(i.wait, 0);
    assert.deepEqual(a.ammo, before);
    assert.equal(a.health, 61);
  }
  assert.equal(a.shield, 0);
  assert.equal(a.ammo[4], M.weapons[4].ammo * 2);
  assert.equal(a.ammo[11], 1);
});
test('Vier Ausweichrichtungen, geringe Schwerkraft und Luftkontrolle', () => {
  for (const [x, z] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const g = match('ctc'),
      a = g.player;
    place(a, { x: 0, y: 0, z: 0 });
    g.move(a, { x, z, dodge: true }, dt);
    assert(a.dodge && a.vy > 0 && a.vx * x + a.vz * z > 13);
  }
  const g = match('ctc'),
    a = g.player;
  place(a, { x: 0, y: 0, z: 0 });
  g.move(a, { jump: true }, dt);
  for (let j = 0; j < 30; j++) g.move(a, { x: 1 }, dt);
  assert(a.y > 2.4 && a.x > 1 && a.vx > 3);
});
test('16 verschiedene Startpunkte und kollisionsfreie Erstpositionen in allen Arenen', () => {
  for (let map = 0; map < M.maps.length; map++)
    for (const mode of ['dm', 'ctc']) {
      const g = match(mode, { count: 16, map });
      assert.equal(new Set(g.actors.map((a) => [a.x, a.y, a.z].join('/'))).size, 16);
      assert(g.actors.every((a) => g.fits(a) && Number.isFinite(g.floor(a))));
    }
});
test('Sofortspiel und Turnier beginnen auf den vorgesehenen Bot-Stufen', () => {
  assert.equal(match('ctc').skill, 1);
  assert.equal(match('ctc', { skill: 0 }).skill, 0);
  assert.deepEqual(M.ladder.map((stage) => stage.skill), [0, 0, 1, 1, 2, 2, 3, 5]);
});
test('Treffer melden nur wirksamen Schaden und die beiden tatsächlichen Verluste', () => {
  const g = match('tdm');
  const [v, k, friend] = g.actors;
  const events = [];
  g.fx = (type, p, d) => events.push({ type, p, d });
  Object.assign(v, { x: 11, y: 0, z: 0, yaw: 0, health: 40, armor: 40 });
  g.time = 12.5;
  g.hurt(v, k, 40, 4, false, { x: 5, z: 0 });
  assert.deepEqual(events, [{
    type: 'hurt',
    p: { x: 11, y: 0, z: 0 },
    d: {
      seq: 1, at: 12.5, victim: v, attacker: k, weapon: 4, kind: 'enemy', sector: 2,
      armorLoss: 26, healthLoss: 14, armorAfter: 14, healthAfter: 26,
    },
  }]);
  assert.equal(v.hit, 0.26);
  assert.equal(k.confirm, 0.14);
  assert.equal(v.confirm, 0);
  v.x++;
  assert.equal(events[0].p.x, 11);

  for (const flag of ['shield', 'grace']) {
    v[flag] = 1;
    assert(!g.hurt(v, k, 20, 4));
    v[flag] = 0;
  }
  assert(!g.hurt(v, friend, 10, 9));
  assert(!g.hurt(v, k, 0, 5));
  assert.equal(events.length, 1);
  k.damage = 1;
  g.hurt(v, k, 12, 5);
  assert.equal(events[1].d.armorLoss, 14);
  assert.equal(events[1].d.healthLoss, 10);
  assert.equal(events[1].d.armorAfter, 0);
  assert.equal(events[1].d.healthAfter, 16);
  g.friendly = true;
  g.hurt(v, friend, 4, 8);
  g.hurt(v, v, 4, 9);
  assert.equal(events[2].d.kind, 'team');
  assert.equal(events[3].d.kind, 'self');
  g.hurt(v, k, 1000, 10);
  assert.equal(events[4].d.healthLoss, 8);
  assert.equal(events[4].d.healthAfter, 0);
  assert.equal(events[4].d.seq, 5);
  assert(!g.hurt(v, k, 10, 10));
  assert.deepEqual(events.slice(4).map((e) => e.type).filter((t) => t !== 'event'), ['hurt', 'kill']);
  g.spawn(v);
  g.hurt(v, null, 1.25, -1);
  assert.equal(events.at(-1).d.seq, 6);
  assert.equal(events.at(-1).d.healthLoss, 1.25);
  g.done = true;
  assert(!g.hurt(v, null, 100, -1));
  assert.equal(g.hurtSeq, 6);
});
test('Instagib · keine fiktiven 10 000 verlorenen Leben', () => {
  const g = match('insta');
  const [v, k] = g.actors;
  const effects = [];
  g.fx = (type, p, d) => effects.push({ type, ...d });
  Object.assign(v, { armor: 25, health: 61, shield: 1, grace: 1 });
  g.hurt(v, k, 30, 4);
  const hits = effects.filter((e) => e.type === 'hurt');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].healthLoss, 61);
  assert.equal(hits[0].armorLoss, 25);
  assert.equal(effects.filter((e) => e.type === 'kill').length, 1);
});
test('Alle acht Turnieretappen erreichen die Wertung in simulierten Partien', () => {
  for (const o of M.ladder) {
    let seed = 311 + o.stage;
    const g = new M.Game({
      ...o,
      auto: true,
      rng: () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    });
    for (let i = 0; i < 60 * 1000 && !g.done; i++) g.step(dt);
    assert(g.done, o.name);
    if (o.boss) assert.equal(g.actors[1].index, 15);
    console.log(o.name, Math.round(g.time), 's', g.teams ? g.scores : g.ranking()[0].score);
  }
});
test('Assault · drei Ziele der Reihe nach, Wechsel, Zeitvergleich und Sudden Death', () => {
  const g = match('assault', { minutes: 1 });
  const [r, b] = g.actors;
  const overrun = (a, dt) => {
    for (let n = 0; n < 3; n++) {
      const goal = g.target();
      place(a, goal);
      g.remaining -= dt;
      g.assault(dt);
      g.check();
      if (n < 2) assert.equal(goal.team, a.team);
    }
  };
  place(r, g.points[1]);
  g.assault(5);
  assert.deepEqual(g.scores, [0, 0]);
  overrun(r, 4);
  assert.equal(g.attack, 1);
  assert.deepEqual(g.scores, [3, 0]);
  assert(g.points.every((p) => p.team === -1));
  overrun(b, 3);
  assert(g.done && !g.won);
  assert.deepEqual(g.scores, [3, 3]);
  const t = match('assault');
  t.remaining = 0;
  t.step(dt);
  assert.equal(t.attack, 1);
  t.remaining = 0;
  t.step(dt);
  assert(t.overtime && !t.done);
  t.actors[1].grace = 0;
  t.hurt(t.actors[1], t.player, 500, 9);
  t.check();
  assert(t.won);
});

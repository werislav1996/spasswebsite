'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const name of ['maps', 'physics', 'combat', 'bots', 'game']) require('../miaulennium/' + name + '.js');
const M = globalThis.MIA, dt = 1 / 60;
function setup(mode = 'ctc', count = 4) {
  const effects = [];
  const g = new M.Game({ map: 8, count, mode, rng: () => 0.37 }, (type, p, d) => effects.push({ type, ...d }));
  for (const a of g.actors) { a.bot = false; a.grace = 0; }
  return { g, a: g.player, effects };
}
function place(a, x, y, z) {
  Object.assign(a, { x, y, z, vx: 0, vy: 0, vz: 0, grounded: true, yaw: 0, pitch: 0 });
}
function move(g, a, i = {}, ticks = 1) {
  for (let n = 0; n < ticks; ++n) g.move(a, i, dt);
}
test('Dominion · bevorzugtes Schockgewehr in allen Modi, sonst unveränderte Startwaffen', () => {
  for (const mode of Object.keys(M.modes)) {
    const { g } = setup(mode);
    assert.equal(g.map.name, 'Orbital Dominion');
    for (const a of g.actors) {
      assert.equal(a.weapon, 4);
      assert(a.owned[4] && a.ammo[4] >= M.weapons[4].ammo);
      assert.equal(a.owned[2], mode !== 'insta');
      if (mode === 'lms') assert(a.owned[9] && a.ammo[9] === M.weapons[9].max);
    }
  }
  assert.equal(new M.Game({ mode: 'ctc', map: 0 }).player.weapon, 2);
  assert.equal(new M.Game({ mode: 'lms', map: 0 }).player.weapon, 9);
});
test('Erster Einstieg führt für beide Teams zum vorgesehenen Hangarblick', () => {
  for (const team of [0, 1]) {
    const g = new M.Game({map: 8, mode: 'ctc', team, count: 16});
    const site = g.map.spawns.find(p => p.hero && p.team === team);
    assert(site && g.fits(site));
    for (const axis of ['x', 'y', 'z', 'yaw']) assert.equal(g.player[axis], site[axis]);
    assert.equal(new Set(g.actors.map(a => [a.x, a.z].join('/'))).size, 16);
  }
});
test('Doppelsprung · Scheitelpunkt und erneuter Tastendruck, keine weiteren Luftsprünge', () => {
  const { g, a, effects } = setup();
  place(a, 11, 0, 0);
  move(g, a, { jump: true }, 21);
  assert(a.airJump && a.vy < 1);
  assert.equal(effects.filter(e => e.type === 'jump').length, 1);
  move(g, a); move(g, a, { jump: true });
  assert(!a.airJump && a.vy > 7);
  move(g, a, {}, 19);
  assert(a.y > 2.8);
  const before = a.vy;
  move(g, a, { jump: true });
  assert(a.vy < before);
  move(g, a, {}, 35);
  assert(a.grounded && !a.airJump && !a.wallUsed);
  assert.equal(effects.filter(e => e.air).length, 1);
});
test('Dodge-Jump · Absprung behält seitliches Tempo', () => {
  const { g, a } = setup();
  place(a, -13, 0, 0);
  move(g, a, { x: -1, dodge: true });
  move(g, a, {}, 11);
  move(g, a, { jump: true });
  assert(a.vx < -16 && a.vy > 7 && !a.airJump);
});
test('Wand-Dodge · Absprung nur von einer realen Wand, einmal pro Flug', () => {
  const { g, a, effects } = setup();
  place(a, 65, 0, -1);
  assert(g.fits(a));
  move(g, a, { jump: true });
  move(g, a, { x: 1, dodge: true });
  assert(!a.wallUsed);
  move(g, a, { x: -1, dodge: true });
  assert(a.wallUsed && a.vx < -15 && a.vy > 6);
  a.x = 65; a.vx = 0; a.dodgeDelay = 0;
  move(g, a, { x: -1, dodge: true });
  assert.equal(effects.filter(e => e.wall).length, 1);
  assert(a.vx > -1);
  place(a, 11, 1, 0);
  Object.assign(a, { grounded: false, wallUsed: false });
  move(g, a, { x: -1, dodge: true });
  assert(!a.wallUsed);
});
test('Der Nordsteg hat geringe Gravitation, in der Halle fällt man schneller', () => {
  const { g, a } = setup();
  place(a, 0, 11, -29);
  assert.equal(g.gravityAt(a), 13);
  move(g, a, { jump: true }); move(g, a, {}, 28);
  const rise = a.y - 11;
  place(a, 11, 0, 0);
  assert.equal(g.gravityAt(a), 23);
  move(g, a, { jump: true }); move(g, a, {}, 28);
  assert(rise > a.y + 1);
});
test('Geladener Hammer · nur im Kontaktbereich mit dem Boden wird ein Sprung ausgelöst', () => {
  const { g, a, effects } = setup();
  place(a, 11, 0, 0);
  a.weapon = 0; a.pitch = -1.55;
  for (let n = 0; n < 60; ++n) M.combat(g, a, { fire: true }, dt);
  M.combat(g, a, {}, dt);
  assert(a.vy > 16 && effects.some(e => e.hammer));
  place(a, 11, 4, 0); a.pitch = -1.55; a.cool = 0;
  for (let n = 0; n < 60; ++n) M.combat(g, a, { fire: true }, dt);
  M.combat(g, a, {}, dt);
  assert.equal(a.vy, 0);
});
test('Adrenalin · nur für Gegner, über Respawn erhalten, acht Sekunden Tempo', () => {
  const { g, a, effects } = setup();
  const foe = g.actors[1], ally = g.actors[2];
  g.friendly = true; g.hurt(ally, a, 500, 4);
  assert.equal(a.adrenaline, 0);
  for (let n = 0; n < 3; ++n) {
    g.spawn(foe); foe.grace = 0; g.hurt(foe, a, 500, 4);
  }
  move(g, a, { boost: true });
  assert.equal(a.adrenaline, 75); assert.equal(a.haste, 0);
  g.spawn(a); g.spawn(foe); foe.grace = 0; g.hurt(foe, a, 500, 4);
  assert.equal(a.adrenaline, 100);
  place(a, 11, 0, 0);
  move(g, a, { x: 1, boost: true }, 12);
  assert(a.vx > 11.5 && !a.adrenaline && a.haste > 7.5);
  assert.equal(effects.filter(e => e.type === 'boost').length, 1);
  move(g, a, {}, 480);
  assert.equal(a.haste, 0);
});
test('Fusion Link · Verbündete verstärken Strahl und Projektil, Loslassen trennt', () => {
  const { g, a, effects } = setup('tdm', 6);
  const [_, foe, donor, other, second, far] = g.actors;
  place(a, 11, 0, 0); place(foe, 11, 0, -5);
  place(donor, 11, 0, 5); place(second, 13, 0, 5);
  second.yaw = Math.atan2(-2, 5);
  place(other, -5, 0, 7); place(far, -5, 0, -7);
  for (const p of [a, donor, second]) {
    p.weapon = 5; p.owned[5] = true; p.ammo[5] = 50;
  }
  g.friendly = true;
  M.combat(g, donor, { alt: true }, dt);
  assert.equal(a.health, 100);
  assert.equal(a.links, 1); assert(donor.linking && donor.ammo[5] === 49);
  M.combat(g, a, { alt: true }, dt);
  assert.equal(foe.health, 100 - 9 * 1.5);
  M.combat(g, second, { alt: true }, dt);
  assert.equal(a.links, 2);
  assert(effects.some(e => e.type === 'beam' && e.link && e.links === 2));
  a.cool = 0;
  M.combat(g, a, { fire: true }, dt);
  assert.equal(g.projectiles[0].damage, 38);
  M.combat(g, donor, {}, dt);
  assert.equal(a.links, 1);
  M.combat(g, second, { weapon: 4 }, dt);
  assert.equal(a.links, 0);
  assert(!second.linking);
});
test('Fusion Link · ein massiver Reaktorkern unterbricht den Strom und schützt das Team', () => {
  const { g, a } = setup();
  const ally = g.actors[2];
  place(a, 0, 0, 7); place(ally, 0, 0, -7);
  a.weapon = ally.weapon = 5;
  a.ammo[5] = 20;
  M.combat(g, a, { alt: true }, dt);
  assert(!a.linking && !ally.links);
});

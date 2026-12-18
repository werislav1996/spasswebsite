'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
for (const name of ['maps', 'physics', 'combat', 'bots', 'game']) require('../miaulennium/' + name);
const M = globalThis.MIA;
function fixture(map) {
  const events = [];
  const game = new M.Game({ mode: 'ctc', map, count: 4, skill: 0, rng: () => 0.245 }, (key, p, data) =>
    events.push({ key, data }),
  );
  for (const a of game.actors.slice(1)) a.dead = true;
  const player = game.player;
  player.owned.fill(true);
  player.ammo.fill(100);
  return { game, events, player };
}
for (let map = 0; map < M.maps.length; map++) {
  test(M.maps[map].name + ' · Jede Anzeige ist von vorne erreichbar und zerbricht nur einmal', () => {
    const { game: g, player: a, events } = fixture(map);
    assert(g.fixtures.length >= 8);
    const before = g.solids.length;
    for (const f of g.fixtures) {
      const { x, y, z, nx, nz } = f;
      const source = { x: x + 2 * nx, y, z: z + 2 * nz };
      const wall = g.trace(source, { x: -nx, y: 0, z: -nz }, 3);
      assert(Math.abs(wall?.distance - 2) < 0.01, JSON.stringify(f));
      g.breakDecor({ x: x - nx * 0.2, y, z: z - nz * 0.2 }, null, 0.8);
      assert(!f.broken);
      g.breakDecor({ ...f, y: y + f.h / 2 + 0.15 }, wall);
      assert(!f.broken);
      Object.assign(a, source, { weapon: 4, y: y - 1.6, yaw: Math.atan2(-nx, nz), pitch: 0, cool: 0, swap: 0 });
      for (let i = 0; i < 2; i++) {
        a.cool = 0;
        M.combat(g, a, { fire: true }, 1 / 60);
      }
      assert(f.broken, JSON.stringify(f));
    }
    assert.equal(events.filter((e) => e.key === 'break').length, g.fixtures.length);
    assert.equal(g.solids.length, before);
    assert(fixture(map).game.fixtures.every((f) => !f.broken));
  });
}
test('Granaten und Plasma treffen die Anbauten über die Projektilphysik', () => {
  for (const weapon of [5, 9]) {
    const { game: g, player: a } = fixture(0);
    const f = g.fixtures[0];
    Object.assign(a, {
      x: f.x + 3 * f.nx,
      y: f.y - 1.6,
      z: f.z + 3 * f.nz,
      yaw: Math.atan2(-f.nx, f.nz),
      pitch: 0,
      weapon,
      cool: 0,
      swap: 0,
    });
    M.combat(g, a, weapon === 9 ? { alt: true } : { fire: true }, 1 / 60);
    for (let i = 0; i < 180; i++) {
      M.combat(g, a, {}, 1 / 60);
      M.projectiles(g, 1 / 60);
    }
    assert(f.broken, weapon);
  }
});
test('Schritte verwenden Bodenmaterial und Wegstrecke. Luft, Stillstand und Teleport erzeugen keine Phantomschritte', () => {
  const { game: g, player: a, events } = fixture(4);
  const b = g.map.boxes.find((b) => b.style === 'snow' && b.w > 20);
  Object.assign(a, { x: b.x, y: b.y + b.h / 2, z: b.z, vx: 9.5, vy: 0, vz: 0, warp: 0, grounded: true });
  for (let i = 0; i < 40; i++) g.footfall(a, true, a.x - 0.16, a.z, 0);
  const steps = () => events.filter((e) => e.key === 'foot').map((e) => e.data);
  assert.deepEqual(
    steps().map((s) => s.material),
    ['snow', 'snow'],
  );
  assert.equal(steps()[0].side, -steps()[1].side);
  for (let i = 0; i < 60; i++) g.footfall(a, true, a.x, a.z, 0);
  a.grounded = false;
  for (let i = 0; i < 25; i++) g.footfall(a, false, a.x - 0.16, a.z, 0);
  a.grounded = true;
  g.footfall(a, false, a.x - 20, a.z, -7);
  assert.equal(steps().length, 2);
  g.footfall(a, false, a.x, a.z, -9);
  assert.equal(steps().length, 3);
  assert(steps().at(-1).landing);
});
test('Blast mit freier Sicht zerlegt die Front. Eine Wand unterbricht die Druckwelle', () => {
  const { game: g } = fixture(8);
  const p = g.fixtures[2],
    from = { x: p.x + 2 * p.nx, y: p.y, z: p.z + 2 * p.nz };
  const clear = g.clear;
  g.clear = () => false;
  g.breakDecor(from, null, 4);
  assert(!p.broken);
  g.clear = clear;
  g.breakDecor(from, null, 4);
  assert(p.broken);
});

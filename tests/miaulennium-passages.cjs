'use strict';
// Durchgehende Läufe ohne Zurücksetzen an Wegpunkten. Für die KI liegt das
// einzige Medikit am anderen Ausgang. Wegsuche und Befehle bleiben unverändert.
const assert = require('node:assert/strict');
const test = require('node:test');
for (const file of ['maps', 'physics', 'combat', 'bots', 'game']) require('../miaulennium/' + file + '.js');
const M = globalThis.MIA;
const dt = 1 / 60;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
function run(id, points, bot) {
  const g = new M.Game({ map: id, mode: 'tdm', count: 2, skill: 1, rng: () => 0.3 });
  const a = g.player,
    end = points.at(-1);
  Object.assign(a, points[0], { health: 10, bot, grace: 0 });
  g.actors[1].dead = true;
  g.items = [{ ...end, type: 'mega', wait: 0 }];
  let k = 1;
  for (let i = 0; i < 480; i++) {
    g.time += dt;
    const dest = points[k],
      d = Math.max(1, dist(a, dest));
    const input = bot ? M.bot(g, a, dt) : { x: (dest.x - a.x) / d, z: (dest.z - a.z) / d };
    g.move(a, input, dt);
    assert(!a.dead && !a.warp && !a.launch && a.health === 10, 'Schaden oder erzwungener Transport');
    if (dist(a, dest) < (bot ? 0.87 : 0.38) && ++k === points.length) return i;
  }
  assert.fail((bot ? 'Bot' : 'Lauf') + ' vor ' + JSON.stringify(points[k]) + ' bei ' + [a.x, a.y, a.z]);
}
for (const [id, arena] of M.maps.entries()) {
  test(arena.name + ' · beide Richtungen, Bot und Lauf', () => {
    const m = M.makeMap(id);
    assert(m.passages.length > 0);
    const times = [];
    for (const { name, points } of m.passages) {
      assert(name && points.length >= 3);
      for (const p of points) {
        const node = m.nodes.find((n) => dist(n, p) < 0.001);
        assert(node && node.links.length >= 2, name + ' · Sackgasse ' + JSON.stringify(p));
      }
      const reverse = [...points].reverse();
      times.push([run(id, points, false), run(id, reverse, false)]);
      run(id, points, true);
      run(id, reverse, true);
    }
    // Bei versetzten Spiegelwegen (z. B. Skyline) auch die Laufrichtung vergleichen.
    for (const pair of times.slice(1))
      for (let i = 0; i < 2; i++) assert(Math.abs(times[0][i] - pair[i]) <= 1, 'Seitlicher Zeitvorteil');
  });
}

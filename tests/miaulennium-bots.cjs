// Deterministische Langläufe ohne Grafik. Keine Sonderbehandlung des Spielers.
'use strict';
const assert = require('node:assert/strict');
for (const n of ['maps', 'physics', 'combat', 'bots', 'game']) require('../miaulennium/' + n + '.js');
const M = globalThis.MIA;
// Neuling, Sofortspiel und bisherige Referenzstufe. Für Einzelläufe z. B.
// node tests/miaulennium-bots.cjs 1 oder für alle Stufen
// node tests/miaulennium-bots.cjs 0 1 2 3 4 5
const levels = process.argv.length > 2 ? process.argv.slice(2).map(Number) : [0, 1, 2];
for (const skill of levels) {
  assert(Number.isInteger(skill) && skill >= 0 && skill <= 5);
  for (let map = 0; map < M.maps.length; map++) simulate(map, skill);
}
function simulate(map, skill) {
  let seed = 5800 + map,
    stairs = 0,
    portals = 0,
    pads = 0,
    high = -100,
    low = 100,
    steals = 0,
    combos = 0,
    links = 0,
    boosts = 0,
    gear = 0;
  const rng = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const game = new M.Game(
    { map, rng, auto: true, mode: 'ctc', skill, limit: 200, minutes: 12, count: 8 },
    (e, p, d) => {
      if (e === 'event' && d.message.includes('hat die Dose')) steals++;
      if (e === 'pad') pads++;
      if (e === 'boom' && d.combo) combos++;
      if (e === 'beam' && d.link) links++;
      if (e === 'boost') boosts++;
      if (e === 'teleport') portals++;
      if (e === 'pickup' && d.item.type === 'weapon') gear++;
    },
  );
  const history = game.actors.map((a) => ({ x: a.x, z: a.z, t: 0, max: 0 }));
  // Ab Profi können die Verteidiger ihre Basis minutenlang halten.
  // Eine Eroberung in fünf Minuten und im Langlauf eine für jede Seite.
  const seconds = skill >= 3 ? 600 : 300;
  for (let frame = 0; frame < 60 * seconds; frame++) {
    game.step(1 / 60);
    if (frame + 1 === 60 * 300) {
      assert(game.scores.some((score) => score > 0), game.map.name + ' ohne Eroberung in fünf Minuten');
    }
    if (frame % 6 === 0)
      for (const a of game.actors) {
        assert(Number.isFinite(a.x + a.y + a.z + a.health));
        if (a.grounded) {
          high = Math.max(high, a.y);
          low = Math.min(low, a.y);
        }
        const h = history[a.id];
        if (a.dead || Math.hypot(a.x - h.x, a.z - h.z) > 1 || a.brain?.guard) {
          Object.assign(h, { x: a.x, z: a.z, t: 0 });
        } else h.max = Math.max(h.max, (h.t += 0.1));
        if (
          a.grounded &&
          game.map.lifts.some(
            (b) =>
              b.y > b.lo + 0.25 &&
              b.y < b.hi - 0.25 &&
              Math.abs(a.y - b.y - b.h / 2) < 0.01 &&
              Math.abs(a.x - b.x) < b.w / 2 &&
              Math.abs(a.z - b.z) < b.d / 2,
          )
        )
          stairs++;
      }
  }
  const sum = (k) => game.actors.reduce((s, a) => s + a[k], 0);
  console.log(
    game.map.name,
    JSON.stringify({
      skill,
      seconds,
      score: game.scores,
      steals,
      returns: sum('returns'),
      kills: sum('frags'),
      deaths: sum('deaths'),
      gear,
      combos,
      links,
      boosts,
      pads,
      portals,
      liftSeconds: +(stairs * 0.1).toFixed(1),
      floor: [+low.toFixed(1), +high.toFixed(1)],
      longestStationary: Math.round(Math.max(...history.map((h) => h.max))),
    }),
  );
  assert(sum('frags') && gear && steals);
  assert(
    game.scores.every((score) => score > 0),
    game.map.name + ' (Stufe ' + skill + ') braucht mindestens eine Eroberung pro Team',
  );
}

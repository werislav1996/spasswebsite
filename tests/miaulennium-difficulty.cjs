'use strict';
// Fester Schiessstand für alle sechs Stufen. Wiederholung mit einem älteren
// Bot-Modul: node tests/miaulennium-difficulty.cjs --measure PFAD_ZU_BOTS.JS
const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const measure = process.argv[2] === '--measure';
for (const file of ['maps', 'physics', 'combat', 'bots', 'game'])
  require(
    file === 'bots' && measure && process.argv[3]
      ? path.resolve(process.argv[3])
      : '../miaulennium/' + file + '.js',
  );
const M = globalThis.MIA;
const dt = 1 / 60,
  seconds = 8,
  trials = 48;
function random(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// Nur den Schützen am Ort festhalten. Die KI wählt Ziel und Abzug selbst.
// Hohe Lebenspunkte und ein fester Waffenvorrat verhindern Respawns und
// Waffenwechsel. Gemessen werden echte Feuer- und Schadensereignisse.
function stand(skill, weapon, range, seed, boss, fx) {
  const g = new M.Game({ map: 1, mode: 'dm', count: 2, skill, rng: random(seed), boss }, fx);
  const [p, a] = g.actors;
  Object.assign(a, {
    x: -8,
    y: 0,
    z: 0,
    yaw: Math.PI / 2,
    pitch: 0,
    grace: 0,
    index: boss ? 15 : 5,
    weapon,
    health: 10000,
  });
  Object.assign(p, { x: range - 8, y: 0, z: 0, grace: 0, health: 10000 });
  a.owned.fill(false);
  a.owned[weapon] = true;
  a.ammo[weapon] = 1000;
  g.items = [];
  return { g, p, a };
}

// Derselbe Lauf mit seitlichen Richtungswechseln und einzelnen Sprüngen wird
// für jeden Bot wiedergegeben. Die Bewegungsphysik bestimmt jede Position.
// Rückstoss eines Treffers verschiebt deshalb nicht den nächsten Messpunkt.
function run(seed) {
  const { g, p } = stand(0, 2, 16, seed, false, () => {});
  const rng = random(seed);
  let dir = rng() < 0.5 ? 1 : -1,
    turnAt = 2 + rng() * 1.5;
  const trajectory = [];
  for (let frame = 0; frame < seconds / dt; frame++) {
    if (p.z * dir > turnAt) {
      dir = -dir;
      turnAt = 2 + rng() * 1.5;
    }
    g.move(p, { x: 0, z: dir, jump: p.grounded && Math.abs(p.z) < 1 && rng() < 0.045 }, dt);
    const { y, z, vx, vy, vz, grounded } = p;
    trajectory.push({ y, z, vx, vy, vz, grounded });
  }
  return trajectory;
}
const tracks = Array.from({ length: trials }, (_, i) => run(21171 + i * 193));
function sample(skill, weapon, range, boss = false) {
  let shots = 0,
    hits = 0,
    damage = 0,
    delay = 0,
    intervals = 0,
    gaps = 0,
    combos = 0;
  for (let t = 0; t < trials; t++) {
    let last = 0;
    const distance = Array.isArray(range) ? range[t % range.length] : range;
    const { g, a, p } = stand(skill, weapon, distance, 17659 + t * 937, boss, (event, pos, d) => {
      if (event === 'fire' && d.actor === a) {
        assert.equal(d.weapon, weapon);
        if (!last) delay += g.time;
        else {
          intervals += g.time - last;
          gaps++;
        }
        last = g.time;
        shots++;
      }
      if (event === 'hurt' && d.victim === p && d.attacker === a) {
        damage += d.healthLoss;
        hits++;
      }
      if (event === 'boom' && d.combo) combos++;
    });
    for (const frame of tracks[t]) {
      g.time += dt;
      Object.assign(p, frame);
      M.combat(g, a, M.bot(g, a, dt), dt);
      M.projectiles(g, dt);
    }
    assert(last > 0, 'Kein einziger Schuss trotz freier Sicht');
  }
  return {
    skill,
    weapon,
    delay: delay / trials,
    shots: shots / trials,
    gap: intervals / gaps,
    accuracy: (100 * hits) / shots,
    dps: damage / trials / seconds,
    combos,
  };
}
const levels = [0, 1, 2, 3, 4, 5];
const series = [
  levels.map((k) => sample(k, 2, 16)),
  levels.map((k) => sample(k, 4, 16)),
  levels.map((k) => sample(k, 5, 8)),
  levels.map((k) => sample(k, 9, [10, 12, 14, 16])),
  levels.map((k) => sample(k, 4, 16, true)),
];
if (measure) {
  for (const [i, results] of series.entries()) {
    console.log(['Pistole 16 m', 'Schock 16 m', 'Plasma 8 m', 'Raketen 10–16 m', 'Boss mit Schock 16 m'][i]);
    for (const r of results)
      console.log(JSON.stringify(r, (_, v) => (typeof v === 'number' ? +v.toFixed(3) : v)));
  }
} else {
  const [pistol, shock, plasma, rockets, boss] = series;
  test('Messstrecke enthält Richtungswechsel und Sprünge', () => {
    assert(tracks.every((track) => track.some((p) => p.vz > 8) && track.some((p) => p.vz < -8)));
    assert(tracks.filter((track) => track.some((p) => p.y > 1)).length > trials / 2);
  });
  test('Jede Stufe reagiert schneller und erhöht den Druck', () => {
    for (const rows of series) {
      for (let k = 1; k < levels.length; k++) {
        const a = rows[k - 1],
          b = rows[k];
        assert(a.delay - b.delay > 0.07, 'Reaktionszeit ' + JSON.stringify(b));
        assert(b.dps > a.dps, 'Schaden pro Sekunde ' + JSON.stringify([a, b]));
      }
    }
    // Bei Projektilen beeinflusst die Ausweichrichtung nach dem Abschuss
    // die Trefferquote. Den reinen Zielfehler an Strahlenwaffen prüfen.
    for (const rows of [pistol, plasma, shock, boss]) {
      for (let k = 1; k < levels.length; k++) {
        assert(rows[k].accuracy > rows[k - 1].accuracy + 3, 'Trefferquote ' + JSON.stringify(rows[k]));
      }
    }
    for (const rows of [pistol, plasma]) {
      for (let k = 1; k < levels.length; k++) {
        assert(rows[k].gap < rows[k - 1].gap, 'Schussabstand ' + JSON.stringify(rows[k]));
      }
    }
  });
  test('Anfänger haben Zeit zum Ausweichen und Titan bleibt gefährlich', () => {
    assert(pistol[0].delay > 0.85 && pistol[0].gap > 0.75 && pistol[0].accuracy < 17);
    assert(pistol[1].delay > 0.65 && pistol[1].gap > 0.5 && pistol[1].accuracy < 25);
    assert(pistol[5].delay < 0.24 && pistol[5].accuracy > 65 && pistol[5].accuracy < 95);
    assert(plasma[0].dps < 12 && plasma[1].dps < 24 && plasma[5].dps > 95);
    assert(rockets[0].gap > 1.15 && rockets[1].gap > 1 && rockets[5].gap < 0.8);
    for (const rows of [shock, boss]) {
      assert(rows[0].combos === 0 && rows[1].dps < 14 && rows[5].combos > 0 && rows[5].dps > 40);
    }
  });
  test('Mensch und Bot als Ziel erhalten dieselbe Reaktion und Zielgenauigkeit', () => {
    function duel(skill, bot) {
      const { g, p, a } = stand(skill, 2, 16, 323, false, () => {});
      p.bot = bot;
      return tracks[0].map((frame) => {
        g.time += dt;
        Object.assign(p, frame);
        const input = M.bot(g, a, dt);
        M.combat(g, a, input, dt);
        return [a.yaw, a.pitch, a.ammo[2], p.health];
      });
    }
    for (const skill of levels) assert.deepEqual(duel(skill, true), duel(skill, false));
  });
  test('Ein Rekrut unterstützt den feuernden Teamkollegen mit Fusion Link', () => {
    const { g, p, a } = stand(1, 5, 8, 375, false, () => {});
    g.mode = 'tdm';
    g.teams = true;
    p.team = a.team = 0;
    p.weapon = 5;
    p.pressed = true;
    for (let frame = 0; frame < 30; frame++) {
      g.time += dt;
      M.combat(g, a, M.bot(g, a, dt), dt);
    }
    assert.equal(a.receiver, p);
    assert.equal(p.links, 1);
    assert.equal(p.health, 10000);
  });
  test('Axiom erhält seine Sonderrolle nur im Finale', () => {
    for (const finale of [false, true]) {
      const { g, a } = stand(2, 4, 16, 302, finale, () => {});
      a.index = 15;
      M.bot(g, a, dt);
      assert.equal(a.brain.boss, finale);
    }
  });
  test('Wechsel in der Pause gilt für bereits aktive Bots und erhält die Navigation', () => {
    const { g, a } = stand(5, 2, 16, 901, false, () => {});
    M.bot(g, a, dt);
    const brain = a.brain;
    for (const level of [0, 5]) {
      g.skill = level;
      const route = brain.path;
      let delay = 0;
      while (delay < 2) {
        g.time += dt;
        delay += dt;
        const intent = M.bot(g, a, dt);
        if (delay === dt) assert.equal(brain.path, route);
        if (intent.fire) break;
      }
      assert.equal(a.brain, brain);
      assert.equal(brain.skill, level / 5);
      assert(level ? delay < 0.25 : delay > 0.75 && delay < 1.25);
    }
  });
}

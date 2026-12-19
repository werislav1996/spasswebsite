'use strict';
const assert = require('node:assert/strict');
const current = require('../hau-den-martin/rules.js');
const { Round, arenas, goal, pose } = current;
const seeds = Array.from({ length: 50 }, (_, n) => n + 1);
const spawns = (r) => r.cues.filter((e) => e.type === 'spawn').map((e) => e.a);
const keys = (plan) => plan.map((a) => '789456123'[a.i]).join('');
const openings = ['753951', '4628', '17395', '789654', '', '147963', '519', '2856'];

// Geometrie und Takt separat prüfen. Andere Kostüme oder Millisekunden allein genügen nicht.
for (const seed of seeds) {
  const plans = arenas.map((_, arena) => {
    const r = new Round(0, arena, seed);
    r.advance(7.99);
    const start = spawns(r);
    assert.ok(keys(start).startsWith(openings[arena]));
    if (arena === 4) {
      for (let i = 1; i < 6; i++) assert.notEqual(start[i].i % 3, start[i - 1].i % 3);
    }
    if (arena === 6) {
      assert.ok(start[1].born - start[0].born > start[2].born - start[1].born);
      assert.ok(start[3].i !== 4);
    }
    if (arena === 7) {
      assert.ok(start.slice(0, 2).every((a) => goal(0, a.kind) && !a.trick));
      assert.ok(start[2].trick);
    }
    r.advance(60 - 7.99);
    const full = spawns(r);
    const free = Array(9).fill(0);
    for (const a of full) {
      assert.ok(a.born >= free[a.i], 'Loch vor Ende der Reservierung belegt');
      free[a.i] = a.until + 0.42;
    }
    return { start, full };
  });
  for (const phase of ['start', 'full']) {
    assert.equal(new Set(plans.map((p) => keys(p[phase]))).size, 8);
    const timing = plans.map((p) => p[phase].map((a) => Math.round(a.born * 10)).join(','));
    assert.equal(new Set(timing).size, 8);
  }
}

for (let arena = 0; arena < arenas.length; arena++) {
  const r = new Round(2, arena, 23);
  const other = new Round(2, arena, 23);
  const patterns = new Set();
  let last = -1, solos = 0;
  for (let i = 0; i < 200; i++) {
    other.random();
    const beat = r.nextBeat();
    assert.deepEqual(beat, other.nextBeat());
    if (beat.step === -1) solos++;
    if (beat.step !== 0) continue;
    assert.notEqual(r.pattern, last);
    last = r.pattern;
    patterns.add(last);
  }
  assert.equal(patterns.size, 3);
  assert.ok(solos > 0);

  // Auch über die höchste Tempostufe hinaus immer nur eine Taste alle 150 ms.
  const run = new Round(2, arena, 37);
  let deadline = 0;
  for (let frame = 0; frame < 900; frame++) {
    run.advance(0.15);
    const ready = run.holes.filter((a) =>
      run.eligible(a) && goal(2, a.kind) && pose(a, run.time).height >= 0.5);
    if (ready.length) run.strike(ready.sort((a, b) => a.until - b.until)[0]);
  }
  assert.equal(run.lives, 3);
  for (const a of spawns(run)) {
    if (!goal(2, a.kind)) continue;
    assert.ok(a.until - deadline >= 0.2 - 1e-9);
    deadline = a.until;
  }
}

// Ein Goldfenster macht Platz, würfelt aber kein zweites Mal und verschiebt die Schwelle nicht.
for (const roll of [0.01799, 0.018]) {
  const r = new Round(0, 7, 42);
  r.random = () => roll;
  r.advance(0.1);
  const first = spawns(r)[0];
  assert.equal(first.kind === 'gold', roll < 0.018);
  if (first.kind === 'gold') assert.ok(r.next > 0.9);
}

// Optional: node tests/hau-den-martin.rhythms.cjs <Pfad zur alten rules.js>
// Klassisch, pro Arena Seeds 1–50. Erst 60 s ohne Eingabe, dann eine zweite
// Partie mit Einzelwertung ab Tastenhöhe (60 Hz, inkl. aller Zeit- und Punkteboni).
function compare(rules, arena) {
  let regular = 0, ticks = 0, total = 0, gold = 0, points = 0;
  for (const seed of seeds) {
    const idle = new rules.Round(0, arena, seed);
    idle.advance(60);
    for (const a of spawns(idle)) {
      if (a.born >= 60) continue;
      total++;
      if (a.kind === 'gold') gold++;
      if (a.kind === 'ted' || a.kind === 'gold') continue;
      regular++;
      for (let frame = Math.ceil(a.born * 120); frame < Math.min(a.until, 60) * 120; frame++) {
        const p = rules.pose(a, frame / 120);
        if (p.height >= 0.5 && !p.shield && idle.desk(a.i, frame / 120) !== 'closed') ticks++;
      }
    }
    const play = new rules.Round(0, arena, seed);
    while (!play.over) {
      play.advance(1 / 60);
      const a = play.holes.find((a) =>
        play.eligible(a) && rules.goal(0, a.kind) && rules.pose(a, play.time).height >= 0.5);
      if (a) play.strike(a);
    }
    points += play.score;
  }
  return {
    Ziele: (regular / seeds.length).toFixed(2),
    's/Ziel': (ticks / 120 / regular).toFixed(3),
    'Gold %': (gold * 100 / total).toFixed(2),
    Punkte: points / seeds.length,
  };
}

if (require.main === module && process.argv[2]) {
  const old = require(require('node:path').resolve(process.argv[2]));
  console.table(arenas.flatMap(([name], i) => [
    { Arena: name, Stand: 'vorher', ...compare(old, i) },
    { Arena: name, Stand: 'nachher', ...compare(current, i) },
  ]));
}
console.log('Acht verschiedene Loch- und Zeitpläne bei 50 Seeds, Reservierungen, Folgen und Überleben geprüft.');

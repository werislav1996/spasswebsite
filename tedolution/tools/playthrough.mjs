// Replay the actual mission director and combat rules through simulated controller inputs.
// No renderer, no intro/outro or player reaction time. No damage or objective overrides.
import { readFileSync } from 'node:fs';
import { createCombat } from '../combat.js';
import { pilot } from './pilot.js';
import { startMission, chapters, names, levels } from '../mission.js';

function option(name, fallback) {
  const idx = process.argv.indexOf('--' + name);
  return idx === -1 ? fallback : process.argv[idx + 1];
}
const chapter = Number(option('chapter', 0)),
  difficulty = Number(option('difficulty', 1));
const file = option('obstacles', ''),
  flat = process.argv.includes('--flat');
const fixture = file
  ? JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
  : flat
    ? null
    : (await import('../world/export-obstacles.mjs')).exportObstacles;
const god = process.argv.includes('--god'),
  seed = Number(option('seed', 117)),
  dt = 1 / 30;
const wave = Number(option('wave', 0));
if (!Number.isInteger(chapter) || chapter < 0 || chapter > 7 || !levels[difficulty])
  throw new Error('Kapitel 1–7, Stufe 0–3');
const rounds = chapter ? [chapter - 1] : chapters.map((_, i) => i);
console.log(
  'Eingabesimulation · ' +
    levels[difficulty] +
    ' · ' +
    (god ? 'unverwundbar' : 'regulärer Schaden') +
    ' · ' +
    (fixture ? 'Kollisionen aus ' + (file || 'buildWorld') : 'ohne Levelgeometrie') +
    ' · kein Rendering, keine Filmsequenzen'
);
let total = 0;
function simulate(i, world) {
  const obstacles = world ? world.obstacles : fixture ? fixture[i] : [];
  if (!Array.isArray(obstacles)) throw new Error('Keine Hindernisse für Kapitel ' + (i + 1));
  const stats = { shots: 0, kills: 0, finishers: 0, parries: 0, evades: 0, incoming: 0, hits: 0, saves: 0 };
  let done = false,
    result = '',
    trace = [],
    last = -1,
    start = 0,
    max = 0,
    decision = null;
  const sim = createCombat({
    obstacles,
    difficulty,
    seed,
    emit: (e) => {
      world?.impact(e);
      if (e.unit.kind === 'ted') {
        if (e.type === 'shot') stats.shots++;
        if (e.type === 'parry') stats.parries++;
        if (e.type === 'finisher') stats.finishers++;
        if (e.type === 'evade') stats.evades++;
        if (e.type === 'hit') stats.incoming += e.damage;
      }
      if (e.target?.kind === 'ted') {
        if (e.type === 'death') stats.kills++;
        if (e.type === 'hit') stats.hits++;
      }
    },
  });
  const p = sim.player;
  if (wave) sim.squad.forEach((a) => sim.space.place(a, a.x, a.z - 42));
  const mission = startMission({
    sim,
    chapter: i,
    difficulty,
    wave,
    obstacles,
    limit: Number(option('limit', 19)),
    dispatch: (type, value) => {
      if (type === 'save') stats.saves++;
      if (['next', 'victory', 'intermission'].includes(type)) {
        done = true;
        result = type;
      }
    },
  });
  const choose = pilot(sim, mission, god);
  const t = performance.now();
  for (let frame = 0; frame < 30 * 600 && !done && !p.dead; frame++) {
    if (last !== mission.index) {
      if (last >= 0) trace.at(-1).seconds = +(sim.time - start).toFixed(2);
      start = sim.time;
      last = mission.index;
      trace.push({ index: last + 1, name: mission.current.title });
    }
    if (frame % 3 === 0 || !decision) decision = choose(Math.floor(frame / 3));
    sim.step(dt, decision);
    mission.step(dt, decision);
    max = Math.max(max, sim.units.filter((u) => u.spec && !u.dead).length);
    if (sim.time - start > 245) break;
  }
  trace.at(-1).seconds = +(sim.time - start).toFixed(2);
  total += sim.time;
  console.log(
    i +
      1 +
      '. ' +
      names[i] +
      ' · ' +
      (result || (p.dead ? 'Niederlage' : 'Zeitlimit')) +
      ' · ' +
      sim.time.toFixed(2) +
      ' s · ' +
      max +
      ' Gegner gleichzeitig · ' +
      Math.round(performance.now() - t) +
      ' ms Rechenzeit'
  );
  console.log(trace.map((x) => x.name + ' ' + x.seconds + ' s').join(' | '));
  console.log(JSON.stringify(stats));
  if (!done) {
    process.exitCode = 1;
    console.error(
      JSON.stringify({
        objective: mission.title,
        remaining: mission.remaining,
        player: [p.x, p.z, p.hp, p.ammo, p.reserve],
        input: decision,
        targets: sim.units.filter((u) => u.spec && !u.dead).map((a) => [a.kind, a.x, a.z, a.hp, a.state]),
      })
    );
  }
}
if (typeof fixture === 'function') fixture((world, i) => simulate(i, world), rounds);
else for (const i of rounds) simulate(i);
console.log('Simulierte Summe inklusive abgebrochener Versuche: ' + total.toFixed(2) + ' s');

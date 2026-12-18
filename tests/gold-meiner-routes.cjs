// Reproduzierbare Lösungssuche ohne Eingriff in Winkel, Zeit oder Kollision.
'use strict';
const assert = require('node:assert/strict');
const GM = require('../gold-meiner/engine.js');

function branch(g) {
  return { ...g, claw: { ...g.claw }, upgrades: { ...g.upgrades }, pending: {}, events: [], objects: g.objects.map(o => ({ ...o })), chain: [] };
}

function arrival(g) {
  const probe = branch(g);
  if (!GM.fire(probe)) return null;
  // Ein Schritt kann weder Greifanimation noch Zustellung überspringen.
  while (['LAUNCH', 'EXTENDING'].includes(probe.claw.state)) GM.step(probe, .05);
  const o = probe.claw.item;
  if (!o || !o.value || ['martin', 'diana', 'lara'].includes(o.kind)) return null;
  return { id: o.id, kind: o.kind, value: o.value, duration: .45 + probe.claw.length / 850 + (probe.claw.length - 27) * o.pull / 410 };
}

function choose(g) {
  const scan = branch(g), options = [];
  // Beginn nach 150 ms Reaktion, dann jede 1/60 s der nächsten Schwingung.
  GM.step(scan, .15);
  const hits = [];
  for (let i = 0; i < Math.ceil(60 * g.period) && scan.time > 0; i++) {
    hits.push(arrival(scan));
    GM.step(scan, 1 / 60);
  }
  // Mitte eines zusammenhängenden Trefferfensters, kein Treffer am letzten Pixel.
  for (let i = 0; i < hits.length;) {
    const hit = hits[i];
    if (!hit) { i++; continue; }
    let end = i + 1;
    while (end < hits.length && hits[end]?.id === hit.id) end++;
    const frames = end - i;
    if (frames >= 3) {
      const mid = Math.floor((end + i - 1) / 2);
      const wait = (9 + mid) / 60;
      options.push({ ...hits[mid], wait, frames, score: hit.value / (wait + hit.duration) * Math.min(1, .68 + frames * .05) });
    }
    i = end;
  }
  return options.sort((a, b) => b.score - a.score)[0];
}

function route(g) {
  const steps = [], start = g.money;
  while (g.status === 'playing' && g.money < g.target) {
    const best = choose(g);
    if (!best) break;
    const { wait, kind, id, frames } = best;
    GM.step(g, wait);
    const angle = g.claw.angle * 180 / Math.PI;
    assert.ok(GM.fire(g));
    while (g.claw.state !== 'PENDULUM') GM.step(g, 1 / 60);
    const events = GM.drain(g);
    assert.ok(events.some(e => e.type === 'deliver' && e.kind === kind));
    assert.ok(!g.objects.some(o => o.id === id));
    steps.push({ wait, angle, kind, frames });
  }
  const result = { mode: g.mode, level: g.level, need: g.target - start, earned: g.money - start,
    elapsed: +g.elapsed.toFixed(2), count: steps.length, window: Math.min(...steps.map(s => s.frames)), steps };
  GM.step(g, 120);
  return { ...result, status: g.status };
}

function check(mode, level, seed = 1) {
  // Selbst wenn die letzte Schicht nur gerade gelang und das ganze Regal zum
  // Höchstpreis gekauft wurde. Keiner der gekauften Vorteile hilft im Test.
  const spend = level === 1 ? 0 : mode === 'hard' ? 835 : 615;
  const budget = Math.max(0, GM.goal(mode, level - 1) - spend);
  const g = GM.create(mode, level, budget, 0, seed);
  return route(g);
}

if (require.main === module) {
  const rows = [], traces = [], modes = process.argv.slice(2).filter(arg => arg !== '--json');
  for (const mode of modes.length ? modes : ['classic', 'hard', 'relaxed', 'endless']) {
    for (let i = 1; i <= (mode === 'endless' ? 40 : 25); i++) {
      const result = check(mode, mode === 'endless' ? i + 40 : i);
      const { steps, ...summary } = result;
      rows.push(summary);
      traces.push(result);
      if (result.status === 'lost') console.log('Zu wenig', mode, i, steps.map(s => s.kind));
    }
  }
  if (process.argv.includes('--json')) console.log(JSON.stringify(traces));
  else console.table(rows);
  assert.ok(rows.every(r => r.window >= 3 && r.elapsed <= (r.mode === 'relaxed' ? 90 : 60)), 'Schussfenster oder Zeitreserve zu klein');
  assert.ok(rows.every(r => r.status === 'won' || r.status === 'complete'), 'Nicht jede Schicht geschafft');
}

module.exports = { choose, route, check };

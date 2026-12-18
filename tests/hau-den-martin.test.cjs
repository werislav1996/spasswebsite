'use strict';
const assert = require('node:assert/strict');
const { Round, pose, arenas, modes, goal } = require('../hau-den-martin/rules.js');
function target(r, kind, i = 0, opts = {}) {
  const a = { i, kind, born: r.time - 0.4, until: r.time + 1, act: 1, hit: null, ...opts };
  r.holes[i] = a;
  return a;
}
for (const [kind, points] of Object.entries({ martin: 100, diana: 200, lara: 150, ted: -400, gold: 1000 })) {
  const r = new Round(0, 0, 42);
  const a = target(r, kind);
  r.strike(a);
  r.strike(a);
  assert.equal(r.score, points);
  assert.equal(r.attempts, 1);
  assert.equal(r.counts[kind === 'gold' ? 'martin' : kind], 1);
  assert.equal(pose(a, 0.4).height, 0);
}
{
  const r = new Round(0, 0, 10);
  for (const opts of [{ born: 0.6 }, { until: 0 }, { trick: true }]) r.strike(target(r, 'lara', 0, opts));
  assert.equal(r.score, 0);
  r.strike(target(r, 'martin'));
  r.power = 4;
  r.strike(null);
  assert.equal(r.combo, 1);
  r.strike(target(r, 'ted'));
  assert.equal(r.combo, 0);
}
for (const power of [0, 1, 2, 3, 4, 5, 6]) {
  const r = new Round(0, 0, power);
  r.grant();
  if (power === 5) assert.equal(r.remaining, 63);
  else assert.equal(r.power, power);
  const a = target(r, 'martin'),
    b = target(r, 'ted', 1),
    c = target(r, 'diana', 2);
  r.strike(a, [a, b, c]);
  assert.equal(b.hit, null);
  assert.equal(r.score, [300, 300, 100, 200, 100, 100, 300][power]);
  assert.equal(r.success, 1);
  r.advance(0.4);
  if (power === 2) assert.ok(Math.abs(r.time - 0.216) < 1e-6);
  r.advance(6);
  assert.equal(r.power, -1);
}
{
  const r = new Round(3, 0, 99);
  r.strike(target(r, 'lara'));
  assert.equal(r.score, -150);
  r.strike(target(r, 'martin'));
  assert.equal(r.score, -50);
  const s = new Round(2, 2, 77);
  for (let i = 0; i < 3; i++) s.strike(target(s, 'ted'));
  assert.equal(s.lives, 0);
  assert.ok(s.over);
  const u = new Round(2, 0, 7);
  u.advance(60);
  assert.ok(u.over && u.lives === 0);
}
for (let m = 0; m < modes.length; m++) {
  const r = new Round(m, 0, 65);
  r.advance(100);
  assert.ok(r.over);
  if (m !== 2) assert.equal(r.remaining, 0);
}
for (let i = 0; i < arenas.length; i++) {
  const r = new Round(0, i, 31);
  r.advance(8.1);
  assert.equal(r.special, arenas[i][5]);
}
// Unterschiedliche Eingaben und Frameraten dürfen Reihenfolge, Start, Pose und Dauer nicht verändern.
function track(arena, dt, hit) {
  const r = new Round(6, arena, 0x2d984fa1);
  const plan = [];
  while (!r.over) {
    r.advance(dt);
    for (const cue of r.cues.splice(0))
      if (cue.type === 'spawn') {
        const { i, kind, born, until, act, trick } = cue.a;
        plan.push([i, kind, born, until, act, trick]);
      }
    if (hit) for (const a of r.holes) if (r.eligible(a) && goal(6, a.kind)) r.strike(a);
  }
  assert.ok(plan.length > 50);
  return plan;
}
for (let i = 0; i < 8; i++) assert.deepEqual(track(i, 1 / 60, true), track(i, 1 / 23, false));
console.log('Punkte, Sperren, sieben Boni, Modi, Arenen und acht identische Zweispieler-Pläne geprüft.');

for(let seed=0;seed<50;seed++) {
  const r = new Round(6,4,seed);
  assert.equal(r.desk(seed%9,3.2),'warning');
  assert.equal(r.desk(seed%9,4.1),'closed');
  assert.equal(r.desk(seed%9,6.6),'');
  while(!r.over) {
    r.advance(1/30);
    for(const {type,a} of r.cues.splice(0)) if(type==='spawn') {
      for(let t=a.born;t<a.until;t+=1/60) assert.notEqual(r.desk(a.i,t),'closed');
    }
  }
}
const { laneWindow } = require('../hau-den-martin/rules.js');
assert.notDeepEqual(laneWindow(4,.3),laneWindow(4,.7));

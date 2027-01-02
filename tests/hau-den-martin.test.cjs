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

// Echte Stage-Methoden ohne DOM. Die Zeichentransformation misst der Browsertest.
const fs = require('node:fs');
const vm = require('node:vm');
const Stage = vm.runInNewContext(fs.readFileSync(require.resolve('../hau-den-martin/stage.js'), 'utf8') +
  '\n;Stage', { Arcade: require('../hau-den-martin/rules.js'), Ink: { ellipse() {} } });
{
  const stage = Object.assign(Object.create(Stage.prototype), {
    h: 470, actors: [], images: {}, fx: [], swings: [],
    canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 470 }) },
  });
  const c = new Proxy({}, { get: (obj, key) => obj[key] ?? (() => {}) });
  const r = new Round(0, 0, 42);
  r.next = 2;
  for (let i = 0; i < 9; i++) {
    const a = target(r, 'martin', i, { id: i + 1 });
    stage.actors.push({ ...stage.location(i, 0, 0), a, p: pose(a, r.time) });
  }
  const [left, middle] = stage.actors;
  assert.deepEqual(stage.nearby(left.a, 1).map((a) => a.i), [0, 3, 1, 6, 4]);
  const first = r.strike(left.a, [], { method: 'mouse', side: -0.75 });
  stage.swing(left.x, 100, 0, first);
  for (let i = 1; i <= 3; i++) {
    stage.move({ clientX: middle.x, clientY: 100, pointerType: 'mouse' }, i / 60);
    stage.hammer(c, i / 60, 1 / 60, false, r.power);
    assert.equal(stage.cursor.x, left.x);
    assert.equal(stage.aim.x, middle.x);
  }
  r.advance(0.05);
  stage.swing(middle.x, 100, 0.05, r.strike(middle.a));
  assert.equal(r.strike(middle.a), undefined);
  assert.deepEqual(stage.swings.map((s) => [s.id, s.x, s.now]), [[1, 255, 0], [2, 500, 0.05]]);
  assert.equal(left.a.side, -0.75);
  assert.equal(r.score, 200);
  assert.equal(r.attempts, 2);
  assert.equal(r.cues.filter((e) => e.type === 'hit').length, 2);
  stage.hammer(c, 0.06, 0.01, false, r.power);
  stage.hammer(c, 0.32, 0.26, false, r.power);
  assert.equal(stage.swings.length, 0);
}
for (const mode of [0, 5]) {
  const r = new Round(mode, 0, 1);
  r.charge = r.threshold - 1;
  const normal = r.strike(target(r, 'martin'), [target(r, 'diana', 1)]);
  assert.equal(normal.power, -1);
  assert.equal(normal.hits.length, 1);
  assert.equal(r.power, 1);
  const shield = target(r, 'lara', 2, { trick: true });
  const extra = target(r, 'diana', 3);
  const giant = r.strike(r.holes[1], [shield, target(r, 'ted', 4), extra, extra, r.holes[0]]);
  assert.equal(giant.power, 1);
  assert.deepEqual(giant.hits.map(({ a }) => a.i), [1, 3]);
  assert.equal(r.score, 500);
  assert.equal(shield.hit, null);
  assert.equal(r.holes[4].hit, null);
}
{
  const r = new Round(5, 0, 3);
  r.charge = 2;
  r.power = 0;
  const hit = r.strike(target(r, 'martin'), [target(r, 'diana', 2)]);
  assert.equal(hit.power, 0);
  assert.equal(r.power, 3);
  assert.equal(r.score, 300);
  r.strike(target(r, 'martin', 3));
  assert.equal(r.score, 500);
}
{
  const r = new Round(0, 0, 2);
  const lara = target(r, 'lara', 0, { trick: true });
  assert.equal(r.strike(lara, [], { side: 1 }).result, 'shield');
  assert.equal(pose(lara, r.time).block, 0);
  assert.equal(lara.hit, null);
  assert.equal(r.strike(target(r, 'lara', 1, { born: 0.3 })).result, 'early');
  assert.equal(r.strike(null).result, 'empty');
  assert.equal(r.strike(null, [], { miss: 'rim' }).result, 'rim');
  const falling = target(r, 'martin', 2, { until: 0.056 });
  const height = pose(falling, r.time).height;
  assert.ok(height > 0.4 && height < 0.6);
  r.remaining = 1 / 120;
  r.strike(falling);
  assert.equal(pose(falling, r.time + 0.04).height, height);
  r.advance(1 / 120);
  r.strike(target(r, 'martin', 3));
  assert.ok(r.over);
  assert.equal(r.score, 100);
  assert.equal(r.cues.filter((e) => e.type === 'hit').length, 1);
}
for (const seed of [2, 5]) {
  const round = new Round(6, 0, seed);
  round.grant();
  assert.equal(round.power, 6);
  assert.equal(round.remaining, 45);
}
require('./hau-den-martin.rhythms.cjs');

{
  const r = new Round(0,0,12);
  const a = target(r,'lara',0,{appeared:1.1});
  const b = target(r,'martin',1,{appeared:1.1});
  r.elapsed=1.5;
  r.power=0;
  r.strike(a,[b]);
  assert.equal(r.reaction.lara.count,1);
  assert.equal(Math.round(r.reaction.lara.sum*1000),400);
  assert.equal(r.reaction.martin,undefined);
}

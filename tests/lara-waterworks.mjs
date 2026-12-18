// Concentrated save and collision checks. The uninterrupted chapter route is in lara-route.mjs.
import assert from 'node:assert/strict';
import { harness, driver, play } from './lara-route.mjs';
import { start, enter, blocked, available, recover } from '../lara-die-verlorene-dose/simulation.js';
import { target } from '../lara-die-verlorene-dose/puzzles.js';

function load(s) {
  const g = harness();
  enter(g, JSON.parse(JSON.stringify(s)));
  return g;
}
function checkGates(g, west, east) {
  const gates = g.level.gates.filter(b => b.channel);
  assert.equal(gates.length, 4);
  for (const b of gates)
    assert.equal(blocked(g.level, b.x, b.z, 0), !(b.k === 0 ? west : east), JSON.stringify(b));
}
function reload(g) {
  const copy = load(g.s);
  assert.deepEqual(copy.level.pools.map(p => p.y), g.level.pools.map(p => p.y));
  assert.deepEqual(copy.s.locks, g.s.locks);
  assert.deepEqual(copy.s.found, g.s.found);
  assert.equal(copy.s.p.air, g.s.p.air);
  assert.equal(copy.s.p.dive, g.s.p.dive);
  return copy;
}
const initial = load(start(4));
checkGates(initial, false, false);
assert.equal(available(initial, initial.level.items.find(o => o.kind === 'pump')), false);
const d = driver(initial);
d.go(0, 10, { crouch: true });
d.go(5, 10, { crouch: true });
d.go(5, 12, { crouch: true });
d.run(70, { crouch: true });
d.hit('flood', { crouch: true });
d.run(175, { crouch: true });
assert(initial.s.p.dive);
assert(Math.abs(initial.s.locks[0].water - 178 * .35 / 90) < 1e-7, 'One actuator, two pools');
const rising = reload(initial);
checkGates(rising, false, false);
driver(rising).run(179);
checkGates(rising, true, false);
assert.match(target(rising), /Westüberlauf/);
assert.equal(available(rising, rising.level.items.find(o=>o.kind==='exit')), false);

const chapter = load(start(4));
const result = play(chapter);
assert.equal(result.areas, 8);
assert.equal(result.finds, 5);
assert.equal(result.solved, 3);
assert(chapter.s.cache && chapter.s.bonus && chapter.s.locks[1].cog);
checkGates(chapter, false, true);
assert.equal(chapter.s.refill, undefined); // A slot with no manual pump setting.
const legacy = reload(chapter);
legacy.s.locks[0].water = 1; // Previous version left the entry basin full after draining the far end.
const resumed = load(legacy.s);
driver(resumed).run(310);
assert.equal(resumed.s.locks[0].water,0);
checkGates(resumed,false,true);
recover(resumed);
assert(resumed.s.locks.every(a => a.done) && resumed.s.cache && resumed.s.found.length === 5);

// At each pump, reverse during a transition, save and finish both changes.
for (const pump of chapter.level.items.filter(o => o.kind === 'pump')) {
  let g = reload(chapter);
  Object.assign(g.s.p, {x:pump.x, z:pump.z});
  for (const [frames,west,east] of [[92,false,false],[310,false,true],[310,true,false],[310,false,true]]) {
    const input = driver(g);
    input.hit('pump');
    input.run(frames);
    g = reload(g);
    checkGates(g, west, east);
    assert(g.s.locks.every(a => a.done) && g.s.cache && g.s.found.length === 5);
    assert(available(g, g.level.items.find(o=>o.kind==='exit')));
  }
}
// Both water levels still allow diving in the coral cave. Resume, swim back under the arch and surface.
for (const refill of [false,true]) {
  const g = reload(chapter);
  g.s.refill = refill;
  driver(g).run(330);
  Object.assign(g.s.p, {x:-26.1,z:17.15,y:-3.1});
  driver(g).run(110,{crouch:true});
  assert(g.s.p.dive && g.s.p.air<100);
  const saved = reload(g), r = driver(saved);
  r.go(-21.3,17.15,{crouch:true});
  r.run(116,{rise:true});
  assert(!saved.s.p.dive && saved.s.p.air>g.s.p.air);
  r.run(1,{jump:1,x:1});
  r.run(40,{x:1});
  r.go(-18,17.15);
  assert(saved.s.p.ground && saved.s.p.y===0);
  checkGates(saved,refill,!refill);
}
console.log('Chapter 4 – flood and drain, 3 reversible pumps, 4 gates, underwater saves, legacy slot, all finds and exits OK');

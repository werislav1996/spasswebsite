// Run with node --test tests/angry-ted.test.cjs. No third-party packages needed.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');

// Exercise the same embedded Matter build and rules as the standalone page.
const html = readFileSync(join(__dirname, '..', 'angry-ted.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const browser = {};
for (const anchor of ['matter-js 0.20.0 by', 'ANGRY_TED_PHYSICS']) {
  const js = scripts.find(s => s.includes(anchor));
  assert.ok(js, anchor);
  new Function('window', 'module', 'exports', js).call(browser, browser);
}
const model = browser.AngryTedModel;
const routes = require('./angry-ted.routes.json');
const populations = [2,2,3,3, 3,3,4,4, 4,4,4,5, 5,5,5,6, 6,6,6,7, 7,7,8,9];
const choice = [8,15,19,20,21,22,23,24];
const miss = [75,20,0];
const meta = body => body.plugin.game;

function make(id) {
  const match = model.create(parseInt(id, 10) - 1);
  if (String(id).endsWith('b')) assert.ok(match.setRoute(1));
  return match;
}

// Recorded inputs are [angle in degrees, power in %, first x for tapping].
// A zero in the third field leaves Ted alone, including Boom's automatic fuse.
function fire(match, [angle, power, trigger]) {
  const s = match.s;
  assert.ok(match.launch(angle * Math.PI / 180, power / 100));
  assert.equal(match.setRoute(1 - s.route), false);
  const start = s.time;
  let lastFall = 0;
  for (let i = 0; i < 1200 && ['flying', 'settling'].includes(s.phase); i++) {
    if (trigger && s.abilityAvailable && s.projectile?.position.x >= trigger) {
      assert.ok(match.activateAbility());
      assert.equal(match.activateAbility(), false);
    }
    const before = s.targetsDown;
    match.step(1 / 60);
    if (s.targetsDown > before) lastFall = s.time - start;
    assert.equal(s.open, s.level === 23 && s.targetsDown === s.targetsTotal);
  }
  assert.ok(s.bodies.every(b => Number.isFinite(b.position.x + b.position.y + b.angle)));
  assert.ok(['ready', 'won', 'lost'].includes(s.phase));
  return lastFall;
}

function play(id, shots, stars, verify) {
  const match = make(id);
  const { s, events } = match;
  const queue = [...s.shotTypes];
  const lastFalls = [];
  try {
    for (const shot of shots) {
      assert.equal(s.currentTedType, queue[s.shotsUsed]);
      lastFalls.push(fire(match, shot));
      assert.deepEqual(s.shotTypes, queue);
      assert.equal(s.shotsLeft, 3 - s.shotsUsed);
      if (shot === miss) assert.equal(s.targetsDown, 0);
      if (s.phase === 'ready') assert.equal(match.setRoute(1 - s.route), false);
    }
    assert.equal(s.phase, stars >= 3 ? 'won' : 'lost', String(id));
    assert.equal(s.stars, stars, String(id));
    const down = events.filter(e => e.type === 'laraDown');
    assert.equal(new Set(down.map(e => e.targetId)).size, s.targetsDown);
    assert.deepEqual(down.map(e => e.remaining), Array.from({length:s.targetsDown}, (_,i) => s.targetsTotal-i-1));
    assert.equal(events.filter(e => e.type === 'feed').length, s.open ? 1 : 0);
    if (s.open) assert.ok(events.findIndex(e => e.type === 'feed') > events.lastIndexOf(down.at(-1)));
    if (stars >= 3) assert.equal(s.targetsDown, s.targetsTotal);
    assert.equal(events.filter(e => e.type === 'win' || e.type === 'lose').length, 1);
    verify?.(s, events, lastFalls);
  } finally {
    match.dispose();
  }
}

test('six rooms, 118 Laras on real supports, stable starts and all 32 loadouts covered', () => {
  assert.equal(model.ROOMS.length, 6);
  assert.equal(model.LEVELS.length, populations.length);
  assert.equal(Object.keys(routes).length, 32);
  assert.equal(populations.reduce((a,b) => a+b), 118);
  for (const [i, stage] of model.LEVELS.entries()) {
    const n = i+1, match = make(n), s = match.s;
    assert.ok(routes[n]);
    assert.equal(!!stage.alternative, choice.includes(n));
    assert.equal(!!routes[n+'b'], !!stage.alternative);
    assert.equal(s.par, n <= 6 || n === 9 ? 1 : 2);
    assert.equal(s.room, model.ROOMS[Math.floor(i/4)]);
    assert.equal(s.targetsTotal, populations[i]);
    assert.ok(s.bodies.every(b => !meta(b).hanging));
    const parts = s.bodies.filter(b => !b.isStatic && ['wood','box','glass'].includes(meta(b).kind));
    assert.ok(parts.length >= (n === 24 ? 21 : n >= 15 ? 12 : 6), stage.name);
    const initial = s.bodies.map(b => ({ ...b.position }));
    for (let k=0; k<120; k++) match.step(.1);
    s.bodies.forEach(({position:p}, j) => {
      assert.ok(Math.hypot(initial[j].x-p.x, initial[j].y-p.y) < 3, stage.name);
    });
    assert.equal(s.phase,'ready');
    assert.equal(s.score,0);
    assert.equal(match.events.length,0);
    match.dispose();
  }
});

for (const [id, route] of Object.entries(routes)) {
  test('castle ' + id + ' clears at par, recovers a miss and loses after three misses', () => {
    play(id, route.win, 5);
    play(id, [miss, ...route.recover], 4);
    play(id, [miss, miss, miss], 1);
    if (route.other) play(id, route.other, 5);
  });
}

test('optional shortcuts, on-contact fuse, direct hits, and the last reserve', () => {
  play(5, routes[5].win, 5, (_, events) => assert.equal(events.filter(e => e.type==='explosion').length,1));
  for (const key of ['win','other']) {
    play(7, routes[7][key], 5, (_, events) => {
      assert.equal(events.some(e => e.type==='latch' && e.kind==='handle'), key==='win');
    });
  }
  play(14, routes[14].other, 5, (_, events) => {
    assert.equal(events.filter(e => e.type==='land').length,1);
    assert.equal(events.filter(e => e.type==='slam').length,1);
  });
  play(18, routes[18].win, 5, s => {
    assert.ok(s.links.every(pin => s.bodies.includes(pin.bodyA) && s.bodies.includes(pin.bodyB)));
  });
  play(1, [miss, miss, ...routes[1].win], 3);
  play(20, routes[20].win, 5, (_, __, delays) => assert.ok(delays[1] > 5));
});

test('pilot openings tolerate small errors in angle and strength', () => {
  for (const id of ['8','8b','16','24','24b']) {
    const [a,p,x] = routes[id].win[0];
    let openings = 0;
    for (const da of [-2,0,2]) for (const dp of [-3,0,3]) {
      const match = make(id);
      fire(match,[a+da,p+dp,x]);
      if (match.s.targetsDown || match.events.some(e => e.type==='break')) openings++;
      match.dispose();
    }
    assert.ok(openings >= 6, id + ' had only ' + openings + ' effective openings');
  }
});

test('432 first shots measure difficulty across rooms and check the former shortcut', t => {
  const shortcut = [], perfect = Array(6).fill(0);
  for (let n=1; n<=24; n++) {
    for (const angle of [15,25,35,45,55,65]) for (const power of [70,85,100]) {
      const match = make(n);
      try {
        const points = match.trajectory(angle * Math.PI / 180, power/100);
        assert.deepEqual(points[0],match.s.sling);
        fire(match,[angle,power,650]);
        if (match.s.stars===5) {
          perfect[Math.floor((n-1)/4)]++;
          if (angle===35 && power===85) shortcut.push(n);
        }
      } finally {
        match.dispose();
      }
    }
  }
  t.diagnostic('Perfect openings by room: ' + perfect + '. Standard shot: ' + shortcut);
  assert.ok(perfect[5] < perfect[0]);
  assert.ok(!shortcut.includes(24));
  assert.ok(shortcut.length < 12);
});

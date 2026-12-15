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

// [angle in degrees, power in %, first x at which to activate]. Each row is
// one room. Shots use the public inputs, never direct changes to the bodies.
const normal = [
  [[35,85,620]], [[35,85,600]], [[35,85,630]], [[35,85,500]],
  [[30,85,740]], [[40,85,800]], [[30,75,500]], [[60,70,680]],
  [[35,85,480]], [[35,95,840]], [[30,85,560]], [[35,85,485],[35,85,866]],
  [[45,85,862]], [[35,85,731]], [[20,85,595]], [[35,85,470],[50,100,884]],
  [[25,85,585]], [[35,85,510]], [[35,85,740]], [[55,95,900]],
  [[20,85,580]], [[20,85,774]], [[35,85,537]], [[35,85,455],[40,95,884]]
];
const alternate = {
  8:[[30,85,745]], 15:[[40,95,875]], 19:[[35,85,540]], 20:[[35,85,495]],
  21:[[40,85,580]], 22:[[50,85,774]], 23:[[15,85,537]], 24:[[35,85,510],[35,85,838]]
};
const miss = [10,20,0];

function play(number, route, shots, stars, verify) {
  const match = model.create(number - 1);
  const s = match.s;
  try {
    if (route) assert.ok(match.setRoute(route));
    for (const [angle, power, trigger] of shots) {
      assert.ok(match.launch(angle * Math.PI / 180, power / 100));
      assert.equal(match.setRoute(1 - route), false);
      for (let i = 0; i < 1000 && ['flying', 'settling'].includes(s.phase); i++) {
        if (trigger && s.abilityAvailable && s.projectile?.position.x >= trigger) {
          assert.ok(match.activateAbility());
          assert.equal(match.activateAbility(), false);
        }
        match.step(1 / 60);
      }
      assert.ok(s.bodies.every(b => Number.isFinite(b.position.x + b.position.y + b.angle)));
    }
    assert.equal(s.phase, stars >= 3 ? 'won' : 'lost');
    assert.equal(s.stars, stars);
    if (verify) verify(s, match.events);
    if (stars >= 3) {
      assert.equal(s.targetsDown, s.targetsTotal);
      if (s.requiresRelease) assert.ok(s.released);
      if (number === 24) assert.ok(s.open && (route ? s.sideOpen : s.topOpen));
    }
  } finally {
    match.dispose();
  }
}

test('six rooms of four levels, each stable before the first shot', () => {
  assert.equal(model.ROOMS.length, 6);
  assert.equal(model.LEVELS.length, 24);
  model.LEVELS.forEach((stage, i) => {
    const match = model.create(i);
    assert.equal(!!stage.alternative, !!alternate[i + 1]);
    assert.equal(match.s.room, model.ROOMS[Math.floor(i / 4)]);
    const initial = match.s.bodies.map(b => ({ ...b.position }));
    for (let k = 0; k < 120; k++) match.step(.1);
    match.s.bodies.forEach(({ position: p }, j) => {
      assert.ok(Math.hypot(initial[j].x - p.x, initial[j].y - p.y) < 3, stage.name);
    });
    assert.equal(match.s.score, 0);
    assert.equal(match.s.phase, 'ready');
    match.dispose();
  });
});
for (const [i, shots] of normal.entries()) {
  const n = i + 1;
  test('five stars in level ' + n, () => play(n, 0, shots, 5));
  if (alternate[n]) test('second route in level ' + n, () => play(n, 1, alternate[n], 5));
}
test('first missed shot is recoverable in the combination levels', () => {
  for (const n of [12, 16, 24]) play(n, 0, [miss, ...normal[n - 1]], 4);
  play(24, 1, [miss, ...alternate[24]], 4);
});
test('automatic opening of the first tin, and loss after three misses', () => {
  play(5, 0, [[35,78,0]], 5);
  play(24, 0, [miss, miss, miss], 1);
});

test('drawer: ordinary hits around the default aim drop the shelf, even without a boost', () => {
  for (const angle of [32,35,38]) for (const power of [75,78,81]) {
    play(7, 0, [[angle,power,0]], 5, (s, events) => {
      assert.ok(events.some(e => e.type === 'latch' && e.kind === 'handle'));
      assert.ok(s.released);
      assert.ok(s.bodies.find(b => b.plugin.game.kind === 'tray').position.y > 520);
    });
  }
  play(7, 0, [[35,100,705]], 5, (s, events) => {
    assert.ok(events.some(e => e.type === 'latch' && e.kind === 'bell'));
    assert.ok(s.bodies.some(b => b.plugin.game.kind === 'handle'));
  });
});

test('a direct clear counts even with intact supports outside the feeder', () => {
  for (const [level, shot] of [[6,[35,95,0]], [12,[35,100,810]], [16,[25,95,470]], [18,[35,78,0]], [23,[45,100,540]]]) {
    play(level, 0, [shot], 5, s => assert.ok(!s.released));
  }
});

test('the final attempt is still playable after two misses', () => {
  for (const [level, shot] of [[6,[40,85,836]], [7,[35,78,0]], [9,[35,85,480]], [10,[35,95,791]]]) {
    play(level, 0, [miss, miss, shot], 3);
  }
  play(24, 0, [miss, miss, normal[23][1]], 4, s => assert.ok(s.lastChance));
  play(24, 1, [miss, miss, alternate[24][1]], 4, s => assert.ok(s.lastChance));
});

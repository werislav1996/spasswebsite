// node --test tests/talking-ted-ball.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
require('../talking-ted/motion.js');
require('../talking-ted/ball.js');

function setup(half = 850, seed = 96) {
  const events = [];
  const audio = {};
  for (const name of ['fx', 'loop', 'say']) audio[name] = (...args) => events.push([name, ...args]);
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const b = new TedBall(audio, random);
  const layout = width => b.layout({ half: width, top: 730, bottom: 845, chair: 280, sofa: -650 });
  layout(half);
  return { b, events, layout };
}

function advance(b, seconds, fps = 60) {
  for (let i = 0; i < Math.round(seconds * fps); i++) b.update(1 / fps);
}

test('Ruhender Ball, Trefferfläche, Antippen, Mitnehmen und Hochwerfen', () => {
  const { b } = setup(270);
  const x = b.x, y = b.y;
  advance(b, 2);
  assert.equal(b.x, x);
  assert.equal(b.y, y);
  assert.equal(b.down(0, 100), false);
  assert.equal(b.active, false);
  assert.ok(b.down(x, y));
  b.up(x, y);
  assert.ok(b.vx < 0 && b.vz > 0);
  b.down(b.x, b.y);
  b.move(28, 500);
  assert.equal(b.x, 28);
  assert.equal(b.y, 500);
  b.up(-100, 450);
  assert.ok(b.vx < -100 && b.vz > 0);
  b.update(1 / 60);
  assert.ok(b.y < 450 && b.x < -100);
  b.down(b.x, b.y);
  b.move(-1200, 240);
  assert.ok(b.x > -270);
  b.cancel();
  assert.equal(b.drag, null);
  assert.equal(b.vx, 0);
  advance(b, .9);
  assert.ok(b.z < 120);
});

test('Materialwechsel ändert Rücksprunghöhe und Ton, Rollen endet mit stop()', () => {
  const { b, events } = setup();
  const heights = [];
  for (const name of ['Wollknäuel', 'Schellenball', 'Gummiball']) {
    b.start();
    assert.equal(b.material, name);
    b.vx = b.vy = b.vz = 0;
    b.z = 160;
    advance(b, .44);
    heights.push(b.z);
  }
  assert.ok(heights[0] < heights[1] && heights[1] < heights[2]);
  for (const sound of ['thud', 'click', 'bounce']) {
    assert.ok(events.some(e => e[0] === 'fx' && e[1] === sound));
  }
  b.start();
  b.vz = b.z = 0;
  b.update(1 / 30);
  assert.ok(b.rolling);
  b.stop();
  assert.equal(b.cat, null);
  assert.equal(b.active, false);
  assert.deepEqual(events.at(-1), ['loop', 'roll', false]);
});

test('Sesselbein, Wand und Kissen lenken einen Wurf zurück', () => {
  const { b, events } = setup(850);
  b.start();
  b.z = b.vz = 0;
  b.x = b.limit - 1;
  b.vx = 1300;
  b.update(.03);
  assert.ok(b.vx < 0);
  b.x = b.leg + 60;
  b.floor = b.top + 3;
  b.vx = -1300;
  b.vy = 0;
  b.update(.02);
  assert.ok(b.vx > 0);
  b.x = b.pillow.x;
  b.vx = 0;
  b.floor = b.pillow.y + 50;
  b.vy = -410;
  b.cool = 0;
  b.update(.06);
  assert.ok(b.bump > 0 && b.vy > 0 && b.vz > 0);
  assert.ok(events.some(e => e[1] === 'spring'));
});

test('Unter die Möbel und ins Kartontor rollen, suchen und wieder freigeben', () => {
  for (const place of ['sofa', 'chair', 'goal']) {
    const { b, events } = setup(1000);
    b.start();
    b.x = { sofa: -595, chair: 0, goal: b.box.x }[place];
    b.floor = b.top + 23;
    b.vx = b.vz = b.z = 0;
    b.vy = -370;
    b.update(.1);
    assert.equal(b.hidden, place);
    assert.ok(b.hit(b.x, b.y));
    if (place === 'goal') assert.ok(b.goal > 0);
    if (place === 'sofa') assert.ok(events.some(e => e[0] === 'say' && e[2] === 'ball_03'));
    advance(b, 1.7);
    assert.equal(b.mode, 'search');
    advance(b, 1.4);
    assert.ok(b.kicks > 0);
    assert.notEqual(b.hidden, place);
  }
});

test('Jagd läuft bis zum Ausruhen, alle Posen und Ballbahnen bleiben im Raum', () => {
  for (const fps of [20, 30, 60, 120]) {
    for (const half of [270, 290, 390, 620, 850, 1100]) {
      const { b } = setup(half);
      b.start();
      const seen = new Set();
      for (let i = 0; i < fps * 27 && b.active; i++) {
        b.update(1 / fps);
        seen.add(b.mode);
        assert.ok(Math.abs(b.x) <= b.limit && b.floor <= b.bottom && b.z >= 0);
        assert.ok(Number.isFinite(b.y));
        if (!b.cat) continue;
        const c = b.cat;
        assert.ok(Math.abs(c.x) <= b.half && c.y <= b.bottom);
        for (const k of ['paw', 'run', 'wiggle', 'crouch', 'rest', 'scale']) {
          assert.ok(c[k] >= 0 && c[k] <= 1, k);
        }
      }
      for (const pose of ['watch', 'leap', 'stalk', 'chase', 'hold', 'rest', 'return']) {
        assert.ok(seen.has(pose), pose);
      }
      assert.equal(b.active, false);
      assert.equal(b.cat, null);
    }
  }
});

test('Ausrichtungswechsel während Sprung, Ziehen und raschem Neustart', () => {
  const { b, layout } = setup(1100);
  b.start();
  advance(b, .95);
  assert.equal(b.mode, 'leap');
  layout(270);
  advance(b, .36);
  assert.ok(Math.abs(b.cat.x) < 270);
  b.down(b.x, b.y);
  b.move(-190, 440);
  layout(900);
  assert.equal(b.drag, null);
  for (let i = 0; i < 30; i++) {
    b.start();
    advance(b, .05);
    b.down(b.x, b.y);
    b.up((i % 2 ? 1 : -1) * 1150, 375);
    advance(b, .11);
  }
  assert.ok(b.active && Math.abs(b.x) < 900);
  advance(b, 28);
  assert.equal(b.active, false);
});

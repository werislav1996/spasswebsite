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

test('Griffversatz, Mindestdauer, Temposchranke und Stillhalten vor dem Loslassen', () => {
  function flick(pause, dx = 50, duration = 100) {
    const { b } = setup();
    const x = b.x + 14, y = b.y - 12;
    b.down(x, y, 0);
    b.move(x - dx, y - 110, duration);
    assert.equal(b.x, x - dx - 14);
    assert.equal(b.y, y - 110 + 12);
    b.move(x - dx, y - 110, duration + pause / 2);
    b.up(x - dx, y - 110, duration + pause);
    return b;
  }
  const full = flick(0);
  for (const [pause, fraction] of [[50, 1], [72.5, .5], [95, 0], [500, 0]]) {
    const b = flick(pause);
    for (const key of ['vx', 'vy', 'vz']) assert.equal(b[key], fraction ? full[key] * fraction : 0);
    if (!fraction) {
      const z = b.z;
      b.update(.05);
      assert.ok(b.z < z && b.vz < 0);
    }
  }
  const { b } = setup();
  const { x, y } = b;
  b.down(x, y, 0);
  b.up(x - 8, y, 200);
  assert.ok(b.vz > 0); // Tipp
  b.down(b.x, b.y, 300);
  b.up(b.x - 9, b.y, 304);
  assert.equal(b.vx, -9 * (940 / 18));
  const fast = flick(0, 600, 10);
  assert.ok(Math.abs(Math.hypot(fast.vx, fast.vz / .39) - 1810) < 1e-9);
});

test('Ein langes Wegstück wird an der Fenstergrenze geteilt, auch vor einer Umkehr', () => {
  const { b } = setup();
  const { x, y } = b;
  b.down(x, y, 0);
  b.up(x - 50, y, 250);
  assert.equal(b.vx, -188); // 20 Einheiten in den letzten 100 ms
  b.down(b.x, b.y, 300);
  b.move(x - 90, y, 340);
  b.move(x - 150, y, 440);
  b.up(x - 95, y, 500);
  assert.ok(Math.abs(b.vx - 31 * 9.4) < 1e-9); // Bei 400 ms lag der Griff bei x - 126.
});

test('Gleiche oder rückläufige Zeitstempel, Zwischenhalt und Abbruch erzeugen keinen Zusatzimpuls', () => {
  const { b } = setup();
  const { x, y } = b;
  b.down(x, y, 10);
  b.move(x - 60, y, 10);
  b.up(x - 140, y, 9);
  assert.equal(b.power, 0);
  b.down(b.x, b.y, 20);
  b.move(x - 170, y, 80);
  b.move(x - 160, y, 79);
  b.move(x - 160, y, 250);
  b.up(x - 200, y, 300);
  assert.equal(b.vx, -376); // Die letzten 100 ms enthalten 50 ms Stillstand.
  for (const cancel of ['cancel', 'start', 'stop']) {
    b.down(b.x, b.y, 500);
    b.move(x - 240, y - 40, 600);
    b[cancel]();
    const velocity = [b.vx, b.vy, b.vz];
    b.up(x, y, 620);
    assert.equal(b.drag, null);
    assert.deepEqual([b.vx, b.vy, b.vz], velocity);
  }
});

const rates = [30, 60, 120, 240, 45, 75, 90, 144, 165];
function swipe(hz, fps, path, kind = 0) {
  const { b } = setup();
  const half = 390 * 500 / 844;
  b.layout({ half, top: 730, bottom: 843, chair: half * .8, sofa: -half * .805, seatY: 565 });
  for (let i = 0; i <= kind; i++) b.start();
  b.stop();
  const { x, y } = b;
  b.down(x, y, 0);
  let frame = 0;
  function renderUntil(t) {
    while ((frame + 1) * 1000 / fps <= t) {
      b.update(1 / fps);
      frame++;
    }
  }
  for (let i = 1; i <= Math.ceil(hz / 5); i++) {
    const t = Math.min(200, i * 1000 / hz);
    renderUntil(t);
    const [dx, dy] = path(t / 200);
    b.move(x - dx, y - dy, t);
  }
  renderUntil(250);
  b.update(.25 - frame / fps);
  const [dx, dy] = path(1);
  b.up(x - dx, y - dy, 250);
  const { vx, vy, vz } = b;
  const speed = Math.hypot(vx, vy, vz);
  const elevation = Math.atan2(vz, Math.hypot(vx, vy)) * 180 / Math.PI;
  const bearing = Math.atan2(-vy, -vx) * 180 / Math.PI;
  let apex = b.z;
  for (let i = 0; i < 1.5 * fps && !b.hidden; i++) {
    b.update(Math.min(1 / fps, 1.5 - i / fps));
    apex = Math.max(apex, b.z);
  }
  return { speed, elevation, bearing, apex, end: b.hidden || 'frei', b };
}

function spread(rows, key) {
  const values = rows.map(row => row[key]);
  return Math.max(...values) - Math.min(...values);
}

test('272 Wischbahnen bleiben bei neun Eingaberaten einschliesslich des verkürzten letzten Schritts gleich', t => {
  let goals = 0, deviation = 0, angle = 0;
  for (const dx of [70,80,90,100,110,120,130,140,150,160,170,180,200,210,240,260]) {
    for (const dy of [15,25,30,35,40,45,50,55,60,65,70,75,80,90,100,120,140]) {
      // 30, 60 und 120 Bilder/s allein würden eine variable Schrittlänge verdecken.
      const rows = rates.flatMap(hz => rates.map(fps => swipe(hz, fps, f => [dx * f ** 3, dy * f ** 3])));
      const end = rows[0].end;
      assert.ok(rows.every(row => row.end === end), `${dx}/${dy}: ${rows.map(row => row.end)}`);
      if (end === 'goal') goals++;
      deviation = Math.max(deviation, spread(rows, 'speed') / Math.min(...rows.map(r => r.speed)));
      angle = Math.max(angle, spread(rows, 'elevation'), spread(rows, 'bearing'));
      if ((dx === 90 && dy === 35) || (dx === 140 && dy === 120)) {
        assert.equal(end, dx === 90 ? 'goal' : 'chair');
        const range = fn => {
          const values = rows.map(fn);
          return [Math.min(...values), Math.max(...values)].map(v => v.toFixed(4)).join('–');
        };
        const depth = range(({ b }) => (end === 'goal' ? b.box.y + 6 : b.top) - b.floor);
        const side = range(({ b }) => end === 'goal' ? b.box.w * .63 - Math.abs(b.x - b.box.x)
          : b.leg - 25 - Math.abs(b.x));
        t.diagnostic(`${dx}/${dy} → ${end}, Tempo ${range(r => r.speed)}, Höhe ${range(r => r.elevation)}°, ` +
          `hinter der Öffnung ${depth}, seitlicher Spielraum ${side}`);
      }
    }
  }
  t.diagnostic(`${goals} Kartontreffer, grösste Streuung ${(100 * deviation).toFixed(4)} %, ${angle.toFixed(5)}°`);
  assert.equal(goals, 11);
  assert.ok(deviation <= .01 && angle <= 1);
});

test('Langsam, schnell und im Bogen mit jedem Material bei unabhängigen Eingabe- und Bildraten', () => {
  const paths = [f => [34 * f, 12 * f], f => [270 * f ** 3, 140 * f ** 3], f => [120 * f, 58 * f ** 2]];
  for (let kind = 0; kind < 3; kind++) {
    for (const path of paths) {
      const rows = rates.flatMap(hz => rates.map(fps => swipe(hz, fps, path, kind)));
      assert.ok(rows.every(r => r.b.kind === kind && r.end === rows[0].end));
      assert.ok(spread(rows, 'speed') <= .01 * Math.min(...rows.map(r => r.speed)));
      assert.ok(spread(rows, 'elevation') <= 1 && spread(rows, 'bearing') <= 1);
      assert.ok(spread(rows, 'apex') < 1);
    }
  }
});

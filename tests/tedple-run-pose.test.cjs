// Real shared Three.js mesh, no renderer, image decoder or browser needed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const Run = require('../tedple-run/model.js');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const context = { window: {}, AbortController };
for (const file of ['../assets/cast/three.min.js', '../tedple-run/ted.js']) {
  runInNewContext(readFileSync(require.resolve(file), 'utf8'), context);
}
const { THREE, TedCat } = context.window;
const bounds = part => new THREE.Box3().setFromObject(part, true);
const near = (a, b, eps = 1e-7) => assert.ok(Math.abs(a - b) < eps, a + ' vs ' + b);

function pose(cat, m, dt, lean = 0) {
  cat.root.position.set(m.x, m.y, 0);
  cat.root.rotation.y = -.235 * lean;
  cat.update(dt, {
    x: m.x, distance: m.distance, speed: m.speed, alert: .43, lean,
    tuck: m.tuck, sliding: !!m.slide, landing: m.landing / .22,
    jump: m.jump ? 1 - m.jump / .68 : -1,
  });
  cat.root.updateMatrixWorld(true);
}

test('real head, back and tail clear the first shutter through the entire crossing', () => {
  const m = new Run(42), cat = new TedCat();
  const gate = m.obstacles.find(o => o.kind === 'slide');
  const { height, front, rear } = m.clearance(gate);
  const plan = new Map([[48,'right'], [367,'left'], [720,'right'], [1150,'right'], [1497,'up'], [1729,'down']]);
  let crossed = 0;
  for (let tick = 0; tick < 1812; tick++) {
    if (plan.has(tick)) assert.ok(m.input(plan.get(tick)));
    m.step(1 / 120);
    if (tick < 1690) continue;
    pose(cat, m, 1 / 120);
    if (m.slide) assert.equal(cat.contacts, 0);
    if (gate.z - m.distance > front || m.distance - gate.z > rear) continue;
    crossed++;
    assert.equal(m.tuck, 1);
    const head = bounds(cat.head), spine = bounds(cat.trunk);
    near(head.max.y, m.headTop, .01);
    near(spine.max.y, m.backTop, .01);
    assert.ok(head.min.y > 0 && head.max.y < height && bounds(cat.tail).max.y < height);
    assert.ok(cat.legs.slice(0, 2).every(leg => leg.foot.position.z > .5));
    assert.ok(cat.legs.slice(2).every(leg => leg.foot.position.z > -.2));
  }
  assert.ok(crossed > 15 && gate.passed && !m.danger);
});

test('the trailing tip clears the shutter even if the rise started just before entry', () => {
  const cat = new TedCat();
  for (const tuck of [.896, .913, 1]) {
    cat.update(1 / 120, { tuck, sliding: true, alert: .43 });
    cat.root.updateMatrixWorld(true);
    assert.ok(bounds(cat.head).max.y < .645 && bounds(cat.tail).max.y < .63);
  }
});

test('each planted toe stays on the same track point across a rotating lane change', () => {
  const m = new Run(42), cat = new TedCat(), plants = new Map();
  m.input('right');
  let checked = 0;
  for (let i = 0; i < 24; i++) {
    m.step(1 / 120);
    pose(cat, m, 1 / 120, 1 - m.x / 1.65);
    for (const leg of cat.legs) {
      if (leg.planted === null) {
        plants.delete(leg);
        continue;
      }
      const point = leg.foot.getWorldPosition(new THREE.Vector3());
      point.z -= m.distance;
      if (plants.has(leg)) {
        near(point.distanceTo(plants.get(leg)), 0);
        checked++;
      }
      plants.set(leg, point);
    }
  }
  assert.ok(checked > 4);
});

test('jump, buffered glide, rail and first support frame never duplicate an impact sound', () => {
  for (const fps of [30, 60, 120]) {
    const m = new Run(42), cat = new TedCat();
    assert.ok(m.input('up'));
    pose(cat, m, 0);
    for (const leg of cat.legs.slice(0, 2)) near(leg.foot.position.y, .068);
    let folded, extended, contacts = 0, landing = false, rise = false;
    for (let i = 0; i < 1.6 * fps; i++) {
      if (i === Math.ceil(.61 * fps)) assert.ok(m.input('down'));
      m.step(1 / fps);
      pose(cat, m, 1 / fps);
      if (Math.abs(m.time - .34) < 1 / fps) folded = cat.legs[2].foot.position.z;
      if (Math.abs(m.time - .65) < 1 / fps) extended = cat.legs[2].foot.position.z;
      const events = m.drainEvents().map(e => e.type);
      if (events.includes('land')) {
        assert.ok(m.slide);
        landing = true;
      }
      if (events.includes('rise')) {
        assert.equal(cat.contacts, 0);
        rise = true;
      }
      if (m.jump || m.slide) assert.equal(cat.contacts, 0);
      contacts += cat.contacts;
    }
    assert.ok(landing && rise && contacts > 0 && folded > extended + .11);
    for (let k = 0; k < 8; k++) {
      cat.update(1 / fps, { tuck: 0, rail: .75 });
      assert.equal(cat.contacts, 0);
    }
  }
});

test('other games keep their existing timed duck and idle poses', () => {
  const cat = new TedCat();
  const refs = [
    [{ idle: true, panic: 0, duck: .25 }, .32449475, -.262],
    [{ speed: 4.05, jump: .5, duck: .08, lean: .23, look: .35 }, .60611213, -.35],
    [{ idle: true, panic: .84, look: .028 }, .72458627, -.262],
  ];
  for (const [state, headY, pawZ] of refs) {
    cat.update(.02, state);
    near(cat.head.position.y, headY);
    near(cat.legs[2].foot.position.z, pawZ);
  }
});

// Run with node --test tests/ted-animation.test.cjs. Use the same renderer library
// as the game, with no DOM or graphics context needed for the pose calculations.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const browser = {};
for (const file of ['assets/cast/three.min.js', 'tedple-run/ted.js']) {
  new Function('window', readFileSync(join(__dirname, '..', file), 'utf8'))(browser);
}
const { THREE, TedCat } = browser;

function near(a, b, message) {
  assert.ok(Math.abs(a - b) < 1e-6, message || a + ' vs ' + b);
}

test('all four feet plant independently, matching the speed of the floor', () => {
  const cat = new TedCat();
  assert.equal(new Set(cat.legs.map((leg) => leg.skin.geometry)).size, 4);
  for (const speed of [4.5, 6.3, 8.2, 9, 10.1, 12, 15.6]) {
    for (const [i, phase] of [0, 0.11, 0.49, 0.6].entries()) {
      cat.stride = phase;
      cat.update(0, { speed });
      const foot = cat.legs[i].foot;
      near(foot.position.y, 0.068);
      const z = foot.position.z;
      cat.update(0.035, { speed });
      near(foot.position.z - z, speed * 0.035, 'a planted paw should stay put on the floor');
      near(foot.position.y, 0.068);
      cat.stride = phase + 0.43;
      cat.update(0, { speed });
      assert.ok(foot.position.y > 0.18, 'each paw lifts on its own return stroke');
    }
  }
});

test('contact crossings stay in sync at 30, 60 and 120 Hz, including dropped frames', () => {
  for (const fps of [15, 30, 60, 120]) {
    const cat = new TedCat();
    let steps = 0;
    for (let frame = 0; frame < 2 * fps; frame++) {
      cat.update(1 / fps, { speed: 4.5, look: Math.sin((frame / fps) * 3) });
      steps += cat.contacts;
    }
    near(cat.stride, 5);
    assert.equal(steps, 20);
    cat.update(0, { speed: 4.5 });
    assert.equal(cat.contacts, 0);
    cat.update(0.4, { speed: 4.5 });
    assert.equal(cat.contacts, 4);
  }
});

test('head turns and reacts in both directions while the gallop continues under it', () => {
  const cat = new TedCat();
  cat.root.position.set(1.65, 0.4, 2.1);
  cat.root.rotation.y = 0.29;
  cat.setCollar(0x1fa8ff);
  assert.equal(cat.collarMaterial.color.getHex(), 0x1fa8ff);
  cat.update(0, { look: 0 });
  const restingMouth = cat.jaw.scale.y;
  for (const side of [-1, 1]) {
    const start = cat.stride;
    cat.update(0.1, { speed: 9, look: side });
    const gaze = new THREE.Vector3(0, 0, -1).applyQuaternion(cat.head.quaternion);
    assert.ok(gaze.z > 0.7 && gaze.x * side > 0.35, 'face turns towards the chase camera');
    assert.ok(cat.jaw.scale.y > restingMouth * 3, 'Ted gasps');
    assert.ok(cat.head.position.x * side > 0.24, 'cheeks clear the shoulder');
    assert.ok(cat.stride > start && cat.contacts > 0);
    assert.deepEqual(cat.root.position.toArray(), [1.65, 0.4, 2.1]);
    assert.equal(cat.root.rotation.y, 0.29);
  }
});

test('the whole cat clears the shelf, including ears and tail, for each stage of a stride', () => {
  const cat = new TedCat();
  const bounds = new THREE.Box3();
  for (let i = 0; i < 48; i++) {
    cat.stride = i / 48;
    cat.time = i * 0.17;
    cat.update(0, { speed: 15.6, lean: Math.sin(i), duck: 0.5, look: Math.cos(i) });
    bounds.expandByObject(cat.root, true);
  }
  assert.ok(bounds.min.y >= -0.002);
  assert.ok(bounds.max.y < 0.643, 'including the lowest strip of the shelf');
});

test('jumps, being caught and the idle pose never generate phantom footsteps', () => {
  const cat = new TedCat();
  for (const pose of [{ jump: 0.5 }, { caught: true }, { idle: true }]) {
    cat.update(0.48, pose);
    assert.equal(cat.contacts, 0);
    if (pose.jump) assert.ok(cat.legs.every((leg) => leg.foot.position.y > 0.15));
    cat.update(0, {});
    assert.equal(cat.contacts, 0, 'no queued contact burst on resume');
    cat.root.traverse((part) => {
      if (!part.isMesh) return;
      for (const attr of ['position', 'normal']) {
        assert.ok(part.geometry.attributes[attr].array.every(Number.isFinite), part.name);
      }
    });
  }
});

test('the projected offline portrait is the approved original, on a rounded and articulated face', () => {
  const script = readFileSync(join(__dirname, '..', 'tedple-run/ted.js'), 'utf8');
  const match = script.match(/data:image\/webp;base64,([a-zA-Z0-9+\/=]+)/);
  assert.ok(match);
  assert.deepEqual(
    Buffer.from(match[1], 'base64'),
    readFileSync(join(__dirname, '..', 'assets/cast/ted.webp')),
  );
  const cat = new TedCat();
  const shell = cat.cheeks.geometry;
  const pos = shell.attributes.position;
  assert.equal(shell.attributes.portrait.count, pos.count);
  const bounds = new THREE.Box3().setFromBufferAttribute(pos);
  assert.ok(bounds.max.z - bounds.min.z > 0.5, 'the skull has a sculpted profile');
  cat.setCollarVisible(false);
  assert.equal(cat.band.visible, false);
  assert.equal(cat.head.visible, true);
  cat.setCollarVisible(true);
  assert.equal(cat.band.visible, true);
});

test('a full shoulder turn can hold the calm expression, then panic independently of head or eye size', () => {
  const cat = new TedCat();
  for (const look of [-1, 0, 1]) {
    const pose = { look, idle: look === 0, speed: 12 };
    cat.update(0.3, { ...pose, panic: 0 });
    const rotation = cat.head.quaternion.clone();
    const ear = cat.ears[0].quaternion.clone();
    const aperture = () =>
      new THREE.Box3().setFromBufferAttribute(cat.eyes[0].cornea.geometry.attributes.position);
    const calm = aperture();
    assert.equal(cat.jaw.visible, false);
    cat.update(0, { ...pose, panic: 1 });
    const startled = aperture();
    assert.equal(cat.jaw.visible, true);
    assert.ok(cat.cheeks.morphTargetInfluences[0] > 0.95);
    assert.ok(ear.angleTo(cat.ears[0].quaternion) > 0.5);
    assert.ok(rotation.angleTo(cat.head.quaternion) < 1e-5);
    near(calm.min.x, startled.min.x);
    near(calm.max.x, startled.max.x);
    assert.ok(startled.max.y - startled.min.y > calm.max.y - calm.min.y);
  }
});

test('the paw stays on its plank when boost starts or ends during contact', () => {
  const cat = new TedCat();
  for (const [from, to] of [
    [12, 15.6],
    [15.6, 12],
  ]) {
    cat.stride = 0.015;
    cat.update(0, { speed: from, distance: 100 });
    const foot = cat.legs[0].foot;
    const point = foot.position.clone();
    cat.update(0.01, { speed: to, distance: 100 + 0.01 * to, look: 0.5 });
    near(foot.position.z - point.z, to * 0.01);
    near(foot.position.x, point.x);
    near(foot.position.y, point.y);
  }
});

test('a sustained sprint speeds up the cycle without losing impacts across refresh rates', () => {
  const cat = new TedCat();
  const rates = [];
  for (const speed of [6.3, 9, 12, 15.6]) {
    const old = cat.stride;
    cat.update(1, { speed });
    rates.push(cat.stride - old);
  }
  assert.ok(rates.every((n, i) => !i || n > rates[i - 1]));
  for (const hz of [30, 60, 120]) {
    const run = new TedCat();
    let count = 0;
    for (let frame = 1; frame <= 4 * hz; frame++) {
      run.update(1 / hz, { speed: 15.6, distance: (15.6 * frame) / hz });
      count += run.contacts;
    }
    near(run.stride, 4 * 4.55);
    assert.equal(count, 73);
  }
});

test('the first stern shoulder look stays open even at the peak of a scheduled blink', () => {
  const cat = new TedCat();
  function aperture(time, look) {
    cat.time = time;
    cat.update(0, { look, panic: 0, speed: 6.3 });
    const bounds = new THREE.Box3().setFromBufferAttribute(cat.eyes[0].cornea.geometry.attributes.position);
    return bounds.max.y - bounds.min.y;
  }
  const open = aperture(1.1, 0);
  for (const time of [3.05, 3.05 + 3.76, 3.05 + 3.76 * 20]) {
    assert.ok(aperture(time, 0) < open * 0.7, 'Ted can still blink away from a shoulder look');
    for (const turn of [-1, -0.5, 0.5, 1]) near(aperture(time, turn), open);
  }
});

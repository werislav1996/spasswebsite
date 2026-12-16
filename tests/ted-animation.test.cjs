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
  for (const speed of [4.5, 7, 9]) {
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
    cat.update(0, { speed: 9, lean: Math.sin(i), duck: 0.5, look: Math.cos(i) });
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

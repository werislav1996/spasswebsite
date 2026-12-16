// node --test tests/purrtal-rig.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

// The shaders and the real joint solver can run without a WebGL context.
// Only the printed hat label and the soft contact shadow need a 2D canvas.
const env = vm.createContext({
  window: {},
  AbortController,
  document: {
    createElement: () => ({
      getContext: () => ({
        fillRect() {},
        fillText() {},
        createRadialGradient: () => ({ addColorStop() {} }),
      }),
    }),
  },
});
for (const file of ['assets/cast/three.min.js', 'tedple-run/ted.js', 'purrtal/ted.js']) {
  vm.runInContext(fs.readFileSync(require.resolve('../' + file), 'utf8'), env, { filename: file });
}
const { THREE: T, PurrTed } = env.window;

function makeTed() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(74, 16 / 9, 0.035, 100);
  scene.add(camera);
  return new PurrTed(scene, camera);
}
function advance(ted, seconds, state = {}) {
  const n = Math.ceil(seconds * 15);
  for (let i = 0; i < n; i++) ted.update(seconds / n, state);
}
function checkGeometry(ted) {
  ted.root.updateMatrixWorld();
  ted.root.traverse((node) => {
    assert.equal(node.layers.mask, 2);
    assert.ok(node.matrixWorld.elements.every(Number.isFinite), node.name);
    if (!node.geometry) return;
    for (const name of ['position', 'normal']) {
      const a = node.geometry.attributes[name];
      if (a) assert.ok(a.array.every(Number.isFinite), node.name + ' ' + name);
    }
  });
  ted.hands.traverse((node) => assert.equal(node.layers.mask, 4));
}
test('Quiet idle brings a paw to the muzzle, wipes the cheek and yields to input', () => {
  const ted = makeTed();
  const foot = ted.cat.legs.find((leg) => !leg.back && leg.side < 0).foot;
  advance(ted, 1);
  const floor = foot.position.clone();
  const eyePaw = ted.paws.find((paw) => paw.side < 0).wrist;
  const restingY = eyePaw.position.y;
  advance(ted, 7.2);
  assert.ok(ted.tongue.visible);
  assert.ok(foot.position.y > floor.y + 0.08);
  assert.ok(eyePaw.position.y > restingY + 0.03);
  const lick = foot.position.clone();
  const tip = ted.tongue.getWorldPosition(new T.Vector3());
  assert.ok(foot.getWorldPosition(new T.Vector3()).distanceTo(tip) < 0.1);
  checkGeometry(ted);
  advance(ted, 1.05);
  assert.equal(ted.tongue.visible, false);
  assert.ok(foot.position.y > lick.y + 0.1);
  checkGeometry(ted);
  ted.act('listen');
  advance(ted, 0.33, { soundSide: 1 });
  assert.ok(Math.abs(foot.position.y - floor.y) < 0.01);
  assert.ok(Math.abs(eyePaw.position.y - restingY) < 0.01);
  assert.ok(ted.cat.head.rotation.y < -0.1);
  assert.ok(ted.cat.ears[1].rotation.y > 0.3);
  ted.act('listen');
  advance(ted, 0.33, { soundSide: -1 });
  assert.ok(ted.cat.head.rotation.y > 0.1);
  assert.ok(ted.cat.ears[0].rotation.y < -0.3);
});
test('Crouch lowers the shoulders, flight spreads the paws and landing absorbs the impact', () => {
  const ted = makeTed();
  advance(ted, 0.45);
  const height = ted.cat.head.position.y;
  const front = ted.cat.legs.filter((leg) => !leg.back);
  const span = () => Math.abs(front[0].foot.position.x - front[1].foot.position.x);
  const restSpan = span();
  advance(ted, 0.45, { sneak: 1 });
  assert.ok(ted.cat.head.position.y < height - 0.16);
  assert.ok(front.every((leg) => leg.foot.position.y < 0.08));
  advance(ted, 0.4, { speed: 10, vy: -10, grounded: false });
  assert.equal(ted.shadow.visible, false);
  assert.equal(ted.cat.jaw.visible, true);
  assert.ok(span() > restSpan + 0.12);
  checkGeometry(ted);
  advance(ted, 0.11);
  assert.equal(ted.shadow.visible, true);
  assert.ok(ted.cat.head.position.y < height - 0.05);
  advance(ted, 0.6);
  assert.ok(Math.abs(ted.cat.head.position.y - height) < 0.03);
  assert.equal(ted.cat.jaw.visible, false);
});
test('Pickup has weight, camera paws stay separated and reduced motion suppresses bob and grooming', () => {
  const ted = makeTed();
  const offset = ted.carryOffset;
  const carry = { carrying: true };
  ted.act('pickup');
  advance(ted, 0.11, carry);
  assert.ok(offset.y < -0.03);
  assert.ok(offset.z < 0);
  const dip = ted.cat.head.position.y;
  advance(ted, 0.6, carry);
  assert.equal(ted.carryOffset, offset);
  assert.ok(offset.length() < 0.001);
  assert.ok(ted.cat.head.position.y > dip + 0.065);
  for (const aspect of [0.46, 1, 1.77]) {
    ted.camera.aspect = aspect;
    ted.camera.updateProjectionMatrix();
    advance(ted, 0.25, { carrying: true, pitch: -0.4, speed: 3 });
    for (const { wrist, side } of ted.paws) {
      const pos = wrist.position.clone().project(ted.camera);
      assert.ok(pos.x * side > 0.12 && pos.x * side < 1);
      assert.ok(pos.y < -0.25);
    }
  }
  ted.act('pickup');
  advance(ted, 0.12, { carrying: true, reduced: true });
  assert.equal(offset.length(), 0);
  advance(ted, 8.2, { reduced: true, showBody: true, hat: true });
  assert.equal(ted.tongue.visible, false);
  assert.equal(ted.hands.visible, false);
  assert.equal(ted.hat.visible, true);
  checkGeometry(ted);
});
test('Both eye shaders adapt gradually and existing TedCat instances stay unchanged', () => {
  const ted = makeTed();
  const other = new env.window.TedCat();
  const light = (eye) => eye.cornea.material.uniforms.purrLight.value;
  for (const eye of other.eyes) assert.equal(eye.cornea.material.uniforms.purrLight, undefined);
  for (const eye of ted.cat.eyes) assert.match(eye.cornea.material.fragmentShader, /mix\([^)]*purrLight\)/);
  advance(ted, 0.05, { light: 0 });
  assert.ok(ted.cat.eyes.every((eye) => light(eye) > 0.2));
  advance(ted, 1.2, { light: 0 });
  assert.ok(ted.cat.eyes.every((eye) => light(eye) < 0.1));
  advance(ted, 0.48, { light: 1 });
  assert.ok(ted.cat.eyes.every((eye) => light(eye) > 0.95));
});

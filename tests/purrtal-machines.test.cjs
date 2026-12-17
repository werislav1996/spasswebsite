// node --test tests/purrtal-machines.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

// Only label and contact textures need a canvas. Geometry and optics use
// the same Three.js build and data as the browser.
const ctx = new Proxy(
  {
    createRadialGradient: () => ({ addColorStop() {} }),
  },
  { get: (target, key) => target[key] ?? (() => {}) },
);
const env = vm.createContext({
  window: {},
  AbortController,
  document: { createElement: () => ({ getContext: () => ctx }) },
});
for (const file of [
  'assets/cast/three.min.js',
  'purrtal/levels.js',
  'purrtal/model.js',
  'purrtal/art.js',
  'purrtal/machines.js',
]) {
  vm.runInContext(fs.readFileSync(require.resolve('../' + file), 'utf8'), env, { filename: file });
}
const {
  THREE: T,
  PurrLevels: levels,
  PurrGame: { Run, V, basis },
  PurrMachines,
} = env.window;
function room(id) {
  const parent = new T.Group(),
    run = new Run(levels[id - 1]);
  const draw = PurrMachines(parent, run, Math.floor((id - 1) / 6));
  const find = (name) => parent.getObjectByName(name);
  return { run, draw, find, parent };
}
test('Every chamber has an articulated observer and finite, room-owned equipment', () => {
  for (const { id } of levels) {
    const { find, draw, parent } = room(id);
    assert.ok(find('MIA'), 'missing observer in ' + id);
    draw(0.1, false);
    parent.updateMatrixWorld();
    parent.traverse((node) => {
      assert.equal(node.layers.mask, 1);
      assert.ok(node.matrixWorld.elements.every(Number.isFinite), node.name);
      if (node.isInstancedMesh) assert.ok(node.instanceMatrix.array.every(Number.isFinite), node.name);
    });
  }
});
test('The observer tracks a moving Ted. Reduced motion holds the camera still.', () => {
  const { run, draw, find } = room(1);
  const turn = find('MIA');
  const yaw = turn.rotation.y;
  run.player.p.x -= 2;
  draw(0.09, true);
  assert.equal(turn.rotation.y, yaw);
  draw(0.09, false);
  assert.notEqual(turn.rotation.y, yaw);
});
test('Each jet independently waits for its numbered receiver and reflects unlock even while paused', () => {
  const { run, find, draw } = room(35);
  const one = find('Licht benötigt 1'),
    two = find('Licht benötigt 2');
  assert.ok(one.visible && two.visible);
  run.lit[0] = true;
  draw(0, true);
  assert.equal(one.visible, false);
  assert.equal(two.visible, true);
  run.jetTimes[0] = run.time;
  draw(0.04, false);
  const jet = find('Luftpost 1');
  const plume = jet.getObjectByProperty('isInstancedMesh', true);
  assert.ok(plume.parent.visible && plume.count > 0);
  const actual = plume.getWorldDirection(V());
  const desired = V(...run.level.jets[0].slice(3)).normalize();
  assert.ok(actual.dot(desired) > 0.999);
});
test('A real portal redirects the visible path, then the lit receiver survives disconnect', () => {
  const { run, draw, find } = room(25);
  const path = find('Strahl 1'),
    mark = find('Licht gespeichert');
  assert.equal(mark.visible, false);
  assert.equal(path.count, 1);
  run.gates[0] = basis([0, 1.13, -8, '+z']);
  run.illuminate(false);
  draw(0, false);
  assert.equal(path.count, 3, 'source, portal exit and the new fixed mirror');
  const mirror = run.machines.find((m) => m.kind === 'mirror' && m.fixed);
  assert.ok(run.rays[0][1][1].distanceTo(mirror.p) < 0.65);
  assert.equal(mark.visible, true);
  const transform = new T.Matrix4();
  run.rays[0].forEach(([start, end], i) => {
    path.getMatrixAt(i, transform);
    assert.ok(V(0, -0.5, 0).applyMatrix4(transform).distanceTo(start) < 1e-5);
    assert.ok(V(0, 0.5, 0).applyMatrix4(transform).distanceTo(end) < 1e-5);
  });
  run.gates[0] = null;
  run.illuminate(false);
  draw(0, true);
  assert.equal(path.count, 1);
  assert.equal(mark.visible, true);
});

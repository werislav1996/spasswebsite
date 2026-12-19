// Exercise the actual camera, geometry and paw rig. Only WebGL and canvas pixels are stubbed.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Run, V, STEP, replay, rooms, sandbox } = require('./purrtal-input.cjs');

function canvas() {
  const gradient = () => ({ addColorStop() {} });
  const arcs = [];
  const ctx = new Proxy(
    { createRadialGradient: gradient, createLinearGradient: gradient, arc: (...args) => arcs.push(args) },
    { get: (c, key) => c[key] ?? (() => {}) },
  );
  return { arcs, getContext: () => ctx };
}
const env = vm.createContext({ ...sandbox.window, AbortController, document: { createElement: canvas } });
env.window = env;
for (const file of ['tedple-run/ted', 'purrtal/art', 'purrtal/machines', 'purrtal/ted', 'purrtal/world']) {
  vm.runInContext(fs.readFileSync(require.resolve('../' + file + '.js'), 'utf8'), env, { filename: file });
}
const {
  PurrLab,
  PurrWorld,
  PurrGame: { basis },
  THREE: T,
} = env;
const renderer = { render() {}, getDrawingBufferSize: (v) => v.set(800, 450), setRenderTarget() {} };
const options = { fov: 74, quality: 'low', next: 0 };

test('Wall exit follows the flight, levels smoothly and retains the floor target in reduced motion', () => {
  const world = new PurrWorld(renderer);
  const run = replay(PurrLab, false, [['grab', 0]]);
  const before = run.held.p.clone();
  run.turn(-run.yaw, -run.pitch);
  world.load(run);
  const { x, z, radius } = run.landingZone;
  const floor = world.floor.map.image;
  assert.ok(floor.arcs.some(([, , r]) => r === radius));
  run.gates = [basis([0, 0, 0, '+y']), basis([0, 3.4, -8, '+z'])];
  run.player.p.copy(run.gates[0].pos);
  run.player.v.set(0, -18.6, 0);
  run.transport(run.player, run.gates[0]);
  assert.ok(run.held.p.distanceTo(before) > 8);
  const warp = run.drain().find((e) => e.name === 'warp');
  const { camera } = world;
  const facing = () => camera.getWorldDirection(V());
  const flight = warp.relativeVelocity.clone().normalize();
  for (const hz of [30, 60, 120]) {
    world.event(warp);
    world.draw(1 / hz, 16 / 9, options);
    assert.ok(world.tins[0].position.equals(run.held.p));
    assert.ok(facing().dot(flight) > 0.99);
    assert.ok(camera.fov > options.fov);
    const target = V(x, 0, z).project(camera);
    assert.ok(Math.abs(target.x) < 1 && Math.abs(target.y) < 1 && Math.abs(target.z) < 1);
    let tilt = facing().angleTo(run.dir);
    assert.ok(tilt > 0.05);
    for (let i = 0; i < 5; i++) {
      world.draw(0.1, 16 / 9, options);
      const next = facing().angleTo(run.dir);
      assert.ok(next <= tilt + 1e-7);
      tilt = next;
    }
    assert.ok(tilt < 0.003);
  }
  world.event(warp);
  world.draw(STEP, 9 / 16, { ...options, reduced: true });
  assert.equal(camera.fov, options.fov + 15);
  assert.ok(facing().distanceTo(run.dir) < 1e-7);
  assert.ok(world.flash.every((value) => value === 0) && !world.correcting);
  assert.equal(world.floor.map.image, floor);
  world.load(new Run(rooms[0]));
  assert.ok(!world.floor.map.image.arcs.some(([, , r]) => r === radius));
});

function againstDivider() {
  const run = replay(rooms[5], false, [
    ['grab', 0],
    ['walk', -0.22, 3],
    ['walk', -0.22, 0.65],
    ['look', [-0.22, 0.59, -2]],
  ]);
  for (let i = 0; i < 15; i++) run.tick(STEP, { forward: 1 });
  return run;
}

test('Only a close lid shortens the near plane, even during a landing while sneaking', () => {
  const run = againstDivider();
  const world = new PurrWorld(renderer);
  world.load(run);
  const { camera, ted } = world;
  world.draw(STEP, 16 / 9, options);
  assert.equal(camera.near, 0.035);
  for (let i = 0; i < 90; i++) run.tick(STEP, { sneak: true });
  world.event({ name: 'land', strength: 1 });
  for (const pitch of [0, 0.65, 0]) {
    run.turn(-run.yaw, pitch - run.pitch);
    run.tick(STEP, { sneak: true });
    world.draw(0.06, 16 / 9, options);
    const gap = camera.position.y - run.held.p.y - run.held.ext.y;
    assert.ok(camera.near >= 0.002 && camera.near < gap && gap < 0.035);
    for (const { wrist } of ted.paws) {
      const p = wrist.getWorldPosition(V()).project(camera);
      assert.ok(Math.abs(p.z) < 1);
    }
  }
  run.turn(Math.PI / 2, 0);
  run.tick(STEP, { sneak: true });
  world.draw(STEP, 16 / 9, options);
  assert.equal(camera.near, 0.035);
  assert.equal(ted.hands.scale.x, 1);
});

test('Tin, paws and release agree at the divider, even during the spin after a sideways push', () => {
  const run = againstDivider();
  const world = new PurrWorld(renderer);
  world.load(run);
  const tin = run.held;
  for (const angle of [0, 60, 75, 90, 75]) {
    run.turn(angle * Math.PI / 180 - run.yaw, -run.pitch);
    run.tick(STEP);
    const point = tin.p.clone();
    for (const aspect of [16 / 9, 9 / 16]) {
      world.draw(0.08, aspect, options);
      const obj = world.tins[0];
      assert.ok(obj.position.equals(point) && tin.p.equals(point));
      const bounds = new T.Box3().setFromObject(obj, true);
      assert.ok(bounds.min.z >= 0.39 - 0.001);
      assert.ok(bounds.max.y - point.y <= tin.ext.y + 1e-6);
      assert.equal(world.ted.hands.scale.x < 1, angle !== 90);
      for (const { wrist, side } of world.ted.paws) {
        const p = wrist.getWorldPosition(V()).project(world.camera);
        assert.ok(p.x * side > 0 && p.x * side < 1 && p.y > -1 && p.y < 0);
      }
    }
  }
  const displayed = world.tins[0].position.clone();
  run.action('push');
  assert.equal(run.held, null);
  assert.ok(tin.p.equals(displayed));
  // Until the rim clears the wall, the visual spin has less room than in free flight.
  run.tick(0.16);
  world.draw(0.08, 16 / 9, options);
  assert.ok(tin.roll > 0.3);
  assert.ok(new T.Box3().setFromObject(world.tins[0], true).min.z >= 0.39 - 0.001);
});

test('A carried prism uses the same point as the physics model, including the pickup frame', () => {
  const level = rooms[29];
  const run = replay(level, false, [
    ...level.walkthrough.slice(0, -1),
    ['walk', -1.81, 2.5],
    ['look', [-2.71, 1.13, 2.5]],
  ]);
  const world = new PurrWorld(renderer);
  world.load(run);
  run.action('use');
  assert.equal(run.held, run.machines[0].carrier);
  for (const dt of [0, 0.06, 0.12]) {
    run.tick(dt);
    world.draw(dt, 16 / 9, options);
    const mirror = world.room.getObjectByName('Spiegelwürfel');
    assert.ok(mirror.getWorldPosition(V()).equals(run.held.p));
  }
});

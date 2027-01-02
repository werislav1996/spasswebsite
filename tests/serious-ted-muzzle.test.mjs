import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
globalThis.window = globalThis;
require('../assets/cast/three.min.js');
for (const part of [
  'data', 'levels', 'radio', 'player', 'weapons', 'projectiles', 'enemies', 'encounters', 'waves', 'reactions',
  'materials', 'models', 'weapon-parts', 'arsenal', 'weapon-animation', 'combustion', 'effects', 'weapon-effects',
]) require('../serious-ted/' + part + '.js');

function rig(id) {
  const g = ST.game({ mode: 'lab', id: 2 }), gun = ST.weaponModel(id), scene = new THREE.Scene();
  g.enemies.length = 0;
  g.p.weapon = id;
  const fx = ST.weaponEffects(scene);
  const burst = scene.children.find((m) => m.isInstancedMesh && m.material.blending === THREE.AdditiveBlending);
  const lamp = scene.children.find((m) => m.isPointLight);
  function draw(dt, aspect) {
    g.time += dt;
    ST.weaponPose(gun, g, dt, aspect, false);
    fx.tick(gun, g, dt);
  }
  return { g, draw, burst, lamp, unit: gun.userData.units[0] };
}

test('Every firearm projects its first flash inside the mobile portrait and landscape views', () => {
  // Swing, blade, chainsaw, continuous flame jet and bomb have their own effects.
  for (const { id, name } of ST.weapons) {
    if ([0, 15, 16, 19, 22].includes(id)) continue;
    const { g, draw, burst, lamp } = rig(id);
    for (const aspect of [390 / 844, 844 / 390]) {
      const eye = new THREE.PerspectiveCamera(62, aspect, 0.018, 7);
      g.p.cool = 0;
      ST.fire(g);
      draw(1 / 30, aspect);
      assert.ok(burst.visible && burst.count > 0 && lamp.intensity > 0, name);
      const matrix = new THREE.Matrix4();
      burst.getMatrixAt(0, matrix);
      const p = new THREE.Vector3().setFromMatrixPosition(matrix).project(eye);
      assert.ok(Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) < 1, name);
      draw(1.2, aspect);
      assert.equal(burst.visible, false, name);
    }
  }
});

test('Minigun fires from the exposed sector at all 36 sampled rotor angles, including delayed frames', () => {
  const { g, draw, burst, lamp, unit } = rig(6);
  const ports = new Set();
  for (let i = 0; i < 36; i++) {
    g.p.cool = 0;
    g.p.spin = 1;
    g.p.barrelAngle = i * Math.PI / 18;
    ST.fire(g);
    draw(i % 2 ? 1 / 60 : 0.084, i % 3 ? 844 / 390 : 390 / 844);
    assert.equal(g.shots, i + 1);
    assert.ok(burst.visible && burst.count > 0 && lamp.intensity > 0);
    const port = unit.muzzles[unit.rotorPort];
    ports.add(port);
    const local = port.position.clone().applyQuaternion(unit.nodes.barrels.quaternion);
    assert.ok(local.x < 0 && local.y > 0);
    const core = new THREE.Matrix4();
    burst.getMatrixAt(0, core);
    assert.ok(port.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3().setFromMatrixPosition(core)) < 0.1);
  }
  assert.equal(ports.size, 6);
  draw(0.24);
  assert.equal(burst.visible, false);
  assert.ok(lamp.intensity < 0.001);
});

test('The break-action latch unlocks before the barrel and seats after the barrel closes', () => {
  const { g, draw, unit: { nodes: n } } = rig(2);
  ST.fire(g);
  const seek = (phase) => draw(g.p.cycleLength * phase - g.time, 16 / 9);
  seek(0.18);
  assert.ok(n.topLever.rotation.y > 0.1 && n.hinge.rotation.x === 0);
  seek(0.5);
  assert.ok(n.topLever.rotation.y > 0.3 && n.hinge.rotation.x < -0.65);
  seek(1);
  assert.equal(n.topLever.rotation.y, 0);
  assert.ok(n.hinge.rotation.x === 0);
});

// Headless projection and deformation checks. No WebGL context or local server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { enemies } from '../combat/arsenal.js';
const context = { window: {}, AbortController, performance, console };
runInNewContext(readFileSync(new URL('../../assets/cast/three.min.js', import.meta.url), 'utf8'), context);
const T = (globalThis.THREE = context.window.THREE);
const { createModel, pose, resetPose } = await import('../characters.js');
const actor = (k) => createModel(k);
const frame = (model, opts = {}, time = 0.67) => {
  pose(model, { id: 1, ...opts }, time, 1 / 60);
  model.updateMatrixWorld(true);
  return model.userData.j;
};
const box = (model) => new T.Box3().setFromObject(model, true);
const size = (model) => box(model).getSize(new T.Vector3());
const near = (a, b, tolerance = 0.001) => assert.ok(Math.abs(a - b) < tolerance, a + ' / ' + b);

test('27 Rollen bleiben nach Tod, Intro und erneuter Belegung einzeln animierbar', () => {
  assert.equal(enemies.length, 27);
  for (const [k, spec] of enemies.entries()) {
    const model = actor(k);
    const { j, body, height, plates } = model.userData;
    assert.equal(height, spec.height);
    assert.equal(model.children.length, 1);
    assert.equal(plates.length, 2);
    assert.ok(body.geometry.index.count / 3 < 12000);
    for (let n = 0; n <= 20; n++) {
      const u = n / 20;
      frame(
        model,
        {
          attack: u,
          warning: 1 - u,
          windup: { action: 'stomp' },
          speed: 2,
          stride: u * 3,
          phase: k === 26 ? 3 : 2,
          weak: n % 2,
          clearance: u,
          entrance: k >= 24 ? u : undefined,
        },
        u
      );
      for (const b of body.skeleton.bones)
        assert.ok(b.matrixWorld.elements.every(Number.isFinite), spec.name + ' ' + b.name);
    }
    frame(model, { dead: true });
    j.shellL.scale.setScalar(0.0001);
    resetPose(model);
    frame(model, { id: 2 });
    near(j.shellL.scale.x, 1);
    near(j.shellR.scale.x, 1);
    const b = box(model);
    assert.ok(b.min.y > -0.075, spec.name + ' Boden ' + b.min.y);
    // A flapping wing can rise above the free-flying unit's hit cylinder.
    if (k === 4) {
      const head = j.head.getWorldPosition(new T.Vector3());
      assert.ok(head.y > spec.height * 0.48 && head.y < spec.height && b.max.y < spec.height * 1.85);
    } else
      assert.ok(b.max.y > spec.height * 0.78 && b.max.y < spec.height * 1.25, spec.name + ' Höhe ' + b.max.y);
  }
});

test('Seiten- und Schulteransicht projizieren die echten Skins aus zehn und zwanzig Metern', () => {
  const cam = new T.PerspectiveCamera(65, 1366 / 768, 0.055, 300);
  const p = new T.Vector3(),
    r = new T.Vector3();
  for (let k = 0; k < 24; k++) {
    const model = actor(k);
    frame(model);
    const mesh = model.userData.body;
    for (const distance of [10, 20])
      for (const side of [false, true]) {
        cam.position.set(side ? distance : 1.02, 1.76, side ? 0 : distance);
        cam.lookAt(0, enemies[k].height * 0.51, 0);
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld(true);
        const bounds = new T.Box3();
        for (let v = 0; v < mesh.geometry.attributes.position.count; v++) {
          mesh.getVertexPosition(v, p).applyMatrix4(mesh.matrixWorld).project(cam);
          bounds.expandByPoint(p);
        }
        bounds.getSize(r);
        assert.ok(r.y > 0.05 && r.x > 0.02 && r.x < 1.82 && r.y < 1.64, 'Projektion ' + k);
        assert.ok(bounds.min.z > 0 && bounds.max.z < 1);
      }
  }
});

test('Das Einschlagsprofil bewegt leichte Gegner, gepanzerte Schultern und Bossplatten unterschiedlich', () => {
  const response = (k, side) => {
    const model = actor(k);
    const j = frame(model),
      old = j.torso.rotation.z;
    const left = j.plateL?.position.z ?? 0,
      right = j.plateR?.position.z ?? 0;
    const shoulder = j.mantleL?.rotation.y ?? 0;
    const state = {
      side,
      age: 0.019,
      duration: 0.25,
      force: 1,
      material: k === 0 ? 'flesh' : 'chitin',
      height: 0.67,
    };
    frame(model, { impactState: state });
    return {
      twist: j.torso.rotation.z - old,
      left: (j.plateL?.position.z ?? 0) - left,
      right: (j.plateR?.position.z ?? 0) - right,
      shoulder: (j.mantleL?.rotation.y ?? 0) - shoulder,
    };
  };
  const light = response(0, -1),
    guard = response(3, -1),
    boss = response(24, 1);
  assert.ok(light.twist * response(0, 1).twist < 0);
  assert.ok(Math.abs(light.twist) > Math.abs(guard.twist) * 3);
  assert.ok(Math.abs(guard.shoulder) > 0.15);
  assert.ok(boss.right > 0.01 && boss.left === 0);
});

test('Schwächefenster und bleibende Phasenänderung sind unabhängig', () => {
  for (const k of [24, 25, 26]) {
    const model = actor(k);
    const j = frame(model, { phase: 1 });
    const first = j.plateL.quaternion.clone();
    const phase = k === 26 ? 3 : 2;
    frame(model, { phase, weak: 0 });
    const plate = j.plateL.quaternion.clone(),
      off = j.core.scale.x;
    assert.ok(first.angleTo(plate) > 0.05);
    frame(model, { phase, weak: 0.01 });
    assert.ok(plate.angleTo(j.plateL.quaternion) > 0.4);
    assert.ok(j.core.scale.x > off + 0.63);
    frame(model, { phase, weak: 0, expose: 1 });
    near(j.core.scale.x, off);
    near(plate.angleTo(j.plateL.quaternion), 0);
  }
});

test('Fräse, Greifklauen und Nimbus sind beim Auftritt an ihren vorgesehenen Kontaktstellen', () => {
  const g = actor(24),
    v = actor(25),
    m = actor(26);
  for (const f of [0.3, 0.39, 0.54, 0.63]) {
    const j = frame(g, { entrance: f });
    const center = j.mill.getWorldPosition(new T.Vector3());
    near(center.x, -2.45, 0.03);
    near(center.y, 0.92, 0.03);
    near(center.z, -1.82, 0.03);
    assert.ok(box(g).min.y > -0.05);
  }
  const height = (f) => frame(v, { entrance: f }).hookL.getWorldPosition(new T.Vector3()).y;
  assert.ok(height(0) > height(0.19) && height(0.3) > height(0.43) && height(0.43) > height(0.54));
  assert.ok(height(0.61) > 0.6);
  assert.ok(Math.abs(height(0.805)) < 0.16);
  assert.ok(height(0.875) > 0.6);
  const fragments = frame(m, { entrance: 0 });
  assert.ok(fragments.ray4.scale.x < 0.2);
  frame(m, { entrance: 0.55 });
  near(fragments.ray4.scale.x, 1);
  for (const model of [g, v, m]) {
    const j = frame(model, { entrance: 0.43 });
    frame(model, { entrance: 1 });
    const a = j.torso.quaternion.clone(),
      b = j.head.quaternion.clone();
    frame(model, {});
    near(a.angleTo(j.torso.quaternion), 0);
    near(b.angleTo(j.head.quaternion), 0);
  }
});

test('Belagerungsbestie und Laufpanzer legen Beine und Stützen an Engstellen an', () => {
  for (const k of [7, 23]) {
    const model = actor(k);
    frame(model, { attack: 0.55, warning: 0.45 });
    const wide = size(model).x;
    frame(model, { attack: 0.55, warning: 0.45, clearance: 1 });
    const narrow = size(model).x;
    assert.ok(narrow < wide - 0.18);
    if (k === 7) assert.ok(wide <= 5.15);
    else assert.ok(narrow < 3.88);
  }
});

test('Kathedralentreppe mit echten Türpfeilern, Flügeln und Hindernissen', async () => {
  const { createSpace } = await import('../combat/space.js');
  const { exportObstacles } = await import('../world/export-obstacles.mjs');
  exportObstacles(
    (world) => {
      const space = createSpace(world.obstacles, world.ground);
      const room = world.rooms[0],
        goal = { x: room.x, z: -47 };
      // Enter at the bottom of the stair. Replan with an interval equivalent
      // to roughly 95 cm of advance, as opposed to teleporting to waypoints.
      for (const k of [7, 23, 24, 25, 26]) {
        const spec = enemies[k],
          tank = k === 23;
        const u = {
          kind: k,
          radius: spec.radius,
          height: spec.height,
          get y() {
            return world.ground(this.x, this.z);
          },
        };
        space.place(u, room.x, -23);
        let waypoint,
          peak = 0,
          passedDoor = false;
        const model = actor(k);
        for (let step = 0; step < 280; step++) {
          if (Math.hypot(goal.x - u.x, goal.z - u.z) < 0.8) break;
          if (step % 5 === 0) waypoint = space.route(u, goal);
          const dx = waypoint.x - u.x,
            dz = waypoint.z - u.z;
          const f = 0.19 / Math.max(0.19, Math.hypot(dx, dz));
          space.move(u, dx * f, dz * f);
          const clearance = space.clearance(u);
          peak = Math.max(peak, clearance);
          const zDist = Math.abs(u.z - room.z);
          if (!tank) {
            if (zDist < room.half)
              assert.ok(u.x > room.x + 4.3 + u.radius - 0.001, spec.name + ' soll die Strasse nehmen');
            continue;
          }
          if (Math.abs(zDist - room.half) > 0.28) continue;
          model.position.set(u.x, u.y, u.z);
          model.rotation.y = Math.atan2(-dx, -dz);
          frame(model, { speed: spec.speed, stride: step * 0.19, clearance }, step * 0.1);
          const b = box(model);
          // The projected width includes the moving toes, guns and supports.
          assert.ok(b.max.x < room.x + 2.15 && b.min.x > room.x - 2.15, 'Kontakt mit einem Türpfeiler');
          assert.ok(b.max.y < world.ground(room.x, room.z) + 4.45, 'Kontakt mit dem Sturz');
          passedDoor = true;
        }
        assert.ok(peak > 0.42, spec.name + ' meldet die Engstelle');
        assert.ok(Math.hypot(goal.x - u.x, goal.z - u.z) < 0.81, spec.name + ' erreicht die Rückseite');
        if (tank) assert.ok(passedDoor);
      }
    },
    [1]
  );
});

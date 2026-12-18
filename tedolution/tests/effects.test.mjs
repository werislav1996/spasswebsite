import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const sandbox = { window: {}, console, performance, AbortController };
runInNewContext(readFileSync(new URL('../../assets/cast/three.min.js', import.meta.url), 'utf8'), sandbox);
globalThis.THREE = sandbox.window.THREE;
const { Vector3: V, Scene } = THREE;
const { body, link, advance, ragdoll } = await import('../effects/physics.js');
const { effects } = await import('../effects.js');
const { invader, animateInvader } = await import('../characters/invaders.js');
const { signatures } = await import('../effects/pyro.js');
const { createCombat } = await import('../combat.js');
const field = { ground: () => 0.38, obstacles: [] };
const gap = (j) =>
  j.a.clone().applyQuaternion(j.x.q).add(j.x.p).distanceTo(j.b.clone().applyQuaternion(j.y.q).add(j.y.p));
const make = (x, y, z) => body(new V(x, y, z), 0.12, new V(0, 0.26, 0), 1, new V(1, 0, 0), new V(2, 0, -0.5));

test('Gelenke übertragen Impulse und halten die Verbindung beim Bodenkontakt', () => {
  const x = make(0, 2, 0),
    y = make(0, 1.4, 0);
  const j = link(x, y, new V(0, 1.7, 0), 0.74);
  x.v.set(5, 1, 0);
  for (let i = 0; i < 105; i++) advance([x, y], [j], 1 / 60, field, 6);
  assert.ok(gap(j) < 0.025, 'Gelenkspalt ' + gap(j));
  assert.ok(y.p.x > 0.7);
  assert.ok(x.q.angleTo(y.q) < 0.81);
  for (const o of [x, y]) {
    const h = Math.abs(o.half.clone().applyQuaternion(o.q).y);
    assert.ok(o.p.y - h - o.radius >= 0.37);
  }
});
test('Türsturz blockiert Splitter nur zwischen Unterkante und Oberkante', () => {
  const x = make(0, 0.48, 0);
  x.v.setScalar(0);
  x.w.setScalar(0);
  const world = { ground: () => 0, obstacles: [{ x: 0, z: 0, w: 8, d: 8, h: 0.54, base: 3.5, overhead: 1 }] };
  for (let i = 0; i < 25; i++) advance([x], [], 1 / 60, world, 4);
  assert.ok(x.p.y < 0.41);
  x.p.y = 3.04;
  x.v.y = 9;
  for (let i = 0; i < 8; i++) advance([x], [], 1 / 60, world, 4);
  assert.ok(x.p.y < 3.13);
});
test('Ein fliegendes Teil prallt von der Mauer ab und bleibt auf deren Aussenseite', () => {
  const x = make(0, 1.9, 0);
  x.v.x = 13;
  const world = { ...field, obstacles: [{ x: 1, z: 0, w: 0.67, d: 2, h: 2.8 }] };
  let bounced = false;
  for (let i = 0; i < 55; i++) {
    advance([x], [], 1 / 60, world, 3);
    if (x.v.x < -0.03) bounced = true;
    assert.ok(x.p.x < 0.76);
  }
  assert.equal(bounced, true);
});
test('Alle 27 Gegner benutzen die tatsächlichen Knochen und überstehen Fall und Poolwechsel', () => {
  for (let kind = 0; kind < 27; kind++) {
    const model = invader(kind),
      j = model.userData.j;
    model.position.set(0, 0.38, -7);
    model.rotation.y = 1.15;
    animateInvader(model.userData, { speed: 3, stride: 0.51, phase: 1 }, 0.34, 0.016);
    const rig = ragdoll(model, new V(2, 2, -3), new V(2, 0.4, 2), () => 0.7);
    assert.ok(rig.bodies.length >= 8, kind + ' Glieder ' + rig.bodies.length);
    assert.equal(rig.links.length, rig.bodies.length - 1);
    for (let i = 0; i < 76; i++) {
      advance(rig.bodies, rig.links, 1 / 45, field, 5);
      rig.pose();
    }
    const separation = Math.max(...rig.links.map(gap));
    assert.ok(separation < model.userData.height * 0.12, 'Typ ' + kind + ' Verbindung ' + separation);
    for (const o of rig.bodies) {
      assert.ok(o.bone.matrixWorld.elements.every(Number.isFinite));
      assert.ok(o.p.y >= field.ground() - 0.05);
      assert.ok(o.p.distanceTo(model.position) < 19, 'Typ ' + kind + ' unplausibler Flug');
    }
    assert.equal(j.hips.matrixAutoUpdate, false);
    rig.release();
    assert.equal(j.hips.matrixAutoUpdate, true);
  }
});
test('Abgesprengte Platten nutzen echte Geometrie, Reparatur und Wiederbelebung stellen das Rig wieder her', () => {
  const effectsRoot = effects(new Scene()),
    sim = createCombat();
  const unit = sim.spawn(9, 0, -4),
    model = invader(9),
    other = invader(9);
  const cast = new Map([[unit, model]]),
    j = model.userData.j,
    options = { gore: true, effects: 1 };
  const update = () => effectsRoot.update(1 / 60, sim, field, cast, 2, options);
  assert.equal(model.userData.body.geometry, other.userData.body.geometry);
  unit.armor = 0;
  effectsRoot.event({ type: 'break', unit, x: 0, y: 1, z: -4 });
  update();
  assert.equal(effectsRoot.bodies.loose.length, 2);
  assert.ok(effectsRoot.bodies.loose[0].mesh.geometry.attributes.position.count > 8);
  assert.ok(j.shellL.scale.x < 0.001);
  assert.equal(other.userData.j.shellL.scale.x, 1);
  unit.armor = 1;
  update();
  assert.equal(j.shellL.scale.x, 1);
  unit.dead = true;
  effectsRoot.event({ type: 'death', unit, target: sim.player, x: 0, y: 1, z: -4, weapon: 13 });
  update();
  assert.ok(unit.ragdollPosition);
  assert.equal(j.hips.matrixAutoUpdate, false);
  unit.dead = false;
  update();
  assert.equal(j.hips.matrixAutoUpdate, true);
  assert.equal(j.shellL.scale.x, 1);
  unit.dead = true;
  effectsRoot.event({ type: 'death', unit, target: sim.player, x: 0, y: 1, z: -4 });
  update();
  cast.clear();
  update();
  assert.equal(j.hips.matrixAutoUpdate, true);
  assert.equal(j.shellR.scale.x, 1);
  effectsRoot.reset();
  assert.equal(effectsRoot.bodies.loose.length, 0);
});
test('Zwölf Mündungsprofile erzeugen endliche Matrizen. Feuer, Blitz und Rauch laufen vollständig aus', () => {
  const fx = effects(new Scene()),
    sim = createCombat(),
    unit = sim.player,
    cast = new Map();
  assert.equal(new Set(signatures.map((sig) => sig.join(','))).size, 12);
  for (let weapon = 0; weapon < 12; weapon++) {
    fx.event({ type: 'shot', unit, x: 0, y: 1.6, z: 0, tx: 0, ty: 1, tz: -14, weapon });
    fx.update(1 / 60, sim, field, cast, 1, { effects: 1 });
    const all = fx.draw.all;
    assert.ok(all.some((batch) => batch.count > 0));
    for (const batch of all) assert.ok(batch.instanceMatrix.array.every(Number.isFinite));
    fx.reset();
  }
  fx.event({ type: 'explode', unit, x: 0, y: 0.42, z: -4, radius: 5.4, weapon: 18 });
  fx.update(1 / 60, sim, field, cast, 2, { effects: 1 });
  assert.ok(fx.draw.all.filter((batch) => batch.count > 0).length >= 5);
  for (let i = 0; i < 161; i++) fx.update(1 / 30, sim, field, cast, 2, { effects: 1 });
  assert.ok(fx.draw.all.every((batch) => batch.count === 0));
});

test('Ted, Begleiter und Wachen behalten verbundene Glieder bis zur Wiederbelebung', async () => {
  const { soldier } = await import('../characters/armour.js');
  for (const kind of ['ted', 'martin', 'diana', 'lara', 'guard']) {
    const model = new THREE.Group(),
      mesh = soldier(kind);
    model.add(mesh);
    model.userData = { body: mesh, j: mesh.userData.joints, height: 2.12, kind };
    const fx = effects(new Scene()),
      sim = createCombat();
    const unit = kind === 'ted' ? sim.player : sim.spawn(kind, 0, 0);
    const cast = new Map([[unit, model]]),
      step = () => fx.update(1 / 60, sim, field, cast, 0, { effects: 1 });
    unit.dead = true;
    unit.armor = 0;
    fx.event({ type: 'break', unit, x: 0, y: 1, z: 0 });
    fx.event({ type: 'death', unit, x: 0, y: 1, z: 0, weapon: 7 });
    step();
    assert.equal(fx.bodies.loose.length, 1, kind);
    const { rig } = fx.bodies.dolls.get(unit);
    assert.ok(rig.bodies.length >= 14, kind);
    assert.equal(
      rig.links.length,
      rig.bodies.length - 1,
      kind + ' ' + rig.bodies.map((o) => o.bone.name).join(' ')
    );
    for (let i = 0; i < 160; i++) step();
    assert.ok(unit.ragdollPosition.y >= 0.37);
    assert.ok(
      rig.links.every((j) => gap(j) < 0.15),
      kind
    );
    unit.dead = false;
    step();
    assert.ok(rig.bodies.every((o) => o.bone.matrixAutoUpdate));
    assert.equal(unit.ragdollPosition, undefined);
    fx.reset();
  }
});

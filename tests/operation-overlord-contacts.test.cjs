// Workshop measurements in mm on the actual Three.js meshes, without a WebGL context.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

let weaponModel, mountShape, disposeWeaponModels, weapons, Vector3;
before(async () => {
  global.window = {};
  require('../assets/cast/three.min.js');
  ({ Vector3 } = window.THREE);
  ({ weapons } = await import('../operation-overlord/weapons.js'));
  ({ weaponModel, mountShape, disposeWeaponModels } = await import('../operation-overlord/weapon-models.js'));
});
after(() => {
  disposeWeaponModels();
  delete global.window;
});

function distance(gun, hand, part, x, y, z) {
  const mesh = gun.getObjectByName(part);
  const point = new Vector3(x, y, z).applyQuaternion(mesh.quaternion).add(mesh.position);
  return gun.getObjectByName(hand + '-hand').position.distanceTo(point);
}

test('hands and sleeves stay connected and recover the original grips on every model', () => {
  assert.equal(Object.keys(weapons).length, 19);
  for (const { id, feed } of Object.values(weapons)) {
    const gun = weaponModel(id);
    for (let i = 0; i <= 100; i++) {
      const progress = i / 100;
      gun.pose(feed === 'throw' ? { toss: progress } : { ammo: 0, reserve: 3, reload: progress });
      for (const [j, side] of ['right', 'left'].entries()) {
        const hand = gun.getObjectByName(side + '-hand'), sleeve = gun.getObjectByName(side + '-sleeve');
        const wrist = sleeve.position.clone().sub(hand.position).applyQuaternion(hand.quaternion.clone().invert());
        assert.ok(Math.abs(wrist.x - (j ? -34 : 34)) < 1e-6 && wrist.z >= 41.99 && wrist.z < 43.01, id);
        if (i === 100 && feed !== 'throw')
          assert.ok(hand.position.distanceTo(new Vector3(...gun.contacts[j])) < 1e-6, id);
      }
    }
    gun.dispose();
  }
});

test('magazines seat before the correct hand takes the moving handle', () => {
  for (const [id, side, x, y, z] of [
    ['thompson', 'right', 46, 6, -432], ['mp40', 'left', -46, 5, -432],
    ['carbine', 'right', 39, 7, -425], ['bar', 'left', -48, 7, -516],
    ['g43', 'left', -43, 7, -470], ['flak', 'right', 206, 42, -325],
  ]) {
    const gun = weaponModel(id);
    const pack = gun.getObjectByName('pack'), bolt = gun.getObjectByName('bolt');
    const seated = pack.position.clone();
    gun.pose({ reload: .42 });
    assert.ok(pack.position.distanceTo(seated) > 250, id);
    gun.pose({ reload: .72 });
    assert.ok(pack.position.distanceTo(seated) < .01 && !bolt.position.z, id);
    for (const reload of [.79, .81, .83, .87, .91, .94]) {
      gun.pose({ reload });
      assert.ok(distance(gun, side, 'bolt', x, y, z) < 1, id);
      if (reload === .83) assert.ok(bolt.position.z > 49, id);
    }
    gun.dispose();
  }
});

test('open pistols stay locked through insertion and close once, partial reloads stay shut', () => {
  for (const id of ['colt', 'p38']) {
    const gun = weaponModel(id);
    const bolt = gun.getObjectByName('bolt');
    let previous = 32;
    for (let i = 0; i <= 200; i++) {
      const reload = i / 200;
      gun.pose({ reload, ammo: 0 });
      assert.ok(bolt.position.z <= previous, id);
      previous = bolt.position.z;
      if (reload <= .72) assert.equal(previous, 32);
      if (reload >= .80) assert.equal(previous, 0);
      gun.pose({ reload, ammo: 2 });
      assert.equal(bolt.position.z, 0);
    }
    gun.dispose();
  }
});

test('the Garand clip is aligned above the receiver before seating, then the action closes', () => {
  const gun = weaponModel('garand'), pack = gun.getObjectByName('pack'), bolt = gun.getObjectByName('bolt');
  let last = Infinity;
  for (const reload of [.44, .49, .54, .59, .64, .69]) {
    gun.pose({ ammo: 0, reload });
    assert.ok(pack.visible && pack.position.y < last && bolt.position.z === 91);
    assert.equal(Math.abs(pack.position.x), 0);
    assert.equal(pack.position.z, -475);
    assert.ok(distance(gun, 'left', 'pack', 0, 40, 0) < 35);
    last = pack.position.y;
  }
  gun.pose({ ammo: 0, reload: .77 });
  assert.ok(!pack.visible && bolt.position.z === 0);
  gun.dispose();
});

test('both bolt rifles lift, draw and lock in one firing interval, keeping contact into a reload', () => {
  for (const id of ['k98', 'springfield']) {
    const gun = weaponModel(id), bolt = gun.getObjectByName('bolt');
    const def = weapons[id], z = id === 'k98' ? -396 : -394;
    for (const fps of [30, 60, 120]) {
      let maximum = 0;
      for (let i = 0; i <= Math.ceil(fps * def.delay); i++) {
        const shotAge = i / fps, u = shotAge / def.delay;
        gun.pose({ shotAge, ammo: 4 });
        if (u >= .17 && u <= .81) assert.ok(distance(gun, 'right', 'bolt', 60, -23, z) < 1, id);
        if (bolt.position.z > 0) assert.ok(bolt.rotation.z > .8, id);
        maximum = Math.max(maximum, bolt.position.z);
      }
      assert.equal(maximum, 112);
      assert.equal(bolt.rotation.z, 0);
      assert.equal(bolt.position.z, 0);
    }
    for (const reload of [0, .01, .065, .14, .26, .4, .69]) {
      gun.pose({ shotAge: .5 * def.delay + def.reload * reload, reload, ammo: 4 });
      assert.equal(bolt.position.z, 112);
      assert.ok(distance(gun, 'right', 'bolt', 60, -23, z) < 1, id);
    }
    gun.dispose();
  }
});

test('belts advance around the bend, respect short reserves and use separate lid and handle grips', () => {
  for (const [id, mount, length, x, z] of [
    ['mg34', null, 144, 75, -404], ['mg42', null, 144, 78, -400],
    ['mg42', 'nest', 144, 78, -400], ['m1919', 'bridge', 386 * .54, 88, -248],
    ['m2', 'rear', 669 * .54, 119, -485],
  ]) {
    const gun = mount ? mountShape(mount).gun : weaponModel(id);
    const pack = gun.getObjectByName('pack'), cover = gun.getObjectByName('cover');
    const vertex = i => pack.getVertexPosition(i, new Vector3()).applyQuaternion(pack.quaternion).add(pack.position);
    const stride = pack.geometry.attributes.position.count / 17;
    const delay = weapons[id].delay;
    gun.pose({ contact: 1, ammo: 16 });
    const start = vertex(stride), bend = vertex(7 * stride);
    const one = pack.geometry.drawRange.count / 16;
    let last = start.x;
    for (let i = 0; i <= 20; i++) {
      gun.pose({ contact: 1, ammo: 15, shotAge: i * delay / 20, kick: 1 - i / 60 });
      if (!i) assert.ok(vertex(0).distanceTo(start) < .01 && vertex(6 * stride).distanceTo(bend) < .01, id);
      assert.ok(vertex(0).x >= last, id);
      last = vertex(0).x;
    }
    assert.ok(last - start.x > 14 && gun.getObjectByName('bolt').position.z <= 6, id);
    gun.pose({ contact: 1, ammo: 0 });
    assert.ok(!pack.visible);
    for (const reload of [.2, .26, .69, .75, .79]) {
      gun.pose({ contact: 1, ammo: 1, reserve: 3, reload });
      assert.ok(distance(gun, 'left', 'cover', 0, 12, length - 8) < 20, id);
      assert.equal(pack.geometry.drawRange.count, one * (reload < .42 ? 1 : 4));
    }
    gun.pose({ contact: 1, ammo: 1, reserve: 3, reload: .88 });
    assert.ok(!cover.rotation.x && distance(gun, 'right', 'bolt', x, -8, z) < 1, id);
    gun.dispose();
  }
});

test('launcher rounds move from the support hand into the rear of the tube', () => {
  for (const id of ['bazooka', 'schreck']) {
    const gun = weaponModel(id), pack = gun.getObjectByName('pack');
    for (const reload of [.17, .32, .43, .55, .65]) {
      gun.pose({ ammo: 0, reload });
      assert.ok(pack.visible && distance(gun, 'left', 'pack', 0, 0, 58) < 48, id);
      if (reload === .43) assert.ok(pack.position.z > 270 && !pack.position.x && !pack.position.y, id);
    }
    gun.pose({ ammo: 0, reload: .79 });
    assert.ok(pack.position.z < -180, id);
    gun.dispose();
  }
});

test('the left hand takes the ring or cap and neither reappears on the released grenade', () => {
  for (const id of ['mk2', 'stick']) {
    const hand = weaponModel(id), world = weaponModel(id, false);
    const pin = hand.getObjectByName('bolt');
    const centre = id === 'mk2' ? [-21, 56, 11] : [0, -137, 0];
    for (const toss of [.45, .53, .59, .65, .72]) {
      hand.pose({ toss });
      assert.ok(distance(hand, 'left', 'bolt', ...centre) < 1 && pin.visible, id);
    }
    assert.ok(pin.position.length() > 100, id);
    hand.pose({ toss: 1 });
    assert.ok(!pin.visible && hand.getObjectByName('body').parent.visible, id);
    if (id === 'mk2') assert.ok(hand.getObjectByName('pack').visible);
    hand.pose({ toss: 1, released: true });
    assert.ok(!hand.getObjectByName('body').parent.visible, id);
    world.pose({ toss: 1, released: true });
    assert.ok(world.getObjectByName('body').parent.visible && !world.getObjectByName('bolt').visible, id);
    if (id === 'mk2') assert.ok(!world.getObjectByName('pack').visible);
    hand.pose({ toss: 0 });
    assert.ok(pin.visible && pin.position.length() === 0, id);
    hand.dispose();
    world.dispose();
  }
});

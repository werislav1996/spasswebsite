import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createCombat, weapons } from '../combat.js';
import { input } from '../input.js';
import { exportObstacles } from '../world/export-obstacles.mjs';
import { defaults, profile } from '../storage.js';

const sandbox = { window: {}, AbortController, performance, console };
runInNewContext(readFileSync(new URL('../../assets/cast/three.min.js', import.meta.url), 'utf8'), sandbox);
const T = (globalThis.THREE = sandbox.window.THREE);
const { createModel, pose, resetPose } = await import('../characters.js');
const dt = 1 / 60;
const near = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, a + ' / ' + b);

// Nur die Felltextur braucht ein Canvas. Das Skelett und die Gelenke kommen aus dem Spiel.
function createTed() {
  const previous = globalThis.document;
  const empty = () => {};
  const ctx = new Proxy({}, { get: (o, key) => o[key] ?? empty });
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  try {
    return createModel('ted');
  } finally {
    if (previous) globalThis.document = previous;
    else delete globalThis.document;
  }
}

// Wie im Renderer wird das aufwendige Modell vor einem neuen Einsatz zurückgesetzt.
let rig;
function ted() {
  rig ??= createTed();
  rig.position.set(0, 0, 0);
  rig.rotation.set(0, 0, 0);
  rig.scale.set(1, 1, 1);
  resetPose(rig);
  return rig;
}

function trace(hz, roll, change) {
  const s = createCombat(),
    p = s.player,
    model = ted(),
    base = model.userData.j.base;
  const frames = [];
  let degrees = 0;
  for (let i = 0; i < Math.ceil(0.55 * hz); i++) {
    // Bei 30 Hz endet die Aktion auf einem halben Bild. Danach gilt wieder die freie Eingabe.
    const h = Math.min(1 / hz, 0.55 - i / hz);
    const switched = change && i >= Math.round((16 * hz) / 60);
    const sprint = switched ? !roll : roll;
    s.step(h, { mx: roll ? 0 : 1, mz: roll ? -1 : 0, sprint, dodge: i === 0 });
    const prev = base.quaternion.clone();
    pose(model, p, s.time, h);
    const angle = (prev.angleTo(base.quaternion) * 180) / Math.PI;
    if (roll) assert.ok(angle <= (360 * h) / 0.55 + 2, hz + ' Hz, Bild ' + (i + 1) + ', ' + angle + '°');
    degrees += angle;
    frames.push({
      rotation: base.quaternion.clone(),
      offset: base.position.clone(),
      position: new T.Vector3(p.x, p.y, p.z),
      phase: p.dodge,
    });
    if (i + 1 < Math.ceil(0.55 * hz)) assert.ok(p.dodge > 0);
  }
  assert.equal(p.dodge, 0);
  assert.ok(!p.dodgeKind);
  if (roll) near(degrees, 360, 0.01);
  else assert.ok(degrees < 90, 'Ein Seitenschritt darf keine Rolle werden');
  return frames;
}

for (const hz of [30, 60, 120]) {
  for (const roll of [true, false]) {
    test(
      hz +
        ' Hz · ' +
        (roll ? 'Sprint loslassen beendet die Rolle nicht' : 'Sprint macht aus dem Schritt keine Rolle'),
      () => {
        const reference = trace(hz, roll, false),
          changed = trace(hz, roll, true);
        for (const [i, a] of reference.entries()) {
          const b = changed[i];
          near(a.phase, b.phase);
          near(a.rotation.angleTo(b.rotation), 0);
          near(a.offset.distanceTo(b.offset), 0);
          near(a.position.distanceTo(b.position), 0);
        }
      },
    );
  }
}

test('Diagonale Rolle bleibt bei Kameradrehung, Feuer und Schulterwechsel auf ihrer Weltachse', () => {
  const s = createCombat({ loadout: { primary: 7 } }),
    straight = createCombat(),
    p = s.player,
    model = ted();
  const base = model.userData.j.base;
  for (let i = 0; i < 33; i++) {
    const yaw = 0.4 + i * 0.08;
    s.step(dt, {
      mx: 1,
      mz: -1,
      yaw,
      sprint: i < 6 || i > 20,
      dodge: !i,
      fire: (i >= 8 && i < 19) || i === 32,
      aim: i === 32,
    });
    straight.step(dt, { mz: -1, sprint: true, dodge: !i });
    near(p.yaw, yaw);
    near(p.x, -p.z);
    near(Math.hypot(p.x, p.z), -straight.player.z);
    assert.equal(p.shotSerial, i === 32 ? 1 : 0);
    if (i === 32) assert.ok(p.aim);
    model.position.set(p.x, p.y, p.z);
    model.rotation.y = p.yaw;
    model.scale.x = i < 13 ? 1 : -1;
    pose(model, p, s.time, dt);
    base.updateWorldMatrix(true, false);
    // Die obere Körperachse kippt in Laufrichtung, auch bei gespiegeltem Modell.
    const up = new T.Vector3(0, 1, 0).transformDirection(base.matrixWorld);
    const angle = 2 * Math.PI * p.dodge;
    near(up.y, Math.cos(angle));
    near(up.x, Math.sin(angle) * Math.SQRT1_2);
    near(up.z, -up.x);
    const pivot = new T.Vector3(0, 1, 0).applyMatrix4(base.matrixWorld);
    assert.ok(Math.hypot(pivot.x - p.x, pivot.z - p.z) < 0.05, 'Der Körper verschiebt sich doppelt');
  }
});

test('Gamepad mit automatischem Sprint wechselt um 0,91 nur ausserhalb der Aktion den Typ', (t) => {
  const buttons = [],
    pad = { axes: [0, 0, 0, 0], buttons: [{ pressed: true }] };
  const element = { classList: { toggle() {}, remove() {} }, style: {}, dataset: {}, setAttribute() {} };
  const touch = { append: (b) => buttons.push(b), querySelectorAll: () => buttons };
  const globals = {
    document: {
      getElementById: (id) => (id === 'touch' ? touch : element),
      createElement: () => ({ ...element }),
      addEventListener() {},
    },
    navigator: { getGamepads: () => [pad] },
    innerHeight: 390,
    matchMedia: () => ({ matches: false }),
    addEventListener() {},
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  const controls = input(defaults, { unlock() {} });
  controls.enable(true);
  for (const roll of [true, false]) {
    const s = createCombat(),
      model = ted();
    for (let i = 0; i < 32; i++) {
      const sprint = i % 2 === 0 ? roll : !roll;
      pad.axes[1] = sprint ? -0.911 : i % 4 < 2 ? -0.91 : -0.909;
      pad.buttons[0].pressed = !i;
      controls.poll(dt);
      const cmd = controls.read(dt, s.player);
      assert.equal(cmd.sprint, sprint);
      s.step(dt, cmd);
      pose(model, s.player, s.time, dt);
      assert.equal(model.userData.clip, roll ? 34 : 33);
    }
  }
});

test('Schutz bis 86 %, erneute Auslösung nach 0,92 s und kein Auslösen durch Halten', () => {
  const s = createCombat(),
    p = s.player,
    v = s.spawn(0, 4, -2);
  v.stun = 10;
  for (let i = 0; i <= 92; i++) {
    s.step(0.01, { dodge: i === 0 || i === 90 || i === 92 });
    if (i === 46 || i === 47) {
      s.damage(p, v, 25);
      assert.equal(p.armor, i === 46 ? 3 : 2);
      assert.equal(p.counter, 0);
    }
    assert.equal(p.dodge > 0, i < 54 || i === 92, 'Schritt ' + i);
  }
  for (let i = 0; i < 65; i++) s.step(dt, { dodge: true });
  assert.equal(p.dodge, 0);
});

for (const [blade, held] of [
  [12, false],
  [12, true],
  [17, true],
]) {
  const name = weapons[blade].name + (held ? ' mit gehaltenem Sprint' : ' nach Loslassen');
  test(name + ' · Konter am Rollenende trifft genau einmal mit Faktor 2,3', () => {
    const events = [],
      s = createCombat({ loadout: { blade }, emit: (e) => events.push(e) }),
      p = s.player;
    const source = s.spawn(0, 1, 0),
      target = s.spawn(24, 3, -4.8),
      model = ted();
    for (const u of s.units) if (u !== p) u.stun = 10;
    target.armor = 0;
    for (let i = 0; i < 33; i++) {
      const yaw = (-Math.min(i / 16, 1) * Math.PI) / 2;
      const sprint = held || i < 16;
      s.step(dt, { mz: sprint ? -1 : 0, dodge: !i, sprint, yaw, melee: i >= 28 });
      if (i === 6 || i === 7) {
        s.damage(p, source, 25, { melee: true });
        near(p.counter, 1.35 - (i - 6) * dt);
      }
      if (i < 32) assert.equal(p.melee, 0);
      model.position.set(p.x, p.y, p.z);
      model.rotation.y = p.yaw;
      pose(model, p, s.time, dt);
    }
    assert.equal(events.filter((e) => e.type === 'evade').length, 1);
    assert.equal(p.dodge, 0);
    assert.ok(p.melee > 0 && p.swing.riposte);
    assert.equal(p.counter, 0);
    const at = model.userData.j.base.getWorldPosition(new T.Vector3());
    const start = events.find((e) => e.type === 'melee');
    assert.equal(start.target, target);
    near(at.x, start.x);
    near(at.z, start.z);
    for (let i = 0; i < 12; i++) s.step(dt, { melee: true });
    const { damage, combo } = weapons[p.blade];
    near(target.maxHp - target.hp, damage * combo[0].scale * 2.3);
    near(p.x, start.x);
    assert.equal(source.hp, source.maxHp);
    for (let i = 0; i < 30; i++) s.step(dt, { melee: true });
    near(target.maxHp - target.hp, damage * (2.3 * combo[0].scale + combo[1].scale));
  });
}

test('Ein nicht verwendeter Konter verfällt nach 1,35 s', () => {
  const s = createCombat(),
    p = s.player,
    source = s.spawn(0, 2, -1);
  source.stun = 10;
  s.step(dt, { dodge: true, mx: -1 });
  s.damage(p, source, 10, { melee: true });
  for (let i = 0; i < 80; i++) s.step(dt);
  near(p.counter, dt);
  s.step(dt);
  near(p.counter, 0);
  s.step(dt, { melee: true });
  assert.equal(p.swing.riposte, false);
});

test('Ausweichen bricht Magazinwechsel, Energieladung und Hammerschlag ab', () => {
  for (const action of ['reload', 'charge', 'hammerCharge']) {
    const s = createCombat({ loadout: { primary: action === 'charge' ? 3 : 0, blade: 13 } });
    const p = s.player;
    if (action === 'reload') p.rounds[0]--;
    s.step(dt, {
      reload: action === 'reload',
      fire: action === 'charge',
      melee: action === 'hammerCharge',
      aim: true,
    });
    assert.ok(p[action] > 0);
    s.step(dt, { dodge: true, sprint: true, mz: -1 });
    assert.equal(p[action], 0);
    for (let i = 0; i < 36; i++) s.step(dt);
    assert.equal(p.melee, 0);
    assert.equal(p.shotSerial, 0);
    if (action === 'reload') assert.equal(p.ammo, weapons[0].mag - 1);
  }
});

test('Tod, altes Profil, Kontrollpunkt und Modellneustart verwerfen die laufende Rolle', () => {
  const s = createCombat(),
    p = s.player,
    model = ted(),
    base = model.userData.j.base;
  const old = {
    chapter: 0,
    index: 0,
    difficulty: 1,
    seconds: 5,
    state: { squad: [{ kind: 'ted', hp: 82, x: 4, z: -7, primary: 7, blade: 13, weapon: 7 }] },
  };
  const account = profile({
    getItem: (k) => k === 'tedolution.v1' && JSON.stringify({ version: 1, checkpoint: old }),
  });
  s.step(0.2, { dodge: true, sprint: true, mz: -1 });
  pose(model, p, s.time, dt);
  assert.ok(base.position.length() > 0.1);
  const saved = s.snapshot();
  for (const key of ['dodge', 'dodgeKind', 'rollX', 'rollZ', 'dodgeCD', 'counter'])
    assert.ok(!(key in saved.squad[0]));
  const restart = createCombat();
  assert.equal(restart.restore(saved), true);
  assert.equal(restart.player.dodge, 0);
  assert.equal(s.restore(account.data.checkpoint.state), true);
  assert.deepEqual([p.hp, p.x, p.z, p.weapon, p.blade], [82, 4, -7, 7, 13]);
  assert.equal(p.dodge, 0);
  assert.ok(!p.dodgeKind);
  resetPose(model);
  near(base.quaternion.angleTo(new T.Quaternion()), 0);
  near(base.position.length(), 0);
  s.step(dt, { dodge: true, sprint: true, mx: 1 });
  assert.ok(p.dodge > 0, 'Beim Neustart fehlt die erste Eingabe');
  s.step(0.25);
  s.step(0.23);
  assert.ok(p.dodge > 0.86);
  s.damage(p, s.spawn(0, 1, -6), 1000);
  assert.ok(p.dead);
  assert.equal(p.dodge, 0);
  assert.ok(!p.dodgeKind);
});

test('Kameradrehung über die Rückansicht reisst das Becken auf keiner Schulter herum', () => {
  for (const side of [-1, 1])
    for (const cross of [2.5, 30.5]) {
      const model = ted(),
        hips = model.userData.j.hips;
      model.scale.x = side;
      const s = createCombat({ loadout: { primary: 7, blade: 13 } });
      let prev;
      for (let i = 0; i <= 33; i++) {
        const yaw = Math.PI + (i - cross) * 0.04;
        if (i) s.step(dt, { yaw, sprint: true, dodge: i === 1, mz: -1 });
        model.rotation.y = yaw;
        pose(model, s.player, s.time, dt);
        const q = hips.getWorldQuaternion(new T.Quaternion());
        if (prev) assert.ok(prev.angleTo(q) < (70 * Math.PI) / 180, 'Becken kippt bei Bild ' + i);
        prev = q;
      }
    }
});

test('Stützhand bleibt bei freier Kamera an der Metallkante, beide Stiefel kommen darüber', () => {
  const [obstacles] = exportObstacles((w) => w.obstacles, [0]);
  const b = obstacles.find((o) => o.x === -10 && o.z === -14);
  for (const side of [-1, 1]) {
    const s = createCombat({ obstacles, loadout: { primary: 7, blade: 13 } });
    const p = s.player,
      model = ted(),
      j = model.userData.j;
    model.scale.x = side;
    s.space.place(p, -10, -11.5);
    let hand,
      contacts = 0,
      over = 0;
    for (let i = 0; i < 120; i++) {
      s.step(dt, { mz: -0.5, yaw: i * 0.01, device: 'touch', slot: side === 1 ? 0 : 2 });
      model.position.set(p.x, p.y, p.z);
      model.rotation.y = p.yaw;
      pose(model, p, s.time, dt);
      if (p.vault >= 0.12 && p.vault < 0.25) {
        const palm = j.fistL.getWorldPosition(new T.Vector3());
        hand ??= palm;
        assert.ok(hand.distanceTo(palm) < 0.01);
        assert.ok(Math.abs(palm.x - b.x) < b.w / 2 && Math.abs(palm.y - b.h) < 0.1);
        assert.ok(Math.abs(palm.z - b.z - b.d / 2) < 0.1);
        contacts++;
      }
      if (Math.abs(p.z - b.z) < b.d / 2 + p.radius) {
        for (const boot of [j.bootL, j.bootR]) assert.ok(boot.getWorldPosition(new T.Vector3()).y > b.h);
        over++;
      }
      if (p.landing) break;
    }
    assert.ok(contacts >= 5 && over > 10 && p.landing);
    near(j.base.position.length(), 0);
    near(j.base.quaternion.angleTo(new T.Quaternion()), 0);
  }
});

test('The supporting boot stays planted during a quick change of direction', () => {
  const model=createTed();
  const s={id:41, x:0, z:0, yaw:0, speed:3, stride:.395, vx:0, vz:-3};
  pose(model,s,0,.5);
  const foot=model.userData.contacts[1], scale=model.userData.body.scale.y;
  const start={x:foot.x*scale,z:foot.z*scale};
  s.stride+=.05; s.x+=.05; s.vx=3; s.vz=0;
  pose(model,s,1/60,1/60);
  near(foot.x*scale+s.x,start.x);
  near(foot.z*scale+s.z,start.z);
  s.dodge=.5;
  pose(model,s,2/60,1/60);
  assert.equal(foot.anchor,null);
});

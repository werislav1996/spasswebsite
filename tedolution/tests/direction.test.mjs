import test from 'node:test';
import assert from 'node:assert/strict';
import { cameraMotion, clearance } from '../camera-motion.js';
import { soundField, surfaceSound, entranceSound } from '../acoustics.js';
import { weaponSound } from '../soundscape.js';
import { composeBoss, entrancePose, entranceSounds } from '../entrance.js';
import { enemies, weapons } from '../combat/arsenal.js';
import { createSpace } from '../combat/space.js';
import { profile } from '../storage.js';

const p = Object.freeze({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, height: 2.25, kind: 'ted' });
test('Dauerfeuer bleibt begrenzt und die Kamera kehrt ohne Drift zurück', () => {
  const m = cameraMotion();
  for (let j = 1; j <= 60 * 12; j++) {
    m.event({ type: 'shot', weapon: 6, recoil: 0.026, unit: p, shotSerial: j }, p);
    const { pitch } = m.update(1 / 60);
    assert.ok(pitch > 0 && pitch < 0.03);
  }
  m.update(1);
  assert.equal(m.update(0).pitch, 0);
  m.event({ type: 'shot', weapon: 0, recoil: 0.019, unit: p }, p);
  assert.ok(Object.values(m.update(0.01, 0)).every((x) => x === 0));
  assert.ok(m.update(0.01, 0.7).pitch > 0);
  m.reset();
  assert.ok(Object.values(m.update(0)).every((x) => x === 0));
});
test('Erschütterung, Pegel und Panorama folgen dem Einschlag, auch bei eigenen Geschossen', () => {
  const at = (x) => ({ type: 'explode', x, y: 0, z: 0, radius: 4, unit: p });
  const pulse = (x) => {
    const m = cameraMotion();
    m.event(at(x), p);
    return m.update(0.02).pitch;
  };
  assert.ok(pulse(2) > 10 * pulse(28));
  assert.ok(soundField(at(2), p).gain > soundField(at(25), p).gain);
  assert.ok(soundField(at(-5), p).pan < -0.8);
  assert.ok(soundField(at(-5), { ...p, yaw: Math.PI }).pan > 0.8);
  assert.equal(soundField({ ...at(-5), type: 'shot' }, p).pan, 0);
  assert.ok(soundField({ type: 'warn', unit: { x: -42 }, target: p }, p).gain >= 0.76);
});
test('Die Ecke am Lauf wird auf der richtigen Schulter erkannt', () => {
  const s = createSpace([{ x: 0.78, z: -0.84, w: 0.4, d: 0.24, h: 2.55 }]);
  assert.ok(clearance(s, p, 1) < 0.7);
  assert.equal(clearance(s, p, -1), 2.1);
  assert.ok(clearance(s, { ...p, yaw: Math.PI }, 1) > 2);
  assert.ok(clearance(createSpace([{ x: 0, z: -0.6, w: 3, d: 0.35, h: 3 }]), p, -1) < 0.5);
});
test('Alte Profile behalten ihre Ausrüstung und erhalten einen eigenen Regler für Erschütterungen', () => {
  for (const [shake, expected] of [
    [undefined, 0.7],
    [-1, 0.7],
    [2, 0.7],
    [0, 0],
    [0.35, 0.35],
  ]) {
    const store = {
      getItem: () =>
        JSON.stringify({ version: 1, gear: { primary: 7 }, options: { shake, sensitivity: 1.4 } }),
    };
    const a = profile(store).data;
    assert.equal(a.options.shake, expected);
    assert.equal(a.options.sensitivity, 1.4);
    assert.equal(a.gear.primary, 7);
  }
});
function audioTrace(fn) {
  const calls = [];
  const tone = (a, b, t, v, w = 'sine', delay = 0) => {
    assert.ok(a > 0 && b > 0 && t > 0 && v > 0 && delay >= 0);
    assert.ok([a, b, t, v, delay].every(Number.isFinite));
    calls.push([a, b, t, v, w, delay]);
  };
  fn(tone, (a, b, t, v, d) => tone(a, b, t, v, 'noise', d), 'brass');
  assert.ok(calls.length);
  return JSON.stringify(calls);
}
test('18 unterscheidbare Klangfolgen, sechs Materialklänge und kein vorprogrammierter Treffer beim Ausholen', () => {
  const keys = weapons.map((q, i) => {
    const type = i < 12 ? 'shot' : 'contact';
    if (i >= 12) {
      const swing = JSON.parse(audioTrace((...a) => weaponSound({ type: 'melee', combo: 0 }, i, ...a)));
      assert.ok(swing.every((s) => s[5] === 0));
    }
    return audioTrace((...a) => weaponSound({ type, combo: 0, finisher: -1 }, i, ...a));
  });
  assert.equal(new Set(keys).size, 18);
  const hits = ['chitin', 'metal', 'stone', 'flesh', 'shield', 'core'].map((material) =>
    audioTrace((...a) => surfaceSound({ type: 'hit', material, force: 0.95 }, ...a))
  );
  assert.equal(new Set(hits).size, 6);
});
test('Jeder Boss kommt auf seiner Kampfposition an und alle Tonmarken liegen im Film', () => {
  for (const kind of [24, 25, 26]) {
    const b = Object.freeze({ kind, x: 0, y: 0, z: -82, yaw: Math.PI, height: enemies[kind].height });
    for (const [f, cue] of entranceSounds[kind]) {
      assert.ok(f > 0 && f < 1);
      audioTrace((...a) => entranceSound(cue, ...a));
    }
    for (const aspect of [1366 / 768, 667 / 375, 390 / 844]) {
      const finite = (...args) => assert.ok(args.every(Number.isFinite));
      const c = { position: { set: finite }, lookAt: finite, aspect };
      for (let i = 0; i <= 267; i++) {
        composeBoss(c, b, i / 267);
        assert.ok(c.fov > 20 && c.fov < 110);
      }
    }
    const finish = entrancePose(b, 1);
    for (const k of ['x', 'y', 'z', 'yaw']) assert.ok(Math.abs(finish[k] - b[k]) < 1e-6);
    if (kind === 25) {
      assert.ok(entrancePose(b, 0).y < -4 && entrancePose(b, 0.6).y > 0);
      assert.ok(entrancePose(b, 0.11).x > 17);
    }
  }
});

test('A thin doorpost between body and barrel blocks the correct side', () => {
  for(const hand of [-1,1]){
    const space=createSpace([{x:hand*.345,z:-.78,w:.09,d:.15,h:2.5}]);
    assert.ok(clearance(space,p,hand)<.7);
    assert.equal(clearance(space,p,-hand),2.1);
  }
});

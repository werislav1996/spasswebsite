import test from 'node:test';
import assert from 'node:assert/strict';
import { createCombat } from '../combat.js';
import { startMission } from '../mission.js';
import { exportObstacles } from '../world/export-obstacles.mjs';
import { cameraMotion } from '../camera-motion.js';

const [landing] = exportObstacles((world) => world.obstacles, [0]);
const dt = 1 / 60;
const forward = { mz: -0.5, device: 'touch' };
const barrier = { x: 0, z: -2, w: 5.12, d: 1.15, h: 1.15, metal: 1 };
const wall = { ...barrier, z: -3.55, d: 0.1, h: 4 };

function scene(obstacles = [{ ...barrier }]) {
  const log = [];
  const s = createCombat({
    obstacles,
    loadout: { primary: 7, blade: 13 },
    emit: (e) => {
      if (e.unit.kind === 'ted') log.push({ ...e, feet: e.unit.y, phase: e.unit.vault });
    },
  });
  // Isolate the action priority from allied shots killing the finisher target.
  for (const ally of s.squad.slice(1)) ally.stun = 20;
  return { s, p: s.player, log };
}
function approach(s, input = forward) {
  for (let i = 0; i < 120 && !s.player.vault; i++) s.step(dt, input);
  assert.ok(s.player.vault, 'Absprung fehlt');
}
function finish(s, input = {}) {
  const p = s.player;
  for (let i = 0; i < 120 && p.vault; i++) {
    const { x, z } = p;
    s.step(dt, input);
    assert.ok(Math.hypot(p.x - x, p.z - z) <= 6.7 * dt + 0.01);
    assert.equal(s.space.contact(p.x, p.z, p.radius, p.y), null);
  }
  assert.equal(p.vault, 0);
  assert.equal(p.y, s.ground(p.x, p.z));
}

for (const hz of [30, 60, 120]) {
  test('Die Landung · Überquerung bei ' + hz + ' Hz bleibt in der Spur und im Tempo', () => {
    for (const strength of [0.5, 1, 0.39, 0.4, 0.41]) {
      const { s, p, log } = scene(landing);
      s.space.place(p, -10, -11.5);
      let starts = 0,
        ends = 0,
        start = 0;
      for (let i = 0; i < 3 * hz; i++) {
        const { x, z, vault } = p;
        s.step(1 / hz, { ...forward, mz: -strength });
        if (!vault && p.vault) {
          starts++;
          start = i;
        }
        assert.ok(Math.abs(p.x + 10) < 0.02, 'seitlicher Sprung bei ' + strength);
        assert.ok(Math.hypot(p.x - x, p.z - z) <= 6.7 / hz + 0.01, 'zu schnell bei ' + strength);
        assert.equal(s.space.contact(p.x, p.z, p.radius, p.y), null);
        if (Math.abs(p.z + 14) < 0.575 + p.radius) assert.ok(p.y >= 1.15);
        if (vault && !p.vault) {
          ends++;
          assert.ok(Math.abs((i + 1 - start) / hz - 0.67) <= 1 / hz);
          assert.ok(p.z < -14.575 - p.radius);
          assert.equal(p.lift, 0);
        }
      }
      const expected = Number(strength > 0.4);
      assert.deepEqual([starts, ends], [expected, expected]);
      if (!expected) assert.ok(p.z >= -13.425 + p.radius);
      const contacts = log.filter((e) => e.type === 'vaultContact');
      const landings = log.filter((e) => e.type === 'land');
      assert.equal(contacts.length, expected);
      assert.equal(landings.length, expected);
      if (expected) {
        assert.equal(contacts[0].material, 'metal');
        assert.ok(contacts[0].phase > 0 && contacts[0].y === 1.15);
        assert.equal(landings[0].feet, 0);
        assert.equal(landings[0].phase, 0);
        assert.ok(log.indexOf(contacts[0]) < log.indexOf(landings[0]));
        assert.ok(!log.some((e) => e.type === 'step' && (e.phase || e.z === landings[0].z)));
      }
    }
  });
}

test('Schräger Anlauf und Richtungswechsel in der Luft behalten die berechnete Spur', () => {
  const { s, p } = scene();
  approach(s, { mx: 0.3, mz: -0.5 });
  const x = p.x,
    z = p.z;
  finish(s, { mx: -1, yaw: Math.PI });
  assert.ok(p.z < -2.575 - p.radius);
  assert.ok(Math.abs((p.x - x) * 0.5 + (p.z - z) * 0.3) < 1e-6);
  assert.equal(p.yaw, Math.PI);
});

test('Steigung vor und nach der Kante verwendet den wirklichen Boden', () => {
  const cover = landing.find((o) => o.x === -7 && o.z === -43);
  const { s, p, log } = scene(landing);
  s.space.place(p, -7, -40.5);
  const floor = p.y;
  approach(s);
  finish(s);
  assert.ok(p.z < cover.z - cover.d / 2 - p.radius);
  assert.ok(p.y > 0 && p.y < floor);
  assert.equal(log.find((e) => e.type === 'land').feet, p.y);
});

test('Hohe, zu tiefe oder blockierte Deckung und fehlende Kopffreiheit verhindern den Start', () => {
  for (const obstacles of [
    [{ ...barrier, h: 1.33 }],
    [{ ...barrier, z: -4, d: 5 }],
    [barrier, wall],
    [barrier, { ...wall, h: 0.6 }],
    [barrier, { ...barrier, base: 3.2, h: 0.2, overhead: 1 }],
  ]) {
    const { s, p } = scene(obstacles);
    for (let i = 0; i < 100; i++) {
      s.step(dt, forward);
      assert.equal(p.vault, 0);
      assert.equal(p.lift, 0);
      assert.ok(p.z > -2);
    }
  }
});

test('Zerstörung und neue Wände während des Sprungs führen auf freien Boden ohne Platzsuche', () => {
  for (const destroy of [true, false]) {
    const cover = { ...barrier };
    const { s, p, log } = scene([cover]);
    approach(s);
    for (let i = 0; i < 19; i++) s.step(dt);
    assert.ok(p.vault > 0.48 && p.vault < 0.51);
    s.space.place = () => assert.fail('radiale Platzsuche');
    if (destroy) cover.destroyed = 1;
    else s.space.replace([cover, wall]);
    finish(s);
    assert.equal(p.x, 0);
    if (!destroy) assert.ok(p.z >= -1.425 + p.radius);
    assert.equal(log.filter((e) => e.type === 'land').length, 1);
  }
});

test('Wiederbelebung, Finisher und Ausweichen haben vor dem Absprung Vorrang', () => {
  for (const action of ['revive', 'finisher', 'dodge']) {
    const { s, p, log } = scene();
    p.z = -0.91;
    if (action === 'revive') Object.assign(s.squad[1], { x: 1, z: p.z, hp: 0, dead: true });
    if (action === 'finisher') s.spawn(8, 1.7, p.z).hp = 1;
    s.step(dt, { ...forward, interact: action !== 'dodge', dodge: true });
    assert.deepEqual(
      log.filter((e) => ['revive', 'finisher', 'dodge'].includes(e.type)).map((e) => e.type),
      [action],
    );
    assert.equal(p.vault, 0);
  }
});

test('In der Luft keine parallele Aktion, am Boden sofort wieder steuerbar', () => {
  for (const action of ['revive', 'finisher', 'dodge', 'shot', 'parry']) {
    const { s, p, log } = scene();
    approach(s);
    const other = action === 'revive' ? s.squad[1] : s.spawn(8, 1.6, 0);
    if (action === 'revive') Object.assign(other, { hp: 0, dead: true });
    else Object.assign(other, { hp: 1, stun: 20 });
    const input = { interact: true, dodge: true, block: true, fire: true, slot: 2, melee: true };
    for (let i = 1; i < 40; i++) {
      Object.assign(other, { x: 1.6, z: p.z });
      s.step(dt, i % 2 && i < 39 ? input : {});
      assert.ok(p.vault && !p.dodge && !p.melee && !p.block);
      assert.equal(p.weapon, 7);
      assert.equal(other.dead, action === 'revive');
    }
    assert.ok(!log.some((e) => ['revive', 'finisher', 'dodge', 'shot'].includes(e.type)));
    s.step(dt, {
      interact: action === 'revive' || action === 'finisher',
      dodge: action === 'dodge',
      fire: action === 'shot',
      block: action === 'parry',
      aim: action === 'shot',
    });
    assert.equal(p.vault, 0);
    if (action === 'parry') s.damage(p, other, 10, { melee: true });
    assert.ok(
      log.some((e) => e.type === action),
      action,
    );
    if (action === 'shot') {
      assert.ok(p.aim);
      const camera = cameraMotion();
      for (const e of log.filter((e) => ['vaultContact', 'land'].includes(e.type))) camera.event(e, p);
      assert.deepEqual(camera.update(dt), { pitch: 0, yaw: 0, roll: 0 });
    }
  }
});

test('Ein Kontrollpunkt im Sprung lädt auf freiem Boden, die laufende Aktion bleibt unberührt', () => {
  const { s, p } = scene();
  approach(s);
  for (let i = 0; i < 20; i++) s.step(dt);
  const save = JSON.parse(JSON.stringify(s.snapshot()));
  assert.ok(p.vault && p.y > barrier.h);
  assert.ok(!('vaultPlan' in save.squad[0]));
  assert.equal(s.restore(save), true);
  assert.equal(p.vault, 0);
  assert.equal(p.lift, 0);
  assert.equal(p.vaultPlan, null);
  assert.equal(p.x, 0);
  assert.ok(p.z >= -1.425 + p.radius);
  assert.equal(s.space.contact(p.x, p.z, p.radius, p.y), null);
});

test('Auch bei spät blockiertem Auslauf kommt Ted auf der Anlaufseite frei', () => {
  const { s, p, log } = scene();
  approach(s);
  for (let i = 1; i < 34; i++) s.step(dt);
  assert.ok(p.vault > 0.8 && p.z > wall.z);
  s.space.replace([...s.space.obstacles, wall]);
  for (let i = 0; i < 90 && p.vault; i++) {
    const z = p.z;
    s.step(dt);
    assert.ok(p.z >= z && p.z - z <= 6.7 * dt + 0.01);
  }
  assert.equal(p.vault, 0);
  assert.ok(p.z >= -1.425 + p.radius);
  assert.equal(s.space.contact(p.x, p.z, p.radius, p.y), null);
  assert.equal(log.filter((e) => e.type === 'land').length, 1);
});

test('Die Konsole verbraucht weder die Wiederbelebung noch eine Eingabe im Sprung', () => {
  const cover = { ...barrier, x: 6, z: -20 };
  const { s, p } = scene([cover]);
  const mission = startMission({ sim: s, chapter: 0, index: 1, dispatch() {} });
  s.space.place(p, 6, -18.5);
  Object.assign(s.squad[1], { x: 7, z: p.z, hp: 0, dead: true });
  const use = { interact: true };
  s.step(dt, use);
  mission.step(dt, use);
  assert.equal(s.squad[1].dead, false);
  assert.equal(mission.index, 1);
  approach(s);
  s.step(dt, use);
  mission.step(dt, use);
  assert.equal(mission.index, 1);
  finish(s);
  s.step(dt, use);
  mission.step(dt, use);
  assert.equal(mission.index, 2);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createCombat, weapons } from '../combat.js';
import { rooms } from '../world/terrain.js';

if (!globalThis.THREE) {
  const sandbox = { window: {}, console, performance, AbortController };
  runInNewContext(readFileSync(new URL('../../assets/cast/three.min.js', import.meta.url), 'utf8'), sandbox);
  globalThis.THREE = sandbox.window.THREE;
}
const { effects } = await import('../effects.js');
const { invader } = await import('../characters/invaders.js');
const { exportObstacles } = await import('../world/export-obstacles.mjs');

function solo(loadout = {}, obstacles = []) {
  const events = [];
  const s = createCombat({ loadout, obstacles, emit: (e) => events.push(e) });
  for (const ally of s.squad.slice(1)) ally.dead = true;
  s.log = (type) => events.filter((e) => e.type === type);
  s.events = events;
  return s;
}
const frames = (sim, count, input = {}, hz = 60) => {
  for (let n = 0; n < count; n++) sim.step(1 / hz, input);
};
const fire = { fire: true, aim: true, yaw: 0, pitch: 0, assist: false };
const field = { ground: () => 0, obstacles: [] };
function target(sim, kind, x, z) {
  const unit = sim.spawn(kind, x, z);
  unit.stun = 40;
  return unit;
}
const near = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) < t, a + ' / ' + b);
function pose(v) {
  const m = invader(v.kind);
  m.position.set(v.x, v.y, v.z);
  m.rotation.y = v.yaw;
  return [v, m];
}

test('30, 50, 60 und 144 Hz liefern dieselbe Kadenz vor dem Nachladen', () => {
  for (const hz of [30, 50, 60, 144]) {
    for (const [primary, count] of [
      [0, 25],
      [1, 45],
      [6, 75],
    ]) {
      const s = solo({ primary });
      frames(s, hz, fire, hz);
      const initial = s.player.shotSerial;
      frames(s, hz * 4, fire, hz);
      assert.equal(s.log('shot').length, count);
      assert.equal(s.player.shotSerial - initial, weapons[primary].rate * 4);
      assert.equal(s.player.rounds[primary], weapons[primary].mag - count);
      assert.deepEqual(
        s.log('shot').map((e) => e.shotSerial),
        Array.from({ length: count }, (_, i) => i + 1)
      );
    }
  }
});

test('Loslassen, Pause und Wechsel erzeugen keine nachgeholten Schüsse', () => {
  const s = solo({ primary: 6 });
  frames(s, 57, fire);
  const n = s.player.shotSerial;
  assert.ok(n > 2);
  for (let i = 0; i < 200; i++) s.step(0, fire);
  assert.equal(s.player.shotSerial, n);
  frames(s, 100);
  assert.equal(s.player.shotSerial, n);
  assert.equal(s.player.spin, 0);
  frames(s, 8, fire);
  frames(s, 6, { slot: 1 });
  assert.equal(s.player.shotSerial, n);
  frames(s, 2, fire);
  assert.equal(s.player.shotSerial, n + 1);
  assert.equal(s.log('shot').at(-1).weapon, 10);
  const martin = s.squad[1];
  s.shots.bot(martin, { x: 1, y: 1.3, z: -10 }, 6, 3);
  assert.equal(martin.shotSerial, 1);
});

test('Judicator trifft am Ende der Spur. Material, Seite und Trefferbewegung folgen der getroffenen Fläche', () => {
  const s = solo(),
    v = target(s, 3, 0.39, -12);
  frames(s, 1, fire);
  const hit = s.log('hit')[0],
    shot = s.log('shot')[0];
  assert.equal(hit.material, 'chitin');
  assert.ok(hit.side > 0.37);
  near(Math.hypot(hit.dx, hit.dy, hit.dz), 1);
  near(Math.hypot(hit.x - v.x, hit.z - v.z), v.radius);
  assert.deepEqual([hit.x, hit.y, hit.z], [shot.tx, shot.ty, shot.tz]);
  assert.equal(v.impactState.serial, 1);
  assert.equal(v.impactState.x, hit.x);
  const fx = effects(new THREE.Scene());
  for (const e of s.events) fx.event(e);
  fx.update(1 / 60, s, field, new Map(), 2);
  const ball = fx.draw.all.find((mesh) => mesh.geometry.type === 'IcosahedronGeometry');
  const matrix = new THREE.Matrix4(),
    centre = new THREE.Vector3();
  assert.ok(
    Array.from({ length: ball.count }, (_, i) => {
      ball.getMatrixAt(i, matrix);
      return centre.setFromMatrixPosition(matrix).distanceTo(hit);
    }).some((d) => d < 0.0001),
    'Spitze der Leuchtspur fehlt im ersten Bild am Kontakt'
  );
  frames(s, 40);
  assert.equal(v.impactState, null);
  fx.reset();
});

test('Treffer trennen Körper, Chitin, Metall, Schild und offenen Kern ohne zusätzliche Angriffsunterbrechung', () => {
  const s = solo();
  for (const [kind, material, modifier] of [
    [0, 'flesh'],
    [3, 'chitin'],
    [23, 'metal'],
    [9, 'shield', 'shield'],
    [26, 'core', 'weak'],
  ]) {
    const v = target(s, kind, 0, -8);
    if (modifier) v[modifier] = 1.1;
    const active = (v.windup = { duration: 0.54 });
    s.damage(v, s.player, 31, { weapon: 0 });
    assert.equal(v.impactState.material, material);
    assert.equal(v.windup, active);
    assert.ok(v.impactState.force > 0 && v.impactState.force <= 1.5);
    const fx = effects(new THREE.Scene());
    fx.event(s.log('hit').at(-1));
    fx.update(1 / 60, s, field, new Map(), 2, { gore: false });
    assert.ok(fx.draw.all.some((mesh) => mesh.count));
    for (const mesh of fx.draw.all) assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
    fx.reset();
  }
});

test('Stein, Metall und Boden stoppen direkte Schüsse am Kontaktpunkt', () => {
  for (const metal of [0, 1]) {
    const s = solo({}, [{ x: 0, z: -5, w: 5, d: 0.4, h: 3, metal }]);
    target(s, 9, 0, -8);
    frames(s, 1, fire);
    assert.equal(s.log('hit').length, 0);
    const impact = s.log('impact')[0];
    assert.equal(impact.material, metal ? 'metal' : 'stone');
    near(impact.z, -4.8);
    assert.equal(impact.nz, 1);
    assert.equal(impact.z, s.log('shot')[0].tz);
  }
  const s = solo();
  frames(s, 1, { ...fire, pitch: -0.7 });
  near(s.log('impact')[0].y, 0, 0.01);
  near(s.log('impact')[0].ny, 1);
});

test('Longinus meldet drei getrennte Eintrittspunkte und stoppt am dritten Gegner', () => {
  const s = solo({ primary: 7 });
  for (const z of [-6, -11, -18, -27]) target(s, 9, 0, z);
  frames(s, 1, fire);
  const hits = s.log('hit');
  assert.equal(hits.length, 3);
  for (const h of hits) near(Math.hypot(h.x - h.unit.x, h.z - h.unit.z), h.unit.radius);
  near(s.log('shot')[0].tz, hits[2].z);
});

test('Tremor löst erst beim Aufprall die Druckwelle aus. Die letzte Flugspur endet an der Wand', () => {
  const s = solo({ primary: 8 }, [{ x: 0, z: -10, w: 4, d: 0.4, h: 4 }]);
  frames(s, 1, fire);
  assert.ok(s.log('shot')[0].projectile);
  assert.equal(s.log('impact').length, 0);
  assert.equal(s.log('explode').length, 0);
  frames(s, 35);
  assert.equal(s.log('explode').length, 1);
  const impact = s.log('impact')[0];
  near(impact.z, -9.8);
  near(impact.z, s.log('trail').at(-1).tz);
  assert.equal(s.projectiles.length, 0);
});

test('Cathedral trennt Luftzug und Kontakt bei 59, 62 und 70 Prozent aller drei Schwünge', () => {
  for (const combo of [0, 1, 2]) {
    const s = solo({ blade: 13 }),
      p = s.player;
    target(s, 9, 0.3, -2);
    target(s, 9, -0.3, -2);
    if (combo) {
      p.combo = combo - 1;
      p.comboTime = 1;
    }
    frames(s, 1, { melee: true }, 240);
    assert.equal(s.log('melee').length, 1);
    assert.equal(s.log('strike').length, 0);
    assert.equal(p.swing.contactHit, false);
    const t = [0.59, 0.62, 0.7][combo];
    for (let i = 0; i < 300 && !p.swing.done; i++) {
      assert.ok(p.melee < t);
      frames(s, 1, {}, 240);
    }
    assert.ok(p.melee >= t && p.melee < t + 0.007);
    assert.equal(s.log('strike').length, 1);
    assert.equal(s.log('contact').length, 1);
    assert.equal(s.log('hit').length, 2);
    assert.equal(p.swing.contactHit, true);
  }
  const miss = solo({ blade: 13 });
  frames(miss, 35, { melee: true });
  assert.equal(miss.log('contact').length, 0);
  assert.equal(miss.log('explode').length, 0);
  assert.equal(miss.player.swing.contactHit, false);
});

test('Die Druckwelle stösst nach aussen, Deckung schützt und der Abschuss bleibt bei Ted', () => {
  const obstacles = [{ x: 0, z: -9, w: 1.1, h: 3, d: 0.25 }];
  const s = solo({}, obstacles),
    from = { x: 0, y: 1, z: -8 };
  const left = target(s, 9, -1.45, -8),
    right = target(s, 9, 1.45, -8);
  const rear = target(s, 9, 0, -10);
  const cast = new Map([pose(left), pose(right)]);
  for (const v of [left, right]) {
    v.armor = 0.05;
    v.hp = 4;
  }
  s.shots.blast(s.player, from, 4.15, 154, 8);
  assert.ok(left.pushX < 0 && right.pushX > 0);
  near(left.pushZ, 0);
  near(right.pushZ, 0);
  assert.equal(rear.hp, rear.maxHp);
  assert.equal(s.player.kills, 2);
  assert.ok(s.log('death').every((e) => e.target === s.player && e.blast && e.origin.z === from.z));
  const fx = effects(new THREE.Scene());
  for (const e of s.events) fx.event(e);
  fx.update(0, s, { ...field, obstacles }, cast, 2);
  assert.equal(fx.bodies.dolls.size, 2);
  assert.equal(fx.bodies.loose.length, 4);
  for (const v of [left, right]) {
    const hip = fx.bodies.dolls.get(v).rig.bodies[0];
    assert.ok(hip.v.x * v.x > 0);
  }
  for (const { body } of fx.bodies.loose) assert.ok(body.p.x * body.v.x > 0);
  fx.reset();
});

test('Eine beschädigte Platte reisst zuerst und löst sich auf der getroffenen Seite', () => {
  const s = solo(),
    v = target(s, 3, 0.39, -12);
  v.armor = 0.05;
  const fx = effects(new THREE.Scene()),
    cast = new Map([pose(v)]);
  frames(s, 1, fire);
  for (const e of s.events) fx.event(e);
  const update = () => fx.update(1 / 60, s, field, cast, 2);
  update();
  assert.equal(fx.bodies.cracks.size, 1);
  assert.equal(fx.bodies.loose.length, 0);
  update();
  update();
  update();
  assert.equal(fx.bodies.loose.length, 1);
  const j = cast.get(v).userData.j;
  assert.ok(j.shellR.scale.x < 0.01 && j.shellL.scale.x === 1);
  s.repair(v, 1);
  update();
  assert.equal(j.shellR.scale.x, 1);
  fx.reset();
});

test('Grosse Gegner umgehen beide Räume an der Kathedrale und können ihre Glieder anlegen', () => {
  const obstacles = exportObstacles()[1];
  for (const kind of [7, 24, 25, 26]) {
    for (const room of rooms(1)) {
      const sim = solo({}, obstacles);
      const v = sim.spawn(kind, room.x, room.z + room.half + 4);
      const dest = { x: room.x, z: room.z - room.half - 4 };
      let max = 0;
      for (let i = 0; i < 55 && v.z > dest.z + 1.5; i++) {
        const next = sim.space.route(v, dest);
        const dx = next.x - v.x,
          dz = next.z - v.z;
        const step = 1 / Math.max(1, Math.hypot(dx, dz));
        sim.space.move(v, step * dx, step * dz);
        if (Math.abs(v.z - room.z) < room.half) assert.ok(Math.abs(v.x - room.x) >= 4.3 + v.radius - 0.01);
        max = Math.max(max, sim.space.clearance(v));
      }
      assert.ok(v.z < room.z - room.half, kind + ' bleibt vor ' + room.name + ' stehen');
      assert.ok(max > 0.1);
    }
  }
});

test('Bei Cathedral bleiben die Wand, der Gegner und die äussere Druckwelle unterscheidbar', () => {
  const wall = solo({ blade: 13 }, [{ x: 0, z: -1.5, w: 6, d: 0.4, h: 3 }]);
  const protectedUnit = target(wall, 9, 0, -2.8);
  frames(wall, 18, { melee: true });
  assert.equal(wall.log('impact').length, 0);
  frames(wall, 16, { melee: true });
  near(wall.log('impact')[0].z, -1.3);
  assert.equal(protectedUnit.hp, protectedUnit.maxHp);
  assert.equal(wall.log('contact').length, 0);
  const wave = solo({ blade: 13 });
  const victim = target(wave, 9, 0, -5.2);
  wave.player.combo = 1;
  wave.player.comboTime = 1;
  frames(wave, 48, { melee: true });
  assert.equal(wave.log('explode').length, 1);
  assert.equal(wave.log('contact').length, 0);
  assert.ok(wave.log('hit')[0].blast);
  assert.ok(victim.hp < victim.maxHp);
});

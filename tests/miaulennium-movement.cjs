'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const file of ['maps', 'physics', 'combat', 'bots', 'game']) require('../miaulennium/' + file);
const M = globalThis.MIA, dt = 1 / 60;
const near = (n, target, eps = 1e-8) => assert(Math.abs(n - target) <= eps, n + ' statt ' + target);
const sticks = [0, 0.25, 0.5, 0.75, 1];

function temple(start = {}) {
  const events = [];
  const g = new M.Game({ map: 5, mode: 'ctc', count: 2, rng: () => 0.42 }, (type, p, d) => {
    if (d?.actor === g.player) events.push({ tick: Math.round(g.time / dt), type, ...d });
  });
  g.rival.bot = false;
  g.items = [];
  const a = Object.assign(g.player, { x: 0, y: 0, z: 5, yaw: 0, pitch: 0 }, start);
  const step = (input = {}, ticks = 1) => {
    for (let t = 0; t < ticks; t++) g.step(dt, p => p === a ? input : {});
  };
  const contacts = () => events.filter(e => e.type === 'foot');
  return { g, a, events, step, contacts };
}

test('Mittelinsel · Auslauf und gerader Anlauf sind bei jeder Stickstärke gleich weit', () => {
  for (const stick of sticks) {
    const { a, step } = temple({ vz: -9.5 });
    step({ z: -stick, jump: true });
    step({ z: -stick }, 35);
    near(-a.vz, 9.5);
    near(5 - a.z, 5.7);
    for (let j = 36; !a.grounded && j < 120; j++) step({ z: -stick });
    assert(a.grounded);
    near(5 - a.z, 7.125, 0.05);
  }
});

test('Vortrieb aus dem Stand, diagonale Begrenzung und ein Landepunkt am Inselrand', () => {
  let previous = -1;
  for (const stick of sticks) {
    const { a, step } = temple();
    step({ z: -stick, jump: true });
    step({ z: -stick }, 35);
    assert(5 - a.z > previous);
    previous = 5 - a.z;
    near(-a.vz, stick * 9.5);
  }
  for (const scale of [0.35, 1, 1.8]) {
    const { a, step } = temple({ z: 0 });
    step({ x: 0.6 * scale, z: -0.8 * scale, jump: true });
    step({ x: 0.6 * scale, z: -0.8 * scale }, 35);
    near(Math.hypot(a.vx, a.vz), 9.5 * Math.min(scale, 1));
    near(a.vx * 0.8 + a.vz * 0.6, 0);
  }
  const { a, step } = temple({ z: 0.15, vz: -9.5 });
  step({ jump: true, z: -0.5 });
  step({ z: -0.5 }, 44);
  assert(a.grounded && a.y === 0);
  near(a.z, -6.975);
});

test('Luftkorrektur · quer, entgegengesetzt, kleiner Ausschlag und Fremdimpuls', () => {
  for (const m of [0.01, 0.5, 1]) {
    const { g, a } = temple({ vz: -9.5, y: 1, grounded: false });
    g.move(a, { x: m }, dt);
    near(a.vx, 20 * dt * m);
    near(a.vz, -9.5 * (1 - 2.8 * dt * m * m));
    Object.assign(a, { vx: 0, vz: -18 });
    g.move(a, { z: m }, dt);
    near(a.vz, -18 + 20 * dt * m);
    g.move(a, { z: -m }, dt);
    near(a.vz, -18 + 20 * dt * m);
  }
});

test('Wasser · Halten und erzwungenes Dauersignal bleiben ruhig am Spiegel, Loslassen lässt sinken', () => {
  for (const repeated of [false, true]) {
    const { a, g, events, step, contacts } = temple({ y: -4, z: 14 });
    step({ jump: true, jumpHeld: true });
    step({ jump: repeated, jumpHeld: true }, 119);
    near(a.y, g.map.waterY);
    near(a.vy, 0);
    assert(a.swimming && !a.airJump && !a.grounded);
    assert(!events.some(e => e.type === 'jump'));
    assert.deepEqual(contacts().map(e => e.water), ['swim', 'surface']);
    step({ jumpHeld: true }, 90);
    assert.equal(contacts().length, 2);
    step({}, 120);
    near(a.y, -4);
    assert.deepEqual(contacts().map(e => e.water), ['swim', 'surface', 'enter', 'swim']);
    assert(contacts().every(e => e.material === 'water' && !e.landing));
    if (!repeated) console.log('Wasserkontakte', contacts().map(e => [e.tick, e.water]));
  }
});

test('Kurzer Schwimmstoss, Kopffreiheit und durchgehende Passage unter der Insel', () => {
  const { a, g, step, events } = temple({ y: -4, z: 14 });
  step({ jump: true });
  step({}, 26);
  assert(a.y > -3.5 && a.y < g.map.waterY);
  step({}, 120);
  near(a.y, -4);
  for (let j = 0; j < 250; j++) {
    step({ z: -1, jumpHeld: a.z < 6 });
    assert(g.fits(a), 'Kollision bei ' + [a.x, a.y, a.z]);
    if (Math.abs(a.z) < 6.5) assert(a.y <= -2.7 + 1e-6);
  }
  assert(a.z < -9 && !a.warp);
  near(a.y, g.map.waterY);
  assert(!events.some(e => e.type === 'jump'));
});

test('Beide Flutstiegen führen bei gehaltenem Aufstieg ohne Zusatzsprung aufs Plateau', () => {
  for (const x of [-4.5, 4.5]) {
    const { g, a, step, contacts, events } = temple({ x, y: -4, z: 14 });
    for (let t = 0; t < 120 && a.z > 6.3; ++t) {
      step({ z: -1, jump: !t, jumpHeld: true });
      assert(g.fits(a));
    }
    assert(a.grounded && a.y === 0 && a.z <= 6.3 && !a.swimming);
    assert.equal(contacts().filter(e => e.water === 'surface').length, 1);
    assert(!events.some(e => e.type === 'jump'));
  }
});

test('Eintauchen, Schwimmen an der Oberfläche, Remote-Kamera, Wiedereinstieg und Portal', () => {
  const { a, g, step, contacts } = temple({ y: 1, z: 14, grounded: false });
  step({}, 120);
  assert.deepEqual(contacts().map(e => e.water), ['enter', 'swim']);
  step({ jumpHeld: true }, 60);
  const before = contacts().length;
  step({ x: 1, jumpHeld: true }, 60);
  near(a.y, g.map.waterY);
  assert.deepEqual(contacts().slice(before).map(e => e.water), ['swim', 'swim']);
  const n = contacts().length;
  a.remote = {};
  step({}, 90);
  g.spawn(a);
  step();
  Object.assign(a, g.map.portals.find(p => p.y < -1));
  step();
  assert(a.warp && !a.swimming && a.y > 0);
  assert.equal(contacts().length, n);
  assert.equal(a.stride, 0);
});

test('Schrittphase, Fusswechsel, Stillstand und ein gewichteter Kontakt mit Schuss im Landetick', () => {
  const { a, step, contacts } = temple({ vz: -9.5 });
  step({ z: -1 }, 20);
  near(a.stride, (5 - a.z) * Math.PI / 2.28);
  assert.equal(a.stepSide, 1);
  assert.equal(contacts()[0].side, a.stepSide);
  a.vz = 0;
  const phase = a.stride;
  step({}, 30);
  near(a.stride, phase);
  near(a.walkSpeed, 0);
  step({ jump: true, jumpHeld: true });
  step({ jumpHeld: true }, 43);
  assert(!a.grounded);
  near(a.stride, phase);
  const ammo = a.ammo[2];
  step({ fire: true, jumpHeld: true });
  assert(a.grounded && a.landing > 0 && a.ammo[2] === ammo - 1);
  near(a.stride, 0);
  assert.equal(contacts().at(-1).side, -1);
  step({ jumpHeld: true }, 60);
  near(a.landing, 0);
  assert.equal(contacts().length, 2);
  assert(contacts()[1].landing && contacts()[1].material === 'stone' && contacts()[1].weight > 1);
});

test('Wasserlinie · beim Hineinfallen mit gehaltener Taste und beim kurzen Auftauchen nur ein Akzent', () => {
  for (const y of [0, 6, -1.4]) {
    const { a, g, step, contacts } = temple({ y, z: 14, grounded: false });
    step({ jump: y < 0, jumpHeld: y >= 0 });
    step({ jumpHeld: y >= 0 }, 90);
    if (y >= 0) near(a.y, g.map.waterY);
    assert.deepEqual(contacts().filter(e => e.water !== 'swim').map(e => e.water), [y < 0 ? 'surface' : 'enter']);
  }
});

test('Phasensender ins Wasser · getrennte Wege, keine Landung und kein falscher Wasserkontakt', () => {
  const { a, g, step, contacts } = temple({ weapon: 12, stride: 2, landing: 0.5 });
  a.beacon = { x: 0, y: -4, z: 14, owner: a, stuck: true };
  step({ alt: true });
  assert(!a.beacon && a.y < g.map.waterY);
  near(a.stride, 0);
  near(a.landing, 0);
  step({}, 60);
  assert.equal(contacts().length, 0);
});

test('Liftfahrt zählt keine Schritte, analoge Bot-Korrektur beschleunigt nicht über das Soll', () => {
  const events = [];
  const g = new M.Game({ map: 3, mode: 'ctc', count: 2, rng: () => 0.4 }, type => events.push(type));
  const a = g.player, lift = g.map.lifts[0];
  g.rival.bot = false;
  Object.assign(a, { x: lift.x + 0.5, z: lift.z, y: lift.y + lift.h / 2, stride: 1.2 });
  for (let j = 0; j < 20; j++) g.step(dt);
  near(a.stride, 1.2);
  assert(a.y > 1 && !events.includes('foot'));
  M.bot(g, a, dt);
  const ride = g.map.nodes.find(n => n.kind === 'lift' && n.lift === 0);
  Object.assign(a.brain, { ride, goal: g.map.nodes[ride.dest] });
  Object.assign(a, { grounded: false, y: a.y + 0.1, vx: -9.5 });
  const cmd = M.bot(g, a, dt);
  near(cmd.x, -0.5);
  near(cmd.z, 0);
  g.move(a, cmd, dt);
  near(a.vx, -9.5);
});

test('Sprungfeld setzt die Phase zurück, seitlicher Dodge und Wandkontakt folgen der Blickrichtung', () => {
  const { g, a, step, contacts } = temple({ stride: 2, landing: 0.7 });
  const pad = g.map.pads[0];
  Object.assign(a, { x: pad.x, y: pad.y, z: pad.z });
  step();
  assert(a.launch && a.vy > 0);
  near(a.stride, 0);
  near(a.landing, 0);
  assert.equal(contacts().length, 0);
  for (const dir of [1, -1]) {
    const { a: runner, step: dodge } = temple({ z: 0, yaw: dir * Math.PI / 2 });
    dodge({ z: 1, dodge: true });
    near(runner.dodgeSide, dir);
    const arena = new M.Game({ map: 8, count: 2 });
    const b = Object.assign(arena.player, { x: 65, y: 1, z: -1, grounded: false, yaw: dir > 0 ? 0 : Math.PI });
    arena.move(b, { x: -1, dodge: true }, dt);
    assert(b.wallUsed);
    near(b.wallSide, dir);
  }
});

test('Fallhöhe steuert einmalig die Stärke von Landung und Materialklang', () => {
  const hits = [0.4, 3, 8].map(y => {
    const { a, step, contacts } = temple({ y, grounded: false });
    for (let n = 0; !a.grounded && n < 90; n++) step();
    const strength = a.landing;
    step({}, 30);
    assert.equal(contacts().length, 1);
    near(a.landing, 0);
    assert(contacts()[0].landing);
    return [strength, contacts()[0].weight];
  });
  for (const k of [0, 1]) assert(hits[0][k] < hits[1][k] && hits[1][k] < hits[2][k]);
});

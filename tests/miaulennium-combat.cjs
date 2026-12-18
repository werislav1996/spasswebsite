'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
for (const file of ['maps', 'physics', 'combat', 'bots', 'game']) require('../miaulennium/' + file + '.js');
const M = globalThis.MIA,
  dt = 1 / 60,
  left = { fire: true },
  right = { alt: true };
const deck = { x: 0, y: -1, z: 0, w: 120, h: 2, d: 120 };
function setup(weapon, range = 12, walls = []) {
  const events = [],
    g = new M.Game({ map: 1, count: 2, mode: 'ctc', rng: () => 0.55 }, (type, p, data) =>
      events.push({ type, ...data, x: p.x, y: p.y, z: p.z }),
    );
  Object.assign(
    g,
    new M.World({ boxes: [deck, ...walls], gravity: 23, killY: -12, ramps: [], lifts: [], pads: [], portals: [] }),
  );
  const [a, b] = g.actors;
  for (const p of [a, b]) {
    Object.assign(p, {
      x: 0,
      y: 0,
      z: p === a ? 0 : -range,
      yaw: p === a ? 0 : Math.PI,
      pitch: 0,
      grace: 0,
      weapon: p === a ? weapon : 2,
    });
    p.ammo = M.weapons.map((w) => w.max);
    p.owned.fill(true);
    M.resetCombat(p);
  }
  function tick(input = {}, frames = 1, p = a) {
    for (let i = 0; i < frames; i++) {
      M.combat(g, p, input, dt);
      M.projectiles(g, dt);
      g.time += dt;
    }
  }
  return { a, b, g, tick, events };
}
test('01 · gespannter Kolben, Sprung, Druckimpuls und Rücksendung eines Geschosses', () => {
  const { a, b, tick, g } = setup(0, 1.7);
  tick(left, 60);
  assert.equal(a.charge, 1);
  tick();
  assert(b.dead && b.vz < 0);
  const jump = setup(0);
  jump.a.pitch = -Math.PI / 2;
  jump.tick(left, 45);
  jump.tick();
  assert(jump.a.vy > 13);
  const s = setup(0, 4);
  s.b.weapon = 5;
  s.tick(left, 3, s.b);
  s.tick(right);
  assert.equal(s.g.projectiles[0].owner, s.a);
  assert(s.g.projectiles[0].vz < 0 && s.b.vz < 0);
});
test('02 · Anlauf, Dauerschaden und Satz der Säge', () => {
  const x = setup(1, 1.5);
  x.tick(left, 3);
  assert.equal(x.b.health, 100);
  x.tick(left, 24);
  assert(x.b.health < 70 && x.a.ammo[1] < M.weapons[1].max);
  const y = setup(1, 2.5);
  y.tick(right, 8);
  assert(y.b.health < 30 && y.a.vz < 0);
});
test('03 · Doppelpistole wechselt die Hand, Schnellfeuer verbraucht mehr Munition', () => {
  const s = setup(2, 30);
  s.a.dual = true;
  s.tick(left);
  const h = s.a.hand;
  s.tick(left, 11);
  assert.equal(h, -s.a.hand);
  assert.equal(s.b.health, 48);
  const rapid = setup(2, 30);
  rapid.tick(right, 30);
  assert(rapid.a.ammo[2] < s.a.ammo[2]);
});
test('04 · Haftmasse zündet verzögert, geladene Blase teilt sich', () => {
  const s = setup(3, 30);
  s.tick(left);
  s.tick({}, 35);
  assert(s.g.projectiles[0].stuck);
  s.tick({}, 105);
  assert(s.events.some((e) => e.type === 'boom'));
  const burst = setup(3, 30);
  burst.tick(right, 66);
  burst.tick({}, 40);
  assert(burst.g.projectiles.filter((p) => p.kind === 'bio').length >= 5);
});
test('05 · Kombo nur im realen Kugelzentrum, Schuss und Schaden enden vor der Wand', () => {
  const s = setup(4, 11);
  s.tick(right);
  s.tick({}, 26);
  const orb = s.g.projectiles[0],
    at = orb.z;
  s.tick(left);
  const combo = s.events.find((e) => e.combo);
  assert(combo);
  assert.equal(combo.z, at);
  assert(orb.dead);
  assert(s.b.health < 100);
  const bad = setup(4, 11);
  bad.tick(right);
  bad.tick({}, 26);
  bad.a.yaw = 1;
  bad.tick(left);
  assert(!bad.events.some((e) => e.combo));
  assert(!bad.g.projectiles[0].dead);
  const wall = setup(4, 10, [{ x: 0, y: 1, z: -8, w: 5, h: 3, d: 0.3 }]);
  wall.tick(right);
  wall.tick({}, 26);
  wall.tick(left);
  assert.equal(wall.b.health, 100);
});
test('06 · Plasmapulse und laufender, reichweitenbegrenzter Bogen', () => {
  const s = setup(5, 9);
  s.tick(left, 4);
  assert.equal(s.g.projectiles[0].kind, 'plasma');
  s.tick({}, 12);
  assert(s.b.health < 100);
  const a = setup(5, 18);
  a.tick(right, 25);
  assert.equal(a.b.health, 100);
  a.b.z = -11;
  a.tick(right, 20);
  assert(a.b.health < 80 && a.a.ammo[5] < M.weapons[5].max - 5);
});
test('07 · schräger Scheibenabpraller nach Reflexionsgesetz und explosive Alternative', () => {
  const s = setup(6, 22, [{ x: 0, y: 1, z: -5, w: 20, h: 4, d: 1 }]);
  s.a.yaw = 0.4;
  s.tick(left);
  const d = s.g.projectiles[0],
    { vx, vz } = d;
  s.tick({}, 9);
  assert(Math.abs(vx * 0.98 - d.vx) < 0.001 && Math.abs(vz * 0.98 + d.vz) < 0.001);
  const boom = setup(6, 5);
  boom.tick(right);
  boom.tick({}, 16);
  assert(boom.b.health < 45 && boom.b.vz < 0 && boom.events.some((e) => e.type === 'boom'));
});
test('08 · Minigun dreht hoch und schiesst sekundär schneller', () => {
  const s = setup(7),
    f = setup(7);
  s.tick(left, 4);
  assert.equal(s.b.health, 100);
  s.tick(left, 60);
  f.tick(right, 64);
  assert.equal(s.a.spin, 1);
  assert(s.a.ammo[7] > f.a.ammo[7]);
});
test('09 · Splitterfächer und zusätzliche Fragmente aus der ballistischen Granate', () => {
  const s = setup(8);
  s.tick(left);
  assert.equal(s.g.projectiles.length, 12);
  assert(new Set(s.g.projectiles.map((b) => b.vx)).size > 7);
  const f = setup(8, 30);
  f.tick(right);
  assert(f.g.projectiles[0].vy < 0);
  f.tick({}, 28);
  assert(f.g.projectiles.some((b) => b.kind === 'shard') && f.events.some((e) => e.type === 'boom'));
});
test('10 · Einzelrakete, sechsfacher Fächer, Bündel, Aufschaltung, Rocket Jump und Granate', () => {
  const s = setup(9);
  s.tick(left);
  s.tick();
  assert.equal(s.g.projectiles.length, 1);
  const fan = setup(9);
  fan.tick(left, 100);
  assert.equal(fan.a.loaded, 6);
  assert.equal(fan.a.lock, fan.b);
  fan.tick();
  assert.equal(fan.g.projectiles.length, 6);
  const tight = setup(9);
  tight.tick({ fire: true, alt: true }, 100);
  tight.tick();
  assert(Math.abs(tight.g.projectiles[0].vx) < Math.abs(fan.g.projectiles[0].vx));
  const jump = setup(9);
  jump.a.pitch = -1.55;
  jump.tick(left);
  jump.tick({}, 5);
  assert(jump.a.vy > 10 && !jump.a.grounded && jump.a.health > 0 && jump.a.health < 100);
  const f = setup(9, 40);
  f.tick(right);
  f.tick({}, 39);
  assert(f.g.projectiles[0].rebounded);
  f.tick({}, 115);
  assert(f.events.some((e) => e.type === 'boom'));
});
test('11 · variabler Zoom, Repetiersperre, Kopf- und Körpertreffer', () => {
  const s = setup(10);
  s.tick(right, 45);
  assert(s.a.zoom > 4);
  s.tick();
  s.tick(right);
  assert.equal(s.a.zoom, 1);
  s.tick(left);
  assert(s.b.dead && s.a.headshots === 1);
  const body = setup(10);
  body.a.pitch = -0.055;
  body.tick(left, 36);
  assert.equal(body.b.health, 24);
});
test('12 · Supernova kann abgefangen, gesteuert und manuell gezündet werden', () => {
  const s = setup(11, 33);
  s.tick(left);
  assert(!s.a.remote);
  s.tick(left, 1, s.b);
  assert.equal(s.g.projectiles.length, 0);
  assert(s.events.some((e) => e.type === 'boom' && e.radius < 5));
  const f = setup(11, 35);
  f.tick(right);
  assert(f.a.remote);
  f.a.yaw = Math.PI / 2;
  f.tick({}, 35);
  assert(f.a.remote.x > 9);
  f.tick(left);
  assert(!f.a.remote && f.events.some((e) => e.type === 'boom' && e.radius >= 20));
});
test('13 · Phasensender landet oben, Dose bleibt unten. Modul ist verwundbar', () => {
  const s = setup(12, 34, [{ x: 0, y: 2, z: -19, w: 10, h: 1, d: 9 }]);
  s.a.pitch = 0.47;
  s.a.carry = 1;
  s.g.cans[1].carrier = s.a;
  s.g.cans[1].home = false;
  s.tick(left);
  s.tick({}, 95);
  assert(s.a.beacon.stuck && s.a.beacon.y > 2.5);
  s.tick(right);
  assert(s.a.y > 2.5 && s.a.z < -14 && s.a.carry === -1 && !s.a.beacon);
  assert.equal(s.g.cans[1].z, 0);
  assert.equal(s.g.cans[1].carrier, null);
  const f = setup(12, 15);
  f.tick(left);
  f.tick(left, 1, f.b);
  assert(!f.a.beacon);
  f.tick({}, 20);
  f.tick(right);
  assert.equal(f.a.z, 0);
});
test('Treffer · alle acht Richtungen aus zwei Blickwinkeln, Winkelgrenze und senkrechter Einschlag', () => {
  const { g, a, b, events } = setup(4);
  const fire = (angle) => {
    g.hurt(a, b, 0.5, 4, false, { x: Math.sin(angle), z: -Math.cos(angle) });
    return events.at(-1).sector;
  };
  for (const yaw of [0, 12.345]) {
    a.yaw = yaw;
    for (let i = 0; i < 8; i++) assert.equal(fire(yaw + (i * Math.PI) / 4), i);
    assert.equal(fire(yaw - Math.PI / 8 - 0.0001), 7);
    assert.equal(fire(yaw - Math.PI / 8 + 0.0001), 0);
  }
  for (const source of [null, { x: 0, z: 0, y: 7 }, { x: -1e-9, z: 0 }]) {
    g.hurt(a, b, 0.5, 4, false, source);
    assert.equal(events.at(-1).sector, null);
  }
});
test('Strahl und Stoss melden den Ursprung. Eine Fusion-Link-Verbindung erzeugt keinen Treffer', () => {
  for (const [weapon, input] of [[4, left], [0, right]]) {
    const { b, tick, events } = setup(weapon, 3);
    b.yaw = Math.PI / 2;
    tick(input);
    assert.equal(events.find((e) => e.type === 'hurt').sector, 2);
  }
  const s = setup(5, 7);
  s.b.team = s.a.team;
  s.b.weapon = 5;
  s.tick(right);
  assert(s.a.linking && !s.events.some((e) => e.type === 'hurt'));
});
test('Flugrichtung nach dem Abpraller oder Hammerstoss bleibt vom späteren Schützenort unabhängig', () => {
  const s = setup(6, 18, [{ x: 0, y: 1, z: -5, w: 20, h: 4, d: 1 }]);
  s.tick(left);
  s.a.x = -8;
  s.b.z = 1;
  s.b.yaw = 0;
  s.tick({}, 24);
  assert.equal(s.events.find((e) => e.type === 'hurt' && e.victim === s.b).sector, 0);
  const h = setup(0, 4);
  h.b.weapon = 5;
  h.tick(left, 3, h.b);
  h.tick(right);
  h.a.x = 12;
  h.tick({}, 12);
  const reflected = h.events.find((e) => e.type === 'hurt' && e.weapon === 5);
  assert.equal(reflected.attacker, h.a);
  assert.equal(reflected.victim, h.b);
  assert.equal(reflected.sector, 0);
});
test('Schock-Kombo rechts trotz Schütze links. Bei Eigenschaden gilt ebenfalls das Explosionszentrum', () => {
  const { a, b, g, tick, events } = setup(4, 14);
  tick(right);
  tick({}, 26);
  const orb = g.projectiles[0];
  Object.assign(b, { x: -2, z: orb.z, yaw: 0 });
  a.x = -5;
  a.yaw = Math.atan2(orb.x - a.x, a.z - orb.z);
  tick(left);
  assert(events.some((e) => e.combo));
  assert.equal(events.find((e) => e.type === 'hurt' && e.victim === b).sector, 2);

  const r = setup(9, 20);
  r.tick(left);
  r.tick();
  const rocket = r.g.projectiles[0];
  Object.assign(rocket, { x: -2, z: 0, life: 0 });
  r.tick();
  const self = r.events.find((e) => e.type === 'hurt');
  assert.equal(self.kind, 'self');
  assert.equal(self.sector, 6);
});
test('Direkte Rakete im Zentrum nutzt den Anflug, senkrechter Einschlag hat keine Seite', () => {
  for (const vertical of [true, false]) {
    const { g, b, tick, events } = setup(9, 12);
    tick(left);
    tick();
    Object.assign(g.projectiles[0], {
      x: b.x, y: b.y + 1, z: b.z, vx: vertical ? 0 : -12, vy: vertical ? -12 : 0, vz: 0,
    });
    b.yaw = 0;
    tick();
    const hit = events.find((e) => e.type === 'hurt' && e.victim === b);
    assert.equal(hit.sector, vertical ? null : 2);
  }
});
test('Ein Lift unter niedriger Decke meldet Umweltschaden', () => {
  const { g, a, events } = setup(4, 10, [{ x: 0, y: 2.37, z: 0, w: 4, h: 1, d: 4 }]);
  g.map.lifts.push({ x: 0, y: -0.5, z: 0, w: 3, h: 1, d: 3, lo: -0.5, hi: 2 });
  assert(g.fits(a));
  g.lifts(dt);
  const hits = events.filter((e) => e.type === 'hurt');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].kind, 'world');
  assert.equal(hits[0].attacker, null);
  assert.equal(hits[0].sector, null);
  assert(a.dead);
});
test('Gefahrenzone und Sturz liefern weder Richtung noch einen fremden Treffergeber', () => {
  const { g, a, b, events } = setup(2);
  g.hurt(a, b, 1, 2, false, { x: 5, z: 0 });
  g.map.hazards = [{ x: 0, y: 1, z: 0, w: 2, h: 3, d: 2 }];
  g.move(a, {}, dt);
  a.y = g.map.killY - 1;
  g.move(a, {}, dt);
  const hits = events.filter((e) => e.type === 'hurt');
  assert.equal(hits.length, 3);
  assert.equal(hits[1].healthLoss, 1.25);
  for (const e of hits.slice(1)) {
    assert.equal(e.kind, 'world');
    assert.equal(e.attacker, null);
    assert.equal(e.sector, null);
    assert.equal(e.weapon, -1);
  }
});
test('Wechsel dauert einen kurzen Moment, unbesitzbare Plätze bleiben gesperrt', () => {
  const s = setup(2);
  s.a.owned[4] = false;
  s.tick({ weapon: 4 });
  assert.equal(s.a.weapon, 2);
  s.tick({ weapon: 10, fire: true });
  assert(s.a.swap > 0 && s.b.health === 100 && s.a.lastWeapon === 2);
  s.tick(left, 11);
  assert(s.b.dead);
});
test('Bots sehen und treffen hinter einer deckenhohen Wand kein Ziel', () => {
  const s = setup(2, 12, [{ x: 0, y: 2, z: -4, w: 100, h: 4, d: 2 }]);
  s.g.map.nodes = [{ x: 0, y: 0, z: 0, links: [] }];
  s.g.mode = 'dm';
  s.g.items = [];
  for (let f = 0; f < 160; f++) {
    const input = M.bot(s.g, s.a, dt);
    assert(!s.a.brain.target && !input.fire && !input.alt);
    s.tick(input);
  }
  assert.equal(s.b.health, 100);
});
test('Bots fahren in jedem Lift vom Zugang bis zum oberen Relais', () => {
  let lifts = 0;
  for (let map = 0; map < M.maps.length; map++) {
    const g = new M.Game({ map, mode: 'dom', count: 2, auto: true, skill: 3, rng: () => 0.5 });
    const a = g.player;
    g.actors = [a];
    for (const node of g.map.nodes.filter((n) => n.kind === 'lift')) {
      const l = g.map.lifts[node.lift],
        dest = g.map.nodes[node.dest];
      const start = g.map.nodes[node.links.find((k) => k !== node.dest)];
      Object.assign(a, { x: start.x, y: start.y, z: start.z, vx: 0, vy: 0, vz: 0, grounded: true, brain: null });
      // Nur Ziel und Start setzen. Bot und Lift durchlaufen die normale Physik.
      g.points = [{ x: dest.x, y: dest.y, z: dest.z, team: -1 }];
      let ride = 0;
      for (let frame = 0; frame < 720; frame++) {
        g.step(dt);
        if (a.brain.ride && a.y > l.lo + 0.6) ride++;
        if (g.points[0].team !== -1) break;
      }
      assert(ride > 25 && g.points[0].team === a.team && Math.abs(a.y - dest.y) < 0.05, g.map.name);
      lifts++;
    }
  }
  assert.equal(lifts, M.maps.reduce((total, _, n) => total + M.makeMap(n).lifts.length, 0));
  assert(lifts >= 7);
});

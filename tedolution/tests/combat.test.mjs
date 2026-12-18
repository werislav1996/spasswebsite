import test from 'node:test';
import assert from 'node:assert/strict';
import { createCombat, enemies, weapons, factions, hostile } from '../combat.js';
import { createSpace, centre } from '../combat/space.js';

const run = (s, seconds, input = {}) => {
  for (let i = 0; i < Math.round(seconds * 60); i++) s.step(1 / 60, input);
};
function solo(options = {}) {
  const events = [];
  const s = createCombat({ ...options, emit: (e) => events.push(e) });
  s.squad.slice(1).forEach((a) => {
    a.dead = true;
    a.hp = 0;
    a.z = 5;
  });
  s.events = events;
  return s;
}
function dummy(s, kind = 15, z = -6, x = 0) {
  const a = s.spawn(kind, x, z);
  a.stun = 1e3;
  return a;
}

test('Arsenal, Klassen, Bosse und Fraktionsmatrix sind vollständig', () => {
  assert.equal(weapons.length, 18);
  assert.equal(enemies.length, 27);
  assert.equal(new Set(weapons.map((w) => w.name)).size, 18);
  assert.equal(new Set(enemies.map((w) => w.name)).size, 27);
  for (const w of weapons) {
    assert.ok(w.damage > 0 && w.range > 0 && w.rate > 0);
    assert.ok(w.heat || (w.mag > 0 && w.reload > 0) || w.combo?.length === 3);
  }
  for (const team of ['vesper', 'ash', 'iron']) {
    assert.equal(enemies.filter((e) => !e.boss && e.team === team).length, 8);
    assert.equal(enemies.filter((e) => e.boss && e.team === team).length, 1);
  }
  for (const a of factions)
    for (const b of factions) {
      assert.equal(hostile(a, b), hostile(b, a));
      assert.equal(hostile(a, a), false);
      if (a !== b) assert.equal(hostile(a, b), ![a, b].every((k) => ['ted', 'guard'].includes(k)));
    }
});

test('Judicator gibt die kleine Splitterexplosion mit eigener Stärke an die Umgebung weiter', () => {
  const s = solo();
  dummy(s);
  run(s, 0.1, { fire: true, aim: true, yaw: 0 });
  const hit = s.events.find((e) => e.type === 'explode');
  assert.equal(hit?.power, 8);
  assert.equal(hit.radius, 0.94);
});
test('Magazin, Nachladen, Reserve, Wechsel und unabhängige Bestände', () => {
  const s = solo(),
    p = s.player;
  run(s, 0.0167, { fire: true });
  assert.equal(p.ammo, 29);
  run(s, 1, { reload: true });
  assert.ok(p.reload > 0);
  assert.equal(p.reserve, 210);
  run(s, 1);
  assert.equal(p.ammo, 30);
  assert.equal(p.reserve, 209);
  run(s, 0.4, { slot: 1, fire: true });
  assert.equal(p.weapon, 10);
  assert.equal(p.ammo, 10);
  run(s, 0.05, { slot: 0 });
  assert.equal(p.ammo, 30);
  run(s, 8, { fire: true, autoReload: false });
  assert.equal(p.ammo, 0);
  assert.equal(p.reserve, 209);
  run(s, 2);
  assert.equal(p.ammo, 30);
  assert.equal(p.reserve, 179);
});

test('Beide Energiewaffen sperren bei Überhitzung und kühlen wieder ab', () => {
  for (const i of [3, 11]) {
    const s = solo({ loadout: { primary: 3, side: 11 } });
    let locked = false;
    for (let j = 0; j < 480; j++) {
      s.step(1 / 60, { slot: i === 11 ? 1 : 0, fire: true });
      if (s.player.overheated) {
        locked = true;
        break;
      }
    }
    assert.equal(locked, true);
    assert.equal(s.player.heat, 1);
    run(s, 3.2);
    assert.equal(s.player.overheated, false);
    assert.equal(s.player.heat, 0);
  }
});

for (let i = 0; i < 12; i++)
  test(weapons[i].name + ' trifft und sendet ein Mündungsereignis', () => {
    const s = solo({ loadout: i < 10 ? { primary: i } : { side: i } });
    const v = dummy(s, 24, -7);
    run(s, 1.7, { slot: i < 10 ? 0 : 1, fire: true, pitch: 0.04 });
    run(s, 0.7, {});
    assert.ok(v.hp < v.maxHp);
    assert.ok(s.events.some((e) => e.type === 'shot' && e.weapon === i));
  });
test('Feuerflächen brennen nach, Lichtbogen springt über und Vesper feuert exakt drei Schüsse', () => {
  const s = solo({ loadout: { primary: 5 } }),
    v = dummy(s);
  run(s, 0.033, { fire: true });
  const hp = v.hp;
  run(s, 0.8);
  assert.ok(v.hp < hp);
  assert.ok(s.fires.length);
  s.equip({ primary: 9 });
  const other = dummy(s, 15, -6, 4);
  run(s, 0.033, { fire: true });
  assert.ok(other.hp < other.maxHp);
  s.equip({ primary: 2 });
  run(s, 0.5);
  run(s, 0.033, { fire: true });
  run(s, 0.5);
  assert.equal(s.player.ammo, 24);
});

test('Trefferzonen und reale Deckung aus Kamerasicht und ab der Mündung', () => {
  const blocked = solo({ obstacles: [{ x: 0, z: -3, w: 4, d: 0.45, h: 3 }] });
  const target = dummy(blocked);
  run(blocked, 1, { fire: true, ray: { x: 2.8, y: 1.5, z: -4, dx: -0.8, dy: 0, dz: -0.6 } });
  blocked.equip({ primary: 7 });
  run(blocked, 1.2, { fire: true });
  assert.equal(target.hp, target.maxHp);
  const clear = solo(),
    v = dummy(clear, 8, -10);
  run(clear, 0.02, { fire: true, pitch: 0.04 });
  assert.ok(clear.events.find((e) => e.type === 'hit').critical);
  const short = solo({ obstacles: [{ x: 0, z: -4, w: 4, d: 0.45, h: 1.06 }] });
  const a = dummy(short);
  run(short, 0.02, { fire: true });
  assert.ok(a.hp < a.maxHp);
});

test('Rüstung vor Lebenspunkten, Erholung, Medikit und Spezialfähigkeit', () => {
  const s = solo(),
    a = dummy(s),
    p = s.player;
  s.damage(p, a, 25);
  assert.equal(p.armor, 2);
  assert.equal(p.hp, 100);
  run(s, 0.34);
  s.damage(p, a, 73);
  assert.equal(p.armor, 0);
  assert.equal(p.hp, 77);
  run(s, 0.02, { special: true, heal: true });
  assert.equal(p.hp, 100);
  assert.equal(p.armor, 1);
  assert.equal(p.medkits, 1);
  assert.ok(p.specialCD > 34);
  run(s, 0.4);
  s.damage(p, a, 12);
  assert.ok(p.armor > 0.8);
});

for (let i = 12; i < 18; i++)
  test(weapons[i].name + ' löst drei Kombostufen mit zeitversetztem Kontakt aus', () => {
    const s = solo({ loadout: { blade: i } }),
      v = dummy(s, 24, -3);
    run(s, 0.033, { melee: true });
    assert.equal(v.hp, v.maxHp);
    run(s, 3, { melee: true });
    assert.ok(v.hp < v.maxHp);
    assert.deepEqual(
      s.events
        .filter((e) => e.type === 'melee')
        .slice(0, 3)
        .map((e) => e.combo),
      [0, 1, 2]
    );
  });
test('Wände sperren Nahkampf, Flächenangriff und Granate', () => {
  const s = solo({ obstacles: [{ x: 0, z: -1.2, h: 4, w: 5, d: 0.3 }] }),
    v = dummy(s, 8, -2.4);
  run(s, 2, { grenade: true, special: true, melee: true });
  assert.equal(v.hp, v.maxHp);
  assert.equal(s.player.grenades, 2);
});
test('Parade, Konter und Ausweichfenster hängen vom Eingabegerät ab', () => {
  for (const [device, ok] of [
    ['mouse', false],
    ['touch', true],
    ['pad', true],
  ]) {
    const s = solo(),
      v = dummy(s, 8, -1.85),
      p = s.player;
    p.armor = 1;
    run(s, 0.25, { block: true, device });
    s.damage(p, v, 13, { melee: true });
    assert.equal(p.counter > 0, ok);
    if (ok) {
      assert.ok(p.armor > 1);
      run(s, 0.25, { melee: true });
      assert.equal(p.counter, 0);
    } else assert.ok(p.armor < 1);
  }
  const s = solo(),
    v = dummy(s),
    p = s.player;
  run(s, 0.1, { block: true });
  s.damage(p, v, 20, { heavy: true, melee: true });
  assert.ok(p.armor < 3);
  run(s, 0.7);
  run(s, 0.08, { dodge: true, mx: 1 });
  s.damage(p, v, 25, { heavy: true, melee: true });
  assert.ok(p.counter > 0);
  assert.ok(p.x > 0.35);
});
test('Zwölf Finisher enden einmalig und stellen ein Segment wieder her', () => {
  const variants = new Set();
  for (let i = 12; i < 18; i++)
    for (const kind of [0, 7]) {
      const s = solo({ loadout: { blade: i } }),
        v = dummy(s, kind, -2.1),
        p = s.player;
      p.armor = 1;
      v.hp = 9;
      run(s, 0.1, { interact: true });
      variants.add(p.finisher);
      run(s, 1.4, { interact: true });
      assert.equal(v.dead, true);
      assert.equal(p.armor, 2);
      assert.equal(p.finisher, -1);
      assert.equal(p.kills, 1);
    }
  assert.equal(variants.size, 12);
});
test('Fremde Fraktionen kämpfen miteinander und retargetieren nach Verlusten', () => {
  const s = solo();
  s.player.z = 4;
  const a = s.spawn(0, 0, -55),
    b = s.spawn(16, 0, -56.1),
    c = s.spawn(9, 0, -62);
  run(s, 3);
  assert.ok(a.hp < a.maxHp || b.hp < b.maxHp);
  s.damage(b, a, 999);
  run(s, 0.6);
  assert.equal(a.target, c.id);
});
test('Drei Begleiter finden um eine Barrikade zum Trupp, Wiederbelebung funktioniert', () => {
  const s = createCombat({ obstacles: [{ x: 0, z: -5, w: 10, d: 1.7, h: 3 }] });
  s.player.z = -16;
  run(s, 7);
  for (const a of s.squad.slice(1)) {
    assert.ok(a.z < -7, a.kind + ' ' + a.z);
    assert.ok(!s.space.contact(a.x, a.z, a.radius, 0));
  }
  const a = s.squad[2];
  a.dead = true;
  a.hp = 0;
  a.x = s.player.x + 1;
  a.z = s.player.z;
  run(s, 0.02, { interact: true });
  assert.equal(a.dead, false);
  assert.ok(a.hp > 0);
});
test('Bossphasen, Angriffsvorwarnung und letzter Treffer durch Ted', () => {
  for (let kind = 24; kind <= 26; kind++) {
    const s = solo(),
      v = s.spawn(kind, 0, -4.9),
      p = s.player;
    run(s, 2.5, { god: true });
    assert.ok(s.events.some((e) => e.type === 'warn' && e.unit === v));
    s.damage(v, p, v.maxHp * 0.55, { weapon: 14 });
    assert.equal(v.phase, 2);
    const a = s.spawn('guard', 1, 0);
    s.damage(v, a, 1e6);
    assert.equal(v.hp, 1);
    assert.equal(v.dead, false);
    if (kind === 26) assert.equal(v.phase, 3);
    s.damage(v, p, 5);
    assert.equal(v.dead, true);
  }
});
test('Sicherung ist unabhängig, lädt Truppzustände und fängt ungültige Werte ab', () => {
  const s = createCombat();
  run(s, 0.34, { fire: true, mz: -1 });
  s.squad[2].hp = 71;
  s.buffs.melee = 1;
  const data = JSON.parse(JSON.stringify(s.snapshot()));
  const r = createCombat();
  assert.equal(r.restore(data), true);
  assert.deepEqual(r.snapshot(), data);
  assert.equal(r.player.ammo, 28);
  assert.equal(r.restore(null), false);
  data.squad[0].rounds[0] = Infinity;
  data.squad[1].hp = -10;
  data.squad[0].side = 42;
  r.restore(data);
  assert.equal(r.player.ammo, 30);
  assert.equal(r.squad[1].dead, true);
  assert.equal(r.player.side, 10);
});
test('Kollision verhindert Tunneln und behandelt kurze Barrikaden separat', () => {
  const s = solo({ obstacles: [{ x: 0, z: -2, w: 4, d: 0.16, h: 2.8 }] });
  run(s, 1, { dodge: true, mz: -1 });
  assert.ok(s.player.z > -2);
  const low = solo({ obstacles: [{ x: 0, z: -2, w: 4, d: 0.8, h: 1.1 }] });
  run(low, 1.6, { sprint: true, mz: -1 });
  assert.ok(low.player.z < -4);
  assert.equal(low.player.y, 0);
  const field = createSpace([{ x: 0, z: -2, w: 3, d: 0.1, h: 1.2 }]);
  assert.equal(field.clear(centre(s.player), { x: 0, y: 2, z: -5 }), true);
});

test('Alle 24 Klassen erreichen ein Ziel und bereiten einen Angriff vor', () => {
  for (const [i, entry] of enemies.slice(0, 24).entries()) {
    const s = solo(),
      v = s.spawn(i, 0, -9);
    run(s, 7, { god: true });
    assert.ok(
      s.events.some((e) => e.type === 'warn' && e.unit === v),
      entry.name
    );
  }
});
test('Unterstützer beschützen, reparieren und koordinieren. Brutträger setzt Kriecher aus', () => {
  for (const [kind, recipient] of [
    [13, 9],
    [21, 23],
    [14, 8],
    [5, 3],
  ]) {
    const s = solo(),
      helper = s.spawn(kind, 0, -9),
      a = s.spawn(recipient, 2, -9);
    a.hp -= 64;
    helper.skillCD = 0;
    run(s, 0.1, { god: true });
    if (kind === 13) assert.ok(a.shield > 0);
    if (kind === 21) assert.equal(a.hp, a.maxHp - 19);
    if (kind === 14) assert.ok(a.rage > 0);
    if (kind === 5) assert.equal(s.units.filter((v) => v.kind === 0).length, 2);
  }
});
test('Gromm wechselt von Ansturm zu Stampfer und Geschütz. Vorax ruft Brut. Malachor überlädt', () => {
  for (const kind of [24, 25, 26]) {
    const s = solo(),
      b = s.spawn(kind, 0, -9);
    if (kind === 26) s.damage(b, s.player, b.maxHp * 0.72, { weapon: 14 });
    run(s, 18, { god: true });
    const actions = s.events.filter((e) => e.type === 'warn' && e.unit === b).map((e) => e.action);
    if (kind === 24) assert.deepEqual(actions.slice(0, 4), ['charge', 'stomp', 'sweep', 'cannon']);
    if (kind === 25) assert.ok(actions.includes('summon') && s.units.some((a) => a.kind === 0));
    if (kind === 26) assert.ok(actions.includes('rupture') && s.events.some((e) => e.type === 'shield'));
  }
});
test('Sperrfeuer und Nahkampf verbrauchen keine Munition der anderen Hand', () => {
  const s = solo({ loadout: { primary: 1 } });
  const a = dummy(s, 8, -8);
  run(s, 0.04, { fire: true });
  assert.ok(a.suppressed > 0);
  const ammo = s.player.ammo;
  run(s, 0.7, { melee: true });
  assert.equal(s.player.ammo, ammo);
});

test('Cathedral lädt unter Zielhaltung und löst beim Loslassen eine grössere Schockwelle aus', () => {
  const s = solo({ loadout: { blade: 13 } }),
    v = dummy(s, 8, -7.1);
  run(s, 0.95, { aim: true, melee: true });
  assert.ok(s.player.hammerCharge > 0.8);
  assert.equal(v.hp, v.maxHp);
  run(s, 0.88);
  assert.ok(v.hp < v.maxHp);
  assert.equal(s.player.hammerCharge, 0);
});
test('Nur geeignete Vorwarnungen zeigen Parade oder Ausweichen an', () => {
  for (const [kind, telegraph, heavy] of [
    [8, false, false],
    [10, true, true],
    [0, true, false],
    [9, true, true],
  ]) {
    const s = solo(),
      v = s.spawn(kind, 0, -1.65);
    v.cooldown = 0;
    run(s, 0.05, { god: true });
    assert.ok(v.warning > 0);
    assert.equal(v.telegraph, telegraph);
    assert.equal(v.heavy, heavy);
  }
});

test('Die Schulterkamera unterstützt den Kriecher direkt vor Ted und ignoriert Ziele hinter ihm', () => {
  const ray = { x: 0.8, y: 2.08, z: 4, dx: 0, dy: -0.08, dz: -Math.sqrt(1 - 0.08 ** 2) };
  for (const assist of [true, false]) {
    const s = solo(),
      front = dummy(s, 0, -2),
      back = dummy(s, 15, 1.75, 0.8);
    run(s, 0.04, { fire: true, ray, assist, device: 'mouse' });
    assert.equal(front.hp < front.maxHp, assist);
    assert.equal(back.hp, back.maxHp);
  }
});
test('Ein Boss kann Ted nicht einschliessen und seine seitliche Silhouette bleibt im Schlagbogen', () => {
  for (const kind of [24, 25, 26]) {
    const s = solo(),
      v = dummy(s, kind, 0),
      p = s.player;
    run(s, 0.05, { god: true });
    assert.ok(Math.hypot(v.x - p.x, v.z - p.z) >= v.radius + p.radius - 0.001);
    run(s, 0.37, { god: true, melee: true });
    assert.ok(v.hp < v.maxHp);
    const side = solo({ loadout: { blade: 14 } }),
      large = dummy(side, kind, -3.8);
    run(side, 0.05, { melee: true });
    large.x = 3;
    large.z = -2;
    run(side, 0.34, { melee: true });
    assert.ok(large.hp < large.maxHp);
  }
});

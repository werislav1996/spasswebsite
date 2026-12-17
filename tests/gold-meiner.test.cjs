'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const GM = require('../gold-meiner/engine.js');
const { route } = require('./gold-meiner-routes.cjs');

const wire = g => JSON.parse(JSON.stringify(GM.save(g)));
const close = (x, y, tolerance = 1e-8) => assert.ok(Math.abs(x - y) < tolerance, x + ' ≠ ' + y);
function until(g, ok, limit = 2400) {
  for (let i = 0; !ok(g); i++) {
    assert.ok(i < limit, 'Zeitüberschreitung in ' + g.claw.state);
    GM.step(g, 1 / 120);
  }
}
function object(kind, x, y, id = 0) {
  const [rx, ry, value, pull] = GM.items[kind];
  return { kind, x, y, id, homeX: x, range: 0, vx: 0, pause: 0, rx, ry, value, pull };
}
// Für Grenzfälle nur die Auslage tauschen, Pendel und gesamte Physik normal laufen lassen.
function rig(kind, upgrades = {}, y = 600, seed = 1) {
  const g = GM.create('classic', 1, 0, 2, seed, upgrades);
  g.objects = [object(kind, 600, y), object('fish', 1100, 625, 1)];
  until(g, () => Math.abs(g.claw.angle) < .009);
  return g;
}
const resting = g => g.claw.state === 'PENDULUM';
function catchOnce(g) {
  assert.ok(GM.fire(g));
  until(g, resting);
  return GM.drain(g);
}

test('25 eigenständige Felder, freie Fahrwege, keine überlappenden Fundorte oder unerreichbaren Winkel', () => {
  const kinds = new Set();
  const maps = new Set();
  for (const mode of ['classic', 'hard', 'endless', 'practice']) {
    for (let n = 1; n <= (mode === 'practice' ? 1 : 25); n++) {
      const { objects } = GM.create(mode, n);
      if (mode === 'classic') maps.add(JSON.stringify(objects));
      for (const a of objects) {
        kinds.add(a.kind);
        assert.ok(a.x - a.rx - a.range >= 8 && a.x + a.rx + a.range <= 1192);
        assert.ok(a.y - a.ry >= 196 && a.y + a.ry <= 752);
        assert.ok(Math.atan2(Math.abs(a.x - 600) + a.range, a.y - 168) < 78 * Math.PI / 180);
        for (const b of objects) {
          if (b.id <= a.id) continue;
          assert.ok(Math.abs(b.y - a.y) >= a.ry + b.ry + 8 ||
            Math.abs(b.x - a.x) >= a.rx + b.rx + a.range + b.range + 8,
          [mode, n, a.kind, b.kind].join(' '));
        }
      }
    }
  }
  assert.equal(maps.size, 25);
  assert.deepEqual(kinds, new Set(Object.keys(GM.items)));
});

test('Pendelperiode und Winkel, identische Abläufe bei 30, 60 und 120 Bildern pro Sekunde', () => {
  const tracks = [];
  for (const fps of [30, 60, 120]) {
    const g = GM.create('classic', 25);
    const startAngle = g.claw.angle;
    let max = -Infinity, min = Infinity;
    for (let t = 0; t < fps * g.period; t++) {
      GM.step(g, 1 / fps);
      max = Math.max(max, g.claw.angle);
      min = Math.min(min, g.claw.angle);
    }
    close(max * 180 / Math.PI, 78, .2);
    close(min * 180 / Math.PI, -78, .2);
    close(g.claw.angle, startAngle);
    const actions = [];
    for (let i = 0; i < fps * 50; i++) {
      if (i % (fps / 3) === 0) GM.fire(g);
      if (i % fps === 0 && g.claw.item?.pull >= 5) GM.blast(g);
      GM.step(g, 1 / fps);
      actions.push(...GM.drain(g));
    }
    tracks.push({ save: wire(g), actions });
  }
  assert.deepEqual(tracks[0], tracks[1]);
  assert.deepEqual(tracks[1], tracks[2]);
});

test('Erster Treffer nach Distanz, nicht Zeichenreihenfolge, auch bei Durchquerung in einem Schritt', () => {
  const diamond = object('diamond', 610, 411);
  const gold = object('gold4', 600, 575);
  const near = object('can', 730, 482);
  const hit = GM.firstHit([gold, near, diamond], 600, 242, 600, 735);
  assert.equal(hit.item, diamond);
  assert.ok(hit.t > .23 && hit.t < .36);
  assert.equal(GM.firstHit([diamond, near], 665, 242, 665, 735), null);
  assert.equal(GM.firstHit([diamond], 640, 300, 640, 495), null);
  const moving = { ...object('mouse', 700, 433), prevX: 500, range: 104, vx: 120 };
  assert.equal(GM.firstHit([moving], 600, 400, 600, 465, true).item, moving);
  assert.equal(GM.firstHit([moving], 600, 400, 600, 465), null);
});

test('Winkel bleibt nach dem Schuss gesperrt, Luftschuss ohne Fang, kein zweiter Auswurf', () => {
  const g = GM.create();
  const angle = g.claw.angle;
  g.objects = [object('diamond', 1084, 453)];
  assert.ok(GM.fire(g));
  for (let i = 0; i < 420 && !resting(g); i++) {
    assert.equal(GM.fire(g), false);
    assert.equal(GM.blast(g), false);
    GM.step(g, 1 / 120);
    close(g.claw.angle, angle);
    close(Math.atan2(g.claw.x - 600, g.claw.y - 168), angle);
  }
  assert.ok(resting(g));
  assert.equal(g.shots, 1);
  assert.equal(g.money, 0);
  assert.equal(g.objects.length, 1);
  assert.equal(GM.drain(g).filter(e => e.type === 'miss').length, 1);
  GM.step(g, 1 / 60);
  assert.notEqual(angle, g.claw.angle);
});

test('Alle sieben Zustände, Einzugszeiten für eine Strecke von 410 px', () => {
  const times = { fish: .8, diamond: 1, gold1: 1.5, can: 1.8, gold2: 3, gold3: 5.5, rock2: 6.5, martin: 8 };
  for (const [kind, expected] of Object.entries(times)) {
    const g = rig(kind);
    assert.ok(GM.fire(g));
    const seen = new Set(['PENDULUM']);
    let start, length, duration;
    while (!resting(g)) {
      const c = g.claw;
      seen.add(c.state);
      if (c.state === 'RETRACTING' && !start) {
        start = g.elapsed;
        length = c.length - 27;
      }
      if (c.state === 'DELIVERING' && !duration) {
        assert.equal(g.money, 0);
        duration = g.elapsed - start;
      }
      GM.step(g, 1 / 120);
    }
    assert.deepEqual([...seen], ['PENDULUM','LAUNCH','EXTENDING','GRABBING','RETRACTING','DELIVERING','RETURNING']);
    close(duration / length * 410, expected, .011);
    assert.equal(g.catches, 1);
    assert.equal(GM.drain(g).filter(e => e.type === 'deliver').length, 1);
  }
});

test('Dynamit nur einmal pro Fang. Personen und Tiere steigen unversehrt aus', () => {
  for (const kind of ['rock2', 'martin', 'lara', 'diana', 'bird', 'mole']) {
    const g = rig(kind);
    assert.equal(GM.blast(g), false);
    GM.fire(g);
    until(g, () => g.claw.state === 'RETRACTING');
    g.dynamite = 1;
    assert.ok(GM.blast(g));
    assert.equal(GM.blast(g), false);
    assert.equal(g.dynamite, 0);
    GM.step(g, .25);
    assert.ok(g.claw.item);
    until(g, resting);
    const events = GM.drain(g);
    assert.equal(events.filter(e => e.type === (kind === 'rock2' ? 'explosion' : 'escape')).length, 1);
    assert.ok(!events.some(e => e.type === 'deliver'));
    assert.equal(g.money, 0);
    assert.equal(g.dynamite, 0);
  }
});

test('Gestaffelte TNT-Kette zerstört nahe Funde, verschont entfernte Funde und löst Flucht aus', () => {
  const g = rig('tnt', {}, 410);
  g.objects.push(object('tnt', 740, 410, 2), object('tnt', 880, 410, 3),
    object('diamond', 925, 500, 4), object('martin', 830, 510, 5));
  const events = catchOnce(g);
  assert.deepEqual(events.filter(e => e.type === 'explosion').map(e => e.x), [600, 740, 880]);
  assert.ok(events.some(e => e.type === 'escape' && e.kind === 'martin'));
  assert.deepEqual(g.objects.map(o => o.kind), ['fish']);
  assert.equal(g.money, 0);
});

test('Ein letzter Fang bei Zeitablauf wird genau einmal bezahlt und ausgewertet', () => {
  for (const [money, status] of [[50, 'won'], [49, 'lost']]) {
    const g = rig('diamond');
    g.money = money;
    g.time = .02;
    GM.fire(g);
    GM.step(g, .2);
    assert.equal(g.time, 0);
    assert.equal(g.status, 'playing');
    assert.equal(g.money, money);
    assert.equal(GM.fire(g), false);
    GM.step(g, 20);
    assert.equal(g.status, status);
    assert.equal(g.money, money + 600);
    assert.equal(GM.fire(g), false);
    GM.step(g, 20);
    const events = GM.drain(g);
    assert.equal(events.filter(e => e.type === 'deliver').length, 1);
    assert.equal(events.filter(e => e.type === status).length, 1);
  }
});

test('Rüebli wird abgeworfen. Genau eine Versicherung deckt den Zeitabzug', () => {
  for (const insurance of [true, false]) {
    const g = rig('carrot', { insurance });
    const events = catchOnce(g);
    close(60 - g.elapsed - g.time, insurance ? 0 : 2);
    assert.equal(events.filter(e => e.type === 'carrot').length, 1);
    assert.equal(g.upgrades.insurance, false);
    assert.equal(g.catches, 0);
    assert.ok(GM.fire(g));
  }
});

test('Alle zehn Angebote, Kaufpreis, nächste Schicht, Erschöpfung, kein Doppelkauf', () => {
  const seen = new Set();
  for (let i = 1; i < 25; i++) {
    const g = GM.create('classic', i, 80000, 2, 52);
    GM.step(g, 60);
    assert.equal(g.status, 'won');
    assert.equal(g.offers.length, 4);
    const total = g.offers.reduce((sum, o) => sum + o.price, 0);
    assert.ok(total < 615);
    const expensive = GM.create('hard', i, 80000, 2, 52);
    GM.step(expensive, 60);
    assert.ok(expensive.offers.reduce((sum, o) => sum + o.price, 0) > total);
    for (const item of g.offers) {
      seen.add(item.id);
      assert.ok(GM.buy(g, item.id));
      assert.equal(GM.buy(g, item.id), false);
    }
    const copy = GM.restore(wire(g));
    assert.deepEqual(copy.offers, g.offers);
    const next = GM.next(copy);
    assert.equal(next.level, i + 1);
    assert.equal(next.target, copy.nextTarget);
    assert.equal(next.money, 80000 - total);
    assert.equal(next.dynamite, 3);
    assert.equal(next.time, g.pending.watch ? 68 : 60);
    assert.deepEqual(next.upgrades, g.pending);
    assert.equal(GM.buy(next, 'dynamite'), false);
    GM.step(next, 60 + 8);
    if (next.status === 'won') assert.deepEqual(GM.next(next).upgrades, {});
  }
  assert.deepEqual(seen, new Set(Object.keys(GM.upgradeNames)));
});

test('Zugkraft, Winde und Energiefutter verändern die tatsächliche Dauer und laufen aus', () => {
  const duration = (upgrades, delay = 0) => {
    const g = rig('rock2', upgrades);
    if (delay) {
      GM.step(g, delay);
      until(g, () => Math.abs(g.claw.angle) < .009);
    }
    GM.fire(g);
    until(g, () => g.claw.state === 'RETRACTING');
    const start = g.elapsed;
    until(g, () => g.claw.state === 'DELIVERING');
    return g.elapsed - start;
  };
  const plain = duration({});
  close(plain / duration({ power: true }), 1.45, .01);
  close(plain / duration({ winch: true }), 1.2, .01);
  close(plain / duration({ energy: true }), 2, .01);
  close(plain / duration({ energy: true }, 20), 1, .01);
  const g = rig('martin', { filter: true });
  assert.equal(g.warning, true);
  GM.fire(g);
  assert.equal(g.warning, false);
});

test('Handbuch und Politur werten Funde einschliesslich transportierter Edelsteine auf', () => {
  for (const [kind, value] of [['rock1',160], ['rock2',320], ['diamond',900], ['mole',900], ['cart',900]]) {
    const g = rig(kind, { polish: true, book: true });
    if (kind === 'mole' || kind === 'cart') g.objects[0].cargo = 'diamond';
    catchOnce(g);
    assert.equal(g.money, value);
  }
});

test('Beutel und Kisten verraten ihren Inhalt erst oben. Glücksklee entfernt schwache Ergebnisse', () => {
  const rewards = new Set(), lucky = new Set();
  for (let i = 0; i < 85; i++) {
    for (const clover of [false, true]) {
      const g = rig(i % 2 ? 'box' : 'bag', { clover }, 500, i * 1583);
      GM.fire(g);
      until(g, () => g.claw.state === 'DELIVERING');
      assert.ok(!GM.drain(g).some(e => e.type === 'open'));
      assert.equal(g.money, 0);
      until(g, resting);
      const events = GM.drain(g);
      const open = events.filter(e => e.type === 'open');
      assert.equal(open.length, 1);
      const { amount, reward } = open[0];
      assert.equal(g.money, amount);
      if (reward === 'time') close(g.time + g.elapsed, 65);
      if (reward === 'power') assert.equal(g.upgrades.power, true);
      if (reward === 'dynamite') assert.equal(g.dynamite, 3);
      (clover ? lucky : rewards).add(reward);
    }
  }
  assert.equal(rewards.size, 11);
  assert.deepEqual(lucky, new Set(['jackpot','time','diamond','golden','power']));
});

test('Speichern während des Auswurfs, am Seil, an der Lunte und im Übungsmodus', () => {
  for (const mode of ['classic', 'practice', 'endless']) {
    const g = GM.create(mode, mode === 'classic' ? 25 : 1);
    until(g, () => {
      const c = g.claw;
      const hit = GM.firstHit(g.objects, c.x, c.y, 600 + 900 * Math.sin(c.angle), 168 + 900 * Math.cos(c.angle));
      return hit && hit.item.pull > 3;
    });
    GM.fire(g);
    GM.step(g, .105);
    const copy = GM.restore(wire(g));
    assert.ok(copy);
    until(g, () => !!g.claw.item);
    until(copy, () => !!copy.claw.item);
    assert.deepEqual(wire(g), wire(copy));
    assert.ok(GM.blast(copy));
    GM.step(copy, .148);
    const lit = GM.restore(wire(copy));
    assert.ok(lit);
    GM.step(lit, 3);
    GM.step(copy, 3);
    assert.deepEqual(wire(lit), wire(copy));
    if (mode === 'practice') {
      GM.step(lit, 120);
      assert.equal(lit.time, Infinity);
      assert.equal(lit.status, 'playing');
    }
  }
  const ok = wire(GM.create());
  for (const bad of [null, [], {}, { ...ok, version: 2 }, { ...ok, money: -5 }, { ...ok, mode: 'invalid' },
    { ...ok, time: null }, { ...ok, objects: [ok.objects[0], ok.objects[0]] },
    { ...ok, objects: [{ ...ok.objects[0], x: 634 }] }, { ...ok, upgrades: { stolen: true } },
    { ...ok, claw: { ...ok.claw, state: 'DELIVERING' } }, { ...ok, level: 26 }]) {
    assert.equal(GM.restore(bad), null);
  }
});

test('Reguläre Kampagne mit Shopwechseln und gespeicherten Zwischenständen bis zum Ende', () => {
  let g = GM.create('classic');
  for (let n = 1; n <= 25; n++) {
    assert.equal(g.level, n);
    assert.equal(g.world, Math.ceil(n / 5));
    const result = route(g);
    assert.equal(result.status, n < 25 ? 'won' : 'complete');
    if (n === 25) {
      assert.equal(GM.next(g), null);
      assert.equal(g.offers.length, 0);
    } else {
      assert.ok(GM.buy(g, 'dynamite'));
      g = GM.next(GM.restore(wire(g)));
    }
  }
});

test('Persönliche Ereignisse zahlen nur bei Ablieferung und niemals zweimal', () => {
  const outcomes = new Set();
  for (const kind of ['martin', 'diana', 'lara']) {
    for (let seed = 0; seed < 16; seed++) {
      const g = rig(kind, {}, 465, 1171 * seed);
      const events = catchOnce(g);
      assert.equal(events.filter(e => e.type === 'deliver').length, 1);
      assert.equal(events.find(e => e.type === 'deliver').amount, g.money);
      assert.equal(g.catches, 1);
      if (kind === 'lara') {
        assert.equal(g.money, 250);
        assert.notEqual(!!g.upgrades.winch, g.dynamite === 3);
        outcomes.add(g.upgrades.winch ? 'winch' : 'charge');
      } else outcomes.add(kind + g.money);
    }
  }
  assert.deepEqual(outcomes, new Set(['martin10', 'martin130', 'diana100', 'diana200', 'winch', 'charge']));
});

test('Endlosfolge variiert blockweise und verwendet nur die geprüften 20 Kombinationen', () => {
  const seen = new Set();
  for (const seed of [1, 1021, 0xffffffff]) {
    for (let block = 0; block < 3; block++) {
      const signatures = new Set();
      for (let i = 1; i <= 20; i++) {
        const g = GM.create('endless', block * 20 + i, 0, 2, seed);
        const signature = JSON.stringify(g.objects.map(o => [o.kind, o.x, o.y, o.range, o.vx]));
        signatures.add(signature);
        seen.add(signature);
      }
      assert.equal(signatures.size, 20);
    }
  }
  assert.equal(seen.size, 20);
});

test('Fahrweg, Pause und Richtungswechsel lassen sich genau im Bewegungsablauf speichern', () => {
  const g = GM.create('classic', 11);
  const mole = g.objects.find(o => o.kind === 'mole');
  const before = mole.vx;
  until(g, () => mole.pause > 0);
  assert.equal(mole.vx, -before);
  close(Math.abs(mole.x - mole.homeX), mole.range);
  const parked = mole.x;
  const restored = GM.restore(wire(g));
  assert.ok(restored);
  GM.step(g, .1);
  assert.equal(mole.x, parked);
  GM.step(g, .9);
  GM.step(restored, 1);
  assert.notEqual(mole.x, parked);
  assert.deepEqual(wire(g), wire(restored));
});

test('Beschädigter Stand und zu teurer Kauf können den Spielstand nicht überschreiben', () => {
  const g = GM.create('classic', 1, 650, 2, 1);
  GM.step(g, 60);
  const json = wire(g);
  assert.equal(GM.restore({ ...json, bought: ['dynamite', 'dynamite'] }), null);
  assert.equal(GM.restore({ ...json, bought: ['fremd'] }), null);
  assert.equal(GM.restore({ ...json, money: 640 }), null);
  g.money = g.offers[0].price - 1;
  const previous = wire(g);
  assert.equal(GM.buy(g, g.offers[0].id), false);
  assert.deepEqual(wire(g), previous);
});

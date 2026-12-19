const test = require('node:test');
const assert = require('node:assert/strict');
const { MetalGame, METAL_WEAPONS: guns, METAL_MUZZLE: muzzle } = require('../metal-ted/game.js');
require('../metal-ted/renderer.js');
require('../metal-ted/audio.js');

const fresh = (id = 'burgerhof') => new MetalGame().start({ missionId: id, seed: 732, assist: false });
const tick = 1 / 120;
const weapons = ['mg', 'shotgun', 'rocket', 'charge', 'flame'];
const rig = () => Object.assign(Object.create(MetalRenderer.prototype), {
  images: {}, time: 0, _catStride: 0, _tankStride: 0, _face() {},
});
function drawing(p) {
  const view = rig(), ctx = new Proxy({}, { get: (obj, key) => obj[key] ?? (() => {}) });
  let draw;
  view._gun = (c, weapon, flash, hero, length, age, cycle, charge = 0, power = 0) => {
    assert.equal(draw, undefined);
    draw = { weapon, flash, hero, length, age, cycle, charge, power };
  };
  view._ted(ctx, p, 1 / 60);
  return draw;
}

test('Last round keeps its own barrel, flash and fresh shot, then the pistol is raised within the switch', () => {
  for (const weapon of weapons) {
    const g = fresh(), p = g.player, events = [];
    g.onEvent = (e) => events.push(e);
    Object.assign(p, { weapon, ammo: 1 });
    g._shoot();
    assert.equal(g.projectiles[0].kind, weapon);
    assert.equal(g.shots, guns[weapon].pellets || 1);
    assert.equal(p.lastShotWeapon, weapon);
    assert.equal(p.weapon, 'pistol');
    assert.equal(p.ammo, 0);
    assert.deepEqual(drawing(p), {
      weapon, flash: 0.075, hero: true, length: 44, age: 0, cycle: guns[weapon].rate, charge: 0, power: 0,
    });
    assert.deepEqual(events.filter((e) => e.shotSerial).map((e) => [e.type, e.weapon, e.shotSerial]), [
      ['shoot', weapon, 1], ['weaponEmpty', weapon, 1],
    ]);
    for (let k = 0; k < 40; k++) g.update(tick);
    const next = drawing(p);
    assert.ok(p.switching > 0);
    assert.equal(next.weapon, 'pistol');
    assert.equal(next.length, 35);
    assert.equal(next.flash, 0);
    assert.deepEqual(drawing(p), next);
    assert.equal(p.shotSerial, 1);
  }
});

test('Normal and slow play at 30/60/120 Hz show the last two rounds and take the next valid shot', () => {
  for (const weapon of weapons) for (const slow of [0, 6]) {
    const replays = [];
    for (const hz of [30, 60, 120]) {
      const g = fresh(), p = g.player, shots = [];
      Object.assign(p, { weapon, ammo: 2, slow });
      g.onEvent = (e) => { if (e.type === 'shoot') shots.push([e.time, e.weapon, e.shotSerial]); };
      let previous = 0;
      for (let frame = 0; frame < hz * 3 && previous < 3; frame++) {
        g.update(1 / hz, { fire: true, aimX: -1, aimY: 0 });
        const draw = drawing(p);
        if (p.shotSerial !== previous) {
          previous++;
          assert.equal(p.shotSerial, previous);
          assert.equal(draw.weapon, previous <= 2 ? weapon : 'pistol');
          assert.equal(draw.length, previous <= 2 ? 44 : 35);
          assert.ok(draw.flash > 0 && draw.age < 1 / hz);
          assert.equal(p.ammo, previous === 1 ? 1 : 0);
        }
        if (p.shotTime > 0.075) assert.equal(draw.flash, 0);
      }
      assert.equal(previous, 3, weapon);
      const gap = shots[2][0] - shots[1][0];
      assert.ok(gap >= guns[weapon].rate - 1e-8 && gap <= guns[weapon].rate + tick + 1e-8);
      replays.push(shots);
    }
    assert.deepEqual(replays[0], replays[1]);
    assert.deepEqual(replays[1], replays[2]);
  }
});

test('A flash starts at the shot and stays on the current shoulder through movement, turn and crouch', () => {
  const g = fresh(), p = g.player, view = rig(), flashes = [];
  // Track canvas transforms so the assertions cover the actual _gun and _muzzleFlash call site.
  let origin = [0, 0], x = [1, 0], y = [0, 1];
  const stack = [], point = (a, b) => origin.map((v, i) => v + a * x[i] + b * y[i]);
  const ctx = new Proxy({
    save() { stack.push([origin, x, y]); },
    restore() { [origin, x, y] = stack.pop(); },
    translate(a, b) { origin = point(a, b); },
    scale(a, b) { x = x.map((v) => v * a); y = y.map((v) => v * b); },
    rotate(angle) {
      const co = Math.cos(angle), si = Math.sin(angle);
      [x, y] = [x.map((v, i) => co * v + si * y[i]), y.map((v, i) => co * v - si * x[i])];
    },
  }, { get: (obj, key) => obj[key] ?? (() => {}) });
  view._muzzleFlash = (c, length, weapon) => flashes.push({ at: point(length, 0), weapon });
  Object.assign(p, { weapon: 'rocket', ammo: 1, aim: { x: 0.8, y: -0.6 } });
  g._shoot();
  const first = muzzle.position(p, 'rocket');
  assert.equal(g.lastEvent.type, 'weaponEmpty');
  assert.deepEqual([first.x, first.y], [g.projectiles[0].x, g.projectiles[0].y]);
  for (const shift of [0, 17]) {
    if (shift) Object.assign(p, { x: p.x + shift, y: p.y - 4, facing: -1, crouch: true, aim: { x: -0.6, y: 0.8 } });
    const expected = shift ? muzzle.position(p, 'rocket') : first;
    view._ted(ctx, p, 1 / 30);
    assert.equal(stack.length, 0);
    assert.equal(flashes.at(-1).weapon, 'rocket');
    assert.ok(Math.hypot(flashes.at(-1).at[0] - expected.x, flashes.at(-1).at[1] - expected.y) < 1e-6);
  }
  g.update(0.09);
  for (let i = 0; i < 3; i++) view._ted(ctx, p, tick);
  assert.equal(flashes.length, 2);
  assert.equal(p.shotSerial, 1);
});

test('Recoil, pump, charge release and presentation clocks follow the actual gun', () => {
  const view = rig();
  function recoil(id, age) {
    const translations = [];
    const ctx = new Proxy({ translate: (x) => translations.push(x) }, { get: (o, k) => o[k] ?? (() => {}) });
    view._gun(ctx, id, Math.max(0, 0.075 - age), true, 44, age, guns[id].rate);
    return Math.abs(translations[0]);
  }
  assert.ok(recoil('shotgun', 0.025) > 2 * recoil('mg', 0.025));
  assert.equal(recoil('mg', 0.069), 0);
  assert.ok(recoil('rocket', 0.19) > 1);
  for (const [weapon, time, expected] of [['mg', 0.1, 'pistol'], ['shotgun', 0.23, 'shotgun'], ['rocket', 0.23, 'rocket']]) {
    const g = fresh();
    Object.assign(g.player, { weapon, ammo: 1 });
    g._shoot();
    for (let i = 0; i < Math.round(time / tick); i++) g.update(tick);
    assert.equal(drawing(g.player).weapon, expected);
  }
  const g = fresh(), p = g.player;
  Object.assign(p, { weapon: 'charge', ammo: 1 });
  for (let k = 0; k < 50; k++) g.update(tick, { fire: true });
  const charging = drawing(p);
  assert.ok(charging.charge > 0.5 && charging.flash === 0);
  g.update(tick, { fire: false });
  const release = drawing(p);
  assert.equal(release.weapon, 'charge');
  assert.equal(release.charge, 0);
  assert.equal(release.power, charging.charge);
  assert.ok(release.flash > 0 && g.projectiles[0].damage > 2 * guns.charge.damage);
  g.pause(true);
  g.update(0.1);
  assert.deepEqual(drawing(p), release);
  g.pause(false);
  g.update(0.1);
  const recovery = drawing(p);
  g._saveCheckpoint('charge-recovery');
  g.update(0.1);
  assert.equal(drawing(p).weapon, 'pistol');
  g.retryCheckpoint();
  assert.deepEqual(drawing(g.player), recovery);
  assert.equal(recovery.flash, 0);
});

test('Action pickup and vehicle transitions never transfer a flash, charge or magazine', () => {
  const g = fresh(), p = g.player;
  Object.assign(p, { weapon: 'mg', ammo: 2 });
  g._shoot();
  g._addPickup('weapon', p.x, p.y - 30, { weapon: 'rocket', ammo: 3 });
  g.update(tick, { interact: true, fire: true });
  assert.deepEqual([p.weapon, p.ammo, drawing(p).weapon], ['rocket', 3, 'mg']);
  for (let k = 0; k < 10; k++) g.update(tick, { fire: true });
  assert.deepEqual([p.shotSerial, p.ammo, drawing(p).weapon, p.switching], [2, 2, 'rocket', 0]);
  g._enterVehicle();
  assert.equal(p.fireFlash, 0);
  g._shoot();
  assert.equal(p.lastShotWeapon, 'shotgun');
  g._exitVehicle(false);
  assert.deepEqual([drawing(p).weapon, drawing(p).flash, p.ammo], ['rocket', 0, 2]);
  Object.assign(p, { weapon: 'charge', charge: 0.6 });
  g._enterVehicle();
  g._exitVehicle(false);
  assert.equal(p.charge, 0);
});

function listener() {
  const a = new MetalAudio(), sounds = [], tones = [];
  Object.assign(a, {
    scene: 'play', unlocked: true, context: { state: 'running', currentTime: 10 },
    _sample(sample, options) {
      const voice = { sample, options, source: { stop() {} }, nodes: [] };
      this._voices.add(voice);
      sounds.push(voice);
      return voice;
    },
    _tone(options) { tones.push(options); },
  });
  return { a, sounds, tones };
}
test('Sound follows the emitted weapon after a swap, with just one pump or empty cue', () => {
  for (const [weapon, ammo, mechanism] of [
    ['shotgun', 2, 'pump'], ['shotgun', 9, 'pump'], ['shotgun', 1, 'metal'], ['mg', 33, 'pump'], ['mg', 1, 'metal'],
  ]) {
    const g = fresh(), p = g.player, events = [];
    const { a, sounds } = listener();
    Object.assign(p, { weapon, ammo });
    g.onEvent = (e) => events.push(e);
    g._shoot();
    const reload = ammo === 9 || ammo === 33;
    assert.equal(events.some((e) => e.type === 'reload'), reload);
    assert.equal(events.some((e) => e.type === 'weaponEmpty'), ammo === 1);
    assert.equal(p.shotCycle, g._gunCooldown);
    if (reload) assert.equal(p.reload, 0.43);
    p.weapon = 'pistol';
    a._game = g;
    for (const e of events) a.event(e);
    assert.deepEqual(sounds.map((s) => s.sample), [weapon, mechanism]);
    assert.ok(sounds[1].options.delay > 0);
    a.event({ type: mechanism === 'metal' ? 'reload' : 'weaponEmpty', weapon });
    assert.ok(sounds[1].stopped);
    assert.equal(sounds[2].sample, mechanism === 'metal' ? 'pump' : 'metal');
  }
  const g = fresh('abriss'), events = [], { a, sounds, tones } = listener();
  g._enterVehicle();
  g.onEvent = (e) => events.push(e);
  g._shoot();
  g._exitVehicle(false);
  a._game = g;
  a.event(events.find((e) => e.type === 'shoot'));
  assert.equal(sounds[0].sample, 'cannon');
  a.event({ type: 'shoot', weapon: 'charge', charge: 0.75 });
  assert.ok(tones[0].end > tones[0].f && tones[1].end < tones[1].f);
  assert.equal(sounds.length, 1);
});

test('Flame release uses the shoot envelope even after the last round switches to pistol', () => {
  const g = fresh(), { a, sounds } = listener();
  Object.assign(g.player, { weapon: 'flame', ammo: 1 });
  const param = { setTargetAtTime() {}, cancelScheduledValues() {} };
  a._startFlame = () => {
    a._flame = { gain: { gain: param }, filter: { frequency: param }, source: { stop() {} } };
  };
  g.onEvent = (e) => a.event(e);
  g._shoot();
  assert.equal(g.player.weapon, 'pistol');
  a._updateFlame(g.player, 'play');
  assert.ok(a._flame);
  assert.deepEqual(sounds.map((v) => v.sample), ['flameIgnite', 'metal']);
  a.context.currentTime += 0.17;
  a._updateFlame(g.player, 'play');
  assert.equal(a._flame, null);
  a.muted = true;
  a.event({ type: 'shoot', weapon: 'flame' });
  assert.equal(a._flame, null);
});

'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');

global.window = global;
global.location = {search: ''};
require('../assets/cast/three.min.js');
for (const name of ['casebook', 'arcade', 'bosses', 'finales', 'director'])
  require('../house-of-the-ted/' + name + '.js');

const noop = () => {};
const EPS = 1e-8;
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < EPS, actual + ' vs ' + expected);

// The open rescue keeps the empty room live. There is no rendering or auto-reload.
function setup(gun = 3, variant = false) {
  const T = THREE;
  const world = {T, V: T.Vector3, camera: new T.PerspectiveCamera(50, 16/9, .1, 90),
    flash: {color: new T.Color()}, curve: v => v, impact: noop, tick: noop};
  const cast = {actors: [], particles: noop};
  const sounds = [], cues = [];
  const audio = new Proxy({
    shot(w, chapter, shot) { sounds.push({w, shot}); },
    cue(w, key) { cues.push(key); }
  }, {get: (obj, key) => obj[key] || noop});
  const g = House.director(world, cast, audio, {calm: true});
  Object.assign(g, {mode: 'live', rail: g.railFor(0, 0, false), slow: 0, travel: 0, pressure: 0,
    queue: [], gap: 0, event: {type: 'save', lock: true, left: 100}, swivel: 0, damage: 0,
    speech: 0, players: [{}], loadout: variant ? House.mods : House.guns});
  g.join();
  const p = g.players[1], w = g.loadout[gun];
  g.players = [p];
  Object.assign(p, {i: 0, gun, ammo: w.cap, held: true});
  return {g, p, w, sounds, cues};
}

test('Freight and ice gallery use opposite sides of a clear central aisle', () => {
  const {g} = setup();
  for (const branch of [false, true]) {
    g.options.calm = false;
    const normal = g.railFor(2, 2, branch);
    g.options.calm = true;
    const calm = g.railFor(2, 2, branch);
    assert.ok(branch ? normal.end.x < -.6 : normal.end.x > .6);
    assert.deepEqual(calm.end, normal.end);
    close(calm.gaze.getPoint(1).distanceTo(normal.gaze.getPoint(1)), 0);
    let prev = 0;
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      const x = Math.abs(calm.path.getPoint(u).x);
      assert.ok(x >= prev && x < 1.2);
      assert.ok(Math.abs(normal.path.getPoint(u).x) < 1.6);
      prev = x;
    }
  }
});

const steps = [30, 60, 90, 120, 144].map(hz => [hz + ' Hz', [1/hz]]);
steps.push(['8/17/33/100 ms', [.008, .017, .033, .100]]);
const automatic = [1, 3, 5, 6];
const rates = [[.20, .13, .64, .076, .46, .095, .29], [.235, .105, .76, .076, .354, .095, .405]];
const caps = [[8, 16, 5, 28, 6, 20, 9], [10, 12, 5, 40, 6, 20, 9]];

for (const [label, intervals] of steps) {
  test('Every shot in all 14 magazines at ' + label, () => {
    for (const variant of [0, 1]) for (let gun = 0; gun < 7; gun++) {
      const {g, p, w, sounds} = setup(gun, variant);
      const cap = caps[variant][gun], rate = rates[variant][gun];
      const observed = [];
      g.fire(p);
      observed.push({time: g.time, dt: 0});
      for (let i = 0; p.ammo && g.time < cap * rate + 1; i++) {
        const dt = intervals[i % intervals.length];
        const before = p.shots;
        // Place a fresh manual press at its exact point inside the interval.
        if (!automatic.includes(gun) && (before * rate <= g.time + dt + EPS)) {
          g.release(p); p.held = true;
          g.fire(p, before * rate - g.time);
        }
        g.tick(dt);
        for (let j = before; j < p.shots; j++) observed.push({time: g.time, dt});
      }
      assert.equal(p.shots, cap, w.name);
      assert.equal(p.ammo, 0, w.name);
      assert.equal(observed.length, cap);
      assert.equal(sounds.length, cap);
      assert.equal(p.hits, 0);
      assert.equal(w.auto, automatic.includes(gun));
      for (const [k, {time, dt}] of observed.entries()) {
        const due = k * rate;
        assert.ok(time >= due - EPS && time <= due + dt + EPS,
          w.name + ' #' + (k+1) + ' at ' + time + ', due ' + due + ', step ' + dt);
        assert.equal(sounds[k].w, w);
        close(sounds[k].shot.at, due);
        assert.equal(sounds[k].shot.hand, gun === 1 ? (k+1) % 2 : 0);
      }
      if (!variant && gun === 3) console.log(label, p.shots, g.time.toFixed(4));
    }
  });
}

test('A held manual trigger never repeats, including after its lockout', () => {
  for (const variant of [false, true]) for (const id of [0, 2, 4]) {
    const {g, p, w} = setup(id, variant);
    g.fire(p);
    for (let i = 0; i < 12; i++) g.tick(.1);
    assert.equal(p.shots, 1);
    assert.equal(p.ammo, w.cap - 1);
    g.release(p); p.held = true; g.fire(p);
    assert.equal(p.shots, 2);
  }
});

test('Re-press and between-frame press use only valid held time', () => {
  const {g, p} = setup();
  g.fire(p, .092);
  assert.equal(p.shots, 1);
  g.tick(.1);
  assert.equal(p.shots, 1);
  close(p.delay, .068);
  g.release(p); p.held = true; g.fire(p);
  g.tick(.067);
  assert.equal(p.shots, 1);
  g.tick(.001);
  assert.equal(p.shots, 2);
  g.release(p);
  g.tick(.1); g.tick(.1);
  assert.equal(p.shots, 2);
  p.held = true; g.fire(p);
  assert.equal(p.shots, 3);
  g.tick(.075);
  assert.equal(p.shots, 3);
  g.tick(.001);
  assert.equal(p.shots, 4);
});

test('Last round, dry trigger lockout and manual reload', () => {
  const {g, p, w, cues, sounds} = setup();
  p.ammo = 2;
  g.fire(p); g.tick(.07); g.tick(.1);
  assert.equal(p.shots, 2);
  assert.equal(p.ammo, 0);
  assert.equal(p.load, 0);
  assert.deepEqual(cues, ['snap']);
  g.fire(p); g.fire(p);
  close(p.delay, .24);
  g.tick(.1); g.tick(.1); g.tick(.039); g.fire(p);
  assert.deepEqual(cues, ['snap', 'snap']);
  g.tick(.001); g.fire(p);
  assert.deepEqual(cues, ['snap', 'snap', 'snap']);
  g.reload(p);
  assert.equal(p.load, w.load);
  for (let i = 0; i < 16; i++) { g.tick(.1); if (i === 13) g.fire(p); }
  assert.equal(p.ammo, w.cap);
  assert.equal(p.shots, 2);
  assert.equal(sounds.length, 2);
  assert.deepEqual(cues.slice(-2), ['out', 'in']);
});

test('Held empty MP clicks are throttled, without stored rounds or automatic reload', () => {
  const {g, p, cues, sounds} = setup();
  p.ammo = 0;
  g.fire(p);
  for (let i = 0; i < 10; i++) g.tick(.1);
  assert.deepEqual(cues, ['snap', 'snap', 'snap', 'snap']);
  assert.equal(p.nextShot, null);
  assert.equal(sounds.length + p.shots + p.load + p.ammo, 0);
  g.release(p);
  for (let i = 0; i < 5; i++) g.tick(.1);
  assert.equal(cues.length, 4);
});

test('Impulse slows the world for 4.6 s while MP and reload run normally', () => {
  const {g, p, w} = setup();
  g.fire(p); g.special(p); g.special(p);
  assert.equal(p.power, 0);
  for (let i = 0; i < 21; i++) g.tick(.1);
  assert.equal(p.shots, 28);
  assert.equal(p.ammo, 0);
  close(g.travel, 2.1 * .29);
  g.reload(p);
  for (let i = 0; i < 14; i++) g.tick(.1);
  close(p.load, w.load - 1.4);
  g.tick(.081);
  assert.equal(p.ammo, 28);
  for (let i = 0; i < 10; i++) g.tick(.1);
  close(g.slow, .019);
  g.tick(.02);
  assert.equal(g.slow, 0);
  close(g.travel, 4.6 * .29 + .001);
  assert.equal(p.shots, 28);
});

test('Co-op merges both timelines, including two shots in one frame', () => {
  const {g, p, sounds} = setup();
  g.join();
  const q = g.players[1];
  Object.assign(q, {gun: 5, ammo: 20, held: true});
  g.fire(p); g.fire(q);
  g.tick(.07); g.tick(.1);
  assert.deepEqual(sounds.map(s => s.shot.player), [0, 1, 0, 1, 0]);
  assert.equal(p.recentShots.length, 2);
  assert.equal(p.casings.length, 3);
  close(p.casings[1].t, .094);
  close(p.casings[2].t, .018);
  assert.equal(q.casings.length, 0);
  for (let i = 0; i < 20; i++) g.tick(.1);
  assert.deepEqual([p.shots, q.shots, p.ammo, q.ammo], [28, 20, 0, 0]);
  assert.equal(sounds.length, 48);
  for (let i = 1; i < sounds.length; i++)
    assert.ok(sounds[i].shot.at >= sounds[i-1].shot.at - EPS);
  assert.ok(p.casings.length <= 7 && p.recentShots.length <= 2);
});

test('A cancelled series cannot catch up after a pause, death, reload, weapon swap or time jump', () => {
  for (const interrupt of ['pause', 'death', 'reload', 'swap', 'jump', 'release']) {
    const {g, p} = setup();
    g.fire(p); g.tick(.063);
    if (interrupt === 'pause') { g.pause(true); g.tick(4); g.pause(false); close(g.time, .063); }
    if (interrupt === 'death') { p.lives = 0; g.tick(.1); p.lives = 5; }
    if (interrupt === 'reload') g.reload(p);
    if (interrupt === 'swap') p.gun = 1;
    if (interrupt === 'jump') g.tick(4);
    if (interrupt === 'release') g.release(p);
    for (let i = 0; i < 20; i++) g.tick(.1);
    assert.equal(p.shots, 1, interrupt);
    assert.equal(p.nextShot, null);
    p.held = true; g.fire(p);
    assert.equal(p.shots, 2, interrupt);
  }
});

test('One credit requires a complete run starting in chapter one', () => {
  const {g}=setup();
  Object.assign(g,{firstChapter:0,ended:true,used:0});
  assert.equal(g.report().oneCredit,true);
  g.used++;
  assert.equal(g.report().oneCredit,false);
  Object.assign(g,{firstChapter:2,used:0});
  assert.equal(g.report().oneCredit,false);
});

test('All weapons can be drawn on first use and retain their own magazine, including zero', () => {
  for (const variant of [false, true]) {
    const {g,p} = setup(0, variant);
    for (let id = 0; id < House.guns.length; id++) {
      g.switchGun(p,id);
      assert.equal(p.gun,id);
      assert.equal(p.ammo,g.loadout[id].cap);
      p.ammo = id;
    }
    for (let id = 0; id < House.guns.length; id++) {
      g.switchGun(p,id);
      assert.equal(p.ammo,id);
    }
  }
});

test('Switches stop the previous burst and reload without resetting the shot delay', () => {
  const {g,p,w,sounds} = setup();
  g.fire(p);
  g.switchGun(p,2);
  assert.equal(p.nextShot,null);
  assert.equal(p.held,false);
  assert.equal(p.shot,null);
  assert.equal(p.casings.length,0);
  g.fire(p);
  assert.equal(sounds.length,1);
  g.tick(.1);
  g.switchGun(p,3);
  assert.equal(p.ammo,w.cap-1);
  g.reload(p);
  assert.ok(p.load);
  g.switchGun(p,6);
  assert.equal(p.load,0);
  g.switchGun(p,3);
  assert.equal(p.ammo,w.cap-1);
  g.pause(true);g.switchGun(p,1);
  assert.equal(p.gun,3);
  g.pause(false);p.lives=0;g.switchGun(p,2);
  assert.equal(p.gun,3);
});

test('A joining player draws the chosen starting weapon and carries separate magazines', () => {
  const {g,p} = setup(4,true);
  g.startGun=4;g.join();
  const q=g.players[1];
  assert.equal(q.gun,4);
  assert.equal(q.ammo,House.mods[4].cap);
  p.ammo=1;q.ammo=3;
  for(const player of [p,q])g.switchGun(player,6);
  g.players=JSON.parse(JSON.stringify(g.players));
  for(const player of g.players)g.switchGun(player,4);
  assert.deepEqual(g.players.map(player=>player.ammo),[1,3]);
});

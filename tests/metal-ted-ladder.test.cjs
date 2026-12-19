const test = require('node:test');
const assert = require('node:assert/strict');
const { MetalGame, METAL_MISSIONS, METAL_MUZZLE } = require('../metal-ted/game.js');
require('../metal-ted/renderer.js');
require('../metal-ted/audio.js');

const tick = 1 / 120;
const fresh = (missionId = 'burgerhof') => new MetalGame().start({ missionId, seed: 732 });
const hold = { jump: true, fire: true, aimX: 1, aimY: 0 };
for (const [mission, support, ticks] of [
  ['burgerhof', 'deck-7', 121],
  ['chefetage', 'deck-7', 120],
  ['express', 'deck-4', 122],
  ['finale', 'deck-7', 126],
]) {
  test(mission + ' · climb and shoot from spawn without a jump or fall frame', () => {
    const g = fresh(mission), p = g.player, ladder = g.world.ladders[0];
    for (let i = 0; i < 220 && p.x < ladder.x - 14; i++) g.update(tick, { move: 1 });
    const before = g.shots;
    for (let i = 0; i < ticks; i++) {
      g.update(tick, hold);
      assert.equal(p.anim, 'climb');
      assert.ok(p.climbing && !p.grounded && p.ladder === ladder);
    }
    g.update(tick, hold);
    assert.ok(p.grounded && !p.climbing && !p.ladder);
    assert.equal(p.anim, 'idle');
    assert.equal(p.supportId, support);
    assert.equal(p.y, ladder.top);
    assert.ok(Math.abs(p.x - ladder.x) < 1e-5);
    assert.equal(g.shots - before, 5);
    assert.equal(p.hp, 5);
    g.update(tick, { ...hold, move: 1 });
    assert.ok(p.x > ladder.x && p.anim === 'run' && p.grounded);
  });
}

test('All 13 ladders transfer directly to solid footing, including when a lift is down', () => {
  const rig = Object.create(MetalRenderer.prototype);
  let count = 0;
  for (const m of METAL_MISSIONS) {
    for (const i of fresh(m.id).world.ladders.keys()) {
      const g = fresh(m.id), p = g.player, l = g.world.ladders[i];
      g.encounters = [];
      g.world.traps = [];
      g.enemies = [];
      p.x = l.x - 14;
      for (let j = 0; j < 360 && p.y > l.top; j++) {
        const oldY = p.y;
        g.update(tick, { jump: true });
        assert.ok(p.y < oldY && (p.anim === 'climb' || p.grounded));
        if (p.climbing) {
          const pose = rig._climbPose(p);
          assert.ok(pose.foot.y < l.bottom && pose.freeFoot.y < l.bottom);
          if (p.y < l.top + 16) assert.equal(pose.hand.y, l.top);
        }
      }
      const deck = g.platforms.find((q) => q.id === p.supportId);
      assert.ok(deck && deck.y === l.top && p.y === l.top && !p.climbing);
      g.update(tick, { move: 1, jump: true });
      assert.ok(p.grounded && p.anim === 'run' && p.supportId === deck.id);
      count++;
    }
  }
  assert.equal(count, 13);
});

test('The supporting diagonal stays on the same rungs across aim changes and redraws', () => {
  const rig = Object.create(MetalRenderer.prototype);
  const g = fresh(), p = g.player, l = g.world.ladders[0];
  p.x = l.x - 17;
  const grips = [], paws = [];
  const ctx = new Proxy({}, { get: (o, k) => o[k] ?? (() => {}) });
  Object.assign(rig, { images: {}, _face() {}, _gun() {}, time: 0 });
  rig._catPaw = (c, hx, hy, x, y) => paws.push({ x: p.x + (x + 4) * p.facing, y: p.y + y });
  g.onEvent = (e) => { if (e.type === 'rung') grips.push(e); };
  let last;
  for (let i = 0; i < 150 && p.y > l.top + 55; i++) {
    g.update(tick, { jump: true, aimX: p.facing * -1, aimY: -0.2 });
    const pose = rig._climbPose(p);
    paws.length = 0;
    rig._ted(ctx, p, tick);
    assert.equal(paws.length, 4);
    for (const point of [pose.hand, pose.foot])
      assert.ok(paws.some(({ x, y }) => x === point.x && y === point.y));
    assert.equal((pose.hand.y - (l.top - 9)) % 16, 0);
    assert.equal(pose.foot.y - pose.hand.y, 48);
    assert.equal(pose.foot.x - l.x, l.x - pose.hand.x);
    if (last && last.hand.y === pose.hand.y) {
      assert.deepEqual(last.hand, pose.hand);
      assert.deepEqual(last.foot, pose.foot);
      assert.notDeepEqual(last.freeFoot, pose.freeFoot);
    } else if (last) {
      assert.equal(last.hand.y - pose.hand.y, 16);
      assert.equal(last.hand.x, pose.foot.x);
      assert.equal(grips.at(-1).y, pose.hand.y);
    }
    rig.reducedMotion = true;
    const calm = rig._climbPose(p);
    assert.equal(Math.abs(calm.sway), 0);
    assert.deepEqual(calm.hand, pose.hand);
    rig.reducedMotion = false;
    last = pose;
  }
  assert.deepEqual(grips.map((e) => e.rung), [9, 8, 7, 6, 5, 4, 3, 2, 1]);
});

test('Immediate release, re-grip, hurt, throwing, last MG round and checkpoint keep independent states', () => {
  const g = fresh(), p = g.player, l = g.world.ladders[0];
  g.assist = false;
  p.x = l.x;
  for (let i = 0; i < 55; i++) g.update(tick, { jump: true });
  const y = p.y;
  g.update(tick, {});
  assert.ok(!p.climbing && !p.ladder && p.anim === 'fall' && p.vy > 0 && p.y > y);
  g.update(tick, { jump: true });
  assert.ok(p.climbing && p.anim === 'climb' && p.vy < 0);
  Object.assign(p, { weapon: 'mg', ammo: 1 });
  g._hurtPlayer(1, p.x - 40);
  const shots = [];
  g.onEvent = (e) => { if (e.type === 'shoot') shots.push(e); };
  g.update(tick, { ...hold, grenade: true, aimX: -1, aimY: -1 });
  assert.ok(p.hurtTime > 0 && p.throwTime > 0 && p.anim === 'climb' && p.ladder === l);
  assert.ok(p.facing === -1 && p.aim.y < 0 && p.weapon === 'pistol' && p.ammo === 0);
  const muzzle = METAL_MUZZLE.position(p, 'mg');
  assert.equal(shots.length, 1);
  assert.equal(shots[0].x, muzzle.x);
  assert.equal(shots[0].y, muzzle.y);
  g._saveCheckpoint('rung');
  g.update(tick, {});
  g.retryCheckpoint();
  assert.equal(g.player.ladder, g.world.ladders[0]);
  g.update(tick, hold);
  assert.ok(g.player.climbing && g.player.facing === 1 && g.player.anim === 'climb');
  g._enterVehicle();
  assert.ok(g.player.vehicle && !g.player.climbing && !g.player.ladder);
});

test('Climbing pace, fire and grip changes agree at 30, 60 and 120 Hz. Muting suppresses rung sounds.', () => {
  const runs = [30, 60, 120].map((hz) => {
    const g = fresh(), events = [];
    g.player.x = g.world.ladders[0].x - 14;
    g.onEvent = (e) => { if (['rung', 'shoot'].includes(e.type)) events.push([e.type, e.time, e.rung]); };
    for (let i = 0; i < hz * 1.2; i++) g.update(1 / hz, { ...hold, aimX: i < hz / 2 ? 1 : -1 });
    return [g.player.supportId, g.player.y, g.shots, events];
  });
  assert.deepEqual(runs[0], runs[1]);
  assert.deepEqual(runs[1], runs[2]);
  const audio = new MetalAudio(), samples = [];
  Object.assign(audio, { scene: 'play', context: { state: 'running', currentTime: 1 }, unlocked: true });
  audio._sample = (id) => samples.push(id);
  const e = { type: 'rung', x: 435, rung: 7 };
  audio.muted = true;
  audio.event(e);
  assert.deepEqual(samples, []);
  audio.muted = false;
  audio.event(e);
  audio.event(e);
  assert.deepEqual(samples, ['metal']);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const { MetalGame } = require('../metal-ted/game.js');
const play = require('./metal-ted-run.cjs');

const fresh = (missionId) => new MetalGame().start({ missionId, seed: 732 });
const tick = (g, input) => g.update(1 / 120, input);
function approach(g, x) {
  for (let n = 0; n < 800 && g.player.x < x; n++) tick(g, { move: 1 });
  assert.ok(g.player.x >= x);
}
function climb(id) {
  const g = fresh(id), l = g.world.ladders[0];
  approach(g, l.x - 14);
  for (let i = 0; i < 220 && g.player.y !== l.top; i++) tick(g, { jump: true });
  assert.equal(g.player.routeId, g.opening.upper.id);
  assert.ok(g.player.grounded && g.opening.crossing);
  return g;
}

// Diagnose 5. Drive every run from spawn, observing game events at their actual substep.
for (const [id, route, vehicle] of [
  ['express', 'path-348', 'jeep'],
  ['burgerhof', 'path-390', 'forklift'],
  ['burgerhof', 'underground', 'forklift'],
  ['chefetage', 'path-400', 'walker'],
]) {
  test(id + ' · full replay via ' + route + ' and its actual exit', () => {
    const g = fresh(id), r = g.world.routes.find((v) => v.id === route);
    const events = [];
    g.onEvent = (e) => {
      const p = g.player;
      if (['bonus', 'enemyDown', 'land'].includes(e.type))
        events.push({ ...e, px: p.x, py: p.y, route: p.routeId, grounded: p.grounded });
    };
    let contact = 0, climbing = 0, vent = false;
    const replay = play(g, 180, ({ player: p }) => {
      if (p.climbing) climbing++;
      if (p.routeId !== route) return;
      contact++;
      if (p.x < r.to && g.opening) assert.equal(g.opening.completed, null);
      if (p.underground) vent ||= g.hazards.some((h) =>
        h.kind === 'steam' && h.stage === 'warn' && h.y + h.h / 2 === g.world.tunnel.floor);
    }, route);
    assert.equal(replay.state, 'victory');
    assert.deepEqual(replay.vehicles, [vehicle]);
    assert.ok(contact > 0);
    assert.equal(climbing > 0, route !== 'underground');
    if (id === 'chefetage') return;
    assert.equal(g.result.openingRoute, route);
    const sniper = events.find((e) => e.type === 'enemyDown' && e.role === 'sniper' && e.route === route);
    if (route !== 'underground') assert.equal(sniper?.py, r.y);
    if (id === 'burgerhof') {
      assert.ok(g.opening.lightAt < g.opening.grateAt);
      const exit = events.find((e) => e.label === 'UMWEG +150');
      assert.ok(exit.px >= r.to && exit.px < r.to + 3);
      if (route === 'underground') assert.ok(vent && exit.py === g.groundY);
      assert.equal(g.result.challenge, true); // The crane objective is still independent.
    } else {
      assert.ok(Math.abs(sniper.px - 772) < 12 && sniper.grounded);
      assert.equal(events.some((e) => e.type === 'land' && e.px < r.to && e.px > r.start && e.py > r.y), false);
      const rewards = events.filter((e) => e.label === 'AUF DEM ZUGDACH +350');
      assert.equal(rewards.length, 1);
      const [exit] = rewards;
      assert.ok(exit.px >= r.to && exit.px < r.to + 3 && !exit.grounded && exit.py < r.y);
      assert.ok(g.result.rooftop && !g.result.challenge);
    }
  });
}

test('Ground and parallel train both win without a rooftop award', () => {
  for (const route of [null, 'path-1560']) {
    const g = fresh('express');
    assert.equal(play(g, 180, () => {}, route).state, 'victory');
    assert.equal(g.result.rooftop, false);
    assert.equal(g.result.challenge, !!route);
  }
});

test('Ladder and exit alone do not win the optional objective, nor does a helper kill', () => {
  const g = climb('express');
  approach(g, g.opening.upper.to + 8);
  assert.equal(g.kills, 0);
  assert.equal(g.opening.completed, 'path-348');
  assert.equal(g.opening.rooftop, false);

  // Isolate attribution. The helper shoots from above Ted, independently of his trigger.
  const h = climb('express');
  const guard = h.enemies.find((e) => e.routeId === h.opening.upper.id);
  h.player.helper = 2;
  tick(h, {});
  const helperShot = h.projectiles.find((q) => q.kind === 'arc');
  assert.ok(helperShot && !helperShot.fromRoof);
  h._damageEnemy(guard, guard.hp, helperShot);
  assert.ok(guard.dead && !h.opening.crossing.defended);
});

test('Two jumps via the lower shelf, a roof kill and a full exit still miss the ladder objective', () => {
  const g = fresh('express'), p = g.player, r = g.opening.upper;
  const shelf = g.platforms.find((s) => s.type === 'shelf' && s.x < r.to);
  approach(g, shelf.x - 44);
  for (const landing of [shelf.y, r.y]) {
    tick(g, { move: 1 });
    for (let n = 0; n < 140; n++) {
      tick(g, { move: 1, jump: true });
      assert.equal(p.climbing, false);
      if (p.grounded) break;
    }
    assert.equal(p.y, landing);
  }
  assert.equal(p.routeId, r.id);
  const sniper = g.enemies.find((e) => e.routeId === r.id);
  for (let n = 0; n < 215 && !sniper.dead; n++)
    tick(g, { fire: true, aimX: Math.sign(sniper.x - p.x), aimY: 0 });
  assert.ok(sniper.dead);
  approach(g, r.to + 8);
  assert.equal(g.opening.rooftop, false);
});

test('Horizontal fire on the terrace stops both elevated guards and prevents the lob', () => {
  for (const fire of [false, true]) {
    const g = climb('burgerhof'), r = g.opening.upper;
    const guards = g.enemies.filter((e) => e.routeId === r.id);
    assert.deepEqual(guards.map((e) => e.role), ['sniper', 'lobber']);
    let lobbed = false;
    g.onEvent = (e) => { if (e.type === 'enemyShoot' && e.role === 'lobber' && e.y < r.y) lobbed = true; };
    for (let n = 0; n < 750 && g.player.x < r.to; n++)
      tick(g, { move: 1, fire, aimX: 1, aimY: 0 });
    assert.equal(g.opening.completed, r.id);
    assert.equal(lobbed, !fire);
    assert.equal(guards.filter((e) => e.dead).length, fire ? 2 : 0);
  }
});

test('Dropping to the street before the terrace exit discards that branch', () => {
  const g = climb('burgerhof');
  approach(g, g.world.tunnel.entry + 100);
  tick(g, { jump: true, crouch: true, move: 1 });
  approach(g, g.opening.upper.to + 25);
  assert.equal(g.opening.completed, null);
  assert.equal(g.flags.routes.includes(g.opening.upper.id), false);
});

test('An open checkpoint preserves the firing attempt and a drop clears even a confirmed kill', () => {
  const g = climb('express');
  tick(g, { aimX: 1, aimY: 0, fire: true });
  const pending = g.projectiles.find((q) => q.fromRoof);
  assert.ok(pending);
  g._saveCheckpoint('mid-roof');
  g.retryCheckpoint();
  const restored = g.projectiles.find((q) => q.id === pending.id);
  assert.equal(restored.fromRoof, g.opening.crossing);
  assert.notEqual(restored.fromRoof, pending.fromRoof);
  assert.ok(!g.opening.crossing.defended && !g.opening.rooftop);
  for (let i = 0; i < 320 && !g.opening.crossing.defended; i++) tick(g, { move: 1, fire: true, aimX: 1, aimY: 0 });
  assert.ok(g.opening.crossing.defended && !g.opening.rooftop);
  g._saveCheckpoint('after-defence');
  tick(g, { jump: true, crouch: true, move: 1 });
  assert.equal(g.opening.crossing, null);
  assert.equal(g.opening.rooftop, false);
  g.retryCheckpoint();
  assert.ok(g.opening.crossing.defended && !g.opening.rooftop);
  const stopAt = g.mission.checkpoints[0];
  play(g, 20, () => {}, 'path-348', { stopAt });
  assert.ok(g.saved.includes(stopAt) && g.opening.rooftop);
  const score = g.score, bonus = g.stats.bonus;
  for (let i = 0; i < 2; i++) {
    g._finish(false);
    assert.equal(g.result.rooftop, false);
    g.retryCheckpoint();
    tick(g, {});
    assert.ok(g.opening.rooftop && !g.opening.crossing);
    assert.equal(g.score, score);
    assert.equal(g.stats.bonus, bonus);
  }
});

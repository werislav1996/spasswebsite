const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync(require.resolve('../callofteddy.html'), 'utf8');
const scope = {};
vm.runInNewContext(html.split('/* SEARCH ANCHOR: TEDDY_MODEL */')[1].split('/* CALL OF TEDDY')[0], scope);
const { createGame, WEAPONS, validCase, returns } = scope.TeddyModel;
const checkpoint = {
  version: 1, difficulty: 'normal', shots: 0, hits: 0, time: 0, weaponIndex: 0,
  weapons: WEAPONS.map(w => ({ ammo: w.capacity, reserve: w.startReserve })), pickups: []
};

function moveTo(p, x, y, sprint = true) {
  const d = Math.hypot(x - p.x, y - p.y);
  if (d < .12) return {};
  const dx = (x - p.x) / d, dy = (y - p.y) / d;
  const c = Math.cos(p.a), s = Math.sin(p.a);
  return { forward: dx * c + dy * s, strafe: dy * c - dx * s, sprint };
}

function secureDepot(hz) {
  const game = createGame(), { s, events } = game, p = s.player;
  const points = [
    [6.5, 5.5], [9.5, 5.5], [18.5, 5.5], [18.5, 7.5], [18.5, 6.5],
    [22.5, 6.5], [22.5, 5.5], [26.5, 5.5], [26.5, 9.5], [25, 9.5],
    [25, 14.5], [25, 18.5], [22.5, 18.5], [25.5, 18.5], [25.5, 19.5]
  ];
  // Aim as the browser does. No writing to positions, health, timers or triggers.
  for (const [x, y] of points) {
    for (let i = 0; i < hz * 8 && !s.objective.collected; i++) {
      let target, nearest = 13;
      for (const e of s.enemies) {
        if (e.dead || (e.boss && !s.bossActive)) continue;
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < nearest && game.lineOfSight(p.x, p.y, e.x, e.y)) {
          nearest = d;
          target = e;
        }
      }
      if (!target && Math.hypot(p.x - x, p.y - y) < .12) break;
      p.a = Math.atan2((target?.y ?? y) - p.y, (target?.x ?? x) - p.x);
      p.pitch = 0;
      game.update(1 / hz, { ...moveTo(p, x, y), fire: !!target });
      assert.equal(s.status, 'playing');
    }
  }
  const milestones = events.filter(e => ['bossIntro', 'objective', 'caseCheckpoint'].includes(e.type));
  assert.deepEqual(Array.from(milestones, e => e.stage || e.type), ['bossIntro', 'available', 'collected', 'caseCheckpoint']);
  assert.equal(s.kills, 10);
  assert.ok(validCase(milestones.at(-1).data));
  assert.equal(s.enemies.length, 12);
  return game;
}

function runRoute(game, index, hz, mode) {
  const { s, events } = game, p = s.player;
  const actors = s.enemies.filter(e => !e.dead);
  const start = s.time, initialShots = s.shots, dt = 1 / hz;
  const time = () => +(s.time - start).toFixed(2);
  const sight = [], steps = [], warnings = [], shots = [], hits = [];
  const seen = new Set();
  events.length = 0;
  function tick(input) {
    const before = actors.map(e => [e.x, e.y]);
    game.update(dt, input);
    for (const [i, e] of actors.entries()) {
      const [x, y] = before[i];
      assert.ok(Math.hypot(e.x - x, e.y - y) <= 2 * dt, 'no teleport');
      assert.ok(game.canWalk(e.x, e.y, .24));
      if (!seen.has(e) && game.lineOfSight(p.x, p.y, e.x, e.y)) {
        seen.add(e);
        sight.push({ role: e.role, time: time() });
      }
    }
    for (const e of events.splice(0)) {
      if (e.type === 'enemyStep') steps.push(time());
      if (e.type === 'enemyWindup') warnings.push({ role: e.role, time: time() });
      if (e.type === 'hurt') hits.push(time());
      if (e.type !== 'enemyShoot') continue;
      const shooter = s.enemies[e.enemyId];
      assert.ok(game.lineOfSight(shooter.x, shooter.y, p.x, p.y), 'no shot through cover');
      assert.ok(game.lineOfSight(e.x, e.y, e.targetX, e.targetY), 'barrel clear of the corner');
      assert.ok(game.lineOfSight(shooter.x, shooter.y, e.targetX, e.targetY), 'locked point still in sight');
      shots.push({ role: e.role, time: time() });
    }
  }
  let reacted = false;
  for (const [x, y] of returns[index].points) {
    for (let i = 0; i < 10 * hz && s.status === 'playing' && Math.hypot(p.x - x, p.y - y) >= .12; i++) {
      tick(moveTo(p, x, y, mode !== 'walk'));
      if (reacted || !warnings.length) continue;
      reacted = true;
      if (mode === 'stop') for (let j = 0; j < 2 * hz; j++) tick({});
      if (mode === 'reverse') {
        const [u, v] = returns[index].points[1];
        for (let j = 0; j < 3 * hz && Math.hypot(u - p.x, v - p.y) >= .12; j++) tick(moveTo(p, u, v));
        assert.ok(Math.hypot(u - p.x, v - p.y) < .12);
        for (const e of actors) {
          assert.equal(e.aimWarning, false);
          assert.equal(e.warnX, null);
          assert.equal(e.burstRemaining, 0);
          assert.equal(e.muzzleFlash, 0);
        }
      }
    }
  }
  const first = index ? 'flanker' : 'guard';
  assert.equal(s.status, 'won');
  assert.equal(s.shots - initialShots, 0);
  assert.equal(sight[0].role, first);
  assert.equal(warnings[0].role, first);
  assert.ok(sight[0].time <= warnings[0].time);
  if (index) {
    assert.ok(steps.length >= 2 && steps[1] < sight[0].time);
  } else assert.equal(steps.length, 0);
  assert.ok(shots.length >= 2);
  if (mode === 'sprint' || mode === 'natural') assert.equal(hits.length, 0);
  if (mode === 'walk' && index === 1) assert.equal(hits.length, 0);
  if (mode === 'stop') {
    assert.deepEqual(shots.slice(0, 2).map(e => e.role), [first, first]);
    assert.ok(hits.length >= 2);
  }
  return {
    hz, route: index ? 'Gelb' : 'Grün', mode,
    step: steps[0] ?? '-', sight: sight[0].time, aim: warnings[0].time,
    fire: shots[0].time, shots: shots.length, time: time(), hp: p.hp, status: s.status
  };
}

test('Checkpoint and natural return. Times in seconds since pickup, no player shots on return', () => {
  const rows = [];
  for (const hz of [30, 60, 120]) {
    for (const index of [0, 1]) {
      for (const mode of ['sprint', 'walk', 'stop', 'reverse', 'natural']) {
        const game = mode === 'natural' ? secureDepot(hz) : createGame({}, checkpoint);
        rows.push(runRoute(game, index, hz, mode));
      }
    }
  }
  console.table(rows);
});

test('A clean sprint dodges both normal and slower rounds at all seven rates', () => {
  for (const difficulty of ['normal', 'easy']) for (const hz of [20, 30, 45, 60, 90, 120, 144]) {
    for (const index of [0, 1]) {
      const game = createGame({}, { ...checkpoint, difficulty });
      const row = runRoute(game, index, hz, 'sprint');
      assert.equal(row.hp, 100);
    }
  }
});

test('Both reinforcements are fully behind cover across the pickup circle', () => {
  const game = createGame({}, checkpoint);
  const { x, y } = game.s.objective;
  assert.equal(game.map()[21][18], 0);
  assert.notEqual(game.map()[20][18], 0);
  for (const e of game.s.enemies.filter(e => !e.dead)) {
    for (let i = 0; i < 360; i++) {
      const px = x + Math.cos(i * Math.PI / 180) * .8, py = y + Math.sin(i * Math.PI / 180) * .8;
      if (!game.canWalk(px, py)) continue;
      const a = Math.atan2(py - e.y, px - e.x);
      for (const side of [-.45, 0, .45]) {
        assert.ok(!game.lineOfSight(px, py, e.x - Math.sin(a) * side, e.y + Math.cos(a) * side));
      }
    }
  }
});

// Run the actual pose selector with the drawing calls reduced to their arguments.
const view = { sprites: {}, tau: 2 * Math.PI, reducedMotion: false, dianaFrame: (_, pose) => pose };
vm.runInNewContext(html.slice(html.indexOf('  function dianaPoses('), html.indexOf('  function objectiveSprite(')), view);
const poses = view.sprites.guard = view.dianaPoses('guard');

test('Gait uses distance, reaches all eight poses and plants a boot at the post', () => {
  const game = createGame({}, checkpoint), guard = game.s.enemies.at(-1);
  const frames = new Set();
  let planted = false;
  for (let i = 0; i < 120; i++) {
    const { x, y, gait } = guard;
    game.update(1 / 60);
    const distance = Math.hypot(x - guard.x, y - guard.y);
    if (distance > 0) {
      assert.ok(Math.abs((gait + distance * 8 / 1.12) % 8 - guard.gait) < 1e-8);
      const pose = view.dianaPose(guard, 0, 0);
      assert.equal(pose, view.dianaPose(guard, 4.2, 0));
      frames.add(pose);
    } else if (guard.plantTime) {
      planted = true;
      assert.ok(Math.abs(view.dianaPose(guard, 0, 0).lift) < 1e-8);
    } else assert.equal(guard.gait, gait);
  }
  assert.equal(frames.size, 8);
  assert.ok(planted);
});

function approachGuard() {
  const game = createGame({}, checkpoint), guard = game.s.enemies.at(-1);
  const p = game.s.player;
  for (const [x, y] of [[25.5, 18.5], [20.5, 18.5]]) {
    for (let i = 0; i < 180 && !guard.aimWarning && Math.hypot(x - p.x, y - p.y) >= .12; i++) {
      game.update(1 / 60, moveTo(p, x, y));
    }
  }
  assert.ok(guard.aimWarning);
  return { game, guard, p };
}

test('The shoulder rises, both rounds commit at 55%, a strafe changes the visible bearing and avoids the burst', () => {
  const { game, guard, p } = approachGuard();
  const rise = new Set();
  for (let i = 0; i < 60 && guard.warnX === null; i++) {
    assert.ok(guard.windupProgress < .55);
    rise.add(view.dianaPose(guard, 1, 0).charge);
    game.update(1 / 60);
  }
  assert.equal(rise.size, 3);
  assert.ok(guard.windupProgress >= .55);
  const x = p.x, y = p.y;
  assert.equal(guard.warnX, x);
  assert.equal(guard.warnY, y);
  assert.equal(view.dianaPose(guard, 0, view.aimOffset(guard, p)), poses.aim[1]);
  for (let i = 0; i < 13; i++) game.update(1 / 60, moveTo(p, x, y + 1));
  const track = view.aimOffset(guard, p);
  assert.notEqual(track, 0);
  assert.equal(view.dianaPose(guard, 0, track).track, track);
  for (let i = 0; i < 60; i++) game.update(1 / 60);
  const shots = game.events.filter(e => e.type === 'enemyShoot' && e.enemyId === guard.id);
  assert.equal(shots.length, 2);
  assert.ok(shots.every(e => e.targetX === x && e.targetY === y));
  assert.equal(p.hp, 100);
});

test('Counter-fire during windup cancels the pose and pending rounds', () => {
  const { game, guard, p } = approachGuard();
  p.a = Math.atan2(guard.y - p.y, guard.x - p.x);
  for (let i = 0; i < 90; i++) game.update(1 / 60, { fire: !guard.dead });
  assert.equal(guard.dead, true);
  assert.equal(game.s.shots, 3);
  assert.equal(guard.aimWarning, false);
  assert.equal(guard.muzzleFlash, 0);
  assert.equal(guard.burstRemaining, 0);
  assert.equal(guard.warnX, null);
  assert.ok(!game.events.some(e => e.type === 'enemyShoot'));
});

test('A slow peek from the service lane isolates the flanker before the guard can aim', () => {
  const game = createGame({}, checkpoint), p = game.s.player;
  const [flanker, guard] = game.s.enemies.slice(-2);
  const visible = e => game.lineOfSight(p.x, p.y, e.x, e.y);
  for (const [x, y] of returns[1].points.slice(1, 3)) {
    for (let i = 0; i < 600 && !visible(flanker) && Math.hypot(x - p.x, y - p.y) >= .12; i++) {
      const input = moveTo(p, x, y, false);
      if (p.x < 21) input.forward *= .45;
      game.update(1 / 60, input);
    }
  }
  assert.ok(visible(flanker) && !visible(guard));
  assert.ok(game.events.some(e => e.type === 'enemyStep'));
  p.a = Math.atan2(flanker.y - p.y, flanker.x - p.x);
  for (let i = 0; i < 60 && !flanker.dead; i++) game.update(1 / 60, { fire: true });
  assert.equal(flanker.dead, true);
  assert.ok(!game.events.some(e => e.type === 'enemyShoot' || (e.type === 'enemyWindup' && e.role === 'guard')));
});

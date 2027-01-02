const test = require('node:test');
const assert = require('node:assert/strict');
const {
  MetalGame,
  METAL_MISSIONS: missions,
  METAL_ROLES: roles,
  METAL_WEAPONS: weapons,
  METAL_GRENADE: grenade,
} = require('../metal-ted/game.js');
const play = require('./metal-ted-run.cjs');
const fresh = (missionId = 'burgerhof', seed = 732) => new MetalGame().start({ missionId, seed });
const step = (g, n, input = {}) => {
  for (let i = 0; i < n; i++) g.update(1 / 60, input);
};
const close = (a, b, t = 0.001) => assert.ok(Math.abs(a - b) < t, a + ' ≠ ' + b);
test('Campaign has unique bosses and genuinely used roles, guns and vehicles', () => {
  const set = new Set(),
    guns = new Set(['pistol']),
    bosses = new Set(),
    rides = new Set();
  assert.equal(missions.length, 7);
  assert.equal(Object.keys(roles).length, 24);
  for (const m of missions) {
    const g = fresh(m.id);
    bosses.add(m.mini);
    bosses.add(m.boss);
    rides.add(m.vehicle[0]);
    assert.ok(g.encounters.some((s) => s.type === 'mid'));
    assert.ok(m.checkpoints.length >= 3);
    assert.equal(new Set(g.props.filter((q) => q.secret).map((q) => q.secret)).size, 3);
    for (const q of g.pickups) if (q.weapon) guns.add(q.weapon);
    for (const q of g.props) if (weapons[q.reward]) guns.add(q.reward);
    for (const e of g.enemies) set.add(e.role);
    for (const s of g.encounters) {
      for (const a of s.groups) for (const r of a.roles) set.add(r);
      if (['sabotage', 'machine', 'rescue'].includes(s.type)) assert.ok(g.props.find((q) => q.x === s.target));
    }
  }
  assert.equal(bosses.size, missions.length * 2);
  assert.deepEqual(rides, new Set(Object.keys(globalThis.METAL_VEHICLES)));
  assert.deepEqual(set, new Set(Object.keys(roles)));
  assert.deepEqual(guns, new Set(Object.keys(weapons)));
});
for (const m of missions) {
  test(m.id + ' · fixed-step replay from spawn to victory, all stages and vehicle', () => {
    const g = fresh(m.id),
      attacks = new Set();
    const result = play(g, 150, (g) => {
      assert.ok(Number.isFinite(g.cameraY) && Number.isFinite(g.cameraX));
      assert.ok(g.player.x >= g.cameraX - 2 && g.player.x <= g.cameraX + g.viewWidth + 2, 'horizontal camera');
      assert.ok(g.player.y >= g.cameraY + 35 && g.player.y < g.cameraY + 540 / g.zoom + 100, 'vertical camera');
      if (g.boss?.state === 'attack') attacks.add(g.boss.family + '-' + g.boss.phase);
    });
    assert.equal(result.state, 'victory', JSON.stringify(result));
    assert.equal(g.stats.minis, 1);
    assert.deepEqual(result.vehicles, [m.vehicle[0]]);
    const expected = [m.mini, m.boss].flatMap((id) => globalThis.METAL_BOSSES[id][1].map((_, i) => id + '-' + (i + 1)));
    assert.deepEqual(result.phases, expected);
    for (const s of expected) if (!s.startsWith('squad')) assert.ok(attacks.has(s), 'no attack ' + s);
    assert.equal(g.encounters.find((s) => s.type === 'mid').done, true);
    if (m.exit) assert.ok(g.escape && g.player.x >= m.length - 95);
    assert.ok(!g.lastCallbackError);
    assert.ok(g.result.accuracy <= 100);
  });
  test(m.id + ' · every branch from ground to exit via jump, lift ladder or service grate', () => {
    for (const route of fresh(m.id).world.routes) {
      const g = fresh(m.id),
        p = g.player;
      // Isolate geometry from damage and the director. No position changes after approach.
      p.x = route.from - (route.access === 'grate' ? 90 : 148);
      g.cameraX = Math.max(0, p.x - 265);
      g.encounters = [];
      g.enemies = [];
      g.world.traps = [];
      const ladder = g.world.ladders.find((l) => l.top === route.y && l.x >= route.from && l.x < route.to);
      let onDeck = false,
        exit = false,
        extreme = 0;
      for (let i = 0; i < 600; i++) {
        const climb = ladder && p.x >= ladder.x - 22 && p.x < ladder.x + 35 && p.y > route.y + 3;
        g.update(1 / 60, {
          move: climb ? 0 : 1,
          fire: true,
          aimX: 1,
          aimY: 0,
          jump: !!climb || (!ladder && route.access !== 'grate' && p.x > route.from - 125 && p.x < route.from + 88),
          crouch: route.access === 'grate' && Math.abs(p.x - route.from) < 42,
        });
        if (p.routeId === route.id && Math.abs(p.y - route.y) < 3) {
          onDeck = true;
          extreme = Math.max(extreme, Math.abs(g.cameraY));
        }
        if (p.x > route.to + 1) {
          exit = true;
          break;
        }
      }
      assert.ok(onDeck && exit && extreme > 60, route.id + ' ' + [p.x, p.y, extreme]);
      assert.equal(!!p.underground, false);
    }
  });
  test(m.id + ' · a full encounter-enabled run via each alternate route', () => {
    for (const route of fresh(m.id).world.routes) {
      const g = fresh(m.id);
      let used = false;
      const replay = play(
        g,
        150,
        (game) => {
          const p = game.player;
          if (p.routeId === route.id && p.x > (route.from + route.to) / 2 && p.grounded) used = true;
        },
        route.id
      );
      assert.ok(used && g.flags.routes.includes(route.id), m.id + ' ' + route.label);
      assert.equal(replay.state, 'victory', route.label + ' ' + JSON.stringify(replay));
    }
  });
  test(m.id + ' · checkpoint is a reusable snapshot including random generator and shared state', () => {
    const g = fresh(m.id),
      p = g.player;
    const secret = g.props.find((q) => q.secret);
    g._damageProp(secret, 999);
    g._takePickup({ type: 'weapon', weapon: 'arc', x: p.x, y: p.y });
    g.player.x = g.vehicle.x;
    g._enterVehicle();
    g._shoot();
    g._special();
    g._spawnGroup(g.encounters[0]);
    g._saveCheckpoint('fixture');
    const score = g.score,
      expected = g._rand(),
      saved = g._checkpointData.data;
    for (let i = 0; i < 2; i++) {
      g._exitVehicle(true);
      g.props.length = 0;
      g.enemies.length = 0;
      g.arrivals.length = 0;
      g.flags.secrets.length = 0;
      g.score += 10000;
      g.player.hp = 0;
      g._finish(false);
      g.retryCheckpoint();
      assert.equal(g.score, score);
      assert.equal(g.player.hp, saved.player.hp);
      assert.equal(g.player.weapon, 'arc');
      assert.equal(g.player.x, m.vehicle[1]);
      assert.equal(g.player.vehicle.type, m.vehicle[0]);
      assert.equal(g.player.vehicle.cool, 4);
      assert.equal(g.world.platforms, g.platforms);
      assert.equal(g.world.props, g.props);
      assert.equal(g.flags.secrets.length, 1);
      assert.ok(g.projectiles[0].hitIds instanceof Set);
      assert.ok(g.arrivals.some((a) => a.enemyIds.length));
      assert.deepEqual(g.enemies, saved.enemies);
      assert.deepEqual(g.encounters, saved.encounters);
      g._damageProp(
        g.props.find((q) => q.secret),
        999
      );
      assert.equal(g.score, score);
      assert.equal(g._rand(), expected);
    }
  });
}
test('Pre-destroyed targets, missing optional enemies, defense and escape never keep a gate locked', () => {
  for (const m of missions)
    for (const [i, scene] of m.scenes.entries()) {
      if (['mid', 'climb'].includes(scene.type)) continue;
      const g = fresh(m.id);
      g.encounters = g.encounters.slice(i, i + 1);
      g.player.x = scene.x;
      const target = g.props.find((q) => q.x === scene.target);
      if (target) g._damageProp(target, 999);
      g._updateDirector(0.02);
      if (scene.type === 'defend') g._updateDirector(scene.duration + 1);
      if (!target && !scene.duration) {
        g.player.x += 1440;
        g._updateDirector(0.016);
      }
      assert.equal(g.gate, null, m.id + ' ' + scene.objective);
    }
});
test('Every old role alternates patterns, every role telegraphs and recovers, offscreen shots are suppressed', () => {
  for (const role of Object.keys(roles)) {
    const g = fresh();
    g.enemies = [];
    g.props = [];
    g.world.traps = [];
    const e = g._spawnEnemy(role, 192);
    e.state = 'walk';
    e.revealed = true;
    const states = new Set(),
      patterns = new Set();
    g.player.invulnerable = 100;
    for (let i = 0; i < 1200; i++) {
      if (Math.abs(e.x - g.player.x) > roles[role].range + 10) e.x = 193;
      g.time += 1 / 60;
      g._updateEnemy(e, 1 / 60);
      states.add(e.state);
      if (e.state === 'aim') patterns.add(e.pattern);
    }
    for (const state of ['aim', 'attack', 'recover']) assert.ok(states.has(state), role + ' ' + state);
    if (!roles[role].tone) assert.ok(patterns.size >= 2, role);
    const shots = g.projectiles.length;
    e.x = 1300;
    g._enemyState(e, 'attack');
    g._updateEnemy(e, 0.02);
    assert.equal(g.projectiles.length, shots);
    g._damageEnemy(e, 999, { kind: 'nova' });
    assert.ok(e.dead);
    const kills = g.kills;
    g._damageEnemy(e, 999);
    assert.equal(g.kills, kills);
  }
});
test('Shot, thermal effects, charge, arcing, bouncing and every weapon ammo pool', () => {
  for (const [key, w] of Object.entries(weapons)) {
    const g = fresh();
    g.player.weapon = key;
    g.player.ammo = w.ammo;
    g._shoot();
    assert.equal(g.projectiles[0].kind, key);
    assert.ok(g.projectiles[0].damage > 0);
    assert.equal(g.player.ammo, key === 'pistol' ? 0 : w.ammo - 1);
  }
  const g = fresh();
  g.enemies = [];
  const a = g._spawnEnemy('gunner', 225),
    b = g._spawnEnemy('heavy', 298);
  g._damageEnemy(a, 9, { kind: 'arc' });
  assert.ok(b.hp < b.maxHp);
  g._damageEnemy(a, 9, { kind: 'ice' });
  assert.ok(a.frozen > g.time);
  g._damageEnemy(b, 10, { kind: 'acid' });
  const hp = b.hp;
  g._updateEnemy(b, 0.2);
  assert.ok(b.hp < hp);
  const q = g._projectile({ team: 'player', x: 85, y: 401, vx: 30, vy: 300, r: 5, kind: 'plasma' });
  g._updateProjectiles(0.06);
  assert.ok(q.vy < 0);
  const charge = fresh();
  charge.player.weapon = 'charge';
  charge.player.ammo = 5;
  step(charge, 26, { fire: true });
  assert.equal(charge.shots, 0);
  step(charge, 1);
  assert.ok(charge.projectiles[0].damage > weapons.charge.damage * 2);
  const path = grenade.trajectory(g.player, g);
  assert.ok(path.length > 10);
});
test('Support abilities heal, repair, shield and direct allies, with attack cooldowns', () => {
  for (const [role, pattern, target] of [
    ['medic', 'heal', 'gunner'],
    ['mechanic', 'repair', 'turret'],
    ['generator', 'field', 'runner'],
    ['commander', 'order', 'heavy'],
  ]) {
    const g = fresh();
    g.enemies = [];
    const e = g._spawnEnemy(role, 310),
      q = g._spawnEnemy(target, 278);
    q.hp = 20;
    e.pattern = pattern;
    g._attackEnemy(e, 0.02);
    assert.ok(q.hp > 20 || q.field > 0 || q.order > 0, role);
    const hp = q.hp;
    g._attackEnemy(e, 0.02);
    assert.equal(q.hp, hp);
  }
});
test('Collapsing floors can be retried, moving supports carry actors, walls and fuses act once', () => {
  const g = fresh('abriss'),
    p = g.player;
  const lift = g.platforms.find((s) => s.type === 'lift');
  p.supportId = lift.id;
  p.x = lift.x + 30;
  p.y = lift.y;
  g._movingWorld(0.016);
  close(p.y, lift.y);
  const s = g.platforms.find((q) => q.type === 'collapse');
  s.fallAt = 0.12;
  g.time = 1;
  g._movingWorld(1);
  assert.ok(s.gone && !s.blockGrenades);
  const l = fresh('chefetage'),
    power = l.props.find((p) => p.type === 'power');
  l._hazard('laser', 115, 350, 10, 140, 0.1, 1);
  l._damageProp(power, 999);
  assert.ok(l.flags.powerOff && !l.hazards.length);
  const sw = l.props.find((q) => q.type === 'switch');
  l._useSwitch(sw);
  l._damageProp(sw, 500);
  assert.equal(l.flags.belt, -1);
  const wall = l.props.find((q) => q.type === 'wall');
  l._damageProp(wall, 500);
  const score = l.score;
  l._damageProp(wall, 500);
  assert.equal(score, l.score);
  assert.equal(l.flags.secrets.length, 1);
});
test('Paused time, deterministic input stream, restarted checkpoint and pools', () => {
  const a = fresh(),
    b = fresh();
  step(a, 122, { fire: true, move: 1 });
  step(b, 122, { fire: true, move: 1 });
  assert.deepEqual(a.enemies, b.enemies);
  const t = a.time;
  a.pause(true);
  step(a, 120);
  assert.equal(a.time, t);
  a.pause(false);
  for (let i = 0; i < 200; i++) a._projectile({ team: 'player', x: 14, y: 22, vx: 2, vy: 1 });
  assert.equal(a.projectiles.length, 160);
  a._saveCheckpoint('again');
  a._finish(false);
  a.retryCheckpoint();
  assert.equal(a.time, t);
  assert.equal(a.state, 'playing');
});

test('Destroyed gate, wall and supports stay destroyed across retries without duplicated bonuses', () => {
  const g = fresh('chefetage'),
    wall = g.props.find((q) => q.type === 'wall');
  const solid = g.solids.find((s) => s.id === wall.id);
  assert.equal(solid.blockActors, true);
  g._damageProp(wall, 100);
  assert.ok(!solid.blockActors);
  const event = g.encounters.find((s) => s.type === 'sabotage');
  g.player.x = event.x;
  g._updateDirector(0.016);
  assert.equal(g._activeGate, event);
  g._saveCheckpoint('sabotage');
  const complete = () => {
    const machine = g.props.find((q) => q.x === event.target);
    g._damageProp(machine, 110);
    g._updateDirector(0.016);
    assert.equal(g._activeGate, null);
    assert.equal(g.gate, null);
    return [g.score, g.pickups.filter((q) => q.type === 'repair').length, g.flags.secrets.length];
  };
  const once = complete();
  g.retryCheckpoint();
  assert.equal(g._activeGate, g.encounters[event.index]);
  assert.equal(g.world.props, g.props);
  assert.ok(!g.solids.find((s) => s.id === wall.id).blockActors);
  assert.deepEqual(complete(), once);
});
test('A miniboss preserves later guards, boss checkpoints retain entry phases and the exit cannot loop', () => {
  for (const m of missions) {
    const g = fresh(m.id);
    const mid = g.encounters.find((s) => s.type === 'mid');
    g.player.x = mid.x;
    g._beginBoss(mid);
    const waiting = g.waitingGuards.map((e) => e.id);
    g.boss.hp = 1;
    g.player.hp = 0;
    g._finish(false);
    g.retryCheckpoint();
    assert.equal(g.boss.hp, g.boss.maxHp);
    assert.equal(g.boss.phase, 1);
    assert.ok(g.boss.mini);
    g._afterBoss(g.boss);
    assert.deepEqual(
      g.enemies.map((e) => e.id),
      waiting
    );
    assert.ok(!g.boss);
    assert.equal(g.encounters.find((s) => s.type === 'mid').done, true);
  }
});
test('Each main boss is beatable from its own Rush loadout at a narrow viewport', () => {
  for (const m of missions) {
    const g = new MetalGame();
    g.setViewport(600);
    g.start({ missionId: m.id, rush: true });
    const result = play(g, 120);
    assert.equal(result.state, 'victory', m.id);
    assert.equal(g.stats.minis, 0);
  }
});

test('Train gaps catch a fall below the lip, recover on the near side and allow a running jump', () => {
  for (const jump of [false, true]) {
    const g = fresh('express'),
      p = g.player;
    g.enemies = [];
    g.encounters = [];
    g.world.traps = [];
    p.x = 1090;
    p.vx = 235;
    p.invulnerable = 0;
    const hp = p.hp;
    let fell = false;
    for (let i = 0; i < 53; i++) {
      g.update(1 / 60, { move: 1, jump: jump && i < 12 });
      if (p.y > 460) fell = true;
      if (p.hp < hp) break;
    }
    assert.equal(fell, !jump);
    assert.equal(p.hp, hp - (jump ? 0 : 1));
    if (jump) assert.ok(p.x > 1215);
    else assert.ok(p.x < 1135 && p.grounded);
  }
});
test('A wall opens one loft per mission with one reward, both survive a checkpoint', () => {
  for (const m of missions) {
    const g = fresh(m.id),
      wall = g.props.find((q) => q.type === 'wall');
    assert.ok(wall);
    g._damageProp(wall, 999);
    g._saveCheckpoint('loft');
    g._finish(false);
    g.retryCheckpoint();
    g._damageProp(
      g.props.find((q) => q.id === wall.id),
      999
    );
    assert.equal(g.platforms.filter((s) => s.id === wall.id + '-loft').length, 1);
    assert.equal(g.pickups.filter((q) => q.x === wall.x + 56 && q.type === 'nova').length, 1);
    const p = g.player;
    p.x = wall.x + 50;
    p.y = wall.y;
    p.grounded = true;
    g.world.traps = [];
    g.encounters = [];
    g.enemies = [];
    step(g, 48, { jump: true });
    assert.equal(p.supportId, wall.id + '-loft', m.id);
  }
});
test('A harbor crane does not count as landing the boat', () => {
  const g = fresh('hafen');
  g._useSwitch(g.props.find((q) => q.type === 'switch'));
  assert.ok(g.flags.load);
  assert.equal(g.flags.challenge, false);
  g.player.x = g.vehicle.x;
  g._enterVehicle();
  g.player.x = g.vehicle.endX;
  g._updatePlayer(0.01, { move: 0 });
  assert.equal(g.flags.challenge, true);
});

test('Finale starts with a rescue. Only the two gate cages can deploy the hangar bridge', () => {
  const g = fresh('finale'), bridge = g.world.bypass;
  assert.equal(fresh('chefetage').encounters[0].type, 'stealth');
  assert.equal(fresh('chefetage').world.bypass, undefined);
  assert.equal(g.encounters[0].type, 'rescue');
  assert.ok(g.encounters[0].x <= g.player.x);
  const decks = () => g.world.platforms.filter(s => s.routeId === bridge.id);
  const ladders = () => g.world.ladders.filter(l => l.top === bridge.y);
  const spark = () => g.world.traps.filter(s => s.routeId === bridge.id);
  const cages = g.props.filter(q => q.crew);
  assert.equal(cages.length, 2);
  g._damageProp(g.props.find(q => q.type === 'cage' && !q.crew), 80);
  assert.equal(g.rescued, 1);
  assert.equal(bridge.crew, 0);
  assert.ok(!g.world.routes.includes(bridge) && !ladders().length && !decks().length);
  g._damageProp(cages[1], 80);
  const score = g.score;
  g._damageProp(cages[1], 80);
  assert.equal(bridge.crew, 1);
  assert.equal(g.score, score);
  assert.ok(g.world.routes.includes(bridge));
  assert.equal(decks().length, 3);
  assert.equal(ladders().length, 1);
  assert.equal(spark().length, 1);
  g._damageProp(cages[0], 80);
  assert.equal(bridge.crew, 2);
  assert.equal(spark().length, 0);
  assert.equal(decks().length, 3);
  assert.equal(ladders().length, 1);
  g.start('finale');
  assert.equal(g.world.bypass.crew, 0);
  assert.equal(decks().length, 0);
});

for (const [crew, climb, drop] of [[0,false,false], [1,true,false], [2,true,false], [2,false,false], [2,true,true]]) {
  test('Finale via actual hangar checkpoint · ' + crew + ' rescued · ' +
    (drop ? 'fall back to combat' : climb ? 'cross' : 'walker'), () => {
    const g = fresh('finale');
    const id = g.world.bypass.id, route = climb ? id : null;
    play(g, 60, () => {}, route, { crew, stopAt: 2580 });
    assert.deepEqual(g.saved, [1560, 2580]);
    assert.equal(g.world.bypass.crew, crew);
    assert.equal(g.rescued, crew);
    const saved = g._checkpointData.data;
    for (let n = 0; n < 2; n++) {
      // Simulate changes after the checkpoint, then use the same retry as the result screen.
      const cage = g.props.find(q => q.crew && !q.destroyed);
      if (cage) g._damageProp(cage, 999);
      g._finish(false);
      g.retryCheckpoint();
      const bridge = g.world.bypass;
      assert.equal(g.rescued, crew);
      assert.equal(g.score, saved.score);
      assert.equal(bridge.crew, crew);
      assert.equal(g.world.routes.includes(bridge), crew > 0);
      assert.equal(g.platforms.filter(q => q.routeId === id).length, crew ? 3 : 0);
      assert.equal(g.world.traps.some(q => q.routeId === id), crew === 1);
      assert.equal(g.player.routeId === id, climb);
      assert.equal(!!g.player.vehicle, !climb);
    }
    const result = play(g, 160, () => {}, route, { crew, drop });
    const skipped = climb && !drop, hangar = g.encounters.find(q => q.event === 'hangar');
    assert.equal(result.state, 'victory', JSON.stringify(result));
    assert.equal(!!g.flags.hangarBypassed, skipped);
    assert.equal(hangar.spawned, skipped ? 0 : 4);
    assert.ok(hangar.done && g.result.won && g.result.missionId === 'finale');
    assert.equal(g.result.minis, 1);
    assert.deepEqual(result.phases, ['squad-1','napf-1','napf-2','napf-3','napf-4']);
    assert.deepEqual(result.vehicles, climb ? [] : ['walker']);
    assert.ok(g.saved.includes('escape') && g.player.x >= g.mission.length - 95);
    assert.equal(g.result.rescued, g.rescued);
    assert.ok(g.rescued >= crew);
    if (!crew) assert.equal(g.rescued, 0);
  });
}

test('All 44 live campaign checkpoints resume through the proper ending', () => {
  let count = 0;
  for (const m of missions) {
    const g = fresh(m.id), snapshots = new Map();
    g.onEvent = e => {
      if (e.type === 'checkpoint') snapshots.set(e.key, g._checkpointData);
    };
    assert.equal(play(g, 160).state, 'victory');
    const keys = [...m.checkpoints, m.mini, m.boss];
    if (m.exit) keys.push('escape');
    assert.deepEqual(new Set(snapshots.keys()), new Set(keys));
    for (const [key, data] of snapshots) {
      const replay = fresh(m.id);
      replay._checkpointData = data;
      replay.retryCheckpoint();
      assert.equal(replay.saved.at(-1), key);
      assert.equal(play(replay, 160).state, 'victory', m.id + ' at ' + key);
      assert.equal(replay.result.minis, 1);
      count++;
    }
  }
  assert.equal(count, 44);
});

test('A lost life ends the rescue chain without locking up the crew', () => {
  const g = fresh();
  g.rescued = g.rescueChain = 2;
  g._saveCheckpoint('crew');
  g._finish(false);
  g.retryCheckpoint();
  assert.equal(g.rescued, 2);
  assert.equal(g.rescueChain, 0);
});

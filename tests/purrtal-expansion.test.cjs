const { test } = require('node:test');
const assert = require('node:assert/strict');
const { rooms, replay, detours, alternative, sandbox, move, enter, shot } = require('./purrtal-input.cjs');
const { PurrCampaign: C, PurrTrials: T, PurrGame: G } = sandbox.window;
const grab = ['grab', 0],
  drop = ['drop', 0],
  echo = ['echo', 0],
  exit = ['exit'],
  light = ['light', 0];
const pair = [shot(0, 0), shot(1, 1)],
  cross = [...pair, enter(0)];
const branches = [
  cross,
  [grab, drop, ...pair, ['grab', 1], enter(0), ['drop', 1]],
  [shot(1, 1), shot(0, 0), enter(0)],
  [...cross, shot(0, 2), enter(1)],
  [...pair, ['meow', 0], enter(0)],
  [...pair, move(0, 2.96), ['release', 3.2]],
  [...cross, grab, enter(1), drop],
  [['fly', 0]],
  cross,
  [...pair, light],
  [echo, ...cross],
  [echo, ...pair, grab, enter(0), ['drop', 1]],
];
for (const [i, l] of T.secrets.entries())
  test('Geheimraum ' + (i + 1) + ' · ' + l.name, () => {
    const sim = T.create(l, 'secret', 'normal', null, C.restore());
    assert.equal(sim.open, false);
    replay(sim.level, false, [...branches[i], exit], true, sim);
    assert.ok(sim.won);
    assert.equal(sim.failures, 0);
    assert.equal(sim.paper, false);
  });
function bonusRoute(l) {
  const route = [...l.walkthrough];
  const [i, ...extra] = detours[l.id - 1];
  route.splice(i, 0, ...extra);
  return route;
}
function alternativeRoute(l) {
  const route = [...l.walkthrough];
  for (const edit of alternative[l.id].slice().reverse()) route.splice(...edit);
  return route;
}
test('Alle zwölf Pfotensiegel sind ohne Durchgriff durch Wände erreichbar', () => {
  const failures = [];
  for (const [id, ...seal] of T.seals) {
    const l = rooms[id - 1],
      sim = T.create(l, 'story', 'normal', null, C.restore());
    const route = bonusRoute(l);
    route.splice(route.findIndex(([cmd]) => cmd === 'receipt') + 1, 999, ['look', seal.slice(0, 3)]);
    try {
      replay(l, false, route, true, sim);
      assert.ok(sim.seal.active, sim.player.p.toArray().join(','));
    } catch (e) {
      failures.push(id + ' ' + e.message);
    }
  }
  assert.deepEqual(failures, []);
});

function proof(id, route, variant, grade = 'normal') {
  const l = rooms[id - 1],
    sim = T.create(l, variant ? 'night' : 'story', grade, variant, C.restore(), true);
  replay(sim.level, sim.flipped, route, true, sim);
  assert.ok(sim.won, l.name);
  assert.equal(sim.failures, 0, l.name);
  return sim;
}
function masteryRoute(l) {
  if (l.id === 18)
    return [grab, shot(0, 0), shot(1, 3), enter(0), ...l.walkthrough.slice(1, 3), ...l.walkthrough.slice(4)];
  if (l.id === 8) {
    const route = alternativeRoute(l);
    route[3] = ['wait', 1.09];
    return route;
  }
  return [20, 28].includes(l.id) ? alternativeRoute(l) : l.walkthrough;
}
const trials = [
  [
    'Meisterpfote',
    (l) => {
      const route = masteryRoute(l);
      const sim = proof(l.id, route);
      assert.ok(C.mastery[l.id - 1][1](sim, sim.stats), l.id + ' ' + JSON.stringify(sim.stats));
    },
  ],
];
for (const d of Object.keys(C.difficulties)) {
  trials.push([
    'Sparpfote ' + d,
    (l) => {
      const route = d === 'pro' ? bonusRoute(l) : [...l.walkthrough];
      if (l.id === 4 && d === 'soft') route.splice(-1, 0, ['wait', 0.6]); // longer conveyor travel
      const sim = proof(l.id, route, null, d);
      assert.ok(sim.placing <= C.par(l.id, d), l.name + ' ' + sim.placing);
      if (d === 'pro') assert.ok(sim.stamp.found, l.name);
    },
  ]);
}
for (const [name, check] of trials)
  test(name + ' · 36 vollständige Routen', () => {
    const failures = [];
    for (const l of rooms)
      try {
        check(l);
      } catch (e) {
        failures.push(l.id + ' ' + e.message);
      }
    assert.deepEqual(failures, []);
  });
function reroute(l, flag) {
  if (flag === 'rest') return bonusRoute(l);
  const route = l.walkthrough.map((x) => [...x]);
  // Low gravity keeps lateral velocity for longer. Tap forward on the smaller landings.
  if (flag === 'moon' && [1, 11, 25].includes(l.id))
    for (const step of route) if (step[0] === 'jump') step[3] = 0.2;
  if (flag !== 'change') return route;
  if (l.id === 33)
    return [...route.slice(0, 6), shot(0, 0), ['meow', 1], move(0, 3.27), shot(0, 2), ['meow', 1], exit];
  for (const cmd of route) if (cmd[0] === 'set' && cmd[1] === 1) cmd[2] = 3 - cmd[2];
  if (l.id === 11) {
    // Both calls into the far booth need a clear angle around the partition.
    route.splice(9, 0, move(-4.85, 4.81), ['jump', -2.5, 4.8], move(-0.65, 4.81));
    route.splice(13, 0, move(-4.85, 4.8));
    route.splice(1, 0, move(-0.65, 6.49));
  }
  if (l.id === 13) route.splice(6, 0, shot(1, 1));
  return route;
}
for (const [flag, ids] of Object.entries(T.allow))
  test('Nachtschicht · ' + flag, () => {
    const failures = [];
    for (const id of ids)
      for (const flipped of [false, true]) {
        const variant = T.config(
          id,
          T.shifts.findIndex((s) => s[0] === flag),
          flipped,
        );
        try {
          proof(id, reroute(rooms[id - 1], flag), variant);
        } catch (e) {
          failures.push(id + (flipped ? 'L' : 'R') + ' ' + e.message);
        }
      }
    assert.deepEqual(failures, []);
  });
test('Migration, getrennte persönliche Rekorde und die Null bei Eilpaket', () => {
  const old = {
    current: 22,
    unlocked: 22,
    won: [1, 1, 2, 3],
    best: { 1: 3.2 },
    paper: [1, 2, 2],
    night: 6,
    daily: { day: '2026-10-25', places: 3, time: 99 },
    streak: { seed: 'old', round: 3, stats: { time: 3, places: 1 } },
  };
  const p = C.restore(old);
  assert.deepEqual(C.restore(p), p);
  assert.equal(C.starCount(p), 3);
  assert.equal(p.legacyBest[1], 3.2);
  assert.equal(p.daily.day, '2026-10-25');
  const k = C.recordKey(22),
    l = rooms[21],
    honest = proof(22, l.walkthrough),
    other = proof(22, alternativeRoute(l));
  C.attempt(p, k);
  C.finish(p, k, other, 9, 'normal', true);
  C.attempt(p, k);
  const result = C.finish(p, k, honest, 12, 'normal', true);
  assert.equal(result.betterTime, false);
  assert.equal(result.betterGates, true);
  assert.equal(p.records[k].time, 9);
  assert.equal(p.records[k].gates, 0);
  assert.equal(p.stars[22], 7);
  assert.equal(C.finish(p, k, honest, 9, 'normal', true).betterTime, false);
  assert.equal(C.finish(p, k, other, 14, 'normal', true).betterGates, false);
  assert.equal(C.restore(p).stars[22], 7);
  assert.notEqual(k, C.recordKey(22, 'story', 'pro'));
  assert.notEqual(k, C.recordKey(22, 'daily'));
  assert.deepEqual(C.restore(p), p);
});
test('108 Sterne schalten den Spind dauerhaft und nur einmal frei', () => {
  const p = C.restore(),
    unlock = [];
  for (const l of rooms) {
    const key = C.recordKey(l.id);
    const sim = proof(l.id, l.walkthrough);
    unlock.push(...C.finish(p, key, sim, 12, 'normal', true).unlocks);
    if (p.stars[l.id] !== 7) {
      const extra = proof(l.id, masteryRoute(l));
      unlock.push(...C.finish(p, key, extra, 32, 'normal', true).unlocks);
    }
    assert.equal(p.stars[l.id], 7, l.name);
  }
  assert.equal(C.starCount(p), 108);
  assert.equal(new Set(unlock).size, 8);
  assert.equal(unlock.length, 8);
  p.gear.glasses = true;
  const copy = C.restore(JSON.parse(JSON.stringify(p)));
  assert.ok(copy.gear.glasses);
  assert.equal(copy.unlocks.length, 8);
  assert.equal(C.starCount(copy), 108);
});
test('Zürcher Tageswechsel, Wiederaufnahme und alle Schichtregeln', () => {
  for (const [iso, date] of [
    ['2026-03-28T22:59:59Z', '2026-03-28'],
    ['2026-03-28T23:00:00Z', '2026-03-29'],
    ['2026-10-24T22:00:00Z', '2026-10-25'],
    ['2026-10-25T23:00:00Z', '2026-10-26'],
  ])
    assert.equal(G.day(new Date(iso)), date);
  const seen = new Set();
  for (const seed of ['nacht-0', 'gelb', 'wurst', 'nachts', 'katze']) {
    const ids = new Set();
    for (let i = 0; i < 72; i++) {
      const v = T.night(seed, i);
      assert.deepEqual(v, T.night(seed, i));
      if (i < 36) ids.add(v.id);
      if (i < 5) assert.ok([0, 5].includes(v.index));
      if (i >= 6) assert.notEqual(v.index, T.night(seed, i - 1).index);
      if (i < 20) assert.notEqual(v.index, 8);
      if ((i + 1) % 10 === 0) assert.ok(v.master);
      seen.add(v.index);
      if (T.allow[v.key]) assert.ok(T.allow[v.key].includes(v.id));
      if (v.flags.budget) assert.equal(v.limit, C.par(v.id));
    }
    assert.equal(ids.size, 36);
  }
  assert.equal(seen.size, 11);
});

test('Paketstation · Rücksendung über den Boden und das Band ohne Gang ins Lager', () => {
  for (const order of [[shot(0, 2), shot(1, 3)], [shot(1, 3, 0, 0.8), shot(0, 2)]]) {
    const sim = T.create(T.secrets[6], 'secret', 'normal', null, C.restore());
    replay(sim.level, false, [...order, ['wait', 5], exit], false, sim);
    assert.ok(sim.won && sim.pads[0]);
    assert.equal(sim.canWarps, 1);
    assert.equal(sim.player.warps, 0);
    assert.equal(sim.stats.pickups, 0);
    assert.equal(sim.stats.beltCans, 1);
    assert.equal(sim.failures, 0);
  }
});

test('Paketstation · Fehlablage, erneutes Greifen und Rückruf ins Lager', () => {
  const sim = T.create(T.secrets[6], 'secret', 'normal', null, C.restore());
  const run = (...steps) => replay(sim.level, false, steps, false, sim);
  run(...cross, grab, enter(1), move(-1, 5));
  sim.action('use');
  run(['wait', 1]);
  assert.ok(!sim.held && !sim.open && !sim.pads[0]);
  run(grab);
  sim.action('recall');
  assert.ok(!sim.held && sim.cans[0].p.equals(sim.cans[0].spawn));
  run(enter(0), grab, enter(1), drop, exit);
  assert.ok(sim.won && sim.pads[0]);
  assert.equal(sim.stats.pickups, 3);
  assert.equal(sim.failures, 0);
});

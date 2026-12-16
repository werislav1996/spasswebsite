// node --test tests/tedagotchi.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../tedagotchi/model.js');
const now = new Date(2026, 11, 15, 11, 0, 0).getTime();
const fresh = () => M.fresh(now);
const reload = (s) => M.restore(JSON.stringify(s));

test('save round trip and damaged saves', () => {
  const s = fresh();
  assert.deepEqual(reload(s), s);
  for (const change of [
    { version: 0 },
    { saved: Infinity },
    { stats: [20, 0, -1, 3] },
    { task: null },
    { guest: 12 },
    { wear: [2, 4, 8, 11] },
    { high: [0, 0, 1.1] },
    { owned: [1, 1] },
    { sleep: 22 },
    { music: 'off' },
    { log: [{}] },
  ]) {
    assert.throws(() => reload({ ...s, ...change }));
  }
  assert.throws(() => M.restore('broken'));
});
test('active clock, backwards wall clock and offline limit', () => {
  const s = fresh();
  M.advance(s, 60, now);
  assert.deepEqual(s.stats, [32, 63, 69, 73]);
  assert.equal(M.away(s, now - 10000), 0);
  assert.equal(s.saved, now);
  for (const hours of [8, 24 * 7]) {
    const a = reload(s);
    M.away(a, now + hours * 3600000);
    assert.deepEqual(a.stats, [20, 31, 53, 41]);
    M.away(a, now + hours * 3600000);
    assert.deepEqual(a.stats, [20, 31, 53, 41]);
  }
  s.stats = [0, 19, 20, 50];
  M.away(s, now + 24 * 3600000);
  assert.deepEqual(s.stats, [0, 19, 20, 20]);
});
test('feeding is free, hunger rewards re-arm and Ted refuses a full bowl', () => {
  const s = fresh();
  const first = M.act(s, 0, now);
  assert.equal(first.action, 'eat');
  assert.equal(s.bind, 1);
  assert.deepEqual(s.stats, [75, 65, 65, 75]);
  M.act(s, 0, now + 1);
  assert.equal(s.bind, 1);
  assert.equal(M.act(s, 0, now + 2).action, 'refuse');
  assert.equal(s.feed, now + 1);
  M.advance(s, 1300, now + 1300000);
  assert.equal(s.stats[0], 35);
  M.act(s, 0, now + 1300000);
  assert.equal(s.bind, 2);
  s.stats[0] = 80;
  assert.equal(M.act(s, 0, now + 1300001).action, 'refuse');
});
test('recovery at zero costs nothing and sleep works across a reload', () => {
  const s = fresh();
  M.advance(s, 10000, now);
  assert.deepEqual(s.stats, [0, 0, 0, 0]);
  for (let i = 0; i < 2; i++) M.act(s, 0, now);
  for (let i = 0; i < 5; i++) M.act(s, 1, now);
  M.act(s, 2, now);
  M.act(s, 3, now);
  assert.equal(M.act(s, 0, now).action, 'busy');
  M.advance(s, 10, now + 10000);
  const a = reload(s);
  a.saved = now + 10000;
  assert.equal(a.sleep, 10);
  M.away(a, now + 20000);
  assert.equal(a.sleep, 0);
  assert.ok(a.stats.every((v) => v > 35));
  M.act(a, 3, now + 20000);
  assert.equal(M.advance(a, 20, now + 40000).action, 'wake');
  assert.ok(a.stats[3] > 75);
});
test('waking early credits actual rest, without granting a full nap or a daily bonus', () => {
  const s = fresh();
  s.task.type = 5;
  s.stats[3] = 30;
  M.act(s, 3, now);
  M.advance(s, 10, now + 10000);
  const event = M.interruptSleep(s, now + 10000);
  assert.equal(event.gained, 20);
  assert.equal(s.task.count, 0);
  assert.equal(s.bind, 1);
  assert.equal(M.interruptSleep(s, now + 10000), undefined);
});
test('WG visits use a complete shuffle bag, expire and pay only once', () => {
  const s = fresh(),
    shown = new Set();
  for (let i = 0; i < 12; i++) {
    M.advance(s, 101, now, () => 0.17);
    assert.ok(s.guest >= 0);
    shown.add(s.guest);
    if (!i) {
      M.advance(s, 36, now);
      assert.equal(s.guest, -1);
    } else {
      M.invite(s, now);
      assert.equal(M.invite(s, now), undefined);
      assert.equal(s.fish, i);
    }
    reload(s);
  }
  assert.equal(shown.size, 12);
});
test('decoration ownership and removal are independent by slot', () => {
  const s = fresh();
  assert.equal(M.equip(s, 11, now), false);
  s.fish = 100;
  for (let i = 0; i < 12; i++) assert.ok(M.equip(s, i, now));
  assert.deepEqual(s.wear, [2, 5, 8, 11]);
  assert.equal(s.owned.length, 12);
  const n = s.fish;
  M.equip(s, 8, now);
  M.equip(s, 6, now);
  assert.deepEqual(reload(s).wear, [2, 5, 6, 11]);
  assert.equal(s.fish, n);
});
function play(s, mode, hit = true, step = 0.05) {
  const r = M.createRound(mode, () => 0.42);
  assert.equal(r.finish(s, now), null);
  while (r.state.time < 25) {
    const q = r.state;
    if (hit) {
      if (mode === 0 && q.falling.length) r.input(q.falling[0].lane);
      if (mode === 1 && Math.abs(q.cursor - q.target) <= q.size) r.input(0);
      if (mode === 2) r.input(q.item);
      if (mode === 3 && q.box.phase === 'guess') r.input(q.box.answer);
      if (mode === 4) r.input(q.sun.spot);
    } else if (mode === 0) r.input(0);
    r.tick(step);
  }
  const result = r.finish(s, now);
  assert.ok(result);
  assert.equal(r.finish(s, now), null);
  return { result, q: r.state };
}
for (let mode = 0; mode < M.games.length; mode++)
  test(M.games[mode].name + ' can be won and lost with public inputs', () => {
    const s = fresh();
    assert.equal(play(s, mode, false).result.fish, 0);
    assert.equal(s.bind, 0);
    const { result, q } = play(s, mode);
    assert.ok(q.score >= M.games[mode].target);
    assert.equal(result.fish, 3);
    assert.equal(result.record, true);
    assert.equal(s.high[mode], q.score);
    assert.equal(s.bind, 1);
    assert.equal(s.stats[1], 85);
    assert.equal(s.stats[3], 67);
    assert.equal(play(s, mode, false).result.record, false);
    assert.equal(s.high[mode], q.score);
  });
test('daily goal counts unique games, pays once and changes with the date', () => {
  const s = fresh();
  s.task.type = 4;
  play(s, 0);
  play(s, 0);
  assert.equal(s.task.count, 1);
  play(s, 1);
  const previous = s.fish;
  assert.equal(play(s, 2).result.daily, true);
  assert.equal(s.fish, previous + 6);
  assert.equal(play(s, 2).result.daily, false);
  M.advance(s, 1, now + 86400000);
  assert.equal(s.task.count, 0);
  assert.deepEqual(s.played, []);
});
test('growth and repeatable medals survive a thousand rounds with a bounded journal', () => {
  const s = fresh();
  for (let i = 1; i <= 1000; i++) {
    play(s, 2, true, 0.1);
    const a = M.age(s);
    assert.equal(a.step, i < 6 ? 0 : i < 18 ? 1 : 2);
    assert.equal(a.medals, Math.max(0, Math.floor((i - 18) / 12)));
    assert.ok(a.goal > i);
    assert.ok(s.stats.every((v) => v >= 0 && v <= 100));
  }
  assert.equal(reload(s).bind, 1000);
  assert.equal(s.log.length, 30);
});

test('v1 save migration preserves progression, settings, inventory and the original three records', () => {
  const old = fresh();
  Object.assign(old, {
    version: 1,
    bind: 68,
    fish: 75,
    high: [31, 23, 19],
    played: [0, 2],
    owned: [0, 1, 3, 9],
    wear: [1, 3, -1, 9],
    music: false,
    effects: false,
    reduced: true,
    feed: now,
    log: [{ text: 'Lara · Servieren. +1 Fischmarke.', time: now }],
  });
  for (const k of ['week', 'collar', 'bluffs', 'bluff', 'seen', 'meals']) delete old[k];
  const source = JSON.stringify(old),
    migrated = M.restore(source);
  assert.equal(M.legacyKey, 'tedagotchi.save.v1');
  assert.equal(M.key, 'tedagotchi.save.v2');
  assert.deepEqual(migrated.high, [31, 23, 19, 0, 0]);
  assert.equal(migrated.version, 2);
  assert.equal(M.age(migrated).medals, 4);
  for (const k of [
    'bind',
    'fish',
    'played',
    'owned',
    'wear',
    'stats',
    'music',
    'effects',
    'reduced',
    'log',
    'task',
  ])
    assert.deepEqual(migrated[k], old[k]);
  assert.deepEqual(migrated.meals, [{ time: now, who: 'Lara' }]);
  assert.deepEqual(M.unlocked(migrated), [0, 2, 5, 6, 7]);
  assert.deepEqual(reload(migrated), migrated);
  assert.equal(JSON.stringify(old), source);
  assert.throws(() => reload({ ...old, high: [3, 2] }));
  assert.throws(() => reload({ ...migrated, seen: [2, 2] }));
  assert.throws(() => reload({ ...migrated, week: { index: 1, type: 0, count: 11 } }));
  old.log = [];
  assert.equal(reload(old).meals[0].who, 'Unbekannt (v1)');
});
test('meal journal records the actual feeder, checks a bluff once and expires it safely offline', () => {
  const s = fresh();
  M.act(s, 0, now);
  assert.equal(s.meals[0].who, 'Du');
  assert.equal(M.begs(s), false);
  assert.equal(M.advance(s, 12, now + 12000).action, 'beg');
  assert.equal(M.begs(s), true);
  assert.equal(M.distract(s, now), undefined);
  M.checkBook(s);
  const a = reload(s),
    before = a.fish;
  assert.equal(M.distract(a, now).action, 'box');
  assert.equal(a.bluffs, 1);
  assert.equal(M.distract(a, now), undefined);
  assert.equal(a.fish, before + 1);
  assert.ok(M.unlocked(a).includes(1));
  for (const [id, who] of [
    [3, 'Martin'],
    [7, 'Lara'],
    [11, 'Diana'],
  ]) {
    a.guest = id;
    M.invite(a, now + id);
    assert.deepEqual(a.meals[0], { time: now + id, who });
  }
  assert.ok(M.askAgain(a));
  const old = a.feed;
  assert.equal(M.act(a, 0, now + 20000).action, 'refuse');
  assert.equal(a.feed, old);
  assert.equal(a.bluffs, 1);
  assert.equal(M.begs(a), false);
  a.guest = 7;
  M.invite(a, now + 31000);
  M.away(a, now + 60000);
  assert.equal(a.bluff, null);
  assert.equal(M.askAgain(a), false);
  assert.equal(M.distract(a, now + 70000), undefined);
});
test('the WG daily challenge accepts any three distinct games including both new ones', () => {
  const s = fresh();
  s.task.type = 4;
  play(s, 4);
  play(s, 4);
  play(s, 3);
  assert.equal(s.task.count, 2);
  assert.equal(play(s, 0).result.daily, true);
  assert.equal(play(s, 1).result.daily, false);
  assert.equal(s.task.count, 3);
  assert.deepEqual(reload(s).high, s.high);
});
test('weekly challenges pay only once and change on local Monday, including over New Year', () => {
  const s = fresh();
  s.week.type = 0;
  for (let i = 0; i < 6; i++) assert.equal(play(s, 0).result.weekly, false);
  const a = reload(s),
    balance = a.fish;
  assert.equal(play(a, 0).result.weekly, true);
  assert.equal(a.fish, balance + 8);
  assert.equal(play(a, 0).result.weekly, false);
  assert.equal(a.week.count, 7);
  const sunday = new Date(2027, 0, 3, 23, 59, 59).getTime();
  M.advance(a, 1, sunday);
  const old = a.week;
  M.advance(a, 1, sunday + 1000);
  assert.equal(a.week.index, old.index + 1);
  assert.notEqual(a.week.type, old.type);
  assert.equal(a.week.count, 0);
  M.away(a, now);
  assert.equal(a.week.index, old.index + 1);
});
test('every album scene can be earned via gameplay, and weekly rounds continue after the last medal', () => {
  const s = fresh();
  assert.deepEqual(M.unlocked(s), []);
  M.act(s, 0, now);
  M.askAgain(s);
  M.checkBook(s);
  M.distract(s, now);
  for (let mode = 0; mode < 5; mode++) play(s, mode);
  for (const item of [0, 3, 6]) assert.ok(M.equip(s, item, now));
  assert.deepEqual(M.unlocked(s), [0, 1, 2, 3, 4, 5]);
  for (let i = 0; i < 24; i++) play(s, 2);
  assert.equal(s.bind, 30);
  assert.deepEqual(M.unlocked(reload(s)), [0, 1, 2, 3, 4, 5, 6, 7]);
  play(s, 3);
  assert.equal(s.bind, 31);
});
for (const fps of [30, 60, 120])
  test('25 seconds, observable swaps and fair sun cues at ' + fps + ' Hz', () => {
    let seed = 12345;
    const rng = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    for (const mode of [3, 4]) {
      const r = M.createRound(mode, rng);
      let seen = -1,
        tracked = -1;
      for (let i = 0; i < fps * 25; i++) {
        const q = r.state;
        if (mode === 3) {
          if (q.box.phase === 'peek') {
            tracked = q.box.initial;
            seen = -1;
            r.input(0);
            assert.equal(q.box.choice, -1);
          }
          if (q.box.phase === 'swap' && q.box.step !== seen) {
            seen = q.box.step;
            const [a, b] = q.box.swaps[seen];
            if (tracked === a) tracked = b;
            else if (tracked === b) tracked = a;
          }
          if (q.box.phase === 'guess') {
            r.input(tracked);
            r.input((tracked + 1) % 3);
            assert.equal(q.box.choice, tracked);
          }
        } else {
          assert.notEqual(q.sun.plant, q.sun.spot);
          if (q.sun.phase >= 0.31) r.input(q.sun.spot);
        }
        r.tick(1 / fps);
      }
      assert.equal(r.state.time, 25);
      assert.equal(r.state.score, mode === 3 ? 5 : 16);
      const s = fresh();
      assert.equal(r.finish(s, now).fish, 3);
      assert.equal(r.finish(s, now), null);
    }
  });
test('the flowerpot blocks a wave, random guesses outside the window never count', () => {
  const sun = M.createRound(4);
  sun.input(sun.state.sun.plant);
  sun.tick(0.8);
  assert.ok(sun.state.sun.blocked);
  sun.input(sun.state.sun.spot);
  sun.tick(0.6);
  assert.equal(sun.state.score, 0);
  const box = M.createRound(3);
  box.tick(1);
  box.input(box.state.box.answer);
  box.tick(4);
  assert.equal(box.state.score, 0);
});

// node --test tests/tedagotchi.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../tedagotchi/model.js');
const now = new Date(2026, 11, 15, 11, 0, 0).getTime();
const fresh = () => M.fresh(now);
const reload = (s) => M.restore(JSON.stringify(s));

// Frozen examples of the two released layouts, also read by the browser test.
// Do not derive these from fresh(). Both were accepted by the v2 reader.
const oldSaves = {
  "v1": {
    "version": 1, "saved": 1797328800000, "born": 1797000000000,
    "stats": [48, 69, 73, 29], "bind": 68, "fish": 75, "hungry": [false, false, false, true],
    "high": [31, 23, 19], "owned": [0, 1, 3, 9], "wear": [1, 3, -1, 9],
    "task": {"date": 20261215, "type": 5, "count": 0}, "played": [0, 2],
    "log": [{"text": "Lara · Servieren. +1 Fischmarke.", "time": 1797328800000}],
    "feed": 1797328800000, "sleep": 11, "playedRounds": 57, "music": false,
    "effects": false, "reduced": true, "untilVisit": 47, "deck": [1, 2, 3], "guest": 4, "duration": 12
  },
  "v2": {
    "version": 2, "saved": 1797328800000, "born": 1797000000000,
    "stats": [73, 59, 94, 41], "bind": 43, "fish": 33, "hungry": [false, false, false, true],
    "high": [9, 17, 13, 4, 15], "owned": [0, 2, 5, 7, 11], "wear": [2, 5, 7, 11],
    "task": {"date": 20261215, "type": 4, "count": 2}, "played": [3, 4],
    "week": {"index": 2972, "type": 0, "count": 6}, "collar": false, "seen": [0, 2, 5, 7],
    "meals": [{"time": 1797328784000, "who": "Martin"}, {"time": 1797320000000, "who": "Du"}],
    "bluffs": 3, "bluff": {"delay": 0, "left": 46, "checked": true},
    "log": [{"text": "Martin · Fisch retten. +1 Fischmarke.", "time": 1797328784000}],
    "feed": 1797328784000, "sleep": 0, "playedRounds": 37, "music": true, "effects": false,
    "reduced": true, "untilVisit": 90, "deck": [0, 6, 11], "guest": 1, "duration": 18
  }
};
test('released v2 layout keeps all five records, active bluff and both pending rewards', () => {
  const old = oldSaves.v2;
  assert.equal(old.version, 2);
  const migrated = reload(old);
  for (const k in old) if (k !== 'version') assert.deepEqual(migrated[k], old[k], k);
  assert.ok(M.begs(migrated));
  assert.deepEqual(reload(migrated), migrated);
});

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
  const old = structuredClone(oldSaves.v1);
  const source = JSON.stringify(old),
    migrated = M.restore(source);
  assert.equal(M.legacyKey, 'tedagotchi.save.v1');
  assert.equal(M.v2Key, 'tedagotchi.save.v2');
  assert.equal(M.key, 'tedagotchi.save.v3');
  assert.deepEqual(migrated.high, [31, 23, 19, 0, 0]);
  assert.equal(migrated.version, 3);
  assert.equal(M.age(migrated).medals, 4);
  for (const k in old) if (k !== 'version' && k !== 'high') assert.deepEqual(migrated[k], old[k], k);
  assert.deepEqual(migrated.meals, [{ time: old.feed, who: 'Lara' }]);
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
test('the daily challenge names and counts three distinct minigames', () => {
  const s = fresh();
  s.task.type = 4;
  assert.equal(M.goals[s.task.type], 'Spiele drei verschiedene Minispiele');
  assert.equal(play(s, 4).result.daily, false);
  assert.equal(s.task.count, 1);
  assert.equal(play(s, 4).result.daily, false);
  assert.equal(s.task.count, 1);
  assert.equal(play(s, 3).result.daily, false);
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

test('v3 validates its own layout, source version and neutral legacy defaults', () => {
  for (const old of Object.values(oldSaves)) {
    const raw = JSON.stringify(old);
    const s = M.restore(raw, old.version);
    assert.equal(s.version, 3);
    assert.equal(M.health(s), 'Gesund');
    assert.deepEqual(s.habits, [0, 0, 0]);
    assert.equal(s.nature, -1);
    assert.equal(s.discipline, 50);
    assert.throws(() => M.restore(raw, 3));
    assert.equal(M.away(s, s.saved), 0);
    assert.deepEqual(reload(s), M.restore(raw));
  }
  assert.throws(() => reload({ ...oldSaves.v2, seen: [8] }));
  assert.throws(() => reload({ ...oldSaves.v2, high: [2, 3, 7] }));
  for (const change of [
    { habits: [1, 0] }, { nature: 3 }, { discipline: -1 }, { discipline: 102 },
    { neglect: 121 }, { treated: true }, { rested: true }, { night: 200 },
    { sleep: 21, night: 20 }, { events: [3] }, { seen: [9] }, { litter: 2 }, { scolded: 'yes' },
  ]) assert.throws(() => reload({ ...fresh(), ...change }));
});

test('warning requires two simultaneous needs, clears on help and never progresses offline', () => {
  const s = fresh();
  s.stats = [0, 21, 95, 95];
  M.advance(s, 30, now + 30000);
  assert.equal(M.health(s), 'Gesund');
  M.advance(s, 45, now + 75000);
  assert.equal(s.neglect, 45);
  assert.equal(M.health(s), 'Warnung');
  M.act(s, 1, now + 75000);
  assert.equal(s.neglect, 0);
  const a = fresh();
  a.stats = [3, 7, 95, 60];
  M.advance(a, 119.9, now);
  assert.equal(M.health(a), 'Warnung');
  assert.equal(M.special(a, 'vet', now), undefined);
  const later = now + 72 * 3600000;
  M.away(a, later);
  assert.equal(a.neglect, 119.9);
  assert.equal(a.stats[0], 0);
  assert.ok(a.stats[1] > 2 && a.stats[1] < 4);
  assert.ok(Math.abs(a.stats[3] - (60 - 119.9 / 30 - 32)) < 1e-8);
  const b = reload(a);
  M.away(a, later);
  assert.deepEqual(a, b);
  M.advance(b, 0.1, later + 100);
  assert.equal(M.health(b), 'Krank');
  assert.ok(b.log.some((x) => x.text.includes('zittert')));
});

test('free care can fully heal at zero, requires treatment, supplies and real rest', () => {
  let s = fresh();
  s.task.type = 1;
  s.week.type = 0;
  s.stats.fill(0);
  M.advance(s, 120, now);
  assert.equal(M.health(s), 'Krank');
  assert.equal(M.special(s, 'litter', now), undefined);
  assert.ok(M.special(s, 'vet', now));
  assert.equal(M.special(s, 'vet', now), undefined);
  M.act(s, 3, now);
  M.interruptSleep(s, now + 9000);
  assert.equal(s.rested, false);
  M.act(s, 3, now + 9000);
  M.away(s, now + 29000);
  s = reload(s);
  assert.equal(s.rested, true);
  assert.equal(M.health(s), 'Erholt sich');
  M.act(s, 0, now + 29000);
  assert.ok(M.special(s, 'litter', now + 29000));
  assert.equal(s.stats[2], 30);
  assert.equal(M.special(s, 'litter', now + 29000), undefined);
  assert.ok(M.special(s, 'brush', now + 29000));
  assert.equal(s.stats[1], 8);
  assert.equal(M.act(s, 1, now + 29000).recovered, 'Ted ist wieder gesund!');
  assert.equal(M.health(s), 'Gesund');
  assert.equal(s.fish, 0);
  assert.ok(reload(s).log.some((x) => x.text.includes('Wieder gesund')));
});

test('sleep uses one timeline across frames, background, interruption, midnight and Monday', () => {
  const sunday = new Date(2027, 0, 3, 23, 59, 35).getTime();
  const a = M.fresh(sunday);
  a.task.type = 5;
  a.stats[3] = 15;
  M.act(a, 3, sunday);
  const b = reload(a);
  const c = reload(a);
  M.advance(a, 0.12, sunday + 7000);
  assert.equal(a.sleep, 13);
  M.away(a, sunday + 3000);
  assert.equal(a.sleep, 13);
  M.away(a, sunday + 27000);
  M.away(b, sunday + 27000);
  M.advance(c, 0.12, sunday + 27000);
  assert.deepEqual(a, b);
  assert.deepEqual(a, c);
  assert.equal(a.task.date, 20270104);
  assert.equal(a.task.count, 0);
  assert.equal(a.week.index, M.fresh(sunday).week.index + 1);
  assert.equal(a.fish, 3);
  const again = reload(a);
  M.away(again, sunday + 27000);
  assert.deepEqual(a, again);
  assert.equal(M.interruptSleep(a, sunday + 27000), undefined);
  const d = fresh();
  M.act(d, 3, now);
  assert.equal(M.interruptSleep(d, now + 7500).gained, 15);
  assert.equal(M.special(d, 'night', now), undefined);
  const paused = fresh();
  M.act(paused, 3, now);
  M.away(paused, now + 3600000, true);
  assert.deepEqual(paused.stats, [35, 65, 70, 100]);
});

test('local night ends at 07:00 in both Zurich clock changes with exactly one morning', () => {
  const old = process.env.TZ;
  try {
    process.env.TZ = 'Europe/Zurich';
    for (const [month, date, hours] of [[2, 28, 8], [9, 24, 10]]) {
      const start = new Date(2026, month, date, 22).getTime();
      const morning = new Date(2026, month, date + 1, 7).getTime();
      assert.equal(M.nightSeconds(start), hours * 3600);
      const s = M.fresh(start);
      s.stats[3] = 5;
      M.special(s, 'night', start);
      const half = reload(s);
      assert.equal(M.interruptSleep(half, (start + morning) / 2).gained, 40);
      M.away(s, start + 4 * 3600000);
      assert.equal(s.sleep, (hours - 4) * 3600);
      const a = reload(s);
      M.away(a, morning);
      M.advance(s, 0.1, morning);
      assert.deepEqual(s, a);
      assert.equal(a.stats[3], 85);
      assert.equal(a.sleep, 0);
      M.away(a, morning);
      assert.equal(a.log.filter((x) => x.text.includes('Guten Morgen')).length, 1);
    }
  } finally {
    if (old === undefined) delete process.env.TZ;
    else process.env.TZ = old;
  }
});

test('one decision per hunger episode or bluff, including proof, surrender and expiry', () => {
  const s = fresh();
  assert.equal(M.begs(s), false);
  M.respond(s, 'scold', now);
  assert.equal(s.stats[1], 57);
  assert.equal(s.discipline, 40);
  assert.equal(M.respond(reload(s), 'scold', now), undefined);
  M.act(s, 0, now);
  M.askAgain(s);
  assert.equal(M.respond(s, 'scold', now), undefined);
  M.checkBook(s);
  const a = reload(s), b = reload(s), c = reload(s);
  M.respond(a, 'scold', now);
  assert.equal(a.discipline, 50);
  assert.equal(a.bluffs, 1);
  assert.equal(M.distract(a, now), undefined);
  assert.equal(M.respond(a, 'scold', now), undefined);
  M.respond(b, 'give', now);
  assert.equal(b.stats[0], 85);
  assert.equal(b.meals.length, 2);
  assert.equal(b.discipline, 30);
  assert.equal(M.respond(b, 'give', now), undefined);
  assert.equal(M.askAgain(b), false);
  assert.deepEqual(s.habits, b.habits);
  M.advance(c, 50, now + 50000);
  assert.equal(M.respond(c, 'scold', now + 50000), undefined);
  assert.equal(c.discipline, 40);
  M.distract(s, now);
  assert.equal(s.discipline, 45);
  assert.equal(M.respond(s, 'give', now), undefined);
});

test('equal bond can mean three different personalities, stable ties, no tap farming', () => {
  const chaos = fresh(), gourmet = fresh(), cuddle = fresh();
  for (let i = 0; i < 3; i++) {
    play(chaos, 0);
    gourmet.stats[0] = cuddle.stats[1] = 35;
    M.advance(gourmet, 0.1, now);
    M.advance(cuddle, 0.1, now);
    M.act(gourmet, 0, now);
    M.act(cuddle, 1, now);
  }
  for (const [i, s] of [chaos, gourmet, cuddle].entries()) {
    assert.equal(s.bind, 3);
    assert.equal(reload(s).nature, i);
    assert.equal(s.habits[i], 3);
  }
  for (let i = 0; i < 30; i++) {
    M.act(gourmet, 0, now);
    M.act(cuddle, 1, now);
    play(chaos, 1, false);
  }
  assert.deepEqual(gourmet.habits, [0, 3, 0]);
  assert.deepEqual(cuddle.habits, [0, 0, 3]);
  assert.deepEqual(chaos.habits, [3, 0, 0]);
  M.advance(chaos, 76, now, () => 0.5);
  assert.equal(chaos.untilVisit, 40);
  gourmet.stats[0] = 48;
  cuddle.stats[1] = 60;
  assert.match(M.act(gourmet, 0, now).text, /Duft/);
  assert.equal(gourmet.stats[0], 93);
  M.act(cuddle, 1, now);
  assert.equal(cuddle.stats[1], 78);
  for (let i = 0; i < 3; i++) play(gourmet, 2);
  assert.equal(reload(gourmet).nature, 1);
  play(gourmet, 2);
  assert.equal(gourmet.nature, 0);
  const prior = reload(oldSaves.v2);
  for (let i = 0; i < 3; i++) play(prior, 3);
  assert.equal(prior.nature, 0);
  assert.equal(M.age(prior).step, 2);
  assert.equal(M.age(prior).medals, 2);
});

test('WG prompts wait through sleep and all three new album scenes survive reload', () => {
  const night = new Date(2026, 11, 15, 22).getTime();
  const s = M.fresh(night);
  s.guest = 6;
  s.duration = 12;
  M.act(s, 3, night);
  assert.equal(M.invite(s, night), undefined);
  M.advance(s, 20, night + 20000);
  assert.equal(s.guest, 6);
  for (const [id, who] of [[6, 'Martin'], [1, 'Lara'], [8, 'Diana']]) {
    s.guest = id;
    assert.equal(M.visit(s, night)[0], who);
    assert.ok(M.invite(s, night + 20000).text);
    assert.equal(M.invite(s, night + 20000), undefined);
  }
  s.seen = [8, 9, 10];
  assert.deepEqual(M.unlocked(reload(s)), s.seen);
  s.guest = 8;
  assert.equal(M.visit(s, night)[2], 'Punkt suchen');
});

// Sunshine: warning, landing and contact are independent instants, even in a single tick.
const wave = 25 / 16, warning = wave * 0.44;
const sunny = () => M.createRound(4, () => 0);
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≠ ${expected}`);
}

test('a late jump towards the pot only fails on touchdown, then stays lost', () => {
  const r = sunny(), s = r.state;
  for (let j = 0; j < 42; j++) r.tick(1 / 60);
  s.feedback = null;
  r.input(s.sun.plant);
  r.tick(1 / 60);
  assert.equal(s.lane, 0);
  assert.ok(s.runner > 0 && s.runner < 1 && s.hop > 0);
  assert.equal(s.sun.blocked, false);
  assert.equal(s.feedback, null);
  r.tick(0.8 - s.time);
  assert.equal(s.runner, 0);
  assert.equal(s.flight, null);
  assert.equal(s.hop, 0);
  assert.equal(s.sun.blocked, true);
  assert.equal(s.feedback, 'miss');
  s.feedback = null;
  r.input(s.sun.spot);
  r.tick(0.7);
  assert.equal(s.sun.blocked, true);
  assert.equal(s.score, 0);
  assert.equal(s.feedback, null);
});

test('a resting cat is hit as the pot lands, even without a choice in this wave', () => {
  const r = sunny(), s = r.state;
  r.tick(wave + warning - 0.001);
  assert.equal(s.sun.plant, s.runner);
  assert.equal(s.sun.moved, false);
  assert.equal(s.sun.blocked, false);
  r.tick(0.001);
  assert.equal(s.sun.blocked, true);
  r.tick(wave);
  assert.equal(s.sun.blocked, false);
  r.tick(25);
  assert.equal(s.score, 0);
});

test('two lanes take one arc, then a full 430 ms on the ground for one heart', () => {
  const r = sunny(), s = r.state;
  r.input(0);
  for (let j = 0; j < 40; j++) r.tick(1 / 60);
  r.input(2);
  let arrival;
  for (let j = 0; j < 53 && !s.score; j++) {
    r.tick(1 / 60);
    if (s.runner === 2) arrival ??= s.time;
    else assert.ok(s.hop > 0);
  }
  assert.ok(s.time - arrival >= 0.43 && s.time - arrival <= 0.43 + 1 / 60);
  assert.equal(s.feedback, 'sun');
  assert.equal(s.score, 1);
  r.input(2);
  r.tick(0.25);
  assert.equal(s.score, 1);
  // Next wave has the pot in the middle. Crossing its centre in flight is safe.
  r.tick(wave + warning - s.time);
  assert.equal(s.sun.plant, 1);
  r.input(0);
  r.tick(0.1);
  near(s.runner, 1);
  assert.ok(s.hop > 0);
  assert.equal(s.sun.blocked, false);
  r.tick(0.1 + 0.123);
  near(s.sun.warm, 0.123);
  r.tick(0.307);
  assert.equal(s.score, 2);
});

test('only continuous time after the warning and touchdown fills the meter', () => {
  const r = sunny(), s = r.state;
  r.input(2);
  r.tick(warning + 0.05);
  near(s.sun.warm, 0.05);
  r.input(2);
  assert.equal(s.flight, null);
  r.tick(0.01);
  near(s.sun.warm, 0.06);
  r.input(1);
  r.tick(0.1);
  assert.equal(s.sun.warm, 0);
  r.input(2);
  r.tick(0.1 + 0.4299);
  near(s.sun.warm, 0.4299);
  assert.equal(s.score, 0);
  r.tick(0.0001);
  assert.equal(s.score, 1);
  near(s.sun.warm, 0.43);
});

test('one or two midair corrections preserve position and only the final landing counts', () => {
  for (const reverseAgain of [false, true]) {
    const r = sunny(), s = r.state;
    r.tick(0.7);
    r.input(0);
    r.tick(0.04);
    const x = s.runner, height = s.hop;
    r.input(2);
    assert.equal(s.runner, x);
    near(s.hop, height);
    r.tick(0.03);
    assert.ok(s.runner > x && s.hop > 0);
    if (reverseAgain) r.input(0);
    assert.equal(s.sun.blocked, false);
    r.tick(0.65);
    assert.equal(s.sun.blocked, reverseAgain);
    assert.equal(s.score, reverseAgain ? 0 : 1);
  }
});

test('a jump carries over to a new wave, its input does not', () => {
  const r = sunny(), s = r.state;
  r.tick(wave - 0.04);
  r.input(0);
  r.tick(0.08);
  assert.equal(s.sun.number, 1);
  assert.ok(s.flight && s.hop > 0);
  assert.equal(s.sun.moved, false);
  r.tick(warning + 0.1);
  assert.equal(s.runner, s.sun.spot);
  assert.equal(s.sun.warm, 0);
  r.input(s.runner);
  assert.equal(s.flight, null);
  r.tick(0.43);
  assert.equal(s.score, 1);
});

function seeded(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32);
}

test('one deliberate tap per wave can earn all 16 hearts at 30, 60 and 120 Hz', () => {
  assert.equal(M.games[4].target, 11);
  for (const hz of [30, 60, 120]) {
    const r = M.createRound(4, seeded(2026));
    for (let j = 0; j < 25 * hz; j++) {
      const sun = r.state.sun;
      if (!sun.moved) r.input(sun.spot);
      r.tick(1 / hz);
    }
    assert.equal(r.state.time, 25);
    assert.equal(r.state.score, 16);
  }
});

const returnTime = 1.52;

test('Dosen-TÜV draws two of each label per bag from its own random stream', () => {
  function draw(seed) {
    const r = M.createRound(2, seeded(seed)), labels = [];
    for (let i = 0; i < 24; i++) {
      labels.push(r.state.item);
      r.input(r.state.item);
      r.tick(0.34);
    }
    for (let i = 0; i < labels.length; i += 6)
      assert.deepEqual(labels.slice(i, i + 6).sort(), [0, 0, 1, 1, 2, 2]);
    return labels;
  }
  const a = draw(123);
  assert.notDeepEqual(draw(456), a);
  assert.deepEqual(draw(123), a);
});

test('one choice and sound per can, with the same return after a mistake or timeout', () => {
  for (const action of ['stamp', 'mistake', 'timeout']) {
    const r = M.createRound(2, seeded(23)), s = r.state;
    const ok = action === 'stamp', duration = ok ? 0.34 : returnTime;
    const item = s.item, choice = action === 'timeout' ? -1 : (item + Number(!ok)) % 3;
    if (choice === -1) r.tick(2.5);
    else r.input(choice);
    assert.equal(s.waiting, true);
    assert.equal(s.good, ok);
    assert.equal(s.feedback, ok ? 'stamp' : 'return');
    assert.equal(s.duration, duration);
    near(s.change, duration);
    s.feedback = null;
    r.input(item);
    r.tick(duration - 0.0001);
    r.input((item + 1) % 3);
    assert.equal(s.waiting, true);
    assert.equal(s.item, item);
    assert.equal(s.selected, choice);
    r.tick(0.0001);
    assert.equal(s.waiting, false);
    assert.equal(s.selected, -1);
    assert.ok(s.speed < 2.5);
    near(s.duration, s.speed);
    near(s.change, s.speed);
    r.tick(0.1);
    assert.equal(s.feedback, null);
    assert.equal(s.waiting, false);
    assert.equal(s.score, Number(ok));
  }
});

test('one large step consumes multiple timeouts and the rest of the next decision', () => {
  const r = M.createRound(2, seeded(23)), s = r.state;
  const first = 2.5 + returnTime, second = first + (2.5 - first * 0.055) + returnTime;
  r.tick(second + 0.125);
  assert.equal(s.waiting, false);
  near(s.speed, 2.5 - second * 0.055);
  near(s.change, s.speed - 0.125);
  r.input(s.item);
  r.tick(0.34 + 0.15);
  near(s.change, s.speed - 0.15);
  r.input((s.item + 1) % 3);
  r.tick(returnTime + 0.2);
  near(s.change, s.speed - 0.2);
  assert.equal(s.score, 1);
});

test('Dosen-TÜV preserves the old record and pays each reward tier exactly once', () => {
  assert.equal(M.games[2].target, 14);
  for (const [score, fish] of [[0, 0], [1, 1], [6, 1], [7, 2], [13, 2], [14, 3]]) {
    const r = M.createRound(2, seeded(7)), s = reload(oldSaves.v1);
    M.away(s, s.saved + 11000);
    for (let i = 0; i < score; i++) {
      r.input(r.state.item);
      r.tick(0.34);
    }
    assert.equal(r.finish(s, now), null);
    r.tick(25);
    assert.equal(r.state.score, score);
    const balance = s.fish;
    assert.equal(r.finish(s, now).fish, fish);
    assert.equal(s.fish, balance + fish);
    assert.equal(s.high[2], 19);
    const paid = reload(s);
    r.input(r.state.item);
    r.tick(1);
    assert.equal(r.finish(s, now), null);
    assert.deepEqual(s, paid);
  }
});

// Count the actual key presses, including ignored presses during the return.
function strategy(hz, mode, taps = 5, firstSeed = 1) {
  let full = 0, points = 0;
  for (let seed = firstSeed; seed < firstSeed + 500; seed++) {
    const r = M.createRound(2, seeded(seed));
    let think = 0, picks = 0;
    for (let j = 0; j < 25 * hz; j++) {
      if (mode === 'targeted') {
        if (r.state.waiting) think = 0;
        else if (++think === 0.6 * hz) {
          r.input((r.state.item + Number(++picks % 5 === 0)) % 3);
          think = 0;
        }
      } else if (j % (hz / taps) === 0) r.input(mode === 'left' ? 0 : picks++ % 3);
      r.tick(1 / hz);
    }
    assert.equal(r.state.time, 25);
    full += Number(r.state.score >= 14);
    points += r.state.score;
  }
  return { full, mean: points / 500 };
}

for (const hz of [30, 60, 120])
  test('Dosen-TÜV rewards reading the label at ' + hz + ' Hz over 500 seeds', (t) => {
    const left = strategy(hz, 'left'), cycle = strategy(hz, 'cycle'), targeted = strategy(hz, 'targeted');
    t.diagnostic(JSON.stringify({ hz, left, cycle, targeted }));
    assert.ok(left.full <= 25);
    assert.ok(cycle.full <= 50);
    assert.ok(targeted.full >= 475);
  });

test('blind taps at other rates and seeds rarely reach 14 stamps', (t) => {
  for (const taps of [2, 3, 4, 10, 12]) {
    const left = strategy(60, 'left', taps, 1001), cycle = strategy(60, 'cycle', taps, 1001);
    t.diagnostic(JSON.stringify({ taps, left, cycle }));
    assert.ok(left.full <= 25 && cycle.full <= 50, taps + ' taps/s');
  }
});

test('night starts at 20:00 local time and ends once at 07:00 across a date change', () => {
  const start = new Date(2026, 11, 20, 20).getTime(), morning = new Date(2026, 11, 21, 7).getTime();
  const s = M.fresh(start - 1);
  assert.equal(M.special(s, 'night', start - 1), undefined);
  assert.equal(M.special(s, 'night', start).action, 'sleep');
  assert.equal(s.sleep, 11 * 3600);
  M.away(s, morning - 1000);
  assert.equal(s.sleep, 1);
  assert.equal(s.task.date, 20261221);
  const a = reload(s);
  M.away(a, morning);
  assert.equal(a.sleep, 0);
  assert.equal(M.nightSeconds(morning), 0);
  assert.equal(M.special(a, 'night', morning), undefined);
  const awake = reload(a);
  M.away(a, morning);
  assert.deepEqual(a, awake);
});

test('Die Erwachsenenform hängt von der Pflege ab und bleibt über einen Neustart erhalten',()=>{
  for(const [i,habits] of [[6,1,0],[2,7,1],[1,2,7],[3,4,4]].entries()){
    const s=fresh();s.bind=17;s.habits=habits;
    play(s,2);
    assert.equal(s.form,i);
    s.habits=[0,0,20];
    const saved=reload(s);
    assert.equal(M.age(saved).name,M.forms[i]);
    M.away(saved,now+86400000);
    assert.equal(saved.form,i);
  }
});

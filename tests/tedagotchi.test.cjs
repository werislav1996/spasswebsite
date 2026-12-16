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
    } else if (mode === 0) r.input(0);
    r.tick(step);
  }
  const result = r.finish(s, now);
  assert.ok(result);
  assert.equal(r.finish(s, now), null);
  return { result, q: r.state };
}
for (let mode = 0; mode < 3; mode++)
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

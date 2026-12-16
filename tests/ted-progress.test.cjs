const { test } = require('node:test');
const assert = require('node:assert/strict');
const { read, upgrade } = require('../tedple-run/progress.js');
const v1 = 'tedple-run.save.v1',
  v2 = 'tedple-run.save.v2';
const old = JSON.stringify({
  best: 926,
  bank: 402,
  runs: 19,
  collar: 2,
  owned: [0, 1, 2],
  music: false,
  motion: false,
  buttons: true,
});
function mock() {
  const content = new Map([[v1, old]]);
  return { content, getItem: (k) => content.get(k) ?? null, setItem: (k, v) => content.set(k, v) };
}
test('v1 stays byte-identical, classic distance and earnings survive v2 upgrades and reload', () => {
  const storage = mock(),
    { data: s, persist } = read(storage, 6, false);
  assert.equal(s.classic, 926);
  assert.equal(s.best, 0);
  assert.equal(s.runs, 19);
  assert.deepEqual(s.owned, [0, 1, 2]);
  assert.equal(s.collar, 2);
  assert.equal(s.music, false);
  assert.equal(s.motion, false);
  assert.equal(s.buttons, true);
  assert.ok(upgrade(s, 'boost'));
  assert.ok(upgrade(s, 'boost'));
  assert.equal(upgrade(s, 'boost'), false);
  assert.equal(upgrade(s, 'magnet'), false);
  assert.equal(upgrade(s, 'toString'), false);
  assert.equal(s.bank, 52);
  s.best = 381;
  assert.ok(persist());
  assert.equal(storage.content.get(v1), old);
  assert.deepEqual(read(storage, 6, false).data, s);
});
test('damaged v2 is backed up, a valid v1 can still be read, blocked storage keeps gameplay usable', () => {
  const storage = mock();
  storage.setItem(v2, 'broken');
  const recovered = read(storage, 6, false);
  assert.equal(recovered.data.bank, 402);
  assert.ok(recovered.persist());
  assert.ok([...storage.content.values()].includes('broken'));
  assert.equal(storage.content.get(v1), old);
  assert.equal(read(null, 6, true).persist(), false);
  storage.setItem = () => {
    throw Error('quota');
  };
  const local = read(storage, 6, true);
  assert.equal(local.persist(), false);
  assert.ok(upgrade(local.data, 'can'));
  assert.equal(local.data.bank, 302);
});
test('v2 validates wallet, purchases, selected collar and power levels', () => {
  const storage = mock();
  storage.setItem(
    v2,
    JSON.stringify({
      version: 2,
      bank: -6,
      classic: -1,
      owned: [4, 4, 8, '1'],
      collar: 3,
      levels: { boost: 6, magnet: -2, can: 2.2 },
    }),
  );
  const { data: s } = read(storage, 6, true);
  assert.equal(s.bank, 0);
  assert.equal(s.classic, 0);
  assert.deepEqual(s.owned, [0, 4]);
  assert.equal(s.collar, 0);
  assert.deepEqual(s.levels, { boost: 2, magnet: 0, ghost: 0, can: 0 });
});

test('a damaged legacy save stays untouched, and a full disk still permits reading it when valid', () => {
  const damaged = mock();
  damaged.setItem(v1, 'damaged');
  const fresh = read(damaged, 6, false);
  assert.ok(fresh.persist());
  assert.equal(damaged.content.get(v1), 'damaged');
  const full = mock();
  full.setItem(v2, 'failed write');
  full.setItem = () => {
    throw Error('quota');
  };
  const recovered = read(full, 6, false);
  assert.equal(recovered.data.classic, 926);
  assert.equal(recovered.data.bank, 402);
  assert.equal(recovered.persist(), false);
  assert.equal(full.content.get(v2), 'failed write');
});

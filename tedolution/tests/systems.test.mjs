import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCombat, weapons } from '../combat.js';
import { startMission, chapters } from '../mission.js';
import { arenas, metrics, parseRecords, record, run, track } from '../records.js';
import { supplies } from '../supplies.js';
import { profile } from '../storage.js';
import { sections } from '../orchestra-index.js';
import { rooms } from '../world/terrain.js';

test('Kontrollpunkt erhält Brückenschaden, Bastionsdurchbruch und umgestürzte Reaktorpfeiler', () => {
  for (const [chapter, key, value] of [
    [3, 'collapse', 1],
    [5, 'defense', 1],
    [6, 'phase', 3],
  ]) {
    const m = startMission({
      sim: createCombat(),
      chapter,
      index: chapters[chapter].length - 1,
      dispatch() {},
    });
    assert.equal(m.progress[key], value);
  }
});
function memory(initial) {
  let value = JSON.stringify(initial);
  return {
    getItem() {
      return value;
    },
    setItem(key, item) {
      assert.equal(key, 'tedolution.v1');
      value = item;
    },
  };
}
function approach(p, item) {
  p.x = item.x;
  p.y = item.y;
  p.z = item.z;
}

test('Nur eigene Treffer, Abschüsse und Aktionen zählen für den Arenabericht', () => {
  const s = run(2),
    p = {},
    ally = {},
    boss = { spec: { boss: true } };
  for (const unit of [p, ally]) {
    for (const type of ['shot', 'revive', 'finisher', 'parry', 'pickup'])
      track(s, { type, unit, target: boss }, p);
    track(s, { type: 'hit', unit: boss, target: unit, damage: 26.7 }, p);
    track(s, { type: 'death', unit: boss, target: unit }, p);
  }
  track(s, { type: 'death', unit: {}, target: p }, p);
  track(s, { type: 'hit', unit: p, target: boss, damage: 90 }, p);
  assert.deepEqual(
    metrics.map((k) => s[k]),
    [2, 1, 1, 1, 1, 1, 1, 27]
  );
});

test('Zwischenstand, Niederlage und Menü zählen einen Versuch und jede Leistung genau einmal', () => {
  const store = memory(),
    account = profile(store),
    data = account.data;
  const s = Object.assign(run(2), { kills: 5, bosses: 1, parries: 2, revives: 1, finishers: 1 });
  const first = record(data, 1, s, 2, 31.9);
  assert.equal(first.score, Math.round((2000 + 100 + 500 + 30 + 60 + 40) * 1.25));
  record(data, 1, s, 2, 31.9);
  s.kills += 4;
  s.shots += 16;
  const final = record(data, 1, s, 3, 48.7);
  record(data, 1, s, 3, 48.7);
  const a = data.arenas[1];
  for (const k of [...metrics, 'wave', 'score', 'seconds']) assert.equal(a.totals[k], final[k], k);
  assert.equal(a.totals.attempts, 1);
  assert.equal(a.totals.seconds, 48);
  assert.notEqual(a.best, a.last);
  record(data, 1, Object.assign(run(0), { kills: 3 }), 1, 15);
  assert.equal(a.totals.attempts, 2);
  assert.equal(a.totals.kills, 12);
  assert.equal(a.totals.seconds, 63);
  assert.equal(a.last.wave, 1);
  assert.deepEqual(a.best, final);
  record(data, 3, run(3), 6, 40);
  assert.equal(data.arenas[3].best.score, 9000);
  assert.equal(data.arenas[6].totals.attempts, 0);
  assert.deepEqual(a.best, final);
  assert.equal(data.horde, 6);
  assert.equal(account.save(), true);
  assert.deepEqual(profile(store).data.arenas, data.arenas);
});

test('Unbekannte Arenen und ungültige Statistikwerte werden beim Laden verworfen', () => {
  const bad = {
    kills: -1,
    damage: NaN,
    seconds: Infinity,
    score: 2 ** 54,
    wave: 1.2,
    shots: '16',
    difficulty: 9,
  };
  const rows = parseRecords({ 1: { best: bad, last: null, totals: { attempts: 6 } }, 3: null, 5: {} });
  assert.deepEqual(Object.keys(rows).map(Number), arenas);
  assert.deepEqual(rows[1].best, run(1));
  assert.deepEqual(rows[1].last, run(1));
  assert.equal(rows[1].totals.attempts, 6);
  rows[3].last.kills++;
  assert.equal(rows[3].best.kills, 0);
  assert.equal(rows[6].last.kills, 0);
  assert.deepEqual(profile(memory({ version: 1 })).data.arenas, parseRecords());
});

test('Jedes Kapitel bietet zwei benannte Waffenräume und drei getrennte Vorratskisten', () => {
  const sim = createCombat();
  for (let chapter = 0; chapter < 7; chapter++) {
    for (const wave of [0, 1, 13]) {
      const { items } = supplies(sim, chapter, wave);
      assert.deepEqual(
        items.map((i) => i.type),
        ['weapon', 'weapon', 'medical', 'ammo', 'plates']
      );
      assert.equal(new Set(items.map((i) => i.id)).size, 5);
      for (const item of items.slice(0, 2)) {
        assert.equal(item.name, weapons[item.weapon].name);
        assert.equal(item.where, rooms(chapter)[item.id].name);
        if (wave) assert.ok(item.weapon >= 0 && item.weapon <= 9);
      }
    }
  }
});

test('Sanität, Platten und Munition berücksichtigen Bedarf, Obergrenzen und einmalige Entnahme', () => {
  const events = [],
    sim = createCombat({ emit: (e) => events.push(e) }),
    p = sim.player;
  const loot = supplies(sim, 1, 0),
    [, , med, ammo, plates] = loot.items;
  assert.equal(loot.take(med), false);
  approach(p, med);
  assert.equal(loot.near(), null);
  p.hp -= 80;
  for (const k of ['dead', 'melee', 'dodge', 'vault']) {
    p[k] = 1;
    assert.equal(loot.near(), null, k);
    p[k] = 0;
  }
  assert.equal(loot.take({ ...med }), false);
  assert.equal(loot.take(med), true);
  assert.equal(p.hp, p.maxHp - 28);
  assert.equal(loot.take(med), false);
  approach(p, plates);
  assert.equal(loot.near(), null);
  p.armor = 2;
  assert.equal(loot.take(plates), true);
  assert.equal(p.armor, 3);
  approach(p, ammo);
  assert.equal(loot.near(), null);
  p.stock[p.primary] = 0;
  p.stock[p.side]--;
  p.grenades--;
  assert.equal(loot.take(ammo), true);
  assert.equal(p.stock[p.primary], Math.ceil(sim.stockFor(weapons[p.primary]) / 2));
  assert.equal(p.stock[p.side], sim.stockFor(weapons[p.side]));
  assert.equal(p.grenades, 3);
  assert.deepEqual(
    events.filter((e) => e.type === 'pickup').map((e) => e.item.id),
    [2, 4, 3]
  );
});

test('Auf der leichtesten Stufe lässt sich die vierte Granate bei voller Reserve nachfüllen', () => {
  const sim = createCombat({ difficulty: 0 }),
    p = sim.player,
    loot = supplies(sim, 0, 0);
  const ammo = loot.items.find((i) => i.type === 'ammo');
  approach(p, ammo);
  assert.equal(p.grenades, 4);
  p.grenades--;
  assert.equal(loot.take(ammo), true);
  assert.equal(p.grenades, 4);
});

test('Kontrollpunkt erhält Ausrüstung, Kisten, Mauerzustand und Spielzeit über den Profilwechsel', () => {
  const store = memory(),
    account = profile(store),
    sim = createCombat(),
    chapter = 4;
  const m = startMission({ sim, chapter, dispatch() {} });
  for (const item of m.loot.items.slice(0, 2)) {
    approach(sim.player, item);
    m.step(1 / 60, { interact: true });
    assert.equal(sim.player.weapon, item.weapon);
  }
  assert.deepEqual(m.loot.save(), [0, 1]);
  const state = sim.snapshot();
  account.data.checkpoint = {
    chapter,
    index: 0,
    difficulty: 1,
    seconds: 58.25,
    runKills: 9,
    state,
    taken: m.loot.save(),
    walls: [1, 4],
  };
  assert.equal(account.save(), true);
  const cp = profile(store).data.checkpoint;
  assert.deepEqual(cp, account.data.checkpoint);
  const replay = createCombat({ difficulty: cp.difficulty });
  assert.equal(replay.restore(cp.state), true);
  assert.equal(replay.player.primary, 9);
  assert.equal(replay.player.side, 11);
  assert.equal(replay.player.weapon, 11);
  const loaded = startMission({ ...cp, sim: replay, dispatch() {} });
  assert.deepEqual(
    loaded.loot.items.map((i) => i.id),
    [2, 3, 4]
  );
  assert.deepEqual(loaded.loot.save(), [0, 1]);
  assert.equal(supplies(replay, chapter, 1).items.length, 5);
  assert.deepEqual(supplies(replay, chapter, 0, [0, 0, '1', null, 1.5, -1, 5, 9999]).save(), [0]);
  assert.equal(supplies(replay, chapter, 0, {}).items.length, 5);
});

test('Der Orchesterindex deckt zwölf vollständige, unterschiedliche MPEG-2-Layer-III-Spuren ab', () => {
  const bytes = readFileSync(new URL('../orchestra.bin', import.meta.url));
  assert.deepEqual(Object.keys(sections).sort(), [
    'bass',
    'brass',
    'cello',
    'crash',
    'horn',
    'organ',
    'pulse',
    'roll',
    'snare',
    'timpani',
    'viola',
    'violins',
  ]);
  const slices = [];
  let cursor = 0;
  for (const [id, [at, size]] of Object.entries(sections).sort((a, b) => a[1][0] - b[1][0])) {
    assert.equal(at, cursor, id);
    assert.ok(Number.isSafeInteger(size) && size > 0 && at + size <= bytes.length, id);
    const track = bytes.subarray(at, at + size);
    assert.ok(!slices.some((other) => other.equals(track)), id);
    slices.push(track);
    let frames = 0;
    while (cursor < at + size) {
      assert.equal(bytes.readUInt16BE(cursor) & 0xfffe, 0xfff2, id + ' bei Byte ' + cursor);
      const info = bytes[cursor + 2];
      const rate = [22050, 24000, 16000][(info >> 2) & 3];
      const kbps = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160][info >> 4];
      assert.ok(rate && kbps, id);
      cursor += Math.floor((72000 * kbps) / rate) + ((info >> 1) & 1);
      frames++;
    }
    assert.equal(cursor, at + size, id);
    assert.ok(frames >= 10, id);
  }
  assert.equal(cursor, bytes.length);
});

test('Eine Mauer und ein zu grosser Höhenunterschied verhindern das Bergen', () => {
  const wall = { x: -2.45, z: -14, w: 5, d: 0.22, h: 3 };
  const sim = createCombat({ obstacles: [wall] }),
    loot = supplies(sim, 0, 0);
  const med = loot.items.find((item) => item.type === 'medical');
  const p = sim.player;
  p.medkits = 0;
  approach(p, med);
  p.z += 2;
  assert.equal(loot.near(), null);
  assert.equal(loot.take(med), false);
  approach(p, med);
  p.y += 3;
  assert.equal(loot.near(), null);
  approach(p, med);
  assert.equal(loot.take(med), true);
  assert.equal(p.medkits, 1);
});

test('Beschädigte Felder verwerfen nur die jeweils betroffenen Daten', () => {
  const sim = createCombat();
  const cp = { chapter: 0, index: 0, difficulty: 1, state: sim.snapshot(), seconds: 6, runKills: -9 };
  const load = (checkpoint) =>
    profile(
      memory({
        version: 1,
        checkpoint,
        arenas: { 1: { last: { kills: '999', seconds: 21 }, best: { score: 2450, wave: 2 } } },
      })
    ).data;
  assert.equal(load(cp).checkpoint.runKills, 0);
  for (const changes of [
    { seconds: -4 },
    { difficulty: 4 },
    { chapter: 7 },
    { index: 999 },
    { state: null },
  ]) {
    const data = load({ ...cp, ...changes });
    assert.equal(data.checkpoint, null);
    assert.equal(data.arenas[1].last.kills, 0);
    assert.equal(data.arenas[1].last.seconds, 21);
    assert.equal(data.arenas[1].best.score, 2450);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createCombat } from '../combat.js';
import { chapters, startMission, names } from '../mission.js';
import { profile } from '../storage.js';
import { score } from '../audio.js';
import { lines } from '../radio.js';
import { exportObstacles } from '../world/export-obstacles.mjs';

const maps = exportObstacles();
const create = (chapter, index = 0, wave = 0) => {
  const events = [],
    obstacles = maps[chapter],
    sim = createCombat({ obstacles });
  const mission = startMission({ chapter, sim, index, wave, dispatch: (...a) => events.push(a), obstacles });
  return { sim, p: sim.player, m: mission, events };
};
const advance = (m, n = 1) => {
  for (let i = 0; i < n; i++) m.step(0.1, {});
};
test('Kampagne deckt die drei Armeen, drei Bosse und eindeutige Funktexte ab', () => {
  assert.equal(names.length, 7);
  assert.equal(chapters.length, 7);
  const all = chapters.flat(),
    ids = all.flatMap((o) => o.waves?.flat() || []);
  assert.deepEqual(
    [...new Set(ids)].sort((a, b) => a - b),
    Array.from({ length: 27 }, (_, i) => i)
  );
  assert.equal(new Set(Object.values(lines).flat()).size >= 100, true);
  for (const action of all) assert.ok(lines[action.radio]?.length, action.radio);
  assert.equal(Object.keys(score).length, 13);
  assert.equal(all.filter((o) => o.action === 'finish').length, 1);
});
test('Stehenbleiben am Start schaltet keine Schleuse frei', () => {
  const { sim, p, m } = create(1);
  for (let i = 0; i < 200; i++) {
    for (const u of sim.units) if (u.spec) u.dead = true;
    m.step(0.1, {});
  }
  assert.equal(m.index, 0);
  p.z = -20;
  advance(m, 12);
  assert.equal(m.index, 0, 'Die Mittelachse liegt ausserhalb der linken Flanke');
  p.x = -4;
  advance(m, 12);
  assert.equal(m.index, 1);
  m.step(0.1, { interact: true });
  assert.equal(m.index, 1);
  p.x = -8;
  advance(m, 3);
  assert.equal(m.index, 1);
  m.step(0.1, { interact: true });
  assert.equal(m.index, 2);
});
test('Verteidigungszeit läuft nur in der Stellung', () => {
  const { m, p } = create(5, 2);
  p.z = -26;
  advance(m, 30);
  assert.equal(m.elapsed, 0);
  p.z = -50;
  advance(m, 10);
  assert.equal(m.elapsed, 0, 'Eine Stellung links vom Weg verlangt einen Flankenwechsel');
  p.x = m.current.x;
  advance(m, 35);
  assert.ok(m.elapsed > 3.4);
  const t = m.elapsed;
  p.z = -66;
  advance(m, 30);
  assert.equal(m.elapsed, t);
});
test('Zustand von Verteilern und Kontrollpunkten wird aus dem Auftrag rekonstruiert', () => {
  for (const [n, o] of chapters[4].entries()) {
    const { m } = create(4, n);
    assert.equal(m.progress.power, chapters[4].slice(0, n).filter((q) => q.action === 'activate').length);
    assert.equal(m.current, o);
  }
});
test('Vor und nach jedem Boss lassen sich getrennte Kontrollpunkte laden', () => {
  for (const chapter of [2, 3, 6]) {
    const n = chapters[chapter].findIndex((o) => o.boss);
    const { m, p, events, sim } = create(chapter, n);
    assert.ok(!m.boss);
    p.z = -65;
    advance(m);
    assert.equal(m.boss.kind, m.current.boss);
    assert.ok(events.some((e) => e[0] === 'arrival'));
    sim.damage(m.boss, sim.squad[1], 1e6, { critical: true });
    assert.ok(m.boss.hp >= 1);
    sim.damage(m.boss, p, 1e6, { critical: true });
    advance(m, 13);
    assert.equal(m.index, n + 1);
    assert.ok(events.some((e) => e[0] === 'save'));
    assert.ok(!create(chapter, n + 1).m.boss);
  }
});
test('Alle sieben Auftragsketten verlangen die letzte manuelle Aktion', () => {
  for (let c = 0; c < 7; c++) {
    const { sim, m, p, events } = create(c);
    const end = c === 6 ? 'victory' : 'next';
    for (let i = 0; i < chapters[c].length; i++) {
      assert.equal(m.index, i);
      const o = m.current;
      p.x = o.x;
      p.z = o.z;
      if (o.action) {
        advance(m, 5);
        assert.equal(m.index, i);
        assert.ok(!events.some((e) => e[0] === end));
        m.step(0.1, { interact: true });
      } else {
        for (let f = 0; f < 1000 && m.index === i; f++) {
          p.x = m.current.x;
          p.z = m.current.z;
          for (const u of sim.units) if (u.spec) u.dead = true;
          advance(m);
        }
      }
    }
    assert.equal(events.filter((e) => e[0] === end).length, 1);
  }
});
test('Elitewellen sperren den Weiterweg bis zum Boss-Tod', () => {
  for (const [wave, kind] of [
    [5, 24],
    [10, 25],
    [15, 26],
  ]) {
    const { m, sim, events } = create(3, 0, wave);
    for (let n = 0; n < 50; n++) {
      for (const a of sim.units) if (a.spec && !a.spec.boss) a.dead = true;
      advance(m);
    }
    assert.equal(m.boss.kind, kind);
    assert.equal(events.filter((e) => e[0] === 'intermission').length, 0);
    m.boss.dead = true;
    advance(m, 12);
    assert.ok(events.some((e) => e[0] === 'intermission'));
  }
});
test('Versioniertes Profil, Reserven, Ausrüstung und Trupp überleben den Neustart', () => {
  let str;
  const store = {
    setItem(k, v) {
      str = v;
    },
    getItem() {
      return str;
    },
  };
  const sim = createCombat(),
    p = sim.player,
    session = profile(store);
  sim.equip({ primary: 7, blade: 17, side: 11 });
  sim.step(0.05, { fire: true });
  sim.squad[2].hp = 17;
  p.armor = 0.66;
  session.data.checkpoint = {
    chapter: 1,
    index: 1,
    difficulty: 2,
    seconds: 32,
    runKills: 8,
    state: sim.snapshot(),
  };
  assert.ok(session.save());
  const b = profile(store).data.checkpoint,
    other = createCombat();
  assert.equal(b.index, 1);
  assert.ok(other.restore(b.state));
  assert.equal(other.player.ammo, p.ammo);
  assert.equal(other.player.armor, 0.66);
  assert.equal(other.squad[2].hp, 17);
  assert.equal(other.player.blade, 17);
});
test('Beschädigter Speicher und gesperrtes localStorage stören den Start nicht', () => {
  for (const s of [
    '{',
    'null',
    '42',
    '{"version":7,"wins":400}',
    '{"version":1,"options":{"quality":99},"checkpoint":{"chapter":99}}',
  ]) {
    const { data } = profile({ getItem: () => s });
    assert.equal(data.checkpoint, null);
    assert.equal(data.wins, 0);
    assert.equal(data.options.quality, -1);
  }
  const locked = profile({
    getItem() {
      throw Error();
    },
    setItem() {
      throw Error();
    },
  });
  assert.equal(locked.save(), false);
});

test('Brückenkämpfer klettern auf beiden Seiten über die offenen Kanten und landen', () => {
  const { sim, m, p } = create(3, 2);
  p.x = m.current.x;
  p.z = m.current.z;
  advance(m);
  for (const u of sim.units) if (u.spec) u.dead = true;
  advance(m, 97);
  const arrivals = sim.units.filter((u) => u.climb > 0);
  assert.equal(arrivals.length, 2);
  assert.ok(arrivals.every((a) => a.lift < 0 && Math.abs(a.x) > 14 && Math.abs(a.z + 69.38) < 0.1));
  assert.equal(Math.sign(arrivals[0].x), -Math.sign(arrivals[1].x));
  for (let i = 0; i < 82; i++) sim.step(1 / 60, {});
  assert.ok(arrivals.every((a) => a.climb === 0 && a.y === sim.ground(a.x, a.z)));
});

test('Nur die Landung und die drei Bosse bleiben zentral. Die übrigen Zonen verlangen einen Seitenweg.', () => {
  const fights = chapters.flat().filter((o) => o.waves);
  assert.equal(fights.length, 21);
  assert.deepEqual(fights.filter((o) => !o.x).map((o) => o.radio), ['landing', 'gromm', 'vorax', 'malachor']);
  for (const goal of fights.filter((o) => o.x)) {
    assert.ok(goal.radius > 0 && goal.radius < Math.abs(goal.x), goal.title);
  }
});

test('Stellungswechsel auf der Brücke pausiert die Uhr bis zum Stellwerk und bewahrt den Kontrollpunkt', () => {
  const { sim, m, p, events } = create(3, 2);
  const start = m.current;
  p.x = start.x;
  p.z = start.z;
  for (let n = 0; n < 300 && m.current === start; n++) {
    for (const u of sim.units) if (u.spec) u.dead = true;
    advance(m);
  }
  assert.equal(m.index, 2);
  assert.equal(m.marker, m.current);
  assert.match(m.title, /Stellwerk.*pausiert/);
  assert.ok(m.current.x > 0 && m.current.z < start.z);
  const halfway = m.elapsed;
  assert.ok(Math.abs(halfway - start.time / 2) < 0.11);
  advance(m, 50);
  assert.equal(m.elapsed, halfway);
  p.x = m.current.x;
  p.z = m.current.z;
  advance(m, 10);
  assert.ok(m.elapsed > halfway);
  assert.equal(events.filter(([type]) => type === 'position').length, 1);
  assert.equal(events.filter(([type]) => type === 'save').length, 0);
  assert.equal(create(3, 2).m.current, start);
});

test('Bank enthält zu jeder Funkzeile einen eigenen lückenlosen MP3-Bereich', async () => {
  const { voices } = await import('../voice-index.js');
  const { statSync } = await import('node:fs');
  assert.deepEqual(Object.keys(voices).sort(), Object.values(lines).flat().sort());
  let offset = 0;
  for (const [start, size, duration] of Object.values(voices)) {
    assert.equal(start, offset);
    assert.ok(size > 0 && duration > 0);
    offset += size;
  }
  assert.equal(offset, statSync(new URL('../radio.bin', import.meta.url)).size);
});

'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
global.THREE = {};
for (const s of [
  'last-boarding/mobility',
  'max-pain/story',
  'max-pain/maps',
  'max-pain/game',
  'max-pain/view',
])
  require('../' + s + '.js');
const { Game, walk, navigation, trace, boom } = Pain;
const types = new Set();
let regions = 0,
  entries = 0,
  corners = 0,
  mounts = 0;
function overlap(a, b, margin = 0.022) {
  return ['x', 'y', 'z'].every((k, i) => {
    const span = ['w', 'h', 'd'][i];
    const low = (b) => (k === 'y' ? b[k] : b[k] - b[span] / 2);
    return Math.min(low(a) + a[span], low(b) + b[span]) - Math.max(low(a), low(b)) > margin;
  });
}
for (let i = 0; i < 12; i++) {
  const g = new Game(i, 0),
    m = g.map;
  const solids = m.blocks.filter(
    (b) => !b.fixture && !b.overhead && b.parent === undefined && (!b.gone || b === m.shutter),
  );
  for (const o of solids)
    for (const b of solids)
      if (
        o.id < b.id &&
        o.mount !== b.id &&
        b.mount !== o.id &&
        (o.kind !== 'wall' || b.kind !== 'wall') &&
        !o.motor &&
        !b.motor
      ) {
        assert(!overlap(o, b), m.theme + ' overlap ' + o.kind + ' #' + o.id + ' and ' + b.kind + ' #' + b.id);
      }
  for (const o of m.blocks) {
    assert([o.x, o.y, o.z, o.w, o.h, o.d].every(Number.isFinite));
    assert(o.w > 0 && o.h > 0 && o.d > 0);
    if (o.mount !== undefined) {
      const parent = m.blocks[o.mount];
      mounts++;
      if (o.profile) {
        const { sign, length, wheelX, wheelZ } = o.profile;
        assert.equal(wheelX, parent.w * 0.46);
        assert.equal(wheelZ, parent.d * 0.31);
        assert.equal(o.x, parent.x - wheelX);
        assert.equal(o.z, parent.z + sign * (wheelZ + length));
        assert(length > parent.d * 0.19);
      } else {
        const horizontal = Math.hypot(
          Math.max(0, Math.abs(o.x - parent.x) - (o.w + parent.w) / 2),
          Math.max(0, Math.abs(o.z - parent.z) - (o.d + parent.d) / 2),
        );
        assert(
          horizontal <= 0.13 && o.y < parent.y + parent.h + 0.02,
          m.theme + ' orphan ' + o.kind + ' ' + horizontal,
        );
      }
    }
  }
  for (const d of m.passages) {
    types.add(d.style);
    entries++;
    for (const sign of [-1, 1]) {
      // Check both front corners at the jamb, not just a nearby arbitrary wall.
      const point = { x: d.x + sign * (d.w * 0.5 + 0.045), y: d.y + 1.49, z: d.z };
      assert(
        m.blocks.some(
          (b) =>
            b.kind === 'wall' &&
            !b.overhead &&
            Math.abs(point.x - b.x) <= b.w / 2 + 0.002 &&
            Math.abs(point.z - b.z) <= b.d / 2 + 0.002 &&
            point.y > b.y &&
            point.y < b.y + b.h,
        ),
        m.theme + ' loose jamb ' + d.title + ' ' + sign,
      );
    }
    assert(
      m.blocks.some(
        (b) => b.overhead && b.x === d.x && b.z === d.z && b.w === d.w && Math.abs(b.y - d.y - d.h) < 0.001,
      ),
    );
    if (d.back !== undefined) {
      for (const side of [-0.39, 0, 0.39]) {
        assert(!walk(m.blocks, d.x + side * d.w, d.z - 0.78), m.theme + ' accessible from behind ' + d.title);
      }
    }
    for (const side of [-1, 1])
      for (const a of [-0.75, 0, 0.75])
        for (const pitch of [-0.9, 0.12, 0.89]) {
          const x = d.x + side * (d.w / 2 - 0.49),
            z = d.z + 0.84;
          if (!walk(m.blocks, x, z)) continue;
          Object.assign(g.p, { x, z, y: m.height(z), shoulder: side, yaw: a, pitch });
          const eye = boom(g);
          assert(
            !trace(m.blocks, eye, { x: 0, y: 0, z: 0 }, 0.018).target,
            m.theme + ' frame camera ' + d.title,
          );
          corners++;
        }
  }
  for (let phase = 0; phase < 2; phase++) {
    const field = navigation(m, { x: 0, z: -1 }),
      d = m.doors[phase];
    for (let x = -m.w + 1; x < m.w; x++)
      assert(field.next[field.cell(x, d.z - 2)] < 0, m.theme + ' unearned bypass ' + phase);
    assert.equal(d.aperture, 0);
    g.phase++;
    g.openDoor(phase);
    g.animateDoors(0.13);
    assert(d.aperture > 0 && d.aperture < 1);
    const saved = new Game(i, 0, () => {}, {}, g.snapshot());
    assert.equal(saved.map.doors[phase].aperture, d.aperture);
    g.animateDoors(1);
    assert.equal(d.aperture, 1);
    assert(walk(m.blocks, d.x, d.z), m.theme + ' blocked jamb');
    g.progress.trainAt = -6;
    g.progress.chased = true;
    g.progress.gapOpen = true;
    g.syncScenery();
  }
  const field = navigation(m, { x: 0, z: -1 });
  for (const r of m.zones) {
    assert(
      field.next.some((n, id) => {
        const p = field.point(id);
        return n >= 0 && p.x > r.left && p.x < r.right && -p.z > r.start && -p.z < r.end;
      }),
      m.theme + ' inaccessible room ' + r.name,
    );
    regions++;
  }
  if (m.traffic) {
    assert.equal(m.lanes.length, 2);
    assert(m.lanes.every((l) => l.z === m.traffic.z && l.span > m.traffic.d));
    for (const v of [m.traffic, m.getaway].filter(Boolean)) {
      const path = v === m.traffic ? [-m.w - 3, m.w + 3] : [v.x, 10.1];
      for (let x = path[0]; x < path[1]; x += 0.1)
        for (const b of solids) {
          if (b === v || b.kind === 'sill') continue;
          assert(!overlap({ ...v, x }, b), m.theme + ' vehicle through ' + b.kind + ' #' + b.id + ' at ' + x);
        }
    }
  }
}
assert(types.size >= 12);
console.log(
  entries,
  'anchored passages,',
  types.size,
  'styles,',
  regions,
  'reachable areas,',
  mounts,
  'mounted objects,',
  corners,
  'camera angles',
);
// A saved position can be clear yet now lie beyond a locked return.
{
  const old = new Game(0, 0).snapshot();
  old.state.edition = 2;
  Object.assign(old.state.p, { x: 5, z: -9.48 });
  const game = new Game(0, 0, () => {}, {}, old);
  assert(walk(game.map.blocks, 5, -9.48));
  assert(game.p.z > -8.75);
  assert(walk(game.map.blocks, game.p.x, game.p.z));
}
if (process.argv[2]) {
  const states = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  for (const save of states) {
    assert([2, 3, 4].includes(save.state.edition));
    const untouched = JSON.stringify(save);
    const g = new Game(save.index, save.difficulty, () => {}, {}, save);
    assert.equal(g.phase, save.state.phase);
    assert.equal(g.p.hp, save.state.p.hp);
    assert.deepEqual(g.stats.notes, save.state.stats.notes);
    const fresh = Pain.build(g.index);
    for (const b of g.map.blocks) {
      if (!b.style && b.mount === undefined && b.kind !== 'wall') continue;
      if (b.trainZ !== undefined) continue;
      const n = fresh.blocks[b.id];
      for (const key of ['x', 'y', 'z', 'w', 'h', 'd']) assert.equal(b[key], n[key]);
    }
    assert(walk(g.map.blocks, g.p.x, g.p.z));
    const snap = g.snapshot();
    assert.equal(snap.state.edition, 4);
    assert.equal(JSON.stringify(save), untouched);
    assert.deepEqual(g.stats.links, save.state.stats.links);
    assert.deepEqual(g.p.ammo, save.state.p.ammo);
    assert.equal(g.p.energy, save.state.p.energy);
    const route = navigation(g.map, { x: 0, z: -1 });
    for (const o of [g.p, ...g.active]) {
      assert(walk(g.map.blocks, o.x, o.z, o === g.p ? 0.39 : 0.36));
      assert(route.next[route.cell(o.x, o.z)] >= 0, 'stranded in ' + g.index + '/' + g.phase);
    }
    const restored = new Game(g.index, g.difficulty, () => {}, {}, snap);
    assert.deepEqual(restored.snapshot().state, snap.state);
  }
  console.log(states.length, 'edition', states[0].state.edition, 'checkpoints migrated and reloaded');
}

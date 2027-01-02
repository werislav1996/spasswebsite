import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters } from '../mission.js';
import { exportObstacles } from './export-obstacles.mjs';

import { createSpace } from '../combat/space.js';
import { rooms, ground } from './terrain.js';
const maps = exportObstacles();
function distance({ x, z }, box) {
  const dx = Math.max(0, Math.abs(box.x - x) - box.w / 2);
  const dz = Math.max(0, Math.abs(box.z - z) - box.d / 2);
  return Math.hypot(dx, dz);
}

test('seven deterministic districts have numeric collision data and bends in the main road', () => {
  assert.equal(maps.length, 7);
  assert.deepEqual(maps, exportObstacles());
  for (const boxes of maps) {
    assert.ok(boxes.some((b) => b.breakable && !b.overhead && Math.abs(b.x) < b.w / 2));
    for (const box of boxes) {
      assert.ok(Object.values(box).every(Number.isFinite));
      assert.ok(box.w > 0 && box.d > 0 && box.h > 0);
      assert.equal(box.destroyed, 0);
    }
  }
});

test('all mission objectives are accessible and bosses have a clear approach', () => {
  chapters.forEach((chapter, i) => {
    assert.ok(chapter.length > 0);
    for (const goal of chapter.flatMap((o) => (o.second ? [o, o.second] : [o]))) {
      for (const box of maps[i]) {
        if (box.overhead && !goal.boss) {
          // A roof over an indoor rally point must clear the whole squad.
          if (distance(goal, box) < 1) assert.ok(box.base - ground(i, goal.x, goal.z) > 3, goal.title);
          continue;
        }
        assert.ok(distance(goal, box) >= (goal.boss ? 14 : 1), goal.title + ' / ' + JSON.stringify(box));
      }
      // The complete path from the middle out to each action stays clear.
      if (goal.action)
        for (let j = 0; j <= 20; j++) {
          const point = { x: (goal.x * j) / 20, z: goal.z };
          assert.ok(
            maps[i].every((box) => distance(point, box) > 0.7),
            goal.title
          );
        }
    }
  });
});

test('Every field objective can be reached on foot from the previous one with all cover intact', () => {
  chapters.forEach((chapter, i) => {
    const floor = (x, z) => ground(i, x, z);
    const space = createSpace(maps[i], floor);
    const u = { x: 0, z: 0, radius: 0.56, get y() { return floor(this.x, this.z); } };
    for (const goal of chapter.flatMap((o) => (o.second ? [o, o.second] : [o]))) {
      const gap = () => Math.hypot(u.x - goal.x, u.z - goal.z);
      for (let n = 0; n < 400 && gap() > 1.4; n++) {
        const target = space.route(u, goal);
        const dx = target.x - u.x, dz = target.z - u.z;
        const k = 0.2 / Math.max(0.2, Math.hypot(dx, dz));
        space.move(u, k * dx, k * dz);
      }
      assert.ok(gap() <= 1.4, goal.title + ' / ' + u.x + ', ' + u.z);
    }
  });
});

test('all fourteen interiors can be crossed lengthwise and left through the side door', () => {
  maps.forEach((boxes, c) => {
    const floor = (x, z) => ground(c, x, z),
      space = createSpace(boxes, floor);
    const u = {
      x: 0,
      z: 0,
      radius: 0.56,
      get y() {
        return floor(this.x, this.z);
      },
    };
    for (const [j, r] of rooms(c).entries()) {
      const approach = j ? -50 : -22,
        end = j ? -70 : -48;
      space.place(u, r.x, approach);
      assert.equal(u.y, 0);
      for (let z = approach - 0.125; z >= end; z -= 0.125) {
        const prev = u.y;
        space.move(u, 0, -0.125);
        assert.equal(u.z, z, 'blocked entrance ' + r.name);
        assert.ok(Math.abs(u.y - prev) <= 0.27);
      }
      space.place(u, r.x, r.z);
      assert.ok(u.y >= 1.2);
      space.move(u, -Math.sign(r.x) * 5.2, 0);
      assert.ok(Math.abs(u.x) < 6, 'blocked side door ' + r.name);
      const hit = space.wall({ x: r.x, y: 0.18, z: approach }, { x: 0, y: 0, z: -1 }, 8);
      assert.ok(hit > 0 && hit < 3, 'stair should block a low shot ' + r.name);
      const ceiling = space.wall({ x: r.x, y: floor(r.x, r.z) + 1, z: r.z }, { x: 0, y: 1, z: 0 }, 10);
      assert.ok(ceiling > 4 && ceiling < 7, 'roof should block a vertical shot ' + r.name);
    }
  });
});

test('breaking a doorway removes collision and its unsupported lintel, reset and restore work', () => {
  exportObstacles((w) => {
    const r = w.rooms[0],
      b = w.obstacles.find((b) => b.x === r.x + 3.22 && b.z === r.z + r.half && b.breakable);
    const space = createSpace(w.obstacles, w.ground);
    assert.equal(space.contact(b.x, b.z, 0.2, b.base), b);
    const shot = { type: 'shot', tx: b.x, ty: b.base + 1.22, tz: b.z + 0.31, power: 52 };
    w.impact(shot);
    assert.equal(b.destroyed, 0);
    w.impact({ ...shot, power: 320 });
    const gone = w.destroyed();
    assert.ok(gone.length >= 2);
    assert.equal(b.h, 0);
    assert.equal(space.contact(b.x, b.z, 0.2, b.base), null);
    const mesh = w.root.getObjectByName('Mauerwerk und Bruchstücke');
    const original = mesh.instanceMatrix.array.slice();
    for (let i = 0; i < 120; i++) w.update(i / 60, 1 / 60);
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
    assert.ok(mesh.instanceMatrix.array.some((v, i) => Math.abs(v - original[i]) > 0.1));
    w.resetDamage();
    assert.deepEqual(mesh.instanceMatrix.array, original);
    assert.ok(b.h > 4);
    w.restoreDamage(gone);
    assert.deepEqual(gone, w.destroyed());
    w.resetDamage();
    assert.ok(w.impact({ type: 'explode', x: b.x, y: b.base + 1.5, z: b.z, power: 450, radius: 5 }) > 0);
    w.update(0.3, 0.25);
    assert.ok(b.destroyed);
  });
});

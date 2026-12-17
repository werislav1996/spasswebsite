// node --test tests/purrtal-ceramics.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Run, rooms, STEP, mirror, replay, shot, enter, move, V, sandbox } = require('./purrtal-input.cjs');
const variants = (level) => [level, mirror(level)];
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b);

test('All planned rooms have usable horizontal ceramic, including both moving floors and the new lift', () => {
  const floors = [
    2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 30, 31, 32, 34, 35,
    36,
  ];
  const ceilings = [5, 8, 9, 12, 14, 17, 19, 21, 23, 27, 30, 31, 34, 35, 36];
  for (const l of rooms) {
    const r = new Run(l);
    for (const [ids, face] of [
      [floors, '+y'],
      [ceilings, '-y'],
    ])
      if (ids.includes(l.id))
        assert.ok(
          r.panels.some((p) => p.face === face),
          l.name + ' ' + face,
        );
    assert.ok(
      r.panels.some((p) => !p.n.y && p.w > 2.41 && p.h > 2.81),
      l.name,
    );
  }
});
function localAim(r, p, u = 0, v = 0) {
  const q = p.pos.clone().addScaledVector(p.right, u).addScaledVector(p.up, v);
  const shot = r.aim(q.addScaledVector(p.n, 0.12), p.n.clone().negate());
  assert.equal(shot?.index, p.index, r.level.name + ' plate ' + p.index);
  return shot;
}
test('Accurate aim reaches the edges and crosses painted seams on every campaign plate', () => {
  for (const base of rooms)
    for (const l of variants(base)) {
      const r = new Run(l);
      r.tick(STEP, { sneak: true });
      for (const p of r.panels) {
        const name = l.name + ' ' + p.index;
        const left = localAim(r, p, -p.w / 2 + 0.01, -p.h / 2 + 0.01);
        const right = localAim(r, p, p.w / 2 - 0.01, p.h / 2 - 0.01);
        const span = right.pos.clone().sub(left.pos);
        near(span.dot(p.right), p.w - 1.66);
        near(span.dot(p.up), p.h - (p.n.y ? 2.36 : 2.28));
        for (const sign of [-1, 1]) {
          const target = localAim(r, p, 0.041 * sign, 0);
          near(target.pos.clone().sub(p.pos).dot(p.right), 0.041 * sign);
        }
        for (const g of [left, right, localAim(r, p)]) {
          // The two delivery shutters close directly in front of their exit plate.
          const closed = [16, 17].includes(l.id) && p.index === 2;
          assert.equal(r.exitClear(g), !closed, name);
        }
      }
    }
});
test('Sneak aim releases the centring assist only while held', () => {
  const r = new Run(rooms[6]),
    p = r.panels[0];
  const normal = () => localAim(r, p, 0.2, -0.16).pos.distanceTo(p.pos);
  near(normal(), 0);
  r.tick(STEP, { sneak: true });
  near(normal(), Math.hypot(0.2, 0.16));
  r.tick(STEP);
  near(normal(), 0);
});
test('Two openings share one continuous wall. A small adjustment moves the chosen gate and keeps the other', () => {
  for (const f of [false, true]) {
    const l = f ? mirror(rooms[24]) : rooms[24];
    const r = replay(l, f, [shot(0, 0, -1.65, -0.65), shot(1, 0, 1.65, -0.65)]);
    const [left, right] = r.gates;
    const adjusted = localAim(r, r.panels[0], (f ? 1 : -1) * 1.55, -0.65);
    const hint = r.preview(adjusted, 1);
    assert.equal(hint.slot, 0);
    assert.equal(hint.reason, '');
    assert.equal(r.place(1, adjusted), false);
    assert.equal(r.gates[0], left);
    assert.equal(r.gates[1], right);
    assert.ok(r.place(0, adjusted));
    near(left.pos.distanceTo(r.gates[0].pos), 0.1);
    replay(l, f, [enter(0)], false, r);
    assert.equal(r.player.warps, 1);
    assert.ok(Math.abs(r.player.p.x - right.pos.x) < 0.1);
  }
});
test('Both slots fit simultaneously on the floor or the ceiling of the same chamber', () => {
  for (const level of variants(rooms[7])) {
    for (const p of new Run(level).panels.filter((p) => p.n.y)) {
      const r = new Run(level),
        plate = r.panels[p.index];
      assert.ok(r.place(0, localAim(r, plate, -1.2)));
      assert.ok(r.place(1, localAim(r, plate, 1.2)));
      assert.equal(r.gates[0].index, r.gates[1].index);
    }
  }
});
test('A partial obstruction rejects the new aperture even when a ray hits white tile. The old pair survives', () => {
  const r = new Run({
    spawn: [0, 0, 3],
    exit: [4.7, 0, 6],
    panels: [[0, 2, -8, '+z', 9, 4]],
    boxes: [[0.76, 1, -7.74, 0.24, 2, 0.35, 'wall']],
  });
  const p = r.panels[0];
  assert.ok(r.place(0, localAim(r, p, -2.6)));
  assert.ok(r.place(1, localAim(r, p, 2.6)));
  const [a, b] = r.gates;
  const blocked = r.aim(V(0, 1, 3), V(0, 0, -1));
  assert.equal(blocked.index, 0);
  assert.match(r.preview(blocked, 0).reason, /wenig Platz/);
  assert.equal(r.place(0, blocked), false);
  assert.equal(r.gates[0], a);
  assert.equal(r.gates[1], b);
  assert.equal(r.placing, 2);
});
test('An off-centre gate follows its deck throughout reversal, without intersecting any supports', () => {
  for (const id of [9, 17, 21])
    for (const level of variants(rooms[id - 1])) {
      const r = new Run(level),
        m = r.machines.find((m) => m.panel);
      const first = localAim(r, m.panel, 0.62, 0.26);
      assert.ok(r.place(0, first));
      const delta = first.pos.clone().sub(m.p);
      near(delta.length(), Math.hypot(0.62, 0.26));
      let turn = false,
        home = false;
      for (let frame = 0; frame < 144; frame++) {
        r.tick(0.1);
        if (m.sign < 0) turn = true;
        if (turn && m.sign > 0) home = true;
        assert.ok(!m.blocked && r.exitClear(first), level.name);
        near(first.pos.clone().sub(m.p).distanceTo(delta), 0);
        near(V().setFromMatrixPosition(first.matrix).distanceTo(first.pos), 0);
      }
      assert.ok(turn && home, level.name);
    }
});
const alt = {
  1: [shot(0, 2, 0, -1), enter(0), ['exit']],
  2: [shot(0, 4), shot(1, 1), enter(0), shot(0, 5, 0, -1.2), enter(1), ['exit']],
  3: [shot(0, 4), shot(1, 2), ['wait', 1], ['grab', 0], ['drop', 0], ...rooms[2].walkthrough.slice(6)],
  4: [
    shot(0, 3),
    shot(1, 4, 0, 1.45),
    enter(0),
    move(0, -6.13),
    move(0, -4.54),
    ['grab', 0],
    move(0, -2.81),
    ['drop', 0],
    ['exit'],
  ],
  6: [
    shot(0, 5, 0, -1),
    move(-1.65, 4.54),
    shot(1, 1),
    ['grab', 0],
    enter(0),
    ['drop', 0],
    enter(1),
    ...rooms[5].walkthrough.slice(7),
  ],
  10: [
    move(5.22, 2.3),
    ['jump', 5.22, -2],
    move(5.22, -2.3),
    move(2, -2.3),
    ['jump', 2, -5],
    ['jump', 2, -7],
    move(1.94, -6.88),
  ],
  25: [shot(1, 1, 0.54), shot(0, 0, -0.54), ['light', 0], ...rooms[24].walkthrough.slice(2)],
};
const tail10 = [move(2, -2.3), move(5.22, -1.5), ['jump', 5.22, 2], ['exit']];
for (const [n, route] of Object.entries(alt)) {
  test('Free placement · ' + rooms[n - 1].name + ' works via the new route on both layouts', () => {
    for (const f of [false, true]) {
      const l = f ? mirror(rooms[n - 1]) : rooms[n - 1];
      const r = replay(l, f, route, true);
      if (l.id === 10) {
        replay(l, f, [['look', l.ears[0]]], true, r);
        r.action('meow');
        r.tick(0.1);
        assert.ok(r.open && r.stats.directCalls === 1);
        replay(l, f, tail10, true, r);
        assert.equal(r.placing, 0);
      }
      if (l.id === 3) assert.ok(r.canWarps === 1 && !r.player.warps);
      if (l.id === 25) assert.ok(r.lit.every(Boolean) && r.stats.slotPlacements[1] === 2);
      assert.ok(r.won);
      assert.equal(r.failures, 0);
    }
  });
}
test('Regal · changing the wall height alone changes the landing, with identical input', () => {
  for (const f of [false, true]) {
    const l = f ? mirror(rooms[3]) : rooms[3];
    const fly = (h) => replay(l, f, [shot(0, 3), shot(1, 4, 0, h), enter(0)], true);
    const low = fly(-0.6),
      high = fly(1.45);
    assert.ok(low.player.grounded && high.player.grounded);
    assert.equal(low.player.warps, 1);
    assert.equal(high.player.warps, 1);
    near(low.player.p.y, 1.36 + sandbox.window.PurrGame.H);
    near(high.player.p.y, 2.1 + sandbox.window.PurrGame.H);
  }
});

test('Every movable campaign target is visible from a played route, including the hand delivery in 22', () => {
  for (const level of rooms) {
    const seen = new Set();
    class Survey extends Run {
      sample() {
        for (const panel of this.panels) {
          if (seen.has(panel.index)) continue;
          const ray = panel.pos.clone().sub(this.eye).normalize();
          const aim = this.aim(this.eye, ray);
          if (aim?.index === panel.index && !this.preview(aim, 0).reason) seen.add(panel.index);
        }
      }
      step(dt, controls) {
        super.step(dt, controls);
        if (Math.round(this.time / STEP) % 30 === 0) this.sample();
      }
    }
    const run = new Survey(level);
    run.sample();
    // The automatic parcel never takes Ted behind the glass. Walk the route
    // there with the can, then come back out through the same pair.
    const route =
      level.id === 22
        ? [shot(0, 0), shot(1, 1), ['grab', 0], enter(0), ['drop', 0], enter(1), ['exit']]
        : level.walkthrough;
    replay(level, false, route, true, run);
    for (const panel of run.panels) {
      // The orange tutorial gate is already mounted behind the glass.
      if (level.id === 1 && panel.index === 1) continue;
      assert.ok(seen.has(panel.index), level.name + ' plate ' + panel.index);
    }
  }
});

test('Bitte wenden · high and low placements at one lateral offset reach two different levels', () => {
  for (const f of [false, true]) {
    const level = f ? mirror(rooms[1]) : rooms[1];
    for (const [height, floor] of [
      [-0.65, 0],
      [1.48, 0.96],
    ]) {
      const r = replay(
        level,
        f,
        [shot(0, 4), shot(1, 1), enter(0), shot(0, 2, 1.15, height), enter(1)],
        true,
      );
      near(r.player.p.y, floor + sandbox.window.PurrGame.H);
      assert.equal(r.failures, 0);
      replay(level, f, [move(5.46, -1.15), move(2.54, -2.84), ['exit']], true, r);
      assert.ok(r.won);
    }
  }
});
test('Regal · both take-off steps support a running fall with a different floor placement', () => {
  for (const f of [false, true]) {
    const level = f ? mirror(rooms[3]) : rooms[3];
    for (const high of [false, true]) {
      const r = replay(
        level,
        f,
        [
          shot(1, 4, 0, 1.05),
          shot(0, 3, high ? -0.62 : -1.62, high ? -0.26 : -1.2),
          move(-2, 6.09),
          ['jump', -5.8, 6.09],
          ...(high ? [['jump', -3.96, 3.15]] : []),
        ],
        true,
      );
      near(r.player.p.y, (high ? 1.34 : 0.65) + sandbox.window.PurrGame.H);
      replay(level, f, [['run', 0]], true, r);
      near(r.player.p.y, 2.1 + sandbox.window.PurrGame.H);
      assert.equal(r.player.warps, 1);
      assert.equal(r.failures, 0);
    }
  }
});

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  Run,
  V,
  STEP,
  angles,
  mirror,
  rooms,
  replay,
  detours,
  alternative,
  sandbox,
  move,
  enter,
  shot,
  xyz,
} = require('./purrtal-input.cjs');

test('Complete campaign with 36 independent solutions', () => {
  assert.equal(rooms.length, 36);
  assert.equal(new Set(rooms.map((r) => r.name)).size, 36);
  for (const [i, l] of rooms.entries()) {
    assert.equal(l.id, i + 1);
    assert.ok(l.hint && l.solution && l.objective && l.paper);
    assert.equal(new Run(l).open, false);
  }
});
for (const room of rooms) {
  test('Purrtal ' + room.id + ' · ' + room.name, () => {
    const result = replay(room);
    assert.ok(result.won);
    assert.equal(result.failures, 0);
    const mirrored = replay(mirror(room), true);
    assert.ok(mirrored.won);
    assert.equal(mirrored.failures, 0);
  });
}

for (const level of rooms) {
  test('Kassenbon ' + level.id + ' · ' + level.name, () => {
    const route = [...level.walkthrough];
    const [index, ...moves] = detours[level.id - 1];
    route.splice(index, 0, ...moves);
    for (const flipped of [false, true]) {
      const result = replay(flipped ? mirror(level) : level, flipped, route, true);
      assert.ok(result.paper && result.won);
      assert.equal(result.failures, 0);
    }
  });
}

test('Flugfutter · both wrong heights miss, the middle notch still works on retry', () => {
  const level = rooms[6];
  const route = [...level.walkthrough];
  route.splice(
    route.findIndex(([action]) => action === 'release'),
    0,
    ['miss', 1.2],
    ['miss', 4.4],
  );
  assert.ok(replay(level, false, route).won);
});

test('Ruf mich an · a repeated first note clears the sequence and permits a retry', () => {
  const level = rooms[10];
  const route = [...level.walkthrough];
  route.splice(3, 0, ['wrongEar', 0], ['meow', 0]);
  assert.ok(replay(level, false, route).won);
});

test('Room mechanisms are held until the last required action', () => {
  for (const level of rooms) {
    const stopAt = level.walkthrough.findLastIndex(([cmd]) =>
      ['drop', 'through', 'run', 'push', 'release', 'meow', 'wait', 'fly', 'parcel', 'echo', 'set'].includes(
        cmd,
      ),
    );
    // Deliveries, calls and light switches unlock the exit at a distance.
    // Travelling to the open door afterwards is a free choice.
    const lastRequired = {
      3: 'drop',
      5: 'jump',
      6: 'drop',
      7: 'release',
      14: 'drop',
      16: 'release',
      17: 'wait',
      24: 'meow',
      31: 'set',
      35: 'set',
    }[level.id];
    const stop = lastRequired ? level.walkthrough.findLastIndex(([cmd]) => cmd === lastRequired) : stopAt;
    const state = replay(level, false, level.walkthrough.slice(0, stop));
    assert.equal(state.open, false, level.name);
    assert.equal(state.won, false);
    if (lastRequired) {
      replay(level, false, [level.walkthrough[stop]], false, state);
      assert.ok(state.open, level.name + ' should already be unlocked before the trip to the exit');
    }
  }
});

for (const [id, changes] of Object.entries(alternative)) {
  const level = rooms[id - 1];
  test('Freie Klappen · ' + level.name, () => {
    const route = level.walkthrough.slice();
    for (const tweak of changes.slice().reverse()) route.splice(...tweak);
    for (const flipped of [false, true]) {
      const result = replay(flipped ? mirror(level) : level, flipped, route, true);
      assert.ok(result.won);
      assert.equal(result.failures, 0);
    }
  });
}

// Check both sides of the full ceramic surface, not just a shot through its
// centre. A moved opening must never lead into a pillar, pad, pit or sensor.
test('Campaign plates have continuous support and an unobstructed exit volume', () => {
  const { Box3 } = sandbox.window.THREE;
  for (const level of rooms) {
    const sim = new Run(level);
    const obstacles = sim.solid.filter((s) => s !== sim.barrier);
    for (const [x, y, z] of level.pads)
      obstacles.push(new Box3(V(x - 0.73, y, z - 0.73), V(x + 0.73, y + 0.12, z + 0.73)));
    for (const [x, z, w, d] of level.pit)
      obstacles.push(new Box3(V(x - w / 2, 0, z - d / 2), V(x + w / 2, 0.03, z + d / 2)));
    for (const [x, y, z] of level.ears)
      obstacles.push(new Box3(V(x - 0.4, y - 0.4, z - 0.4), V(x + 0.4, y + 0.4, z + 0.4)));
    for (const { from, target } of level.beams || []) {
      for (const [x, y, z] of [from, target])
        obstacles.push(new Box3(V(x - 0.24, y - 0.24, z - 0.24), V(x + 0.24, y + 0.24, z + 0.24)));
    }
    for (const [x, y, z] of level.jets || [])
      obstacles.push(new Box3(V(x - 0.71, y, z - 0.71), V(x + 0.71, y + 0.14, z + 0.71)));
    for (const p of sim.panels) {
      const id = 'Room ' + level.id + ', plate ' + p.index;
      const clearance = new Box3(),
        corners = [];
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const corner = p.pos
            .clone()
            .addScaledVector(p.right, a * (p.w / 2 - 0.001))
            .addScaledVector(p.up, b * (p.h / 2 - 0.001));
          for (const reach of [0.002, 0.5])
            clearance.expandByPoint(corner.clone().addScaledVector(p.n, reach));
          corners.push(corner.addScaledVector(p.n, -0.003));
        }
      assert.ok(
        sim.solid.some((s) => s !== sim.barrier && corners.every((c) => s.containsPoint(c))),
        id + ' unsupported',
      );
      const overlap = obstacles.find((s) => s.intersectsBox(clearance));
      assert.ok(!overlap, id + ' blocked by ' + overlap?.kind + ' ' + overlap?.i);
    }
  }
});

test('Launch pads have a floor and all projector heads face away from their mounts', () => {
  const { basis } = sandbox.window.PurrGame;
  for (const level of rooms) {
    const sim = new Run(level);
    for (const [x, y, z] of level.jets || []) {
      for (const dx of [-0.75, 0.75])
        for (const dz of [-0.75, 0.75]) {
          const floor = sim.ray(V(x + dx, y + 0.08, z + dz), V(0, -1, 0));
          assert.ok(Math.abs(floor.dist - 0.08) < 0.001, level.name + ' launcher overhang');
        }
    }
    for (const beam of level.beams || []) {
      for (const [point, face] of [
        [beam.from, beam.dir],
        [beam.target, beam.normal],
      ]) {
        const ray = sim.ray(V(...point), basis([...point, face]).n.negate());
        assert.ok(Math.abs(ray.dist - 0.12) < 0.001, level.name + ' floating optic at ' + point);
      }
    }
  }
});

test('The night shift rejects light 2 before light 1 but still allows a clean retry', () => {
  for (const room of rooms.filter((r) => r.ordered)) {
    for (const flipped of [false, true]) {
      const level = flipped ? mirror(room) : room;
      const reversed = [shot(0, 2), shot(1, 3)];
      const trial = replay(level, flipped, reversed);
      assert.ok(
        trial.drain().some((e) => e.wrongOrder),
        room.name,
      );
      assert.ok(
        trial.lit.every((x) => !x),
        room.name,
      );
      assert.ok(replay(level, flipped, [...reversed, ...room.walkthrough]).won, room.name);
    }
  }
});

test('Each chamber accepts distinct gate positions within the same surface', () => {
  for (const level of rooms) {
    const sim = new Run(level, { assist: false });
    const broad = sim.panels.filter((p) => p.w > 2.41 || p.h > 2.81);
    assert.ok(broad.length, level.name);
    for (const p of broad) {
      const shots = [-1, 1].map((side) => {
        const point = p.pos
          .clone()
          .addScaledVector(p.right, side * (p.w / 2 - 0.13))
          .addScaledVector(p.up, side * (p.h / 2 - 0.13));
        const gate = sim.aim(point.addScaledVector(p.n, 0.13), p.n.clone().negate());
        assert.equal(gate?.index, p.index, level.name + ' ' + p.index);
        const d = gate.pos.clone().sub(p.pos);
        assert.ok(Math.abs(d.dot(p.right)) + 0.77 <= p.w / 2);
        assert.ok(Math.abs(d.dot(p.up)) + 1.129 <= p.h / 2);
        return gate;
      });
      assert.ok(shots[0].pos.distanceTo(shots[1].pos) > 0.38, level.name + ' ' + p.index);
    }
  }
});

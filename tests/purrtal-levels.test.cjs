// A small input driver for the actual 120 Hz game model. No body positions,
// gates, weights, latches, counters or completion flags are written here.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const sandbox = vm.createContext({ window: {}, AbortController });
for (const path of ['../assets/cast/three.min.js', '../purrtal/model.js', '../purrtal/levels.js']) {
  vm.runInContext(fs.readFileSync(require.resolve(path), 'utf8'), sandbox, { filename: path });
}
const { Run, V, STEP, angles, mirror } = sandbox.window.PurrGame;
const rooms = sandbox.window.PurrLevels;

const xyz = (p) =>
  p
    .toArray()
    .map((v) => v.toFixed(2))
    .join('/');
function replay(level, flipped = false, route = level.walkthrough, assist = false) {
  const sim = new Run(level, { assist }),
    cat = sim.player;
  const sign = flipped ? -1 : 1;
  function aim(point) {
    const [yaw, pitch] = angles(point.clone().sub(sim.eye).normalize());
    sim.turn(yaw - sim.yaw, pitch - sim.pitch);
  }
  function tick(t, input = {}) {
    for (let i = 0; i < Math.round(t / STEP); i++) sim.tick(STEP, input);
  }
  function walk(x, z, r = 0.11) {
    const distance = () => Math.hypot(x - cat.p.x, z - cat.p.z);
    const until = sim.time + distance() / 3 + 1.2;
    while (!sim.won && distance() > r && sim.time < until) {
      aim(V(x, sim.eye.y, z));
      tick(STEP, { forward: 1, slow: distance() < 0.68 });
    }
    if (distance() > r && !sim.won) throw Error('blocked walking to ' + [x, z]);
    tick(0.21);
  }
  function approach(slot, distance = 1.14) {
    const gate = sim.gates[slot];
    assert.ok(gate);
    if (gate.n.y) {
      if (Math.hypot(cat.p.x - gate.pos.x, cat.p.z - gate.pos.z) > 1.75)
        walk(gate.pos.x, gate.pos.z + 1.42);
    } else walk(gate.pos.x + distance * gate.n.x, gate.pos.z + distance * gate.n.z);
    aim(gate.pos);
  }
  function pass(slot, running, brake = false) {
    const gate = sim.gates[slot],
      before = cat.warps;
    if (!running) approach(slot);
    aim(V(gate.pos.x, sim.eye.y, gate.pos.z));
    const until = sim.time + 2.7;
    while (sim.time < until && cat.warps === before) tick(STEP, { forward: 1 });
    if (cat.warps === before) throw Error('missed entry at ' + xyz(gate.pos));
    tick(0.14, { forward: 1 });
    if (brake) tick(0.67, { forward: -1 });
    tick(1.5);
  }
  function interactAt(point, reach) {
    if (cat.p.distanceTo(point) > reach) {
      const dir = cat.p.clone().sub(point);
      dir.y = 0;
      dir.normalize();
      walk(point.x + reach * 0.78 * dir.x, point.z + reach * 0.78 * dir.z);
    }
    aim(point);
  }
  for (const line of route) {
    const [cmd, a, b] = line;
    try {
      if (cmd === 'set') {
        const panel = sim.panels[b];
        // The two narrow supply alcoves in 06 gained porcelain towards the central divider.
        // Keep aiming at the previous left/right anchors on the original solution route.
        const oldX = level.id === 6 && (b === 1 || b === 2) ? (b === 1 ? -0.48 : 0.48) : 0;
        const target = panel.pos
          .clone()
          .addScaledVector(panel.right, (line[3] ?? oldX) * sign)
          .addScaledVector(panel.up, line[4] || 0);
        aim(target);
        if (sim.aim()?.index !== b) throw Error('cannot hit panel ' + b + ' at ' + xyz(sim.panels[b].pos));
        if (!sim.action('gate' + a)) throw Error('failed to place ' + a);
        if (line[3])
          assert.ok(
            Math.abs(sim.gates[a].pos.clone().sub(panel.pos).dot(panel.right)) > 0.2,
            'aim returned to the centre',
          );
        tick(0.07);
      }
      if (cmd === 'fly') {
        const [x, , z] = level.jets[a],
          off = sim.flights;
        const until = sim.time + 6;
        while (sim.flights === off && sim.time < until) {
          aim(V(x, sim.eye.y, z));
          tick(STEP, { forward: 1 });
        }
        assert.equal(sim.flights, off + 1, 'did not launch');
        tick(2.1);
        assert.ok(cat.grounded, 'still in flight');
      }
      if (cmd === 'parcel') {
        const [x, y, z] = level.jets[a];
        aim(V(x, y + 0.05, z));
        sim.action('use');
        tick(2);
        assert.ok(sim.canFlights, 'parcel did not launch');
      }
      if (cmd === 'echo') {
        const [x, , z] = level.pads[a];
        walk(x, z);
        sim.action('meow');
        tick(0.85);
        assert.equal(sim.echoPad, a, 'echo did not sit down');
      }
      if (cmd === 'light') {
        tick(0.08);
        assert.ok(sim.lit[a], 'receiver ' + a + ' is dark');
      }
      if (cmd === 'walk') walk(a * sign, b);
      if (cmd === 'through' || cmd === 'run') pass(a, cmd === 'run', b === 'brake');
      if (cmd === 'wait') tick(a);
      if (cmd === 'jump') {
        aim(V(a * sign, sim.eye.y, b));
        sim.action('jump');
        tick(0.38, { forward: 1 });
        tick(0.5);
      }
      if (cmd === 'receipt') {
        const p = level.paper;
        if (!sim.paper) walk(p[0], p[2]);
        assert.ok(sim.paperNew, 'receipt not collected');
      }
      if (cmd === 'grab') {
        const can = sim.cans[a];
        interactAt(can.p, 1.15);
        sim.action('use');
        tick(0.1);
        if (sim.held !== can) throw Error('did not grab can ' + a);
      }
      if (cmd === 'drop') {
        interactAt(V(...level.pads[a]).add(V(0, 0.2, 0)), 1.02);
        sim.action('use');
        tick(0.35);
        if (!sim.pads[a] || sim.held) throw Error('did not release on pad ' + a);
      }
      if (cmd === 'push') {
        aim(V(sim.cans[a].p.x, sim.eye.y, sim.cans[a].p.z));
        sim.action('push');
        tick(1.1);
      }
      if (cmd === 'stairs') {
        for (let j = 0; j < b; j++) {
          aim(V(cat.p.x + sign, sim.eye.y, cat.p.z));
          const d = cat.p.x,
            height = cat.p.y;
          sim.action('jump');
          tick(0.27, { forward: 1, slow: true });
          tick(0.44);
          if (!cat.grounded || cat.p.y - height < 0.5) throw Error('failed to ascend step ' + j);
          walk(d + a * sign, cat.p.z);
        }
      }
      if (cmd === 'release' || cmd === 'miss') {
        assert.ok(sim.nearSwitch());
        for (let j = 0; j < level.dropper.heights.length && sim.lift !== a; j++) sim.action('use');
        sim.action('push');
        tick(2.4);
        if (sim.pads[0] !== (cmd === 'release')) throw Error('unexpected catch state for height ' + a);
      }
      if (cmd === 'meow' || cmd === 'wrongEar') {
        const g = sim.gates[a],
          before = sim.heard;
        if (sim.eye.distanceTo(g.pos) > 2) approach(a);
        else aim(g.pos);
        sim.action('meow');
        tick(0.88);
        if (cmd === 'wrongEar') assert.equal(sim.heard, 0);
        else if (sim.heard <= before) throw Error('unheard miau');
      }
      if (cmd === 'exit') {
        if (!sim.open) throw Error('exit still locked');
        walk(level.exit[0], level.exit[2]);
        assert.ok(sim.won);
      }
      if (process.env.PURRTAL_STEPS)
        console.log(
          level.id,
          line.join(' '),
          xyz(cat.p),
          sim.cans.map((c) => xyz(c.p)),
        );
    } catch (e) {
      throw Error(
        'Room ' +
          level.id +
          ' [' +
          line +
          '] at ' +
          xyz(cat.p) +
          ' cans ' +
          sim.cans.map((c) => xyz(c.p)) +
          ' ' +
          e.message +
          ' / ' +
          sim
            .drain()
            .slice(-4)
            .map((ev) => ev.name + ':' + ev.text)
            .join('; '),
      );
    }
  }
  return sim;
}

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

// An optional detour for each room. The normal solution above does not
// depend on picking up a bonus. These routes collect every receipt in the real level.
const move = (x, z) => ['walk', x, z];
const take = ['receipt'];
const enter = (i) => ['through', i];
const detours = [
  [2, take],
  [3, move(-1.24, -0.64), take, move(-1.24, -0.64)],
  [3, take, move(0.7, -6.9)],
  [3, take, move(0, -6.8)],
  [3, take],
  [12, take],
  [4, move(-3.69, 5.84), ['jump', -5.13, 5.84], take],
  [7, take],
  [3, take, move(-3.12, -5.61)],
  [3, enter(0), move(0.26, -2.38), move(4.43, -2.33), take, move(4.43, -2.33), move(0.26, -2.38), enter(1)],
  [9, enter(0), take, enter(1)],
  [5, move(3.64, 5.62), ['jump', 5.11, 5.62], take],
  [3, enter(0), take, enter(1)],
  [3, take],
  [8, enter(0), take, enter(1)],
  [0, take, move(2.84, 4.11)],
  [0, take, move(2.84, 4.09)],
  [8, enter(1), take, enter(0)],
  [1, take],
  [0, take, move(2.49, 6.94)],
  [4, take],
  [0, ['set', 0, 0], ['set', 1, 1], enter(0), take, enter(1), move(-2.7, 5.41)],
  [0, take, move(-2.69, 5.82)],
  [0, take, move(-0.58, 6.51)],
  [2, take],
  [3, ['set', 0, 2], enter(0), take, enter(1)],
  [3, move(0, -5.25), move(-2.55, -5.32), take],
  [0, take, move(0, 5.71)],
  [5, enter(0), take, enter(1)],
  [8, take],
  [0, move(-3.9, 3.79), move(-3.92, 1.12), take, move(-3.92, 1.12), move(-3.9, 3.79), move(-3.28, 6.46)],
  [4, move(-2.63, -3.77), take],
  [7, enter(1), take, enter(0)],
  [5, enter(0), take, move(-1.82, -6.9), ['jump', -1.82, -8.4]],
  [4, take],
  [7, take],
];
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
  route.splice(3, 0, ['miss', 1.2], ['miss', 4.4]);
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
      [
        'drop',
        'through',
        'run',
        'push',
        'release',
        'meow',
        'wait',
        'fly',
        'parcel',
        'echo',
        'set',
      ].includes(cmd),
    );
    // A few rooms unlock from a distance, before Ted makes his final crossing.
    const lastRequired = { 6: 'drop', 14: 'drop' }[level.id];
    const stop = lastRequired ? level.walkthrough.findLastIndex(([cmd]) => cmd === lastRequired) : stopAt;
    const state = replay(level, false, level.walkthrough.slice(0, stop));
    assert.equal(state.open, false, level.name);
    assert.equal(state.won, false);
  }
});

// Optional routes exercise non-central shots and a different entrance or exit.
// Offsets follow the plate's local right and up axes, mirrored with the level.
const shot = (slot, panel, across = 0, up = 0) => ['set', slot, panel, across, up];
const alternative = {
  1: [[0, 1, shot(0, 0, 0.79)]],
  2: [
    [0, 1, shot(0, 3, 0.66)],
    [1, 1, shot(1, 1, -0.48)],
  ],
  3: [[0, 1, shot(0, 2, 0.8)]],
  4: [[0, 1, shot(0, 2, -0.61)]],
  5: [
    [0, 1, shot(1, 2, 0.48, -0.57)],
    [2, 1, ['through', 0, 'brake']],
  ],
  6: [[0, 1, shot(0, 3, 0.53)]],
  7: [[1, 1, shot(1, 2, 0.29)]],
  // The alternate catapult uses the ceiling loop instead of the stairs.
  // Exchange the overhead gate for the far wall while falling back towards the floor.
  8: [[0, 7, move(3.07, 0.5), shot(1, 2, 0.32), shot(0, 0), ['wait', 0.32], shot(1, 1), ['wait', 1.4]]],
  9: [[4, 1, shot(1, 3, 0.45)]],
  10: [[0, 1, shot(0, 2, -0.51)]],
  11: [[0, 1, shot(0, 3, 0.82)]],
  12: [[0, 1, shot(0, 3, -0.47)]],
  13: [[0, 1, shot(0, 3, 0.4)]],
  14: [
    [1, 1, shot(1, 4, 0.4)],
    [3, 0, shot(1, 1, -0.95)],
  ],
  15: [[1, 1, shot(1, 3, 0.33)]],
  16: [[3, 1, shot(1, 3, 0.45)]],
  17: [
    [0, 1, shot(0, 4, 0.52)],
    [2, 2, move(2, 6.72), ['meow', 0], move(2.84, 4.09)],
  ],
  18: [[3, 1, shot(0, 3, 0.4)]],
  19: [[1, 1, shot(0, 2, 0.46)]],
  // Go back for a forgotten tin, then carry it through the recovery link.
  20: [[0, 2, ['fly', 0], shot(1, 1), shot(0, 2, 0.53), enter(1), ['grab', 0], enter(0)]],
  21: [[1, 1, shot(0, 2, 0.5)]],
  // If Ted boards instead of the can, take the return gate, then try a diagonal delivery.
  22: [[0, 2, ['fly', 0], shot(1, 1), shot(0, 2), enter(1), ['grab', 0], move(-1.08, 3.91)]],
  // First turn the jet back into the starting lane. Then cross on foot.
  23: [[1, 2, shot(1, 2, 0.55), ['fly', 0], shot(1, 1), shot(0, 2), enter(0)]],
  24: [[0, 1, shot(0, 2, 0.68)]],
  25: [[0, 1, shot(0, 0, 0.34)]],
  26: [[0, 1, shot(0, 0, -0.29)]],
  27: [[1, 1, shot(1, 1, 0.33)]],
  // These two pairs may be developed in either order.
  28: [[0, 6, shot(0, 2, 0.3), shot(1, 3), ['light', 1], shot(0, 0), shot(1, 1), ['light', 0]]],
  29: [[0, 1, shot(0, 0, -0.32)]],
  30: [[2, 6, shot(0, 2), shot(1, 3), ['light', 1], shot(0, 0), shot(1, 1, 0.28), ['light', 0]]],
  31: [[1, 1, shot(1, 1, 0.32)]],
  // Move Echo-Ted across the room and leave the parcel on the starting pad.
  32: [
    [
      4,
      2,
      move(-2.51, -3.51),
      ['echo', 1],
      ['grab', 0],
      move(-2.52, -1.19),
      ['drop', 0],
      move(-2.52, -2.9),
    ],
  ],
  33: [[6, 1, shot(1, 4, 0.65), ['meow', 1]]],
  // The rear aperture can double as the intercom, freeing the entire side of the room.
  34: [[4, 3, shot(0, 2), ['meow', 1], shot(1, 3)]],
  // Both turbines can be powered from the ground floor.
  35: [[3, 5, shot(0, 2), shot(1, 3, -0.31), ['light', 1], ['fly', 0], ['fly', 1]]],
  // Discover the missing echo upstairs. Return to the start via a wall gate.
  36: [
    [0, 1],
    [7, 0, shot(0, 2), enter(0), ['echo', 0], ['fly', 0]],
  ],
};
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

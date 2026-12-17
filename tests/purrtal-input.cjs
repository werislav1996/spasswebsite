// A small input driver for the actual 120 Hz game model. No body positions,
// gates, weights, latches, counters or completion flags are written here.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const sandbox = vm.createContext({ window: {}, AbortController });
for (const path of [
  '../assets/cast/three.min.js',
  '../purrtal/model.js',
  '../purrtal/levels.js',
  '../purrtal/campaign.js',
  '../purrtal/trials.js',
]) {
  vm.runInContext(fs.readFileSync(require.resolve(path), 'utf8'), sandbox, { filename: path });
}
const { Run, V, STEP, angles, mirror } = sandbox.window.PurrGame;
const rooms = sandbox.window.PurrLevels;

const xyz = (p) =>
  p
    .toArray()
    .map((v) => v.toFixed(2))
    .join('/');
function replay(level, flipped = false, route = level.walkthrough, assist = false, instance) {
  const sim = instance || new Run(level, { assist }),
    cat = sim.player;
  const sign = flipped ? -1 : 1;
  function aim(point) {
    const [yaw, pitch] = angles(point.clone().sub(sim.eye).normalize());
    sim.turn(yaw - sim.yaw, pitch - sim.pitch);
  }
  function tick(t, input = {}) {
    for (let i = 0; i < Math.round(t / STEP); i++) {
      sim.tick(STEP, input);
      if (instance) sandbox.window.PurrTrials.update(sim);
    }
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
      if (Math.hypot(cat.p.x - gate.pos.x, cat.p.z - gate.pos.z) > 1.75) walk(gate.pos.x, gate.pos.z + 1.42);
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
      if (cmd === 'rotate') {
        const m = sim.machines[a];
        interactAt(m.p, 1.15);
        sim.action('use');
        tick(0.25);
      }
      if (cmd === 'look') {
        aim(V(...a));
        tick(0.025);
      }
      if (cmd === 'light') {
        if (instance?.machines?.some((m) => m.kind === 'blind')) {
          for (let j = 0; j < 60 && !sim.lit[a]; j++) tick(0.1);
        }
        tick(0.08);
        assert.ok(sim.lit[a], 'receiver ' + a + ' is dark');
      }
      if (cmd === 'walk') walk(a * sign, b);
      if (cmd === 'through' || cmd === 'run') pass(a, cmd === 'run', b === 'brake');
      if (cmd === 'wait') tick(a);
      if (cmd === 'board') {
        const m = sim.machines[a];
        // Track the moving target rather than walking to its previous centre.
        const until = sim.time + 3;
        while (Math.hypot(m.p.x - cat.p.x, m.p.z - cat.p.z) > 0.12 && sim.time < until) {
          aim(V(m.p.x, sim.eye.y, m.p.z));
          tick(STEP, { forward: 1, slow: true });
        }
        tick(0.17);
        assert.equal(cat.ride, m, 'not on the carriage');
      }
      if (cmd === 'dock') {
        const m = sim.machines[a];
        const until = sim.time + 12;
        while ((m.phase !== b || (!m.dock && m.pause < 0.9)) && sim.time < until) tick(0.025);
        assert.equal(m.phase, b, 'missed stop');
      }
      if (cmd === 'jump') {
        aim(V(a * sign, sim.eye.y, b));
        sim.action('jump');
        tick(line[3] ?? 0.38, { forward: 1 });
        tick(0.5);
        for (let i = 0; !cat.grounded && !sim.won && i < 45; i++) tick(0.025);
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
      // Drops use the same timing controls at every frame rate.
      if (cmd === 'release' || cmd === 'miss') {
        assert.ok(sim.nearSwitch());
        for (let j = 0; j < level.dropper.heights.length && sim.lift !== a; j++) sim.action('use');
        sim.action('push');
        tick(2.4);
        if (sim.pads[0] !== (cmd === 'release')) throw Error('unexpected catch state for height ' + a);
      }
      if (cmd === 'call') {
        sim.action('meow');
        tick(0.88);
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

// An optional detour for each room. The normal solution above does not
// depend on picking up a bonus. These routes collect every receipt in the real level.
const move = (x, z) => ['walk', x, z];
const take = ['receipt'];
const enter = (i) => ['through', i];
const detours = [
  [4, take],
  [3, take, move(-1.13, -6.57)],
  [3, take, move(0.7, -6.9)],
  [6, take, move(0, -6.8)],
  [3, take],
  [16, take],
  [2, move(-3.69, 5.84), ['jump', -5.13, 5.84], take, move(-3, 4.52)],
  [12, take],
  [3, take, move(-3.12, -5.61)],
  [3, enter(0), move(0.26, -2.38), move(4.43, -2.33), take, move(5.22, -1.5), ['jump', 5.22, 2]],
  [11, enter(0), take, enter(1)],
  [6, move(3.64, 5.62), ['jump', 5.11, 5.62], take],
  [3, enter(0), take, enter(1)],
  [3, take],
  [9, enter(0), take, enter(1)],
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
  [4, ['set', 0, 2], enter(0), take, enter(1)],
  [5, move(0, -5.25), move(-2.55, -5.32), take],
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
  4: [[0, 7, shot(0, 2, -0.61), shot(1, 1), enter(0)]],
  5: [
    [0, 1, shot(1, 2, 0.48, -0.57)],
    [2, 1, ['through', 0, 'brake']],
  ],
  6: [[0, 1, shot(0, 3, 0.53)]],
  7: [[1, 1, shot(1, 2, 0.29)]],
  // The alternate catapult uses the ceiling loop instead of the balconies.
  // Exchange the overhead gate for the far wall while falling back towards the floor.
  8: [[0, 12, move(3.07, 0.5), shot(1, 2, 0.32), shot(0, 0), ['wait', 0.32], shot(1, 1), ['wait', 1.4]]],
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
    [4, 2, move(-2.51, -3.51), ['echo', 1], ['grab', 0], move(-2.52, -1.19), ['drop', 0], move(-2.52, -2.9)],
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

module.exports = {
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
};

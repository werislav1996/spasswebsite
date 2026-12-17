// Physical interactions are exercised via the public controls wherever possible.
// Deliberate synthetic rooms keep the checks independent of scenery and prompts.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { rooms, replay, sandbox } = require('./purrtal-input.cjs');
const { Run, V, STEP, angles, mirror } = sandbox.window.PurrGame;
const { workshop } = sandbox.window.PurrCampaign;
function lab(machines, extra = {}, options = {}) {
  return new Run(
    {
      spawn: [0, 0, 1.1],
      exit: [4.7, 0, -6.7],
      panels: [],
      pads: [],
      cans: [],
      machines,
      ...extra,
    },
    options,
  );
}
function advance(run, seconds, input = {}, rate = 120) {
  for (let i = 0; i < Math.round(seconds * rate); i++) run.tick(1 / rate, input);
}
function aim(run, p) {
  const [yaw, pitch] = angles(p.clone().sub(run.eye).normalize());
  run.turn(yaw - run.yaw, pitch - run.pitch);
}
function close(actual, expected, error = 1e-5) {
  assert.ok(Math.abs(actual - expected) < error, actual + ' differs from ' + expected);
}

test('The five practice devices are independent and reset without leaking objects or changing room data', () => {
  const raw = JSON.stringify(workshop);
  const run = new Run(workshop);
  assert.equal(
    run.machines
      .map((m) => m.kind)
      .sort()
      .join(','),
    'belt,fan,mirror,platform,timer',
  );
  const lift = run.machines.find((m) => m.kind === 'platform');
  const clock = run.machines.find((m) => m.kind === 'timer');
  advance(run, 1.1);
  assert.ok(lift.p.y > lift.from.y);
  run.startTimer(clock);
  run.resetMachines('platform');
  assert.equal(clock.stage, 'waiting');
  close(lift.p.y, lift.from.y);
  for (let n = 0; n < 4; n++) run.resetMachines();
  assert.equal(run.machines.length, 5);
  assert.equal(run.panels.length, workshop.panels.length + 1);
  assert.equal(run.cans.length, workshop.cans.length);
  assert.equal(clock.stage, 'idle');
  assert.equal(JSON.stringify(workshop), raw);
});

const rail = { kind: 'platform', at: [0, 1, 0], to: [2, 1, 0], speed: 1, w: 2.6, d: 3, panel: true };
test('Riders, cargo and the opening follow the same trolley, with no drift on reversal', () => {
  const run = lab([rail], { spawn: [0, 1, 1], cans: [[0.7, 1, 0]] });
  const m = run.machines[0];
  aim(run, m.p);
  assert.ok(run.action('gate0'));
  const g = run.gates[0];
  for (let n = 0; n < 72; n++) {
    advance(run, 0.1);
    close(run.player.p.x, m.p.x);
    close(run.cans[0].p.x - m.p.x, 0.7);
    close(g.pos.x, m.p.x);
    close(g.matrix.elements[12], m.p.x);
    close(m.panel.pos.x, g.pos.x);
  }
  assert.ok(run.player.ride === m);
  aim(run, m.p);
  run.action('use');
  const stop = m.p.clone();
  advance(run, 0.55);
  close(m.p.distanceTo(stop), 0);
  run.action('use');
  advance(run, 0.2);
  assert.ok(m.p.distanceTo(stop) > 0.01);
  run.action('jump');
  run.tick(STEP);
  const takeoff = run.player.v.x;
  close(takeoff, m.v.x);
  advance(run, 0.08);
  close(run.player.v.x, takeoff);
});
test('A moving exit contributes its own world velocity once, without changing the transformed direction', () => {
  const run = lab([rail], { panels: [[0, 1.3, -8, '+z', 2, 2.6]], spawn: [0, 0, 4] });
  const lift = run.machines[0];
  advance(run, 0.6);
  for (const i of [0, 1]) {
    const panel = run.panels[i];
    const g = run.aim(panel.pos.clone().addScaledVector(panel.n, 1), panel.n.clone().negate());
    assert.ok(run.place(i, g));
  }
  const b = run.player;
  b.p.copy(run.gates[0].pos);
  b.v.set(0, 0, -3.5);
  run.transport(b, run.gates[0]);
  close(b.v.x, lift.v.x);
  close(b.v.y, 3.5);
  close(b.p.x, lift.p.x);
  const velocity = b.v.clone();
  b.v.negate().addScaledVector(lift.v, 2);
  run.transport(b, run.gates[1]);
  close(b.v.x, 0);
  close(b.v.z, 3.5);
  assert.ok(velocity.length() > b.v.length());
  assert.equal(run.stats.movingWarps, 2);
});

test('A descending lift brakes instead of trapping a body and resumes after the path clears', () => {
  const run = lab([{ ...rail, at: [0, 1.8, 0], to: [0, 0.25, 0] }], { spawn: [0, 0, 0] });
  const m = run.machines[0];
  advance(run, 2);
  assert.ok(m.blocked);
  assert.ok(m.box.min.y >= run.player.p.y + run.player.ext.y - 1e-5);
  advance(run, 1.3, { forward: 1 });
  assert.ok(!m.blocked);
  close(m.p.y, 0.25);
});
test('The active opening can be braked from shore and survives both directions of travel', () => {
  for (const f of [false, true]) {
    const level = f ? mirror(rooms[8]) : rooms[8];
    const sim = new Run(level);
    aim(sim, sim.machines[0].p);
    assert.equal(sim.nearMachine(), sim.machines[0]);
    assert.ok(sim.machineHint().includes('anhalten'));
    sim.action('use');
    advance(sim, 1);
    assert.ok(sim.machines[0].brake);
    sim.action('use');
    const result = replay(level, f);
    assert.ok(result.won && result.stats.movingWarps === 1 && !result.failures);
  }
});

const conveyor = { kind: 'belt', at: [0, 0, 0], w: 10, d: 3, speed: 1.5, dir: [1, 0, 0] };
test('A conveyor moves free cans and Ted at its own speed. Carrying, opposing and jumping are independent', () => {
  for (const fps of [30, 60, 120]) {
    const run = lab([conveyor], { cans: [[0, 0, 0]] });
    advance(run, 1, {}, fps);
    close(run.player.p.x, 1.5 * (1 - STEP));
    close(run.cans[0].p.x, run.player.p.x);
    aim(run, run.cans[0].p);
    run.action('use');
    assert.ok(run.held);
    advance(run, 0.5, { side: -1 }, fps);
    assert.ok(run.player.p.x < 0.3);
    assert.ok(run.held.p.distanceTo(run.carryPoint()) < 1e-6);
    run.action('use');
    advance(run, 0.4, {}, fps);
    run.action('jump');
    run.tick(STEP);
    close(run.player.v.x, 1.5, 0.001);
    advance(run, 0.18);
    close(run.player.v.x, 1.5, 0.001);
  }
});
test('A reversible belt changes direction with the scale and a powered belt stays off without it', () => {
  for (const mode of ['reverse', 'pad']) {
    const run = lab([{ ...conveyor, mode, pad: 0 }], { spawn: [0, 0, 3], pads: [[0, 0, 3]] });
    run.tick(STEP);
    close(run.machines[0].v.x, mode === 'reverse' ? -1.5 : 1.5);
    advance(run, 0.43, { side: 1 });
    close(run.machines[0].v.x, mode === 'reverse' ? 1.5 : 0);
  }
});
test('Physical conveyor deliveries reach the intended dishes in both kitchen and night shift', () => {
  for (const i of [4, 34]) {
    for (const flipped of [false, true]) {
      const level = flipped ? mirror(rooms[i - 1]) : rooms[i - 1];
      const result = replay(level, flipped);
      assert.ok(result.won && result.pads.every(Boolean));
      assert.equal(result.stats.beltCans, 1);
      assert.equal(result.stats.pickups, 0);
      if (i === 34) {
        assert.equal(result.stats.timerStarts, 1);
        assert.equal(result.machines.find((m) => m.kind === 'timer').stage, 'active');
      }
    }
  }
});

test('Control turns a real mirror by 45 degrees and the tilted mirror also needs its second detent', () => {
  for (const id of [26, 27]) {
    const room = rooms[id - 1];
    const unlit = replay(room, false, room.walkthrough.slice(0, 2));
    assert.equal(unlit.lit[0], false);
    assert.ok(unlit.machines[0].preview.length() > 0.9);
    const final = replay(room);
    assert.equal(final.stats.rotations, id === 26 ? 1 : 2);
    assert.equal(final.rays[0].length, 3);
    assert.ok(final.won);
  }
});
test('An active prism is a live reflection. Moving the cube darkens just its own ring and reseating it restores power', () => {
  const l = rooms[29];
  const sim = replay(l, false, [...l.walkthrough.slice(0, -1), ['walk', -1.81, 2.5]]);
  const m = sim.machines[0];
  assert.ok(sim.open && sim.lit.every(Boolean));
  aim(sim, m.p);
  sim.action('use');
  assert.equal(sim.held, m.carrier);
  advance(sim, 0.1);
  assert.equal(sim.lit.join(','), 'false,true');
  assert.equal(sim.open, false);
  sim.action('use');
  advance(sim, 0.1);
  assert.ok(sim.open && sim.lit.every(Boolean));
  aim(sim, m.p);
  sim.action('push');
  advance(sim, 0.1);
  assert.equal(sim.lit.join(','), 'false,true');
  for (let step = 0; step < 3; step++) sim.action('push');
  advance(sim, 0.1);
  assert.ok(sim.open && sim.lit.every(Boolean));
});

const blower = {
  kind: 'fan',
  at: [0, 0.12, 0],
  dir: [0, 1, 0],
  radius: 1.3,
  length: 4.2,
  force: 22,
  ear: [0.9, 1, 1],
};
test('A nearby meow powers a fan continuously. The rotor coasts down, and a glass shelf stops the wind', () => {
  for (const covered of [false, true]) {
    const run = lab([blower], {
      spawn: [0, 0, 0],
      cans: [[0.42, 1.21, 0]],
      boxes: covered ? [[0, 1.16, 0, 2.4, 0.1, 2.4, 'glass']] : [],
    });
    run.action('meow');
    advance(run, 0.82);
    assert.ok(run.machines[0].active && run.machines[0].power > 0.96);
    assert.ok(run.player.p.y > 0.5);
    if (covered) close(run.cans[0].wind.length(), 0);
    else assert.ok(run.cans[0].p.y > 1.6);
    run.action('meow');
    advance(run, 0.1);
    assert.ok(!run.machines[0].active);
    assert.ok(run.machines[0].power > 0.4 && run.machines[0].power < 0.9);
  }
});
test('Meow arbitration prioritises an echo, and a remote microphone drives exactly one fan', () => {
  const echo = lab([blower], { pads: [[0, 0, 1.1]], echo: true, echoPads: [0] });
  echo.action('meow');
  assert.equal(echo.echoPad, 0);
  assert.equal(echo.stats.fanSwitches, 0);
  const room = rooms[11],
    sim = replay(room);
  assert.equal(sim.stats.meows, 1);
  assert.equal(sim.stats.viaMeows, 1);
  assert.equal(sim.stats.fanSwitches, 1);
  assert.ok(sim.won);
});

test('The relay has distinct delay and power phases and only advances with simulated time', () => {
  for (const timeScale of [0.8, 1, 1.5]) {
    const config = {
      kind: 'timer',
      at: [0, 0.66, 0],
      target: [4.7, 1, -6.7],
      delay: 3,
      duration: 5,
      link: 'door',
    };
    const run = lab([config], {}, { timeScale });
    const clock = run.machines[0];
    aim(run, clock.p);
    run.action('use');
    advance(run, 2.9);
    assert.ok(!run.open && clock.stage === 'waiting');
    const remainder = clock.left;
    run.tick(0);
    close(clock.left, remainder);
    advance(run, 0.1);
    assert.ok(run.open && clock.stage === 'active');
    close(clock.left, 5 * timeScale);
    advance(run, 5 * timeScale);
    assert.ok(!run.open && clock.stage === 'idle');
    run.action('use');
    assert.equal(run.stats.timerStarts, 2);
    assert.equal(clock.stage, 'waiting');
  }
});

test('Every authored trolley and player exit volume clears fixed obstacles along the complete track', () => {
  for (const base of [...rooms, workshop]) {
    for (const level of [base, mirror(base)]) {
      const run = new Run(level);
      for (const m of run.machines.filter((machine) => machine.kind === 'platform')) {
        const occupied = m.box.clone();
        occupied.union(m.box.clone().translate(m.to.clone().sub(m.from)));
        occupied.expandByScalar(-0.0001);
        if (m.panel) occupied.max.y += 0.85;
        const blocker = run.solid.find((s) => s !== m.box && s.intersectsBox(occupied));
        assert.equal(blocker, undefined, level.name + ' ' + blocker?.kind);
      }
    }
  }
});

test('Eilpaket accepts an unassisted express-belt delivery, including the mirrored lane', () => {
  for (const flipped of [false, true]) {
    const level = flipped ? mirror(rooms[21]) : rooms[21];
    const run = replay(level, flipped, [
      ['grab', 0],
      ['walk', 2, 4.05],
    ]);
    aim(run, V(flipped ? -2 : 2, 0, 3.22));
    run.action('use');
    advance(run, 5);
    assert.ok(run.open && run.pads[0]);
    assert.equal(run.stats.beltCans, 1);
    assert.equal(run.canFlights, 1);
    assert.equal(run.flights, 0);
    assert.equal(run.placing, 0);
  }
});

test('At 30, 60 and 120 Hz the rail, passenger, cargo and moving exit produce equal trajectories', () => {
  const samples = [30, 60, 120].map((rate) => {
    const ride = lab([rail], { spawn: [0, 1, 1], cans: [[0.7, 1, 0]] });
    const moving = lab([{ ...rail, at: [2, 0.25, 0], to: [4, 0.25, 0] }], {
      panels: [[0, 1.3, -8, '+z', 2, 2.6]],
      spawn: [0, 0, -2.25],
    });
    aim(ride, ride.machines[0].p);
    assert.ok(ride.action('gate0'));
    for (const i of [0, 1]) {
      aim(moving, moving.panels[i].pos);
      assert.ok(moving.action('gate' + i));
    }
    const trail = [];
    for (let i = 0; i < 42; i++) {
      if (i === 28) ride.action('jump');
      advance(ride, 0.1, {}, rate);
      aim(moving, V(0, moving.eye.y, -8));
      advance(moving, 0.1, { forward: 1 }, rate);
      for (const p of [
        ride.player.p,
        ride.player.v,
        ride.cans[0].p,
        ride.gates[0].pos,
        moving.gates[1].pos,
        moving.player.p,
        moving.player.v,
      ])
        trail.push(...p.toArray());
    }
    assert.ok(moving.stats.movingWarps >= 1);
    assert.ok(ride.machines[0].sign < 0);
    return trail;
  });
  for (const sample of samples.slice(1)) assert.deepEqual(sample, samples[0]);
});

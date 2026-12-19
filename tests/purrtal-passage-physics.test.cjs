// Campaign routes start at the authored spawn and use only normal inputs.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Run, V, STEP, angles, mirror, rooms, replay, sandbox } = require('./purrtal-input.cjs');
const { PurrLab } = sandbox.window;

function aim(run, point) {
  const [yaw, pitch] = angles(point.clone().sub(run.eye).normalize());
  run.turn(yaw - run.yaw, pitch - run.pitch);
}
function advance(run, ticks, input) {
  for (let i = 0; i < ticks; i++) run.tick(STEP, input);
}
function close(actual, expected, tolerance = 0.001) {
  assert.ok(Math.abs(actual - expected) <= tolerance, actual + ' ≠ ' + expected);
}

function jump(input) {
  const run = new Run(PurrLab);
  const ted = run.player;
  const speed = () => Math.hypot(ted.v.x, ted.v.z);
  advance(run, 60, input);
  const start = ted.p.clone(), takeoff = speed();
  let ticks = 0, peak = takeoff;
  run.action('jump');
  do {
    run.tick(STEP, input);
    peak = Math.max(peak, speed());
    ticks++;
  } while (!ted.grounded && ticks < 240);
  assert.ok(ted.grounded && !run.failures);
  assert.equal(ticks, 95);
  return { takeoff, peak, distance: Math.hypot(ted.p.x - start.x, ted.p.z - start.z) };
}

test('Freies Labor · 101 stick positions give increasing jump distances at constant airtime', () => {
  const curve = Array.from({ length: 101 }, (_, i) => jump({ forward: i / 100 }));
  close(curve[100].distance, 3.5625, 0.005);
  for (const [i, { distance, peak, takeoff }] of curve.entries()) {
    assert.ok(!i || distance >= curve[i - 1].distance - 0.001, 'decrease at ' + i + '%');
    assert.ok(distance <= curve[100].distance + 0.001, 'overshoot at ' + i + '%');
    close(takeoff, 4.5 * i / 100);
    close(peak, 4.5 * i / 100);
  }
  close(jump({ forward: 0.0001 }).distance, 0.00035625, 1e-6);
  close(jump({ forward: 0.3, side: -0.4 }).distance, curve[50].distance);
  close(jump({ forward: 1, side: 1 }).distance, curve[100].distance);
  const quiet = jump({ forward: 1, sneak: true });
  assert.ok(quiet.peak <= 2.21);
  close(quiet.distance, 1.742);
});

test('Neutral, sneak, sideways steering and braking preserve independent velocity components', () => {
  const run = new Run(PurrLab), ted = run.player;
  advance(run, 60, { forward: 1, sneak: true });
  run.action('jump');
  advance(run, 2, { forward: 1, sneak: true });
  close(-ted.v.z, 2.2);
  advance(run, 32, { forward: 1 });
  close(-ted.v.z, 4.5);
  advance(run, 5, { forward: 1, sneak: true });
  advance(run, 5);
  close(-ted.v.z, 4.5);
  advance(run, 30, { side: 0.5 });
  close(ted.v.x, 1.125);
  close(-ted.v.z, 4.5);
  advance(run, 12, { forward: -1 });
  close(ted.v.x, 1.125);
  close(-ted.v.z, 3.6);
  assert.ok(!ted.grounded);
});

test('Identical timed analogue input and a buffered second jump agree at 30, 60 and 120 Hz', () => {
  function flight(hz) {
    const run = new Run(PurrLab);
    const trace = [];
    for (let n = 0; n < 20; n++) {
      if (n === 5 || n === 12) run.action('jump');
      const input = n < 8 ? { forward: 0.73 } : { side: 0.4, sneak: n >= 10 };
      for (let i = 0; i < hz / 10; i++) run.tick(1 / hz, input);
      trace.push(...run.player.p.toArray(), ...run.player.v.toArray());
    }
    assert.equal(run.drain().filter((e) => e.name === 'jump').length, 2);
    return trace;
  }
  const ref = flight(120);
  for (const hz of [30, 60]) assert.deepEqual(flight(hz), ref);
});

function laundry() {
  const run = new Run(rooms[4]);
  aim(run, V(-2.8, 3.93, -8));
  assert.ok(run.place(1));
  aim(run, V(-0.8, 0, 3.25));
  assert.ok(run.place(0));
  run.turn(-run.yaw, -run.pitch);
  return run;
}

test('Wäschefall · four approaches, hands off after the passage, then ride and jump to the exit', () => {
  for (const [forward, warp, rise, landing, z] of [
    [0.5, 158, 0.202, 218, -6.429],
    [0.73, 119, 0.436, 203, -5.809],
    [0.8, 112, 0.525, 203, -5.628],
    [1, 97, 0.825, 207, -5.137],
  ]) {
    const run = laundry(), ted = run.player;
    let ticks = 0;
    while (!ted.warps && ticks < 480) {
      run.tick(STEP, { forward });
      ticks++;
    }
    assert.equal(ticks, warp);
    close(ted.v.y, 4.5 * forward);
    const exitHeight = ted.p.y;
    let peak = exitHeight;
    while (!ted.grounded && ticks < 480) {
      run.tick(STEP);
      peak = Math.max(peak, ted.p.y);
      ticks++;
    }
    close(peak - exitHeight, rise);
    assert.equal(ticks, landing);
    close(ted.p.x, -2.8);
    close(ted.p.y, 2.755);
    close(ted.p.z, z);
    replay(run.level, false, run.level.walkthrough.slice(3), false, run);
    assert.ok(run.won && !run.failures && run.stats.deckLandings);
  }
});

test('Wäschefall · jump grace at the lip and the brief steering lock on the other side', () => {
  const short = laundry();
  for (let n = 0; n < 180 && short.player.grounded; n++) short.tick(STEP, { forward: 0.8 });
  advance(short, 4);
  assert.ok(!short.player.grounded && short.player.v.y < 0);
  short.action('jump');
  short.tick(STEP);
  assert.ok(!short.player.warps && short.player.v.y > 4);

  const through = laundry();
  for (let n = 0; n < 180 && !through.player.warps; n++) through.tick(STEP, { forward: 0.8 });
  assert.equal(through.player.warps, 1);
  advance(through, 21, { side: 1 });
  close(through.player.v.x, 0);
  through.tick(STEP, { side: 1 });
  close(Math.abs(through.player.v.x), 9 * STEP);
});

test('Erste Klasse · reverse and sneak inputs cannot redirect a jet launch', () => {
  const run = new Run(rooms[18]), ted = run.player;
  for (let n = 0; n < 180 && !ted.launched; n++) run.tick(STEP, { forward: 1 });
  assert.ok(ted.launched && -ted.v.z > 4.5);
  const launch = ted.v.clone();
  advance(run, 65, { forward: -1, side: 1, sneak: true });
  close(ted.v.x, launch.x);
  close(ted.v.z, launch.z);
  advance(run, Math.round(2.1 / STEP) - 65); // same landing window as the campaign route
  assert.ok(ted.grounded && !ted.launched);
  replay(run.level, false, run.level.walkthrough.slice(1), false, run);
  assert.ok(run.won && !run.failures);
});

function firstTin(flipped) {
  const run = new Run(flipped ? mirror(rooms[5]) : rooms[5]);
  aim(run, run.cans[0].p);
  advance(run, 75, { forward: 1 });
  run.action('use');
  assert.equal(run.held, run.cans[0]);
  run.turn(-run.yaw, -run.pitch);
  return run;
}

for (const flipped of [false, true]) {
  const sign = flipped ? -1 : 1;
  const title = 'Zwei Portionen' + (flipped ? ' · mirrored' : '');
  for (const action of ['use', 'push']) {
    test(title + ' · full tin clears the partition at eight angles before and after ' + action, () => {
      for (const degrees of [0, 30, 45, 60, 70, 75, 80, 90]) {
        const run = firstTin(flipped), tin = run.held;
        for (let i = 0; i < 120; i++)
          run.tick(STEP, { side: sign * run.player.p.x < -0.22 ? sign : 0 });
        advance(run, 170, { forward: 1 });
        close(run.player.p.z, 0.62);
        run.turn(sign * degrees * Math.PI / 180, 0);
        run.tick(STEP);
        const clearance = () => tin.p.z - 0.39 - tin.ext.z;
        assert.ok(clearance() >= -0.001, degrees + '° held ' + clearance());
        const start = tin.p.clone();
        run.action(action);
        assert.equal(run.held, null);
        close(tin.p.distanceTo(start), 0);
        for (let n = 1; n <= 120; n++) {
          run.tick(STEP);
          assert.ok(clearance() >= -0.001, degrees + '° after ' + n + ' ticks: ' + clearance());
        }
        assert.ok(tin.grounded && !run.failures);
        assert.equal(run.stats[action === 'push' ? 'pushes' : 'drops'], 1);
      }
    });
  }

  test(title + ' · the inside corner between the partition and the grate clears both sides', () => {
    const run = firstTin(flipped), tin = run.held;
    advance(run, 14, { side: -sign });
    advance(run, 170, { forward: 1 });
    advance(run, 90, { side: sign });
    close(run.player.p.x, -sign * 1.53);
    close(run.player.p.z, 0.3);
    run.turn(-sign * Math.PI / 2, 0);
    run.tick(STEP);
    const clear = () => {
      assert.ok(-sign * tin.p.x - 1.3 - tin.ext.x >= -0.001);
      assert.ok(tin.p.z - 0.07 - tin.ext.z >= -0.001);
    };
    clear();
    run.action('use');
    advance(run, 120);
    clear();
    assert.ok(!run.held && tin.grounded);
  });

  test(title + ' · pick up the first delivery again, replace it, deliver the second and leave', () => {
    const level = flipped ? mirror(rooms[5]) : rooms[5];
    const route = level.walkthrough;
    const drop = route.findIndex(([cmd]) => cmd === 'drop');
    const run = replay(level, flipped, route.slice(0, drop + 1));
    const signals = () => Array.from(run.drain().filter((e) => e.name === 'pad'), (e) => e.strength);
    assert.deepEqual(signals(), [1]);
    assert.ok(run.stats.firstDropOnPad && !run.open);
    replay(level, flipped, [['grab', 0], ['wait', 0.4]], false, run);
    assert.equal(run.held, run.cans[0]);
    assert.ok(!run.pads[0] && !run.open);
    assert.deepEqual(signals(), [0.55]);
    replay(level, flipped, route.slice(drop), false, run);
    assert.deepEqual(signals(), [1, 1]);
    assert.equal(run.stats.drops, 3);
    assert.ok(run.pads.every(Boolean) && run.won && !run.failures);
  });
}

// Small fixtures isolate sweeps that would also depend on puzzle state in a campaign room.
function carrying(extra = {}, yaw = 0) {
  const run = new Run({
    spawn: [0, 0, 1, yaw], cans: [[0, 0, 0.76]], exit: [4, 0, -6], panels: [], ...extra,
  });
  run.action('use');
  run.tick(STEP);
  assert.equal(run.held, run.cans[0]);
  return run;
}

test('A fast turn with two clear endpoints retracts around a thin divider before extending again', () => {
  const run = carrying({ boxes: [[0, 1, 0.31, 0.025, 2, 0.08, 'wall']] }, 0.68);
  const tin = run.held, left = tin.p.clone();
  assert.ok(left.x < -0.5);
  run.turn(-1.36, 0);
  const middle = tin.p.clone();
  run.tick(STEP);
  assert.ok(tin.p.x > 0.5);
  assert.ok(run.reach(tin, left, tin.p) < 1);
  assert.equal(run.reach(tin, left, middle), 1);
  assert.equal(run.reach(tin, middle, tin.p), 1);
  assert.ok(middle.z >= 0.35 + tin.ext.z);
});

test('Looking up against the partition keeps the lid below the eye even while sneaking', () => {
  const run = firstTin(false);
  for (let n = 0; n < 120; n++) run.tick(STEP, { side: run.player.p.x < -0.22 ? 1 : 0 });
  advance(run, 170, { forward: 1 });
  for (const sneak of [false, true]) {
    advance(run, 90, { sneak });
    for (let i = 0; i <= 85; i++) {
      run.turn(0, i * Math.PI / 180 - run.pitch);
      run.tick(STEP, { sneak });
      const { eye, held } = run;
      if (Math.hypot(eye.x - held.p.x, eye.z - held.p.z) < held.ext.x)
        assert.ok(Math.abs(eye.y - held.p.y) >= held.ext.y + 0.0029);
    }
  }
});

test('Paw-height ledges, the underside of a shelf and the magnetic pull respect the whole tin', () => {
  for (const [y, pitch] of [[0.1, 0], [0.73, 0.48]]) {
    const run = carrying({ boxes: [[0, y, 0.4, 2, 0.2, 0.08, 'ledge']], pads: [[0, 0, 0.04]], cargoPads: [0] });
    run.turn(0, pitch);
    run.tick(STEP);
    const b = run.held;
    assert.ok(b.p.z >= 0.44 + b.ext.z || b.p.y + b.ext.y <= y - 0.1);
    run.action('use');
    advance(run, 120);
    if (!pitch) {
      assert.ok(b.p.z >= 0.44 + b.ext.z);
      assert.ok(!run.stats.firstDropOnPad && !run.pads[0]);
    }
  }
});

test('Open doors and lifted shutters pass the load. A blocked release is reversible and unscored', () => {
  for (const part of ['door', 'shutter']) {
    // Stand in front of the door's outer edge, outside the win radius.
    const run = carrying(part === 'door' ? { exit: [0.87, 0, 0.48] } : { shutter: [0, 1, 0.48, 3, 2, 0.04] });
    const b = run.held;
    assert.ok(b.p.z < 0.26);
    const key = part === 'door' ? 'open' : 'lifting';
    run[key] = false;
    run.drain();
    const stats = structuredClone(run.stats);
    for (const action of ['use', 'push']) {
      run.action(action);
      assert.equal(run.held, b);
      assert.deepEqual(structuredClone(run.stats), stats);
      const result = run.drain();
      assert.equal(result.length, 1);
      assert.equal(result[0].name, 'bad');
      assert.match(result[0].text, /Platz/);
    }
    run[key] = true;
    run.action('use');
    assert.ok(!run.held && run.stats.drops === 1);
  }
});

test('A carrying rider and the load travel together. An independent deck cannot pass through the tin', () => {
  const rail = { kind: 'platform', at: [0, 0.6, 1], to: [0, 2.5, 1], w: 3, d: 3 };
  const lift = carrying({ machines: [rail], spawn: [0, 0.6, 1], cans: [[0, 0.6, 0.76]] });
  for (let n = 0; n < 240; n++) {
    lift.tick(STEP);
    assert.ok(lift.held.p.y - lift.held.ext.y >= lift.machines[0].p.y);
    assert.ok(!lift.machines[0].blocked);
  }
  assert.ok(lift.player.p.y > 2.8);
  const cross = carrying({ machines: [{ ...rail, w: 0.25, d: 0.25, at: [-1, 0.36, 0.18], to: [1, 0.36, 0.18] }] });
  const deck = cross.machines[0];
  assert.ok(!cross.movePlatform(deck, V(2, 0, 0)));
  cross.turn(Math.PI, 0);
  assert.ok(cross.movePlatform(deck, V(2, 0, 0)));
});

test('A carried tin changes sides on the same step as Ted and a recalled load returns to its origin', () => {
  const run = carrying({ gates: [[0, 1.13, -8, '+z'], [0, 1.13, 8, '-z']] });
  const tin = run.held;
  for (let i = 0; i < 300 && !run.player.warps; i++) {
    run.tick(STEP, { forward: 1 });
    assert.ok(Math.abs(tin.p.z) <= 8 - tin.ext.z + 1e-6);
    assert.ok(tin.p.distanceTo(run.player.p) < 1);
  }
  assert.equal(run.player.warps, 1);
  assert.equal(tin.warps, 1);
  assert.ok(tin.p.z > 7);
  run.action('recall');
  assert.ok(!run.held && tin.p.equals(tin.spawn));
});

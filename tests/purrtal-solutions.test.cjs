// Alternate solutions use the same movement, aiming and actions as ordinary play.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Run, mirror, rooms, replay, move, enter, shot, sandbox } = require('./purrtal-input.cjs');
const { PurrCampaign: campaign, PurrTrials: trials } = sandbox.window;

const shortcuts = {
  4: [shot(0, 0), shot(1, 1), enter(0), ['grab', 0], move(0, -2.81), ['drop', 0], ['exit']],
  20: [shot(0, 2), shot(1, 1), ['grab', 0], enter(0), ['drop', 0], ['exit']],
  22: [shot(0, 0), shot(1, 1), ['grab', 0], enter(0), ['drop', 0], enter(1), ['exit']],
  23: [shot(0, 2), shot(1, 1), enter(0), ['exit']],
};
for (const id of [4, 20, 22, 23]) {
  test('Kammer ' + id + ' · direct delivery or shortcut counts on either layout', () => {
    for (const flipped of [false, true]) {
      const level = flipped ? mirror(rooms[id - 1]) : rooms[id - 1];
      const run = replay(level, flipped, shortcuts[id], true);
      assert.ok(run.won && run.open);
      assert.equal(run.failures, 0);
      assert.equal(run.flights + run.canFlights, 0);
      if (id === 23) assert.ok(run.arrived);
      else {
        assert.ok(run.stats.pickups && run.pads[0] && !run.held);
        assert.equal(run.stats.pushes, 0);
      }
      assert.equal(campaign.finishLine(run), id === 23 ? 'free.route' : id + '.direct');
      assert.equal(campaign.mastery[id - 1][1](run, run.stats), false);
    }
  });
}
test('Kammer 10 · an aimed, direct call wins even next to a linked flap', () => {
  for (const flipped of [false, true]) {
    const level = flipped ? mirror(rooms[9]) : rooms[9];
    for (const [x, z] of [
      [1.94, -6.88],
      [2.49, -6.88],
      [1.94, -5.86],
    ]) {
      const route = [shot(0, 0), shot(1, 1), enter(0), move(x, z), ['look', level.ears[0]]];
      const run = replay(level, flipped, route, true);
      assert.ok(run.paired && !run.open);
      const target = run.callTarget();
      assert.ok(target.listener.aimed && !target.via);
      run.action('meow');
      run.tick(0.1);
      assert.ok(run.open && run.earResponse.correct);
      assert.equal(run.stats.directCalls, 1);
      assert.equal(run.stats.viaMeows, 0);
      replay(level, flipped, [enter(1), ['exit']], true, run);
      assert.ok(run.won);
      assert.equal(campaign.finishLine(run), '10.direct');
      assert.equal(campaign.mastery[9][1](run, run.stats), false);
    }
  }
});
test('The one-call relay and the airborne parcel still earn mastery', () => {
  for (const id of [10, 22]) {
    const run = replay(rooms[id - 1]);
    assert.ok(run.won && campaign.mastery[id - 1][1](run, run.stats));
    assert.equal(campaign.finishLine(run), '');
  }
});

const fixture = { spawn: [0, 0, 1], exit: [4, 0, -6], panels: [] };
test('A nearby microphone needs no pair. Distance and solid obstructions still matter', () => {
  for (const [kind, z, expected] of [
    [null, -1, true],
    ['grate', -1, true],
    ['wall', -1, false],
    ['glass', -1, false],
    [null, -2.5, false],
  ]) {
    const run = new Run({ ...fixture, ears: [[0, 1, z]], boxes: kind ? [[0, 2, 0, 10, 4, 0.14, kind]] : [] });
    assert.ok(!run.paired && !run.open);
    run.action('meow');
    run.tick(0.1);
    assert.equal(run.open, expected, String(kind));
    assert.equal(run.stats.directCalls, Number(expected));
  }
});
test('Aimed microphones win over closer ones, while order and the cooldown still apply', () => {
  const run = new Run({
    ...fixture,
    ears: [
      [0.8, 0.6, 0.9],
      [0, 0.6, -1],
    ],
    sequence: [0, 1],
  });
  run.action('meow');
  run.tick(0.1);
  assert.equal(run.stats.wrongEars, 1);
  assert.equal(run.earResponse.index, 1);
  assert.ok(!run.open && !run.earResponse.correct);
  const look = (i) => replay(run.level, false, [['look', run.ears[i]]], false, run);
  const wait = () => {
    for (let i = 0; i < 4; i++) run.tick(0.21);
  };
  look(0);
  run.action('meow');
  assert.equal(run.heard, 0);
  wait();
  run.action('meow');
  wait();
  assert.equal(run.heard, 1);
  assert.ok(!run.open);
  look(1);
  run.action('meow');
  run.tick(0.1);
  assert.ok(run.open);
});
test('Only a released tin resting on the delivery pad counts. Normal pads still accept Ted', () => {
  const floor = { ...fixture, pads: [[0, 0, 1]] };
  const run = new Run({ ...floor, cargoPads: [0] });
  assert.equal(run.open, false);
  run.echoPad = 0;
  run.check();
  assert.equal(run.open, false);
  const delivery = new Run({ ...floor, cargoPads: [0], cans: [[0, 0, 1]] });
  assert.equal(delivery.open, true);
  const tin = delivery.cans[0];
  delivery.held = tin;
  delivery.check();
  assert.equal(delivery.open, false);
  delivery.held = null;
  tin.mirror = true;
  delivery.check();
  assert.equal(delivery.open, false);
  tin.mirror = false;
  tin.grounded = false;
  delivery.check();
  assert.equal(delivery.open, false);
  assert.ok(new Run(floor).open);
});
test('Travel counters are never prerequisites in campaign or secret rooms', () => {
  for (const level of [...rooms, ...trials.secrets]) {
    for (const key of ['warps', 'flights', 'canFlights', 'canWarps', 'throughSound'])
      assert.ok(!(key in level), level.name + ' ' + key);
    for (const i of level.cargoPads || []) assert.ok(level.pads[i], level.name);
    if (level.exitZone) {
      const r = new Run(level);
      assert.ok(!r.arrived && !r.open);
      const [x0, x1, z0, z1] = level.exitZone;
      const [x, , z] = level.exit;
      assert.ok(x >= x0 && x <= x1 && z >= z0 && z <= z1, level.name);
    }
  }
});

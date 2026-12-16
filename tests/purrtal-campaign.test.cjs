// node --test tests/purrtal-campaign.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const env = vm.createContext({ window: {}, AbortController });
for (const file of [
  'assets/cast/three.min.js',
  'purrtal/model.js',
  'purrtal/levels.js',
  'purrtal/campaign.js',
]) {
  vm.runInContext(fs.readFileSync(require.resolve('../' + file), 'utf8'), env, { filename: file });
}
const {
  PurrGame: { Run, STEP, V, basis, angles },
  PurrCampaign: { restore, workshop, receipts, total, chapters },
  PurrLevels,
} = env.window;
const solveLight = (sim) => {
  for (const i of [0, 1]) {
    const [yaw, pitch] = angles(sim.panels[i].pos.clone().sub(sim.eye).normalize());
    sim.turn(yaw - sim.yaw, pitch - sim.pitch);
    assert.ok(sim.action('gate' + i));
  }
  sim.tick(STEP);
};

test('Campaign extension keeps the last unlocked room, receipts, scores and the active night shuffle', () => {
  assert.equal(total, PurrLevels.length);
  assert.equal(total, chapters.length * 6);
  assert.equal(new Set(receipts).size, total);
  const won = Array.from({ length: 18 }, (_, i) => i + 1);
  const finished = restore({
    current: 18,
    unlocked: 18,
    won,
    paper: [...won, 18],
    best: { 2: 5.5 },
    justFinished: true,
    streak: { seed: 'old', round: 22, stats: { time: 103, places: 51 } },
  });
  assert.equal(finished.unlocked, 19);
  assert.equal(finished.current, 19);
  assert.equal(finished.paper.length, 18);
  assert.equal(finished.best[2], 5.5);
  assert.equal(finished.justFinished, false);
  assert.equal(finished.streak.expansionAt, 36);
  assert.equal(restore({ current: 18, unlocked: 18, won: won.slice(0, 17) }).unlocked, 18);
  assert.equal(restore({ ...finished, current: 7 }).current, 7);
  assert.deepEqual(restore(finished), finished);
  assert.equal(restore().unlocked, 1);
});

test('The equipment room teaches all three actions with no chapter or control unlocks', () => {
  for (const hz of [30, 60, 120]) {
    const sim = new Run(workshop);
    assert.equal(sim.open, true);
    solveLight(sim);
    assert.ok(sim.lit[0]);
    assert.equal(sim.rays[0].length, 2);
    sim.turn(-sim.yaw, -sim.pitch);
    for (let i = 0; i < hz && sim.flights === 0; i++) sim.tick(1 / hz, { forward: 1 });
    assert.ok(sim.player.launched);
    for (let i = 0; i < 2 * hz; i++) sim.tick(1 / hz);
    assert.equal(sim.echoHere(), 0);
    assert.equal(sim.flights, 1);
    sim.action('meow');
    for (let i = 0; i < hz; i++) sim.tick(1 / hz, { forward: -1 });
    assert.ok(!sim.standingOn(0));
    assert.equal(sim.echoPad, 0);
    assert.ok(sim.pads[0]);
    assert.equal(sim.drain().filter((e) => e.name === 'jet').length, 1);
  }
});

test('Only one echo can exist, moving it releases a previous unoccupied scale', () => {
  const sim = new Run({
    ...workshop,
    pads: [
      [0, 0, 6.4],
      [0, 0, 3.4],
    ],
    jets: [],
    echoPads: [0, 1],
  });
  sim.tick(STEP);
  sim.action('meow');
  sim.tick(0.25);
  for (let i = 0; i < 80; i++) sim.tick(STEP, { forward: 1 });
  sim.tick(0.2);
  assert.equal(sim.echoHere(), 1);
  assert.ok(sim.pads.every(Boolean));
  sim.action('meow');
  sim.tick(STEP);
  assert.equal(sim.echoPad, 1);
  assert.equal(sim.pads[0], false);
  assert.ok(sim.pads[1]);
  assert.equal(sim.drain().filter((e) => e.name === 'echo').length, 2);
});

test('A jet cannot fire before it has power. An activated optical latch survives moving a gate.', () => {
  const sim = new Run({ ...workshop, spawn: [0, 0, 3.4, 0], jetLocks: [0] });
  sim.tick(0.25);
  assert.equal(sim.flights, 0);
  assert.equal(sim.jetActive(0), false);
  solveLight(sim);
  assert.ok(sim.jetActive(0));
  sim.tick(STEP);
  assert.equal(sim.flights, 1);
  const tx = basis([6, 1.13, 3, '-x']);
  assert.equal(sim.place(1, tx), true);
  sim.tick(0.25);
  assert.ok(sim.lit[0]);
  assert.equal(sim.drain().filter((e) => e.name === 'light').length, 1);
});

test('Light traces stop at glass, pass through grates and terminate inside a closed loop', () => {
  for (const kind of ['glass', 'grate']) {
    const sim = new Run({
      ...workshop,
      boxes: [[0, 2, 1, 12, 4, 0.12, kind]],
      gates: [
        [-1.55, 1.13, -8, '+z'],
        [-6, 1.13, -3.1, '+x'],
      ],
    });
    assert.equal(sim.lit[0], kind === 'grate');
    assert.equal(sim.rays[0].length, kind === 'grate' ? 2 : 1);
  }
  const loop = new Run({
    ...workshop,
    gates: [
      [-1.55, 1.13, -8, '+z'],
      [-1.55, 1.13, 8, '-z'],
    ],
  });
  assert.equal(loop.rays[0].length, 4);
  assert.ok(
    loop.rays[0].every(([a, b]) => a.distanceTo(b) > 15 && b.distanceTo(V(-1.55, 1.13, -8)) < 0.00001),
  );
  assert.equal(loop.lit[0], false);
});

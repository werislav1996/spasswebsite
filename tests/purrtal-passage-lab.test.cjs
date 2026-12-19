const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Run, V, STEP, angles, rooms, sandbox } = require('./purrtal-input.cjs');
const { PurrLab, PurrCampaign, PurrTrials } = sandbox.window;

function place(run, i, point) {
  const [yaw, pitch] = angles(point.clone().sub(run.eye).normalize());
  run.turn(yaw - run.yaw, pitch - run.pitch);
  assert.ok(run.place(i));
}

// Start standing in the ring. Only the first touchdown after the turn counts.
function loop(run, floor) {
  run.turn(-run.yaw, -run.pitch);
  for (let i = 0; i < 132; i++) run.tick(STEP, { forward: 1 });
  for (let i = 0; i < 40; i++) run.tick(STEP);
  assert.ok(!run.landingSuccess && run.open);
  place(run, floor, V(0, 0, 0));
  place(run, 1 - floor, V(0, 7, 0));
}

function fly({ floor = 0, after = 2, height = 4, x = 0, turn = 0 } = {}) {
  const run = new Run(PurrLab), ted = run.player;
  loop(run, floor);
  let changed = false;
  for (let i = 0; i < 480; i++) {
    if (!changed && ted.warps === after && ted.p.y < height) {
      place(run, 1 - floor, V(x, 3.4, -8));
      run.turn(turn, -run.pitch);
      changed = true;
    }
    run.tick(STEP);
    if (changed && ted.grounded) return run;
    assert.equal(run.landingSuccess, false);
  }
  assert.fail('No landing');
}

test('Dritter Durchgang · exact lab flight with either colour, different aim and switch times', () => {
  for (const config of [{}, { floor: 1, height: 5.6, turn: 1.7 }, { height: 1.3, turn: -2 }]) {
    const run = fly(config);
    assert.ok(run.open && !run.won && run.landingSuccess);
    assert.equal(run.failures, 0);
    assert.equal(run.placing, 3);
    assert.equal(run.player.warps, 3);
    assert.equal(run.stats.airWarps, 3);
    assert.equal(run.player.airChain, 0);
    assert.equal(run.landingPasses, 0);
    assert.ok(run.player.p.distanceTo(V(0, 0.395, 5.1265)) < 0.001);
    const events = run.drain();
    const passages = events.filter((e) => e.name === 'warp');
    for (const [i, v] of [V(0, -3.1, 0), V(0, -13.3, 0), V(0, 0, 18.6)].entries())
      assert.ok(passages[i].relativeVelocity.distanceTo(v) < 0.001);
    assert.equal(events.filter((e) => e.name === 'chime' && e.text.includes('Dritter Durchgang')).length, 1);
    run.action('jump');
    for (let n = 0; n < 180; n++) run.tick(STEP);
    assert.ok(run.landingSuccess && !run.won);
    assert.ok(!run.drain().some((e) => e.name === 'chime'));
  }
});

test('Only the third passage can qualify and the ring checks the landing, not the walk afterwards', () => {
  assert.ok(fly({ x: 1.24 }).landingSuccess);
  const miss = fly({ x: 1.26 });
  assert.ok(!miss.landingSuccess && !miss.landingPasses);
  miss.turn(-miss.yaw, -miss.pitch);
  for (let n = 0; n < 35; n++) miss.tick(STEP, { side: -1 });
  assert.ok(Math.hypot(miss.player.p.x, miss.player.p.z - 5.1) < 1.25);
  assert.ok(!miss.landingSuccess && miss.open);
  for (const after of [1, 3]) {
    const run = fly({ after });
    assert.equal(run.player.warps, after + 1);
    assert.ok(!run.landingSuccess && !run.landingPasses);
  }
});

test('Loss and a fresh lab clear the chain. No lab state is written to the campaign or a shift', () => {
  const progress = PurrCampaign.restore({
    current: 7, unlocked: 7, best: { 6: 23 }, won: [6], night: 12, daily: { time: 127, places: 8 },
  });
  const saved = JSON.stringify(progress);
  const start = () => PurrTrials.create(PurrLab, 'lab', 'normal', null, progress);
  const run = start();
  loop(run, 0);
  for (let n = 0; n < 180 && run.player.warps < 2; n++) run.tick(STEP);
  assert.equal(run.landingPasses, 2);
  const fresh = start();
  assert.equal(fresh.landingPasses, 0);
  assert.ok(!fresh.landingSuccess && fresh.open);
  run.player.p.y = -0.25; // isolate the out-of-bounds recovery in this pit-free room
  run.tick(STEP);
  assert.equal(run.failures, 1);
  assert.ok(!run.landingPasses && !run.landingSuccess && !run.player.airChain);
  assert.equal(JSON.stringify(progress), saved);
  for (const level of [...rooms, PurrCampaign.workshop, ...PurrTrials.secrets])
    assert.ok(!new Run(level).landingZone);
});

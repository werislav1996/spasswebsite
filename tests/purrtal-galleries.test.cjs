// Real inputs, including the recovery paths, with the regular fixed-step simulation.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { rooms, replay, sandbox, mirror, shot, move, enter, STEP } = require('./purrtal-input.cjs');
const { PurrTrials: T, PurrCampaign: C } = sandbox.window;
function both(id, name, check) {
  test(String(id).padStart(2, '0') + ' · ' + name, () => {
    for (const f of [false, true]) {
      const l = f ? mirror(rooms[id - 1]) : rooms[id - 1];
      const play = (route, sim) => replay(l, f, route, true, sim);
      check(l, play, f);
    }
  });
}
both(1, 'recover from the gap without replacing the first gate', (l, play) => {
  const r = play([
    shot(0, 0),
    move(0, 2.5),
    move(-2.63, 2.5),
    ['jump', -5.1, 2.5],
    ['jump', -4.71, 4.56],
    move(0, 3.56),
    ['jump', 0, 0],
    enter(0),
    ['exit'],
  ]);
  assert.ok(r.won && !r.failures && r.placing === 1);
});
both(2, 'climb out of the shaft and ride a ceramic gate', (l, play) => {
  const r = play([
    ...l.walkthrough.slice(0, 3),
    move(-1.24, -3.28),
    move(-4, -3.17),
    ['jump', -5.34, -3.17],
    ['jump', -5.18, -5.6],
    move(-1.13, -4.53),
    ...l.walkthrough.slice(4),
  ]);
  assert.ok(r.won && !r.failures && r.stats.deckLandings === 1);
});
test('02 · the carriage catches Ted throughout the cycle in all three difficulties', () => {
  const l = rooms[1];
  for (const difficulty of Object.keys(C.difficulties)) {
    for (let phase = 0; phase < 16; phase++) {
      const r = T.create(l, 'story', difficulty, null, C.restore(), true);
      const route = l.walkthrough.slice(0, -1);
      route.splice(4, 0, ['wait', phase * 0.5]);
      replay(l, false, route, true, r);
      assert.equal(r.stats.deckLandings, 1);
      assert.equal(r.player.warps, 2);
      assert.ok(r.arrived && !r.failures);
    }
  }
});
both(2, 'the call button releases a brake and brings the portal back on the rail', (l, play) => {
  const r = play([...l.walkthrough.slice(0, 3), shot(0, 6)]);
  const m = r.machines[0],
    gate = r.gates[0];
  r.interactMachine(m, 'use');
  assert.ok(m.brake && m.phase > 0);
  r.recallCarriages();
  play([['dock', 0, 0]], r);
  assert.ok(!m.brake && !m.returning && m.pause > 1);
  assert.equal(r.gates[0], gate);
  assert.ok(gate.pos.distanceTo(m.from) < 0.01);
});
both(3, 'a passing cat raises the deck and releasing the scale lowers it', (l, play) => {
  const r = play([move(1.52, 1.65), ['wait', 1.6]]);
  const m = r.machines[0];
  assert.ok(r.open && m.phase === 1 && !m.active);
  play([move(1.52, 4.2), ['wait', 1.6]], r);
  assert.ok(!r.open && m.phase === 0 && !m.active);
});
both(4, 'a ghost flight uses the real aperture and never becomes cargo', (l, play) => {
  const r = play([...l.walkthrough.slice(0, 2), ['wait', 1]]);
  const can = r.practiceTin.demo.cans[0];
  assert.equal(can.warps, 1);
  assert.ok(can.p.y > 2.1);
  play([['wait', 2]], r);
  assert.ok(!r.practiceTin && can.grounded);
  assert.equal(r.cans.length, 1);
  assert.ok(!r.canWarps && !r.pads[0] && !r.stats.pickups && !r.failures);
  play([shot(0, 3)], r);
  assert.ok(!r.practiceTin);
});
both(5, 'drop from the ceiling directly onto the basket', (l, play) => {
  const r = play([
    shot(1, 2, 3.26),
    shot(0, 0),
    ['through', 0, 'brake'],
    ['dock', 0, 1],
    ['jump', 4.4, -5.82],
    ['exit'],
  ]);
  assert.ok(r.won && r.stats.deckLandings === 1 && !r.failures);
});
both(6, 'start on the high island, then deliver the lower can', (l, play) => {
  const r = play([
    shot(0, 0),
    move(3.1, 0.73),
    ['jump', 5.5, 0.73],
    ['jump', 4.9, 3],
    shot(1, 2),
    ['grab', 1],
    move(2.6, 2.06),
    enter(0),
    ['drop', 1],
    enter(1),
  ]);
  assert.ok(!r.pads[0] && r.pads[1] && r.machines[0].phase === 1);
  play([move(-1.65, 4.54), shot(1, 1), ['grab', 0], enter(0), ['drop', 0], enter(1), ['exit']], r);
  assert.ok(r.won && !r.failures && !r.stats.recalls);
});
both(6, 'return one held can without undoing the first delivery', (l, play) => {
  const r = play(l.walkthrough.slice(0, 13));
  assert.equal(r.held, r.cans[1]);
  const delivered = r.cans[0].p.clone();
  r.recall(1);
  play([['wait', 1]], r);
  assert.equal(r.held, null);
  assert.equal(r.cans[0].p.distanceTo(delivered), 0);
  assert.ok(r.pads[0] && r.machines[0].phase === 1 && !r.pads[1]);
  play(l.walkthrough.slice(12), r);
  assert.ok(r.won && r.stats.recalls === 1);
});
both(7, 'rescue a short drop and deliver it by paw', (l, play) => {
  const r = play([
    shot(0, 4, 0, -1),
    shot(1, 5, 0, -1),
    ...l.walkthrough.slice(2, 4),
    ['miss', 1.2],
    move(1.5, 3.43),
    enter(0),
    ['grab', 0],
    move(2, -0.64),
    move(-2.57, -0.65),
    ['drop', 0],
    move(-2.5, -0.67),
    move(1.87, -0.68),
    enter(1),
    ...l.walkthrough.slice(2, 4),
    ...l.walkthrough.slice(5),
  ]);
  assert.ok(r.won && r.stats.pickups === 1 && r.canWarps === 0 && r.stats.launches === 1);
});
both(9, 'cut a fling short, recover on the narrow shelf and jump back up', (l, play) => {
  const r = play(l.walkthrough.slice(0, 2));
  const { angles, H } = sandbox.window.PurrGame;
  const [yaw] = angles(r.gates[0].pos.clone().sub(r.eye).normalize());
  r.turn(yaw - r.yaw, -r.pitch);
  for (let i = 0; i < 300 && !r.player.warps; i++) r.tick(STEP, { forward: 1 });
  for (let i = 0; i < 240; i++) r.tick(STEP, { forward: i < 72 ? -1 : 0 });
  assert.ok(r.player.grounded && Math.abs(r.player.p.y - H - 1.39) < 1e-5);
  play([['jump', -3.12, -5.1], ...l.walkthrough.slice(3)], r);
  assert.ok(r.won && !r.failures);
});
both(11, 'an incorrect call lowers the bridge without deleting the gates', (l, play) => {
  const r = play(l.walkthrough.slice(0, 3));
  assert.equal(r.machines[1].phase, 1);
  play(
    [
      ['wrongEar', 0],
      ['wait', 1],
    ],
    r,
  );
  assert.ok(r.paired && !r.open && r.heard === 0 && r.machines[1].phase === 0);
});
both(12, 'pre-aim both gates and order directly from the booth', (l, play) => {
  const r = play([
    shot(0, 2),
    shot(1, 1),
    move(-2, 1.11),
    ['jump', -2, -2.68],
    move(-3.6, -6.58),
    ['look', l.ears[0]],
    ['call'],
    ['wait', 6],
    move(-2, -1.25),
    ['jump', -2, 1.8],
    ['exit'],
  ]);
  assert.ok(r.won && r.stats.directCalls === 1 && !r.stats.viaMeows && r.placing === 2);
});
both(25, 'the raised first bridge survives a missed shot on the second circuit', (l, play) => {
  const r = play([...l.walkthrough.slice(0, 7), shot(0, 4, 0.69), shot(1, 5), ['wait', 1]]);
  assert.ok(r.lit[0] && !r.lit[1] && !r.open);
  assert.ok(r.machines[1].phase === 1 && r.machines[2].phase === 0);
  play([shot(0, 4), ...l.walkthrough.slice(9)], r);
  assert.ok(r.won && r.machines[2].phase === 1 && r.stats.deckLandings >= 2);
});
both(25, 'both lights can be stored in reverse order', (l, play) => {
  const r = play([
    shot(0, 4),
    shot(1, 5),
    ['light', 1],
    shot(1, 1),
    shot(0, 0),
    ['light', 0],
    ...l.walkthrough.slice(2, 7),
    ...l.walkthrough.slice(10),
  ]);
  assert.ok(r.won && r.stats.firstLight === 1 && r.lit.every(Boolean));
});
test('Rebuilt rooms keep the old medals and records without racing the old layout', () => {
  const old = {
    won: [1, 19],
    unlocked: 20,
    current: 11,
    stars: { 1: 7, 19: 3 },
    records: { '3/story/normal/1/': { time: 5.3, completions: 1 }, '3/story/normal/19/': { time: 12 } },
  };
  const progress = C.restore(old);
  assert.equal(progress.current, 11);
  assert.equal(progress.stars[1], 7);
  assert.equal(C.archivedRecord(progress, 1, 'normal').time, 5.3);
  assert.equal(progress.records[C.recordKey(1)], undefined);
  assert.equal(progress.records[C.recordKey(19)].time, 12);
  assert.equal(C.recordKey(1, 'secret'), '3/secret/normal/1/');
  assert.deepEqual(C.restore(progress), progress);
});
test('A reset on the far side of a pit restores the look direction at the safe point', () => {
  const l = { id: 0, spawn: [0, 0, 3, 0], exit: [5, 0, -7], pit: [[0, 1.2, 3, 0.86]], panels: [] };
  const r = T.create(l, 'story', 'soft', null, C.restore(), true);
  r.turn(-0.47, 0.27);
  r.tick(STEP);
  T.update(r);
  const saved = r.player.spawn.clone();
  r.turn(0.47, -0.27);
  for (let i = 0; i < 120 && !r.failures; i++) r.tick(STEP, { forward: 1 });
  assert.equal(r.failures, 1);
  assert.ok(saved.distanceTo(r.player.p) < 0.01);
  assert.ok(Math.abs(r.yaw + 0.47) < 0.001 && Math.abs(r.pitch - 0.27) < 0.001);
});

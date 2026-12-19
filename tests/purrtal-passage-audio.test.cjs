// Inspect the scheduled envelopes before Web Audio renders them.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Run, V, sandbox } = require('./purrtal-input.cjs');
vm.runInContext(fs.readFileSync(require.resolve('../purrtal/sound.js'), 'utf8'), sandbox);
const {
  PurrSound,
  PurrLab,
  PurrGame: { basis },
} = sandbox.window;

function mixer(levels = {}) {
  const a = new PurrSound();
  a.settings(levels);
  a.ctx = { currentTime: 0 };
  const cues = [];
  a._tone = (group, at, from, to, duration, gain, pan) =>
    cues.push({ kind: 'note', group, at, from, to, end: at + duration, gain, pan });
  a._air = (at, duration, gain, pan, from, to, front, group = 'effects') =>
    cues.push({ kind: 'air', group, at, from, to, end: at + duration, gain, pan });
  function warp(time, velocity, pos = null) {
    a.ctx.currentTime = time;
    cues.length = 0;
    a.fx('warp', 0, 1, false, pos, velocity);
    return cues.slice();
  }
  return { a, warp };
}

test('Passage speed is captured between the moving entrance and exit frames', () => {
  const run = new Run(PurrLab);
  const entry = basis([0, 0, 0, '+y']),
    exit = basis([0, 3.4, -8, '+z']);
  entry.machine = { v: V(1.2, 0, 0) };
  exit.machine = { v: V(0, 1.4, 0) };
  run.gates = [entry, exit];
  run.player.v.set(1.2, -13.3, 0);
  run.transport(run.player, entry);
  const event = run.drain().find((e) => e.name === 'warp');
  assert.ok(run.player.v.distanceTo(V(0, 1.4, 13.3)) < 1e-6);
  run.player.v.set(0, 0, 0);
  assert.ok(event.relativeVelocity.distanceTo(V(0, 0, 13.3)) < 1e-6);
  assert.equal(event.strength, 1);
});

test('Falling glides descend, a horizontal exit rises and both respond to relative speed and position', () => {
  const { a, warp } = mixer();
  const run = new Run(PurrLab);
  a.motion = { run, sandbox: true, speed: 25 };
  const right = run.eye.add(V(1, 0, 0)),
    left = run.eye.add(V(-1, 0, 0));
  const exit = (cues) => cues.find((c) => c.pan > 0 && c.kind === 'air');
  const slow = exit(warp(0, V(0, -3.1, 0), right));
  const dive = exit(warp(1, V(0, -13.3, 0), right));
  const flight = exit(warp(2, V(0, 0, 13.3), right));
  assert.ok(slow.from > slow.to && dive.from > dive.to && flight.from < flight.to);
  assert.ok(dive.gain > slow.gain && dive.from > slow.from && dive.to > slow.to);
  const otherSide = warp(3, V(0, 0, 13.3), left);
  assert.ok(otherSide.some((c) => c.from === flight.from && c.pan < 0));
  assert.ok(otherSide.every((c) => c.group === 'effects'));
});

test('Quick loops do not stack impulses and muting leaves no scheduled exit sound', () => {
  const { warp } = mixer();
  const velocity = V(0, -25, 0);
  let end = -1, count = 0;
  for (let i = 0; i < 120; i++) {
    const cues = warp(i / 120, velocity);
    if (!cues.length) continue;
    count++;
    assert.ok(cues.every((c) => c.at >= end));
    end = Math.max(...cues.map((c) => c.end));
  }
  assert.ok(count >= 2);
  assert.equal(mixer({ effects: 0 }).warp(2, velocity).length, 0);
});

// node --test tests/purrtal-sound.test.cjs
// The mock records Web Audio routing and gain targets. Real-time playback is a browser check.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const param = (value = 0) => ({
  value,
  writes: 0,
  cancelScheduledValues() {},
  setTargetAtTime(v) {
    this.value = v;
    this.writes++;
  },
  setValueAtTime(v) {
    this.value = v;
  },
  linearRampToValueAtTime(v) {
    this.value = v;
  },
  exponentialRampToValueAtTime(v) {
    this.value = v;
  },
});
class Node {
  constructor() {
    this.out = [];
  }
  connect(node) {
    this.out.push(node);
    return node;
  }
  start() {}
  stop() {
    this.onended?.();
  }
  disconnect() {
    this.out = [];
  }
}
class AudioMock {
  state = 'running';
  currentTime = 0;
  sampleRate = 16000;
  destination = new Node();
  count = 0;
  node(...spec) {
    this.count++;
    const node = new Node();
    for (const p of spec) node[p] = param();
    return node;
  }
  createGain() {
    return this.node('gain');
  }
  createBiquadFilter() {
    return this.node('frequency', 'Q');
  }
  createStereoPanner() {
    return this.node('pan');
  }
  createOscillator() {
    return this.node('frequency');
  }
  createBufferSource() {
    return this.node('playbackRate');
  }
  createBuffer(_, n) {
    return { getChannelData: () => new Float32Array(n) };
  }
  createDelay() {
    return this.node('delayTime');
  }
  createDynamicsCompressor() {
    return this.node('threshold', 'knee', 'ratio', 'attack', 'release');
  }
  async close() {
    this.state = 'closed';
  }
  async suspend() {
    this.state = 'suspended';
  }
  async resume() {
    this.state = 'running';
  }
}
const ctx = vm.createContext({
  window: { AudioContext: AudioMock },
  AbortController,
  performance,
  setTimeout,
  clearTimeout,
});
for (const name of [
  'assets/cast/three.min.js',
  'purrtal/model.js',
  'purrtal/levels.js',
  'purrtal/sound.js',
])
  vm.runInContext(fs.readFileSync(require.resolve('../' + name), 'utf8'), ctx, { filename: name });
const {
  PurrLevels: levels,
  PurrLab: lab,
  PurrGame: { Run, basis },
  PurrSound,
} = ctx.window;
function start(t, id = 0) {
  const a = new PurrSound();
  t.after(() => a.dispose());
  a.unlock();
  assert.ok(a.ctx);
  a.room(id);
  return { a, run: new Run(id ? levels[id - 1] : lab) };
}
test('Three rooms use independent reflection envelopes, with a shorter and darker kitchen tail', (t) => {
  const { a } = start(t, 1);
  const response = () => [a.wall.frequency.value, ...a.taps.map((p) => p.value)];
  const ceramic = response();
  a.room(7);
  const industrial = response();
  a.room(13);
  const kitchen = response();
  assert.ok(ceramic[0] > industrial[0] && industrial[0] > kitchen[0]);
  assert.ok(industrial.at(-1) > ceramic.at(-1) && ceramic.at(-1) > kitchen.at(-1));
  for (const x of [ceramic, industrial, kitchen]) assert.ok(x.slice(1).reduce((s, v) => s + v, 0) < 0.5);
});
test('Machine spill follows the near opening and disappears when the pair is broken', (t) => {
  const { a, run } = start(t);
  run.gates = [basis([-1, 1, 4.1, '+z']), basis([4.1, 1.2, 8, '-z'])];
  a.spatial(run, 0.05);
  assert.equal(a.motion.phase, 'paired');
  const near = a.paths[1],
    far = a.paths[2];
  assert.ok(near.pan.value < 0);
  assert.ok(near.gain.value > far.gain.value);
  run.yaw = Math.PI;
  a.spatial(run, 0.05);
  assert.ok(near.pan.value > 0);
  const nodes = a.ctx.count,
    writes = near.gain.writes;
  for (let i = 0; i < 1200; i++) a.spatial(run, 1 / 120);
  assert.equal(a.ctx.count, nodes);
  assert.equal(near.gain.writes, writes);
  run.gates[1] = null;
  a.spatial(run, 0.05);
  assert.equal(near.gain.value, 0);
  assert.equal(far.gain.value, 0);
  assert.equal(a.pair.gain.value, 0);
});
test('Wind-shaped pitch and floor contact stay bounded during a fast flight and reset on pause/transition', (t) => {
  const { a, run } = start(t);
  run.player.grounded = false;
  run.player.v.y = -7;
  a.spatial(run, 0.05);
  const first = a.wind.gain.value,
    freq = a.wind.hz.value;
  run.player.v.y = -43;
  a.spatial(run, 0.05);
  assert.ok(first > 0 && first < a.wind.gain.value && a.wind.gain.value < 0.19);
  assert.ok(a.wind.hz.value > freq);
  const b = run.cans[0];
  b.v.z = 2.5;
  a.spatial(run, 0.05);
  assert.ok(a.roll.gain.value > 0);
  run.held = b;
  a.spatial(run, 0.05);
  assert.equal(a.roll.gain.value, 0);
  run.held = null;
  b.grounded = false;
  a.spatial(run, 0.05);
  assert.equal(a.roll.gain.value, 0);
  a.pause(true);
  run.player.grounded = true;
  a.spatial(run, 0.05);
  assert.ok(a.wind.gain.value > 0);
  a.pause(false);
  a.spatial(run, 0.05);
  assert.equal(a.wind.gain.value, 0);
  a.room(11);
  assert.equal(a.motion, null);
  assert.ok(a.paths.every((p) => !p.gain.value));
});
test('Paw loudness, carried tins, puzzle music and bounce strength follow the simulation', (t) => {
  const { a, run } = start(t, 3);
  const played = [];
  a._clip = (...params) => played.push(params);
  const step = () => {
    played.length = 0;
    a.ctx.currentTime += 0.35;
    a.spatial(run, 0.05);
    a.fx('step');
    return played[0][2];
  };
  const normal = step();
  run.player.sneaking = true;
  assert.ok(step() < normal * 0.55);
  run.player.sneaking = false;
  run.held = run.cans[0];
  step();
  step();
  assert.ok(played.some((p) => p[0] === 'keys'));
  run.pads[0] = true;
  a.spatial(run, 0.05);
  assert.equal(a.motion.phase, 'progress');
  run.pending = 2;
  a.spatial(run, 0.05);
  assert.equal(a.motion.phase, 'timer');
  run.pending = -1;
  run.open = true;
  a.spatial(run, 0.05);
  assert.equal(a.motion.phase, 'solved');
  played.length = 0;
  a.fx('bounce', -0.45, 0.3);
  const soft = played[0][2];
  assert.equal(played[0][3], -0.45);
  a.ctx.currentTime += 0.15;
  played.length = 0;
  a.fx('bounce', 0.5, 1);
  assert.ok(played[0][2] > soft && played.some((p) => p[0] === 'clunk'));
});
test('No Web Audio or stereo panner is required to run a room', (t) => {
  const { a, run } = start(t, 4);
  a.dispose();
  const native = ctx.window.AudioContext;
  try {
    ctx.window.AudioContext = undefined;
    const silent = new PurrSound();
    silent.unlock();
    silent.room(4);
    silent.spatial(run, 0.05);
    silent.fx('bounce');
    silent.dispose();
    ctx.window.AudioContext = class extends AudioMock {
      createStereoPanner = undefined;
    };
    const mono = new PurrSound();
    t.after(() => mono.dispose());
    mono.unlock();
    mono.room(4);
    run.gates = [basis([0, 1, -8, '+z']), basis([0, 1, 8, '-z'])];
    mono.spatial(run, 0.05);
    assert.ok(mono.ctx);
    mono.fx('warp');
  } finally {
    ctx.window.AudioContext = native;
  }
});

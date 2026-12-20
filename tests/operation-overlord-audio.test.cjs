const { test } = require('node:test');
const assert = require('node:assert/strict');

// Exercise the actual two-argument bank, including its 24-source limit.
// The test context records scheduled starts and stops, not speaker output.
global.window = global;
global.THREE = { Vector3: class {} };
global.TED_SOUNDS = { clink: 'AA==', slide: 'AQ==', clunk: 'Ag==' };
require('../last-boarding/feedback.js');
require('../last-boarding/foley.js');

const param = () => ({
  value: 0,
  setTargetAtTime(v) { this.value = v; },
  setValueAtTime() {},
  exponentialRampToValueAtTime() {},
});
const node = () => ({ connect() {} });
class Context {
  state = 'running';
  currentTime = 0;
  sampleRate = 48000;
  destination = node();
  createGain() { return { ...node(), gain: param() }; }
  createBiquadFilter() { return { ...node(), frequency: param() }; }
  createDynamicsCompressor() {
    return { ...node(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() };
  }
  createPanner() { return { ...node(), setPosition() {} }; }
  createStereoPanner() { return { ...node(), pan: param() }; }
  createBuffer(channels, length, sampleRate) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return { channels, length, sampleRate, getChannelData: i => data[i] };
  }
  async decodeAudioData() {
    const b = this.createBuffer(1, 4800, this.sampleRate);
    b.getChannelData(0)[2400] = .25;
    return b;
  }
  createBufferSource() {
    return { ...node(), playbackRate: param(), start(at, offset) { this.offset = offset; started.push(this); }, stop() { this.stopped = true; } };
  }
  createOscillator() { return { ...this.createBufferSource(), frequency: param() }; }
}
const started = [], calls = [];
global.AudioContext = Context;
const bank = global.boardingFoley;
global.boardingFoley = (...args) => {
  const mixer = bank(...args);
  for (const fn of ['play', 'duck']) {
    const original = mixer[fn];
    mixer[fn] = (...params) => {
      calls.push({ mixer, fn, params });
      original(...params);
    };
  }
  return mixer;
};

async function setup() {
  const { sound } = await import('../operation-overlord/audio.js');
  const { media } = await import('../operation-overlord/media.js');
  media.squad = media.voices = async () => new ArrayBuffer(1);
  const s = { p: { x: 0, y: 0, z: 0, yaw: 0 }, vehicles: [], t: 1 };
  const audio = sound({ s, opts: { volume: 65 } });
  audio.start();
  await Promise.resolve();
  audio.update(s);
  started.length = calls.length = 0;
  return { s, audio };
}

test('All 17 firing roles have distinct reports, grenades have no gunshot', async () => {
  const { audio, s } = await setup();
  const { weapons } = await import('../operation-overlord/weapons.js');
  const profiles = new Map();
  for (const { id, kind } of Object.values(weapons)) {
    started.length = calls.length = 0;
    audio.shot(id);
    if (kind === 'grenade') {
      assert.equal(started.length, 0);
      continue;
    }
    assert.equal(calls.length, 1, id);
    const [bankVoice, room] = calls[0].params;
    assert.equal(room, 'apron');
    assert.ok(started.some(n => n.buffer?.channels === 1 && n.buffer.sampleRate === 32000), id);
    profiles.set(id, [bankVoice, calls[0].params[4]]);
    audio.stop();
  }
  assert.equal(profiles.size, 17);
  assert.equal(new Set([...profiles.values()].map(String)).size, 17);
  for (const [a, b] of [['garand', 'p38'], ['thompson', 'schreck'], ['bar', 'flak']])
    assert.notEqual(profiles.get(a)[0], profiles.get(b)[0]);
  s.inside = true;
  audio.shot('garand');
  assert.equal(calls.at(-1).params[1], 'cabin');
  audio.stop();
});

test('Remote volleys leave room for own fire, including panned mounted shots and dialogue', async () => {
  const { audio, s } = await setup();
  const enemy = { x: 18, y: 0, z: -24 };
  for (let i = 0; i < 32; i++) audio.shot('mg42', enemy, true);
  const remote = calls.at(-1);
  assert.deepEqual(remote.params.slice(2, 4), [30, .6]);
  started.length = 0;
  audio.shot('mg42', { x: -1, y: 0, z: 0 }, false, true);
  assert.ok(started.some(n => n.buffer?.channels === 1 && n.buffer.sampleRate === 32000));
  assert.notEqual(calls.at(-1).mixer, remote.mixer);
  assert.deepEqual(calls.at(-1).params.slice(2, 4), [1, -1]);
  s.dialog = { until: 3 };
  audio.update(s);
  audio.update(s);
  s.t = 4;
  audio.update(s);
  const duck = calls.filter(c => c.fn === 'duck');
  assert.deepEqual(duck.map(c => c.params[0]), [true, false]);
  assert.ok(duck.every(c => c.mixer === remote.mixer));
  audio.stop();
});

test('Aborting a reload silences only live contacts, pause also stops the queued ping', async () => {
  const { audio } = await setup();
  audio.contact('slide', .22, 1.15);
  audio.contact('clunk', .15, .95);
  audio.sample('clink');
  const [done, active, other] = started;
  assert.equal(active.offset, .048); // 50 ms MP3 padding minus 2 ms of attack
  assert.equal(other.offset, 0);
  done.onended();
  audio.cancelReload();
  assert.ok(active.stopped && !done.stopped && !other.stopped);
  audio.ping();
  assert.equal(started.filter(n => n.frequency?.value === 1830).length, 1);
  audio.stop();
  assert.ok(started.slice(1).every(n => n.stopped));
});

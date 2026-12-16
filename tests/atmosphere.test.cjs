// Offline Web Audio lifecycle tests. Chrome separately checks the actual decoded signals.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const read = name => readFileSync(join(__dirname, '..', name), 'utf8');
const window = {};
const clips = read('assets/audio/clips.js');
runInNewContext(clips, { window });
runInNewContext(read('assets/audio/scene.js'), { window, atob, setTimeout });

function setup(decode = async () => ({ duration: 1.2 })) {
  const sources = [], pans = [];
  const node = () => ({
    connect(other) { return other; },
    disconnect() {},
    gain: {}, frequency: {}, playbackRate: {}, pan: {}, delayTime: {},
    start(t) { this.startedAt = t; },
    stop() { this.stopped = true; }
  });
  const ctx = {
    currentTime: 1, state: 'running', decodeAudioData: decode,
    createGain: node, createDelay: node, createBiquadFilter: node,
    createBufferSource() { const s = node(); sources.push(s); return s; },
    createStereoPanner() { const s = node(); pans.push(s); return s; }
  };
  return { ctx, audio: new window.TedScene(ctx, node()), sources, pans };
}

test('The shared library is local and referenced before the game scripts', () => {
  for (const game of ['angry-ted.html','untitled-ted-game.html','martin-city.html',
    'stinkefinger-ninja.html','dianas-road-rage/index.html','ted-pinball/index.html']) {
    const html = read(game);
    const prefix = game.includes('/') ? '../' : '';
    const start = html.indexOf('src="' + prefix + 'assets/audio/clips.js"');
    const mixer = html.indexOf('src="' + prefix + 'assets/audio/scene.js"');
    assert.ok(start > 0 && mixer > start, game);
    assert.ok(html.indexOf('<script', mixer) > mixer);
  }
  const bank = window.TED_SOUNDS;
  for (const id of ['station', 'martin', 'lara', 'diana', 'mew', 'slide', 'finish', 'wood', 'bell']) {
    assert.ok(Buffer.from(bank[id], 'base64').length > 500, id);
  }
  for (const bytes of Object.values(bank)) {
    const data = Buffer.from(bytes,'base64');
    assert.equal(data[0], 255);
    assert.equal(data[1] & 224, 224);
  }
});

test('Pause invalidates pending decodes as well as scheduled sources', async () => {
  let resolve;
  const pending = new Promise(r => { resolve = r; });
  const { audio, sources } = setup(() => pending);
  audio.play('mew', .4);
  audio.stop();
  resolve({ duration: 1 });
  await pending;
  await Promise.resolve();
  assert.equal(sources.length, 0);
  audio.play('mew', .4, { wait: .25 });
  await audio.decode('mew');
  assert.equal(sources[0].startedAt, 1.25);
  audio.stop();
  assert.equal(sources[0].stopped, true);
  assert.equal(audio.live.size, 0);
});

test('Voice priority, cooldowns, distance and stereo positioning survive a reset', async () => {
  const { audio, ctx, sources, pans } = setup();
  assert.equal(audio.play('station', .6, { speech: true }), true);
  assert.equal(audio.play('reports', .5, { speech: true }), false);
  assert.equal(audio.play('step0', .4, { x: -1.1 }), false);
  assert.equal(audio.play('step0', 0), false);
  assert.equal(audio.play('step0', .4, { x: -.5 }), true);
  assert.equal(audio.play('step0', .4), false);
  await audio.decode('step0');
  assert.equal(pans.at(-1).pan.value, -.75);
  assert.equal(sources.length, 2);
  ctx.currentTime += .62;
  assert.equal(audio.play('reports', .5, { speech: true }), false);
  audio.stop();
  assert.equal(audio.play('reports', .5, { speech: true }), true);
  ctx.state = 'suspended';
  assert.equal(audio.play('station', .7), false);
});

test('Tedris lights follow the existing song position and respect pause, mute and reduced motion', () => {
  const html = read('tedris.html');
  const env = { state: 'play', reduced: false, music: true, ac: { state: 'running', currentTime: 4 },
    startedAt: 4, offset: 0, speed: 1.25, track: {} };
  runInNewContext(html.slice(html.indexOf('function cabinetPulse()'),html.indexOf('function field(t)')),env);
  assert.equal(env.cabinetPulse(), 1);
  env.ac.currentTime += .5 * 60 / 138 / env.speed;
  assert.ok(Math.abs(env.cabinetPulse() - .125) < 1e-8);
  for (const [key,value] of [['state','pause'],['music',false],['reduced',true],['track',null]]) {
    const old = env[key];
    env[key] = value;
    assert.equal(env.cabinetPulse(), 0);
    env[key] = old;
  }
});

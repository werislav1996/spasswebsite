// node --test tests/runner-road.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const read = (path) => readFileSync(require.resolve('../' + path), 'utf8');

test('Diana can steer and gesture independently, including pointer cancellation and cooldown', () => {
  const game = read('dianas-road-rage/game.js');
  function between(start, stop) {
    const a = game.indexOf(start);
    const b = game.indexOf(stop, a + 1);
    assert.ok(a >= 0 && b > a, start);
    return game.slice(a, b);
  }
  assert.match(read('dianas-road-rage/index.html'), /data-key="BothHands"/);
  assert.match(read('dianas-road-rage/duel.js'), /'BothHands'/);
  const vibration = [],
    feedback = [];
  const env = {
    state: 'play',
    keys: {},
    pad: {},
    raceContacts: new Map(),
    g: { t: 1, tips: {}, friendly: false, rage: 0, hand: 0, cool: 0 },
    save: { gestures: 0, likes: 0, haptics: true },
    matchMedia: () => ({ matches: false }),
    navigator: { vibrate: (ms) => vibration.push(ms) },
    notice() {},
    tone() {},
    reactToHand: (both) => feedback.push(both),
  };
  runInNewContext(
    [
      between('const held =', '\n'),
      between('const handRest =', 'function hit('),
      between('function press(', "addEventListener('keydown'"),
      between('function clearTouchControls(', 'for (const b of document.querySelectorAll'),
    ].join('\n'),
    env,
  );
  function key(code) {
    const active = new Set();
    const button = {
      setPointerCapture() {},
      classList: { add: (name) => active.add(name), remove: (name) => active.delete(name) },
    };
    env.bindRaceButton(button, (down) => env.press(code, down));
    return {
      down: (pointerId) => button.onpointerdown({ pointerId, button: 0, preventDefault() {} }),
      cancel: (pointerId) => button.onpointercancel({ pointerId }),
      up: (pointerId) => button.onpointerup({ pointerId }),
      lost: (pointerId) => button.onlostpointercapture({ pointerId }),
      active,
    };
  }
  const steer = key('ArrowLeft'),
    both = key('BothHands');
  steer.down(1);
  both.down(2);
  assert.equal(env.g.side, 2);
  assert.ok(env.keys.ArrowLeft && env.keys.BothHands);
  both.cancel(2);
  both.lost(2);
  assert.ok(env.keys.ArrowLeft && !env.keys.BothHands);
  both.down(3);
  both.up(3);
  assert.equal(env.save.gestures, 1);
  env.g.cool = env.g.hand = 0;
  env.g.friendly = true;
  both.down(4);
  both.down(5);
  both.up(4);
  assert.ok(env.keys.BothHands);
  both.lost(5);
  steer.up(1);
  assert.deepEqual(feedback, [true, true]);
  assert.deepEqual(vibration, [24, 24]);
  assert.equal(env.save.likes, 1);
  assert.equal(env.save.gestures, 2);
  assert.equal(env.raceContacts.size + steer.active.size + both.active.size, 0);
  assert.ok(!env.keys.ArrowLeft && !env.keys.BothHands);
});

test('run voice bank is local and scene audio respects pause, mute and the separate music bus', () => {
  const played = [],
    notes = [];
  class TedAudio {
    constructor() {
      this.ctx = { currentTime: 1, state: 'running' };
      this.music = this.effects = true;
    }
    _note(...args) {
      notes.push(args);
    }
    _air() {}
    _tone() {}
    play() {}
    setEffects(on) {
      this.effects = on;
    }
    pause(value) {
      this.paused = value;
    }
  }
  class TedScene {
    stop() {
      played.length = 0;
    }
    play(key, gain, options) {
      played.push([key, gain, options]);
    }
  }
  const env = { window: {}, TedAudio, TedScene };
  for (const f of ['assets/audio/clips.js', 'tedple-run/voices.js', 'tedple-run/sound.js'])
    runInNewContext(read(f), env);
  const sound = new env.window.RunSound();
  sound.resetRun();
  for (const scene of ['chase', 'flood', 'parcels', 'escape']) {
    sound.react({ type: 'scene', scene }, {});
    sound.react({ type: 'scene', scene }, {});
  }
  const voices = new Set(played.filter((x) => x[2]?.speech).map((x) => x[0]));
  assert.equal(voices.size, 8);
  for (let room = 0; room < 11; room++)
    sound.follow({ room, time: room * 11, sceneTime: -1, x: 0, obstacles: [] }, 1);
  for (const [key, gain] of played) {
    assert.ok(gain > 0);
    assert.ok(Buffer.from(env.window.TED_SOUNDS[key], 'base64').length > 600, key);
  }
  sound.pause(true);
  sound.react({ type: 'scene', scene: 'chase' }, {});
  assert.equal(played.length, 0);
  sound.pause(false);
  sound.setEffects(false);
  sound.react({ type: 'scene', scene: 'flood' }, {});
  sound.react({ type: 'combo', count: 15 }, {});
  assert.equal(played.length, 0);
  assert.equal(notes.length, 4);
  sound.music = false;
  sound.setEffects(true);
  sound.react({ type: 'combo', count: 15 }, {});
  assert.equal(notes.length, 4);
  assert.equal(played.at(-1)[0], 'runCombo');
});

// Cues are tested in audio time. Browser checks cover real decoding and mixing.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../getting-over-ted/sound.js'), 'utf8');
function setup() {
  const tones = [],
    sounds = [],
    air = [],
    notes = [];
  class Instruments {
    _tone(at, start, end, length, gain, shape, bus) {
      tones.push({ at, start, end, length, gain, shape, bus });
    }
    _air(at, length, gain, hz, bus) {
      air.push({ at, length, gain, hz, bus });
    }
    _note(at, pitch, length, gain) {
      notes.push({ at, pitch, length, gain });
    }
    setMusic(value) {
      this.music = value;
    }
    pause(value) {
      this.paused = value;
    }
  }
  const ctx = { TedAudio: Instruments, window: {}, TED_CLIMB_LINES: [] };
  vm.runInNewContext(source, ctx);
  const sound = new ctx.window.ClimbSound(
    { music: true, effects: true, voices: false, subtitles: false },
    () => {},
  );
  const bus = () => ({
    gain: {
      targets: [],
      cancelScheduledValues() {
        this.targets = [];
      },
      setTargetAtTime(value, t) {
        this.targets.push({ value, t });
      },
    },
  });
  Object.assign(sound, {
    ctx: { currentTime: 0, state: 'running' },
    active: true,
    music: true,
    foley: bus(),
    song: bus(),
    speech: { talkUntil: 0, stop() {} },
    fx: {
      play(name, gain, options) {
        sounds.push({ name, gain, ...options });
      },
      stop() {},
    },
    nextPulse: 0,
    nextMeow: 0,
    nextBreath: 0,
    quietUntil: 0,
  });
  const model = {
    height: 35,
    peak: 35,
    x: 0.25,
    vy: 0,
    vx: 0,
    zone: 4,
    grip: null,
    on: null,
    idle: 0,
    strain: 0,
    sliding: 0,
  };
  return { sound, model, sounds, air, notes, tones };
}

test('Getting Over Ted · heartbeat requires danger and breaths require a sustained hanging grip', () => {
  const { sound, model, air, tones } = setup();
  model.on = {};
  model.grip = { age: 8 };
  model.held = { pendulum: true };
  sound.effort(model, 0);
  assert.equal(tones.length + air.length, 0);
  model.on = null;
  model.grip.age = 0.2;
  sound.effort(model, 0.1);
  assert.equal(air.length, 0);
  assert.equal(tones.length, 4);
  assert.ok(tones.some((t) => t.start > 200));
  assert.ok(tones.every((t) => t.bus === sound.foley));
  sound.effort(model, 0.15);
  assert.equal(tones.length, 4);
  model.grip.age = 3;
  sound.effort(model, 3);
  assert.equal(air.length, 2);
  assert.ok(air[1].at > air[0].at && air[1].hz < air[0].hz);
  model.grip = null;
  sound.effort(model, 6);
  assert.equal(air.length, 2);
});

test('Getting Over Ted · fear, frustration and relief use separate recordings with a shared cooldown', () => {
  const { sound, model, sounds } = setup();
  sound.act({ type: 'slip' }, model);
  sound.act({ type: 'fall', drop: 3, repeat: 1 }, model);
  sound.ctx.currentTime = 3;
  sound.act({ type: 'fall', drop: 3, repeat: 2 }, model);
  sound.ctx.currentTime = 6;
  sound.act({ type: 'saveGrip' }, model);
  const reactions = sounds.filter((x) => x.group === 'reaction');
  assert.deepEqual(
    reactions.map((x) => x.name),
    ['mew', 'mrr', 'trill'],
  );
  assert.ok(reactions[1].rate < reactions[0].rate);
  assert.ok(sounds.some((s) => s.name === 'purrLoud'));
});

test('Getting Over Ted · fragments recede in time, stereo position, pitch, volume and brightness', () => {
  const { sound, model, sounds } = setup();
  sound.act({ type: 'break', kind: 'pot', x: -1.5 }, model);
  assert.equal(sounds.length, 4);
  for (let i = 1; i < sounds.length; i++) {
    const a = sounds[i - 1],
      b = sounds[i];
    assert.ok(b.wait > a.wait && b.x < a.x && b.y > a.y);
    assert.ok(b.rate < a.rate && b.gain < a.gain && b.low < a.low);
    assert.ok(Math.hypot(b.x, b.y) < 1);
  }
  sound.settings.effects = false;
  sound.act({ type: 'break', kind: 'stack', x: 0.5 }, model);
  assert.equal(sounds.length, 4);
});

test('Getting Over Ted · pause and resume preserve the quiet interval after a deep fall', () => {
  const { sound, model, sounds } = setup();
  sound.act({ type: 'fall', drop: 8, repeat: 1 }, model);
  assert.ok(sounds[0].wait > sound.quietUntil);
  sound.ctx.currentTime = 0.4;
  sound.pause(true);
  sound.pause(false);
  for (const bus of [sound.foley, sound.song]) {
    const targets = bus.gain.targets;
    assert.equal(targets[0].value, 0);
    assert.equal(targets[1].t, sound.quietUntil);
  }
  sound.act({ type: 'break', kind: 'stack', x: 1 }, model);
  assert.equal(sounds.length, 1);
});

test('Getting Over Ted · the summit has one finite 9-second coda independent of the effects bus', () => {
  for (const play of [true, false]) {
    const { sound, model, notes, sounds } = setup();
    sound.settings.effects = false;
    sound.music = play;
    sound.act({ type: 'win' }, model);
    for (let frame = 0; frame < 180; frame++) {
      sound.ctx.currentTime = frame * 0.05;
      sound._schedule();
    }
    const played = notes.length;
    assert.equal(sounds.length, 0);
    if (play) {
      assert.ok(played > 20);
      assert.ok(notes.every((n) => n.at + n.length < 9));
      assert.ok(notes.some((n) => n.at > 7.4));
    } else assert.equal(played, 0);
    sound.ctx.currentTime = 16;
    sound._schedule();
    assert.equal(notes.length, played);
  }
});

test('Getting Over Ted · coat rustle follows rapid strokes, with no sound on camera motion or resume', () => {
  const { sound, model, air } = setup();
  Object.assign(model, { px: 1, py: 1.2, y: 0.3 });
  sound.nextBrush = 0;
  sound.movement(model, 0);
  model.x += 0.5;
  model.px += 0.5;
  sound.movement(model, 0.05);
  assert.equal(air.length, 0);
  model.px -= 0.6;
  sound.movement(model, 0.1);
  assert.equal(air.length, 2);
  assert.ok(air.every((a) => a.bus === sound.foley));
  model.px -= 0.6;
  sound.movement(model, 0.14);
  assert.equal(air.length, 2);
  sound.pause(true);
  sound.pause(false);
  model.px += 1;
  sound.movement(model, 0.7);
  assert.equal(air.length, 2);
  sound.settings.effects = false;
  model.on = {};
  model.idle = 14;
  sound.movement(model, 1.2);
  assert.equal(air.length, 2);
});

test('Getting Over Ted · a collar chime follows a genuine swing reversal with a cooldown', () => {
  const { sound, model, tones } = setup();
  Object.assign(model, { px: 1, py: 1, y: 0, pivot: {}, grip: {}, vx: -3 });
  sound.nextBell = 0;
  sound.movement(model, 0);
  model.vx = 0.4;
  sound.movement(model, 0.2);
  assert.equal(tones.length, 0);
  model.vx = 2.1;
  sound.movement(model, 0.5);
  assert.equal(tones.length, 2);
  assert.ok(tones.every((n) => n.bus === sound.foley && n.start > 1500));
  model.vx = -2.4;
  sound.movement(model, 0.9);
  assert.equal(tones.length, 2);
  sound.settings.effects = false;
  model.vx = 2.4;
  sound.movement(model, 2);
  assert.equal(tones.length, 2);
});

test('Getting Over Ted · the four mixer controls route independently and survive silence and pause', () => {
  const { sound } = setup();
  const bus = () => ({
    gain: {
      setTargetAtTime(value) {
        this.value = value;
      },
    },
  });
  Object.assign(sound, { tedBus: bus(), ambientBus: bus(), speechBus: bus() });
  Object.assign(sound.settings, {
    voices: true,
    tedVolume: 0.4,
    musicVolume: 0.25,
    voiceVolume: 0.75,
    ambientVolume: 0.65,
  });
  sound.apply();
  assert.equal(sound.song.gain.targets.at(-1).value, 0.51 * 0.25);
  assert.equal(sound.tedBus.gain.value, 0.4);
  assert.equal(sound.ambientBus.gain.value, 0.65);
  assert.equal(sound.speechBus.gain.value, 0.75);
  sound.quietUntil = 4;
  sound.pause(true);
  sound.pause(false);
  assert.equal(sound.song.gain.targets.at(-1).value, 0.51 * 0.25);
  assert.equal(sound.song.gain.targets.at(-1).t, 4);
  assert.equal(sound.foley.gain.targets.at(-1).value, 1);
});
test('Getting Over Ted · directional ambience turns the ears, muted buses stay silent and the Alps echo', () => {
  const { sound } = setup(),
    events = [],
    sides = [];
  const pool = (bus) => ({
    play(name, v, opts) {
      events.push({ bus, name, v, ...opts });
      return true;
    },
  });
  sound.scenery = pool('ambience');
  sound.petSounds = pool('cat');
  sound.listen = (x) => sides.push(x);
  sound.region = 6;
  sound.sample('softCall', 0.3, { x: 0.3 });
  assert.deepEqual(
    events.map((e) => e.bus),
    ['cat', 'cat'],
  );
  assert.ok(events[1].wait > 0.25 && events[1].x < 0 && events[1].v < events[0].v);
  sound.settings.tedVolume = 0;
  sound.sample('question', 0.3);
  sound.region = 2;
  sound.roomAction(2, 6.55);
  sound.roomAction(2, 6.6);
  sound.roomAction(2, 6.67);
  assert.equal(events.length, 4);
  assert.equal(events[2].bus, 'ambience');
  assert.ok(events[3].wait > 0 && events[3].group !== 'clink');
  assert.ok(sides.length > 0 && sides.every((x) => x < 0));
  sound.settings.ambientVolume = 0;
  sound.sample('bird', 0.4, { x: 0.5, ambient: true });
  assert.equal(events.length, 4);
});
test('Getting Over Ted · tense bars thin out, success adds a high response', () => {
  const play = (tension, resolveUntil) => {
    const { sound, notes } = setup();
    Object.assign(sound, { tension, resolveUntil, region: 1, beat: 0, next: 1 });
    sound.ctx.currentTime = 1;
    sound._schedule();
    return notes;
  };
  const calm = play(0, 0),
    fear = play(1, 0),
    relief = play(0, 3);
  assert.ok(fear.length < calm.length && fear[0].gain < calm[0].gain);
  assert.ok(relief.length > calm.length);
});
test('Getting Over Ted · spoken lines and extra cat recordings ship with the offline game', () => {
  const context = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../getting-over-ted/voices.js'), 'utf8'), context);
  const { TED_SOUNDS: clips, TED_CLIMB_LINES: lines } = context.window;
  for (const key of ['reunion', 'fifth', 'rescue', 'plunge', 'revenge', 'record', 'rested', 'tempted']) {
    assert.ok(
      lines.some(([tag]) => tag === key),
      key,
    );
  }
  for (const name of [...lines.map((_, i) => 'climb' + i), 'softCall', 'purrBreath', 'question'])
    assert.ok(Buffer.from(clips[name], 'base64').length > 1000, name);
});

test('Ice uses one sliding voice, follows pressure and stops in the air or on mute', () => {
  const { sound, model, sounds } = setup();
  const param = () => ({
    setTargetAtTime(v) {
      this.value = v;
    },
  });
  for (const name of ['wind', 'claws', 'runners']) sound[name] = { level: param(), hz: param() };
  Object.assign(model, { on: { smooth: true }, glide: 2, zone: 6, map: { top: 100 }, wind: 0 });
  const { level, hz } = sound.runners;
  sound.textures(model, 0);
  const slow = hz.value;
  model.glide = 8;
  sound.textures(model, 0.2);
  assert.ok(hz.value > slow);
  const fast = level.value;
  model.brake = 0.8;
  sound.textures(model, 0.4);
  assert.ok(level.value > fast && fast > 0);
  model.on = null;
  sound.textures(model, 0.6);
  assert.equal(level.value, 0);
  model.on = { smooth: true };
  sound.settings.effects = false;
  sound.textures(model, 0.8);
  assert.equal(level.value, 0);
  assert.equal(sounds.length, 0);
});

test('The moving tram rings twice and stressed ice warns before breaking', () => {
  const { sound, model, sounds, tones } = setup();
  sound.act({ type: 'travel', motion: 'tram' }, model);
  const bell = sounds.filter((s) => s.name === 'bell');
  assert.equal(bell.length, 2);
  assert.ok(bell[1].x < 0 && bell[0].x > 0);
  sound.act({ type: 'crackle' }, model);
  assert.equal(sounds.at(-1).name, 'crack');
  assert.ok(tones.at(-1).start > tones.at(-1).end);
});

test('Pending narration waits for the landing and leaves the warning crack clear', () => {
  const { sound, model } = setup();
  model.map = { top: 100 };
  sound.settings.effects = false;
  let delivered = 0;
  sound.deliver = () => delivered++;
  model.on = { smooth: true };
  model.glide = 6;
  sound.update(model, 0);
  model.on = null;
  model.glide = 0;
  sound.update(model, 0.1);
  model.on = { stress: 0.8 };
  sound.update(model, 0.2);
  assert.equal(delivered, 0);
  model.on = {};
  sound.update(model, 0.3);
  assert.equal(delivered, 1);
});

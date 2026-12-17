// node --test tests/purrtal-audio3.test.cjs
// Check the game clock, mix decisions and scripts independently of system voices.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ctx = vm.createContext({ window: {}, AbortController, performance, setTimeout, clearTimeout });
for (const path of [
  'assets/cast/three.min.js',
  'purrtal/model.js',
  'purrtal/levels.js',
  'purrtal/voices.js',
  'purrtal/voices2.js',
  'purrtal/voices3.js',
  'purrtal/sound.js',
])
  vm.runInContext(fs.readFileSync(require.resolve('../' + path), 'utf8'), ctx, { filename: path });
const {
  PurrAudioBank: bank,
  PurrSound,
  PurrGame: { Run, V, basis },
  PurrLevels,
} = ctx.window;
function speaker(t, room = 9) {
  const captions = [];
  const a = new PurrSound((speaker, phrase, seconds) => captions.push({ speaker, phrase, seconds }));
  t.after(() => a.dispose());
  let time = 0;
  a._time = () => time;
  a.room(room);
  const step = (dt) => {
    time += dt;
    a._tick();
  };
  return { a, captions, step };
}

test('All 60 new Diana comments and the updated tips have timed, local MP3 parts', () => {
  const keys = [];
  for (let n = 1; n <= 12; n++) keys.push('secret' + n);
  for (let n = 1; n <= 10; n++) keys.push('shift' + n);
  for (let n = 0; n < 5; n++) keys.push('lounge' + n);
  for (const family of ['motor', 'belt', 'fan', 'spin', 'timer', 'timeout', 'deck'])
    for (let n = 0; n < 3; n++) keys.push('react.' + family + n);
  for (const family of ['master', 'gates', 'time', 'shortcut'])
    for (let n = 0; n < 3; n++) keys.push('record.' + family + n);
  assert.equal(keys.length, 60);
  for (let n = 1; n <= 12; n++) keys.push('discover' + n);
  const scripts = new Set();
  for (const key of [
    ...keys,
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 22, 24, 25, 26, 27, 28, 30, 35].map((n) => n + '.hint'),
  ]) {
    const parts = bank.lines[key];
    assert.ok(parts?.length, key);
    const words = parts.map(([, text]) => text).join(' ');
    assert.ok(!scripts.has(words), words);
    scripts.add(words);
    for (const [id, text, length] of parts) {
      assert.ok(text.trim() && length > 0.22 && length < 6, id);
      const mp3 = Buffer.from(bank.samples[id], 'base64');
      assert.equal(mp3.subarray(0, 3).toString(), 'ID3', id);
      assert.ok(Math.abs(mp3.length / 6000 - length) < 0.2, id);
    }
  }
  assert.match(bank.lines['30.hint'].flat().join(' '), /Prisma/);
  assert.ok(bank.lines['1.intro'] && bank.lines['36.solved'] && bank.lines['archive']);
});

test('Secret and night-shift captions survive a slow paint and a missing or muted audio device', (t) => {
  const { a, step, captions } = speaker(t);
  a.settings({ effects: 0, voice: 0, music: 0 });
  assert.ok(a.say('secret11'));
  step(4);
  assert.equal(captions.length, 0);
  step(0.5);
  assert.equal(captions.at(-1).phrase, bank.lines.secret11[0][1]);
  a.room(13);
  assert.ok(a.say('shift9'));
  assert.equal(a.shift, 9);
  step(0.19);
  step(0.55);
  assert.equal(captions.at(-1).phrase, bank.lines.shift9[0][1]);
  a.menu();
  assert.equal(a.shift, 0);
  const keys = new Set();
  for (let j = 0; j < 5; j++) {
    assert.ok(a.say('lounge'));
    keys.add(a.dialog.key);
  }
  assert.equal(keys.size, 5);
  a.say('lounge');
  assert.equal(a.dialog.key, 'lounge0');
});

test('A closing line and a personal record never overlap or cross a room transition', (t) => {
  const { a, step, captions } = speaker(t);
  const length = a.say('solved');
  a.award(3, 'gates');
  assert.equal(a.dialog.key, '9.solved');
  step(length + 0.01);
  assert.equal(a.dialog.key, 'record.gates0');
  step(0.21);
  assert.equal(captions.at(-1).phrase, bank.lines['record.gates0'][0][1]);
  a.room(10);
  a.award(0, 'gates');
  assert.equal(a.dialog, null);
  step(28);
  a.award(0, 'gates');
  assert.equal(a.dialog.key, 'record.gates1');
  a.room(11);
  a.say('solved');
  a.award(3, 'master');
  a.room(12);
  step(14);
  assert.equal(a.dialog, null);
  assert.equal(a.nextRecord, null);
  a.say('hint');
  a.award(1, 'time');
  assert.equal(a.dialog.key, '12.hint');
  assert.equal(a.nextRecord, null);
});

test('Only the earned stars receive short, ascending chimes', (t) => {
  const { a } = speaker(t);
  const notes = [];
  a.ctx = { currentTime: 4 };
  a._bell = (...args) => notes.push(args);
  try {
    a.award(0);
    assert.equal(notes.length, 0);
    a.award(3);
    assert.deepEqual(
      notes.map((n) => n[1]),
      [440, 659.25, 880],
    );
    assert.deepEqual(
      notes.map((n) => Math.round(n[0] * 100)),
      [410, 427, 444],
    );
    assert.ok(notes.every((n) => n[4] === 'effects'));
  } finally {
    a.ctx = null;
  }
});

test('A machine observation yields to hints, never treats a stopped belt as a missed switch, and skips the sandbox', (t) => {
  const { a, step } = speaker(t);
  a.fx('halt', 0, 0.6);
  a.fx('deck', 0, 0.54);
  assert.equal(a.pendingReply, null);
  a.fx('fan', 0, 0.4);
  assert.equal(a.pendingReply, null);
  a.fx('belt', 0, 1);
  assert.equal(a.pendingReply.kind, 'belt');
  a.say('hint');
  assert.equal(a.pendingReply, null);
  step(8);
  a.fx('halt', 0, 0.5);
  step(0.12);
  assert.equal(a.dialog.key, 'react.timeout0');
  a.room(4);
  a.motion = { sandbox: true };
  a.fx('spin');
  assert.equal(a.pendingReply, null);
});

test('Sound takes the shorter flap route and follows both openings when they move', (t) => {
  const { a } = speaker(t);
  const run = new Run(PurrLevels[8]);
  run.player.p.set(0, 0, 0);
  run.yaw = 0;
  run.sight = () => true;
  const pos = V(10, 1, 0);
  const m = { run, clear: [true, true, true] };
  const direct = a._route(m, pos);
  assert.ok(direct.pan > 0.8);
  run.gates = [basis([-1, 1, 0, '+x']), basis([11, 1, 0, '-x'])];
  const left = a._route(m, pos);
  assert.ok(left.pan < -0.5 && left.level > direct.level);
  run.gates[0].pos.x = 1;
  run.gates[0].n.negate();
  const right = a._route(m, pos);
  assert.ok(right.pan > 0.6);
  run.gates[1] = null;
  assert.equal(a._route(m, pos).level, direct.level);
  run.sight = () => false;
  const behind = a._route(m, pos);
  assert.ok(behind.level < direct.level * 0.5 && behind.damping < 0.5);
});

test('Drives follow speed and load, a turning platform warns once, and a seal can be heard only nearby', (t) => {
  const { a } = speaker(t);
  const run = new Run(PurrLevels[8]);
  run.player.p.set(0, 0, 0);
  run.yaw = 0;
  run.sight = () => true;
  const make = (kind) => ({ kind, p: V(2, 1, 0), v: V(1, 0, 0), power: 0.32, progress: 0.5, sign: 1 });
  const belt = make('belt'),
    platform = make('platform'),
    fan = make('fan');
  run.machines = [belt, platform, fan];
  run.cans = [{}];
  const m = { run, clear: [true, true, true] };
  a.drives = new Map();
  a._createDrive = (kind) => {
    const d = { wind: { hz: {}, rate: {} }, gain: {}, pan: {}, hz: {} };
    a.drives.set(kind, d);
    return d;
  };
  a._move = (p, value) => {
    assert.equal(typeof p, 'object');
    p.value = value;
  };
  const cues = [];
  a.fx = (name) => cues.push(name);
  const update = () => a._driveMotion(m, run.eye, 1 / 30, true);
  run.seal = { pos: V(5, 1, 0), found: false };
  update();
  assert.equal(cues.length, 0);
  const before = a.drives.get('belt').hz.value;
  const fanGain = a.drives.get('fan').gain.value;
  run.cans[0].ride = belt;
  fan.power = 1;
  platform.progress = 0.96;
  update();
  update();
  assert.equal(cues.join(' '), 'brake');
  assert.ok(a.drives.get('belt').hz.value < before);
  assert.ok(a.drives.get('fan').gain.value > fanGain);
  run.seal.pos.x = 1.4;
  update();
  assert.equal(cues.at(-1), 'seal');
  run.seal.found = true;
  fan.power = 0;
  belt.v.set(0, 0, 0);
  update();
  assert.equal(cues.length, 2);
  assert.equal(a.drives.get('belt').gain.value, 0);
  assert.equal(a.drives.get('fan').gain.value, 0);
});

test('Diana recognises direct solutions, then yields the channel to the record announcement', (t) => {
  for (const key of [
    '4.direct',
    '10.direct',
    '20.direct',
    '22.direct',
    'free.route',
    'free.delivery',
    '10.hint',
    '20.hint',
    '22.hint',
  ]) {
    const parts = bank.lines[key];
    assert.ok(parts?.length, key);
    for (const [id, text, duration] of parts) {
      const bytes = Buffer.from(bank.samples[id], 'base64');
      assert.ok(text.trim() && duration > 0.22 && duration < 6, id);
      assert.equal(bytes.subarray(0, 3).toString(), 'ID3', id);
      assert.ok(Math.abs(bytes.length / 6000 - duration) < 0.2, id);
    }
  }
  const { a, step, captions } = speaker(t, 10);
  const length = a.say('solved', '10.direct');
  a.award(1, 'gates');
  assert.equal(a.dialog.key, '10.direct');
  step(0.45);
  assert.equal(captions.at(-1).phrase, bank.lines['10.direct'][0][1]);
  step(length - 0.44);
  assert.equal(a.dialog.key, 'record.gates0');
  a.room(4);
  a.say('solved', 'no-such-line');
  assert.equal(a.dialog.key, '4.solved');
});

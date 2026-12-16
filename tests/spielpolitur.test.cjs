// Exercise the games' own embedded scripts without a DOM or an audio device.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

function read(name) {
  return readFileSync(join(__dirname, '..', name + '.html'), 'utf8');
}

function load(name, from, until, globals = {}) {
  const html = read(name);
  const start = html.indexOf(from);
  const end = html.indexOf(until, start);
  assert.ok(start >= 0 && end > start, name + ' script anchors');
  runInNewContext(html.slice(start, end), globals, { filename: name + '.html' });
  return globals;
}

test('Tedris retains the original embedded recording', () => {
  const song = read('tedris').match(/const korobeiniki='([^']+)'/);
  const hash = createHash('sha256').update(Buffer.from(song[1], 'base64')).digest('hex');
  assert.equal(hash, 'f5d905c83419cb9a14314b8c86b772ffb734430f5bb6fc5772789bea56e46060');
});

test('Tedris gives a simultaneous fish bonus and four lines one chord, then a purr', () => {
  const notes = [], calls = [];
  const fx = load('tedris', 'function catchBell', '// SUCHANKER KOROBEINIKI', {
    fx: true, ac: { currentTime: 1 },
    tone: (hz, length, level, shape, delay = 0) => notes.push({ hz, delay }),
    meow: (...args) => calls.push(args)
  });
  function play(type, n) {
    notes.length = 0;
    calls.length = 0;
    fx.sfx(type, n);
    return notes.slice();
  }
  const bells = [play('fish', 1)[0].hz, play('fish', 2)[0].hz, play('fish3', 0)[0].hz];
  assert.ok(bells[0] < bells[1] && bells[1] < bells[2]);
  const single = play('clear', 1);
  const chord = play('clear', 4);
  assert.ok(chord.length > single.length);
  assert.equal(calls.length, 1);
  const both = play('fish3', 4);
  assert.deepEqual(both.slice(0, chord.length), chord);
  assert.ok(both.length > chord.length);
  assert.ok(both[chord.length].delay > chord.at(-1).delay);
  assert.equal(calls.length, 0);
  fx.fx = false;
  assert.deepEqual(play('fish3', 4), []);
});

test('Mac Man warns once per threshold and follows renewed power and pause', () => {
  const notes = [];
  const { chaseScore } = load('mac-man/index', 'const activeTones =', 'function tone(frequency,', {
    MacManEngine: { CONFIG: { powerDuration: 7 } },
    tone: (hz, length, wave, delay) => notes.push({ hz, delay })
  });
  const tick = (powerLeft, mode = 'playing') => chaseScore({ powerLeft, mode });
  tick(7);
  tick(1.99);
  tick(1.98);
  tick(0, 'paused');
  assert.equal(notes.length, 2);
  tick(7);
  tick(1.98);
  tick(.98);
  tick(0);
  tick(0);
  assert.equal(notes.length, 7);
  assert.equal(notes[0].hz, notes[2].hz);
  assert.ok(notes[4].hz < notes[2].hz);
  assert.ok(notes.every(note => note.delay === 0));
});

test('Untitled Ted Game reports only residents actually distracted by a meow', () => {
  const { UT } = load('untitled-ted-game', '/* @UT:ENGINE', '/* @UT:RENDER');
  const game = new UT.Game();
  const { player, npcs } = game.state;
  const meows = () => game.drainEvents().filter(e => e.type === 'meow');
  const resident = npcs[0];
  Object.assign(player, { x: resident.x + 45, y: resident.y });
  game.meow();
  game.meow();
  const events = meows();
  assert.equal(events.length, 1);
  assert.ok(events[0].heard > 0);
  assert.equal(events[0].heard, npcs.filter(n => n.distractedUntil > game.state.time).length);
  Object.assign(player, { x: -1000, y: -1000, meowCooldown: 0 });
  game.meow();
  assert.equal(meows()[0].heard, 0);
});

test('Martin City hands over control immediately and keeps the existing mission transition', () => {
  const { MC } = load('martin-city', '/* @MC:ENGINE', '/* MARTIN CITY · hand-drawn');
  const game = new MC.Game();
  game.start();
  const s = game.state, car = s.cars[0];
  s.time = 1.5;
  Object.assign(s.player, { x: car.x - 62, y: car.y });
  assert.equal(game.enterCar(car), true);
  assert.equal(s.entry.at, s.time);
  assert.equal(s.entry.id, car.id);
  assert.equal(game.currentCar(), car);
  assert.equal(s.mission.phase, 'pickup');
  assert.equal(s.wanted, 1);
  assert.equal(game.exitCar(), true);
  assert.equal(game.currentCar(), null);
  assert.equal(game.drainEvents().filter(e => e.type === 'enter').length, 1);
});

const { SN } = load('stinkefinger-ninja', '/* Stinkefinger Ninja — DOM-free', '/* @SN:RENDER');

test('Ninja plays a single swoosh across frames and lets the next swipe reuse an ID', () => {
  const game = new SN.Game({ seed: 7 });
  const state = game.start();
  const apple = state.objects[0];
  const segment = { strokeId: 4, x1: apple.x - 60, x2: apple.x + 60, y1: apple.y, y2: apple.y };
  const swipe = end => game.update(1 / 60, { segments: [segment], endedStrokes: end ? [4] : [] });
  swipe(false);
  swipe(true);
  assert.equal(game.drainEvents().filter(e => e.type === 'swipe').length, 1);
  assert.equal(state.stats.sliced, 1);
  assert.equal(state.cast.text, 'Los geht’s!');
  swipe(true);
  assert.equal(game.drainEvents().filter(e => e.type === 'swipe').length, 1);
});

test('Ninja closes each combo once, starting at three hits and capping the bonus at five', () => {
  const game = new SN.Game({ seed: 7 });
  game.start();
  for (const n of [2, 3, 4, 5, 7]) {
    for (let i = 0; i < n; i++) game._addCombo('swipe', { x: 180, y: 230 }, 10);
    game._finishCombo('swipe');
    game._finishCombo('swipe');
    const events = game.drainEvents().filter(e => e.type === 'combo');
    assert.equal(events.length, n < 3 ? 0 : 1);
    if (n >= 3) {
      assert.equal(events[0].count, n);
      assert.equal(events[0].multiplier, Math.min(5, n));
    }
  }
});

test('Angry Ted groups collisions by material and clears pending sounds on a win or pause', () => {
  const timers = new Set(), transients = [], notes = [];
  const { AngryTedAudio } = load('angry-ted', '/* SEARCH ANCHOR: ANGRY_TED_AUDIO', '</script>', {
    setTimeout(fn, ms) {
      assert.equal(ms, 80);
      timers.add(fn);
      return fn;
    },
    clearTimeout: fn => timers.delete(fn)
  });
  const audio = new AngryTedAudio();
  audio.ctx = { currentTime: 0 };
  audio.playing = true;
  audio.noise = (length, volume, hz) => transients.push(hz);
  audio.tone = (hz, length, volume) => notes.push({ hz, volume });
  for (const kind of ['box', 'wood', 'glass']) {
    for (const strength of [.3, 1, .6]) audio.event({ type: 'break', kind, strength });
  }
  assert.equal(transients.length, 3);
  assert.equal(timers.size, 3);
  assert.ok([...audio.materials.values()].every(hit => hit.force === 1));
  for (const fn of timers) fn();
  timers.clear();
  assert.equal(audio.materials.size, 0);
  assert.equal(new Set(notes.map(n => n.hz)).size, 7);
  audio.event({ type: 'impact', kind: 'wood' });
  audio.event({ type: 'win' });
  assert.equal(timers.size, 0);
  audio.event({ type: 'break', kind: 'glass' });
  audio.suspend();
  assert.equal(timers.size, 0);
});

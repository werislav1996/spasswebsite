// Offline game-state and audio scheduling checks. The full pages also work from file://.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const read = name => readFileSync(join(__dirname, '..', name), 'utf8');
const platform = read('super-martin.html');
const skate = read('teds-pro-skater.html');
const sandbox = {
  SM: {},
  Audio: class {
    currentTime = 0;
    paused = true;
    addEventListener() {}
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
  }
};

const start = platform.indexOf('(function (root) {', platform.indexOf('/* SUPER MARTIN'));
runInNewContext(platform.slice(start, platform.indexOf(';', platform.indexOf('})(typeof window', start)) + 1), sandbox);
const audio = platform.indexOf('// @SM:AUDIO');
runInNewContext(platform.slice(audio, platform.indexOf('}());', audio)), sandbox);
const parkAudio = skate.indexOf('/* SUCHANKER: SKATER_SOUNDDESIGN');
runInNewContext(skate.slice(parkAudio, skate.indexOf('</script>', parkAudio)), sandbox);

test('Super Martin advances his stride on the ground and recovers on landing', () => {
  const g = new sandbox.SM.Game();
  g.start();
  const p = g.state.player;
  for (let i = 0; i < 6; i++) g.update(1 / 60, { right: true });
  const stride = p.stride;
  assert.ok(stride > 0);
  g.update(1 / 60, { jumpPressed: true, jump: true });
  assert.ok(!p.grounded);
  assert.equal(p.stride, stride);
  for (let i = 0; i < 90 && !p.grounded; i++) g.update(1 / 60, {});
  assert.ok(p.grounded && p.impact > 0);
  assert.equal(p.landedAt, g.state.time);
  const floor = p.y + p.h;
  g.givePower('mushroom');
  assert.equal(p.y + p.h, floor);
  assert.equal(p.powerAt, g.state.time);
  g.givePower('star');
  assert.ok(g.drainEvents().some(e => e.type === 'star'));
  g.pause();
  g.update(1 / 60, { right: true });
  assert.equal(g.state.time, p.landedAt);
});

test('The original music fades for a star, resumes at its position and stops immediately on pause', () => {
  const g = new sandbox.SM.Game(), a = new sandbox.SM.Audio();
  const values = [];
  a.context = { currentTime: 1 };
  a.themeBus = { gain: { setTargetAtTime(v) { values.push(v); } } };
  g.start();
  a.syncTheme(g.state);
  assert.equal(a.theme.src, 'assets/audio/super-martin-miau.mp3');
  assert.equal(a.theme.paused, false);
  a.theme.currentTime = 11.8;
  g.givePower('star');
  a.syncTheme(g.state);
  assert.equal(a.theme.paused, false);
  a.context.currentTime += .3;
  a.syncTheme(g.state);
  assert.equal(a.theme.paused, true);
  g.state.player.star = 0;
  a.syncTheme(g.state);
  assert.equal(a.theme.currentTime, 11.8);
  assert.equal(a.theme.paused, false);
  g.state.boss.active = true;
  a.syncTheme(g.state);
  assert.equal(a.score, 'boss');
  g.pause();
  a.syncTheme(g.state);
  assert.equal(a.theme.paused, true);
  assert.deepEqual(values, [1, 0, 1, 0, 0]);
});

function recorder() {
  const a = new sandbox.SkaterAudio(), sounds = [];
  a.context = { currentTime: 1, state: 'running' };
  a.unlocked = a.playing = true;
  a._phase = 'playing';
  a._tone = opts => sounds.push(['tone', opts]);
  a._noise = opts => sounds.push(['noise', opts]);
  return { a, sounds };
}

test('Skate park themes change on the next beat and use different rhythm and pitch patterns', () => {
  const { a, sounds } = recorder();
  a._step = 3;
  a._next = 1;
  a._nextZone = 'chefetage';
  a._schedule();
  assert.equal(a._zone, 'burgerhof');
  a.context.currentTime = a._next;
  a._schedule();
  assert.equal(a._zone, 'chefetage');
  assert.equal(a._step, 1);
  assert.ok(Math.abs(a._next - a.context.currentTime - 60 / 108 / 4) < 1e-8);
  const phrases = new Set();
  for (const zone of ['burgerhof', 'chefetage', 'ted-airlines']) {
    a._zone = zone;
    sounds.length = 0;
    for (let step = 0; step < 128; step++) a._musicStep(step, step);
    assert.ok(sounds.length > 100);
    assert.ok(sounds.every(([, s]) => s.bus === 'music' && Number.isFinite(s.at)));
    phrases.add(JSON.stringify(sounds.filter(([t]) => t === 'tone').map(([, s]) => [s.at, s.f])));
  }
  assert.equal(phrases.size, 3);
});

test('Crowd reactions cannot overlap repeatedly or continue on a muted or paused run', () => {
  const { a, sounds } = recorder();
  a._crowd(true);
  const first = sounds.length;
  assert.ok(first > 0);
  a._crowd(true);
  assert.equal(sounds.length, first);
  a.context.currentTime += 2;
  a.setPlaying(false);
  a.event({ type: 'bank', points: 5000, multiplier: 3 });
  assert.equal(sounds.length, first);
  a.enabled = false;
  a.playing = true;
  a.event({ type: 'goal' });
  assert.equal(sounds.length, first);
});

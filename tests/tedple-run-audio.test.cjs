'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
require('../assets/ted-audio.js');
require('../assets/audio/clips.js');
require('../assets/audio/scene.js');
require('../tedple-run/voices.js');
require('../tedple-run/sound.js');

// Keep the game's mixer and routing, record the inputs of the Web Audio
// instruments instead of requiring an audio device in the Node suite.
function rehearsal(room = 0, scene) {
  const m = { room, section: { scene }, time: 0, trackTime: 0, x: 0, obstacles: [], turns: [] };
  const a = new RunSound(), calls = [];
  const bus = () => ({ gain: { cancelScheduledValues() {}, setTargetAtTime(v) { this.value = v; } } });
  a.song = bus();
  a.sfx = bus();
  a.ctx = {
    currentTime: 0, state: 'running',
    async suspend() { this.state = 'suspended'; },
    async resume() { this.state = 'running'; },
  };
  a.resetRun();
  a.location = room;
  a.nextRoomSound = Infinity;
  a.scene.play = (name, volume, options = {}) => {
    assert.ok(TED_SOUNDS[name], 'Missing local clip ' + name);
    calls.push({ name, volume, ...options, time: m.trackTime });
  };
  a._tone = (t, pitch, end, duration, volume, shape, output) =>
    calls.push({ name: 'tone', pitch, duration, song: output === a.song });
  a._air = (t, duration, volume, band) => calls.push({ name: 'air', band, duration });
  const frame = (time, contacts = 0) => {
    m.time = m.trackTime = a.ctx.currentTime = time;
    a.follow(m, contacts);
  };
  return { m, a, calls, frame };
}

test('Bodenwechsel, je ein Rutschen und Aufsetzen, keine Schritte in Luft, Gleitphase oder auf der Schiene', () => {
  const rates = new Set(), attacks = new Set();
  for (const room of [0, 5, 1]) {
    const { m, a, calls, frame } = rehearsal(room, room === 1 ? 'flood' : undefined);
    m.slide = 0.65;
    a.react({ type: 'slide' }, m);
    m.tuck = 0.03;
    frame(0.01, 2);
    assert.equal(calls.length, 0);
    m.tuck = 1;
    frame(0.2, 2);
    assert.deepEqual(calls.map(c => c.name), ['slide']);
    rates.add(calls[0].rate);
    a.pause(true);
    frame(0.3, 1);
    assert.equal(a.ctx.state, 'suspended');
    a.pause(false);
    frame(0.4, 2);
    assert.equal(calls.length, 1);
    m.slide = m.tuck = 0;
    a.react({ type: 'rise' }, m);
    const afterRise = calls.length;
    frame(0.42, 1);
    assert.ok(afterRise > 1);
    assert.equal(calls.length, afterRise);
    attacks.add(calls[1].low || calls[1].band);
    m.jump = 0.4;
    frame(0.6, 3);
    m.jump = 0;
    m.rail = 1;
    frame(0.9, 2);
    assert.equal(a.steps, 0);
    m.rail = 0;
    frame(1, 1);
    assert.equal(a.steps, 1);
  }
  assert.equal(rates.size, 3);
  assert.equal(attacks.size, 3);
});

test('Rolltor rasselt vor dem Anschlag, Paketpaar erhält einen Aufprall am Ende der Fallbewegung', () => {
  const { m, a, calls, frame } = rehearsal(4);
  m.obstacles = [
    { z: 22, at: 2, settleAt: 1.56, prop: 'shutter', kind: 'slide', lane: 0 },
    ...[-1, 1].map(lane => ({ z: 45, at: 4, settleAt: 3.32, prop: 'parcel', kind: 'box', lane })),
  ];
  for (let tick = 0; tick < 480; tick++) frame(tick / 120);
  const slats = calls.filter(c => c.group === 'slats');
  assert.ok(slats.length > 4 && slats.every(c => c.time >= 0.38 && c.time < 1.56));
  for (const [name, at] of [['clunk', 1.56], ['crack', 3.32]]) {
    const impacts = calls.filter(c => c.name === name);
    assert.equal(impacts.length, 1);
    assert.ok(Math.abs(impacts[0].time - at) < 0.009);
  }
  assert.equal(calls.find(c => c.name === 'crack').x, 0);
  assert.equal(calls.some(c => c.name === 'air'), false);
  a.react({ type: 'near' }, m);
  assert.equal(calls.filter(c => c.name === 'air').length, 1);
});

test('Stuhl folgt der Position im Panorama, Fenster erklingt nur einmal während des Sprungs', () => {
  const { m, calls, frame } = rehearsal(5, 'escape');
  const gate = { z: 33, at: 3, x: 2.55, lane: 1, kind: 'cart', prop: 'chair' };
  m.obstacles = [gate];
  m.section.portal = 8;
  m.throughWindow = true;
  frame(0.3);
  assert.equal(calls.length, 0);
  m.jump = 0.6;
  frame(0.32);
  frame(0.45);
  assert.equal(calls.filter(c => c.name === 'clink').length, 1);
  m.throughWindow = false;
  m.jump = 0;
  frame(1.1);
  gate.x = 1.6;
  frame(1.5);
  gate.x = 0.825;
  frame(2);
  const rolls = calls.filter(c => c.group === 'wheels').map(c => c.x);
  assert.ok(rolls[0] > rolls[1] && rolls[1] > rolls[2]);
});

test('Hinweis dämpft Musik und Sauger, Stummmodus und Pause haben Vorrang', () => {
  const { a, m, calls, frame } = rehearsal(1, 'flood');
  m.obstacles = [{ z: 17, at: 2, lane: 1, x: 2.5, prop: 'robot', kind: 'cart' }];
  frame(0.3);
  assert.ok(calls.some(c => c.name === 'switch'));
  assert.ok(a.song.gain.value < 0.51);
  a.chase(true, 1);
  assert.ok(a.pressure < 1);
  a.setMusic(false);
  assert.equal(a.song.gain.value, 0);
  assert.ok(a.sfx.gain.value > 0);
  a.setEffects(false);
  calls.length = 0;
  frame(0.7, 3);
  a.react({ type: 'combo', count: 15 }, m);
  a.react({ type: 'slide' }, m);
  assert.deepEqual(calls, []);
  a.setMusic(true);
  a.react({ type: 'combo', count: 15 }, m);
  assert.equal(calls.length, 4);
  assert.ok(calls.every(c => c.song));
  a.setEffects(true);
  a.pause(true);
  assert.equal(a.sfx.gain.value + a.song.gain.value, 0);
  a.react({ type: 'combo', count: 15 }, m);
  assert.equal(calls.length, 4);
  a.pause(false);
  a.resetRun();
  assert.equal(a.song.gain.value, 0.51);
});

test('Seed 42 koppelt die Reibung an die Pose und den Luftzug an die bestandene Reihe', () => {
  const Run = require('../tedple-run/model.js');
  for (const downAt of [1729, 1766, 1773]) {
    const m = new Run(42);
    const { a, calls } = rehearsal();
    const plan = new Map([[48, 'right'], [367, 'left'], [720, 'right'],
      [1150, 'right'], [1497, 'up'], [downAt, 'down']]);
    let near = 0;
    for (let i = 0; i < 1812; i++) {
      if (plan.has(i)) m.input(plan.get(i));
      m.step(1 / 120);
      a.ctx.currentTime = m.time;
      for (const event of m.drainEvents()) {
        if (event.type === 'near') near++;
        a.react(event, m);
      }
      a.follow(m, 0);
    }
    assert.equal(m.danger > 0, downAt === 1773);
    assert.equal(near, downAt === 1766 ? 1 : 0);
    assert.equal(calls.filter(c => c.name === 'mew').length, downAt === 1773 ? 1 : 0);
    assert.equal(calls.filter(c => c.group === 'skid').length, downAt === 1773 ? 0 : 1);
    assert.equal(calls.filter(c => c.name === 'air' && c.band === 1460).length, near);
  }
});

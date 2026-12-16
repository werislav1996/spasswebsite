'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

// The offline edition keeps the model, renderer and audio inside a single HTML file.
const html = readFileSync(join(__dirname, '..', 'mortaltedbat.html'), 'utf8');
const section = name => {
  const marker = '/* SEARCH ANCHOR: TEDBAT_' + name + ' */';
  const start = html.indexOf(marker);
  const end = html.indexOf('/* MORTAL TEDBAT', start);
  assert.ok(start >= 0 && end > start, name);
  return html.slice(start, end);
};
const sandbox = { window: {}, atob };
runInNewContext(section('COMBAT_MODEL'), sandbox);
runInNewContext(section('FIGHTER_ART').replace('window.TedbatFighterArt =',
  'window.flex = dianaFingers; window.TedbatFighterArt ='), sandbox);
runInNewContext(section('AUDIO'), sandbox);
const { createMatch, MOVES } = sandbox.TedbatModel;
const flex = fighter => Array.from(sandbox.window.flex(fighter));
const closed = [0, 0];

function pose(key, t, overrides = {}) {
  const definition = MOVES.diana[key];
  return { hp: 100, state: 'attack', action: { key, kind: definition.kind, definition, t }, ...overrides };
}

test('Diana keeps her fists closed outside a hand attack, including interrupted strikes', () => {
  for (const state of ['idle', 'walk', 'block', 'crouch', 'jump', 'hurt', 'victory', 'ko', 'dazed']) {
    assert.deepEqual(flex(pose('special1', .26, { state })), closed, state);
  }
  for (const change of [{ action: null }, { blocking: true }, { hp: 0 }, { fall: true }, { stun: .1 }]) {
    assert.deepEqual(flex(pose('special1', .26, change)), closed);
  }
  for (const key of ['kick', 'grab', 'special3', 'special4']) {
    const def = MOVES.diana[key];
    for (let t = 0; t < def.duration; t += 1 / 60) assert.deepEqual(flex(pose(key, t)), closed, key);
  }
});

test('The opening and closing arcs peak at contact and alternate with every shot', () => {
  for (const key of ['punch', 'special1', 'special2', 'ultimate']) {
    const def = MOVES.diana[key];
    assert.deepEqual(flex(pose(key, 0)), closed);
    for (let i = 0; i < (def.shots || 1); i++) {
      const at = def.startup + i * (def.shotInterval || 0);
      const hand = i % 2;
      const opening = flex(pose(key, at - .03))[hand];
      assert.ok(opening > 0 && opening < 1);
      assert.equal(flex(pose(key, at))[hand], 1);
      // The preceding shot may still be finishing the last part of its curl.
      assert.ok(flex(pose(key, at))[1 - hand] < .25);
      const closing = flex(pose(key, at + .11))[hand];
      assert.ok(closing > 0 && closing < 1);
    }
    assert.deepEqual(flex(pose(key, def.duration - .03)), closed);
  }
});

test('The combat model and gesture stay in sync for all seven Starparade projectiles', () => {
  const match = createMatch({ mode: 'training', p1: 'diana', p2: 'martin' });
  match.skipIntro();
  const fighter = match.s.fighters[0];
  let shots = 0;
  for (let frame = 0; frame < 115; frame++) {
    match.update(1 / 60, [{ ultimate: frame === 0 }]);
    if (fighter.action && fighter.action.spawned > shots) {
      assert.equal(flex(fighter)[shots % 2], 1);
      shots++;
    }
  }
  assert.equal(shots, 7);
  assert.deepEqual(flex(fighter), closed);
});

test('Only the signature finisher cues Diana’s hands, in time with the two feints', () => {
  for (const [alt, arena] of [[false, false], [true, false], [false, true]]) {
    const match = createMatch({ mode: 'local', p1: 'diana', p2: 'martin', arena: 'studio' });
    match.skipIntro();
    const [diana, other] = match.s.fighters;
    diana.wins = 1;
    other.hp = 0;
    match.update(1 / 60);
    assert.equal(match.beginFinisher(0, alt, arena), true);
    for (const [fraction, expected] of [[0, closed], [.38, [0, 1]], [.76, [1, 0]], [1, closed]]) {
      diana.action.t = diana.action.duration * fraction;
      assert.deepEqual(flex(diana), alt || arena ? closed : expected);
    }
  }
});

test('Both offline speakers decode with headroom and fit the round transitions', () => {
  const audio = new sandbox.window.TedbatAudio();
  audio.ctx = {
    createBuffer(channels, length, rate) {
      assert.equal(channels, 1);
      assert.equal(rate, 22050);
      const data = new Float32Array(length);
      return { duration: length / rate, getChannelData: () => data };
    }
  };
  const cues = ['round1', 'round2', 'round3', 'fight', 'training', 'finish', 'knockout',
    'perfect', 'continueRun', 'gameOver', 'time', 'draw', 'phase', 'showdown', 'arena', 'tedbality',
    ...['martin', 'diana', 'lara', 'ted', 'duo'].flatMap(id => [id + 'Win', id + 'Finisher'])];
  for (const language of ['de', 'en']) {
    audio.setVoiceLanguage(language);
    for (const cue of cues) {
      const clip = audio._callBuffer(cue);
      assert.ok(clip && clip.duration > .3 && clip.duration < 2.8, language + ' ' + cue);
      if (cue.startsWith('round')) assert.ok(clip.duration < 1.1);
      if (cue === 'draw') assert.ok(clip.duration < 1);
      const peak = clip.getChannelData(0).reduce((max, v) => Math.max(max, Math.abs(v)), 0);
      assert.ok(peak > .2 && peak < .99, language + ' ' + cue);
      assert.strictEqual(audio._callBuffer(cue), clip);
    }
  }
  assert.equal(audio.announcerBuffers.size, 2 * cues.length);
  audio.setVoiceLanguage('unknown');
  assert.equal(audio.voiceLanguage, 'de');
  assert.equal(audio._callBuffer('missing'), null);
});

test('Leaving settings while audio unlocks prevents a late preview', async () => {
  const audio = new sandbox.window.TedbatAudio();
  let resume;
  audio.unlock = () => new Promise(resolve => { resume = resolve; });
  audio.announce = () => assert.fail('preview escaped the settings dialog');
  const preview = audio.previewVoice();
  audio.endVoicePreview();
  resume(true);
  await preview;
});

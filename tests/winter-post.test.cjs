// Run the shipped Web Audio event handlers with controllable decode times.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const read = name => readFileSync(join(__dirname, '..', name), 'utf8');
const segment = (html, start, end) => {
  const a = html.indexOf(start), b = html.indexOf(end, a);
  assert.ok(a >= 0 && b > a, start);
  return html.slice(a, b);
};
const paws = read('paws-please.html');
const bank = { atob, PP: {}, deepFreeze: Object.freeze };
runInNewContext(read('assets/audio/paws-lines.js'), { window: bank });
runInNewContext(segment(paws, '  function reaction(text, style', '// A marked field gets'), bank);
runInNewContext(segment(paws, '/* Nordposten.', '/* @PP:APP'), { window: bank });
const shared = {};
runInNewContext(read('assets/audio/clips.js'), { window: shared });

test('Every verdict selects its own recorded line even with a marked field', () => {
  const audio = new bank.PP.Audio();
  audio.ctx = { currentTime: 0, state: 'running' };
  audio._unlocked = true;
  audio._stamp = () => {};
  audio._audit = () => {};
  let said;
  audio._say = key => { said = key; return true; };
  for (const [actor, cases] of Object.entries(bank.PP.REACTIONS)) {
    for (const allowed of [true, false]) {
      cases[allowed ? 'allowed' : 'denied'].forEach(({ text }, index) => {
        audio.ctx.currentTime++;
        const expected = actor + (index + (allowed ? 0 : 4));
        audio.event({type:'decision', actor, allowed, reaction:{text:'Meldung. ' + text}});
        assert.equal(said, expected);
        assert.ok(atob(bank.PAWS_LINES[expected]).length > 1000);
      });
    }
  }
});

test('Muting, leaving a shift or pausing while a line decodes prevents stale playback', async () => {
  for (const action of ['setMuted','pauseMusic','stopMusic']) {
    const audio = new bank.PP.Audio();
    let resolve, created = 0;
    const pending = new Promise(done => { resolve = done; });
    audio._unlocked = true;
    audio._buses = {game: {}, music: {}};
    audio._ramp = () => {};
    audio.ctx = {
      currentTime:1, state:'running', decodeAudioData:() => pending,
      createBufferSource:() => { created++; }
    };
    assert.equal(audio._say('martinhello', 1), true);
    audio[action](true);
    resolve({duration:1.3});
    await new Promise(done => setImmediate(done));
    assert.equal(created, 0, action);
  }
});

test('Christmas uses the real purr, layered paper and travelling ornaments, respecting mute', () => {
  const log = [];
  const context = {
    musicWanted:true, audioContext:{state:'running', currentTime:1}, tone:()=>{},
    foley:{play:(key,volume,opts) => log.push([key,opts])},
    purring:{stop:()=>{},play:key => log.push([key])}
  };
  runInNewContext(segment(read('ted-weihnachten.html'), '  function sceneSound(', '  function initialise()'), context);
  context.sceneSound('shirt',1,false);
  assert.equal(log[0][0], 'purr');
  context.sceneSound('wrap',0,true);
  assert.equal(log.filter(([key]) => key === 'paper').length,3);
  context.sceneSound('bauble',1,true);
  const pans = log.filter(([name]) => name === 'clink').map(([,opts]) => opts.x);
  assert.ok(pans.length >= 2 && pans[0] !== pans[1]);
  for (const [key] of log) assert.ok(shared.TED_SOUNDS[key],key);
  context.musicWanted = false;
  const count = log.length;
  context.sceneSound('cuddle',1,true);
  assert.equal(log.length,count);
});

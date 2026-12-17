const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

function game(name, id, first) {
  const html = readFileSync(join(__dirname, '..', name + '.html'), 'utf8');
  const start = html.indexOf('/* @' + id + ':' + first);
  const end = html.indexOf('/* @' + id + ':APP', start);
  assert.ok(start >= 0 && end > start);
  const scope = {};
  // Load the same renderer dependencies as the Teddlings entry point.
  if (id === 'TD') {
    for (const file of ['levels.js', 'campaign.js', 'scenery.js']) {
      runInNewContext(readFileSync(join(__dirname, '..', 'teddlings', file), 'utf8'), scope, { filename: file });
    }
  }
  runInNewContext(html.slice(start, end), scope, { filename: name + '.html' });
  return scope[id];
}

const CB = game('cut-the-burger', 'CB', 'LEVELS');
const TD = game('teddlings', 'TD', 'ENGINE');

test('Moving strings keep both endpoints and the untouched puzzle fixed', () => {
  for (const layout of ['portrait', 'landscape']) {
    for (let i = 0; i < CB.LEVELS.length; i++) {
      const e = new CB.Engine(i, layout).start();
      const burger = { ...e.burger };
      const rope = e.ropes[0];
      if (!rope) continue;
      const before = e.getRopePoints(rope);
      e.step(.35);
      const after = e.getRopePoints(rope);
      assert.deepEqual(before[0], after[0]);
      assert.deepEqual(before.at(-1), after.at(-1));
      assert.notDeepEqual(before[5], after[5]);
      assert.deepEqual({ ...e.burger }, burger);
      e.ropeMotion = false;
      const still = e.getRopePoints(rope);
      e.step(.5);
      assert.deepEqual(e.getRopePoints(rope), still);
    }
  }
});

test('A swipe severs the rope at the actual contact and dinner still earns three fries', () => {
  for (const layout of ['portrait','landscape']) {
    const e = new CB.Engine(0, layout).start();
    e.step(.3);
    const point = e.getRopePoints('a')[3];
    assert.equal(e.cutLine(point.x-30, point.y, point.x+30, point.y, 0).length, 1);
    const cut = e.takeEvents().find(v => v.type === 'cut');
    assert.ok(Math.hypot(cut.x-point.x, cut.y-point.y) < 1e-6);
    assert.equal(e.cutRope('a'), false);
    e.step(3);
    assert.equal(e.collected, 3);
    assert.equal(e.phase, 'won');
  }
});

test('A failed decode falls back to the synthetic bite and mute cancels queued chewing', () => {
  const audio = new CB.Audio();
  let fallback = 0, stopped = 0;
  audio._bite = () => fallback++;
  audio._chew('bite1', 0, .85, 1, {});
  assert.equal(fallback, 1);
  audio._chews.add({ stop() { stopped++; } });
  audio.setMuted(true);
  assert.equal(stopped, 1);
  assert.equal(audio._chews.size, 0);
});

test('Rescued cats keep their identities and victory jumps respect reduced motion', () => {
  const renderer = Object.create(TD.Renderer.prototype);
  const drawn = [];
  renderer.resultAge = .18;
  renderer._drawTed = (c, cat, t, selected, opts) => drawn.push([cat.id, opts.cheer]);
  const e = { phase:'won', total:3, cats:[3,1,2].map((id, rescueIndex) => ({id, rescueIndex, state:'saved'})) };
  renderer._drawSaved(null, e, 1);
  assert.deepEqual(drawn.map(pair => pair[0]), [3,1,2]);
  assert.ok(drawn.every(pair => pair[1] > 0));
  assert.equal(new Set(e.cats.map(cat => TD.kittenStyle(cat.id).tempo)).size, 3);
  renderer.reducedMotion = true;
  drawn.length = 0;
  renderer._drawSaved(null, e, 1);
  assert.ok(drawn.every(pair => pair[1] === 0));
});

test('Pan follows camera coordinates and the three-cat choir stops when muted', () => {
  const audio = new TD.Audio();
  const voices = [];
  audio.ctx = { currentTime: 1, state: 'running' };
  audio.calls = {
    play(name, gain, opts) { voices.push({ name, gain, ...opts }); return true; },
    stop() { voices.length = 0; }
  };
  audio.samples = new Set(['mew', 'mrr', 'purr']);
  audio.failedSamples = new Set();
  audio.stopMusic = audio._tone = () => {};
  audio.event({ type:'spawn', catId:1, pan:-2 });
  assert.equal(voices[0].x, -.52);
  audio.event({ type:'finish', won:true });
  assert.deepEqual(voices.map(v => Math.sign(v.x)), [-1,0,1]);
  assert.equal(new Set(voices.map(v => v.rate)).size, 3);
  audio.setMuted(true);
  assert.equal(voices.length, 0);
});

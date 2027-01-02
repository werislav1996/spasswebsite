const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(process.env.NINJA_BASELINE || require.resolve('../stinkefinger-ninja.html'), 'utf8');
const { Game, ITEMS } = vm.runInNewContext(html.slice(html.indexOf('/* Stinkefinger Ninja — DOM-free'),
  html.indexOf('/* @SN:RENDER')) + '\nSN');

function throws(mode, seed) {
  const game = new Game({ seed }), state = game.start(mode), sequence = [];
  let hazards = 0;
  while (state.status !== 'ended') {
    // Short strokes catch ordinary throws without activating Lara's gifts.
    const segments = state.objects.filter(o => o.entered && ITEMS[o.kind].ordinary).map(o =>
      ({strokeId: o.id, x1: o.x-4, y1: o.y, x2: o.x+4, y2: o.y}));
    game.update(.1, {segments, endedStrokes: segments.map(s => s.strokeId)});
    for (const e of game.drainEvents()) if (e.type === 'throw') {
      if (ITEMS[e.kind].bonus) {
        assert.equal(e.source, 'lara');
        sequence.push(e.kind);
      }
      if (ITEMS[e.kind].penalty || e.source === 'ted') hazards++;
    }
    assert.ok(state.elapsed > 0);
  }
  assert.equal(state.result.reason, 'time');
  if (mode === 'zen') assert.equal(hazards, 0);
  assert.ok(sequence.length >= 5);
  return sequence;
}
for (const mode of ['classic', 'zen', 'revenge']) test(mode + ' · 50 reproduzierbare Runden', () => {
  const patterns = new Set();
  for (let seed=0; seed<50; seed++) {
    const sequence = throws(mode, seed);
    assert.deepEqual(sequence, throws(mode, seed));
    patterns.add(sequence.slice(0,5).join(','));
    if (!process.env.NINJA_BASELINE) {
      assert.equal(new Set(sequence.slice(0,4)).size, 4);
      assert.ok(sequence.every((k,i) => !i || k !== sequence[i-1]));
    }
  }
  console.log(mode, patterns.size, 'verschiedene Auftakte bei 50 Seeds');
  if (process.env.NINJA_BASELINE) assert.deepEqual([...patterns], ['gold,ice,gold,ice,gold']);
  else {
    assert.ok(patterns.size >= 12);
    assert.equal(new Set([...patterns].map(p => p.split(',')[0])).size, 4);
  }
});

if (!process.env.NINJA_BASELINE) test('DUO und MIX · einmal pro Wisch, mit Abbruch und Ablauf', () => {
  function points(bonus, kinds, delay=0) {
    const game = new Game({ seed: 9 }), s = game.start('zen');
    const swipe = {strokeId:'a', x1:60, y1:230, x2:860, y2:230};
    s.objects.length=0;
    game.spawnObject(bonus,{x:160,y:230,entered:true,vy:0});
    game.update(1/60,{segments:[swipe],endedStrokes:['a']});
    assert.equal(game.getHUD().challenge,bonus);
    for(let i=0;i<delay;i++)game.update(.1);
    s.objects.length=0;
    const start=s.score;
    kinds.forEach((kind,i) => game.spawnObject(kind,{x:180+120*i,y:230,entered:true,vy:0}));
    game.update(1/60,{segments:[swipe],endedStrokes:['a','a']});
    return s.score-start;
  }
  assert.equal(points('duo',['apple','apple']),90);
  assert.equal(points('duo',['apple','banana']),20);
  assert.equal(points('duo',['apple','apple','apple']),160);
  assert.equal(points('mix',['apple','banana','melon']),240);
  assert.equal(points('mix',['apple','apple','melon']),120);
  assert.equal(points('duo',['apple','apple','bomb']),-40);
  assert.equal(points('duo',['apple','apple'],81),20);
});

test('Überleben läuft ohne Uhr, vergibt jede Herzschwelle einmal und endet an der Bombe', () => {
  const game = new Game({seed: 10});
  const s = game.start('survival');
  s.status = 'playing';
  s.elapsed = 120;
  s.lives = 1;
  game.update(.1);
  assert.equal(s.status, 'playing');
  assert.ok(s.elapsed > 120);
  game._credit(220);
  assert.equal(s.lives, 3);
  s.lives = 2;
  s.score = 190;
  game._credit(20);
  assert.equal(s.lives, 2);
  game._slice(game.spawnObject('bomb', {x: 100, y: 100}), {strokeId: 'x', x1: 90, x2: 110, y1: 100, y2: 100});
  game.update(.1);
  assert.equal(s.status, 'ended');
  assert.equal(s.result.bombs, 1);
  assert.equal(s.result.score, 210);
});

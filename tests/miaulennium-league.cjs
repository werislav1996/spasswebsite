'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
for (const s of ['maps', 'physics', 'combat', 'bots', 'game']) require('../miaulennium/' + s);
const M = globalThis.MIA;
function league(stage, index = 0) {
  const calls = [];
  const game = new M.Game({ ...M.ladder[stage], index, regalia: stage, rng: () => 0.37 }, (type, p, d) => {
    if (type === 'event' && d.voice) calls.push(d.voice);
  });
  return { game, calls };
}
function frag(g, v, k) {
  if (v.dead) g.spawn(v);
  v.grace = v.shield = 0;
  assert(g.hurt(v, k, 1000, 2));
  assert(v.dead);
}
test('Alle acht Ligen haben ein eindeutiges Gegenüber, auch beim Wiederholen mit freigespielter Figur', () => {
  for (const { stage } of M.ladder)
    for (const index of [0, stage + 8]) {
      const { game: g } = league(stage, index);
      assert.equal(g.rival.index, M.rivalIndex(stage, index));
      if (index === 0) assert.equal(g.rival.index, 8 + stage);
      if (g.teams) assert.notEqual(g.player.team, g.rival.team);
      assert.equal(g.player.regalia, stage);
      assert.equal(g.rival.regalia, stage + 1);
      assert.equal(new Set(g.actors.map((a) => a.index)).size, g.actors.length);
      assert(M.botPersona(g.rival.index).hint);
    }
});
test('Direktvergleich und Serien zählen nur gegnerische Frags. Die Bestleistung überlebt den Wiedereinstieg', () => {
  const { game: g, calls } = league(2);
  const [a, b, mate] = g.actors;
  g.friendly = true;
  frag(g, mate, a);
  frag(g, b, b);
  assert.deepEqual(g.duel, [0, 0]);
  for (let i = 0; i < 20; i++) {
    g.time += 4;
    frag(g, b, a);
  }
  assert.deepEqual(
    calls.filter((q) => ['spree', 'rampage', 'unstoppable', 'legend'].includes(q)),
    ['spree', 'rampage', 'unstoppable', 'legend'],
  );
  g.spawn(b);
  frag(g, a, b);
  g.spawn(a);
  assert.equal(a.bestStreak, 20);
  assert.equal(a.streak, 0);
  assert.deepEqual(g.duel, [20, 1]);
});
test('Axioms letzte Phase beginnt einmal beim letzten Leben. Der vierte Frag entscheidet das Duell', () => {
  const { game: g, calls } = league(7);
  for (let i = 1; i <= 4; i++) {
    frag(g, g.rival, g.player);
    g.check();
    assert.equal(g.finalePhase, i >= 3);
    assert.equal(g.done, i === 4);
  }
  assert.equal(calls.filter((c) => c === 'laststand').length, 1);
  assert.equal(g.ranking()[0], g.player);
  assert(g.won);
});

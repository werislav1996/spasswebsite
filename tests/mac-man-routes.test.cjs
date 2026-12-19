const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const runs = require('./mac-man-routes.json');

const html = fs.readFileSync(path.join(__dirname, '../mac-man/index.html'), 'utf8');
const box = {};
vm.runInNewContext(html.slice(html.indexOf('/* MAC MAN —'), html.indexOf('/* SUCHANKER: DARSTELLUNG')), box);
const directions = {l: 'left', r: 'right', u: 'up', d: 'down'};

// Ein Befehl wie u41 bedeutet «nach 41/30 Sekunden nach oben lenken».
// Echte Starts und Eingaben, ohne Eingriffe in Gegner, Aufgaben oder Spielzeit.
function play(run, fps) {
  const {shiftId, variant, seed} = run;
  const events = [], trace = [];
  const game = box.MacManEngine.create({shiftId, variant, seed, onEvent: e => events.push(e)});
  const state = game.start();
  assert.deepEqual([state.shiftId, state.variant, state.seed], [shiftId, variant, seed]);
  const commands = run.input.split(' ').map(word => ({
    direction: directions[word[0]], frame: Number(word.slice(1)) * (fps / 30)
  }));
  let next = 0;
  for (let frame = 0; frame < fps * 60 && state.mode === 'playing'; frame++) {
    if (commands[next]?.frame === frame) assert.ok(game.setDirection(commands[next++].direction));
    game.step(1 / fps);
    // Am Ziel kann das letzte 30-Hz-Intervall kürzer sein.
    if ((frame + 1) % (fps / 30) === 0 || state.mode !== 'playing') {
      trace.push([state.player, ...state.cats].map(a => [a.dir, a.x, a.y]));
    }
  }
  assert.equal(next, commands.length);
  assert.equal(state.mode, 'won');
  assert.equal(state.lives, run.lives);
  assert.equal(state.powersEaten, run.powers);
  assert.equal(state.task.bonus, run.bonus);
  assert.equal(Math.round(state.elapsed * 120), run.ticks);
  assert.ok(state.pellets.size > 0);
  game.step(1);
  const ofType = type => events.filter(e => e.type === type);
  assert.equal(ofType('end').length, 1);
  assert.deepEqual(ofType('hurt').map(e => e.dropped), run.drops || []);
  const objective = shiftId === 'kuehlhaus' ? 'confirm' : 'delivery';
  assert.deepEqual(ofType(objective).map(e => e.index), run.order);
  if (shiftId === 'nachtschalter') {
    assert.deepEqual(ofType('stamp').map(e => e.index), run.order);
    assert.deepEqual(ofType('stamp').map(e => e.powered), run.powered);
  }
  if (shiftId === 'kuehlhaus') {
    assert.deepEqual(ofType('gate').map(e => e.index), run.order);
    const crossed = trace.some(([player], i) => i && Math.abs(player[1] - trace[i - 1][0][1]) > 18);
    assert.equal(crossed, run.tunnel);
  }
  if (run.drops?.length) {
    // Die erste quittierte Bestellung bleibt beim Paketverlust erhalten.
    assert.deepEqual(events.filter(e => ['pickup', 'delivery', 'hurt'].includes(e.type))
      .map(e => [e.type, e.index ?? e.dropped]), run.history);
  }
  return {events, trace, score: state.score};
}

for (const run of runs) {
  test(run.shiftId + ' · ' + run.title + ' · 30/60/120 Hz', () => {
    const baseline = play(run, 30);
    for (const fps of [60, 120]) assert.deepEqual(play(run, fps), baseline);
  });
}

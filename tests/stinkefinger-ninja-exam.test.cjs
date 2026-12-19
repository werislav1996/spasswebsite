const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require.resolve('../stinkefinger-ninja.html'), 'utf8');
const { Game, ITEMS, castLayout } = vm.runInNewContext(html.slice(html.indexOf('/* Stinkefinger Ninja — DOM-free'),
  html.indexOf('/* @SN:RENDER')) + '\nSN');

const dt = 1 / 60;
function play(game, win, withIce = false) {
  const s = game.state, e = s.exam, throws = [], warnings = [], challenges = [];
  const hands = castLayout(s.width, s.height), guides = [];
  let frame = 0, id = 0;
  function step(segments = [], endedStrokes = []) {
    game.update(dt, { segments, endedStrokes });
    for (const event of game.drainEvents()) {
      if (event.type === 'throw') {
        const hand = hands[event.source].hand;
        assert.equal(event.x, hand.x); assert.equal(event.y, hand.y);
        const item = s.objects.find(o => o.id === event.id);
        assert.equal(item.angle, s.actors[event.source].angle);
        assert.equal(item.r, s.actors[event.source].radius);
        throws.push(item.kind);
        if (item.guide) guides.push(item.guide);
      }
      if (event.type === 'warning') warnings.push(event.kind);
      if (event.type === 'challenge') challenges.push(event.kind);
      assert.notEqual(event.type, 'wave');
      assert.ok(event.type !== 'miss' || !event.damaged);
    }
    assert.ok(++frame < 60 * 26, 'Zeitlimit · ' + e.title + ' · ' + e.feedback);
  }
  // Replay the pointer over several real ticks. A held pointer keeps its stroke ID.
  function stroke(ax, ay, bx, by, ticks = 5, held = false) {
    for (let i = 0; i < ticks; i++) {
      step([{ x1: ax + (bx - ax) * i / ticks, y1: ay + (by - ay) * i / ticks,
        x2: ax + (bx - ax) * (i + 1) / ticks, y2: ay + (by - ay) * (i + 1) / ticks,
        strokeId: id }], !held && i === ticks - 1 ? [id] : []);
    }
    if (!held) id++;
  }
  function cut(o, signedOffset = 0) {
    const y = o.y + signedOffset * o.r + o.vy * .02;
    stroke(o.x - o.r * 1.6, y, o.x + o.r * 1.6, y, 4);
  }
  function pair(side, held) {
    const [a, b] = s.objects.filter(o => o.pair === side);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const dx = 1.4 * a.r * Math.cos(angle), dy = 1.4 * a.r * Math.sin(angle);
    stroke(a.x - dx, a.y - dy, b.x + dx, b.y + dy, 5, held);
    return [b.x + dx, b.y + dy];
  }

  assert.equal(s.status, 'ready');
  step(); assert.equal(s.time, 0);
  stroke(10, 25, 85, 25, 3);
  assert.equal(s.status, 'playing'); assert.equal(s.elapsed, 0);
  assert.equal(game.activateSpecial(), false);
  const attempted = new Set();
  while (s.status === 'playing') {
    const gift = s.objects.find(o => ITEMS[o.kind].bonus && o.age > .95);
    const target = s.objects.find(o => ITEMS[o.kind].ordinary && o.age > 1.24);
    if (gift && (gift.kind === 'mix' || withIce)) {
      cut(gift);
      if (gift.kind === 'ice') assert.ok(s.slowLeft > 4);
    } else if (target && e.index < 2) {
      cut(target, (e.index === 0) === win ? 0 : .62);
    } else if (target && e.index === 2 && target.age >= 2.18 && !attempted.has(e.attempt)) {
      attempted.add(e.attempt);
      const row = s.objects.filter(o => ITEMS[o.kind].ordinary).sort((a, b) => a.x - b.x);
      assert.deepEqual(Array.from(row, o => o.kind), ['apple', 'banana', 'burger']);
      if (win && e.attempt === 2) {
        stroke(row[0].x - row[0].r * 1.4, row[0].y, row[2].x + row[2].r * 1.4, row[2].y, 8);
      } else for (const o of row) cut(o);
    } else if (target && e.index === 3 && target.age >= 3 && !attempted.has(e.attempt)) {
      attempted.add(e.attempt);
      const sock = s.objects.find(o => o.kind === 'sock');
      assert.ok(sock && Math.abs(sock.x / s.width - .5) < .13);
      if (win && !(s.width === 844 && e.attempt === 2)) {
        const order = e.attempt === 1 ? ['left', 'right'] : ['right', 'left'];
        pair(order[0], false); step(); pair(order[1], false);
      } else if (e.attempt === 1) {
        // One continuous gesture skirts the sock, but never lifts between the pairs.
        const [x, y] = pair('left', true);
        stroke(x, y, x, .1 * s.height, 3, true);
        stroke(x, .1 * s.height, s.width - x, .1 * s.height, 5, true);
        const other = s.objects.find(o => o.pair === 'right' && o.kind === 'banana');
        stroke(s.width - x, .1 * s.height, other.x, other.y, 4, true);
        const last = s.objects.find(o => o.pair === 'right' && o.kind === 'apple');
        stroke(other.x, other.y, last.x, last.y, 4);
      } else {
        pair('left', false); pair('right', false); cut(sock);
      }
    } else step();
  }

  assert.equal(s.result.exam, e);
  assert.equal(e.passed, win, e.title + ' · ' + e.feedback);
  assert.equal(e.complete, win && e.index === 3);
  assert.equal(e.results.length, e.index + 1);
  assert.equal(e.results.at(-1).passed, win);
  assert.equal(s.charge, 0); assert.equal(s.stats.specials, 0);
  assert.equal(s.lives, 0);
  assert.deepEqual(guides, [['center'], ['edge'], [], []][e.index]);
  assert.deepEqual(challenges, win && e.index === 2 ? ['mix'] : []);
  assert.deepEqual(warnings, e.index === 3 ? ['sock', 'sock'] : []);
  assert.deepEqual(throws, [
    ['melon', 'melon', 'melon'],
    ['ice', 'apple', 'apple', 'apple'],
    ['mix', 'banana', 'apple', 'burger', 'mix', 'banana', 'apple', 'burger'],
    ['apple', 'apple', 'sock', 'banana', 'banana', 'apple', 'apple', 'sock', 'banana', 'banana']
  ][e.index]);
  if (e.index === 3) {
    assert.equal(s.stats.sliced, 8);
    assert.equal(s.stats.penaltyHits, win && s.width !== 844 ? 0 : 1);
  }
  assert.ok(frame >= 60 * 15 && frame <= 60 * 25);
}

for (const [width, height] of [[360,800], [844,390], [1366,768]]) {
  test('Küchenprüfung · vier Fehlversuche und vier Stempel bei ' + width + ' × ' + height, () => {
    const game = new Game({ width, height, seed: 81 });
    game.start('exam');
    for (let index = 0; index < 4; index++) {
      assert.equal(game.state.exam.index, index);
      play(game, false);
      const retry = game.continueExam();
      assert.equal(retry.exam.index, index);
      assert.equal(retry.exam.results.length, index);
      play(game, true, width === 360);
      if (index < 3) game.continueExam();
    }
    assert.ok(game.state.exam.results.every(row => row.passed));
    assert.equal(game.continueExam().exam.index, 0);
    assert.equal(game.start('classic').objects[0].firstApple, true);
  });
}


test('Kern und Rand · Grenzen des rohen Versatzes in beiden Richtungen', () => {
  const game = new Game({ seed: 116 });
  game.start('exam');
  for (const [index, offset, good] of [
    [0, .25, true], [0, .2501, false], [1, .4499, false],
    [1, .45, true], [1, .8, true], [1, .8001, false], [1, 1.05, false]
  ]) for (const sign of [-1, 1]) {
    game.start('exam');
    const e = game._readyExam(index, []).exam;
    game._queueExamTurn();
    game._examContact({ kind: e.target, r: 40 }, { cut: { offset: sign * offset * 40 } });
    assert.equal(e.progress, good ? 1 : 0);
  }
});

test('Keine Teilformation bei blockierter Hand, neue Würfe nach Drehung', () => {
  const game = new Game({ width: 360, height: 680, seed: 42 });
  const s = game.start('exam');
  game._readyExam(3, []);
  // Martin is still following through from an earlier release.
  s.actors.martin.phase = 'follow';
  game._activeThrows.martin = { age: 0, duration: .3 };
  game.update(dt, { segments: [{ strokeId: 'start', x1: 50, y1: 100, x2: 110, y2: 100 }], endedStrokes: ['start'] });
  for (let i = 0; i < 12; i++) game.update(dt);
  assert.equal(game._pending.length, 0);
  assert.equal(s.elapsed, 0);
  assert.equal(s.actors.diana.phase, 'idle');
  assert.equal(game.drainEvents().filter(e => ['warning', 'throw'].includes(e.type)).length, 0);
  for (let i = 0; i < 45; i++) game.update(dt);
  assert.deepEqual(Array.from(s.objects, o => o.source), ['diana', 'martin']);
  game.pause(); game.resize(844, 290);
  assert.equal(s.objects.length, 0);
  game.resume();
  for (let i = 0; i < 34; i++) game.update(dt);
  assert.deepEqual(Array.from(s.objects, o => o.source), ['diana', 'martin']);
  for (const o of s.objects) assert.equal(o.releaseX, castLayout(844, 290)[o.source].hand.x);
  assert.equal(s.exam.index, 3);
  assert.equal(s.exam.progress, 0);
  s.charge = s.chargeMax; assert.equal(game.activateSpecial(), false);
  assert.equal(s.objects.length, 2);
});

test('Vorgeprüfte Korridore auch bei schmaler, flacher und grosser Arena', () => {
  for (const [width, height] of [[160,120], [320,150], [360,680], [844,290], [1366,645], [4096,2160]]) {
    const game = new Game({ width, height, seed: 88 });
    for (let i = 0; i < 4; i++) {
      game.start('exam');
      const e = game._readyExam(i, []).exam;
      for (let n = 1; n <= e.attempts; n++) {
        e.attempt = n;
        const plan = game._examPlan(false) || game._examPlan(true);
        assert.ok(plan && plan.every(o => game._hasReadableFlight(o)), e.title + ' ' + width + ' × ' + height);
      }
    }
  }
});

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {load} = require('./tedris-game.cjs');

// Die Eingabeuhr läuft unabhängig von update(). Nur für ausdrücklich getestete
// Schwerkraft-, Wiederholungs- und Einrastschritte wird die Spielzeit erhöht.
function rig(cell = 10) {
  let time = 0, unlocks = 0;
  const sounds = [];
  const g = load({
    saved: {'tedris.mode': 1}, now: () => time, unlock: () => unlocks++, sfx: k => sounds.push(k),
    api: `{
      use, update, canvas, window, document, buttons,
      reset(id, next, cell) {
        start(); spawn(id); queue[0] = next; fish = null;
        const scale = cell / size;
        canvas.getBoundingClientRect = () =>
          ({left: -bx*scale, top: -by*scale, width: VW*scale, height: VH*scale});
        for (const k of ['left','right','soft','drop','hold','rot','ccw']) zone(k,0,0,1,1);
        syncButtons();
      },
      settle(row) {
        if (row) for (let x=0;x<W;x++) if (x!==4 && x!==5) grid[H-1][x] = {id:0};
        active = landing(active); ground = 480;
      },
      obstacle(x,y) { active.y = 11; grid[y][x] = {id: 0}; },
      gravityDue() { gravity = 925; },
      lateGame() { elapsed = 13*85000; },
      get pose() { return active && [active.id, active.r, active.x, active.y]; },
      get score() { return points; },
      get filled() {
        return grid.flatMap((row,y) => row.flatMap((v,x) => v ? [[x,y,v.id]] : []));
      }
    }`
  });
  g.fresh = (id = 1, next = 2) => { time = 0; g.reset(id, next, cell); };
  g.fresh();
  g.pointer = (phase, ms = 0, x = 5, y = 2, id = 1) => {
    time = ms;
    g.canvas.emit(phase === 'lost' ? 'lostpointercapture' : 'pointer' + phase, {
      button: 0, pointerId: id, timeStamp: ms, pointerType: 'touch',
      clientX: x*cell, clientY: y*cell
    });
  };
  g.key = (code, type = 'keydown', repeat = false) => g.window.emit(type, {code, repeat});
  g.button = (k, type = 'pointerdown', pointerId = 2) =>
    g.buttons[k].emit(type, {button: 0, pointerId, pointerType: 'touch'});
  g.unlocks = () => unlocks;
  g.sounds = sounds;
  return g;
}

function swipe(g, n, ms, dx = 0, dy = 4) {
  g.pointer('down');
  for (let i = 1; i <= n; i++) g.pointer('move', ms*i/n, 5+dx*i/n, 2+dy*i/n);
  g.pointer('up', ms, 5+dx, 2+dy);
}

test('0 bis 60 Moves bei drei Zellgrössen · 240 ms werfen ab, 600 ms ziehen vier Reihen', () => {
  for (const cell of [10, 28.73, 56]) {
    const g = rig(cell);
    for (let n = 0; n <= 60; n++) {
      const note = `${cell} px, ${n} Moves`;
      g.fresh();
      swipe(g, n, 240);
      assert.equal(g.score, 26, note);
      assert.deepEqual(g.filled, [[4,13,1], [5,13,1], [4,14,1], [5,14,1]], note);
      assert.deepEqual(g.pose, [2,0,3,0], note);

      g.fresh();
      swipe(g, n, 600);
      assert.equal(g.score, 4, note);
      assert.deepEqual(g.pose, [1,0,4,4], note);
      assert.deepEqual(g.filled, [], note);
    }
  }
});

test('Die letzte Strecke zählt auch ohne Move · Abwurf nur unter 320 ms und über 1,65 Zellen', () => {
  const g = rig();
  for (const n of [0, 1, 24]) {
    g.fresh();
    swipe(g, n, 319, 3, 1.66);
    assert.equal(g.score, 26);
    assert.deepEqual(g.filled, [[7,13,1], [8,13,1], [7,14,1], [8,14,1]]);
    g.fresh();
    swipe(g, n, 320, -3);
    assert.deepEqual(g.pose, [1,0,1,4]);
    assert.equal(g.score, 4);
    g.fresh();
    swipe(g, n, 250, 0, 1.64);
    assert.deepEqual(g.filled, []);
    assert.equal(g.pose[1], 0);
  }
});

test('Ein diagonaler Zug setzt sich unter einem Vorsprung und hinter einer Kante fort', () => {
  for (const cell of [10, 28.73, 56]) {
    const g = rig(cell);
    for (const n of [0, 1, 2, 4, 8, 24, 60]) {
      g.fresh();
      g.obstacle(4, 13);
      swipe(g, n, 600, 3, 4);
      assert.deepEqual(g.pose, [1,0,7,13]);
      assert.equal(g.score, 2);
      g.fresh();
      g.obstacle(6, 11);
      swipe(g, n, 240, 4, 4);
      assert.deepEqual(g.filled, [[6,11,0], [7,13,1], [8,13,1], [7,14,1], [8,14,1]]);
      assert.equal(g.score, 4);
    }
    g.fresh();
    g.pointer('down', 0, 5, 6);
    g.pointer('up', 240, 5, 7.65);
    assert.deepEqual(g.pose, [1,0,4,1]);
    assert.equal(g.score, 1);
  }
});

test('Tippen dreht einmal, langes Halten und zurückgenommene Züge drehen nie', () => {
  const g = rig();
  g.fresh(2);
  g.pointer('down');
  g.pointer('up', 85, 5.07, 2.08);
  g.pointer('up', 86);
  assert.deepEqual(g.pose, [2,1,4,0]);
  assert.equal(g.unlocks(), 1);
  for (const [x,y,ms] of [[5,2,950], [6,2,100], [5,1,100]]) {
    g.fresh(2);
    g.pointer('down');
    g.pointer('move', 50, x, y);
    g.pointer('up', ms);
    assert.deepEqual(g.pose, [2,0,3,0]);
  }
});

test('Schwellwert, Restweg, Richtungswechsel und blockierte Wand', () => {
  const g = rig();
  g.fresh(2);
  g.pointer('down');
  g.pointer('move', 10, 5.65);
  assert.equal(g.pose[2], 3);
  g.pointer('move', 20, 5.72);
  assert.equal(g.pose[2], 4);
  g.pointer('move', 30, 7.3);
  g.pointer('move', 40, 7.8);
  assert.equal(g.pose[2], 6);
  g.pointer('up', 60, 4);
  assert.deepEqual(g.pose, [2,0,2,0]);

  g.use('left'); g.use('left');
  g.pointer('down', 100);
  g.pointer('up', 150, 4);
  assert.deepEqual(g.pose, [2,0,0,0]);
  g.pointer('down', 200);
  g.pointer('move', 220, -25);
  g.pointer('move', 240, -24);
  assert.deepEqual(g.pose, [2,0,1,0]);
  g.pointer('up', 260, -24);
});

test('Erfolgreiche manuelle Reihen bleiben korrigierbar, fremde Schritte werden nie verdoppelt', () => {
  const g = rig();
  g.pointer('down');
  g.pointer('move', 180, 5, 4);
  assert.deepEqual(g.pose, [1,0,4,2]);
  assert.equal(g.score, 2);
  g.key('ArrowDown'); g.key('ArrowDown', 'keyup');
  g.gravityDue(); g.update(10);
  assert.deepEqual(g.pose, [1,0,4,4]);
  g.pointer('up', 240, 4, 6);
  assert.equal(g.score, 23); // 1 Tastenschritt, 1 automatische Reihe, 11 Wischreihen
  assert.deepEqual(g.filled, [[3,13,1], [4,13,1], [3,14,1], [4,14,1]]);
  g.fresh();
  g.settle();
  swipe(g, 4, 240);
  assert.equal(g.score, 0);
  assert.deepEqual(g.pose, [2,0,3,0]);
});

test('Feldgeste übersteht Schieben und Drehen, aber keinen Wechsel des Steins', () => {
  const g = rig();
  g.fresh(2);
  g.pointer('down');
  g.key('ArrowUp');
  g.pointer('move', 30, 6);
  g.pointer('up', 50, 7);
  assert.deepEqual(g.pose, [2,1,6,0]);

  for (const next of [2, 1]) {
    for (const change of ['auto', 'row', 'hold', 'button', 'space']) {
      g.fresh(1, next);
      if (change === 'auto' || change === 'row') g.settle(change === 'row');
      g.pointer('down');
      if (change === 'hold') g.key('KeyC');
      else if (change === 'button') g.button('drop');
      else if (change === 'space') g.key('Space');
      else g.update(10);
      if (change === 'row') {
        assert.equal(g.pose, null);
        g.pointer('down', 15, 5, 2, 3);
        g.update(235);
        g.pointer('up', 250, 5, 2, 3);
      }
      const expected = [next, 0, next === 2 ? 3 : 4, 0], score = g.score;
      assert.deepEqual(g.pose, expected, change);
      g.pointer('up', change === 'row' ? 260 : 10);
      assert.deepEqual(g.pose, expected, change);
      assert.equal(g.score, score);
    }
  }
});

test('Nur die passende Pointer-ID darf schieben, abbrechen und loslassen', () => {
  const g = rig();
  for (const cancel of ['cancel', 'lost']) {
    g.fresh(2);
    g.pointer('down');
    g.pointer('down', 5, 5, 2, 2);
    g.pointer('move', 10, 7, 4, 2);
    g.pointer(cancel, 20, 7, 4, 2);
    g.pointer('up', 40, 7, 4, 2);
    assert.deepEqual(g.pose, [2,0,3,0]);
    g.pointer('up', 65);
    assert.deepEqual(g.pose, [2,1,4,0]);

    g.fresh();
    g.pointer('down');
    g.pointer('move', 180, 5, 4);
    g.pointer(cancel, 190, 13, 19);
    g.pointer('move', 200, 7, 6);
    g.pointer('up', 220, 7, 6);
    assert.deepEqual(g.pose, [1,0,4,2]);
    assert.equal(g.score, 2);

    g.fresh();
    g.pointer('down');
    g.button('hold');
    g.pointer('down', 20, 5, 2, 3);
    g.pointer('move', 30, 1, 8);
    g.pointer('up', 40, 1, 8);
    g.pointer('up', 60, 6, 2, 3);
    assert.deepEqual(g.pose, [2,0,4,0]);
    assert.equal(g.score, 0);
  }
});

test('Tastatur und Bildschirmtasten · gezielte Wiederholung bei Mehrfachbedienung', () => {
  const g = rig();
  g.key('ArrowLeft');
  g.key('ArrowLeft', 'keydown', true);
  assert.equal(g.pose[2], 3);
  g.update(154);
  assert.equal(g.pose[2], 2);
  g.button('left');
  g.key('ArrowLeft', 'keyup');
  g.update(154);
  assert.equal(g.pose[2], 0);
  g.button('left', 'pointerup');
  g.button('right');
  g.key('ArrowRight');
  g.button('right', 'lostpointercapture');
  g.update(154);
  assert.equal(g.pose[2], 3);
  g.key('ArrowRight', 'keyup');
  g.button('soft');
  g.button('rot', 'pointerdown', 3);
  g.update(44);
  g.button('soft', 'pointercancel');
  g.button('ccw', 'pointerdown', 4);
  g.update(80);
  assert.deepEqual(g.pose, [1,0,3,2]);
  assert.equal(g.score, 2);
  g.use('right', true);
  g.button('drop', 'pointerdown', 5);
  g.update(154);
  assert.deepEqual(g.pose, [2,0,4,0]);
  assert.ok(g.unlocks() >= 6);
});

test('Zusammengefasste Bewegungen im selben Browserereignis erzeugen nur einen Schiebeton', () => {
  const g = rig();
  g.pointer('down');
  g.canvas.emit('pointermove', {
    pointerId: 1, timeStamp: 100, clientX: 50, clientY: 20,
    getCoalescedEvents: () => [90, 10].map(clientX => ({clientX, clientY: 20}))
  });
  g.pointer('up', 140);
  assert.deepEqual(g.pose, [1,0,4,0]);
  assert.equal(g.sounds.filter(k => k === 'tick').length, 1);
});

test('Auf höchster Stufe lassen sich Drehen, Halten und Ablegen weiter kombinieren', () => {
  const g = rig();
  g.fresh(2, 1);
  g.lateGame();
  g.key('ArrowLeft');
  g.button('rot');
  for (let i = 0; i < 16; i++) g.update(10);
  assert.deepEqual(g.pose, [2,1,2,1]);
  g.key('ArrowLeft', 'keyup');
  g.button('drop');
  g.key('ArrowRight');
  assert.deepEqual(g.pose, [1,0,5,0]);
  for (let i = 0; i < 9; i++) g.update(10);
  assert.deepEqual(g.pose, [1,0,5,1]);
});

test('Pause, Hilfe, Fokusverlust, Menü, Neustart und Geometriewechsel beenden alle Eingaben', () => {
  for (const action of ['pause', 'help', 'blur', 'hidden', 'menu', 'restart', 'resize']) {
    const g = rig();
    g.pointer('down');
    g.key('ArrowLeft');
    g.button('soft');
    if (action === 'pause') { g.use('pause'); g.use('resume'); }
    if (action === 'help') { g.use('help'); g.use('back'); }
    if (action === 'blur') { g.window.emit('blur'); g.use('resume'); }
    if (action === 'hidden') {
      g.document.hidden = true; g.document.emit('visibilitychange');
      g.document.hidden = false; g.document.emit('visibilitychange'); g.use('resume');
    }
    if (action === 'menu') { g.use('menu'); g.use('play'); }
    if (action === 'restart') g.fresh();
    if (action === 'resize') {
      Object.assign(g.document.getElementById('wrap'), {clientWidth: 390, clientHeight: 844});
      g.window.emit('resize');
    }
    const before = g.pose, score = g.score;
    g.pointer('move', 160, 7, 6);
    g.pointer('up', 200, 7, 6);
    g.update(210);
    assert.deepEqual(g.pose, before, action);
    assert.equal(g.score, score, action);
  }
});

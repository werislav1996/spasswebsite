const {test} = require('node:test');
const assert = require('node:assert/strict');
const {load} = require('./tedris-game.cjs');
const routes = require('./tedris-routes.json');

const names = ['Doppelnapf', 'Viererfang', 'Pfotenwechsel', 'Zickzack',
  'Schlüsselloch', 'Randarbeit', 'Brücke', 'Tiefenschacht'];
const openRows = [
  [3, 1, 0], [6, 5, 0], [6, 4, 1, 0], [5, 4, 3, 0],
  [5, 3, 2, 0], [5, 2, 2, 0], [3, 3, 2, 0], [5, 3, 1, 0],
];

function cabinet(saved = {'tedris.high0': 222, 'tedris.high1': 333}, localStorage) {
  const fx = [];
  const game = load({saved, localStorage, sfx: (...args) => fx.push(args), api: `{
    use, update, landing, recordKey,
    deadline(ms) { elapsed = timeLimit() - ms },
    get s() { return {
      jobIndex, name: jobs[jobIndex].name, mode, state, remaining, active, hold, swapOK,
      targets: targets(), lines, caught, bonus, fulfilled, clear, fish, points, elapsed,
      finishText, record, high, preview: queue.slice(0, 3)
    } }
  }`});
  return Object.assign(game, {saved, fx});
}

function play(index, mode = 2) {
  const g = cabinet();
  g.use(['short', 'endless', 'contract'][mode]);
  for (let i = 0; i < index; i++) g.use('job');
  g.use('play');
  return g;
}

function tick(g, ms) {
  for (; ms > 0; ms -= 10) g.update(Math.min(ms, 10));
}

// Die gemeinsame Route enthält Tausche ('H') und [Orientierung, linke Spalte].
function aim(g, move, delay = 80) {
  function press(key) { g.use(key); tick(g, delay); }
  if (move === 'H') {
    const {remaining, active} = g.s;
    assert.ok(g.s.swapOK);
    press('hold');
    assert.equal(g.s.hold, active.id);
    assert.equal(g.s.remaining, remaining);
    assert.equal(g.s.swapOK, false);
    return;
  }
  const [r, x] = move;
  if (r === 3) press('ccw');
  else for (let i = 0; i < r; i++) press('rot');
  assert.equal(g.s.active.r, r);
  const dx = x - g.s.active.x;
  for (let i = 0; i < Math.abs(dx); i++) press(dx < 0 ? 'left' : 'right');
  assert.equal(g.s.active.x, x);
}

function drop(g, delay = 80) {
  g.use('drop');
  tick(g, delay + 250);
}

function solve(g, index, delay) {
  const targets = [];
  for (const move of routes[index]) {
    assert.equal(g.s.state, 'play');
    if (delay > 80) tick(g, 1100); // Bedenkzeit, die Schwerkraft läuft weiter.
    aim(g, move, delay);
    if (move === 'H') continue;
    drop(g, delay);
    targets.push(g.s.targets);
  }
  assert.deepEqual(targets, openRows[index]);
  assert.equal(g.s.finishText, 'Auftrag erfüllt!');
  assert.ok(g.s.fulfilled);
  assert.equal(g.s.bonus, 1);
  assert.equal(g.s.remaining, 4 - targets.length);
}

function checkEnd(g, reason) {
  const end = structuredClone(g.s);
  assert.equal(end.state, 'end');
  assert.equal(end.finishText, reason);
  assert.equal(end.clear, null);
  const writes = {...g.saved};
  const sounds = g.fx.length;
  for (const key of ['drop', 'rot', 'hold', 'soft']) g.use(key);
  tick(g, 1000);
  assert.deepEqual(g.s, end);
  assert.deepEqual(g.saved, writes);
  assert.equal(g.fx.length, sounds);
}

for (const [index, name] of names.entries()) {
  test(`${name} · Menü, Fehlversuch, Neustart und Lösung in zwei Tempi`, () => {
    const g = play(index);
    const key = 'tedris.high2.' + index;
    assert.equal(g.s.name, name);
    assert.equal(g.s.remaining, 4);
    assert.equal(g.recordKey(), key.slice('tedris.'.length));
    const initial = structuredClone(g.s);
    for (let n = 0; n < 4; n++) drop(g);
    checkEnd(g, 'Steine verbraucht!');
    assert.equal(g.s.remaining, 0);
    assert.ok(!g.s.active && !g.s.record && !g.s.fulfilled);
    assert.equal(g.saved[key], undefined);

    g.use('again');
    assert.deepEqual(g.s, initial);
    solve(g, index, 80);
    checkEnd(g, 'Auftrag erfüllt!');
    assert.ok(g.s.record);
    const high = g.s.points;
    assert.equal(g.saved[key], high);
    assert.equal(g.saved['tedris.high0'], 222);
    assert.equal(g.saved['tedris.high1'], 333);

    g.use('menu');
    assert.equal(g.s.finishText, '');
    g.use('play');
    assert.equal(g.s.high, high);
    solve(g, index, 420);
    assert.equal(g.saved[key], Math.max(high, g.s.points));
  });
}

test('Reserve · zweiter Tausch ist bis zur Ablage gesperrt', () => {
  const g = play(2);
  aim(g, 'H');
  const swapped = structuredClone(g.s);
  g.use('hold');
  assert.deepEqual(g.s, swapped);
  drop(g);
  aim(g, 'H');
});

test('Doppelnapf · auch mit der rechten Seite zuerst lösbar', () => {
  const g = play(0);
  for (const x of [6, 1, 3]) { aim(g, [0, x]); drop(g); }
  assert.ok(g.s.fulfilled && g.s.record);
  assert.equal(g.s.targets, 0);
  assert.equal(g.s.remaining, 1);
});

test('Doppelnapf · verstreut abgelegte Steine bringen keinen Rekord', () => {
  const g = play(0);
  for (const x of [3, 0, 5, 4]) { aim(g, [0, x]); drop(g); }
  checkEnd(g, 'Steine verbraucht!');
  assert.equal(g.saved['tedris.high2.0'], undefined);
});

test('Auftragswahl und Rekorde · wieder öffnen, 8 → 1, alte Plätze beibehalten', () => {
  const saved = {'tedris.mode': 2, 'tedris.job': 7};
  names.forEach((_, i) => { saved['tedris.high2.' + i] = 1500 + i; });
  const before = {...saved};
  const g = cabinet(saved);
  assert.equal(g.s.name, 'Tiefenschacht');
  for (let i = 0; i < names.length; i++) {
    g.use('job');
    assert.equal(g.s.mode, 2);
    assert.equal(g.s.jobIndex, i);
    assert.equal(g.s.name, names[i]);
    assert.equal(g.s.high, 1500 + i);
    assert.equal(saved['tedris.job'], i);
  }
  assert.deepEqual(saved, before);
  assert.equal(cabinet(saved).s.name, 'Tiefenschacht');
});

test('Gespeicherten Index einmal lesen und nur Ganzzahlen im gültigen Bereich zulassen', () => {
  for (const value of [null, '', '!', 'null', 'true', '"7"', '[]', '{}', '-1', '1.5', '8', '999', '0', '2', '7']) {
    let reads = 0;
    const g = cabinet({}, {getItem(key) {
      if (key === 'tedris.job') { reads++; return value; }
      return null;
    }});
    assert.equal(reads, 1);
    assert.equal(g.s.jobIndex, value === '7' ? 7 : value === '2' ? 2 : 0, String(value));
  }
});

test('Trotz blockiertem Speicher spielen und eine Runde abschliessen', () => {
  const denied = () => { throw Error('Speicher gesperrt'); };
  const g = cabinet({}, {getItem: denied, setItem: denied});
  g.use('contract');
  g.use('play');
  solve(g, 0, 80);
});

function groundPiece(g) {
  const floor = g.landing(g.s.active).y;
  const distance = floor - g.s.active.y;
  for (let i = 0; i < distance; i++) g.use('soft');
  assert.equal(g.s.active.y, floor);
}

test('Viererfang · letzte Ablage mit Vierer und Bonus kurz vor, bei und nach Ablauf', () => {
  for (const timing of ['kurz vorher', 'genau', 'zu spät']) {
    const g = play(1);
    for (const move of routes[1].slice(0, -1)) { aim(g, move); drop(g); }
    aim(g, routes[1].at(-1));
    if (timing === 'kurz vorher') {
      g.deadline(1);
      g.use('drop');
      assert.equal(g.s.clear.rows.length, 5);
      assert.equal(g.s.clear.bonusRow, 14);
    } else {
      groundPiece(g);
      tick(g, timing === 'genau' ? 484 : 483);
      g.deadline(1);
    }
    g.update(10);
    assert.equal(g.s.elapsed, 60000);
    const late = timing === 'zu spät';
    checkEnd(g, late ? 'Zeit ist um!' : 'Auftrag erfüllt!');
    assert.equal(g.s.bonus, late ? 0 : 1);
    assert.equal(g.s.lines, late ? 3 : 7);
    assert.equal(g.s.fulfilled, !late);
    assert.equal(g.s.record, !late);
    assert.equal(g.saved['tedris.high2.1'], late ? undefined : g.s.points);
    assert.deepEqual(g.fx.filter(([e]) => e === 'fish3'), late ? [] : [['fish3', 4]]);
    assert.equal(g.fx.filter(([e]) => e === 'win' || e === 'end').length, 1);
  }
});

test('Pfotenwechsel · vier Steine mit Reserve bis genau zum Zeitlimit', () => {
  const g = play(2);
  for (const move of routes[2].slice(0, -1)) {
    aim(g, move);
    if (move !== 'H') drop(g);
  }
  assert.equal(g.s.remaining, 1);
  aim(g, routes[2].at(-1));
  groundPiece(g);
  tick(g, 465);
  g.deadline(20);
  g.update(25);
  assert.equal(g.s.elapsed, 60000);
  assert.equal(g.s.remaining, 0);
  assert.ok(g.s.fulfilled);
  checkEnd(g, 'Auftrag erfüllt!');
});

test('Pause während des Reihenabbaus, Ablauf ohne Erfolg und ohne Rekord', () => {
  const g = play(1);
  g.deadline(5);
  g.use('drop');
  g.use('pause');
  const frozen = structuredClone(g.s);
  g.update(80000);
  assert.deepEqual(g.s, frozen);
  g.use('resume');
  g.update(25);
  assert.equal(g.s.lines, 2);
  assert.equal(g.s.targets, 6);
  assert.ok(!g.s.record && !g.s.fulfilled);
  assert.equal(g.saved['tedris.high2.1'], undefined);
  checkEnd(g, 'Zeit ist um!');
});

test('Drei Minuten und Endlos starten leer, nur die kurze Runde läuft ab', () => {
  for (const mode of [0, 1]) {
    const g = play(0, mode);
    assert.equal(g.s.targets, 0);
    g.deadline(5);
    assert.equal(g.s.elapsed, 179995);
    g.update(10);
    if (!mode) { checkEnd(g, 'Zeit ist um!'); continue; }
    assert.equal(g.s.state, 'play');
    assert.equal(g.s.elapsed, 180005);
    for (let n = 0; n < 15 && g.s.state === 'play'; n++) drop(g);
    checkEnd(g, 'Kein Platz mehr!');
    assert.equal(g.s.active, null);
    g.use('again');
    assert.equal(g.s.elapsed, 0);
    assert.equal(g.s.points, 0);
    assert.equal(g.s.state, 'play');
  }
});

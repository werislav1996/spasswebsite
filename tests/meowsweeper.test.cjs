// node --test tests/meowsweeper.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../meowsweeper/engine.js');
require('../meowsweeper/solver.js');
require('../meowsweeper/campaign.js');

test('Kanten, Ecken und diagonale Nachbarn auf rechteckigen Brettern', () => {
  const b = M.board(5, 3, 2);
  assert.deepEqual(b.near[0], [1,5,6]);
  assert.deepEqual(b.near[4], [3,8,9]);
  assert.deepEqual(b.near[13], [7,8,9,12,14]);
  assert.deepEqual(b.near[7], [1,2,3,6,8,11,12,13]);
  const read = M.makeReveal(b, [0,6]);
  assert.equal(read(1), 2);
  assert.equal(read(12), 1);
  assert.equal(read(14), 0);
  assert.equal(read(6), 9);
});

test('alle Zahlen 1 bis 8', () => {
  for (let n = 1; n <= 8; n++) {
    const b = M.board(3,3,n);
    assert.equal(M.makeReveal(b,b.near[4].slice(0,n))(4), n);
  }
});

test('Grenzen für eigene Bretter und ungültige Eingaben', () => {
  const invalid = [[2,9,1],[3,2,1],[3,3,0],[3,3,9],[40,31,1],[41,30,1],[9,6,2.5],[4,5,NaN]];
  for (const dims of invalid) assert.throws(() => M.board(...dims), RangeError);
  assert.ok(M.valid(40,30,1199));
  assert.ok(M.valid(3,3,8));
  assert.throws(() => M.makeReveal(M.board(4,4,2),[1,1]), RangeError);
});

test('jeder mögliche erste Klick ist sicher, auch am Rand und bei extremer Dichte', () => {
  for (const dims of [...M.presets,[3,3,8],[4,4,7],[5,4,16]]) {
    const b = M.board(...dims);
    for (const i of b.cells) {
      const layout = M.place(b,i,M.random(i));
      assert.equal(new Set(layout).size,b.count);
      assert.ok(!layout.includes(i));
      if (b.cells.length - b.count > b.near[i].length)
        assert.ok(!b.near[i].some(j => layout.includes(j)));
    }
  }
});

test('Pfoten starten die Uhr, sperren die Zelle und wählen noch keine Katzen', () => {
  const g = M.round(M.board(4,4,2));
  assert.ok(M.mark(g,0,1000));
  assert.deepEqual(M.open(g,0),[]);
  assert.equal(g.layout,null);
  assert.equal(M.elapsed(g,2200),1200);
  assert.ok(M.mark(g,0,2250));
  M.open(g,0,[1,15],2500);
  assert.equal(M.mark(g,0),false);
  assert.equal(g.flags.size,0);
  assert.equal(M.elapsed(g,3000),2000);
});

test('Flut öffnet nur verbundene Leerflächen samt Zahlenrand und respektiert Pfoten', () => {
  const g = M.round(M.board(5,4,4));
  M.mark(g,15);
  M.open(g,0,[2,7,12,17]);
  assert.equal(g.opened,7);
  assert.equal(g.shown[16],2);
  assert.equal(g.shown[15],-1);
  assert.equal(g.shown[3],-1);
  assert.equal(g.shown[19],-1);
  const layout = g.layout;
  M.open(g,19,[0,1,2,3]);
  assert.equal(layout,g.layout);
  assert.equal(g.status,'playing');
  M.mark(g,15);
  M.open(g,15);
  assert.equal(g.status,'won');
});

test('Chording braucht die passende Zahl und markiert beim Sieg alle Katzen', () => {
  const g = M.round(M.board(3,3,1));
  M.open(g,4,[0],100);
  assert.deepEqual(M.open(g,4),[]);
  M.mark(g,0);
  assert.equal(M.open(g,4,null,900).length,7);
  assert.equal(g.status,'won');
  assert.equal(M.elapsed(g,5000),800);
  assert.deepEqual([...g.flags],[0]);
  assert.equal(M.mark(g,0),false);
  const h = M.round(M.board(3,3,1));
  M.open(h,0,[8]);
  assert.equal(h.status,'won');
  assert.deepEqual([...h.flags],[8]);
});

test('falsche Pfote mit Chord und direktes Öffnen enden in einer Niederlage', () => {
  for (const chord of [false,true]) {
    const g = M.round(M.board(3,3,1));
    M.open(g,4,[0],300);
    if (chord) M.mark(g,8);
    M.open(g,chord ? 4 : 0,null,2300);
    assert.equal(g.hit,0);
    assert.equal(g.status,'lost');
    assert.equal(g.flags.has(8),chord);
    assert.equal(M.elapsed(g,9000),2000);
    assert.deepEqual(M.open(g,1),[]);
    assert.equal(M.mark(g,1),false);
  }
});

test('Löcher in der Maske sind weder Nachbarn noch Spielfelder', () => {
  const b = M.board(4,3,1,['.##.','##.#','.###']);
  assert.deepEqual(b.near[5],[1,2,4,9,10]);
  assert.equal(b.near[6],null);
  const g = M.round(b,5);
  assert.equal(M.mark(g,5),false);
  assert.equal(M.mark(g,6),false);
  assert.deepEqual(M.open(g,7),[]);
  M.open(g,5,[7]);
  assert.equal(g.shown[6],-1);
  assert.equal(g.shown[11],-1); // the numbered boundary stops the flood
  assert.deepEqual(M.open(g,11),[11]);
  assert.equal(g.opened,b.cells.length - 1);
  assert.equal(g.status,'won');
});

test('mehrdeutiger Start wird abgelehnt, keine Erkundung verdeckter Felder', () => {
  const b = M.board(3,3,1);
  let calls = 0;
  assert.equal(M.solve(b,4,i => { calls++; assert.equal(i,4); return 1; }),false);
  assert.equal(calls,1);
  const g = M.round(b);
  M.open(g,4,[1]);
  M.mark(g,0);
  assert.equal(M.hint(b,g.shown,g.flags),undefined);
});

test('echte Teilmengen, überlappende Gruppen und globale Restzahl', () => {
  // Synthetic visible frontiers isolate the three deduction rules.
  function moves(near,count,shown) {
    const b = {cells:shown.map((_,i)=>i),near,count};
    return M.infer(b,shown,new Set());
  }
  const subset = moves([[2,3],[2,3,4]],2,[1,1,-1,-1,-1,-1,-1]);
  assert.ok(subset.some(m => m.at === 4 && !m.cat && m.type === 'subset'));
  const overlap = moves([[2,3,4],[3,4,5]],3,[2,1,-1,-1,-1,-1,-1,-1]);
  assert.ok(overlap.some(m => m.at === 2 && m.cat && m.type === 'overlap'));
  assert.ok(overlap.some(m => m.at === 5 && !m.cat));
  const rest = moves([[1,2]],1,[1,-1,-1,-1]);
  assert.ok(rest.some(m => m.at === 3 && !m.cat && m.type === 'total'));
});

test('Hinweise bleiben sicher, selbst wenn alle Pfoten falsch gesetzt sind', () => {
  const b = M.board(4,3,1);
  const shown = [1,1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1];
  const next = M.hint(b,shown,new Set([2,3,6,7,8,9,10,11]));
  assert.ok(!next.cat);
  assert.ok(![4,5].includes(next.at));
});

test('jede Folgerung gilt für alle mit den sichtbaren Zahlen vereinbaren Belegungen', () => {
  const b = M.board(3,3,2);
  const cases = [];
  for (let i=0; i<8; i++) for (let j=i+1; j<9; j++) {
    const reveal = M.makeReveal(b,[i,j]);
    cases.push(b.cells.map(reveal));
  }
  // Enumerate all pairs of hidden cats and all subsets of visible safe cells.
  // Group indistinguishable positions before comparing with the deductions.
  const worlds = new Map();
  for (const layout of cases) {
    const safe = b.cells.filter(i => layout[i] !== 9);
    for (let mask=1; mask<128; mask++) {
      const shown = Array(9).fill(-1);
      for (const [k,i] of safe.entries()) if (mask & (1<<k)) shown[i] = layout[i];
      const key = shown.join(',');
      if (!worlds.has(key)) worlds.set(key,{shown,possible:[]});
      worlds.get(key).possible.push(layout);
    }
  }
  for (const {shown,possible} of worlds.values()) {
    for (const move of M.infer(b,shown,new Set())) {
      assert.equal(shown[move.at],-1);
      assert.ok(possible.every(layout => (layout[move.at] === 9) === move.cat));
    }
  }
});

test('logische Generierung und Replay in allen Standardgrössen', () => {
  for (const dims of M.presets) {
    const b = M.board(...dims);
    for (const start of [0,b.w+2,b.cells.length-1]) {
      const layout = M.generate(b,start,'Prüfung' + start);
      assert.ok(layout);
      assert.ok(M.solve(b,start,M.makeReveal(b,layout)));
    }
  }
  assert.equal(M.generate(M.board(3,3,7),4,'unlösbar',5),null);
});

test('alle 30 Kampagnen sind einzeln mit sichtbaren Hinweisen bis zum Sieg spielbar', () => {
  assert.equal(M.campaign.length,30);
  assert.equal(new Set(M.campaign).size,30);
  for (let index = 0; index < 30; index++) {
    const {b,start,layout,name} = M.puzzle(index);
    assert.ok(b.near[start] && !layout.includes(start),name);
    assert.ok(M.solve(b,start,M.makeReveal(b,layout)),name);
    const g = M.round(b,start);
    M.open(g,start,layout);
    assert.equal(g.status,'playing');
    while (g.status === 'playing') {
      const move = M.hint(b,g.shown,g.flags);
      assert.ok(move && !move.cat,name);
      assert.ok(M.open(g,move.at).length,name);
    }
    assert.equal(g.status,'won',name);
  }
});

test('Tagesrätsel sind reproduzierbar, kalenderabhängig und bewiesen lösbar', () => {
  const unique = new Set();
  for (let d=1; d<=31; d++) {
    const key = M.dateKey(new Date(2026,11,d,0,1));
    assert.equal(key,M.dateKey(new Date(2026,11,d,23,59)));
    const {b,start,seed} = M.daily(key);
    const layout = M.generate(b,start,seed);
    assert.deepEqual(layout,M.generate(b,start,seed));
    assert.ok(M.solve(b,start,M.makeReveal(b,layout)));
    unique.add(layout.join(','));
  }
  assert.equal(unique.size,31);
});

test('Erfolgsserie läuft bis heute oder gestern, auch über den Jahreswechsel', () => {
  const days = {'2026-12-30':100,'2026-12-31':400,'2027-01-01':100};
  assert.equal(M.streak(days,new Date(2027,0,1)),3);
  assert.equal(M.streak(days,new Date(2027,0,2)),3);
  assert.equal(M.streak(days,new Date(2027,0,3)),0);
});

test('JSON-Speichern und Fortsetzen bewahrt Start, Pfoten, Zeit und unveränderte Belegung', () => {
  const {b,start,layout} = M.puzzle(0);
  const g = M.round(b,start);
  M.mark(g,layout[0],10);
  const pre = M.restore(b,start,M.snapshot(g,15),55);
  assert.equal(pre.layout,null);
  assert.equal(M.elapsed(pre,60),10);
  M.open(g,start,layout,2000);
  const save = JSON.parse(JSON.stringify(M.snapshot(g,2100)));
  const copy = M.restore(b,start,save,11100);
  assert.deepEqual(copy.shown,g.shown);
  assert.deepEqual(copy.flags,g.flags);
  assert.deepEqual(copy.layout,g.layout);
  assert.ok(Object.isFrozen(copy.layout));
  assert.equal(M.elapsed(copy,11200),2190);
  copy.flags.clear();
  M.open(copy,layout[0]);
  assert.equal(copy.status,'lost');
  assert.equal(M.restore(b,start,{...save,layout:[2]}).status,'ready');
});

test('8×8 ab Feld 27 bringt verschiedene, vollständig bewiesene dichte Bretter', () => {
  for (const count of [22,30,42]) {
    const b = M.board(8,8,count), layouts = new Set();
    for (let seed=0; seed<50; seed++) {
      const layout = M.generate(b,27,seed);
      assert.ok(layout && M.solve(b,27,M.makeReveal(b,layout)));
      layouts.add(layout.slice().sort((a,b)=>a-b).join(','));
    }
    console.log(count, layouts.size, 'verschiedene Felder');
    assert.ok(layouts.size >= 30);
  }
  assert.equal(M.generate(M.board(3,3,7),4,'Mitte'),null);
});

test('Optionale Fragezeichen lassen sich speichern und ohne Entfernen öffnen', () => {
  const b=M.board(5,5,2), g=M.round(b,null);
  M.mark(g,2,0,true);
  assert.ok(g.flags.has(2));
  M.mark(g,2,0,true);
  assert.equal(g.flags.size,0);
  const copy=M.restore(b,null,M.snapshot(g,50),50);
  assert.ok(copy.questions.has(2));
  M.mark(copy,2,50,true);
  assert.equal(copy.questions.size,0);
  assert.equal(copy.flags.size,0);
  M.open(g,2,[1,4],100);
  assert.equal(g.shown[2],1);
  assert.equal(g.questions.size,0);
});

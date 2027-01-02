const {test} = require('node:test');
const assert = require('node:assert/strict');
const {load} = require('./tedris-game.cjs');

// Die echten Canvas-Aufrufe aufzeichnen. Die Testaufbauten beschreiben
// Gitter vor dem Zug, alle Kollisionen und Schnitte berechnet das Spiel.
function board(reduced = false) {
  const calls = [], sounds = [];
  const context = new Proxy({createLinearGradient: () => ({addColorStop() {}})}, {
    get(target, key) { return target[key] ?? ((...args) => calls.push([key, ...args])); }
  });
  const g = load({context, reduced, sfx: (...args) => sounds.push(args), api: `{
    use, start, shift, update, landing, legal, below, squares, field, drawStack, drawTrail, drawImpact,
    turn() { drawTurn(active) },
    support() { drawSupport(active) },
    empty(id) {
      mode=1; start(); spawn(id); fish=null;
    },
    trap() {
      const cells=squares(active);
      for(let y=0;y<5;y++)for(let x=0;x<W;x++)
        if(!cells.some(([i,j])=>i===x&&j===y))grid[y][x]={id:0}
    },
    rows(indices, thirdFish) {
      shapes.forEach(s => s.paw = 'paw-' + s.code);
      mode=2; start(); grid=blank(); spawn(0); use('rot');
      for(const y of indices)for(let x=0;x<W;x++)if(x!==4)grid[y][x]={id:3};
      storePiece({id:1,r:0,x:6,y:8});
      for(const y of [9,12,14])grid[y].gaps=[3];
      caught=thirdFish?2:0; fish=thirdFish?{x:4,y:11}:null;
    },
    get s(){ return {active,grid,clear,ground,resets,gameTime,flash,fallTrail,turnLight,
      size,lines,points,bonus,pieceSerial,targets:targets(),next:queue[0]} }
  }`});
  g.draw = fn => { calls.length = 0; fn(); };
  g.calls = method => calls.filter(c => c[0] === method).map(c => c.slice(1));
  g.sounds = sounds;
  return g;
}

test('Sieben Formen · beide Wände, Boden, Drehungen und gezeichnete Landekontur', () => {
  const g = board(), size = g.s.size;
  for (let id=0; id<7; id++) for (const dir of [-1,1]) {
    g.empty(id);
    for (let r=0; r<4; r++) {
      while (g.shift(dir)) {}
      const before = g.s.active;
      assert.ok(g.squares(before).some(([x]) => x === (dir<0 ? 0 : 9)));
      g.use(dir<0 ? 'rot' : 'ccw');
      assert.equal(g.s.active.r, (before.r + (dir<0 ? 1 : 3)) % 4);
      assert.ok(g.legal(g.s.active));
      g.draw(() => g.field(0));
      const ghost = g.landing(g.s.active);
      assert.ok(!g.below(ghost));
      assert.deepEqual(g.calls('strokeRect').map(([x,y]) => [(x-3)/size,(y-3)/size]), g.squares(ghost));
    }
    while (g.below(g.s.active)) g.use('soft');
    const floor = g.s.active;
    g.use('rot');
    assert.equal(g.s.active.r, (floor.r+1)%4);
    assert.ok(g.legal(g.s.active));
    const target = g.landing(g.s.active);
    g.use('drop');
    assert.deepEqual(g.s.flash.p, target);
    for (const [x,y] of g.squares(target)) assert.equal(g.s.grid[y][x].p, g.s.flash.p);
  }
});

test('Nur gestützte Kanten leuchten, beim Abrutschen verschwindet die Anzeige', () => {
  const g = board(), s = g.s.size;
  for (const id of [2,3]) {
    g.empty(id);
    if (id === 3) g.use('rot');
    while (g.below(g.s.active)) g.use('soft');
    g.update(100);
    g.draw(g.support);
    assert.equal(g.calls('roundRect').length, 1);
    assert.equal(g.calls('roundRect')[0][1], (15-.09)*s);
  }
  g.empty(2);
  g.s.grid[13][3] = {id:0};
  while (g.below(g.s.active)) g.use('soft');
  g.update(310);
  g.draw(g.support);
  assert.equal(g.calls('roundRect').length, 1);
  g.use('right');
  assert.ok(g.below(g.s.active));
  assert.equal(g.s.ground, 0);
  g.draw(g.support);
  assert.deepEqual(g.calls('roundRect'), []);
});

test('485 ms Bodenzeit und zehn Rücksetzungen, danach noch beweglich bis zum Einrasten', () => {
  const g = board();
  g.empty(1);
  while (g.below(g.s.active)) g.use('soft');
  for (let n=0;n<10;n++) {
    g.update(430);
    g.use(n%2 ? 'left' : 'right');
    assert.equal(g.s.ground, 0);
  }
  g.update(484);
  g.use('right');
  assert.equal(g.s.active.x, 5);
  assert.equal(g.s.resets, 10);
  assert.equal(g.s.ground, 484);
  assert.ok(!g.sounds.some(([k]) => k==='land'));
  g.update(1);
  assert.deepEqual(g.sounds.filter(([k]) => k==='land'), [['land',0]]);
  assert.equal(g.s.flash.p.x, 5);
});

test('Lichtsaum nur nach gültiger Drehung und nur auf freier Fläche, Pause und Neustart', () => {
  const g = board();
  g.empty(2); g.trap();
  const blocked = {...g.s.active};
  g.use('rot');
  assert.deepEqual(g.s.active, blocked);
  assert.equal(g.s.turnLight, null);
  assert.ok(!g.sounds.some(([k]) => k==='rotate'));
  for (const dir of [-1,1]) {
    g.empty(2);
    g.use(dir>0 ? 'rot' : 'ccw');
    const p = g.s.active;
    g.s.grid[0][p.x-1] = {id:4};
    assert.equal(g.s.turnLight.dir, dir);
    g.update(55);
    g.draw(g.turn);
    assert.ok(g.calls('stroke').length && g.calls('rect').length);
    for (const [x,y] of g.calls('rect')) {
      assert.equal(g.s.grid[y+p.y][x+p.x], null);
      assert.ok(!g.squares(p).some(([a,b]) => a===x+p.x && b===y+p.y));
    }
    g.use('pause'); g.update(500); g.use('resume');
    assert.equal(g.s.gameTime, 55);
    g.update(20); g.draw(g.turn);
    assert.deepEqual(g.calls('stroke'), []);
  }
  g.use('rot'); g.start();
  assert.equal(g.s.turnLight, null);
});

test('Abwurfspur endet je Spalte an der tatsächlichen T-Unterkante und blockiert den Nachfolger nie', () => {
  const g = board(), s = g.s.size;
  g.empty(2);
  const next = g.s.next;
  g.use('drop');
  assert.equal(g.s.active.id, next);
  const x = g.s.active.x;
  g.use('left');
  assert.equal(g.s.active.x, x-1);
  assert.deepEqual(g.sounds.filter(([k]) => k==='land'), [['land',13]]);
  g.update(70); g.draw(g.drawTrail);
  assert.deepEqual(g.calls('fillRect').filter(a => a[2]>s/2)
    .map(([x,y,w,h]) => [Math.floor(x/s),(y+h)/s]), [[3,14],[4,15],[5,14]]);
  g.draw(g.drawImpact);
  assert.equal(g.calls('roundRect').length, 6);
  g.update(40); g.draw(g.drawTrail);
  assert.deepEqual(g.calls('fillRect'), []);
  g.start();
  assert.ok(!g.s.flash && !g.s.fallTrail);
});

test('Getrennte Reihen mit und ohne Bonus · ganze Fotos, Pfoten und Gold folgen dem Gitter', () => {
  for (const extra of [false,true]) {
    const g = board(), s = g.s.size;
    g.rows([11,13], extra);
    const intact = g.s.grid[8][6].p, first = g.s.grid[9], middle = g.s.grid[12];
    const next = g.s.next, serial = g.s.pieceSerial;
    g.use('drop');
    assert.deepEqual(g.s.clear.rows, extra ? [11,13,14] : [11,13]);
    assert.equal(g.s.clear.bonusRow, extra ? 14 : -1);
    g.draw(g.drawStack);
    assert.equal(g.calls('drawImage').filter(([tex]) => tex==='I').length, 1);
    assert.equal(g.calls('strokeRect').length, Number(extra));
    g.update(171.5); // Halber Fallweg
    g.draw(g.drawStack);
    const photos = g.calls('drawImage');
    assert.equal(photos.filter(([tex]) => tex==='O').length, 1);
    assert.ok(!photos.some(([tex]) => tex==='I'));
    assert.deepEqual(photos.filter(([tex]) => tex==='paw-I').map(a => a[2]/s), extra ? [13] : [12.5,14]);
    const dy = extra ? 3 : 2;
    assert.ok(g.calls('translate').some(([x,y]) => x===7*s && y===(9+dy/2)*s));
    assert.ok(g.calls('roundRect').some(([x,y]) => x===3*s+3 && y===(9+dy/2)*s+3));
    assert.equal(intact.y, 8);
    assert.equal(g.s.grid[9], first);
    g.update(63.5);
    assert.equal(g.s.clear, null);
    assert.equal(g.s.active.id, next);
    assert.equal(g.s.pieceSerial, serial+1);
    assert.equal(g.s.grid[9+dy], first);
    assert.equal(g.s.grid[11+dy], middle);
    assert.equal(g.s.grid[11+dy][4].p, null);
    assert.equal(intact.y, 8+dy);
    assert.equal(g.s.grid[8+dy][6].p, intact);
    assert.equal(g.s.targets, extra ? 2 : 3);
    assert.equal(g.s.bonus, Number(extra));
    g.update(20);
    assert.equal(intact.y, 8+dy);
    assert.equal(g.s.pieceSerial, serial+1);
  }
});

test('Eine bis vier Reihen · reduzierte Bewegung markiert statisch bis zum einmaligen Abbau', () => {
  for (let n=1; n<=4; n++) {
    const g = board(true);
    g.rows([14,13,12,11].slice(0,n), false);
    g.use('drop');
    g.draw(g.drawTrail);
    assert.equal(g.calls('fillRect').length, 0);
    g.update(234); g.draw(g.drawStack);
    assert.equal(g.calls('roundRect').filter(a => a[2]===10*g.s.size && a[3]===g.s.size).length, n);
    assert.deepEqual(g.sounds.filter(([k]) => k==='clear'), [['clear',n]]);
    g.update(1);
    assert.equal(g.s.clear, null);
    assert.equal(g.s.lines, n);
  }
});

test('Partikel und Teds Reaktionen ändern keine spätere Steinfolge', () => {
  function sequence(reduced) {
    let seed = 1;
    const g = load({reduced, random: () => (seed=seed*16807%2147483647)/2147483647, api: `{
      run() {
        use('endless'); use('play');
        const ids=[];
        for(let i=0;i<35;i++){
          ids.push(active.id); use('drop'); grid=blank(); fish=null;
        }
        return ids
      }
    }`});
    return g.run();
  }
  assert.deepEqual(sequence(true), sequence(false));
});

test('Modern hat eigene Rekorde, T-Spin und Serienbonus für schwere Reihen',()=>{
  const g=load({api:`{
    use, start, recordKey, spin, spinPocket,
    mode:()=>mode,
    trapped(){
      grid=blank();active={id:2,x:3,y:8,r:0};rotated=true;
      for(const [x,y] of [[3,7],[5,7],[3,9]])grid[y][x]={id:0};
      return spinPocket(active)
    },
    clearFour(){
      grid=blank();active={id:0,r:1,x:4,y:H-4};fish=null;
      for(let y=H-4;y<H;y++)for(let x=0;x<W;x++)if(x!==4)grid[y][x]={id:1};
      let before=points;lock();removeRows();return points-before
    },
    roundTrip(id){
      active={id,r:0,x:3,y:4};grid=blank();
      for(let k=0;k<4;k++)spin(1);
      return [active.r,active.x,active.y];
    }
  }`});
  g.use('modern');g.start();assert.equal(g.mode(),3);assert.equal(g.recordKey(),'high3');
  for(let id=0;id<7;id++)assert.deepEqual(g.roundTrip(id),[0,3,4]);
  assert.ok(g.trapped());assert.equal(g.clearFour(),900);assert.equal(g.clearFour(),1405);
});

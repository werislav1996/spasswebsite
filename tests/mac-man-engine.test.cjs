const assert = require('node:assert/strict');
const test = require('node:test');
const src = require('node:fs').readFileSync(require('node:path').join(__dirname,'../mac-man/index.html'),'utf8');
const box = {};
require('node:vm').runInNewContext(src.slice(src.indexOf('/* MAC MAN —'),src.indexOf('/* SUCHANKER: DARSTELLUNG')),box);
const M = box.MacManEngine;
const cell = 1 / M.CONFIG.playerSpeed;
const key = (x,y) => x+','+y;
function place(a,x,y,dir='left') {
  Object.assign(a,{x,y,_cx:x,_cy:y,_tx:x,_ty:y,_moving:false,_progress:0,dir,planned:null});
}
function setup(options) {
  const events = [];
  const g = M.create({seed:13,...options,onEvent:e=>events.push(e)});
  const s = g.start();
  return {g,s,p:s.player,events};
}
const tunnels = [[0,5,'left',18,5],[0,13,'left',18,13],[4,0,'up',4,18]];
test('Drive-in – beidseits der Naht zweimal wenden, erst an der Zielkachel werten',()=>{
  for (const [x,y,dir,tx,ty] of tunnels) for (const f of [.49,.51]) {
    const {g,s,p,events}=setup({mapIndex:1});
    place(p,x,y,dir);
    g.setDirection(dir);
    g.step(f*cell);
    const here = {x:p.x,y:p.y};
    g.setDirection(M.DIRS[dir].opposite);
    g.step(.03*cell);
    assert.ok(Math.abs(g.separation(here,p)-.03)<1e-8);
    g.setDirection(dir);
    g.step(.03*cell);
    assert.ok(g.separation(here,p)<1e-8);
    assert.equal(s.burgersEaten,0);
    g.step((1-f)*cell);
    assert.deepEqual([p.x,p.y],[tx,ty]);
    assert.equal(events.filter(e=>e.type==='burger').length,1);
    assert.equal(s.burgersEaten,1);
  }
});
test('Offene Ränder – Kontakt bei 0.61, Schutz und Erholung genau einmal',()=>{
  for (const [x,y,dir,tx,ty] of tunnels) for (const power of [0,3]) {
    const {g,s,p,events}=setup({mapIndex:1});
    place(p,x,y,dir);
    const cat = s.cats[0];
    place(cat,tx,ty,M.DIRS[dir].opposite);
    cat.respawnLeft=0;
    s.powerLeft=power;
    g.setDirection(dir);
    g.step(.04);
    assert.equal(s.lives,3);
    assert.equal(s.catsBonked,0);
    g.step(.02);
    const hits=events.filter(e=>e.type===(power?'cat':'hurt'));
    assert.equal(hits.length,1);
    assert.ok(g.separation(hits[0],{x,y})<.9);
    assert.equal(s.lives,power?3:2);
    assert.equal(s.score,power?200:0);
    if (power) {
      assert.ok(cat.respawnLeft>2.4);
      assert.deepEqual([cat.x,cat.y],[8,9]);
    } else {
      assert.ok(p.invulnerable>1.9);
      assert.equal(p.y,17);
      assert.ok(s.cats.every(c=>c.respawnLeft>0));
    }
    g.step(.5);
    assert.equal(events.filter(e=>['hurt','cat'].includes(e.type)).length,1);
  }
  const {g}=setup({mapIndex:1});
  assert.equal(g.distancesFrom(0,5).get('17,5'),2);
  assert.ok(g.separation({x:-.3,y:4},{x:18.3,y:4})>18);
});
test('Kurve früh vormerken, am letzten freien Feld ankündigen und direkt umkehren',()=>{
  const {g,p}=setup({mapIndex:0});
  g.step(.2*cell);
  g.setDirection('up');
  assert.equal(p.planned,null);
  g.step(2.5*cell);
  assert.equal(p.planned,'up');
  g.step(.6*cell);
  assert.equal(p.dir,'up');
  assert.equal(p.x,6);
  g.setDirection('down');
  assert.equal(p.dir,'down');
  g.step(.3*cell);
  assert.equal(p.y,17);
});


// Isolierte Routenprüfung. Für die sechs echten Siege mit aktiven Katzen
// siehe mac-man-routes.test.cjs. Hier bleiben sie in ihrer Startpause.
function isolated(shiftId) {
  const run=setup({shiftId});
  for (const cat of run.s.cats) cat.respawnLeft=61;
  return run;
}
function walk({g,p,s}, to) {
  let steps=0;
  while (p.x!==to[0] || p.y!==to[1]) {
    assert.equal(s.mode,'playing');
    const d=g.distancesFrom(...to);
    const choices=g.available(p.x,p.y);
    const dir=['left','right','up','down'].find(dir=>{
      if (!choices.includes(dir)) return false;
      const n=g.neighbour(p.x,p.y,dir);
      return d.get(key(n.x,n.y))===d.get(key(p.x,p.y))-1;
    });
    assert.ok(dir,'Kein Weg zu '+to);
    g.setDirection(dir);
    g.step(cell);
    assert.ok(++steps<100);
  }
  return steps;
}
const home=[9,17], west=[1,1], east=[17,1], middle=[9,7];
test('Grundrisse, vollständige Erreichbarkeit, Startbelegung und Tunnelpaare',()=>{
  for (const [id,n,pairs,powers] of [
    ['markthalle',175,0,['4,5','14,5','1,13','17,13']],
    ['kuehlhaus',187,1,['3,3','15,3','5,13','13,13']],
    ['nachtschalter',176,2,['1,3','17,3','4,11','14,11']]
  ]) {
    const {g,s}=setup({shiftId:id});
    assert.equal(s.map.length,19);
    const d=g.distancesFrom(...home);
    assert.equal(d.size,n);
    assert.equal(s.map.join('').match(/[.o]/g).length,n-4);
    assert.equal(s.map[9].slice(8,11),'123');
    assert.equal(s.map[17][9],'P');
    let openings=0;
    for(let y=0;y<19;y++) {
      assert.equal(s.map[y].length,19);
      for(let x=0;x<19;x++){
        assert.equal(d.has(key(x,y)),s.map[y][x]!=='#');
        if ((x===0 || x===18 || y===0 || y===18) && d.has(key(x,y))) openings++;
      }
    }
    assert.equal(openings,2*pairs);
    assert.deepEqual([...s.pellets].filter(([,v])=>v==='power').map(([k])=>k),powers);
    assert.equal(s.remaining,60);
    assert.equal(s.lives,3);
  }
});
test('Markthalle – alle Reihenfolgen, 136 Schritte und drei eindeutige Quittungen',()=>{
  for(const a of [west,east,middle]) for(const b of [west,east,middle]) {
    if(a===b) continue;
    const c=[west,east,middle].find(q=>q!==a && q!==b);
    const run=isolated('markthalle'), {g,s,events}=run;
    const start=g.distancesFrom(...home);
    assert.deepEqual([west,east,middle].map(q=>start.get(key(...q))),[24,24,20]);
    assert.equal([a,home,b,home,c,home].reduce((n,q)=>n+walk(run,q),0),136);
    assert.equal(s.mode,'won');
    g.step(10);
    assert.equal(new Set(events.filter(e=>e.type==='delivery').map(e=>e.index)).size,3);
    assert.equal(events.filter(e=>e.type==='delivery').length,3);
    assert.equal(events.filter(e=>e.type==='end').length,1);
  }
});
const plates=[[3,9],[15,9]], gates=[[9,5],[9,13]];
test('Kühlhaus – 64/56 Schritte, gleiches Wegenetz für Tor, Befehle und Wegsuche',()=>{
  for(const first of [0,1]){
    const run=isolated('kuehlhaus'), {g,s}=run;
    let steps=0;
    for (const i of [first,1-first]){
      const closed=gates[1-i];
      const openField=g.distancesFrom(...home);
      const old=s.pellets.get(key(...closed));
      steps+=walk(run,plates[i]);
      const field=g.distancesFrom(...home);
      assert.notEqual(openField,field);
      assert.equal(field.size,186);
      assert.equal([...field.keys()].filter(k=>/[.o]/.test(s.map[k.split(',')[1]][k.split(',')[0]])).length,182);
      assert.equal(field.has(key(...closed)),false);
      assert.equal(g.distancesFrom(...closed).size,0);
      assert.equal(g.available(8,closed[1]).includes('right'),false);
      assert.equal(s.task.gates[1-i],'closing');
      steps+=walk(run,gates[i]);
      assert.equal(s.task.gates[1-i],'closed');
      assert.equal(s.pellets.get(key(...closed)),old);
      assert.equal(s.pellets.has(key(...gates[i])),false);
      assert.equal(s.task.active,null);
    }
    steps+=walk(run,[17,1]);
    assert.equal(steps,first===0?64:56);
    assert.equal(s.mode,'won');
  }
});
test('Bestätigte Platte erhält laufenden Auftrag und Torstellung, auch bei Pause',()=>{
  const run=isolated('kuehlhaus'),{g,s,events}=run;
  for(const q of [plates[0],gates[0],plates[1],plates[0]]) walk(run,q);
  assert.equal(s.task.active,1);
  assert.deepEqual([...s.task.confirmed],[0]);
  const snapshot=JSON.stringify(s);
  g.pause(); g.step(3); g.resume();
  assert.equal(JSON.stringify(s),snapshot);
  walk(run,gates[1]);
  walk(run,plates[0]);
  assert.deepEqual([...s.task.gates],['closed','open']);
  assert.equal(events.filter(e=>e.type==='gate').length,2);
});
test('Ziel einer laufenden Katzenbewegung bleibt bis zum Austritt reserviert',()=>{
  const {g,s}=setup({shiftId:'kuehlhaus',variant:1,seed:29});
  for (let i=0;i<6;i++) for (const dir of ['left','right']) {g.setDirection(dir);g.step(cell);}
  for(const [dir,n] of [['left',2],['up',2],['left',2],['up',4],['left',2],['up',2]]){
    g.setDirection(dir); g.step(n*cell);
  }
  const c=s.cats[1];
  assert.deepEqual([c._tx,c._ty],gates[1]);
  assert.equal(g.isWalkable(...gates[1]),false);
  g.step(.46);
  assert.deepEqual([c._cx,c._cy],gates[1]);
  assert.equal(s.task.gates[1],'closing');
  g.step(.25);
  assert.equal(s.task.gates[1],'closed');
  assert.notEqual(c._cx,9);
  assert.equal(s.lives,3);
});
test('Nachtschalter – beide Reihenfolgen in 71 Schritten mit Schlussbon',()=>{
  const tasks=[[[1,13],[0,7],[18,7],[9,11]],[[17,13],[9,18],[9,0],[9,11]]];
  for(const first of [0,1]){
    const run=isolated('nachtschalter');
    let n=0;
    for(const q of [...tasks[first],...tasks[1-first]]) n+=walk(run,q);
    assert.equal(run.s.mode,'playing');
    assert.equal(run.s.task.delivered.length,2);
    n+=walk(run,home);
    assert.equal(n,71);
    assert.equal(run.s.mode,'won');
  }
});
test('Falscher Tunnel, verfrühte Abgabe und abgebrochene Passage geben keinen Stempel',()=>{
  const run=isolated('nachtschalter'),{g,s,p,events}=run;
  for(const q of [[1,13],[9,18],[9,0],[9,11],[0,7]]) walk(run,q);
  assert.equal(s.task.carrying,0);
  assert.ok(events.filter(e=>e.type==='missing').length>=2);
  g.setDirection('left'); g.step(.55*cell);
  g.setDirection('right'); g.step(.55*cell);
  assert.equal(p.x,0);
  assert.equal(s.task.stamped,false);
  g.setDirection('left'); g.step(.99*cell);
  assert.equal(s.task.stamped,false);
  g.step(.01*cell);
  assert.equal(s.task.stamped,true);
  walk(run,[0,7]);
  assert.equal(events.filter(e=>e.type==='stamp').length,1);
  walk(run,[9,11]);
  assert.equal(s.task.delivered.length,1);
});
test('Letzte Lieferung am Zeitlimit gewinnt, einen Tick später ist sie zu spät',()=>{
  for(const late of [false,true]){
    const run=isolated('markthalle'),{g,s,events}=run;
    for(const q of [west,home,east,home,middle,[8,17]]) walk(run,q);
    s.remaining=cell-(late?1/120:0);
    s.elapsed=60-s.remaining;
    g.setDirection('right');g.step(.5);g.step(1);
    assert.equal(s.mode,late?'timeup':'won');
    assert.equal(events.filter(e=>e.type==='end').length,1);
    assert.equal(events.filter(e=>e.type==='delivery').length,late?2:3);
    assert.ok(Math.abs(s.elapsed-60)<1e-8);
  }
});
test('Drive-in – Jäger nimmt die Abkürzung, Chaot streut bei Tunnelnähe',()=>{
  for (const [index,dir] of [[0,'left'],[2,'right']]){
    const {g,s,p}=setup({mapIndex:1,seed:123456});
    place(p,18,13,'right');
    const c=s.cats[index];
    place(c,1,13,'down');
    c.respawnLeft=0;
    g.setDirection('right');
    g.step(1/120);
    assert.equal(c.dir,dir);
  }
});
test('Zwei Eröffnungen, frühe Abfängerabsicht und identischer Neustart',()=>{
  for(const variant of [0,1]){
    const {g,s}=setup({shiftId:'markthalle',variant,seed:variant?29:13});
    g.step(1);
    assert.equal(s.cats[0].dir,variant?'right':'left');
    g.step(3);
    const c=s.cats[1];
    assert.equal(c.planned,'left');
    const trace=JSON.stringify(s.cats);
    g.step(.16);
    assert.equal(c.dir,'left');
    g.reset();g.start();g.step(4);
    assert.equal(JSON.stringify(g.getState().cats),trace);
  }
});


test('Kühlhaus – bestätigter Nordkreis überlebt einen echten Treffer',()=>{
  const run=setup({shiftId:'kuehlhaus'}),{s,g,p}=run;
  walk(run,plates[0]);
  walk(run,gates[0]);
  assert.deepEqual([...s.task.confirmed],[0]);
  g.setDirection('left');
  while (s.mode==='playing' && s.lives===3) g.step(1/120);
  assert.equal(s.lives,2);
  assert.deepEqual([p.x,p.y],home);
  assert.deepEqual([...s.task.confirmed],[0]);
  assert.deepEqual([...s.task.gates],['open','closed']);
  assert.equal(g.distancesFrom(...home).size,186);
});
test('Ein leerer Burgervorrat beendet nur eine Sammelrunde',()=>{
  for(const id of M.SHIFTS){
    const {g,s}=setup({shiftId:id});
    s.pellets.clear();
    s.pellets.set('8,17','burger');
    g.step(cell);
    assert.equal(s.pellets.size,0);
    assert.equal(s.mode,'playing');
    assert.equal(s.task.delivered.length,0);
    assert.equal(s.task.confirmed.length,0);
  }
});

test('Endlos – vier Katzen, Verdopplung und Weitergabe von Leben und Punkten', () => {
  for (const mapIndex of [0, 1]) {
    const {g, s, p, events} = setup({series:true, mapIndex});
    assert.equal(s.cats.length, 4);
    s.elapsed = 64;
    s.powerLeft = 4;
    for (const cat of s.cats) {
      cat.respawnLeft = 0;
      place(cat, p.x, p.y);
    }
    g.step(1/120);
    assert.deepEqual(events.filter(e => e.type === 'cat').map(e => e.points), [200, 400, 800, 1600]);
    assert.equal(s.score, 3000);
    s.lives = 2;
    s.pellets.clear();
    s.pellets.set('8,17', 'burger');
    place(p,9,17);
    g.setDirection('left');
    const next = g.step(cell);
    assert.equal(next.board, 2);
    assert.equal(next.lives, 2);
    assert.equal(next.score, 3000 + M.CONFIG.burgerPoints);
    assert.equal(next.bestCombo, 4);
    assert.equal(next.catsBonked, 4);
    assert.equal(next.map, M.MAPS[1 - mapIndex]);
    assert.equal(next.mode,'playing');
    assert.equal(next.pellets.size,next.burgersTotal);
    assert.equal(next.cats.length,4);
    assert.equal(g.reset().board,1);
    assert.equal(g.getState().map,M.MAPS[mapIndex]);
  }
});

test('Endlos – beide Startkarten führen über fünf vollständig räumbare Labyrinthe zurück zum Start', () => {
  for (const mapIndex of [0, 1]) {
    const {g,events} = setup({series:true,mapIndex});
    const order = [mapIndex,1-mapIndex,2,3,4];
    const layouts = new Set();
    let score = 0;
    for (const [i,index] of order.entries()) {
      const s = g.getState();
      assert.equal(s.board,i+1);
      assert.equal(s.map,M.SERIES_MAPS[index]);
      assert.equal(s.task,null);
      assert.equal(s.remaining,Infinity);
      assert.equal(s.cats.length,4);
      layouts.add(s.map.join('').replace(/[^#]/g,'.'));
      const distances = g.distancesFrom(...home);
      assert.equal(distances.size,s.map.join('').replaceAll('#','').length);
      for (const cat of s.cats) {
        assert.ok(distances.has(key(cat.x,cat.y)));
        cat.respawnLeft = Infinity; // Only movement and scoring are under test here.
      }
      let tunnels = 0;
      for (let n=0;n<19;n++) for (const [x,y,u,v] of [[0,n,18,n],[n,0,n,18]]) {
        assert.equal(g.isWalkable(x,y),g.isWalkable(u,v));
        if (!g.isWalkable(x,y)) continue;
        tunnels++;
        assert.equal(g.distancesFrom(x,y).get(key(u,v)),1);
        assert.equal(g.distancesFrom(u,v).get(key(x,y)),1);
      }
      assert.equal(tunnels,[0,3,0,1,2][index]);
      assert.equal(s.burgersTotal,distances.size-4);
      while (s.pellets.size) {
        const target=s.pellets.keys().next().value;
        walk({g,s,p:s.player},target.split(',').map(Number));
        assert.ok(!s.pellets.has(target));
      }
      assert.equal(s.powersEaten,4);
      score += 4*M.CONFIG.powerPoints + (s.burgersTotal-4)*M.CONFIG.burgerPoints;
      assert.equal(g.getState().score,score);
      assert.equal(g.getState().lives,3);
    }
    assert.equal(layouts.size,5);
    assert.equal(g.getState().map,M.MAPS[mapIndex]);
    assert.deepEqual(events.filter(e=>e.type==='board').map(e=>e.mapIndex),[...order.slice(1),mapIndex]);
  }
});

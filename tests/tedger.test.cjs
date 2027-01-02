'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../tedger/levels.js');
const E=require('../tedger/engine.js');

// A second execution of the input list. This does not copy solver state into the player.
function replay(level,path,x=0,delay=0,observe=null) {
  const s=E.create(level,x);
  const wait=frames=>{for(let i=0;i<frames;i++) {E.tick(s);observe?.(s);}};
  wait(delay);
  for(const action of path) {
    if(typeof action==='number') wait(action);
    else {
      if(!E.launch(s,action)) break;
      wait(E.HOP);
    }
    if(s.reason||s.win) break;
  }
  return s;
}
test('40 distinct authored crossings, three reachable fish, departure tolerance and time limits',()=>{
  assert.equal(new Set(L.courses.map(c=>c[0])).size,40);
  assert.equal(new Set(L.courses.map(c=>c[1])).size,40);
  const seen=new Set(), powers=new Set();
  let max=0,min=Infinity;
  for(let i=0;i<40;i++) {
    const level=L.campaign(i);
    assert.equal(level.world,Math.floor(i/5));
    assert.equal(level.items.filter(f=>f.kind==='fish').length,3);
    for(const p of level.items) if(p.kind==='power')powers.add(p.id);
    for(const row of level.rows) {
      assert.ok(row.safe||row.ice||row.belt||row.len,level.name);
      if(row.len) seen.add(row.key);
    }
    const proof=E.route(level,0,true);
    assert.ok(proof,level.name);
    max=Math.max(max,proof.ticks/60);
    const wins=Array.from({length:13},(_,j)=>replay(level,proof.path,0,j));
    min=Math.min(min,wins.filter(s=>s.win&&s.fish===3).length);
    assert.ok(wins[0].win && wins[0].fish===3,level.name);
    assert.ok(proof.ticks<level.limit*60,level.name);
    assert.ok(E.route(level),level.name+' without detours');
  }
  assert.ok(min>=9);
  assert.equal(seen.size,Object.keys(L.types).length);
  assert.equal(powers.size,6);
  console.log({maxRouteSeconds:max,minSuccessfulOffsetsOf13:min,types:seen.size});
});
test('seven different pauses, with all 120 fish reachable from spawn without power-ups',()=>{
  const altered=[6,7,12,16,17,26,31];
  const pauses=l=>l.rows.filter(r=>r.safe).map(r=>r.y).join('-');
  const before=new Set(),after=new Set(),changed={};
  for(const [index,[name,map,fish,goal]] of L.courses.entries()) {
    const original=L.build(name,map.replace(/[|@]/g,''),fish,goal,Math.floor(index/5),index/39,4110+index*137);
    const level=L.challenge('race',index);
    before.add(pauses(original));after.add(pauses(level));
    if(altered.includes(index+1)) {
      assert.equal(pauses(original),'0-3-6-9-11-12');
      changed[index+1]=pauses(level);
      const lanes=l=>l.rows.filter(r=>!r.safe).map(({key,dir,offset,phase})=>[key,dir,offset,phase]);
      assert.deepEqual(lanes(level),lanes(original));
    } else assert.equal(pauses(original),pauses(level));
    for(const delay of altered.includes(index+1)?[0,47,131,238]:[0]) {
      const proof=E.route(level,0,true,{delay,think:90});
      assert.ok(proof,name);
      const s=replay(level,proof.path);
      assert.ok(s.win && s.mask===7 && s.fish===3 && s.ticks<original.limit*E.HZ,name);
    }
  }
  assert.equal(before.size,21);
  assert.equal(after.size,27);
  assert.equal(new Set(Object.values(changed)).size,7);
  console.log('Safe rows from start to bowl',changed);
});
test('middle and twin islands carry to different columns, allow early exit and safe waits',()=>{
  for(const symbol of ['|','@']) for(let x=-4;x<=4;x++) {
    const l=L.build('Rastinsel',symbol,null,0,0,0,11),s=E.create(l,x);
    const target=symbol==='|'?Math.max(-1,Math.min(1,x)):x<0?Math.min(-2,x):Math.max(2,x);
    s.near=true;
    assert.ok(E.step(s,'up'));
    assert.equal(s.nearCount,Number(x===target));
    assert.ok(E.step(s,null,2*E.HZ));
    assert.equal(s.x,target);
    assert.equal(s.nearCount,1);
    assert.ok(E.step(s,null,16*E.HZ));
    assert.equal(s.x,target);
    assert.ok(E.step(s,'down'));
    assert.equal(s.row,0);
    const early=E.create(l,x);
    E.step(early,'up');E.step(early,null,5);
    assert.ok(E.step(early,'up'));
    assert.equal(early.x,x);
    assert.equal(early.row,2);
  }
});
test('every bowl in 16 classical rounds is reachable',()=>{
  for(let i=0;i<16;i++) for(const column of [-3,0,3]) {
    const l=L.classic(i);l.goals=[column];
    const proof=E.route(l);
    assert.ok(proof,'Round '+i+', '+column);
    assert.equal(replay(l,proof.path).win,true);
  }
});
test('endless and daily generation returns only reproducible, checked courses',()=>{
  for(let i=0;i<512;i++) {
    const x=i%9-4,l=E.generate(8100+i,i%48,x);
    const proof=E.route(l,x,true);
    assert.ok(proof && replay(l,proof.path,x).win,'Endless '+i);
  }
  for(let i=0;i<100;i++) {
    const level=E.generate(20260101+i,0,0,true);
    assert.deepEqual(level,E.generate(20260101+i,0,0,true));
    const proof=E.route(level,0,true);
    assert.ok(proof && replay(level,proof.path).win);
  }
});
function fixture(map) {return L.build('Test',map,[1,2,3],0,0,.6,991);}
test('single hops, no diagonal input, bounds and timer',()=>{
  const s=E.create(fixture('...'));
  assert.equal(E.launch(s,'down'),false);
  assert.equal(E.launch(s,'up'),true);
  assert.equal(E.launch(s,'right'),false);
  E.step(s,null,7); assert.ok(s.height>.3);E.step(s,null,8);
  assert.deepEqual([s.x,s.y,s.height],[0,1,0]);
  for(const dir of ['left','down','right'])E.step(s,dir);
  assert.deepEqual([s.x,s.row],[0,0]);
  for(let i=0;i<4;i++)E.step(s,'right');
  assert.equal(E.launch(s,'right'),false);
  E.step(s,null,s.level.limit*60);
  assert.equal(s.reason,'time');
});
test('riding, sideways jump in current, warning and submersion',()=>{
  for(const k of ['l','L','i','1','2','3','5','!5']) {
    const s=E.create(fixture(k)),r=s.level.rows[1];
    r.offset=-E.travel(r,0);s.row=s.y=1;
    E.step(s,null,45);
    assert.ok(Math.abs(s.x-(E.travel(r,s.t)-E.travel(r,0)))<1e-8);
    assert.equal(s.reason,'');
    if(k==='l'){
      const before=s.x,old=s.t;E.step(s,'right');
      assert.ok(Math.abs(s.x-before-1-E.travel(r,s.t)+E.travel(r,old))<1e-7);
    }
  }
  const s=E.create(fixture('4')),r=s.level.rows[1];
  r.phase=2;r.offset=-E.travel(r,0);s.y=s.row=1;
  assert.ok(E.warning(r,0));assert.equal(E.depth(r,0),0);
  E.step(s,null,90);assert.equal(s.reason,'water');
});
test('moving contacts in the middle of a hop, near misses, braking and different speeds',()=>{
  const level=fixture('cFsz'),[car,bike,racer,train]=level.rows.slice(1);
  assert.ok(bike.speed<car.speed && car.speed<racer.speed && racer.speed<train.speed);
  car.phase=0;assert.equal(E.travel(car,3.3),E.travel(car,4.4));
  const s=E.create(level);
  car.offset=-E.travel(car,.2);
  E.step(s,'up');assert.equal(s.reason,'traffic');assert.ok(s.jump.age<E.HOP);
  const hit=E.create(level); hit.row=hit.y=4;
  train.offset=-E.travel(train,0); E.step(hit,'up');assert.equal(hit.reason,'traffic');
  const miss=E.create(level);miss.row=miss.y=1;
  car.offset=car.len/2+.23; E.tick(miss);assert.equal(miss.reason,'');assert.equal(miss.near,true);
  const safe=E.create(level);safe.row=safe.y=2;
  car.offset=0;bike.offset=bike.pitch/2-E.travel(bike,0);
  E.tick(safe);assert.equal(safe.reason,'');
});
test('six power effects work in the live integrator',()=>{
  const base=()=>E.create(fixture('...'));
  const slow=base();slow.until[0]=100;E.step(slow,null,60);assert.ok(Math.abs(slow.t-.45)<1e-8);
  const magnet=base();magnet.until[1]=100;E.tick(magnet);assert.equal(magnet.fish,1);
  const shield=E.create(fixture('c')),car=shield.level.rows[1];
  car.offset=-E.travel(car,0);shield.until[2]=200;E.step(shield,'up');
  assert.equal(shield.reason,'');assert.equal(shield.until[2],0);
  for(const power of [3,4]) {
    const s=E.create(fixture('l')),row=s.level.rows[1];
    row.offset=row.pitch/2-E.travel(row,0);s.row=s.y=1;s.until[power]=100;
    E.tick(s);assert.equal(s.reason,'');assert.equal(!!s.jump,power===3);
  }
  const gold=base();gold.until[5]=100;E.step(gold,'up');assert.equal(gold.score,30);
});

const toBank8=['up','up','left','left','left','up','up','up','right','up','up','up'];
function truck(pause) {
  const s=replay(L.campaign(2),toBank8);
  assert.ok(E.active(s,2) && s.row===8 && s.nearCount===1);
  s.signals.length=0;
  E.step(s,null,pause);
  const score=s.score,count=s.nearCount;
  E.step(s,'up');E.step(s,'up');
  const events=s.signals.filter(k=>k==='shield'||k==='near').join('+');
  assert.deepEqual([s.row,s.reason,s.nearCount-count],[10,'',Number(events.includes('near'))]);
  assert.equal(E.active(s,2),!events.includes('shield'));
  return {s,events,points:s.score-score};
}
test('Müllwagen zwischen Ufer 8 und 10 – alle 480 Abfahrten und vier Einzelbeispiele',()=>{
  const counts={shield:0,'shield+near':0,near:0,'':0};
  for(let i=0;i<480;i++) {
    const {events,points}=truck(i);
    assert.equal(points,events==='near'?70:20,'Pause '+i);
    counts[events]++;
  }
  assert.deepEqual(counts,{shield:256,'shield+near':0,near:30,'':194});
  for(const [pause,want,delta] of [[0,'shield',20],[95,'shield',20],[110,'near',70],[120,'',20]]) {
    const {s,events,points}=truck(pause);
    assert.deepEqual([events,points],[want,delta]);
    assert.equal(E.task(s).complete,false);
    for(const a of ['up','right','right','right','right'])assert.ok(E.step(s,a));
    assert.ok(s.win);
    assert.equal(E.task(s).complete,pause===110);
    assert.equal(s.shieldHit!==null,want==='shield');
  }
});

// Hold the lane still so the two sides of each collision boundary can be tested in order.
function lane(s,row,gap) {
  const r=s.level.rows[row];
  r.speed=0;r.offset=s.x+r.len/2+gap;
}
function crossing(map,x=0) {return E.create(L.build('Ufer',map,null,0,0,0,77),x);}
test('knapp und Kontakt in beiden Reihenfolgen, auch unter Schutz und in der Schonzeit',()=>{
  for(const first of [true,false])for(const grace of [true,false]) {
    const s=crossing('s.f.');
    if(grace)s.grace=50;else s.until[2]=300;
    lane(s,1,first?.28:.1);E.step(s,'up');
    assert.equal(s.near,first);
    lane(s,1,first?.1:.28);E.tick(s);
    assert.ok(s.contacted && !s.near);
    lane(s,1,.28);E.tick(s);
    assert.ok(!s.near && s.panicUntil>s.ticks && s.signals.includes('horn'));
    E.step(s,'up');
    assert.equal(s.signals.filter(k=>k==='shield').length,Number(!grace));
    assert.deepEqual([s.contacted,s.near,s.nearCount,s.score],[false,false,0,20]);
    // No contact on the next stretch. Grace may still be active or run out on the way.
    assert.ok(s.grace>s.ticks);
    lane(s,3,.24);E.step(s,'up');E.step(s,'up');
    assert.deepEqual([s.nearCount,s.score,s.nearBank],[1,90,4]);
    assert.equal(s.signals.filter(k=>k==='near').length,1);
  }
});
test('zwei knappe Spuren, Rückweg und Seitensprünge ergeben zusammen nur einen Bonus',()=>{
  const s=crossing('ff.');
  lane(s,1,.28);lane(s,2,.25);
  E.step(s,'up');E.step(s,'up');
  assert.ok(s.near && !s.nearCount && s.score===20);
  for(const dir of ['up','right','left','down','down','down','up','up','up'])assert.ok(E.step(s,dir));
  E.step(s,null,90);
  assert.deepEqual([s.nearCount,s.nearBank,s.score,s.near,s.contacted],[1,3,80,false,false]);
});
test('ein bereits frei erreichtes Ufer zahlt beim Zurückspringen keinen nachträglichen Bonus',()=>{
  const {s}=truck(120);
  const {nearCount,score}=s;
  s.signals.length=0;
  E.step(s,null,155);
  assert.ok(E.step(s,'down') && E.step(s,'up'));
  assert.ok(s.panicUntil>s.ticks);
  assert.deepEqual([s.row,s.reason,s.score,s.nearCount],[10,'',score,nearCount]);
  assert.ok(!s.signals.includes('near') && !s.objective.passed);
});
test('beim Kartontreffer bleibt die Warnung der zweiten berührten Reihe aktiv',()=>{
  const s=crossing('fs.');
  s.row=s.y=1;s.until[2]=80;
  lane(s,1,1.5);lane(s,2,.27);
  E.step(s,'up',7);
  assert.ok(!s.panicUntil);
  lane(s,1,.1);E.tick(s);
  assert.ok(s.contacted && !s.near && s.panicUntil>s.ticks);
  assert.deepEqual(s.signals,['hop','shield','horn']);
});
test('eine misslungene Querung endet erst am Ruheplatz des Förderbands',()=>{
  const s=crossing('f|f.',3);s.until[2]=300;
  lane(s,1,.1);E.step(s,'up');E.step(s,'up');
  assert.ok(s.contacted && s.row===2 && s.x===3);
  E.step(s,null,63);assert.ok(s.contacted);
  E.step(s,null,2);assert.ok(!s.contacted && s.x===1 && !s.nearCount);
  lane(s,3,.28);E.step(s,'up');E.step(s,'up');
  assert.deepEqual([s.nearCount,s.score],[1,90]);
});
test('Tod und Neustart an der Speicherinsel verwerfen offene Querungen, erhalten Verdientes',()=>{
  const s=crossing('f.f.');
  s.level.sections=[{start:0,x:0},{start:2,x:0}];
  s.level.rows[2].checkpoint=1;s.level.items.push({kind:'fish',x:0,y:2});
  lane(s,1,.28);E.step(s,'up');E.step(s,'up');
  lane(s,3,.28);E.step(s,'up');assert.ok(s.near);
  lane(s,3,.1);E.tick(s);assert.ok(s.reason==='traffic' && !s.near && s.contacted);
  const {ticks,t}=s;
  assert.ok(E.revive(s));
  assert.deepEqual([s.row,s.checkpoint,s.score,s.fish,s.ticks,s.t,s.nearCount,s.nearBank],[2,1,180,1,ticks,t,1,2]);
  assert.ok(!s.near && !s.contacted && !s.signals.length);
  lane(s,3,.28);E.step(s,'up');E.step(s,'up');
  assert.deepEqual([s.score,s.nearCount],[240,2]);
  const fresh=E.create(s.level);
  assert.ok(!fresh.near && !fresh.contacted && !fresh.nearCount && !fresh.score);
});

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' != '+b);
const contacts=s=>s.signals.filter(k=>['land','wood','splash'].includes(k));
test('Tauchstamm bis zum letzten tragenden Tick, dann Wasser ohne zweiten Landeton',()=>{
  const s=E.create(fixture('4')),r=s.level.rows[1];
  r.phase=2;r.offset=-E.travel(r,0);s.row=s.y=1;
  assert.ok(E.step(s,null,70));
  const last=E.support(s);
  close(last.depth,.5);close(last.center,s.x);
  assert.equal(last.kind,'platform');
  assert.ok(!E.step(s,null,2));
  assert.equal(s.reason,'water');close(s.lossHeight,last.height);
  assert.deepEqual(contacts(s),[]);
});
test('Halt in beiden Tauchrichtungen, in der Mitte und beidseits der Nutzgrenze',()=>{
  for(const d of [0,.25,.50,.54,.5499,.5501,.56])for(const rising of [false,true]) {
    const s=E.create(fixture('4')),r=s.level.rows[1],edge=r.len/2-.085;
    s.row=s.y=1;r.phase=rising?4.9-d/3:3+d/3;r.offset=-E.travel(r,0);
    for(const x of [0,-edge,edge,-edge-1e-5,edge+1e-5]) {
      s.x=x;
      const f=E.support(s),held=d<.55 && Math.abs(x)<=edge;
      close(f.depth,d);close(f.center,0);close(f.base,-.76*d);
      assert.equal(f.kind,held?'platform':'none');
      if(held)close(f.height,.39-.76*d);
    }
    assert.equal(s.reason,'');assert.deepEqual(s.signals,[]);
    // Place the next live tick on the same side of the threshold, away from rounding ties.
    s.x=0;r.phase-=1/E.HZ;r.offset=-E.travel(r,0);
    E.tick(s);assert.equal(s.reason,d<.55?'':'water');
  }
});
test('Landepunkt entspricht jedem Prognosetick, auch bei Seitenfahrt und auslaufender Zeitlupe',()=>{
  assert.equal(E.HOP/E.HZ,.25);
  for(const symbol of ['~','!~','4','>','<','&'])for(const expiry of [0,7,15,16,45]) {
    const s=E.create(fixture(symbol)),r=s.level.rows[1];
    s.row=s.y=1;s.until[0]=expiry;r.phase=1;r.offset=-E.travel(r,0);
    assert.ok(E.launch(s,'right'));
    const expected=E.landing(s);
    for(let i=0;i<E.HOP;i++) {
      const before=structuredClone(s);
      assert.deepEqual(E.landing(s),expected);assert.deepEqual(s,before);
      E.tick(s);
    }
    assert.ok(!s.reason && !s.jump && s.landTick===E.HOP);
    assert.deepEqual([expected.row,expected.x,expected.t,expected.ticks],[s.row,s.x,s.t,s.ticks]);
    close(s.x,1+E.travel(r,s.t)-E.travel(r,0));
    close(expected.height,E.support(s).height);
    assert.deepEqual(contacts(s),[symbol==='4'?'wood':'land']);
  }
  for(const symbol of ['>','<','&']) {
    const s=E.create(fixture(symbol)),dir=s.level.rows[1].dir;
    s.row=s.y=1;s.x=dir*3;
    E.launch(s,dir>0?'right':'left');
    const target=E.landing(s);
    E.step(s,null);
    assert.equal(target.x,dir*E.EDGE);assert.equal(s.x,target.x);
  }
});
test('fester Absprung und fehlender Halt beim Abtauchen im Flug',()=>{
  const s=E.create(fixture('4')),r=s.level.rows[1];
  r.phase=3;r.offset=-E.travel(r,0);
  s.row=s.y=1;
  const height=E.support(s).height;
  E.step(s,'up',13);
  assert.equal(E.support(s).kind,'none');
  assert.equal(s.jump.takeoff,height);
  close(E.hopBase(s),height+(.018-height)*13/15);
  assert.ok(E.step(s,null,2));assert.deepEqual(contacts(s),['land']);
  for(const power of [null,3,4]) {
    const a=E.create(fixture('4')),log=a.level.rows[1];
    log.phase=3;log.offset=-E.travel(log,.25);
    if(power)a.until[power]=100;
    E.launch(a,'up');
    assert.equal(E.landing(a).kind,power===4?'ring':'none');
    E.step(a,null);
    if(power===3) {
      assert.ok(a.jump && a.jump.age===0 && a.signals.includes('double'));
      assert.deepEqual(contacts(a),[]);assert.equal(a.landTick,null);
      E.step(a,null);assert.equal(a.row,2);assert.deepEqual(contacts(a),['land']);
    } else if(power===4) {
      assert.equal(a.reason,'');close(E.support(a).height,-.065);
      E.step(a,null,40);assert.deepEqual(contacts(a),['splash']);
    } else {
      assert.equal(a.reason,'water');assert.deepEqual(contacts(a),[]);close(a.lossHeight,-.065);
    }
  }
});
test('Ring in der Lücke, Ablauf am Landetick und geräuschlose Mitfahrt nach dem Aufsetzen',()=>{
  for(const offset of [0,1])for(const expiry of [15,80]) {
    const s=E.create(fixture('l')),r=s.level.rows[1];
    r.offset=offset*r.pitch/2-E.travel(r,.25);s.until[4]=expiry;
    E.launch(s,'up');
    const kind=offset?expiry===15?'none':'ring':'platform';
    assert.equal(E.landing(s).kind,kind);
    E.step(s,null,30);
    assert.equal(E.support(s).kind,kind);
    assert.deepEqual(contacts(s),kind==='none'?[]:[offset?'splash':'wood']);
    assert.equal(s.reason,kind==='none'?'water':'');
  }
});
test('ablaufender Ring und auslaufende Schonzeit erzeugen keinen zweiten Wassereintritt',()=>{
  for(const power of [2,4]) {
    const s=E.create(fixture('l')),r=s.level.rows[1];
    r.offset=r.pitch/2-E.travel(r,.25);s.until[power]=16;
    assert.ok(E.step(s,'up'));
    assert.ok(s.inWater && s.splash.tick===15);
    const entry=s.splash;
    E.step(s,null,61);
    assert.equal(s.reason,'water');
    assert.equal(s.splash,entry);
    assert.deepEqual(contacts(s),['splash']);
  }
  const s=E.create(fixture('ll'));
  s.until[4]=60;
  for(const r of s.level.rows.slice(1,3))r.offset=r.pitch/2-E.travel(r,r.y*.25);
  assert.ok(E.step(s,'up') && E.step(s,'up'));
  assert.equal(s.splash.tick,30);
  assert.deepEqual(contacts(s),['splash','splash']);
});
test('Trockene Pfoten – beide echten Landungen, drei Fischli und keine Wasserrettung',()=>{
  const l=L.campaign(16),proof=E.route(l,0,true),hits=[];
  const s=replay(l,proof.path,0,0,live=>{
    const r=l.rows[live.row];
    if(live.landTick!==live.ticks || r.key!=='dive')return;
    const f=E.support(live),distance=Math.abs(live.x-f.center);
    assert.equal(f.kind,'platform');assert.ok(distance<=r.len/2-.085);
    hits.push([live.row,live.ticks,+distance.toFixed(3),+(r.len/2-.085).toFixed(3)]);
  });
  assert.deepEqual(hits,[[3,51,1.239,1.315],[8,207,.622,1.315]]);
  assert.deepEqual([s.win,s.fish,s.ticks,E.task(s).complete],[true,3,proof.ticks,true]);
  const fresh=E.create(l);
  E.route(l,0,true,{from:fresh});
  assert.deepEqual(fresh,E.create(l));
  const early=replay(l,['up','up','up']);
  assert.deepEqual([early.row,early.reason,early.objective.dives],[3,'water',0]);
  // Collect the real carton on bank 4 and miss a boat. Even two log landings cannot undo the rescue.
  const detour=['up','up',6,'up','up','left','left','right','right','right','up','up','up'];
  const saved=replay(l,detour);
  assert.ok(saved.signals.includes('shield') && saved.signals.includes('splash'));
  const tail=E.route(l,0,true,{from:saved});
  const rescued=replay(l,[...detour,...tail.path]);
  assert.ok(rescued.win && rescued.fish===3 && rescued.objective.dives===3);
  assert.equal(E.task(rescued).complete,false);
  const noFish=replay(l,E.route(l).path);
  assert.ok(noFish.win && noFish.fish<3 && !E.task(noFish).complete);
  for(const index of [2,16]) {
    for(const mode of ['fish','race'])assert.equal(E.task(E.create(L.challenge(mode,index))),null);
    const normal=L.campaign(index),plain={...normal,task:null},path=E.route(normal,0,true).path;
    assert.equal(replay(normal,path).score,replay(plain,path).score);
  }
});

test('Zug und Tram warnen in beiden Richtungen ab dem bisherigen Abstand von 1,1 × Spurtempo',()=>{
  for(const key of ['z','Z','r','R']) {
    const r=fixture(key).rows[1];
    for(const t of [0,2.5,9.75])for(const dx of [-.001,.001]) {
      r.offset=-r.dir*(r.len/2+r.speed*1.1+dx)-E.travel(r,t);
      assert.equal(!!E.warning(r,t),dx<0);
    }
  }
});

test('Alle fünf Arcade-Näpfe sind vom Start aus erreichbar',()=>{
  for(let round=0;round<12;round++){
    const level=L.classic(round,true);
    assert.equal(level.goals.length,5);
    for(const x of level.goals){
      const target={...level,goals:[x]};
      const proof=E.route(target);
      assert.ok(proof,'Runde '+round+', Napf '+x);
      assert.ok(replay(target,proof.path).win);
    }
  }
});

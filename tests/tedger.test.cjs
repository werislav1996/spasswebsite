'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../tedger/levels.js');
const E=require('../tedger/engine.js');

// A second execution of the input list. This does not copy solver state into the player.
function replay(level,path,x=0,delay=0) {
  const s=E.create(level,x);
  const wait=frames=>{for(let i=0;i<frames;i++) E.tick(s);};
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

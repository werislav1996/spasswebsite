'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const L=require('../tedger/levels.js'),E=require('../tedger/engine.js');

// Replay public inputs in a fresh simulation. A proof never supplies physical state.
function play(s,proof,observe=()=>{}) {
  assert.ok(proof,s.level.name+' has no proof at '+s.t);
  for(const input of proof.path) {
    const wait=typeof input==='number';
    if(!wait)assert.ok(E.launch(s,input),s.level.name+' blocked at '+s.row);
    for(let f=0;f<(wait?input:E.HOP);f++) {
      E.tick(s);
      assert.equal(s.reason,'',s.level.name+' row '+s.row+' tick '+s.ticks);
      if(s.signals.includes('checkpoint'))observe(s);
      s.signals.length=0;
    }
  }
  assert.ok(s.win,s.level.name);
  assert.equal(s.ticks,proof.ticks);
  assert.ok(Number.isFinite(s.score));
  return s;
}
test('eight continuous journeys, independent timed replays, with and without detours',()=>{
  assert.equal(L.adventures.length,8);
  const paced=[];
  for(let i=0;i<8;i++){
    const level=L.adventure(i);
    assert.ok(level.end>=130);
    assert.equal(level.sections.length,level.fishTotal);
    assert.equal(level.items.filter(it=>it.kind==='fish').length,level.fishTotal);
    assert.ok(level.items.length<32);
    assert.ok(level.rows.every(r=>r.safe||r.len||r.ice||r.belt||r.gap||r.act||r.key==='gate'||r.key==='junction'));
    for(const delay of [0,7,29,87,149,214,273,329,398,477])for(const fish of [false,true]){
      const proof=E.route(level,0,fish,{delay});
      const s=play(E.create(level),proof);
      assert.equal(s.checkpoint,level.sections.length-1);
      if(fish)assert.equal(s.fish,level.fishTotal);
    }
    const proof=E.route(level,0,true,{think:84,cadence:11,rhythm:5});
    const normal=play(E.create(level),proof);
    paced.push(Math.round(normal.ticks/E.HZ));
  }
  console.log('Paced simulations (seconds, not human measurements)',paced);
});
test('each bowl stays safe through two full cycles and has a playable continuation after death',()=>{
  let count=0;
  for(let i=0;i<8;i++){
    const level=L.adventure(i);
    play(E.create(level),E.route(level,0,true),live=>{
      const part=level.sections[live.checkpoint];
      assert.ok(level.rows[part.start].safe);
      const s={...live,until:live.until.slice(),signals:[],burgers:[],reason:'water'};
      assert.ok(E.revive(s));
      assert.equal(s.wetUntil-s.ticks,6*E.HZ);
      assert.deepEqual([s.row,s.x,s.t,s.fish,s.score],[part.start,part.x,live.t,live.fish,live.score]);
      assert.ok(E.step(s,null,16*E.HZ+count%41));
      assert.deepEqual([s.row,s.x,s.score],[part.start,part.x,live.score]);
      play(s,E.route(level,0,true,{from:s}));count++;
    });
  }
  assert.equal(count,49);
});
test('48 time trials without power-ups and 48 mandatory fish routes',()=>{
  for(let i=0;i<48;i++) {
    for(const fish of [true,false]){
      const level=L.challenge(fish?'fish':'race',i);
      if(!fish)assert.ok(level.items.every(item=>item.kind==='fish'));
      const s=play(E.create(level),E.route(level,0,false,{delay:i*7%113}));
      if(fish)assert.equal(s.fish,level.fishTotal);
      else assert.ok(s.until.every(t=>!t));
    }
  }
});
function at(i,key){
  const level=L.adventure(i),s=E.create(level),r=level.rows.find(row=>row.key===key);
  assert.ok(r,key);s.y=s.row=r.y;
  return [s,r];
}
test('turning cars change occupied lanes, signal queues brake and accelerate, trains lock the crossing',()=>{
  for(const x of [-2,2])for(const offset of [0,1]){
    const [s,r]=at(0,'turn');s.x=r.dir*x;s.y=s.row+=offset;
    r.offset=s.x-E.travel(r,1/E.HZ);E.tick(s);
    assert.equal(s.reason,(x>0)===!!offset?'traffic':'');
  }
  const [,light]=at(0,'signal');light.phase=0;
  assert.equal(E.signal(light,3.4),'red');
  assert.equal(E.travel(light,3.1),E.travel(light,4.4));
  assert.ok(Math.abs(E.travel(light,5.5)-E.travel(light,5))>Math.abs(E.travel(light,5)-E.travel(light,4.5)));
  const train=L.adventure(1),s=E.create(train),r=train.rows.find(row=>row.barrier);
  s.row=s.y=r.y-1;r.offset=-E.travel(r,0)-r.dir*(r.len/2+1);
  assert.ok(E.warning(r,s.t,s.x));assert.equal(E.launch(s,'up'),false);
  r.offset=r.pitch/2-E.travel(r,0);
  assert.ok(E.launch(s,'up'));
});
test('conveyors, moving crane, rapid and ferry carry their riders, ice stops inside the square',()=>{
  for(const [i,key] of [[4,'crane'],[2,'rapid'],[2,'ferry'],[1,'escalator'],[3,'>']]){
    const [s,r]=at(i,key);
    r.offset=-E.travel(r,0);
    assert.ok(E.step(s,null,41),key);
    assert.ok(Math.abs(s.x-E.travel(r,s.t)+E.travel(r,0))<1e-8);
  }
  const [ice]=at(3,'#');E.step(ice,'right');E.step(ice,null,24);
  assert.ok(ice.x>1&&ice.x<1.5);assert.equal(ice.skid,0);
  E.step(ice,'left');assert.equal(ice.x,0);
});
test('plates, opening windows, shortcuts and disappearing supports use simulation time',()=>{
  const [s,gate]=at(6,'gate');s.row=s.y=gate.y-1;
  assert.equal(E.launch(s,'up'),false);
  for(let i=0;i<3;i++)E.step(s,gate.plate>0?'right':'left');
  assert.ok(s.signals.includes('plate'));assert.equal(s.unlocked,gate.y);
  assert.ok(E.step(s,'up'));
  for(const [i,key] of [[2,'bridge'],[3,'door'],[4,'lift'],[6,'press']]){
    const [live,r]=at(i,key);r.phase=2;
    assert.ok(E.passage(r,0,0));
    assert.ok(!E.passage(r,0,4));
    E.step(live,null,4*E.HZ);
    assert.equal(live.reason,key==='bridge'?'water':key==='lift'?'edge':'machine');
  }
  const [,fork]=at(3,'forkLeft');fork.phase=2;
  assert.ok(E.passage(fork,-3,0)&&E.passage(fork,-3,4));
  assert.ok(E.passage(fork,3,0)&&!E.passage(fork,3,4));
  assert.equal(E.passage(fork,0,0),false);
});
test('a near miss scores once on reaching a new bank, never on repeated waiting',()=>{
  const s=E.create(L.build('Bonus','c.',[1,2,3],0,0,0,77)),r=s.level.rows[1];
  r.phase=3;r.offset=r.len/2+.28-E.travel(r,0);
  E.step(s,'up');assert.ok(s.near);E.step(s,'up');
  assert.equal(s.nearCount,1);assert.equal(s.score,70);
  E.step(s,'down');E.step(s,'up');E.step(s,null,99);
  assert.equal(s.nearCount,1);assert.equal(s.score,70);
});

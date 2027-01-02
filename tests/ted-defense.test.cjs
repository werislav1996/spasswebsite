const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.resolve(__dirname,'../ted-defense.html'),'utf8');
const code=src.match(/<script>\/\* SEARCH ANCHOR: TED_DEFENSE_MODEL[\s\S]*?<\/script>/)[0];
const M=new Function('module',code.slice(8,-9)+';return module.exports;')({exports:{}});
function simulate(id,variant=0,mode,trace) {
  const level=M.LEVELS[id], night=!mode&&(level.room==='bed'||level.number===37);
  const deck=level.number>=31&&variant?['laser','ice','magnet','tree','box']:['mouse','feeder',night?'lamp':'box',variant?'fish':'laser','tree','ice','litter','fish','box'].filter(t=>level.units.includes(t));
  const game=M.create(id,{deck:mode?undefined:deck,helper:'martin',mode,seed:123}),{s,data}=game;
  const place=(type,r,cols)=>cols.some(c=>game.place(type,r,c).ok);
  const rows=[0,1,2];
  function build(){
    if(mode==='bowling'){
      const e=s.enemies.slice().sort((a,b)=>a.x-b.x)[0];
      if(e)place('martin',e.row,[0]);
      return;
    }
    if(mode==='conveyor'){
      for(const r of rows.slice().sort((a,b)=>count(a)-count(b)))if(s.deck.length)place(s.deck[0],r,['tree','box'].includes(s.deck[0])?[4,3,2,1,0]:[0,1,2,3,4]);
      return;
    }
    if(mode==='snooze'){
      for(const c of [2,1,3,0,4])for(const r of rows)place('sleep',r,[c]);
      return;
    }
    for(const r of rows)if(!has('mouse',r))place(s.deck.includes('mouse')?'mouse':'laser',r,[0]);
    if((!mode||!data.fixed)&&!night&&(mode||level.number<31)){
      for(const r of [1,0,2])if(!has('feeder',r)&&!s.units.some(u=>u.row===r&&u.col===1))place('feeder',r,[1]);
    }
    if(night&&!mode)for(const r of rows)if(!has('lamp',r))place('lamp',r,[1,3,2]);
    const priority=rows.slice().sort((a,b)=>danger(b)-danger(a));
    const attack=s.deck.includes('laser')?'laser':s.deck.includes('fish')?'fish':'mouse';
    for(const r of priority){
      if(s.units.filter(u=>u.row===r&&M.UNITS[u.type].damage).length>=2)continue;
      if(!place(attack,r,[2,1,3,4])&&danger(r)>4)place('mouse',r,[2,1,3,4]);
    }
    if(!mode&&level.number>=31)for(const r of priority)place(variant?'ice':attack,r,[1,2,3,4]);
    for(const r of priority){
      if(!has('tree',r))place('tree',r,[3,2,4]);
      if(!has('box',r))place('box',r,[4,3]);
    }
    for(const r of priority)place(attack,r,[1,2,3,4]);
    const boss=s.enemies.find(e=>e.bossStage==='warning');
    if(boss)game.useHelper(boss.row);
  }
  function count(r){return s.units.filter(u=>u.row===r).length;}
  function has(t,r){return s.units.some(u=>u.type===t&&u.row===r);}
  function danger(r){return s.enemies.filter(e=>e.row===r).reduce((n,e)=>n+e.hp/(50*(e.x+1)),0);}
  if(data.puzzle){
    for(const r of rows)place(mode==='puzzle2'&&r===1?'tree':mode==='puzzle3'&&r===1?'raft':'mouse',r,[mode==='puzzle2'&&r===1?2:0]);
    if(mode==='puzzle2')place('box',1,[3]);
    if(mode==='puzzle3')place('box',2,[2]);
  }else build();
  assert(game.startWave());
  for(let i=0;i<1800&&s.phase!=='won'&&s.phase!=='lost';i++){
    game.step(.25);
    if(i%2===0&&!data.puzzle)build();
    if(trace)trace.push(...game.events);
    game.events.length=0;
  }
  return s;
}
// All campaign victories use only public placement, wave, helper and clock calls.
assert.equal(M.LEVELS.length,40);
assert.equal(new Set(M.CAMPAIGN).size,40);
assert.deepEqual(M.LEVELS.slice(0,8).map(l=>l.name),[
  'Karottenalarm','Lara macht sauber','Es raschelt','Fenster auf!',
  'Chaos in der Futterküche','Karottenlawine','Große Putzaktion','Laras Turbo-Sauger'
]);
assert.ok(Object.keys(M.UNITS).length>=20);
assert.ok(Object.keys(M.ENEMIES).length>=18);
const roster=new Set(),introduced=new Set(),bosses=new Set();
let alternatives=0;
for(const [index,id] of M.CAMPAIGN.entries()){
  const l=M.LEVELS[id],g=M.create(id);
  assert.equal(l.id,id);
  assert.equal(l.number,index+1);
  assert.equal(l.room,Object.keys(M.ROOMS)[Math.floor(index/5)]);
  assert.equal(l.finale,index%5===4);
  assert.equal(g.s.tiles.length,3);
  for(const row of g.s.tiles)assert.equal(row.length,5);
  for(const t of roster)assert(l.units.includes(t),'Missing unlock '+t);
  for(const t of l.units){assert(M.UNITS[t]);roster.add(t);}
  assert(g.s.deck.length<=5&&g.s.deck.every(t=>l.units.includes(t)));
  for(const wave of l.waves){
    assert(wave.spawns.length);
    for(const spawn of wave.spawns){
      assert(M.ENEMIES[spawn.type]&&spawn.row>=0&&spawn.row<3&&spawn.at>=0);
      introduced.add(spawn.type);
    }
  }
  if(l.finale){
    const boss=l.waves.at(-1).spawns.find(s=>M.ENEMIES[s.type].chief);
    assert(boss);bosses.add(boss.type);
  }
  const results=[simulate(id),simulate(id,1)];
  if(results.every(s=>s.phase==='won')&&results[0].deck.join()!==results[1].deck.join())alternatives++;
  if(l.number===30||l.number===35){
    assert.deepEqual(results.map(s=>[s.phase,s.leaks]),[['won',0],['won',0]]);
    assert.notDeepEqual(results[0].deck,results[1].deck);
  }
  const best=results.find(s=>s.phase==='won');
  assert(best,'No victory in '+l.name);
  assert.equal(best.completedWaves,l.waves.length);
  assert.equal(best.kills+best.leaks,best.spawned);
  assert(best.stars>=3&&best.currency>=0);
  assert(best.deck.length<=l.limit&&best.deck.every(t=>l.units.includes(t)));
  console.log(l.number,l.name,best.stars+' stars',best.deck.join(','));
}
assert.equal(bosses.size,8);
assert.equal(roster.size,Object.keys(M.UNITS).length);
assert.equal(introduced.size,Object.keys(M.ENEMIES).length);
assert(alternatives>=5);
console.log('40/40 victories, two different winning decks in',alternatives,'missions');
// Collect each event before the bounded model queue can drop older entries.
function replay(id,hz){
  const g=M.create(id,{seed:418,deck:['mouse','twin','yarn']}),events=[];
  for(const [type,row,col] of [['mouse',0,0],['mouse',2,0],['twin',1,0],['yarn',0,1]]){
    if(g.data.units.includes(type))assert(g.place(type,row,col).ok,g.data.name+' '+type);
  }
  assert(g.startWave());
  for(let i=0;i<45*hz;i++){
    g.step(1/hz);
    events.push(...g.events);
    g.events.length=0;
  }
  assert(Math.abs(g.s.time-45)<1e-9,g.data.name+' stopped early');
  return {state:g.s,wave:g.currentWave(),events};
}
for(const id of M.CAMPAIGN){
  const reference=replay(id,60);
  for(const hz of [30,120])assert.deepEqual(replay(id,hz),reference,M.LEVELS[id].name+' at '+hz+' Hz');
}
console.log('40/40 identical states and event streams after 45 seconds at 30/60/120 Hz, seed 418.');

function checkEndless(s,trace){
  assert(s.completedWaves>=10&&s.phase!=='won');
  assert.equal(s.totalWaves,Infinity);
  const chiefs=[],stops=[],phases=[];
  let wave=0,score=0,hotHits=0;
  for(const e of trace){
    if(e.type==='waveStart')wave=e.amount;
    if(e.type==='waveClear'||e.type==='defeat')score+=e.score;
    if(e.type==='spawn'&&M.ENEMIES[e.kind].chief)chiefs.push([wave,e.kind]);
    if(e.type==='helper')stops.push([wave,e.kind,e.cancelledTurbo]);
    if(e.kind!=='whirl')continue;
    if(e.type==='bossPhase')phases.push([e.stage,e.duration,e.reason]);
    if(e.type==='hit'&&e.source==='mouse'){
      const hot=phases.at(-1)[0]==='overheated';
      assert.equal(e.amount,hot?21.25:17);
      if(hot)hotHits++;
    }
  }
  assert.equal(s.score,score);
  assert.deepEqual(chiefs.slice(0,2),[[5,'kettle'],[10,'whirl']]);
  assert.deepEqual(stops.slice(0,2),[[5,'martin',1],[10,'martin',1]]);
  assert.deepEqual(phases.slice(0,7),[
    ['cleaning',5,null],['warning',2,null],['cleaning',10,'unplugged'],
    ['warning',2,null],['rushing',1.2,null],['overheated',2.8,null],['cleaning',4,null]
  ]);
  assert(hotHits>0);
}
for(const mode of Object.keys(M.MODES)){
  const trace=mode==='endless'?[]:null,s=simulate(39,0,mode,trace);
  if(trace)checkEndless(s,trace);
  else assert.equal(s.phase,'won',mode);
  console.log(mode,s.phase,s.completedWaves,'waves');
}
function advance(game,seconds){
  for(let i=0;i<seconds*4;i++)game.step(.25);
}
// The same card is fully refundable in setup and costs its full price in combat.
const prices={mouse:60,box:35,tree:85,fan:55,feeder:50,fish:75,twin:105,sleep:45,litter:100,raft:65,
  ice:90,laser:125,lamp:40,mint:65,yarn:95,magnet:80,lara:75,martin:135,diana:115,hacker:110,spring:85,chef:120};
for(const type of Object.keys(M.UNITS)){
  const g=M.create(39,{deck:[type]}),start=g.s.currency;
  assert.equal(g.cost(type),prices[type],type);
  for(const prep of [true,false]){
    if(!prep)assert(g.startWave());
    assert(g.place(type,0,0).ok);
    assert(!g.place(type,0,0).ok);
    assert.equal(g.s.currency,start-prices[type]);
    assert(g.remove(0,0).ok);
    assert.equal(g.s.currency,prep?start:start-prices[type]);
    assert.equal(g.s.placements,prep?0:1);
  }
}
{
  const g=M.create(0,{deck:['feeder','mouse','box','tree','laser']});
  assert.deepEqual(g.s.deck,['feeder','mouse','box']);
  assert(!g.place('laser',0,0).ok);
  assert(g.place('feeder',0,0).ok);
  advance(g,10);assert.equal(g.s.currency,140);
  g.startWave();advance(g,8);
  assert.equal(g.s.currency,185); // 20 supply + 25 from dispenser
  assert(g.place('mouse',0,1).ok);
  assert(!g.canPlace('mouse',1,1).ok);
  advance(g,3.25);assert(g.canPlace('mouse',1,1).ok);
  assert(!g.canPlace('box',0,1).ok);
  assert(g.remove(0,1).ok);assert.equal(g.s.currency,125);
}
{
  const g=M.create(12,{deck:['mouse','raft']});
  assert(!g.canPlace('mouse',0,3).ok);
  assert(g.place('raft',0,3).ok);
  const f=M.create(30,{deck:['mouse']});
  assert(!f.canPlace('mouse',1,3).ok);
  assert(f.place('mouse',0,2).ok);
  f.startWave();advance(f,8.25);
  assert.equal(f.s.units[0].col,3);
  assert.equal(f.s.feed,30);
  const night=M.create(17,{deck:['mouse','lamp']});
  night.place('mouse',0,0);night.startWave();advance(night,1);
  assert(night.s.units[0].sleeping);
  night.place('lamp',0,1);advance(night,.25);
  assert(!night.s.units[0].sleeping);
}
{
  const g=M.create(0);
  g.startWave();advance(g,30);
  assert.deepEqual(g.s.guards,[false,false,false]);
  assert.equal(g.s.lives,3);
  advance(g,65);assert.equal(g.s.phase,'lost');
  const p=M.create(0,{mode:'puzzle1'});
  p.startWave();assert(!p.canPlace('mouse',0,1).ok);
  advance(p,24);assert.equal(p.s.phase,'lost');
  const a=M.create(0,{mode:'lottery',seed:1}),b=M.create(0,{mode:'lottery',seed:2});
  assert.notDeepEqual(a.getWavePreview(),b.getWavePreview());
  const limit=M.create(0,{mode:'limited'});
  limit.startWave();advance(limit,15);assert.equal(limit.s.currency,480);
  const belt=M.create(0,{mode:'conveyor',seed:88});
  assert(belt.place(belt.s.deck[0],0,0).ok);
  assert.equal(belt.s.deck.length,0);
  belt.startWave();advance(belt,3.25);assert.equal(belt.s.deck.length,1);
}
// Natural armoured opener in Regen auf Blech. A magnet strips armour before the mouse arrives.
for(const [deck,damage] of [[['mouse'],[8.5]],[['laser'],[49]],[['litter'],[30]],[['magnet','mouse'],[12,17]]]){
  const g=M.create(21,{deck});
  deck.forEach((type,i)=>assert(g.place(type,0,1-i).ok));
  g.startWave();advance(g,1);
  const tank=g.s.enemies.find(e=>e.type==='armor');
  assert.equal(tank.armor,!deck.includes('magnet'));
  assert.deepEqual(g.events.filter(e=>e.type==='hit'&&e.id===tank.id).map(e=>e.amount),damage);
  assert.equal(tank.maxHp-tank.hp,damage.reduce((sum,n)=>sum+n,0));
}
{
  const g=M.create(3,{helper:'diana'});
  assert(!g.useHelper(0).ok);
  g.startWave();advance(g,2);
  const [bird,other]=g.s.enemies,x=bird.x;
  assert(!g.useHelper(2).ok);
  assert(g.useHelper(0).ok);
  assert.equal(bird.x,x+.95);
  assert.equal(bird.stunnedUntil,g.s.time+2.6);
  assert.equal(other.stunnedUntil,0);
  assert(!g.useHelper(1).ok);
  advance(g,2.5);assert.equal(bird.x,x+.95);
  advance(g,.25);assert(bird.x<x+.95);
}
{
  const g=M.create(1,{helper:'martin'});
  g.startWave();advance(g,5);
  const vacuum=g.s.enemies.find(e=>e.type==='vacuum'),x=vacuum.x;
  assert(!g.useHelper(0).ok); // Only a carrot in this lane.
  assert(g.useHelper(1).ok);
  assert.equal(vacuum.stunnedUntil,g.s.time+6);
  assert(!g.useHelper(1).ok);
  advance(g,5.75);assert.equal(vacuum.x,x);
  advance(g,.5);assert(vacuum.x<x);
}
// Exercise every active card in a real incoming wave without injecting targets.
for(const type of Object.keys(M.UNITS)){
  if(['box','mint','lamp'].includes(type))continue;
  const g=M.create(39,{deck:[type,'box']});
  const close=['sleep','tree','diana','spring','fan','lara'].includes(type);
  assert(g.place(type,0,close?3:0).ok);
  if(type==='lara')assert(g.place('box',0,4).ok);
  const defender=g.s.units[0];
  g.startWave();advance(g,12);
  assert(defender.lastAttackAt>0,type+' never acted');
}
{
  const boosted=M.create(39,{deck:['mint','mouse']});
  const plain=M.create(39,{deck:['mouse']});
  for(const g of [boosted,plain]){
    g.place('mouse',0,0);
    if(g===boosted)g.place('mint',0,1);
    g.startWave();advance(g,3);
  }
  const shots=g=>g.events.filter(e=>e.type==='shoot').length;
  assert(shots(boosted)>shots(plain));
  const box=M.create(0);box.place('box',1,4);box.startWave();advance(box,5);
  assert(box.s.units[0].hp<M.UNITS.box.maxHp);
  assert(box.s.enemies[0].x>box.s.units[0].x);
}
{
  // A skipped break advances only the common food allowance, with no double payment.
  const pair=[M.create(0),M.create(0)];
  for(const g of pair){
    for(let r=0;r<3;r++)g.place('mouse',r,0);
    assert(g.startWave());
    assert(!g.startWave());
    for(let i=0;i<1800&&g.s.phase==='wave';i++)g.step(1/60);
    assert.equal(g.s.phase,'intermission');
    assert.equal(g.s.completedWaves,1);
    assert.equal(g.s.currency,10+45+10*Math.floor(g.s.combatTime/4));
  }
  const due=pair[0].getStartBonus(),before=pair[0].s.currency;
  assert(pair[0].startWave());advance(pair[1],8);
  assert.equal(pair[0].s.currency,before+due);
  assert.equal(pair[0].s.currency,pair[1].s.currency);
  assert.equal(pair[0].s.incomeIn,pair[1].s.incomeIn);
  for(const g of pair){
    assert.equal(g.s.phase,'wave');
    assert(!g.startWave());
    advance(g,30);
    assert.equal(g.s.phase,'won');
    assert(!g.startWave());
    const sequence=g.events.filter(e=>['waveStart','waveClear','win'].includes(e.type));
    assert.deepEqual(sequence.map(e=>[e.type,e.wave]),[
      ['waveStart',0],['waveClear',0],['waveStart',1],['waveClear',1],['win',undefined]
    ]);
  }
}
console.log('All 22 defenders, economy, cooldowns, terrain, rescue, puzzles and mode checks passed.');

// The market and factory finals must remain distinct even after reflection.
assert.equal(roster.size,22);
for(const [intro,final,spaces] of [[26,30,15],[31,35,13]]){
  const first=M.LEVELS[M.CAMPAIGN[intro-1]].cells.split('/');
  const id=M.CAMPAIGN[final-1],data=M.LEVELS[id];
  for(const rows of [first,first.slice().reverse()]){
    for(const mirror of [false,true]){
      const layout=rows.map(r=>mirror?[...r].reverse().map(t=>t==='>'?'<':t==='<'?'>':t).join(''):r);
      assert.notEqual(layout.join('/'),data.cells);
    }
  }
  const g=M.create(id,{deck:['mouse']});
  let valid=0;
  g.s.tiles.forEach((lane,r)=>{
    assert.ok(lane.filter(t=>t==='.').length>=1);
    lane.forEach((tile,c)=>{
      assert.equal(g.canPlace('mouse',r,c).ok,tile!=='*');
      if(tile!=='*')valid++;
    });
  });
  assert.equal(valid,spaces);
  if(final===30){
    assert.equal(data.cells.split('/')[1],'.<<>>');
  }else{
    assert.ok(g.place('mouse',0,1).ok);
    g.startWave();
    advance(g,8.25);
    assert.equal(g.s.units[0].col,2);
    assert.equal(g.s.feed,40);
  }
}

// Separate Klassikregeln, ohne die normalen Rätsel zu verändern.
{
  const g=M.create(0,{classic:true}),cash=g.s.currency;
  g.startWave();advance(g,4.25);
  assert.equal(g.s.currency,cash);
  assert.equal(g.s.portions.length,1);
  assert(g.collect());assert(!g.collect());
  assert.equal(g.s.currency,cash+10);
  advance(g,4);const oldest=g.s.portions[0];advance(g,10);
  assert(!g.s.portions.includes(oldest));
  advance(g,80);
  assert.equal(g.s.phase,'lost');assert.equal(g.s.leaks,1);
  assert.equal(M.create(0,{mode:'puzzle1',classic:true}).s.classic,false);
}

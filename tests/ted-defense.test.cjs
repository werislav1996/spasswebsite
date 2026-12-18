const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.resolve(__dirname,'../ted-defense.html'),'utf8');
const code=src.match(/<script>\/\* SEARCH ANCHOR: TED_DEFENSE_MODEL[\s\S]*?<\/script>/)[0];
const M=new Function('module',code.slice(8,-9)+';return module.exports;')({exports:{}});
function simulate(id,variant=0,mode) {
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
for(const mode of Object.keys(M.MODES)){
  const s=simulate(39,0,mode);
  if(mode==='endless'){
    assert(s.completedWaves>=6&&s.phase!=='won');
    assert.equal(s.totalWaves,Infinity);
  }else assert.equal(s.phase,'won',mode);
  console.log(mode,s.phase,s.completedWaves,'waves');
}
function advance(game,seconds){
  for(let i=0;i<seconds*4;i++)game.step(.25);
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
    g.startWave();
    for(let i=0;i<1800&&g.s.phase==='wave';i++)g.step(1/60);
    assert.equal(g.s.phase,'intermission');
  }
  const due=pair[0].getStartBonus(),before=pair[0].s.currency;
  pair[0].startWave();advance(pair[1],8);
  assert.equal(pair[0].s.currency,before+due);
  assert.equal(pair[0].s.currency,pair[1].s.currency);
  assert.equal(pair[0].s.incomeIn,pair[1].s.incomeIn);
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

// Run from the website root with node --test tests/age-of-ted.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');

const html = readFileSync(join(__dirname,'..','age-of-ted.html'),'utf8');
const scope = {};
const start = html.indexOf('(function (g) {', html.indexOf('AT.loadAssets='));
const end = html.indexOf('/* @AT:APP');
assert.ok(start > 0 && end > start);
runInNewContext(html.slice(start,end),scope,{filename:'age-of-ted.html'});
const {AT} = scope, {Engine,ERAS,BALANCE:C} = AT;
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-6, a+' != '+b);
function battle(era=0) {
  const e = new Engine(42);
  e.start(); e._nextAI = Infinity;
  for (const s of e.sides) { s.era=era; s.gold=10000; s.xp=5000; }
  return e;
}
function spawn(e,kind,side=0,x=800) {
  return e._spawn({id:e._id++,kind,level:0,era:e.sides[side].era,x},side);
}

test('all 49 unit variants train, march and keep the ordered tier and generation',()=>{
  assert.equal(ERAS.length,7); assert.equal(AT.CLASSES.length,7);
  assert.equal(new Set(ERAS.flatMap(e=>e.unitNames)).size,49);
  for(const [era,age] of ERAS.entries()) for(let kind=0;kind<7;kind++) {
    const e=battle(era), p=e.sides[0], info=e.unitInfo(kind);
    assert.equal(info.name,age.unitNames[kind]);
    assert.ok(info.cost>0 && info.training>0 && info.available);
    assert.ok(e.recruit(kind)); assert.equal(p.gold,10000-info.cost);
    assert.ok(e.upgrade(kind)); assert.ok(e.invest('logistics'));
    if(era<6)assert.ok(e.evolve());
    e.step(info.training+1);
    const [u]=e.units;
    assert.equal(u.era,era); assert.equal(u.kind,kind); assert.equal(u.level,0);
    assert.equal(u.hp,info.hp); assert.ok(u.x>AT.WORLD.spawnX[0]);
    assert.ok(e.unitInfo(kind).hp>u.hp);
    assert.equal(e.upgrade(kind),true);assert.equal(e.upgrade(kind),false);
  }
});

test('343 real hit combinations cover melee, arrows, splash, pierce and shields',()=>{
  const counters=[[4],[0,5],[5],[0],[1,2,6],[0,3],[3]];
  for(let era=0;era<7;era++)for(let kind=0;kind<7;kind++)for(let target=0;target<7;target++) {
    const e=battle(era),a=spawn(e,kind),b=spawn(e,target,1,825),hits=[];
    a.attackCooldown=0; b.hp=b.maxHp=10000;
    const expected=Math.max(0,a.damage*(counters[kind].includes(target)?1.45:1)-b.nativeGuard);
    e._unitAttacks(hits);e._advanceShots(1,hits);e._applyHits(hits);
    near(10000-b.hp,expected);assert.equal(b.nativeGuard,0);
    assert.equal(a.anim,'attack');assert.equal(e.shots.length,0);
  }
});

test('support prioritizes a wounded ally, respects range and never overheals',()=>{
  for(let era=0;era<7;era++){
    const e=battle(era),medic=spawn(e,6),patient=spawn(e,5),far=spawn(e,0,0,1100);
    patient.hp-=5;far.hp=1;medic.attackCooldown=0;e._unitAttacks([]);
    assert.equal(patient.hp,patient.maxHp); assert.equal(far.hp,1);
    assert.ok(e.takeEvents().some(v=>v.type==='heal'&&v.amount===5));
  }
});

test('economy, recovery, queue capacity, two investments and a shared EP balance',()=>{
  const e=battle(),s=e.sides[0], normal=e.income(), original=e.unitInfo(0);
  s.gold=0;assert.equal(e.recruit(3),false);e.step(4);assert.ok(e.recruit(3));
  e.sides[1].era=2;assert.ok(e.income()>normal);
  s.gold=2000;
  for(const type of ['logistics','studies']){
    assert.ok(e.invest(type));assert.ok(e.invest(type));assert.equal(e.invest(type),false);
  }
  assert.ok(e.unitInfo(0).training<original.training);
  assert.ok(e.recruit(1));assert.ok(e.recruit(2));assert.equal(e.recruit(4),false);
  const xp=s.xp;e.step(1);near(s.xp,xp+1.7);
  s.xp=e.evolutionInfo().cost;spawn(e,4,1);assert.ok(e.special());assert.equal(e.evolve(),false);
  assert.equal(e.turretInfo(0,0,3).available,false);
  for(const k of [-1,7,2.1,NaN])assert.equal(e.recruit(k),false);
});

test('construction quotes stay independent of the selected crew, slot and level',()=>{
  const e=battle(),s=e.sides[0];
  s.gold=144;
  assert.equal(e.buyTurret(0,0,1),false);
  s.gold=145;
  assert.ok(e.buyTurret(0,0,1));
  assert.equal(s.gold,0);
  assert.equal(e.turretBuildCost(1),145);
  assert.equal(e.turretInfo(0,0,1).cost,78);
  const swap=e.turretInfo(0,0,2);
  assert.deepEqual([swap.mode,swap.grossCost,swap.refund,swap.cost],['replace',190,72,118]);
  s.gold=5000;
  assert.ok(e.buyTurretSlot(1));
  for(let i=0;i<7;i++){
    if(i)assert.ok(e.evolve());
    for(let k=0;k<3;k++){
      const quote=e.turretBuildCost(k);
      assert.equal(e.turretInfo(1,0,k).cost,quote);
      assert.equal(quote,Math.round(C.turrets[k].cost*ERAS[i].price));
    }
    if(i){
      const info=e.turretInfo(0,0,1);
      assert.equal(info.mode,'upgrade');
      assert.equal(info.grossCost,e.turretBuildCost(1));
      assert.equal(info.level,1);
    }
  }
});

test('all 21 towers upgrade, change crew, sell and pay exact net costs',()=>{
  for(let era=0;era<7;era++)for(let kind=0;kind<3;kind++) {
    const e=battle(era),s=e.sides[0];
    assert.equal(e.buyTurretSlot(2),false);
    for(let slot=1;slot<4;slot++)assert.ok(e.buyTurretSlot(slot));
    for(let level=1;level<=3;level++){
      const old=s.turrets[3],gold=s.gold,info=e.turretInfo(3,0,kind);
      assert.ok(e.buyTurret(3,0,kind));near(s.gold,gold-info.cost);
      const next=s.turrets[3];assert.equal(next.level,level);
      if (old) assert.ok(next.damage>old.damage && next.period<old.period);
    }
    assert.equal(e.buyTurret(3,0,kind),false);
    const target=spawn(e,5,1,280),behind=spawn(e,5,1,290),hits=[];
    e._turretAttacks(1);e._advanceShots(1,hits);e._applyHits(hits);
    assert.ok((kind===1 && era===3) ? behind.hp<behind.maxHp && target.hp===target.maxHp : target.hp<target.maxHp);
    if(kind===0)assert.equal(target.slowUntil,era===0?2.2:1.5);
    if(era===5 && kind===0)assert.equal(target.stunUntil,.42);
    if(era===2 && kind===2)assert.equal(behind.slowUntil,.9);
    if(kind===2 || (kind===1&&era===6))assert.ok(behind.hp<behind.maxHp);
    const replacement=(kind+1)%3,gold=s.gold,info=e.turretInfo(3,0,replacement);
    assert.ok(e.buyTurret(3,0,replacement));near(s.gold,gold-info.grossCost+info.refund);
    const refund=Math.floor(s.turrets[3].value*.5),before=s.gold;
    assert.ok(e.sellTurret(3));near(s.gold,before+refund);assert.equal(e.sellTurret(3),false);
    near(s.gold,10000+s.stats.goldEarned-s.stats.goldSpent);
  }
});

test('seven specials have separate patterns, sounds, cooldowns and controlled damage',()=>{
  const sounds=new Set(),music=new Set(),names=new Set();
  for(const [era,age] of ERAS.entries()) {
    const e=battle(era),s=e.sides[0];
    assert.equal(e.special(),false);
    const victim=spawn(e,5,1,745);victim.stationary=true;
    assert.ok(e.special());assert.equal(e.special(),false);
    near(s.xp,5000-age.specialCost);near(s.specialCooldown,age.specialCooldown);
    assert.equal(e.shots.length+e._scheduled.length,age.specialPattern.length);
    names.add(e.shots[0].kind);
    e.step(2);assert.ok(victim.hp<victim.maxHp);assert.equal(e.sides[1].hp,C.baseHp);
    e.step(age.specialCooldown);assert.equal(e.specialInfo().cooldown,0);
    const audio=new AT.Audio(), sequence=[];
    audio.setEra(era);audio._tone=(f,d,v,o)=>sequence.push([f,d,o.end]);audio._noise=(d,v,o)=>sequence.push([d,o.frequency]);
    audio._special(era,0,1,0);sounds.add(JSON.stringify(sequence));
    const notes=[];
    audio._lead=(f,at,d,theme)=>notes.push([theme.name,f]);
    for(let i=0;i<8;i++)audio._musicStep(i,i);
    music.add(JSON.stringify(notes));const calm=JSON.stringify(notes);
    notes.length=0;audio._danger=1;
    for(let i=0;i<8;i++)audio._musicStep(i,i);
    assert.notEqual(JSON.stringify(notes),calm);
  }
  for(const group of [sounds,music,names])assert.equal(group.size,7);
});

test('four AI plans at three difficulties obey production prices and react to public threats',()=>{
  assert.equal(AT.TED_TACTICS.length,4);
  for(const {id:tactic} of AT.TED_TACTICS){
    const delays=[];
    for(const difficulty of ['easy','normal','hard']){
      const e=new Engine(57,{difficulty,tactic});e.start();e.step(1);delays.push(e._nextAI);
      assert.equal(e.strategy,tactic);
      const ai=e.sides[1];e.step(19);
      if(tactic==='economy')assert.ok(ai.logistics>0);
      for(let i=0;i<3;i++)spawn(e,1,0,1200+i*35);
      e._nextStrategy=0;e._nextAI=0;e._thinkAI();assert.equal(e.strategy,'fortress');
      e.sides[0].era=1;e.units=e.units.filter(u=>u.side);e._nextStrategy=0;e._nextAI=0;
      e._thinkAI();assert.equal(e.strategy,'research');
      for(let i=0;i<50;i++){
        e.step(1);near(ai.gold,C.startingGold+ai.stats.goldEarned-ai.stats.goldSpent);
        assert.ok(ai.gold>=0 && ai.queue.length<=3);
      }
    }
    assert.ok(delays[0]>delays[1]&&delays[1]>delays[2]);
  }
});

function play(mode,index,orders) {
  const e=new Engine(42,{mode,index});e.start();
  let next=0;
  for(let i=0;i<480&&e.phase==='playing';i++){
    if(orders){
      if(e.mission?.route)e.dispatchEscort();
      if(!e.mission?.budget)e.evolve();
      if(e.mission?.goal==='research')e.invest('studies');
      else if(e.units.filter(u=>u.side).length>=3&&(e.sides[0].era===6||e.mission?.budget||e.time<35))e.special();
      while(e.recruit(orders[next%orders.length]))next++;
    }
    e.step(1);e.takeEvents();
  }
  const result=e.result();e.step(1);assert.equal(e.time,result.time);
  assert.equal(e.phase,'ended');assert.equal(e.recruit(0),false);assert.ok(e.outcome);
  return result;
}

test('all 14 missions and three challenges can be won by legal orders and lost by inaction',()=>{
  assert.equal(AT.MISSIONS.length,14);assert.equal(AT.CHALLENGES.length,3);
  for(let era=0;era<7;era++)assert.equal(AT.MISSIONS.filter(m=>m.era===era).length,2);
  const heavy=[5,6,1,2],archers=[0,1,1,0,2],siege=[0,2,2,0,1,1];
  for(const [mode,plans] of [
    ['campaign',[heavy,archers,archers,archers,heavy,siege,heavy,archers,heavy,heavy,siege,heavy,heavy,heavy]],
    ['challenge',[archers,heavy,archers]]
  ])for(const [index,orders] of plans.entries()){
    assert.equal(play(mode,index,orders).winner,0,mode+' '+(index+1));
    assert.equal(play(mode,index,null).winner,1,mode+' '+(index+1));
  }
});

test('mission 9 needs two separate secured departures, a surviving cart and actual arrival',()=>{
  const route=()=>{
    const e=new Engine(13,{mode:'campaign',index:8});e.start();e._nextAI=Infinity;
    e.units=[e.ward];return e;
  };
  const e=route(),w=e.ward;
  assert.equal(w.x,430);assert.ok(!w.stationary);
  assert.equal(e.dispatchEscort(),false);
  e.step(2);assert.ok(w.x>430 && w.x<620);
  e.step(20);assert.equal(w.x,620);assert.equal(e.dispatchEscort(),false);
  const guard=spawn(e,2,0,640);
  e.step(4);assert.equal(w.x,620);assert.equal(e.routeIndex,0);
  const foe=spawn(e,3,1,660);
  assert.equal(e.dispatchEscort(),false);foe.hp=0;
  w.hp=w.maxHp/2;assert.ok(e.dispatchEscort());assert.ok(w.hp>w.maxHp/2);
  assert.equal(e.dispatchEscort(),false);e.step(25);
  assert.equal(w.x,865);assert.equal(e.routeIndex,1);assert.equal(e.winner,null);
  e.step(4);assert.equal(w.x,865);const speed=w.speed;
  guard.hp=0;assert.equal(e.dispatchEscort(),false);spawn(e,1,0,830);
  assert.ok(e.dispatchEscort());assert.ok(w.speed>speed);assert.equal(e.dispatchEscort(),false);
  e.step(2);assert.ok(w.x>865 && w.x<1150);assert.equal(e.winner,null);
  e.step(20);assert.equal(w.x,1150);assert.equal(e.winner,0);assert.ok(e.time<110);
  e.reset();e.start();assert.equal(e.routeIndex,0);assert.equal(e.ward.x,430);assert.equal(e.ward.speed,speed);
  for(const releases of [0,1]){
    const idle=route();spawn(idle,3,0,625);idle.step(25);
    if(releases)assert.ok(idle.dispatchEscort());
    idle.step(60);idle.step(30);assert.equal(idle.winner,1);assert.equal(idle.time,110);
    assert.equal(idle.ward.x,releases?865:620);assert.ok(idle.ward.hp>0);
  }
  const lost=route();lost.step(5);lost._applyHits([{targetId:lost.ward.id,side:1,amount:1e6}]);
  lost.step(.1);assert.equal(lost.winner,1);assert.ok(!lost.dispatchEscort());
  const post=new Engine(42,{mode:'campaign',index:3});post.start();post._nextAI=Infinity;
  post.units=[post.ward];post.step(60);post.step(30);
  assert.equal(post.ward.x,430);assert.ok(post.ward.stationary);assert.equal(post.winner,0);
  assert.equal(post.dispatchEscort(),false);
});

test('objective constraints and restart state are enforced in the engine',()=>{
  const scenario=(mode,index)=>{const e=new Engine(13,{mode,index});e.start();return e;};
  const budget=scenario('campaign',7),s=budget.sides[0];
  budget.step(5);assert.equal(s.gold,1280);assert.equal(budget.invest('studies'),false);
  budget._applyHits([{targetId:budget.units[0].id,side:0,amount:10000}]);assert.equal(s.stats.bounty,0);
  const flag=scenario('campaign',5);flag.units=[];spawn(flag,0,0,830);flag.step(2);assert.ok(flag.held>1);
  spawn(flag,0,1,870);flag.step(.1);assert.equal(flag.held,0);
  const escort=scenario('campaign',3);escort.ward.hp=0;escort.step(.1);assert.equal(escort.winner,1);
  const boss=scenario('campaign',13);assert.equal(boss.units.filter(u=>u.boss).length,5);
  const noTowers=scenario('challenge',0);assert.equal(noTowers.buyTurret(0),false);
  const lab=scenario('challenge',1);lab.sides[0].xp=5000;assert.equal(lab.evolve(),false);
  const survival=scenario('survival',0);survival.step(55);
  assert.ok(survival.wave>=3&&survival.sides[1].era>=1&&survival.sides[1].stats.goldSpent>0);
  survival.reset();assert.equal(survival.wave,0);assert.equal(survival.mode,'survival');
  assert.equal(survival.units.length,0);
});

test('seeded free battles are reproducible and finish without a player purchase',()=>{
  const a=play('skirmish',0,null),b=play('skirmish',0,null);
  assert.deepEqual(a,b);assert.equal(a.winner,1);
});

test('an emergency order spends EP once and cannot rush the wrong queued unit',()=>{
  const e=battle(),s=e.sides[0];
  e.recruit(5);e.recruit(3);
  const first=e.expressInfo(),gold=s.gold;
  s.xp=0;assert.equal(e.express(),false);
  s.xp=e.evolutionInfo().cost;
  assert.equal(e.express(0,first.id),true);
  assert.equal(s.gold,gold);assert.equal(e.units[0].kind,5);
  assert.equal(e.evolutionInfo().remaining,first.cost);
  assert.equal(e.express(0,first.id),false);assert.equal(s.queue.length,1);
  assert.equal(s.stats.production[5].cost,C.units[5].cost);
  assert.equal(s.stats.production[5].count,1);
});

test('Spartan spears break shields and powder charges have a wider blast',()=>{
  for(const [era,kind] of [[1,1],[4,2]]){
    const e=battle(era),hits=[];
    e.buyTurret(0,0,kind);const t=e.sides[0].turrets[0];
    const front=spawn(e,0,1,300),rear=spawn(e,1,1,405);
    e._turretAttacks(.5);e._advanceShots(1,hits);e._applyHits(hits);
    if(era===1){assert.equal(front.nativeGuard,0);near(front.maxHp-front.hp,t.damage);}
    if(era===4)assert.ok(rear.hp<rear.maxHp);
  }
});

test('survival waits for paid wave orders and uses the selected difficulty',()=>{
  const clocks=[];
  for(const difficulty of ['easy','normal','hard']){
    const e=new Engine(1,{mode:'survival',difficulty});e.start();e.step(.1);
    clocks.push(e.nextWave);
    e.wave=8;e.nextWave=e.time;e._waveOrders=[5,2];
    while(e.sides[1].queue.length<3)assert.ok(e.recruit(3,1));
    e.step(.1);assert.equal(e.wave,8);assert.equal(e._waveOrders.length,2);
  }
  assert.ok(clocks[0]>clocks[1]&&clocks[1]>clocks[2]);
});

test('both armies keep the original release point when a shooter moves or a tower recoils',()=>{
  const r=Object.create(AT.Renderer.prototype);
  for(let era=0;era<7;era++)for(const side of [0,1]){
    const direction=side?-1:1;
    for(const kind of [1,2,4,5,6]){
      const e=battle(era),u=spawn(e,kind,side);
      spawn(e,0,1-side,800+direction*80);
      u.attackCooldown=0;e._unitAttacks([]);
      if(kind===4&&era<6){assert.equal(e.shots.length,0);continue;}
      const shot=e.shots[0],p=r._shotPosition(shot,0);
      assert.equal(shot.era,era);
      assert.ok(direction*(p.x-shot.fromX)>0 && p.y<0);
      u.x+=direction*100;e.units.length=0;shot.age=.23;
      assert.deepEqual(r._shotPosition(shot,0),p);
      near(r._shotPosition(shot,1).x,shot.toX);
    }
    for(let kind=0;kind<3;kind++){
      const e=battle(era);
      assert.ok(e.buyTurret(0,side,kind));
      spawn(e,0,1-side,side?1310:290);
      e._turretAttacks(1);
      const shot=e.shots[0],p=r._shotPosition(shot,0);
      shot.age=.13;
      assert.deepEqual(r._shotPosition(shot,0),p);
      near(r._shotPosition(shot,1).x,shot.toX);
    }
  }
});

test('impact markers use the actual splash radius and skip single hits and bases',()=>{
  const r=Object.create(AT.Renderer.prototype);r.width=900;r.height=500;r.reset();
  for(const [era,kind] of [[3,2],[4,2],[4,5],[6,2]]){
    const e=battle(era),u=spawn(e,kind);
    spawn(e,0,1,870);u.attackCooldown=0;
    e._unitAttacks([]);e._advanceShots(2,[]);
    const evt=e.takeEvents().find(event=>event.type==='impact');
    r.effects=[];r.onEvent(evt);
    assert.equal(r.effects.length,u.splash?1:0);
    if(u.splash){
      assert.equal(r.effects[0].radius,u.splash);
      assert.equal(r.effects[0].x,870);
      r.onEvent({...evt,base:true});r.onEvent({...evt,special:true});
      assert.equal(r.effects.length,1);
    }
  }
});

test('a support unit turns towards a patient and switches back to ranged fire',()=>{
  for(let era=0;era<7;era++){
    const e=battle(era),u=spawn(e,6),ally=spawn(e,3,0,745);
    spawn(e,0,1,898);ally.hp--;u.attackCooldown=0;e._unitAttacks([]);
    assert.equal(u.healTarget,745);assert.equal(e.shots.length,0);
    u.attackCooldown=0;e._unitAttacks([]);
    assert.equal(u.healTarget,null);assert.equal(e.shots[0].attacker,6);
  }
});

test('training and a new age preserve the old troops and the installed weapon',()=>{
  const e=battle(),s=e.sides[0];
  assert.ok(e.recruit(1));assert.ok(e.buyTurret(0,0,1));
  assert.ok(e.upgrade(1));assert.ok(e.evolve());
  assert.ok(e.buyTurretSlot(1));assert.ok(e.buyTurret(1,0,1));
  assert.ok(e.recruit(1));e.step(5);
  assert.equal(e.units.map(u=>u.era+'-'+u.level).join(),'0-0,1-1');
  assert.equal(s.turrets[0].era,0);assert.equal(s.turrets[1].era,1);
  assert.ok(e.buyTurret(0,0,1));assert.equal(s.turrets[0].era,1);
});

test('Nur wartende Aufträge lassen sich einmalig zum Kaufpreis stornieren',()=>{
  const e=battle(),p=e.sides[0],gold=p.gold;
  for(const kind of [0,1,2])assert.ok(e.recruit(kind));
  const [active,waiting,last]=p.queue;
  assert.equal(e.cancelWaiting(active.id),false);
  assert.equal(e.cancelWaiting(waiting.id),waiting);
  assert.equal(e.cancelWaiting(waiting.id),false);
  near(p.gold,gold-active.cost-last.cost);
  near(p.stats.goldSpent,active.cost+last.cost);
  assert.equal(p.stats.orders,2);
  assert.equal(p.stats.production[1].count,0);
  assert.ok(e.express(0,active.id));
  assert.equal(e.cancelWaiting(last.id),false);
});

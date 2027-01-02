'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const fresh=(free=false)=>{const g=new MC.Game();g.start(free);return g};
function arrive(g,id){
 const {x,y}=typeof id==='string'?MC.loc(id):id;
 for(const v of [g.s.player,g.currentCar()].filter(Boolean))Object.assign(v,{x,y,speed:0});
 g.update(1/60)
}
function take(g,id){
 if(g.currentCar())g.exitCar(true);
 const v=g.s.cars.find(v=>v.id===id);
 Object.assign(g.s.player,{x:v.x-32,y:v.y});
 assert.ok(g.enterCar(v),id);g.update(1/60)
}
test('34 playable models, missions and pickups are accessible',()=>{
 const g=fresh(true),types=new Set();
 for(const v of g.s.cars.filter(c=>!c.traffic&&c.kind==='civil')){
   assert.ok(g.isClear(v.x,v.y,v.radius),v.id);take(g,v.id);types.add(v.type);
   assert.ok(g.exitCar())
 }
 assert.equal(types.size,34);
 for(const item of Object.values(MC.book)){
   if(!item[2])continue;
   const q=MC.loc(item[2]);assert.ok(g.isClear(q.x,q.y,13),q.label)
 }
 for(const q of g.s.pickups)assert.ok(g.isClear(q.x,q.y,13))
});
test('A driver stops, leaves the vehicle once and the player keeps it',()=>{
 const g=fresh(true),v=g.s.cars.find(c=>c.traffic);
 Object.assign(g.s.player,{x:v.x,y:v.y-34});
 assert.equal(g.enterCar(v),false);assert.ok(v.brakeAt>0);
 for(let i=0;i<20;i++)g.update(1/60);
 assert.ok(g.enterCar(v));assert.equal(v.traffic,false);assert.equal(g.s.wanted,1);
 assert.equal(g.s.pedestrians.filter(v=>v.driver).length,1);
 g.exitCar(true);assert.ok(g.enterCar(v));assert.equal(g.s.wanted,1);
 assert.equal(g.s.pedestrians.filter(v=>v.driver).length,1)
});
test('The first heist works with continuous movement, braking and E alone',()=>{
 const g=fresh(),p=g.s.player;
 const step=input=>{g.update(1/60,input);g.drainEvents();assert.notEqual(g.s.mode,'failed')};
 function move(x,y,r=15){
   const goal={x,y};
   for(let i=0;i<900;i++){
     const d=MC.distance(p,goal);if(d<r)break;
     const k=p.inCar?Math.min(1,d/114):1;
     step({moveX:(x-p.x)/d*k,moveY:(y-p.y)/d*k,sprint:true})
   }
   for(let i=0;i<20&&g.currentCar()?.speed>42;i++)step({brake:true});
   assert.ok(MC.distance(p,goal)<r+95,'unreachable waypoint '+x+','+y)
 }
 const press=()=>step({interactPressed:true});
 move(350,500);press();move(400,1858,62);move(1580,1900,56);move(1590,1990,40);
 assert.equal(g.s.passenger,'diana');
 move(1200,1880,55);move(1200,1120,64);move(794,1060,46);
 assert.ok(g.s.scene);press();press();assert.equal(p.inCar,null);
 move(1110,1020);move(1110,790);move(945,787);assert.equal(g.s.bag,true);
 move(1100,787);move(1100,998);move(815,1044,37);press();
 assert.equal(g.s.mode,'choice')
});
for(const branch of ['garage','pier'])test('Campaign through '+branch+' with a replacement car and a saved game',()=>{
 const g=fresh();take(g,'park-0');arrive(g,'club');arrive(g,'market');
 g.update(1/60,{interactPressed:true});g.exitCar(true);arrive(g,'case');
 assert.ok(g.s.bag);assert.equal(g.s.criminals.length,4);
 take(g,'park-2');assert.equal(g.s.mode,'choice');g.choose(branch);
 const disk=JSON.parse(JSON.stringify(g.checkpoint));
 g.fail('Im Spital');assert.ok(g.restore(disk));
 assert.equal(g.s.player.inCar,'park-2');assert.equal(g.s.passenger,'diana');
 assert.ok(g.s.bag);assert.equal(g.s.police[0],g.s.cars.find(v=>v.id==='unit-0'));
 arrive(g,branch);assert.equal(g.s.mission.phase,'call');
 assert.equal(!!g.s.garageSlot,branch==='garage');
 const cash=g.s.cash;g.pay(2,800);assert.equal(g.s.cash,cash);
 arrive(g,'phone');
 if(branch==='garage'){
   assert.equal(g.s.mission.phase,'classic');take(g,'classic');arrive(g,'garage')
 }else{
   assert.equal(g.s.mission.phase,'contact');arrive(g,'pier');arrive(g,'station')
 }
 assert.equal(g.s.mission.phase,'cab');
 take(g,'park-6');arrive(g,'station');arrive(g,'ally');arrive(g,'yard');
 assert.equal(g.s.mission.phase,'rescue');g.update(1/60);assert.equal(g.s.mission.phase,'rescue');
 g.exitCar(true);arrive(g,'yard');assert.equal(g.s.passenger,'lara');
 take(g,'park-6');arrive(g,'garage');arrive(g,'phone');
 for(let index=0;index<MC.Extra.episodes.length;index++){
   assert.equal(g.s.episode.index,index);g.update(1/60,{interactPressed:true});
   for(const [part,[place,,kind]] of MC.Extra.episodes[index][5].entries()){
     const e=g.s.episode;
     assert.equal(e.part,part);
     assert.ok(g.restore(g.snapshot()));g.s.scene=null;
     if(kind==='foot'){if(g.currentCar())g.exitCar(true)}
     else take(g,({taxi:'park-6',medic:'fleet-16',large:'park-7',van:'park-5'})[kind]||(index===8&&part===2?'park-2':'park-0'));
     if(index===2&&part===1){
       arrive(g,'pier');assert.equal(g.s.episode.index,2);
       arrive(g,'station');assert.equal(g.s.episode.second,true)
     }
     if(index===3&&part===1)assert.ok(MC.Campaign.act(g,branch==='garage'?'lara':'diana'));
     if(index===0&&!part||index===1&&!part||index===6){
       const repeat=index===0||index===6&&part===1?2:1;
       for(let n=0;n<repeat;n++){
         arrive(g,g.target());assert.ok(MC.Campaign.act(g),'action '+index+'-'+part)
       }
     }else{
       if(g.s.episode?.index===index&&g.s.episode.part===part)arrive(g,g.s.goal);
       if(index===4&&part===2&&g.s.episode.index===4){
         g.s.time=Math.ceil(g.s.time/16)*16+1;arrive(g,'pier')
       }
       if(index===0&&part){
         g.currentCar().health=46;assert.ok(MC.Campaign.act(g));
         for(let t=0;t<110;t++)g.update(1/60);
         assert.equal(g.currentCar().health,100)
       }
     }
   }
 }
 assert.equal(g.s.wanted,5);arrive(g,'pier');assert.equal(g.s.mode,'ending');
 const end=branch==='garage'?'ted':'diana';g.choose(end);
 assert.equal(g.s.mode,'won');assert.equal(g.s.finish,end);
 assert.deepEqual(g.s.completed,Array.from({length:15},(_,i)=>i+1));g.roam();assert.equal(g.s.mission.phase,'free');assert.equal(g.s.wanted,0)
});
test('Wanted levels escalate, cool down and allow arrest and recovery',()=>{
 const g=fresh(true);
 for(let i=1;i<=5;i++){
   g.setWanted(i);assert.equal(g.s.police.filter(v=>v.active).length,i);
   assert.equal(!!g.s.barriers.length,i>=4);assert.equal(g.s.police.some(v=>v.active&&v.chief),i>=3)
 }
 for(let i=0;i<1000;i++)g.pressure(.1);assert.equal(g.s.wanted,0);
 approach(g);
 for(let i=0;i<300;i++)g.update(1/60);
 assert.equal(g.s.failure,'Festgenommen');g.recover();assert.equal(g.s.wanted,0);
 assert.equal(g.s.player.x,MC.loc('police').x);
 g.s.player.safe=0;g.damage(101);assert.equal(g.s.failure,'Im Spital');g.recover();
 assert.equal(g.s.health,100);assert.equal(g.s.player.x,MC.loc('shelter').x)
});
test('A patrol car alone cannot start or finish an arrest',()=>{
 const g=fresh(true),s=g.s;
 g.setWanted(1);
 Object.assign(s.police[0],{x:s.player.x+15,y:s.player.y});
 for(let i=0;i<360;i++)g.pressure(1/60);
 assert.equal(s.mode,'playing');assert.equal(s.pressure,0)
});
function approach(g){
 const s=g.s,v=s.police[0];
 g.setWanted(1);
 Object.assign(v,{x:s.player.x+99,y:s.player.y,angle:Math.PI,speed:170});
 for(let i=0;i<10;i++){
   g.update(1/60);assert.equal(s.pressure,0);assert.ok(!v.officer)
 }
 for(let i=0;i<25;i++)g.update(1/60);
 assert.equal(v.speed,0);assert.equal(v.officer.phase,'exit');assert.equal(s.pressure,0);
 return v
}
test('Officers must finish the exit animation and reach Martin, even after restoring',()=>{
 const g=fresh(),v=approach(g);
 const stationary=v.x;g.save();g.restore();
 const s=g.s,unit=s.police[0];assert.equal(unit.officer.phase,'exit');
 for(let i=0;i<10;i++){g.update(1/60);assert.equal(s.pressure,0)}
 for(let i=0;i<185;i++)g.update(1/60);
 assert.ok(s.pressure>0);assert.equal(unit.officer.phase,'chase');
 assert.equal(unit.x,stationary);assert.ok(MC.distance(unit.officer,s.player)<32);
 g.setWanted(0);assert.equal(s.pressure,0);assert.equal(unit.officer,null)
});
test('Only an officer beside a stationary vehicle can arrest its driver',()=>{
 const g=fresh(true);take(g,'park-0');const v=approach(g),s=g.s;
 for(let i=0;i<110;i++)g.update(1/60);
 assert.equal(v.officer.phase,'chase');assert.ok(s.pressure>0);
 assert.ok(MC.distance(g.footTarget(v.officer),v.officer)<15);
 for(let i=0;i<185;i++)g.update(1/60);
 assert.equal(s.failure,'Festgenommen')
});
test('Moving away breaks contact and the officer must reboard before driving',()=>{
 const g=fresh(true);take(g,'park-0');const v=approach(g),s=g.s;
 for(let i=0;i<110;i++)g.update(1/60);
 assert.ok(s.pressure>0);
 const x=v.x,y=v.y;
 let returning=false,boarding=false,resumed=false;
 for(let i=0;i<210;i++){
   g.update(1/60,{moveY:1});
   if(i>6)assert.equal(s.pressure,0);
   if(v.officer){
     assert.equal(v.speed,0);assert.equal(x,v.x);assert.equal(y,v.y);
     if(v.officer.phase==='return')returning=true;
     if(v.officer.phase==='board')boarding=true
   }else if(v.speed>0){resumed=true;break}
 }
 assert.ok(returning&&boarding&&resumed);assert.equal(s.mode,'playing')
});
test('Collection feedback reports only the actual gain, remains silent at capacity and refreshes on respawn',()=>{
 const g=fresh(true),s=g.s,q=s.pickups.find(v=>v.kind===1);
 s.ammo[1]=MC.gear[1].stock*2-3;arrive(g,q);
 assert.equal(q.gain,3);assert.equal(q.collected,s.time);
 assert.equal(g.drainEvents().filter(e=>e.type==='item'&&e.kind===1).length,1);
 q.wait=0;g.collect(0);assert.equal(q.wait,0);
 assert.ok(!g.drainEvents().some(e=>e.type==='item'));
 s.ammo[1]-=5;g.update(1/60);assert.equal(q.gain,5);assert.equal(q.wait,42)
});
test('City pickups, inventory, bystanders and replenishment',()=>{
 const g=fresh(true),s=g.s;
 for(let i=1;i<=4;i++){
   const q=s.pickups.find(v=>v.kind===i);arrive(g,q);
   assert.equal(s.selected,i);assert.ok(q.wait>0);
   q.wait=0;g.collect(0);q.wait=0;g.collect(0);
   assert.equal(q.wait,0);assert.equal(s.ammo[i],MC.gear[i].stock*2)
 }
 g.cycle();assert.equal(s.selected,0);g.cycle(-1);assert.equal(s.selected,4);
 const cash=s.cash;g.fall(s.pedestrians[0]);assert.equal(s.cash,cash);
 assert.equal(s.wanted,2);assert.ok(s.rescue);assert.ok(s.pedestrians[0].down);
 s.health=44;arrive(g,s.pickups.find(v=>v.kind==='aid'));assert.equal(s.health,100)
});
test('Free play jobs can be completed without touching the campaign',()=>{
 for(const [id,[,start,end,pay]] of Object.entries(MC.jobs)){
   const g=fresh(true);arrive(g,start);g.visit();assert.equal(g.s.job?.id,id);
   if(id==='delivery'){arrive(g,end);assert.ok(g.s.job);take(g,'park-5')}
   arrive(g,end);if(id==='keys')arrive(g,start);
   assert.equal(g.s.job,null);assert.equal(g.s.cash,pay);assert.equal(g.s.stats.jobs,1);
   assert.ok(!g.drainEvents().some(e=>e.type==='save'))
 }
});
test('A wreck in free play cannot start the oldtimer mission',()=>{
 const g=fresh(true);take(g,'classic');g.s.player.safe=0;g.damage(101);
 assert.equal(g.s.player.inCar,null);assert.equal(g.s.mission.phase,'free');
 assert.ok(g.isClear(g.s.player.x,g.s.player.y,13))
});

// Follow the live streets with the same directional input on foot and in a car.
function pilot(g){
 const p=g.s.player;
 function step(input){
   g.update(MC.CONFIG.step,input);assert.equal(g.s.mode,'playing');
   return g.drainEvents()
 }
 function move(x,y,r=20,throttle=.93,stop=false){
   const goal={x,y};
   for(let i=0;i<490;i++){
     const d=MC.distance(p,goal);if(d<r)break;
     const k=p.inCar?Math.min(throttle,d/125):1;
     step({moveX:(x-p.x)/d*k,moveY:(y-p.y)/d*k,sprint:true})
   }
   assert.ok(MC.distance(p,goal)<r,'unreachable waypoint '+x+','+y);
   if(stop)for(let i=0;i<45&&g.currentCar()?.speed>1;i++)step({brake:true})
 }
 return {step,move}
}
test('From a regular start, walk to the Zürisee, skim MINI MART and steer away',()=>{
 const g=fresh(true),{step,move}=pilot(g);
 move(1090,500);move(1090,909);step({interactPressed:true});
 const c=g.currentCar();assert.equal(c.id,'park-3');
 for(const point of [[1180,1110,50],[1195,350,47],[395,358,48],
     [400,-135,25,.66,true],[304,-120,12,.4,true],[296,27,15,.6]])move(...point);
 const hp=c.health;
 for(let i=0;i<36;i++)step({moveX:-.065,moveY:1});
 assert.ok(c.contacts.includes('wall:b80_80')&&c.speed>260);
 const x=c.x;
 for(let i=0;i<30;i++)step({moveX:.5,moveY:1});
 assert.ok(!c.contacts.includes('wall:b80_80')&&c.x>x+40&&c.speed>300);
 assert.equal(c.health,hp)
});
test('Millimeterarbeit pays once for driving the Nachtbus into the bay and holding the brake',()=>{
 const g=fresh(true),s=g.s,{step,move}=pilot(g);
 assert.ok(MC.Calls.start(g,5));take(g,'park-7');
 assert.equal(g.currentCar().type,7);
 for(const point of [[2790,400,46],[2800,1120,48],[1190,1120,30,.9,true],
     [1300,1120,15,.5,true],[1525,1120,15,.65,true]])move(...point);
 const cash=s.cash;
 assert.equal(s.call.id,5);assert.equal(g.currentCar().speed,0);
 let payouts=0;
 for(let i=0;i<135;i++){
   payouts+=step({brake:true}).filter(e=>e.type==='payout').length;
   if(i===59)assert.ok(s.call?.progress>=1&&s.call.progress<2)
 }
 assert.equal(s.call,null);assert.equal(payouts,1);
 assert.equal(s.cash,cash+MC.Calls.jobs[5].pay);assert.equal(s.assets.cityLife.runs[5],1)
});

test('Strict release confiscates equipment only on arrest',()=>{
 for(const reason of ['Festgenommen','Im Spital']){
  const g=fresh(true),s=g.s;
  s.ammo[1]=10;s.selected=1;
  g.fail(reason);g.recover(true);
  assert.equal(s.ammo[1],reason==='Festgenommen'?-1:10);
  assert.equal(s.selected,reason==='Festgenommen'?0:1);
  assert.equal(g.s.ammo[0],0);
 }
});

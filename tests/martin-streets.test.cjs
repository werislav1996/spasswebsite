'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const {District:D,Altstadt:A,Streets:R}=MC;
function fresh(free=true){const g=new MC.Game();g.start(free);return g}
function frame(g,n=1){for(let i=0;i<n;i++){g.update(1/60);g.drainEvents()}}
function move(g,q){
 for(const v of [g.s.player,g.currentCar()].filter(Boolean))Object.assign(v,{x:q.x,y:q.y,speed:0})
}
function take(g,id){
 const v=g.s.cars.find(v=>v.id===id);
 assert.ok(v?.active,id);move(g,v);v.owned=true;assert.ok(g.enterCar(v))
}
function reload(g){
 const disk=JSON.parse(JSON.stringify(g.snapshot()));
 assert.ok(g.restore(disk));return g.s
}
function cross(g,i=0){
 move(g,A.gates[i][g.s.oldTown?'old':'main']);assert.ok(D.cross(g));g.s.scene=null
}
test('2.0 imports preserve slots and add each new collectible only once',()=>{
 const g=fresh(),save=g.snapshot();
 save.ammo=[0,12,8,-1,0];save.selected=2;save.pickups=save.pickups.filter(q=>!(q.kind>4));
 delete save.assets.tours;delete save.oldTown;
 for(const field of ['kitVersion','recent','favorites','comments','marks'])delete save[field];
 assert.ok(g.restore(save));const s=reload(g);
 assert.deepEqual(s.ammo,[0,12,8,-1,0,...Array(MC.gear.length-5).fill(-1)]);assert.equal(s.selected,2);
 for(let k=5;k<=8;k++){
   const drops=s.pickups.filter(q=>q.kind===k);assert.equal(drops.length,1);
   assert.ok(!g.select(k));move(g,drops[0]);g.collect(.01);assert.equal(s.selected,k);
   assert.equal(s.ammo[k],MC.gear[k].stock)
 }
 g.cycle();assert.equal(s.selected,0);g.cycle(-1);assert.equal(s.selected,8);
 g.arcade(1/60,{attack:true});assert.equal(s.ammo[8],11);assert.equal(s.pose.kind,'pulse');
 for(let i=0;i<3;i++){s.cool=0;g.arcade(.01,{attack:true})}
 assert.equal(s.pose.kind,'charge');assert.equal(reload(g).ammo[8],8);assert.equal(g.s.pose,null)
});
test('Each tour survives a checkpoint, a missed tram and the loss of the classic',()=>{
 const g=fresh();cross(g);assert.ok(D.begin(g));g.s.scene=null;
 move(g,A.places.tramWest);frame(g);assert.equal(reload(g).passenger,'diana');
 move(g,A.places.tramEast);frame(g);assert.equal(g.s.tour.part,1);
 for(let i=0;i<2200&&g.s.tour;i++)frame(g);
 assert.deepEqual(g.s.assets.tours,['tram']);assert.equal(g.s.passenger,null);
 assert.ok(D.begin(g));g.s.scene=null;take(g,'town-classic');frame(g);
 assert.equal(reload(g).tour.part,1);
 MC.Driving.damage(g,g.currentCar(),110,'side');frame(g,855);assert.equal(g.currentCar(),null);
 take(g,'town-classic');move(g,A.places.exhibition);frame(g);g.exitCar(true);
 assert.deepEqual(g.s.assets.tours,['tram','lack']);
 assert.ok(D.begin(g));g.s.scene=null;move(g,A.places.fountain);frame(g);
 assert.equal(reload(g).tour.part,1);
 move(g,A.places.promenade);frame(g);move(g,A.places.ferry);frame(g,30);
 assert.deepEqual(g.s.assets.tours,['tram','lack','wimpel']);
 const income=D.tours.reduce((sum,a)=>sum+a.pay,0);assert.equal(reload(g).cash,income);
 assert.equal(D.begin(g),false);g.s.time=9;cross(g,2);assert.equal(g.s.oldTown,false);
 assert.equal(g.s.cash,income);assert.deepEqual(g.s.completed,[])
});
for(const branch of ['garage','pier'])test('A side trip preserves the '+branch+' campaign branch and parked fleet',()=>{
 const g=fresh(false);move(g,A.gates[0].main);assert.equal(D.cross(g),false);
 take(g,'park-0');g.s.branch=branch;g.pay(2,820);g.phase('call');
 const original=g.s.mission;cross(g);reload(g);assert.equal(g.currentCar().id,'park-0');
 assert.ok(D.begin(g));g.s.scene=null;D.stop(g);cross(g,1);frame(g);
 assert.equal(g.s.branch,branch);assert.deepEqual(g.s.mission,original);assert.equal(g.s.cars.filter(v=>v.id==='park-0').length,1);
 assert.equal(g.target().id,'phone');move(g,MC.loc('phone'));frame(g);
 assert.equal(g.s.mission.phase,branch==='pier'?'contact':'classic')
});
test('A vehicle can board the ferry only when the ramp is down',()=>{
 const g=fresh();take(g,'fleet-20');move(g,A.gates[2].main);
 assert.equal(D.cross(g),false);g.s.time=1;cross(g,2);assert.equal(g.currentCar().type,20);
 g.s.time=9;cross(g,2);assert.ok(g.currentCar().active);assert.equal(g.currentCar().town,false);
 assert.ok(g.isClear(g.s.player.x,g.s.player.y,31))
});
test('A vault needs an open landing and finishes on the far side',()=>{
 const g=fresh(),s=g.s;
 for(const o of R.obstacles){
   move(g,{x:o.x-38,y:o.y});s.buildings.push({x:o.x+28,y:o.y-13,w:20,h:24});
   assert.equal(R.jump(g),false);assert.equal(s.player.x,o.x-38);s.buildings.pop();
   assert.ok(R.jump(g));frame(g,30);assert.equal(s.vault,null);assert.ok(s.player.x>o.x+26)
 }
});
test('Wash and fuel are optional, transactional and separate from repairs',()=>{
 const g=fresh(),s=g.s;take(g,'park-0');s.cash=200;const c=g.currentCar();c.health=50;c.dirt=.85;
 move(g,R.stops[0]);R.service(g,()=>false);assert.equal(s.cash,200);assert.equal(c.dirt,.85);
 R.service(g,()=>true);assert.equal(s.cash,176);assert.equal(c.dirt,0);assert.equal(c.health,50);
 frame(g,150);assert.equal(s.serviceStop,null);move(g,R.stops[1]);R.service(g,()=>true);
 assert.equal(s.cash,137);assert.ok(c.fueledUntil>s.time);assert.equal(reload(g).cash,137)
});
test('A street response has one crew per incident and never duplicates a job payout',()=>{
 const g=fresh(),s=g.s,person=s.pedestrians[0];Object.assign(person,{x:420,y:790});
 g.fall(person);g.fall(person);g.setWanted(0);s.wrecks.push({x:408,y:750,at:0});
 const phases={medic:new Set(),fire:new Set()};
 for(let i=0;i<980;i++){
   s.time+=1/60;R.tick(g,1/60);
   for(const q of s.responses)phases[q.kind].add(q.phase);
   assert.ok(s.responses.length<=2)
 }
 for(const kind of Object.keys(phases))assert.deepEqual([...phases[kind]],['arrive','out','help','back','leave']);
 assert.equal(s.cash,0);assert.deepEqual(s.responses,[]);assert.equal(s.stats.jobs,0)
});
test('Only physical contact on foot counts, with air support leaving after an all-clear',()=>{
 const g=fresh(),s=g.s;g.setWanted(5);R.tick(g,.01);assert.ok(s.chopper);
 for(const v of s.police)Object.assign(v,{x:s.player.x,y:s.player.y});
 g.pressure(1);assert.equal(s.pressure,0);
 const o=s.walkCops[0];Object.assign(o,{x:s.player.x+12,y:s.player.y});
 R.tick(g,.01);g.pressure(.1);assert.ok(s.pressure>0);
 g.setWanted(0);for(let i=0;i<150;i++)R.tick(g,1/60);
 assert.equal(s.chopper,null);assert.equal(s.pressure,0);assert.equal(o.phase,'walk')
});
test('A broken second map or a bogus tour cannot replace the current run',()=>{
 const g=fresh();cross(g);const s=g.s,bad=g.snapshot();bad.offmap.roads.vertical=[];
 assert.equal(g.restore(bad),false);assert.equal(g.s,s);
 const wrong=g.snapshot();wrong.tour={id:'wimpel',part:8};assert.equal(g.restore(wrong),false)
});

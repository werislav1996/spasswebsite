'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js'),X=MC.Extra;
function fresh(free=true){
 const g=new MC.Game();g.start(free);g.drainEvents();return g
}
function place(g,id){
 const q=typeof id==='string'?MC.loc(id):id;
 for(const p of [g.s.player,g.currentCar()].filter(Boolean))Object.assign(p,{x:q.x,y:q.y,speed:0})
}
function take(g,type){
 const car=g.s.cars.find(v=>v.type===type&&!v.traffic);
 if(g.currentCar())g.exitCar(true);place(g,car);assert.ok(g.enterCar(car));return car
}
test('A legacy campaign migrates once, keeps its passenger and all 34 models',()=>{
 const g=fresh(false);take(g,4);place(g,'club');g.update(1/60);
 const data=g.snapshot();delete data.edition;delete data.assets;delete data.city;
 data.cars=data.cars.filter(c=>c.type<=8);
 for(let i=0;i<2;i++){
   assert.ok(g.restore(i?g.snapshot():data));assert.equal(g.s.passenger,'diana');
   assert.equal(new Set(g.s.cars.filter(c=>c.type!==8).map(c=>c.type)).size,34);
   assert.equal(g.s.cars.filter(c=>c.type===10).length,1);
   assert.equal(g.s.mission.phase,'market')
 }
 g.exitCar(true);const bike=g.s.cars.find(v=>v.type===9);
 place(g,bike);assert.equal(g.enterCar(bike),false);assert.equal(g.s.passenger,'diana')
});
test('Invalid save data is refused before changing the running game',()=>{
 const g=fresh(),old=g.s;
 const bad=[{assets:{}},{job:{id:'bad',dest:'shop'}},{contract:{id:'medic',part:4,started:0}},
   {mission:{phase:'episode'},episode:{index:1,part:1},freePlay:false,branch:'garage'},
   {mission:{phase:'deliver'},freePlay:false},{player:null},{cars:[]},{city:{}}];
 for(const change of bad){
   assert.equal(g.restore({...g.snapshot(),...change}),false);
   assert.equal(g.s,old);g.update(1/60)
 }
});
test('Garage checkout is atomic, cannot duplicate a car and persists the actual plate ID',()=>{
 const g=fresh(false),s=g.s;s.cash=2200;
 const offer=X.stock(g,'garage').find(o=>o.label==='Töffli kaufen');
 assert.ok(X.transaction(g,offer,()=>false));assert.equal(s.cash,2200);
 assert.equal(s.assets.cars.length,0);let disk;
 assert.equal(X.transaction(g,offer,d=>{disk=structuredClone(d);return true}),'');
 assert.ok(X.transaction(g,offer,()=>true));assert.equal(s.cash,1700);
 assert.equal(s.cars.filter(v=>v.id==='private-9').length,1);
 assert.ok(g.restore(disk));assert.equal(g.s.cash,1700);
 assert.deepEqual(g.s.assets.cars,['private-9']);
 const pickup=X.stock(g,'garage').find(o=>o.label==='Töffli abholen');
 assert.equal(X.transaction(g,pickup,()=>true),'');
 assert.equal(g.s.cars.filter(v=>v.id==='private-9').length,1);
 assert.equal(g.s.cars.find(v=>v.id==='private-9').owned,true)
});
test('Paint, tune, repair and apartment survive a saved shop visit with a car',()=>{
 const g=fresh();const car=take(g,1);place(g,'garage');g.s.cash=3000;car.health=50;
 for(const [id,label] of [['garage','Seeblau'],['garage','Sportpaket'],['garage','Reparatur'],['loft','Wohnung kaufen'],['shop','Bordeaux']]){
   const offer=X.stock(g,id).find(o=>o.label.startsWith(label));assert.ok(offer);
   assert.equal(X.transaction(g,offer,()=>true),'')
 }
 assert.ok(g.restore(g.snapshot()));
 assert.equal(g.s.cash,700);assert.equal(g.currentCar().color,'#387992');assert.equal(g.currentCar().tuned,true);
 assert.equal(g.currentCar().health,100);assert.equal(g.s.outfit,'#933b47');assert.deepEqual(g.s.assets.homes,['loft'])
});
for(const [id,job] of Object.entries(X.services))test('Repeatable service including abort and vehicle changes · '+id,()=>{
 const g=fresh(),s=g.s;take(g,job.types[0]);assert.equal(X.service(g),id);
 assert.ok(X.takeJob(g));X.stopJob(g);assert.equal(s.contract,null);
 if(id==='taxi')s.assets.homes.push('club');
 X.takeJob(g);take(g,4);place(g,job.route[0]);g.update(1/60);
 assert.equal(s.contract.part,0);take(g,job.types[0]);
 for(const dest of job.route){place(g,dest);g.update(1/60)}
 assert.equal(s.contract,null);assert.equal(s.passenger,null);
 assert.equal(s.cash,job.pay+(id==='taxi'?150:0));assert.equal(s.stats.jobs,1);
 assert.ok(g.drainEvents().every(e=>e.type!=='save'))
});
test('Discoveries in all districts are accessible, paid once and kept separately from the story',()=>{
 const g=fresh(),s=g.s;
 for(const [x,y] of X.secrets){
   assert.ok(g.isClear(x,y,13));place(g,{x,y});X.tick(g,.016);X.tick(g,.016)
 }
 assert.equal(s.assets.secrets.length,8);assert.equal(s.cash,960);
 const c=take(g,4);
 for(let i=0;i<X.ramps.length;i++){
   const [x,y]=X.ramps[i],a=i===1||i===2?Math.PI/2:0;
   for(let j=0;j<2;j++){
     s.time+=3;place(g,{x,y});s.player.angle=c.angle=a;c.speed=270;
     X.tick(g,.016);assert.ok(s.stunt);
     s.time+=.56;place(g,{x:x+130*Math.cos(a),y:y+130*Math.sin(a)});c.speed=230;X.tick(g,.016)
   }
 }
 assert.equal(s.assets.jumps.length,4);assert.equal(s.cash,1960);
 const stored=g.snapshot();assert.ok(g.restore(stored));assert.equal(g.s.assets.best.jump,26);
 assert.equal(g.s.freePlay,true)
});
test('Both invoices lead to different meeting points, including after restoring a checkpoint',()=>{
 for(const branch of ['garage','pier']){
   const g=fresh(false);g.s.branch=branch;X.chapter(g,3);assert.ok(g.restore());
   assert.equal(g.s.goal.id,branch);g.s.scene=null;place(g,branch);g.update(1/60);
   assert.equal(g.s.goal.id,branch==='garage'?'pier':'garage');
   assert.ok(g.restore());assert.equal(g.s.episode.part,1)
 }
});
test('Three patrols use the open door and hold contact when the opposite door is blocked',()=>{
 const g=fresh(),s=g.s,c=take(g,4);
 place(g,{x:700,y:509});c.angle=0;
 const blocked=g.doorPoint(c,1);
 assert.equal(g.isClear(blocked.x,blocked.y,10),false);
 assert.ok(g.footTarget(blocked).y<c.y);
 g.setWanted(3);
 for(let i=0;i<3;i++)Object.assign(s.police[i],{x:590+100*i,y:395,angle:0,speed:0});
 for(let i=0;i<360;i++)g.update(1/60);
 assert.equal(s.failure,'Festgenommen');assert.equal(s.player.inCar,null)
});
test('Resetting pursuit clears officers, dogs and barriers after an alley checkpoint at every level',()=>{
 for(let stars=1;stars<=5;stars++){
   const g=fresh(),s=g.s;g.setWanted(stars);
   place(g,{x:975,y:787});Object.assign(s.police[0],{x:881,y:787,speed:0,angle:0});
   for(let j=0;j<240;j++)g.update(1/60);
   assert.ok(s.pressure>0);assert.ok(g.restore(g.snapshot()));g.setWanted(0);
   assert.ok(!g.s.police.some(v=>v.officer||v.active));
   assert.equal(g.s.barriers.length,0);assert.equal(g.s.pressure,0)
 }
 const g=fresh();place(g,{x:480,y:520});g.setWanted(2);
 Object.assign(g.s.police[1],{x:406,y:520,speed:0,angle:0});
 for(let i=0;i<66;i++)g.update(1/60);
 assert.ok(g.s.police[1].officer.dog);g.setWanted(1);assert.equal(g.s.police[1].officer,null)
});

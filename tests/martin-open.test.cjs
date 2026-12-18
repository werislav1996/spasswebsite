'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const {Campaign:E,Calls:C,Life:L,Extra:X,Driving:D,Encounters:R}=MC;
const dt=1/60;
function fresh(free=true){const g=new MC.Game();g.start(free);g.drainEvents();return g}
function place(g,p){
 if(typeof p==='string')p=MC.loc(p);
 for(const v of [g.s.player,g.currentCar()].filter(Boolean))Object.assign(v,{x:p.x,y:p.y,speed:0})
}
function take(g,id='park-0'){
 if(g.currentCar())g.exitCar(true);
 const c=g.s.cars.find(v=>v.id===id);place(g,c);assert.ok(g.enterCar(c),id);return c
}
function frame(g,n=1,input={}){
 for(let j=0;j<n;j++){g.update(dt,input);g.drainEvents();assert.equal(g.s.mode,'playing')}
}
function load(g){assert.ok(g.restore(JSON.parse(JSON.stringify(g.snapshot()))));return g.s}
function act(g){assert.ok(C.label(g),C.task(g));assert.ok(C.act(g))}
function buy(g,id,label,ok=true){
 const o=X.stock(g,id).find(o=>o.label.startsWith(label));assert.ok(o,label);
 const err=X.transaction(g,o,()=>ok);assert.equal(!err,ok,err);return o
}
test('Parked loan has no arrest timer in either save slot, even after reloading',()=>{
 for(const free of [false,true]){
   const g=fresh(free);assert.equal(g.nearestCar().id,'park-0');
   frame(g,1,{interactPressed:true});assert.equal(g.s.mission.phase,free?'free':'pickup');
   frame(g,750);load(g);frame(g,750);assert.equal(g.s.wanted,0);assert.equal(g.s.player.inCar,'park-0');
   assert.equal(g.s.pressure,0);assert.equal(g.s.police.filter(v=>v.active).length,0);
   assert.ok(L.patrols(g.s).length===2)
 }
});
test('A witness behind a wall cannot report an empty car. Close witnesses react, see the car and raise the alarm',()=>{
 for(const seen of [false,true]){
   const g=fresh(),s=g.s;s.walkCops=[];s.cars.forEach(v=>v.beat=false);
   const v=s.cars.find(v=>v.id==='park-1');
   Object.assign(v,{x:539,y:654});s.pedestrians=[{x:seen?493:680,y:654,id:1}];
   assert.equal(g.segmentClear(s.pedestrians[0],v,4),seen);
   take(g,v.id);assert.equal(s.wanted,Number(seen));
   if(seen)assert.ok(s.pedestrians[0].scared||s.pedestrians[0].watchUntil)
 }
});
test('Another car or a respray outside police sight changes the trace. Failed checkout is atomic',()=>{
 const g=fresh();take(g);g.s.cash=1000;g.setWanted(3);g.s.time+=1;g.pressure(.3);
 assert.ok(g.s.searching);const heat=g.s.heat;
 buy(g,'garage','Seeblau',false);assert.equal(g.s.heat,heat);
 buy(g,'garage','Seeblau');assert.equal(g.s.heat,heat-4);
 assert.equal(load(g).trace.disguise,'park-0');g.setWanted(0);
 for(const [x,y,w,h] of L.hideouts.slice(0,2)){
   const q={x:x+w/2,y:y+h/2};assert.ok(g.isClear(q.x,q.y,26));
   assert.ok(g.segmentClear({x:x-23,y:q.y},{x:x+w+23,y:q.y},26));
   assert.ok(MC.Pursuit.covered(g.s,q))
 }
});
test('Damage affects handling and repair restores the original launch, Ted sleeps and reacts',()=>{
 const g=fresh(),v=take(g);g.s.cars=[v];g.s.buildings=[];g.s.pedestrians=[];
 const run=hp=>{
   place(g,{x:350,y:660});v.angle=0;D.reset(v);v.health=hp;
   for(let i=0;i<60;i++)D.step(g,v,MC.models[v.type],dt,{moveX:1},MC.models);
   return v.speed
 };
 const fast=run(100);assert.ok(run(30)<fast*.85);D.repair(v);assert.equal(run(v.health),fast);
 L.tick(g,dt);assert.equal(g.s.companion.mode,'alert');g.s.time+=7;v.speed=0;L.tick(g,7);
 assert.equal(g.s.companion.mode,'sleep');L.accident(g,v);L.tick(g,dt);assert.equal(g.s.companion.mode,'alert');
 g.s.passenger='lara';L.tick(g,dt);assert.equal(g.s.companion,null)
});
test('Story events respect quiet chapters, goals, passengers, fights and cleanup',()=>{
 for(const phase of ['pickup','cab','meet']){
   const g=fresh(false);g.phase(phase);const s=g.s;s.time=110;place(g,'market');
   assert.ok(R.available(s));assert.equal(R.begin(g,R.sites.find(v=>v.id==='depot')),false);
   assert.equal(R.begin(g,R.sites.find(v=>v.id==='market')),true);
   s.time+=3;R.tick(g,dt);assert.ok(s.street?.staged);assert.ok(s.cars.some(v=>v.directed==='street'));
   s.passenger='diana';R.tick(g,dt);assert.equal(s.street,null);
   assert.ok(!s.cars.some(v=>v.directed==='street'));assert.equal(s.mission.phase,phase)
 }
});
test('Trading a car, buying it back, meals and shop receipts survive a reload without duplicating payment',()=>{
 const g=fresh();g.s.cash=10000;g.s.health=40;
 buy(g,'market','Doppelter');assert.equal(g.s.health,75);
 buy(g,'noodle','Ingwertee');assert.equal(g.s.armor,10);
 buy(g,'market','Burgerfiliale');g.s.time+=181;
 const balance=g.s.cash;buy(g,'market','Kasse leeren');assert.equal(load(g).cash,balance+180);
 assert.ok(!X.stock(g,'market').some(o=>o.label.startsWith('Kasse')));
 buy(g,'garage','Rallye GT kaufen');const cash=g.s.cash;
 buy(g,'garage','Rallye GT verkaufen',false);assert.equal(g.s.cash,cash);
 buy(g,'garage','Rallye GT verkaufen');assert.equal(load(g).cash,cash+940);
 assert.ok(!g.s.assets.cars.includes('private-11'));buy(g,'garage','Rallye GT kaufen');
 assert.equal(load(g).cars.filter(v=>v.id==='private-11'&&v.active).length,1)
});
test('Legacy episode data gets the missing objectives once. A corrupt telephone job leaves the game intact',()=>{
 const g=fresh(false);g.s.branch='pier';X.chapter(g,5,1);
 const d=g.snapshot();delete d.assets.cityLife;d.episode={index:5,part:1};assert.ok(g.restore(d));
 assert.equal(g.s.episode.quality,100);E.impact(g,9);assert.ok(load(g).episode.quality<100);
 const before=g.s;assert.equal(g.restore({...d,call:{id:200}}),false);assert.equal(g.s,before)
});
test('Invoices affect ferry departure and breakage. Deadlines, cargo and patient loss restart only their episode',()=>{
 for(const choice of ['lara','diana']){
   const g=fresh(false),s=g.s;s.branch='pier';X.chapter(g,3,1);assert.ok(E.act(g,choice));
   X.chapter(g,4,1);assert.equal(s.episode.deadline,choice==='lara'?51.625:67.625);
   s.time=68;frame(g);assert.equal(s.episode.connection,'missed');assert.ok(E.act(g,'retry'));assert.equal(s.episode.index,4);assert.equal(s.episode.part,0);
   for(const i of [5,7]){
     X.chapter(g,i,1);s.scene=null;E.impact(g,20);
     assert.equal(s.episode.quality,i===7&&choice==='lara'?75:48);
     E.impact(g,100);frame(g);assert.equal(s.episode.index,i);assert.equal(s.episode.part,0);
     assert.equal(s.cash,0)
   }
 }
});
test('Train moves, witness adds a clue, original getaway car cannot finish the pursuit',()=>{
 const g=fresh(false),s=g.s;s.branch='garage';X.chapter(g,1);s.scene=null;
 const prev=g.target().x;s.time=2;assert.notEqual(g.target().x,prev);
 place(g,'station');frame(g);assert.equal(s.episode.part,0);
 X.chapter(g,6,1);place(g,'noodle');assert.ok(E.act(g));assert.equal(g.target().label,'Serviette');
 take(g);X.chapter(g,8,1);g.exitCar(true);place(g,'case');frame(g);
 take(g);place(g,'phone');frame(g);assert.equal(s.episode.part,2);assert.equal(s.mission.phase,'episode');
 take(g,'park-2');place(g,'phone');frame(g);assert.equal(s.mission.phase,'finale');
 assert.ok(!s.cars.some(v=>v.directed==='episode'));assert.equal(s.wanted,5)
});
for(const j of C.jobs.slice(0,10))test('Phone, reload, objective and single payout · '+j.title,()=>{
 const g=fresh();assert.ok(C.start(g,j.id));assert.equal(MC.Night.offers(g.s).length,0);
 assert.equal(MC.Work.ready(g.s),false);assert.ok(!C.start(g,0));
 const s=load(g),a=s.call;
 switch(j.id){
   case 0:
     place(g,'market');act(g);assert.equal(a.part,0);
     for(let i=0;i<3;i++){s.time+=.2;act(g)}
     take(g);place(g,'dock');frame(g);break;
   case 1:
     take(g,a.loan);place(g,g.target());act(g);act(g);frame(g,10);assert.ok(a.temp< -18);act(g);
     place(g,'station');frame(g);break;
   case 2:
     take(g);place(g,'club');
     for(let i=0;i<4;i++){s.time=.70+1.4*i;frame(g,1,{horn:true})}break;
   case 3:
     take(g);place(g,g.target());act(g);
     for(let i=1;i<=4;i++){s.time+=4;place(g,g.target());frame(g)}break;
   case 4:
     place(g,'station');act(g);
     for(let i=0;i<260&&s.call;i++){const p=g.target();place(g,{x:p.x+(p.x>2350?-151:151),y:p.y});frame(g)}break;
   case 5:
     take(g,a.loan);place(g,g.target());g.currentCar().angle=0;frame(g,125);break;
   case 6:
     for(const q of C.cats){assert.ok(g.isClear(q.x,q.y,13));place(g,q);act(g)}break;
   case 7:{
     const c=take(g);place(g,{x:730,y:360});c.slide=1;c.slip=.75;
     for(let i=0;i<45;i++){s.time+=dt;C.step(g)}
     assert.equal(a.part,1);place(g,{x:830,y:360});c.speed=277;c.angle=c.course=0;
     frame(g,38,{moveX:1});break
   }
   case 8:
     place(g,C.relays[0]);act(g);assert.equal(a.part,0);
     for(const letter of a.code){place(g,C.relays.find(v=>v.label===letter));act(g)}break;
   case 9:
     take(g);place(g,g.target());act(g);assert.equal(s.wanted,2);place(g,'club');frame(g);assert.ok(s.call);
     g.setWanted(0);s.cars.find(v=>v.id==='park-2').owned=true;
     take(g,'park-2');place(g,'club');frame(g);break
 }
 assert.equal(s.call,null);assert.equal(s.assets.cityLife.runs[j.id],1);assert.ok(s.cash>=j.pay);
 const cash=s.cash;assert.equal(load(g).cash,cash);frame(g,5);assert.equal(g.s.cash,cash);
 assert.ok(g.s.assets.best['call'+j.id]>0)
});
test('A call in the campaign can be interrupted without replacing the checkpoint or bypassing another task',()=>{
 const g=fresh(false);take(g);const goal=structuredClone(g.s.goal);
 assert.ok(C.start(g,0));place(g,'club');frame(g);assert.equal(g.s.passenger,null);
 load(g);C.abort(g);assert.deepEqual(g.target(),goal);frame(g);assert.equal(g.s.passenger,'diana');
 assert.ok(!C.available(g.s))
});

test('Unmodified 4.4 loan checkpoint pattern clears the old alarm but retains later offences',()=>{
 const g=fresh(false);take(g);
 const d=g.snapshot();delete d.assets.cityLife;
 Object.assign(d,{wanted:1,heat:6,trace:{point:{x:240,y:500},at:d.time,level:1,seen:0,confirmed:false,vehicle:null}});
 assert.ok(g.restore(d));assert.equal(g.s.wanted,0);
 d.time+=3;d.trace.confirmed=true;assert.ok(g.restore(d));assert.equal(g.s.wanted,1)
});
test('Seering is beatable under normal steering with all traffic enabled',()=>{
 const g=fresh(),v=take(g);assert.ok(C.start(g,3));place(g,C.target(g));v.angle=0;act(g);
 for(let i=0;i<1320&&g.s.call;i++){
   const q=g.target(),d=MC.distance(q,v),gain=Math.min(.84,d/225)/Math.max(d,.1);
   frame(g,1,{moveX:(q.x-v.x)*gain,moveY:(q.y-v.y)*gain})
 }
 assert.equal(g.s.assets.cityLife.runs[3],1);
 assert.ok(g.s.assets.best.call3>5&&g.s.assets.best.call3<22)
});
test('Only the ferry ramp accepts a van, the passenger asks for a second stop and reacts to the radio',()=>{
 const g=fresh(false),s=g.s;s.branch='garage';take(g,'park-6');X.chapter(g,2,1);
 s.radio=s.episode.station;place(g,'station');frame(g,72);
 assert.ok(s.episode.thanked&&s.episode.second);assert.ok(load(g).episode.second);
 take(g,'park-5');X.chapter(g,4,2);g.s.time=10;place(g,'pier');frame(g);
 assert.equal(g.s.episode.index,4);g.s.time=17;frame(g);assert.equal(g.s.episode.index,5)
});

test('Schicht: Anschlüsse, Fahrgastliste, alter Zwischenstand und einmaliger Lohn',()=>{
 for(const late of [0,1,2]){
   const g=fresh(false);g.s.branch='pier';X.chapter(g,4);g.s.scene=null;
   take(g,'park-5');place(g,'yard');frame(g);
   const wallet=g.s.cash;
   for(const part of [1,2]){
     const crew=part===1?['Reto']:['Reto','Mia','Urs'];
     assert.deepEqual(E.passengers(g.s.episode),crew);
     if(late===part){
       g.s.time=g.s.episode.deadline+.1;frame(g);
       assert.equal(load(g).episode.connection,'missed');
       assert.ok(E.act(g,'bus'));assert.ok(!E.act(g,'retry'));
       assert.ok(g.restore());assert.equal(g.s.episode.connection,'bus');
     }
     assert.deepEqual(E.passengers(load(g).episode),crew);
     assert.equal(g.s.passenger,'gast');assert.equal(g.s.cash,wallet);
     if(part===1){place(g,'station');frame(g)}
   }
   if(late){
     assert.equal(g.s.goal.id,'dock');place(g,'pier');frame(g);
     place(g,'dock');frame(g);assert.equal(g.s.cash,wallet);
     take(g,late===1?'fleet-20':'park-7');place(g,'dock')
   }else{g.s.time=17;place(g,'pier')}
   frame(g);assert.equal(g.s.episode.index,5);assert.ok(g.restore());
   const payout=late?700:1050;
   assert.equal(g.s.cash,wallet+payout);assert.equal(g.s.passenger,null);
   g.pay(10,payout);frame(g);assert.equal(load(g).cash,wallet+payout);
   assert.deepEqual(g.s.completed.filter(id=>id===10),[10])
 }
});

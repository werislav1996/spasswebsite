'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const {Transit:T,Layout:L,Work:W}=MC;
function world(){const g=new MC.Game();g.start(true);return g}
function enter(g){
 const c=g.s.cars.find(c=>c.id===g.s.work.car);
 if(g.currentCar())g.exitCar(true);
 Object.assign(g.s.player,{x:c.x,y:c.y});assert.ok(g.enterCar(c));assert.equal(g.s.wanted,0);
 return c
}
function hold(g,q,angle=0,seconds=2.6){
 const c=g.currentCar();Object.assign(c,{x:q.x,y:q.y,speed:0,angle});Object.assign(g.s.player,{x:q.x,y:q.y});
 for(let i=0;i<30*seconds;i++){g.s.time+=1/30;W.tick(g,1/30)}
}
test('Five new landmarks, all service bays and every travel lane are reachable and unobstructed',()=>{
 const g=world(),s=g.s;
 assert.equal(s.buildings.length>=178,true);assert.ok(s.pedestrians.length>=250&&s.pedestrians.length<=350);
 assert.equal(new Set(s.buildings.map(b=>b.uid)).size,s.buildings.length);
 assert.equal(new Set(s.pedestrians.map(v=>v.id)).size,s.pedestrians.length);
 for(const p of MC.Region.places){
   assert.ok(g.roadPath(s.player,p.door).length);assert.ok(g.isClear(p.door.x,p.door.y,14));
   Object.assign(s.player,p.door);assert.equal(MC.Region.room(g),p)
 }
 for(const b of L.bays.filter(b=>b.id.startsWith('stop-'))){
   assert.ok(L.clear(s,b),b.id);assert.ok(!L.bays.some(q=>q!==b&&!q.old&&L.overlaps(q,b,2)),b.id)
 }
 for(const [i] of T.lines.entries())for(const reverse of [false,true]){
   assert.ok(T.path(i,reverse).every(q=>g.isClear(q.x,q.y,24)),i+' '+reverse)
 }
});
test('Milk delivery, traffic density, destination changes and a reserved alternative at the kiosk',()=>{
 const g=world(),s=g.s;s.weather=2;
 const cars=s.cars.filter(v=>v.traffic);assert.ok(cars.length>=120&&cars.length<=160);
 const milk=cars.find(c=>c.id==='trip-0-0'),stops=new Set();
 const places=[4,8].map(i=>({p:MC.Metro.stops[i],seen:new Set(),models:new Set()}));
 for(let i=0;i<5400;i++){
   s.time+=1/30;g.updateTraffic(1/30);g.crowd(1/30);
   if(milk.phase==='wait')stops.add(milk.stop);
   if(i%30===0)for(const {p,seen,models} of places)for(const c of cars)
     if(c.speed>10&&Math.abs(c.x-p.x)<500&&Math.abs(c.y-p.y)<300){seen.add(c.id);models.add(c.type)}
 }
 assert.deepEqual([...stops].slice(0,3),['stop-dairy','stop-stalls','stop-wharf']);
 assert.ok(places[0].seen.size>=8&&places[0].models.size>=5);
 assert.ok(places[1].seen.size>=6&&places[1].models.size>=3);
 assert.ok(cars.some(c=>c.trip!=null&&c.serviceName!==T.lines[Number(c.id.split('-')[1])][0]));
 g.start(true);
 const r=g.s,v=r.cars.find(c=>c.id===milk.id);
 L.park(r.cars.find(c=>c.id==='park-7'),L.byID.get('stop-dairy'));
 for(let i=0;i<1200&&v.phase!=='wait';i++){r.time+=1/30;g.updateTraffic(1/30)}
 assert.equal(v.stop,'stop-dairy-2')
});
test('All 14 vehicles in the expanded fleet survive two restores with distinct IDs and a clear trailer',()=>{
 for(const m of MC.models.slice(21)){
   const g=world(),s=g.s,c=s.cars.find(q=>q.type===m.id&&!q.traffic);
   assert.ok(L.clear(s,c),m.name);
   if(m.tail)assert.ok(L.clear(s,L.trailer(c)));
   Object.assign(s.player,{x:c.x,y:c.y});c.owned=true;
   assert.ok(g.enterCar(c));
   for(let i=0;i<12;i++)g.update(1/60,{moveX:Math.cos(c.angle),moveY:Math.sin(c.angle)});
   assert.ok(c.speed>2,m.name);
   for(let i=0;i<2;i++)assert.ok(g.restore(g.snapshot()));
   assert.equal(g.currentCar().id,c.id);assert.equal(g.s.cars.length,new Set(g.s.cars.map(c=>c.id)).size);
   assert.ok(g.exitCar(true))
 }
});
test('Clock, event comments and snow decisions remain independent of mission time',()=>{
 const g=world(),s=g.s;T.setHour(g,20);assert.equal(T.time(s),'20:00');
 const e=T.event(s,'Messepark');assert.equal(e.name,'Matchende');
 Object.assign(s.player,{x:e.x,y:e.y});s.talk=null;T.tick(g);assert.equal(s.talk.who,'diana');
 s.talk=null;T.tick(g);assert.equal(s.talk,null);
 s.time+=1440;assert.equal(T.time(s),'20:00');T.tick(g);assert.ok(s.talk);
 W.start(g,5);enter(g);hold(g,g.target());hold(g,g.target());
 s.time+=36;W.tick(g,.04);assert.equal(g.target().label,'Talroute');
 assert.ok(!MC.Outings.start(g,1));W.stop(g);assert.ok(!s.work)
});
for(const side of [false,true])for(const [i,j] of (side?W.tasks:W.jobs).entries()){
 test('Regional contract, interruption, payout and replay · '+(side?j[5]:j.title),()=>{
   const g=world();assert.ok(W.start(g,i,side));assert.ok(!W.start(g,i,side));enter(g);
   const before=g.s.cash;
   if(!side&&i===0){hold(g,W.wrecks[0]);assert.equal(g.s.work.part,0)}
   if(!side&&i===1){hold(g,g.target(),Math.PI/2);assert.equal(g.s.work.part,0)}
   for(let step=0;step<7&&g.s.work;step++){
     if(g.currentCar()?.id!==g.s.work.car)enter(g);
     const q=!side&&!i&&!step?W.wrecks[1]:g.target();
     assert.ok(g.isClear(q.x,q.y,20),q.label);
     assert.ok(g.roadPath(g.s.player,q).length,q.label);
     hold(g,q);assert.ok(g.restore(g.snapshot()))
   }
   assert.equal(g.s.work,null);assert.ok(g.s.cash>before);
   const paid=g.s.cash;W.tick(g,1);assert.equal(g.s.cash,paid);
   if(!side)assert.deepEqual(g.s.assets.regional,[i]);
   assert.ok(W.start(g,i,side));W.stop(g);assert.equal(g.s.cash,paid)
 })
}

test('Panorama connects every stage in both daylight and snow without distant jumps at the pass',()=>{
 const g=world(),s=g.s;assert.equal(MC.Outings.grand.length,25);
 for(const weather of [2,6]){
   s.weather=weather;
   let p={x:1060,y:-3617};
   assert.ok(MC.distance(g.roadPath(p,{x:2000,y:-3600})[0],p)<155);
   for(const q of MC.Outings.grand){
     const route=g.roadPath(p,q);
     assert.ok(route.length&&route.every(v=>Number.isFinite(v.x+v.y)),q.label);
     assert.ok(MC.distance(route[0],p)<190,q.label);p=q
   }
 }
});
test('Ten temporary obstructions clear without resetting the driver or the player vehicle',()=>{
 const g=world(),s=g.s,block=s.cars.find(c=>c.id==='park-7'),v=s.cars.find(c=>c.id==='trip-0-0');
 for(const q of s.cars)if(q!==v&&q!==block)q.active=false;
 for(let k=0;k<10;k++){
   const a=T.path(0),i=a.findIndex(p=>p.x>590&&p.x<668&&p.y===392);
   assert.ok(i>0);Object.assign(v,{x:a[i].x,y:a[i].y,angle:0,routeIndex:i+1,speed:80});
   Object.assign(block,{x:v.x+(MC.models[v.type].len+MC.models[block.type].len)/2+24,y:v.y,angle:0,owned:true});
   const x=block.x;T.index(s);
   for(let j=0;j<55;j++){s.time+=1/30;T.drive(g,v,1/30)}
   assert.equal(block.x,x);assert.equal(v.speed,0);assert.ok(!L.overlaps(block,v));
   L.park(block,L.byID.get(block.id));T.index(s);
   for(let j=0;j<90;j++){s.time+=1/30;T.drive(g,v,1/30)}
   assert.ok(v.x>x)
 }
});
test('A malformed regional job is rejected without losing the current world',()=>{
 const g=world(),s=g.s;W.start(g,1);const d=g.snapshot();
 d.work.part=31;assert.equal(g.restore(d),false);assert.equal(g.s,s)
});

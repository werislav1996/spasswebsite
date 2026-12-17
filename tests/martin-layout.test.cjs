'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const {Layout:L,Altstadt:A,District:D,Extra:X}=MC;
function world(){const g=new MC.Game();g.start(true);return g}
function place(g,p){
 for(const v of [g.s.player,g.currentCar()].filter(Boolean))Object.assign(v,{x:p.x,y:p.y,speed:0})
}
function cross(g,i=0){
 place(g,A.gates[i][g.s.oldTown?'old':'main']);assert.ok(D.cross(g));g.s.scene=null
}
function parked(g,count){
 const s=g.s,list=s.cars.filter(c=>c.active&&!c.traffic&&c.type!==8);
 assert.equal(list.length,count);
 for(const c of list){
   const b=L.byID.get(c.bay);
   assert.ok(b,c.id);assert.equal(c.angle,b.angle);assert.ok(L.clear(s,c),c.id+' overhang');
   assert.ok(L.available(s,b,c.type,c),c.id+' door or neighbour');
   for(const t of list)if(t!==c)assert.ok(!L.overlaps(c,t,5),c.id+' with '+t.id);
   const marks=[...A.gates.map(q=>s.oldTown?q.old:q.main),...s.oldTown?[]:X.ramps.map(([x,y])=>({x,y}))];
   for(const p of marks)assert.ok(!L.overlaps(c,{...p,angle:0,len:60,w:60}),c.id+' on a ramp');
   for(const x of s.roads.vertical)for(const y of s.roads.horizontal){
     if(s.oldTown&&y===560)continue;
     const half=s.roads.width/2;
     for(const k of [-1,1]){
       assert.ok(!L.overlaps(c,{x:x+k*(half+18),y,angle:0,len:14,w:2*half-14}),c.id+' crossing');
       assert.ok(!L.overlaps(c,{x,y:y+k*(half+18),angle:0,len:2*half-14,w:14}),c.id+' crossing')
     }
   }
 }
}
test('All 47 original vehicles clear active lanes, tram, crossings and ramps, before and after loading',()=>{
 const g=world();parked(g,43);assert.ok(g.restore(g.snapshot()));parked(g,43);
 cross(g);parked(g,4);assert.ok(g.restore(g.snapshot()));parked(g,4);
 cross(g,1);parked(g,43)
});
test('Only unchanged 2.5 originals are moved and a parked neighbour can release a previously blocked space',()=>{
 const g=world(),disk=g.snapshot();delete disk.streetVersion;
 const get=id=>disk.cars.find(c=>c.id===id);
 Object.assign(get('park-0'),{x:400,y:500,angle:0});
 Object.assign(get('park-1'),{x:292,y:607,angle:Math.PI/2});
 Object.assign(get('park-3'),{x:1110,y:920,angle:0,owned:true});
 Object.assign(get('fleet-10'),{x:1860,y:1055,angle:Math.PI/2,purchased:true});
 Object.assign(get('park-8'),{x:2435,y:1880,angle:Math.PI/2});
 assert.ok(g.restore(disk));
 for(let attempt=0;attempt<2;attempt++){
   for(const c of g.s.cars.filter(c=>['park-0','park-1'].includes(c.id)))assert.ok(L.clear(g.s,c));
   for(const c of g.s.cars.filter(c=>['park-3','fleet-10','park-8'].includes(c.id))){
     const v=get(c.id);assert.deepEqual([c.x,c.y,c.angle],[v.x,v.y,v.angle])
   }
   assert.ok(g.restore(g.snapshot()))
 }
});
test('Garage waits when all valid slots are occupied, then sells once and replaces a wreck off the carriageway',()=>{
 const g=world(),s=g.s;s.cash=4000;
 const bays=L.bays.filter(b=>/^(garage-|depot-)/.test(b.id)),blockers=s.cars.filter(c=>c.traffic).slice(0,bays.length);
 blockers.forEach((v,i)=>{L.park(v,bays[i]);v.traffic=false});
 const offer=X.stock(g,'garage').find(o=>o.label==='Töffli kaufen');
 assert.match(X.transaction(g,offer,()=>true),/besetzt/);assert.equal(s.cash,4000);
 blockers[0].active=false;assert.equal(X.transaction(g,offer,()=>true),'');
 const c=s.cars.find(v=>v.id==='private-9');assert.ok(L.clear(s,c));assert.equal(c.bay,bays[0].id);
 place(g,c);assert.ok(g.enterCar(c));MC.Driving.damage(g,c,110,'front');
 for(let i=0;i<450;i++){s.time+=1/30;g.updateTraffic(1/30)}
 assert.ok(c.active);assert.ok(L.clear(s,c));assert.equal(g.s.cash,3500)
});
test('The ferry checks the entire bus before exchanging maps and leaves a blocked crossing untouched',()=>{
 const g=world(),s=g.s,c=s.cars.find(v=>v.id==='fleet-20');c.owned=true;place(g,c);g.enterCar(c);
 cross(g);g.exitCar(true);const cars=s.cars.filter(v=>v.active&&v!==c);
 cars.forEach((a,i)=>Object.assign(a,{x:1160,y:1030-i*78,angle:Math.PI/2}));
 place(g,c);g.enterCar(c);place(g,A.gates[2].old);s.time=9;
 assert.ok(D.cross(g));s.time=17;place(g,A.gates[2].main);
 const before=s.roads;assert.equal(D.cross(g),false);assert.equal(s.roads,before);
 assert.equal(g.currentCar(),c);assert.ok(!s.oldTown);
 cars.forEach(a=>a.x=850);assert.ok(D.cross(g));assert.equal(c.type,20)
});
test('Curved roads have connected navigation, visible chamfers and accessible courtyards',()=>{
 const g=world(),s=g.s,market=s.buildings.find(b=>b.name==='NACHTMARKT');
 assert.ok(g.isClear(market.x+9,market.y+9,4));
 assert.ok(!g.isClear(market.x+98,market.y+22,4));
 const garage=s.buildings.find(v=>v.type==='garage');
 assert.ok(g.isClear(garage.x+garage.w*.55,garage.y+garage.h*.85,15));
 function check(goals){
   for(const from of goals)for(const to of goals){
     const route=g.roadPath(from,to);assert.ok(route.length,to.label);
     let p=from;
     for(const q of route){
       const n=Math.ceil(MC.distance(p,q)/6);
       for(let i=0;i<n;i++)assert.ok(g.isClear(p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n,4),to.label);
       p=q
     }
     assert.ok(MC.distance(p,to)<1)
   }
 }
 check(['station','shop','garage','club','market','case','yard','pier','loft','impound'].map(MC.loc));
 cross(g);check(Object.values(A.places))
});
test('Delivery vans use the two marked bays and traffic clears a stationary obstruction without moving it',()=>{
 const g=world(),s=g.s,blocker=s.cars.find(v=>v.id==='park-7');
 Object.assign(blocker,{x:835,y:395,angle:0,owned:true});
 const traffic=s.cars.filter(v=>v.traffic),deliveries=new Set(),progress=new Set();
 let passed=false;
 for(let i=0;i<5400;i++){
   if(i===2100){assert.equal(blocker.x,835);assert.equal(blocker.y,395);L.park(blocker,L.byID.get(blocker.id))}
   s.time+=1/30;g.updateTraffic(1/30);
   for(const c of traffic){
     if(i<2100){assert.ok(!L.overlaps(c,blocker),c.id);if(c.pass)passed=true}
     if(c.hold==='delivery'){
       assert.ok(MC.distance(c,L.byID.get(c.service))<4);assert.ok(L.clear(s,c));deliveries.add(c.service)
     }
     if(i===3300)c.previousIndex=c.routeIndex;
     if(i>3300&&c.routeIndex!==c.previousIndex)progress.add(c.id)
   }
 }
 assert.ok(passed);assert.equal(progress.size,traffic.length);assert.equal(deliveries.size,2)
});
test('Ten minutes in the old town leave the tram moving in both directions and the parking areas unchanged',()=>{
 const g=world();cross(g);const s=g.s,stops=new Set();
 for(let n=0;n<18000;n++){
   s.time+=1/30;g.updateTraffic(1/30);
   const t=s.oldTransit.tram;if(t.door>.75)stops.add(t.stop);
   for(const b of s.oldTransit.bikes)assert.ok(g.isClear(b.x,b.y,6))
 }
 assert.deepEqual([...stops].sort(),['tramEast','tramWest']);parked(g,4)
});
test('Taxi and freight jobs still pay once when neighbouring bays are occupied',()=>{
 for(const [id,type] of [['taxi',3],['freight',5]]){
   const g=world(),s=g.s,c=s.cars.find(v=>v.type===type&&v.active&&!v.traffic);
   place(g,c);assert.ok(g.enterCar(c));assert.ok(X.takeJob(g));const before=s.cash;
   for(const key of X.services[id].route){place(g,MC.loc(key));g.update(1/60)}
   g.update(1/60);assert.equal(s.cash,before+X.services[id].pay);assert.equal(s.stats.jobs,1)
 }
});
test('The Postauto fits the outer roads, both passages and the route from kiosk to pier in each direction',()=>{
 const g=world(),s=g.s;
 for(const town of [false,true]){
   if(town)cross(g);
   for(const line of L.roads(s)){
     if(line.kind==='tram')continue;
     for(const dir of [-1,1])for(let t=line.start+92;t<line.end-92;t+=6){
       const offset=dir*(line.kind==='passage'?7:35);
       const a=L.point(line,t,offset),b=L.point(line,t+3,offset);
       const bus={...a,type:20,angle:Math.atan2(b.y-a.y,b.x-a.x)};
       assert.ok(L.clear(s,bus,false),'body overhang '+line.axis+' / '+t);
       for(const car of s.cars)if(car.active&&!car.traffic)assert.ok(!L.overlaps(bus,car,2),car.id+' at '+t)
     }
   }
 }
});
test('A blocked exit is logged after two signal cycles and recovers when the bus leaves',()=>{
 const g=world(),s=g.s,car=s.cars.find(c=>c.id==='traffic-0'),bus=s.cars.find(c=>c.id==='park-7');
 Object.assign(bus,{x:1165,y:513,angle:Math.PI/2,owned:true});
 s.cars=[car,bus];Object.assign(car,{x:925,y:395,angle:0,speed:100});
 for(let n=0;n<1440;n++){s.time+=1/30;g.updateTraffic(1/30)}
 assert.ok(car.x<1055);assert.ok(s.city.delays.some(v=>v.id===car.id&&v.from===1));
 assert.equal(bus.x,1165);assert.equal(bus.y,513);
 L.park(bus,L.byID.get(bus.id));
 for(let n=0;n<660;n++){s.time+=1/30;g.updateTraffic(1/30)}
 assert.notEqual(car.routeIndex,1)
});
test('The recovery lay-by is reserved only once and leaves a usable door beside the crew',()=>{
 const g=world(),s=g.s;
 for(const kind of ['fire','medic']){
   const incident={x:409,y:761};
   MC.Streets.dispatch(g,kind,incident);MC.Streets.dispatch(g,kind,incident)
 }
 assert.equal(s.responses.length,2);
 const [a,b]=s.responses.map(q=>{
   const body={...q.car,...q.park};
   assert.ok(L.clear(s,body,false));assert.ok(g.isClear(q.door.x,q.door.y,10));
   assert.ok(!s.cars.some(v=>v.active&&L.overlaps(v,body)));return body
 });
 assert.equal(L.overlaps(a,b),false)
});

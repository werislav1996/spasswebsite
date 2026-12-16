'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {MC}=require('../martin-city/game.js');
const City=require('../martin-city/city.js');
const A=require('../martin-city/altstadt.js');
function fresh(old=false){
 const g=new MC.Game(),s=g.start(true);
 if(old){
   Object.assign(s,A.world(),{oldTown:true,cars:[],police:[]});
   Object.assign(s.player,{x:190,y:300,inCar:null})
 }
 return g
}
function advance(g,n,step=1/30){
 for(let i=0;i<n;i++){g.s.time+=step;City.tick(g,step)}
}
test('Each district and gate has independent geometry and two clear roads',()=>{
 const g=fresh(),s=g.s;
 const homes=s.buildings,locations=JSON.stringify(s.roads);
 for(const gate of A.gates)assert.ok(g.isClear(gate.main.x,gate.main.y,32),gate.id);
 assert.equal(A.width,1600);assert.equal(A.height,1200);
 const small=fresh(true);
 for(const gate of A.gates)assert.ok(small.isClear(gate.old.x,gate.old.y,32),gate.id);
 for(const [id,p] of Object.entries(A.places))assert.ok(small.isClear(p.x,p.y,12),id);
 for(const v of small.s.pedestrians)assert.ok(small.isClear(v.x,v.y,10),'resident '+v.id);
 small.s.buildings[0].x=-5;
 assert.equal(s.buildings,homes);assert.equal(JSON.stringify(s.roads),locations);
 assert.notEqual(A.world().buildings[0].x,-5)
});
test('The market blocks its alley, not the route from the oldtimer through both gates to the exhibition and pier',()=>{
 const g=fresh(true);
 g.s.tour={id:'lack'};
 assert.equal(g.isClear(1058,698,12),false);
 const {classic,exhibition,ferry}=A.places;
 const route=[classic,{x:1220,y:300},A.gates[0].old,{x:1360,y:300},{x:1360,y:850},
   A.gates[1].old,{x:800,y:850},{x:800,y:979},exhibition,{x:1160,y:979},ferry];
 for(const r of [11,13,26,32]){
   for(let i=1;i<route.length;i++){
     const a=route[i-1],b=route[i],n=Math.ceil(MC.distance(a,b)/3);
     for(let j=0;j<=n;j++)assert.ok(g.isClear(a.x+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n,r),'blocked on leg '+i+' at radius '+r)
   }
 }
});
test('Tram exchanges riders, pauses for a crossing, reverses if obstructed and resumes its timetable',()=>{
 const g=fresh(true),s=g.s,rider=s.pedestrians.find(p=>p.role==='tramWest');
 const count=s.pedestrians.length;
 for(let i=0;i<82;i++){advance(g,1);City.walk(g,rider,1/30)}
 assert.ok(A.tramOpen(s,'tramWest'));assert.ok(rider.y<599);
 const v={x:800,y:560,active:true,radius:28};s.cars.push(v);
 advance(g,210);
 const tram=s.oldTransit.tram;
 assert.ok(tram.blocked>0);assert.ok(tram.x<695);
 const hold=tram.x;advance(g,10);assert.equal(tram.x,hold);
 let west=false;
 for(let i=0;i<600;i++){advance(g,1);if(A.tramOpen(s,'tramWest')){west=true;break}}
 assert.ok(west);v.active=false;
 let east=false;
 for(let i=0;i<900;i++){advance(g,1);if(A.tramOpen(s,'tramEast')){east=true;break}}
 assert.ok(east);assert.equal(s.pedestrians.length,count);
 assert.ok(s.oldTransit.bikes.every(b=>b.y>=260&&b.y<=850))
});
test('Both ports share a sixteen-second ferry schedule and cannot board simultaneously',()=>{
 const a=fresh().s,b=fresh(true).s;
 let phases=0,previous=false;
 for(let frame=0;frame<960;frame++){
   a.time=b.time=frame/30;
   const main=A.ferryOpen(a),old=A.ferryOpen(b);
   assert.notEqual(main&&old,true);
   if(main){assert.equal(A.ferry(a.time).offset,0);assert.equal(A.ferry(a.time).ramp,1)}
   if(!previous&&main)phases++;previous=main
 }
 assert.equal(phases,2);
 assert.equal(A.ferryOpen({...b,time:9}),true)
});
test('Train and depot cycles pause at objectives, restart and never grow the actor pools',()=>{
 const g=fresh(),s=g.s,actors=s.pedestrians.length,cars=s.cars.length;
 const life=s.city.life;
 assert.equal(life.train,0);assert.equal(life.depot,0);
 g.target=()=>({x:2430,y:496});
 advance(g,300);
 assert.equal(life.train,0);assert.ok(life.depot>0);
 const before=life.depot;
 g.target=()=>MC.loc('yard');advance(g,200);
 assert.ok(life.train>0);assert.equal(life.depot,before);
 g.target=()=>null;
 s.weather=1;advance(g,150);assert.equal(life.shelter,1);
 s.weather=2;advance(g,3000);
 assert.equal(life.shelter,0);assert.ok(life.train<43&&life.depot<38);
 City.init(g);City.init(g);
 assert.equal(s.city.life,life);assert.equal(s.cars.length,cars);assert.equal(s.pedestrians.length,actors)
});
test('Street props fall once, remain down nearby, and reset only after the area is clear',()=>{
 const g=fresh(),s=g.s,c=s.cars[0],list=s.city.life.props;
 const count=list.length;g.drainEvents();
 s.player.inCar=c.id;
 for(const kind of ['sign','bin','barrier']){
   const q=list.find(p=>p.kind===kind);
   Object.assign(c,{x:q.x,y:q.y,speed:130});Object.assign(s.player,{x:q.x,y:q.y});
   advance(g,2);assert.ok(q.hit!==null);
   assert.equal(g.drainEvents().filter(e=>e.type==='prop'&&e.kind===kind).length,1);
   s.time+=26;advance(g,1);assert.ok(q.hit!==null);
   Object.assign(c,{x:2800,y:2200});Object.assign(s.player,{x:c.x,y:c.y});
   advance(g,1);assert.equal(q.hit,null)
 }
 assert.equal(list.length,count)
});
test('The four old-town parking spaces leave the tram clear while the main fleet sleeps',()=>{
 const g=fresh(),s=g.s;
 // Exercise the district handover even when testing this module separately from the UI.
 const D=require('../martin-city/district.js').installDistrict({...MC,Altstadt:A,Streets:MC.Streets||{reset(){}}});
 D.init(g);Object.assign(s.player,A.gates[0].main);
 assert.equal(D.cross(g),true);
 const active=s.cars.filter(v=>v.active);
 assert.equal(active.length,4);
 for(const v of active)assert.ok(g.isClear(v.x,v.y,v.radius),v.id);
 const before=JSON.stringify(s.cars);
 const sleeper=s.cars.find(c=>c.traffic&&!c.active);
 assert.ok(sleeper);
 let east=false;
 for(let i=0;i<750;i++){
   City.drive(g,sleeper,1/30);advance(g,1);
   if(A.tramOpen(s,'tramEast'))east=true
 }
 assert.equal(east,true);assert.equal(JSON.stringify(s.cars),before);
 Object.assign(s.player,A.gates[1].old);assert.equal(D.cross(g),true);
 assert.ok(sleeper.active);assert.ok(active.every(c=>!c.active));
 const parked=JSON.stringify(active);
 advance(g,30);assert.equal(JSON.stringify(active),parked)
});

'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const {Pursuit:P,Metro:M,Outings:O,Layout:L}=MC;
function fresh(){
 const g=new MC.Game();g.start(true);return g
}
function place(g,p){
 const s=g.s;for(const v of [s.player,g.currentCar()])if(v)Object.assign(v,{x:p.x,y:p.y,speed:0});
}
function use(g,id){
 const c=g.s.cars.find(v=>v.id===id);c.owned=true;c.speed=0;place(g,c);assert.ok(g.enterCar(c))
}
test('Every alert cools down once over the entire search, including near a rival',()=>{
 for(let level=1;level<=5;level++){
   const g=fresh(),s=g.s;g.setWanted(level);s.criminals=[{x:s.player.x+82,y:s.player.y,hp:3}];
   let frames=0;
   while(s.wanted&&frames++<1900){s.time+=1/60;g.pressure(1/60)}
   assert.ok(Math.abs(frames/60-P.duration[level])<.04);
   assert.equal(s.trace,null);assert.equal(s.heat,0)
 }
});
test('Two hidden turns do not alter dispatch information, even after saving',()=>{
 const g=fresh(),s=g.s;g.setWanted(3);
 const copy=g.snapshot();let results=[];
 for(const p of [{x:400,y:1880},{x:4370,y:-660}]){
   assert.ok(g.restore(copy));place(g,p);g.s.time+=3;
   for(const v of g.s.police)Object.assign(v,{x:2400,y:360});
   g.pressure(.1);assert.ok(g.s.searching);
   results.push(g.s.police.slice(0,3).map(v=>P.aim(g,v)))
 }
 assert.deepEqual(...results);assert.notDeepEqual(results[0][0],results[0][1])
});
test('A hidden vehicle change preserves the clock, the north and south bridge carry it across',()=>{
 const g=fresh();g.setWanted(2);g.s.time=2;g.pressure(1.4);
 const left=g.s.heat;
 const car=g.s.cars.find(v=>v.id==='park-0');place(g,car);assert.ok(g.enterCar(car));
 assert.equal(g.s.trace.disguise,car.id);assert.equal(g.s.wanted,2);
 for(const [id,side] of [[0,'main'],[1,'old']]){
   place(g,MC.Altstadt.gates[id][side]);assert.equal(MC.District.cross(g),true);
   assert.equal(g.s.heat,left);assert.equal(g.s.player.inCar,car.id);
   assert.ok(g.restore(g.snapshot()));assert.equal(g.s.wanted,2);
   assert.ok(g.s.police.every(v=>!v.active||g.isClear(v.x,v.y,24)))
 }
});
test('A disabled foot patrol or dismounted officer cannot complete an arrest',()=>{
 for(const foot of [true,false]){
   const g=fresh(),s=g.s;g.setWanted(1);
   const v=s.police[0];Object.assign(v,{x:338,y:500});
   const o=foot?s.walkCops[0]:(v.officer={clock:0,step:0,side:1,trail:[]});
   Object.assign(o,{x:255,y:500,phase:'chase'});s.pressure=2.99;
   assert.ok(P.hit(g,o,3));g.pressure(.05);assert.equal(s.mode,'playing');assert.equal(s.pressure,0);
   assert.equal(P.hit(g,o,1),false);
   assert.ok(g.restore(g.snapshot()));g.update(1/60);assert.equal(g.s.pressure,0)
 }
});
test('The visible helicopter is selectable, its shadow is not, and losing it survives a reload',()=>{
 const g=fresh(),s=g.s;g.setWanted(5);P.tick(g,.1);
 const h=s.chopper;Object.assign(h,{x:380,y:500,lit:true});
 assert.equal(P.select(g,410,0),h);
 assert.equal(P.hit(g,{x:h.x,y:h.y+71},5),false);
 assert.ok(P.hit(g,h,4));assert.ok(P.hit(g,h,4));assert.equal(h.lit,false);
 assert.ok(g.restore(g.snapshot()));
 for(let i=0;i<180;i++){g.s.time+=.02;P.tick(g,.02)}
 assert.equal(g.s.chopper,null);assert.equal(g.s.wanted,5);
 g.s.time+=46;P.tick(g,.1);assert.equal(g.s.chopper,null);
 g.s.airConfirmed=g.s.time;P.tick(g,.1);assert.ok(g.s.chopper)
});
test('A patrol can leave service in a real arcade update without losing a separate officer',()=>{
 const g=fresh(),s=g.s;g.setWanted(1);
 const v=s.police[0];Object.assign(v,{x:375,y:500,officer:{x:380,y:575,phase:'chase',clock:0,side:1,trail:[]}});
 s.pedestrians=[];s.selected=4;s.ammo[4]=8;
 for(let i=0;i<2;i++){
   s.cool=0;g.arcade(1/60,{attack:true,aim:0});
   for(let n=0;n<13;n++)g.arcade(1/60,{})
 }
 assert.ok(v.out>0);assert.equal(v.officer.phase,'chase');
 assert.equal(P.hit(g,v,3),false);assert.equal(s.wanted,1)
});
test('The old street layout and an occupied vehicle upgrade once without a duplicate fleet',()=>{
 const g=fresh();use(g,'park-0');const d=g.snapshot();
 d.cars=d.cars.filter(v=>v.line==null);d.buildings=d.buildings.filter(b=>!b.metro);d.pedestrians=d.pedestrians.filter(v=>v.walkId==null);
 delete d.townVersion;delete d.assets.outings;
 assert.ok(g.restore(d));assert.equal(g.currentCar().id,'park-0');
 const n=[g.s.buildings.length,g.s.cars.length,g.s.pedestrians.length,g.s.pickups.length];
 assert.ok(n[0]>85);assert.ok(g.restore(g.snapshot()));
 assert.deepEqual([g.s.buildings.length,g.s.cars.length,g.s.pedestrians.length,g.s.pickups.length],n)
});
test('All districts have reachable markers and bus lines with physical road clearance',()=>{
 const g=fresh(),s=g.s;
 let length=0;
 for(const l of L.roads(s))l.points.forEach((p,i)=>{if(i)length+=MC.distance(p,l.points[i-1])});
 assert.ok(length>3*22660);assert.equal(M.width*M.height,8*3200*2400);
 assert.ok(new Set(s.buildings.map(b=>b.style)).size>=12);
 for(const a of M.stops)for(const b of M.stops){
   const route=g.roadPath(a,b);assert.ok(route.length,a.label+' → '+b.label);
   let prev=a;
   for(const p of route){assert.ok(g.segmentClear(prev,p,8));prev=p}
 }
 for(const [i] of O.circuits.entries())for(const p of O.path(i))assert.ok(g.isClear(p.x,p.y,28),'line '+i);
 assert.ok(!g.isClear(M.river(-1660),-1660,8));assert.ok(g.isClear(M.river(-1410),-1410,27))
});
test('All four outings have a playable finish, pay once and retain progress across checkpoints',()=>{
 for(let i=0;i<4;i++){
   const g=fresh();assert.ok(O.start(g,i));assert.ok(!O.start(g,i));
   if(i===1)use(g,'classic');if(i===2)use(g,'park-6');
   for(let step=0;step<O.jobs[i].steps.length;step++){
     const target=g.target();assert.ok(g.isClear(target.x,target.y,10));place(g,target);
     O.tick(g);assert.ok(g.restore(g.snapshot()))
   }
   O.tick(g);assert.equal(g.s.outing,null);assert.deepEqual(g.s.assets.outings,[i]);assert.equal(g.s.cash,O.jobs[i].pay)
 }
});
test('Tour deadlines and vehicle requirements have distinct consequences',()=>{
 let g=fresh();O.start(g,0);place(g,g.target());O.tick(g);g.s.time+=76;O.tick(g);
 assert.equal(g.s.outing,null);assert.equal(g.s.cash,0);
 g=fresh();O.start(g,2);use(g,'park-0');place(g,g.target());O.tick(g);assert.equal(g.s.outing.part,0)
});

test('All twelve bus, taxi and delivery pull-ins are actually visited and return to traffic',()=>{
 const g=fresh(),s=g.s,seen=new Set(),back=new Set();
 for(const [line,,,,,,type] of M.bays){
   const slot=L.byID.get('line-'+line);
   assert.ok(L.available(s,slot,type,null))
 }
 for(let i=0;i<3300;i++){
   s.time+=1/30;g.updateTraffic(1/30);
   for(const c of s.cars)if(c.line!=null){
     if(c.pull==='wait'){
       seen.add(c.id);assert.ok(MC.distance(c,L.byID.get('line-'+c.line))<3)
     }else if(!c.pull&&seen.has(c.id)&&c.speed>35)back.add(c.id)
   }
 }
 assert.equal(new Set(s.cars.filter(c=>back.has(c.id)).map(c=>c.line)).size,M.bays.length)
});
test('The panorama route connects ten legs, saves its time and ends at the kiosk',()=>{
 const g=fresh(),s=g.s;let length=0;
 s.pin=O.lap[0];
 for(const [i,stop] of O.lap.entries()){
   assert.equal(g.target().lap,i);
   if(i){
     let last=O.lap[i-1];const route=g.roadPath(last,stop);assert.ok(route.length);
     for(const q of route){length+=MC.distance(last,q);last=q}
   }
   place(g,stop);s.time+=9;O.tick(g)
 }
 assert.equal(s.pin,null);assert.equal(s.assets.best.panorama,90);
 assert.ok(length>25000);assert.equal(MC.distance(O.lap[0],O.lap.at(-1)),0)
});
test('Automatic target selection ignores passers-by and closed buildings interrupt sight',()=>{
 const g=fresh(),s=g.s;
 s.pedestrians=[{x:310,y:500}];s.walkCops=[];
 assert.equal(P.select(g,480,null),undefined);
 place(g,{x:657,y:497});g.setWanted(1);const v=s.police[0];
 Object.assign(v,{x:655,y:779});assert.ok(!P.sees(g,v,490));assert.equal(P.select(g,470,null),undefined);
 place(g,{x:3200,y:360});Object.assign(v,{x:3370,y:360});
 assert.ok(P.covered(s,s.player));assert.ok(!P.sees(g,v))
});

test('The bathhouse and funicular stairways are pedestrian shortcuts under cover',()=>{
 const g=fresh();
 for(const [x,y,w] of M.steps){
   assert.ok(g.segmentClear({x:x-22,y},{x:x+w+22,y},13));
   assert.ok(!g.isClear(x+65,y,23));assert.ok(P.covered(g.s,{x:x+60,y}))
 }
});

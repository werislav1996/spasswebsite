// One uninterrupted city day. No rewinding the clock, disabling traffic or removing actors.
'use strict';
const {MC}=require('../martin-city/game.js'),assert=require('node:assert/strict');
const g=new MC.Game(),s=g.start(true),steps=30;
s.streetClock.seed=Number(process.argv[2]||0); // repeatable incident mix
const seen=new Set(),motion=new Map(),walks=new Set(),trips=new Set(),crowds=new Set();
let rides=0,maxCars=0,peakIdle=0,issues=[];
for(let i=0;i<1440*steps;i++){
 g.update(1/steps,{});g.drainEvents();
 if(i%steps)continue;
 assert.equal(s.mode,'playing');assert.equal(s.wanted,0);
 if(s.street?.staged)seen.add(s.street.id);
 for(const q of MC.Transit.schedule)if(MC.Transit.event(s,q.area)===q)crowds.add(q.name);
 maxCars=Math.max(maxCars,s.cars.length);
 for(const v of [...s.cars.filter(c=>c.active&&c.traffic),...s.pedestrians]){
   assert.ok(Number.isFinite(v.x+v.y));
   if(v.onBus)rides++;
   if(v.routine&&v.inside&&v.itinerary!=null)walks.add(v.itinerary);
   const p=motion.get(v.id),idle=p&&MC.distance(v,p)<1?p.idle+1:0;
   motion.set(v.id,{x:v.x,y:v.y,idle});
   if(v.traffic){
     if(v.phase==='wait')trips.add(v.stop);
     peakIdle=Math.max(peakIdle,idle);
     if(idle===60)issues.push([Math.round(s.time),v.id,Math.round(v.x),Math.round(v.y),v.phase||v.hold||v.pull||v.trip]);
   }
 }
}
console.log({seen:[...seen],crowds:[...crowds],walks:[...walks],rides,stops:trips.size,maxCars,peakIdle,issues:issues.slice(0,15)});
assert.equal(s.pedestrians.filter(v=>v.routine).length,37);
assert.equal(walks.size,8);assert.ok(rides>0);assert.ok(seen.size>=6);assert.ok(maxCars<220);
assert.equal(issues.length,0,'traffic stopped for at least one minute');

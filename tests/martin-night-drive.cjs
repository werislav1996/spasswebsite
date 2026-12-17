// MC_NIGHTSHIFT_TESTS · Ten simulated minutes, regular steering, no jobs or teleports during the drive.
'use strict';
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game'),g=new MC.Game(),s=g.start(true);
s.streetClock.seed=Number(process.argv[2]||0); // repeatable incident mix
const route=[[400,1120],[1200,1120],[2000,1120],[2800,1120],[2800,1880],[2000,1880],[1200,1880],
 [400,1880],[400,1120],[400,360],[1200,360],[2000,360],[2800,360],[2800,1120],[2000,1120],[2000,1880],[1200,1880],[1200,1120]];
const v=s.cars.find(v=>v.id==='park-2');v.owned=true;
Object.assign(s.player,{x:v.x,y:v.y});assert.ok(g.enterCar(v));
let longest=null,watched=null;
let k=0,last=-1,stationary=0,maxStuck=0,maxWalker=0,shots=0;
const events=[],people=new WeakMap();
for(let n=0;n<36000;n++){
 const [x,y]=route[k%route.length],dx=x-v.x,dy=y-v.y,d=Math.max(.01,Math.hypot(dx,dy));
 if(d<78){k++;stationary=0}
 const mag=d<135?.24:.355;
 const input={moveX:dx/d*mag,moveY:dy/d*mag};
 stationary=v.speed<8?stationary+1:0;maxStuck=Math.max(maxStuck,stationary);
 g.update(1/60,input);
 assert.equal(s.mode,'playing');assert.equal(s.night.active,null);
 if(s.street?.staged&&s.street.at!==last){
   last=s.street.at;assert.notEqual(events.at(-1)?.id,s.street.id);
   events.push({seconds:Math.round(s.time),id:s.street.id,range:Math.round(MC.distance(s.street,s.player))})
 }
 if(n%60===0){
   assert.equal(new Set(s.cars.map(v=>v.id)).size,s.cars.length);
   for(const w of s.pedestrians){
     assert.ok(Number.isFinite(w.x+w.y));
     const prev=people.get(w),walking=!w.inside&&!w.down&&(w.scared||w.walkId!=null||w.role==='cross');
     const stuck=walking&&prev&&MC.distance(prev,w)<.5?prev.stuck+1:0;
     people.set(w,{x:w.x,y:w.y,stuck});
     if(stuck>maxWalker){
       watched=w;maxWalker=stuck;
       longest={id:w.id,walkId:w.walkId,role:w.role,leg:w.leg,step:w.step,at:Math.round(s.time),
         delay:w.delay,x:w.x,y:w.y,homeDistance:Math.round(Math.hypot(w.x-w.homeX,w.y-w.homeY))}
     }
     if(watched===w&&!longest.resumed&&MC.distance(w,longest)>14)longest.resumed=Math.round(s.time)
   }
 }
 shots+=g.drainEvents().filter(e=>e.type==='rival').length
}
console.table(events);
console.log({seconds:Math.round(s.time),waypoints:k,secondsStopped:maxStuck/60,maxWalker,longest,shots,wanted:s.wanted,health:v.health,
 temporaryCars:s.cars.filter(c=>c.directed==='street').length});
assert.ok(maxWalker<60||longest.resumed,'pedestrian did not resume');
assert.ok(k>60&&maxStuck<180);assert.equal(s.wanted,0);

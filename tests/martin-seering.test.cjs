'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const C=MC.Calls,dt=MC.CONFIG.step;
const fresh=(free=false)=>{const g=new MC.Game();g.start(free);return g};
const gates=[{x:2800,y:1880},{x:2800,y:1120},{x:2000,y:1120},{x:2000,y:1880}];
function place(g,{x,y}){
 for(const v of [g.s.player,g.currentCar()])Object.assign(v,{x,y,speed:0})
}
function start(g){
 if(!g.currentCar())g.update(dt,{interactPressed:true});
 assert.ok(C.start(g,3));place(g,g.target());assert.ok(C.act(g));g.drainEvents()
}
function reload(g){
 const data=g.s.freePlay?g.snapshot():g.checkpoint;
 assert.ok(g.restore(JSON.parse(JSON.stringify(data))))
}
function echo(time,bestTime=22,type=21){
 return C.ghost({time,call:{at:0,bestTime,car:'car'},cars:[{id:'car',type}]})
}

test('Seering · heading, roll, braking and speed follow one clear lap at 60 Hz',()=>{
 const g=fresh(true),braking=[],corners=[];
 let prev=echo(0),next=0;
 for(let i=1;i<=22*60;i++){
   const v=echo(i*dt),ds=MC.distance(v,prev),turn=v.angle-prev.angle;
   assert.ok(ds>0&&Math.abs(turn)<8*Math.PI/180);
   assert.ok(Math.abs(v.motion.steer-prev.motion.steer)<8*Math.PI/180);
   assert.ok(Math.abs(ds-(v.speed+prev.speed)*dt/2)<.01);
   assert.ok(Math.abs((v.motion.roll-prev.motion.roll+9)%9-ds)<.01);
   if(v.motion.brake&&!prev.motion.brake)braking.push(MC.distance(v,gates[next]));
   if(prev.motion.brake&&!v.motion.brake)corners.push(v.speed);
   if(v.motion.brake)assert.ok(v.speed<=prev.speed);
   if(MC.distance(v,gates[next])<=128)next++;
   // A hull containing every solo body, plus both articulated vehicles.
   for(const body of [{...v,len:108,w:43,type:undefined},v,echo(i*dt,22,28)]){
     assert.ok(MC.Layout.clear(g.s,body,false),'building at tick '+i);
     for(const part of [body,MC.Layout.trailer(body)].filter(Boolean))
       for(const p of MC.Layout.hull(part))assert.ok(MC.Layout.asphalt(g.s,p.x,p.y),'kerb at tick '+i)
   }
   prev=v
 }
 assert.equal(next,4);assert.equal(MC.distance(prev,gates[3]),128);
 assert.equal(braking.length,3);assert.ok(braking[0]>braking[1]&&braking[0]>braking[2]);
 assert.ok(corners[1]<corners[0]&&corners[0]<corners[2]);
 assert.equal(MC.distance(echo(26,26),gates[3]),128);
 for(const t of [5.5,11,16.5]){
   const a=echo(t-dt),b=echo(t);assert.ok(Math.abs(b.angle-a.angle)<.14&&MC.distance(a,b)>0)
 }
});

test('Seering · Diana draws the starting model as a non-colliding ghost with a legacy fallback',()=>{
 const g=fresh(true);start(g);
 const corrupt=g.snapshot();corrupt.call.bestTime=0;assert.ok(!g.restore(corrupt));
 const ctx={save(){},restore(){},measureText:()=>({width:40}),fillText(){},fillRect(){}};
 const count=g.s.cars.length;
 for(const id of ['park-3','park-7','fleet-21']){
   g.s.call.car=id;g.s.time=g.s.call.at+6;
   let rendered;
   C.draw(ctx,{visible:()=>true,car:v=>rendered=v},g);
   const chosen=g.s.cars.find(v=>v.id===id);
   assert.equal(rendered.type,chosen.type);assert.equal(rendered.color,'#fc6182');
   assert.ok(rendered.motion.steer<0&&rendered.speed>0);
   assert.equal(g.s.cars.length,count);assert.ok(!g.s.cars.some(c=>c.id===rendered.id))
 }
 const old=C.ghost({time:5.5,call:{at:0,bestTime:22}});
 assert.equal(old.type,4);assert.ok(Number.isFinite(old.angle))
});

for(const free of [false,true])test('Seering · matched gate splits and one payout across saves in '+(free?'free play':'story'),()=>{
 const g=fresh(free);g.s.assets.cityLife.rep[1]=free?4:0;start(g);
 const a=g.s.call,budget=a.bestTime,prize=C.jobs[3].pay+C.bonus(g.s,C.jobs[3]);
 assert.equal(budget,free?26:22);
 place(g,gates[1]);C.step(g);assert.equal(a.part,1);
 // Independently locate each first entry, never the centre of the turn.
 let tick=0;
 for(const [i,gate] of gates.entries()){
   while(tick<=budget*60&&MC.distance(echo(tick*dt,budget),gate)>128)tick++;
   assert.ok(tick<=budget*60);
   g.s.time=g.s.call.at+tick*dt+[-.6,.4,0,-1.2][i];
   place(g,echo(tick*dt,budget));C.step(g);
   assert.match(g.s.alert.text,[/Hafen · 0\.6 s Vorsprung/,/Hotel · 0\.4 s Rückstand/,/Werkstatt · Gleichauf/,/1\.2 s Vorsprung/][i]);
   const signal=i===3?'payout':'item';
   assert.equal(g.drainEvents().filter(e=>e.type===signal).length,1);
   reload(g);g.update(dt,{brake:true});
   assert.ok(!g.drainEvents().some(e=>e.type==='item'||e.type==='payout'));
   assert.equal(g.s.call?.part,i===3?undefined:i+2)
 }
 assert.equal(g.s.cash,prize);assert.equal(g.s.assets.cityLife.runs[3],1);
 assert.equal(g.s.assets.best.call3,budget-1.2);
 assert.equal(g.s.mission.phase,free?'free':'pickup')
});

test('Seering · abort, loss of car and a late finish pay nothing, a retry can win at the deadline',()=>{
 const g=fresh(true);start(g);C.abort(g);reload(g);assert.equal(g.s.call,null);
 start(g);assert.ok(g.exitCar());C.step(g);assert.equal(g.s.call,null);
 assert.match(g.s.alert.text,/Rennen verloren/);
 for(const late of [true,false]){
   start(g);
   for(const p of gates.slice(0,3)){g.s.time+=5;place(g,p);C.step(g)}
   g.s.time=g.s.call.at+g.s.call.bestTime+(late?dt:0);place(g,gates[3]);C.step(g);
   assert.equal(g.s.call,null);assert.equal(g.s.assets.cityLife.runs[3],late?0:1);
   assert.equal(g.s.cash,late?0:C.jobs[3].pay);
   assert.equal(g.drainEvents().filter(e=>e.type==='payout').length,late?0:1)
 }
});

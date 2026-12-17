'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {MC}=require('../martin-city/game.js');
const {Driving}=require('../martin-city/driving.js').MC;
const dt=1/60;
const pilotTypes=[0,4,7];

// Reuse the actual collision map. Isolate traffic so consecutive runs have
// identical steering inputs even when traffic patterns change.
function rig(type=4,free=true){
 const g=new MC.Game(),s=g.start(free),v=s.cars.find(c=>c.type===type&&c.kind==='civil');
 Object.assign(v,{x:400,y:646,angle:Math.PI/2,owned:true});
 s.cars=[v];s.police=[];s.barriers=[];
 Object.assign(s.player,{x:v.x,y:v.y,inCar:v.id,safe:0});
 const step=input=>{
   s.time+=dt;s.player.safe=Math.max(0,s.player.safe-dt);
   Driving.step(g,v,MC.models[type],dt,input,MC.models)
 };
 return {g,s,v,step}
}

function measure(type){
 const {s,v,step}=rig(type);
 s.buildings=[];v.angle=0;
 for(let n=0;n<30;n++)step({moveX:1});
 const speed=v.speed;
 v.speed=220;
 const start=v.x;
 for(let n=0;n<120&&v.speed;n++)step({brake:true});
 assert.equal(v.speed,0);
 const brake=v.x-start;
 v.speed=220;
 const x0=v.x;
 let slip=0;
 for(let n=0;n<120&&v.angle<Math.PI/2-.01;n++){
   const x=v.x,y=v.y;step({moveY:1});
   slip+=Math.abs((v.x-x)*Math.sin(v.angle)-(v.y-y)*Math.cos(v.angle))
 }
 return {speed,brake,corner:v.x-x0,slip}
}
test('The same half-second start, stop from 220 and right-angle turn distinguish the three pilot cars',()=>{
 // Captured on af5ca8b. Order is Bergfloh / Lara GT / Nachtbus. Standard units
 // are world units per second for speed and world units for all distances.
 // Speed after .5 s      273.13 / 394.50 / 175.30
 // Braking distance       20.68 / 20.68 / 20.68
 // Forward turn distance  28.29 / 34.41 / 53.72
 // Lateral slip             0   /  0    /  0
 const metrics=pilotTypes.map(measure);
 assert.deepEqual(metrics,pilotTypes.map(measure));
 const [compact,gt,bus]=metrics;
 assert.ok(gt.speed>compact.speed&&compact.speed>bus.speed);
 assert.ok(compact.corner<gt.corner&&gt.corner<bus.corner);
 assert.ok(bus.brake>gt.brake*1.4&&bus.brake>compact.brake*1.4);
 assert.ok(gt.slip>compact.slip&&compact.slip>0)
});

test('Kiosk 24 to Pier 9 via Nachtmarkt, station and Lara is drivable in every pilot car',()=>{
 for(const type of pilotTypes){
   const {g,s,v,step}=rig(type);
   function drive(x,y,r=34){
     for(let n=0;n<420;n++){
       const d=Math.hypot(v.x-x,v.y-y);if(d<r)break;
       step({moveX:(x-v.x)/Math.max(d,120),moveY:(y-v.y)/Math.max(d,120)})
     }
     for(let n=0;n<70&&v.speed;n++)step({brake:true});
     assert.ok(Math.hypot(v.x-x,v.y-y)<40,MC.models[type].name+' missed '+x+','+y)
   }
   for(const point of [[400,1120],[794,1120],[794,1060,22],[2000,1120],[2000,795],[2470,795],[2000,795],[2000,1285]])drive(...point);
   // Hit the workshop wall, keep pressing against it and stop for a repair.
   for(let n=0;n<135;n++)step({moveX:1});
   const hp=v.health;assert.ok(hp<100&&hp>0);
   for(let n=0;n<90;n++)step({moveX:1});
   assert.equal(v.health,hp);
   drive(2000,1285);
   const repair=MC.Extra.stock(g,'garage').find(o=>o.label==='Reparatur');
   assert.equal(MC.Extra.transaction(g,repair,()=>true),'');
   assert.equal(v.health,100);assert.deepEqual(v.dents,{});
   assert.equal(s.player.inCar,v.id);
   for(const point of [[2000,1880],[2800,1880],[2800,2210]])drive(...point);
   assert.equal(s.player.inCar,v.id)
 }
});

test('A handbrake turn creates tyre marks, then grip recovers over multiple frames',()=>{
 const {v,s,step}=rig();
 s.buildings=[];v.angle=0;v.speed=320;
 for(let n=0;n<10;n++)step({moveY:1,brake:true});
 assert.ok(v.slide>.6&&v.slip>.4);
 assert.ok(s.skids.some(mark=>mark.intensity>.35&&mark.width>0));
 assert.ok(s.events.some(e=>e.type==='skid'));
 const old=v.slide;
 step({moveY:1});assert.ok(v.slide<old&&v.slide>0);
 for(let n=0;n<70;n++)step({moveY:1});
 assert.ok(v.slide<.01&&v.slip<.01)
});

test('A glancing impact costs less than hitting the same wall head-on, and dents stay on the hit side',()=>{
 function hit(angle){
   const {s,v,step}=rig();
   Object.assign(v,{x:500,y:700,angle,speed:310});
   s.buildings=[{x:527,y:420,w:90,h:530}];
   step({moveX:Math.cos(angle),moveY:Math.sin(angle)});
   return v
 }
 const direct=hit(0),graze=hit(Math.PI/3);
 assert.ok(direct.health<graze.health&&graze.health<100);
 assert.ok(direct.dents.front>0&&graze.dents.left>0);
 assert.equal(graze.dents.right,undefined)
});

test('All 34 playable models and a tuned car accept legacy checkpoints without tyre state',()=>{
 const fleet=MC.models.filter(spec=>spec.id!==8);
 assert.equal(fleet.length,34);
 for(const {id:type} of fleet){
   const {v,step}=rig(type);
   v.speed=136;
   step({moveY:1});assert.ok(v.speed>136);
   assert.ok(Number.isFinite(v.course)&&Number.isFinite(v.slip));
   const stats=measure(type);
   assert.ok(stats.speed>0&&stats.brake>0&&stats.corner>0&&stats.slip>0)
 }
 assert.equal(Driving.profile({id:15,family:7}),Driving.profile({id:7}));
 assert.ok(Driving.profile({id:9,bike:true}).mass<Driving.profile({id:0}).mass);
 const regular=rig(),tuned=rig();
 tuned.v.tuned=true;regular.step({moveY:1});tuned.step({moveY:1});
 assert.ok(Math.abs(tuned.v.speed/regular.v.speed-1.1)<1e-6)
});

test('A wreck leaves the passenger and case with Martin and can be replaced',()=>{
 for(const who of ['diana','lara']){
   const g=new MC.Game(),s=g.start(),v=s.cars[0],next=s.cars[1];
   Object.assign(s.player,{x:v.x-34,y:v.y});assert.ok(g.enterCar(v));
   s.passenger=who;s.bag=true;s.player.safe=0;g.damage(105,'right');
   assert.equal(s.player.inCar,null);assert.ok(!v.active&&v.repair>0);
   assert.equal(s.wrecks.length,1);assert.equal(s.wrecks[0].type,v.type);
   assert.ok(g.isClear(s.player.x,s.player.y,13));
   assert.ok(MC.distance(v,s.player)>=v.radius+13);
   Object.assign(s.player,{x:next.x,y:next.y-26});assert.ok(g.enterCar(next));
   assert.equal(s.passenger,who);assert.equal(s.bag,true)
 }
});

test('A wrecked mission oldtimer can be collected again, a free-play one stays a normal wreck',()=>{
 for(const free of [true,false]){
   const g=new MC.Game(),s=g.start(free),v=s.cars.find(c=>c.id==='classic');
   Object.assign(s.player,{x:v.x-32,y:v.y});assert.ok(g.enterCar(v));
   if(!free)g.phase('returnCar');
   s.player.safe=0;g.damage(105);
   assert.equal(v.active,!free);assert.equal(s.mission.phase,free?'free':'classic');
   if(!free){
      assert.ok(g.isClear(v.x,v.y,v.radius));assert.equal(v.health,100);
      assert.deepEqual(v.dents,{})
   }
 }
});

test('Eight independent radio arrangements and a separate pursuit score produce distinct phrases',()=>{
 const sound=radio(),tracks=new Set();
 for(let program=1;program<=9;program++){
   const phrase=[];
   sound.note=(f,end,len,amp,wave)=>phrase.push([f,len,wave]);
   sound.texture=(f,vol,len)=>phrase.push([f,len,'noise']);
   sound.beat=sound.next=0;
   for(let i=0;i<32;i++)sound.musicStep(program,sound.next);
   assert.ok(phrase.length>=24&&phrase.every(([f])=>Number.isFinite(f)));
   tracks.add(JSON.stringify(phrase))
 }
 assert.equal(tracks.size,9)
});

function radio(){
 const vm=require('node:vm'),fs=require('node:fs');
 const scope={MC:{...MC},clearTimeout,setTimeout};
 vm.runInNewContext(fs.readFileSync(require.resolve('../martin-city/audio.js'),'utf8'),scope);
 const sound=new scope.MC.Sound();
 sound.ctx={currentTime:0,suspend:()=>Promise.resolve()};
 sound.scene={talkUntil:0,stop(){}};
 sound.rev={gain:{cancelScheduledValues(){}}};sound.out={gain:{setTargetAtTime(){}}};
 sound.music={gain:{setTargetAtTime(){}}};
 sound.engine=sound.environment=sound.note=sound.texture=()=>{};
 return sound
}
test('Traffic, adverts and Katzenfunk yield to dialogue, station changes, mute and pause',()=>{
 const {g,s}=rig(),sound=radio();
 function tick(time){sound.ctx.currentTime=s.time=time;sound.tick(g)}
 s.city={event:{kind:'market',paused:false}};s.radio=1;s.talk=null;
 tick(0);tick(4);assert.match(s.broadcast.text,/Markttag/);
 s.talk={who:'lara'};tick(5);assert.equal(s.broadcast,null);s.talk=null;
 tick(25);assert.match(s.broadcast.text,/Werbung/);
 s.radio=2;tick(26);assert.equal(s.broadcast,null);
 s.wanted=2;tick(30);assert.match(s.broadcast.text,/Katzenfunk/);
 sound.mute(true);assert.equal(s.broadcast,null);sound.mute(false);
 s.radio=4;tick(31);assert.equal(sound.program,4);
 tick(35);assert.ok(s.broadcast);sound.pause();assert.equal(s.broadcast,null);
 s.wanted=5;tick(36);assert.equal(sound.program,5);
 s.wanted=0;tick(37);assert.equal(sound.program,4);
 s.player.inCar=null;tick(38);assert.equal(sound.program,0);
 assert.equal(s.broadcast,null)
});

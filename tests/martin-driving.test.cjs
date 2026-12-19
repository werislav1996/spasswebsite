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

// Repeat the MINI MART measurement in the live city, including traffic and rain.
function miniMart(degrees,{side=1,weather=0,brake=false,ticks=15}={}){
 const g=new MC.Game(),s=g.start(true),c=s.cars.find(v=>v.id==='park-3');
 const b=s.buildings.find(v=>v.uid==='b80_80');
 const angle=Math.PI/2+side*degrees*Math.PI/180;
 const x=b.x+(side===1?b.w:0)+side*(c.radius+.01),y=b.y+(side===1?10:40);
 assert.ok(g.isClear(x,y,c.radius));
 Object.assign(s.player,{x:c.x-32,y:c.y});assert.ok(g.enterCar(c));
 Object.assign(c,{x,y,angle,course:angle,speed:300,slip:0,slide:0,contacts:[]});
 Object.assign(s.player,{x,y,angle,safe:0});s.weather=weather;g.drainEvents();
 const input={moveX:Math.cos(angle),moveY:Math.sin(angle),brake};
 let travel=0;
 for(let i=0;i<ticks;i++){
   const start={x:c.x,y:c.y};g.update(dt,input);
   travel+=MC.distance(start,c);
   assert.ok(g.isClear(c.x,c.y,c.radius));
   assert.ok(Math.abs(c.motion.roll-travel%9)<1e-7)
 }
 return {g,s,c,input,dx:c.x-x,dy:c.y-y,loss:100-c.health,events:g.drainEvents()}
}
test('MINI MART · 15 full-throttle ticks preserve tangential travel and scale first-hit damage',()=>{
 const [free,light,ten,thirty,steep]=[0,1,10,30,45].map(a=>miniMart(a));
 assert.ok(Math.abs(free.c.speed-319.604)<.001&&Math.abs(free.dy-77.976)<.001);
 assert.ok(light.c.speed>=free.c.speed*.9&&light.dy>=free.dy*.9);
 assert.ok(ten.c.speed>260&&ten.dy>64);
 assert.deepEqual([free,light,ten,thirty,steep].map(run=>run.loss),[0,0,0,3,6]);
 for(const run of [light,ten,thirty,steep]){
   assert.ok(run.c.speed<free.c.speed&&run.dy<free.dy);
   assert.ok(run.c.angle>run.c.course&&Math.abs(run.c.course-Math.PI/2)<1e-8);
   assert.equal(run.events.filter(e=>e.type==='scrape').length,1)
 }
 assert.equal(steep.events.filter(e=>e.type==='collision').length,1);
 const before=ten.c.course;
 ten.g.update(dt,{moveX:1});
 assert.ok(Math.abs(before-ten.c.course)<.1);
 for(let i=0;i<18;i++)ten.g.update(dt,{moveX:1});
 assert.ok(ten.c.x>315&&ten.c.speed>190&&!ten.c.contacts.includes('wall:b80_80'))
});
test('Both sides on dry and wet asphalt, handbrake, and a stationary head-on hit',()=>{
 for(const weather of [2,1]){
   const a=miniMart(10,{weather}),b=miniMart(10,{weather,side:-1}),slow=miniMart(10,{weather,brake:true});
   assert.ok(Math.abs(a.dy-b.dy)<.001&&Math.abs(a.c.speed-b.c.speed)<.001);
   assert.ok(slow.c.speed<a.c.speed&&slow.dy<a.dy&&slow.c.motion.brake>0);
   assert.equal(a.loss+b.loss+slow.loss,0)
 }
 const hit=miniMart(90,{ticks:100});
 assert.ok(hit.c.speed===0&&Math.abs(hit.dx)+Math.abs(hit.dy)<.001);
 assert.equal(hit.events.filter(e=>e.type==='collision').length,1);
 assert.ok(hit.loss>6&&hit.c.dents.front>0&&!hit.events.some(e=>['scrape','skid'].includes(e.type)));
 assert.equal(hit.s.assets.career.collisions,1)
});
test('Both axes stop at the real WESTHOF courtyard corner, with safe exit on a wreck',()=>{
 for(const health of [100,2]){
   const {s,g,v,step}=rig(1);
   const angle=-.75*Math.PI;
   Object.assign(v,{x:750.81,y:200.61,angle,course:angle,speed:300,slide:0,health});
   Object.assign(s.player,{x:v.x,y:v.y});assert.ok(g.isClear(v.x,v.y,v.radius));
   const input={moveX:-1,moveY:-1};
   step(input);assert.equal(v.speed,0);assert.equal(v.x,750.81);assert.equal(v.y,200.61);
   if(health===2){
     assert.ok(!v.active&&!s.player.inCar&&s.player.safe>1);
     assert.ok(g.isClear(s.player.x,s.player.y,13)&&MC.distance(v,s.player)>v.radius+13)
   }else{
     assert.deepEqual(v.contacts,['wall:b570_85']);
     const hp=v.health;assert.ok(hp<100);
     for(let i=0;i<95;i++)step(input);
     assert.equal(v.health,hp);assert.equal(v.speed,0)
   }
 }
});
test('Wall end releases the car and a second facade can inflict fresh damage',()=>{
 const {v,s,step}=rig(1),angle=Math.PI*2/3;
 Object.assign(v,{x:291.01,y:130,angle,course:angle,speed:300,slide:0});
 const hits=[];
 for(let i=0;i<165;i++){
   const hp=v.health;
   step(v.y<180?{moveX:-.5,moveY:.866}:v.y<585?{moveX:(345-v.x)/150,moveY:1}:{moveX:-.6,moveY:.8});
   if(v.health<hp)hits.push(v.contacts[0]);
   if(v.y>285&&v.y<550)assert.equal(v.contacts.length,0)
 }
 assert.deepEqual(hits,['wall:b80_80','wall:b80_650']);
 assert.equal(s.assets.career.collisions,2)
});
test('Protected impacts preserve cargo, dents and health. Body recoil peaks once and settles',()=>{
 for(const safe of [0,1]){
   const {v,s,step}=rig(1),angle=2*Math.PI/3;
   Object.assign(v,{x:291.01,y:100,angle,course:angle,speed:300,slide:0});
   s.player.safe=safe;s.call={id:1,part:1,quality:100};
   step({moveX:-.5,moveY:.866});
   assert.equal(v.health,safe?100:97);assert.equal(s.call.quality,v.health);
   assert.equal(!!v.dents?.right,!safe);
   const bump=t=>Driving.recoil(v,s.time+t);
   assert.ok(bump(.075).y>bump(.03).y&&bump(.075).x>0&&bump(.15).y<0);
   assert.equal(bump(.22),null);
   Driving.repair(v);assert.equal(bump(.075),null)
 }
});
test('A blocked trailer rolls back without wheel motion, tyre sound or a phantom secondary impact',()=>{
 for(const type of [21,28]){
   const {v,g,s,step}=rig(type);
   Object.assign(v,{x:400,y:360,angle:0,course:0,speed:155,slide:0});
   const back=g.layout.trailer(v);
   const obstacle={...back,id:'behind',type:1,radius:26,speed:0,health:100,active:true};
   const ahead={...obstacle,id:'ahead',x:440,y:360};
   s.cars.push(obstacle,ahead);
   s.barriers=[{x:420,y:360,angle:Math.PI/2,opens:0,end:10}];
   step({moveX:1});Driving.tick(g,dt,MC.models);
   assert.equal(v.x,400);assert.equal(v.y,360);assert.equal(v.speed,0);
   assert.equal(v.motion.roll,0);assert.equal(v.health,100);assert.ok(!ahead.stun);
   assert.ok(!s.events.some(e=>['collision','scrape','skid'].includes(e.type)))
 }
});
test('A wall or barrier removes closing speed before the following car contact',()=>{
 for(const wall of [true,false]){
   const {v,s,step}=rig(1);
   Object.assign(v,{x:wall?291.01:400,y:150,angle:Math.PI,course:Math.PI,speed:235,slide:0});
   const other={...v,id:'other',x:v.x-44,speed:0};
   s.cars.push(other);
   if(!wall)s.barriers=[{x:360,y:150,angle:Math.PI/2,opens:0,end:10}];
   step({moveX:-1});
   assert.ok(v.contacts.includes(other.id)&&v.health<100&&v.speed<75);
   assert.ok(!other.stun&&!other.dents);assert.equal(other.health,100)
 }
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

test('Wheel travel is rebased on repair, reload, change of car and a move across town',()=>{
 const g=new MC.Game(),s=g.start(true);
 g.update(dt,{interactPressed:true});
 const first=g.currentCar();
 for(let i=0;i<8;i++)g.update(dt,{moveY:1});
 assert.ok(first.motion.roll>0);
 const phase=first.motion.roll;
 Driving.repair(first);first.x+=4;Driving.tick(g,dt,MC.models);
 assert.equal(first.motion.roll,phase);
 first.y+=500;Driving.tick(g,dt,MC.models);assert.equal(first.motion.roll,phase);
 const data=g.snapshot();assert.ok(g.restore(data));
 const loaded=g.currentCar();loaded.x+=5;Driving.tick(g,dt,MC.models);
 assert.equal(loaded.motion.roll,phase);
 assert.ok(g.exitCar(true));
 const next=g.s.cars.find(c=>c.id==='park-3');
 Object.assign(g.s.player,{x:next.x-32,y:next.y});
 assert.ok(g.enterCar(next));g.update(dt,{brake:true});
 assert.equal(next.motion.roll,0);assert.equal(Driving.recoil(next,g.s.time),null);
 assert.ok(!g.drainEvents().some(e=>e.type==='skid'||e.type==='scrape'))
});
test('Collision, scrape and skid are short, distinct effects that yield to speech and mute',()=>{
 const sound=radio(),noise=[],notes=[];
 sound.texture=(hz,gain,duration)=>noise.push({hz,gain,duration});
 sound.note=(hz,end,duration,gain)=>notes.push({hz,gain,duration});
 const play=()=>{
   sound.event({type:'collision',closing:260});
   sound.event({type:'scrape',intensity:.8});
   sound.event({type:'skid',intensity:.8})
 };
 sound.state={};play();
 assert.equal(noise.length,3);assert.equal(notes.length,2);
 assert.ok(noise[0].hz<noise[1].hz&&noise[1].hz<noise[2].hz);
 assert.ok([...noise,...notes].every(v=>v.duration>0&&v.duration<=.2));
 sound.state.talk={who:'diana'};play();
 assert.ok(noise.slice(3).every((v,i)=>v.gain<noise[i].gain));
 sound.mute(true);play();assert.equal(noise.length,6);assert.equal(notes.length,4)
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

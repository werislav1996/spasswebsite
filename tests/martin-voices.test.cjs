'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {MC}=require('../martin-city/game.js');
const {Driving}=require('../martin-city/driving.js').MC;
const {Voices}=require('../martin-city/voices.js').MC;
const scope={MC:{...MC,Voices},clearTimeout,setTimeout};
vm.runInNewContext(fs.readFileSync(require.resolve('../martin-city/audio.js'),'utf8'),scope);
const {Sound,AudioProfiles}=scope.MC;
const fresh=()=>{const game=new MC.Game();game.start(true);game.s.talk=null;return game};
const dt=1/60;
function vehicle(game,type){
 const v=game.s.cars.find(c=>c.type===type);assert.ok(v,MC.models[type].name);
 game.s.player.inCar=v.id;v.active=true;return v
}

test('The cast has exactly 110 new lines, eight channels have 48 reports and 32 local adverts',()=>{
 const lines=Voices.lines;
 assert.equal(lines.length,190);
 assert.equal(new Set(lines.map(x=>x.id)).size,190);
 assert.equal(new Set(lines.map(x=>x.text)).size,190);
 const counts={martin:30,diana:30,lara:25,ted:25};
 for(const [role,n] of Object.entries(counts))assert.equal(lines.filter(x=>x.speaker===role).length,n);
 for(let n=1;n<=8;n++){
   const channel=lines.filter(x=>x.speaker==='radio'+n);
   assert.equal(channel.length,10);assert.equal(channel.filter(x=>x.trigger==='advert').length,4)
 }
 for(const line of lines){
   assert.ok(line.condition&&line.trigger&&line.priority>0&&line.cooldown>0);
   assert.ok(line.text.length<=80&&Voices.duration(line.text)>line.text.length/16)
 }
});
test('Ten repeated triggers rotate available variants, and new mission text always comes first',()=>{
 const game=fresh(),s=game.s;
 for(const [key,group] of Object.entries(Voices.groups)){
   if(group.length<2)continue;
   let last;
   for(let i=0;i<10;i++){
     const line=Voices.next(s,key);assert.notEqual(last,line.id);last=line.id
   }
 }
 Voices.tick(game,dt);s.talk={who:'lara',text:'Mission',left:4};
 s.wanted=1;Voices.tick(game,dt);assert.equal(s.talk.text,'Mission');
 s.time+=9;s.talk=null;Voices.tick(game,dt);
 assert.equal(s.talk,null,'stale report must not interrupt the next scene');
 s.wanted=0;Voices.tick(game,dt);assert.match(s.talk.id,/^ted\.clear\./)
});
test('Radio and TV refer only to current events, including wet weather and registered jumps',()=>{
 const game=fresh(),s=game.s;
 s.weather=2;s.city.event=null;
 assert.equal(Voices.valid(s,'sport'),false);assert.equal(Voices.valid(s,'rain'),false);
 s.city.event={kind:'market',left:20};
 for(let channel=1;channel<5;channel++)assert.match(Voices.headline(s,channel),/Markttag/);
 s.city.event.paused=true;assert.equal(Voices.valid(s,'market'),false);
 s.weather=4;assert.ok(Voices.valid(s,'rain'));s.assets.jumps=[3];assert.ok(Voices.valid(s,'sport'));
 s.talk=null;vehicle(game,1);s.radio=1;
 const sound=new Sound();sound.note=()=>{};sound.newsAt=0;
 sound.bulletin(s,1,false);assert.equal(s.broadcast.trigger,'rain');
 s.weather=2;sound.bulletin(s,1,false);assert.equal(s.broadcast,null)
});
test('Ten simulated minutes of radio, alerts, calls and station changes leave no stale captions',t=>{
 const game=fresh(),s=game.s,sound=new Sound();
 vehicle(game,1);s.talk=null;s.city.event=null;s.weather=2;
 sound.note=sound.stopNotes=sound.musicStep=sound.engine=sound.environment=()=>{};
 sound.ctx={currentTime:0};sound.scene={talkUntil:0};sound.music={gain:{setTargetAtTime(){}}};
 const heard=new Set();let count=0,last='',switches=0;
 for(let frame=0;frame<600*60;frame++){
   const time=frame/60;const old=s.radio;
   s.time=sound.ctx.currentTime=time;s.radio=Math.floor(time/50)%8+1;
   s.city.event=time%75<18?{kind:['late','breakdown','market'][Math.floor(time/75)%3],left:14}:null;
   s.talk=time%83<2?{text:'Story'}:null;s.wanted=time%90>75?2:0;
   s.weather=time%69<30?1:2;sound.tick(game);
   if(old!==s.radio){switches++;assert.equal(s.broadcast,null)}
   if(s.talk)assert.equal(s.broadcast,null);
   if(s.broadcast){
     assert.ok(Voices.valid(s,s.broadcast.trigger));
     if(last!==s.broadcast.id){count++;last=s.broadcast.id;heard.add(s.radio)}
   }
 }
 t.diagnostic('600 s / 60 Hz, '+switches+' station switches, '+count+' bulletins, '+heard.size+' channels');
 assert.ok(count>=20);assert.equal(heard.size,8);assert.equal(switches,11)
});
test('All 34 playable road vehicles have distinct idle, acceleration and coasting profiles',()=>{
 const seen=new Set();
 for(const model of MC.models.filter(v=>v.id!==8)){
   const tone=(speed,load)=>AudioProfiles.engineTone({type:model.id,speed,motion:{load}},model);
   const idle=tone(0,0),throttle=tone(model.max*.55,1),coast=tone(model.max*.55,-1);
   assert.ok(throttle.hz>coast.hz&&coast.hz>idle.hz,model.name);
   assert.ok(throttle.level>coast.level,model.name);
   seen.add([idle.hz,throttle.hz,coast.hz].join('/'))
 }
 assert.equal(seen.size,34)
});
test('The eight arcade devices have distinct bounded pulse and charge notes with distance and stereo falloff',()=>{
 const sound=new Sound();sound.state=fresh().s;
 const s=sound.state,{x,y}=s.player,phrases=new Set();
 for(let id=1;id<=8;id++){
   const notes=[];sound.note=(...args)=>notes.push(args);
   sound.arcadeSound({type:'pulse',x,y,id});
   assert.ok(notes.length);phrases.add(JSON.stringify(notes));
   sound.arcadeSound({type:'reload',x,y,id});
   assert.ok(notes.every(([a,b,d,gain])=>a>0&&b>0&&d>0&&gain>0&&Number.isFinite(a+b+d+gain)))
 }
 assert.equal(phrases.size,8);
 const near=AudioProfiles.spatial({x,y},s),right=AudioProfiles.spatial({x:x+480,y},s);
 assert.ok(right.pan>0&&right.gain<near.gain);assert.equal(AudioProfiles.spatial({x:x+780,y},s).gain,0);
 s.talk={who:'diana'};assert.ok(AudioProfiles.spatial({x,y},s).gain<near.gain)
});
test('Wheel rotation, brake light, wet glass, turn signal and motorcycle lean follow movement',()=>{
 const g=fresh(),s=g.s,c=vehicle(g,0);
 s.weather=1;c.speed=195;const tick=()=>Driving.tick(g,dt,MC.models);tick();
 const roll=c.motion.roll;c.angle+=.075;c.speed=120;tick();
 assert.ok(c.motion.steer>0&&c.motion.brake>0);assert.equal(c.motion.roll,roll);
 c.x+=3;c.y+=4;tick();assert.equal(c.motion.roll,(roll+5)%9);
 c.speed=0;tick();const rest=c.motion.roll;tick();
 assert.equal(c.motion.roll,rest);assert.ok(c.motion.wiper>0);
 s.weather=2;for(let i=0;i<55;i++)tick();
 assert.equal(c.motion.wiper,0);assert.equal(c.motion.brake,0);
 const bus=vehicle(g,7);bus.traffic=true;bus.angle=0;bus.routeIndex=0;
 bus.route=[{x:bus.x+105,y:bus.y},{x:bus.x+105,y:bus.y+200}];tick();
 assert.equal(bus.motion.indicator,1);
 const bike=vehicle(g,10);s.weather=4;bike.speed=210;tick();bike.angle-=.075;tick();
 assert.ok(bike.motion.lean<0);assert.equal(bike.motion.wiper,0);
 bike.speed=0;tick();assert.equal(bike.motion.lean,0);
 const open=vehicle(g,12);tick();assert.equal(open.motion.wiper,0)
});
test('Minor dents stay minor, major impacts shed parts and repair or leaving clears debris',()=>{
 const g=fresh(),s=g.s,c=vehicle(g,4);
 Object.assign(s.player,{x:c.x,y:c.y});
 const tick=()=>Driving.tick(g,dt,MC.models);
 Driving.damage(g,c,3);tick();assert.equal(s.debris?.length||0,0);assert.equal(c.motion.hood,0);
 Driving.damage(g,c,29);tick();assert.ok(c.motion.hood>0&&s.debris.length>0);
 Driving.repair(c);tick();assert.equal(c.motion.hood,0);assert.equal(s.debris.length,0);
 Driving.damage(g,c,101);tick();assert.equal(s.wrecks.length,1);assert.ok(s.debris.length>0);
 s.player.x+=900;tick();assert.equal(s.wrecks.length,0);assert.equal(s.debris.length,0)
});

test('A parked response is quiet, moving services and a helicopter pan towards their source',()=>{
 const s=fresh().s,sound=new Sound(),notes=[];
 const car={x:s.player.x-150,y:s.player.y,type:15};
 sound.state=s;sound.note=(...args)=>notes.push(args);
 s.responses=[{car,phase:'service'}];
 sound.responders(s,1,false);assert.equal(notes.length,0);
 s.responses[0].phase='arrive';sound.responders(s,2,false);
 assert.equal(notes.length,2);assert.ok(notes.every(note=>note[7]<0));
 notes.length=0;s.responses=[];s.chopper={x:s.player.x+105,y:s.player.y};
 sound.responders(s,3,false);assert.ok(notes.length>0&&notes.every(note=>note[7]>0));
 const loud=notes[0][3];notes.length=0;sound.responders(s,4,true);assert.ok(notes[0][3]<loud)
});

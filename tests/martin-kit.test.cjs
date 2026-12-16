'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {MC}=require('../martin-city/game.js');
const {Kit:K,Spectacle:S,gear}=MC;
const dt=1/60;
function fresh(free=true){
 const g=new MC.Game();g.start(free);g.s.scene=g.s.talk=null;return g
}
function tick(g,n,fn){
 for(let i=0;i<n;i++){
   g.s.time+=dt;g.arcade(dt,{});MC.Streets.tick(g,dt);g.drainEvents();fn?.(g.s)
 }
}
test('All 26 inventory entries have separate shapes, sounds and accessible locations',()=>{
 const g=fresh(),scope={MC:{...MC}};scope.window=scope;
 for(const file of ['kit-art','audio'])vm.runInNewContext(fs.readFileSync(require.resolve('../martin-city/'+file+'.js'),'utf8'),scope);
 const {KitArt,AudioProfiles}=scope.MC;
 assert.deepEqual(K.slots.map(a=>a.length),[1,2,2,2,4,4,5,4,3]);
 assert.equal(new Set(gear.map(a=>a.code)).size,27);
 assert.deepEqual(gear.slice(1,9).map(a=>a.n),[1,4,5,7,20,19,22,26]);
 const unique=new Set(),sounds=new Set();
 for(let i=1;i<=26;i++){
   const a=K.byCode['W'+String(i).padStart(2,'0')],shape=KitArt.tokens[a.id].shape;
   assert.equal(a,gear[a.id]);assert.ok(shape.flat().every(Number.isFinite)&&shape.length>=3);
   unique.add(JSON.stringify(shape));assert.ok(a.cue&&a.name&&a.trim);
   const tone=AudioProfiles.tones[a.id];assert.ok(tone[3]&&tone.slice(0,3).every(n=>n>0));
   sounds.add(JSON.stringify(tone));
   const drop=g.s.pickups.find(p=>p.kind===a.id&&g.isClear(p.x,p.y,10));
   assert.ok(drop,a.name);assert.equal(K.visible(g.s,drop),!a.secret);
   Object.assign(g.s.player,{x:drop.x,y:drop.y});g.collect(dt);
   assert.ok(drop.wait>0&&K.owns(g.s,a.id)&&K.visible(g.s,drop),a.name);
   assert.equal(g.s.selected,a.id);assert.equal(g.s.ammo[a.id],a.stock)
 }
 assert.equal(unique.size,26);assert.equal(sounds.size,26)
});
test('Five and nine slot saves migrate twice, preserve empty inventory and reject corrupt data atomically',()=>{
 for(const count of [5,9])for(const mode of [true,false]){
   const g=fresh(mode),data=g.snapshot();
   for(const key of ['kitVersion','favorites','recent','marks','comments'])delete data[key];
   data.pickups=data.pickups.filter(p=>!(p.kind>=count||p.category));
   data.ammo=[0,0,6,-1,1,4,0,-1,7].slice(0,count);data.selected=count-1;
   const before=JSON.stringify(data);assert.ok(g.restore(data));assert.equal(JSON.stringify(data),before);
   const total=g.s.pickups.length;
   g.s.favorites[1]='W01';g.select(2);
   for(let j=0;j<2;j++){
     assert.ok(g.restore(JSON.parse(JSON.stringify(g.snapshot()))));const s=g.s;
     assert.deepEqual(s.ammo.slice(0,count),data.ammo);assert.equal(s.ammo.length,27);
     assert.equal(s.freePlay,mode);assert.equal(s.cash,data.cash);assert.equal(s.pickups.length,total);
     assert.equal(s.favorites[1],'W01');assert.equal(s.recent[2],'W04');
     assert.ok(K.owns(s,1)&&!K.available(s,1));assert.equal(s.selected,2)
   }
   const current=g.s;
   for(const change of [s=>s.favorites[1]='W04',s=>s.recent[1]='W99',s=>s.ammo.pop(),s=>s.selected=34,
       s=>s.pickups[0].kind=40,s=>s.marks=[{kind:'fire'}],s=>s.kitVersion=45]){
     const copy=g.snapshot();change(copy);assert.equal(g.restore(copy),false);assert.equal(g.s,current)
   }
 }
});
test('Favourite, recent, shortcut, empty, unlimited and category refill semantics',()=>{
 const g=fresh(),s=g.s;
 for(const id of [1,9,15,20])s.ammo[id]=gear[id].stock;
 s.favorites[1]='W02';g.select(1);g.select(0);K.shortcut(g,1);assert.equal(s.selected,9);
 K.shortcut(g,1);assert.equal(s.selected,1);g.select(0);s.ammo[9]=0;K.shortcut(g,1);assert.equal(s.selected,1);
 g.select(9);g.arcade(dt,{attack:true});assert.equal(s.ammo[9],0);assert.equal(s.shots.length,0);
 s.ammo[20]=0;K.refill(s,{category:6});assert.equal(s.ammo[20],gear[20].stock);assert.equal(s.ammo[9],0);
 g.select(15);s.cool=0;g.arcade(dt,{attack:true});assert.equal(s.pose.kind,'swing');assert.equal(s.ammo[15],0);
 const p=s.pickups.find(v=>v.kind===1);Object.assign(s.player,{x:p.x,y:p.y});s.ammo[1]=gear[1].stock*2;
 g.collect(dt);assert.ok(!p.wait);s.ammo[1]--;g.collect(dt);assert.equal(p.gain,1);assert.ok(p.wait>0);
 K.shortcut(g,0);assert.equal(s.selected,0)
});
test('First discoveries have distinct effects, dialogue yields to mission text and scene changes clear motion',()=>{
 const g=fresh(),s=g.s;
 for(const v of K.slots[7]){K.pickup(g,{kind:v.id});assert.equal(s.visual.at(-1).cue,v.cue)}
 s.comments={};s.talk=null;K.pickup(g,{kind:14});assert.equal(s.talk.who,'martin');
 s.talk=null;K.banter(g);assert.equal(s.talk.who,'lara');
 g.say('diana','Story');K.banter(g);assert.equal(s.talk.text,'Story');assert.equal(s.banter.length,0);
 for(let i=0;i<15;i++)S.tick(g,dt,{attack:true});
 assert.ok(s.spin>0&&s.spin<1&&s.spinAngle>0);const old=s.spin;S.tick(g,dt,{});assert.ok(s.spin<old);
 s.scene={left:1};g.update(dt);assert.equal(s.spin,0);assert.equal(s.pose,null);
 const data=g.snapshot();for(const key of ['visual','spin','spinAngle','kick','banter','responses'])assert.ok(!(key in data))
});
test('Pier fire has one crew after two restores, finishes all five phases, then fades without paying twice',()=>{
 const g=fresh(),p=S.props[0],money=g.s.cash;
 assert.ok(S.touch(g,{...p,type:1,a:0}));assert.ok(S.broken(g.s,p));
 const fire=S.ignite(g,p);assert.equal(fire,S.ignite(g,p));tick(g,2);assert.equal(g.s.responses.length,1);
 for(let i=0;i<2;i++){
   assert.ok(g.restore(g.snapshot()));assert.equal(g.s.visual.length,0);tick(g,2);
   assert.equal(g.s.responses.length,1);assert.equal(g.s.responses[0].subject,g.s.marks.find(m=>m.kind==='fire'))
 }
 const phases=new Set();
 tick(g,1050,s=>{assert.ok(s.responses.length<=1);if(s.responses.length)phases.add(s.responses[0].phase)});
 assert.deepEqual([...phases],['arrive','out','help','back','leave']);
 assert.equal(g.s.responses.length,0);assert.ok(g.s.marks.some(q=>q.kind==='soot'));
 g.s.time+=50;tick(g,1);assert.equal(g.s.marks.length,0);assert.equal(g.s.cash,money)
});
test('Effects remain bounded and local across district changes',()=>{
 const g=fresh(),s=g.s;
 for(const p of S.props)if(!p.town)S.ignite(g,p);
 for(let i=0;i<105;i++)S.land(g,{x:455,y:462,a:0,type:20});
 assert.equal(s.marks.filter(v=>v.kind==='fire').length,6);assert.equal(s.marks.length,48);assert.equal(s.visual.length,48);
 Object.assign(s.player,MC.Altstadt.gates[0].main);
 assert.ok(MC.District.cross(g));assert.ok(s.oldTown);assert.ok(!s.marks.some(v=>S.visible(s,v)));assert.equal(s.visual.length,0);
 assert.ok(g.restore(g.snapshot()));assert.equal(g.s.offmap.pickups.filter(q=>q.kind===14).length,1);
 g.s.scene=null;Object.assign(g.s.player,MC.Altstadt.gates[0].old);assert.ok(MC.District.cross(g));
 assert.ok(g.s.marks.every(v=>S.visible(g.s,v)));assert.equal(g.s.pickups.filter(q=>q.kind===14).length,1)
});

test('A parked wreck gets a replacement without ejecting Martin from another car',()=>{
 const g=fresh(),s=g.s,other=s.cars.find(c=>c.id==='park-0');
 const car=s.cars.find(c=>c.id==='park-6');
 s.player.inCar=car.id;MC.Transit.index(s);
 for(let j=0;j<7;j++){
   other.damageCooldown=0;
   assert.ok(S.touch(g,{type:1,x:other.x,y:other.y,a:0}))
 }
 assert.equal(other.active,false);assert.equal(s.player.inCar,car.id);assert.equal(s.wrecks.length,1);
 MC.Streets.tick(g,dt);assert.equal(s.marks.filter(m=>m.kind==='fire').length,1);
 other.repair=.01;g.updateTraffic(dt);assert.ok(other.active);assert.equal(other.health,100)
});
test('A late migration failure leaves the running city and checkpoint untouched',()=>{
 const g=fresh(false),initial=g.s,checkpoint=g.checkpoint,data=g.snapshot(),init=MC.Kit.init;
 try{
   MC.Kit.init=s=>{s.cash=100000;throw Error('broken kit')};
   assert.equal(g.restore(data),false);assert.equal(g.s,initial);assert.equal(g.checkpoint,checkpoint);
   assert.equal(g.s.cash,data.cash)
 }finally{MC.Kit.init=init}
});

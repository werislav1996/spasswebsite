// node tests/martin-kart.test.cjs — no browser, network or package dependencies.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../martin-kart.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
for(const source of scripts.slice(2,4))Function(source)();
const race=(opt={})=>{const g=new KartGame().start(opt);g.phase='racing';return g;};
const place=(g,r,s,offset,speed=30)=>{
 const p=g.track.sample(s,offset);
 Object.assign(r,{x:p.x,y:p.y,z:p.z,s:p.s,_prevS:p.s,yaw:p.yaw,_moveYaw:p.yaw,offset,speed,
  _projectIndex:p.index,progress:s,_geometricProgress:s,_legalProgress:s,_nextGate:Math.floor(s*g.track.checkpointCount/g.track.length)+1});
 g._syncSurface(r);
};
assert.deepEqual(KART_CUPS.map(c=>c.tracks.length),[3,3,5,5]);
assert.deepEqual(KART_CUPS.slice(0,2).map(c=>[c.id,...c.tracks]),[['burger','burgerhof','chefetage','airlines'],['wg','zuerichsee','alpenpass','nachtkueche']]);
assert.deepEqual(KART_CUPS.flatMap(c=>c.tracks),KART_TRACKS.map(t=>t.id));
assert.equal(new Set(KART_TRACKS.map(t=>t.length)).size,16);
for(const t of KART_TRACKS){
 const fork=t.shortcut;
 assert.ok(fork&&t.obstacles.length>0&&t.ramps.length&&t.itemSpots.length&&t.coinSpots.length,t.id);
 let length=0,prev=fork.sample(fork.start);
 for(let i=1;i<=80;i++){
  const s=fork.start+i*(fork.end-fork.start)/80,p=fork.sample(s),q=t.project(p.x,p.z,p.index);
  assert.ok(Number.isFinite(q.s+p.y)&&Math.abs(q.offset)<q.barrierOffset,t.id+' in bounds');
  if(fork.lane)assert.ok(Math.abs(q.s-s)<2.5,t.id+' transverse gates');
  length+=Math.hypot(p.x-prev.x,p.z-prev.z);prev=p;
 }
 assert.ok(length<fork.end-fork.start,t.id+' shorter route '+length);
 const g=race({trackId:t.id}),r=g.racers[0];g.racers=[r];
 place(g,r,fork.start-32,0,35);r.lap=fork.atZ?2:3;
 for(let i=0;i<1200&&r.s<fork.end+5;i++)g.update(1/60,{});
 assert.ok(r.stats.cuts&&r.s>=fork.end&&!r.stats.rescues,t.id+' drive-through '+JSON.stringify(r.stats));
 const obstacle=race({trackId:t.id}),ai=obstacle.racers[0];
 let h=obstacle.traffic[0];
 while(!h.active||Math.abs(h.offset)>t.widthAt(h.s)*.34){obstacle.time+=.1;h=kartObstacle(t,h,obstacle.time);}
 place(obstacle,ai,h.s,h.offset);obstacle._traffic(1/120);
 assert.equal(ai.stats.obstacles,1,t.id+' obstacle hits CPU');
}
console.log('16 shortcuts and traffic interactions passed');
// Check the branch and the ordinary road independently at the same ordered gates.
assert.deepEqual([...new Set(KART_TRACKS.map(t=>t.shortcut.kind).filter(Boolean))].sort(),
 ['chicane','jump','rail','rough','signal','sprint','wet']);
for(const t of KART_TRACKS.filter(t=>t.shortcut.lane)){
 const c=t.shortcut,g=race({trackId:t.id,mode:'trial'}),r=g.player;
 place(g,r,c.start-6,0);
 const gate=r._nextGate;
 // Miss the entrance and steer onto the shortcut late. No pad, award or checkpoint skip.
 for(let d=-34;d<=30;d++){
  const q=t.sample(c.centre+d,d<0?0:c.lane(c.centre+d));
  g._driveCut(r,c.sample(c.centre+d-1).s,q);
 }
 assert.equal(r.stats.cuts,0,t.id);
 assert.equal(r._nextGate,gate,t.id);
 assert.equal(r._cut,0,t.id);
 const pad=t.boostPads.find(p=>p.cut);
 place(g,r,pad.s,pad.offset);g._pickups(.01);
 assert(!r.boostTime&&!r.airborne,t.id+' missed entry');
 // Recovery inside the branch must return to the main road at a safe point on the same lap.
 place(g,r,t.length+c.centre,c.lane(c.centre));r.lap=2;r._completedLaps=1;
 const expectedGate=r._nextGate;
 g.rescue();
 assert(r.progress>=t.length&&r.s<c.start&&r.offset===0&&!r._lower&&!r._cut,t.id+' rescue');
 assert.equal(r._nextGate,expectedGate,t.id);
 assert.equal(r._completedLaps,1);
 // A second forward crossing after reversing over the finish must not award another lap.
 const lap=race({trackId:t.id}),p=lap.player;
 place(lap,p,t.length-.25,0);lap.time=80;
 lap._progress(p,t.sample(.25),.5,.5);
 lap._progress(p,t.sample(-.25),-.5,.5);
 lap._progress(p,t.sample(.25),.5,.5);
 assert.equal(p._completedLaps,1,t.id);
 assert.equal(p.lapTimes.length,1,t.id);
}
{
 const g=race({trackId:'mine',mode:'trial'}),r=g.player,t=g.track,c=t.shortcut;
 for(const d of [-38,-25,0,25,38]){
  const p=c.sample(c.centre+d),q=t.project(p.x,p.z,p.index);
  assert(Math.abs(p.y-q.y)<.06);
  assert(Math.abs(t.sample(p.s).y-p.y-(d===0?5:c.drop(p.s)))<1e-8);
 }
 // The divider keeps a kart on the road it entered.
 const at=c.centre;
 for(const lower of [true,false]){
  const p=t.sample(at,t.barrierAt(at)+(lower?-1:1));
  place(g,r,at,p.offset);r._lower=lower;
  const q=g._railContact(r,t.project(p.x,p.z,p.index));
  assert.equal(q.offset>t.barrierAt(at),lower);
  assert(Math.abs(q.y-t.sample(at).y+(lower?5:0))<.08);
 }
}
{
 const g=race({trackId:'chefetage',mode:'trial'}),c=g.track.shortcut,r=g.player;
 place(g,r,c.gap[0]+1,c.lane(c.gap[0]+1),10);
 g.update(1/60,{throttle:1});
 assert(r.rescueTime&&r.s<c.start&&!r.stats.cuts,'too slow over the gap');
}
{
 const g=race({trackId:'rex',mode:'trial'}),c=g.track.shortcut,r=g.player;
 r.speed=25;
 for(let d=-34;d<=30;d++){
  const q=c.sample(c.centre+d,Math.abs(d-18)<=1?4:0);
  g._driveCut(r,c.sample(c.centre+d-1).s,q);
 }
 assert.equal(r.stats.cuts,0);assert(r.speed<20,'missed the second slalom cone');
}
for(const [id,speed,expect] of [['airlines',24,0],['airlines',25,1]]){
 const g=race({trackId:id,mode:'trial'}),c=g.track.shortcut,r=g.player;
 r.speed=speed;
 for(let d=-34;d<=30;d++)g._driveCut(r,c.sample(c.centre+d-1).s,c.sample(c.centre+d));
 assert.equal(r.stats.cuts,expect);
}
{
 const t=KART_TRACK_BY_ID.burgerhof,c=t.shortcut;
 const surface=d=>t.surfaceAt(c.centre+d,c.lane(c.centre+d));
 assert.deepEqual([-27,-15,-5].map(d=>surface(d).id),['grass','cobble','grass']);
 const wet=KART_TRACK_BY_ID.waschmaschine,f=wet.shortcut;
 assert(wet.surfaceAt(f.centre,f.lane(f.centre)).grip<.7);
}
for(const [time,open] of [[.3,false],[3,true]]){
 const g=race({trackId:'feierabend',mode:'trial'}),c=g.track.shortcut,r=g.player;
 g.time=time;
 for(let d=-34;d<=30;d++){
  const q=c.sample(c.centre+d);
  g._driveCut(r,c.sample(c.centre+d-1).s,q);
 }
 assert.equal(r.stats.cuts,Number(open));
 // No second reward if a driver turns around and repeats the branch.
 g.time=3;
 for(let d=-34;d<=30;d++)g._driveCut(r,c.sample(c.centre+d-1).s,c.sample(c.centre+d));
 assert.equal(r.stats.cuts,1);
}
{
 const g=race({trackId:'mine',character:'diana',second:'martin',mirror:true}),c=g.track.shortcut;
 let split=false;
 while(g.phase==='racing'&&(!g.player.finished||!g.second.finished)){
  g.update(1/30,{...g.getAIInput(),second:g.getAIInput(g.second)});
  if(g.player._lower&&!g.second._lower&&c.open(g.second.s))split=true;
 }
 assert(split,'different routes in split-screen');
 for(const r of [g.player,g.second]){
  assert(r.finished&&r._nextGate===37&&r._completedLaps===3&&r.lapTimes.length===3);
  assert(r.stats.cuts<=3);
 }
}
console.log('7 route types, 15 missed entrances, recoveries, lap validation and a mirrored split race passed');
for(const c of KART_CAST){
 const g=race({character:c.id}),p=g.player;p.position=3;
 const rolled=new Set(Array.from({length:500},()=>g._rollItem(p)));
 assert.ok(rolled.has(c.special)&&rolled.has('mint')&&!rolled.has('burger'));
 p.position=1;assert.ok(!Array.from({length:200},()=>g._rollItem(p)).includes('mint'));
 p.item='special';assert.ok(g.useItem());assert.equal(p.stats.itemsUsed,1);
}
for(const item of KART_ITEMS){
 const g=race(),p=g.player,o=g.racers[0];place(g,p,64,0);place(g,o,78,0);
 p.item=item.id;assert.ok(g.useItem(),item.id);
 switch(item.id){
  case 'turbo':case 'mint':assert.ok(p.boostTime>1);if(item.id==='mint')assert.equal(g._hit(p,'tug'),false);break;
  case 'fish':assert.equal(p.fish,2);assert.ok(g.useItem()&&g.useItem());assert.equal(p.item,null);break;
  case 'cloud':case 'burger':case 'relic':case 'ketchup':{
   const trap=g.hazards[0];assert.equal(g.hazards.length,item.id==='relic'?3:1);
   Object.assign(o,{x:trap.x,y:trap.y,z:trap.z});g._updateItems(.01);
   assert.equal(p.score,1);assert.ok(o.stunTime||o.dust);break;
  }
  case 'carton':case 'shield':
   for(let i=0;i<(item.id==='carton'?2:1);i++){assert.equal(g._hit(p,'rock'),false);p._invulnerable=0;}
   assert.ok(g._hit(p,'rock'));break;
  case 'vacuum':{
   const shot=g.projectiles[0],yaw=shot.yaw;p.remoteSteer=1;g._updateItems(.02);assert.notEqual(shot.yaw,yaw);
   o.x=shot.x;o.z=shot.z;assert.ok(g.useItem());assert.ok(o.stunTime);break;
  }
  case 'rage':assert.ok(o.stunTime);break;
  default:assert.equal(g.projectiles.length,1);for(let j=0;j<50;j++)g._updateItems(.01);assert.ok(o.stunTime,item.id);
 }
}
const start=new KartGame().start({second:'ted'});
for(let i=0;i<30;i++)start.update(.1,{throttle:i>=23?1:0,second:{throttle:1}});
assert.equal(start.player.boostKind,'start');assert.equal(start.second.boostTime,0);
const draft=race(),p=draft.player,o=draft.racers[0];place(draft,p,10,0);place(draft,o,20,0);
for(let i=0;i<110;i++)draft._traffic(1/120);assert.equal(p.boostKind,'draft');
const solo=race({mode:'trial',trackId:'minze'});assert.equal(solo.racers.length,1);assert.equal(solo.boxes.length,0);assert.ok(solo.gravity<KART_RULES.gravity);
for(let i=0;i<50;i++)solo.update(.1,{throttle:1});
const ghost=race({mode:'trial',trackId:'minze',ghost:solo.run});
assert.ok(Number.isFinite(ghost.ghostAt(1.52).yaw));assert.equal(ghost.ghostAt(10),null);
assert.equal(race({mode:'trial',ghost:[1,2,3,NaN]}).ghost,null);
for(const arena of KART_ARENAS){
 const g=race({trackId:arena.id,mode:'battle'});while(g.phase==='racing')g.update(.1,{});
 assert.ok(g.result.finished&&g.result.time===90);
 assert.ok(g.result.rankings[0].score>0);
 for(const r of g.racers)assert.ok(Math.hypot(r.x,r.z)<=arena.radius);
 console.log(arena.name,g.result.rankings.map(r=>r.score));
}
const summary=kartChecks();
console.log(summary.passed+' built-in checks passed',summary.times);

if(process.argv.includes('--classes')){
 for(const cc of [50,150]){
  for(const t of KART_TRACKS){
   const g=race({trackId:t.id,cc,character:'lara',seed:7117,mirror:cc===150}),cpus=g.racers.filter(r=>!r.isPlayer);
   while(g.phase!=='finished'&&cpus.some(r=>!r.finished))g.update(.1,{});
   assert.ok(cpus.every(r=>r.finished&&r._nextGate===37),cc+' ccm '+t.id);
   assert.ok(cpus.some(r=>r.stats.cuts>0),cc+' ccm '+t.id+' shortcut');
  }
  console.log(cc+' ccm, all circuits completed');
 }
}

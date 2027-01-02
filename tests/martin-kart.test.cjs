// node tests/martin-kart.test.cjs — no browser, network or package dependencies.
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../martin-kart.html'),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
for(const source of [scripts[2],scripts[3],scripts[5]])Function(source)();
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
 // Start both karts level with the switch. A full race need not have both on the
 // same short section at the same instant, especially with different chassis.
 const gate=race({trackId:'mine',character:'diana',second:'martin',mirror:true});
 place(gate,gate.player,c.centre,c.lane(c.centre));place(gate,gate.second,c.centre,0);
 gate.update(1/60,{throttle:1,second:{throttle:1}});
 assert(gate.player._lower&&!gate.second._lower&&gate.second.y-gate.player.y>4.8,'two simultaneous levels');
 const routes=[new Set(),new Set()];
 while(g.phase==='racing'&&(!g.player.finished||!g.second.finished)){
  g.update(1/30,{...g.getAIInput(),second:g.getAIInput(g.second)});
  for(const [i,k] of [g.player,g.second].entries())if(Math.abs(k.s-c.centre)<3)routes[i].add(!!k._lower);
 }
 assert(routes.every(paths=>paths.size)&&new Set([...routes[0],...routes[1]]).size===2,'different routes in split-screen');
 for(const r of [g.player,g.second]){
  assert(r.finished&&r._nextGate===37&&r._completedLaps===3&&r.lapTimes.length===3);
  assert(r.stats.cuts<=3);
 }
}
console.log('7 route types, 15 missed entrances, recoveries, lap validation and a mirrored split race passed');
// Start on separate lanes relative to the real finish plane, independently of the road projection.
const tick=1/120,gas={throttle:1,second:{throttle:1}};
const line=(t,r)=>(r.x-t.start.x)*Math.sin(t.start.yaw)+(r.z-t.start.z)*Math.cos(t.start.yaw);
function approachLine(g,r,d,offset=0,lap=3){
 const t=g.track,p=t.start,X=Math.sin(p.yaw),Z=Math.cos(p.yaw);
 const x=p.x+Z*offset-X*d,z=p.z-X*offset-Z*d,q=t.project(x,z,0);
 const progress=(lap-(q.s>t.length/2?1:0))*t.length+q.s;
 Object.assign(r,{x,y:q.y,z,s:q.s,_prevS:q.s,yaw:p.yaw,_moveYaw:p.yaw,speed:30,offset:q.offset,
  _projectIndex:q.index,progress,_geometricProgress:progress,_legalProgress:progress,
  _nextGate:lap*t.checkpointCount,_completedLaps:lap-1,lap});
 g._syncSurface(r);
}
function duel(a,b,trackId='burgerhof'){
 const g=race({trackId,character:'martin',second:'ted'});
 g.time=100;
 for(const [i,r] of [g.player,g.second].entries()){
  approachLine(g,r,i?b:a,3*i);
  r.lapTimes=[33,33];r._lapStarted=66;
 }
 return g;
}
const near=(actual,expected,label)=>assert(Math.abs(actual-expected)<1e-9,label+' '+actual+' vs '+expected);
function observeFinish(g){
 const events=[];
 g.onEvent=e=>{if(e.type==='finish')events.push([e.racerId,e.position,e.time]);if(e.type==='end')events.push('end');};
 return events;
}
function checkOrder(g,events,ids,places=ids.map((_,i)=>i+1)){
 const order=ids.map((id,i)=>[id,places[i],g.racers.find(r=>r.id===id).finishTime]);
 assert.deepEqual(g._finishOrder,ids);
 assert.deepEqual(g.result.rankings.filter(r=>r.finished).map(r=>[r.id,r.position,r.time]),order);
 assert.deepEqual(events,[...order,'end']);
 assert.equal(g.result.position,g.player.position);assert.equal(g.result.time,g.player.finishTime);
}
for(const first of ['martin','ted'])for(const reverse of [false,true]){
 for(const t of KART_TRACKS){
  const martin=first==='martin',g=duel(martin?2.37:2.49,martin?2.49:2.37,t.id),events=observeFinish(g);
  if(reverse)g.racers.reverse();
  const pair=martin?[g.player,g.second]:[g.second,g.player];
  for(let j=0;j<9;j++)g.update(tick,gas);
  const start=g.time,before=pair.map(r=>line(t,r)),geo=pair.map(r=>r._geometricProgress);
  assert(!events.length);
  g.update(tick,gas);
  const plane=pair.map((r,i)=>-before[i]/(line(t,r)-before[i]));
  const gate=pair.map((r,i)=>(3*t.length-geo[i])/(r._geometricProgress-geo[i]));
  for(const [a,b] of [plane,gate])assert(0<a&&a<b&&b<1,t.id+' unambiguous crossing');
  checkOrder(g,events,pair.map(r=>r.id));
  for(const [i,r] of pair.entries()){
   near(r.finishTime,start+plane[i]*tick,t.id+' centre');
   near(r.lapTimes.reduce((a,b)=>a+b),r.finishTime,t.id+' laps');
  }
  near(g.photoFinish.gap,pair[1].finishTime-pair[0].finishTime,t.id+' gap');
  near(g.finishFrame.time,pair[0].finishTime,t.id+' freeze');
  const [winner,other]=pair.map(r=>g.finishFrame.racers.find(o=>o.id===r.id));
  near(line(t,winner),0,t.id+' finish plane');
  assert(winner.finished&&!other.finished&&line(t,other)<0,t.id);
  const replay=g.replayAt(1);
  near(replay.time,g.finishFrame.time,t.id+' replay time');
  assert.deepEqual(replay.racers.filter(r=>r.finished).map(r=>r.id),[first]);
  near(line(t,replay.racers.find(r=>r.id===first)),0,t.id+' replay centre');
 }
 console.log(first,reverse?'reversed':'normal',KART_TRACKS.length+'/16 photo finishes passed');
}
for(const reverse of [false,true]){
 // Coasting at equal speed gives an exact tie. Under power the same gap can be below 1 ms.
 const g=duel(.075,.075),events=observeFinish(g);
 if(reverse)g.racers.reverse();
 g.update(tick,{});
 assert.equal(g.player.finishTime,g.second.finishTime);assert.equal(g.photoFinish.gap,0);
 checkOrder(g,events,['martin','ted'],[1,1]);
 const h=duel(.22,.22),log=observeFinish(h);
 approachLine(h,h.racers.find(r=>r.id==='diana'),.05,-3);
 if(reverse)h.racers.reverse();
 h.update(tick,gas);h.update(tick,gas);
 checkOrder(h,log,['diana','ted','martin']);
 assert(h.player.finishTime>h.second.finishTime&&h.player.finishTime-h.second.finishTime<.001);
}
{
 // Projection on the outside lane can reach s=0 a step before the actual line.
 const g=duel(.25,.255),events=observeFinish(g);
 g.update(tick,gas);
 const d=line(g.track,g.second),start=g.time;
 assert(g.player.finished&&d<0&&!g.second.finished);
 g.update(tick,gas);
 checkOrder(g,events,['martin','ted']);
 near(g.second.finishTime,start-tick*d/(line(g.track,g.second)-d),'outside lane');
}
{
 const g=duel(.12,.2),t=g.track,cpu=g.racers[1];
 Object.assign(cpu,{yaw:Math.PI-.001,_moveYaw:-Math.PI+.001});
 Object.assign(g.player,{driftSlip:.17,yaw:t.start.yaw+.17,visualLean:.03,steer:.25,frontLoad:.4});
 g._hop(g.second);g._hit(g.racers[2],'burger');
 const before=g.racers.map(r=>({...r}));
 g.update(tick,gas);
 const frame=g.finishFrame,k=(g.player.finishTime-100)/tick;
 assert.equal(frame.racers.length,g.racers.length);
 for(const [i,a] of before.entries()){
  const b=g.racers[i],q=frame.racers.find(r=>r.id===a.id);
  for(const key of ['x','y','z','airY','steer','wheelSpin','driftSlip','visualLean','frontLoad','longAccel','lateralAccel'])
   near(q[key],a[key]+(b[key]-a[key])*k,a.id+' '+key);
  const delta=b.yaw-a.yaw;
  near(Math.sin(q.yaw),Math.sin(a.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*k),a.id+' yaw');
 }
 const frozen=JSON.stringify(frame);
 g.player.x++;g.racers[2].hitTurn.end++;g.player.lapTimes.push(99);g.traffic[0].x++;
 assert.equal(JSON.stringify(frame),frozen,'detached photo');
}
{
 const g=race({mode:'trial'}),r=g.player;
 let previous=0;
 for(let lap=1;lap<=3;lap++){
  g.time=33*lap;approachLine(g,r,.22-.05*lap,3,lap);
  const d=line(g.track,r),start=g.time;
  g.update(tick,gas);
  const time=start-tick*d/(line(g.track,r)-d);
  near(r.lapTimes[lap-1],time-previous,'lap '+lap);previous=time;
 }
 near(g.result.bestLap,Math.min(...r.lapTimes),'best lap');
 near(g.result.lapTimes.reduce((a,b)=>a+b),g.result.time,'trial total');
}
for(const cause of ['backwards','missed gate','rescue']){
 const g=duel(.075,.12),r=g.player;
 if(cause==='backwards'){approachLine(g,r,-.035);r.speed=-9;}
 if(cause==='missed gate')r._nextGate--;
 if(cause==='rescue')g.rescue();
 g.update(tick,gas);
 assert(!r.finished&&r.lapTimes.length===2&&g.phase==='racing',cause);
 if(cause==='backwards')assert(line(g.track,r)<0);
 else assert(r.rescueTime>0&&r.stats.rescues===1);
}
{
 const g=duel(.075,.06),r=g.player;
 assert(g._hit(r,'burger'));
 g.update(tick,gas);
 assert(r.finished&&r.stunTime>0&&r.stats.hits===1&&r.position===2);
}
{
 const g=duel(.075,.6),r=g.player;
 // An overlapping kart and a live trap must not affect a kart that just crossed.
 approachLine(g,g.second,.6,.35);
 g.hazards.push({type:'burger',x:r.x,y:r.y,z:r.z,radius:1,ttl:3,age:0,owner:g.second.id});
 g.update(tick,gas);
 assert(r.finished&&!r.stats.hits&&g.hazards.length===1&&line(g.track,r)<.2);
}
{
 // Initially clear of one another. The rear kart catches up and pushes the leader over the line.
 const g=duel(.26,2.99),events=observeFinish(g);
 approachLine(g,g.second,2.99);g.second.speed=44;
 g.update(tick,gas);
 assert.equal(g.player.stats.collisions,1);
 near(line(g.track,g.player),0,'contact stops at the line');
 assert(g.player.finished&&!g.second.finished&&g.player.finishTime<=g.time);
 for(let i=0;i<30&&g.phase==='racing';i++)g.update(tick,gas);
 checkOrder(g,events,['martin','ted']);
 assert(!g.player.stats.rescues);
}
{
 const g=duel(.075,.21),events=observeFinish(g);
 g.time=g.maxTime-.004;g.update(tick,gas);
 assert(g.player.finishTime<g.maxTime&&!g.second.finished&&g.second.finishTime===null);
 checkOrder(g,events,['martin']);
}
for(const d of [1.4,1.68,80]){
 const g=duel(.075,d),events=observeFinish(g);
 g.update(tick,gas);
 const first=g.player.finishTime;
 assert(g.phase==='racing'&&g.player.finished&&!g.second.finished&&!g.result);
 for(let i=0;i<360&&g.phase==='racing';i++)g.update(tick,gas);
 assert.equal(g.player.finishTime,first);
 if(d===80)assert(g.second.finishTime-first>2);
 assert.equal(!!g.photoFinish,d===1.4);
 if(g.photoFinish)near(g.finishFrame.time,first,'previous step');
 checkOrder(g,events,['martin','ted']);
}
// A solo leader who passes in an earlier tick can still have a photo finish with a CPU.
for(const d of [.8,2]){
 const g=race(),ted=g.racers.find(r=>r.id==='ted'),events=observeFinish(g);
 g.time=100;approachLine(g,g.player,.1);approachLine(g,ted,d,3);
 for(let i=0;i<12;i++)g.update(tick,gas);
 assert.equal(!!g.photoFinish,d===.8);
 assert(g.time<=g.player.finishTime+.05&&g.result.time===g.player.finishTime);
 checkOrder(g,events,d===.8?['martin','ted']:['martin']);
}
{
 const g=duel(.075,.12),sounds=[];
 const audio=Object.assign(new KartAudio(),{_game:g,_playerId:g.player.id,playing:true,unlocked:true,
  context:{state:'running',currentTime:100},_notes:()=>sounds.push('signal'),_finish:()=>sounds.push('end'),
  _stopMusic:()=>{},_stopVoices:()=>{}});
 g.onEvent=e=>audio.event(e);
 g.update(tick,gas);g._endRace();g.replayAt(1);
 assert.deepEqual(sounds,['signal','end']);
}
function finishAt(hz){
 const g=duel(7.9,8.05),events=observeFinish(g);
 // All four frame rates reach the same input transition at 20 simulation steps.
 for(let i=0;i<hz;i++)g.update(1/hz,i<hz/6?{}:gas);
 assert(g.result&&g.photoFinish);
 return [g.result,events,g.finishFrame];
}
const reference=finishAt(120);
for(const hz of [30,60,144])assert.deepEqual(finishAt(hz),reference,hz+' Hz finish');
console.log('Ties, three karts, finish poses, lap timing, late arrivals, time limit and 30/60/120/144 Hz passed');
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
// Enter each jump too slowly. Only steer and accelerate after the initial placement.
for(const [id,steer,len,entryStep,entrySpeed,launchStep,launchSpeed] of [
 ['chefetage',.2,78,98,19.34,102,20.05],['katzenbaum',.12,102,101,18.48,110,20.02],['minze',1,45,75,19.48,78,20.01]
]){
 for(const accelerate of [false,true]){
  const g=race({mode:'trial',trackId:id}),r=g.player,c=g.track.shortcut,pad=g.track.boostPads.find(p=>p.jump);
  const start=c.centre-32;
  place(g,r,start,c.lane(start),22);
  let entry,ready,hop;
  for(let j=1;j<=550&&!r.rescueTime&&r.s<c.centre+27;j++){
   g.update(1/120,{steer:j<=len?steer:0,throttle:accelerate&&r.s>=c.centre-14.5?1:0});
   if(r._cut===1&&Math.abs(r.s-pad.s)<pad.length/2&&Math.abs(r.offset-pad.offset)<pad.width/2){
    entry??=[j,+r.speed.toFixed(2)];
    if(r.speed>=pad.minSpeed)ready??=[j,+r.speed.toFixed(2)];
    else assert(!r._padCooldown[pad.id],id+' premature cooldown');
   }
   if(r.airborne)hop??=j;
  }
  assert(entry&&entry[1]<pad.minSpeed);
  if(accelerate){
   assert.deepEqual([entry,ready,hop],[[entryStep,entrySpeed],[launchStep,launchSpeed],launchStep],id);
   assert(r.s>=c.centre+27&&r.stats.cuts===1&&!r.stats.rescues,id+' late acceleration');
   console.log(id,'entry',entry,'launch',ready,'cuts',r.stats.cuts,'rescues',r.stats.rescues);
  }else assert(!ready&&!hop&&!r.stats.cuts&&r.stats.rescues===1,id+' no free launch');
 }
}
{
 const g=race({mode:'trial',trackId:'airlines'}),r=g.player,c=g.track.shortcut,pad=g.track.boostPads.find(p=>p.cut);
 r.speed=25;
 for(let d=-34;d<=2;d++)g._driveCut(r,c.sample(c.centre+d-1).s,c.sample(c.centre+d));
 assert.equal(r._cut,2);
 place(g,r,pad.s,pad.offset,24);g._pickups(0);
 assert(!r.boostTime&&!r._padCooldown[pad.id]);
 r.speed=25;g._pickups(0);assert.equal(r.boostKind,'pad');
}
{
 const g=race({mode:'trial',trackId:'chefetage'}),r=g.player,c=g.track.shortcut,pad=g.track.boostPads.find(p=>p.jump);
 for(let d=-34;d<=-16;d++)g._driveCut(r,c.sample(c.centre+d-1).s,c.sample(c.centre+d));
 place(g,r,pad.s,pad.offset+pad.width/2,25);g._pickups(0);
 assert(!r.airborne&&!r._padCooldown[pad.id],'outside jump lane');
 place(g,r,pad.s,pad.offset,25);g._hop(r);g._pickups(0);
 assert(!r._rampAir&&!r._padCooldown[pad.id],'already airborne');
 g._driveCut(r,c.centre-14,c.sample(c.centre+1)); // Impossible advance across the middle.
 assert.equal(r._cut,0);
 g._driveCut(r,c.centre+24,c.sample(c.centre+26));assert.equal(r.stats.cuts,0);
}
{
 // Even on the low-gravity course a short drift hop cannot replace a valid launch.
 const g=race({mode:'trial',trackId:'minze'}),r=g.player,c=g.track.shortcut;
 place(g,r,c.centre-32,c.lane(c.centre-32),22);
 let hop=false;
 for(let j=1;j<=550&&!r.rescueTime&&r.s<c.centre+27;j++){
  g.update(1/120,{steer:j<=45?1:0,drift:!hop&&r.s>=c.centre-10});
  if(!hop&&r.airborne){hop=true;assert(r.speed<20&&!r._rampAir);}
 }
 assert(hop&&!r.stats.cuts&&r.stats.rescues===1);
}
const boostState=r=>[r.boostKind,r.boostTier,r.boostStrength,r.boostTime];
{
 const g=race({mode:'trial',trackId:'burgerhof'}),r=g.player,p=g.track.boostPads[0],events=[];
 g.onEvent=e=>events.push(e);
 place(g,r,p.s,p.offset,32);r.brake=1;g._pickups(0);
 assert(!r._padCooldown[p.id]&&!r.boostTime,'braking does not consume the pad');
 r.brake=0;Object.assign(r,{driftDir:1,driftTier:3,_driftDistance:30,driftState:'drifting'});
 g._releaseDrift(r);
 assert.deepEqual(boostState(r),['drift',3,1,2.08]);
 g._pickups(0);
 assert.deepEqual(boostState(r),['drift',3,1,2.08]);
 const padEvent=events.find(e=>e.type==='boost'&&e.kind==='pad');
 assert.equal(padEvent.leading,false);
 assert.equal(events.filter(e=>e.type==='pad'&&e.padId===p.id).length,1);
 const speed=r.speed;
 for(let j=1;j<240;j++){g.time=j/120;g._pickups(1/120);}
 assert.equal(r.speed,speed);
 const pads=()=>events.filter(e=>e.type==='boost'&&e.kind==='pad').length;
 assert.equal(pads(),1);g.time=2;g._pickups(0);assert.equal(pads(),2);
}
{
 const g=race({mode:'trial'}),r=g.player,events=[];
 g.onEvent=e=>events.push(e.type);
 assert.equal(g._boost(r,1.6,'pad'),true);
 assert.equal(g._boost(r,.4,'drift',3),true);
 for(let j=0;j<47;j++)g.update(1/120,{});
 assert.equal(r.boostStrength,1);
 const speed=r.speed;
 g.update(1/60,{});
 assert(r.speed<=speed&&Math.abs(r.boostTime-1.2)<.01&&r.boostKind==='pad'&&r.boostStrength===.6);
 assert.equal(events.filter(type=>type==='boost').length,2,'no new impulse on fallback');
 assert.deepEqual(boostState(g.replayAt(1).player),['pad',0,.6,g.history.at(-1).racers[0].boostTime]);
 for(let j=0;j<145;j++)g.update(1/120,{});
 assert.deepEqual(boostState(r),['',0,0,0]);
}
{
 const g=race({second:'ted',mirror:true});
 for(const [i,r] of g.racers.entries()){
  const pair=[['special',0],['drift',3]];
  for(const [kind,tier] of i%2?pair:pair.reverse())g._boost(r,.6,kind,tier);
  assert.deepEqual(boostState(r),['drift',3,1,.6],'same tie-break for CPU and both players');
 }
 g.update(1/120,{brake:1,second:{throttle:1}});
 assert(!g.player.boostTime&&g.second.boostTime>0);
}
for(const cause of ['brake','hit','spin','rescue','red']){
 const g=race({mode:'trial',trackId:'feierabend'}),r=g.player,c=g.track.shortcut;
 g._boost(r,1.6,'pad');g._boost(r,.4,'drift',3);
 if(cause==='brake')g.update(1/120,{brake:1});
 if(cause==='hit')assert(g._hit(r,'burger'));
 if(cause==='spin')g._impact(r,'rail',25);
 if(cause==='rescue')g.rescue();
 if(cause==='red'){
  g.time=.3;
  for(let d=-34;d<=1;d++)g._driveCut(r,c.sample(c.centre+d-1).s,c.sample(c.centre+d));
 }
 assert.deepEqual(boostState(r),['',0,0,0],cause);
 for(let i=0;i<10;i++)g.update(.1,{});
 assert.deepEqual(boostState(r),['',0,0,0],cause+' cannot revive a weaker boost');
}
// Midpoints come from the recorded physics, never from hand-built replay poses.
const turn=2*Math.PI,midpoint=g=>g.replayAt(1-.5/(g.history.length-1)).player;
function fly(hz,action='clean'){
 const late=action==='late',g=race({mode:'trial',trackId:late?'airlines':'burgerhof'}),r=g.player,events=[];
 place(g,r,g.track.ramps[0].s-2,0,38);
 // Observe the audio dispatcher without opening an audio device.
 const cues=[],audio=Object.assign(new KartAudio(),{_playerId:r.id,playing:true,unlocked:true,
  context:{state:'running'},_land:()=>cues.push('contact'),_boost:()=>cues.push('generic'),
  _noise:()=>{},_notes:notes=>cues.push(notes)});
 g.onEvent=e=>{
  if(['land','trick','trickBoost','boost'].includes(e.type))events.push(e.type);
  if(e.type==='land'||e.type==='trickBoost'||e.type==='boost'&&e.kind==='trick'){
   audio.context.currentTime=g.time;audio.event(e);
  }
  // Isolate a rejected bonus while a different source is still running.
  if(action==='reject'&&e.type==='land'){assert.equal(r.boostKind,'pad');r.brake=1;}
 };
 for(let j=0;j<hz*(late?.9:1.2);j++){
  if(j===Math.round(hz*(late?.7:.2))){
   g.trick();assert(r.trickReady);
   g._boost(r,1.6,'pad');g._boost(r,.4,'drift',3);
   const before=[g.time,r.airY,r.trickRotation,...boostState(r)];
   g.pause();g.update(.1,{brake:1});g.pause(false);
   assert.deepEqual([g.time,r.airY,r.trickRotation,...boostState(r)],before);
  }
  g.update(1/hz,action==='brake'&&j>=hz*.8?{brake:1}:{throttle:1});
 }
 assert.deepEqual(cues,action==='brake'||action==='reject'?['contact']:['contact',[74,81,86]]);
 const count=type=>events.filter(e=>e===type).length;
 assert.deepEqual([count('trick'),count('land'),count('trickBoost')],[1,1,Number(action!=='brake'&&action!=='reject')]);
 const a=g.history.at(-2).racers[0],b=g.history.at(-1).racers[0];
 assert(a.airborne&&!b.airborne&&a.trickRotation>0&&b.trickRotation===0);
 if(late)assert.equal(b.boostKind,'drift','successful trick under a stronger flame');
 // The body reaches the interpolated road at contact, even between two samples.
 const t0=g.history.at(-2).time,t1=g.history.at(-1).time;
 const u=(b.landedAt-t0)/(t1-t0);
 const contact=g.replayAt(1-(1-u)/(g.history.length-1)).player;
 const road=(a.y-a.airY)*(1-u)+b.y*u;
 assert(u>0&&u<=1&&Math.abs(contact.y-road)<1e-8&&contact.airY<1e-8,action+' wheels on contact');
 const original=JSON.stringify([g.history,r.stats,events,g.run]);
 const mid=midpoint(g);
 assert.equal(mid.trickRotation,midpoint(g).trickRotation);
 assert.equal(JSON.stringify([g.history,r.stats,events,g.run]),original);
 if(late){
  const before=g.replayAt(1-.8/(g.history.length-1)).player,after=g.replayAt(1-.2/(g.history.length-1)).player;
  assert(before.airborne&&before.trickRotation>a.trickRotation&&before.trickRotation<=turn);
  assert(!after.airborne&&after.trickRotation===0);
 }else assert(Math.abs(Math.cos(mid.trickRotation)-1)<1e-8);
 if(action==='clean')assert.equal(g.replayAt(1).player.boostStrength,.62);
 return [g.run,r.x,r.y,r.z,r.speed,r.wheelSpin,...boostState(r),events];
}
const trace=fly(30);
assert.deepEqual(fly(60),trace);assert.deepEqual(fly(120),trace);
fly(120,'brake');fly(120,'reject');fly(120,'late');
{
 const g=race({mode:'trial'}),r=g.player;
 r.yaw=3;g._record();r.yaw=-3;r.wheelSpin=9;g.time=.1;g._record();
 assert.equal(midpoint(g).wheelSpin,4.5);
 assert(Math.abs(Math.cos(midpoint(g).yaw)+1)<1e-8);
}
for(const action of ['hit','rescue','spinRescue','spinEnd']){
 const g=race({mode:'trial'}),r=g.player,spin=action.startsWith('spin'),key=spin?'hitSpin':'trickRotation';
 if(spin)g._hit(r,'burger');
 else place(g,r,g.track.ramps[0].s-2,0,38);
 for(let j=0;j<(action==='spinEnd'?96:60);j++){
  if(!spin&&j===24)g.trick();
  if(j===57&&action!=='spinEnd')action==='hit'?g._hit(r,'burger'):g.rescue();
  g.update(1/120,{throttle:1});
 }
 const previous=g.history.at(-2).racers[0][key],mid=midpoint(g)[key];
 assert(previous>0&&mid>=previous&&mid<=turn&&g.replayAt(1).player[key]===0,action);
 if(action!=='spinEnd')assert(mid-previous<.6,action+' no forced extra rotation');
}
assert.equal(KART_RULES.handlingVersion,6);
console.log('Pad thresholds, concurrent boosts, trick landings, spin replay and 30/60/120 Hz passed');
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
{
 const g=race({trackId:KART_ARENAS[0].id,mode:'battle'});
 for(const r of g.racers){r.score=1;r.stats.hits=1;}
 assert.ok(g._rank().every(r=>r.position===1));
 const b=race({trackId:KART_ARENAS[0].id,mode:'battle',balloons:true});
 for(const r of b.racers.filter(r=>r!==b.player)){
  for(let i=0;i<3;i++){r._invulnerable=0;b._hit(r,'burger',b.player.id);}
  assert.equal(r.balloons,0);assert.ok(r.finished);
 }
 b.update(.1,{});
 assert.equal(b.result.position,1);assert.ok(b.result.time<90);
}
assert.deepEqual(KART_ARENAS.map(t=>t.id),['napf','orbit','hafen']);
function onQuay(p,pad=KART_RULES.kartRadius){
 const {dock,islands}=KART_TRACK_BY_ID.hafen;
 assert.ok(Math.abs(p.x)+pad<=dock.x+1e-7&&Math.abs(p.z)+pad<=dock.z+1e-7,'outside quay');
 for(const q of islands){
  const d=Math.hypot(Math.max(0,Math.abs(p.x-q.x)-q.hx),Math.max(0,Math.abs(p.z-q.z)-q.hz));
  assert.ok(d>=pad-1e-7,'inside container');
 }
}
{
 const g=race({trackId:'hafen',mode:'battle',second:'ted',balloons:true}),t=g.track,p=g.player;
 assert.ok(g.balloons&&g.second&&t.dock.x>2*t.dock.z);
 assert.equal(t.islands.length,4);
 assert.equal(new Set(g.boxes.map(b=>b.id)).size,11);
 for(const b of g.boxes)onQuay(b,b.radius);
 for(const r of g.racers){
  onQuay(r);
  assert.equal(r.balloons,3);
  assert.ok(g.boxes.some(b=>Math.abs(b.x-r.x-Math.sin(r.yaw)*17)<1e-6&&b.z===r.z));
 }
 for(const z of [-29,0,29])assert.ok(t.clear({x:-80,z},{x:80,z},KART_RULES.kartRadius));
 assert.ok(t.clear({x:0,z:-35},{x:0,z:35},KART_RULES.kartRadius));
 assert.equal(t.clear({x:30,z:-35},{x:30,z:35}),false);
 assert.ok(t.clear({x:30,z:29},t.waypoint({x:30,z:29},{x:30,z:0}),1));
 for(const sx of [-1,1])for(const sz of [-1,1]){
  Object.assign(p,{x:sx*90,z:sz*40,_moveYaw:Math.atan2(sx,sz),speed:15});
  g._arenaContact(p);onQuay(p);
  assert.ok(sx*Math.sin(p.yaw)+sz*Math.cos(p.yaw)<0);
  for(const [a,b] of [[30,18.4],[45.4,14],[14.6,9.6],[30,14]]){
   Object.assign(p,{x:sx*a,z:sz*b});g._arenaContact(p);onQuay(p);
  }
 }
 // A wall blocks both a moving shot and a muzzle touching the side. The open lane allows a hit.
 Object.assign(p,{x:30,z:2,yaw:0});
 g._projectile(p,'hairball');g._updateItems(.1);
 assert.equal(g.projectiles.length,0);
 p.z=8;g._projectile(p,'hairball');assert.equal(g.projectiles.length,0);
 Object.assign(p,{x:0,z:30});g._projectile(p,'hairball');g._updateItems(.1);g._updateItems(.1);
 assert.equal(g.projectiles.length,0);
 Object.assign(p,{x:0,z:-4});Object.assign(g.second,{x:0,z:5});
 g._projectile(p,'hairball');g._updateItems(.1);
 assert.equal(g.second.balloons,2);assert.equal(p.score,1);
 Object.assign(p,{x:30,z:20,item:'burger'});g._useItem(p);
 Object.assign(p,{x:0,z:-38,item:'cloud'});g._useItem(p);
 assert.equal(g.hazards.length,2);
 for(const h of g.hazards)onQuay(h,h.radius);
}
for(const balloons of [false,true]){
 const g=race({trackId:'hafen',mode:'battle',balloons,seed:812}),lanes=new Set();
 while(g.phase==='racing'){
  g.update(.1,g.getAIInput(g.player));
  for(const r of g.racers){
   onQuay(r);
   if(!r.isPlayer&&Math.abs(r.x)<12)lanes.add(r.z>10?1:r.z<-10?-1:0);
  }
 }
 assert.ok(g.result.finished&&g.result.time<=90&&g.racers.some(r=>r.score>0));
 if(!balloons)assert.equal(lanes.size,3);
}
for(const arena of KART_ARENAS){
 const g=race({trackId:arena.id,mode:'battle'});while(g.phase==='racing')g.update(.1,{});
 assert.ok(g.result.finished&&g.result.time===90);
 assert.ok(g.result.rankings[0].score>0);
 for(const r of g.racers)if(arena.dock)onQuay(r);else assert.ok(Math.hypot(r.x,r.z)<=arena.radius);
 console.log(arena.name,g.result.rankings.map(r=>r.score));
}
// The line, traffic, feedback and CPU drive on the same physical map.
for(const t of KART_TRACKS){
 const g=race({trackId:t.id,mode:'trial'}),r=g.player;
 assert.equal(t.sectors.length,3);
 const actor=t.obstacles.find(h=>h.encounter);
 assert(actor&&t.encounter.actor===actor.type,t.id);
 assert.equal(new Set([1,2,3].map(lap=>t.sectorAt(actor.s,lap,0).name)).size,3,t.id);
 for(const lap of [1,2,3]){
  g.sectorLap=lap;
  for(const z of t.sectors){
   assert(t.sectorAt(z.start-38,lap,0,42).distance>0,t.id+' warning');
   for(let j=1;j<16;j++){
    const s=z.start+(z.end-z.start)*j/16,line=t.sectorAt(s,lap,j*.61);
    assert(line.half>=2.65&&Math.abs(line.lane)+line.half<t.widthAt(s)*.5,t.id+' width');
    assert(Number.isFinite(line.grip+line.push+line.drive+line.drag)&&line.drive>0,t.id);
   }
   const s=(z.start+z.end)/2,line=t.sectorAt(s,lap,g.time);
   place(g,r,s,line.lane);assert(r.lineDrive>0&&r.lineError===0,t.id+' line');
   place(g,r,s,line.lane+(line.lane>0?-1:1)*(line.half+2));
   assert(!r.lineDrive&&r.lineError>.9,t.id+' missed line');
  }
  for(let j=0;j<=60;j++){
   const time=j/10,h=kartObstacle(t,actor,time,lap),line=t.sectorAt(h.s,lap,time);
   if(h.active)assert(Math.abs(h.offset-line.lane)-line.half>h.radius+1.05,t.id+' free lane');
  }
 }
}
{
 const g=race({trackId:'burgerhof',second:'ted'}),z=g.track.encounter;
 place(g,g.second,z.start+12,0,24);g.player.lap=2;
 g._step(1/120,{throttle:1,second:{throttle:1}});
 assert.equal(g.sectorLap,1,'no switch while occupied');
 place(g,g.second,z.end+8,0,24);g._step(1/120,{throttle:1,second:{throttle:1}});
 assert.equal(g.sectorLap,2,'switch after leaving');
 g._nextSample=0;g.history=[];g._record();g.sectorLap=3;
 assert.equal(g.replayAt(0).sectorLap,2);
}
{
 const log=[],g=new KartGame({onEvent:e=>log.push(e)}).start({trackId:'burgerhof'});
 g.phase='racing';g.time=10;
 const r=g.player,o=g.racers[0];g.racers=[r,o];
 place(g,r,55,0,36);place(g,o,56,4,29);g._traffic(1/120);
 place(g,r,57,0,36);g._traffic(1/120);g._traffic(1/120);
 assert.equal(log.filter(e=>e.type==='overtake'&&e.racerId===r.id).length,1);
 place(g,o,36,0,30);place(g,r,56,0,30);o.item='rocket';
 assert(g.useItem(o));g._updateItems(.01);g._updateItems(.01);
 assert.equal(log.filter(e=>e.type==='incoming'&&e.racerId===r.id).length,1);
 assert(r.threatUntil>g.time);r.item='shield';assert(g.useItem());
 assert(!g._hit(r,'rocket',o.id)&&!r.threatUntil);
}
console.log('48 driving sectors, lap changes, replay, overtaking and warnings passed');
// Practice uses the real last two checkpoint sectors, including traffic and slipstream.
for(const t of KART_TRACKS){
 const allowed=['burgerhof','zuerichsee'].includes(t.id),g=duel(.075,.12,t.id);
 g.update(tick,gas);
 assert.equal(g.canSprint,allowed,t.id+' sprint availability');
 if(!allowed){
  g.start({trackId:t.id,second:'ted',sprint:1});
  assert(!g.sprint&&g.racers.length===4);
  continue;
 }
 for(const cc of [50,100,150])for(const mirror of [false,true])for(const sprint of [1,2]){
  const opt={trackId:t.id,character:'martin',second:'ted',cc,mirror,sprint};
  g.start(opt);
  assert.equal(g.racers.length,2);assert.equal(g.sectorLap,3);
  const rear=sprint===1?g.player:g.second,front=rear===g.player?g.second:g.player;
  assert(rear.offset<0&&front.offset>0&&front.progress-rear.progress>2*KART_RULES.kartRadius);
  for(const r of g.racers){
   assert.equal(r._nextGate,3*t.checkpointCount-1);
   assert(r.speed>18&&!r.offroad&&r.lap===3&&!r.lapTimes.length);
  }
  while(g.phase==='countdown')g.update(tick,gas);
  for(let i=0;i<120;i++)g.update(tick,gas);
  assert.equal(rear.stats.drafts,1);
  assert(g.racers.every(r=>!r.stats.collisions&&!r.stats.rescues&&!r.stats.obstacles));
  g.start(opt);
  const gates=g.racers.map(r=>[r._nextGate]);
  for(let i=0;i<600&&g.phase!=='finished';i++){
   g.update(1/30,{...g.getAIInput(g.player),second:g.getAIInput(g.second)});
   g.racers.forEach((r,i)=>{if(r._nextGate!==gates[i].at(-1))gates[i].push(r._nextGate);});
  }
  assert.deepEqual(gates,[[35,36,37],[35,36,37]]);
  assert(g.result&&g.racers.every(r=>r.finished&&!r.stats.rescues&&!r.stats.obstacles));
  assert(!g.ghost&&!g.run.length);
 }
}
console.log('24 flying starts and complete two-sector sprints passed, including lane swaps and mirror');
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

// Optional reproducible handling benchmark. Same steering controller and seed,
// no player items. This is a regression check, not a sample of human drivers.
if(process.argv.includes('--balance')){
 const audit={tricks:0,trickBoosts:0,withoutBoost:0,downgrades:0,landings:0,fullTurns:0,backwards:0};
 const observe=g=>{
  const boost=g._boost;
  let lastFrame,acceptedAt;
  g._boost=function(r,duration,...args){
   const strength=r.boostStrength,time=r.boostTime,result=boost.call(this,r,duration,...args);
   if(time>duration&&r.boostStrength<strength)audit.downgrades++;
   return result;
  };
  g.onEvent=e=>{
   if(e.type==='trick')audit.tricks++;
   if(e.type==='boost'&&e.kind==='trick')acceptedAt=g.time;
   if(e.type==='trickBoost'){
    audit.trickBoosts++;
    if(!g.player.boostTime||acceptedAt!==g.time)audit.withoutBoost++;
    acceptedAt=null;
   }
  };
  return ()=>{
   const h=g.highlight;
   if(g.highlightType!=='trick'||h.length<12||lastFrame===h.at(-1))return;
   lastFrame=h.at(-1);
   const a=h.at(-2).racers[0],b=lastFrame.racers[0];
   if(!a.airborne||b.airborne||!a.trickRotation)return;
   audit.landings++;
   const mid=g.replayAt(1-.5/(h.length-1)).player.trickRotation;
   if(a.trickRotation===turn)audit.fullTurns++;
   if(mid!==0&&mid<a.trickRotation-1e-8)audit.backwards++;
  };
 };
 const drive=(t,mode,skill)=>{
  const g=race({trackId:t.id,character:'martin',cc:100,mode,seed:1731});
  const checkReplay=skill&&observe(g);
  while(g.phase==='racing'){
   const c=g.getAIInput();
   if(skill&&g.player._rampAir&&g.player._airTime>.11)g.trick();
   g.update(1/30,skill?c:{steer:c.steer,throttle:1,brake:0,drift:false});
   if(skill)checkReplay();
  }
  assert(g.result.finished,t.id+' benchmark completion');
  return g.result;
 };
 let wins=0,total=0;
 for(const t of KART_TRACKS){
  const flat=drive(t,'trial',false),skill=drive(t,'trial',true),raceResult=drive(t,'single',false);
  const gain=1-skill.time/flat.time;
  console.log(t.id,flat.time.toFixed(2),skill.time.toFixed(2),(100*gain).toFixed(1)+'%',raceResult.position);
  total+=gain;wins+=Number(raceResult.position===1);
 }
 console.log('Mean time saved',(100*total/KART_TRACKS.length).toFixed(2)+'%','flat wins',wins);
 console.log('Trial audit',audit);
 assert(audit.tricks&&audit.trickBoosts&&audit.landings&&audit.fullTurns);
 assert.deepEqual([audit.withoutBoost,audit.downgrades,audit.backwards],[0,0,0]);
 assert(total/KART_TRACKS.length>.06&&wins<KART_TRACKS.length/2);
}

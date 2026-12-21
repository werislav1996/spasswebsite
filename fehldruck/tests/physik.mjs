import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {push,ai,injure,aimHit} from '../combat.js'
import {clear,dist,eyes,face,point,vec,stand,machineBoxes,move} from '../space.js'
import {spots,machineProgress,SALVO} from '../layout.js'
import {save,load} from '../save.js'
const dt=1/120
function scene(stage=2){
 const s=newGame(),events=[],emit=e=>events.push({...e,when:s.t})
 s.t=20;s.stage=stage;s.vanAt=0
 Object.assign(s.flags,{intro:true,shot:true,debt:true,card:true,call:true,entry:true,swap:stage===5})
 for(const e of s.enemies)e.hp=0
 return {s,events,emit,run(n,onlyAI=false){
  for(let i=0;i<n;i++){
   if(onlyAI){s.t+=dt;ai(s,dt,emit)}
   else step(s,{},dt,emit)
  }
 }}
}
function use(s,emit,key){
 const q=point(spots[key]),p=s.p
 p.yaw=face(p,q);p.pitch=Math.atan2(q.y-eyes(p).y,dist(q,p))
 assert.equal(focus(s)?.key,key)
 step(s,{use:true},dt,emit)
}
{
 const {s}=scene()
 const sight=y=>clear(s,{x:34.22,y,z:19.2},{x:34.22,y,z:21})
 assert(sight(5.68));assert(!sight(5.98));assert(!sight(5.43))
 assert(!stand(s,34.22,5,19.84));assert(stand(s,31,5,19.84))
 assert(!clear(s,{x:18,y:4.1,z:8},{x:18,y:1,z:8}),'Durchschuss durch Treppenstufe')
 assert(!clear(s,{x:18,y:3.52,z:8},{x:18,y:3.52,z:5}),'Handlauf')
 assert(clear(s,{x:18,y:3.25,z:8},{x:18,y:3.25,z:5}))
}
for(const gap of [false,true]){
 const {s,events,emit,run}=scene()
 const e=s.enemies[3],x=gap?31:42
 Object.assign(s.p,{x,y:5,z:18.1,yaw:Math.PI})
 Object.assign(e,{x,y:5,z:19.32,hp:85})
 s.energy=0;push(s,emit);assert.equal(e.hp,52);assert(e.z<19.4)
 run(46,true)
 assert(gap?e.y<4.87&&e.y>0:e.y===5)
 run(114,true)
 if(gap){
  assert.equal(e.y,0);assert.equal(e.fallFrom,5);assert.equal(e.hp,0);assert.equal(s.energy,25)
  assert.equal(events.filter(a=>a.type==='kill'&&a.id==='fall'&&a.fall).length,1)
 }else{assert(e.z<20);assert(e.hp>0);assert.equal(s.energy,0)}
}
for(const [k,x,z,ex,ez,stage] of [['roll',15.6,23.52,20,20.5,2],['conveyor',72.3,52.85,70.4,51.26,4]]){
 const {s,events,emit,run}=scene(stage),e=s.enemies[3],r=k==='roll'
 Object.assign(s.p,{x,z});Object.assign(e,{x:ex,z:ez,hp:85,stun:40})
 s.energy=0;use(s,emit,k)
 assert.equal(e.hp,85);assert(events.some(v=>v.name==='unlatch'))
 assert(!events.some(v=>v.name==='crash'))
 run(r?72:66)
 const b=machineBoxes(s)[k],cx=(b.left+b.right)/2
 const u=machineProgress(s,k)
 assert(Math.abs(u-.5)<dt);assert(Math.abs(cx-(r?14+9*u:77-9*u))<.001)
 const mid=r?20.5:50
 assert(!clear(s,{x:cx,y:1.38,z:mid+2.3},{x:cx,y:1.38,z:mid-2.3}))
 assert(clear(s,{x:r?14:77,y:1.38,z:mid+2.3},{x:r?14:77,y:1.38,z:mid-2.3}))
 run(120)
 const k0=events.find(q=>q.type==='kill'),end=events.filter(q=>q.name==='crash')
 assert.equal(e.hp,0);assert.equal(s.energy,25);assert.equal(k0.id,k);assert.equal(end.length,1)
 assert(k0.when>s[k+'At']+.45&&k0.when<end[0].when)
}
for(const [x,y,z,hit] of [[51,5,38.05,true],[51,0,38.05,false],[71,5,38.05,false]]){
 const {s,events,emit,run}=scene(5),e=s.enemies.at(-1)
 Object.assign(s.p,{x:56,z:41});Object.assign(e,{x,y,z,hp:300,stun:100})
 use(s,emit,'bundle')
 run(12);assert(e.shield);assert.equal(e.hp,300)
 run(63);assert.equal(!e.shield,hit);assert.equal(e.hp,hit?245:300)
 assert.equal(events.filter(q=>q.name==='crash').length,1)
 assert.equal(events.filter(q=>q.key==='shield').length,hit?1:0)
}
for(const item of ['grenade','ashtray','bottle']){
 const s=newGame(),events=[],emit=e=>events.push(e)
 s.t=5;s.flags.shot=true
 Object.assign(s.p,{x:37,z:78,yaw:Math.PI/2,pitch:0})
 if(item==='grenade')s.w.grenades=2
 else{s.held=s.heldKey=item;s.durability=4;s.flags[item]=true}
 step(s,item==='grenade'?{grenade:true}:{pressed:true},dt,emit)
 for(let i=0;i<17;i++)step(s,{},dt,emit)
 assert(!s.projectiles.length)
 save(s)
 const q=load();assert(q)
 for(let i=0;i<62;i++)step(q,{jump:i===4},dt,emit)
 assert.equal(q.projectiles.length,1)
 const delay=q.projectiles[0].born-s.pose.start
 assert(delay>=s.pose.duration*.49&&delay<=s.pose.duration*.49+dt)
 assert.equal(events.filter(e=>e.name==='throw').length,1)
}
{
 const {s,run,events}=scene()
 Object.assign(s.p,{x:50,y:5,z:17.5})
 run(310)
 const shots=events.filter(e=>e.type==='hostile')
 assert.equal(shots.length,3)
 for(const [i,v] of shots.entries()){
  assert.deepEqual(v.end,SALVO[i]);assert(Math.abs(v.when-s.blindAt-v.end.delay)<dt)
 }
}
console.log('Geländer, Treppen, Sturz, bewegte Deckung, Bündelkontakt, Wurf mit Wiederaufnahme und drei Jalousietreffer bestanden.')
// Reale Schusslinie des Leitstands. Der Suchstrahl warnt vorab, danach
// rettet ein Schritt zur Seite. Zwei Treffer an derselben Seite reichen nie.
for(const dodge of [false,true]){
 const {s,events,emit,run}=scene(5),b=s.enemies.at(-1)
 Object.assign(s.p,{x:51.9,z:46.4,yaw:0})
 Object.assign(b,{x:51.8,y:5,z:39.23,hp:300,yaw:Math.PI,state:'combat',lastSeen:s.t,eye:1.81})
 for(let i=0;i<60&&!b.wind;i++)run(1,true)
 assert(b.wind>s.t+.8&&b.aim)
 const warning=events.find(e=>e.name==='windup');assert(warning)
 if(dodge)for(let i=0;i<38;i++){move(s,s.p,-.042,0);run(1,true)}
 run(119,true)
 const gun=events.find(e=>e.type==='hostile'&&e.attacker===24)
 assert(gun&&Math.abs(gun.when-warning.when-.89)<dt)
 assert.equal(s.p.armor,dodge?30:8)
 function hit(side){
  const start=eyes(s.p),target={x:b.x+side*Math.cos(b.yaw)+.704*Math.sin(b.yaw),y:b.y+1.472,z:b.z+side*Math.sin(b.yaw)-.704*Math.cos(b.yaw)}
  const v=vec(face(start,target),Math.atan2(target.y-start.y,dist(start,target)))
  const q=aimHit(s,start,v,55)
  assert.equal(q.victim?.id,24)
  injure(s,b,37,q.at,'pistol',emit)
 }
 hit(-.527);hit(-.527);assert.deepEqual(b.shield,[0,1]);hit(.527);assert.equal(b.shield,null)
 let stairs=false,onFloor=false
 for(let i=0;i<1800&&!b.wind;i++){
  run(1,true)
  if(b.y<4.8&&b.y>.1){
   stairs=true;assert(Math.abs(b.y-(b.x-37)*.5)<.025&&b.z>36&&b.z<40,'Westtreppe')
  }
  if(stairs&&b.y===0)onFloor=true
 }
 assert(stairs&&onFloor&&b.wind,'Stempel nicht ausgeholt')
 if(dodge)for(let i=0;i<45;i++){move(s,s.p,0,.045);run(1,true)}
 run(100,true)
 if(dodge){assert(b.missedAt&&b.stun>s.t);assert.equal(s.p.armor,30);assert(events.some(e=>e.name==='stampMiss'))}
 else{assert.equal(s.p.hp,80);assert(events.some(e=>e.name==='stamp'))}
}
console.log('Suchlicht, ausgelöster Schuss, seitliches Ausweichen, Scharniere, Westtreppe und beide Stempelkontakte bestanden.')

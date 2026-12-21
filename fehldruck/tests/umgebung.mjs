// Treffer, beschädigte Deckung und Tor werden in der echten Simulation geprüft.
import assert from 'node:assert/strict'
import {newGame,step,objective} from '../mission.js'
import {breakables,damageScale,gateLift} from '../layout.js'
import {ai,shot,fly,injure} from '../combat.js'
import {advanceGate,prepareGate} from '../environment.js'
import {eyes,clear,face,dist,wall,stand,obstacle,path,yardLight} from '../space.js'
import {save,load} from '../save.js'
const dt=1/120
const fixed=(x,y,z)=>({x,y,z})
function setup(){
 const s=newGame(),events=[],emit=e=>events.push(e)
 s.t=10;s.flags.shot=s.flags.debt=s.flags.intro=true
 return {s,events,emit}
}
function fire(s,emit,to,id='pistol',pellets=1){
 const origin=eyes(s.p)
 shot(s,{id,pellets,origin,yaw:face(origin,to),pitch:Math.atan2(to.y-origin.y,dist(origin,to)),damage:37,seed:123,spread:0,range:55},emit)
}
{
 const {s,events,emit}=setup()
 Object.assign(s.p,{x:15,z:47})
 const q=fixed(11,1.65,47)
 assert(!clear(s,eyes(s.p),q))
 fire(s,emit,q)
 assert(clear(s,eyes(s.p),q))
 assert(!clear(s,fixed(15,1.65,48),fixed(11,1.65,48)),'Pfosten')
 assert(!clear(s,fixed(15,1.65,49),fixed(11,1.65,49)),'Nachbarfeld')
 assert.equal(events.filter(e=>e.name==='paneBreak').length,1)
 assert.equal(events.find(e=>e.type==='damage').normal.x,1)
 assert.equal(s.marks.length,0)
 Object.assign(s.p,{x:15,z:52})
 const light=breakables.find(b=>b.damageId==='logenlicht')
 fire(s,emit,light)
 assert.equal(obstacle(s,light),null)
 assert.equal(events.filter(e=>e.name==='lampBreak').length,1)
 for(let j=0;j<40;j++)fire(s,emit,fixed(15,0,51))
 assert.equal(s.marks.length,32)
 assert(s.marks.every(m=>m.ny===1))
 save(s);assert.deepEqual(load().damage,s.damage);assert.deepEqual(load().marks,s.marks)
}
{
 const {s,emit}=setup()
 Object.assign(s.p,{x:76,z:67,yaw:0})
 fire(s,emit,fixed(76,1.65,65))
 assert(s.damage.rampe2)
 step(s,{jump:true},dt,emit)
 assert(!s.transit,'Die Sicherungsstange bleibt stehen')
 for(let i=0;i<70;i++)step(s,{z:1,sprint:true},dt,emit)
 assert(s.p.z>66)
}
{
 const {s,events,emit}=setup()
 const roll=breakables.find(b=>b.damageId==='r420z80')
 Object.assign(s.p,{x:42,y:0,z:10.5})
 const blocked=x=>!!wall(s,fixed(x,1.5,10),fixed(0,0,-1),3).body
 assert(blocked(42.95)&&!stand(s,40.7,0,8))
 assert(!wall(s,fixed(43,1.5,9.1),fixed(0,0,-1),.35).body,'Kein unsichtbarer Quader')
 fire(s,emit,roll);assert(!s.damage[roll.damageId])
 fire(s,emit,roll,'pump',10)
 assert.equal(s.damage[roll.damageId].level,1)
 assert(blocked(42.95))
 s.t+=.26
 assert(!blocked(42.95)&&blocked(42.71))
 const scale=damageScale(s,roll)
 fire(s,emit,roll,'revolver')
 assert.equal(damageScale(s,roll),scale,'Kein Sprung beim zweiten Treffer')
 s.t+=.38
 assert(!blocked(42.71)&&blocked(42.45))
 assert(stand(s,40.7,0,8)&&!stand(s,42.7,0,8))
 fire(s,emit,roll,'rifle')
 assert.equal(events.filter(e=>e.name==='rollTear').length,2)
 save(s);assert.deepEqual(load().damage,s.damage)
 assert(breakables.filter(b=>b.kind==='roll'&&b.x>34&&b.z>50).length>=4)
}
{
 const {s,events,emit}=setup()
 const gun=s.enemies[0]
 Object.assign(gun,{x:15,z:55.25,aim:fixed(11,1.65,55.25),wind:s.t-.01,state:'combat',check:s.t+1})
 ai(s,dt,emit)
 assert(s.damage.logeS1&&events.some(e=>e.type==='hostile'))
 s.projectiles=[{item:'grenade',x:14,y:.21,z:47,vx:0,vy:0,vz:0,bounces:2,born:s.t-2.2}]
 fly(s,dt,emit)
 assert(s.damage.logeN1&&events.some(e=>e.name==='explode'))
}
{
 const {s,events,emit}=setup()
 Object.assign(s.flags,{entry:true,swap:true,side:true,ted:true,plate:true})
 s.bossAt=s.t;prepareGate(s,emit)
 const tick=n=>{for(let i=0;i<n;i++){s.t+=dt;advanceGate(s,dt,emit)}}
 const through=y=>clear(s,fixed(63,y,54),fixed(65,y,54))
 tick(55);assert.equal(gateLift(s,'dispatch'),1)
 tick(53);assert(through(1.65)&&!through(4.9)&&stand(s,64,0,54))
 const mid=s.dispatchLift
 Object.assign(s.p,{x:64,z:54});tick(300);assert.equal(s.dispatchLift,mid)
 s.p.x=62;s.enemies[0].x=64;s.enemies[0].z=54
 tick(120);assert.equal(s.dispatchLift,mid)
 s.enemies[0].x=66;tick(220)
 assert.equal(s.dispatchLift,0);assert(!stand(s,64,0,54)&&!through(.1))
 const a=fixed(62,0,54),b=fixed(66,0,54)
 assert(!path(s,a,b,100).some(q=>q.x>64))
 for(const [p,q] of [[fixed(47,1,31),fixed(47,1,33)],[fixed(63,6,38),fixed(65,6,38)],[fixed(63,3.76,49),fixed(65,3.76,49)]])assert(clear(s,p,q))
 assert(!clear(s,fixed(54,1,65),fixed(54,1,67)))
 s.flags.bossDead=true;s.victoryAt=s.t;tick(108)
 assert.equal(s.dispatchLift,1);assert(through(3)&&stand(s,64,0,54))
 assert(path(s,a,b).some(q=>q.x>64))
 assert.deepEqual(events.map(e=>e.name),['gateWarn','gateClose','gateStop','gateClose','gateStop','gateOpen','gateStop'])
}
{
 const {s,events,emit}=setup()
 s.stage=5;Object.assign(s.flags,{call:true,card:true,entry:true,plate:true,proof:true,side:true,swap:true,jam:true,stopped:true})
 const b=s.enemies.at(-1)
 Object.assign(b,{x:38,y:0,z:44,yaw:Math.PI,shield:null,state:'combat',lastSeen:s.t,check:s.t+1,visible:true})
 Object.assign(s.p,{x:38,z:44.96})
 ai(s,dt,emit)
 assert(b.wind>s.t)
 s.p.x+=2
 for(let i=0;i<96;i++){s.t+=dt;ai(s,dt,emit)}
 assert(b.tableHit&&b.missedAt&&b.stun>s.t)
 assert.equal(b.tableHit.y,.93);assert(b.tableHit.z>45.35&&dist(b,b.tableHit)<1.94)
 assert(events.some(e=>e.name==='stampTable'&&e.pos===b.tableHit))
 assert.equal(objective(s)[0],'Jetzt kontern!')
}
{
 const {s,emit}=setup()
 s.stage=2
 Object.assign(s.p,{x:16,z:63})
 const pair=s.enemies.slice(3,5)
 for(const e of s.enemies)if(!pair.includes(e))e.hp=0
 for(const [j,e] of pair.entries())Object.assign(e,{x:15+2*j,z:55,state:'combat',attacks:2,
  yaw:Math.PI,goal:fixed(16,0,63),lastSeen:s.t,visible:true,check:s.t+1})
 ai(s,dt,emit)
 assert(pair[0].flank&&!pair[1].flank,'Nur eine Wache flankiert')
 let first=false,second=false
 for(let i=0;i<820;i++){
  s.t+=dt;ai(s,dt,emit)
  const a=pair[0].reload>s.t,b=pair[1].reload>s.t
  assert(!a||!b,'Überlappender Magazinwechsel')
  first||=a;second||=b
 }
 assert(first&&second)
}
{
 const {s,emit}=setup()
 s.t=.9;s.vanAt=0;s.armory=4
 assert(yardLight(s).blocked)
 s.armory=5;s.flags.call=true;s.t=5.2
 assert(yardLight(s).blocked)
 const e=s.enemies[0]
 for(const [zone,x,y] of [['head',0,1.7],['leg',.05,.4],['arm',.3,1],['torso',0,1]]){
  injure(s,e,1,fixed(e.x+x,e.y+y,e.z),'pistol',emit)
  assert.equal(e.zone,zone)
 }
 s.flags.call=true
 injure(s,e,999,eyes(e),'pistol',emit)
 Object.assign(s.p,{x:17,z:58})
 assert.equal(objective(s)[1],'entrance');assert(!s.dropCard)
}
console.log(breakables.length,'Schadenstellen, Deckung, Durchlässe, beide Sicherheitsstopps, Tischkontakt, Teamwechsel und Trefferzonen bestanden.')

// Beide Anschläge übertönen einen normalen Schritt, die Pause dazwischen lässt
// die Wache aufhorchen. Bei stehender Maschine gibt es kein Tarnfenster.
for(const [phase,stopped,heard] of [[.1,false,false],[.34,false,true],[.53,false,false],[.53,true,true]]){
 const {s,emit,events}=setup()
 s.t=10+phase-dt;s.flags.stopped=stopped;s.stopAt=s.t
 Object.assign(s.p,{x:21,z:26,step:1.68})
 const e=s.enemies[0]
 Object.assign(e,{x:17.9,z:26,yaw:-Math.PI/2,check:100})
 step(s,{z:1},dt,emit)
 assert.equal(e.state==='inspect',heard)
 assert.equal(events.find(e=>e.name==='step').detail.quiet,!heard)
}
for(const dark of [false,true]){
 const {s,emit}=setup()
 s.stage=3
 Object.assign(s.p,{x:78,y:5,z:17,crouch:true,eye:1.01})
 const e=s.enemies[9]
 Object.assign(e,{x:65.5,y:5,z:17,yaw:Math.PI/2})
 if(dark)s.damage.satz={level:1,at:9,from:1}
 ai(s,dt,emit)
 assert.equal(e.visible,!dark)
}
console.log('Beide Pressenschläge, Lücke, Maschinenstopp und Sicht unter ausgefallener Leuchte bestanden.')

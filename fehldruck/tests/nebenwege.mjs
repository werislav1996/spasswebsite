// Beide Nebenwege mit normalen Bewegungstakten. Nur der erste Standplatz
// und die Ablenkung der Posten werden vorgegeben. Die Türen haben echte Körper.
import assert from 'node:assert/strict'
import {newGame,focus,step} from '../mission.js'
import {bells,finds,ways,recentDamage,emergency} from '../nebenwege.js'
import {workshop,tedPosition,floorAt} from '../layout.js'
import {stand,dist,face,eyes,obstacle,smokeFree,ground} from '../space.js'
import {shot} from '../combat.js'
import {blastDamage} from '../environment.js'
import {restore} from '../save.js'

const frame=1/120,part=id=>workshop.find(b=>b.damageId===id)
function chapter(x,z,north=false){
 const s=newGame()
 s.t=18;s.vanAt=3
 Object.assign(s.p,{x,z,y:0})
 Object.assign(s.flags,{intro:true,shot:true,call:true,card:true,brake:true,debt:true})
 if(north){
  s.stage=s.checkpoint=2;s.entryAt=10;s.flags.entry=true
 }
 for(const e of s.enemies)e.stun=100
 assert(stand(s,x,0,z))
 return s
}
const events=[],emit=e=>events.push(e)
function aim(s,q){
 const {p}=s
 p.yaw=face(p,q);p.pitch=Math.atan2(q.y-eyes(p).y,dist(p,q))
}
function tick(s,n=1,input={}){
 for(let j=0;j<n;j++)step(s,input,frame,emit)
}
function use(s,b,key=b.key||b.damageId){
 aim(s,b)
 const offer=focus(s)
 assert.equal(offer?.key,key,'Fokus auf '+key+' statt '+offer?.key)
 tick(s,1,{use:true})
}
function travel(s,x,z){
 const target={x,z}
 let left=1200
 while(dist(s.p,target)>.024&&left-->0){
  s.p.yaw=face(s.p,target);s.p.pitch=0
  tick(s,1,{z:1})
 }
 assert(left>0,'Weg blockiert nach '+[x,z]+' bei '+[s.p.x,s.p.y,s.p.z])
 assert.equal(s.p.y,floorAt(s.p.x,s.p.z,s.p.y,s))
}
function reload(s){
 const copy=restore(JSON.stringify(s))
 assert(copy,'Kontrollpunkt abgelehnt bei '+[s.p.x,s.p.y,s.p.z])
 assert.deepEqual(copy.damage,s.damage)
 return copy
}
function ted(s,n){
 const q=bells[n]
 use(s,q)
 assert(!ways(s).some(([k])=>k===q.door),'Kein Tritt auf Teds Pfoten')
 tick(s,142);s=reload(s)
 assert(!!tedPosition(s).visible&&tedPosition(s).latch>0)
 tick(s,104)
 assert(s.flags['quiet_'+q.door]&&s.damage[q.door])
 assert(!recentDamage(s,s.p),'Leiser Riegel ohne Schadensmeldung')
 assert(!obstacle(s,part(q.door)))
 return s
}
function inspect(s,n){
 const q=finds[n]
 use(s,q);assert(s.flags[q.key])
 tick(s,55)
 use(s,q);tick(s,46)
 assert.equal(events.filter(e=>e.type==='discovery'&&e.id===q.key).length,1)
 assert.equal(events.filter(e=>e.type==='say'&&e.key===q.key+'Note').length,1)
 return reload(s)
}
{
 let s=ted(chapter(5.9,62.29),0)
 travel(s,5.26,61);travel(s,2.72,61);travel(s,2.72,51.54)
 s=inspect(s,0)
 travel(s,2.72,45.1);travel(s,1.87,45.1);travel(s,1.87,43.54)
 assert(!stand(s,3,0,43.52))
 tick(s,1,{crouch:true});travel(s,3.12,43.54)
 tick(s,1,{jump:true,crouch:true})
 assert(s.p.crouch&&s.p.ground)
 s=reload(s)
 travel(s,5.87,43.54);tick(s,1,{crouch:true})
 assert(!s.p.crouch&&s.stage===1&&!s.flags.entry)
}
{
 let s=chapter(10.2,6.1,true)
 use(s,part('bogenNord'))
 assert.equal(recentDamage(s,s.p)?.kind,'serviceDoor')
 assert(obstacle(s,part('bogenNord')))
 tick(s,60);assert(!obstacle(s,part('bogenNord')))
 travel(s,10.2,2.23);travel(s,7.79,2.25)
 s=inspect(s,1)
 travel(s,15.55,2.25);travel(s,21,2.25)
 s=reload(s);travel(s,28.31,2.25);travel(s,31.56,2.19)
 assert.equal(s.p.y,5)
 s=ted(s,1)
 travel(s,31.12,3.28);travel(s,31.12,7.56)
 assert(s.p.y===5&&s.stage===2&&!s.flags.plate)
 assert(reload(s))
}
for(const b of workshop){
 const id=b.damageId
 const side=b.w<b.d?b.x>90?-1:1:0
 let x=b.x+1.48*side,z=b.z+(side?0:1.51),y=b.low>=5?5:0
 if(id==='stromNord'){x=13.42;z=5.41}
 if(id==='korbWest'){x=3.13;z=53.38}
 if(id==='korbSued'){x=96.54;z=63.53}
 if(id==='schrankSued'){x=97.26;z=64.92}
 if(id==='bogenOben'){z=2.29;x=31.18}
 const s=chapter(10.2,6.3)
 Object.assign(s.p,{x,y,z});assert(stand(s,x,y,z),'Position für '+id)
 aim(s,b)
 const origin=eyes(s.p)
 const before=events.length
 shot(s,{id:'pistol',origin,pellets:1,yaw:s.p.yaw,pitch:s.p.pitch,spread:0,damage:37,range:9,seed:12},emit)
 if(b.kind==='bin'){
  assert(!s.damage[id]);blastDamage(s,{x,y:y+.36,z},emit)
 }
 assert(s.damage[id],id+' nicht getroffen')
 assert(events.slice(before).some(q=>q.type==='damage'&&q.id===id))
 if(b.kind==='serviceDoor')tick(s,60)
 assert(!obstacle(s,b))
 if(b.kind==='breaker'){
  assert(emergency(s,s.p))
  assert(!emergency(s,{x:72,z:18}))
 }
 if(b.kind==='steamLine'){
  assert(!smokeFree(s,origin,b))
  tick(s,850)
  assert(smokeFree(s,origin,b))
 }
 if(b.kind==='waterLine')assert.equal(ground(s.p,s),'wet')
 reload(s)
}
assert.equal(ways(newGame(true)).length,0)
assert.equal(ways(newGame(false,'tower')).length,0)
console.log('Botenkammer, geduckte Rutsche und Dachweg zu Fuss. Zwei Ted-Riegel, zwei einmalige Funde, '+workshop.length+' Schadensstellen mit Wiederaufnahme bestanden.')

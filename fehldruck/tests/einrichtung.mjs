// An denselben Körpern werden die Treffer-, Sicht-, Weg- und Speicherabfragen geprüft.
import assert from 'node:assert/strict'
import {editions} from '../extras.js'
import {newGame} from '../mission.js'
import {darkAt} from '../revier.js'
import {restore} from '../save.js'
import {bedieneEinrichtung,einrichtungZiele,impact,updateEinrichtung} from '../environment.js'
import {clear,obstacle,smokeFree,stand,wall} from '../space.js'
const dt=1/120,nop=()=>{},map=editions.tower
const b=id=>map.breakables.find(v=>v.damageId===id)
function game(){
 const s=newGame(false,'tower')
 assert(stand(s,s.p.x,0,s.p.z))
 s.t=20;s.uiTime=20;s.stage=s.checkpoint=3;s.energy=0
 Object.assign(s.flags,{lift:true,riding:true,warnLeft:true,warnRight:true})
 Object.assign(s,{openAt:18,liftExitAt:18.55})
 Object.assign(s.p,{x:25.8,y:10,z:5.91})
 return s
}
function advance(s,count){
 for(let i=0;i<count;i++){s.t+=dt;s.uiTime+=dt;updateEinrichtung(s,dt,nop)}
}
function roundtrip(s){
 const q=restore(JSON.stringify(s),'tower')
 assert(q,'Wiederaufnahme der Direktion')
 assert.deepEqual(q.damage,s.damage);assert.equal(q.energy,0)
 assert.deepEqual(q.clouds,s.clouds)
 return q
}
{
 const s=game(),events=[]
 const current=()=>wall(s,{x:25.73,y:11.43,z:5.91},{x:-1,y:0,z:0},7)
 const hit=current()
 assert.equal(hit.body?.damageId,'sprung-20')
 assert(!stand(s,23.6,10,5.91))
 const intent=s.enemies.find(e=>e.group===3&&e.home.x===23)
 Object.assign(intent,{x:21,y:10,z:5.9,state:'idle'})
 impact(s,hit,{id:'dive'},e=>events.push(e))
 assert.equal(intent.evidence,'sound')
 assert(stand(s,23.6,10,5.91))
 assert(!stand(s,23.6,10,4.11))
 assert(!current().body)
 assert.equal(events.filter(e=>e.type==='damage').length,1)
 assert(stand(roundtrip(s),23.6,10,5.91))
 assert(!darkAt(s,{x:12,y:10,z:11}))
 s.notlichtAt=s.t
 assert(darkAt(roundtrip(s),{x:12,y:10,z:11}))
 assert(!darkAt(s,{x:12,y:5,z:11}))
}
for(const id of ['tisch-20','akten-20']){
 const s=game(),body=b(id)
 Object.assign(s.p,{x:body.x,y:10,z:body.back-1})
 const pick=einrichtungZiele(s).find(([key])=>key==='objekt-'+id)
 assert(pick)
 const use=()=>bedieneEinrichtung(s,{key:pick[0],pos:{x:body.x,y:body.y,z:body.back}},nop)
 const guard=s.enemies[12],prior={...guard}
 Object.assign(guard,{x:body.x,y:10,z:body.front+.55})
 assert(use());assert(!s.damage[id])
 Object.assign(guard,prior)
 assert(use());assert(s.damage[id])
 advance(s,28)
 const checkpoint=roundtrip(s)
 assert.deepEqual(obstacle(checkpoint,body),obstacle(s,body))
 advance(s,70);advance(checkpoint,70)
 const q=obstacle(s,body)
 assert(stand(s,body.x,10,body.z));assert(!stand(s,q.x,10,q.z))
 assert.deepEqual(obstacle(checkpoint,body),q)
 assert(!clear(s,{x:q.x,y:q.low+.39,z:q.back-.45},{x:q.x,y:q.low+.39,z:q.front+.47}))
 assert.equal(s.stats.kills,0)
}
for(const speed of [0,5.8]){
 const s=game(),body=b('tuer-archiv')
 Object.assign(s.p,{x:body.x,y:5,z:33.25,speed})
 const target={key:'objekt-'+body.damageId,pos:{x:body.x,y:body.y,z:body.front}}
 assert(bedieneEinrichtung(s,target,nop))
 advance(s,32)
 assert.equal(stand(s,body.x,5,32),speed>0)
 advance(s,90);assert(stand(s,body.x,5,32))
 assert(!stand(s,body.left,5,31))
}
for(const id of ['brause-20','pulver-20']){
 const s=game(),body=b(id),events=[]
 const a={x:body.x-2,y:11.4,z:body.z},c={...a,x:body.x+2}
 assert(smokeFree(s,a,c))
 for(let n=0;n<2;n++)impact(s,{body,at:{x:body.x,y:body.y,z:body.z}},{id:'pistol'},e=>events.push(e))
 assert(!smokeFree(s,a,c))
 assert.equal(s.clouds.length,1)
 assert.equal(events.filter(e=>e.type==='damage').length,1)
 roundtrip(s)
}
console.log('Direktion · Glasbruch und Rahmen, Geräusch, Notlicht, Tisch, Schrank, Tür in zwei Geschwindigkeiten, Sprinkler, Pulver und Sicherung geprüft.')

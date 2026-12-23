// Jede reguläre Schweizer Karte erhält die drei Verwendungen. Beute,
// Schallereignis und ausstehendes Projektil müssen dieselbe Kennung tragen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {feldposten,duty,serviceGun} from '../dienst.js'
import {ai,injure} from '../combat.js'
import {lesen} from '../swiss-lauf.js'
import {launchSalvo} from '../flugbahn.js'
import {eyes,face,dist,add,vec,clear,stand} from '../space.js'
import {floorAt} from '../layout.js'
import {schussweite} from '../swiss-schall.js'
import {capacity} from '../ausruestung.js'
import './anwesenheit.mjs'
const {cast}=await import('../actors.js')
const assets=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const trupp=cast(new THREE.Scene(),assets,newGame())
const rollen={nahschutz:'uzi',riegel:'akm',ausguck:'sg550'},modelle=new Set()
const start=n=>{const s=newGame(false,'swiss'+String(n).padStart(2,'0'));s.difficulty='normal';return s}
for(let n=1;n<=13;n++){
 const s=start(n),orte=[]
 trupp.select(s)
 for(const [rolle,id] of Object.entries(rollen)){
  const posten=s.enemies.filter(e=>e.sw.rolle===rolle)
  assert.equal(posten.length,1,s.op+' '+rolle)
  const [e]=posten,job=duty(e,s),r=trupp.rigs[e.id]
  assert(!e.sw.reserve&&!e.sw.rang&&!e.board&&!e.schlaf&&e.kind==='guard')
  assert.equal(job,feldposten[rolle]);assert.equal(r.job,job)
  assert.equal(serviceGun(e,s),id)
  assert.equal(schussweite(id),{uzi:63,akm:91,sg550:84}[id])
  let punkte=0
  r.weapon.traverse(o=>{if(o.isMesh)punkte+=o.geometry.attributes.position.count})
  assert(punkte>200)
  modelle.add(punkte)
  orte.push(e.posten+' '+id+' '+e.sw.herkunft)
  launchSalvo(s,{id,origin:eyes(e),damage:job.damage,range:job.range},[vec(e.yaw)],e)
  const geladen=lesen(JSON.stringify(s))
  // Adlerauge sichert nur nach dem letzten eingehenden Schuss.
  if(n===13){assert(e.id<10);assert.equal(geladen,null)}
  else assert.equal(geladen?.projectiles.at(-1).item,id,e.posten+' Geschoss')
  s.projectiles.pop()
  const q=structuredClone(s),w=q.enemies[e.id]
  injure(q,w,300,eyes(w),'rifle',()=>{})
  const g=w.drop.gun
  assert.equal(g.id,id);assert.equal(g.herkunft,e.id+':drop')
  assert.equal(g.mag,capacity(g));assert(g.reserve>0&&g.dienst.mag<=job.ammo)
  assert.deepEqual(lesen(JSON.stringify(q))?.enemies[e.id].drop.gun,g,e.posten+' Beute')
  g.id=id==='uzi'?'akm':'uzi'
  assert.equal(lesen(JSON.stringify(q)),null)
 }
 const falsch=structuredClone(s)
 falsch.enemies.find(e=>e.sw.rolle==='riegel').sw.rolle='nahschutz'
 assert.equal(lesen(JSON.stringify(falsch)),null)
 console.log(orte.join(' · '))
}
assert.equal(modelle.size,3)
const pos=({x,y,z})=>({x,y,z})
for(const [rolle,id] of Object.entries(rollen)){
 const s=start(10),e=s.enemies.find(q=>q.sw.rolle===rolle),events=[],job=duty(e,s)
 for(const q of s.enemies)if(q!==e)q.escaped=true
 let ziel
 for(let j=0;j<32&&!ziel;j++){
  const a=add(pos(e),vec(e.yaw+j*Math.PI/16),rolle==='nahschutz'?9:4)
  if(stand(s,a.x,a.y,a.z,.34)&&Math.abs(floorAt(a.x,a.z,a.y,s)-e.y)<.21&&clear(s,eyes(e),eyes(a)))ziel=a
 }
 assert(ziel)
 Object.assign(s.p,ziel,{yaw:face(ziel,e)})
 Object.assign(e,{yaw:face(e,ziel),state:'combat',spotted:true,visible:true,lastSeen:0,goal:pos(ziel)})
 s.flags.shot=true
 const d=dist(e,s.p)
 for(let k=0;k<360;k++){
  s.t+=1/120
  ai(s,1/120,v=>events.push(v))
 }
 const schuesse=events.filter(q=>q.type==='hostile'&&q.attacker===e.id)
 assert(schuesse.length>=job.burst&&schuesse.every(q=>q.id===id),rolle+' Schall')
 const erste=schuesse.filter(q=>q.time-schuesse[0].time<.56)
 assert.equal(erste.length,job.burst)
 for(const [i,q] of erste.entries())if(i)assert(Math.abs(q.time-erste[i-1].time-job.cadence)<.009)
 if(rolle==='nahschutz')assert(dist(e,s.p)<d-1,'Nahschutz rückt auf')
 if(rolle==='ausguck')assert(events.some(v=>v.name==='scopeWarn'))
 console.log(rolle,id,'erste Salve',erste.map(v=>v.time.toFixed(3)),'Abstand',d.toFixed(2),dist(e,s.p).toFixed(2))
}

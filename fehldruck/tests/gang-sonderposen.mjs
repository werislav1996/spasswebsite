// --referenz ist für den unveränderten Stand 7df2753 mit Schuhen am Knie.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {notice} from '../combat.js'
import {add,vec,face,stand,len,dist} from '../space.js'
import {karte} from '../swiss-karte.js'
import {sitz} from '../swiss-fuhrpark.js'
import {vorEinstieg} from './swiss-fernstation.mjs'
import './anwesenheit.mjs'
const {cast}=await import('../actors.js')
const alt=process.argv.includes('--referenz'),dt=1/120
const kamera=new THREE.PerspectiveCamera(67,16/9,.048,196)
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
let crew
function start(op){
 const s=newGame(false,op)
 s.difficulty='normal'
 if(crew)crew.select(s)
 else crew=cast(new THREE.Scene(),bilder,s)
 return s
}
function bild(s,e,fov=67){
 kamera.fov=fov;kamera.updateProjectionMatrix()
 kamera.position.set(e.x,e.y+1.3,e.z+2)
 kamera.lookAt(e.x,e.y+1,e.z);kamera.updateMatrixWorld()
 crew.update(s,dt,{camera:kamera,viewHeight:648})
 const r=crew.rigs[e.id]
 assert(r.root.visible&&r.actor===e)
 r.root.updateWorldMatrix(true,true)
 return r.limbs.map(j=>{
  assert.equal(!!j.fuss,!alt)
  const p=(j.fuss??j.knee).localToWorld(new THREE.Vector3(0,j.fuss?-.093:-.443,.054))
  assert(Number.isFinite(p.x+p.y+p.z))
  return p
 })
}
const cm=x=>+(100*x).toFixed(2)
function aufstehen(s,e,v){
 const r=crew.rigs[e.id]
 let vorher=bild(s,e),anfang=0,maximum=0,takte=0
 assert(!e.gang&&!r.weapon.visible&&r.limbs.every(j=>j.leg.rotation.x < -1.3))
 for(let i=0;i<420;i++){
  step(s,{},dt)
  const p=bild(s,e),d=Math.max(...p.map((q,j)=>dist(q,vorher[j])))
  vorher=p
  if(v&&e.board&&!v.ausstieg){
   assert(len(sitz(v,e.seat),e)<.001&&!e.gang)
   continue
  }
  maximum=Math.max(maximum,d)
  if(e.board||e.wecken){
   if(v)assert(v.ausstieg?.figur===e.id&&v.ausstieg.u>0&&v.ausstieg.u<1)
   assert(!e.gang&&!r.weapon.visible)
   if(!takte++)anfang=d
   continue
  }
  assert(takte>80&&!e.schlaf&&(!v||e.ausstieg===s.t))
  console.log(e.posten,takte,'Takte, Beginn / Übergabe / max. horizontal in cm',cm(anfang),cm(d),cm(maximum))
  if(!alt){
   assert(maximum<.1&&d<.06&&e.gang)
   assert(p.every(q=>Math.abs(q.y-e.y)<.02))
  }
  return
 }
 assert.fail('Kein Übergang in den Stand bei '+e.posten)
}
{
 // Eine Funkmeldung löst die echte Anfahrt, das Öffnen und Ausladen aus.
 const s=start('swiss01'),v=s.sw.konvoi.find(v=>v.id==='swiss01/R2')
 const e=s.enemies.find(e=>e.kind==='radio'&&e.group===2)||s.enemies.find(e=>e.group===2&&!e.board)
 Object.assign(e,{state:'combat',spotted:true,lastSeen:s.t,goal:{x:e.x,y:e.y,z:e.z},visible:true,ruf:s.t})
 for(let i=0;i<720&&v.door===0;i++)step(s,{},dt)
 assert(v.door>0&&!v.ausstieg)
 aufstehen(s,s.enemies[v.sitze[0]],v)
}
{
 const s=start('swiss04'),e=s.enemies[s.sw.reserve[1].ids[0]]
 assert(e.schlaf)
 notice(s,karte(s.op).nodes.Galerie,30)
 aufstehen(s,e)
}
{
 // Überraschung in der Bibliothek wie in swiss-dienst-villa.mjs.
 const s=start('swiss04'),e=s.enemies.find(e=>e.sw.herkunft==='Bibliothek')
 const p=add(e,vec(e.yaw),1.55),vor={x:e.x,z:e.z}
 assert(stand(s,p.x,p.y,p.z,.34))
 Object.assign(s.p,p);s.p.yaw=face(s.p,e);s.w.aim=1
 Object.assign(e,{visible:true,check:1,suspicion:.4})
 for(let i=0;i<94;i++)step(s,{aim:true},dt)
 const sohlen=bild(s,e),r=crew.rigs[e.id]
 assert(e.resigned&&e.disarmed&&!r.weapon.visible&&dist(e,vor)>.26)
 assert(r.limbs.every(j=>j.arm.rotation.x < -2))
 const h=sohlen.map(p=>p.y-e.y)
 console.log(e.posten,'Aufgabe, Weg / Sohlenhöhen in cm',cm(dist(e,vor)),h.map(cm))
 if(!alt)assert(e.gang?.tempo>.1&&Math.min(...h)>=-.02&&Math.min(...h)<.02)
}
if(!alt){
 // Reale Fernstation. Ohne weiteren Welttakt die Wärmebildgrenze kreuzen.
 const s=vorEinstieg()
 crew.select(s)
 step(s,{use:true},dt)
 for(let i=0;i<72;i++)step(s,{},dt)
 assert.equal(s.sw.seat,'ac')
 const e=s.enemies.find(e=>e.gang?.fuesse.some(f=>f.schwung&&f.y>e.y+.045))
 assert(e)
 const normal=bild(s,e,54),material=new Map(),r=crew.rigs[e.id]
 for(const j of r.limbs)j.fuss.traverseVisible(o=>{
  if(o.isMesh&&o.geometry.attributes.color)material.set(o,o.material)
 })
 assert(material.size>=2)
 for(const fov of [53,15,54]){
  const p=bild(s,e,fov)
  assert(p.every((q,i)=>len(q,normal[i])<.00001))
  for(const [o,m] of material)assert(fov<=53?o.material!==m&&o.material.isShaderMaterial:o.material===m)
 }
 console.log(e.posten,'Wärmebild und Rückkehr, beide Schuhe unverändert')
}

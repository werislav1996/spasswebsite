// Schneller Anmarsch, Übergang in den Hof und Halt. Geprüft wird die
// gezeichnete Sohle einschliesslich Knie und Knöchel, nicht nur das Laufziel.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {gangStart,gangSchritt} from '../gang.js'
import {gangGueltig,bein} from '../gang-gelenke.js'
import {dist} from '../space.js'
import './anwesenheit.mjs'
const {cast}=await import('../actors.js')
const assets=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const leer=()=>{}
const s=werkhofStart(newGame(),31)
step(s,{guide:true},1/120,leer)
const e=s.enemies[0],modell=cast(new THREE.Scene(),assets,s)
const rig=modell.rigs[0],punkt=(o,x=0,y=0,z=0)=>o.localToWorld(new THREE.Vector3(x,y,z))
let bilder=0,abstand=0,abweichung=0,tief=1
function prüfen(dt,v){
 const g=e.gang
 assert(gangGueltig(e),[s.t,e.x,e.z,v])
 modell.update(s,dt,{})
 assert(rig.root.visible)
 rig.root.updateMatrixWorld(true)
 let vorne=false
 for(let i=0;i<2;i++){
  const f=g.fuesse[i],q=bein(e,g,f,{}),j=rig.limbs[i]
  const sohle=punkt(j.fuss,0,-.093,.054),knie=punkt(j.knee),hüfte=punkt(j.leg),knöchel=punkt(j.fuss)
  const fehler=sohle.distanceTo(new THREE.Vector3(f.x,f.y,f.z))
  const vor=(sohle.x-e.x)*Math.sin(e.yaw)-(sohle.z-e.z)*Math.cos(e.yaw)
  if(vor>=-.15)vorne=true
  assert(Math.abs(hüfte.distanceTo(knie)-.39)<1e-6)
  assert(Math.abs(knöchel.distanceTo(knie)-.35)<1e-6)
  assert(q.ky<g.h&&knie.y>knöchel.y-.06)
  assert(fehler<.012,[s.t,v,fehler])
  abstand=Math.max(abstand,dist(e,f));abweichung=Math.max(abweichung,fehler)
 }
 tief=Math.min(tief,g.h)
 assert(g.h>.60&&vorne,[s.t,v,g.h])
 bilder++
}
for(const hz of [30,60,120]){
 const dt=1/hz
 for(const v of [5.1,6,7.65]){
  Object.assign(e,{x:-4,y:0,z:-10,yaw:0});delete e.gang
  for(const tempo of [v,5.1,2.55,0]){
   const n=tempo===v?hz*2:hz
   for(let k=0;k<n;k++){
    gangStart(s);s.t+=dt;e.z-=tempo*dt;e.walk=tempo
    gangSchritt(s,dt,leer);prüfen(dt,tempo)
   }
   if(tempo===v&&e.z> -27)for(const f of e.gang.fuesse)assert(f.nummer>=3&&f.nummer<=7)
  }
  assert(e.gang.fuesse.every(f=>f.boden&&f.flach))
 }
}
// Mitten im Sprint die Laufrichtung wechseln und den Schwung sichern.
for(let k=0;k<240;k++){
 const dt=1/120
 gangStart(s);s.t+=dt;e.yaw=k/120*Math.PI
 e.x+=Math.sin(e.yaw)*7.65*dt;e.z-=Math.cos(e.yaw)*7.65*dt
 gangSchritt(s,dt,leer);prüfen(dt,7.65)
 if(k===47){
  const kopie=structuredClone(e),f=kopie.gang.fuesse.find(q=>q.schwung)
  f.schwung.sprint.x=NaN
  assert(!gangGueltig(kopie))
 }
}
console.log('OK · Sprint 30/60/120 Hz', {bilder,abstand,abweichung,tief})

// Auch ohne festen Boden behalten die beiden Beinketten ihre Längen.
for(const seil of [true,false]){
 e.hang83={seil,start:s.t}
 e.y=8;e.yaw=0;e.walk=0
 delete e.gang
 for(let i=0;i<35;i++){
  s.t+=1/60;modell.update(s,1/60,{})
  assert(!rig.shadow?.visible&&!rig.weapon.visible)
  rig.root.updateMatrixWorld(true)
  for(const j of rig.limbs){
   const knie=punkt(j.knee),hüfte=punkt(j.leg),knöchel=punkt(j.fuss)
   assert(Math.abs(hüfte.distanceTo(knie)-.39)<1e-6)
   assert(Math.abs(knöchel.distanceTo(knie)-.35)<1e-6)
   assert(knie.z<hüfte.z&&knie.y>knöchel.y)
   if(!seil)assert(punkt(j.wrist).y>e.y+1.53)
  }
 }
 delete e.hang83
}
console.log('Abseilen und Fallschirm · Hände, Knie, Knöchel und Schatten geprüft')

// Ergänzt die vollständige Eingabefahrt um beide Schwellen mit lebenden Posten.
// Die Wachen bleiben an ihren echten Dienstorten. Lediglich Martin startet vor
// der jeweiligen Schwelle und beim Einlegen am Ende der laufenden Animation.
import assert from 'node:assert/strict'
import './anwesenheit.mjs'
import {newGame,step} from '../mission.js'
import {clear,eyes,dist,stand} from '../space.js'
import {active,ai} from '../combat.js'
import {gateLift} from '../layout.js'
import {deployed} from '../dienst.js'
import {projektion} from '../blick.js'
const {cast}=await import('../actors.js')
const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const dt=1/120,crew=cast(new THREE.Scene(),images,newGame())
for(const a of [true,false]){
 const s=newGame(),p=s.p,ids=a?[9,10,13]:[21,23],boss=s.enemies.at(-1)
 s.stage=s.checkpoint=a?2:4
 s.t=23;s.vanAt=0;s.entryAt=10;s.blindAt=15;s.salvo=3
 Object.assign(s.flags,{entry:true,call:true,shot:true,blind:true,warning:true,stopped:!a,plate:!a,side:!a,proof:!a})
 if(a)Object.assign(p,{x:64.39,y:5,z:17.8,yaw:Math.PI/2,pitch:0,vx:3})
 else{
  Object.assign(p,{x:50.94,y:0,z:35.4,yaw:Math.PI,pitch:0})
  s.pose={id:'plate',start:s.t-2.648,duration:2.65};s.plateStep=5
  s.stopAt=17;s.proofAt=10;s.plateAt=12;s.mask=1
 }
 const ort=s.enemies.map(e=>({...e}))
 const vorne=p.yaw
 function pruefe(imBild){
  assert(stand(s,p.x,p.y,p.z))
  crew.update(s,dt,{})
  for(const i of ids){
   const e=s.enemies[i],rig=crew.rigs[i].root
   assert(e.hp>0&&deployed(s,e)&&active(s,e)&&rig.visible,e.posten)
   assert(dist(e,ort[i])<.04&&dist(e,rig.position)<.01)
   for(const h of [1.56,1.01]){
    const q={x:e.x,y:e.y+h,z:e.z}
    assert(clear(s,eyes(p),q),e.posten+' geometrisch verdeckt')
    assert.equal(projektion(s)(q),imBild,e.posten+' im Bild')
   }
  }
 }
 pruefe(true)
 if(!a){
  assert(!clear(s,eyes(p),eyes(boss))&&gateLift(s,'swap')===0)
  p.yaw=0;pruefe(false)
 }
 step(s,a?{z:1}:{},dt)
 assert.equal(s.stage,a?3:5);assert.equal(s.checkpoint,s.stage)
 pruefe(a);p.yaw=vorne;pruefe(true)
 console.log(a?'A Redaktion':'B Versand',ids.map(id=>[id,+dist(s.enemies[id],p).toFixed(2)]),'lebend vor und nach dem Wechsel')
 if(!a){
  let unten=false
  for(let i=0;i<270;i++){
   const q={...boss}
   step(s,{},dt)
   assert(dist(q,boss)<.04&&stand(s,boss.x,boss.y,boss.z,.26))
   if(boss.z>36&&!unten){
    assert(gateLift(s,'swap')>.55)
    unten=true
    console.log('Korrektor passiert das Tor nach',(s.t-s.bossAt).toFixed(3),'s')
   }
  }
  assert(unten&&boss.z>38)
 }
}
for(const [radius,winkel] of [[46,110],[82,130]]){
 const s=newGame(),e=s.enemies[9],a=winkel*Math.PI/180
 e.halt=1
 let weg=0
 for(let i=-24;i<=24;i++){
  const ort={...e},r=radius+i*.027
  Object.assign(s.p,{x:ort.x+Math.cos(a)*r,y:0,z:ort.z+Math.sin(a)*r})
  assert(stand(s,s.p.x,s.p.y,s.p.z))
  s.t+=dt;ai(s,dt,()=>{});crew.update(s,dt,{})
  assert(active(s,e)&&crew.rigs[e.id].root.visible&&e.state==='patrol')
  assert(dist(ort,e)<.013&&dist(ort,e)>.008)
  weg+=dist(ort,e)
 }
 console.log(radius+' m','durchgehender Dienstweg',weg.toFixed(3),'m')
}

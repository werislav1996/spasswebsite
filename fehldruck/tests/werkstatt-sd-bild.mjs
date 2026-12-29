import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {sdProfile,sdModelle} from '../werkstatt-sd.js'
import {config,canPair} from '../ausruestung.js'
import {laufDelta} from '../arms-punkte.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
let haende=0
for(const [id,laeufe] of Object.entries(sdModelle)){
 const basis=config({id})
 const serie=benchModel(id,basis)
 const z=m=>m.getObjectByName('Anker · Mündungsaufsatz').position.z
 for(const barrel of laeufe){
  const m=benchModel(id,{...basis,barrel,silencer:true,akimbo:canPair(id)})
  for(const hand of m.children){
   const teil=hand.getObjectByName('SD-Lauf · '+sdProfile[barrel].name)
   assert(teil&&!hand.getObjectByName('Schalldämpfer'),id)
   hand.position.set(0,0,0);hand.updateMatrixWorld(true)
   const box=new THREE.Box3().setFromObject(teil)
   assert(!box.isEmpty()&&Number.isFinite(box.min.z),id)
   assert(Math.abs(z(hand)-z(serie)+laufDelta({id,barrel}))<.01,id)
   assert(Math.abs(box.min.z-z(hand))<1,id+' '+barrel+' '+box.min.z+' '+z(hand))
   haende++
  }
 }
 const zurueck=benchModel(id,basis)
 zurueck.traverse(o=>assert(!o.name.startsWith('SD-Lauf · '),id))
}
console.log({haende})

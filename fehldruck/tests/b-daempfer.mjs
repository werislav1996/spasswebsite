// Echte Geometrie vor der Montage. Eine leere Canvas genügt für die Beschriftung.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {suppressorLength,suppressorSize,laserOffset} from '../arms-punkte.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){}})})}
const {benchModel}=await import('../arms.js')
const nah=(a,b)=>assert(Math.abs(a-b)<.001,[a,b].join(' ≠ '))
for(const [id,w,alt,unten] of [['eagle',48,33,20],['revolver',42,32,8],['m82',76,56,14],['rotation',60,41,12],['pump',56,39,8],['fern',52,38,7]]){
 const g={id,silencer:true,akimbo:['eagle','revolver'].includes(id),laser:'on'}
 const size=suppressorSize(id)
 assert.equal(size.width,w)
 nah(size.height,alt+unten)
 nah(size.height/2+size.offsetY,alt/2)
 const modell=benchModel(id,g),l=suppressorLength(id)
 assert.equal(modell.children.length,g.akimbo?2:1)
 for(const hand of modell.children){
  const can=hand.getObjectByName('Schalldämpfer')
  const pos=can.children.find(q=>q.geometry?.attributes.paint).geometry.attributes.position
  const deckel=[],ring=[]
  for(let i=0;i<pos.count;i++){
   const z=pos.getZ(i),y=pos.getY(i)
   if(Math.abs(z+14.5)<.001||Math.abs(z+9.5)<.001)deckel.push(y)
   if(z< -l+2.4)ring.push(y)
  }
  nah(Math.min(...deckel),-alt/2-unten)
  nah(Math.max(...deckel),alt/2)
  nah(Math.min(...ring),-Math.max(...ring))
  nah(Math.max(...ring),alt*.29+1.3)
  if(g.akimbo)assert(laserOffset(g).up*1000<Math.min(...deckel))
 }
 console.log(id,w+' × '+size.height,'oben',alt/2,'unten',-alt/2-unten)
}
for(const id of ['mp','pistol','compact','sg550','mp5','uzi','carbine','akm','rifle']){
 const q=suppressorSize(id)
 assert(!q.faceted&&q.width===q.height&&!q.offsetY)
}

// node fehldruck/tests/huttwil-standorte.mjs
// Echte Karten und dieselbe Reihenfolge der Kollisionsgeometrie wie im Spiel.
import {standorte,ansicht} from "../huttwil/standorte.js"
import assert from 'node:assert/strict'
import {model,guide,ways,paths,floor} from './swiss-walk.mjs'

// Auch auf ansteigenden Strassen beziehen sich Sockel und
// Verschmutzung auf die Höhe an der jeweiligen Gebäudeecke.
let mauern=0
for(const {name,geometry:g} of model.root.children)if(name==='Huttwil · Häuser'){
 const p=g.getAttribute('position'),pigment=g.getAttribute('pigment')
 const h=g.getAttribute('ueberBoden')
 assert.equal(p.count,h.count)
 for(let i=0;i<h.count;i++){
   assert.ok(Number.isFinite(h.getX(i)))
   if(pigment.getW(i)!==30)continue
   if(i%47===0){
     const soll=p.getY(i)-paths.height(p.getX(i),p.getZ(i))
     assert.ok(Math.abs(h.getX(i)-soll)<.0001)
   }
   mauern++
 }
}
assert.ok(mauern>30000)
const alle=new Set(),typen={}
let min=Infinity
assert.equal(guide.list.length,90)
for(const s of guide.list){
 const punkte=standorte(model,guide,s)
 assert.equal(punkte.length,5,s.name)
 for(const [i,p] of punkte.entries()){
   const name=s.name+' '+'ABCDE'[i]
   assert.equal(guide.nearest(p.x,p.z),s.name)
   assert.equal(ways.cover(p.x,p.z),p.typ)
   assert.ok(floor.valid(p.x,p.z),name)
   typen[p.typ]=(typen[p.typ]??0)+1
   alle.add([p.x.toFixed(2),p.z.toFixed(2)].join('/'))
   for(const q of punkte.slice(0,i))min=Math.min(min,Math.hypot(q.x-p.x,q.z-p.z))
   const hin=ansicht(p),retour=ansicht(p,true)
   assert.equal(hin.x,retour.x)
   assert.equal(hin.z,retour.z)
   assert.ok(Math.abs(retour.yaw-hin.yaw-Math.PI)<1e-10)
   for(const v of [hin,retour]){
     assert.ok(Math.abs(v.pitch)<.24)
     const q={...v},dx=Math.sin(q.yaw)*5,dz=-Math.cos(q.yaw)*5
     floor.walk(q,dx,dz)
     assert.ok(Math.hypot(q.x-v.x-dx,q.z-v.z-dz)<.005,name+' vorwärts')
     floor.walk(q,-dx,-dz)
     assert.ok(Math.hypot(q.x-v.x,q.z-v.z)<.005,name+' zurück')
   }
 }
}
assert.equal(alle.size,450)
assert.ok(min>8)
console.log('Mauerecken',mauern,'Standorte',alle.size,'Mindestabstand',min,'Blickrichtungen',alle.size*2,typen)

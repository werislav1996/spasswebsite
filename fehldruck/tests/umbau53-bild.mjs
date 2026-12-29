import assert from 'node:assert/strict'
import {probe} from './animationsprobe.mjs'
import {befehl} from '../umbau53.js'
const leer=()=>{}
let bilder=0
for(const [id,keys,name] of [
 ['pump',['bauForm'],'Schrotformer'],['aa12',['bauForm'],'Schrotformer'],
 ['m82',['bauMess','bauHybrid','bauSeite'],'Seitenvisier 45°'],
 ['intervention',['bauPlus','bauMess'],'Entfernungsmesser'],
 ['rifle',['bauStativ'],'Kantenstütze'],
 ...['m60','mg42','m2','mg34','pkm','lmg','rpd','m1919','mag58'].map(id=>[id,['bauGurt'],'Munitionsrucksack'])
]){
 const {s,w,b,g,draw}=probe(id)
 for(const key of keys)assert(befehl(s,g,key,leer),id+' '+key)
 for(const aim of [0,.25,.5,.75,1]){
  w.aim=aim
  s.t+=.25
  const before=structuredClone(g)
  draw()
  assert.deepEqual(before,g)
  b.updateWorldMatrix(true,true)
  let gefunden=false
  b.traverseVisible(o=>{
   if(o.name===name)gefunden=true
   assert(o.matrixWorld.elements.every(Number.isFinite),o.name)
  })
  assert(gefunden,id+' · '+name)
  if(id==='m82'&&aim===1){
   assert(Math.abs(b.rotation.z-Math.PI/4)<.01)
   const q=b.getObjectByName('Schrägmontage').getWorldPosition(new THREE.Vector3())
   assert(Math.hypot(q.x,q.y)<.005)
  }
  bilder++
 }
}
console.log('Feldteile · '+bilder+' Modellzustände und freie 45°-Achse')

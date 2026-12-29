// Modellproben am gebackenen Archivexemplar. Nur sichtbare Dreiecke
// zählen, ohne Tuschekante, Beschriftungsflächen und verdeckte Varianten.
import assert from 'node:assert/strict'
import {W,V} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
const {benchModel}=await import('../arms.js')
export function seite(id,teile={}){
 const g=Object.assign(W.makeGun(id),teile),b=benchModel(id,{},g.alt,false,g)
 const gruppen=getrennt(b)
 b.traverseVisible(q=>{
  if(q.geometry?.attributes.paint)assert(q.geometry.attributes.position.array.every(Number.isFinite),id+' · '+q.parent.name)
 })
 assert.equal(gruppen.length,1,id+' · '+gruppen.map(q=>q.name))
 const flaechen=[]
 b.traverseVisible(q=>{
  if(q.isMesh&&q.geometry.attributes.paint&&!q.material.defines?.INK)flaechen.push(q)
 })
 const strahl=new THREE.Raycaster()
 return (z,y,soll=true,seite=-1)=>{
  strahl.set(new V(200*seite,y,z),new V(-seite,0,0))
  const [treffer]=strahl.intersectObjects(flaechen,false)
  assert.equal(!!treffer,soll,id+' bei z='+z+', y='+y+' · '+treffer?.object.parent.name)
  return treffer?.point.x
 }
}

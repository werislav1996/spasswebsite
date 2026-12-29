// Dieselbe Uhr für Koffergehäuse, Visier und die neuen beweglichen Beschläge.
import assert from 'node:assert/strict'
import {probe,lokal,nah} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {teile33} from '../werkstatt-zubehoer.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {config,groups,validConfig} from '../ausruestung.js'
const {benchModel}=await import('../arms.js')

function sichtbar(b,name){
 let knoten
 b.traverseVisible(o=>{if(o.name===name)knoten=o})
 assert(knoten,b.name+' · '+name)
 return knoten
}
let faltungen=0,wechsel=0,kombis=0
for(const art of ['frei','kitmodern','kittaktik'])for(const barrel of ['standard','sdShort']){
 const c=entwurf('fmg9',null,art).config
 const p=probe('fmg9',60,{...c,zubehoer:'punkt',barrel,muzzle:'standard',akimbo:false})
 p.draw()
 const glas=sichtbar(p.b,'FMG · Versenkbügel')
 const hoehe=()=>new THREE.Vector3(0,21,0).applyQuaternion(glas.quaternion).y
 nah(hoehe(),21)
 p.step({inspect:true})
 const r=p.w.inspect
 assert(r)
 p.phase(r,.13)
 assert(hoehe()>0&&hoehe()<21,art+' · Falten')
 for(const t of [.32,.52]){
  p.phase(r,t)
  nah(hoehe(),0)
  if(art==='frei')nah(sichtbar(p.b,'Kofferschale links').position.y,-60)
  if(barrel==='sdShort')sichtbar(p.b,'SD-Lauf · SD Kurz')
 }
 p.phase(r,.76)
 assert(hoehe()>0&&hoehe()<21,art+' · Ausklappen')
 p.phase(r,1.05)
 nah(hoehe(),21)
 faltungen++
}
for(const [id,key,name] of [['g18','auflage','G18 · Handauflage'],['revolver','halter','Schnelllader · Lasche'],
 ['rhino','halter','Schnelllader · Lasche'],['nail','halter','Rollenhalter · Schnapper']]){
 const p=probe(id,60,{[id==='rhino'?'beschlag':'zubehoer']:key})
 p.draw()
 const arm=sichtbar(p.b,name)
 nah(arm.rotation.z,0)
 p.step({inspect:true})
 const r=p.w.inspect
 p.phase(r,.5)
 assert(Math.abs(arm.rotation.z)>.4,id)
 p.phase(r,1.1)
 nah(arm.rotation.z,0)
 if(key==='halter'&&id!=='nail'){
  const anzahl=()=>{
   let n=0
   p.b.traverseVisible(o=>{if(o.name==='Schnelllader · Patrone')n++})
   return n
  }
  for(const n of [6,2,0]){
   p.g.reserve=n
   p.draw()
   assert.equal(anzahl(),n,id)
  }
 }
}
for(const id of ['compact','rotation']){
 const optionen=groups({id,...config({id})}).find(o=>o.key==='magazine')
 for(const {value:magazine} of optionen.options){
  const p=probe(id,60,{magazine,zubehoer:teile33[id].zubehoer.value})
  p.fill(0)
  p.draw()
  const teil=sichtbar(p.b,'Zubehör · '+teile33[id].zubehoer.label)
  const start=lokal(teil,p.b)
  p.step({reload:true})
  const r=p.w.reload
  assert(r,id+' '+magazine)
  p.phase(r,.27)
  assert(lokal(teil,p.b).distanceTo(start)>5,id+' '+magazine+' absenken')
  p.phase(r,.55)
  assert(lokal(teil,p.b).distanceTo(start)>5,id+' '+magazine+' zuführen')
  p.phase(r,1.1)
  nah(lokal(teil,p.b).distanceTo(start),0)
  wechsel++
 }
}
for(const [id,teile] of Object.entries(teile33))for(const [k,{value,label}] of Object.entries(teile)){
 if(!['griff','boden','kappe','auflage','halter','trichter','oese'].includes(value)&&id!=='fmg9')continue
 for(const gehaeuse of ['none','kittaktik']){
  const za={...config({id}),gehaeuse,[k]:value}
  for(const c of [za,{...za,zubehoer:teile.zubehoer.value,beschlag:teile.beschlag.value}]){
   assert(validConfig({id},null,c))
   const b=benchModel(id,{config:c}),p=sichtbar(b,'Zubehör · '+label)
   assert.equal(getrennt(b).length,1,id+' '+gehaeuse+' '+label)
   assert(!new THREE.Box3().setFromObject(p).isEmpty(),id+' '+label)
   kombis++
  }
 }
}
console.log({faltungen,wechsel,kombis})

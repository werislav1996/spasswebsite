// node tests/werkstatt35.mjs · Die Einlagen bleiben auf der Kit-Schale,
// auch wenn der Spieler Schaft, Magazin oder Lichtmodul wechselt.
import assert from 'node:assert/strict'
import {probe,nah,lokal} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {kitDetails,kitIds} from '../werkstatt-kits.js'
import {ids32d,details32d} from '../werkstatt-32d.js'
import {anker35,details35,formen35,ids35} from '../werkstatt-35.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {groups,waehleTeil,validConfig,canLaser} from '../ausruestung.js'
const {benchModel}=await import('../arms.js')
assert.equal(ids35.length,33)
assert.equal(ids32d.length,24)
for(const id of ids32d){
 assert(!Object.hasOwn(details35,id),id+' doppelte Einlage')
 assert.equal(kitDetails[id],details32d[id],id+' Kit 3.2d')
}
assert.deepEqual(Object.keys(details35).sort(),[...ids35].sort())
assert.equal(new Set(ids35.map(id=>details35[id].options[1].label)).size,ids35.length)
assert.equal(kitIds.length,128)
assert.deepEqual(Object.keys(kitDetails).sort(),[...kitIds].sort())

function finde(teil,test){
 const liste=[]
 teil.traverseVisible(p=>{if(test(p))liste.push(p)})
 return liste
}
function stellung(el){
 el.updateMatrixWorld(true)
 return finde(el,o=>o.isGroup).map(q=>q.matrix.elements.slice())
}
function licht(p){
 const {b,id}=p
 const quelle=finde(b,q=>q.name==='Laserdiode'||q.name==='Taschenlampe')
 const detail=finde(b,o=>o.name.startsWith('Detail · '))[0]
 const teile=finde(detail,q=>q.isMesh&&q.geometry.attributes.paint&&!q.material.defines?.INK)
 for(const el of quelle){
  const start=el.localToWorld(new THREE.Vector3(0,0,el.name==='Taschenlampe'?-21:-4))
  const richtung=new THREE.Vector3(0,0,-1).transformDirection(el.matrixWorld)
  const hit=new THREE.Raycaster(start,richtung).intersectObjects(teile,false)[0]
  assert(!hit,id+' verdeckt '+el.name)
 }
 return quelle.length
}
let montagen=0,strahlen=0,bewegungen=0
for(const id of ids35){
 const plan=entwurf(id,null,'kittaktik')
 const c=plan.config,o=details35[id].options[1]
 assert.equal(c.detail,'plus',id)
 const vorher=structuredClone(plan)
 delete vorher.config.detail
 const profil=decodeProfiles({version:9,mods:{[id]:vorher}})
 assert.deepEqual(profil[id].config,{...c,detail:'standard'},id+' bisherige Einlage')
 const runter=waehleTeil({id,...c},'gehaeuse','kitmodern')
 assert.equal(runter.detail,'standard')
 assert(!validConfig({id},null,{...runter,detail:'plus'}))
 const reihen=groups({id,...c})
 const varianten=[c]
 for(const key of ['schaft','magazine']){
  const optionen=reihen.find(r=>r.key===key)?.options??[]
  for(const {value,disabled} of optionen){
   if(disabled||value===c[key])continue
   const neu=waehleTeil({id,...c},key,value)
   if(validConfig({id},null,neu))varianten.push(neu)
  }
 }
 for(const q of varianten){
  const m=benchModel(id,{config:q})
  assert.equal(m.children.length,q.akimbo?2:1,id+' Anzahl')
  for(const modell of m.children){
   assert.equal(finde(modell,k=>k.name==='Detail · '+o.label).length,1,id+' '+o.label)
   const inseln=getrennt(modell)
   assert.equal(inseln.length,1,[id,q.schaft,q.magazine,...inseln.map(o=>o.name)].join(' '))
   montagen++
  }
 }
 // Bei den alten Ständen werden keine Sonderteile stillschweigend montiert.
 const alt=benchModel(id,profil[id])
 assert.equal(finde(alt,k=>k.name.startsWith('Detail · ')).length,0)
 const p=probe(id,120,{...c,laser:canLaser(id,c.gehaeuse)?'combo':c.laser})
 p.draw()
 const teil=p.b.getObjectByName('Detail · '+o.label)
 assert(teil,id)
 const sitz=lokal(teil,p.b)
 nah(sitz.distanceTo(new THREE.Vector3(...anker35[id])),0)
 strahlen+=licht(p)
 const ursprung=stellung(teil)
 p.step({inspect:true})
 const blick=p.w.inspect
 p.phase(blick,.33)
 const pruefung=stellung(teil)
 assert.notDeepEqual(pruefung,ursprung,id+' Einlage bewegt sich nicht')
 p.draw()
 assert.deepEqual(stellung(teil),pruefung,id+' Drift')
 p.phase(blick,1.05)
 assert.deepEqual(stellung(teil),ursprung,id+' Rückkehr')
 bewegungen++
 if(id==='ksg'){
  p.g.ksg.rohre[1].length=2
  p.draw()
  for(let i=0;i<2;i++){
   const sichtbar=finde(teil,k=>k.name.startsWith('Sichtpatrone '+(i+1))).length
   assert.equal(sichtbar,Math.ceil(p.g.ksg.rohre[i].length*formen35[id][2]/p.cap),id+' Röhre '+i)
  }
 }else if(formen35[id][0]==='fenster'){
  for(const n of [p.cap,1,0]){
   p.fill(n);p.draw()
   const sichtbar=finde(teil,k=>k.name.startsWith('Sichtpatrone')).length
   assert.equal(sichtbar,Math.ceil(n*formen35[id][2]/p.cap),id+' Füllstand')
  }
 }
}
console.log({montagen,strahlen,bewegungen})

// node tests/werkstatt29d-bild.mjs
// Die Anbauteile gehören zur sichtbaren Hand und zum aktiven Gehäuse.
// Die Werkbank klont nur sichtbare Teile. Klone dürfen sich beim Rückbau
// oder beim Wechsel des Magazins am Original nicht mit verändern.
import assert from 'node:assert/strict'
import {probe,rig} from './animationsprobe.mjs'
import {groups,canLight,canLaser} from '../ausruestung.js'
import {kitIds} from '../werkstatt-kits.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {neuesModul,modul} from '../unterlauf.js'
const {benchModel}=await import('../arms.js')
const fehler=[]
let linien=0,paare=0,modelle=0
function sichtbar(b,test){
 const teile=[]
 b.traverseVisible(k=>{if(test(k))teile.push(k)})
 return teile
}
function eindeutig(b,name){
 const teile=sichtbar(b,o=>o.name===name)
 assert.equal(teile.length,1,b.name+' · '+name)
 return teile[0]
}
function schale(b,key){
 const teile=sichtbar(b,o=>o.userData.kit)
 assert.equal(teile.length,1,b.name)
 const q=teile[0]
 assert.equal(q.userData.kit,key)
 const hebel=eindeutig(q,'Kit-Riegel')
 assert.equal(hebel.parent.name,'Kit-Schieberführung')
 const netz=q.children.find(o=>o.geometry?.attributes.paint)
 assert(netz,b.name)
 assert(!sichtbar(b,o=>o.userData.build).length)
 return netz.geometry
}
function pruefeGlas(id,gehaeuse,optic){
 const p=probe(id,60,{gehaeuse,optic,laser:canLaser(id,gehaeuse)?'combo':canLight(id,gehaeuse)?'light':'none'})
 const name=[id,gehaeuse,optic].join(' ')
 p.w.aim=1
 p.draw()
 p.b.updateWorldMatrix(true,true)
 const glas=eindeutig(p.b,'Visierglas')
 const teile=sichtbar(p.b,q=>q.isMesh&&q.geometry.attributes.paint)
 const strahl=new THREE.Raycaster()
 strahl.setFromCamera({x:0,y:0},rig.camera)
 const hit=strahl.intersectObjects([glas,...teile])[0]
 if(hit?.object!==glas)fehler.push(name+' verdeckt von '+hit?.object.parent?.name)
 let teil=glas
 while(teil.parent!==p.b&&teil.parent.name!=='Visieraufnahme')teil=teil.parent
 const grenze=new THREE.Box3().setFromObject(teil)
 const innen=new Set()
 teil.traverse(k=>innen.add(k))
 if(!teile.some(q=>!innen.has(q)&&grenze.intersectsBox(new THREE.Box3().setFromObject(q))))fehler.push(name+' schwebt')
 linien++
}
// Jeder bewegte Beschlag braucht mindestens einen Berührungspunkt
// mit einem sichtbaren Teil ausserhalb seiner eigenen Gruppe.
function anschluss(b){
 b.updateWorldMatrix(true,true)
 const teile=sichtbar(b,o=>o.isMesh&&o.geometry.attributes.paint)
   .map(o=>[o,new THREE.Box3().setFromObject(o)])
 for(const p of sichtbar(b,o=>o.name.startsWith('Kit · ')||o.name==='Laser')){
  const eigene=new Set()
  p.traverse(o=>eigene.add(o))
  const rand=new THREE.Box3().setFromObject(p)
  assert(teile.some(([q,k])=>!eigene.has(q)&&rand.intersectsBox(k)),b.name+' · '+p.name+' schwebt')
 }
}
function anker(b,name,ziel){
 let o=eindeutig(b,'Kit · '+name)
 while(o&&o.name!==ziel)o=o.parent
 assert(o,b.name+' · '+name+' gehört an '+ziel)
}
for(const id of kitIds){
 let vorher
 for(const key of ['kitmodern','kittaktik']){
  const plan=entwurf(id,null,key),c=plan.config
  const p=probe(id,60,c)
  if(modul(c))p.g.under=neuesModul()
  p.draw()
  const geo=schale(p.b,key)
  assert(geo.attributes.position.count>400,id)
  if(vorher)assert.notDeepEqual(geo.attributes.position.array,vorher.attributes.position.array,id)
  vorher=geo
  const bild=benchModel(id,plan)
  assert.equal(bild.children.length,c.akimbo?2:1,id)
  for(const b of bild.children){
   schale(b,key)
   anschluss(b)
   if(id==='double'){
    anker(b,'Kippauflage','Kipplauf')
    anker(b,c.muzzle==='duplex'?'Geteilte Dämpferbrücke':'Doppelblende','Kipplauf')
   }
   if(id==='w1887'||id==='lever')anker(b,'Hebelschlaufe','Unterhebel')
   if(id==='pump'||id==='w1897')anker(b,'Pumpgriff',id==='pump'?'pump':'Pumpenschlitten')
   if(id==='dp27'||id==='lewis')anker(b,'Tellerschutz','Magazinkörper')
   if(id==='pkm'||id==='mg34'||id==='m1919')anker(b,'Deckelführung','Gehäusedeckel')
   if(id==='mg42')anker(b,'Deckelführung','Gurtdeckel')
   if(id==='m1911'||id==='p210')anker(b,'Schlittenwangen','slide')
  }
  if(c.akimbo){
   schale(rig.scene.getObjectByName(id+'-L'),key)
   paare++
  }
  for(const {value} of groups({id,gehaeuse:key}).find(q=>q.key==='optic')?.options??[]){
   if(['dot','holo','reflex','panorama','hybrid','twin','ring'].includes(value))pruefeGlas(id,key,value)
  }
  const serie=benchModel(id)
  assert.equal(sichtbar(serie,o=>o.name.startsWith('Kit')||o.userData.kit).length,0,id)
  schale(bild.children[0],key)
  modelle++
 }
}
assert.deepEqual(fehler,[])
assert.equal(modelle,240)
assert.equal(paare,9)
// Arsenal 112 ergänzt fünf Panorama- und drei Holovisiere je Kit-Stufe.
assert.equal(linien,664+2*(5+3))
console.log(modelle,'Kitschalen,',paare,'Akimbo-Entwürfe,',linien,'Sichtlinien mit jeweils verfügbarem Licht geprüft')

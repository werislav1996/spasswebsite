// Neue Sonderproben mit gültigen Katalogteilen. Die Zeit lässt sich
// in beiden Richtungen ändern, ohne das geladene Exemplar anzutasten.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {current,capacity} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {formen86,ids86,taktisch86,titel86,zusatzproben86} from '../werkstatt-86.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),kamera=werkstattkamera(rig,{low:true})
const hand=rig.scene.getObjectByName('Hand-L')
const gelenke=['Daumenkuppe','Abzugsfinger','Kleiner Finger'].map(n=>hand.getObjectByName(n))
let name,bild,aufbau=0,bilder=0,filme=0,mags=0,kits=0
const matrix=new THREE.Matrix4(),feld=new THREE.Frustum()
const gl={
 domElement:{width:940,height:521},compile(){},clearDepth(){},
 render(root,k){
  if(root.isScene||!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  matrix.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
  feld.setFromProjectionMatrix(matrix)
  let sichtbar=false
  root.traverseVisible(o=>{
   if(o.isMesh&&o.geometry.attributes.paint&&!sichtbar&&feld.intersectsObject(o))sichtbar=true
  })
  assert(sichtbar,name+' leeres Kamerabild')
  const runden=x=>Math.round(x*100000)
  const finger=gelenke.flatMap(o=>o.rotation.toArray().slice(0,3))
  assert([...matrix.elements,...finger].every(Number.isFinite),name)
  bild={kamera:matrix.elements.map(runden),finger:finger.map(runden)}
  bilder++
 }
}
const arten=process.argv.slice(2),titel=new Set(),griffe=new Set()
function test(id,c,teil,o){
 name=id+' '+teil+' '+o.name
 assert.equal(o.teil86,teil,name)
 assert(validConfig({id},null,c),name)
 const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
 assert(vorfuehrproben(g).includes(o),name)
 assert(titel86(id).includes(o.name),name)
 assert(treffer('Sonderprobe '+o.name).includes(id),name+' Suche')
 assert(!zusatzproben86({...g,akimbo:true}).length,name)
 const original=structuredClone({g,profil})
 const f=vorfuehrung(g,profil,o.art,o.wechsel),clip=f.ablauf()
 const marke=clip.marken.find(q=>q.art==='shot')
 if(o.art==='shot')assert(marke,name+' Schuss')
 function pose(t){
  bild=null
  kamera.bild(gl,f.zeige(t),0,clip,t,o.art,'detail',{...o,probe:o,zoom:100,haende:true})
  assert(bild,name)
  return bild
 }
 const start=pose(0),u=marke?marke.zeit+.038:f.dauer*.52,mitte=pose(u)
 pose(f.dauer*.74)
 pose(f.dauer)
 if(o.art==='reload')assert.equal(current(f.zeige(f.dauer).w).mag,capacity(g),name+' Füllstand')
 assert.deepEqual(pose(u),mitte,name+' Rücksprung')
 assert.notDeepEqual(start.kamera,mitte.kamera,name+' Kamerafahrt')
 if(o.art==='reload'||teil==='schale84'||teil==='offen84'||teil==='lang84')assert.notDeepEqual(start.finger,mitte.finger,name+' Fingerbewegung')
 if(id==='mp40'&&formen86[id].magazine[teil])griffe.add(mitte.finger.join(','))
 assert.deepEqual({g,profil},original,name+' Profil verändert')
 titel.add(o.name)
 filme++
}
for(const id of arten.length?arten:modelle){
 const basis={id,...config({id})}
 const rest=new Set(Object.keys(formen86[id]?.magazine??{}))
 for(const {value,disabled} of groups(basis).find(r=>r.key==='gehaeuse').options){
  if(disabled)continue
  const c=waehleTeil(basis,'gehaeuse',value),b={id,...c}
  aufbau++
  if(value!=='none')assert(vorfuehrproben(b).some(o=>!o.montage81),id+' '+value+' ohne Sonderprobe')
  const o=formen86[id]?.gehaeuse[value]
  if(o){
   test(id,c,value,o)
   if(value==='kittaktik')kits++
  }
  if(!rest.size)continue
  for(const m of groups(b).find(r=>r.key==='magazine')?.options??[]){
   if(m.disabled||!rest.has(m.value))continue
   const v=waehleTeil(b,'magazine',m.value)
   if(v.magazine!==m.value||v.gehaeuse!==value)continue
   test(id,v,m.value,formen86[id].magazine[m.value])
   rest.delete(m.value)
   mags++
  }
 }
 if(id==='mp40')assert.equal(griffe.size,4,'Fingerhaltung bei Bogen, Stange und den beiden Trommeln')
 assert(!rest.size,id+' fehlende Magazine '+[...rest])
}
console.log({modelle:ids86.length,aufbau,kits,mags,filme,bilder,titel:titel.size})
if(!arten.length){
 assert.equal(kits,Object.keys(taktisch86).length)
 assert.equal(kits,79)
 assert.equal(filme,200)
 assert.equal(titel.size,102)
 assert.equal(mags,107)
 assert.deepEqual(new Set(treffer('8.6')),new Set(ids86))
}

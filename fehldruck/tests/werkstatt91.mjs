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
import {formen91,ids91,titel91,zusatzproben91} from '../werkstatt-91.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),kamera=werkstattkamera(rig,{low:true})
const hand=rig.scene.getObjectByName('Hand-L')
const gelenke=['Daumenkuppe','Abzugsfinger','Kleiner Finger'].map(n=>hand.getObjectByName(n))
let name,bild,bilder=0,mags=0,serie=0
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
const arten=process.argv.slice(2),titel=new Set(),fahrten=new Set(),griffe=new Map()
function test(id,c,teil,o){
 name=id+' '+teil+' '+o.name
 assert.equal(o.teil91,teil,name)
 assert(!titel.has(o.name),name+' doppelter Titel')
 titel.add(o.name)
 const weg=JSON.stringify([o.ort,o.fahrt91.ziel,o.yaw,o.pitch,o.fahrt91.schwenk])
 assert(!fahrten.has(weg),name+' doppelte Kamerafahrt')
 fahrten.add(weg)
 assert(validConfig({id},null,c),name)
 const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
 assert(vorfuehrproben(g).includes(o),name)
 assert(titel91(id).includes(o.name),name)
 assert(treffer('Sonderprobe '+o.name).includes(id),name+' Suche')
 assert(!zusatzproben91({...g,akimbo:true}).length,name)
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
 // Mit derselben Grundwaffe müssen sich die Bauformen auch im
 // Handgelenk und an den Kuppen voneinander unterscheiden.
 if(o.art==='reload'&&teil!=='serie'&&['mp7','fg42','gletscher'].includes(id)){
  assert.notDeepEqual(start.finger,mitte.finger,name+' Fingerbewegung')
  const muster=mitte.finger.join(',')
  const halt=griffe.get(id)??new Set()
  assert(!halt.has(muster),name+' identische Fingerhaltung')
  halt.add(muster)
  griffe.set(id,halt)
 }
 assert.deepEqual({g,profil},original,name+' Profil verändert')
 if(teil==='serie')serie++
 else mags++
}
for(const id of arten.length?arten:modelle){
 const basis={id,...config({id})}
 const formen=formen91[id]??{}
 if(formen.serie)test(id,config(basis),'serie',formen.serie)
 const rest=new Set(Object.keys(formen).filter(m=>m!=='serie'))
 for(const {value,disabled} of groups(basis).find(r=>r.key==='gehaeuse').options){
  if(disabled||!rest.size)continue
  const b={id,...waehleTeil(basis,'gehaeuse',value)}
  for(const m of groups(b).find(r=>r.key==='magazine')?.options??[]){
   if(m.disabled||!rest.has(m.value))continue
   const c=waehleTeil(b,'magazine',m.value)
   if(c.magazine!==m.value||c.gehaeuse!==value)continue
   test(id,c,m.value,formen[m.value])
   rest.delete(m.value)
  }
 }
 assert(!rest.size,id+' fehlende Magazine '+[...rest])
}
console.log({modelle:ids91.length,serie,mags,bilder,titel:titel.size})
if(!arten.length){
 assert.equal(serie,125)
 assert.equal(mags,243)
 assert.equal(titel.size,368)
 assert.deepEqual(new Set(treffer('9.1')),new Set(ids91))
}

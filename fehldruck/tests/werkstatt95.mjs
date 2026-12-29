// Erst die zulässigen Kombinationen aus dem Katalog bilden, dann jede
// eigene Fahrt mit der Spielsimulation und beiden Handmodellen prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {canPair,config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {current,capacity} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {vorfuehrung,hz} from '../werkstatt-probe.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {abstand95,titel95} from '../werkstatt-95.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),options={low:true},kamera=werkstattkamera(rig,options)
const haende=['R','L'].map(k=>rig.scene.getObjectByName('Hand-'+k))
const gelenke=haende.map(h=>['Daumenkuppe','Mittelfinger','Kleiner Finger'].map(n=>h.getObjectByName(n)))
const feld=new THREE.Frustum(),matrix=new THREE.Matrix4()
const rund=x=>Math.round(1e6*x)
const titel=new Set()
let name,bild,bilder=0,aufbauten=0,rahmen=0,kombinationen=0,magazine=0
const arten={shot:0,reload:0,inspect:0}
const renderer={
 domElement:{width:920,height:520},compile(){},clearDepth(){},
 render(root,k){
  if(root.isScene||!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  matrix.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
  feld.setFromProjectionMatrix(matrix)
  let sichtbar=0
  for(const teil of root.children){
   if(!teil.visible||!teil.name.endsWith('-R')&&!teil.name.endsWith('-L')||teil.name.startsWith('Hand-'))continue
   let imBild=false
   teil.traverseVisible(o=>{
    if(!imBild&&o.isMesh&&o.geometry.attributes.paint&&feld.intersectsObject(o))imBild=true
   })
   if(imBild)sichtbar++
  }
  assert(sichtbar,name+' leeres Bild')
  const finger=gelenke.map(l=>l.flatMap(o=>o.rotation.toArray().slice(0,3).map(rund)))
  assert([...matrix.elements,...finger.flat()].every(Number.isFinite),name)
  bild={kamera:matrix.elements.map(rund),winkel:k.quaternion.toArray().map(rund),finger,sichtbar}
  bilder++
 }
}
function film(id,c,o){
 name=id+'/'+c.gehaeuse+'/'+o.name
 assert(!titel.has(o.name)&&treffer('Sonderprobe '+o.name).includes(id),name)
 titel.add(o.name)
 arten[o.art]++
 const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
 assert(g.akimbo&&g.gehaeuse===c.gehaeuse&&g.magazine===c.magazine,name)
 const original=structuredClone({g,profil})
 const f=vorfuehrung(g,profil,o.art,o.wechsel),clip=f.ablauf()
 function pose(u){
  const t=f.dauer*u,s=f.zeige(t)
  bild=null
  kamera.bild(renderer,s,0,clip,t,o.art,'paar',{...o,probe:o,dauer:f.dauer,zoom:100})
  assert(bild,name)
  return bild
 }
 const start=pose(0)
 assert(start.sichtbar>=2,name+' Paaransicht')
 let rechts=.23,links=.59
 if(o.art==='shot'){
  const folge=clip.marken.filter(m=>m.art==='shot'),takt=abstand95(g)
  assert.deepEqual(folge.map(m=>m.hand),takt<0?['L','R']:['R','L'],name)
  assert.equal(Math.round((folge[1].zeit-folge[0].zeit)*hz),Math.abs(takt),name)
  rechts=.23
  links=.69
 }else if(o.art==='reload'){
  const wechsel=clip.marken.filter(m=>['insert','shell','lock'].includes(m.art))
  assert(wechsel.some(m=>m.hand==='R')&&wechsel.some(m=>m.hand==='L'),name+' beide Hände')
  rechts=.265
  links=.744
 }
 const eins=pose(rechts),zwei=pose(links)
 assert.notDeepEqual(eins.winkel,zwei.winkel,name+' Kameraseite')
 if(o.art!=='shot')assert.notDeepEqual(eins.finger,zwei.finger,name+' Griffwechsel')
 const ende=current(f.zeige(f.dauer).w)
 if(o.art==='reload')assert.deepEqual([ende.mag,ende.left],[capacity(g),capacity(g)],name)
 assert.deepEqual(pose(rechts),eins,name+' Rücksprung')
 options.motion=true
 Object.assign(renderer.domElement,{width:360,height:740})
 assert.deepEqual(pose(links).winkel,pose(rechts).winkel,name+' ruhiger Blick')
 Object.assign(renderer.domElement,{width:920,height:520})
 options.motion=false
 assert.deepEqual({g,profil},original,name+' verändertes Profil')
}
const optionen=(g,key)=>groups(g).find(q=>q.key===key)?.options.filter(o=>!o.disabled)??[]
const auswahl=process.argv.length>2?process.argv.slice(2):modelle.filter(canPair)
for(const id of auswahl){
 const basis={id,...config({id})}
 const vorher=titel.size
 for(const {value:h} of optionen(basis,'gehaeuse')){
  const b=waehleTeil(basis,'gehaeuse',h),c=waehleTeil({id,...b},'akimbo',true)
  if(!c.akimbo||c.gehaeuse!==h||!validConfig(basis,null,c))continue
  aufbauten++
  const g={id,...c},liste=vorfuehrproben(g)
  assert(liste.some(o=>o.kamera==='paar'),id+' '+h)
  assert(!vorfuehrproben({...g,akimbo:false}).some(o=>o.teil95),id+' Einzelwaffe')
  for(const o of liste)if(o.teil95){
   assert.equal(o.teil95,h)
   film(id,c,o)
   rahmen++
  }
  for(const {value:m} of optionen(g,'magazine')){
   if(m==='standard')continue
   const neu=waehleTeil(g,'magazine',m)
   if(!neu.akimbo||neu.gehaeuse!==h||neu.magazine!==m||!validConfig(basis,null,neu))continue
   const p=vorfuehrproben({id,...neu})
   const o=p.find(q=>q.teil95===m&&q.magazin95&&q.kamera==='paar')
   assert(o&&!liste.some(q=>q.name===o.name),id+'/'+h+'/'+m)
   kombinationen++
   if(titel.has(o.name))continue
   film(id,neu,o)
   magazine++
  }
 }
 assert.equal(titel.size-vorher,titel95(id).length,id+' nicht erreichbare Filmtitel')
}
console.log({modelle:auswahl.length,aufbauten,rahmen,kombinationen,magazine,arten,bilder})
if(process.argv.length===2){
 assert.deepEqual([auswahl.length,aufbauten,rahmen,kombinationen,magazine],[43,353,261,1163,136])
 assert.equal(titel.size,397)
}

import {ids105} from '../werkstatt-105.js'
import {filmIds106,titel106} from '../werkstatt-proben106.js'
// Alle Akimbo-Gehäuse aus der tatsächlichen Teileauswahl ableiten.
// Den Handwechsel an den Ereignissen der Simulation und am Modell prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {canPair,config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {current,capacity} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {abstand92} from '../werkstatt-92.js'
import {ids99} from '../werkstatt-99.js'
import {ids100} from '../werkstatt-100.js'
import {ids101} from '../werkstatt-101.js'
import {rahmen96} from '../werkstatt-96.js'
import {rahmen90} from '../werkstatt-90.js'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),options={low:true},kamera=werkstattkamera(rig,options)
const haende=['R','L'].map(k=>rig.scene.getObjectByName('Hand-'+k))
const griffe=haende.map(h=>['Daumenkuppe','Mittelfinger','Kleiner Finger'].map(x=>h.getObjectByName(x)))
const fehler=new Set(),test=paarpruefung(fehler),feld=new THREE.Frustum(),matrix=new THREE.Matrix4()
let name,bild,bilder=0,paare=0,einzel=0,schuss=0,laden=0,pruefen=0
const titel=new Set()
const gl={
 domElement:{width:920,height:520},compile(){},clearDepth(){},
 render(root,k){
  if(root.isScene||!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  matrix.multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
  feld.setFromProjectionMatrix(matrix)
  let sichtbar=false
  root.traverseVisible(o=>{
   if(!sichtbar&&o.isMesh&&o.geometry.attributes.paint&&feld.intersectsObject(o))sichtbar=true
  })
  assert(sichtbar,name+' leeres Bild')
  const finger=griffe.map(l=>l.flatMap(o=>o.rotation.toArray().slice(0,3)))
  assert([...matrix.elements,...finger.flat()].every(Number.isFinite),name)
  bild={kamera:matrix.elements.map(x=>Math.round(x*1e6)),finger}
  bilder++
 }
}
function film(id,c,o){
 name=id+'/'+c.gehaeuse+'/'+o.name
 const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
 assert(!titel.has(o.name)&&treffer('Sonderprobe '+o.name).includes(id),name)
 titel.add(o.name)
 const original=structuredClone({g,profil})
 const f=vorfuehrung(g,profil,o.art,o.wechsel),clip=f.ablauf()
 function pose(t){
  const s=f.zeige(t)
  bild=null
  kamera.bild(gl,s,0,clip,t,o.art,o.kamera,{...o,probe:o,dauer:f.dauer,zoom:100,haende:true})
  assert(bild,name)
  if(c.akimbo){
   const [r,l]=rig.probe(gl,s,options)
   if(r.body.visible&&l.body.visible)test.inHand(r,l,name+'/'+t)
  }
  return bild
 }
 const start=pose(0)
 if(!c.akimbo)einzel++
 else if(o.art==='shot'){
  const folge=clip.marken.filter(m=>m.art==='shot')
  const takt=abstand92(id)
  assert.deepEqual(folge.map(m=>m.hand),takt<0?['L','R']:['R','L'],name)
  assert.equal(Math.round((folge[1].zeit-folge[0].zeit)*120),Math.abs(takt),name)
  for(const m of folge){
   const h=m.hand==='R'?0:1
   const jetzt=pose(m.zeit+.043)
   assert.notDeepEqual(jetzt.finger[h],start.finger[h],name+' Abzug '+m.hand)
   assert.notDeepEqual(jetzt.finger[0],jetzt.finger[1],name+' Griffdruck')
  }
  schuss++
 }else if(o.art==='reload'){
  const anfang=current(clip.anfang.w),ende=current(f.zeige(f.dauer).w)
  assert.deepEqual([anfang.mag,anfang.left,ende.mag,ende.left],[0,0,capacity(g),capacity(g)],name)
  laden++
 }else pruefen++
 const mitte=pose(.34*f.dauer)
 for(const u of [.12,.23,.47,.53,.68,.82,1])pose(f.dauer*u)
 assert.notDeepEqual(mitte.kamera,start.kamera,name)
 assert.deepEqual(pose(.34*f.dauer),mitte,name+' rückwärts')
 options.motion=true
 Object.assign(gl.domElement,{width:360,height:740})
 pose(.27*f.dauer)
 pose(.71*f.dauer)
 Object.assign(gl.domElement,{width:920,height:520})
 options.motion=false
 assert.deepEqual({g,profil},original,name)
}
// Dieselbe Kameraprüfung auch für die Teile der neueren Werkbank.
if(process.argv.includes('--106')){
 let teile=0,rahmen=0
 for(const id of new Set([...ids105,...filmIds106])){
  const b={id,...config({id})},titel=new Set(titel106(id))
  for(const {key,options} of groups(b))for(const {value,disabled} of options){
   if(disabled||!/(105|106|70|74|79|84|85)$/.test(value))continue
   const c=waehleTeil(b,key,value)
   if(c[key]!==value||!validConfig({id},null,c))continue
   const g=current(schiessstand(id,{[id]:{config:c}}).w)
   for(const o of vorfuehrproben(g)){
    if(o.teil105===value)rahmen++
    else if(o.teil106===value){teile++;titel.delete(o.name)}
    else continue
    film(id,c,o)
   }
  }
  assert.deepEqual([...titel],[],id)
 }
 console.log({teile,rahmen,bilder})
 assert.equal(rahmen,8)
 assert.equal(teile,107)
 process.exit(0)
}
if(process.argv.includes('--101')){
 const anzahl=[0,0,0]
 for(const id of new Set([...ids99,...ids100,...ids101])){
  const b={id,...config({id})}
  for(const {key,options} of groups(b))for(const {value,disabled} of options){
   if(disabled||(!/(100|101)$/.test(value)&&!(ids99.includes(id)&&key==='gehaeuse')))continue
   const c=waehleTeil(b,key,value)
   if(c[key]!==value||!validConfig({id},null,c))continue
   const g=current(schiessstand(id,{[id]:{config:c}}).w)
   for(const o of vorfuehrproben(g)){
    const j=[o.teil99,o.teil100,o.teil101].indexOf(value)
    if(j<0)continue
    anzahl[j]++
    film(id,c,o)
   }
  }
 }
 console.log({anzahl,bilder})
 assert.deepEqual(anzahl,[15,5,30])
 process.exit(0)
}
for(const id of modelle.filter(canPair)){
 const basis={id,...config({id})}
 for(const {value,disabled} of groups(basis).find(q=>q.key==='gehaeuse').options){
  if(disabled)continue
  const b=waehleTeil(basis,'gehaeuse',value),c=waehleTeil({id,...b},'akimbo',true)
  if(!c.akimbo||c.gehaeuse!==value||!validConfig(basis,null,c))continue
  const g=current(schiessstand(id,{[id]:{config:c}}).w)
  const proben=vorfuehrproben(g)
  assert(proben.length&&proben.every(q=>!q.teil90&&!q.teil91),id+'/'+value)
  for(const o of proben)if(o.teil92)film(id,c,o)
  paare++
 }
}
for(const [id,[wert]] of Object.entries({...rahmen90,...rahmen96})){
 const c=waehleTeil({id,...config({id})},'gehaeuse',wert)
 const o=vorfuehrproben({id,...c}).find(q=>(q.teil90??q.teil96)===wert)
 assert(o,id)
 film(id,c,o)
}
console.log({paare,einzel,schuss,laden,pruefen,bilder,achsen:test.achsen,fehler:fehler.size})
assert.deepEqual([...fehler].slice(0,24),[])
assert.deepEqual([paare,einzel,schuss,laden,pruefen],[352,14,43,33,16])

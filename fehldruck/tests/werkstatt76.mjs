// Titel, Zeitmarken und die tatsächlichen Kamerabilder gemeinsam prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,waehleTeil,groups} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,capacity} from '../weapons.js'
import {vorfuehrung,hz} from '../werkstatt-probe.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {ids76,proben76,handansicht76} from '../werkstatt-76.js'
import {magazine71} from '../werkstatt-71.js'
import {treffer} from '../werkstatt-suche.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const {Vector3,Frustum,Matrix4}=THREE
const rig=createArms({vorladen:false}),opt={low:true}
const kamera=werkstattkamera(rig,opt)
const links=rig.scene.getObjectByName('Hand-L'),rechts=rig.scene.getObjectByName('Hand-R')
const finger=[links,rechts].flatMap(h=>['Daumenkuppe','Abzugsfinger','Kleiner Finger'].map(k=>h.getObjectByName(k)))
const rund=x=>Math.round(x*1e5)
let schild,zeigen,lage,imBild,bilder=0,kameras=0,filme=0,inspektionen=0
const gl={
 domElement:{width:1060,height:550},compile(){},clearDepth(){},
 render(root,k){
  if(root.isScene||!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  assert.equal(root.getObjectByName('Hand-L')===links,zeigen,schild)
  assert.equal(root.getObjectByName('Hand-R')===rechts,zeigen,schild)
  const matrix=new Matrix4().multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
  const feld=new Frustum().setFromProjectionMatrix(matrix)
  let sichtbar=false
  root.traverseVisible(o=>{
   if(o.isMesh&&!sichtbar&&feld.intersectsObject(o))sichtbar=true
  })
  assert(sichtbar,schild+' leeres Bild')
  if(zeigen){
   for(const stoff of root.children.filter(o=>o.name==='Arbeitsärmel')){
    const ende=stoff.localToWorld(new Vector3(0,-.65,0)).project(k)
    assert(ende.y < -1,schild+' offenes Ärmelende')
   }
   if([links,rechts].some(h=>feld.containsPoint(h.getWorldPosition(new Vector3()))))imBild=true
  }
  const spur=finger.flatMap(q=>q.rotation.toArray().slice(0,3))
  const bild=matrix.toArray().map(rund)
  lage={bild,spur:spur.map(rund)}
  assert([...bild,...spur].every(Number.isFinite),schild)
  bilder++
 }}
function abspielen(g,p,probe){
 schild=g.id+' '+probe.art
 const film=vorfuehrung(g,p,probe.art,probe.wechsel),ablauf=film.ablauf()
 const stand=ablauf.anfang.w.slots[0]
 imBild=false
 function pose(t,haende=true){
  zeigen=haende
  lage=null
  kamera.bild(gl,film.zeige(t),0,ablauf,t,probe.art,'detail',{...probe,probe,haende,zoom:100})
  assert(lage,schild)
  return lage
 }
 assert(ablauf.marken.length,schild)
 const t=probe.art==='shot'?ablauf.marken.find(m=>m.art==='shot').zeit+.044:film.dauer*.47
 const start=pose(0),griff=pose(t)
 assert.deepEqual(pose(t,false),griff,schild+' Schalter bewegt die Kamera oder die Hand')
 pose(film.dauer*.63)
 pose(film.dauer)
 assert.deepEqual(pose(t),griff,schild+' Spulen')
 assert.notDeepEqual(start.spur,griff.spur,schild+' unbewegliche Finger')
 const ende=film.zeige(film.dauer).w.slots[0]
 if(probe.art==='inspect'){
  assert(imBild,schild+' beide Handballen ausserhalb des Ausschnitts')
  assert.notDeepEqual(start.bild,griff.bild,schild+' keine Kamerafahrt')
  assert.equal(ende.mag,stand.mag)
  inspektionen++
 }else if(probe.art==='shot'){
  assert.equal(ablauf.marken.filter(m=>m.art==='shot').length,3,schild)
  assert.equal(stand.mag,Math.floor(capacity(g)/2))
  assert.equal(ende.mag,stand.mag-3,schild)
 }else if(probe.art==='reload'){
  assert(ablauf.marken.some(m=>m.art==='halten'),schild)
  assert.equal(ende.mag,capacity(g))
 }
 filme++
}
const auswahl=process.argv.length>2?process.argv.slice(2):ids76
for(const id of auswahl){
 const o=proben76[id],basis={id,...config({id})}
 const magazin=magazine71[id]?.[0]
 assert(treffer('Sonderprobe '+o.name).includes(id),id+' Titel im Archiv')
 const p={config:magazin?waehleTeil(basis,'magazine',magazin):config({id})}
 if(magazin)assert(!vorfuehrproben(basis).includes(o),id+' ohne Sondermagazin')
 const g=current(schiessstand(id,{[id]:p}).w),vorher=structuredClone(g)
 assert(vorfuehrproben(g).includes(o),id+' Werkstatt')
 assert(!vorfuehrproben({...g,akimbo:true}).includes(o),id+' Paar')
 abspielen(g,p,o)
 assert.deepEqual(g,vorher,id+' Original verändert')
}
if(auswahl===ids76){
 assert.equal(inspektionen,12)
 assert.equal(filme,17)
 const id='g36c',basis={id,...config({id})}
 const p={config:waehleTeil(basis,'gehaeuse','kittaktik')}
 abspielen(current(schiessstand(id,{[id]:p}).w),p,{art:'install',yaw:-1.6,pitch:.23})
 for(const art of ['inspect','shot','reload','install','schaft','under']){
  assert(handansicht76(art,false)&&!handansicht76(art,true),art)
  kameras++
 }
 assert(!handansicht76('aim',false))
}
// Auch während der Verschluss- und der Kitprüfung darf die linke Hand
// das frei bewegte Beil nicht loslassen.
let griffe=0
if(auswahl.includes('tomahawk')){
 const id='tomahawk',basis={id,...config({id})},soll=new Vector3(-3,-34,0)
 for(const {value,disabled} of groups(basis).find(q=>q.key==='gehaeuse').options){
  if(disabled)continue
  const p={config:waehleTeil(basis,'gehaeuse',value)}
  const g=current(schiessstand(id,{[id]:p}).w),f=vorfuehrung(g,p,'inspect')
  for(let i=0;i<=Math.ceil(f.dauer*hz);i++){
   const [a]=rig.probe(gl,f.zeige(i/hz),opt)
   const pos=a.neu.beil.worldToLocal(links.getWorldPosition(new Vector3()))
   assert(pos.distanceTo(soll)<.001,value+' Tomahawk '+i+' '+pos.toArray())
   griffe++
  }
 }
 assert(griffe)
}
kamera.leeren()
console.log({filme,inspektionen,bilder,kameras,griffe})

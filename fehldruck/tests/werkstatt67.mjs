// Gemeinsame Detailkamera, Handwechsel, getrennte Schussachsen und Spulen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,waehleTeil,canPair} from '../ausruestung.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {laufspitze} from '../muendungsbild.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const {Vector3,Raycaster}=THREE
const rig=createArms({vorladen:false}),kamera=werkstattkamera(rig,{low:true})
const blick={yaw:-2.52,pitch:.26,zoom:100},fehler=[]
const punkt=new Vector3(),strahl=new Raycaster()
let bild,teile,nummer=0,achsen=0,filme=0
const renderer={domElement:{width:816,height:480},compile(){},clearDepth(){},
 render(root,k){
  if(root.isScene||!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  root.updateMatrixWorld(true)
  const stoff=root.children.filter(m=>m.name==='Arbeitsärmel')
  assert.equal(stoff.length,2)
  for(const arm of stoff){
   const ende=arm.localToWorld(punkt.set(0,-.65,0)).project(k)
   assert(ende.y < -1,'Offenes Ärmelende im Kamerabild')
  }
  bild=k
  teile=root
 }}
const paare=modelle.filter(canPair)
assert.equal(paare.length,43)
assert.deepEqual(treffer('6.7'),paare)
assert.deepEqual(treffer('Paarkamera'),paare)
for(const id of process.argv.length>2?process.argv.slice(2):paare){
 const p={config:waehleTeil({id,...config({id})},'akimbo',true)}
 const g=current(schiessstand(id,{[id]:p}).w)
 assert(g.akimbo,id)
 for(const art of ['reload','shot','inspect','aim']){
  const f=vorfuehrung(g,p,art),ablauf=f.ablauf()
  filme++
  function pruefe(t){
   const s=f.zeige(t),key=[id,art,t].join('/')
   bild=null
   kamera.bild(renderer,s,0,ablauf,t,art,'paar',blick)
   assert(bild&&teile.getObjectByName('Hand-L')&&teile.getObjectByName('Hand-R'),key)
   const waffen=['R','L'].map(h=>teile.getObjectByName(id+'-'+h))
   assert(waffen.every(Boolean)&&waffen.some(o=>o.visible),key)
   for(const [i,obj] of waffen.entries()){
    if(!obj.visible)continue
    const innen=obj.getWorldPosition(punkt).project(bild)
    if(!innen.toArray().every(Number.isFinite))fehler.push([key,'Position'])
    // Einholstern darf aus dem Bild laufen. Der aktive Griff bleibt sichtbar.
    if(obj.position.y>-300&&Math.max(Math.abs(innen.x),Math.abs(innen.y))>1)fehler.push([key,'Griff',i])
    const andere=waffen[1-i]
    if(!andere.visible)continue
    const ziel=[]
    andere.traverseVisible(m=>{
     if(m.geometry?.attributes.paint&&!m.material.defines?.INK)ziel.push(m)
    })
    const p=obj.localToWorld(laufspitze(modelleImBild[i]))
    strahl.set(p,obj.getWorldDirection(punkt).negate())
    if(strahl.intersectObjects(ziel,false).length)fehler.push([key,'Schussachse',i])
    achsen++
   }
   nummer++
   return [...bild.projectionMatrix.elements,...bild.matrixWorld.elements].map(v=>Math.round(v*1e6))
  }
  const modelleImBild=rig.probe(renderer,ablauf.anfang,{low:true})
  for(const [width,height] of [[816,480],[360,315]]){
   Object.assign(renderer.domElement,{width,height})
   pruefe(0)
   const vorher=pruefe(.31*f.dauer)
   for(const k of [.49,.58,.79,1])pruefe(k*f.dauer)
   assert.deepEqual(pruefe(.31*f.dauer),vorher,id+' '+art+' Spulen')
  }
 }
}
kamera.leeren()
console.log({filme,bilder:nummer,achsen,fehler:fehler.slice(0,10)})
assert.deepEqual(fehler,[])

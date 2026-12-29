// node tests/werkstatt60-bild.mjs [Modell ...]
import assert from 'node:assert/strict'
import {rahmen56} from '../werkstatt-56.js'
import {rahmen61} from '../werkstatt-61.js'
import {proben60} from '../werkstatt-60.js'
import {waehleTeil,config} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import './swiss-three.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),opt={low:true},kamera=werkstattkamera(rig,opt)
const hand=rig.scene.getObjectByName('Hand-L')
const finger=hand.getObjectByName('Kleiner Finger').getObjectByName('Fingerkuppe')
const fehler=[],rahmen={...rahmen56,...rahmen61}
let label,bilder=0,filme=0,griffe=0,matrix,mitHand
const renderer={
 domElement:{width:820,height:640},clearDepth(){},compile(){},
 render(szene,k){
  if(szene.isScene||!k.isOrthographicCamera)return
  mitHand=szene.getObjectByName('Hand-L')===hand
  k.updateMatrixWorld()
  matrix=k.projectionMatrix.clone().multiply(k.matrixWorldInverse)
  const feld=new THREE.Frustum().setFromProjectionMatrix(matrix)
  let sichtbar=false
  szene.traverseVisible(o=>{if(o.isMesh&&!sichtbar&&feld.intersectsObject(o))sichtbar=true})
  if(!sichtbar)fehler.push(label+' leer')
  bilder++
 }
}
const auswahl=process.argv.slice(2)
for(const id of auswahl.length?auswahl:Object.keys(proben60)){
 for(const [key,o] of Object.entries(proben60[id])){
  label=id+' '+key
  const mitGriff=o.art==='reload'||key===rahmen[id]?.[0]
  const p={variant:'',config:waehleTeil({id,...config({id})},'gehaeuse',key)}
  const g=current(schiessstand(id,{[id]:p}).w)
  assert.equal(g.gehaeuse,key,label)
  const f=vorfuehrung(g,p,o.art,o.wechsel),a=f.ablauf()
  const pose=t=>{
   const s=f.zeige(t)
   const [b]=rig.probe(renderer,s,opt)
   assert.equal(b.rahmenAktiv,b.rahmen[key],label+' Auswahl')
   kamera.bild(renderer,s,0,a,t,o.art,'detail',{...o,probe:o,zoom:100})
   assert.equal(mitHand,mitGriff,label+' Griffkamera')
   return [matrix.toArray(),hand.position.toArray(),finger.rotation.y,b.spare?.position.toArray()].flat().filter(x=>x!=null).map(x=>Math.round(x*1e6))
  }
  const t=o.art==='shot'?(a.marken.find(q=>q.art==='shot')?.zeit??.15)+.027:o.art==='inspect'?f.dauer*.43:f.dauer*.45
  const start=pose(0),mitte=pose(t)
  pose(f.dauer)
  if(!start.every(Number.isFinite)||!mitte.every(Number.isFinite))fehler.push(label+' Pose')
  if(mitGriff){
   if(JSON.stringify(start)===JSON.stringify(mitte))fehler.push(label+' unbewegt')
   if(JSON.stringify(mitte)!==JSON.stringify(pose(t)))fehler.push(label+' Spulen')
   griffe++
  }
  filme++
 }
}
if(!auswahl.length){assert.equal(filme,325);assert.equal(griffe,123)}
assert.deepEqual(fehler,[])
console.log({filme,bilder,griffe})

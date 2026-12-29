// Die Sonderfahrten müssen am selben Modell funktionieren wie die
// normale Montage, auch nach einem Sprung über beide Rastpunkte.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,waehleTeil,groups} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,capacity} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {vorfuehrproben} from '../werkstatt-sonderprobe.js'
import {ids81,proben81,kasten81,titel81,zusatzproben81} from '../werkstatt-81.js'
import {magazine75} from '../werkstatt-75.js'
import {magazine80} from '../werkstatt-80.js'
import {treffer} from '../werkstatt-suche.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),kamera=werkstattkamera(rig,{low:true})
const links=rig.scene.getObjectByName('Hand-L')
const finger=['Daumenkuppe','Abzugsfinger','Kleiner Finger'].map(k=>links.getObjectByName(k))
let filmname,bild,flug,bilder=0,filme=0,montagen=0
const gl={
 domElement:{width:960,height:520},compile(){},clearDepth(){},
 render(root,k){
  if(root.isScene){
   const granate=root.getObjectByName('Mörsergranate im Flug')
   if(granate?.visible)flug=granate.position.clone()
   return
  }
  if(!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  const matrix=new THREE.Matrix4().multiplyMatrices(k.projectionMatrix,k.matrixWorldInverse)
  const feld=new THREE.Frustum().setFromProjectionMatrix(matrix)
  let sichtbar=false
  root.traverseVisible(o=>{
   if(o.isMesh&&!sichtbar&&feld.intersectsObject(o))sichtbar=true
  })
  assert(sichtbar,filmname+' leeres Bild')
  const spur=finger.flatMap(q=>q.rotation.toArray().slice(0,3))
  const kamera=matrix.toArray()
  assert([...kamera,...spur].every(Number.isFinite),filmname)
  const rund=x=>Math.round(x*1e5)
  bild={kamera:kamera.map(rund),finger:spur.map(rund)}
  bilder++
 }
}
function pruefe(id,teile,wahl){
 const p={config:config({id})}
 for(const [k,wert] of Object.entries(teile))p.config=waehleTeil({id,...p.config},k,wert)
 const g=current(schiessstand(id,{[id]:p}).w)
 for(const [k,wert] of Object.entries(teile))assert.equal(g[k],wert,id+' '+k)
 const o=typeof wahl==='string'?zusatzproben81(g).find(q=>q.montage81===wahl):wahl
 assert(o,id+' '+wahl)
 filmname=id+' '+o.name
 assert(vorfuehrproben(g).includes(o),filmname)
 assert(!vorfuehrproben({...g,akimbo:true}).includes(o),filmname)
 assert(treffer('Sonderprobe '+o.name).includes(id),filmname)
 const original=structuredClone({g,p})
 const f=vorfuehrung(g,p,o.art,o.wechsel),clip=f.ablauf(),namen=clip.marken.map(m=>m.art)
 function pose(zeit){
  bild=null
  kamera.bild(gl,f.zeige(zeit),0,clip,zeit,o.art,'detail',{...o,probe:o,haende:true,zoom:100})
  assert(bild,filmname)
  return bild
 }
 const t=o.art==='shot'?clip.marken.find(m=>m.art==='shot').zeit+.036:
  o.art==='install'?clip.marken.find(m=>m.art==='lock').zeit*.74:o.art==='schaft'?.34:f.dauer*.51
 if(id==='mortar'){
  const schuss=clip.marken.find(m=>m.art==='shot').zeit
  pose(schuss+.009)
  const von=flug
  pose(schuss+.019)
  assert(Math.abs(von.distanceTo(flug)-270)<2,'Geschwindigkeit der Granate')
  pose(schuss+.009)
  assert.deepEqual(von,flug,'Granate beim Zurückspulen')
 }
 const start=pose(0),griff=pose(t)
 pose(f.dauer*.68)
 pose(f.dauer)
 assert.deepEqual(pose(t),griff,filmname+' Spulen')
 assert.notDeepEqual(griff.kamera,start.kamera,filmname+' Kamerafahrt')
 if(o.montage81){
  assert.notDeepEqual(griff.finger,start.finger,filmname+' Griff')
  assert.equal(namen.filter(k=>k==='lock').length,2,filmname)
  if(o.art==='install'){
   assert.deepEqual(namen,['abnehmen81','lock','einsetzen81','lock'],filmname)
   const halb=f.zeige(clip.marken[2].zeit-.04).w
   assert(!halb.install,filmname)
   assert.equal(current(halb)[wahl],wahl==='barrel'?'standard':'none',filmname)
  }
  const ende=f.zeige(f.dauer).w
  assert(!ende.install,filmname)
  assert.deepEqual(config(current(ende)),config(g),filmname)
  montagen++
 }else if(o.art==='shot'){
  assert.equal(namen.filter(k=>k==='shot').length,o.wechsel==='folge76'?3:1,filmname)
 }else{
  const ende=current(f.zeige(f.dauer).w)
  assert.equal(ende.mag,capacity(g),filmname)
 }
 assert.deepEqual({g,p},original,filmname+' Original verändert')
 filme++
}
assert.equal(ids81.length,142)
for(const id of ids81){
 const basis={id,...config({id})}
 const option=groups(basis).find(q=>q.key==='gehaeuse').options.find(o=>o.value!=='none'&&!o.disabled)
 const g={id,...waehleTeil(basis,'gehaeuse',option.value)}
 const o=zusatzproben81(g).find(p=>p.montage81==='gehaeuse')
 assert(o&&titel81(id).includes(o.name),id)
}
for(const [liste,magazine] of [[proben81,magazine75],[kasten81,magazine80]]){
 for(const [id,o] of Object.entries(liste)){
  const magazin=magazine[id]?.[0]
  if(magazin)assert(!vorfuehrproben({id,...config({id})}).includes(o),id)
  pruefe(id,magazin?{magazine:magazin}:{},o)
 }
}
for(const id of ['m1918','thompson']){
 const teile={gehaeuse:'heck80',magazine:magazine80[id][0]}
 pruefe(id,teile,kasten81[id])
 pruefe(id,teile,'gehaeuse')
}
for(const [id,teile] of [
 ['pistol',{gehaeuse:'frei29',barrel:'long',slide:'extended'}],
 ['m95',{gehaeuse:'gitter80',barrel:'bund79'}],
 ['g11',{gehaeuse:'kittaktik',barrel:'kanal79'}],
 ['fmg9',{gehaeuse:'falte80',schaft:'none',barrel:'flach79'}]
])for(const k of ['gehaeuse','barrel'])pruefe(id,teile,k)
pruefe('pistol',{barrel:'short'},'barrel')
pruefe('fmg9',{schaft:'falt79'},'schaft')
pruefe('mp40',{schaft:'wire'},'schaft')
pruefe('xm25',{schaft:'telescopic'},'schaft')
kamera.leeren()
console.log({filme,bilder,montagen})

// Vergleich am selben Modell und derselben Zeit. Ein Wechsel der
// Ausstattung darf beim Zurückspulen keinen Restwinkel hinterlassen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,waehleTeil,validConfig} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),gl={domElement:{width:390,height:844},compile(){}}
const hand=rig.scene.getObjectByName('Hand-R')
const id='g28'
function auswahl(key,value,art){
 const c=waehleTeil({id,...config({id})},key,value)
 assert.equal(c[key],value)
 assert(validConfig({id},null,c),value)
 const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
 const f=vorfuehrung(g,profil,art)
 const t=art==='shot'?f.ablauf().marken.find(m=>m.art==='shot').zeit+.052:f.dauer*.48
 function bild(zeit){
  const [a]=rig.probe(gl,f.zeige(zeit),{mobile:true,low:true})
  const finger=[]
  hand.traverseVisible(o=>{if(!o.isMesh)finger.push(o.rotation.x,o.rotation.y,o.rotation.z)})
  const rumpf=[...a.body.position.toArray(),...a.body.quaternion.toArray()]
  assert(finger.length&&[...finger,...rumpf].every(Number.isFinite))
  return {finger,rumpf}
 }
 const start=bild(0),pose=bild(t)
 bild(f.dauer)
 assert.deepEqual(bild(t),pose,value)
 const punkt=key==='grip'?'finger':'rumpf'
 return pose[punkt].map((v,i)=>Math.round((key==='grip'?v:v-start[punkt][i])*1e6)).join()
}
function vergleich(key,werte,art){
 const posen=new Set(werte.map(w=>auswahl(key,w,art)))
 assert.equal(posen.size,werte.length,key)
 console.log(key,art,posen.size)
}
vergleich('grip',['factory','contour','rubber','steep','struktur','skeleton','target'],'shot')
vergleich('schaft',['precision','none','stumpf','strebe101'],'shot')
vergleich('gehaeuse',['none','kurzrahmen','bullpup'],'inspect')
vergleich('barrel',['short','standard','precision','bund101'],'shot')
vergleich('magazine',['standard','twin'],'inspect')
vergleich('vorderschaft',['standard','steg'],'inspect')

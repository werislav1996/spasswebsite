// node tests/werkstatt65.mjs
// Die Prüfung durchläuft beide Seiten der echten Nachladeuhr. Eine
// Gehäuseprobe kann am Schacht, an der Klappe oder an der Patrone liegen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,waehleTeil,canPair} from '../ausruestung.js'
import {modelle} from '../werkstatt-suche.js'
import {proben60} from '../werkstatt-60.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {current} from '../weapons.js'
import {schiessstand} from '../progress.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const bild=(f,t)=>rig.probe(renderer,f.zeige(t),{low:true})
const hand=h=>rig.scene.getObjectByName('Hand-'+h)
const links=hand('L'),rechts=hand('R')
const finger=h=>['Daumenkuppe','Abzugsfinger','Kleiner Finger'].flatMap(k=>h.getObjectByName(k).rotation.toArray().slice(0,3))
const rund=x=>Math.round(x*1e6)
function film(id,wahl,art='reload',wechsel='leer'){
 const p={config:waehleTeil({id,...config({id})},...wahl)}
 const g=current(schiessstand(id,{[id]:p}).w)
 return vorfuehrung(g,p,art,wechsel)
}
let griffe=0,paare=0,einsetzen=0
for(const [id,formen] of Object.entries(proben60)){
 for(const [key,q] of Object.entries(formen)){
  if(q.art!=='reload')continue
  assert(q.haende60,id+' '+key)
  const f=film(id,['gehaeuse',key],q.art,q.wechsel)
  bild(f,0)
  const ruhe=finger(links)
  bild(f,.44*f.dauer)
  assert.notDeepEqual(finger(links),ruhe,id+' '+key+' Finger')
  assert(finger(links).every(Number.isFinite),id+' '+key)
  griffe++
 }
}
assert.equal(griffe,111)
for(const id of modelle.filter(canPair)){
 const f=film(id,['akimbo',true])
 const s=f.zeige(.025),r=s.w.reload
 assert.equal(r.hands.length,2,id)
 let start=r.start-s.t+.025
 for(const [i,h] of r.hands.entries()){
  const d=r.dauern?.[i]??r.duration/2
  const frei=h==='L'?rechts:links
  const index=h==='L'?1:0
  function pose(t){
   const beide=bild(f,t),aktiv=beide[index].body
   assert(aktiv.visible&&!beide[1-index].body.visible,id+' '+h+' Holster')
   const daten=[...aktiv.position.toArray(),...frei.position.toArray(),...finger(frei)]
   assert(daten.every(Number.isFinite),id+' '+h)
   return daten.map(rund)
  }
  const t=start+d*.47,uebergabe=pose(t)
  pose(start+d*.69)
  assert.deepEqual(pose(t),uebergabe,id+' '+h+' Spulen')
  start+=d
 }
 // Im Griff sitzende und lange Kästen dürfen auch in der linken
 // Pistole nur auf der Seite der freien Hand angefasst werden.
 for(const m of f.ablauf().marken){
  if(m.art!=='insert')continue
  const linksAktiv=m.hand==='L'
  const a=bild(f,m.zeit)[linksAktiv?1:0]
  if(!a.mag)continue
  const teil=a.spare.visible?a.spare:a.mag
  const ort=teil.worldToLocal((linksAktiv?rechts:links).getWorldPosition(new THREE.Vector3()))
  assert(teil.visible&&ort.x*a.side<0,id+' '+m.hand+' Griffseite')
  const [x,y,z]=a.magHold
  const distanz=ort.distanceTo(new THREE.Vector3(-a.side*Math.abs(x),y,z))
  assert(distanz<20,id+' '+m.hand+' Magazinabstand '+distanz)
  einsetzen++
 }
 const ende=bild(f,f.dauer)
 assert(ende.every(a=>a.body.visible),id+' Rückkehr')
 paare++
}
assert.equal(paare,43)
assert.equal(einsetzen,58)

// Einzelpatronen lösen für jeden Hub einen eigenen Fingerdruck aus.
const pumpe=film('pump',['gehaeuse','langrahmen'])
const marken=pumpe.ablauf().marken.filter(m=>m.art==='shell')
assert(marken.length>1)
for(const {zeit} of marken){
 bild(pumpe,zeit)
 const fest=links.getObjectByName('Abzugsfinger').rotation.y
 bild(pumpe,zeit+.08)
 assert(fest>links.getObjectByName('Abzugsfinger').rotation.y,'Patrone '+zeit)
}
// Beide Kästen werden während der Drehung in einer Hand gehalten.
for(const id of ['pistol','mp','carbine']){
 const f=film(id,['magazine','standard'],'reload','taktisch')
 const [a]=bild(f,f.ablauf().marken.find(m=>m.art==='insert').zeit)
 const h=links.getWorldPosition(new THREE.Vector3())
 for(const q of [a.mag,a.spare]){
  assert(q.visible,id+' Teilwechsel')
  const d=h.distanceTo(q.localToWorld(new THREE.Vector3(...a.magHold)))
  assert(d<30,id+' Abstand '+d)
 }
}
const magazine=['standard','long','clear','drum']
for(const art of ['reload','inspect','shot']){
 const spuren=new Set()
 for(const magazin of magazine){
  const f=film('pistol',['magazine',magazin],art)
  const [a]=bild(f,art==='shot'?f.ablauf().marken.find(m=>m.art==='shot').zeit+.027:.42*f.dauer)
  const spur=[...a.body.rotation.toArray().slice(0,3),...finger(links)]
  assert(spur.every(Number.isFinite),magazin)
  spuren.add(spur.map(rund).join())
 }
 assert.equal(spuren.size,magazine.length,art)
}
console.log({griffe,paare,einsetzen,patronen:marken.length,magazine:magazine.length})

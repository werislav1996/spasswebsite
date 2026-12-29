// Arbeit pro Bild zählen, unabhängig von Taktfrequenz und GPU.
// Ein vollständiger Durchlauf muss nach einem Variantenwechsel genau
// dieselben sichtbaren Matrizen wie der verkürzte Durchlauf liefern.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:390,height:640},compile(){}}
const proto=THREE.Object3D.prototype,original=proto.updateMatrixWorld
let voll=0,vorher=0,stand82=0,aktiv=0,bilder=0,berechnungen=0
function messen(a){
 const wurzel=a.body,auswahl=[]
 wurzel.traverse(o=>{
  if(Object.hasOwn(o,'updateMatrixWorld'))auswahl.push([o,o.updateMatrixWorld])
 })
 assert(auswahl.length>0,a.id)
 berechnungen=0
 wurzel.updateMatrixWorld(true)
 aktiv+=berechnungen
 const lage=[]
 wurzel.traverseVisible(o=>lage.push([o,o.matrixWorld.clone()]))
 try{
  // Dieselben Modelle zunächst mit der Optimierung aus 7.2 bis 7.7
  // messen. So verfälschen die neuen Bauformen den Vergleich nicht.
  const alt=new Set(Object.values(a.supports??{}))
  for(const t of [a.feeder,a.spareFeeder])for(const p of Object.values(t??{}))alt.add(p.mag)
  const bis82=new Set([...alt,a.laser,a.can,a.port])
  for(const sammlung of [a.schulter,a.laeufe,a.koepfe]){
   for(const o of Object.values(sammlung??{}))bis82.add(o)
  }
  for(const o of Object.values(a.sights??{}))bis82.add(o?.g)
  for(const [o] of auswahl)if(!bis82.has(o))delete o.updateMatrixWorld
  berechnungen=0
  wurzel.updateMatrixWorld(true)
  stand82+=berechnungen
  for(const [o] of auswahl)if(!alt.has(o))delete o.updateMatrixWorld
  berechnungen=0
  wurzel.updateMatrixWorld(true)
  vorher+=berechnungen
  for(const [o] of auswahl)delete o.updateMatrixWorld
  berechnungen=0
  wurzel.updateMatrixWorld(true)
  voll+=berechnungen
  for(const [o,pose] of lage)assert(o.matrixWorld.equals(pose),a.id+' '+o.name)
 }finally{
  for(const [o,fn] of auswahl)o.updateMatrixWorld=fn
 }
 bilder++
}
const ids=['g36c','carbine','calico','dp27','lewis','bren','g11','xm25','pistol','scar','mp9','striker','six12','m1918','thompson','m95','m92','fmg9']
try{
 proto.updateMatrixWorld=function(force){
  berechnungen++
  original.call(this,force)
 }
 for(const id of ids){
  const basis={id,...config({id})}
  // Jede am selben Modell betrachtete Aufnahme verbleibt im Cache.
  // Beim Rückwechsel muss die neu sichtbare Form exakt stimmen.
  const wahl=groups(basis).find(q=>q.key==='gehaeuse').options.filter(o=>!o.disabled)
  for(const {value} of [...wahl,...wahl.slice().reverse()]){
   let c=waehleTeil(basis,'gehaeuse',value)
   const vorne=groups({id,...c}).find(q=>q.key==='vorderschaft')?.options.filter(o=>!o.disabled)
   if(vorne?.length)c=waehleTeil({id,...c},'vorderschaft',vorne[wahl.findIndex(o=>o.value===value)%vorne.length].value)
   assert(validConfig(basis,null,c))
   const s=schiessstand(id,{[id]:{config:c}})
   const [a]=rig.probe(renderer,s,{low:true,mobile:true})
   messen(a)
  }
  for(const {value} of groups(basis).find(q=>q.key==='magazine').options){
   const c=waehleTeil(basis,'magazine',value)
   if(!validConfig(basis,null,c))continue
   const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
   const f=vorfuehrung(g,profil,'reload','taktisch')
   for(const u of [0,.48,.68,1,.48]){
    const [a]=rig.probe(renderer,f.zeige(f.dauer*u),{low:true,mobile:true})
    messen(a)
   }
  }
 }
}finally{proto.updateMatrixWorld=original}
console.log({modelle:ids.length,bilder,voll,vorher,stand82,aktiv,gegen82:(100*(1-aktiv/stand82)).toFixed(1)+' %',gegen77:(100*(1-aktiv/vorher)).toFixed(1)+' %',ersparnis:(100*(1-aktiv/voll)).toFixed(1)+' %'})
assert(aktiv<stand82&&aktiv<vorher*.9&&aktiv<voll*.8&&bilder>200)

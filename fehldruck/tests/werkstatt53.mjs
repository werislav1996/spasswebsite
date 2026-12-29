// Dieselben Feldbefehle wie im Einsatz. Zwei gleichartige Waffen in
// benachbarten Koffern müssen ihre eigenen Sichtteile behalten.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {befehle,befehl,uebertrageFeld53,zweibein58} from '../umbau53.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {mp43Abstand} from '../arms-punkte.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const {modellnummer,abgelegt}=await import('../actors.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const sichtbar=(bild,name)=>{
 let ja=false
 bild.traverseVisible(o=>{if(o.name===name)ja=true})
 return ja
}
const namen={bauStativ:'Kantenstütze',bauMess:'Entfernungsmesser',bauSeite:'Seitenvisier 45°',bauGurt:'Munitionsrucksack',bauForm:'Schrotformer'}
const count={},pruefe=(s,g,k)=>befehle(s,g).some(o=>o[0]===k)
for(const id of modelle){
 const start=schiessstand(id),grund=current(start.w)
 assert.equal(treffer('Feldteile').includes(id),!!befehle(start,grund).length,id)
 for(const [k,name] of Object.entries(namen)){
  let s=structuredClone(start),g=current(s.w)
  if(k==='bauSeite'&&!pruefe(s,g,k)){
   const optik=groups(g).find(q=>q.key==='optic')
   const optic=optik?.options.find(q=>!q.disabled&&['scope','prism','variable','hybrid','thermal'].includes(q.value))
   if(!optic)continue
   const c=waehleTeil(g,'optic',optic.value)
   if(!validConfig(g,null,c))continue
   s=schiessstand(id,{[id]:{variant:'',config:c}})
   g=current(s.w)
  }
  if(!pruefe(s,g,k))continue
  const alt=modellnummer(s.w,g),a=benchModel(id,{},false,false,g)
  const inseln=getrennt(a).length
  assert(befehl(s,g,k,()=>{}),id+' '+k)
  const info=id+' '+name
  count[k]=(count[k]||0)+1
  assert.notEqual(modellnummer(s.w,g),alt,info)
  const b=benchModel(id,{},false,false,g)
  const vorhanden=k==='bauStativ'&&zweibein58(g)
  if(vorhanden)assert(!sichtbar(b,name),info)
  const teil=vorhanden?'Zweibein':name
  assert(sichtbar(b,teil),info)
  assert(sichtbar(abgelegt(s.w,g),teil),info)
  assert.equal(getrennt(b).length,inseln,info)
  assert(!sichtbar(a,name),info)
  const nach=structuredClone(g)
  if(k==='bauStativ'&&!vorhanden){
   s.t=7
   s.w.stand53={x:0,y:0,z:0,yaw:0}
   for(const brace of [1,.5,0]){
    s.w.brace=brace
    const [o]=rig.probe(renderer,s,{low:true})
    const stuetze=o.satz53.stativ
    assert.equal(stuetze.getObjectsByProperty('name','Teleskopstütze').length,2)
    for(const bein of stuetze.children.filter(q=>q.isGroup))assert.equal(bein.rotation.x,1.53*(1-brace))
   }
  }
  assert.deepEqual(g,nach)
 }
}
assert.deepEqual(count,{bauStativ:56,bauMess:56,bauSeite:46,bauGurt:9,bauForm:15})
let ringe=0
for(const form of [1,2])for(const {value:barrel} of groups({id:'double'}).find(r=>r.key==='barrel').options){
 const c=waehleTeil({id:'double',...config({id:'double'})},'barrel',barrel)
 if(!validConfig({id:'double'},null,c))continue
 const p={config:c},s=schiessstand('double',{double:p},{form}),g=current(s.w)
 assert.equal(g.barrel,barrel)
 const f=vorfuehrung(g,p,'reload')
 for(const u of [0,.25,.5,.83,1,.5]){
  const [a]=rig.probe(renderer,f.zeige(u*f.dauer),{})
  const teil=a.satz53.schrot
  assert.equal(teil.parent,a.break)
  if(u===.5)assert(Math.abs(a.break.rotation.x)>.5)
  for(const ring of teil.children){
   const pos=a.break.worldToLocal(ring.getWorldPosition(new THREE.Vector3())).add(a.break.position)
   assert(Math.abs(Math.abs(pos.x)-mp43Abstand(g.barrel))<1e-5)
   assert(Math.abs(pos.z-a.points.muzzle.position.z)<1e-5)
   assert.equal(ring.rotation.z,form===1?0:Math.PI/2)
   ringe++
  }
 }
}
const leer=schiessstand('metalstorm'),g=current(leer.w),alt=structuredClone(g)
assert(!uebertrageFeld53(g,{rohre:['normal','gas','normal','normal']}))
assert.deepEqual(g,alt)
console.log(count,ringe,'Formerringe am bewegten Lauf')

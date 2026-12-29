// node tests/werkstatt47.mjs
import assert from 'node:assert/strict'
import {modelle,treffer} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {proben47} from '../werkstatt-47.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {klappbar,einschiebbar} from '../werkstatt-teile.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import './swiss-three.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),kamera=werkstattkamera(rig,{low:true})
let bilder=0,montagen=0,schafte=0,proben=0,kennung
const renderer={
 domElement:{width:900,height:640},compile(){},clearDepth(){},
 render(szene,k){
  assert(k.projectionMatrix.elements.every(Number.isFinite),kennung+' Projektion')
  if(!k.isOrthographicCamera||szene.isScene)return
  k.updateMatrixWorld()
  const matrix=k.projectionMatrix.clone().multiply(k.matrixWorldInverse)
  const feld=new THREE.Frustum().setFromProjectionMatrix(matrix)
  let sichtbar=false
  szene.traverseVisible(o=>{
   if(o.isMesh&&!sichtbar&&feld.intersectsObject(o))sichtbar=true
  })
  assert(sichtbar,kennung+' Bildausschnitt')
  bilder++
 }
}
const namen=new Set(Object.values(proben47).map(p=>p.name))
assert.equal(namen.size,118)
assert.deepEqual(treffer('Sonderprobe 4.7').sort(),Object.keys(proben47).sort())
const filter=process.argv.slice(2)
for(const id of filter.length?filter:modelle){
 assert(modelle.includes(id),id)
 const exemplar=p=>current(schiessstand(id,{[id]:p}).w)
 const p=entwurf(id,null,'frei'),g=exemplar(p),vorher=structuredClone(g)
 const [o]=sonderproben(g)
 assert(o?.name,id)
 if(proben47[id]){
  assert.deepEqual(o,proben47[id],id)
  assert(treffer('Sonderprobe '+o.name).includes(id),id)
  if(id==='vz61'){
   assert.equal(sonderproben({...g,geklappt:true})[0].name,'Paar im Wechsel abziehen')
   assert.equal(sonderproben({...g,schaft:'none'})[0].name,'Paar im Wechsel abziehen')
  }
 }
 kennung=id+' '+o.name
 const film=vorfuehrung(g,p,o.art,o.wechsel),a=film.ablauf()
 assert(a.marken.length,kennung)
 const schuss=a.marken.filter(m=>m.art==='shot')
 if(o.art==='shot')assert(schuss.length,kennung)
 if(o.wechsel==='wechselpaar')assert.deepEqual(schuss.map(e=>e.hand),['R','L'])
 if(o.wechsel==='dreifach')assert.equal(schuss.length,3)
 if(o.wechsel==='sechs142'){
  assert.equal(schuss.length,6)
  const folge=schuss.map(m=>{
   const [a]=rig.probe(renderer,film.zeige(m.zeit+.018),{low:true})
   return a.neu.lauefe.findIndex(q=>q.licht.visible)
  })
  assert.deepEqual(folge,[0,1,2,3,0,1])
 }
 if(o.wechsel==='schaum142'){
  assert(schuss.length>=4,kennung)
  const [a]=rig.probe(renderer,film.zeige(schuss[0].zeit+.025),{low:true})
  assert(a.neu.duese.rotation.z>.2,kennung)
 }
 if(id==='steinwaechter'||id==='alpenblick'){
  const drehung=t=>{
   const [a]=rig.probe(renderer,film.zeige(t),{low:true})
   return id==='steinwaechter'?a.neu.stuetzen.map(o=>o.q.rotation.x):a.neu.ringe.map(o=>o.rotation.z)
  }
  const ruhe=drehung(0)
  assert(drehung(film.dauer*.48).every((x,i)=>Math.abs(x-ruhe[i])>.1),kennung)
  assert.deepEqual(drehung(film.dauer),ruhe)
 }
 if(o.wechsel==='schnell')assert(a.magazine.length,kennung)
 if(id==='martini')assert.equal(a.auswurf.length,1)
 const t=a.magazine[0]?.zeit??schuss[0]?.zeit??film.dauer*.48
 function vorzeigen(zeit){
  const s=film.zeige(zeit)
  kamera.bild(renderer,s,0,a,zeit,o.art,o.kamera,{...o,probe:o,zoom:100})
  return current(s.w)
 }
 const start=structuredClone(vorzeigen(t))
 const ende=vorzeigen(film.dauer)
 if(o.art==='reload'&&proben47[id])assert(ende.mag>0,kennung)
 if(o.wechsel==='koppeln')assert(ende.zweitAktiv,kennung)
 assert.deepEqual(vorzeigen(t),start,kennung+' Rücklauf')
 assert.deepEqual(g,vorher)
 proben++

 const wahlen=new Map(),basis={id,...config({id})}
 for(const art of [false,true,'frei','kitmodern','kittaktik']){
  const plan=entwurf(id,null,art),stueck=exemplar(plan)
  const einbau=vorfuehrung(stueck,plan,'install')
  assert(einbau.zeige(.04).w.install,id+' Einbau '+art)
  assert.deepEqual(config(current(einbau.zeige(einbau.dauer).w)),config(stueck),id+' Montage '+art)
  montagen++
  if(klappbar(stueck.schaft))wahlen.set(stueck.schaft,plan)
 }
 for(const {value,disabled} of groups(basis).find(r=>r.key==='schaft')?.options??[]){
  if(disabled||!klappbar(value)||wahlen.has(value))continue
  const c=waehleTeil(basis,'schaft',value)
  if(validConfig(basis,null,c))wahlen.set(value,{variant:'',config:c})
 }
 for(const [schaft,plan] of wahlen){
  kennung=id+' '+schaft
  const stueck=exemplar(plan)
  const f=vorfuehrung(stueck,plan,'schaft'),ablauf=f.ablauf()
  const pose=t=>{
   const s=f.zeige(t)
   kamera.bild(renderer,s,0,ablauf,t,'schaft','detail',{yaw:-1.35,pitch:einschiebbar(schaft)?.23:1.11,probe:{hoehe:225},zoom:100})
   const [a]=rig.probe(renderer,s,{low:true}),arm=a.schulter[schaft]
   assert(arm.visible,kennung)
   const beweglich=schaft==='draht'?a.drahtkappe:schaft==='telescopic'?a.schubkappe:arm
   return beweglich.matrix.toArray()
  }
  const offen=pose(0)
  assert.notDeepEqual(pose(.69),offen,kennung+' beweglich')
  assert.equal(current(f.zeige(.69).w).geklappt,!stueck.geklappt,kennung)
  assert.deepEqual(pose(f.dauer),offen,kennung+' Rückkehr')
  schafte++
 }
}
console.log({proben,neu:namen.size,montagen,schafte,bilder})

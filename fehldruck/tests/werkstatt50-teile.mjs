// Umbau, Rückbau, Munitionsbilanz und sichtbare Füllstände in derselben
// Konfiguration wie im Spiel. Zusätzlich echte Schaumflächen speichern.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {neu142} from './arsenal142-liste.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,groups,capacity,waehleTeil,validConfig} from '../ausruestung.js'
import {applyDefault,current,hauptSpec,makeGun,planConfig,updateWeapons} from '../weapons.js'
import {ausstattung} from '../trageplan.js'
import {angebot} from '../werkhof-handel.js'
import {newGame} from '../mission.js'
import {shot} from '../combat.js'
import {restore} from '../save.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {laufDelta} from '../arms-punkte.js'
import {laufspitze} from '../muendungsbild.js'
import {vergleichsdaten} from '../werkstatt-daten.js'
import {breite50,weite50} from '../teile50.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const nah=(x,y)=>assert(Math.abs(x-y)<1e-4,x+' ≠ '+y)
let bilder=0,profile=0,staende=0
function bild(id,c,mag){
 const b=benchModel(id,{config:c},false,false,{mag})
 const inseln=getrennt(b)
 assert.equal(inseln.length,1,id+' '+JSON.stringify(c)+' '+inseln.map(q=>q.name))
 bilder++
 return b
}
function test(id,wahl,n){
 let c=config({id})
 for(const [k,v] of Object.entries(wahl)){
  const opt=groups({id,...c}).find(r=>r.key===k)?.options.find(o=>o.value===v)
  assert(opt?.label&&!opt.disabled,id+' '+k+' '+v)
  c=waehleTeil({id,...c},k,v)
 }
 assert(validConfig({id},null,c))
 for(const [k,v] of Object.entries(wahl))assert.equal(c[k],v)
 const mods={[id]:{config:c}}
 assert.deepEqual(decodeProfiles({version:9,mods}),mods)
 const s=newGame(false,'tower'),{w}=s
 s.startSide='pistol'
 s.startGuns=[id,'pump']
 s.t=s.uiTime=5
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 w.slot=1
 const g=current(w),bilanz=g.mag+g.reserve
 const neu=planConfig(w,c)
 assert(neu.ok,id+' '+neu.reason)
 assert.equal(neu.gun.mag+neu.gun.reserve,bilanz)
 w.slots[1]=neu.gun
 const alt=planConfig(w,config({id}))
 assert(alt.ok)
 assert.equal(alt.gun.mag+alt.gun.reserve,bilanz)
 w.mods=mods
 w.slots[1]=g
 applyDefault(w,g)
 assert.deepEqual(config(g),c)
 assert.equal(capacity(g),n)
 const {werte,teile}=vergleichsdaten(id,{mods})
 const kurz=ausstattung(w,g),kauf=angebot({...s,hof:{geld:10000}},id)
 for(const k of ['barrel','schaft','magazine','grip','zubehoer']){
  if(!Object.hasOwn(wahl,k))continue
  const opt=groups(g).find(r=>r.key===k).options
  assert.equal(new Set(opt.map(o=>o.label)).size,opt.length)
  const titel=opt.find(o=>o.value===wahl[k]).label
  assert.equal(teile[k][1],titel)
  assert(kauf.teile.includes(titel.split(' · ')[0]),kauf.teile+' / '+titel)
  if(!['standard','none'].includes(wahl[k]))assert(kurz.includes(titel),kurz+' / '+titel)
 }
 if(g.magazine==='clearPair'){
  const klar=hauptSpec(w,g),dunkel=hauptSpec(w,{...g,magazine:'pack'})
  for(const k of ['ads','tactical','empty'])nah(klar[k],dunkel[k])
 }
 const voll=bild(id,c,n),eins=bild(id,c,1),leer=bild(id,c,0)
 const sicht=b=>b.getObjectByName('Magazin · '+c.magazine).getObjectByName('Sichtpatronen')
 assert(!sicht(leer))
 assert(sicht(voll).children[0].geometry.drawRange.count>sicht(eins).children[0].geometry.drawRange.count)
 if(c.magazine==='clear'||c.magazine==='clearPair'){
  const name=id==='metalstorm'?'Klarsichthülle':'Klarsichtröhre'
  const glas=voll.getObjectsByProperty('name',name)
  assert.equal(glas.length,c.magazine==='clearPair'?2:1)
  assert(glas.every(q=>q.material.transparent))
 }
 const [a]=rig.probe(renderer,s,{})
 const ort=q=>a.body.worldToLocal(q.getWorldPosition(new THREE.Vector3()))
 if(id==='gletscher'){
  const breite=breite50(g)
  nah(parseFloat(werte.Strahlbreite.replace(',','.')),breite)
  nah(parseFloat(werte.Reichweite.replace(',','.')),weite50(g))
  nah(hauptSpec(w,g).range,weite50(g))
  nah(ort(a.neu.mund142).z,-528-laufDelta(g))
  const front=laufspitze(a)
  nah(front.z,-528-laufDelta(g))
  const modul=new Set(),teile=[]
  a.laser.traverse(q=>modul.add(q))
  a.body.traverseVisible(q=>{
   if(q.geometry?.attributes.paint&&!modul.has(q)&&!q.material.defines?.INK)teile.push(q)
  })
  for(const [quelle,d] of [[a.led,4],[a.leuchte,21]]){
   const p=quelle.localToWorld(new THREE.Vector3(0,0,-d))
   const v=quelle.localToWorld(new THREE.Vector3(0,0,-d-1)).sub(p).normalize()
   const hit=new THREE.Raycaster(p,v).intersectObjects(teile,false)[0]
   assert(!hit,g.zubehoer+' '+g.barrel+' '+hit?.object.parent.name)
  }
  if(c.zubehoer!=='none'){
   const q=a.lager33[c.zubehoer]
   assert(q.visible)
   const box=new THREE.Box3()
   q.traverse(m=>{
    if(m.geometry?.attributes.paint)box.union(m.geometry.boundingBox??new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position))
   })
   assert(Math.abs(box.min.z+q.position.z-front.z)<2)
  }
  s.p.pitch=-.35
  updateWeapons(s,{pressed:true,fire:true},1/120,e=>{if(e.type==='shot')shot(s,e,()=>{})})
  assert(s.schaum142?.some(k=>k.w===breite||k.d===breite))
 }else if(id==='metalstorm'){
  for(const [j,{p}] of a.neu.lauefe.entries()){
   const q=ort(p)
   nah(q.z,-598-laufDelta(g))
   nah(q.x,j%2?23:-23)
   nah(q.y,j<2?39:-7)
   nah(q.distanceTo(laufspitze(a,j)),0)
  }
 }else if(id==='alpenblick'){
  nah(parseFloat(werte.Reichweite.replace(',','.')),weite50(g))
  nah(parseFloat(werte['Front zur Serie'].replace(',','.')),laufDelta(g)/10)
  nah(ort(a.neu.laser142).z,-216)
  assert.equal(a.neu.ziele.filter(q=>q.visible).length,g.mag)
  assert.equal(a.neu.fern50.visible,c.barrel==='long')
  assert.equal(a.neu.kurz50.visible,c.barrel==='short')
  if(c.beschlag==='filter')nah(a.lager33.filter.position.z,-246-laufDelta(g))
 }else{
  assert(voll.getObjectByName('Gurttrommel · Steinwächter'))
  nah(laufspitze(a).z,-794-laufDelta(g))
 }
 const geladen=restore(JSON.stringify(s),s.op)
 assert(geladen,id+' '+JSON.stringify(c))
 assert.deepEqual(current(geladen.w),g)
 staende++
 profile++
}
for(const id of neu142){
 if(id==='steinwaechter')for(const schaft of ['skeleton','none'])test(id,{barrel:'short',schaft,magazine:'beltDrum'},100)
 if(id==='gletscher')for(const barrel of ['standard','short','long'])for(const [i,zubehoer] of ['none','duese','punkt50','spalt50'].entries()){
  const magazine=['clear','pack','clearPair','clear'][i]
  test(id,{barrel,zubehoer,magazine,laser:'combo',beschlag:i%2?'druck':'none'},magazine==='clear'?50:90)
 }
 if(id==='metalstorm')for(const schaft of ['telescopic','stumpf','none'])for(const magazine of ['clear','extra']){
  test(id,{barrel:'short',schaft,magazine,beschlag:'kuehler',...(schaft==='telescopic'?{geklappt:true}:{})},magazine==='clear'?24:48)
 }
 if(id==='alpenblick')for(const [i,grip] of ['steep','target','skeleton'].entries()){
  const magazine=i===1?'light':'long'
  test(id,{barrel:['short','standard','long'][i],magazine,grip,beschlag:'filter'},magazine==='long'?5:2)
 }
}
assert(!validConfig({id:'gletscher'},null,{...config({id:'gletscher'}),zubehoer:'fremdeDuese'}))
assert(!validConfig({id:'metalstorm'},null,{...config({id:'metalstorm'}),zubehoer:'punkt50'}))
console.log({profile,bilder,staende})

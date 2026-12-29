// Bewegte Befestigungen, abgelegte Waffen, Sicht auf Kit II und Kosten
// der Füllstände direkt am fertigen Modell und an der Player-Uhr prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {neu136} from '../arsenal136.js'
import {config,setConfig} from '../ausruestung.js'
import {makeGun,current,commitConfig,createWeapons,updateWeapons} from '../weapons.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {schiessstand} from '../progress.js'
import {treffer} from '../werkstatt-suche.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {modellnummer,abgelegt}=await import('../actors.js')
const {benchModel,createArms}=await import('../arms.js')
const {flugmodelle136}=await import('../arms-flug136.js')
const {werkstattFlug}=await import('../werkstatt-flug136.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:720,height:480},compile(){},clearDepth(){},render(){}}
const V=THREE.Vector3
const teile={
 chronos:'Chronos · Fokusklinke',gaemse:'Gämse · Führungsrolle',javelin:'Javelin · Sucherfassung',
 intervention:'M200 · Rastzeiger',tomahawk:'Tomahawk · Fangbügel',billard:'GL06 · Kippsegment',
 hornisse:'Hornisse · Dockschloss',m2:'M2 · Vorschubklinke'
}
let bilder=0,felder=0,statisch=0,proben=0
for(const version of ['4.0','4.1','4.2','4.3'])assert.deepEqual(treffer('Sonderprobe '+version),neu136)
for(const id of neu136){
 const namen=new Set()
 for(const art of [false,true,'frei','kitmodern','kittaktik']){
  const plan=entwurf(id,null,art),g=current(schiessstand(id,{[id]:plan}).w)
  const [clip]=sonderproben(g)
  assert(clip.name&&!namen.has(clip.name),id+' '+art)
  namen.add(clip.name)
  const film=vorfuehrung(g,plan,clip.art,clip.wechsel)
  const marken=film.ablauf().marken.map(m=>m.art)
  if(clip.wechsel==='abbau')assert(marken.includes('aufstellen')&&marken.includes('abbauen'))
  if(clip.wechsel==='bergen')assert(marken.includes('wurf')&&marken.includes('bergen'))
  if(clip.wechsel==='rueckzug')assert(marken.includes('loesen'))
  const bahn=new Set()
  function pose(t){
   const s=film.zeige(t)
   const [a]=rig.probe(renderer,s,{low:true})
   let q
   a.body.traverseVisible(m=>{
    assert(m.matrixWorld.elements.every(Number.isFinite),id+' '+m.name)
    if(m.name===teile[id])q=m
    if(m.geometry?.attributes.paint&&!m.matrixAutoUpdate)statisch++
   })
   assert.equal(!!q,art==='kittaktik',id+' '+art)
   bilder++
   if(!q)return
   const daten=q.matrix.toArray().map(x=>x.toFixed(6)).join()
   bahn.add(daten)
   return daten
  }
  const ablauf=Array.from({length:17},(_,j)=>pose(j*film.dauer/16))
  for(let j=16;j>=0;j-=2)assert.equal(pose(j*film.dauer/16),ablauf[j],id+' spulen')
  if(art==='kittaktik')assert(bahn.size>=2,id+' unbeweglich')
  proben++
 }
 const plan=entwurf(id,null,'kittaktik')
 const b=benchModel(id,plan)
 b.updateMatrixWorld(true)
 const m=b.getObjectByName('Skala · '+id),sicht=[]
 b.traverseVisible(k=>{if(k.geometry?.attributes.paint&&!k.material.defines?.INK)sicht.push(k)})
 assert(m,id)
 const n=m.children[0].geometry.drawRange.count/m.userData.indices
 assert(n>0)
 if(id==='intervention'||id==='javelin')for(let j=0;j<n;j++){
  const punkt=m.localToWorld(new V(0,11*Math.cos(2*Math.PI*j/n),11*Math.sin(2*Math.PI*j/n)))
  punkt.x-=500
  const hit=new THREE.Raycaster(punkt,new V(1,0,0)).intersectObjects(sicht,false)[0]
  assert.equal(hit?.object.parent.name,m.name,id+' '+j+' verdeckt von '+hit?.object.parent.name)
  felder++
 }
}
assert(statisch>1000)
for(const [id,k,v] of [['billard','beschlag','polster'],['intervention','zubehoer','cheek']]){
 const w=createWeapons(),g=w.slots[0]=makeGun(id)
 setConfig(g,{...config(g),schaft:'fold',[k]:v})
 const s={w,t:5,practice:true,p:{ground:true,yaw:0,pitch:0,eye:1.65,x:0,y:0,z:0,hp:100,speed:0}}
 let referenz
 for(const geklappt of [true,false]){
  assert(commitConfig(w,{...config(g),geklappt},s.t))
  const {start,duration}=w.install
  const winkel=new Set()
  for(let j=0;j<=20;j++){
   const zeit=start+duration*j/20
   const dt=zeit-s.t;s.t=zeit
   updateWeapons(s,{},dt,()=>{})
   const [a]=rig.probe(renderer,s,{})
   const p=a.lager33[v],arm=a.schulter.fold
   const relativ=arm.matrixWorld.clone().invert().multiply(p.matrixWorld)
   referenz??=relativ
   winkel.add(arm.rotation.y.toFixed(3))
   relativ.elements.forEach((x,i)=>assert(Math.abs(x-referenz.elements[i])<1e-5,id+' Schaft, Bild '+j))
   bilder++
  }
  assert(winkel.size>6)
  assert.equal(g.geklappt,geklappt)
 }
}
for(const [id,name] of [['tomahawk','Tomahawk links'],['billard','Granatboden']]){
 const w=createWeapons(),g=makeGun(id)
 if(id==='billard'){g.mag=0;g.spent=1}
 const ohne={...g,...(id==='billard'?{spent:0}:{beil136:false})}
 assert.notEqual(modellnummer(w,g),modellnummer(w,ohne))
 assert(abgelegt(w,g).getObjectByName(name))
 assert(!abgelegt(w,ohne).getObjectByName(name))
}
{
 const id='m2',plan=entwurf(id,null,'kittaktik'),g=current(schiessstand(id,{[id]:plan}).w)
 const skala=mag=>benchModel(id,plan,false,false,{...g,mag}).getObjectByName('Skala · m2').children[0].geometry
 const voll=skala(g.mag),n=voll.drawRange.count,halb=skala(Math.floor(g.mag/2))
 assert.equal(halb.attributes.position,voll.attributes.position)
 assert.equal(halb.index,voll.index)
 assert.equal(halb.drawRange.count,n/2)
 assert.equal(voll.drawRange.count,n)
}
{
 const root=new THREE.Group(),flug=flugmodelle136(root)
 const s={t:1,w:createWeapons(),practice:true,p:{x:0,y:0,z:0,yaw:0,pitch:0,eye:1.6,ground:true,hp:100,speed:0}}
 const g=s.w.slots[0]=makeGun('gaemse')
 const welt=new THREE.PerspectiveCamera(76,1.5,.04,160)
 welt.position.y=1.6
 welt.updateMatrixWorld()
 function seilanfang(){
  rig.outlet(renderer,s,0,{},welt)
  const v=rig.austritt({item:'gaemse',origin:new V(0,1.6,-.7)})
  assert(v&&v.toArray().every(Number.isFinite))
 }
 const ziel={x:0,y:1.6,z:-10}
 const f=()=>flug.update(s,()=>{},()=>new V(0,1.6,0),()=>{})
 for(const extra of ['none','felszahn','eisgriff']){
  g.extra=extra
  s.w.seil136={slot:0,start:.9,art:'leer',ziel}
  s.t=1;f()
  const q=root.getObjectByName('Gämse · Flugmodell')
  assert(q&&q.position.distanceTo(ziel)<1e-6)
  s.t=1.25;f()
  seilanfang()
  assert(q.position.z<-1&&q.position.z>-2)
  s.t=1.3;f()
  assert.equal(root.children.length,0)
  delete s.w.seil136
  s.w.einholen136={start:1.23,ziel,slot:0,phase:0};f()
  seilanfang()
  assert.equal(root.children[0],q)
  assert(Math.abs(q.position.z+5.245)<1e-5)
  delete s.w.einholen136
 }
 for(const extra of ['none','hammerbeil','doppelbeil'])for(const support of ['none','esche','holm']){
  s.beil136={x:1,y:2,z:3,start:1,vx:1,vz:-1,extra,support}
  f()
  const q=root.getObjectByName('Tomahawk · Flugmodell')
  assert(q&&q.getObjectByName('Stiel')&&q.getObjectByName('Axtrücken'))
  const winkel=q.rotation.x
  s.t+=.1;f()
  assert.notEqual(q.rotation.x,winkel)
  flug.reset()
  assert.equal(root.children.length,0)
 }
}
for(const id of ['gaemse','tomahawk']){
 const plan=entwurf(id,null,'frei'),g=current(schiessstand(id,{[id]:plan}).w)
 const [clip]=sonderproben(g)
 const ablauf=vorfuehrung(g,plan,clip.art,clip.wechsel).ablauf()
 const [a]=rig.probe(renderer,ablauf.anfang,{})
 const szene=new THREE.Scene(),wurf=werkstattFlug(szene)
 wurf.vorbereiten(a,ablauf.marken)
 const ab=ablauf.marken.find(m=>m.art===(id==='gaemse'?'shot':'wurf')).zeit
 assert(!wurf.bild(ab))
 assert(wurf.bild(ab+.08))
 const [modell,seil]=szene.children
 assert.equal(seil.visible,id==='gaemse')
 const ort=modell.position.clone()
 assert(ort.toArray().every(Number.isFinite))
 assert(wurf.bild(ab+.16))
 assert(ort.distanceTo(modell.position)>1)
 assert(!wurf.bild(ab+.55))
 assert(wurf.bild(ab+.08))
 assert(ort.equals(modell.position))
 wurf.leeren()
 assert(!wurf.bild(ab+.08))
 assert.equal(modell.children.length,0)
}
console.log({proben,bilder,felder,statisch})

// Auch echte Voreinstellungen mit allen vormontierten Teilen prüfen.
// Einzelne Waffennamen als Argumente begrenzen den Durchlauf zur Fehlersuche.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,muzzle} from '../weapons.js'
import {laufspitze} from '../muendungsbild.js'
import {doppel128} from '../arms-128-daten.js'
import {rahmen56,magazine56} from '../werkstatt-56.js'
import {rahmen61,magazine61,kurz61,schaefte61} from '../werkstatt-61.js'
import {getrennt} from './werkstatt-kontakt.mjs'

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),okular=rig.scene.getObjectByName('Okular')
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const welt=new THREE.PerspectiveCamera(78,854/480,.04,240)
const V=THREE.Vector3,optionen={low:true,mobile:true}
const fehler=[],auswahl=process.argv.length>2?process.argv.slice(2):modelle
const zahl={waffen:0,vorlagen:0,haende:0,zubehoer:0,licht:0,glas:0,zoom:0,wechsel:0,bewegung:0,projektionen:0}
const schalter=['serie',false,true,'frei','kitmodern','kittaktik']
function strahlen(a,key){
 if(!a.laser?.visible)return
 const modul=new Set(),teile=[]
 a.laser.traverse(m=>modul.add(m))
 a.body.traverseVisible(m=>{
  if(m.geometry?.attributes.paint&&!modul.has(m)&&!m.material.defines?.INK)teile.push(m)
 })
 for(const [quelle,d] of [[a.leuchte,21],[a.led,4]]){
  if(!quelle.visible)continue
  const p=quelle.localToWorld(new V(0,0,-d))
  const v=quelle.localToWorld(new V(0,0,-d-1)).sub(p).normalize()
  const hit=new THREE.Raycaster(p,v).intersectObjects(teile,false)[0]
  if(hit)fehler.push([key,quelle.name,hit.object.parent.name,hit.distance.toFixed(1)])
  zahl.licht++
 }
}
function sicht(s,key){
 const g=current(s.w)
 if(g.akimbo||g.id==='shield')return
 s.w.aim=1
 const [a]=rig.probe(renderer,s,optionen)
 rig.camera.updateMatrixWorld()
 if(okular.visible){
  assert(okular.material.uniforms.blend.value>.99,key)
  zahl.zoom++
 }else{
  const glas=[],teile=[]
  a.body.traverseVisible(m=>{
   if(m.name==='Visierglas')glas.push(m)
   if(m.geometry?.attributes.paint&&!m.material.defines?.INK)teile.push(m)
  })
  if(glas.length){
   const strahl=new THREE.Raycaster()
   strahl.setFromCamera({x:0,y:0},rig.camera)
   const hit=strahl.intersectObjects([...glas,...teile],false)[0]?.object
   if(!glas.includes(hit))fehler.push([key,g.optic,'Sicht',hit?.parent.name])
   zahl.glas++
  }
 }
 s.w.aim=0
}
// Gleiche Höhe auf beiden Wegen. Beim Ziehen und Wegstecken sollen sich die
// Bögen unterscheiden. Mit reduzierter Bewegung rücken sie näher zusammen.
function wechsel(s,key){
 const w=s.w,g=current(w),draw=w.draw
 function lage(senken,motion){
  w.outgoing=senken?{gun:g,start:s.t-.1,lower:s.t-.07,aim:0,focus:0,optic:0,draw:0,drop:.5}:null
  w.draw=s.t+(senken?.07:-.07)
  const [a]=rig.probe(renderer,s,{...optionen,motion})
  const werte=a.body.matrixWorld.toArray()
  assert(werte.every(Number.isFinite),key)
  return werte
 }
 function abstand(motion){
  const a=lage(true,motion),b=lage(false,motion)
  return Math.hypot(...a.map((v,i)=>v-b[i]))
 }
 const normal=abstand(false),ruhig=abstand(true)
 assert(normal>ruhig&&ruhig>0,key+' '+normal+' '+ruhig)
 w.draw=draw
 zahl.wechsel++
}
function einbau(id,plan,art){
 const s=schiessstand(id,{[id]:plan}),g=current(s.w)
 const key=[id,art,g.gehaeuse,g.barrel,g.muzzle,g.support,g.laser].join('/')
 assert.equal(g.id,id)
 assert.equal(g.gehaeuse,plan.config.gehaeuse,key)
 s.t=5
 for(const a of rig.probe(renderer,s,optionen))if(a.body.visible)strahlen(a,key)
 sicht(s,key)
 const b=benchModel(id,plan,g.alt,false,g)
 for(const hand of b.children){
  const inseln=getrennt(hand)
  if(inseln.length!==1&&!(id==='shield'&&inseln.length===2))fehler.push([key,'Kontakt',inseln.map(q=>q.name)])
  zahl.haende++
 }
 if(art==='teile'){
  zahl.zubehoer++
  if(![rahmen56[id]?.[0],rahmen61[id]?.[0]].includes(g.gehaeuse))return
 }else{
  zahl.vorlagen++
  if(art!=='frei'&&art!=='kittaktik')return
  wechsel(s,key)
 }
 if(id==='bar')return // Nahkampf
 const film=vorfuehrung(g,plan,'shot')
 const schuss=film.ablauf().marken.find(m=>m.art==='shot')
 if(!schuss)return
 for(const dt of [.009,.049,.112]){
  const bild=film.zeige(schuss.zeit+dt)
  const {p}=bild
  welt.position.set(p.x,p.y+p.eye,p.z)
  welt.rotation.set(p.pitch,-p.yaw,0,'YXZ')
  welt.updateMatrixWorld()
  const haende=rig.probe(renderer,bild,optionen)
  rig.outlet(renderer,bild,0,optionen,welt,true)
  for(const a of haende){
   if(!a.body.visible)continue
   const hand=a.side<0?'L':'R',name=key+'/'+hand+'/'+dt
   strahlen(a,name)
   zahl.bewegung++
   const puls=bild.w.pulses.findLast(p=>!p.hand||p.hand===hand)
   const q={item:id,hand,origin:muzzle(bild,hand)}
   if(id==='quad')q.tube=puls?.tube
   if(id==='cop357')q.fromChamber=puls?.fromChamber
   if(id==='lemat')q.alt=puls?.alt
   // Auch die äusseren Rohre gegen ihre eigenen Mündungslichter prüfen.
   const spitzen=[[laufspitze(a),false]]
   if(a.seitenlicht)for(const [i,m] of a.seitenlicht.entries()){
    const p=m.position.clone()
    p.z+=4
    spitzen.push([p,2*i])
   }
   if(id==='double'||doppel128[id]){
    const p=a.secondFlash.position.clone()
    p.z+=4
    spitzen.push([p,false])
   }
   for(const [p,rohr] of spitzen){
    if(id==='double'||doppel128[id])q.lauf=+(id==='double'?p.x<0:p.x>0)
    const spitze=a.body.localToWorld(p).project(rig.camera)
    assert(spitze.toArray().every(Number.isFinite),name)
    const ort=rig.austritt(q,rohr)
    if(!ort){fehler.push([name,'Kein Austritt']);continue}
    ort.project(welt)
    if(Math.hypot(ort.x-spitze.x,ort.y-spitze.y)>1e-5)fehler.push([name,'Projektion'])
    zahl.projektionen++
   }
  }
 }
}
// Nur den Lauf tauschen. Der lange Aufbau schwenkt flacher ein.
if(auswahl.includes('xm25')){
 function einschwenken(barrel){
  const id='xm25',plan={config:waehleTeil({id,...config({id})},'barrel',barrel)}
  const s=schiessstand(id,{[id]:plan})
  s.t=5
  const winkel=()=>rig.probe(renderer,s,optionen)[0].body.rotation.y
  const grund=winkel()
  s.w.draw=s.t-.07
  return Math.abs(winkel()-grund)
 }
 assert(einschwenken('short')>einschwenken('long'))
}
for(const id of auswahl){
 assert(modelle.includes(id))
 for(const art of schalter)einbau(id,entwurf(id,null,art),art)
 const basis=config({id})
 const werte=(c,k)=>groups({id,...c}).find(r=>r.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
 for(const form of werte(basis,'gehaeuse')){
  let c=waehleTeil({id,...basis},'gehaeuse',form)
  for(const k of ['zubehoer','beschlag','laser','barrel','support','optic']){
   const w=werte(c,k)
   const prio={laser:['combo','light','on'],optic:['holo','dot','reflex'],barrel:['short','standard'],support:['vertical','kurz','angled']}[k]
   const v=prio?prio.find(wert=>w.includes(wert)):w.at(-1)
   if(v!==undefined)c=waehleTeil({id,...c},k,v)
  }
  // Auch die neuen Schalen bewegen sich mit ihrem tatsächlichen Aufbau.
  if(form===rahmen61[id]?.[0]||form===rahmen56[id]?.[0]){
   const magazin=[...new Set([...Object.keys(magazine61),...Object.keys(magazine56)])].find(k=>
    (id in (magazine61[k]??{})||id in (magazine56[k]??{}))&&werte(c,'magazine').includes(k))
   const schaft=Object.keys(schaefte61).find(k=>schaefte61[k].includes(id)&&werte(c,'schaft').includes(k))
   for(const [k,v] of [['barrel',kurz61[id]&&'compact61'],['magazine',magazin],['schaft',schaft]]){
    if(!v)continue
    c=waehleTeil({id,...c},k,v)
    assert.equal(c[k],v,id)
   }
  }
  assert(validConfig({id},null,c),id+' '+form)
  einbau(id,{config:c,variant:''},'teile')
 }
 zahl.waffen++
}
console.log(zahl,fehler.length,'Fehler')
assert.deepEqual(fehler,[])
if(auswahl===modelle){
 assert.equal(zahl.vorlagen,142*6)
 assert.equal(zahl.wechsel,142*2)
 assert(zahl.haende>=zahl.vorlagen+zahl.zubehoer&&zahl.zubehoer>=1045)
 assert(zahl.bewegung>600&&zahl.projektionen>500&&zahl.licht>2300)
}

// Hand und Welt haben absichtlich unterschiedliche Bildwinkel.
// Bei der Übergabe muss der Hülsenmittelpunkt trotzdem dasselbe Pixel treffen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {schiessstand} from '../progress.js'
import {current,makeGun,createWeapons,updateWeapons} from '../weapons.js'
import {neuesModul} from '../unterlauf.js'
import {vorfuehrung,hz} from '../werkstatt-probe.js'
import {alle63} from './arsenal63-liste.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {auswurfpose,fenster,huelse}=await import('../auswurf.js')
const {werkstattkamera,startwinkel}=await import('../werkstatt-kamera.js')
const {createFX}=await import('../fx.js')
const arms=createArms(),kamera=werkstattkamera(arms,{})
const T=THREE
let ausgabe
const gl={domElement:{width:1280,height:720},compile(){},clearDepth(){},autoClear:true,
 render(root,cam){
  root.updateMatrixWorld();cam.updateMatrixWorld()
  if(root.getObjectByName('Geschoss · nail'))ausgabe=root
  assert(cam.matrixWorld.elements.every(Number.isFinite))
  assert(cam.projectionMatrix.elements.every(Number.isFinite))
 }}
const ohne=new Set(['g11','bar','nail','rivet','taser','rocket','quad','bow','flamer','harpoon'])
const spaet={gl:1,flare:1,revolver:6,sw500:5,sechser:6,double:2}
const welt=new T.Scene(),fx=createFX(welt)
const wcam=new T.PerspectiveCamera(81,16/9,.04,380)
wcam.position.set(17,12,38)
wcam.rotation.set(.13,-.57,.1,'YXZ')
wcam.updateMatrixWorld()
let modelle=0,uebergaben=0,clips=0
function verbindung(s,e){
 arms.outlet(gl,s,1/hz,{},wcam,true)
 const a=arms.auswurf(e)
 assert(a,e.id+' · Kein Auswurfpunkt')
 const teil=arms.probe(gl,s,{})[e.hand==='L'?1:0]
 const lokal=auswurfpose(teil,e)
 const start=lokal.p.clone().project(arms.camera)
 const ziel=a.p.clone().project(wcam)
 const delta=Math.hypot((start.x-ziel.x)*gl.domElement.width,(start.y-ziel.y)*gl.domElement.height)/2
 assert(delta<.001,e.id+' um '+delta+' Pixel verschoben')
 if(fenster[e.id])assert(teil.fenster.getWorldPosition(new T.Vector3()).distanceTo(lokal.p)<.001,e.id+' · Abstand zum Fenster '+teil.fenster.getWorldPosition(new T.Vector3()).distanceTo(lokal.p))
 const v=lokal.v.clone().applyQuaternion(wcam.quaternion)
 assert(a.v.distanceTo(v)<1e-7)
 if(e.id==='ksg'||e.id==='p90')assert(lokal.v.y<0)
 arms.render(gl,s,1/hz)
 assert.equal(arms.auswurf(e),null)
 uebergaben++
 return a.p
}
for(const id of alle63){
 const g=current(schiessstand(id).w),vor=structuredClone(g)
 let anzahl=0
 for(const art of ['shot','reload','inspect']){
  if(art==='reload'&&id==='bar')continue
  const v=vorfuehrung(g,{},art),plan=v.ablauf()
  const events=[]
  v.zeige(v.dauer,e=>events.push(e))
  assert.deepEqual(events.filter(e=>e.type==='case'),plan.auswurf.flatMap(f=>f.huelsen))
  if(art==='inspect'||ohne.has(id)||spaet[id]&&art==='shot')assert(!plan.auswurf.length,id)
  const zeit=plan.auswurf[0]?.zeit??plan.marken[0]?.zeit??v.dauer/2
  const s=v.zeige(zeit),vorher=structuredClone(s.w)
  for(const ansicht of ['rundum','detail','hand']){
   kamera.bild(gl,s,0,plan,zeit,art,ansicht,{...startwinkel(id,ansicht==='detail'),zoom:100})
   assert(gl.autoClear)
  }
  assert.deepEqual(s.w,vorher,id+' · Ansicht verändert die Waffe')
  for(const f of plan.auswurf){
   const punkte=f.huelsen.map(e=>verbindung(f.pose,e))
   assert.equal(new Set(punkte.map(p=>p.toArray().join('/'))).size,punkte.length,id)
   anzahl+=punkte.length
  }
  clips++
 }
 if(spaet[id])assert.equal(anzahl,spaet[id],id)
 if(!ohne.has(id)){assert(anzahl>0,id);modelle++}
 assert.deepEqual(g,vor)
}
assert.equal(clips,188)
assert.equal(modelle,53)
assert.equal(uebergaben,71)
console.log(clips,'Clips mit drei Ansichten,',modelle,'Modelle mit Auswurf,',uebergaben,'Übergaben')

// Der Nagel ist nur für einen Bruchteil des Taktes an der Mündung.
// Vor- und Rücksprünge müssen denselben Ausschnitt ergeben.
for(const id of ['nail','rivet']){
 const v=vorfuehrung(current(schiessstand(id).w),{},'shot'),plan=v.ablauf()
 const t=plan.marken.find(m=>m.art==='shot').zeit
 const bild=delta=>{
  const zeit=t+delta
  ausgabe=null
  kamera.bild(gl,v.zeige(zeit),0,plan,zeit,'shot','detail',{...startwinkel(id,true),zoom:100})
  const m=ausgabe.getObjectByName('Geschoss · '+id)
  if(m.count===0)return null
  assert.equal(m.count,1)
  const tr=new T.Matrix4()
  m.getMatrixAt(0,tr)
  assert(tr.elements.every(Number.isFinite)&&tr.determinant()>0)
  return tr.elements
 }
 const dt=id==='nail'?.002:.004
 assert.equal(bild(0),null)
 const austritt=bild(dt)
 assert(austritt)
 assert.equal(bild(.12),null)
 assert.deepEqual(bild(dt),austritt)
}

// Die nächste Kammer muss nicht neben der letzten abgeschossenen liegen.
for(const id of ['sw500','sechser']){
 const s={t:2,practice:true,w:createWeapons(),p:{x:0,y:0,z:0,yaw:0,pitch:0,ground:true,speed:0,eye:1.65,hp:100}}
 const g=s.w.slots[0]=makeGun(id),events=[]
 const tick=i=>{s.t+=1/hz;updateWeapons(s,i,1/hz,e=>{if(e.type==='case')events.push(e)})}
 for(const j of [1,3]){
  g.chamber=j
  tick({pressed:true,fire:true})
  for(let k=0;k<220;k++)tick({})
 }
 assert.equal(events.length,0)
 tick({reload:true})
 for(let k=0;k<151;k++)tick({})
 assert.deepEqual(events.map(e=>e.chamber),[1,3])
}
gl.domElement={width:390,height:844}
for(const id of ['werfer','repetier','automatik']){
 const s=newGame(true),g=s.w.slots[0]=makeGun('carbine')
 g.support=id;g.under={...neuesModul(),active:true,rounds:['normal']}
 verbindung(s,{id,hand:'R',time:s.t})
}
{
 const s=newGame(true),g=s.w.slots[0]=makeGun('mp9')
 g.akimbo=true;g.left=g.mag;g.leftLoaded=true
 const p=['R','L'].map(hand=>verbindung(s,{id:g.id,hand,time:s.t}))
 assert(p[0].distanceTo(p[1])>.1)
}
// Eine reale Hülse im Weltpuffer. Nach dem Ablösen darf die Kamera sie
// nicht mehr mitziehen. Beim Kartenwechsel ist der Puffer wieder leer.
{
 const s=newGame(true)
 s.w.slots[0]=makeGun('xm25')
 s.mode='play';s.t=5
 const e={id:'xm25',time:s.t,type:'case',hand:'R'}
 fx.event(s,e)
 assert(fx.auswurfOffen())
 arms.outlet(gl,s,0,{},wcam,fx.auswurfOffen())
 const ort=arms.auswurf(e)
 fx.update(s,0,{},null,1,arms.austritt,arms.auswurf)
 assert(!fx.auswurfOffen())
 const m=welt.getObjectByName('Auswurf · '+huelse(e.id).typ)
 const position=()=>{const tr=new T.Matrix4();m.getMatrixAt(0,tr);return new T.Vector3().setFromMatrixPosition(tr)}
 assert.equal(m.count,1)
 assert(position().distanceTo(ort.p)<.00001)
 wcam.position.x+=7;wcam.updateMatrixWorld()
 fx.update(s,0,{},null,1,arms.austritt,()=>assert.fail('Doppelte Übernahme'))
 assert(position().distanceTo(ort.p)<.00001)
 fx.reset()
 assert(!m.visible&&m.count===0)
}
console.log('Kammern, Unterläufe, linke und rechte Hand und Ablösung in der Welt geprüft')

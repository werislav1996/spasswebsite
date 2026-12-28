// node tests/update46.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {current,usesMagazine,applyDefault,makeGun,capacity} from '../weapons.js'
import {config,canPair} from '../ausruestung.js'
import {vorfuehrung,wechselwahl,hz} from '../werkstatt-probe.js'
import {alle63} from './arsenal63-liste.mjs'
import {handgriffe,fallklang} from '../audio/handgriffe.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {createFX}=await import('../fx.js')
const {magazinpose}=await import('../magazin-abwurf.js')
const {werkstattkamera,startwinkel}=await import('../werkstatt-kamera.js')
const T=THREE,arms=createArms(),kamera=werkstattkamera(arms,{})
const welt=new T.Scene(),fx=createFX(welt),cam=new T.PerspectiveCamera(76,16/9,.048,196)
const gl={domElement:{width:1280,height:720},autoClear:true,clearDepth(){},compile(){},
 render(root,cam){root.updateMatrixWorld();cam.updateMatrixWorld();if(root.name===''&&root.getObjectByName('Geschoss · nail'))sicht=root}}
const modelle=alle63.filter(usesMagazine)
let sicht,anzahl=0,abgaben=0
const matrix=m=>m.children.map(k=>[k.name,k.geometry.drawRange.count,...k.matrix.elements])
function wechsel(id,wahl={}){
 const profil={config:{...config(makeGun(id)),...wahl}}
 const g=applyDefault({mods:{[id]:profil}},makeGun(id))
 for(const k in wahl)assert.equal(g[k],wahl[k],id+' '+k)
 const vorher=structuredClone(g),n=capacity(g),paar=g.akimbo
 let taktisch
 for(const modus of wechselwahl(g)?['leer','taktisch','schnell']:['leer']){
  const film=vorfuehrung(g,profil,'reload',modus),plan=film.ablauf(),events=[]
  const info=id+' '+modus+' '+JSON.stringify(wahl)
  const leer=modus==='leer',schnell=modus==='schnell'
  const erwartet=schnell||leer&&!['drum','twin','coil'].includes(g.magazine)&&plan.anfang.w.slots[0].magazine!=='coupled'
  const liste=plan.magazine
  assert.equal(liste.length,erwartet?(paar?2:1):0,info)
  const ende=film.zeige(film.dauer,e=>events.push(e))
  assert(!ende.w.reload,info)
  assert.equal(current(ende.w).mag,n,info)
  if(paar)assert.equal(current(ende.w).left,n,info)
  assert.deepEqual(events.filter(e=>e.type==='spentMag'),liste.map(m=>m.e),info)
  if(modus==='taktisch'){
   taktisch=film.dauer
   assert(plan.marken.some(m=>m.art==='halten'&&m.rest===Math.floor(n/2)),info)
  }
  if(schnell)assert(film.dauer<taktisch)
  const kopie=structuredClone(liste)
  for(const {zeit,e,pose} of liste){
   const i=e.hand==='L'?1:0
   assert.equal(e.remaining,leer?0:Math.floor(n/2),info)
   const davor=arms.probe(gl,film.zeige(zeit-1/hz),{})[i]
   const teil=a=>a.mag??(id==='taser'?a.payload:a.leerhuelse)
   assert(teil(davor).visible,info+' vor Abwurf')
   const a=arms.probe(gl,pose,{})[i]
   assert(!teil(a).visible,info+' nach Abwurf')
   const alt=magazinpose(a,e)
   assert(alt.modell.children.length>0)
   assert.equal(alt.modell.userData.rest,e.remaining)
   if(a.mag){
    assert.equal(!!alt.modell.getObjectByName('Sichtpatronen'),!!e.remaining,info)
    assert.equal(!!alt.modell.getObjectByName('Zubringerpatrone'),!!e.remaining,info)
   }
   const start=alt.p.clone().project(arms.camera)
   cam.position.set(1.4,1.8,2.4);cam.rotation.set(.21,.81,0,'YXZ');cam.updateMatrixWorld()
   arms.outlet(gl,pose,0,{},cam,true)
   const fall=arms.auswurf(e)
   assert(fall?.modell,info+' Handkamera')
   const ziel=fall.p.clone().project(cam)
   assert(Math.hypot(start.x-ziel.x,start.y-ziel.y)<1e-6,info+' Schacht')
   const form=matrix(alt.modell)
   arms.probe(gl,film.zeige(film.dauer),{})
   assert.deepEqual(matrix(alt.modell),form,info+' Rest verändert')
   fall.freigeben();alt.freigeben()
   abgaben++
  }
  assert.deepEqual(liste,kopie)
  assert.deepEqual(g,vorher)
  anzahl++
 }
}
for(const id of modelle){
 wechsel(id)
 if(canPair(id))wechsel(id,{akimbo:true})
}
for(const id of ['mp','g18','vector','akm','scar','g28','aa12','rivet']){
 const magazine=id==='rivet'?'coil':'twin'
 wechsel(id,{magazine})
 if(canPair(id))wechsel(id,{magazine,akimbo:true})
}
for(const [id,magazine,akimbo=false] of [['g28','long'],['g11','clear'],['mp5','drum',true],['carbine','drum'],['rotation','box'],['g36c','coupled']])wechsel(id,{magazine,akimbo})
console.log(modelle.length,'Modelle,',anzahl,'Nachladeabläufe und',abgaben,'Übergaben')

// Gezieltes Zurückspulen. Bei der Wiederholung bleiben Körper und
// Patronen gleich. Aufprall nur beim Vorwärtslaufen über den Kontakt.
const film=vorfuehrung(makeGun('g28'),{},'reload','schnell'),plan=film.ablauf()
const {pose,e,zeit}=plan.magazine[0]
let laut=0
function bild(t,dt=0,ansicht='detail'){
 kamera.bild(gl,film.zeige(t),dt,plan,t,'reload',ansicht,{...startwinkel('g28',true),zoom:100},()=>laut++)
 const m=sicht.getObjectByName('Abwurf · g28')
 return m.visible?[...m.matrixWorld.elements]:null
}
const anfang=bild(zeit)
assert(anfang&&bild(zeit+.05))
assert(!bild(zeit-.01))
assert(!bild(zeit+.6))
assert.equal(laut,0)
assert.deepEqual(bild(zeit),anfang)
for(let j=1;j<=70;j++)bild(zeit+j/hz,1/hz,j<26?'hand':'rundum')
assert.equal(laut,1)
kamera.leeren()
assert(!sicht.getObjectByName('Abwurf · g28'))

const s=newGame(true),sounds=[]
s.t=pose.t;s.w=pose.w;s.mode='play'
cam.position.set(s.p.x,s.p.y+1.6,s.p.z);cam.rotation.set(0,0,0);cam.updateMatrixWorld()
fx.event(s,e,{},q=>sounds.push(q))
assert(fx.auswurfOffen())
arms.outlet(gl,s,0,{},cam,true)
fx.update(s,0,{},null,1,arms.austritt,arms.auswurf)
assert(!fx.auswurfOffen())
const m=welt.getObjectByName('Abwurf · g28')
assert.equal(m.userData.rest,5)
const start=m.position.clone()
cam.position.x+=4;cam.updateMatrixWorld()
fx.update(s,0,{},null,1,null,()=>assert.fail('Doppelte Übergabe'))
assert.equal(m.position.distanceTo(start),0)
for(let i=0;i<130;i++){s.t+=1/60;fx.update(s,1/60)}
assert(m.position.y<start.y)
assert.equal(sounds.length,1)
assert.equal(sounds[0].name,'magazinFall')
assert.equal(sounds[0].detail.remaining,5)
const ort=m.position.clone(),q=m.quaternion.clone()
s.t+=.1;fx.update(s,.1)
assert(m.position.equals(ort)&&m.quaternion.equals(q))
fx.reset()
assert(!m.parent&&!fx.statistics().shells)

const clips=new Map()
handgriffe({createBuffer(_,n){
 const a=new Float32Array(n)
 return {getChannelData:()=>a}
}},clips)
const klang=new Set(modelle.map(id=>fallklang({id})))
klang.add(fallklang({id:'mp5',drum:true}))
assert.equal(klang.size,5)
for(const name of klang){
 const takes=Array.from({length:4},(_,i)=>clips.get('fall_'+name+i).getChannelData(0))
 for(const a of takes)assert(a.every(x=>Number.isFinite(x)&&Math.abs(x)<=1)&&a.some(x=>Math.abs(x)>.25))
 for(let i=1;i<4;i++)assert.notDeepEqual(takes[i],takes[i-1])
}
assert(clips.has('fall_rest'))
console.log('Spulen, Ablösung, Aufprall, Ruhelage und 20 Klangvarianten geprüft')

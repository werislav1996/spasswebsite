// node tests/werkstatt69.mjs [Modell ...]
// Je Titel eine Einzelwaffe mit dem zugehörigen Satz an Teilen laden.
// Auch die automatisch angepassten Proben (etwa mit Einzelkasten) zählen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,waehleTeil} from '../ausruestung.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const arms=createArms({vorladen:false}),kamera=werkstattkamera(arms,{low:true})
const hand=arms.scene.getObjectByName('Hand-L'),rechts=arms.scene.getObjectByName('Hand-R')
const gelenke=['Daumenkuppe','Abzugsfinger','Mittelfinger','Ringfinger','Kleiner Finger'].map(k=>hand.getObjectByName(k))
const rund=x=>Math.round(x*1e6)
let schild,mitHand,ansicht,griff,spur
let bilder=0,proben=0,bisher=0
const neu=new Set(),fehler=[]
const gl={domElement:{width:820,height:590},compile(){},clearDepth(){},
 render(root,k){
  if(root.isScene||!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  assert.equal(root.getObjectByName('Hand-L')===hand,mitHand,schild)
  assert.equal(root.getObjectByName('Hand-R')===rechts,mitHand,schild)
  ansicht=[...k.projectionMatrix.elements,...k.matrixWorld.elements].map(rund)
  assert(ansicht.every(Number.isFinite),schild)
  if(mitHand){
   for(const stoff of root.children.filter(o=>o.name==='Arbeitsärmel')){
    const ende=stoff.localToWorld(new THREE.Vector3(0,-.65,0)).project(k)
    assert(ende.y < -1,schild+' Ärmel')
   }
   const p=hand.getWorldPosition(new THREE.Vector3()).project(k)
   griff=Math.max(Math.abs(p.x),Math.abs(p.y))
   spur=[...hand.position.toArray(),...hand.quaternion.toArray(),
    ...gelenke.flatMap(q=>q.rotation.toArray().slice(0,3))].map(rund)
   assert(spur.every(Number.isFinite),schild)
  }
  bilder++
 }}
function vorlagen(id){
 const alle=new Map()
 function pruefen(p){
  if(p.config.akimbo)return
  for(const o of sonderproben({id,...p.config})){
   if(o.art==='reload'&&o.kamera==='detail')alle.set(o.name,{o,p})
  }
 }
 const basis={id,...config({id})}
 for(const {value} of groups(basis).find(h=>h.key==='gehaeuse').options){
  pruefen({config:waehleTeil(basis,'gehaeuse',value)})
 }
 for(const art of [false,true,'frei','kitmodern','kittaktik'])pruefen(entwurf(id,null,art))
 return alle.values()
}
const ids=process.argv.slice(2)
for(const id of ids.length?ids:modelle){
 for(const {o,p} of vorlagen(id)){
  schild=id+' '+o.name
  const g=current(schiessstand(id,{[id]:p}).w)
  assert(!g.akimbo,schild)
  const f=vorfuehrung(g,p,'reload',o.wechsel),ablauf=f.ablauf()
  function zeige(zeit,haende){
   mitHand=haende!==false
   ansicht=null
   kamera.bild(gl,f.zeige(zeit),0,ablauf,zeit,'reload','detail',{...o,zoom:100,probe:o,haende})
   assert(ansicht,schild)
   return {ansicht,spur}
  }
  // In mindestens einer der Ladestellungen muss auch der Handballen
  // im Bild sein, nicht nur ein Ärmel am Rand des Gehäuses.
  const t=ablauf.marken.find(q=>['shell','insert','belt'].includes(q.art))?.zeit??.54*f.dauer
  const bei=zeige(t)
  let abstand=griff
  assert.deepEqual(zeige(t,false).ansicht,bei.ansicht,schild+' Schalter')
  for(const u of [.24,.47,.69]){
   zeige(u*f.dauer,true)
   abstand=Math.min(abstand,griff)
  }
  if(abstand>1)fehler.push(schild+' '+abstand.toFixed(2))
  const ende=zeige(f.dauer)
  if(JSON.stringify(bei.spur)===JSON.stringify(ende.spur))fehler.push(schild+' unbewegt')
  assert.deepEqual(zeige(t,true),bei,schild+' Spulen')
  proben++
  if(o.haende60)bisher++
  else neu.add(id)
 }
}
kamera.leeren()
console.log({proben,bisher,zusatz:proben-bisher,modelle:neu.size,bilder,fehler})
if(!ids.length){
 assert.equal(bisher,111)
 assert.equal(proben-bisher,243)
 assert.equal(neu.size,139)
}
assert.deepEqual(fehler,[])

// Handballen und Kuppen an den tatsächlichen Einrastmarken vergleichen.
function laden(id,teile={},wechsel='leer'){
 const p={config:{...config({id}),...teile}}
 const g=current(schiessstand(id,{[id]:p}).w)
 const f=vorfuehrung(g,p,'reload',wechsel)
 return art=>f.ablauf().marken.filter(m=>m.art===art).map(m=>{
  arms.probe(gl,f.zeige(m.zeit),{low:true})
  const [daumen,druck,mittel,,klein]=gelenke
  return {
   weite:klein.rotation.z-mittel.rotation.z,daumen:daumen.rotation.y,
   druck:druck.rotation.y,boden:klein.getObjectByName('Fingerkuppe').rotation.y
  }
 })
}
const gurt=laden('lmg'),[glied]=gurt('belt'),[deckel]=gurt('lock')
assert(glied.druck>deckel.druck&&glied.boden>deckel.boden,'Gurt einlegen und Deckel schliessen')
const patronen=laden('pump')('shell')
assert(patronen.length>1&&patronen.every(p=>p.druck>0&&p.daumen<0),'Auch die letzte Patrone fassen')
const vorn=laden('carbine')('insert')[0],hinten=laden('carbine',{gehaeuse:'langrahmen'})('insert')[0]
assert(hinten.weite>vorn.weite,'Platz am Heck schaffen')
const normal=laden('pistol')('insert')[0],rundmagazin=laden('pistol',{magazine:'drum'})('insert')[0]
assert(rundmagazin.weite>normal.weite,'Trommel unterfangen')
const alt=laden('pistol',{},'taktisch')('halten')[0],frei=laden('pistol',{},'schnell')('abwurf')[0]
assert(alt.boden>frei.boden,'Altes Magazin halten oder abwerfen')

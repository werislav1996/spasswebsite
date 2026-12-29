// node tests/werkstatt55-bild.mjs [Modell ...]
import assert from 'node:assert/strict'
import {entwurf} from '../werkstatt-vorschlag.js'
import {waehleTeil} from '../ausruestung.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {proben55} from '../werkstatt-55.js'
import {laufspitze} from '../muendungsbild.js'
import './swiss-three.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const {werkstattkamera}=await import('../werkstatt-kamera.js')
const rig=createArms({vorladen:false}),opt={low:true},kamera=werkstattkamera(rig,opt)
const links=rig.scene.getObjectByName('Hand-L')
const ort=q=>q.getWorldPosition(new THREE.Vector3())
const test=(id,p)=>current(schiessstand(id,{[id]:p}).w)
const fehler=[]
let effekt,label,bilder=0,filme=0,kontakte=0
const renderer={
 domElement:{width:900,height:640},compile(){},clearDepth(){},
 render(szene,k){
  if(szene.isScene&&szene!==rig.scene)effekt=szene
  if(szene.isScene||!k.isOrthographicCamera)return
  k.updateMatrixWorld()
  const matrix=k.projectionMatrix.clone().multiply(k.matrixWorldInverse)
  const feld=new THREE.Frustum().setFromProjectionMatrix(matrix)
  let sichtbar=false
  szene.traverseVisible(o=>{if(o.isMesh&&!sichtbar&&feld.intersectsObject(o))sichtbar=true})
  if(!sichtbar)fehler.push(label)
  bilder++
 }
}

for(const [id,teil] of [['mp9','draht'],['gm94','fold'],['sg550','fold']]){
 for(const stufe of ['serie',false,true,'frei','kitmodern','kittaktik']){
  const p=entwurf(id,null,stufe)
  if(p.config.akimbo)p.config=waehleTeil({id,...p.config},'akimbo',false)
  p.config=waehleTeil({id,...p.config},'support','none')
  p.config=waehleTeil({id,...p.config},'schaft',teil)
  const g=test(id,p)
  assert.equal(g.schaft,teil)
  assert(!g.akimbo)
  assert.equal(g.support,'none')
  const f=vorfuehrung(g,p,'schaft')
  for(const t of [.23,.29,.36,1.03,1.09,1.15]){
   const [a]=rig.probe(renderer,f.zeige(t),opt)
   const d=ort(links).distanceTo(ort(a.points.schaft))
   assert(d<24,[id,stufe,t,d].join(' '))
   kontakte++
  }
 }
}

// Beim Teilwechsel stützen die kleinen Finger den alten Magazinboden.
// Beim Schnellwechsel geben sie ihn frei. Der neue Griff muss sich
// aus derselben Zeitmarke auch nach dem Zurückspulen herstellen lassen.
for(const id of ['carbine','sg550']){
 const p=entwurf(id,null,'kitmodern'),g=test(id,p)
 const spur=(f,t)=>{
  rig.probe(renderer,f.zeige(t),opt)
  return [
   links.getObjectByName('Kleiner Finger').getObjectByName('Fingerkuppe').rotation.y,
   links.getObjectByName('Daumenkuppe').rotation.y
  ]
 }
 const halt=[]
 for(const art of ['taktisch','schnell']){
  const f=vorfuehrung(g,p,'reload',art),m=f.ablauf().marken
  const t=m.find(o=>o.art===(art==='schnell'?'abwurf':'halten')).zeit
  const pose=spur(f,t)
  halt.push(pose[0])
  spur(f,f.dauer)
  assert.deepEqual(spur(f,t),pose,id+' Übergabe')
 }
 assert(halt[0]>halt[1],id+' Magazinboden')
 const f=vorfuehrung(g,p,'inspect'),m=f.ablauf().marken
 const t=(m[0].zeit+m[1].zeit)/2
 const pruefen=spur(f,t)
 assert.notDeepEqual(spur(f,f.dauer),pruefen)
 assert.deepEqual(spur(f,t),pruefen,id+' Prüfen')
}

for(const [id,art,wechsel,t,name] of [
 ['steinwaechter','stativ',undefined,.98,'Geschütz auf Stativ'],
 ['gletscher','shot','schaum142',.32,'Schaumstrahl Gletscher'],
 ['alpenblick','shot','ziel142',.82,'Zielstrahl Alpenblick']
]){
 const p=entwurf(id,null,true),g=test(id,p)
 const f=vorfuehrung(g,p,art,wechsel),ablauf=f.ablauf()
 const anzeigen=(zeit,artKamera)=>{
  const s=f.zeige(zeit)
  effekt=null
  const probe=id==='gletscher'?{wechsel,hoehe:106}:null
  kamera.bild(renderer,s,0,ablauf,zeit,art,artKamera,{zoom:100,yaw:-1,pitch:.3,probe})
  return effekt?.getObjectByName(name)
 }
 for(const ansicht of art==='stativ'?['hand']:['hand','detail']){
  const obj=anzeigen(t,ansicht)
  assert(obj?.visible,id+' '+ansicht)
  const [a]=rig.probe(renderer,f.zeige(t),opt)
  if(id==='gletscher')assert(ort(obj).distanceTo(a.body.localToWorld(laufspitze(a)))<1e-6)
  if(id==='alpenblick')assert(ort(obj).distanceTo(ort(a.neu.laser142))<1e-6)
  if(id==='steinwaechter')assert(obj.children.some(q=>q.visible&&q.turm&&q.waffe.visible))
  const anfang=obj.instanceMatrix?.array.slice()??ort(obj).toArray()
  assert(!anzeigen(f.dauer,ansicht)?.visible)
  const zurueck=anzeigen(t,ansicht)
  assert.deepEqual(zurueck.instanceMatrix?.array??ort(zurueck).toArray(),anfang)
 }
}

const auswahl=process.argv.slice(2)
for(const id of auswahl.length?auswahl:Object.keys(proben55)){
 for(const [i,o] of proben55[id].entries()){
  if(!o)continue
  const p=entwurf(id,null,[false,true,'kitmodern'][i])
  const f=vorfuehrung(test(id,p),p,o.art,o.wechsel)
  const ablauf=f.ablauf()
  for(const t of [0,f.dauer*.44,f.dauer]){
   label=[id,i,t,o.name].join(' ')
   kamera.bild(renderer,f.zeige(t),0,ablauf,t,o.art,o.kamera,{...o,probe:o,zoom:100})
  }
  filme++
 }
}
assert.deepEqual(fehler,[])
if(!auswahl.length)assert.equal(filme,394)
console.log({filme,bilder,kontakte,effekte:3})

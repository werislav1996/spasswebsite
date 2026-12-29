// Offene Visierlinie beim ersten Aufbau und nach einem Modellwechsel.
// Auch unmontierte Wechselgläser und nachgeladene Fassungen berücksichtigen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,waehleTeil,setConfig,validConfig,capacity} from '../ausruestung.js'
import {current,makeGun,createWeapons} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {roundsOf,setRounds,reserveOf} from '../munition.js'
import {befehle,befehl} from '../umbau53.js'
import {drehgrenzen57} from '../werkstatt-grenzen57.js'
import {entwurf} from '../werkstatt-vorschlag.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const {modellnummer}=await import('../actors.js')
const {stellung142}=await import('../anzeige142.js')
const {Vector3:V,Box3,Group,Raycaster}=THREE
const rig=createArms({vorladen:false}),okular=rig.scene.getObjectByName('Okular')
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
const nah=(x,y)=>assert(Math.abs(x-y)<.00001,x+' / '+y)
assert.deepEqual(treffer('5.7'),modelle)
let achsen=0,drehungen=0,staende=0
const fehler=[]
for(const id of auswahl){
 const w=createWeapons(),g=w.slots[0]=makeGun(id)
 const s={practice:true,t:5,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100},w}
 w.aim=1
 for(const {value} of groups(g).find(q=>q.key==='gehaeuse').options){
  const grund=waehleTeil({id,...config({id})},'gehaeuse',value)
  const c=waehleTeil({id,...grund},'optic','iron')
  if(!validConfig({id},null,c)||c.optic!=='iron'||c.akimbo||['shield','bar'].includes(id))continue
  setConfig(g,c)
  const [a]=rig.probe(renderer,s,{low:true,mobile:true})
  rig.camera.updateMatrixWorld()
  assert(!okular.visible&&a.body.visible,id+' '+value)
  const teile=[],strahl=new Raycaster()
  a.body.traverseVisible(m=>{if(m.isMesh&&m.geometry?.attributes.paint&&!m.material.defines?.INK)teile.push(m)})
  strahl.setFromCamera({x:0,y:0},rig.camera)
  const hit=strahl.intersectObjects(teile,false)[0]
  if(hit)fehler.push([id,value,hit.object.parent.name,a.body.worldToLocal(hit.point).toArray().map(Math.round)])
  achsen++
 }
 const bild=benchModel(id,entwurf(id,null,'kittaktik')),pivot=new Group()
 pivot.add(bild)
 let griff
 bild.traverseVisible(o=>{if(o.userData.griff&&o.children.length)griff??=o})
 const grenzen=drehgrenzen57(pivot,bild,griff)
 for(const winkel of [0,.67,1.58,3.27]){
  pivot.rotation.set(.23,winkel,-.045)
  pivot.updateMatrixWorld(true)
  for(const ziel of griff?[pivot,griff]:[pivot]){
   const alt=new Box3().setFromObject(ziel),neu=grenzen(new Box3(),ziel===griff)
   nah(alt.min.distanceTo(neu.min),0)
   nah(alt.max.distanceTo(neu.max),0)
   drehungen++
  }
 }
}
console.log({modelle:auswahl.length,achsen,drehungen,fehler})
assert.deepEqual(fehler,[])
if(auswahl===modelle)assert(achsen>=1019)
for(const magazine of ['clear','clearPair']){
 const id='gletscher',p={config:{...config({id}),magazine}},cap=capacity({id,magazine})
 let alt=0
 for(let mag=1;mag<=cap;mag++){
  const bild=benchModel(id,p,false,false,{mag}),q=bild.getObjectByName('Sichtpatronen')
  const {boden,indices,felder}=q.userData
  const n=q.children[0].geometry.drawRange.count/indices
  const fuellung=n*q.scale.y/felder
  assert(fuellung>alt)
  nah(fuellung,mag/cap)
  nah(boden*q.scale.y+q.position.y,boden)
  alt=fuellung
  staende++
 }
}
const id='metalstorm',mods={metalstorm:{config:{...config({id}),magazine:'clear'}}}
const s=schiessstand(id,mods),g=current(s.w)
const vorher=reserveOf(g)+g.mag,rohre=Array(4).fill('normal')
function kassette(q){
 // Ein Sortenwechsel betrifft nur das gewählte Rohr. Die 24 Plätze
 // bleiben besetzt und der gemeinsame Vorrat bleibt erhalten.
 assert.equal(reserveOf(q)+q.mag,vorher)
 assert.equal(q.mag,24)
 assert.deepEqual(q.bau53.rohre,rohre)
 assert.deepEqual(roundsOf(q),Array.from({length:24},(_,i)=>rohre[i%4]))
}
assert.deepEqual(roundsOf(g),Array(24).fill('normal'))
for(const [i,sorte] of [[0,'hard'],[1,'hard'],[1,'tracer']]){
 const key='bauRohr'+i
 assert(befehle(s,g).some(q=>q[0]===key))
 assert(befehl(s,g,key,()=>{}))
 rohre[i]=sorte
 kassette(g)
}
const probe=schiessstand(id,mods,g.bau53),kopie=current(probe.w)
kassette(kopie)
assert.notEqual(kopie.bau53.rohre,g.bau53.rohre)
assert(!probe.w.mods[id].bau53&&!mods[id].bau53)
assert.notEqual(modellnummer(s.w,g),modellnummer(s.w,{...g,salven142:6}))
const bild=()=>benchModel(id,{},false,false,g)
const voll=bild()
function pruefe(b,n,ab){
 const ladungen=b.getObjectByName('Klarsichtkassette').children.filter(o=>o.name.startsWith('Ladung · '))
 let zahl=0
 for(const o of ladungen){
  const j=+(o.position.x>0)+2*(o.position.z>0)
  assert.equal(o.name,'Ladung · '+g.bau53.rohre[j])
  const vorhanden=o.children[0].geometry.drawRange.count/o.userData.indices
  assert.equal(vorhanden,Array.from({length:n},(_,i)=>(ab+i)%4).filter(k=>k===j).length)
  zahl+=vorhanden
 }
 assert.equal(zahl,n)
}
for(let n=24;n>=0;n--){
 g.count=24-n
 setRounds(g,Array.from({length:n},(_,i)=>g.bau53.rohre[(g.count+i)%4]))
 pruefe(bild(),n,g.count)
 staende++
}
pruefe(voll,24,0)
assert(!benchModel(id,mods[id]).getObjectByName('Ladung · hard'))
const root=new Group(),zeige=stellung142(root)
const feld=schiessstand('steinwaechter')
current(feld.w).stand142=true
feld.turm142={x:0,y:0,z:0,hp:80,yaw:0,pitch:0,schuss:-1}
function stand(t){
 feld.t=t
 zeige(feld)
 const gurt=root.getObjectByName('Gurtzuführung'),glied=root.getObjectByName('Gurtglied 0')
 return [gurt.parent.worldToLocal(glied.getWorldPosition(new V())),root.getObjectByName('Spannhebel').parent.position.z]
}
const [start,z]=stand(4.99)
feld.turm142.schuss=5
const [mitte,hub]=stand(5.023),[ende,ruhe]=stand(5.17)
assert(start.distanceTo(mitte)>5&&hub>60)
nah(z,ruhe)
nah(start.distanceTo(ende),0)
console.log(staende,'Füllstände, Mischkassette, Schiessstand und Gurtvorschub geprüft')

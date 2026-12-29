// Hand- und Magazinbewegung im lokalen Bezugssystem prüfen. Ein grösserer
// Kameraschwenk allein darf den Nachgriff nicht als bestanden markieren.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,waehleTeil,validConfig,capacity} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,muzzle,updateWeapons,select,makeGun} from '../weapons.js'
import {setRounds} from '../munition.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {laufspitze} from '../muendungsbild.js'
import {zusatz,abflug120,bogenlinie} from '../spezial120.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),gl={domElement:{width:854,height:480},compile(){}}
const hand=k=>rig.scene.getObjectByName('Hand-'+k)
const V=THREE.Vector3,position=o=>o.getWorldPosition(new V())
const lage=o=>[...o.position.toArray(),...o.quaternion.toArray()]
const bild=(s,optionen={})=>rig.probe(gl,s,{low:true,...optionen})
function spiel(id,teile){
 let c=config({id})
 for(const [k,x] of Object.entries(teile)){
  c=waehleTeil({id,...c},k,x)
  assert.equal(c[k],x,id+' '+k)
 }
 assert(validConfig({id},null,c),id)
 const profil={config:c},s=schiessstand(id,{[id]:profil})
 s.t=9
 return {s,g:current(s.w),profil}
}
const posen=new Map()
let wechsel=0
for(const [id,liste] of [
 ['mp5',['standard','long','drum','twin','curve','stick','clear']],
 ['mp9',['drum']],['p90',['clear']],['calico',['extra']],
 ['ppsh',['rad75']],['thompson',['speiche80']],['chronos',['compactDrum']],
 ['g28',['twin']],['lewis',['drum']]
])for(const magazine of liste){
 const paar=id!=='g28'&&id!=='lewis'
 const {g,profil}=spiel(id,paar?{akimbo:true,magazine}:{magazine})
 const f=vorfuehrung(g,profil,'reload'),{marken}=f.ablauf()
 for(const h of paar?['R','L']:['R']){
  const name=[id,magazine,h].join('/')
  const ende=marken.find(m=>m.art==='insert'&&m.hand===h).zeit
  const ab=marken.find(m=>m.art==='unlatch'&&m.hand===h).zeit
  const frei=hand(h==='R'?'L':'R')
  function messen(u){
   const s=f.zeige(ab+(ende-ab)*u),a=bild(s)[h==='R'?0:1]
   assert(a.body.visible&&a.spare.visible,name)
   const griff=a.spare.worldToLocal(position(frei))
   const anker=new V(...a.magHold)
   if(h==='L')anker.x=Math.abs(anker.x)
   assert(griff.distanceTo(anker)<23,name+' Griffkontakt '+griff.toArray())
   return {griff,mag:lage(a.spare),finger:lage(frei.getObjectByName('Kleiner Finger'))}
  }
  const weg=messen(.81),druck=messen(.99)
  assert([...weg.mag,...druck.mag,...weg.finger,...druck.finger].every(Number.isFinite),name)
  if(['drum','twin','rad75','speiche80','extra','compactDrum','stick'].includes(magazine)){
   assert(weg.griff.distanceTo(druck.griff)>4,name+' Nachgriff')
   assert.notDeepEqual(weg.finger,druck.finger,name)
  }
  assert.deepEqual(messen(.81),weg,name+' Rücksprung')
  if(id==='mp5'){
   if(!posen.has(h))posen.set(h,new Set())
   posen.get(h).add(weg.mag.map(x=>Math.round(100*x)).join())
  }
  wechsel++
 }
 const ende=current(f.zeige(f.dauer).w)
 assert.equal(ende.mag,capacity(g))
 if(paar)assert.equal(ende.left,capacity(g))
}
for(const h of ['L','R'])assert.equal(posen.get(h).size,7,'Ladebahnen '+h)

for(const schaft of ['draht','telescopic']){
 const {s,g}=spiel('mp5',{schaft})
 function anschlag(aim,sprint=0){
  Object.assign(s.w,{aim,sprint})
  const [a]=bild(s),kappe=schaft==='draht'?a.drahtkappe:a.schubkappe
  return [kappe.position.z,a.points.schaft.position.z,a.schaftEnde]
 }
 const lauf=anschlag(0,1),ruhe=anschlag(0),halb=anschlag(.5),ziel=anschlag(1)
 for(let j=0;j<3;j++){
  assert(lauf[j]<ruhe[j]&&ruhe[j]<halb[j]&&halb[j]<ziel[j],schaft)
  assert(Math.abs(ziel[j]-ruhe[j]-ziel[0]+ruhe[0])<1e-6)
 }
 assert.deepEqual(anschlag(0),ruhe)
 g.geklappt=true
 assert.deepEqual(anschlag(0,1),anschlag(1),schaft+' eingeschoben')
}

function pruefen(teile){
 const {g,profil}=spiel('mp5',teile),f=vorfuehrung(g,profil,'inspect')
 const pose=u=>lage(bild(f.zeige(f.dauer*u))[0].body)
 const vorn=pose(.37),unten=pose(.58)
 pose(1)
 assert.deepEqual(pose(.37),vorn)
 return {vorn,unten}
}
assert.notDeepEqual(pruefen({barrel:'long'}).vorn,pruefen({barrel:'short'}).vorn)
assert.notDeepEqual(pruefen({magazine:'clear'}).unten,pruefen({magazine:'standard'}).unten)

for(const barrel of ['standard','long','heavy'])for(const aim of [0,1]){
 const {s,g}=spiel('mortar',aim?{barrel,optic:'dot'}:{barrel})
 const {w}=s
 w.aim=aim
 const von=muzzle(s)
 function pose(optionen){
  const [a]=bild(s,optionen)
  assert.deepEqual(muzzle(s),von)
  if(aim){
   const ray=new THREE.Raycaster()
   rig.camera.updateMatrixWorld()
   ray.setFromCamera({x:0,y:0},rig.camera)
   const glas=[]
   a.body.traverseVisible(o=>{if(o.name==='Visierglas')glas.push(o)})
   assert(ray.intersectObjects(glas,false).length,'Mörser im Anschlag')
  }
  return {winkel:a.body.rotation.x,arm:hand('L').quaternion.clone(),mund:a.body.localToWorld(laufspitze(a,0)),griff:a.body.worldToLocal(position(hand('R')))}
 }
 const linie=bogenlinie(s,von),flach=pose(),ruhig=pose({motion:true})
 assert.deepEqual(bogenlinie(s,von),linie)
 zusatz(s,g,()=>{})
 const start=pose()
 w.bogenAb111=s.t-.09
 const halb=pose()
 w.bogenAb111=s.t-.18
 const hoch=pose(),still=pose({motion:true})
 assert(Math.abs(flach.winkel-start.winkel)<1e-7)
 if(!aim)assert(flach.winkel<halb.winkel&&halb.winkel<hoch.winkel&&still.winkel<hoch.winkel)
 else assert.equal(flach.winkel,hoch.winkel)
 assert(flach.arm.angleTo(hoch.arm)>.04)
 assert(ruhig.mund.distanceTo(still.mund)<1e-6)
 assert(abflug120(s,von).pitch>1)
 for(const q of [start,halb,hoch]){
  assert(flach.mund.distanceTo(q.mund)<1e-6,barrel+' Mündung')
  assert(flach.griff.distanceTo(q.griff)<1e-6,barrel+' Abzug')
 }
}
// Ein Zielpunkt abseits der Mitte macht ein abruptes Wegfallen der
// Laufkorrektur am ersten Bild der nächsten Bewegung messbar.
for(const art of ['sprint','aim','reload','wechsel']){
 const {s,g}=spiel('carbine',{}),{w}=s
 const renderer={...gl,clearDepth(){},render(scene){scene.updateMatrixWorld(true)}}
 const dt=.001
 function live(laufziel){
  rig.render(renderer,s,dt,{low:true,laufziel})
  return rig.scene.getObjectByName('carbine-R').quaternion.clone()
 }
 if(art==='reload')setRounds(g,['normal'])
 if(art==='sprint')w.sprint=.449
 if(art==='aim')w.aim=.769
 const anfang=live({x:.24,y:.19})
 s.t+=dt
 if(art==='sprint')w.sprint=.451
 if(art==='aim')w.aim=.771
 if(art==='reload'){
  updateWeapons(s,{reload:true},dt)
  assert(w.reload)
 }
 if(art==='wechsel'){
  const slot=(w.slot+1)%3
  w.slots[slot]=makeGun('pistol')
  assert(select(w,slot,s.t))
 }
 assert(anfang.angleTo(live())<.012,art+' Übergang')
}
console.log({wechsel,schubstuetzen:2,moerser:6,uebergaenge:4})

// Reproduktionen aus der Prüfung der vollständigen Werkstattvorlagen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current,muzzle} from '../weapons.js'
import {addReserve,halterVorrat} from '../munition.js'
import {groups,validConfig,waehleTeil} from '../ausruestung.js'
import {bewegung136,gueltig136} from '../mechanik136.js'
import {sensor} from '../spezial120.js'
import {startDrohne} from '../spezial136.js'

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const {flugmodelle136}=await import('../arms-flug136.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const draw=s=>rig.probe(renderer,s,{})[0]
const nah=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' statt '+y)
const V=THREE.Vector3
const start=(id,p=entwurf(id,null,'kittaktik'))=>{
 const s=schiessstand(id,{[id]:p})
 s.t=6
 return s
}
let ringe=0,posen=0
{
 const id='sechser',p=entwurf(id,null,true)
 const teile=(c,key)=>groups({id,...c}).find(r=>r.key===key).options
 for(const {value} of teile(p.config,'gehaeuse')){
  const c=waehleTeil({id,...p.config},'gehaeuse',value)
  for(const {value: schaft} of teile(c,'schaft')){
   const config=waehleTeil({id,...c},'schaft',schaft)
   if(!validConfig({id},null,config)||config.extra!=='spare')continue
   const plan={...p,config},g=current(start(id,plan).w)
   for(const n of [0,1,6]){
    addReserve(g,g.selected,n-halterVorrat(g))
    const b=benchModel(id,plan,false,false,g)
    assert.equal(b.getObjectByName('Ausbau · spare')?.parent.name,'Sechsertrommel')
    assert.equal(getrennt(b).length,1,value+' '+schaft+' '+n)
    ringe++
   }
  }
 }
 assert(ringe>=72)
 for(const art of ['inspect','reload','shot']){
  const film=vorfuehrung(current(start(id,p).w),p,art)
  let weg=0
  for(let i=0;i<=32;i++){
   const s=film.zeige(film.dauer*i/32),a=draw(s)
   const ring=a.extras.spare,mitte=a.trommel.worldToLocal(ring.getWorldPosition(new V()))
   assert(ring.visible)
   nah(mitte.distanceTo(new V(0,0,65)),0)
   nah(a.wechselmarke.rotation.z,-current(s.w).chamber*Math.PI/3)
   weg=Math.max(weg,Math.abs(a.swingArm.rotation.z))
   posen++
  }
  if(art!=='shot')assert(weg>1)
 }
}
{
 const s=start('gaemse'),w=s.w,g=current(w),root=new THREE.Group(),flug=flugmodelle136(root)
 const von=new V().copy(muzzle(s)),ziel=von.clone()
 ziel.z-=12
 const ort=()=>{
  flug.update(s,()=>{},()=>von,()=>{})
  return root.getObjectByName('Gämse · Flugmodell').position.clone()
 }
 for(const d of [.032,.08,.11,.15,.28,.36,.385]){
  for(const art of ['leer','fund']){
   delete w.einholen136
   s.t=6+d
   g.mag=0
   w.seil136={start:6,slot:w.slot,art,tempo:11,ziel}
   const vorher=ort()
   bewegung136(s,{alt:true},1/120,()=>{})
   assert(gueltig136(s))
   nah(ort().distanceTo(vorher),0)
   const abstand=vorher.distanceTo(von)
   s.t+=.07
   nah(ort().distanceTo(von),.49+(abstand-.49)*.5)
   w.einholen136.auszug=2
   assert(!gueltig136(s))
  }
 }
}
{
 const s=start('intervention'),winkel=new Set()
 for(let i=0;i<=188;i++){
  s.w.null136=i
  const a=draw(s),q=a.body.getObjectByName('M200 · Rastzeiger')
  nah(a.neu.rad.rotation.x,q.rotation.x)
  const teil=q.rotation.x*7/(2*Math.PI)
  nah(teil,Math.round(teil))
  assert(teil>=0&&teil<=6)
  winkel.add(teil)
 }
 assert.equal(winkel.size,7)
}
{
 const s=start('hornisse')
 const g=current(s.w)
 g.mag=0
 startDrohne(s,{serial:1,load:'normal',origin:muzzle(s)},()=>{})
 s.w.pulses=[{time:6,serial:1,hand:'R',seed:17,rate:.67}]
 let letzte=0
 for(const dt of [.03,.115,.22]){
  s.t=6+dt;s.drohne136.zeit=dt
  const a=draw(s)
  assert.equal(sensor(s),null)
  assert(a.neu.drohne.visible&&a.neu.drohne.position.y>letzte)
  letzte=a.neu.drohne.position.y
 }
 s.t=6.26;s.drohne136.zeit=.26
 assert.equal(sensor(s).art,'fpv')
 assert(!draw(s).neu.drohne.visible)
}
console.log({ringe,posen,rastungen:7,abbruch:14,fpv:true})

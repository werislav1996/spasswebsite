// Die letzte Pose vor und die erste Pose nach dem Modellwechsel müssen
// unter dem Bildrand liegen. Abgeworfene Magazine bleiben Weltobjekte.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {schiessstand} from '../progress.js'
import {select,current,updateWeapons,makeGun} from '../weapons.js'
import {ziehzeit} from '../wechsel77.js'
import {modelle} from '../werkstatt-suche.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),v=new THREE.Vector3()
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(scene,k){
 scene.updateMatrixWorld(true)
 k.updateMatrixWorld()
}}
const fehler=[]
let bilder=0,wechsel=0,abbruch=0
function zeichne(s,id,pruefen=false){
 const w=s.w,alter=w.outgoing?.gun.id??current(w).id
 const zuvor=[w.serial,w.pulses.length,w.events.length,current(w).mag,current(w).reserve,w.draw,w.ready]
 rig.render(renderer,s,0,{low:true})
 assert.deepEqual([w.serial,w.pulses.length,w.events.length,current(w).mag,current(w).reserve,w.draw,w.ready],zuvor)
 const b=rig.scene.getObjectByName(alter+'-R')
 assert(b.visible&&b.matrixWorld.elements.every(Number.isFinite),alter)
 bilder++
 if(pruefen){
  const y=Math.tan(rig.camera.fov*Math.PI/360),x=y*rig.camera.aspect
  let oben=-Infinity,teil
  b.traverseVisible(o=>{
   if(!o.geometry?.attributes.paint||o.material.defines?.INK)return
   const {position}=o.geometry.attributes
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
    if(v.z>=-4||Math.abs(v.x)>-x*v.z)continue
    const h=v.y-y*v.z
    if(h>oben){oben=h;teil=o.parent.name}
   }
  })
  if(oben>0)fehler.push([id,alter,w.outgoing?'senken':'ziehen',teil,Math.ceil(oben)])
 }
 return b.position.clone()
}
const wahl=process.argv.slice(2)
for(const id of wahl.length?wahl:modelle){
 for(const hoch of [false,true]){
  Object.assign(renderer.domElement,hoch?{width:360,height:740}:{width:854,height:480})
  const s=schiessstand(id),w=s.w,g=current(w)
  s.t=5
  const slot=w.slot,neu=(slot+1)%3
  w.slots[neu]=makeGun(id==='pistol'?'carbine':'pistol')
  const tick=(dt,input={})=>{s.t+=dt;updateWeapons(s,input,dt)}
  zeichne(s,id)
  // Ein angebrochener Wechsel und ein Schuss, jeweils über den
  // normalen Spielpfad. Für Spezialwerkzeuge die Ruhepose verwenden.
  if(['carbine','mp5','g36c','m82','fern','mg34','pistol','g11','lewis','bren','calico','striker','six12','chauchat','dp27','m1919','sg550'].includes(id)){
   tick(1/120,{pressed:true,fire:true})
   zeichne(s,id)
   if(hoch){
    tick(Math.max(.3,g.fireAt-s.t+.01))
    tick(1/120,{reload:true})
    assert(w.reload,id+' Nachladen')
    tick(w.reload.duration*.46)
    abbruch++
   }
  }
  const anfang=zeichne(s,id)
  assert(select(w,neu,s.t))
  const ab=zeichne(s,id)
  if(hoch&&w.outgoing&&w.outgoing.gun.id===id&&anfang.distanceTo(ab)>.25)
   fehler.push([id,'Sprung beim Abbrechen',anfang.distanceTo(ab)])
  tick(w.draw-s.t-.00001)
  zeichne(s,id,true)
  tick(.00001)
  zeichne(s,id,true)
  const ziel=current(w)
  assert.equal(ziel.id,w.slots[neu].id)
  assert(Math.abs(w.ready-w.draw-ziehzeit(ziel))<.00001)
  tick(ziehzeit(ziel))
  zeichne(s,id)
  assert(select(w,slot,s.t))
  tick(w.draw-s.t)
  zeichne(s,id,true)
  tick(ziehzeit(current(w)))
  zeichne(s,id)
  wechsel+=2
 }
}
console.log({bilder,wechsel,abbruch,fehler:fehler.slice(0,35),anzahl:fehler.length})
assert.equal(fehler.length,0)

// A02, A03, A08, A10. Echte Geometrien und aktuelle Weltgelenke,
// ganz ohne Renderkontext oder Änderung des simulierten Zustands.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {injure} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {dist,eyes,face} from '../space.js'
import {ruhePose} from '../impact-gelenke.js'
import {weaponStep} from '../dienst-sturz.js'
import './anwesenheit.mjs'

const {cast}=await import('../actors.js')
const {createFX}=await import('../fx.js')
const scene=new THREE.Scene(),assets=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const crew=cast(scene,assets,newGame('combat')),fx=createFX(scene)
const camera=new THREE.PerspectiveCamera(67,16/9,.048,196)
const punkt=(node,...xyz)=>node.localToWorld(new THREE.Vector3(...xyz))
const nah=(a,b)=>assert(a.distanceTo(b)<.0001,JSON.stringify([a,b]))
const dt=1/120
function setup(yaw){
 const s=newGame('combat'),e=s.enemies[1]
 s.t=1
 // Kontrollfall für physische Verluste bei noch vorhandenen HP.
 Object.assign(e,{x:18,y:0,z:52,yaw,hp:220,state:'combat'})
 Object.assign(s.p,{x:18,z:55})
 crew.select(s);fx.reset()
 const r=crew.rigs[e.id]
 function draw(gore='full',far=false){
  const before=JSON.stringify(s.enemies)
  camera.position.set(e.x,1.6,e.z+(far?31:3));camera.lookAt(e.x,1.6,e.z);camera.updateMatrixWorld()
  const opt={gore,camera,viewHeight:648,low:far}
  crew.update(s,0,opt);fx.update(s,0,opt)
  assert.equal(JSON.stringify(s.enemies),before,'Das Zeichnen darf die Simulation nicht verändern')
  r.root.updateWorldMatrix(true,true)
  r.root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 const emit=ev=>fx.event(s,ev,{gore:'full'})
 function hit(zone,id='m82',damage=55){
  injure(s,e,damage,koerper(e,s.t)[zone],id,emit,{owner:'player',direct:true})
 }
 function tick(n){
  for(let i=0;i<n;i++){s.t+=dt;weaponStep(s,e,dt,emit)}
 }
 draw()
 return {s,e,r,draw,hit,tick}
}
for(const yaw of [0,Math.PI/2,Math.PI,-.71])for(const zone of ['armL','armR','legL','legR']){
 const {s,e,r,draw,hit,tick}=setup(yaw)
 assert(r.extras.get('Pistole im Holster').visible)
 assert.equal(r.equipped||r.job.id,'mp')
 const side=zone.endsWith('R')?0:1,arm=zone.startsWith('arm'),limb=arm?'arm':'leg'
 const original=koerper(e,s.t).handR
 hit(zone)
 assert(e.hp>0&&e.impact.missing[zone]&&e.parts[zone])
 nah(new THREE.Vector3().copy(e.drop),original)
 const count=()=>Object.keys(e.parts).length
 const same=e.parts[zone]
 for(const gore of ['full','reduced','off','full']){
  for(const far of [false,true]){
   draw(gore,far)
   assert.equal(r.limbs[side][limb].visible,gore!=='full')
   assert(r.limbs[1-side][limb].visible)
   const detached=r.extras.get('Lose Teile · '+zone)
   assert.equal(detached.visible,gore==='full')
   if(detached.visible)nah(punkt(detached),same)
   assert.equal(count(),1);assert.equal(e.parts[zone],same)
   assert(!r.weapon.visible&&r.extras.get('Pistole im Holster').visible)
   if(gore==='off')assert.equal(fx.statistics().decals,0)
  }
 }
 tick(104)
 if(!arm)e.impact.posture='ground'
 draw()
 assert(r.weapon.visible&&!r.extras.get('Pistole im Holster').visible)
 assert.equal(r.equipped,'pistol')
 const j=r.limbs[zone==='armR'?1:0],p=koerper(e,s.t)
 assert.equal(r.weapon.parent,j.elbow)
 nah(punkt(j.wrist),p[zone==='armR'?'handL':'handR'])
 nah(punkt(r.weapon,0,-.224,.096),p.muzzle)
 nah(punkt(r.head),p.head)
 if(arm){
  const second=side?'armR':'armL'
  hit(second)
  draw()
  assert(e.hp>0&&e.impact.missing[second]&&count()===2)
  assert(!r.weapon.visible&&e.sideDrop&&r.second.loot.visible&&r.loot.visible)
  assert.equal(e.drop.gun.id,'mp');assert.equal(e.sideDrop.gun.id,'pistol')
  assert(r.limbs.every(j=>!j.arm.visible&&j.leg.visible))
 }
 // Gleiche Slotnummer, neue Person. Weder das austauschbare Waffenmodell
 // noch ein Teil der alten Uniform darf die neue Generation überleben.
 const fresh=newGame('combat').enemies[1]
 fresh.generation=(e.generation||0)+1;s.enemies[e.id]=fresh
 draw()
 assert.equal(r.actor,fresh)
 assert(r.head.visible&&r.helm.visible&&r.limbs.every(j=>j.leg.visible&&j.arm.visible))
 assert.equal(r.weapon.parent,r.limbs[0].elbow)
 assert(!r.loot.visible&&!r.second?.loot.visible)
 assert.equal(r.equipped,'mp')
 for(const [name,g] of r.extras)if(name.startsWith('Lose Teile'))assert(!g.visible)
}
console.log('Alle vier Seiten in vier Blickrichtungen, Holster, Griffseite, Mündung, Doppelverlust, LOD und neue Generation bestanden.')

{
 const {s,e,r,draw,hit}=setup(Math.PI)
 hit('head','m82',300)
 assert(!e.hp&&e.impact.missing.head)
 const death=JSON.stringify(e)
 for(const gore of ['full','reduced','off','full']){
  draw(gore)
  const p=ruhePose(e)
  assert.equal(r.head.visible,gore!=='full')
  assert(!r.helm.visible&&r.extras.get('Lose Teile · helmet').visible)
  assert.equal(r.extras.get('Halsabschluss').visible,gore==='full')
  nah(punkt(r.body),p.hip);nah(punkt(r.head),p.head)
  assert.equal(JSON.stringify(e),death)
 }
}

{
 const {s,e,draw,hit}=setup(1)
 hit('legL','pistol',12)
 const fire=scene.getObjectByName('Flammenkern')
 e.burn={id:'pistol',anchor:'legL',until:5}
 const origin=()=>{
  const m=new THREE.Matrix4()
  assert(fire.count>0)
  fire.getMatrixAt(0,m)
  return new THREE.Vector3().setFromMatrixPosition(m)
 }
 draw('off');const p=origin()
 draw('reduced');nah(origin(),p)
 e.x+=1.2;e.z-=.8
 draw('full');nah(origin(),p.add(new THREE.Vector3(1.2,0,-.8)))
 delete e.burn;draw();assert.equal(fire.count,0)
}
console.log('Kopf und Helm getrennt, kein erneutes Ereignis, Brand am bewegten Modell und vollständiges Erlöschen bestanden.')

// Derselbe Eingabestrom durchläuft das normale Spiel und die drei
// Darstellungsstufen. Auch die Flug- und Zielzustände müssen gleich bleiben.
{
 const start=newGame('combat')
 start.t=2;start.trainingDamage=false
 Object.assign(start.p,{x:18,z:58,yaw:0,pitch:0})
 Object.assign(start.enemies[1],{x:18,z:51,yaw:Math.PI,stun:2.1})
 function durchlauf(gore){
  const s=structuredClone(start),e=s.enemies[1],opt={gore,camera,viewHeight:648}
  crew.select(s);fx.reset()
  const schuesse=[]
  function emit(q){
   if(q.type==='hostile')schuesse.push([q.id,q.attacker,q.pos])
   fx.event(s,q,opt)
  }
  for(let i=0;i<250;i++){
   const fire=i===0||i===35
   if(fire){
    const p=koerper(e,s.t).legR
    s.p.yaw=face(s.p,p);s.p.pitch=Math.atan2(p.y-eyes(s.p).y,dist(s.p,p))
   }
   step(s,{pressed:fire,fire},dt,emit)
   if(i%4===0){crew.update(s,dt*4,opt);fx.update(s,dt*4,opt)}
  }
  assert.equal(e.hp,11);assert(schuesse.some(([,id])=>id===e.id))
  return {schuesse,enemies:s.enemies,w:s.w,stats:s.stats,energy:s.energy,damage:s.damage}
 }
 const ref=durchlauf('full')
 for(const gore of ['reduced','off'])assert.deepEqual(durchlauf(gore),ref)
}
console.log('Gleiche Eingaben auf Voll, Reduziert und Aus mit identischem Schuss-, KI-, Waffen- und Fokuszustand bestanden.')

import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {aimHit,injure} from '../combat.js'
import {makeGun} from '../weapons.js'
import {setDuel} from '../dienst-einsatz.js'
import {restore} from '../save.js'
import {stance,followTurn} from '../dienst-haltung.js'
import {trefferImpuls} from '../trefferklang.js'
import {eyes} from '../space.js'
import './anwesenheit.mjs'

const {cast}=await import('../actors.js')
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(67,16/9,.048,196)
const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
const dt=1/120,emit=()=>{},crew=cast(scene,images,newGame())
const profiles=()=>crew.rigs.map(r=>r.profile)
const point=(joint,...xyz)=>joint.localToWorld(new THREE.Vector3(...xyz))
const face=r=>r.mimic.face.children[0].geometry
const equipment=r=>r.equipped||r.job?.id
function update(s,opt={}){
 const before=JSON.stringify(s.enemies)
 crew.update(s,dt,{gore:'full',...opt})
 assert.equal(JSON.stringify(s.enemies),before,'Darstellung verändert Gegnerzustand')
 for(const r of crew.rigs){
  r.root.updateMatrixWorld(true)
  r.root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),r.root.name))
 }
}
function change(s){crew.select(s);update(s)}
{
 const s=newGame('combat')
 s.t=1;change(s)
 const e=s.enemies[1],r=crew.rigs[1],head=face(r),joints=Object.values(r.mimic)
 const ids=profiles()
 assert.equal(new Set(ids).size,3)
 assert.deepEqual(crew.rigs.map(equipment),['pistol','mp','carbine'])
 const view=(distance,fov)=>{
  camera.position.set(e.x,1.65,e.z+distance);camera.lookAt(e.x,1.65,e.z)
  camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  update(s,{camera,viewHeight:648,low:true})
  assert.deepEqual(profiles(),ids)
  assert(joints.every((j,i)=>j===Object.values(r.mimic)[i]))
  return r.lod
 }
 assert.equal(view(25,67),0)
 const coarse=face(r)
 assert(coarse!==head&&coarse.attributes.position.count<head.attributes.position.count)
 assert.equal(view(7,67),1)
 assert.equal(view(25,7.55),2)
 assert.equal(face(r),head)
 for(let i=0;i<8;i++){
  view(25,67);assert.equal(face(r),coarse)
  view(1.6,67);assert.equal(face(r),head)
 }
 e.flashUntil=s.t+.4;update(s)
 assert(r.mimic.pupils.visible&&r.mimic.lids.scale.y<.1)
 e.flashUntil=0;e.disarmed=true;update(s);assert(!r.weapon.visible)
 e.rearm={gun:makeGun('rifle'),from:2};e.rearmAt=0;update(s)
 assert(r.weapon.visible&&equipment(r)==='rifle'&&face(r)===head)
 const old=s.enemies.slice()
 for(const q of old)injure(s,q,200,eyes(q),'rifle',emit,{owner:'player',direct:true})
 Object.assign(e,{helmetHit:1,vestHit:1,sever:{limb:'arm',side:1}})
 update(s)
 assert(!r.limbs[0].arm.visible&&r.helmetScar.visible&&r.vestScar.visible)
 for(let i=0;i<750&&s.enemies.some(q=>!q.hp);i++)step(s,{},dt,emit)
 update(s)
 assert.deepEqual(profiles(),ids)
 assert.equal(equipment(r),'mp');assert.equal(face(r),head)
 assert(!r.helmetScar.visible&&!r.vestScar.visible)
 for(const [i,q] of s.enemies.entries()){
  const rig=crew.rigs[i]
  assert(q!==old[i]&&q.antritt&&rig.actor===q)
  assert(rig.limbs.every(l=>l.arm.visible&&l.leg.visible))
 }
}
{
 const s=newGame();change(s)
 const ids=profiles(),heads=crew.rigs.map(face)
 assert(new Set(ids.slice(0,-1)).size>=4);assert.equal(ids.at(-1),4)
 const restored=restore(JSON.stringify(s))
 assert(restored)
 for(const op of ['tower','villa','port','vault',null])change(newGame(false,op))
 change(restored)
 assert.deepEqual(profiles(),ids)
 crew.rigs.forEach((r,i)=>assert.equal(face(r),heads[i]))
 const a=s.enemies[1],b=s.enemies[2]
 Object.assign(a,{assisting:2,x:b.x+.64,y:b.y,z:b.z})
 b.rescuedBy=1
 change(s)
 assert(!crew.rigs[1].weapon.visible&&!crew.rigs[2].weapon.visible)
 assert(crew.rigs[1].body.position.y<.75&&crew.rigs[2].body.position.y<.65)
 delete a.assisting;delete b.rescuedBy
 a.reload=1;update(s);assert(crew.rigs[1].weapon.visible)
}
console.log('Identitäten, LOD und Zoom, Waffe, Verwundete, neue Welle, Kontrollpunkt und Gelenke bestanden.')

// Körperzylinder bis 1,50 m, Wertung Kopf über 1,48 m. Der Helm
// hat keinen eigenen Schutz und erweitert den Zylinder nicht.
for(const duck of [0,.23])for(const yaw of [0,.93,Math.PI])for(const walk of [0,1.7]){
 const s=newGame('combat'),e=s.enemies[2]
 Object.assign(e,{x:18,z:52,yaw,duck,walk,state:'combat'})
 s.t=1.2;change(s)
 const r=crew.rigs[2]
 for(const h of [-.108,.033,.123]){
  const at=point(r.head,0,h,.134)
  assert(at.y+duck>1.5&&at.y+duck<1.92&&Math.hypot(at.x-e.x,at.z-e.z)<.245,JSON.stringify({duck,yaw,walk,h,at}))
  for(const side of [-1,1]){
   const hit=aimHit(s,{...at,x:at.x-2*side},{x:side,y:0,z:0},3)
   assert.equal(hit.victim,e)
   injure(s,e,1,hit.at,'pistol',emit,{owner:'player',direct:true})
   assert.equal(e.zone,'head')
  }
 }
 e.yaw=Math.PI
 const at=y=>aimHit(s,{x:e.x,y:y-duck,z:e.z+1},{x:0,y:0,z:-1},2)
 assert.equal(at(1.91).victim,e);assert.equal(at(1.93).victim,null)
 for(const y of [1.48,1.49]){
  const hit=at(y);injure(s,e,1,hit.at,'pistol',emit)
  assert.equal(e.zone,y===1.48?'torso':'head')
 }
}
{
 const s=newGame('combat');s.t=1
 for(const e of s.enemies)Object.assign(e,{yaw:0,state:'combat'})
 change(s)
 for(const r of crew.rigs.slice(1)){
  const trigger=point(r.limbs[0].wrist),fore=point(r.limbs[1].wrist)
  assert(trigger.distanceTo(point(r.weapon))<.001)
  assert(fore.distanceTo(point(r.weapon,.007,-.198,.023))<.015)
  const stock=point(r.weapon,0,.335,.023)
  assert(stock.distanceTo(point(r.limbs[0].arm))<.122)
 }
 const e=s.enemies[1],r=crew.rigs[1],before=r.body.rotation.y
 e.yaw+=.19;s.t+=1/30;update(s)
 const first=r.body.rotation.y-before
 assert(first>.08&&first<.19)
 assert(r.head.rotation.y<.32-first)
 for(let i=0;i<60;i++){s.t+=dt;followTurn(e,s.t)}
 update(s);assert(Math.abs(r.body.rotation.y-before)<.002)
 e.walk=1.7;update(s)
 const stepA=r.limbs[0].leg.rotation.x
 e.phase+=Math.PI;update(s)
 assert(stepA*r.limbs[0].leg.rotation.x<0)
}
console.log('Kopfzylinder, Wertungsgrenze, Standbein, beide Griffe, Kolben und Drehung bestanden.')
{
 const s=newGame('combat'),e=s.enemies[1];s.t=2
 const hit=(serial,thermal=false)=>injure(s,e,2,{x:e.x,y:1.17,z:e.z},thermal?'flamer':'pump',emit,{serial,thermal})
 hit(27);s.t+=.072;hit(27)
 assert.equal(trefferImpuls(e).start,2)
 assert(stance(e,s.t,0).age>.07)
 hit(28);assert.equal(stance(e,s.t,0).age,0)
 const lead=s.t
 for(let j=0;j<4;j++){
  hit(30+j,true)
  assert.equal(trefferImpuls(e).start,lead)
  assert(stance(e,s.t,0).force<.05);s.t+=.1
 }
 hit(34,true);assert.equal(trefferImpuls(e).start,s.t)
 assert.equal(trefferImpuls(structuredClone(e)),undefined)
}
console.log('Ein Bewegungsbeginn je Schuss, getrennte Salven, reduzierte Hitzereaktion bestanden.')

// Reale Anker am Korrektor. Die sichtbare Mitte beider Scharniere muss
// sich mit dem normalen Schussweg und der unveränderten Frontprüfung öffnen.
{
 const s=newGame(),boss=s.enemies.at(-1)
 s.t=5;s.flags.swap=true;s.stage=5;s.bossAt=4.45
 Object.assign(boss,{deployAt:4.45,state:'combat',yaw:Math.PI})
 change(s)
 const r=crew.rigs[boss.id]
 assert(r.switchBox.visible&&r.lead.visible)
 assert(point(r.switchBox).distanceTo(point(r.limbs[1].wrist))<.11)
 s.t+=2
 Object.assign(boss,{x:49.8,y:5,z:39})
 Object.assign(s.p,{x:49.8,y:5,z:41.4})
 update(s)
 assert(r.cord.visible&&r.shield.visible)
 assert(r.links.every(l=>l.scale.y>0))
 for(const [j,hinge] of r.hinges.entries()){
  const at=point(hinge)
  assert(Math.abs(Math.abs(at.x-boss.x)-.527)<.175)
  assert(Math.abs(at.y-boss.y-1.472)<.225)
  const contact=aimHit(s,{x:at.x,y:at.y,z:at.z+1},{x:0,y:0,z:-1},2)
  assert.equal(contact.victim,boss)
  injure(s,boss,15,contact.at,'pistol',emit,{owner:'player',direct:true})
  update(s)
  assert(!r.hinges[j].visible)
 }
 assert(!boss.shield&&s.flags.broken)
 s.t+=.19;update(s)
 assert(r.stamp.visible&&r.cord.visible)
 const end=point(r.links.at(-1),0,.5,0)
 assert(end.distanceTo(point(r.limbs[0].wrist))<.02)
 s.t+=.83;update(s)
 assert(!r.shield.visible&&!r.cord.visible&&r.stamp.visible)
 const lead=crew.rigs.find(q=>q.plates)
 const chief=s.enemies[crew.rigs.indexOf(lead)]
 assert(lead.plates.every(j=>j.visible))
 chief.rallyAt=s.t;s.t+=.25;update(s)
 assert(lead.plates[0].position.x<-.25&&lead.plates[1].position.x>.25)
 s.t+=.32;update(s);assert(lead.plates.every(j=>!j.visible))
}
{
 const s=newGame(),i=setDuel(s),e=s.enemies[i]
 change(s)
 const r=crew.rigs[i],head=face(r)
 assert(r.visor.visible&&e.visor===2)
 for(const remaining of [1,0]){
  injure(s,e,16,{x:e.x,y:e.y+1.65,z:e.z},'pistol',emit,{owner:'player',direct:true})
  s.t+=.09;update(s)
  assert.equal(e.visor,remaining)
  assert.equal(r.visor.visible,!!remaining)
  if(remaining)assert(r.visor.rotation.x<0)
  assert.equal(face(r),head)
 }
}
console.log('Hängeschalter, Scharniere, Griff am Seil, Stempel, Platten und Visier bestanden.')

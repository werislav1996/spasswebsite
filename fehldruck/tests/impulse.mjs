// node tests/impulse.mjs · A07, feste Weltzeit. Kein Renderer und kein
// Ersetzen des Raketenkontakts durch direkten Flächenschaden.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {fly,shot,injure} from '../combat.js'
import {eyes,vec,len,dist,clear} from '../space.js'
import {makeGun} from '../weapons.js'
import {koerper} from '../impact-pose.js'
import {liftTravel} from '../assignments.js'
import {restore} from '../save.js'
import {fallAuswahl,bodyStep,weaponStep,ruhePose,druckstoss,dropGun,validateFalls,
 abtrennen,fallUebergabe,fallBudget} from '../dienst-sturz.js'

const dt=1/120,nop=()=>{}
function szene(){
 const s=newGame(false,'tower')
 s.t=10;s.energy=0
 return s
}
function sturz(s,x,y,z,yaw,push,i=0){
 return Object.assign(s.enemies[i],{x,y,z,hp:0,yaw,state:'dead',dead:s.t,fall:yaw,push,fallStyle:'back'})
}
function laufen(s,schritte){
 for(let i=0;i<schritte;i++){
  s.t+=dt
  const budget=fallAuswahl(s)
  for(const e of s.enemies){
   if(!e.hp)bodyStep(s,e,dt,nop,budget.has(e))
   if(e.drop||e.parts||e.sideDrop)weaponStep(s,e,dt,nop)
  }
  assert(s.enemies.filter(e=>e.bodyFall?.nodes).length<=fallBudget)
 }
}
function bilanz(s,e){
 const {kills,hits,ko,heads}=s.stats
 return {kills,hits,ko,heads,energy:s.energy,dead:e.dead,hp:e.hp,gun:structuredClone(e.drop?.gun),id:e.drop?.dropId}
}
{
 const s=szene(),e=s.enemies[0]
 Object.assign(e,{x:4,y:5,z:5.11,yaw:0})
 Object.assign(s.p,{x:4,y:5,z:1.05,yaw:Math.PI,pitch:-.45})
 injure(s,e,150,eyes(e),'pistol',nop,{owner:'player',direct:true,source:eyes(s.p),velocity:vec(Math.PI)})
 laufen(s,555)
 assert.equal(e.bodyFall.nodes,undefined);assert(!e.bodyFall.simple&&e.bodyFall.rest)
 const vorher=structuredClone(ruhePose(e)),konto=bilanz(s,e),events=[],emit=q=>events.push(q)
 assert.equal(konto.energy,50)
 shot(s,{id:'rocket',type:'shot',origin:eyes(s.p),owner:'player',damage:190,range:110,
  yaw:s.p.yaw,pitch:s.p.pitch,pellets:1,spread:0,seed:99,serial:1},emit)
 assert.equal(s.projectiles[0]?.item,'rocket')
 for(let i=0;i<120&&s.projectiles.length;i++){s.t+=dt;fly(s,dt,emit)}
 assert.equal(events.filter(q=>q.type==='boom').length,1)
 assert(!events.some(q=>q.type==='kill'))
 assert(e.bodyFall.simple&&e.bodyFall.start>e.dead&&e.drop.motion)
 // Unmittelbar nach der Explosion und ohne Fortschritt der Weltzeit.
 bodyStep(s,e,0,emit,true);weaponStep(s,e,0,emit)
 assert.deepEqual(ruhePose(e),vorher)
 const gespeichert=restore(JSON.stringify(s),'tower')
 assert(gespeichert)
 laufen(s,540);laufen(gespeichert,540)
 assert(e.z>8&&e.y<4.5&&e.bodyFall.roll>1)
 assert.deepEqual(bilanz(s,e),konto)
 assert.deepEqual(ruhePose(e),ruhePose(gespeichert.enemies[e.id]))
 assert(!e.bodyFall.nodes&&!e.bodyFall.simple)
 assert.deepEqual(gespeichert.enemies[e.id].drop,e.drop)
}
{
 // Symmetrischer Abstand zum Druckzentrum. Die Bürowand steht bei x=14.
 const s=szene(),a=sturz(s,13,0,21,Math.PI,1.5),b=sturz(s,17,0,21,Math.PI,1.5,1)
 const src={x:15,y:.55,z:20}
 laufen(s,560)
 assert(Math.abs(len(src,a)-len(src,b))<.001)
 assert(!clear(s,src,ruhePose(a).hip)&&clear(s,src,ruhePose(b).hip))
 const alt=structuredClone(a),start=structuredClone(b)
 druckstoss(s,src,6,9);laufen(s,95)
 assert.deepEqual(a,alt);assert(dist(start,b)>.58)
}
for(const push of [1.45,4.2,6.25]){
 const s=szene(),e=sturz(s,28,5,33.52,0,push)
 let querungen=0
 for(let i=0;i<555;i++){
  const alt={...ruhePose(e)?.hip}
  laufen(s,1)
  const q=ruhePose(e).hip
  if(alt.z>33&&q.z<=33){querungen++;assert(Math.min(alt.y,q.y)>6.17)}
 }
 assert.equal(querungen,Number(push>6))
 assert.equal(e.y,push>6?0:5)
}
for(const push of [1.4,7]){
 const s=szene(),e=sturz(s,1.25,0,12,-Math.PI/2,push)
 laufen(s,555)
 assert.equal(!!s.damage['tower-x0f0-1'],push>6)
 assert(e.x>0,'Die Aussenbegrenzung bleibt bestehen')
}
{
 const s=szene(),posten=Array.from({length:fallBudget+4},(_,i)=>sturz(s,15+i*.44,0,21,Math.PI,1.5,i))
 Object.assign(s.p,{x:18.88,y:0,z:21})
 laufen(s,12)
 assert.equal(posten.filter(e=>e.bodyFall.nodes).length,fallBudget)
 assert(posten.at(-1).bodyFall.nodes&&!posten[0].bodyFall.nodes&&posten[0].bodyFall.simple)
 laufen(s,552)
 const alt=posten.map(e=>({x:e.x,z:e.z}))
 assert(posten.every(e=>!e.bodyFall.nodes&&!e.bodyFall.simple))
 druckstoss(s,{x:17,y:.8,z:20},6,9)
 laufen(s,60)
 assert(posten.every((e,i)=>dist(e,alt[i])>.15&&validateFalls(s,e)))
 assert.equal(posten.filter(e=>e.bodyFall.nodes).length,fallBudget)
 laufen(s,510)
 assert(posten.every(e=>!e.bodyFall.nodes&&!e.bodyFall.simple))
}
{
 const s=szene(),e=s.enemies[0]
 Object.assign(e,{x:17,y:0,z:21,yaw:Math.PI})
 injure(s,e,136,{x:16.74,y:.58,z:21},'rocket',nop,{owner:'player',direct:true,druck:155,
  explosive:true,environment:true,source:{x:17,y:.2,z:19},impuls:1,velocity:vec(Math.PI),
  exposure:{armL:121,legR:145,armR:140,legL:149,head:162}})
 for(const key of ['armL','armR','legL','legR']){
  const q=e.parts[key]
  assert(q&&q.motion&&e.impact.missing[key])
  assert.equal(abtrennen(s,e,key,vec(Math.PI),8),false)
  assert.equal(e.parts[key],q)
 }
 assert(e.parts.armL.motion.vz>e.parts.legL.motion.vz)
 const vorher=bilanz(s,e)
 laufen(s,565)
 const q=e.parts.armL
 assert(!q.motion)
 const alt={...q}
 druckstoss(s,{x:q.x-.35,y:q.y+.4,z:q.z-.7},2.8,5)
 assert(q.motion&&q.motion.vz>0);laufen(s,55)
 assert(dist(q,alt)>.32);assert.deepEqual(bilanz(s,e),vorher)
 assert(validateFalls(s,e))
 const kaputt=structuredClone(e)
 kaputt.parts.legL.x=NaN
 assert(!validateFalls(s,kaputt))
}
{
 // Tod in der niedrigen Haltung und verlorene Waffe an der linken Hand.
 const s=szene(),e=sturz(s,15.6,0,21,Math.PI,1.3)
 e.impact={hand:-1,damage:{armR:100,legR:100},missing:{},posture:'ground',pistol:true}
 const pose=koerper(e,s.t)
 const a=dropGun(s,e,e,makeGun('mp'),'drop',pose,1)
 const b=dropGun(s,e,e,makeGun('pistol'),'sideDrop',pose)
 assert.notEqual(a.dropId,b.dropId);assert.equal(len(b,pose.handL),0)
 fallUebergabe(s,e,pose)
 assert(len(ruhePose(e).head,pose.head)<.001)
 laufen(s,1);assert(ruhePose(e).head.y<.62)
 const kaputt=structuredClone(e)
 kaputt.sideDrop.dropId=a.dropId
 assert(!validateFalls(s,kaputt))
 laufen(s,555)
 const vor=structuredClone(e)
 e.ko=true
 druckstoss(s,{x:15,y:.35,z:21},5,9)
 assert.deepEqual(e.bodyFall,vor.bodyFall)
}
{
 const s=szene(),e=sturz(s,29,5,2,Math.PI,1.5)
 dropGun(s,e,e,makeGun('pistol'))
 laufen(s,555)
 const hoch=ruhePose(e).head.y,griff=e.drop.y
 s.transit={kind:'lift',from:{y:5},to:{y:10},turn:0,turned:0}
 for(let i=0;i<=120;i++)liftTravel(s,i/120)
 assert(Math.abs(ruhePose(e).head.y-hoch-5)<.0001)
 assert(Math.abs(e.drop.y-griff-5)<.0001)
}
console.log('A07 · Raketenkontakt, Ruhepose, Treppe, Wand, Geländer, Glas, zehn Körper, Teile, Beute und Lift bestanden.')

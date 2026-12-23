// node tests/b06-betaeubung.mjs · reale Treffer, Dienstablauf und Speicherprüfung
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {shot,fly,ai,fireBack,active} from '../combat.js'
import {initialAmmo,loadName,loadTypes,roundsOf,reserveOf} from '../munition.js'
import {loadedSpec,cartridge,makeGun,current} from '../weapons.js'
import {flash} from '../dienst-technik.js'
import {launchSalvo,validProjectiles} from '../flugbahn.js'
import {duty,posts} from '../dienst.js'
import {eyes} from '../space.js'
import {restore} from '../save.js'

const dt=1/120
function szene(index=0){
 const s=newGame(),e=s.enemies[index],events=[],emit=q=>events.push(q)
 s.t=s.uiTime=8;s.flags.call=s.flags.shot=true;s.vanAt=0
 Object.assign(s.p,{x:17,z:63,y:0,yaw:0,pitch:0,eye:1.18})
 for(const q of s.enemies)if(q!==e)q.stun=100
 Object.assign(e,{x:17,y:0,z:58,yaw:Math.PI,state:'combat',goal:{x:17,y:0,z:63},visible:true,check:0,lastSeen:s.t})
 function kugel(id='pistol'){
  const b=loadedSpec(id,null,'soft')
  return {...makeGun(id),origin:eyes(s.p),range:b.range,damage:b.damage,id,type:'shot',owner:'player',
   hand:'R',load:'soft',serial:++s.w.serial,seed:29,pellets:1,spread:0,yaw:0,pitch:0,silent:true}
 }
 const feuer=id=>shot(s,kugel(id),emit)
 const tick=n=>{for(let j=0;j<n;j++){s.t+=dt;ai(s,dt,emit)}}
 return {s,e,kugel,feuer,tick,emit,events}
}
assert.equal(loadName('pistol','soft'),'Betäubung')
for(const index of [0,13,16]){
 const {s,e,events,feuer,tick,emit}=szene(index)
 assert(index!==16||duty(e,s)===posts.heavy)
 Object.assign(e,{wind:s.t+.001,raise:s.t-.2,aim:eyes(s.p),walk:1,burstLeft:2,reload:s.t+.4,
  leadX:1,leadZ:1,tactic:{kind:'grenade',start:s.t-.1,until:s.t+.01}})
 const hp=e.hp
 feuer()
 assert.equal(e.stun,10)
 assert(hp-e.hp>0&&hp-e.hp<=5)
 assert.equal(e.markUntil,undefined)
 assert(!e.wind&&!e.aim&&!e.visible&&!e.walk&&!e.burstLeft&&!e.reload&&!e.tactic&&!e.leadX&&!e.leadZ)
 assert.equal(e.impact?.last?.stress??0,0)
 fireBack(s,e,eyes(e),eyes(s.p),false,emit,duty(e,s))
 const stand=[e.x,e.y,e.z,e.yaw]
 tick(118)
 assert.deepEqual([e.x,e.y,e.z,e.yaw],stand)
 assert(!e.wind&&!e.walk&&!e.visible&&!e.attacks&&!s.projectiles.length)
 assert(!events.some(x=>x.type==='hostile'))
 feuer()
 assert.equal(e.stun,s.t+2)
 tick(238)
 assert.deepEqual([e.x,e.y,e.z,e.yaw],stand)
 assert(!e.wind&&!e.visible&&!e.attacks)
 tick(16)
 assert(e.visible||e.walk||e.wind||e.attacks,'Dienst nach Ablauf '+index)
}
{
 const {s,e,feuer,emit}=szene()
 e.stun=15
 flash(s,{alt:true},{at:eyes(e)},emit,active)
 const mark=e.markUntil
 assert(mark>s.t)
 feuer()
 assert.equal(e.markUntil,mark)
 assert.equal(e.stun,15)
}
for(const id of ['pistol','eagle']){
 const {s,e,feuer}=szene(17)
 feuer(id)
 assert.deepEqual(e.shield,[1,1])
 assert.equal(e.hp,118);assert.equal(e.stun,0)
 e.yaw=0;feuer(id)
 assert(!e.shield&&e.hp<118&&e.stun===s.t+2)
}
{
 const {e,feuer}=szene(24)
 e.shield=null;e.wind=9
 feuer()
 assert(e.hp>0&&e.stun===0&&e.wind===9)
}
for(const schutz of [{hp:0,dead:8},{resigned:true},{escaped:true},{drillAbsent:true},{onCall:true},{board:1},{schaltet:true},{schlaf:true},{amKabel:true}]){
 const {e,feuer}=szene()
 Object.assign(e,schutz)
 const hp=e.hp
 feuer()
 assert.equal(e.hp,hp);assert.equal(e.stun,0)
}
{
 const {s,e,feuer}=szene()
 s.armory=4
 feuer();assert.equal(e.stun,10)
}
{
 const {s,e,feuer,tick}=szene()
 feuer();e.hp=1;feuer()
 assert.equal(e.hp,0);assert.equal(s.stats.kills,1)
 tick(255);assert.equal(e.hp,0);assert.equal(e.state,'dead');assert.equal(s.stats.kills,1)
}
{
 // Alter interner Schlüssel als Werkstattvorgabe, Vorrat und im Flug.
 const {s,kugel}=szene()
 const g=current(s.w);assert(loadTypes(g.id).includes('soft'))
 s.w.load='soft';initialAmmo(g,'soft')
 const reserve=reserveOf(g,'soft')
 const a=kugel()
 launchSalvo(s,a,[{x:0,y:0,z:-1}])
 assert(validProjectiles(s))
 const v=restore(JSON.stringify(s));assert(v)
 assert.equal(cartridge(v.w),'soft')
 assert.equal(current(v.w).baseLoad,'soft')
 assert(roundsOf(current(v.w)).every(k=>k==='soft'))
 assert.equal(reserveOf(current(v.w),'soft'),reserve)
 for(let j=0;j<6&&v.projectiles.length;j++){v.t+=dt;v.uiTime=v.t;fly(v,dt,()=>{})}
 assert.equal(v.enemies[0].stun,v.t+2)
 const nach=restore(JSON.stringify(v));assert(nach)
 const bis=nach.enemies[0].stun,t=nach.t
 nach.mode='pause'
 for(let i=0;i<60;i++)step(nach,{},dt,()=>{})
 assert.equal(nach.t,t);assert.equal(nach.enemies[0].stun,bis)
}
{
 // Modellmessung mit identischem Zeitpunkt und identischer Gangpose.
 globalThis.window=globalThis
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}})})}
 await import('../../assets/cast/three.min.js')
 const {cast}=await import('../actors.js')
 const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 const {s,e,feuer}=szene()
 const crew=cast(new THREE.Scene(),images,s),rig=crew.rigs[e.id]
 feuer();s.t+=.85
 function haltung(){
  crew.pose(rig,e,s.t,null,null,null,0,s)
  rig.root.updateMatrixWorld(true)
  return [rig.head.rotation.x,rig.limbs[0].arm.rotation.x,rig.limbs[1].arm.rotation.x]
 }
 const gebeugt=haltung();e.stun=0
 const wach=haltung()
 for(let j=0;j<3;j++)assert(Math.abs(gebeugt[j]-wach[j])>.3)
}
console.log('B06 · Schussfolge, Nahkampf, schwere Wache, Schild, Boss, Skriptschutz, Erholung, Pause und Ladepfade bestanden.')

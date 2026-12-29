import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {ai,hurt,injure,shot,active,aimHit,fly} from '../combat.js'
import {rank,serviceGun} from '../dienst.js'
import {commands,counterTarget,runCommand,setDuel,stopCommand,validDuty} from '../dienst-einsatz.js'
import {tacticSolid} from '../dienst-raum.js'
import {tramPose} from '../extras.js'
import {makeGun,GUNS} from '../weapons.js'
import {flightProfiles} from '../flugbahn.js'
import {dist,face,point,stand,eyes,vec,clear,truck,yardLight} from '../space.js'
import {restore} from '../save.js'

const dt=1/120,nop=()=>{}
function fixture(i=2,j=0){
 const s=newGame(),e=s.enemies[i],q=s.enemies[j],events=[]
 const emit=a=>events.push(a)
 s.t=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(s.p,{x:17,z:63,yaw:0})
 for(const b of s.enemies)if(b!==e&&b!==q)b.stun=100
 for(const b of [e,q])if(b)Object.assign(b,{x:b===e?17:18.1,y:0,z:55,yaw:Math.PI,state:'combat',visible:true,
    goal:{x:17,y:0,z:63},lastSeen:s.t,seekAt:99})
 const run=n=>{for(let k=0;k<n;k++){s.t+=dt;ai(s,dt,emit)}}
 const fire=(id,alt=false,damage=15,range=20)=>shot(s,{type:'shot',id,origin:eyes(s.p),seed:37,range,damage,
     pellets:1,spread:0,yaw:s.p.yaw,pitch:s.p.pitch,alt},emit)
 return {s,e,q,events,emit,run,fire}
}
function aim(p,q){p.yaw=face(p,q);p.pitch=Math.atan2(q.y-p.y-p.eye,dist(p,q))}
const duel=op=>{
 const s=newGame(false,op),id=setDuel(s),e=s.enemies[id]
 s.w.slots=['pistol','mp','pump'].map(makeGun);s.w.slot=1
 return {s,e}
}
const ops=[null,'tower','depot','port','tunnel','vault']
for(const op of ops){
 const kind=op||'story',{s,e}=duel(op),events=[]
 assert(rank(e,s)?.leader&&stand(s,s.p.x,s.p.y,s.p.z)&&clear(s,eyes(s.p),eyes(e)))
 assert.equal(s.enemies.filter(q=>!q.drillAbsent).length,3)
 assert.equal(s.enemies.filter(q=>active(s,q)).length,op==='tower'?1:3)
 if(op==='tower')for(const q of s.enemies.filter(q=>q.onCall)){
  assert(stand(s,q.x,q.y,q.z));assert(!clear(s,eyes(s.p),eyes(q)))
 }
 // Der Spieler lässt alle sechs Manöver beginnen. Danach werden Eingaben
 // an die normale Missionsschleife geschickt, ohne Schaden direkt zu setzen.
 for(let i=0;i<1440&&s.p.hp&&e.hp;i++){
  aim(s.p,{x:e.x,y:e.y+1.66,z:e.z})
  const fire=i>520&&i%45<24
  step(s,{aim:true,pressed:fire&&i%45===0,fire,reload:s.w.slots[1].mag===0},dt,a=>events.push(a))
  if(i===511){
   assert(s.command.live,kind)
   if(op==='tower')assert(s.stats.alarms>0&&s.enemies.filter(q=>active(s,q)).length===3)
   if(op==='depot')assert(tramPose(s,69).z<54)
   if(op==='port'||op==='vault')assert(tacticSolid(s)?.high>0)
   if(!op)assert.equal(s.command.pulse,0)
   if(op==='tunnel')assert.equal(s.clouds.filter(q=>q.works).length,3)
  }
 }
 assert.equal(e.hp,0,kind);assert.equal(e.visor,0);assert(s.p.hp>0&&s.stats.shots>2)
 assert(events.some(a=>a.type==='say'&&a.speaker==='Wache'&&a.text===commands[kind].call))
 for(const shotStop of [false,true]){
  const {s}=duel(op)
  step(s,{},dt)
  const panel=point(counterTarget(s).pos)
  for(let i=0;i<16;i++){
   s.p.x=panel.x+Math.cos(i*Math.PI/8)*1.34;s.p.z=panel.z+Math.sin(i*Math.PI/8)*1.34;aim(s.p,panel)
   if(stand(s,s.p.x,s.p.y,s.p.z)&&focus(s)?.key==='counter')break
  }
  assert.equal(focus(s)?.key,'counter',kind)
  if(shotStop)step(s,{fire:true,pressed:true,aim:true},dt)
  else step(s,{use:true},dt)
  assert(s.command.aborted&&s.command.done,kind+' · '+(shotStop?'Schuss':'Benutzen'))
  assert.equal(counterTarget(s),null)
  assert(!stopCommand(s,nop))
 }
}
console.log('Sechs Duelle, sechs Manöver und zwölf Gegenaktionen mit normalen Eingaben bestanden.')

// Die Lichtschranke hält die Kranlast zurück und gibt sie erst nach dem
// Verlassen des Landeplatzes frei. Ein Stopp fährt die Last wieder hoch.
{
 const {s}=duel('port')
 runCommand(s,dt,nop,hurt,nop)
 Object.assign(s.p,{x:54,y:0,z:20})
 for(let j=0;j<650;j++){s.t+=dt;runCommand(s,dt,nop,hurt,nop)}
 assert(s.command.shift>0&&tacticSolid(s).low>=1.8)
 s.p.x=59
 for(let j=0;j<110;j++){s.t+=dt;runCommand(s,dt,nop,hurt,nop)}
 assert.equal(s.command.shift,1);assert(!stand(s,54,0,20))
 assert(stopCommand(s,nop))
 for(let j=0;j<250;j++){s.t+=dt;runCommand(s,dt,nop,hurt,nop)}
 assert.equal(tacticSolid(s),null)
}
{
 const {s}=duel('vault')
 Object.assign(s.p,{x:82,y:0,z:58,crouch:true})
 for(let j=0;j<460;j++){s.t+=dt;runCommand(s,dt,nop,hurt,nop)}
 assert.equal(s.stats.alarms,0)
 s.p.crouch=false;runCommand(s,dt,nop,hurt,nop)
 assert.equal(s.stats.alarms,1)
}
{
 const {s}=duel(null)
 Object.assign(s.p,{x:82.32,y:0,z:53.5})
 for(let j=0;j<500;j++){s.t+=dt;runCommand(s,dt,nop,hurt,nop)}
 assert(s.p.x>84&&s.p.armor<30)
}
for(const cancel of [false,true]){
 const {s,e,q,emit,events,run}=fixture()
 injure(s,e,63,{x:e.x,y:1,z:e.z},'pistol',emit)
 assert.equal(e.rescuedBy,q.id);assert.equal(q.assisting,e.id)
 run(128)
 assert(e.wasDragged&&dist(q,e)<1&&e.z<54.5)
 assert(restore(JSON.stringify(s)))
 const hostile=structuredClone(s);hostile.enemies[e.id].rescuedBy=7
 assert(!validDuty(hostile));assert(!restore(JSON.stringify(hostile)))
 if(cancel)injure(s,q,555,eyes(q),'rifle',emit)
 run(222)
 assert(e.rescuedBy==null&&q.assisting==null&&e.hp>0)
 if(!cancel)assert(events.some(a=>a.action==='sheltered')&&e.z<53)
}
for(const art of ['frei','rauch','gas']){
 const {s,e,q,emit,events,run}=fixture()
 injure(s,e,999,eyes(e),'pistol',emit,{ko:true})
 Object.assign(q,{state:'patrol',checkBody:0,visible:false,yaw:0})
 Object.assign(s.p,{x:2,z:61})
 if(art!=='frei'){
  const ort={x:e.x,y:e.y+.6,z:e.z,until:s.t+.4}
  if(art==='gas')s.fireZones=[{...ort,kind:art}]
  else s.clouds.push({...ort,rauch:true})
  run(12)
  assert(q.checkBody>s.t&&!e.found&&!events.some(a=>a.action==='examine'),art)
  run(102)
 }
 run(94)
 assert(e.found&&q.examKneel!=null&&events.some(a=>a.action==='examine'))
 run(169);assert(q.sweptAt&&q.state==='search')
}
{
 const {s,e,run,events}=fixture(0,-1)
 Object.assign(s.p,{x:32,z:76})
 Object.assign(e,{x:5.28,z:61,state:'inspect',goal:{x:2,y:0,z:61},until:18,yaw:-Math.PI/2,visible:false})
 run(2)
 assert(s.flags.quiet_bogenWest&&s.damage.bogenWest&&events.some(a=>a.action==='open'))
}
{
 const {s,e,q,run,events}=fixture(17,19)
 q.z=54.5
 run(85)
 assert.equal(e.escorting,q.id)
 assert(events.some(a=>a.action==='screen'))
 assert.equal(aimHit(s,eyes(s.p),vec(face(s.p,q)),20).victim,e)
}
for(const id of [2,3]){
 const {s,e,emit,events,run}=fixture(id,-1)
 s.p.z=59
 injure(s,e,70,{x:17,y:1,z:55},'pistol',emit)
 run(106)
 assert(events.some(a=>a.action===(id===2?'flee':'surrender')))
 run(464)
 assert(e.escaped||e.resigned);assert(e.hp>0&&!active(s,e)&&e.disarmed)
}
{
 const {s,e,run,events}=fixture()
 e.ammo=0;run(2);assert(events.some(a=>a.text==='Ich lade nach!'))
 Object.assign(s.p,{x:32,z:76});Object.assign(e,{visible:false,state:'patrol',yaw:0,check:0})
 s.crew={divertUntil:s.t+4,source:{x:11,y:0,z:51},driveAt:s.t,blindUntil:s.t+9}
 run(2);assert.deepEqual(e.goal,s.crew.source);assert(yardLight(s).blocked)
 s.t+=5;assert.equal(truck(s).z,57)
}
console.log('Bergen, Abbruch, Speichern, Untersuchung, Tür, Schild, Flucht, Aufgabe und Ablenkung bestanden.')

for(const alt of [true,false]){
 const {s,e,q,fire,events}=fixture()
 fire('flare',alt,28,38)
 assert.equal(s.projectiles.length,1)
 assert(!s.beacon&&!events.some(a=>a.type==='flash'))
 for(let i=0;i<59&&s.projectiles.length;i++){s.t+=dt;fly(s,dt,a=>events.push(a))}
 assert.equal(events.filter(a=>a.type==='flash'&&a.mark===alt).length,1)
 if(alt){
  assert(s.beacon?.until>s.t&&q.markUntil>s.t&&e.markUntil>s.t)
  assert(restore(JSON.stringify(s)))
 }else assert(!s.beacon&&q.stun>s.t&&e.stun>s.t)
}
for(const alt of [false,true])for(const damage of [9,GUNS.flamer.damage]){
 const {s,e,q,run,fire}=fixture()
 e.z=q.z=58;q.x=18.18;s.placements={chair:{x:17,y:0,z:59,durability:3},bottle:{x:17.25,y:0,z:58,durability:4}}
 s.p.pitch=-.14
 fire('flamer',alt,damage,alt?5.9:7.8)
 assert.equal(s.fireWaves.length,1)
 assert.equal(e.hp,85);assert.equal(q.hp,85)
 for(let i=0;i<38;i++){s.t+=dt;fly(s,dt,nop)}
 assert.equal(e.hp,85-damage);assert.equal(q.hp,alt?85-damage:85)
 assert(e.burn&&e.hazardGoal);assert.equal(!!q.burn,alt)
 run(40)
 assert(e.z<58&&s.placements.chair.durability===3,'Wache weicht dem Strahl aus')
}
{
 const {s,e,fire,events}=fixture()
 Object.assign(s.p,{x:3,z:46,eye:1})
 Object.assign(e,{x:3,z:43.6})
 fire('rivet',true,157)
 assert.equal(e.hp,85);assert.equal(s.projectiles.length,1)
 for(let i=0;i<21&&s.projectiles.length;i++){s.t+=dt;fly(s,dt,a=>events.push(a))}
 assert(e.hp===0&&e.push>8&&events.some(a=>a.action==='through'))
}
for(const i of [2,8])for(const blocked of [false,true]){
 const {s,e,fire,events,emit}=fixture(i,-1)
 s.w.slots[0]=makeGun('taser');s.w.slot=0
 s.p.z=56.75;s.p.pitch=-.28;s.enemies[0].x=12
 if(blocked)e.shield=[1,1]
 fire('taser',false,0,11)
 assert.equal(e.hp,85)
 for(let j=0;j<20&&s.projectiles.length;j++){s.t+=dt;fly(s,dt,emit)}
 const kontakte=events.filter(a=>a.type==='contacts'),schutz=i===8||blocked
 assert.equal(kontakte.length,1)
 assert.equal(kontakte[0].blocked,schutz)
 assert(!e.ko&&s.stats.ko===0)
 assert.equal(s.draht53?.length||0,schutz?0:1)
 // Erst der Folgeimpuls über einen verbundenen Kontakt löst das K.o. aus.
 step(s,{alt:true},dt,emit)
 if(schutz)assert(e.hp>0&&!e.ko&&s.stats.ko===0)
 else assert(e.ko&&s.stats.kills===0&&s.stats.ko===1&&s.draht53.length===0)
}
{
 const {s,e,emit}=fixture()
 const g=makeGun('shield');g.alt=true;s.w.slots=[g];s.w.slot=0
 hurt(s,9,e,emit);assert.equal(s.p.armor,30)
 g.fireAt=s.t+.27;hurt(s,9,e,emit);assert.equal(s.p.armor,21)
 g.fireAt=s.t;s.w.reload={};hurt(s,9,e,emit);assert.equal(s.p.armor,12)
 s.w.reload=null;s.w.inspect={};hurt(s,3,e,emit);assert.equal(s.p.armor,9)
 s.w.inspect=null;s.p.yaw=Math.PI;hurt(s,6,e,emit);assert.equal(s.p.armor,3)
}
{
 const {s,e,emit}=fixture()
 s.rules=['friedlich']
 injure(s,e,999,eyes(e),'double',emit)
 assert(e.ko&&!e.sever&&!e.stain)
 const boss=s.enemies.at(-1)
 s.flags.swap=true;s.stage=5;boss.shield=null
 injure(s,boss,999,eyes(boss),'press',emit,{environment:true})
 assert(boss.ko&&s.flags.bossDead&&!s.flags.crushed&&s.stats.kills===0&&s.stats.ko===2)
}
for(const op of ops){
 const s=newGame(false,op)
 const roster=seed=>s.enemies.map(e=>serviceGun(e,{...s,rules:['wechsel'],rosterSeed:seed}))
 const a=roster(738),b=roster(1893)
 assert.deepEqual(a,roster(738));assert.notDeepEqual(a,b)
 for(const e of s.enemies)if(!e.id||rank(e,s)||e.kind!=='guard')assert.equal(a[e.id],serviceGun(e,s))
}
console.log('Leuchtsatz, Hitzesatz, Nietwerk, Distanz-Taser, Pistolenplatte, gewaltfreier Schluss und Dienstwechsel bestanden.')

// Kopf und Weste nutzen eigene Gelenke. Die Zeichenvorräte für Hülsen
// und Magazine überleben die Lebenszeit von Einschlagstaub und Rauch.
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>nop})})}
await import('../../assets/cast/three.min.js')
const {cast}=await import('../actors.js'),{createFX}=await import('../fx.js')
const scene=new THREE.Scene(),fx=createFX(scene)
{
 const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 const {s,e,emit}=fixture(),crew=cast(scene,images,s),rig=crew.rigs[e.id]
 injure(s,e,8,eyes(e),'pistol',emit)
 injure(s,e,8,{x:e.x,y:e.y+1,z:e.z},'pistol',emit)
 crew.pose(rig,e,s.t)
 assert(rig.helmetScar.visible&&rig.vestScar.visible)
}
for(const op of ops){
 const {s}=duel(op)
 fx.reset();step(s,{},dt)
 for(let j=0;j<580;j++){s.t+=dt;runCommand(s,dt,nop,hurt,nop)}
 fx.update(s,dt)
 const root=scene.getObjectByName('Druckfarbe und Hülsen')
 for(const batch of root.children.filter(o=>o.isInstancedMesh)){
  assert(batch.count<=batch.userData.max)
  assert(batch.instanceMatrix.array.slice(0,16*batch.count).every(Number.isFinite))
 }
}
{
 const {s}=fixture()
 s.practice=true
 const group=scene.getObjectByName('Druckfarbe und Hülsen')
 const count=type=>group.children.filter(o=>o.geometry?.type===type).reduce((n,o)=>n+o.count,0)
 fx.reset();fx.update(s,dt)
 const boxes=count('BoxGeometry'),huelsen=count('LatheGeometry')
 for(const type of ['case','spentMag'])fx.event(s,{type,id:'mp',hand:'R',remaining:2})
 for(let i=0;i<320;i++){s.t+=1/30;fx.update(s,1/30)}
 assert(count('BoxGeometry')>=boxes+4)
 // Eine Hülse besteht jetzt aus einem hohlen Drehkörper samt Rand.
 assert.equal(count('LatheGeometry'),huelsen+1)
 assert.equal(group.getObjectByName('Auswurf · messing').count,1)
 fx.reset();fx.update(s,dt)
 assert.equal(count('BoxGeometry'),boxes);assert.equal(count('LatheGeometry'),huelsen)
}
// Die Flugdarstellung benutzt dieselben Vorräte auf Desktop und Mobil.
// Auch nach dem Kontakt darf kein zusätzlicher Geometriebestand entstehen.
{
 const root=scene.getObjectByName('Druckfarbe und Hülsen')
 const pools=root.children.filter(o=>o.isInstancedMesh),n=root.children.length
 const light=scene.getObjectByName('Licht des Leuchtsatzes')
 function check(){
  assert.equal(root.children.length,n)
  for(const b of pools){
   assert(b.count<=b.userData.max)
   assert(b.instanceMatrix.array.subarray(0,16*b.count).every(Number.isFinite))
  }
  return pools.reduce((n,b)=>n+b.count,0)
 }
 const intensities=[]
 for(const options of [{},{mobile:true,flash:true,gore:'off'}]){
  for(const id of Object.keys(flightProfiles))for(const alt of id==='flare'?[false,true]:[false]){
   const {s}=fixture(),gun=GUNS[id],events=[]
   const emit=e=>{events.push(e);fx.event(s,e,options)}
   fx.reset();fx.update(s,dt,options)
   const base=check()
   shot(s,{id,type:'shot',origin:eyes(s.p),range:gun.range,damage:gun.damage,seed:1,
     spread:0,pellets:1,yaw:0,pitch:-.061,alt,silent:id==='taser'},emit)
   for(let i=0;i<120&&s.projectiles.length;i++){
    s.t+=dt;fly(s,dt,emit);fx.update(s,dt,options)
    const count=check(),q=s.projectiles[0]
    if(!q)continue
    assert(count>base,'Flugmodell '+id)
    if(id==='flare'){
     assert(light.visible&&light.intensity>0)
     assert.equal(light.position.z,q.z)
     if(!alt&&!i)intensities.push(light.intensity)
    }
   }
   assert.equal(s.projectiles.length,0)
   if(id==='flare'){
    const hit=events.find(e=>e.type==='flash')
    assert(hit&&light.visible&&light.intensity>0)
    assert.equal(light.position.z,hit.pos.z)
    s.t+=.52;fx.update(s,dt,options)
    assert.equal(light.visible,alt)
   }
   fx.reset();assert(!light.visible)
  }
 }
 assert(intensities[1]<intensities[0])
}
console.log('Acht Flugmodelle, beide Leuchtsätze, Lichtdämpfung und Zeichenvorräte auf Desktop und im mobilen Effektmodus geprüft.')
console.log('Dellen, Duellkulissen und bleibende Auswürfe mit den echten Three.js-Modellen bestanden.')

// Das rechte Bein entspricht durch die 180°-Drehung der negativen
// X-Seite im Modell. Die Einstellung darf im laufenden Bild wechseln.
{
 const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 const pool=cast(scene,images,newGame(false,'tower'))
 for(const height of [.5,1,1.34,1.71])for(const side of [-1,1])for(const weapon of ['rifle','mp']){
  const s=newGame(false,'tower'),e=s.enemies[0],hits=[]
  s.energy=0;e.yaw=.57
  const q={x:e.x+.27*side*Math.cos(e.yaw),y:height,z:e.z+.27*side*Math.sin(e.yaw)}
  injure(s,e,130,q,weapon,ev=>hits.push(ev),{owner:'player',direct:true})
  const hit=hits.find(ev=>ev.type==='blood')
  assert.equal(hit.lethal,true);assert.deepEqual(hit.at,q)
  const cut=weapon==='rifle'&&height<1.5
  assert.equal(!!e.sever,cut);assert.equal(s.energy,height>1.5?50:25)
  for(const gore of ['full','reduced','off','full']){
   pool.update(s,dt,{gore})
   for(const limb of pool.rigs[0].limbs){
    const gone=cut&&gore==='full'&&limb.side===-side
    assert.equal(limb.arm.visible,!(gone&&height>=.77))
    assert.equal(limb.leg.visible,!(gone&&height<.77))
   }
  }
  assert.equal(s.energy,height>1.5?50:25)
 }
}
console.log('Waffenarm, Gegenarm, beide Beine und Umschalten der Comicgewalt am wiederverwendeten Modell bestanden.')

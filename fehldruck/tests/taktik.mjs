// Dieselbe KI und dieselben Gelenke wie im Spiel, mit fester Simulationsuhr.
import assert from 'node:assert/strict'
import {ai,injure,shot} from '../combat.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {noiseAt} from '../soundscape.js'
import {zones,interact} from '../revier.js'
import {add,vec,dist,eyes,face,clear,stand} from '../space.js'

const emit=()=>{}
function setup(op=null,n=1){
 const s=newGame(false,op)
 s.t=10;s.flags.shot=true
 for(const e of s.enemies)if(e.id>=n)e.stun=50
 return s
}
function run(s,n=1){
 for(let i=0;i<n;i++){s.t+=1/120;ai(s,1/120,emit)}
}
const at=(x,z,y=0)=>({x,y,z})

// Sicht bei abgeschaltetem und wieder eingeschaltetem Licht in der Loge.
{
 const s=setup('tower'),e=s.enemies[0]
 Object.assign(s.p,at(8,28));Object.assign(e,at(8,16));e.yaw=Math.PI
 assert(clear(s,eyes(e),eyes(s.p)))
 s.flags.circuit0=true;run(s,1)
 assert(!e.visible&&!s.stats.detections)
 s.flags.circuit0=false;e.check=0;run(s,80)
 assert(e.visible&&e.spotted);assert.equal(s.stats.detections,1)
 run(s,60);assert.equal(s.stats.detections,1)
}
// An jedem der zehn Lichtkreise vom freien Gang zur Leuchte schauen.
// Der Posten sieht den Spieler erst nach dem Wiedereinschalten.
// Vom freien Weg neben Werkbank, Stellpult und Kontenablage aus, weiterhin genau 12 m.
const bearings={tower:[0,6],depot:[11,8],port:[5,0],tunnel:[0,3],vault:[1,6]}
for(const [op,list] of Object.entries(bearings))for(const [i,bearing] of list.entries()){
 const s=setup(op),e=s.enemies[0],zone=zones[op][i]
 const [x,y,z]=zone.light,target={key:'circuit'+i,pos:zone.pos}
 Object.assign(s.p,{x,y,z});Object.assign(e,add(s.p,vec(bearing*Math.PI/6),12));e.yaw=face(e,s.p)
 assert(stand(s,e.x,e.y,e.z)&&clear(s,eyes(e),eyes(s.p)))
 interact(s,target,emit);run(s);assert(!e.visible)
 interact(s,target,emit);e.check=0;run(s);assert(e.visible)
}
// Sicht in den beiden erzwungenen Kämpfen zählt nicht gegen die Wertung.
for(const op of ['tower',null]){
 const s=setup(op,0)
 s.stage=op?3:5;s.flags.lift=true;s.flags.swap=true;s.openAt=1
 const guards=s.enemies.filter(e=>op?e.group===3&&e.home.z<16&&e.home.y===10:e.kind==='boss')
 assert.equal(guards.length,op?3:1)
 for(const e of guards){
  if(!op)Object.assign(e,at(17,55))
  Object.assign(s.p,op?at(29,10,10):at(17,63))
  Object.assign(e,{yaw:face(e,s.p),state:'combat',stun:0,suspicion:.999})
  run(s);assert(e.visible&&!e.spotted);assert(!s.stats.detections)
  e.stun=50
 }
}
// Ein einzelner, sichtbarer Defekt wird genau einmal untersucht.
for(const lamp of [true,false]){
 const s=setup(),e=s.enemies[0]
 if(lamp){
  s.damage.hoflicht={level:1,at:9,from:1}
  Object.assign(e,at(24,40))
 }else{
  s.flags.entry=true;s.entryAt=s.t
  Object.assign(e,at(23,35),{yaw:0})
  run(s);assert.equal(e.state,'patrol')
  s.t+=1.1;e.checkBody=0;e.yaw=0
 }
 run(s);assert.equal(e.state,'inspect')
 assert.deepEqual(e.goal,lamp?at(24.4,38.2):at(23.5,32))
 assert(!s.stats.detections&&!s.stats.alarms)
 Object.assign(e,{state:'patrol',check:0,checkBody:0,goal:null})
 run(s);assert.equal(e.state,'patrol')
}
// Auch nach dem Wegziehen kennt die Wache nur den letzten gemeinsamen Posten.
{
 const s=setup(),[e,b]=s.enemies
 Object.assign(s.p,at(29,69));Object.assign(e,at(17,55),{yaw:0});Object.assign(b,at(17,58))
 run(s);assert.equal(e.watch.id,b.id)
 Object.assign(b,at(6,50),{hp:0,ko:true,dead:s.t,state:'ko'})
 run(s,390);assert.equal(e.state,'patrol')
 run(s,390);assert.equal(e.state,'inspect');assert.deepEqual(e.goal,at(17,58))
 assert(!b.found&&!s.stats.alarms&&!s.stats.detections)
}
function team(kind,difficulty){
 const s=setup(null,3)
 s.difficulty=difficulty
 Object.assign(s.p,at(17,63))
 // Die beiden Partner hören, haben aber keine eigene neue Sichtprobe.
 for(let i=0;i<3;i++)Object.assign(s.enemies[i],at(16+i,55),{
  yaw:i?0:Math.PI,kind:i?'guard':kind,check:i?20:0})
 return s
}
// Zuruf und Funk bleiben getrennt. Nur die erste Wache sieht Martin.
for(const difficulty of ['easy','normal','hard']){
 const s=team('guard',difficulty),[e,b,c]=s.enemies
 run(s,92);assert(e.signalAt>10);assert.equal(b.state,'inspect')
 assert.equal(c.state,difficulty==='hard'?'inspect':'patrol')
 assert.equal(s.stats.detections,1)
 s.p.z=64;run(s,15)
 assert.deepEqual(e.goal,at(17,64));assert.deepEqual(b.goal,at(17,63))
}
for(const stop of [true,false]){
 const s=team('radio','normal'),[e,b,c]=s.enemies
 run(s,80);assert.equal(e.state,'report');assert(!b.relayAt&&!c.relayAt)
 if(stop)injure(s,e,200,{...e,y:1},'pistol',emit)
 run(s,160);assert.equal(s.stats.alarms,stop?0:1)
 for(const q of [b,c])assert.equal(!!q.relayAt,!stop)
}
// Unterschiedlich lange Nachsuche, mit einem zusätzlichen Seitenweg auf Schwer.
for(const [difficulty,duration] of [['easy',3],['normal',5],['hard',7.4]]){
 const s=setup(),e=s.enemies[0]
 s.difficulty=difficulty;Object.assign(s.p,at(29,69))
 Object.assign(e,at(17,55),{yaw:Math.PI,state:'combat',lastSeen:s.t-4,goal:at(17,55)})
 run(s);assert.equal(e.state,'search');assert(Math.abs(e.until-s.t-duration)<1e-6)
 run(s,195);assert.equal(dist(e.goal,at(17,55))>2,difficulty==='hard')
 run(s,Math.ceil(duration*120)-160);assert(['return','patrol'].includes(e.state))
}
// Derselbe Pistolenschuss neben dem Vorposten ist nur während der Böe verdeckt.
for(const t of [3.6,6.5]){
 const s=setup('tower'),e=s.enemies[0]
 Object.assign(s.p,at(14,6,15));Object.assign(e,at(14,22,15));s.t=t
 assert(clear(s,eyes(e),eyes(s.p)))
 const masked=noiseAt(s,s.p)>.8
 assert.equal(masked,t===3.6)
 shot(s,{id:'pistol',origin:eyes(s.p),silent:false,pellets:1,seed:7,
  pitch:Math.PI/2,yaw:0,spread:0,range:20,damage:10},emit)
 assert.equal(e.state,masked?'patrol':'inspect')
}
// Bei schwerer Verwundung hinter die Deckung zurückziehen. Der Rückzug
// sitzt auch nach dem Laden, ein weiterer Blick zählt keine zweite Entdeckung.
{
 const s=setup(),e=s.enemies[0]
 Object.assign(s.p,at(17,63));Object.assign(e,at(7,58));e.yaw=face(e,s.p)
 assert(clear(s,eyes(e),eyes(s.p)))
 injure(s,e,54,{...e,y:1},'pistol',emit)
 const {cover}=e
 assert(cover&&stand(s,cover.x,cover.y,cover.z))
 assert(!clear(s,eyes(s.p),{...cover,y:1.07}))
 run(s,40);assert(e.spotted&&e.withdrawUntil>s.t)
 const loaded=restore(JSON.stringify(s))
 assert(loaded);assert.equal(loaded.enemies[0].impactWeight,e.impactWeight)
 run(loaded,38)
 const q=loaded.enemies[0]
 assert(dist(q,cover)<.36&&!q.visible&&!q.wind)
 assert.equal(loaded.stats.detections,1)
}
// Kopf, Oberkörper, Knie und Fallrichtung der echten Three-Figur ohne GPU.
// Die Texturen benötigen hier nur eine Zeichenfläche für das Porträt.
{
 globalThis.window=globalThis
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){}})})}
 await import('../../assets/cast/three.min.js')
 const {cast}=await import('../actors.js')
 const images=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 const s=setup(),e=s.enemies[0],b=cast(new THREE.Scene(),images,s),r=b.rigs[0]
 Object.assign(e,at(17,55),{yaw:0})
 const hit=(x,amount)=>{
  Object.assign(s.p,at(x,55));injure(s,e,amount,{...e,y:1},'mp',emit)
  b.pose(r,e,s.t+.065);return r.body.position.x
 }
 const light=hit(13,17),strong=hit(21,39)
 assert(light<0&&strong>-light*1.8);assert(r.head.rotation.z>0)
 b.pose(r,e,s.t+.22);assert(r.limbs.some(j=>j.knee.rotation.x>.16))
 b.pose(r,e,s.t+.58);assert.equal(r.body.position.x,0)
 hit(13,250)
 // Beim alten Format dreht die Pose allein die Figur über die Fallachse.
 b.pose(r,{...e,bodyFall:null},s.t+.53)
 const tip=r.root.localToWorld(new THREE.Vector3(0,1,0))
 assert(tip.x>e.x+.95&&tip.y<.29&&Math.abs(tip.z-e.z)<.01)
 // Heute liefert die Körperphysik den tatsächlichen Winkel. Der
 // Anfangsimpuls geht nach Osten, beim Aufprall dreht sich der Körper.
 assert(e.bodyFall&&Math.abs(e.bodyFall.yaw-Math.PI/2)<.01)
 run(s,160)
 b.pose(r,e,s.t)
 const ende=r.root.localToWorld(new THREE.Vector3(0,1,0))
 const richtung=vec(e.bodyFall.yaw)
 assert(ende.x>e.x&&ende.y<.29)
 assert(Math.hypot(ende.x-e.x-richtung.x,ende.z-e.z-richtung.z)<.01)
}
console.log('Taktik OK · Licht, Meldungen, Suche, Lärmfenster, Rückzug, Treffer und Fallrichtung')

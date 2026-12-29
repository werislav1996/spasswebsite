// Mehrfachverletzung, Versorgung, Teilverlust und Schutz im Spielrig.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure,fly,ai} from '../combat.js'
import {koerper,zwischen} from '../impact-pose.js'
import {vec,len,eyes} from '../space.js'
import {restore} from '../save.js'
import {spurProfil52,spurTakt,gueltigeSpuren} from '../faehrte51.js'
import {quelle54,versorgungsziel55} from '../wundort54.js'
import {stand53,auftraege53} from '../spritzer-bestand53.js'
import './anwesenheit.mjs'
const {cast}=await import('../actors.js')
const bilder=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const crew=cast(new THREE.Scene(),bilder,newGame(false,'tower')),stumm=()=>{}
function szene(){
 const s=newGame(false,'tower'),e=s.enemies[1]
 s.t=s.uiTime=2
 Object.assign(s.p,{x:16,y:0,z:26,yaw:0})
 Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI,state:'combat',vest:0})
 crew.select(s)
 const r=crew.rigs[e.id]
 let serial=0
 function treffer(zone,at,id='pistol',wert=9){
  injure(s,e,wert,at,id,stumm,{owner:'player',serial:++serial,direct:true,velocity:vec(0),distance:1,contact:{zone,grade:1}})
  s.t+=.12;s.uiTime=s.t
 }
 const laden=()=>restore(stand53(s),s.op)
 return {s,e,r,treffer,laden}
}
function bild(s,r,gore='uncut'){
 const vor=JSON.stringify(s.enemies[r.actor.id])
 crew.update(s,0,{gore,blutmenge:1})
 r.root.updateMatrixWorld(true)
 r.root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),o.name))
 assert.equal(JSON.stringify(s.enemies[r.actor.id]),vor)
}
{
 const {s,e,treffer,laden}=szene()
 for(const teil of ['handR','handL','footL','footR','armL','armR','chest','abdomen','legL']){
  treffer(teil.replace('hand','arm').replace('foot','leg'),koerper(e,s.t)[teil])
  assert(laden(),teil)
 }
 const q=e.blut51.stellen54
 assert.equal(q.length,8)
 assert(!q.some(k=>k.ort==='handR'))
 assert(q[0].bis-q[0].ab<q.at(-1).bis-q.at(-1).ab)
 assert.equal(versorgungsziel55(e,s.t).zone,'legL')
 q.push({...q[0]})
 assert(!laden())
}
for(const zone of ['armL','armR','legL','legR']){
 const {s,e,laden,treffer}=szene()
 const k=zone.at(-1),arm=zone.startsWith('arm'),fern=(arm?'hand':'foot')+k,nah=(arm?'shoulder':'thigh')+k
 for(const punkt of [fern,zone,nah]){
  const p=koerper(e,s.t)
  treffer(zone,punkt===zone?zwischen(p[zone],p[fern],.5):punkt===fern?p[fern]:zwischen(p[zone],p[nah],.5),'m82',17)
  const pose=koerper(e,s.t)
  assert(len(quelle54(pose,e,e.blut51.stellen54[0]),pose[punkt])<.001,zone+' '+punkt)
  assert(laden())
 }
}
{
 // Eine frische leichte Stelle verlängert den Blutverlust der schweren nicht.
 const {s,e,treffer}=szene()
 treffer('chest',koerper(e,s.t).chest,'pistol',43)
 const ende=e.blut51.bis
 function warten(bis){
  while(s.t<bis){s.t+=.04;s.uiTime=s.t;spurTakt(s)}
 }
 warten(ende-1.35)
 treffer('armL',koerper(e,s.t).armL,'pistol',9)
 assert.deepEqual(e.blut51.stellen54.map(q=>q.stark),[true,false])
 s.blutverlust51=true
 const vorher=e.hp
 warten(ende+.2)
 assert.equal(e.blut51.stark,false)
 assert.equal(e.hp,vorher-2)
 warten(ende+1.2)
 assert.equal(e.hp,vorher-2)
}
{
 const {s,e,r,treffer}=szene(),p=koerper(e,s.t)
 treffer('head',{...p.head,y:p.head.y+.127,z:p.head.z+.089})
 bild(s,r)
 assert(r.extras.get('Schalenkante')?.visible)
 assert(r.aufdruck.some(q=>q.daten.extrem.value>1))
 bild(s,r,'extreme')
 assert(!r.extras.get('Schalenkante').visible)
 assert(r.aufdruck.some(q=>q.daten.extrem.value===1))
 bild(s,r,'off')
 assert(!r.extras.get('Schalenkante').visible)
}
{
 const {s,e,treffer,laden}=szene(),helfer=s.enemies[2]
 treffer('chest',koerper(e,s.t).chest,'pistol',48)
 Object.assign(helfer,{x:e.x+.64,y:e.y,z:e.z,assisting:e.id,behandlung:s.t})
 e.rescuedBy=helfer.id
 spurProfil52(s,{gore:'extreme'})
 spurTakt(s)
 assert(!auftraege53(helfer))
 s.t+=.1;s.uiTime=s.t;spurProfil52(s,{gore:'uncut'});spurTakt(s)
 assert.equal(auftraege53(helfer)?.length,1)
 s.t+=.1;s.uiTime=s.t;spurTakt(s)
 assert.equal(auftraege53(helfer)?.length,1)
 delete e.rescuedBy;delete helfer.assisting;delete helfer.behandlung
 const alt=laden()
 assert(alt&&auftraege53(alt.enemies[2]).length===1)
}
{
 const s=newGame(),e=s.enemies[2]
 s.t=s.uiTime=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=e.group
 Object.assign(s.p,{x:17,z:63,yaw:0})
 for(const a of s.enemies)if(a!==e)a.stun=100
 Object.assign(e,{x:17,z:55,yaw:Math.PI,shot:20,state:'combat',visible:true,goal:{x:17,y:0,z:63},lastSeen:s.t,seekAt:99})
 s.clouds.push({x:17,y:1,z:59,until:13.9,rauch:true})
 const versorgt=[]
 const emit=a=>{
  if(a.type==='watch'&&a.action==='bandaged')versorgt.push([e.verbandZone,e.blut51?.stellen54.length??0])
 }
 for(const [zone,amount] of [['chest',44],['armL',18]]){
  injure(s,e,amount,koerper(e,s.t)[zone],'pistol',emit,{direct:true,owner:'player',source:eyes(s.p),distance:8,serial:amount,contact:{zone,grade:1}})
  s.t+=.1;s.uiTime=s.t
 }
 let alt
 for(let i=0;i<900&&versorgt.length<2;i++){
  s.t+=1/120;s.uiTime=s.t;fly(s,1/120,emit);ai(s,1/120,emit);spurTakt(s)
  if(!alt&&versorgt.length===1){
   alt=restore(stand53(s),s.op)
   assert(alt,'Speicherstand nach erster Binde')
   assert.equal(alt.enemies[e.id].blut51.stellen54.length,1)
  }
 }
 assert.deepEqual(versorgt,[['armL',1],['chest',0]])
 assert(gueltigeSpuren(s))
 assert(restore(stand53(s),s.op),'Speicherstand nach zweiter Binde')
 crew.select(s)
 const r=crew.rigs[e.id]
 bild(s,r)
 assert(r.extras.get('Druckverband').visible&&r.extras.get('Druckverband 0').visible)
 e.binden55[0].zone='falsch'
 assert(!restore(stand53(s),s.op))
}
console.log('Acht Wunden, alle Teiltrennungen, Schutz, Uncut, Kontaktübertragung und Einzelversorgung samt Spielstand geprüft.')

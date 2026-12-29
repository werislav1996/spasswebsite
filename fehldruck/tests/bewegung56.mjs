// Verletzungen behalten ihren Ort bis zur jeweiligen Versorgung.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {injure,fly,ai} from '../combat.js'
import {koerper} from '../impact-pose.js'
import {beweglichkeit52,schonung} from '../dienst-wunden.js'
import {eyes,len,vec} from '../space.js'
import {standlast56} from '../haltung56.js'
import {stuetzlast56} from '../gelenke55.js'
import {vorbeiflug53} from '../dienst-reflex53.js'
import {hilfepose} from '../hilfe-pose.js'
import {spurTakt} from '../faehrte51.js'
import {restore} from '../save.js'
import {stand53} from '../spritzer-bestand53.js'
const vorlage=newGame()
function szene(id=2){
 const s=structuredClone(vorlage),e=s.enemies[id],log=[],emit=q=>log.push(q)
 s.t=s.uiTime=8;s.flags.shot=s.flags.call=true;s.vanAt=0;s.stage=s.checkpoint=e.group
 if(e.group===2){s.flags.entry=true;s.entryAt=4}
 Object.assign(s.p,{x:17,z:63,yaw:0})
 for(const a of s.enemies)if(a!==e)a.stun=100
 Object.assign(e,{x:17,z:55,yaw:Math.PI,shot:20,state:'combat',visible:true,goal:{x:17,y:0,z:63},lastSeen:s.t,seekAt:99})
 let n=0
 const hit=(zone,amount,detail,zusatz={})=>injure(s,e,amount,koerper(e,s.t)[zone],'pistol',emit,
  {direct:true,owner:'player',source:eyes(s.p),distance:8,serial:++n,contact:{zone,grade:1,detail},...zusatz})
 const weiter=dt=>s.t=s.uiTime=s.t+dt
 const schritt=dt=>{weiter(dt);fly(s,dt,emit);ai(s,dt,emit);spurTakt(s)}
 return {s,e,log,emit,hit,weiter,schritt}
}

{
 const {s,e,hit,weiter,schritt}=szene()
 s.clouds.push({x:17,y:1,z:59,until:13.9,rauch:true})
 hit('chest',44);weiter(.1);hit('armL',18);weiter(.1)
 assert.equal(e.blut51.stellen54.filter(q=>q.stark).length,2)
 for(let i=0;i<900&&e.verbandAt==null;i++)schritt(1/120)
 assert.equal(e.verbandZone,'armL')
 assert.equal(e.blut51.stellen54[0].ort,'chest')
 assert(schonung(e,s.t)>0,'Die unversorgte Brustwunde muss weiter sichtbar sein')
 assert(beweglichkeit52(e,s.t)<1,'Eine Armbinde darf die Erschöpfung durch die Brustwunde nicht aufheben')
 const alt=restore(stand53(s),s.op)
 assert(alt)
 assert.equal(beweglichkeit52(alt.enemies[e.id],alt.t),beweglichkeit52(e,s.t))
 assert.equal(schonung(alt.enemies[e.id],alt.t),schonung(e,s.t))
 for(let i=0;i<900&&e.blut51;i++)schritt(1/120)
 assert.equal(e.verbandZone,'chest')
 assert.equal(schonung(e,s.t),0)
 assert.equal(beweglichkeit52(e,s.t),1)
}

// Auch bei einem zweiten Treffer in einer anderen Zone bleiben Entlastung
// und Abstützen bis zum Ende der Reaktion auf der richtigen Körperseite.
for(const k of ['L','R']){
 const {s,e,hit,weiter}=szene()
 e.walk=3
 hit('chest',27);weiter(.12);hit('leg'+k,26,'knee')
 assert.equal(e.impact.posture,'stand')
 const q=standlast56(e,s.t+.57),w=standlast56(e,s.t+1.12)
 assert(q.stutz>w.stutz&&w.stutz>.1)
 assert.equal(Math.sign(q.neigen),k==='L'?1:-1)
 const mal=koerper(e,s.t+.57),spaeter=koerper(e,s.t+1.8)
 assert(mal.hip.y<spaeter.hip.y-.05)
 assert(mal['foot'+k].y>mal[k==='L'?'footR':'footL'].y)
 const solo=structuredClone(e)
 solo.blut51.stellen54=solo.blut51.stellen54.filter(q=>q.ort!=='chest')
 assert(standlast56(solo,s.t+1.12).stutz<w.stutz)
 assert(!standlast56(e,s.t+9.1))
}

// Die Funkwache bleibt im Meldedienst. Bei einer Langwaffe gibt es
// ebenfalls keinen einhändigen Wechsel.
for(const id of [1,2]){
 const {e,hit,schritt}=szene(id)
 hit('armR',19,'shoulder')
 for(let i=0;i<22;i++)schritt(1/30)
 assert.equal(e.umgriff56,undefined)
 assert.equal(e.impact.hand,1)
}

// Mit der intakten Hand weiterführen, ohne zweite Waffe oder neue Patronen.
// Zum Zeitpunkt des Wechsels darf die Mündung nicht die Seite überspringen.
for(const hz of [30,60,120]){
 const {s,e,hit,schritt}=szene(0)
 e.ammo=4
 hit('armR',19,'shoulder')
 while(s.t<8.38)schritt(1/hz)
 assert(e.umgriff56>s.t-.23&&e.impact.hand===1)
 const alt=restore(stand53(s),s.op)
 assert(alt)
 const t=e.umgriff56+.22,vor=koerper(e,t)
 assert(len(vor.handL,vor.handR)<.001)
 while(s.t<8.88)schritt(1/hz)
 assert.equal(e.impact.hand,-1)
 assert.equal(e.ammo,4)
 assert(!e.impact.pistol&&!e.disarmed&&e.umgriff56==null)
 const a=alt.enemies[e.id]
 while(alt.t<8.88){alt.t+=1/hz;alt.uiTime=alt.t;ai(alt,1/hz,()=>{})}
 assert.equal(a.impact.hand,-1)
 assert.equal(a.ammo,e.ammo)
 a.umgriff56=alt.t+1
 assert(!restore(stand53(alt),alt.op))
}

{
 const {s,e,hit,schritt}=szene()
 e.reload=s.t+1.43
 hit('armR',19,'forearm')
 assert(e.impact.last.lader53)
 const neu=koerper(e,s.t+.42),alt=structuredClone(e)
 delete alt.impact.last.lader53
 assert(neu.handL.y<koerper(alt,s.t+.42).handL.y-.04)
 for(let i=0;i<30;i++)schritt(1/60)
 assert.equal(e.impact.hand,1)
 assert.equal(e.umgriff56,undefined)
}

// Bei Beschuss den Griff lösen und erst nach Deckung erneut zupacken.
// Nach dem ersten Verband bleibt der Patient bis zur zweiten Binde beim Helfer.
for(const beschuss of [false,true]){
 const {s,e,hit,schritt,weiter,log}=szene(beschuss?4:2)
 let a=s.enemies[beschuss?3:0]
 const rauch={x:17,y:1,z:59,until:13,rauch:true}
 Object.assign(a,{x:18.1,z:55,yaw:Math.PI,stun:0,shot:20,state:'combat',visible:true,goal:{x:17,y:0,z:63},lastSeen:s.t,seekAt:99})
 s.clouds.push(rauch)
 hit('chest',44);weiter(.1);hit('legR',18,'knee',{exposure:{legR:93}})
 for(let i=0;i<120&&a.assisting==null;i++)schritt(1/120)
 assert.equal(a.assisting,e.id)
 if(beschuss){
  vorbeiflug53(s,{x:a.x+.32,y:a.y+1.45,z:a.z+3},vec(0),{d:6},{id:'mp'},(_,q)=>q===a)
  for(let i=0;i<9;i++)schritt(1/120)
  assert(a.vorbei53?.aktiv)
  assert(a.assisting==null&&e.rescuedBy==null&&e.bergungAb>s.t)
  assert(restore(stand53(s),s.op))
  // Der erste Helfer gerät im Rauch ausser Sicht. Eine weitere
  // eintreffende Wache am sicheren Rand kann den Patienten übernehmen.
  for(let i=0;i<150;i++)schritt(1/120)
  assert(a.assisting==null)
  a=s.enemies[6]
  Object.assign(a,{x:e.x+1.04,z:e.z,stun:0,shot:20,state:'combat',visible:true,
   yaw:Math.PI,goal:{x:17,y:0,z:63},lastSeen:s.t,seekAt:99})
  for(let i=0;i<60&&a.assisting==null;i++)schritt(1/120)
  assert.equal(a.assisting,e.id)
 }
 for(let i=0;i<680&&e.verbandAt==null;i++){
  if(s.t>11)rauch.until=16
  schritt(1/120)
 }
 assert.equal(e.verbandZone,'legR')
 assert.equal(a.behandlung,e.verbandAt)
 assert.equal(e.rescuedBy,a.id)
 assert(restore(stand53(s),s.op))
 for(let i=0;i<155;i++)schritt(1/120)
 assert.equal(e.verbandZone,'chest')
 assert(a.assisting==null&&e.rescuedBy==null)
 assert.equal(log.filter(q=>q.type==='watch'&&q.action==='bandaged').length,2)
 assert.equal(e.impact.posture,'ground')
}

// Der Zeuge blickt kurz zum Kameraden. Ein gespeicherter Blick enthält
// keinen Hinweis auf den Standort des Schützen und darf nicht beliebig sein.
{
 const {s,e,hit,weiter}=szene()
 const a=s.enemies[0]
 Object.assign(a,{x:e.x+1,z:e.z-1.5,stun:0,yaw:Math.PI,state:'combat'})
 hit('chest',200)
 assert(a.zeuge56)
 weiter(.14)
 const rig={head:{rotation:{x:0,y:0,z:0}}}
 hilfepose(rig,a,s,s.t,{})
 assert(Math.abs(rig.head.rotation.y)>.4)
 assert(restore(stand53(s),s.op))
 a.zeuge56.richtung=4
 assert(!restore(stand53(s),s.op))
}

{
 const n=()=>Array.from({length:14},()=>({vx:2,vy:-3,vz:-1}))
 const voll=n(),halb=n(),ohne=n(),wand=n()
 stuetzlast56({},voll,6,{art:'hand'})
 stuetzlast56({impact:{damage:{armL:50}}},halb,6,{art:'hand'})
 stuetzlast56({impact:{missing:{armL:true}}},ohne,6,{art:'hand'})
 assert(voll[2].vy>halb[2].vy&&halb[2].vy>ohne[2].vy)
 assert.equal(voll[5].vy,-3)
 assert.deepEqual(ohne,n())
 stuetzlast56({},wand,7,{art:'wand',dx:1,dz:0})
 assert(wand[2].vx<2&&wand[2].vx>0&&wand[2].vy===-3&&wand[2].vz===-1)
}
console.log('5.6 · Einzelversorgung, Gang, Stützlast, Handwechsel bei 30/60/120 Hz, Nachladen, Bergung unter Beschuss und Zeugen geprüft.')

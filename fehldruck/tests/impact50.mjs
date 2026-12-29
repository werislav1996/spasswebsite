// FEHLDRUCK 5.0 · Kontakt, Druck und Fall mit der normalen Simulationsuhr.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {modelle} from '../werkstatt-suche.js'
import {loadedSpec,MODULE,makeGun} from '../weapons.js'
import {loadTypes,validLoad,gueltigerDruck} from '../munition.js'
import {inMap,launchSalvo} from '../flugbahn.js'
import {validEffects} from '../wirkung.js'
import {koerper,regulaer} from '../impact-pose.js'
import {validImpact} from '../impact-bestand.js'
import {mitfuehren} from '../impact-gelenke.js'
import {bodyStep,weaponStep,druckstoss} from '../dienst-sturz.js'
import {injure,shot,fly,active} from '../combat.js'
import {eyes,dist,face} from '../space.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {werkhofStart,starten} from '../werkhof.js'
const hof=newGame(),dt=1/120,nop=()=>{}
let ladungen=0,spreng=0
assert.equal(modelle.length,142)
assert.equal(new Set(modelle).size,142)
for(const id of [...modelle,'repetier','automatik']){
 for(const load of loadTypes(id)){
  const spec=loadedSpec(id,null,load)
  assert(validLoad(id,null,load)&&Number.isFinite(spec.damage),id+' '+load)
  ladungen++
  if(load!=='explosive')continue
  // Ungeschütztes Messziel mit genug LP, damit alle Körner ankommen.
  const s=structuredClone(hof),e=s.enemies[0],log=[],emit=a=>log.push(a)
  s.t=s.uiTime=10;s.flags.shot=s.flags.call=true;s.vanAt=0
  Object.assign(s.p,{x:17,y:0,z:63,eye:1.18,yaw:0,pitch:0})
  Object.assign(e,{x:17,y:0,z:58,hp:10000,vest:0,yaw:0})
  s.enemies=[e]
  if(id==='murmeltier'){
   s.p.ground=true
   s.w.slot=1;s.w.slots[1]=makeGun(id)
  }
  shot(s,{...spec,id,load,carrier:MODULE[id]?'carbine':undefined,hand:'R',serial:1,
   owner:'player',type:'shot',origin:eyes(s.p),yaw:0,pitch:0,spread:0,seed:135,alt:false,zug:1},emit)
  if(id==='murmeltier'){
   // Wie im Einsatz feuert das Modul erst nach dem Absetzen.
   const d=s.boden138
   assert(d&&d.load==='explosive')
   d.zeit=.22;d.bereit=d.feuer=true;d.pitch=.19
   fly(s,dt,emit)
   assert.equal(d.vorrat,7)
  }
  for(let k=0;k<120&&s.projectiles.length;k++){s.t+=dt;s.uiTime=s.t;fly(s,dt,emit)}
  assert(e.hp<10000&&e.impact?.spuren?.some(a=>a.art==='spreng'),id)
  assert(validImpact(s,e)&&validEffects(s,inMap,validLoad),id+' Druckstand')
  assert(log.some(a=>a.type==='blood'&&a.explosive),id)
  spreng++
 }
}
assert.equal(ladungen,615)
assert.equal(spreng,72)
assert(gueltigerDruck(73)&&!gueltigerDruck(999))
console.log('142 Grundmodelle und zwei Schrotmodule,',ladungen,'Ladungen,',spreng,'Sprengladungen im Schussversuch.')

function szene(op='tower'){
 const s=newGame(false,op),e=s.enemies[0],log=[],emit=a=>log.push(a)
 s.t=s.uiTime=10
 if(op==='tower'){
  Object.assign(s.p,{x:16,z:26,yaw:0})
  Object.assign(e,{x:16,y:0,z:21,yaw:Math.PI,vest:0})
 }
 return {s,e,log,emit}
}
const lade=s=>s.sw?lesen(JSON.stringify(s)):restore(JSON.stringify(s),s.op)
function schuss(s,e,emit,id,load='normal'){
 const q=koerper(e,s.t).head
 shot(s,{...loadedSpec(id,null,load),id,load,hand:'R',serial:1,owner:'player',type:'shot',
  origin:eyes(s.p),yaw:face(s.p,q),pitch:Math.atan2(q.y-eyes(s.p).y,dist(s.p,q)),spread:0,seed:47,alt:false},emit)
 for(let k=0;k<120&&s.projectiles.length;k++){s.t+=dt;s.uiTime=s.t;fly(s,dt,emit)}
}
for(const [id,load,stufe] of [
 ['m82','normal',3],['m2','normal',3],['intervention','normal',3],['m95','normal',3],['s18','normal',3],['nitro','normal',3],
 ['nitro','explosive',3],['s18','explosive',3],['rifle','normal',2],['k31','normal',2],
 ['sw500','normal',2],['pump','slug',2],['pump','normal',2],
 ['pistol','explosive',1],['pistol','normal',0]
]){
 const {s,e,log,emit}=szene()
 schuss(s,e,emit,id,load)
 const aus=log.filter(q=>q.type==='blood'&&q.lethal)
 assert.equal(e.hp,0,id+load)
 assert.equal(aus.length,1,id+load)
 assert.equal(aus[0].kopfStufe,stufe,id+load)
 assert.equal(!!e.impact.missing.head,!!stufe,id+load)
 assert.equal(log.filter(q=>q.type==='kill').length,1)
 assert(lade(s),id+' '+load+' nach Treffer')
 for(let j=0;j<500;j++){
  s.t+=dt;s.uiTime=s.t
  weaponStep(s,e,dt,emit)
  bodyStep(s,e,dt,emit)
 }
 assert.equal(e.bodyFall.rest.length,42)
 assert(e.impact.lache,id+' Lache')
 const q=lade(s)
 assert(q,id+' nach Fall')
 assert.deepEqual(q.enemies[0].impact.lache,e.impact.lache)
 assert.equal(log.filter(q=>q.detail?.fallSpeed).length,1,id+' Landung')
 const l=structuredClone(e.impact.lache)
 druckstoss(s,{x:e.x-.33,y:e.y+.2,z:e.z},3,5)
 assert.deepEqual(e.impact.lache,l)
 mitfuehren(s,'z',.15,()=>true)
 assert.equal(e.impact.lache.z,l.z+.15)
 e.impact.lache.d=999
 assert(!lade(s))
}
// Gleiche Garbe, einmal ganz auf der Brust, dann Kopfkontakt zuerst und zuletzt.
for(const oben of [-1,0,9]){
 const {s,e,log,emit}=szene()
 const p=koerper(e,s.t),origin=eyes(s.p),id='pump',load='explosive',b=loadedSpec(id,null,load)
 const ziele=Array.from({length:b.pellets},(_,i)=>{
  const ziel=i===oben?p.head:p.chest
  const x=ziel.x-origin.x,y=ziel.y-origin.y,z=ziel.z-origin.z,d=Math.hypot(x,y,z)
  return {x:x/d,y:y/d,z:z/d}
 })
 launchSalvo(s,{...b,id,load,hand:'R',serial:1,origin},ziele)
 for(let i=0;i<25&&s.projectiles.length;i++){s.t+=dt;s.uiTime=s.t;fly(s,dt,emit)}
 const treffer=log.filter(q=>q.type==='blood')
 assert.equal(log.filter(q=>q.type==='boom').length,b.pellets)
 assert.equal(treffer.length,1)
 assert(treffer[0].lethal)
 assert.equal(treffer[0].bodyZone,oben<0?'chest':'head')
 assert.equal(treffer[0].kopfStufe,oben<0?0:1)
 assert(Math.abs(treffer[0].at.y-(oben<0?p.chest:p.head).y)<.03)
 assert.equal(s.stats.kills,1)
 assert(lade(s))
}
for(const protection of [{thermal:true},{load:'soft'},{contact:{zone:'shield'}},{contact:{zone:'head',grade:.22}},{ko:true}]){
 const {s,e,emit}=szene()
 injure(s,e,300,koerper(e,s.t).head,'m82',emit,{owner:'player',direct:true,...protection})
 assert(!e.impact?.missing.head)
}
for(const visible of [true,false]){
 const {s,e,emit,log}=szene(),p=koerper(e,s.t)
 injure(s,e,168,p.abdomen,'grenade',emit,{owner:'player',environment:true,explosive:true,
  source:eyes(s.p),exposure:visible?{head:160}:{legR:160},druck:168,impuls:.8})
 assert.equal(!!e.impact.missing.head,visible)
 const at=log.find(q=>q.type==='blood').at
 assert.deepEqual(at,visible?p.head:p.legR)
 assert.deepEqual(e.impact.last.point,at)
}
console.log('Drei Stärken, Schutz, Sicht, einmaliger Ausbruch, Landung, Speichern und bewegte Auflagen geprüft.')

// Dieselben Weltzeitschritte unter drei verschiedenen Bildtakten.
// Der zweite Lauf folgt der ausweichenden Wache bis zum Brandtod.
function feuer(hz,folgen){
 const s=newGame('combat'),e=s.enemies[1]
 s.t=3;s.trainingDamage=false
 for(const q of s.enemies)if(q!==e)q.stun=100
 Object.assign(s.p,{x:18.18,y:0,z:56.67,yaw:0})
 Object.assign(e,{x:18,y:0,z:53,state:'combat',yaw:Math.PI,walk:0,lastSeen:3,seekAt:40,stun:3.75})
 Object.assign(s.w,{slot:1,draw:0,ready:0})
 s.w.slots[1]=makeGun('flamer')
 let rolle=false
 for(let frame=0;frame<3*hz;frame++)for(let i=0;i<120/hz;i++){
  const k=frame*(120/hz)+i
  if(!k||folgen&&e.hp>0){
   const ziel=koerper(e,s.t).chest
   s.p.yaw=face(s.p,ziel)
   s.p.pitch=Math.atan2(ziel.y-eyes(s.p).y,dist(s.p,ziel))
  }
  step(s,{fire:k<124,pressed:k===0},dt,nop)
  rolle||=e.impact?.posture==='roll'
 }
 if(folgen)assert(!e.hp&&e.glow.stark&&e.russ.stufe===3&&!e.burn&&s.stats.kills===1)
 else assert(rolle&&e.hp>0&&!e.burn&&s.stats.kills===0)
 return {hp:e.hp,rolle,glow:e.glow,russ:e.russ,kills:s.stats.kills}
}
for(const verfolgen of [true,false]){
 const ref=feuer(120,verfolgen)
 for(const hz of [30,60])assert.deepEqual(feuer(hz,verfolgen),ref)
}
console.log('30, 60 und 120 Hz, Flucht mit Löschrolle und nachgeführter Strahl geprüft.')

{
 const s=newGame(false,'swiss01')
 s.difficulty='normal'
 s.t=s.uiTime=5
 const e=s.enemies.find(q=>active(s,q)&&regulaer(s,q)&&!q.shield)
 assert(e)
 injure(s,e,600,koerper(e,s.t).chest,'m82',nop,{owner:'player',direct:true,brand:true,load:'fire',serial:1,contact:{zone:'chest',grade:1}})
 assert(e.glow?.stark&&e.russ.stufe===3)
 const q=lade(s)
 assert(q)
 assert.deepEqual(q.enemies[e.id].russ,e.russ)
 assert.deepEqual(q.enemies[e.id].glow,e.glow)
}
{
 const s=werkhofStart(newGame(),31),h=s.hof,menge=h.plan.menge
 assert(starten(s))
 let anzahl=0
 for(let i=0;i<120*60&&h.phase==='welle';i++){
  step(s,{},dt,nop)
  for(const e of s.enemies){
   if(!active(s,e))continue
   const brand=++anzahl%2===0,zone=brand?'chest':'head'
   injure(s,e,600,koerper(e,s.t)[zone],'m82',nop,{owner:'player',direct:true,brand,load:brand?'fire':'normal',serial:anzahl,contact:{zone,grade:1}})
   assert.equal(e.hp,0)
   if(brand)assert(e.glow?.stark)
   else assert(e.impact?.missing.head)
  }
 }
 assert.equal(h.fertig,1)
 assert.equal(anzahl,menge)
 assert.equal(s.stats.kills,menge)
}
console.log('SWISSMAN mit Glut geladen und Werkhof-Welle mit wechselnden Treffern genau einmal abgerechnet.')

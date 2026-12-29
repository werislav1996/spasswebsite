// Zielerfassung am echten Werkhof. Dieselbe Gasse für Wachen, Spezialwaffen
// und Fahrzeugbesatzung, mit Sichtverlust auch während der Vorwarnung.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {notice,enemies} from '../combat.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag} from '../werkhof.js'
import {plan} from '../werkhof-wellen.js'
import {werkhof} from '../werkhof-plan.js'
import {fahrzeug,fahrdienst} from '../werkhof-fahrzeuge.js'
import {angle,eyes,face,clear} from '../space.js'

const still=()=>{},dt=1/60
function einsatz(typ='watch',abstand=6,welle=1){
 const s=werkhofStart(newGame(),31),h=s.hof,ereignisse=[],emit=q=>ereignisse.push(q)
 h.welle=welle;h.plan=plan(h.seed,welle)
 assert(starten(s));h.lauf=h.plan.menge
 h.nach.push({id:typ,front:'Nord',weg:0,platz:0,sabotage:false,ab:0})
 hofSchritt(s,dt,still)
 const e=s.enemies[0]
 assert.equal(e.typ,typ)
 Object.assign(e,{x:0,y:0,z:-15,yaw:0})
 Object.assign(s.p,{x:0,y:0,z:-15-abstand})
 assert(clear(s,eyes(e),eyes(s.p)))
 function tick(dauer=dt){
  s.t+=dauer;h.zeit+=dauer
  hofAuftrag(s,e,dauer,emit)
 }
 return {s,h,e,tick,emit,schuesse:()=>ereignisse.filter(q=>q.type==='hostile').length}
}
function wolke(s,art){
 const ort={x:0,y:1.6,z:-18,until:s.t+4}
 if(art==='gas')s.fireZones=[{...ort,kind:art}]
 else s.clouds.push({...ort,rauch:true})
}

for(const typ of ['watch','nachtsicht','mgtrupp','drohne','flammen','operator']){
 const {e,tick}=einsatz(typ)
 e.yaw=Math.PI
 tick();assert(!e.visible&&!e.salven83&&!e.aktion85,typ+' · Ziel im Rücken')
}

// Eine leise Quelle ausser Reichweite bleibt wirkungslos. Bei einem
// lauten Schuss dreht sich die Wache erst zum Ort des Knalls.
for(const hz of [30,60,120]){
 const {s,e,tick}=einsatz()
 e.yaw=Math.PI
 notice(s,s.p,2,true,'step',-1)
 assert(!e.geraeusch)
 notice(s,s.p,20,false,'shot',-1)
 tick(1/hz)
 assert(!e.visible&&!e.wind&&e.yaw<Math.PI&&e.walk===0)
 for(let j=0;j<hz&&!e.visible;j++)tick(1/hz)
 assert(e.visible&&Math.abs(angle(face(e,s.p)-e.yaw))<Math.PI/2)
}
{
 const {s,e,tick}=einsatz()
 e.yaw=Math.PI
 const ort={...s.p},ziel=e.goal
 notice(s,s.p,20,false,'shot',-1)
 // Martin weicht zur Gegenseite aus, ausserhalb des Schwenkbereichs.
 Object.assign(s.p,{x:-6,z:-15})
 for(let j=0;j<38;j++)tick()
 assert(!e.visible&&!e.wind&&e.goal===ziel)
 assert(Math.abs(angle(face(e,ort)-e.yaw))<.1)
}

for(const art of ['gas','rauch']){
 for(const typ of ['watch','nachtsicht']){
  const {s,e,tick}=einsatz(typ)
  tick();assert(e.visible)
  const vorher={...e.goal}
  e.wind=1;e.burstLeft=2
  wolke(s,art);s.p.z--
  tick()
  assert(!e.visible&&!e.wind&&!e.burstLeft)
  assert.deepEqual(e.goal,vorher)
 }
 for(const typ of ['mgtrupp','drohne','flammen']){
  const {s,e,tick,schuesse}=einsatz(typ)
  tick();assert(e.salven83)
  wolke(s,art)
  tick(e.salven83.ab-s.t)
  assert(!e.salven83&&!e.visible&&!schuesse(),typ+' · '+art)
 }
 for(const typ of ['operator','beobachter','bastionsschild']){
  const {s,e,tick,schuesse}=einsatz(typ,typ==='bastionsschild'?2:6)
  if(typ==='beobachter'){
   const [posten]=enemies([[[2,0,-15,'sniper']]])
   posten.typ='sniper';posten.id=1;s.enemies.push(posten)
  }
  tick();assert(e.aktion85,typ)
  wolke(s,art)
  tick()
  assert(!e.aktion85&&!e.visible,typ+' · '+art+' während der Warnung')
  tick(2)
  assert(!schuesse()&&!s.enemies[1]?.marke85&&s.p.armor===30)
 }
}

// Eine Nachtwache behält ihr Restlichtgerät, jedoch keinen Blick durch
// Rauch und keine Sicht bei direkter Blendung.
for(const welle of [19,24]){
 for(const typ of ['watch','nachtsicht','mgtrupp','drohne']){
  const {s,e,tick}=einsatz(typ,27,welle)
  tick()
  assert.equal(!!(e.visible||e.salven83),typ==='nachtsicht',typ+' · '+welle)
  e.flashUntil=s.t+2;tick()
  assert(!e.visible&&!e.salven83)
 }
}
for(const an of [false,true]){
 const {s,h,e,tick}=einsatz('watch',25)
 h.zeit=360
 Object.assign(e,{x:-40,z:-16,yaw:Math.PI/2})
 Object.assign(s.p,{x:-15,z:-16})
 const mast=werkhof.bruch.find(b=>b.art==='mast'&&b.x<0&&b.z<0)
 if(!an)s.damage[mast.damageId]={level:1}
 tick();assert.equal(e.visible,an)
 h.plan.spezial='Blackout'
 tick();assert(!e.visible)
 h.strom83=true
 tick(.15);assert.equal(e.visible,an)
}

function wagen(welle=1,d=6){
 const q=einsatz('watch',d,welle),{s,h,emit}=q
 s.enemies=[]
 const v=fahrzeug('car',1)
 Object.assign(v,{x:0,z:-15,halt:true})
 h.wagen.push(v)
 function tick(dauer=dt){
  s.t+=dauer;h.zeit+=dauer
  fahrdienst(s,v,dauer,emit,still,still)
 }
 return {...q,v,tick}
}
for(const art of ['gas','rauch']){
 const {s,v,tick,schuesse}=wagen()
 tick();assert(v.zielt)
 wolke(s,art);tick(v.bis-s.t)
 assert(!v.zielt&&!schuesse())
 tick(4);assert(v.zielt&&!schuesse())
 tick(v.bis-s.t);assert.equal(schuesse(),1)
}
{
 const {v,tick}=wagen(24,25)
 tick();assert(!v.zielt)
}

// Auch die erhöhte Drohne trifft die Kopfhöhe dicht vor dem Ziel.
// Seitlich daneben bleibt die Gasse frei.
for(const typ of ['mgtrupp','drohne','flammen','car']){
 const {s,e,v,tick,schuesse}=typ==='car'?wagen():einsatz(typ)
 const [kamerad]=enemies([[[0,0,-20.45,'guard']]])
 kamerad.id=1;s.enemies.push(kamerad)
 tick()
 assert(!v?.zielt&&!e.salven83,typ+' · Kamerad vor der Aufnahme')
 kamerad.x=2;tick(.2)
 assert(v?.zielt||e.salven83,typ+' · freie Gasse')
 kamerad.x=0
 if(v)s.p.x=1
 tick((v?.bis??e.salven83.ab)-s.t)
 assert(!v?.zielt&&!e.salven83&&!schuesse(),typ+' · Kamerad beim Auslösen')
}
// Die drei Drohnen lösen nacheinander aus. Die linke und rechte
// Flugbahn bleiben frei, wenn ein Kamerad nur vor der mittleren steht.
{
 const {s,e,tick,schuesse}=einsatz('operator')
 tick()
 assert.equal(e.aktion85.drohnen.length,3)
 const [kamerad]=enemies([[[0,0,-20.75,'guard']]])
 kamerad.id=1;s.enemies.push(kamerad)
 for(const [i,pos] of e.aktion85.drohnen.entries()){
  kamerad.x=i===1?0:2
  tick(e.aktion85.bis-s.t)
  assert.equal(schuesse(),i===2?2:1,'Drohne '+i)
 }
 assert(!e.aktion85)
}
console.log('Werkhof · Blickrichtung, Geräusche, Licht, Rauch, Gas, Nebel und Schusslinien geprüft')

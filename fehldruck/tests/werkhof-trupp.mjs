// node fehldruck/tests/werkhof-trupp.mjs
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {injure} from '../combat.js'
import {dist,eyes,stand} from '../space.js'
import {fireZone} from '../wirkung.js'
import {werkhofStart,starten,hofSchritt,hofAuftrag} from '../werkhof.js'
import {plan,platz} from '../werkhof-wellen.js'
import {wellenziel} from '../werkhof-erfolg.js'
import {hqHoehe} from '../werkhof-plan.js'

const dt=1/30,still=()=>{}
function einsatz(n,seed){
 const s=werkhofStart(newGame(),seed),h=s.hof
 h.welle=n;h.plan=plan(seed,n);wellenziel(h)
 Object.assign(s.p,{x:110,y:0,z:90})
 assert(starten(s))
 return s
}
// Die langen Anmärsche laufen mit dem echten Wegauftrag. Nur die ersten
// Posten der Welle eintreten lassen, bis ihr Verhalten einzeln messbar ist.
function marsch(s){
 s.t+=dt;s.hof.zeit=s.t
 for(const e of s.enemies)hofAuftrag(s,e,dt,still)
}
function ausfall(s,name){
 const [schild,brecher]=s.enemies
 s.hof.lauf=s.hof.plan.menge
 injure(s,schild,1500,eyes(schild),'rocket',still,{owner:'player',environment:true,explosive:true,druck:800,source:eyes(s.p)})
 assert.equal(schild.hp,0,name)
 // Auch in der Torkurve die gelaufene Strecke prüfen. Nach dem kurzen
 // Schreck muss der Brecher binnen einer Sekunde allein vorankommen.
 let strecke=0
 for(let i=0;i<30;i++){
  const {x,z}=brecher
  step(s,{},dt)
  strecke+=dist({x,z},brecher)
 }
 assert(!brecher.vorhut&&brecher.auftrag&&strecke>4.5,name+' · Ausfall der Vorhut')
}

// Auch bei gleichzeitigem Dachsturm muss der Sprenger dem eigenen
// Bastionsschild auf den Steg bzw. am Boden zum Eingang folgen.
for(const [n,seed] of [[5,31],[50,31],[50,3]]){
 const s=einsatz(n,seed)
 for(let i=0;i<9/dt&&s.hof.lauf<4;i++)step(s,{},dt)
 const [a,b,c,d]=s.enemies
 const paar=n===5?['shield','breach']:['bastionsschild','sprenger']
 assert.deepEqual(s.enemies.map(e=>e.typ),[...paar,...paar])
 assert(a.schildpaar&&c.schildpaar&&a.schildpaar!==c.schildpaar)
 assert.deepEqual([b.schildpaar,d.schildpaar],[a.schildpaar,c.schildpaar])
 assert.deepEqual([b.vorhut,d.vorhut],[a.generation,c.generation])
 for(const [vor,nach] of [[a,b],[c,d]]){
  assert.deepEqual([vor.front,vor.weg,vor.dach],[nach.front,nach.weg,nach.dach])
  assert(!nach.leiter84)
 }
 if(seed===3)assert(a.dach&&!c.dach)
}

// Je ein regulärer Wellenplan für alle 16 Bodenwege.
const wege=new Map()
for(let seed=0;seed<128&&wege.size<16;seed++){
 const a=platz(plan(seed,5),0),name=a.front+' / '+a.weg
 if(!wege.has(name))wege.set(name,seed)
}
for(const front of ['Nord','Ost','Süd','West'])for(let weg=0;weg<4;weg++){
 const name=front+' / '+weg
 assert(wege.has(name),name)
 const s=einsatz(5,wege.get(name)),h=s.hof
 assert.equal(h.plan.spezial,'Türsturm')
 while(s.t<9){
  marsch(s)
  if(h.lauf<2)hofSchritt(s,dt,still)
 }
 const [a,b]=s.enemies
 assert.deepEqual([a.typ,b.typ,a.front,b.front,a.weg,b.weg],['shield','breach',front,front,weg,weg],name)
 assert(a.schildpaar&&a.schildpaar===b.schildpaar&&b.vorhut===a.generation,name)
 ausfall(structuredClone(s),name)
 const ankunft=[{},{}]
 while(s.t<125&&!ankunft.every(q=>q.kern)){
  marsch(s)
  if(!a.haus)assert(!b.haus&&b.etappe<=a.etappe&&b.vorhut===a.generation,name)
  for(const e of s.enemies){
   assert(!e.ersetzt&&!e.escaped&&e.weg===weg&&!e.dach,name)
   const q=ankunft[e.id]
   if(e.haus)q.haus??=s.t
   if(Math.abs(e.y-hqHoehe)<1e-6)q.dach??=s.t
   if(e.sabotage)q.kern??=s.t
  }
 }
 const [vor,nach]=ankunft
 assert(vor.haus<nach.haus&&vor.dach<nach.dach,name+' · Schild muss ins HQ voraus')
 assert(vor.kern&&nach.kern,name+' · beide müssen das Aggregat erreichen')
 // Beide dürfen selbständig beginnen. Am Kern muss auf jeder Seite
 // Platz bleiben, auch wenn der zweite Posten seinen Anschlag ausrichtet.
 for(let i=0;i<30;i++){
  assert(a.x<0&&b.x>0&&dist(a,b)>1,name+' · zu eng am Aggregat')
  marsch(s)
 }
}

// Beide Seitentüren sind offen. Dieselbe Wache muss je nach Verteidigung
// umkehren können, auch wenn ihre übliche Flanke gerade geschützt wird.
for(const seite of ['Ost','West'])for(const art of ['mine','schuss']){
 const s=einsatz(1,31),h=s.hof,posten=h.versorgung.posten
 hofSchritt(s,dt,still)
 h.lauf=h.plan.menge
 const [e]=s.enemies
 posten.Nord.halt=120
 Object.assign(posten[seite],art==='mine'?{mine:true}:{geschütz:true,schuss:60})
 // Ab der letzten Zufahrt auch Minen und Geschütze regulär auswerten.
 for(let i=0;i<60/dt&&!e.haus;i++){
  if(e.z< -12)marsch(s)
  else step(s,{},dt)
 }
 assert(e.haus&&e.flanke&&e.y===0&&Math.abs(e.z-7)<1,seite+' · '+art)
 assert(seite==='Ost'?e.x< -5:e.x>5,seite+' · falsche Flanke bei '+art)
 assert.equal(posten.Nord.halt,120)
 assert.equal(posten[seite][art],art==='mine'?true:60)
}

// Ein bereits am Kern arbeitender Saboteur aus Welle 1. Den Anmarsch
// abschliessen, dann mit echter Gefahrenauswertung und KI weiterspielen.
for(const gefahr of ['Nahkontakt','Gas']){
 const s=einsatz(1,31),h=s.hof,ereignisse=[],emit=q=>ereignisse.push(q)
 hofSchritt(s,dt,still)
 h.lauf=h.plan.menge
 const [e]=s.enemies
 while(s.t<90&&!(e.sabotage>.6))marsch(s)
 assert(e.auftrag&&e.sabotage>.6&&h.hp===1000)
 const anfang={x:e.x,z:e.z}
 if(gefahr==='Gas')fireZone(s,{id:'gl',load:'gas'},{x:e.x,y:e.y+1,z:e.z+.3},emit)
 else{
  Object.assign(s.p,{x:1.5,y:hqHoehe,z:9.8})
  assert(stand(s,s.p.x,s.p.y,s.p.z))
 }
 step(s,{},dt,emit)
 assert(e.auftrag&&e.sabotage===0,gefahr)
 if(gefahr==='Gas')assert(e.hazardGoal&&e.gasUntil>s.t&&s.fireZones.length===1)
 else assert(e.visible&&e.abwehrBis>s.t)
 let entfernt=0,neustart=false
 for(let i=0;i<15/dt&&h.hp===1000;i++){
  step(s,{},dt,emit)
  entfernt=Math.max(entfernt,dist(e,anfang))
  if(e.sabotage){
   assert(!(e.abwehrBis>s.t||e.hazardUntil>s.t||e.gasUntil>s.t),gefahr)
   neustart=true
  }
 }
 if(gefahr==='Gas')assert(entfernt>3&&!s.fireZones.length&&!e.hazardGoal)
 else assert(ereignisse.some(q=>q.type==='hostile'&&q.attacker===e.id))
 assert(neustart&&e.auftrag&&e.hp>0&&!e.ersetzt&&h.hp===915,gefahr+' · Sabotage fortsetzen')
}
console.log('Werkhof · Schildführung und Ausfall auf allen 16 Wegen, Türumgehung, Nahkontakt und Gasflucht mit erneuter Sabotage geprüft')

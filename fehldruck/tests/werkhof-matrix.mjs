// Welle 1 vom regulären Startplatz am HQ. Nur die Treffer der Verteidigung
// sind gesetzt. Anmarsch, Zielaufnahme, Feuer und Sabotage laufen über step.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {active,injure} from '../combat.js'
import {dist,eyes} from '../space.js'
import {werkhofStart,rest} from '../werkhof.js'
import {platz,plan} from '../werkhof-wellen.js'
import {aggregat,hqHoehe} from '../werkhof-plan.js'
import {bilder,bildraten} from './gegner-bildraten.mjs'

function abwehr(stufe,hz,dt=1/120){
 const fall=stufe+' · '+hz+' Bilder/s · '+1/dt+' Hz'
 const s=werkhofStart(newGame(),31,{stufe}),h=s.hof
 const start=h.plan,eintritte=[],trupp=new Map(),feuer=new Set(),versuche=new Set()
 let pause=0
 assert.deepEqual([s.difficulty,h.stufe,h.phase,h.welle,rest(s)],
  [stufe,stufe,'vorbereitung',1,6],fall)
 function emit(q){
  if(q.type==='werkhofEintritt')eintritte.push(q.id)
  if(q.type==='hofPause')pause++
  if(q.type==='hostile'){
   const e=s.enemies[q.attacker]
   assert(e?.visible&&trupp.get(e)?.sicht<s.t,fall+' · Schuss ohne vorherige Sicht')
   feuer.add(e)
  }
 }
 function takt(i){
  step(s,{guide:i===0,hofDt:dt},dt,emit)
  assert(s.mode==='play'&&s.p.hp>0&&h.hp===h.maxHp,fall+' · Verteidigung ausgefallen')
  if(h.phase==='pause')return false
  assert.equal(h.phase,'welle',fall)
  assert.equal(rest(s),start.menge-s.stats.kills,fall)
  for(const e of s.enemies){
   assert(!e.ersetzt&&!e.escaped&&!e.resigned,fall+' · Ausfall '+e.id)
   if(!active(s,e))continue
   if(!trupp.has(e)){
    const a=platz(start,trupp.size)
    assert.deepEqual([e.typ,e.front,e.weg,e.auftrag],[a.id,a.front,a.weg,a.sabotage],fall)
    trupp.set(e,{x:e.x,z:e.z,sabotage:a.sabotage})
   }
   const q=trupp.get(e)
   if(e.visible)q.sicht??=s.t
   // Der Verteidiger greift erst nach einem echten Schuss oder bei
   // laufendem Angriff auf den Funkkern ein, nie schon am Eintritt.
   if(e.sabotage>=.25){
    assert(e.auftrag&&h.gefahr>h.zeit&&dist(e,aggregat)<2.34&&Math.abs(e.y-hqHoehe)<.36,fall)
    versuche.add(e)
   }else if(!feuer.has(e))continue
   assert(dist(q,e)>40,fall+' · Anmarsch '+e.id)
   injure(s,e,110,eyes(e),'pistol',emit,{owner:'player',direct:true})
   assert.equal(e.hp,0,fall)
  }
 }
 const {n:schritte,leer}=bilder(hz,dt,100,takt)
 assert.equal(leer>0,hz>120,fall)
 assert.deepEqual(eintritte,Array.from({length:6},(_,i)=>platz(start,i).id),fall)
 assert(feuer.size>0,fall+' · kein Beschuss')
 for(const [e,q] of trupp)if(q.sabotage)assert(versuche.has(e),fall+' · Auftrag '+e.id)
 assert.deepEqual([trupp.size,feuer.size+versuche.size,s.stats.kills,h.statistik.aufgaben],
  [6,6,6,1],fall)
 assert.deepEqual([h.phase,pause,h.fertig,h.welle,rest(s)],['pause',1,1,2,8],fall)
 assert.deepEqual(h.plan,plan(h.seed,2),fall)
 assert(Math.abs(h.bis-h.zeit-20)<1e-7,fall)
 assert.deepEqual([h.abschluss.abschuss,h.abschluss.aufgabe,h.abschluss.bonus,h.verdient,h.geld],
  [400,100,225,725,1725],fall)
 const ende={schritte,schuesse:feuer.size,sabotage:versuche.size,zeit:h.zeit,hp:s.p.hp,panzer:s.p.armor}
 console.log(fall+' · '+h.zeit.toFixed(2)+' s · '+feuer.size+' Schützen · '+versuche.size+' Sabotageversuche')
 step(s,{guide:true},dt,emit)
 assert.deepEqual([h.phase,h.welle,eintritte.length,eintritte[6],rest(s),pause,h.geld],
  ['welle',2,7,platz(h.plan,0).id,8,1,1725],fall)
 return ende
}

const beginn=performance.now(),stufen=['easy','normal','hard']
for(const stufe of stufen){
 // Zusätzlich den Bewegungs- und Schusstakt bei grösseren KI-Schritten prüfen.
 for(const hz of [30,60])abwehr(stufe,hz,1/hz)
 let basis
 for(const hz of bildraten){
  const q=abwehr(stufe,hz)
  basis??=q
  assert.deepEqual(q,basis,stufe+' · '+hz+' Bilder/s beeinflussen die 120-Hz-Simulation')
 }
}
console.log('Werkhof · '+(stufen.length*(bildraten.length+2))+' abgewehrte Wellen in '+((performance.now()-beginn)/1000).toFixed(1)+' s')

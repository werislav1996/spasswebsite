// node tests/auftragsfolge.mjs · Der Weg zum letzten Kontrollpunkt ist
// keine Abkürzung. Die vollständigen Eingabefahrten stehen in sondereinsaetze.
import assert from 'node:assert/strict'
import {newGame,available,objective} from '../mission.js'
import {assignmentPoint,perform,pending,extraEvents} from '../assignments.js'
import {editions} from '../extras.js'
import {restore} from '../save.js'
import {injure} from '../combat.js'
import {eyes} from '../space.js'

const still=()=>{}
const laden=s=>restore(JSON.stringify(s),s.op)
function ort(s,key){
 const [x,y,z]=assignmentPoint(s,key)
 Object.assign(s.p,{x,y:Math.round(y-1.24),z:z+(key==='ausgang'?-1.2:1.2)})
}
function gesperrt(s,key){
 assert(!available(s,key),key+' zu früh verfügbar')
 perform(s,key,still)
 assert(!s.flags[key]&&!s.transit&&s.mode==='play',key+' vorzeitig ausgeführt')
}
for(const [op,m] of Object.entries(editions)){
 const s=newGame(false,op),gruppen=m.steps.flat()
 assert.deepEqual(pending(s),gruppen[0])
 for(const key of gruppen.slice(1).flat().reverse()){
  ort(s,key)
  gesperrt(s,key)
  assert(objective(s)[1])
  if(key==='sendTube'||key==='publish')assert.match(objective(s)[0],/^Gesperrt/)
 }
 const uebersprungen=newGame(false,op)
 uebersprungen.flags[gruppen[1][0]]=true
 assert.equal(laden(uebersprungen),null,op+' · ungültige Reihenfolge')
}
for(const op of ['tunnel','vault']){
 const s=newGame(false,op),m=editions[op],[[[start]],[[zweites]],[[anlage,wagen]],[[sperre],[ende]]]=m.steps
 s.t=s.lineTime=s.lineAt=m.delivery.duration
 ort(s,ende);extraEvents(s,still)
 assert.equal(s.stage,4)
 gesperrt(s,wagen);gesperrt(s,sperre);gesperrt(s,ende)
 assert.deepEqual(pending(laden(s)),[start])
 for(const key of [start,zweites,wagen]){
  ort(s,key);perform(s,key,still)
  assert(s.flags[key])
  assert(laden(s))
 }
 ort(s,anlage)
 gesperrt(s,anlage);gesperrt(s,sperre)
 assert.match(objective(s)[0],/Wache/)
 const ueberwaeltigen=gruppe=>{
  const e=s.enemies.find(q=>q.group===gruppe&&!q.shield)
  injure(s,e,500,eyes(e),'baton',still,{ko:true})
  assert(e.ko)
 }
 ueberwaeltigen(3)
 perform(s,anlage,still)
 assert(s.flags[anlage])
 ort(s,sperre)
 gesperrt(s,sperre)
 ueberwaeltigen(4)
 if(op==='tunnel'){
  s.t+=7.99
  gesperrt(s,sperre)
  assert.match(objective(s)[0],/Verdichter läuft/)
  s.t+=.02
 }
 perform(s,sperre,still)
 assert(s.flags[sperre]&&s.mode==='play')
 ort(s,ende);perform(s,ende,still)
 assert.equal(s.mode,'finale')
 assert.equal(s.stats.ko,2)
 assert.equal(s.stats.kills,0,'Nichttödliche Überwältigung bleibt möglich')
 const alt=newGame(false,op)
 delete alt.auftragsplan
 alt.flags[wagen]=true
 const geladen=laden(alt)
 assert(geladen&&geladen.flags[wagen])
 gesperrt(geladen,ende)
}
console.log('Fünf Auftragsketten, blockierte Abkürzungen, Wachen, Druckaufbau und alte Transportstände geprüft.')

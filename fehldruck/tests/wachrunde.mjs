// Ruhiger Einzellauf jeder Runde mit der Bewegung und dem Auftragsplan des
// Spiels. Die getrennten echten Eingabefahrten lassen Kampf und Mission laufen.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {order} from '../combat.js'
import {auftrag,postenDienst} from '../dienstplan.js'
import {duty,role,rank,deployed} from '../dienst.js'
import {stand,dist} from '../space.js'
import {floorAt} from '../layout.js'
import {allEditions} from '../extras.js'
import {restore} from '../save.js'
const dt=1/120,leer=()=>{},fehler=[]
let gesamt=0
for(const op of [null,...Object.keys(allEditions)]){
 const s=newGame(false,op),alt=newGame(false,op,1)
 assert.equal(new Set(s.enemies.map(e=>e.posten)).size,s.enemies.length)
 const wege=[]
 for(const e of s.enemies){
  assert(deployed(s,e)&&e.hp>0&&stand(s,e.x,e.y,e.z,.29),e.posten)
  const vorher=alt.enemies[e.slot]
  if(op==='sturm'&&[11,15].includes(e.slot)){
   assert.deepEqual([e.home.x,e.home.y,e.home.z,e.kind],e.slot===11?[50,10,58,'melee']:[56,10,62,'guard'])
   assert.deepEqual([vorher.home.x,vorher.home.y,vorher.home.z,vorher.kind],e.slot===11?[63,5,37,'melee']:[48,5,57,'melee'])
  }else assert.deepEqual([e.kind,e.home,duty(e,s),role(e,s),rank(e,s)],[vorher.kind,vorher.home,duty(vorher,alt),role(vorher,alt),rank(vorher,alt)],e.posten)
  const weg=auftrag(s,e)[4]
  if(weg)wege.push([e,weg,new Set()])
 }
 for(const st of [s,alt]){
  st.rosterSeed=32767;st.rules=['wechsel']
 }
 for(const e of s.enemies)if(e.kind===alt.enemies[e.slot].kind)
  assert.equal(duty(e,s),duty(alt.enemies[e.slot],alt),e.posten+' nach Diensttausch')
 delete alt.schutzplan
 for(const e of alt.enemies){delete e.slot;delete e.posten}
 const geladen=restore(JSON.stringify(alt),op)
 assert(geladen&&geladen.schutzplan===1&&geladen.enemies.length===alt.enemies.length,'Alte Besetzung '+op)
 for(const [id,e] of geladen.enemies.entries()){
  assert.equal(e.slot,id);assert.equal(e.id,id)
  assert.equal(e.posten,(op||'story')+'/'+auftrag(geladen,e)[0])
 }
 const raw=JSON.stringify(s)
 assert(restore(raw,op),'Neuer Stand '+op)
 for(const feld of ['slot','posten','halt','kehre']){
  const probe=JSON.parse(raw)
  probe.enemies[0][feld]=feld==='slot'?91:'kaputt'
  assert(!restore(JSON.stringify(probe),op),'Defekter '+feld+' akzeptiert')
 }
 let zeit=0
 for(let tick=0;tick<120*141;tick++){
  s.t+=dt
  let fertig=true
  for(const [e,weg,besucht] of wege){
   if(besucht.has('zurück'))continue
   fertig=false
   const von={x:e.x,z:e.z}
   postenDienst(s,e,dt,leer,order)
   assert(dist(e,von)<.013&&Math.abs(floorAt(e.x,e.z,e.y,s)-e.y)<.4,e.posten)
   if(e.wartet!=null)besucht.add(e.halt||0)
   if(e.halt===0&&e.wartet!=null&&besucht.size===weg.length+1){zeit=Math.max(zeit,s.t);besucht.add('zurück')}
  }
  if(fertig)break
 }
 for(const [e,weg,besucht] of wege)if(!besucht.has('zurück')||besucht.size!==weg.length+2||dist(e,e.home)>.41)fehler.push([e.posten,besucht.size,weg.length+1,+e.x.toFixed(2),+e.z.toFixed(2),e.halt,e.stall,e.route[0]])
 gesamt+=wege.length
 console.log(op||'story',s.enemies.length,'Posten',wege.length,'Runden',zeit.toFixed(2),'s',wege.map(([e])=>e.posten).join(', '))
}
console.log(gesamt,'Rundgänge,',fehler.length,'Fehler',JSON.stringify(fehler))
assert.equal(fehler.length,0)

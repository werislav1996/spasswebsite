// Jeder Versuch beginnt im echten Labor mit einer frischen Waffe und
// der gewählten Ladung. Auch Spannen, Anlaufen und Loslassen durchlaufen
// die Eingabe- und Waffenlogik. Ein Hilfsgerät muss niemanden verletzen.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {modelle} from '../werkstatt-suche.js'
import {MODULE} from '../weapons.js'
import {loadTypes} from '../munition.js'
import {aufstellung53,aufnahme53,standbild53} from '../trefferhof53.js'
const basis=newGame('combat'),dt=1/120
const fehlend=[]
let erfasst=0,n=0
for(const id of [...modelle,...Object.keys(MODULE)])for(const ladung of loadTypes(id)){
 const plan={id,ladung,distanz:6,haltung:'stand',schutz:false,anzahl:1,tempo:1}
 const s=aufstellung53(structuredClone(basis),plan),band=aufnahme53()
 let schuss
 const emit=a=>{
  if(a.type==='shot'&&!schuss)schuss={id:a.id,ladung:a.load||'normal',t:s.t}
  band.event(s,a)
 }
 for(let i=0;i<250;i++){
  const fire=i>=12&&i<158&&schuss===undefined
  step(s,{fire,pressed:i===12,released:i===158},dt,emit)
  band.bild(s)
  if(schuss&&s.t-schuss.t>.155)break
 }
 n++
 if(!schuss||schuss.id!==id||schuss.ladung!==ladung){
  fehlend.push([id,ladung,schuss])
  continue
 }
 const letztes=standbild53(band.serie.at(-1))
 assert(Number.isFinite(letztes.enemies[0].hp))
 assert.equal(letztes.probe53.id,id)
 assert(band.serie.some(q=>q.ereignisse.some(e=>e.type==='shot'&&e.id===id)))
 erfasst++
}
console.log({n,erfasst,fehlend})
assert.deepEqual(fehlend,[])
assert.equal(erfasst,620)

// Der Stand mit neun Zielen hat eine feste Scheibe vor Ziel 2.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {aufstellung53} from '../trefferhof53.js'
import {clear} from '../space.js'
import {ausrichten56} from '../labor-kamera56.js'
const basis=newGame('combat')
for(const anzahl of [9,40]){
 const s=aufstellung53(structuredClone(basis),{id:'m82',ladung:'explosive',anzahl,haltung:'stand',distanz:6,tempo:1})
 for(const e of s.enemies){
  const k={winkel:-.24,neigung:.12,abstand:3.3}
  const ziel={x:e.x,y:1.06,z:e.z}
  const ort=()=>({x:ziel.x-k.abstand*Math.cos(k.neigung)*Math.sin(k.winkel),
   y:ziel.y+k.abstand*Math.sin(k.neigung),z:ziel.z+k.abstand*Math.cos(k.neigung)*Math.cos(k.winkel)})
  if(anzahl===9&&e.id===1)assert(!clear(s,ziel,ort()),'Die Scheibe muss vor der Wache stehen')
  ausrichten56(s,e,k,ziel.y)
  assert(clear(s,ziel,ort()),'Verdeckt '+anzahl+'/'+e.id)
  const alt={...k}
  ausrichten56(s,e,k,ziel.y)
  assert.deepEqual(k,alt)
  assert(k.abstand===3.3)
  if(anzahl===9&&e.id===0)assert.equal(k.winkel,-.24)
 }
}
console.log('5.6 · Freie Sicht auf alle 9 und 40 Ziele, Zoom und ruhiger Blick bei erneutem Anwählen')

// Die kostenpflichtige Werkhof-Bank muss die neuen Teile genau so
// übernehmen wie das Archiv. Auch die Rückkehr nach einer Welle prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {buche} from '../werkhof-kasse.js'
import {angebot,buchen} from '../werkhof-handel.js'
import {sichern,fortsetzen} from '../werkhof-stand.js'
import {config,groups,waehleTeil,capacity} from '../ausruestung.js'
import {rahmen84} from '../werkstatt-84.js'
import {ids85,magazine85} from '../werkstatt-85.js'

const ids=[...Object.keys(rahmen84),...ids85],neueTeile={gehaeuse:0,schaft:0,vorderschaft:0,magazine:0}
let kaeufe=0
for(const id of ids){
 const grund=angebot(werkhofStart(newGame(),31),id).gun
 const teile=groups(grund).flatMap(({key,options})=>options
  .filter(o=>/8[45]$/.test(o.value)&&!o.disabled).map(o=>[key,o.value]))
 assert(teile.length,id)
 for(const [key,value] of teile){
  const s=werkhofStart(newGame(),31),h=s.hof
  h.shop='schrank'
  buche(h,4000,'Prämie','welle')
  const c=waehleTeil(grund,key,value),name=id+' '+value
  assert.equal(c[key],value,name)
  const q=angebot(s,id,undefined,c)
  assert(q?.kaufbar&&q.kosten>0,name)
  assert(q.posten.some(p=>p.key===key&&p.value===value&&p.preis===q.kosten),name)
  const alt=h.geld
  assert(buchen(s,id,q.slot,c),name)
  assert.equal(h.geld,alt-q.preis,name)
  assert.deepEqual(config(s.w.slots[q.slot]),c,name)
  h.phase='pause'
  h.fertig=1
  assert(sichern(s),name)
  const r=fortsetzen(),g=r.w.slots[q.slot]
  assert.deepEqual(config(g),c,name)
  if(key==='magazine')assert.equal(capacity(g),magazine85[id][1],name)
  assert.equal(r.hof.geld,h.geld,name)
  assert.equal(angebot(r,id,q.slot,c).kosten,0,name+' doppelt berechnet')
  neueTeile[key]++
  kaeufe++
 }
}
assert.equal(ids.length,15)
assert.deepEqual(neueTeile,{gehaeuse:6,schaft:3,vorderschaft:14,magazine:5})
console.log({modelle:ids.length,kaeufe,neueTeile})

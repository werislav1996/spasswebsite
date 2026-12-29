import {ids110} from '../werkstatt-110.js'
import {ids106} from '../werkstatt-106.js'
import {ids100} from '../werkstatt-100.js'
import {ids101,magazine101} from '../werkstatt-101.js'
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
import {ids90,magazine90} from '../werkstatt-90.js'

import {ids96} from '../werkstatt-96.js'

const spezial110=process.argv.includes('--110')
const neu=process.argv.includes('--101'),ausbau=process.argv.includes('--106')
const spezial=process.argv.includes('--96'),aktuell=process.argv.includes('--90')
const ids=spezial110?ids110:ausbau?ids106:neu?[...new Set([...ids100,...ids101])]:spezial?ids96:aktuell?ids90:[...Object.keys(rahmen84),...ids85]
const muster=spezial110?/110$/:ausbau?/10[56]$/:neu?/10[01]$/:spezial?/96$/:aktuell?/90$/:/8[45]$/
const neueTeile=spezial110?{gehaeuse:0,vorderschaft:0}:ausbau?{gehaeuse:0,barrel:0,schaft:0,vorderschaft:0}:neu?{gehaeuse:0,barrel:0,schaft:0,vorderschaft:0,magazine:0}:spezial?{gehaeuse:0,schaft:0,grip:0}:{gehaeuse:0,schaft:0,vorderschaft:0,magazine:0}
let kaeufe=0
for(const id of ids){
 const grund=angebot(werkhofStart(newGame(),31),id).gun
 const teile=groups(grund).flatMap(({key,options})=>options
  .filter(o=>muster.test(o.value)&&!o.disabled).map(o=>[key,o.value]))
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
  if(key==='magazine')assert.equal(capacity(g),(neu?magazine101:aktuell?magazine90:magazine85)[id][1],name)
  assert.equal(r.hof.geld,h.geld,name)
  assert.equal(angebot(r,id,q.slot,c).kosten,0,name+' doppelt berechnet')
  neueTeile[key]++
  kaeufe++
 }
}
assert.equal(ids.length,spezial110?8:ausbau?11:neu?11:spezial?6:aktuell?14:15)
assert.deepEqual(neueTeile,spezial110?{gehaeuse:7,vorderschaft:4}:ausbau?{gehaeuse:8,barrel:8,schaft:9,vorderschaft:6}:neu?{gehaeuse:5,barrel:6,schaft:8,vorderschaft:10,magazine:6}:spezial?{gehaeuse:6,schaft:4,grip:3}:aktuell?{gehaeuse:8,schaft:6,vorderschaft:0,magazine:6}:{gehaeuse:6,schaft:3,vorderschaft:14,magazine:5})
console.log({modelle:ids.length,kaeufe,neueTeile})

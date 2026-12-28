import assert from 'node:assert/strict'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {folge,rangVon,nachfolger,istFinale} from '../swiss-reihenfolge.js'
import {atlas} from '../swiss-atlas.js'
import {spielen} from './swiss-weg.mjs'
import {editions,allEditions} from '../extras.js'
import {newGame} from '../mission.js'
import {pruefeSwissBestand,restore} from '../save.js'
import {validSwissDienst} from '../swiss-dienst.js'
import {pruefeFahrt} from '../swiss-fahrt.js'
const db=new Map(),storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)}
const prefix='nassfutter.fehldruck.swissman.v1.'
const l=lauf(storage)
assert.equal(l.frei(),1);assert.equal(l.start(2),null)
assert.equal(Object.keys(editions).length,5)
assert(!Object.keys(allEditions).some(k=>k.startsWith('swiss')))
assert.equal(atlas.slice(0,12).flatMap(m=>m.jobs).reduce((n,[k])=>n+k,0),373+30+60)
// Der Atlas zählt die ursprünglichen Gruppen. Zusätzliche Fahrzeuge,
// Werfer und ihre Besatzungen haben eigene, angehängte Platznummern.
for(const [n,alt,mehr] of [[3,35,6],[6,68,6],[9,38,5],[10,100,9],[11,42,25]]){
 const m=atlas[n-1],sum=liste=>liste.reduce((n,[k])=>n+k,0)
 assert.equal(sum(m.jobs)+sum(m.reserve),alt)
 assert.equal(newGame(false,m.id).enemies.length,alt+mehr)
}
assert.equal(atlas.slice(0,12).flatMap(m=>m.reserve).reduce((n,[k])=>n+k,0),96)
assert.equal(atlas.flatMap(m=>m.jobs).reduce((n,[k])=>n+k,0),397+30+60)
assert.equal(atlas.flatMap(m=>m.reserve).reduce((n,[k])=>n+k,0),108)
let s=l.start(1,false,'normal')
const fehler=[]
function sichern(s){
 const raw=JSON.stringify(s),m=karte(s.op)
 if(!l.schreibe(s)){
  const d={n:m.n,phase:s.stage,spiel:s.sw.seat,t:s.t,position:[s.p.x,s.p.y,s.p.z],dienst:validSwissDienst(s,m),fahrt:pruefeFahrt(s,m),inventar:pruefeSwissBestand(s,()=>true)}
  fehler.push(d);console.error('Ladeprüfung',JSON.stringify(d))
  return
 }
 assert.equal(restore(raw,s.op),null)
 const neu=lauf(storage).weiter()
 assert(neu)
 assert.equal(neu.op,s.op)
 assert.deepEqual(neu.sw.reserve,s.sw.reserve)
 assert.deepEqual(neu.sw.konvoi,JSON.parse(JSON.stringify(s.sw.konvoi)))
 assert.deepEqual(neu.sw.doors,s.sw.doors)
 assert.equal(neu.energy,s.energy)
 assert.deepEqual(neu.enemies.map(e=>[e.posten,e.hp,e.board]),s.enemies.map(e=>[e.posten,e.hp,e.board]))
}
for(const n of folge){
 assert.equal(s.op,atlas[n-1].id)
 sichern(s)
 const before=db.get(prefix+'aktuell')
 const wiederholung=l.start(n,true,s.difficulty)
 assert(wiederholung.sw.probe&&l.schreibe(wiederholung))
 assert.equal(before,db.get(prefix+'aktuell'))
 const cps=[]
 const daten=spielen(s,0,(e,q)=>{if(e.type==='swissSave'){if(!e.landung&&!e.auftakt&&!e.einstieg&&!e.beleg)cps.push(q.stage);sichern(q)}})
 assert.deepEqual(cps,[...new Set(cps)].sort())
 assert(s.sw.done&&s.mode==='report')
 const ziel=l.ziel(s)
 console.log(JSON.stringify({...daten,cps,geleit:ziel.carry.length,phasen:s.sw.rows.map(r=>[Math.round(r.m),Math.round(r.t)])}))
 assert.equal(l.frei(),Math.min(13,rangVon(n)+1))
 assert.equal(l.bericht(n).rows.length,6)
 assert.equal(l.fertig(),n===12)
 if(!istFinale(n)){
  const fort=lauf(storage).weiter()
  assert.equal(fort.sw.n,nachfolger(n));assert.deepEqual(fort.sw.carry,ziel.carry)
 }
 s=l.naechste(ziel)
}
assert.equal(s,null);assert.equal(db.get(prefix+'ende'),'1')
const alt=db.get(prefix+'zuvor')
db.set(prefix+'aktuell','{')
assert.equal(lauf(storage).weiter().op,lesen(alt).op)
const neu=JSON.parse(alt)
neu.sw.doors[0].open=1.5
assert.equal(lesen(JSON.stringify(neu)),null)
assert.deepEqual(fehler,[])

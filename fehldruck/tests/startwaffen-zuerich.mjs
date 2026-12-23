// Für die Browserprobe die letzten Schritte eines echten Zürich-Laufs sichern.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {spielen} from './swiss-weg.mjs'
import {lauf,lesen} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {len} from '../space.js'
import {bestaetigen,vorschlag} from '../startauswahl.js'

const db=new Map(),l=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
const s=l.start(1),m=karte(s.op)
assert(bestaetigen(s,vorschlag(s)))
let stand
const ergebnis=spielen(s,0,()=>{},{zuFuss(q){
 if(!stand&&q.sw.evidence&&len(q.p,m.exit)<3.55)stand=JSON.stringify(q)
}})
assert.equal(s.mode,'report')
assert(stand&&lesen(stand),'Sicherung unmittelbar vor dem Ziel')
if(process.argv[2])writeFileSync(process.argv[2],stand)
assert.equal(l.frei(),1)
const bericht=l.ziel(s)
assert.equal(l.frei(),2)
assert.equal(l.naechste(bericht).op,'swiss02')
console.log('Zürich bis Bericht',ergebnis.sekunden,'s',ergebnis.meter,'m',ergebnis.hp,'HP')

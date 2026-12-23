// Kombinierter Stand ab PR #20. Die zwei Wege verwenden unabhängige
// Kopien desselben regulären Speicherstands direkt nach dem Lieferhof.
import assert from 'node:assert/strict'
import {lauf} from '../swiss-lauf.js'
import {unbewaffnet} from '../swiss-auftakt.js'
import {fundorte} from '../swiss-versorgung.js'
import {spielen} from './swiss-weg.mjs'

function speicher(db){
 return lauf({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)})
}
const db=new Map(),l=speicher(db),z=l.start(1,false,'normal'),folge=[]
assert(unbewaffnet(z)&&l.frei()===1&&Object.keys(z.items).length)
const start=spielen(z,0,(e,q)=>{
 if(e.type!=='swissSave')return
 if(e.auftakt)folge.push(e.auftakt)
 assert(l.schreibe(q),l.hinweis())
 assert.deepEqual(speicher(db).weiter().sw.auftakt,q.sw.auftakt)
})
assert.deepEqual(folge,['tv','nei','waffen'])
assert(z.sw.done&&z.mode==='report'&&!unbewaffnet(z))
assert.equal(z.sw.rows[5].end,'Lieferhof')
const ziel=l.ziel(z),direkt=l.naechste(ziel)
assert.equal(l.frei(),2)
console.log(folge.join(' → '),'→ Lieferhof',start.sekunden,'s')
for(const route of [0,1]){
 const kopie=new Map(db),kampagne=speicher(kopie)
 const k=route===0?direkt:kampagne.weiter()
 assert.equal(k.op,'swiss02')
 assert.equal(k.stage,1)
 assert.equal(k.sw.auftakt,undefined)
 assert.equal(k.sw.quartier,undefined)
 assert.deepEqual(Object.values(k.items).map(g=>g.id),['mp','pump','taser'])
 assert.deepEqual(k.w.slots.map(g=>[g.id,g.mag,g.reserve]),[['pistol',12,36],['mp5',30,90],['sg550',20,60]])
 assert.equal(k.w.grenades,2)
 const funde=fundorte(k)
 assert.equal(funde.length,18)
 assert(funde.every(f=>f.id.startsWith('swiss02/')))
 assert.deepEqual(Object.keys(k.sw.vorrat.funde).sort(),funde.map(f=>f.id).sort())
 let flucht=0
 const daten=spielen(k,route,(e,q)=>{
  if(e.type==='swissSave')assert(kampagne.schreibe(q),kampagne.hinweis())
  if(e.type==='hint'&&e.text.includes('schwarze Wagen'))flucht++
 })
 assert.equal(flucht,1)
 assert(k.sw.fracht&&k.sw.abfahrt!=null&&k.sw.fluchtweg>0&&k.sw.connected&&k.sw.done)
 assert.equal(k.mode,'report')
 assert.equal(k.sw.rows[5].end,'Fahrzeughalle')
 const folge=kampagne.naechste(kampagne.ziel(k))
 assert.equal(folge.op,'swiss03')
 assert.equal(folge.mode,'play')
 assert.equal(folge.stage,1)
 assert.equal(speicher(kopie).weiter().op,folge.op)
 console.log(route?'Ankunft':'Abflug',daten.sekunden,'s →',folge.op)
}

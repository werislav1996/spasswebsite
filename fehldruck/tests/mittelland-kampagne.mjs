// Veröffentlichtes Zürich und Kloten mit allen vier Mittellandfahrten.
// Die Abzweigungen starten aus dem regulär erreichten Kapitelstand.
import assert from 'node:assert/strict'
import {lauf} from '../swiss-lauf.js'
import {karte} from '../swiss-karte.js'
import {unbewaffnet} from '../swiss-auftakt.js'
import {len} from '../space.js'
import {spielen} from './swiss-weg.mjs'

const profil=db=>lauf({getItem:key=>db.get(key)??null,setItem:(key,v)=>db.set(key,v)})
const db=new Map(),start=profil(db),z=start.start(1,false,'normal'),auftakt=[]
function durchgang(kampagne,s,weg,optionen={}){
 const r=spielen(s,weg,(e,g)=>{
  if(e.type!=='swissSave')return
  if(e.auftakt)auftakt.push(e.auftakt)
  assert(kampagne.schreibe(g),kampagne.hinweis())
 },optionen)
 assert(s.sw.done&&s.mode==='report')
 const ziel=kampagne.ziel(s)
 assert.equal(kampagne.frei(),s.sw.n+1)
 assert.equal(kampagne.bericht(s.sw.n).rows.length,6)
 console.log(s.op,weg,optionen,r.sekunden,'s',s.sw.rows.at(-1).end)
 return kampagne.naechste(ziel)
}
assert(unbewaffnet(z))
const kloten=durchgang(start,z,0)
assert.deepEqual(auftakt,['tv','nei','waffen'])
assert(!unbewaffnet(z))
assert.equal(z.sw.rows.at(-1).end,'Lieferhof')
for(const weg of [0,1]){
 const stand=new Map(db),l=profil(stand),k=weg?l.weiter():kloten
 assert.equal(k.op,'swiss02')
 const rampe=durchgang(l,k,weg)
 assert(k.sw.abfahrt!=null&&k.sw.connected&&k.sw.fracht)
 assert.equal(k.sw.rows.at(-1).end,'Fahrzeughalle')
 for(const obst of [false,true]){
  const speicher=new Map(stand),spiel=profil(speicher),m=obst?spiel.weiter():rampe
  assert.equal(m.op,'swiss03')
  assert.equal(m.sw.seat,'car1')
  const vier=durchgang(spiel,m,weg,{ufer:!!weg,obst})
  assert(m.sw.passed.car1&&m.sw.passed.car2&&!m.sw.seat)
  assert(m.sw.ride.flotte.every(v=>v.state==='abgestellt'))
  assert(m.sw.rows.every(r=>r.end&&r.t>0))
  for(const v of [vier,profil(speicher).weiter()]){
   assert.equal(v.op,'swiss04')
   assert.equal(v.mode,'play')
   assert(len(v.p,karte(v.op).nodes.Waldtor)<.01)
  }
  console.log('04 Waldtor · direkter Wechsel und Fortsetzen')
 }
}

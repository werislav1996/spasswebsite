// node tests/update47.mjs · feste Fundorte, Übernahme aus 4.6 und Sammlung.
import assert from 'node:assert/strict'
import {newGame,focus} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {folge,rangVon,kennung} from '../swiss-reihenfolge.js'
import {lesen} from '../swiss-lauf.js'
import {ladeAuslagen} from '../swiss-versorgung.js'
import {art} from '../swiss-planmarke.js'
import {modelle,treffer,fundTreffer} from '../werkstatt-suche.js'
import {vergleichsdaten,printStats} from '../werkstatt-daten.js'
import {waffenfunde,vermerkeFund} from '../progress.js'
import {makeGun,weaponSpec} from '../weapons.js'
import {snapshot,checkBackup,replaceBackup} from '../sicherung.js'
import {take} from '../beute.js'
import {face,eyes} from '../space.js'

const speicher=new Map()
globalThis.localStorage={
 get length(){return speicher.size},key:j=>[...speicher.keys()][j],
 getItem:key=>speicher.get(key)??null,setItem:(key,value)=>speicher.set(key,value),removeItem:key=>speicher.delete(key)
}
assert.equal(vermerkeFund('dual'),null)
assert.equal(vermerkeFund('unbekannt'),null)
assert.equal(waffenfunde().size,0)
let orte=0,neu=0,nebenwege=0
const sammeln=new Set()
for(const n of folge){
 const op=kennung(n),m=karte(op),start=newGame(false,op)
 start.difficulty='normal'
 const kapitel='Kapitel '+rangVon(n)
 assert.deepEqual(new Set(treffer(kapitel)),new Set(m.auslagen.map(f=>f.waffe)))
 const alt=structuredClone(start)
 alt.sw.auslagen=2
 for(const f of m.auslagen)if(f.traeger==='arsenal'){
  neu++
  if(f.ausgabe===11)nebenwege++
  delete alt.items[f.id]
 }
 const [a,b]=m.auslagen.map(f=>f.id)
 ;[alt.items[a],alt.items[b]]=[alt.items[b],alt.items[a]]
 const geladen=lesen(JSON.stringify(alt))
 assert.equal(geladen?.sw.auslagen,11,op)
 assert.deepEqual(geladen.w.slots,start.w.slots)
 for(const f of m.auslagen)assert.deepEqual(geladen.items[f.id],f.traeger==='arsenal'?start.items[f.id]:alt.items[f.id])
 assert.deepEqual(lesen(JSON.stringify(geladen)).items,geladen.items)
 const defekt=structuredClone(start)
 defekt.sw.auslagen=2
 assert.equal(lesen(JSON.stringify(defekt)),null)
 alt.items[a]=null
 assert(ladeAuslagen(alt,m))
 assert.equal(alt.items[a],null)

 if(n===1)start.sw.auftakt={tv:true,nei:true,ausgeruestet:true}
 start.sw.seat=null
 for(const f of m.auslagen){
  const suche=kapitel+' '+f.raum+' Nr. '+Number(f.nr)
  assert.deepEqual(treffer(suche),[f.waffe],suche)
  const {ort,titel}=fundTreffer(f.waffe,suche)
  assert.equal(ort.n,n)
  assert.equal(ort.nr,f.nr)
  assert(titel.endsWith(art[f.traeger]))
  const s=structuredClone(start),events=[]
  const griff=()=>take(s,f.id,null,f,e=>{if(e.type==='waffenfund')events.push(e.id)})
  const p=s.p
  Object.assign(p,{x:f.x+1.36*Math.sin(f.winkel),z:f.z+1.36*Math.cos(f.winkel),y:f.boden+3})
  griff()
  assert.deepEqual(events,[])
  p.y=f.boden
  p.yaw=face(p,f);p.pitch=Math.atan2(f.y+.106-eyes(p).y,1.36)
  if(f.waffe==='bar'){
   s.w.slots[2]=makeGun('bar')
   const vor=structuredClone(s.w.slots)
   assert.equal(focus(s)?.key,f.id)
   griff()
   assert.deepEqual(s.w.slots,vor)
  }else griff()
  assert.deepEqual(events,[f.waffe],f.id)
  const ergebnis=vermerkeFund(f.waffe)
  if(sammeln.has(f.waffe))assert.equal(ergebnis,null)
  else{
   sammeln.add(f.waffe)
   assert.deepEqual(ergebnis,{anzahl:sammeln.size,gesamt:142,gespeichert:true})
  }
  assert.equal(vermerkeFund(f.waffe),null)
  s.items[f.id]=makeGun(f.waffe==='g28'?'svd':'g28')
  griff()
  assert.deepEqual(events,[f.waffe],'Abgelegtes Modell darf nicht zählen')
  orte++
 }
}
assert.equal(nebenwege,11)
assert.equal(orte-nebenwege,154)
assert.equal(neu-nebenwege,102)
assert.deepEqual(waffenfunde(),new Set(modelle))
assert.equal(speicher.size,142)
assert.deepEqual(treffer('','gefunden',waffenfunde()),modelle)
assert.deepEqual(treffer('','offen',waffenfunde()),[])
assert.deepEqual(treffer('Schichtbuero').sort(),['g18','nail','sticky'])
assert.deepEqual(treffer('Kapitel 8 Wartung pump'),[])
assert.deepEqual(treffer('Kapitel 12 Portierloge'),['xm25'])
assert.deepEqual(treffer('Kapitel 7','dmr',new Set(['svd']),'offen'),['g28'])
const exportiert=snapshot(localStorage)
speicher.clear()
assert.equal(waffenfunde().size,0)
replaceBackup(localStorage,exportiert)
assert.deepEqual(waffenfunde(),new Set(modelle))
for(const [id,wert] of [['dual','1'],['unbekannt','1'],['xm25','2']]){
 const daten=JSON.parse(exportiert)
 daten.files['archiv.v1.fund.'+id]=wert
 assert.throws(()=>checkBackup(JSON.stringify(daten)))
}
speicher.clear()
globalThis.localStorage.setItem=()=>{throw Error('Speicher gesperrt')}
assert.deepEqual(vermerkeFund('xm25'),{anzahl:1,gesamt:142,gespeichert:false})
assert.deepEqual(waffenfunde(),new Set(['xm25']))
const w={mods:{},variant:null,load:'normal'}
for(const id of modelle){
 const {werte}=vergleichsdaten(id,w),g=makeGun(id)
 const blatt=printStats(id,weaponSpec(w,g),g)
 assert.doesNotMatch(JSON.stringify(werte)+blatt,/NaN|undefined|Infinity/)
 assert.doesNotMatch(blatt,/<del>/,id+' · Serienausstattung')
 if(id==='murmeltier'){
  assert.equal(werte.Modulvorrat,'80 Schuss')
  assert.equal(werte.Rumpf,'100 TP')
  assert.equal(werte.Funkradius,'112 m')
  assert.equal(werte.Einsatzzeit,'70 s')
  assert(!werte.Direktschaden)
  continue
 }
 if(id==='alpenblick'){
  assert.equal(werte.Einsätze,'3')
  assert.equal(werte.Erfassung,'1000 ms')
  assert(!werte.Direktschaden)
  continue
 }
 if(id==='gaemse'||id==='hornisse'){
  assert.match(werte.Seillänge??werte.Flugradius,/ m$/)
  assert.match(werte.Seilzug??werte.Flugzeit,/ (m\/s|s)$/)
  assert(!werte.Direktschaden)
  continue
 }
 assert.equal(!!werte['Nachladen · leer'],id!=='bar')
 assert.equal(!!werte.Direktschaden,id!=='flare')
 assert.match(werte.Takt,/ ms$/)
}
assert.deepEqual(w,{mods:{},variant:null,load:'normal'})
assert.equal(vergleichsdaten('g28',w).werte.Kapazität,'10')
assert.notEqual(vergleichsdaten('g28',{...w,mods:{g28:{grip:'rubber'}}}).werte.Rückstoss,vergleichsdaten('g28',w).werte.Rückstoss)
console.log(orte,'Fundorte,',neu,'Arsenalkisten, 13 Altstände, 142 Modelle, Sammlung und Vergleich geprüft.')

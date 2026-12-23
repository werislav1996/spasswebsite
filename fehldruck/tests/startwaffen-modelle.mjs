// Modellauswahl und Spielstand im selben Test. Der Speicher lebt nur in
// diesem Node-Prozess. Alle Ladevorgänge benutzen die realen Validatoren.
import assert from 'node:assert/strict'
import {GUNS,makeGun} from '../weapons.js'
import {fitsSlot,canPair} from '../ausruestung.js'
import {karte as anzeige} from '../trageplan.js'
import {patronen} from '../beute.js'
import {step} from '../mission.js'
import {book,fileRun} from '../bilanz.js'
import {fresh,checkpoint,resumeMission} from '../progress.js'
import {restore} from '../save.js'
import {checkBackup,snapshot,replaceBackup} from '../sicherung.js'
import {folge,kennung,nachfolger} from '../swiss-reihenfolge.js'
import {lauf,lesen} from '../swiss-lauf.js'
import {allEditions} from '../extras.js'
import {sortiment,vorschlag,ausgabeplan,bestaetigen,uebergang} from '../startauswahl.js'

function speicher(){
 const daten=new Map()
 return {get length(){return daten.size},key:i=>[...daten.keys()][i],getItem:k=>daten.get(k)??null,setItem:(k,v)=>daten.set(k,String(v)),removeItem:k=>daten.delete(k)}
}
Object.defineProperty(globalThis,'localStorage',{value:speicher(),configurable:true})
const plaetze=[0,1,2],alle=Object.keys(GUNS)
const tragbar=alle.filter(id=>plaetze.some(j=>fitsSlot(id,j)))
const modelle=w=>w.slots.map(g=>g.id)
const karten=[...Object.keys(allEditions),...folge.map(kennung)]
const selten=['taser','rocket','gatling']
assert.deepEqual(alle.filter(id=>!tragbar.includes(id)),['dual'])
const laden=s=>s.sw?lesen(JSON.stringify(s)):restore(JSON.stringify(s),s.op)
let ausgaben=0,paare=0,wechsel=0
function pruefeBestand(w,j,id,ort){
 const g=w.slots[j],basis=makeGun(id)
 assert.equal(g.id,id,ort)
 if(id==='bar'){
  // Die 1 in mag bezeichnet bei der Brechstange die Einsatzbereitschaft.
  assert.equal(anzeige(w,j).stand,'',ort)
  assert.equal(g.reserve,0,ort)
  assert.equal(g.stock,undefined,ort)
  return
 }
 assert.equal(g.mag,GUNS[id].cap,ort)
 assert.equal(g.reserve,basis.reserve,ort)
 assert.deepEqual(g.stock,basis.stock,ort)
 assert.equal(patronen(g),patronen(basis),ort)
 assert(g.mag>0&&anzeige(w,j).stand,ort)
}
for(const op of karten){
 const start=fresh(op),vorher=JSON.stringify(start),vorgabe=vorschlag(start,true)
 assert.deepEqual(vorgabe,modelle(start.w),op+' Startvorgabe')
 assert.equal(ausgabeplan(start,selten),null,op+' vor der Freigabe')
 assert(!bestaetigen(start,selten,[]),op+' gesperrte Bestätigung')
 for(const falsch of [['pistol','bar','bar'],['bar','sg550','m82'],['dual','rocket','gl'],['taser','compact','bow']])
  assert.equal(ausgabeplan(start,falsch,[],true),null,op+' '+falsch)
 assert.equal(ausgabeplan(start,selten,[true],true),null,op+' unzulässiges Paar')
 if(op==='swiss13'){
  assert.deepEqual(vorgabe.slice(1),['sg550','m82'])
  assert.deepEqual(sortiment(start,1),['sg550'])
  assert.deepEqual(sortiment(start,2),['m82'])
  assert.equal(ausgabeplan(start,vorgabe,[],true).slots[2].optic,'scope')
 }
 const geprueft=new Set()
 for(const j of plaetze){
  const soll=alle.filter(id=>fitsSlot(id,j)),ist=sortiment(start,j,true)
  assert.deepEqual([...ist].sort(),[...soll].sort(),op+' Platz '+j)
  assert.deepEqual(sortiment(start,j,false),sortiment(start,j))
  for(const id of soll){
   // Eine MP kann jeden der drei Plätze besetzen. Die beiden übrigen
   // Plätze dürfen den zu prüfenden Kandidaten nicht schon belegen.
   const ids=['pistol','sg550','pump']
   if(ids.includes(id))ids[ids.indexOf(id)]=id==='pistol'?'compact':'akm'
   ids[j]=id
   const ort=op+' Platz '+j+' '+id
   const w=ausgabeplan(start,ids,[],true)
   assert(w,ort+' Vorschau')
   assert.deepEqual(modelle(w),ids,ort)
   pruefeBestand(w,j,id,ort)
   if(canPair(id)){
    const paar=ausgabeplan(start,ids,{[j]:true},true)?.slots[j]
    assert(paar?.akimbo&&paar.left>0,ort+' Paar')
    assert.equal(patronen(paar),patronen(w.slots[j]),ort+' Paarvorrat')
    paare++
   }
   const s=JSON.parse(vorher)
   assert(bestaetigen(s,ids,[],true),ort+' Bestätigung')
   assert.deepEqual(s.w.slots,w.slots,ort+' Ausgabe')
   const neu=laden(s)
   assert(neu,ort+' Laden')
   assert.deepEqual(neu.w.slots,s.w.slots,ort+' Inventar')
   assert.deepEqual([neu.startSide,...neu.startGuns],ids,ort+' Startbelegung')
   geprueft.add(id)
   ausgaben++
  }
 }
 assert.equal(geprueft.size,tragbar.length,op)
 assert.equal(JSON.stringify(start),vorher,op+' Vorschau verändert den Spielstand')
 assert(bestaetigen(start,selten,[],true))
 step(start,{},1/120)
 assert(start.t>0,op+' Spielbeginn')
 assert(!bestaetigen(start,['compact','bar','gl'],[],true),op+' laufendes Spiel')
 assert.deepEqual(laden(start)?.w.slots,start.w.slots,op+' erster Takt')
}

// Der Bericht wird hier direkt an die echte Auswertung übergeben. Ein neuer
// Modulkontext muss die Freigabe aus dem gespeicherten Laufbahnbuch lesen.
assert.equal(book.startwaffen,false)
for(const art of ['practice','replay','duel']){
 const s=fresh('tower')
 s[art]=true
 fileRun(s)
 assert.equal(book.startwaffen,false,art)
}
{
 const s=fresh('tower')
 s.mode='report'
 fileRun(s)
 assert.equal(book.startwaffen,true)
 assert(sortiment(fresh('swiss01'),1).includes('rocket'))
 assert(bestaetigen(fresh('tower'),selten))
 fileRun(s)
 assert.equal(book.totals.clears,1)
 const neu=await import('../bilanz.js?startwaffen-neustart')
 assert.equal(neu.book.startwaffen,true)
 assert.equal(neu.book.totals.clears,1)
 const sicherung=snapshot(localStorage),kopie=speicher()
 replaceBackup(kopie,sicherung)
 const datei='nassfutter.fehldruck.laufbahn.v1'
 assert.equal(JSON.parse(kopie.getItem(datei)).startwaffen,true)
 const alt=JSON.parse(kopie.getItem(datei))
 delete alt.startwaffen
 localStorage.setItem(datei,JSON.stringify(alt))
 assert.equal((await import('../bilanz.js?alter-abschluss')).book.startwaffen,true)
 const defekt=JSON.parse(sicherung)
 defekt.files['laufbahn.v1']=JSON.stringify({...alt,startwaffen:'ja'})
 assert.throws(()=>checkBackup(JSON.stringify(defekt)),/Ungültiger Eintrag/)
 replaceBackup(localStorage,sicherung)
}

// Normale Einsätze haben getrennte Kontrollpunkte. Beim Wechsel zu einem
// weiteren Auftrag darf dessen neue Wahl den alten Kontrollpunkt nicht ändern.
for(const op of Object.keys(allEditions)){
 const s=fresh(op)
 assert(bestaetigen(s,selten,[],true))
 assert(checkpoint(s),op+' schreiben')
 assert.deepEqual(resumeMission(op,s.difficulty)?.w.slots,s.w.slots,op+' fortsetzen')
}
for(const op of Object.keys(allEditions))assert.deepEqual(modelle(resumeMission(op,'normal').w),selten,op)
{
 const s=fresh('tower',false,['spar','ueberleben'])
 assert(bestaetigen(s,selten,[],true))
 for(const g of s.w.slots)assert.equal(g.reserve,Math.floor(makeGun(g.id).reserve/6))
 assert.deepEqual(laden(s)?.w.slots,s.w.slots)
}

// Ein Übergang nimmt die Modelle und Paarwahl mit, Verbrauch gehört zum
// alten Kapitel. Adlerauge bietet weiterhin das Paket für den Zugschutz an.
const mitnahme=['eagle','mp5','quad']
for(const n of folge){
 const ziel=nachfolger(n)
 if(!ziel)continue
 const alt=fresh(kennung(n))
 assert(bestaetigen(alt,mitnahme,[true,true],true))
 alt.w.slots[2].reserve=0
 const start=laden(uebergang(fresh(kennung(ziel)),alt))
 assert(start?.sw.auswahlOffen,'Wechsel ab '+n)
 const neu=vorschlag(start,true)
 assert.deepEqual(neu,ziel===13?['eagle','sg550','m82']:mitnahme)
 assert(bestaetigen(start,mitnahme,[],true))
 assert(!start.sw.auswahlOffen)
 const stand=laden(start)
 assert(stand?.w.slots[0].akimbo&&stand.w.slots[1].akimbo)
 pruefeBestand(stand.w,2,'quad',kennung(ziel))
 wechsel++
}
{
 // Berichtszustand vorgegeben. ziel() erzeugt selbst den nächsten
 // Kontrollpunkt. Eine zweite Lauf-Instanz muss ihn kalt laden können.
 const db=speicher(),l=lauf(db),s=l.start(1)
 assert(bestaetigen(s,selten,[],true)&&l.schreibe(s))
 assert.deepEqual(modelle(lauf(db).weiter().w),selten)
 s.mode='report';s.sw.done=true
 const bericht=l.ziel(s),weiter=lauf(db).naechste(bericht)
 assert.equal(weiter.op,'swiss02')
 assert(weiter.sw.auswahlOffen)
 assert.deepEqual(vorschlag(weiter,true),selten)
 assert(bestaetigen(weiter,['mp','sechser','bar'],[true],true))
 assert(lauf(db).schreibe(weiter))
 assert.deepEqual(lauf(db).weiter().w.slots,weiter.w.slots)
}
assert.equal(wechsel,folge.length-1)
console.log({Karten:karten.length,Modelle:tragbar.length,AusgabenMitLaden:ausgaben,Paarproben:paare,Kapitelwechsel:wechsel})

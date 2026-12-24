// Optional den echten fehldruck/-Ordner aus 2651977 als Argument übergeben.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {setKit,kit,fresh,newPlus,checkpoint,resumeMission,resumePlus} from '../progress.js'
import {book} from '../bilanz.js'
import {newGame,step} from '../mission.js'
import {current,makeGun,supplies,select,maxReserve} from '../weapons.js'
import {config,slotNumber,fitsSlot} from '../ausruestung.js'
import {ausgaben,take,rounds,label} from '../beute.js'
import {saveProfiles,profiles} from '../werkstatt-profil.js'
import {nachschub} from '../assignments.js'
import {restore} from '../save.js'

const speicher=new Map()
globalThis.localStorage={getItem:k=>speicher.get(k)??null,setItem:(k,v)=>speicher.set(k,v)}
const dt=1/120,still=()=>{}
const orte=[null,'tower','depot','port','tunnel','vault','bahnhof','hotel','server','zug','sturm','villa']
const standard=fresh()
assert.deepEqual(standard.w.slots.map(g=>g?.id),['pistol',undefined,undefined])
assert.equal(slotNumber(standard.w.slot),3)
assert(checkpoint(standard))
const archiv=speicher.get('nassfutter.fehldruck.v2')
book.totals.editions=1
const vorlage={uzi:{config:{...config({id:'uzi'}),optic:'holo',muzzle:'suppressor',laser:'on',akimbo:true}}}
assert(saveProfiles(vorlage))
assert(setKit('sg550','gl',false,'uzi'))
for(const falsch of [['mp','mp','pistol'],['mp5','mp','mp5'],['compact','gl','pistol'],['akm','gl','rocket']])
 assert(!setKit(falsch[0],falsch[1],false,falsch[2]))
assert.equal(kit().primary,'sg550')
assert.equal(kit().side,'uzi')
for(const op of orte){
 const s=op?fresh(op):newPlus(),{w}=s
 const lesen=()=>restore(JSON.stringify(s),op)
 const speichern=()=>{
  assert(checkpoint(s),op+' Kontrollpunkt')
  const v=op?resumeMission(op,'normal'):resumePlus()
  assert(v)
  assert.deepEqual(v.w.slots,w.slots)
  assert.equal(v.w.slot,w.slot)
  assert.deepEqual(v.items,s.items)
 }
 for(const e of s.enemies)e.stun=160
 assert.deepEqual(w.slots.map(q=>q.id),['uzi','sg550','gl'])
 assert(w.slots.every((g,j)=>fitsSlot(g.id,j)))
 assert(!w.slots.some(g=>g.id==='pistol'))
 const partner=w.slots[0],vorrat=partner.reserve
 assert.deepEqual(config(partner),vorlage.uzi.config)
 assert(!partner.leftLoaded&&!partner.left)
 speichern()
 step(s,{slot:0},dt)
 for(let k=0;k<380;k++)step(s,{},dt)
 assert.equal(current(w),partner)
 assert.deepEqual([partner.left,partner.reserve],[32,vorrat-32])
 assert.equal(rounds(w,makeGun('pistol')),0)
 assert.equal(rounds(w,makeGun('dual')),0)
 const fund=makeGun('uzi')
 assert.equal(rounds(w,fund),maxReserve('uzi')-partner.reserve+fund.stock.hard+fund.stock.soft+fund.stock.fire+fund.stock.explosive)
 for(const i of [1,1,2,0,0]){
  step(s,{slot:i},dt)
  assert.equal(w.slot,i)
  assert.equal(w.slots[0].left,32)
  assert.equal(w.slots[0].reserve,vorrat-32)
 }
 speichern()
 // Der Vorrat einer leeren Werferkiste bleibt auch nach einem
 // Abschnittswechsel leer. In der Kampagne übernimmt das die Munitionskiste.
 const [seitlich,lang,werfer]=w.slots
 for(const g of w.slots)g.reserve=0
 if(op)nachschub(s)
 else supplies(w)
 assert(seitlich.reserve>0&&lang.reserve>0)
 assert.equal(werfer.reserve,0)
 const erhalten=lang.reserve
 lang.reserve=0
 if(op){s.rules=['spar'];nachschubProbe(s)}
 lang.reserve=erhalten
 speichern()
 // Ein regulär platzierter Fund. Die vollständigen Wege und die
 // F-Interaktion an den acht Ausgaben führt fundorte.mjs aus.
 const key=op?'bonus5':'revolver',obj=s.items[key]
 const vorher=structuredClone(w.slots)
 assert(label(w,obj).includes('tauschen'))
 take(s,key,null,s.p,still)
 assert.equal(current(w),obj)
 const abgelegt=s.items[key]
 assert(abgelegt)
 assert.deepEqual(abgelegt,vorher[w.slot])
 assert(lesen(),op+' nach dem Ablegen')
 take(s,key,null,s.p,still)
 assert.deepEqual(s.w.slots,vorher)
 assert.equal(s.items[key],obj)
 speichern()
 assert.deepEqual(profiles(),vorlage)
}
function nachschubProbe(s){
 nachschub(s)
 assert.equal(s.w.slots[1].reserve,0)
 assert.equal(s.w.slots[2].reserve,0)
 delete s.rules
}
assert.equal(speicher.get('nassfutter.fehldruck.v2'),archiv)

// Zwei alte Hauptplätze mit jeweils einer Kurzwaffe. Für einen Lauf ohne
// Referenzbaum wird der alte Schlüsselsatz explizit rekonstruiert.
const historisch=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):null
const alt=historisch?await import(new URL('mission.js',historisch)):{newGame}
const altWaffen=historisch?await import(new URL('weapons.js',historisch)):{makeGun}
const altSpeicher=historisch?await import(new URL('save.js',historisch)):null
function frueher(slot){
 const s=alt.newGame(false,'port')
 s.startGuns=['compact','revolver']
 s.w.slots=[s.w.slots[0],...s.startGuns.map(altWaffen.makeGun)]
 s.w.slot=slot
 s.w.slots[slot].mag=2;s.w.slots[slot].reserve=7
 if(!historisch){
  delete s.waffenstand;delete s.w.underStock;s.w.dual=false
  for(const id of Object.keys(ausgaben.port))delete s.items[id]
  for(const g of [...s.w.slots,...Object.values(s.items)])
   for(const k of ['magazine','support','extra','grip','akimbo','optic','laser','fireMode','zoom','leftLoaded','leftFireAt','leftSpent','nextAt'])delete g[k]
 }else assert(altSpeicher.restore(JSON.stringify(s),s.op),'Referenzstand ist nicht ladbar')
 return s
}
for(const slot of [1,2]){
 const vorher=frueher(slot),id=vorher.w.slots[slot].id
 const laden=s=>restore(JSON.stringify(s),s.op)
 const s=laden(vorher)
 assert(s&&s.altbestand&&s.waffenstand===9)
 assert.equal(s.armory,vorher.armory)
 assert.equal(s.w.slot,slot)
 assert.deepEqual(s.w.slots.map(g=>g.id),['pistol','compact','revolver'])
 assert.equal(current(s.w).altPlatz,slot)
 assert.deepEqual([current(s.w).mag,current(s.w).reserve],[2,7])
 assert.deepEqual(Object.keys(s.items).sort(),['akm','bonus5','m82','quad','sechser'])
 assert.deepEqual(laden(s).w.slots,s.w.slots)
 const altNummer=slot===1?2:1
 assert(select(s.w,altNummer,.1))
 assert(select(s.w,slot,.1))
 s.t=.5
 take(s,'akm',null,s.p,still)
 assert.equal(s.w.slot,slot)
 assert.equal(current(s.w).id,'akm')
 assert.equal(s.items.akm.id,id)
 assert.equal(s.items.akm.altPlatz,undefined)
 assert(laden(s))
 take(s,'akm',null,s.p,still)
 assert.equal(s.w.slot,0,'Freiwillig abgelegte Kurzwaffe gehört jetzt an die Seite')
 assert.equal(current(s.w).id,id)
 assert.equal(current(s.w).mag,2)
 assert.equal(current(s.w).reserve,7)
 assert.equal(current(s.w).altPlatz,undefined)
 assert.equal(s.items.akm.id,'pistol')
 assert(laden(s))
 const manipuliert=structuredClone(s)
 manipuliert.w.slots[0].altPlatz=slot
 assert(!laden(manipuliert))
}
console.log('12 Karten mit SG 550, Granatwerfer und Mini-Uzi-Paar, Nachschub und Tausch samt Wiederaufnahme. Alte Hauptplätze aus '+(historisch?'dem Referenzbaum':'dem früheren Schema')+' geprüft.')

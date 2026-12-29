// Ein Kontrollpunkt aus der direkt vorangehenden Ausgabe kann bereits
// getauschte Fächer enthalten. Neue Plätze dürfen nur einmal erscheinen.
import assert from 'node:assert/strict'
import {neu12} from './arsenal112-liste.mjs'
import {newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {lesen} from '../swiss-lauf.js'
import {werkhofStart} from '../werkhof.js'
import {angebot,buchen} from '../werkhof-handel.js'
import {loadTypes} from '../weapons.js'
import {treffer} from '../werkstatt-suche.js'

const funde=[]
for(const n of folge){
 const op=kennung(n),alt=newGame(false,op),m=karte(op)
 alt.difficulty='normal'
 const neue=m.auslagen.filter(f=>f.ausgabe===5)
 assert.equal(neue.length,n===3?0:1,op)
 alt.sw.auslagen=4
 if(neue.length)assert.equal(lesen(JSON.stringify(alt)),null,op+' neues Fach in Ausgabe 4')
 for(const f of m.auslagen.filter(f=>f.ausgabe>4))delete alt.items[f.id]
 const [a,b]=m.auslagen.filter(f=>f.ausgabe===4).map(f=>f.id)
 alt.items[a].mag=0
 ;[alt.items[a],alt.items[b]]=[alt.items[b],alt.items[a]]
 const jetzt=lesen(JSON.stringify(alt))
 assert.equal(jetzt?.sw.auslagen,10,op)
 for(const [k,g] of Object.entries(alt.items))assert.deepEqual(jetzt.items[k],g,op+' '+k)
 for(const f of neue){
  const id=jetzt.items[f.id].id
  assert.equal(id,f.waffe)
  funde.push(id)
  ;[jetzt.items[f.id],jetzt.items[b]]=[jetzt.items[b],jetzt.items[f.id]]
 }
 assert.deepEqual(lesen(JSON.stringify(jetzt))?.items,jetzt.items,op+' zweites Laden')
}
assert.deepEqual(funde.sort(),[...neu12].sort())
assert.equal(neu12.flatMap(id=>loadTypes(id)).length,59)
for(const id of neu12)assert(treffer('Laser','112').includes(id),id)

// Die zweite Kammer darf weder den Preis noch die Reserve der Trommel übernehmen.
const s=werkhofStart(newGame(),31),h=s.hof
h.shop='schrank';h.geld=10000
const {slot}=angebot(s,'lemat')
assert(buchen(s,'lemat'))
h.zeit++
const g=s.w.slots[slot],geld=h.geld
g.alt=true;g.schrotReserve=0;g.reserve=3
const kauf=angebot(s,'lemat')
assert(kauf.schrot&&kauf.preis>0&&kauf.reserve===0)
assert(buchen(s,'lemat'))
assert.equal(h.geld,geld-kauf.preis)
assert.equal(s.w.slots[slot].schrotReserve,8)
assert.equal(s.w.slots[slot].reserve,3)
h.zeit++
assert(!buchen(s,'lemat'))
s.w.slots[slot].alt=false
assert(buchen(s,'lemat'))
assert.equal(s.w.slots[slot].schrotReserve,8)
assert(s.w.slots[slot].reserve>3)
console.log('13 Übernahmen aus Ausgabe 4, 12 Fundorte, Laserfilter, 59 Ladungen und beide LeMat-Reserven geprüft.')

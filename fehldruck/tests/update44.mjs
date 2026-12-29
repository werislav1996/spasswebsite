import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {GUNS} from '../weapons.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung,kapitel} from '../swiss-reihenfolge.js'
import {marke,markieren,loesen,bestand,fundplaetze} from '../swiss-planmarke.js'
import {weg} from '../swiss-wege.js'
import {aufgabe} from '../swiss-auftrag.js'
import {pruefeKatalog} from './werkstatt-auswahl.mjs'

let orte=0,reserven=0,nebenwege=0
const fundwaffen=new Set()
for(const n of folge){
 const op=kennung(n),m=karte(op),s=newGame(false,op)
 const initial=JSON.stringify(s)
 assert(aufgabe(s)[0])
 for(const [i,f] of m.auslagen.entries()){
  assert.equal(f.nr,String(i+1).padStart(2,'0'))
  assert(fundplaetze(f.waffe).some(o=>o.n===n&&o.raum===f.raum&&o.index===i))
  assert(GUNS[f.waffe]&&m.nodes[f.raum])
  fundwaffen.add(f.waffe)
  assert.equal(bestand(f),f.waffe)
  assert.equal(bestand(f,s),f.waffe)
  markieren(f)
  assert.equal(marke(op,s).id,f.id)
  const ziel=m.nodes[f.raum],pfad=weg(s,s.p,ziel,true)
  if(pfad.length)assert(Math.hypot(pfad.at(-1).x-ziel.x,pfad.at(-1).z-ziel.z)<.06)
  const g=s.items[f.id]
  const ersatz=f.waffe==='pistol'?'compact':'pistol'
  s.items[f.id]={id:ersatz}
  assert.equal(bestand(f,s),ersatz)
  assert.equal(marke(op,s),null)
  markieren(f,s)
  assert.equal(marke(op,s).inhalt,ersatz)
  s.items[f.id]=null
  assert.equal(bestand(f,s),null)
  assert.equal(marke(op,s),null)
  loesen(op)
  s.items[f.id]=g
  assert.equal(marke(op),null)
  orte++
  if(f.ausgabe===11)nebenwege++
  if(f.traeger==='reserve')reserven++
 }
 assert.equal(JSON.stringify(s)===initial,true,op+' verändert den Spielstand')
 console.log(kapitel(m),m.auslagen.length)
}
pruefeKatalog([...fundwaffen])
assert.equal(orte-nebenwege,154)
assert.equal(nebenwege,11)
assert.equal(reserven,16)
console.log(orte,'Ablagen, davon',reserven,'Reserven')

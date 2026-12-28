// Stand von Arsenal 3.0, Auslagenversion 1, aktueller Stand und defekte
// Teilbestände. Keine Zufallspositionen oder externen Speicherdateien nötig.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {folge,kennung,rangVon} from '../swiss-reihenfolge.js'
import {karte} from '../swiss-karte.js'
import {stand} from '../space.js'
import {neu16} from './arsenal63-liste.mjs'
import {fundstelle} from '../swiss-reserven.js'
import {patronen} from '../beute.js'
import {validAmmo} from '../munition.js'
const liste=new Set(),laden=s=>lesen(JSON.stringify(s))
const modelle=['c96','mp9','sks','fmg9','sw500','ksg','g28 svd','sg550sn','s18 stgw57','k31','m14ebr pkm','xm25','g11']
for(const n of folge){
 const id=kennung(n),m=karte(id),s=newGame(false,id)
 s.difficulty='normal'
 const neu=m.auslagen.filter(f=>f.traeger==='reserve')
 assert.equal(neu.map(f=>f.waffe).sort().join(' '),modelle[rangVon(n)-1])
 assert.equal(s.sw.auslagen,4)
 assert.deepEqual(laden(s)?.items,s.items)
 const urstand=structuredClone(s)
 delete urstand.sw.auslagen
 for(const f of m.auslagen)delete urstand.items[f.id]
 assert.deepEqual(laden(urstand)?.items,s.items,id+' vor Einführung der Auslagen')
 const alt=structuredClone(s)
 alt.sw.auslagen=1
 for(const f of m.auslagen)if(f.traeger==='reserve'||f.traeger==='arsenal')delete alt.items[f.id]
 const k=m.auslagen[0].id
 // Einen gültigen Rücktausch aus zwei bereits vorhandenen Plätzen bilden.
 const j=m.auslagen[1].id
 ;[alt.items[k],alt.items[j]]=[alt.items[j],alt.items[k]]
 const q=laden(alt)
 assert(q,id+' Übernahme')
 assert.deepEqual(laden(q).items,q.items)
 assert.deepEqual(q.w.slots,s.w.slots)
 for(const [key,g] of Object.entries(alt.items))assert.deepEqual(q.items[key],g)
 for(const f of neu){
  assert(!liste.has(f.waffe))
  liste.add(f.waffe)
  assert(fundstelle[f.waffe].endsWith(' · '+f.raum))
  assert(fundstelle[f.waffe].includes('Kapitel '+String(rangVon(n)).padStart(2,'0')))
  const g=q.items[f.id]
  assert.deepEqual(g,s.items[f.id])
  assert(validAmmo(g)&&g.reserve===0&&patronen(g)>0)
  const falsch=structuredClone(alt)
  falsch.items[f.id]=g
  assert.equal(laden(falsch),null,id+' Teilbestand')
  const davor=structuredClone(alt)
  if(!davor.sw.seat){
   Object.assign(davor.p,{x:f.x,y:f.boden,z:f.z})
   const b=laden(davor)
   assert(b&&stand(b,b.p.x,b.p.y,b.p.z,.33),f.id+' alter Stand im Spind')
   assert.equal(b.p.y,f.boden)
  }
 }
 const ohne=structuredClone(alt)
 delete ohne.items[k]
 assert.equal(laden(ohne),null,id+' unvollständige alte Auslagen')
 const kaputt=structuredClone(s)
 kaputt.sw.auslagen=5
 assert.equal(laden(kaputt),null)
}
assert.deepEqual(liste,new Set(neu16))
console.log('13 Karten, 16 neue Waffen, Altstände mit Tausch, Bestandsschutz, Kennungen und Stellflächen geprüft.')

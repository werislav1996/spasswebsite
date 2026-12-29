// node tests/arsenal142-werkstatt.mjs
import assert from 'node:assert/strict'
import {neu142,sorten142} from '../arsenal142.js'
import {kits142,zubehoer142} from '../werkstatt-142.js'
import {pruefeWaffe} from '../waffen-bestand.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {vergleichsdaten} from '../werkstatt-daten.js'
import {config,groups} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {instant} from '../flugbahn.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {lesen} from '../swiss-lauf.js'
import {newGame} from '../mission.js'
import {stand} from '../space.js'

assert.deepEqual(neu142,['steinwaechter','gletscher','metalstorm','alpenblick'])
assert.deepEqual(modelle.slice(138),neu142)
assert.deepEqual(treffer('','142'),neu142)
for(const wort of ['Arsenal 142','Feldausrüstung','Kit II Feldausrüstung','Sonderprobe Feldausrüstung'])assert.deepEqual(treffer(wort),neu142)
assert.deepEqual(neu142.filter(id=>instant.has(id)),['steinwaechter','metalstorm'])
const funde=[]
for(const n of folge){
 const op=kennung(n),m=karte(op),s=newGame(false,op),alt=structuredClone(s)
 alt.difficulty='normal'
 alt.sw.auslagen=9
 // Ausgabe 11 hat Alpenblick und Gletscher in frühere Schränke versetzt.
 for(const f of m.auslagen.filter(f=>f.ausgabe>=10))delete alt.items[f.id]
 for(const f of m.auslagen.filter(f=>f.ausgabe<=10&&neu142.includes(f.waffe))){
  assert(!funde.includes(f.waffe))
  funde.push(f.waffe)
  assert(stand(s,f.x+Math.sin(f.winkel)*1.36,f.boden,f.z+Math.cos(f.winkel)*1.36,.34),f.id)
 }
 const [a,b]=m.auslagen.map(f=>f.id)
 ;[alt.items[a],alt.items[b]]=[alt.items[b],alt.items[a]]
 const geladen=lesen(JSON.stringify(alt))
 assert.equal(geladen?.sw.auslagen,11,op)
 assert.deepEqual(geladen.items,{...s.items,[a]:s.items[b],[b]:s.items[a]},op)
}
assert.deepEqual(funde.sort(),[...neu142].sort())
let profile=0,filme=0
for(const id of neu142){
 for(const art of ['serie',false,true,'frei','kitmodern','kittaktik']){
  const p=entwurf(id,null,art)
  for(const load of sorten142[id]){
   const s=schiessstand(id,{[id]:{...p,load}}),g=current(s.w)
   assert.equal(g.selected,load)
   assert.deepEqual(config(g),p.config)
   assert(pruefeWaffe(g,s,s.w.slot),id+' '+art+' '+load)
   for(const falsch of [{stand142:false},{salven142:4},{glas142:2}])assert(!pruefeWaffe({...g,...falsch},s,s.w.slot))
   profile++
  }
  if(!kits142[id][art])continue
  const g=current(schiessstand(id,{[id]:p}).w),{werte}=vergleichsdaten(id,{mods:{[id]:p}})
  if(art==='kittaktik'){
   assert.equal(g.detail,'plus')
   for(const [i,teil] of ['zubehoer','beschlag'].entries()){
    const [key,label,hint]=zubehoer142[id][i]
    assert.equal(g[teil],key)
    const option=groups(g).find(r=>r.key===teil).options.find(o=>o.value===key)
    assert.equal(option.label,label)
    assert.equal(option.hint,hint)
   }
   if(id==='steinwaechter')assert.deepEqual([werte.Sensor,werte.Stativ],['45 m','145 TP'])
   if(id==='gletscher')assert.deepEqual([werte.Reichweite,werte.Strahlbreite],['23 m','1,6 m'])
   if(id==='metalstorm')assert.deepEqual([werte.Takt,werte.Salvenpause],['36 ms','230 ms'])
   if(id==='alpenblick')assert.deepEqual([werte.Erfassung,werte.Einsätze],['650 ms','3'])
  }
  const [probe]=sonderproben(g)
  assert(probe)
  const film=vorfuehrung(g,p,probe.art,probe.wechsel),events=[]
  const ende=structuredClone(film.zeige(film.dauer,e=>events.push(e)))
  if(probe.art==='shot')assert.equal(events.filter(e=>e.type==='shot').length,id==='metalstorm'?3:1,id)
  else assert.equal(current(ende.w).mag,art==='kittaktik'?75:50)
  film.zeige(0)
  assert.deepEqual(film.zeige(film.dauer),ende)
  filme++
 }
}
console.log({profile,filme,funde})

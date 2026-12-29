// node tests/werkstatt60.mjs
import assert from 'node:assert/strict'
import {modelle,treffer} from '../werkstatt-suche.js'
import {gehaeuse} from '../werkstatt-teile.js'
import {rahmen56} from '../werkstatt-56.js'
import {rahmen61} from '../werkstatt-61.js'
import {proben60} from '../werkstatt-60.js'
import {sonderproben,vorlagenproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {config,waehleTeil,validConfig,capacity} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
const titel=new Set(),fehler=[],formen={}
let filme=0,schalen=0
assert.deepEqual(treffer('Sonderprobe 6.0').sort(),Object.keys(proben60).sort())
for(const [id,[key]] of Object.entries({...rahmen56,...rahmen61}))assert(proben60[id][key].haende60)
for(const id of modelle){
 const basis={id,...config({id})}
 const namen=new Set()
 for(const stufe of [false,true,'frei','kitmodern','kittaktik']){
  const clips=vorlagenproben(id,stufe)
  assert(clips.length,id+' '+stufe)
  for(const clip of clips)namen.add(clip.name)
 }
 assert.equal(sonderproben(basis).length,0,id)
 for(const key of Object.keys(gehaeuse[id])){
  // Kit II hat seine eigenen Schalter. Ein demontierter Beschlag darf
  // keine Gehäuseprobe aktivieren.
  if(key==='kittaktik'||key==='none')continue
  const label=id+' '+key
  const c=waehleTeil(basis,'gehaeuse',key)
  assert(validConfig(basis,null,c),label)
  const clips=sonderproben({id,...c})
  if(!clips.length)fehler.push(label+' fehlt')
  schalen++
  const o=proben60[id]?.[key]
  if(!o)continue
  assert.deepEqual(clips,[o],label)
  if(namen.has(o.name)||titel.has(o.name))fehler.push(label+' Titel doppelt')
  titel.add(o.name)
  if(!treffer('Sonderprobe '+o.name).includes(id))fehler.push(label+' Suche '+o.name)
  assert([o.hoehe,o.pitch,o.yaw,...o.ort,...(o.fahrt60??[])].every(Number.isFinite),label)
  const p={config:c,variant:''}
  const g=current(schiessstand(id,{[id]:p}).w),vorher=structuredClone(g)
  const f=vorfuehrung(g,p,o.art,o.wechsel),a=f.ablauf()
  const ende=current(f.zeige(f.dauer).w)
  if(!a.marken.length)fehler.push(label+' keine Marke')
  if(o.art==='shot'){
   if(!a.marken.some(m=>m.art==='shot'))fehler.push(label+' keine Abgabe')
   if(o.wechsel==='gurtstoss')assert.equal(ende.count,g.count+3,label)
  }
  if(o.art==='reload'&&ende.mag!==capacity(g))fehler.push(label+' nicht voll')
  if(o.art==='inspect')assert(o.fahrt60,label)
  assert.equal(ende.gehaeuse,key,label+' Gehäusewechsel')
  assert.deepEqual(f.zeige(0).w,a.anfang.w,label+' Spulen')
  assert.deepEqual(g,vorher,label+' Spielzustand')
  formen[o.art]=(formen[o.art]??0)+1
  filme++
 }
}
assert.deepEqual(fehler,[])
assert.equal(titel.size,325)
assert.equal(filme,325)
assert.equal(Object.keys(proben60).length,101)
console.log({filme,schalen,formen})

// node tests/werkstatt55.mjs
import assert from 'node:assert/strict'
import {modelle,treffer} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {sonderproben,vorlagenproben} from '../werkstatt-sonderprobe.js'
import {proben55} from '../werkstatt-55.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {klappbar} from '../werkstatt-teile.js'
import {schiessstand} from '../progress.js'
import {current,capacity} from '../weapons.js'
import {roundsOf,loadTypes} from '../munition.js'

const stufen=['serie',false,true,'frei','kitmodern','kittaktik']
const anzahl=stufen.map(()=>0)
const film=(id,art)=>{
 const p=entwurf(id,null,art)
 return {g:current(schiessstand(id,{[id]:p}).w),p}
}
let nachladen=0,neu=0
const fehler=[]
for(const id of modelle){
 const namen=new Set(),einstellungen=new Set()
 for(const [i,art] of stufen.entries()){
  const {g,p}=film(id,art),original=structuredClone(g)
  const label=id+' '+art
  const clips=sonderproben(g),v=vorlagenproben(id,art)
  assert.equal(!!clips.length,i>0,label)
  assert.equal(clips[0]?.name,v[0]?.name,label)
  if(id!=='bar'){
   const f=vorfuehrung(g,p,'reload','leer')
   const ende=current(f.zeige(f.dauer).w)
   assert.equal(ende.mag,capacity(g),label)
   if(g.akimbo)assert.equal(ende.left,capacity(g),label)
   nachladen++
  }
  if(!clips.length)continue
  const o=clips[0]
  anzahl[i]++
  namen.add(o.name)
  const {name,...einstellung}=o
  einstellungen.add(JSON.stringify(einstellung))
  if(proben55[id]?.includes(o)){
   neu++
   if(!treffer('Sonderprobe '+name).includes(id))fehler.push(label+' Suche '+name)
   if(o.art==='schaft')assert(klappbar(g.schaft),label)
   const f=vorfuehrung(g,p,o.art,o.wechsel),a=f.ablauf()
   if(!a.marken.length)fehler.push(label+' ohne Marke '+name)
   if(o.art==='shot'&&!a.marken.some(m=>m.art==='shot'))fehler.push(label+' ohne Schuss '+name)
   if(o.art==='aim'){
    const zeiten=['anlegen','absetzen']
    if(id==='shield'||id==='corner'){zeiten.unshift('mode');zeiten.push('mode')}
    assert.deepEqual(a.marken.map(m=>m.art),zeiten)
    assert.equal(f.zeige(.84).w.aim,1,label)
   }
   if(o.art==='reload')assert.equal(current(f.zeige(f.dauer).w).mag,capacity(g),label)
  }
  assert.deepEqual(g,original,label+' Spielreserve')
 }
 if(namen.size!==5||einstellungen.size!==5)fehler.push(id+' doppelte Probe')
}
assert.deepEqual(fehler,[])
assert.deepEqual(anzahl,[0,142,142,142,142,142])
assert.equal(neu,394)

// Angefangene Viererkassette. Der vordere Platz entspricht dem
// nächsten aktiven Rohr, auch im Ersatzmagazin und nach dem Spulen.
const {g,p}=film('metalstorm','kittaktik')
const rohre=['normal',...loadTypes('metalstorm').filter(k=>k!=='normal')].slice(0,4)
assert.equal(rohre.length,4)
g.bau53={rohre}
for(g.count=0;g.count<4;g.count++){
 const plan=Array.from({length:capacity(g)},(_,j)=>rohre[(g.count+j)%4])
 const vorher=structuredClone(g)
 for(const art of ['leer','taktisch','schnell']){
  const f=vorfuehrung(g,p,'reload',art)
  assert.deepEqual(roundsOf(current(f.zeige(f.dauer).w)),plan,art)
  assert.deepEqual(roundsOf(current(f.zeige(0).w)),art==='leer'?[]:plan.slice(0,plan.length/2))
  assert.deepEqual(roundsOf(current(f.zeige(f.dauer).w)),plan,art+' Rücklauf')
  assert.deepEqual(g,vorher,art+' Spielreserve')
 }
}
for(const id of ['mg42','m2']){
 const {g,p}=film(id,'kittaktik')
 g.bau53={gurt:true}
 const f=vorfuehrung(g,p,'shot',id==='m2'?'lafette':'gurtstoss')
 assert.equal(current(f.zeige(f.dauer).w).count,g.count+3,id+' Gurtstoss')
}
console.log({anzahl,neu,nachladen,kassetten:12,gurte:2})

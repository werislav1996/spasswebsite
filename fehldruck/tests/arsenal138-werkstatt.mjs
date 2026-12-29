// Werkstatt, Vergleich und die wirklichen Abzugszeiten beider Prototypen.
import assert from 'node:assert/strict'
import {neu138,sorten138,raupe138,ladeDauer138,kuehlDauer138} from '../arsenal138.js'
import {kits138,zubehoer138} from '../werkstatt-138.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {loadName,loadTypes} from '../munition.js'
import {current} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {vergleichsdaten} from '../werkstatt-daten.js'
import {treffer,modelle,fundTreffer} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {pruefeWaffe} from '../waffen-bestand.js'

assert.deepEqual(neu138,['murmeltier','gotthard'])
assert.deepEqual(modelle.slice(136,138),neu138)
assert.deepEqual(treffer('','138'),neu138)
for(const q of ['Prototypen','Arsenal 138','Prototypen Kit II','Sonderprobe Prototypen']){
 assert.deepEqual(treffer(q),neu138,q)
 for(const id of neu138)assert(fundTreffer(id,q))
}
assert.deepEqual(treffer('Railgun'),['gotthard'])
assert.deepEqual(treffer('Kampfdrohne'),['murmeltier'])
for(const [suche,erwartet] of Object.entries({
 Laufwechsel:['mg42','pkm','m2'],Seilbahn:['gaemse','luchs'],Kamerabolzen:['luchs'],Rückruf:['hornisse','murmeltier'],
 Näherungszünder:['sticky'],Munitionsrucksack:['gatling'],Bodenbrand:['flamer'],Gegenmassnahmen:['javelin']
}))assert.deepEqual(treffer(suche).sort(),erwartet.sort(),suche)
let optionen=0,filme=0,profile=0
for(const id of neu138){
 const formen=new Set()
 assert.deepEqual(loadTypes(id),sorten138[id])
 for(const q of Object.values(kits138[id]))assert.deepEqual(treffer(q.name,'138'),[id])
 for(const stufe of ['serie',false,true,'frei','kitmodern','kittaktik']){
  const p=entwurf(id,null,stufe),label=id+' '+stufe
  const g=current(schiessstand(id,{[id]:p}).w),vorher=structuredClone(g)
  assert.deepEqual(config(g),p.config,label)
  formen.add(g.gehaeuse)
  for(const load of loadTypes(id)){
   const mods={[id]:{...p,load}}
   assert.deepEqual(decodeProfiles({version:9,mods}),mods,label)
   const s=schiessstand(id,mods),q=current(s.w)
   assert.deepEqual(config(q),p.config,label+' '+load)
   assert(pruefeWaffe(q,s,s.w.slot),label+' '+load)
   assert.equal(q.selected,load)
   assert(!pruefeWaffe({...q,pause138:s.t+3},s,s.w.slot))
   assert(!pruefeWaffe({...q,abgestellt138:true},s,s.w.slot))
   assert(treffer(loadName(id,load),'138').includes(id))
   const {werte,teile}=vergleichsdaten(id,{mods})
   for(const key of ['gehaeuse','load','grip','optic','laser','zubehoer','beschlag'])assert(teile[key],label+' '+key)
   if(id==='murmeltier'){
    const d=raupe138(q,load)
    assert.equal(werte.Einsatzzeit,d.limit+' s')
    assert.equal(werte.Rumpf,d.panzer+' TP')
    assert.equal(werte.Modulvorrat,d.vorrat+' Schuss')
   }else{
    assert.equal(werte.Vollladung,ladeDauer138(q)*1000+' ms')
    assert.equal(werte.Abkühlpause,kuehlDauer138(q)*1000+' ms')
    assert.match(werte.Direktschaden,/^[0-9]+–[0-9]+$/)
   }
   profile++
  }
  for(const {key,options} of groups(g)){
   assert(options.some(o=>o.value===g[key]&&!o.disabled),label+' '+key)
   for(const o of options)if(!o.disabled){
    const c=waehleTeil(g,key,o.value)
    assert.equal(c[key],o.value)
    assert(validConfig(g,null,c),label+' '+o.value)
    assert(o.label&&!o.label.includes('undefined'))
    optionen++
   }
  }
  if(stufe==='kittaktik'){
   assert.equal(g.detail,'plus')
   for(const [i,key] of ['zubehoer','beschlag'].entries()){
    const [value,name,hint]=zubehoer138[id][i]
    assert.equal(g[key],value)
    const opt=groups(g).find(r=>r.key===key).options.find(o=>o.value===value)
    assert.equal(opt.label,name)
    assert.equal(opt.hint,hint)
    assert(treffer(name,'138').includes(id))
   }
  }
  const extra=sonderproben(g)
  assert.equal(extra.length,Number(stufe==='frei'||String(stufe).startsWith('kit')))
  for(const {art,wechsel} of ['shot','reload','aim','inspect','install'].map(art=>({art})).concat(extra)){
   const film=vorfuehrung(g,p,art,wechsel),events=[]
   const ende=structuredClone(film.zeige(film.dauer,e=>events.push(e))),q=current(ende.w)
   if(art==='shot'){
    const shots=events.filter(e=>e.type==='shot')
    assert.equal(shots.length,1,label)
    assert.equal(shots[0].id,id)
    if(id==='gotthard'){
     if(wechsel==='vollladung'){
      assert.equal(shots[0].energie138,1)
      assert(Math.abs(q.pause138-shots[0].time-kuehlDauer138(g))<1e-6)
     }else assert(shots[0].energie138>.55&&shots[0].energie138<.6)
    }
   }
   if(art==='reload')assert(q.mag>0,label)
   if(art==='install')assert.deepEqual(config(q),p.config)
   film.zeige(0)
   assert.deepEqual(film.zeige(film.dauer),ende,label+' Rücklauf '+art)
   filme++
  }
  assert.deepEqual(g,vorher)
 }
 assert.equal(formen.size,6,id)
}
console.log({profile,optionen,filme})

// node tests/arsenal136-werkstatt.mjs
import assert from 'node:assert/strict'
import {neu136,sorten136} from '../arsenal136.js'
import {neu128} from '../arsenal128.js'
import {neu120} from '../arsenal120.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {loadName,loadTypes} from '../munition.js'
import {current} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {vergleichsdaten} from '../werkstatt-daten.js'
import {treffer,modelle,fundTreffer} from '../werkstatt-suche.js'
import {entwurf,geaendert} from '../werkstatt-vorschlag.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {zubehoer136} from '../werkstatt-136.js'

const ids=['chronos','gaemse','javelin','intervention','tomahawk','billard','hornisse','m2']
assert.deepEqual(neu136,ids)
assert.deepEqual(modelle.slice(128,136),ids)
assert.deepEqual(treffer('Doppelspiel'),neu128)
assert.deepEqual(treffer('Spezial 8'),neu120)
for(const q of ['Arsenal 136','Einsatz 8','Kit I Einsatz 8','Einsatz 8 Kit II','Sonderprobe Einsatz 8']){
 assert.deepEqual(treffer(q),ids,q)
 for(const id of ids)assert(fundTreffer(id,q))
}
assert.deepEqual(treffer('','136'),ids)
assert.deepEqual(treffer('Akimbo','136'),['chronos'])
assert.deepEqual(treffer('Gämse'),['gaemse'])
assert.deepEqual(treffer('M200','136'),['intervention'])
assert.deepEqual(treffer('Aufklärung','136'),['hornisse'])
assert.deepEqual(treffer('Einsatz 8 Match'),['chronos','intervention','tomahawk'])
const stufen=['serie',false,true,'frei','kitmodern','kittaktik']
const laden=(id,p)=>decodeProfiles({version:9,mods:{[id]:p}})
let optionen=0,filme=0
for(const id of ids){
 assert.deepEqual(loadTypes(id),sorten136[id])
 for(const load of loadTypes(id)){
  assert(treffer(loadName(id,load),'136').includes(id),id+' '+load)
  assert.deepEqual(laden(id,{load}),{[id]:{load}})
 }
 const formen=new Set()
 for(const stufe of stufen){
  const p=entwurf(id,null,stufe),mods={[id]:p},label=id+' '+stufe
  assert.deepEqual(laden(id,p),mods,label)
  const g=current(schiessstand(id,mods).w),alt=structuredClone(g)
  assert.deepEqual(config(g),p.config,label)
  const rows=groups(g),{teile,werte}=vergleichsdaten(id,{mods})
  if(id==='gaemse'){
   assert.equal(werte.Seillänge,(g.beschlag==='haken'?42:34)+({eisgriff:-2,felszahn:2}[g.extra]??0)+' m')
   assert.equal(werte.Seilzug,g.zubehoer==='winde'?'15 m/s':'11 m/s')
   assert(!('Direktschaden' in werte))
  }
  if(id==='hornisse'){
   assert.equal(werte.Flugradius,(g.zubehoer==='antenne'?125:82)+({fachwerk:9,sprint:-7}[g.extra]??0)+' m')
   assert.equal(werte.Flugzeit,(g.beschlag==='akku'?27:18)+({fachwerk:-2,sprint:2}[g.extra]??0)+' s')
   assert(!('Direktschaden' in werte))
  }
  formen.add(g.gehaeuse)
  for(const k of ['gehaeuse','grip','optic','laser','zubehoer','beschlag']){
   assert(rows.some(r=>r.key===k)&&teile[k],label+' '+k)
  }
  if(stufe!=='serie')assert(geaendert(id,p.config).length,label)
  for(const {key,options} of rows){
   assert(options.some(o=>o.value===g[key]&&!o.disabled),label+' '+key)
   for(const o of options){
    if(o.disabled)continue
    const c=waehleTeil(g,key,o.value),teil=label+' '+key+' '+o.value
    assert.equal(c[key],o.value,teil)
    assert(validConfig(g,null,c),teil)
    assert(o.label&&!o.label.includes('undefined'),teil)
    optionen++
   }
  }
  if(stufe==='kittaktik'){
   assert.equal(g.detail,'plus')
   for(const [i,key] of ['zubehoer','beschlag'].entries()){
    const [value,name,hint]=zubehoer136[id][i]
    assert.equal(g[key],value)
    const o=rows.find(r=>r.key===key).options.find(q=>q.value===value)
    assert.equal(o.label,name)
    assert.equal(o.hint,hint)
    assert(treffer(name,'136').includes(id),name)
    assert.equal(laden(id,{config:{...p.config,[key]:'fremd'}}),null)
   }
  }
  const extra=sonderproben(g)
  assert.equal(extra.length,stufe==='serie'?0:stufe==='kittaktik'?2:1,label)
  for(const {art,wechsel} of ['shot','reload','aim','inspect','install'].map(art=>({art})).concat(extra)){
   const film=vorfuehrung(g,p,art,wechsel),ablauf=film.ablauf(),events=[]
   const ende=structuredClone(film.zeige(film.dauer,e=>events.push(e)))
   const shots=events.filter(e=>e.type==='shot'),nach=current(ende.w),marken=ablauf.marken.map(m=>m.art)
   if(art==='shot')assert(shots.length,label+' Schuss')
   if(art==='reload')assert(nach.mag>0,label+' Nachladen')
   if(art==='install')assert.deepEqual(config(nach),p.config,label+' Montage')
   switch(wechsel){
    case 'schnellfolge':assert.equal(shots.length,3);break
    case 'greifhaken':assert.equal(shots[0].id,'gaemse');break
    case 'startrohr':assert(marken.includes('shell'));break
    case 'verschluss':assert(marken.includes('boltLift')&&marken.includes('boltClose'));break
    case 'beilwurf':assert(ende.beil136&&!nach.beil136&&marken.includes('wurf'));break
    case 'direkt':assert(ende.w.direkt136);break
    case 'aufklaerung':assert(ende.w.spion136);break
    case 'lafette':assert(ende.w.m2Stand136&&marken.includes('aufstellen'));assert.equal(shots.length,3);break
   }
   film.zeige(0)
   assert.deepEqual(film.zeige(film.dauer),ende,label+' Rücklauf '+art)
   filme++
  }
  assert.deepEqual(g,alt,label+' Vorführung muss eine Kopie verwenden')
 }
 assert.equal(formen.size,stufen.length,id)
}
console.log('Einsatz 8 · 48 Varianten, '+optionen+' Einzelwahlen und '+filme+' rückspulbare Vorführungen geprüft')

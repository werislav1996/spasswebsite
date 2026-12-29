// node tests/arsenal128-werkstatt.mjs
import assert from 'node:assert/strict'
import {neu128,belegung128,sorten128} from '../arsenal128.js'
import {neu120} from '../arsenal120.js'
import {kammern128} from '../mechanik128.js'
import {config,validConfig,waehleTeil,groups} from '../ausruestung.js'
import {modelle,treffer,fundTreffer} from '../werkstatt-suche.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {entwurf,geaendert} from '../werkstatt-vorschlag.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {current} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {loadName,loadTypes} from '../munition.js'

const ids=['luchs','nitro','rsh12','judge','alien','axe','af2011','snake']
assert.deepEqual(neu128,ids)
assert.deepEqual(modelle.slice(120,128),ids)
assert.deepEqual(treffer('Spezial 8'),neu120)
for(const suche of ['Doppelspiel','Arsenal 128'])assert.deepEqual(treffer(suche),ids)
assert.deepEqual(treffer('','128'),ids)
assert.deepEqual(treffer('Akimbo','128'),['rsh12','judge','alien','axe','af2011'])
assert.deepEqual(treffer('Unterschall','128'),['alien','af2011','snake'])
assert.deepEqual(treffer('Match','128'),['rsh12','alien','af2011','snake'])
assert.deepEqual(treffer('Mischladung','128'),['judge','snake'])
assert.deepEqual(treffer('Sonderprobe Vierfachschuss'),['af2011'])
const profile=(id,p)=>decodeProfiles({version:9,mods:{[id]:p}})
let optionen=0,filme=0
for(const id of ids){
 assert(fundTreffer(id,'Doppelspiel'))
 assert.deepEqual(loadTypes(id),sorten128[id])
 for(const load of loadTypes(id)){
  assert(treffer(loadName(id,load),'128').includes(id),id+' '+load)
  assert.deepEqual(profile(id,{load}),{[id]:{load}})
 }
 for(const stufe of ['serie',false,true,'frei','kitmodern','kittaktik']){
  const p=entwurf(id,null,stufe),label=id+' '+stufe
  assert.deepEqual(profile(id,p),{[id]:p},label)
  const g=current(schiessstand(id,{[id]:p}).w),alt=structuredClone(g)
  assert.deepEqual(config(g),p.config,label)
  const gruppen=groups(g)
  for(const key of ['gehaeuse','grip','optic','laser','zubehoer','beschlag',...belegung128[id]??[]]){
   assert(gruppen.some(r=>r.key===key),label+' '+key)
  }
  if(stufe!=='serie')assert(geaendert(id,p.config).length)
  for(const {key,options} of gruppen)for(const o of options){
   if(o.disabled)continue
   const c=waehleTeil(g,key,o.value)
   const fall=label+' '+key+' '+o.value
   assert.equal(c[key],o.value,fall)
   assert(validConfig(g,null,c),fall)
   assert(o.label&&!o.label.includes('undefined'),fall)
   optionen++
  }
  const extra=sonderproben(g)
  assert.equal(extra.length,Number(stufe==='frei'||String(stufe).startsWith('kit')))
  if(stufe==='frei'){
   assert.deepEqual(treffer('Sonderprobe '+extra[0].name),[id])
   if(id==='snake')assert.equal(extra[0].ort[2],156)
  }
  for(const {art,wechsel} of ['shot','reload','aim','inspect','install'].map(art=>({art})).concat(extra)){
   const film=vorfuehrung(g,p,art,wechsel)
   const {marken}=film.ablauf(),events=[]
   const ende=structuredClone(film.zeige(film.dauer,e=>events.push(e)).w)
   const schuss=events.filter(e=>e.type==='shot'),nach=current(ende)
   if(art==='shot')assert(schuss.length,label+' '+art)
   if(art==='reload')assert(nach.mag>0,label+' '+art)
   if(wechsel==='zufuhr')assert(marken.some(m=>m.art==='lever'))
   if(wechsel==='kammer'){
    assert.equal(nach.mag,2)
    assert.equal(marken.filter(m=>m.art==='shell').length,1)
   }
   if(wechsel==='hahn')assert(marken.some(m=>m.art==='cock')&&!nach.alt)
   if(wechsel==='gemischt'){
    const soll=stufe==='kittaktik'?belegung128.judge.map(k=>g[k]):['normal','buck','bird','slug','dragon']
    assert.deepEqual(kammern128(nach),soll,label)
   }
   if(wechsel==='wirbel')assert.deepEqual(schuss.map(e=>e.hand),['R','L'])
   if(wechsel==='vierfach')assert.deepEqual(schuss.map(e=>e.hand+e.lauf).sort(),['L0','L1','R0','R1'])
   if(wechsel==='zwilling')assert.deepEqual(schuss.map(e=>e.load),[g.links,g.rechts])
   film.zeige(0)
   assert.deepEqual(film.zeige(film.dauer).w,ende,label+' Rücklauf '+art)
   filme++
  }
  assert.deepEqual(g,alt,label+' Vorführung muss eine Kopie verwenden')
 }
 for(const feld of belegung128[id]??[]){
  const c=config({id})
  delete c[feld]
  assert.equal(profile(id,{config:c}),null)
  c[feld]='unbekannt'
  assert.equal(profile(id,{config:c}),null)
 }
}
const rsh={id:'rsh12',...entwurf('rsh12',null,'kittaktik').config}
const paar=waehleTeil(rsh,'akimbo',true)
assert.equal(paar.schaft,'none')
assert.equal(paar.support,'none')
const rahmen=waehleTeil({id:'rsh12',...paar},'support','vertical')
assert.equal(rahmen.schaft,'factory')
assert.equal(rahmen.akimbo,false)
console.log('Doppelspiel · Katalog, 48 Varianten, '+optionen+' Optionen und '+filme+' rückspulbare Vorführungen geprüft')

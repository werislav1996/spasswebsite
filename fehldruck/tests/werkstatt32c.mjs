// node tests/werkstatt32c.mjs
// Die 27 Beschläge ergänzen bestehende Nummern. Eigene Entwürfe und
// ihre gespeicherten Teile müssen einen Film unverändert überstehen.
import assert from 'node:assert/strict'
import {ids32c,details32c,anker32c,proben32c} from '../werkstatt-32c.js'
import {klasseVon} from '../werkstatt-klassen.js'
import {kitDetails,kitIds,kitVersion} from '../werkstatt-kits.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {entwurf,vorlage} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {proben60} from '../werkstatt-60.js'
import {current,capacity} from '../weapons.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {setRounds} from '../munition.js'

const ids='pistol compact eagle g18 b93 c96 p08 vp9 m92 p210 revolver sw500 saa rhino mp mp5 uzi p90 vector mp7 bizon fmg9 mp9 ppsh thompson mac10 vz61'.split(' ')
assert.deepEqual(ids32c,ids)
assert.deepEqual(Object.keys(proben32c),ids)
assert.deepEqual(Object.keys(anker32c),ids)
assert.equal(new Set(kitIds).size,142)
assert.equal(Object.keys(kitDetails).length,142)
assert.equal(new Set(Object.values(proben32c).map(p=>p.name)).size,27)
assert.deepEqual(treffer('3.2c'),modelle.filter(id=>ids.includes(id)))
assert.equal(treffer('Sonderprobe').length,142)
assert.deepEqual(treffer('Sonderprobe Kniegelenk'),['p08'])
assert.deepEqual(treffer('Sonderprobe 3.2c'),treffer('3.2c'))
for(const [klasse,n] of Object.entries({pistolen:10,revolver:4,mp:13})){
 const auswahl=treffer('3.2c',klasse)
 assert.equal(auswahl.length,n)
 assert(auswahl.every(id=>klasseVon.get(id).key===klasse))
}

function probe(id,teile={}){
 const p=entwurf(id,null,'kittaktik')
 Object.assign(p.config,teile)
 assert(validConfig({id},null,p.config),id)
 const g=current(schiessstand(id,{[id]:p}).w)
 setRounds(g,Array(capacity(g)).fill('normal'))
 const kopie=structuredClone({p,g})
 const [clip]=sonderproben(g)
 const f=vorfuehrung(g,p,clip.art,clip.wechsel)
 const {anfang,marken}=f.ablauf()
 const start=current(anfang.w)
 assert(validConfig(start,null,config(start)),id+' · Vorführstück')
 assert(start.mag<=capacity(start))
 const ende=structuredClone(f.zeige(f.dauer))
 f.zeige(.12)
 assert.deepEqual(f.zeige(f.dauer),ende)
 assert.deepEqual({p,g},kopie)
 return {start,ende:current(ende.w),marken}
}

let schuesse=0,wahlen=0
for(const id of ids){
 assert(kitVersion(id).startsWith('2.9'))
 assert.equal(kitDetails[id],details32c[id])
 const p=proben32c[id]
 assert.equal(p.kamera,'detail')
 assert([.125,.5,1].includes(p.tempo))
 assert([p.pitch,p.yaw,p.hoehe,...p.ort,...anker32c[id]].every(Number.isFinite))
 const g={id,...entwurf(id,null,'kittaktik').config}
 assert.deepEqual(sonderproben(g),[p])
 assert.deepEqual(sonderproben({...g,detail:'standard'}),[])
 const [kit1]=sonderproben({id,...entwurf(id,null,'kitmodern').config})
 assert(kit1&&kit1.name!==p.name)
 // Auch der Wechsel einzelner Teile muss den Beschlag mitnehmen.
 // Beim Abbau des Trägers verschwindet die zugehörige Probe wieder.
 for(const {key,options} of groups(g))for(const {value,disabled} of options){
  if(disabled||value===g[key])continue
  const c=waehleTeil(g,key,value)
  if(!validConfig(g,null,c))continue
  const mods={[id]:{config:c,variant:''}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods,id+' · '+key)
  const bleibt=c.gehaeuse==='kittaktik'&&key!=='detail'
  assert.equal(c.detail,bleibt?'plus':'standard')
  const frei=c.gehaeuse===entwurf(id,null,'frei').config.gehaeuse
  const neueProbe=proben60[id]?.[c.gehaeuse]
  if(neueProbe)assert.deepEqual(sonderproben({id,...c}),[neueProbe],id+' '+c.gehaeuse)
  const umbau=!!neueProbe||c.gehaeuse==='kitmodern'||[false,true].some(art=>{
   const {teile}=vorlage(id,art)
   return c.gehaeuse===(teile.gehaeuse??'none')&&(c.gehaeuse!=='none'||Object.entries(teile).every(([k,v])=>c[k]===v))
  })
  assert.equal(sonderproben({id,...c}).length,Number(bleibt||frei||umbau),id+' '+key+' '+value)
  wahlen++
 }
 const {start,ende,marken}=probe(id)
 const n=marken.filter(m=>m.art==='shot').length
 assert.equal(n,p.art==='shot'?({g18:4,b93:3,vector:2}[id]??1):0,id)
 schuesse+=n
 if(p.art==='reload'){
  assert.equal(ende.mag,capacity(ende))
  if(ende.akimbo)assert.equal(ende.left,capacity(ende))
  if(p.wechsel==='taktisch')assert(marken.some(m=>m.art==='halten'&&m.rest>0))
 }
 if(id==='g18'){
  assert.equal(start.fireMode,'single')
  assert.equal(marken[0].art,'mode')
  assert.equal(ende.fireMode,'auto')
 }
 if(id==='c96'){
  assert.equal(start.schaft,'wood')
  assert.equal(start.optic,'iron')
  assert.equal(marken.filter(m=>m.art==='shell').length,10)
 }
 if(id==='ppsh')assert.equal(start.magazine,'drum')
}
assert.equal(schuesse,18)
assert.equal(probe('vector',{fireMode:'single'}).start.fireMode,'burst')
assert.equal(probe('mp7',{geklappt:true}).start.geklappt,false)
assert.equal(probe('fmg9',{magazine:'stick',muzzle:'suppressor'}).start.magazine,'standard')
assert.equal(probe('b93',{fireMode:'single',support:'none'}).start.support,'fold')
assert(wahlen>500)
console.log('27 Kit-II-Vorlagen,',wahlen,'Einzelwahlen, 18 Schüsse, 142 Modelle mit Sonderproben und vier eigene Entwürfe geprüft.')

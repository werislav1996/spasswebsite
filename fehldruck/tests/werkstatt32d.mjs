// node tests/werkstatt32d.mjs
// Alle Teile bleiben beim Spulen und beim Tausch des Vorführstücks am
// gespeicherten Exemplar. Auch die Munition im Unterlauf bleibt dabei.
import assert from 'node:assert/strict'
import {ids32d,details32d,anker32d,proben32d} from '../werkstatt-32d.js'
import {kitDetails,kitVersion} from '../werkstatt-kits.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {entwurf,vorlage} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {proben60} from '../werkstatt-60.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {vergleichsdaten,teileUnterschiede} from '../werkstatt-daten.js'
import {schiessstand} from '../progress.js'
import {capacity,current} from '../weapons.js'

const klassen={
 gewehre:'akm lever aug famas g36c stgw57 g11 fal an94 g3 sg553 sks',
 dmr:'svd m14ebr sg550sn',
 sniper:'rifle fern m82 vss s18 k31 wa2000 mosin m95'
}
const ids=Object.values(klassen).join(' ').split(' ')
assert.deepEqual(ids32d,ids)
for(const daten of [details32d,anker32d,proben32d])assert.deepEqual(Object.keys(daten),ids)
assert.equal(new Set(ids.map(id=>proben32d[id].name)).size,24)
assert.deepEqual(treffer('3.2d'),modelle.filter(id=>ids.includes(id)))
assert.deepEqual(treffer('Sonderprobe 3.2d'),treffer('3.2d'))
for(const [klasse,namen] of Object.entries(klassen)){
 assert.deepEqual(treffer('3.2d',klasse).sort(),namen.split(' ').sort())
 assert.deepEqual(treffer('Sonderprobe',klasse),treffer('',klasse))
}

let wahlen=0,filme=0
function filmen(id,p){
 const g=current(schiessstand(id,{[id]:p}).w)
 const vorher=structuredClone({p,g})
 const [clip]=sonderproben(g)
 assert.equal(clip,proben32d[id])
 const f=vorfuehrung(g,p,clip.art,clip.wechsel)
 const {anfang,marken}=f.ablauf(),start=current(anfang.w)
 assert(validConfig(start,null,config(start)),id+' Vorführung')
 assert.equal(start.detail,'plus')
 const ende=structuredClone(f.zeige(f.dauer))
 f.zeige(.11)
 assert.deepEqual(f.zeige(f.dauer),ende)
 assert.deepEqual({p,g},vorher,id+' Entwurf und Exemplar')
 const n=marken.filter(m=>m.art==='shot').length
 assert.equal(n,clip.art==='shot'?({an94:2,g11:3}[id]??1):0,id)
 if(clip.art==='reload')assert.equal(current(ende.w).mag,capacity(start),id)
 if(clip.wechsel==='stuetzen'||clip.wechsel==='klappschaft'){
  assert.equal(start.support,clip.wechsel==='stuetzen'?'bipod':'none')
  assert.equal(start.laser,'none')
  assert(!start.under)
  if(clip.wechsel==='klappschaft')assert.equal(start.schaft,'fold')
 }
 if(clip.wechsel==='schaftprobe'||clip.wechsel==='klappschaft'){
  assert(!['stumpf','none'].includes(start.schaft))
  assert(!start.geklappt)
 }
 if(id==='sks'){
  assert.equal(start.magazine,'standard')
  assert.equal(start.optic,'iron')
  assert.equal(marken.filter(m=>m.art==='shell').length,10)
 }
 if(id==='k31')assert(!marken.some(m=>m.art==='boltLift'))
 if(id==='g3')assert(marken.some(m=>m.art==='boltForward'))
 if(id==='aug')assert(marken.some(m=>m.art==='halten'&&m.rest>0))
 filme++
}
for(const id of ids){
 const clip=proben32d[id]
 assert.equal(clip.kamera,'detail')
 assert([1,.5,.125].includes(clip.tempo))
 assert([clip.pitch,clip.yaw,clip.hoehe,...clip.ort,...anker32d[id]].every(Number.isFinite))
 assert(kitVersion(id).startsWith('2.9'))
 assert.equal(kitDetails[id],details32d[id])
 assert(treffer('Sonderprobe '+clip.name).includes(id),id)
 const p=entwurf(id,null,'kittaktik')
 const g={id,...p.config}
 const normal={...p,config:{...p.config,detail:'standard'}}
 const a=vergleichsdaten(id,{mods:{[id]:normal}}),b=vergleichsdaten(id,{mods:{[id]:p}})
 assert.deepEqual(a.werte,b.werte,id+' unveränderte Spielwerte')
 const {label,options}=details32d[id]
 assert.deepEqual(teileUnterschiede(a,b),[[label,...options.map(o=>o.label)]],id)
 assert.deepEqual(sonderproben({...g,detail:'standard'}),[])
 filmen(id,p)
 let n=0
 for(const {key,options} of groups(g))for(const {value,disabled} of options){
  if(disabled||value===g[key])continue
  const c=waehleTeil(g,key,value)
  if(!validConfig(g,null,c))continue
  const mods={[id]:{...p,config:c}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods,id+' · '+key)
  const aktiv=c.gehaeuse==='kittaktik'&&key!=='detail'
  assert.equal(c.detail,aktiv?'plus':'standard')
  const frei=c.gehaeuse===entwurf(id,null,'frei').config.gehaeuse
  const neueProbe=proben60[id]?.[c.gehaeuse]
  if(neueProbe)assert.deepEqual(sonderproben({id,...c}),[neueProbe],id+' '+c.gehaeuse)
  const umbau=!!neueProbe||c.gehaeuse==='kitmodern'||[false,true].some(art=>{
   const {teile}=vorlage(id,art)
   return c.gehaeuse===(teile.gehaeuse??'none')&&(c.gehaeuse!=='none'||Object.entries(teile).every(([k,v])=>c[k]===v))
  })
  assert.equal(sonderproben({id,...c}).length,Number(aktiv||frei||umbau),id+' '+key+' '+value)
  if(aktiv&&['schaft','fireMode','magazine','support'].includes(key))filmen(id,mods[id])
  n++
 }
 assert(n>10,id)
 wahlen+=n
}
console.log({modelle:ids.length,wahlen,filme})

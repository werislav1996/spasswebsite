// node tests/werkstatt36.mjs
import assert from 'node:assert/strict'
import {modelle,treffer} from '../werkstatt-suche.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {ids32d,proben32d} from '../werkstatt-32d.js'
import {proben36} from '../werkstatt-36.js'
import {anker35} from '../werkstatt-35.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {current,capacity} from '../weapons.js'
import {config,validConfig,groups,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {setRounds} from '../munition.js'

assert.equal(modelle.length,136)
assert.deepEqual(treffer('Sonderprobe'),modelle)
assert.equal(ids32d.length,24)
assert(!ids32d.some(id=>proben36[id]))
assert.deepEqual(treffer('Sonderprobe 3.6'),modelle.filter(id=>proben36[id]||proben32d[id]))
assert.equal(Object.keys(proben36).length,33)
assert.equal(new Set(Object.values(proben36).map(c=>c.name)).size,33)
assert.deepEqual(Object.keys(proben36).sort(),Object.keys(anker35).sort())
for(const id of modelle){
 const g={id,...entwurf(id,null,'kittaktik').config}
 assert(sonderproben(g).length,id+' · Kit II')
 if(proben32d[id])assert.equal(sonderproben(g)[0],proben32d[id])
}
let frei=0,schuss=0,laden=0,pruefen=0,varianten=0
function spielen(id,teile={},leer=false){
 const p=entwurf(id,null,'kittaktik')
 Object.assign(p.config,teile)
 assert(validConfig({id},null,p.config),id+' · eigener Entwurf')
 const g=current(schiessstand(id,{[id]:p}).w)
 if(leer)setRounds(g,[])
 const original=structuredClone({g,p})
 const [c]=sonderproben(g)
 assert.equal(c,proben36[id])
 const f=vorfuehrung(g,p,c.art,c.wechsel)
 const {anfang,marken}=f.ablauf(),start=current(anfang.w)
 assert(validConfig(start,null,config(start)),id+' · Sonderprobe')
 assert(start.mag<=capacity(start))
 const ende=structuredClone(f.zeige(f.dauer))
 f.zeige(f.dauer*.38)
 assert.deepEqual(f.zeige(0),anfang)
 assert.deepEqual(f.zeige(f.dauer),ende)
 assert.deepEqual({g,p},original)
 const fertig=current(ende.w)
 if(c.art==='shot'){
  const n=c.wechsel==='gurtstoss'?3:1
  assert.equal(marken.filter(m=>m.art==='shot').length,n,id)
  if(id==='spas')assert(marken.some(m=>m.art==='pumpForward'))
  if(id==='garand')assert(marken.some(m=>m.art==='ping'))
  schuss+=n
 }else if(c.art==='reload'){
  assert.equal(fertig.mag,capacity(fertig),id)
  if(c.wechsel==='taktisch')assert(marken.some(m=>m.art==='halten'&&m.rest>0),id)
  laden++
 }else{
  assert.equal(c.art,'inspect')
  assert.equal(f.zeige(f.dauer/2).w.inspect.id,id)
  assert.equal(fertig.mag,start.mag)
  pruefen++
 }
 return start
}
for(const [id,c] of Object.entries(proben36)){
 assert.equal(c.kamera,'detail')
 assert([c.yaw,c.pitch,c.hoehe,...c.ort].every(Number.isFinite))
 assert.equal(c.ort,anker35[id])
 assert([1,.5,.125].includes(c.tempo))
 assert(treffer('Sonderprobe '+c.name).includes(id),id+' · '+c.name)
 assert.deepEqual(sonderproben({id,gehaeuse:'kittaktik',detail:'standard'}),[])
 const andere=sonderproben({id,gehaeuse:'frei32'})
 if(andere.length)frei++
 for(const clip of andere)assert(treffer('Sonderprobe '+clip.name).includes(id))
 spielen(id)
 // Für Filme, die eine bestimmte Ausstattung benötigen, auch alle
 // anderen einzeln veränderbaren Teile am Vorführstück beibehalten.
 if(!c.wechsel)continue
 const basis=entwurf(id,null,'kittaktik'),g={id,...basis.config}
 for(const {key,options} of groups(g))for(const {value,disabled} of options){
  if(disabled||g[key]===value)continue
  const teile=waehleTeil(g,key,value)
  if(!validConfig(g,null,teile)||teile.detail!=='plus')continue
  const profil={...basis,config:teile}
  const waffe=current(schiessstand(id,{[id]:profil}).w)
  const f=vorfuehrung(waffe,profil,c.art,c.wechsel)
  const probe=current(f.zeige(0).w)
  assert(validConfig(probe,null,config(probe)),id+' · '+key+' · '+value)
  assert.equal(probe.detail,'plus')
  varianten++
 }
}
assert.equal(frei,8)
// Der Spieler darf weiterhin eigene Zuführungen und Modi speichern.
assert.equal(spielen('mg34',{},true).mag,3)
assert.equal(spielen('aa12',{magazine:'standard'}).magazine,'twin')
assert.equal(spielen('rotation',{magazine:'box'}).magazine,'long')
assert.equal(spielen('spas',{fireMode:'single'}).fireMode,'pump')
console.log({kitII:modelle.length,neu:33,aus32d:ids32d.length,auchFrei:frei,schuss,laden,pruefen,varianten})

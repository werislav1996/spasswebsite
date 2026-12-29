import {ids32c} from '../werkstatt-32c.js'
import {ids32d} from '../werkstatt-32d.js'
// node tests/werkstatt32a.mjs
import {belag} from '../werkstatt-belag.js'
import {waffenklassen} from '../werkstatt-klassen.js'
import assert from 'node:assert/strict'
import {pruefeKatalog} from './werkstatt-auswahl.mjs'
import {neu142,neu138} from './arsenal142-liste.mjs'
import {neu136,neu128,neu120} from './arsenal136-liste.mjs'
import {neu12} from './arsenal112-liste.mjs'
import {acht} from './werkstatt29a-liste.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {entwurf,freieUmbauten} from '../werkstatt-vorschlag.js'
import {ids32a} from '../werkstatt-32a.js'
import {sonderproben} from '../werkstatt-sonderprobe.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {config,validConfig,groups,waehleTeil,fitsSlot} from '../ausruestung.js'
import {makeGun,applyDefault,current,commitConfig,updateWeapons} from '../weapons.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {patronen} from '../beute.js'

const kit='carbine sg550 scar g28 bow taser gatling rocket quad xm25 nail rivet flamer bar shield harpoon'.split(' ')
const ids=[...acht,...kit]
pruefeKatalog()
assert.equal(new Set(ids).size,24)
assert.deepEqual(treffer('Best of 12'),neu12)
assert.deepEqual(treffer('Arsenal 112'),neu12)
assert.deepEqual(treffer('Arsenal 100'),treffer('','neu'))
assert.deepEqual(Object.keys(freieUmbauten).sort(),[...modelle].sort())
assert.deepEqual([...ids32a].sort(),[...ids].sort())
assert.deepEqual(treffer('3.2a'),modelle.filter(id=>ids.includes(id)))
assert.deepEqual(waffenklassen.flatMap(k=>k.ids).sort(),[...modelle].sort())
for(const {key,label,ids} of waffenklassen){
 assert.deepEqual(treffer('',key).sort(),[...ids].sort())
 assert.deepEqual(treffer(label),treffer('',key))
}
for(const [id,key] of Object.entries({pistol:'pistolen',mp40:'mp',lmg:'lmg',g28:'dmr',fern:'sniper',mg34:'mg',double:'flinten'}))
 assert(treffer('',key).includes(id))
assert.deepEqual(treffer('Zeigermanometer'),['rivet'])
assert.deepEqual(treffer('Sattelleder'),['w1887','axe'])
let vorlagen=0,staende=0,proben=0,teile=0
const formen=['serie',false,true,'frei','kitmodern','kittaktik']
const ab101=[...neu12,...neu120,...neu128,...neu136,...neu138,...neu142]
for(const id of modelle){
 assert(belag(id),id+' · Griffbelag der Werkstatt')
 // Seit Werkstatt 5.5 haben alle fünf Umbauvorlagen eine Sonderprobe.
 // Bei einigen freien Entwürfen und Kit-II-Modellen kommt eine zweite hinzu.
 const freiDoppelt=['hs10','garand','mg34'].includes(id)
 const kitDoppelt=neu136.includes(id)||['sg550','scar','g28','xm25','shield'].includes(id)
 const soll=[0,1,1,freiDoppelt?2:1,1,kitDoppelt?2:1]
 const varianten=new Set()
 for(const [i,art] of formen.entries()){
  const p=entwurf(id,null,art),g=makeGun(id),mods={[id]:p}
  assert(validConfig(g,null,p.config),id+' '+art)
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  applyDefault({mods},g)
  assert.deepEqual(config(g),p.config,id+' '+art)
  const proben=sonderproben(g)
  assert.equal(proben.length,soll[i],id+' '+art)
  assert.equal(new Set(proben.map(p=>p.name)).size,soll[i],id+' '+art+' Titel')
  varianten.add(JSON.stringify(p))
  vorlagen++
 }
 assert.equal(varianten.size,6,id)
}
assert.equal(vorlagen,modelle.length*formen.length)
for(const id of [...ids,...ab101,...ids32c,...ids32d]){
 const frei=acht.includes(id),p=entwurf(id,null,frei?'frei':'kittaktik')
 const s=newGame(false,'tower'),w=s.w
 s.t=5;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id
 s.startGuns=[w.slot?id:'mp',id==='lever'?'pump':'lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),bestand=patronen(g)
 const lese=()=>{
  const r=restore(JSON.stringify(s),s.op)
  assert(r,id)
  assert.deepEqual(r.w.slots,w.slots)
  assert.deepEqual(r.w.install,w.install)
  assert.deepEqual(r.w.mods,w.mods)
  if(w.install?.before.detail==='standard'&&w.install.after.detail==='standard'){
   // Laufende Montage aus dem Stand vor dem zusätzlichen Feld.
   const raw=JSON.stringify(s,(k,v)=>k==='detail'?undefined:v)
   const alt=restore(raw,s.op)
   assert.deepEqual(alt?.w.install,w.install)
   assert.deepEqual(alt?.w.slots,w.slots)
   assert.deepEqual(alt?.w.mods,w.mods)
  }
  staende++
 }
 function wechsel(c){
  assert(commitConfig(w,c,s.t),id+' '+c.detail)
  const dt=1/60
  for(let i=0;w.install;i++){
   if(i===6||i===Math.floor(w.install.duration*.7/dt))lese()
   assert(i<240,id)
   s.t+=dt
   updateWeapons(s,{},dt)
  }
  if(w.reload&&(id==='judge'||id==='snake')){
   lese()
   for(let j=0;w.reload;j++){
    assert(j<600,id)
    s.t+=dt
    updateWeapons(s,{},dt)
   }
  }
  assert.deepEqual(config(g),c)
  assert.equal(patronen(g),bestand)
  lese()
 }
 wechsel(p.config)
 const q=makeGun(id)
 applyDefault({mods:{[id]:p}},q)
 const basis=structuredClone(q)
 for(const {art,wechsel:variante,name} of sonderproben(q)){
  const f=vorfuehrung(q,p,art,variante),a=f.ablauf(),start=current(a.anfang.w)
  assert(f.dauer>.5,id+' '+name)
  const ende=structuredClone(f.zeige(f.dauer))
  assert.deepEqual(f.zeige(0),a.anfang)
  assert.deepEqual(f.zeige(f.dauer),ende)
  assert.deepEqual(q,basis)
  if(art==='aim')assert.equal(f.zeige(.85).w.aim,1)
  if(art==='aim'&&id==='shield'){
   assert(current(f.zeige(.85).w).alt)
   assert(!current(ende.w).alt)
  }
  if(id==='garand'){
   assert.equal(start.mag,art==='shot'?1:4)
   assert.equal(a.marken.filter(m=>m.art==='ping').length,Number(art==='shot'))
  }
  if(id==='double')assert.equal(start.mag,1)
  if(id==='flamer')assert.equal(start.mag,3)
  proben++
 }
 const row=groups(g).find(r=>r.key==='detail')
 if(frei){
  assert(!row)
  if(id==='double'){
   const schaft=g=>groups(g).find(r=>r.key==='schaft').options.find(o=>o.value==='walnut')
   assert.equal(schaft(g).label,'Helle Schaftbacke')
   assert.equal(schaft(makeGun(id)).label,'Dunkles Holz')
  }
  assert(!validConfig(g,null,{...p.config,detail:'plus'}))
  wechsel(config({id}))
  continue
 }
 assert.equal(g.detail,'plus')
 assert.deepEqual(row.options.map(o=>o.value),id==='bar'?['standard','band','kappe','plus']:['standard','plus'])
 for(const fehler of [null,'x',false,0,{},...(id==='bar'?[]:['kappe'])]){
  const c={...p.config,detail:fehler}
  assert(!validConfig(g,null,c))
  assert.equal(decodeProfiles({version:9,mods:{[id]:{...p,config:c}}}),null)
 }
 for(const {value} of row.options){
  const c=waehleTeil(g,'detail',value)
  assert.deepEqual(c,{...p.config,detail:value})
  wechsel(c)
  teile++
 }
 wechsel(waehleTeil(g,'detail','standard'))
 // Ein früherer Spielstand mit bereits montiertem Kit II wird nie aufgewertet.
 const mods={[id]:{...p,config:config(g)}}
 w.mods=mods
 const alt=structuredClone(s)
 delete current(alt.w).detail
 delete alt.w.mods[id].config.detail
 assert.deepEqual(decodeProfiles({version:9,mods:alt.w.mods}),mods)
 const neu=restore(JSON.stringify(alt),s.op)
 assert.deepEqual(neu?.w.slots,w.slots)
 assert.deepEqual(neu?.w.mods,w.mods)
 current(alt.w).detail='defekt'
 assert.equal(restore(JSON.stringify(alt),s.op),null)
 wechsel(p.config)
 const ab=waehleTeil(g,'gehaeuse','kitmodern')
 assert.equal(ab.detail,'standard')
 assert(!validConfig(g,null,{...ab,detail:'plus'}))
 wechsel(ab)
 assert(!groups(g).some(r=>r.key==='detail'))
 wechsel(config({id}))
}
assert.equal(proben,133)
console.log({modelle:modelle.length,vorlagen,proben,teile,staende})

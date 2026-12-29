import {alle142} from './arsenal142-liste.mjs'
import {alt47} from './arsenal63-liste.mjs'
// node tests/arsenal47-bestand.mjs [Pfad zur unveränderten Ausgabe 7a29d0f1/fehldruck]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {klassen,haupt,seite,uebung} from '../trageplan.js'
import {makeGun,GUNS,VARIANTS,weaponSpec,applyDefault,planGun,commitConfig,updateWeapons,current,select} from '../weapons.js'
import {config,validConfig,groups,waehleTeil,canPair,fitsSlot,capacity,wirksamerSchaft,burstSize,teileBisSechs,teileAusWaffe} from '../ausruestung.js'
import {decodeProfiles,validWorkshop} from '../werkstatt-profil.js'
import {pruefeWaffe,exemplare} from '../waffen-bestand.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {erwartet,flug} from './arsenal47-bestand-vergleich.mjs'

const ids=Object.keys(GUNS).filter(id=>alt47.includes(id)),dt=1/120
assert.equal(ids.length,47)
assert.deepEqual([haupt.filter(id=>alt47.includes(id)).length,seite.filter(id=>alt47.includes(id)).length],[40,14])
assert.equal(new Set(alle142).size,142)
assert.deepEqual(Object.keys(GUNS).sort(),[...alle142,'dual'].sort())
assert.deepEqual([...uebung].sort(),[...alle142,'dual'].sort())
assert.deepEqual(klassen.flatMap(([,modelle])=>modelle).sort(),[...uebung].sort())
assert.deepEqual(ids.filter(canPair).sort(),['pistol','compact','revolver','eagle','mp','mp5','uzi','g18','b93','mp7','p90','vector','bizon','double'].sort())
assert.deepEqual(ids.filter(id=>fitsSlot(id,0)&&fitsSlot(id,1)).sort(),['mp','mp5','uzi','p90','vector','mp7','bizon'].sort())
assert.equal(burstSize('vector'),2)
assert.equal(burstSize('b93'),3)
for(const [id,key,value,label] of [
 ['gatling','optic','reflex','Reflexrahmen mit Hitzering'],
 ['quad','grip','carry','Tragegriff'],['quad','optic','frame','Zielrahmen'],
 ['flamer','optic','screen','Schutzscheibe mit Füllstand'],['nail','support','guard','Handschutz']
]){
 const g=makeGun(id),c=waehleTeil(g,key,value),p=makeGun('pistol')
 const option=groups(g,null).find(r=>r.key===key).options.find(o=>o.value===value)
 assert.equal(option.label,label)
 assert(!option.disabled&&validConfig(g,null,c),label)
 assert(!validConfig(p,null,{...config(p),[key]:value}),label+' an Korrex')
 assert(teileBisSechs(id,teileAusWaffe(g)),id+' alter Grundzustand')
 assert.equal(teileBisSechs(id,teileAusWaffe({...g,...c})),null,label+' im Altstand')
}
const vierdruck=makeGun('quad')
assert(validConfig(vierdruck,null,{...config(vierdruck),grip:'carry',optic:'frame'}))
let anzahl=0
for(const id of ids){
 const g=makeGun(id),basis=structuredClone(g)
 assert.equal(g.mag,capacity(g))
 assert(validConfig(g,null,config(g)),id)
 for(const row of groups(g,null)){
  assert(row.options.some(o=>o.value===g[row.key]),id+' '+row.key+' Standardteil')
  assert.equal(new Set(row.options.map(o=>o.value)).size,row.options.length,id+' '+row.key)
  for(const o of row.options){
   const c=waehleTeil(g,row.key,o.value),ort=[id,row.key,o.value].join(' ')
   if(o.disabled){assert(!validConfig(g,null,c),ort);continue}
   const plan=planGun(g,null,c,true)
   assert(plan.ok,ort+' '+plan.reason)
   assert.deepEqual(g,basis)
   const mods={[id]:{config:c}}
   assert(validWorkshop({mods}),ort)
   const neu=decodeProfiles(JSON.parse(JSON.stringify({version:8,mods})))
   assert.deepEqual(neu,mods,ort)
   const exemplar=applyDefault({mods:neu},makeGun(id))
   assert.deepEqual(config(exemplar),c,ort)
   for(const q of [plan.gun,exemplar])assert(pruefeWaffe(q,{w:{mods},t:2},fitsSlot(id,0)?0:1),ort)
   anzahl++
  }
 }
}
for(const [variant,{id}] of Object.entries(VARIANTS)){
 const c=config({id},variant)
 assert(validConfig({id},variant,c))
 if(['match','kurier','sturm'].includes(variant)){
  assert(!validConfig({id},variant,{...c,silencer:true}))
  assert(!groups({id,...c},variant).some(r=>r.key==='muzzle'||r.key==='silencer'))
  assert(!validConfig({id},variant,{...c,muzzle:'standard'}))
 }
}
for(const id of ['carbine','sg550','akm','g36c','scar']){
 const g=makeGun(id)
 assert(validConfig(g,null,{...config(g),support:'flamme'}))
 for(const gross of id==='g36c'?['coupled','drum']:['drum']){
  for(const [wert,gesperrt] of [[{magazine:gross},'flamme'],[{support:'flamme'},gross]]){
   const option=groups({...g,...wert}).flatMap(r=>r.options).find(o=>o.value===gesperrt)
   assert.match(option.disabled,/Tankwechsel/)
  }
  assert(!validConfig(g,null,{...config(g),support:'flamme',magazine:gross}))
 }
}
for(const [magazine,typ] of [['standard','Kasten'],['coupled','Koppelmagazin'],['drum','Doppeltrommel']]){
 const g={...makeGun('g36c'),magazine}
 assert(weaponSpec({mods:{},slots:[g],slot:0},g).hint.startsWith(typ),typ)
}
const mp7=makeGun('mp7'),paar={...config(mp7),optic:'holo',support:'fold',geklappt:true,akimbo:true}
assert(validConfig(mp7,null,paar))
assert.equal(wirksamerSchaft(paar),'folded')
assert.equal(wirksamerSchaft({...paar,akimbo:false}),'folded')
assert(!waehleTeil({...mp7,...paar},'schaft','none').geklappt)
assert(!validConfig(mp7,null,{...paar,schaft:'none'}))
assert(!validConfig({id:'vss'},null,{...config({id:'vss'}),silencer:true}))
assert(validConfig({id:'p90'},null,{...config({id:'p90'}),akimbo:true}))
assert(!validConfig({id:'pump'},null,{...config({id:'pump'}),akimbo:true}))
assert(!validConfig({id:'bizon'},null,{...config({id:'bizon'}),support:'vertical'}))
assert(!validConfig({id:'aug'},null,{...config({id:'aug'}),schaft:'none'}))
assert(!decodeProfiles({version:5,mods:{mp7:{config:paar}}}))
assert(!decodeProfiles({version:5,mods:{quad:{load:'emp'}}}))
assert(!decodeProfiles({version:5,mods:{bow:{load:'marker'}}}))

function stand(id){
 const s=newGame(false,'tower')
 s.t=4;s.startSide='pistol';s.startGuns=[id,'lever'];s.w.slot=1
 s.w.slots=[s.startSide,...s.startGuns].map(makeGun)
 return s
}
const tick=(s,n)=>{for(let j=0;j<n;j++){s.t+=dt;updateWeapons(s,{},dt)}}
function pruefe(s){
 const v=restore(JSON.stringify(s),s.op)
 assert(v,'Kontrollpunkt '+current(s.w).id+' bei '+s.t)
 assert.deepEqual(v.w.slots,s.w.slots)
 assert.deepEqual(v.w.install,s.w.install)
 return v
}
for(const [id,teile] of [['rifle',{schaft:'precision',support:'bipod'}],['mp5',{schaft:'telescopic',geklappt:true,optic:'hybrid',zoom:1}],['g36c',{magazine:'coupled'}],['spas',{fireMode:'single',magazine:'long'}]]){
 const s=stand(id),g=current(s.w)
 for(const c of [{...config(g),...teile},config(g)]){
  assert(commitConfig(s.w,c,s.t))
  tick(s,1);pruefe(s)
  while(!s.w.install.locked)tick(s,1)
  pruefe(s)
  while(s.w.install)tick(s,1)
  assert.deepEqual(config(current(pruefe(s).w)),c)
  if(g.zweitMag!==undefined){
   const summe=g.mag+g.zweitMag+g.reserve
   assert.equal(summe,makeGun(id).mag+makeGun(id).reserve)
   for(const fehler of [{zweitMag:31},{zweitAktiv:1},{zweitRounds:['soft']}]){
    const defekt=structuredClone(s)
    Object.assign(current(defekt.w),fehler)
    assert.equal(restore(JSON.stringify(defekt),s.op),null)
   }
  }
 }
}
console.log(ids.length+' Modelle, '+anzahl+' einzeln wählbare Teile und Einstellungen, 6 Varianten und 8 Montageabläufe geprüft.')

if(process.argv[2]){
 const src=pathToFileURL(resolve(process.argv[2])+'/')
 const alt=Object.assign({},...await Promise.all(['mission','progress','save','swiss-lauf','weapons','ausruestung','combat','werkstatt-profil'].map(k=>import(new URL(k+'.js',src)))))
 let faelle=0
 function uebernahme(s){
  assert.equal(s.waffenstand,6)
  const raw=JSON.stringify(s)
  assert(s.sw?alt.lesen(raw):alt.restore(raw,s.op),'Alte Quelle '+s.op)
  const lade=x=>s.sw?lesen(x):restore(x,s.op)
  const v=lade(raw)
  assert(v,'Übernahme '+s.op+' bei '+s.t)
  assert.equal(v.waffenstand,9)
  assert.deepEqual(exemplare(v),exemplare(s).map(erwartet))
  assert.deepEqual(v.projectiles,s.projectiles.map(flug))
  assert.deepEqual(lade(JSON.stringify(v)),v)
  faelle++
  return v
 }
 for(const op of [null,'tower','depot','port','tunnel','vault','bahnhof','hotel','server','zug','sturm','villa',
  ...Array.from({length:13},(_,j)=>'swiss'+String(j+1).padStart(2,'0'))])uebernahme(op?.startsWith('swiss')?alt.fresh(op):alt.newGame(false,op))
 const serie=id=>{
  const s=alt.newGame(false,'tower')
  s.t=5;s.startSide='pistol';s.startGuns=[id,'lever'];s.w.slot=1
  s.w.slots=[s.startSide,...s.startGuns].map(alt.makeGun)
  return s
 }
 for(const id of Object.keys(alt.GUNS).filter(k=>k!=='dual')){
  const g=alt.makeGun(id)
  for(const r of alt.groups(g,null))for(const o of r.options)if(!o.disabled){
   const c={...alt.config(g),[r.key]:o.value}
   if(!alt.validConfig(g,null,c))continue
   const profil={version:5,mods:{[id]:{config:c}}}
   assert(alt.decodeProfiles(profil))
   const q=decodeProfiles(profil)
   assert(q,id+' '+r.key+' '+o.value)
   assert.deepEqual(q[id].config,config(erwartet({...g,...c})))
  }
 }
 for(const [id,support] of [['rifle','light'],['rifle','brace'],['fern','brace'],['bow','brace'],['gl','pad'],['m82','pad'],['rocket','pad'],['sechser','pad']]){
  const s=serie(id),g=current(s.w)
  const c={...alt.config(g),support}
  s.w.mods={[id]:{config:c}}
  assert(alt.commitConfig(s.w,c,s.t))
  for(const ms of [20,330,550]){
   while(s.t<5+ms/1000){s.t+=dt;alt.updateWeapons(s,{},dt)}
   const v=uebernahme(s)
   assert.equal(v.w.mods[id].config.schaft,support)
   assert.equal(v.w.mods[id].config.support,'none')
   if(v.w.install)assert.equal(v.w.install.after.schaft,support)
  }
  assert(alt.select(s.w,0,s.t))
  uebernahme(s)
 }
 for(const id of ['nail','rivet','bow','gl','rocket','quad']){
  const s=serie(id),g=current(s.w)
  alt.updateWeapons(s,{pressed:true,fire:true},dt,a=>{if(a.type==='shot')alt.shot(s,a,()=>{})})
  assert.equal(s.projectiles.length,1,id)
  uebernahme(s)
 }
 const s=alt.newGame()
 const g=s.items.rifle
 Object.assign(g,{support:'light',silencer:true})
 assert.equal(uebernahme(s).items.rifle.schaft,'light')
 console.log(faelle+' echte Stände aus 7a29d0f1 übernommen und erneut geladen. Alle historischen Werkstattoptionen einzeln geprüft.')
}

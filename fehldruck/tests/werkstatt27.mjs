// node tests/werkstatt27.mjs
import assert from 'node:assert/strict'
import {neu100} from '../arsenal100-profile.js'
import {config,groups,validConfig,fitsSlot,canPair} from '../ausruestung.js'
import {loadTypes,validAmmo,validLoad,bisherigeSorten,roundsOf,reserveOf,loadName} from '../munition.js'
import {current,applyDefault,makeGun,commitConfig,updateWeapons,cartridge,weaponSpec} from '../weapons.js'
import {shotNoise} from '../combat.js'
import {newGame,step} from '../mission.js'
import {restore} from '../save.js'
import {treffer,modelle} from '../werkstatt-suche.js'
import {saveProfiles,profiles,decodeProfiles} from '../werkstatt-profil.js'
import {schiessstand} from '../progress.js'

const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
const neu=id=>loadTypes(id).filter(k=>!bisherigeSorten(id).includes(k))
const bestand=g=>Object.fromEntries(loadTypes(g.id).map(k=>[k,reserveOf(g,k)+
 [...roundsOf(g),...roundsOf(g,true)].filter(v=>v===k).length]))
let phasen=0,profile=0
function start(id){
 const s=newGame(false,'tower'),w=s.w
 s.t=2;w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),schuss=[]
 const tick=(dt,i={})=>{s.t+=dt;updateWeapons(s,i,dt,e=>{if(e.type==='shot')schuss.push(e)})}
 const lesen=()=>{
  const q=restore(JSON.stringify(s),s.op)
  assert(q,id+' '+g.selected+' '+s.t)
  assert.deepEqual(current(q.w),g)
  assert.deepEqual(q.w.reload,w.reload)
  assert.deepEqual(q.w.install,w.install)
  phasen++
 }
 return {s,w,g,tick,lesen,schuss}
}
function altstand(s){
 const alt=JSON.parse(JSON.stringify(s)),w=alt.w,g=current(w)
 g.baureihe=3
 for(const q of [g,w.install?.ammo,w.reload?.ammo])if(q)for(const k of neu(g.id))delete q.stock[k]
 return alt
}
function migrieren(s){
 const alt=altstand(s),q=restore(JSON.stringify(alt),s.op)
 assert(q,current(s.w).id+' 2.6')
 const erwartet=JSON.parse(JSON.stringify(s.w))
 for(const kopie of [current(erwartet),erwartet.install?.ammo,erwartet.reload?.ammo])
  if(kopie)for(const k of neu(current(s.w).id))kopie.stock[k]=0
 assert.deepEqual(current(q.w),current(erwartet))
 assert.deepEqual(q.w.reload,erwartet.reload);assert.deepEqual(q.w.install,erwartet.install)
 phasen++
}
const sorten={}
assert.equal(new Set(modelle).size,112)
assert.deepEqual(treffer('Laser Unterschall','neu'),['m1911','vp9','m92','thompson','mac10','vz61'])
assert.deepEqual(treffer('Laser Leuchtspur','neu'),['ppsh','mp40','garand','fal','an94','stg44','mosin','g3','sg553','mg34','m1919','lewis','chauchat','bren','dp27','m1918','mag58','rpd'])
assert.equal(treffer('Schalldaempfer','neu').length,36)
for(const id of neu100){
 const g=makeGun(id),c=config(g),optionen=groups(g)
 assert(neu(id).length,id)
 assert.equal(loadTypes(id).length,new Set(loadTypes(id)).size)
 migrieren(start(id).s)
 const teile=[c]
 for(const r of optionen.filter(r=>['optic','laser','barrel','muzzle','magazine'].includes(r.key)))
  for(const {value,disabled} of r.options)if(!disabled&&value!==c[r.key])teile.push({...c,[r.key]:value})
 if(canPair(id))teile.push({...c,akimbo:true})
 for(const load of neu(id)){
  sorten[load]=(sorten[load]??0)+1
  assert(treffer(loadName(id,load),'neu').includes(id))
  for(const config of teile){
   const mods={[id]:{config,load}}
   assert(validConfig(g,null,config),id+' '+JSON.stringify(config))
   assert.deepEqual(decodeProfiles({version:9,mods}),mods)
   assert(saveProfiles(mods));assert.deepEqual(profiles(),mods)
   const {w}=schiessstand(id,mods),a=current(w)
   assert(validAmmo(a,null),id+' '+load+' '+JSON.stringify(config))
   assert.equal(cartridge(w),load,id)
   assert(weaponSpec(w).cap>=a.mag)
   profile++
  }
  if(canPair(id)){
   const paar=start(id),vorrat=bestand(paar.g)
   paar.w.mods={[id]:{load,config:{...c,akimbo:true}}}
   applyDefault(paar.w,paar.g)
   paar.tick(.01);paar.lesen()
   paar.tick(2);paar.lesen()
   assert(paar.g.left>0&&paar.g.left===paar.g.mag,id)
   assert.deepEqual(bestand(paar.g),vorrat)
   for(const hand of ['R','L']){
    paar.tick(.01,{pressed:true});paar.tick(1.5)
    const e=paar.schuss.at(-1)
    assert.deepEqual([e.hand,e.load],[hand,load])
   }
   vorrat[load]-=2
   assert.deepEqual(bestand(paar.g),vorrat)
   paar.lesen()
  }
  const p=start(id),vorher=bestand(p.g),serie=weaponSpec(p.w)
  assert(commitConfig(p.w,c,p.s.t,undefined,load),id+' '+load)
  p.lesen()
  assert(p.w.reload,id+' '+load)
  const r=p.w.reload
  for(const [zeit] of r.marks){
   p.tick(Math.max(0,r.start+zeit+1e-6-p.s.t))
   p.lesen()
   assert.deepEqual(bestand(p.g),vorher,id+' '+load)
  }
  // Der Ladestreifen füllt von hinten auf. Vorhandene Patronen werden
  // in der bisherigen Reihenfolge verschossen.
  if(id==='mosin'){
   assert.deepEqual(roundsOf(p.g),['normal','normal','normal','normal',load])
   for(let i=0;i<4;i++){
    p.tick(.1,{pressed:true});p.tick(2)
    assert.equal(p.schuss.shift().load,'normal')
    vorher.normal--
   }
  }
  assert.equal(cartridge(p.w),load,id)
  const spec=weaponSpec(p.w)
  if(load==='match')assert(spec.spread<serie.spread&&spec.rate>serie.rate,id)
  if(load==='bird')assert(spec.spread>serie.spread&&spec.range<serie.range&&spec.pellets===serie.pellets,id)
  if(load==='subsonic')assert(spec.range<serie.range&&shotNoise({id,load}).report<shotNoise({id}).report)
  if(load==='tracer')assert(spec.spread>serie.spread,id)
  p.tick(.1,{pressed:true});p.lesen()
  assert.equal(p.schuss[0]?.load,load,id)
  vorher[load]--;assert.deepEqual(bestand(p.g),vorher)
 }
}
assert.deepEqual(sorten,{match:13,bird:7,subsonic:6,tracer:18,fire:4,explosive:1,dragon:1})
for(const [id,k] of [['saa','bird'],['vp9','hard'],['w1887','match'],['fal','subsonic']]){
 assert(!validLoad(id,null,k))
 assert(!commitConfig(start(id).w,config({id}),2,undefined,k))
}
// Bei einem alten laufenden Munitions- oder Teilewechsel müssen auch
// die Vergleichsdaten vor und nach dem Einrasten konsistent bleiben.
for(const id of ['m1911','benelli','fal','mag58']){
 const {s,w,g,tick}=start(id)
 assert(commitConfig(w,config(g),s.t,undefined,bisherigeSorten(id)[1]))
 assert(w.reload.ammo)
 migrieren(s)
 const r=w.reload
 for(const [t] of r.marks){tick(Math.max(0,r.start+t+1e-6-s.t));migrieren(s)}
 tick(1)
 assert(commitConfig(w,{...config(g),magazine:'long'},s.t))
 assert(w.install.ammo)
 migrieren(s)
 tick(w.install.duration*.8);migrieren(s)
 const alt=altstand(s)
 delete alt.w.install.ammo.stock[bisherigeSorten(id)[1]]
 assert(!restore(JSON.stringify(alt),s.op))
 delete g.stock[neu(id)[0]]
 assert(!restore(JSON.stringify(s),s.op))
}

// Die Leuchtspur wird auch bei einem Schuss ohne Gegnerkontakt gezeichnet.
{
 const {s,w,g}=start('fal'),spuren=[]
 w.mods={fal:{load:'tracer'}}
 applyDefault(w,g)
 step(s,{pressed:true},1/120,e=>{if(e.type==='trace'&&e.id==='fal')spuren.push(e.load)})
 assert.deepEqual(spuren,['tracer'])
}
// Im Fokus muss auch die in der Luft gespeicherte Sorte wieder lesbar sein.
for(const [id,load] of [['benelli','bird'],['m1911','subsonic'],['mag58','tracer'],['sg553','match'],['shockwave','dragon'],['m95','explosive'],['mg34','fire']]){
 const {s,w,g}=start(id)
 w.mods={[id]:{load}}
 applyDefault(w,g)
 const dt=1/120
 step(s,{slowPress:true},dt,()=>{})
 step(s,{pressed:true,fire:true},dt,()=>{})
 step(s,{},dt,()=>{})
 const schuss=s.projectiles.find(q=>q.item===id)
 assert.equal(schuss?.load,load,id)
 const neu=restore(JSON.stringify(s),s.op)
 assert(neu,id+' Flug')
 assert.deepEqual(neu.projectiles,s.projectiles)
}
console.log({modelle:neu100.length,sorten,profile,phasen})

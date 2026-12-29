// node tests/werkstatt27.mjs
import assert from 'node:assert/strict'
import {montierbar,pruefeKatalog} from './werkstatt-auswahl.mjs'
import {neu100} from '../arsenal100-profile.js'
import {config,groups,validConfig,fitsSlot,canPair,festeMündung} from '../ausruestung.js'
import {loadTypes,validAmmo,validLoad,bisherigeSorten,roundsOf,reserveOf,loadName} from '../munition.js'
import {current,applyDefault,makeGun,commitConfig,updateWeapons,cartridge,weaponSpec} from '../weapons.js'
import {shotNoise} from '../combat.js'
import {newGame,step} from '../mission.js'
import {restore} from '../save.js'
import {treffer} from '../werkstatt-suche.js'
import {saveProfiles,profiles,decodeProfiles} from '../werkstatt-profil.js'
import {schiessstand} from '../progress.js'

const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
const neu=id=>loadTypes(id).filter(k=>!bisherigeSorten(id).includes(k))
// Die Reserve einmal zählen. Die Sorte ist an die tatsächlich belegten
// Plätze der jeweiligen Hand gebunden.
const bestand=g=>reserveOf(g)+g.mag+g.left
function belegung(g,gesamt,rechts,links=[]){
 assert.equal(bestand(g),gesamt,g.id)
 assert.deepEqual([g.mag,g.left],[rechts.length,links.length],g.id)
 assert.deepEqual(roundsOf(g),rechts,g.id+' rechts')
 assert.deepEqual(roundsOf(g,true),links,g.id+' links')
}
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
const einzelpatronen=new Set(['w1887','hs10','benelli','w1897','striker','shockwave','saa','rhino','mosin'])
function sortenwechsel(p,c,load){
 const id=p.g.id,vorher=bestand(p.g),platz=Array(p.g.mag).fill('normal')
 assert(commitConfig(p.w,c,p.s.t,undefined,load),id+' '+load)
 p.lesen()
 assert(p.w.reload,id+' '+load)
 assert.equal(p.g.selected,load)
 belegung(p.g,vorher,platz)
 const r=p.w.reload
 for(const [zeit,aktion] of r.marks){
  p.tick(Math.max(0,r.start+zeit+1e-6-p.s.t))
  p.lesen()
  if(einzelpatronen.has(id)){
   if(aktion==='shell'){
    // Bei voller Belegung wechselt nur die nächste Patrone. Der
    // Mosin-Ladestreifen füllt einen freien Platz dagegen hinten auf.
    if(id==='mosin'&&platz.length<5)platz.push(load)
    else platz[0]=load
   }
  }else if(aktion==='lock')platz.fill(load)
  belegung(p.g,vorher,platz)
 }
 assert(!p.w.reload,id)
 return platz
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
pruefeKatalog()
assert.deepEqual(treffer('Laser Unterschall','neu'),['m1911','vp9','m92','thompson','mac10','vz61'])
assert.deepEqual(treffer('Laser Leuchtspur','neu'),['ppsh','mp40','garand','fal','an94','stg44','mosin','g3','sg553','mg34','m1919','lewis','chauchat','bren','dp27','m1918','mag58','rpd'])
const leise=neu100.filter(id=>festeMündung(id)==='suppressor'||montierbar(id,'muzzle','suppressor'))
assert.equal(leise.length,36)
assert.deepEqual(treffer('Schalldaempfer','neu'),leise)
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
   const paar=start(id),vorrat=bestand(paar.g),rechts=Array(paar.g.mag).fill(load),links=[...rechts]
   paar.w.mods={[id]:{load,config:{...c,akimbo:true}}}
   applyDefault(paar.w,paar.g)
   paar.tick(.01);paar.lesen()
   belegung(paar.g,vorrat,rechts)
   paar.tick(2);paar.lesen()
   assert(paar.g.left>0&&paar.g.left===paar.g.mag,id)
   belegung(paar.g,vorrat,rechts,links)
   for(const hand of ['R','L']){
    paar.tick(.01,{pressed:true});paar.tick(1.5)
    const e=paar.schuss.at(-1)
    assert.deepEqual([e.hand,e.load],[hand,load])
    if(hand==='R')rechts.shift()
    else links.shift()
    belegung(paar.g,vorrat-(hand==='R'?1:2),rechts,links)
   }
   paar.lesen()
  }
  const p=start(id),vorher=bestand(p.g),serie=weaponSpec(p.w)
  const plaetze=sortenwechsel(p,c,load)
  assert.equal(cartridge(p.w),load,id)
  const spec=weaponSpec(p.w)
  if(load==='match')assert(spec.spread<serie.spread&&spec.rate>serie.rate,id)
  if(load==='bird')assert(spec.spread>serie.spread&&spec.range<serie.range&&spec.pellets===serie.pellets,id)
  if(load==='subsonic')assert(spec.range<serie.range&&shotNoise({id,load}).report<shotNoise({id}).report)
  if(load==='tracer')assert(spec.spread>serie.spread,id)
  p.tick(.1,{pressed:true});p.lesen()
  assert.equal(p.schuss[0]?.load,load,id)
  belegung(p.g,vorher-1,plaetze.slice(1))
  if(id==='mosin'){
   // Nach dem ersten Schuss sind vier alte Patronen übrig. Die neue
   // kommt an fünfter Stelle und wird erst nach diesen vier verschossen.
   const m=start(id)
   m.tick(.1,{pressed:true});m.tick(2)
   assert.equal(m.schuss[0]?.load,'normal')
   sortenwechsel(m,c,load)
   const reihe=['normal','normal','normal','normal',load]
   belegung(m.g,vorher-1,reihe)
   for(const [i,sorte] of reihe.entries()){
    assert.equal(cartridge(m.w),sorte)
    m.tick(.1,{pressed:true})
    assert.equal(m.schuss.at(-1).load,sorte)
    belegung(m.g,vorher-2-i,reihe.slice(i+1))
    m.tick(2)
   }
  }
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

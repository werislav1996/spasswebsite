// Originalmodule aus dem letzten geprüften Push ohne Änderung am Arbeitsbaum.
import {flug} from './arsenal47-bestand-vergleich.mjs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {restore} from '../save.js'
import {checkBackup} from '../sicherung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {current,cartridge,updateWeapons} from '../weapons.js'
import {fly} from '../combat.js'
const rev='4746f501ddc2b9048724059acda80699cd7f905b'
const dir=mkdtempSync(join(tmpdir(),'fehldruck-v3-'))
const files=new Map()
globalThis.localStorage={getItem:k=>files.get(k)??null,setItem:(k,v)=>files.set(k,v)}
const dt=1/120
try{
 // git show liest einzelne Dateien auch ohne eine installierte ZIP-Bibliothek.
 const names=process.argv[2]?[]:execFileSync('git',['ls-tree','--full-tree','--name-only',rev+':fehldruck'],{encoding:'utf8'}).split(/\r?\n/).filter(q=>q.endsWith('.js'))
 for(const name of names)writeFileSync(join(dir,name),execFileSync('git',['show',rev+':fehldruck/'+name],{maxBuffer:2000000}))
 const original=k=>import(pathToFileURL(join(process.argv[2]||dir,k+'.js')))
 const [mission,weapons,save,combat]=await Promise.all(['mission','weapons','save','combat'].map(original))
 const reload=s=>{
  const raw=JSON.stringify(s)
  assert(save.restore(raw,s.op),'gültiger Originalstand')
  const v=restore(raw,s.op)
  assert(v&&v.waffenstand===8&&v.armory===s.armory,'Übernahme')
  const next=restore(JSON.stringify(v),v.op)
  assert.deepEqual(next,v,'Übernahme bei zweitem Laden stabil')
  assert.deepEqual(v.stats,s.stats)
  return v
 }
 for(const id of ['paint','air','baton']){
  for(const wie of ['gezogen','Wechsel','Beute','Nachladen']){
   const s=mission.newGame(),w=s.w
   s.t=5
   const gun=s.items[id];s.items[id]=null
   w.mods={[id]:{config:gunConfig(gun)}}
   if(wie==='Beute'){
    const e=s.enemies[0]
    e.disarmed=true;e.disarmedAt=s.t
    // Vor dem Tausch lag hier seine Dienstwaffe.
    w.slots[1]=weapons.makeGun(combat.serviceGun(e,s))
    if(w.slots[1].id==='pistol'){
     // Eine vollständige Seitenwaffe kann die Fundstelle ebenfalls verlassen.
     const mp=s.items.mp;s.items.mp=w.slots[0];w.slots[0]=w.slots[1];w.slots[1]=mp
    }
    e.drop={x:e.x,y:e.y,z:e.z,gun,exchanged:true}
   }else{
    w.slot=1;w.slots[1]=gun
    if(wie==='Wechsel')weapons.select(w,0,s.t)
    if(wie==='Nachladen'){gun.mag--;weapons.updateWeapons(s,{reload:true},dt);assert(w.reload)}
   }
   const v=reload(s)
   assert.equal(current(v.w).id,'pistol')
   assert(!v.w.mods[id]&&!v.w.outgoing&&!v.w.reload)
   assert(!v.enemies[0].drop)
   assert(v.w.slots.every(q=>q?.id!==id))
   assert(v.items.fern===null&&v.items.flamer===null&&v.items.mp5===null)
  }
 }
 function gunConfig(g){
  return Object.fromEntries(['optic','silencer','laser','fireMode','zoom','akimbo','magazine','grip','support','extra'].map(k=>[k,g[k]]))
 }
 // Auch ein veralteter Seitenplatz wird auf die reguläre Korrex zurückgeführt.
 {
  const s=mission.newGame()
  s.w.slots[0]=s.items.paint;s.items.paint=null
  const v=restore(JSON.stringify(s))
  assert(v&&current(v.w).id==='pistol'&&v.startSide===undefined)
  assert(Object.values(current(v.w).stock).every(n=>n===0))
  assert.deepEqual(restore(JSON.stringify(v)),v)
 }
 for(const k of ['normal','soft','hard'])for(const mag of [0,11]){
  const s=mission.newGame(),w=s.w
  s.t=5;s.w.mods={mp:{load:k}}
  Object.assign(s.p,{x:17,z:63,pitch:.3})
  w.slots=[w.slots[0],s.items.bow,s.items.mp];s.items.bow=s.items.mp=null
  w.slot=1
  weapons.updateWeapons(s,{pressed:true},dt,a=>{if(a.type==='shot')combat.shot(s,a,()=>{})})
  assert.equal(s.projectiles.length,1)
  weapons.select(w,2,s.t);current(w).mag=mag
  for(let i=0;i<39;i++){s.t+=dt;weapons.updateWeapons(s,{},dt);combat.fly(s,dt,()=>{})}
  assert.equal(s.projectiles.length,1)
  weapons.updateWeapons(s,{reload:true},dt)
  assert(w.reload)
  const v=reload(s)
  assert.deepEqual(v.projectiles,s.projectiles.map(flug))
  assert.equal(cartridge(v.w),k)
  assert.deepEqual(v.w.slots.map(g=>g.id),['pistol','bow','mp'])
  assert(Object.values(current(v.w).stock).every(n=>n===0))
  assert(v.w.reload)
  for(let i=0;i<200;i++){v.t+=dt;updateWeapons(v,{},dt);fly(v,dt,()=>{})}
  assert.equal(current(v.w).mag,30);assert.equal(cartridge(v.w),k)
  assert(restore(JSON.stringify(v)))
  const copy=structuredClone(v);current(copy.w).selected='slug'
  assert(!restore(JSON.stringify(copy)))
  assert(checkBackup(JSON.stringify({game:'FEHLDRUCK',version:1,files:{v2:JSON.stringify(s)}})))
 }
 const mods={paint:{},air:{},baton:{},mp:{load:'soft'}}
 assert.deepEqual(decodeProfiles({version:3,mods}),{mp:{load:'soft'}})
 assert.equal(decodeProfiles({version:4,mods}),null)
 const book={totals:{clears:2},guns:{air:{hits:7},paint:{hits:15},baton:{hits:6}},chosen:['geist'],found:{prisma:true}}
 files.set('nassfutter.fehldruck.laufbahn.v1',JSON.stringify(book))
 const {book:b,unlock}=await import('../bilanz.js?migration=4')
 assert.equal(unlock(b),5);assert(b.found.prisma&&!b.guns.air)
 assert(checkBackup(JSON.stringify({game:'FEHLDRUCK',version:1,files:{'laufbahn.v1':JSON.stringify(book),'werkstatt.v1':JSON.stringify({version:3,mods})}})))
 console.log('4746f50 · 12 Ausmusterungen, 6 Ladevorgänge im Flug und Seitenwaffenersatz, Doppelimport, Werkstatt und alte Meisterschaften bestätigt.')
}finally{
 assert(dir.startsWith(join(tmpdir(),'fehldruck-v3-')))
 rmSync(dir,{recursive:true,force:true})
}

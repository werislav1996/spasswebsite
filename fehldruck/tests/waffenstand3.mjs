// Optional einen echten fehldruck/-Ordner von 7ea30e1 angeben. Ohne Pfad
// erzeugen wir die sechs historischen Felder und Einrastphasen direkt.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {newGame,step} from '../mission.js'
import {config} from '../ausruestung.js'
import {current,updateWeapons,maxReserve,makeGun} from '../weapons.js'
import {decodeProfiles,validWorkshop} from '../werkstatt-profil.js'
import {restore} from '../save.js'

const src=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):null
const alt=src?await import(new URL('mission.js',src)):null
const laden=src?(await import(new URL('save.js',src))).restore:null
const waffen=src?await import(new URL('weapons.js',src)):null
const dt=1/120,funde={port:'sechser',vault:'eagle',sturm:'rotation'}
function sechs(g){
 const {optic,laser,fireMode,zoom,akimbo}=config(g),silencer=g.silencer??false
 return {optic,silencer,laser,fireMode,zoom,akimbo}
}
function start(op){
 if(alt){
  const s=alt.newGame(false,op)
  assert.equal(s.waffenstand,2,'Referenzstand 7ea30e1 erwartet')
  return s
 }
 const s=newGame(false,op)
 s.waffenstand=2;delete s.w.underStock
 delete s.items.quad;delete s.items.gatling
 const altIds={fern:'baton',flamer:'air',mp5:'paint'}
 for(const [key,g] of Object.entries(s.items))if((!op||key==='bonus5')&&altIds[g?.id]){
  g.id=altIds[g.id];g.mag=4
  if(!op){delete s.items[key];s.items[g.id]=g}
 }
 if(funde[op])delete s.items[funde[op]]
 for(const g of [...s.w.slots,...Object.values(s.items)])if(g){
  for(const key of ['magazine','grip','support','extra'])delete g[key]
 }
 return s
}
function upgrade(s){
 const raw=JSON.stringify(s)
 if(laden)assert(laden(raw,s.op),'Original abgewiesen: '+s.op)
 const v=restore(raw,s.op)
 assert.equal(v?.waffenstand,9,s.op+' erneut lesen')
 assert.equal(v.armory,s.armory)
 assert.equal(v.w.slot,s.w.slot)
 assert.deepEqual(v.stats,s.stats)
 for(const [j,g] of s.w.slots.entries())if(g){
  const q=v.w.slots[j]
  for(const key of ['mag','reserve','left','leftLoaded','count','fireAt','turn'])assert.equal(q[key],g[key],g.id+' '+key)
 }
 const neu=restore(JSON.stringify(v),s.op)
 assert(neu)
 assert.deepEqual(neu.w.slots,v.w.slots)
 assert.deepEqual(neu.items,v.items)
 return v
}
const orte=[null,'tower','depot','port','tunnel','vault','bahnhof','hotel','server','zug','sturm','villa']
for(const op of orte){
 const s=start(op),g=current(s.w)
 g.mag--;g.reserve=1
 s.w.mods={[g.id]:{grip:'weight',config:sechs(g)}}
 const v=upgrade(s),e=current(v.w)
 assert.equal(e.magazine,'standard')
 assert.equal(e.grip,'weight')
 assert.deepEqual(sechs(e),sechs(g))
 assert(!Object.hasOwn(v.w.mods[g.id],'grip'))
 assert.equal(v.w.mods[g.id].config.grip,'weight')
 for(const [k,g] of Object.entries(s.items))if(g){
  if(['paint','air','baton'].includes(g.id)){assert.equal(v.items[({paint:'mp5',air:'flamer',baton:'fern'})[k]??k],null);continue}
  const q=v.items[k]
  assert.equal(q.id,g.id)
  for(const key of ['mag','left','reserve','optic','zoom'])assert.equal(q[key],g[key])
 }
 const delta=Object.keys(v.items).filter(k=>!(k in s.items)&&!(k in {mp5:1,fern:1,flamer:1}&&!op))
 assert.deepEqual(delta,[funde[op],{port:'quad',depot:'gatling'}[op]].filter(Boolean))
 if(funde[op]){const expected=makeGun(funde[op]);for(const k in expected.stock)expected.stock[k]=0;assert.deepEqual(v.items[funde[op]],expected)}
}
{
 const s=start(null),bogen=s.items.bow
 bogen.reserve=maxReserve('bow')+1
 const v=upgrade(s)
 assert.equal(v.items.bow.reserve,bogen.reserve)
 v.items.bow.reserve++
 assert(!restore(JSON.stringify(v)))
 const neu=newGame()
 neu.items.bow.reserve=maxReserve('bow')+1
 assert(!restore(JSON.stringify(neu)))
}
// In 7ea30e1 wurde das Ziel der Montage sofort angezeigt, die Patronen
// wechselten erst am Einrastpunkt. Beide Zeitfenster müssen fortsetzbar sein.
for(const locked of [false,true])for(const rest of [0,2,36,60]){
 const s=start('tower'),{w}=s,g=current(w)
 g.mag=17;g.reserve=rest
 w.mods={mp:{grip:'rush',load:'soft'}}
 s.t=2
 const before=sechs(g),after={...before,akimbo:true,optic:'holo',laser:'on'}
 const n=locked?80:36
 if(waffen){
  assert(waffen.commitConfig(w,after,s.t))
  for(let i=0;i<n;i++){s.t+=dt;waffen.updateWeapons(s,{},dt)}
 }else{
  w.install={id:g.id,start:s.t,duration:.84,before,after,loadLeft:true,locked}
  Object.assign(g,after)
  if(locked){g.leftLoaded=true;g.left=Math.min(g.reserve,30);g.reserve-=g.left}
  w.ready=s.t+.84
  s.t+=n*dt
 }
 assert.equal(w.install.locked,locked)
 const v=upgrade(s),q=current(v.w)
 assert.deepEqual(sechs(q),locked?after:before)
 assert.equal(q.grip,'rush')
 assert.equal(v.w.install.locked,locked)
 assert.equal(v.w.install.initialReserve,rest)
 const ereignisse=[]
 for(let i=0;i<120;i++){v.t+=dt;updateWeapons(v,{},dt,e=>ereignisse.push(e))}
 assert(!v.w.install)
 assert.deepEqual(sechs(q),after)
 assert.equal(ereignisse.filter(e=>e.action==='lock').length,locked?0:1)
 assert.deepEqual([q.mag,q.left,q.reserve],[17,Math.min(30,rest),Math.max(0,rest-30)])
 assert(restore(JSON.stringify(v),v.op))
 for(const aenderung of [a=>a.locked=!locked,a=>a.duration+=.01,a=>a.after.support='vertical']){
  const defekt=structuredClone(s)
  aenderung(defekt.w.install)
  assert(!restore(JSON.stringify(defekt),s.op))
 }
}
{
 const s=start('port')
 const g=current(s.w)
 g.zoom=1;g.alt=true;g.mag=2
 s.w.mods={rifle:{variant:'prisma',grip:'weight',config:sechs(g)}}
 const v=upgrade(s)
 assert.equal(current(v.w).optic,'scope')
 assert.equal(current(v.w).zoom,1)
 assert.equal(current(v.w).mag,2)
 assert.equal(v.w.mods.rifle.variant,'prisma')
}
// Der alte Kran fuhr bei angehaltenem Ladegriff weiter. Ein damals
// gültiger Kontrollpunkt darf seine schon überfälligen Marken nachholen.
if(alt){
 const s=start('port'),g=current(s.w)
 Object.assign(s.p,{x:48,y:5,z:55,yaw:Math.PI,pitch:-.11})
 s.stage=s.checkpoint=3;s.t=s.uiTime=10;s.energy=75
 g.mag=4;g.reserve=8
 alt.step(s,{reload:true},dt)
 while(!s.w.reload.at)alt.step(s,{},dt)
 alt.step(s,{use:true},dt)
 assert.equal(s.mode,'crane')
 alt.step(s,{skip:true},dt)
 assert.equal(s.stage,4)
 assert(s.w.reload.start+s.w.reload.duration<s.t)
 assert.deepEqual([g.mag,g.reserve],[4,10])
 const v=upgrade(s),q=current(v.w)
 assert(v.w.reload)
 step(v,{},dt)
 assert(!v.w.reload)
 assert.deepEqual([q.mag,q.reserve],[5,9])
 assert(restore(JSON.stringify(v),v.op))
}
// Ein ausgemusterter Kontakt darf weder zuschlagen noch den Stand verwerfen.
{
 const s=start('hotel'),w=s.w
 w.mods={baton:{grip:'weight'}}
 const g=s.items.bonus5
 s.items.bonus5=w.slots[1];w.slots[1]=g;w.slot=1
 s.t=3
 if(waffen)waffen.updateWeapons(s,{pressed:true},dt)
 else {w.contact={start:s.t,duration:.43,alt:false,hit:false};g.fireAt=s.t+.43}
 const v=restore(JSON.stringify(s),s.op)
 assert(v&&!v.w.contact&&!v.w.mods.baton)
 assert.equal(v.w.slot,0);assert.equal(v.w.slots[1],null)
 assert.equal(v.items.bonus5.id,s.items.bonus5.id)
 const ereignisse=[]
 for(let j=0;j<120;j++){v.t+=dt;updateWeapons(v,{},dt,e=>ereignisse.push(e))}
 assert.equal(ereignisse.filter(e=>e.type==='shot').length,0)
 assert(restore(JSON.stringify(v),v.op))
}
for(const falsch of [s=>current(s.w).magazine='long',s=>current(s.w).optic='iron',
 s=>current(s.w).grip='rush',s=>s.items.sechser=makeGun('sechser'),s=>s.w.mods={rotation:{grip:'rush'}}]){
 const s=start('port')
 falsch(s)
 assert(!restore(JSON.stringify(s),s.op),'Gefälschte Version 2: '+falsch)
}
{
 const mods={pistol:{grip:'weight',config:sechs({id:'pistol'})},dual:{load:'soft',grip:'rush'}}
 const neu=decodeProfiles({version:2,mods})
 assert(validWorkshop({mods:neu}))
 assert.equal(neu.pistol.config.grip,'weight')
 assert.deepEqual(neu.dual,mods.dual)
 assert.deepEqual(decodeProfiles({version:8,mods:neu}),neu)
 assert(!decodeProfiles({version:3,mods}))
 assert(!decodeProfiles({version:2,mods:neu}))
 assert(!decodeProfiles({version:2,mods:{mp5:{grip:'rubber'}}}))
 assert(!decodeProfiles({version:2,mods:{rifle:{config:{...sechs({id:'rifle'}),optic:'iron'}}}}))
}
console.log(alt?'Original 7ea30e1':'Version-2-Prüfdaten','auf allen zwölf Karten, Profile, Fernoptik und acht offene oder eingerastete Paarmontagen fortgesetzt.')

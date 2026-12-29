// Echte 4er-Module aus 3e9acab. Alternativ einen entpackten fehldruck/-Ordner
// dieses Stands übergeben. Nur die neuen Spielmodule lesen den zweiten Import.
import {erwartet,flug} from './arsenal47-bestand-vergleich.mjs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {newGame} from '../mission.js'
import {current,updateWeapons,loadedSpec,makeGun} from '../weapons.js'
import {launchSalvo,launchBolt} from '../flugbahn.js'
import {fly} from '../combat.js'
import {restore} from '../save.js'
import {sprengprofil} from '../ladungsprofile.js'

const dt=1/120,noop=()=>{},rev='3e9acab9c0373739d2f0a6c1b56011b6dc5829cf'
const dir=process.argv[2]?resolve(process.argv[2]):mkdtempSync(join(tmpdir(),'fehldruck-v4-'))
const lesen=s=>restore(JSON.stringify(s),s.op)
const kaputt=(s,f)=>{
 const copy=structuredClone(s)
 f(copy)
 assert.equal(lesen(copy),null,String(f))
}
try{
 if(!process.argv[2]){
  const tree=rev+':fehldruck'
  const names=execFileSync('git',['ls-tree','--full-tree','--name-only',tree],{encoding:'utf8'})
  for(const name of names.split(/\r?\n/).filter(n=>n.endsWith('.js')))
   writeFileSync(join(dir,name),execFileSync('git',['show',tree+'/'+name],{maxBuffer:2000000}))
 }
 const alt=Object.assign({},...await Promise.all(['mission','weapons','munition','save','flugbahn','combat','ausruestung','dienst']
   .map(file=>import(pathToFileURL(join(dir,file+'.js'))))))
 const upgrade=s=>{
  assert.equal(s.waffenstand,4)
  const raw=JSON.stringify(s)
  assert(alt.restore(raw,s.op),'Ausgangsstand muss bereits unter 3e9acab gültig sein')
  const v=restore(raw,s.op)
  assert.equal(v?.waffenstand,9)
  assert.equal(v.armory,s.armory)
  assert.deepEqual(v.stats,s.stats)
  assert.deepEqual(lesen(v),v,'Zweiter Import verändert weder Vorräte noch Projektile')
  return v
 }
 const start=id=>{
  const s=alt.newGame(false,'tower')
  s.t=5;s.startSide='pistol';s.startGuns=[id,'lever'];s.w.slot=1
  s.w.slots=[s.startSide,...s.startGuns].map(alt.makeGun)
  return s
 }
 for(const op of [null,'tower','depot','port','tunnel','vault','bahnhof','hotel','server','zug','sturm','villa']){
  const s=alt.newGame(false,op),v=upgrade(s)
  assert.equal(v.items.quad?.id,op==='port'?'quad':undefined)
  assert.equal(v.items.gatling?.id,op==='depot'?'gatling':undefined)
  for(const [k,g] of Object.entries(s.items))if(g){
   const u=v.items[k]
   assert.deepEqual(u,erwartet(g))
   for(const [key,n] of Object.entries(u.stock||{}))assert.equal(n,g.stock?.[key]??0)
  }
  if(op==='port'||op==='depot'){
   const id=op==='port'?'quad':'gatling'
   ;[v.items[id],v.w.slots[1]]=[v.w.slots[1],v.items[id]]
   assert.deepEqual(lesen(v).items,v.items)
   kaputt(v,x=>delete x.items[id])
  }
 }
 {
  const s=start('mp')
  const g=current(s.w)
  g.mag=17;alt.initialAmmo(g,'hard');g.stock.soft=3
  assert(alt.commitConfig(s.w,{...alt.config(g),akimbo:true},s.t,noop,'soft'))
  for(let n=0;n<390;n++){
   s.t+=dt;alt.updateWeapons(s,{},dt)
   if(![10,75,120,230,318].includes(n))continue
   const v=upgrade(s),a=v.w.install||v.w.reload,b=s.w.install||s.w.reload
   assert.deepEqual(current(v.w).stock,{...g.stock,fire:0,explosive:0,subsonic:0})
   assert.deepEqual(current(v.w).rounds,g.rounds)
   assert.deepEqual(current(v.w).leftRounds,g.leftRounds)
   if(b?.ammo){
    assert.deepEqual(a.ammo.stock,{...b.ammo.stock,fire:0,explosive:0,subsonic:0})
    kaputt(v,x=>delete (x.w.install||x.w.reload).ammo.stock.explosive)
    kaputt(s,x=>(x.w.install||x.w.reload).ammo.stock.fire=4)
   }
   for(let j=0;j<540&&(v.w.reload||v.w.install);j++){v.t+=dt;updateWeapons(v,{},dt)}
   assert(!v.w.reload&&!v.w.install&&lesen(v))
  }
  kaputt(s,x=>delete x.w.slots[1].stock.soft)
  kaputt(s,x=>x.w.slots[1].stock.explosive=0)
  for(const stand of [7,8])kaputt(s,x=>x.waffenstand=stand)
  const v=upgrade(s)
  kaputt(v,x=>delete x.w.slots[1].stock.fire)
  kaputt(v,x=>x.w.slots[1].stock.unbekannt=0)
 }
 {
  const s=start('mp')
  assert(alt.select(s.w,0,s.t))
  const e=s.enemies[0],g=alt.makeGun(alt.serviceGun(e,s))
  e.disarmed=true;e.disarmedAt=s.t
  e.drop={x:e.x,y:e.y,z:e.z,gun:g}
  const v=upgrade(s)
  assert.equal(v.w.outgoing.gun.stock.explosive,0)
  assert.equal(v.enemies[0].drop.gun.stock.explosive,0)
  delete e.drop;e.rearm={from:e.id,gun:g};e.ammo=g.mag
  assert.equal(upgrade(s).enemies[0].rearm.gun.stock.explosive,0)
 }
 for(const [load,oldDamage,damage] of [['normal',248,228],['hard',248,228],['fire',164,150],['explosive',79,73]]){
  const s=start('m82'),g=current(s.w),origin={x:s.p.x,y:s.p.y+1.4,z:s.p.z}
  const a={...g,origin,load,damage:oldDamage,range:145,serial:++s.w.serial},dir=[{x:0,y:0,z:-1}]
  alt.launchSalvo(s,a,dir)
  s.t+=dt;alt.fly(s,dt,noop)
  const v=upgrade(s),q=v.projectiles[0]
  assert.deepEqual(q,{...flug(s.projectiles[0]),legacy4:true})
  assert.equal(loadedSpec('m82',null,load).damage,damage)
  const neu=launchSalvo(v,{...a,damage,serial:++v.w.serial},dir)
  if(load==='explosive'){
   assert.equal(sprengprofil({...a,legacy4:q.legacy4}).fläche,73)
   assert.equal(sprengprofil({...a,legacy4:neu.legacy4}).fläche,68)
  }
  assert.deepEqual(lesen(v).projectiles,v.projectiles)
  const wert=(x,j,n)=>{const p=x.projectiles[j];p.damage=n;p.rays[0].damage=n}
  kaputt(s,x=>wert(x,0,damage))
  kaputt(v,x=>wert(x,0,damage))
  kaputt(v,x=>wert(x,1,oldDamage))
  kaputt(v,x=>{wert(x,1,oldDamage);x.projectiles[1].legacy4=true})
  kaputt(v,x=>delete x.flug4Bis)
  kaputt(v,x=>delete x.projectiles[0].legacy4)
 }
 {
  const s=start('double'),g=current(s.w),spec=alt.loadedSpec('double',null,'normal')
  alt.launchSalvo(s,{...g,origin:{x:s.p.x,y:s.p.y+1,z:s.p.z},alt:true,damage:spec.damage,
   range:spec.range,serial:++s.w.serial},Array(spec.pellets*2).fill({x:0,y:0,z:-1}))
  const v=upgrade(s)
  assert.equal(v.projectiles[0].rays.length,spec.pellets*2)
  kaputt(v,x=>delete x.projectiles[0].legacy4)
 }
 {
  const s=start('rocket'),g=current(s.w)
  g.mag=0;g.reserve=2
  alt.updateWeapons(s,{reload:true},dt)
  const {start:beginn,duration}=s.w.reload
  for(const phase of [.56,.6,.73,.75,.87]){
   while(s.t<beginn+phase*duration){s.t+=dt;alt.updateWeapons(s,{},dt)}
   const v=upgrade(s),u=current(v.w)
   assert.deepEqual([u.mag,u.reserve],phase<.74?[0,2]:[1,1])
   while(v.w.reload){v.t+=dt;updateWeapons(v,{},dt)}
   assert.deepEqual([u.mag,u.reserve],[1,1])
  }
 }
 {
  const s=start('rocket'),g=current(s.w)
  alt.launchBolt(s,{...g,range:110,damage:190,serial:++s.w.serial},
   {x:s.p.x,y:s.p.y+1,z:s.p.z},{x:s.p.x,y:s.p.y+1,z:s.p.z-4})
  s.t+=dt;alt.fly(s,dt,noop)
  const v=upgrade(s)
  assert.deepEqual(v.projectiles,s.projectiles.map(flug))
  kaputt(v,x=>x.projectiles[0].target={id:1,generation:0})
 }
}finally{
 if(!process.argv[2])rmSync(dir,{recursive:true,force:true})
}
for(let mask=0;mask<16;mask++){
 const s=newGame(false,'port'),g=s.items.quad
 g.tubes=Array.from({length:4},(_,i)=>!!(mask&1<<i))
 g.tube=Math.max(0,g.tubes.indexOf(true));g.mag=g.tubes.filter(Boolean).length
 assert.deepEqual(lesen(s).items.quad,g)
 kaputt(s,x=>x.items.quad.mag++)
 kaputt(s,x=>x.items.quad.tube=(g.tube+1)%4)
}
{
 const s=newGame(false,'depot'),g=s.items.gatling
 s.t=7;Object.assign(g,{spin:.5,phase:.75,rotorIndex:4,temp:.8,hot:true,thermalAt:6.98})
 const v=lesen(s)
 assert.deepEqual(v.items.gatling,{...g,spin:0})
 for(const [k,n] of Object.entries({temp:1.1,spin:-1,phase:2,rotorIndex:6,motor:1,thermalAt:9}))
  kaputt(s,x=>x.items.gatling[k]=n)
 kaputt(s,x=>x.items.gatling.temp=.35)
 kaputt(s,x=>x.w.slots[0].hot=true)
}
{
 const s=newGame(false,'tower'),e=s.enemies[0]
 s.t=5;s.w.lockOn={id:0,generation:0}
 const origin={x:s.p.x,y:s.p.y+1.5,z:s.p.z}
 Object.assign(e,{x:s.p.x+1,y:s.p.y,z:s.p.z-7})
 launchBolt(s,{...makeGun('quad'),damage:88,range:100,serial:++s.w.serial,
  tube:2,target:{id:0,generation:0}},origin,{...origin,z:origin.z-5})
 for(let i=0;i<6;i++){s.t+=dt;fly(s,dt,noop)}
 const v=lesen(s),q=s.projectiles[0]
 assert(q.target&&q.vx>0);assert(!v.w.lockOn)
 assert.deepEqual(v.projectiles,s.projectiles)
 for(const diff of [{range:100},{damage:89},{flight:1},{tube:4},{lost:.3},{lost:-1},{owner:'guard'},
    {x:q.x+2},{vx:-q.vz,vz:q.vx},{target:{id:0,generation:1}},{target:{id:999,generation:0}},{guided:false}])
  kaputt(s,x=>Object.assign(x.projectiles[0],diff))
 e.generation=1
 s.t+=dt;fly(s,dt,noop)
 assert.equal(q.target,null);assert.equal(q.lost,0)
 assert.deepEqual(lesen(s).projectiles,s.projectiles)
}
console.log('3e9acab · 12 Karten, Montage, Nachladen, Beute, Altsalven, 16 Rohrbelegungen, Zielverlust und Restwärme geprüft.')

// Referenzstand 2651977. Ein echter Schuss, Wechsel vor Kontakt und
// Kontrollpunkt nach einigen Weltschritten. Alter Pfeil kennt keinen Besitzer.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {fly,shot} from '../combat.js'
import {restore} from '../save.js'
import {select,makeGun,updateWeapons} from '../weapons.js'
import {validProjectiles} from '../flugbahn.js'
const dt=1/120
for(const [id,speed] of [['bow',52],['nail',69],['rivet',45]]){
 const s=newGame(),events=[],emit=e=>events.push(e)
 s.t=10;s.energy=0;s.flags.shot=s.flags.call=true;s.vanAt=0
 Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
 Object.assign(s.enemies[0],{x:17,z:55,yaw:Math.PI})
 const key=id
 if(s.items[key]){s.w.slots[1]=s.items[key];s.items[key]=null}
 else s.w.slots[1]=makeGun(id)
 s.w.slot=1;s.w.aim=1
 updateWeapons(s,{aim:true,pressed:true,fire:true},dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
 const q=s.projectiles[0]
 assert(q&&q.item===id&&q.owner==='player')
 assert(Math.abs(Math.hypot(q.vx,q.vz)-speed)<.2)
 assert.equal(s.enemies[0].hp,85)
 const input=JSON.stringify(q)
 select(s.w,'pistol',s.t)
 assert.equal(JSON.stringify(q),input)
 assert.equal(s.w.slot,0)
 for(let n=0;n<5;n++){s.t+=dt;fly(s,dt,emit)}
 assert.equal(s.stats.hits,0)
 const backup=structuredClone(q)
 for(const k of ['hand','fireMode','laser','optic','silencer','zoom','akimbo','variant','load','direction','setup','flight','age'])delete backup[k]
 if(id==='bow'){delete backup.owner;delete backup.range;delete backup.origin}
 const loaded=restore(JSON.stringify({...s,projectiles:[backup]}))
 assert(loaded,'Alter Stand mit '+id)
 for(const p of [s,loaded])for(let n=0;n<36;n++){p.t+=dt;fly(p,dt,emit)}
 assert.equal(s.projectiles.length,0)
 assert.equal(s.stats.hits,1)
 assert.deepEqual(s.stats,loaded.stats)
 assert.equal(s.enemies[0].hp,loaded.enemies[0].hp)
 if(id==='bow'){assert.equal(loaded.energy,0);assert.equal(s.energy,50)}
}
console.log('Falke, Locher und Nietwerk · Schuss, Wechsel im Flug und bisherige Zwischenstände geprüft.')

// Ohne Pfad entsteht die alte Form ausdrücklich aus einem historischen
// Schuss. --flammen <Ordner> lässt zusätzlich den Stand 3e9acab selbst
// schiessen, speichern und seine eigene Front validieren.
async function flameSave(folder){
 let old
 if(folder){
  const {pathToFileURL}=await import('node:url'),{resolve}=await import('node:path')
  const base=pathToFileURL(resolve(folder)+'/')
  const source=name=>import(new URL(name+'.js',base))
  const [mission,combat,weapons,save]=await Promise.all(['mission','combat','weapons','save'].map(source))
  old={...mission,...combat,...weapons,...save}
 }
 for(const alt of [false,true]){
  const api=old||{newGame,shot,fly,makeGun,updateWeapons},noop=()=>{}
  const s=api.newGame(false,'tower')
  s.t=s.uiTime=10;s.energy=0
  Object.assign(s.p,{x:29,z:45,yaw:0,pitch:-.08})
  Object.assign(s.enemies[0],{x:29,y:0,z:42.2})
  Object.assign(s.enemies[1],{x:29,y:0,z:40})
  s.startSide='pistol';s.startGuns=['flamer','pump']
  s.w.slots=[s.startSide,...s.startGuns].map(api.makeGun);s.w.slot=1
  s.w.slots[1].alt=alt
  while(!s.fireWaves?.length&&s.t<10.5){
   s.t+=dt;s.uiTime=s.t
   api.updateWeapons(s,{fire:true},dt,a=>{
    if(a.type==='shot')api.shot(s,old?a:{...a,damage:9},noop)
   })
   api.fly(s,dt,noop)
  }
  for(let n=0;n<11;n++){
   s.t+=dt;s.uiTime=s.t
   api.updateWeapons(s,{},dt,noop);api.fly(s,dt,noop)
  }
  const raw=JSON.stringify(s),q=s.fireWaves[0]
  assert.equal(q.damage,9);assert.equal(q.version,undefined);assert.deepEqual(q.hit,[0])
  if(old)assert(old.restore(raw,s.op))
  const loaded=restore(raw,s.op)
  assert(loaded);assert.deepEqual(loaded.fireWaves,s.fireWaves)
  for(const invalid of [0,8,10,11,90]){
   const bad=structuredClone(loaded);bad.fireWaves[0].damage=invalid
   assert(!validProjectiles(bad));assert(!restore(JSON.stringify(bad),s.op))
  }
  for(let n=0;n<15;n++){
   loaded.t+=dt;loaded.uiTime=loaded.t
   updateWeapons(loaded,{fire:true},dt,a=>{if(a.type==='shot')shot(loaded,a,noop)})
   fly(loaded,dt,noop)
  }
  assert.deepEqual(loaded.fireWaves.map(q=>q.damage),[9,12])
  assert.deepEqual(loaded.fireWaves[0].hit,[0,1])
  assert.deepEqual(loaded.enemies.slice(0,2).map(e=>e.hp),[76,76])
  const again=restore(JSON.stringify(loaded),s.op)
  assert(again);assert.deepEqual(again.fireWaves,loaded.fireWaves)
  for(const invalid of [8,9,10,11,99]){
   const bad=structuredClone(again);bad.fireWaves[1].damage=invalid
   assert(!validProjectiles(bad))
  }
  for(let n=0;n<19;n++){again.t+=dt;fly(again,dt,noop)}
  assert.deepEqual(again.enemies.slice(0,2).map(e=>e.hp),[64,64])
 }
 console.log('Bündel und Fächer · alte 9er-Front weitergeführt, neue 12er-Front gemeinsam geladen, je Ziel nur ein Kontakt.')
}
const checkOldFlames=process.argv[2]==='--flammen'
await flameSave(checkOldFlames?process.argv[3]:null)

// Optional mit dem unveränderten fehldruck/-Verzeichnis aus 7ea30e1.
// Die neue Stichprobenverteilung ist Absicht. Für den Vergleich der
// Trefferverarbeitung wird derselbe historische Abzug an beide übergeben.
if(process.argv[2]&&!checkOldFlames){
 const {pathToFileURL}=await import('node:url'),{resolve}=await import('node:path')
 const base=pathToFileURL(resolve(process.argv[2])+'/')
 const original=name=>import(new URL(name+'.js',base))
 const [mission,combat,weapons,save,profiles]=await Promise.all(['mission','combat','weapons','save','flugbahn'].map(original))
 const keys=['item','x','y','z','vx','vy','vz','origin','direction','hand','alt','owner','range','load','damage','variant','born','flight']
 const track=s=>s.projectiles.map(q=>keys.map(k=>q[k]))
 const result=s=>{
  const e=s.enemies[0]
  return [s.stats,s.energy,e.hp,e.zone,e.ko,e.stun,e.paintUntil,e.pinUntil,e.flashUntil,e.push,s.beacon,s.p.hp,s.p.armor]
 }
 const collector=out=>a=>{
  if(a.type!=='shot'&&a.type!=='case'&&a.type!=='action'){
   const {ruhig,...contact}=a
   out.push(structuredClone(contact))
  }
 }
 const ids=Object.keys(weapons.GUNS).filter(id=>!['bar','baton','dual'].includes(id))
 let shots=0,checkpoints=0
 for(const id of ids)for(const alt of ['flare','paint','air','rivet','nail'].includes(id)?[false,true]:[false]){
  const s=mission.newGame(false,'tower'),side=['pistol','compact','revolver','taser'].includes(id)
  assert.equal(s.waffenstand,2)
  s.t=s.uiTime=5
  Object.assign(s.p,{pitch:-.067})
  Object.assign(s.enemies[0],{x:29,z:38,yaw:Math.PI})
  s.startSide=side?id:'pistol'
  s.startGuns=[side?'mp':id,id==='pump'?'mp5':'pump']
  s.w.slots=[s.startSide,...s.startGuns].map(weapons.makeGun)
  s.w.slot=side?0:1;s.w.aim=1
  weapons.current(s.w).alt=alt
  const raw=JSON.stringify(s),now=restore(raw,s.op)
  assert(save.restore(raw,s.op)&&now,id+' Bestand')
  const before=[],after=[],continued=[],fromOld=collector(before),fromNew=collector(after),fromSave=collector(continued)
  weapons.updateWeapons(s,{fire:true,pressed:true,aim:true},dt,a=>{
   if(a.type!=='shot')return
   assert.equal(a.alt,alt)
   combat.shot(s,a,fromOld)
   if(!['paint','air'].includes(id))shot(now,structuredClone(a),fromNew)
   shots++
  })
  assert.equal(s.stats.shots,1)
  const flies=profiles.flightItem(id)&&!(id==='air'&&alt)
  assert.equal(s.projectiles.length,+flies)
  if(['paint','air'].includes(id)){
   const migrated=restore(JSON.stringify(s),s.op)
   assert(migrated);assert(!migrated.projectiles.length)
   assert(migrated.w.slots.every(g=>!g||g.id!==id))
   if(flies)checkpoints++
   continue
  }
  assert.deepEqual(track(now),track(s),id+' Richtung und Ursprung')
  let checkpoint,offset
  for(let n=1;n<=480&&s.projectiles.length;n++){
   s.t+=dt;s.uiTime=s.t;now.t+=dt;now.uiTime=now.t
   combat.fly(s,dt,fromOld);fly(now,dt,fromNew)
   assert.deepEqual(track(now),track(s),id+' Flug bei Takt '+n)
   if(n===3){
    const saved=JSON.stringify(s)
    assert(save.restore(saved,s.op),id+' im Original laden')
    checkpoint=restore(saved,s.op);offset=before.length
    assert(checkpoint,id+' laufenden Flug aufrüsten')
    checkpoints++
   }else if(checkpoint){
    checkpoint.t+=dt;fly(checkpoint,dt,fromSave)
   }
   if(checkpoint)assert.deepEqual(track(checkpoint),track(s),id+' nach Fortsetzen')
  }
  assert.equal(s.projectiles.length,0)
  assert.deepEqual(result(now),result(s),id+' Wirkung')
  assert.deepEqual(after,before,id+' Ereignisfolge')
  if(flies){
   assert(checkpoint)
   assert.deepEqual(result(checkpoint),result(s),id+' Wirkung nach Laden')
   assert.deepEqual(continued,before.slice(offset),id+' Ereignisse nach Laden')
  }
 }
 assert.equal(shots,30);assert.equal(checkpoints,13)
 console.log('7ea30e1 · 30 frühere Abzüge, 13 Flugzustände inklusive drei ausgemusterter Geschosse bei der Übernahme geprüft.')
}

// Die Spieluhr läuft mit 120 Hz. Die zweite Hand, Reserven und belegte
// Rohre werden über den produktiven Lade- und Speicherpfad geprüft.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {commitConfig,current,makeGun,updateWeapons,GUNS,cartridge,cancelReload} from '../weapons.js'
import {config} from '../ausruestung.js'
import {loadTypes,validAmmo,initialAmmo,roundsOf,reserveOf} from '../munition.js'
import {shot,fly,fireBack,injure} from '../combat.js'
import {lesen as schweizerStand} from '../swiss-lauf.js'
import {achse} from '../swiss-fuhrpark.js'
import {abfahrt,konvoiSchritt} from '../swiss-konvoi.js'
import {validProjectiles} from '../flugbahn.js'
import {spezialKontakt} from '../arsenal-wirkung.js'
import {suchbar,einholen} from '../arsenal-ladung.js'
import {sprengprofil} from '../ladungsprofile.js'
import {panzerwirkung} from '../swiss-panzerwirkung.js'
import {smokeFree} from '../space.js'
const dt=1/120,stumm=()=>{}
let stände=0
function hof(id){
 const s=newGame(),w=s.w
 s.t=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 s.plus=true;s.startGuns=[id,'pump'];s.startSide='pistol'
 w.slots=[s.startSide,...s.startGuns].map(makeGun);w.slot=1
 const g=current(w),events=[],e=s.enemies[0]
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:-.1})
 Object.assign(e,{x:17,y:0,z:58,yaw:Math.PI})
 const emit=a=>events.push(a)
 const tick=(n=1,i={})=>{
  for(let j=0;j<n;j++){
   s.t+=dt
   updateWeapons(s,i,dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
   fly(s,dt,emit)
   assert(validProjectiles(s),id+' Flug '+JSON.stringify(s.projectiles[0]??s.fireWaves?.[0]))
  }
 }
 const lesen=()=>{
  const kopie=restore(JSON.stringify(s),s.op)
  assert(kopie,id+' Sicherung bei '+s.t+' '+JSON.stringify(w.reload??w.install??g))
  assert.deepEqual(current(kopie.w),g)
  assert.deepEqual(kopie.w.underStock,w.underStock)
  assert.deepEqual(kopie.harpunen,s.harpunen)
  assert.deepEqual(kopie.projectiles,s.projectiles)
  stände++
  return kopie
 }
 const feuer=()=>tick(1,{fire:true,pressed:true})
 function fertig(prüfen=false){
  for(let j=0;j<700&&(w.reload||w.install||w.switchUnder||w.queuedReload||s.t<w.ready);j++){
   if(prüfen&&j%31===0)lesen()
   tick()
  }
  assert(!w.reload&&!w.install&&!w.switchUnder&&!w.queuedReload&&s.t>=w.ready)
  if(prüfen)lesen()
 }
 function wechsel(k,teile={},prüfen=false){
  assert(commitConfig(w,{...config(g),...teile},s.t,emit,k),id+' / '+k+' '+JSON.stringify(teile))
  fertig(prüfen)
 }
 return {s,w,g,e,tick,lesen,feuer,fertig,wechsel,events,schuesse:()=>events.filter(q=>q.type==='shot')}
}
for(const id of Object.keys(GUNS)){
 for(const k of loadTypes(id)){
  const g=makeGun(id)
  initialAmmo(g,k)
  assert(validAmmo(g),id+' '+k)
  if(id==='quad'){
   assert.equal(suchbar(g),!['smoke','signal'].includes(k))
   assert.equal(g.tubes.filter(Boolean).length,g.mag)
  }
 }
}
for(const [id,normal,stark] of [['nail',68,145],['rivet',125,265]]){
 for(const n of [1,2,3]){
  const {g,feuer,schuesse,lesen}=hof(id)
  g.alt=n!==3;g.mag=n
  feuer()
  const [q]=schuesse()
  assert.equal(q.damage,n===2?stark:normal)
  assert.equal(g.mag,n===3?2:0)
  assert.equal(q.alt,n===2)
  lesen()
 }
}
for(const id of ['nail','rivet','bow','gl','sechser','rocket','quad','flare','harpoon'])for(const k of loadTypes(id)){
 const {g,s,w,wechsel,feuer,tick,schuesse,lesen,events}=hof(id)
 if(k!=='normal')wechsel(k,{},id==='quad'||id==='sechser')
 assert.equal(cartridge(w,g),k)
 const n=g.mag
 feuer()
 assert.equal(schuesse()[0]?.load,k,id+' '+k)
 assert.equal(g.mag,n-1)
 lesen()
 if(id==='quad'&&['smoke','signal'].includes(k)){
  const ungültig=structuredClone(s)
  ungültig.projectiles[0].guided=true
  ungültig.projectiles[0].target={id:0,generation:0}
  assert(!validProjectiles(ungültig))
 }
 if(k==='marker')s.enemies[0].hp=1000
 tick(98)
 if(['smoke','emp','signal','buoy'].includes(k))assert(!events.some(e=>e.type==='boom'))
 if(k==='smoke'){
  const cloud=s.clouds.find(c=>c.rauch)
  assert(cloud,id+' Rauch')
  assert(!smokeFree(s,{...cloud,x:cloud.x-5},{...cloud,x:cloud.x+5}))
 }
 if(k==='signal')assert(s.beacon?.until>s.t,id+' Licht')
 if(k==='impulse')assert.equal(schuesse()[0].damage,37)
 if(k==='marker')assert(s.enemies[0].markUntil>s.t,id+' Ortung')
}
{
 const {w,s,g,wechsel,feuer,tick,lesen}=hof('quad')
 g.seek=true;w.lockOn={id:0,generation:0,elapsed:.6}
 wechsel('smoke',{},true)
 assert(!g.seek&&!w.lockOn&&!w.lostAt)
 tick(1,{alt:true});assert(!g.seek)
 feuer();tick(60);assert.equal(g.tube,1)
 assert.deepEqual(g.tubes,[false,true,true,true])
 const alt=reserveOf(g,'smoke')+g.mag
 wechsel('emp',{},true)
 assert.equal(reserveOf(g,'smoke')+g.mag,alt)
 assert.deepEqual(roundsOf(g),Array(4).fill('emp'))
 assert.equal(g.tube,0)
 tick(1,{alt:true});assert(g.seek)
 tick(1,{alt:true});assert(!g.seek)
 feuer();tick(48);lesen()
 wechsel('normal',{},true)
 assert.deepEqual(roundsOf(g),Array(4).fill('normal'))
 assert.equal(g.reserve,2)
 const falsch=structuredClone(s)
 current(falsch.w).rounds=['normal','armor','normal','normal']
 assert(!restore(JSON.stringify(falsch),s.op))
}
{
 const {s,g,w,wechsel,tick,fertig}=hof('quad')
 wechsel('signal')
 const vorher=structuredClone(g)
 assert(commitConfig(w,config(g),s.t,stumm,'armor'))
 tick(100)
 cancelReload(w)
 assert.deepEqual(g.tubes,vorher.tubes)
 assert.deepEqual(g.stock,vorher.stock)
 assert.deepEqual(g.rounds,vorher.rounds)
 assert(!suchbar(g))
 tick(1,{reload:true})
 fertig()
 assert(suchbar(g))
 assert.deepEqual(roundsOf(g),Array(4).fill('armor'))
}
for(const id of ['carbine','akm','sg550','scar','g36c']){
 const {g,s,w,tick,fertig,wechsel,lesen,schuesse}=hof(id)
 wechsel(undefined,{support:'flamme'},true)
 assert.equal(g.under.rounds.length,24)
 assert.equal(w.underStock.gel.normal,24)
 tick(1,{under:true});fertig(true)
 const haupt=g.mag
 tick(37,{fire:true})
 const n=schuesse().length
 assert(n>=3&&schuesse().every(q=>q.id==='flamme'&&!q.alt&&q.range===8))
 assert.equal(g.mag,haupt)
 assert.equal(g.under.rounds.length,24-n)
 assert(s.fireWaves?.length)
 lesen()
 tick(50)
 tick(1,{reload:true});tick(75);lesen()
 cancelReload(w,s.t)
 assert.equal(g.under.rounds.length,24-n)
 tick(100);tick(1,{reload:true});fertig(true)
 assert.equal(g.under.rounds.length,24)
 tick(1,{under:true});fertig()
 wechsel(undefined,{support:'none'})
 assert.equal(w.underStock.gel.normal,48-n)
 assert(!g.under)
 const falsch=structuredClone(s)
 falsch.w.underStock.gel.normal=49
 assert(!restore(JSON.stringify(falsch),s.op))
}
{
 const {g,s,w,wechsel,feuer,tick,lesen}=hof('harpoon')
 s.p.pitch=-.66
 wechsel('reel')
 const vorher=reserveOf(g,'reel')
 feuer();tick(125)
 assert.equal(s.harpunen?.length,1)
 const doppelt=structuredClone(s)
 doppelt.harpunen.push({...doppelt.harpunen[0]})
 assert(!validProjectiles(doppelt))
 lesen()
 tick(1,{alt:true})
 assert.equal(reserveOf(g,'reel'),vorher+1)
 assert(!s.harpunen)
 assert(!einholen(s,stumm))
 assert.equal(reserveOf(g,'reel'),vorher+1)
 lesen()
}
{
 const v={kind:'tank',hp:350,schuetze:1,id:'z'}
 const s={t:15,sw:{konvoi:[v],n:11}}
 const hit={at:{x:0,y:0,z:0},body:{fahrzeug:'z'}}
 assert(spezialKontakt(s,hit,{load:'emp'},stumm))
 assert.equal(v.laden,19);assert.equal(v.hp,350);assert(!v.waffenausfall)
 for(const id of ['rocket','quad']){
  const normal=sprengprofil({id}),panzer=sprengprofil({id,load:'armor'})
  assert(panzer.radius<normal.radius)
  assert(panzerwirkung(v,panzer.fläche,id,false,{load:'armor'}).wert>normal.fläche)
  assert(panzerwirkung(v,panzer.fläche,id,false,{load:'armor',druck:true}).wert<normal.fläche)
 }
 spezialKontakt(s,{at:{x:-180,y:0,z:70},body:{floor:true}},{load:'buoy'},stumm)
 assert(s.beacon?.boje&&s.beacon.until===22)
}
// Die Uhr läuft auch im wiederhergestellten Konvoi. Die ausgestattete
// Gegenstelle bleibt beweglich und feuert nach der Sperre selbständig weiter.
{
 const s=newGame(false,'swiss11')
 s.difficulty='normal'
 const v=s.sw.konvoi.find(v=>v.kind==='tank')
 abfahrt(s,v,stumm)
 spezialKontakt(s,{at:v,body:{fahrzeug:v.id}},{load:'emp'},stumm)
 const neu=schweizerStand(JSON.stringify(s))
 assert(neu,'EMP im Kontrollpunkt')
 const tank=neu.sw.konvoi.find(q=>q.id===v.id)
 assert.equal(tank.laden,s.t+4)
 assert.equal(tank.hp,v.hp)
 const falsch=structuredClone(neu)
 falsch.sw.konvoi.find(q=>q.id===v.id).empBis+=40
 assert(!schweizerStand(JSON.stringify(falsch)))
 Object.assign(tank,{x:-170,y:0,z:-300,yaw:0,turret:0,antriebsausfall:true,speed:0})
 neu.sw.konvoi=[tank]
 Object.assign(neu.p,achse(tank,0,-35))
 const salven=[]
 for(let j=0;j<840;j++){
  neu.t+=dt
  konvoiSchritt(neu,dt,a=>{if(a.type==='hostile')salven.push(neu.t)},injure,fireBack)
  if(neu.t<tank.empBis)assert.equal(salven.length,0)
 }
 assert(salven.length>0,'Bordschutz wird nach vier Sekunden aufgehoben')
}
{
 const {s,g,wechsel,lesen,schuesse,tick,feuer}=hof('sechser')
 wechsel('smoke')
 const vor=g.chamber
 assert.equal(g.chamberLoads[vor],'smoke')
 tick(1,{alt:true,fire:true,pressed:true})
 assert.equal(g.mag,6)
 assert.equal(schuesse().length,0)
 assert.equal(g.chamber,(vor+1)%6)
 lesen()
 tick(30)
 feuer()
 assert.equal(g.mag,5)
 assert.equal(schuesse().length,1)
 assert.equal(schuesse()[0].load,'normal')
 assert.equal(g.chamberLoads[vor],'smoke')
 assert(s.projectiles.length)
 lesen()
}
{
 const {s,e,tick,schuesse}=hof('nail')
 e.hp=10000
 tick(55,{fire:true})
 assert(schuesse().length===3)
 assert(e.pinUntil>s.t&&e.stun>=e.pinUntil)
 tick(58)
 assert(e.pinUntil<=s.t)
}
console.log('Arsenal · 47 Profile, Spezialladungen, Vierdruck, freie Harpune, fünf Unterläufe und',stände,'Speicherproben bestanden.')

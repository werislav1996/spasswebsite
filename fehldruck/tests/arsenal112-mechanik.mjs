// Spieluhr, Auftrag, Waffentausch und Kontrollpunkt bleiben beim Test aktiv.
import assert from 'node:assert/strict'
import {neu12 as neu112} from './arsenal112-liste.mjs'
import {config,setConfig,fitsSlot,groups} from '../ausruestung.js'
import {makeGun,updateWeapons,current,capacity,commitConfig,cartridge,transfer,weaponSpec,applyDefault,muzzle} from '../weapons.js'
import {setRounds,loadTypes,roundsOf,initialAmmo,neueSorte33} from '../munition.js'
import {pruefeWaffe,pruefeMontage} from '../waffen-bestand.js'
import {validProjectiles,bulletSpeed} from '../flugbahn.js'
import {panzerwirkung} from '../swiss-panzerwirkung.js'
import {gyroFaktor,gyroTempo,gyroWeg} from '../arsenal112-mechanik.js'
import {injure,fly,shot} from '../combat.js'
import {newGame,step} from '../mission.js'
import {restore} from '../save.js'

const dt=1/120
let staende=0
function spiel(id){
 const s=newGame(false,'tower'),w=s.w
 s.t=s.uiTime=5
 s.startSide=fitsSlot(id,0)?id:'pistol'
 s.startGuns=[s.startSide===id?'mp':id,'pump']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 w.slot=s.startSide===id?0:1
 const g=current(w),alle=[],emit=a=>alle.push(a)
 function tick(i={},d=dt){
  s.t+=d;s.uiTime=s.t
  updateWeapons(s,i,d,emit)
 }
 const ereignis=k=>alle.filter(a=>a.type===k)
 function speichern(){
  const ort=id+' bei '+s.t+' / '+w.reload?.at+' '+g.selected
  assert(pruefeWaffe(g,s,w.slot),'Waffe '+ort)
  assert(pruefeMontage(s),'Montage '+ort)
  assert(validProjectiles(s),'Flug '+ort)
  const kopie=restore(JSON.stringify(s),s.op)
  assert(kopie,'Kontrollpunkt '+ort)
  assert.deepEqual(current(kopie.w),g)
  assert.deepEqual(kopie.w.reload,w.reload)
  staende++
 }
 function laden(){
  tick({reload:true})
  const r=w.reload
  assert(r,id+' laden')
  speichern()
  for(const [t] of r.marks){
   tick({},Math.max(0,r.start+t+.000001-s.t))
   speichern()
  }
  assert.equal(w.reload,null)
 }
 return {s,w,g,tick,speichern,laden,ereignis,emit}
}
assert.equal(neu112.length,12)
// 3.2b kann auch mitten in einer Sonderladung gespeichert worden sein.
// Beim ersten Laden wird nur das fehlende Fach leer ergänzt.
for(const id of neu112){
 const neu=neueSorte33(id)
 if(!neu)continue
 const {s,w,g,tick}=spiel(id)
 g.selected=loadTypes(id)[2]
 setRounds(g,[])
 tick({reload:true})
 assert(w.reload?.ammo,id)
 g.baureihe=4
 delete g.stock[neu]
 delete w.reload.ammo.stock[neu]
 const vorher=structuredClone(g.stock)
 const neuGeladen=restore(JSON.stringify(s),s.op)
 assert(neuGeladen,id+' 3.2b')
 const kopie=current(neuGeladen.w)
 assert.deepEqual(kopie.stock,{...vorher,[neu]:0})
 assert.deepEqual(neuGeladen.w.reload.ammo.stock,kopie.stock)
 assert.deepEqual(current(restore(JSON.stringify(neuGeladen),s.op).w),kopie)
 delete g.stock[g.selected]
 assert.equal(restore(JSON.stringify(s),s.op),null,id+' unvollständiger Altbestand')
}
for(const id of neu112){
 const {s,w,g,tick,speichern,laden,ereignis}=spiel(id)
 const preis=id==='tkb059'?3:1
 speichern()
 tick({pressed:true})
 assert.equal(ereignis('shot').length,1,id)
 assert.equal(g.mag,capacity(g)-preis,id)
 speichern()
 tick({},1.5)
 laden()
 assert.equal(g.mag,capacity(g),id)
 assert.equal(g.spent,0)
 assert.equal(ereignis('case').length,['piat','gyrojet','f2000'].includes(id)?0:preis,id)
 tick({inspect:true})
 assert(w.inspect,id)
 speichern()
 tick({},3)
 const angebot=groups(g).find(r=>r.key==='magazine')
 for(const {value:magazine,disabled} of angebot?.options??[{value:'standard'}]){
  if(disabled)continue
  assert(commitConfig(w,{...config(g),magazine},s.t,()=>{}),id+' '+magazine)
  tick({},2)
  setRounds(g,[])
  g.reserve=capacity(g)
  laden()
  assert.equal(g.mag,capacity(g))
  assert.equal(g.reserve,0)
 }
}

// Jede Sorte muss sich als Startvorgabe, nach dem Abschuss und
// mitten im Nachladen wiederherstellen lassen.
let sorten=0
for(const id of neu112)for(const k of loadTypes(id)){
 const {s,w,g,tick,ereignis,speichern}=spiel(id)
 w.mods={[id]:{load:k}}
 applyDefault(w,g)
 assert.equal(cartridge(w,g),k)
 speichern()
 tick({pressed:true})
 const a=ereignis('shot')[0]
 assert.equal(a?.load,k,id+' '+k)
 speichern()
 tick({},1.55)
 tick({reload:true})
 if(w.reload){
  tick({},w.reload.duration*.7)
  speichern()
 }
 sorten++
}

for(const id of ['cop357','martini','gm94','lemat','neostead','piat']){
 const {g,w,tick,speichern,ereignis}=spiel(id)
 setRounds(g,[])
 if(id==='lemat'||id==='cop357'||id==='martini')g.spent=capacity(g)
 tick({reload:true})
 const t=w.reload.marks.find(m=>m[1]==='shell')[0]
 tick({},t+.001)
 assert.equal(g.mag,1,id)
 assert.equal(g.spent,0)
 speichern()
 tick({pressed:true})
 assert.equal(w.reload,null,id)
 tick({},.322)
 assert.equal(ereignis('shot').length,1,id)
 assert.equal(g.mag,0)
 speichern()
}
{
 const {g,tick,ereignis}=spiel('cop357')
 const quelle=[]
 for(let j=3;j>=0;j--){
  tick({pressed:true})
  const a=ereignis('shot').at(-1)
  assert.equal(a.fromChamber,j)
  quelle.push(a.origin)
  tick({},.51)
 }
 assert.equal(new Set(quelle.map(q=>q.x)).size,2)
 assert.equal(new Set(quelle.map(q=>q.y)).size,2)
}
{
 const {s,w,g,tick,ereignis,laden,speichern}=spiel('lemat')
 setRounds(g,[])
 g.spent=9
 tick({alt:true});tick({},.16)
 assert(g.alt)
 const start=g.schrotReserve
 tick({pressed:true})
 assert.equal(g.mag,0)
 assert.equal(g.spent,9)
 assert.equal(g.schrot,0)
 assert.equal(ereignis('shot')[0].pellets,8)
 tick({},.7);speichern()
 laden()
 assert.equal(g.schrot,1)
 assert.equal(g.schrotReserve,start-1)
 assert.equal(g.spent,9)
 tick({alt:true});tick({},.16)
 laden()
 assert.equal(g.mag,9)
 const beute=makeGun('lemat')
 const n=transfer(w,g,beute,true),vor=beute.schrotReserve+beute.schrot+g.schrotReserve
 assert.equal(transfer(w,g,beute),n)
 assert.equal(beute.schrotReserve+beute.schrot+g.schrotReserve,vor)
 speichern()
 assert(!pruefeWaffe({...g,schrot:2},s))
 assert(!pruefeWaffe({...g,schrotReserve:9},s))
}
{
 const {s,w,g,tick,laden,speichern,ereignis}=spiel('neostead')
 setRounds(g,[])
 tick({alt:true});tick({},.16)
 assert(g.alt)
 g.stock.slug=8
 const total=g.reserve+g.stock.slug
 laden()
 const erwartet=Array.from({length:capacity(g)},(_,i)=>i%2?'normal':'slug')
 assert.deepEqual(roundsOf(g),erwartet)
 tick({reload:true})
 assert.equal(w.reload,null)
 assert.deepEqual(roundsOf(g),erwartet)
 assert.equal(g.reserve+g.stock.slug+g.mag,total)
 for(let i=0;i<4;i++){
  assert.equal(cartridge(w,g),erwartet[i])
  tick({pressed:true});tick({},1)
  assert.equal(ereignis('shot').at(-1).load,erwartet[i])
 }
 speichern()
 laden()
 assert.deepEqual(roundsOf(g),erwartet)
 assert.equal(g.stock.slug,0)
 // Fehlt die zweite Sorte, wird nur vorhandene Munition verbucht.
 tick({pressed:true});tick({},1)
 laden()
 assert.equal(roundsOf(g).filter(k=>k==='slug').length,5)
 assert.equal(g.mag+g.reserve+g.stock.slug,total-5)
 // Auch nur der zweite Vorrat darf in die freien Plätze nachrücken.
 g.stock.slug=3;g.reserve=0
 tick({pressed:true});tick({},1)
 laden()
 assert.equal(g.stock.slug,2)
 assert.equal(cartridge(w,g),'slug')
}
{
 const {s,w,g,tick,speichern,ereignis}=spiel('tkb059')
 tick({pressed:true});tick({},.11)
 assert.equal(g.mag,42)
 assert.equal(ereignis('case').length,3)
 assert.equal(ereignis('shot')[0].pellets,3)
 setRounds(g,['normal','normal'])
 tick({},.4);tick({pressed:true})
 assert.equal(g.mag,2)
 assert(w.reload)
 assert.equal(ereignis('shot').length,1)
 speichern()
}
{
 const {s,w,g,tick,speichern,ereignis}=spiel('f2000')
 assert(!pruefeWaffe({...g,kanal:1},s))
 s.p.lean=-.23
 const links=muzzle(s)
 s.p.lean=.23
 assert(muzzle(s).x-links.x>.76)
 s.p.lean=0
 for(let i=1;i<=4;i++){
  tick({pressed:true});tick({},.18)
  assert.equal(g.kanal,i%4)
  assert.equal(ereignis('case').length,i===4?4:0)
  speichern()
 }
 setRounds(g,['normal','normal'])
 tick({pressed:true});tick({},.18)
 tick({pressed:true});tick({},.18)
 assert.equal(ereignis('case').length,6)
 assert.equal(g.kanal,0)
 speichern()
}
{
 const {g,w,tick}=spiel('fg42')
 const einzel=weaponSpec(w,g)
 tick({alt:true});tick({},.15)
 assert.equal(g.fireMode,'auto')
 assert(weaponSpec(w,g).spread>einzel.spread)
}

{
 function verlust(distance){
  const {s,w,g,emit}=spiel('ash12')
  const e=s.enemies[0],hp=e.hp
  injure(s,e,weaponSpec(w,g).damage,{x:e.x,y:e.y+1,z:e.z},g.id,emit,{owner:'player',direct:true,distance})
  return hp-e.hp
 }
 assert(verlust(5)>verlust(26)&&verlust(26)>verlust(45))
}

// Die Mündungen müssen auch nach dem Speichern im Fokus getrennt
// bleiben. Ein kurzer oder langer Lauf verändert die Restreichweite.
let fluege=0
for(const id of neu112)for(const k of loadTypes(id))for(const barrel of ['standard','short','long']){
 const {s,g,ereignis,speichern,emit}=spiel(id)
 if(!groups(g).find(r=>r.key==='barrel')?.options.some(o=>o.value===barrel&&!o.disabled)&&barrel!=='standard')continue
 setConfig(g,{...config(g),barrel})
 initialAmmo(g,k)
 step(s,{slowPress:true},dt)
 step(s,{fire:true,pressed:true},dt,emit)
 step(s,{},dt,emit)
 const a=ereignis('shot')[0]
 assert.equal(s.projectiles.length,1,id+' '+barrel+' '+k)
 const q=s.projectiles[0]
 if(id==='tkb059'){
  assert.equal(q.rays.length,3)
  const start=(i,k)=>q.rays[i][k]-q.age*bulletSpeed*q.rays[i].direction[k]
  assert(Math.abs(Math.hypot(start(2,'x')-start(0,'x'),start(2,'z')-start(0,'z'))-.05)<1e-7)
 }
 for(let i=0;i<2;i++)step(s,{},dt,emit)
 speichern()
 if(id==='gyrojet'){
  const tempo=Math.hypot(q.vx,q.vy,q.vz)
  assert(Math.abs(tempo-gyroTempo(q.age))<1e-8)
  assert(Math.abs(a.range-q.range-gyroWeg(q.age))<1e-8)
  q.vz*=1.1;assert(!validProjectiles(s))
 }
 fluege++
}
{
 const {s,g,speichern,emit}=spiel('lemat')
 g.alt=true
 step(s,{slowPress:true},dt)
 step(s,{fire:true,pressed:true},dt,emit)
 step(s,{},dt,emit)
 speichern()
 const q=s.projectiles[0]
 assert.equal(q.rays.length,8)
 q.alt=false;assert(!validProjectiles(s))
}
// Auf der gleichen Bahn wie im Flugbahntest nach dem Einschlag speichern.
// Rauch, Signal, Gas, EMP und Blitz müssen ihre eigene Wirkung auslösen.
for(const id of neu112)for(const k of loadTypes(id)){
 const {s,w,g,speichern,emit,ereignis}=spiel(id)
 w.aim=1
 initialAmmo(g,k)
 Object.assign(s.p,{pitch:-.066,yaw:0})
 Object.assign(s.enemies[0],{x:29,z:37,yaw:Math.PI})
 updateWeapons(s,{fire:true,pressed:true,aim:true},dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
 for(let j=0;j<600&&s.projectiles.length;j++){
  s.t+=dt;s.uiTime=s.t;fly(s,dt,emit)
 }
 assert.equal(s.projectiles.length,0,id+' '+k)
 speichern()
 const e=s.enemies[0]
 if(k==='gas')assert(s.fireZones.some(z=>z.kind==='gas'))
 else if(k==='signal')assert(s.beacon.until>s.t)
 else if(k==='smoke')assert(s.clouds.some(z=>z.rauch))
 else if(k==='emp')assert(ereignis('ladung').some(a=>a.load==='emp'))
 else if(k==='flash')assert(e.flashUntil>s.t)
 else assert(e.hp<85,id+' '+k)
}
assert(gyroFaktor(2)<gyroFaktor(16)&&gyroFaktor(16)<gyroFaktor(30))
assert(panzerwirkung({},195,'piat',false,{load:'armor'}).wert>panzerwirkung({},295,'piat',false,{load:'normal'}).wert)
console.log('12 Modelle,',sorten,'Ladungen,',staende,'gesicherte Spielzustände,',fluege,'Flugproben')

// Reale Ladungen, Eingaben und Kontakte. Die Stahlwand steht acht Meter
// vor der Augenposition, die Mündungen ragen unterschiedlich weit vor.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {papierSchuss} from '../zielbild.js'
import {sprengprofil} from '../ladungsprofile.js'
import {newGame,step} from '../mission.js'
import {shot,fly,shotNoise} from '../combat.js'
import {current,makeGun,loadedSpec,updateWeapons} from '../weapons.js'
import {config,setConfig} from '../ausruestung.js'
import {setRounds,modul} from '../munition.js'
import {neuesModul} from '../unterlauf.js'
import {richtungen} from '../streuung.js'
import {vec,wall,eyes} from '../space.js'
import {validProjectiles} from '../flugbahn.js'
import {restore} from '../save.js'
import {focusTick} from '../fokus.js'
const dt=1/120,noop=()=>{}
function scene(id,loads=['explosive'],focus=false){
 const s=newGame(),w=s.w
 s.t=s.uiTime=10;s.flags.shot=s.flags.call=true;s.vanAt=0
 s.plus=true;s.startGuns=[modul(id)?'sg550':id,'lever'];s.startSide='pistol'
 w.slots=['pistol',...s.startGuns].map(makeGun);w.slot=1
 const g=current(w),events=[],emit=q=>events.push(q)
 Object.assign(s.p,{x:29,y:0,z:74.2,yaw:0,pitch:0})
 if(focus)step(s,{slowPress:true},dt,emit)
 if(focus)assert(focusTick(s))
 if(modul(id)){
  setConfig(g,{...config(g),support:id,muzzle:'suppressor',fireMode:'burst'})
  g.under={...neuesModul(),active:true,rounds:loads.slice(),selected:loads[0]}
  const bank=w.underStock[id==='werfer'?'granaten':'schrot']
  for(const k of loads)bank[k]--
 }else{
  if(id==='double')setConfig(g,{...config(g),fireMode:loads.length===2?'both':'single'})
  setRounds(g,loads.slice())
  g.selected=loads[0]
 }
 w.aim=1
 const fire=()=>updateWeapons(s,{fire:true,pressed:true,aim:true},dt,e=>e.type==='shot'?shot(s,e,emit):emit(e))
 return {s,g,fire,emit,events}
}
function move(s,n,emit=noop){for(let i=0;i<n;i++){s.t+=dt;fly(s,dt,emit)}}

const liste=(events,k)=>events.filter(q=>q.type===k)
function weiter(s,n,emit=noop){for(let i=0;i<n;i++)step(s,{},dt,emit)}
const nah=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' ≠ '+b)
const muster=[
 ['pump',['explosive'],[10],10],
 ['rotation',['explosive'],[9],9],
 ['double',['explosive'],[9],9],
 ['double',['explosive','explosive'],[9,9],18],
 ['double',['slug','explosive'],[1,9],9],
 ['repetier',['explosive'],[7],7],
 ['automatik',['explosive'],[6],6],
 ['pump',['slug'],[1],0]
]
const punkte=events=>liste(events,'boom').map(q=>[q.serial,q.index,q.pos.x,q.pos.y,q.pos.z]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
function nachladen(s){
 const snap=restore(JSON.stringify(s))
 assert(snap,'Speichern und Laden während des Fluges')
 assert.deepEqual(snap.projectiles,s.projectiles)
 return snap
}
for(const [id,loads,anzahl,det] of muster){
 let soll
 for(const slow of [false,true]){
  const {s,g,fire,events,emit}=scene(id,loads,slow)
  nah(wall(s,eyes(s.p),vec(0),10).d,8)
  const main=g.mag,vor=g.under?.rounds.length??main
  fire()
  assert.equal(vor-(g.under?.rounds.length??g.mag),loads.length)
  if(g.under)assert.equal(g.mag,main)
  const shots=liste(events,'shot')
  assert.equal(s.stats.shots,loads.length)
  assert.deepEqual(shots.map(a=>a.pellets),anzahl)
  assert.equal(new Set(shots.map(a=>a.serial)).size,loads.length)
  if(loads.length===2){
   assert.equal(shots[0].serialPair,shots[1].serialPair)
   assert.deepEqual(shots.map(a=>a.lauf),[0,1])
  }
  s.papier={serie:[]}
  for(const a of shots){
   assert.equal(richtungen(a).length,a.pellets)
   assert.equal(new Set(richtungen(a).map(q=>JSON.stringify(q))).size,a.pellets)
   assert.equal(a.kreis.korn>0,a.load!=='slug')
   papierSchuss(s,a)
  }
  assert.deepEqual(s.papier.serie.map(a=>a.punkte.length),anzahl)
  delete s.papier
  if(slow){
   assert.deepEqual(s.projectiles.map(q=>q.rays.length),anzahl)
   assert(!liste(events,'boom').length)
   weiter(s,3,emit)
   const copy=nachladen(s),out=[]
   const rest=structuredClone(s)
   for(const change of [q=>q.rays.push({...q.rays[0],index:97}),q=>q.rays[0].damage++,q=>q.load='flash',q=>q.rays[0].index=-1,
    q=>q.garbe={ziele:[],teile:[],kontakte:1}]){
    const bad=structuredClone(rest)
    change(bad.projectiles[0])
    assert(!validProjectiles(bad),String(change))
   }
   weiter(copy,16,a=>out.push(a));weiter(s,16,emit)
   assert.deepEqual(punkte(events),punkte(out))
   assert.deepEqual(s.stats,copy.stats)
  }
  assert.equal(s.projectiles.length,0)
  const b=liste(events,'boom')
  assert.equal(b.length,det,id+' / '+loads)
  assert.equal(new Set(b.map(q=>[q.serial,q.index].join('/'))).size,det)
  assert.equal(new Set(b.map(q=>JSON.stringify(q.pos))).size,det)
  assert(liste(events,'sound').filter(q=>q.name==='korn').length<=loads.length*3)
  for(const q of b){
   nah(q.pos.z,66.2)
   assert(q.small&&q.radius===.42&&q.klasse===1&&q.mat==='metal')
   const a=shots.find(a=>a.serial===q.serial)
   assert(a&&a.load==='explosive'&&q.index>=0&&q.index<a.pellets)
  }
  if(!slow)soll=punkte(events)
  else for(const [j,p] of punkte(events).entries())for(const [i,v] of p.entries())nah(v,soll[j][i])
 }
 console.log(id,loads.join(' + '),anzahl.join(' + '),'Bahnen /',det,'Detonationen /',loads.length,'verbraucht')
}
// Die schmale Pfeilerkante unterbricht nur einen Teil der zehn Bahnen.
// Im Kontrollpunkt sind bereits sieben Körner verbraucht.
{
 const {s,fire,events,emit}=scene('pump',['explosive'],true)
 Object.assign(s.p,{x:18.86,z:47.245})
 fire();weiter(s,8,emit)
 const first=punkte(events).length,q=s.projectiles[0]
 assert(first>0&&first<10&&q.rays.length===10-first)
 const copy=nachladen(s),out=[]
 const bad=structuredClone(s);bad.projectiles[0].garbe.ziele.push({id:0,generation:0,n:11,druck:100})
 assert(!validProjectiles(bad))
 // Die Wiederaufnahme beendet den Fokus. Im Vergleich läuft nur die Flugzeit weiter.
 move(s,24,emit);move(copy,24,e=>out.push(e))
 assert.equal(punkte(out).length+first,10)
 assert.equal(new Set(punkte(events).map(p=>p[1])).size,10)
 assert.deepEqual(punkte(events).filter(p=>p[4]<35),punkte(out))
 assert.deepEqual(copy.stats,s.stats)
 console.log('Pfeiler',first,'Kontakte davor und',punkte(out).length,'dahinter')
}
for(const [id] of muster){
 const {s,fire,events,emit}=scene(id)
 Object.assign(s.p,{x:17,z:64,pitch:1.31})
 fire();move(s,160,emit)
 assert.equal(liste(events,'shot').length,1)
 assert(!punkte(events).length&&!s.projectiles.length)
}
// Eigene Verletzung, zwei Gegner und ein knappes Ziel. Druck, Direktwert
// und Impuls werden gegen das Budget einer einzelnen Patrone geprüft.
for(const [id,wert,druck] of [['pump',200,32],['rotation',126,32],['double',153,32],['repetier',112,21],['automatik',84,21]]){
 const {s,fire,events}=scene(id)
 const e=s.enemies[0]
 Object.assign(e,{x:29,z:s.p.z-1.6,y:0,hp:1000,yaw:0})
 s.p.eye=1.18;s.p.pitch=0;fire()
 const prof=sprengprofil({id,load:'explosive'})
 assert.equal(prof.fläche,druck)
 const delta=1000-e.hp,welle=e.wellen?.reduce((n,z)=>n+z[1],0)||0
 assert(welle<=druck&&delta>0&&delta-welle<=wert)
 assert(e.impact.last.impulse<=6.7)
 assert.equal(s.stats.hits,1)
 if(modul(id))assert.equal(liste(events,'blood')[0].carrier,'sg550')
 console.log(id,'Direkt / Druck / Impuls',delta-welle,welle,e.impact.last.impulse.toFixed(2))
}
{
 const {s,fire}=scene('pump')
 for(const [j,x] of [28.75,29.25].entries())Object.assign(s.enemies[j],{x,z:69,y:0,hp:1000})
 s.p.eye=1.18;s.p.pitch=0;fire()
 assert(s.enemies.slice(0,2).every(e=>e.hp<1000));assert.equal(s.stats.hits,2)
 assert(s.enemies.slice(0,2).reduce((n,e)=>n+1000-e.hp,0)<=200+2*32)
}
{
 const {s,fire,events}=scene('pump')
 Object.assign(s.enemies[0],{x:29,z:72,y:0,hp:1});s.energy=0
 fire()
 assert.equal(s.stats.kills,1);assert.equal(liste(events,'kill').length,1)
 assert.equal(s.energy,25)
}
{
 const {s,emit}=scene('pump'),a=loadedSpec('pump',null,'explosive')
 Object.assign(s.p,{x:22,y:0,z:32.41,pitch:-1})
 shot(s,{...a,type:'shot',id:'pump',serial:1,origin:eyes(s.p),yaw:0,pitch:s.p.pitch,load:'explosive',seed:1},emit)
 assert(s.p.armor<30&&30-s.p.armor<=Math.round(32*.62))
}
for(const [load,art] of [['normal','boom'],['flash','flash'],['gas','gas'],['fire','brandfront']]){
 for(const deckung of [false,true]){
  const {s,g,fire,events,emit}=scene('werfer',[load])
  const e=s.enemies[0]
  if(deckung){
   Object.assign(s.p,{x:22,z:34})
   Object.assign(e,{x:22,y:0,z:30.8})
  }
  fire()
  const q=s.projectiles[0],alt=q.vy
  assert.equal(q.item,'werfer');assert.equal(q.load,load)
  assert.equal(q.carrier,'sg550');assert.equal(q.owner,'player')
  assert.equal(q.setup.muzzle,'suppressor')
  assert(!q.silent)
  assert.equal(events.find(e=>e.type==='shot').silencer,false)
  assert(validProjectiles(s))
  if(!deckung){
   const saved=nachladen(s)
   assert.equal(saved.projectiles[0].load,load)
  }
  // Der Wechsel der Bedienung nach dem Schuss kann die Flugbahn nicht ändern.
  updateWeapons(s,{under:true},dt,emit)
  for(let i=0;i<63;i++){
   s.t+=dt
   updateWeapons(s,{},dt,emit)
   fly(s,dt,emit)
  }
  assert(!g.under.active)
  assert(q.vy<alt&&q.load===load)
  assert.equal(liste(events,art).length,1)
  assert.equal(liste(events,'boom').length,+(load==='normal'))
  assert(validProjectiles(s))
  if(deckung)assert(e.hp===85&&!e.burn&&!e.flashUntil&&!e.gasUntil)
  if(load==='fire'){
   const z=s.fireZones[0]
   assert(z.id==='werfer'&&z.carrier==='sg550')
   assert(z.until-s.t>2.5&&z.until-s.t<3)
   if(deckung)assert(s.p.armor<30)
   move(s,370,emit);assert(!s.fireZones.length)
  }
 }
}
for(const id of ['werfer','automatik','repetier'])assert.deepEqual(shotNoise({id,silencer:true}),shotNoise({id}))
assert.equal(shotNoise({id:'eagle',silencer:true}).report,8.6)
assert(shotNoise({id:'eagle'}).report>8.6)
console.log('Deckung, freies Schussfeld, Kontrollpunkt, Eigenwirkung, vier Werferladungen und Schall geprüft.')

// Optionaler Archivpfad zum entpackten fehldruck-Ordner aus cdd5b7f.
// Ausschliesslich der alte Code erzeugt die synthetischen Einzelgeschosse.
if(process.argv[2]){
 const alt=Object.assign({},...await Promise.all(['mission','weapons','munition','combat','save'].map(name=>
  import(pathToFileURL(resolve(process.argv[2],name+'.js'))))))
 for(const id of ['pump','rotation','double']){
  const s=alt.newGame(),w=s.w
  s.t=s.uiTime=10;s.flags.shot=s.flags.call=true;s.vanAt=0
  s.plus=true;s.startGuns=[id,'lever'];s.startSide='pistol'
  w.slots=['pistol',id,'lever'].map(alt.makeGun);w.slot=1
  Object.assign(s.p,{x:29,y:0,z:74.2,yaw:0,pitch:0})
  const g=alt.current(w)
  alt.setRounds(g,['explosive']);g.selected='explosive'
  alt.step(s,{slowPress:true},dt,noop)
  alt.updateWeapons(s,{pressed:true,fire:true},dt,a=>{if(a.type==='shot')alt.shot(s,a,noop)})
  assert.equal(s.waffenstand,5);assert.equal(s.projectiles[0].rays.length,1)
  const raw=JSON.stringify(s)
  assert(alt.restore(raw),'Gültiger Altstand')
  const neu=restore(raw),out=[]
  assert(neu?.projectiles[0]?.altkorn,id)
  assert.equal(neu.projectiles[0].rays.length,1)
  assert.equal(neu.projectiles[0].range,72)
  const wieder=nachladen(neu)
  for(const change of [q=>q.rays.push({...q.rays[0],index:1}),q=>delete q.altkorn,q=>q.damage++]){
   const bad=structuredClone(wieder)
   change(bad.projectiles[0]);assert(!validProjectiles(bad))
  }
  move(wieder,20,a=>out.push(a))
  assert.equal(liste(out,'boom').length,1)
  assert.equal(liste(out,'boom')[0].ball,.52)
  assert(!wieder.projectiles.length)
  console.log(id,'Archivschuss blieb eine einzelne Bahn bis zum ersten Kontakt.')
 }
}

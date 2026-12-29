// Gelenkte Schüsse in der laufenden Welt, ohne den Treffer vorzugeben.
import assert from 'node:assert/strict'
import {focus} from '../mission.js'
import {setDuel,counterTarget} from '../dienst-einsatz.js'
import {focusLeft,worldInput} from '../fokus.js'
import {point,face,dist,stand} from '../space.js'
import {gasClear,fireZone,flameTrail} from '../wirkung.js'
import {newGame,step} from '../mission.js'
import {shot,fly,ai,shotNoise} from '../combat.js'
import {eyes} from '../space.js'
import {current,makeGun,select,loadedSpec,updateWeapons} from '../weapons.js'
import {config,setConfig} from '../ausruestung.js'
import {restore} from '../save.js'
import {validProjectiles} from '../flugbahn.js'
const dt=1/120,noop=()=>{}
function room(op=null){
 const s=newGame(false,op),events=[],emit=a=>events.push(a)
 s.t=s.uiTime=10;s.energy=0
 if(!op){s.flags.shot=s.flags.call=true;s.vanAt=0}
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:-.08})
 Object.assign(s.enemies[0],{x:17,y:0,z:55,yaw:Math.PI})
 return {s,e:s.enemies[0],events,emit}
}
function fire(s,id,load,emit,extra={}){
 const g=loadedSpec(id,extra.variant,load)
 shot(s,{id,owner:'player',hand:'R',type:'shot',origin:eyes(s.p),range:g.range,damage:g.damage,pellets:g.pellets,seed:135,alt:false,
  serial:391,yaw:s.p.yaw,pitch:s.p.pitch,load,silent:id==='bow',...extra},emit)
}
function run(s,n,emit,move=false){
 for(let i=0;i<n;i++){s.t+=dt;s.uiTime=s.t;fly(s,dt,emit);if(move)ai(s,dt,emit)}
}

function roundTrip(s){
 assert(validProjectiles(s))
 const copy=restore(JSON.stringify(s),s.op)
 assert(copy)
 for(const k of ['projectiles','fireZones','fireWaves'])assert.deepEqual(copy[k],s[k])
 return copy
}
// Der Bolzen stammt vom Schützen vor dem Wechsel. Die Kammer nach dem
// Wechsel, die Haltung des Spielers und das Ende des Fokus ändern ihn nicht.
for(const load of ['normal','fire','explosive']){
 const {s,e,events,emit}=room()
 Object.assign(s.p,{x:3,z:49,eye:1.1,pitch:0})
 Object.assign(e,{x:3,z:43.6})
 s.w.slots[1]=makeGun('bow');s.w.slots[2]=makeGun('mp');s.w.slot=1
 s.energy=100;step(s,{slowPress:true},dt)
 assert(focusLeft(s))
 fire(s,'bow',load,emit)
 const q=s.projectiles[0]
 assert.equal(q.serial,391);assert.equal(q.load,load)
 assert(Math.abs(q.vz+(load==='explosive'?35:52))<.001)
 select(s.w,'mp',s.t);assert.equal(current(s.w).id,'mp')
 step(s,{slowPress:true},dt)
 assert(!focusLeft(s));assert(s.projectiles.length)
 assert.equal(q.load,load)
 run(s,83,emit)
 assert.equal(e.hp,85);assert(!e.burn)
 assert.equal(s.bolts.length,+(load==='normal'))
 assert.equal(events.filter(a=>a.type==='boom').length,+(load==='explosive'))
 assert.equal(!!s.fireZones?.length,load==='fire')
 if(load==='explosive')assert.equal(s.energy,0)
}
// Schuss mit beiden Zoomstufen und Schnellzug. Auch alte Geschosse werden
// nur mit ihrer ursprünglichen Ausstattung und ihrer gültigen Sorte geladen.
for(const [id,load,variant] of [['bow','explosive','sehne'],['bow','fire',null],['gl','flash',null],['sechser','gas',null]]){
 const {s,emit}=room(),zoom=id==='bow'
 fire(s,id,load,emit,{variant,zoom:+zoom,alt:zoom})
 run(s,4,emit)
 const saved=roundTrip(s),q=saved.projectiles[0]
 assert.equal(q.load,load);assert.equal(q.variant,variant)
 for(const change of [{load:'slug'},{serial:-1},{damage:q.damage+5},{variant:'kurier'}]){
  const bad=structuredClone(saved)
  Object.assign(bad.projectiles[0],change)
  assert(!restore(JSON.stringify(bad)))
 }
 run(s,120,emit);run(saved,120,noop)
 assert.deepEqual(saved.stats,s.stats);assert.deepEqual(saved.fireZones,s.fireZones)
}
for(const load of ['flash','gas']){
 const {s,e,events,emit}=room()
 e.z=58
 const a=s.enemies[1],b=s.enemies[2]
 Object.assign(a,{x:16,y:0,z:58,yaw:Math.PI/2})
 Object.assign(b,{x:18,y:0,z:58,yaw:Math.PI/2})
 fire(s,'gl',load,emit)
 run(s,30,emit)
 assert(!events.some(q=>q.type==='boom'||q.type==='kill'||q.type==='blood'))
 assert.equal(s.energy,0);assert.equal(e.hp,85);assert(!e.visible&&!e.wind&&!e.aim)
 assert(e.hazardGoal);assert.equal(e.evidence,'sound')
 if(load==='flash')assert(a.flashUntil>b.flashUntil&&b.flashUntil>s.t&&s.p.flashUntil>s.t)
 else {
  assert(e.gasUntil>s.t);assert(!gasClear(s,eyes(s.p),eyes(e)))
  assert.equal(s.fireZones.length,1)
 }
 roundTrip(s)
 run(s,850,emit,true)
 assert(!(e.gasUntil>s.t||e.flashUntil>s.t||e.hazardGoal))
 assert(!s.fireZones?.length&&events.some(q=>q.type==='hostile'))
 assert(dist(e,{x:17,z:58})>1,'Flucht')
}
// Dieselben Kontakte vor Türen, Geschossdecken und dünner Trennwand.
for(const [op,at,target] of [[null,[22,0,34,0,0],[22,0,30.8]],
 ['tower',[31,5,18.1,0,Math.PI/2],[31,10,18.1]],
 [null,[3,0,46,0,-.14],[3,0,43.6]],
 ['tower',[25.4,10,6,-Math.PI/2,0],[22.2,10,6]]]){
 for(const [id,load] of [['gl','flash'],['gl','gas'],['bow','fire'],['bow','explosive'],['m82','explosive'],['flamer','normal']]){
  const {s,e,events,emit}=room(op)
  const [x,y,z,yaw,pitch]=at
  Object.assign(s.p,{x,y,z,yaw,pitch});Object.assign(e,{x:target[0],y:target[1],z:target[2]})
  for(const q of s.enemies.slice(1))q.drillAbsent=true
  fire(s,id,load,emit,id==='flamer'?{alt:true,range:5.9}:{})
  run(s,180,emit)
  assert.equal(e.hp,85,[op,x,z,id,load].join('/'))
  assert(!e.gasUntil&&!e.flashUntil&&!e.burn)
  if(['gl','bow','m82'].includes(id))assert.equal(events.filter(q=>q.type==='boom').length,+(load==='explosive'))
 }
}
// Ein Teil des Fächers passiert die Ecke. Der andere bleibt am Brett.
{
 const {s,e,emit}=room(),other=s.enemies[1]
 Object.assign(s.p,{x:2.4,z:46,pitch:-.14})
 Object.assign(e,{x:1.15,z:41.8});Object.assign(other,{x:2.7,y:0,z:41.8})
 for(const q of [s.p,e,other])assert(stand(s,q.x,q.y,q.z,.3))
 fire(s,'flamer','normal',emit,{alt:true,range:5.9})
 run(s,32,emit)
 const q=s.fireWaves[0]
 assert(q.stops[0]===5.9&&q.stops.at(-1)<1.7)
 assert.equal(e.hp,73);assert.equal(other.hp,85)
 const saved=structuredClone(s),old=saved.fireWaves[0]
 old.damage=9;delete old.version;delete old.profil
 const resumed=roundTrip(saved)
 run(resumed,5,noop)
 assert.deepEqual(resumed.fireWaves[0].stops,old.stops)
 assert.deepEqual(resumed.fireWaves[0].hit,[e.id])
 assert.equal(resumed.enemies[0].hp,73);assert.equal(resumed.enemies[1].hp,85)
}
// Horizontal blockieren die Metallstufen, parallel zur Treppe trifft die Front.
for(const pitch of [0,Math.atan(5/12)]){
 const {s,e,emit}=room()
 Object.assign(s.p,{x:13,y:5/12,z:8,yaw:Math.PI/2,pitch})
 Object.assign(e,{x:19,y:35/12,z:8})
 fire(s,'flamer','normal',emit)
 run(s,39,emit)
 assert.equal(e.hp,pitch?73:85)
 assert.equal(s.fireWaves[0].stops.every(d=>d<4.2),!pitch)
}
// Die reale Not-Aus-Fläche muss vor dem dahinter liegenden Schiffsboden
// bzw. Möbelstück getroffen werden. Die Wirkung wird genau einmal ausgelöst.
for(const [id,load,type] of [['bow','explosive','boom'],['gl','gas','gas'],['sechser','flash','flash'],['m82','explosive','boom']]){
 const s=newGame(),events=[],emit=e=>events.push(e)
 setDuel(s)
 step(s,{},dt)
 const target=point(counterTarget(s).pos)
 for(let i=0;i<16;i++){
  s.p.x=target.x+Math.cos(i*Math.PI/8)*1.34;s.p.z=target.z+Math.sin(i*Math.PI/8)*1.34
  s.p.yaw=face(s.p,target);s.p.pitch=Math.atan2(target.y-eyes(s.p).y,dist(s.p,target))
  if(stand(s,s.p.x,s.p.y,s.p.z)&&focus(s)?.key==='counter')break
 }
 assert.equal(focus(s)?.key,'counter')
 fire(s,id,load,emit)
 run(s,33,emit)
 assert(s.command.aborted&&s.command.done,id)
 assert.equal(events.filter(q=>q.type===type).length,1)
}
for(const [id,load] of [['akm','fire'],['rotation','dragon'],['bow','explosive'],['m82','explosive'],['fern','normal']]){
 const {s,e,events,emit}=room();e.z=58
 // 53 HP im AKM-Direktkontakt und sechs von neun Körnern im zweiten Fall.
 if(load==='fire')e.hp=60
 if(load==='dragon')e.hp=85
 if(id==='fern')s.p.pitch=0
 fire(s,id,load,emit,load==='dragon'?{spread:.13}:{})
 if(load==='fire'||load==='dragon'){
  const copy=roundTrip(s)
  assert(copy.enemies[0].burn&&e.hp>0)
  assert.deepEqual(copy.enemies[0].burn,e.burn)
  run(copy,300,noop)
  assert.equal(copy.stats.kills,1);assert.equal(copy.energy,25)
 }
 run(s,300,emit)
 assert.equal(events.filter(q=>q.type==='kill'&&q.target===0).length,1)
 assert.equal(s.energy,id==='fern'?50:25)
 assert.equal(s.stats.heads,+(id==='fern'))
}
// Dieselbe Feuerzeit bei drei Bildschirmfrequenzen. Die Welt simuliert
// weiterhin 120 Takte pro Sekunde, auch wenn ein Bild mehrere Takte braucht.
function burner(alt){
 const where=room('tower'),{s,e}=where
 Object.assign(s.p,{x:29,z:45});Object.assign(e,{x:29,z:40})
 s.startSide='pistol';s.startGuns=['flamer','pump']
 s.w.slots=[s.startSide,...s.startGuns].map(makeGun);s.w.slot=1
 const g=current(s.w);g.alt=alt
 return {...where,g}
}
function flameRun(fps,alt,slow){
 const {s,e,g,events,emit}=burner(alt)
 // Nach sieben Kontakten bleiben noch genau zwei Wärmetakte bis zum Fall.
 e.hp=104
 if(slow)s.energy=100
 let peak=0,zones=0,tick=0,real=0
 const hits=[],shots=[]
 while(tick<120)for(let i=0;i<120/fps&&tick<120;i++){
  s.uiTime+=dt
  const input=worldInput(s,{fire:tick<85,pressed:real===0,slowPress:slow&&real===0},dt,emit)
  real++
  if(!input){fly(s,0,emit,dt);continue}
  s.t+=dt
  updateWeapons(s,input,dt,a=>{
   if(a.type==='shot'){shots.push(tick);shot(s,a,emit)}
   else emit(a)
  })
  const before=s.stats.hits
  fly(s,dt,emit)
  if(s.stats.hits>before)hits.push(tick)
  peak=Math.max(peak,s.fireWaves?.length||0)
  zones=Math.max(zones,s.fireZones?.length||0)
  if(tick===31)assert.equal(e.hp,104)
  if(tick===52){
   const copy=roundTrip(s)
   assert.equal(flameTrail(copy.fireWaves[0]),undefined)
   copy.fireWaves[0].hit.push(9999);assert(!validProjectiles(copy))
  }
  if(tick===85){
   assert.equal(s.w.ignite,undefined)
   const state=JSON.stringify(s.fireWaves);s.mode='paused';step(s,{fire:true},dt)
   assert.equal(JSON.stringify(s.fireWaves),state);s.mode='play'
  }
  tick++
 }
 assert.equal(real,slow?300:120)
 assert(peak>1&&peak<=7&&zones<=10)
 assert.deepEqual(shots,[9,21,33,45,57,69,81])
 assert.deepEqual(hits,[32,44,56,68,80,92,104])
 assert.equal(g.mag,80-7*(alt?2:1));assert.equal(s.stats.hits,7)
 // Die erste Front trifft nach 23 Flugtakten. Auffrischen verschiebt
 // die beiden ersten Wärmetakte 32+36=68 und 32+72=104 nicht.
 assert.equal(e.hp,104-7*12-2*5);assert(e.hazardGoal)
 assert.equal(events.filter(a=>a.name==='igniteBody'&&a.detail.target===0).length,1)
 run(s,21,emit);assert.equal(e.hp,5)
 run(s,35,emit);assert.equal(e.hp,5)
 run(s,1,emit);assert.equal(e.hp,0)
 run(s,350,emit)
 assert.equal(s.stats.heads,0);assert.equal(s.stats.kills,1);assert.equal(s.energy,25)
 assert.equal(s.fireWaves.length,0);assert(!s.fireZones?.length&&!e.burn)
 return [g.mag,e.hp,peak,zones,events.filter(q=>q.type!=='focusStart').map(e=>e.type)]
}
for(const alt of [false,true]){
 const ref=flameRun(120,alt,false)
 for(const fps of [30,60,120])for(const slow of [false,true])assert.deepEqual(flameRun(fps,alt,slow),ref)
 console.log(alt?'Fächer':'Bündel','· Tank',ref[0],'· Spitzen',ref[2],'Fronten,',ref[3],'Brandstellen · 30/60/120 Hz mit und ohne Fokus')
}
// Zwischen den beiden Hauptachsen steht ein schmales Ziel. Nur die
// Zwischenrichtung des ersten 100-ms-Intervalls kann es treffen.
for(const alt of [false,true]){
 const {s,e,g,emit}=burner(alt),speed=alt?.09:.04
 for(let n=0;n<60;n++){
  s.p.yaw=Math.max(-6,Math.min(6,n-15))*speed-.03
  s.t+=dt;s.uiTime=s.t
  updateWeapons(s,{fire:n<30,pressed:n===0},dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
  fly(s,dt,emit)
  if(n===19){
   const wave=s.fireWaves[0]
   assert.equal(wave.sweep.length,3)
   assert.equal(flameTrail(wave).length,11)
   const copy=roundTrip(s)
   run(copy,41,noop);assert.equal(copy.enemies[0].hp,73)
   const saved=copy.fireWaves[0].sweep
   const backup=saved[0].born
   saved[0].born+=.001;assert(!validProjectiles(copy))
   saved[0].born=backup;saved.push(wave.sweep[0]);assert(!validProjectiles(copy))
  }
 }
 assert.equal(s.stats.hits,1);assert.equal(e.hp,73);assert.equal(g.mag,80-2*(alt?2:1))
 assert.deepEqual(s.fireWaves[0].hit,[0]);assert.deepEqual(s.fireWaves[1].hit,[])
}
// Leerer Tank beendet die Zündung und liefert beim Halten kein Feuer nach.
for(const alt of [false,true]){
 const {s,emit,events}=room('tower')
 s.w.slots=[makeGun('pistol'),makeGun('flamer')];s.w.slot=1
 Object.assign(s.p,{x:29,z:45})
 const g=current(s.w)
 Object.assign(g,{alt,mag:alt?2:1})
 for(let i=0;i<155;i++){
  s.t+=dt;s.uiTime=s.t
  updateWeapons(s,{fire:true,pressed:i===0},dt,a=>a.type==='shot'?shot(s,a,emit):emit(a))
  fly(s,dt,emit)
 }
 assert.equal(g.mag,0);assert(!s.w.ignite)
 assert.equal(s.stats.shots,1)
 assert.equal(s.fireWaves.length,0)
 assert.equal(events.filter(e=>e.type==='dry'&&e.action==='empty').length,1)
}
// An derselben Stelle in der Hochhauslobby prüft der Schütze zuerst die
// nahe Mechanik und dann die abgestuften Reichweiten des Mündungsknalls.
for(const id of ['revolver','mp5','rifle','fern','m82','pump','rotation']){
 for(const silencer of [false,true]){
  const {s,e,emit}=room('tower')
  Object.assign(s.p,{x:29,z:45,yaw:Math.PI,pitch:-.41});Object.assign(e,{x:29,z:34})
  const g=makeGun(id)
  setConfig(g,{...config(g),muzzle:silencer?'suppressor':'standard'})
  fire(s,id,'normal',emit,{silencer:g.silencer,silent:g.silencer})
  const loud=!silencer||['m82','rotation'].includes(id)
  assert.equal(e.state,loud?'inspect':'patrol',id)
  if(loud){assert.equal(e.evidence,'sound');assert(!e.visible)}
 }
}
assert(shotNoise({id:'rotation',silencer:true,load:'dragon'}).flash>shotNoise({id:'rotation',silencer:true}).flash)
assert(shotNoise({id:'revolver',silencer:true}).mechanism>shotNoise({id:'mp5',silencer:true}).mechanism)
{
 const {s,emit}=room()
 for(let k=0;k<60;k++){
  const src={x:5+k%10*3,y:1,z:37+Math.floor(k/10)*4}
  fireZone(s,{id:'gl',load:'gas',serial:k},src,emit)
  fireZone(s,{id:'akm',load:'fire',serial:k},src,emit)
 }
 assert.equal(s.fireZones.length,14);assert(validProjectiles(s))
 run(s,695,emit)
 assert.equal(s.fireZones.length,0)
}
console.log('Spezialbolzen, Fokus, Gas, Blendung, Schutzflächen, Panels, zwei Brand-Kills, Hitzesatz bei 30/60/120 Hz und sieben Schallprofile geprüft.')

// Tatsächliche Kontakte auf einer zwölf Meter entfernten Fläche, danach
// identische Wachschüsse auf Martin. Eingaben ändern erst den Folgetakt.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {fireBack,shot,fly,beginFlight} from '../combat.js'
import {bulletSpeed,validProjectiles,flightProfiles,migrateFlights} from '../flugbahn.js'
import {focusTick,focusLeft} from '../fokus.js'
import {eyes,vec,wall,flightObstacles} from '../space.js'
import {guardPlane,shieldImpact} from '../dienst-technik.js'
import {GUNS,makeGun,current,updateWeapons} from '../weapons.js'
import {config,fitsSlot} from '../ausruestung.js'
import {restore} from '../save.js'
const dt=1/120,noop=()=>{}
function fresh(op='tower'){
 const s=newGame(false,op)
 s.t=s.uiTime=5
 if(!op){s.flags.shot=s.flags.call=true;s.vanAt=0}
 return s
}
function press(s,emit=noop){
 step(s,{slowPress:true},dt,emit)
 assert(focusTick(s)&&s.energy===100)
}
function player(s,id,emit=noop,overrides={}){
 const g=GUNS[id]
 shot(s,{type:'shot',id,origin:eyes(s.p),hand:'R',range:g.range,pellets:g.pellets,spread:0,
  damage:g.damage,yaw:s.p.yaw,pitch:s.p.pitch,seed:697,...overrides},emit)
}
function guard(s,e,emit=noop,target=eyes(s.p),id='mp'){
 fireBack(s,e,eyes(e),target,false,emit,{id,damage:4,range:36,spread:.035})
}
function play(fps,frame,limit=500){
 let rest=0,n=0
 while(n<limit){
  rest+=1/fps
  while(rest+1e-12>=dt){
   rest-=dt
   if(frame(++n))return n
  }
 }
 assert.fail('Ziel nicht erreicht nach '+limit+' Takten')
}
function surface(fps,mine){
 const s=fresh(null),e=s.enemies[0],events=[],emit=a=>events.push(a)
 Object.assign(s.p,{x:mine?19:17,z:mine?51.245:75,yaw:0,pitch:0})
 Object.assign(e,{x:mine?15:19,z:51.245,y:0,yaw:0})
 press(s)
 const start=eyes(mine?s.p:e),target={...start,z:38}
 const slab=wall(s,start,vec(0),15)
 assert.equal(slab.body.kind,'pillar')
 assert(Math.abs(slab.d-12)<1e-7)
 if(mine)player(s,'pistol',emit)
 else guard(s,e,emit,target)
 assert.equal(s.projectiles.length,1)
 assert(!events.some(a=>a.type==='impact'||a.type==='trace'||a.end))
 const ticks=play(fps,()=>{
  step(s,{},dt,emit)
  assert(validProjectiles(s))
  return events.some(a=>a.type==='impact')
 })
 const strikes=events.filter(a=>a.type==='impact')
 assert.equal(strikes.length,1);assert.equal(strikes[0].pos.z,slab.at.z)
 assert.equal(s.projectiles.length,0)
 assert.equal(ticks,mine?12:30)
 return ticks
}
function dodge(fps,kind){
 const s=fresh(),e=s.enemies[0],events=[]
 Object.assign(e,{x:29,y:0,z:33,yaw:Math.PI})
 press(s)
 let at=0
 const emit=a=>events.push({...a,tick:at})
 guard(s,e,emit)
 const q=s.projectiles[0],dir=structuredClone(q.rays[0].direction)
 if(kind==='Schütze fällt'){e.hp=0;e.dead=s.t}
 assert.equal(events[0].type,'hostile');assert(!events[0].end)
 const move=kind==='Schritt'||kind==='Hechtsprung'
 const n=play(fps,tick=>{
  at=tick
  assert.equal(s.p.armor,30,'Schaden vor dem Kontakt')
  step(s,{x:+move,diveTap:kind==='Hechtsprung'&&tick===1},dt,emit)
  if(s.projectiles.includes(q)){
   assert.deepEqual(q.rays[0].direction,dir)
   assert(validProjectiles(s))
  }
  return !s.projectiles.includes(q)
 })
 const sounds=events.filter(a=>a.type==='sound'),pass=sounds.find(a=>a.name==='whiz')
 const impacts=events.filter(a=>a.type==='impact')
 if(move){
  assert.equal(s.p.armor,30)
  assert.equal(impacts.length,1)
  assert.equal(impacts[0].pos.z,47.8675)
  assert(pass?.tick>25&&pass.tick<n)
  assert(s.p.x>29.6)
  if(kind==='Hechtsprung')assert(s.p.motion)
 }else{
  assert.equal(n,30)
  assert.equal(s.p.armor,26)
  assert.equal(impacts.length,0)
  assert(!pass)
 }
 return [n,pass?.tick,s.p.x,s.p.armor]
}
function door(fps,close){
 const s=fresh(null),e=s.enemies[0],events=[],emit=a=>events.push(a)
 s.flags.entry=true;s.entryAt=1
 Object.assign(s.p,{x:22,y:0,z:30,yaw:Math.PI,pitch:0})
 Object.assign(e,{x:22,y:0,z:42,yaw:0})
 press(s);guard(s,e,emit)
 const n=play(fps,tick=>{
  if(close&&tick===7)s.flags.entry=false
  step(s,{},dt,emit)
  return !s.projectiles.length
 })
 assert.equal(s.p.armor,close?30:26)
 if(close)assert.equal(events.find(a=>a.type==='impact').pos.z,32.155)
 return n
}
let expected
for(const fps of [30,60,120,144]){
 const ticks=[surface(fps,true),surface(fps,false)]
 const result=[ticks,...['Stehen','Schritt','Hechtsprung','Schütze fällt'].map(k=>dodge(fps,k)),door(fps,true),door(fps,false)]
 if(expected)assert.deepEqual(result,expected)
 expected=result
 console.log(fps+' Hz · 12 m',ticks.map(n=>n*1000*dt+' ms').join(' / '),'· Stehen/Schritt/Sprung/Schütze fällt/Tor zu/offen',result.slice(1).map(r=>r[0]||r).join('/'),'Takte')
}
// Eine Fokus-Kugel überlebt Abbruch und erneute Aktivierung ohne Richteingriff.
{
 const s=fresh(),e=s.enemies[0],out=[]
 Object.assign(e,{x:29,y:0,z:33})
 press(s);guard(s,e,a=>out.push(a))
 const q=s.projectiles[0],r=q.rays[0]
 for(const [i,n] of [1,1,1,2.5,2.5,1,1].entries()){
  const before=q.age,z=r.z
  step(s,{slowPress:i===3||i===5},dt)
  assert(Math.abs((q.age-before)*bulletSpeed-.4*n)<1e-8)
  assert(Math.abs(r.z-z-r.direction.z*.4*n)<1e-8)
 }
 const pos=structuredClone(q)
 s.mode='paused';step(s,{},dt);assert.deepEqual(q,pos)
 s.mode='montage';step(s,{},dt);assert.deepEqual(q,pos)
 s.mode='play'
 while(s.projectiles.length)step(s,{},dt)
 assert.equal(s.p.armor,26)
}
// Im Normalspiel werden Kugeln weiterhin sofort ausgewertet.
{
 const s=fresh(),e=s.enemies[0]
 Object.assign(e,{x:29,y:0,z:33})
 guard(s,e);assert.equal(s.p.armor,26)
 player(s,'pistol');assert(e.hp<85);assert(!s.projectiles.length)
}
// Eine Wache durchquert die Strecke zwischen zwei Abtastpunkten.
{
 const s=fresh(),e=s.enemies[0]
 Object.assign(e,{x:28,y:0,z:43.5})
 press(s);player(s,'eagle')
 fly(s,0,noop,dt);assert.equal(e.hp,85)
 beginFlight(s);e.x=30
 fly(s,0,noop,dt);assert.equal(e.hp,0);assert.equal(s.energy,150)
}
// Ein ansteigender Torflügel bewegt sich bereits beim Eintritt in die
// Segmentstrecke. Sein alter und sein neuer Rand begrenzen das Zeitintervall.
{
 const a={x:22,y:1.65,z:32.6},dir=vec(0)
 for(const [age,caught] of [[.344,true],[.349,false]]){
  const s=fresh(null),old={}
  s.flags.entry=true;s.entryAt=s.t-age
  flightObstacles(s,old)
  assert.equal(wall(s,a,dir,1).body.kind,'gate')
  s.t+=dt
  assert(!wall(s,a,dir,1).body)
  const moving=wall(s,a,dir,1,old)
  assert.equal(!!moving.body,caught)
  if(caught)assert(Math.abs(moving.d-.445)<1e-8)
 }
}

// Für die Flugvergleiche die aktuelle Waffe mit allen Ausrüstungsteilen
// abfeuern. Bei beiden Zeitmodi gleich lange spannen und erst dann lösen.
function abschuss(s,id,emit=noop){
 const action=a=>a.type==='shot'?shot(s,a,emit):emit(a)
 s.w.aim=1
 updateWeapons(s,{fire:true,pressed:true,aim:true},dt,action)
 if(id==='compound'){
  for(let i=0;i<60;i++){s.t+=dt;updateWeapons(s,{fire:true,aim:true},dt,action)}
  assert.equal(s.stats.shots,0)
  s.t+=dt;updateWeapons(s,{aim:true},dt,action)
  const q=s.projectiles[0]
  assert(q.zug>0&&q.zug<1)
  assert(Math.abs(Math.hypot(q.vx,q.vy-.32,q.vz)-(23+30*q.zug))<1e-6)
 }
 assert.equal(s.stats.shots,1,id)
 assert.equal(s.projectiles[0]?.item,id)
 assert.deepEqual(s.projectiles[0].setup,config(current(s.w)))
 assert(validProjectiles(s),id+' beim Abschuss')
}
// Jede abgefeuerte Spezialladung folgt in ruhender Umgebung derselben
// Kurve. Nachlassen oder Abbrechen des Fokus kostet keinen Flugschritt.
for(const id of Object.keys(flightProfiles)){
 const tracks=[]
 for(const slow of [true,false]){
  const s=fresh()
  carry(s,id)
  if(slow)press(s)
  abschuss(s,id)
  const q=s.projectiles[0],curve=[]
  assert(q)
  for(let n=0;n<12;n++){
   step(s,{slowPress:slow&&n===6},dt)
   assert(validProjectiles(s),id)
   curve.push([q.x,q.y,q.z,q.vy,q.age,q.range])
  }
  tracks.push(curve)
 }
 assert.deepEqual(tracks[0],tracks[1],id)
}
// Noch vorhandene Flugprofile aus 7ea30e1. Spätere Waffen hatten
// nie eine Ausstattung im damaligen Sicherungsformat.
for(const id of ['bow','nail','rivet','flare','taser','gl','rocket']){
 const s=fresh()
 player(s,id)
 for(let n=0;n<7;n++){s.t+=dt;fly(s,dt,noop)}
 const q=s.projectiles[0],before=structuredClone(q)
 const {optic,laser,fireMode,zoom,akimbo,muzzle}=q.setup
 q.setup={optic,laser,fireMode,zoom,akimbo,silencer:muzzle==='suppressor'}
 delete q.age
 assert(!validProjectiles(s))
 assert(migrateFlights(s)&&validProjectiles(s),id)
 assert.deepEqual(q.setup,before.setup)
 assert(Math.abs(q.age-before.age)<1e-8)
}
function carry(s,id){
 const side=!fitsSlot(id,1)
 s.startSide=side?id:'pistol'
 s.startGuns=[side?'mp':id,id==='pump'?'mp5':'pump']
 s.w.slots=[s.startSide,...s.startGuns].map(makeGun)
 s.w.slot=side?0:1
 return current(s.w)
}
// Hitzesatz zündet erst nach 75 ms Weltzeit. Front und Verbrauch hängen
// an derselben Uhr. Der Fokus darf aus einem Tank keine Zusatztreffer machen.
{
 const s=fresh(),g=carry(s,'flamer')
 press(s)
 for(let i=0;i<60&&!s.fireWaves?.length;i++)step(s,{fire:true,pressed:i===0},dt)
 assert(Math.abs(s.t-s.w.ignite-.075)<1e-7)
 assert.equal(s.stats.shots,1);assert.equal(g.mag,79);assert.equal(s.projectiles.length,0)
 assert.equal(s.fireWaves.length,1)
 const copy=restore(JSON.stringify(s),s.op)
 assert(copy);assert.deepEqual(copy.fireWaves,s.fireWaves)
 copy.fireWaves[0].stops[1]=20;assert(!validProjectiles(copy))
}
for(const id of Object.keys(GUNS).filter(id=>!['bar','flamer','dual'].includes(id))){
 const s=fresh(),g=carry(s,id)
 press(s)
 step(s,{fire:true,pressed:true},dt)
 // Auch im Fokus erreicht der erste Lauf nach dem Hochlauf die Rastposition.
 if(id==='gatling')for(let n=0;n<140&&!s.stats.shots;n++)step(s,{fire:true},dt)
 if(id==='compound'){
  for(let n=0;n<60;n++)step(s,{fire:true},dt)
  assert.equal(s.stats.shots,0)
 }
 if(id==='saw'){
  for(let n=0;n<120&&!s.stats.shots;n++)step(s,{fire:true},dt)
  assert.equal(s.stats.shots,1)
  assert.equal(g.mag,GUNS.saw.cap-1)
  assert.equal(s.projectiles.length,0,'Die laufende Kette erzeugt auch im Fokus kein Geschoss')
  assert(restore(JSON.stringify(s),s.op))
  continue
 }
 step(s,{},dt)
 // Im freien Blick hat Chronos keine Zielmarke. Seil und Drohnen
 // erhalten eigene Zustände, die Doppelpistole feuert beide Läufe.
 if(id==='chronos'||id==='alpenblick'){
  assert.equal(s.stats.shots,0)
  assert.equal(g.mag,GUNS[id].cap)
  assert(!s.projectiles.length&&restore(JSON.stringify(s),s.op))
  continue
 }
 assert.equal(s.stats.shots,id==='af2011'?2:1,id)
 if(['gaemse','hornisse','murmeltier','gletscher'].includes(id)){
  const copy=restore(JSON.stringify(s),s.op)
  assert(copy&&!s.projectiles.length,id)
  if(id==='gaemse')assert(copy.w.seil136||g.mag===0)
  if(id==='hornisse')assert.deepEqual(copy.drohne136,s.drohne136)
  if(id==='murmeltier')assert.deepEqual(copy.boden138,s.boden138)
  continue
 }
 if(id==='af2011')assert.equal(s.projectiles.length,2)
 const q=s.projectiles[0]
 assert(q&&q.age>0&&q.item===id,id)
 assert.deepEqual(q.setup,config(g))
 const raw=JSON.stringify(s),copy=restore(raw,s.op)
 assert(copy,id+' beim Flug laden')
 assert.deepEqual(copy.projectiles,s.projectiles)
 assert.equal(focusLeft(copy),0);assert.equal(copy.energy,100)
 for(let n=0;n<4;n++){step(copy,{},dt);step(s,{},dt)}
 assert.deepEqual(copy.projectiles,s.projectiles,id+' eigene Geschwindigkeit nach Fortsetzen')
 if(!q.rays)continue
 for(const diff of [{age:3},{age:-1},{range:1000},{hand:'L'},{owner:'guard'},{setup:{...q.setup,magazine:'falsch'}},
   {damage:q.damage+1},{rays:[]},{rays:[...q.rays,...q.rays]},{rays:[{...q.rays[0],direction:{x:1,y:1,z:1}}]}]){
  const fail=JSON.parse(raw)
  Object.assign(fail.projectiles[0],diff)
  assert(!restore(JSON.stringify(fail),s.op),id+' beschädigte Fluggruppe '+Object.keys(diff))
 }
}
{
 const s=fresh(),e=s.enemies[0],events=[]
 Object.assign(e,{x:29,y:0,z:33})
 press(s);guard(s,e)
 for(let n=0;n<10;n++)step(s,{},dt)
 const raw=JSON.stringify(s),copy=restore(raw,s.op)
 assert(copy)
 assert.equal(focusLeft(copy),0);assert.equal(copy.energy,100)
 const q=copy.projectiles[0],before=q.rays[0].z
 step(copy,{},dt)
 assert(Math.abs(q.rays[0].z-before-q.rays[0].direction.z)<1e-7)
 for(let n=1;n<15;n++)step(copy,{},dt,a=>events.push(a))
 assert.equal(copy.p.armor,26)
 assert.equal(events.filter(a=>a.name==='hurt').length,1)
 const spoof=JSON.parse(raw)
 spoof.projectiles[0].shooter=900
 assert(!restore(JSON.stringify(spoof),s.op))
}
// Dreimal sieben gegnerische Körner, gleichzeitig neun aus der Rotation.
// Ein Ton pro Ladung. Jedes Korn muss dennoch seinen Schaden verursachen.
{
 const s=fresh(),e=s.enemies[0],events=[],emit=a=>events.push(a)
 press(s)
 for(const [index,x] of [29,28,30].entries()){
  const guard=s.enemies[index]
  Object.assign(guard,{x,y:0,z:33,yaw:Math.PI,hp:230})
  fireBack(s,guard,eyes(guard),eyes(s.p),false,emit,{id:'double',damage:3,range:17,spread:.004})
 }
 player(s,'rotation',emit,{pitch:-.06,spread:.002})
 assert.deepEqual(s.projectiles.map(q=>q.rays.length),[7,7,7,9])
 const pending=structuredClone(s.projectiles)
 fly(s,0,emit,0);assert.deepEqual(s.projectiles,pending)
 for(let i=0;i<40;i++){
  assert(validProjectiles(s))
  step(s,{},dt,emit)
 }
 assert.equal(e.hp,230-9*13);assert.equal(s.p.hp+s.p.armor,130-21*3)
 assert.equal(s.stats.shots,1);assert.equal(s.stats.hits,9)
 assert.deepEqual(events.filter(e=>e.type==='blood').map(q=>q.pellets),[9])
 assert.equal(events.filter(e=>e.name==='hurt').length,3)
 assert.equal(s.projectiles.length,0)
}
// Auch beim Speichern zwischen den zwei Oberflächen einer Platte sind
// Eintritt und Austritt je ein Kontakt. Weiche Ladungen bleiben im Holz.
for(const load of ['hard','soft']){
 const s=fresh(null),e=s.enemies[0],out=[],emit=a=>out.push(a)
 press(s)
 Object.assign(s.p,{x:3,z:45.5,yaw:0,pitch:0,eye:1})
 Object.assign(e,{x:3,z:43.6})
 player(s,'pistol',emit,{load,damage:load==='hard'?37:27,range:33})
 fly(s,0,emit,dt)
 assert.equal(e.hp,85)
 if(load==='soft'){
  assert.equal(s.projectiles.length,0)
  assert(!out.some(a=>a.action==='through'))
  continue
 }
 const q=s.projectiles[0].rays[0]
 assert(q.sheet&&q.sheet.mat==='wood')
 const saved=restore(JSON.stringify(s))
 assert(saved)
 q.sheet.exit.z+=.2
 assert(!restore(JSON.stringify(s)))
 fly(saved,dt,emit)
 assert.equal(saved.enemies[0].hp,55)
 assert.equal(saved.projectiles.length,0)
 assert.equal(saved.stats.hits,1)
 assert.equal(out.filter(a=>a.action==='through').length,1)
}
// Die Öffnung des grossen Deckblatt-Fensters und die verkürzte Zeit
// nach einem Schuss bestimmen tatsächlich, ob ein Geschoss abgefangen wird.
{
 const s=fresh(),g=carry(s,'shield')
 g.alt=true;s.p.pitch=s.p.yaw=s.w.aim=0
 const p=eyes(s.p),src={x:p.x-.143,y:p.y+.038,z:p.z-4},dir=vec(Math.PI)
 assert.equal(guardPlane(s,src,dir,9,p),3.48)
 g.extra='window'
 for(let i=1;i<=3;i++){
  const t=guardPlane(s,src,dir,9,p)
  assert.equal(t,3.48)
  shieldImpact(s,{x:src.x,y:src.y,z:src.z+t},noop)
  assert.equal(g.glas142,i)
 }
 assert.equal(guardPlane(s,src,dir,9,p),undefined)
 g.extra='none';g.fireAt=s.t+.08
 assert.equal(guardPlane(s,src,dir,9,p),undefined)
 g.extra='guard';assert.equal(guardPlane(s,src,dir,9,p),3.48)
}
// Identische Waffenhaltung und mechanische Zeit liefern dieselbe gezogene
// Richtung, unabhängig vom Fokus. Die Profile behalten zusätzlich ihren Fall.
for(const id of Object.keys(flightProfiles))for(const alt of ['nail','flare','rivet'].includes(id)?[false,true]:[false]){
 const trajectories=[]
 for(const slow of [false,true]){
  const s=fresh(),g=carry(s,id),out=[],emit=a=>out.push(a)
  if(slow)press(s)
  g.alt=alt
  abschuss(s,id,emit)
  const a=out.find(e=>e.type==='shot'),q=s.projectiles[0]
  assert(a&&a.kreis&&a.alt===alt)
  assert(q&&q.item===id&&q.alt===alt)
  trajectories.push([a.kreis,a.seed,a.yaw,a.pitch,q.origin,q.direction,q.vx,q.vy,q.vz,q.damage])
 }
 assert.deepEqual(trajectories[0],trajectories[1],id+' gleiche Mechanik')
}
// Abzug und Lauf teilen den Vorrat, die Hände behalten eigene Mündungen.
// Gleichzeitig fliegt Schrot der Wache auf einer getrennten Uhr.
function automatic(id,fps){
 const s=fresh(),g=carry(s,id),shots=[],born=[],spent=[],hits=[],groups=new Set()
 const e=s.enemies[0]
 if(id==='eagle')Object.assign(g,{akimbo:true,left:g.mag,leftLoaded:true,reserve:g.reserve-g.mag})
 const emit=a=>{
  if(a.type==='shot')shots.push([a.id,a.hand,a.origin.x,a.pellets])
  if(a.type==='case')spent.push(a.hand)
  if(a.type==='boom')hits.push(a.id)
 }
 let peak=0
 play(fps,k=>{
  const pressed=k===1||k===121||k===241
  step(s,{slowPress:k===1,fire:id==='rotation'||pressed,pressed},dt,emit)
  if(k===4){
   // Schrot stammt aus dem echten Fächer von fireBack, ohne den Gegner
   // umzusetzen oder die Patrouille anzuhalten.
   const target={...eyes(e),z:e.z+14}
   guard(s,e,emit,target,'double')
  }
  let count=0
  for(const q of s.projectiles){
   count+=q.rays?.length||1
   if(groups.has(q))continue
   groups.add(q)
   born.push([k,q.item,q.owner,q.hand,q.origin.x,q.rays?.length||1])
  }
  peak=Math.max(peak,count)
  assert(validProjectiles(s),id+' '+k)
  return k===360
 })
 assert.equal(s.stats.shots,shots.length);assert.equal(shots.length,born.filter(a=>a[2]==='player').length)
 assert.equal(g.mag+(g.left||0),GUNS[id].cap*(g.akimbo?2:1)-shots.length)
 if(id==='rotation'){
  assert(shots.length>=6&&shots.every(a=>a[3]===9))
  assert.equal(spent.length,shots.length)
  assert(peak>=16)
 }else if(id==='eagle'){
  assert.deepEqual(shots.map(a=>a[1]),['R','L','R'])
  assert(shots[0][2]>shots[1][2])
  assert.deepEqual(spent,['R','L','R'])
 }else{
  assert.equal(hits.length,shots.length)
  assert.equal(g.chambers.filter(a=>a==='spent').length,shots.length)
 }
 assert(born.some(a=>a[2]==='guard'&&a[5]===7))
 return {shots,born,spent,hits,peak}
}
for(const id of ['rotation','eagle','sechser']){
 const first=automatic(id,30)
 for(const fps of [60,120,144])assert.deepEqual(automatic(id,fps),first,id)
 console.log(id,first.shots.length,'Schüsse,',first.spent.length,'Auswürfe,',first.hits.length,'Explosionen,',first.peak,'Geschosse gleichzeitig')
}
console.log('Normalspiel, Start, Abbruch, Flugbahn, Montage, Pause, Schrot, Gegenfeuer, Altstand und Fortsetzen für alle schiessenden Modelle geprüft.')

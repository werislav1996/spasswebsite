// Isolierte Spielsituationen. Die beiden vollständigen Eingabefahrten stehen in route.mjs.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {aimHit,ai,fly,hurt,injure,notice,shot,toss} from '../combat.js'
import {clear,eyes,vec,stand,smokeFree} from '../space.js'
import {makeGun,current,muzzle,updateWeapons} from '../weapons.js'
import {save,load} from '../save.js'
const dt=1/120
function setup(){
  const s=newGame(),events=[],emit=e=>events.push(e)
  s.t=8;s.flags.shot=true;s.vanAt=0;s.flags.call=true
  Object.assign(s.p,{x:17,z:63,yaw:0,pitch:0})
  const e=s.enemies[0]
  Object.assign(e,{x:17,z:55,yaw:Math.PI})
  return {s,e,events,emit,run:(n,fn=ai)=>{
    for(let i=0;i<n;i++){s.t+=dt;fn(s,dt,emit)}
  }}
}
function fire(s,emit,id='pistol',aim=true){
  if(id!=='pistol'){
    s.w.slots[1]=makeGun(id)
    s.w.slot=1
  }
  s.w.aim=aim?1:0
  updateWeapons(s,{fire:true,pressed:true,aim},dt,e=>{
    if(e.type==='shot')shot(s,e,emit)
    else emit(e)
  })
}

// Das Tor lässt erst Licht auf die Füsse, danach den Blick und zuletzt Martin durch.
{
  const {s}=setup()
  s.flags.entry=true;s.entryAt=s.t
  const sight=y=>clear(s,{x:22,y,z:34},{x:22,y,z:30})
  assert(!sight(.12));assert(!sight(1.65));assert(!stand(s,22,0,32))
  s.t+=.21
  assert(sight(.12));assert(!sight(1.65));assert(!stand(s,22,0,32))
  s.t+=.37
  assert(sight(1.65));assert(stand(s,22,0,32))
}
// Verdeckter Mensch bleibt trotz langer Sichtachse und vorher gefülltem Zielpunkt geschützt.
{
  const {s,e,events,emit,run}=setup()
  Object.assign(s.p,{x:29,z:69})
  Object.assign(e,{x:29,z:64.1,state:'combat',wind:s.t+.1,aim:eyes(s.p),lastSeen:s.t,goal:{x:29,y:0,z:69}})
  assert(!clear(s,eyes(s.p),eyes(e)))
  assert(!aimHit(s,eyes(s.p),vec(0),20).victim)
  fire(s,emit)
  assert(events.some(x=>x.type==='impact'))
  assert(!events.some(x=>x.type==='kill'))
  const armor=s.p.armor
  run(20)
  assert.equal(s.p.armor,armor)
  assert.equal(e.hp,85)
}
// Torpfosten zwischen Auge und Waffenlauf. Sichtstrahl und Ziel frei, Schuss blockiert.
{
  const {s,e,emit,events}=setup()
  Object.assign(s.p,{x:24.9,z:66.56})
  Object.assign(e,{x:24.9,z:59.4})
  assert(stand(s,s.p.x,0,s.p.z,.32))
  assert.equal(aimHit(s,eyes(s.p),vec(0),20).victim,e)
  assert(!clear(s,eyes(s.p),muzzle(s),0))
  fire(s,emit,'pistol',false)
  assert.equal(e.hp,85)
  assert.equal(events.filter(x=>x.type==='impact').length,1)
  assert(events.some(x=>x.type==='sound'&&x.name==='metal'))
}
// Ein später Arrayeintrag, der schon ausholt, belegt einen der vier verfügbaren Plätze.
{
  const {s,emit}=setup()
  s.stage=2;s.flags.entry=true
  for(const [i,e] of s.enemies.slice(0,5).entries())
    Object.assign(e,{x:17+(i-2)*.6,z:56,yaw:Math.PI,kind:'guard',state:'combat',check:10,
      visible:true,wind:i===4?s.t+.3:0,aim:eyes(s.p),lastSeen:s.t,shot:0})
  ai(s,dt,emit)
  assert.equal(s.enemies.filter(e=>e.wind>0).length,4)
  assert.equal(s.enemies[4].wind,8.3)
}
// Schrot ist genau eine geladene Patrone, mit zehn getrennten Strahlen.
{
  const {s,e,events,emit}=setup()
  s.p.pitch=-.22;e.z=60
  fire(s,emit,'pump')
  const shots=events.filter(x=>x.type==='shot')
  assert.equal(shots.length,1);assert.equal(shots[0].pellets,10)
  assert.equal(current(s.w).mag,4);assert.equal(s.stats.shots,1)
  const splash=events.filter(x=>x.type==='blood')
  assert.equal(splash.length,1);assert(splash[0].pellets>=4)
  assert.equal(splash[0].pellets,s.stats.hits)
  assert.equal(events.filter(x=>x.type==='sound'&&x.name==='flesh').length,1)
  assert.equal(events.filter(x=>x.type==='kill').length,1)
}
// Falke verursacht beim Loslassen noch keinen Schaden. Beim Holz bleibt ein Bolzen.
{
  const {s,e,events,emit,run}=setup()
  fire(s,emit,'bow')
  assert.equal(s.projectiles.length,1);assert.equal(e.hp,85)
  run(8,fly);assert.equal(e.hp,85)
  run(20,fly);assert.equal(e.hp,0)
  assert.equal(events.filter(x=>x.type==='kill'&&x.id==='bow').length,1)
}
{
  const {s,emit,run}=setup()
  Object.assign(s.p,{x:17.35,z:74,yaw:-Math.PI/2,pitch:0})
  fire(s,emit,'bow');run(15,fly)
  assert.equal(s.bolts.length,1)
  const before=current(s.w).reserve
  assert.equal(focus(s)?.key,'bolt')
  step(s,{use:true},dt,emit)
  assert.equal(s.bolts.length,0);assert.equal(current(s.w).reserve,before+1)
}
// Zwei Kontakte für beide Wurfbögen. Kurzer und langer Wurf erreichen verschiedene Punkte.
function throwToStreet(high){
  const {s,emit,events,run}=setup()
  Object.assign(s.p,{x:39,z:78,yaw:Math.PI/2,pitch:0})
  toss(s,'grenade',high,emit)
  run(250,fly);assert.equal(events.filter(e=>e.type==='boom').length,0)
  run(12,fly)
  assert.equal(events.filter(e=>e.type==='sound'&&e.name==='bounce').length,2)
  assert.equal(events.filter(e=>e.type==='boom').length,1)
  assert.equal(s.projectiles.length,0)
  return events.find(e=>e.type==='boom').pos.x
}
assert(throwToStreet(true)>throwToStreet(false)+5)
{
  const {s,e,emit,events,run}=setup()
  Object.assign(s.p,{x:27,z:68})
  Object.assign(e,{x:27,z:65})
  Object.assign(s.enemies[1],{x:28,z:68})
  s.projectiles.push({x:27,y:.065,z:67,item:'grenade',born:5,vx:0,vy:0,vz:0,bounces:2})
  run(1,fly)
  assert.equal(e.hp,85);assert.equal(s.enemies[1].hp,0);assert(s.p.armor<30)
  assert(events.some(e=>e.type==='kill'&&e.id==='grenade'))
}
// Gedämpfte Schussquelle bleibt unterhalb des Hörbereichs. Ein geworfenes Objekt lockt die Wache.
{
  const {s,e,emit}=setup()
  s.p.yaw=Math.PI/2
  current(s.w).muzzle='suppressor';current(s.w).alt=current(s.w).silencer=true
  fire(s,emit)
  assert.equal(e.state,'patrol')
  notice(s,{x:18,y:0,z:59},11,true)
  assert.equal(e.state,'inspect')
  assert.deepEqual(e.goal,{x:18,y:0,z:59})
  assert.equal(s.enemies[3].state,'patrol')
}
// Funker benötigt ein unterbrechbares Fenster. Störung vor dem Meldeende verhindert Alarm.
for(const interrupt of [false,true]){
  const {s,e,events,run,emit}=setup()
  e.kind='radio';s.enemies[1].kind='guard'
  for(let i=0;i<200&&e.state!=='report';i++)run(1)
  assert.equal(e.state,'report');assert(Math.abs(e.until-s.t-1.3)<.001)
  assert(events.some(e=>e.type==='sound'&&e.name==='radio'))
  run(122);assert.equal(s.stats.alarms,0)
  if(interrupt)fire(s,emit)
  run(65)
  assert.equal(s.stats.alarms,interrupt?0:1)
  assert.equal(events.some(e=>e.type==='sound'&&e.name==='alarm'),!interrupt)
}
// Griff ist richtungsabhängig. Verbündete fehlen in der Zielmenge, die abgelegte Wache ist auffindbar.
{
  const {s,e,emit,events,run}=setup()
  e.z=61.67
  assert.notEqual(focus(s)?.key,'grip')
  e.yaw=0
  assert.equal(focus(s)?.key,'grip')
  step(s,{use:true},dt,emit)
  assert.equal(s.stats.ko,1);assert.equal(s.stats.kills,0);assert.equal(e.state,'ko')
  assert.equal(events.filter(e=>e.type==='kill'&&e.ko).length,1)
  const witness=s.enemies[1]
  Object.assign(witness,{x:15,z:59,yaw:0,state:'patrol',checkBody:0,check:0})
  run(30);assert(e.found)
}
// Scharniere müssen auf verschiedenen Seiten getroffen werden. Ein Treffer von hinten genügt.
for(const way of ['hinges','flank','bundle']){
  const {s,emit,events}=setup()
  s.stage=5;s.flags.swap=true
  const boss=s.enemies.at(-1)
  Object.assign(boss,{x:17,y:0,z:55,yaw:Math.PI})
  const hit=(x,id='pistol')=>injure(s,boss,37,{x,y:1.28,z:55},id,emit)
  hit(17);assert.equal(boss.hp,300)
  if(way==='hinges'){
    hit(16.6);hit(16.6);assert(boss.shield);assert.equal(boss.hp,300);hit(17.4)
  }else if(way==='flank'){s.p.z=52;hit(17)}
  else hit(17,'bundle')
  assert(!boss.shield);assert(s.flags.broken)
  assert.equal(events.filter(e=>e.type==='say'&&e.key==='shield').length,1)
}
// Rauch verdeckt die Sicht zeitlich begrenzt, die Weste fängt Schaden vor Gesundheit ab.
{
  const {s,e,emit,run}=setup()
  s.clouds.push({x:17,y:1,z:59,until:s.t+.5})
  assert(!smokeFree(s,eyes(s.p),eyes(e)))
  run(63,fly);assert(smokeFree(s,eyes(s.p),eyes(e)))
  hurt(s,15,e,emit);assert.equal(s.p.hp,100);assert.equal(s.p.armor,15)
  s.held='chair';s.durability=4
  for(let i=0;i<4;i++)hurt(s,12,e,emit)
  assert.equal(s.held,null);assert.equal(s.p.armor,15)
  hurt(s,24,e,emit);assert.equal(s.p.hp,91)
}
// Tod überschreibt den letzten Kontrollpunkt nicht und führt keinen gepufferten Schuss aus.
{
  const s=newGame(),events=[],emit=e=>events.push(e)
  save(s)
  hurt(s,200,s.enemies[0],emit);assert.equal(s.mode,'dead')
  assert.equal(save(s),false)
  step(s,{pressed:true,fire:true},dt,emit)
  assert.equal(events.filter(e=>e.type==='dead').length,1)
  const next=load()
  assert.equal(next.p.hp,100);assert.equal(next.p.armor,30);assert.equal(next.mode,'play')
  assert.equal(next.stats.shots,0)
  Object.assign(current(next.w),{mag:0,reserve:0})
  step(next,{},dt,emit);assert.equal(current(next.w).reserve,12)
}
console.log('Kollision, Waffen, Granate, KI, Funkfenster, Griff, Schild, Rauch, Schaden und Wiederaufnahme bestanden.')

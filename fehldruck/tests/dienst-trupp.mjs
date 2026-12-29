// node tests/dienst-trupp.mjs
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {impact} from '../environment.js'
import {ai,fly,injure,shot,sprintContact} from '../combat.js'
import {clearLane,startDuty} from '../dienst-trupp.js'
import {split,villaReserve} from '../dienst-wege.js'
import {validDuty} from '../dienst-einsatz.js'
import {role} from '../dienst.js'
import {bodyStep,fallBudget,weaponStep} from '../dienst-sturz.js'
import {eyes,face,dist,stand,vec,wall} from '../space.js'
import {restore} from '../save.js'
import {pickup,updateWeapons,current,GUNS} from '../weapons.js'

const dt=1/120,nop=()=>{}
function scene(id=0,op='tower'){
 const s=newGame(false,op),events=[],emit=q=>events.push(q),e=s.enemies[id]
 for(const other of s.enemies)other.stun=99
 e.stun=0;s.t=10
 const run=n=>{for(let i=0;i<n;i++){s.t+=dt;ai(s,dt,emit);fly(s,dt,emit)}}
 return {s,e,events,emit,run}
}
function upstairs(s){
 Object.assign(s,{stage:3,t:10,openAt:1,liftExitAt:1.55})
 Object.assign(s.flags,{ausweis:true,negativ:true,lift:true})
}
// Der hörbare Durchbruch führt den zweiten Schützen um den Tisch. Der
// Laufweg und der angefangene Auftrag überleben einen Kontrollpunkt.
{
 const {s,e,emit,events,run}=scene(13)
 upstairs(s);s.checkpoint=3;s.openAt=8;s.liftExitAt=8.55
 Object.assign(s.flags,{riding:true,warnLeft:true,warnRight:true})
 Object.assign(s.p,{x:25.8,y:10,z:5.91})
 impact(s,wall(s,eyes(s.p),vec(-Math.PI/2),9),{id:'dive'},emit)
 Object.assign(s.p,{x:21,y:10,z:5.9,crouch:true,eye:1.05})
 run(9)
 assert.equal(e.tactic?.kind,'advance')
 assert(restore(JSON.stringify(s),'tower'))
 assert(stand(s,18,10,6,.34))
 run(428)
 assert(e.x<20.22&&e.z<7.13)
 assert(events.some(q=>q.text==='Ich gehe durchs Büro!'))
 assert(events.some(q=>q.name==='step'))
}
{
 const {s,e,events,run}=scene(24)
 upstairs(s);Object.assign(s.p,{x:35,y:15,z:15})
 e.yaw=face(e,s.p)
 run(530)
 assert(events.some(q=>q.type==='hostile'))
 assert(events.some(q=>q.action==='relocate'&&q.attacker===e.id))
 assert(dist(e,e.home)>2.3)
}
for(const abort of [true,false]){
 const {s,e,events,run,emit}=scene(2)
 Object.assign(s.p,{x:12,y:0,z:18.35});e.yaw=face(e,s.p)
 run(65);assert.equal(e.state,'report')
 if(abort)injure(s,e,160,eyes(e),'pistol',emit)
 run(197)
 assert.equal(events.some(q=>q.text==='Er ist in der Loge!'),!abort)
 assert.equal(s.stats.alarms,Number(!abort))
}
// Die dünne Scheibe liegt zwischen Abzug und erstem Kontakt. Nach dem
// Durchtritt kann die Wache ausweichen oder neu in die Flugbahn treten.
for(const fps of [30,60,120])for(const id of ['bow','nail','rivet'])for(const moves of ['in','out','still']){
 const {s,e,events,emit}=scene(13)
 upstairs(s);s.energy=0
 Object.assign(e,{x:20.2,z:moves==='in'?6.51:6,y:10})
 Object.assign(s.p,{x:25.4,y:10,z:6,yaw:-Math.PI/2})
 assert(stand(s,e.x,e.y,e.z)&&stand(s,s.p.x,s.p.y,s.p.z))
 assert.equal(wall(s,eyes(s.p),vec(s.p.yaw),6).body.damageId,'sprung-20')
 shot(s,{id,origin:eyes(s.p),seed:1,pellets:1,yaw:s.p.yaw,pitch:0,spread:0,damage:148,range:22},emit)
 assert.equal(s.projectiles.length,1);assert.equal(s.energy,0);assert.equal(e.hp,85);assert(!s.damage['sprung-20'])
 for(let frame=0;frame<fps*.25;frame++)for(let n=0;n<120/fps;n++){
  s.t+=dt
  if(moves==='in')e.z-=dt*4.7
  if(moves==='out')e.z+=dt*5.3
  fly(s,dt,emit)
 }
 assert(s.damage['sprung-20'])
 const hits=Number(moves!=='out')
 assert.equal(events.filter(v=>v.type==='damage'&&v.id==='sprung-20').length,1)
 assert.equal(events.filter(v=>v.type==='blood').length,hits,id+' '+moves)
 assert.equal(s.stats.hits,hits);assert.equal(s.energy,50*hits)
 assert(!events.some(v=>v.type==='trace'))
}
// Speichern mitten im Holz. Die Austrittsenergie gilt auf beiden Seiten
// des Kontrollpunkts einmal. Das eigentliche Gewehr blieb unverändert.
{
 const {s,e,emit,events}=scene(0,null)
 s.flags.shot=s.flags.call=true;s.vanAt=0;s.energy=0
 Object.assign(s.p,{x:3,z:46,eye:1,yaw:0})
 Object.assign(e,{x:3,z:43.6})
 shot(s,{id:'rivet',alt:true,origin:eyes(s.p),seed:1,pellets:1,yaw:0,pitch:0,spread:0,damage:157,range:20},emit)
 for(let i=0;i<10&&!s.projectiles[0]?.sheet;i++){s.t+=dt;fly(s,dt,emit)}
 assert(s.projectiles[0]?.sheet)
 const saved=restore(JSON.stringify(s))
 assert(saved)
 s.projectiles[0].sheet.left=99;assert(!validDuty(s))
 for(let i=0;i<16;i++){saved.t+=dt;fly(saved,dt,emit)}
 assert.equal(saved.stats.hits,1);assert.equal(saved.energy,25)
 assert.equal(events.filter(q=>q.action==='through').length,1)
}
// Ein gespeichertes Magazin behält den nächsten mechanischen Schritt.
// Mit denselben Eingaben müssen die restlichen Vorgänge, Auswürfe und
// der Patronenbestand dem ununterbrochenen Lauf entsprechen.
for(const id of ['bow','nail','rivet','mp','rifle']){
 const s=newGame()
 s.t=4;s.items[id]=pickup(s.w,s.items[id],1)
 const g=current(s.w)
 g.mag=0
 function advance(v,reload=false,emit=nop){
  v.t+=dt;updateWeapons(v,{reload},dt,emit)
 }
 advance(s,true);assert(s.w.reload)
 const initial=g.reserve
 const boundaries=s.w.reload.marks.filter(([,a])=>['out','insert','lock','boltBack','boltForward','string','valve'].includes(a))
 assert(boundaries.length)
 for(const [t,k] of boundaries){
  while(s.t<s.w.reload.start+t)advance(s)
  const save=restore(JSON.stringify(s)),copy=structuredClone(s)
  assert(save,id+' nach '+k)
  const finish=v=>{
   const calls=[]
   for(let i=0;i<500&&v.w.reload;i++)advance(v,false,a=>calls.push([a.type,a.action,a.remaining]))
   assert(!v.w.reload)
   const q=current(v.w)
   assert.equal(q.mag,GUNS[id].cap);assert.equal(q.mag+q.reserve,initial)
   return calls
  }
  assert.deepEqual(finish(save),finish(copy),id+' nach '+k)
 }
}
console.log('30/60/120 Hz · Falke, Locher, Nietwerk · bewegte Ziele, Glas und Wiedereinstieg im Holz bestanden.')

// Ein Streifer ändert die Haltung. Wirksame Treffer, der Gurtkasten und
// ein Schulterstoss brechen dagegen die Angriffsvorbereitung ab.
for(const mode of ['graze','heavy','head','belt','sprint','shield']){
 const {s,e,emit}=scene(mode==='belt'?19:mode==='shield'?12:13)
 upstairs(s)
 Object.assign(e,{x:29,y:10,z:11,yaw:Math.PI,state:'combat',aim:eyes(s.p),wind:s.t+.28,burstLeft:2})
 Object.assign(s.p,{x:29,y:10,z:10.3})
 if(mode==='shield'||mode==='sprint'){
  assert.equal(sprintContact(s,e,emit),mode==='sprint')
  assert.equal(e.hp,mode==='shield'?118:85)
 }else{
  const at={x:e.x-(mode==='belt'?.21:0),y:e.y+(mode==='head'?1.62:1.05),z:e.z}
  injure(s,e,mode==='belt'?13:5,at,mode==='heavy'?'rifle':'mp',emit,{direct:true,owner:'player'})
 }
 assert.equal(!!e.wind,mode==='graze'||mode==='shield',mode)
 assert.equal(!!e.burstLeft,!!e.wind)
 if(mode==='belt')assert(e.beltBroken&&e.ammo===0)
}
// Zwei räumlich getrennte Trupps können zugleich vorgehen. Innerhalb des
// Nahbereichs darf ein dritter Trupp weder flanken noch einen dritten
// gefährlichen Winkel auf dasselbe Ziel eröffnen.
{
 const {s,emit}=scene()
 const pts=[[18.5,31.7],[21.5,31.7],[41.7,31],[43.7,31],[16.2,35],[18.2,35]]
 for(const [i,[x,z]] of pts.entries()){
  const e=s.enemies[i]
  Object.assign(e,{x,z,state:'combat',visible:true,lastSeen:s.t,stun:0,goal:{x:29,y:0,z:36}})
 }
 for(const i of [0,2,4]){
  const e=s.enemies[i]
  assert.equal(split(s,e,s.enemies[i+1],()=>({x:e.x,y:e.y,z:e.z-.5}),emit),i!==4)
 }
 assert(validDuty(s))
 const [a,b,c]=s.enemies,goal={x:29,y:0,z:34}
 Object.assign(a,{x:18,z:34,aim:goal,wind:11})
 Object.assign(b,{x:29,z:20,aim:goal,wind:11})
 Object.assign(c,{x:39,z:34,goal})
 Object.assign(s.p,goal)
 assert(!clearLane(s,c))
 b.wind=0;assert(clearLane(s,c))
}
// Die Wache hält die alte Kante. Der Spieler ist bereits quer ausgewichen.
{
 const {s,e,run,events}=scene(19)
 upstairs(s)
 Object.assign(e,{x:29,y:0,z:24,yaw:Math.PI,state:'combat',lastSeen:s.t-.27,
  goal:{x:29,y:0,z:34},lastEdge:{x:29,y:1.55,z:34,at:s.t-.27},check:99})
 Object.assign(s.p,{x:34,y:0,z:34})
 const armor=s.p.armor
 run(160)
 const rounds=events.filter(q=>q.suppressing)
 assert.equal(rounds.length,1);assert(Math.abs(rounds[0].end.x-29)<.01);assert.equal(s.p.armor,armor)
}
// Abgebrochene Türöffnung und freier Durchgang nach vollem Ausholen.
for(const abort of [true,false]){
 const {s,e,run,events,emit}=scene(8)
 Object.assign(e,{x:39.7,y:5,z:33.08,yaw:0,state:'inspect',check:90,until:30,goal:{x:39.7,y:5,z:30}})
 run(9)
 assert.equal(e.tactic?.kind,'breach')
 assert(events.some(q=>q.text==='Tür auf, zurücktreten!'));assert(!s.damage['tuer-archiv'])
 if(abort)injure(s,e,180,eyes(e),'rifle',emit)
 run(115);assert.equal(!!s.damage['tuer-archiv'],!abort)
}
// Granate nur nach beobachtetem Verharren, freiem Bogen, freiem seitlichem
// Ausweg und Abstand zu Kollegen. Ein wirksamer Treffer stoppt das Ausholen.
for(const mode of ['normal','ally','load','abort','lift','smoke']){
 const {s,e,emit,run,events}=scene(17)
 upstairs(s);startDuty(s);s.t=mode==='load'?10.3:16
 assert.equal(role(e,s),'grenadier')
 for(const o of s.enemies)if(o!==e){o.x=3;o.z=22}
 Object.assign(e,{x:29,z:23,y:0,goal:{x:29,z:34,y:0},lastEdge:{x:29,z:34,y:1.55,at:s.t-.57},
  linger:{x:29,z:34,y:0,since:s.t-4.1},lastSeen:s.t-.57,state:'combat',check:99,shot:66,yaw:Math.PI})
 if(mode==='ally')Object.assign(s.enemies[0],{x:29,y:0,z:35})
 if(mode==='lift')s.transit={kind:'lift'}
 if(mode==='smoke')s.clouds.push({x:29,y:1,z:29,until:99})
 run(39)
 assert.equal(e.tactic?.kind==='grenade',mode==='normal'||mode==='abort')
 assert(!s.projectiles.length)
 if(mode==='abort')injure(s,e,23,eyes(e),'pistol',emit)
 run(112)
 assert.equal(s.projectiles.length,Number(mode==='normal'))
 if(mode==='normal'){
  assert(validDuty(s))
  const restored=structuredClone(s)
  restored.projectiles[0].shooter=-1;assert(!validDuty(restored))
  assert(events.some(q=>q.text==='Granate, weg von der Deckung!'))
 }
 run(274)
 const explosions=events.filter(q=>q.type==='boom')
 assert.equal(explosions.length,Number(mode==='normal'))
 if(explosions.length)assert(dist(explosions[0].pos,{x:29,z:34})<.4)
}
{
 const {s,e,events}=scene(17)
 Object.assign(s.p,{x:29,z:34})
 const q={item:'guardGrenade',owner:'guard',shooter:e.id,x:29,y:.07,z:34,vx:0,vy:0,vz:0,bounces:2,born:s.t-2.1}
 s.projectiles.push(q)
 const v=restore(JSON.stringify(s),'tower');assert(v)
 const armor=v.p.armor
 for(let n=0;n<148;n++){v.t+=dt;fly(v,dt,q=>events.push(q))}
 assert.equal(v.p.armor,armor);assert.equal(v.projectiles.length,1)
 assert(events.some(q=>q.text==='Granate, weg von der Deckung!'))
 for(let n=0;n<65;n++){v.t+=dt;fly(v,dt,q=>events.push(q))}
 assert(v.p.armor<armor);assert.equal(v.projectiles.length,0)
}
{
 const {s,e,emit,events}=scene(19)
 upstairs(s)
 Object.assign(s.p,{x:29,y:0,z:34})
 Object.assign(e,{x:29,y:0,z:24,state:'combat',visible:true,yaw:Math.PI,goal:{x:29,y:0,z:34}})
 injure(s,e,54,{x:29,y:1,z:24},'mp',emit)
 assert(e.withdrawUntil>s.t&&s.clouds.length===1)
 assert(events.some(q=>q.text==='Rauch, wir gehen zurück!'))
 const {x,y,z}=e
 injure(s,e,1,{x,y:y+1,z},'mp',emit)
 assert.equal(e.evidence,'impact')
}
{
 const {s,emit,events,run}=scene(8,'villa')
 s.enemies[11].stun=0;s.flags.shot=false;run(12);assert(!s.flags.villaReady)
 s.stats.alarms=1;run(1632);assert(s.flags.villaReady)
 s.flags.druckLaeuft=true
 const before=s.enemies.map(({x,y,z})=>({x,y,z}))
 villaReserve(s,emit);villaReserve(s,emit)
 assert.equal(events.filter(q=>q.action==='reserve').length,2)
 assert(validDuty(s))
 for(const id of [8,11]){
  const e=s.enemies[id]
  assert.equal(role(e,s),'elite');assert(e.dispatch)
  assert.equal(dist(e,before[id]),0)
 }
 run(872)
 for(const id of [8,11])assert(dist(s.enemies[id],s.enemies[id].dispatch)<1.03)
}
console.log('Lokale Flanken, Feuerwinkel, Streifer, Schild, Gurtkasten, Tür, Granaten, Funk und Elite geprüft.')

// Die drei Körperkontakte folgen der echten Treppe, den Holmen, der
// Bürowand und dem Schreibtisch. Nur ein kräftiger Treffer trägt hinüber.
function fall(x,y,z,yaw,push){
 const {s,e}=scene()
 upstairs(s);Object.assign(e,{x,y,z,yaw,hp:0,dead:s.t,fall:yaw,push,fallStyle:'back'})
 let furniture=false
 for(let i=0;i<555;i++){
  s.t+=dt;bodyStep(s,e,dt,nop,true)
  const top=e.bodyFall.nodes?.[2]
  if(top&&top.y>11.1&&top.z<8.4&&top.z>7.1)furniture=true
 }
 assert(!e.bodyFall.nodes);const where=[e.x,e.y,e.z]
 bodyStep(s,e,dt,nop,true);assert.deepEqual([e.x,e.y,e.z],where)
 return {e,furniture}
}
assert(fall(28,5,33.52,0,1.5).e.y>=4.98)
assert.equal(fall(28,5,33.52,0,6).e.y,0)
const stairs=fall(4,2.5,13,Math.PI,5).e
assert(stairs.z>14&&stairs.y<2&&stairs.bodyFall.roll>1)
assert(fall(21.8,10,8.85,0,8.6).furniture)
assert(fall(15,0,21,-Math.PI/2,5).e.x>14.1)
{
 const {s,e,emit,run}=scene()
 s.energy=0
 for(const q of s.enemies.slice(0,8))injure(s,q,500,eyes(q),'rifle',emit,{owner:'player',direct:true})
 assert.equal(s.energy,200)
 run(10)
 assert.equal(s.enemies.filter(q=>q.bodyFall?.nodes).length,fallBudget)
 const saved=restore(JSON.stringify(s),'tower');assert(saved)
 saved.enemies[0].bodyFall.nodes[0].vx=200;assert(!validDuty(saved))
 const prior=structuredClone(s.stats)
 run(515);assert.deepEqual(s.stats,prior);assert(!e.drop.motion)
 assert(!s.enemies.some(q=>q.bodyFall?.nodes))
}
{
 const {s,e}=scene()
 upstairs(s)
 e.drop={x:21.8,y:11.61,z:7.75,gun:{id:'mp'},yaw:0,motion:{vx:0,vy:0,vz:0,time:s.t,bounced:false}}
 for(let i=0;i<160;i++){s.t+=dt;weaponStep(s,e,dt,nop)}
 assert(!e.drop.motion&&e.drop.y>10.93&&e.drop.y<11.01)
 s.damage['tisch-20']={at:s.t-2,level:1,from:1}
 for(let i=0;i<155;i++){s.t+=dt;weaponStep(s,e,dt,nop)}
 assert(e.drop.y<10.1)
}
console.log('Stürze über Treppe und Brüstung, Möbel, Ruhephasen, Körperbudget, Speichern und Beute bestanden.')

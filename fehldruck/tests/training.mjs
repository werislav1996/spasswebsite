import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {book,countTime,recordEvent,prepareTrial,flushBook} from '../bilanz.js'
import {fireBack,hurt,injure,notice,active,shot} from '../combat.js'
import {einstiege} from '../trainingshof.js'
import {eintritt,neuAntreten} from '../training.js'
import {gefecht} from '../trainingsart.js'
import {focusLeft,focusReady} from '../fokus.js'
import {current} from '../weapons.js'
import {uebung} from '../trageplan.js'
import {clear,dist,eyes,stand,face,path} from '../space.js'
import {igniteTarget} from '../wirkung.js'
import {checkpoint} from '../progress.js'
import {save,load} from '../save.js'

const dt=1/120
const original=new Map([
 ['nassfutter.fehldruck.v2',JSON.stringify(newGame())],
 ['nassfutter.fehldruck.laufbahn.v1',JSON.stringify(book)]
])
const memory=new Map(original),writes=[]
globalThis.localStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>{writes.push(k);memory.set(k,v)}}
const vorher=structuredClone(book),spielstand=load()
assert(spielstand&&!spielstand.practice)
function fixture(training='combat'){
 const s=training==='combat'?newGame(training):newGame(false,'tower')
 const log=[],emit=e=>{log.push(e);recordEvent(s,e)}
 const tick=(n=1,i={})=>{for(let j=0;j<n;j++){
  if(s.practice)countTime(s)
  step(s,i,dt,s.practice?emit:e=>log.push(e))
 }}
 return {s,tick,log,emit}
}
function lethal(s,e,emit){injure(s,e,200,eyes(e),'rifle',emit,{owner:'player',direct:true})}
{
 const {s,tick,log,emit}=fixture()
 assert(gefecht(s)&&focusReady(s))
 assert.equal(s.enemies.length,3)
 assert(s.enemies.every(e=>active(s,e)&&e.group===1&&e.kind==='guard'&&stand(s,e.x,e.y,e.z)))
 assert(!active(s,{...s.enemies[0],id:9}))
 for(const [idx,q] of einstiege.entries()){
  const target=s.enemies[idx].home
  assert(eintritt(s,q,s.enemies[idx]))
  const route=path(s,q,target)
  assert(route.length&&dist(route.at(-1),target)<.8)
  assert(route.every(p=>stand(s,p.x,p.y,p.z,.3)))
 }
 const travel=[0,0,0]
 for(let n=0;n<36*120;n++){
  tick()
  for(const e of s.enemies){
   assert.equal(e.state,'patrol');assert(!e.visible&&!e.goal&&!e.spotted)
   travel[e.id]=Math.max(travel[e.id],dist(e,e.home))
   assert(stand(s,e.x,e.y,e.z,.28))
  }
 }
 assert(travel.every(d=>d>5),travel);assert.equal(s.alert,0)
 assert(!log.some(q=>['hostile','save','extraSave','chapter','collect'].includes(q.type)))
 assert.equal(s.p.hp,100)
 console.log('36 s Beobachtung, Wege ab Posten',travel.map(v=>v.toFixed(2)))
 s.trainingDamage=false
 const kontakt={x:18,y:0,z:44}
 notice(s,kontakt,19)
 const wach=s.enemies[0]
 assert.equal(wach.state,'inspect');assert.deepEqual(wach.goal,kontakt)
 assert(!wach.visible&&!wach.spotted)
 // Erst nach einer Sichtprüfung entsteht Zielwissen. Das Gegenfeuer
 // läuft auch bei abgeschaltetem Schaden bis in die Nachladephase.
 Object.assign(s.p,{x:18,z:52})
 let sight=0,cover=0,reload=0,flank=0
 for(let n=0;n<24*120;n++){
  tick()
  for(const e of s.enemies){
   if(e.evidence==='sight'&&e.spotted)sight++
   if(e.cover&&dist(e,e.cover)<.85)cover++
   if(e.reload>s.t)reload++
   if(e.wing||e.edge)flank++
  }
 }
 assert(sight&&cover&&reload&&flank,JSON.stringify({sight,cover,reload,flank}))
 assert.equal(s.p.hp,100);assert.equal(s.p.armor,30);assert(s.p.hurt>0)
 assert(log.some(e=>e.type==='hostile'))
 console.log('Sicht, Deckung, Nachladen, Flankieren in Takten',sight,cover,reload,flank)
 s.trainingDamage=true;hurt(s,200,wach,emit);assert.equal(s.mode,'dead')
 assert(!save(s));assert(checkpoint(s))
}
{
 const {s,tick,emit}=fixture()
 Object.assign(s.p,{x:18,z:35})
 const old=s.enemies.slice()
 for(const e of old)lethal(s,e,emit)
 assert(einstiege.every(q=>clear(s,eyes(s.p),eyes(q))))
 for(let j=0;j<8;j++)tick(120,{dx:.027})
 assert(s.enemies.every(e=>e.hp===0))
 Object.assign(s.p,{x:18,z:75})
 for(let j=0;j<121&&!s.enemies[0].hp;j++)tick()
 assert(s.enemies.every(e=>e.hp===85&&e.antritt&&dist(e,old[e.id])>2.5))
 for(const e of s.enemies){
  assert(einstiege.some(q=>dist(q,e)<.04))
  assert(!clear(s,eyes(s.p),eyes(e)))
 }
 tick(320);assert(s.enemies.every(e=>e.walk||e.phase>3))
 // Solange der Partner kämpft, bleibt die Position frei.
 lethal(s,s.enemies[0],emit)
 Object.assign(s.enemies[1],{state:'combat',lastSeen:s.t+40,stun:s.t+40})
 tick(840);assert.equal(s.enemies[0].hp,0)
}
{
 const {s,tick,emit,log}=fixture()
 const e=s.enemies[0]
 Object.assign(s.p,{x:18,z:59});Object.assign(e,{x:18,z:47,yaw:Math.PI})
 tick(1,{slowPress:true,pressed:true})
 fireBack(s,e,eyes(e),eyes(s.p),false,emit,{id:'mp',damage:7,range:30})
 assert(s.projectiles.length&&focusLeft(s))
 s.p.gasUntil=99;s.fireZones=[{}];s.fireWaves=[{}];s.muzzleFlash={};e.burn={}
 e.umgriff56=s.t;e.zeuge56={at:s.t,richtung:1}
 Object.assign(e,{state:'combat',wind:s.t+.02,aim:eyes(s.p),hazardGoal:eyes(s.p)})
 tick(1,{guide:true})
 assert(s.papier&&!gefecht(s)&&!s.projectiles.length&&!s.fireZones&&!s.fireWaves)
 assert(e.umgriff56==null&&!e.zeuge56)
 assert(!s.muzzleFlash&&!s.p.gasUntil&&!e.wind&&!e.burn&&!e.hazardGoal&&!focusLeft(s))
 const stop=structuredClone(s.enemies)
 tick(270,{grenade:true,slowPress:true});assert.deepEqual(s.enemies,stop)
 assert(!s.projectiles.length&&!s.pose&&!s.stats.shots)
 tick(1,{pressed:true});tick(35)
 assert.equal(s.papier.serie.length,1)
 tick(1,{guide:true});assert(s.papier.vorher)
 tick(1,{guide:true});assert(!s.papier&&focusReady(s))
 tick(102);assert.equal(s.p.armor,30);assert.equal(s.stats.shots,1)
 assert.equal(log.filter(e=>e.type==='hostile').length,1)
}
{
 const {s,tick,emit}=fixture()
 const e=s.enemies[0]
 s.energy=100;e.hp=1
 igniteTarget(s,e,{id:'bow',load:'fire'},eyes(e))
 tick(80);assert.equal(s.energy,125)
 tick(230);assert.equal(s.stats.kills,1);assert.equal(s.energy,125)
 lethal(s,e,emit);assert.equal(s.energy,125)
}
{
 const {s,tick,log}=fixture()
 const scheibe={x:15.65,z:64}
 s.p.yaw=face(s.p,scheibe)
 tick(1,{slot:uebung.indexOf('bow')})
 tick(160,{aim:true});tick(1,{pressed:true,aim:true})
 assert(s.projectiles.length&&!s.bolts.length)
 tick(65,{aim:true})
 assert(log.some(e=>e.type==='impact'&&e.mat==='wood'&&e.kind==='target'))
 assert.equal(s.bolts.length,1);assert.equal(focus(s),null)
 Object.assign(s.p,{x:scheibe.x,z:scheibe.z+1.2})
 assert.equal(focus(s)?.key,'bolt')
 tick(1,{use:true})
 assert.equal(s.bolts.length,0);assert.equal(s.pose.id,'use')
}
function dodge(training,move){
 const {s,tick,emit}=fixture(training),e=s.enemies[0]
 const x=training==='combat'?18:29,z=training==='combat'?59:45
 Object.assign(s.p,{x,z,yaw:0,pitch:0})
 Object.assign(e,{x,z:z-12,y:0,yaw:Math.PI})
 for(const guard of s.enemies)guard.stun=9
 tick(1,{slowPress:true})
 // Nur für den kontrollierten Einzelschuss die Sperre dieser Wache lösen.
 e.stun=0
 fireBack(s,e,eyes(e),eyes(s.p),false,emit,{id:'mp',damage:4,range:36})
 e.stun=9
 assert.equal(s.projectiles.length,1)
 let first=0
 for(let i=1;i<=52;i++){
  tick(1,{x:+move})
  if(s.p.armor!==30&&!first)first=i
 }
 return {armor:s.p.armor,first,dx:+(s.p.x-x).toFixed(7)}
}
for(const move of [true,false]){
 const a=dodge('combat',move),b=dodge('tower',move)
 assert.deepEqual(a,b)
 assert.equal(a.armor,move?30:26)
 assert(move?!a.first:a.first>23)
 console.log(move?'Ausweichen':'Stehen',a)
}
{
 const {s,tick,log,emit}=fixture()
 const e=s.enemies[0]
 Object.assign(s.p,{x:18,z:59})
 Object.assign(e,{x:17.93,z:47,yaw:Math.PI/2,goal:null})
 tick(1,{slowPress:true})
 shot(s,{type:'shot',id:'rifle',load:'normal',origin:eyes(s.p),hand:'R',range:80,pellets:1,spread:0,
  damage:140,yaw:face(s.p,e),pitch:0,seed:2,serial:1},emit)
 assert.equal(e.hp,85);assert.equal(s.projectiles.length,1)
 const x=e.x
 tick(7);assert.equal(e.hp,85)
 tick(20);assert(e.x!==x);assert.equal(e.hp,0)
 assert.equal(log.filter(v=>v.type==='kill').length,1);assert.equal(s.energy,150)
}
{
 const {s,tick,emit}=fixture()
 const select=id=>{tick(1,{slot:uebung.indexOf(id)});tick(190);assert.equal(current(s.w).id,id)}
 select('fern')
 const g=current(s.w)
 g.silencer=true;g.muzzle='suppressor';g.zoom=1
 tick(1,{pressed:true});tick(12)
 assert.equal(g.mag,4)
 select('pump');select('bow');select('flamer');select('fern')
 assert.equal(current(s.w),g)
 assert.equal(current(s.w).mag,4)
 hurt(s,200,s.enemies[0],emit)
 const neu=neuAntreten(newGame('combat'),s),gun=current(neu.w)
 assert.equal(gun.id,'fern');assert(gun.silencer&&gun.muzzle==='suppressor'&&gun.zoom===1)
 assert.equal(gun.mag,4);assert.equal(neu.energy,200);assert.equal(neu.p.hp,100)
 assert.equal(neu.projectiles.length,0);assert(!neu.w.ignite&&!neu.w.reload)
 const ruhig=neuAntreten(newGame(true),neu)
 assert(!gefecht(ruhig)&&!focusReady(ruhig))
 const drill=prepareTrial(newGame(true),'kopf')
 assert(!gefecht(drill)&&!focusReady(drill))
}
assert(flushBook())
assert.deepEqual(book,vorher)
assert(!writes.length,writes.join(','))
assert.deepEqual(memory,original)
assert.deepEqual(load(),spielstand)
console.log('Drei Wachen, sichere Einstiege, Ersatz, Papier, Fokus, Neustart und Speichergrenze bestanden.')

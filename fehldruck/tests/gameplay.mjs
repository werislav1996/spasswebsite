// 30, 60 und 120 gezeichnete Bilder/s mit derselben Echtzeituhr wie main.animate.
import assert from 'node:assert/strict'
import {sessionReport} from '../spieltest.js'
import {newGame,step} from '../mission.js'
import {resetTrigger,current,anschlag,makeGun} from '../weapons.js'
import {discardInput,focusLeft} from '../fokus.js'
import {restore} from '../save.js'
import {stand} from '../space.js'
import {projektion,blickfeld} from '../blick.js'
import {blickfahrt} from './blickfahrt.mjs'
const dt=1/120
const near=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,a+' ≠ '+b)
function start(id='mp'){
 const s=newGame(false,'tower')
 for(const e of s.enemies)e.stun=120
 if(id==='pistol')s.w.slot=0
 else if(id!=='mp')s.w.slots[s.w.slot]=makeGun(id)
 return s
}
function run(s,n,input={},event=()=>{}){
 for(let k=0;k<n;k++)step(s,typeof input==='function'?input(k):input,dt,event)
}
for(const sprint of [false,true])for(const fire of [false,true]){
 const s=start(),z=s.p.z
 run(s,100,n=>({sprint,fire,z:1,pressed:fire&&!n}))
 const fast=sprint&&!fire
 near(z-s.p.z,fast?4.85:2.875);near(s.p.speed,fast?5.82:3.45,1e-5)
 assert.equal(s.stats.shots,fire?11:0)
 assert.equal(s.w.sprint>.99,fast)
}
{
 const s=start(),log=sessionReport([])
 log.reset('tower');log.mark('orient')
 for(let k=0;k<120;k++)log.sample(s)
 log.mark('explore');for(let k=0;k<240;k++)log.sample(s)
 log.event(s,{type:'hostile',warning:true});log.event(s,{type:'hostile'})
 log.event(s,{type:'focusStart'});s.p.armor-=12;s.stats.alarms=1
 for(let k=0;k<150;k++)log.sample(s)
 const out=log.report()
 assert(out.includes('Kampf 1,3 s · Orientierung 1,0 s · freiwillig erkundet 2,0 s'))
 assert(out.includes('Warnschüsse 1 · Gegenfeuer 1')&&out.includes('Rüstung verloren 12')&&out.includes('Alarme 1 · Fokus 1'))
}
// Ein Schreibtisch kann vom direkten Kontakt oder mit Abstand überstiegen werden.
for(const distance of [.34,.6,.88,1.06]){
 const s=start()
 Object.assign(s.p,{x:29,y:0,z:27+distance,yaw:0})
 run(s,1,{jump:true});assert.equal(s.transit?.kind,'vault')
 run(s,67);assert(!s.transit&&s.p.ground&&s.p.z<24.7&&stand(s,29,0,s.p.z))
}
const ready={}
for(const id of ['pistol','mp','pump','rifle','lmg']){
 const s=start(id),g=current(s.w),rounds=g.mag
 run(s,40,{z:1,sprint:true})
 const before=s.t
 let when
 run(s,32,n=>({z:1,sprint:true,fire:n===0,pressed:n===0}),e=>{
  if(e.type==='shot'){
   assert(s.p.speed<=3.45&&!s.p.sprinting&&s.w.sprint<.04)
   when=s.t-before-dt
  }
 })
 near(when,anschlag(s.w),dt+.0001);assert.equal(s.stats.shots,1);assert.equal(rounds-g.mag,1)
 ready[id]=+(when*1000).toFixed(1)
}
{
 const s=start()
 run(s,32,{sprint:true,z:1})
 const g=current(s.w),last=g.mag
 run(s,100,n=>({sprint:true,z:1,fire:true,pressed:!n}))
 assert(!s.p.sprinting&&s.p.speed<=3.45)
 assert.equal(s.stats.shots,10);assert.equal(g.mag,last-10)
}
for(const stop of ['cancel','pause','lose','reload','slot','dead']){
 const s=start(),g=current(s.w)
 g.mag-=3
 const ammo=g.mag+g.reserve
 run(s,44,{z:1,sprint:true});run(s,1,{pressed:true})
 assert(s.w.buffer>s.t)
 if(stop==='pause'||stop==='dead'){
  const t=s.t
  s.mode=stop==='dead'?'dead':'paused'
  if(stop==='pause'){discardInput(s);resetTrigger(s.w)}
  run(s,32);if(stop==='pause'){near(s.t,t);s.mode='play'}
 }else run(s,1,stop==='lose'?{inputLocked:true}:stop==='slot'?{slot:0}:{[stop]:true})
 run(s,312)
 assert.equal(s.stats.shots,0,stop);assert.equal(g.mag+g.reserve,ammo,stop);assert(s.w.buffer<0)
}
function landing(fps,slow){
 const s=start()
 Object.assign(s.p,{x:25.8,y:10,z:5.9,yaw:Math.PI})
 let breaks=0,air=false,shot=0
 for(let f=0;f<3*fps;f++)for(let n=0;n<120/fps;n++){
  const tick=f*120/fps+n
  step(s,{sprint:!tick,jump:!tick,x:tick?0:1,slowPress:tick===slow,aim:tick>4,pressed:tick===35},dt,e=>{
   if(e.type==='damage')breaks++
   if(e.type==='shot'){assert(!s.p.ground);shot++}
  })
  if(s.p.motion){assert.equal(s.p.motion.kind,'dive');air=true}
  if(s.p.x<23.6)assert(s.damage['sprung-20'])
  assert(stand(s,s.p.x,s.p.y,s.p.z,.32,s.p.crouch?1.1:1.76))
 }
 assert(air&&s.p.ground&&s.p.crouch&&!s.p.motion);near(s.p.x,21.8);near(s.p.y,10)
 assert.equal(shot,1);assert.equal(breaks,1);assert.equal(s.energy,slow<0?200:100)
 run(s,20);run(s,1,{crouch:true});assert(!s.p.crouch)
 run(s,95,{x:-1,sprint:true});assert(s.p.x>25.8)
 return [s.t,s.p.x,s.energy,s.stats.shots,s.damage['sprung-20'].at]
}
// Während der Flugbahn stellt sich eine Wache vor das noch intakte Glas.
{
 const s=start()
 Object.assign(s.p,{x:25.8,y:10,z:5.9,yaw:Math.PI})
 run(s,1,{sprint:true,x:1,jump:true})
 run(s,6)
 const q=s.enemies.find(e=>e.hp>0&&e.group===1)
 Object.assign(q,{x:24.25,y:10,z:5.9,hp:85,stun:120})
 run(s,110)
 assert(!s.p.motion&&s.p.x>24.8&&!s.damage['sprung-20']&&s.p.ground)
}
function frames(fps){
 const s=start(),g=current(s.w)
 let min=Infinity,last=6,steps=0
 const ammo=g.mag+g.reserve
 for(let f=0;f<6*fps;f++)for(let n=0;n<120/fps;n++){
  const t=f*120/fps+n
  const i={z:t<122?1:0,sprint:t<122,crouch:t>=48&&t<122,jump:t===84,pressed:t===58,
   slowPress:t===130||t===164,reload:t===167,slot:t===460?0:t===530?1:undefined}
  step(s,i,dt)
  if(s.p.motion){steps++;assert.equal(s.p.motion.kind,'slide');assert(s.p.speed<=last);last=s.p.speed;min=Math.min(min,last)}
 }
 assert.equal(steps,71);assert(min<1.7);assert(s.p.crouch&&s.p.ground)
 assert.equal(s.w.slot,1);assert.equal(s.stats.shots,1);assert.equal(g.mag+g.reserve,ammo-1)
 assert(!s.w.reload&&!s.w.outgoing&&!s.p.motion&&!focusLeft(s))
 return [s.t,s.p.z,s.w.last,s.energy,s.stats.shots,g.mag]
}
for(const fps of [30,60,120]){
 assert.deepEqual(frames(fps),frames(120))
 for(const slow of [-1,0,17])assert.deepEqual(landing(fps,slow),landing(120,slow))
}
{
 const s=start()
 Object.assign(s.p,{x:29,y:10,z:3.7,yaw:Math.PI/2})
 run(s,1,{sprint:true,x:1,jump:true,slowPress:true})
 assert(!s.p.motion&&!focusLeft(s));assert.equal(s.energy,200);assert(s.p.z<5)
 Object.assign(s.p,{x:25.8,y:10,z:5.9,yaw:Math.PI})
 run(s,1,{sprint:true,x:1,jump:true,dive:false});assert(!s.p.motion&&!s.p.ground)
}
{
 const s=start()
 run(s,1,{sprint:true,x:1,jump:true})
 assert(s.p.motion)
 assert(restore(JSON.stringify(s),'tower'))
 s.p.motion.dx=100;assert.equal(restore(JSON.stringify(s),'tower'),null)
}
{
 const s=start(),p=s.p
 p.yaw=p.pitch=0
 const v=(x,y,z=-10)=>({x:p.x+x,y:p.y+p.eye+y,z:p.z+z})
 const show=projektion(s)
 assert(show(v(10,6))&&!show(v(12,0))&&!show(v(0,7))&&!show(v(0,0,2)))
 assert(!projektion(s,390/844)(v(6,0)))
 near(blickfeld(s.w,16/9),67)
 s.w.aim=1;assert(!projektion(s)(v(10,0)));assert(blickfeld(s.w,16/9)<67)
 const drive=blickfahrt('tower',false)
 for(const e of s.enemies)e.onCall=true
 Object.assign(s.enemies[0],{onCall:false,x:p.x+1,y:p.y,z:p.z+1})
 const idle=drive.input(s)
 assert(!idle.pressed&&!idle.dx&&!idle.dy)
 drive.start(s);drive.event(s,{type:'hostile',pos:v(1,0,1),warning:true})
 const search=drive.input(s)
 assert(Math.abs(search.dx)<=.035&&!search.dy&&!search.fire)
}
console.log('Sprint ab Tastendruck in ms',ready,'· 30/60/120 · Slide, Glas, Rückweg, Fokus, Luftfeuer, Wechsel, Abbruch, Sichtfeld OK')

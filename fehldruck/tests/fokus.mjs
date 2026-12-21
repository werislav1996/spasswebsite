// node fehldruck/tests/fokus.mjs
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {prepareTrial} from '../bilanz.js'
import {injure,shot,hurt,fly} from '../combat.js'
import {eyes} from '../space.js'
import {timeline} from '../controls.js'
import {current,makeGun} from '../weapons.js'
import {restore} from '../save.js'
import {best,score,checkpoint,resumeMission} from '../progress.js'
import {checkBackup} from '../sicherung.js'
import {focusLeft,focusGain,worldBlend,FOKUS} from '../fokus.js'
const dt=1/120,near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' ≠ '+b)
const memory=new Map()
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)}})
function scene(energy=0){
 const s=newGame(false,'tower')
 s.energy=energy
 for(const q of s.enemies)q.stun=90
 return s
}
const player={owner:'player',direct:true}
function hit(s,index,head,opts=player,id='pistol',amount=800){
 const e=s.enemies[index],events=[]
 injure(s,e,amount,{x:e.x,y:e.y+(head?1.68:1.12),z:e.z},id,ev=>events.push(ev),opts)
 return events
}
for(const seq of [[0,0,0,0],[1,1],[0,1,0]]){
 const s=scene()
 seq.forEach((h,i)=>hit(s,i,h))
 assert.equal(s.energy,100)
 assert.equal(s.stats.kills,seq.length)
}
{
 const s=scene(175)
 hit(s,0,true)
 assert.equal(s.energy,200);assert.equal(focusGain(s),25)
 s.uiTime=2;hit(s,1,true);assert.equal(focusGain(s),0)
}
{
 const s=scene()
 const ko=hit(s,0,true,{...player,ko:true},'grip').find(e=>e.type==='kill')
 assert(ko.ko&&ko.head)
 hit(s,0,true);hit(s,1,true,{environment:true},'fall')
 hit(s,2,true,{owner:'watch',direct:true})
 s.enemies[3].resigned=true;hit(s,3,false)
 hit(s,4,true,player,'mp',1)
 assert.equal(s.energy,0);assert.equal(s.stats.ko,1)
 hit(s,4,false);hit(s,4,true)
 assert.equal(s.energy,25)
 hit(s,5,true,{owner:'player',environment:true},'roll')
 assert.equal(s.energy,50)
 hit(s,6,true,player,'bow');assert.equal(s.energy,100)
}
{
 const s=scene()
 const e=s.enemies[0]
 Object.assign(e,{x:29,y:0,z:42,yaw:0,hp:85})
 const log=[]
 shot(s,{type:'shot',origin:eyes(s.p),seed:3,id:'pump',yaw:0,pitch:-.17,range:9,spread:0,pellets:10,damage:23},e=>log.push(e))
 assert.equal(s.energy,25);assert.equal(s.stats.kills,1)
 const blood=log.filter(e=>e.type==='blood')
 assert.equal(blood.length,1);assert(blood[0].pellets>=3&&blood[0].lethal)
 const shield=s.enemies[2]
 Object.assign(shield,{x:29,y:0,z:41,yaw:Math.PI,shield:[1,1]})
 hit(s,2,true);assert(shield.hp>0);assert.equal(s.energy,25)
}
{
 const s=scene()
 for(let j=0;j<3;j++)Object.assign(s.enemies[j],{x:28+j,y:0,z:34,hp:50})
 s.projectiles.push({item:'grenade',owner:'player',x:29,y:.3,z:34,born:-3,bounces:2,vx:0,vy:0,vz:0})
 fly(s,dt,()=>{})
 assert.equal(s.stats.kills,3);assert.equal(s.energy,75)
}
for(const energy of [0,25,99,100,125,175,200]){
 const s=scene(energy)
 step(s,{slow:true},dt)
 assert.equal(s.energy,energy>=100?energy-100:energy);assert.equal(!!focusLeft(s),energy>=100)
 step(s,{},dt);step(s,{slow:true},dt)
 assert(!focusLeft(s));assert.equal(s.energy,energy>=100?energy-100:energy)
}
{
 const s=scene(100)
 step(s,{slow:true},dt);hit(s,0,true);hit(s,1,true)
 assert.equal(s.energy,100)
 const left=focusLeft(s),t=s.t
 s.mode='paused'
 for(let j=0;j<309;j++)step(s,{slowPress:true},dt)
 assert.equal(s.t,t);assert.equal(focusLeft(s),left)
 s.mode='play'
 for(let j=1;j<359;j++)step(s,{slow:true},dt)
 assert(focusLeft(s)>0);step(s,{slow:true},dt)
 near(s.uiTime,3);near(s.t,1.2);assert.equal(focusLeft(s),0)
 for(let j=0;j<72;j++)step(s,{slow:true},dt)
 assert.equal(s.energy,100)
 step(s,{},dt);step(s,{slow:true},dt)
 assert.equal(s.energy,0);assert(focusLeft(s)>0)
 hurt(s,1000,s.enemies[0],()=>{});step(s,{},dt)
 assert.equal(s.mode,'dead');assert.equal(focusLeft(s),0)
}
for(const state of [{mode:'paused'},{mode:'title'},{mode:'table',reading:'nachtrag'},{mode:'lock'},{mode:'crane'},{mode:'dead'},{mode:'report'},{mode:'ending'},{mode:'finale'},{rules:['tempo']},{duel:true}]){
 const s=Object.assign(scene(200),state)
 step(s,{slowPress:true},dt)
 assert.equal(s.energy,200);assert.equal(focusLeft(s),0)
}
// Die drei Trainingsarten sind getrennt. Das Gefecht kennt keine Intro-Sperre.
for(const s of [newGame(true),prepareTrial(newGame(true),'kopf'),newGame('combat')]){
 if(s.training==='combat')step(s,{guide:true},dt)
 step(s,{slowPress:true},dt)
 assert.equal(s.energy,FOKUS.max);assert.equal(focusLeft(s),0)
}
{
 const s=newGame('combat')
 assert.equal(s.t,0)
 step(s,{slowPress:true,focusEnabled:false},dt);assert.equal(s.energy,FOKUS.max)
 step(s,{slowPress:true},dt)
 assert.equal(s.energy,FOKUS.max-FOKUS.cost);assert(focusLeft(s)>0)
 hit(s,0,false);assert.equal(s.energy,125)
 hit(s,0,false);assert.equal(s.energy,125)
 hit(s,1,true);assert.equal(s.energy,175)
 hit(s,2,true);assert.equal(s.energy,FOKUS.max)
 step(s,{guide:true},dt)
 assert(s.papier);assert.equal(focusLeft(s),0)
 step(s,{guide:true},dt);assert(!s.papier)
 step(s,{slowPress:true},dt);assert.equal(s.energy,100)
}
for(const input of [{inputLocked:true},{focusEnabled:false},{blocked:true},{use:true}]){
 const s=scene(200);step(s,{slowPress:true,...input},dt)
 assert.equal(s.energy,200)
}
{
 const a=scene(200),b=scene(200)
 for(let n=0;n<15;n++){
  step(a,{aim:true},dt);step(b,{aim:true,slowPress:!n},dt)
  if(n%5===4)near(a.w.aim,b.w.aim)
 }
 assert(a.w.aim>0)
}
{
 const s=scene(200)
 for(let n=0;n<360;n++){
  step(s,{slowPress:n===0},dt)
  near(s.t/dt+worldBlend(s,0),(n+1)*.4)
  if(n<359)near(worldBlend(s,.5)-worldBlend(s,0),.2)
 }
 near(worldBlend(s,.5),.5)
}
for(const n of [undefined,0,25,99,100,175,200,-1,201,.5,null,'0']){
 const s=scene(200)
 s.energy=n
 const saved=restore(JSON.stringify(s),'tower')
 if(n!==undefined&&(!Number.isInteger(n)||n<0||n>200)){assert.equal(saved,null);continue}
 assert.equal(saved.energy,n??200)
 assert(checkpoint(saved))
 for(let j=0;j<3;j++)assert.equal(resumeMission('tower','normal').energy,n??200)
}
{
 const s=scene(125)
 step(s,{slowPress:true},dt)
 assert(checkpoint(s));const after=resumeMission('tower','normal')
 assert(after.focusUsed);assert.equal(after.energy,25);assert.equal(focusLeft(after),0)
 step(after,{},dt);near(after.t,dt)
 const a=scene();a.elapsed=82;a.penalty=4;score(a)
 after.elapsed=77;after.penalty=1.25;score(after)
 assert.equal(best('tower','normal').time,86)
 assert.equal(best('tower','normal',true).time,78.25)
 const files=Object.fromEntries([...memory].map(([k,v])=>[k.replace('nassfutter.fehldruck.',''),v]))
 checkBackup(JSON.stringify({game:'FEHLDRUCK',version:1,files}))
}
function simulate(fps,kind,slow){
 const s=scene(200),timelineInput=timeline(),shots=[]
 const put=(at,k,v=true,persistent=false)=>timelineInput.put(at*1000,k,v,persistent)
 if(slow)put(0,'slowPress')
 if(kind==='fire'){put(.001,'pressed');put(.001,'mouseDown',true,true)}
 if(kind==='reload'){current(s.w).mag=2;put(.001,'reload')}
 if(kind==='switch')put(.001,'slot',2)
 if(kind==='tap'){put(.001,'mouseDown',true,true);put(.001,'pressed');put(.004,'mouseDown',false,true)}
 if(kind==='bow'){s.w.slots[1]=makeGun('bow');put(.001,'pressed')}
 if(kind==='grenade')put(.001,'grenade')
 if(kind==='walk')put(.001,'KeyW',true,true)
 const duration=slow||kind==='walk'?3:1.2,frames=Math.ceil(fps*duration),samples=[]
 let accumulator=0,k=0
 for(let frame=0;frame<frames;frame++){
  accumulator+=Math.min(1/fps,duration-frame/fps)
  while(accumulator>=dt-1e-10){
   accumulator-=dt
   const input=timelineInput.sample((k+1)*dt*1000)
   if(kind==='look')input.dx=dt*.26
   step(s,input,dt,e=>{if(e.type==='shot')shots.push([e.id,e.time])})
   if(kind==='look')near(s.p.yaw,.26*dt*(k+1))
   if((k+1)%(slow||kind==='walk'?30:12)===0)samples.push([s.t,s.p.z,s.w.slot,current(s.w).mag,s.w.reload?.at,s.w.outgoing?.drop,
    s.projectiles.map(q=>[q.x,q.y,q.z]),s.stats.shots])
   k++
  }
 }
 assert.equal(k,Math.round(duration/dt))
 near(s.t,slow?1.2:duration);near(s.uiTime,duration);near(s.moveTime,slow?2.55:duration)
 if(kind==='walk')near(45-s.p.z,slow?8.7975:10.35)
 assert.equal(focusLeft(s),0)
 if(kind==='tap')assert.equal(shots.length,1)
 if(kind==='fire')assert(shots.length>8)
 if(kind==='reload')assert(samples.some(q=>q[4]!=null))
 if(kind==='switch')assert(samples.some(q=>q[2]===2))
 if(['bow','grenade'].includes(kind))assert(samples.some(q=>q[6].length))
 return {samples,shots}
}
// Gleiche Eigenzeit bei 120 Fokustakten und 102 normalen Takten.
// Der Sprint erreicht dieselbe Geschwindigkeit und dieselbe Schrittzahl.
for(const modus of ['Sprint','Seite','Hocke','Anschlag','Lehnen','Sprung','Rutschen']){
 const lauf=slow=>{
  const s=newGame(false,'tower')
  let schritte=0,hoch=0
  const tick=i=>step(s,i,dt,e=>{if(e.type==='sound'&&e.name==='step'&&e.own)schritte++})
  if(modus==='Rutschen')for(let j=0;j<48;j++)tick({sprint:true,z:1})
  for(let n=0;n<(slow?120:102);n++){
   const i={slowPress:slow&&!n,z:modus==='Seite'?0:1,x:+(modus==='Seite'),lean:modus==='Lehnen'?1:0,
    aim:modus==='Anschlag',sprint:['Sprint','Rutschen'].includes(modus),
    crouch:!n&&['Hocke','Rutschen'].includes(modus),jump:!n&&modus==='Sprung'}
   tick(i);hoch=Math.max(hoch,s.p.y)
   if(modus==='Rutschen'&&n===28)assert.equal(s.p.motion?.kind,'slide')
  }
  return {p:s.p,schritte,hoch}
 }
 const a=lauf(false),b=lauf(true)
 assert.equal(a.schritte,b.schritte)
 assert.equal(a.p.crouch,b.p.crouch)
 for(const k of ['x','z','eye','lean','speed','y'])assert(Math.abs(a.p[k]-b.p[k])<(modus==='Rutschen'?.025:.0001),modus+' '+k)
 assert(Math.abs(a.hoch-b.hoch)<.005)
 if(modus==='Sprung')assert(a.hoch>.65&&b.p.ground)
}
// Fokus an, aus oder durchgehend. Auch mittendrin läuft dieselbe Bahn.
for(const [tasten,anzahl] of [[[0],96],[[29],91],[[0,41],88],[[],82]]){
 const s=newGame(false,'tower')
 let k=0,letzte=0,hoch=0
 do{
  step(s,{x:+!k,diveTap:!k,slowPress:tasten.includes(k)},dt)
  if(s.p.motion){
   assert(s.p.motion.age>letzte&&s.p.motion.age-letzte<=dt+1e-8)
   letzte=s.p.motion.age
  }
  hoch=Math.max(hoch,s.p.y)
  k++
  if(k===36){
   const copy=restore(JSON.stringify(s),'tower')
   assert(copy)
   near(copy.p.motion.age,s.p.motion.age)
   assert.equal(copy.energy,s.energy)
   assert.equal(focusLeft(copy),0)
  }
 }while(s.p.motion&&k<200)
 assert.equal(k,anzahl);near(s.p.x,33);near(s.p.z,45);near(s.p.y,0)
 assert(Math.abs(hoch-.66)<.001)
}
const basis=new Map()
for(const fps of [30,60,120,144]){
 for(const kind of ['look','walk','tap','fire','reload','switch','bow','grenade']){
  const normal=simulate(fps,kind,false),slow=simulate(fps,kind,true)
  if(!basis.has(kind))basis.set(kind,{normal,slow})
  assert.deepEqual({normal,slow},basis.get(kind),kind+' · Bildtakt '+fps)
  if(!['walk','bow','tap','fire'].includes(kind))assert.deepEqual(slow,normal,kind+' bei '+fps)
  else {
   assert.deepEqual(slow.shots,normal.shots)
   if(kind==='walk'){near(45-normal.samples.at(-1)[1],10.35);near(45-slow.samples.at(-1)[1],8.7975);continue}
   const mechanik=q=>q.samples.map(([t,z,slot,mag,laden,ziehen,,shots])=>[t,slot,mag,laden,ziehen,shots])
   assert.deepEqual(mechanik(slow),mechanik(normal))
   if(kind==='bow')assert.notDeepEqual(slow.samples[0][6],normal.samples[0][6])
  }
  if(kind==='fire')console.log(fps+' FPS · 3 s Echtzeit = 1,2 s Weltzeit · '+slow.shots.length+' MP-Schüsse')
 }
}
console.log('Fokus · Energie, Abbruch, Pause, Sperren, Treffer, Speichern, Rekorde und Eingaben bestanden.',FOKUS)

// Erst einen echten Wurf und eine Nachladung starten, dann mit F lesen.
// Kontrolllauf und Leselauf haben nach dem Schliessen exakt gleich viele Welttakte.
import assert from 'node:assert/strict'
import {newGame,step,focus} from '../mission.js'
import {point,eyes,face,dist} from '../space.js'
import {spots} from '../layout.js'
import {documents} from '../spuren.js'
const dt=1/120
function setup(key,high){
 const s=newGame()
 s.t=40;s.stage=key==='lock'?4:3
 Object.assign(s.flags,{intro:true,entry:true,shot:true,debt:true,call:true,card:true,grenades:true,plate:s.stage===4,proof:s.stage===4})
 for(const e of s.enemies)e.hp=0
 const [x,z]={lock:[87.7,13.45],table:[85,24.2],nachtrag:[77.25,18.9]}[key]
 Object.assign(s.p,{x,z,y:5,yaw:key==='table'?0:Math.PI,pitch:.02})
 s.w.grenades=2;s.w.slots[0].mag=5
 step(s,{grenade:true,aim:!high},dt)
 for(let i=0;i<62;i++)step(s,{},dt)
 const q=point(spots[key]||documents[key].pos)
 step(s,{reload:true,dx:face(s.p,q)-s.p.yaw,dy:Math.atan2(q.y-eyes(s.p).y,dist(s.p,q))-s.p.pitch},dt)
 assert(s.w.reload&&s.projectiles.length===1)
 assert.equal(focus(s)?.key,key)
 const radio=s.enemies[10],gun=s.enemies[9]
 Object.assign(radio,{state:'report',until:s.t+.7,hp:85,check:s.t+.05,goal:{x,y:5,z},lastSeen:s.t})
 Object.assign(gun,{state:'combat',wind:s.t+.45,hp:85,aim:eyes(s.p),lastSeen:s.t,visible:true,check:s.t+.05})
 step(s,{use:true},dt)
 assert.equal(s.mode,key==='lock'?'lock':'table')
 return s
}
let count=0
for(const key of ['lock','table','nachtrag'])for(const high of [true,false])for(const duration of [1,400,1300]){
 const s=setup(key,high),events=[],emit=e=>events.push(e.type==='sound'?e.name:e.type)
 const control=structuredClone(s),world=s.t,display=s.uiTime,stats=structuredClone(s.stats)
 const sample=a=>({w:a.w,p:a.p,projectiles:a.projectiles,enemies:a.enemies,stats:a.stats,clouds:a.clouds})
 for(let j=0;j<duration;j++)step(s,{},dt,emit)
 assert.equal(s.t,world,key+' verbraucht Zündzeit')
 assert(Math.abs(s.uiTime-display-duration*dt)<1e-8)
 assert.deepEqual(s.stats,stats);assert.deepEqual(sample(s),sample(control))
 assert.deepEqual(events,[])
 const previous=s.mode,at=s.uiTime
 s.mode='paused'
 for(let j=0;j<40;j++)step(s,{fire:true},dt,emit)
 assert.equal(s.uiTime,at);assert.equal(s.t,world)
 s.mode=previous
 step(s,{cancel:true},dt,emit);step(control,{cancel:true},dt)
 assert.equal(s.mode,'play');assert.equal(s.t,world)
 const a=[],b=[]
 for(let j=0;j<295;j++){
  for(const [state,log] of [[s,a],[control,b]])step(state,{},dt,e=>log.push([j,e.type,e.name,e.attacker]))
  if(j%30===0)assert.deepEqual(sample(s),sample(control))
 }
 assert.deepEqual(a,b)
 assert.equal(a.filter(e=>e[1]==='boom').length,1)
 assert(a.find(e=>e[1]==='boom')[0]>170)
 assert(a.some(e=>e[1]==='hostile'&&e[3]===9))
 assert.equal(a.filter(e=>e[2]==='alarm').length,1)
 assert.equal(s.w.slots[0].mag,12)
 count++
}
for(const key of ['lock','table']){
 const s=setup(key,true),t=s.t
 while(s.mode!=='play'&&s.uiTime-t<10)step(s,{hold:true},dt)
 assert.equal(s.mode,'play');assert.equal(s.t,t)
 assert.equal(key==='lock'?s.unlockedAt:s.proofAt,t)
}
console.log(count,'Wurfvergleiche, Nachladen, Funkspruch, Schuss, Abbruch, Pause und beide Rätsel bestanden.')

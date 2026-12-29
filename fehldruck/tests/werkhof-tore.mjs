import assert from 'node:assert/strict'
import {newGame,locomotion} from '../mission.js'
import {werkhofStart} from '../werkhof.js'
import {werkhof} from '../werkhof-plan.js'
import {clear,dist,face,move,stand} from '../space.js'

const s=werkhofStart(newGame(),31),p=s.p
const punkt=(q,u,t,y=0)=>({
 x:q.x+(q.quer?u:q.a*t),z:q.z+(q.quer?q.a*t:u),y
})
const still=()=>{}
assert.equal(werkhof.sperrlinien.length,6)
for(const q of werkhof.sperrlinien){
 for(const u of q.quer?[-4,4]:[-2,0,2]){
  const innen=punkt(q,u,1.4),aussen=punkt(q,u,-1.4)
  assert(clear(s,{...innen,y:1.45},{...aussen,y:1.45}))
  // Einlauf der Wachen durch dieselbe Lichtschranke.
  const e={...aussen}
  for(let j=0;j<40;j++)move(s,e,(innen.x-aussen.x)/40,(innen.z-aussen.z)/40,.46)
  assert(dist(e,innen)<.001)
  for(const hz of [30,60,120]){
   Object.assign(p,innen,{yaw:face(innen,aussen),ground:true,vy:0})
   for(let j=0;j<hz;j++)locomotion(s,{z:1,sprint:true,jump:j===1},1/hz,still)
   assert(dist(p,punkt(q,u,0))<.16&&dist(p,aussen)>=1.399)
  }
 }
}
assert.equal(werkhof.hallentore.length,11)
let wege=0
for(const q of werkhof.hallentore){
 // Vor der mittleren Lageröffnung verläuft die Treppe quer zum Tor.
 const tief=q.x===24&&q.z===0?.5:1.24
 for(const u of [0,q.w/2-.5,.5-q.w/2])for(const a of [-1,1]){
  const start=punkt(q,u,tief*a),ziel=punkt(q,u,-tief*a)
  assert(clear(s,{...start,y:1.5},{...ziel,y:1.5}))
  assert(stand(s,start.x,0,start.z,.32),JSON.stringify(start))
  Object.assign(p,start,{ground:true,vy:0})
  for(let j=0;j<40;j++)move(s,p,(ziel.x-start.x)/40,(ziel.z-start.z)/40,.32,true)
  assert(dist(p,ziel)<.001,JSON.stringify({start,ziel,ende:[p.x,p.z]}))
  wege++
 }
 if(!q.h)continue
 for(const dy of [-.1,.1])
  assert.equal(clear(s,punkt(q,0,-.5,q.h+dy),punkt(q,0,.5,q.h+dy)),dy<0)
}
console.log('Sechs Zufahrten, freie Anmarschwege und',wege,'Tordurchgänge geprüft')

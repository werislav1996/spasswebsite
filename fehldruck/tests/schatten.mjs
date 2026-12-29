// Eingabefahrt über beide Westtreppen. Keine Feind- oder Spielerposition wird gesetzt.
import assert from 'node:assert/strict'
import {requirements} from '../bilanz.js'
import {step,focus} from '../mission.js'
import {prefer,setKit,fresh,score,best} from '../progress.js'
import {point,eyes,face,angle,dist,clear,path} from '../space.js'
import {editions} from '../extras.js'

prefer(process.env.STUFE||'normal')
setKit('','',true)
const geist=process.argv.includes('--geist')
const s=fresh('tower',false,geist?['geist']:[]),p=s.p,m=editions[s.op],dt=1/120
const checkpoints=[1]
assert(s.w.slots[0].silencer&&s.w.slot===0)
const trace=(...args)=>{if(process.env.TRACE)console.log(s.t.toFixed(2),p.x.toFixed(1),p.z.toFixed(1),...args)}
function advance(input={}){
 const seen=s.stats.detections||0
 step(s,input,dt,e=>{
  if(e.type==='extraSave')checkpoints.push(s.stage)
  if(e.type==='shot')assert(e.silent)
 })
 if(s.stats.detections>seen)trace('Entdeckt',s.enemies.filter(e=>e.spotted&&e.visible).map(e=>[e.id,e.x,e.y,e.z]),p.y)
 assert.notEqual(s.mode,'dead','Gestorben bei '+s.t)
 assert(s.uiTime<480,'Zeitlimit')
}
function aim(q){
 const a=eyes(p)
 return {dx:angle(face(a,q)-p.yaw),dy:Math.atan2(q.y-a.y,dist(a,q))-p.pitch}
}
function go(x,z,sprint=false){
 const q={x,z}
 let last=Infinity,stuck=0
 while(dist(p,q)>.063){
  const a=face(p,q)-p.yaw
  advance({x:Math.sin(a),z:Math.cos(a),sprint,crouch:p.crouch===sprint})
  const d=dist(p,q)
  stuck=d>=last-.0005?stuck+1:0;last=d
  assert(stuck<=12,'Weg versperrt nach '+x+'/'+z)
 }
}
function sneak(...way){for(const [x,z] of way)go(x,z)}
function run(...way){for(const [x,z] of way)go(x,z,true)}
function wait(t){for(let k=0;k<Math.round(t/dt);k++)advance()}
function use(key){
 const at=point(m.spots[key])
 while(s.pose)advance()
 if(dist(p,at)>2.3){
  const way=path(s,p,{...at,y:Math.round(at.y-1.2)},30000)
  for(const q of way){
   if(dist(p,at)<1.62&&clear(s,eyes(p),at,.4))break
   go(q.x,q.z)
  }
 }
 advance(aim(at));assert.equal(focus(s)?.key,key)
 advance({use:true})
 while(s.mode==='lock')advance({hold:true})
 trace(key,s.mode)
}
// Die Rückwand der Loge führt von der Westtreppe hinter die Archivschränke.
advance({crouch:true})
sneak([29,47],[1,47],[1,31]);use('ausweis')
sneak([1,20],[2.5,20],[2.5,5],[1,5],[1,1],[23,1]);use('negativ')
sneak([25,1],[25,7],[29,7],[29,2]);use('lift');wait(4.64)
assert.equal(s.stage,3)
run([29,5.85],[24,5.85]);sneak([22,2],[7,2])
if(geist){advance({slowPress:true});assert(s.focusUsed)}
sneak([1,2],[1,6]);use('regie');sneak([1,26])
// Auf Schwer dreht sich der Posten vor der Dachtreppe früher um.
if(s.difficulty==='hard'){sneak([2.5,26]);run([2.5,40])}
else sneak([4,26],[4,40])
sneak([1,40],[1,1],[27,1],[27,9.3]);use('air')
assert.equal(s.mode,'finale');wait(6.2)
assert.equal(s.mode,'report');assert.deepEqual(checkpoints,[1,1,2,2,3,3,4])
assert(!s.retries&&!s.stats.alarms)
assert.equal(s.stats.kills,0)
assert.equal(s.stats.detections||0,0)
const result=score(s)
assert.match(result,/3\/3 Stempel/)
if(geist)assert(requirements(s).find(j=>j.id==='geist')?.pass)
else assert.equal(best(s.op,s.difficulty)?.stamps,3)
console.log('Hochhaus · leiser Start · '+s.p.hp+' LP\n'+result)

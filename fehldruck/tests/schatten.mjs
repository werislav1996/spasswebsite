// Ein ganzer Hochhauslauf mit der Werkstattoption „Leiser Start“.
// Im Takt des Browsers auf Leicht durch alle vier Stockwerke. Der Ausweis
// verdunkelt den Empfang, Schrankreihen decken den Rückweg. Statt gegen die
// Liftwachen zu kämpfen, läuft Martin durch die Lücke zum Tresor. Auf dem Dach
// schaltet er den Funker aus, bevor er die Antennen bedient.
// Keine Wiederaufnahme, keine gesetzten Gegnerzustände, ausschliesslich Eingaben an step.
import assert from 'node:assert/strict'
import {step,focus} from '../mission.js'
import {prefer,setKit,fresh,score,best} from '../progress.js'
import {point,eyes,face,angle,dist,clear,path} from '../space.js'
import {editions} from '../extras.js'

prefer('easy')
setKit('','',true)
const s=fresh('tower'),p=s.p,m=editions[s.op],dt=1/120
const checkpoints=[1]
assert(s.w.slots[0].silencer&&s.w.slot===0)
const trace=(...args)=>{if(process.env.TRACE)console.log(s.t.toFixed(2),p.x.toFixed(1),p.z.toFixed(1),...args)}
function advance(input={}){
 const seen=s.stats.detections||0
 step(s,input,dt,e=>{
  if(e.type==='extraSave')checkpoints.push(s.stage)
  if(e.type==='shot')assert(e.silent)
 })
 if(s.stats.detections>seen)trace('Entdeckt',s.enemies.filter(e=>e.spotted).map(e=>e.id))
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
function shoot(id){
 const e=s.enemies[id]
 while(s.pose)advance()
 const ticks=Math.round(.367/dt)
 for(let j=0;j<=ticks;j++)advance({...aim({...e,y:e.y+1.72}),aim:true,pressed:j===ticks,fire:j===ticks})
 assert.equal(e.hp,0,'Verfehlt '+id)
}
function grip(id){
 const e=s.enemies[id]
 while(s.pose)advance()
 advance(aim(eyes(e)));assert.equal(focus(s)?.key,'grip')
 advance({use:true});assert(e.ko)
}

// Hinter den Pflanzkübeln zur Loge, dann im Dunkeln an der Nordwand entlang.
advance({crouch:true})
sneak([29,47],[2,47],[2,38]);wait(1);go(2,34);shoot(2)
sneak([6,30],[9.1,30]);grip(3);use('pass')
sneak([12,29.3],[12.45,3],[47,3],[53.5,4.9],[53.1,6.2]);use('current')
assert(!s.stats.detections)

// Die Regale östlich umgehen. Die Südwand schirmt den Weg zur Kartei ab.
sneak([56.6,5.2],[56.6,20],[54,20],[54,5],[57.05,5],[57.05,27]);use('reel')
wait(3);sneak([57,26],[57,32],[57,46.8],[35,46.8]);shoot(9)
go(14,46.8);use('index')
sneak([3,42.4],[1,42.5],[1,27]);shoot(7);go(1,19);shoot(6)
sneak([1,1],[25,1],[25,7],[29,7],[29,2]);use('lift');wait(4.64)

// Am Überfall vorbei zum Tresor. Auf dem Rückweg hinter der Schachtwand bleiben.
assert.equal(s.stage,3)
run([29,5.9],[24,5.97],[22,2],[7,2]);use('original')
run([7,1],[23,1],[25,5.75],[33,5.75],[35,1],[55,1])
sneak([56.7,1],[56.7,44]);use('studio')

// Erst die Ostantenne. Über dem Liftschacht zur Westantenne, dann zum Sender.
sneak([56.75,44],[56.75,26],[54,26],[54,40]);shoot(20)
sneak([57,40],[57,25.5]);shoot(23);go(57,12.8);shoot(24)
run([53.6,7]);use('east')
sneak([53,1],[31,1]);assert.equal(p.y,15);shoot(22)
go(5,1);use('west')
sneak([1,8],[1,24]);run([1,45],[29,45]);use('air')
assert.equal(s.mode,'finale');wait(6.2)
assert.equal(s.mode,'report');assert.deepEqual(checkpoints,[1,2,3,4])
assert(!s.retries&&!s.stats.alarms)
assert(s.stats.ko>=1&&s.stats.kills<=8&&s.stats.detections<=8)
const result=score(s)
assert.match(result,/3\/3 Stempel/)
assert.equal(best(s.op,s.difficulty)?.stamps,3)
console.log('Hochhaus · leiser Start · '+s.p.hp+' LP\n'+result)

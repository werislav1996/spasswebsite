// Start im Stammverzeichnis: node fehldruck/tests/sondereinsaetze.mjs
import {difficulty,unsteady,delay,drift,measure} from './stufen.mjs'
import {writeFileSync} from 'node:fs'
import {checkpoint as store,resumeMission} from '../progress.js'
import assert from 'node:assert/strict'
import {editions} from '../extras.js'
import {newGame,step,focus,objective,available} from '../mission.js'
import {active} from '../combat.js'
import {floorAt,gateLift} from '../layout.js'
import {stand,path,point,dist,eyes,face,angle,clear,clamp} from '../space.js'
import {current} from '../weapons.js'
import {save,load} from '../save.js'

const dt=1/120
const trace=(...args)=>{if(process.env.TRACE)console.log(...args)}
function verifyCabin(copy){
 const s=structuredClone(copy)
 const first=s.w.slot,second=first===2?1:2
 step(s,{slot:second},dt)
 for(let n=0;n<90;n++)step(s,{fire:true,pressed:true},dt)
 assert.equal(s.w.slot,second)
 assert.equal(s.stats.shots,copy.stats.shots)
 step(s,{slot:first},dt)
 for(let n=0;n<90;n++)step(s,{},dt)
 // Eines der Magazine ist für diese isolierte Probe absichtlich nicht voll.
 current(s.w).mag=2
 step(s,{reload:true},dt)
 assert.ok(s.w.reload)
 while(s.transit)step(s,{},dt)
 assert.ok(current(s.w).mag>2)
}

function verifyLift(s){
 assert.equal(s.stage,3)
 assert.equal(s.p.y,10)
 assert.equal(gateLift(s,'lift'),0)
 assert.ok(!stand(s,29,10,5))
 assert.ok(!clear(s,eyes(s.p),{x:29,y:11.5,z:14}))
 const shots=[]
 for(let n=0;n<360;n++)step(s,{},dt,e=>{
  if(e.type==='hostile'){
   assert.ok(gateLift(s,'lift')>.5,'Schuss vor der Türöffnung')
   shots.push(e.attacker)
  }
 })
 assert.ok(stand(s,29,10,5))
 assert.ok(clear(s,eyes(s.p),{x:29,y:11.5,z:14}))
 assert.ok(new Set(shots).size>=2,'Die Liftwache muss sofort angreifen')
 assert.ok(s.p.hp>0)
 trace('Lift',shots,s.p.hp,s.p.armor)
}

function run(id,reverse=false){
 const s=newGame(false,id),frames=[],cuts=[]
 s.difficulty=difficulty
 let lockFrame=null
 const m=editions[id],checks=[1]
 for(const e of [s.p,...s.enemies]){
  assert.ok(stand(s,e.x,e.y,e.z),'Start in Wand '+id+' '+e.id)
  assert.equal(floorAt(e.x,e.z,e.y,s),e.y)
 }
 const start=structuredClone(s)
 for(let i=0;i<4*120;i++)step(start,{},dt)
 assert.equal(start.p.hp+start.p.armor,130,'Zeit zur Orientierung am Start')
 assert.equal(save(s),false)
 assert.ok(!available(s,m.steps.at(-1).at(-1)[0]))
 let tick=0,shots=0,lastEnemy=null,react=0
 const emit=e=>{
  if(e.type==='hostile')shots++
  if(e.type==='extraSave'){
   const checkpoint=structuredClone(s)
   assert.equal(checkpoint.mode,'play')
   assert.ok(stand(checkpoint,checkpoint.p.x,checkpoint.p.y,checkpoint.p.z))
   store(s);const back=resumeMission(s.op,difficulty)
   assert.equal(back?.stage,s.stage,'Speichern '+s.op+' '+s.stage)
   assert.deepEqual(back.damage,s.damage);assert.deepEqual(back.marks,s.marks)
   cuts.push(frames.length)
   checks.push(checkpoint.stage)
  }
  assert.notEqual(e.type,'save','Kampagne nicht überschreiben')
 }
 function advance(i={}){
  if(process.argv[3]==='--out')frames.push(i)
  step(s,i,dt,emit);tick++
  if(lockFrame===null&&s.mode==='lock'&&['pressure','compare'].includes(s.lockTarget))lockFrame=tick
  assert.ok(s.mode!=='dead',id+' gestorben bei '+s.t+' '+objective(s)[0])
  assert.ok(tick<120*800)
 }
 function fight(dest){
  const p=s.p,a=eyes(p),g=current(s.w)
  let aim=null,enemy=null,score=40
  for(const e of s.enemies){
   if(!active(s,e))continue
   const d=dist(p,e)
   if(d>35||d<.2||Math.abs(p.y-e.y)>8)continue
   const threat=d-(e.wind?8:0)-(lastEnemy===e?4:0)
   if(score<threat)continue
   const b={x:e.x,y:e.y+1.66,z:e.z}
   if(e.shield&&Math.abs(angle(face(e,p)-e.yaw))<1.23){
    const side=e.shield[0]?-.46:.46
    b.x+=Math.cos(e.yaw)*side+Math.sin(e.yaw)*.613
    b.z+=Math.sin(e.yaw)*side-Math.cos(e.yaw)*.613
    b.y=e.y+1.275
   }
   if(!clear(s,a,b))continue
   aim=b;enemy=e;score=threat
  }
  if(enemy!==lastEnemy){lastEnemy=enemy;react=s.t+.34+delay(s.t)}
  const target=aim||dest
  const i={aim:reverse||!!aim}
  if(target){
   const x=angle(face(a,target)-p.yaw),y=(aim?Math.atan2(target.y-a.y,dist(a,target)):0)-p.pitch
   const {dx,dy}=aim?drift(x,y,s.t):{dx:x,dy:y}
   i.dx=clamp(dx,-.046,.046);i.dy=clamp(dy,-.04,.04)
   if(aim&&s.t>=react&&Math.abs(dx)<.046&&Math.abs(dy)<.04&&s.w.aim>.85&&s.t>g.fireAt)i.pressed=i.fire=true
  }
  if(!s.w.reload&&g.mag<(aim?1:5)&&g.reserve)i.reload=true
  if(!g.mag&&!g.reserve)i.slot=0
  if(dest){
   const ang=face(p,dest)-p.yaw-i.dx
   i.z=Math.cos(ang);i.x=Math.sin(ang)
  }
  advance(i)
 }
 function go(dest){
  const route=path(s,s.p,dest,30000)
  if(!route.length||dist(route.at(-1),dest)>2.3||Math.abs(route.at(-1).y-dest.y)>.6){
   throw Error('Kein Weg '+JSON.stringify([id,s.p,dest,route.slice(-2)]))
  }
  for(const q of route){
   let limit=200
   while(dist(s.p,q)>.08){
    if(!--limit)throw Error('Festgefahren '+JSON.stringify([id,s.p,q,dest]))
    fight(q)
   }
  }
 }
 // Auf der langen Schusslinie entlang der Postbahn den Karabiner wählen.
 // Bei unruhigem Visier zwischen den Containern kurze MP-Salven nutzen.
 if(id==='tunnel'||id==='port'&&unsteady)advance({slot:2})
 for(const [n,section] of m.steps.entries()){
  assert.equal(s.stage,n+1)
  if(id==='tower'&&s.stage===3){
   verifyLift(structuredClone(s))
   // Im Rückweg den ersten Schuss an der offenen Lifttür wirklich
   // abwarten, dabei sidesteppen und erst dann die Schildbolzen treffen.
   if(reverse)for(let k=0;k<224&&!shots;k++)advance({x:k>120&&k<143?.72:0,aim:true})
   for(let k=0;k<210;k++)fight()
  }
  for(const group of section)for(const key of reverse?[...group].reverse():group){
   const b=point(m.spots[key]),to={x:b.x,y:Math.round(b.y-1.2),z:b.z}
   trace(id,key,s.t.toFixed(2),s.p.hp,s.p.armor)
   if(key==='lift')to.z=2
   // Die neue Schleuse ist erst nach dem mechanischen Hub passierbar.
   if(m.solids.some(b=>b.gate&&s.actionAt?.[b.gate]>s.t-.6))for(let f=0;f<74;f++)fight()
   go(to)
   const ready=key==='print'&&reverse?s.printReady:0
   while(s.t<ready||s.pose)fight()
   const aim=()=>advance({dx:angle(face(s.p,b)-s.p.yaw),dy:Math.atan2(b.y-eyes(s.p).y,dist(s.p,b))-s.p.pitch})
   aim()
   assert.equal(focus(s)?.key,key,JSON.stringify([s.p,b,focus(s)]))
   advance({use:true})
   if(s.mode==='crane'){
    for(let k=0;k<85;k++)advance({hold:true})
    assert.ok(s.hoist>.1&&s.hoist<.5)
    advance({cancel:true});assert.ok(!s.flags.crane);advance({use:true})
    while(s.mode==='crane')advance({hold:true})
   }
   if(s.mode==='lock'){
    advance({cancel:true});assert.ok(!s.flags[key]);advance({use:true})
    if(key==='compare'){
     advance({choose:2});assert.equal(s.mode,'lock');assert.equal(s.mistake,2)
     advance({choose:1})
    }else if(key==='pressure'){
     for(const [g,target] of [[0,.64],[1,.4]]){
      while(s.dial<target)advance({hold:true})
      while(s.mode==='lock'&&s.gauge===g)advance()
     }
    }else while(s.mode==='lock')advance({hold:true})
   }
   if(key==='lift'){
    assert.equal(s.transit.kind,'lift')
    verifyCabin(s)
    let height=5
    while(s.transit){
     advance()
     assert.ok(s.p.y>=height&&s.p.y<=10)
     height=s.p.y
    }
    assert.ok(Math.cos(s.p.yaw)<-.98)
   }
   assert.ok(s.flags[key],key)
  }
 }
 assert.deepEqual(checks,[1,2,3,4])
 assert.equal(s.mode,'finale')
 if(['tunnel','vault'].includes(id))assert(lockFrame>0,'Zeitmarke zum Prüfpult fehlt')
 if(process.argv[3]==='--out'&&!reverse)writeFileSync(process.argv[4],JSON.stringify({frames,cuts,lockFrame,difficulty,unsteady}))
 if(reverse)advance({cancel:true})
 else for(let k=0;k<722;k++)advance()
 assert.equal(s.mode,'report');assert.ok(shots>0)
 measure(s,id+(reverse?' rückwärts':' direkt'))
 console.log(m.name,reverse?'umgekehrt, im Visier':'direkt',difficulty,unsteady?'ungenau':'präzise',Math.round(tick*dt)+' s',s.stats.kills+' Gegner',shots+' Gegenschüsse',s.p.hp+' HP',s.stats.shots+' Schüsse',(s.stats.detections||0)+' Entdeckungen',s.stats.alarms+' Alarme')
}
const campaign=newGame()
campaign.p.hp=67
save(campaign)
for(const id of Object.keys(editions))if(!process.argv[2]||process.argv[2]===id){
 run(id)
 if(process.argv[3]!=='--out')run(id,true)
}
assert.equal(load().p.hp,67)

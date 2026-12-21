// Projektion der beiden Fahrzeugachsen und der Ortsachsen. Prüft den gedrehten
// Wagen gegen die statischen Hindernisse vom Rückwärtssetzen bis zur Abfahrt.
import assert from 'node:assert/strict'
import {solids,printedCopy,DEPART_AT,COPIES,tedPosition,SALVO,machineProgress,breakables,gateLift,damageScale,lamps} from '../layout.js'
import {labPose} from '../labor.js'
import {truck,dist,stand} from '../space.js'
const blocking=solids.filter(b=>b.low<3.15&&b.high>0&&b.z>38)
const errors=new Set()
function blocked(v,b){
 const c=Math.cos(v.angle),s=Math.sin(v.angle),dx=b.x-v.x,dz=b.z-v.z
 for(const [x,z] of [[1,0],[0,1],[c,-s],[s,c]]){
  const van=1.24*Math.abs(x*c-z*s)+3.56*Math.abs(x*s+z*c)
  const wall=.5*(b.w*Math.abs(x)+b.d*Math.abs(z))
  if(Math.abs(dx*x+dz*z)>=van+wall)return false
 }
 return true
}
for(const armory of [4,5]){
let last=null
for(let i=0;i<39*120;i++){
 const t=i/120
 const s={armory,stage:t<6?2:t<21?3:5,flags:{started:t>=22},vanAt:0,officeAt:6,printAt:22,t}
 const v=truck(s)
 if(last)assert(dist(last,v)<.13,'Unstete Fahrt bei '+t)
 assert.deepEqual(v,truck(JSON.parse(JSON.stringify(s))))
 last=v
 for(const b of blocking)if(!s.flags[b.gate]&&blocked(v,b))errors.add([b.kind,b.x,b.z].join(' '))
}
assert.deepEqual([...errors],[])
assert(last.x<0)
}
// Der letzte Bund muss vor dem Anfahren durch die Dachluke gefallen sein.
for(let j=0;j<COPIES;j++){
 let previous=null,throughPress=false,throughBay=false
 assert.equal(printedCopy(-1,j).visible,false)
 for(let tick=0;tick<DEPART_AT*120;tick++){
  const seconds=tick/120,q=printedCopy(seconds,j)
  if(!q.visible)continue
  if(previous)assert(Math.hypot(previous.x-q.x,previous.y-q.y,previous.z-q.z)<.128,'Paket springt beim Übergang')
  const u=.52*Math.abs(Math.cos(q.turn))+.425*Math.abs(Math.sin(q.turn))
  const v=.52*Math.abs(Math.sin(q.turn))+.425*Math.abs(Math.cos(q.turn))
  throughPress ||= q.x>64
  throughBay ||= q.z>66
  for(const b of solids)if(!b.gate&&!b.requires&&b.high>q.y-.09&&b.low<q.y+.09&&
    q.x+u>b.left&&q.x-u<b.right&&q.z+v>b.back&&q.z-v<b.front){
   assert.fail('Paket '+j+' in '+b.kind+' ('+b.x+', '+b.y+', '+b.z+') bei '+seconds)
  }
  if(q.z>68.36&&q.y<3.28){
   const car=truck({stage:5,t:seconds+35,vanAt:0,officeAt:3,printAt:35,flags:{started:true}})
   assert(Math.abs(car.x+1.43-q.x)+v<.805&&Math.abs(car.z-q.z)+u<.812,'Ladeluke verfehlt')
  }
  previous=q
 }
 assert(previous.loaded&&throughPress&&throughBay)
 assert(Math.abs(previous.y-(.962+j*.195))<1e-5)
}
for(const name of ['roll','bundle','conveyor']){
 const s={flags:{[name]:true},[name+'At']:42,t:42}
 assert.equal(machineProgress(s,name),0);s.t+=.3
 assert.equal(machineProgress(s,name),machineProgress(JSON.parse(JSON.stringify(s)),name))
 assert(machineProgress(s,name)>0&&machineProgress(s,name)<1)
 s.t+=1;assert.equal(machineProgress(s,name),1)
}
for(const d of SALVO){
 const index=(8.06-d.y)/.147
 assert(Math.abs(index-Math.round(index))<.001&&d.z>=12.62&&d.z<=15.89)
}
for(const returning of [false,true]){
 let crossed=false,previous=null
 for(let i=0;i<=4*120;i++){
  const s={t:i/120,flags:{started:returning},tedReturnAt:0}
  const a=tedPosition(s)
  assert.deepEqual(a,tedPosition(JSON.parse(JSON.stringify(s))))
  if(previous&&a.visible)assert(Math.hypot(a.x-previous.x,a.y-previous.y,a.z-previous.z)<.09)
  if(a.visible&&a.y<.03&&Math.abs(a.x-16.01)<.065){
   assert(Math.abs(a.z-76.41)<.05&&Math.abs(a.flap)>.87&&a.crouch>.62)
   crossed=true
  }
  previous=a
 }
 assert(crossed)
 assert.equal(previous.visible,returning)
 if(returning){
  assert(Math.abs(previous.x-15.91)<.01&&Math.abs(previous.y-1.07)<.01)
  const asleep=tedPosition({mode:'ending',endAt:4,t:6,tedReturnAt:0,flags:{started:true}})
  assert.equal(asleep.curl,1)
 }
}
const end=labPose({t:11.05,proofAt:10,tableAt:8,flags:{proof:true}})
assert(Math.abs(end.plateX-89)<1e-5&&end.grasp>.9&&end.step===1)
console.log('4680 Fahrzeugposen, fünf Pakete bis zur Dachluke, Maschinen, Salve, Klappe und Plattenübergabe bestanden.')

// Hinabfahrendes Innentor, früher Sieg während der Abwärtsfahrt und
// der von der Simulation angehaltene Hub bei belegter Türschwelle.
{
 const s={t:14,bossAt:14,flags:{swap:true}}
 assert.equal(gateLift(s,'dispatch'),1)
 s.t=15.18
 const u=gateLift(s,'dispatch')
 assert(u>.12&&u<.83)
 s.victoryAt=s.t;s.flags.bossDead=true
 assert.equal(gateLift(s,'dispatch'),u)
 s.t+=.87;assert.equal(gateLift(s,'dispatch'),1)
 s.dispatchLift=.313;assert.equal(gateLift(s,'dispatch'),.313)
 assert.equal(gateLift(s,'started'),0)
}
{
 const s={t:10,uiTime:20,tableUiAt:20,tableAt:10,flags:{}}
 const before=labPose(s)
 s.uiTime=21.69
 const showing=labPose(s)
 assert(before.labZ>showing.labZ&&showing.mark>.8&&showing.stroke>0&&showing.stroke<1)
 assert.equal(s.t,10)
 s.uiTime=23
 assert.equal(labPose(s).stroke,1)
}
{
 const s={t:15,flags:{calledTed:true,ted:true},grateAt:11.89,tedAt:10}
 const posed=tedPosition(s)
 assert(posesOnGallery(posed))
 function posesOnGallery(v){return v.y>4.99&&v.visible&&!v.duct&&!v.gait&&v.x<64&&v.z<40&&v.z>36}
 let previous=null
 for(let n=0;n<5*120;n++){
  s.t=10+n/120
  const v=tedPosition(s)
  if(previous)assert(Math.hypot(v.x-previous.x,v.y-previous.y,v.z-previous.z)<.083)
  if(Math.abs(v.x-64)<.21)assert(gateLift(s,'ted')>.98&&v.z<39.83)
  previous=v
 }
}
assert.equal(breakables.length,new Set(breakables.map(b=>b.damageId)).size)
const glass=breakables.filter(b=>b.kind==='pane')
const anbauglas=glass.filter(b=>/^(schlosserei|plattenlicht)/.test(b.damageId))
assert.equal(anbauglas.length,9)
assert.equal(glass.filter(b=>!anbauglas.includes(b)&&!b.damageId.startsWith('leiterGlas')).length,16)
assert.deepEqual(glass.filter(b=>b.dive).map(b=>b.damageId).sort(),['leiterGlas0','leiterGlas1','logeS1'])
assert.equal(glass.length,27)
assert.equal(solids.filter(b=>b.kind==='guardBar').length,9)
assert.equal(lamps.length,6)
for(const part of breakables){
 if(part.kind!=='roll')continue
 const s={t:60,damage:{[part.damageId]:{level:1,at:60}}}
 assert.equal(damageScale(s,part),1)
 s.t+=.18
 const mid=damageScale(s,part)
 assert(mid>.758&&mid<1)
 s.damage[part.damageId]={level:2,at:s.t,from:mid}
 assert.equal(damageScale(s,part),mid)
 s.t+=.45
 assert(Math.abs(damageScale(s,part)-.46)<1e-7)
 assert.equal(damageScale(s,part),damageScale(JSON.parse(JSON.stringify(s)),part))
 if(part.z>50)for(const b of solids){
  if(b===part||b.y-b.h/2>=part.h)continue
  assert(Math.abs(b.x-part.x)>(part.w+b.w)/2||Math.abs(b.z-part.z)>(part.d+b.d)/2,
    part.damageId+' überschneidet sich mit '+b.kind)
 }
}
{
 const s={t:44,flags:{plate:true},stage:4,officeAt:10,vanAt:0}
 for(const [x,z,u,v] of [[88.6,54.1,71,54],[62,51.7,60,51],[60,51,52,52],[51.3,46.7,50.5,58.95]]){
  for(let j=0;j<=120;j++)assert(stand(s,x+(u-x)*j/120,0,z+(v-z)*j/120),'Fahrspur blockiert')
 }
}
console.log('Versandsperre, Leseuhr, Schacht, Deckung und freie Fahrspur bestanden.')

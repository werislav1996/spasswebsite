// Projektion der beiden Fahrzeugachsen und der Ortsachsen. Prüft den gedrehten
// Wagen gegen die statischen Hindernisse vom Rückwärtssetzen bis zur Abfahrt.
import assert from 'node:assert/strict'
import {solids,printedCopy,DEPART_AT,COPIES,tedPosition,SALVO,machineProgress} from '../layout.js'
import {labPose} from '../labor.js'
import {truck,dist} from '../space.js'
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
let last=null
for(let i=0;i<39*120;i++){
 const t=i/120
 const s={stage:t<6?2:t<21?3:5,flags:{started:t>=22},vanAt:0,officeAt:6,printAt:22,t}
 const v=truck(s)
 if(last)assert(dist(last,v)<.13,'Unstete Fahrt bei '+t)
 assert.deepEqual(v,truck(JSON.parse(JSON.stringify(s))))
 last=v
 for(const b of blocking)if(!s.flags[b.gate]&&blocked(v,b))errors.add([b.kind,b.x,b.z].join(' '))
}
assert.deepEqual([...errors],[])
assert(last.x<0)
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

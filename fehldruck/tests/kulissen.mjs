// node tests/kulissen.mjs – physische Requisiten und Wege, unabhängig vom Rendergerät
import assert from 'node:assert/strict'
import {editions,extraPose,boatPose,tramPose,tubePose,tubePath} from '../extras.js'
import {newGame} from '../mission.js'
import {shunt} from '../assignments.js'
import {floorAt,damageScale} from '../layout.js'
import {dist,stand,path,obstacle,move} from '../space.js'
const near=(a,b,msg)=>assert.ok(Math.abs(a-b)<.00001,msg||a+' ≠ '+b)
// Quer über den Liftschacht gehen. Unter dem Dach bleibt die Kabine begehbar.
const top=newGame(false,'tower')
top.flags.lift=true;top.openAt=0;top.t=3
for(const x of [26.55,29,31.5])for(const z of [.92,2.5,4.6]){
 near(floorAt(x,z,5,top),5)
 near(floorAt(x,z,10,top),10)
 near(floorAt(x,z,14.35,top),10)
 near(floorAt(x,z,14.36,top),15)
 near(floorAt(x,z,16.72,top),15)
}
Object.assign(top.p,{x:34,y:15,z:3})
for(let n=0;n<200;n++){
 move(top,top.p,-.05,0,.32)
 near(floorAt(top.p.x,top.p.z,top.p.y,top),15)
}
near(top.p.x,24)
const seen=new Set()
for(const [op,m] of Object.entries(editions)){
 const s={op,t:0,flags:{},damage:{},p:{x:m.spawn[0],y:0,z:m.spawn[2]}}
 const [x,,z]=m.secret
 assert.equal(m.steps.length,4);assert.equal(m.patrols.length,4)
 assert.deepEqual(Object.keys(m.tasks).sort(),m.steps.flat(2).sort())
 assert.ok(stand(s,x,0,z),op+' Geheimraum ist belegt')
 const way=path(s,s.p,{x,y:0,z},12000)
 assert.ok(way.length>2&&dist(way.at(-1),{x,z})<.76,op+' kein Zugang zum Geheimraum')
 for(const [x,y,z] of m.patrols.flat()){
  assert.ok(stand(s,x,y,z),op+' Wache in Deckung '+[x,y,z])
  near(floorAt(x,z,y,s),y)
 }
 assert.equal(m.lamps.length,6)
 for(const kind of ['pane','roll','lamp'])assert.ok(m.breakables.some(b=>b.kind===kind))
 for(const b of m.breakables){
  assert.ok(!seen.has(b.damageId));seen.add(b.damageId)
  assert.ok(m.solids.includes(b));assert.equal(obstacle(s,b),b)
  s.damage[b.damageId]={at:0,level:1}
  s.t=.45
  if(b.kind==='roll'){
   near(obstacle(s,b).w,b.w*.758)
   s.damage[b.damageId]={at:s.t,level:2,from:damageScale(s,b)}
   near(obstacle(s,b).w,b.w*.758)
   s.t=1;near(obstacle(s,b).w,b.w*.46)
  }else assert.equal(obstacle(s,b),null)
  delete s.damage[b.damageId]
 }
 for(const b of m.solids.filter(b=>b.kind==='gate')){
  assert.ok(obstacle(s,b));s.flags[b.gate]=true;s.t=50
  assert.equal(obstacle(s,b),null,b.gate+' bleibt zu')
 }
 console.log(op,way.length+' Schritte zur Nische, '+m.breakables.length+' Schadenstellen, '+m.patrols.flat().length+' Wachen frei')
}
{
 const s={op:'tower',flags:{riding:true},t:2,p:{x:29,y:7.5,z:2},transit:{kind:'lift',start:0}}
 const find=key=>editions.tower.solids.find(b=>b.dynamic===key)
 near(obstacle(s,find('cabin')).high,s.p.y);assert.ok(obstacle(s,find('lowerShutter')));assert.ok(obstacle(s,find('upperShutter')))
 s.flags.lift=true;s.openAt=1;s.transit=null
 assert.equal(obstacle(s,find('upperShutter')),null);near(obstacle(s,find('cabin')).high,10)
}
{
 const s={op:'depot',flags:{},t:0}
 for(const x of [10,84]){
  const car=editions.depot.solids.filter(b=>b.track===x)
  let moved=false,open=false,closed=false,spark=false
  for(let step=0;step<321;step++){
   s.t=step*.05
   const a=tramPose(s,x);assert.ok(Math.abs(a.z-39)<=2.301)
   moved||=a.z>40;open||=a.door>.999;closed||=a.door<.001;spark||=a.spark>.1
   for(const b of car){
    const v=extraPose(s,b),hit=obstacle(s,b)
    assert.ok(Math.abs(v.dz)<3.6)
    if(b.dynamic==='tramDoor'&&a.door>.994)assert.equal(hit,null)
    else{near(hit.z,b.z+v.dz);near(hit.left,b.left)}
   }
  }
  assert.ok(moved&&closed&&open&&spark)
  s.shuntTime=3.51;const frozen=tramPose(s,x);s.t+=7;assert.deepEqual(tramPose(s,x),frozen);delete s.shuntTime
 }
 // Die Tür darf weder Martin noch eine lebende Wache im Einstieg einklemmen.
 for(const asGuard of [false,true]){
  const s=newGame(false,'depot'),rider=asGuard?s.enemies[0]:s.p
  Object.assign(rider,{x:11.81,y:0,z:41.45})
  for(let i=0;i<520;i++){
   s.t+=1/120;shunt(s,1/120)
   assert.ok(stand(s,rider.x,rider.y,rider.z,asGuard?.33:.32))
  }
  assert.ok(s.shuntTime<2.2)
  rider.x=13.5
  for(let i=0;i<430;i++){s.t+=1/120;shunt(s,1/120)}
  assert.ok(s.shuntTime>4.5)
 }
 const end=tramPose(s,54,1)
 near(end.x,47);near(end.z,18);near(end.yaw,0)
}
{
 const s={op:'port',flags:{radio:true},actionAt:{radio:0},t:7}
 for(const b of editions.port.solids.filter(b=>b.dynamic==='freight')){
  let swing=0
  for(let i=0;i<=100;i++){
   s.hoist=i/100
   const q=obstacle(s,b);near(q.low,9*s.hoist)
   swing=Math.max(swing,Math.abs(q.x-b.x))
   for(const support of editions.port.solids.filter(o=>o.kind==='gantry'))assert.ok(q.left>support.right||q.right<support.left||q.front<support.back||q.back>support.front)
  }
  assert.ok(swing>.23&&swing<.58)
 }
 near(boatPose(s,0).x,100);near(boatPose(s,0).z,86);assert.ok(boatPose(s,1).z<55)
}
{
 const segments=new Set()
 let prev=tubePose(0)
 for(let i=1;i<=600;i++){
  const p=tubePose(i/600);segments.add(p.index)
  const a=tubePath[p.index-1],b=tubePath[p.index]
  for(const [j,n] of [p.x,p.y,p.z].entries())assert.ok(n>=Math.min(a[j],b[j])-.0001&&n<=Math.max(a[j],b[j])+.0001)
  assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z)<.19)
  prev=p
 }
 assert.equal(segments.size,tubePath.length-1)
 near(prev.x,47);near(prev.y,8.55);near(prev.z,50)
}
console.log('Lift, Türen, Stromabnehmer, Rangierfahrt, Doppelhub, Boot und Kapsel geprüft.')

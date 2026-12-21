// node tests/kulissen.mjs – physische Requisiten und Wege, unabhängig vom Rendergerät
import assert from 'node:assert/strict'
import {editions,extraPose,boatPose,tramPose,tubePose,tubePath} from '../extras.js'
import {newGame,step} from '../mission.js'
import {kippt} from '../einrichtung.js'
import {restore} from '../save.js'
import {deliveryPose} from '../world-maps.js'
import {shunt,extraEvents,assignmentPoint,pending} from '../assignments.js'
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
// Kontrollpunkte nur einmal versorgen. Auch nach dem Laden und beim
// Zurücklaufen darf das Archiv weder Energie noch Munition erzeugen.
{
 const s=newGame(false,'tower'),events=[]
 Object.assign(s.p,{x:4,y:5,z:5,ground:true,hp:20});s.energy=75
 for(const g of s.w.slots)if(g)g.reserve=0
 extraEvents(s,e=>events.push(e))
 assert.equal(s.stage,2);assert.equal(s.energy,75);assert(s.p.hp>20)
 assert.equal(events.filter(e=>e.type==='extraSave').length,1)
 const back=restore(JSON.stringify(s),'tower')
 assert.equal(back.energy,75)
 back.p.hp=19
 for(const g of back.w.slots)if(g)g.reserve=0
 for(const y of [0,5,0,5]){
  back.p.y=y
  extraEvents(back,e=>assert.notEqual(e.type,'extraSave'))
 }
 assert.equal(back.p.hp,19);assert.equal(back.energy,75)
 assert(back.w.slots.every(g=>!g||!g.reserve))
 assert.deepEqual(pending(back),['lift'])
}
// Bei beweglichen Zielen müssen sichtbare Fracht, Kollisionskörper und
// F-Hinweis der Fahrt folgen. Auch in der Kurve bleibt die Spur frei.
for(const id of ['depot','port','tunnel','vault']){
 const s=newGame(false,id),m=editions[id]
 assert(stand(s,s.p.x,s.p.y,s.p.z))
 const mobile=m.solids.filter(b=>b.dynamic==='courier'||b.dynamic==='freight'||b.track===54)
 assert(mobile.length)
 const fixed=m.solids.filter(v=>!mobile.includes(v)&&!v.dynamic)
 for(let i=0;i<=400;i++){
  s.lineTime=i/400*(m.delivery?.duration||46/.78);s.hoist=i/400
  for(const b of mobile){
   const body=obstacle(s,b)
   if(!body)continue
   for(const v of fixed){
    if(body.high<=v.low||body.low>=v.high||body.left>=v.right||body.right<=v.left||body.back>=v.front||body.front<=v.back)continue
    assert.fail(id+' bei '+i+' in '+v.kind+' '+[v.x,v.z])
   }
   if(m.delivery){
    const q=deliveryPose(m,s),[x,,z]=assignmentPoint(s,m.delivery.key)
    near(x,body.x);near(z,body.z);near(q.x,x);near(q.z,z)
    assert.equal(q.stopped,i===400)
   }
  }
 }
}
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
  }else if(kippt(b)){
   s.t=1
   near(obstacle(s,b).h,Math.min(b.w,b.d))
   near(obstacle(s,b).low,b.low)
   assert.notEqual(obstacle(s,b).z,b.z)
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
 s.lineTime=14
 near(tramPose(s,54).z,64-14*.78)
 s.lineTime=46/.78
 const end=tramPose(s,54,1)
 near(end.x,54);near(end.z,18);near(end.yaw,0)
}
{
 // Eine Wache kann während eines abgebrochenen Hubs unter das Joch laufen.
 for(const [x,z,dir] of [[48,72.1,1],[71,75.3,-1]]){
  const s=newGame(false,'port'),guard=s.enemies[22],hp=guard.hp
  Object.assign(guard,{x,y:0,z})
  Object.assign(s,{mode:'crane',hoist:.5,energy:75})
  for(let j=0;j<280&&s.hoist>0&&s.hoist<1;j++){
   assert(stand(s,guard.x,0,z,.33))
   const before=guard.x
   step(s,{drag:dir},1/120)
   assert(Math.abs(guard.x-before)<.023)
  }
  assert(stand(s,guard.x,0,z,.33))
  assert.equal(s.hoist,dir>0?1:0);assert.equal(guard.hp,hp);assert.equal(s.energy,75)
 }
}
{
 const s={op:'port',flags:{radio:true},actionAt:{radio:0},t:7}
 for(const b of editions.port.solids.filter(b=>b.dynamic==='freight')){
  let swing=0
  for(let i=0;i<=100;i++){
   s.hoist=i/100
   const q=obstacle(s,b)
   assert(q.low>=0&&q.low<=9)
   if(i===0){near(q.x,71);near(q.low,0)}
   if(i===50){near(q.low,9);near(q.x,59.5)}
   if(i===100){near(q.x,48);near(q.low,0)}
   swing=Math.max(swing,Math.abs(q.x-b.x))
   for(const support of editions.port.solids.filter(o=>o.kind==='gantry'))assert.ok(q.left>support.right||q.right<support.left||q.front<support.back||q.back>support.front)
  }
  near(swing,23)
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

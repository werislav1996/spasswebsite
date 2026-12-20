import test from 'node:test'
import assert from 'node:assert/strict'
import {create, DT, launch} from '../engine.js'
import {combat, build, strike} from '../combat.js'
import {spawn} from '../waves.js'
import {indexEnemies, rand} from '../common.js'
import {profile, settle} from '../progress.js'
import {decode} from '../storage.js'

function arena(type=0,silent=true){
  const s=create({seed:1729,silent})
  s.phase='fight'
  s.weapons[0].type=type
  return s
}
const loss=e=>+(e.max-e.hp).toFixed(6)
function crowd(s){
  while(s.enemies.length<18)spawn(s,2,700,480+s.enemies.length*16)
}
for(const n of [2,18])for(const reverse of [false,true]){
  test(`Martins Pistole · ${n} Gegner, umgekehrt ${reverse}`,()=>{
    const s=arena(),{x,y}=s.hero
    for(const dx of [40,60])spawn(s,2,x+dx,y)
    const [front,back]=s.enemies
    if(n===18)crowd(s)
    if(reverse)s.enemies.reverse()
    const ids=s.enemies.map(e=>e.id)
    indexEnemies(s)
    combat(s,DT)
    assert.deepEqual([loss(front),loss(back)],[9,0])
    assert.deepEqual(s.enemies.map(e=>e.id),ids)
  })
}
for(const angle of [Math.PI,0])for(const dx of [49,50]){
  test(`Schildträger · ${angle?'Front':'Rücken'} bei ${dx}`,()=>{
    const s=arena(),e=spawn(s,4,s.hero.x+dx,s.hero.y)
    e.angle=angle
    combat(s,DT)
    assert.equal(loss(e),angle?8.68:31)
  })
}

// Laufende Geschosse können auch zwischen zwei Takten geladen worden sein.
function flight(s,extra={}){
  s.auto=false
  s.mods.crit=-.05
  const a={kind:'bullet',type:0,source:'w0',owner:-1,x:120,y:70,angle:0,r:4,z:0,
    color:'#ffdf85',speed:1800,damage:10,left:1,life:1,maxLife:1,next:0,hits:[],evolved:false,...extra}
  s.shots.push(a)
  return a
}
test('Gegenrichtung über die Zellgrenze 192 und diagonaler Schuss',()=>{
  for(const angle of [Math.PI,Math.PI/4]){
    const s=arena(),x=angle===Math.PI?220:161,y=70
    const [far,close]=[47,25].map(d=>spawn(s,2,x+d*Math.cos(angle),y+d*Math.sin(angle)))
    crowd(s)
    indexEnemies(s)
    flight(s,{x,y,angle})
    combat(s,DT)
    assert.deepEqual([loss(close),loss(far)],[9,0])
  }
})
test('Eintritt vor Mittelpunkt · Radien, Tangente, Gleichstand per ID',()=>{
  const s=arena()
  const small=spawn(s,2,150,70),large=spawn(s,0,153,70)
  flight(s)
  combat(s,DT)
  assert.deepEqual([loss(large),loss(small)],[10,0])
  const t=arena()
  const a=spawn(t,2,150,83),b=spawn(t,2,150,57),miss=spawn(t,2,133,83.001)
  t.enemies.reverse()
  flight(t)
  combat(t,DT)
  assert.deepEqual([loss(a),loss(b),loss(miss)],[9,0,0])
})
test('Start im Ziel verwendet die Gegenrichtung, auch bei Nullweg',()=>{
  for(const speed of [0,120,880,2550])for(const angle of [0,Math.PI]){
    const s=arena(),e=spawn(s,4,117,70)
    e.angle=angle
    const outside=spawn(s,2,158,70)
    s.enemies.reverse()
    flight(s,{speed})
    combat(s,DT)
    assert.deepEqual([loss(e),loss(outside)],[angle?2.8:10,0])
  }
})
test('Nur die Restflugzeit zählt, ein Treffer am letzten Punkt bleibt gültig',()=>{
  for(const dx of [0,.001]){
    const s=arena(),e=spawn(s,2,143+dx,70)
    flight(s,{life:.01,speed:1000})
    combat(s,DT)
    assert.equal(loss(e),dx?0:9)
    assert.equal(s.shots.length,0)
  }
  const s=arena(),e=spawn(s,2,170,70)
  flight(s,{speed:0})
  combat(s,DT)
  assert.equal(loss(e),0)
})
test('Grosse Bosskreise und separat indizierte Beine bleiben in der Vorauswahl',()=>{
  const s=arena(),boss=spawn(s,0,210,70,false,8)
  boss.r=86 // v2 erlaubt auch Radien über der ehemaligen Reserve von 62
  for(const e of s.enemies)if(e.part)e.hidden=true
  crowd(s);indexEnemies(s)
  flight(s,{speed:120})
  combat(s,DT)
  assert.equal(loss(boss),10)
  const t=arena(),body=spawn(t,0,220,70,false,8)
  const leg=t.enemies.find(e=>e.part&&e.x<body.x&&e.y>body.y)
  crowd(t);indexEnemies(t)
  flight(t,{y:leg.y})
  combat(t,DT)
  assert.deepEqual([loss(leg),loss(body)],[10,0])
})
test('Scharfschützengewehr durchschlägt drei Ziele, Armbrust zwei mit Rückstoss',()=>{
  for(const [type,count] of [[4,3],[15,2]]){
    const s=arena(type,false)
    s.mods.crit=-.05
    const targets=[40,60,80,100].map(dx=>spawn(s,4,s.hero.x+dx,s.hero.y))
    for(const e of targets){e.angle=Math.PI;e.hp=e.max=200}
    s.enemies.reverse()
    combat(s,.14)
    assert.deepEqual(targets.map(loss),targets.map((_,i)=>i<count?(type===4?26.6:15.96):0))
    assert.deepEqual(s.fx.filter(f=>f.kind==='plate').map(f=>f.owner),targets.slice(0,count).map(e=>e.id))
    assert.deepEqual(targets.map(e=>e.x),type===4?[140,160,180,200]:[150,170,180,200])
    assert.equal(s.shots.length,0)
  }
})
test('Bumerang fliegt weiter und trifft pro Richtung einmal',()=>{
  const s=arena(),e=spawn(s,0,153,70)
  const a=flight(s,{kind:'boomerang',type:16,r:12,left:80,speed:600,damage:2})
  for(let i=0;i<3;i++)combat(s,DT)
  assert.equal(a.x,180)
  assert.deepEqual(a.hits,[e.id])
  a.life=.54
  for(let i=0;i<4;i++)combat(s,DT)
  assert.equal(loss(e),4)
  assert.equal(a.left,78)
})
test('Rakete explodiert einmal, Eisfeld beginnt am Eintritt, auch im letzten Takt',()=>{
  for(const kind of ['rocket','ice']){
    const s=arena(0,false)
    spawn(s,0,160,70)
    const r=kind==='rocket'?7:6
    flight(s,{kind,type:kind==='rocket'?7:13,r,evolved:true,life:DT})
    combat(s,DT)
    const objects=kind==='rocket'?s.fx.filter(f=>f.kind==='blast'):s.shots.filter(a=>a.kind==='gas')
    assert.deepEqual(objects.map(a=>[a.x,a.y]),[[160-14-r,70]])
    combat(s,DT)
    if(kind==='rocket')assert.equal(s.fx.filter(f=>f.kind==='blast').length,1)
  }
})
test('Deckung stoppt den restlichen Weg, verborgene und unterirdische Ziele zählen nicht',()=>{
  for(const open of [false,true]){
    const s=arena()
    s.props=[{x:170,y:70,r:8,hp:20,open}]
    const hide=spawn(s,2,124,70),burrow=spawn(s,9,132,70)
    hide.hidden=true
    const front=spawn(s,0,148,70),back=spawn(s,0,199,70)
    flight(s,{left:3})
    combat(s,DT);combat(s,DT)
    assert.deepEqual([loss(hide),loss(burrow),loss(front),loss(back)],[0,0,10,open?10:0])
    assert.equal(s.shots.length,open?1:0)
  }
})
test('Die erste intakte Deckung stoppt Raketen, Steilfeuer erreicht das Ziel dahinter',()=>{
  const s=arena(0,false)
  s.props=[{x:164,y:70,r:5},{x:141,y:70,r:6},{x:128,y:70,r:5,hp:0}]
  flight(s,{type:7,kind:'rocket',r:7})
  combat(s,DT)
  assert.deepEqual(s.fx.filter(f=>f.kind==='blast').map(f=>f.x),[135])
  const t=arena(9)
  t.props=s.props
  const e=spawn(t,4,216,70)
  combat(t,DT)
  assert.equal(t.shots[0].kind,'mortar')
  for(let i=0;i<20;i++)combat(t,DT)
  assert.equal(e.hp,0)
})
test('Die berührte Seite zählt auch bei streifendem Schuss und unabhängig vom Tempo',()=>{
  for(const x of [139,155,188])for(const speed of [400,880,2400]){
    const s=arena(0,false),e=spawn(s,4,x,89)
    e.angle=-Math.PI/2
    flight(s,{speed})
    for(let i=0;i<7;i++)combat(s,DT)
    assert.equal(loss(e),2.8)
    const spark=s.fx.find(f=>f.kind==='plate')
    assert.ok(Math.abs(Math.hypot(e.x-spark.x,e.y-spark.y)-e.r)<1e-8)
    assert.ok(spark.x<x&&spark.y<e.y)
  }
})
test('Der Flächenschaden richtet sich vom Einschlag aus, Gift würfelt nicht erneut',()=>{
  const s=arena(),left=spawn(s,4,130,70),right=spawn(s,4,190,70)
  left.angle=right.angle=Math.PI
  s.auto=false;s.mods.crit=-.05
  s.shots.push({kind:'orbital',x:160,y:70,r:80,type:22,source:'w22',owner:-1,
    color:'#ffdf85',damage:10,life:DT,maxLife:DT,next:0})
  combat(s,DT)
  assert.deepEqual([loss(left),loss(right)],[10,2.8])
  const seed=s.seed
  assert.equal(strike(s,right,6,'w14',right),6)
  assert.equal(s.seed,seed)
})
test('Rückenbonus, Turmstatistik, aufbrauchbarer Schild und richtige Zufallsfolge',()=>{
  for(const speed of [500,900,2400])for(const angle of [Math.PI,0]){
    const s=arena(),e=spawn(s,20,160,70)
    e.angle=angle
    flight(s,{speed})
    const rng={seed:s.seed};rand(rng)
    for(let i=0;i<4;i++)combat(s,DT)
    assert.equal(loss(e),angle?4.992:13.26)
    assert.equal(s.seed,rng.seed)
  }
  for(const angle of [Math.PI,0]){
    const s=arena(),b=build(s,2,128,0)
    b.ready=0;s.auto=false;s.mods.crit=-.05
    const e=spawn(s,4,177,0)
    e.angle=angle;e.shield=2
    combat(s,DT)
    const value=angle?2.52:9
    assert.equal(loss(e),value-2)
    assert.equal(e.shield,0)
    assert.equal(+b.damage.toFixed(6),value)
    assert.equal(s.stats.damage.b2,b.damage)
    const seed=s.seed
    e.burnSource='b2';e.burnOwner=b.id
    assert.equal(strike(s,e,3,'b2',e),3)
    assert.equal(s.seed,seed)
    assert.equal(s.stats.damage.b2,b.damage)
  }
})
test('v2 lädt nach dem ersten Durchschuss mit Plattentreffer und unverbrauchtem Restweg',()=>{
  const p=profile(),s=create({},p)
  launch(s)
  s.weapons[0].type=4
  const front=spawn(s,4,157,70),back=spawn(s,0,222,70)
  front.angle=Math.PI
  combat(s,DT)
  assert.deepEqual(s.shots[0].hits,[front.id])
  assert.equal(s.shots[0].left,2)
  assert.equal(s.shots[0].x,162)
  assert.ok(s.fx.some(f=>f.kind==='plate'&&f.owner===front.id&&f.x===140))
  settle(p,s)
  const loaded=decode(JSON.stringify(p)).run
  for(const run of [s,loaded])combat(run,DT)
  assert.equal(loss(back),20)
  assert.deepEqual(loaded,JSON.parse(JSON.stringify(s)))
})

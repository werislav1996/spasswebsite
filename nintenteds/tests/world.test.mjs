import {test} from 'node:test'
import assert from 'node:assert/strict'
import {furniture,roomNames} from '../rooms/world.js'
import {doorway,makeSpots} from '../rooms/plan.js'
import {navigation} from '../rooms/navigation.js'
import {nextExposure} from '../rooms/visibility.js'
import {defaultState,validate} from '../core/storage.js'

function routeCheck(w,from,to){
  const steps=w.route(from,to)
  assert.ok(steps.length>0&&steps.length<70,'Endlicher Weg zu '+JSON.stringify(to))
  let prev=from
  for(const p of steps){
    assert.equal(p.room,w.roomAt(p))
    const distance=Math.hypot(p.x-prev.x,p.z-prev.z), rise=Math.abs(p.y-prev.y)
    if(p.jump){
      assert.ok(distance<1.4 && rise<1.1,'Sprung innerhalb der Reichweite')
    }else if(!p.y){
      assert.equal(prev.y,0)
      const N=Math.max(1,Math.ceil(distance/.04))
      let room=w.roomAt(prev)
      for(let j=0;j<=N;j++){
        const v={x:prev.x+(p.x-prev.x)*j/N,z:prev.z+(p.z-prev.z)*j/N}
        const next=w.roomAt(v)
        assert.ok(w.free(v,.209),'Freier Laufweg bei '+JSON.stringify(v))
        if(room!==next)assert.ok(doorway(room,next),'Raumgrenze nur am Durchgang')
        room=next
      }
    }
    prev=p
  }
  assert.ok(Math.hypot(prev.x-to.x,prev.z-to.z,prev.y-to.y)<.025)
  return steps
}

test('Alle Räume, Bodenbeläge und Absprungstellen in beide Richtungen',()=>{
  const w=navigation()
  assert.equal(roomNames.length,6)
  assert.ok(w.connected())
  const authored=Object.values(w.spots)
  assert.equal(authored.length,44)
  assert.deepEqual(new Set([...w.centers,w.spots.scratch].map(p=>w.surface(p))),new Set(['wood','tile','grass','carpet']))
  for(let j=0;j<4;j++)for(const a of w.centers)for(const b of w.centers)routeCheck(w,a,b)
  for(const p of authored){
    const c=w.centers[(p.room+1)%6]
    routeCheck(w,c,p)
    routeCheck(w,p,c)
  }
  for(const a of authored)for(const b of authored)assert.ok(w.route(a,b).length)
})

test('Fensterbrett, Kletterlandschaft, Tunnel und Unterbrechung eines Laufwegs',()=>{
  const w=navigation(),s=w.spots
  const window=routeCheck(w,s.window,s.food)
  assert.equal(window[1].jump,true)
  assert.equal(window[1].y,0)
  assert.equal(routeCheck(w,s.tunnelIn,s.tunnelOut).length,1)
  const up=routeCheck(w,s.tunnelOut,s.summit)
  assert.deepEqual(up.filter(p=>p.jump).map(p=>p.y),[s.step.y,s.perch.y,s.summit.y])
  assert.equal(routeCheck(w,s.summit,s.tunnelIn).filter(p=>p.jump).length,3)
  const halfway={x:(s.window.x+s.blanket.x)/2,y:s.window.y,z:(s.window.z+s.blanket.z)/2}
  routeCheck(w,halfway,s.water)
  routeCheck(w,s.underBed,s.bed)
  for(const bad of [{x:NaN,z:0},{x:-12,z:-9},{x:0,z:0,y:2.5},{x:3.5,z:-1.5},{x:3.5,z:-1.5,y:.3}]){
    assert.deepEqual(w.route(w.centers[0],bad),[])
  }
})

test('50 käufliche Einrichtungsstücke sind einzeln erreichbar und sicher versetzbar',()=>{
  const w=navigation(), seen=new Set()
  for(const item of furniture.filter(f=>!f.mount)){
    assert.ok(item.price>0&&item.w>0&&item.d>0)
    assert.match(item.id,/^f\d{2}$/)
    assert.ok(!seen.has(item.id))
    seen.add(item.id)
    const p={x:-1.08,z:-.69}
    assert.equal(w.place(item.id,p),true,item.name)
    assert.equal(w.free(p),item.type==='rug')
    const home=w.spots[item.id]
    routeCheck(w,w.centers[0],home)
    routeCheck(w,home,w.spots.food)
    assert.ok(!w.remove(item.id,p))
    assert.ok(!w.place(item.id,w.spots.water))
    assert.deepEqual(w.layout,[{id:item.id,...p}])
    assert.ok(w.remove(item.id))
    assert.ok(w.free(p))
    assert.equal(w.spots[item.id],undefined)
  }
  assert.equal(seen.size,50)
  assert.deepEqual(w.spots,makeSpots().spots)
})

test('Zugestellte Türen, Näpfe, Sprungpunkte, Ted und ungültige Importe verwerfen',()=>{
  const w=navigation(),s=w.spots
  for(const p of [{x:3.18,z:0},{x:0,z:2.5},{x:-2.97,z:0},s.food,s.water,s.sofa,s.blanket,{x:0,z:-1.06},{x:1,z:6}]){
    assert.ok(!w.place('f36',p))
  }
  const p={x:-1,z:-.64}
  const alternate={x:1.68,z:-.6}
  assert.ok(!w.place('f36',p,p))
  assert.ok(w.place('f36',p))
  assert.ok(!w.place('f37',p))
  assert.ok(w.place('f36',alternate))
  assert.ok(w.free(p))
  assert.ok(!w.free(alternate))
  const copy=navigation()
  assert.equal(copy.restore([...w.layout,null,{id:'not-real',...p},{id:'f11',x:5e8,z:0}]),1)
  assert.deepEqual(copy.layout,w.layout)
  assert.ok(copy.connected())
  assert.equal(copy.restore([]),0)
  assert.deepEqual(copy.layout,[])
})

test('15 feste Varianten sitzen nur am vorgesehenen Ort und ersetzen dort die alte Ausführung',()=>{
  const w=navigation(), preset=furniture.filter(f=>f.mount)
  assert.equal(furniture.length,65)
  assert.equal(preset.length,15)
  assert.deepEqual(preset.map(f=>f.id),Array.from({length:15},(_,n)=>'f'+(51+n)))
  const slots=new Map()
  for(const item of preset){
    const {id,mount,type}=item
    assert.equal(w.roomAt(mount),mount.room)
    const before=w.layout
    assert.equal(w.place(id,w.centers[mount.room]),false)
    assert.equal(w.place(id,{...mount,x:mount.x+.01}),false)
    assert.deepEqual(w.layout,before)
    assert.ok(w.place(id,mount,w.spots.rug))
    if(slots.has(type))assert.equal(w.spots[slots.get(type)],undefined)
    slots.set(type,id)
    assert.equal(w.layout.length,slots.size)
    const approach=routeCheck(w,w.spots.blanket,w.spots[id])
    if(type==='sill')assert.deepEqual(approach.slice(-2).map(p=>p.y),[w.spots.laundry.y,item.h])
    if(type==='art')assert.equal(w.spots[id].yaw,Math.PI)
    for(const goal of [w.spots.food,w.spots.water,w.spots.tree])routeCheck(w,w.spots[id],goal)
    assert.ok(w.connected())
  }
  assert.deepEqual([...slots.keys()],['art','bowls','sill'])
})

test('Ted darf auf der Liege und beim Essen oder Trinken bleiben, fehlgeschlagener Tausch bleibt folgenlos',()=>{
  const changes=[]
  const w=navigation((id,entry)=>changes.push([id,!!entry]))
  for(const [first,next,occupied] of [['f56','f57',['food','water']],['f61','f62',['f61']]]){
    const mount=furniture.find(i=>i.id===first).mount
    assert.ok(w.place(first,mount))
    const before=w.layout,n=changes.length
    for(const key of occupied){
      assert.equal(w.place(next,mount,w.spots[key]),false)
      assert.equal(w.remove(first,w.spots[key]),false)
      assert.equal(changes.length,n)
      assert.deepEqual(w.layout,before)
    }
    assert.ok(w.place(next,mount,w.centers[0]))
    assert.ok(w.remove(next,w.centers[0]))
  }
  assert.equal(w.layout.length,0)
})

test('Neue und alte Einträge überleben die Speichervalidierung samt beiden Näpfen und Liegeweg',()=>{
  const w=navigation(), s=defaultState()
  assert.ok(w.place('f08',{x:-1.08,z:-.69}))
  const standard=w.layout
  for(const item of furniture.filter(f=>['f55','f60','f65'].includes(f.id)))assert.ok(w.place(item.id,item.mount))
  s.layout=w.layout
  s.unlocked=s.layout.map(e=>e.id).concat('f51')
  s.food=.87;s.water=.39
  const copy=validate(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(copy.layout,s.layout)
  assert.equal(copy.food,.87)
  assert.equal(copy.water,.39)
  const restored=navigation()
  assert.equal(restored.restore(copy.layout),4)
  assert.deepEqual(restored.layout,w.layout)
  routeCheck(restored,restored.spots.food,restored.spots.f65)
  routeCheck(restored,restored.spots.f65,restored.spots.water)
  assert.ok(!restored.place('f61',furniture[60].mount,restored.spots.f65))
  assert.equal(restored.restore([...standard,{id:'f63',x:0,z:0},{id:'f52',x:3,z:4}]),1)
  assert.deepEqual(restored.layout,standard)
})

test('Die Sichtblende reagiert zeitstabil, lässt sich umkehren und hält die Röhre sichtbar',()=>{
  for(const fps of [15,30,60,120]){
    let alpha=1
    const tick=goal=>alpha=nextExposure(alpha,goal,1/fps)
    tick(0)
    assert.ok(alpha>0&&alpha<1)
    const first=alpha
    tick(1)
    assert.ok(alpha>first)
    for(let i=0;i<fps;i++)tick(.34)
    assert.equal(alpha,.34)
    for(let i=0;i<fps;i++)tick(0)
    assert.equal(alpha,0)
    for(let i=0;i<fps;i++)tick(1)
    assert.equal(alpha,1)
  }
})

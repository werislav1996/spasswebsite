import {test} from 'node:test'
import assert from 'node:assert/strict'
import {basics,basicFor} from '../rooms/basics.js'
import {plan,makeSpots} from '../rooms/plan.js'
import {navigation} from '../rooms/navigation.js'
import {furniture} from '../rooms/furniture.js'
import {defaultState,validate} from '../core/storage.js'

test('Alle sechs Räume lassen sich ausräumen und wieder einrichten',()=>{
  const w=navigation(),fixed=['kitchen','sink','tub','food','water','litter']
  assert.equal(basics.length,40)
  assert.equal(new Set(basics.map(b=>b.id)).size,basics.length)
  plan.forEach((room,i)=>{
    for(const [key] of room){
      const item=basicFor(key)
      if(fixed.includes(key))assert.equal(item,undefined)
      else assert.equal(item.room,i,key)
    }
  })
  for(const key of [...fixed,'perch','summit','f01','xyz',null,undefined])assert.equal(w.storeBasic(key),false)
  for(const item of basics){
    assert.ok(w.storeBasic(item.id),item.name)
    assert.equal(w.storeBasic(item.id),false)
    for(const key of item.keys)assert.ok(w.isStored(key))
  }
  assert.equal(w.stored.length,40)
  assert.ok(w.connected())
  for(const key of ['sofa','pillow','blanket','curtain','window','scratch','landing','tree','step','summit',
    'perch','tunnel','tunnelIn','tunnelOut','underBed','duvet','rug','mat'])assert.equal(w.spots[key],undefined,key)
  for(const p of Object.values(w.spots))assert.ok(w.route(w.centers[0],p).length)
  for(const item of basics)assert.ok(w.restoreBasic(item.id),item.name)
  assert.deepEqual(w.spots,makeSpots().spots)
  assert.deepEqual(w.stored,[])
  assert.ok(w.connected())
})

test('Ted behält seine Unterlage und kann später nicht mehr auf das eingelagerte Möbel springen',()=>{
  const w=navigation()
  for(const [id,key] of [['blanket','window'],['sofa','pillow'],['tree','landing'],['bed','duvet'],['step','summit']]){
    const occupied=w.spots[key]
    assert.equal(w.basicBlock(id,occupied),'cat')
    assert.equal(w.storeBasic(id,occupied),false)
    assert.equal(w.spots[key],occupied)
    assert.ok(w.storeBasic(id,w.centers[0]))
    assert.equal(w.spots[key],undefined)
    assert.deepEqual(w.route(w.centers[0],occupied),[])
    assert.equal(w.restoreBasic(id,{...occupied,y:0}),false)
    assert.ok(w.restoreBasic(id,w.centers[0]))
    assert.ok(w.route(w.centers[0],occupied).length)
  }
})

test('Auf freigeräumten Flächen platzierte Käufe überstehen das Laden und sperren die Rückkehr',()=>{
  const w=navigation(),again=navigation()
  const moves=[['sofa','f01',{x:-2.57,z:-1.83}],['tunnel','f11',{x:-2.32,z:6}],['blanket','f06',{x:0,z:-2.13}]]
  for(const [key,id,p] of moves){
    assert.equal(w.place(id,p),false)
    assert.ok(w.storeBasic(key))
    assert.ok(w.place(id,p))
    assert.equal(w.basicBlock(key),'space')
    assert.equal(w.inUse(id,w.spots[id]),true)
    assert.equal(w.inUse(id,w.centers[0]),false)
  }
  assert.equal(w.place('f31',{x:0,z:2.4}),false,'Der südliche Durchgang bleibt frei')
  const data=validate({...defaultState(),layout:w.layout,unlocked:w.layout.map(p=>p.id),
    stored:[...w.stored,'sofa','f01','kitchen','perch',null]})
  assert.deepEqual(data.stored,w.stored)
  assert.equal(again.restore(data.layout,data.stored),moves.length)
  assert.deepEqual(again.layout,w.layout)
  assert.deepEqual(again.stored,w.stored)
  for(const id of again.stored)assert.equal(again.restoreBasic(id),false)
  assert.deepEqual(again.stored,w.stored)
  assert.deepEqual(again.layout,w.layout)
  assert.ok(again.connected())
  assert.ok(again.remove('f01'))
  assert.equal(again.inUse('f01',again.centers[0]),false)
  assert.ok(again.restoreBasic('sofa'))
  again.restore([])
  assert.deepEqual(again.stored,[])
  assert.deepEqual(again.spots,makeSpots().spots)
})

test('Auch ein blockierter Absprungpunkt verhindert das Zurückstellen ohne Nebenwirkungen',()=>{
  const w=navigation()
  const scratch=w.spots.scratch
  assert.ok(w.storeBasic('tree'))
  assert.ok(w.place('f36',{x:2.3,z:-1.01}))
  assert.equal(w.free(scratch),false)
  const before=structuredClone(w.spots),layout=w.layout
  assert.equal(w.restoreBasic('tree'),false)
  assert.deepEqual(w.spots,before)
  assert.deepEqual(w.layout,layout)
  assert.deepEqual(w.stored,['tree'])
  assert.ok(w.connected())
  assert.ok(w.remove('f36'))
  assert.ok(w.restoreBasic('tree'))
})

test('Wandbild und Fensterliege wechseln bei fehlenden Möbeln auf erreichbare Bodenplätze',()=>{
  const w=navigation(),again=navigation()
  for(const id of ['f51','f61'])assert.ok(w.place(id,furniture.find(f=>f.id===id).mount))
  assert.equal(w.storeBasic('sofa',w.spots.f51),false)
  assert.equal(w.storeBasic('laundry',w.spots.f61),false)
  assert.ok(w.storeBasic('sofa'))
  assert.ok(w.storeBasic('laundry'))
  assert.equal(again.restore(w.layout,w.stored),2)
  for(const world of [w,again]){
    const {spots,centers}=world
    assert.equal(spots.f51.y,0)
    assert.equal(world.route(centers[0],spots.f61).filter(p=>p.jump).length,1)
    assert.ok(world.route(spots.f61,spots.f51).length)
    assert.equal(world.restoreBasic('laundry',spots.f61),false)
    assert.ok(world.restoreBasic('laundry',centers[0]))
    assert.ok(world.restoreBasic('sofa',centers[0]))
    assert.equal(spots.f51.y,spots.sofa.y)
    assert.deepEqual(world.route(centers[0],spots.f61).slice(-2).map(p=>p.y),[spots.laundry.y,spots.f61.y])
    assert.ok(world.route(spots.f61,spots.f51).length)
    assert.ok(world.connected())
  }
})

test('Fünf herausnehmbare Bodenbeläge und ein gekaufter Teppich haben den passenden Trittschall',()=>{
  const w=navigation()
  for(const [i,p] of [w.centers[0],{x:5.7,z:1.42},w.centers[2],w.centers[3],w.centers[4]].entries()){
    assert.equal(w.surface(p),'carpet')
    assert.ok(w.storeBasic('floor'+i))
    assert.equal(w.surface(p),i===1||i===3?'tile':'wood')
  }
  const p={x:-1.08,z:-.69}
  assert.ok(w.place('f26',p))
  assert.equal(w.surface(p),'carpet')
  assert.ok(w.remove('f26'))
  assert.equal(w.surface(p),'wood')
})

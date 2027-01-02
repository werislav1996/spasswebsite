const test=require('node:test')
const assert=require('node:assert/strict')
global.window=global
require('../assets/cast/three.min.js')
require('../left-4-ted/models-geometry.js')
require('../left-4-ted/models-arms.js')

function rig(key){
  const bank=L4.art.resources()
  const gun=L4.art.held(bank,key,0)
  const p={shots:1,mag:5,speed:0,hp:100,temp:0}
  const frame=(dt,shotAge=null,motion=true)=>gun.pose(p,1,dt,0,{x:0,y:0},.52,shotAge,motion)
  return {bank,p,frame,flash:gun.blast}
}

test('Same discharge keeps its rotation and all portable weapons flash on a late mobile frame',()=>{
  for(const key of ['pistol','uzi','m16','pump','auto','mini','turret']){
    const {p,frame,flash,bank}=rig(key)
    frame(.3)
    assert.ok(!flash.visible)
    frame(1/15,.067)
    assert.ok(flash.visible,key)
    frame(.2)
    assert.ok(!flash.visible)
    frame(.016,0)
    const angle=flash.rotation.z,diameter=flash.scale.x
    frame(.016)
    assert.equal(flash.rotation.z,angle)
    p.shots++
    frame(.2,0,false)
    assert.ok(flash.scale.x<diameter)
    assert.notEqual(flash.rotation.z,angle)
    frame(.035,null,false)
    assert.ok(!flash.visible)
    bank.dispose()
  }
})

test('The 870 spreads, the M16 projects farther and the Uzi cuts out first',()=>{
  const [pump,m16,uzi]=['pump','m16','uzi'].map(rig)
  for(const r of [pump,m16,uzi])r.frame(1/60,0)
  assert.ok(pump.flash.scale.x>m16.flash.scale.x)
  assert.ok(m16.flash.scale.z>pump.flash.scale.z)
  assert.ok(m16.flash.scale.z>uzi.flash.scale.z)
  for(const r of [pump,m16,uzi])r.frame(.046)
  assert.ok(!uzi.flash.visible&&m16.flash.visible&&pump.flash.visible)
  for(const r of [pump,m16,uzi])r.bank.dispose()
})

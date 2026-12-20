import test from 'node:test'
import assert from 'node:assert/strict'
import {create,launch,tick,DT} from '../engine.js'
import {spawn} from '../waves.js'
import {weapons} from '../arsenal.js'

function lastRound(type){
  const s=create()
  launch(s)
  Object.assign(spawn(s,0,240,70),{hp:10000,max:10000,stun:5})
  Object.assign(s.weapons[0],{type,ammo:1})
  return s
}

for(const type of [0,2,5])test(weapons[type].name+' · letzter Schuss und Ladepose folgen der Feuerpause',()=>{
  const s=lastRound(type),gun=s.weapons[0],h=s.hero
  s.mods.reload=.32
  tick(s)
  assert.equal(h.anim,'reload')
  assert.equal(h.reloadTime,gun.cd)
  assert.ok(h.recoil>0)
  const shot=s.fx.find(f=>f.kind==='shot'&&f.hand&&f.type===type)
  assert.equal(shot.life,h.recoil)
  if(type===5)assert.ok(gun.spin>0&&gun.spin<1)
  const frames=Math.ceil(gun.cd/DT)
  for(let i=1;i<frames;i++){
    tick(s)
    assert.equal(h.anim,'reload')
    assert.equal(h.animTime,gun.cd)
    assert.equal(gun.ammo,weapons[type].mag)
  }
  tick(s)
  assert.equal(h.anim,'fire')
  assert.equal(gun.ammo,weapons[type].mag-1)
  assert.equal(h.recoil,shot.maxLife)
})

test('Eine parallel feuernde Handwaffe übernimmt die Ladepose der Pistole nicht',()=>{
  const s=lastRound(0)
  s.weapons.push({type:5,level:1,evolved:false,cd:0})
  tick(s)
  assert.deepEqual(s.fx.filter(f=>f.hand).map(f=>f.type),[0,5])
  assert.equal(s.hero.weapon,5)
  assert.equal(s.hero.anim,'fire')
  assert.ok(s.weapons[0].cd>s.weapons[1].cd)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../engine.js'
import {spawn} from '../waves.js'
import {strike} from '../combat.js'
import {listen} from '../common.js'
import {AudioBus} from '../audio.js'

test('Funke und Klang folgen der getroffenen Kante, auch von oben und unten',t=>{
  const heard=[]
  listen((s,kind,at)=>heard.push([kind,at.id]))
  t.after(()=>listen(null))
  const s=create({seed:1729}),e=spawn(s,4,230,140)
  e.shield=100
  for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    e.angle=a
    for(const sign of [1,-1]){
      const x=sign*Math.cos(a),y=sign*Math.sin(a),kind=sign===1?'plate':'hit'
      const first=s.fx.length
      strike(s,e,1,'w0',{x:e.x+70*x,y:e.y+70*y})
      const f=s.fx[first]
      assert.equal(f.kind,kind)
      assert.equal(f.owner,e.id)
      assert.ok(Math.hypot(f.x-e.x-e.r*x,f.y-e.y-e.r*y)<1e-8)
      assert.ok(Math.hypot(Math.cos(f.angle)-x,Math.sin(f.angle)-y)<1e-8)
      assert.deepEqual(heard.pop(),[kind,e.id])
    }
  }
  // Ein vorhandener Energieschild erzeugt weder eine Platte noch ein Abprallen.
  e.front=0
  strike(s,e,1,'w0',{x:e.x,y:e.y-90})
  assert.equal(e.hp,e.max)
  assert.deepEqual(heard.pop(),['hit',e.id])
  strike(s,e,1,'w6',e)
  assert.equal(heard.length,0)
})

test('Treffer bündeln sich je Klang und bleiben unter dem Effektlimit',t=>{
  const bus=new AudioBus(),tones=[]
  bus.ctx={currentTime:0}
  bus.voice=(channel,time,wave,pitch)=>tones.push({channel,pitch})
  listen((...args)=>bus.play(...args))
  t.after(()=>listen(null))
  const s=create({seed:1729}),silent=create({seed:1729,silent:true})
  for(const run of [s,silent]){
    const e=spawn(run,4,230,140)
    e.hp=e.max=10000
    for(let i=0;i<1000;i++){
      e.angle=i%2?0:Math.PI
      strike(run,e,1,'w0',{x:e.x-60,y:e.y})
    }
  }
  assert.equal(s.seed,silent.seed)
  assert.deepEqual(s.stats.damage,silent.stats.damage)
  assert.equal(s.fx.length,280)
  assert.equal(silent.fx.length,0)
  assert.equal(tones.length,6)
  assert.ok(tones.every(v=>v.channel==='weapons'))
  assert.ok(tones.slice(0,3).every(v=>v.pitch>2000))
  assert.ok(tones.slice(3).every(v=>v.pitch<1300))
  bus.ctx.currentTime=.1
  bus.play(s,'plate',s.hero)
  assert.equal(tones.length,9)
  bus.levels.weapons=0
  bus.ctx.currentTime=.2
  bus.play(s,'hit',s.hero)
  assert.equal(tones.length,9)
})

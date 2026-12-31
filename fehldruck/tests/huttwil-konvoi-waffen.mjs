// node fehldruck/tests/huttwil-konvoi-waffen.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { createTurret } = await import('../huttwil/einsatz/konvoi-waffen.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const T = globalThis.THREE
globalThis.document = { createElement: () => ({ getContext: () => ({ fillText() {} }) }) }
const vehicle = { convoy: true, hp: 300, recoil: 0, speed: 8, role: 'Schütze' }
const target = { x: 0, y: 0, z: -35, hp: 900 }
const hits = [],
  sounds = [],
  cues = []
let frame
const ctx = {
  phase: 'vehicle',
  time: 0,
  fire: false,
  paused: false,
  muted: false,
  scene: new T.Scene(),
  netz: { sichtbar: () => true },
  height: () => 0,
  player: { x: 0, y: 0, z: 0, hp: 100 },
  dirty() {},
  infantry: {
    units: [target],
    insideVisible() {},
    raycast(from, dir, range) {
      const distance = (target.z - from.z) / dir.z
      if (distance < 0 || distance >= range) return
      return { distance, target }
    },
    damage(v, amount, to, o) {
      hits.push({ v, amount, to, o })
    },
  },
  vehicles: {
    current: vehicle,
    list: [vehicle],
    raycast: () => null,
    damage() {
      assert.fail('Eigener Konvoi getroffen')
    },
  },
  audioContext: {
    currentTime: 0,
    createBuffer(_, length) {
      const data = new Float32Array(length)
      return { data, getChannelData: () => data }
    },
    createBufferSource() {
      return {
        playbackRate: { setTargetAtTime() {} },
        connect() {},
        disconnect() {},
        start() {
          sounds.push(this)
        },
        stop() {
          this.ended = true
        },
      }
    },
  },
  airSound: {
    impact(key) {
      cues.push(key)
    },
  },
  renderer: {
    domElement: { width: 960, height: 600 },
    autoClear: true,
    clearDepth() {},
    render(scene, cam) {
      assert.equal(this.autoClear, false)
      assert.equal(cam.aspect, 1.6)
      frame = scene
    },
  },
}
Object.assign(ctx, createCombat(ctx))
const job = {}
const gun = createTurret(ctx, job)
const optic = { at: new T.Vector3(0, 2.53, 0), dir: new T.Vector3(0, 0, -1) }
function tick(n = 1, dt = 1 / 60) {
  for (let i = 0; i < n; i++) {
    ctx.time += dt
    gun.update(dt, vehicle, optic)
    ctx.effects(dt)
  }
  gun.render()
}
assert.equal(gun.status().index, 0)
assert.equal(gun.reload(), false)
assert.equal(gun.select(-1), false)
ctx.fire = true
tick()
assert.equal(gun.status().ammo, 63)
assert.equal(hits.length, 0)
assert.equal(ctx.renderer.autoClear, true)
assert.ok(frame.getObjectByName('Linke Hand'))
assert.ok(frame.getObjectByName('Rechte Hand'))
assert.ok(frame.getObjectByName('Hülsenauswurf').visible)
assert.ok(frame.getObjectByName('Mündungsfeuer').visible)
assert.ok(frame.getObjectByName('Rücklauf').position.z > 0)
ctx.fire = false
tick(4)
assert.equal(hits[0].o.id, 'm2')
assert.equal(hits[0].amount, 54)
assert.equal(gun.reload(), true)
const old = gun.status().ammo
ctx.paused = true
tick(30)
assert.equal(gun.select(1), false)
ctx.paused = false
tick(67)
assert.equal(gun.status().ammo, old)
assert.ok(frame.getObjectByName('Gurtdeckel').rotation.x < -0.5)
gun.cycle()
assert.equal(gun.status().index, 1)
tick(14)
ctx.fire = true
tick()
assert.equal(gun.status().ammo, 7)
assert.equal(hits.length, 1)
ctx.fire = false
assert.ok(gun.select(2))
ctx.phase = 'support'
assert.equal(gun.status(), null)
tick(40)
assert.equal(hits.length, 2)
assert.equal(hits[1].o.id, 'gl')
assert.ok(hits[1].to.y < 2.53)
assert.ok(cues.includes('spreng'))
ctx.phase = 'vehicle'
ctx.fire = true
tick()
ctx.fire = false
tick(15)
assert.equal(gun.status().ammo, 159)
assert.ok(sounds.some((s) => s.loop))
assert.ok(hits.some((h) => h.o.id === 'gatling'))
ctx.fire = true
for (let i = 0; i < 34 && gun.status().hint !== 'Kühlt ab'; i++) tick(1, 0.1)
assert.equal(gun.status().heat, 1)
assert.equal(gun.status().hint, 'Kühlt ab')
const rest = gun.status().ammo
tick(3)
assert.equal(gun.status().ammo, rest)
assert.ok(gun.select(0))
ctx.fire = false
tick(16)
assert.equal(gun.status().ammo, 64)
assert.equal(gun.status().heat, 0)
gun.cycle()
assert.equal(gun.status().ammo, 7)
tick(45)
gun.cycle()
assert.equal(gun.status().ammo, rest)
assert.ok(gun.status().heat < 1)
const saved = structuredClone(job)
gun.silence()
assert.ok(sounds.length > 5)
for (const src of sounds) {
  assert.ok(src.ended)
  assert.ok(src.buffer.data.every(Number.isFinite))
  assert.ok(src.buffer.data.some((n) => n !== 0))
}
gun.dispose()
assert.equal(gun.status(), null)
assert.equal(frame.children.length, 0)
const resumed = createTurret(ctx, saved)
assert.equal(resumed.status().index, 2)
assert.equal(resumed.status().ammo, rest)
resumed.dispose()
console.log(
  'Konvoi · drei Turmwaffen, 3D, Schussfolgen, Hitze, Nachladen, Flugbahn, Ton und Kontrollpunkt OK',
)

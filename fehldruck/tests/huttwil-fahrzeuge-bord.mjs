// node fehldruck/tests/huttwil-fahrzeuge-bord.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { createStations, installStation } = await import('../huttwil/einsatz/fahrzeuge-bord.js')
const { vehicleDamage, vehicleIntersection } = await import('../huttwil/einsatz/fahrzeuge-schaden.js')
const { fuhrpark } = await import('../huttwil/einsatz/fahrzeuge-modelle.js')
const { motoren } = await import('../huttwil/einsatz/fahrzeuge-ton.js')
const { Vector3: V } = globalThis.THREE
const spawn = (kind) => {
  const hp = fuhrpark[kind].hp
  const v = {
    kind,
    id: kind,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    bank: 0,
    pitch: 0,
    aim: 0,
    elevation: 0,
    hp,
    maxHp: hp,
    role: 'Schütze',
  }
  installStation(v)
  return v
}
let v = spawn('Humvee')
const shots = [],
  sounds = []
const ctx = {
  phase: 'vehicle',
  fire: true,
  time: 0,
  toast() {},
  dirty() {},
  airSound: {
    cue: (id) => sounds.push(id),
    shot: (id) => sounds.push(id),
    loop: (...args) => sounds.push(args),
  },
  launch(at, dir, w) {
    assert(Math.abs(dir.length() - 1) < 1e-5)
    shots.push(w)
  },
}
const guns = createStations(
  ctx,
  { update() {}, optic: () => ({ at: new V(), dir: new V(0, 0, -1) }) },
  () => v,
)
const run = (time, dt = 0.02) => {
  for (let k = 0; k < Math.round(time / dt); k++) {
    ctx.time += dt
    guns.tick(v, dt)
    guns.fire(v)
  }
}
for (const kind of ['Humvee', 'Steinbock', 'BTR80', 'Mi8', 'UH60']) {
  v = spawn(kind)
  ctx.fire = true
  run(0.4)
  const a = shots.at(-1),
    current = guns.gunStatus()
  assert(a.speed > 0 && a.bord && current.ammo < current.max)
  assert(guns.gunKey('KeyB'))
  run(0.7)
  assert.notEqual(shots.at(-1).id, a.id)
  assert(guns.gunKey('KeyV'))
  run(0.3)
  assert(guns.gunFov() < 40)
  assert(guns.gunKey('KeyR'))
  if (kind === 'Steinbock') {
    assert.equal(v.station.waerme, true)
    assert(guns.gunKey('KeyR'))
    assert.equal(v.station.waerme, false)
    for (let i = 0; i < 2000 && !guns.gunStatus().loading; i++) run(0.02)
  }
  assert(guns.gunStatus().loading > 0)
  ctx.fire = false
  const stored = JSON.stringify(v)
  v = JSON.parse(stored)
  installStation(v)
  assert.equal(JSON.stringify(v), stored)
  run(4)
  assert.equal(guns.gunStatus().ammo, guns.gunStatus().max)
}
v = spawn('Humvee')
ctx.fire = true
run(1.8)
assert(guns.gunStatus().hot)
const leftover = guns.gunStatus().ammo
run(0.6)
assert.equal(guns.gunStatus().ammo, leftover)
ctx.fire = false
run(4)
assert(!guns.gunStatus().hot)
assert.equal(guns.gunStatus().ammo, leftover)
v = spawn('UH60')
ctx.fire = true
run(0.02)
ctx.fire = false
run(0.4)
assert.equal(guns.gunStatus().ammo, guns.gunStatus().max - 1)
const front = spawn('Steinbock'),
  back = spawn('Steinbock')
const frontHit = vehicleDamage(front, 88, new V(0, 1, -4), { id: 'rocket' })
const rearHit = vehicleDamage(back, 88, new V(0, 1, 3.2), { id: 'rocket' })
assert(rearHit.cost > frontHit.cost)
assert(back.antriebsausfall && !back.waffenausfall)
v = back
ctx.fire = true
run(0.1)
assert.equal(guns.gunStatus().ammo, 0)
const turret = spawn('BTR80')
const roof = spawn('BTR80')
assert.equal(vehicleDamage(roof, 108, new V(1, 1.81, 0.8), { id: 'rocket' }).part, 'Seite')
assert(!roof.waffenausfall)
vehicleDamage(turret, 108, new V(0, 2.1, -1), { id: 'rocket' })
assert(turret.waffenausfall && !turret.antriebsausfall && turret.hp > 0)
v = turret
run(1.5)
assert.equal(guns.gunStatus().ammo, guns.gunStatus().max)
const rotor = spawn('Mi8')
const from = new V(0, 8, -0.1),
  down = new V(0, -1, 0)
const range = vehicleIntersection(rotor, from, down)
assert(range > 2 && range < 4)
assert.equal(vehicleIntersection(rotor, new V(8, 8, -0.1), down), Infinity)
vehicleDamage(rotor, 73, from.addScaledVector(down, range))
assert(rotor.antriebsausfall && !rotor.hp)
const wheel = spawn('Humvee')
vehicleDamage(wheel, 35, new V(1, 0.5, 1))
assert(wheel.laufwerk && !wheel.antriebsausfall)
assert(sounds.includes('insert') && sounds.includes('chainLoad'))
// Die SWISSMAN-Laufgeräusche laufen getrennt links und rechts.
const noop = () => {},
  param = () => ({ setTargetAtTime: noop }),
  node = () => ({ connect: noop, disconnect: noop })
ctx.audioContext = {
  currentTime: 1,
  createBuffer: () => ({ getChannelData: () => new Float32Array(24000) }),
  createBufferSource: () => ({
    ...node(),
    context: ctx.audioContext,
    playbackRate: param(),
    start: noop,
    stop: noop,
  }),
  createGain: () => ({ ...node(), gain: param() }),
}
const mixer = motoren(ctx)
v = spawn('Steinbock')
Object.assign(v, { power: 1, speed: 3, turn: 0.75, steer: 0.6 })
ctx.player = v
mixer.tick(v, fuhrpark.Steinbock, true)
const tracks = sounds.filter((v) => v[0] === 'belt' && v[1] > 0)
assert.equal(tracks.length, 2)
assert.notEqual(tracks[0][5], tracks[1][5])
mixer.stopAll()
assert(!sounds.at(-1)[1])
console.log('OK · 5 Waffenpaare, Magazin/Hitze, Speicherstand, Panzerung, Antrieb, Turm, Rotor, Fahrklang')

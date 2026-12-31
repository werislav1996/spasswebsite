// node fehldruck/tests/huttwil-hintergrund.mjs
// Kalter Schwenk mit dem echten Geländemodell. Arbeit pro Bild statt
// geräteabhängiger Zeitgrenzen für die automatisierte Prüfung zählen.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setImmediate } from 'node:timers/promises'
import { model, floor } from './swiss-walk.mjs'
import { innenraeume } from '../huttwil/innenraeume.js'
import { portal } from '../huttwil/innenlicht.js'
import { druckbogen } from '../druckbogen.js'
import { dachnetz } from '../huttwil/dachnetz.js'
const { createInfantry } = await import('../huttwil/einsatz/posten.js')
const { createVehicles } = await import('../huttwil/einsatz/fahrzeuge.js')
const { fuhrpark, loadModel } = await import('../huttwil/einsatz/fahrzeuge-modelle.js')
const pen = new Proxy(
  { measureText: (t) => ({ width: t.length * 24 }) },
  { get: (o, k) => o[k] ?? (() => pen) },
)
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
const scene = new THREE.Group()
const kit = druckbogen(scene, () => '', [], portal(THREE))
const innen = innenraeume({ ...model, kit }, scene)
const center = { x: 2500, z: 2200 }
const player = { x: -2820, y: 0, z: -2200, hp: 100 }
const dt = 1 / 60
let reads = 0
const terrain = { ...floor }
for (const key of ['frei', 'valid', 'stand'])
  terrain[key] = (...args) => {
    reads++
    return floor[key](...args)
  }
const ctx = {
  player,
  scene,
  floor: terrain,
  innen,
  model,
  netz: dachnetz(model),
  height: model.height,
  time: 1,
  phase: 'ac130',
  flight: { air: () => true, center, active: 'ac', infrared: true },
  camera: new THREE.PerspectiveCamera(53, 1.5, 0.01, 5000),
  visible: () => false,
  dirty() {},
  muted: true,
}
ctx.camera.position.set(0, 350, 0)
ctx.camera.lookAt(0, 0, 0)
let seed = 12
const random = Math.random
Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const army = (ctx.infantry = createInfantry(ctx))
function tick() {
  reads = 0
  ctx.time += dt
  army.update(dt)
  return reads
}
function watch(id) {
  const p = army.posts.find((p) => p.id === id)
  Object.assign(center, { x: p.x, z: p.z })
  return army.units.filter((u) => u.layer !== 'roof' && Math.hypot(u.x - p.x, u.z - p.z) < 160)
}
for (let i = 0; i < 16; i++) tick()
const guards = watch('post')
assert.ok(guards.length >= 20)
assert.ok(guards.every((u) => !u.choose))
const peak = [tick()]
assert.equal(guards.filter((u) => u.choose).length, 2)
for (let i = 1; i < 60; i++) {
  peak.push(tick())
  if (i === Math.ceil(guards.length / 2) - 1)
    assert.ok(
      guards.every((u) => u.choose > ctx.time),
      'Alle ruhigen Wachen erhalten einen Wegversuch',
    )
}
assert.ok(Math.max(...peak) < 300, 'Zu viele Bodenproben im selben Bild')
const others = watch('coop').filter((u) => !u.choose)
assert.ok(others.length > 6)
tick()
assert.equal(others.filter((u) => u.choose).length, 2)
watch('post')
tick()
assert.equal(others.filter((u) => u.choose).length, 2, 'Am alten Ziel keine Warteschlange abarbeiten')
assert.ok(reads < 100, 'Beim Zurückschwenken nicht erneut planen')
watch('coop')
const alerted = others.filter((u) => !u.choose).slice(0, 4)
for (const u of alerted) u.alert = ctx.time + 5
tick()
assert.ok(
  alerted.every((u) => u.choose > ctx.time),
  'Alarmierte Gegner reagieren sofort',
)
console.log(
  'Post ·',
  guards.length,
  'Wachen · Bodenproben im ersten Bild',
  peak[0],
  '· Spitze',
  Math.max(...peak),
)
Math.random = random
delete globalThis.document

// Drei im Fernbild ruhende Patrouillen. Ohne Netz oder GPU lassen sich
// dieselben GLB-Modelle laden und die sichtbaren Hüllen getrennt prüfen.
const requests = []
const fetch = globalThis.fetch
globalThis.fetch = async (url) => {
  requests.push(url.pathname.split('/').pop())
  return new Response(await readFile(url))
}
const units = ['Humvee', 'BTR80', 'Steinbock'].map((kind, i) => ({
  kind,
  id: kind,
  mode: 'patrol',
  x: 50 + i * 75,
  z: 0,
  y: 0,
  aim: 0,
  bank: 0,
  pitch: 0,
  yaw: 0,
  power: 1,
  speed: 0,
  elevation: 0,
  steer: 0,
  turn: 0,
  recoil: 0,
  door: 0,
  age: 0,
  hp: fuhrpark[kind].hp,
  maxHp: fuhrpark[kind].hp,
}))
const cars = createVehicles({ ...ctx, model: {}, height: () => 0, saved: { vehicles: { units } } })
await cars.ready
requests.length = 0
Object.assign(center, { x: 0, z: 0 })
const down = new THREE.Vector3(0, -1, 0)
for (const car of [units[0], units[2], units[1]]) {
  cars.update(dt)
  assert.deepEqual(requests.splice(0), [car.kind + '.glb'])
  for (const u of units) {
    assert.ok(scene.getObjectByName(u.id).visible, 'Alle Silhouetten sofort sichtbar')
    assert.equal(cars.raycast(new THREE.Vector3(u.x, 8, u.z), down)?.target, u, 'Trefferhülle sofort aktiv')
  }
  // Während der Humvee lädt, schwenkt der Sensor weiter zum Panzer.
  center.x = units[2].x
  // Vor Abschluss des Ladevorgangs keine zweite Hintergrundanforderung.
  cars.update(dt)
  assert.equal(requests.length, 0)
  await loadModel(car.kind)
  await setImmediate()
  assert.ok(scene.getObjectByName(car.id).getObjectByName('Hull'))
}
cars.update(dt)
assert.equal(requests.length, 0)
for (const id of ['Humvee', 'BTR80', 'Steinbock', 'Mi8', 'UH60']) {
  const { body } = await loadModel(id)
  body.traverse((n) => {
    if (!n.isMesh) return
    const g = n.geometry
    const original = new THREE.Box3().setFromBufferAttribute(g.attributes.position)
    assert.ok(g.boundingBox.equals(original), id)
    assert.ok(g.boundingSphere.equals(original.getBoundingSphere(new THREE.Sphere())), id)
  })
}
globalThis.fetch = fetch
console.log('AC-130 · 3 Patrouillen, je ein Hintergrundaufbau und 5 GLB-Grenzen geprüft')

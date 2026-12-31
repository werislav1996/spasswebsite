// node fehldruck/huttwil/einsatz/fahrzeuge-test.js
// Dieselbe Three-Version, GLBs, Vermessung und Kontaktgeometrie wie im Spiel.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { model, floor } from '../../tests/swiss-walk.mjs'
import { druckbogen } from '../../druckbogen.js'
import { setImmediate } from 'node:timers/promises'
import { raumplaene } from '../raumplan.js'
import { dist, forward, verkehrsraum } from './fahrzeuge-raum.js'
const { loadModel, fuhrpark } = await import('./fahrzeuge-modelle.js')
const { createVehicles } = await import('./fahrzeuge.js')
const T = globalThis.THREE
const original = globalThis.fetch
globalThis.fetch = async (url) => new Response(await readFile(url))
for (const id of ['Mi8', 'UH60', 'BTR80', 'Humvee', 'Steinbock']) {
  const { body, doors } = await loadModel(id)
  assert.ok(body.getObjectByName('Hull'))
  if (id !== 'Steinbock') assert.ok(doors.length >= 2)
  for (const d of doors) {
    assert.ok(d.node)
    const start = [...d.interpolant.evaluate(0)]
    assert.notDeepEqual([...d.interpolant.evaluate(d.duration)], start)
  }
  for (const tag of fuhrpark[id].air ? ['MainRotor', 'TailRotor'] : ['Wheel0L', 'Turret', 'Mount'])
    assert.ok(body.getObjectByName(tag))
  assert.ok(new T.Box3().setFromObject(body).getSize(new T.Vector3()).z > 4)
}
globalThis.fetch = original
// Der Apache nutzt den Geometriebaukasten des Spiels, ohne Bildschirm oder GPU.
globalThis.document = { createElement: () => ({ getContext: () => ({}) }) }
const kit = druckbogen(new T.Group(), () => '')
delete globalThis.document
const posts = raumplaene(model.height).map(({ key, ziel }) => ({
  ...ziel,
  id: key,
  radius: 30,
  y: model.height(ziel.x, ziel.z),
}))
const first = posts.find((p) => p.id === 'brocki')
const player = { ...first, hp: 100, pitch: 0 }
const deployments = new Set(),
  effects = [],
  shots = []
let visible = true
const ctx = {
  model: { ...model, kit },
  floor,
  height: model.height,
  player,
  time: 0,
  phase: 'foot',
  scene: new T.Group(),
  camera: new T.PerspectiveCamera(),
  axis: { x: 0, y: 0 },
  held: new Set(),
  visible: () => visible,
  toast() {},
  dirty() {},
  hitPlayer() {},
  fx: (a, b, t) => effects.push(t),
  infantry: {
    posts,
    deploy(x, y, z, postId, role, id) {
      assert.equal(model.height(x, z), y)
      assert.ok(!deployments.has(id), id)
      deployments.add(id)
    },
  },
  shoot: (pos, dir, weapon) => {
    assert.ok(Number.isFinite(pos.length()))
    assert.ok(Math.abs(dir.length() - 1) < 0.01)
    shots.push(weapon)
  },
}
const space = verkehrsraum(ctx, () => false)
for (const post of posts) {
  assert.ok(space.lanes(post, fuhrpark.BTR80, 105, 9, true).length > 1, post.id)
  assert.ok(space.landing(post, fuhrpark.Mi8, true), post.id)
  assert.ok(space.landing(post, fuhrpark.UH60), post.id)
  assert.ok(space.park(post, fuhrpark.Steinbock), post.id)
}
let vehicles
async function boot(saved) {
  ctx.saved = { vehicles: saved }
  ctx.scene = new T.Group()
  vehicles = ctx.vehicles = createVehicles(ctx)
  await vehicles.ready
}
function run(seconds) {
  for (let i = 0; i < Math.round(seconds * 20); i++) {
    ctx.time += 0.05
    vehicles.update(0.05)
  }
  for (const v of vehicles.list)
    assert.ok(Number.isFinite(v.x + v.y + v.z + v.yaw + v.speed), JSON.stringify(v))
}
await boot()
vehicles.insertion(first.x, first.y + 90, first.z, 0)
assert.ok(ctx.scene.getObjectByName('absetzflug').getObjectByName('MainRotor'))
vehicles.insertion(null)
assert.equal(ctx.scene.getObjectByName('absetzflug'), undefined)
assert.ok(vehicles.reinforce(first))
assert.ok(!vehicles.reinforce(first))
assert.equal(vehicles.threats(first), 3)
assert.equal(vehicles.airborne(), 2)
visible = false
run(5)
await setImmediate()
assert.ok(ctx.scene.getObjectByName('M230').children.some((mesh) => mesh.isInstancedMesh))
assert.equal(effects.length, 0)
visible = true
run(10)
assert.ok(effects.length)
assert.ok(deployments.size > 0 && deployments.size < 12, deployments.size)
await boot(vehicles.save())
assert.equal(vehicles.reinforce(first), false)
run(20)
assert.equal(deployments.size, 12)
assert.equal(vehicles.airborne(), 0)
run(24)
assert.equal(vehicles.threats(first), 0)
assert.ok(vehicles.reinforce(posts[0]))
assert.equal(vehicles.list.find((v) => v.postId === posts[0].id && v.kind === 'Mi8').rope, false)
run(29)
assert.equal(deployments.size, 24)
for (const kind of ['Humvee', 'BTR80', 'Steinbock', 'UH60', 'Mi8']) {
  const air = !!fuhrpark[kind].air
  const q = air ? vehicles.invite(first.x, first.z, kind) : vehicles.supply(kind, first.x, first.z)
  assert.ok(q)
  if (air) run(19)
  await setImmediate()
  const v = vehicles.list.find((v) => v.kind === kind && dist(v, q) < 0.1)
  assert.ok(v && v.mode === 'park')
  const entry = forward(v, v.yaw, 0, fuhrpark[kind].width * 0.5 + 1)
  Object.assign(player, entry, { y: q.y })
  assert.ok(vehicles.interact(), kind)
  assert.equal(vehicles.current, v)
  assert.equal(ctx.phase, 'vehicle')
  const root = ctx.scene.getObjectByName(v.id)
  const motion = root.getObjectByName(air ? 'MainRotor' : 'Wheel0L')
  assert.ok(motion)
  const rotation = motion.quaternion.clone()
  const from = new T.Vector3(v.x, v.y + 7, v.z),
    dir = new T.Vector3(0, -1, 0)
  assert.notEqual(vehicles.raycast(from, dir)?.target, v)
  const key = air ? 'Space' : 'KeyW'
  ctx.held.add(key)
  run(2.9)
  ctx.held.clear()
  assert.ok(motion.quaternion.angleTo(rotation) > 0.0001, kind)
  if (air) assert.ok(v.y > q.y + 10)
  else assert.ok(dist(v, q) > 0, kind)
  assert.ok(vehicles.seat())
  assert.equal(v.role, 'Schütze')
  const n = shots.length
  ctx.fire = true
  run(0.5)
  ctx.fire = false
  assert.ok(shots.length > n)
  assert.ok(vehicles.driveCamera())
  assert.ok(vehicles.leave())
  assert.equal(ctx.phase, air ? 'fall' : 'foot')
  from.set(v.x, v.y + 7, v.z)
  assert.equal(vehicles.raycast(from, dir)?.target, v)
  vehicles.damage(v, v.maxHp * 0.72)
  run(0.15)
  assert.ok(v.hp > 0 && v.hp < v.maxHp * 0.5)
  vehicles.damage(v, 600)
  if (air) assert.equal(v.mode, 'crash')
  run(5)
  assert.equal(v.mode, 'wreck')
  assert.ok(!vehicles.current)
  ctx.phase = 'foot'
}
const capturable = vehicles.list.find((v) => v.mode === 'patrol' && v.kind === 'Steinbock')
capturable.stunnedUntil = ctx.time + 4
Object.assign(player, forward(capturable, capturable.yaw, 0, 2.4), { y: capturable.y })
run(0.1)
assert.equal(capturable.speed, 0)
assert.ok(vehicles.interact())
assert.equal(vehicles.current, capturable)
vehicles.damage(capturable, 999)
assert.equal(vehicles.current, null)
assert.equal(ctx.phase, 'foot')
console.log(
  'OK · 5 GLBs ·',
  posts.length,
  'Posten · 2 Wellen ·',
  deployments.size,
  'Soldaten ·',
  shots.length,
  'Schüsse',
)

// Ein gesicherter Standort löst nur auf ausdrücklichen Auftrag neue Wellen aus.
await boot()
first.captured = true
assert.equal(vehicles.reinforce(first), false)
assert.equal(vehicles.reinforce(first, true), true)
assert.ok(vehicles.threats(first) >= 2)
assert.equal(vehicles.reinforce(first, true), false)
assert.equal(vehicles.save().raids, 1)

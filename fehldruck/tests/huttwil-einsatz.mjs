// node fehldruck/tests/huttwil-einsatz.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { createMissions, dist, saveKey, readWorld } from '../huttwil/einsatz/auftraege.js'
const { createAir, systems } = await import('../huttwil/einsatz/luft.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const T = globalThis.THREE
const posts = Array.from({ length: 20 }, (_, i) => ({
  id: String(i),
  name: 'Posten ' + i,
  x: i * 100,
  z: 0,
  y: 0,
  captured: false,
}))
const player = { x: 200, y: 0, z: 0, hp: 100 }
const log = []
const camera = new T.PerspectiveCamera()
const ctx = {
  player,
  camera,
  scene: new T.Scene(),
  saved: {},
  phase: 'foot',
  time: 0,
  fire: false,
  aim: false,
  move: { x: 0, y: 0 },
  haken: {
    reset() {
      delete player.dachY
    },
  },
  floor: { inside: () => true, stand: () => 0 },
  infantry: { posts, postAt: () => posts.find((p) => dist(p, player) < 20), insideVisible: () => undefined },
  vehicles: { insertion() {}, current: null },
  height: () => 0,
  netz: { stand() {}, flaeche() {}, sichtbar: () => true },
  toast() {},
  dirty() {},
  fov() {},
  clearGround() {},
  ui: {
    captured(p, first) {
      log.push([p.id, first])
    },
  },
}
const at = (q) => Object.assign(player, { x: q.x, z: q.z })
let m = (ctx.missions = createMissions(ctx))
assert.equal(m.start('drive'), false)
assert.equal(m.choices().length, 0)
m.waypoint(posts[2])
assert.equal(m.entry(), posts[2])
const air = createAir(ctx)
air.begin()
assert.equal(ctx.phase, 'ac130')
air.end()
assert.equal(ctx.phase, 'ride')
air.jump()
assert.equal(ctx.phase, 'fall')
for (let n = 0; n < 320; n++) air.update(0.05)
assert.equal(ctx.phase, 'foot')
assert.equal(m.choices().length, 0)
at(posts[2])
posts[2].captured = true
m.capture(posts[2])
assert.deepEqual(log.pop(), ['2', true])
assert.equal(m.choices().length, 5)
assert.equal(m.objective(), null)
assert.equal(m.start('capture'), true)
ctx.saved.missions = JSON.parse(JSON.stringify(m.save()))
m = ctx.missions = createMissions(ctx)
const target = m.objective()
assert.equal(m.current.target, target.id)
assert.equal(m.start('scout'), false)
at(target)
target.captured = true
m.capture(target)
assert.deepEqual(log.pop(), [target.id, false])
assert.equal(m.completed, 1)
assert.equal(m.current, null)
m.start('return')
const origin = m.base()
at(m.objective())
m.update(0.1)
assert.equal(m.objective(), origin)
at(origin)
m.update(0.1)
assert.equal(m.completed, 2)
m.start('drive')
at(m.objective())
m.update(1)
assert.equal(m.completed, 2)
ctx.phase = 'vehicle'
ctx.vehicles.current = { role: 'Schütze' }
m.update(0.05)
assert.equal(m.completed, 2)
ctx.vehicles.current.role = 'Fahrer'
m.update(0.05)
assert.equal(m.completed, 3)
ctx.phase = 'foot'
ctx.vehicles.current = null
at(origin)
m.start('scout')
at(m.objective())
player.dachY = 9
m.update(4)
assert.equal(m.completed, 3)
m.update(1.1)
assert.equal(m.completed, 4)
delete player.dachY
at(origin)
for (const q of posts) q.captured = true
assert.deepEqual(
  m.choices().map((c) => c.kind),
  ['scout', 'return', 'drive', 'defend'],
)
let wave = 0
ctx.vehicles.reinforce = (q, raid) => {
  assert.ok(q.captured && raid)
  wave = 3
  return true
}
ctx.infantry.remaining = () => wave
for (let i = 0; i < 2; i++) {
  assert.ok(m.start('defend'))
  m.update(0.1)
  assert.equal(m.current.kind, 'defend')
  wave = 0
  m.update(0.1)
  assert.equal(m.current, null)
}
assert.equal(m.completed, 6)
assert.equal(Object.keys(systems).length, 7)
// Alle Stationen nutzen die echte Flugzeit und denselben Kollisionsraum.
// Ein kurzer Druck am 25-mm-Rohr löst einen Zweierschuss aus.
const dummy = { x: player.x, y: 0, z: player.z, hp: 100000 }
const hits = []
const sphere = new T.Sphere(new T.Vector3(dummy.x, 1.28, dummy.z), 1.32)
const ray = new T.Ray(),
  point = new T.Vector3()
ctx.infantry.units = [dummy]
ctx.infantry.raycast = (from, dir, range) => {
  if (!ray.set(from, dir).intersectSphere(sphere, point)) return
  const distance = from.distanceTo(point)
  if (distance < range) return { target: dummy, distance }
}
ctx.infantry.damage = (u, n) => hits.push(n)
ctx.vehicles.list = []
ctx.vehicles.raycast = () => null
const combat = createCombat(ctx)
Object.assign(ctx, combat)
ctx.flight = air
function tick(fire) {
  ctx.time += 1 / 60
  ctx.fire = fire
  air.update(1 / 60)
  ctx.effects(1 / 60)
}
for (let i = 0; i < 2; i++)
  for (const [key, s] of Object.entries(systems)) {
    assert.ok(air.select(key))
    assert.equal(ctx.phase, 'support')
    const mode = s.modi.findIndex((w) => w.kraft)
    air.next(mode)
    hits.length = 0
    tick(true)
    assert.deepEqual(hits, [], key)
    const count = key === 'ac' ? 2 : 1
    for (let n = 0; n < 330 && hits.length < count; n++) tick(false)
    assert.deepEqual(hits, Array(count).fill(s.modi[mode].kraft), key)
    air.end()
    assert.equal(ctx.phase, 'foot')
  }
const fake = { version: 1, infantry: {}, missions: m.save(), arsenal: {}, vehicles: {} }
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k) => {
      assert.equal(k, saveKey)
      return JSON.stringify(fake)
    },
  },
  configurable: true,
})
assert.equal(readWorld().version, 1)
fake.version = 0
assert.deepEqual(readWorld(), {})
delete globalThis.localStorage
// Kein Durchschuss durch die Hauswand und keine doppelte Explosionswirkung am Primärziel.
let damage = 0
ctx.infantry.units = [{ hp: 100, x: 0, y: 0, z: -7 }]
ctx.infantry.raycast = () => ({ target: ctx.infantry.units[0], distance: 7 })
ctx.infantry.damage = (u, n) => (damage += n)
const from = new T.Vector3(0, 1, 0),
  dir = new T.Vector3(0, 0, -1)
ctx.netz.sichtbar = (a, b) => b.z > -3
assert.ok(Math.abs(combat.shoot(from, dir, { damage: 60, radius: 12 }).z + 3) < 0.05)
assert.equal(damage, 0)
ctx.netz.sichtbar = () => true
combat.shoot(from, dir, { damage: 60, radius: 12 })
assert.equal(damage, 60)
console.log('Huttwil · Einstieg, 1/20, fünf Folgeaufträge, Speicherstand, sieben Luftsysteme, Deckung.')

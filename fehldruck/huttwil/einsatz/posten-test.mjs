// node fehldruck/huttwil/einsatz/posten-test.mjs
import assert from 'node:assert/strict'
import { model, floor } from '../../tests/swiss-walk.mjs'
import { innenraeume } from '../innenraeume.js'
import { portal } from '../innenlicht.js'
import { druckbogen } from '../../druckbogen.js'
import { dachnetz } from '../dachnetz.js'
const { createInfantry } = await import('./posten.js')
const { createCombat } = await import('./gefecht.js')
const { oben, dist } = await import('./soldatenwelt.js')
const pen = new Proxy(
  { measureText: (t) => ({ width: t.length * 24 }) },
  { get: (o, k) => o[k] ?? (() => pen) },
)
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
const scene = new THREE.Group(),
  kit = druckbogen(scene, () => '', [], portal(THREE))
const innen = innenraeume({ ...model, kit }, scene),
  netz = dachnetz(model)
const player = { x: 0, y: 0, z: 0, hp: 100 },
  captures = []
let threats = 0,
  fire = 0
const ctx = {
  player,
  scene,
  floor,
  innen,
  model,
  netz,
  height: model.height,
  time: 0,
  phase: 'foot',
  vehicles: { threats: () => threats, list: [], raycast: () => null },
  onCapture: (p) => captures.push(p.id),
  dirty() {},
  die() {},
  muted: true,
}
const combat = createCombat(ctx)
Object.assign(ctx, combat, {
  hitPlayer: () => {},
  fx() {
    fire++
  },
})
const army = (ctx.infantry = createInfantry(ctx))
const { posts, units } = army
const point = (p) => ({ x: p.x, y: p.y, z: p.z })
function stand(p) {
  Object.assign(player, point(p))
  innen.update({ ...player, ebene: p.y })
}
function ticks(dt) {
  const n = Math.ceil(dt * 30)
  for (let i = 0; i < n; i++) {
    ctx.time += dt / n
    army.update(dt / n)
  }
}
const inside = units.filter((u) => u.layer === 'room')
const snipers = units.filter((u) => u.layer === 'roof')
const street = units.filter((u) => u.layer === 'street')
console.log(units.length, 'Soldaten, davon', inside.length, 'im Gebäude und', snipers.length, 'auf Dächern.')
assert.equal(posts.length, 20)
assert.equal(inside.length, 46)
assert.ok(snipers.length >= 15)
assert.ok(units.length >= 175)
assert.equal(new Set(units.map((u) => u.id)).size, units.length)
assert.equal(new Set(units.map((u) => u.kind)).size, 6)
// Kann der Spieler den Gegner von einem erreichbaren Standpunkt treffen?
function exposed(u, roof) {
  for (let i = 0; i < 360; i++) {
    const a = i * 2.4,
      r = roof ? 6 + Math.sqrt(i * 4) : 0.98 + Math.sqrt(i * 0.04)
    const x = u.x + Math.sin(a) * r,
      z = u.z + Math.cos(a) * r
    if (roof ? !floor.frei(x, z) : !floor.valid(x, z, false, u.y)) continue
    const p = { x, z, y: floor.stand({ x, z, ebene: roof ? undefined : u.y }) }
    if (!roof && Math.abs(p.y - u.y) > 0.15) continue
    stand(p)
    if (ctx.visible(oben(p, 1.68), oben(u, 1.2))) return true
  }
  return false
}
const extent = street
  .reduce(
    (p, u) => [Math.min(p[0], u.x), Math.min(p[1], u.z), Math.max(p[2], u.x), Math.max(p[3], u.z)],
    [0, 0, 0, 0],
  )
  .map(Math.floor)
assert.ok(
  extent[0] < -2400 && extent[1] < -1800 && extent[2] > 2000 && extent[3] > 1800,
  'Patrouillen in den Randsektoren',
)
assert.ok(
  snipers.some((u) => u.postId === 'brocki'),
  'Erster Posten mit Dachschützen',
)
for (const u of units) {
  assert.ok(Number.isFinite(u.y), u.id)
  if (u.layer === 'room') {
    assert.ok(floor.valid(u.x, u.z, false, u.y), u.id)
    assert.equal(army.postAt(point(u))?.id, u.postId, u.id)
    assert.ok(exposed(u, false), 'Innenraum nicht einsehbar ' + u.id)
    const a = oben(u)
    assert.equal(army.insideVisible(a, a), true, u.id)
    const r = innen.raeume.find((r) => r.key === u.postId)
    assert.equal(army.insideVisible(a, oben({ x: r.X, y: r.Y, z: r.Z }, 35)), false, u.id)
  } else if (u.layer === 'roof') {
    assert.ok(exposed(u, true), 'Dach nicht einsehbar ' + u.id)
    assert.equal(netz.stand(u.x, u.z)?.y, u.y, u.id)
  } else {
    assert.ok(floor.frei(u.x, u.z), u.id)
    assert.equal(model.height(u.x, u.z), u.y)
  }
}
for (const p of posts) {
  assert.ok(army.enemies(p).some((u) => u.layer === 'room'))
  assert.ok(army.enemies(p).some((u) => u.layer === 'street'))
  assert.equal(army.postAt(p)?.id, p.id)
}
const post = posts.find((p) => p.id === 'brocki')
const room = innen.raeume.find((r) => r.key === post.id)
function door(d) {
  const [x, y, z] = room.p(0, 0, d)
  return { x, y, z }
}
stand(door(-1))
assert.equal(army.insideVisible(oben(player), oben(door(1))), true)
stand(door(-5))
assert.equal(army.insideVisible(oben(player), oben(door(1))), false)
assert.equal(army.insideVisible(oben(door(1)), oben(door(-1))), false)
assert.equal(army.insideVisible(oben(door(-3)), oben(door(-6))), undefined)
const guard = inside.find((u) => u.postId === post.id && !u.level)
stand(guard)
const dir = new THREE.Vector3(1, 0, 0)
const scope = oben(guard, 1.57)
scope.x -= 0.85
const hit = army.raycast(scope, dir, 1.2)
assert.equal(hit?.target.id, guard.id)
assert.equal(army.raycast(scope, dir, 0.15), null)
const old = guard.hp
ctx.shoot(scope, dir, { range: 1.2, damage: 12, silent: true })
assert.ok(guard.hp < old - 12, 'Kopftreffer')
ticks(0.1)
assert.ok(guard.rig?.node.visible)
stand(post)
const t = army.deploy(post.x, post.y, post.z, post.id, 'sturm', 'test/0')
assert.equal(army.deploy(post.x, post.y, post.z, post.id, 'sturm', 'test/0'), t)
assert.equal(army.enemies(post).includes(t), true)
const before = point(t)
for (const u of units) u.stunnedUntil = ctx.time + 2
ticks(1.4)
assert.equal(fire, 0, 'Keine Salven während Betäubung')
assert.equal(dist(before, t), 0)
const visible = ctx.visible
ctx.visible = () => false
ticks(3)
assert.equal(fire, 0, 'Kein Feuer durch Wände')
ctx.visible = () => true
ctx.vehicles.raycast = () => ({ distance: 2 })
ticks(1.6)
assert.equal(fire, 0, 'Kein Feuer durch Fahrzeuge')
ctx.vehicles.raycast = () => null
ticks(4.6)
assert.ok(fire > 0, 'Gegner geben Feuer ab')
assert.ok(army.alarm > 0)
assert.ok(
  street.some((u) => dist(u, u.home) > 0.5),
  'Patrouillen verlassen ihre Ausgangsstellung',
)
ctx.visible = visible
for (const u of street) assert.ok(floor.frei(u.x, u.z), u.id)
for (const u of inside) assert.ok(floor.valid(u.x, u.z, false, u.y), u.id)
const save = () => JSON.parse(JSON.stringify(army.save()))
const fresh = () => createInfantry({ ...ctx, saved: { infantry: save() } })
const again = fresh()
assert.equal(again.units.length, units.length)
assert.equal(again.units.find((u) => u.id === guard.id)?.hp, guard.hp)
again.deploy(post.x, post.y, post.z, post.id, 'sturm', 'test/0')
assert.equal(again.units.length, units.length)
for (const u of army.enemies(post)) if (u !== guard) army.damage(u, 999)
assert.equal(army.remaining(post), 1)
ticks(0.1)
assert.ok(guard.spotted > ctx.time, 'Letzter Kontakt im Gebäude auf der Karte')
assert.equal(post.captured, false)
army.damage(guard, 999)
threats = 1
ticks(0.1)
assert.equal(post.captured, false)
assert.equal(army.remaining(post), 1)
threats = 0
ctx.phase = 'ac130'
ticks(0.1)
assert.equal(post.captured, false)
ctx.phase = 'vehicle'
player.y += 45
ticks(0.1)
assert.equal(post.captured, false)
ctx.phase = 'foot'
stand(posts[0])
ticks(0.1)
assert.equal(post.captured, false)
stand(post)
ticks(0.2)
assert.equal(post.captured, true)
assert.deepEqual(captures, [post.id])
const captured = fresh()
assert.equal(captured.posts.find((p) => p.id === post.id).captured, true)
assert.equal(captured.remaining(post), 0)
assert.equal(captured.deploy(post.x, post.y, post.z, post.id, 'sturm', 'test/0'), undefined)
assert.equal(
  captured.units.some((u) => u.id === guard.id),
  false,
)
for (const other of posts) {
  if (other.captured) continue
  stand(other)
  assert.equal(other.captured, false)
  for (const u of army.enemies(other)) army.damage(u, 999)
  ticks(0.1)
  assert.equal(other.captured, true, other.id)
}
assert.equal(new Set(captures).size, 20)
assert.equal(
  fresh().posts.every((p) => p.captured),
  true,
)

console.log('20 Posten, Sicht, Feuer, Absetzen, Betäubung, Übernahme und Speicherstand geprüft.')

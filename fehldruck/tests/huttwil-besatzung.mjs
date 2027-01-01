// node fehldruck/tests/huttwil-besatzung.mjs
import assert from 'node:assert/strict'
import { floor, model } from './swiss-walk.mjs'
import { innenboden, raumplaene } from '../huttwil/raumplan.js'
const { world, dist } = await import('../huttwil/einsatz/soldatenwelt.js')
const { soldier } = await import('../huttwil/einsatz/crew.js')
const { createSoldierHits } = await import('../huttwil/einsatz/soldatentreffer.js')
const { besatzung } = await import('../huttwil/einsatz/besatzung.js')

const ctx = {
  time: 1,
  phase: 'foot',
  player: { x: 0, y: 0, z: 0, hp: 100 },
  mobile: true,
  scene: new THREE.Scene(),
  floor,
  height: model.height,
  innen: { raeume: raumplaene(model.height) },
  vehicles: { contains: () => false, raycast: () => null },
  missions: {},
  visible: () => true,
  fx: () => assert.fail('Schuss ausserhalb eines Gegenangriffs'),
}
floor.connect(innenboden(ctx.innen.raeume))
const { posts } = world(ctx)
ctx.infantry = { posts, units: [] }
const feind = soldier(new THREE.Group())
const helm = feind.head.geometry.attributes.color.array.slice()
const dienst = besatzung(ctx)
const { wachen } = dienst
function zeit(sekunden, angriff = null) {
  for (let i = 0; i < Math.round(sekunden * 20); i++) {
    ctx.time += 0.05
    dienst.update(0.05, angriff)
  }
}
zeit(1)
assert.equal(wachen.length, 0)
const modelle = new Set()
for (const post of posts) {
  assert.equal(dienst.staerke(post), 0)
  post.captured = true
  assert.equal(dienst.staerke(post), 2)
  Object.assign(ctx.player, { x: post.x, y: post.y, z: post.z })
  zeit(0.5)
  assert.equal(wachen.length, 2, post.id)
  const [a, b] = wachen
  assert.equal(a.rig.head.geometry, b.rig.head.geometry)
  assert.notEqual(a.rig.head.geometry, feind.head.geometry)
  assert.notDeepEqual(a.rig.head.geometry.attributes.color.array, helm)
  for (const w of wachen) {
    assert.equal(w.post, post)
    assert.ok(w.rig.node.visible)
    modelle.add(w.rig)
  }
  for (let i = 0; i < 25; i++) {
    zeit(0.5)
    assert.ok(dist(a, b) > 1, post.id)
    for (const w of wachen) {
      assert.ok(floor.frei(w.x, w.z), post.id)
      assert.ok(dist(post, w) <= 13 && dist(post, w) >= 1, post.id)
      assert.equal(w.y, ctx.height(w.x, w.z))
    }
  }
  ctx.scene.updateMatrixWorld()
  for (const w of wachen) {
    assert.ok(w.schritt > 4, post.id + ' · Strecke ' + w.seite)
    assert.ok(Number.isFinite(w.rig.muzzle().length()))
  }
  post.captured = false
  zeit(0.05)
  assert.equal(wachen.length, 0)
}
assert.equal(modelle.size, 2, 'Mobile benötigt über alle Posten nur zwei Modelle')
assert.deepEqual(feind.head.geometry.attributes.color.array, helm, 'Originalhelm unverändert')

// Gegenangriff in einem offenen Testfeld mit der regulären Trefferverarbeitung.
const post = { id: 'A', x: 0, y: 0, z: 0, captured: true }
const nebenan = { ...post, id: 'B', x: 24 }
ctx.infantry.posts = [post, nebenan]
ctx.floor = { frei: () => true }
ctx.height = () => 0
Object.assign(ctx.player, { x: 20, y: 0, z: 0 })
zeit(1)
assert.ok(wachen.every((w) => w.post === nebenan))
const hits = createSoldierHits(ctx)
const gegner = [0, 1, 2, 3].map((i) => {
  const u = {
    kind: 'soldat',
    x: 0,
    y: 0,
    z: 25 + i * 2,
    order: i + 1,
    hp: i ? 95 : 2,
    speed: 0,
    stride: 0,
    crouch: 0,
    pitch: 0,
    yaw: 0,
    lift: 0,
    shot: -8,
    hurt: -8,
    stunnedUntil: 0,
    next: 0,
  }
  hits.restore(u)
  return u
})
ctx.infantry.units = gegner
ctx.infantry.damage = hits.damage
const angriff = { post, gegner, einsatz: {} }
let spur = 0,
  ton = 0
ctx.fx = (von, nach, art) => {
  assert.equal(art, 'rifle')
  assert.ok(Number.isFinite(dist(von, nach)))
  spur++
}
ctx.airSound = {
  enemy() {
    ton++
    return true
  },
}
ctx.strip = { start: () => assert.fail('Keine Kill-Einblendung für die Wache') }
ctx.arsenal = { creditKill: () => assert.fail('Kein eigener Abschuss für die Wache') }
ctx.visible = () => false
zeit(5, angriff)
assert.equal(wachen.length, 2)
assert.ok(wachen.every((w) => w.post === post))
assert.equal(spur, 0)
ctx.visible = () => true
ctx.vehicles.raycast = () => ({ distance: 2 })
zeit(5, angriff)
assert.equal(spur, 0)
ctx.vehicles.raycast = () => null
// Die Schusslinie führt durch das vom Spieler geführte Fahrzeug,
// das im regulären Raycaster ausgenommen ist.
Object.assign(ctx.player, { x: 0, z: 23 })
ctx.vehicles.current = {}
zeit(4, angriff)
assert.equal(spur, 0)
Object.assign(ctx.player, { x: 20, z: 0 })
ctx.vehicles.current = null
zeit(1.5, angriff)
assert.equal(gegner[0].hp, 0)
assert.ok(spur > 0)
assert.equal(angriff.einsatz.wache, 16 - spur)
dienst.stop()
angriff.einsatz = JSON.parse(JSON.stringify(angriff.einsatz))
zeit(65, angriff)
assert.ok(gegner.some((u) => u.hp > 0 && u.hp < 95))
assert.ok(gegner.filter((u) => u.hp > 0).length >= 2)
assert.equal(spur, 16)
assert.equal(angriff.einsatz.wache, 0)
assert.equal(ton, spur)
assert.equal(ctx.player.hp, 100)
ctx.player.z = 170
zeit(1, angriff)
assert.equal(wachen.length, 0)
assert.equal(dienst.staerke(post), 2)
ctx.player.z = 0
zeit(6, angriff)
assert.equal(spur, 16, 'Die Entfernung lädt kein Magazin nach')
zeit(5)
assert.equal(spur, 16)
ctx.mobile = false
zeit(1)
assert.equal(wachen.length, 4)
ctx.missions.current = { kind: 'convoy' }
zeit(1, angriff)
assert.equal(wachen.length, 0)
assert.equal(spur, 16)
ctx.missions.current = null
zeit(1, angriff)
assert.equal(spur, 16)
assert.equal(wachen.length, 4)
ctx.phase = 'chute'
zeit(0.1)
assert.equal(wachen.length, 0)
dienst.stop()
dienst.stop()
assert.equal(wachen.length, 0)
ctx.scene.traverseVisible((o) => assert.ok(!o.isMesh))
console.log(
  'Huttwil · Postenwache an ' + posts.length + ' Eingängen, mobile Modellgrenze und Verteidigung geprüft',
)

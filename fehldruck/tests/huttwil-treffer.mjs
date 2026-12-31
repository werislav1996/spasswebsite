// node fehldruck/tests/huttwil-treffer.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { spielerschaden } from '../trefferwert.js'
const { soldiersView } = await import('../huttwil/einsatz/soldatenbild.js')
const { createSoldierHits } = await import('../huttwil/einsatz/soldatentreffer.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const T = globalThis.THREE
const p = new T.Vector3(0, 1.6, -5)
const events = []
const ctx = {
  player: p,
  time: 1,
  trace: () => 1000,
  strip: {
    start(u, e) {
      events.push(e)
    },
  },
  scene: new T.Scene(),
  innen: { raeume: [] },
  options: { gore: 'full', blutmenge: 1 },
}
const view = soldiersView(ctx)
const hits = createSoldierHits(ctx)
const forward = new T.Vector3(0, 0, 1)
const head = new T.Vector3(0, 1.57, -0.13)
const chest = new T.Vector3(0, 1.2, -0.17)
let serial = 0
function unit(kind, save) {
  const u = {
    kind,
    x: 0,
    y: 0,
    z: 0,
    order: ++serial,
    speed: 0,
    stride: 0,
    crouch: 0,
    hp: 100,
    pitch: 0,
    yaw: 0,
    lift: 0,
    shot: -8,
    hurt: -8,
    stunnedUntil: 0,
    next: 0,
  }
  hits.restore(u, save)
  return u
}
function frame(u) {
  view.draw([u], ctx.time)
  ctx.scene.updateMatrixWorld()
  assert(u.rig.stellen, 'Die Nahfigur soll aus FEHLDRUCK kommen')
  assert(Number.isFinite(u.rig.muzzle().length()))
  u.rig.node.traverseVisible((o) =>
    assert(o.matrixWorld.elements.every(Number.isFinite), u.kind + ' / ' + o.name),
  )
}
const normal = unit('soldat')
const contact = hits.raycast([normal], p, forward, 10)
assert.equal(contact.zone, 'head')
assert(contact.distance > 4 && contact.distance < 5.2)
assert(!hits.raycast([normal], p, forward, 2))
hits.damage(normal, 35, head, { zone: 'head', dir: forward, id: 'rifle' })
assert.equal(normal.hp, 9)
assert.equal(events.length, 0)
const protectedUnit = unit('mg')
hits.damage(protectedUnit, 50, chest, { zone: 'chest', dir: forward, id: 'rifle' })
assert.equal(protectedUnit.hp, 84.5)
assert.equal(protectedUnit.vest, 11.5)
const saved = unit('mg', { injury: JSON.parse(JSON.stringify(hits.save(protectedUnit))) })
assert.equal(saved.vest, 11.5)
hits.damage(saved, 50, chest, { zone: 'chest', dir: forward, id: 'rifle' })
assert.equal(saved.hp, 61.5)
const piercing = unit('mg')
hits.damage(piercing, 50, chest, { zone: 'chest', dir: forward, id: 'rifle', load: 'hard' })
assert.equal(piercing.hp, 62.5)
const player = { armor: 10, hp: 100 }
spielerschaden(player, 8)
assert.deepEqual(player, { armor: 2, hp: 100 })
spielerschaden(player, 18)
assert.deepEqual(player, { armor: 0, hp: 84 })
for (const kind of ['soldat', 'mg', 'sniper', 'sani', 'funker', 'sturm']) {
  for (const zone of ['head', 'chest', 'armR', 'legL']) {
    const u = unit(kind)
    u.loading = 1.02
    frame(u)
    u.loading = 0
    const n = events.length
    hits.damage(u, 1000, zone === 'head' ? head : chest, { id: 'm82', zone, dir: forward })
    assert(!u.hp)
    u.dead = u.hurt = ctx.time
    assert.equal(events.length, n + 1)
    for (const dt of [0, 0.09, 0.18, 0.32]) {
      ctx.time += dt
      frame(u)
    }
    view.release(u)
  }
}
const target = unit('soldat')
const other = unit('soldat')
other.x = 2
const values = []
Object.assign(ctx, {
  netz: { sichtbar: () => true },
  height: () => -1,
  vehicles: { list: [] },
  infantry: {
    insideVisible: () => undefined,
    units: [target, other],
    damage(u, n) {
      values.push(n)
    },
  },
})
const combat = createCombat(ctx)
combat.impact(
  chest,
  forward,
  { id: 'gl', damage: 40, splashDamage: 120, radius: 5, silent: true },
  { system: ctx.infantry, target },
)
assert.equal(values[0], 40)
assert(values[1] > 65 && values[1] < 74)
console.log(
  'Huttwil · Schutz, Kapseln, Direkt- und Flächentreffer, 24 Nahfiguren und Fallanimationen geprüft.',
)

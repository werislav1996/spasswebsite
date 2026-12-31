// node fehldruck/tests/huttwil-trupp.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { createSquad } = await import('../huttwil/einsatz/trupp.js')
const { feldposten } = await import('../dienst.js')
const { Vector3: V } = globalThis.THREE
function scene(names) {
  let radio = 0,
    effects = 0
  const roles = {},
    units = names.map((kind, i) => {
      roles[kind] = { speed: 3.6, range: 88 }
      return {
        kind,
        x: i,
        y: 0,
        z: 0,
        yaw: 0,
        hp: 100,
        maxHp: 100,
        postId: 'A',
        layer: 'street',
        level: 0,
        next: 0,
        alert: 0,
        see: false,
        burst: 0,
        heal: 0,
        lastHeal: -10,
        stunnedUntil: 0,
        crouch: 0,
        hurt: -10,
      }
    })
  const ctx = {
    time: 1,
    phase: 'foot',
    player: { x: 0, y: 0, z: -25, eyeHeight: 1.68, hp: 100 },
    fx() {
      effects++
    },
    toast() {},
    dirty() {},
    visible: () => true,
    vehicles: {
      reinforce: (post) => {
        assert.equal(post.id, 'A')
        radio++
        return true
      },
    },
  }
  const squad = createSquad(ctx, units, roles, { byId: new Map([['A', { id: 'A', name: 'A' }]]) })
  function advance(dt) {
    ctx.time += dt
    squad.update(dt)
    for (const u of units)
      if (u.hp) {
        squad.before(u, dt, ctx.player, 25)
        squad.steer(u)
      }
  }
  return {
    ctx,
    units,
    squad,
    advance,
    get radio() {
      return radio
    },
    get effects() {
      return effects
    },
  }
}
const group = scene(['funker', 'soldat', 'mg'])
const [radio, soldier, mg] = group.units
const { squad } = group
assert.equal(squad.profile(mg), feldposten.heavy)
assert.doesNotThrow(() => squad.restore(soldier, undefined))
radio.see = true
group.advance(0.05)
assert.equal(group.radio, 1)
assert(soldier.alert > group.ctx.time)
group.advance(5)
assert.equal(group.radio, 1)
mg.see = true
group.advance(0.1)
for (let i = 0; i < squad.profile(soldier).ammo; i++) squad.fired(soldier)
assert(!squad.canShoot(soldier))
assert(squad.loading(soldier) > 2)
const record = JSON.parse(JSON.stringify(squad.save(soldier)))
const restored = scene(['soldat'])
restored.squad.restore(restored.units[0], record)
assert(!restored.squad.canShoot(restored.units[0]))
restored.advance(0.5)
assert(restored.squad.loading(restored.units[0]) > 1.7)
restored.advance(2)
assert(restored.squad.canShoot(restored.units[0]))
mg.target = { x: 5, y: 0, z: 0 }
group.advance(0.25)
assert.equal(mg.target, null)
mg.see = false
group.advance(0.35)
assert.equal(group.effects, 1)
group.advance(0.35)
assert.equal(group.effects, 1)
const cover = scene(['mg'])
const watcher = cover.units[0]
watcher.see = true
cover.advance(0.1)
watcher.see = false
cover.ctx.visible = () => false
cover.advance(0.35)
assert.equal(cover.effects, 0)
cover.ctx.visible = () => true
cover.ctx.vehicles.raycast = () => ({ target: {} })
cover.advance(0.35)
assert.equal(cover.effects, 0)
cover.ctx.vehicles.raycast = () => null
cover.advance(0.35)
assert.equal(cover.effects, 1)
const medical = scene(['sani', 'soldat'])
const [sani, wounded] = medical.units
wounded.hp = 44
medical.advance(0.1)
assert(medical.squad.busy(sani) && medical.squad.busy(wounded))
medical.advance(0.7)
assert.equal(wounded.hp, 44)
medical.squad.onDamage(sani)
assert(!medical.squad.busy(wounded))
medical.advance(2.1)
medical.advance(1.2)
assert.equal(wounded.hp, 68)
assert.equal(sani.heal, 1)
medical.advance(10)
wounded.hp = 0
medical.squad.onDamage(wounded)
medical.advance(2)
assert.equal(wounded.hp, 0)
const near = scene(['soldat', 'sturm'])
const [guard, partner] = near.units
const buzz = () => near.squad.suppress(new V(0.15, 1.57, 10), new V(0.15, 1.57, -10), { id: 'akm' })
near.ctx.visible = () => false
buzz()
near.advance(0.075)
assert(near.squad.canShoot(guard))
near.ctx.visible = () => true
buzz()
near.advance(0.017)
assert(near.squad.canShoot(guard))
near.advance(0.055)
assert(!near.squad.canShoot(guard))
assert(guard.crouch > 0.5)
near.advance(2)
assert(near.squad.canShoot(guard))
guard.target = partner.target = { x: 5, y: 0, z: 0 }
near.advance(0.22)
assert(near.squad.pace(guard) < 1 || near.squad.pace(partner) < 1)
guard.impact = { damage: { legL: 100 } }
assert(near.squad.pace(guard) < 0.3)
// Auch die vollständige Huttwil-Schleife muss das Magazin verbrauchen,
// nachladen und das Schritttempo auf die Bewegung der Figur übertragen.
const { createInfantry } = await import('../huttwil/einsatz/posten.js')
function field(injury) {
  const entry = {
    id: 'trupp/test',
    deployed: true,
    kind: 'sturm',
    hp: 100,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    squad: { ammo: 2, alert: 10 },
    injury,
  }
  let fire = 0
  const ctx = {
    player: { x: 0, y: 0, z: -10, hp: 100 },
    phase: 'foot',
    time: 0,
    scene: new THREE.Group(),
    innen: { raeume: [] },
    model: { ways: { land: { streets: [] }, cover: () => '' } },
    floor: { frei: (x, z) => Math.hypot(x, z) < 25 },
    height: () => 0,
    saved: { infantry: { units: [entry] } },
    visible: () => true,
    hitPlayer() {},
    dirty() {},
    fx() {
      fire++
    },
  }
  const army = createInfantry(ctx)
  assert.equal(army.units.length, 1)
  const u = army.units[0]
  Object.assign(u, { think: 10, see: true, choose: 10, target: { x: 0, y: 0, z: -5 } })
  function run(frames) {
    for (let i = 0; i < frames; i++) {
      ctx.time += 1 / 60
      army.update(1 / 60)
    }
    return fire
  }
  return { u, army, run }
}
const healthy = field(),
  limping = field({ damage: { legL: 100 } })
assert.equal(healthy.run(36), 2)
limping.run(36)
assert(Math.abs(limping.u.z) < Math.abs(healthy.u.z) * 0.4)
const saved = healthy.army.save().units[0].squad
assert.equal(saved.ammo, 0)
assert(saved.reload > 1 && healthy.u.loading > 1)
assert.equal(healthy.run(60), 2)
assert.equal(healthy.run(36), 2)
assert.equal(healthy.army.save().units[0].squad.ammo, feldposten.nahschutz.ammo)
console.log('OK · Truppdienst, Funkkontakt, Feuerschutz, Nachladen, Beinahetreffer, Verband und Spielstand')

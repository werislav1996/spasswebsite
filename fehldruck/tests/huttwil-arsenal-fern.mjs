// node fehldruck/tests/huttwil-arsenal-fern.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { createArsenal } = await import('../huttwil/einsatz/arsenal.js')
const { createSoldierHits } = await import('../huttwil/einsatz/soldatentreffer.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const { ausruesten, profil, katalog, praezision } = await import('../huttwil/einsatz/arsenal-lager.js')
const { newGame } = await import('../mission.js')
const { loadedSpec, breath } = await import('../weapons.js')
const T = globalThis.THREE
function schuss(
  id,
  weite,
  load = 'normal',
  { sperre = false, kopf = false, fix = false, gemeinsam = false } = {},
) {
  const hero = { x: 210, z: 511, y: 40, eyeHeight: gemeinsam ? 1.65 : 1.68, yaw: 0, hp: 100 }
  const u = {
    id: 'ziel/3',
    order: 3,
    kind: 'soldat',
    x: hero.x,
    z: hero.z - weite,
    y: -18,
    yaw: Math.PI,
    stride: 0,
    speed: 0,
    crouch: 0,
    pitch: 0,
    lift: 0,
    hurt: -5,
    loading: 0,
    hp: 100,
    next: 0,
    stunnedUntil: 0,
  }
  hero.pitch = Math.atan2(u.y + (kopf ? 1.61 : 1.22) - hero.y - hero.eyeHeight, weite)
  const ctx = {
    player: hero,
    scene: new T.Scene(),
    camera: new T.PerspectiveCamera(),
    time: 0,
    held: new Set(),
    phase: 'foot',
    aim: true,
    dirty() {},
    toast() {},
    height: () => -18,
    netz: { sichtbar: (a, b) => !sperre || b.z > 210 },
    saved: {
      arsenal: { slots: [{ id }, { id: 'compact' }], profile: { [id]: profil(ausruesten(id, { load })) } },
    },
    vehicles: { list: [], raycast: () => null },
  }
  Object.assign(ctx, createCombat(ctx))
  let event
  const hits = createSoldierHits(ctx)
  hits.restore(u)
  ctx.infantry = {
    units: [u],
    insideVisible() {},
    raycast: (...args) => hits.raycast([u], ...args),
    damage(target, amount, point, info) {
      if (!event) event = { target, amount, point, info }
      hits.damage(target, amount, point, info)
    },
  }
  if (gemeinsam) {
    ctx.state = { ...newGame(), op: 'huttwil', huttwil: {}, enemies: [] }
    ctx.haken = {}
  }
  const arsenal = (ctx.arsenal = createArsenal(ctx))
  const zielpitch = hero.pitch
  function tick(n) {
    for (let j = 0; j < n; j++) {
      ctx.time += 1 / 60
      if (gemeinsam) {
        // Der Schütze hält das Ziel im sichtbaren Absehen. Die Originalkamera
        // bewegt sich beim Atmen relativ zur unverschobenen Blickrichtung.
        const drift = breath(arsenal.state)
        hero.yaw = -drift.yaw
        hero.pitch = zielpitch - drift.pitch
      }
      arsenal.update(1 / 60)
    }
  }
  tick(65)
  if (fix) {
    arsenal.alt()
    tick(19)
    assert.match(arsenal.status.hint, /m · B automatisch/)
  }
  ctx.fire = true
  tick(id === 'gotthard' ? 84 : 1)
  ctx.fire = false
  tick(102)
  if (sperre) {
    assert.equal(event, undefined, id + ' Deckung')
    return
  }
  assert.ok(event, id + ' bei ' + weite + ' m · ' + load)
  const { target, amount, point, info: o } = event
  assert.equal(target, u)
  assert.equal(o.id, id)
  assert.equal(o.load, load)
  assert.ok(o.zone && o.contact?.zone === o.zone, id + ' Kontakt')
  assert.ok(
    Number.isFinite(o.source?.x + o.source?.y + o.source?.z) && o.serial > 0,
    id + ' Ursprung und Nummer',
  )
  assert.ok(Math.abs(point.z - u.z) < 0.75, id + ' Ort')
  const spec = loadedSpec(id, null, load)
  if (id !== 'gotthard') assert.equal(amount, spec.bodyDamage ?? spec.damage, id + ' Stärke')
  assert.ok(u.hp < 100, id + ' Körperwirkung')
  if (kopf) {
    assert.equal(o.zone, 'head')
    assert.equal(u.hp, 0)
  }
}
const gewehre = katalog.filter(praezision)
for (const id of gewehre) for (const d of [640, 750, 850]) schuss(id, d)
for (const id of gewehre) schuss(id, 850, 'normal', { gemeinsam: true })
for (const k of ['hard', 'fire', 'explosive', 'match']) schuss('m82', 850, k)
schuss('pistol', 6, 'soft')
schuss('intervention', 850, 'hard', { fix: true })
schuss('intervention', 850, 'normal', { sperre: true })
schuss('fern', 850, 'normal', { kopf: true })
console.log(
  'Adlerauge · ' + gewehre.length + ' Präzisionsgewehre, 640–850 m, Zonen, Deckung und Munitionswerte OK',
)

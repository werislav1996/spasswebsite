// node fehldruck/tests/huttwil-gefecht-original.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import './swiss-three.mjs'
const { soldiersView } = await import('../huttwil/einsatz/soldatenbild.js')
const { createSoldierHits, soldierActor } = await import('../huttwil/einsatz/soldatentreffer.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const { werkstatt } = await import('../huttwil/einsatz/fahrzeuge-bild.js')
const { fuhrpark } = await import('../huttwil/einsatz/fahrzeuge-modelle.js')
const { createContactStrip } = await import('../huttwil/einsatz/kontaktstreifen.js')
const { createFX } = await import('../fx.js')
const { feldposten } = await import('../dienst.js')
const T = globalThis.THREE,
  V = T.Vector3
const audio = [],
  credit = [],
  photos = []
const ctx = {
  time: 1,
  phase: 'foot',
  player: { x: 0, y: 0, z: -5, hp: 100, armor: 10 },
  options: { strip: 'full', gore: 'full', blutmenge: 1 },
  camera: new T.PerspectiveCamera(55, 16 / 9, 0.1, 1200),
  scene: new T.Scene(),
  innen: { raeume: [] },
  height: () => 0,
  netz: { sichtbar: () => true },
  vehicles: { list: [], raycast: () => null },
  floor: { valid: () => true, stand: () => 0 },
  model: {},
  flight: { infrared: false, air: () => false },
  arsenal: { creditKill: (head) => credit.push(head), obscured: (_, u) => u.x > 300, blocked: () => false },
  fehlAudio: {
    play: (id) => audio.push(id),
    shot: (id) => audio.push(id),
    voice: (_, p, text) => audio.push(text),
  },
}
ctx.camera.position.set(0, 1.6, -5)
ctx.camera.lookAt(0, 1.4, 0)
ctx.camera.updateMatrixWorld()
const forward = new V(0, 0, 1),
  view = soldiersView(ctx)
const hits = createSoldierHits(ctx),
  units = []
function unit(kind, x = 0) {
  const order = units.length
  const u = {
    id: 'tor/' + order,
    postId: 'tor',
    kind,
    order,
    x,
    y: 0,
    z: 0,
    hp: 100,
    speed: 0,
    stride: 0,
    crouch: 0,
    pitch: 0,
    yaw: 0,
    lift: 1,
    shot: -8,
    hurt: -8,
    stunnedUntil: 0,
    next: 0,
    alert: 0,
    see: true,
  }
  units.push(u)
  hits.restore(u)
  return u
}
ctx.infantry = {
  units,
  gefecht: hits.state,
  insideVisible: () => undefined,
  foto(u, actor, t) {
    photos.push({ x: actor.x, hp: actor.hp, t })
    return view.foto(u, actor, t)
  },
}
const target = unit('soldat'),
  mid = unit('mg', 60)
unit('sniper', 290)
unit('sani', 310)
ctx.flight.infrared = true
view.draw(units, ctx.time)
const group = ctx.scene.getObjectByName('Huttwil · Besatzungen')
for (const u of [target, mid]) {
  assert.equal(u.rig.node.userData.ir, true)
  assert(u.rig.muzzle().toArray().every(Number.isFinite), u.rig.key)
  u.rig.node.traverseVisible((mesh) =>
    assert(mesh.matrixWorld.elements.every(Number.isFinite), mesh.name || u.rig.key),
  )
  let thermal = 0
  u.rig.node.traverseVisible((mesh) => {
    if (mesh.material?.isShaderMaterial) thermal++
  })
  assert(thermal > 0)
}
for (const mesh of group.children.filter((c) => c.isInstancedMesh)) assert.equal(mesh.count, 1)
assert(group.children.some((c) => c.isInstancedMesh && c.material.isShaderMaterial))
ctx.flight.infrared = false
view.draw(units, ctx.time)
for (const u of [target, mid]) assert.equal(u.rig.node.userData.ir, false)
ctx.vehicleIR = true
view.draw(units, ctx.time)
assert(target.rig.node.userData.ir)
ctx.vehicleIR = false
view.draw(units, ctx.time)
// Eine Posten-ID ist in Huttwil eine Zeichenkette. Für den Körperbau und
// die Schrittphase der Dienstfigur müssen Truppnummer und Slot numerisch sein.
const posen = ['soldat', 'sturm', 'mg', 'sani', 'funker', 'sniper'].map((kind, i) => {
  const u = unit(kind, i)
  u.postId = 'Bahnhof/' + i
  hits.restore(u)
  return u
})
for (const t of [1, 1.16, 1.42, 2]) {
  for (const u of posen) {
    Object.assign(u, { stride: t * 4, speed: 0.9, crouch: 0.5, shot: 1, yaw: t * 3, pitch: 0.08 })
  }
  view.draw(posen, t)
  for (const u of posen) {
    u.rig.node.updateWorldMatrix(true, true)
    assert(u.rig.muzzle().toArray().every(Number.isFinite), u.rig.key)
    u.rig.node.traverseVisible((o) => assert(o.matrixWorld.elements.every(Number.isFinite), u.rig.key))
  }
}
for (const u of posen) {
  view.release(u)
  hits.forget(u)
}
units.splice(-posen.length)
view.draw(units, ctx.time)
// Hotspots für Motor und Waffenlauf auch mit GLB und animierten Ketten.
const fetchOriginal = globalThis.fetch
globalThis.fetch = async (url) => new Response(await readFile(url))
const garage = werkstatt(ctx, () => {})
for (const c of Object.values(fuhrpark).filter((c) => !c.apache)) {
  const v = {
    id: c.file,
    kind: c.file,
    hp: c.hp,
    maxHp: c.hp,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    aim: 0,
    pitch: 0,
    bank: 0,
    elevation: 0,
    power: 1,
    speed: 3,
    turn: 0,
    recoil: 0,
    door: 0,
    wreckAge: 0,
    steer: 0,
  }
  await garage.prepare(v)
  garage.update(v, 0.02)
  const hull = ctx.scene.getObjectByName(v.id).getObjectByName('Hull')
  const mesh = hull.children.find((m) => m.isMesh && !m.material.transparent)
  const original = mesh.material
  ctx.vehicleIR = true
  v.recoil = 0.5
  garage.update(v, 0.02)
  assert(mesh.material.isShaderMaterial, c.file)
  assert(mesh.material.defaultAttributeValues.pigment)
  assert(mesh.material.uniforms.motor.value > 0.5)
  if (c.tank) assert(mesh.material.uniforms.turm85.value.w > 0.9)
  v.hp = 0
  v.wreckAge = 14
  ctx.time += 14
  garage.update(v, 0.02)
  assert(mesh.material.uniforms.motor.value < 0.4)
  assert.equal(mesh.material.uniforms.rest.value, 0)
  ctx.vehicleIR = false
  garage.update(v, 0.02)
  assert.equal(mesh.material, original)
  garage.destroy(v)
}
globalThis.fetch = fetchOriginal
const pen = new Proxy({}, { get: (o, k) => o[k] ?? (() => pen) })
const strip = {
  style: {},
  dataset: {},
  children: [],
  append(c) {
    this.children.push(c)
  },
  replaceChildren() {
    this.children.length = 0
  },
}
globalThis.document = {
  getElementById: (id) => {
    assert.equal(id, 'strip')
    return strip
  },
  createElement: () => ({ getContext: () => pen }),
}
globalThis.innerWidth = 1200
globalThis.innerHeight = 800
globalThis.ImageData = class {
  constructor(w, h) {
    this.data = new Uint8Array(w * h * 4)
  }
}
ctx.renderer = {
  getRenderTarget: () => null,
  setRenderTarget() {},
  render(scene, camera) {
    camera.updateMatrixWorld()
    scene.updateMatrixWorld()
  },
  readRenderTargetPixelsAsync: async () => {},
}
ctx.effektWelt = new T.Group()
ctx.feldFX = createFX(ctx.effektWelt)
Object.assign(ctx, createCombat(ctx))
assert.equal(ctx.effektWelt.parent, ctx.effectsGroup)
ctx.strip = createContactStrip(ctx)
ctx.strip.render()
const start = ctx.time
ctx.time += 0.2
target.x = 0.5
hits.damage(target, 1000, new V(0.5, 1.56, 0), { id: 'm82', zone: 'head', dir: forward })
assert.equal(target.hp, 0)
assert.deepEqual(credit, [true])
for (const dt of [0, 0.11, 0.14, 0.68]) {
  ctx.time += dt
  hits.update(dt)
  ctx.effects(dt)
  if (!dt) assert(ctx.feldFX.statistics().instances > 0)
  view.draw(units, ctx.time)
  ctx.strip.render()
  await ctx.strip.ready
  assert(target.rig.node.visible)
}

assert.equal(strip.className, 'triple')
assert.equal(strip.children.length, 3)
assert.deepEqual(photos[0], { x: 0, hp: 100, t: start })
assert.equal(photos[1].x, 0.5)
assert.equal(photos[1].hp, 0)
assert.equal(photos[2].hp, 0)
assert(audio.includes('camera') && audio.includes('paper'))
ctx.options.strip = 'off'
ctx.strip.render()
assert(strip.hidden)
const next = unit('soldat')
const amounts = []
ctx.infantry.damage = (u, n, at, info) => {
  if (u === next) amounts.push({ n, field: info.exposure })
}
const splash = () =>
  ctx.impact(new V(0, 1, -2), forward, { damage: 120, radius: 5, id: 'grenade', silent: true })
splash()
ctx.monument = { blocked: (_, b) => b.y < 1 }
splash()
assert.equal(amounts.length, 2)
assert(amounts[0].n > amounts[1].n)
assert(amounts[0].field.legL > 0 && amounts[1].field.head > 0 && !amounts[1].field.legL)
const aim = new V(0, 1.36, -5),
  src = new V(0, 1.41, -0.4)
ctx.monument.blocked = () => true
hits.incoming(next, src, aim, feldposten.riegel, 30)
assert.equal(ctx.player.armor, 10)
ctx.monument.blocked = () => false
hits.incoming(next, src, aim, feldposten.riegel, 30)
assert.equal(ctx.player.armor, 10 - feldposten.riegel.damage)
ctx.effects(0.016)
assert(ctx.feldFX.statistics().particles > 0)
ctx.arsenal.deckt = () => true
assert(!ctx.visible(aim, src))
assert.equal(ctx.trace(aim, forward, 5), 0)
ctx.arsenal.deckt = () => false
assert(audio.includes(feldposten.riegel.id))
assert(soldierActor(next, ctx.time).attacks >= 1)

const messages = []
ctx.flight.air = () => true
ctx.flight.feedback = (...m) => messages.push(m)
ctx.infantry.damage = (u) => {
  u.hp = 0
}
ctx.vehicles.list = [{ x: 1, y: 0, h: 2, z: -2, hp: 10, id: 'wagon' }]
ctx.vehicles.damage = (v) => {
  v.hp = 0
}
ctx.impact(new V(0, 1, -2), forward, {
  damage: 120,
  radius: 5,
  id: 'bomb',
  silent: true,
  art: 'ac',
  caliber: 'schwer',
})
assert.deepEqual(messages.pop(), ['Zerstört', 2, true, 'ac'])

// Schwere Verwundungen mit Hilferuf, Bergung und Pistole am Boden.
for (const zone of ['chest', 'legL', 'armR']) {
  const sound = []
  const local = {
    time: 1,
    phase: 'foot',
    player: { x: 0, y: 0, z: -10, hp: 100 },
    height: ctx.height,
    floor: ctx.floor,
    trace: (_, v, r) => r,
    visible: () => true,
    clear: (a, b) => !(a.z < 0 && b.z > 1),
    hitPlayer() {},
    fx() {},
    fehlAudio: { voice: (r, p, t) => sound.push(t), play() {}, shot: (id) => sound.push(id) },
  }
  const h = createSoldierHits(local)
  const create = (order, x = 0) => {
    const u = {
      id: 'a/' + order,
      order,
      kind: 'sniper',
      postId: 'a',
      x,
      y: 0,
      z: 0,
      alert: 0,
      crouch: 0,
      speed: 0,
      yaw: 0,
      pitch: 0,
      lift: 0,
      shot: -10,
      hurt: -10,
      next: 0,
      hp: 100,
      stunnedUntil: 0,
      stride: 0,
    }
    h.restore(u)
    return u
  }
  const u = create(0)
  create(1, 0.8)
  h.damage(u, 78, new V(0, zone === 'legL' ? 0.35 : 1.2, 0), { id: 'm82', zone, dir: forward })
  if (zone === 'chest') assert.equal(soldierActor(u, local.time).rescuedBy, 1)
  for (let i = 0; i < 150; i++) {
    local.time += 0.04
    h.update(0.04)
  }
  if (zone === 'chest') {
    assert(u.z > 2 && u.verbandAt > 1)
    assert(sound.some((line) => line.includes('Verband')))
  } else {
    assert(u.impact.pistol && sound.includes('pistol'))
    if (zone === 'legL') assert.equal(u.impact.posture, 'ground')
  }
}
console.log(
  'Huttwil · Kontaktstreifen, Dienstfiguren, 5 GLBs in IR, Teildeckung, Gegenfeuer, Fokus, Mehrfachabschuss und Bergung geprüft.',
)

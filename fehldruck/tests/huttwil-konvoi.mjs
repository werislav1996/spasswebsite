// node fehldruck/tests/huttwil-konvoi.mjs
// Die beiden Fahrten verwenden die echte Huttwil-Geometrie, die GLBs,
// Fahrzeug- und Infanterielogik und den normalen Drehturm ohne Renderer.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setImmediate } from 'node:timers/promises'
import { model, floor } from './swiss-walk.mjs'
import { dachnetz } from '../huttwil/dachnetz.js'
import { druckbogen } from '../druckbogen.js'
const { createVehicles } = await import('../huttwil/einsatz/fahrzeuge.js')
const { loadModel, fuhrpark } = await import('../huttwil/einsatz/fahrzeuge-modelle.js')
const { createInfantry } = await import('../huttwil/einsatz/posten.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const { createConvoy } = await import('../huttwil/einsatz/konvoi.js')
const { convoyRoute } = await import('../huttwil/einsatz/konvoi-route.js')
const { dist } = await import('../huttwil/einsatz/fahrzeuge-raum.js')
const { world } = await import('../huttwil/einsatz/soldatenwelt.js')
const request = globalThis.fetch
globalThis.fetch = async (url) => new Response(await readFile(url))
for (const kind of ['Humvee', 'BTR80', 'UH60', 'Mi8']) await loadModel(kind)
globalThis.fetch = request
globalThis.document = { createElement: () => ({ getContext: () => ({}) }) }
const scene = new THREE.Group()
const kit = druckbogen(scene, () => '')
delete globalThis.document
const ctx = {
  floor,
  model: { ...model, kit },
  height: model.height,
  scene,
  camera: new THREE.PerspectiveCamera(),
  innen: { raeume: [] },
  netz: dachnetz(model),
  phase: 'foot',
  time: 0,
  player: { x: 0, z: 0, y: 0, hp: 100, yaw: 0, pitch: 0 },
  muted: true,
  held: new Set(),
  axis: { x: 0, y: 0 },
  dirty() {},
  toast(text) {
    if (process.env.HUTTWIL_LOG) console.log(ctx.time.toFixed(1), text)
  },
  clearGround(q) {
    Object.assign(this.player, { x: q.x, z: q.z, y: model.height(q.x, q.z) })
  },
}
let story,
  job,
  report,
  death,
  shots = 0
ctx.missions = {
  get: () => ({ x: 0, z: 0 }),
  finishStory(data) {
    report = data
    story.stop('success')
  },
}
ctx.die = (reason) => {
  death = reason
  ctx.phase = 'dead'
  story.stop('death')
}
Object.assign(ctx, createCombat(ctx))
const fx = ctx.fx
ctx.fx = (a, b, type, ...rest) => {
  if (type === 'enemy') shots++
  fx(a, b, type, ...rest)
}
const dead = []
world(ctx).populate((id) => dead.push(id))
ctx.saved = { vehicles: { units: [] }, infantry: { dead } }
const infantry = (ctx.infantry = createInfantry(ctx))
const vehicles = (ctx.vehicles = createVehicles(ctx))
await vehicles.ready
// Zufallsfolge für Treffer und Bewegung wiederholbar halten.
let seed = 813
const random = Math.random
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
function start(route, saved = null) {
  death = report = null
  ctx.phase = 'foot'
  ctx.fire = false
  job = saved ?? { kind: 'konvoi', origin: 'test', route, people: 8 }
  ctx.missions.current = job
  story = createConvoy(ctx, job)
  story.start(!!saved)
  assert.equal(vehicles.current.role, 'Schütze')
  assert.equal(vehicles.seat(), false)
  vehicles.interact()
  assert(vehicles.current?.convoy)
  assert(!vehicles.save().units.length)
  assert(story.objective()?.name && story.title() && story.status())
}
function step(dt = 0.1) {
  ctx.time += dt
  story.drive(dt)
  vehicles.update(dt)
  vehicles.driveCamera()
  infantry.update(dt)
  ctx.effects(dt)
  story.update(dt)
}
function clean() {
  assert(!ctx.turret)
  assert(!vehicles.current)
  assert(!vehicles.list.length)
  assert(!infantry.units.length)
  assert(!infantry.save().units.length)
  assert.equal(infantry.save().dead.length, dead.length)
}
function aimAt(own, q, h, slot) {
  const from = ctx.camera.position
  ctx.turret.select(slot)
  ctx.player.yaw = Math.atan2(q.x - from.x, from.z - q.z)
  const diff = ctx.player.yaw - own.yaw
  const range = dist(from, q)
  ctx.player.pitch =
    Math.atan2(q.y + h - from.y, range) -
    own.pitch * Math.cos(diff) -
    own.bank * Math.sin(diff) +
    (slot === 1 ? 0.00038 * range : 0)
  ctx.fire = Math.cos(own.aim - ctx.player.yaw) > 0.996
}
for (const route of [0, 1]) {
  const r = convoyRoute(model.ways.land.streets, route)
  assert(r.length > 3000)
  for (let s = 0; s < r.length; s += 0.25) {
    const q = r.at(s)
    assert(vehicles.space.fits(q.x, q.z, q.yaw, fuhrpark.BTR80), 'Strecke ' + route + ' bei m ' + s)
  }
  start(route)
  await setImmediate()
  const [own, first] = story.convoy()
  assert.equal(story.convoy().length, 4)
  for (let i = 0; i < 3; i++) {
    ctx.turret.select(i)
    assert.equal(ctx.turret.status().index, i)
    ctx.fire = true
    for (let n = 0; n < 7; n++) step()
    ctx.fire = false
    assert(ctx.turret.status().ammo < ctx.turret.status().capacity)
  }
  ctx.turret.select(1)
  if (route === 1) vehicles.hitConvoy(999, null, first)
  const startTime = ctx.time
  const stages = new Set()
  const targets = new Set()
  let last = 0,
    checkpoint,
    stopped = false
  for (let i = 0; i < 3800 && !report && !death; i++) {
    const blocker = vehicles.list.find((v) => v.kind === 'BTR80' && v.hostile && v.hp > 0)
    ctx.fire = false
    if (blocker && dist(blocker, own) < 55 && own.speed === 0) {
      // Die normale Geschützsteuerung richtet den Werfer auf die Sperre.
      aimAt(own, blocker, 1.23, 1)
      stopped = true
    } else if (!blocker) {
      const nearest = (a, b) => dist(own, a) - dist(own, b)
      const enemy = vehicles.list.filter((v) => v.hostile && v.hp > 0 && dist(own, v) < 110).sort(nearest)[0]
      const unit = infantry.units.filter((u) => u.hp > 0 && dist(own, u) < 62).sort(nearest)[0]
      if (enemy) aimAt(own, enemy, enemy.h * 0.58, enemy.kind === 'Apache' ? 2 : 0)
      else if (unit) aimAt(own, unit, 0.98, 0)
    }
    step()
    if (report || death) break
    const progress = story.progress()
    assert(progress >= last && progress <= 1)
    last = progress
    if (!stages.has(job.checkpoint) && process.env.HUTTWIL_LOG)
      console.log(
        'Zustand',
        story.convoy().map((v) => v.hp),
      )
    stages.add(job.checkpoint)
    for (const v of vehicles.list) if (v.hostile) targets.add(v.kind)
    if (job.checkpoint === 3 && !checkpoint) {
      checkpoint = structuredClone(job)
      assert.equal(vehicles.save().units.length, 0)
      const before = story.progress()
      ctx.phase = 'support'
      for (let i = 0; i < 35; i++) step()
      assert(story.progress() > before)
      ctx.phase = 'vehicle'
    }
  }
  assert(!death, death)
  assert.equal(stages.size, 5)
  assert(stopped)
  assert.deepEqual(report, route ? { saved: 4, lost: 1 } : { saved: 8, lost: 0 })
  assert.equal(ctx.phase, 'foot')
  assert(dist(ctx.player, r.at(r.length)) < 5)
  assert(shots > 0)
  for (const id of ['Apache', 'Humvee', 'BTR80']) assert(targets.has(id))
  clean()
  console.log('OK', r.name, Math.round(ctx.time - startTime) + ' s', report)
  start(route, checkpoint)
  assert.equal(story.progress(), checkpoint.progress)
  vehicles.hitConvoy(999)
  step()
  assert.match(death, /Geschützwagen/)
  clean()
  start(route, checkpoint)
  for (let n = 0; n < 100; n++) step()
  story.stop('cancel')
  clean()
  assert.equal(ctx.phase, 'foot')
  assert.equal(ctx.player.x, 0)
}
start(0)
for (const v of story.convoy()) if (v.people) vehicles.hitConvoy(999, null, v)
step()
assert.match(death, /Transporter verloren/)
clean()

// Der Fahrer darf die intakte Sperre auch nach langer Wartezeit nicht
// durchfahren. Für diesen Test den Tod durch normalen Beschuss ausschliessen.
start(0, { kind: 'konvoi', route: 0, checkpoint: 1, origin: 'test' })
ctx.shieldUntil = Infinity
for (let n = 0; n < 1300 && !death; n++) step()
assert.match(death, /Strassensperre/)
clean()

const road = convoyRoute(model.ways.land.streets, 0)
function site(s) {
  const q = road.at(s)
  return { ...q, y: model.height(q.x, q.z) }
}
// Die Fahrzeuge können für Adlerauge ein bewegliches Ziel anstelle des
// Spielers beschiessen. Das Ziel selbst darf niemals im Speicherstand landen.
ctx.phase = 'foot'
const foe = vehicles.storyAttack(site(91), 'Humvee', 'zug')
foe.storyTarget = {
  ...site(110),
  hp: 100,
  hit(amount) {
    this.hp -= amount
  },
}
for (let n = 0; n < 350; n++) vehicles.update(0.1)
assert(foe.storyTarget.hp < 100)
assert(!vehicles.save().units.length)
vehicles.storyClear('zug')
clean()

// Beim Missionswechsel bleiben zuvor bestellte Weltfahrzeuge am selben Ort.
const parked = site(173)
assert(vehicles.supply('Humvee', parked.x, parked.z, parked))
const before = vehicles.save().units
assert.equal(before.length, 1)
job = { kind: 'konvoi', route: 0, origin: 'test' }
story = createConvoy(ctx, job)
story.start()
assert(!vehicles.list.some((v) => v.id === before[0].id))
const landing = vehicles.space.park(parked, fuhrpark.Humvee)
assert(landing && !road.near(landing, fuhrpark.Humvee.length * 0.5 + 2))
assert(vehicles.space.fits(landing.x, landing.z, landing.yaw, fuhrpark.Humvee))
assert.deepEqual(vehicles.save().units, before)
story.stop('cancel')
assert.equal(vehicles.list[0].id, before[0].id)
assert.deepEqual(vehicles.save().units, before)
console.log('OK · Kontrollpunkte, Ausstieg, Abbruch, Sperre, Auftragsziele und Weltspielstand')
Math.random = random

// node fehldruck/tests/huttwil-fernflug.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { druckbogen } from '../druckbogen.js'
import { flotte87, hofLadung } from '../werkhof-flotte87.js'
import { system } from '../werkhof-luft.js'
import { sensorblick88, schwenken } from '../werkhof-luftbahn.js'
const { createRemote } = await import('../huttwil/einsatz/fernflug.js')
const { systems } = await import('../huttwil/einsatz/luft.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const T = globalThis.THREE
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)
const near = (a, b, tol = 1e-5) => assert.ok(Math.abs(a - b) < tol, a + ' ≠ ' + b)
const optiken = { predator: 35, reaper: 35, apache: 20, a10: 12, blackhawk: 8, littlebird: 8 }
const brennweite = (fov) => 1 / Math.tan(fov * Math.PI / 360)
const pen = new Proxy(
  { measureText: (t) => ({ width: t.length * 24 }) },
  { get: (o, k) => o[k] ?? (() => pen) },
)
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
globalThis.matchMedia = () => ({ matches: false })

function world(id, withKit = false) {
  const center = { x: 1400, z: -820 }
  const calls = [],
    shots = [],
    results = [],
    events = []
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera()
  const units = [],
    cars = [],
    ray = new T.Ray(),
    sphere = new T.Sphere(),
    hit = new T.Vector3()
  function intersection(list) {
    return (from, v, limit) => {
      ray.set(from, v)
      let nearest
      for (const target of list) {
        if (target.hp <= 0) continue
        sphere.center.copy(target).y += target.h ? target.h * 0.52 : 1.28
        sphere.radius = target.h ? 1.8 : 0.35
        if (ray.intersectSphere(sphere, hit) && from.distanceTo(hit) < limit) {
          limit = from.distanceTo(hit)
          nearest = { target, distance: limit }
        }
      }
      return nearest
    }
  }
  const player = { ...center, y: 0, hp: 100 }
  const base = { x: 800, y: 0, z: 370, captured: true }
  const ctx = {
    camera,
    scene,
    model: withKit ? { kit: druckbogen(scene, () => '') } : {},
    player,
    phase: 'support',
    time: 0,
    move: { x: 0, y: 0 },
    aim: false,
    fire: false,
    tap: false,
    height: () => 0,
    floor: { frei: () => true },
    netz: { sichtbar: () => true, flaeche: () => null },
    visible: () => true,
    fov(n) {
      camera.fov = n
      camera.updateProjectionMatrix()
    },
    missions: { spawn: () => base, waypoint: (q) => calls.push(q.name) },
    infantry: { units, insideVisible() {}, raycast: intersection(units), damage: (e, n) => (e.hp -= n) },
    vehicles: {
      list: cars,
      current: null,
      raycast: intersection(cars),
      damage: (e, n) => (e.hp -= n),
      contains: () => false,
      invite(x, z) {
        calls.push('landen')
        return { x, z }
      },
      supply(kind, x, z, where) {
        calls.push(kind)
        return where
      },
      space: {
        obstacle: (x, z) => ctx.height(x, z),
        cover: () => 'road',
        park: ({ x, z }) => ({ x, z, y: 0, yaw: 1 }),
        place: () => null,
      },
    },
    arsenal: { obscured: () => false },
    toast: (t) => events.push(t),
    dirty() {},
    clearGround: (q) => {
      Object.assign(player, q)
      calls.push('abseilen')
    },
    travel: (q) => {
      assert.equal(q, base)
      calls.push('bergung')
    },
    airSound: {
      cue: (id) => events.push(id),
      impact: (key) => events.push('impact/' + key),
      shot: (id, m) => shots.push({ id, m }),
    },
  }
  Object.assign(ctx, createCombat(ctx))
  const impact = ctx.impact
  ctx.impact = (p, v, options, target) => {
    results.push({ point: p.clone(), v: v.clone(), t: ctx.time, options, target: target.target })
    return impact(p, v, options, target)
  }
  const remote = createRemote(ctx, center, systems)
  ctx.flight = {
    end() {
      remote.leave()
      ctx.phase = 'foot'
    },
    air: () => true,
  }
  remote.enter(id)
  const step = (dt = 0.02, fire = false, active = true) => {
    ctx.time += dt
    ctx.fire = fire
    remote.update(dt, active)
    camera.updateMatrixWorld()
    ctx.effects(dt)
  }
  const run = (duration, fire = false, active = true) => {
    for (let i = 0; i < Math.round(duration / 0.02); i++) step(0.02, fire, active)
  }
  return { ctx, remote, center, step, run, results, calls, shots, events, units, cars }
}

// Erst Huttwil und dann eine reguläre Werkhof-Station erzeugen. Die
// Huttwil-Optik darf keine der gemeinsam genutzten Vorgaben überschreiben.
for (const [id, faktor] of Object.entries(optiken)) {
  const { ctx, remote, step } = world(id)
  const weit = id === 'predator' ? 48 : flotte87[id].fov
  const original = system(id, 0)
  const originalbild = () => sensorblick88({ luft: original, zeit: 0 })
  near(originalbild().fov, weit)
  original.zoom = true
  near(originalbild().fov, weit / 3)
  assert.equal(original.fernoptik, undefined)
  near(ctx.camera.fov, weit)
  ctx.aim = true
  step()
  const nah = ctx.camera.fov
  near(brennweite(nah) / brennweite(weit), faktor)
  const instrument = []
  pen.fillText = (text) => instrument.push(text)
  remote.draw(pen, 810, 392)
  assert.ok(instrument.some((s) => String(s).includes(faktor + '×')), id + ' · Zoom im HUD')
  // Im Hochformat beginnen die normalen Tasten für Waffe und Zoom
  // 206 px über dem unteren Bildrand. Die ganze Zeile muss frei bleiben.
  ctx.mobile = true
  let hoehe, anzeige, hinweis
  pen.translate = (x, y) => (hoehe = y)
  pen.fillText = (text, x, y) => {
    if (String(text).includes(faktor + '×')) anzeige = id === 'predator' ? y : hoehe
    if (String(text).includes('Wischen lenkt')) hinweis = x
  }
  for (const h of [667, 810, 844]) {
    anzeige = undefined
    remote.draw(pen, 392, h)
    assert.ok(anzeige > 0 && anzeige + 20 < h - 206, id + ' · freie Zoomanzeige bei ' + h)
  }
  if (id === 'predator') {
    assert.ok(hinweis < 196)
    ctx.options = { leftHanded: true }
    remote.draw(pen, 392, 810)
    assert.ok(hinweis > 196)
  }
  delete pen.translate
  delete pen.fillText
  // Ohne Zeitschritt steht das Fluggerät still. Ein definierter Wisch
  // prüft die optische Skalierung ohne Eigenbewegung der Kamera.
  const richtung = () => ctx.camera.getWorldDirection(new T.Vector3())
  const alt = richtung()
  remote.update(0, true, { dy: 0.012 })
  const winkel = alt.angleTo(richtung())
  if (id === 'predator') {
    near(winkel, 0.012 * 0.79 / faktor)
    const pitch = original.pitch
    schwenken(original, { aim: true, dy: 0.012 })
    near(original.pitch - pitch, 0.012 * 0.29)
  } else near(Math.tan(winkel) * brennweite(nah), 0.012 * 1.8)
  assert(remote.outside())
  step()
  near(ctx.camera.fov, 52)
  remote.outside()
  step()
  near(ctx.camera.fov, nah)
  ctx.aim = false
  step()
  near(ctx.camera.fov, weit)
}

// Ab dem ersten gemeinsamen Stick- und Zoomschritt gilt schon der
// neue Faktor. Die Eigenbewegung der Drohne aus der Messung entfernen.
{
  const versatz = (aim, x) => {
    const { ctx, step } = world('predator')
    ctx.move.x = x
    ctx.aim = aim
    step()
    return ctx.camera.position
  }
  const weg = (aim) => distance(versatz(aim, 1), versatz(aim, 0))
  near(weg(false) / weg(true), 35)
}

// In der gelenkten Predator-Kamera gilt weiterhin das originale Sichtfeld.
{
  const { ctx, remote, step } = world('predator')
  ctx.aim = true
  step(0.02, true)
  assert(remote.guided)
  near(ctx.camera.fov, 16)
  ctx.aim = false
  step()
  near(ctx.camera.fov, 48)
  remote.next()
  ctx.aim = true
  step()
  near(brennweite(ctx.camera.fov) / brennweite(48), 35)
}

// Die Aufhängungen verwenden unveränderte Werte aus dem Werkhof. Ein
// Projektil darf nach der Rückgabe des Sensors weiterfliegen und treffen.
let tested = 0
for (const [id, spec] of Object.entries(flotte87)) {
  for (const [i, m] of spec.modi.entries()) {
    if (m.dienst) continue
    const { remote, ctx, step, run, results, shots, events } = world(id)
    remote.next(i)
    ctx.aim = true
    step(0.01, true)
    assert.equal(remote.index, i)
    near(brennweite(ctx.camera.fov) / brennweite(spec.fov), optiken[id])
    assert.equal(shots.length, 1)
    assert.equal(results.length, 0)
    assert.equal(shots[0].m, m)
    remote.leave()
    run(4, false, false)
    assert.equal(results.length, 1, id + ' ' + m.name)
    const { point, options } = results[0]
    assert.equal(options.damage, m.kraft)
    assert.equal(options.radius, m.radius)
    assert.equal(options.id, m.id)
    assert.equal(options.caliber, m.waffe)
    assert(options.bord)
    near(point.x, 1400, 0.3)
    near(point.y, 0, 0.08)
    near(point.z, -820, 0.3)
    assert(events.includes('impact/' + m.waffe))
    tested++
  }
}
assert.equal(tested, 11)

// W fliegt wie am Boden in Blickrichtung. Bei der A-10 erhöht W das Tempo.
for (const id of ['predator', 'reaper', 'apache', 'littlebird', 'blackhawk', 'a10']) {
  const { ctx, step, run } = world(id)
  const camera = ctx.camera
  ctx.move.y = 1
  step()
  const start = camera.position.clone()
  const front = camera.getWorldDirection(new T.Vector3()).setY(0).normalize()
  run(1)
  const avance = camera.position.clone().sub(start).dot(front)
  assert(avance > (id === 'a10' ? 55 : 6), id + ' · ' + avance)
}

// Die geteilte Predator-Sperre bleibt beim Kamera- und Systemwechsel bestehen.
for (const fps of [15, 60, 144]) {
  const { ctx, remote, step, results, shots } = world('predator')
  const tick = (fire) => step(1 / fps, fire)
  tick(false)
  const west = ctx.camera.position.x
  remote.next()
  tick(false)
  assert(ctx.camera.position.x > west + 110)
  tick(true)
  const start = ctx.camera.position.clone()
  const ab = ctx.time
  assert(remote.guided)
  for (let i = 0; i < fps / 3; i++) tick(true)
  assert.equal(shots.length, 1)
  tick(false)
  const before = ctx.camera.position.clone()
  tick(false)
  const speed0 = distance(before, ctx.camera.position)
  const prev = ctx.camera.position.clone()
  tick(true)
  near(distance(prev, ctx.camera.position) / speed0, 1.8, 0.001)
  tick(false)
  tick(true)
  assert.match(remote.status(), /Boost ×1,8/)
  assert(distance(start, ctx.camera.position) > 2)
  remote.next()
  assert(!remote.guided)
  remote.enter('a10')
  tick(false)
  remote.enter('predator')
  tick(true)
  assert.equal(shots.length, 1)
  while (ctx.time - ab < 2) tick(false)
  tick(true)
  assert(remote.guided)
  assert.equal(shots.length, 2)
  while (ctx.time - ab < 3.46) tick(false)
  assert.equal(results.length, 1)
  assert(2 < results[0].t - ab && results[0].t - ab < 2.65)
  assert.equal(results[0].options.damage, hofLadung.predator.kraft)
  while (ctx.time - ab < 5.85) tick(false)
  assert.equal(results.length, 2)
  assert(remote.guided)
  while (ctx.time - ab < 6.5) tick(false)
  assert(!remote.guided)
}
{
  const { ctx, step, run, remote, results, events } = world('predator')
  step(0.02, true)
  const before = ctx.camera.quaternion.clone()
  remote.draw(pen, 420, 670, false)
  remote.rotate(40, -10)
  run(0.3)
  assert(ctx.camera.quaternion.angleTo(before) > 0.03)
  ctx.arsenal.obscured = () => true
  step()
  assert.match(remote.status(), /Sicht verloren/)
  run(3)
  step(0.02, true)
  assert(!remote.guided)
  assert.equal(results.length, 0)
  assert(events.includes('Rauch im Sichtfeld'))
}
{
  // Sofortiger zweiter Start während des Einschlagbilds. Seine Position
  // muss die der Drohne sein, nicht die der vorherigen Raketenspitze.
  const { ctx, remote, step, run, results } = world('predator')
  step(0.02, true)
  run(3.6)
  assert.equal(results.length, 1)
  assert.match(remote.status(), /Einschlag/)
  remote.draw(pen, 1280, 720, false)
  step(0.02, true)
  near(distance(ctx.camera.position, remote.camera), 0)
  run(3.6)
  assert.equal(results.length, 2)
}

// Die Taktreste über ein volles Magazin müssen auch unter 30 Hz erhalten bleiben.
for (const fps of [15, 30, 60, 144]) {
  const { step, shots, remote, run } = world('a10')
  const m = flotte87.a10.modi[0]
  for (let n = 0; n < fps * 2.5; n++) step(1 / fps, true)
  assert.equal(shots.length, m.mag)
  assert.match(remote.status(), /Lädt/)
  remote.enter('reaper')
  run(0.5)
  remote.enter('a10')
  step(0.02, true)
  assert.equal(shots.length, m.mag)
  run(3)
  step(0.02, true)
  assert.equal(shots.length, m.mag + 1)
}
{
  const { ctx, step, remote, cars, results, events } = world('reaper')
  for (let i = 0; i < 6; i++) cars.push({ x: 1400 + i * 4, y: 0, z: -820, h: 2, hostile: i !== 0, hp: 1000 })
  assert(remote.track())
  assert.equal(remote.contacts.length, 4)
  assert.equal(remote.contacts[0], cars[1])
  remote.track()
  const vehicle = cars[2]
  assert.equal(remote.contacts[0], vehicle)
  step(0.02, true)
  assert(events.includes('hofLaser87'))
  remote.draw(pen, 1234, 768, true)
  for (let i = 0; i < 90; i++) {
    vehicle.x += 0.096
    step()
  }
  assert.equal(results[0].target, vehicle)
  assert(vehicle.hp < 1000)
  ctx.arsenal.obscured = () => true
  step()
  assert.equal(remote.contacts.length, 0)
}
{
  const { step, run, remote, calls, ctx, events } = world('blackhawk')
  ctx.missions.story = {}
  remote.next(1)
  step(0.02, true)
  assert(events.includes('Bergung nach dem Einsatz verfügbar'))
  assert(!calls.includes('bergung'))
  remote.next(0)
  step()
  step(0.02, true)
  assert(calls.includes('landen'))
  remote.next(2)
  step()
  step(0.02, true)
  assert.match(remote.status(), /Lädt/)
  run(6)
  step(0.02, true)
  assert(!calls.includes('Humvee'))
  run(3.6)
  assert.equal(calls.filter((x) => x === 'Humvee').length, 2) // Fahrzeug und Kartenmarke
  remote.next(3)
  step()
  step(0.02, true)
  assert.match(remote.status(), /99 \/ 100/)
  run(3)
  ctx.missions.story = null
  remote.next(1)
  step(0.02, true)
  run(2.6)
  assert(calls.includes('bergung'))
  assert.equal(ctx.phase, 'foot')
}
{
  const { step, run, remote, calls, ctx } = world('littlebird')
  remote.focus({ x: 900, z: 900 })
  remote.next(2)
  step(0.02, true)
  run(2.6)
  assert(calls.includes('abseilen'))
  assert.equal(ctx.player.x, 900)
  assert.equal(ctx.player.z, 900)
}

{
  const { step, run, remote, calls, ctx } = world('blackhawk')
  remote.next(2)
  ctx.netz.sichtbar = () => false
  step(0.02, true)
  assert.match(remote.status(), /Winde frei/)
  run(0.2)
  ctx.netz.sichtbar = () => true
  step(0.02, true)
  remote.leave()
  run(3.6, false, false)
  assert(calls.includes('Humvee'))
}

{
  const { ctx, remote, step, run } = world('apache', true)
  for (const id of Object.keys(systems).filter((id) => id !== 'ac')) {
    remote.enter(id)
    assert(remote.outside())
    step()
    assert(remote.external)
    remote.rotate(50, 80)
    run(0.2)
    assert(!remote.outside())
    assert(remote.auto())
    run(0.2)
    assert(!remote.auto())
    remote.draw(pen, 1100, 700, true)
    remote.draw(pen, 390, 490, false)
  }
  ctx.scene.updateMatrixWorld(true)
  const models = ctx.scene.children.filter((x) => x.name.startsWith('Fernflug · '))
  assert.equal(models.length, 6)
  ctx.scene.traverse((n) => {
    assert(n.matrixWorld.elements.every(Number.isFinite))
    if (n.isInstancedMesh) assert(n.instanceMatrix.array.every(Number.isFinite))
  })
}
console.log(
  'Huttwil · sechs Fernstationen, elf Waffen, Schwenken, Boost, Kameras, Verfolgung, Winde und Aussenansicht.',
)

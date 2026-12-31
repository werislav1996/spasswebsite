// node fehldruck/tests/huttwil-bord.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { bordDaten, kaliber, ladezeit, optiken } from '../swiss-bord.js'
import { hofLadung } from '../werkhof-flotte87.js'
import { druckbogen } from '../druckbogen.js'
const { createAir } = await import('../huttwil/einsatz/luft.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const T = globalThis.THREE
const noop = () => {}
const near = (value, expected, tolerance = 1e-6) =>
  assert(Math.abs(value - expected) <= tolerance, value + ' ≠ ' + expected)
const pen = new Proxy({}, { get: (o, k) => o[k] ?? (() => pen) })
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
globalThis.matchMedia = () => ({ matches: false })

// Echte Eingaben, Orbit und Geschosse. Eine kleine horizontale Zielscheibe
// knapp über dem Boden liefert eine unabhängig berechenbare Flugzeit.
function world(fps = 60, model = false) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera()
  const p = { x: -620, y: 18, z: 1245, hp: 100 },
    target = { ...p, hp: 1e6 }
  const shots = [],
    hits = [],
    sounds = [],
    units = []
  const plane = p.y + 0.27,
    dt = 1 / fps
  const ctx = {
    camera,
    scene,
    player: p,
    model: model ? { kit: druckbogen(scene, () => '') } : {},
    phase: 'foot',
    time: 0,
    move: { x: 0, y: 0 },
    haken: {},
    missions: {},
    height: () => p.y,
    netz: { sichtbar: () => true, flaeche: noop },
    airSound: { cue: (x) => sounds.push(x), shot: noop, impact: noop, silence: noop, update: noop },
    infantry: {
      units,
      insideVisible: noop,
      raycast(from, dir, limit) {
        if (dir.y >= 0) return
        const distance = (plane - from.y) / dir.y
        if (distance < 0 || distance > limit) return
        const at = from.clone().addScaledVector(dir, distance)
        if (Math.hypot(at.x - target.x, at.z - target.z) < 1) return { target, distance }
      },
      damage(u, amount, at, options) {
        hits.push({ t: ctx.time, u, amount, at, options })
      },
    },
    vehicles: { list: [], raycast: noop, current: null },
    fov(n) {
      camera.fov = n
      camera.updateProjectionMatrix()
    },
    toast: noop,
  }
  Object.assign(ctx, createCombat(ctx))
  const launch = ctx.launch
  ctx.launch = (from, dir, opt) => {
    shots.push({ t: ctx.time, travel: (plane - from.y) / dir.y / opt.speed, opt })
    launch(from, dir, opt)
  }
  const air = (ctx.flight = createAir(ctx))
  assert(air.select('ac'))
  const step = (fire = false) => {
    ctx.time += dt
    ctx.fire = fire
    air.update(dt)
    ctx.effects(dt)
    camera.updateMatrixWorld()
  }
  const run = (seconds, fire = false) => {
    for (let i = 0; i < Math.round(seconds * fps); i++) step(fire)
  }
  const until = (check, timeout, fire = false) => {
    for (let i = 0; i < fps * timeout && !check(); i++) step(fire)
    assert(check(), 'Zeitlimit bei ' + fps + ' Hz')
  }
  return { ctx, air, shots, hits, step, run, until, sounds, units, target, dt }
}

for (const fps of [15, 30, 60, 144]) {
  const { air, shots, step, run, until, dt } = world(fps)
  const g = air.gun.bord.minigun
  until(() => shots.length > 0, 0.2, true)
  assert(shots[0].t >= 0.82 / 9 && shots[0].t <= 0.82 / 9 + dt)
  run(1, true)
  assert.equal(shots.length, 1 + Math.floor(1 / hofLadung.minigun.takt))
  until(() => g.hot, 1, true)
  assert.equal(g.heat, 1)
  const count = shots.length
  assert(count >= 53 && count <= 54)
  run(1, true)
  assert.equal(shots.length, count)
  assert(g.hot)
  step()
  until(() => !g.hot, 2)
  assert(g.heat <= 0.22)
  until(() => shots.length > count, 0.2, true)
}

for (const [i, key] of kaliber.entries()) {
  const { air, ctx, shots, hits, until, dt, target } = world()
  air.next(i)
  until(() => shots.length > 0, 0.2, true)
  const { opt, t, travel } = shots[0]
  assert.equal(opt.id, bordDaten[key][0])
  assert.equal(opt.speed, bordDaten[key][2])
  assert.equal(opt.caliber, key)
  assert.equal(opt.damage, hofLadung[key].kraft)
  assert.equal(opt.radius, hofLadung[key].radius)
  assert(opt.bord)
  assert.equal(ctx.inFlight('ac'), 1)
  assert.equal(hits.length, 0)
  air.end()
  assert.equal(ctx.phase, 'foot')
  until(() => hits.length > 0, 2)
  assert.equal(ctx.inFlight('ac'), 0)
  assert.equal(hits.length, 1)
  const hit = hits[0]
  assert.equal(hit.u, target)
  assert.equal(hit.amount, opt.damage)
  assert.equal(hit.options.caliber, key)
  near(hit.t - t, travel, dt + 1e-6)
  near(hit.at.y, target.y + 0.27)
}

// Beim Wechsel mit gehaltenem Abzug darf die nächste Waffe nicht losgehen.
// Das Magazin der 40 mm lädt im Hintergrund weiter, auch während 105 mm feuert.
{
  const { air, shots, run, step, ctx } = world()
  const { spreng, schwer } = air.gun.bord
  assert(air.command('KeyB'))
  assert.equal(air.index, 1)
  run(0.6, true)
  assert.equal(shots.length, 4)
  assert.equal(spreng.mag, 0)
  assert(spreng.reload > 0)
  assert(air.command('KeyQ'))
  assert.equal(air.index, 2)
  run(0.2, true)
  assert.equal(shots.length, 4)
  step()
  step(true)
  assert.equal(shots.length, 5)
  near(schwer.reload, ladezeit.schwer)
  run(0.2, true)
  assert.equal(shots.length, 5)
  step()
  air.next(1)
  run(1.7)
  assert.equal(spreng.mag, 4)
  assert.equal(spreng.reload, 0)
  assert(schwer.reload > 0)
  air.next(2)
  step(true)
  assert.equal(shots.length, 5)
  air.end()
  run(2.3)
  assert.equal(ctx.phase, 'foot')
  assert.equal(schwer.mag, 1)
  assert.equal(schwer.reload, 0)
}

// Ein gleich langer Wisch hat die gleiche relative Bildschirmweite.
// Die Kamera verkleinert den Winkel genau einmal mit der Vergrösserung.
for (const [stufe, fov] of [53, 15, 2].entries()) {
  const { air, ctx, run, step } = world(60)
  for (let i = 0; i < stufe; i++) {
    air.zoom(1)
    run(0.5)
  }
  const a = air.gun
  const ursprung = a.origin.clone()
  const optik = a.optik.clone()
  const yaw = () => Math.atan2(a.x - optik.x, optik.z - a.z)
  const alt = yaw()
  near(ctx.camera.fov, fov)
  air.input({ dx: 0.012 })
  step()
  near(yaw() - alt, 0.012 * Math.tan(fov * Math.PI / 360) / Math.tan(53 * Math.PI / 360))
  assert.ok(a.origin.equals(ursprung))
}

{
  const { air, ctx, run, shots } = world(60, true)
  const labels = []
  assert.deepEqual(optiken, [53, 15, 5])
  const huttwil = [53, 15, 2]
  pen.fillText = (s) => labels.push(s)
  for (const index of [0, 1, 2, 0]) {
    if (index !== 0 || labels.length) assert(air.command('KeyM'))
    labels.length = 0
    run(0.5)
    assert.equal(air.gun.stufe, index)
    near(ctx.camera.fov, huttwil[index])
    air.draw(pen, 1180, 720)
    assert(labels.some((s) => s.startsWith('IR  ' + huttwil[index] + '°')))
    if (index === 2) assert(labels.includes('IR  2°  /  28.6×'))
    // Ein projizierter Helm darf unter der Nahmarkierung sichtbar bleiben.
    // Die ersten beiden Stufen verwenden unverändert den Werkhof-Abstand.
    const e = { ...ctx.player }
    ctx.infantry.units.push(e)
    const verschiebung = [], skalierung = []
    const stift = Object.create(pen)
    stift.translate = (x, y) => { if (x === 422.7) verschiebung.push(y) }
    stift.scale = (x, y) => { if (x === y && x < 1) skalierung.push(x) }
    air.draw(stift, 810, 392, (p) => ({
      visible: true, x: 422.7, y: 200 - 25 * (p.y - e.y - 1.28),
    }))
    assert.equal(verschiebung.length, 1)
    near(verschiebung[0], index === 2 ? 171.5 : 190)
    if (index === 2) near(skalierung[0], 0.68)
    else assert.equal(skalierung.length, 0)
    assert(e.spotted > ctx.time)
    ctx.infantry.units.pop()
  }
  air.zoom(1)
  run(0.5)
  near(ctx.camera.fov, optiken[1])
  assert(air.infrared)
  assert(air.command('KeyR'))
  assert(!air.infrared)
  air.draw(pen, 475, 360)
  assert(labels.some((s) => s.startsWith('TAG ')))
  assert(air.command('KeyV'))
  assert(air.infrared && air.inverted)
  assert(air.command('Space'))
  assert(air.external && !air.infrared)
  air.rotate(55, 10)
  run(0.3, true)
  assert.equal(shots.length, 0)
  ctx.scene.updateMatrixWorld()
  assert(ctx.scene.children.some((n) => n.name.includes('AC-130')))
  ctx.scene.traverse((n) => assert(n.matrixWorld.elements.every(Number.isFinite), n.name))
  assert(air.command('Space'))
  assert(!air.external && air.infrared)
  assert(air.command('Digit1'))
  assert.equal(air.active, 'predator')
  assert(!air.infrared)
  assert(air.command('Digit2'))
  assert.equal(air.active, 'ac')
  assert(air.infrared)
}

// Die Warnung gehört zum Funker, nach dem Start fliegt die Rakete eigenständig.
for (const defend of [true, false]) {
  const { ctx, air, units, step, run, sounds, until } = world()
  const e = { ...ctx.player, id: 'radio', kind: 'funker', layer: 'street', stunnedUntil: 0 }
  const q = air.gun.flugschutz
  units.push(e)
  step()
  assert(sounds.includes('scopeWarn'))
  until(() => q.flug.length === 1, 3.6)
  assert(sounds.includes('raketenstart'))
  e.hp = 0
  if (defend) {
    assert(air.command('KeyG'))
    step()
    assert(sounds.includes('flares'))
    assert.equal(q.flug.length, 0)
    assert.equal(q.vorrat, 7)
    assert(q.kuehlung > 5)
    air.draw(pen, 1120, 640)
    assert(air.command('KeyG'))
    step()
    assert.equal(q.vorrat, 7)
    run(5.6)
    assert.equal(q.kuehlung, 0)
    assert.equal(air.gun.zelle88, 100)
    assert(!sounds.includes('flugtreffer'))
  } else {
    run(3.2)
    assert.equal(q.flug.length, 0)
    assert(sounds.includes('flugtreffer'))
    assert(air.gun.zelle88 < 100)
    assert(air.gun.stoerung > ctx.time)
  }
}
console.log('Huttwil · AC-130 bei 15/30/60/144 Hz, Flugzeit, Hitze, Optik, Wechsel und Flares.')

// node fehldruck/tests/huttwil-luftgleichheit.mjs
// Derselbe Eingabestrom im Originalspiel und in einer versetzten Testwelt.
// Der Vergleich erfolgt nach jedem Takt, auch während der Zoom-Übergänge.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { newGame } from '../mission.js'
import { werkhofStart, hofEingabe } from '../werkhof.js'
import { blick, startLuft } from '../werkhof-luft.js'
import { hofZeichen } from '../werkhof-anzeige.js'
import { vec, wall } from '../space.js'
import { flugliste88 } from '../werkhof-flug88.js'
const { createAir } = await import('../huttwil/einsatz/luft.js')
const { createAirSound } = await import('../huttwil/einsatz/bordton.js')
const T = globalThis.THREE
const near = (x, y) => assert(Math.abs(x - y) < 1e-7, x + ' ≠ ' + y)
const offset = new T.Vector3(1240, 49, -970)
const local = (p) => new T.Vector3().copy(p).sub(offset)
const dt = 1 / 120
const events = [],
  sounds = [],
  shots = [],
  triggers = []
const s = werkhofStart(newGame(), 31)
Object.assign(s.p, { x: 5.33, z: 4 })
const emit = (e) => events.push(e)
assert(startLuft(s, 'ac', emit))
const ctx = {
  state: { huttwil: {} },
  player: offset,
  time: 0,
  camera: new T.PerspectiveCamera(),
  scene: new T.Scene(),
  phase: 'foot',
  haken: {},
  missions: {},
  move: { x: 0, y: 0 },
  mobile: true,
  options: { low: true },
  vehicles: { list: [] },
  infantry: { units: [] },
  netz: { flaeche: () => null },
  height: () => offset.y,
  fov(n) {
    ctx.camera.fov = n
    ctx.camera.updateProjectionMatrix()
  },
  ordnance: () => null,
  trace(b, v, limit) {
    const p = local(b)
    return wall(s, p, v, v.y < 0 ? Math.min(limit, -p.y / v.y) : limit).d
  },
  launch(p, v, mode) {
    shots.push({ p: local(p), v: v.clone(), mode })
  },
  fehlAudio: {
    play(name) {
      sounds.push(name)
    },
    waffenton(e) {
      triggers.push(e)
    },
  },
}
ctx.airSound = createAirSound(ctx)
const flight = (ctx.flight = createAir(ctx))
assert(flight.select('ac'))
const a = flight.gun,
  ref = s.hof.luft
assert.equal(ctx.state.huttwil.flotte, flight.hof)
assert.equal(flight.state, a)
// Exakt denselben Punkt wie am Werkhof vor dem HQ markieren.
a.z += ref.z
function optik(winkel, ziel) {
  const delta = ziel - winkel
  return Math.abs(delta) < 0.025 ? ziel : winkel + delta * (1 - Math.exp(-dt * 21))
}
function step(i = {}) {
  const alt = a.bildwinkel, original = ref.bildwinkel
  hofEingabe(s, i, dt, emit)
  flight.input(i)
  ctx.time += dt
  flight.update(dt)
  const b = blick(s.hof)
  near(ctx.time, s.hof.zeit)
  // Der Werkhof bleibt bei 5°, Huttwil erreicht mit derselben Optikbewegung 2°.
  near(ref.bildwinkel, optik(original, [53, 15, 5][ref.stufe]))
  near(a.bildwinkel, optik(alt, [53, 15, 2][ref.stufe]))
  near(a.aussen88 ? b.fov : a.bildwinkel, ctx.camera.fov)
  near(local(ctx.camera.position).distanceTo(b), 0)
  near(ctx.camera.getWorldDirection(new T.Vector3()).distanceTo(vec(b.yaw, b.pitch)), 0)
  near(local(a).distanceTo(ref), 0)
  near(local(a.optik).distanceTo(ref.optik), 0)
  for (const key of [
    'waffe',
    'stufe',
    'abzug',
    'stoss',
    'sperre',
    'zielen',
    'pull',
    'aussen88',
    'waerme',
    'auto88',
    'bord',
  ])
    assert.deepEqual(a[key], ref[key], key)
  assert.equal(!!flight.hof.schwarz, !!s.hof.schwarz)
  assert.equal(a.flugschutz.vorrat, ref.flugschutz.vorrat)
  assert.equal(a.flugschutz.kuehlung, ref.flugschutz.kuehlung)
}
function frames(count, i) {
  for (let j = 0; j < count; j++) step(i)
}
function hud(render) {
  const lines = []
  // Auch Striche, Kreise, Farben und Textpositionen müssen übereinstimmen.
  const pen = new Proxy(
    {},
    {
      get(o, k) {
        return (
          o[k] ??
          ((...args) => {
            lines.push([k, ...args])
            return pen
          })
        )
      },
      set(o, k, value) {
        lines.push([k, value])
        o[k] = value
        return true
      },
    },
  )
  render(
    pen,
    () => ({ visible: false }),
    (...args) => lines.push(args),
  )
  return lines
}
function compareHud() {
  for (const [w, h, mobile] of [
    [844, 390, true],
    [1366, 768, false],
  ]) {
    ctx.mobile = mobile
    const actual = hud((c, p, t) => flight.draw(c, w, h, p, t))
    const expected = hud((c, p, t) => hofZeichen(s, c, w, h, p, t, null, mobile, ctx.options))
    if (ref.stufe === 2) {
      assert.equal(ref.bildwinkel, 5)
      assert.equal(ctx.camera.fov, 2)
      for (const line of expected) {
        if (line[1] === 'IR  5°  /  11.4×') line[1] = 'IR  2°  /  28.6×'
      }
    }
    assert.deepEqual(actual, expected)
    assert(actual.some((line) => line[0] === 'fillText' && line[1].includes(ctx.camera.fov + '°')))
  }
}
step()
compareHud()
step({ zoomCycle: true })
frames(66)
compareHud()
step({ zoomStep: 1 })
frames(66)
compareHud()
step({ zoomStep: -1 })
frames(66)
step({ dx: 0.017, dy: -0.008 })
frames(70, { aim: true, x: 1, z: 1 })
step({ optik: true, dx: 0.052, dy: 0.016, reload: true })
step({ melee: true })
step({ koppeln: true })
step({ jump: true })
frames(24, { dx: 0.006, dy: -0.001, fire: true })
assert.equal(shots.length, 0)
step({ jump: true, flare: true })
frames(80, { fire: true })
step({ fire: true, alt: true })
frames(20, { fire: true })
step()
frames(90, { fire: true })
step({ alt: true })
step({ fire: true, pressed: true })
frames(480)
const originalShots = events.filter((e) => e.type === 'shot')
assert.equal(originalShots.length, shots.length)
assert.equal(originalShots.length, triggers.length)
assert.deepEqual([...new Set(triggers.map((e) => e.acWaffe))], ['minigun', 'spreng', 'schwer'])
for (const [j, e] of originalShots.entries()) {
  assert.equal(triggers[j].acWaffe, e.acWaffe)
  assert.equal(triggers[j].id, e.id)
  assert.equal(triggers[j].air, true)
  assert.equal(triggers[j].bord, true)
  near(shots[j].p.distanceTo(e.origin), 0)
  near(shots[j].v.distanceTo(vec(e.yaw, e.pitch)), 0)
}
const names = ['camera', 'latch', 'flares']
assert.deepEqual(
  sounds.filter((name) => names.includes(name)),
  events.filter((e) => e.type === 'sound' && names.includes(e.name)).map((e) => e.name),
)
// Der Kartenwechsel verschiebt den Orbit. Ein langer Schwenk und der
// Bewegungsstick dürfen den Kurs der AC-130 danach nicht verschieben.
step({ zoomCycle: true })
frames(66)
assert.equal(a.bildwinkel, 53)
flight.focus(offset)
const anchor = a.origin.clone()
flight.input({ dy: 0.76, x: 1, z: 1 })
ctx.time += dt
flight.update(dt)
assert(Math.hypot(a.x - anchor.x, a.z - anchor.z) > 180)
assert(a.origin.equals(anchor))
for (const [n, id] of flugliste88.entries()) {
  flight.input({ flug88: n + 1 })
  ctx.time += dt
  flight.update(dt)
  if (id === 'ac') assert(a.origin.equals(anchor))
  assert.equal(flight.active, id)
  assert.equal(flight.hof.luft.art, id)
  assert.equal(flight.hof.luft.kind, id)
  assert.equal(flight.state, flight.hof.systeme[id])
}
flight.feedback('Zerstört', 2, true, 'ac')
assert.equal(flight.hof.serie.anzahl, 2)
assert(sounds.includes('hofSerie84'))
assert(!flight.hof.quittung)
flight.feedback('Zerstört', 1, true, 'blackhawk')
assert.equal(flight.hof.quittung.art, 'zerstoert')
assert(sounds.includes('hofWagen84'))
assert(sounds.includes('bord_zerstoert'))
flight.input({ use: true })
assert.equal(flight.hof.luft, null)
assert.equal(ctx.phase, 'foot')
console.log(
  'Huttwil · AC-130 und Werkhof taktgenau verglichen, 3 Zoomstufen, 3 Kaliber, Flugbahn, HUD, Ton und 7 Plattformen.',
)

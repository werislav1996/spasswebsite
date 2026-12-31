// Der Kartenpunkt verschiebt den gesamten Werkhof-Orbit genau einmal.
// Auch ein langer Schwenk bewegt nur den Sensor. Es gibt keine Flugsteuerung.
import { bordDaten, kaliber, wechsel } from '../../swiss-bord.js'
import { system, bordSchritt, luftEingabe, hofLadung } from '../../werkhof-luft.js'
import { orbit, flugkurs88 } from '../../werkhof-luftbahn.js'
import { clamp } from '../../space.js'
import { createAirspace } from './luftraum.js'

const T = globalThis.THREE
export function createGunship(ctx, center, world = createAirspace(ctx)) {
  const { camera } = ctx,
    { s, hof, emit } = world
  const a = system('ac', ctx.time)
  // 28,6× auf der grossen Karte. Der gemeinsame Sensor skaliert den
  // Schwenk schon mit dem aktuellen Bildwinkel, auch im Zoomübergang.
  a.nahwinkel = 2
  a.origin = new T.Vector3()
  a.optik = new T.Vector3()
  const ray = new T.Vector3(),
    muzzle = new T.Vector3()
  let active = false
  function focus(q) {
    active = true
    world.activate(a)
    if (!q) {
      center.x = a.x
      center.z = a.z
      world.view(0)
      return
    }
    center.x = clamp(q.x, -3194, 2794)
    center.z = clamp(q.z, -2394, 2794)
    a.x = center.x
    a.z = center.z
    a.y = q.y ?? ctx.height(a.x, a.z)
    a.origin.set(a.x, a.y, a.z)
    a.optik.copy(a.origin).add(orbit(ctx.time))
    a.kurs = flugkurs88(a, ctx.time)
    a.kreis88 = null
    world.view(0)
  }
  function leave() {
    active = false
    a.abzug = a.sperre = false
    a.stoss = 0
    world.leave(a)
  }
  function shoot() {
    const [id, , speed] = bordDaten[a.waffe],
      load = hofLadung[a.waffe]
    camera.getWorldDirection(ray)
    muzzle.copy(a.optik).addScaledVector(ray, 0.93)
    ctx.launch(muzzle, ray, {
      speed,
      damage: load.kraft,
      radius: load.radius,
      range: 1430,
      caliber: a.waffe,
      art: 'ac',
      id,
      bord: true,
    })
    a.abfeuern88 = ctx.time
    ctx.airSound?.shot('ac', { id, waffe: a.waffe })
  }
  function update(dt, connected, input = {}) {
    if (!hof.systeme.ac) return
    const i = connected ? luftEingabe(s, input, emit) : {}
    bordSchritt(s, a, i, dt, emit, () => {
      world.view(dt)
      shoot()
    })
    a.kurs = flugkurs88(a, ctx.time)
    if (connected && active) {
      center.x = a.x
      center.z = a.z
      world.view(dt)
    }
  }
  function next(index) {
    const key = index === undefined ? wechsel(a) : kaliber[index]
    if (!key || a.waffe === key) return
    a.waffe = key
    a.stoss = 0
    a.sperre = !!ctx.fire
    ctx.airSound?.cue('latch')
  }
  return {
    focus,
    leave,
    update,
    next,
    get index() {
      return kaliber.indexOf(a.waffe)
    },
    get camera() {
      return a.optik
    },
    get external() {
      return !!a.aussen88
    },
    get contacts() {
      return a.kontakte88 ?? []
    },
    get state() {
      return a
    },
    status: () =>
      a.aussen88
        ? 'Aussenansicht · Feuer gesichert'
        : (a.auto88 ? 'AUTO · ' : '') + Math.round(a.zelle88) + ' %',
  }
}

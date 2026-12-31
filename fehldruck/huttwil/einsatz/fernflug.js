// Die sechs Fernstationen teilen sich die reguläre Spieluhr. Ein Wechsel
// gibt nur den Sensor frei. Magazine, Flugbahnen und Fracht laufen weiter.
import { flugSchritt87, magazin87 } from '../../werkhof-flug87.js'
import { modus87, folge87 } from '../../werkhof-flotte87.js'
import { kreisen88, zielwahl88, aussen88, hintergrund88 } from '../../werkhof-flug88.js'
import { system, luftEingabe, predatorSchritt } from '../../werkhof-luft.js'
import { createAirspace } from './luftraum.js'
import { createCourse } from './fernflug-bahn.js'
import { createRounds } from './fernflug-munition.js'
import { flightEffects } from './fernflug-bild.js'
import { createWinch } from './fernflug-winde.js'

const T = globalThis.THREE
// Nur die Huttwiler Instanzen erhalten diese Optiken. Der Faktor bezieht
// sich auf die Bildgrösse in der Übersicht der jeweiligen Station.
const vergroesserung = { predator: 35, reaper: 35, apache: 20, a10: 12, blackhawk: 8, littlebird: 8 }
function optik(id, weit) {
  const faktor = vergroesserung[id]
  const winkel = Math.atan(Math.tan((weit * Math.PI) / 360) / faktor) * (360 / Math.PI)
  return { faktor, winkel }
}

export function createRemote(ctx, center, systems, world = createAirspace(ctx)) {
  const { s, hof, emit } = world
  const stations = new Map()
  const course = createCourse(ctx, systems),
    ammo = createRounds(ctx),
    winch = createWinch(ctx)
  const ray = new T.Vector3()
  Object.assign(s.luftraum, {
    versetzen: course.versetzen,
    rand: course.rand,
    mitte: course.mitte,
    winde: winch.begin,
    drohne: (a) => course.drone(a, true),
    erfassen,
  })
  hof.ladungen = ammo.rounds
  let current = null,
    dx = 0,
    dy = 0,
    effects
  const cue = (name) => ctx.airSound?.cue(name)

  function enter(id, point = center) {
    if (id === 'ac' || !Object.hasOwn(systems, id)) return false
    if (current) leave()
    if (!stations.has(id)) {
      const instance = system(id, ctx.time)
      Object.assign(instance, {
        optik: new T.Vector3(),
        auto88: false,
        fernoptik: optik(id, systems[id].fov),
      })
      stations.set(id, instance)
    }
    current = stations.get(id)
    world.activate(current)
    current.zoom = current.abzug = current.aussen88 = false
    if (point) focus(point)
    else {
      center.x = current.x
      center.z = current.z
    }
    world.view(0)
    if (systems[id].funk) cue(systems[id].funk)
    return true
  }
  function leave() {
    if (!current) return
    world.leave(current)
    current.gehalten = false
    current.flug = null
    current.kontakte88 = []
    current.zoom = current.abzug = current.aussen88 = false
    if (current.fach) {
      current.tonBis = current.pull = 0
      delete current.bildkurs
    }
    current = null
    dx = dy = 0
    winch.cancel()
  }
  function focus(q) {
    if (!q || !Number.isFinite(q.x + q.z)) return false
    center.x = q.x
    center.z = q.z
    if (current) {
      current.flug = null
      course.focus(current, q)
    }
    return true
  }
  function next(i) {
    const a = current
    if (!a) return
    if (a.art === 'predator') {
      if (a.flug) a.flug = null
      else if (i === undefined || i === 0 || i === 1) a.wahl = i ?? 1 - a.wahl
      a.kontakte88 = []
      course.drone(a, true)
      cue('camera')
    } else {
      const mode = i ?? folge87(a)
      if (!systems[a.art].modi[mode]) return
      a.wahl = mode
      cue('latch')
    }
    a.abzug = !!ctx.fire
  }
  function track() {
    return !!current && !current.aussen88 && zielwahl88(s, current, emit)
  }
  function auto() {
    return !!current && kreisen88(current)
  }
  function outside() {
    if (!current) return false
    cue('camera')
    return aussen88(hof, current)
  }
  function rotate(x, y) {
    dx += x * 0.0021
    dy -= y * 0.0021
  }
  function reload() {
    if (!current?.fach) return false
    const q = magazin87(current),
      m = modus87(current)
    if (m.dienst || !q.mag || q.mag === m.mag) return false
    q.mag = 0
    q.bis = ctx.time + m.laden
    cue('latch')
    return true
  }

  function erfassen(a, fire, held) {
    world.view(0)
    ctx.camera.getWorldDirection(ray)
    const hit = ctx.ordnance(a.optik, ray, 480)
    const p = hit?.point ?? a.optik.clone().addScaledVector(ray, 480)
    a.x = p.x
    a.y = p.y
    a.z = p.z
    a.entfernung = hit?.distance ?? 480
    const smoke = ctx.arsenal?.obscured?.(a.optik, p)
    const load = ctx.time + 1e-8 < a.schuss
    a.frei = +(!smoke && !load)
    a.grund = smoke
      ? 'Rauch im Sichtfeld'
      : load
        ? 'Lädt'
        : a.stoerung > ctx.time
          ? 'Datenlink gestört'
          : hit?.target
            ? hit.target.h
              ? 'Fahrzeug'
              : 'Fussgegner'
            : hit
              ? 'Einschlagpunkt'
              : 'Freier Schuss'
    if (fire && !load) {
      if (ammo.fire(a, undefined, held)) a.frei = 0
    }
  }
  function control(a, dt, input) {
    const controls = { fire: ctx.fire, aim: ctx.aim, x: ctx.move.x, z: ctx.move.y, ...input }
    controls.dx = (controls.dx || 0) + dx
    controls.dy = (controls.dy || 0) + dy
    dx = dy = 0
    if (a.art === 'predator') {
      controls.pressed ??= controls.fire && !a.gehalten
      course.shiftSensor(a, dt, controls)
    }
    const i = luftEingabe(s, controls, emit)
    if (a.fach) {
      flugSchritt87(s, a, i, dt, emit, () => {
        world.view(0)
        ammo.fire(a, modus87(a))
      })
    } else if (!a.aussen88) predatorSchritt(s, a, i, emit)
    center.x = a.x
    center.z = a.z
    world.view(dt)
  }

  function update(dt, active, input) {
    if (!active && current) leave()
    if (current) control(current, dt, input)
    const linked = current?.flug
    ammo.update(dt, linked)
    winch.update()
    if (current?.flug) world.view(0)
    hintergrund88(s, dt, emit)
    const drone = hof.systeme.predator
    if (drone && drone !== current) course.drone(drone)
    if (!ctx.renderer) render()
  }
  // Die Spieluhr läuft mit 120 Hz. Instanzpuffer und Flugmodelle werden
  // nur einmal für das nächste sichtbare Bild aktualisiert.
  function render() {
    world.models()
    if (!effects && ctx.scene && (ammo.rounds.some((q) => q.id !== 'rocket') || winch.job))
      effects = flightEffects(ctx)
    effects?.(ammo.rounds, winch.job)
  }
  function status() {
    const a = current
    if (!a) return ''
    if (a.aussen88) return 'Aussenansicht · Feuer gesichert'
    const parts = []
    if (a.art === 'predator') {
      const q = a.flug
      parts.push('Kamera ' + (a.wahl + 1))
      if (q) parts.push(q.ergebnis || (q.boost ? 'Boost ×1,8' : 'Erneut feuern · Boost'))
      else parts.push(a.schuss > ctx.time ? 'Lädt ' + (a.schuss - ctx.time).toFixed(1) + ' s' : 'Bereit')
    } else {
      const m = modus87(a),
        q = magazin87(a)
      if (!q.mag && q.bis > ctx.time) parts.push('Lädt ' + (q.bis - ctx.time).toFixed(1) + ' s')
      else parts.push(m.dienst ? 'Winde frei' : (q.mag || m.mag) + ' / ' + m.mag)
    }
    if (a.auto88) parts.push('Auto')
    if (a.kontakte88.length) parts.push('Ziel ×' + a.kontakte88.length)
    return parts.join(' · ')
  }
  return {
    enter,
    leave,
    focus,
    next,
    rotate,
    track,
    auto,
    outside,
    reload,
    update,
    render,
    status,
    draw(g, w, h) {
      if (current) world.draw(g, w, h)
    },
    get index() {
      return current?.fach ? current.wahl : 0
    },
    get camera() {
      return current?.optik
    },
    get external() {
      return !!current?.aussen88
    },
    get guided() {
      return !!current?.flug
    },
    get contacts() {
      return current?.kontakte88 ?? []
    },
  }
}

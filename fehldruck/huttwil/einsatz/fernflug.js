// Die sechs Fernstationen teilen sich die reguläre Spieluhr. Ein Wechsel
// gibt nur den Sensor frei. Magazine, Flugbahnen und Fracht laufen weiter.
import { system87, magazin87 } from '../../werkhof-flug87.js'
import { modus87, folge87 } from '../../werkhof-flotte87.js'
import { angle, clamp, dist } from '../../space.js'
import { createCourse } from './fernflug-bahn.js'
import { createRounds } from './fernflug-munition.js'
import { createRemoteModel, flightEffects, remoteSight } from './fernflug-bild.js'
import { createWinch } from './fernflug-winde.js'

const T = globalThis.THREE
const epsilon = 1e-8

export function createRemote(ctx, center, systems) {
  const stations = new Map()
  const course = createCourse(ctx, systems),
    ammo = createRounds(ctx),
    winch = createWinch(ctx)
  let current = null,
    dx = 0,
    dy = 0,
    effects
  const cue = (name) => ctx.airSound?.cue(name)

  function enter(id) {
    if (id === 'ac' || !Object.hasOwn(systems, id)) return false
    if (current) leave()
    if (!stations.has(id)) {
      const instance = id === 'predator' ? { art: id, wahl: 0, schuss: 0 } : system87(id)
      Object.assign(instance, { optik: new T.Vector3(), model: createRemoteModel(ctx, id), auto88: false })
      stations.set(id, instance)
    }
    current = stations.get(id)
    current.zoom = current.abzug = current.aussen88 = false
    course.focus(current, center)
    if (systems[id].funk) cue(systems[id].funk)
    return true
  }
  function leave() {
    if (!current) return
    current.flug = null
    current.kontakte88 = []
    current.zoom = current.abzug = current.aussen88 = false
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
      course.drone(a)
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
    const a = current
    if (!a || a.aussen88 || a.flug) return false
    const list = a.kontakte88
    if (list.length > 1 && a.art === 'reaper') list.push(list.shift())
    else a.kontakte88 = list.length ? [] : ammo.contacts(a, true)
    a.suche88 = ctx.time + 2
    cue(a.kontakte88.length ? 'hofPeiler88' : 'click')
    return !!a.kontakte88.length
  }
  function auto() {
    const a = current
    if (!a) return false
    a.auto88 = !a.auto88
    a.kreis88 = { x: a.x, z: a.z }
    a.suche88 = 0
    if (!a.auto88) a.kontakte88 = []
    cue('camera')
    return a.auto88
  }
  function outside() {
    if (!current) return false
    current.aussen88 = !current.aussen88
    cue('camera')
    return current.aussen88
  }
  function rotate(x, y) {
    const a = current
    if (!a) return
    if (a.aussen88) {
      a.schau88 = angle((a.schau88 ?? 0.82) + x * 0.003)
      a.neigung88 = clamp((a.neigung88 ?? 0.43) + y * 0.003, 0.06, 1.24)
    } else {
      dx += x
      dy += y
    }
  }
  function refill(q, m) {
    if (!q.mag && q.bis <= ctx.time + epsilon) {
      q.mag = m.mag
      cue('insert')
    }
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

  function trigger(a, dt) {
    const now = ctx.time,
      held = a.abzug,
      pulse = ctx.fire && !held
    a.abzug = !!ctx.fire && !ctx.tap
    if (a.art === 'predator') {
      ammo.predatorFire(a, !a.aussen88 && pulse)
      return
    }
    const m = modus87(a),
      q = magazin87(a)
    refill(q, m)
    if (a.aussen88 || !(pulse || (m.auto && ctx.fire)) || q.bis > now + epsilon) return
    if (m.dienst) {
      if (winch.begin(a, m)) {
        q.mag = 0
        q.bis = now + m.laden
      }
      return
    }
    if (a.art === 'blackhawk' && !(now < a.tuerBis)) {
      cue('hofTuere88')
      a.tuerBis = now + 0.47
    }
    if (a.art === 'a10' && m.auto && !(now < a.gauBis)) {
      cue('hofGAU87')
      a.gauBis = now + 0.42
    }
    // Der nächste Schusstakt hängt nicht von der Bildrate ab. Ein neuer
    // Druck holt keine Salve aus einer früheren Verbindung nach.
    let shotTime = held && m.auto ? Math.max(q.bis, now - dt + 1e-6) : now
    do {
      ammo.fire(a, m)
      a.pull = m.auto ? 0.52 : 1
      shotTime += m.takt
      q.mag--
      q.bis = q.mag ? shotTime : now + m.laden
    } while (m.auto && q.mag && q.bis <= now + epsilon)
  }

  function control(a, dt) {
    const { x, y } = ctx.move
    a.zoom = !!ctx.aim
    a.pull = Math.max(0, (a.pull || 0) - dt * 4.5)
    if (
      a.flug?.ende != null &&
      (ctx.time - a.flug.ende >= 0.62 || (ctx.fire && !a.abzug && ctx.time >= a.schuss))
    ) {
      a.flug = null
      cue('camera')
    }
    if (dx || dy || x || y) {
      a.kontakte88 = []
      a.kreis88 = null
      a.suche88 = ctx.time + 1.2
    }
    ammo.follow(a)
    course.move(a, dt, x, y)
    course.aim(a, dt, dx, dy)
    course.view(a)
    dx = dy = 0
    center.x = a.x
    center.z = a.z
    trigger(a, dt)
  }

  function update(dt, active) {
    if (!active && current) leave()
    if (current) control(current, dt)
    const linked = current?.flug
    ammo.update(dt, linked)
    winch.update()
    if (current?.flug) course.view(current)
    for (const a of stations.values()) {
      if (a !== current && (a.art === 'a10' || a.art === 'reaper' || a.art === 'predator'))
        course.move(a, dt, 0, 0)
      const near = dist(a.optik, ctx.camera.position) < 760
      const show = near && (a !== current || a.aussen88 || (a.flug && a.optik.distanceTo(a.flug.pos) > 9))
      a.model.draw(a, show, clamp(1 - (ctx.time - (a.abfeuern88 ?? -1)) * 6))
    }
    if (!effects && ctx.scene && (ammo.rounds.length || winch.job)) effects = flightEffects(ctx)
    effects?.(ammo.rounds, current?.aussen88 ? null : linked, winch.job)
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
    status,
    draw(g, w, h, thermal) {
      if (current && !current.aussen88) remoteSight(ctx, current, g, w, h, thermal, ammo.rounds)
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

// Sensoren der Werkhof-Stationen. Die Schaltwinkel und die Linsen stammen
// aus dem Original, Bodenhöhe, Horizont und Anflugraum aus der Huttwil-Welt.
import { clamp, dist, face } from '../../space.js'
import { sensor } from '../../werkhof-luftbahn.js'
import { anpeilen88 } from '../../werkhof-flug88.js'

const { sin, cos, hypot, max, min, abs, exp } = Math
const T = globalThis.THREE
const X = (x) => clamp(x, -3194, 2794),
  Z = (z) => clamp(z, -2394, 2794)
const ease = (x, y, step) => x + clamp(y - x, -step, step)
const low = (id) => id === 'a10' || id === 'littlebird'

export function createCourse(ctx, systems) {
  function surface(x, z) {
    return max(ctx.height(x, z), ctx.netz.flaeche(x, z)?.y ?? -Infinity)
  }
  function top(x, z, r) {
    return ctx.vehicles.space?.obstacle(x, z, r) ?? surface(x, z)
  }
  function setMark(a, p) {
    const x = X(p.x),
      z = Z(p.z)
    anpeilen88(a, { x, z, y: p.y ?? surface(x, z) })
  }

  function drone(a, center = false) {
    // Zwei unabhängige Anflugseiten relativ zum gewählten Kartenpunkt.
    const p = sensor(a.wahl, ctx.time),
      n = sensor(a.wahl, ctx.time + 0.03)
    const x = X(a.origin.x + p.x),
      z = Z(a.origin.z + p.z)
    a.optik.set(x, max(top(x, z, 4) + 12, a.origin.y + p.y), z)
    a.kurs = face(p, n)
    if (center && !a.flug) anpeilen88(a, a)
  }

  function focus(a, point) {
    const id = a.art,
      b = a.optik
    const x = X(point.x),
      z = Z(point.z)
    const y = point.y ?? surface(x, z)
    a.kontakte88 = []
    a.kreis88 = null
    a.suche88 = ctx.time + 0.2
    a.vx88 = a.vz88 = a.bank = a.tempo = 0
    delete a.bildkurs
    a.sondiert88 = 0
    if (id === 'predator') {
      a.origin = new T.Vector3(x, y, z)
      Object.assign(a, { x, y, z })
      drone(a)
    } else {
      const jet = id === 'a10'
      b.x = X(x + (jet ? -90 : 0))
      b.z = Z(z + (jet ? 15 : id === 'blackhawk' ? 17 : id === 'littlebird' ? 24 : 39))
      b.y = max(top(b.x, b.z, 8) + 12, y + systems[id].hoehe)
      a.kurs = face(b, { x, z })
    }
    setMark(a, { x, y, z })
  }

  function altitude(a, dt, vx, vz) {
    const b = a.optik,
      jet = a.art === 'a10',
      lowPass = low(a.art)
    const radius = jet ? 8 : a.art === 'littlebird' ? 4 : 7
    const safe = top(b.x, b.z, radius) + (jet ? 6 : 3)
    if (!(ctx.time < a.sondiert88)) {
      let ceiling = safe - (jet ? 6 : 3)
      for (const t of [0.46, 1]) {
        const x = X(b.x + vx * t * 1.32),
          z = Z(b.z + vz * t * 1.32)
        ceiling = max(ceiling, top(x, z, radius))
      }
      const minimum = lowPass ? (jet ? 22 : 9) + min(4, hypot(vx, vz) * 0.09) : 10
      a.tiefe88 = max(ceiling + minimum, lowPass ? -Infinity : ctx.height(b.x, b.z) + systems[a.art].hoehe)
      a.sondiert88 = ctx.time + 0.15
    }
    const desired = max(a.tiefe88 + (a.auto88 ? sin(ctx.time * 0.76) * 3 : 0), a.y + 3, safe + 3)
    b.y = ease(b.y, b.y + (desired - b.y) * (1 - exp(-5 * dt)), dt * (jet ? 21 : lowPass ? 17 : 9))
    return b.y >= safe
  }

  function shiftSensor(a, dt, x, z) {
    const f = systems.predator
    if (!a.flug && (x || z)) {
      const d = (dt * f.tempo) / (a.zoom ? 3 : 1),
        u = a.yaw
      const dx = (cos(u) * x + sin(u) * z) * d,
        dz = (sin(u) * x - cos(u) * z) * d
      a.origin.x = X(a.origin.x + dx)
      a.origin.z = Z(a.origin.z + dz)
      a.origin.y = surface(a.origin.x, a.origin.z)
      setMark(a, { x: a.x + dx, z: a.z + dz })
    }
    drone(a, x || z)
  }

  // Der Werkhof berechnet Geschwindigkeit, Lenkung und Kamerarollwinkel.
  // Die Kartengrenzen und Hindernisse stammen aus dem Höhenmodell.
  const edge = (b) => min(b.x + 3194, 2794 - b.x, b.z + 2394, 2794 - b.z)
  function rand(b, a) {
    return max(edge(b) < 70 ? 1 : edge(b) < 90 ? 0.8 : 0, dist(b, a) / 400)
  }
  function mitte(b, a) {
    return edge(b) < 70 ? { x: 0, z: 0 } : a
  }
  function versetzen(a, dt, vx, vz, hold) {
    const b = a.optik,
      x0 = b.x,
      z0 = b.z
    b.x = X(b.x + vx * dt)
    b.z = Z(b.z + vz * dt)
    if (!altitude(a, dt, vx, vz)) {
      b.x = x0
      b.z = z0
    }
    if (hold && abs(b.x - x0) + abs(b.z - z0) > 1e-6) setMark(a, { x: a.x + b.x - x0, z: a.z + b.z - z0 })
  }
  return { focus, drone, shiftSensor, rand, mitte, versetzen }
}

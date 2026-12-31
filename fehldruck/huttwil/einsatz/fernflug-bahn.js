// Sensoren der Werkhof-Stationen. Die Schaltwinkel und die Linsen stammen
// aus dem Original, Bodenhöhe, Horizont und Anflugraum aus der Huttwil-Welt.
import { angle, clamp, dist, face } from '../../space.js'
import { blick87 } from '../../werkhof-flug87.js'
import { sensor, schwenken } from '../../werkhof-luftbahn.js'
import { anpeilen88 } from '../../werkhof-flug88.js'

const { sin, cos, hypot, atan2, max, min, abs, exp } = Math
const T = globalThis.THREE
const X = (x) => clamp(x, -3194, 2794),
  Z = (z) => clamp(z, -2394, 2794)
const ease = (x, y, step) => x + clamp(y - x, -step, step)
const low = (id) => id === 'a10' || id === 'littlebird'

export function createCourse(ctx, systems) {
  const camera = ctx.camera
  const dir = new T.Vector3()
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

  function drone(a) {
    // Zwei unabhängige Anflugseiten relativ zum gewählten Kartenpunkt.
    const p = sensor(a.wahl, ctx.time),
      n = sensor(a.wahl, ctx.time + 0.03)
    const x = X(a.origin.x + p.x),
      z = Z(a.origin.z + p.z)
    a.optik.set(x, max(top(x, z, 4) + 12, a.origin.y + p.y), z)
    a.kurs = face(p, n)
    if (!a.flug) anpeilen88(a, a)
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

  function move(a, dt, x, z) {
    const id = a.art,
      b = a.optik,
      f = systems[id]
    if (id === 'predator') {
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
      drone(a)
      return
    }
    const jet = id === 'a10'
    const automatic = (a.auto88 || id === 'reaper' || jet) && !x && !z
    const anchor = a.kreis88 || a
    const d = dist(b, anchor),
      heading = d < 0.01 ? a.kurs : face(b, anchor)
    let bank = x,
      vx,
      vz
    if (jet) {
      // Über dem markierten Ziel in die nächste Kurve gehen. Am Kartenrand
      // oder nach einem langen manuellen Anflug hat das Einlenken Vorrang.
      const edge = min(b.x + 3194, 2794 - b.x, b.z + 2394, 2794 - b.z)
      if (edge < 70 || d > 340) a.wenden = true
      else if (edge > 90 && d < 260) a.wenden = false
      const wish = edge < 70 ? face(b, { x: 0, z: 0 }) : heading
      const circle = angle(heading + atan2(29, d - 59) - a.kurs)
      const turn = a.wenden
        ? clamp(angle(wish - a.kurs) * 3, -2.7, 2.7)
        : automatic
          ? clamp(circle * 1.65, -1.35, 1.35)
          : x * 1.45
      bank = clamp(turn / 1.6, -1, 1)
      a.kurs = angle(a.kurs + dt * turn)
      a.tempo = ease(a.tempo || f.tempo, f.tempo + z * 19, dt * 13)
      vx = sin(a.kurs) * a.tempo
      vz = -cos(a.kurs) * a.tempo
    } else {
      const side = automatic ? 0.45 : x
      const forward = automatic ? clamp((d - 38) * 0.066, -0.64, 0.8) : z
      const gain = 1 - exp(-dt * 4.2)
      vx = a.vx88 += ((sin(heading) * forward + cos(heading) * side) * f.tempo - a.vx88) * gain
      vz = a.vz88 += ((-cos(heading) * forward + sin(heading) * side) * f.tempo - a.vz88) * gain
      a.tempo = hypot(vx, vz)
      bank = side
      const course = id === 'reaper' && a.tempo > 1 ? atan2(vx, -vz) : heading
      a.kurs = angle(a.kurs + clamp(angle(course - a.kurs), -dt * 2.5, dt * 2.5))
    }
    a.bank += (bank - a.bank) * (1 - exp(-4 * dt))
    const x0 = b.x,
      z0 = b.z
    b.x = X(b.x + vx * dt)
    b.z = Z(b.z + vz * dt)
    if (!altitude(a, dt, vx, vz)) {
      b.x = x0
      b.z = z0
    }
    if (!jet && !automatic && !a.kontakte88.length && abs(b.x - x0) + abs(b.z - z0) > 1e-6)
      setMark(a, { x: a.x + b.x - x0, z: a.z + b.z - z0 })
  }

  function aim(a, dt, dx, dy) {
    const b = a.optik
    const predator = a.art === 'predator'
    const prior = a.bildkurs ?? (predator ? a.yaw : blick87(a).yaw)
    if (dx || dy) {
      if (predator) {
        schwenken(a, { dx: dx * 0.0026, dy: -dy * 0.0026, aim: a.zoom })
        if (a.flug) return
        const p = min(-0.069, a.pitch)
        dir.set(sin(a.yaw) * cos(p), sin(p), -cos(a.yaw) * cos(p))
      } else {
        const view = blick87(a)
        const scale = Math.tan((view.fov * Math.PI) / 360) * 0.0041
        dir.set(dx * scale, -dy * scale, -1).normalize()
        dir.applyEuler(new T.Euler(view.pitch, -view.yaw, view.roll, 'YXZ'))
        if (dir.y > -0.069) dir.setY(-0.069).normalize()
      }
      const ray = ctx.ordnance(b, dir, 480)
      setMark(a, ray?.point ?? b.clone().addScaledVector(dir, 480))
    }
    if (!predator) {
      const { yaw, pitch } = blick87(a)
      const step = dt * 2.4 * clamp(cos(pitch) * 4)
      a.bildkurs = angle(prior + clamp(angle(yaw - prior), -step, step))
    }
  }

  function view(a) {
    const b = a.optik,
      q = a.flug
    if (a.aussen88) {
      const arm = a.art === 'littlebird' ? 12 : a.art === 'predator' ? 18 : 22
      const u = a.kurs + (a.schau88 ?? 0.82),
        tilt = a.neigung88 ?? 0.43
      dir.set(-sin(u) * cos(tilt), sin(tilt), cos(u) * cos(tilt))
      const d = clamp((ctx.trace?.(b, dir, arm + 0.6) ?? arm + 0.6) - 0.6, 1, arm)
      camera.position.copy(b).addScaledVector(dir, d)
      camera.lookAt(b)
      ctx.fov(52)
    } else if (q) {
      const ended = q.ende !== null
      camera.position.copy(q.pos)
      if (ended) camera.position.addScaledVector(q.v, -4 - clamp((ctx.time - q.ende) * 2) * 12)
      camera.rotation.set(q.pitch, -q.yaw, 0, 'YXZ')
      ctx.fov(ended ? 67 : a.zoom ? 16 : 48)
    } else {
      const v =
        a.art === 'predator' ? { yaw: a.yaw, pitch: a.pitch, roll: 0, fov: a.zoom ? 16 : 48 } : blick87(a)
      camera.position.copy(b)
      camera.rotation.set(v.pitch, -v.yaw, v.roll, 'YXZ')
      ctx.fov(v.fov)
    }
  }
  return { move, aim, view, focus, drone }
}

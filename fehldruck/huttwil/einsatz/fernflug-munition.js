// Auch ohne aktive Kamera bleiben Geschosse im selben Simulationsraum.
// Die Kollisionsabfrage erfasst immer nur den in diesem Takt geflogenen Weg.
import { angle, clamp, dist, face } from '../../space.js'
import { lenken } from '../../werkhof-luftbahn.js'
import { flugtempo } from '../../swiss-adlerauge-drohnen.js'
import { ladezeit } from '../../werkhof-luft.js'
import { hofLadung } from '../../werkhof-flotte87.js'

const T = globalThis.THREE
export const hostile = (u) => u?.hp > 0 && u.hostile !== false && !u.friendly && !u.convoy && !u.remove
const center = (u) => new T.Vector3(u.x, u.y + (u.h ? u.h * 0.52 : 1.28 - 0.37 * (u.crouch || 0)), u.z)
const predator = { ...hofLadung.predator, id: 'rocket', waffe: 'predator' }

export function createRounds(ctx) {
  const rounds = []
  const smoke = (a, b) => ctx.arsenal?.obscured?.(a, b)
  const clear = (from, to) => !smoke(from, to) && ctx.visible(from, to)
  function contacts(a, manual) {
    const found = []
    for (const u of [...ctx.infantry.units, ...ctx.vehicles.list]) {
      if (!hostile(u)) continue
      const d = dist(a, u)
      if (d <= (manual ? 21 : 65) && clear(a.optik, center(u))) found.push({ u, d })
    }
    found.sort((l, r) => l.d - r.d)
    return found.slice(0, a.art === 'reaper' ? 4 : 1).map((e) => e.u)
  }
  function follow(a) {
    const q = a.flug
    if (q && q.ende !== null) return
    a.kontakte88 = a.kontakte88.filter((u) => hostile(u) && clear(a.optik, center(u)))
    if (a.auto88 && !q && a.suche88 <= ctx.time) {
      const old = a.kontakte88[0]
      a.kontakte88 = contacts(a, false)
      if (old)
        a.kontakte88 = [old, ...a.kontakte88.filter((u) => u !== old).slice(0, a.art === 'reaper' ? 3 : 0)]
      a.suche88 = ctx.time + 0.55
    }
    const u = a.kontakte88[0]
    if (!u) return
    const p = center(u)
    if (q) {
      if (!clear(q.pos, p)) {
        a.kontakte88 = []
        return
      }
      q.sollYaw = angle(q.kurs + clamp(angle(face(q.pos, p) - q.kurs), -1.12, 1.12))
      q.sollPitch = clamp(Math.atan2(p.y - q.pos.y, dist(q.pos, p)), -1.56, -0.07)
    } else {
      a.x = p.x
      a.y = p.y
      a.z = p.z
    }
    a.kreis88 = null
    u.spotted = ctx.time + 2
  }

  function fire(a, mode = predator) {
    const v = ctx.camera.getWorldDirection(new T.Vector3())
    const pos = ctx.camera.position.clone()
    const self = a.art === 'predator'
    const far = self ? 480 : 540
    const hit = self || mode.bombe88 || mode.gelenkt ? ctx.ordnance(pos, v, far) : null
    const d = hit?.distance ?? far
    const blocked = (self || mode.gelenkt) && smoke(pos, hit?.point ?? pos.clone().addScaledVector(v, d))
    const q = {
      pos,
      v,
      id: mode.id,
      mode,
      rest: far,
      speed: mode.speed,
      ab: ctx.time,
      impact: {
        damage: mode.kraft,
        radius: mode.radius,
        id: mode.id,
        caliber: mode.waffe,
        bord: true,
        silent: true,
        source: pos.clone(),
      },
    }
    if (self) {
      if (blocked) {
        ctx.toast('Rauch im Sichtfeld')
        ctx.airSound?.cue('click')
        return false
      }
      const { yaw, pitch } = a,
        tempo = Math.max(35, d) / 3.5
      Object.assign(q, {
        predator: true,
        ende: null,
        speed: tempo,
        tempo,
        rest: tempo * 5.4,
        kurs: yaw,
        yaw,
        pitch,
        sollYaw: yaw,
        sollPitch: pitch,
        boost: false,
        losgelassen: !!ctx.tap,
      })
      a.flug = q
      a.schuss = ctx.time + ladezeit
      ctx.airSound?.cue('latch')
    } else if (mode.bombe88) {
      // Wie im Werkhof kompensiert die Optik den Fall bis zur ersten Fläche.
      q.bombe88 = v.clone().multiplyScalar(mode.speed)
      q.bombe88.y += (4.905 * Math.max(1, d)) / mode.speed
      ctx.airSound?.cue('hofAbwurf88')
    } else if (mode.gelenkt && !blocked && hostile(hit?.target)) {
      q.folge87 = hit.target
      ctx.airSound?.cue('hofLaser87')
    }
    rounds.push(q)
    ctx.airSound?.shot(a.art, mode)
    a.abfeuern88 = ctx.time
    return true
  }

  function predatorFire(a, impulse) {
    const q = a.flug
    if (!a.flug) {
      if (impulse && ctx.time + 1e-8 >= a.schuss) fire(a)
      return
    }
    if (q.ende !== null) return
    if (!ctx.fire || ctx.tap) q.losgelassen = true
    if (impulse && q.losgelassen && !q.boost) {
      q.boost = true
      q.speed = flugtempo(q)
      ctx.airSound?.cue('raketenstart')
    }
  }

  function step(q, dt, connected) {
    if (q.predator && q.ab === ctx.time) return false
    if (q.bombe88) {
      q.bombe88.y -= 4.905 * dt
      q.speed = q.bombe88.length()
      q.v.copy(q.bombe88).normalize()
      q.bombe88.y -= 4.905 * dt
    }
    const len = Math.min(dt * q.speed, q.rest)
    if (connected) {
      // lenken arbeitet auf einfachen XYZ-Daten. Das Geschoss und die
      // optische Achse zeigen anschliessend in dieselbe Richtung.
      const velocity = q.v
      lenken(q, len / q.speed)
      q.v = velocity.copy(q.v)
    }
    if (q.folge87) {
      const p = center(q.folge87)
      if (!hostile(q.folge87) || q.pos.distanceToSquared(p) < 1e-6 || !clear(q.pos, p)) q.folge87 = null
      else q.v.subVectors(p, q.pos).normalize()
    }
    const hit = ctx.ordnance(q.pos, q.v, len)
    const to = hit?.point ?? q.pos.clone().addScaledVector(q.v, len)
    ctx.infantry.suppress?.(q.pos, to, q.impact, hit?.target)
    const lost = q.predator && smoke(q.pos, to)
    q.rest = Math.max(0, q.rest - (hit?.distance ?? len))
    q.pos.copy(to)
    if (!hit && !lost && q.rest > 1e-8) return false
    q.ende = ctx.time
    q.ergebnis = lost ? 'Sicht verloren' : !hit ? 'Verfehlt' : hit.target ? 'Treffer' : 'Einschlag'
    if (!lost && hit) {
      ctx.impact(q.pos, q.v, q.impact, hit)
      ctx.airSound?.impact(q.mode.waffe)
    }
    return true
  }
  function update(dt, linked) {
    for (let i = rounds.length - 1; i >= 0; i--)
      if (step(rounds[i], dt, rounds[i] === linked)) rounds.splice(i, 1)
  }
  return { rounds, contacts, follow, fire, predatorFire, update }
}

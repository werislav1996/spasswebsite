import { toss } from '../../combat.js'
import { angle, eyes, face, len, vec } from '../../space.js'
import { current, resetTrigger } from '../../weapons.js'
import { schild53 } from '../../platte53.js'

const punkt = (q) => new THREE.Vector3().copy(q)

// In der offenen Welt entscheidet die KI über Deckung und Reaktion. Die
// Handpose, das Auslösefenster und die Flugrichtung bleiben dieselben.
export function handgriffe(ctx, s, emit) {
  function nahkampf(force, duration) {
    if (s.pose) return
    s.pose = { id: 'punch', start: s.t, duration, force }
    resetTrigger(s.w)
  }
  function treffen(force) {
    const p = s.p,
      from = punkt(eyes(p))
    emit({ type: 'sound', name: 'punch' })
    for (const u of s.enemies) {
      if (u.hp <= 0 || len(p, u) >= 2.65 || Math.abs(angle(face(p, u) - p.yaw)) >= 1.02) continue
      const ziel = punkt(u)
      ziel.y++
      if (!ctx.visible(from, ziel)) continue
      const dir = punkt(vec(face(p, u)))
      ctx.impact(
        ziel,
        dir,
        { id: 'punch', source: from, damage: 33 * force, radius: 0, silent: true },
        { target: u, system: ctx.infantry, zone: 'chest' },
      )
      u.stunnedUntil = Math.max(u.stunnedUntil || 0, ctx.time + 0.6)
      u.impulse = { x: dir.x, z: dir.z, speed: 6.12 * force }
      break
    }
  }
  function tick(i) {
    const w = s.w,
      g = current(w),
      pose = s.pose
    if (pose) {
      const fortschritt = (s.t - pose.start) / pose.duration
      if (pose.id === 'throw' && !pose.released && fortschritt >= 0.49) {
        pose.released = true
        toss(s, 'grenade', pose.high, emit)
      }
      if (pose.id === 'punch' && !pose.struck && fortschritt >= 0.34) {
        pose.struck = true
        treffen(pose.force)
      }
      if (fortschritt >= 1) s.pose = null
    }
    if (s.pose || w.install || ctx.arsenal.remote || ctx.lift || ctx.haken.fahrt || i.inputLocked || i.use)
      return
    if (i.grenade && w.grenades > 0) {
      w.grenades--
      s.pose = { start: s.t, id: 'throw', item: 'grenade', duration: 0.49, high: !i.aim }
      resetTrigger(w)
      ctx.dirty()
    } else if (i.melee)
      nahkampf(schild53(w) || (g.id === 'shield' && g.alt && !g.abgestellt138) ? 2.25 : 1, 0.38)
  }
  return { tick, nahkampf }
}

// Für handgeworfene Granaten liefern der Terrainstrahl und Gebäudekontakt
// die Abprallfläche. Die Zündzeit läuft bei Waffenwechsel und im Fahrzeug weiter.
export function granate(ctx, s, q, dt, emit) {
  if (s.t - q.born <= 0) return true
  const from = punkt(q)
  if (s.t - q.born > 2.12) {
    from.y += 0.23
    emit({ type: 'sound', name: 'explode', pos: from })
    ctx.impact(from, new THREE.Vector3(0, -1, 0), {
      id: 'grenade',
      damage: 220,
      splashDamage: 220,
      radius: 6,
      silent: true,
      source: from,
    })
    const d = len(q, s.p)
    if (d < 5 && ctx.visible(from, punkt(eyes(s.p))))
      ctx.hitPlayer?.(Math.round(75 - 13 * d), 'Handgranate', from)
    return false
  }
  q.vy -= 15 * dt
  const dir = new THREE.Vector3(q.vx, q.vy, q.vz)
  const l = dir.length() * dt
  if (!l) return true
  dir.normalize()
  const hit = ctx.ordnance(from, dir, l)
  const at = hit?.point ?? from.clone().addScaledVector(dir, l)
  const boden = s.schwer142.fuss?.floorAt(at.x, at.z, q.y) ?? ctx.height(at.x, at.z)
  if (hit || at.y <= boden + 0.06) {
    if (q.bounces < 2) {
      ++q.bounces
      emit({ type: 'sound', name: 'bounce', pos: from })
    }
    if (hit?.target || at.y > boden + 0.1) {
      q.vx *= -0.32
      q.vz *= -0.32
    } else {
      q.vy = q.bounces >= 2 ? 0 : Math.abs(q.vy) * 0.43
      q.vx *= 0.62
      q.vz *= 0.62
    }
  } else Object.assign(q, at)
  return true
}

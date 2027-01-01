// Der Laufcode der Kampagne benötigt nur Begehbarkeit und Boden unter dem
// Spieler. Das Dachnetz und die Treppen bleiben die Autorität für die Höhe.
import { locomotion } from '../../mission.js'
import { sprungEingabe } from '../../lauf.js'
import { worldInput, zeitanteile, resetFocus } from '../../fokus.js'
import { angle, clamp, dist, eyes, face, overlaps, vec } from '../../space.js'
import { bewegung136 } from '../../mechanik136.js'
import { bewegung138 } from '../../technik138.js'
import { blickfeld } from '../../blick.js'
import { breath, weaponKick } from '../../weapons.js'
import { liftFahrt } from '../westlift.js'

export function umgebung(ctx, s) {
  const { player: p, floor, netz, haken } = ctx
  function floorAt(x, z, y) {
    if (ctx.zug) {
      if (x === p.x && z === p.z) return ctx.zug.ort(ctx.zug.stand.s, ctx.zug.stand.x).y
      const deck = ctx.zug.boden(x, z)
      if (deck !== undefined) return deck
    }
    if (x === p.x && z === p.z) return floor.stand(p)
    const dach = netz?.stand(x, z)
    if (dach && (p.dachY !== undefined || Math.abs(dach.y - y) < 0.62)) return dach.y
    return floor.stand({ x, z, unten: p.unten, ebene: p.ebene })
  }
  function frei(x, z) {
    if (ctx.zug) return ctx.zug.boden(x, z) !== undefined
    if (p.dachY !== undefined) return !!netz?.stand(x, z)
    return floor.valid(x, z, p.unten, p.ebene)
  }
  function sperre(x, y, z, r, h) {
    if (s.schaum142?.some((b) => b.bis > s.t && overlaps(b, x, y, z, r, h))) return true
    const schild = s.schild138
    if (!schild || y >= schild.y + 1.32 || y + h <= schild.y) return false
    const dx = x - schild.x,
      dz = z - schild.z,
      c = Math.cos(schild.yaw),
      sn = Math.sin(schild.yaw)
    return (
      Math.abs(dx * c + dz * sn) < (schild.breit142 ? 1.06 : 0.58) + r &&
      Math.abs(dx * sn - dz * c) < 0.045 + r
    )
  }
  function stand(x, y, z, r, h) {
    if (!frei(x, z) || ctx.vehicles?.contains?.(x, z, r) || sperre(x, y, z, r, h)) return false
    const f = floorAt(x, z, y)
    if (!Number.isFinite(f) || f > y + 0.39) return false
    // Bei einem Sprung nur die tatsächliche Zimmerdecke berücksichtigen.
    // Ein höheres Stockwerk bleibt durch Boden und Decke getrennt.
    if ((p.unten || p.ebene !== undefined) && y + h > f + 1.85) {
      const a = { x, y: f + 0.1, z }
      if (!ctx.visible(a, { x, y: y + h, z })) return false
    }
    return true
  }
  function move(q, dx, dz, r) {
    if ((!dx && !dz) || sperre(q.x + dx, q.y, q.z + dz, r, q.crouch ? 1.1 : 1.76)) return
    if (ctx.zug && q === p) return ctx.zug.gehen(p, dx, dz)
    if (q.dachY !== undefined) return haken.gehen(q, dx, dz)
    if (ctx.vehicles?.contains?.(q.x + dx, q.z + dz, r) && !ctx.vehicles.contains(q.x, q.z, r)) return
    floor.walk(q, dx, dz)
  }
  function noise(radius) {
    for (const u of ctx.infantry?.units ?? []) {
      if (u.hp <= 0 || dist(u, p) > radius || Math.abs(u.y - p.y) > 2.5) continue
      u.alert = Math.max(u.alert || 0, ctx.time + 4)
      if (!u.see) {
        u.target = { x: p.x, y: p.y, z: p.z }
        u.choose = ctx.time + 1.2
      }
    }
  }
  function bump(u) {
    if (
      u.hp <= 0 ||
      u.bumpAt > ctx.time - 1.2 ||
      Math.abs(p.y - u.y) > 0.87 ||
      !ctx.visible(eyes(p), eyes(u))
    )
      return false
    u.bumpAt = ctx.time
    u.stunnedUntil = Math.max(u.stunnedUntil || 0, ctx.time + 0.51)
    u.impulse = { ...vec(face(p, u)), speed: 3.7 }
    noise(10)
    if (!ctx.muted) ctx.fehlAudio?.play('punch', u)
    return true
  }
  return {
    move,
    inside: (x, z) => floor?.inside?.(x, z) ?? true,
    floorAt,
    stand,
    noise,
    bump,
    ground: (q) => (ctx.zug || q.dachY !== undefined ? 'metal' : q.ebene !== undefined ? 'wood' : 'concrete'),
  }
}

export function createFoot(ctx) {
  const { player: p, arsenal, camera: cam } = ctx
  const s = arsenal.state
  function emit(e) {
    if (e.type === 'hint') ctx.toast(e.text)
    if (e.type === 'focusStart') {
      ctx.strip?.reset()
      if (!ctx.muted) ctx.fehlAudio?.play(e.type)
    }
    if (e.type === 'mechanic') arsenal.emit(e)
    if (!ctx.muted && e.type === 'sound') ctx.fehlAudio?.play(e.name, e.pos, e.detail)
  }
  function reset() {
    Object.assign(p, {
      eye: 1.65,
      eyeHeight: 1.65,
      crouch: false,
      speed: 0,
      step: 0,
      lean: 0,
      ground: true,
      vy: 0,
      motion: null,
      sprinting: false,
      recover: 0,
      bumpUntil: 0,
    })
    s.pose = s.transit = null
    delete s.fahrt138
    resetFocus(s)
    arsenal.reset()
  }
  function move(i, dt) {
    if (ctx.phase !== 'foot' || !dt) return
    const real = dt / arsenal.timeScale
    const { slowPress, slow, focusEnabled, inputLocked, use } = i
    const blocked = !!(ctx.lift || ctx.haken.fahrt || arsenal.remote)
    // Die offene Welt skaliert bereits den Zeitschritt. Die Impulse werden
    // einmal von arsenal.input konsumiert, auch bei laufender Fokuszeit.
    worldInput(s, { slowPress, slow, focusEnabled, inputLocked, use, blocked }, real, emit)
    const delta = zeitanteile(s, real, true).move
    s.uiTime = (s.uiTime ?? s.t) + real
    s.moveTime = Math.max(s.moveTime ?? 0, s.t) + delta
    for (const k of ['recover', 'bumpUntil']) if (p[k] > s.t) p[k] = Math.max(s.t + dt, p[k] + dt - delta)
    if (arsenal.remote) return
    p.yaw = angle(p.yaw + (i.dx || 0))
    p.pitch = clamp(p.pitch + (i.dy || 0), -1.47, 1.47)
    if (ctx.lift || ctx.haken.fahrt) {
      if (ctx.lift) {
        const shot = liftFahrt(ctx.lift.start, (ctx.lift.t += dt))
        for (const key of ['x', 'z', 'yaw', 'pitch', 'unten', 'y']) p[key] = shot[key]
        ctx.model.westLift(shot.y, shot.low, shot.high)
        if (shot.fertig) ctx.lift = null
      } else {
        ctx.haken.schritt(delta)
        p.y = ctx.floor.stand(p)
      }
      p.motion = s.transit = null
      p.vy = p.lean = p.speed = 0
      p.ground = !ctx.haken.fahrt
      return
    }
    let act = bewegung136(s, sprungEingabe(s, i), delta, emit)
    if (s.fahrt138) act = bewegung138(s, act, delta, emit)
    else locomotion(s, act, delta, emit)
    // Abfangbare Eingaben sind nach dem Lösen des Seils oder einem Hieb
    // verbraucht und dürfen kein zweites Mal eine Waffenaktion auslösen.
    arsenal.input(act)
    if (p.dachY !== undefined && !ctx.haken.fahrt) {
      const roof = ctx.netz.stand(p.x, p.z)
      if (roof) p.dachY = roof.y
    }
    p.eyeHeight = p.eye
    if (act.aim && act.assist && !act.inputLocked) {
      const eye = eyes(p)
      let best = 0.092
      let correction
      for (const u of ctx.infantry?.units ?? []) {
        if (u.hp <= 0 || dist(p, u) > 25) continue
        const q = { x: u.x, y: u.y + 1.32, z: u.z }
        const yaw = angle(face(p, q) - p.yaw),
          pitch = Math.atan2(q.y - eye.y, dist(p, q)) - p.pitch
        const rank = Math.hypot(yaw, pitch)
        if (rank < best && ctx.visible(eye, q)) {
          best = rank
          correction = { yaw, pitch }
        }
      }
      if (correction) {
        p.yaw += correction.yaw * dt * 4 * act.assist
        p.pitch += correction.pitch * dt * 4 * act.assist
      }
    }
  }
  function camera() {
    if (ctx.phase !== 'foot' || arsenal.currentCamera()) return
    const options = ctx.options || {}
    const kick = weaponKick(s, options.impulse, options.motion),
      drift = breath(s)
    cam.position.copy(eyes(p))
    cam.rotation.set(p.pitch + kick + drift.pitch, -p.yaw - drift.yaw, 0, 'YXZ')
    ctx.controls?.frame?.(kick, drift, cam.rotation.x)
    ctx.fov(blickfeld(s.w, cam.aspect, options.fov))
  }
  return { move, camera, reset }
}

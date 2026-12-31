import { add, vec, len } from '../../space.js'
import { flightItem, flightProfiles, launchBolt, profilImFlug } from '../../flugbahn.js'
import { gyroTempo, gyroWeg, gyroFaktor } from '../../arsenal112-mechanik.js'
import { abprall136, kurs136 } from '../../spezial136.js'
import { abflug120 } from '../../spezial120.js'
import { lenken } from '../../schwer.js'
import { flugzeit } from '../../wurfbogen.js'

const V = (point) => new THREE.Vector3().copy(point)
const farbe = (q) =>
  ['javelin', 'tvrocket', 'rocket', 'quad', 'mortar', 'piat'].includes(q.item) ? 'tank' : 'rifle'

// Die Huttwiler Dächer bestehen aus geneigten Dreiecken und die Strasse
// folgt einem Höhenraster. Zwei kurze Nachbarstrahlen bestimmen die Normale
// der tatsächlich getroffenen Fläche statt einer angenommenen Hausachse.
function normale(ctx, p, v) {
  const a = V(p).addScaledVector(v, -0.22)
  const r = Math.abs(v.y) > 0.96 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-v.z, 0, v.x).normalize()
  const up = V(r).cross(v)
  function probe(axis) {
    for (const side of [1, -1]) {
      const b = V(a).addScaledVector(axis, side * 0.17)
      const t = ctx.trace(b, v, 0.95)
      if (t < 0.95 && t > 0.015) return b.addScaledVector(v, t).sub(p).multiplyScalar(side).normalize()
    }
  }
  const x = probe(r),
    y = probe(up)
  const n = x && y ? x.cross(y).normalize() : new THREE.Vector3(0, 1, 0)
  if (n.dot(v) > 0) n.negate()
  return n
}

export function gestuetzt(ctx, s, kontakt, emit) {
  function launch(e, from, dir, range) {
    if (!flightItem(e.id)) return false
    const to = from.clone().addScaledVector(dir, range)
    if (e.id === 'javelin') {
      const hit = ctx.ordnance(from, dir, range)
      if (hit) to.copy(hit.point)
    }
    const shot = { ...e, range }
    if (!launchBolt(s, shot, from, to)) return false
    const q = s.projectiles.at(-1)
    if (e.id === 'intervention') {
      // Das Originalprofil gehört zum 188-m-Hof. Für Huttwil die
      // Flugzeit auf die Kartenweite umrechnen. Das Visier kompensiert
      // ausschliesslich die Fallhöhe entlang des gemessenen Strahls.
      const profil = flightProfiles.intervention
      const speed = (profil.speed * range) / profil.maxRange
      const messung = s.w.null136 ?? (s.w.aim > 0.9 ? ctx.ordnance(from, dir, range)?.distance : 0)
      const zeit = (messung || 0) / speed
      q.vx = dir.x * speed
      q.vy = dir.y * speed + profil.gravity * zeit * 0.5
      q.vz = dir.z * speed
      q.korrektur136 = messung ?? 0
    }
    if (e.zuendweg > 0) q.range = Math.min(q.range, e.zuendweg)
    return true
  }
  function segment(q, dt, preview) {
    if (q.item === 'javelin' || q.item === 'intervention') kurs136(s, q, dt, emit)
    if (q.item === 'quad') lenken(s, q, dt)
    q.age += dt
    const gravity = profilImFlug(q).gravity
    const direction = new THREE.Vector3(q.vx, q.vy - gravity * dt * 0.5, q.vz)
    let length = direction.length() * dt
    const dir = direction.normalize()
    if (q.item === 'gyrojet') {
      length = gyroWeg(q.age) - gyroWeg(q.age - dt)
      const speed = gyroTempo(q.age)
      q.vx = dir.x * speed
      q.vy = dir.y * speed
      q.vz = dir.z * speed
    }
    q.vy -= gravity * dt
    const from = V(q),
      range = Math.min(q.range, length, q.ende136 ? len(q, q.ende136) : Infinity)
    const hit = ctx.ordnance(from, dir, range)
    const point = hit?.point ?? from.clone().addScaledVector(dir, range)
    Object.assign(q, point)
    q.range -= hit?.distance ?? range
    const end =
      q.range < 0.001 ||
      q.age > (q.item === 'mortar' ? flugzeit : 8) ||
      (q.ende136 && len(q, q.ende136) < 0.09)
    const live = q.item === 'tvrocket' && !q.frei
    if (!preview && !live && q.serial !== s.kamera136 && q.item !== 'tomahawk')
      ctx.fx(from, point, farbe(q), true)
    if (hit && !hit.target && q.prall136) {
      const n = normale(ctx, point, dir)
      if (abprall136(q, { body: { mat: 'stone' }, at: point }, dir, n)) {
        if (!preview) emit({ type: 'mechanic', id: 'billard', action: 'prall', time: s.t, hand: 'R' })
        return true
      }
    }
    if (!hit && !end) return true
    if (
      !preview &&
      (hit ||
        ['mortar', 'javelin', 'tvrocket', 'quad', 'rocket', 'billard', 'xm25', 'sticky'].includes(q.item))
    ) {
      const e = { ...q, id: q.item }
      if (e.id === 'compound' && e.load === 'normal') e.damage *= 0.37 + 0.63 * (e.zug ?? 1)
      if (e.id === 'gyrojet') e.damage *= gyroFaktor(len(e.origin, point))
      kontakt(e, point, dir, hit, true)
    }
    return false
  }
  function update(dt) {
    for (let i = s.projectiles.length - 1; i >= 0; i--) {
      if (!segment(s.projectiles[i], dt, false)) s.projectiles.splice(i, 1)
    }
    const b = s.beil136
    if (!b) return
    if (!b.ruht) {
      const dir = new THREE.Vector3(b.vx, b.vy - dt * 4.905, b.vz)
      const weg = dir.length() * dt
      dir.normalize()
      const hit = ctx.ordnance(V(b), dir, weg)
      b.vy -= dt * 9.81
      Object.assign(b, hit?.point ?? add(b, dir, weg))
      if (hit) {
        b.ruht = true
        kontakt({ id: 'tomahawk', damage: 125, load: 'normal' }, hit.point, dir, hit, true)
      }
    }
    if (b.bis <= s.t || (b.ruht && len(b, s.p) < 2.2)) {
      const g = s.w.slots.find((g) => g.id === 'tomahawk')
      if (g) g.beil136 = true
      delete s.beil136
    }
  }
  // Vorschau und Spiel teilen Fall, Austrittsrichtung und Kontakt.
  let cache
  function preview() {
    const g = s.w.slots[s.w.slot],
      id = g.id
    if (!['mortar', 'billard'].includes(id) || s.w.aim < 0.42 || !g.mag || s.w.reload) return null
    if (cache?.id === id && cache.until > s.t) return cache.points
    const start = V(s.p)
    start.y += s.p.eye
    const { yaw, pitch } = id === 'mortar' ? abflug120(s, start) : s.p
    const f = flightProfiles[id],
      v = vec(yaw, pitch)
    const q = {
      ...start,
      item: id,
      range: f.maxRange,
      age: 0,
      prall136: id === 'billard' && !s.w.direkt136,
      vx: f.speed * v.x,
      vy: f.speed * v.y,
      vz: f.speed * v.z,
    }
    const points = [start]
    for (let j = 0; j < 92; j++) {
      const bounce = q.prall136
      const more = segment(q, 0.045, true)
      points.push(Object.assign(V(q), { bounce: bounce && !q.prall136 }))
      if (!more) break
    }
    cache = { points, id, until: s.t + 0.09 }
    return points
  }
  return { launch, update, preview }
}

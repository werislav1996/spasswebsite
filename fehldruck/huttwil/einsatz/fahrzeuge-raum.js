// Bewegungsraum des Fuhrparks. Alle Höhen sind Weltkoordinaten.
// Die Strassenachsen stammen aus derselben Vermessung wie der Ortsplan.
const { hypot, cos, sin, min, max, abs, atan2, ceil, floor } = Math
export const dist = (a, b) => hypot(a.x - b.x, a.z - b.z)
export const angle = (a) => atan2(sin(a), cos(a))
export const clamp = (x, a, b) => max(a, min(b, x))
export const forward = (a, yaw, d, side = 0) => ({
  x: a.x + sin(yaw) * d + cos(yaw) * side,
  z: a.z - cos(yaw) * d + sin(yaw) * side,
})
const course = (a, b) => atan2(b.x - a.x, a.z - b.z)
const bad = new Set(['water', 'forest', 'rail'])
const road = new Set(['road', 'apron', 'parking', 'paved', 'drive', 'bus', 'yard', 'parkfeld'])

// Höhe der Dach- und Kronenkanten in Zellen. Keine Suche über alle
// Gebäude pro Bild. Überhänge und Bäume haben einen Sicherheitsabstand.
function hindernisse({ buildings = [], trees = [], ways }) {
  const cells = new Map()
  const key = (x, z) => x * 1024 + z
  function mark(x, z, xe, ze, y, baum) {
    const v = { x, z, xe, ze, y, baum }
    for (let i = floor(x / 20); i <= floor(xe / 20); i++)
      for (let j = floor(z / 20); j <= floor(ze / 20); j++) {
        const id = key(i, j)
        if (!cells.has(id)) cells.set(id, [])
        cells.get(id).push(v)
      }
  }
  for (const b of buildings) {
    let x = Infinity,
      z = Infinity,
      xe = -Infinity,
      ze = -Infinity,
      y = -Infinity
    for (const a of [b.walls, b.roofs]) {
      if (!a) continue
      for (let i = 0; i < a.length; i += 3) {
        x = min(x, a[i])
        xe = max(xe, a[i])
        z = min(z, a[i + 2])
        ze = max(ze, a[i + 2])
        y = max(y, a[i + 1])
      }
    }
    if (y > -Infinity) mark(x, z, xe, ze, y, false)
  }
  function crown([e, s, h]) {
    const x = e / 4,
      z = s / 4
    if (h < 12 || h > 168) return
    const r = clamp(h * 0.045, 0.7, 3.6)
    mark(x - r, z - r, x + r, z + r, h / 4, true)
  }
  trees.forEach(crown)
  ways?.land?.crowns?.forEach(crown)
  return function highest(x, z, r, ground) {
    let height = ground
    for (let i = floor((x - r) / 20); i <= floor((x + r) / 20); i++)
      for (let j = floor((z - r) / 20); j <= floor((z + r) / 20); j++) {
        const list = cells.get(key(i, j))
        if (!list) continue
        for (const b of list)
          if (x >= b.x - r && x <= b.xe + r && z >= b.z - r && z <= b.ze + r)
            height = max(height, b.baum ? ground + b.y : b.y)
      }
    return height
  }
}

function axes(streets) {
  const tracks = []
  for (const { lines } of streets ?? [])
    for (const line of lines) {
      const points = []
      let carry = 0
      for (let j = 0; j < line.length - 2; j += 2) {
        const x = line[j],
          z = line[j + 1],
          dx = line[j + 2] - x,
          dz = line[j + 3] - z,
          d = hypot(dx, dz)
        if (d < 0.01) continue
        for (; carry < d; carry += 3)
          points.push({ x: x + (dx * carry) / d, z: z + (dz * carry) / d, yaw: atan2(dx, -dz) })
        carry -= d
      }
      if (points.length >= 5) tracks.push(points)
    }
  return tracks
}

export function verkehrsraum(ctx, occupied) {
  const { height, floor: world, model } = ctx
  const cover = (x, z) => model.ways?.cover?.(x, z)
  const highest = hindernisse(model)
  const roads = axes(model.ways?.land?.streets)
  function obstacle(x, z, r = 0) {
    const ground = height(x, z)
    return max(highest(x, z, r, ground), cover(x, z) === 'forest' ? ground + 19 : ground)
  }
  function clear(x, z, r = 0.44) {
    return world.inside(x, z) && !world.occupied(x, z, r) && !bad.has(cover(x, z)) && !occupied(x, z, r)
  }
  function place(source, ok, r0 = 2, maxdist = 96, step = 2) {
    for (let r = r0; r <= maxdist; r += step) {
      const n = max(8, ceil((5.8 * r) / step))
      for (let j = 0; j < n; j++) {
        const yaw = (j * 2 * Math.PI) / n + r * 0.33
        const q = forward(source, yaw, r)
        if (ok(q.x, q.z, yaw)) return { ...q, yaw, y: height(q.x, q.z) }
      }
    }
    return null
  }
  // Uneven terrain is allowed at modest grade. Requires two usable side
  // doors, a continuous road section and a turning envelope for the body.
  function fits(x, z, yaw, c, ignore) {
    if (!world.inside(x, z) || bad.has(cover(x, z))) return false
    const y = height(x, z),
      dx = sin(yaw),
      dz = -cos(yaw)
    for (const a of [0, 0.41, -0.41]) {
      const u = x + dx * a * c.length,
        v = z + dz * a * c.length
      if (
        world.occupied(u, v, c.width * 0.49) ||
        occupied(u, v, c.width * 0.44, ignore) ||
        abs(height(u, v) - y) > c.length * 0.16
      )
        return false
    }
    return true
  }
  function exitClear(x, z, yaw, c) {
    for (const side of [-1, 1]) {
      const q = forward({ x, z }, yaw, -c.exit, side * 2.43)
      if (!clear(q.x, q.z) || abs(height(q.x, q.z) - height(x, z)) > 1.15) return false
    }
    return true
  }
  function lanes(p, c, reach = 140, prefer = 8, unload = false) {
    const candidates = []
    for (const path of roads) {
      for (let i = 0; i < path.length; i++) {
        const q = path[i],
          d = dist(q, p)
        if (d < prefer || d > reach) continue
        candidates.push({ d, path, i })
      }
    }
    candidates.sort((a, b) => a.d - b.d)
    let best = null
    for (const { path, i } of candidates.slice(0, 180)) {
      const end = path[i]
      if (!road.has(cover(end.x, end.z))) continue
      if (unload && !exitClear(end.x, end.z, end.yaw, c)) continue
      for (const sign of [1, -1]) {
        const points = []
        for (let j = i; j >= 0 && j < path.length && points.length < 22; j += sign) {
          const q = path[j]
          if (!fits(q.x, q.z, q.yaw, c)) break
          if (points.length && abs(angle(points.at(-1).yaw - q.yaw)) > 1.01) break
          points.push(q)
        }
        if (points.length >= 2 && (!best || points.length > best.length)) best = points
        if (points.length >= 14) return points.reverse()
      }
    }
    return best?.reverse() ?? []
  }
  function park(p, c) {
    const lane = lanes(p, c, 75, 4)
    if (lane.length) {
      const q = lane.at(-1)
      return { ...q, y: height(q.x, q.z), yaw: course(lane.at(-2), q) }
    }
    return place(p, (x, z, yaw) => fits(x, z, yaw, c) && clear(x, z, c.width * 0.6), 4, 165)
  }
  function landing(p, c, rope = false, reserved = () => false) {
    const tol = rope ? 1.65 : 0.77
    const room = (x, z, yaw) => {
      if (reserved(x, z) || !clear(x, z, 1.75) || !exitClear(x, z, yaw, c)) return false
      const y = height(x, z)
      if (obstacle(x, z, c.rotor) > y + (rope ? 11.4 : 2.8)) return false
      for (let k = 0; k < 4; k++) {
        const q = forward({ x, z }, yaw + (k * Math.PI) / 2, 4.7)
        if (abs(height(q.x, q.z) - y) > tol) return false
      }
      return true
    }
    return place(p, room, rope ? 9 : 5, rope ? 138 : 220, rope ? 3 : 5)
  }
  function lean(v, c) {
    const off = c.length * 0.31,
      side = c.width * 0.4
    const at = (d, s) => {
      const q = forward(v, v.yaw, d, s)
      return height(q.x, q.z)
    }
    return {
      pitch: clamp(atan2(at(off, 0) - at(-off, 0), 2 * off), -0.36, 0.36),
      bank: clamp(atan2(at(0, side) - at(0, -side), 2 * side), -0.31, 0.31),
    }
  }
  return { obstacle, clear, place, fits, lanes, park, landing, lean, cover }
}

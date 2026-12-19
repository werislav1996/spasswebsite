import { len, clamp } from './paint.js'
export function body(x, y, r, more = {}) {
  return { x, y, r, vx: 0, vy: 0, a: 0, spin: 0, m: 1, ...more }
}
export function cap(b, max) {
  const speed = len(b.vx, b.vy)
  if (speed > max) {
    b.vx *= max / speed
    b.vy *= max / speed
  }
}
export function roll(b, dt, drag) {
  b.x += b.vx * dt
  b.y += b.vy * dt
  const v = len(b.vx, b.vy)
  if (b.flat) {
    // Flache Steine gleiten. Der Drall ist rein optisch und endet mit der Gleitbewegung.
    if (b.spin) {
      const k = Math.exp(-dt * 5)
      b.a += (b.spin * (1 - k)) / 5
      b.spin = Math.abs(b.spin) < 0.01 ? 0 : b.spin * k
    }
  } else if (v && b.r > 0) {
    const phase = (v * dt) / b.r
    b.a += phase
    b.ax = -b.vy / v
    b.ay = b.vx / v
    // Drei mitrollende Basisvektoren. Der sichtbare Pol bleibt beim Richtungswechsel stetig.
    const m = (b.axes ??= [1, 0, 0, 0, 1, 0, 0, 0, 1])
    const c = Math.cos(phase),
      s = Math.sin(phase)
    for (let i = 0; i < 9; i += 3) {
      const along = b.ay * m[i] - b.ax * m[i + 1]
      const delta = (c - 1) * along + s * m[i + 2]
      m[i] += b.ay * delta
      m[i + 1] -= b.ax * delta
      m[i + 2] = c * m[i + 2] - s * along
    }
  }
  if (!v) return
  const k = Math.max(0, 1 - (drag * dt) / v)
  b.vx *= k
  b.vy *= k
}
// Moving disc against moving disc. Time to first inward crossing, even between frames.
export function sweep(a, b, limit) {
  const x = a.x - b.x,
    y = a.y - b.y,
    u = a.vx - b.vx,
    v = a.vy - b.vy,
    r = a.r + b.r
  const h = x * u + y * v,
    q = u * u + v * v,
    d = x * x + y * y - r * r
  if (!q) return Infinity
  if (!x && !y) return 0
  if (h >= 0) return Infinity
  if (d <= 0) return 0
  const det = h * h - q * d
  if (det <= 0) return Infinity
  const t = (-h - Math.sqrt(det)) / q
  return t <= limit ? t : Infinity
}
export function collide(a, b, e = 0.95) {
  const x = a.x - b.x,
    y = a.y - b.y,
    r = a.r + b.r,
    d = len(x, y)
  if (d > r + 0.001) return 0
  const u = a.vx - b.vx,
    v = a.vy - b.vy,
    speed = d ? 0 : len(u, v)
  const nx = d ? x / d : speed ? -u / speed : 1,
    ny = d ? y / d : speed ? -v / speed : 0,
    ma = 1 / a.m,
    mb = 1 / b.m
  if (!ma && !mb) return 0
  const k = 1 / (ma + mb),
    proj = u * nx + v * ny,
    depth = Math.max(0, r - d) * k
  a.x += nx * depth * ma
  a.y += ny * depth * ma
  b.x -= nx * depth * mb
  b.y -= ny * depth * mb
  if (proj >= 0) return 0
  const j = -(1 + e) * proj * k
  if (a.flat || b.flat) {
    // Kleine seitliche Reibung an der Kontaktstelle dreht nur die Prägung.
    const twist = clamp((v * nx - u * ny) * 0.009, -j * 0.012, j * 0.012)
    if (a.flat) a.spin = clamp(a.spin + twist * ma, -6, 6)
    if (b.flat) b.spin = clamp(b.spin + twist * mb, -6, 6)
  }
  a.vx += j * ma * nx
  a.vy += j * ma * ny
  b.vx -= j * mb * nx
  b.vy -= j * mb * ny
  return -proj
}
export function rail(b, axis, lo, hi, e = 0.88) {
  const k = 'v' + axis,
    v = b[k]
  if (b[axis] < lo + b.r || b[axis] > hi - b.r) {
    const low = b[axis] < lo + b.r
    b[axis] = clamp(b[axis], lo + b.r, hi - b.r)
    if (low ? v < 0 : v > 0) {
      b[k] = -v * e
      return Math.abs(v)
    }
  }
  return 0
}
export function still(list) {
  return list.every((b) => b.out || (!b.vx && !b.vy))
}
export const posts = (xs, ys, r) => xs.flatMap((x) => ys.map((y) => body(x, y, r, { m: Infinity })))

import { len, clamp } from './paint.js'
export function body(x, y, r, more = {}) {
  return { x, y, r, vx: 0, vy: 0, a: 0, m: 1, ...more }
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
  if (!v) return
  b.a += ((b.vx + b.vy) * dt) / b.r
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
  if (h >= 0 || !q) return Infinity
  if (d <= 0) return 0
  const det = h * h - q * d
  if (det < 0) return Infinity
  const t = (-h - Math.sqrt(det)) / q
  return t <= limit ? t : Infinity
}
export function collide(a, b, e = 0.95) {
  const x = a.x - b.x,
    y = a.y - b.y,
    r = a.r + b.r,
    d = len(x, y)
  if (d > r + 0.001) return 0
  const nx = d ? x / d : 1,
    ny = d ? y / d : 0,
    ma = 1 / a.m,
    mb = 1 / b.m,
    k = 1 / (ma + mb)
  const proj = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny,
    depth = (r - d + 0.002) * k
  a.x += nx * depth * ma
  a.y += ny * depth * ma
  b.x -= nx * depth * mb
  b.y -= ny * depth * mb
  if (proj >= 0) return 0
  const j = -(1 + e) * proj * k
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

// Gleiche Fahrbahnmitten wie im Ortsplan. Die Lauflänge ist für alle
// Fahrzeuge gleich, jedes fährt die Kurven zeitversetzt statt abzukürzen.
import { angle, clamp, dist } from './fahrzeuge-raum.js'

const yaw = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
const lerp = (a, b, t) => a + (b - a) * t
function join(points, road, reverse) {
  const line = []
  for (let i = 0; i < road.length; i += 2) line.push({ x: road[i], z: road[i + 1] })
  if (reverse) line.reverse()
  const start = points.length ? line.findIndex((q) => dist(q, points.at(-1)) < 0.1) : 0
  if (start < 0) throw Error('Unterbrochene Konvoistrecke')
  for (const p of line.slice(start)) {
    const a = points.at(-1)
    if (!a) {
      points.push(p)
      continue
    }
    const n = Math.ceil(dist(a, p))
    for (let i = 1; i <= n; i++) points.push({ x: lerp(a.x, p.x, i / n), z: lerp(a.z, p.z, i / n) })
  }
}
export function convoyRoute(streets, index) {
  const road = (name) => streets.find((s) => s.name === name).lines[0]
  const east = index === 1
  let points = []
  if (east) {
    join(points, road('Luzernstrasse'), true)
    join(points, road('Marktgasse'), true)
  } else join(points, road('Bernstrasse'), false)
  join(points, road('Bahnhofstrasse'), east)
  const end = points.findIndex((p) => (east ? p.x < -362 : p.x > -310))
  points = points.slice(44, end)
  // Glättung um die kurzen Kreiselbögen am Bahnhof. Abstand zur
  // Fassaden- und Geländegeometrie wird für beide Fahrten getestet.
  for (let pass = 0; pass < 8; pass++) {
    points = points.map((p, i) => {
      const a = points[i - 1],
        b = points[i + 1]
      return !a || !b ? p : { x: (2 * p.x + a.x + b.x) / 4, z: (2 * p.z + a.z + b.z) / 4 }
    })
  }
  let length = 0,
    samples = []
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i],
      d = dist(a, b)
    while (samples.length <= length + d && d > 0) {
      const t = (samples.length - length) / d
      samples.push({ x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t) })
    }
    length += d
  }
  const endIndex = samples.length - 1
  for (let i = 0; i <= endIndex; i++) {
    samples[i].yaw = yaw(samples[Math.max(0, i - 2)], samples[Math.min(endIndex, i + 2)])
  }
  function at(s) {
    const t = clamp(s, 0, endIndex),
      i = Math.floor(t)
    const a = samples[i],
      b = samples[i + 1] ?? a
    return { x: lerp(a.x, b.x, t - i), z: lerp(a.z, b.z, t - i), yaw: a.yaw + angle(b.yaw - a.yaw) * (t - i) }
  }
  function near(p, radius) {
    const rr = radius ** 2 + 1
    for (let i = 0; i <= endIndex; i += 2) {
      const q = samples[i]
      if ((q.x - p.x) ** 2 + (q.z - p.z) ** 2 < rr) return true
    }
    return false
  }
  return { at, near, length: endIndex, name: east ? 'Luzernstrasse' : 'Bernstrasse' }
}

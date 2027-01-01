import { westgleis } from './adlerauge-zug.js'
import { clamp } from './auftraege.js'
import { angle } from './fahrzeuge-raum.js'

const laenge = 13,
  deck = 1.35,
  rand = 1.14
export const ende = 6 * laenge - 7
const maschinen = new WeakMap()
function bauen(model) {
  const { kit } = model
  const rail = westgleis(model, -370, 1600)
  const teile = []
  const { box, cyl } = kit
  const graphit = 0x252f33,
    stahl = 0x50585a,
    rost = 0x974936,
    gelb = 0xffc444,
    gruen = 0x495547
  for (let i = 0; i < 6; i++) {
    const lok = i === 5,
      dach = i === 2
    const farbe = [rost, 0x395866, gruen, rost, 0x3f5964, 0xcf4930][i]
    const g = kit.begin(),
      boxen = []
    g.name = lok ? 'Geisterzug · Lok' : 'Geisterzug · Wagen ' + (i + 1)
    const teil = { g, boxen, dach }
    teile.push(teil)
    function wand(x, y, z, w, h, d, f) {
      box(x, y + deck, z, w, h, d, f, 6)
      boxen.push([x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2])
    }
    box(0, 0.91, 0, 2.72, 0.48, 12.65, graphit)
    box(0, 1.19, 0, 2.98, 0.25, 12.72, farbe)
    box(0, 1.324, 0, 2.91, 0.052, 12.74, 0x6b6961, 6)
    for (const s of [-1, 1]) {
      box(0, 1.31, 6.425 * s, 1.57, 0.078, 0.28, stahl)
      box(0, 0.74, 6.4 * s, 0.37, 0.38, 0.29, graphit)
      box(0, 0.59, 4.21 * s, 2.25, 0.44, 2.72, graphit)
      for (const t of [-1, 1]) {
        for (const z of [3.36, 5.06]) {
          cyl(t * 0.73, 0.42, z * s, 0.85, 0.185, 0.85, graphit, 6, 0, 0, Math.PI / 2)
          cyl(t * 0.87, 0.42, z * s, 0.55, 0.14, 0.55, stahl, 6, 0, 0, Math.PI / 2)
          box(t * 1.03, 0.49, z * s, 0.23, 0.35, 0.41, graphit)
        }
        box(t * 1.502, 1.18, 4.7 * s, 0.028, 0.156, 0.91, gelb)
        box(t * 1.09, 1.0, 6.39 * s, 0.37, 0.32, 0.14, graphit)
      }
      for (let j = -6; j <= 6; j++) {
        box(s * 1.46, 1.29, j, 0.054, 0.06, 0.7, j % 2 ? graphit : gelb)
        if (!(j % 2)) box(s * 1.442, 1.71, j, 0.055, 0.74, 0.062, stahl)
      }
      box(1.442 * s, 2.06, 0, 0.061, 0.064, 12.09, stahl)
      if (i === 1 || i === 4) {
        wand(1.42 * s, 1.18, 0, 0.135, 2.36, 10.6, farbe)
        for (let j = -10; j <= 10; j++) box(1.32 * s, deck + 1.16, 0.49 * j, 0.074, 2.24, 0.083, stahl)
        box(s * 1.17, deck + 2.26, 0, 0.108, 0.074, 9.86, 0xffebbb)
      }
    }
    if (i === 1 || i === 4) wand(0, 2.45, 0, 2.97, 0.19, 10.7, farbe)
    if (dach) {
      // Begehbares Dach eines niedrigen Wechselbehälters mit beidseitigen Tritten.
      box(0, deck + 0.54, 0, 2.84, 1.08, 7, gruen, 6)
      for (const s of [-1, 1]) {
        for (let j = 0; j < 6; j++)
          box(0, deck + (6 - j) * 0.09, s * (3.72 + j * 0.43), 2.71, (6 - j) * 0.18, 0.43, stahl)
        for (let k = -8; k <= 8; k++) box(1.43 * s, deck + 0.55, k * 0.4, 0.064, 0.99, 0.13, graphit)
      }
    } else if (lok) {
      wand(0, 1.11, -4.41, 2.82, 2.22, 3.46, farbe)
      for (const s of [-1, 1]) {
        box(0.673 * s, deck + 1.61, -2.65, 1.14, 0.68, 0.076, 0x21363f)
        box(s * 1.424, deck + 0.73, -4.4, 0.044, 0.15, 3.42, 0xede7d0)
        box(s * 1.16, deck + 0.53, -6.19, 0.24, 0.24, 0.086, 0xffe4a1)
      }
      box(0, deck + 2.26, -4.39, 2.89, 0.14, 3.61, graphit)
      wand(0, 0.53, -2.37, 1.03, 1.06, 0.65, graphit)
      box(0, deck + 1.07, -2.31, 0.48, 0.03, 0.246, 0x67c9ad)
      cyl(0.39, deck + 1.145, -2.27, 0.137, 0.165, 0.137, 0xf83727)
      for (const z of [-1, 0.3, 1.6, 2.9])
        for (const s of [-1, 1]) {
          box(s * 1.202, deck + 0.46, z, 0.43, 0.91, 1.21, stahl, 6)
          for (let m = 0; m < 5; m++) box(s * 0.98, deck + 0.21 + m * 0.116, z, 0.025, 0.057, 1.04, graphit)
        }
    } else {
      for (const s of [-1, 1]) {
        const x = s * 0.91,
          z = s * (i === 4 ? 2.8 : 1.85),
          paket = i === 4 && s === 1
        wand(x, 0.54, z, 0.97, 1.08, 1.72, paket ? gelb : gruen)
        for (const d of [-0.58, 0.58]) box(x, deck + 0.55, z + d, 1.02, 1.14, 0.073, graphit)
        box(x, deck + 1.114, z, 0.4, 0.027, 0.52, paket ? 0xfffed3 : stahl)
        if (paket) box(x - 0.5, deck + 0.65, z, 0.034, 0.24, 0.45, 0x19211e)
      }
    }
    if (!i) for (const s of [-1, 1]) cyl(s * 1.15, 1.19, 6.38, 0.18, 0.12, 0.18, 0xf53726, 0, Math.PI / 2)
    kit.end()
    g.removeFromParent()
  }
  kit.finish()
  return { teile, rail }
}

function schnitt(a, b, box) {
  let lo = 0,
    hi = 1
  for (let j = 0; j < 3; j++) {
    const delta = b[j] - a[j],
      l = box[j * 2] - a[j],
      r = box[j * 2 + 1] - a[j]
    if (Math.abs(delta) < 1e-8) {
      if (l > 0 || r < 0) return false
      continue
    }
    lo = Math.max(lo, Math.min(l / delta, r / delta))
    hi = Math.min(hi, Math.max(l / delta, r / delta))
    if (lo > hi) return false
  }
  return true
}

// Längsrichtung in Bogenmetern, Querrichtung relativ zur Wagenmitte.
export function gueterzug(ctx) {
  let modell = maschinen.get(ctx.model)
  if (!modell) maschinen.set(ctx.model, (modell = bauen(ctx.model)))
  const { rail, teile } = modell
  for (const t of teile) ctx.scene.add(t.g)
  let station = 0
  const wagen = (s) => teile[clamp(Math.round(s / laenge), 0, 5)]
  function fahren(s) {
    station = s
    for (const [i, t] of teile.entries()) {
      const a = rail.point(s + i * laenge - 5),
        b = rail.point(s + i * laenge + 5)
      const yaw = Math.atan2(b.x - a.x, a.z - b.z)
      t.yaw = yaw
      t.sin = Math.sin(yaw)
      t.cos = Math.cos(yaw)
      t.steigung = (b.y - a.y) / 10
      t.mitte = i * laenge
      t.g.rotation.set(Math.atan(t.steigung), -yaw, 0, 'YXZ')
      t.g.position.copy(a).lerp(b, 0.5)
    }
  }
  function ort(s, x = 0) {
    const t = wagen(s),
      o = t.g.position,
      d = s - t.mitte
    const h = t.dach ? clamp(6 - Math.floor((Math.abs(d) - 3.5) / 0.43), 0, 6) * 0.18 : 0
    return {
      x: o.x + d * t.sin + x * t.cos,
      y: o.y + deck + t.steigung * d + h,
      z: o.z - d * t.cos + x * t.sin,
    }
  }
  function lokal(t, q) {
    const a = q.x - t.g.position.x,
      b = q.z - t.g.position.z,
      z = b * t.cos - a * t.sin
    return [a * t.cos + b * t.sin, q.y - t.g.position.y - deck + t.steigung * z, z]
  }
  function boden(x, z) {
    for (const t of teile) {
      const [u, , l] = lokal(t, { x, y: 0, z })
      if (Math.abs(u) < 1.7 && Math.abs(l) < 6.7) return ort(t.mitte - l, u).y
    }
  }
  function frei(s, x) {
    const t = wagen(s)
    if (s < -5.8 || s > ende || Math.abs(x) > rand) return false
    return !t.boxen.some(
      ([l, r, a, b, v, w]) =>
        a < 1.72 &&
        b > 0.14 &&
        x > l - 0.24 &&
        x < r + 0.24 &&
        t.mitte - s > v - 0.24 &&
        t.mitte - s < w + 0.24,
    )
  }
  function blockiert(a, b) {
    for (const t of teile) {
      const start = lokal(t, a),
        ende = lokal(t, b)
      if (Math.min(start[0], ende[0]) > 1.55 || Math.max(start[0], ende[0]) < -1.55) continue
      if (t.dach && schnitt(start, ende, [-1.42, 1.42, 0, 1.08, -3.5, 3.5])) return true
      if (
        t.boxen.some((q) => schnitt(start, ende, q)) ||
        schnitt(start, ende, [-1.46, 1.46, -1.06, -0.04, -6.37, 6.37])
      )
        return true
    }
    return false
  }
  const stand = { s: 0, x: 0 }
  function gehen(q, dx, dz) {
    if (stand.fest) return
    const t = wagen(stand.s),
      ds = dx * t.sin - dz * t.cos,
      seit = dx * t.cos + dz * t.sin
    if (frei(stand.s + ds, stand.x)) stand.s += ds
    if (frei(stand.s, stand.x + seit)) stand.x += seit
    const a = ort(stand.s, stand.x)
    q.yaw += angle(wagen(stand.s).yaw - t.yaw)
    q.x = a.x
    q.z = a.z
  }
  function tragen(p, s) {
    const alt = ort(stand.s, stand.x),
      yaw = wagen(stand.s).yaw
    fahren(s)
    const q = ort(stand.s, stand.x)
    p.x = q.x
    p.z = q.z
    p.y = q.y + Math.max(0, p.y - alt.y)
    p.yaw += angle(wagen(stand.s).yaw - yaw)
  }
  return {
    ort,
    wagen,
    stand,
    fahren,
    gehen,
    tragen,
    boden,
    blockiert,
    get station() {
      return station
    },
    stop() {
      for (const t of teile) t.g.removeFromParent()
    },
  }
}

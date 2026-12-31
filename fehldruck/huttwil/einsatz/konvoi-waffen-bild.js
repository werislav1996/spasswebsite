// Im selben Massstab und Materialsystem wie FEHLDRUCKs Handwaffen.
// Alle Längen ab der Griffachse in Millimetern, die Kamera schaut nach -Z.
import {
  bake,
  barrel,
  bevel,
  box,
  brass,
  coal,
  cyl,
  glove,
  group,
  iron,
  join,
  K,
  legend,
  oval,
  plateLight,
  ring,
  rod,
  screw,
  sleeve,
  steel,
  wear,
} from '../../arms-mesh.js'
import { clamp } from './auftraege.js'
const T = globalThis.THREE
const { sin, cos, PI, max, min } = Math
const tau = 2 * PI,
  olive = 0x666c47,
  paint = 0x414c3e,
  blue = 0x394b58,
  brassDark = 0x9b602b
const styles = [
  { label: 'M2    12.7', body: blue, far: 1110, pitch: 25, r: 10, barrel: 28 },
  { label: 'GL    40', body: olive, far: 830, pitch: 49, r: 20, barrel: 39 },
  { label: 'M134    7.62', body: 0x354554, far: 1010, pitch: 20, r: 7.7, barrel: 49 },
]
const sides = [-1, 1]
function tag(root, name, x = 0, y = 0, z = 0) {
  const g = group(root, x, y, z)
  g.name = name
  return g
}
function grip(parent, side) {
  const h = glove(parent, side),
    { stoff, bund } = sleeve(parent, side)
  h.g.name = side < 0 ? 'Linke Hand' : 'Rechte Hand'
  // Den originalen Stoffstich behalten und auf die Einsatzjacke abstimmen.
  const colors = new Map([
    [0xf76722, 0x657052],
    [0xb63d19, 0x3f4f40],
    [0xff8b39, 0x909575],
    [0xfff7db, 0x8b916c],
  ])
  for (const part of [stoff, bund]) {
    const c = part.userData.build.c
    for (let j = 0; j < c.length; j += 4) {
      const shade = colors.get((c[j] << 16) | (c[j + 1] << 8) | c[j + 2])
      if (shade) {
        c[j] = shade >> 16
        c[j + 1] = (shade >> 8) & 255
        c[j + 2] = shade & 255
      }
    }
  }
  const elbow = new T.Vector3(side * 283, -228, 298)
  const wrist = new T.Vector3()
  return (reload, recoil, trigger) => {
    const left = side === -1,
      reach = left ? reload : 0
    h.g.position.set(side * (154 - 41 * reach), recoil * 4 + reach * 142, -6 - reach * 249)
    h.g.rotation.set(-0.15 - 0.47 * reach, 0.16 * side + 0.66 * reach, 0.17 * side - 0.5 * reach)
    h.finger.rotation.y = left ? reach * 0.24 : -0.27 * trigger
    h.druck.rotation.y = 0.75 - 0.44 * reach
    h.thumb.rotation.x = 0.1 - recoil * 0.13 + reach * 0.29
    for (const { mitte, ende } of h.glieder) {
      mitte.rotation.y = 0.18 - 0.34 * reach
      ende.rotation.y = 0.3 - 0.3 * reach
    }
    wrist
      .set(12 * side, -27, 35)
      .applyQuaternion(h.g.quaternion)
      .add(h.g.position)
    join(stoff, elbow, wrist)
    bund.position.copy(wrist)
    bund.quaternion.copy(stoff.quaternion)
  }
}
// Griffbrücke und Sicherungshebel sind am Schwenklager verschraubt.
// Nur der bewegliche Verschluss darf beim Schuss bis an die Hände laufen.
function bridge(parent) {
  const g = tag(parent, 'Schwenklager')
  bevel(g, coal, 0, -35, -24, 292, 43, 51, 9)
  bevel(g, iron, 0, -28, -1, 215, 23, 8, 4)
  for (const side of sides) {
    const x = 154 * side
    cyl(g, K, x, 0, -8, 22, 121)
    for (let i = -4; i <= 4; i++) cyl(g, coal, x, 10 * i, -8, 23, 6)
    for (const n of sides) {
      cyl(g, iron, x, n * 57, -8, 26, 7)
      cyl(g, steel, x, n * 62, -8, 18, 3)
    }
    box(g, coal, x * 0.76, 34, -9, 36, 18, 29)
    box(g, iron, x * 0.77, 35, 9, 25, 13, 9)
    box(g, 0xe48231, x * 0.77, 38, 15, 20, 5, 4)
    rod(g, iron, [x, -59, -5], [side * 68, -95, -154], 15)
    rod(g, coal, [x, -59, -5], [side * 26, -88, -56], 15)
    cyl(g, steel, side * 90, -28, 5, 7, 6, PI / 2)
  }
  const hands = sides.map((side) => grip(parent, side))
  return (...a) => hands.forEach((fn) => fn(...a))
}
function round(g, i, spent = false) {
  const { r } = styles[i],
    grenade = i === 1
  barrel(g, brass, 0, 0, r, grenade ? 62 : 79)
  barrel(g, brassDark, 0, grenade ? 29 : 37, r + 1, 6)
  barrel(g, brass, 0, grenade ? 33 : 41, r + 1.2, 4)
  barrel(g, brassDark, 0, grenade ? 36 : 44, r * 0.44, 3)
  if (spent) {
    barrel(g, coal, 0, grenade ? -30 : -39, r * 0.82, 4)
    return
  }
  if (grenade) {
    barrel(g, paint, 0, -40, r, 28)
    oval(g, olive, 0, 0, -56, r, r, 20)
    barrel(g, 0xf0ab38, 0, -49, r + 0.5, 7)
  } else {
    barrel(g, brassDark, 0, -43, r * 0.76, 10)
    oval(g, 0xb76d42, 0, 0, -54, r * 0.62, r * 0.62, 17)
  }
  for (const z of [-19, 12]) barrel(g, coal, 0, z, r + 0.9, 7)
  box(g, iron, r + 3, 0, -3, 9, 6, 35)
}
function belt(parent, i) {
  const { pitch, r } = styles[i],
    n = i === 1 ? 6 : 10
  const rows = Array.from({ length: n }, (_, j) => {
    const g = tag(parent, 'Gurtglied ' + j)
    round(g, i)
    return g
  })
  return (slot, feed, open) => {
    for (let j = 0; j < n; j++) {
      const g = rows[j]
      g.visible = j < slot.ammo
      if (!g.visible) continue
      const d = (j + feed) * pitch
      const bend = max(0, d - 85)
      g.position.set(
        -76 - min(d, 85) - bend * 0.65,
        23 + open * 28 - 0.004 * bend * bend,
        -239 + sin(j + feed) * 1.4,
      )
      g.rotation.z = Math.atan(0.008 * bend)
      g.rotation.x = sin(j + feed) * r * 0.0019
    }
  }
}
function gun(parent, i) {
  const style = styles[i],
    gl = i === 1,
    mg = i === 0,
    multi = i === 2
  const g = tag(parent, style.label)
  const metal = style.body
  bevel(g, K, 0, -13, -215, 160, 126, 336, 12)
  bevel(g, metal, 0, -9, -200, 168, 122, 300, 12)
  bevel(g, coal, 0, -2, -44, 139, 110, 20, 14)
  bevel(g, iron, 0, 4, -33, 120, 79, 5, 8)
  bevel(g, K, 0, 5, -29, 108, 56, 6, 6)
  for (const x of [-49, 49]) for (const y of [-16, 26]) cyl(g, steel, x, y, -24, 3.2, 3, PI / 2)
  legend(g, style.label, 0, 9, -24, 84, 20, 0, 0, '#f3e0b8')
  for (let j = 0; j < 4; j++) box(g, j === 3 ? 0xe3a44a : steel, j * 14 - 21, -8, -25, 9, 3, 3)
  bevel(g, coal, 0, 0, -392, 148, 105, 72, 8)
  for (const side of sides) {
    for (let j = 0; j < 5; j++) screw(g, side * 84, 14, -76 - 59 * j, 5)
    for (const x of [28, 54]) cyl(g, steel, side * x, 55, -104, 6, 6)
    box(g, iron, side * 79, 33, -167, 11, 8, 210)
    box(g, coal, side * 78, 32, -94, 23, 24, 74)
    for (let j = 0; j < 6; j++) box(g, K, side * 80, 45, -65 - j * 10, 16, 3, 3)
  }
  // Gurtkasten mit Falzen, Verriegelung und Patronenband.
  bevel(g, paint, -267, -109, -239, 143, 180, 185, 9)
  bevel(g, olive, -265, -23, -239, 156, 25, 190, 5)
  for (let j = 0; j < 3; j++) box(g, olive, -302 + j * 39, -108, -145, 15, 130, 5)
  box(g, coal, -266, -52, -139, 31, 64, 8)
  box(g, steel, -266, -41, -132, 24, 23, 7)
  const feed = belt(g, i)
  const cover = tag(g, 'Gurtdeckel', 0, 56, -328)
  bevel(cover, metal, 0, 0, 78, 154, 31, 177, 8)
  for (const side of sides) {
    box(cover, iron, side * 66, 16, 78, 6, 4, 123)
    box(cover, coal, side * 45, 17, 78, 11, 10, 135)
    for (let j = 0; j < 4; j++) box(cover, steel, side * 44, 23, 25 + j * 30, 9, 2, 4)
  }
  wear(cover, 4, 17, 72, 58, 14)
  box(cover, coal, 0, 14, 163, 48, 23, 27)
  box(cover, 0xcb843b, 0, 20, 177, 33, 13, 4)
  cyl(g, iron, 0, 53, -329, 11, 170, 0, 0, PI / 2)
  const bolt = tag(g, 'Ladehebel', 103, 9, -191)
  rod(bolt, iron, [-22, 0, 0], [43, 24, 0], 11)
  cyl(bolt, K, 47, 28, 0, 15, 91, 0, 0, 0.16)
  for (let j = -3; j <= 3; j++) cyl(bolt, coal, 47 - j * 1.6, 28 + j * 10, 0, 16, 5, 0, 0, 0.16)
  // Die offene Kimme lässt das Fadenkreuz frei, auch im Hochformat.
  for (const side of sides) {
    const x = side * 26
    box(g, K, x, 66, -397, 11, 68, 24)
    box(g, metal, x, 72, -385, 9, 50, 5)
    box(g, 0xaaf3c1, x, 91, -381, 6, 6, 4)
    cyl(g, iron, x, 54, -397, 12, 15, 0, 0, PI / 2)
  }
  const rotor = tag(g, 'Laufbündel', 0, 0, -420)
  if (multi) {
    rotor.position.y = 21
    barrel(rotor, coal, 0, -59, 81, 127)
    for (let j = 0; j < 6; j++) {
      const a = (j * PI) / 3,
        x = 58 * sin(a),
        y = 58 * cos(a)
      barrel(rotor, iron, y, -332, 13, 541, x)
      barrel(rotor, coal, y, -570, 15, 53, x)
      barrel(rotor, steel, y, -553, 16, 6, x)
    }
    for (const z of [-506, -312, -184]) {
      barrel(rotor, coal, 0, z, 75, 27)
      for (let j = 0; j < 6; j++) {
        const a = (j * PI) / 3
        box(rotor, j === 1 ? 0xd49b4d : iron, 69 * sin(a), 69 * cos(a), z, 29, 18, 20, 0, 0, -a)
      }
    }
    barrel(g, iron, 0, -336, 52, 220, 133)
    barrel(g, K, 0, -246, 53, 34, 133)
    for (let j = 0; j < 8; j++) barrel(g, coal, 0, -289 - j * 19, 54, 6, 133)
  } else if (gl) {
    barrel(g, coal, 0, -588, 55, 369)
    for (let j = 0; j < 7; j++) barrel(g, iron, 0, -450 - 37 * j, 60, 11)
    barrel(g, olive, 0, -773, 63, 98)
    barrel(g, K, 0, -824, 64, 18)
    for (let j = 0; j < 5; j++) {
      box(g, metal, 94, 78, -390 - j * 44, 23, 64, 22)
      box(g, 0xe4b152, 94, 109, -390 - j * 44, 23, 5, 15)
      box(g, 0xe4b152, 94, 102 - j * 6, -378, 16, 3, 2)
    }
  } else if (mg) {
    barrel(g, iron, 0, -741, 23, 651)
    barrel(g, coal, 0, -543, 46, 238)
    for (let j = 0; j < 8; j++) {
      for (let k = -2; k <= 2; k++) {
        const a = k * 0.63
        box(g, K, 46 * sin(a), 46 * cos(a), -451 - j * 26, 13, 3, 17, 0, 0, -a)
      }
    }
    for (const z of [-440, -650, -865, -1049, -1091]) barrel(g, coal, 0, z, z > -700 ? 49 : 30, 21)
    barrel(g, steel, 0, -1095, 31, 6)
  }
  const flash = tag(g, 'Mündungsfeuer', 0, 0, -style.far)
  const radius = style.barrel
  oval(flash, 0xffeda4, 0, 0, -85, radius * 1.9, radius * 1.9, 121)
  for (let j = 0; j < 7; j++) {
    const a = (j * tau) / 7
    rod(
      flash,
      j % 2 ? 0xff9e37 : 0xffdd71,
      [0, 0, -12],
      [sin(a) * radius * 3.9, cos(a) * radius * 3.9, -65 - j * 13],
      8,
    )
  }
  flash.visible = false
  return { g, feed, cover, bolt, rotor, flash }
}
function ejection(parent) {
  let count = 0
  const cases = Array.from({ length: 9 }, () => {
    const g = tag(parent, 'Hülsenauswurf')
    round(g, 0, true)
    g.visible = false
    return { g, age: 1 }
  })
  return (dt, id, n) => {
    while (n-- > 0) {
      const o = cases[count++ % cases.length]
      o.g.visible = true
      o.age = 0
      o.speed = 1260 + Math.random() * 540
      o.g.scale.setScalar([1, 1.62, 0.76][id])
    }
    for (const o of cases) {
      if (!o.g.visible) continue
      const t = (o.age += dt)
      o.g.visible = t < 0.43
      o.g.position.set(86 + t * o.speed, 6 + t * 1070 - 4905 * t * t, -254 + t * 427)
      o.g.rotation.set(t * 18, t * 20, t * 26)
    }
  }
}
export function turretView(ctx) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(55, 1, 12, 2600)
  const root = tag(scene, 'Dachstation'),
    body = tag(root, 'Rücklauf')
  const hands = bridge(root),
    cases = ejection(root),
    guns = styles.map((_, i) => gun(body, i))
  bake(root)
  const reduce = ctx.options?.motion ?? globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const still = reduce || ctx.options?.flash
  let angle = 0,
    recoil = 0,
    flash = 0,
    travel = 0,
    counter = 0
  function update(dt, v, id, slot, reload, change, rpm, fired) {
    const k = guns[id],
      swing = sin(PI * reload)
    angle = (angle + dt * rpm * 36) % tau
    travel += dt * (v.speed || 0)
    const motion = reduce ? 0 : min(1, Math.abs(v.speed || 0) * 0.052)
    if (fired) {
      recoil = 1
      flash = 0.049
      counter += fired
    } else {
      recoil *= Math.exp(-dt * 28)
      flash = max(0, flash - dt)
    }
    const kick = reduce ? 0 : recoil
    root.position.set(
      2.6 * sin(travel * 0.8) * motion,
      -178 + motion * 2.7 * sin(travel * 1.35) - change * 85,
      -449,
    )
    root.rotation.set(-swing * 0.081 - kick * 0.014, 0, swing * 0.079 + change * 0.13)
    body.position.z = kick * (id === 1 ? 34 : 13)
    for (const model of guns) model.g.visible = model === k
    k.rotor.rotation.z = angle
    k.flash.visible = flash > 0 && !still
    k.flash.rotation.z = angle + counter * 1.95
    k.bolt.position.z = -191 + kick * 79 + swing * 50
    k.cover.rotation.x = -clamp(swing * 1.45, 0, 1) * 1.03
    k.feed(slot, recoil, swing)
    hands(swing, kick, ctx.fire ? 1 : 0)
    cases(dt, id, fired)
  }
  function render() {
    const r = ctx.renderer,
      canvas = r.domElement
    const aspect = canvas.width / canvas.height
    if (aspect !== cam.aspect) {
      cam.aspect = aspect
      cam.fov = 55 + clamp((1.2 - aspect) * 27, 0, 23)
      cam.updateProjectionMatrix()
    }
    const auto = r.autoClear
    plateLight(canvas.width, canvas.height, flash > 0 && !still ? 0.75 : 0, { patina: 0.34 })
    try {
      r.autoClear = false
      r.clearDepth()
      r.render(scene, cam)
    } finally {
      r.autoClear = auto
      plateLight(canvas.width, canvas.height, 0)
    }
  }
  function dispose() {
    const geometries = new Set()
    root.traverse((n) => {
      if (n.geometry) geometries.add(n.geometry)
      if (n.material?.map) {
        n.material.map.dispose()
        n.material.dispose()
      }
    })
    // Der Waffen-Shader gehört allen Handmodellen gemeinsam.
    for (const geometry of geometries) geometry.dispose()
    scene.clear()
  }
  return { render, update, dispose }
}

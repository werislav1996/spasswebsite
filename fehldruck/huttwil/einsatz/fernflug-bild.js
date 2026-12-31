// Dieselben Flugkörper wie im Werkhof, mit der Beleuchtung von Huttwil.
// Der offene Kartenraum braucht weder dessen HQ noch dessen Landepad.
import { helikopter, flugzeug } from '../../werkhof-flugmodell88.js'
import { heli88, ruf88 } from '../../werkhof-flug88.js'
import { blick87, magazin87 } from '../../werkhof-flug87.js'
import { flugbild87 } from '../../werkhof-flugbild87.js'
import { flugrahmen88 } from '../../werkhof-flugbild88.js'
import { ladezeit } from '../../werkhof-luft.js'

const T = globalThis.THREE
const reduced = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function createRemoteModel(ctx, id) {
  const heli = heli88(id)
  let node, animate
  function hide() {
    if (node) node.visible = false
  }
  function draw(a, visible, recoil = 0) {
    if (!visible || !ctx.model?.kit) return hide()
    if (!node) {
      const kit = ctx.model.kit
      node = new T.Group()
      node.name = 'Fernflug · ' + ruf88(id)
      animate = (heli ? helikopter : flugzeug)(kit, node, id)
      kit.finish()
      ctx.scene.add(node)
    }
    const t = ctx.time,
      turn = a.kurs || 0
    const bank = (id === 'ac' ? 0.35 : 0) - (a.bank || 0) * (heli ? 0.24 : 0.4)
    const pitch = heli ? 0.046 * Math.sin(t * 1.8) - (a.tempo || 0) * 0.006 : 0
    const amplitude = reduced() ? 0 : 1
    node.visible = true
    node.position.copy(a.optik)
    node.rotation.set(pitch * amplitude, -turn, bank * amplitude, 'YXZ')
    animate(t, t * (id === 'littlebird' ? 33 : 18.1), a, turn, recoil)
  }
  return { draw, hide }
}

// Ein gemeinsamer Instanzpuffer für die laufenden Geschosse aller sechs
// Stationen. Keine neuen Geometrien oder Materialien pro Schuss.
export function flightEffects(ctx) {
  const node = new T.Object3D(),
    up = new T.Vector3(0, 1, 0),
    ray = new T.Vector3()
  const color = new T.Color()
  function pool(geometry, count, name) {
    const mesh = new T.InstancedMesh(geometry, new T.MeshBasicMaterial(), count)
    mesh.name = 'Fernflug · ' + name
    mesh.frustumCulled = mesh.visible = false
    mesh.setColorAt(0, color)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    ctx.scene.add(mesh)
    return mesh
  }
  const shots = pool(new T.CylinderGeometry(0.29, 0.5, 1, 8), 100, 'Bordmunition')
  const parts = pool(new T.BoxGeometry(), 90, 'Leuchtspur und Lastseil')
  function item(mesh, p, w, h, d, tint, dir) {
    if (mesh.count >= mesh.instanceMatrix.count) return
    node.position.copy(p)
    node.scale.set(w, h, d)
    if (dir) node.quaternion.setFromUnitVectors(up, dir)
    else node.rotation.set(0, 0, 0)
    node.updateMatrix()
    mesh.setMatrixAt(mesh.count, node.matrix)
    mesh.setColorAt(mesh.count++, color.setHex(tint))
  }
  const pos = new T.Vector3()
  function winch(job) {
    const { from, to, kind, fraction } = job
    // Die Übergabe und die sichtbare Last benutzen dieselbe Uhr.
    const pos0 = new T.Vector3().copy(from)
    const pos1 = new T.Vector3().copy(to)
    pos1.y += kind === 'fracht' ? 0.52 : 0.22
    if (kind === 'bergung') pos0.lerp(pos1, 1 - fraction)
    else pos1.lerp(pos0, 1 - fraction)
    const at = kind === 'bergung' ? pos0 : pos1
    if (job.cargo) at.copy(job.cargo).y += 2.45
    ray.subVectors(from, at)
    const length = ray.length()
    if (length > 0.02)
      item(parts, pos.copy(from).lerp(at, 0.5), 0.054, length, 0.054, 0x273030, ray.normalize())
    const box = (x, y, z, w, h, d, tint) => {
      pos.set(at.x + x, at.y + y, at.z + z)
      item(parts, pos, w, h, d, tint)
    }
    if (job.cargo) {
      for (const d of [-1, 1])
        for (const v of [-1, 1]) {
          const c = Math.cos(to.yaw),
            s = Math.sin(to.yaw)
          ray.set(d * c - v * s * 2, -1.32, d * s + v * c * 2)
          const length = ray.length()
          item(parts, pos.copy(at).addScaledVector(ray, 0.5), 0.056, length, 0.056, 0xdaad43, ray.normalize())
        }
    } else if (kind === 'fracht') {
      box(0, 0, 0, 1.46, 1, 1.25, 0x43554b)
      for (const d of [-1, 1]) box(d * 0.38, 0, 0, 0.12, 1.08, 1.32, 0xffb446)
    } else {
      const rescue = kind === 'bergung'
      if (rescue) box(0, 0, 0, 0.8, 0.09, 2.12, 0xffcd60)
      box(0, rescue ? 0.2 : 0.9, 0, 0.5, rescue ? 0.35 : 0.72, rescue ? 1.28 : 0.31, 0x4d6445)
      box(0, rescue ? 0.25 : 1.39, rescue ? -0.78 : 0, 0.33, 0.31, 0.32, 0xb58565)
      if (rescue) {
        box(0, 0.4, 0, 0.41, 0.04, 0.41, 0xffffe9)
        for (const b of [true, false]) box(0, 0.43, 0, b ? 0.31 : 0.11, 0.04, b ? 0.11 : 0.31, 0xcd4232)
      } else {
        for (const d of [-1, 1]) box(d * 0.11, 0.32, 0, 0.18, 0.68, 0.21, 0x354737)
      }
    }
  }
  return (rounds, linked, service) => {
    parts.count = shots.count = 0
    for (const q of rounds) {
      if (q === linked) continue
      if (q.id === 'rocket') {
        const width = q.bombe88 ? 0.44 : 0.29
        item(shots, q.pos, width, q.bombe88 ? 2.15 : 1.7, width, q.bombe88 ? 0x43514a : 0xeaeedd, q.v)
        if (!q.bombe88)
          item(parts, pos.copy(q.pos).addScaledVector(q.v, -1.15), 0.18, 0.65, 0.18, 0xffca42, q.v)
      } else {
        item(shots, q.pos, 0.05, 3.2, 0.05, 0xffd47b, q.v)
      }
    }
    if (service) winch(service)
    for (const mesh of [parts, shots]) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    }
  }
}

// Winkelmarken der Predator aus Adlerauge. Die Höhe und die seitlichen
// Teilstriche werden hier aus der Kamera über dem Huttwiler Gelände gelesen.
function predatorSight(ctx, a, g, w, h, text) {
  const q = a.flug,
    small = w < 900 || h < 510,
    x = w / 2,
    y = h / 2
  const rest = Math.max(0, a.schuss - ctx.time)
  const mint = '#99f6d9',
    gold = '#ffd171',
    paper = '#fff9e5',
    ink = '#091416eb'
  const color = q ? (q.boost ? gold : paper) : rest ? gold : mint
  const size = small ? 11 : 14,
    r = q ? (small ? 8 : 11) : small ? 15 : 21
  if (q && q.ende !== null) {
    text(q.ergebnis.toUpperCase(), x, y - size * 3, size + 2, mint)
    g.fillStyle = mint
    g.fillRect(x - 52, y - size * 2, (104 * (ctx.time - q.ende)) / 0.62, 2)
    return
  }
  const pitch = (q || a).pitch,
    f = y / Math.tan((Math.PI * ctx.camera.fov) / 360)
  g.strokeStyle = '#fffdf4cd'
  g.lineWidth = 1.3
  for (let deg = -90; deg <= 10; deg += a.zoom ? 1 : 2) {
    const delta = (deg * Math.PI) / 180 - pitch
    if (Math.abs(delta) > 0.55) continue
    const k = y - Math.tan(delta) * f
    if (k < h * 0.26 || k > h * 0.74) continue
    const major = deg % (a.zoom ? 5 : 10) === 0
    for (const side of [-1, 1]) {
      const l = w * (0.5 + side * 0.398)
      g.beginPath()
      g.moveTo(l, k)
      g.lineTo(l - side * (major ? 16 : 6), k)
      g.stroke()
      if (major) text(deg + '°', l + side * 19, k, size, paper)
    }
  }
  const altitude = a.optik.y - ctx.height(a.optik.x, a.optik.z)
  text(q ? Math.round(q.speed) + ' m/s' : Math.round(altitude) + ' m AGL', w * 0.22, y, size, color)
  text(q ? Math.round(q.rest) + ' m Rest' : a.zoom ? '3×' : '1×', w * 0.78, y, size, color)
  g.translate(x, y)
  for (let j = 0; j < 4; j++) {
    g.beginPath()
    g.moveTo(-r, -r * 0.56)
    g.lineTo(-r, -r)
    g.lineTo(-r * 0.56, -r)
    g.lineWidth = 4
    g.strokeStyle = ink
    g.stroke()
    g.lineWidth = 2
    g.strokeStyle = color
    g.stroke()
    if (!q) {
      g.fillStyle = ink
      g.fillRect(4, -1.5, r * 0.43, 3)
      g.fillStyle = color
      g.fillRect(4, -0.5, r * 0.43, 1)
    }
    g.rotate(Math.PI / 2)
  }
  if (!q) {
    g.fillStyle = ink
    g.fillRect(-37, r + 6, 74, 6)
    g.fillStyle = color
    g.fillRect(-36, r + 7, 72 * (1 - rest / ladezeit), 4)
  }
}

export function remoteSight(ctx, a, g, w, h, thermal, rounds) {
  const text = (s, x, y, size, color, unused, limit = w) => {
    g.font = 'bold ' + size + 'px monospace'
    g.fillStyle = color
    g.fillText(s, x, y, limit)
  }
  const project = (p) => {
    const v = new T.Vector3().copy(p).project(ctx.camera)
    return {
      x: ((v.x + 1) * w) / 2,
      y: ((1 - v.y) * h) / 2,
      visible: Math.max(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)) < 1,
    }
  }
  g.save()
  g.shadowColor = '#030f14'
  g.shadowBlur = 3
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  if (a.art === 'predator') predatorSight(ctx, a, g, w, h, text)
  else {
    // Der Werkhof zeichnet nur die Instrumente. Die untere Bedienleiste
    // und die Zielmarken teilt die Station mit der offenen Welt.
    const view = blick87(a)
    view.y -= ctx.height(view.x, view.z)
    const luft = { ...a, schuss: magazin87(a).bis, waerme: thermal, zelle88: a.zelle88 ?? 100, optik: view }
    const hof = { luft, zeit: ctx.time, nurOptik: true, soldaten87: [], ladungen: rounds }
    flugbild87(g, hof, view, w, h, false, false, text, project, () => {})
    if (a.art === 'apache') flugrahmen88(g, hof, w, h, true, text, {})
  }
  g.restore()
}

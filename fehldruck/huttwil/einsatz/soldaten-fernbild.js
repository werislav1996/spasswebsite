// Fernfiguren teilen ihre Geometrie und die vorhandenen Tag- und IR-Programme.
// Auch im Zoom gibt es keine eigene Szene oder Materialkopie pro Soldat.
import { waermePerson } from '../../swiss-waerme.js'
const T = globalThis.THREE

function modell(bauen) {
  const points = [],
    colors = []
  const box = new T.BoxGeometry().toNonIndexed().attributes.position
  function teil(x, y, z, w, h, d, c) {
    const color = new T.Color(c)
    for (let i = 0; i < box.count; i++) {
      points.push(x + w * box.getX(i), y + h * box.getY(i), z + d * box.getZ(i))
      colors.push(color.r, color.g, color.b)
    }
  }
  bauen(teil)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

function uebersicht(b) {
  for (const i of [-1, 1]) b(i * 0.105, 0.44, i * 0.075, 0.17, 0.88, 0.18, 0x333e32)
  b(0, 1.08, 0, 0.53, 0.62, 0.43, 0x596248)
  b(0, 1.28, 0, 0.562, 0.085, 0.45, 0xab4332)
  b(0, 1.53, 0, 0.28, 0.31, 0.31, 0x3b4736)
  b(0.15, 1.19, -0.48, 0.09, 0.13, 0.79, 0x1c2526)
}

// Die Hüfte ist der gemeinsame Drehpunkt für Weste, Helm und Laufschritt.
function rumpf(b) {
  b(0, 0.26, 0, 0.4, 0.54, 0.29, 0x47533d)
  b(0, 0.06, 0, 0.42, 0.095, 0.315, 0x232622)
  b(0, 0.28, 0.21, 0.33, 0.42, 0.17, 0x596248)
  b(0, 0.61, -0.03, 0.218, 0.22, 0.21, 0x94755a)
  b(0, 0.71, -0.02, 0.29, 0.165, 0.31, 0x3b4736)
  b(0, 0.62, -0.146, 0.22, 0.066, 0.066, 0x232622)
  for (const i of [-1, 1]) {
    b(i * 0.217, 0.33, -0.04, 0.133, 0.32, 0.17, 0x47533d)
    b(i * 0.217, 0.38, -0.04, 0.139, 0.078, 0.176, 0xb94a33)
    b(i * 0.15, 0.259, -0.23, 0.135, 0.134, 0.3, 0x333b2e)
    b(i * 0.12, 0.188, -0.18, 0.11, 0.14, 0.075, 0x747256)
  }
  b(0.072, 0.34, -0.35, 0.09, 0.118, 0.53, 0x202628)
  b(0.072, 0.34, -0.756, 0.042, 0.042, 0.316, 0x171f20)
  b(0.072, 0.43, -0.4, 0.06, 0.062, 0.19, 0x242524)
}

function bein(b) {
  b(0, -0.24, 0, 0.175, 0.49, 0.199, 0x47533d)
  b(0, -0.621, 0, 0.145, 0.338, 0.156, 0x333e32)
  b(0, -0.813, -0.043, 0.16, 0.174, 0.258, 0x232622)
}

function stapel(parent, geometry, material, n) {
  const mesh = new T.InstancedMesh(geometry, material, n)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled = mesh.visible = false
  parent.add(mesh)
  return mesh
}

function senden(mesh, zahl) {
  mesh.count = zahl
  mesh.visible = zahl > 0
  if (!zahl) return
  // Nur die tatsächlich belegten Plätze übertragen, auch nach einem Seitenwechsel.
  mesh.instanceMatrix.clearUpdateRanges()
  mesh.instanceMatrix.addUpdateRange(0, 16 * zahl)
  mesh.instanceMatrix.needsUpdate = true
}

export function fernbild(parent) {
  const zoom = new T.Group()
  zoom.name = 'Huttwil · Zoom'
  parent.add(zoom)
  const fern = modell(uebersicht),
    oben = modell(rumpf),
    unten = modell(bein)
  const pose = new T.Object3D(),
    matrix = new T.Matrix4(),
    form = new T.Matrix4(),
    scharf = new WeakSet()
  const tag = new T.MeshStandardMaterial({ vertexColors: true })
  const max = 512
  function satz(waerme) {
    const klein = stapel(parent, fern, tag, max)
    if (waerme) waermePerson(klein, true)
    const torso = stapel(zoom, oben, klein.material, max),
      beine = stapel(zoom, unten, klein.material, max * 2)
    return { klein, torso, beine, weit: 0, nah: 0 }
  }
  const kalt = satz(false),
    warm = satz(true)
  let pixel, randX, randY

  function start(camera, hoehe) {
    kalt.weit = kalt.nah = warm.weit = warm.nah = 0
    if (!camera) return
    // Der Renderer aktualisiert die Kameramatrix erst nach dem Trupptakt.
    camera.updateWorldMatrix(true, false)
    const p = camera.projectionMatrix
    matrix.multiplyMatrices(p, camera.matrixWorldInverse)
    pixel = 0.85 * hoehe * p.elements[5]
    randX = 2 * p.elements[0]
    randY = 2 * p.elements[5]
  }
  function groesse(u) {
    const { x, z } = u,
      y = u.y + 0.9,
      m = matrix.elements
    const w = m[3] * x + m[7] * y + m[11] * z + m[15]
    // Bereits ein Viertel Bildbreite ausserhalb jeder Seite vorbereiten.
    // Zwei Meter Reserve für Gewehr, Helm und die Ränder des Kontaktstreifens.
    const rand = w * 1.5
    if (
      w <= 0 ||
      Math.abs(m[0] * x + m[4] * y + m[8] * z + m[12]) > rand + randX ||
      Math.abs(m[1] * x + m[5] * y + m[9] * z + m[13]) > rand + randY
    )
      return -1
    return pixel / w
  }

  function eintragen(u, thermal, px) {
    const q = thermal ? warm : kalt
    if (q.weit + q.nah >= max) return false
    // Die projizierte Grösse berücksichtigt auch den Zoom. Getrennte
    // Schwellen gegen Flackern zwischen zwei Stufen auf dem Orbit.
    if (px < (scharf.has(u) ? 10 : 13)) {
      scharf.delete(u)
      form.makeRotationY(u.yaw).setPosition(u.x, u.y, u.z)
      form.elements[5] = 1 - 0.3 * u.crouch
      q.klein.setMatrixAt(q.weit++, form)
      return true
    }
    scharf.add(u)
    const schritt = 0.39 * u.speed * Math.sin(u.stride)
    const huefte = 0.9 - 0.44 * u.crouch - 0.04 * u.speed * Math.abs(Math.cos(u.stride))
    pose.position.set(u.x, u.y + huefte, u.z)
    pose.scale.y = 1
    pose.rotation.set(-0.07 - 0.24 * u.speed - 0.25 * u.crouch, u.yaw, 0, 'YXZ')
    pose.updateMatrix()
    q.torso.setMatrixAt(q.nah, pose.matrix)
    const dx = Math.cos(u.yaw) * 0.107,
      dz = -Math.sin(u.yaw) * 0.107
    for (let i = -1; i <= 1; i += 2) {
      pose.position.x = u.x + i * dx
      pose.position.z = u.z + i * dz
      pose.rotation.x = i * (0.115 + schritt + 0.24 * u.crouch)
      pose.scale.y = huefte / 0.9
      pose.updateMatrix()
      q.beine.setMatrixAt(q.nah * 2 + (i + 1) / 2, pose.matrix)
    }
    q.nah++
    return true
  }

  function ende() {
    for (const q of [kalt, warm]) {
      senden(q.klein, q.weit)
      senden(q.torso, q.nah)
      senden(q.beine, 2 * q.nah)
    }
    zoom.visible = !!(kalt.nah || warm.nah)
  }
  return { start, groesse, eintragen, ende }
}

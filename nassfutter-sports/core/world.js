const T = window.THREE
export const V = T.Vector3,
  PI = Math.PI,
  clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const { group, ball, bar, box, tube, cone, hoop, cap } = MT
export const white = 0xfffdf2,
  blue = 0x075299,
  ink = 0x152e52,
  gold = 0xffb71b
const reusable = new Set(Object.values(MT.primitives))
export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometry, material)
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
export function paint(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function panel(p, x, y, z, w, h, label, bg = '#005598', fg = '#fff') {
  const map = paint(512, 128, (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = fg
    c.font = 'italic 900 76px Arial'
    c.textAlign = 'center'
    c.fillText(label, 256, 92, 490)
  })
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
    x,
    y,
    z,
  )
}
export function shadow(p, x, z, w, d, y = 0.012) {
  const m = mesh(
    p,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  )
  m.rotation.x = -PI / 2
  return m
}
const shade = paint(64, 64, (c) => {
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, '#081c44a6')
  g.addColorStop(0.6, '#081c4459')
  g.addColorStop(1, '#081c4400')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
})
// Group only stationary meshes. Colours are per instance, matrices local to the batch.
export function batch(parent) {
  parent.updateWorldMatrix(true, true)
  const inv = parent.matrixWorld.clone().invert(),
    groups = new Map()
  parent.traverse((m) => {
    if (!reusable.has(m.geometry) || m.isInstancedMesh || m.material.map) return
    if (!groups.has(m.geometry)) groups.set(m.geometry, [])
    groups.get(m.geometry).push(m)
  })
  for (const [geo, items] of groups) {
    if (items.length < 3) continue
    const instances = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), items.length)
    items.forEach((m, i) => {
      instances.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
      instances.setColorAt(i, m.material.color)
      m.removeFromParent()
    })
    instances.receiveShadow = true
    parent.add(instances)
  }
}
export function dispose(root) {
  const once = new Set(),
    keep = new Set(MT.paints.values())
  function free(o) {
    if (o && !once.has(o)) {
      once.add(o)
      o.dispose()
    }
  }
  root.traverse((m) => {
    if (m.isInstancedMesh || m.isLight) free(m)
    if (!reusable.has(m.geometry) && !m.geometry?.userData.castGeometry) free(m.geometry)
    if (m.material && !keep.has(m.material)) {
      const map = m.material.map
      if (map !== shade && !MT.faces.owns(map)) free(map)
      free(m.material)
    }
  })
  free(root.background?.isTexture ? root.background : null)
  root.clear()
}
export class World {
  constructor(canvas, quality) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.renderer.shadowMap.type = T.PCFSoftShadowMap
    this.cam = new T.PerspectiveCamera(40, 1, 0.04, 550)
    this.eye = new V()
    this.look = new V()
    this.focus = new V()
    this.reset()
    this.resize(quality)
  }
  resize(q = this.q) {
    this.q = q
    const w = innerWidth,
      h = innerHeight
    this.renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        [1, 1.5, 2][q],
        Math.sqrt([650000, 1400000, 2400000][q] / (w * h)),
      ),
    )
    this.renderer.setSize(w, h, false)
    this.cam.aspect = w / h
    this.renderer.shadowMap.enabled = q > 0
    this.cam.updateProjectionMatrix()
  }
  reset() {
    if (this.scene) dispose(this.scene)
    const s = (this.scene = new T.Scene())
    s.background = paint(8, 512, (c, w, h) => {
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, '#169de9')
      g.addColorStop(0.46, '#96e6fc')
      g.addColorStop(0.76, '#fff9da')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    })
    s.fog = new T.FogExp2(0xb4eefc, 0.009)
    s.add(new T.HemisphereLight(0xfffaff, 0xd0e1ff, 1.88))
    const sun = (this.sun = new T.DirectionalLight(0xfff2d5, 2.05))
    sun.position.set(6, 10, 6)
    sun.castShadow = true
    Object.assign(sun.shadow.camera, {
      left: -12,
      right: 12,
      top: 12,
      bottom: -12,
      near: 0.2,
      far: 45,
    })
    sun.shadow.mapSize.setScalar(this.q === 2 ? 1536 : 768)
    sun.shadow.normalBias = 0.018
    sun.shadow.bias = -0.00035
    s.add(sun, sun.target)
    this.ticks = []
    this.watch = 0
    this.crowdAge = 10
    this.excitement = 0
    this.fresh = true
    return s
  }
  view(x, y, z, a, b, c, fov = 40, snap = false) {
    this.eye.set(x, y, z)
    this.look.set(a, b, c)
    if (this.cam.fov !== fov) {
      this.cam.fov = fov
      this.cam.updateProjectionMatrix()
    }
    if (snap || this.fresh) {
      this.cam.position.copy(this.eye)
      this.focus.copy(this.look)
      this.fresh = false
    }
  }
  react(event, strength = 1) {
    const energy = {
      cheer: strength,
      firstPin: 0.44,
      badge: 1,
      miss: -0.5,
      punch: 0.45,
      block: 0.28,
      bell: 0.66,
      baseball: 0.71,
      net: -0.35,
      fieldCatch: 0.65,
      tennis: 0.22,
    }[event]
    if (
      energy === undefined ||
      (this.crowdAge < 0.38 && Math.abs(energy) < Math.abs(this.excitement))
    )
      return
    this.excitement = energy
    this.crowdAge = 0
  }
  draw(dt, t) {
    this.crowdAge += dt
    for (const tick of this.ticks) tick(t, dt)
    const k = 1 - Math.exp(-dt * 8)
    this.cam.position.lerp(this.eye, k)
    this.focus.lerp(this.look, k)
    this.cam.lookAt(this.focus)
    this.renderer.render(this.scene, this.cam)
  }
}
export function tree(p, x, y, z, size = 1, pine = false) {
  const a = group(p, x, y, z)
  a.scale.setScalar(size)
  tube(a, 0x94633e, 0, 0.94, 0, 0.29, 1.88)
  if (pine) {
    for (let j = 0; j < 3; j++)
      cone(a, [0x0a7665, 0x169d65, 0x6cc541][j], 0, 1.6 + j * 0.66, 0, 2.2 - j * 0.45, 1.97)
  } else {
    ball(a, 0x23ac63, 0, 2, 0, 1.93, 2.18, 1.93)
    ball(a, 0x87d53c, 0.22, 2.6, 0.24, 1.57, 1.5, 1.48)
  }
}
export function resort(w, park = true) {
  const p = group(w.scene),
    clouds = group(w.scene)
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      r = 64 + (i % 5) * 8,
      h = 16 + 8 * Math.cos(i * 7.74)
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    cone(p, i % 2 ? 0x439fb7 : 0x3886ad, x, h / 2 - 3, z, 48, h + 6)
    cone(p, 0xf9ffff, x, h * 0.86, z, 10.6, h * 0.23)
    ball(p, i % 2 ? 0x329d88 : 0x61b972, x * 0.78, -2, z * 0.78, 44, 14 + (i % 8), 36)
    for (let j = -2; j < 3; j++)
      ball(
        clouds,
        white,
        x + j * 2.9,
        11 + (i % 6) * 2.6 - Math.abs(j) * 0.9,
        z,
        7,
        3.6 + Math.cos(j * 1.7) * 2,
        5,
      )
  }
  if (park) {
    tube(p, 0x29cbd2, 0, -0.56, 0, 220, 0.6)
    for (let i = 0; i < 7; i++) {
      const boat = group(p, i * 8 - 24, 0, -20 - (i % 3) * 4)
      ball(boat, white, 0, 0, 0, 3, 0.64, 1.3)
      tube(boat, ink, 0, 2, 0, 0.06, 4)
      for (const j of [-1, 1]) {
        const geo = new T.BufferGeometry()
        geo.setAttribute(
          'position',
          new T.Float32BufferAttribute(
            [j * 0.09, 0.6, 0, j * 1.05, 0.6, 0, j * 0.09, j === 1 ? 4 : 3.1, 0],
            3,
          ),
        )
        mesh(
          boat,
          geo,
          new T.MeshBasicMaterial({
            side: T.DoubleSide,
            color: j === 1 ? white : [gold, 0xff6058, blue][i % 3],
          }),
        )
      }
    }
  }
  batch(p)
  batch(clouds)
  w.ticks.push((t) => (clouds.rotation.y = t * 0.008))
}
const armUp = new V(0, 1, 0),
  armDir = new V()
export function stands(w, x, z, n = 28, turn = 0, rows = 4, gallery = false) {
  const p = group(w.scene, x, 0, z)
  p.rotation.y = turn
  const people = [group(p), group(p), group(p), group(p), group(p), group(p)],
    sections = people.map(() => []),
    colors = [0xf85c59, white, 0x18a5d4, 0x134670, 0xffbb26, 0x2cc3ac]
  for (let j = 0; j < rows; j++) {
    const y = gallery ? 0.47 : 0.6 + j * 0.64
    if (!gallery) box(p, 0x536c8f, 0, y / 2, -j * 0.94, n, y, 1)
    if (!gallery) box(p, white, 0, y, -j * 0.94 + 0.46, n, 0.08, 0.1)
    for (let i = 0; i < n; i++) {
      const section = (Math.floor((i * 6) / n) + (j % 2)) % 6
      const a = people[section],
        b = i - (n - 1) * 0.5
      sections[section].push({ x: b, y: y + 0.43, z: -j * 0.94, seed: i * 17 + j * 13 })
      if (gallery) {
        for (const d of [-1, 1])
          ball(a, ink, b + 0.125 * d, y - 0.19, -j * 0.94, 0.211, 0.57, 0.257)
      }
      if ((i + j * 3) % 5 === 0)
        box(a, colors[(i + j) % 6], b, y + 0.86, -j * 0.94 + 0.16, 0.47, 0.066, 0.38)
      ball(
        a,
        colors[(i * 7 + j * j + Math.floor(i / 3)) % 6],
        b,
        y + 0.29,
        -j * 0.94,
        0.57,
        0.69,
        0.47,
      )
      ball(a, [0xffc599, 0xab6546, 0xee9a68][(i * 5 + j) % 3], b, y + 0.72, -j * 0.94, 0.43)
      if (j < 3) {
        for (const d of [-1, 1])
          box(a, ink, b + d * 0.074, y + 0.713, -j * 0.94 + 0.2, 0.036, 0.049, 0.024)
        box(a, ink, b, y + 0.631, -j * 0.94 + 0.193, 0.088, 0.022, 0.016)
      }
      ball(
        a,
        [ink, 0x874532, 0xf7b84a][(i + j * 2) % 3],
        b,
        y + 0.85,
        -j * 0.94 - 0.03,
        0.45,
        0.29,
        0.45,
      )
    }
  }
  // Zwei Arme je Person, mit einer einzigen Geometrie pro Rang.
  const arms = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshLambertMaterial(),
    n * rows * 2,
  )
  arms.instanceMatrix.setUsage(T.DynamicDrawUsage)
  arms.frustumCulled = false
  p.add(arms)
  const pivot = new T.Object3D()
  let count = 0,
    next = -1
  for (const [i, a] of people.entries()) {
    batch(a)
    for (const f of sections[i]) {
      f.slot = count
      const skin = new T.Color([0xffc599, 0xab6546, 0xee9a68][f.seed % 3])
      arms.setColorAt(count++, skin)
      arms.setColorAt(count++, skin)
    }
  }
  w.ticks.push((t) => {
    if (t < next && t > next - 0.13) return
    next = t + 1 / (w.q ? 24 : 12)
    for (const [i, a] of people.entries()) {
      const elapsed = w.crowdAge - (0.08 + 0.044 * i)
      const wave =
        elapsed <= 0 ? 0 : w.excitement * Math.min(1, elapsed * 6) * Math.max(0, 1 - elapsed / 2.1)
      a.position.x = 0.068 * w.watch * Math.cos(turn)
      a.position.z = 0.072 * Math.abs(w.watch) + 0.04 * wave
      a.position.y =
        (gallery ? 0.22 : 1) *
        (0.018 * Math.sin(2.6 * t + i) + wave * (0.19 + 0.069 * Math.sin(t * 13 + i)))
      for (const f of sections[i]) {
        const clap = 0.5 + 0.5 * Math.cos(t * (18 + (f.seed % 7)) + f.seed)
        const raise =
          Math.max(0, wave) * (f.seed % 5 === 1 ? 0.52 : 1) * (0.84 + 0.16 * Math.cos(f.seed))
        for (let k = 0; k < 2; k++) {
          const d = k ? 1 : -1
          const angle =
            -0.95 + raise * (f.seed % 3 === 0 ? 1.28 : 2.27) + 0.09 * Math.sin(t * 3 + f.seed)
          const x = d * (0.21 * Math.cos(angle) - 0.21 * clap * raise)
          const y = 0.23 * Math.sin(angle),
            z = 0.08 + 0.11 * clap * raise
          pivot.position.set(f.x + d * 0.235 + x, f.y + y + a.position.y, f.z + z)
          pivot.quaternion.setFromUnitVectors(armUp, armDir.set(x, y, z).normalize())
          pivot.scale.set(0.07, 0.252, 0.074)
          pivot.updateMatrix()
          arms.setMatrixAt(f.slot + k, pivot.matrix)
        }
      }
    }
    arms.instanceMatrix.needsUpdate = true
  })
  if (gallery) return p
  for (let i = -1; i <= 1; i++)
    panel(
      p,
      (i * n) / 3,
      0.56,
      0.6,
      n / 3 - 0.05,
      1,
      i ? 'NASSFUTTER' : 'SPORTS',
      i ? '#0464aa' : '#009f91',
    )
}
export function pavilion(w) {
  resort(w)
  const p = group(w.scene)
  tube(p, 0x76cb48, 0, -0.19, 1, 23, 0.35)
  for (let i = 0; i < 6; i++) {
    const r = 6.3 + i * 0.52,
      m = mesh(
        p,
        new T.RingGeometry(r, r + 0.514, 100),
        new T.MeshLambertMaterial({ color: i % 2 ? 0xf37053 : 0xff8855 }),
        0,
        0.008,
        0,
      )
    m.rotation.x = -PI / 2
  }
  for (let i = 0; i < 18; i++) {
    const a = i * 0.36
    if (Math.abs(Math.sin(a)) > 0.64)
      tree(p, 10 * Math.sin(a), 0, 10 * Math.cos(a), 0.72 + (i % 4) * 0.18, i % 2)
  }
  for (let i = -10; i <= 10; i++) {
    tube(p, white, i * 1.3, 0.46, -6, 0.085, 0.98)
    box(p, white, i * 1.3, 0.9, -6, 1.32, 0.09, 0.085)
  }
  for (const x of [-6, -4.5, 4.5, 6]) {
    tube(p, white, x, 2.15, -5, 0.065, 4.4)
    box(p, x < 0 ? 0xff5d43 : 0x0079c4, x + 0.49, 3.92, -5, 1, 0.65, 0.06)
  }
  batch(p)
  const disk = tube(w.scene, 0x19b6aa, 0, -0.09, 0.3, 11.4, 0.18)
  disk.receiveShadow = true
  for (const r of [5.28, 5.4]) {
    const ring = hoop(w.scene, white, 0, 0.008, 0.3, 1)
    ring.geometry = new T.TorusGeometry(r, 0.026, 5, 110)
    ring.rotation.x = PI / 2
  }
}

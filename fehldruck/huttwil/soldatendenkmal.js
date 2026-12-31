// Lage aus OSM 3063710820, REFRAME / LV95 minus Kartenursprung.
// Das Modell und die gekachelte Steinoberfläche werden lokal aufgebaut.
export function soldatendenkmal({ THREE: T, root, ground, height }) {
  const x = 185.303,
    z = -638.608,
    y = height(x, z)
  const group = new T.Group()
  group.position.set(x, y, z)
  group.name = 'Soldatendenkmal · Huttwil'
  // Vorderseite zum Weg, Blick über die Rückseite zum Dorf.
  group.rotation.y = 2.18
  root.add(group)
  const stone = new T.MeshStandardMaterial({ color: 0xb0ac98, roughness: 0.97 })
  const add = (shape, mat, a, b, c) => {
    const o = new T.Mesh(shape, mat)
    group.add(o)
    o.position.set(a, b, c)
    return o
  }
  let seed = 1939
  const random = () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296
  function slab(face) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 1024
    const c = canvas.getContext('2d')
    c.fillStyle = '#7f806e'
    c.fillRect(0, 0, 512, 1024)
    let row = 0
    for (const [top, end] of [
      [0, 88],
      [88, 201],
      [201, 322],
      [322, 406],
      [406, 529],
      [529, 636],
      [636, 824],
      [824, 889],
      [889, 1024],
    ]) {
      for (let pos = row++ % 2 ? -92 : -4; pos < 512;) {
        const width = top === 636 ? 555 : 137 + random() * 160
        const l = 161 + Math.floor(random() * 19)
        c.fillStyle = 'rgb(' + l + ',' + (l + 2) + ',' + (l - 10) + ')'
        c.fillRect(pos + 1, top + 1, width - 2, end - top - 2)
        c.fillStyle = '#f8f6df66'
        c.fillRect(pos + 1, top + 1, width - 2, 1)
        pos += width
      }
    }
    const pix = c.getImageData(0, 0, 512, 1024)
    for (let i = 0; i < pix.data.length; i += 4) {
      const v = (random() - 0.5) * 72 + (random() > 0.974 ? -60 : 0)
      for (let j = 0; j < 3; j++) pix.data[i + j] += v
    }
    c.putImageData(pix, 0, 0)
    if (face) {
      c.strokeStyle = c.fillStyle = '#343831'
      c.lineWidth = 3
      c.lineJoin = 'round'
      c.stroke(
        new Path2D(
          'M146 662 L171 666 L210 687 L261 678 L351 683 L351 691 L318 690 L314 710 L302 713 L295 700 L301 689 L259 688 L274 724 L242 724 L215 712 L202 711 L213 698 L167 672 L146 670 Z M225 694 L242 693 L253 708 L219 702 Z',
        ),
      )
      c.textAlign = 'center'
      c.font = '21px sans-serif'
      c.fillText('A K T I V D I E N S T   1 9 3 9 – 4 5', 256, 765, 353)
      c.fillText('T R E U   D E R   H E I M A T', 256, 795, 314)
      c.font = '13px sans-serif'
      c.fillText('H U T T W I L', 256, 849, 348)
    }
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    return new T.MeshStandardMaterial({ map, roughness: 0.97 })
  }
  const base = add(new T.BoxGeometry(2.45, 0.65, 2.45), stone, 0, 0.105, 0)
  const block = new T.BoxGeometry(2.22, 4.34, 2.22)
  const pos = block.attributes.position
  for (let i = 0; i < pos.count; i++)
    if (pos.getY(i) > 0) {
      pos.setX(i, pos.getX(i) * 0.66)
      pos.setZ(i, pos.getZ(i) * 0.66)
    }
  block.computeVertexNormals()
  const other = slab(false)
  const obelisk = add(block, [other, other, other, other, slab(true), other], 0, 2.6, 0)
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) < 3 || Math.abs(i) + Math.abs(j) > 7) continue
      const a = i * 0.545,
        b = j * 0.545
      const p = group.localToWorld(new T.Vector3(a, 0, b))
      add(new T.BoxGeometry(0.516, 0.115, 0.51), stone, a, height(p.x, p.z) - y - 0.03, b).rotation.y =
        random() * 0.065
    }
  const metal = new T.MeshStandardMaterial({ color: 0xc5c6bb, metalness: 0.48, roughness: 0.4 })
  add(new T.CylinderGeometry(0.028, 0.053, 6.5, 12), metal, -1.78, 3.12, -1.36)
  add(new T.SphereGeometry(0.073, 12, 8), metal, -1.78, 6.39, -1.36)
  const flag = document.createElement('canvas')
  flag.width = flag.height = 320
  const g = flag.getContext('2d')
  g.fillStyle = '#db1b23'
  g.fillRect(0, 0, 320, 320)
  g.fillStyle = 'white'
  g.fillRect(60, 130, 200, 60)
  g.fillRect(130, 60, 60, 200)
  const map = new T.CanvasTexture(flag)
  map.colorSpace = T.SRGBColorSpace
  const fabric = new T.PlaneGeometry(1.54, 1.54, 16, 6)
  const cloth = add(
    fabric,
    new T.MeshStandardMaterial({ map, side: T.DoubleSide, roughness: 0.81 }),
    -2.57,
    5.46,
    -1.36,
  )
  const v = cloth.geometry.attributes.position
  const fixed = v.array.slice()
  const ring = []
  for (const a of [-1, 1])
    for (const b of [-a, a]) {
      const q = group.localToWorld(new T.Vector3(1.23 * a, 0, 1.23 * b))
      ring.push(q.x, q.z)
    }
  ground.block(ring)
  const pole = group.localToWorld(new T.Vector3(-1.78, 0, -1.36))
  ground.post(pole.x, pole.z, 0.065)
  group.updateMatrixWorld()
  const ray = new T.Raycaster()
  function blocked(a, b) {
    if (
      Math.min(a.x, b.x) > x + 2 ||
      Math.max(a.x, b.x) < x - 2 ||
      Math.min(a.z, b.z) > z + 2 ||
      Math.max(a.z, b.z) < z - 2 ||
      Math.min(a.y, b.y) > y + 4.8
    )
      return false
    ray.ray.origin.copy(a)
    ray.ray.direction.copy(b).sub(a)
    ray.far = ray.ray.direction.length()
    ray.ray.direction.normalize()
    return ray.intersectObjects([base, obelisk], false).length > 0
  }
  function update(px, pz, t) {
    if (Math.hypot(px - x, pz - z) > 380) return
    for (let i = 0; i < v.count; i++) {
      const u = 0.77 - fixed[3 * i],
        h = fixed[3 * i + 1]
      const wave = Math.sin(7 * u + 1.2 * h - 4 * t)
      v.setXYZ(
        i,
        0.77 - 0.95 * u,
        h - u * (0.13 + 0.05 * Math.cos(4 * u - 3 * t)),
        u * (0.09 * wave + 0.066 * Math.sin(2 * t - u)),
      )
    }
    v.needsUpdate = true
    fabric.computeVertexNormals()
  }
  return { name: 'Soldatendenkmal', x, y, z, blocked, update }
}

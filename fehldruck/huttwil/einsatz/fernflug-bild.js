// Der UH-60 setzt in Huttwil auch das GLB eines Humvees an der Winde ab.
// Raketen, Bomben, Rotorwind und Flugzeuganimationen liegen in flugmodell88.
const T = globalThis.THREE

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
  return (rounds, service) => {
    parts.count = shots.count = 0
    for (const q of rounds) {
      if (q.id !== 'rocket') item(shots, q.pos, 0.05, 3.2, 0.05, 0xffd47b, q.v)
    }
    if (service) winch(service)
    for (const mesh of [parts, shots]) {
      mesh.visible = mesh.count > 0
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
    }
  }
}

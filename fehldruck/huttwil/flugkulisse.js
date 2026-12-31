// In der 53°-Übersicht teilen sich die statischen Kartendetails einer
// 120-m-Kachel je Form und Material einen Zeichenaufruf. Die Originalgruppen
// bleiben fürs Fernglas und für den Bodeneinsatz unverändert erhalten.
export function flugkulisse(node, T) {
  const teile = new Map()
  const luft = new T.Group()
  luft.matrixAutoUpdate = false
  for (const obj of node.children) {
    const g = obj.geometry
    if (!obj.isInstancedMesh || obj.matrixAutoUpdate || !g.attributes.pigment || !g.attributes.atlas)
      return node
    const key = [obj.material.id, obj.layers.mask, g.type, JSON.stringify(g.parameters)].join('/')
    if (!teile.has(key)) teile.set(key, [])
    teile.get(key).push(obj)
  }
  for (const liste of teile.values()) {
    const vorlage = liste[0]
    const flach = vorlage.geometry.type === 'PlaneGeometry'
    // Schrauben, Beschläge und ähnliche Kleinteile liegen im weiten
    // Luftbild typischerweise unter einem Pixel. Bei Schildern zählt
    // nur die tatsächliche Fläche, nicht die unbenutzte Tiefenachse.
    const funde = []
    for (const obj of liste) {
      const m = obj.instanceMatrix.array
      for (let j = 0; j < obj.count; j++) {
        const k = j * 16
        for (let p = k; p < k + (flach ? 8 : 12); p += 4) {
          if (m[p] ** 2 + m[p + 1] ** 2 + m[p + 2] ** 2 < 0.75 ** 2) continue
          funde.push(obj, j)
          break
        }
      }
    }
    const n = funde.length / 2
    if (!n) continue
    const geo = vorlage.geometry.clone()
    const farbe = new T.InstancedBufferAttribute(new Float32Array(4 * n), 4)
    const druck = new T.InstancedBufferAttribute(new Float32Array(4 * n), 4)
    geo.setAttribute('pigment', farbe)
    geo.setAttribute('atlas', druck)
    const mesh = new T.InstancedMesh(geo, vorlage.material, n)
    mesh.layers.mask = vorlage.layers.mask
    mesh.matrixAutoUpdate = false
    for (let i = 0; i < n; i++) {
      const obj = funde[2 * i],
        j = funde[2 * i + 1]
      const m = obj.instanceMatrix.array
      mesh.instanceMatrix.array.set(m.subarray(j * 16, j * 16 + 16), i * 16)
      farbe.copyAt(i, obj.geometry.attributes.pigment, j)
      druck.copyAt(i, obj.geometry.attributes.atlas, j)
    }
    mesh.computeBoundingSphere()
    luft.add(mesh)
  }
  return luft
}

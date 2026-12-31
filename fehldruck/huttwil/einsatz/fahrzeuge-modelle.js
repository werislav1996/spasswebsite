// Fünf GLBs aus der Fahrzeugwerkstatt. Lokale Fahrtrichtung −Z, Y nach oben.
// Die Angaben gehören zum jeweiligen Modell und sind in Metern.
const T = globalThis.THREE
const models = [
  {
    file: 'Mi8',
    title: 'Mi-8AMTSh',
    type: 'Transporthelikopter',
    air: true,
    mi: true,
    dist: 31.9,
    center: [0, 3.01, 1.26],
    front: [0, 2.12, -6.58],
    exit: -2.52,
    ropeX: 2.1,
    ropeH: 2.53,
    seats: [-1.34, -0.47, 0.4, 1.27],
    seatX: 0.88,
    seatY: 1.044,
    unitScale: 0.938,
    smoke: [0.91, 3.66, -0.25],
  },
  {
    file: 'UH60',
    title: 'UH-60M Black Hawk',
    type: 'Transporthelikopter',
    air: true,
    dist: 25,
    center: [0, 2.38, 0.37],
    front: [0, 2.08, -7.32],
    exit: -2.02,
    ropeX: 1.99,
    ropeH: 2.49,
    seats: [-1.04, -3.06],
    seatX: 0.85,
    seatY: 0.912,
    unitScale: 0.926,
    smoke: [0.78, 3.24, -1.06],
  },
  {
    file: 'BTR80',
    btr: true,
    title: 'BTR-80 RKHM',
    type: 'Radpanzer · 8 × 8',
    low: true,
    dist: 11.84,
    center: [0, 1.28, 0.25],
    front: [-0.391, 1.66, -1.735],
    driver: [-0.39, 0.653, -1.713],
    exit: 0.254,
    seats: [-0.555, 1.09],
    seatX: 0.585,
    seatY: 0.673,
    unitScale: 0.812,
    smoke: [0.52, 1.88, 2.52],
    radius: 0.553,
  },
  {
    file: 'Humvee',
    title: 'Humvee',
    type: 'Mannschaftstransporter · 4 × 4',
    low: true,
    hum: true,
    dist: 9.9,
    center: [0, 1.396, 0],
    front: [-0.639, 1.575, -0.176],
    driver: [-0.649, 0.594, -0.161],
    exit: 0.659,
    seats: [0.67],
    seatX: 0.639,
    seatY: 0.601,
    unitScale: 0.842,
    smoke: [0.47, 1.31, -1.43],
    radius: 0.463,
  },
  {
    file: 'Steinbock',
    title: 'K-71 Steinbock',
    type: 'Kampfpanzer · Kettenantrieb',
    tank: true,
    dist: 14.57,
    center: [0, 1.67, -0.38],
    front: [0, 1.344, -2.851],
    driver: [0, 0, 0],
    seats: [],
    unitScale: 1,
    smoke: [0.76, 1.76, 2.34],
    radius: 0.385,
  },
]
models.push({
  file: 'Apache',
  title: 'AH-64 Apache',
  air: true,
  apache: true,
  seats: [],
  center: [0, 1.9, 0],
  front: [0, 2.04, -3.72],
  smoke: [0, 2.78, 0.64],
})
// Länge, Breite und Höhe beziehen sich auf den Rumpf bzw. die Karosserie.
// Der Rotor braucht eine separate Prüfung in Flughöhe.
const tuning = {
  Mi8: [180, 10.6, 3.3, 4.1, 20, 10.8],
  UH60: [155, 10.7, 2.9, 3.7, 23, 8.5],
  BTR80: [195, 7.2, 2.76, 2.3, 12, 0],
  Humvee: [120, 4.9, 2.18, 2.6, 16, 0],
  Steinbock: [305, 7.16, 3.4, 2.55, 9, 0],
  Apache: [200, 6.66, 2.1, 3.85, 23, 7.4],
}
export const fuhrpark = Object.fromEntries(
  models.map((model) => {
    const [hp, length, width, h, top, rotor] = tuning[model.file]
    return [model.file, { ...model, hp, length, width, h, top, rotor }]
  }),
)

// Bordmarkierungen und Fernsilhouetten haben dieselbe Reichweite.
export function sichtweite(v, time) {
  return v.story || time < v.stripUntil ? 1100 : 720
}

// Begrenzter Reader für die unkomprimierten, in sich geschlossenen GLB-2.0-Dateien
// aus der Werkstatt. Keine zweite Three.js-Version und keine externen Texturen.
// BufferViews der fünf Assets sind dicht gepackt. Die Positions- und
// Rotationskanäle der Türen benutzen die eingebauten LINEAR-Sampler.
const types = { 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
const components = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
const names = { POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', TANGENT: 'tangent' }
// Die Originaldateien bleiben unverändert. Nur das auf dem Gerät gehaltene
// Bild wird verkleinert. Die WebGL-Wiederherstellung kann es erneut nutzen.
function verkleinern(image, limit) {
  const scale = limit / Math.max(image.width, image.height)
  if (scale >= 1) return image
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.width * scale))
  canvas.height = Math.max(1, Math.round(image.height * scale))
  const g = canvas.getContext('2d')
  if (!g) return image
  g.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}
async function textureFrom(bytes, mimeType, limit = Infinity) {
  if (typeof document === 'undefined') return null
  const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }))
  try {
    const image = await new T.ImageLoader().loadAsync(url)
    const map = new T.Texture(verkleinern(image, limit))
    map.flipY = false
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.colorSpace = T.SRGBColorSpace
    map.needsUpdate = true
    return map
  } finally {
    URL.revokeObjectURL(url)
  }
}
export async function lesenGLB(data, readTexture = textureFrom) {
  const dv = new DataView(data)
  if (dv.getUint32(0, true) !== 0x46546c67 || dv.getUint32(4, true) !== 2)
    throw Error('Unbekanntes Fahrzeugformat')
  const len = dv.getUint32(12, true),
    start = 28 + len
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, len)))
  function attribute(i) {
    const a = doc.accessors[i],
      view = doc.bufferViews[a.bufferView],
      width = components[a.type]
    const A = types[a.componentType]
    if (!A || !width || view.byteStride || a.sparse) throw Error('Unerwartetes Meshformat')
    const array = new A(data, start + (view.byteOffset || 0) + (a.byteOffset || 0), a.count * width)
    return new T.BufferAttribute(array, width, !!a.normalized)
  }
  // Die Räder des BTR referenzieren zehn separat eingebettete Kopien
  // desselben Bildes. Ein Dateivergleich vor dem Dekodieren reicht.
  const textures = []
  let queue = Promise.resolve()
  function texture(index) {
    const img = doc.images[doc.textures[index].source],
      view = doc.bufferViews[img.bufferView]
    const bytes = new Uint8Array(data, start + (view.byteOffset || 0), view.byteLength)
    for (const old of textures) {
      if (old.index === index) return old.map
      if (old.bytes.length !== bytes.length) continue
      let i = 0
      while (i < bytes.length && bytes[i] === old.bytes[i]) i++
      if (i === bytes.length) return old.map
    }
    const map = (queue = queue.then(() => readTexture(bytes, img.mimeType)))
    textures.push({ index, bytes, map })
    return map
  }
  const used = new Set(doc.meshes.flatMap((m) => m.primitives.map((p) => p.material)))
  const materials = await Promise.all(
    doc.materials.map(async (item, index) => {
      if (!used.has(index)) return null
      const p = item.pbrMetallicRoughness || {},
        rgba = p.baseColorFactor || [1, 1, 1, 1]
      const glass = item.alphaMode === 'BLEND'
      const map = p.baseColorTexture ? await texture(p.baseColorTexture.index) : null
      return new T.MeshStandardMaterial({
        name: item.name,
        map,
        color: new T.Color().fromArray(rgba),
        metalness: Math.min(p.metallicFactor ?? 0.1, 0.42),
        roughness: Math.max(p.roughnessFactor ?? 0.8, 0.62),
        alphaTest: item.alphaMode === 'MASK' ? (item.alphaCutoff ?? 0.5) : 0,
        transparent: glass,
        depthWrite: !glass,
        opacity: glass ? Math.min(0.33, rgba[3]) : 1,
        side: T.DoubleSide,
      })
    }),
  )
  const nodes = doc.nodes.map((n) => {
    const group = new T.Group()
    group.name = n.name
    if (n.translation) group.position.fromArray(n.translation)
    if (n.rotation) group.quaternion.fromArray(n.rotation)
    if (n.scale) group.scale.fromArray(n.scale)
    for (const prim of doc.meshes[n.mesh].primitives) {
      const geo = new T.BufferGeometry()
      for (const [tag, idx] of Object.entries(prim.attributes))
        if (names[tag]) geo.setAttribute(names[tag], attribute(idx))
      geo.setIndex(attribute(prim.indices))
      // Die Werkstatt exportiert die lokalen Grenzen jedes Teilnetzes.
      // So muss der erste Schwenk nicht jeden einzelnen Scheitelpunkt
      // für die Sichtprüfung lesen. Kollisionen nutzen eigene Volumen.
      const pos = doc.accessors[prim.attributes.POSITION]
      if (pos.min && pos.max) {
        geo.boundingBox = new T.Box3(new T.Vector3(...pos.min), new T.Vector3(...pos.max))
        geo.boundingSphere = geo.boundingBox.getBoundingSphere(new T.Sphere())
      } else geo.computeBoundingSphere()
      group.add(new T.Mesh(geo, materials[prim.material]))
    }
    return group
  })
  const body = new T.Group()
  doc.nodes.forEach((n, i) => n.children?.forEach((j) => nodes[i].add(nodes[j])))
  for (const i of doc.scenes[doc.scene].nodes) body.add(nodes[i])
  const doors = []
  for (const a of doc.animations)
    if (a.name.includes('Door')) {
      const { sampler, target } = a.channels[0],
        tr = a.samplers[sampler]
      const time = attribute(tr.input).array,
        values = attribute(tr.output).array
      const translation = target.path === 'translation'
      const interpolant = translation
        ? new T.LinearInterpolant(time, values, 3)
        : new T.QuaternionLinearInterpolant(time, values, 4)
      doors.push({ name: a.name, translation, duration: time[time.length - 1], interpolant })
    }
  return { body, doors }
}
function kopie(source) {
  const body = source.body.clone(true),
    materials = new Map()
  body.traverse((m) => {
    if (!m.isMesh) return
    if (!materials.has(m.material)) materials.set(m.material, m.material.clone())
    m.material = materials.get(m.material)
  })
  const doors = source.doors.map((d) => ({ ...d, node: body.getObjectByName(d.name) }))
  return { body, doors, materials }
}

// Alle Fahrzeuge eines Einsatzes teilen die Geometrie und die Bilddaten.
// Lack, Türen, Rotoren und Schaden werden pro Fahrzeug animiert.
export function fahrzeuglager(ctx = {}, readTexture = textureFrom) {
  const copies = new Map()
  const bilder = new Map()
  const wartend = new Map()
  const ressourcen = new Set()
  const { renderer } = ctx
  const limit = () => (ctx.grafik?.schonend ? 256 : ctx.mobile ? 512 : 1024)
  const controller = new AbortController()
  const { signal } = controller
  let laufend

  async function lesen(id) {
    signal.throwIfAborted()
    const url = new URL('./modelle/' + id + '.glb', import.meta.url)
    const r = await fetch(url, { signal })
    if (!r.ok) throw Error(id + ' · HTTP ' + r.status)
    const maps = []
    const source = await lesenGLB(await r.arrayBuffer(), async (bytes, mime) => {
      signal.throwIfAborted()
      const map = await readTexture(bytes, mime, limit())
      if (map) maps.push(map)
      return map
    })
    signal.throwIfAborted()
    source.body.traverse((o) => {
      if (!o.isMesh) return
      ressourcen.add(o.geometry)
      ressourcen.add(o.material)
    })
    for (const map of maps) ressourcen.add(map)
    if (maps.length && renderer?.initTexture) {
      bilder.set(id, maps)
      wartend.set(id, [...maps])
    }
    return source
  }
  async function load(id) {
    signal.throwIfAborted()
    if (!fuhrpark[id] || id === 'Apache') throw Error('Fahrzeug fehlt')
    if (!copies.has(id)) {
      // Auch Auftragsfahrzeuge und Aussenlasten belegen nur einen Ladeplatz.
      const read = laufend ? laufend.then(() => lesen(id)) : lesen(id)
      const fertig = () => {
        if (laufend === job) laufend = null
      }
      const job = read.then(fertig, () => {
        copies.delete(id)
        fertig()
      })
      laufend = job
      copies.set(id, read)
    }
    const source = await copies.get(id)
    signal.throwIfAborted()
    return kopie(source)
  }
  function render(vorrang) {
    if (!wartend.size || renderer.getContext?.().isContextLost()) return false
    const id = wartend.has(vorrang) ? vorrang : wartend.keys().next().value
    const maps = wartend.get(id)
    const map = maps.pop()
    const klein = verkleinern(map.image, limit())
    if (klein !== map.image) {
      map.image = klein
      map.needsUpdate = true
    }
    renderer.initTexture(map)
    if (!maps.length) wartend.delete(id)
    return true
  }
  function contextLost() {
    // Auch die derzeit nicht sichtbaren Modelle haben noch WebGL-Listener
    // des alten Kontexts. Die Geometrie- und Bilddaten bleiben verfügbar.
    for (const res of ressourcen) res.dispose()
  }
  function restore() {
    wartend.clear()
    for (const [id, maps] of bilder) wartend.set(id, [...maps])
  }
  function dispose() {
    controller.abort()
    contextLost()
    ressourcen.clear()
    copies.clear()
    bilder.clear()
    wartend.clear()
  }
  return { load, render, contextLost, restore, dispose, ready: (id) => !wartend.has(id) }
}

// Ohne WebGL kann der Reader auch einzeln für die Modellprüfung laufen.
const dateien = fahrzeuglager()
export const loadModel = dateien.load

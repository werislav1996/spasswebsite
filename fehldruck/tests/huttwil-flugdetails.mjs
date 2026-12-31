// node fehldruck/tests/huttwil-flugdetails.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { flugdetails } from '../huttwil/flugdetails.js'
import { drawTerrain } from '../huttwil/terrain.js'
import { sichtweite } from '../huttwil/sichtweite.js'
const { createAirspace } = await import('../huttwil/einsatz/luftraum.js')
const T = globalThis.THREE

// Alle 48 gleichzeitig sichtbaren Fernziele beim ersten Kontakt prüfen.
// Danach die Deckung gestaffelt aktualisieren. Der Schütze erhält unabhängig
// davon sofort die aktuelle Sicht, auch bei einer neu aufgetauchten Deckung.
let sicht = true,
  rauch = false,
  anfragen = 0
const ctx = {
  time: 0,
  camera: new T.PerspectiveCamera(),
  infantry: { units: [] },
  vehicles: { list: [] },
  visible: () => {
    anfragen++
    return sicht && !rauch
  },
  arsenal: { obscured: () => rauch },
}
const {
  hof,
  s: { luftraum },
} = createAirspace(ctx)
const b = { x: 0, y: 320, z: 178 }
const ac = (hof.luft = { art: 'ac', x: 0, z: 0, ab: 0, bildwinkel: 53, origin: { x: 0, z: 0 } })
const gruppe = Array.from({ length: 48 }, (_, i) => ({ x: 200 + i, z: -200, y: 0, hp: 100 }))
const probe = (e) => luftraum.zeichensicht(b, e, luftraum.punkt(e))
assert.ok(gruppe.every(probe))
assert.equal(anfragen, gruppe.length)
let spitze = 0
for (let j = 1; j <= 60; j++) {
  ctx.time = j / 60
  const vorher = anfragen
  b.x += 0.1
  assert.ok(gruppe.every(probe))
  spitze = Math.max(spitze, anfragen - vorher)
}
assert.ok(spitze <= 16)
assert.equal(anfragen, 48 * 13)
const u = gruppe[0]
sicht = false
assert.equal(luftraum.sichtbar(b, u), false)
rauch = true
assert.equal(probe(u), false)
rauch = false
u.z += 1
assert.equal(probe(u), false)
sicht = true
assert.equal(probe({ ...u }), true)
u.x = u.z = 0
assert.equal(probe(u), true)
u.hp = 0
assert.equal(probe(u), false)
const v = { ...gruppe[3], h: 2 }
assert.equal(probe(v), true)
sicht = false
assert.equal(probe(v), false)
hof.luft = { ...ac, art: 'predator' }
assert.equal(probe(gruppe[7]), false)

// Erst die nächste Kachel. Neue Schwenks, Zoom und Ausstieg verwerfen
// alte Aufträge. Auch nach einem Abbruch bleibt die alte Kachel sichtbar.
const luft = flugdetails()
assert(luft.planen(ac))
let jobs = []
for (const d of [6, 4, 7, 2, 5, 0, 1, 3]) luft.merken(d, () => jobs.push(d))
luft.weiter()
assert(jobs.length > 0 && jobs.length <= 3)
assert.deepEqual(jobs, [0, 1, 2].slice(0, jobs.length))
assert(!luft.planen(ac))
ac.x = 48
assert(luft.planen(ac))
const n = jobs.length
luft.weiter()
assert.equal(jobs.length, n)
luft.merken(1, () => {
  jobs.push('Beginn')
  return false
})
luft.weiter()
assert.equal(jobs.length, n + 1)
luft.verlassen()
luft.weiter()
assert.equal(jobs.length, n + 1)
assert(luft.planen(ac))

const root = new T.Group()
const update = drawTerrain({
  THREE: T,
  root,
  material: () => new T.MeshBasicMaterial(),
  height: (x, z) => 0.001 * x + 0.002 * z,
})
update(0, 0)
const kachel = () => root.children.find((o) => o.name === 'Gelände 600/0')
const vorher = kachel()
assert(vorher)
ac.x = 670
ac.z = 110
ac.bildwinkel = 2
assert(luft.planen(ac))
update(ac.x, ac.z, luft)
assert.equal(kachel(), vorher)
for (let i = 0; i < 500 && kachel() === vorher; i++) luft.weiter()
assert(kachel().geometry.attributes.position.count > vorher.geometry.attributes.position.count)
const scharf = kachel()
ac.x += 60
assert(luft.planen(ac))
update(ac.x, ac.z, luft)
assert.equal(kachel(), scharf)
luft.verlassen()
update(0, 0)
assert.equal(kachel().geometry.attributes.position.count, vorher.geometry.attributes.position.count)
assert.equal(root.children.length, new Set(root.children.map((c) => c.name)).size)

// Nur die Übersicht bündelt die statischen Modelle. Lage, Farb- und
// Texturdaten bleiben den richtigen Instanzen zugeordnet.
const detail = new T.Group()
const material = new T.MeshBasicMaterial()
const original = []
for (const x of [8, 36]) {
  const geo = new T.BoxGeometry()
  const farbe = new T.InstancedBufferAttribute(new Float32Array([0, 0, 0, 0, x, 1, 2, 3]), 4)
  const atlas = new T.InstancedBufferAttribute(new Float32Array([1, 1, 1, 1, 5, x, 7, 8]), 4)
  geo.setAttribute('pigment', farbe)
  geo.setAttribute('atlas', atlas)
  const obj = new T.InstancedMesh(geo, material, 2)
  obj.layers.enable(2)
  obj.matrixAutoUpdate = false
  obj.setMatrixAt(0, new T.Matrix4().makeScale(0.1, 0.1, 0.1).setPosition(x, 1, 12))
  obj.setMatrixAt(1, new T.Matrix4().makeTranslation(x, 3, 12))
  obj.computeBoundingSphere()
  original.push(obj)
  detail.add(obj)
}
const cull = sichtweite(detail, T, true)
const sichtbar = () => {
  const list = []
  detail.traverseVisible((o) => {
    if (o.isInstancedMesh) list.push(o)
  })
  return list
}
cull(10, 10, true)
const [batch] = sichtbar()
assert.equal(sichtbar().length, 1)
assert.equal(batch.count, 2)
assert.equal(batch.layers.mask, original[0].layers.mask)
for (const [i, x] of [8, 36].entries()) {
  assert.equal(batch.instanceMatrix.array[i * 16 + 12], x)
  assert.equal(batch.geometry.attributes.pigment.getX(i), x)
  assert.equal(batch.geometry.attributes.atlas.getY(i), x)
}
cull(10, 10, false)
assert.deepEqual(sichtbar(), original)
cull(1000, 1000, true)
assert.equal(sichtbar().length, 0)
cull(10, 10, true)
assert.equal(sichtbar()[0], batch)
// Für einen Grafikneustart alle abgehängten Originalgruppen erreichen,
// ohne die im Zoom und in der Übersicht montierte Auswahl zu verändern.
function abseits() {
  const meshes = []
  cull.einsammeln(o => { if (o.isInstancedMesh) meshes.push(o) })
  return meshes
}
assert.deepEqual(abseits(), original)
assert.deepEqual(sichtbar(), [batch])
cull(10, 10, true, 110)
assert.deepEqual(abseits(), [batch])
assert.deepEqual(sichtbar(), original)
cull(1000, 1000, true)
assert.deepEqual(abseits(), [...original, batch])
assert.equal(sichtbar().length, 0)
cull.einsammeln()
assert.equal(sichtbar().length, 3)
console.log(
  'AC-130 · 48 Ziele, 12 Hz Verdeckung, höchste gleichzeitige Prüfzahl',
  spitze,
  '· Zoom und Rückkehr zum Boden OK',
)

// node fehldruck/tests/huttwil-flugkarte.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { flugdetails } from '../huttwil/flugdetails.js'
import { drawTerrain } from '../huttwil/terrain.js'
const T = globalThis.THREE

// Flug und Zoom haben keinen Einfluss auf die eigentlichen Zielkoordinaten.
// Ein kurzer Schwenk und die Bewegung der Plattform heben die Arbeit
// am vorherigen Bild nicht auf. Das gilt auch vor dem ersten Zoom.
const arten = ['ac', 'predator', 'reaper', 'apache', 'a10', 'blackhawk', 'littlebird']
for (const art of arten) {
  const plan = flugdetails()
  const kamera = { position: { x: 17, z: 46 } }
  const a = { art, x: 50, z: 100, stufe: 0, bildwinkel: 53 }
  if (art === 'ac' || art === 'predator') a.origin = { x: 17, z: 46 }
  assert(plan.planen(a, kamera))
  const reihe = []
  for (const d of [100, 0, 50]) plan.merken(d, () => reihe.push(d))
  assert(!plan.weiter(true))
  assert.deepEqual(reihe, [0])
  for (let i = 0; i < 7; i++) {
    kamera.position.x++
    if (art === 'predator') a.origin.x++
    assert(!plan.planen(a, kamera))
  }
  assert(plan.weiter() || plan.weiter())
  assert.deepEqual(reihe, [0, 50, 100])
  assert(plan.planen(a, kamera))
  assert.equal(plan.vorlauf, 24)
  a.stufe = 2
  a.zoom = true
  assert(plan.planen(a, kamera))
  assert.equal(plan.stufe, 2)
  const anfang = { x: a.x, z: a.z }
  for (let i = 0; i < 50; ++i) {
    a.zoom = !a.zoom
    a.stufe = i % 3
    a.bildwinkel = [53, 15, 2][a.stufe]
    assert(!plan.planen(a, kamera))
  }
  assert.deepEqual({ x: a.x, z: a.z }, anfang)
  a.x += 31
  assert(plan.planen(a, kamera))
  assert.equal(plan.vorlauf, 0)
}

// Keine Lücke zwischen zwei Detailstufen. Erst die vollständige
// Kachel ersetzt die grobe Geometrie. Wiederholtes Zoomen behält
// den Puffer, auch wenn die Drohne inzwischen etwas versetzt steht.
const root = new T.Group()
const boden = drawTerrain({
  THREE: T,
  root,
  material: () => new T.MeshBasicMaterial(),
  height: (x, z) => Math.sin(x) + Math.cos(z),
})
const plan = flugdetails()
const kamera = { position: { x: 650, z: -104 } }
const a = { art: 'reaper', x: 620, z: -80 }
const kachel = () => root.children.find(m => m.name === 'Gelände 600/-200')
const groesse = m => m.geometry.attributes.position.count
boden(0, 0)
const alt = kachel()
const original = root.children.map(m => [m.name, groesse(m)]).sort()
for (let i = 0; i < 700 && groesse(kachel()) < 40401; i++) {
  if (plan.planen(a, kamera)) boden(a.x, a.z, plan)
  plan.weiter(true)
  assert(kachel().visible)
}
assert.notEqual(kachel(), alt)
const nah = kachel()
assert.equal(groesse(nah), 40401)
assert(nah.geometry.boundingSphere.radius > 140)
for (let i = 0; i < 50; i++) {
  a.zoom = !a.zoom
  kamera.position.x += 0.1
  if (plan.planen(a, kamera)) boden(a.x, a.z, plan)
  plan.weiter(true)
  assert.equal(kachel(), nah)
}
// Erst Flug im Heli, dann Rückkehr auf den Boden. Die alte Geometrie
// bleibt bis zur Abarbeitung der Aufträge sichtbar und die fertige
// Umgebung entspricht exakt dem gewöhnlichen Bodenaufbau.
kamera.position.x = 0
assert(plan.planen(null, kamera, 0, 0))
boden(0, 0, plan)
assert(plan.planen(null, kamera, 0, 0, true))
boden(0, 0, plan)
assert.equal(kachel(), nah)
let bilder = 0
while (!plan.weiter(true)) assert(++bilder < 3000)
assert(bilder > 1)
assert.deepEqual(root.children.map(m => [m.name, groesse(m)]).sort(), original)
assert(root.children.every(m => m.visible))
plan.verlassen()
assert.equal(plan.aktiv, false)
const fertig = kachel()
boden(0, 0)
assert.equal(kachel(), fertig)

// Gleiche Position und gleicher Sonnenstand nach dem Verlust. Im hohen
// Orbit wird die geleerte Schattenkarte nicht gelesen. Beim ersten
// tieferen Blick steht sie sofort wieder zur Verfügung.
globalThis.matchMedia = () => ({ matches: true })
globalThis.document = { createElement: () => ({ getContext: () => ({}) }) }
const { printWorld } = await import('../huttwil/ink.js')
const { spieluhr } = await import('../huttwil/tageslauf.js')
const uhr = spieluhr()
uhr.stellen('lauf', 12, 'klar', true)
const s = uhr.tick()
let ziel, material, anzahl = 0
const renderer = {
  domElement: { height: 392 },
  setRenderTarget(t) { if (t) ziel = t },
  getRenderTarget() { return null },
  render(szene) {
    material = szene.overrideMaterial
    anzahl++
  },
}
const welt = printWorld(renderer, new T.Scene(), new T.Group(), { uniforms: {} })
const tiefe = welt.material(0).uniforms.buildingsDepth
const schatten = y => welt.shade(0, 0, 0, s, { optik: { y } })
schatten(50)
schatten(50)
assert.equal(anzahl, 1)
let frei = 0
for (const teil of [ziel, material]) teil.addEventListener('dispose', () => frei++)
welt.shade.dispose()
assert.equal(frei, 2)
welt.shade.invalidate()
schatten(340)
assert.equal(tiefe.value, null)
assert.equal(anzahl, 1)
schatten(50)
assert.equal(anzahl, 2)
assert.equal(tiefe.value, ziel.depthTexture)
console.log('Huttwil · 7 Flugstationen, Vorladen, je 50 Zoomwechsel, Landung und Grafikneustart.')

// node fehldruck/tests/huttwil-adlerauge-baeume.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import './swiss-three.mjs'
import { loadTerrain } from '../huttwil/terrain.js'
import { drawTrees } from '../huttwil/trees.js'
const request = globalThis.fetch
globalThis.fetch = async (url) => new Response(await readFile(url))
const { height } = await loadTerrain()
globalThis.fetch = request
const trees = JSON.parse(await readFile(new URL('../huttwil/data/trees.json', import.meta.url))).filter(
  ([x, z]) => x / 4 > -740 && x / 4 < 220 && z / 4 > -660 && z / 4 < -210,
)
// Für den Sichttest alle gemessenen Kronen ohne Garten- und Strassenfilter.
const pen = new Proxy(
  { getImageData: () => ({ data: new Proxy({}, { get: () => 128 }) }) },
  { get: (o, k) => o[k] ?? (() => {}) },
)
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
const root = new THREE.Group()
const material = () => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
const model = {
  root,
  THREE,
  height,
  trees,
  material,
  ways: { areas: [], cover: () => '' },
  ground: { occupied: () => false },
  footEdge: () => false,
}
const update = drawTrees(model)
const x = 185.303 - 4,
  z = -638.608 + 3
const eye = new THREE.Vector3(x, height(x, z) + 1.4, z)
const aim = new THREE.Vector3(-319.2, 0.1, -249.1)
const sniper = new THREE.Vector3(-333.2, 3.75, -262.2)
const signal = new THREE.Vector3(-429, height(-429, -273) + 1.32, -273)
const points = [aim, sniper, signal]
const ray = new THREE.Raycaster()
function render() {
  update(x, z)
  root.updateMatrixWorld(true)
}
function hits() {
  return points.map((point) => {
    ray.far = point.distanceTo(eye)
    ray.set(eye, point.clone().sub(eye).normalize())
    return ray.intersectObjects(root.children).length
  })
}
function vertices() {
  return root.children.reduce((sum, g) => sum + g.geometry.attributes.position.count, 0)
}
render()
const before = hits(),
  count = vertices()
assert(before.some((n) => n > 0))
update.baumsicht(eye, points)
render()
assert.deepEqual(hits(), [0, 0, 0])
assert(vertices() < count && vertices() > 0.75 * count)
const meshes = root.children.slice()
update.baumsicht(eye, points)
render()
assert.deepEqual(root.children, meshes)
update.baumsicht()
render()
assert.deepEqual(hits(), before)
assert.equal(vertices(), count)
console.log('Adlerauge · freie Sicht auf Zug, Dach und Signal. Baumkronen danach wiederhergestellt.')

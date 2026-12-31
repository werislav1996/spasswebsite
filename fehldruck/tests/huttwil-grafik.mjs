// node fehldruck/tests/huttwil-grafik.mjs
import assert from 'node:assert/strict'
import { grafikFreigeben, kartenGrafik } from '../huttwil/einsatz/grafik.js'
import './swiss-three.mjs'

const T = globalThis.THREE
function probe(quality) {
  let ratio = 1, wechsel = 0
  const domElement = { width: 810, height: 392 }
  const renderer = {
    domElement,
    getPixelRatio: () => ratio,
    setDrawingBufferSize(w, h, dpr) {
      ratio = dpr
      wechsel++
      domElement.width = Math.floor(w * dpr)
      domElement.height = Math.floor(h * dpr)
    },
  }
  const options = { quality, low: false }
  const g = kartenGrafik({ renderer, options })
  const frames = (n, ms) => {
    for (let i = 0; i < n; i++) g.messen(ms)
  }
  return { g, options, frames, canvas: domElement, wechsel: () => wechsel }
}
const { g, options, frames, canvas, wechsel } = probe('auto')
g.resize(810, 392, 3, true)
assert.equal(canvas.width, 1280)
g.resize(810, 392, 3, true)
assert.equal(wechsel(), 1)
// Einmaliges Laden und kurze Aussetzer lösen kein Leeren des Puffers aus.
g.messen(420)
frames(120, 1000 / 60)
assert.equal(wechsel(), 1)
frames(100, 74)
assert.equal(canvas.width, 704)
assert.equal(options.low, true)
const vorher = wechsel()
frames(60, 16)
assert.equal(wechsel(), vorher)
frames(160, 16)
assert.ok(canvas.width > 704)
g.resize(392, 810, 3, true)
assert.ok(canvas.height > canvas.width)
assert.equal(g.ausfaelle, 0)
const ultra = probe('ultra')
ultra.g.resize(810, 392, 3, true)
ultra.frames(150, 50)
assert.equal(ultra.canvas.width, 1920)
ultra.g.verlust()
assert.equal(ultra.wechsel(), 1)
ultra.g.resize(810, 392, 3, true)
assert.equal(ultra.canvas.width, 768)
assert.ok(ultra.g.schonend && ultra.options.low)
ultra.g.verlust()
ultra.g.resize(810, 392, 3, true)
assert.ok(ultra.canvas.width < 768)
assert.equal(ultra.g.ausfaelle, 2)
assert.equal(ultra.options.quality, 'ultra')

// Abgehängte Kacheln teilen sich das Material und die Daten der aktiven.
// Weder das Besuchen noch die Freigabe darf die Szene umhängen.
const scene = new T.Scene(), ausserhalb = new T.Group()
const mesh = new T.BoxGeometry(), tex = new T.Texture()
const m = new T.MeshBasicMaterial({ map: tex })
const shader = new T.ShaderMaterial({ uniforms: { bild: { value: tex } } })
const obj = new T.InstancedMesh(mesh, m, 1)
scene.add(obj)
ausserhalb.add(new T.Mesh(mesh, [m, shader]))
const freigaben = []
for (const teil of [obj, mesh, tex, m, shader]) teil.addEventListener('dispose', () => freigaben.push(teil))
grafikFreigeben({
  scene, einsammeln: (visit) => ausserhalb.traverse(visit),
  shade: { dispose: () => freigaben.push('Tiefenbild') },
  renderer: { renderLists: { dispose: () => freigaben.push('Zeichenliste') } },
})
assert.equal(freigaben.length, 7)
assert.equal(new Set(freigaben).size, 7)
assert.equal(ausserhalb.parent, null)
assert.equal(obj.parent, scene)
assert.ok(mesh.attributes.position.array.length > 0)
console.log('Huttwil · Puffergrenzen, Last, Auflösungswechsel, 2 Ausfälle und gemeinsame GPU-Ressourcen.')

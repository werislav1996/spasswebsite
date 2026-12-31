// node fehldruck/tests/huttwil-sichtlinie.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import './swiss-three.mjs'
import { dachformen, dachnetz } from '../huttwil/dachnetz.js'
import { loadTerrain } from '../huttwil/terrain.js'
import { loadWays, sidewalks } from '../huttwil/ways.js'
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const V = THREE.Vector3

// Vergleich mit denselben geneigten Dächern und Aufbauten in einer
// einzigen Rasterzelle. Dort muss jeder Strahl alle Formen prüfen.
function karte(mass) {
  const form = dachformen()
  const p = (x, y, z) => [4 + mass * x, y, 4 + mass * z]
  form.platte(1, p(4, 8, 4), p(28, 17, 4), p(28, 17, 19), p(4, 8, 19))
  form.platte(2, p(-25, 3, -51), p(19, 3, -51), p(19, 4, -50.5), p(-25, 4, -50.5))
  form.sperre(...p(-32, 20, 37), 7 * mass, 12 * mass, 0.45)
  const netz = dachnetz({ buildings: [{ id: 1 }, { id: 2 }], dachformen: form })
  return { netz, punkt: (x, y, z) => new V(...p(x, y, z)) }
}
const { netz, punkt } = karte(1)
const klein = karte(1 / 512)
// Bei (8,8) berührt der Strahl das Haus ausschliesslich in der Zelle
// rechts oben. Weder die vorherige noch die nächste Zelle enthält es.
const ecke = [punkt(-20, 7, 28), punkt(28, 7, -20)]
assert(!netz.sichtbar(...ecke))
assert(!netz.sichtbar(...ecke.reverse()))
assert(netz.sichtbar(punkt(-20, 8, 28), punkt(28, 8, -20)))
assert(!netz.sichtbar(punkt(-32, 40, 37), punkt(-32, 12, 37)))
assert(netz.sichtbar(punkt(4, 340, 4), punkt(4, 8, 4)))
assert(!netz.sichtbar(punkt(4, 340, 4), punkt(4, 7.9, 4)))
let seed = 130
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const position = () => [random() * 240 - 120, random() * 30 - 5, random() * 240 - 120]
for (let i = 0; i < 3000; i++) {
  const a = position(),
    b = position()
  if (i % 5 === 0) a[0] = b[0]
  if (i % 7 === 0) a[2] = b[2]
  assert.equal(
    netz.sichtbar(punkt(...a), punkt(...b)),
    klein.netz.sichtbar(klein.punkt(...a), klein.punkt(...b)),
  )
}

// Die Zielsuche muss exakt denselben letzten freien Punkt wie bei
// erneuter Prüfung jedes vollständigen Strahls liefern, auch im Raum.
const ctx = {
  scene: new THREE.Group(),
  height: (x, z) => (x > 40 && x < 47 ? 10 : Math.sin(z / 7) - 1),
  infantry: { insideVisible: (a, b) => (a.y < 0 ? b.z < 70 : undefined) },
  monument: { blocked: (a, b) => a.x === 140 && b.z >= 189 },
  arsenal: { deckt: (a, b) => a.x === 150 && b.z >= 95 },
}
const ganz = createCombat({ ...ctx, netz: { sichtbar: (a, b) => netz.sichtbar(a, b) } })
let strecke = 0
const schnell = createCombat({
  ...ctx,
  netz: {
    sichtbar(a, b, ab) {
      strecke += a.distanceTo(b) * (1 - ab)
      return netz.sichtbar(a, b, ab)
    },
  },
})
const vor = new V(0, 0, 1)
assert.equal(schnell.trace(new V(0, 330, -620), vor, 1250), 1250)
assert(Math.abs(strecke - 1250) < 1e-6)
for (const x of [-28, 8, 13, 140, 150]) {
  const a = new V(x, 1, -760)
  assert.equal(schnell.trace(a, vor), ganz.trace(a, vor))
}
assert.equal(schnell.trace(new V(0, -2, 0), vor), 69.9765625)
for (let i = 0; i < 240; i++) {
  const a = new V(-300, 330, 720)
  const v = new V(...position()).sub(a).normalize()
  assert.equal(schnell.trace(a, v, 1250), ganz.trace(a, v, 1250))
}
// Höhenfilter auf echten Strassendreiecken, Stegen, Treppen und genau
// an den 32-m-Nähten. Die Referenz wertet stets die volle Gehhöhe aus.
const fetchBefore = globalThis.fetch
globalThis.fetch = async (url) => new Response(await readFile(url))
const [terrain, ways] = await Promise.all([loadTerrain(), loadWays()]).finally(() => {
  globalThis.fetch = fetchBefore
})
const { height } = sidewalks(ways, terrain.height)
for (const [x, z] of [
  [-340, -213],
  [-351, -215],
  [72, -430],
  [80, -229],
  [132, -246],
  [-207, -241],
  [291, -201],
]) {
  const y = height(x, z)
  assert(height.hoeher(x, z, y - 1e-6))
  assert(!height.hoeher(x, z, y))
}
for (let i = 0; i < 12000; i++) {
  const x = i % 3 ? random() * 4000 - 2200 : Math.floor(random() * 80 - 40) * 32
  const z = i % 5 ? random() * 2200 - 1200 : Math.floor(random() * 60 - 30) * 32
  const y = height(x, z)
  for (const h of [y - 1e-5, y, y + 1, y + 300]) assert.equal(height.hoeher(x, z, h), y > h)
}
const boden = createCombat({ ...ctx, netz, height })
const alleProben = createCombat({ ...ctx, netz, height: (x, z) => height(x, z) })
for (let i = 0; i < 80; i++) {
  const a = new V(-400, 340, 620)
  const b = new V(random() * 900 - 440, 4, -230 + 80 * Math.sin(i))
  const v = b.clone().sub(a).normalize()
  assert.equal(boden.trace(a, v, 1250), alleProben.trace(a, v, 1250))
  assert.equal(boden.clear(b, a), alleProben.clear(b, a))
}
console.log('Huttwil · Sichtlinien über Zellgrenzen, Dachkanten, Aufbauten, Terrain und Innenräume geprüft.')

// node fehldruck/tests/huttwil-fahrzeuglager.mjs
// Echte Fahrzeugdateien und Three-Objekte. Statt einer Grafikkarte zählt
// dieser Test die Bilddekodierungen und Übertragungen je Bild.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { setImmediate } from 'node:timers/promises'
import './swiss-three.mjs'
const { fahrzeuglager } = await import('../huttwil/einsatz/fahrzeuge-modelle.js')
const fetch = globalThis.fetch
const dateien = []
const uploads = []
let aktiv = 0, bilder = 0, verloren = false
const ctx = {
  mobile: true,
  grafik: { schonend: false },
  renderer: {
    getContext: () => ({ isContextLost: () => verloren }),
    initTexture: (map) => uploads.push(map),
  },
}
const laden = async (url, { signal }) => {
  assert.equal(aktiv, 0, 'Keine weitere Datei während der Bilddekodierung holen')
  dateien.push(url.pathname.split('/').pop())
  return new Response(await readFile(url, { signal }))
}
const decode = async (bytes, mime, limit) => {
  assert.equal(aktiv++, 0, 'Nur ein Bild gleichzeitig dekodieren')
  assert.ok(bytes.length && mime.startsWith('image/'))
  await setImmediate()
  bilder++
  aktiv--
  return new THREE.Texture({ width: limit, height: limit })
}
const lager = fahrzeuglager(ctx, decode)
const original = globalThis.document
globalThis.fetch = laden
globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {} }) }) }
try {
  const ids = ['BTR80', 'UH60', 'Mi8', 'Humvee', 'Steinbock']
  const [btr, heli, , , , zweiter] = await Promise.all([...ids, 'UH60'].map(lager.load))
  assert.deepEqual(dateien, ids.map((id) => id + '.glb'))
  assert.equal(bilder, 18) // 9 BTR, 7 UH-60, je eine für Mi-8 und Humvee
  assert.equal(uploads.length, 0)
  assert.ok(lager.ready('Steinbock'))
  const netz = (copy) => copy.body.getObjectByName('Hull').children.find((m) => m.material.map)
  assert.equal(netz(heli).geometry, netz(zweiter).geometry)
  assert.equal(netz(heli).material.map, netz(zweiter).material.map)
  assert.notEqual(netz(heli).material, netz(zweiter).material)
  assert.notEqual(heli.doors[0].node, zweiter.doors[0].node)
  let freigaben = 0
  netz(btr).geometry.addEventListener('dispose', () => freigaben++)
  netz(heli).material.map.addEventListener('dispose', () => freigaben++)
  function senden(limit) {
    uploads.length = 0
    for (let i = 1; i <= bilder; i++) {
      lager.render('UH60')
      assert.equal(uploads.length, i)
      assert.equal(lager.ready('UH60'), i >= 7)
      assert.equal(uploads.at(-1).image.width, limit)
    }
    assert.equal(lager.render(), false)
    assert.ok(ids.every(lager.ready))
    assert.equal(new Set(uploads).size, bilder)
  }
  senden(512)
  ctx.grafik.schonend = true
  for (let i = 1; i <= 2; i++) {
    verloren = true
    lager.contextLost()
    assert.equal(freigaben, 2 * i)
    lager.restore()
    assert.equal(lager.render(), false)
    verloren = false
    senden(256)
    assert.equal(dateien.length, 5)
    assert.equal(bilder, 18)
  }
  lager.dispose()
  assert.equal(freigaben, 6)
  await assert.rejects(lager.load('UH60'), { name: 'AbortError' })
  const neu = fahrzeuglager(ctx, decode)
  const laufend = neu.load('Mi8')
  const wartet = neu.load('BTR80')
  neu.dispose()
  await Promise.all([laufend, wartet].map((job) => assert.rejects(job, { name: 'AbortError' })))
  assert.equal(dateien.length, 6, 'Nach dem Schliessen keine weiteren Fahrzeuge laden')
} finally {
  globalThis.fetch = fetch
  if (original) globalThis.document = original
  else delete globalThis.document
}
console.log('Huttwil · 5 GLBs, 18 eindeutige Texturen, Einzeluploads, zweimalige Wiederherstellung, Freigabe.')

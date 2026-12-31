// node fehldruck/tests/huttwil-flugsicht.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { system } from '../werkhof-luft.js'
import { anpeilen88, flugliste88, zielhilfe88, zielwahl88 } from '../werkhof-flug88.js'
const { createAirspace } = await import('../huttwil/einsatz/luftraum.js')
const { nebeldichte } = await import('../huttwil/einsatz/flugsicht.js')
const T = globalThis.THREE

const wache = { x: 0, y: 0, z: 0, hp: 100, layer: 'roof' }
const camera = new T.PerspectiveCamera(53, 810 / 392, 0.07, 1750)
let rauch = false, wand = false
const ctx = {
  time: 2, camera, mobile: true, clock: { dunst: 0 }, canvas: { height: 1000 },
  player: { ...wache }, infantry: { units: [wache] }, vehicles: { list: [] },
  options: { low: true, motion: true }, height: () => 0,
  fov(n) {
    camera.fov = n
    camera.updateProjectionMatrix()
  },
  visible: () => !rauch && !wand,
  arsenal: { obscured: () => rauch, deckt: () => wand },
}
const { draw, activate, view, s, hof, emit } = createAirspace(ctx)
const raum = s.luftraum
const punkt = raum.punkt(wache)
const signal = (ziel = wache) => hof.kontaktstaerke(ziel)
// Alle Stationen sehen denselben Dachposten aus genau 200 m.
function wechseln(art) {
  const a = system(art, ctx.time)
  a.optik = new T.Vector3(0, 121.28, 160)
  a.origin = new T.Vector3()
  a.waerme = false
  anpeilen88(a, punkt)
  activate(a)
  view(0)
  return a
}

// Den tatsächlichen Pfeil, das gelbe T1-Feld und die Reaper-Raute
// separat erfassen. Kein verblichenes Instrument nach einem Zeichen.
function bild() {
  const stack = [], striche = {}
  const c = new Proxy({
    globalAlpha: 1,
    save() { stack.push(this.globalAlpha) },
    restore() { this.globalAlpha = stack.pop() },
    stroke() { striche[this.strokeStyle] = this.globalAlpha },
    strokeRect() { this.stroke() },
  }, { get: (o, k) => o[k] ?? (() => c) })
  camera.updateMatrixWorld()
  draw(c, 810, 392)
  assert.equal(c.globalAlpha, 1)
  return [striche['#ff8068'], striche['#ffdc83'], striche['#ffda89']]
}

assert.equal(nebeldichte(45, 0), 0)
assert.equal(nebeldichte(1190, 0), 1)
assert.equal(nebeldichte(120, 1), 1)
for (const art of flugliste88) {
  const a = wechseln(art)
  ctx.clock.dunst = 0
  assert.equal(signal(), 1, art)
  assert(zielwahl88(s, a, emit))
  assert.equal(a.kontakte88[0], wache)
  if (art === 'reaper') hof.ladungen = [{ folge87: wache }]
  ctx.clock.dunst = 0.5
  const schwach = signal()
  assert(schwach > 0 && schwach < 1)
  assert.deepEqual(bild(), [schwach, schwach, art === 'reaper' ? schwach : undefined])
  a.waerme = true
  assert(signal() > schwach)
  bild()
  assert.equal(wache.spotted, ctx.time + 15)
  ctx.time++
  ctx.clock.dunst = 1
  assert.equal(signal(), 0)
  assert.deepEqual(bild(), [undefined, undefined, undefined])
  assert.equal(wache.spotted, ctx.time + 14)
  a.auto88 = true
  a.suche88 = 0
  zielhilfe88(s, a, {}, emit)
  assert.equal(a.kontakte88.length, 0)
  assert(!zielwahl88(s, a, emit))
  // Die gegnerische Flugabwehr erhält weiterhin dieselbe Sichtlinie.
  assert(raum.sichtbar(a.optik, wache))
  hof.ladungen = []
}

// Auch beim Wechsel der Reaper-Ziele zwischen den Simulationstakten
// darf die Kartei keine im Nebel verschwundene Wache auswählen.
const reaper = wechseln('reaper')
ctx.clock.dunst = 0
ctx.infantry.units.push({ ...wache, x: 8 })
assert(zielwahl88(s, reaper, emit))
assert.equal(reaper.kontakte88.length, 2)
ctx.clock.dunst = 1
assert(!zielwahl88(s, reaper, emit))
ctx.infantry.units.pop()

const ac = wechseln('ac')
ctx.clock.dunst = 0
// Im Querformat bei 392 px bleibt die IR-Silhouette auf 320 m gut
// erkennbar. Die Zielprüfung muss ohne Aktualisierung der Szene auskommen.
ctx.canvas.height = 392
ac.waerme = true
ac.optik.set(0, 193.28, 256)
anpeilen88(ac, punkt)
view(0)
assert(signal() > 0.8)
const update = camera.updateWorldMatrix
camera.updateWorldMatrix = () => assert.fail('Kein Matrixaufbau pro Ziel')
for (let i = 0; i < 120; i++) assert(raum.zielsicht(ac.optik, wache))
camera.updateWorldMatrix = update
ctx.canvas.height = 160
assert.equal(signal(), 0)
ac.bildwinkel = 2
view(0)
assert.equal(signal(), 1)
assert(!raum.zielsicht(ac.optik, { ...wache, x: 18 }))
ctx.clock.dunst = 1
assert.equal(signal(), 0)
ctx.clock.dunst = 0
assert.equal(signal({ ...wache, layer: 'room' }), 0)
assert.equal(signal({ ...wache, rig: { node: { visible: false } } }), 0)
for (const unsichtbar of [{ hp: 0 }, { hostile: false }, { remove: true }]) {
  assert.equal(signal({ ...wache, ...unsichtbar }), 0)
}
const wagen = { ...wache, h: 3, x: 725 }
assert.equal(signal(wagen), 0)
assert(signal({ ...wagen, story: 'konvoi' }) > 0)
// Auch zwischen zwei Sichtproben sperren Rauch und Deckung sofort.
ac.x = 80
assert.equal(signal(), 1)
rauch = true
assert.equal(signal(), 0)
rauch = false
wand = true
assert.equal(signal(), 0)
assert(!raum.zielsicht(ac.optik, wache))
console.log('Huttwil · sieben Stationen, Wetter, IR, Zoom, Pfeile, Zielbindung, Rauch, Deckung und Fahrzeugreichweite.')

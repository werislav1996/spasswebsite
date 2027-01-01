// node fehldruck/tests/huttwil-minikarte.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import './swiss-three.mjs'
import { loadWays } from '../huttwil/ways.js'
import { loadBuildings } from '../huttwil/buildings.js'

const { minikarte } = await import('../huttwil/einsatz/minikarte.js')
const laden = globalThis.fetch
globalThis.fetch = async (url) => new Response(await readFile(url))
const [ways, buildings] = await Promise.all([loadWays(), loadBuildings()]).finally(() => {
  globalThis.fetch = laden
})

// Die Zeichenbefehle selbst kontrollieren. Keine Karte und keine Kontakte
// im Test nachbauen. Alle Positionen beziehen sich auf die Kreismitte.
const vorher = { Path2D: globalThis.Path2D, devicePixelRatio: globalThis.devicePixelRatio }
globalThis.devicePixelRatio = 2
globalThis.Path2D = class {
  linien = []
  moveTo(x, y) {
    this.linien.push([x, y])
  }
  lineTo(x, y) {
    this.linien.push([x, y])
  }
  arc() {
    this.kreis = true
  }
  closePath() {}
}
let drucke = 0
const grund = [],
  marker = [],
  texte = []
function flaeche(plan) {
  const stapel = [],
    canvas = { clientWidth: 120 }
  const c = new Proxy(
    {
      canvas,
      winkel: 0,
      x: 0,
      y: 0,
      save() {
        stapel.push([this.x, this.y, this.winkel])
      },
      restore() {
        ;[this.x, this.y, this.winkel] = stapel.pop()
      },
      rotate(winkel) {
        this.winkel = (this.winkel || 0) + winkel
      },
      translate(x, y) {
        this.x = x
        this.y = y
      },
      fillText(text, x, y) {
        texte.push({ text, x, y })
      },
      fillRect() {
        if (plan) drucke++
      },
      fill(pfad) {
        if (plan) grund.push(this.fillStyle)
        else if (pfad) marker.push({ pfad, x: this.x, y: this.y, farbe: this.fillStyle, winkel: this.winkel })
      },
      stroke(pfad) {
        if (pfad && this.strokeStyle === '#ff9c41')
          marker.push({ pfad, x: this.x, y: this.y, farbe: this.strokeStyle })
      },
      drawImage() {
        this.drehung = this.winkel
      },
    },
    { get: (o, k) => (k in o ? o[k] : () => {}) },
  )
  canvas.getContext = () => c
  return canvas
}

try {
  const hintergrund = flaeche(true),
    canvas = flaeche(false)
  canvas.ownerDocument = { createElement: () => hintergrund }
  const player = { x: 32, y: 10, z: -180, yaw: 0 }
  const wache = (x, z, y = 0) => ({ x: 32 + x, z: -180 + z, y: 10 + y, hp: 95, spotted: 0 })
  const dach = { ...wache(0, -55, 7), layer: 'roof' }
  const raum = { ...wache(44, 0, -3), layer: 'room' }
  const neben = wache(-75, 0)
  const fern = wache(-76, 0)
  const wagen = (x, z, kind) => ({ ...wache(x, z), kind, hostile: true })
  const heli = wagen(0, 39, 'Mi8')
  const btr = wagen(38, 42, 'BTR80')
  const ctx = {
    model: { ways, buildings },
    player,
    camera: new THREE.PerspectiveCamera(),
    infantry: {
      units: [dach, raum, neben, fern, { ...wache(20, 20), hp: 0 }, { ...wache(25, 0), ko: true }],
      posts: [
        { x: 2, z: -200, captured: true },
        { x: 3, z: -210, captured: false },
      ],
    },
    vehicles: {
      list: [heli, btr, { ...wagen(4, 21, 'Apache'), hp: 0 }, { ...wagen(7, 22, 'UH60'), hostile: false }],
    },
    missions: { objective: () => ({ x: 432, z: -180 }) },
  }
  const karte = minikarte(ctx, canvas)
  const nah = (a, b) => assert(Math.abs(a - b) < 1e-6, a + ' ≠ ' + b)
  const farbe = (f) => marker.filter((m) => m.farbe === f)
  const feinde = () => farbe('#ff5d51')
  function bild(radius = 75) {
    marker.length = texte.length = 0
    karte.zeichnen(radius)
    assert.equal(texte.find((t) => t.text.endsWith(' m')).text, radius + ' m')
    assert.equal(farbe('#fff').length, 1)
  }

  bild()
  assert.equal(canvas.width, 240)
  assert.equal(canvas.height, 240)
  assert(grund.includes('#788989') && grund.includes('#66767a'), 'Strassen und Häuser aus den Ortsdaten')
  assert(grund.length < buildings.length, 'Nur den örtlichen Ausschnitt zeichnen')
  assert.deepEqual(
    feinde().map((m) => [m.x, m.y]),
    [
      [0, -55],
      [44, 0],
      [-75, 0],
    ],
  )
  assert(feinde()[0].pfad.linien[0][1] < 0)
  assert(feinde()[1].pfad.linien[0][1] > 0)
  assert(feinde()[2].pfad.kreis)
  assert.equal(farbe('#65e79d').length, 1)
  assert.equal(farbe('#ff9c41').length, 2)
  assert.notEqual(farbe('#ff9c41')[0].pfad, farbe('#ff9c41')[1].pfad)
  nah(farbe('#ffda79')[0].winkel, Math.PI / 2)
  nah(texte.find((q) => q.text === 'N').y, -87)

  // Blick nach Osten. Der Innenraum rechts erscheint vor dem Spieler.
  player.yaw = Math.PI / 2
  bild()
  nah(feinde()[1].x, 0)
  nah(feinde()[1].y, -44)
  nah(texte.find((q) => q.text === 'N').x, -88)
  nah(canvas.getContext().drehung, -Math.PI / 2)
  assert.equal(raum.spotted, 0, 'Die Minikarte verrät keine Position ans Tablet')
  // Tod und Fahrzeugverlust werden im nächsten Bild wirksam.
  raum.hp = heli.hp = 0
  bild()
  assert.equal(feinde().length, 2)
  assert.equal(farbe('#ff9c41').length, 1)
  assert.equal(drucke, 1)

  // Der Turm schaut nach Westen, obwohl der Spieler nach Osten zieht.
  ctx.vehicles.current = btr
  ctx.camera.rotation.set(0.2, Math.PI / 2, 0.09, 'YXZ')
  bild(150)
  assert.equal(feinde().length, 3)
  nah(feinde()[2].x, 0)
  // Der neu erfasste Soldat steht nur einen Meter vom Nachbarn entfernt.
  // Beide behalten ihren gemeinsamen Schwerpunkt und ihre Blickrichtung.
  nah((feinde()[2].y + feinde()[1].y) / 2, -37.75)
  nah(feinde()[1].y - feinde()[2].y, 12)
  neben.hp = 0
  bild(150)
  nah(feinde()[1].y, -38)
  assert.equal(farbe('#ff9c41').length, 0)
  assert.equal(drucke, 2)
  for (let i = 0; i < 100; i++) {
    player.x += 0.5
    ctx.camera.rotation.y += 0.04
    bild(150)
  }
  assert.equal(drucke, 2)
  player.x += 10
  bild(150)
  assert.equal(drucke, 3)
  canvas.clientWidth = 162
  bild(150)
  assert.equal(canvas.width, 324)
  assert.equal(drucke, 4)
  // Selbe X/Z-Koordinaten, aber zwei Stockwerke und ein Dach. Die
  // Dreiecke und der Punkt bleiben auch direkt am Spieler getrennt.
  ctx.infantry.units = [-3, 0, 3].map((y) => wache(60, 0, y))
  bild(150)
  const trupp = feinde()
  assert.equal(trupp.length, 3)
  for (const m of trupp) {
    assert(Math.hypot(m.x, m.y) >= 15.99)
    for (const q of trupp) if (q !== m) assert(Math.hypot(m.x - q.x, m.y - q.y) > 10)
  }
  ctx.missions.objective = () => wache(10, 0)
  ctx.infantry.units = [-3, 0, 3].map((y) => wache(10, 0, y))
  bild()
  assert.equal(feinde().length, 3)
  assert.equal(farbe('#ffda79').length, 1, 'Zielrichtung trotz eng stehender Wachen')
  karte.dispose()
  assert.equal(hintergrund.width, 0)
  assert.equal(hintergrund.height, 0)
  console.log(
    'Huttwil · Ortsdaten, 75 / 150 m, Stockwerke, N, Turm, Fahrzeuge, Tote und Kartenpuffer geprüft.',
  )
} finally {
  for (const [key, value] of Object.entries(vorher)) {
    if (value === undefined) delete globalThis[key]
    else globalThis[key] = value
  }
}

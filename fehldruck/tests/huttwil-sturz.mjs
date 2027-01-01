// node fehldruck/tests/huttwil-sturz.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { ruhePose } from '../impact-gelenke.js'
import { auflage, kontakt } from '../impact-kontakt.js'
const { soldiersView } = await import('../huttwil/einsatz/soldatenbild.js')
const { createSoldierHits } = await import('../huttwil/einsatz/soldatentreffer.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const T = globalThis.THREE
const vor = new T.Vector3(0, 0, 1)
const winkel = (u) => new T.Vector3(0, 1, 0).applyQuaternion(u.rig.node.quaternion).y

// Derselbe Schuss aus drei Metern vor der Kamera, oberhalb und unterhalb
// des lokalen Nullpunkts der Huttwil-Karte (640 m ü. M.).
function szene(y, layer = 'street') {
  const ctx = {
    time: 1,
    phase: 'foot',
    player: { x: 0, y, z: -3, hp: 100 },
    camera: new T.PerspectiveCamera(55, 810 / 392, 0.07, 1500),
    scene: new T.Scene(),
    options: { mobile: true, gore: 'full', blutmenge: 1 },
    innen: { raeume: [] },
    height: () => (layer === 'street' ? y : y - 9),
    netz: { sichtbar: () => true, stand: () => (layer === 'roof' ? { y } : null) },
    floor: {
      stand: () => (layer === 'room' ? y : ctx.height()),
      inside: (x, z) => Math.max(Math.abs(x), Math.abs(z)) < 100,
    },
    vehicles: { list: [], raycast: () => null },
    flight: { air: () => false },
    muted: true,
  }
  ctx.camera.position.set(0, y + 1.6, -3)
  ctx.camera.lookAt(0, y + 0.5, 0)
  Object.assign(ctx, createCombat(ctx))
  const view = soldiersView(ctx),
    hits = createSoldierHits(ctx),
    units = []
  function wachposten(kind = 'soldat') {
    const order = units.length
    const u = {
      kind,
      layer,
      order,
      x: order * 2,
      y,
      z: 0,
      hp: 100,
      speed: 0,
      stride: 0,
      crouch: 0,
      pitch: 0,
      yaw: 0,
      lift: 1,
      shot: -5,
      hurt: -5,
      stunnedUntil: 0,
      next: 0,
    }
    hits.restore(u)
    units.push(u)
    return u
  }
  function schuss(u, info = {}) {
    hits.damage(u, info.explosive ? 500 : 160, new T.Vector3(u.x, u.y + 1.2, u.z - 0.15), {
      id: 'rifle',
      zone: 'chest',
      dir: vor,
      ...info,
    })
    assert.equal(u.hp, 0)
  }
  function takt(sekunden, hz = 30) {
    for (let i = 0; i < Math.round(sekunden * hz); i++) {
      ctx.time += 1 / hz
      hits.update(1 / hz)
    }
    view.draw(units, ctx.time)
    ctx.scene.updateMatrixWorld()
  }
  return { ctx, hits, wachposten, schuss, takt }
}

function liegend(hits, u) {
  const actor = hits.actor(u)
  const pose = ruhePose(actor)
  assert(u.rig.stellen && u.rig.node.visible)
  assert(Math.abs(winkel(u)) < 0.5, 'Nahfigur steht noch aufrecht bei y = ' + u.y)
  assert(pose && Math.abs(pose.chest.y - pose.feet.y) < 0.6, 'Gelenke müssen mitkippen')
  assert(!hits.raycast([u], new T.Vector3(u.x, u.y + 1.2, u.z - 2), vor, 4))
}

for (const [y, layer] of [
  [-10, 'street'],
  [8, 'street'],
  [-8, 'roof'],
  [-21, 'room'],
]) {
  const { ctx, hits, wachposten, schuss, takt } = szene(y, layer)
  const u = wachposten(layer === 'roof' ? 'sniper' : 'soldat')
  takt(0)
  assert(winkel(u) > 0.95)
  schuss(u)
  takt(0.1)
  assert(winkel(u) > 0.5, 'Der Sturz muss animiert bleiben')
  takt(1.9)
  liegend(hits, u)
  assert(Math.abs(u.y - y) < 0.1, 'Falsche Höhe auf ' + layer)
  assert(auflage(hits.state, { x: u.x, y: y + 0.147, z: u.z }, 0.147))
  // Die Nahfigur geht in den Bestand zurück und wird beim Näherkommen
  // wieder zugewiesen. Auch nach fünf Sekunden muss die Lage stimmen.
  ctx.camera.position.z = -65
  takt(0)
  assert(!u.rig.stellen && Math.abs(winkel(u)) < 0.5)
  ctx.camera.position.z = -3
  takt(4)
  liegend(hits, u)
}

// Bei mehreren Toten muss die günstige Dreipunktphysik dasselbe leisten.
{
  const { hits, wachposten, schuss, takt } = szene(-6.75)
  const trupp = ['soldat', 'sniper', 'sani', 'funker', 'mg', 'sturm'].map(wachposten)
  for (const u of trupp) schuss(u, { id: 'grenade', direct: false, explosive: true })
  takt(6, 10)
  for (const u of trupp) liegend(hits, u)
}

// Schaden über Zeit und eine spätere Druckwelle nach der ersten Ruhe.
{
  const { ctx, hits, wachposten, schuss, takt } = szene(-7)
  const u = wachposten()
  hits.damage(u, 10, new T.Vector3(u.x, u.y + 1.2, u.z), { id: 'rifle', zone: 'chest', dir: vor })
  takt(0.6)
  assert(u.hp > 0)
  schuss(u, { thermal: true, brand: true })
  takt(6)
  liegend(hits, u)
  hits.pressure(new T.Vector3(u.x, u.y + 0.02, u.z - 0.5), 3, 4)
  assert.equal(hits.actor(u).bodyFall.start, ctx.time)
  takt(5)
  liegend(hits, u)
  const fall = hits.actor(u).bodyFall
  assert(fall.rest && !fall.nodes && !fall.simple, 'Druckwelle bleibt eingefroren')
}

// Selbst bei verkeilten Gelenken darf die Endlage nicht senkrecht sein.
for (const hz of [60, 10]) {
  const { ctx, hits, wachposten, schuss, takt } = szene(-7)
  const trace = ctx.trace
  ctx.trace = (a, v, d) => (v.y === 0 ? 0 : trace(a, v, d))
  ctx.clear = (a, b) => hz === 60 && Math.abs(a.z - b.z) < 0.1
  const u = wachposten()
  schuss(u)
  takt(6, hz)
  liegend(hits, u)
  if (hz === 60) assert(Math.abs(ruhePose(hits.actor(u)).chest.x - u.x) > 1, 'Freie Seite nutzen')
}

// Der tatsächliche Rand bleibt auch auf positivem Gelände unpassierbar.
const { state } = szene(4).hits
const ort = { x: 99.98, y: 4.2, z: 0 }
const ziel = { ...ort, x: 100.03 }
kontakt(state, ort, ziel, 0.15)
assert.equal(ziel.x, 99.98)
// Andere Karten verwenden weiter negative Werte für fehlenden Boden.
const original = szene(-7).hits.state
original.schwer142.huttwil = false
const ausserhalb = { x: 0.1, y: -6, z: 0 }
kontakt(original, { ...ausserhalb, x: 0 }, ausserhalb, 0.15)
assert.equal(ausserhalb.x, 0)
console.log(
  'Huttwil · Sturz vor der Kamera, Gelände, Etagen, Modellwechsel, Druckwellen und blockierte Gelenke.',
)

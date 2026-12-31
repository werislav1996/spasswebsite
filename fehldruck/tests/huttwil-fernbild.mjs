// node fehldruck/tests/huttwil-fernbild.mjs
// AC-130-Schwenk mit kaltem Modellpool. Zählt tatsächliche Zeichenaufträge,
// Rauchanfragen und Modellwechsel statt eine geräteabhängige FPS-Zahl.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
const { soldiersView } = await import('../huttwil/einsatz/soldatenbild.js')
const T = globalThis.THREE
const camera = new T.PerspectiveCamera(53, 810 / 392, 0.07, 1750)
camera.position.set(0, 320, 0)
const room = new T.Group()
new T.Group().add(room)
room.visible = false
let pruefungen = 0
const ctx = {
  camera,
  canvas: { height: 392 },
  scene: new T.Scene(),
  innen: { raeume: [{ key: 'innen', gruppe: room }] },
  player: { x: 0, y: 0, z: 0, hp: 100 },
  options: { gore: 'full', blutmenge: 1 },
  phase: 'ac130',
  flight: { active: 'ac', air: () => true, infrared: true },
  arsenal: {
    obscured: (a, b) => {
      pruefungen++
      return b.x < -2
    },
  },
}
const view = soldiersView(ctx)
const group = ctx.scene.getObjectByName('Huttwil · Besatzungen')
const zoom = group.getObjectByName('Huttwil · Zoom')
const arten = ['soldat', 'sturm', 'mg', 'sani', 'funker', 'sniper']
let order = 0
function soldier(x, z) {
  return {
    x,
    z,
    y: 0,
    order: order++,
    hp: 100,
    kind: arten[order % 6],
    yaw: 0.57,
    crouch: 0.2,
    stride: 0,
    speed: 0.5,
    pitch: 0,
    lift: 0,
    shot: -2,
    hurt: -2,
    next: 0,
    stunnedUntil: 0,
    alert: 0,
  }
}
let time = 0
function draw(units, x, z, fov) {
  ctx.flight.center = { x, z }
  camera.lookAt(x, 0, z)
  camera.fov = fov
  camera.updateProjectionMatrix()
  pruefungen = 0
  view.draw(units, (time += 1 / 60))
  for (const obj of [...group.children, ...zoom.children].filter((n) => n.visible && n.isInstancedMesh)) {
    assert.deepEqual(obj.instanceMatrix.updateRanges, [{ start: 0, count: obj.count * 16 }])
    assert(obj.instanceMatrix.array.subarray(0, obj.count * 16).every(Number.isFinite))
  }
  return units.filter((u) => u.rig).length
}
const a = soldier(0, -100),
  b = soldier(-12, -100),
  c = soldier(36, -100)
const hidden = { ...soldier(1, -100), layer: 'room', postId: 'innen' }
const other = Array.from({ length: 232 }, (_, i) => soldier((i % 8) * 3, 800 + Math.floor(i / 8) * 4))
const units = [a, b, c, hidden, ...other]
const fern = group.children.filter((o) => o.isInstancedMesh)
const [tag, ir] = fern
const [rumpf, bein, irRumpf, irBein] = zoom.children
assert(ir.material.isShaderMaterial)
assert.equal(ir.material, irRumpf.material)
assert.equal(ir.material, irBein.material)
assert.equal(tag.material, rumpf.material)
assert.equal(tag.material, bein.material)
assert.equal(draw(units, 0, -100, 53), 0)
assert.equal(pruefungen, 3)
assert.equal(ir.count, 2)
assert.equal(tag.count, 1)
assert.equal(zoom.visible, false)
// Im grossen Zoom liegt c knapp ausserhalb, aber schon in der Reserve.
const children = [...group.children]
assert.equal(draw(units, 0, -100, 5), 0)
assert.equal(pruefungen, 3)
assert.equal(ir.count + tag.count, 0)
assert.equal(irRumpf.count, 2)
assert.equal(irBein.count, 4)
assert.equal(rumpf.count, 1)
const first = irBein.instanceMatrix.array.slice(0, 16)
a.stride += Math.PI / 2
draw(units, 0, -100, 5)
assert.notDeepEqual(irBein.instanceMatrix.array.slice(0, 16), first)
room.visible = true
draw(units, 0, -100, 5)
assert.equal(irRumpf.count, 3)
room.visible = false
// Vollständiger Schwenk und zurück. Kein Modellaufbau für neu erscheinende Trupps.
for (let i = 0; i < 2; i++) {
  draw(units, 10, 830, 15)
  assert.equal(pruefungen, other.length)
  assert.equal(ir.count, other.length)
  draw(units, 0, -100, 5)
  assert.equal(pruefungen, 3)
  assert.equal(irRumpf.count, 2)
  assert.deepEqual(group.children, children)
}
ctx.flight.infrared = false
draw(units, 0, -100, 5)
assert.equal(pruefungen, 0)
assert.equal(irRumpf.count, 0)
assert.equal(rumpf.count, 3)
ctx.flight.infrared = true
// Die Originaldarsteller für Missionen entstehen einzeln, vorab ist stets
// die ganze Gruppe sichtbar. Beim zweiten Schwenk wird der Pool genutzt.
const mission = arten.map((kind, i) => ({ ...soldier(2 * i, -110), kind, story: 'test' }))
for (let x = -5; x <= 0; x++) {
  assert.equal(draw(mission, x, -110, 5), 0)
  assert.equal(irRumpf.count, mission.length)
}
for (let i = 0; i < 3; i++) assert.equal(draw(mission, 0, -110, 5), 0)
for (let i = 1; i <= mission.length; i++) {
  assert.equal(draw(mission, 0, -110, 5), i)
  assert.equal(irRumpf.count, mission.length - i)
}
const rigs = mission.map((u) => u.rig)
assert(rigs.every((r) => r.stellen && r.node.userData.ir))
assert.equal(draw(mission, 10, 830, 5), 0)
assert.equal(draw(mission, 0, -110, 5), mission.length)
for (const [i, u] of mission.entries()) assert.equal(u.rig, rigs[i])
// Aktive Schützen und Kontaktstreifen behalten ihre Figur auch ausserhalb des Bilds.
mission[2].see = true
mission[1].hp = 0
mission[1].dead = time
mission[1].stripUntil = time + 0.7
assert.equal(draw(mission, 10, 830, 5), 2)
assert.equal(mission[2].rig, rigs[2])
assert.equal(mission[1].rig, rigs[1])
console.log(
  'Huttwil · 236 Gegner, 53/15/5°, Schwenk und Rückweg, Rauch, IR, Detailwechsel und sechs Missionsfiguren.',
)

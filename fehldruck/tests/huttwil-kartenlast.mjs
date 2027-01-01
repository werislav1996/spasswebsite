// node fehldruck/tests/huttwil-kartenlast.mjs
// Feste Arbeitsmengen statt geräteabhängiger Zeitgrenzwerte.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import { ortsfesteKarte, sichtweite } from '../huttwil/sichtweite.js'
const { soldiersView } = await import('../huttwil/einsatz/soldatenbild.js')
const T = globalThis.THREE
const scene = new T.Scene(), root = new T.Group(), detail = new T.Group()
scene.add(root, detail)
const haus = new T.Group(), dach = new T.Mesh()
haus.position.set(23, 1, 80)
dach.position.set(2, 4, -2)
haus.add(dach)
root.add(haus)
const lift = new T.Group(), zug = new T.Group()
lift.position.x = 7
zug.position.x = 400
detail.add(lift, zug)
const update = sichtweite(detail, T, true)
ortsfesteKarte(scene, root, detail)
// Die zweite Kachel entsteht wie im Flug erst nach dem Kartenaufbau.
const tile = new T.Group(), baum = new T.Mesh()
tile.position.z = -200
baum.position.set(33, 9, 15)
tile.add(baum)
root.add(tile)
const pos = obj => new T.Vector3().setFromMatrixPosition(obj.matrixWorld).toArray()
update(0, 0)
scene.updateMatrixWorld()
assert.deepEqual(pos(dach), [25, 5, 78])
assert.deepEqual(pos(baum), [33, 9, -185])
assert.equal(lift.parent, detail)
assert.equal(scene.getObjectById(zug.id), undefined)
let rechnungen = 0
for (const obj of [scene, root, haus, dach, tile, baum, detail, zug]) {
  const vorher = obj.updateMatrix.bind(obj)
  obj.updateMatrix = () => { rechnungen++; vorher() }
}
for (let i = 1; i <= 100; i++) {
  lift.position.y = i / 10
  scene.updateMatrixWorld()
  assert.deepEqual(pos(lift), [7, i / 10, 0])
}
assert.equal(rechnungen, 0)
// Ein Missionszug ersetzt das Parkmodell auch dann, wenn der Auftrag
// ausserhalb des Sichtbereichs beginnt. Beim Zurückgeben wieder einblenden.
const parkplatz = zug.parent
zug.removeFromParent()
update(400, 0)
assert.equal(zug.parent, null)
let bereit = 0
update.einsammeln(obj => { if(obj === zug) bereit++ })
assert.equal(bereit, 1)
assert.equal(zug.parent, null)
parkplatz.add(zug)
update(400, 0)
assert.equal(zug.parent, detail)
const besuche = []
update.einsammeln(obj => besuche.push(obj))
assert(besuche.includes(lift))
assert(!besuche.includes(zug))
lift.position.y = 5
update(0, 0)
scene.updateMatrixWorld()
assert.deepEqual(pos(lift), [7, 5, 0])
update.einsammeln()
assert.equal(scene.getObjectById(zug.id), zug)

// In der Frontkamera entfallen nur verdeckte Fernmodelle. Der Schütze
// behält seinen Mündungspunkt, auch wenn er sich hinter dem Heli befindet.
const camera = new T.PerspectiveCamera(53, 810 / 392, 0.07, 1750)
camera.position.set(0, 3, 0)
const ctx = {
  camera, scene, innen: {raeume: []}, canvas: {height: 392}, player: {x: 0, y: 0, z: 0, hp: 100},
  vehicles: {imHeli: true}, phase: 'vehicle', flight: {air: () => false},
}
const trupp = soldiersView(ctx)
const leute = [-60, 60, 70].map((z, order) => ({
  order, x: 0, y: 0, z, yaw: 0, hp: 100, kind: 'soldat', crouch: 0,
  stride: 0, speed: 0, pitch: 0, lift: 0, shot: -2, hurt: -2, see: order === 2,
}))
trupp.draw(leute, 1)
assert(leute[0].rig?.node.visible)
const reserve = leute[0].rig
const beweglich = []
reserve.node.traverse(o => { if(o.matrixAutoUpdate) beweglich.push(o) })
assert(beweglich.length > 1)
trupp.release(leute[0])
assert(beweglich.every(o => !o.matrixAutoUpdate))
trupp.draw(leute, 1.1)
assert.equal(leute[0].rig, reserve)
assert(beweglich.every(o => o.matrixAutoUpdate))
scene.updateMatrixWorld()
assert.equal(pos(reserve.node)[2], -60)
assert(!leute[1].rig)
assert(leute[2].rig?.node.visible)
camera.rotation.y = Math.PI
trupp.draw(leute, 2)
assert(!leute[0].rig)
assert(leute[1].rig?.node.visible)
ctx.vehicles.imHeli = false
trupp.draw(leute, 3)
assert(leute.every(u => u.rig?.node.visible))
console.log('Huttwil · 100 Bilder mit Lift, statischen Kacheln, NINA, Grafikfreigabe und Helikopter-Frontkamera.')

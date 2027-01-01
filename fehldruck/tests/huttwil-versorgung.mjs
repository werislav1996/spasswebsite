// node fehldruck/tests/huttwil-versorgung.mjs
// Echte Posten, Strassen, Fahrzeughüllen, Ausstiegsanimationen und Soldaten.
// Die Simulationsschritte laufen ohne Renderer und ohne Story-Auftrag.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { model, floor } from './swiss-walk.mjs'
import { innenraeume } from '../huttwil/innenraeume.js'
import { portal } from '../huttwil/innenlicht.js'
import { druckbogen } from '../druckbogen.js'
import { dachnetz } from '../huttwil/dachnetz.js'
import { dist, forward } from '../huttwil/einsatz/fahrzeuge-raum.js'
const { createVehicles } = await import('../huttwil/einsatz/fahrzeuge.js')
const { loadModel } = await import('../huttwil/einsatz/fahrzeuge-modelle.js')
const { createInfantry } = await import('../huttwil/einsatz/posten.js')
const { versorgung } = await import('../huttwil/einsatz/versorgung.js')
const request = globalThis.fetch
globalThis.fetch = async (url) => new Response(await readFile(url))
for (const kind of ['Humvee', 'BTR80', 'UH60', 'Mi8', 'Steinbock']) await loadModel(kind)
globalThis.fetch = request
const pen = new Proxy(
  { measureText: (t) => ({ width: t.length * 24 }) },
  { get: (o, k) => o[k] ?? (() => pen) },
)
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
const scene = new THREE.Group()
const kit = druckbogen(scene, () => '', [], portal(THREE))
const innen = innenraeume({ ...model, kit }, scene)
kit.finish()

let schuesse = 0
const player = { x: 1900, z: 900, y: 0, hp: 100, yaw: 0, pitch: 0 }
const ctx = {
  floor,
  model: { ...model, kit },
  height: model.height,
  scene,
  innen,
  netz: dachnetz(model),
  camera: new THREE.PerspectiveCamera(),
  phase: 'foot',
  time: 0,
  player,
  muted: true,
  held: new Set(),
  axis: { x: 0, y: 0 },
  visible: () => true,
  fx(a, b, type) {
    if (type === 'enemy') schuesse++
  },
  hitPlayer() {},
  dirty() {},
  toast() {},
}
let autos, armee, welt
const post = (id) => armee.posts.find((p) => p.id === id)
const mobil = (id) => autos.list.find((v) => v.id === id)
const btr = () => mobil(welt.aktiv.wagen)
const schutz = () => mobil(welt.aktiv.schutz)
const trupp = () => armee.units.filter((u) => u.deployed && !u.story)
const fern = () => autos.list.filter((v) => v.streife)
function save() {
  return JSON.parse(JSON.stringify({ vehicles: autos.save(), infantry: armee.save(), welt: welt.save() }))
}
async function laden(saved) {
  autos?.dispose()
  ctx.saved = saved
  armee = ctx.infantry = createInfantry(ctx)
  autos = ctx.vehicles = createVehicles(ctx)
  await autos.ready
  welt = versorgung(ctx, saved?.welt)
}
function lauf(sekunden, bis = () => false) {
  const dt = 0.04
  for (let i = 0; i < sekunden / dt; i++) {
    ctx.time += dt
    autos.update(dt)
    const status = welt.update(dt)
    if (status || bis()) return status
  }
}

await laden()
assert.equal(autos.list.filter((v) => v.mode === 'patrol').length, 6)
post('post').captured = true
assert(!welt.start(post('brocki'), post('post')))
assert(!welt.start(post('post'), post('brocki')))
post('post').captured = false
assert(!welt.start(post('brocki'), post('brocki')))
assert(welt.start(post('brocki'), post('post')))
assert(!welt.start())
assert.equal(autos.threats(post('post')), 0)
const ziel = welt.ziel()
assert.equal(btr().kind, 'BTR80')
assert.equal(schutz().kind, 'Humvee')
assert(btr().hostile && schutz().hostile && !btr().story && !schutz().troops)
assert(dist(btr(), schutz()) >= 16)
const hinten = { ...schutz() }
lauf(8)
assert(dist(welt.ziel(), ziel) > 45 && dist(hinten, schutz()) > 45)
assert.equal(trupp().length, 0)

// Eine einzige Fernpatrouille auf einer anderen Strecke, ohne Besatzungswelle.
for (const p of armee.posts) p.captured = !['brocki', 'post', 'werkhof', 'biofarm'].includes(p.id)
welt.streife(54)
assert.equal(fern().length, 0)
welt.streife(2)
assert.equal(fern().length, 1)
assert(fern()[0].hostile && !fern()[0].troops && fern()[0].kind === 'Humvee')
const streife = welt.streifenziel()
assert.equal(streife.id, fern()[0].id)
lauf(5)
welt.streife(5)
assert(dist(streife, welt.streifenziel()) > 25)
const ort = welt.ziel(),
  patrouille = welt.streifenziel()
welt.pause()
welt.pause()
assert(!welt.ziel() && !welt.streifenziel())
assert(!autos.list.some((v) => v.nachschub || v.streife))
const pause = save()
assert.equal(pause.vehicles.units.filter((v) => v.nachschub || v.streife).length, 3)
lauf(10)
welt.resume()
welt.resume()
assert.deepEqual(welt.ziel(), ort)
assert.deepEqual(welt.streifenziel(), patrouille)
await laden(pause)
assert.deepEqual(welt.ziel(), ort)
assert.deepEqual(welt.streifenziel(), patrouille)
const wagen = welt.aktiv.wagen
autos.damage(fern()[0], 9999)
welt.streife(1)
assert(!welt.streifenziel() && welt.aktiv.wagen === wagen)

// Der BTR fährt über den Bahnhofskreisel. Auch ausser Sicht läuft die
// echte Absetzanimation. Speichern zwischen zwei Ausstiegen darf nie klonen.
lauf(120, () => trupp().length > 0)
assert.equal(btr().mode, 'deploy')
assert(trupp().length > 0 && trupp().length < 4)
assert(dist(btr(), post('post')) < post('post').radius)
await laden(save())
assert.deepEqual(lauf(15), { art: 'angekommen', von: 'brocki', nach: 'post' })
assert.equal(trupp().length, 4)
assert.equal(new Set(trupp().map((u) => u.id)).size, 4)
assert(trupp().every((u) => u.postId === 'post' && dist(u, post('post')) <= post('post').radius))
lauf(25)
assert(!autos.list.some((v) => v.nachschub))
await laden(save())
assert(!welt.aktiv && trupp().length === 4)
assert(!welt.start(post('brocki'), post('post')))

// Normale Treffererkennung am Fahrzeug. Die Eskorte bekämpft den Spieler
// auch nach Verlust des BTR. Kein Trupp erscheint am entfernten Posten.
assert(welt.start(post('biofarm'), post('werkhof')))
const opfer = btr(),
  eskorte = schutz()
const strahl = autos.raycast(new THREE.Vector3(opfer.x, opfer.y + 9, opfer.z), new THREE.Vector3(0, -1, 0))
assert.equal(strahl.target.id, opfer.id)
autos.damage(opfer, 9999, undefined, { druck: true })
assert.equal(welt.update().art, 'abgefangen')
assert.equal(opfer.mode, 'wreck')
Object.assign(player, forward(eskorte, eskorte.yaw, 0, 24))
player.y = model.height(player.x, player.z)
lauf(6)
assert(schuesse > 0 && eskorte.hostile)
assert.equal(trupp().length, 4)
assert.equal(autos.threats(post('werkhof')), 0)
Object.assign(player, { x: 1900, z: 900 })
lauf(95)

// Automatische Wahl nur aus feindlichen Posten. Die Eskorte darf verloren
// gehen. Ein Wechsel des Besitzers unterwegs verhindert die Lieferung.
for (const p of armee.posts) p.captured = !['coop', 'krone'].includes(p.id)
assert(welt.start())
assert.deepEqual(new Set([welt.aktiv.von, welt.aktiv.nach]), new Set(['coop', 'krone']))
autos.damage(schutz(), 9999)
lauf(3)
assert(welt.aktiv && btr().speed > 0)
post(welt.aktiv.nach).captured = true
assert.equal(welt.update().art, 'abgefangen')
welt.streife(250)
assert(!welt.streifenziel() && !welt.start())
lauf(26)
assert.equal(trupp().length, 4)

// Wer einen ausgefallenen Transporter übernimmt, behält ihn auch beim
// Wechsel in einen Auftrag. Der ehemalige Trupp wird nicht mehr abgesetzt.
post('woodwork').captured = post('biofarm').captured = false
assert(welt.start(post('woodwork'), post('biofarm')))
const beute = btr()
beute.antriebsausfall = true
Object.assign(player, { x: beute.x, y: beute.y, z: beute.z })
assert(autos.interact() && autos.current === beute)
assert.equal(welt.update().art, 'abgefangen')
assert(autos.leave())
welt.pause()
assert(!beute.hostile && !beute.nachschub && !beute.troops && autos.list.includes(beute))
welt.resume()
Object.assign(player, { x: 1900, z: 900 })

// Die einzeln angeforderten Einsatzfahrzeuge bleiben über ihr Tag getrennt.
const tag = 'test/angriff'
for (const kind of ['Humvee', 'Steinbock', 'Apache', 'Mi8']) {
  const v = autos.verstaerkung(post('landi'), kind, tag, true)
  assert(v && v.story === tag && v.postId === 'landi' && v.hostile)
  assert(!autos.save().units.some((u) => u.id === v.id))
  assert(!autos.fortsetzen(v))
}
const kopie = structuredClone(autos.storyAlive(tag))
autos.storyClear(tag)
for (const v of kopie) assert(autos.fortsetzen(v)?.station)
lauf(45)
assert(armee.storyAlive(tag).length >= 8)
assert(armee.storyAlive(tag).every((u) => u.postId === 'landi'))
autos.storyClear(tag)
armee.storyClear(tag)
assert(!autos.storyAlive(tag).length && !armee.storyAlive(tag).length)
assert.equal(trupp().length, 4)
autos.dispose()
console.log('Huttwil · Nachschub, Eskorte, Fernpatrouille, Abfangen, Pause, Laden und Einsatzfahrzeuge OK')

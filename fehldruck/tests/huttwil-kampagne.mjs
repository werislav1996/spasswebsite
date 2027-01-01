// Die vollständige Geometrie, GLBs und Bewegungen ohne GPU. Spielereingaben
// zwischen Stationen durch Versetzen, Treffer und Zeitfortschritt nachstellen.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { model, floor } from './swiss-walk.mjs'
import { innenraeume } from '../huttwil/innenraeume.js'
import { portal } from '../huttwil/innenlicht.js'
import { druckbogen } from '../druckbogen.js'
import { dachnetz } from '../huttwil/dachnetz.js'
import { createMissions, dist } from '../huttwil/einsatz/auftraege.js'
const { aufrufe, funkverkehr } = await import('../huttwil/einsatz/funk.js')
const { chapters, createChapter } = await import('../huttwil/einsatz/kampagne.js')
const { createVehicles } = await import('../huttwil/einsatz/fahrzeuge.js')
const { loadModel } = await import('../huttwil/einsatz/fahrzeuge-modelle.js')
const { createInfantry } = await import('../huttwil/einsatz/posten.js')
const { createCombat } = await import('../huttwil/einsatz/gefecht.js')
const { world } = await import('../huttwil/einsatz/soldatenwelt.js')
const request = globalThis.fetch
globalThis.fetch = async (url) => new Response(await readFile(url))
for (const kind of ['Humvee', 'BTR80', 'UH60', 'Mi8', 'Steinbock']) await loadModel(kind)
globalThis.fetch = request
const pen = new Proxy(
  { measureText: (t) => ({ width: t.length * 24 }) },
  { get: (o, k) => o[k] ?? (() => pen) },
)
globalThis.document = { createElement: () => ({ getContext: () => pen }) }
const scene = new THREE.Group(),
  kit = druckbogen(scene, () => '', [], portal(THREE))
const innen = innenraeume({ ...model, kit }, scene),
  netz = dachnetz(model)
kit.finish()
const p = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, hp: 100 }
const noop = () => {}
let report
const ctx = {
  scene,
  model: { ...model, kit },
  floor,
  innen,
  netz,
  height: model.height,
  chapters,
  funkverkehr,
  createStory: createChapter,
  phase: 'foot',
  time: 0,
  player: p,
  camera: new THREE.PerspectiveCamera(),
  held: new Set(),
  axis: { x: 0, y: 0 },
  move: { x: 0, y: 0 },
  muted: true,
  foot: { reset: noop },
  haken: { reset: noop },
  arsenal: { remote: false },
  clock: { stunde: 9, modus: 'lauf', wetter: 'klar' },
  uhr: {
    stellen(modus, stunde, wetter) {
      ctx.clock = { stunde, modus, wetter }
    },
    tick: () => ctx.clock,
  },
  ui: {
    storyReport(title, record, kind) {
      report = { kind, record }
    },
  },
  dirty: noop,
  save() {
    JSON.stringify(ctx.missions.save())
  },
  toast(t) {
    if (process.env.LOG) console.log(t)
  },
  die(why) {
    throw Error(why)
  },
  clearGround(q) {
    Object.assign(p, { x: q.x, z: q.z, y: model.height(q.x, q.z) })
  },
}
const dead = []
world(ctx).populate((id) => dead.push(id))
ctx.saved = { vehicles: { units: [] }, infantry: { dead } }
Object.assign(ctx, createCombat(ctx), { hitPlayer: noop })
const army = (ctx.infantry = createInfantry(ctx))
const cars = (ctx.vehicles = createVehicles(ctx))
await cars.ready
let m = (ctx.missions = createMissions(ctx))
const base = m.get('brocki')
base.captured = true
function start(kind) {
  report = null
  ctx.phase = 'foot'
  ctx.clearGround(base)
  assert(m.start(kind), kind)
  assert(m.story.title() && m.story.objective()?.name && m.story.status())
}
function clean() {
  assert(!cars.current && !cars.list.some((v) => v.story))
  assert(!army.units.some((u) => u.story))
  assert(!ctx.rettungFiguren?.some((f) => f.node.parent))
}
function restart() {
  const saved = JSON.parse(JSON.stringify(m.save()))
  m.stopStory('death')
  clean()
  ctx.phase = 'foot'
  ctx.saved.missions = saved
  ctx.clearGround(base)
  m = ctx.missions = createMissions(ctx)
  m.restartStory()
  assert(m.story)
}
function run(t, condition = () => false, ai = false) {
  for (let n = 0; n < Math.round(t * 10) && m.story && !condition(); n++) {
    ctx.time += 0.1
    m.story.drive?.(0.1)
    cars.update(0.1)
    if (ai) army.update(0.1)
    m.update(0.1)
    if (m.story)
      assert(
        Number.isFinite(m.story.progress()) && m.story.title() && m.story.status() && m.objective()?.name,
      )
  }
}
function done(kind) {
  assert.equal(report?.kind, kind)
  assert(!m.story)
  clean()
  console.log(kind, '·', report.record.summary)
}
function to(q) {
  Object.assign(p, { x: q.x, y: q.y, z: q.z })
}
start('rettung')
run(7)
assert(m.current.kontakt)
const wrack = cars.list.find((v) => !v.hp)
assert.equal(wrack.mode, 'wreck')
assert(dist(wrack, m.current.ort) < 6)
to(m.current.kontakt)
run(0.2)
assert.equal(m.current.checkpoint, 1)
restart()
run(25)
assert.equal(m.current.checkpoint, 2)
assert(army.units.some((u) => u.story))
restart()
run(50)
done('rettung')
start('rettung')
m.cancel()
clean()
for (let i = 0; i < 7; i++) {
  start('nachtschicht')
  assert.equal(ctx.clock.stunde, 2)
  assert.equal(ctx.clock.wetter, 'regen')
  to(m.get('krone'))
  run(0.2)
  assert(army.units.some((u) => u.layer === 'room' && u.level === 1))
  const z = m.objective()
  assert.equal(z.level, 1)
  to(z)
  assert(m.story.use(), z.name)
  if (i === 0) restart()
  const q = m.objective()
  const von = zielpunkt(p)
  to(q)
  run(0.1)
  assert.equal(m.objective().name, 'Wieder anschliessen')
  for (let j = 0; j <= 65; j++) {
    const t = j / 65
    to({ x: von.x + (q.x - von.x) * t, y: von.y + (q.y - von.y) * t, z: von.z + (q.z - von.z) * t })
    run(0.1)
  }
  run(32)
  done('nachtschicht')
  assert.equal(ctx.clock.stunde, 9)
}
function treffer(v) {
  cars.damage(v, 4000, undefined, { incoming: true })
}
function raeumen() {
  for (const v of cars.list) if (v.story && v.hostile) treffer(v)
}
start('stahl')
assert.equal(cars.current.kind, 'Steinbock')
assert(cars.list.some((v) => v.bison))
cars.seat()
assert.equal(cars.current.role, 'Schütze')
run(2)
treffer(cars.current)
assert.equal(ctx.phase, 'foot')
raeumen()
run(0.2)
assert.equal(m.current.checkpoint, 1)
restart()
assert(!cars.current)
assert(cars.list.some((v) => v.hp > 0 && v.kind === 'Apache'))
raeumen()
run(0.2)
done('stahl')
start('tiefflug')
assert.equal(cars.current.role, 'Pilot')
ctx.held.add('Space')
run(2)
assert(cars.current.y > m.current.basis.y + 6)
ctx.held.clear()
raeumen()
run(0.1)
restart()
const anflug = cars.current
assert.equal(m.current.checkpoint, 1)
Object.assign(anflug, m.current.abhol)
run(14)
assert.equal(m.current.checkpoint, 2)
restart()
Object.assign(cars.current, m.current.basis)
run(0.2)
done('tiefflug')
start('tiefflug')
treffer(cars.current)
raeumen()
run(0.2)
to(m.current.abhol)
assert(m.story.use())
run(55)
done('tiefflug')
start('geisterzug')
run(5)
assert.equal(ctx.zug.stand.fest, false)
function zugweg(s) {
  for (let i = 0; i < 200 && Math.abs(s - ctx.zug.stand.s) > 0.2; i++) {
    const yaw = ctx.zug.wagen(ctx.zug.stand.s).yaw
    const d = Math.sign(s - ctx.zug.stand.s) * 0.34
    ctx.zug.gehen(p, d * Math.sin(yaw), -d * Math.cos(yaw))
    p.y = ctx.zug.ort(ctx.zug.stand.s).y
    run(0.1)
  }
  assert(Math.abs(ctx.zug.stand.s - s) < 0.24, ctx.zug.stand.s)
}
const vorher = ctx.zug.ort(0)
run(4)
assert(dist(p, vorher) > 30)
const kiste = ctx.zug.ort(-1.85, 0.91)
assert(ctx.zug.blockiert({ ...kiste, y: kiste.y + 4 }, kiste))
zugweg(28)
assert.equal(m.current.checkpoint, 1)
restart()
zugweg(65)
assert(!m.story.use())
for (const u of army.units.filter((u) => u.wagen)) army.damage(u, u.maxHp)
assert(m.story.use())
run(5)
assert.equal(m.current.checkpoint, 2)
restart()
zugweg(49)
assert(m.story.use())
assert(!ctx.zug)
done('geisterzug')
start('geisterzug')
run(6)
ctx.zug.fahren(1531)
assert.throws(() => m.update(0.1), /Huttwil verlassen/)
restart()
assert.equal(ctx.zug.station, 116)
m.cancel()
assert(!ctx.zug)
clean()

function sichern(front = undefined) {
  for (const u of army.units.filter((u) => u.story && u.hp > 0 && (front == null || u.front === front)))
    army.damage(u, u.maxHp)
  for (const v of cars.list.filter(
    (v) => v.story && v.hostile && v.hp > 0 && (front == null || v.front === front),
  ))
    cars.damage(v, 4000, undefined, { incoming: true })
}
start('ausgabe')
assert.equal(m.story.fronten().length, 1)
assert.equal(ctx.clock.stunde, 4)
assert.throws(() => m.update(151), /Kein Posten/)
m.cancel()
clean()
assert.equal(ctx.clock.stunde, 9)
for (const id of ['wolle', 'krone']) m.get(id).captured = true
start('ausgabe')
assert.equal(m.story.fronten().length, 3)
m.story.waehlen(1)
assert(m.story.fronten()[1].active)
sichern(1)
run(0.2)
assert(!m.story.fronten()[1].count)
m.story.update(150)
assert.equal(m.current.checkpoint, 1)
assert.equal(m.current.gefallen.length, 2)
m.cancel()
clean()
assert.equal(m.bases().length, 3)
start('ausgabe')
sichern()
run(0.2)
assert.equal(m.current.checkpoint, 1)
restart()
to(m.get('wolle'))
run(0.3)
assert.equal(m.current.checkpoint, 2)
restart()
assert(!m.story.use())
assert.equal(army.units.filter((u) => u.story).length, 4)
sichern()
run(0.3)
assert.equal(m.objective().name, 'Druckabzug')
to(m.objective())
assert(m.story.use())
assert.equal(m.records.ausgabe.paper.gehalten.length, 3)
assert.equal(m.records.ausgabe.paper.gerettet, 7)
assert(m.records.ausgabe.paper.zug)
assert.equal(ctx.clock.stunde, 9)
done('ausgabe')

assert.equal(m.empfang(), null)
for (const { kind } of aufrufe) {
  m.update(110)
  const angebot = m.empfang()
  assert.equal(angebot.kind, kind)
  clean()
  assert(m.start(kind), kind)
  assert(!m.empfang())
  restart()
  assert.equal(m.current.kind, kind)
  if (kind === 'rueckholung') {
    const v = cars.list.find((v) => v.story && v.boardable)
    to(v)
    assert(cars.interact())
    assert.equal(cars.current, v)
    m.update(0.1)
    Object.assign(v, zielpunkt(m.get(angebot.origin)))
    m.update(0.1)
  } else if (['abwurf', 'stoerer', 'nachtsignal'].includes(kind)) {
    if (kind === 'abwurf') {
      assert(!m.story.use())
      run(19.5)
    }
    to(m.objective())
    assert(m.story.use(), kind)
    if (kind === 'nachtsignal') {
      restart()
      to(m.objective())
      run(0.2)
    }
  } else if (kind === 'sanitaet') {
    to(m.objective())
    run(12.5)
  } else {
    sichern()
    run(0.3)
    if (kind === 'jaeger') {
      assert.equal(m.current.checkpoint, 1)
      sichern()
      run(0.3)
    }
    if (m.story) {
      to(m.get(angebot.target))
      run(11)
    }
  }
  done(kind)
}
function zielpunkt({ x, y, z }) {
  return { x, y, z }
}
m.update(200)
assert(m.empfang())
m.ablehnen()
assert.equal(m.empfang(), null)
clean()
start('ausgabe')
sichern(0)
m.update(151)
to(m.get('wolle'))
run(0.3)
sichern()
run(0.2)
to(m.objective())
assert(m.story.use())
done('ausgabe')
assert.deepEqual(
  m.bases().map((q) => q.id),
  ['brocki'],
)
for (const id of ['wolle', 'krone']) {
  assert(army.enemies(m.get(id)).length > 0)
  assert(!army.save().posts.includes(id))
}
assert.equal(m.records.ausgabe.paper.gefallen.length, 2)
assert.equal(m.records.ausgabe.completed, 2)
console.log('Sechs Missionen und zehn Funkeinsätze abgeschlossen.')

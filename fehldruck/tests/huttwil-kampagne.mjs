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
const absturz = m.current.ort
run(6)
const fortschritt = m.story.progress()
to({ ...absturz, x: absturz.x + 120 })
run(25)
assert.equal(m.current.checkpoint, 1)
assert.equal(m.story.progress(), fortschritt)
assert.match(m.story.status(), /Zurück zum Wrack · 18 s/)
assert.equal(m.objective().name, 'Wrack')
to({ ...absturz, x: absturz.x + 90 })
run(0.1)
assert.equal(m.current.checkpoint, 1)
assert.equal(m.objective().name, 'Landezone')
run(17.8)
assert.equal(m.current.checkpoint, 1)
run(0.1)
assert.equal(m.current.checkpoint, 2)
assert(army.units.some((u) => u.story))
restart()
run(50)
done('rettung')
// Auch neben den drei anderen Wracks muss der Abholheli auf einer
// erreichbaren Fläche landen. Die letzte Variante war hinter einer Häuserzeile.
const absturzstellen = new Set([absturz.name])
for (let i = 0; i < 3; i++) {
  start('rettung')
  absturzstellen.add(m.current.ort.name)
  run(7)
  to(m.current.kontakt)
  run(75)
  done('rettung')
  assert.equal(report.record.saved, 2)
}
assert.equal(absturzstellen.size, 4)
start('rettung')
m.cancel()
clean()
const { treppenweg } = await import('../huttwil/einsatz/soldatenwege.js')
const { gehen, folge, umweg } = await import('../huttwil/einsatz/rettungswege.js')
const { innenziel } = await import('../huttwil/einsatz/kapitel.js')
const hotel = innen.raeume.find((r) => r.key === 'krone')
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
  // Zurück zum Kontakt und über die echte Treppe und die Haustür hinaus.
  to(von)
  let punkt = von
  const spur = treppenweg(hotel, von, { y: hotel.Y }).map((b) => {
    punkt = gehen(ctx, punkt, b, true)
    assert(punkt, z.name + ' · Treppe')
    return punkt
  })
  const ausgang = innenziel(hotel, 0, 1.44)
  spur.push(...umweg(ctx, punkt, ausgang, true), ...umweg(ctx, ausgang, q, true))
  while (spur.length && m.story) {
    const schritt = folge(ctx, p, spur, 0.31, true)
    assert(!schritt.blockiert, z.name + ' · Tür')
    to(schritt.q)
    run(0.1)
  }
  run(12)
  done('nachtschicht')
  assert.equal(ctx.clock.stunde, 9)
}
// Bei Alarm ist genau eine Wache dem Informanten näher als dem Spieler.
// Solange die KI nicht schiesst, darf selbst freies Schussfeld nichts abziehen.
start('nachtschicht')
to(m.get('krone'))
run(0.2)
to(m.objective())
assert(m.story.use())
m.current.alarm = true
restart()
const person = m.story.schutzperson()
const wache = army.units.find((u) => u.story && u.level === 1)
to(innenziel(hotel, 1.3, 12, 1))
Object.assign(wache, zielpunkt(innenziel(hotel, 1.2, 2.58, 1)), { see: true, think: 0, next: 0 })
for (const u of army.units) if (u !== wache && u.story) u.next = 1e9
run(6)
assert.equal(person.angreifer, wache)
assert.equal(person.hp, 100)
run(6, () => person.hp < 100, true)
assert(person.hp < 100 && wache.shot > 0)
restart()
assert.equal(m.story.schutzperson().hp, 100)
m.cancel()
clean()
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
zugweg(24.14)
assert.equal(m.current.checkpoint, 1)
const dach = { station: ctx.zug.station, s: ctx.zug.stand.s, zeit: m.story.status() }
zugweg(28)
restart()
assert.equal(ctx.zug.station, dach.station)
assert.equal(ctx.zug.stand.s, dach.s)
assert.equal(m.story.status(), dach.zeit)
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
function dachprobe(restzeit, x = 0) {
  start('geisterzug')
  run(5)
  ctx.zug.fahren(1530 - restzeit * 10.5)
  Object.assign(ctx.zug.stand, { s: 24.2, x })
  to(ctx.zug.ort(24.2, x))
  m.update(0.1)
}
dachprobe(43, 0.32)
run(0.2)
restart()
assert.equal(ctx.zug.stand.x, 0.32)
assert.match(m.story.status(), /43 s$/)
delete m.current.dach // Weltstand vor Einführung der gespeicherten Gleisposition
restart()
assert.equal(ctx.zug.station, 593)
m.cancel()
dachprobe(30)
restart()
assert.match(m.story.status(), /30 s$/)
m.cancel()
dachprobe(29)
assert(!m.current.checkpoint)
assert(cars.list.some((v) => v.story && v.kind === 'Apache'))
restart()
assert.equal(ctx.zug.station, 116)
m.cancel()
dachprobe(25)
zugweg(65)
for (const u of army.units.filter((u) => u.wagen)) army.damage(u, u.maxHp)
assert(m.story.use())
run(4)
assert.equal(m.current.checkpoint, 2)
m.cancel()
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
// Der anfliegende Transporter hält den Auftrag offen. Zur Frist entscheiden
// die tatsächlichen Positionen, auch für erst später abgesetzte Soldaten.
start('ausgabe')
const mi8 = cars.list.find((v) => v.story && v.kind === 'Mi8')
assert.equal(mi8.mode, 'arrival')
for (const u of army.units.filter((u) => u.story)) army.damage(u, u.maxHp)
Object.assign(mi8, { x: base.x + 140, z: base.z, target: { ...mi8.target, x: base.x + 31, z: base.z } })
m.update(0.1)
assert.equal(m.story.fronten()[0].count, 1)
const nachhut = army.deploy(base.x, base.y, base.z, null, 'sturm', mi8.id + '/1', mi8.story)
Object.assign(nachhut, { x: base.x + 90, z: base.z })
m.update(0.1)
assert.equal(m.story.fronten()[0].count, 2)
nachhut.x += 0.1
m.update(0.1)
assert.equal(m.story.fronten()[0].count, 1)
m.update(150)
assert.deepEqual(m.current.gehalten, [base.id])
m.cancel()
clean()
// Ein Absturz während des Abseilens darf die Personen am Seil nicht löschen.
start('ausgabe')
await new Promise((resolve) => setImmediate(resolve))
const absetzer = cars.list.find((v) => v.story && v.kind === 'Mi8')
for (const u of army.units.filter((u) => u.story)) army.damage(u, u.maxHp)
run(16, () => absetzer.mode === 'deploy')
assert.equal(absetzer.mode, 'deploy')
run(5)
assert.equal(absetzer.exited, 0)
treffer(absetzer)
run(0.1)
assert(!m.current.checkpoint)
assert.match(m.story.status(), /Absetzstelle prüfen$/)
run(2)
assert(m.story.fronten()[0].count > 0)
sichern()
run(5)
assert.equal(m.current.checkpoint, 1)
m.cancel()
clean()
for (const id of ['wolle', 'krone']) m.get(id).captured = true
start('ausgabe')
const streuner = army.units.find((u) => u.story && u.front === 0)
for (const u of army.units.filter((u) => u.story && u !== streuner)) army.damage(u, u.maxHp)
raeumen()
Object.assign(streuner, zielpunkt(m.get('krone')))
m.update(0.1)
assert.deepEqual(
  m.story.fronten().map((f) => f.count),
  [0, 1, 0],
)
assert.equal(m.objective().name, 'Krone')
Object.assign(streuner, { x: base.x + 500, z: base.z })
m.update(150)
assert.deepEqual(m.current.gefallen, [])
restart()
assert.equal(m.current.gehalten.length, 3)
m.cancel()
clean()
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

// node fehldruck/tests/huttwil-auftraege.mjs
// Speicherschnittstelle zwischen beiden Missionen und freiem Spiel.
import assert from 'node:assert/strict'
import { createMissions } from '../huttwil/einsatz/auftraege.js'
const posts = Array.from({ length: 3 }, (_, i) => ({
  x: i * 100,
  z: 0,
  id: 'base' + i,
  captured: false,
  name: 'Posten ' + i,
}))
const noop = () => {}
const reports = [],
  events = []
let stored
const ctx = {
  phase: 'foot',
  player: { x: 1, z: 2, hp: 100 },
  saved: {},
  haken: { reset: noop },
  vehicles: { current: null },
  infantry: { posts, postAt: () => posts[0] },
  save() {
    stored = JSON.parse(JSON.stringify(ctx.missions.save()))
  },
  dirty: noop,
  toast: noop,
  ui: {
    captured: noop,
    storyReport(title, record, kind) {
      reports.push({ title, record, kind })
    },
  },
  createStory(world, job) {
    return {
      start(retry) {
        events.push([job.kind, 'start', retry])
      },
      stop(reason) {
        events.push([job.kind, 'stop', reason])
      },
      objective: () => ({ x: 123, z: 5, name: 'Bahnhof' }),
      update(dt) {
        job.progress = (job.progress ?? 0) + dt
      },
      title: () => job.title,
    }
  },
}
const load = () => {
  ctx.saved.missions = stored
  ctx.missions = createMissions(ctx)
  ctx.missions.restartStory()
  return ctx.missions
}
let m = load()
assert.equal(m.storyChoices().length, 0)
assert(!m.start('konvoi'))
posts[0].captured = true
m.capture(posts[0])
assert.deepEqual(
  m.storyChoices().map((x) => x.kind),
  ['konvoi', 'adlerauge'],
)
assert.equal(m.choices().length, 5)
assert(m.start('adlerauge'))
assert.equal(m.current.people, 8)
assert(!m.start('konvoi'))
m.cancel()
assert.equal(stored.current, null)
assert(m.start('konvoi'))
assert.equal(m.current.route, 0)
assert.equal(m.title(), 'Konvoi')
assert.equal(m.objective().name, 'Bahnhof')
m.current.checkpoint = 3
ctx.phase = 'support'
m.update(0.2)
assert.equal(m.current.progress, 0.2)
ctx.phase = 'foot'
m.stopStory('death')
ctx.save(true)
m = load()
assert.equal(m.current.checkpoint, 3)
assert.deepEqual(events.at(-1), ['konvoi', 'start', true])
m.restartStory()
assert.equal(events.filter((e) => e[2] === true).length, 1)
m.finishStory({ saved: 4, lost: 4 })
m.finishStory({ saved: 4, lost: 4 })
assert.equal(reports.length, 1)
assert.equal(stored.completed, 1)
m = load()
assert.equal(m.storyChoices()[0].route, 1)
assert(m.start('adlerauge'))
assert.equal(m.current.people, 4)
m.finishStory({ saved: 3, lost: 1 })
assert.equal(stored.completed, 2)
assert.equal(stored.records.adlerauge.saved, 3)
assert.equal(stored.records.adlerauge.people, 4)
assert.equal(stored.records.konvoi.saved, 4)
assert.equal(m.choices().length, 5)
assert(!stored.current)
console.log(
  'Konvoi und Adlerauge · Auswahl, Kontrollpunkt, Abbruch, Überlebende, Abschluss und Routenwechsel.',
)

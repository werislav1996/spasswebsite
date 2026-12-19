import { test } from 'node:test'
import assert from 'node:assert/strict'
import { games } from '../games/catalog.js'
import { SimulationClock } from '../core/engine.js'
import { images } from '../core/paint.js'
import { match } from './play.js'

// Die echten draw- und render-Pfade mit einer zeichenlosen Canvas-Schnittstelle ausführen.
// Sichtung und Pixelvergleich erfolgen getrennt in Chrome.
const noop = () => {}
const gradient = { addColorStop: noop }
const c = new Proxy(
  {
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    globalAlpha: 1,
  },
  { get: (o, k) => o[k] ?? noop },
)
const types = await Promise.all(
  games.map(async (m) => (await import('../games/' + m.id + '/game.js')).default),
)

function run(meta, level, hz, drive, reduced = false) {
  let seed = 4107 + meta.i * 13 + level,
    ms = 0
  const old = { performance, document: globalThis.document, random: Math.random }
  globalThis.performance = { now: () => ms }
  globalThis.document = { createElement: () => ({ getContext: () => c }) }
  for (const key of ['land', 'rooms', 'tables', 'courts', 'cast', 'shock', 'victory', 'defeat'])
    images[key] = { width: 1200, height: 1200 }
  Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  try {
    const result = { events: [], changes: [], outcomes: [] }
    const g = new types[meta.i]({
      meta,
      ids: [0, 3],
      labels: ['Mint', 'Koralle'],
      level,
      first: 0,
      audio: { voice: noop, fx: noop },
      complete: (r) => result.outcomes.push(r),
    })
    g.reduced = reduced
    g.init()
    g.start()
    const fx = g.contactFX.bind(g)
    g.contactFX = (...args) => {
      const e = fx(...args)
      result.events.push(e)
      return e
    }
    const mark = g.recordImpact?.bind(g)
    if (mark)
      g.recordImpact = (...args) => {
        mark(...args)
        result.events.push(g.hit)
      }
    let prev
    const update = g.update.bind(g)
    g.update = (dt) => {
      update(dt)
      const value = [g.turn, ...g.score, g.firstContact, g.done].join('/')
      if (value !== prev) result.changes.push([g.t, value])
      prev = value
    }
    drive(g, hz, (t) => {
      ms = t
    })
    assert.ok(result.events.every((e) => [e.t, e.x, e.y, e.intensity].every(Number.isFinite)))
    result.end = [g.t, g.turn, ...g.score, g.pos, g.v]
    return result
  } finally {
    globalThis.performance = old.performance
    if (old.document === undefined) delete globalThis.document
    else globalThis.document = old.document
    Math.random = old.random
  }
}

function completeMatch(g, hz, time) {
  let tick = 0
  const step = g.update
  g.update = (dt) => {
    time((++tick * 1000) / 120)
    step(dt)
    if (tick % (120 / hz) === 0) g.render(c)
  }
  match(g)
}

test('20 Orte · identische Kontakte, Zugwechsel und Abrechnungen mit 30, 60 und 120 Renderaufrufen/s', () => {
  let n = 0,
    count = 0
  for (const m of games)
    for (const level of m.levels.keys()) {
      const reference = run(m, level, 120, completeMatch)
      assert.equal(reference.outcomes.length, 1)
      count += reference.events.length
      for (const hz of [30, 60]) {
        const observed = run(m, level, hz, completeMatch, hz === 60)
        assert.deepEqual(observed, reference, m.id + ' / ' + level + ' / ' + hz)
      }
      n++
    }
  assert.equal(n, 20)
  console.log(n, 'Orte,', count, 'Ereignisse je Lauf, maximale Abweichung 0')
})

function timestamped(g, hz, time) {
  const clock = new SimulationClock(),
    input = { tick: noop }
  clock.reset(0)
  const events = []
  for (let i = 0; i < 25; i++) {
    events.push([1541 + i * 87.4, 0, 142 + i * 3, 474])
    events.push([1556 + i * 88.1, 1, 243 - i * 5, 178])
  }
  events.sort((a, b) => a[0] - b[0])
  for (let frame = 1; frame <= 5 * hz; frame++) {
    const ms = (1000 * frame) / hz
    while (events.length && events[0][0] <= ms) {
      const [at, p, x, y] = events.shift()
      time(at)
      clock.advance(g, input, at)
      if (!g.after) g.input('down', p, x, y, at)
    }
    time(ms)
    clock.advance(g, input, ms)
    g.render(c)
  }
  assert.ok(Math.abs(g.t - 5) < 1e-9)
}
test('Gemeinsamer Akkumulator · zeitgestempelte Eingaben zwischen zwei Bildern', () => {
  for (const i of [0, 1, 6]) {
    const m = games[i],
      ref = run(m, 0, 120, timestamped)
    for (const hz of [30, 60]) assert.deepEqual(run(m, 0, hz, timestamped), ref)
  }
})

test('Quickdraw · gemessen ab dem präsentierten Signal bei jeder Bildrate', () => {
  for (const hz of [30, 60, 120]) {
    run(games[7], 0, hz, (g, rate, time) => {
      for (const p of [0, 1]) g.input('down', p, 0, 0, 0)
      const signal = (Math.ceil((g.waitFor * rate) / 1000) * 1000) / rate
      time(signal)
      g.update(1 / 120)
      assert.equal(g.signal, null)
      g.render(c)
      assert.equal(g.signal, signal)
      g.input('down', 1, 0, 0, signal + 207)
      g.input('down', 0, 0, 0, signal + 181)
      assert.equal(g.result, 0)
      assert.ok(Math.abs(g.times[0] - 181) < 1e-9)
    })
  }
})

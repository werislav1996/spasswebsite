import { test } from 'node:test'
import assert from 'node:assert/strict'
import Hockey from '../games/airhockey/game.js'
import Pong from '../games/pong/game.js'
import Tug from '../games/tugofwar/game.js'
import Draw from '../games/quickdraw/game.js'
import { drawPose } from '../characters/actors.js'
import { games } from '../games/catalog.js'
import { advance, settle } from './play.js'

const dt = 1 / 120
const close = (v, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(v - expected) < tolerance, v + ' ≠ ' + expected)

function game(Type, level = 0, first = 0) {
  const meta = games[[0, 1, 6, 7][[Hockey, Pong, Tug, Draw].indexOf(Type)]]
  const sounds = []
  const g = new Type({
    meta,
    level,
    first,
    ids: [0, 3],
    labels: ['A', 'B'],
    sounds,
    audio: { fx: (...args) => sounds.push(args), voice() {} },
    complete(r) {
      assert.ok(!this.outcome)
      this.outcome = r
    },
  })
  g.init()
  g.start()
  return g
}

test('B · Freier Puck wartet bei echtem Stillstand, flache Winkel bleiben erhalten', () => {
  for (const level of [0, 1])
    for (const sign of [1, -1]) {
      const g = game(Hockey, level)
      g.go = 0
      Object.assign(g.puck, { x: 200, y: 360, vx: 0, vy: 0 })
      g.update(dt)
      assert.equal(g.puck.vy, 0)
      assert.equal(g.puck.vx, 0)
      Object.assign(g.puck, { vx: sign * 39, vy: -sign * 0.1 })
      g.update(dt)
      assert.ok(Math.abs(g.puck.vx) > 99)
      close(g.puck.vy / g.puck.vx, -0.1 / 39)
      assert.equal(Math.sign(g.puck.vx), sign)
    }
})

test('C · Beide wegfahrenden Balken treffen beim Eintritt und nutzen die Restzeit', () => {
  for (const p of [0, 1]) {
    const g = game(Pong)
    const s = p ? -1 : 1
    g.go = 0
    g.bats[p].target = 200 - s * 100
    Object.assign(g.b, { x: 200 + s * 46, y: 360 + s * 178, vx: 0, vy: s * 720 })
    g.update(dt)
    assert.equal(g.streak, 1)
    close(g.bats[p].x, 200 - s * 1220 * dt)
    const off = (46 + 1220 / 720) / 54
    const angle = off * 1.05 - 1220 * 0.00036
    close(g.b.vx, s * 755 * Math.sin(angle))
    close(g.b.vy, -s * 755 * Math.cos(angle))
    close(g.b.x, 200 + s * 46 + g.b.vx * (dt - 1 / 720))
    close(g.b.y, 360 + s * 179 + g.b.vy * (dt - 1 / 720))
    g.update(dt)
    assert.equal(g.streak, 1)
  }
})

test('C · Exakte äussere Kante zählt, 0,001 daneben fliegt vorbei', () => {
  for (const p of [0, 1])
    for (const delta of [0, 0.001]) {
      const g = game(Pong)
      const s = p ? -1 : 1
      g.go = 0
      g.bats[p].target = 200 - s * 100
      Object.assign(g.b, { x: 200 + s * (54 - 1220 / 720 + delta), y: 360 + s * 178, vx: 0, vy: s * 720 })
      advance(g, 0.05)
      assert.equal(g.streak, delta ? 0 : 1)
    }
})

function frame(g) {
  // Die Spielfunktion zeichnet ihre Geräte und übergibt konkrete Griffpunkte.
  // Canvas-Pixel und die echten Akteure prüft zusätzlich das Browserprogramm.
  const shapes = [],
    labels = []
  const c = new Proxy(
    {
      fillText: (s) => labels.push(s),
      createRadialGradient: () => ({ addColorStop() {} }),
      createLinearGradient: () => ({ addColorStop() {} }),
    },
    { get: (obj, key) => obj[key] ?? (() => {}) },
  )
  g.back = () => {}
  g.person = (_, p, x, y, scale, state, options) => {
    shapes[p] = { x, y, scale, state, ...options }
  }
  g.draw(c)
  return { shapes, labels }
}

test('Airhockey · Stillstand, Berührung vor Freigabe und abwechselnde Richtungen', () => {
  for (const level of [0, 1]) {
    const pair = [game(Hockey, level, 0), game(Hockey, level, 1)]
    for (const g of pair) {
      g.go = 0
      Object.assign(g.puck, { vx: 0, vy: 0 })
      advance(g, 0.15)
      assert.equal(g.go, 0)
      advance(g, 0.05)
      assert.ok(g.t < g.go)
      assert.deepEqual(
        frame(g).labels.filter((s) => s === 'FREIGABE'),
        ['FREIGABE', 'FREIGABE'],
      )
      const sign = g.release
      advance(g, 2.8)
      assert.deepEqual(g.score, [0, 0])
      assert.ok(Math.hypot(g.puck.vx, g.puck.vy) > 100)
      assert.equal(sign, g.first ? -1 : 1)
    }
    close(pair[0].puck.x + pair[1].puck.x, 400)
    close(pair[0].puck.y + pair[1].puck.y, 720)
    for (const g of pair) {
      Object.assign(g.puck, { vx: 0, vy: 0 })
      advance(g, 0.2)
      assert.equal(g.release, g.first ? 1 : -1)
    }
    const h = game(Hockey, level)
    h.go = 0
    Object.assign(h.puck, { vx: 0, vy: 0 })
    h.input('move', 0, 200, 360)
    advance(h, 0.18)
    assert.equal(h.hits, 1)
    assert.ok(h.puck.vy < 0 && !h.release)
  }
})

test('Airhockey · Anstosskellen an der Mitte, keine Überlappung und kein Klanggewitter', () => {
  for (const level of [0, 1])
    for (const first of [0, 1]) {
      const g = game(Hockey, level, first)
      for (let p = 0; p < 2; p++) g.input('down', p, 200, 360)
      advance(g, 0.75)
      for (const a of g.bats) assert.ok(Math.hypot(g.puck.x - a.x, g.puck.y - a.y) >= g.puck.r + a.r)
      assert.equal(g.hits, 0)
      advance(g, 0.35)
      assert.ok(Math.abs(g.puck.x - 200) > 20)
      assert.equal(g.hits, 2)
      assert.equal(g.sounds.filter(([s]) => s === 'hit').length, 2)
      assert.equal(frame(g).shapes.filter((a) => a.hands[1].every(Number.isFinite)).length, 2)
    }
})

test('Airhockey · Endbande und Pfosten im selben Tick, zwei ankommende Tore und Doppelpass', () => {
  for (const p of [0, 1]) {
    const g = game(Hockey, 1, p),
      s = p ? -1 : 1
    g.go = 0
    const events = [],
      bank = g.bank.bind(g)
    g.bank = (...args) => {
      events.push(args)
      bank(...args)
    }
    Object.assign(g.puck, { x: 200 - s * 80, y: 360 - s * 203.5, vx: 800 * s, vy: -400 * s })
    g.update(dt)
    assert.equal(events.length, 2)
    close(events[0][3], 0.5 / 400)
    close(events[1][3], 0.00158798957638)
    assert.ok(g.puck.vy * s > 800)
    Object.assign(g.puck, { x: 200 + 57 * s, y: 360, vx: 920 * s, vy: 0 })
    g.update(dt)
    assert.ok(g.puck.vx * s < -850)
    const count = g.hits
    advance(g, 0.03)
    assert.equal(count, g.hits)
    Object.assign(g.puck, { x: 200, y: 360 - s * 229, vx: 0, vy: -120 * s })
    g.update(dt)
    assert.equal(g.score[p], 0)
    g.update(dt)
    assert.equal(g.score[p], 1)
    advance(g, 0.1)
    assert.equal(g.score[p], 1)
  }
})

test('Pong · Gleichzeitig Wand und Balken, keine Doppelreflexion, seitlicher Eintritt', () => {
  for (const p of [0, 1]) {
    const g = game(Pong),
      s = p ? -1 : 1
    g.go = 0
    g.bats[p].target = g.bats[p].x = 200 - s * 130
    Object.assign(g.b, { x: 200 - s * 165, y: 360 + s * 178, vx: -s * 500, vy: s * 500 })
    g.update(dt)
    assert.equal(g.streak, 1)
    assert.equal(g.sounds.filter(([s]) => s === 'wall').length, 1)
    assert.ok(g.b.vx * s > 0 && g.b.vy * s < 0)
    const h = game(Pong)
    h.go = 0
    h.bats[p].target = 200 + s * 100
    Object.assign(h.b, { x: 200 + s * 60, y: 360 + s * 178, vx: 0, vy: s * 720 })
    h.update(dt)
    close(h.strike.t, 6 / 1220)
    assert.equal(h.pose(p), 'surprise')
    assert.equal(h.streak, 1)
    const pose = frame(h).shapes[p]
    for (const [x, y] of pose.hands) {
      assert.ok(Math.abs(x * pose.scale) < h.L.half)
      close(pose.y + s * y * pose.scale, h.bats[p].y + s * 11)
    }
  }
})

test('Airhockey und Pong · beide Plätze allein über die Steuerung bis fünf bzw. sieben', () => {
  for (const [Type, level] of [
    [Hockey, 0],
    [Hockey, 1],
    [Pong, 0],
  ])
    for (const p of [0, 1]) {
      const g = game(Type, level, p),
        s = p ? -1 : 1
      for (let i = 0; !g.done && i < 120 * 100; i++) {
        if (!g.after && i % 3 === 0) {
          const b = g.puck || g.b
          g.input('move', p, b.x + s * 6, 360 + s * (140 + Math.sin(i / 20) * 55))
          g.input('move', 1 - p, 200 - s * 135, 360 - s * 191)
        }
        g.update(dt)
        if (!g.after && g.puck) {
          assert.ok(Math.hypot(g.puck.vx, g.puck.vy) <= 945.0001)
          for (const a of g.solids)
            assert.ok(Math.hypot(a.x - g.puck.x, a.y - g.puck.y) >= a.r + g.puck.r - 1e-6)
        }
      }
      assert.equal(g.outcome?.winner, p)
      assert.equal(g.outcome.score[p], Type === Hockey ? 5 : 7)
    }
})

test('Tauziehen · Welle, zwei feste Griffe, alternierende Füsse und gestaffelter Fall', () => {
  for (const p of [0, 1]) {
    const g = game(Tug)
    g.input('down', p)
    assert.equal(g.taps[p], 0)
    advance(g, 1.6)
    g.input('down', p)
    advance(g, 0.075)
    assert.notEqual(g.ropeX(p ? -85 : 85), 200)
    const pose = frame(g).shapes[p],
      s = p ? -1 : 1
    close(g.rope[38], 200)
    close(g.rope[39], 360 + g.pos)
    for (const [x, y] of pose.hands) {
      const offset = s * (102 + pose.y + y * pose.scale)
      close(200 + s * (pose.x + x * pose.scale), g.ropeX(offset))
    }
    g.input('down', p)
    advance(g, 0.075)
    assert.ok(frame(g).shapes[p].heel * pose.heel < 0)
    for (let round = 1; round <= 2; round++) {
      if (round > 1) advance(g, 1.6)
      while (!g.after) {
        g.input('down', p)
        advance(g, 0.09)
      }
      assert.equal(g.score[p], round)
      const loser = () => frame(g).shapes[1 - p]
      assert.equal(loser().collapse, 0)
      assert.equal(loser().gripWeight, 1)
      advance(g, 0.4)
      assert.ok(loser().collapse > 0 && loser().collapse < 1)
      advance(g, 0.5)
      assert.equal(loser().gripWeight, 0)
      assert.equal(loser().collapse, 1)
      settle(g)
    }
    assert.equal(g.outcome.winner, p)
  }
})

test('Tauziehen · 30/60/120 Bilder, gleichzeitige Eingaben beider Reihenfolgen, zwölf Sekunden Remis', () => {
  for (const fps of [30, 60, 120])
    for (const first of [0, 1]) {
      const g = game(Tug)
      advance(g, 1.6)
      for (let i = 0; i < 12 * 120 && !g.after; i++) {
        if (i % 16 === 0) {
          g.input('down', first)
          g.input('down', 1 - first)
        }
        g.update(dt)
        if (i % (120 / fps) === 0) frame(g)
      }
      assert.equal(g.result, -1)
      assert.equal(g.pos, 0)
      assert.deepEqual(g.score, [0, 0])
      assert.equal(g.taps[0], g.taps[1])
    }
})

function ready(g) {
  g.input('down', 0)
  g.input('down', 1)
}

test('Quickdraw · Zufallsgrenzen, LOS nur beim Zeichnen, Pause vor und nach Signal', (t) => {
  let now = 1000,
    random = 0
  t.mock.method(performance, 'now', () => now)
  t.mock.method(Math, 'random', () => random)
  const g = game(Draw)
  ready(g)
  assert.equal(g.waitFor, 2500)
  now = 2000
  g.pause()
  now = 8000
  assert.ok(!frame(g).labels.includes('LOS!'))
  g.resume()
  assert.equal(g.waitFor, 8500)
  now = 8499
  const before = frame(g)
  assert.deepEqual(
    before.shapes.map((a) => a.drawAge),
    [-1, -1],
  )
  now = 8509
  advance(g, 0.04)
  assert.equal(g.signal, null)
  assert.ok(!g.sounds.some(([kind]) => kind === 'go'))
  assert.deepEqual(frame(g).labels, ['LOS!', 'LOS!'])
  assert.equal(g.signal, now)
  frame(g)
  assert.equal(g.sounds.filter(([kind]) => kind === 'go').length, 1)
  now = 8709
  g.input('down', 1)
  g.pause()
  now += 4200
  g.resume()
  assert.equal(g.firstTap, now)
  now += 25
  g.input('down', 0)
  assert.deepEqual(g.times, [225, 200])
  assert.deepEqual(g.score, [0, 1])
  random = 1 - Number.EPSILON
  const h = game(Draw)
  ready(h)
  close(h.waitFor - now, 4500)
})

test('Quickdraw · 24/25/26 ms, vertauschte Zustellung und frühe oder verspätete Zweiteingabe', () => {
  for (const diff of [24, 25, 26, 146])
    for (const p of [0, 1])
      for (const order of [
        [0, 1],
        [1, 0],
      ]) {
        const g = game(Draw)
        ready(g)
        g.signal = 1000
        for (const seat of order) g.input('down', seat, 0, 0, 1250 + (seat === p ? 0 : diff))
        assert.equal(g.score[p], Number(diff >= 25))
        assert.equal(g.score[1 - p], 0)
        if (diff > 145) assert.equal(g.verdict[1 - p], 'Zu spät')
        assert.ok(!g.sounds.some(([kind]) => kind === 'fire'))
        assert.equal(g.pose(p), 'action')
        advance(g, 0.125)
        assert.equal(g.sounds.filter(([kind]) => kind === 'fire').length, diff > 145 ? 1 : 2)
        const actor = frame(g).shapes[p]
        assert.ok(drawPose(actor.drawAge, actor.abort, false).flag > 0)
        assert.equal(actor.hatAge, -1)
        advance(g, 0.16)
        if (diff < 25) assert.deepEqual([g.pose(0), g.pose(1)], ['surprise', 'surprise'])
        else assert.ok(frame(g).shapes[1 - p].hatAge >= 0)
        advance(g, 0.22)
        if (diff >= 25) assert.equal(g.pose(p), 'roundWin')
      }
  const g = game(Draw)
  ready(g)
  g.signal = 1000
  g.input('down', 1, 0, 0, 999)
  advance(g, 0.1)
  const early = frame(g).shapes[1]
  assert.ok(early.abort)
  assert.equal(drawPose(early.drawAge, early.abort, false).flag, 0)
  assert.equal(g.sounds.filter(([kind]) => kind === 'fail').length, 1)
  assert.ok(!g.sounds.some(([kind]) => kind === 'fire'))
})

test('Quickdraw · 30/60/120 Bilder relativ zum sichtbaren LOS, Einzelreaktion und drei Siege', (t) => {
  let now = 0
  t.mock.method(performance, 'now', () => now)
  t.mock.method(Math, 'random', () => 0.37)
  for (const fps of [30, 60, 120])
    for (const winner of [0, 1]) {
      const g = game(Draw)
      g.reduced = fps === 30
      for (let i = 0; i < 3; i++) {
        ready(g)
        for (let n = 0; n < 5 * fps && g.signal === null; n++) {
          now += 1000 / fps
          advance(g, 1 / fps)
          frame(g)
        }
        assert.equal(g.signal, now)
        now += 320
        g.input('down', winner)
        now += 146
        g.update(dt)
        g.input('down', 1 - winner)
        assert.equal(g.verdict[1 - winner], 'Zu spät')
        assert.equal(g.score[winner], i + 1)
        settle(g)
      }
      assert.equal(g.outcome.winner, winner)
      assert.equal(g.outcome.score[winner], 3)
      close(g.best[winner], 320)
    }
})

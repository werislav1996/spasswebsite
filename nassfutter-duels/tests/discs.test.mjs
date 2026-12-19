import test from 'node:test'
import assert from 'node:assert/strict'
import { body, roll, collide, still } from '../core/physics.js'
import { games } from '../games/catalog.js'
import Football from '../games/fingerfootball/game.js'
import Pool from '../games/billiards/game.js'
import Coins, { zone } from '../games/coins/game.js'
import { advance, drag, settle, tap } from './play.js'

function game(Type, level = 0, first = 0, ids = [0, 3]) {
  const sounds = []
  const g = new Type({
    meta: games[Type === Pool ? 10 : Type === Coins ? 5 : 3],
    first,
    level,
    ids,
    labels: ['A', 'B'],
    audio: {
      voice() {},
      fx(...args) {
        sounds.push(args)
      },
    },
    complete(r) {
      assert.ok(!g.outcome)
      g.outcome = r
    },
  })
  g.sounds = sounds
  g.init()
  g.start()
  return g
}
const near = (a, b, epsilon = 1e-8) => assert.ok(Math.abs(a - b) < epsilon, a + ' ≠ ' + b)
const tick = 1 / 120

test('A · beide Diagonalen rollen um Weg / Radius und um verschiedene Achsen', () => {
  const samples = [-120, 120].map((vy) => {
    const b = body(0, 0, 12, { vx: 120, vy })
    roll(b, tick, 0)
    return b
  })
  assert.deepEqual(
    samples.map((b) => [b.x, b.y]),
    [
      [1, -1],
      [1, 1],
    ],
  )
  for (const b of samples) {
    near(b.a, Math.SQRT2 / 12)
    near(b.ax * b.vx + b.ay * b.vy, 0)
    near(Math.hypot(b.ax, b.ay), 1)
  }
  near(samples[0].ax, -samples[1].ax)
})

test('Koinzidenz · relative Normale, minimale Trennung, kein zweiter Impuls', () => {
  const a = body(50, 50, 12, { vy: 123 }),
    b = body(50, 50, 6, { m: Infinity })
  near(collide(a, b, 1), 123)
  near(a.vy, -123)
  near(a.y, 32)
  near(a.x, 50)
  near(collide(a, b, 1), 0)
  a.y = 33
  near(collide(a, b, 1), 0)
  near(a.vy, -123)
  near(a.y, 32)
})

test('Münzen · Startfinger bleibt zurück, Trägheit und gerade Gleitstrecke bleiben gleich', () => {
  for (const p of [0, 1])
    for (const level of [0, 1]) {
      for (const length of [20, 105, 129, 182.5, 240]) {
        const g = game(Coins, level, p),
          a = g.coin
        drag(g, 200, 536, 200, 536 - length)
        near(-a.vy, Math.min(730, length * 4))
        advance(g, 0.075)
        near(a.a, 0)
        near(g.flick.x, 200)
        near(g.flick.y, 536)
        assert.ok(a.y < g.flick.y)
        settle(g)
        assert.ok(still(g.items) && g.turn !== p)
        assert.equal(!!a.out, length >= 182.5)
        if (!a.out) {
          let y = 536
          for (let v = length * 4; v > 0; v -= 355 / 480) y -= v / 480
          near(a.y, y)
          assert.equal(zone(a.y, g.L), zone(y, g.L))
        }
      }
    }
})

test('Münzen · seitlich ansetzen erzeugt entgegengesetzten, gedämpften Drall', () => {
  for (const sign of [-1, 1]) {
    const g = game(Coins),
      a = g.coin
    drag(g, 200 + sign * 9, 536, 200 + sign * 9, 410)
    const initial = a.spin
    advance(g, 0.15)
    assert.ok(initial * sign < 0 && a.a * sign < 0)
    assert.ok(Math.abs(a.spin) < Math.abs(initial))
    near(a.x, 200)
  }
})

test('Billard · ausgerichteter Queue stösst durch und folgt der Weissen nicht', () => {
  for (const p of [0, 1])
    for (const id of [0, 1, 2, 3]) {
      const g = game(Pool, 0, p, p ? [(id + 1) % 4, id] : [id, (id + 1) % 4])
      const press = (x, y) => tap(g, p ? 400 - x : x, p ? 720 - y : y)
      press(200, 271)
      press(191, 630)
      const start = g.cuePose()
      press(330, 630)
      advance(g, 0.085)
      assert.ok(g.cuePose().off > start.off && !g.moving)
      advance(g, 0.1)
      assert.ok(g.cuePose().off < start.off && !g.moving)
      while (!g.moving && g.t < 0.23) g.update(tick)
      near(g.cuePose().off, g.cue.r, 0.01)
      near(g.cue.vy, -920)
      advance(g, 0.075)
      const follow = g.cuePose()
      assert.ok(follow.off < g.cue.r && g.cue.y < 450)
      near(follow.y, 486)
      near(follow.x, 200)
      advance(g, 0.2)
      assert.ok(g.cuePose().off > g.cue.r)
      advance(g, 0.1)
      assert.equal(g.cuePose(), null)
      settle(g)
      assert.equal(g.firstContact, 0)
    }
})

// Schnitte und Banden mit demselben Radius und derselben Gasse wie beim sichtbaren Zielkreis.
test('Billard · Vorschau trifft zuerst Volltreffer, dünnen Schnitt, Bande, Backe und Tasche', () => {
  for (const p of [0, 1]) {
    for (const [y, kind, x] of [
      [300, 'wall', 57],
      [336, 'peg', 59],
      [360, 'drop', 65],
    ]) {
      const g = game(Pool, 0, p)
      Object.assign(g.cue, { x: 300, y })
      g.angle = Math.PI
      const hit = g.aimHit()
      assert.equal(hit.kind, kind)
      near(hit.x, x)
      let contact
      const resolve = g.resolve
      g.resolve = function (h) {
        contact ??= { x: h.a.x, y: h.a.y, kind: h.kind }
        resolve.call(this, h)
      }
      g.shoot()
      advance(g, 0.7)
      near(contact.x, hit.x)
      near(contact.y, hit.y)
      assert.equal(contact.kind, kind)
      if (kind !== 'drop') assert.ok(g.cue.vx > 0)
      settle(g)
      assert.ok(g.free)
    }
    for (const off of [0, 23.999, 24.001]) {
      const g = game(Pool, 0, p)
      g.items = [g.cue, body(150, 420 + off, 12, { type: 1 }), body(250, 420, 12, { type: 0 })]
      Object.assign(g.cue, { x: 75, y: 420 })
      g.angle = 0
      const hit = g.aimHit()
      near(hit.x, off < 24 ? 150 - Math.sqrt(24 ** 2 - off ** 2) : 226)
      g.shoot()
      settle(g)
      assert.equal(g.firstContact, off < 24 ? 1 : 0)
      assert.equal(g.firstContact, hit.other.type)
    }
  }
})

test('Billard · zwei nahe Kontakte folgen der Eintrittszeit, unabhängig vom Listenplatz', () => {
  const g = game(Pool)
  Object.assign(g.cue, { x: 175, y: 420 })
  g.items = [g.cue, body(200.1, 404, 12, { type: 1 }), body(200, 436, 12, { type: 0 })]
  g.angle = 0
  const hit = g.aimHit()
  assert.equal(hit.other.type, 0)
  const log = []
  const contact = g.contact
  g.contact = function (a, b, speed) {
    log.push(b.type)
    contact.call(this, a, b, speed)
  }
  g.shoot()
  advance(g, 0.225)
  assert.deepEqual(log.slice(0, 2), [0, 1])
  assert.equal(g.firstContact, 0)
})

test('Abgang · langsame Kugel und Münze verschwinden genau einmal aus Physik und Wertung', () => {
  for (const Type of [Pool, Coins]) {
    const pool = Type === Pool,
      g = game(Type)
    const b = pool ? g.items[1] : g.coin
    if (pool) {
      g.sunk = []
      g.firstContact = 0
      Object.assign(b, { x: 65.04, y: 360, vx: -12 })
    } else Object.assign(b, { x: 200, y: 114.04, vy: -12 })
    g.moving = true
    g.update(tick)
    assert.ok(b.out && !g.moving && still(g.items))
    assert.equal(g.falls.length, 1)
    g.bounds(b)
    advance(g, 0.1)
    assert.equal(g.falls.length, 1)
    advance(g, 0.3)
    assert.equal(g.falls.length, 0)
    assert.equal(g.sounds.filter(([kind]) => kind === 'drop').length, 1)
    if (pool) {
      assert.deepEqual(g.sunk, [0])
      assert.deepEqual(g.score, [1, 0])
    } else assert.equal(g.fallen, 1)
  }
})

test('Kegelstube · gestreifter Stift verleiht Drall und lässt den Stein wieder frei', () => {
  for (const p of [0, 1]) {
    const g = game(Coins, 1, p)
    const a = g.coin
    Object.assign(a, { x: 127, y: 387, vy: -360 })
    g.moving = true
    advance(g, 0.02)
    assert.ok(a.vx > 0 && a.vy > 0 && Math.abs(a.spin) > 0)
    assert.ok(Math.hypot(a.vx, a.vy) < 360)
    assert.equal(g.sounds.filter(([kind]) => kind === 'wall').length, 1)
    settle(g)
    assert.ok(still(g.items))
  }
})

test('Fussball · alle vier Hallenschrägen, beide Pfostenpaare, Netz erst hinter der Linie', () => {
  for (const sx of [1, -1])
    for (const sy of [1, -1]) {
      const g = game(Football, 1)
      const x = sx > 0 ? 55.5 : 344.5,
        y = sy > 0 ? 171.5 : 548.5
      Object.assign(g.b, { x, y, vx: -440 * sx, vy: -440 * sy })
      g.moving = true
      g.update(tick)
      assert.ok(g.b.vx * sx > 0 && g.b.vy * sy > 0)
      assert.equal(g.bounce.kind, 'wall')
      assert.ok(Math.hypot(g.b.vx, g.b.vy) < Math.hypot(440, 440))
      for (const level of [0, 1]) {
        const f = game(Football, level)
        Object.assign(f.b, { x: 200 + sx * 60, y: sy > 0 ? 160 : 560, vy: -800 * sy })
        f.moving = true
        f.update(tick)
        assert.ok(f.b.vy * sy > 0)
        assert.equal(f.bounce.kind, 'peg')
        assert.equal(f.net, null)
        Object.assign(f.b, { x: 200, y: sy > 0 ? 126.9 : 593.1, vy: -70 * sy })
        f.update(tick)
        assert.equal(f.net, null)
        f.update(tick)
        const scorer = sy > 0 ? 0 : 1
        assert.equal(f.net.p, scorer)
        assert.equal(f.score[scorer], 1)
        settle(f)
        assert.equal(f.turn, 1 - scorer)
      }
    }
})

test('Billard · abgebrochene Bestätigung löst auf keinem Sitz einen Stoss aus', () => {
  for (const p of [0, 1]) {
    const g = game(Pool, 0, p)
    for (const k of ['down', 'cancel', 'up']) g.input(k, p, p ? 70 : 330, p ? 90 : 630)
    advance(g, 0.5)
    assert.equal(g.shots, 0)
    assert.ok(!g.origin && !g.moving && !g.control)
  }
})

test('Rollrichtung · ein exakt zurückgerollter Ball zeigt wieder seine ursprüngliche Seite', () => {
  const b = body(0, 0, 12, { vx: 137, vy: -181 })
  for (let i = 0; i < 2; i++) {
    roll(b, 0.11, 0)
    b.vx *= -1
    b.vy *= -1
  }
  near(b.x, 0)
  near(b.y, 0)
  b.axes.forEach((v, i) => near(v, Number(i % 4 === 0)))
  assert.ok(b.a > 0)
})

test('Gleiche Schüsse bei 30, 60 und 120 Bildern/s · Kontaktpunkt, Ruhe, Zug und Wertung', () => {
  function run(Type, level, p, fps) {
    const g = game(Type, level, p)
    const hit = g.resolve
    let first
    g.resolve = function (h) {
      first ??= [h.kind, h.a.x, h.a.y]
      hit.call(this, h)
    }
    const press = (x, y) => tap(g, p ? 400 - x : x, p ? 720 - y : y)
    if (Type === Pool) {
      press(200, 271)
      press(191, 630)
      press(330, 630)
    } else if (Type === Coins) drag(g, 200, 536, 132, 403)
    else {
      const b = g.items.find((a) => a.p === p)
      g.input('down', p, b.x, b.y)
      g.input('up', p, b.x, b.y + (p ? -140 : 140))
    }
    for (let frame = 0; frame < fps * 8; frame++) {
      for (let i = 0; i < 120 / fps; i++) g.update(tick)
      if (Type === Pool) {
        g.cuePose()
        if (!g.moving && !g.after && !g.free) g.aimHit()
      } else if (Type === Coins) g.finger()
    }
    assert.ok(first && !g.moving && !g.after)
    return [first, g.turn, g.score, g.items.map((a) => [a.x, a.y, a.a, a.out]), g.sounds]
  }
  for (const [Type, level] of [
    [Pool, 0],
    [Coins, 1],
    [Football, 0],
    [Football, 1],
  ])
    for (const p of [0, 1]) {
      const expected = run(Type, level, p, 120)
      for (const fps of [30, 60]) assert.deepEqual(run(Type, level, p, fps), expected)
    }
})

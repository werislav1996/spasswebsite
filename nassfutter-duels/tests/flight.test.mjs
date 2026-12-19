import test from 'node:test'
import assert from 'node:assert/strict'
import { games } from '../games/catalog.js'
import Archery from '../games/archery/game.js'
import Tanks from '../games/tanks/game.js'
import { advance, drag, settle } from './play.js'

function game(Type, level = 0, first = 0, wide = false) {
  const sounds = []
  const g = new Type({
    meta: games[Type === Archery ? 11 : 4],
    ids: [0, 3],
    labels: ['Mint', 'Koralle'],
    level,
    first,
    sounds,
    audio: {
      voice() {},
      fx(...args) {
        sounds.push(args)
      },
    },
    complete(result) {
      assert.equal(g.result, undefined)
      g.result = result
    },
  })
  if (wide) Object.assign(g, { w: 720, h: 400 })
  g.init()
  g.start()
  return g
}

function shoot(g, angle, speed) {
  const pull = ((speed - 195) / 525) * 155 * (g.archer ? -1 : 1)
  drag(g, 200, 350, 200 + pull * Math.cos(angle), 350 - pull * Math.sin(angle))
  assert.ok(g.flight)
  for (let i = 0; i < 720 && g.flight; i++) g.update(1 / 120)
  assert.ok(g.mark && g.after)
}

function near(actual, expected, epsilon = 1e-7) {
  assert.ok(Math.abs(actual - expected) < epsilon, actual + ' ≠ ' + expected)
}

test('D · Apfelwiese – acht Punkte am ersten Schnitt bei x = 598, beide Sitzrichtungen', () => {
  const t = (598 - 113) / (695 * Math.cos(0.2))
  for (const p of [0, 1]) {
    const g = game(Archery, 0, p)
    shoot(g, 0.2, 695)
    assert.equal(g.score[p], 8, JSON.stringify({ mark: g.mark, d: g.dist[p], score: g.score[p] }))
    near(g.hitTime, t)
    near(g.mark[0], 598)
    near(g.mark[1], 235 - 695 * Math.sin(0.2) * t + 215 * t * t)
    near(g.dist[p], 19.6893, 0.0001)
  }
})

test('Bergsee · Zieluhr am Schnitt in beiden Richtungen, Seitenwechsel und Wind im Paar', () => {
  for (const delay of [0, 0.9])
    for (const wind of [-18, 22]) {
      const g = game(Archery, 2, 1)
      g.wind = wind
      let first
      for (let i = 0; i < 2; i++) {
        const p = g.turn
        advance(g, delay)
        shoot(g, 0.2, 695)
        const vx = 695 * Math.cos(0.2)
        const t = 970 / (vx + Math.sqrt(vx * vx + 970 * wind))
        const centre = 204 + 47 * Math.sin(1.65 * (t + delay))
        near(g.hitTime - g.launched, t)
        near(g.mark[0], 598)
        near(g.frozen, centre)
        near(g.dist[p], Math.abs(g.mark[1] - centre))
        assert.equal(Math.sign(Math.cos(1.65 * (g.hitTime - g.origin))), delay ? -1 : 1)
        if (i) near(g.frozen, first)
        else first = g.frozen
        assert.equal(g.hit.p, p)
        assert.equal(g.hit.kind, 'target')
        assert.equal(g.sounds.at(-1)[0], 'hit')
        advance(g, 0.4)
        near(g.target(), centre)
        settle(g)
        if (!i) assert.equal(g.wind, wind)
        assert.equal(g.turn, 1 - p)
        assert.equal(g.frozen, null)
      }
      assert.equal(g.score[0], g.score[1])
    }
})

test('Burghof · beide Wege, Mauerecke und erster Kontakt vor der Zielgeraden', () => {
  for (const p of [0, 1]) {
    for (const [a, v] of [
      [0.24, 705],
      [0.9, 470],
    ]) {
      const g = game(Archery, 1, p)
      shoot(g, a, v)
      const t = (360 - 113) / (v * Math.cos(a))
      const y = 242 - v * Math.sin(a) * t + 215 * t * t
      assert.ok(a > 0.7 ? y < 91 : y > 168 && y < 268)
      assert.equal(g.score[p], 10)
      near(g.mark[0], 598)
    }
    const g = game(Archery, 1, p)
    shoot(g, 0.04, 310)
    near(g.mark[0], 333)
    assert.equal(g.hit.kind, 'wall')
    assert.equal(g.sounds.at(-1)[0], 'wall')
    assert.equal(g.score[p], 0)
    const fast = { x: 330, y: 120, vx: 80000, vy: 0 }
    const first = g.firstImpact(fast, 1 / 120)
    assert.equal(first.kind, 'wall')
    near(first.time, 3 / 80000)
    // Beide Endpunkte ausserhalb. Nur die obere Ecke des unteren Blocks wird gestreift.
    const corner = g.firstImpact({ x: 332.8, y: 268.56, vx: 640, vy: -550 }, 1 / 360)
    assert.equal(corner.kind, 'wall')
    near(corner.time, 0.2 / 640)
  }
})

test('Bogen · Nocke, Griff, Spitze, Nachschwung und Abbruch bei allen Figuren und beiden Layouts', () => {
  for (let id = 0; id < 4; id++)
    for (const p of [0, 1])
      for (const wide of [false, true]) {
        const g = game(Archery, 0, p, wide)
        g.ids = p ? [(id + 1) % 4, id] : [id, (id + 1) % 4]
        const input = (k, x, y) => g.input(k, p, p ? g.w - x : x, p ? g.h - y : y)
        const before = g.projectile()
        input('down', 250, 200)
        input('move', 120, 250)
        input('cancel', 120, 250)
        input('up', 120, 250)
        assert.deepEqual(g.projectile(), before)
        assert.ok(!g.held && !g.flight && !g.shots)
        input('down', 250, 200)
        input('move', 120, 250)
        const pose = g.bowPose()
        near(pose.grip[0] - pose.string * Math.cos(pose.ang), pose.wrist[0])
        near(pose.grip[1] + pose.string * Math.sin(pose.ang), pose.wrist[1])
        const preview = g.projectile()
        near(pose.wrist[0] + pose.length * Math.cos(pose.ang), preview.x)
        near(pose.wrist[1] - pose.length * Math.sin(pose.ang), preview.y)
        input('up', 120, 250)
        assert.deepEqual(g.flight, preview)
        assert.deepEqual(g.bowPose().wrist, pose.wrist)
        assert.equal(g.release.p, p)
        advance(g, 0.05)
        assert.ok(g.flight.x > g.release.x && g.bowPose().wrist[0] < pose.wrist[0])
        assert.deepEqual(g.bowPose().grip, pose.grip)
        assert.ok(g.bowPose().string < pose.string)
        advance(g, 0.45)
        assert.deepEqual(g.bowPose().wrist, [33, 262])
        const still = { ...g.flight }
        g.pause()
        advance(g, 0.35)
        assert.deepEqual(g.flight, still)
        g.resume()
        settle(g)
        assert.ok(!g.hit && !g.release)
      }
})

test('Bergsee und Hafenbecken · Wasseroberfläche, Kisten, Erdprofil, Ton und Abrechnung', () => {
  for (const p of [0, 1]) {
    for (const [Type, level, a, v, kind, sound, y] of [
      [Archery, 2, 0.04, 260, 'water', 'water', 290],
      [Archery, 0, 0.04, 260, 'ground', 'drop', 345],
      [Tanks, 2, 0.38, 300, 'water', 'water', 302],
      [Tanks, 2, 0.04, 260, 'crate', 'drop'],
      [Tanks, 1, 0.2, 590, 'crate', 'drop'],
      [Tanks, 0, 0.04, 260, 'earth', 'wall'],
    ]) {
      const g = game(Type, level, p)
      g.wind = 0
      const oldFloor = g.ground?.slice()
      shoot(g, a, v)
      assert.equal(g.hit.kind, kind)
      // Eine Kiste im Schadensradius löst zusätzlich die Trefferreaktion des Panzers aus.
      const effects = g.sounds.slice(g.sounds.findIndex(([key]) => key === 'slide') + 1)
      assert.equal(effects[0][0], sound)
      assert.equal(effects[0][2], p)
      if (y) near(g.mark[1], y)
      if (kind === 'crate') assert.equal(g.crates.length, 1)
      if (kind === 'earth') {
        const [x, y] = g.mark,
          i = Math.floor(x)
        near(y, oldFloor[i] + (oldFloor[i + 1] - oldFloor[i]) * (x - i))
        assert.ok(g.floor(x) > y)
      }
      const sounds = g.sounds.length,
        score = [...g.score]
      assert.equal(g.impact(g.hit), false)
      assert.deepEqual(g.score, score)
      assert.equal(g.sounds.length, sounds)
      assert.equal(g.particles.length, 0)
    }
  }
})

test('Panzer · Ketten und Mündung am schrägen Krater, anschliessend zeitversetzter Rückstoss', () => {
  for (let l = 0; l < 3; l++)
    for (const p of [0, 1]) {
      const g = game(Tanks, l, 1 - p, !!p)
      g.shots = 1
      const x = g.x[p],
        y = g.floor(x),
        s = p ? -1 : 1
      assert.equal(g.impact({ x: x + 20 * s, y }), true)
      assert.ok(g.chassis[p].tilt * s > 0)
      assert.ok(g.chassis[p].y > y)
      settle(g)
      const a = 0.55,
        d = 112,
        ox = 195,
        oy = 300
      const input = (k, u, v) => g.input(k, p, p ? g.w - u : u, p ? g.h - v : v)
      input('down', ox, oy)
      input('move', ox + d * Math.cos(a), oy - d * Math.sin(a))
      const preview = g.projectile(),
        body = g.chassis[p]
      const tilt = s * body.tilt
      const u = 42 * Math.cos(a + tilt),
        v = -26 - 42 * Math.sin(a + tilt)
      near(g.pointX(preview.x), g.pointX(x) + u * Math.cos(tilt) - v * Math.sin(tilt))
      near(preview.y, body.y + u * Math.sin(tilt) + v * Math.cos(tilt))
      input('up', ox + d * Math.cos(a), oy - d * Math.sin(a))
      assert.deepEqual(g.flight, preview)
      assert.equal(g.recoil(p).tube, 0)
      advance(g, 0.025)
      assert.ok(g.recoil(p).tube > 0)
      assert.equal(g.recoil(p).rock, 0)
      advance(g, 0.075)
      assert.ok(g.recoil(p).duck > 0 && g.recoil(p).rock > 0)
      assert.equal(g.recoil(1 - p).tube, 0)
      g.reduced = true
      assert.deepEqual(g.recoil(p), { tube: 0, rock: 0, duck: 0 })
    }
})

test('Panzer · gespiegelter Eigentreffer mit Gegenwind auf allen drei Geländen', () => {
  for (let l = 0; l < 3; l++) {
    const pair = [game(Tanks, l, 0), game(Tanks, l, 1)]
    for (const g of pair) {
      const p = g.turn
      g.wind = p ? 27 : -27
      shoot(g, 1.47, 250)
      assert.equal(g.score[p], 60)
      assert.equal(g.score[1 - p], 100)
      assert.equal(g.hit.kind, 'tank')
      assert.match(g.msg, /Eigentreffer/)
      near(Math.hypot(g.mark[0] - g.x[p], g.mark[1] - (g.previous[p].y - 23)), 26)
      assert.ok(g.soot[p] > g.t)
      assert.equal(g.reactions[p].kind, 'fumble')
    }
    near(pair[0].mark[0] + pair[1].mark[0], 720)
    near(pair[0].mark[1], pair[1].mark[1])
    near(pair[0].hitTime, pair[1].hitTime)
  }
})

test('Sechs Plätze ab Start nur durch Gesten bis zum Sieg, je zwei Runden mit vertauschtem Startrecht', () => {
  for (const Type of [Archery, Tanks])
    for (let level = 0; level < 3; level++)
      for (const first of [0, 1]) {
        const g = game(Type, level, first, !!first)
        for (let i = 0; !g.done && i < 10; i++) {
          if (i % 2 === 0) g.wind = 0
          else assert.equal(g.wind, 0)
          const good = g.turn === first
          const shot = g.archer
            ? good
              ? [
                  [0.22, 700],
                  [0.9, 470],
                  [0.2, 695],
                ][level]
              : [0.04, 260]
            : good
              ? [
                  [0.48, 525],
                  [0.36, 585],
                  [0.36, 565],
                ][level]
              : [0.43, 720]
          shoot(g, ...shot)
          if (g.archer) assert.equal(g.sub(), 'Pfeil ' + (1 + Math.floor(i / 2)) + '/5')
          settle(g)
        }
        assert.equal(g.result.winner, first)
        assert.equal(g.shots, g.archer ? 10 : 5)
        assert.equal(g.score[first], g.archer ? 50 : 100)
        assert.equal(g.score[1 - first], 0)
      }
})

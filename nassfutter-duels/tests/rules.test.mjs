import test from 'node:test'
import assert from 'node:assert/strict'
import { games } from '../games/catalog.js'
import { lines, say } from '../characters/comments.js'
import { body, collide, sweep, rail } from '../core/physics.js'
import { award, read } from '../core/storage.js'
import { lineOf } from '../games/shared/board.js'
import { fleet } from '../games/battleships/game.js'
import { judge } from '../games/billiards/game.js'
import { zone } from '../games/coins/game.js'
import { damage } from '../games/tanks/game.js'
import { rings } from '../games/archery/game.js'
import { match, tap, advance, settle, drag } from './play.js'
const types = await Promise.all(
  games.map(async (m) => (await import('../games/' + m.id + '/game.js')).default),
)
function game(i, l = 0, first = 0) {
  const g = new types[i]({
    meta: games[i],
    ids: [0, 3],
    labels: ['A', 'B'],
    level: l,
    first,
    audio: { voice() {}, fx() {} },
    complete: (r) => {
      assert.equal(g.outcome, undefined)
      g.outcome = r
    },
  })
  g.init()
  g.start()
  return g
}
test('13 Duelle · 20 Orte · persönliche Kommentare ohne unmittelbare Wiederholung', () => {
  assert.equal(games.length, 13)
  assert.equal(games.flatMap((g) => g.levels).length, 20)
  for (const [i, row] of lines.entries()) {
    assert.deepEqual(
      row.map((s) => new Set(s).size),
      [10, 10, 5, 5, 26],
    )
    for (const g of games) assert.notEqual(say(i, 4, g.i), say(i, 4, g.i))
  }
})
for (const g of games)
  for (const [l, place] of g.levels.entries())
    test(g.name + ' · ' + place + ' bis zur einmaligen Abrechnung', () => {
      const d = game(g.i, l)
      match(d)
      assert.ok(d.outcome.stat)
      assert.ok([0, 1].includes(d.outcome.winner))
      d.finish(0, 'doppelt')
      advance(d, 3)
      d.destroy()
      assert.equal(d.particles.length, 0)
    })
test('Acht Linien, beide Diagonalen, Überbauen, Remis und Startrecht', () => {
  const g = game(2, 0, 1)
  assert.equal(g.turn, 1)
  for (const list of [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ]) {
    const b = g.board.slice()
    list.forEach((i) => (b[i] = 1))
    assert.equal(lineOf(b, g.L, list[1]).length, 3)
  }
  for (const j of [0, 1, 2, 4, 3, 5, 7, 6, 8]) {
    tap(g, ...g.pos(j))
    settle(g)
    if (!g.done) {
      tap(g, ...g.pos(j))
      assert.ok(!g.after)
    }
  }
  assert.equal(g.outcome.winner, -1)
  const f = game(9)
  for (let i = 0; i < 6; i++) {
    tap(f, 50, 175)
    settle(f)
  }
  tap(f, 50, 545)
  assert.equal(f.moves, 6)
  assert.equal(f.turn, 0)
  assert.ok(!f.after)
  for (const list of [
    [0, 1, 2, 3],
    [0, 7, 14, 21],
    [0, 8, 16, 24],
    [3, 9, 15, 21],
  ]) {
    const b = Array(42).fill(-1)
    list.forEach((i) => (b[i] = 0))
    assert.deepEqual(
      lineOf(b, f.L, list[1]).sort((a, b) => a - b),
      list,
    )
  }
  const b = Array(42).fill(-1)
  ;[5, 6, 7, 8].forEach((i) => (b[i] = 1))
  assert.ok(!lineOf(b, f.L, 7))
})
test('Flotten ohne Berührung, keine Doppelschüsse, zwei getrennte Karten', () => {
  for (let i = 0; i < 250; i++) {
    const a = fleet()
    assert.deepEqual(
      a.map((s) => s.length),
      [4, 3, 3, 2],
    )
    assert.equal(new Set(a.flat()).size, 12)
    for (const s of a)
      for (const j of s) {
        assert.ok(j >= 0 && j < 49)
        assert.ok(s.every((k) => k % 7 === j % 7) || s.every((k) => Math.floor(k / 7) === Math.floor(j / 7)))
        for (const b of a)
          if (b !== s)
            for (const k of b)
              assert.ok(
                Math.abs((k % 7) - (j % 7)) > 1 || Math.abs(Math.floor(k / 7) - Math.floor(j / 7)) > 1,
              )
      }
  }
  const g = game(8)
  tap(g, 44, 204)
  assert.equal(g.shots[0].size, 0)
  tap(g, 200, 597)
  settle(g)
  assert.equal(g.shots[1].size, 0)
  tap(g, 356, 516)
  tap(g, 200, 123)
  settle(g)
  tap(g, 44, 204)
  assert.equal(g.pick, -1)
})
test('Fester Auslöser, Korrektur, letzte Leitung automatisch, Start wechselt', () => {
  const g = game(12)
  const secret = g.secret
  tap(g, 46, 360)
  tap(g, 90, 360)
  assert.equal(g.sel, 1)
  assert.equal(g.cut.size, 0)
  for (let i = 0; i < 8; i++)
    if (i !== secret) {
      const p = g.turn
      tap(g, p ? 354 - 44 * i : 46 + 44 * i, 360)
      tap(g, 200, p ? 143 : 577)
      if (i !== 7 && g.cut.size < 6) settle(g)
      else advance(g, 0.86)
    }
  assert.equal(g.secret, secret)
  assert.equal(g.pop, true)
  assert.deepEqual(g.score, [1, 0])
  settle(g)
  assert.equal(g.turn, 1)
})
test('Reaktion · Frühstart, Gleichzeitigkeit, 24 und 25 ms', () => {
  for (const ms of [0, 24, 25]) {
    const g = game(7)
    tap(g, 100, 550, 0)
    tap(g, 100, 100, 1)
    g.signal = 100
    g.input('down', 1, 100, 100, 300)
    g.input('down', 0, 100, 500, 300 + ms)
    assert.deepEqual(g.score, ms < 25 ? [0, 0] : [0, 1])
  }
  const t = game(6)
  advance(t, 1.6)
  tap(t, 0, 0, 0)
  tap(t, 0, 0, 1)
  advance(t, 12.1)
  assert.equal(t.result, -1)
})
test('Billard · freie Weisse, Foul, Nachstoss, Schwarz, Ruhe', () => {
  assert.equal(judge(1, false, 1, [1]).next, 1)
  for (const [first, sunk] of [
    [0, []],
    [null, []],
    [1, [3]],
    [2, []],
  ])
    assert.equal(judge(1, false, first, sunk).foul, true)
  assert.equal(judge(0, false, 0, [0, 2]).winner, 1)
  assert.equal(judge(0, true, 2, [2, 3]).winner, 1)
  assert.equal(judge(1, true, 2, [2]).winner, 1)
  const g = game(10)
  assert.ok(!g.valid(200, 271))
  assert.ok(!g.valid(55, 135))
  assert.ok(g.valid(160, 350))
  g.angle = Math.PI
  g.power = 0.12
  g.shoot()
  advance(g, 0.3)
  assert.equal(g.turn, 0)
  settle(g)
  assert.equal(g.free, true)
  assert.equal(g.turn, 1)
})
test('Kollisionen zwischen Zeitschritten, Bande, Pfosten und Torlinie', () => {
  const a = body(0, 5, 4, { vx: 10000 }),
    b = body(50, 5, 5, { m: Infinity })
  assert.equal(sweep(a, b, 0.01), 0.0041)
  a.x = 41
  collide(a, b, 1)
  assert.equal(a.vx, -10000)
  a.x = -4
  rail(a, 'x', 0, 200)
  assert.ok(a.x >= 4 && a.vx > 0)
  const g = game(0)
  g.go = 0
  g.bats[1].x = g.bats[1].tx = 80
  Object.assign(g.puck, { x: 200, y: 136, vx: 0, vy: -100 })
  advance(g, 0.01)
  assert.equal(g.score[0], 0)
  Object.assign(g.puck, { x: 137, y: 170, vx: 0, vy: -920 })
  advance(g, 0.05)
  assert.ok(g.puck.vy > 0)
  const f = game(3, 1)
  f.b.x = 54
  f.b.y = 170
  f.b.vx = -100
  f.b.vy = -100
  f.bounds(f.b)
  assert.ok(f.b.vx > 0 && f.b.vy > 0)
})
test('Zonen, Abschuss, Windpaar, Schaden, Krater, Zielringe und Abbruch', () => {
  const coin = game(5)
  assert.deepEqual(
    [113, 114, 177, 178, 242, 306].map((y) => zone(y, coin.L)),
    [0, 3, 3, 2, 1, 0],
  )
  assert.deepEqual([0, 9, 10, 20, 30, 40, 50].map(rings), [10, 10, 8, 6, 4, 2, 0])
  assert.deepEqual([0, 26, 53, 80].map(damage), [40, 40, 20, 0])
  const g = game(4, 1)
  const before = g.floor(78),
    wind = g.wind
  g.shots = 1
  g.impact({ x: 78, y: before - 2 })
  assert.ok(g.floor(78) > before)
  assert.equal(g.score[0], 60)
  settle(g)
  assert.equal(g.wind, wind)
  for (const i of [3, 4, 5, 10, 11]) {
    const d = game(i)
    d.input('down', 0, 200, 536)
    d.input('move', 0, 250, 420)
    d.input('cancel', 0, 0, 0)
    d.input('up', 0, 250, 420)
    assert.ok(!d.flight && !d.moving && !d.after)
  }
})
test('Speicher bei ungültigen Daten und Unentschieden', () => {
  global.localStorage = { getItem: () => '{"chars":[2,2],"names":["A"],"score":[-1,5],"audio":{"fx":301}}' }
  const data = read()
  assert.deepEqual(data.chars, [0, 3])
  assert.deepEqual(data.score, [0, 5])
  assert.equal(data.audio.fx, 75)
  award(data, -1)
  award(data, 0)
  assert.deepEqual(data.score, [1, 5])
})

test('Vier gewinnt · volles Brett ohne Gewinn und gesperrte Eingabe im Fall', () => {
  const f = game(9)
  const pattern = '001100111001100011001110011000110011100110'
  const cells = pattern.split('').map(Number)
  assert.equal(cells.length, 42)
  for (let i = 0; i < 42; i++) assert.ok(!lineOf(cells, f.L, i))
  f.board = cells.slice()
  f.board[0] = -1
  f.moves = 41
  tap(f, 50, 330)
  tap(f, 100, 230)
  assert.equal(f.moves, 41)
  settle(f)
  assert.equal(f.outcome.winner, -1)
})
test('Stechen mit je einer Münze und Pfeilabstand nach genau fünf Paaren', () => {
  const coins = game(5)
  for (let j = 0; j < 8; j++) {
    const a = coins.coin
    drag(coins, a.x, a.y, a.x, a.y - 180)
    settle(coins)
  }
  assert.equal(coins.extra, 1)
  assert.equal(coins.n, 0)
  const arch = game(11)
  for (let j = 1; j <= 12; j++) {
    arch.shots = j
    arch.impact({ x: 598, y: 226 + (j === 12 ? 4 : 1) })
    settle(arch)
    if (j <= 11) assert.equal(arch.done, undefined)
  }
  assert.equal(arch.outcome.winner, 0)
})
test('Eigentor zählt für die Gegenseite, Anstoss für das zurückliegende Team', () => {
  const f = game(3)
  f.turn = 0
  Object.assign(f.b, { x: 196, y: 598 })
  f.bounds(f.b)
  assert.deepEqual(f.score, [0, 1])
  settle(f)
  assert.equal(f.turn, 0)
})
test('Zerstörbare Kisten und Fehlschuss ins Hafenwasser', () => {
  const g = game(4, 2)
  assert.equal(g.crates.length, 2)
  g.impact({ x: 157, y: 231 })
  assert.equal(g.crates.length, 1)
  settle(g)
  g.impact({ x: 345, y: 305 })
  assert.equal(g.msg, 'Im Hafen gelandet')
})
test('Verdeckte Flotten bleiben bis zum Schuss ohne Einfluss auf Kartendaten', () => {
  const a = game(8),
    b = game(8)
  assert.equal(a.shots[0].size, 0)
  assert.equal(b.shots[0].size, 0)
  tap(a, 44, 204)
  tap(b, 44, 204)
  assert.equal(a.pick, b.pick)
  assert.deepEqual(a.shots, b.shots)
  assert.equal(a.count, 0)
})
test('Pong · Schlägerschnitt, Tempolimit und keine horizontale Flugbahn', () => {
  const g = game(1)
  g.go = 0
  g.bats[0].target = 250
  Object.assign(g.b, { x: 236, y: 537, vx: 0, vy: 745 })
  advance(g, 0.009)
  assert.ok(g.b.vy < 0 && g.b.vx > 0)
  assert.ok(Math.hypot(g.b.vx, g.b.vy) <= 755.001)
  assert.ok(Math.abs(g.b.vy) > 300)
})

test('Echte Anstösse und Schlägerbewegungen bis zum Sieg auf allen drei Tischen', () => {
  for (const g of [game(0), game(0, 1), game(1)]) {
    for (let i = 0; !g.done && i < 120 * 100; i++) {
      if (!g.after && i % 3 === 0) {
        const b = g.puck || g.b
        g.input('move', 0, b.x + 6, 500 + Math.sin(i / 20) * 55)
        g.input('move', 1, 65, 169)
      }
      g.update(1 / 120)
    }
    assert.equal(g.outcome?.winner, 0)
  }
})
test('Beide Fussballpartien ab Grundaufstellung durch Ziehen und Loslassen', () => {
  for (let level = 0; level < 2; level++) {
    const g = game(3, level)
    for (let j = 0; !g.done && j < 60; j++) {
      const p = g.turn,
        s = p ? -1 : 1
      const distance = (a) => Math.hypot(a.x - g.b.x, a.y - g.b.y)
      const list = g.items.filter((a) => a.p === p).sort((a, b) => distance(a) - distance(b))
      const b = list.find((a) => s * (a.y - g.b.y) > 0) ?? list[0]
      const dx = b.x - g.b.x + ((j % 5) - 2) * 5,
        dy = b.y - g.b.y
      const k = Math.min(
        120 / Math.hypot(dx, dy),
        Math.abs((dx < 0 ? b.x : 400 - b.x) / dx),
        Math.abs((dy < 0 ? b.y : 720 - b.y) / dy),
      )
      g.input('down', p, b.x, b.y)
      g.input('up', p, b.x + dx * k, b.y + dy * k)
      settle(g)
    }
    assert.ok(g.done)
    assert.equal(Math.max(...g.score), 3)
  }
})
test('Billard vom Anstoss bis Schwarz inklusive freier Platzierung über die Bedienflächen', () => {
  const g = game(10)
  const hit = (x, y) => tap(g, g.turn ? 400 - x : x, g.turn ? 720 - y : y)
  for (let i = 0; i < 80 && !g.done; i++) {
    if (g.free) {
      for (let y = 450; y > 160; y -= 40)
        if (g.valid(180, y)) {
          hit(180, y)
          hit(200, 630)
          break
        }
    }
    const b = g.items.find((a) => a.type === 2)
    hit(b.x, b.y)
    hit(158, 630)
    hit(330, 630)
    settle(g)
  }
  assert.ok(g.done && g.fouls > 0)
  assert.equal(g.items.find((a) => a.type === 2).out, true)
})

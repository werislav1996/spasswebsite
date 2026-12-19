import { test } from 'node:test'
import assert from 'node:assert/strict'
import { games } from '../games/catalog.js'
import { advance, settle, tap } from './play.js'
import { drawPose } from '../characters/actors.js'
import { motion } from '../characters/motion.js'
import { AudioBus } from '../core/audio.js'
import { Duel } from '../core/duel.js'
import Tic from '../games/tictactoe/game.js'
import Four from '../games/connectfour/game.js'
import Toy from '../games/bomb/game.js'
import Ships from '../games/battleships/game.js'

function game(i, first, replayData) {
  const events = [],
    results = []
  const Game = { 2: Tic, 8: Ships, 9: Four, 12: Toy }[i] ?? Duel
  const g = new Game({
    first,
    ids: [0, 3],
    meta: games[i],
    level: 0,
    replayData,
    events,
    results,
    audio: {
      voice() {},
      fx(k, a, p) {
        events.push([k, a, p, g.t])
      },
    },
    complete(r) {
      results.push(r)
    },
  })
  g.init()
  return g
}
function press(g, x, y) {
  tap(g, g.turn ? 400 - x : x, g.turn ? 720 - y : y)
}
for (const p of [0, 1]) {
  test('Seefunk · erst Funk, dann genau eine Karte und Reaktion · Platz ' + (p + 1), () => {
    for (const result of ['hit', 'miss', 'sunk']) {
      const g = game(8, p)
      g.fleets[1 - p] = [
        [0, 1],
        [21, 22, 23],
        [32, 33, 34],
        [42, 43, 44, 45],
      ]
      if (result === 'sunk') g.shots[p].set(1, 'hit')
      const x = result === 'miss' ? 356 : 44
      press(g, x, 204)
      press(g, 200, 597)
      const before = g.shots[p].size
      assert.equal(before, result === 'sunk' ? 1 : 0)
      advance(g, 0.19)
      assert.deepEqual(
        g.events.map((e) => e[0]),
        ['radio'],
      )
      assert.equal(g.event, '')
      assert.equal(g.pose(1 - p), 'idle')
      assert.deepEqual(g.score, [0, 0])
      assert.equal(g.particles.length, 0)
      press(g, 200, 597)
      advance(g, 0.12)
      assert.equal(g.shots[p].get(x === 44 ? 0 : 6), result)
      assert.equal(g.score[p], Number(result === 'sunk'))
      assert.equal(g.events.length, 2)
      assert.equal(g.contacts[p].x, p ? 400 - x : x)
      assert.equal(g.contacts[p].y, p ? 516 : 204)
      assert.equal(g.shots[1 - p].size, 0)
      advance(g, 0.58)
      assert.equal(g.turn, 1 - p)
      assert.equal(g.count, 1)
      assert.equal(g.shots[p].size, before + 1)
      assert.equal(g.particles.length, 0)
    }
  })
  test('Schere · Auswahl, Schliessen bei 0,26 s, Auslösung und Abbau · Platz ' + (p + 1), () => {
    const traces = []
    for (const secret of [1, 5]) {
      const g = game(12, p)
      g.secret = secret
      press(g, 46, 355)
      press(g, 90, 355)
      press(g, 200, 577)
      advance(g, 0.125)
      const aperture = g.aperture()
      assert.ok(aperture > 0 && aperture < 1)
      advance(g, 0.125)
      assert.ok(g.aperture() < aperture)
      assert.equal(g.cut.size, 0)
      assert.ok(!g.events.some((e) => e[0] === 'snip'))
      traces.push([g.sel, g.snip, g.events.slice(), g.moods.slice(), g.score.slice(), g.aperture()])
      advance(g, 0.018)
      assert.equal(g.events.filter((e) => e[0] === 'snip').length, 1)
      assert.equal(g.pop, secret === 1)
      assert.equal(g.score[1 - p], Number(secret === 1))
      assert.equal(g.contacts[p].kind, 'snip')
      const callback = g.after
      g.destroy()
      callback()
      advance(g, 3)
      assert.equal(g.results.length, 0)
      assert.equal(g.turn, p)
    }
    assert.deepEqual(traces[0], traces[1])
  })
  test('Brett · Handbogen, Fallrichtung, Aufsetzen und ungültiger Zug · Platz ' + (p + 1), () => {
    for (const i of [2, 9]) {
      const g = game(i, p)
      tap(g, 54, 244)
      const a = g.anim
      const start = g.placement(a, 0),
        mid = g.placement(a, 0.56),
        end = g.placement(a, 1)
      assert.equal(g.moves, 0)
      assert.deepEqual([end.x, end.y], g.pos(a.i))
      if (g.four) {
        assert.ok(start.y < mid.y && mid.y < end.y)
        assert.ok(mid.y < (start.y + end.y) / 2)
      } else {
        assert.ok(mid.lift > 0 && end.lift === 0)
        assert.ok(p ? start.y < mid.y : start.y > mid.y)
      }
      advance(g, a.duration)
      assert.equal(g.board[a.i], p)
      assert.equal(g.contacts[p].kind, 'place')
      assert.ok(g.landing && g.after)
      settle(g)
      assert.equal(g.turn, 1 - p)
      if (g.four)
        for (let j = 0; j < 5; j++) {
          tap(g, 54, 244)
          settle(g)
        }
      const moves = g.moves,
        turn = g.turn
      tap(g, 54, 244)
      assert.equal(g.moves, moves)
      assert.equal(g.turn, turn)
      assert.equal(g.reactions[turn].kind, 'reject')
      assert.ok(!g.after)
    }
  })
}
test('Werkbank · Revanche sperrt die Eingabe bis zum gestaffelten Auswurf', () => {
  const old = Array(42).fill(1),
    g = game(9, 1, old)
  tap(g, 50, 245)
  assert.equal(g.moves, 0)
  advance(g, 0.31)
  assert.ok(g.ejection(35) > g.ejection(6))
  settle(g)
  assert.equal(g.replayData, null)
  assert.ok(g.board.every((v) => v === -1))
  tap(g, 200, 320)
  settle(g)
  assert.equal(g.board[38], 1)
})
test('Kontakt, Reaktion und Jubel laufen während der Auflösung genau einmal', () => {
  const g = game(7, 0)
  g.mood(0, 'action', 0.4)
  g.contactFX(0, 'draw', 20, 30, 2, 'fire')
  assert.equal(g.contacts[0].intensity, 1)
  g.point(0, 1, () => assert.fail(), 'Probe')
  const cb = g.after
  advance(g, 0.2)
  assert.equal(g.pose(0), 'action')
  assert.equal(g.score[0], 1)
  g.pause()
  advance(g, 1)
  assert.equal(g.pose(0), 'action')
  g.resume()
  advance(g, 0.25)
  assert.equal(g.pose(0), 'roundWin')
  settle(g)
  cb()
  assert.equal(g.results.length, 1)
  assert.deepEqual(
    g.events.map((e) => e[0]),
    ['fire', 'goal'],
  )
})
test('Vier verschiedene Nachbewegungen, fünf Reaktionen und ruhige reduzierte Pose', () => {
  for (const role of ['billiards', 'archery', 'coins', 'tugofwar', 'pong']) {
    const frames = new Set()
    for (let id = 0; id < 4; id++) {
      const o = { role, contact: { t: 0, intensity: 1 }, look: 0.7 }
      const f = motion(id, 'action', 0.12, o)
      const neutral = motion(id, 'action', 0.12, { role, look: 0.7 })
      assert.notDeepEqual(f, neutral)
      frames.add(JSON.stringify([f.x - neutral.x, f.wrist, f.y - neutral.y, f.tail]))
      const reactions = new Set()
      for (const kind of ['near', 'save', 'fumble', 'rebound', 'close']) {
        const r = motion(id, 'idle', 0.12, { reaction: { kind, t: 0, duration: 0.38 } })
        reactions.add(JSON.stringify([r.tilt, r.x, r.y, r.hop]))
      }
      assert.equal(reactions.size, 5)
      const reduced = motion(id, 'action', 0.12, { ...o, reduced: true })
      assert.equal(reduced.hop, 0)
      assert.equal(reduced.wrist, 0)
    }
    assert.equal(frames.size, 4)
  }
})
test('Glocke klingt mittig und gleich, gleichzeitige Zuggeräusche bleiben getrennt', () => {
  const mix = new AudioBus({ mute: false })
  mix.ctx = { currentTime: 1 }
  mix.foley.strike = () => false
  const calls = []
  mix.play = (...args) => calls.push(args)
  mix.scene = 7
  mix.fx('go', 1, 0)
  const a = calls.splice(0)
  mix.fx('go', 1, 1)
  assert.deepEqual(a, calls)
  assert.ok(a.every((e) => e[6] === 0))
  calls.length = 0
  mix.scene = 6
  mix.fx('hit', 0.7, 0)
  mix.fx('hit', 0.7, 1)
  assert.ok(calls.some((e) => e[6] < 0) && calls.some((e) => e[6] > 0))
})

test('Abgebrochene Bestätigung setzt keine Marke, sendet keinen Schuss und schneidet kein Kabel', () => {
  for (const [i, x, y] of [
    [2, 150, 260],
    [9, 200, 360],
    [8, 200, 597],
    [12, 200, 577],
  ]) {
    for (const p of [0, 1]) {
      const g = game(i, p)
      if (i === 12) press(g, 46, 355)
      if (i === 8) press(g, 44, 204)
      const before = g.events.length
      for (const op of ['down', 'cancel', 'up']) g.input(op, p, p ? 400 - x : x, p ? 720 - y : y)
      advance(g, 2)
      assert.equal(g.events.length, before)
      assert.ok(!g.after && !g.moves && !g.n && !g.count && !g.pop)
      assert.equal(g.turn, p)
    }
  }
})
test('Quickdraw · Griff, Mündung und Fahne bleiben auch bei sofortiger Wertung lesbar', () => {
  assert.equal(drawPose(-1, false, false).raise, 0)
  assert.equal(drawPose(0.04, false, false).flag, 0)
  assert.equal(drawPose(0.1, false, false).x + 22, 66)
  for (const reduced of [false, true]) {
    assert.equal(drawPose(0.17, false, reduced).flag, 1)
    assert.equal(drawPose(0.4, false, reduced).flag, 1)
    assert.equal(drawPose(0.64, false, reduced).raise, 0)
    assert.equal(drawPose(0.12, true, reduced).flag, 0)
  }
})

test('Alle Gewinnrichtungen über die Eingabefläche, Linie und Ergebnis auf beiden Plätzen', () => {
  for (const p of [0, 1]) {
    for (const line of [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ]) {
      const g = game(2, p)
      const spare = g.board.map((_, i) => i).filter((i) => !line.includes(i))
      for (const i of [line[0], spare[0], line[1], spare[1], line[2]]) {
        tap(g, ...g.pos(i))
        if (i !== line[2]) settle(g)
      }
      advance(g, 0.32)
      assert.deepEqual(g.winning, line)
      assert.equal(g.score[p], 1)
      assert.equal(g.highlight, undefined)
      advance(g, 0.2)
      assert.ok(g.highlight > 0 && !g.done)
      settle(g)
      assert.equal(g.results[0].winner, p)
      assert.equal(g.results.length, 1)
    }
    const diagonal = [0, 1, 1, 2, 3, 2, 2, 3, 4, 3, 3]
    for (const columns of [
      [0, 6, 1, 6, 2, 6, 3],
      [1, 2, 1, 2, 1, 2, 1],
      diagonal,
      diagonal.map((x) => 6 - x),
    ]) {
      const g = game(9, p)
      for (const col of columns) {
        tap(g, 50 + 50 * col, 360)
        settle(g)
      }
      assert.equal(g.moves, columns.length)
      assert.equal(g.results[0].winner, p)
      assert.ok(g.winning.every((i) => g.board[i] === p))
    }
  }
})
test('Nach dem Kontakt sinkt die Federamplitude. Reduzierte Bewegung hält die Endpose', () => {
  const g = game(12, 1)
  g.secret = 0
  press(g, 46, 360)
  press(g, 200, 577)
  advance(g, 0.27)
  const first = g.springHeight()
  assert.ok(first >= 0 && first < 0.02)
  advance(g, 0.17)
  assert.ok(g.springHeight() > 1.2)
  advance(g, 0.6)
  assert.ok(Math.abs(g.springHeight() - 1) < 0.005)
  g.reduced = true
  assert.equal(g.springHeight(), 1)
})

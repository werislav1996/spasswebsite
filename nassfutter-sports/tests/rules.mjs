import test from 'node:test'
import assert from 'node:assert/strict'
import { record, scorecard, rack, simulate } from '../sports/bowling-rules.js'
function bowl(rolls) {
  const f = [[]]
  let r
  for (const n of rolls) {
    assert.ok(!r?.done)
    r = record(f, n)
  }
  assert.ok(r.done)
  return scorecard(f).sum
}
test('Bowling · perfekte Serie, offene Frames, Spares und Rinnen', () => {
  assert.equal(bowl(Array(12).fill(10)), 300)
  assert.equal(bowl(Array(10).fill([9, 0]).flat()), 90)
  assert.equal(bowl(Array(21).fill(5)), 150)
  assert.equal(bowl(Array(20).fill(0)), 0)
})
test('Bowling · erst nach dem Bonus zählen, zehnter Frame', () => {
  assert.deepEqual(scorecard([[10], [8]]).totals, [])
  assert.equal(bowl([...Array(18).fill(0), 10, 4, 6]), 20)
  assert.equal(bowl([...Array(18).fill(0), 6, 4, 10]), 20)
  assert.equal(bowl([...Array(18).fill(0), 10, 10, 8]), 28)
})
function roll(x) {
  const b = { x, z: 0, vx: 0, vz: -10, dir: 0, m: 6.5, r: 0.108, hook: 0 },
    pins = rack()
  for (let i = 0; i < 360; i++) simulate(b, pins, 1 / 120)
  return pins.filter((p) => p.angle > 0.26).length
}
test('Bowling · physische Kontakte und Rinne', () => {
  assert.equal(roll(0.65), 0)
  assert.ok(roll(0) > 3)
  assert.equal(roll(0.085), roll(0.085))
  assert.ok(roll(0.49) < roll(0))
})

import { match, point, count, fault } from '../sports/tennis-rules.js'
test('Tennis · Einstand, Vorteil, Spiel, Aufschlag und Doppelfehler', () => {
  const s = match(2)
  for (let j = 0; j < 3; j++) {
    point(s, 0)
    point(s, 1)
  }
  assert.equal(count(s), 'Einstand')
  point(s, 1)
  assert.equal(count(s), 'Vorteil rechts')
  point(s, 0)
  point(s, 0)
  assert.equal(point(s, 0), 'Spiel')
  assert.equal(s.server, 1)
  fault(s)
  assert.equal(fault(s), 'Doppelfehler')
  assert.equal(count(s), '15 : 0')
})

import { courses, lie, next, finishStroke, label, inCup } from '../sports/golf-rules.js'
test('Golf · neun Grüns, Strafe, Putt und Wechsel', () => {
  for (const h of courses) assert.equal(lie(h, h.x, h.z), 'Grün')
  const a = { x: 0, z: 45, shots: 0 },
    b = { x: 0, z: 0, shots: 0 }
  finishStroke(a, true, false)
  assert.equal(a.shots, 2)
  assert.equal(next(courses[0], [a, b]), 1)
  assert.ok(inCup(0.1, 2))
  assert.ok(!inCup(0.09, 10))
  finishStroke(b, false, true)
  assert.equal(label(b.shots, 3), 'Hole-in-One')
  assert.equal(next(courses[0], [a, b]), 0)
  assert.equal(label(2, 5), 'Albatross')
})

import {
  inning,
  play,
  positions,
  coverage,
  throwTo,
  reception,
  runTime,
  approach,
} from '../sports/baseball-rules.js'
test('Baseball · Walk, Grand Slam, Foul, Strikeout und Inning', () => {
  const s = inning(1)
  for (let j = 0; j < 12; j++) play(s, 'Ball')
  assert.deepEqual(s.bases, [true, true, true])
  play(s, 'Home Run')
  assert.equal(s.score[0], 4)
  play(s, 'Strike')
  play(s, 'Strike')
  play(s, 'Foul')
  assert.equal(s.strikes, 2)
  assert.equal(play(s, 'Strike'), 'Strikeout')
  play(s, 'Ground Out')
  play(s, 'Fly Out')
  assert.equal(s.half, 1)
  assert.equal(s.outs, 0)
  for (let j = 0; j < 9; j++) play(s, 'Strike')
  assert.ok(s.over)
})

import { fighter, bell, contact, countOut } from '../sports/boxing-rules.js'
test('Boxen · Deckung, Ausweichen, Kontakt, Anzählen und Punkte', () => {
  const a = fighter(),
    b = fighter()
  b.guard = true
  assert.equal(contact(a, b, 'head', 'jab'), 'Block')
  b.dodge = 0.3
  assert.equal(contact(a, b, 'head', 'jab'), 'Daneben')
  assert.equal(b.health, 100)
  b.guard = false
  b.dodge = 0
  b.health = 5
  assert.equal(contact(a, b, 'head', 'hook'), 'Niederschlag')
  assert.equal(countOut(b, 1), 'Zählen')
  assert.equal(countOut(b, 10), 'K. o.')
  b.taps = 8
  assert.equal(countOut(b, 3), 'Weiter')
  assert.equal(bell(1, 3, [a, b]), 'Pause')
  assert.equal(bell(3, 3, [a, b]), 'Punktsieg')
  assert.ok(a.points > b.points)
})

import { award, places, bracket, totals } from '../core/competition.js'
test('Wertungen · geteilte Punkte und Vorrang der Disziplinsiege', () => {
  assert.deepEqual(award([9, 9, 5, 4]), [4, 4, 2, 1])
  assert.deepEqual(award([17, 13, 13]), [5, 2.5, 2.5])
  assert.deepEqual(award([3, 2]), [5, 3])
  assert.deepEqual(places(totals([8, 8, 8], [0, 1, 1])), [2, 0, 0])
  assert.deepEqual(places([-11, -7, -8]), [2, 0, 1])
  assert.equal(bracket(3, 'tennis', false).length, 3)
  assert.equal(bracket(4, 'baseball', false).length, 6)
  assert.deepEqual(bracket(4, 'boxing', false), [
    [0, 1],
    [2, 3],
  ])
  assert.deepEqual(bracket(4, 'tennis', true), [[0, 1, 2, 3]])
})
test('Bowling · Strike ergibt sich aus einer konkreten Linie', () => {
  assert.equal(roll(0.04), 10)
  const f = [[]]
  for (let i = 0; i < 3; i++) record(f, 10, 1)
  assert.equal(scorecard(f, 1).sum, 30)
})

test('Bowling · spätes Greifen, spiegelbildliche Würfe und Rinnenführung', () => {
  function travel(hook) {
    const ball = { x: 0, z: 0, vx: 0, vz: -10, m: 6.5, r: 0.108, hook, dir: 0 }
    const pins = rack()
    for (let i = 0; i < 108; i++) simulate(ball, pins, 1 / 120)
    const early = ball.vx
    for (let i = 0; i < 96; i++) simulate(ball, pins, 1 / 120)
    return { early, ...ball }
  }
  const left = travel(-0.16),
    right = travel(0.16)
  assert.ok(right.vx > 3 * right.early && right.x < 0.548)
  assert.ok(Math.abs(right.x + left.x) < 1e-8)
  assert.equal(roll(-0.04), 10)
  const b = { x: -0.57, z: 0, vx: -0.71, vz: -12, r: 0.108, m: 6.5, hook: 0.6, dir: 0 },
    pins = rack()
  for (let i = 0; i < 300; i++) simulate(b, pins, 1 / 120)
  assert.ok(b.gutter && Math.abs(b.x + 0.663) < 0.001 && pins.every((p) => p.angle === 0))
})
test('Baseball · Feldspieler decken getrennte Bases und können den Ball weiterwerfen', () => {
  const field = positions.map(([x, z]) => ({ x, z }))
  const { chase, receivers, backup } = coverage(field, [6, 23])
  assert.equal(new Set([chase, backup, ...receivers.slice(1)]).size, 5)
  const s = inning()
  play(s, 'Single')
  assert.equal(throwTo(s, chase, 1), 2)
  assert.equal(reception(2, 2, true, false), 'Relay')
  assert.equal(throwTo(s, receivers[2], 2, true), 1)
  assert.equal(reception(1, runTime - 0.001, false, true), 'Double Play')
  assert.equal(reception(1, runTime, false, true), 'Force Out')
  assert.equal(reception(1, runTime, false, false), 'Single')
  const f = { x: 0, z: 0 }
  assert.ok(approach(f, [3, 4], 2.5))
  assert.deepEqual(f, { x: 1.5, z: 2 })
  approach(f, [3, 4], 5)
  assert.deepEqual(f, { x: 3, z: 4 })
})
test('Baseball · zwei Aus, drittes Aus ohne Run und verspäteter Rückwurf', () => {
  const s = inning()
  for (let i = 0; i < 3; i++) play(s, 'Single')
  play(s, 'Force Out')
  assert.equal(s.outs, 1)
  assert.deepEqual(s.bases, [true, false, true])
  assert.deepEqual(s.score, [1, 0])
  play(s, 'Double Play')
  assert.deepEqual(s.score, [1, 0])
  assert.equal(s.half, 1)
  assert.equal(s.outs, 0)
  assert.deepEqual(s.bases, [false, false, false])
  play(s, 'Single')
  play(s, 'Double Play')
  assert.equal(s.outs, 2)
  assert.deepEqual(s.bases, [false, false, false])
  assert.equal(throwTo(s, { x: 12, z: 14 }, 1), 1)
})

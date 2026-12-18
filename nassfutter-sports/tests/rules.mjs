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

import { inning, play } from '../sports/baseball-rules.js'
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

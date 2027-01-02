import test from 'node:test'
import assert from 'node:assert/strict'
import { record, scorecard, rack, simulate, release } from '../sports/bowling-rules.js'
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

import { match, point, count, fault, placement } from '../sports/tennis-rules.js'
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

import {
  courses,
  roundCourses,
  lie,
  next,
  finishStroke,
  label,
  inCup,
  advanceBall,
  height,
} from '../sports/golf-rules.js'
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
  battingAngle,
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

import { award, places, bracket, totals, cupGolfRotation } from '../core/competition.js'
test('Golf · neun Cups, eine gemeinsame Bahn je Cup, danach wieder Seeblick', (t) => {
  const storage = new Map()
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete globalThis.localStorage
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
  })
  for (const n of [2, 3, 4])
    assert.deepEqual(bracket(n, 'golf', false), [Array.from({ length: n }, (_, i) => i)])
  for (let i = 0; i < 9; i++) {
    const rotation = cupGolfRotation(courses.length)
    const cup = { cup: true, cupCourse: rotation.next }
    assert.equal(cup.cupCourse, i)
    assert.deepEqual(roundCourses(cup), [courses[i]])
    assert.equal(cupGolfRotation(courses.length).next, i) // Noch kein Ergebnis
    rotation.complete(i)
    rotation.complete(i)
    assert.deepEqual(roundCourses(cup), [courses[i]])
    assert.equal(rotation.next, (i + 1) % 9)
  }
  assert.equal(cupGolfRotation(courses.length).next, 0)
  for (const value of ['{', 'null', '{"nextGolf":-1}', '{"nextGolf":9}', '{"nextGolf":"3"}']) {
    storage.set('nfs.1.cup', value)
    assert.equal(cupGolfRotation(courses.length).next, 0)
  }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() { throw new Error('Gesperrt') },
  })
  const session = cupGolfRotation(courses.length)
  session.complete(0)
  assert.equal(session.next, 1)
})
test('Golf · Training und Einzelspiele behalten ihre Bahnen', () => {
  assert.deepEqual(roundCourses({ training: true, option: 0 }), [courses[2]])
  assert.deepEqual(roundCourses({ training: true, option: 1 }), [courses[0]])
  assert.deepEqual(roundCourses({ option: 0 }), courses.slice(0, 3))
  assert.deepEqual(roundCourses({ option: 1 }), courses)
})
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

test('Tennis · beide Wischrichtungen, Platzierung, Lob und Slice', () => {
  for (const side of [-1, 1]) {
    for (const size of [0.12, 0.3, 0.52]) {
      for (const [dx, dy] of [
        [size, 0],
        [-size, 0],
        [0, size],
      ]) {
        const ball = placement({ dx, dy, age: 0.2 }, true, side, 0, 4.115)
        assert.equal(ball.goalZ, -side * 2.02)
        assert.ok(ball.depth < 6.4)
      }
    }
    const aim = (dy) => placement({ dx: 0.39, dy, age: 0.2 }, true, side, 0, 4.115).goalZ
    assert.ok(aim(0.12) < aim(0) && aim(0) < aim(-0.12))
    assert.ok(aim(-0.32 * side) * side > 0)
  }
  const stroke = (dy) => placement({ dx: 0, dy, age: 0.2 }, false, 1, 0.7, 4.115)
  assert.equal(stroke(0.52).name, 'Lob')
  assert.equal(stroke(-0.21).spin, -1)
  assert.equal(stroke(0.32).spin, 1)
})

function laneTest(start, aim, bend, duration, rate) {
  const path = [
    [0, 0, 0],
    [0, -0.1, 0.1],
  ]
  const count = Math.ceil(duration * rate)
  for (let i = 1; i <= count; i++) {
    const u = i / count
    path.push([-bend * Math.sin(Math.PI * u), 0.41 * u - 0.1, 0.1 + duration * u])
  }
  const b = release({ path, age: 0.1 + duration, dx: 0, dy: 0.31, back: 0.1 }, start, aim)
  assert.equal(b.x, start)
  const pins = rack()
  for (let i = 0; i < 720 && b.z > -17.9; i++) simulate(b, pins, 1 / 120)
  assert.ok(b.z <= -17.9)
  return b.x
}

test('Bowling · Standort, Zielen, Abtastrate, Spiegelung und Wurftempo', () => {
  for (const start of [-0.27, 0, 0.27]) {
    for (const goal of [-0.32, 0, 0.32])
      assert.ok(Math.abs(laneTest(start, goal, 0, 0.22, 60) - goal) < 0.03)
  }
  const offsets = [30, 60, 120].map((hz) => laneTest(0, 0, 0.052, 0.22, hz))
  assert.ok(Math.max(...offsets) - Math.min(...offsets) < 0.03)
  assert.ok(offsets[1] > 0.1)
  assert.ok(Math.abs(laneTest(0, 0, -0.052, 0.22, 60) + offsets[1]) < 0.001)
  assert.ok(laneTest(0, 0, 0.052, 0.37, 60) > offsets[1])
  assert.ok(laneTest(0, 0, 0.052, 0.13, 60) < offsets[1])
})

test('Baseball · 50 ms vor und nach der Mitte bleibt die gewählte Richtung erhalten', () => {
  for (const pitch of [0.78, 1.03, 0.89, 1.18])
    for (const direction of [-1, 1]) {
      for (const timing of [-0.05, 0, 0.05]) {
        assert.equal(Math.sign(battingAngle(direction * 0.21, timing / pitch)), direction)
      }
      assert.ok(Math.abs(battingAngle(0, direction * 0.205)) > Math.PI / 4)
    }
})

test('Golf · Spielfeld und Vorschau verwenden den gleichen Balllauf', () => {
  const h = courses[0]
  function distanceFor(speed) {
    const b = { x: -3, z: h.z - 8, y: height(h, -3, h.z - 8) + 0.083, vx: 0, vy: 0, vz: speed }
    for (let i = 0; i < 1680; i++) {
      const result = advanceBall(h, b, 1 / 120)
      if (result) {
        assert.equal(result, 'rest')
        return b.z - h.z + 8
      }
    }
    assert.fail('Ball kommt nicht zur Ruhe')
  }
  assert.ok(distanceFor(2) < distanceFor(3) && distanceFor(3) < distanceFor(4))
  const b = { x: 19, z: 51, y: height(h, 19, 51) + 0.083, vx: 0, vy: 0, vz: 1 }
  assert.equal(advanceBall(h, b, 1 / 120), 'penalty')
  assert.equal(advanceBall(h, { ...b, x: 90 }, 1 / 120), 'penalty')
})

import { selectLine, speechWindow } from '../core/commentary.js'
import { clips } from '../core/stimmen.js'

test('Tennis · diagonale Wischer springen nicht über den Platz', () => {
  for (const side of [-1, 1])
    for (const serve of [false, true]) {
      for (const x of [-0.2, 0.2])
        for (const y of [-0.2, 0.2]) {
          const target = (dy) => placement({ dx: x, dy, age: 0.2 }, serve, side, 0.65, 4.115).goalZ
          for (const delta of [-0.001, 0.001])
            assert.ok(Math.abs(target(y) - target(y + delta)) < 0.1)
        }
    }
})
test('Ansage · freie Zeit, Sicherheitsabstand, Ersatz und verspäteter Start', () => {
  for (const [bank, id, expected, budget] of [
    ['bowling', 'strike', 1],
    ['bowling', 'lastStrike', 2, 2.85],
    ['tennis', 'net', 1],
    ['golf', 'putt', 1],
    ['boxing', 'rest', 2],
    ['baseball', 'home', 2, 3.6],
  ]) {
    const [call, ...lines] = clips[bank][id]
    const room = (budget ?? speechWindow(bank, id, 2)) - (bank === 'bowling' ? 0.18 : 0.1)
    const gap = bank === 'boxing' ? 0.22 : 0.26
    const chosen = selectLine(call, lines, room, gap)
    assert.equal(chosen.length, expected, bank + '/' + id)
    assert.ok(chosen.reduce((n, c) => n + c[2], 0.15 + (chosen.length - 1) * gap) <= room)
    assert.deepEqual(selectLine(call, lines, call[2] + 0.14, gap), [])
  }
  assert.deepEqual(
    selectLine(
      ['A', 0, 0.5],
      [
        ['B', 0, 2],
        ['C', 0, 0.25],
      ],
      1.2,
      0.23,
    ).map((c) => c[0]),
    ['A', 'C'],
  )
})
test('Boxen · nach einem Block bleibt ein kurzes Zeitfenster für den Konter', () => {
  for (const delay of [0.25, 0.55]) {
    const attacker = fighter(),
      defender = fighter()
    defender.guard = true
    assert.equal(contact(attacker, defender, 'head', 'jab', 3), 'Block')
    defender.guard = false
    assert.equal(
      contact(defender, attacker, 'head', 'jab', 3 + delay),
      delay < 0.45 ? 'Konter' : 'Kopftreffer',
    )
    assert.equal(contact(defender, attacker, 'head', 'jab', 3 + delay + 0.02), 'Kopftreffer')
  }
})
test('Bowling · erster Pin meldet Ort und Impuls bei Kugelkontakt', () => {
  const hit = (speed) => {
    const pins = rack()
    const ball = { x: 0, z: -18, vx: 0, vz: -speed, dir: 0, m: 6.5, r: 0.108, hook: 0 }
    for (let i = 0; i < 15; i++)
      if (simulate(ball, pins, 1 / 120)) {
        assert.equal(ball.impactX, 0)
        return ball.impact
      }
    assert.fail('kein Kontakt')
  }
  assert.ok(hit(11) > hit(7))
})

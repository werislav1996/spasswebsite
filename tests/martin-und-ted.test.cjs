const assert = require('node:assert/strict')
global.window = global
require('../last-boarding/mobility.js')
for (const file of ['atlas', 'course', 'adventure', 'scenery', 'arcade', 'rooms'])
  require('../martin-und-ted/' + file + '.js')
const { Mini, Adventure, fresh, worlds, games, point, distance: D, total, percent, count } = MT
const dt = 1 / 100
function win(id) {
  const game = new Mini(id)
  const { targets, p } = game
  let n = 0
  function select(j) {
    if (game.cursor !== j) game.press('right')
    else game.press('ok')
  }
  while (!game.done && n++ < 7000) {
    let x = 0,
      z = 0
    const q = targets[0]
    switch (id) {
      case 0:
        x = Math.sign(q.x - p.x)
        break
      case 1:
        if (game.bite) game.press('ok')
        break
      case 2:
        if (Math.abs(game.sweep - 300) < 20) game.press('ok')
        break
      case 3:
        if (game.bias > 343 && game.bias < 377) game.press('ok')
        break
      case 4:
      case 9:
      case 10:
        x = Math.sign(q.x - p.x)
        z = Math.sign(q.z - p.z)
        break
      case 5:
        if (Math.abs(Math.sin((game.time + 0.39) * 2.52)) < 0.091) game.press('ok')
        break
      case 6:
        if (Math.abs(game.sweep - 300) < 20) game.press('ok')
        break
      case 7:
        select(
          game.deck.findIndex(
            (v, i) =>
              !game.pairs.includes(i) &&
              i !== game.first &&
              (game.first == null || game.deck[game.first] === v),
          ),
        )
        break
      case 8:
        select(game.secret)
        break
      case 11:
        select([1, 0, 2][game.score])
    }
    game.tick(dt, x, z)
  }
  assert.ok(game.won, games[id] + ' ' + game.score)
  return game
}
for (let i = 0; i < games.length; i++) {
  win(i)
  const fail = new Mini(i)
  fail.tick(70)
  assert.ok(fail.done && !fail.won)
}
console.log('12 minigames, victory and timeout')
const dialogs = new Set([
  ...MT.lines.flat(),
  ...MT.jokes.flat().map((q) => q[1]),
  ...MT.intro.map((q) => q[1]),
  ...MT.finale.map((q) => q[1]),
])
assert.ok(dialogs.size >= 120)
const save = fresh(),
  events = []
const training = new Adventure(fresh())
training.act('jump')
for (let i = 0; i < 35; i++) training.tick(dt, { z: -1 })
assert.ok(training.p.y > 1.9 && training.p.z < 14)
for (let i = 0; i < 90; i++) training.tick(dt)
assert.ok(training.p.ground && training.p.y === 0)
assert.equal(training.use(10), false)
const a = new Adventure(save, (...args) => events.push(args))
assert.equal(a.enter(8), false)
const run = (seconds, u = {}) => {
  for (let j = 0; j < Math.round(seconds / dt); j++) a.tick(dt, u)
}
function go(target, limit = 8, radius = 0.27) {
  for (let i = 0; i < limit / dt; i++) {
    const p = a.p,
      d = D(p, target)
    if (d < radius) {
      run(0.16)
      return
    }
    if (!p.spin && a.map.foes.some((f) => !f.stun && D(p, f) < 2.54)) a.act('attack')
    const scale = Math.min(1 / d, 1)
    a.tick(dt, { x: (target.x - p.x) * scale, z: (target.z - p.z) * scale, run: true })
  }
  assert.fail('walk to ' + JSON.stringify(target) + ' from ' + JSON.stringify(a.p))
}
const jumpTo = (q, hold = false) => {
  a.act('jump')
  for (let j = 0; j < 185; j++) {
    const p = a.p,
      d = Math.max(1, D(p, q))
    a.tick(dt, { x: (q.x - p.x) / d, z: (q.z - p.z) / d, jump: hold })
    if (p.ground && j > 4) break
  }
}
function interact(q) {
  go(q)
  a.act('use')
}
function field(id) {
  const m = a.map,
    r = a.record
  assert.equal(m.items.length, 109)
  assert.equal(new Set(m.items.map((q) => q.key)).size, 109)
  for (const q of m.items) assert.ok(Math.abs(q.x) < 39 && Math.abs(q.z) < 39, JSON.stringify(q))
  go(point(-2, 27))
  go(point(-14, 24))
  go(m.stops[0])
  a.act('radar')
  assert.ok(r.can3)
  for (const q of m.items.filter((q) => q.type !== 'summit' && q.y === 0)) {
    if (r[q.key]) continue
    if (id === 7) detour(q)
    go(q, 16)
    if (!r[q.key]) {
      run(0.9)
      go(q)
    }
    assert.ok(r[q.key], id + ' ' + JSON.stringify(q))
  }
  go(m.stops[4])
  a.act('radar')
  assert.equal(count(r, 'secret'), 2)
  for (const q of m.spots.filter((q) => q.type === 'switch').sort((a, b) => a.n - b.n)) interact(q)
  interact(m.spots.find((q) => q.type === 'npc'))
  assert.ok(r.can0 && r.can2 && r.can4 && r.can5)
  const steps = m.pads.slice(0, 6)
  go(point(steps[0].x, steps[0].z + 2.7))
  run(0.7)
  for (let i = 0; i < 6; i++) {
    const q = steps[i]
    if (id === 4 && i === 1) continue
    if (id === 4 && i === 2) {
      jumpTo(steps[1])
      if (a.p.ground) jumpTo(q)
      else run(1.65)
    }
    if (id === 4 && i === 2 && !r.fish1) {
      go(steps[1])
      run(1.6)
    }
    jumpTo(q)
    assert.ok(Math.abs(a.p.y - q.y) < 0.12, 'step ' + i + ' world ' + id + ' ' + JSON.stringify(a.p))
  }
  assert.ok(r.can1)
  assert.equal(count(r, 'fish'), 100)
  for (const [j, n] of worlds[id].games.entries()) {
    const trial = win(n)
    assert.ok(trial.won)
    a.winMini(j, n)
    a.winMini(j, n)
  }
  assert.equal(count(r, 'can'), 8)
}
function detour(q) {
  const wall = a.map.door
  if ((q.x - wall.x) * (a.p.x - wall.x) < 0 && Math.min(q.z, a.p.z) < wall.z + 5) {
    const j = Math.sign(a.p.x - wall.x)
    go(point(wall.x + j * 2, wall.z + 6), 15)
    go(point(wall.x - j * 2, wall.z + 6))
  }
}
function trial(id) {
  const d = a.map.stops[3],
    x = d.x,
    z = d.z
  switch (id) {
    case 1:
      go(d)
      a.act('jump')
      run(0.23)
      a.act('jump')
      assert.equal(a.p.jumps, 2)
      run(0.22)
      a.act('stomp')
      run(0.5)
      break
    case 2:
      go(point(x, z + 4))
      a.act('dash')
      run(0.47, { z: -1 })
      break
    case 3:
      go(d)
      run(1.32, { use: true })
      break
    case 4:
      go(point(x - 4, z))
      a.act('rope')
      run(0.76, { rope: true })
      run(0.69)
      break
    case 5:
      go(point(x - 14, z))
      for (const q of a.map.pads.slice(6, 10)) jumpTo(q)
      run(0.2, { x: 1, jump: true })
      run(0.6, { x: 1, jump: true })
      break
    case 6:
      a.act('box')
      go(d, 30)
      a.act('box')
      break
    case 7: {
      go(a.map.plate)
      a.act('split')
      assert.ok(a.p.cat)
      const lever = a.map.spots.find((s) => s.type === 'lever')
      interact(lever)
      assert.ok(a.lever)
      a.act('join')
      run(2)
      assert.ok(!a.ted)
      go(point(x - 3, z - 6))
      a.act('jump')
      run(0.36)
      jumpTo(a.map.pads.find((p) => p.kind === 'lift'))
      break
    }
    case 8:
      go(a.crate)
      a.act('split')
      a.act('split')
      a.act('use')
      assert.ok(a.carry)
      go(d)
      a.act('use')
      run(0.32)
      a.act('join')
      run(2)
      break
  }
  assert.ok(a.record.can8, 'trial ' + id + ' ' + JSON.stringify(a.p))
}
function fight(id) {
  const s = a.map.spots.find((q) => q.type === 'boss')
  interact(s)
  assert.ok(a.boss)
  const b = a.boss
  for (let i = 0; i < 3; i++) {
    if (id === 6) {
      if (!a.p.hidden) a.act('box')
      go(b, 4, 1.1)
      for (let j = 0; j < 400 && b.hp === 3 - i; j++) a.tick(dt)
      assert.equal(b.hp, 2 - i)
      continue
    }
    if (id === 7) {
      if (!a.ted) {
        a.act('split')
        a.act('split')
      }
      go(a.crate)
      a.act('use')
      assert.ok(a.carry)
    }
    for (let j = 0; j < 600 && b.phase !== 'Angreifen!'; j++) a.tick(dt)
    assert.equal(b.phase, 'Angreifen!')
    if (id === 7) {
      go(point(b.x, b.z + 4))
      run(0.146, { z: -1 })
      a.act('attack')
      run(0.5)
    } else {
      go(b, 3, 1.1)
      if (id === 1) a.act('attack')
      if (id === 2 || id === 8) {
        a.act('jump')
        run(0.27)
        a.act('stomp')
      }
      if (id === 3) a.act('dash')
      if (id === 4) {
        a.act('jump')
        run(0.21)
        a.act('jump')
        a.act('attack')
      }
      if (id === 5) {
        a.act('jump')
        run(0.51, { jump: true })
        a.act('attack')
        run(0.1, { jump: true })
      }
      run(0.36)
    }
    assert.equal(b.hp, 2 - i, 'boss ' + id + ' phase ' + i)
    if (id === 3) run(0.72, { x: 1 })
  }
  assert.ok(a.record.can9)
}
for (let id = 1; id <= 8; id++) {
  assert.ok(a.enter(id))
  field(id)
  a.enter(id)
  trial(id)
  a.enter(id)
  fight(id)
  if (id === 3 || id === 5) {
    a.enter(id)
    interact(a.map.spots.find((q) => q.type === 'ride'))
    run(1.8)
    assert.ok(a.ride && a.p.y > 1)
    a.act('use')
    run(2)
    assert.ok(!a.ride && a.p.ground)
  }
  assert.equal(count(a.record, 'can'), 10)
  assert.equal(a.award('can', 9), false)
  console.log(id, worlds[id].title, '10/10')
}
assert.equal(total(save, 'can'), 80)
assert.equal(total(save, 'fish'), 800)
assert.equal(total(save, 'cat'), 40)
assert.equal(total(save, 'relic'), 24)
assert.equal(percent(save), 100)
for (const id of [2, 4]) {
  a.enter(id)
  const entrance = a.map.spots.find((q) => q.type === 'inside')
  interact(entrance)
  assert.ok(a.map.room)
  if (id === 4) for (const q of a.map.pads) jumpTo(q)
  else
    for (const q of [...a.map.rings, a.map.spots.find((q) => q.type === 'bonus')]) {
      const rise = q.y - a.p.y
      run(Math.abs(rise) / 4.8, { jump: rise > 0, crouch: rise < 0 })
      go(q)
    }
  assert.equal(a.rings, 3)
  a.act('use')
  assert.ok(a.record.souvenir)
  go(
    a.map.spots.find((q) => q.type === 'outside'),
    15,
  )
  run(1)
  a.act('use')
  assert.ok(!a.map.room && D(a.p, entrance) < 2)
}
const restored = new Adventure(JSON.parse(JSON.stringify(save)))
assert.equal(percent(restored.save), 100)
for (const id of worlds.slice(1).map((w) => w.id)) {
  restored.enter(id)
  for (const item of restored.map.items) {
    if (item.type === 'summit') assert.ok(restored.record.can1)
    else assert.ok(restored.record[item.key], item.key)
  }
}
a.enter(0)
interact(a.map.spots.find((q) => q.type === 'diana'))
assert.ok(save.ending)
assert.equal(save.trained.length, 12)
// The cat must find the opening even when called from off the centre line.
a.enter(7)
const gate = a.map.door
go(point(gate.x - 4, gate.z + 2.75), 20)
a.act('split')
go(point(gate.x - 2, gate.z))
go(point(gate.x + 3, gate.z))
go(point(gate.x + 4, gate.z + 2.8))
a.act('join')
run(5)
assert.ok(!a.ted, 'return through flap')
console.log('Finale, all 12 skills, ' + dialogs.size + ' lines, all collectibles and JSON roundtrip passed.')
if (process.argv.includes('--save')) console.log(JSON.stringify(save))

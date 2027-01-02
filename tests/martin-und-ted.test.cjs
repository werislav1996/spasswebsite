const assert = require('node:assert/strict')
global.window = global
require('../last-boarding/mobility.js')
for (const file of ['atlas', 'course', 'adventure', 'journeys', 'arenas', 'scenery', 'arcade', 'rooms'])
  require('../martin-und-ted/' + file + '.js')
const { Mini, Adventure, fresh, worlds, games, point, distance: D, total, percent, count } = MT
const dt = 1 / 100
function win(id, world = 0) {
  const game = new Mini(id, world)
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

// Short, isolated contact probes. The campaign below still takes the walking route to the sink.
function movementChecks() {
  const soundCount = (sim, key) => sim.sounds.filter(k => k === key).length
  function scene(id) {
    const data = fresh(), sounds = []
    for (let i = 1; i <= 3; i++) for (let n = 0; n < 10; n++) data.records[i]['can' + n] = true
    const sim = new Adventure(data, (type, key) => { if (type === 'sound') sounds.push(key) })
    assert.ok(sim.enter(id))
    sim.sounds = sounds
    return sim
  }
  function catchAt(dx, dz = 0, id = 4) {
    const sim = scene(id), h = sim.map.hook
    Object.assign(sim.p, point(h.x + dx, h.z + dz))
    sim.tick(dt)
    if (id === 7) sim.act('split')
    const { p } = sim
    sim.special = 7
    sim.act('ted')
    assert.equal(!!p.swing, Math.hypot(dx, dz) < 7)
    assert.deepEqual([p.x, p.y, p.z], [h.x + dx, 0, h.z + dz])
    return sim
  }
  const hold = (sim, ticks, rope = true) => {
    for (let i = 0; i < ticks; i++) sim.tick(dt, { rope })
  }
  const locked = new Adventure(fresh())
  Object.assign(locked.p, point(locked.map.hook.x - 4, locked.map.hook.z))
  locked.act('rope')
  assert.ok(!locked.p.swing)
  catchAt(-7)
  const tap = catchAt(0)
  tap.tick(dt)
  assert.ok(!tap.record.can8 && !tap.p.swing && !tap.p.vx && !tap.p.vy && !tap.p.vz)
  for (const dx of [0, 2.74, -2.74]) {
    const sim = catchAt(dx)
    hold(sim, 130)
    assert.ok(!sim.record.can8)
  }
  const short = catchAt(-4)
  hold(short, 61)
  assert.ok(short.p.swing.crossed && !short.record.can8)
  hold(short, 11, false)
  assert.ok(short.p.x > short.map.hook.x + 1.25 && !short.record.can8)
  short.act('rope')
  hold(short, 80)
  assert.ok(!short.record.can8, 'an unfinished crossing must not survive a new grip')
  for (const sign of [-1, 1]) {
    const edge = catchAt(sign * 2.75)
    hold(edge, 76)
    assert.ok(edge.record.can8 && edge.p.swing)
    for (const n of [40, 76, 140]) {
      const sim = catchAt(4 * sign, -1.4), { p, map } = sim
      const grip = p.swing
      sim.tick(dt, { rope: true })
      assert.ok(Math.abs(p.x - map.hook.x) <= 4 && Math.abs(p.x - grip.start.x) < 0.01)
      assert.ok(Math.abs(p.z - grip.start.z) < 0.01 && p.y >= 0 && p.y < 0.03)
      for (const key of ['rope', 'ted', 'jump', 'attack', 'stomp', 'box', 'dash', 'use']) sim.act(key)
      assert.equal(p.swing, grip)
      assert.ok(!p.hidden && !p.spin && !p.stamp && !p.boost)
      let tick = 1
      while (p.swing && tick < 155) {
        const before = [p.x, p.y, p.z]
        sim.tick(dt, { rope: ++tick <= n })
        if (p.swing) continue
        const v = [p.vx, p.vy, p.vz]
        ;[p.x, p.y, p.z].forEach((x, i) => assert.ok(Math.abs((x - before[i]) / dt - v[i]) < 0.22))
      }
      assert.ok(!p.swing && p.coast)
      assert.equal(!!sim.record.can8, n >= 76)
      assert.equal(soundCount(sim, 'tension'), 1)
      assert.equal(soundCount(sim, 'release'), 1)
      if (n === 140) {
        assert.ok(tick < n && Math.hypot(p.vx, p.vy, p.vz) < 0.01)
        sim.tick(dt)
        assert.ok(p.vy < 0)
      } else {
        assert.equal(tick, n + 1)
        assert.ok(p.vx * sign < -5 && p.vz > 1 && (n === 40 ? p.vy < -1 : p.vy > 1))
        const vx = p.vx
        sim.tick(dt)
        assert.equal(p.vx, vx)
        sim.tick(dt, { x: sign })
        assert.ok((p.vx - vx) * sign > 0 && Math.abs(p.vx - vx) < 0.2)
      }
      hold(sim, 80, false)
      assert.ok(p.ground && !p.coast && !p.vx && !p.vz)
    }
  }
  const far = catchAt(-5.4, 4.4)
  hold(far, 57)
  far.tick(dt)
  assert.ok(Math.abs(Math.hypot(far.p.vx, far.p.vy, far.p.vz) - 16) < 0.001)
  assert.ok(Math.abs(far.p.vx / far.p.vz + 5.4 / 4.4) < 0.001)
  for (const contact of ['wall', 'platform', 'water', 'death', 'scene']) {
    const sim = catchAt(-4)
    hold(sim, 40)
    sim.tick(dt)
    const p = sim.p
    if (contact === 'wall') sim.map.walls.push({ ...point(p.x + 0.45, p.z, 4), w: 0.2, d: 2 })
    if (contact === 'platform') sim.map.pads.push({ ...point(p.x, p.z, p.y - 0.02), w: 2, d: 2 })
    if (contact === 'death') { sim.hp = 1; sim.hurt() }
    if (contact === 'scene') sim.enter(0)
    hold(sim, contact === 'water' ? 25 : 1, false)
    assert.ok(!sim.p.swing && !sim.p.coast && !sim.p.vx && !sim.p.vz, contact)
    if (contact === 'water') assert.equal(soundCount(sim, 'splash'), 1)
    if (contact === 'platform') {
      assert.ok(p.ground && p.land > 0 && p.landDuration >= 0.08 && p.landDuration <= 0.15)
      sim.act('jump')
      assert.ok(!p.ground && p.vy > 0)
    }
  }
  const solo = catchAt(-4, 0, 7), ted = solo.ted
  hold(solo, 40)
  assert.ok(ted.swing && !solo.martin.swing)
  solo.act('split')
  assert.ok(!ted.swing && ted.coast && solo.p === solo.martin)
  solo.act('rope')
  assert.ok(solo.martin.swing && !ted.swing)
  solo.act('join')
  hold(solo, 500, false)
  assert.ok(!solo.ted && !solo.p.swing && !solo.p.coast)
  const climb = scene(3), wall = climb.map.pads.find(q => q.kind === 'climb')
  Object.assign(climb.p, point(wall.x, wall.z))
  for (let i = 0; i < 100; i++) climb.tick(dt, { use: true })
  assert.ok(Math.abs(climb.p.y - 5) < 1e-8 && Math.abs(climb.p.stride - 5 * Math.PI) < 1e-8)
  for (let i = 0; i < 50; i++) climb.tick(dt, { use: true })
  assert.equal(climb.p.support, wall)
  assert.equal(soundCount(climb, 'grip'), 6)
  assert.equal(climb.sounds.filter(k => ['step', 'skill3', 'land'].includes(k)).length, 0)
  const belt = scene(7), tile = belt.map.pads.find(q => q.kind === 'belt')
  Object.assign(belt.p, point(tile.x, tile.z, tile.y))
  hold(belt, 200, false)
  assert.ok(Math.abs(belt.p.x - tile.x - 5) < 1e-8)
  assert.ok(!belt.p.stride && !belt.p.footing && !soundCount(belt, 'step'))
  const x = belt.p.x
  for (let i = 0; i < 200; i++) belt.tick(dt, { x: -2.5 / 5.8 })
  assert.ok(Math.abs(belt.p.x - x) < 0.18 && belt.p.footing && belt.p.stride > 9.5)
  assert.equal(soundCount(belt, 'step'), 3)
  const hay = scene(1), bale = hay.map.pads.find(q => q.motion)
  Object.assign(hay.p, point(bale.x, bale.z, bale.y), { support: bale })
  hold(hay, 300, false)
  assert.ok(hay.p.x === bale.x && !hay.p.stride && !soundCount(hay, 'step'))
}
movementChecks()
console.log('Yarn catches, tangents, releases, solo handoff, impacts, climbing and moving ground passed')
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
  go(q, 8, ['guest', 'friend', 'npc'].includes(q.type) ? 1.55 : 0.27)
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
  for (const q of m.spots.filter((q) => q.type === 'switch').sort((a, b) => a.n - b.n)) {
    go(q)
    if (id === 2) a.act('radar')
    if (id === 3) a.act('dash')
    if (id === 4) {
      a.act('jump')
      run(0.18)
      a.act('stomp')
      run(0.3)
    }
    if (id === 5) a.act('attack')
    if (id === 6 && !a.p.hidden) a.act('box')
    if (id === 7) {
      a.act('split')
      go(q)
    }
    if (id === 8) {
      a.act('throw')
      run(0.53)
    }
    if (![4, 8].includes(id)) a.act('use')
    assert.equal(a.switches, q.n + 1, 'light ' + id)
    if (id === 3) run(1.1, { x: 0.01 })
  }
  if (id === 6) a.act('box')
  if (id === 7) {
    a.act('join')
    run(3)
  }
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
    const booth = m.spots.find((q) => q.type === 'mini' && q.n === j)
    interact(booth)
    assert.deepEqual(events.at(-1), ['mini', n, j])
    const trial = win(n, id)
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
function until(fn, seconds = 9, u = {}) {
  for (let i = 0; i < seconds / dt; i++) {
    if (fn()) return
    a.tick(dt, u)
  }
  assert.ok(fn(), JSON.stringify({ id: a.id, p: a.p, b: a.boss, t: a.timer, route: a.route }))
}
function fight(id) {
  const s = a.map.spots.find((q) => q.type === 'boss')
  interact(s)
  assert.ok(a.map.arena && a.boss)
  const b = a.boss
  for (let round = 0; round < 3; round++) {
    assert.equal(b.hp, 3 - round)
    switch (id) {
      case 1: {
        const q = b.hay
        go(point(q.x * 1.52, q.z * 1.52), 6, 0.45)
        until(() => b.mode === 'stuck')
        go(b, 4, 1.3)
        a.act('attack')
        break
      }
      case 2:
        if (round === 0) go(point(0, 6.1))
        else go(point(b.raft.x, -2))
        jumpTo(b.raft)
        until(() => b.mode === 'reload')
        jumpTo(point(b.x, -3))
        a.act('jump')
        run(0.26)
        a.act('stomp')
        break
      case 3:
        while (b.mode === 'snow' && a.boss) {
          const dir = a.p.x > 0 ? -1 : 1
          run(0.72, { x: dir, run: true, z: a.p.z < 4 ? 0.55 : 0 })
          a.act('jump')
          run(0.54, { x: dir, run: true })
        }
        go(b, 4, 1.65)
        a.act('dash')
        break
      case 4:
        for (const q of a.map.features) go(q, 5, 1.15)
        assert.equal(b.mode, 'thaw')
        go(b, 5, 1.1)
        a.act('jump')
        run(0.22)
        a.act('jump')
        a.act('attack')
        break
      case 5:
        if (round) {
          until(() => a.p.ground, 3, { jump: true })
          if (a.p.support?.kind !== 'basalt') jumpTo(a.map.spawn, true)
        }
        run(0.15)
        assert.equal(a.p.support?.kind, 'basalt')
        a.act('jump')
        run(0.51, { z: -1, jump: true, run: true })
        a.act('attack')
        until(() => b.hp < 3 - round, 1, { z: -1, jump: true, run: true })
        break
      case 6:
        a.act('radar')
        a.act('box')
        go(b.seal, 6, 1)
        assert.equal(b.mode, 'blind')
        go(b, 5, 1.9)
        break
      case 7:
        if (!a.ted) {
          a.act('split')
          a.act('split')
        }
        go(a.crate)
        a.act('use')
        assert.ok(a.carry)
        go(point(3, 3), 6, 1)
        until(() => b.mode === 'jam')
        go(point(0, 1))
        run(0.14, { z: -1 })
        a.act('attack')
        break
      case 8:
        until(() => b.mode === 'orbit')
        go(b, 3, 1)
        a.act('jump')
        until(() => b.reached, 1.2)
        a.act('stomp')
        break
    }
    until(() => b.hp === 2 - round, 1.4)
    run(0.1)
  }
  assert.ok(a.record.can9 && !a.map.room)
}
for (let id = 1; id <= 8; id++) {
  a.enter(0)
  const portal = a.map.spots.find((q) => q.type === 'portal' && q.n === id)
  assert.ok(MT.open(save, id))
  interact(portal)
  assert.equal(a.id, id)
  assert.ok(a.map.props.every((q) => typeof q.kind === 'string'))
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
  console.log(id, worlds[id].title, '10 ursprüngliche Dosen')
  outdoors(id)
  house(id)
}
assert.equal(total(save, 'can'), 96)
assert.equal(total(save, 'fish'), 800)
assert.equal(total(save, 'cat'), 40)
assert.equal(total(save, 'relic'), 24)
assert.ok(percent(save) < 100)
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
assert.equal(percent(restored.save), percent(save))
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
function visit(id, type) {
  a.enter(id)
  const q = a.map.spots.find((q) => q.type === type)
  interact(q)
}
function house(id) {
  a.enter(id)
  const door = a.map.spots.find((q) => q.type === 'inside' && q.room !== 'reef')
  if (id === 2) {
    go(point(-20, -8))
    jumpTo(point(-24, -6))
    jumpTo(point(-26, -11))
    a.act('jump')
    run(0.36)
    jumpTo(door)
    assert.ok(a.p.y > 2.5, JSON.stringify(a.p))
    a.act('use')
  } else interact(door)
  assert.equal(a.map.entrance, 'house', 'house ' + id)
  const m = a.map
  const prize = m.spots.find((q) => q.type === 'prize' || q.type === 'bonus')
  if ([1, 3, 4, 8].includes(id)) {
    for (const q of m.pads) {
      jumpTo(q)
      assert.ok(Math.abs(a.p.y - q.y) < 0.2, 'platform ' + id + ' ' + JSON.stringify(a.p))
    }
  } else if (id === 2) {
    for (const q of m.sights) {
      go(point(q.x, 1))
      run(0.24, { z: -1 })
      a.act('throw')
      run(0.7)
      assert.ok(q.done, 'porthole')
    }
    go(prize)
  } else if ([5, 6].includes(id)) {
    const tap = (n) => {
      const q = m.spots.find((q) => q.type === 'rune' && q.n === n)
      go(q)
      if (id === 5) a.act('use')
      else {
        a.act('jump')
        run(0.2)
        a.act('stomp')
        run(0.25)
      }
    }
    tap(m.sequence[2])
    assert.equal(a.rings, 0)
    for (const n of m.sequence) tap(n)
    go(prize)
  } else {
    go(point(0, 9))
    run(2.8, { use: true, z: -1 })
    assert.ok(a.lever)
    a.act('jump')
    run(0.36)
    jumpTo(prize)
  }
  a.act('use')
  assert.ok(a.record.can11, 'house ' + id + ' ' + JSON.stringify(a.p) + ' ' + a.rings)
  if (m.block) {
    go(point(5, -5))
    go(point(5, 13))
  }
  interact(m.spots.find((q) => q.type === 'outside'))
  assert.ok(!a.map.room && D(a.p, door) < 2, 'exit ' + id)
}
function outdoors(id) {
  visit(id, 'friend')
  const m = a.map,
    targets = m.targets
  assert.ok(a.record.portrait1)
  switch (id) {
    case 1:
      interact(m.spots.find((q) => q.type === 'tractor'))
      assert.ok(a.driving)
      for (const q of targets) go(q, 5, 1.6)
      a.act('use')
      interact(m.spots.find((q) => q.type === 'mill'))
      assert.ok(a.flight)
      run(2.5)
      assert.ok(a.p.y > 7)
      break
    case 2:
      go(point(-20, -8))
      jumpTo(point(-24, -6))
      jumpTo(point(-26, -11))
      a.act('jump')
      run(0.36)
      jumpTo(m.job)
      a.act('use')
      assert.ok(a.flight, JSON.stringify(a.p))
      run(2.6)
      until(() => a.tide < 0.32)
      a.act('radar')
      run(0.1)
      break
    case 3:
      interact(m.spots.find((q) => q.type === 'race'))
      run(18.3)
      assert.ok(!a.record.can10 && !a.timer)
      a.act('use')
      go(targets[0])
      go(targets[1])
      a.act('dash')
      run(0.93, { z: -1 })
      assert.equal(a.route, 3)
      go(targets[3])
      break
    case 4:
      go(point(19, 27))
      go(point(19, 25))
      run(2.8, { use: true, z: -1 })
      break
    case 5:
      go(point(-21, 28))
      jumpTo(m.job)
      if (a.p.ground) jumpTo(m.job)
      for (let n = 0; n < 400 && !a.record.can10; n++) a.tick(dt, { z: -1, jump: true })
      break
    case 6:
      for (const q of targets) {
        go(point(q.x, 29))
        run(0.2, { z: -1 })
        a.act('radar')
        a.act('throw')
        run(0.5)
      }
      break
    case 7:
      a.act('split')
      for (const q of targets) interact(q)
      break
    case 8:
      go(point(8, 1))
      for (const q of m.pads.filter((o) => o.kind === 'moon').slice(0, 7)) {
        jumpTo(q)
        assert.ok(Math.abs(q.y - a.p.y) < 0.2, 'moon ' + JSON.stringify(a.p))
      }
  }
  assert.ok(a.record.can10, 'job ' + id + ' ' + a.route + ' ' + JSON.stringify(a.p))
}
function vault(id) {
  a.enter(id)
  const q = a.map.seal
  go(q)
  a.act('radar')
  if (id === 1) {
    a.act('dash')
    run(0.08, { x: 1 })
    run(1, { x: -0.01 })
    go(q)
  }
  if (id === 2) run(0.8, { use: true })
  if (id === 3) {
    a.act('jump')
    run(0.9, { jump: true })
  }
  if (id === 4) a.act('box')
  if (id === 5 || id === 6) {
    a.act('split')
    run(0.1)
    a.act('join')
    run(0.1)
  }
  if (id === 7) a.act('throw')
  if (id === 8) {
    a.act('jump')
    run(0.2)
    a.act('stomp')
  }
  run(0.4)
  assert.ok(a.record.seal, 'seal ' + id)
  a.act('use')
  assert.ok(a.map.vault && a.record.secret2, 'vault ' + id)
  const m = a.map
  go(m.plate)
  run(1, { x: 1 })
  assert.ok(a.p.x < 0)
  go(m.plate)
  if (id <= 4) a.act('use')
  else a.act('split')
  interact(m.spots.find((q) => q.type === 'latch'))
  assert.ok(a.lever, 'lever ' + id)
  if (a.ted) {
    a.act('join')
    run(2)
    assert.ok(!a.ted)
  }
  interact(m.spots.find((q) => q.type === 'guest'))
  assert.ok(a.record.can12 && a.record.portrait2)
  interact(m.spots.find((q) => q.type === 'shortcut'))
  assert.equal(a.id, (id % 8) + 1)
}
for (let id = 1; id <= 8; id++) {
  vault(id)
  console.log('World job, building, hidden chamber, shortcut', id)
}
for (let id = 1; id <= 8; id++) {
  visit(id, 'npc')
  assert.equal(count(a.record, 'can'), 13)
  assert.ok(a.record.post0)
}
assert.equal(save.trained.length, 14)
assert.equal(MT.found(save), MT.full)
assert.equal(percent(save), 100)
const complete = MT.restore(JSON.parse(JSON.stringify(save)))
assert.equal(percent(complete), 100)
const legacy = structuredClone(save)
legacy.version = 1
legacy.records.forEach((r) => {
  for (const key of [
    'can10',
    'can11',
    'can12',
    'secret2',
    'seal',
    'pack0',
    'heart0',
    'portrait0',
    'portrait1',
    'portrait2',
    'post0',
  ])
    delete r[key]
})
legacy.records[1].photo = 'data:image/webp;base64,AQ=='
legacy.trained = legacy.trained.slice(0, 12)
const migrated = MT.restore(structuredClone(legacy))
assert.equal(MT.found(migrated), 960)
assert.equal(migrated.version, 2)
assert.equal(migrated.records[1].photo, legacy.records[1].photo)
assert.deepEqual(migrated.records, legacy.records)
assert.deepEqual(migrated.visited, legacy.visited)
assert.deepEqual(migrated.badges, legacy.badges)
assert.deepEqual(MT.restore(JSON.parse(JSON.stringify(migrated))), migrated)
assert.equal(MT.restore({ version: 1 }), null)
assert.equal(MT.restore({ version: 99, records: [] }), null)
delete complete.records[8].post0
assert.equal(percent(complete), 99)
const blank = fresh()
const demo = new Adventure(blank)
demo.enter(1)
demo.winMini(0, 10)
demo.winMini(-1, 10)
assert.ok(!demo.record.can6)
assert.ok(!demo.award('can', 13))
assert.ok(!demo.award('pack', 0))
Object.assign(demo.p, demo.map.seal)
demo.act('radar')
demo.act('dash')
demo.tick(dt)
demo.act('use')
assert.ok(!demo.map.room && !demo.record.seal)
assert.match(MT.sealHint(demo), /Katzensprint/)
const flag = demo.map.spots.find((q) => q.type === 'flag')
Object.assign(demo.p, flag)
demo.act('use')
assert.equal(blank.checkpoint.n, flag.n)
const reload = new Adventure(MT.restore(JSON.parse(JSON.stringify(blank))))
assert.ok(D(reload.p, flag) < 0.01)
reload.hp = 1
// Both contacts belong to the old field. The second cannot hit the newly spawned duo.
reload.map.foes = [0, 1].map(() => ({ x: flag.x, z: flag.z, ox: flag.x, oz: flag.z, stun: 0 }))
reload.tick(dt)
assert.ok(D(reload.p, flag) < 0.01 && reload.hp === reload.maxHp)
assert.ok(reload.record.secret1)
reload.enter(1, 'house')
const ledge = reload.map.pads[2]
Object.assign(reload.p, point(ledge.x, ledge.z, ledge.y))
reload.tick(dt)
for (let i = 0; i < 95; i++) reload.tick(dt, { x: 1, run: true })
assert.ok(reload.retryTime > 0)
reload.act('retry')
assert.ok(D(reload.p, ledge) < 0.01 && reload.p.y === ledge.y)
for (let id = 1; id <= 8; id++) {
  const s = MT.restore(structuredClone(legacy))
  delete s.records[id].can9
  const sim = new Adventure(s)
  sim.enter(id)
  const boss = sim.map.spots.find((q) => q.type === 'boss')
  const start = () => {
    Object.assign(sim.p, boss)
    sim.act('use')
    assert.ok(sim.boss)
  }
  start()
  sim.act('attack')
  sim.tick(dt)
  assert.equal(sim.boss.hp, 3)
  Object.assign(
    sim.p,
    sim.map.spots.find((q) => q.type === 'outside'),
  )
  sim.act('use')
  assert.ok(!sim.boss && !sim.record.can9)
  start()
  sim.hp = 1
  if (id === 4 || id === 7) {
    for (let i = 0; i < 250 && sim.boss; i++) sim.tick(dt)
  } else sim.hurt()
  assert.ok(!sim.map.room && !sim.boss && !sim.record.can9)
  assert.ok(D(sim.p, boss) < 2)
  start()
  assert.equal(sim.boss.hp, 3)
}
for (const [id, type] of [
  [3, 'race'],
  [7, 'valve'],
]) {
  const sim = new Adventure(structuredClone(save))
  sim.enter(id)
  const q = sim.map.spots.find((q) => q.type === type)
  Object.assign(sim.p, point(q.x, q.z, q.y))
  if (id === 7) sim.act('split')
  sim.act('use')
  sim.tick(dt)
  assert.equal(sim.timer, 0, 'finished ' + type)
}
console.log('Migration, checkpoints, failed attempts, completed timers, arena exit and restart OK')
console.log('100% ·', MT.full, MT.goals)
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
console.log(
  'Finale, all 14 skills, ' + dialogs.size + ' lines, all collectibles and JSON roundtrip passed.',
)
// Each split shift starts from a real unlocked factory. The first job is restored
// from the last save event; neither that job nor calling the partner pays a tin.
for (const first of [0, 1]) for (const meeting of [0, 1, 2]) {
  const slot = structuredClone(save)
  slot.world = 7
  delete slot.checkpoint
  slot.trained = slot.trained.filter((n) => n !== 10 && n !== 11)
  for (const key of ['can2', 'shiftTed', 'shiftMartin', 'shiftMeet']) delete slot.records[7][key]
  let persisted, payments = 0
  function load(data) {
    return new Adventure(data, (type, key, n) => {
      if (type === 'save') persisted = JSON.stringify(data)
      if (type === 'collect' && key === 'can' && n === 2) payments++
    })
  }
  let shift = load(slot)
  const station = (n) => shift.map.spots.find((q) => q.type === 'switch' && q.n === n)
  const walk = (n) => {
    const q = station(n)
    for (let step = 0; step < 1200 && D(shift.p, q) > 0.3; step++) {
      const d = Math.max(1, D(shift.p, q))
      shift.tick(dt, { x: (q.x - shift.p.x) / d, z: (q.z - shift.p.z) / d, run: true })
    }
    for (let i = 0; i < 16; i++) shift.tick(dt)
    assert.equal(shift.nearest(), q)
  }
  for (const n of [first, 1 - first]) {
    assert.ok(!shift.ted)
    shift.act('split')
    if (n === 0) shift.act('split')
    walk(n)
    const previous = shift.switches
    shift.act('use')
    assert.equal(shift.switches, previous, 'wrong worker')
    shift.act('split')
    walk(n)
    shift.act('use')
    assert.equal(shift.switches, previous + 1)
    assert.ok(MT.lightOn(shift, n))
    assert.equal(MT.found(shift.save), MT.full - 1)
    assert.equal(payments, 0)
    if (n === first) {
      shift.act('use')
      assert.equal(shift.switches, 1, 'repeated first task')
      shift = load(MT.restore(JSON.parse(persisted)))
      assert.equal(shift.switches, 1)
      assert.ok(MT.lightOn(shift, n) && !MT.lightOn(shift, 1 - n))
      assert.ok(shift.record.can10 && shift.record.can8)
      assert.ok(shift.has(10) && shift.has(11))
    }
  }
  // The other character is still at the second station. Call from a different one.
  if (meeting === 1 - first) {
    shift.act('split')
    walk(first)
    shift.act('split')
  }
  walk(meeting)
  shift.act('use')
  assert.ok(shift.follow && !shift.record.can2 && payments === 0)
  for (let i = 0; i < 300; i++) shift.tick(dt)
  assert.ok(D(shift.ted, station(meeting)) < 3.1 && D(shift.martin, station(meeting)) < 3.1)
  shift.act('use')
  assert.equal(shift.record.shiftMeet, meeting)
  for (let i = 0; i < 180; i++) shift.tick(dt)
  assert.ok(!shift.ted)
  assert.equal(MT.found(shift.save), MT.full)
  for (const n of [meeting, (meeting + 1) % 3]) {
    walk(n)
    shift.act('use')
    assert.equal(payments, 1)
  }
  shift = load(MT.restore(JSON.parse(persisted)))
  assert.equal(shift.record.shiftMeet, meeting)
  assert.equal(shift.switches, 3)
  assert.deepEqual([...shift.save.trained].sort(), [...save.trained].sort())
  walk(meeting)
  shift.act('use')
  assert.equal(payments, 1)
}
console.log('Factory: both job orders, six meeting routes, saved half-shifts and one tin each')

// Repeat each route from the world entrance, sampling the stick once per rendered frame.
function climbSummit(id, fps) {
  const progress = fresh()
  for (let n = 1; n < id; n++) for (let j = 0; j < 10; j++) progress.records[n]['can' + j] = true
  const trip = new Adventure(progress)
  assert.ok(trip.enter(id))
  const { p, map, record } = trip,
    route = map.pads.slice(0, 6),
    start = point(route[0].x, route[0].z + 2.7),
    frameDt = 1 / fps,
    steps = Math.ceil(frameDt * 90)
  function steer(target, run = false) {
    const d = Math.max(1, D(p, target))
    const input = { x: (target.x - p.x) / d, z: (target.z - p.z) / d, run }
    for (let j = 0; j < steps; j++) trip.tick(frameDt / steps, input)
  }
  for (let n = 0; n < fps * 16 && D(p, start) > 0.18; n++) steer(start, true)
  assert.ok(p.ground && D(p, start) <= 0.18, 'approach ' + id)
  for (let n = 0; n < fps / 3; n++) steer(start)
  for (const [i, q] of route.entries()) {
    const label = 'world ' + id + ', ' + fps + ' FPS, pad ' + i
    assert.equal(q.kind, i === 4 ? 'beam' : id === 4 && i === 1 ? 'spring' : 'step', label)
    if (p.ground) trip.act('jump') // The kitchen spring supplies the next take-off.
    for (let n = 0; n < fps * 2.5; n++) {
      steer(q)
      if (p.ground || (q.kind === 'spring' && p.vy > 12)) break
    }
    if (q.kind === 'spring') assert.ok(!p.ground && p.vy > 12 && MT.inside(p, q), label)
    else assert.equal(p.support, q, label)
    assert.ok(record['fish' + i], label)
  }
  assert.ok(record.can1 && Math.abs(p.y - 7.32) < 0.001, 'summit ' + id)
}
const layouts = new Set()
for (let id = 1; id <= 8; id++) {
  const m = MT.course(id), b = m.stops[1]
  const route = m.pads.slice(0, 6)
  const offsets = route.map(q => [q.x - b.x, q.z - b.z].map(n => +n.toFixed(2)))
  layouts.add(JSON.stringify(offsets))
  assert.deepEqual([route[5].x, route[5].z], [b.x + 2, b.z])
  const summit = m.items.find(o => o.key === 'summit0')
  assert.deepEqual([summit.x, summit.y, summit.z], [route[5].x, route[5].y, route[5].z])
  const photo = m.spots.find(o => o.type === 'photo')
  assert.ok(m.pads.slice(6).some(q => D(q, photo) === 0 && q.y === photo.y))
  for (const [i, q] of route.entries()) {
    const fish = m.items.find(o => o.key === 'fish' + i)
    assert.deepEqual([q.y, q.w, q.d], [(i + 1) * 1.22, i === 4 ? 1.65 : 3.7, 3.2])
    assert.deepEqual([fish.x, fish.y, fish.z], [q.x, q.y, q.z])
  }
  const trail = m.items.filter(q => q.type === 'fish' && q.n >= 6)
  assert.equal(trail.length, 94)
  for (const q of trail) {
    assert.ok(!m.pads.some(o => MT.inside(q, o, 0.35)), id + ' ' + q.key)
    assert.ok(!m.props.some(o => o.kind !== 'Grotte' && D(o, q) < 2.4))
    assert.ok(!m.walls.some(o => MT.inside(q, o, 1)))
    assert.ok(!m.obstacles.some(o => D(q, o) < o.radius + 0.5))
  }
  for (const fps of [30, 60, 120]) climbSummit(id, fps)
}
assert.equal(layouts.size, 8)
console.log('8 distinct ascents at 30/60/120 FPS from spawn, six fish and summit tin each, 752 trail fish clear')
if (process.argv.includes('--save')) console.log(JSON.stringify(save))

{
  const data=fresh(),tips=[]
  data.visited.push(3)
  const adventure=new Adventure(data,(type,message)=>{if(type==='toast')tips.push(message)})
  adventure.enter(1)
  assert.ok(adventure.award('heart',0))
  assert.ok(tips.at(-1).includes(worlds[3].title))
  assert.ok(!adventure.award('heart',0))
}

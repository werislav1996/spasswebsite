// Eight encounters. Simulation owns the moving scenery and all damage volumes.
;(() => {
  const { worlds, point, distance: D, inside, clamp } = MT
  function arena(id) {
    const m = {
      room: 'arena',
      arena: true,
      world: worlds[id],
      title: MT.journeys[id].arena,
      instruction: MT.hints[id],
      spawn: point(0, 8),
      pads: [],
      walls: [],
      foes: [],
      obstacles: [],
      items: [],
      water: [],
      paths: [],
      stops: [],
      props: [],
      spots: [{ ...point(0, 11.4), label: 'Kampf verlassen', type: 'outside' }],
      features: [],
    }
    function pad(x, z, y, w, d, kind) {
      const q = { ...point(x, z, y), w, d, kind }
      m.pads.push(q)
      return q
    }
    switch (id) {
      case 1:
        m.features = [point(0, 4.8), point(-5, 0), point(4, -4)]
        m.walls = m.features.map((q) => ({
          ...point(q.x * 0.54, q.z * 0.54, 1.2),
          w: q.x ? 0.3 : 5,
          d: q.x ? 5 : 0.3,
          kind: 'fence',
        }))
        m.fences = [...m.walls]
        break
      case 2:
        m.water.push({ ...point(0, 0), w: 24, d: 24 })
        pad(0, -4, 1.6, 12, 6, 'ship')
        pad(0, 8, 1, 9, 5, 'pier')
        for (const x of [-4, 0, 4]) m.features.push(pad(x, 2, 0.8, 3.4, 4, 'raft'))
        m.spawn.y = 1
        break
      case 3:
        m.features = [point(-7, -7), point(7, -7)]
        break
      case 4:
        m.features = [point(-5, 3), point(5, 3)]
        break
      case 5:
        for (const [x, z] of [
          [0, 8],
          [-6, 3],
          [6, 3],
          [0, -5],
          [-6, -4],
          [6, -4],
        ])
          m.features.push(pad(x, z, 1.35, 5.6, 5.6, 'basalt'))
        pad(0, 0, 1.1, 4.5, 4.5, 'heart')
        m.spawn.y = 1.35
        break
      case 6:
        m.features = [point(-6, -2), point(5, 4), point(-4, 6)]
        break
      case 7:
        m.crate = point(3, 5)
        m.features = [-6, 0, 6].map((x) => ({ ...point(x, 1), w: 4, d: 17 }))
        break
      case 8:
        m.features = [point(0, 0), point(-5, 1), point(4, -3)]
        break
    }
    m.spots[0].y = m.spawn.y
    return m
  }
  function state(b, mode, phase, tip) {
    b.mode = mode
    b.phase = phase
    b.tip = tip
    b.t = 0
  }
  function startBoss(a) {
    const b = { ...point(0, 0), hp: 3, round: 0, shots: [], t: 0, elapsed: 0, mode: '', r: 0 }
    reset(a, b)
    return b
  }
  function reset(a, b) {
    const r = (b.round = 3 - b.hp)
    b.shots = []
    b.r = 0
    b.tx = b.tz = null
    const points = a.map.features
    Object.assign(b, point(0, 0))
    switch (a.id) {
      case 1:
        b.hay = points[r]
        state(b, 'aim', 'Motor heult', 'Stell dich hinter den goldenen Ballen!')
        break
      case 2:
        Object.assign(b, point(r === 1 ? 3 : r === 2 ? -3 : 0, -4, 1.6))
        b.raft = points[[1, 2, 0][r]]
        b.broadside = 0
        state(b, 'sail', 'Breitseite', 'Spring aufs goldene Floss, um die Kanone zu drehen.')
        break
      case 3:
        b.x = r === 1 ? -4 : r === 2 ? 4 : 0
        b.z = -5
        b.volley = 0
        state(b, 'snow', 'Schneekugeln', 'Seitlich ausweichen, dann mit X kontern.')
        break
      case 4:
        b.z = -4
        b.frost = []
        b.cool = 1.8
        b.slip = false
        for (const q of points) {
          q.hot = false
          q.z = r ? (q.x < 0 ? -2 : 5) : 3
        }
        state(b, 'cold', 'Kälteschock', 'Lauf über die beiden roten Heizplatten.')
        break
      case 5:
        b.y = 1.1
        b.pulse = 0
        b.fromRock = false
        state(b, 'melt', 'Lava steigt', 'Spring von einer Insel ab. Beim Gleiten über dem Drachen wirbeln!')
        break
      case 6:
        b.seal = points[[1, 0, 2][r]]
        a.radar = 0
        a.p.hidden = false
        state(b, 'seek', 'Steinblick', 'R zeigt das geheime Siegel. Im Karton darauf schleichen.')
        break
      case 7:
        a.carry = false
        a.crate = point(r === 1 ? -3 : 3, 5)
        b.z = -3
        b.cycles = 0
        b.lane = points[[1, 0, 2][r]]
        state(b, 'warn', 'Presse senkt sich', 'Raus aus der roten Spur! Als Martin solo die Kiste holen.')
        break
      case 8:
        Object.assign(b, points[r])
        b.gravity = 7
        b.reached = false
        state(
          b,
          'orbit',
          'Schwerelos',
          'Hoch über dem König springen. Oben bleiben, bis die Schwerkraft kippt.',
        )
        break
    }
  }
  function hit(a, b) {
    a.sound('hit')
    a.inv = 1.2
    if (--b.hp) {
      a.hint(MT.lines[a.id][8])
      reset(a, b)
      return
    }
    const id = a.id
    a.award('can', 9)
    a.enter(id, false, true)
    a.say(
      [worlds[id].boss, MT.lines[id][9]],
      [
        'Ted',
        a.save.records.slice(1).every((r) => r.can9)
          ? 'Ab zu Diana in die Garage von TEDLAND!'
          : 'Die Dose nehme ich. Den Papierkram macht Martin.',
      ],
    )
  }
  function shoot(b, from, to, speed, n, spread, size = 0.55) {
    const angle = Math.atan2(to.x - from.x, to.z - from.z)
    for (let i = 0; i < n; i++) {
      const u = angle + (i - (n - 1) / 2) * spread
      b.shots.push({
        ...point(from.x, from.z, from.y || 0),
        vx: speed * Math.sin(u),
        vz: speed * Math.cos(u),
        size,
      })
    }
  }
  function tractor(a, b, dt) {
    const p = a.p
    if (b.mode === 'aim') {
      b.tx = p.x
      b.tz = p.z
      const chase = Math.min(1, (dt * (1.2 + b.round * 0.65)) / Math.max(0.01, D(b, p)))
      if (D(b, p) > 2 && D(b, point(0, 0)) < 1.6) {
        b.x += (p.x - b.x) * chase
        b.z += (p.z - b.z) * chase
      }
      if (b.t > 2.3 - b.round * 0.2) {
        const d = Math.max(0.1, D(b, p))
        b.dx = (p.x - b.x) / d
        b.dz = (p.z - b.z) / d
        state(b, 'rush', 'Vollgas', 'Aus der Spur!')
        a.sound('boom')
      }
    } else if (b.mode === 'rush') {
      const v = (11 + b.round * 3) * dt
      b.x += v * b.dx
      b.z += v * b.dz
      a.map.walls = a.map.walls.filter((q) => !inside(b, q, 1.1))
      if (D(b, b.hay) < 1.65) {
        state(b, 'stuck', 'Festgefahren', 'Jetzt mit F am Traktor wirbeln!')
        a.sound('hit')
      } else if (D(b, p) < 1.65 && p.y < 1.4) a.hurt()
      else if (Math.max(Math.abs(b.x), Math.abs(b.z)) > 10 || b.t > 2)
        state(b, 'reverse', 'Rückwärtsgang', 'Lock ihn in einen Ballen.')
    } else if (b.mode === 'reverse') {
      b.x *= Math.exp(-dt * 5)
      b.z *= Math.exp(-dt * 5)
      if (b.t > 0.9) reset(a, b)
    } else if (p.spin && D(p, b) < 3.25) hit(a, b)
    else if (b.t > 5) state(b, 'reverse', 'Rückwärtsgang', 'Noch einmal anlocken.')
  }
  function admiral(a, b, dt) {
    a.tide = 0.47 + 0.42 * Math.sin(1.8 * b.elapsed)
    for (const [i, q] of a.map.features.entries()) q.y = a.tide + 0.46 + 0.1 * Math.sin(b.elapsed * 2 + i)
    if (b.mode === 'sail') {
      if ((b.broadside -= dt) <= 0) {
        const side = b.round === 0 ? 0 : Math.sin(b.elapsed) > 0 ? 10 : -10
        shoot(b, side ? point(side, 1, a.tide) : b, a.p, 6 + b.round, 1 + 2 * b.round, 0.31)
        b.broadside = 2.4 - b.round * 0.23
        a.sound('boom')
      }
      if (a.p.ground && a.p.support === b.raft) {
        state(b, 'reload', 'Ruder blockiert', 'An Bord! Beim Admiral springen und stampfen.')
        a.sound('light')
      }
    } else if (a.p.landedStamp && a.p.y >= 1.5 && D(a.p, b) < 3.2) hit(a, b)
    else if (b.t > 6) reset(a, b)
  }
  function avalanche(a, b, dt) {
    if (b.mode === 'snow') {
      b.tx = a.p.x
      b.tz = a.p.z
      if (b.t > 1.35 - 0.19 * b.round) {
        shoot(b, b, a.p, 8 + b.round, 3, 0.36, 0.85)
        if (b.round) shoot(b, a.map.features[b.volley % 2], a.p, 6, 1, 0, 1)
        b.t = 0
        a.sound('roll')
        if (++b.volley >= 2 + b.round)
          state(b, 'skid', 'Auf Glatteis', 'Zur Seite! Mit X in die Lawine sprinten.')
      }
    } else {
      b.z = Math.min(4, b.z + dt * 3.5)
      if (a.p.boost && D(a.p, b) < 3.2) hit(a, b)
      else if (b.t > 4.5) reset(a, b)
    }
  }
  function frost(a, b, dt) {
    const p = a.p
    if (b.mode === 'cold') {
      b.cool -= dt
      if (b.cool > 0.6) {
        b.tx = p.x
        b.tz = p.z
      }
      if (b.cool <= 0) {
        b.frost.push(point(b.tx, b.tz))
        if (b.frost.length > 2 + b.round) b.frost.shift()
        if (D(p, b.frost.at(-1)) < 2.1 && p.y < 0.65) a.hurt()
        if (a.boss !== b) return
        b.cool = 2 - b.round * 0.3
        a.sound('boom')
      }
      b.slip = b.frost.some((q) => D(p, q) < 2.2)
      for (const q of a.map.features)
        if (!q.hot && D(p, q) < 1.7 && p.ground) {
          q.hot = true
          a.sound('light')
        }
      if (a.map.features.every((q) => q.hot)) {
        b.slip = false
        b.frost = []
        state(b, 'thaw', 'Tür offen', 'Doppelsprung am Kühlschrank, dann F!')
      }
    } else if (p.jumps === 2 && p.spin && D(p, b) < 3.2) hit(a, b)
    else if (b.t > 7) reset(a, b)
  }
  function dragon(a, b, dt) {
    const p = a.p
    b.pulse += dt
    if (b.pulse > 2.7 - b.round * 0.35) {
      b.pulse = 0
      a.sound('boom')
    }
    b.r = b.pulse * 5.2
    for (const [i, q] of a.map.features.entries()) {
      const wave = Math.sin(b.elapsed * (1.2 + b.round * 0.34) + i * 1.6)
      q.y = i === 0 ? 1.35 : 1.1 + 1.28 * wave
      q.off = q.y < 0.18
    }
    if (p.ground && p.support?.kind === 'basalt') b.fromRock = true
    if (p.ground && p.y < 0.15) {
      Object.assign(p, a.map.spawn, { vx: 0, vy: 0, vz: 0 })
      a.hurt()
      return
    }
    if (Math.abs(D(p, b) - b.r) < 0.5 && p.y < 1.7) a.hurt()
    if (a.boss !== b) return
    if (p.glide && p.spin && D(p, b) < 3 && p.y > 1.6 && b.fromRock) hit(a, b)
    else if (b.mode === 'melt' && b.round && b.t > 2.4) {
      shoot(b, b, p, 7, 3, 0.46)
      state(b, 'fire', 'Feuerfächer', 'Über den Feuerfächer gleiten!')
    } else if (b.mode === 'fire' && b.t > 1.5) state(b, 'melt', 'Inseln versinken', MT.hints[5])
  }
  function idol(a, b, dt) {
    const p = a.p
    if (b.mode === 'seek') {
      b.r = 2 + ((b.elapsed * (2 + b.round)) % 9)
      if (!p.hidden && Math.abs(D(b, p) - b.r) < 0.38 && p.y < 1.3) a.hurt()
      if (a.boss !== b) return
      if (p.hidden && a.radar && D(p, b.seal) < 1.8) {
        state(b, 'blind', 'Geblendet', 'Im Karton zur Statue schleichen!')
        a.sound('light')
      }
    } else if (!p.hidden || b.t > 7 - b.round) reset(a, b)
    else if (D(p, b) < 2.5) hit(a, b)
  }
  function press(a, b, dt) {
    const p = a.p
    if (b.mode === 'warn' && b.t > 1.8 - b.round * 0.2) {
      state(b, 'slam', 'Stanzung', 'Neben der Presse bleiben.')
      a.sound('boom')
    } else if (b.mode === 'slam') {
      if (inside(p, b.lane) && p.y < 2.6) a.hurt()
      if (a.boss !== b) return
      if (b.t > 0.55) {
        if (++b.cycles <= b.round) {
          b.lane = a.map.features[(a.map.features.indexOf(b.lane) + 1) % 3]
          state(b, 'warn', 'Bandwechsel', 'Wechsle die Spur!')
        } else state(b, 'jam', 'Stau', 'Jetzt als Martin solo die Kiste mit F werfen!')
      }
    } else if (b.mode === 'jam') {
      const q = a.crate
      if (!a.carry && q && Math.hypot(q.vx || 0, q.vz || 0) > 1 && D(q, b) < 2.5 && q.y < 3.8) hit(a, b)
      else if (b.t > 7) reset(a, b)
    }
  }
  function king(a, b, dt) {
    const p = a.p
    if (b.mode === 'orbit') {
      if (p.y > 3 && D(p, b) < 4) b.reached = true
      if (b.t > 2.4 - b.round * 0.28 || b.reached) {
        b.gravity = 32
        shoot(b, b, p, 5, 5 + 2 * b.round, 0.68)
        state(b, 'heavy', 'Doppelte Schwerkraft', 'Über dem König C drücken!')
      }
    } else if (p.landedStamp && D(p, b) < 3.2 && b.reached) hit(a, b)
    else if (b.t > 2.25) reset(a, b)
  }
  function conveyor(a, p, dt) {
    const b = a.boss
    if (a.id === 7 && p.ground && Math.abs(p.x) < 9 && Math.abs(p.z) < 8 && b.mode !== 'jam')
      p.z = clamp(p.z + (b.round === 1 ? -1 : 1) * dt * 1.2, -11, 11)
  }
  const fights = [null, tractor, admiral, avalanche, frost, dragon, idol, press, king]
  function fightBoss(a, dt) {
    const b = a.boss
    b.t += dt
    b.elapsed += dt
    fights[a.id](a, b, dt)
    if (a.boss !== b) return
    b.shots = b.shots.filter((q) => {
      if (a.boss !== b) return false
      q.x += dt * q.vx
      q.z += dt * q.vz
      if (D(a.p, q) < q.size + 0.48 && Math.abs(a.p.y - q.y) < 1.45) {
        a.hurt()
        return false
      }
      return Math.max(Math.abs(q.x), Math.abs(q.z)) < 12
    })
  }
  Object.assign(MT, { arena, startBoss, fightBoss, conveyor })
})()

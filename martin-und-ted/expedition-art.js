// All moving props read simulation coordinates. Only static parts are batched by Stage.
;(() => {
  const {
    point,
    group,
    box,
    ball,
    rock,
    cone,
    hoop,
    tube,
    bar,
    paw,
    prop,
    eyes,
    billboard,
    batch,
    shadow,
    puppet,
    pi,
    cream,
    gold,
    teal,
    dark,
    shoe,
    red,
    rand,
    distance: D,
  } = MT
  const blue = 0x58dafa,
    green = 0x4ef5a5,
    wood = 0xaf592d,
    plum = 0x71398a
  function disc(g, q, color, d = 3, h = 0.1) {
    return tube(g, color, q.x, q.y + h / 2 + 0.04, q.z, d, h)
  }
  function marker(g, q, color, size = 2.8) {
    const ring = hoop(g, color, q.x, q.y + 0.14, q.z, size, size, 0.44)
    ring.rotation.x = pi / 2
    return ring
  }
  function placard(s, a, q, height = 2.8) {
    const sign = billboard(s.live, q.x, q.y + height, q.z, q.label, '#185069', 0.75)
    s.anim(() => {
      sign.visible =
        D(a.p, q) < 15 && (q.x - a.p.x) * Math.sin(s.yaw) + (q.z - a.p.z) * Math.cos(s.yaw) < 0.6
    })
    return sign
  }
  function chest(g, q) {
    const b = group(g, q.x, q.y, q.z)
    box(b, wood, 0, 0.52, 0, 1.74, 1.04, 1.2)
    box(b, red, 0, 1.08, 0, 1.78, 0.28, 1.22)
    for (const x of [-0.56, 0.56]) box(b, gold, x, 0.65, 0, 0.13, 1.26, 1.28)
    paw(b, 0, 0.65, 0.68, 0.8)
    return b
  }
  function drawBlock(s, a) {
    const { block: q } = a.map,
      g = s.solid
    if (!q) return
    const b = group(s.live)
    box(b, a.id === 4 ? gold : 0x38546e, 0, 1, 0, 2.5, 2, 2.5)
    for (const sign of [-1, 1]) {
      box(g, dark, q.x + sign * 0.9, 0.06, (q.from + q.to) / 2, 0.13, 0.08, 11)
      box(b, cream, sign * 0.88, 1, 0, 0.14, 2.12, 2.6)
    }
    if (a.id === 4)
      for (let i = 0; i < 8; i++)
        ball(b, 0xe58b13, rand(i) * 2 - 1, 0.3 + rand(i + 11) * 1.3, 1.24, 0.43, 0.4, 0.09)
    const dest = { x: q.x, z: q.to, y: 0 }
    disc(g, dest, red, 3.6)
    paw(g, q.x, 0.16, q.to, 2.2).rotation.x = -pi / 2
    paw(b, 0, 1, 1.32, 1.14)
    batch(b)
    s.anim(() => b.position.copy(q))
  }
  function drawDoor(g, q) {
    if (q.type === 'outside') {
      disc(g, q, teal, 2.9)
      marker(g, q, gold, 3.1)
      for (const sign of [-1, 1])
        box(g, cream, q.x + 0.32 * sign, q.y + 0.17, q.z, 0.94, 0.07, 0.24).rotation.y = sign * 0.58
      return
    }
    hoop(g, gold, q.x, q.y + 1.4, q.z, 3.5, 3.5, 1.62)
    disc(g, q, teal)
  }
  function drawField(s, a) {
    const { solid: g, live, anim } = s,
      { map: m, id, record: r } = a
    if (!id) {
      for (const q of m.spots.filter((q) => q.type === 'portal' && a.save.records[q.n].can9)) {
        const prize = MT.can(live, q.x, 4.9, q.z, 1.62)
        batch(prize)
        anim((t) => {
          prize.rotation.y = t
          prize.position.y = 4.88 + 0.23 * Math.sin(t * 2 + q.n)
        })
        for (let j of [-1, 1]) prop(g, 'Flagge', q.x + j * 2.3, q.z, 0.8)
      }
      return
    }
    for (const q of m.spots) {
      if (q.type === 'inside') drawDoor(g, q)
      if (q.type === 'mill') {
        marker(g, q, gold, 3.88)
        for (let i = 0; i < 7; i++) {
          const tuft = rock(live, cream, q.x, 0, q.z, 0.39, 0.13, 0.27)
          anim((t) => {
            tuft.visible = !!r.can10
            tuft.position.set(q.x + Math.cos(t * 4 + i), ((t + i) * 2) % 6, q.z + Math.sin(t * 4 + i))
          })
        }
      }
      if (q.type === 'flag') {
        prop(g, 'Flagge', q.x, q.z, 0.72)
        marker(g, q, cream, 2.8)
        const active = marker(live, q, green, 3.5)
        anim(() => (active.visible = a.save.checkpoint?.id === id && a.save.checkpoint.n === q.n))
      }
    }
    const e = m.seal
    const falls = group(live, e.x, 0, e.z - 0.55)
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.56
      const spray = box(falls, i % 2 ? 0x31bcea : 0x62dcff, x, 2.04, -0.18, 0.59, 4.36, 0.32)
      ball(falls, cream, x, 0.25, 0, 1.11, 0.48, 0.8)
      const streak = box(falls, 0xc5fff7, x, 2, 0.02, 0.11, 0.8, 0.08)
      anim((t) => {
        streak.position.y = 4.1 - ((t * 3 + i * 0.57 + 5) % 4)
        spray.scale.y = 4.2 + 0.16 * Math.sin(t * 3 + i)
      })
    }
    const crystal = rock(live, green, e.x, e.y + 1.2, e.z + 0.55, 0.8, 1.34, 0.8)
    anim((t) => {
      falls.visible = !r.seal
      crystal.visible = !!r.secret1
      crystal.rotation.y = t * 2
    })
    if (id === 1) {
      const tractor = puppet(live, 1, true)
      tractor.root.scale.setScalar(0.87)
      MT.fence(g, 12, 18, 14, 0.8)
      MT.fence(g, 20, 18, 8, 0.8)
      anim((t) => {
        const p = a.driving ? a.p : m.job
        tractor.root.position.copy(p)
        tractor.root.rotation.y = a.driving ? p.yaw : 0.6
        tractor.animate(t, {}, false)
      })
      for (const q of m.targets) {
        const bird = group(live)
        ball(bird, cream, 0, 0.4, 0, 0.97, 0.8, 1.16)
        ball(bird, cream, 0, 0.84, 0.34, 0.72)
        ball(bird, red, 0, 1.23, 0.32, 0.3, 0.33, 0.46)
        cone(bird, gold, 0, 0.78, 0.74, 0.3, 0.45).rotation.x = pi / 2
        eyes(bird, 0.16, 0.92, 0.62)
        batch(bird)
        anim((t) => {
          bird.visible = !q.done && !r.can10
          bird.position.set(q.x, 0.1 + Math.abs(Math.sin(t * 8)) * 0.18, q.z)
          bird.rotation.y = t + q.ox
        })
      }
    }
    if (id === 2) {
      const q = m.job,
        gun = group(g, q.x, q.y, q.z)
      box(gun, wood, 0, 0.43, 0, 1.1, 0.85, 1.5)
      tube(gun, dark, 0, 1.04, 0.36, 0.79, 2.28).rotation.x = 1.04
      tube(gun, gold, 0, 1.54, 1.24, 0.86, 0.19).rotation.x = 1.04
      gun.rotation.y = 0.89
      const shell = group(live, m.islet.x, 0.55, m.islet.z)
      for (let i = -3; i <= 3; i++)
        ball(shell, 0xf35c4f, i * 0.14, 0.26, 0, 0.24, 0.67, 0.68).rotation.z = -i * 0.24
      anim(() => (shell.visible = !r.can10 && a.tide < 0.48))
    }
    if (m.ramp) {
      const q = m.ramp
      const slope = group(g, q.x, q.h / 2 - 0.1, q.z)
      slope.rotation.x = Math.atan(q.h / q.d)
      box(slope, 0x2984c8, 0, 0, 0, q.w, 0.2, Math.hypot(q.h, q.d))
      for (let z = -4; z < 6; z += 2)
        for (const k of [-1, 1])
          box(slope, cream, k * 0.56, 0.116, z, 1.39, 0.05, 0.34).rotation.y = -k * 0.56
      drawDoor(g, m.job)
    }
    drawBlock(s, a)
    if ([3, 5, 6, 7, 8].includes(id))
      for (const [i, q] of m.targets.entries()) {
        const b = group(live, q.x, q.y, q.z)
        if (id === 6) {
          rock(b, 0xc59153, 0, 0.78, 0, 1.98, 1.71, 1.26)
          const iris = ball(b, green, 0, 1, 0.57, 0.93, 0.77, 0.3)
          ball(iris, dark, 0, 0, 0.4, 0.33, 0.92, 0.41)
          anim(() => (iris.scale.y = a.radar ? 0.77 : 0.08))
        } else if (id === 7) {
          tube(b, 0x526985, 0, 0.48, 0, 0.6, 0.96)
          hoop(b, red, 0, 1.12, 0, 1.53)
          box(b, red, 0, 1.12, 0, 1.46, 0.15, 0.15)
        } else {
          const ring = hoop(b, gold, 0, 1.2, 0, 3.84, 3.84, 1.5)
          if (id === 8) {
            box(b, cream, 0, 1.21, 0, 0.67)
            box(b, blue, 0, 1.21, 0, 2.03, 0.41, 0.21)
          }
          anim((t) => {
            ring.rotation.y = Math.sin(t) * 0.31
            ring.scale.z = a.route === i ? 2.12 : 0.6
          })
        }
        anim(() => (b.visible = !r.can10 && !q.done && (id === 6 || a.route <= i)))
      }
  }
  function drawInterior(s, a) {
    const { solid: g, live, anim } = s,
      { id, map: m } = a
    const j = MT.journeys[id],
      c = m.world.color
    const tone = m.vault
      ? 0x433664
      : [0, wood, 0x894727, 0x3682a1, cream, 0x5a256b, 0x638050, 0x4c617f, 0x352568][id]
    s.scene.fog = new THREE.Fog(tone, 14, 43)
    box(g, m.vault ? 0xa0a0bb : id === 3 ? 0xbcf1ff : 0xddaf71, 0, -0.09, 0, 28, 0.2, 40)
    for (const side of [-1, 1]) {
      box(g, tone, side * 11, 7, 0, 1, 22, 40)
      box(g, tone, 0, 7, side * 18, 24, 22, 1)
      for (let i = -3; i <= 3; i++) {
        const z = i * 5
        if (m.vault) {
          rock(g, i % 2 ? 0x6c6380 : 0x554565, side * 11.5, 3, z, 4, 13 + rand(i) * 6, 6)
          cone(g, i % 2 ? blue : 0xef7cff, side * 9.5, 1.2, z, 1.35, 3.5 + rand(i))
        } else {
          box(g, shoe, side * 10, 7, z, 0.72, 16, 0.61)
          hoop(g, c, side * 10.15, 4, z + 2.25, 2.85).rotation.y = pi / 2
          ball(g, blue, side * 10.24, 4, z + 2.25, 0.38, 2.2, 2.2)
          if (id === 1) box(g, gold, side * 9, 1.5, z, 2.5, 3, 3)
          if (id === 7) tube(g, 0x99ccdb, side * 9, 4, z, 1.32, 10)
          if (id === 8) ball(g, i % 2 ? gold : blue, side * 8, 6 + rand(i) * 6, z, 2.41)
          if (id === 3) cone(g, 0xcefaff, side * 9, 9, z, 2.2, 7).rotation.z = pi
          if (id === 6) prop(g, 'Statue', side * 8, z, 0.55)
        }
      }
    }
    for (let i = -5; i <= 5; i++) box(g, tone, i * 2, 0.018, 0, 0.038, 0.02, 35)
    box(g, tone, 0, 17.4, 0, 25, 0.52, 41)
    if (m.vault) {
      const local = ['', 'Beet', 'Boot', 'Schneemann', 'Gabel', 'Auto', 'Statue', 'Rohre', 'Rakete'][id]
      prop(g, local, -7.1, -11.6, id === 2 ? 0.67 : 0.89)
      prop(g, local, 7.2, 8.2, id === 2 ? 0.64 : 0.74)
      const door = group(live)
      box(door, plum, 0, 8.64, 0, 1, 14.7, 34)
      for (const k of [-1, 1]) box(door, plum, 0, 0.65, k * 9.2, 1, 1.3, 15.6)
      for (const k of [-1, 1]) paw(door, k * 0.57, 2.5, 0, 1.8).rotation.y = (k * pi) / 2
      anim(() => (door.visible = !a.lever))
      disc(g, m.plate, red)
      if (id < 5) {
        ball(g, 0xd74492, -4, 0.55, 0, 0.9)
        cone(g, green, -4, 1.13, 0, 0.53, 0.52)
      }
      const guest = MT.guest(live, id)
      guest.root.position.set(5, 0, -8)
      anim((t) => {
        guest.root.rotation.y = Math.atan2(a.p.x - 5, a.p.z + 8)
        guest.animate(t, {}, s.talk === j.guest)
      })
    }
    for (const q of m.pads) {
      const b = group(live, q.x, q.y, q.z)
      const paint = q.kind === 'ice' ? blue : q.kind === 'moon' ? plum : q.kind === 'lift' ? green : gold
      box(b, paint, 0, -0.43, 0, q.w, 0.87, q.d)
      for (const x of [-1, 1]) box(b, cream, x * 1.34, -0.42, 0, 0.16, 0.9, q.d + 0.03)
      if (q.kind === 'moon') rock(b, 0x65588a, 0, -1.24, 0, q.w, 2, q.d)
      anim(() => {
        b.position.copy(q)
        b.visible = q.kind !== 'lift' || a.lever
      })
    }
    m.rings.forEach((q, i) => {
      const ring = hoop(live, gold, 0, 0, 0, 3.2, 3.2, 1.3)
      anim((t) => {
        ring.visible = a.rings <= i
        ring.position.set(q.x, q.y + 1.14, q.z)
        ring.rotation.y = Math.sin(t) * 0.32
      })
    })
    if (m.sights) {
      box(g, gold, 0, 0.06, 1, 16, 0.1, 0.36)
      for (const q of m.sights) {
        const target = group(live, q.x, 1.14, q.z)
        for (let i = 0; i < 3; i++)
          tube(target, i % 2 ? cream : red, 0, 0, i * 0.15, 2.7 - i * 0.88, 0.25).rotation.x = pi / 2
        anim(() => (target.visible = !q.done))
      }
    }
    if (m.clue) billboard(live, 0, 4.1, -6, m.clue, '#77264e', 1.1)
    for (const q of m.spots) {
      const sign = placard(s, a, q)
      if (q.type === 'shrink' || q.type === 'latch')
        anim(() => {
          if (a.lever) sign.visible = false
        })
      if (['outside', 'shortcut'].includes(q.type)) drawDoor(g, q)
      if (q.type === 'prize') {
        const b = chest(live, q)
        anim(() => (b.visible = !m.block || a.lever))
      }
      if (q.type === 'latch') {
        tube(g, shoe, q.x, 0.51, q.z, 0.26, 1)
        ball(g, red, q.x, 1.21, q.z, 0.68)
      }
      if (q.type === 'rune') {
        disc(g, q, [red, gold, blue][q.n], 3.35)
        const lit = marker(live, q, green, 4)
        anim(() => (lit.visible = m.sequence.slice(0, a.rings).includes(q.n)))
      }
    }
    drawBlock(s, a)
  }
  function drawArena(s, a) {
    const { live, solid: g, anim } = s,
      { map: m, id } = a
    const color = m.world.color
    const tint = [0, 0xb2cb44, 0x189ed0, 0xd7fbff, 0x9dd7ef, 0xf34e20, 0xdeae60, 0x556582, 0x443673][id]
    box(g, tint, 0, -0.088, 0, 24.7, 0.2, 24.7)
    for (let k = 0; k < 4; k++) {
      const edge = group(live)
      edge.rotation.y = (k * pi) / 2
      for (let i = -2; i <= 2; i++) {
        const x = i * 5
        if (id === 1) MT.fence(edge, x - 2.34, -12.5, 10)
        if (id === 2) prop(edge, 'Boot', x, -16, 0.7)
        if (id === 3) cone(edge, cream, x, 0, -16, 9, 12 + rand(i) * 6)
        if (id === 4) {
          box(edge, blue, x, 1, -13, 4.8, 2, 1.5)
          box(edge, cream, x, 2, -13, 4.9, 0.42, 1.6)
        }
        if (id === 5) rock(edge, 0x442552, x, 0, -14, 4.8, 3 + rand(i) * 7, 4)
        if (id === 6) {
          tube(edge, 0xcc974c, x, 3, -13, 1.1, 6)
          box(edge, gold, x, 6, -13, 1.8, 0.7, 1.8)
        }
        if (id === 7) prop(edge, 'Rohre', x, -14, 0.78)
        if (id === 8) {
          ball(edge, i % 2 ? blue : plum, x, rand(i) * 7, -17, 3.5)
          hoop(edge, gold, x, rand(i) * 7, -17, 5).rotation.x = 1.3
        }
      }
      batch(edge, true)
      anim(() => {
        const facing = Math.cos(s.yaw - (k * pi) / 2)
        edge.visible = facing > -0.56
      })
    }
    if (id === 1) {
      prop(g, 'Windmühle', -10, -20, 1.45, anim)
      prop(g, 'Scheune', 8, -18, 1.48)
      for (let i = 0; i < 28; i++) {
        const x = rand(i) * 23 - 11.5,
          z = rand(i + 70) * 23 - 11.5
        ball(g, 0x9fc03c, x, 0.022, z, 1 + rand(i) * 3, 0.021, 0.39)
        if (Math.abs(x) > 7) MT.flower(g, x, 0.02, z, 1.3, i % 2 ? cream : red)
      }
    }
    if (id === 2) {
      box(g, 0x268eba, 0, -0.52, 0, 95, 1, 95)
      for (let i = -4; i <= 4; i++)
        for (const z of [-6.8, -1.4]) {
          tube(g, shoe, i * 1.38, 1.87, z, 0.18, 0.66)
          if (z < -4) box(g, wood, i * 1.38, 2.21, z, 1.42, 0.15, 0.18)
        }
      for (const x of [-1, 1])
        for (let i = 0; i < 3; i++) ball(g, gold, x * 5.95, 0.87, -2.2 - i * 1.45, 0.5)
    }
    if (id === 5)
      for (let i = 0; i < 48; i++) {
        const q = ball(
          live,
          i % 3 ? gold : 0xffef7f,
          rand(i) * 23 - 11.5,
          0.055,
          rand(i + 91) * 23 - 11.5,
          0.4,
          0.06,
          0.41,
        )
        anim((t) => {
          q.scale.x = 0.19 + 0.13 * Math.sin(2 * t + i)
          q.position.y = 0.07 + Math.max(0, Math.sin(t * 3.5 + i * 4) - 0.8) * 1.7
        })
      }
    const escape = m.spots[0]
    drawDoor(g, escape)
    placard(s, a, escape)
    const rival = puppet(live, id, true)
    rival.root.scale.setScalar(1.62)
    const aim = marker(live, point(0, 0), red, 4.4),
      wave = marker(live, point(0, 0), red)
    const shots = Array.from({ length: 16 }, () =>
      ball(live, id === 3 ? cream : id === 2 ? dark : gold, 0, 0, 0, 1),
    )
    const shade = shadow(live, 0, 0, 4.1)
    anim((t) => {
      const b = a.boss
      if (!b) return
      rival.root.position.set(b.x, b.y + 0.05 + 0.07 * Math.sin(t * 3), b.z)
      rival.root.rotation.y = Math.atan2(a.p.x - b.x, a.p.z - b.z)
      rival.root.rotation.x = ['stuck', 'thaw', 'jam', 'blind', 'skid', 'reload'].includes(b.mode)
        ? 0.42
        : 0
      rival.animate(t, {}, s.talk === m.world.boss)
      shade.position.set(b.x, b.y + 0.06, b.z)
      aim.visible = b.tx != null && ['aim', 'snow', 'cold'].includes(b.mode)
      if (aim.visible) aim.position.set(b.tx, 0.21, b.tz)
      wave.visible = !!b.r && b.mode !== 'blind'
      if (wave.visible) {
        wave.scale.set(b.r * 2.32, b.r * 2.32, 1)
        wave.position.set(b.x, id === 5 ? 1.65 : 0.28, b.z)
      }
      shots.forEach((o, i) => {
        const q = b.shots[i]
        o.visible = !!q
        if (q) {
          o.position.set(q.x, q.y + 0.68, q.z)
          o.scale.setScalar(q.size * 2)
          o.rotation.x = t * 6
        }
      })
    })
    if (id === 1) {
      for (const q of m.fences) {
        const f = MT.fence(live, q.x, q.z, 10)
        f.position.x -= q.w > 1 ? 2.34 : 0
        if (q.d > 1) {
          f.position.z += 2.34
          f.rotation.y = pi / 2
        }
        batch(f)
        anim(() => (f.visible = m.walls.includes(q)))
      }
      const hay = group(live)
      box(hay, gold, 0, 0.85, 0, 2.5, 1.7, 2.4)
      for (const x of [-0.72, 0.72]) box(hay, shoe, x, 0.86, 0, 0.16, 1.8, 2.44)
      marker(hay, point(0, 0), cream, 4.5)
      anim(() => {
        if (a.boss) {
          hay.position.copy(a.boss.hay)
          hay.visible = a.boss.mode !== 'stuck'
        }
      })
    }
    if (id === 2) {
      const sea = box(live, 0x20cbe5, 0, 0, 0, 24, 0.11, 24)
      anim(() => (sea.position.y = a.tide))
      tube(g, shoe, 0, 4, -6.7, 0.37, 8)
      box(g, cream, 0, 5.96, -6.7, 6, 3.6, 0.16)
      paw(g, 0, 5.74, -6.46, 2.7, red)
    }
    for (const q of m.pads) {
      const b = group(live)
      box(b, id === 2 ? shoe : 0x452151, 0, -0.33, 0, q.w, 0.66, q.d)
      for (let i = -2; i <= 2; i++)
        box(b, id === 2 ? wood : 0x785290, (i * q.w) / 5, -0.05, 0, q.w / 5 - 0.04, 0.1, q.d)
      const lit = marker(b, point(0, 0), gold, 3.3)
      anim(() => {
        b.position.copy(q)
        b.visible = !q.off
        lit.visible = a.boss?.raft === q || q.kind === 'heart'
      })
    }
    if (id === 4) {
      for (const q of m.features) {
        const hot = disc(live, q, red, 3.5)
        anim(() => {
          hot.position.z = q.z
          hot.material = MT.paints.get(q.hot ? gold : red)
        })
      }
      for (let i = 0; i < 4; i++) {
        const ice = disc(live, point(0, 0), 0x358efc, 4.4)
        anim(() => {
          const q = a.boss?.frost[i]
          ice.visible = !!q
          if (q) ice.position.set(q.x, 0.08, q.z)
        })
      }
    }
    if (id === 6 || id === 8)
      for (const q of m.features) {
        const ring = marker(live, q, id === 6 ? gold : blue, 4.2)
        anim(() => (ring.visible = id === 6 ? !!a.radar && q === a.boss?.seal : a.boss?.gravity === 7))
      }
    if (id === 7) {
      const crate = chest(live, point(0, 0))
      anim(() => crate.position.copy(a.crate))
      for (const q of m.features) {
        for (let i = -8; i < 9; i++) box(g, dark, q.x, 0.03, q.z + i, 4, 0.06, 0.82)
        const danger = box(live, red, q.x, 0.09, q.z, 4, 0.06, 17)
        const press = box(live, 0x34567c, q.x, 6, q.z, 4, 1.3, 17)
        press.material = press.material.clone()
        press.material.transparent = true
        press.material.depthWrite = false
        anim(() => {
          danger.visible = q === a.boss?.lane && a.boss.mode !== 'jam'
          press.visible = danger.visible
          press.position.y = a.boss?.mode === 'slam' ? 0.71 : 6
          press.material.opacity = a.boss?.mode === 'slam' ? 0.9 : 0.24
        })
      }
    }
  }
  Object.assign(MT, { drawField, drawArena, drawInterior })
})()

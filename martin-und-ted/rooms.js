// Separate, reversible excursions. Optional photos do not alter the 960-item denominator.
;(() => {
  const {
    point,
    group,
    box,
    ball,
    rock,
    tube,
    cone,
    bar,
    hoop,
    burger,
    paw,
    rand,
    pi,
    cream,
    teal,
    gold,
    red,
    shoe,
    billboard,
  } = MT
  function room(id) {
    const reef = id === 2
    const pads = reef
      ? []
      : [
          [-2, 9],
          [1, 6],
          [4, 3],
          [2, 0],
          [-1, -3],
          [-4, -6],
          [-2, -9],
          [1, -12],
        ].map(([x, z], i) => ({ ...point(x, z, 1.25 * (i + 1)), kind: 'shelf', w: 4.4, d: 3.8 }))
    const rings = reef
      ? [point(-4, 6, 4.75), point(4, -1, 7.5), point(-3, -7, 1.75)]
      : [pads[1], pads[4], pads[6]]
    const spots = [
      { ...point(0, 14, reef ? 2 : 0), type: 'outside', label: reef ? 'Zum Strand' : 'Zur Tischkante' },
      { ...(reef ? point(0, -12, 1.5) : pads.at(-1)), type: 'bonus', label: 'Fotokiste' },
    ]
    return {
      room: reef ? 'reef' : 'fridge',
      world: MT.worlds[id],
      pads,
      rings,
      spots,
      spawn: point(0, 11.5, reef ? 2 : 0),
      walls: [],
      foes: [],
      obstacles: [],
      items: [],
      water: [],
      paths: [],
      stops: [],
      props: [],
    }
  }
  function drawRoom(s, a) {
    const { scene, solid: g, live, anim } = s,
      m = a.map,
      reef = m.room === 'reef'
    scene.fog = new THREE.Fog(reef ? 0x128ba9 : 0xc8f4ff, 5, reef ? 26 : 44)
    const color = reef ? 0x176784 : 0x98cce7
    box(g, reef ? 0xd9b475 : cream, 0, -0.085, 0, 32, 0.19, 46)
    box(g, color, 0, 8, -19, 32, 23, 1)
    box(g, color, 0, 8, 21, 32, 23, 1)
    for (const j of [-1, 1]) box(g, color, j * 14, 8, 0, 1, 23, 44)
    box(g, reef ? 0x389cb2 : 0xe3faff, 0, 19, 0, 32, 0.54, 46)
    if (reef) {
      for (let i = 0; i < 72; i++) {
        const x = (i % 2 ? 1 : -1) * (11 + rand(i) * 2),
          z = rand(i + 5) * 36 - 18
        rock(g, i % 3 ? 0x226886 : 0x35607c, x, rand(i + 90) * 10, z, 4, 7, 4)
        if (i % 2 === 0)
          for (let j = -2; j <= 2; j++)
            bar(
              g,
              i % 3 ? 0xfe7262 : 0x53dfcc,
              [x * 0.72, 0, z],
              [x * 0.72 + j * 0.33, 1.6 + rand(i + j) * 1.55, z + 0.18],
              0.211,
            )
      }
      for (let i = 0; i < 27; i++) {
        const b = ball(
          live,
          0x87edff,
          rand(i) * 16 - 8,
          0,
          rand(i + 11) * 25 - 13,
          0.06 + rand(i + 80) * 0.19,
        )
        anim((t) => (b.position.y = (t * 1.23 + i * 3.71) % 13))
      }
      for (let j = 0; j < 7; j++) {
        const fish = group(live)
        ball(fish, j % 2 ? gold : red, 0, 0, 0, 0.985, 0.53, 0.36)
        cone(fish, teal, -0.545, 0, 0, 0.524, 0.421).rotation.z = -pi / 2
        ball(fish, 0x1d2951, 0.239, 0.063, 0.144, 0.088)
        anim((t) => fish.position.set(7 * Math.sin(t * 0.56 + j), 5.4 + Math.sin(j + t) * 2, 7 - j * 2.45))
      }
    } else {
      for (let i = 0; i < m.pads.length; i++) {
        const q = m.pads[i]
        box(g, 0x81dced, q.x, q.y - 0.176, q.z, q.w, 0.35, q.d)
        box(g, cream, q.x, q.y - 0.14, q.z + q.d * 0.5, q.w, 0.342, 0.148)
        const j = q.x > 0 ? 1 : -1
        bar(g, 0x669ab4, [q.x, q.y - 0.299, q.z], [j * 13, q.y - 0.299, q.z], 0.279)
        const x = 10.7 * j
        box(g, cream, x, q.y - 0.23, q.z, 4, 0.46, 4.5)
        if (i % 2) burger(g, x, q.y + 1, q.z, 6)
        else {
          tube(g, red, x, q.y + 1.56, q.z, 2.2, 3.11)
          tube(g, gold, x, q.y + 3.15, q.z, 2.31, 0.25)
          paw(g, x, q.y + 1.595, q.z + 1.09, 1.88)
        }
      }
      for (let i = -2; i <= 2; i++) tube(g, cream, i * 4, 15, -15, 0.52, 8).rotation.x = pi / 2
    }
    for (const [i, q] of m.rings.entries()) {
      const ring = hoop(live, gold, q.x, q.y + 1.1, q.z, 3.38, 3.38, 1.6)
      anim((t) => {
        ring.visible = i >= a.rings
        ring.rotation.y = 0.29 * Math.sin(t)
        ring.scale.z = i === a.rings ? 2.84 + 0.5 * Math.sin(t * 6) : 0.6
      })
    }
    for (const q of m.spots) {
      if (q.type === 'bonus') {
        box(g, shoe, q.x, q.y + 0.62, q.z, 2, 1.24, 1.28)
        box(g, gold, q.x, q.y + 0.811, q.z, 2.07, 0.21, 1.34)
        paw(g, q.x, q.y + 0.74, q.z + 0.73, 1)
      } else hoop(g, teal, q.x, q.y + 1.22, q.z, 3.45, 3.45, 2)
      const sign = billboard(live, q.x, q.y + 2.94, q.z, q.label)
      anim(() => (sign.visible = q.z <= a.p.z + 1.35 || MT.distance(q, a.p) < 2.25))
    }
  }
  Object.assign(MT, { room, drawRoom })
})()

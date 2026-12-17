// Door identity survives a round trip, including the two different entrances in the bay.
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
  function room(id, entrance = 'house') {
    if (entrance === true) entrance = id === 2 ? 'reef' : 'house'
    if (entrance === 'vault' || (id !== 4 && entrance !== 'reef')) return interior(id, entrance)
    const reef = entrance === 'reef'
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
      entrance,
      title: reef ? 'Tauchgrotte' : 'Kühlschrank',
      instruction: reef ? 'Durch die Ringe · Leertaste oder ↑ steigt, C sinkt' : MT.journeys[id].indoor,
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
  function interior(id, entrance) {
    const vault = entrance === 'vault',
      j = MT.journeys[id]
    const m = {
      room: entrance,
      entrance,
      vault,
      world: MT.worlds[id],
      title: vault ? j.cave : j.building,
      instruction: j.indoor,
      pads: [],
      rings: [],
      spots: [],
      walls: [],
      foes: [],
      obstacles: [],
      items: [],
      water: [],
      paths: [],
      stops: [],
      props: [],
      spawn: point(vault ? -5 : 0, 11),
    }
    const spot = (x, z, type, label, y = 0, n = 0) => m.spots.push({ ...point(x, z, y), type, label, n })
    spot(m.spawn.x, 14, 'outside', 'Zurück ins Freie')
    if (vault) {
      m.plate = point(-4, 0)
      m.door = { ...point(0, 0, 16), flap: true, w: 1, d: 34 }
      m.walls.push(m.door)
      if (id <= 4) {
        spot(-4, 0, 'shrink', 'Verwandlung · ' + j.form)
        m.instruction = 'E an der Beere verwandelt euch für den Durchgang zum Hebel.'
      } else {
        m.instruction = 'Martin auf die rote Platte stellen. Mit T durch die Klappe und E am Hebel.'
      }
      spot(4, 0, 'latch', 'Geheimhebel')
      spot(5, -8, 'guest', j.guest)
      spot(5, -13, 'shortcut', 'Tunnel nach ' + MT.worlds[j.to].entry)
    } else if (id === 2) {
      m.sights = [-5, 0, 5].map((x) => point(x, -10))
      spot(0, -13, 'prize', 'Kapitänskiste')
    } else if (id === 5 || id === 6) {
      const labels = id === 5 ? ['Rot', 'Gold', 'Blau'] : ['Mond', 'Sonne', 'Stern']
      m.sequence = id === 5 ? [2, 0, 1] : [1, 2, 0]
      m.clue = m.sequence.map((i) => labels[i]).join(' → ')
      m.instruction += ' ' + m.clue
      for (let i = 0; i < 3; i++) spot(i * 6 - 6, -1, 'rune', labels[i], 0, i)
      spot(0, -12, 'prize', id === 5 ? 'Spuktruhe' : 'Sonnenschrein')
    } else if (id === 7) {
      m.block = MT.block(0, 7)
      m.pads.push({ ...point(0, -4.6, 3.2), kind: 'lift', w: 5, d: 5 })
      spot(0, -4.6, 'prize', 'Stechuhr', 3.2)
    } else {
      const layout = {
        1: [
          [-2, 8],
          [1, 5],
          [3, 2],
          [0, -1],
          [-3, -4],
          [-1, -7],
          [2, -10],
        ],
        3: [
          [2, 8],
          [5, 5],
          [3, 2],
          [0, 0],
          [-3, -2],
          [-5, -5],
          [-2, -8],
          [1, -11],
        ],
        8: [
          [-3, 7],
          [2, 3],
          [5, -2],
          [1, -6],
          [-4, -11],
        ],
      }[id]
      m.pads = layout.map(([x, z], i) => ({
        ...point(x, z, (i + 1) * (id === 8 ? 2.4 : 1.15)),
        w: id === 8 ? 5 : 3.85,
        d: 3.9,
        kind: id === 1 ? 'hay' : id === 3 ? 'ice' : 'moon',
        motion: id === 1 && i % 2 ? { x, range: 1 } : null,
      }))
      m.rings = [m.pads[1], m.pads[Math.floor(layout.length / 2) + 1], m.pads.at(-1)]
      const q = m.pads.at(-1)
      spot(q.x, q.z, 'prize', id === 1 ? 'Heuglocke' : id === 3 ? 'Gipfelbuch' : 'Cockpit', q.y)
    }
    return m
  }
  function rune(a, q) {
    const m = a.map
    if (a.rings === 3) return
    a.rings = q.n === m.sequence[a.rings] ? a.rings + 1 : q.n === m.sequence[0] ? 1 : 0
    a.sound(a.rings ? 'light' : 'hurt')
    a.hint(a.rings === 3 ? 'Die Truhe ist offen!' : m.clue + ' · ' + a.rings + ' / 3')
  }
  function roomAction(a, q) {
    const m = a.map
    switch (q.type) {
      case 'shrink':
        if (a.ted) return a.hint('G zum Vereinen.')
        if (!a.lever) {
          a.tiny = true
          a.sound('mew')
          a.hint(MT.journeys[a.id].form + '! Jetzt durch die Klappe.')
        }
        break
      case 'latch':
        if (a.lever) break
        if (a.id <= 4 ? !a.tiny : !a.p.cat || MT.distance(a.martin, m.plate) > 1.8 || !a.martin.ground)
          return a.hint(m.instruction)
        a.lever = true
        a.tiny = false
        m.walls.length = 0
        a.sound('light')
        a.hint('Tor offen! ' + MT.journeys[a.id].guest + ' wartet hinten.')
        break
      case 'rune':
        if (a.id === 5) rune(a, q)
        else a.hint('Auf die Zeichen stampfen · ' + m.clue)
        break
      case 'prize':
        if (!a.p.ground || (m.block ? !a.lever : a.rings !== 3)) return a.hint(m.instruction)
        if (!a.award('can', 11)) a.hint('Diese Dose ist bereits im Album.')
        break
    }
  }
  function roomTick(a) {
    const m = a.map
    if (a.id === 6 && m.sequence && a.p.landedStamp) {
      const q = m.spots.find((q) => q.type === 'rune' && MT.distance(q, a.p) < 1.8)
      if (q) rune(a, q)
    }
    return !m.rings.length
  }
  function drawRoom(s, a) {
    if (a.map.arena) return MT.drawArena(s, a)
    if (['house', 'vault'].includes(a.map.room)) return MT.drawInterior(s, a)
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
  Object.assign(MT, { room, drawRoom, roomTick, roomAction })
})()

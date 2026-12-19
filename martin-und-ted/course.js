;(() => {
  const { worlds, games, trials } = MT
  const point = (x, z, y = 0) => ({ x, z, y })
  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  const inside = (p, q, r = 0) => Math.abs(p.x - q.x) <= q.w / 2 + r && Math.abs(p.z - q.z) <= q.d / 2 + r
  // Six landings relative to the second stop. Keep the traversal kind independent of the artwork.
  const routes = [
    [],
    [[0, 17], [0, 13.6], [0, 10.2], [2, 7.2], [2, 3.6], [2, 0]],
    [[4, 14], [4, 10.5], [0, 10.5], [0, 7], [2, 3.5], [2, 0]],
    [[3, 12], [-0.6, 12], [-2.3, 8.5], [1.3, 8.5], [2, 4.2], [2, 0]],
    [[-1, 17], [0.5, 13.6], [-1, 10.2], [-2.5, 7.4], [0, 3.6], [2, 0]],
    [[8, 11], [10, 8], [10, 4.2], [8, 1], [5, -1], [2, 0]],
    [[-1, 13], [-4, 11], [-6, 8], [-5, 4.5], [-2, 2], [2, 0]],
    [[0, 11.2], [3.8, 11.2], [3.8, 7.6], [0, 7.6], [0, 3.8], [2, 0]],
    [[-7, 16], [-2, 16], [2, 13], [7, 10], [6, 4.5], [2, 0]],
  ]
  const scenery = ['', 'mill', 'pier', 'snow', 'shelf', 'fair', 'temple', 'shaft', 'asteroid']
  function course(id) {
    const world = worlds[id],
      items = [],
      pads = [],
      spots = [],
      water = [],
      paths = [],
      props = [],
      walls = [],
      foes = []
    const add = (a, x, z, data = {}) => {
      const p = { ...point(x, z), ...data }
      a.push(p)
      return p
    }
    function pad(x, z, y, w = 3.5, d = 3.5, kind = 'step') {
      return add(pads, x, z, { w, d, y, kind })
    }
    function spot(x, z, type, label, n = 0, y = 0) {
      return add(spots, x, z, { type, label, n, y })
    }
    function prop(x, z, kind, size = 1) {
      return add(props, x, z, { kind, size })
    }
    function item(x, z, type, n, y = 0) {
      return add(items, x, z, { type, n, key: type + n, y })
    }
    function pond(x, z, w, d) {
      add(water, x, z, { w, d })
    }
    const spawn = point(0, id ? 33 : 15)
    const map = {
      world,
      items,
      pads,
      spots,
      water,
      paths,
      props,
      walls,
      foes,
      spawn,
      rides: [],
      obstacles: [],
    }
    function finish() {
      // Solid building cores, trimmed at doors and adjacent pickups. Side routes
      // remain walkable below bridges and tables and over building roofs.
      const radii = {
        Hütte: 2.1,
        Garage: 2,
        Galerie: 2,
        Restaurant: 2,
        Geisterhaus: 2,
        Scheune: 2.1,
        Windmühle: 1.5,
        Leuchtturm: 1.6,
        Turm: 1.45,
        Schneemann: 0.83,
        Statue: 1,
        Tempel: 1.96,
        Kühlschrank: 1.9,
        Gabel: 0.32,
        Schublade: 1.7,
        Rakete: 1.3,
        Zelt: 1.98,
        Burger: 1.36,
      }
      for (const o of props) {
        if (!radii[o.kind]) continue
        const radius = Math.min(
          o.size * radii[o.kind],
          ...[...items, ...spots, ...pads].filter((p) => p.y < 1).map((p) => distance(p, o) - 0.58),
        )
        if (radius > 0.32) map.obstacles.push({ ...o, radius })
      }
      return map
    }
    // Scenic side routes. Each one connects to a usable summit or a ride.
    function route(kind, coordinates) {
      for (const [x, z, y, w = 3, d = 3] of coordinates) pad(x, z, y, w, d, kind)
    }
    if (!id) {
      prop(0, 0, 'Napf', 1.5)
      pad(0, 0, 1.6, 5, 5, 'bowl')
      for (let i = 1; i <= 8; i++) {
        const a = ((i - 1) * Math.PI) / 4 - 0.4,
          x = Math.round(Math.sin(a) * 29),
          z = -Math.round(Math.cos(a) * 29)
        prop(x, z, worlds[i].ride, 1.12)
        spot(x * 0.83, z * 0.83, 'portal', worlds[i].title, i)
        paths.push([point(0, 0), point(x, z)])
      }
      for (const [x, z, kind, type, label, n] of [
        [-14, 9, 'Hütte', 'lara', 'Laras Fundbüro'],
        [14, 9, 'Garage', 'diana', 'Dianas Garage'],
        [-12, -9, 'Turm', 'tower', 'Aussichtsturm'],
        [13, -10, 'Zelt', 'arcade', 'Spielhalle'],
        [-26, 28, 'Hütte', 'home', 'Martins Gartenhütte'],
        [27, 27, 'Galerie', 'gallery', 'Sammelgalerie'],
        [0, -15, 'Grotte', 'cave', 'Geheimhöhle'],
        [-9, 31, 'Boot', 'fish', 'Angelsee'],
        [8, 19, 'Flagge', 'train', 'Trainingsplatz'],
      ]) {
        prop(x, z, kind)
        spot(x, z + 2.5, type, label, n)
      }
      pond(-13, 27, 13, 8)
      for (let i = 0; i < 5; i++) pad(12 + i * 3.6, 19, 1.2 + i * 1.1, 3, 3, i === 4 ? 'spring' : 'step')
      pad(-12, -7, 6, 4, 3, 'climb')
      map.hook = point(18, 14, 7)
      map.crate = point(6, 23)
      return finish()
    }
    const [a, b, c, d, e, f] = (map.stops = world.zones.map((name, i) => ({
      ...point(...world.path.slice(i * 2, i * 2 + 2)),
      name,
      i,
    })))
    const { npc } = world
    spot(9, 35, 'back', 'Zurück nach TEDLAND')
    spot(-3, 27, 'npc', npc)
    if (id === 2) spot(-26, 7, 'inside', 'In die Tauchgrotte')
    if (id === 4) spot(-4, -28, 'inside', 'Kühlschrank öffnen')
    spot(5, 12, 'friend', MT.friends[id])
    spot(-13, 25, 'mini', games[world.games[0]], 0)
    spot(f.x, f.z, 'mini', games[world.games[1]], 1)
    spot(c.x, c.z + 4, 'boss', world.boss)
    spot(d.x, d.z + 4, 'guide', trials[id])
    for (const q of [a, e]) {
      prop(q.x, q.z - 1, 'Grotte', 1.25)
      spot(q.x, q.z, 'secret', q.name, q === a ? 0 : 1)
    }
    item(a.x + 2, a.z + 2, 'relic', 0)
    item(e.x - 2, e.z, 'relic', 1)
    item(c.x - 8, c.z + 3, 'relic', 2)
    item(-15, 14, 'cat', 0)
    item(a.x - 2, a.z + 1, 'cat', 1)
    item(b.x + 5, b.z - 3, 'cat', 2)
    item(e.x + 2, e.z + 2, 'cat', 3)
    item(f.x + 4, f.z - 3, 'cat', 4)
    // Keep the six fish and the mill shortcut tied to the same landing centres.
    for (let i = 0; i < 6; i++) {
      const [dx, dz] = routes[id][i]
      const q = pad(
        b.x + dx,
        b.z + dz,
        (i + 1) * 1.22,
        i === 4 ? 1.65 : 3.7,
        3.2,
        i === 4 ? 'beam' : id === 4 && i === 1 ? 'spring' : 'step',
      )
      q.scenery = scenery[id]
      item(q.x, q.z, 'fish', i, q.y)
    }
    const summit = pads[5]
    item(summit.x, summit.z, 'summit', 0, summit.y)
    const pattern = [
      [0, 1, 2],
      [1, 0, 2],
      [2, 1, 0],
      [0, 2, 1],
      [2, 0, 1],
      [1, 2, 0],
      [1, 0, 2],
      [2, 0, 1],
    ][id - 1]
    for (let j = 0; j < 3; j++)
      spot(-7 + j * 7, -5 + (j % 2) * 5, 'switch', 'Licht ' + (pattern[j] + 1), pattern[j])
    const { x, z } = d
    if (id === 3) pad(x, z, 6, 4, 3, 'climb')
    if (id === 4) map.hook = point(x, z, 7)
    if (id === 5) {
      for (let i = 0; i < 4; i++) pad(x - 12 + i * 3, z, 1.45 + i * 1.45, 3, 4)
      pad(x, z, 2.2, 3, 3, 'goal')
    }
    if (id === 7) {
      map.plate = point(x - 6, z)
      map.door = add(walls, x, z, { w: 1, d: 8, y: 3, flap: true })
      spot(x + 3, z, 'lever', 'Pfotenhebel')
      pad(x, z - 6, 3.1, 4, 4, 'lift')
    }
    if (id === 8 || id === 7) map.crate = point(x - 5, z + 3)
    if (id === 2) {
      pond(-27, 4, 26, 28)
      pond(15, -18, 24, 9)
      pond(16, 17, 14, 10)
    } else if (id === 4) pond(x, z, 14, 7)
    else if (id !== 8) pond(-12, 6, 10, 7)
    if (id === 7)
      for (let j = 0; j < 4; j++) pad(-14 + j * 4, 16, 0.32, 4, 3, 'belt').beltSpeed = 2.5
    if (id === 8) for (let j = 0; j < 5; j++) pad(10 + j * 4, 2 + j, 1 + j * 1.3, 3, 3, 'moon')
    switch (id) {
      case 1:
        route('hay', [
          [-28, 27, 1.2],
          [-31, 24, 2.6],
          [-34, 21, 4],
          [-34, 17, 5.3, 4, 5],
        ])
        prop(-34, 15, 'Flagge')
        break
      case 2:
        route('island', [
          [-19, 16, 0.5, 7, 5],
          [-23, 11, 0.86, 4, 4],
          [-25, 6, 1.3],
          [-22, 0, 1.6],
          [-24, -6, 2.6, 4, 4],
          [-26, -11, 2.85, 5, 5],
          [-26, -15, 2.89, 9, 4],
        ])
        break
      case 3:
        route('ice', [
          [-6, 22, 0.45, 4, 6],
          [-3, 16, 1.6],
          [1, 15, 2.7],
          [4, 18, 4],
          [8, 20, 5.4],
          [11, 19, 6.7, 5, 6],
        ])
        map.rides.push({ kind: 'cable', x: -18, z: -15, y: 0 })
        break
      case 4:
        route('spring', [[11, 13, 0.7, 4, 4]])
        route('cheese', [
          [9, 9, 4.3, 4, 4],
          [5, 8, 5.6],
          [2, 11, 7],
          [-2, 13, 7.2],
          [-7, 14, 6],
          [-15, 14, 4.83, 11, 7],
        ])
        break
      case 5:
        route('circus', [
          [8, 26, 1.25],
          [10, 23, 2.6],
          [12, 20, 4.6, 7, 7],
        ])
        map.hook = point(-7, -19, 7)
        map.rides.push({ kind: 'wheel', x: -13, z: -24, y: 0 })
        break
      case 6:
        route('ruin', [
          [-21, -13, 1.51],
          [-19, -16, 3.12],
          [-18, -18, 4.8],
          [-17, -19, 6.35, 4, 4],
        ])
        pad(12, 16, 6.54, 2.8, 3, 'climb')
        map.hook = point(0, 16, 7)
        break
      case 7:
        route('duct', [
          [15, 10, 1.3],
          [19, 10, 2.6],
          [22, 10, 3.8],
          [25, 10, 5.1],
          [28, 10, 6.4],
          [31, 10, 7.7],
        ])
        map.hook = point(2, 13, 7)
        break
      case 8:
        route('moon', [
          [24, 12, 9, 5, 5],
          [18, 18, 12, 6, 6],
          [11, 23, 14, 6, 6],
        ])
        map.hook = point(0, -14, 7)
        break
    }
    for (const ride of map.rides)
      spot(
        ride.x,
        ride.z + 2,
        'ride',
        ride.kind === 'wheel' ? 'Riesenrad fahren' : 'In die Bergbahn steigen',
      )
    const theme = [
      [],
      [
        ['Scheune', -12, -19],
        ['Windmühle', -34, -23],
        ['Kuh', 10, 20],
        ['Beet', -29, 23],
        ['Kuh', -19, 5],
        ['Beet', -13, -9],
      ],
      [
        ['Piratenschiff', -26, -15],
        ['Leuchtturm', 16, 28],
        ['Boot', -28, 14],
        ['Palme', -20, 22],
        ['Palme', 22, 5],
      ],
      [
        ['Bergbahn', -18, -15],
        ['Hütte', 10, 19],
        ['Schneemann', -10, -8],
        ['Schneemann', -17, 26],
        ['Turm', 30, -15],
      ],
      [
        ['Kühlschrank', -4, -33],
        ['Tisch', -15, 14],
        ['Wasserhahn', 37.4, -17],
        ['Gabel', 10, 20],
        ['Burger', -26, -15],
        ['Schublade', -10, -13],
      ],
      [
        ['Riesenrad', -13, -24],
        ['Zelt', 12, 20],
        ['Geisterhaus', -29, 0],
        ['Bahn', 13, -30],
        ['Auto', 24, 29],
        ['Auto', 18, 30],
      ],
      [
        ['Tempel', -17, -19],
        ['Statue', -14, 16],
        ['Statue', 14, 16],
        ['Tempel', 22, 24],
        ['Palme', -18, 2],
        ['Statue', 9, -26],
      ],
      [
        ['Dosenpresse', -12, 13],
        ['Dosenpresse', 13.5, 0.5],
        ['Garage', -26, -19],
        ['Rohre', -7, -11],
        ['Rohre', 19, 14],
        ['Roboter', -22, 25],
      ],
      [
        ['Rakete', -15, 16],
        ['Station', 14, -10],
        ['Planet', -9, -16],
        ['Planet', 23, 13],
        ['Station', -22, -27],
        ['Rakete', 32, -7],
      ],
    ][id]
    for (const [kind, px, pz] of theme)
      prop(
        px,
        pz,
        kind,
        kind === 'Kuh' || kind === 'Auto' || kind === 'Bergbahn' || kind === 'Riesenrad' ? 1 : 1.45,
      )
    // Select the original photo finish before adding quest pads, then clear both sets for fish.
    const side = pads.filter((q) =>
      ['hay', 'island', 'ice', 'cheese', 'circus', 'ruin', 'duct', 'moon'].includes(q.kind),
    )
    if (side.length) {
      const last = side.at(-1)
      spot(last.x, last.z, 'photo', 'Erinnerungsfoto', 0, last.y)
    }
    MT.extendMap(map)
    // Space the remaining 94 treats along the two loops and spokes. Keep landings clear.
    const start = point(0, 28),
      mid = point(0, 7)
    const legs = [
      [start, point(-13, 25)],
      [point(-13, 25), a],
      [a, b],
      [b, c],
      [c, d],
      [d, e],
      [e, f],
      [f, start],
      [a, mid],
      [mid, e],
      [mid, c],
      [start, mid],
    ]
    for (let j = 0; j < legs.length; j++) {
      const [u, v] = legs[j],
        count = j < 10 ? 8 : 7
      paths.push([u, v])
      for (let k = 0; k < count; k++) {
        const t = (k + 0.35) / count,
          px = u.x + (v.x - u.x) * t,
          pz = u.z + (v.z - u.z) * t
        const q = item(px, pz, 'fish', items.filter((o) => o.type === 'fish').length)
        for (
          let n = 0;
          n < 16 &&
          (pads.some((p) => inside(q, p, 0.35)) ||
            props.some((p) => p.kind !== 'Grotte' && distance(p, q) < 2.4) ||
            walls.some((p) => inside(q, p, 1)));
          n++
        ) {
          q.x = px + Math.cos(n * 2.4) * (1 + n * 0.42)
          q.z = pz + Math.sin(n * 2.4) * (1 + n * 0.42)
        }
      }
    }
    for (const [px, pz] of [
      [-12, 21],
      [12, 5],
      [-8, -16],
      [16, -4],
    ])
      add(foes, px, pz, { ox: px, oz: pz, stun: 0 })
    return finish()
  }
  Object.assign(MT, { course, point, inside, distance })
})()

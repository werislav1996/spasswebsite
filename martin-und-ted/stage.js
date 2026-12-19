;(() => {
  const T = THREE
  const {
    group,
    ball,
    box,
    tube,
    cone,
    hoop,
    cap,
    bar,
    paw,
    eyes,
    rock,
    burger,
    bag,
    cat,
    human,
    cast,
    can,
    prop,
    tree,
    flower,
    fence,
    rand,
    pi,
    cream,
    gold,
    teal,
    dark,
    red,
    shoe,
    fur,
    worlds,
    clamp,
    distance: D,
  } = MT
  const vec = (...a) => new T.Vector3(...a),
    white = 0xffffff
  function texture(w, h, draw) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    draw(c.getContext('2d'), w, h)
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    return t
  }
  // Smaller painted props and plants do not need the hero's sphere tessellation.
  MT.primitives.pebble = new T.SphereGeometry(0.5, 7, 5)
  MT.primitives.post = new T.CylinderGeometry(0.5, 0.5, 1, 7)
  const shadowMap = texture(96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    g.addColorStop(0, '#27162ca1')
    g.addColorStop(0.58, '#25143172')
    g.addColorStop(1, '#33263400')
    c.fillStyle = g
    c.fillRect(0, 0, 96, 96)
  })
  const plane = new T.PlaneGeometry()
  const shadowMat = new T.MeshBasicMaterial({ transparent: true, map: shadowMap, depthWrite: false })
  function shadow(g, x, z, w, d = w) {
    const q = new T.Mesh(plane, shadowMat)
    q.rotation.x = -pi / 2
    q.position.set(x, 0.023, z)
    q.scale.set(w, d, 1)
    g.add(q)
    return q
  }
  // Collapse stationary parts by primitive and cell. Distance culling remains useful on low end GPUs.
  function batch(parent, spatial = false) {
    parent.updateWorldMatrix(true, true)
    const inv = parent.matrixWorld.clone().invert(),
      buckets = new Map(),
      remove = []
    parent.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || m.material.map) return
      for (let node = m; node !== parent; node = node.parent) if (node.userData.moving) return
      const matrix = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)
      if (spatial) {
        if (m.geometry === MT.primitives.ball) m.geometry = MT.primitives.pebble
        if (m.geometry === MT.primitives.tube) m.geometry = MT.primitives.post
      }
      const key =
        m.geometry.id +
        (spatial
          ? '/' + Math.round(matrix.elements[12] / 26) + '/' + Math.round(matrix.elements[14] / 26)
          : '')
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push([matrix, m])
      remove.push(m)
    })
    const out = []
    for (const parts of buckets.values()) {
      const mesh = new T.InstancedMesh(
        parts[0][1].geometry,
        MT.paints.get(white) || new T.MeshLambertMaterial(),
        parts.length,
      )
      parts.forEach(([matrix, m], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, m.material.color)
      })
      mesh.computeBoundingSphere()
      parent.add(mesh)
      out.push(mesh)
    }
    for (const m of remove) m.removeFromParent()
    return out
  }
  function billboard(g, x, y, z, label, c = '#125971', size = 1) {
    const width = Math.max(144, label.length * 27 + 56)
    const tex = texture(width, 82, (ctx, w, h) => {
      ctx.fillStyle = '#4d271a'
      ctx.beginPath()
      ctx.roundRect(0, 0, w, h, 22)
      ctx.fill()
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.roundRect(4, 3, w - 8, h - 11, 19)
      ctx.fill()
      ctx.strokeStyle = '#fff1b2'
      ctx.lineWidth = 4
      ctx.stroke()
      ctx.font = '42px Lilita, sans-serif'
      ctx.fillStyle = '#fff8d7'
      ctx.textAlign = 'center'
      ctx.fillText(label, w / 2, 53, w - 24)
    })
    const m = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
    m.scale.set((width / 82) * size, size, 1)
    m.position.set(x, y, z)
    g.add(m)
    return m
  }
  function ground(parent, color, menu) {
    const tex = texture(512, 512, (c, w, h) => {
      c.fillStyle = color
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 900; i++) {
        c.fillStyle = i % 2 ? '#fffc8d20' : '#18472012'
        c.beginPath()
        c.ellipse(
          rand(i) * w,
          rand(i + 90) * h,
          rand(i + 4) * 9 + 2,
          rand(i + 48) * 4 + 1,
          -0.44,
          0,
          pi * 2,
        )
        c.fill()
      }
    })
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(17, 17)
    const floor = new T.Mesh(plane, new T.MeshLambertMaterial({ map: tex }))
    floor.scale.set(130, 130, 1)
    floor.rotation.x = -pi / 2
    parent.add(floor)
  }
  function atmosphere(stage, id, menu) {
    const { scene, solid, live, anim } = stage,
      w = worlds[id],
      night = id === 5 || id === 8
    stage.night = night
    const sky = texture(16, 512, (c, x, y) => {
      const g = c.createLinearGradient(0, 0, 0, y)
      g.addColorStop(0, w.sky)
      g.addColorStop(0.64, night ? '#88529d' : '#b9f4ff')
      g.addColorStop(1, night ? '#ffc589' : '#fff8bc')
      c.fillStyle = g
      c.fillRect(0, 0, x, y)
    })
    scene.background = sky
    scene.fog = new T.Fog(night ? 0x71508a : 0xb5eafb, menu ? 10 : 22, menu ? 45 : 70)
    const sun = new T.DirectionalLight(0xffebc1, 2.15)
    sun.position.set(-6, 10, 6)
    scene.add(sun, new T.HemisphereLight(night ? 0xdad5ff : 0xfffaff, 0xffdeb8, 1.88))
    ground(scene, w.grass, menu)
    const skybox = group(live)
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4,
        r = menu ? 18 + rand(i) * 9 : 53 + rand(i) * 7
      const h = menu ? 3 + rand(i) * 5 : 7 + rand(i) * 16,
        px = Math.sin(a) * r,
        pz = Math.cos(a) * r
      if (id === 8) {
        ball(solid, i % 2 ? 0xe776a7 : 0x8476c3, px, h, pz, 2 + (i % 6))
        continue
      }
      if (i % 3 === 1) {
        cone(solid, id === 3 ? 0x6da6d0 : 0x709eae, px, 0, pz, h * 2, h * 2)
        cone(solid, white, px, h * 0.76, pz, h * 0.52, h * 0.52)
      } else ball(solid, id === 3 ? white : i % 2 ? 0x68bb56 : 0x43a67c, px, -1, pz, 13, h * 1.77, 14)
    }
    for (let i = 0; i < 32; i++) {
      const a = i * 2.4,
        r = menu ? 14 : 36,
        h = (menu ? 3 : 8) + rand(i) * 9
      for (let j = -2; j <= 2; j++)
        ball(
          skybox,
          night ? 0xffddac : white,
          Math.sin(a) * r + j * 1.19,
          h + 0.53 * Math.cos(j * 1.53),
          Math.cos(a) * r,
          night ? 0.18 : 3.54,
          night ? 0.18 : 1.3 + rand(i + j) * 1.27,
          night ? 0.18 : 2.44,
        )
    }
    batch(skybox)
    anim((t) => (skybox.rotation.y = Math.sin(t * 0.06) * 0.16))
  }
  function pond(stage, x, z, w, d) {
    const pool = group(stage.live, x, 0, z)
    const water = box(pool, 0x26badd, 0, 0.047, 0, w, 0.069, d)
    for (let i = 0; i < 35; i++) {
      const q = ball(
        pool,
        i % 4 ? 0x64eafb : white,
        (rand(i) - 0.5) * w,
        0.095,
        (rand(i + 83) - 0.5) * d,
        0.29 + rand(i + 13) * 0.69,
        0.015,
        0.061,
      )
      const ox = q.position.x
      stage.anim((t) => {
        q.position.x = ox + Math.sin(i + t) * 0.181
        q.scale.y = 0.013 + 0.01 * Math.cos(2 * t + i)
      })
    }
    stage.anim(() => {
      pool.position.y = stage.a?.tide || 0
    })
    stage.anim((t) => (water.position.y = 0.04 + Math.sin(2.7 * t) * 0.014))
  }
  function butterfly(stage, x, y, z, k) {
    const b = group(stage.live, x, y, z),
      wings = []
    for (let j of [-1, 1]) {
      const a = group(b)
      wings.push(a)
      ball(a, k % 2 ? 0xff7821 : 0xff5297, 0.087 * j, 0.049, 0, 0.17, 0.206, 0.044).rotation.z = -j * 0.54
      ball(a, cream, 0.093 * j, -0.04, 0, 0.09)
    }
    cap(b, dark, 0, 0, 0, 0.028, 0.09, 0.028)
    stage.anim((t) => {
      b.position.set(
        x + Math.sin(t + k) * 0.86,
        y + 0.29 * Math.cos(2.1 * t + k),
        z + 0.55 * Math.sin(t * 0.77 + k),
      )
      wings.forEach((a, i) => (a.rotation.y = (i ? 1 : -1) * Math.sin(19 * t)))
    })
  }
  function bench(b) {
    for (let j of [-1, 1]) {
      for (let k of [-1, 1]) box(b, 0x59321e, j * 1.341, 0.334, k * 0.299, 0.176, 0.667, 0.165)
      box(b, shoe, j * 1.347, 1.076, -0.403, 0.161, 1.17, 0.159)
    }
    for (let i = 0; i < 4; i++)
      box(b, i % 2 ? 0xb75828 : 0xcd7633, 0, 0.685, -0.375 + i * 0.249, 3.36, 0.135, 0.228)
    for (let i = 0; i < 3; i++) {
      box(b, 0xc97330, 0, 1 + i * 0.262, -0.389, 3.357, 0.234, 0.103)
      for (const j of [-1, 1]) ball(b, gold, j * 1.35, 1 + i * 0.262, -0.318, 0.069)
    }
  }
  function garden(s) {
    const { solid: g, live, anim } = s
    const add = (k, x, z, sc) => prop(g, k, x, z, sc, anim)
    const house = add('Hütte', 3.885, -4.55, 0.967)
    house.rotation.y = -0.36
    s.hit('continue', 3.55, 1.824, -3, 4.12, 3.71)
    for (let i = 0; i < 4; i++) {
      const m = ball(live, white, 5, 5, -4, 0.54)
      anim((t) => {
        const a = (t * 0.346 + i * 0.25) % 1
        m.position.set(5.493 - a * 0.78, 5.16 + a * 2, -4.721)
        m.scale.setScalar(0.206 + a * 0.635)
      })
    }
    for (let j of [-1, 1]) {
      fence(g, j === -1 ? -12 : 1.43, -2.27, j === -1 ? 21 : 19, 0.947)
    }
    const gate = fence(live, -1.505, -2.27, 6, 0.89)
    s.hit('back', -0.28, 0.63, -2.28, 2.8, 1.43)
    for (const [x, z, sc] of [
      [-5, -1, 1.7],
      [-2.97, -6, 1.04],
      [7, -2, 1.39],
      [5.93, -0.52, 1.14],
      [-7, 1, 1.1],
      [0.24, -9, 0.85],
      [-5, -10, 1.55],
    ]) {
      const q = tree(live, x, z, sc)
      batch(q)
      anim((t) => (q.rotation.z = Math.sin(t + x) * 0.022))
    }
    for (let i = 0; i < 12; i++) ball(g, 0x56ae22, -6 + i, 0, -3.14, 1.6, 1.264, 1.42)
    for (let i = 0; i < 14; i++) {
      const x = i * 0.64 - 5,
        y = 3.474 + 0.054 * x * x
      bar(g, shoe, [x, y, -2.7], [x + 0.64, 3.474 + 0.054 * (x + 0.64) ** 2, -2.7], 0.022)
      cone(
        g,
        [red, gold, teal, 0xff5191][i % 4],
        x + 0.32,
        y - 0.193,
        -2.7,
        0.418,
        0.527,
        0.077,
      ).rotation.z = pi
    }
    pond(s, -3.686, 1.185, 4.36, 3.27)
    for (let i = 0; i < 30; i++) {
      const x = -1.479 + Math.cos(i * 2.47) * 0.123,
        z = i * 0.125 - 0.627
      rock(g, i % 2 ? 0xad986e : 0xdfbd83, x, 0.06, z, 0.397, 0.23, 0.365)
      if (i % 3 === 0) tube(g, 0x86c324, x - 0.25 - rand(i), 0.108, z, 0.346, 0.033)
    }
    for (let i = 0; i < 178; i++) {
      const x = rand(i) * 12 - 6,
        z = rand(i + 203) * 6 - 2.1
      if ((x < -1.155 && z > -0.649 && z < 2.82) || (x > -0.976 && x < 3.516 && z < 1.48 && z > -0.877))
        continue
      const f = flower(
        i % 7 ? g : live,
        x,
        0,
        z,
        0.37 + rand(i + 228) * 0.854,
        [0xff5a60, white, sunColor(), 0xf2509d, white][i % 5],
      )
      if (i % 7 === 0) anim((t) => (f.rotation.z = Math.sin(t * 2.9 + i) * 0.18))
    }
    function sunColor() {
      return 0xffcd18
    }
    for (let i = 0; i < 5; i++) butterfly(s, -2.23 + i * 1.49, 0.964 + rand(i) * 1.81, -0.6 + (i % 2), i)
    const seat = group(g, 1.823, 0, 0.038)
    bench(seat)
    shadow(g, 1.86, 0, 4.96, 2.132)
    const martin = cast(live, 'Martin'),
      ted = cast(live, 'Ted'),
      pack = bag(live, 2.751, 1.204, 0.275)
    const affection = MT.tedGreeting(live)
    s.tedActor = ted
    s.petTed = affection.pet
    s.tedHit = new T.Sphere()
    let lookX = 0,
      lookY = 0
    martin.pack.visible = false
    martin.root.position.set(1.197, 0.059, 0.266)
    martin.root.rotation.y = 0.19
    ted.root.scale.setScalar(1.16)
    const flap = group(pack, 0, 0.46, -0.23)
    box(flap, teal, 0, 0, 0.31, 0.91, 0.13, 0.69)
    box(flap, gold, 0, 0, 0.68, 0.17, 0.12, 0.16)
    const meal = burger(live, 0, 0, 0, 1.21)
    s.hit('new', 2.755, 1.524, 0.259, 1.153, 1.891)
    const lara = cast(live, 'Lara')
    lara.root.position.set(-0.751, 0, -1.586)
    lara.root.scale.setScalar(0.837)
    lara.root.rotation.y = 0.39
    const map = group(lara.body, 0, 0.39, 0.51)
    map.rotation.x = -0.27
    for (const j of [-1, 1]) {
      box(map, cream, j * 0.277, 0, 0, 0.56, 0.775, 0.032).rotation.y = j * 0.27
      box(map, 0x73bb78, j * 0.252, 0.049, 0.077, 0.339, 0.425, 0.045)
    }
    shadow(g, -0.73, -1.59, 1.66)
    const car = group(live)
    prop(car, 'Auto', 0, 0, 1)
    const di = cast(car, 'Diana')
    di.root.scale.setScalar(0.664)
    di.root.position.y = 0.631
    di.root.rotation.y = -1.15
    car.scale.setScalar(0.84)
    const sign = group(g, -1.731, 0, -1.552)
    tube(sign, shoe, 0, 1, 0, 0.136, 2)
    box(sign, 0xb8652c, 0, 1.635, 0, 1.098, 0.392, 0.137).rotation.z = 0.185
    paw(sign, 0, 1.613, 0.079, 0.386)
    s.hit('worlds', -1.731, 1.374, -1.52, 1, 1.6)
    for (const [i, x] of [3.634, 0.404, 2.795].entries()) {
      const b = group(g, x, 0.227, 0.929)
      b.rotation.y = -0.33 + i * 0.19
      box(b, [0xaf5124, 0x2c6589, red][i], 0, 0, 0, 0.727, i === 1 ? 0.148 : 0.436, 0.47)
      if (i === 1) {
        b.rotation.x = -0.67
        paw(b, 0, 0.021, 0.243, 0.192)
      } else {
        box(b, gold, 0, 0.037, 0, 0.749, 0.069, 0.5)
        box(b, shoe, 0, 0.134, 0.27, 0.109, 0.135, 0.054)
        hoop(b, shoe, 0, 0.235, 0, 0.269)
      }
      s.hit(['collection', 'saves', 'options'][i], x, 0.325, 1, 0.794, 0.667)
    }
    anim((t, dt) => {
      const pet = affection.tick(dt, s.menu && !s.run && !s.talk)
      const gaze = s.tedGaze
      if (gaze) gaze.age += dt
      const focus = gaze ? (1 - pet) * clamp((2.6 - gaze.age) * 1.4, 0, 1) : 0
      const speed = 1 - Math.exp(-dt * 7)
      lookX += ((gaze?.x || 0) * focus - lookX) * speed
      lookY += ((gaze?.y || 0) * focus - lookY) * speed
      const a = t % 13,
        escape = Math.max(0, 1 - Math.abs(a - 9) / 2),
        run = s.run || 0
      const interest = s.hover === 'pet' ? Math.min(1, pet + focus) : pet
      const close = s.talk === 'Ted' ? 0 : (1 - interest) * clamp(1 - Math.abs((t % 6) - 3.5) / 1.45, 0, 1)
      const peek = 1 - Math.min(1, close * 1.65)
      flap.rotation.x = -1.92 * clamp(1.88 - close * 2.24, 0, 1)
      pack.position.x = 2.751 - close * 0.55
      pack.position.y = 1.204 + (s.hover === 'new' ? 0.042 * Math.sin(t * 10) : 0)
      gate.rotation.x = s.hover === 'back' ? 0.1 * Math.sin(t * 5) : 0
      gate.rotation.y = run * 1.43
      car.position.set(12 - ((t * 2.54) % 34), 0.029, -3.59)
      lara.animate(t, {}, s.talk === 'Lara')
      lara.head.rotation.x = s.talk === 'Lara' ? -0.035 : 0.105 + 0.18 * Math.sin(t * 1.46)
      map.position.y = 0.218 + lara.head.rotation.x * 0.27
      lara.arms.forEach((q) => (q.rotation.x = -0.97 - lara.head.rotation.x * 0.4))
      di.animate(t, {}, s.talk === 'Diana')
      martin.animate(t, { stride: t * 12, moving: run ? 1 : 0, ground: true }, s.talk === 'Martin')
      if (!run) {
        martin.legs.forEach((q, i) => (q.rotation.x = -1.017 + Math.sin(t * 2 + i) * 0.083))
        martin.head.rotation.y = 0.025 + 0.23 * Math.sin(0.95 * t)
        martin.head.rotation.x = 0.165 + 0.083 * Math.cos(t * 3)
        martin.arms[0].rotation.x = -1.463 - 0.215 * Math.sin(t * 3)
        martin.arms[1].rotation.x = -1.45 - escape * 0.83
        martin.arms[1].rotation.z = 0.35 + escape * 0.66 + close * 1.38
        martin.arms[1].rotation.x -= close * 0.65
        martin.body.rotation.z -= close * 0.24
        martin.head.rotation.y += close * 0.93
      }
      martin.root.position.set(1.197 - 1.58 * run, 0.059, -3.45 * run + 0.266)
      martin.root.rotation.y = 0.19 + run * 3.25
      meal.position.set(0.888 + 0.057 * Math.cos(t * 3), 1.358 + 0.068 * Math.sin(t * 3), 0.926)
      meal.visible = !run
      pack.visible = !run
      martin.pack.visible = !!run
      const peekWave = Math.max(0, 1 - Math.abs((t % 6) - 1.05) / 1.02)
      ted.animate(t, { ground: true }, true, -0.07 - 0.45 * escape + lookX, s.talk === 'Ted', {
        wave: Math.max(peekWave * peek, pet),
        pet,
      })
      ted.head.rotation.x += lookY
      ted.root.position.set(
        pack.position.x - 0.052 - 0.46 * escape * peek - 2.72 * run,
        1.341 + 0.048 * Math.cos(t * 2) + escape * peek * 0.415 - (1 - peek) * 0.95 * (1 - run),
        0.328 + 0.213 * escape - 3.29 * run,
      )
      ted.root.visible = !!run || peek > 0.08
      ted.root.scale.setScalar(run ? 1 : 0.84 + peek * 0.32)
      ted.root.rotation.y = -0.33 + run * 3.16
      ted.body.rotation.z = 0.06 + 0.092 * Math.cos(t * 2) + escape * 0.39
      ted.head.getWorldPosition(s.tedHit.center)
      s.tedHit.radius = ted.root.visible ? 0.454 * ted.root.scale.x : -1
      affection.place(s.tedHit.center)
    })
  }
  function puppet(g, id, boss = false, friend = false) {
    const b = group(g),
      c = worlds[id].color
    if (!id) return cast(g, friend ? 'Diana' : 'Lara')
    if (friend) return MT.resident(g, id)
    if (id === 6 || id === 8) {
      const a = cat(b, id === 8 ? 0x78dacc : 0xf4b453)
      a.root.scale.setScalar(1.56)
      if (boss) for (let j = -1; j < 2; j++) cone(b, gold, j * 0.278, 1.922, 0, 0.339, 0.618)
      if (id === 8) hoop(b, cream, 0, 1.116, 0, 1.727, 1.77, 1.24)
      if (id === 6) for (const j of [-1, 1]) bar(b, teal, [j * 0.7, 1.5, 0], [j * 0.45, 0.5, 0], 0.21)
      return {
        root: b,
        animate(t, p, talk) {
          a.animate(t)
          if (talk) a.mouth.scale.y = 0.14 + 0.08 * Math.sin(t * 22)
        },
      }
    }
    if (id === 1 && !boss && !friend) {
      const m = human(g, 'Martin')
      m.pack.visible = false
      tube(m.head, gold, 0, 0.721, 0, 1.515, 0.139)
      tube(m.head, 0xdb902e, 0, 0.886, 0, 0.875, 0.304)
      return m
    }
    if (id === 3) {
      ball(b, white, 0, 0.64, 0, 1.49)
      ball(b, white, 0, 1.36, 0, 1.39)
      cone(b, 0xf97821, 0, 1.17, 0.88, 0.22, 0.72).rotation.x = pi / 2
      tube(b, boss ? dark : red, 0, 2.03, 0, 1.27, 0.32)
      if (boss) for (const j of [-1, 1]) rock(b, 0x75c9fa, j * 1.02, 0.87, 0, 0.85)
    } else if (id === 4 && !boss) burger(b, 0, 0.782, 0, 3.2)
    else if (id === 1 && boss) {
      box(b, red, 0, 0.746, 0, 1.957, 0.974, 2.458)
      box(b, red, 0, 1.32, -0.33, 1.55, 1.12, 1.269)
      box(b, 0x8dd2de, 0, 1.52, 0.32, 1.28, 0.55, 0.08)
      box(b, red, 0, 1.98, -0.32, 1.82, 0.15, 1.49)
      tube(b, dark, 0.68, 1.69, 0.78, 0.14, 1.2)
      box(b, shoe, 0, 0.57, 1.25, 1.48, 0.31, 0.16)
      for (let i of [-1, 1]) {
        ball(b, gold, i * 0.72, 1.02, 1.19, 0.32)
        for (let j of [-1, 1]) {
          const size = j === 1 ? 1.03 : 1.41
          tube(b, dark, i, size / 2, j * 0.72, size, 0.55).rotation.z = pi / 2
          tube(b, gold, i * 1.29, size / 2, j * 0.72, size * 0.51, 0.06).rotation.z = pi / 2
        }
      }
    } else if (id === 7 || id === 4) {
      box(b, id === 4 ? cream : 0x628aa4, 0, 1, 0, 1.63, 1.93, 1.189)
      box(b, dark, 0, 1.27, 0.621, 1.38, 0.571, 0.124)
      tube(b, gold, 0, 2, 0, 0.381, 0.174)
      if (id === 4) {
        for (let k = -2; k < 3; k++)
          cone(b, 0x7adeff, k * 0.31, 0.48, 0.61, 0.29, 0.6 + Math.abs(k) * 0.18).rotation.z = pi
        box(b, 0x497792, -0.68, 0.97, 0.64, 0.14, 0.98, 0.14)
      } else
        for (const k of [-1, 1]) {
          bar(b, dark, [k * 0.7, 1.41, 0], [k * 1.17, 0.71, 0], 0.22)
          box(b, gold, k * 1.17, 0.69, 0, 0.49, 0.51, 0.56)
        }
    } else {
      ball(b, c, 0, 0.747, 0, 1.631, 1.53, 1.427)
      ball(b, id === 5 ? 0xad61cf : 0xffb071, 0, 1.294, 0.058, 1.728, 1.145, 1.296)
      if (id === 2) {
        cap(b, dark, 0, 1.828, 0, 2.04, 0.518, 1.26)
        paw(b, 0, 1.873, 0.62, 0.655)
        if (boss) {
          for (const k of [-1, 1]) {
            cone(b, 0xfd9835, k * 0.953, 0.87, 0, 0.54, 0.91).rotation.z = -k * 1.25
            box(b, gold, k * 0.68, 0.72, 0.37, 0.53, 0.16, 0.56)
          }
          cap(b, 0x184375, 0, 0.45, 0, 1.74, 0.52, 1.5)
          ball(b, dark, 0.315, 1.26, 0.79, 0.46, 0.45, 0.12)
        }
      }
      if (id === 5 && !boss) {
        cone(b, teal, 0, 2, 0, 1.25, 0.81)
        ball(b, gold, 0, 2.46, 0, 0.34)
      }
      if (id === 5 && boss)
        for (let j of [-1, 1]) {
          cone(b, gold, j * 0.486, 1.947, 0.09, 0.365, 0.75)
          ball(b, red, j * 1.082, 1, -0.387, 0.611, 1.738, 0.471).rotation.z = -j
        }
    }
    const gaze = eyes(b, 0.315, 1.284, id === 1 && boss ? 1.17 : 0.684, 1.7),
      mouth = ball(b, dark, 0, 0.934, id === 1 && boss ? 1.249 : 0.684, 0.38, 0.12, 0.139)
    return {
      root: b,
      animate(t, p, talk) {
        MT.blink(gaze, t)
        mouth.scale.y = talk ? 0.243 + 0.123 * Math.sin(t * 19) : 0.115
        b.rotation.z = 0.047 * Math.sin(2 * t)
      },
    }
  }
  // The painted take-off sits just inside the real edge, aimed at the next landing.
  function chevron(g, color, x, y, z, yaw) {
    const mark = group(g, x, y, z)
    mark.rotation.y = yaw
    for (const side of [-1, 1])
      box(mark, color, side * 0.17, 0, 0, 0.13, 0.012, 0.49).rotation.y = -side * 0.86
  }
  function summitDeck(g, q, pads) {
    const { w, d, y, scenery } = q,
      i = pads.indexOf(q),
      next = i < 5 ? pads[i + 1] : null
    const [base, top, paint] = {
      mill: [shoe, 0xedab58, red],
      pier: [0x185570, 0xf0be75, 0x12659c],
      snow: [0x779ab6, white, red],
      shelf: [0xb25623, 0xffdc88, 0xa32e1f],
      fair: [0x5b2661, 0xc35485, 0xfff2a0],
      temple: [0x645844, 0xd7b877, 0x096356],
      shaft: [0x304659, 0x68929e, 0xffda49],
      asteroid: [0x473478, 0x9582d3, 0x91ffff],
    }[scenery]
    box(g, base, 0, -0.38, 0, w, 0.44, d)
    box(g, q.kind === 'spring' ? red : top, 0, -0.08, 0, w, 0.16, d)
    // End supports inside the deck so their upper faces never flicker through the landing.
    const x = w * 0.38, z = d * 0.38, post = -(y + 0.4) / 2
    if (scenery === 'mill' || scenery === 'pier') {
      const pier = scenery === 'pier'
      for (let j = -2; j <= 2; j++) box(g, shoe, 0, 0.003, j * d / 6, w, 0.006, 0.035)
      for (const side of [-1, 1]) {
        const dx = side * x
        if (pier) {
          for (const dz of [-z, z]) {
            tube(g, shoe, dx, post, dz, 0.3, y - 0.4)
            tube(g, cream, dx, -0.8, dz, 0.34, 0.16)
          }
          if (i >= 3) {
            const reef = group(g, dx, -y, side * z)
            rock(reef, 0x669ca0, 0, 0.15, 0, 1.2, 1, 1.1)
            for (const j of [-1, 0, 1])
              bar(reef, 0xff745d, [0, 0.3, 0], [j * 0.35, 1.45 - 0.3 * Math.abs(j), 0], 0.16)
          }
        } else {
          box(g, shoe, dx, post, 0, 0.31, y - 0.4, 0.38)
          bar(g, 0xa95626, [dx, -0.55, side * z], [dx, -Math.min(1.9, y), 0], 0.22)
          box(g, red, dx, -0.34, d / 2, 0.33, 0.35, 0.06)
          ball(g, cream, dx, -0.34, d / 2 + 0.03, 0.13)
        }
      }
    } else if (scenery === 'snow' || scenery === 'asteroid') {
      const snow = scenery === 'snow', h = snow ? y : Math.min(y, 2.1)
      rock(g, base, 0, -(h + 0.3) / 2, 0, w, h - 0.3, d)
      for (const side of [-1, 1]) {
        rock(g, snow ? 0xaacad9 : 0x6550a5, x * side * 0.8, -0.51, 0, w * 0.44, 0.85, d)
        if (snow) box(g, red, x * side, -0.24, d / 2, 0.19, 0.42, 0.05)
        else {
          tube(g, 0x6c58a5, x * side, 0.003, -z * 0.64, 0.31, 0.006)
          rock(g, paint, side * x, -0.63, z, 0.35, 0.66, 0.36)
        }
      }
    } else if (scenery === 'shelf') {
      for (const side of [-1, 1]) {
        box(g, shoe, side * x, post, -z, 0.22, y - 0.4, 0.26)
        bar(g, base, [side * x, -0.52, z], [side * x, -Math.min(y, 1.95), -z], 0.17)
        ball(g, gold, side * x, -0.34, d / 2, 0.189)
      }
      if (q.kind === 'spring')
        for (const side of [-1, 1]) box(g, cream, side * x, 0.005, 0, 0.22, 0.01, d)
    } else if (scenery === 'fair') {
      for (const side of [-1, 1]) {
        tube(g, base, side * x, post, 0, 0.2, y - 0.4)
        bar(g, 0xaa4883, [side * x, -y, 0], [-side * x, -0.58, 0], 0.13)
        for (let j = -2; j <= 2; j++) {
          ball(g, paint, j * x / 2, -0.3, side * d / 2, 0.19)
          ball(g, 0xffab4e, side * w / 2, -0.3, j * z / 2, 0.19)
        }
      }
    } else if (scenery === 'temple') {
      const levels = i + 1, rise = (y - 0.4) / levels
      for (let j = 0; j < levels; j++) {
        const width = 0.58 + 0.37 * (1 - j / levels)
        box(g, j % 2 ? 0x968356 : 0xb39b65, 0, -y + (j + 0.5) * rise, 0, w * width, rise, d * width)
      }
      if (i === 2) {
        const shrine = group(g, 4, -y, -1.55)
        for (let j = 0; j < 4; j++)
          box(shrine, j % 2 ? 0x968356 : 0xb39b65, 0, j * 0.55 + 0.275, 0, 3.9 - j * 0.56, 0.55, 5 - j * 0.72)
        tube(shrine, paint, 0, 2.24, 0, 1.96, 0.09)
        rock(shrine, 0x369a83, 0, 2.7, 0, 1.3, 1.33, 1.3)
      }
      box(g, paint, 0, -0.43, 0, w + 0.04, 0.11, d + 0.04)
      paw(g, 0, -0.29, d * 0.5 + 0.04, 0.52, gold)
    } else if (scenery === 'shaft') {
      if (i === 0) {
        const axle = group(g, (pads[2].x - q.x) / 2, -y, (pads[2].z - q.z) / 2)
        tube(axle, 0x8fabb8, 0, 1.8, 0, 0.56, 3.6)
        for (const h of [0.3, 2.6, 3.6]) tube(axle, gold, 0, h, 0, 0.83, 0.15)
      }
      // Put the guard on the outer side, clear of both jump directions.
      const side = i === 1 || i === 2 ? 1 : -1
      for (const dz of [-z, z]) {
        box(g, base, 0, post, dz, w * 0.36, y - 0.4, 0.25)
        tube(g, base, side * w / 2, 0.32, dz, 0.1, 0.64)
      }
      box(g, paint, side * w / 2, 0.63, 0, 0.12, 0.12, 2 * z + 0.1)
      for (let j = -2; j <= 2; j++)
        box(g, gold, j * x / 2, -0.37, d / 2, 0.16, 0.39, 0.04).rotation.z = -0.39
    }
    if (next) {
      const dx = next.x - q.x, dz = next.z - q.z
      const k = Math.max(Math.abs(dx) / (w / 2 - 0.4), Math.abs(dz) / (d / 2 - 0.4))
      chevron(g, q.kind === 'spring' ? cream : paint, dx / k, 0.016, dz / k, Math.atan2(dx, dz))
    }
  }
  function landscape(s, a) {
    const { solid: g, live, anim } = s,
      { map: m, id, record: r } = a,
      w = worlds[id]
    // The ship and the pier are distinct routes across the bay. Keep their silhouettes
    // visible from the entrance without raising the draw distance of the entire island.
    const coast = id === 2 ? group(g) : null
    if (coast) s.scene.fog.far = 105
    const night = id === 5 || id === 8
    for (const q of m.props) {
      const parent = coast && q.kind === 'Piratenschiff' ? coast : g
      const h = prop(parent, q.kind, q.x, q.z, q.size, (fn) => anim(() => fn(a.clock)))
      if (!id && worlds.some((w) => w.ride === q.kind)) h.rotation.y = Math.atan2(-q.x, -q.z)
      shadow(g, q.x, q.z, q.size * 7, 5 * q.size)
      if (
        ![
          'Palme',
          'Kuh',
          'Beet',
          'Grotte',
          'Flagge',
          'Napf',
          'Riesenrad',
          'Planet',
          'Bahn',
          'Bergbahn',
        ].includes(q.kind)
      )
        s.blocks.push({ x: q.x, z: q.z, w: 3.8 * q.size, d: 3 * q.size, y: 4.6 * q.size })
    }
    for (const [u, v] of m.paths) {
      const q = box(
        g,
        id === 3 ? 0xabcfe5 : id === 8 ? 0xc197de : id === 7 ? 0x567788 : 0xe5b66b,
        (u.x + v.x) * 0.5,
        0.005,
        (u.z + v.z) * 0.5,
        id ? 2.53 : 3.64,
        0.008,
        D(u, v),
      )
      q.rotation.y = Math.atan2(u.x - v.x, u.z - v.z)
    }
    for (let i = 0; i < 65; i++) {
      const j = i % 4,
        x = (i % 2 ? 1 : -1) * (j < 2 ? 48 + rand(i) * 4 : rand(i + 14) * 43),
        z = (j === 0 || j === 3 ? 1 : -1) * (j < 2 ? rand(i + 5) * 43 : 48 + rand(i) * 5)
      if (id === 8 || id === 7 || id === 4) {
        rock(g, w.color, x, 1, z, 4, 6, 4)
        continue
      }
      tree(g, x, z, 0.88 + rand(i + 8) * 1.68, id)
    }
    for (let i = 0; i < 350; i++) {
      const x = rand(i) * 76 - 38,
        z = rand(i + 327) * 76 - 38
      if (
        m.water.some((p) => MT.inside({ x, z }, p)) ||
        m.pads.some((q) => q.scenery && MT.inside({ x, z }, q, 1)) ||
        m.items.some((q) => D(q, { x, z }) < 1.5) ||
        m.spots.some((q) => D(q, { x, z }) < (q.type === 'mill' ? 4.8 : 2.8))
      )
        continue
      if (i < 20 && Math.hypot(x, z) > 12 && id !== 7 && id !== 4 && id !== 8) {
        const crown = tree(live, x, z, 0.86 + rand(i) * 0.571, id)
        batch(crown, true)
        anim(() => {
          const dx = x - a.p.x,
            dz = z - a.p.z
          const side = dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw)
          const back = dx * Math.sin(s.yaw) + dz * Math.cos(s.yaw)
          crown.visible = Math.abs(side) > 3.1 || back < -0.6 || back > s.range + 3
        })
        shadow(g, x, z, 3.67)
      } else if (id === 7 || id === 8 || id === 4) rock(g, w.color, x, 0, z, 0.467, 0.51, 0.536)
      else flower(g, x, 0, z, 1.17 + rand(i) * 0.639, [cream, red, gold, 0xff57ac][i % 4])
    }
    for (let i = 0; i < 9; i++) butterfly(s, rand(i) * 34 - 17, 1.56, rand(i + 32) * 36 - 18, i)
    for (const q of m.water) {
      pond(s, q.x, q.z, q.w, q.d)
      for (let k = 0; k < 24; k++) {
        const x = q.x + (rand(k) - 0.5) * q.w,
          z = q.z + (k % 2 ? 0.5 : -0.5) * q.d
        rock(g, k % 3 ? 0xb7926a : cream, x, 0.092, z, 0.21 + rand(k) * 0.576, 0.338, 0.527)
        if (k % 4 === 0)
          for (let j = 0; j < 4; j++)
            bar(
              g,
              0x529632,
              [x, 0.08, z],
              [x + (j - 2) * 0.16, 0.61 + rand(j) * 0.39, z + 0.055 * j],
              0.061,
            )
      }
    }
    // Windblown petals, snow and stardust travel with the active part of the level.
    const flecks = new T.InstancedMesh(
      MT.primitives.rock,
      new T.MeshBasicMaterial({
        color: [0xffef91, 0xffefa6, 0xfaffff, white, 0xffed8c, 0xff66cf, 0xc6ef78, 0xd3fbff, 0xffce6b][id],
      }),
      96,
    )
    live.add(flecks)
    flecks.frustumCulled = false
    const mote = new T.Object3D()
    anim((t) => {
      const p = a.p,
        snow = id === 3
      for (let j = 0; j < 96; j++) {
        const y = (rand(j) * 20 + t * (snow ? 1.33 : 0.49)) % 20
        mote.position.set(
          (Math.floor(p.x / 30 - rand(j) + 0.5) + rand(j)) * 30 + Math.sin(t + j),
          snow ? 20 - y : y,
          (Math.floor(p.z / 30 - rand(j + 95) + 0.5) + rand(j + 95)) * 30,
        )
        mote.scale.setScalar((snow ? 0.124 : 0.076) * (0.6 + 0.4 * Math.sin(j + t * 4)))
        mote.updateMatrix()
        flecks.setMatrixAt(j, mote.matrix)
      }
      flecks.instanceMatrix.needsUpdate = true
    })
    for (const q of m.pads) {
      if (q.kind === 'bowl') continue
      const lift = q.kind === 'lift',
        deck = id === 2 && q.kind === 'island' && q.z === -15,
        parent = lift || q.motion ? live : deck || q.scenery === 'pier' ? coast : g,
        platform = group(parent, q.x, q.y, q.z)
      if (q.motion)
        anim(() => {
          platform.position.x = q.x
        })
      if (lift) anim(() => (platform.visible = !!(a.lever || r.can8)))
      shadow(g, q.x, q.z, q.w + 1, q.d + 1)
      if (q.scenery) {
        summitDeck(platform, q, m.pads)
        continue
      }
      const h = deck ? 0.32 : ['climb', 'hay', 'ruin', 'island'].includes(q.kind) ? q.y : 0.716
      const finish = {
        hay: [0xdaa333, 0xffde65],
        island: deck ? [shoe, 0xbd703b] : [0xba6b3b, 0xffe19b],
        ice: [0x4ebfea, 0x99eeff],
        cheese: [gold, 0xffe854],
        circus: [0x852087, 0xff6b94],
        ruin: [0x787b59, 0x97b251],
        duct: [0x456173, 0xadbec9],
        moon: [0x534396, 0x91cbff],
      }[q.kind]
      box(
        platform,
        finish ? finish[0] : id === 4 ? gold : id === 8 ? 0x476896 : shoe,
        0,
        -h / 2,
        0,
        q.w,
        h,
        q.d,
      )
      box(
        platform,
        finish
          ? finish[1]
          : lift
            ? 0x3ae77d
            : q.kind === 'spring'
              ? red
              : id === 3
                ? white
                : id === 4
                  ? 0xffea53
                  : w.color,
        0,
        -0.091,
        0,
        q.w + 0.133,
        0.193,
        q.d + 0.125,
      )
      if (deck) for (let j = -4; j <= 4; j++) box(platform, shoe, j, 0.013, 0, 0.037, 0.02, q.d)
      if (q.kind === 'cheese')
        for (let i = 0; i < 7; i++)
          tube(
            platform,
            0xe78c27,
            (rand(i) - 0.5) * q.w * 0.8,
            0.016,
            (rand(i + 31) - 0.5) * q.d * 0.8,
            0.23 + rand(i + 56) * 0.414,
            0.021,
          )
      if (q.kind === 'hay')
        for (let j of [-1, 1]) box(platform, shoe, j * 0.976, -0.57, 0, 0.148, 1.231, q.d + 0.149)
      if (q.kind === 'belt') {
        const pitch = q.w / 5, stripes = group(live, q.x, q.y + 0.02, q.z)
        for (let j = 0; j < 5; j++) box(stripes, 0x233f56, j * pitch, 0, 0, 0.172, 0.026, q.d)
        batch(stripes)
        anim(() => {
          stripes.position.x = q.x - q.w / 2 + (a.clock * q.beltSpeed) % pitch
        })
      }
      if (q.kind === 'climb') for (let i = 1; i < 6; i++) paw(platform, 0, -i, q.d * 0.5 + 0.05, 0.817)
      if (q.kind === 'spring')
        for (let i = -1; i <= 1; i++) box(platform, cream, i * 0.83, 0.012, 0, 0.227, 0.027, q.d)
    }
    if (coast) {
      s.landmarks = batch(coast, true)
      for (const cell of s.landmarks) cell.userData.landmark = true
    }
    for (const q of m.spots) {
      const { x, z, type, n } = q
      if (type === 'secret' || type === 'seal') continue
      const portal = type === 'portal',
        off = portal && !MT.open(a.save, n),
        mini = type === 'mini'
      const label = portal
        ? n + ' · ' + worlds[n].entry + (off ? '  •  ' + worlds[n].cost + ' Dosen' : '')
        : type === 'guide'
          ? 'Teamprüfung'
          : type === 'mill' ? 'Mühlenaufwind' : q.label
      const sign = billboard(
        live,
        x,
        portal ? 3.48 : 2.924,
        z,
        label,
        off ? '#63365a' : mini ? '#ac3473' : type === 'boss' ? '#ab2d22' : '#0c6970',
        portal ? 0.99 : 0.8,
      )
      if (type === 'photo') {
        const camera = group(g, x, q.y, z)
        tube(camera, shoe, 0, 0.742, 0, 0.081, 1.475)
        box(camera, teal, 0, 1.491, 0, 1.056, 0.749, 0.388)
        ball(camera, dark, 0, 1.521, 0.184, 0.581, 0.581, 0.268)
        hoop(camera, gold, 0, 1.521, 0.316, 0.471)
      }
      anim((t) => {
        sign.visible =
          D(a.p, q) < (portal ? 33 : type === 'photo' || (id === 2 && type === 'npc') ? 5 : 17) &&
          !(type === 'guide' && (a.p.climb || a.p.swing)) &&
          !(type === 'boss' && r.can9) &&
          !(
            id === 2 &&
            ['cannon', 'inside', 'photo'].includes(type) &&
            q.y > 0 &&
            D(a.p, q) >
              Math.min(
                ...m.spots
                  .filter((o) => o.y > 0 && ['cannon', 'inside', 'photo'].includes(o.type))
                  .map((o) => D(a.p, o)),
              )
          ) &&
          (x - a.p.x) * Math.sin(s.yaw) + (z - a.p.z) * Math.cos(s.yaw) < 1.1
        sign.position.y = q.y + (portal ? 3.48 : 2.924) + Math.sin(t * 2 + n) * 0.075
      })
      if (portal || type === 'back') {
        hoop(g, off ? 0x695870 : gold, x, 1.736, z, 3.928, 3.991, 2.447).rotation.y = Math.atan2(x, z)
        tube(g, off ? 0x9884ad : teal, x, 0.034, z, 3.639, 0.05)
      } else if (['npc', 'friend', 'lara', 'diana'].includes(type)) {
        const f = puppet(live, id, false, type === 'friend' || type === 'diana')
        f.root.position.set(x, 0, z)
        shadow(g, x, z, 2.25)
        anim((t) => {
          f.root.rotation.y = Math.atan2(a.p.x - x, a.p.z - z)
          f.animate(t, {}, s.talk === (f.root.userData.cast ?? q.label))
        })
      } else if (mini || type === 'arcade') {
        prop(g, 'Flagge', x, z, 0.684)
        tube(g, 0xbd4993, x, 0.042, z, 2.264, 0.071)
      } else if (type === 'switch' || type === 'lever') {
        if (id === 3) prop(g, 'Schneemann', x, z - 1.1, 0.63)
        tube(g, shoe, x, 0.226, z, 1.646, 0.441)
        const light = ball(live, gold, x, 0.587, z, 1.263, 0.671, 1.269)
        if (id === 7 && type === 'switch') {
          if (n === 0) {
            box(g, dark, x, 1.14, z, 1.03, 0.94, 0.18)
            paw(g, x, 1.13, z + 0.11, 0.7, cream)
          } else if (n === 1) {
            const handle = group(live, x, 0.88, z)
            tube(handle, shoe, 0, 0.38, 0, 0.13, 0.8)
            ball(handle, red, 0, 0.8, 0, 0.36)
            anim(() => (handle.rotation.z = MT.lightOn(a, n) ? -0.72 : 0.72))
          } else {
            ball(g, gold, x, 1.06, z, 0.82, 0.68, 0.82)
            tube(g, gold, x, 0.91, z, 1.02, 0.13)
            ball(g, shoe, x, 1.45, z, 0.19)
          }
        }
        anim(
          () =>
            (light.material =
              MT.paints.get((type === 'lever' ? a.lever : MT.lightOn(a, n)) ? teal : gold) ||
              MT.paints.get(gold)),
        )
      }
    }
    if (m.hook) {
      const h = m.hook
      hoop(g, gold, h.x, h.y, h.z, 2.7)
      ball(g, red, h.x, h.y, h.z, 0.979)
      if (id === 4) {
        // Read the approach until the catch, then hold that direction across the centre.
        const { start, goal } = MT.swingTrial, band = group(live, h.x, 0.143, h.z)
        const green = 0x5ede43
        box(band, gold, -start - 1.65, 0, 0, 3.3, 0.04, 0.43)
        box(band, green, goal + 1.65, 0, 0, 3.3, 0.04, 0.43)
        for (const side of [-1, 1]) {
          box(band, side < 0 ? gold : green, side < 0 ? -start : goal, 0, 0, 0.18, 0.05, 2.15)
          chevron(band, cream, side * 0.68 - 0.6, 0, 0, pi / 2)
        }
        batch(band)
        anim(() => {
          if (a.p.swing || a.p.ground) {
            const from = a.p.swing?.from ?? Math.sign(a.p.x - h.x)
            band.rotation.y = from > 0 ? pi : 0
          }
        })
      }
    }
    if (!id) {
      const demo = group(live)
      box(demo, 0xc47c32, 0, 0.52, 0, 1, 1, 1)
      anim(() => demo.position.copy(a.crate))
    }
    if (id) {
      const d = m.stops[3],
        c = m.stops[2],
        p = m.plate || d
      if (id !== 4) {
        tube(g, red, p.x, 0.046, p.z, 3.34, 0.086)
        tube(g, gold, p.x, 0.1, p.z, 2.775, 0.033)
      }
      if ([2, 5].includes(id))
        hoop(g, teal, d.x, id === 2 ? 1.6 : 3.715, d.z, 3.92, 4, 3).rotation.y = pi / 2
      if (id === 6) {
        const idol = group(g, d.x, 0, d.z)
        ball(idol, gold, 0, 0.96, 0, 1.82, 1.65, 1.72)
        eyes(idol, 0.32, 1.173, 0.773, 2.17, true)
      }
      if (m.door) {
        box(g, 0x465977, d.x, 2.141, d.z, 1, 1.72, 8)
        for (const j of [-1, 1]) box(g, 0x587088, d.x, 0.684, d.z + j * 2.7, 1, 1.367, 2.6)
      }
      if (m.crate) {
        const crate = group(live)
        box(crate, 0xc77b31, 0, 0.504, 0, 1, 1, 1)
        for (const j of [-1, 1])
          bar(crate, cream, [-0.45, 0.486 + j * 0.431, 0.528], [0.45, 0.486 - j * 0.431, 0.528], 0.125)
        anim(() => crate.position.copy(a.crate))
      }
      const rival = puppet(live, id, true)
      rival.root.scale.setScalar(1.76)
      anim((t) => {
        rival.root.visible = !r.can9
        rival.root.position.set(c.x, 0.06, c.z)
        rival.root.rotation.y = Math.atan2(a.p.x - c.x, a.p.z - c.z)
        rival.animate(t, {}, s.talk === w.boss)
      })
      for (const f of m.foes) {
        const m = group(live)
        ball(m, w.color, 0, 0.521, 0, 1.254, 1.067, 1.24)
        eyes(m, 0.223, 0.67, 0.56)
        cone(m, dark, 0, 1.085, 0, 0.512, 0.642)
        batch(m)
        anim((t) => {
          m.visible = !f.stun
          m.position.set(f.x, Math.abs(Math.sin(4 * t + f.ox)) * 0.219, f.z)
          m.rotation.y = Math.atan2(a.p.x - f.x, a.p.z - f.z)
        })
      }
      const fish = m.items.filter((q) => q.type === 'fish')
      const forms = [
        [MT.primitives.pebble, gold],
        [MT.primitives.cone, 0xff741d],
        [MT.primitives.pebble, dark],
      ]
      const dummy = new T.Object3D()
      forms.forEach(([geo, color], j) => {
        const mesh = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ color }), fish.length)
        live.add(mesh)
        mesh.frustumCulled = false
        anim((t) => {
          let n = 0
          for (const q of fish) {
            if (r[q.key] || D(a.p, q) > 38) continue
            const v = Math.sin(t * 2.9 + q.n)
            dummy.position.set(q.x + [0, -0.412, 0.193][j], q.y + 0.914 + 0.113 * v, q.z + [0, 0, 0.163][j])
            dummy.rotation.set(0, 0, j === 1 ? -pi / 2 : 0)
            if (j === 0) dummy.scale.set(0.745, 0.443, 0.407)
            else if (j === 1) dummy.scale.set(0.492, 0.387, 0.31)
            else dummy.scale.setScalar(0.092)
            dummy.updateMatrix()
            mesh.setMatrixAt(n++, dummy.matrix)
          }
          mesh.count = n
          mesh.instanceMatrix.needsUpdate = true
        })
      })
      for (const q of m.items.filter((q) => q.type !== 'fish')) {
        const b = group(live, q.x, q.y, q.z)
        if (q.type === 'cat') {
          const k = cat(b, [fur, 0xff9340, cream, 0x56362d, 0x8a6647][q.n])
          k.root.scale.setScalar(1.29)
        } else if (q.type === 'relic') {
          box(b, 0xe94455, 0, 0.726, 0, 0.964, 0.892, 0.951)
          box(b, gold, 0, 0.726, 0, 0.188, 0.931, 0.988)
          hoop(b, gold, 0, 1.302, 0, 0.56)
        } else can(b, 0, 0.86, 0, 1.386)
        batch(b)
        anim((t) => {
          b.visible = !(q.type === 'summit' ? r.can1 : r[q.key])
          b.position.y = q.y + 0.18 + 0.173 * Math.sin(t * 3 + q.n)
          b.rotation.y = q.type === 'cat' ? Math.atan2(a.p.x - q.x, a.p.z - q.z) : t
        })
      }
    }
  }
  function duo(stage, a) {
    const { live, anim } = stage
    const martin = cast(live, 'Martin'),
      ted = cast(live, 'Ted'),
      ms = shadow(live, 0, 0, 2.5, 1.75),
      ts = shadow(live, 0, 0, 1.49, 1.23)
    stage.martinActor = martin
    stage.tedActor = ted
    ms.name = 'Schatten Martin'
    ts.name = 'Schatten Ted'
    const calm = stage.reducedMotion
    function chooseGrip(actor, p) {
      const swing = p?.swing
      if (swing === actor.hold) return
      actor.hold = swing
      if (!swing) return
      // Pick the near hand once. Orbiting the camera must never swap a loaded hand.
      const yaw = swing.nx || swing.nz ? Math.atan2(-swing.nx, -swing.nz) : p.yaw
      const side = Math.sin(stage.yaw - yaw) < 0 ? -1 : 1
      actor.root.userData.hand = side
      actor.grip.name = ''
      actor.grip = actor.grips[side === 1 ? 1 : 0]
      actor.grip.name = 'Griff ' + actor.root.userData.cast
      // Keep the last visible wrist position even when catching straight out of a swim.
      actor.catchPose = [actor.body, actor.grip.parent].map((joint) => ({
        joint, position: joint.position.clone(), rotation: joint.quaternion.clone(),
      }))
    }
    function reach(actor) {
      if (!actor.hold || actor.hold.time >= 0.14) return
      const remaining = 1 - T.MathUtils.smoothstep(actor.hold.time, 0, 0.14)
      for (const { joint, position, rotation } of actor.catchPose) {
        joint.position.lerp(position, remaining)
        joint.quaternion.slerp(rotation, remaining)
      }
    }
    function yarn(actor, name) {
      const rope = tube(live, red, 0, 0, 0, 0.067, 1),
        hand = vec(), line = vec(), up = vec(0, 1, 0)
      rope.name = 'Wollfaden ' + name
      actor.grip = actor.grips[1]
      actor.grip.name = 'Griff ' + name
      return (p) => {
        rope.visible = !!(p?.swing && actor.root.visible && a.map.hook)
        if (!rope.visible) return
        actor.grip.getWorldPosition(hand)
        line.copy(a.map.hook).sub(hand)
        rope.position.copy(hand).addScaledVector(line, 0.5)
        rope.scale.y = line.length()
        rope.quaternion.setFromUnitVectors(up, line.normalize())
      }
    }
    const martinThread = yarn(martin, 'Martin'), tedThread = yarn(ted, 'Ted')
    if (a.map.vault && a.id <= 4) {
      const transform = MT.disguise(live, a.id)
      anim((t) => transform(t, a))
    }
    const carton = group(live),
      wing = group(martin.body, 0, 1.96, 0)
    box(carton, 0xc77e39, 0, 0.798, 0, 1.62, 1.6, 1.62)
    box(carton, 0xf2bd70, 0, 1.606, 0, 0.252, 0.045, 1.65)
    box(carton, dark, 0, 1.194, 0.823, 0.927, 0.228, 0.024)
    eyes(carton, 0.228, 1.196, 0.839)
    for (let j of [-1, 1]) {
      bar(wing, shoe, [j * 0.951, -1.343, 0.035], [j * 1.604, 0.224, 0], 0.075)
      ball(wing, j === 1 ? gold : red, j * 0.817, 0.234, 0, 2.223, 0.186, 1.67).rotation.z = j * 0.159
    }
    const arrow = group(live)
    cone(arrow, gold, 0, 0, 0.34, 0.483, 0.686).rotation.x = pi / 2
    tube(arrow, gold, 0, 0, 0, 0.148, 0.531).rotation.x = pi / 2
    const burst = group(live),
      stars = Array.from({ length: 12 }, (_, j) => rock(burst, j % 2 ? gold : cream, 0, 0, 0, 0.14))
    const swoosh = hoop(live, cream, 0, 1, 0, 3.08, 3.08, 0.45)
    swoosh.rotation.x = pi / 2
    const dust = Array.from({ length: 5 }, () => ball(live, cream, 0, 0, 0, 0.12))
    const throwFish = group(live)
    ball(throwFish, gold, 0, 0, 0, 0.49, 0.42, 0.86)
    cone(throwFish, red, 0, 0, -0.49, 0.47, 0.42).rotation.x = pi / 2
    const prize = can(live, 0, 0, 0, 1.14)
    batch(prize)
    let spark = 0,
      foodTime = 0,
      sidestep = 0
    stage.sparkle = (kind) => {
      if (kind === 'fish' || kind === 'can') foodTime = kind === 'can' ? 1.1 : 0.48
      spark = 0.52
      burst.position.set(a.p.x, a.p.y + 0.77, a.p.z)
    }
    function foot(q, p) {
      const floor = Math.max(
        0,
        ...a.map.pads
          .filter(
            (o) =>
              !o.off &&
              (o.kind !== 'lift' || a.lever || (!a.map.room && a.record.can8)) &&
              MT.inside(p, o, 0.18) &&
              (p.y >= o.y - 0.075 || (p.climbPad === o && p.ledge >= 0.4)),
          )
          .map((o) => o.y),
        a.map.water.some((o) => MT.inside(p, o)) ? a.tide : 0,
        a.map.ramp && MT.inside(p, a.map.ramp) && p.ground ? p.y : 0,
      )
      q.position.set(p.x, floor + 0.106, p.z)
    }
    anim((t, dt) => {
      const p = a.p,
        m = a.martin,
        k = a.ted || m
      chooseGrip(martin, m)
      chooseGrip(ted, a.ted)
      prize.visible = !!p.cheer || (!a.id && a.save.ending && D(p, { x: 14, z: 11.5 }) < 4)
      if (prize.visible) {
        prize.position.set(p.x, p.y + 2.96 + 0.14 * Math.cos(t * 4), p.z)
        prize.rotation.y = t * 3
      }
      spark = Math.max(0, spark - dt)
      burst.visible = !!spark
      if (spark)
        stars.forEach((star, i) => {
          const u = 1 - spark / 0.52
          star.position.set(
            Math.sin(i * 2.4) * u * 1.514,
            u * (4 + (i % 3)) - u * u * 3,
            Math.cos(i * 2.4) * u * 1.514,
          )
          star.scale.setScalar(0.24 * (1 - u))
        })
      swoosh.visible = !!p.spin
      swoosh.position.set(p.x, p.y + 1, p.z)
      swoosh.rotation.y = Math.sin(t * 24) * 0.2
      dust.forEach((m, j) => {
        const u = (t * 2 + j * 0.2) % 1
        m.visible = !calm.matches && !!((p.footing && !p.swim && p.moving > 0.55) || p.dive)
        if (m.visible) {
          m.position.set(
            p.x - u * Math.sin(p.yaw) + 0.2 * Math.cos(j * 3),
            p.y + 0.03 + u * (p.dive ? 2 : 0.37),
            p.z - u * Math.cos(p.yaw),
          )
          m.scale.setScalar(0.23 * (1 - u))
        }
      })
      throwFish.visible = !!a.flying
      if (a.flying) {
        throwFish.position.copy(a.flying)
        throwFish.rotation.y = Math.atan2(a.flying.vx, a.flying.vz)
        throwFish.rotation.z = t * 12
      }
      martin.root.visible = !m.hidden && !a.tiny
      const dip = m.swing ? (m.swing.dip || 0) * (1 - m.swing.pull) : m.dive ? 1.61 : m.swim ? 0.525 : 0
      martin.root.position.set(m.x, m.y + (a.driving ? 1.13 : 0) - dip, m.z)
      martin.root.rotation.y = m.yaw
      const threat = a.boss || a.map.foes.find((q) => !q.stun && D(k, q) < 5)
      m.alert = k.alert = !!threat
      martin.animate(t, m, stage.talk === 'Martin', a.carry, calm.matches)
      reach(martin)
      foot(ms, m)
      carton.visible = p.hidden && !a.tiny
      carton.position.copy(p)
      carton.rotation.y = p.yaw
      ted.root.visible = !k.hidden && !a.tiny
      ts.visible = !!a.ted
      wing.visible = !a.tiny && (!!m.glide || (!!a.flight && a.id === 1))
      if (wing.visible)
        martin.arms.forEach((arm, i) => arm.rotation.set(0, 0, (i ? 1 : -1) * pi / 2))
      const fish = threat || a.map.items.find((q) => q.type === 'fish' && !a.record[q.key] && D(k, q) < 4)
      const look = fish
        ? clamp(Math.sin(Math.atan2(fish.x - k.x, fish.z - k.z) - k.yaw - (a.ted ? 0 : pi)), -0.8, 0.8)
        : 0
      if (a.ted) {
        ted.root.position.set(k.x, k.y, k.z)
        ted.root.rotation.y = k.yaw
        foot(ts, k)
        // Both actors initially occupy the same gameplay point. Let them lean
        // apart across the screen without moving the plate or interaction targets.
        const c = Math.cos(stage.yaw),
          sn = Math.sin(stage.yaw)
        const gap = (k.x - m.x) * c - (k.z - m.z) * sn
        const overlap = Math.max(0, 1 - Math.hypot(k.x - m.x, k.z - m.z, k.y - m.y))
        const side = gap < -0.12 ? -1 : gap > 0.12 ? 1 : Math.sign(sidestep) || 1
        sidestep += (overlap * side - sidestep) * (1 - Math.exp(-dt * 19))
        const amount = sidestep * (a.returning ? 0.42 : 0.54)
        for (const part of [ted.root, ts]) {
          part.position.x += amount * c
          part.position.z -= amount * sn
        }
        for (const part of [martin.root, ms]) {
          part.position.x -= amount * c
          part.position.z += amount * sn
        }
      } else {
        sidestep = 0
        const pos = martin.pack.localToWorld(vec(0.023, 0.181, 0.137))
        ted.root.position.copy(pos)
        ted.root.rotation.y = m.yaw + pi + martin.body.rotation.y
      }
      foodTime = Math.max(0, foodTime - dt)
      ted.animate(t, k, !a.ted, look, stage.talk === 'Ted', {
        food: Math.min(1, foodTime * 1.6),
        dim: stage.night || a.map.vault,
        hook: a.map.hook,
        shoulder: m.swing || m.coast ? martin.root.userData.hand : Math.sign(Math.sin(stage.yaw - m.yaw)),
        calm: calm.matches,
        dt,
      })
      // Read the animated hand and paw after both screen-space separation offsets.
      reach(ted)
      martinThread(m)
      tedThread(a.ted)
      const target = a.radar && a.target()
      arrow.visible = !!target
      if (target) {
        arrow.position.set(p.x, p.y + 2.98, p.z)
        arrow.rotation.y = Math.atan2(target.x - p.x, target.z - p.z)
      }
    })
  }
  class Stage {
    constructor(canvas) {
      this.canvas = canvas
      this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
      this.renderer = new T.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
      this.camera = new T.PerspectiveCamera(49, 1, 0.07, 120)
      this.quality = 1
      this.resize()
    }
    resize() {
      const w = innerWidth,
        h = innerHeight
      this.renderer.setPixelRatio(Math.min(devicePixelRatio, [0.73, 1.27, 2][this.quality]))
      this.renderer.setSize(w, h, false)
      this.camera.aspect = w / h
      this.camera.updateProjectionMatrix()
    }
    dispose() {
      if (!this.scene) return
      const geo = new Set(Object.values(MT.primitives)),
        mats = new Set(MT.paints.values())
      this.scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        if (
          o.geometry &&
          !o.geometry.userData.castGeometry &&
          o.geometry !== plane &&
          !o.isSprite &&
          !geo.has(o.geometry)
        )
          o.geometry.dispose()
        if (o.material && !mats.has(o.material) && o.material !== shadowMat) {
          if (!MT.faces.owns(o.material.map)) o.material.map?.dispose()
          o.material.dispose()
        }
      })
      this.scene.background.dispose()
      this.scene.clear()
    }
    build(a = null) {
      this.dispose()
      this.a = a
      this.run = 0
      this.menu = !a
      const bayEntrance = a?.id === 2 && !a.map.room && a.p.z === 33
      this.yaw = bayEntrance ? 0.36 : 0
      this.pitch = bayEntrance ? 0.29 : 0.334
      this.range = 7.65
      this.manualOrbit = false
      this.focus = null
      this.arm = null
      this.hits = []
      this.blocks = []
      this.landmarks = []
      this.sparkle = null
      this.tedHit = this.petTed = null
      this.martinActor = null
      this.tedClose = null
      this.scene = new T.Scene()
      this.live = group(this.scene)
      this.solid = group(this.scene)
      this.effects = []
      this.anim = (fn) => this.effects.push(fn)
      this.hit = (id, x, y, z, w, h) =>
        this.hits.push({
          id,
          box: new T.Box3(vec(x - w / 2, y - h / 2, z - 0.3), vec(x + w / 2, y + h / 2, z + 0.3)),
        })
      atmosphere(this, a?.id || 0, this.menu)
      if (this.menu) garden(this)
      else {
        if (a.map.room) MT.drawRoom(this, a)
        else {
          landscape(this, a)
          MT.drawField(this, a)
        }
        duo(this, a)
      }
      this.cells = batch(this.solid, !this.menu).concat(this.landmarks)
    }
    pick(x, y) {
      const ray = new T.Raycaster()
      ray.setFromCamera({ x: (2 * x) / innerWidth - 1, y: 1 - (2 * y) / innerHeight }, this.camera)
      if (this.tedHit?.radius > 0 && ray.ray.intersectsSphere(this.tedHit)) return 'pet'
      let best = Infinity,
        name
      for (const h of this.hits) {
        const hit = ray.ray.intersectBox(h.box, vec())
        if (hit && hit.distanceTo(this.camera.position) < best) {
          best = hit.distanceTo(this.camera.position)
          name = h.id
        }
      }
      return name
    }
    draw(t, dt) {
      for (const animate of this.effects) animate(t, dt)
      const cam = this.camera,
        asp = cam.aspect
      if (this.menu) {
        const thin = asp < 0.97,
          r = this.run,
          x = thin ? 1.938 : asp < 1.4 ? 0.397 : 0
        cam.fov = thin ? Math.max(54, Math.min(74, 33 / asp)) : 37.5
        cam.position.set(
          x + 0.049 * Math.sin(t * 0.4),
          2.32 + 0.23 * r,
          7.16 + (thin ? 0.77 : 0) - r * 2.29,
        )
        cam.lookAt(x - r * 0.728, thin ? 1.948 : 1.529 + r * 0.14, 0)
      } else {
        const a = this.a, p = a.p
        let dist = this.range + Math.min(1.5, p.y * 0.17) + a.look * 0.833 + (a.boss ? 4 : 0)
        this.canvas.style.filter = p.dive ? 'saturate(.68) hue-rotate(18deg) brightness(.75)' : ''
        cam.fov = asp < 0.92 ? 66 : 53
        const at = vec(
          p.x + clamp(p.vx * 0.072, -0.75, 0.75),
          p.y * 0.94 + (a.tiny ? 0.55 : p.cat ? 0.84 : 1.29),
          p.z + clamp(p.vz * 0.072, -0.75, 0.75),
        )
        // Share the frame with the landing, keeping stick axes and manual orbit unchanged.
        // Remember the spring as a take-off even though it never reports a grounded frame.
        const floor = p.support || (!p.ground && p.takeoff)
        const index = floor?.scenery ? a.map.pads.indexOf(floor) : -1
        const next = index >= 0 && index < 5 ? a.map.pads[index + 1] : null
        // At rest on the mill, show where the unlocked updraft starts.
        // A manual camera move always takes priority, including on the way up.
        let lift = 0, extra = 0
        if (index === 5 && a.id === 1 && a.record.can10 && p.ground && p.idle > 0.45 &&
            !this.manualOrbit && !this.reducedMotion.matches) {
          const wind = a.map.spots.find(q => q.type === 'mill')
          const angle = Math.atan2(p.x - wind.x, p.z - wind.z) - (asp < 0.92 ? 0.34 : 0.46) - this.yaw
          this.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * (1 - Math.exp(-dt * 1.7))
          lift = 0.18
          extra = asp < 0.92 ? 3.7 : 1.45
        }
        if (next && D(p, next) < 9) {
          const dx = next.x - p.x, dz = next.z - p.z
          const across = Math.abs(dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw))
          at.x += dx * 0.43
          at.z += dz * 0.43
          at.y += (next.y + 0.42 - at.y) * 0.35
          lift = this.reducedMotion.matches ? 0.15 : 0.27
          extra = asp < 0.92 ? 1.45 + across * 0.68 : 0.85
        } else if (a.map.hook && a.has(7)) {
          const h = a.map.hook, weight = p.swing ? 1 : clamp((8 - D(p, h)) / 3, 0, 1)
          at.x += (h.x - p.x) * 0.32 * weight
          at.z += (h.z - p.z) * 0.32 * weight
          at.y += (h.y - at.y) * 0.34 * weight
          extra = (asp < 0.92 ? 4.8 : 2.3) * weight
        }
        const ease = this.focus ? 1 - Math.exp(-dt * 8) : 1
        this.lift = (this.lift || 0) * (1 - ease) + lift * ease
        this.extra = (this.extra || 0) * (1 - ease) + extra * ease
        dist += this.extra
        if (!this.focus) this.focus = at
        this.focus.lerp(at, 1 - Math.exp(-dt * 15))
        const pitch = clamp(this.pitch + this.lift + (a.boss ? 0.27 : 0) + (p.vy < -4 ? 0.07 : 0), -0.08, 1.25)
        const dir = vec(
          Math.sin(this.yaw) * Math.cos(pitch),
          Math.sin(pitch),
          Math.cos(this.yaw) * Math.cos(pitch),
        )
        let arm = dist
        for (const q of [...this.blocks, ...a.map.walls, ...a.map.pads]) {
          if (q.off || (q.kind === 'lift' && !a.lever && (a.map.room || !a.record.can8))) continue
          const bottom =
            q.kind && !['hay', 'climb', 'ruin', 'island', 'fence'].includes(q.kind) ? q.y - 0.84 : -0.2
          const b = new T.Box3(
            vec(q.x - q.w / 2 - 0.16, bottom, q.z - q.d / 2 - 0.16),
            vec(q.x + q.w / 2 + 0.16, q.y + 0.11, q.z + q.d / 2 + 0.16),
          )
          if (b.containsPoint(this.focus)) continue
          const hit = new T.Ray(this.focus, dir).intersectBox(b, vec())
          if (hit) arm = Math.max(1.48, Math.min(arm, hit.distanceTo(this.focus) - 0.28))
        }
        if (a.map.room && !a.map.arena) {
          for (const [axis, max] of [
            ['x', a.map.room === 'reef' || a.map.room === 'fridge' ? 12.5 : 10],
            ['z', 17],
            ['y', 16.8],
          ]) {
            if (Math.abs(dir[axis]) > 0.001 && (axis !== 'y' || dir.y > 0))
              arm = Math.min(arm, (Math.sign(dir[axis]) * max - this.focus[axis]) / dir[axis])
          }
        }
        arm = Math.max(1.05, arm)
        this.arm =
          this.arm === null || arm < this.arm ? arm : this.arm + (arm - this.arm) * (1 - Math.exp(-dt * 6))
        cam.position.copy(this.focus).addScaledVector(dir, this.arm)
        cam.position.y = Math.max(0.65, cam.position.y)
        cam.lookAt(this.focus)
        for (const cell of this.cells)
          cell.visible =
            cell.userData.landmark ||
            cell.boundingSphere.center.distanceTo(cam.position) <
            [27, 43, 63][this.quality] + cell.boundingSphere.radius
      }
      cam.updateProjectionMatrix()
      this.renderer.render(this.scene, cam)
    }
  }
  Object.assign(MT, { Stage, puppet, batch, shadow, billboard })
})()

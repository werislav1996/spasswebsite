// Shared toy pieces. The garden, album dioramas and adventure use the same joint rigs.
;(() => {
  const T = THREE,
    pi = Math.PI
  const primitives = {
    ball: new T.SphereGeometry(0.5, 16, 12),
    rock: new T.DodecahedronGeometry(0.55, 0),
    box: new T.BoxGeometry(),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 18),
    cone: new T.ConeGeometry(0.5, 1, 14),
    hoop: new T.TorusGeometry(0.43, 0.07, 8, 32),
    cap: new T.CapsuleGeometry(0.5, 0.55, 5, 12),
  }
  const paints = new Map()
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group()
    parent.add(g)
    g.position.set(x, y, z)
    return g
  }
  function make(g, k, c, x, y, z, w, h = w, d = w) {
    if (!paints.has(c)) paints.set(c, new T.MeshLambertMaterial({ color: c }))
    const m = new T.Mesh(primitives[k], paints.get(c))
    m.position.set(x, y, z)
    m.scale.set(w, h, d)
    g.add(m)
    return m
  }
  const [ball, rock, box, tube, cone, hoop, cap] = Object.keys(primitives).map(
    (k) =>
      (g, ...args) =>
        make(g, k, ...args),
  )
  const dark = 0x302035,
    shoe = 0x693425,
    gold = 0xffb621,
    cream = 0xfff5d5,
    red = 0xe33928,
    teal = 0x008988,
    fur = 0x62687a,
    light = 0xa1a2ab,
    skin = 0xffae76
  function bar(g, c, a, b, r = 0.06) {
    const v = new T.Vector3(...b).sub(new T.Vector3(...a)),
      mid = new T.Vector3(...a).addScaledVector(v, 0.5)
    const m = tube(g, c, mid.x, mid.y, mid.z, r, v.length(), r)
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())
    return m
  }
  function paw(g, x, y, z, s, c = cream) {
    const p = group(g, x, y, z)
    ball(p, c, 0, 0, 0, 0.52 * s, 0.43 * s, 0.16 * s)
    for (let i = -1; i < 3; i++) {
      const a = (i - 0.5) * 0.61
      ball(
        p,
        c,
        Math.sin(a) * 0.38 * s,
        Math.cos(a) * 0.38 * s,
        0.01,
        0.185 * s,
        0.22 * s,
        0.12 * s,
      ).rotation.z = -a
    }
    return p
  }
  function eyes(g, x, y, z, s = 1, cat = false) {
    const parts = []
    for (const j of [-1, 1]) {
      const q = group(g, j * x, y, z)
      parts.push(q)
      ball(q, cat ? 0xf5c440 : 0xfffaf0, 0, 0, 0, 0.154 * s, 0.197 * s, 0.105 * s)
      ball(q, cat ? dark : 0x553724, -j * 0.012 * s, 0, 0.035 * s, 0.102 * s, 0.145 * s, 0.075 * s)
      ball(q, 0x1b1724, -j * 0.015 * s, 0.004 * s, 0.05 * s, 0.073 * s, 0.121 * s, 0.064 * s)
      ball(q, 0xffffff, -0.024 * s, 0.042 * s, 0.082 * s, 0.034 * s)
    }
    return parts
  }
  function blink(parts, t) {
    for (const m of parts) m.scale.y = t % 4.17 < 0.1 || t % 7.4 < 0.07 ? 0.1 : 1
  }
  function burger(g, x, y, z, s = 1) {
    const b = group(g, x, y, z)
    b.scale.setScalar(s)
    ball(b, 0xeb892e, 0, -0.08, 0, 0.52, 0.17, 0.52)
    tube(b, 0x72331b, 0, -0.02, 0, 0.55, 0.094)
    box(b, 0xffd126, 0, 0.028, 0, 0.43, 0.045, 0.42).rotation.y = 0.38
    for (let i = 0; i < 9; i++)
      ball(b, 0x77be20, Math.cos(i * 0.7) * 0.22, 0.058, Math.sin(i * 0.7) * 0.22, 0.145, 0.065, 0.14)
    tube(b, red, 0, 0.079, 0, 0.49, 0.048)
    ball(b, 0xffa534, 0, 0.136, 0, 0.55, 0.21, 0.55)
    for (let j = 0; j < 11; j++)
      ball(
        b,
        cream,
        0.19 * Math.cos(j * 2),
        0.226 - (j % 3) * 0.015,
        0.15 * Math.sin(j * 2),
        0.018,
        0.011,
        0.036,
      )
    return b
  }
  function bag(g, x, y, z) {
    const b = group(g, x, y, z)
    cap(b, 0x005363, 0, 0, 0, 0.85, 0.57, 0.59)
    cap(b, teal, 0, 0.02, 0.04, 0.81, 0.53, 0.63)
    ball(b, 0x004453, 0, 0.38, 0, 0.79, 0.19, 0.61)
    ball(b, dark, 0, 0.434, 0, 0.72, 0.1, 0.52)
    for (let j of [-1, 1]) {
      cap(b, 0x13a398, j * 0.395, -0.1, 0, 0.24, 0.3, 0.38)
      box(b, 0x86432c, j * 0.225, 0, 0.307, 0.078, 0.61, 0.052)
      box(b, gold, j * 0.225, 0.14, 0.343, 0.12, 0.095, 0.05)
    }
    cap(b, 0xe5742c, 0, -0.1, 0.32, 0.5, 0.25, 0.21)
    paw(b, 0, -0.141, 0.434, 0.28)
    return b
  }
  // Generic heads also serve as a local fallback if a portrait did not load.
  function catHead(head, color) {
    const ears = []
    ball(head, color, 0, 0.05, 0, 0.88, 0.76, 0.712)
    for (const j of [-1, 1]) {
      const a = group(head, 0.266 * j, 0.293, -0.015)
      ears.push(a)
      cone(a, color, 0, 0.101, 0, 0.345, 0.394, 0.247)
      cone(a, 0xec9196, 0, 0.104, 0.052, 0.223, 0.256, 0.177)
      ball(head, light, j * 0.253, -0.032, 0.097, 0.349, 0.34, 0.39)
      ball(head, 0xcccad0, 0.096 * j, -0.084, 0.309, 0.224, 0.152, 0.14)
      for (let i = 0; i < 3; i++)
        bar(
          head,
          cream,
          [j * 0.148, -0.083 + i * 0.027, 0.377],
          [j * (0.43 + i * 0.022), -0.17 + i * 0.086, 0.389],
          0.008,
        )
    }
    for (let j = -1; j <= 1; j++)
      ball(head, 0x414554, j * 0.081, 0.302, 0.223, 0.04, 0.139, 0.061).rotation.z = j * -0.23
    const gaze = eyes(head, 0.159, 0.083, 0.306, 1.15, true)
    ball(head, 0x422738, 0, -0.019, 0.38, 0.102, 0.072, 0.065)
    ball(head, 0xe18591, 0, -0.013, 0.404, 0.061, 0.038, 0.029)
    const mouth = ball(head, dark, 0, -0.149, 0.33, 0.11, 0.04, 0.065)
    ball(mouth, 0xff8286, 0, -0.22, 0.35, 0.6, 0.55, 0.6)
    return {
      ears,
      mouth,
      animate(t, p, talk, look, asleep) {
        blink(gaze, asleep ? 0 : t)
        mouth.scale.y = talk ? 0.151 + Math.sin(t * 20) * 0.06 : p.vy < -5 || p.spin ? 0.12 : 0.035
      },
    }
  }
  function cat(g, color = fur) {
    const root = group(g),
      body = group(root),
      head = group(body, 0, 0.62, 0),
      face = catHead(head, color),
      { ears, mouth } = face,
      feet = [],
      tail = group(body, 0.13, 0.24, -0.19)
    const grips = []
    ball(body, color, 0, 0.34, 0, 0.5, 0.64, 0.51)
    ball(body, light, 0, 0.32, 0.143, 0.38, 0.46, 0.32)
    for (const j of [-1, 1]) {
      for (let i = 0; i < 2; i++) {
        const leg = group(body, j * 0.179, i ? 0.42 : 0.23, i ? 0.185 : -0.09)
        cap(leg, color, 0, -0.108, 0, 0.167, 0.19, 0.175)
        const pad = ball(leg, light, 0, -0.233, 0.043, 0.189, 0.15, 0.218)
        if (i) grips.push(pad)
        for (let n = -1; n <= 1; n++) ball(leg, 0xc7c4c2, n * 0.048, -0.245, 0.115, 0.06, 0.075, 0.088)
        feet.push(leg)
      }
    }
    for (let i = 0; i < 8; i++)
      ball(tail, i > 5 ? 0x3a4152 : color, 0.31 * Math.sin(i * 0.38), i * 0.087, -0.095 * i, 0.145)
    function animate(t, p = {}, pack = false, look = 0, talk = false) {
      const sleep = p.idle > 15,
        step = Math.sin(p.stride || 0) * (p.moving || 0),
        fast = p.sprint || 0
      body.position.y = Math.abs(step) * 0.055 + Math.sin(t * 3) * 0.013 - (sleep ? 0.16 : 0)
      head.rotation.set(
        sleep ? 0.42 : Math.sin(t * 2) * 0.07 + (p.vy < -6 ? -0.22 : 0),
        look + Math.sin(t * 1.83) * 0.18,
        0.08 * Math.sin(t * 2.8) + fast * 0.18,
      )
      head.position.x = pack ? fast * 0.18 + 0.08 * Math.sin(t * 2) : 0
      for (const [i, a] of ears.entries())
        a.rotation.z =
          (i ? -1 : 1) * (0.28 + Math.sin(t * 5 + i) * 0.09 + (p.vy < -6 ? 0.74 : 0) + fast * 0.23)
      if (p.alert || p.stamp || p.toss) {
        head.rotation.x -= 0.17
        for (const [i, ear] of ears.entries()) ear.rotation.z += (i ? -1 : 1) * (p.alert ? 0.72 : 0.34)
      }
      tail.rotation.z = Math.sin(t * (p.alert ? 8 : 3.4)) * 0.69
      tail.rotation.x = pack ? 2.4 : 0.18
      feet.forEach((f, i) => {
        f.rotation.x = pack
          ? i % 2
            ? -1 - fast * 0.3 + Math.sin(t * 4 + i) * 0.15
            : -0.1
          : step * (i === 0 || i === 3 ? 1 : -1)
        f.rotation.z = p.spin || p.jumps === 2 || p.stamp || p.push || p.toss ? (i < 2 ? -1 : 1) * 1.55 : 0
        if (p.swing && i % 2) f.rotation.set(-2.47, 0, i === 3 ? 1.07 : -1.07)
      })
      if (p.swing) head.position.x -= 0.127 * (root.userData.hand || 1)
      face.animate(t, p, talk, look, sleep)
    }
    return { root, body, head, feet, ears, tail, animate, mouth, grips }
  }
  function humanHead(head, man, lara, hair) {
    ball(head, skin, 0, 0.237, 0, 1.007, 1.024, 0.926)
    ball(head, skin, 0, 0.044, 0.068, 0.877, 0.698, 0.806)
    if (man) {
      ball(head, 0xbb6941, 0, -0.029, 0.078, 0.84, 0.587, 0.765)
      ball(head, skin, 0, 0.021, 0.109, 0.845, 0.595, 0.754)
      for (let j = -6; j <= 6; j++)
        ball(head, 0xbb693e, j * 0.042, -0.237 + 0.0023 * j * j, 0.328 - j * j * 0.001, 0.015)
    }
    const gaze = eyes(head, 0.18, 0.212, 0.428, 0.91)
    for (let j of [-1, 1]) {
      ball(head, skin, 0.483 * j, 0.139, 0, 0.171, 0.271, 0.202)
      ball(head, 0xec8057, 0.517 * j, 0.144, 0.073, 0.087, 0.154, 0.076)
      ball(head, hair, j * 0.183, 0.348, 0.431, 0.235, 0.06, 0.067).rotation.z = j * 0.18 - 0.09
      ball(head, 0xef8657, j * 0.28, 0.066, 0.385, 0.117, 0.055, 0.043)
      if (man) cap(head, hair, j * 0.446, 0.38, -0.05, 0.124, 0.266, 0.372)
      else cap(head, hair, j * 0.444, 0.156, -0.17, 0.322, 0.74, 0.505)
    }
    ball(head, skin, 0, 0.124, 0.463, 0.177, 0.175, 0.184)
    if (!man) hoop(head, gold, 0.074, 0.071, 0.53, 0.054, 0.069, 0.043)
    const mouth = ball(head, 0x742e2b, 0, -0.061, 0.469, 0.32, 0.084, 0.057)
    mouth.rotation.z = 0.069
    ball(mouth, cream, 0, 0.14, 0.1, 0.929, 0.475, 0.9)
    for (const j of [-1, 1]) ball(head, 0x874125, j * 0.155, -0.034, 0.452, 0.053, 0.038, 0.04)
    ball(head, hair, 0, 0.517, -0.08, 1.045, 0.619, 0.932)
    for (let i = 0; i < 6; i++) {
      const q = ball(
        head,
        i % 2 ? hair : man ? 0x764326 : 0x53301f,
        (i - 2.5) * 0.123,
        0.62 + Math.sin(i) * 0.036,
        0.222,
        0.409,
        0.258,
        0.43,
      )
      q.rotation.z = 0.46
    }
    if (!man) ball(head, hair, 0, 0.43, -0.477, 0.756, 0.81, 0.513)
    if (!man && !lara) ball(head, hair, 0, 0.716, -0.474, 0.515, 0.493, 0.552)
    return {
      mouth,
      animate(t, p, talk) {
        blink(gaze, t)
        mouth.scale.y = talk ? 0.14 + Math.sin(t * 21) * 0.073 : 0.074
      },
    }
  }
  function human(g, name = 'Martin', identity) {
    const root = group(g),
      body = group(root, 0, 0.76, 0),
      head = group(body, 0, 0.937, 0.01),
      arms = [],
      legs = [],
      knees = [],
      boots = []
    const grips = []
    const man = name === 'Martin',
      lara = name === 'Lara',
      hair = man ? 0x60351d : lara ? 0x4b291c : 0x332129
    const face = MT.faces?.attach(head, identity) || humanHead(head, man, lara, hair)
    const tone = face.skin || skin,
      mouth = face.mouth
    const shirt = man ? red : lara ? 0x19865d : 0x8745ac
    cap(body, shirt, 0, 0.385, 0, 0.786, 0.6, 0.556)
    ball(body, 0x17395e, 0, 0, 0, 0.718, 0.37, 0.52)
    tube(body, shoe, 0, 0.106, 0, 0.733, 0.11, 0.54)
    box(body, gold, 0, 0.1, 0.28, 0.16, 0.123, 0.04)
    tube(body, tone, 0, 0.8, 0, 0.34, 0.35)
    ball(body, cream, 0, 0.76, 0.039, 0.431, 0.089, 0.421)
    for (const j of [-1, 1]) {
      const arm = group(body, j * 0.38, 0.617, 0),
        leg = group(body, j * 0.188, -0.015, 0)
      arms.push(arm)
      legs.push(leg)
      cap(arm, shirt, 0, -0.102, 0, 0.306, 0.225, 0.312)
      cap(arm, tone, 0, -0.337, 0, 0.22, 0.286, 0.228)
      grips.push(ball(arm, tone, 0, -0.571, 0.035, 0.268, 0.282, 0.286))
      ball(arm, tone, -j * 0.101, -0.515, 0.131, 0.134, 0.161, 0.143)
      const knee = group(leg, 0, -0.3, 0),
        boot = group(knee, 0, -0.299, 0)
      knees.push(knee)
      boots.push(boot)
      cap(leg, 0x265993, 0, -0.166, 0, 0.316, 0.317, 0.355)
      cap(knee, 0x265993, 0, -0.092, 0, 0.313, 0.243, 0.346)
      cap(knee, 0x3375b0, 0, -0.176, 0, 0.33, 0.1, 0.34)
      ball(boot, shoe, 0, 0, 0.075, 0.373, 0.313, 0.545)
      ball(boot, 0xffd692, 0, -0.094, 0.075, 0.384, 0.123, 0.55)
      for (let i = 0; i < 2; i++)
        box(boot, cream, 0, 0.09 - i * 0.036, 0.212 + i * 0.04, 0.2, 0.032, 0.064)
      if (man) {
        cap(body, 0x643824, j * 0.255, 0.54, 0.218, 0.102, 0.427, 0.109)
        box(body, gold, j * 0.255, 0.48, 0.277, 0.118, 0.089, 0.04)
      }
    }
    const pack = man ? bag(body, 0, 0.355, -0.354) : null
    if (pack) pack.rotation.y = pi
    function animate(t, p = {}, talk = false, carry = false, calm = false) {
      const air = p.ground === false,
        hang = p.swing,
        hand = root.userData.hand || 1,
        phase = Math.sin(p.stride || 0),
        step = hang || p.climb || air ? 0 : phase * (p.moving || 0),
        ledge = p.ledge || 0,
        over = T.MathUtils.smoothstep(ledge, 0.56, 1),
        brace = p.climbPad ? T.MathUtils.smoothstep(p.y - p.climbPad.y, -1.65, -1) : 0,
        rise = T.MathUtils.smoothstep(p.vy || 0, 0, 9),
        fall = T.MathUtils.smoothstep(-(p.vy || 0), 0, 8),
        land = !air && !p.climb ? (p.land || 0) * (calm ? 0.48 : 0.72) : 0,
        pull = hang ? hang.pull : 0,
        swing = hang ? pull * Math.min(1, Math.hypot(hang.vx, hang.vz) / 15) : 0
      const crouch = p.duck || p.roll || p.hidden
      body.position.y =
        0.76 + Math.abs(step) * 0.092 + (p.climb ? 0 : Math.sin(3 * t) * 0.015) -
        (crouch ? 0.31 : 0) - 0.599 * (1 - Math.cos(land))
      body.rotation.set(
        p.roll
          ? (pi * 2 * p.roll) / 0.5
          : p.stamp
            ? 0.89
            : p.glide
              ? 0.5
              : p.hit
                ? -0.55
                : p.swim
                  ? 0.71
                  : crouch
                    ? 0.44
                    : (p.sprint || 0) * 0.25,
        p.spin ? p.spin * 15 : 0,
        p.hit ? 0.22 : step * 0.045,
      )
      head.rotation.set(
        Math.sin(t * 3) * 0.04 - (p.sprint || 0) * 0.14 + (p.idle > 15 ? 0.23 : 0),
        Math.sin(t * 1.25) * 0.16,
        Math.sin(t * 2.5) * 0.05,
      )
      if (hang) {
        body.rotation.set(-0.1 - swing * 0.22, 0, hand * 0.13 * pull)
        head.rotation.set(-0.19 + swing * 0.23, hand * 0.18 * pull, -hand * 0.12)
      } else if (p.climb) {
        body.position.y += (1 - ledge) * T.MathUtils.smoothstep(ledge, 0.08, 0.54)
        body.rotation.set(0.06 * (1 - over) + 0.34 * Math.sin(pi * ledge), 0, -0.084 * phase * (1 - over))
        head.rotation.set(-0.31 * (1 - over), 0.11 * phase, 0)
      } else if (land) {
        body.rotation.x += 0.4 * land
        head.rotation.x -= 0.19 * land
      }
      arms.forEach((m, i) => {
        const j = i ? 1 : -1,
          leg = legs[i],
          knee = knees[i],
          boot = boots[i]
        m.rotation.y = 0
        m.rotation.x = carry ? -2.4 : p.swim ? 2 * t + i * pi : step * j * 0.94
        m.rotation.z = j * (p.cheer ? 2.55 : p.spin || p.balance || p.glide ? 1.57 : air ? 1.11 : 0.159)
        leg.rotation.x = -step * j * 0.86 - (crouch ? 0.83 : 0)
        knee.rotation.x = boot.rotation.x = 0
        if (hang) {
          // Keep the loaded fist clear of the head. The free arm and knees trail the arc.
          m.rotation.x = j === hand ? -2.1 - 0.32 * pull : -1.3 + 0.7 * swing
          m.rotation.z = j * (j === hand ? 0.72 : 0.85 + 0.37 * swing)
          leg.rotation.x = -0.43 + 0.6 * swing + 0.23 * j
          knee.rotation.x = 0.56 + 0.32 * swing - 0.19 * j
        } else if (p.climb) {
          // The first diagonal is left hand / right foot. No animation clock drives a hold.
          const reach = j * phase,
            hookKnee = i ? 0 : Math.sin(pi * ledge)
          // Plant the hands on the lip, then let the elbows pass back as the hips come up.
          const press = -1.08 + 0.67 * Math.sin(pi * ledge)
          m.rotation.x = T.MathUtils.lerp(-1.76 - reach * 0.63, press, brace) * (1 - over)
          m.rotation.z = j * 0.12
          leg.rotation.x = (-0.71 + 0.45 * reach * (1 - brace)) * (1 - over) - 0.85 * hookKnee
          knee.rotation.x = (0.57 - 0.38 * reach) * (1 - over) + 0.74 * hookKnee
          boot.rotation.x = -0.32 * (1 - over)
        } else if (air && !p.swim) {
          if (p.stamp) {
            leg.rotation.x = -body.rotation.x - 0.1
            knee.rotation.x = 0.11
            m.rotation.x = 0.95
            m.rotation.z = j * 0.32
          } else if (p.glide) {
            leg.rotation.x = 0.27 + 0.12 * j
            knee.rotation.x = 0.48 - j * 0.17
          } else {
            const tuck = p.jumps === 2 ? 1 - fall : 0
            leg.rotation.x = -0.52 - 0.36 * tuck + 0.48 * fall + j * (0.29 + rise * 0.51 - fall * 0.2)
            knee.rotation.x = 0.83 + 0.37 * tuck - 0.68 * fall + j * 0.12 * rise
            boot.rotation.x = -0.21 + 0.2 * rise
            if (!carry && !p.spin && !p.cheer) {
              m.rotation.x = -0.56 - j * rise
              m.rotation.z = j * (0.96 + 0.37 * fall + 0.54 * tuck)
            }
          }
        } else if (land) {
          // Two equal links fold around the knee while the sole stays level.
          leg.rotation.x -= body.rotation.x + land
          knee.rotation.x = 2 * land
          boot.rotation.x = -land
        }
      })
      if (p.push && !p.swing && !p.climb) {
        body.rotation.x = 0.31
        for (const arm of arms) {
          arm.rotation.x = -1.87
          arm.rotation.z = 0
        }
      }
      if (p.toss && !p.swing && !p.climb) arms[1].rotation.x = -1.52 - p.toss * 3
      if (p.alert && !p.spin && !air) head.rotation.y += 0.62 * Math.sin(t * 4)
      if (pack) pack.rotation.x = step * 0.125
      if (p.tired) {
        body.rotation.x += 0.214 + 0.064 * Math.sin(t * 5)
        head.rotation.x += 0.17
      }
      face.animate(t, p, talk)
    }
    return { root, body, head, arms, legs, knees, boots, grips, pack, animate, mouth }
  }
  function cast(parent, name) {
    const actor = name === 'Ted' ? MT.ted(parent) || cat(parent) : human(parent, name, name)
    actor.root.userData.cast = name
    return actor
  }
  // Local residents and their album portraits share a rig. Accessories are
  // attached to the head so the face stays aligned while speaking.
  function resident(g, id, hidden = false) {
    const b = group(g),
      face = group(b, 0, 1.14, 0)
    const c = (
      hidden
        ? [0, 0x615355, 0xe66b4f, 0x865028, 0xd692fa, 0x70ead6, 0x99d885, 0x93b6c9, 0xff6894]
        : [0, cream, 0xfb9957, 0xe3f7ff, 0x71bd37, 0xbed4ff, 0xdd8236, 0x5492ad, 0x9271d1]
    )[id]
    const size = (
      hidden
        ? [0, 0.9, 0.78, 0.8, 0.94, 1.12, 0.94, 0.77, 0.84]
        : [0, 1.02, 0.96, 1.31, 0.87, 1.04, 0.85, 1, 0.98]
    )[id]
    b.scale.setScalar(size)
    if (id === 7) {
      tube(b, c, 0, 0.77, 0, 1.18, 1.39)
      for (const y of [0.14, 1.49]) tube(b, cream, 0, y, 0, 1.28, 0.13)
      box(face, dark, 0, 0, 0.52, 1.09, 0.61, 0.31)
      if (!hidden) {
        bar(b, shoe, [0, 1.5, 0], [0, 2.12, 0])
        ball(b, red, 0, 2.12, 0, 0.24)
      }
    } else {
      cap(b, c, 0, 0.71, 0, id === 4 ? 0.78 : 1.22, id === 4 ? 1.04 : 0.8, 0.96)
      ball(face, c, 0, 0, 0, 1.34, 1.22, 1.15)
    }
    for (const k of [-1, 1]) {
      if (id !== 5) ball(b, shoe, k * 0.31, 0.16, 0.08, 0.44, 0.31, 0.57)
      if (id === 1) {
        ball(face, hidden ? dark : shoe, k * 0.51, 0.41, 0, 0.38)
        if (!hidden) cone(face, cream, k * 0.48, 0.65, 0, 0.23, 0.56).rotation.z = -k * 0.4
        else ball(face, cream, k * 0.29, 0.1, 0.46, 0.32, 0.85, 0.13).rotation.z = -k * 0.29
      }
      if (id === 2 && hidden) {
        ball(b, c, k * 0.89, 0.87, 0, 0.57, 0.87, 0.48)
        cone(b, c, k * 1.1, 1.29, 0, 0.31, 0.46)
      }
      if (id === 3) ball(face, hidden ? shoe : cream, k * 0.49, 0.28, 0.04, 0.45)
      if (id === 4 && hidden) ball(b, 0xfef1ad, k * 0.76, 0.98, -0.16, 0.9, 1.66, 0.2).rotation.z = -k * 0.5
      if (id === 5) ball(b, c, k * 0.47, 0.27, 0, 0.48, 0.54, 0.89)
      if (id === 6 || id === 8) cone(face, c, k * 0.38, 0.54, 0, 0.49, 0.68).rotation.z = -k * 0.21
    }
    if (id === 1) ball(face, hidden ? dark : 0xfa9a9e, 0, -0.17, 0.5, 0.82, 0.45, 0.42)
    if (id === 2 && !hidden) {
      cap(face, red, 0, 0.46, 0, 1.41, 0.32, 1.19)
      ball(face, dark, 0.23, 0.08, 0.62, 0.39, 0.41, 0.16)
      hoop(face, gold, 0.66, -0.19, 0.14, 0.31)
    }
    if (id === 3) hoop(b, red, 0, 0.7, 0, 1.6, 1.43, 1.65).rotation.x = pi / 2
    if (id === 4 && !hidden) for (let i = -1; i <= 1; i++) ball(face, 0x428537, i * 0.23, 0.43, 0.32, 0.13)
    if (id === 5 && hidden) cone(face, 0x722b80, 0, 0.8, 0, 1.46, 1.04)
    if (id === 6) hoop(face, hidden ? gold : red, 0, 0.27, 0, 1.57, 1.55, 1.2).rotation.x = pi / 2
    if (id === 8) hoop(face, hidden ? gold : cream, 0, 0, 0, 1.83, 1.83, 1.6)
    const gaze = eyes(face, 0.23, 0.09, id === 7 ? 0.7 : 0.55, 1.45, id === 6 || id === 8)
    const mouth = ball(face, dark, 0, -0.21, id === 1 || id === 7 ? 0.73 : 0.56, 0.34, 0.1, 0.1)
    return {
      root: b,
      animate(t, p, talk) {
        blink(gaze, t + id * 0.34)
        face.rotation.z = Math.sin(t * 2.4 + id) * 0.09
        mouth.scale.y = talk ? 0.19 + 0.11 * Math.sin(t * (13 + id)) : 0.065
        b.position.y = id === 5 ? 0.38 + 0.2 * Math.sin(t * 2) : 0
      },
    }
  }
  const guest = (g, id) => resident(g, id, true)
  function disguise(g, id) {
    const root = group(g)
    const tint = [0, 0xb59489, 0x46b2e8, cream, red][id]
    const fins = []
    ball(root, tint, 0, 0.45, 0, 0.87, 0.74, 0.95)
    ball(root, id === 4 ? dark : tint, 0, 0.55, 0.31, 0.72, 0.59, 0.62)
    const gaze = eyes(root, 0.135, 0.6, 0.57, 0.9)
    ball(root, 0xf68a8b, 0, 0.5, 0.64, 0.13)
    for (const k of [-1, 1]) {
      if (id === 1 || id === 3) {
        const h = id === 1 ? 0.41 : 0.76
        ball(root, tint, k * 0.26, 0.83, 0.18, 0.37, h, 0.21).rotation.z = -k * 0.25
        ball(root, 0xf998a0, k * 0.26, 0.84, 0.26, 0.23, h * 0.72, 0.1).rotation.z = -k * 0.25
      } else if (id === 2) fins.push(cone(root, gold, k * 0.46, 0.47, 0, 0.42, 0.43))
      else {
        bar(root, dark, [k * 0.12, 0.73, 0.38], [k * 0.28, 1, 0.49], 0.035)
        ball(root, gold, k * 0.28, 1, 0.49, 0.11)
        for (const j of [-1, 1]) ball(root, dark, k * 0.22, 0.72, j * 0.15, 0.19)
      }
      if (id !== 2) fins.push(ball(root, dark, k * 0.24, 0.12, 0.12, 0.27, 0.2, 0.37))
    }
    if (id === 2) cone(root, gold, 0, 0.48, -0.55, 0.58, 0.42).rotation.x = pi / 2
    if (id === 3) ball(root, cream, 0, 0.47, -0.46, 0.33)
    if (id === 1) bar(root, 0xe48b81, [0, 0.25, -0.41], [0.42, 0.57, -0.88], 0.073)
    return (t, a) => {
      root.visible = a.tiny
      if (!root.visible) return
      root.position.copy(a.p)
      root.rotation.y = a.p.yaw
      root.position.y += Math.abs(Math.sin(t * 7)) * 0.057
      blink(gaze, t)
      fins.forEach((f, i) => (f.rotation.z = (i ? 1 : -1) * (1.2 + 0.41 * Math.sin(t * 11))))
    }
  }
  function can(g, x, y, z, s = 1) {
    const b = group(g, x, y, z)
    b.scale.setScalar(s)
    tube(b, 0xff9a08, 0, 0, 0, 0.96, 0.57)
    for (const j of [-1, 1]) tube(b, 0xffdc33, 0, j * 0.273, 0, 1, 0.078)
    tube(b, 0xf8ae15, 0, 0.318, 0, 0.854, 0.033)
    hoop(b, cream, 0.08, 0.352, 0.07, 0.35, 0.42, 0.18).rotation.x = pi / 2
    paw(b, 0, -0.036, 0.479, 0.547)
    return b
  }
  Object.assign(MT, {
    cast,
    disguise,
    guest,
    resident,
    group,
    make,
    ball,
    rock,
    box,
    tube,
    cone,
    hoop,
    cap,
    bar,
    paw,
    eyes,
    blink,
    burger,
    bag,
    cat,
    human,
    can,
    pi,
    cream,
    gold,
    teal,
    dark,
    red,
    shoe,
    fur,
    skin,
    primitives,
    paints,
  })
})()

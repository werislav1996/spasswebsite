;(() => {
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
    rock,
    eyes,
    burger,
    can,
    pi,
    cream,
    gold,
    teal,
    dark,
    red,
    shoe,
    fur,
  } = MT
  const wood = 0xa74b23,
    honey = 0xee8c36,
    white = 0xfffbeb,
    sun = 0xffd132,
    blue = 0x2362b4
  const rand = (i) => Math.abs(Math.sin(i * 52.7121 + 9.25) * 29834.712) % 1
  function flower(g, x, y, z, s, c) {
    const b = group(g, x, y, z)
    b.scale.setScalar(s)
    bar(b, 0x439425, [0, 0, 0], [0.045, 0.34, 0], 0.026)
    for (let j of [-1, 1]) ball(b, 0x66b320, j * 0.064, 0.117, 0, 0.18, 0.063, 0.066).rotation.z = j * 0.56
    for (let i = 0; i < 5; i++)
      ball(
        b,
        c,
        0.035 + 0.103 * Math.cos(i * 1.257),
        0.34 + 0.096 * Math.sin(i * 1.257),
        0,
        0.139,
        0.151,
        0.096,
      )
    ball(b, sun, 0.038, 0.34, 0.051, 0.13, 0.13, 0.067)
    return b
  }
  function tree(g, x, z, size = 1, kind = 0) {
    const b = group(g, x, 0, z)
    b.scale.setScalar(size)
    tube(b, 0x914421, 0, 1.26, 0, 0.574, 2.62)
    for (let j of [-1, 1]) bar(b, wood, [0, 1.2, 0], [j * 0.86, 2.52, 0], 0.272)
    if (kind === 3) {
      for (let i = 0; i < 3; i++) {
        cone(b, 0x16635b, 0, 2 + i * 0.92, 0, 3.19 - i * 0.59, 2.79)
        cone(b, white, 0, 2.4 + i * 0.92, 0, 2.91 - i * 0.55, 2.38)
      }
    } else if (kind === 2 || kind === 6) {
      for (let i = 0; i < 9; i++) {
        const q = group(b, 0, 2.65, 0)
        q.rotation.y = i * 0.697
        ball(q, i % 2 ? 0x399932 : 0x70bf2c, 0.91, 0.354, 0, 2.64, 0.349, 0.93).rotation.z = 0.24
      }
      for (let j of [-1, 1]) ball(b, shoe, j * 0.22, 2.61, 0.28, 0.48)
    } else {
      for (let i = 0; i < 8; i++)
        ball(
          b,
          [0x50ad20, 0x338d24, 0x7fbe20, 0x46a920][i % 4],
          Math.cos(i * 0.785) * 0.847,
          2.71 + rand(i) * 0.648,
          Math.sin(i * 0.785) * 0.91,
          2.29,
          2.18,
          2.51,
        )
      ball(b, 0x77c524, 0, 3.95, 0, 2.78, 2.57, 2.72)
      for (let i = 0; i < 11; i++)
        ball(
          b,
          i % 2 ? red : 0xff7324,
          Math.sin(i * 2.4) * 1.85,
          2.69 + rand(i) * 0.84,
          Math.cos(i * 2.4) * 1.85,
          0.278,
        )
    }
    return b
  }
  function cabin(b, paint = red) {
    box(b, 0x98451d, 0, 1.55, 0, 4.66, 3.1, 3.91)
    for (let i = 0; i < 10; i++) box(b, i % 2 ? 0xe8913a : 0xed9b4b, 0, 0.174 + i * 0.314, 0, 4.7, 0.288, 4)
    for (let j of [-1, 1]) {
      box(b, shoe, j * 2.22, 1.562, 2.034, 0.24, 3.21, 0.21)
      const w = group(b, j * 1.524, 1.659, 2.016)
      box(w, cream, 0, 0, 0, 1.094, 1.267, 0.123)
      box(w, 0x49b7cc, 0, 0, 0.069, 0.898, 1.08, 0.075)
      box(w, white, 0, 0, 0.124, 0.065, 1.08, 0.071)
      box(w, white, 0, 0.08, 0.124, 0.94, 0.064, 0.071)
      box(w, shoe, 0, -0.689, 0.148, 1.224, 0.124, 0.33)
      for (let n = -2; n <= 2; n++) flower(w, n * 0.195, -0.64, 0.245, 0.63, n % 2 ? 0xff567a : sun)
      const r = group(b, j * 1.36, 3.938, 0)
      r.rotation.z = -j * 0.55
      box(r, shoe, 0, 0, 0, 3.38, 0.36, 5.12)
      for (let k = 0; k < 12; k++)
        cap(r, k % 2 ? paint : 0xe33c24, 0, 0.192, -2.38 + k * 0.433, 0.538, 2.216, 0.438).rotation.z =
          pi / 2
      box(r, cream, 0, -0.023, 2.576, 3.51, 0.256, 0.147)
    }
    for (let i = 0; i < 7; i++) box(b, wood, 0, 3.13 + i * 0.229, 0, 4.69 - i * 0.669, 0.25, 4.01)
    hoop(b, cream, 0, 3.688, 2.083, 0.919, 0.919, 0.878)
    ball(b, 0x47aebf, 0, 3.687, 2.031, 0.839, 0.839, 0.13)
    box(b, shoe, 0, 1.23, 2.027, 1.489, 2.49, 0.18)
    box(b, teal, 0, 1.157, 2.146, 1.224, 2.318, 0.179)
    for (let i = -2; i <= 2; i++) box(b, 0x1a9887, i * 0.228, 1.142, 2.241, 0.21, 2.208, 0.035)
    ball(b, gold, 0.428, 1.088, 2.313, 0.162)
    paw(b, 0, 1.61, 2.315, 0.715)
    box(b, wood, 1.62, 4.39, -0.867, 0.716, 1.875, 0.691)
    box(b, shoe, 1.62, 5.37, -0.867, 0.85, 0.26, 0.847)
  }
  function fence(g, x, z, n, s = 1) {
    const b = group(g, x, 0, z)
    b.scale.setScalar(s)
    for (let i = 0; i < n; i++) {
      box(b, cream, i * 0.522, 0.495, 0, 0.4, 0.99, 0.16)
      cone(b, white, i * 0.522, 1.055, 0, 0.488, 0.242, 0.221)
    }
    for (let i of [0.218, 0.689]) box(b, 0xf1ae58, n * 0.261 - 0.26, i, -0.112, n * 0.522, 0.148, 0.099)
    return b
  }
  function prop(g, kind, x = 0, z = 0, size = 1, animate = () => {}) {
    const b = group(g, x, 0, z)
    b.scale.setScalar(size)
    const B = (...a) => box(b, ...a),
      S = (...a) => ball(b, ...a),
      C = (...a) => tube(b, ...a),
      K = (...a) => cone(b, ...a),
      R = (...a) => hoop(b, ...a)
    const spin = (q, axis = 'z', speed = 1) => {
      q.userData.moving = true
      animate((t) => (q.rotation[axis] = t * speed))
    }
    switch (kind) {
      case 'Hütte':
      case 'Scheune':
      case 'Garage':
      case 'Geisterhaus':
      case 'Galerie':
      case 'Restaurant':
        cabin(b, kind === 'Geisterhaus' ? 0x632789 : kind === 'Garage' ? blue : red)
        if (kind === 'Restaurant') burger(b, 0, 5.36, 0, 4)
        if (kind === 'Garage') B(blue, 0, 1.2, 2.4, 3.93, 2.4, 0.18)
        if (kind === 'Scheune') {
          B(red, 0, 1.44, 2.35, 3.76, 2.88, 0.18)
          for (let j of [-1, 1]) bar(b, cream, [-j * 1.74, 0.19, 2.48], [j * 1.74, 2.69, 2.48], 0.18)
        }
        break
      case 'Windmühle':
      case 'Leuchtturm':
      case 'Turm':
        for (let i = 0; i < 6; i++)
          C(
            i % 2 ? cream : kind === 'Leuchtturm' ? red : 0xffbb5d,
            0,
            0.56 + i * 1.09,
            0,
            3.94 - i * 0.311,
            1.106,
          )
        C(wood, 0, 6.489, 0, 3.33, 0.25)
        C(0x59bcd7, 0, 7.1, 0, 2.1, 1.13)
        K(red, 0, 8.216, 0, 3.56, 1.51)
        if (kind === 'Windmühle') {
          const a = group(b, 0, 5.3, 2.161)
          for (let i = 0; i < 4; i++) {
            const q = group(a)
            q.rotation.z = (i * pi) / 2
            box(q, shoe, 0, 1.9, 0, 0.167, 3.99, 0.128)
            box(q, cream, 0.452, 2.495, 0, 0.819, 2.911, 0.106)
            box(q, red, 0.454, 3.74, 0.065, 0.819, 0.28, 0.1)
          }
          ball(a, sun, 0, 0, 0, 0.63)
          spin(a, 'z', 0.63)
        }
        break
      case 'Bergbahn':
      case 'Bahn':
        for (let j of [-1, 1]) {
          C(wood, j * 4, 3, 0, 0.4, 6)
          B(red, j * 4, 6, 0, 1.1, 0.38, 0.83)
        }
        B(dark, 0, 6, 0, 8, 0.137, 0.147)
        for (let j of [-1, 1]) {
          const q = group(b)
          box(q, red, 0, 4.19, 0, 2.14, 1.263, 1.659)
          box(q, 0x8cd6ea, 0, 4.873, 0, 2.065, 1.093, 1.585)
          box(q, sun, 0, 5.521, 0, 2.27, 0.23, 1.764)
          tube(q, dark, 0, 5.692, 0, 0.09, 0.645)
          q.userData.moving = true
          animate((t) => {
            q.position.x = j * 3.5 * Math.sin(t * 0.71)
            q.rotation.z = 0.08 * Math.sin(t)
          })
        }
        break
      case 'Riesenrad':
        for (let j of [-1, 1]) bar(b, red, [j * 2.25, 0, 0], [0, 5, 0], 0.45)
        {
          const wheel = group(b, 0, 5, 0.42)
          for (const s of [8.25, 6.9]) hoop(wheel, s === 8.25 ? gold : red, 0, 0, 0, s, s, 1)
          for (let i = 0; i < 12; i++) {
            const a = (i * pi) / 6,
              px = 3.57 * Math.sin(a),
              py = 3.57 * Math.cos(a)
            bar(wheel, cream, [0, 0, 0], [px, py, 0], 0.117)
            const q = group(wheel, px, py, 0.42)
            box(q, [teal, red, gold, blue][i % 4], 0, -0.23, 0, 1.11, 0.76, 1)
            cone(q, cream, 0, 0.61, 0, 1.52, 0.581)
            ball(q, 0x6fc3e8, 0, 0.206, 0, 0.886, 0.64, 0.828)
            spin(q, 'z', -0.28)
          }
          ball(wheel, gold, 0, 0, 0.59, 1.43)
          spin(wheel, 'z', 0.28)
        }
        break
      case 'Piratenschiff':
      case 'Boot':
        S(wood, 0, 0.89, 0, 7.58, 2.18, 3.11)
        B(shoe, 0, 1.59, 0, 7.084, 0.335, 2.6)
        B(honey, 0, 1.844, 0, 6.52, 0.249, 2.483)
        for (let i = -2; i <= 2; i++) S(gold, i * 1.14, 1.247, 1.381, 0.361)
        if (kind === 'Piratenschiff') {
          C(shoe, 0, 4, -0.92, 0.236, 7.71)
          B(cream, 0, 5.04, -0.92, 4.577, 2.89, 0.22)
          B(shoe, 0, 6.52, -0.92, 5.21, 0.16, 0.18)
          B(dark, 0.89, 7.188, -0.92, 1.791, 1.102, 0.1)
          for (const k of [-1, 1]) {
            bar(b, cream, [0, 6.68, -0.92], [k * 3, 2, -0.92], 0.052)
            for (let i = -2; i <= 2; i++) C(wood, i * 1.38, 2.16, k * 1.18, 0.15, 0.51)
            B(wood, k * 1.94, 2.45, 1.18, 1.78, 0.13, 0.14)
          }
          B(wood, 0, 2.45, -1.18, 5.73, 0.13, 0.14)
          paw(b, 0, 4.913, -0.78, 2.49, red)
          paw(b, 0.92, 7.109, -0.83, 0.81)
        }
        break
      case 'Napf':
        C(gold, 0, 0.63, 0, 4.537, 1.25)
        R(sun, 0, 1.226, 0, 5, 5, 2.47).rotation.x = pi / 2
        C(0x9b551a, 0, 1.29, 0, 3.701, 0.1)
        paw(b, 0, 0.499, 2.25, 1.3)
        for (let i = 0; i < 48; i++)
          rock(
            b,
            i % 2 ? 0x903f15 : 0xcc6c22,
            (Math.cos(i * 2.4) * i) / 29,
            1.445 + rand(i) * 0.26,
            (Math.sin(i * 2.4) * i) / 29,
            0.489,
          )
        break
      case 'Grotte':
        for (let i = 0; i < 9; i++)
          rock(
            b,
            i % 2 ? 0x81869b : 0x6c7187,
            3.25 * Math.cos((pi * i) / 8),
            3.04 * Math.sin((pi * i) / 8),
            0,
            2.11,
            2.281,
            4.387,
          )
        for (let j of [-1, 1]) {
          K(0x57ebec, j * 2, 0.61, 1.79, 0.532, 1.232)
          K(0x7b9dff, j * 2.3, 0.393, 1.97, 0.413, 0.835)
        }
        break
      case 'Zelt':
        C(cream, 0, 1.583, 0, 5.136, 3.166)
        K(red, 0, 4.235, 0, 6.65, 3.32)
        for (let i = 0; i < 16; i++) {
          const a = (i * pi) / 8
          B(
            i % 2 ? red : cream,
            Math.cos(a) * 2.51,
            1.536,
            Math.sin(a) * 2.51,
            0.237,
            3.072,
            1.028,
          ).rotation.y = -a
        }
        B(dark, 0, 1.32, 2.653, 1.669, 2.669, 0.12)
        C(wood, 0, 6, 0, 0.118, 1.5)
        B(gold, 0.592, 6.52, 0, 1.193, 0.641, 0.1)
        break
      case 'Tempel':
        for (let i = 0; i < 6; i++)
          B(i % 2 ? 0xd9ad65 : 0xf4cd84, 0, 0.393 + i * 0.729, 0, 6.89 - i * 0.84, 0.796, 5.94 - i * 0.73)
        B(wood, 0, 4.82, 0, 2.418, 1.627, 1.818)
        paw(b, 0, 4.756, 0.94, 1.578, gold)
        break
      case 'Statue':
        {
          const a = MT.cat(b, 0xf4b34b)
          a.root.scale.setScalar(4.5)
          R(teal, 0, 1.66, 0, 2.84, 2.84, 2).rotation.x = pi / 2
        }
        break
      case 'Rakete':
        C(cream, 0, 3.416, 0, 2.722, 5.87)
        K(red, 0, 7.445, 0, 2.89, 2.87)
        R(gold, 0, 4.72, 1.338, 1.44)
        S(blue, 0, 4.71, 1.331, 1.27, 1.264, 0.299)
        for (let j of [-1, 1]) K(red, j * 1.47, 1.337, 0, 1.639, 2.674)
        break
      case 'Dosenpresse':
      case 'Rohre':
      case 'Roboter':
        for (let j of [-1, 1]) {
          C(0x537487, j * 2, 2.5, 0, 0.69, 5)
          C(gold, j * 2, 4.9, 0, 0.853, 0.24)
        }
        B(red, 0, 5, 0, 4.76, 0.759, 2.12)
        B(dark, 0, 0.246, 0, 5, 0.494, 2)
        can(b, 0, 1.173, 0, 2.41)
        {
          const press = B(0x587584, 0, 3.69, 0, 3.177, 0.686, 1.876)
          press.userData.moving = true
          animate((t) => (press.position.y = 3.54 + Math.sin(t * 3) * 0.87))
        }
        break
      case 'Kühlschrank':
        B(cream, 0, 4, 0, 5, 8, 4)
        for (let j of [2, 6]) {
          B(0xe8f6f6, 0, j, 2.1, 4.9, 3.945, 0.364)
          B(0x457a91, -1.91, j, 2.42, 0.26, 1.74, 0.309)
        }
        break
      case 'Tisch':
        B(wood, 0, 3, 0, 8, 0.57, 5)
        for (let i of [-1, 1]) for (let j of [-1, 1]) C(honey, i * 3, 1.5, j * 1.8, 0.5, 3)
        burger(b, 0, 4.125, 0, 5)
        break
      case 'Gabel':
        C(0x91a5ae, 0, 3, 0, 0.422, 6)
        B(0x91a5ae, 0, 6, 0, 2, 0.61, 0.57)
        for (let i = -1; i <= 1; i++) K(cream, i * 0.82, 7.5, 0, 0.539, 3)
        break
      case 'Wasserhahn':
        C(0x899fab, 0, 3, 0, 1.18, 6)
        B(0xb8e0ee, -1.4, 6, 0, 3.97, 1.12, 1.18)
        C(0x53c9f5, -2.92, 2.91, 0, 0.87, 5.9)
        break
      case 'Schublade':
        for (let i = 0; i < 4; i++) {
          B(honey, 0, 0.617 + i * 1.219, 0, 5, 1.183, 4)
          S(shoe, 0, 0.62 + i * 1.22, 2.15, 0.4)
        }
        break
      case 'Burger':
        burger(b, 0, 1.129, 0, 7)
        break
      case 'Schneemann':
        S(white, 0, 1, 0, 2.5)
        S(white, 0, 2.57, 0, 1.81)
        eyes(b, 0.32, 2.8, 0.815, 1.36)
        K(0xff791b, 0, 2.5, 1.18, 0.31, 1).rotation.x = pi / 2
        C(dark, 0, 3.6, 0, 1.28, 0.885)
        break
      case 'Palme':
        tree(b, 0, 0, 1, 2)
        break
      case 'Kuh':
        S(cream, 0, 1, 0, 2.58, 1.42, 1.32)
        S(dark, 0, 1.23, 0.44, 1.01, 0.86, 0.56)
        S(cream, 1.16, 1.43, 0.16, 1.192)
        S(0xfa9383, 1.29, 1.222, 0.58, 0.861, 0.587, 0.532)
        eyes(group(b, 1.16, 0, 0), 0.21, 1.6, 0.67)
        for (let j of [-1, 1]) {
          K(shoe, 1.18 + 0.4 * j, 1.98, 0.07, 0.245, 0.597)
          for (let k of [-1, 1]) C(dark, j * 0.8, 0.475, k * 0.39, 0.265, 0.95)
        }
        break
      case 'Beet':
        B(shoe, 0, 0.11, 0, 6, 0.22, 4)
        for (let i = -2; i < 3; i++)
          for (let j = -1; j <= 1; j++) {
            S(0xf75d19, i * 1.155, 0.449, j * 1.217, 0.95, 0.793, 0.949)
            C(0x458222, i * 1.155, 0.931, j * 1.217, 0.159, 0.528)
          }
        break
      case 'Station':
      case 'Planet':
        S(kind === 'Station' ? 0x81cde5 : 0xec6d97, 0, 4, 0, 4.47)
        R(gold, 0, 4, 0, 7.8, 7.8, 1.95).rotation.x = 1.32
        break
      case 'Flagge':
        C(shoe, 0, 1.8, 0, 0.14, 3.6)
        B(red, 0.79, 3.165, 0, 1.57, 0.806, 0.15)
        paw(b, 0.79, 3.1, 0.116, 0.73)
        break
      case 'Auto':
        S(red, 0, 0.621, 0, 2.73, 1, 1.46)
        S(teal, 0, 0.96, 0, 1.49, 0.61, 1.17)
        for (let j of [-1, 1]) for (let k of [-1, 1]) S(dark, j * 0.806, 0.413, k * 0.6, 0.772, 0.772, 0.36)
        break
    }
    return b
  }
  Object.assign(MT, { prop, tree, flower, fence, rand })
})()

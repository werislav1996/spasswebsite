// Each portrait is registered once in head space. X runs to the viewer's right,
// Y down from the original image top. The back of the head never samples a face.
;(() => {
  const T = THREE
  const { ball, group, bar } = MT
  const base = new URL('.', document.currentScript.src)
  const maps = new Map()
  const shapes = new Map()
  function sharedShape(key, build) {
    if (!shapes.has(key)) {
      const geo = build()
      geo.userData.castGeometry = true
      shapes.set(key, geo)
    }
    return shapes.get(key)
  }
  const sources = ['Martin', 'Ted', 'Diana', 'Lara']
  async function loadPhotos() {
    if (location.protocol === 'file:') {
      await new Promise((resolve) => {
        const script = document.createElement('script')
        script.src = new URL('portraits-offline.js', base)
        script.onload = script.onerror = resolve
        document.head.append(script)
      })
    }
    const loader = new T.TextureLoader()
    await Promise.all(
      sources.map(async (name) => {
        const url =
          location.protocol === 'file:'
            ? MT.localPhotos?.[name]
            : new URL('../assets/cast/' + name.toLowerCase() + '.webp', base).href
        if (!url) return
        try {
          const map = await loader.loadAsync(url)
          map.colorSpace = T.SRGBColorSpace
          map.anisotropy = 4
          map.name = name
          maps.set(name, map)
        } catch {
          console.warn('Ersatzmodell für ' + name + ' – Porträt konnte nicht geladen werden.')
        }
      }),
    )
    delete MT.localPhotos
  }

  // Rings are [source row, half-width, front, back, temple depth]. Values are
  // measured relative to the existing neck joint, so no body joint has to move.
  const profiles = {
    Martin: {
      skin: 0xd69266,
      hair: 0x52321f,
      center: 250,
      scale: 455,
      top: 0.83,
      bottom: -0.295,
      eyes: [
        [141, 296, 52, 12],
        [354, 295, 51, 12],
      ],
      slopes: [-0.025, -0.02],
      lips: [235, 415, 131, 11],
      smile: [-5, 16],
      nose: [230, 365],
      rings: [
        [8, 0, 0, 0, 0],
        [10, 0.103, 0.098, -0.101, 0],
        [28, 0.244, 0.249, -0.271, 0],
        [69, 0.393, 0.364, -0.4, 0],
        [126, 0.486, 0.46, -0.478, 0],
        [172, 0.514, 0.448, -0.488, 0],
        [246, 0.507, 0.449, -0.479, 0],
        [294, 0.483, 0.43, -0.457, 0],
        [348, 0.474, 0.45, -0.404, 0.016],
        [398, 0.447, 0.444, -0.319, 0.049],
        [448, 0.361, 0.412, -0.19, 0.106],
        [483, 0.231, 0.365, 0.015, 0.184],
        [505, 0, 0.236, 0.236, 0.236],
      ],
    },
    Diana: {
      skin: 0xe6a992,
      hair: 0x392a29,
      center: 235,
      scale: 453,
      top: 0.854,
      bottom: -0.3,
      eyes: [
        [138, 382, 54, 20],
        [334, 372, 50, 21],
      ],
      slopes: [-0.04, -0.055],
      lips: [240, 586, 96, 12],
      smile: [0, 26],
      nose: [231, 513],
      rings: [
        [24, 0, 0, 0, 0],
        [26, 0.095, 0.093, -0.087, 0],
        [53, 0.248, 0.217, -0.261, 0],
        [104, 0.374, 0.34, -0.385, 0],
        [167, 0.433, 0.417, -0.444, 0],
        [256, 0.461, 0.448, -0.477, 0],
        [332, 0.442, 0.442, -0.468, 0],
        [381, 0.435, 0.419, -0.44, 0],
        [468, 0.434, 0.446, -0.396, 0.02],
        [543, 0.385, 0.433, -0.288, 0.053],
        [609, 0.289, 0.408, -0.13, 0.117],
        [659, 0.18, 0.346, 0.028, 0.19],
        [687, 0, 0.229, 0.229, 0.229],
      ],
    },
    Lara: {
      skin: 0xe6a58b,
      hair: 0x452a1b,
      center: 574,
      scale: 905,
      top: 0.852,
      bottom: -0.3,
      eyes: [
        [395, 737, 77, 26],
        [714, 686, 76, 27],
      ],
      slopes: [0.08, -0.29],
      lips: [606, 1043, 139, 21],
      smile: [-18, 27],
      nose: [570, 937],
      rings: [
        [83, 0, 0, 0, 0],
        [87, 0.097, 0.09, -0.104, 0],
        [139, 0.248, 0.215, -0.265, 0],
        [235, 0.376, 0.354, -0.39, 0],
        [354, 0.442, 0.421, -0.452, 0],
        [494, 0.461, 0.447, -0.479, 0],
        [623, 0.462, 0.445, -0.471, 0],
        [721, 0.458, 0.423, -0.436, 0],
        [842, 0.445, 0.445, -0.375, 0.012],
        [976, 0.403, 0.439, -0.317, 0.038],
        [1087, 0.32, 0.409, -0.18, 0.112],
        [1194, 0.187, 0.346, 0.024, 0.17],
        [1229, 0, 0.23, 0.23, 0.23],
      ],
    },
    Ted: {
      skin: 0x858b9c,
      hair: 0x50566b,
      center: 164,
      scale: 265,
      top: 0.498,
      bottom: -0.307,
      eyes: [
        [111, 167, 27, 22],
        [209, 160, 27, 22],
      ],
      slopes: [0.115, -0.195],
      lips: [165, 242, 20, 9.5],
      smile: [-1, 2],
      nose: [163, 207],
      rings: [
        [56, 0, 0, 0, 0],
        [57, 0.092, 0.075, -0.074, 0],
        [68, 0.241, 0.185, -0.198, 0],
        [92, 0.367, 0.286, -0.305, 0],
        [133, 0.456, 0.345, -0.377, 0],
        [170, 0.489, 0.35, -0.383, 0],
        [200, 0.515, 0.341, -0.374, 0],
        [237, 0.488, 0.345, -0.341, 0.018],
        [268, 0.406, 0.315, -0.25, 0.025],
        [293, 0.24, 0.234, -0.112, 0.08],
        [302, 0.109, 0.155, 0.01, 0.08],
        [305, 0, 0.09, 0.09, 0.09],
      ],
    },
  }

  const ease = (lo, hi, x) => T.MathUtils.smoothstep(x, lo, hi)
  const bell = (x, y) => Math.exp(-x * x - y * y)
  function shape(name) {
    const cfg = profiles[name],
      cat = name === 'Ted',
      rows = cfg.rings
    const points = rows.map((row) => new T.Vector4(...row.slice(1)))
    const limit = rows.at(-1)[0] - rows[0][0]
    const pos = [],
      uv = [],
      pigment = [],
      weights = [],
      indices = []
    const skin = new T.Color(cfg.skin),
      hair = new T.Color(cfg.hair)
    const cols = 88,
      steps = 64
    for (let i = 0; i <= steps; i++) {
      const v = 0.5 - 0.5 * Math.cos((Math.PI * i) / steps)
      const py = rows[0][0] + limit * v
      const j = Math.max(
        1,
        rows.findIndex((row) => row[0] >= py),
      )
      const k = (py - rows[j - 1][0]) / (rows[j][0] - rows[j - 1][0])
      const lo = points[Math.max(0, j - 2)],
        a = points[j - 1],
        b = points[j],
        hi = points[Math.min(rows.length - 1, j + 1)]
      const ring = new T.Vector4()
      for (let axis = 0; axis < 4; axis++) {
        ring.setComponent(
          axis,
          spline(
            lo.getComponent(axis),
            a.getComponent(axis),
            b.getComponent(axis),
            hi.getComponent(axis),
            k,
          ),
        )
      }
      const { x: width, y: front, z: back, w: side } = ring
      for (let h = 0; h <= cols; h++) {
        const turn = (h / cols - 0.5) * Math.PI * 2,
          facing = Math.cos(turn),
          flank = Math.sin(turn)
        const x = width * flank,
          y = T.MathUtils.lerp(cfg.top, cfg.bottom, v),
          px = cfg.center + x * cfg.scale
        const u = (px - cfg.nose[0]) / cfg.scale,
          w = (py - cfg.nose[1]) / cfg.scale
        const brow = cfg.eyes.map(([cx, cy]) =>
          bell((px - cx) / cfg.scale / 0.125, (py - cy) / cfg.scale / 0.079),
        )
        const cheeks = bell((Math.abs(u) - 0.214) / 0.122, (w - 0.01) / 0.124)
        const bridge = bell(u / 0.063, (w + 0.077) / 0.13)
        const muzzle = cat
          ? 0.071 * bell((Math.abs(u) - 0.095) / 0.127, (w - 0.082) / 0.093)
          : 0.018 * bell(u / 0.17, (w - 0.092) / 0.083)
        const detail =
          bridge * (cat ? 0.039 : 0.052) +
          bell(u / 0.089, w / 0.052) * (cat ? 0.055 : 0.066) +
          muzzle +
          (cat ? 0.044 : 0.026) * cheeks +
          (cat ? 0.039 : -0.024) * (brow[0] + brow[1])
        const relief =
          facing > 0 ? (front - side) * Math.pow(facing, 0.74) + facing * detail : (side - back) * facing
        // Avoid the light border of the original crop, especially at the temples
        // and the taper of Diana's jaw. The cheek blends into the skin below.
        let edge = cat ? 0.11 : 0.19
        if (name === 'Diana') edge += 0.22 * ease(0.69, 0.9, v) + 0.15 * (1 - ease(0.35, 0.52, v))
        let blend = ease(edge, 0.73, facing) * ease(0.02, 0.128, v) * (1 - ease(0.916, 0.998, v))
        if (name === 'Diana') {
          const rim = Math.max(0, py - 500)
          const safe = Math.min(184, 181 - 0.39 * rim - 0.0026 * rim * rim)
          blend *= 1 - ease(safe - 30, safe, Math.abs(px - 239))
        }
        const color = skin.clone()
        let hairAmount = 0
        if (cat) {
          color.lerp(hair, 0.24 + 0.65 * (1 - ease(0.14, 0.78, v)))
          color.lerp(new T.Color(0xb1aeb3), 0.44 * ease(0.48, 0.98, v) * ease(-0.44, 0.12, facing))
          // Carry the soft grey bands at the temples around the skull.
          const marking = Math.cos(12 * turn + 0.41 * Math.cos(13 * v))
          color.multiplyScalar(1 + 0.17 * marking * ease(0.02, 0.19, v) * (1 - ease(0.34, 0.74, v)))
        } else {
          const line =
            name === 'Martin'
              ? 0.325 + 0.435 * (1 - ease(-0.54, 0.54, facing)) + 0.025 * Math.sin(5 * turn)
              : name === 'Lara'
                ? 0.19 + 0.88 * (1 - ease(0.1, 0.66, facing))
                : 0.17 + 0.61 * (1 - ease(-0.68, 0.44, facing))
          hairAmount = 1 - ease(line - 0.052, line + 0.028, v)
          color.lerp(hair, hairAmount)
          if (name === 'Martin')
            color.lerp(new T.Color(0x75432b), 0.55 * ease(0.69, 0.95, v) * ease(-0.2, 0.4, facing))
        }
        const strand =
          Math.sin(28 * turn + v * 6 + Math.cos(turn * 7 + v * 8)) * 0.45 +
          Math.sin(17 * turn - 5 * v) * 0.55
        const ridge = strand * (cat ? 0.22 : hairAmount) * Math.sin(Math.PI * v) * (1 - blend)
        color.multiplyScalar(1 + ridge * 0.28)
        pos.push(x + flank * ridge * 0.01, y, side + relief + facing * ridge * 0.01)
        uv.push(px / cfg.size.x, 1 - py / cfg.size.y)
        pigment.push(color.r, color.g, color.b)
        const jaw = ease(-0.05, 0.065, (py - cfg.lips[1]) / cfg.scale) * ease(-0.17, 0.74, facing)
        weights.push(blend, jaw)
        if (h < cols && i < steps) {
          const m = i * (cols + 1) + h
          indices.push(m, m + cols + 1, m + 1, m + 1, m + cols + 1, m + cols + 2)
        }
      }
    }
    const geometry = new T.BufferGeometry()
    geometry.setIndex(indices)
    for (const [key, values, n] of [
      ['position', pos, 3],
      ['color', pigment, 3],
      ['uv', uv, 2],
      ['portraitWeights', weights, 2],
    ])
      geometry.setAttribute(key, new T.Float32BufferAttribute(values, n))
    geometry.computeVertexNormals()
    return geometry
  }
  function spline(a, b, c, d, t) {
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  }
  // The same head mesh carries the skinned jaw and shadowed sides. Lids, pupils
  // and the line between the lips use the individual photograph's landmarks.
  const faceShader = `
    varying float faceWeight;
    uniform vec2 photoSize;
    uniform vec4 eyeA,eyeB,lips;
    uniform vec2 slant,smile;
    uniform vec3 expression;
    uniform float coat;
    ${MT.tedPigment}
    vec4 photoPigment(vec2 pixel) {
      vec4 eye = pixel.x < (eyeA.x+eyeB.x)*.5 ? eyeA : eyeB;
      float tilt = pixel.x < (eyeA.x+eyeB.x)*.5 ? slant.x : slant.y;
      vec2 local = pixel - eye.xy;
      local.y -= tilt*local.x;
      vec2 r = local/eye.zw;
      float envelope = 1.0-smoothstep(.76,1.24,abs(r.x));
      float lid = envelope*(1.0-smoothstep(1.14,2.05,abs(r.y))) * expression.x*(1.-coat);
      float seam = r.y-.26+.29*r.x*r.x;
      pixel.y += lid*eye.w*mix(-1.38,1.25,smoothstep(-.17,.17,seam));
      float x = (pixel.x-lips.x)/lips.z;
      float dy = pixel.y-(lips.y+smile.x*x-smile.y*x*x);
      float amount = max(0.0,1.0-x*x);
      float opening = lips.w*expression.y*amount;
      pixel.y -= opening*smoothstep(-1.0,1.0,dy)*2.0*(1.0-smoothstep(lips.w,4.0*lips.w,abs(dy)));
      pixel.y += opening*(1.0-smoothstep(lips.w,4.0*lips.w,abs(dy)));
      vec4 texel = texture2D(map,vec2(pixel.x/photoSize.x,1.0-pixel.y/photoSize.y));
      float lash=lid*(1.0-smoothstep(.04,.2,abs(seam)));
      vec3 pigment=texel.rgb*(1.0-.75*lash);
      if (coat>.5) pigment=tedFace(pigment,pixel,r,eye);
      float insideMouth = smoothstep(0.0,1.0,opening)*(1.0-smoothstep(opening*.72,opening+1.0,abs(dy)));
      vec3 inner=mix(vec3(.036,.004,.01),vec3(.29,.053,.06),smoothstep(.24,.88,dy/max(.01,opening)));
      if (coat<.5 && dy<-.38*opening && abs(x)<.74) inner=mix(inner,vec3(.49,.38,.31),expression.y);
      pigment=mix(pigment,inner,insideMouth);
      return vec4(pigment,smoothstep(.88,.999,texel.a));
    }
  `
  function material(name, cfg, texture, expression, mood) {
    const paint = new T.MeshLambertMaterial({ vertexColors: true, map: texture })
    paint.onBeforeCompile = (prog) => {
      const vector = (v) => ({ value: new T.Vector4(...v) })
      Object.assign(prog.uniforms, {
        expression: { value: expression },
        mood: { value: mood },
        coat: { value: name === 'Ted' ? 1 : 0 },
        photoSize: { value: cfg.size },
        eyeA: vector(cfg.eyes[0]),
        eyeB: vector(cfg.eyes[1]),
        lips: vector(cfg.lips),
        slant: { value: new T.Vector2(...cfg.slopes) },
        smile: { value: new T.Vector2(...cfg.smile) },
      })
      prog.vertexShader =
        'attribute vec2 portraitWeights; varying float faceWeight; uniform vec3 expression; varying vec2 eyeView;\n' +
        prog.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        faceWeight = portraitWeights.x;
        transformed.y -= .045 * expression.y * portraitWeights.y;
        transformed.z -= .012 * expression.y * portraitWeights.y;
        // View direction in head space for the corneal reflection in both cameras.
        vec3 toCamera = isOrthographic ? vec3(0.,0.,1.) : -normalize((modelViewMatrix*vec4(position,1.)).xyz);
        eyeView = vec2(dot(toCamera,normalize(modelViewMatrix[0].xyz)),
                      -dot(toCamera,normalize(modelViewMatrix[1].xyz)));
      `,
        )
      prog.fragmentShader = prog.fragmentShader
        .replace('void main() {', faceShader + '\nvoid main() {')
        .replace('#include <map_fragment>', '')
        .replace(
          '#include <opaque_fragment>',
          `
          vec4 original = photoPigment(vec2(vMapUv.x,1.0-vMapUv.y)*photoSize);
          vec3 illumination=outgoingLight/max(diffuseColor.rgb,vec3(.006));
          vec3 painted=original.rgb*clamp(.75+.4*illumination,.78,1.4)*(1.+coat*.12);
          outgoingLight=mix(outgoingLight,painted,faceWeight*original.a);
          #include <opaque_fragment>
        `,
        )
    }
    return paint
  }
  // The ear rim and the dark, concave pinna form a single closed shell.
  function earShell(side) {
    const pos = [],
      colors = [],
      indices = []
    const fur = new T.Color(0x62697c),
      inner = new T.Color(0xd48790)
    const cols = 24,
      rows = 13
    for (let i = 0; i <= rows; i++) {
      const t = i / rows
      const width = 0.18 * Math.pow(1 - t, 0.42) * (1 - 0.23 * t)
      for (let j = 0; j <= cols; j++) {
        const u = (j * Math.PI * 2) / cols
        const x = Math.sin(u),
          z = Math.cos(u)
        const cup = ease(0.38, 0.88, z) * (1 - ease(0.62, 0.87, t))
        pos.push(
          width * x + side * t * 0.029,
          0.354 * t - 0.068,
          0.135 * z * Math.sqrt(1 - t) - 0.047 * cup - 0.025 * t,
        )
        const tint = fur.clone().lerp(inner, cup)
        colors.push(tint.r, tint.g, tint.b)
        if (i < rows && j < cols) {
          const a = i * (cols + 1) + j
          indices.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1)
        }
      }
    }
    const geometry = new T.BufferGeometry()
    geometry.setIndex(indices)
    geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geometry.computeVertexNormals()
    return geometry
  }
  function feline(head) {
    const ears = []
    for (const side of [-1, 1]) {
      const ear = group(head, side * 0.294, 0.327, 0.028)
      const shell = sharedShape('ear' + side, () => earShell(side))
      ear.add(new T.Mesh(shell, new T.MeshLambertMaterial({ vertexColors: true })))
      ears.push(ear)
      for (let i = 0; i < 3; i++) {
        bar(
          head,
          0xe8e3d8,
          [side * 0.148, -0.069 + i * 0.025, 0.407],
          [side * (0.507 + i * 0.032), -0.183 + i * 0.076, 0.438],
          0.005,
        )
      }
    }
    return ears
  }
  function attach(head, name) {
    const cfg = profiles[name],
      texture = maps.get(name)
    if (!texture || !cfg) return
    cfg.size ??= new T.Vector2(texture.image.width, texture.image.height)
    const expression = new T.Vector3(),
      mood = new T.Vector4()
    const face = new T.Mesh(
      sharedShape(name, () => shape(name)),
      material(name, cfg, texture, expression, mood),
    )
    face.name = 'Portrait ' + name
    face.userData.expression = expression
    if (name === 'Ted') face.userData.mood = mood
    head.add(face)
    if (name === 'Ted') return { ears: feline(head), expression, mood }
    if (name === 'Lara') {
      ball(head, cfg.hair, 0, 0.153, -0.241, 0.971, 1.29, 0.633)
      for (const side of [-1, 1]) {
        const lock = ball(
          head,
          side === 1 ? 0x4d301e : 0x3e261a,
          side * 0.414,
          0.13,
          -0.077,
          0.291,
          1.19,
          0.61,
        )
        lock.rotation.z = side * 0.068 + 0.066
        lock.rotation.x = 0.07 * side
      }
    } else {
      if (name === 'Diana') {
        ball(head, cfg.hair, 0, 0.62, -0.438, 0.55, 0.552, 0.56)
        ball(head, 0x271c1f, 0, 0.548, -0.446, 0.585, 0.114, 0.564)
      }
      for (const side of [-1, 1]) {
        const x = name === 'Martin' ? 0.46 : 0.411
        ball(head, cfg.skin, x * side, 0.136, -0.018, 0.156, 0.262, 0.157)
        ball(
          head,
          name === 'Martin' ? 0xb66e52 : 0xc98374,
          (x + 0.034) * side,
          0.138,
          0.032,
          0.083,
          0.166,
          0.097,
        )
      }
    }
    const offset = sources.indexOf(name) * 0.79
    return {
      expression,
      skin: cfg.skin,
      animate(t, p, talk) {
        const phase = (t + offset) % 4.26
        const blink = 1 - ease(0.025, 0.105, Math.abs(phase - 2.1))
        const gap = talk ? 0.62 + 0.34 * Math.sin(22 * t) + 0.04 * Math.cos(38 * t) : 0
        expression.set(blink, gap, 0)
      },
    }
  }
  MT.faces = { ready: loadPhotos(), attach, owns: (map) => !!map && maps.get(map.name) === map }
})()

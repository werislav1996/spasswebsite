// Dreizehn Einzelanfertigungen für die Arenen. Die starren Teile jedes Gelenks
// teilen einen Zeichenaufruf, Inventar und Welt teilen die Geometriepuffer.
(() => {
  'use strict';
  const T = THREE,
    M = (globalThis.MIA ||= {});
  const PI = Math.PI,
    half = PI / 2,
    tau = PI * 2;
  const ink = 0x121723,
    rubber = 0x262b35,
    steel = 0x52627a,
    tin = 0x9caaba,
    ivory = 0xe8e3d5,
    brass = 0xffad36,
    bronze = 0xa95927,
    white = 0xfffbeb;
  const pair = (fn) => {
    fn(-1);
    fn(1);
  };
  const turn = (n, fn, phase = 0) => {
    for (let i = 0; i < n; ++i) {
      const a = (tau * i) / n + phase;
      fn(Math.cos(a), Math.sin(a), a, i);
    }
  };
  const group = (p, x = 0, y = 0, z = 0) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    if (p) p.add(g);
    return g;
  };
  const geos = new Map(),
    textures = new Map(),
    decals = new Map(),
    flares = new Map();
  function canvasMap(key, w, h, paint) {
    if (!textures.has(key)) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      paint(c.getContext('2d'), w, h);
      const map = new T.CanvasTexture(c);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      textures.set(key, map);
    }
    return textures.get(key);
  }

  // Abrieb, Schleifrichtung und Kerben sitzen auf den Flächen. Keine
  // Bilddateien oder externen Shader beim Wechsel eines Modells laden.
  function patina() {
    const map = canvasMap('scuffs', 256, 256, (c, w, h) => {
      let seed = 0x51ad;
      function random() {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      }
      const pixels = c.createImageData(w, h);
      for (let y = 0; y < h; ++y) {
        const grind = random() * 13;
        for (let x = 0; x < w; ++x) {
          const i = 4 * (y * w + x),
            k = 239 - grind + random() * 21;
          pixels.data.set([k, k, k, 255], i);
        }
      }
      c.putImageData(pixels, 0, 0);
      for (let i = 0; i < 380; ++i) {
        const x = random() * w,
          y = random() * h,
          d = 1 + random() ** 4 * 38;
        c.lineWidth = 0.2 + random() ** 2;
        c.strokeStyle = 'rgba(26,31,39,' + (0.03 + random() * 0.28) + ')';
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + d, y + d * (random() - 0.5));
        c.stroke();
      }
    });
    map.wrapS = map.wrapT = T.RepeatWrapping;
    return map;
  }

  let metal;
  function armour() {
    if (metal) return metal;
    metal = new T.MeshPhongMaterial({
      vertexColors: true,
      map: patina(),
      shininess: 35,
      specular: 0x343e4c,
    });
    // Geprägte Leuchtstreifen und matte Dichtungen im selben Mesh wie Stahl.
    metal.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'attribute float surface; varying float vSurface;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurface=surface;');
      shader.fragmentShader =
        'varying float vSurface;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `float glow = max(0.0,vSurface);
         outgoingLight += glow * vColor.rgb;
         vec3 eye = normalize(vViewPosition);
         float fresnel = pow(1.0-clamp(abs(dot(eye,normal)),0.0,1.0),3.0);
         vec3 env = reflect(-eye, normal);
         float lamps = smoothstep(.85,1.0,abs(sin(env.y*4.6+env.x*1.2)));
         float alloy = step(-.5,vSurface) * (1.-step(.5,vSurface));
         outgoingLight += vec3(.14,.2,.29)*fresnel * alloy;
         outgoingLight += alloy * lamps * (vec3(.027,.042,.058)+diffuseColor.rgb*.19);
         #include <opaque_fragment>`,
        );
    };
    return metal;
  }

  // Ein gefastes, achteckiges Gehäuse mit zwei umlaufenden Schliffkanten.
  function casing() {
    const pos = [],
      uv = [],
      ix = [];
    const perimeter = [
      [-0.33, -0.5],
      [0.33, -0.5],
      [0.5, -0.33],
      [0.5, 0.33],
      [0.33, 0.5],
      [-0.33, 0.5],
      [-0.5, 0.33],
      [-0.5, -0.33],
    ];
    const point = (i, r, z) => [perimeter[i][0] * r, perimeter[i][1] * r, z];
    function face(v) {
      const start = pos.length / 3;
      for (const p of v) {
        pos.push(...p);
        uv.push(p[0] + 0.5 + p[2], p[1] + 0.5 + p[2]);
      }
      for (let i = 1; i < v.length - 1; ++i) ix.push(start, start + i, start + i + 1);
    }
    const levels = [
      [-0.5, 0.86],
      [-0.455, 1],
      [0.455, 1],
      [0.5, 0.86],
    ];
    for (let i = 0; i < 8; ++i) {
      const j = (i + 1) % 8;
      for (let k = 1; k < 4; ++k) {
        const [a, r] = levels[k - 1],
          [b, s] = levels[k];
        face([point(i, r, a), point(j, r, a), point(j, s, b), point(i, s, b)]);
      }
    }
    const end = (z) => perimeter.map((_, i) => point(i, 0.86, z));
    face(end(0.5));
    face(end(-0.5).reverse());
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    return geo;
  }

  const shapes = {
    b: new T.BoxGeometry(),
    h: casing(),
    c: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    l: new T.CylinderGeometry(0.5, 0.5, 1, 8),
    o: new T.SphereGeometry(0.5, 14, 9),
    v: new T.ConeGeometry(0.5, 1, 8),
    g: new T.DodecahedronGeometry(0.5),
    r: new T.TorusGeometry(0.45, 0.05, 6, 28),
    q: new T.OctahedronGeometry(0.5),
  };
  // Bänder, Schrauben und Dichtungen werden direkt in Gelenkkoordinaten
  // gebacken. Die Modellnamen im Cache enthalten Form- und Teamvariante.
  function batch(parent, key, low = false) {
    const pos = [],
      norm = [],
      uv = [],
      rgb = [],
      surface = [],
      ix = [];
    const tr = new T.Object3D(),
      matrix = new T.Matrix3(),
      p = new T.Vector3(),
      col = new T.Color();
    const known = geos.get(key);
    function add(kind, color, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) {
      if (known) return;
      if (low) kind = { h: 'b', c: 'l', o: 'g' }[kind] || kind;
      const src = shapes[kind],
        a = src.attributes,
        start = pos.length / 3;
      tr.position.set(x, y, z);
      tr.rotation.set(rx, ry, rz);
      tr.scale.set(w, h, d);
      tr.updateMatrix();
      matrix.getNormalMatrix(tr.matrix);
      const lit = color > 0xffffff;
      col.setHex(color & 0xffffff);
      for (let i = 0; i < a.position.count; i++) {
        p.fromBufferAttribute(a.position, i).applyMatrix4(tr.matrix);
        pos.push(p.x, p.y, p.z);
        p.fromBufferAttribute(a.normal, i).applyNormalMatrix(matrix);
        norm.push(p.x, p.y, p.z);
        const shade = lit ? 1 : 0.9 + p.y * 0.1;
        rgb.push(col.r * shade, col.g * shade, col.b * shade);
        uv.push(a.uv.getX(i) + x * 2.1, a.uv.getY(i) + y * 1.5 + z * 0.9);
        surface.push(lit ? 1.35 : color === rubber || color === ink ? -1 : 0);
      }
      if (src.index) for (const i of src.index.array) ix.push(start + i);
      else for (let i = 0; i < a.position.count; i++) ix.push(start + i);
    }
    function done() {
      let geo = known;
      if (!geo) {
        if (!pos.length) return null;
        geo = new T.BufferGeometry();
        for (const [k, data, n] of [
          ['position', pos, 3],
          ['normal', norm, 3],
          ['uv', uv, 2],
          ['color', rgb, 3],
          ['surface', surface, 1],
        ])
          geo.setAttribute(k, new T.Float32BufferAttribute(data, n));
        geo.setIndex(ix);
        geo.computeBoundingSphere();
        geos.set(key, geo);
      }
      const mesh = new T.Mesh(geo, armour());
      mesh.name = key;
      parent.add(mesh);
      return mesh;
    }
    const api = { done };
    for (const name of Object.keys(shapes)) api[name] = (...args) => add(name, ...args);
    api.t = (color, x, y, z, d, l) => add('c', color, x, y, z, d, l, d, half);
    api.ax = (color, x, y, z, d, l) => add('c', color, x, y, z, d, l, d, 0, 0, half);
    api.bar = (color, from, to, w, d = w) => {
      const delta = new T.Vector3(...to).sub(new T.Vector3(...from));
      const len = delta.length(),
        mid = delta
          .clone()
          .multiplyScalar(0.5)
          .add(new T.Vector3(...from));
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
      const e = new T.Euler().setFromQuaternion(q);
      add('h', color, mid.x, mid.y, mid.z, w, len, d, e.x, e.y, e.z);
    };
    return api;
  }
  const lit = (c) => c | 0x1000000;

  M.roster = [
    ['Ted', 'Napflegion · Schwerer Mech', 0xffa82e],
    ['Martin', 'Freischärler · Sprengmeister', 0x42b7d1],
    ['Diana', 'Kommandantin · Vorhut', 0xef425d],
    ['Lara', 'Kundschafterin · Fernkampf', 0x73d8a3],
    ['Kobalt', 'Androide · Kurier', 0x4786ff],
    ['Goliath', 'Exoskelett · Brecher', 0xc66b26],
    ['Vesper', 'Söldnerin · Aufklärung', 0xac78fa],
    ['Spalt', 'Cyborg · Sturmtrupp', 0xe65b49],
    ['Orun', 'Gladiator · Mondklan', 0x99cb3e],
    ['Bastion', 'Elite · Palastwache', 0xe6ca78],
    ['Wisp', 'Drohne · Störfunk', 0x21c4e1],
    ['Schlacke', 'Giesserei · Pionier', 0xff6932],
    ['Nyx', 'Gladiatorin · Tiefsee', 0x1cba9f],
    ['Kardinal', 'Elite · Ordensritter', 0xb63243],
    ['Argos', 'Drohne · Vollstrecker', 0xc2d2e0],
    ['Axiom', 'Finalgegner · Der Archon', 0xffc644],
  ].map(([name, role, color]) => ({ name, role, color }));
  const glows = [
    0xffd86b, 0xff805e, 0xffe4ad, 0x97ff38, 0xe096ff, 0x27ffd6, 0x6ddcff, 0xffc44b, 0xff9c33, 0xff5026, 0x86efff,
    0x51ffff, 0x4dcdff,
  ];
  const paint = [
    0xe29127, 0xd4552c, 0xacb8c7, 0x528e4f, 0x8153b6, 0x00898a, 0x4a87b4, 0xa88440, 0xee9327, 0xb74136, 0x377b78,
    0x98ab47, 0x468fdb,
  ];
  const serial = [
    'DRUCK',
    'ROTOR',
    'M-32',
    'SPORE',
    'ION',
    'FLUX',
    'ORBIT',
    'V-6',
    'SPLIT',
    'SALVO',
    'L-17',
    'NOVA',
    'PHASE',
  ];
  const lengths = [0.72, 0.94, 0.46, 0.78, 1.06, 0.93, 0.78, 1.11, 0.89, 1.07, 1.32, 1.13, 0.55];
  const support = [0.28, 0.32, 0.1, 0.32, 0.36, 0.35, 0.37, 0.39, 0.35, 0.39, 0.43, 0.39, 0.17];
  function plate(parent, id, side, w, h, x, y, z) {
    const map = canvasMap('serial' + id, 256, 64, (c, W, H) => {
      c.fillStyle = '#161d28';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#e8dec5';
      c.font = 'bold 34px monospace';
      c.fillText(serial[id], 12, 39);
      c.fillStyle = '#' + paint[id].toString(16).padStart(6, '0');
      for (let i = 0; i < 5; i++) c.fillRect(160 + i * 17, 8, 10, 37);
      c.fillStyle = '#85959d';
      c.fillRect(10, 49, 236, 3);
    });
    if (!decals.has(id)) decals.set(id, new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map })));
    const mesh = decals.get(id).clone();
    mesh.position.set(x, y, z);
    mesh.rotation.y = side * half;
    parent.add(mesh);
  }

  function glove(b, s, z, y) {
    const a = s * 0.062;
    // Handschuh mit vier geschützten Fingern und schräger Manschette.
    b.h(rubber, a, y, z, 0.102, 0.139, 0.15, -0.25);
    b.h(steel, a + s * 0.018, y - 0.018, z + 0.018, 0.094, 0.113, 0.13, -0.18, 0, -s * 0.3);
    for (let j = 0; j < 4; j++) {
      const fy = y + 0.045 - j * 0.031;
      b.h(ink, 0, fy, z - 0.053, 0.122, 0.031, 0.057, -0.1, 0, -s * 0.08);
      b.h(tin, -s * 0.022, fy + 0.003, z - 0.078, 0.061, 0.021, 0.018);
    }
    b.bar(rubber, [-a * 0.45, y + 0.048, z + 0.047], [a, y + 0.04, z - 0.03], 0.049, 0.052);
    b.h(ink, a * 1.2, y - 0.088, z + 0.065, 0.132, 0.09, 0.145, -0.65, 0, s * 0.29);
    b.h(tin, a * 1.2, y - 0.083, z + 0.066, 0.142, 0.023, 0.151, -0.65, 0, s * 0.29);
    b.bar(steel, [a * 1.3, y - 0.115, z + 0.079], [a + s * 0.108, y - 0.285, z + 0.245], 0.13, 0.156);
  }

  function flashMap(id) {
    return canvasMap('flash' + id, 128, 128, (c, w, h) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 63);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.16, '#ffffffe0');
      g.addColorStop(0.35, '#ffffff58');
      g.addColorStop(0.72, '#ffffff19');
      g.addColorStop(1, '#ffffff00');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.save();
      c.translate(64, 64);
      const points = [12, 0, 7, 5, 4, 8, 3, 6, 11, 6, 5, 3, 4][id];
      if ([0, 4, 6, 11, 12].includes(id)) {
        c.strokeStyle = 'rgba(255,255,255,.7)';
        c.lineWidth = 2.4;
        c.beginPath();
        c.arc(0, 0, id === 11 ? 34 : 24, 0, tau);
        c.stroke();
      }
      c.rotate(0.37 * id);
      for (let i = 0; i < points; ++i) {
        const beam = c.createLinearGradient(0, 0, 58, 0);
        beam.addColorStop(0, '#fff');
        beam.addColorStop(0.46, '#ffffffa6');
        beam.addColorStop(1, '#ffffff00');
        c.fillStyle = beam;
        c.beginPath();
        c.moveTo(7, -5);
        c.lineTo(i % 2 ? 35 : 62, 0);
        c.lineTo(7, 5);
        c.fill();
        c.rotate(tau / points);
      }
      c.restore();
    });
  }
  M.weapon = (id, detail = true) => {
    const root = group(),
      frame = group(root),
      actuator = group(frame),
      hand = group(frame);
    const prefix = 'weapon/' + id + '/' + (detail ? 'fine/' : 'field/');
    const b = batch(frame, prefix + 'housing', !detail),
      m = batch(actuator, prefix + 'drive', !detail);
    const C = paint[id],
      light = glows[id],
      L = lengths[id],
      G = lit(light);
    const heavy = [0, 3, 6, 7, 8, 9, 11].includes(id),
      pistol = id === 2,
      tool = id === 12;
    const y = 0.067;
    let muzzleY = y,
      move = (a, k, q, spin, t) => {};
    function socket(p, x, yy, z, d) {
      p.t(ink, x, yy, z, d, 0.036);
      p.t(tin, x, yy, z - 0.015, d * 0.94, 0.022);
      p.t(rubber, x, yy, z - 0.028, d * 0.75, 0.012);
      p.t(ink, x, yy, z - 0.037, d * 0.58, 0.009);
      if (detail) p.r(G, x, yy, z - 0.041, d * 0.55, d * 0.55, d * 0.24);
    }
    function pipe(p, x, yy, start, end, d, body = steel) {
      p.t(body, x, yy, -(start + end) / 2, d, end - start);
      for (const f of [0.08, 0.84]) p.t(rubber, x, yy, -start - (end - start) * f, d * 1.19, 0.037);
      if (detail) p.t(tin, x, yy, -end + 0.046, d * 1.17, 0.013);
    }
    function fins(p, x, yy, z, w, h, n, dz, tilt = 0) {
      if (!detail) return;
      for (let j = 0; j < n; ++j) p.h(j % 4 === 0 ? tin : rubber, x, yy, z - dz * j, w, h, dz * 0.55, tilt);
    }
    function bolts(x, yy, z0, z1, n = 3) {
      if (!detail) return;
      pair((s) => {
        for (let j = 0; j < n; ++j) {
          const z = z0 + ((z1 - z0) * j) / (n - 1);
          b.ax(ink, s * x, yy, z, 0.021, 0.009);
          b.ax(tin, s * (x + 0.005), yy, z, 0.013, 0.006);
          b.b(ink, s * (x + 0.009), yy, z, 0.002, 0.003, 0.01, 0.76);
        }
      });
    }
    function stripe(p, x, yy, z, w, h, d, n = 5) {
      if (!detail) return;
      p.b(ink, x, yy, z, w, h * 0.8, d);
      for (let i = 0; i < n; ++i)
        p.b(brass, x, yy, z + d * ((i + 0.5) / n - 0.5), w * 1.02, h * 0.85, (d * 0.43) / n, -0.46);
    }
    // Ursprung im Handgriff. Den vorderen Griff je nach Gehäuse versetzen.
    b.h(rubber, 0, -0.091, 0.018, 0.082, 0.22, 0.116, -0.26);
    b.h(steel, 0, -0.185, 0.043, 0.094, 0.037, 0.131, -0.26);
    if (detail) {
      for (let i = 0; i < 5; ++i) b.h(ink, 0, -0.054 - i * 0.024, 0.012 + i * 0.006, 0.088, 0.011, 0.12, -0.26);
      b.h(ink, 0, -0.072, -0.105, 0.034, 0.024, 0.152);
      b.h(steel, 0, -0.034, -0.172, 0.031, 0.104, 0.026, 0.28);
      b.h(brass, 0, -0.024, -0.065, 0.019, 0.062, 0.021, -0.31);
      if (!pistol && !tool) b.h(rubber, 0, -0.075, -support[id], 0.081, 0.17, 0.104, 0.08);
      const gloves = batch(hand, prefix + 'gauntlets');
      glove(gloves, 1, 0, -0.087);
      if (!pistol && !tool) glove(gloves, -1, -support[id], -0.105);
      gloves.done();
    }
    switch (id) {
      case 0: {
        // Pneumatischer Stempel mit vier ausfahrenden Führungsbolzen.
        b.t(ink, 0, y, -0.173, 0.25, 0.436);
        b.t(C, 0, y, -0.19, 0.263, 0.223);
        for (const z of [0.03, -0.071, -0.299, -0.367]) b.t(tin, 0, y, z, 0.275, 0.028);
        turn(
          4,
          (x, v) => {
            pipe(b, x * 0.112, y + v * 0.112, 0.2, 0.524, 0.067, bronze);
            m.t(tin, x * 0.112, y + v * 0.112, -0.491, 0.039, 0.293);
            b.t(G, x * 0.112, y + v * 0.112, -0.4, 0.072, 0.018);
          },
          PI / 4,
        );
        m.t(steel, 0, y, -0.522, 0.128, 0.28);
        m.t(ink, 0, y, -0.628, 0.276, 0.081);
        m.t(C, 0, y, -0.662, 0.303, 0.053);
        m.t(tin, 0, y, -0.7, 0.34, 0.057);
        m.r(G, 0, y, -0.732, 0.282, 0.282, 0.092);
        turn(10, (x, v, a) => m.h(steel, x * 0.14, y + v * 0.14, -0.724, 0.068, 0.039, 0.056, 0, 0, a));
        move = (a, k, q) => (actuator.position.z = q * 0.098 - k * (a.alt ? 0.043 : 0.171));
        break;
      }
      case 1: {
        // Exzentrisch montierte Kreissäge mit geschränkten Zähnen.
        b.h(C, 0, y, -0.143, 0.196, 0.177, 0.384);
        b.h(ink, 0, y + 0.069, -0.27, 0.218, 0.063, 0.197);
        fins(b, 0, y + 0.11, -0.159, 0.179, 0.046, 7, 0.032);
        b.ax(steel, 0, y, -0.204, 0.156, 0.266);
        pair((s) => {
          b.ax(C, s * 0.132, y, -0.204, 0.116, 0.032);
          b.ax(ink, s * 0.148, y, -0.204, 0.07, 0.025);
          b.h(steel, s * 0.044, y, -0.476, 0.041, 0.089, 0.486);
          b.ax(brass, s * 0.064, y, -0.683, 0.098, 0.041);
          b.bar(ink, [s * 0.088, y + 0.031, -0.06], [s * 0.117, y + 0.197, -0.36], 0.04);
          b.bar(steel, [s * 0.117, y + 0.197, -0.36], [s * 0.064, y + 0.13, -0.54], 0.04);
        });
        b.ax(rubber, 0, y + 0.194, -0.349, 0.054, 0.279);
        actuator.position.set(0, y, -0.683);
        m.ax(tin, 0, 0, 0, 0.443, 0.024);
        m.ax(steel, 0, 0, 0, 0.36, 0.035);
        m.ax(ink, 0, 0, 0, 0.25, 0.043);
        m.ax(C, 0, 0, 0, 0.157, 0.05);
        turn(detail ? 28 : 15, (x, v, a, i) => {
          m.h(
            i % 3 === 0 ? ivory : tin,
            (i % 2 ? 1 : -1) * 0.005,
            x * 0.229,
            v * 0.229,
            0.03,
            0.064,
            0.044,
            a + 0.37,
          );
          if (detail && i % 2 === 0) m.ax(ink, 0, x * 0.163, v * 0.163, 0.026, 0.041);
        });
        move = (a, k, q, spin) => {
          actuator.rotation.x = spin;
          frame.rotation.z += k * (a.alt ? -0.94 : 0.24);
        };
        break;
      }
      case 2: {
        // Prismenverschluss mit geschlitztem Kompensator.
        b.h(ink, 0, 0.011, -0.135, 0.107, 0.101, 0.402);
        b.h(steel, 0, -0.006, -0.268, 0.116, 0.059, 0.165);
        m.h(C, 0, 0.081, -0.153, 0.123, 0.103, 0.439);
        m.h(steel, 0, 0.126, -0.177, 0.094, 0.025, 0.36);
        m.h(ink, 0, 0.137, -0.047, 0.077, 0.022, 0.165);
        pair((s) => {
          m.h(rubber, s * 0.043, 0.145, 0.036, 0.034, 0.043, 0.049);
          m.b(G, s * 0.043, 0.148, 0.062, 0.014, 0.011, 0.004);
          fins(m, s * 0.062, 0.08, 0.033, 0.015, 0.071, 6, 0.019, -0.33);
          if (detail)
            for (let i = 0; i < 4; i++) m.h(ink, s * 0.048, 0.112, -0.216 - i * 0.031, 0.034, 0.024, 0.017, 0.26);
        });
        m.h(ink, 0, 0.141, -0.331, 0.02, 0.046, 0.032);
        m.b(G, 0, 0.151, -0.314, 0.013, 0.021, 0.006);
        m.h(ink, 0, 0.109, -0.16, 0.124, 0.054, 0.079);
        m.t(brass, 0, 0.105, -0.164, 0.048, 0.077);
        pipe(b, 0, 0.074, 0.291, 0.442, 0.083);
        socket(b, 0, 0.074, -0.425, 0.104);
        b.h(rubber, 0, 0.025, -0.376, 0.102, 0.048, 0.086);
        b.h(G, 0, 0.025, -0.42, 0.055, 0.018, 0.006);
        bolts(0.054, 0.003, 0.03, -0.13, 2);
        move = (a, k) => {
          actuator.position.z = k * 0.074;
          frame.rotation.z += a.alt ? 0.22 * k : 0;
        };
        break;
      }
      case 3: {
        // Flexible Druckkammer, geteilte Düse und Doppelreservoir.
        b.h(steel, 0, y - 0.03, -0.222, 0.214, 0.13, 0.474);
        b.o(ink, 0, y, -0.14, 0.238, 0.238, 0.276);
        b.t(C, 0, y, -0.363, 0.233, 0.295);
        pair((s) => {
          const x = 0.107 * s;
          b.o(steel, x, y + 0.036, -0.173, 0.13, 0.139, 0.331);
          b.t(G, x, y + 0.036, -0.149, 0.115, 0.227);
          b.o(G, x, y + 0.036, -0.04, 0.112, 0.112, 0.092);
          for (const z of [-0.066, -0.217, -0.285]) b.t(rubber, x, y + 0.036, z, 0.138, 0.027);
          b.t(C, x, y + 0.036, -0.304, 0.128, 0.07);
          b.bar(bronze, [x, y + 0.056, -0.331], [s * 0.071, y + 0.036, -0.536], 0.037);
        });
        m.o(G, 0, y + 0.043, -0.43, 0.175, 0.18, 0.298);
        for (const z of [-0.358, -0.511, -0.595]) b.r(tin, 0, y + 0.03, z, 0.216, 0.218, 0.18);
        pipe(b, 0, y, 0.482, 0.718, 0.141, C);
        b.t(tin, 0, y, -0.716, 0.218, 0.071);
        b.t(ink, 0, y, -0.753, 0.186, 0.021);
        b.t(G, 0, y, -0.768, 0.132, 0.022);
        move = (a, k, q, spin, t) => {
          actuator.scale.y = 1 + q * 0.44 + Math.sin(4 * t) * 0.043;
          actuator.position.z = 0.05 * k;
        };
        break;
      }
      case 4: {
        // Resonator mit offenem Feld, Gabeln und schwebendem Kristall.
        b.h(rubber, 0, y, -0.158, 0.174, 0.163, 0.432);
        b.h(C, 0, y, -0.21, 0.201, 0.136, 0.324);
        b.h(steel, 0, y + 0.075, -0.113, 0.132, 0.056, 0.281);
        fins(b, 0, y + 0.109, -0.037, 0.115, 0.02, 6, 0.031);
        bolts(0.101, y - 0.035, -0.09, -0.341);
        b.t(ink, 0, y, -0.388, 0.22, 0.121);
        b.t(G, 0, y, -0.445, 0.186, 0.061);
        actuator.position.set(0, y, -0.646);
        m.q(G, 0, 0, 0, 0.15, 0.15, 0.405);
        m.r(tin, 0, 0, 0, 0.172, 0.172, 0.132, 0.43);
        m.r(G, 0, 0, 0, 0.207, 0.207, 0.129, -0.43);
        pair((s) => {
          b.bar(tin, [s * 0.074, y, -0.359], [s * 0.139, y, -0.55], 0.057, 0.067);
          b.h(C, s * 0.126, y, -0.71, 0.061, 0.124, 0.411, 0, -s * 0.057);
          b.h(G, s * 0.104, y, -0.703, 0.027, 0.066, 0.344);
          b.h(steel, s * 0.111, y, -0.908, 0.06, 0.096, 0.286, 0, s * 0.211);
          b.h(ink, s * 0.095, y, -0.971, 0.066, 0.075, 0.093);
          b.h(G, s * 0.079, y, -1.044, 0.033, 0.042, 0.047);
        });
        b.r(tin, 0, y, -0.86, 0.218, 0.218, 0.315);
        b.r(G, 0, y, -0.879, 0.158, 0.158, 0.13);
        move = (a, k, q, spin, t) => {
          actuator.rotation.z = t * 2.6 + spin;
          actuator.scale.setScalar(1 + 0.12 * Math.sin(t * 5) - 0.33 * k);
        };
        break;
      }
      case 5: {
        // Induktionsspule und kupferne Stromversorgung.
        b.h(C, 0, y, -0.144, 0.189, 0.156, 0.418);
        b.h(ink, 0, y - 0.051, -0.305, 0.202, 0.091, 0.481);
        b.h(tin, 0, y + 0.079, -0.172, 0.127, 0.029, 0.417);
        b.t(rubber, 0, y, -0.367, 0.212, 0.083);
        b.t(G, 0, y, -0.57, 0.111, 0.379);
        for (let i = 0; i < 8; ++i)
          b.r(i % 2 === 0 ? brass : bronze, 0, y, -0.407 - 0.043 * i, 0.183, 0.183, 0.285);
        pair((s) => {
          b.t(steel, s * 0.096, y, -0.513, 0.043, 0.439);
          b.h(ink, s * 0.098, y, -0.179, 0.027, 0.106, 0.251);
          for (let i = 0; i < 5; ++i) b.h(G, s * 0.111, y, -0.096 - 0.04 * i, 0.009, 0.067, 0.021, -0.37);
        });
        m.t(C, 0, y, -0.782, 0.196, 0.143);
        m.t(G, 0, y, -0.828, 0.213, 0.025);
        m.t(steel, 0, y, -0.868, 0.152, 0.053);
        socket(m, 0, y, -0.893, 0.132);
        move = (a, k) => {
          actuator.position.z = k * (a.alt ? 0.01 : 0.039);
        };
        break;
      }

      case 6: {
        // Scheibenmagazin und parallele magnetische Beschleunigungsschienen.
        b.h(steel, 0, 0.027, -0.167, 0.21, 0.134, 0.392);
        b.c(ink, 0, 0.098, -0.258, 0.357, 0.12);
        b.c(C, 0, 0.148, -0.258, 0.363, 0.052);
        b.c(rubber, 0, 0.179, -0.258, 0.309, 0.025);
        actuator.position.set(0, 0.201, -0.258);
        m.c(tin, 0, 0, 0, 0.284, 0.019);
        m.c(steel, 0, 0.013, 0, 0.175, 0.01);
        m.c(ink, 0, 0.023, 0, 0.097, 0.017);
        m.c(G, 0, 0.036, 0, 0.063, 0.011);
        turn(8, (x, v, a) => m.h(rubber, x * 0.112, 0.013, v * 0.112, 0.054, 0.01, 0.026, 0, -a + 0.46));
        pair((s) => {
          b.h(ink, s * 0.124, y, -0.513, 0.061, 0.116, 0.467);
          b.h(C, s * 0.129, y + 0.034, -0.542, 0.077, 0.063, 0.433);
          b.h(tin, s * 0.125, y - 0.039, -0.528, 0.076, 0.042, 0.484);
          b.h(G, s * 0.095, y, -0.574, 0.017, 0.019, 0.363);
          b.h(rubber, s * 0.129, y + 0.046, -0.703, 0.087, 0.061, 0.059);
          fins(b, s * 0.131, y + 0.066, -0.415, 0.06, 0.02, 5, 0.031);
        });
        b.h(ink, 0, 0.011, -0.475, 0.298, 0.041, 0.326);
        move = (a, k, q, spin, t) => {
          actuator.rotation.y = t * 2 + spin;
          actuator.position.z = -0.258 - k * 0.134;
        };
        break;
      }
      case 7: {
        // Sechs rotierende Läufe, seitliche Trommel und freiliegender Gurt.
        b.t(steel, 0, y, -0.158, 0.284, 0.409);
        b.t(C, 0, y, -0.257, 0.298, 0.13);
        for (const z of [0.036, -0.063, -0.178, -0.348]) b.t(ink, 0, y, z, 0.303, 0.023);
        b.ax(ink, 0, -0.004, -0.174, 0.227, 0.372);
        pair((s) => {
          b.ax(C, s * 0.185, -0.004, -0.174, 0.219, 0.04);
          b.ax(steel, s * 0.206, -0.004, -0.174, 0.142, 0.027);
          b.ax(ink, s * 0.224, -0.004, -0.174, 0.078, 0.021);
          b.bar(ink, [s * 0.091, y + 0.088, -0.084], [s * 0.087, y + 0.158, -0.328], 0.036, 0.042);
        });
        b.ax(rubber, 0, y + 0.162, -0.325, 0.056, 0.21);
        if (detail) turn(12, (x, v) => b.t(brass, x * 0.118 - 0.104, y + v * 0.109, -0.177, 0.029, 0.172));
        actuator.position.y = y;
        turn(6, (x, v) => {
          pipe(m, x * 0.082, v * 0.082, 0.31, 1.074, 0.062, tin);
          socket(m, x * 0.082, v * 0.082, -1.066, 0.069);
        });
        for (const z of [-0.427, -0.749, -0.987]) {
          m.t(rubber, 0, 0, z, 0.25, 0.069);
          m.t(z === -0.987 ? C : steel, 0, 0, z, 0.256, 0.035);
        }
        if (detail) turn(6, (x, v) => m.t(tin, x * 0.091, v * 0.091, -1.021, 0.027, 0.022), PI / 6);
        move = (a, k, q, spin) => {
          actuator.rotation.z = spin;
          actuator.position.z = 0.019 * k;
        };
        break;
      }
      case 8: {
        // Breiter Trichter in vier radialen, gelagerten Backen.
        b.h(steel, 0, y, -0.172, 0.213, 0.19, 0.414);
        b.h(ink, 0, y - 0.062, -0.315, 0.206, 0.119, 0.476);
        b.h(C, 0, y + 0.084, -0.164, 0.174, 0.064, 0.383);
        b.t(ink, 0, y, -0.429, 0.247, 0.197);
        for (let i = 0; i < 3; i++) b.t(tin, 0, y, -0.355 - i * 0.053, 0.265, 0.016);
        pair((s) => {
          b.h(C, s * 0.11, y, -0.178, 0.047, 0.136, 0.317);
          stripe(b, s * 0.134, y, -0.175, 0.01, 0.102, 0.27, 7);
        });
        bolts(0.138, y + 0.063, -0.043, -0.296, 4);
        b.t(steel, 0, y, -0.664, 0.198, 0.404);
        b.t(ink, 0, y, -0.852, 0.246, 0.065);
        b.r(G, 0, y, -0.886, 0.217, 0.217, 0.163);
        actuator.position.y = y;
        turn(
          4,
          (x, v, a) => {
            m.h(C, x * 0.127, v * 0.127, -0.678, 0.087, 0.154, 0.291, 0, 0, a);
            m.h(ink, x * 0.157, v * 0.157, -0.714, 0.042, 0.087, 0.205, 0, 0, a);
            m.h(tin, x * 0.16, v * 0.16, -0.779, 0.046, 0.045, 0.15, 0, 0, a);
            m.t(steel, x * 0.136, v * 0.136, -0.849, 0.059, 0.049);
          },
          PI / 4,
        );
        move = (a, k) => {
          actuator.position.z = 0.119 * k;
          actuator.rotation.z = (a.alt ? -1 : 1) * k * 0.23;
        };
        break;
      }
      case 9: {
        // Sechs unabhängige Abschussrohre im Revolverkäfig.
        b.h(rubber, 0, 0.017, -0.18, 0.238, 0.167, 0.451);
        b.t(steel, 0, y, -0.223, 0.286, 0.406);
        b.t(C, 0, y, -0.108, 0.292, 0.149);
        b.t(ink, 0, y, -0.276, 0.306, 0.065);
        b.t(tin, 0, y, -0.352, 0.334, 0.041);
        b.t(rubber, 0, y, -0.419, 0.333, 0.098);
        b.h(steel, 0, 0.204, -0.193, 0.153, 0.037, 0.293);
        fins(b, 0, 0.23, -0.083, 0.136, 0.031, 6, 0.034);
        actuator.position.y = y;
        turn(
          6,
          (x, v, a, i) => {
            pipe(m, x * 0.109, v * 0.109, 0.399, 1.002, 0.102, i % 2 ? rubber : steel);
            m.t(C, x * 0.109, v * 0.109, -0.928, 0.114, 0.113);
            m.t(tin, x * 0.109, v * 0.109, -0.99, 0.119, 0.032);
            socket(m, x * 0.109, v * 0.109, -1.027, 0.104);
            m.h(G, x * 0.159, v * 0.159, -0.726, 0.015, 0.031, 0.128, 0, 0, a);
          },
          PI / 6,
        );
        m.t(steel, 0, 0, -0.654, 0.342, 0.099);
        m.t(C, 0, 0, -0.654, 0.351, 0.066);
        pair((s) => {
          b.h(C, s * 0.142, y, -0.265, 0.047, 0.15, 0.36);
          b.h(ink, s * 0.17, y, -0.241, 0.022, 0.077, 0.254);
          stripe(b, s * 0.184, y, -0.248, 0.01, 0.056, 0.23);
        });
        move = (a, k, q, spin, t) => {
          actuator.rotation.z = (((a.loaded || 0) + k) * PI) / 3;
          actuator.position.z = k * 0.093;
        };
        break;
      }
      case 10: {
        // Langwaffe mit freischwingendem Lauf und Kammerstängel.
        b.h(C, 0, 0.014, -0.211, 0.117, 0.127, 0.646);
        b.h(ink, 0, y, -0.247, 0.133, 0.092, 0.636);
        b.h(steel, 0, 0.001, -0.444, 0.151, 0.094, 0.326);
        b.h(rubber, 0, -0.075, -0.231, 0.088, 0.183, 0.143, -0.12);
        b.h(tin, 0, -0.152, -0.222, 0.098, 0.037, 0.151, -0.12);
        pipe(b, 0, y, 0.497, 1.268, 0.054);
        b.t(ink, 0, y, -1.202, 0.091, 0.207);
        for (let j = 0; j < 3; ++j) b.t(tin, 0, y, -1.176 - j * 0.048, 0.096, 0.018);
        socket(b, 0, y, -1.292, 0.087);
        for (const z of [-0.121, -0.33]) b.h(steel, 0, 0.133, z, 0.071, 0.089, 0.063);
        b.t(ink, 0, 0.186, -0.247, 0.081, 0.419);
        b.t(steel, 0, 0.186, -0.433, 0.113, 0.141);
        b.t(C, 0, 0.186, -0.475, 0.121, 0.027);
        b.t(rubber, 0, 0.186, -0.071, 0.108, 0.129);
        b.t(tin, 0, 0.186, -0.006, 0.112, 0.023);
        b.t(ink, 0, 0.186, 0.009, 0.094, 0.011);
        b.o(0x12657b, 0, 0.186, 0.014, 0.079, 0.079, 0.025);
        b.o(G, -0.017, 0.203, 0.023, 0.018, 0.015, 0.004);
        b.c(steel, 0, 0.234, -0.233, 0.089, 0.051);
        b.c(ink, 0, 0.262, -0.233, 0.092, 0.017);
        b.ax(steel, 0, 0.186, -0.23, 0.081, 0.15);
        fins(b, 0, 0.072, -0.521, 0.13, 0.106, 5, 0.023);
        m.t(tin, 0, y, -0.099, 0.089, 0.188);
        m.ax(steel, 0.073, 0.061, -0.096, 0.021, 0.139);
        m.o(rubber, 0.14, 0.061, -0.096, 0.058);
        bolts(0.068, 0.069, -0.316, -0.431);
        move = (a, k) => {
          const f = Math.sin(PI * k);
          actuator.position.z = f * 0.104;
          actuator.rotation.z = f * 0.62;
        };
        break;
      }
      case 11: {
        // Gefaltete Schutzsegmente um ein laufendes Schwungrad.
        b.h(steel, 0, 0.014, -0.255, 0.213, 0.132, 0.593);
        b.t(ink, 0, y, -0.284, 0.28, 0.548);
        b.t(C, 0, y, -0.157, 0.293, 0.239);
        b.t(tin, 0, y, -0.066, 0.303, 0.047);
        b.t(G, 0, y, -0.279, 0.301, 0.036);
        b.t(steel, 0, y, -0.418, 0.334, 0.179);
        b.t(rubber, 0, y, -0.497, 0.367, 0.047);
        b.t(ink, 0, y, -0.783, 0.218, 0.516);
        b.t(G, 0, y, -0.859, 0.239, 0.281);
        actuator.position.y = y;
        turn(
          3,
          (x, v, a) => {
            m.h(C, x * 0.166, v * 0.166, -0.752, 0.088, 0.171, 0.487, 0, 0, a);
            m.h(steel, x * 0.196, v * 0.196, -0.729, 0.047, 0.109, 0.399, 0, 0, a);
            m.h(G, x * 0.219, v * 0.219, -0.736, 0.018, 0.033, 0.264, 0, 0, a);
            m.t(tin, x * 0.167, v * 0.167, -1, 0.097, 0.068);
            m.t(ink, x * 0.167, v * 0.167, -1.038, 0.065, 0.034);
          },
          PI / 2,
        );
        b.r(steel, 0, y, -1.024, 0.331, 0.331, 0.524);
        b.t(rubber, 0, y, -1.05, 0.284, 0.113);
        b.r(G, 0, y, -1.105, 0.262, 0.262, 0.286);
        b.o(G, 0, y, -1.094, 0.214, 0.214, 0.099);
        move = (a, k, q, spin, t) => {
          actuator.rotation.z = t * 0.89 + 2 * k;
          actuator.position.z = 0.112 * k;
        };
        break;
      }
      case 12: {
        // Offene Wiege mit einzelnem herausnehmbarem Transponder.
        b.h(ink, 0, 0.035, -0.099, 0.134, 0.127, 0.277);
        b.h(C, 0, 0.048, -0.077, 0.148, 0.113, 0.169);
        b.h(steel, 0, 0.031, -0.302, 0.213, 0.07, 0.246);
        b.h(ink, 0, 0.085, -0.129, 0.163, 0.08, 0.11);
        pair((s) => {
          b.h(C, s * 0.116, 0.067, -0.334, 0.041, 0.084, 0.297, 0, -s * 0.136);
          b.t(tin, s * 0.129, 0.07, -0.459, 0.057, 0.112);
          b.t(G, s * 0.129, 0.07, -0.517, 0.042, 0.019);
          b.h(G, s * 0.11, 0.111, -0.317, 0.021, 0.01, 0.146, 0, -s * 0.136);
        });
        actuator.position.set(0, 0.108, -0.331);
        m.c(ink, 0, 0, 0, 0.197, 0.06);
        m.c(G, 0, 0.012, 0, 0.213, 0.02);
        m.c(tin, 0, 0.038, 0, 0.184, 0.031);
        m.c(rubber, 0, 0.061, 0, 0.138, 0.025);
        turn(3, (x, v, a) => m.h(C, x * 0.065, 0.068, v * 0.065, 0.076, 0.038, 0.041, 0, -a));
        m.o(G, 0, 0.079, 0, 0.064, 0.043, 0.064);
        move = (a, k, q, spin, t) => {
          actuator.rotation.y = t * 2.2;
          actuator.visible = !a.beacon;
        };
        break;
      }
    }
    const led = group(frame),
      needle = group(frame);
    if (detail) {
      if (id === 0 || id === 8) {
        const z = id === 0 ? 0.075 : 0.068;
        b.t(rubber, 0, 0.154, z, 0.097, 0.045);
        b.t(tin, 0, 0.154, z + 0.019, 0.088, 0.021);
        b.t(ink, 0, 0.154, z + 0.032, 0.074, 0.008);
        for (let i = -4; i <= 4; ++i) {
          const a = i * 0.461;
          b.t(i === 4 ? lit(0xff4931) : G, Math.sin(a) * 0.03, 0.154 + Math.cos(a) * 0.03, z + 0.038, 0.006, 0.006);
        }
        needle.position.set(0, 0.154, z + 0.043);
        const gauge = batch(needle, prefix + 'pressure');
        gauge.b(lit(0xff9c32), 0, 0.012, 0, 0.004, 0.033, 0.003);
        gauge.t(tin, 0, 0, 0.002, 0.009, 0.004);
        gauge.done();
      }
      if (id === 1) {
        b.h(ink, 0, 0.157, -0.046, 0.132, 0.024, 0.128);
        b.h(C, 0, 0.169, -0.046, 0.121, 0.012, 0.115);
        for (let i = -1; i <= 1; i++) b.h(rubber, i * 0.033, 0.176, -0.046, 0.016, 0.009, 0.074, 0.015, -0.08);
        pair((s) => b.c(tin, s * 0.077, 0.157, -0.054, 0.019, 0.014));
      }
      if (id === 2) {
        m.b(ink, 0, 0.14, -0.165, 0.051, 0.012, 0.144);
        m.b(G, 0, 0.148, -0.115, 0.021, 0.006, 0.041);
        for (let j = 0; j < 4; ++j) m.b(steel, 0, 0.146, -0.19 - 0.026 * j, 0.057, 0.014, 0.012);
      }
      if (id === 3) {
        b.t(ink, 0, 0.179, -0.202, 0.079, 0.264);
        b.t(G, 0, 0.186, -0.195, 0.067, 0.183);
        for (let i = 0; i < 5; ++i) b.t(steel, 0, 0.186, -0.107 - 0.043 * i, 0.074, 0.012);
      }
      if (id === 4 || id === 5) {
        pair((s) => {
          const x = s * (id === 4 ? 0.084 : 0.078);
          b.t(steel, x, 0.147, -0.187, 0.045, 0.285);
          b.t(G, x, 0.152, -0.182, 0.042, 0.186);
          for (let i = 0; i < 4; ++i) b.t(ink, x, 0.152, -0.117 - 0.047 * i, 0.05, 0.014);
          b.t(ink, x, 0.147, -0.028, 0.044, 0.041);
          b.t(G, x, 0.147, -0.004, 0.021, 0.009);
        });
        if (id === 5)
          for (let i = 0; i < 5; ++i) b.h(rubber, 0, 0.164, -0.036 - 0.054 * i, 0.095, 0.021, 0.023, 0.178);
      }
      if (id === 6)
        turn(4, (x, v, a) => m.h(C, x * 0.104, 0.014, v * 0.104, 0.046, 0.01, 0.012, 0, -a + 0.48), 0.35);
      if (id === 7) {
        b.t(steel, 0, 0.214, -0.097, 0.071, 0.245);
        b.t(ink, 0, 0.214, 0.016, 0.057, 0.055);
        b.t(G, 0, 0.214, 0.046, 0.029, 0.011);
        for (let j = 0; j < 4; ++j) b.t(ink, 0, 0.214, -0.032 - j * 0.039, 0.084, 0.015);
      }
      if (id === 9) {
        b.h(ink, 0, 0.184, 0.019, 0.154, 0.066, 0.059);
        b.h(steel, 0, 0.184, 0.051, 0.138, 0.056, 0.018);
        for (let j = 0; j < 6; ++j) b.t(ink, (j - 2.5) * 0.021, 0.184, 0.061, 0.019, 0.013);
        needle.position.set(-0.0525, 0.184, 0.07);
        const count = batch(needle, prefix + 'salvo');
        for (let j = 0; j < 6; ++j) count.t(G, j * 0.021, 0, 0, 0.013, 0.009);
        count.done();
      }
      if (id === 10) {
        b.r(0x75d1f3, 0, 0.186, 0.031, 0.069, 0.069, 0.032);
        b.b(ink, 0, 0.186, 0.031, 0.063, 0.002, 0.002);
        b.b(ink, 0, 0.186, 0.031, 0.002, 0.063, 0.002);
        b.t(G, 0, 0.186, 0.034, 0.006, 0.006);
      }
      if (id === 11) {
        b.t(steel, 0, 0.201, -0.203, 0.087, 0.301);
        b.t(rubber, 0, 0.2, -0.045, 0.084, 0.046);
        b.t(G, 0, 0.2, -0.023, 0.052, 0.006);
        for (let j = 0; j < 3; ++j) b.t(ink, 0, 0.202, -0.091 - j * 0.067, 0.099, 0.029);
        turn(3, (x, v) => b.t(ink, x * 0.015, 0.199 + v * 0.015, -0.016, 0.013, 0.01));
      }
      if (id === 12)
        pair((s) => {
          b.h(ink, s * 0.044, 0.111, -0.068, 0.026, 0.024, 0.103);
          b.h(G, s * 0.044, 0.125, -0.068, 0.014, 0.009, 0.078);
        });
      const z = id === 10 ? 0.112 : pistol ? 0.067 : 0.071;
      const span = pistol ? 0.084 : heavy ? 0.163 : 0.123;
      const top = pistol ? 0.064 : heavy ? 0.092 : 0.079;
      b.h(ink, 0, top, z - 0.023, span + 0.022, 0.071, 0.053);
      b.h(steel, 0, top, z + 0.005, span + 0.013, 0.057, 0.015);
      b.b(ink, 0, top, z + 0.014, span, 0.045, 0.006);
      led.position.set(-span * 0.43, top, z + 0.018);
      const gauge = batch(led, prefix + 'gauge');
      for (let k = 0; k < 6; k++)
        gauge.b(G, span * 0.142 * (k + 0.5), 0, 0, span * 0.112, 0.018 + 0.003 * k, 0.006);
      gauge.done();
      if (!pistol && !tool) {
        const x = [0.135, 0.102, 0, 0.128, 0.108, 0.1, 0.112, 0.149, 0.135, 0.17, 0.064, 0.148][id];
        pair((s) => plate(frame, id, s, 0.144, 0.036, s * x, 0.076, id === 10 ? -0.353 : -0.151));
      }
    }
    b.done();
    m.done();
    root.updateMatrixWorld(true);
    const bounds = (root.userData.bounds = new T.Box3());
    for (const p of [frame, actuator]) for (const mesh of p.children) if (mesh.isMesh) bounds.expandByObject(mesh);
    if (!flares.has(id))
      flares.set(
        id,
        new T.SpriteMaterial({ map: flashMap(id), color: light, depthWrite: false, blending: T.AdditiveBlending }),
      );
    const flare = new T.Sprite(flares.get(id));
    flare.position.set(0, muzzleY, -L - 0.081);
    flare.visible = false;
    frame.add(flare);
    hand.visible = false;
    let spin = 0;
    root.userData.side = 1;
    root.userData.pose = (s = 1) => ({
      x: s * (pistol ? 0.207 : tool ? 0.196 : heavy ? 0.261 : 0.239),
      y: -(pistol ? 0.209 : tool ? 0.201 : heavy ? 0.272 : id === 10 ? 0.283 : id === 1 ? 0.279 : 0.24),
      z: -(pistol ? 0.411 : tool ? 0.385 : heavy ? 0.5 : id === 10 ? 0.465 : 0.439),
      rx: id === 1 ? -0.007 : 0.018,
      ry: s * 0.111,
      rz: s * (id === 1 ? 0.27 : -0.061),
    });
    root.userData.animate = (a = {}, t = 0, dt = 0.016) => {
      const active = !(id === 2 && a.dual && (a.hand || 1) !== root.userData.side);
      const k = active ? a.kick || 0 : 0,
        q = a.charge || 0;
      const swap = Math.min(1, (a.swap || 0) / 0.16);
      spin += (a.spin || 0) * dt * (id === 1 ? 34 : 23);
      hand.visible = detail && !!a.fp;
      const f = a.fp ? 1 : 0.4;
      frame.position.set(
        swap * (id % 2 === 0 ? -0.07 : 0.07),
        f * (k * 0.019 - swap * 0.33),
        f * (k * (heavy ? 0.081 : 0.049) + q * 0.028 + swap * 0.096),
      );
      frame.rotation.set(
        f * (k * (pistol ? 0.214 : 0.096) - swap * (0.36 + 0.025 * id)),
        0,
        f * swap * (id % 2 === 0 ? 0.69 : -0.53),
      );
      if (id === 0 || id === 1) frame.position.z -= k * (a.alt ? 0.207 : 0.103);
      move(a, k, q, spin, t);
      if (id === 0 || id === 8) needle.rotation.z = 1.74 - Math.min(1, q + k) * 3.45;
      if (id === 9 && detail) {
        const count = a.loaded ?? Math.round(q * 6);
        // Jede geladene Rakete schaltet genau eine Kammer auf Rot.
        const geo = needle.children[0].geometry;
        const n = geo.index.count / 6;
        if (geo.drawRange.count !== n * count) geo.setDrawRange(0, n * count);
      }
      const capacity = M.weapons?.[id]?.max;
      const reserve = !capacity || !a.ammo ? 1 : Math.min(1, (a.ammo[id] || 0) / capacity);
      led.scale.x = Math.max(0.015, id === 9 && a.loaded ? a.loaded / 6 : q > 0.01 ? q : reserve);
      flare.visible = k > 0.57 && id !== 1;
      if (flare.visible) {
        const power = Math.sqrt((k - 0.57) / 0.43);
        const size = (id === 11 ? 0.84 : heavy ? 0.59 : pistol ? 0.27 : 0.4) * (0.75 + k * 0.33);
        flare.scale.set(size * power, size * power, 1);
      }
    };
    return root;
  };

  const teams = [0xff3139, 0x267afe],
    teamLeds = [0xff7159, 0x6bcaff];
  const headMaps = new Map();
  M.portrait = (id) => {
    const path =
      id < 4 ? '../assets/cast/' + M.roster[id].name.toLowerCase() + '.webp' : 'portraits/' + id + '.webp';
    return M.asset ? M.asset(path) : path;
  };
  function face(id, parent) {
    // Unverzerrte Originalkonturen auf einer gekrümmten Maske, das Profil
    // aus Nase, Wangen und Haaransatz. Hinterkopf und Visier sind separat.
    const source = [
      [346, 361, 0.421, 0.59, 0.465],
      [524, 524, 0.302, 0.67, 0.442],
      [475, 711, 0.238, 0.69, 0.48],
      [1200, 1350, 0.328, 0.686, 0.495],
    ][id];
    const [width, height, w, noseY, noseX] = source,
      h = (w * height) / width;
    if (!headMaps.has(id)) {
      const geo = new T.PlaneGeometry(w, h, 26, 27);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i) / w + 0.5,
          v = 0.5 - pos.getY(i) / h;
        const nose = Math.exp(-(((u - noseX) / 0.124) ** 2 + ((v - noseY) / 0.095) ** 2));
        const bulge = Math.max(-0.4, 1 - 4.2 * (u - 0.5) ** 2 - 2.55 * (v - 0.5) ** 2);
        const z = (id === 0 ? 0.107 : 0.094) * bulge + 0.023 * nose;
        pos.setZ(i, z);
      }
      geo.computeVertexNormals();
      const map = new T.TextureLoader().load(M.portrait(id));
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      const material = new T.MeshBasicMaterial({ map, alphaTest: 0.48, side: T.DoubleSide });
      headMaps.set(id, { geo, material });
    }
    const { geo, material } = headMaps.get(id);
    const mesh = new T.Mesh(geo, material);
    mesh.rotation.y = PI;
    mesh.position.set(0, id === 0 ? 0.014 : id === 3 ? 0.018 : 0, id === 0 ? -0.082 : -0.065);
    parent.add(mesh);
  }

  function headForm(id, C, E, parent, tag) {
    const b = batch(parent, tag + 'helm'),
      glass = lit(E);
    const dome = (col, x = 0) => b.o(col, x, 0.006, 0.016, 0.291, 0.353, 0.316);
    const ear = (s, col = steel, r = 0.106) => {
      b.ax(rubber, s * 0.135, 0, 0, r + 0.031, 0.051);
      b.ax(col, s * 0.168, 0, 0, r, 0.028);
      b.ax(glass, s * 0.183, 0, 0, r * 0.38, 0.01);
    };
    function visor(y = 0, width = 0.249, h = 0.056) {
      b.h(ink, 0, y, -0.116, width + 0.026, h + 0.039, 0.095);
      b.h(glass, 0, y, -0.166, width, h, 0.012);
      b.b(lit(white), 0, y + 0.005, -0.173, width * 0.86, h * 0.18, 0.004);
    }
    if (id < 4) {
      const hair = [0x575d69, 0x60392a, 0x3c2e2b, 0x553220][id];
      const w = [0.333, 0.267, 0.21, 0.251][id];
      b.o(hair, 0, -0.004, 0.031, w, id === 1 ? 0.279 : 0.306, 0.237);
      if (id === 0) {
        b.o(steel, 0, -0.116, 0.038, 0.418, 0.123, 0.356);
        pair((s) => {
          b.v(hair, s * 0.117, 0.128, 0.02, 0.102, 0.139, 0.083, 0.21, 0, -s * 0.28);
          b.h(C, s * 0.184, -0.081, -0.031, 0.074, 0.127, 0.155, -0.2, 0, s * 0.24);
          b.h(glass, s * 0.199, -0.088, -0.11, 0.051, 0.023, 0.021);
        });
      }
      if (id === 1) {
        pair((s) => ear(s, C, 0.081));
        b.bar(steel, [0.156, -0.028, -0.02], [0.109, -0.087, -0.153], 0.014);
        b.h(ink, 0.087, -0.087, -0.154, 0.055, 0.026, 0.031);
      }
      if (id === 2) {
        b.o(hair, 0, 0.054, 0.133, 0.155, 0.175, 0.122);
        b.h(steel, -0.111, 0.012, 0.003, 0.047, 0.084, 0.079);
        b.bar(ink, [-0.117, 0.016, 0.008], [-0.129, 0.218, 0.036], 0.017);
        b.o(glass, -0.129, 0.213, 0.038, 0.028);
        b.h(C, 0.117, -0.052, 0.018, 0.036, 0.087, 0.069);
      }
      if (id === 3) {
        b.o(hair, 0, -0.076, 0.071, 0.289, 0.374, 0.199);
        b.h(C, 0, -0.14, 0.008, 0.287, 0.086, 0.231, 0.08);
        pair((s) => b.o(hair, 0.114 * s, -0.074, -0.016, 0.057, 0.253, 0.113, 0.08));
      }
      face(id, parent);
    } else
      switch (id) {
        case 4:
          dome(ivory);
          b.h(C, 0, 0.078, -0.033, 0.19, 0.15, 0.241, -0.12);
          visor(0.013, 0.237, 0.04);
          b.h(steel, 0, -0.079, -0.093, 0.124, 0.113, 0.107, 0.24);
          b.h(glass, 0, -0.076, -0.15, 0.025, 0.061, 0.014);
          pair((s) => {
            ear(s, ivory);
            b.bar(C, [s * 0.121, 0.057, 0.02], [s * 0.186, 0.238, 0.117], 0.036);
          });
          break;
        case 5:
          b.h(ink, 0, 0.004, 0.013, 0.335, 0.36, 0.313);
          b.h(C, 0, 0.093, -0.021, 0.357, 0.175, 0.341, 0.099);
          visor(0, 0.254, 0.052);
          b.h(tin, 0, -0.093, -0.111, 0.204, 0.148, 0.15, 0.096);
          pair((s) => {
            b.h(rubber, s * 0.141, -0.075, -0.101, 0.085, 0.138, 0.189);
            for (let j = 0; j < 2; j++) b.h(ink, s * (0.022 + 0.044 * j), -0.089, -0.187, 0.024, 0.09, 0.018);
            b.t(brass, s * 0.153, -0.086, -0.188, 0.052, 0.044);
          });
          break;
        case 6:
          b.o(C, 0, 0.014, 0.059, 0.378, 0.408, 0.377);
          b.o(rubber, 0, 0.01, -0.051, 0.293, 0.34, 0.269);
          b.h(C, 0, 0.124, -0.101, 0.267, 0.078, 0.186, 0.21);
          pair((s) => b.h(glass, s * 0.06, 0.021, -0.179, 0.086, 0.023, 0.012, 0, s * 0.21, s * 0.19));
          b.h(ink, 0, -0.081, -0.13, 0.19, 0.142, 0.139, -0.31);
          b.h(C, 0, -0.14, -0.036, 0.31, 0.116, 0.248, -0.26);
          break;
        case 7:
          dome(steel);
          b.h(0x988678, 0.05, 0.006, -0.059, 0.149, 0.277, 0.201, -0.05);
          b.h(ink, -0.054, 0.024, -0.119, 0.181, 0.142, 0.097);
          b.t(C, -0.072, 0.039, -0.169, 0.117, 0.069);
          b.t(glass, -0.072, 0.039, -0.205, 0.081, 0.019);
          b.h(ink, 0.069, 0.022, -0.165, 0.096, 0.036, 0.021);
          b.b(lit(white), 0.065, 0.022, -0.179, 0.036, 0.016, 0.009);
          b.h(rubber, 0, -0.083, -0.1, 0.195, 0.114, 0.144);
          for (let j = -2; j <= 2; j++) b.b(tin, j * 0.032, -0.083, -0.173, 0.019, 0.073, 0.015);
          ear(-1, C);
          break;
        case 8:
          b.g(0x586436, 0, 0.023, 0.036, 0.368, 0.393, 0.34);
          b.h(C, 0, 0.076, -0.092, 0.264, 0.172, 0.17, 0.14);
          pair((s) => {
            b.h(ink, s * 0.077, 0.019, -0.151, 0.137, 0.071, 0.074, 0, s * 0.29, s * 0.32);
            b.h(glass, s * 0.076, 0.011, -0.189, 0.086, 0.024, 0.019, 0, s * 0.29, s * 0.32);
            b.bar(bronze, [s * 0.122, 0.081, -0.006], [s * 0.211, 0.181, 0.019], 0.098);
            b.v(ivory, s * 0.213, 0.238, 0.041, 0.091, 0.168, 0.099, 0.12, 0, s * 0.16);
            b.v(ivory, s * 0.073, -0.083, -0.179, 0.056, 0.152, 0.055, 0.2, 0, s * 0.12);
          });
          b.h(0x6c7841, 0, -0.078, -0.117, 0.215, 0.134, 0.152);
          b.h(ink, 0, -0.067, -0.194, 0.163, 0.019, 0.02);
          break;
        case 9:
          dome(C);
          b.h(steel, 0, -0.038, -0.071, 0.25, 0.208, 0.18);
          visor(0.023, 0.246, 0.029);
          b.h(C, 0, -0.047, -0.173, 0.042, 0.184, 0.035, 0.13);
          for (let i = 0; i < 7; i++)
            b.h(0xb83b32, 0, 0.178 - i * i * 0.003, -0.058 + i * 0.043, 0.047, 0.159, 0.045, 0.11 * i);
          pair((s) => {
            ear(s, C, 0.086);
            b.h(C, s * 0.092, -0.081, -0.112, 0.079, 0.188, 0.079, 0.24, 0, s * 0.27);
          });
          break;
        case 10:
          b.o(steel, 0, 0, 0, 0.417, 0.285, 0.334);
          b.t(ink, 0, 0, -0.104, 0.246, 0.15);
          b.r(C, 0, 0, -0.176, 0.227, 0.227, 0.238);
          b.o(glass, 0, 0, -0.176, 0.142, 0.142, 0.068);
          b.t(lit(white), 0, 0, -0.211, 0.044, 0.012);
          pair((s) => b.h(C, s * 0.161, 0.051, 0.014, 0.137, 0.134, 0.273, -0.25, 0, s * 0.25));
          break;
        case 11:
          dome(ink);
          b.h(C, 0, 0.016, -0.079, 0.291, 0.326, 0.217, 0.067);
          b.h(ink, 0, 0.043, -0.195, 0.242, 0.124, 0.062);
          b.h(glass, 0, 0.043, -0.227, 0.194, 0.064, 0.021);
          pair((s) => {
            b.t(rubber, s * 0.093, -0.084, -0.177, 0.116, 0.098);
            b.t(tin, s * 0.093, -0.084, -0.222, 0.095, 0.036);
            b.t(ink, s * 0.093, -0.084, -0.244, 0.063, 0.014);
          });
          break;
        case 12:
          b.o(0x245578, 0, 0, 0.026, 0.231, 0.321, 0.371);
          b.g(C, 0, 0.085, 0.021, 0.293, 0.189, 0.371);
          pair((s) => {
            for (let i = 0; i < 3; i++)
              b.v(
                i === 1 ? C : 0x4482a2,
                s * (0.147 + i * 0.014),
                0.037 - i * 0.062,
                0.049,
                0.087,
                0.298,
                0.077,
                1.12,
                0,
                -s * 1.02,
              );
            b.o(ink, s * 0.069, 0.018, -0.117, 0.084, 0.096, 0.084);
            b.o(glass, s * 0.074, 0.018, -0.148, 0.043, 0.056, 0.032);
            b.bar(C, [s * 0.073, -0.063, -0.109], [s * 0.042, -0.19, -0.133], 0.031);
          });
          b.v(C, 0, 0.134, 0.084, 0.054, 0.307, 0.178, 0.73);
          break;
        case 13:
          b.h(C, 0, 0.021, 0.014, 0.282, 0.317, 0.314, -0.08);
          b.h(ink, 0, -0.055, -0.119, 0.213, 0.194, 0.123, 0.19);
          visor(0.037, 0.233, 0.024);
          b.h(tin, 0, -0.027, -0.19, 0.037, 0.244, 0.027);
          pair((s) => {
            b.h(brass, s * 0.076, 0.076, -0.135, 0.14, 0.052, 0.123, 0, s * 0.23, s * 0.23);
            b.v(C, s * 0.121, 0.145, 0.031, 0.079, 0.246, 0.114, 0.237, 0, -s * 0.177);
            b.h(steel, s * 0.073, -0.069, -0.163, 0.063, 0.166, 0.05, 0.23, 0, s * 0.198);
          });
          break;
        case 14:
          b.h(rubber, 0, 0.021, 0.012, 0.343, 0.257, 0.345);
          b.h(C, 0, 0.117, -0.022, 0.374, 0.091, 0.359, 0.11);
          for (let i = -1; i <= 1; i++) {
            b.t(steel, i * 0.105, 0.028, -0.172, 0.112, 0.105);
            b.t(ink, i * 0.105, 0.028, -0.218, 0.087, 0.038);
            b.t(glass, i * 0.105, 0.028, -0.24, 0.059, 0.019);
          }
          b.h(steel, 0, -0.079, -0.103, 0.239, 0.103, 0.135, -0.16);
          break;
        case 15:
          dome(ink);
          b.h(0xefe6ce, 0, -0.024, -0.092, 0.219, 0.241, 0.171, -0.04);
          pair((s) => {
            b.h(ink, s * 0.057, 0.021, -0.171, 0.117, 0.069, 0.044, 0, s * 0.168, s * 0.26);
            b.h(glass, s * 0.059, 0.021, -0.195, 0.095, 0.023, 0.012, 0, s * 0.168, s * 0.26);
            b.h(C, s * 0.118, -0.049, -0.082, 0.064, 0.227, 0.168, -0.12, 0, -s * 0.13);
            b.v(C, s * 0.119, 0.135, 0.021, 0.121, 0.309, 0.158, 0.56, 0, -s * 0.39);
            b.h(ink, s * 0.036, -0.092, -0.174, 0.021, 0.091, 0.023, 0.08, 0, -s * 0.1);
          });
          b.q(C, 0, 0.148, -0.093, 0.073, 0.297, 0.111);
          b.q(glass, 0, 0.092, -0.158, 0.041, 0.107, 0.036);
          break;
      }
    b.done();
  }

  M.character = (id, team = -1) => {
    const row = M.roster[id],
      C = teams[team] ?? row.color;
    const E =
      teamLeds[team] ??
      [
        0xffd166, 0x58d9ff, 0xff6d55, 0x94ffad, 0x3aceff, 0xffbc4d, 0xf7aaff, 0xff402d, 0xffd345, 0xadfcff,
        0x5fffff, 0x6cffdf, 0xc4ff67, 0xf94231, 0xff4833, 0xff9622,
      ][id];
    const G = lit(E),
      H = [0, 5, 8, 11, 14, 15].includes(id),
      drone = id === 10 || id === 14;
    const S = [
      steel,
      steel,
      tin,
      0x30475a,
      ivory,
      steel,
      0x352947,
      steel,
      bronze,
      0x5e6074,
      ivory,
      0x705646,
      0x234f64,
      steel,
      steel,
      0x34293d,
    ][id];
    const tag = 'combatant/' + id + '/' + team + '/';
    const root = group(),
      hips = group(root, 0, 0.867),
      chest = group(hips);
    const head = group(chest, 0, [0.739, 0.802, 0.809, 0.799][id] ?? 0.76, -0.015);
    if (id < 4) head.scale.setScalar([1, 1.21, 1.19, 1.115][id]);
    const arms = group(chest, 0, 0.461, -0.033),
      right = group(arms, 0.17, -0.126, -0.327),
      left = group(arms, -0.17, -0.126, -0.327);
    const b = batch(chest, tag + 'suit'),
      arm = batch(arms, tag + 'arms'),
      pelvis = batch(hips, tag + 'hips');
    const w = H ? 0.529 : [2, 3, 6, 12].includes(id) ? 0.389 : 0.45;
    const leg = [],
      rotor = group(chest, 0, 0.73, 0.205),
      extra = batch(rotor, tag + 'reactor');
    headForm(id, C, E, head, tag);
    b.h(rubber, 0, 0.297, 0.012, w * 0.89, 0.481, 0.284);
    b.h(S, 0, 0.438, 0.011, w, 0.298, 0.328);
    b.h(C, 0, 0.451, -0.065, w * 1.046, 0.232, 0.259, 0.095);
    b.h(C, 0, 0.407, 0.156, w * 0.831, 0.299, 0.11);
    b.h(ink, 0, 0.347, 0.19, w * 0.524, 0.374, 0.143);
    for (let i = 0; i < 3; i++) {
      b.h(i === 1 ? C : S, 0, 0.23 - i * 0.064, -0.118, w * (0.73 - i * 0.046), 0.087, 0.11, 0.154);
      b.b(i === 1 ? G : steel, 0, 0.44 - 0.066 * i, 0.263, w * 0.38, 0.03, 0.017);
    }
    b.c(ink, 0, 0.575, 0, 0.286, 0.076);
    b.c(tin, 0, 0.607, 0, 0.294, 0.025);
    b.c(rubber, 0, 0.646, 0, 0.183, 0.118);
    if (id < 4) b.c(steel, 0, 0.644, 0, 0.217, 0.033);
    b.h(ink, 0, 0.458, -0.192, 0.164, 0.131, 0.036, 0.069);
    b.h(G, 0, 0.46, -0.215, 0.108, 0.044, 0.011);
    pelvis.h(ink, 0, 0.003, 0.003, w * 0.84, 0.188, 0.297);
    pelvis.h(steel, 0, 0.052, 0.003, w * 0.92, 0.082, 0.32);
    pelvis.h(brass, 0, 0.05, -0.164, 0.121, 0.073, 0.033);
    const shoulderX = w * 0.564;
    const forearm = group(arms, -(shoulderX + 0.018), -0.213, -0.133);
    const gloveLeft = group(arms),
      axisY = new T.Vector3(0, 1, 0),
      toWrist = new T.Vector3();
    const fore = batch(forearm, tag + 'support'),
      gauntlet = batch(gloveLeft, tag + 'glove');
    fore.h(C, 0, 0.48, 0, H ? 0.138 : 0.117, 0.96, H ? 0.138 : 0.117);
    fore.h(tin, 0, 0.776, 0, H ? 0.144 : 0.124, 0.119, H ? 0.144 : 0.124);
    gauntlet.h(ink, 0, 0, 0, 0.126, 0.143, 0.133);
    gauntlet.h(tin, -0.048, 0, 0, 0.05, 0.096, 0.113);
    fore.done();
    gauntlet.done();
    pair((s) => {
      b.h(S, s * shoulderX, 0.451, 0.003, H ? 0.268 : 0.195, H ? 0.276 : 0.218, H ? 0.341 : 0.277, 0, 0, s * 0.17);
      b.h(C, s * shoulderX, 0.514, -0.006, H ? 0.277 : 0.21, H ? 0.202 : 0.136, H ? 0.36 : 0.286, 0, 0, -s * 0.13);
      b.h(ink, s * (shoulderX + 0.031), 0.496, -(H ? 0.186 : 0.151), 0.113, 0.047, 0.014, 0, 0, -s * 0.125);
      b.b(G, s * (shoulderX + 0.028), 0.494, -(H ? 0.196 : 0.161), 0.076, 0.018, 0.009, 0, 0, -s * 0.125);
      b.bar(tin, [s * w * 0.14, 0.433, -0.206], [s * w * 0.417, 0.55, -0.157], 0.028, 0.027);
      b.h(rubber, s * (w * 0.422), 0.037, -0.079, 0.082, 0.132, 0.142, -0.097);
      b.h(S, s * (w * 0.423), 0.07, -0.085, 0.096, 0.044, 0.151);
      const shoulder = [s * shoulderX, 0, 0],
        elbow = [s * (shoulderX + 0.018), -0.213, -0.133];
      const wrist = [0.17, -0.17, -0.327];
      arm.bar(rubber, shoulder, elbow, H ? 0.163 : 0.134);
      arm.bar(S, [s * shoulderX, -0.048, -0.021], elbow, H ? 0.18 : 0.146);
      arm.o(ink, ...elbow, 0.148);
      if (s === 1) {
        arm.bar(C, elbow, wrist, H ? 0.138 : 0.117);
        arm.h(ink, ...wrist, 0.126, 0.143, 0.133);
        arm.h(tin, wrist[0] + 0.048, wrist[1], wrist[2], 0.05, 0.096, 0.113);
      }
      if (id === 0 || id === 5) {
        b.h(ink, s * 0.242, 0.398, 0.168, 0.119, 0.359, 0.135);
        b.c(C, s * 0.242, 0.505, 0.174, 0.114, 0.388);
        b.c(tin, s * 0.242, 0.685, 0.174, 0.13, 0.035);
        b.c(G, s * 0.242, 0.705, 0.174, 0.088, 0.017);
        b.bar(steel, [s * 0.224, 0.379, 0.172], [s * 0.282, 0.117, 0.033], 0.062);
      }
      if ([2, 4, 8, 9, 12, 13, 15].includes(id)) {
        b.h(S, s * shoulderX, 0.58, 0.006, 0.184, 0.055, 0.266, 0, 0, s * 0.26);
        const n = id === 15 ? 4 : id === 8 || id === 12 ? 3 : 1;
        for (let i = 0; i < n; ++i) {
          const x = shoulderX + 0.022 * i;
          b.v(
            i % 2 ? S : C,
            s * x,
            0.626 + 0.035 * i,
            -0.069 + i * 0.062,
            0.098,
            (id === 15 ? 0.349 : 0.153) + i * 0.047,
            0.105,
            0.33,
            0,
            -s * (0.39 + 0.12 * i),
          );
        }
      }
      if (id === 3 || id === 6 || id === 13 || id === 15) {
        b.h(id === 15 ? 0x5b2336 : C, s * 0.118, 0.128, 0.243, 0.262, 1.02, 0.067, -0.19, 0, s * 0.124);
        b.h(id === 15 ? C : tin, s * 0.221, 0.121, 0.26, 0.028, 1.015, 0.047, -0.19, 0, s * 0.134);
      }
      if (id === 11) {
        b.c(bronze, s * 0.125, 0.457, 0.228, 0.192, 0.557);
        b.c(ink, s * 0.125, 0.645, 0.228, 0.203, 0.037);
        b.bar(tin, [s * 0.119, 0.674, 0.234], [s * 0.152, 0.702, 0.061], 0.052);
      }
      if (drone) {
        b.h(ink, s * 0.268, 0.268, 0.094, 0.141, 0.488, 0.21, 0.26);
        b.h(C, s * 0.301, 0.314, 0.091, 0.141, 0.448, 0.234, 0.26);
        b.c(tin, s * 0.285, 0.054, 0.041, 0.139, 0.064);
        b.c(G, s * 0.285, 0.018, 0.041, 0.124, 0.025);
        b.v(G, s * 0.285, -0.053, 0.041, 0.087, 0.124, 0.087, PI);
        if (id === 10) {
          b.h(S, s * 0.463, 0.44, 0.128, 0.238, 0.082, 0.291, 0.14, 0, s * 0.232);
          b.h(C, s * 0.564, 0.504, 0.129, 0.069, 0.237, 0.338, 0.14, 0, -s * 0.349);
        }
      }
    });
    if (id === 1 || id === 7 || id === 11) {
      b.bar(rubber, [-0.159, 0.573, -0.217], [0.16, 0.111, -0.186], 0.075, 0.056);
      for (let i = 0; i < 5; ++i) {
        const x = -0.137 + i * 0.062,
          y = 0.522 - i * 0.088;
        b.h(id === 1 ? brass : tin, x, y, -0.241, 0.136, 0.056, 0.044, 0, 0, 0.537);
      }
    }
    if (id === 2) {
      b.h(ink, 0.184, 0.308, 0.173, 0.089, 0.376, 0.128);
      b.c(steel, 0.19, 0.697, 0.168, 0.02, 0.509);
      b.c(G, 0.19, 0.957, 0.168, 0.028, 0.044);
    }
    if (id === 6 || id === 3)
      b.h(id === 3 ? 0xeb9a35 : 0x6c4594, 0, 0.58, -0.008, 0.358, 0.103, 0.371, 0.09, 0, 0.135);
    if (id === 15) {
      extra.r(brass, 0, 0, 0, 0.727, 0.727, 0.258);
      extra.r(G, 0, 0, 0, 0.654, 0.654, 0.158);
      turn(12, (x, v, a) => extra.h(C, x * 0.36, v * 0.36, 0, 0.177, 0.047, 0.073, 0, 0, a));
    }
    if (id === 10) {
      extra.r(C, 0, 0, 0, 0.573, 0.573, 0.253, half);
      turn(3, (x, v, a) => extra.h(G, x * 0.259, 0, v * 0.259, 0.102, 0.04, 0.084, 0, -a));
    }
    if (!drone)
      pair((s) => {
        const thigh = group(hips, s * (H ? 0.139 : 0.113), -0.015, 0),
          shin = group(thigh, 0, -0.382, 0),
          foot = group(shin, 0, -0.388, 0);
        const top = batch(thigh, tag + 'thigh'),
          bottom = batch(shin, tag + 'shin'),
          boot = batch(foot, tag + 'boot');
        top.h(rubber, 0, -0.191, 0, H ? 0.19 : 0.156, 0.356, 0.194);
        top.h(S, 0, -0.183, -0.036, H ? 0.207 : 0.179, 0.264, 0.179, -0.019);
        top.h(C, 0, -0.192, -0.108, H ? 0.173 : 0.125, 0.196, 0.053, -0.076);
        top.h(ink, 0, -0.208, -0.139, 0.092, 0.027, 0.009);
        bottom.ax(rubber, 0, 0, 0, 0.146, 0.18);
        bottom.h(C, 0, -0.028, -0.062, H ? 0.196 : 0.146, 0.169, 0.152, 0.055);
        bottom.h(steel, 0, -0.211, 0, H ? 0.198 : 0.14, 0.286, 0.196, 0.056);
        bottom.h(S, 0, -0.216, -0.067, H ? 0.186 : 0.132, 0.248, 0.129, 0.081);
        bottom.h(G, 0, -0.213, -0.134, 0.03, 0.128, 0.018, 0.081);
        bottom.h(ink, 0, -0.32, 0, H ? 0.21 : 0.167, 0.057, 0.219);
        boot.h(rubber, 0, 0.009, -0.038, H ? 0.215 : 0.17, 0.133, 0.274);
        boot.h(S, 0, -0.014, -0.125, H ? 0.198 : 0.164, 0.094, 0.163, 0.163);
        boot.h(ink, 0, -0.061, -0.045, H ? 0.222 : 0.182, 0.043, 0.312);
        if (id === 0 || id === 5 || id === 11) {
          pair((side) => {
            bottom.c(tin, side * 0.093, -0.154, 0.058, 0.043, 0.254);
            bottom.c(ink, side * 0.093, -0.204, 0.058, 0.056, 0.14);
            bottom.c(brass, side * 0.093, -0.146, 0.058, 0.058, 0.024);
          });
          boot.h(C, 0, -0.012, -0.154, 0.217, 0.088, 0.126, 0.134);
          for (let i = -1; i <= 1; i++) boot.h(rubber, i * 0.062, -0.014, -0.218, 0.026, 0.057, 0.013);
        } else if (id === 8 || id === 12 || id === 15) {
          pair((side) =>
            boot.v(id === 15 ? brass : ivory, side * 0.051, -0.036, -0.176, 0.067, 0.18, 0.091, -1.38),
          );
          bottom.v(C, 0, 0.014, -0.116, 0.143, 0.221, 0.111, -0.261);
        } else if (id === 2 || id === 3 || id === 6 || id === 13) {
          top.h(ink, 0, -0.194, -0.021, 0.19, 0.071, 0.221);
          top.h(S, 0, -0.223, -0.129, 0.112, 0.192, 0.066, -0.043);
          top.h(tin, 0, -0.179, -0.166, 0.077, 0.026, 0.014);
          bottom.h(C, 0, -0.259, -0.084, 0.152, 0.127, 0.141, 0.074);
        } else {
          top.h(ink, 0, -0.269, -0.113, 0.129, 0.072, 0.043);
          top.h(G, 0, -0.261, -0.139, 0.079, 0.017, 0.012);
        }
        top.done();
        bottom.done();
        boot.done();
        leg.push({ s, thigh, shin, foot });
      });
    if (id === 14) {
      for (const s of [-1, 1])
        for (const d of [-1, 1]) {
          const hip = group(hips, s * 0.146, 0, 0.103 * d);
          const limb = batch(hip, tag + 'claw' + s + d);
          limb.bar(steel, [0, 0, 0], [s * 0.208, -0.233, 0.192 * d], 0.138);
          limb.h(C, s * 0.212, -0.232, 0.192 * d, 0.173, 0.187, 0.154, 0.17 * d);
          limb.bar(ink, [s * 0.211, -0.221, 0.19 * d], [s * 0.169, -0.788, 0.25 * d], 0.084);
          limb.bar(S, [s * 0.211, -0.249, 0.19 * d], [s * 0.169, -0.645, 0.236 * d], 0.12);
          limb.h(C, s * 0.17, -0.799, 0.237 * d, 0.157, 0.12, 0.197);
          limb.done();
          leg.push({ s, hip, d });
        }
    }
    if (id === 10) {
      pelvis.c(ink, 0, -0.061, 0, 0.264, 0.11);
      pelvis.c(G, 0, -0.132, 0, 0.216, 0.067);
      pelvis.v(0x378bff, 0, -0.223, 0, 0.148, 0.16, 0.148, PI);
    }
    b.done();
    arm.done();
    pelvis.done();
    extra.done();
    let current = -1,
      gun,
      second,
      stride = 0,
      fall = 0;
    const guns = new Map();
    function equip(index, dual) {
      if (current !== index) {
        if (gun) right.remove(gun);
        if (!guns.has(index)) guns.set(index, M.weapon(index, false));
        gun = guns.get(index);
        gun.scale.setScalar(0.88);
        gun.rotation.y = 0.167;
        right.add(gun);
        current = index;
      }
      if (dual && index === 2 && !second) {
        second = M.weapon(2, false);
        second.scale.setScalar(0.88);
        second.userData.side = -1;
        left.add(second);
      }
      if (second) second.visible = dual && index === 2;
      if (second?.visible) gloveLeft.position.set(-0.17, -0.17, -0.327);
      else if (index === 2 || index === 12) gloveLeft.position.set(0.073, -0.173, -0.362);
      else gloveLeft.position.set(0.139 - 0.149 * support[index], -0.21, -0.327 - 0.865 * support[index]);
      toWrist.subVectors(gloveLeft.position, forearm.position);
      forearm.scale.y = toWrist.length();
      forearm.quaternion.setFromUnitVectors(axisY, toWrist.normalize());
    }
    root.userData.animate = (a = {}, t = 0, dt = 0.016) => {
      const vx = a.vx || 0,
        vz = a.vz || 0,
        yaw = a.yaw || 0;
      const speed = Math.min(1, Math.hypot(vx, vz) / 9.5);
      const lateral = Math.max(-1, Math.min(1, (vx * Math.cos(yaw) + vz * Math.sin(yaw)) / 9.5));
      const forward = Math.max(-1, Math.min(1, (vx * Math.sin(yaw) - vz * Math.cos(yaw)) / 9.5));
      const hit = Math.min(1, (a.hit || 0) * 6),
        dodge = Math.min(1, (a.dodge || 0) * 4.7);
      const airborne = a.grounded === false ? 1 : 0,
        breath = Math.sin(t * 2.3 + id) * 0.011,
        pitch = a.pitch || 0;
      stride += dt * (speed * 9 + 5.7);
      const wave = Math.sin(stride);
      fall = a.dead ? Math.min(1, fall + dt * 2.38) : 0;
      const drop = fall * fall * (3 - 2 * fall);
      hips.position.y =
        0.858 +
        breath * (1 - speed) * 0.41 -
        (0.035 + 0.056 * wave * wave) * speed -
        0.061 * dodge -
        0.594 * drop +
        (id === 10 ? Math.sin(t * 3) * 0.079 : 0);
      hips.rotation.set(-drop * 1.52, -lateral * 0.257, -lateral * dodge * 0.376 + drop * 0.21);
      chest.rotation.set(
        -forward * 0.148 + hit * 0.21 + pitch * 0.197,
        lateral * 0.214 + wave * speed * 0.059,
        -lateral * 0.157 + hit * 0.105,
      );
      head.rotation.set(
        pitch * 0.56 + hit * 0.176,
        Math.sin(t * 1.26 + id) * 0.079,
        hit * 0.105 + (id === 0 ? Math.sin(t * 1.3) * 0.048 : 0),
      );
      arms.rotation.set(pitch * 0.82 + (a.kick || 0) * 0.118 - 0.056 * speed - 0.608 * drop, 0, -lateral * 0.13);
      rotor.rotation[id === 15 ? 'z' : 'y'] = t * (id === 15 ? 0.37 : 2.03);
      for (const l of leg) {
        if (l.hip) {
          l.hip.rotation.x = l.s * l.d * wave * 0.246 * speed;
          continue;
        }
        const swing = l.s * wave;
        // Der Fuss setzt vor dem Körper auf. Das Knie beugt sich nach der
        // Länge von Ober- und Unterschenkel bis zum gewünschten Fusspunkt.
        const lift = Math.max(0, l.s * Math.cos(stride)) * speed;
        const x = l.s * 0.047 + swing * lateral * 0.295,
          z = swing * forward * 0.361;
        const y = Math.max(0.586, hips.position.y - 0.098 - 0.148 * lift);
        const leg2 = x * x + y * y + z * z;
        const knee =
          Math.acos(T.MathUtils.clamp((leg2 - 0.382 ** 2 - 0.388 ** 2) / (2 * 0.382 * 0.388), -1, 0.999)) +
          airborne * (l.s > 0 ? 0.539 : 0.16);
        l.thigh.rotation.x = Math.atan2(z, y) + knee * 0.502 + airborne * (l.s > 0 ? 0.534 : -0.19);
        l.thigh.rotation.z = Math.atan2(x, Math.hypot(z, y)) + l.s * (airborne * 0.099 + drop * 0.185);
        l.shin.rotation.x = -knee;
        l.foot.rotation.x = -l.thigh.rotation.x + knee + 0.13 * lift;
        l.foot.rotation.z = -l.thigh.rotation.z;
        l.foot.rotation.y = -l.s * 0.067;
      }
      equip(a.weapon ?? 2, a.dual);
      gun.userData.animate(a, t, dt);
      if (second?.visible) second.userData.animate(a, t, dt);
    };
    root.userData.animate({ weapon: 2 }, 0, 0);
    return root;
  };

  // Ein emailliertes Dosenetikett. Beide Seiten tragen die Teammarke,
  // damit der Träger aus beiden Laufrichtungen lesbar bleibt.
  const labels = new Map();
  function canLabel(team) {
    if (labels.has(team)) return labels.get(team);
    const map = canvasMap('can' + team, 1024, 320, (c, w, h) => {
      const color = team === 0 ? '#dd2633' : '#1761d7',
        deep = team === 0 ? '#610a27' : '#082462';
      const fill = c.createLinearGradient(0, 0, 0, h);
      fill.addColorStop(0, deep);
      fill.addColorStop(0.32, color);
      fill.addColorStop(0.78, color);
      fill.addColorStop(1, deep);
      c.fillStyle = fill;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff4da';
      for (let i = 0; i < 24; i++) {
        c.globalAlpha = 0.11;
        c.beginPath();
        c.moveTo(i * 48, 0);
        c.lineTo(i * 48 + 23, 0);
        c.lineTo(i * 48 - 111, h);
        c.lineTo(i * 48 - 134, h);
        c.fill();
      }
      c.globalAlpha = 1;
      c.fillStyle = '#f6c069';
      c.fillRect(0, 10, w, 9);
      c.fillRect(0, h - 19, w, 9);
      for (const x of [256, 768]) {
        c.save();
        c.translate(x, 0);
        c.fillStyle = deep;
        c.beginPath();
        c.ellipse(0, 133, 129, 93, 0, 0, tau);
        c.fill();
        c.strokeStyle = '#ffcc6b';
        c.lineWidth = 8;
        c.stroke();
        c.fillStyle = '#ffe0a1';
        c.beginPath();
        c.moveTo(-66, 127);
        c.lineTo(-75, 73);
        c.lineTo(-28, 96);
        c.lineTo(25, 96);
        c.lineTo(73, 73);
        c.lineTo(64, 132);
        c.bezierCurveTo(77, 213, -80, 214, -66, 127);
        c.fill();
        c.fillStyle = deep;
        for (const s of [-1, 1]) {
          c.beginPath();
          c.ellipse(s * 29, 135, 18, 7, -s * 0.21, 0, tau);
          c.fill();
          c.fillRect(s > 0 ? 46 : -108, 151, 62, 4);
          c.fillRect(s > 0 ? 46 : -108, 161, 62, 4);
        }
        c.beginPath();
        c.moveTo(-10, 152);
        c.lineTo(10, 152);
        c.lineTo(0, 163);
        c.fill();
        c.font = '900 46px Arial';
        c.textAlign = 'center';
        c.fillStyle = '#fff8df';
        c.fillText(team === 0 ? 'RED   •   01' : 'BLUE   •   02', 0, 278);
        c.restore();
      }
    });
    const material = new T.MeshPhongMaterial({
      map,
      shininess: 36,
      specular: 0x54411e,
      emissiveMap: map,
      emissive: 0x737373,
    });
    labels.set(team, material);
    return material;
  }
  const labelShape = new T.CylinderGeometry(0.309, 0.309, 0.595, 48, 1, true, half);
  M.can = (team) => {
    const root = group(),
      b = batch(root, 'can' + team);
    const gold = 0xf5b440;
    b.c(bronze, 0, 0, 0, 0.608, 0.749);
    pair((s) => {
      for (let i = 0; i < 3; i++) b.c(i === 1 ? bronze : gold, 0, s * (0.299 + i * 0.026), 0, 0.653, 0.029);
      b.c(tin, 0, s * 0.356, 0, 0.65, 0.021);
      b.c(gold, 0, s * 0.378, 0, 0.688, 0.036);
      b.c(bronze, 0, s * 0.392, 0, 0.63, 0.023);
      b.c(gold, 0, s * 0.405, 0, 0.591, 0.014);
      b.r(ivory, 0, s * 0.414, 0, 0.505, 0.505, 0.124, half);
      b.r(lit(teamLeds[team]), 0, s * 0.282, 0, 0.644, 0.644, 0.146, half);
    });
    b.r(tin, 0, 0.439, -0.043, 0.141, 0.224, 0.23, half);
    b.h(tin, 0, 0.432, 0.085, 0.114, 0.023, 0.131);
    b.c(bronze, 0, 0.455, 0.051, 0.069, 0.024);
    b.done();
    root.add(new T.Mesh(labelShape, canLabel(team)));
    return root;
  };

  M.pickup = (type, weaponIndex = 2) => {
    const root = group();
    if (type === 'weapon') {
      const item = M.weapon(weaponIndex, false);
      item.position.z = lengths[weaponIndex] * 0.5;
      item.rotation.z = 0.13;
      item.scale.setScalar(1.12);
      root.add(item);
      return root;
    }
    const b = batch(root, 'bonus/' + type + (type === 'ammo' ? weaponIndex : ''), true);
    const colour =
      {
        small: 0x97ff89,
        health: 0xff4a4b,
        mega: 0x6ceaff,
        light: 0x94dc55,
        heavy: 0xffb62d,
        damage: 0xff56dd,
        shield: 0x5ad5ff,
        invis: 0xbda8fe,
        jump: 0x84f8c4,
      }[type] ?? glows[weaponIndex];
    const G = lit(colour);
    if (type === 'ammo') {
      b.h(rubber, 0, -0.063, 0, 0.44, 0.226, 0.279);
      b.h(paint[weaponIndex], 0, -0.053, 0, 0.45, 0.133, 0.292);
      b.h(steel, 0, -0.174, 0, 0.468, 0.043, 0.296);
      pair((s) => b.b(G, 0, -0.047, s * 0.151, 0.341, 0.041, 0.033));
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 0.127;
        b.c(tin, x, 0.078, 0, 0.101, 0.147);
        b.c(G, x, 0.117, 0, 0.109, 0.037);
        if ([2, 7, 8, 9, 10].includes(weaponIndex)) b.v(brass, x, 0.182, 0, 0.091, 0.113);
        else if (weaponIndex === 6) b.c(tin, x, 0.187, 0, 0.133, 0.031);
        else b.o(G, x, 0.154, 0, 0.093);
      }
    } else if (['health', 'small', 'mega'].includes(type)) {
      root.scale.setScalar(type === 'small' ? 0.68 : type === 'mega' ? 1.31 : 1);
      b.h(ivory, 0, 0, 0, 0.448, 0.328, 0.228);
      b.h(rubber, 0, 0, 0, 0.463, 0.053, 0.237);
      pair((s) => {
        b.h(steel, s * 0.171, 0, 0, 0.059, 0.351, 0.249);
        b.b(G, 0, 0, s * 0.133, 0.071, 0.232, 0.029);
        b.b(G, 0, 0, s * 0.133, 0.232, 0.071, 0.029);
      });
      b.h(ink, 0, 0.19, 0, 0.223, 0.036, 0.052);
      if (type === 'mega') b.r(G, 0, 0, 0, 0.652, 0.652, 0.34);
    } else if (type === 'light' || type === 'heavy') {
      b.h(steel, 0, -0.061, 0, 0.313, 0.31, 0.23);
      b.h(colour, 0, 0.053, 0, 0.449, 0.229, 0.263);
      b.c(ink, 0, 0.172, 0, 0.22, 0.061);
      for (let i = 0; i < 3; ++i) b.h(G, 0, -0.044 - i * 0.061, -0.118, 0.27, 0.031, 0.039);
      if (type === 'heavy') pair((s) => b.h(colour, s * 0.242, 0.123, 0, 0.163, 0.151, 0.29, 0, 0, -s * 0.25));
    } else {
      b.r(steel, 0, 0, 0, 0.491, 0.491, 0.39);
      b.r(G, 0, 0, 0, 0.561, 0.561, 0.25);
      if (type === 'shield') {
        b.h(colour, 0, 0.021, 0, 0.269, 0.242, 0.103);
        b.q(G, 0, -0.045, 0, 0.384, 0.352, 0.16);
        b.b(white, 0, 0.024, -0.071, 0.034, 0.219, 0.027);
      } else if (type === 'damage') {
        b.h(G, 0.035, 0.075, 0, 0.09, 0.236, 0.082, 0, 0, -0.56);
        b.h(G, -0.035, -0.075, 0, 0.09, 0.236, 0.082, 0, 0, -0.56);
        b.h(ivory, 0, 0, 0, 0.191, 0.064, 0.094);
      } else if (type === 'jump') {
        for (const off of [-0.081, 0.047])
          pair((s) => b.h(G, s * 0.066, off, 0, 0.17, 0.067, 0.08, 0, 0, -s * 0.581));
      } else if (type === 'invis') {
        b.r(G, 0, 0, 0, 0.361, 0.188, 0.31);
        b.o(G, 0, 0, 0, 0.121);
        b.h(tin, 0, 0, -0.069, 0.039, 0.402, 0.024, 0, 0, -0.73);
      }
    }
    b.done();
    return root;
  };
})();

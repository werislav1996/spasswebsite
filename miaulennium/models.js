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
      shininess: 42,
      specular: 0x3e516a,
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
         float alloy = step(-.5,vSurface) * (1.-step(.5,vSurface));
         float upper = 1.-smoothstep(.022,.17,abs(env.y+.21*env.x-.54));
         float kicker = 1.-smoothstep(.035,.21,abs(env.x-.13*env.y+.78));
         float bevel = smoothstep(.2,.86,fresnel);
         // Mattes Gummi schluckt das Streiflicht. Auf farbigem Lack bleibt
         // der Reflex schwächer als auf den blanken Säumen.
         vec3 base = diffuseColor.rgb;
         float chroma = max(max(base.r,base.g),base.b)-min(min(base.r,base.g),base.b);
         float polish = alloy * (1.-.56*clamp(chroma*1.5,0.,1.));
         vec3 strip = vec3(.11,.193,.32)*upper + vec3(.23,.13,.037)*kicker;
         vec3 outline = mix(vec3(.156,.308,.54),vec3(.48,.227,.048),smoothstep(.04,.67,-normal.x));
         outgoingLight += (strip*(.55+base*.56)+outline*(.77*fresnel+.23*bevel))*polish;
         outgoingLight += base*alloy*(.17*upper+.14*fresnel);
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

  // Die Rundungen laufen von der unteren Kante zum Scheitel. Bänder und Schliffe
  // bekommen die gleiche gewölbte Kontur wie die darunterliegende Schale.
  function shellShape(profile, power = 1) {
    const xyz = [],
      tex = [],
      index = [];
    const shape = (x) => Math.sign(x) * Math.abs(x) ** power;
    const count = 14;
    profile.forEach(([y, width, length, shift = 0], j) => {
      for (let k = 0; k <= count; k++) {
        const a = (k * tau) / count;
        xyz.push(0.5 * width * shape(Math.cos(a)), y, 0.5 * length * shape(Math.sin(a)) + shift);
        tex.push((1.6 * k) / count, y + 0.5);
        if (!j || !k) continue;
        const i = j * (count + 1) + k;
        index.push(i - count - 2, i - 1, i, i - count - 2, i, i - count - 1);
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(tex, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    const n = g.attributes.normal;
    for (let k = 0; k < n.count; k += count + 1) {
      const v = new T.Vector3()
        .fromBufferAttribute(n, k)
        .add(new T.Vector3().fromBufferAttribute(n, k + count))
        .normalize();
      for (const i of [k, k + count]) n.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }
  const shapes = {
    pauldron: shellShape(
      [
        [-0.5, 0, 0],
        [-0.49, 0.93, 0.93],
        [-0.43, 1, 1],
        [-0.14, 1, 1],
        [0.1, 0.92, 0.93],
        [0.35, 0.7, 0.72],
        [0.46, 0.43, 0.45],
        [0.5, 0, 0],
      ],
      0.83,
    ),
    cuirass: shellShape(
      [
        [-0.5, 0, 0],
        [-0.485, 0.58, 0.73],
        [-0.36, 0.7, 0.88],
        [-0.04, 0.96, 1, -0.022],
        [0.28, 1, 0.97],
        [0.4, 0.93, 0.87],
        [0.5, 0.61, 0.6],
        [0.5, 0, 0],
      ],
      0.62,
    ),
    cuff: shellShape(
      [
        [-0.5, 0, 0],
        [-0.5, 0.78, 0.78],
        [-0.415, 0.91, 0.9],
        [0.29, 1, 1],
        [0.45, 0.97, 0.97],
        [0.5, 0.87, 0.86],
        [0.5, 0, 0],
      ],
      0.8,
    ),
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
      const gun = key.startsWith('weapon/') && M.weaponFinish;
      const id = gun ? Number(key.split('/')[1]) : -1;
      const mesh = new T.Mesh(geo, gun ? M.weaponFinish(id, !low, glows[id]) : armour());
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
    ['Ted', 'Napflegion · Schwerer Mech', 0x1857bd],
    ['Martin', 'Freischärler · Sprengmeister', 0xcd3225],
    ['Diana', 'Kommandantin · Vorhut', 0x9f1935],
    ['Lara', 'Kundschafterin · Fernkampf', 0x75b7dc],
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
  const support = [0.28, 0.32, 0.1, 0.32, 0.36, 0.348, 0.37, 0.39, 0.333, 0.39, 0.43, 0.39, 0.17];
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
    if (M.heroWeapon && (id === 4 || id === 5 || id === 8 || id === 9)) return M.heroWeapon(id, detail);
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
    // Eigene Drehpunkte für Teile, die sich unabhängig vom Antrieb bewegen.
    const attachments = [];
    function movingPart(name, build) {
      const pivot = group(frame);
      const part = batch(pivot, prefix + name, !detail);
      build(part);
      part.done();
      attachments.push(pivot);
      return pivot;
    }
    switch (id) {
      case 0: {
        // Zwei freiliegende Hubkolben ziehen die Schlagplatte durch die Führungen.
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
        pair((s) => {
          const x = s * 0.114;
          b.t(ink, x, 0.183, -0.137, 0.093, 0.244);
          b.t(bronze, x, 0.183, -0.164, 0.079, 0.214);
          b.t(steel, x, 0.183, -0.007, 0.076, 0.041);
          b.t(ink, x, 0.183, 0.015, 0.058, 0.018);
          b.t(G, x, 0.183, 0.027, 0.033, 0.01);
          m.t(tin, x, 0.183, -0.435, 0.046, 0.488);
          m.t(steel, x, 0.183, -0.593, 0.081, 0.086);
          m.bar(C, [x, 0.183, -0.618], [s * 0.077, 0.127, -0.676], 0.066, 0.102);
          for (const z of [-0.042, -0.206, -0.265]) b.t(ink, x, 0.183, z, 0.098, 0.023);
          if (detail) {
            for (let j = 0; j < 5; j++) b.t(C, x, 0.183, -0.078 - 0.023 * j, 0.092, 0.013);
            b.bar(ink, [s * 0.162, 0.172, -0.072], [s * 0.165, 0.124, -0.339], 0.023);
            m.bar(brass, [s * 0.122, 0.183, -0.509], [s * 0.108, 0.183, -0.334], 0.021);
          }
        });
        // Die Arretierung bleibt am Zylinder, die Schlösser laufen mit dem Kolben mit.
        b.t(ink, 0, y, -0.348, 0.294, 0.059);
        turn(6, (x, v, a, i) => {
          b.h(i % 2 ? C : steel, x * 0.148, y + v * 0.148, -0.345, 0.037, 0.064, 0.137, 0, 0, a);
          m.h(brass, x * 0.145, y + v * 0.145, -0.637, 0.033, 0.055, 0.114, 0, 0, a);
          if (detail) b.h(G, x * 0.168, y + v * 0.168, -0.341, 0.012, 0.029, 0.076, 0, 0, a);
        });
        m.t(steel, 0, y, -0.522, 0.092, 0.28);
        m.t(ink, 0, y, -0.628, 0.276, 0.081);
        m.t(C, 0, y, -0.662, 0.303, 0.053);
        m.t(tin, 0, y, -0.7, 0.34, 0.057);
        m.r(G, 0, y, -0.732, 0.282, 0.282, 0.092);
        turn(10, (x, v, a) => m.h(steel, x * 0.14, y + v * 0.14, -0.724, 0.068, 0.039, 0.056, 0, 0, a));
        move = (a, k, q) => {
          actuator.position.z = q * 0.131 - k * (a.alt ? 0.043 : 0.171);
          flare.position.z = -0.74 + actuator.position.z;
          actuator.rotation.z = a.alt ? k * 0.213 : 0;
        };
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
        // Gezogener Halbschutz mit offenem vorderem Schneidbereich.
        for (let j = 0; j < 11; j++) {
          const a = -1.44 + j * 0.277,
            d = 0.278;
          const u = y + Math.sin(a) * d,
            v = -0.683 + Math.cos(a) * d;
          b.h(j % 3 ? C : steel, 0, u, v, 0.109, 0.099, 0.039, -a);
          pair((s) => {
            b.h(ink, s * 0.052, u, v, 0.017, 0.088, 0.048, -a);
            if (detail) b.ax(tin, s * 0.061, u, v, 0.019, 0.015);
          });
        }
        actuator.position.set(0, y, -0.683);
        m.ax(tin, 0, 0, 0, 0.443, 0.024);
        m.ax(steel, 0, 0, 0, 0.36, 0.035);
        m.ax(ink, 0, 0, 0, 0.25, 0.043);
        m.ax(C, 0, 0, 0, 0.157, 0.05);
        turn(6, (x, v, a, i) => {
          m.h(i % 2 ? brass : C, 0, x * 0.118, v * 0.118, 0.049, 0.108, 0.036, a - 0.41);
          if (detail) m.ax(tin, 0, x * 0.095, v * 0.095, 0.016, 0.055);
        });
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
        if (detail) root.userData.ejector = group(actuator, 0.056, 0.134, -0.16);
        b.h(ink, 0, 0.011, -0.135, 0.107, 0.101, 0.402);
        b.h(steel, 0, -0.006, -0.268, 0.116, 0.059, 0.165);
        m.h(C, 0, 0.081, -0.153, 0.123, 0.103, 0.439);
        m.h(steel, 0, 0.126, -0.177, 0.094, 0.025, 0.36);
        m.h(ink, 0, 0.137, -0.047, 0.077, 0.022, 0.165);
        // Die abgestufte Abschlussplatte sitzt auf dem beweglichen Schlitten.
        m.h(steel, 0, 0.079, 0.059, 0.117, 0.098, 0.037);
        m.h(ink, 0, 0.078, 0.074, 0.105, 0.085, 0.015);
        m.h(rubber, 0, 0.126, 0.045, 0.102, 0.018, 0.069);
        m.h(ink, 0, 0.029, 0.04, 0.101, 0.016, 0.08);
        pair((s) => {
          m.h(rubber, s * 0.043, 0.146, 0.046, 0.029, 0.046, 0.065);
          m.b(G, s * 0.043, 0.153, 0.079, 0.012, 0.009, 0.004);
          m.h(ink, s * 0.055, 0.085, 0.045, 0.015, 0.056, 0.048);
          if (detail) {
            m.h(brass, s * 0.054, 0.083, 0.069, 0.006, 0.034, 0.005);
            for (let j = 0; j < 3; j++)
              m.b(steel, s * 0.043, 0.139 + j * 0.01, 0.079, 0.025, 0.002, 0.002);
          }
          fins(m, s * 0.062, 0.08, 0.033, 0.015, 0.071, 6, 0.019, -0.33);
          if (detail)
            for (let i = 0; i < 4; i++) m.h(ink, s * 0.048, 0.112, -0.216 - i * 0.031, 0.034, 0.024, 0.017, 0.26);
        });
        muzzleY = 0.074;
        m.h(steel, 0, 0.148, -0.197, 0.096, 0.026, 0.233);
        m.h(ink, 0, 0.163, -0.224, 0.061, 0.018, 0.134);
        for (let i = 0; i < 5; i++) m.h(i === 4 ? brass : tin, 0, 0.174, -0.183 - 0.024 * i, 0.067, 0.009, 0.012);
        pair((s) => {
          b.h(ink, s * 0.063, 0.024, -0.209, 0.031, 0.029, 0.148);
          b.ax(brass, s * 0.062, 0.036, -0.105, 0.024, 0.013);
          if (detail)
            for (let j = 0; j < 5; j++)
              m.h(rubber, s * 0.064, 0.096, -0.114 - 0.018 * j, 0.013, 0.058, 0.01, -0.33);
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
        pair((s) => {
          b.h(steel, s * 0.054, 0.05, -0.378, 0.033, 0.086, 0.096, -0.17);
          b.h(C, s * 0.057, 0.067, -0.37, 0.036, 0.047, 0.072, -0.17);
          if (detail)
            for (let j = 0; j < 3; j++) b.b(ink, s * 0.075, 0.063, -0.35 - j * 0.019, 0.006, 0.042, 0.009, -0.26);
          m.h(C, s * 0.062, 0.077, -0.014, 0.021, 0.064, 0.122, 0, 0, s * 0.12);
          m.h(brass, s * 0.064, 0.078, 0.047, 0.02, 0.044, 0.015);
        });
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
        m.o(G, 0, 0.169, -0.414, 0.222, 0.219, 0.277);
        m.o(lit(0xeeff68), -0.068, 0.196, -0.376, 0.106, 0.106, 0.11);
        m.o(lit(0x8dfe32), 0.076, 0.224, -0.443, 0.087, 0.09, 0.103);
        for (const u of [-0.298, -0.538]) {
          b.r(ink, 0, 0.154, u, 0.253, 0.281, 0.274);
          b.r(bronze, 0, 0.154, u - 0.014, 0.248, 0.28, 0.136);
        }
        const valve = movingPart('Sperrventil', (p) => {
          p.ax(ink, 0, 0.229, -0.585, 0.058, 0.271);
          p.ax(brass, 0, 0.228, -0.585, 0.066, 0.134);
          pair((s) => p.bar(C, [s * 0.129, 0.226, -0.583], [s * 0.117, 0.097, -0.57], 0.033));
        });
        for (const z of [-0.358, -0.511, -0.595]) b.r(tin, 0, y + 0.03, z, 0.216, 0.218, 0.18);
        pipe(b, 0, y, 0.482, 0.718, 0.141, C);
        b.t(tin, 0, y, -0.716, 0.218, 0.071);
        b.t(ink, 0, y, -0.753, 0.186, 0.021);
        b.t(G, 0, y, -0.768, 0.132, 0.022);
        pair((s) => {
          b.bar(steel, [s * 0.142, 0.081, -0.269], [s * 0.118, 0.197, -0.339], 0.035);
          b.bar(bronze, [s * 0.118, 0.197, -0.339], [s * 0.113, 0.194, -0.497], 0.026);
          b.t(ink, s * 0.122, 0.199, -0.337, 0.046, 0.039);
          b.t(G, s * 0.122, 0.199, -0.313, 0.031, 0.011);
        });
        turn(5, (x, v, a) => b.h(C, x * 0.099, y + v * 0.099, -0.712, 0.055, 0.049, 0.128, 0, 0, a));
        move = (a, k, q, spin, t) => {
          actuator.scale.y = 1 + q * 0.252 + Math.sin(4 * t) * 0.04;
          actuator.rotation.z = 0.064 * Math.sin(t * 3.3 + q * 4);
          valve.rotation.x = 0.021 * Math.sin(t * 4) * q;
          actuator.scale.x = 1 + q * 0.21;
          valve.position.y = 0.037 * q - (a.alt ? 0.091 : 0.062) * k;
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
        b.c(C, 0, 0.148, -0.258, 0.291, 0.052);
        b.c(rubber, 0, 0.179, -0.258, 0.309, 0.025);
        muzzleY = 0.152;
        for (let i = 0; i < 3; i++) {
          b.c(i === 1 ? C : tin, 0, 0.132 + i * 0.032, -0.258, 0.36, 0.016);
          b.c(ink, 0, 0.143 + i * 0.032, -0.258, 0.307, 0.015);
        }
        pair((s) => {
          for (const z of [-0.166, -0.37]) b.h(steel, s * 0.165, 0.147, z, 0.042, 0.162, 0.039);
          b.h(ink, s * 0.158, 0.111, -0.641, 0.069, 0.097, 0.418);
          b.h(tin, s * 0.186, 0.156, -0.691, 0.084, 0.024, 0.317);
          b.h(C, s * 0.206, 0.106, -0.74, 0.051, 0.064, 0.225);
          b.h(G, s * 0.165, 0.161, -0.746, 0.018, 0.014, 0.182);
        });
        b.h(steel, 0, 0.08, -0.787, 0.384, 0.028, 0.131);
        pair((s) => {
          b.h(C, s * 0.182, 0.136, -0.477, 0.089, 0.082, 0.156, 0.163);
          for (let k = 0; k < 5; k++)
            b.h(k === 0 ? G : steel, s * 0.218, 0.146, -0.445 - k * 0.053, 0.022, 0.052, 0.029, -0.35);
        });
        turn(8, (x, v, a, i) => {
          m.h(i % 2 ? brass : C, x * 0.126, 0.009, v * 0.126, 0.066, 0.034, 0.037, 0, -a + 0.44);
          if (detail) m.h(G, x * 0.114, 0.029, v * 0.114, 0.023, 0.009, 0.009, 0, -a + 0.44);
        });
        actuator.position.set(0, 0.222, -0.258);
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
          const f = Math.sin(PI * k);
          actuator.position.z = -0.258 - f * 0.434;
          actuator.position.y = 0.222 - 0.083 * f;
          actuator.rotation.x = a.alt ? f * 0.24 : 0;
        };
        break;
      }
      case 7: {
        // Sechs rotierende Läufe, seitliche Trommel und freiliegender Gurt.
        if (detail) root.userData.ejector = group(frame, 0.15, 0.153, -0.283);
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
        b.t(ink, -0.173, 0.113, -0.155, 0.181, 0.37);
        b.t(C, -0.173, 0.113, -0.115, 0.194, 0.228);
        b.t(steel, -0.173, 0.113, 0.032, 0.172, 0.051);
        b.t(ink, -0.173, 0.113, 0.063, 0.146, 0.023);
        b.t(tin, -0.173, 0.113, 0.078, 0.106, 0.019);
        b.t(bronze, -0.173, 0.113, 0.095, 0.078, 0.034);
        b.t(ink, -0.173, 0.113, 0.114, 0.059, 0.019);
        b.t(G, -0.173, 0.113, 0.129, 0.023, 0.016);
        for (let j = 0; j < 6; j++) b.t(rubber, -0.173, 0.113, -0.052 - 0.029 * j, 0.202, 0.014);
        pair((s) => b.bar(steel, [s * 0.079, 0.141, -0.194], [s * 0.102, 0.137, -0.499], 0.028));
        if (detail) turn(8, (x, v) => b.t(ink, -0.173 + 0.066 * x, 0.113 + 0.066 * v, 0.08, 0.019, 0.023));
        if (detail) turn(12, (x, v) => b.t(brass, x * 0.118 - 0.104, y + v * 0.109, -0.177, 0.029, 0.172));
        actuator.position.y = y;
        turn(6, (x, v) => {
          pipe(m, x * 0.082, v * 0.082, 0.31, 1.074, 0.062, tin);
          socket(m, x * 0.082, v * 0.082, -1.066, 0.069);
        });
        for (const z of [-0.421, -0.989]) {
          m.t(rubber, 0, 0, z, 0.25, 0.069);
          m.t(z === -0.989 ? C : steel, 0, 0, z, 0.256, 0.035);
        }
        turn(
          6,
          (x, v, a, i) => {
            m.h(i % 2 ? ink : C, x * 0.122, v * 0.122, -0.441, 0.045, 0.067, 0.149, 0, 0, a);
            m.h(brass, x * 0.128, v * 0.128, -0.974, 0.018, 0.037, 0.071, 0, 0, a + 0.212);
            if (detail) {
              m.t(ink, v * 0.082, -x * 0.082, -0.615, 0.068, 0.205);
              m.t(steel, v * 0.082, -x * 0.082, -0.621, 0.072, 0.038);
              m.t(G, v * 0.082, -x * 0.082, -0.738, 0.066, 0.012);
            }
          },
          PI / 6,
        );
        if (detail) turn(6, (x, v) => m.t(tin, x * 0.091, v * 0.091, -1.021, 0.027, 0.022), PI / 6);
        let barrel = 0, previous = 0;
        move = (a, k, q, spin) => {
          actuator.rotation.z = spin;
          actuator.position.z = 0.019 * k;
          // Das feuernde Rohr sitzt an der oberen, sichtbaren Seite der Trommel.
          // Die Leuchtspur kommt aus derselben Öffnung, auch beim Auslaufen.
          const step = tau / 6;
          if (a.shotPulse || k > previous) barrel = Math.round((0.65 * PI - spin) / step) * step;
          previous = k;
          flare.position.set(0.082 * Math.cos(spin + barrel), y + 0.082 * Math.sin(spin + barrel), -1.107 + actuator.position.z);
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
        b.t(ink, 0, y, -1.216, 0.102, 0.179);
        b.t(C, 0, y, -1.134, 0.105, 0.029);
        pair((s) => {
          for (let j = 0; j < 4; j++) b.h(steel, s * 0.043, y, -1.179 - j * 0.036, 0.03, 0.076, 0.021, 0.231);
          b.bar(ink, [s * 0.069, 0.039, -0.449], [s * 0.043, 0.038, -0.798], 0.039);
          b.bar(C, [s * 0.071, 0.06, -0.454], [s * 0.035, 0.06, -0.735], 0.025);
        });
        if (detail) {
          b.r(G, 0, 0.186, 0.029, 0.042, 0.042, 0.027);
          b.b(tin, 0, 0.186, 0.03, 0.072, 0.002, 0.002);
          b.b(tin, 0, 0.186, 0.03, 0.002, 0.069, 0.002);
          m.t(C, 0, y, 0.004, 0.077, 0.028);
        }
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
        for (let i = 0; i < 6; i++) b.t(i % 2 ? steel : rubber, 0, 0.186, -0.024 - i * 0.015, 0.141, 0.011);
        for (let i = 0; i < 5; i++) b.c(i % 2 ? ink : tin, 0, 0.236 + i * 0.011, -0.233, 0.091, 0.007);
        b.h(C, 0, 0.094, -0.366, 0.096, 0.057, 0.157);
        b.b(ink, 0, 0.126, -0.365, 0.061, 0.011, 0.139);
        for (let j = 0; j < 6; j++) b.h(tin, 0, 0.139, -0.311 - j * 0.021, 0.078, 0.017, 0.014);
        m.ax(steel, 0.073, 0.061, -0.096, 0.021, 0.139);
        m.o(rubber, 0.14, 0.061, -0.096, 0.058);
        m.bar(steel, [-0.058, 0.08, -0.068], [-0.131, 0.132, -0.04], 0.022);
        m.o(ink, -0.143, 0.141, -0.029, 0.061);
        m.ax(brass, -0.166, 0.141, -0.029, 0.033, 0.019);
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
        turn(8, (x, v, a, i) => {
          m.h(i % 2 ? C : tin, x * 0.133, v * 0.133, -0.823, 0.039, 0.064, 0.24, 0, 0, a);
          m.h(ink, x * 0.147, v * 0.147, -0.798, 0.028, 0.046, 0.078, 0, 0, a);
          if (detail) m.h(G, x * 0.162, v * 0.162, -0.795, 0.01, 0.021, 0.057, 0, 0, a);
        });
        const covers = [-1, 1].map((s) =>
          movingPart('Schale/' + s, (p) => {
            p.h(ink, s * 0.143, 0.105, -0.453, 0.081, 0.129, 0.688);
            p.h(C, s * 0.155, 0.137, -0.484, 0.084, 0.121, 0.667);
            p.h(tin, s * 0.167, 0.166, -0.498, 0.084, 0.045, 0.563);
            p.h(ink, s * 0.165, 0.19, -0.475, 0.054, 0.021, 0.413);
            for (let n = 0; n < 6; n++)
              p.h(n % 2 ? G : steel, s * 0.165, 0.208, -0.341 - n * 0.05, 0.051, 0.017, 0.031);
            p.t(steel, s * 0.153, 0.134, -0.147, 0.122, 0.091);
            p.t(ink, s * 0.153, 0.134, -0.09, 0.097, 0.044);
            p.t(G, s * 0.153, 0.134, -0.06, 0.062, 0.022);
          }),
        );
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
          covers.forEach((part, i) => {
            const a = (i ? 1 : -1) * (0.05 + 0.39 * k);
            part.rotation.y = -a;
            part.position.x = -Math.sin(a) * 0.15;
            part.position.y = 0.067 * k;
          });
        };
        break;
      }
      case 12: {
        // Offene Wiege mit einzelnem herausnehmbarem Transponder.
        b.h(ink, 0, 0.035, -0.099, 0.134, 0.127, 0.277);
        b.h(C, 0, 0.048, -0.077, 0.148, 0.113, 0.169);
        muzzleY = 0.118;
        b.h(steel, 0, 0.031, -0.194, 0.188, 0.063, 0.113);
        pair((s) => {
          b.h(ink, s * 0.117, 0.059, -0.296, 0.047, 0.071, 0.362, 0, -s * 0.131);
          b.h(tin, s * 0.136, 0.131, -0.422, 0.038, 0.076, 0.181, -0.216, -s * 0.121);
          b.h(G, s * 0.138, 0.175, -0.468, 0.023, 0.026, 0.085, -0.213);
          b.ax(brass, s * 0.147, 0.123, -0.357, 0.034, 0.028);
          for (let j = 0; j < 4; j++) b.t(steel, s * 0.095, 0.078, -0.172 - 0.022 * j, 0.066, 0.014);
        });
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
        turn(3, (x, v, a) => {
          m.bar(brass, [x * 0.054, 0.041, v * 0.054], [x * 0.083, 0.098, v * 0.083], 0.018);
          m.h(G, x * 0.083, 0.104, v * 0.083, 0.019, 0.019, 0.038, 0, -a);
        });
        pair((s) => {
          b.bar(steel, [s * 0.103, 0.097, -0.183], [s * 0.152, 0.134, -0.307], 0.022);
          b.ax(ink, s * 0.123, 0.103, -0.238, 0.048, 0.03);
          b.ax(C, s * 0.142, 0.103, -0.238, 0.03, 0.016);
        });
        move = (a, k, q, spin, t) => {
          actuator.rotation.y = t * 2.2;
          actuator.visible = !a.beacon;
          actuator.position.y = 0.108 + 0.008 * Math.sin(t * 3.7);
          actuator.position.z = -0.331 - (a.alt ? 0.05 * k : 0);
        };
        break;
      }
    }
    // Gehäuse und Anzeige der Pistole laufen als Einheit zurück. Am starren
    // Rahmen würde der Schlitten beide beim Schuss vollständig verdecken.
    const led = group(pistol ? actuator : frame),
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
      const panel = pistol ? m : b;
      const z = id === 10 ? 0.112 : pistol ? 0.08 : 0.071;
      const span = pistol ? 0.072 : heavy ? 0.135 : 0.106;
      const top = pistol ? 0.078 : heavy ? 0.082 : 0.069;
      panel.h(ink, 0, top, z - 0.023, span + 0.022, 0.071, 0.053);
      panel.h(steel, 0, top, z + 0.005, span + 0.013, 0.057, 0.015);
      panel.b(ink, 0, top, z + 0.014, span, 0.045, 0.006);
      pair((s) => {
        panel.t(tin, s * (span * 0.5 + 0.004), top, z + 0.017, 0.012, 0.011);
        panel.t(ink, s * (span * 0.5 + 0.004), top, z + 0.023, 0.007, 0.004);
      });
      led.position.set(-span * 0.43, top, z + 0.018);
      const gauge = batch(led, prefix + 'gauge');
      if (pistol) {
        // Feste Trennstege vor dem skalierbaren Füllstand. Die sechs Segmente
        // schrumpfen so bei wenig Munition nicht zu einem weißen Fleck zusammen.
        gauge.b(lit(0xff951d), span * 0.43, 0, 0, span * 0.86, 0.021, 0.006);
        for (let i = 1; i < 6; i++)
          panel.b(ink, span * 0.86 * (i / 6 - 0.5), top, z + 0.022, 0.003, 0.025, 0.003);
      } else {
        for (let k = 0; k < 6; k++)
          gauge.b(G, span * 0.142 * (k + 0.5), 0, 0, span * 0.112, 0.018 + 0.003 * k, 0.006);
      }
      gauge.done();
      if (!pistol && !tool) {
        const x = [0.135, 0.102, 0, 0.128, 0.108, 0.1, 0.112, 0.149, 0.135, 0.17, 0.064, 0.148][id];
        pair((s) => plate(frame, id, s, 0.144, 0.036, s * x, 0.076, id === 10 ? -0.353 : -0.151));
      }
    }
    b.done();
    m.done();
    // Die Geometrie und der Lack sind geteilt. Animation und Anzeigen gehören zum jeweiligen Exemplar.
    const state = new T.Vector4(),
      readout = new T.Vector4(1, 0, 0, 0);
    const apply = (renderer, scene, camera, geometry, material) => {
      if (!material.uniforms?.phase) return;
      material.uniforms.phase.value = state;
      material.uniforms.meter.value = readout;
      material.uniformsNeedUpdate = true;
    };
    frame.traverse((node) => {
      if (node.material?.uniforms?.phase) node.onBeforeRender = apply;
    });
    root.updateMatrixWorld(true);
    const bounds = (root.userData.bounds = new T.Box3());
    for (const p of [frame, actuator, ...attachments])
      for (const mesh of p.children) if (mesh.isMesh) bounds.expandByObject(mesh);
    if (!flares.has(id))
      flares.set(
        id,
        new T.SpriteMaterial({ map: flashMap(id), color: light, depthWrite: false, blending: T.AdditiveBlending }),
      );
    const flare = new T.Sprite(flares.get(id));
    const outlet = { 0: 0.74, 1: 0.94, 2: 0.446, 3: 0.779, 6: 0.835, 7: 1.107, 10: 1.326, 11: 1.155, 12: 0.531 };
    flare.position.set(0, muzzleY, -(outlet[id] ?? L));
    flare.visible = false;
    root.userData.muzzle = flare;
    frame.add(flare);
    hand.visible = false;
    let spin = 0;
    root.userData.side = 1;
    root.userData.pose = (s = 1) => ({
      x: s * (pistol ? 0.201 : tool ? 0.218 : id === 1 ? 0.327 : id === 7 ? 0.396 : heavy ? 0.322 : 0.253),
      y: -([0.365, 0.418, 0.221, 0.373, 0.33, 0.32, 0.34, 0.352, 0.38, 0.411, 0.355, 0.42, 0.263][id] ?? 0.272),
      z: -([0.659, 0.635, 0.449, 0.613, 0.511, 0.511, 0.592, 0.642, 0.644, 0.675, 0.586, 0.721, 0.458][id] ?? 0.5),
      rx: id === 1 ? -0.007 : 0.018,
      ry: s * (id === 1 ? 0.242 : id === 7 ? 0.187 : id === 10 ? 0.15 : 0.128),
      rz: s * (id === 1 ? -0.64 : id === 6 ? -0.23 : id === 7 ? -0.123 : -0.061),
    });
    root.userData.animate = (a = {}, t = 0, dt = 0.016) => {
      const active = !(id === 2 && a.dual && (a.hand || 1) !== root.userData.side);
      const k = active ? a.kick || 0 : 0,
        q = a.charge || 0;
      const swap = T.MathUtils.smoothstep(a.swap || 0, 0, 0.16);
      spin += (a.spin || 0) * dt * (id === 1 ? 34 : a.alt ? 34 : 23);
      hand.visible = detail && !!a.fp;
      const f = a.fp ? 1 : 0.4;
      frame.position.set(
        swap * (id % 2 === 0 ? -0.07 : 0.07),
        f * (k * 0.019 - swap * 0.33),
        f * (k * (heavy ? 0.081 : 0.049) + q * 0.028 + swap * 0.096),
      );
      frame.rotation.set(
        f * (k * (pistol ? 0.127 : 0.062) - swap * (0.36 + 0.025 * id)),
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
      state.set(t, k, Math.max(q, a.spin || 0), a.loaded || 0);
      readout.set(reserve, 0, Number(!!a.beacon), Number(!!a.alt));
      led.scale.x = Math.max(0.015, id === 9 && a.loaded ? a.loaded / 6 : q > 0.01 ? q : reserve);
      const pulse = a.shotPulse ? 1 : k;
      const cutoff = id === 7 ? 0.67 : pistol ? 0.53 : 0.49;
      flare.visible = pulse > cutoff && id !== 1;
      if (flare.visible) {
        const power = Math.sqrt((pulse - cutoff) / (1 - cutoff)) * (a.calm ? 0.55 : 1);
        const size = (id === 11 ? 0.91 : heavy ? 0.66 : pistol ? 0.37 : 0.44) * power;
        flare.scale.set(id === 6 ? size * 1.48 : size, id === 7 ? size * 0.76 : size, 1);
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

  M.regaliaNames = [
    'Grundrüstung',
    'Brustspange',
    'Schulterbeschläge',
    'Rückenmodul',
    'Frontschienen',
    'Schultersterne',
    'Nackenplatten',
    'Siegerflügel',
    'Meisterkrone',
  ];

  function paw(b, x, y, z, r, color) {
    b.g(color, x, y - 0.15 * r, z, 0.62 * r, 0.42 * r, 0.09 * r);
    pair((s) => {
      b.g(color, x + s * 0.315 * r, y + 0.087 * r, z, 0.18 * r, 0.23 * r, 0.092 * r, 0, 0, -s * 0.38);
      b.g(color, x + s * 0.12 * r, y + 0.25 * r, z, 0.196 * r, 0.28 * r, 0.092 * r, 0, 0, -s * 0.2);
    });
  }
  // Alle verdienten Beschläge einer Figur sind ein zusammenhängendes Bauteil.
  // Der Cache hat drei Breiten und acht Stufen. Ein Wechsel berührt keine andere Instanz.
  function trophyTrim(parent, level, w, heavy) {
    const p = batch(parent, 'honours/' + w + '/' + level);
    const x = w * 0.564,
      y = heavy ? 0.581 : 0.571,
      z = heavy ? 0.204 : 0.17;
    const gold = 0xffbc4e,
      edge = 0xffdf96;
    pair((s) => {
      p.bar(gold, [s * 0.046, 0.316, -0.228], [s * w * 0.31, 0.378, -0.212], 0.028, 0.023);
      if (level >= 2) {
        p.bar(gold, [s * (x - 0.054), y + 0.029, -z * 0.56], [s * (x + 0.079), y + 0.008, -z * 0.77], 0.038, 0.034);
        p.h(edge, s * (x + 0.082), y + 0.002, -z * 0.79, 0.03, 0.029, 0.027);
      }
      if (level >= 3) {
        p.cuff(bronze, s * 0.108, 0.448, 0.244, 0.113, 0.308, 0.118);
        p.cuff(gold, s * 0.108, 0.534, 0.244, 0.122, 0.095, 0.13);
        p.c(lit(0xffd685), s * 0.108, 0.59, 0.244, 0.098, 0.023);
      }
      if (level >= 4) {
        p.bar(gold, [s * w * 0.4, 0.532, -0.158], [s * w * 0.475, 0.41, -0.124], 0.046, 0.058);
        p.bar(edge, [s * w * 0.47, 0.41, -0.124], [s * w * 0.22, 0.267, -0.146], 0.035, 0.04);
      }
      if (level >= 5) {
        const at = x;
        p.o(ink, s * at, 0.483, -z, 0.097, 0.092, 0.023);
        p.r(gold, s * at, 0.483, -z - 0.011, 0.098, 0.098, 0.16);
        p.q(lit(0xffc258), s * at, 0.483, -z - 0.027, 0.055, 0.073, 0.02);
      }
      if (level >= 6) {
        p.bar(gold, [s * 0.132, 0.596, 0.161], [s * 0.196, 0.681, 0.112], 0.062, 0.061);
        p.h(edge, s * 0.202, 0.672, 0.131, 0.108, 0.045, 0.094, 0.27, 0, s * 0.38);
      }
      if (level >= 7) {
        for (let j = 0; j < 3; j++) {
          const u = 0.429 - j * 0.044;
          p.bar(
            j === 1 ? edge : gold,
            [s * 0.132, 0.509 - j * 0.038, 0.255],
            [s * u, 0.733 - j * 0.082, 0.235],
            0.046,
            0.034,
          );
          p.v(edge, s * (u + 0.016), 0.746 - j * 0.082, 0.235, 0.057, 0.095, 0.04, 0, 0, -s * 0.9);
        }
      }
    });
    if (level >= 8) {
      p.r(gold, 0, 0.775, 0.281, 0.611, 0.611, 0.184);
      turn(
        11,
        (x, y, a) => {
          if (y < -0.4) return;
          p.q(x * x < 0.03 ? lit(0xffcf74) : edge, x * 0.292, 0.775 + y * 0.292, 0.277, 0.1, 0.043, 0.042, 0, 0, a);
        },
        half,
      );
    }
    return p.done();
  }

  // Metallkanten und eigenständige Ausrüstung der sechzehn Ligafiguren.
  function shellDetails(b, id, w, heavy, C, S, G) {
    const x = w * 0.564,
      rim = id === 0 || id === 8 || id === 15 ? brass : id === 1 ? bronze : tin;
    const wide = heavy ? 0.341 : 0.281;
    pair((s) => {
      const r = s * x;
      b.cuff(ink, r, 0.42, 0, wide * 0.94, 0.149, wide * 1.08, 0, 0, -s * 0.16);
      b.cuff(rim, r, 0.432, -0.004, wide * 1.026, 0.061, wide * 1.121, 0, 0, -s * 0.185);
      b.pauldron(C, r, 0.531, -0.004, wide, 0.229, wide * 1.116, 0, 0, -s * 0.185);
      b.h(steel, r, 0.432, -wide * 0.539, 0.119, 0.037, 0.035, -0.089, 0, -s * 0.183);
      b.h(G, r, 0.429, -wide * 0.568, 0.074, 0.012, 0.012, -0.09, 0, -s * 0.183);
      b.bar(ink, [s * w * 0.38, 0.46, -0.17], [s * w * 0.105, 0.349, -0.199], 0.043, 0.037);
      b.bar(rim, [s * 0.051, 0.366, -0.214], [s * w * 0.369, 0.471, -0.184], 0.023, 0.019);
      for (let j = 0; j < 3; j++) {
        b.b(
          j === 0 ? G : tin,
          s * w * (0.27 + j * 0.05),
          0.421 + j * 0.017,
          -0.206 + j * 0.009,
          0.023,
          0.012,
          0.014,
          0,
          0,
          s * 0.55,
        );
        b.h(ink, s * w * (0.303 - 0.016 * j), 0.263 - 0.068 * j, -0.052, 0.073, 0.031, 0.153, 0.17, 0, -s * 0.19);
      }
      b.bar(ink, [s * 0.08, 0.562, 0.18], [s * 0.186, 0.42, 0.203], 0.068);
      b.bar(S, [s * 0.173, 0.422, 0.203], [s * 0.157, 0.259, 0.191], 0.074);
      b.t(rim, s * 0.169, 0.402, 0.239, 0.039, 0.027);
      if (id === 0) {
        b.h(ink, r, 0.536, -0.186, 0.126, 0.113, 0.031, 0, 0, -s * 0.16);
        paw(b, r, 0.539, -0.208, 0.119, ivory);
        b.cuff(bronze, s * 0.242, 0.624, 0.174, 0.135, 0.044, 0.132);
        b.h(tin, s * 0.165, 0.53, -0.176, 0.059, 0.024, 0.043, 0, 0, s * 0.42);
      } else if (id === 1) {
        b.cuff(bronze, r, 0.591, -0.017, 0.188, 0.03, 0.215, 0, 0, -s * 0.19);
        b.cuff(C, r, 0.61, -0.012, 0.162, 0.035, 0.181, 0, 0, -s * 0.19);
        b.cuff(steel, s * 0.143, 0.461, 0.203, 0.14, 0.4, 0.162);
        b.cuff(C, s * 0.143, 0.536, 0.203, 0.15, 0.15, 0.17);
        for (let j = 0; j < 3; j++) {
          b.b(brass, r + s * (j - 1) * 0.045, 0.501, -0.16, 0.022, 0.066, 0.018, 0, 0, -0.46);
        }
      } else if (id === 2) {
        for (let j = 0; j < 3; j++)
          b.h(
            j === 1 ? 0xe3b25d : 0xffe6c2,
            r + s * 0.02,
            0.565 - j * 0.03,
            -0.155 - j * 0.003,
            0.121,
            0.014,
            0.022,
            0,
            0,
            s * 0.16,
          );
        b.h(C, s * 0.168, 0.169, -0.067, 0.13, 0.182, 0.189, -0.2, 0, -s * 0.27);
      } else if (id === 3) {
        b.bar(tin, [s * 0.177, 0.612, 0.08], [s * 0.298, 0.539, 0.028], 0.032, 0.087);
        b.h(0xd3edf6, r, 0.517, -0.153, 0.078, 0.082, 0.025, 0, 0, -s * 0.64);
        b.h(G, r, 0.52, -0.167, 0.026, 0.082, 0.015, 0, 0, -s * 0.64);
        b.t(ink, s * 0.127, 0.293, 0.271, 0.075, 0.038);
      } else if (id === 4 || id === 12) {
        b.bar(steel, [r, 0.51, 0.075], [s * (x + 0.122), 0.728, 0.116], 0.052, 0.079);
        b.h(G, s * (x + 0.113), 0.714, 0.116, 0.042, 0.042, 0.038);
      } else if (id === 5 || id === 11) {
        b.ax(steel, s * (x + 0.161), 0.512, 0.026, 0.215, 0.05);
        b.ax(ink, s * (x + 0.19), 0.512, 0.026, 0.173, 0.012);
        b.ax(G, s * (x + 0.198), 0.512, 0.026, 0.115, 0.01);
      } else if (id === 6 || id === 13) {
        b.bar(rim, [r, 0.615, 0.014], [s * (x + 0.1), 0.397, -0.021], 0.061, 0.121);
        b.q(G, r, 0.496, -0.156, 0.052, 0.123, 0.031);
      } else if (id === 7 || id === 9) {
        for (let j = 0; j < 3; j++)
          b.h(j === 1 ? rim : S, r, 0.553 - j * 0.046, -0.134, 0.159, 0.026, 0.092, -0.48, 0, s * 0.213);
      } else {
        b.g(rim, r, 0.517, -wide * 0.56, 0.088, 0.087, 0.025);
        b.g(G, r, 0.517, -wide * 0.571, 0.048, 0.047, 0.031);
      }
    });
    if (id === 0) {
      b.t(ink, 0, 0.461, -0.215, 0.174, 0.043);
      b.r(brass, 0, 0.461, -0.239, 0.17, 0.17, 0.155);
      paw(b, 0, 0.459, -0.245, 0.149, brass);
    }
    if (id === 3) {
      b.cuff(ink, 0.206, 0.354, 0.229, 0.093, 0.422, 0.105, 0, 0, -0.29);
      b.cuff(steel, 0.258, 0.523, 0.229, 0.092, 0.091, 0.109, 0, 0, -0.29);
      b.cuff(G, 0.27, 0.566, 0.229, 0.084, 0.018, 0.101, 0, 0, -0.29);
    }
  }

  // Dieselbe Bodenstrecke steuert Hüfte, Waffen und Ellbogen. Bei Phase 0
  // setzt der linke Fuss auf, bei π der rechte. Die Atmung läuft unabhängig.
  M.gait = (a, enabled = true) => {
    const active = enabled && !a.dead && !a.podium && !a.exhibit && !a.swimming;
    const ground = active && a.grounded !== false;
    const speed = ground ? Math.min(1, (a.walkSpeed ?? Math.hypot(a.vx || 0, a.vz || 0)) / 9.5) : 0;
    const phase = a.stride || 0,
      lead = -Math.cos(phase);
    return {
      speed,
      lead,
      swing: Math.sin(phase),
      sway: lead * speed,
      lift: (1 - 2 * lead * lead) * speed,
      landing: ground ? a.landing || 0 : 0,
      dodge: active ? a.dodgeSide || 0 : 0,
      wall: active ? a.wallSide || 0 : 0,
    };
  };

  M.character = (id, team = -1) => {
    const row = M.roster[id],
      C = teams[team] ?? row.color;
    const E =
      teamLeds[team] ??
      [
        0xffb841, 0xffc048, 0xff8e5f, 0x87ebff, 0x3aceff, 0xffbc4d, 0xf7aaff, 0xff402d, 0xffd345, 0xadfcff,
        0x5fffff, 0x6cffdf, 0xc4ff67, 0xf94231, 0xff4833, 0xff9622,
      ][id];
    const G = lit(E),
      H = [0, 5, 8, 11, 14, 15].includes(id),
      drone = id === 10 || id === 14;
    const S = [
      0x283f5a,
      0x4a3634,
      0x34334b,
      0x859bb3,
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
      pelvis = batch(hips, tag + 'hips');
    const w = H ? 0.529 : [2, 3, 6, 12].includes(id) ? 0.389 : 0.45;
    const leg = [],
      rotor = group(chest, 0, 0.73, 0.205),
      extra = batch(rotor, tag + 'reactor');
    headForm(id, C, E, head, tag);
    b.h(rubber, 0, 0.297, 0.012, w * 0.89, 0.481, 0.284);
    b.cuirass(S, 0, 0.438, 0.011, w, 0.298, 0.328);
    b.cuirass(C, 0, 0.451, -0.065, w * 1.046, 0.232, 0.259, 0.095);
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
    shellDetails(b, id, w, H, C, S, G);
    const gloveLeft = group(arms),
      gloveRight = group(arms);
    const axisY = new T.Vector3(0, 1, 0),
      direction = new T.Vector3(),
      bend = new T.Vector3();
    // Die Hände sind Zielpunkte, dadurch können beide Griffe jeder Waffe
    // ebenso wie die ausgestreckten Fäuste auf dem Podest erreicht werden.
    const limbs = [-1, 1].map((s) => {
      const mount = group(arms, s * shoulderX, 0, 0),
        elbow = group(arms),
        palm = s < 0 ? gloveLeft : gloveRight;
      const upper = batch(mount, tag + 'upper'),
        lower = batch(elbow, tag + 'forearm'),
        fist = batch(palm, tag + 'fist' + s);
      const width = H ? 0.182 : 0.148;
      upper.cuff(rubber, 0, 0.49, 0, width * 0.85, 1, width * 0.85);
      upper.cuff(S, 0, 0.48, 0, width, 0.67, width);
      upper.cuff(C, 0, 0.645, 0, width * 1.017, 0.16, width * 1.017);
      upper.cuff(tin, 0, 0.74, 0, width, 0.049, width);
      lower.cuff(ink, 0, 0.038, 0, width, 0.442, width);
      lower.cuff(S, 0, 0.48, 0, width * 0.91, 0.882, width * 0.92);
      lower.cuff(C, 0, 0.396, 0, width, 0.555, width);
      lower.cuff(H ? brass : tin, 0, 0.686, 0, width * 0.99, 0.076, width);
      lower.cuff(rubber, 0, 0.885, 0, width * 0.937, 0.216, width * 0.925);
      fist.h(ink, 0, 0, 0, 0.13, 0.147, 0.128);
      fist.h(S, s * 0.049, 0.003, 0, 0.062, 0.119, 0.143, 0, 0, -s * 0.077);
      fist.h(C, s * 0.066, 0.004, -0.01, 0.047, 0.104, 0.118, 0, 0, -s * 0.077);
      for (let k = 0; k < 4; k++)
        fist.h(k === 0 ? tin : steel, s * 0.023, 0.048 - 0.032 * k, -0.066, 0.079, 0.028, 0.034);
      fist.h(rubber, -s * 0.047, 0.033, -0.042, 0.069, 0.057, 0.084, -0.44, 0, -s * 0.12);
      upper.done();
      lower.done();
      fist.done();
      return { s, mount, elbow, palm };
    });
    function aimLimb(origin, target) {
      direction.subVectors(target.position, origin.position);
      origin.scale.y = direction.length();
      origin.quaternion.setFromUnitVectors(axisY, direction.normalize());
    }
    function reach({ s, mount, elbow, palm }) {
      direction.subVectors(palm.position, mount.position);
      const length2 = direction.lengthSq();
      direction.normalize();
      bend.set(s * 0.52, -1, 0.16);
      bend.addScaledVector(direction, -bend.dot(direction)).normalize();
      const flex = Math.sqrt(Math.max(0.001, 0.281 ** 2 - length2 * 0.25));
      elbow.position.lerpVectors(mount.position, palm.position, 0.5).addScaledVector(bend, flex);
      aimLimb(mount, elbow);
      aimLimb(elbow, palm);
    }
    const scars = batch(chest, tag + 'scar');
    pair((s) => {
      const x = s * shoulderX,
        z = H ? -0.201 : -0.171;
      for (let i = 0; i < 3; ++i) {
        const y = 0.486 + i * 0.023;
        scars.h(ink, x + i * 0.028 - 0.025, y, z, 0.016, 0.068, 0.013, 0, 0, -0.53);
        scars.b(
          i === 1 ? lit(0xfa6029) : tin,
          x + i * 0.028 - 0.031,
          y,
          z - 0.008,
          0.004,
          0.062,
          0.005,
          0,
          0,
          -0.53,
        );
      }
      scars.bar(ink, [s * 0.096, 0.308, -0.198], [s * 0.141, 0.383, -0.22], 0.025, 0.013);
      scars.bar(tin, [s * 0.091, 0.308, -0.208], [s * 0.135, 0.383, -0.227], 0.006, 0.006);
      scars.bar(ink, [s * 0.119, 0.488, 0.269], [s * 0.076, 0.391, 0.267], 0.025, 0.017);
      scars.bar(lit(0xf34b1c), [s * 0.124, 0.488, 0.279], [s * 0.081, 0.391, 0.277], 0.008, 0.006);
    });
    const damage = scars.done();
    let trim = null,
      rank = 0;
    pair((s) => {
      b.h(rubber, s * (w * 0.422), 0.037, -0.079, 0.082, 0.132, 0.142, -0.097);
      b.h(S, s * (w * 0.423), 0.07, -0.085, 0.096, 0.044, 0.151);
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
        top.cuff(S, 0, -0.183, -0.036, H ? 0.207 : 0.179, 0.264, 0.179, -0.019);
        top.h(C, 0, -0.192, -0.108, H ? 0.173 : 0.125, 0.196, 0.053, -0.076);
        top.h(ink, 0, -0.208, -0.139, 0.092, 0.027, 0.009);
        bottom.ax(rubber, 0, 0, 0, 0.146, 0.18);
        bottom.h(C, 0, -0.028, -0.062, H ? 0.196 : 0.146, 0.169, 0.152, 0.055);
        bottom.cuff(steel, 0, -0.211, 0, H ? 0.198 : 0.14, 0.286, 0.196, 0.056);
        bottom.h(S, 0, -0.216, -0.067, H ? 0.186 : 0.132, 0.248, 0.129, 0.081);
        bottom.h(G, 0, -0.213, -0.134, 0.03, 0.128, 0.018, 0.081);
        bottom.h(ink, 0, -0.32, 0, H ? 0.21 : 0.167, 0.057, 0.219);
        bottom.b(ink, 0, -0.049, -0.142, H ? 0.139 : 0.107, 0.019, 0.014, 0.045);
        bottom.b(H ? brass : tin, 0, -0.048, -0.151, H ? 0.096 : 0.071, 0.007, 0.004, 0.045);
        bottom.b(steel, 0, -0.284, -0.123, H ? 0.12 : 0.086, 0.012, 0.016, 0.081);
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
        pair((side) => {
          bottom.ax(tin, side * 0.095, 0, 0, 0.098, 0.023);
          bottom.ax(ink, side * 0.108, 0, 0, 0.064, 0.012);
          bottom.ax(H ? brass : C, side * 0.115, 0, 0, 0.039, 0.008);
          bottom.bar(tin, [side * (H ? 0.075 : 0.056), -0.112, -0.117], [side * 0.04, -0.281, -0.132], 0.014);
          for (let j = 0; j < 3; j++)
            boot.b(rubber, side * (H ? 0.11 : 0.089), -0.049, -0.13 + j * 0.091, 0.019, 0.054, 0.037);
        });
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
          // Innere Sohlenkante am unteren Schliff des Klauenprofils.
          const sole = new T.Vector3(s * (0.17 - 0.33 * 0.157), -0.799 - 0.06, 0.237 * d);
          leg.push({ s, hip, d, sole });
        }
    }
    if (id === 10) {
      pelvis.c(ink, 0, -0.061, 0, 0.264, 0.11);
      pelvis.c(G, 0, -0.132, 0, 0.216, 0.067);
      pelvis.v(0x378bff, 0, -0.223, 0, 0.148, 0.16, 0.148, PI);
    }
    b.done();
    pelvis.done();
    extra.done();
    let current = -1,
      gun,
      second,
      fall = 0;
    const guns = new Map();
    function celebrate(place, t) {
      const beat = Math.sin(t * (id % 2 ? 3.6 : 3.15) + id * 1.27);
      const bounce = Math.max(0, beat);
      const side = Math.sin(t * 1.8 + id);
      const gesture = id % 4;
      const champion = place === 1;
      const effort = champion ? 1 : place === 2 ? 0.62 : 0.38;
      const raised = 0.25 + bounce * 0.122;
      chest.rotation.set(-0.03 + beat * 0.03, -side * 0.135, side * 0.052 * effort);
      head.rotation.set(beat * 0.061 + (champion ? 0.036 : -0.04), side * 0.25, Math.sin(t * 2.14 + id) * 0.079);
      arms.rotation.set(0, 0, 0);
      for (const { s, palm } of limbs) {
        palm.rotation.set(-0.08, -s * 0.21, s * 0.14);
        palm.position.set(s * (shoulderX + 0.077), -0.377 + 0.028 * beat, -0.119);
        if (!champion) {
          // Zweiter Platz grüsst das Publikum. Der Dritte legt die Hand ans Herz.
          if (s > 0 && place === 2) {
            palm.position.set(0.363 + 0.088 * beat, 0.198 + 0.042 * side, -0.235);
            palm.rotation.z = beat * 0.472;
          } else if (s < 0 && place === 3) {
            palm.position.set(-0.048, 0.027 + beat * 0.011, -0.231);
            palm.rotation.z = -1.04;
          }
        } else if (gesture === 0) {
          palm.position.set(s * (shoulderX + 0.141 - 0.052 * bounce), raised, -0.213 + 0.047 * beat);
          palm.rotation.set(0.29, -s * 0.38, s * 0.371);
        } else if (gesture === 1) {
          if (s > 0) {
            palm.position.set(0.356 + 0.086 * side, 0.389 + beat * 0.106, -0.108);
            palm.rotation.set(-0.21, 0.26, -0.29 * beat);
          } else palm.position.set(-0.247, -0.271, -0.162);
        } else if (gesture === 2) {
          if (s > 0) {
            palm.position.set(0.246 + 0.025 * side, 0.388 + 0.026 * side, -0.174);
            palm.rotation.set(-0.153, 0.138, 1.079);
          } else palm.position.set(-0.222, -0.271, -0.104);
        } else if (s < 0) {
          palm.position.set(-0.38 + beat * 0.102, 0.293 + 0.056 * side, -0.126);
          palm.rotation.set(0.128, -0.126, beat * 0.636);
        } else palm.position.set(0.248, -0.29, -0.161);
      }
    }
    function equip(index, dual, exhibit) {
      if (current !== index) {
        if (gun) right.remove(gun);
        if (!guns.has(index)) guns.set(index, M.weapon(index, false));
        gun = guns.get(index);
        gun.rotation.y = 0.167;
        right.add(gun);
        current = index;
      }
      // Die Ausstellungsfigur hält die Waffe tiefer und etwas näher am
      // Körper. Die Stützhand bleibt bei jeder Lauflänge am Vordergriff.
      const scale = exhibit ? 0.75 : 0.88;
      gun.scale.setScalar(scale);
      if (dual && index === 2 && !second) {
        second = M.weapon(2, false);
        second.scale.setScalar(0.88);
        second.userData.side = -1;
        left.add(second);
      }
      if (second) second.visible = dual && index === 2;
      root.userData.muzzle = gun.userData.muzzle;
      root.userData.leftMuzzle = second?.visible ? second.userData.muzzle : null;
      if (second?.visible) gloveLeft.position.set(-0.17, -0.17, -0.327);
      else if (index === 2 || index === 12) gloveLeft.position.set(0.073, -0.173, -0.362);
      else
        gloveLeft.position.set(
          0.139 - (0.149 * support[index] * scale) / 0.88,
          -0.21,
          -0.327 - (0.865 * support[index] * scale) / 0.88,
        );
      gloveRight.position.set(0.17, -0.17, -0.327);
    }
    root.userData.animate = (a = {}, t = 0, dt = 0.016) => {
      const level = T.MathUtils.clamp(a.regalia | 0, 0, 8);
      if (level !== rank) {
        if (trim) chest.remove(trim);
        trim = level ? trophyTrim(chest, level, w, H) : null;
        rank = level;
      }
      const podium = a.podium | 0;
      damage.visible = !podium && (a.health ?? 100) < 45;
      const vx = a.vx || 0,
        vz = a.vz || 0,
        yaw = a.yaw || 0;
      const gait = M.gait(a);
      const { speed, sway, landing, dodge, wall } = gait;
      const scale = speed / (Math.hypot(vx, vz) || 1);
      const lateral = (vx * Math.cos(yaw) + vz * Math.sin(yaw)) * scale;
      const forward = (vx * Math.sin(yaw) - vz * Math.cos(yaw)) * scale;
      const wound = Math.min(1, (a.hit || 0) / 0.26);
      const hit = Math.sin(wound * 2.64) * Math.sqrt(wound),
        recoilSide = (id % 2 ? 1 : -1) * hit;
      const airborne = a.grounded === false && !a.dead && !podium && !a.exhibit;
      const tuck = airborne ? (a.swimming ? 0.4 : T.MathUtils.smoothstep(a.vy || 0, -7, 4)) : 0,
        falling = airborne && !a.swimming ? 1 - tuck : 0,
        breath = Math.sin(t * 2.3 + id) * 0.011,
        pitch = a.pitch || 0;
      fall = a.dead ? Math.min(1, fall + dt * 2.38) : 0;
      const drop = fall * fall * (3 - 2 * fall);
      // Getrennte Auslaufbewegungen der Gelenke beim Aufprall. Der Schwerpunkt
      // bleibt am Simulationskörper, damit keine Leiche durch eine Wand rutscht.
      const elapsed = a.dead ? Math.max(0, t - (a.deathTime ?? t)) : 0;
      const impact = Math.max(0, elapsed - 0.33);
      const roll = (lateral || (id % 2 ? 0.31 : -0.31)) * drop;
      const rebound = Math.sin(impact * 21) * Math.exp(-impact * 7.6);
      const slack = Math.sin(fall * PI) + rebound * 0.55;
      // Die Hüfte führt seitlich, während Schultern und Stiefel nachziehen.
      hips.position.x = 0.097 * dodge - 0.043 * wall;
      hips.position.y =
        0.858 +
        breath * (1 - speed) * 0.41 -
        (0.035 + 0.056 * gait.lead * gait.lead) * speed -
        0.048 * Math.abs(dodge) -
        0.119 * landing -
        0.036 * hit -
        0.594 * drop +
        0.072 * Math.abs(rebound) +
        (id === 10 ? Math.sin(t * 3) * 0.079 : 0);
      hips.rotation.set(
        -drop * 1.52 + rebound * 0.105,
        -lateral * 0.257 - roll * 0.61 - sway * 0.087,
        dodge * 0.186 - wall * 0.113 + roll * 0.29,
      );
      chest.rotation.set(
        -forward * 0.148 + hit * 0.21 + pitch * 0.197 + slack * 0.3 - landing * 0.127,
        lateral * 0.214 + sway * 0.154 + recoilSide * 0.155,
        -lateral * 0.157 + recoilSide * 0.154 - roll * 0.33 + rebound * 0.19 - dodge * 0.094,
      );
      head.rotation.set(
        pitch * 0.56 + hit * 0.176 - slack * 0.46,
        Math.sin(t * 1.26 + id) * 0.079 - sway * 0.067 + roll * 0.56 + recoilSide * 0.125,
        recoilSide * 0.15 - roll * 0.24 + (id === 0 ? Math.sin(t * 1.3) * 0.048 : 0),
      );
      arms.rotation.set(
        pitch * 0.82 + (a.kick || 0) * 0.118 - 0.056 * speed - 0.608 * drop - slack * 0.37 -
          (a.exhibit ? 0.23 : 0) - 0.105 * landing,
        roll * 0.51 - sway * 0.068 - (a.exhibit ? 0.13 : 0),
        -lateral * 0.13 + roll * 0.62 - recoilSide * 0.135,
      );
      rotor.rotation[id === 15 ? 'z' : 'y'] = t * (id === 15 ? 0.37 : 2.03);
      for (const l of leg) {
        const push = Math.max(0, l.s * wall);
        if (l.hip) {
          // Das vierbeinige Chassis setzt diagonal gegenüberliegende Klauen auf.
          l.hip.rotation.x = l.s * l.d * sway * 0.246 + l.d * (drop * 0.38 + tuck * 0.31);
          const lift = Math.max(0, l.s * l.d * gait.swing) * speed;
          l.hip.rotation.z = l.s * (0.39 * drop + 0.14 * lift + 0.31 * landing + 0.4 * push);
          l.hip.scale.y = 1;
          if (!airborne && !a.dead && !podium && !a.exhibit) {
            // Den Teleskophub aus der gedrehten Sohlenkante bestimmen.
            // Die beiden Standklauen bleiben auch beim Einfedern am Boden.
            const { x, z } = l.hip.rotation;
            direction.copy(l.sole);
            direction.z += Math.sign(x) * 0.09;
            direction.applyQuaternion(l.hip.quaternion);
            const reach = -l.sole.y * Math.cos(x) * Math.cos(z);
            l.hip.scale.y += (hips.position.y + direction.y - 0.11 * lift) / reach;
          }
          continue;
        }
        const swing = l.s * gait.lead;
        // Im Steigflug zieht das freie Bein stärker an. Vor dem Aufsetzen
        // strecken sich beide Füsse. Der wandnahe Stiefel drückt seitlich ab.
        const free = l.s !== (a.stepSide || -1);
        const lift = Math.max(0, l.s * gait.swing) * speed;
        const gather = tuck * (free ? 0.276 : 0.18) * (1 - 0.72 * push);
        const x = l.s * (podium ? 0.071 : 0.047) + swing * lateral * 0.295 +
            l.s * (push * 0.357 + falling * 0.063) - dodge * 0.177,
          z = swing * forward * 0.361 + (podium ? l.s * 0.101 : 0) + gather * (free ? 0.65 : -0.41);
        const y = Math.max(a.dead ? 0.586 : 0.398, hips.position.y - 0.098 - 0.166 * lift - gather);
        // Kniebeugung aus dem Abstand zwischen Hüftgelenk und Fussziel.
        const leg2 = x * x + y * y + z * z;
        const knee = Math.acos(T.MathUtils.clamp((leg2 - 0.382 ** 2 - 0.388 ** 2) / (2 * 0.382 * 0.388), -1, 0.999));
        l.thigh.rotation.x = Math.atan2(z, y) + knee * 0.502;
        l.thigh.rotation.z = Math.atan2(x, Math.hypot(z, y)) + l.s * drop * 0.185;
        l.thigh.rotation.x += slack * (l.s > 0 ? 0.51 : -0.26);
        l.shin.rotation.x = -knee - slack * (l.s > 0 ? 0.42 : 0.06);
        l.foot.rotation.x = -l.thigh.rotation.x + knee + (0.1 + swing * 0.29) * lift -
          drop * (0.32 + l.s * 0.17) - tuck * 0.232 + falling * 0.081;
        l.foot.rotation.z = -l.thigh.rotation.z + l.s * push * 0.69;
        l.foot.rotation.y = -l.s * (podium ? 0.193 : 0.067) - l.s * drop * 0.46;
      }
      right.visible = left.visible = !podium;
      if (podium) celebrate(podium, t);
      else {
        equip(a.weapon ?? 2, a.dual, a.exhibit);
        gun.userData.animate(a, t, dt);
        if (second?.visible) second.userData.animate(a, t, dt);
        gloveRight.rotation.set(0, 0, 0);
        gloveLeft.rotation.set(0.09, second?.visible ? 0 : -0.16, second?.visible ? 0 : -0.48);
        if (a.dead && !second?.visible) {
          gloveLeft.position.x -= 0.494 * drop;
          gloveLeft.position.y += 0.205 * drop;
          gloveLeft.position.z += 0.413 * drop;
          gloveLeft.rotation.z -= 0.658 * drop;
        }
      }
      for (const arm of limbs) reach(arm);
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
      if (M.heroWeapon && [4, 5, 8, 9].includes(weaponIndex)) {
        const center = item.userData.bounds.getCenter(new T.Vector3());
        item.position.copy(center).multiplyScalar(-1.12);
        root.userData.animate = item.userData.animate;
      }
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

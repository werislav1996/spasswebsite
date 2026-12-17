(function () {
  'use strict';
  const T = THREE,
    P = TrialPhysics,
    { bikes, riders } = TrialData;
  const PI = Math.PI,
    black = 0x16191e,
    ink = 0x292f36,
    steel = 0x87929b,
    white = 0xf1f4f5,
    gold = 0xf6ab30,
    orange = 0xff580d;
  const geo = {
    box: new T.BoxGeometry(),
    ball: new T.SphereGeometry(1, 20, 12),
    rod: new T.CylinderGeometry(1, 1, 1, 16),
    plane: new T.PlaneGeometry(),
  };
  // Tiled surface grain on rubber, powder coat, timber and the rider's suit.
  const grit = document.createElement('canvas');
  grit.width = grit.height = 256;
  const gc = grit.getContext('2d');
  let seed = 17;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  gc.fillStyle = '#f8f8f8';
  gc.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 23000; i++) {
    gc.fillStyle = 'rgba(0,0,0,' + noise() * 0.19 + ')';
    gc.fillRect(noise() * 256, noise() * 256, 1 + noise() * 2, 1);
  }
  for (let i = 0; i < 42; i++) {
    const x = noise() * 255,
      y = noise() * 255;
    gc.strokeStyle = 'rgba(20,17,15,' + noise() * 0.11 + ')';
    gc.beginPath();
    gc.moveTo(x, y);
    gc.lineTo(x + noise() * 45, y + noise() * 7);
    gc.stroke();
  }
  const grain = new T.CanvasTexture(grit);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  const materials = new Map(),
    maps = new Map(),
    loader = new T.TextureLoader();
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.01, 140);
  let renderer;
  try {
    renderer = new T.WebGLRenderer({
      canvas: document.querySelector('#view'),
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    document.querySelector('#ui').innerHTML =
      '<div class="center"><div class="dialog stack"><h2>WebGL 2 fehlt</h2><p>Für die 3D-Garage und die Strecke braucht dein Browser WebGL 2. Aktiviere die Grafikbeschleunigung und lade die Seite neu.</p><a href="../index.html">Zum Spielekatalog</a></div></div>';
    return;
  }
  renderer.setClearColor(0, 0);
  scene.add(new T.HemisphereLight(0xe3f0ff, 0x89766b, 1.62));
  for (const [x, y, z, color, intensity] of [
    [6, 8, 4, 0xffedd9, 2],
    [-6, 5, -4, 0xaff4ff, 3.25],
    [-4, 1, 3, 0xffba89, 0.6],
  ]) {
    const lamp = new T.DirectionalLight(color, intensity);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const o = new T.Group();
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function mat(color) {
    if (color?.isMaterial) return color;
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshPhongMaterial({
          color,
          map: grain,
          shininess: color === steel ? 85 : 24,
          specular: color === steel ? 0xaaaaaa : 0x242424,
        })
      );
    return materials.get(color);
  }
  function mesh(p, g, m, x, y, z, w = 1, h = 1, d = 1, rz = 0) {
    const o = new T.Mesh(g, mat(m));
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.z = rz;
    p.add(o);
    return o;
  }
  function box(p, m, ...args) {
    return mesh(p, geo.box, m, ...args);
  }
  function ball(p, m, ...args) {
    return mesh(p, geo.ball, m, ...args);
  }
  function disk(p, m, x, y, z, r, h) {
    const o = mesh(p, geo.rod, m, x, y, z, r, h, r);
    o.rotation.x = PI / 2;
    return o;
  }
  function ring(p, m, x, y, z, r, t) {
    const id = 'o' + t / r;
    if (!geo[id]) geo[id] = new T.TorusGeometry(1, t / r, 10, 48);
    return mesh(p, geo[id], m, x, y, z, r, r, r);
  }
  const up = new T.Vector3(0, 1, 0),
    dir = new T.Vector3();
  function link(o, a, b, r, z = 0, Z = z) {
    const dz = Z - z;
    dir.set(b.x - a.x, b.y - a.y, dz);
    o.scale.set(r, Math.max(0.001, dir.length()), r);
    o.quaternion.setFromUnitVectors(up, dir.normalize());
    o.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (z + Z) / 2);
    return o;
  }
  function bar(p, m, x, y, X, Y, r, z = 0, Z = z) {
    return link(mesh(p, geo.rod, m, 0, 0, 0), { x, y }, { x: X, y: Y }, r, z, Z);
  }
  function panel(p, m, pts, d, z = 0) {
    const path = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
    const key = pts.join('|') + d;
    geo[key] ??= new T.ExtrudeGeometry(path, {
      depth: d,
      bevelSize: 0.008,
      bevelThickness: 0.012,
      bevelSegments: 2,
    });
    return mesh(p, geo[key], m, 0, 0, z - d / 2);
  }
  function decal(key, draw) {
    if (!maps.has(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 256;
      draw(canvas.getContext('2d'));
      const map = new T.CanvasTexture(canvas);
      map.colorSpace = T.SRGBColorSpace;
      maps.set(key, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide }));
    }
    return maps.get(key);
  }
  function label(txt, col = '#fff', bg = '', size = 166) {
    return decal('l' + txt + col + bg + size, (c) => {
      if (bg) {
        c.fillStyle = bg;
        c.fillRect(0, 0, 512, 256);
      }
      c.fillStyle = col;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'italic 1000 ' + size + 'px Arial';
      c.fillText(txt, 256, 140, 490);
    });
  }
  function sticker(p, m, x, y, z, w, h, a = 0) {
    return mesh(p, geo.plane, m, x, y, z, w, h, 1, a);
  }
  const burger = decal('burger', (c) => {
    c.translate(256, 138);
    c.scale(1.5, 1);
    c.fillStyle = '#ffb12a';
    c.beginPath();
    c.arc(0, -24, 102, Math.PI, Math.PI * 2);
    c.fill();
    for (const [i, color] of ['#93ce2a', '#782a13', '#ffe423', '#f28821'].entries()) {
      c.fillStyle = color;
      c.beginPath();
      c.roundRect(-110, i * 25 - 18, 220, 22, 11);
      c.fill();
    }
    c.fillStyle = '#fff4bb';
    for (let i = -2; i <= 2; i++) c.fillRect(i * 28, -73 + i * i * 4, 9, 6);
  });
  const shadow = decal('shadow', (c) => {
    c.scale(2, 1);
    let g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, '#000e');
    g.addColorStop(0.55, '#0009');
    g.addColorStop(1, '#0000');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  const stripes = decal('warning', (c) => {
    c.fillStyle = '#181b1e';
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = '#ffb41e';
    for (let x = -160; x < 600; x += 128) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 64, 0);
      c.lineTo(x - 55, 256);
      c.lineTo(x - 119, 256);
      c.fill();
    }
  });
  const checker = decal('check', (c) => {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = (i + j) % 2 ? '#101112' : 'white';
        c.fillRect(i * 64, j * 64, 64, 64);
      }
  });
  // Batch the tread blocks, spokes and static scenery into a handful of draw calls.
  function batch(g) {
    const sets = new Map();
    g.updateWorldMatrix(true, true);
    const inv = g.matrixWorld.clone().invert();
    g.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o.material.transparent) return;
      if (!sets.has(o.geometry)) sets.set(o.geometry, []);
      sets.get(o.geometry).push(o);
    });
    for (const [geom, list] of sets) {
      if (list.length < 3) continue;
      const instances = new T.InstancedMesh(geom, mat(0xffffff), list.length);
      list.forEach((o, i) => {
        instances.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
        instances.setColorAt(i, o.material.color);
        o.removeFromParent();
      });
      g.add(instances);
    }
  }
  function clear(g) {
    g.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      o.userData.dispose?.();
    });
    g.clear();
  }
  function wheel(p, color, front) {
    const g = group(p);
    ring(g, 0x101116, 0, 0, 0, 0.286, 0.057);
    for (let i = 0; i < 42; i++) {
      const a = (i * PI) / 21,
        x = Math.cos(a),
        y = Math.sin(a);
      box(g, 0x17191c, x * 0.339, y * 0.339, i % 2 ? 0.019 : -0.019, 0.024, 0.038, 0.105, a);
      if (i % 2 === 0) bar(g, steel, 0, 0, x * 0.226, y * 0.226, 0.004, i % 4 ? 0.041 : -0.041, 0);
    }
    ring(g, color, 0, 0, 0, 0.23, 0.012);
    ring(g, steel, 0, 0, 0, 0.214, 0.007);
    disk(g, ink, 0, 0, 0, 0.054, 0.155);
    ring(g, steel, 0, 0, 0.059, front ? 0.101 : 0.086, 0.015);
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3;
      bar(g, steel, 0, 0, 0.1 * Math.cos(a), 0.1 * Math.sin(a), 0.008, 0.057);
    }
    disk(g, steel, 0, 0, 0.084, 0.024, 0.024);
    disk(g, black, 0, 0, 0.099, 0.012, 0.01);
    batch(g);
    return g;
  }
  function motorcycle(p, index, paint) {
    const b = bikes[index],
      color = paint || b.color,
      g = group(p),
      solid = group(g),
      wheels = [wheel(g, color, false), wheel(g, color, true)];
    const frame = index === 2 ? gold : index === 4 ? white : color;
    const top = [0.22, 0.26, 0.3, 0.19, 0.24, 0.21][index],
      tail = [0.34, 0.39, 0.32, 0.4, 0.37, 0.43][index];
    for (const side of [-1, 1]) {
      const z = side * 0.095;
      for (const line of [
        [-0.29, 0.13, -0.24, -0.235],
        [-0.24, -0.235, 0.165, -0.235],
        [0.165, -0.235, 0.405, 0.23],
        [-0.28, 0.13, 0.405, 0.23],
        [-0.24, -0.235, 0.05, 0.19],
        [-0.72, tail, -0.2, -0.097],
      ]) {
        bar(solid, frame, ...line, 0.028, z);
      }
      bar(solid, steel, -0.68, tail - 0.065, -0.18, -0.08, 0.014, z);
      bar(solid, black, -0.225, -0.155, 0.23, -0.155, 0.023, z);
      bar(solid, steel, 0.47, 0.22, 0.4, 0.45, 0.026, z, side * 0.31);
      bar(solid, black, 0.4, 0.45, 0.435, 0.42, 0.025, side * 0.31, side * 0.38);
    }
    // Crankcase, cooling fins, radiator, exhaust header, silencer and bash plate.
    disk(solid, ink, -0.075, -0.116, 0, 0.143, 0.248);
    disk(solid, steel, -0.075, -0.116, 0.13, 0.104, 0.026);
    disk(solid, ink, -0.075, -0.116, 0.148, 0.085, 0.01);
    sticker(solid, label('TE'), -0.075, -0.116, 0.155, 0.116, 0.063);
    for (let a = 0; a < PI * 2; a += PI / 4)
      disk(solid, white, -0.075 + 0.093 * Math.cos(a), -0.116 + 0.093 * Math.sin(a), 0.152, 0.007, 0.01);
    for (let i = 0; i < 8; i++)
      box(solid, i % 2 ? ink : steel, 0.069 + 0.006 * i, -0.105 + 0.025 * i, 0, 0.19, 0.02, 0.218, -0.19);
    box(solid, black, 0.249, 0.03, 0, 0.084, 0.284, 0.204, -0.36);
    for (let i = 0; i < 6; i++)
      box(solid, steel, 0.217 + 0.011 * i, -0.045 + 0.029 * i, 0.106, 0.072, 0.006, 0.012, -0.34);
    bar(solid, steel, 0.14, 0.04, 0.28, -0.09, 0.028, 0.121);
    bar(solid, steel, 0.28, -0.09, 0.19, -0.225, 0.028, 0.121);
    bar(solid, steel, 0.19, -0.225, -0.23, -0.245, 0.027, 0.121);
    bar(solid, steel, -0.23, -0.245, -0.48, 0.12, 0.024, 0.121);
    bar(solid, steel, -0.48, 0.12, -0.815, tail - 0.09, 0.054, 0.121);
    bar(solid, ink, -0.785, tail - 0.102, -0.841, tail - 0.086, 0.041, 0.121);
    bar(solid, black, -0.51, 0.142, -0.738, tail - 0.13, 0.056, 0.121);
    box(solid, steel, -0.02, -0.268, 0, 0.406, 0.025, 0.226);
    panel(
      solid,
      color,
      [
        [-0.89, tail],
        [-0.7, tail + 0.012],
        [-0.22, 0.22],
        [-0.2, 0.13],
        [-0.56, tail - 0.095],
      ],
      0.165
    );
    panel(
      solid,
      black,
      [
        [-0.61, tail - 0.02],
        [-0.1, 0.196],
        [0.16, top + 0.025],
        [0.18, 0.172],
        [-0.18, 0.134],
      ],
      0.213
    );
    panel(
      solid,
      color,
      [
        [-0.133, 0.188],
        [0.17, top + 0.024],
        [0.39, 0.221],
        [0.308, 0.013],
        [0.16, -0.012],
      ],
      0.239
    );
    panel(
      solid,
      white,
      [
        [-0.6, tail - 0.073],
        [-0.19, 0.158],
        [-0.28, -0.014],
        [-0.52, 0.09],
      ],
      0.019,
      0.151
    );
    panel(
      solid,
      black,
      [
        [0.0, 0.16],
        [0.34, 0.2],
        [0.205, 0.096],
        [0.151, 0.09],
      ],
      0.012,
      0.143
    );
    panel(
      solid,
      white,
      [
        [0.07, 0.142],
        [0.304, 0.184],
        [0.112, 0.111],
      ],
      0.009,
      0.159
    );
    sticker(solid, label('0' + (index + 1), '#101216', '', 215), -0.378, 0.119, 0.211, 0.206, 0.116, -0.21);
    if (index === 2) sticker(solid, burger, 0.134, 0.108, 0.18, 0.27, 0.147);
    const raceNo = ['125', '250', '03', '04', '05', '06'][index];
    sticker(solid, label(raceNo, '#18191a', '', 210), 0.519, 0.279, 0.112, 0.118, 0.129, 0.09);
    for (let i = 0; i < 3; i++) box(solid, ink, 0.43 + i * 0.016, 0.272, 0.113, 0.006, 0.064, 0.009, 0.093);
    for (let z of [-0.082, 0.082]) {
      bar(solid, ink, 0.49, 0.335, 0.42, 0.46, 0.009, z, 0.31 * Math.sign(z));
      bar(solid, ink, 0.42, 0.46, 0.236, 0.21, 0.008, 0.29 * Math.sign(z), z);
    }
    for (let i = 0; i < 9; i++)
      box(solid, ink, -0.47 + i * 0.037, tail - 0.056 - i * 0.007, 0.011, 0.016, 0.013, 0.204, -0.17);
    if (index === 1 || index === 4) {
      panel(
        solid,
        frame,
        [
          [0.11, -0.234],
          [0.264, -0.179],
          [0.326, 0.035],
          [0.287, -0.214],
        ],
        0.178
      );
      box(solid, black, 0.08, -0.286, 0, 0.43, 0.036, 0.23);
    } else if (index === 3 || index === 5) {
      panel(
        solid,
        color,
        [
          [0.288, 0.226],
          [0.54, 0.305],
          [0.38, -0.08],
          [0.156, -0.11],
        ],
        0.221
      );
      bar(solid, black, -0.55, 0.184, -0.84, 0.42, 0.032, -0.089);
    } else if (index === 2) {
      box(solid, 0x8e1d10, -0.654, 0.43, 0, 0.397, 0.252, 0.343);
      sticker(solid, burger, -0.654, 0.432, 0.179, 0.31, 0.183);
    }

    bar(solid, ink, 0.38, 0.15, 0.43, 0.39, 0.047, 0);
    panel(
      solid,
      color,
      [
        [0.424, 0.091],
        [0.53, 0.17],
        [0.806, 0.167],
        [0.951, 0.119],
        [0.742, 0.126],
        [0.5, 0.105],
      ],
      0.154
    );
    panel(
      solid,
      white,
      [
        [0.49, 0.165],
        [0.46, 0.384],
        [0.567, 0.404],
        [0.578, 0.206],
      ],
      0.165
    );
    bar(solid, steel, -0.12, -0.188, -0.065, -0.188, 0.022, 0.19, 0.19);
    const shock = group(g),
      arms = [],
      forks = [];
    for (let side of [-1, 1]) {
      const z = side * 0.095;
      arms.push(mesh(g, geo.rod, steel, 0, 0, z));
      forks.push([mesh(g, geo.rod, steel, 0, 0, z), mesh(g, geo.rod, gold, 0, 0, z)]);
    }
    const chain = [0, 1].map(() => mesh(g, geo.rod, ink, 0, 0, 0));
    for (let i = 0; i < 10; i++) mesh(shock, geo.rod, i % 2 ? black : gold, 0, -0.45 + i * 0.1, 0, 1, 0.1, 1);
    batch(solid);
    batch(shock);
    function update(z0, z1, a0, a1) {
      const rear = P.axle(b, 0, z0),
        front = P.axle(b, 1, z1);
      for (const [i, pos] of [rear, front].entries()) {
        wheels[i].position.set(pos.x, pos.y, 0);
        wheels[i].rotation.z = i ? a1 : a0;
        const z = i ? 0.098 : -0.098;
        link(arms[i], rear, { x: -0.14, y: -0.12 }, 0.036, z);
        link(forks[i][0], front, { x: 0.46, y: 0.325 }, 0.025, z);
        link(
          forks[i][1],
          { x: (front.x + 0.46) * 0.5, y: (front.y + 0.325) * 0.5 },
          { x: 0.46, y: 0.325 },
          0.037,
          z
        );
        link(
          chain[i],
          { x: rear.x, y: rear.y + (i ? 0.08 : -0.08) },
          { x: -0.13, y: i ? -0.11 : -0.185 },
          0.007,
          0.142
        );
      }
      link(shock, { x: (rear.x - 0.14) / 2, y: (rear.y - 0.12) / 2 }, { x: -0.27, y: 0.135 }, 0.043, 0.029);
    }
    update(0, 0, 0, 0);
    return { g, update };
  }

  function rider(p, index) {
    const g = group(p),
      r = riders[index],
      color = r.color,
      ted = index === 3;
    const head = group(g),
      body = group(g),
      arms = [],
      tail = [];
    const size = ted ? 0.245 : 0.21;
    ball(head, black, 0, 0.012, 0, size * 1.1, size * 1.16, size);
    ball(head, color, 0, 0.081, 0, size * 1.14, size * 0.89, size * 1.06);
    for (const side of [-1, 1]) {
      ball(head, ink, side * size * 0.87, -0.01, 0.089, 0.057, 0.13, 0.108);
      disk(head, steel, side * size * 0.92, 0.006, 0.19, 0.021, 0.024);
    }
    box(head, ink, 0.02, -size * 0.74, 0.21, 0.297, 0.054, 0.057);
    box(head, color, 0.02, -size * 0.79, 0.228, 0.305, 0.041, 0.04);
    box(head, ink, 0.03, size * 0.64, 0.116, size * 2.45, 0.036, 0.31, 0.056);
    if (ted)
      for (let v of [-1, 1]) {
        const ear = mesh(head, geo.rod, ink, v * 0.144, 0.204, 0, 0.059, 0.164, 0.065);
        ear.rotation.z = v * -0.32;
        ball(head, ink, v * 0.17, 0.287, 0, 0.038, 0.049, 0.043);
      }
    if (!maps.has(r.id)) {
      const map = loader.load('../assets/cast/' + r.id + '.webp');
      map.colorSpace = T.SRGBColorSpace;
      maps.set(r.id, new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02 }));
    }
    sticker(head, maps.get(r.id), 0.009, 0.005, size * 1.119, size * (index === 1 ? 1.45 : 1.72), size * 1.78);
    if (!ted) {
      box(head, color, 0.015, -size * 0.86, 0.119, 0.316, 0.05, 0.205);
      box(head, ink, 0.022, -size * 0.855, 0.228, 0.138, 0.024, 0.008);
    }
    ball(body, black, 0, 0, 0, 0.176, 0.31, 0.14);
    ball(body, color, 0, 0.103, 0.012, 0.206, 0.202, 0.143);
    box(body, black, 0, -0.065, 0, 0.34, 0.09, 0.246);
    ball(body, ink, 0, 0.25, 0, 0.107, 0.096, 0.113);
    ball(body, ink, 0, -0.24, 0, 0.17, 0.13, 0.143);
    for (const side of [-1, 1]) {
      box(body, white, side * 0.137, 0.083, 0.1, 0.017, 0.207, 0.034, side * -0.18);
      box(body, color, side * 0.115, -0.128, 0.102, 0.035, 0.095, 0.035, side * 0.2);
    }
    sticker(body, index === 0 ? burger : label(['', 'D', 'L', '★'][index]), 0, 0.111, 0.165, 0.3, 0.155);
    sticker(body, label('0' + (index + 1), 'white', '', 200), 0, -0.063, 0.156, 0.114, 0.074);
    if (ted)
      for (let i = 0; i < 9; i++) tail.push(ball(g, i % 3 === 0 ? ink : 0x555762, 0, 0, 0, 0.047, 0.057, 0.049));
    for (let i = 0; i < 2; i++) {
      const side = [];
      for (let j = 0; j < 4; j++) {
        const limb = group(g),
          r = [0.08, 0.069, 0.094, 0.079][j];
        mesh(limb, geo.rod, j === 0 || j === 3 ? color : black, 0, 0, 0, r, 1, r);
        mesh(limb, geo.rod, j === 2 ? color : white, 0, 0.14, 0, r * 1.024, 0.093, r * 1.024);
        mesh(limb, geo.rod, ink, 0, -0.362, 0, r * 1.068, 0.206, r * 1.068);
        side.push([
          limb,
          ball(g, j === 1 && ted ? 0x858584 : j === 2 ? color : black, 0, 0, 0, j === 3 ? 0.128 : r, r, r),
        ]);
      }
      arms.push(side);
    }
    batch(body);
    batch(head);
    function set(pts, time, stand = 0, celebrate = 0, rag = false) {
      const [hip, sh, h] = pts;
      const angle = Math.atan2(hip.x - sh.x, sh.y - hip.y);
      body.position.set((hip.x + sh.x) * 0.5, (hip.y + sh.y) * 0.5, 0);
      body.rotation.z = angle;
      body.scale.setScalar(ted ? 0.86 : 1);
      head.position.set(h.x, h.y, 0);
      head.rotation.z = rag ? angle : angle * 0.5 + (index === 2 ? 0.014 : 0.038) * Math.sin(time * 3);
      if (ted)
        tail.forEach((o, i) =>
          o.position.set(
            hip.x - 0.08 - i * 0.042,
            hip.y - 0.04 + 0.008 * i * i + 0.066 * Math.sin(time * 6 + i * 0.37),
            0.067
          )
        );
      for (let i = 0; i < 2; i++) {
        const z = i ? 0.18 : -0.18,
          n = 3 + 4 * i;
        const arr = [sh, pts[n], pts[n + 1], hip, pts[n + 2], pts[n + 3]];
        if (celebrate && !rag && (i || index === 1)) {
          const amp = [0.17, 0.32, 0.065, 0.24][index] * celebrate;
          arr[1] = { x: sh.x - 0.19, y: sh.y + amp };
          arr[2] = { x: sh.x - 0.16 + amp * Math.sin(time * 15), y: sh.y + 0.45 + amp * 0.65 };
        }
        for (let j = 0; j < 4; j++) {
          const off = j > 1 ? j + 1 : j,
            a = arr[off],
            b = arr[off + 1],
            [limb, tip] = arms[i][j];
          const Z = z * (j < 2 ? 1.35 : 0.98) * (1 - stand * 0.85);
          link(limb, a, b, 1, Z);
          tip.position.set(b.x + (j === 3 ? 0.043 : 0), b.y, Z);
          tip.rotation.z = rag ? angle : 0;
        }
      }
    }
    return { g, set };
  }
  function actor(parent, who, bike, paint) {
    const g = group(parent),
      moto = motorcycle(g, bike, paint),
      driver = rider(g, who);
    const boxFall = group(g);
    if (!who) {
      box(boxFall, 0xbd702c, 0, 0, 0.44, 0.88, 0.41, 0.38);
      box(boxFall, 0xe2913e, 0, 0.2, 0.46, 0.95, 0.054, 0.42);
      sticker(boxFall, burger, 0, 0, 0.666, 0.54, 0.28);
    }
    boxFall.visible = false;
    function update(s, time) {
      const b = moto.g,
        cx = P.com(s);
      b.position.set(s.x - cx * Math.cos(s.a), s.y - cx * Math.sin(s.a), 0);
      b.rotation.z = s.a;
      const [r, f] = s.wheels;
      moto.update(r.travel, f.travel, r.angle, f.angle);
      const pts = s.doll ? s.doll.pts : P.skeleton(P.pose(s));
      driver.set(pts, time, 0, s.finished ? 1 : 0, !!s.doll);
      if (s.doll && who === 3 && s.fall > 0.6) driver.g.position.x = 0.022 * Math.sin(time * 52);
      else driver.g.position.x = 0;
      boxFall.visible = !!s.doll && !who && s.fall > 0.38;
      if (boxFall.visible) boxFall.position.set(pts[0].x, pts[0].y - 0.07, 0);
    }
    return { g, moto, driver, update };
  }
  const shop = group(scene),
    course = group(scene),
    player = group(scene),
    props = group(shop);
  const pad = group(props);
  function floorShade(g, x, y, z, w, h) {
    const o = sticker(g, shadow, x, y, z, w, h);
    o.rotation.x = -PI * 0.5;
    return o;
  }
  floorShade(pad, 0, -0.002, 0, 3.2, 1.65);
  floorShade(pad, -1.18, 0.002, -0.26, 1.28, 0.98);
  floorShade(pad, 0, 0.098, 0, 2.6, 0.99);
  box(pad, ink, 0, 0.035, 0, 2.52, 0.07, 0.93);
  box(pad, black, 0, 0.082, 0, 2.49, 0.03, 0.88);
  box(pad, orange, 0, 0.059, 0.467, 2.48, 0.026, 0.02);
  for (let i = -1; i <= 1; i += 2) {
    box(pad, steel, i * 1.22, 0.052, 0, 0.062, 0.108, 0.939);
    for (let j of [-1, 1]) bar(pad, orange, -0.265, 0.115, 0.265, 0.584, 0.034, 0.163 * j, 0.163 * j);
    bar(pad, orange, 0.265, 0.115, -0.265, 0.584, 0.034, i * 0.165);
    box(pad, steel, 0, 0.35, i * 0.173, 0.073, 0.069, 0.027);
    sticker(pad, stripes, i * 0.994, 0.051, 0.48, 0.382, 0.064);
  }
  box(pad, black, 0, 0.592, 0, 0.63, 0.07, 0.441);
  box(pad, orange, 0, 0.57, 0.228, 0.61, 0.05, 0.021);
  sticker(pad, label('TRIALS  //  MX', '#eee', '#202226', 98), 0, 0.329, 0.186, 0.341, 0.119);
  batch(pad);
  const fan = group(shop),
    wrench = group(shop),
    crew = group(shop);
  for (let i = 0; i < 5; i++) {
    const a = i * PI * 0.4;
    box(fan, ink, 0.14 * Math.cos(a), 0.14 * Math.sin(a), 0, 0.208, 0.072, 0.02, a + 0.26);
  }
  ring(fan, steel, 0, 0, 0, 0.258, 0.018);
  disk(fan, black, 0, 0, 0, 0.042, 0.04);
  for (let i = 0; i < 2; i++) {
    const worker = group(crew);
    worker.scale.setScalar(0.385);
    ball(worker, ink, 0, 0.95, 0, 0.169, 0.32, 0.123);
    ball(worker, black, 0, 1.31, 0, 0.12, 0.16, 0.131);
    box(worker, orange, 0, 1.4, 0, 0.284, 0.074, 0.255);
    box(worker, steel, 0, 1.313, 0.12, 0.191, 0.059, 0.056);
    box(worker, orange, 0, 1.036, 0.11, 0.246, 0.035, 0.024);
    for (let j of [-1, 1]) {
      bar(worker, black, j * 0.06, 0.74, j * 0.107, 0, 0.065);
      box(worker, ink, j * 0.099, 0.03, 0, 0.188, 0.09, 0.164);
      bar(worker, ink, 0, 1.08, j * 0.226, 0.774, 0.061);
    }
  }
  box(crew, ink, 0.134, 0.15, 0.125, 0.61, 0.27, 0.2);
  box(crew, steel, 0.134, 0.302, 0.125, 0.66, 0.045, 0.24);
  for (let i = 0; i < 3; i++) box(crew, 0xac451b, 0.134, 0.07 + i * 0.08, 0.229, 0.69, 0.058, 0.014);
  const kitten = group(wrench);
  ball(kitten, ink, 0, 0.119, 0, 0.18, 0.132, 0.1);
  ball(kitten, ink, 0.12, 0.254, 0, 0.125, 0.132, 0.11);
  for (let i of [-1, 1]) {
    ball(kitten, ink, 0.12 + i * 0.08, 0.363, 0, 0.041, 0.073, 0.043);
    ball(kitten, gold, 0.12 + i * 0.052, 0.268, 0.112, 0.016, 0.012, 0.009);
  }
  const tool = group(wrench, 0.32, 0.057, 0);
  bar(tool, steel, -0.11, 0, 0.11, 0, 0.017);
  ring(tool, steel, 0.119, 0, 0, 0.044, 0.012);
  const sparkMaterial = new T.MeshBasicMaterial({ color: 0xffb342 });
  const sparks = Array.from({ length: 36 }, () => box(shop, sparkMaterial, 0, 0, 0, 0.008, 0.025, 0.008));
  const groundShadow = floorShade(scene, 0, 0, 0, 2.83, 0.77);
  let hero,
    identity = '',
    ghost = null,
    zoom = 0,
    walk = 0,
    track,
    camX = 0,
    camY = 0,
    quality = 1,
    moving = [],
    markers = [],
    anim = [],
    finishBits = [];
  const backdrop = document.querySelector('#backdrop');
  function viewport(w, x, y, tilt = 0, off = 0) {
    const aspect = innerWidth / innerHeight,
      h = w / aspect;
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.position.set(x + off, y + tilt, 20);
    camera.lookAt(x, y, 0);
    camera.updateProjectionMatrix();
  }
  function resize(q = quality) {
    quality = q;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 1 ? 1.65 : 1) * quality);
    renderer.setSize(innerWidth, innerHeight, false);
  }
  resize();
  window.addEventListener('resize', () => resize());
  function choose(who, bike, paint) {
    const id = [who, bike, paint].join('/');
    if (id !== identity) {
      if (identity[0] !== id[0]) walk = 1;
      identity = id;
      clear(player);
      hero = actor(player, who, bike, paint);
      ghost = null;
    }
  }
  function garage(time, delta, mode, who, bike, paint, mount = 0) {
    if (course.visible || !shop.visible) {
      backdrop.style.backgroundImage = 'url(art/garage.webp)';
      backdrop.style.backgroundPosition = 'center';
    }
    groundShadow.visible = false;
    shop.visible = true;
    course.visible = false;
    choose(who, bike, paint);
    if (ghost) ghost.g.visible = false;
    const aspect = innerWidth / innerHeight,
      tall = aspect < 1.08,
      small = aspect < 0.7;
    zoom += ((mode === 'garage' ? 1 : 0) - zoom) * Math.min(1, delta * 5);
    const compact = small && ['garage', 'rider', 'options'].includes(mode);
    const w = tall ? (small ? 3.52 : 5) : Math.max(4.52, aspect * 2.69) - zoom * 0.56,
      h = w / aspect;
    const x = tall ? -w * (small ? 0.049 : 0.188) : -w * 0.189;
    const y = h * (small ? (compact ? -0.185 : 0.065) : tall ? 0.21 : 0.302);
    viewport(w, x, y, 3.05);
    const turn = -0.33 + 0.045 * Math.sin(time * 0.7) - zoom * 0.16;
    pad.rotation.y = turn;
    const b = hero.moto.g;
    b.position.set(0, 0.91 + 0.0025 * Math.sin(time * 29), 0);
    b.rotation.set(0, turn, 0);
    hero.moto.update(0, 0, 0, 0);
    const d = hero.driver;
    d.g.visible = mode !== 'garage' && mode !== 'options';
    walk = Math.max(0, walk - delta * 1.28);
    const shift = -1.207 - 0.63 * walk - 0.46 * zoom;
    crew.visible = !small;
    fan.visible = !small;
    d.g.position.set(
      shift * (1 - mount),
      0.007 + 0.901 * mount + 0.16 * Math.sin(PI * mount),
      -0.29 + 0.26 * mount
    );
    d.g.rotation.y = turn * mount + 0.12;
    d.g.scale.setScalar(0.98);
    const bob = Math.sin(time * 2.7) * 0.012,
      step = walk * Math.sin(time * 19) * 0.18;
    const standing = [
      [0, 0.815],
      [0.013, 1.302 + bob],
      [0.015, 1.602 + bob],
      [-0.28, 1.059],
      [-0.156, 0.851],
      [-0.129, 0.467 + step],
      [-0.184, 0.093 + Math.max(0, step)],
      [0.31, 1.081],
      [0.205, 0.822],
      [0.114, 0.466 - step],
      [0.163, 0.093 + Math.max(0, -step)],
    ];
    const seated = P.skeleton(P.pose({ x: 0, y: 0, a: 0, lean: 0, bike: bikes[bike] }));
    d.set(
      standing.map(([x, y], i) => ({
        x: x * (1 - mount) + seated[i].x * mount,
        y: y * (1 - mount) + seated[i].y * mount,
      })),
      time,
      1 - mount
    );
    fan.position.set(x - 0.063 * w, y + 0.038 * h, -3.5);
    fan.rotation.z = time * 2.3;
    fan.scale.setScalar(0.37);
    crew.position.set(x + 0.382 * w, -0.109, -4.4);
    crew.children.forEach((o, i) => {
      o.position.x = i * 0.273 + Math.sin(time * 0.37 + i) * 0.078;
      o.rotation.z = 0.09 * Math.sin(time * 2 + i);
    });
    wrench.position.set(0.955, 0.07, 0.45);
    wrench.visible = who !== 3 && time % 19 > 11;
    tool.rotation.z = Math.abs(Math.sin(time * 5)) * 1.3;
    kitten.rotation.z = 0.1 * Math.sin(time * 10);
    sparks.forEach((o, i) => {
      const f = (time * 1.28 + i * 0.071) % 1;
      o.visible = !small && time % 4.6 < 2.15 && f < 0.88;
      o.position.set(
        x + w * 0.37 + Math.cos(i * 7) * 0.28 * f,
        0.29 + Math.sin(i * 17) * 0.26 * f - 0.51 * f * f,
        -4.05
      );
      o.rotation.z = Math.cos(i * 7) * 0.78;
    });
    renderer.render(scene, camera);
  }

  const colors = {
    w: 0x99603a,
    k: 0xc28b51,
    s: 0x58616e,
    c: 0x676965,
    r: 0x595459,
    l: 0x38516b,
    p: 0xda5e1b,
    o: 0xbe307e,
    v: 0x92582a,
    t: 0x24262a,
    i: 0xa7dce7,
    b: 0x373b41,
    h: 0x1e6876,
  };
  function section(part, world) {
    const g = group(course),
      { x, y, X, Y, type: k } = part,
      len = Math.hypot(X - x, Y - y),
      loop = k === 'l',
      move = 'hpvo'.includes(k);
    const depth = loop ? 0.64 : 1.06,
      z = depth / 2,
      light = world === 7 ? 0x1aeaff : world === 6 ? 0xfc4399 : gold;
    const update = (s) => {
      g.position.set((s.x + s.X) * 0.5, (s.y + s.Y) * 0.5, 0);
      g.rotation.z = Math.atan2(s.Y - s.y, s.X - s.x);
    };
    update(part);
    box(g, colors[k], 0, -0.126, 0, len + 0.008, 0.25, depth);
    box(g, k === 'i' ? white : steel, 0, -0.024, 0, len + 0.012, 0.049, depth + 0.022);
    box(g, world > 5 || move || loop ? light : 0xaaa69a, 0, -0.077, z + 0.012, len, 0.038, 0.022);
    if (!loop) {
      const wood = k === 'k' || k === 'w';
      if (k === 'c' || k === 'r' || k === 'k') {
        const thick = k === 'k' ? 1.18 : world === 6 ? 6 : 2.3;
        box(
          g,
          k === 'k' ? 0x885331 : world === 6 ? ink : 0x3e4349,
          0,
          -thick / 2 - 0.24,
          0,
          len,
          thick,
          depth - 0.066
        );
        for (let i = -len / 2 + 0.12; i < len / 2; i += 1.5) {
          box(g, k === 'k' ? 0xce9453 : ink, i, -thick / 2 - 0.24, z - 0.03, 0.068, thick, 0.066);
          if (k === 'k') bar(g, 0xc38752, i, -0.29, Math.min(i + 1.4, len / 2), -1.4, 0.065, z);
          if (world === 6)
            for (let j = 0; j < 4; j++)
              box(g, j % 3 === 0 ? 0xe9ac5a : 0x27374b, i + 0.37, -1.1 - j, z - 0.03, 0.59, 0.4, 0.038);
        }
      } else {
        box(g, ink, 0, -0.458, 0, len, 0.082, depth - 0.045);
        for (let i = -len / 2; i < len / 2 - 0.1; i += 0.72) {
          if (k === 't' || k === 'b') ring(g, black, i + 0.32, -0.39, 0, 0.284, 0.092);
          else bar(g, wood ? 0x865437 : steel, i, -0.211, Math.min(i + 0.7, len / 2), -0.474, 0.035, z - 0.05);
        }
        if (!move)
          for (const sign of [-1, 1]) {
            const u = sign * len * 0.354;
            box(g, ink, u, -1.92, -0.19, 0.192, 3.02, 0.23);
            if (world === 3 && wood) {
              box(g, 0x6e4123, u, 0.4, -0.44, 0.104, 1.24, 0.1);
              bar(g, 0x51402f, u, 0.95, 0, 0.72, 0.029, -0.45);
            }
          }
      }
      for (let i = -len / 2 + 0.2; i < len / 2; i += wood ? 0.45 : 1.13) {
        disk(g, white, i, -0.165, z + 0.008, 0.024, 0.028);
        if (wood || k === 'b') box(g, wood ? 0x61402a : black, i, 0.003, 0, 0.024, 0.009, depth);
        if (k === 's' || move) box(g, ink, i, -0.159, z, 0.055, 0.17, 0.028);
      }
      if (len > 1.4) {
        sticker(g, stripes, len / 2 - 0.54, -0.166, z + 0.027, 0.95, 0.149);
        if (k === 'o') {
          disk(g, ink, 0, 0, z + 0.07, 0.26, 0.14);
          disk(g, gold, 0, 0, z + 0.15, 0.14, 0.04);
        } else if (Y - y > 0.7 || move) {
          box(g, black, -len * 0.34, 0.57, -0.64, 0.054, 1.36, 0.06);
          sticker(
            g,
            label('❯❯', '#ffb520', '#151719', 211),
            -len * 0.34,
            1.1,
            -0.58,
            0.756,
            0.457,
            -g.rotation.z
          );
        }
      }
      batch(g);
    }
    if (move) moving.push((t) => update(P.platform(part, t)));
    return g;
  }
  function marker(p, i, finish = false) {
    const g = group(course, p.x, p.y, -0.82);
    box(g, ink, 0, 1.42, 0, 0.117, 2.84, 0.126);
    for (let j = 0; j < 6; j++) box(g, finish ? white : orange, 0, 0.21 + j * 0.45, 0, 0.126, 0.144, 0.134);
    const face = sticker(
      g,
      label(finish ? 'ZIEL' : i ? 'CP ' + i : 'START', '#fff', '#1b1d22', 137),
      0.444,
      2.34,
      0.018,
      1.1,
      0.554
    );
    sticker(g, checker, 0.444, 2.712, 0.018, 1.1, 0.193);
    const bulb = ball(g, orange, 0, 2.929, 0, 0.105, 0.105, 0.105);
    if (!finish) markers.push({ bulb, i, face });
    else {
      box(g, black, 0, 3.18, 1.11, 0.27, 0.237, 2.42);
      sticker(g, checker, 0, 3.18, 2.34, 0.44, 0.259);
      const theme = [orange, gold, 0xe3bd51, 0xe52d2d, 0x45b4eb, 0xa8dc21, 0xff329a, 0x04e8ff][track.world];
      const number = track.world * 6 + track.level + 1;
      const gantry = group(g, 2.4, 0, -1.4);
      for (let j = 0; j < 2 + track.level; j++) {
        const h = 1.1 + 0.26 * ((j + track.level) % 3);
        box(gantry, j % 2 ? ink : theme, j * 0.33, h / 2, 0, 0.195, h, 0.37);
      }
      sticker(
        gantry,
        label('MX  /  ' + String(number).padStart(2, '0'), '#ffffff', '#191a1c', 123),
        0.51,
        2.16,
        0.05,
        2.12,
        0.7
      );
      sticker(gantry, checker, 0.51, 1.78, 0.05, 2.13, 0.18);
      for (let j = 0; j < 36 + track.level * 6; j++)
        finishBits.push(box(g, [theme, white, gold, theme][j % 4], 0, 0, 0, 0.072, 0.148, 0.022));
    }
  }
  function scenery(t) {
    const w = t.world,
      props = group(course);
    for (let x = 4; x < t.end.x; x += 13) {
      const g = group(props, x, -1.36, -3.2);
      const n = Math.floor(x / 13);
      g.scale.setScalar(0.67 + 0.17 * Math.cos(n * 9 + t.level));
      if (w === 0 || w === 1) {
        for (let j = 0; j < 3; j++) {
          if (w === 0) {
            ring(g, black, 0.33 * j, 0.39, 0, 0.463, 0.108);
            box(g, 0xb37843, 1.64 + 0.79 * j, 0.397, 0, 0.76, 0.76, 0.71);
          } else {
            box(g, [0xa23227, 0x345976, 0x9f6c1d][j], 0, 0.386 + 0.732 * j, 0, 2.67, 0.49, 0.96);
            box(g, ink, 0.053, 0.676 + 0.732 * j, 0, 1.68, 0.34, 0.86);
            for (let sign of [-1, 1]) disk(g, black, sign * 0.86, 0.166 + 0.732 * j, 0.47, 0.285, 0.16);
          }
        }
      } else if (w === 2 || w === 4) {
        box(g, 0x8d3926, 0, 1, 0, 4, 2, 2);
        for (let j = 0; j < 18; j++) box(g, 0x65281d, j * 0.22 - 1.9, 1, 1, 0.07, 1.91, 0.1);
        if (w === 2) for (let j = 0; j < 3; j++) ring(g, 0x75767a, j * 1.33 - 1.33, 2.63, 0.2, 0.53, 0.114);
      } else if (w === 3) {
        for (let j = 0; j < 5; j++) {
          const x = j * 0.8,
            h = 2.2 + 1.2 * Math.sin(n + j * 31);
          box(g, 0x563921, x, 0, 0, 0.142, 3, 0.187);
          geo.cone ??= new T.ConeGeometry(0.89, 1, 9);
          mesh(g, geo.cone, 0x183831, x, h * 0.48, 0, 0.92, h, 0.92);
        }
      } else if (w === 5) {
        for (let j = 0; j < 5; j++)
          ball(
            g,
            [0xd88b31, 0x84b139, 0x652e15, 0xf5c12e, 0xe89d3f][j],
            0,
            0.513 + j * 0.289,
            0,
            1.69,
            j === 4 ? 0.526 : 0.231,
            1
          );
        box(g, steel, 0, 0, 0, 4, 0.21, 2);
      } else {
        box(g, ink, 0, 1.23, 0, 3, 2.45, 1);
        for (let j = 0; j < 6; j++) box(g, steel, 0, j * 0.178 + 0.93, 0.53, 2.61, 0.084, 0.1);
        sticker(
          g,
          label(n % 2 ? 'MX  //  0' + (t.level + 1) : '❯❯❯', w === 6 ? '#ff4c9a' : '#00fbff', '#191622', 175),
          0,
          2.98,
          0.52,
          3.2,
          1.024
        );
      }
      if ((w === 1 || w === 2 || w === 4) && n % 2 === 0) {
        const crane = group(course, x, 6.5, -3.6);
        bar(crane, black, 0, 0, 0, -3, 0.041);
        box(crane, gold, 0, -3.2, 0, 0.85, 0.384, 0.65);
        anim.push((time) => (crane.rotation.z = 0.38 * Math.sin(time * 0.92 + n)));
      }
    }
    batch(props);
  }
  function start(t, who, bike, paint, best) {
    track = t;
    clear(course);
    clear(player);
    identity = '';
    choose(who, bike, paint);
    shop.visible = false;
    course.visible = true;
    moving = [];
    markers = [];
    finishBits = [];
    anim = [];
    backdrop.style.backgroundImage = 'url(art/' + track.world + '.webp)';
    if (best) {
      ghost = actor(player, best.who, best.bike, 0x46d9e4);
      const cache = new Map();
      ghost.g.traverse((o) => {
        if (o.isMesh) {
          if (!cache.has(o.material)) {
            const m = o.material.clone();
            m.transparent = true;
            m.opacity = 0.275;
            m.depthWrite = false;
            cache.set(o.material, m);
          }
          o.material = cache.get(o.material);
          o.renderOrder = -1;
        }
      });
      ghost.g.position.z = -0.39;
      ghost.g.userData.dispose = () => cache.forEach((m) => m.dispose());
    }
    const loops = group(course);
    for (const part of t.parts) {
      const seg = section(part, t.world);
      if (part.type === 'l') loops.add(seg);
    }
    batch(loops);
    t.cps.forEach((p, i) => marker(p, i));
    marker(t.end, -1, true);
    scenery(t);
    camX = t.cps[0].x + 2.2;
    camY = t.cps[0].y + 1.25;
  }
  function race(s, time, dt, other, celebrate = 0, snap = false) {
    hero.update(s, time);
    groundShadow.visible = false;
    if (!s.wreck) {
      const road = track.parts.find((k) => k.type !== 'l' && s.x >= k.x && s.x < k.X);
      if (road && road.type !== 'o') {
        const p = P.platform(road, s.time),
          slope = (p.Y - p.y) / (p.X - p.x),
          y = p.y + (s.x - p.x) * slope;
        groundShadow.visible = s.y > y && s.y - y < 1.9;
        groundShadow.position.set(s.x, y + 0.012, 0);
        groundShadow.rotation.set(-PI * 0.5, 0, Math.atan(slope), 'ZXY');
      }
    }
    if (ghost) {
      ghost.g.visible = !!other;
      if (other) ghost.update(other, time);
    }
    for (const fn of moving) fn(s.time);
    for (const fn of anim) fn(time);
    for (const { bulb, i } of markers) bulb.material = mat(i <= s.cp ? 0x36fa73 : orange);
    finishBits.forEach((o, j) => {
      o.visible = !!celebrate;
      if (o.visible) {
        const a = j * 7 + track.world * 6 + track.level;
        const v = celebrate * (1 + (j % 5) * 0.17);
        o.position.set(Math.cos(a) * v * 2.6, 1.3 + v * (5 + (j % 3)) - v * v * 3, 1 + Math.sin(a));
        o.rotation.z = a + v * 9;
      }
    });
    const aspect = innerWidth / innerHeight;
    const target = s.wreck && s.doll ? s.doll.pts[1] : s;
    const wide = aspect > 1 ? Math.max(10.8, aspect * 6.1) : 8.56;
    const closeLoop = track.loops?.find((l) => Math.abs(s.x - l.x) < l.r + 4);
    const width =
      (wide + Math.min(4, Math.hypot(s.vx, s.vy) * 0.22)) * (celebrate ? 0.83 : closeLoop ? 1.29 : 1);
    const lead = celebrate ? 0.1 : closeLoop ? 0 : Math.min(0.204 * width, 1.49 + Math.max(-5, s.vx) * 0.113);
    const k = snap ? 1 : 1 - Math.exp(-dt * 10);
    camX += (target.x + lead - camX) * k;
    camY += (target.y + 0.81 - camY) * k;
    viewport(width, camX, camY, 2.44);
    backdrop.style.backgroundPosition = 9 + P.clamp(s.x / track.end.x, 0, 1) * 82 + '% 53%';
    renderer.render(scene, camera);
  }
  window.TrialView = { garage, start, race, resize };
})();

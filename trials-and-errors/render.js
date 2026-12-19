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
      maps.set(
        key,
        new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: T.DoubleSide })
      );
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
    // Open shells leave the full cut-out visible. UVs keep the original aspect;
    // the edges wrap around the temples rather than projecting across the visor.
    const martin = index === 0,
      diana = index === 1,
      lara = index === 2;
    const hair = diana ? 0x251921 : lara ? 0x633119 : martin ? 0x522c18 : 0x595556;
    const width = [0.52, 0.424, 0.484, 0.625][index],
      height = width / [1, 475 / 711, 1200 / 1350, 346 / 361][index];
    const radius = width * 0.55,
      ears = [],
      locks = [];
    ball(head, hair, -0.024, 0.017, 0, radius, 0.285, 0.225);
    if (!ted) {
      ball(head, lara ? white : color, -0.042, 0.143, -0.025, radius * 1.13, diana ? 0.178 : 0.225, 0.251);
      ball(head, ink, -0.058, 0.178, 0.038, radius * 1.13, 0.121, 0.185);
      ball(head, color, -0.058, 0.219, 0.045, radius * 1.05, 0.129, 0.178);
      for (const side of [-1, 1]) {
        const x = side * radius - 0.03;
        disk(head, black, x, 0.064, 0.067, 0.086, 0.117);
        disk(head, lara ? white : color, x, 0.064, 0.132, 0.067, 0.023);
        disk(head, ink, x, 0.064, 0.15, 0.027, 0.018);
      }
    }
    if (martin) {
      ball(head, orange, -0.015, 0.279, 0.126, 0.246, 0.088, 0.108);
      box(head, white, -0.052, 0.356, 0.085, 0.115, 0.02, 0.19);
      ball(body, orange, -0.03, 0.207, 0, 0.283, 0.115, 0.182);
      ball(body, ink, -0.029, 0.23, 0, 0.265, 0.062, 0.182);
      disk(body, black, -0.185, 0.092, 0.147, 0.15, 0.066);
      sticker(body, burger, -0.185, 0.094, 0.184, 0.35, 0.193);
    } else if (diana) {
      panel(
        head,
        color,
        [
          [-0.49, 0.28],
          [-0.06, 0.327],
          [0.11, 0.304],
          [-0.245, 0.199],
        ],
        0.107
      );
      panel(
        head,
        white,
        [
          [-0.43, 0.277],
          [-0.09, 0.29],
          [-0.224, 0.25],
        ],
        0.015,
        0.079
      );
      ball(head, color, -0.26, 0.108, -0.018, 0.072, 0.071, 0.084);
      for (let i = 0; i < 7; i++)
        locks.push(ball(g, hair, 0, 0, 0, 0.105 - 0.007 * i, 0.073 - 0.004 * i, 0.069, -0.24));
      panel(
        body,
        color,
        [
          [-0.247, 0.19],
          [-0.117, 0.183],
          [-0.174, -0.138],
          [-0.227, -0.038],
        ],
        0.126
      );
    } else if (lara) {
      ball(head, hair, -0.214, 0.008, 0.035, 0.116, 0.269, 0.138, -0.25);
      ball(head, hair, -0.26, -0.144, 0.019, 0.091, 0.215, 0.098, -0.38);
      ball(head, white, -0.082, 0.243, 0.04, 0.254, 0.1, 0.196);
      box(head, color, -0.151, 0.303, 0.165, 0.166, 0.038, 0.071, -0.12);
      box(body, 0x12535e, -0.204, -0.138, 0.084, 0.203, 0.157, 0.163, -0.21);
      box(body, color, -0.206, -0.105, 0.172, 0.19, 0.044, 0.03, -0.21);
      for (let i = 0; i < 3; i++)
        box(body, steel, -0.251 + i * 0.045, -0.048, 0.112, 0.023, 0.106, 0.025, -0.21);
    } else {
      ball(head, hair, 0, -0.045, 0.06, 0.339, 0.231, 0.206);
      ball(head, 0x354737, -0.01, 0.195, -0.032, 0.273, 0.158, 0.2);
      for (const side of [-1, 1]) {
        const o = group(g);
        panel(
          o,
          ink,
          [
            [-0.109, -0.023],
            [0, 0.217],
            [0.101, 0],
          ],
          0.104
        );
        panel(
          o,
          0xd38c84,
          [
            [-0.068, 0.003],
            [0, 0.154],
            [0.056, 0.015],
          ],
          0.021,
          0.063
        );
        ears.push(o);
      }
      for (let i = 0; i < 14; i++)
        tail.push(ball(g, i % 4 < 2 ? 0x323338 : 0x99928b, 0, 0, 0, 0.064, 0.076, 0.064));
    }
    if (!maps.has(r.id)) {
      const map = loader.load('../assets/cast/' + r.id + '.webp');
      map.colorSpace = T.SRGBColorSpace;
      maps.set(r.id, new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04 }));
      const patch = new T.PlaneGeometry(1, 1, 18, 14),
        pos = patch.attributes.position;
      for (let j = 0; j < pos.count; j++) {
        const u = pos.getX(j),
          v = pos.getY(j);
        pos.setXYZ(j, u * width, v * height, 0.325 - 0.36 * u * u - 0.22 * v * v);
      }
      geo[r.id] = patch;
    }
    mesh(head, geo[r.id], maps.get(r.id), ted ? 0.008 : 0.002, ted ? 0.031 : 0.054, 0);
    if (ted) sticker(head, label('★', '#ffcf32', '', 237), 0, 0.311, 0.34, 0.218, 0.103);
    ball(body, ted ? 0x46494d : black, 0, 0, 0, martin ? 0.229 : 0.179, 0.308, 0.154);
    ball(body, ted ? 0x444f39 : color, 0, 0.1, 0.008, lara ? 0.235 : 0.205, 0.206, 0.153);
    box(body, black, 0, -0.078, 0, 0.343, 0.072, 0.257);
    ball(body, ink, 0, -0.228, 0, 0.166, 0.119, 0.138);
    for (const side of [-1, 1]) {
      box(body, ted ? gold : white, side * 0.132, 0.053, 0.109, 0.025, 0.191, 0.043, side * -0.22);
      ball(body, lara ? white : color, side * 0.157, 0.159, 0, martin ? 0.125 : 0.092, 0.104, 0.15);
    }
    if (!martin) sticker(body, label(['', 'D', 'L', '★'][index]), 0.005, 0.06, 0.173, 0.274, 0.142);
    const neck = mesh(g, geo.rod, ink, 0, 0, 0);
    const trophy = group(g);
    if (martin) sticker(trophy, burger, 0, 0, 0, 0.47, 0.252);
    if (lara) {
      disk(trophy, ink, 0, 0, 0, 0.071, 0.038);
      disk(trophy, color, 0, 0, 0.026, 0.053, 0.024);
    }
    for (let i = 0; i < 2; i++) {
      const side = [];
      for (let j = 0; j < 4; j++) {
        const limb = group(g),
          r = [0.082, 0.068, 0.099, 0.08][j] * (martin ? 1.17 : diana ? 0.86 : ted ? 0.92 : 1);
        mesh(limb, geo.rod, j === 0 || j === 3 ? color : black, 0, 0, 0, r, 1, r);
        mesh(limb, geo.rod, j === 2 ? color : white, 0, 0.14, 0, r * 1.024, 0.093, r * 1.024);
        mesh(limb, geo.rod, ink, 0, -0.362, 0, r * 1.068, 0.206, r * 1.068);
        side.push([
          limb,
          ball(
            g,
            j === 1 && ted ? 0x858584 : j === 2 ? color : black,
            0,
            0,
            0,
            j === 3 ? 0.128 : ted && j === 1 ? 0.105 : r,
            r,
            r
          ),
        ]);
      }
      arms.push(side);
    }
    batch(body);
    batch(head);
    function set(pts, time, stand = 0, celebrate = 0, rag = false, state = null) {
      const [hip, sh, h] = pts;
      const angle = Math.atan2(hip.x - sh.x, sh.y - hip.y);
      body.position.set((hip.x + sh.x) * 0.5, (hip.y + sh.y) * 0.5, 0);
      body.rotation.z = angle;
      body.scale.setScalar(ted ? 0.86 : 1);
      const tuck = diana && !stand && state ? state.gas * 0.062 : 0;
      const hx = h.x + tuck,
        hy = h.y + (ted ? -0.031 : 0.051) - tuck;
      head.position.set(hx, hy, 0.018);
      link(neck, sh, { x: hx, y: hy }, 0.108, -0.021);
      head.rotation.z = rag
        ? angle
        : angle * 0.36 + 0.03 * Math.sin(time * 3) + (lara && celebrate ? -0.29 : 0);
      head.rotation.y =
        stand * 0.012 +
        (1 - stand) * (lara ? 0.138 : 0.088) -
        (diana && state?.lastLanding && state.time - state.lastLanding < 0.34 ? 0.33 : 0);
      body.rotation.z -= tuck;
      const pitch = state?.a || 0;
      const trail = (o, x, y, z) =>
        o.position.set(
          hip.x + x * Math.cos(pitch) - y * Math.sin(pitch),
          hip.y + x * Math.sin(pitch) + y * Math.cos(pitch),
          z
        );
      tail.forEach((o, i) =>
        trail(
          o,
          -0.105 - i * 0.056,
          -0.008 +
            0.0035 * i * i +
            0.052 * Math.sin(time * 6 + i * 0.32) -
            (Math.min(0.23, Math.max(-0.23, (state?.w || 0) * 0.05)) * i) / 13,
          0.014
        )
      );
      ears.forEach((o, i) => {
        o.position.set(hx + (i ? 0.211 : -0.217), hy + 0.207, 0.078);
        o.rotation.z = (i ? -0.29 : 0.29) + (state?.air ? 0.63 : 0);
      });
      locks.forEach((o, i) =>
        o.position.set(
          hx - 0.258 - i * 0.057,
          hy + 0.105 - i * 0.034 - (0.081 * Math.sin(i * 0.59 + time * 5) * i) / 6 - stand * i * 0.049,
          -0.045
        )
      );
      trophy.visible = !!celebrate && !rag;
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
          if (j === 1 && i && trophy.visible) trophy.position.set(arr[2].x, arr[2].y, 0.364);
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
  // Earned decorations are attached to the rear subframe only.
  function ornament(moto, id) {
    if (!(id >= 0)) return;
    const g = group(moto, -0.755, 0.256, 0.086),
      colour = TrialData.paints[id];
    if (id === 0) {
      bar(g, steel, -0.165, 0.202, 0.085, 0, 0.031);
      ring(g, gold, -0.17, 0.203, 0, 0.068, 0.023);
    } else if (id === 1 || id === 6) {
      panel(
        g,
        colour,
        [
          [-0.263, 0.226],
          [0.112, 0.045],
          [-0.025, -0.023],
          [-0.27, 0.038],
          [-0.133, 0.095],
        ],
        0.066
      );
      bar(g, id === 1 ? orange : white, -0.14, 0.12, 0.053, 0.033, 0.014, 0.042);
    } else if (id === 2) {
      box(g, black, 0, 0, 0, 0.249, 0.07, 0.148);
      ball(g, gold, 0, 0.073, 0, 0.096, 0.12, 0.078);
    } else if (id === 3) {
      bar(g, steel, 0, 0, 0, 0.48, 0.016);
      panel(
        g,
        colour,
        [
          [0, 0.482],
          [-0.34, 0.398],
          [0, 0.31],
        ],
        0.035
      );
    } else if (id === 4) {
      ring(g, orange, 0, 0.096, 0, 0.135, 0.041);
      for (let j = 0; j < 4; j++)
        box(
          g,
          white,
          0.135 * Math.cos((j * PI) / 2),
          0.096 + 0.135 * Math.sin((j * PI) / 2),
          0.009,
          0.081,
          0.062,
          0.081,
          (j * PI) / 2
        );
    } else if (id === 5) {
      box(g, colour, -0.021, 0.111, 0, 0.327, 0.251, 0.29);
      box(g, white, -0.021, 0.236, 0, 0.34, 0.039, 0.32);
      sticker(g, burger, -0.021, 0.118, 0.156, 0.219, 0.113);
    } else {
      panel(
        g,
        gold,
        [
          [-0.14, 0],
          [-0.18, 0.197],
          [-0.071, 0.113],
          [0, 0.246],
          [0.077, 0.121],
          [0.17, 0.193],
          [0.132, 0],
        ],
        0.056
      );
    }
    batch(g);
  }
  let equipped = -1;
  // P.pose returns fresh points. Move only the torso in bike coordinates, then
  // solve both pairs of joints again with the original grips and foot pegs.
  function ridingPose(s) {
    const pose = P.pose(s),
      [rear, front] = s.wheels,
      c = P.cos(s.a),
      t = P.sin(s.a);
    const move = (p, forward, down) => {
      p.x += c * forward + t * down;
      p.y += t * forward - c * down;
    };
    // Travel gives small bumps a response too. The delayed impulse comes from
    // simulation ticks, so playing a recording never depends on the frame rate.
    const press = (wheel) =>
      Math.min(1, (wheel.compression || 0) + P.clamp((wheel.travel - 0.065) * 1.2, 0, 0.14));
    // At full lean the shoulders are already low. Keep the elbows clear of
    // the singularity where the shoulder would pass through the handlebar.
    const room = Math.min(1, 1.7 - 1.16 * s.lean * s.lean),
      r = press(rear),
      f = press(front) * room,
      trail = (front.follow || 0) * room;
    move(pose.hip, (0.09 - 0.27 * s.lean) * 0.32 * r, 0.108 * r + 0.045 * trail);
    move(pose.shoulder, -0.024 * r + 0.026 * f, 0.041 * r + 0.126 * f);
    move(pose.head, -0.026 * r - 0.046 * (f - trail), 0.037 * r + 0.061 * f + 0.071 * trail);
    return P.skeleton(pose);
  }
  function actor(parent, who, bike, paint, gear = equipped) {
    const g = group(parent),
      moto = motorcycle(g, bike, paint),
      driver = rider(g, who);
    ornament(moto.g, gear);
    const boxFall = group(g);
    if (!who) {
      box(boxFall, 0xbd702c, 0, 0, 0.44, 0.88, 0.41, 0.38);
      box(boxFall, 0xe2913e, 0, 0.2, 0.46, 0.95, 0.054, 0.42);
      sticker(boxFall, burger, 0, 0, 0.666, 0.54, 0.28);
    }
    boxFall.visible = false;
    function update(s) {
      const b = moto.g,
        cx = P.com(s);
      b.position.set(s.x - cx * Math.cos(s.a), s.y - cx * Math.sin(s.a), 0);
      b.rotation.z = s.a;
      const [r, f] = s.wheels;
      moto.update(r.travel, f.travel, r.angle, f.angle);
      const pts = s.doll ? s.doll.pts : ridingPose(s);
      const won = s.finished && (!s.track.target || s.stats[s.track.skill] > 0);
      driver.set(pts, s.time, 0, won ? 1 : 0, !!s.doll, s);
      if (s.doll && who === 3 && s.fall > 0.6) driver.g.position.x = 0.022 * Math.sin(s.time * 52);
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
    camWidth = 0,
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
    const id = [who, bike, paint, equipped].join('/');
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
    const x = tall ? -w * (small ? 0.049 : 0.188) : -w * (mode === 'rider' ? 0.212 : 0.189);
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
    const shift = (mode === 'rider' ? -1.245 : -1.32) - 0.63 * walk - 0.46 * zoom;
    crew.visible = !small;
    fan.visible = !small;
    d.g.position.set(
      shift * (1 - mount),
      0.007 + 0.901 * mount + 0.16 * Math.sin(PI * mount),
      -0.29 + 0.26 * mount
    );
    d.g.rotation.y = turn * mount + 0.044;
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
    n: 0xb2502b,
    q: 0x99603a,
    u: 0x9a7344,
    m: 0x823d1f,
    a: 0xf0f1ff,
    d: 0x2a7984,
    z: 0x212630,
    j: 0x7a4dba,
  };
  // Structures live in deck coordinates. A moving roof, its golden lane and the
  // collision segment therefore have the same rotation and time origin.
  function structure(g, part, w, len, z) {
    const k = part.type,
      L = len / 2,
      sign = part.idx % 2 ? 1 : -1;
    const rail = (c, y, h, d = 0.99) => box(g, c, 0, y, 0, len, h, d);
    const stripe = (c, y, h) => box(g, c, 0, y, z + 0.023, len, h, 0.034);
    const lamp = (x, y, c) => disk(g, c, x, y, z + 0.021, 0.071, 0.027);
    if (part.lane === 1) {
      rail(0x232932, -0.285, 0.12);
      stripe(0x48f7e0, -0.244, 0.056);
      if (part.star || part.idx === track.forks[part.fork].from + 3)
        sticker(g, label('▲  OBEN', '#77fff5', '#102835', 125), -L + 0.91, -0.39, z + 0.06, 1.73, 0.45);
    } else if (k === 'n') {
      const c = [0xa13126, 0x3e7894, 0xce8929][part.idx % 3];
      rail(c, -0.86, 0.52);
      rail(0x142533, -0.43, 0.42);
      for (let i = -L + 0.34; i < L; i += 1.57) box(g, c, i, -0.442, z, 0.096, 0.531, 0.069, -0.28);
      for (const s of [-1, 1]) {
        disk(g, black, s * len * 0.31, -1.07, z, 0.427, 0.132);
        disk(g, steel, s * len * 0.31, -1.07, z + 0.078, 0.238, 0.06);
        lamp(s * (L - 0.21), -0.8, s === 1 ? white : orange);
      }
      stripe(c, -0.184, 0.111);
    } else if (k === 'm') {
      rail(0x872e19, -0.551, 0.7);
      stripe(gold, -0.46, 0.195);
      for (const s of [-1, 1]) {
        bar(g, black, L * s * 0.8, -0.43, 0, 4, 0.046, -0.54);
        sticker(g, stripes, L * s * 0.63, -0.465, z + 0.05, len * 0.27, 0.204);
      }
      box(g, gold, 0, 4, -0.524, 1.18, 0.42, 0.48);
      bar(g, ink, 0, 4.1, 0, 10, 0.069, -0.55);
    } else if (k === 'a' || k === 'h' || k === 'd') {
      const tram = k === 'a';
      rail(tram ? 0x1566c1 : 0x1a4054, -1.064, 1.71);
      rail(tram ? white : 0x8d3223, -0.454, 0.55, 1.06);
      for (let i = -L + 0.53; i < L - 0.21; i += 1.03) {
        if (tram) box(g, 0x122f42, i, -0.845, z, 0.899, 0.652, 0.058);
        else {
          disk(g, ink, i, -0.78, z, 0.236, 0.069);
          disk(g, 0x85d9e7, i, -0.78, z + 0.047, 0.159, 0.038);
        }
      }
      stripe(white, -1.247, 0.068);
      if (tram)
        sticker(g, label('4  |  Zürich', '#fff', '#0e1c32', 107), L - 1.41, -1.585, z + 0.06, 2.36, 0.49);
      else for (const s of [-1, 1]) ring(g, orange, s * len * 0.32, -1.35, z + 0.08, 0.286, 0.075);
    } else if ('bz'.includes(k)) {
      const dir = k === 'z' ? -1 : 1;
      rail(ink, -0.407, 0.426);
      for (let i = -L + 0.34; i < L; i += 0.685) {
        disk(g, black, i, -0.375, z, 0.268, 0.066);
        disk(g, steel, i, -0.375, z + 0.054, 0.172, 0.064);
      }
      rail(black, -0.696, 0.223);
      const arrows = group(g, 0, 0, z + 0.072);
      for (let x = -L + 0.82; x < L - 0.6; x += 1.32)
        for (const s of [-1, 1])
          box(
            arrows,
            dir > 0 ? 0x45ffe7 : 0xff6742,
            x,
            -0.703 + s * 0.063,
            0,
            0.264,
            0.063,
            0.03,
            -s * dir * 0.53
          );
      batch(arrows);
      moving.push((t) => (arrows.position.x = dir * (((t * 1.7) % 0.86) - 0.43)));
    } else if (k === 'o' || k === 'u' || k === 'p' || k === 'v') {
      rail(w === 5 && k === 'u' ? 0x629a22 : ink, -0.263, 0.212);
      if (k === 'v')
        for (const s of [-1, 1]) bar(g, gold, -s * len * 0.32, -0.29, s * len * 0.32, -2.61, 0.091, 0.24 * s);
      else {
        disk(g, ink, 0, -0.16, z + 0.047, 0.269, 0.134);
        disk(g, gold, 0, -0.16, z + 0.14, 0.149, 0.059);
        if (k === 'o')
          for (const s of [-1, 1]) {
            lamp(s * (L - 0.13), 0, 0xff2743);
            ring(g, 0xff2743, s * (L - 0.13), 0, z + 0.06, 0.178, 0.027);
          }
      }
    } else if (k === 'q' || (k === 'w' && w === 3)) {
      rail(0x532c19, -0.28, 0.17);
      for (let i = -L + 0.1; i < L; i += 0.35) box(g, 0xbc8855, i, -0.14, z, 0.279, 0.196, 0.066);
      for (let i = -L; i < L; i += 1.6) {
        bar(g, ink, i, -0.21, i, 0.86, 0.039, -0.58);
        bar(g, 0x925329, i, 0.82, Math.min(L, i + 1.6), 0.82, 0.031, -0.58);
      }
    } else if (k === 'i' || (w === 3 && 'cr'.includes(k))) {
      const ice = k === 'i';
      rail(ice ? 0x548db1 : 0x50484a, -1.32, 2.24);
      for (let x = -L + 0.42; x < L - 0.22; x += 0.82) {
        box(g, ice ? 0x9cdbec : 0x696166, x, -0.793 - 0.201 * Math.cos(x), 0.35, 0.73, 0.667, 0.39, x * 0.94);
        if (ice) bar(g, white, x, -0.18, x - 0.27, -0.72, 0.027, z + 0.042);
      }
      stripe(ice ? 0xc5f5ff : 0x9aad80, -0.132, 0.177);
    } else if (k === 'j') {
      rail(0x382166, -0.55, 0.76);
      stripe(0xef408d, -0.54, 0.154);
      for (let i = -L + 0.35; i < L; i += 0.73) box(g, 0x702e88, i, -0.337, z, 0.053, 0.33, 0.052);
    } else if (w === 6 && 'csk'.includes(k)) {
      rail(0x142239, -3.3, 6.18);
      for (let i = -L + 0.49; i < L - 0.16; i += 1.17)
        for (let j = 0; j < 4; j++)
          box(
            g,
            Math.sin(i * 6 + j * 13 + part.idx) > 0.27 ? 0xfbca77 : 0x334562,
            i,
            -1.16 - j * 1.24,
            z,
            0.75,
            0.702,
            0.057
          );
      stripe(0xf34a99, -0.25, 0.061);
    } else if (w === 2 || w === 7 || (w === 4 && k === 'k')) {
      rail(ink, -0.762, 0.184);
      if (w === 4) rail(part.idx % 2 ? 0xa9412e : 0x23756a, -1.23, 2.136);
      for (let x = -L + 0.11; x < L; x += 0.85) {
        if (w === 4) box(g, 0x512d27, x, -1.25, z, 0.052, 1.92, 0.056);
        else bar(g, w === 2 ? gold : 0x713ea7, x, -0.244, Math.min(x + 0.66, L), -0.77, 0.059, z);
      }
      stripe(w === 7 ? 0x76faff : gold, -0.786, 0.064);
    } else return false;
    return true;
  }
  function section(part, world) {
    const g = group(course),
      { x, y, X, Y, type: k } = part,
      len = Math.hypot(X - x, Y - y),
      loop = k === 'l',
      move = P.mobile.includes(k);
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
      if (track.version === 2 && structure(g, part, world, len, z)) {
        // Surface accents below are shared by all decks.
      } else if (k === 'c' || k === 'r' || k === 'k') {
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
          else
            bar(g, wood ? 0x865437 : steel, i, -0.211, Math.min(i + 0.7, len / 2), -0.474, 0.035, z - 0.05);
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
        if (k === 'o' && track.version !== 2) {
          disk(g, ink, 0, 0, z + 0.07, 0.26, 0.14);
          disk(g, gold, 0, 0, z + 0.15, 0.14, 0.04);
        } else if (Y - y > 0.7 || (move && !['n', 'o', 'q'].includes(k))) {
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
    if (move) moving.push((t, s) => update(P.platform(part, t, s)));
    if (part.star) {
      const strip = box(g, gold, 0, -0.045, z + 0.056, len, 0.108, 0.05);
      const marker = sticker(
        g,
        label('★', '#ffdc59', '#33210b', 235),
        -len * 0.28,
        0.768,
        -0.78,
        0.962,
        0.607
      );
      const tick = label('✓', '#66ffd0', '#092a1f', 230);
      const normal = marker.material;
      moving.push((t, s) => {
        const done = s.hits & part.star;
        strip.material = mat(done ? 0x48ffc1 : 0xffc337);
        marker.material = done ? tick : normal;
        marker.rotation.z = -g.rotation.z;
      });
    }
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
    for (let x = 4; x < t.end.x; x += 9 + ((x * 7 + t.id * 3) % 11)) {
      const g = group(props, x, (t.floor?.[x] ?? 0) - 1.36, -3.2);
      const n = Math.floor(x / 13);
      g.scale.setScalar(0.67 + 0.17 * Math.cos(n * 9 + t.level));
      if (w === 7 && t.version === 2 && n % 2) {
        const crowd = group(course, x, (t.floor?.[x] ?? 0) - 0.28, -2.7);
        for (let j = 0; j < 9; j++) {
          const u = j * 0.438 - 1.78,
            h = 0.42 + 0.16 * Math.sin(j * 1.3);
          const tint = [0x525796, 0x792a56, 0x25525a, 0x967532][j % 4];
          ball(crowd, ink, u, h + 0.24, 0, 0.137, 0.16, 0.127);
          ball(crowd, tint, u, h - 0.118, 0, 0.206, 0.32, 0.16);
          for (let d of [-1, 1]) bar(crowd, tint, u, h, u + d * 0.246, h + 0.327, 0.052);
        }
        batch(crowd);
        anim.push((time, s) => {
          const cheer = (s.lastLanding && s.time - s.lastLanding < 0.72) || s.finished;
          crowd.position.y =
            (t.floor?.[x] ?? 0) - 0.33 + (cheer ? 0.39 : 0.037) * Math.abs(Math.sin(time * 10 + n));
        });
        box(g, ink, 0, 0.375, 0, 6.55, 0.72, 1.34);
      } else if (w === 0 || w === 1) {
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
      if (!t.version && (w === 1 || w === 2 || w === 4) && n % 2 === 0) {
        const crane = group(course, x, 6.5, -3.6);
        bar(crane, black, 0, 0, 0, -3, 0.041);
        box(crane, gold, 0, -3.2, 0, 0.85, 0.384, 0.65);
        anim.push((time) => (crane.rotation.z = 0.38 * Math.sin(time * 0.92 + n)));
      }
    }
    batch(props);
  }
  function skillMarkers(t) {
    const { center, radius } = t.target;
    const road = t.parts.at(-1);
    // Painted on the near edge of the deck. The inside of the brackets and
    // the centre line use exactly the coordinates used by the judge.
    const band = decal('target', (c) => {
      c.fillStyle = '#0c1c21';
      c.fillRect(0, 0, 512, 256);
      c.fillStyle = '#59fbd7';
      c.fillRect(0, 0, 512, 46);
      c.fillRect(0, 210, 512, 46);
      for (const x of [0, 494]) c.fillRect(x, 0, 18, 256);
      c.lineWidth = 16;
      c.strokeStyle = '#59fbd7';
      for (const sign of [-1, 1])
        for (const d of [118, 178]) {
          c.beginPath();
          c.moveTo(256 + sign * d, 69);
          c.lineTo(256 + sign * (d - 35), 128);
          c.lineTo(256 + sign * d, 187);
          c.stroke();
        }
      c.fillStyle = '#ffcb36';
      c.beginPath();
      c.moveTo(256, 0);
      c.lineTo(295, 134);
      c.lineTo(217, 134);
      c.fill();
      c.fillRect(246, 122, 20, 134);
    });
    band.map.anisotropy = 4;
    sticker(course, band, center, road.y - 0.278, 0.645, radius * 2, 0.576);
    const pointer = sticker(course, decal('pointer', (c) => {
      c.lineWidth = 39;
      c.strokeStyle = '#151719';
      c.fillStyle = '#ffcb36';
      c.beginPath();
      c.moveTo(53, 35);
      c.lineTo(459, 35);
      c.lineTo(256, 226);
      c.closePath();
      c.stroke();
      c.fill();
    }), 0, 0, 0.62, 0.376, 0.347);
    moving.push((time, s) => {
      pointer.visible = !s.wreck;
      pointer.position.set(s.x, s.y - 0.134, 0.62);
    });
    if (t.skill === 'braking') {
      const gate = group(course, t.gate, road.y, -0.72);
      box(gate, ink, 0, 1.24, 0, 0.126, 2.53, 0.104);
      for (let j = 0; j < 6; j++) box(gate, gold, 0, j * 0.4 + 0.15, 0.027, 0.137, 0.18, 0.114);
      sticker(gate, label('8 m/s', '#ffd14c', '#11171d', 177), 0, 2.65, 0.08, 1.92, 0.785);
      box(gate, gold, 0, -0.281, 1.36, 0.147, 0.59, 0.036);
      sticker(course, label('STOPP', '#59fbd7', '#0c1c21', 165), center, road.y - 0.89, 0.65, 2.24, 0.65);
    }
  }
  function wheelSpray() {
    const flecks = Array.from({ length: 12 }, () => box(course, steel, 0, 0, 0, 0.037, 0.023, 0.026));
    const colors = { ice: 0xe2ffff, metal: 0xffcd74, wood: 0xe3ae68, gravel: 0xbc9c7b, rubber: 0x474747 };
    moving.push((t, s) => {
      // One shared pool for the player. Each axle has its own range so a
      // simultaneous front lock and rear spin cannot overwrite one another.
      for (let axle = 0; axle < 2; axle++) {
        const c = s.wheels[axle].contact,
          on = P.spray(s, axle),
          kind = on && P.material(c.type),
          ice = kind === 'ice',
          metal = kind === 'metal',
          wood = kind === 'wood',
          count = !on ? 0 : metal ? +(t * 7 % 1 < 0.24) : ice ? 2 : 1 + Math.abs(c.slip);
        for (let i = 0; i < (axle ? 4 : 8); i++) {
          const bit = flecks[axle * 8 + i];
          bit.visible = i < count;
          if (!bit.visible) continue;
          const u = (t * (axle ? 8 : 4) + 0.362 * i) % 1;
          // Contact tangent (ny, -nx). A locked wheel scrapes forwards,
          // while the driven tyre throws debris back along the ramp.
          const along = -Math.sign(c.slip) * u * (axle || metal ? 0.51 : 0.94 + i * 0.068);
          const lift = 0.016 + u * (1 - u) * (axle || ice || metal ? 0.32 : 1.12 + 0.25 * (i % 4));
          bit.position.set(c.x + c.ny * along + c.nx * lift, c.y - c.nx * along + c.ny * lift, 0.23);
          bit.rotation.z = Math.atan2(-c.nx, c.ny) + (wood ? i + u * 6 : 0);
          bit.scale.set(axle || ice || metal ? 0.118 : wood ? 0.079 : 0.045, wood ? 0.014 : 0.024, 0.026);
          bit.material = mat(colors[kind]);
        }
      }
    });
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
      ghost = actor(player, best.who, best.bike, 0x46d9e4, best.gear ?? -1);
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
    for (const loop of t.loops) {
      for (let i = 0; i < 7; i++)
        sticker(
          course,
          label('❯❯', '#56fff2', '#09232b', 209),
          loop.x - 10 + i * 1.22,
          loop.y - 0.125,
          0.579,
          1.02,
          0.196
        );
    }
    t.cps.forEach((p, i) => marker(p, i));
    marker(t.end, -1, true);
    scenery(t);
    if (t.target) skillMarkers(t);
    wheelSpray();
    camWidth = 0;
    camX = t.cps[0].x + 2.2;
    camY = t.cps[0].y + 1.25;
  }
  function race(s, time, dt, other, celebrate = 0, snap = false) {
    hero.update(s);
    groundShadow.visible = false;
    if (!s.wreck) {
      const road = track.parts.find(
        (k) => k.type !== 'l' && (!k.lane || k.lane === s.lane) && s.x >= k.x && s.x < k.X
      );
      if (road && road.type !== 'o') {
        const p = P.platform(road, s.time, s),
          slope = (p.Y - p.y) / (p.X - p.x),
          y = p.y + (s.x - p.x) * slope;
        groundShadow.visible = s.y > y && s.y - y < 1.9;
        groundShadow.position.set(s.x, y + 0.012, 0);
        groundShadow.rotation.set(-PI * 0.5, 0, Math.atan(slope), 'ZXY');
      }
    }
    if (ghost) {
      ghost.g.visible = !!other;
      if (other) ghost.update(other);
    }
    for (const fn of moving) fn(s.time, s);
    for (const fn of anim) fn(time, s);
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
    const wide = aspect > 1 ? Math.max(8.45, aspect * 5.03) : 6.03;
    const loop = track.loops?.find((l) => Math.abs(s.x - l.x) < l.r + 5);
    const ahead = track.high?.[Math.floor(s.x + Math.max(3, s.vx * 0.41))] ?? s.y - 0.72;
    const slope = P.clamp(ahead + 0.72 - s.y, -1.68, 1.62);
    // Include the landing and, before the split, the lower catch ramp.
    // Ease out early. A distant valley must not pull the camera off the bike.
    const fork = track.forks?.[s.nextFork];
    const split = fork && !s.lane && s.x > fork.x - 12;
    const landing = split ? track.floor[Math.floor(fork.x + 4)] : ahead;
    const drop = track.floor && !s.wreck ? P.clamp(s.y - landing - 0.72, 0, 6.2) : 0;
    const viewH = Math.max(5.03, drop + 5.1);
    // Before take-off and the ice gate show the next surface and the scoring
    // band together, even in portrait. Ease back in as the rider slows down.
    const approach = track.target && !s.wreck && !celebrate
      ? P.clamp((track.target.center - s.x - 0.3) / 4, 0, 1) * P.clamp((s.vx - 2) / 6, 0, 1)
      : 0;
    const runway = track.skill === 'braking' ? 17.6 : Math.max(15.4, aspect * 8.6);
    const want = loop
      ? Math.max(2 * loop.r + 3, aspect * (2 * loop.r + 3.8))
      : Math.max(
          aspect * viewH,
          wide + Math.min(aspect > 1 ? 3.4 : 2.2, Math.hypot(s.vx, s.vy) * 0.17),
          approach * runway
        ) *
        (celebrate ? 0.81 : 1);
    const k = snap ? 1 : 1 - Math.exp(-dt * 11);
    camWidth +=
      (want - camWidth) *
      (snap || !camWidth ? 1 : 1 - Math.exp(-dt * (loop ? 7 : want > camWidth ? 6 : 2.6)));
    const lead = celebrate ? 0.1 : loop ? 0 :
      Math.max(0.31 * approach * camWidth, Math.min(0.23 * camWidth, 1.04 + Math.max(-5, s.vx) * 0.119));
    const cy = track.target && !s.wreck
      ? 0.55 + 0.46 * (s.y - 0.705)
      : loop && s.stage ? loop.y + loop.r : target.y + 0.67 + (drop > 0.1 ? -0.46 * drop : slope * 0.435);
    camX += ((loop && s.stage ? loop.x : target.x + lead) - camX) * k;
    camY += (cy - camY) * k;
    viewport(camWidth, camX, camY, 2.44);
    backdrop.style.backgroundPosition = 9 + P.clamp(s.x / track.end.x, 0, 1) * 82 + '% 53%';
    renderer.render(scene, camera);
  }
  window.TrialView = {
    garage,
    start,
    race,
    resize,
    equip(id) {
      equipped = id ?? -1;
    },
  };
})();

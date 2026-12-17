'use strict';
(() => {
  const T = THREE,
    { clamp, trace, actor } = Pain,
    V = T.Vector3,
    pi = Math.PI;
  const ink = 0x101822,
    steel = 0x57687b,
    ivory = 0xd8d0b7,
    red = 0xbb2024,
    amber = 0xffb253,
    blue = 0x84cbff,
    gold = 0xe8af41,
    oak = 0x704538;
  const palette = [
    [0x657583, 0x76574a, 0xffbf77],
    [0x465765, 0x282f38, 0xff973e],
    [0x894142, 0x303d49, 0xe83929],
    [0x697c80, 0x282f37, 0x62cee7],
    [0x67323a, 0x55252d, 0xf9ac53],
    [0x321b3e, 0x301e38, 0xff224e],
    [0x384752, 0x344352, 0xff8a31],
    [0x273451, 0x191d34, 0xe12030],
    [0x3e5261, 0x303d47, 0xff9e34],
    [0x567184, 0x24394a, 0x7ddfff],
    [0x29394d, 0x263645, 0xfc7654],
    [0x523435, 0x362f32, 0xd89d44],
  ];
  function canvasMap(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  function colour(n) {
    return '#' + n.toString(16).padStart(6, '0');
  }
  // One instanced draw per material / primitive, including articulated actors.
  function kitFor(scene) {
    const geo = {},
      batches = new Map(),
      tex = new Map(),
      loader = new T.TextureLoader();
    const flat = new T.MeshBasicMaterial(),
      lit = new T.MeshLambertMaterial();
    const root = new T.Group();
    scene.add(root);
    function group(parent = root) {
      const o = new T.Group();
      parent.add(o);
      return o;
    }
    function primitive(key, parent, x, y, z, w, h, d, c, glow = false, taper = 1) {
      const o = group(parent);
      o.position.set(x, y, z);
      o.scale.set(w, h, d);
      if (!geo[key])
        geo[key] =
          key === 'box'
            ? new T.BoxGeometry()
            : key === 'oval'
              ? new T.SphereGeometry(0.5, 12, 9)
              : new T.CylinderGeometry(0.5 * taper, 0.5, 1, 10);
      const id = key + (glow ? '*' : '');
      if (!batches.has(id)) batches.set(id, { shape: geo[key], mat: glow ? flat : lit, parts: [] });
      o.tint = new T.Color(c);
      batches.get(id).parts.push(o);
      return o;
    }
    const box = (...args) => primitive('box', ...args),
      oval = (...args) => primitive('oval', ...args);
    const bar = (p, x, y, z, w, h, d, c, t = 1) => primitive('bar' + t, p, x, y, z, w, h, d, c, false, t);
    function plane(parent, map, x, y, z, w, h, rot = 0, alpha = 1) {
      const mat = new T.MeshBasicMaterial({
        map,
        transparent: true,
        opacity: alpha,
        depthWrite: false,
        side: T.DoubleSide,
      });
      const obj = new T.Mesh(new T.PlaneGeometry(w, h), mat);
      parent.add(obj);
      obj.position.set(x, y, z);
      obj.rotation.y = rot;
      return obj;
    }
    function face(parent, name, x, y, z, w, h) {
      if (!tex.has(name)) {
        const t = loader.load(window.painOffline?.[name] || '../assets/cast/' + name + '.webp');
        t.colorSpace = T.SRGBColorSpace;
        tex.set(name, t);
      }
      const mesh = plane(parent, tex.get(name), x, y, z, w, h, pi);
      mesh.material.color.setHex(0xdbd0c7);
      mesh.material.alphaTest = 0.35;
      mesh.material.depthWrite = true;
      if (name !== 'ted') {
        // Project the cast cutout across the rounded front of the head.
        mesh.geometry.dispose();
        mesh.geometry = new T.PlaneGeometry(w, h, 24, 24);
        const pos = mesh.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const u = (pos.getX(i) * 2) / w,
            v = (pos.getY(i) * 2) / h;
          pos.setZ(i, 0.152 * (Math.sqrt(Math.max(0, 1 - u * u - v * v)) - 1));
        }
        mesh.position.y += 0.014;
        mesh.geometry.computeVertexNormals();
      }
    }
    function label(p, text, x, y, z, w, h, fg = ivory, bg = ink, rot = 0) {
      const key = text + fg + bg;
      if (!tex.has(key))
        tex.set(
          key,
          canvasMap(512, 112, (g, a, b) => {
            g.fillStyle = colour(bg);
            g.fillRect(0, 0, a, b);
            g.strokeStyle = colour(fg);
            g.lineWidth = 3;
            g.strokeRect(6, 6, a - 12, b - 12);
            g.font = 'bold 71px Arial';
            g.fillStyle = colour(fg);
            g.textAlign = 'center';
            g.fillText(text.toUpperCase(), 256, 82, 468);
          }),
        );
      return plane(p, tex.get(key), x, y, z, w, h, rot);
    }
    function flush() {
      root.updateMatrixWorld(true);
      for (const b of batches.values()) {
        if (!b.mesh) {
          b.mesh = new T.InstancedMesh(b.shape, b.mat, b.parts.length);
          b.mesh.frustumCulled = false;
          scene.add(b.mesh);
        }
        let n = 0;
        outer: for (const o of b.parts) {
          for (let u = o; u; u = u.parent) if (!u.visible) continue outer;
          b.mesh.setMatrixAt(n, o.matrixWorld);
          b.mesh.setColorAt(n++, o.tint);
        }
        b.mesh.count = n;
        b.mesh.instanceMatrix.needsUpdate = true;
        if (n) b.mesh.instanceColor.needsUpdate = true;
      }
    }
    return { root, group, box, bar, oval, plane, face, label, flush };
  }
  function floorMap(m) {
    const density = 42;
    return canvasMap(2 * m.w * density, (m.l + 2) * density, (g, w, h) => {
      const tile = [0.28, 2, 0.68, 1, 0.48, 0.9, 2, 1.2, 1.5, 0.86, 1, 1][m.index] * density;
      g.fillStyle = colour(palette[m.index][1]);
      g.fillRect(0, 0, w, h);
      for (let j = 0; j < h / tile; j++) {
        const wood = m.index === 0 || m.index === 4,
          d = wood ? tile * 6 : tile;
        for (let i = -1; i < w / d; i++) {
          const x = i * d + (wood ? (j % 3) * tile * 2 : 0),
            y = j * tile;
          g.fillStyle = 'rgba(0,0,0,' + (Math.random() * 0.24 + 0.08) + ')';
          g.fillRect(x, y, d - 1, tile - 1);
          g.fillStyle = 'rgba(255,255,255,.12)';
          g.fillRect(x, y, d, 1);
        }
      }
      for (let i = 0; i < 80000; i++) {
        g.fillStyle = Math.random() < 0.5 ? '#080e192a' : '#bdccdd12';
        g.fillRect(Math.random() * w, Math.random() * h, Math.random() * 7 + 1, Math.random() * 2);
      }
      if ([1, 3, 6, 8].includes(m.index)) {
        g.fillStyle = '#ecb756a8';
        for (let x of [w * 0.29, w * 0.71]) for (let y = 0; y < h; y += 114) g.fillRect(x, y, 5, 84);
        for (let y = 200; y < h; y += 240) {
          g.fillRect(0, y, w * 0.24, 4);
          g.fillRect(w * 0.76, y, w * 0.24, 4);
        }
      }
      for (const b of m.blocks) {
        if (b.kind === 'wall' || b.kind === 'gate') continue;
        g.save();
        g.translate((b.x + m.w) * density, (m.l + b.z) * density);
        g.scale((b.w + 0.9) * density, (b.d + 0.9) * density);
        const grad = g.createRadialGradient(0, 0, 0.14, 0, 0, 0.76);
        grad.addColorStop(0, '#020511c0');
        grad.addColorStop(1, '#00000000');
        g.fillStyle = grad;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
      }
      // Pools of light, streaked wet reflections and blinds.
      for (let y = 90; y < h; y += 310) {
        const x = (Math.floor(y / 310) % 2 ? 0.16 : 0.84) * w;
        const grad = g.createRadialGradient(x, y, 0, x, y, 330);
        grad.addColorStop(0, '#80bfff70');
        grad.addColorStop(1, '#10192700');
        g.fillStyle = grad;
        g.fillRect(0, y - 340, w, 680);
        g.save();
        g.translate(x, y);
        g.transform(1, -0.34, 0, 1, 0, 0);
        for (let j = 0; j < 13; j++) {
          g.fillStyle = '#b8deff37';
          g.fillRect(-156, j * 10, 312, 5);
        }
        g.restore();
        for (let j = 0; j < 420; j++) {
          g.fillStyle = j % 2 ? '#ff9e5219' : '#ffb5870e';
          g.fillRect(w - x + (Math.random() - 0.5) * 67, y + Math.random() * 282, Math.random() * 34, 2);
        }
      }
    });
  }
  function buildWorld(scene, k, m) {
    const { box, oval, bar, group, label, plane, root } = k;
    const [wall, , accent] = palette[m.index],
      props = [],
      animated = [],
      lights = [];
    // MP_SKYLINE. Share one texture across exterior sightlines and offset
    // the UVs of individual windows to avoid repeating the same skyline.
    const city = new T.TextureLoader().load(window.painOffline?.stadt || 'art/stadt.webp');
    city.colorSpace = T.SRGBColorSpace;
    city.wrapS = T.RepeatWrapping;
    if (m.outside) {
      const sky = new T.Mesh(
        new T.CylinderGeometry(54, 54, 44, 64, 1, true),
        new T.MeshBasicMaterial({ side: T.BackSide, map: city, fog: false, color: 0xa1adbf }),
      );
      const uv = sky.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, 4 * uv.getX(i));
      sky.position.set(0, 0, -m.l + 6);
      scene.add(sky);
    }
    const rad = canvasMap(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, '#ffffffff');
      r.addColorStop(0.24, '#ffffff77');
      r.addColorStop(1, '#ffffff00');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    });
    const floorGeo = new T.PlaneGeometry(2 * m.w, m.l + 2, 1, (m.l + 2) * 3);
    floorGeo.rotateX(-pi / 2);
    const pos = floorGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, m.height(pos.getZ(i) + 1 - m.l / 2));
    floorGeo.computeVertexNormals();
    const floor = new T.Mesh(
      floorGeo,
      new T.MeshPhongMaterial({ map: floorMap(m), specular: 0x65758b, shininess: 27 }),
    );
    floor.position.z = 1 - m.l / 2;
    scene.add(floor);
    const ceiling = m.outside || m.rise ? m.b : m.l;
    if (m.rise && !m.outside)
      box(root, 0, m.high + m.rise + 0.15, -(m.l + m.b) / 2, 2 * m.w, 0.3, m.l - m.b, ink);
    box(root, 0, m.high + 0.12, 1 - ceiling / 2, 2 * m.w, 0.24, ceiling + 2, 0x202733);

    for (let z = 2; z < ceiling; z += 5) {
      box(root, 0, m.high - 0.26, -z, 2 * m.w, 0.36, 0.38, 0x344050);
      for (let x of [-m.w * 0.57, m.w * 0.57]) {
        box(root, x, m.high - 0.54, -z, 3, 0.15, 0.46, ink);
        lights.push(box(root, x, m.high - 0.637, -z, 2.79, 0.045, 0.3, x > 0 ? accent : 0xb6daff, true));
      }
    }
    if (m.event === 'stairs')
      for (let i = 0; i < 18; i++)
        box(root, 0, i * 0.133 + 0.054, -m.b - i / 3 - 0.16, m.w * 2, 0.14, 0.342, 0x766559);
    for (const s of [-1, 1]) {
      for (let z = 2; z < ceiling; z += 5) {
        if (z > m.b && m.outside) break;
        const x = s * (m.w - 0.051),
          y = m.height(-z);
        box(root, x, y + 2.56, -z, 0.12, 2.24, 3.54, 0x182638);
        const pane = plane(root, city, x - 0.08 * s, y + 2.55, -z, 3.42, 2.04, (-s * pi) / 2);
        pane.material.color.setHex(m.theme === 'garage' || m.theme === 'metro' ? 0x7789a3 : 0xd9e6ff);
        pane.material.transparent = false;
        pane.material.depthWrite = true;
        const uv = pane.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++)
          uv.setXY(i, uv.getX(i) * 0.55 + z * 0.107, 0.125 + 0.71 * uv.getY(i));
        for (let j of [-1, 1]) box(root, x - 0.102 * s, y + 2.55, -z + j * 0.57, 0.045, 2.06, 0.053, ink);
        for (let i = 0; i < 9; i++)
          box(root, x - 0.12 * s, y + 1.52 + i * 0.244, -z, 0.095, 0.048, 3.47, ink);
        box(root, x - 0.067 * s, y + 1.28, -z, 0.19, 0.14, 4.95, steel);
        box(root, x - 0.17 * s, y + 2.92, -z + 2.12, 0.25, 0.81, 0.16, accent, true);
        const glow = plane(root, rad, x - 0.23 * s, y + 2.92, -z + 2.12, 2.5, 3, (-s * pi) / 2, 0.46);
        glow.material.color.setHex(accent);
        glow.material.blending = T.AdditiveBlending;
      }
    }
    if (m.outside)
      for (let i = 0; i < 18; i++) {
        const x = Math.sin(i * 2.4) * (m.w + 15 + (i % 11)),
          z = -m.l + Math.cos(i * 2.4) * 23;
        if (z > -m.l - 2 && Math.abs(x) < m.w + 3) continue;
        const h = 6 + ((i * 17) % 11);
        box(root, x, h * 0.5 - 5, z, 4, h, 4, 0x152131);
        for (let j = 0; j < 12; j++)
          box(
            root,
            x + ((j % 3) - 1) * 1.04,
            h - 6 - Math.floor(j / 3) * 1.7,
            z + 2.04,
            0.65,
            0.94,
            0.07,
            j % 4 === 0 ? 0xf7a960 : 0x729fbd,
            true,
          );
      }
    const wallTile = [0, 1, 2, 2, 0, 3, 1, 0, 3, 1, 3, 0][m.index];
    const diff = canvasMap(512, 512, (c) => {
      c.fillStyle = colour(wall);
      c.fillRect(0, 0, 512, 512);
    });
    const image = new Image();
    image.onload = () => {
      const edge = image.width / 2;
      diff.image
        .getContext('2d')
        .drawImage(
          image,
          (wallTile % 2) * edge + 2,
          Math.floor(wallTile / 2) * edge + 2,
          edge - 4,
          edge - 4,
          0,
          0,
          512,
          512,
        );
      diff.needsUpdate = true;
    };
    image.src = window.painOffline?.wand || 'art/wand.webp';
    diff.wrapS = diff.wrapT = T.RepeatWrapping;
    const wallMat = new T.MeshLambertMaterial({
      map: diff,
      color: m.index === 3 || m.index === 2 ? 0xb5c3d4 : 0xdddde6,
    });
    const title = [
      'WOHNUNG  4B',
      'P  /  B2',
      'LETZTER IMBISS',
      'GLEIS 04',
      'EDELWEISS',
      'ROTLICHT',
      'WEST  /  P3',
      'ZWEI',
      'FREIHAFEN',
      'REVISION',
      'DIREKTION',
      'ZENTRALE',
    ][m.index];
    for (const door of m.doors) {
      label(root, title, door.x, 3.69, door.z + 0.26, 3.48, 0.69, ivory, m.index === 3 ? 0x17509a : 0x722125);
      for (let s of [-1, 1]) box(root, door.x + s * 1.86, 1.8, door.z + 0.065, 0.17, 3.61, 0.48, steel);
    }
    for (const b of m.blocks) {
      const p = group();
      p.position.set(b.x, b.y, b.z);
      props.push(p);
      const { kind: t, w, h, d } = b;
      const cube = (c, glow = false) => box(p, 0, h / 2, 0, w, h, d, c, glow);
      const front = (txt, c = ink, fg = ivory) =>
        label(p, txt, 0, h * 0.72, d / 2 + 0.019, Math.min(w * 0.89, 2.4), Math.min(h * 0.29, 0.44), fg, c);
      if (t === 'gate') {
        const indicator = box(p, 0, 2.91, d / 2 + 0.07, 0.88, 0.074, 0.07, red, true);
        animated.push(() => indicator.tint.setHex(b.unlocked ? 0x62d8a5 : 0xff3731));
      }
      if (t === 'wall') {
        const shape = new T.BoxGeometry(w, h, d),
          uv = shape.attributes.uv;
        for (let i = 0; i < uv.count; i++)
          uv.setXY(i, (uv.getX(i) * (i < 8 ? d : w)) / 4.6, uv.getY(i) * Math.max(1, h / 5));
        const surface = new T.Mesh(shape, wallMat);
        surface.position.y = h / 2;
        p.add(surface);
        box(p, 0, 0.105, 0, w + 0.026, 0.21, d + 0.026, 0x202733);
      } else if (t === 'gate' || t === 'exit' || t === 'double' || t === 'lift' || t === 'ice') {
        cube(t === 'ice' ? blue : 0x26313d);
        for (let s of [-1, 1]) {
          box(p, s * w * 0.24, h * 0.45, d * 0.5, w * 0.46, h * 0.87, 0.045, steel);
          box(p, s * 0.146, 1.2, d * 0.5 + 0.06, 0.067, 0.53, 0.099, ivory);
          box(p, s * w * 0.25, h * 0.61, d * 0.5 + 0.04, w * 0.28, h * 0.19, 0.048, ink);
        }
      } else if (t === 'fridge' || t === 'giant') {
        cube(0xb5c3ca);
        box(p, 0, h * 0.67, 0, w + 0.03, h * 0.025, d + 0.025, ink);
        box(p, -w * 0.34, h * 0.43, d / 2 + 0.049, 0.069, h * 0.29, 0.106, steel);
        box(p, w * 0.18, h * 0.78, d / 2 + 0.04, w * 0.33, h * 0.155, 0.045, ivory).rotation.z = 0.14;
        box(p, w * 0.15, h * 0.833, d / 2 + 0.08, 0.083, 0.086, 0.056, red);
        if (b.clue === 0) {
          const empty = group(p);
          empty.position.z = d * 0.5 + 0.107;
          box(empty, 0, 0.79, 0, 1.143, 1.365, 0.027, 0x142839);
          for (let j = 0; j < 4; j++)
            box(empty, 0, 0.189 + j * 0.359, 0.026, 1.087, 0.032, 0.148, blue, true);
          box(empty, 0, 1.429, 0.02, 0.782, 0.055, 0.05, 0xcceeff, true);
          const leaf = group(empty);
          leaf.position.set(-0.59, 0, 0);
          box(leaf, 0.58, 0.803, 0, 1.171, 1.41, 0.082, 0xb1bfc9);
          animated.push((s, g) => {
            empty.visible = g.phase > 0;
            leaf.rotation.y = -1.93;
          });
          oval(p, -0.5, 0.075, 0.88, 0.187, 0.138, 0.42, 0x59732d).rotation.y = 0.64;
          box(p, 0.3, 1.05, 0.498, 0.016, 0.207, 0.013, 0x454344).rotation.z = 0.6;
        }
      } else if (['car', 'van'].includes(t)) {
        box(p, 0, 0.59, 0, w, 0.7, d, t === 'car' ? 0x2b3544 : 0xb3bdc1);
        box(p, 0, h / 2 + 0.46, -0.15, w * 0.92, h - 0.9, d * 0.64, 0x15232e);
        box(p, 0, h - 0.061, -0.15, w * 0.96, 0.12, d * 0.68, steel);
        for (const s of [-1, 1]) {
          for (const j of [-1, 1])
            bar(p, s * w * 0.46, 0.394, j * d * 0.31, 0.79, 0.31, 0.79, ink).rotation.z = pi / 2;
          box(p, s * w * 0.31, 0.72, d / 2, 0.51, 0.21, 0.065, 0xffecbd, true);
        }
        box(p, 0, 0.36, d / 2, 0.81, 0.165, 0.07, ivory);
      } else if (t === 'glass') {
        const mesh = new T.Mesh(
          new T.BoxGeometry(w, h, d),
          new T.MeshPhongMaterial({ color: blue, transparent: true, opacity: 0.26, depthWrite: false }),
        );
        mesh.position.y = h / 2;
        p.add(mesh);
        for (let s of [-1, 1]) box(p, s * w * 0.49, h / 2, 0, 0.06, h, 0.075, steel);
        box(p, 0, 1, 0, w, 0.054, 0.1, 0xc3e6e7);
      } else if (['sofa', 'booth', 'bed', 'bench', 'chair'].includes(t)) {
        const colour = t === 'bed' ? ivory : t === 'chair' ? ink : 0x763536;
        box(p, 0, h * 0.4, 0, w, h * 0.51, d, colour);
        box(p, 0, h * 0.57, -d * 0.43, w, h * 0.86, 0.24, t === 'bed' ? oak : colour);
        if (t === 'bed') for (let x of [-0.57, 0.57]) oval(p, x, 0.62, -0.78, 0.96, 0.34, 0.73, ivory);
        else for (let s of [-1, 1]) box(p, s * w * 0.45, h * 0.43, 0, w * 0.1, h * 0.63, d, oak);
        if (t === 'chair') bar(p, 0, 0.13, 0, 0.57, 0.22, 0.57, steel);
      } else if (['desk', 'counter', 'table', 'conference'].includes(t)) {
        box(p, 0, h - 0.072, 0, w, 0.144, d, oak);
        for (const x of [-1, 1])
          for (const z of [-1, 1]) box(p, x * w * 0.415, h / 2, z * d * 0.389, 0.135, h, 0.135, ink);
        if (t === 'counter') box(p, 0, h * 0.45, 0, w * 0.92, h * 0.87, d * 0.9, 0x724232);
      } else if (['diana', 'lara', 'cook'].includes(t)) {
        const rig = actor(k, t);
        p.add(rig.root);
        rig.pose({ x: 0, y: 0, z: 0, yaw: pi, gun: 0 });
      } else if (t === 'burger') {
        for (const [y, c] of [
          [0.28, 0xd58732],
          [0.58, 0x61251a],
          [0.83, 0x66a72a],
          [1, 0xfbb126],
          [1.26, 0xd48a36],
        ])
          oval(p, 0, y, 0, w, y === 1.26 ? 0.86 : 0.46, d, c);
      } else if (t === 'lamp' || t === 'bottle' || t === 'ext') {
        bar(
          p,
          0,
          h * 0.44,
          0,
          w * 0.59,
          h * 0.88,
          w * 0.59,
          t === 'ext' ? red : t === 'lamp' ? steel : 0x246749,
        );
        bar(p, 0, h * 0.89, 0, w * 0.35, h * 0.21, w * 0.35, ink);
        if (t === 'lamp') bar(p, 0, h * 0.77, 0, w * 1.2, 0.42, w * 1.2, amber, 0.58);
      } else if (t === 'tv' || t === 'monitor' || t === 'vending' || t === 'speaker') {
        cube(ink);
        box(
          p,
          0,
          h * 0.55,
          d * 0.5,
          w * 0.83,
          h * 0.72,
          0.046,
          t === 'speaker' ? steel : t === 'vending' ? red : 0x3b7b9b,
          true,
        );
        if (t === 'speaker')
          for (const y of [0.74, 1.96])
            bar(p, 0, y, d * 0.5 + 0.04, 1.03, 0.176, 1.03, ink).rotation.x = pi / 2;
        if (t === 'vending') front('EIS  KALT', red);
      } else if (t === 'shelf' || t === 'rack' || t === 'cabinet') {
        cube(steel);
        for (let i = 0; i < 4; i++) {
          box(p, 0, ((i + 0.48) * h) / 4, d / 2, w * 0.91, h * 0.216, 0.062, oak);
          box(p, 0, ((i + 0.53) * h) / 4, d / 2 + 0.04, 0.32, 0.045, 0.04, ivory);
        }
      } else if (t === 'box' || t === 'wrap' || t === 'papers') {
        cube(t === 'box' ? 0xa47748 : ivory);
        box(p, 0, h / 2, 0, w * 0.21, h + 0.02, d + 0.02, t === 'box' ? 0xc7ab7c : red);
      } else if (t === 'belt') {
        cube(ink);
        for (let j = 0; j < 19; j++) box(p, 0, h, -d * 0.5 + j * 0.7, w, 0.046, 0.087, steel);
        const load = box(p, 0, h + 0.44, 0, 1, 0.88, 1, 0xb58963);
        animated.push((s, g) => (load.position.z = g.trigger < 0 ? 0 : (((s - g.trigger) * 2) % d) - d / 2));
      } else if (t === 'pillar' || t === 'vent' || t === 'barrier') {
        cube(steel);
        for (let i = 0; i < 4; i++)
          box(p, 0, h * 0.42 + i * 0.109, 0, w + 0.027, 0.068, d + 0.027, i % 2 ? ink : amber);
      } else if (t === 'track') {
        for (let j = 0; j < 6; j++) box(p, 0, 0.014, j * 0.16, 0.48, 0.013, 0.09, 0x191416).rotation.y = 0.19;
      } else if (t === 'antenna') {
        bar(p, 0, h / 2, 0, 0.32, h, 0.32, steel);
        oval(p, 0, 4, 0, 2.8, 2.81, 0.53, ivory);
        oval(p, 0, 5.9, 0, 0.34, 0.34, 0.34, red, true);
      } else if (['bin', 'tyre'].includes(t)) bar(p, 0, h * 0.5, 0, w, h, d, ink);
      else {
        box(p, 0, h * 0.4, 0, w * 0.94, h * 0.8, d * 0.94, t === 'vault' ? steel : oak);
        if (t === 'gold' || t === 'record' || t === 'token')
          bar(p, 0, h * 0.93, 0, 0.568, 0.29, 0.568, t === 'record' ? red : gold);
        else if (t === 'vault') bar(p, 0, 1.57, d * 0.49, 1.58, 0.25, 1.58, gold).rotation.x = pi / 2;
        else {
          box(p, 0, h * 0.87, 0, w * 0.91, h * 0.23, d, t === 'paper' || t === 'book' ? ivory : ink);
          for (let j = -1; j <= 1; j++)
            box(p, w * j * 0.23, h * 0.89, d * 0.5, 0.086, 0.07, 0.04, j ? red : ivory, true);
        }
      }
      if (b.clue !== undefined) {
        const glowing = oval(
          p,
          0,
          Math.min(h + 0.22, 1.87),
          d / 2 + 0.094,
          0.122,
          0.122,
          0.122,
          b.clue === 3 ? gold : ivory,
          true,
        );
        animated.push((s, g) => {
          glowing.visible = b.clue === 3 || b.clue === g.phase;
          glowing.scale.setScalar(0.079 + 0.041 * Math.sin(s * 4));
        });
        if (b.clue !== 3 && t !== 'diana' && t !== 'lara' && t !== 'cook' && t !== 'track')
          label(
            p,
            Pain.chapters[m.index].goals[b.clue].split(' ')[0],
            0,
            Math.min(h * 0.58, 1.58),
            d / 2 + 0.104,
            Math.min(1.95, w * 0.95),
            0.262,
            ivory,
            0x662626,
          );
      }
    }

    if (m.event === 'dream') {
      const giant = group();
      giant.position.set(0, 5, -m.l + 0.4);
      k.face(giant, 'ted', 0, 0, 0, 7.5, 7.6);
      giant.rotation.y = pi;
      animated.push((s, g) => {
        giant.position.y = 5.2 + Math.sin(s) * 0.62;
        giant.visible = g.phase === 2;
      });
    }
    if (m.event === 'train' || m.event === 'van') {
      const train = m.event === 'train',
        v = group();
      box(v, 0, 1.38, 0, train ? 34 : 5, 2.65, 2.4, train ? 0x7b2025 : steel);
      for (let i = 0; i < (train ? 17 : 2); i++)
        box(v, i * 2 - (train ? 16 : 1), 1.78, 1.21, 1.53, 0.92, 0.05, 0xb0daef, true);
      animated.push((s, g) => {
        const dt = s - g.trigger;
        v.visible = g.trigger >= 0 && dt < 2.7;
        v.position.set(-34 + dt * 26, m.rise, -m.b - 7);
      });
    }
    if (m.outside) {
      const steam = group();
      steam.position.set(-m.w * 0.75, m.rise, -m.l + 6);
      bar(steam, 0, 0.024, 0, 1.16, 0.055, 1.16, ink);
      for (let i = 0; i < 6; i++) {
        const mist = plane(steam, rad, 0, 0, 0, 1.3, 1.64, 0, 0.21);
        animated.push((s) => {
          const f = (s * 0.4 + i / 6) % 1;
          mist.position.set(0.52 * Math.sin(f * 4), f * 3, 0);
          mist.material.opacity = 0.24 * (1 - f);
        });
      }
    }
    return (g) => {
      const s = g.sim;
      props.forEach((o, i) => {
        const b = m.blocks[i];
        o.visible = !b.gone;
        o.position.set(b.x, b.y, b.z);
      });
      animated.forEach((f) => f(s, g));
      for (let j = 0; j < lights.length; j++)
        lights[j].visible =
          m.event === 'beat' ? Math.sin(j + s * 7) > 0.01 : j % 5 || Math.sin(s * 12) > -0.86;
    };
  }
  // MP_SHOULDER. Resolve the entire boom from the current pivot after smoothing.
  // Wall approach is immediate. Retreat is damped. Aim uses this exact camera ray.
  function boom(g, distance = 3.56, shoulder = 0.68, pivot, heading = g.p.yaw, pitch = g.p.pitch) {
    const p = g.p,
      low = p.pose === 'slide' || p.pose === 'prone' || p.pose === 'roll',
      fly = p.pose === 'fly';
    const v = Pain.vector(heading, pitch),
      a = { x: p.x, y: p.y + (pivot ?? (low ? 0.91 : fly ? 1.15 : p.duck ? 1.36 : 1.79)), z: p.z };
    const d = {
      x: -v.x * distance + Math.cos(heading) * shoulder * p.shoulder,
      y: -v.y * distance + 0.17,
      z: -v.z * distance + Math.sin(heading) * shoulder * p.shoulder,
    };
    const t = Math.max(0, trace(g.map.blocks, a, d, 0.169).t - 0.012);
    const x = a.x + d.x * t,
      z = a.z + d.z * t;
    return { x, y: clamp(a.y + d.y * t, g.map.height(z) + 0.24, g.map.height(z) + g.map.high - 0.42), z, t };
  }
  class View {
    constructor(canvas) {
      this.renderer = new T.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      this.camera = new T.PerspectiveCamera(58, 1, 0.048, 105);
    }
    resize(quality = 1) {
      this.camera.aspect = innerWidth / innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(
        Math.min(devicePixelRatio, 1.45, Math.sqrt(1900000 / (innerWidth * innerHeight))) * quality,
      );
      this.renderer.setSize(innerWidth, innerHeight, false);
    }
    load(g) {
      if (this.scene) {
        const res = new Set();
        this.scene.traverse((o) => {
          if (o.isInstancedMesh) o.dispose();
          if (o.geometry) res.add(o.geometry);
          if (o.material) {
            res.add(o.material);
            if (o.material.map) res.add(o.material.map);
          }
        });
        res.forEach((o) => o.dispose());
      }
      const scene = (this.scene = new T.Scene()),
        m = g.map,
        k = (this.kit = kitFor(scene)),
        { box, oval, root, plane } = k;
      scene.background = new T.Color(m.theme === 'dream' ? 0x27132d : 0x152639);
      scene.fog = new T.FogExp2(scene.background, 0.029);
      scene.add((this.ambient = new T.HemisphereLight(0xc2d9fa, 0x61505b, 1.37)));
      const key = new T.DirectionalLight(0xffe3b6, 1.41);
      key.position.set(-3, 6, -4);
      scene.add(key);
      scene.add(
        (this.rim = new T.PointLight(0x91cdff, 21, 9)),
        (this.neon = new T.PointLight(palette[m.index][2], 58, 14)),
      );
      this.world = buildWorld(scene, k, m);
      const shadow = canvasMap(64, 64, (c) => {
        const a = c.createRadialGradient(32, 32, 4, 32, 32, 32);
        a.addColorStop(0, '#000000ed');
        a.addColorStop(1, '#00000000');
        c.fillStyle = a;
        c.fillRect(0, 0, 64, 64);
      });
      this.rigs = [g.p, ...g.enemies].map((o) => {
        const rig = actor(k, o.kind);
        rig.shadow = plane(root, shadow, 0, 0, 0, 1.63, 1.28);
        rig.shadow.rotation.x = -pi / 2;
        return rig;
      });
      this.fx = Array.from({ length: 128 }, () => box(root, 0, 0, 0, 1, 1, 1, ivory, true));
      this.burgers = Array.from({ length: 10 }, () => {
        const bun = k.group();
        for (const [y, c] of [
          [-0.074, 0xd68d38],
          [-0.028, 0x6a3117],
          [0.011, 0x8ac632],
          [0.07, 0xe7ac4f],
        ])
          oval(bun, 0, y, 0, 0.32, 0.099, 0.32, c);
        return bun;
      });
      this.shots = Array.from({ length: 80 }, () => box(root, 0, 0, 0, 0.03, 0.03, 0.51, amber, true));
      this.marks = Array.from({ length: 48 }, () => oval(root, 0, 0, 0, 0.083, 0.083, 0.083, ink));
      this.drops = Array.from({ length: m.outside || m.event === 'dream' ? 420 : 0 }, () =>
        box(root, 0, 0, 0, 0.015, m.index >= 7 ? 0.032 : 0.28, 0.015, 0x97b0c0, true),
      );
      this.distance = 3.55;
      this.offset = 0.71;
      this.follow = 1.79;
      this.orbit = 0;
    }
    draw(g, dt) {
      const { p, map: m, sim: s } = g,
        cam = this.camera,
        fly = p.pose === 'fly',
        smooth = 1 - Math.exp(-dt * 10);
      this.world(g);
      const event = g.trigger >= 0 && s - g.trigger < 5;
      this.ambient.intensity = event && ['blackout', 'power'].includes(m.event) ? 0.48 : 1.02;
      this.neon.position.set(Math.sin(s * 0.56) * 3, p.y + 3, p.z - 6);
      this.neon.intensity =
        m.event === 'beat'
          ? 66 + Math.sin(s * 8) * 45
          : event && m.event === 'alarm'
            ? 96 + Math.sin(s * 12) * 82
            : 52;
      this.rim.position.set(p.x + 2, p.y + 2.8, p.z + 0.4);
      this.rim.color.setHex(p.kick > 0.07 ? 0xffac51 : 0x91cdff);
      this.rim.intensity = 21 + p.kick * 260;
      this.distance += ((fly ? 4.36 : g.scale < 1 ? 2.94 : 3.57) + p.sprint * 0.39 - this.distance) * smooth;
      this.offset += ((innerWidth < innerHeight ? 0.39 : 0.73) - this.offset) * smooth;
      this.follow +=
        ((['slide', 'roll', 'prone'].includes(p.pose) ? 0.91 : fly ? 1.15 : p.duck ? 1.36 : 1.79) -
          this.follow) *
        smooth;
      this.orbit += ((g.inspect ? pi : 0) - this.orbit) * smooth;
      const yaw = p.yaw + this.orbit;
      const pitch = p.pitch + (-0.11 - p.pitch) * (this.orbit / pi);
      g.orbiting = this.orbit > 0.075;
      const eye = boom(
        g,
        this.distance - this.orbit * 0.5,
        this.offset * (1 - this.orbit / pi),
        this.follow - this.orbit * 0.086,
        yaw,
        pitch,
      );
      g.eye = eye;
      cam.position.set(eye.x, eye.y, eye.z);
      const tilt = m.event === 'dream' ? Math.sin(s) * 0.084 : 0;
      cam.rotation.set(
        pitch,
        -yaw,
        tilt + g.gait.roll + (fly ? 0.052 * Math.sin(p.diveYaw - p.yaw) : 0),
        'YXZ',
      );
      cam.fov +=
        ((g.scale < 1 ? 53 : 59) +
          p.sprint * 5 +
          p.kick * 13 +
          (innerHeight > innerWidth ? 9 : 0) -
          cam.fov) *
        smooth;
      cam.updateProjectionMatrix();
      [p, ...g.enemies].forEach((o, i) => {
        const rig = this.rigs[i];
        rig.root.visible = i ? o.dead < 3.5 : eye.t > 0.27;
        rig.pose(!i && g.orbiting ? { ...o, pitch } : o);
        rig.shadow.visible = rig.root.visible;
        rig.shadow.position.set(o.x, m.height(o.z) + 0.028, o.z);
      });
      const colors = {
        shell: gold,
        flash: 0xffeca3,
        glass: 0xb7eaff,
        smoke: 0x9b9a97,
        dust: 0x827873,
        spark: 0xffb23e,
        aid: 0x78ffa0,
        debris: oak,
      };
      this.fx.forEach((o, i) => {
        const f = g.effects[i];
        o.visible = !!f;
        if (!f) return;
        const l = f.kind === 'smoke' ? 0.34 : f.kind === 'flash' ? 0.28 : f.kind === 'debris' ? 0.155 : 0.047;
        o.position.set(f.x, f.y, f.z);
        o.rotation.set(f.life * 11, 0, i + f.life * 7);
        o.scale.set(l * 0.58, l * 1.6, l * 0.6);
        o.tint.setHex(colors[f.kind]);
      });
      this.marks.forEach((o, i) => {
        const f = g.marks[i];
        o.visible = !!f;
        if (f) o.position.set(f.x, f.y, f.z);
      });
      let burger = 0;
      this.shots.forEach((o, i) => {
        const q = g.shots[i];
        o.visible = !!q && q.gun !== 11;
        if (!q) return;
        if (q.gun === 11 && burger < this.burgers.length) {
          const bun = this.burgers[burger++];
          bun.position.set(q.x, q.y, q.z);
          bun.rotation.x = s * 5;
          bun.visible = true;
          return;
        }
        o.position.set(q.x, q.y, q.z);
        o.lookAt(q.x + q.vx, q.y + q.vy, q.z + q.vz);
        const r = q.gun >= 10 ? 0.21 : 0.029;
        o.scale.set(r, r, q.gun >= 10 ? 0.24 : 0.57);
        o.tint.setHex(q.enemy ? 0xff6141 : q.gun === 11 ? 0xce8435 : 0xffe7a0);
      });
      for (; burger < this.burgers.length; burger++) this.burgers[burger].visible = false;
      this.drops.forEach((o, i) => {
        const snow = m.index >= 7,
          x = ((i * 3.827) % (2 * m.w)) - m.w,
          z = -m.b - ((i * 7.33) % (m.l - m.b));
        o.position.set(x + Math.sin(s + i) * 0.58, m.rise + 9 - ((i * 0.917 + s * (snow ? 1.4 : 14)) % 9), z);
        o.rotation.z = 0.11;
      });
      this.kit.flush();
      this.renderer.render(this.scene, cam);
    }
  }
  Object.assign(Pain, { View, boom });
})();

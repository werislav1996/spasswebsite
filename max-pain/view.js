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
  // MP_NOIR. Grade lit surfaces in linear space. Lettering, HUD and emissive
  // sights remain on their original materials. No colour pass or depth copy.
  function noirMaterial(material, exposure, patterns = null) {
    material.customProgramCacheKey = () => (patterns ? 'pain-figures' : 'pain-room');
    material.onBeforeCompile = (shader) => {
      shader.uniforms.painTime = exposure;
      if (patterns) {
        Pain.surfaces.shader(shader, patterns);
        shader.vertexShader =
          'attribute float painRole; varying float vRole;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\nvRole = painRole;',
          );
        shader.fragmentShader = 'varying float vRole;\n' + shader.fragmentShader;
      }
      // A cool key from camera right catches leather folds and the edges of
      // a raised gun. The other shoulder picks up warm light from the street.
      const edge = patterns
        ? `
        if (vRole > 0.0) {
          float edge = 1.0 - abs(dot(normal, normalize(vViewPosition)));
          float side = smoothstep(-0.54, 0.58, normal.x);
          vec3 rim = mix(vec3(1.0, 0.43, 0.16), vec3(0.32, 0.78, 1.0), side);
          float lift = smoothstep(-0.64, 0.18, normal.y);
          outgoingLight += rim * (0.105 + 0.12 * painTime) * edge * edge * lift * vRole;
          outgoingLight += diffuseColor.rgb * (0.14 + 0.1 * painTime);
        }`
        : '';
      shader.fragmentShader =
        'uniform float painTime;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          float paper = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
          float ink = 1.0 - smoothstep(0.022, 0.22, paper);
          vec3 shade = mix(vec3(1.12, 1.025, 0.96), vec3(0.76, 0.89, 1.09), ink);
          vec3 focusShade = mix(vec3(1.27, 1.14, 0.91), vec3(0.41, 0.75, 1.07), ink);
          outgoingLight *= mix(shade, focusShade, painTime);
          outgoingLight += vec3(0.001, 0.002, 0.004) * ink;
          ${edge}
          #include <opaque_fragment>
        `,
        );
    };
    return material;
  }
  // One instanced draw per material / primitive, including articulated actors.
  function kitFor(scene, patterns) {
    const geo = {},
      batches = new Map(),
      tex = new Map(),
      loader = new T.TextureLoader();
    const exposure = { value: 0 };
    const flat = new T.MeshBasicMaterial(),
      lit = noirMaterial(new T.MeshLambertMaterial(), exposure, patterns);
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
            : key === 'shard'
              ? new T.TetrahedronGeometry(0.65)
              : key === 'puff'
                ? new T.IcosahedronGeometry(0.5)
                : key === 'oval'
                  ? new T.SphereGeometry(0.5, 12, 9)
                  : new T.CylinderGeometry(0.5 * taper, 0.5, 1, 10);
      const id = key + (glow ? '*' : '');
      if (!batches.has(id)) batches.set(id, { shape: geo[key], mat: glow ? flat : lit, parts: [] });
      o.shapeKey = key;
      o.tint = new T.Color(c);
      batches.get(id).parts.push(o);
      return o;
    }
    const box = (...args) => primitive('box', ...args),
      oval = (...args) => primitive('oval', ...args);
    const bar = (p, x, y, z, w, h, d, c, t = 1) => primitive('bar' + t, p, x, y, z, w, h, d, c, false, t);
    function effectPool() {
      // 128 simultaneous effects, batched by geometry. No meshes per shot.
      const pool = Array.from({ length: 128 }, () => {
        const part = group();
        part.tint = new T.Color();
        return part;
      });
      const fx = {};
      for (const name of ['shard', 'puff', 'bar1', 'box']) {
        const glow = name !== 'puff';
        const sample = primitive(name, root, 0, 0, 0, 1, 1, 1, ivory, glow);
        root.remove(sample);
        const batch = batches.get(name + (glow ? '*' : ''));
        batch.parts.pop();
        fx[name] = batch.dynamic = [];
      }
      return {
        clear() {
          for (const list of Object.values(fx)) list.length = 0;
        },
        get(name, index) {
          const part = pool[index];
          fx[name].push(part);
          return part;
        },
      };
    }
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
      // MP_SIGN_PASS. A printed panel is flat. One pass shows either
      // side, including the back of a swaying sign seen from the hall.
      const panel = plane(p, tex.get(key), x, y, z, w, h, rot);
      panel.material.forceSinglePass = true;
      return panel;
    }
    function flush() {
      root.updateMatrixWorld(true);
      for (const b of batches.values()) {
        if (!b.mesh) {
          b.mesh = new T.InstancedMesh(b.shape, b.mat, b.parts.length + (b.dynamic ? 128 : 0));
          if (b.mat === lit) {
            b.roles = new T.InstancedBufferAttribute(new Float32Array(b.mesh.count), 1);
            b.shape.setAttribute('painRole', b.roles);
            b.surfaces = new T.InstancedBufferAttribute(new Float32Array(b.mesh.count * 4), 4);
            b.shape.setAttribute('painSurface', b.surfaces);
            b.parts.forEach((part, index) => {
              part.surface = Pain.surfaces.describe(part, index);
            });
          }
          b.mesh.frustumCulled = false;
          scene.add(b.mesh);
        }
        let n = 0;
        outer: for (const o of b.parts) {
          let role = 0;
          for (let u = o; u; u = u.parent) {
            if (!u.visible) continue outer;
            if (u.actorRole) role = u.actorRole === 'martin' ? 1 : 0.84;
          }
          if (b.roles) {
            b.roles.setX(n, role);
            // Visibility compacts each batch. Move the finish with its matrix.
            const f = o.surface;
            if (f) b.surfaces.setXYZW(n, f[0], f[1], f[2], f[3]);
            else b.surfaces.setXYZW(n, 0, 0, 0, 0);
          }
          b.mesh.setMatrixAt(n, o.matrixWorld);
          b.mesh.setColorAt(n++, o.tint);
        }
        if (b.dynamic)
          for (const o of b.dynamic) {
            if (b.roles) {
              b.roles.setX(n, 0);
              b.surfaces.setXYZW(n, 0, 0, 0, 0);
            }
            b.mesh.setMatrixAt(n, o.matrixWorld);
            b.mesh.setColorAt(n++, o.tint);
          }
        if (b.roles) b.roles.needsUpdate = b.surfaces.needsUpdate = true;
        b.mesh.count = n;
        b.mesh.instanceMatrix.needsUpdate = true;
        if (n) b.mesh.instanceColor.needsUpdate = true;
      }
    }
    return { exposure, swingLeaves: [], effectPool, root, group, box, bar, oval, plane, face, label, flush };
  }
  // MP_PASSAGES. The structural frame stays in place while individual leaves
  // pivot, slide into a pocket or wind into a roller housing.
  function passage(k, b, p, animated) {
    const { box, oval, bar, group, label } = k,
      { style, w, h } = b;
    const wood = ['oak', 'room', 'splinter', 'velvet'].includes(style),
      warm = wood || style === 'swing',
      roller = style === 'roller',
      rail = warm ? 0x432526 : 0x192630,
      edge = warm ? 0xc18c51 : 0x84929b,
      enamel =
        {
          oak: 0x8c4930,
          splinter: 0x865339,
          room: 0x643425,
          fire: 0x962b24,
          velvet: 0x620e29,
          cold: 0x8daab1,
          ice: 0x7cc5d0,
          swing: 0x277171,
          security: 0x334456,
          lift: 0x687883,
          vault: 0x4f555c,
        }[style] || steel,
      leafH = h - 0.075;
    const reveal = b.back !== undefined;
    if (reveal) {
      box(p, 0, h / 2, -0.153, w, h, 0.035, 0x0a1117);
      const inside = style === 'lift' ? 0x73513a : style === 'ice' ? 0x4b7d99 : 0x243242;
      box(p, 0, h * 0.49, -0.129, w * 0.91, h * 0.89, 0.012, inside);
      for (const s of [-1, 1]) box(p, s * w * 0.43, h * 0.48, -0.115, 0.041, h * 0.82, 0.024, rail);
      box(p, 0, h * 0.91, -0.102, w * 0.67, 0.055, 0.03, warm ? amber : blue, true);
      if (style === 'lift') {
        box(p, 0, 1.02, -0.095, w * 0.91, 0.062, 0.08, gold);
        for (const s of [-1, 1]) box(p, s * w * 0.33, h * 0.5, -0.11, 0.021, h * 0.76, 0.02, edge);
      } else if (style === 'vault') {
        for (const y of [0.44, 1, 1.56]) box(p, 0, y, -0.102, w * 0.84, 0.06, 0.02, steel);
      } else
        for (let j = 0; j < 5; j++)
          box(p, 0, 0.064 + j * 0.1, -0.113, w * (0.88 - j * 0.066), 0.044, 0.015, steel);
    }
    for (const side of [-1, 1]) {
      box(p, side * (w / 2 + 0.038), h / 2, 0, 0.095, h + 0.1, 0.5, rail);
      box(p, side * (w / 2 + 0.066), h / 2, 0.249, 0.038, h, 0.044, edge);
      if (roller || style === 'security')
        for (let y = 0.17; y < 1.24; y += 0.24)
          box(p, side * (w / 2 + 0.034), y, 0.269, 0.124, 0.105, 0.029, amber).rotation.z = 0.34 * side;
    }
    box(p, 0, h + 0.047, 0, w + 0.18, 0.13, 0.48, rail);
    box(p, 0, 0.015, 0, w + 0.08, 0.03, 0.36, edge);
    box(p, 0, h + 0.124, 0.25, w + 0.18, 0.036, 0.052, edge);
    const badge = Math.min(w + 0.01, Math.max(0.85, b.title.length * 0.143));
    if (style !== 'room') {
      box(p, 0, h + 0.344, 0.213, badge + 0.128, 0.421, 0.15, rail);
      label(
        p,
        b.title,
        0,
        h + 0.349,
        0.297,
        badge,
        0.352,
        warm ? 0xffdc95 : ivory,
        style === 'fire' ? 0x2a5e46 : style === 'velvet' ? 0x791235 : rail,
      );
    }
    if (b.kind === 'gate' || style === 'lift' || b.kind === 'shutter') {
      box(p, w / 2 + 0.176, 1.27, 0.263, 0.198, 0.342, 0.064, rail);
      const light = box(p, w / 2 + 0.176, 1.33, 0.304, 0.114, 0.054, 0.026, red, true);
      box(p, w / 2 + 0.176, 1.195, 0.317, 0.08, 0.071, 0.038, ivory);
      animated.push((s, g) =>
        light.tint.setHex(
          b.unlocked || b.gone || b.aperture > 0.1 || (style === 'lift' && g.linked) ? 0x89f8bc : 0xff322a,
        ),
      );
    }
    if (b.facade) {
      const canopy = b.facade + 0.28;
      box(p, 0, 3.82, 0.36, canopy, 0.22, 1.9, rail);
      box(p, 0, 3.72, 1.273, canopy, 0.18, 0.09, style === 'oak' ? gold : red);
      for (const s of [-1, 1]) {
        const x = (s * (b.facade + w)) / 4,
          size = (b.facade - w) / 2 - 0.78;
        box(p, x, 1.94, 0.301, size, 1.72, 0.11, rail);
        box(p, x, 1.94, 0.372, size - 0.13, 1.53, 0.043, 0x38556a);
        for (let i = 0; i < 4; i++) box(p, x, 1.44 + i * 0.32, 0.419, size - 0.086, 0.056, 0.045, edge);
        box(p, x, 1.91, 0.433, 0.071, 1.59, 0.051, rail);
        box(p, x, 3.58, 0.49, 1.25, 0.041, 0.21, amber, true);
      }
    }
    if (style === 'train') return;
    if (roller) {
      const parts = [];
      box(p, 0, h - 0.015, 0, w + 0.28, 0.31, 0.59, steel);
      const count = Math.ceil(h / 0.204),
        dy = h / count;
      for (let i = 0; i < count; i++) {
        const slat = group(p);
        parts.push(slat);
        box(slat, 0, 0, 0, w - 0.02, dy - 0.009, 0.14, i === 0 ? amber : i % 4 === 0 ? 0x43535d : 0x51616a);
        box(slat, 0, dy * 0.34, 0.073, w - 0.015, 0.018, 0.019, 0x849395);
        if (i === 1)
          for (let x = -w / 2 + 0.19; x < w / 2 - 0.12; x += 0.34)
            box(slat, x, 0, 0.075, 0.18, dy, 0.018, ink).rotation.z = -0.48;
      }
      animated.push(() => {
        const y = Pain.ease(b.aperture) * (h + 0.02);
        parts.forEach((part, i) => {
          part.position.y = (i + 0.5) * dy + y;
          part.visible = part.position.y < h - 0.015;
        });
      });
      return;
    }
    const slide = ['glass', 'security', 'ice', 'cold', 'lift', 'vault'].includes(style);
    const split = slide || w > 1.98,
      width = w / (split ? 2 : 1);
    for (const side of split ? [-1, 1] : [-1]) {
      const pivot = group(p),
        leaf = group(pivot);
      pivot.position.set((side * w) / 2, 0, reveal ? 0.112 : 0);
      leaf.position.x = (-side * width) / 2;
      if (style === 'swing') k.swingLeaves.push({ pivot, door: b, side });
      const size = width - 0.028;
      if (style === 'glass') {
        const sheet = new T.Mesh(
          new T.BoxGeometry(size, leafH, 0.049),
          new T.MeshPhongMaterial({ color: 0x8bb9c3, opacity: 0.38, transparent: true, depthWrite: false }),
        );
        sheet.position.y = h / 2;
        leaf.add(sheet);
        for (const s of [-1, 1]) box(leaf, s * size * 0.48, h / 2, 0, 0.067, leafH, 0.11, rail);
        for (const y of [0.1, 1.03, h - 0.095]) box(leaf, 0, y, 0, size, 0.11, 0.118, edge);
        for (let j = 0; j < 5; j++)
          box(leaf, (j - 2) * size * 0.165, 1.43, 0.048, size * 0.139, 0.057, 0.023, ivory);
      } else {
        box(leaf, 0, h / 2, 0, size, leafH, 0.12, enamel);
        if (wood) {
          for (const y of [0.61, h - 0.71]) {
            box(leaf, 0, y, 0.067, size * 0.8, 0.87, 0.032, rail);
            box(leaf, 0, y, 0.087, size * 0.745, 0.803, 0.032, enamel);
            for (const s of [-1, 1]) box(leaf, s * size * 0.338, y, 0.11, 0.014, 0.721, 0.015, edge);
          }
          for (const y of [0.24, h - 0.31]) bar(leaf, side * size * 0.48, y, 0.066, 0.06, 0.179, 0.06, gold);
          if (style === 'room' || (style === 'splinter' && b.title.startsWith('4B'))) {
            label(
              leaf,
              style === 'room' ? '306' : '4B',
              0,
              h * 0.718,
              0.126,
              0.53,
              0.206,
              0xf3ce7c,
              0x382822,
            );
            oval(leaf, 0, 1.48, 0.103, 0.055, 0.055, 0.038, gold);
          }
          if (style === 'splinter') {
            for (let j = 0; j < 9; j++) {
              const sliver = box(
                leaf,
                size * 0.411 - 0.047 * Math.sin(j * 8),
                0.81 + j * 0.061,
                0.123,
                0.28 - (j % 3) * 0.046,
                0.042,
                0.019,
                j % 2 ? 0xd2985a : ink,
              );
              sliver.rotation.z = Math.sin(j * 7) * 0.65;
            }
          }
          if (style === 'velvet')
            for (let j = 0; j < 5; j++) bar(leaf, (j - 2) * 0.17, 1.22, 0.115, 0.053, 2.19, 0.053, 0x911931);
        } else if (style === 'swing' || style === 'fire') {
          if (style === 'swing') {
            for (const [z, d, c] of [
              [0.069, 0.466, edge],
              [0.095, 0.369, ink],
              [0.104, 0.311, 0x608797],
            ])
              bar(leaf, 0, h * 0.686, z, d, 0.029, d, c).rotation.x = pi / 2;
          } else {
            box(leaf, 0, h * 0.68, 0.081, 0.36, 0.62, 0.037, rail);
            box(leaf, 0, h * 0.68, 0.109, 0.29, 0.55, 0.027, 0x587889);
            for (let i = 0; i < 3; i++) box(leaf, 0, h * 0.62 + i * 0.143, 0.127, 0.29, 0.014, 0.016, steel);
          }
          box(leaf, 0, 0.31, 0.07, size * 0.93, 0.43, 0.033, edge);
          box(leaf, 0, 0.988, 0.129, size * 0.83, 0.1, 0.117, ivory);
        } else if (style === 'lift') {
          for (let j = 0; j < 5; j++)
            box(leaf, (j - 2) * size * 0.177, h / 2, 0.065, 0.012, leafH * 0.98, 0.015, 0x91a6b1);
          box(leaf, side * size * 0.454, h / 2, 0.078, 0.041, leafH, 0.055, rail);
        } else if (style === 'cold' || style === 'ice') {
          for (let j = 0; j < 8; j++)
            box(
              leaf,
              0,
              0.27 + (j * (h - 0.46)) / 8,
              0.081,
              size * 0.96,
              0.039,
              0.053,
              style === 'ice' ? 0xc3f3ff : ivory,
            );
          box(leaf, side * size * 0.373, h * 0.5, 0.092, 0.11, leafH, 0.072, steel);
          for (const y of [0.63, h - 0.6]) box(leaf, 0, y, 0.121, size * 0.93, 0.115, 0.068, ivory);
        } else {
          for (const s of [-1, 1]) box(leaf, s * size * 0.431, h * 0.5, 0.074, 0.072, leafH, 0.042, rail);
          for (const y of [0.33, h - 0.33]) box(leaf, 0, y, 0.101, size, 0.13, 0.071, edge);
          if (style === 'vault') {
            bar(leaf, 0, 1.3, 0.107, 0.62, 0.119, 0.62, rail).rotation.x = pi / 2;
            for (let j = 0; j < 3; j++)
              box(leaf, 0, 1.3, 0.202, 0.638, 0.05, 0.084, edge).rotation.z = (j * pi) / 3;
          } else
            for (let j = 0; j < 4; j++)
              box(leaf, 0, h * 0.57 + j * 0.086, 0.089, size * 0.57, 0.05, 0.035, ink);
        }
      }
      if (!['lift', 'fire', 'swing', 'vault'].includes(style)) {
        for (const front of [-1, 1]) {
          const x = -side * size * 0.325;
          box(leaf, x, 1.078, front * 0.134, 0.082, slide ? 0.54 : 0.231, 0.069, edge);
          if (!slide) box(leaf, x + side * 0.076, 1.134, front * 0.182, 0.207, 0.05, 0.061, gold);
        }
      }
      // Conceal each strip as it travels behind the jamb. Keep the handle
      // and the vision panels at full width until they reach the pocket.
      const strips = slide
        ? leaf.children.map((part) => ({
            part,
            x: part.position.x,
            scale: part.scale.x,
            span: part.isMesh ? size : part.scale.x,
            tilted: part.rotation.z !== 0 || part.rotation.x !== 0,
          }))
        : [];
      let last = -1;
      animated.push(() => {
        const q = Pain.ease(b.aperture);
        if (last === q) return;
        last = q;
        if (!slide) {
          pivot.rotation.y = side * q * (reveal ? 1.49 : -1.56);
          return;
        }
        pivot.visible = q < 0.999;
        leaf.position.x = side * width * (q - 0.5);
        for (const { part, x, scale, span, tilted } of strips) {
          const reveal = clamp(width * (0.5 - q) - side * x + span / 2, 0, span);
          part.visible = tilted ? reveal > span * 0.72 : reveal > 0.001;
          if (!part.visible || tilted) continue;
          part.position.x = x - (side * (span - reveal)) / 2;
          part.scale.x = (scale * reveal) / span;
        }
      });
    }
  }
  function fittings(k, m, animated) {
    const { box, bar, oval, root, group, label } = k;
    // Recessed traffic mouths are open all the way to the dark end of
    // the service road. Bollards and stripes identify the playable edge.
    for (const { x, z, span, side: s } of m.lanes) {
      box(root, x + s * 3, -0.07, z, 6.55, 0.13, span, 0x27303a);
      box(root, x + s * 5.9, 1.53, z, 0.22, 3.33, span, 0x060a12);
      box(root, x + s * 3, 3.22, z, 6, 0.16, span, ink);
      for (const sign of [-1, 1]) {
        box(root, x + s * 3, 1.55, z + (span / 2) * sign, 6, 3.32, 0.16, 0x262e38);
        for (let j = 0; j < 9; j++)
          box(
            root,
            x - s * 0.217,
            0.17 + j * 0.35,
            z + (sign * span) / 2,
            0.092,
            0.346,
            0.192,
            j % 2 ? ink : amber,
          );
        for (let j = 0; j < 4; j++)
          box(
            root,
            x + s * (0.45 + j * 1.3),
            2.61,
            z + sign * (span / 2 - 0.11),
            0.67,
            0.063,
            0.065,
            0xf7a340,
            true,
          );
      }
      label(
        root,
        s < 0 ? 'EINFAHRT' : 'AUSFAHRT',
        x - s * 0.22,
        3.59,
        z,
        2.69,
        0.49,
        ivory,
        0x235060,
        (-s * pi) / 2,
      );
    }
    for (const { left, right, steps } of m.wings) {
      if (steps)
        for (let i = 0; i < steps; i++) {
          const y = (m.rise * (i + 0.85)) / steps,
            z = -m.b - (6 * (i + 0.5)) / steps;
          box(
            root,
            (left + right) / 2,
            y - 0.075,
            z,
            right - left,
            0.15,
            6 / steps + 0.012,
            m.theme === 'hotel' ? 0x876455 : steel,
          );
          box(
            root,
            (left + right) / 2,
            y - 0.022,
            z + 3 / steps,
            right - left,
            0.039,
            0.034,
            m.theme === 'club' ? red : ivory,
          );
        }
      for (const s of [-1, 1]) {
        const x = s < 0 ? left + 0.089 : right - 0.089;
        for (let j = 0; j <= 6; j++)
          box(root, x, m.height(-m.b - j) + 0.49, -m.b - j, 0.068, 0.98, 0.069, steel);
        const hand = box(
          root,
          x,
          m.rise / 2 + 1,
          -m.b - 3,
          0.097,
          0.093,
          Math.hypot(6, m.rise),
          steps ? gold : amber,
        );
        hand.rotation.x = Math.atan2(m.rise, 6);
      }
    }
    if (m.theme === 'home') {
      const table = m.blocks.find((o) => o.kind === 'table' && o.x === 4);
      const dishes = group();
      dishes.position.set(table.x, table.h, table.z);
      animated.push(() => (dishes.visible = !table.gone));
      bar(dishes, -0.41, 0.026, 0.11, 0.57, 0.045, 0.57, ivory);
      box(dishes, -0.43, 0.069, 0.11, 0.39, 0.053, 0.32, 0xc19666).rotation.y = 0.38;
      for (let i = 0; i < 8; i++)
        oval(dishes, -0.66 + i * 0.06, 0.102, 0.097 + 0.086 * Math.sin(i), 0.082, 0.022, 0.052, red);
      bar(dishes, 0.5, 0.11, 0.34, 0.211, 0.212, 0.211, 0xefe3cb);
      bar(dishes, 0.5, 0.215, 0.34, 0.167, 0.009, 0.167, 0x35190f);
      oval(dishes, 0.614, 0.127, 0.34, 0.106, 0.146, 0.047, ivory);
      for (let j = 0; j < 12; j++)
        oval(
          root,
          2.72 - j * 0.179,
          0.012,
          -5.54 + 0.112 * Math.cos(j * 6.67),
          0.102 + j * 0.004,
          0.012,
          0.064,
          0x762523,
        );
      bar(root, 3.67, 0.066, -4.141, 0.46, 0.124, 0.46, red, 0.74);
      bar(root, 3.67, 0.127, -4.141, 0.389, 0.027, 0.389, 0x774526);
      // A charcoal line of paw prints from the open window to the lino.
      for (let i = 0; i < 6; i++)
        oval(root, -7.4 + i * 0.192, 0.009, -1.81 + 0.09 * Math.cos(i * 3.1), 0.091, 0.012, 0.126, 0x354157);
      for (let j = 0; j < 7; j++)
        box(root, -6.48 + j * 0.89, 1.29, -6.935, 0.879, 1.333, 0.039, j % 2 ? 0xd1c4ac : 0xaeab93);
      box(root, -3.7, 1.39, -6.728, 5.99, 0.062, 0.447, oak);
      for (let i = 0; i < 6; i++)
        bar(root, -5.6 + i * 0.338, 1.54, -6.58, 0.16, 0.254, 0.16, i % 2 ? 0x87322c : ivory);
      box(root, -3.7, 1.98, -6.734, 6.04, 0.09, 0.438, oak);
      for (let x = -6.49; x < -1.56; x += 0.89) {
        box(root, x, 2.62, -6.72, 0.865, 1.18, 0.5, 0x563a30).finish = 'oak';
        box(root, x, 2.62, -6.456, 0.81, 1.114, 0.045, 0xa16542).finish = 'oak';
        box(root, x + 0.28, 2.19, -6.411, 0.051, 0.217, 0.05, ivory);
      }
    }
    if (m.theme === 'metro') {
      label(root, 'SBB  /  Tickets', -8.66, 2.59, -6.29, 2.74, 0.54, ivory, 0x133d82);
      label(root, 'Fundbüro', -8.76, 2.69, -46.72, 3.04, 0.51, ivory, 0x133d82);
    }
    if (m.theme === 'club') label(root, 'WC', 8.18, 2.44, -19.014, 1.46, 0.62, 0xffb7d5, 0x300d28);
    if (m.theme === 'diner') label(root, 'KÜHLRAUM', 6.83, 2.28, -19.08, 2.03, 0.41, ink, ivory);
    if (m.theme === 'office') label(root, 'ARCHIV  ·  17', -9.12, 2.57, -21.843, 2.62, 0.464, ink, ivory);
    if (m.theme === 'depot') label(root, 'ZOLL', -11.04, 2.2, -52.99, 3.57, 0.68, ink, amber);
  }
  function floorMap(m) {
    const density = 42,
      random = Pain.surfaces.rng(3219 + m.index);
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
          g.fillStyle = 'rgba(0,0,0,' + (random() * 0.24 + 0.08) + ')';
          g.fillRect(x, y, d - 1, tile - 1);
          g.fillStyle = 'rgba(255,255,255,.12)';
          g.fillRect(x, y, d, 1);
        }
      }
      const finishes = {
        rug: ['#601f22', '#a97d50'],
        runner: ['#5c2330', '#a28855'],
        tile: ['#3c5259', '#91a4a1'],
        frost: ['#617f91', '#92c6d1'],
        wood: ['#523729', '#755540'],
        check: ['#c9bd9d', '#3b3636'],
        disco: ['#2a183b', '#913859'],
        hazard: ['#2e3640', '#c28a38'],
      };
      // Plan coordinates are in metres. Material boundaries, bays and the
      // tyre tread share the same origin and scale as their collision boxes.
      g.save();
      g.translate(m.w * density, m.l * density);
      g.scale(density, density);
      for (const zone of m.zones) {
        const { left, right, start, end, finish } = zone,
          [base, trim] = finishes[finish],
          dx = right - left,
          dz = end - start;
        g.save();
        g.translate(left, -end);
        g.beginPath();
        g.rect(0, 0, dx, dz);
        g.clip();
        g.fillStyle = base;
        g.fillRect(0, 0, dx, dz);
        const rug = finish === 'rug' || finish === 'runner';
        if (rug || finish === 'hazard') {
          g.strokeStyle = trim;
          for (const r of [0.071, 0.142, 0.319]) {
            g.lineWidth = r > 0.2 ? 0.04 : 0.024;
            g.strokeRect(r, r, dx - 2 * r, dz - 2 * r);
          }
          if (rug) {
            for (let i = 0.52; i < dx - 0.36; i += 0.36)
              for (const y of [0.227, dz - 0.227]) {
                g.save();
                g.translate(i, y);
                g.rotate(pi / 4);
                g.fillStyle = trim;
                g.fillRect(-0.05, -0.05, 0.1, 0.1);
                g.restore();
              }
            g.translate(dx * 0.5, dz * 0.5);
            g.scale(Math.max(0.2, dx * 0.31), Math.max(0.24, dz * 0.31));
            g.lineWidth = 0.021;
            for (const r of [0.55, 0.95, 1]) {
              g.beginPath();
              g.moveTo(0, -r);
              g.lineTo(r, 0);
              g.lineTo(0, r);
              g.lineTo(-r, 0);
              g.closePath();
              g.stroke();
            }
          } else
            for (let y = 0.38; y < dz; y += 0.61) {
              g.fillStyle = trim;
              g.fillRect(0.16, y, 0.14, 0.28);
              g.fillRect(dx - 0.3, y, 0.14, 0.28);
            }
        } else {
          const span = finish === 'wood' ? 1.92 : finish === 'tile' ? 0.4 : 0.64,
            row = finish === 'wood' ? 0.23 : span;
          for (let j = 0; j < dz / row; j++)
            for (let i = -1; i < dx / span; i++) {
              let x = i * span + (finish === 'wood' ? (j % 3) * 0.64 : 0);
              g.fillStyle =
                finish === 'disco'
                  ? ['#422354', '#662846', '#8b3046', '#253459'][(i + 2 * j + 8) % 4]
                  : (i + j) % 2
                    ? trim
                    : base;
              g.fillRect(x, j * row, span - 0.026, row - 0.026);
              g.strokeStyle = '#10141870';
              g.lineWidth = 0.018;
              g.strokeRect(x, j * row, span, row);
            }
        }
        g.restore();
      }
      if (m.traffic) {
        for (const [i, c] of m.cars.entries()) {
          g.save();
          g.translate(c.x, c.z);
          const side = c.w * 0.5 + 0.47,
            back = -c.d * 0.5 - 0.36;
          g.strokeStyle = '#f0dfb398';
          g.lineWidth = 0.091;
          g.beginPath();
          g.moveTo(-side, -back);
          g.lineTo(-side, back);
          g.lineTo(side, back);
          g.lineTo(side, -back);
          g.stroke();
          g.fillStyle = '#f4dc9daa';
          g.textAlign = 'center';
          g.font = 'bold .41px Arial';
          g.fillText(String(i + 11), 0, back - 0.12);
          g.restore();
        }
        g.fillStyle = '#e8ac449e';
        for (const s of [-1, 1])
          for (let x = -m.w; x < m.w; x += 2.07) g.fillRect(x, m.traffic.z + s * 1.39, 1.29, 0.085);
        for (let x = -m.w + 3; x < m.w; x += 6.8) {
          g.beginPath();
          g.moveTo(x - 0.78, m.traffic.z - 0.32);
          g.lineTo(x + 0.54, m.traffic.z);
          g.lineTo(x - 0.78, m.traffic.z + 0.32);
          g.lineTo(x - 0.23, m.traffic.z);
          g.fill();
        }
      }
      for (const mark of m.items.filter((o) => o.profile)) {
        const car = m.blocks[mark.mount],
          { sign, length, wheelX, wheelZ } = mark.profile;
        for (const side of [-1, 1]) {
          g.save();
          g.translate(car.x + side * wheelX, car.z + sign * wheelZ);
          g.scale(1, sign);
          const grad = g.createLinearGradient(0, 0, 0, length + 0.51);
          grad.addColorStop(0, '#100c0ccc');
          grad.addColorStop(0.82, '#261b16b3');
          grad.addColorStop(1, '#29131100');
          g.strokeStyle = grad;
          g.lineWidth = 0.06;
          g.fillStyle = grad;
          g.fillRect(-0.163, 0, 0.326, length + 0.49);
          for (let i = 0; i < (length + 0.44) / 0.117; i++)
            for (const s of [-1, 1]) {
              g.beginPath();
              g.moveTo(0.018 * s, i * 0.117);
              g.lineTo(0.151 * s, i * 0.117 + 0.056);
              g.stroke();
            }
          g.restore();
        }
      }
      g.restore();
      for (const b of m.blocks) {
        if (
          b.kind === 'wall' ||
          b.style ||
          b.motor ||
          b.gone ||
          b.profile ||
          b.mount !== undefined ||
          b.parent !== undefined
        )
          continue;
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
      if (m.traffic) {
        // Broken reflections directly below the headlamps, along the driving axis.
        for (const car of m.cars)
          for (const side of [-1, 1]) {
            const x = (car.x + m.w + side * car.w * 0.31) * density;
            const y = (m.l + car.z + car.d / 2) * density;
            const glow = g.createLinearGradient(0, y, 0, y + 4.8 * density);
            glow.addColorStop(0, '#ffd99788');
            glow.addColorStop(1, '#ffd99700');
            g.fillStyle = glow;
            for (let j = 0; j < 115; j++) {
              const width = density * (0.16 + 0.45 * Math.abs(Math.sin(j * 17)));
              g.fillRect(x - width / 2, y + (j * density) / 24, width, 1.8);
            }
          }
      }
      Pain.floorDetail(g, m, density, tile);
      // MP_SPILL. Bake broken ribbons of light into the floor, clipped to
      // the real rooms. The stripe pattern never changes with the camera.
      function spill(x, z, width, length, rgb, strength) {
        g.save();
        g.translate((m.w + x) * density, (m.l + z) * density);
        g.scale(width * density, length * density);
        g.globalCompositeOperation = 'screen';
        const pool = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        pool.addColorStop(0, rgb);
        pool.addColorStop(1, '#00000000');
        g.globalAlpha = strength;
        g.fillStyle = pool;
        g.fillRect(-1, -1, 2, 2);
        g.fillStyle = rgb;
        for (let j = 0; j < 58; j++) {
          const y = j / 58;
          const stripe = 0.085 + 0.21 * Math.sin(j * 17.8) ** 2;
          g.globalAlpha = strength * (1 - y) * (j % 5 ? 0.41 : 0.82);
          g.fillRect(0.079 * Math.sin(j * 2.71) - stripe / 2, y, stripe, 0.009);
        }
        g.restore();
      }
      if (m.theme === 'diner') {
        Pain.kitchenFloor(g, m, density);
        spill(-2.85, -6.55, 2.9, 4.1, '#ff973b', 0.7);
        spill(-6, -4.2, 2.35, 3.6, '#78dae4', 0.5);
        spill(3.3, -11.9, 2.05, 3.3, '#c65132', 0.25);
        spill(-6.9, -16.5, 2, 4.3, '#dc3726', 0.44);
        spill(-1.9, -18.7, 3.3, 5.8, '#ff8033', 0.51);
        spill(6.6, -21.36, 2.9, 5.2, '#66d9ff', 0.68);
        spill(0.6, -25.2, 2.4, 4.4, '#ec3347', 0.42);
        spill(m.items[4].x, m.items[4].z, 2.8, 5.7, '#ff8833', 0.52);
      } else if (m.theme === 'hq') {
        spill(4.9, -31.3, 2.55, 4.2, '#6ddfff', 0.49);
        spill(-2.65, -40.4, 2.92, 5, '#ff8230', 0.62);
      } else if (m.traffic || m.theme === 'depot') {
        for (let z = 2.09; z < m.l; z += 6.45) {
          spill(-m.w * 0.59, -z, 3.45, 5.2, '#ffa050', 0.31);
          spill(m.w * 0.59, -z, 3.45, 5.2, '#9be5ff', 0.37);
        }
      } else if (m.theme === 'roof') {
        for (const x of [-2.08, 2.08]) spill(x, -39.44, 1.6, 4.3, '#ff5128', 0.51);
      }
      // Pools of light, streaked wet reflections and blinds.
      for (const bay of m.apertures) {
        const y = (m.l - bay) * density;
        const x = (Math.floor(y / 310) % 2 ? 0.16 : 0.84) * w;
        const grad = g.createRadialGradient(x, y, 0, x, y, 330);
        grad.addColorStop(0, '#80bfff70');
        grad.addColorStop(1, '#10192700');
        g.fillStyle = grad;
        g.fillRect(0, y - 340, w, 680);
        g.save();
        g.translate(x, y);
        g.transform(1, -0.34, 0, 1, 0, 0);
        for (let j = 0; j < (m.traffic || m.carriage ? 0 : 6); j++) {
          g.fillStyle = '#b8deff37';
          g.fillRect(-156, j * 10, 312, 5);
        }
        g.restore();
        for (let j = 0; j < 420; j++) {
          g.fillStyle = j % 2 ? '#ff9e5219' : '#ffb5870e';
          g.fillRect(w - x + (random() - 0.5) * 67, y + random() * 282, random() * 34, 2);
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
        new T.CylinderGeometry(54, 54, 84, 64, 1, true),
        new T.MeshBasicMaterial({ side: T.BackSide, map: city, fog: false, color: 0xa1adbf }),
      );
      const uv = sky.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, 4 * uv.getX(i), 0.5 + (uv.getY(i) - 0.5) * 1.36);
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
    const warmFloor = (m) => ['home', 'hotel', 'diner'].includes(m.theme);
    const floor = new T.Mesh(
      floorGeo,
      new T.MeshPhongMaterial({
        map: floorMap(m),
        specular: m.traffic ? 0x8795a3 : warmFloor(m) ? 0x393237 : 0x536679,
        shininess: m.traffic ? 48 : 26,
      }),
    );
    noirMaterial(floor.material, k.exposure);
    floor.position.z = 1 - m.l / 2;
    scene.add(floor);
    const ceiling = m.outside || m.rise ? m.b : m.l;
    if (m.rise && !m.outside)
      box(root, 0, m.high + m.rise + 0.15, -(m.l + m.b) / 2, 2 * m.w, 0.3, m.l - m.b, 0x26313d).finish =
        'ceiling';
    box(root, 0, m.high + 0.12, 1 - ceiling / 2, 2 * m.w, 0.24, ceiling + 2, 0x323d4a).finish = 'ceiling';

    const warm = ['home', 'hotel', 'hq'].includes(m.theme);
    const industrial = ['depot', 'garage', 'park', 'metro'].includes(m.theme);
    const pitch = warm ? 7.7 : industrial ? 6.45 : m.theme === 'club' ? 4.11 : 8.2;
    for (let z = warm ? 3.4 : 2.09; z < (m.outside ? ceiling : m.l); z += pitch) {
      if (m.rise && z > m.b && z < m.b + 6) continue;
      const height = m.high + m.height(-z);
      if (industrial) box(root, 0, height - 0.19, -z, 2 * m.w, 0.33, 0.41, 0x344050);
      for (const x of [-m.w * 0.59, m.w * 0.59]) {
        if (warm) {
          bar(root, x, height - 0.115, -z, 0.78, 0.221, 0.78, 0x442b21);
          lights.push(oval(root, x, height - 0.229, -z, 0.63, 0.191, 0.63, 0xffdeac, true));
        } else {
          const span = industrial ? 3.37 : 1.8;
          box(root, x, height - 0.45, -z, span, 0.109, 0.49, ink);
          for (const s of [-1, 1]) {
            box(root, x + s * span * 0.37, height - 0.199, -z, 0.027, 0.431, 0.027, steel);
            lights.push(
              box(
                root,
                x,
                height - 0.526,
                -z + s * 0.118,
                span - 0.17,
                0.053,
                0.074,
                m.theme === 'club' ? accent : s < 0 ? 0xe8dcb8 : 0xb5d6ec,
                true,
              ),
            );
          }
        }
      }
    }
    k.emitters = lights;
    fittings(k, m, animated);
    for (const s of [-1, 1]) {
      for (const z of m.apertures) {
        const x = s * (m.w - 0.051),
          y = m.height(-z);
        if (industrial) {
          const metro = m.theme === 'metro';
          box(root, x, y + 2.51, -z, 0.119, 2.26, 3.57, ink);
          if (metro) {
            for (let j = 0; j < 4; j++)
              box(
                root,
                x - s * 0.07,
                y + 1.76 + j * 0.49,
                -z,
                0.061,
                0.461,
                3.49,
                j === 1 ? 0x21407b : 0xccd4cf,
              );
            label(
              root,
              'ZÜRICH   HB',
              x - s * 0.153,
              y + 2.25,
              -z,
              2.49,
              0.427,
              ivory,
              0x162d67,
              (-s * pi) / 2,
            );
          } else {
            box(root, x - s * 0.06, y + 2.55, -z, 0.051, 2.1, 3.48, 0x263542);
            for (let j = 0; j < 13; j++)
              box(root, x - s * 0.12, y + 1.63 + j * 0.15, -z, 0.107, 0.058, 3.46, steel);
            for (const j of [-1, 0, 1])
              box(root, x - s * 0.161, y + 2.52, -z + j * 1.58, 0.069, 2.09, 0.062, 0x273744);
            box(root, x - s * 0.152, y + 1.19, -z, 0.143, 0.144, 3.66, amber);
          }
          continue;
        }
        const windowY = y - (m.theme === 'home' ? 0.46 : 0);
        box(root, x, windowY + 2.56, -z, 0.12, 2.24, 3.54, 0x182638);
        const pane = plane(root, city, x - 0.08 * s, windowY + 2.55, -z, 3.42, 2.04, (-s * pi) / 2);
        pane.material.color.setHex(m.theme === 'garage' || m.theme === 'metro' ? 0x7789a3 : 0xd9e6ff);
        pane.material.transparent = false;
        pane.material.depthWrite = true;
        const uv = pane.geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++)
          uv.setXY(i, uv.getX(i) * 0.55 + z * 0.107, 0.125 + 0.71 * uv.getY(i));
        for (let j of [-1, 1])
          box(root, x - 0.102 * s, windowY + 2.55, -z + j * 0.57, 0.045, 2.06, 0.053, ink);
        for (let i = 0; i < (m.theme === 'office' ? 9 : 2); i++)
          box(
            root,
            x - 0.12 * s,
            windowY + 1.52 + i * (m.theme === 'office' ? 0.244 : 2.02),
            -z,
            0.095,
            0.048,
            3.47,
            ink,
          );
        box(root, x - 0.067 * s, windowY + 1.28, -z, 0.19, 0.14, 4.95, steel);
        box(root, x - 0.17 * s, windowY + 2.92, -z + 2.12, 0.25, 0.81, 0.16, accent, true);
        const glow = plane(root, rad, x - 0.23 * s, windowY + 2.92, -z + 2.12, 2.5, 3, (-s * pi) / 2, 0.46);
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
      Pain.wallFinish(diff.image, m);
      diff.needsUpdate = true;
    };
    image.src = window.painOffline?.wand || 'art/wand.webp';
    diff.wrapS = diff.wrapT = T.RepeatWrapping;
    const wallMat = new T.MeshLambertMaterial({
      map: diff,
      color: m.index === 3 || m.index === 2 ? 0xb5c3d4 : 0xdddde6,
    });
    noirMaterial(wallMat, k.exposure);
    // Building-specific fittings share the instanced kit and stay flush with the walls.
    if (m.theme === 'home') {
      // A framed city print, blinds, the lamp over the dining table and the remains of breakfast.
      const print = canvasMap(600, 340, (c) => {
        c.fillStyle = '#9b4535';
        c.fillRect(0, 0, 600, 340);
        c.fillStyle = '#f4d8a1';
        c.beginPath();
        c.arc(422, 127, 88, 0, 2 * pi);
        c.fill();
        for (let i = 0; i < 22; i++) {
          const x = 28 * i,
            h = 52 + ((i * 59) % 99);
          c.fillStyle = '#252730';
          c.fillRect(x, 293 - h, 31, h);
          c.fillStyle = '#dbad78';
          for (let n = 0; n < 6; n++)
            if ((n * i) % 5 > 1) c.fillRect(x + 7 + (n % 2) * 11, 303 - h + Math.floor(n / 2) * 20, 5, 9);
        }
        c.fillStyle = '#18191c';
        for (const x of [136, 202]) {
          c.fillRect(x, 92, 33, 180);
          c.beginPath();
          c.moveTo(x - 3, 95);
          c.lineTo(x + 16, 27);
          c.lineTo(x + 36, 95);
          c.fill();
        }
        c.fillRect(0, 263, 600, 77);
        c.fillStyle = '#eadfce';
        c.font = 'bold 47px Georgia';
        c.fillText('Z Ü R I C H', 30, 317);
        c.font = '22px Courier New';
        c.fillText('WIEDIKON', 452, 312);
      });
      box(root, 6.07, 2.38, -8.52, 3.16, 1.87, 0.11, ink);
      box(root, 6.07, 2.38, -8.451, 3.052, 1.769, 0.032, ivory);
      plane(root, print, 6.07, 2.38, -8.427, 2.914, 1.62);
      Pain.pendant(k, animated, 4, m.high, -5, 0.68, 0x903629);
      const pool = plane(root, rad, 4, 2.36, -5, 2.25, 2.2, 0, 0.38);
      pool.material.color.setHex(amber);
      pool.material.blending = T.AdditiveBlending;
      const cushions = group(),
        books = group();
      books.finish = 'carton';
      const shelf = m.blocks.find((o) => o.kind === 'shelf'),
        sofa = m.blocks.find((o) => o.kind === 'sofa');
      animated.push(() => {
        books.visible = !shelf.gone;
        cushions.visible = !sofa.gone;
      });
      for (const x of [-5, -4]) {
        const pillow = box(cushions, x, 0.86, -4.22, 0.64, 0.51, 0.21, x === -5 ? 0xac7863 : 0x896356);
        pillow.finish = 'cloth';
        pillow.rotation.set(-0.36, 0, x === -5 ? 0.19 : -0.21);
      }
      for (let i = 0; i < 14; i++) {
        const x = -7.08 + i * 0.158,
          h = 0.24 + ((i * 7) % 5) * 0.042;
        box(books, x, 2 + h / 2, -8, 0.139, h, 0.29, [oak, 0x314253, ivory, 0x8e3332][i % 4]);
        box(books, x, 2 + h * 0.78, -7.85, 0.13, 0.023, 0.016, gold);
      }
    }
    // MP_ROUTE_LIGHTS. Physical signs remain visible with sound or motion disabled.
    if (m.shutter) {
      label(root, '←   FLUCHTWEG', -6.2, 2.78, -49.54, 4.1, 0.63, ivory, 0x1d604d);
      for (let i = 0; i < 12; i++) {
        const lamp = box(root, (i - 5.5) * 0.414, 3.53, -49.35, 0.32, 0.1, 0.12, amber, true);
        animated.push((s, g) => {
          lamp.visible = !g.linked && g.phase === 2;
          lamp.tint.setHex(i < Math.ceil(g.progress.escape) ? amber : 0x662123);
        });
      }
    }
    if (m.theme === 'dream') {
      for (let i = 0; i < 27; i++) {
        const chip = box(
          root,
          (i % 2 ? 1 : -1) * (1.1 + 0.59 * Math.sin(i)),
          0,
          -26 - (i % 8),
          0.033,
          0.41,
          0.097,
          i % 3 ? 0xb5e4ff : ivory,
          true,
        );
        animated.push((s, g) => {
          const tm = g.progress.freezeAt ?? s;
          chip.position.y = 0.38 + ((i * 0.83 + tm * 1.7) % 3.45);
          chip.rotation.z = i + tm;
          chip.visible = g.phase === 1 || g.progress.freezeAt !== undefined;
        });
      }
    }
    if (m.theme === 'roof') {
      label(root, '←   WARTUNG', -4.65, 1.02, -39.03, 2.51, 0.46, ink, amber);
      for (const x of [-2.08, 2.08]) {
        bar(root, x, 1, -39.44, 0.09, 2, 0.09, steel);
        const beacon = bar(root, x, 2.06, -39.44, 0.197, 0.24, 0.197, red);
        animated.push((s, g) => beacon.tint.setHex(g.reduce || Math.sin(s * 4) > 0 ? 0xff624a : 0x9e2110));
        box(root, x, 1.18, -43.1, 0.21, 0.045, 7.4, amber, true);
      }
    }
    if (m.theme === 'garage' || m.theme === 'park') {
      for (const post of m.blocks.filter((o) => o.kind === 'pillar')) {
        label(
          root,
          m.theme === 'park' ? 'P3' : 'B2',
          post.x,
          post.y + 2.19,
          post.z + 0.63,
          1.05,
          0.54,
          ink,
          amber,
        );
        box(root, post.x, post.y + 1, post.z, 1.23, 0.12, 1.23, red);
      }
      for (let i = 0; i < 2; i++) {
        box(root, 0, 4.33 - i * 0.22, -m.a + 0.5, 2 * m.w, 0.117, 0.16, i ? steel : red);
        for (let j = 0; j < 5; j++) box(root, j * 4 - 8, 4.22, -m.a + 0.5, 0.086, 0.44, 0.2, ink);
      }
    }
    if (m.theme === 'diner') {
      // Cut-brass pendants and a bent neon tube above the booths. A hot
      // reflection anchors the warm side opposite the cooler's blue strip.
      for (const x of [-6.9, -1.9]) {
        Pain.pendant(k, animated, x, m.high, -18.7, 0.86, 0x822c21);
      }
      const tube = canvasMap(448, 320, (c) => {
        c.lineCap = c.lineJoin = 'round';
        for (const [path, colour] of [
          ['M112 139 C119 30 329 30 336 139 Z M115 222 Q122 258 157 258 H291 Q326 258 333 222 Z', '#ffaf51'],
          ['M100 198 H345 M105 174 L152 158 L195 184 L266 160 L324 177', '#ff3c39'],
          ['M173 105 l6 -4 M218 87 l7 -1 M277 108 l5 4', '#ffe3a0'],
        ]) {
          const tube = new Path2D(path);
          c.shadowColor = colour;
          for (const blur of [34, 14, 4]) {
            c.shadowBlur = blur;
            c.lineWidth = blur > 5 ? 9 : 4;
            c.strokeStyle = blur > 5 ? colour : '#ffe2b8';
            c.stroke(tube);
          }
        }
      });
      plane(root, tube, 0.6, 2.614, -25.59, 3.08, 2.18);
      const bounce = plane(root, rad, 0.6, 2.614, -25.58, 6, 4, 0, 0.64);
      bounce.material.color.setHex(0xff3224);
      bounce.material.blending = T.AdditiveBlending;
      for (const y of [0.99, 1.19, 1.32]) {
        box(root, 0.66, y, -25.59, 5.22, y === 1.19 ? 0.16 : 0.056, 0.074, y === 1.19 ? 0xaa3124 : ivory);
      }
      box(root, 6.6, 2.96, -21.36, 3.5, 0.104, 0.32, 0xa8eeff, true);
    }
    if (m.theme === 'depot') {
      for (const x of [-9, 0, 9]) {
        box(root, x, 4.13, -7, 1.45, 0.12, 17, steel);
        label(root, 'SEKTOR ' + (x < 0 ? 'A' : x ? 'C' : 'B'), x, 3.56, -6, 2.84, 0.68, ink, amber);
      }
    }
    if (m.theme === 'hotel') {
      for (const x of [-5, 4, 6]) {
        bar(root, x, 3.85, -7, 0.044, 2.3, 0.044, gold);
        bar(root, x, 2.74, -7, 0.71, 0.37, 0.71, 0xf2a051, 0.62);
        oval(root, x, 2.56, -7, 0.46, 0.081, 0.46, ivory, true);
      }
      for (let i = 0; i < 14; i++)
        box(root, -2.24 + i * 0.28, 2.32, -11.69, 0.238, 0.92, 0.094, i % 2 ? oak : 0x9b6147);
      label(root, '307', 5.15, 2.55, -20 + 0.15, 1.55, 0.46, gold);
    }
    if (m.theme === 'club') {
      label(root, 'BAR   ←', -4.9, 2.11, -16, 1.96, 0.42, ivory, 0x711e33);
      for (const side of [-1, 1]) {
        const pool = plane(root, rad, side * 2.5, 0.026, -17.6, 5, 10, 0, 0.32);
        pool.rotation.x = -pi / 2;
        pool.material.color.setHex(side > 0 ? 0xf73f64 : 0x52cfef);
        animated.push((s, g) => {
          const active = Math.floor(s / 1.6) % 2 ? 1 : -1;
          pool.material.opacity = active === side ? (g.reduce ? 0.26 : 0.53) : 0.054;
        });
      }
      label(root, 'R O T L I C H T', -0.91, 3.03, -9.69, 6.7, 1.14, 0xff4551, 0x1c0a14);
      for (let j = 0; j < 9; j++) {
        const beam = box(root, -4.52 + j * 0.88, 1.36, -9.59, 0.048, 1.27, 0.064, red, true);
        animated.push((s) => (beam.scale.y = 0.44 + 1.46 * Math.abs(Math.sin(s * 4 + j * 1.12))));
      }
      for (const x of [-9, 9]) {
        const lamp = group();
        lamp.position.set(x, 4.35, -21);
        bar(lamp, 0, 0, 0, 0.62, 0.6, 0.62, ink);
        const disc = oval(lamp, 0, -0.32, 0, 0.46, 0.06, 0.46, red, true);
        animated.push((s, g) => {
          if (g.reduce) return;
          lamp.rotation.z = 0.54 * Math.sin(s * 2 + x);
          disc.tint.setHSL((s * 0.08 + x + 10) % 1, 0.86, 0.55);
        });
      }
    }
    if (m.carriage) {
      const coach = group();
      box(coach, 0, 3.16, -22.25, 5.48, 0.21, 22.6, steel);
      box(coach, 0, 0.01, -22.25, 5.35, 0.025, 22.6, 0x38404a);
      for (const x of [-1.46, 1.46]) {
        box(coach, x, 2.97, -22.25, 0.26, 0.06, 22.4, 0xfef5c5, true);
        box(coach, x, 2.74, -22.25, 0.049, 0.049, 22.4, 0xc38b4d);
        box(coach, x * 0.73, 0.03, -22.25, 0.064, 0.016, 22.3, 0x839db0);
        for (const z of [-12, -16, -23, -26, -31]) {
          bar(coach, x, 1.52, z, 0.061, 3, 0.061, amber);
          for (const y of [0.096, 2.73]) bar(coach, x, y, z, 0.138, 0.13, 0.138, steel);
          for (const side of [-1, 1]) {
            const strap = z + side * 0.69;
            box(coach, x, 2.61, strap, 0.057, 0.24, 0.055, 0x342528);
            box(coach, x, 2.46, strap, 0.21, 0.046, 0.051, 0xf0ce93);
          }
        }
      }
      label(coach, '04   HAUPTBAHNHOF', 0, 2.64, -10.8, 3.36, 0.55, amber);
      const express = label(coach, 'EXPRESS   →', 0.8, 2.5, -15.02, 2.34, 0.39, ivory, 0x156b55);
      animated.push((s, g) => (express.visible = !!g.linked && !g.arriving));
      label(coach, 'AUSSTIEG   →', 0, 2.49, -26.94, 2.62, 0.42, ivory, 0x125998);
      for (const x of [-1, 1]) {
        box(root, x * 3.3, 0.02, -22, 0.22, 0.027, 23, amber, true);
        for (const z of [-13, -18, -23, -28, -33]) box(root, x * 3.63, 0.03, z, 0.13, 0.026, 3.7, ivory);
      }
      animated.push((s, g) => {
        coach.visible = !!g.phase;
        coach.position.z = m.carriage.gap.z - m.carriage.gap.trainZ;
      });
    }
    for (const b of m.blocks) {
      const p = group();
      p.position.set(b.x, b.y, b.z);
      p.finish = Pain.surfaces.forBlock(b, m.theme);
      props.push(p);
      const { kind: t, w } = b;
      const [, h, d] = t === 'table' ? Pain.sizes.table : [w, b.h, b.d];
      const cube = (c, glow = false) => box(p, 0, h / 2, 0, w, h, d, c, glow);
      const front = (txt, c = ink, fg = ivory) =>
        label(p, txt, 0, h * 0.72, d / 2 + 0.019, Math.min(w * 0.89, 2.4), Math.min(h * 0.29, 0.44), fg, c);
      if (b.style === 'train') passage(k, b, p, animated);
      if (b.landingProp) Pain.stairwellProp(k, b, p, animated);
      else if (t === 'pallet') Pain.pallet(k, p, b);
      else if (b.style && b.style !== 'train') passage(k, b, p, animated);
      else if (b.trainZ !== undefined && t === 'wall') {
        box(p, 0, 0.55, 0, w, 1.1, d, 0x8d2323);
        box(p, 0, 2.7, 0, w, 0.9, d, ivory);
        box(p, 0, 1.65, 0, w * 0.55, 1.18, d, 0x294155).finish = 'glass';
        for (let i = 0; i < d; i += 2) box(p, 0, 1.675, i - d * 0.5, w, 1.15, 0.115, steel);
        for (const y of [0.17, 1, 2.28]) box(p, 0, y, 0, w + 0.05, 0.047, d, amber);
      } else if (t === 'gate' && (b.trainZ !== undefined || (m.carriage && b === m.doors[0]))) {
        const panels = [],
          side = w < d,
          span = side ? d : w;
        for (const sign of [-1, 1]) {
          const part = group(p);
          panels.push(part);
          if (side) part.rotation.y = pi / 2;
          for (const y of [0.51, 2.58]) box(part, 0, y, 0, span * 0.49, 0.99, 0.14, 0x963735);
          for (const edge of [-1, 1]) box(part, edge * span * 0.24, 1.55, 0, 0.063, 3.1, 0.18, steel);
          box(part, 0, 1, 0, span * 0.5, 0.073, 0.18, amber);
        }
        animated.push((s, g) => {
          const opened = b.gone && !g.arriving && g.phase;
          const at = b.openAt ?? s;
          if (!opened) b.openAt = undefined;
          else b.openAt = at;
          const width = span * (0.25 + (opened ? 0.48 * Pain.ease((s - at) / 0.23) : 0));
          panels.forEach((panel, i) => (panel.position[side ? 'z' : 'x'] = (i ? 1 : -1) * width));
          p.visible = b.trainZ === undefined || !!g.phase;
        });
      } else if (t === 'ted') {
        const head = group(p);
        oval(p, 0, 0.23, 0, 0.71, 0.47, 0.69, 0x565a62);
        for (const x of [-0.22, 0.22]) oval(p, x, 0.08, 0.23, 0.15, 0.15, 0.32, 0x8c9093);
        k.face(head, 'ted', 0, 0, 0, 0.62, 0.64);
        head.rotation.y = pi;
        const tail = group(p);
        tail.position.set(-0.21, 0.18, -0.18);
        for (let i = 0; i < 8; i++)
          oval(tail, -i * 0.086, 0.02 * i, Math.sin(i * 0.58) * 0.12, 0.18, 0.145, 0.155, 0x696c78);
        animated.push((s, g) => {
          tail.rotation.y = Math.sin(s * 2) * 0.45;
          const eye = Math.atan2(g.p.x - b.x, g.p.z - b.z);
          const wax = m.items[5];
          const angle = Math.atan2(wax.x - b.x, wax.z - b.z) - eye;
          const t = s - (g.progress.examinedAt ?? -5);
          const look = !g.has(5) && t < 2.8 ? (g.reduce ? 1 : Math.sin((pi * t) / 2.8)) : 0;
          p.rotation.y = eye + Math.atan2(Math.sin(angle), Math.cos(angle)) * look;
          head.position.set(
            0,
            (g.has(4) ? 0.59 : 0.49 + look * 0.085) + (g.reduce ? 0 : 0.019 * Math.sin(2 * s)),
            0.395,
          );
          head.rotation.z = 0.085 * Math.sin(1.8 * s);
          head.rotation.y = pi + 0.08 * Math.sin(s * 0.92);
        });
      } else if (t === 'wax') {
        for (let i = 0; i < 4; i++) {
          const x = i * 0.28 - 0.41,
            z = i % 2 ? 0.12 : -0.12;
          oval(p, x, 0.014, z, 0.13, 0.014, 0.14, 0x3863a9);
          for (let j = -1; j < 2; j++) oval(p, x + j * 0.055, 0.02, z - 0.09, 0.05, 0.02, 0.06, blue);
        }
      } else if (t === 'pipe') {
        bar(p, 0, h * 0.5, 0, w * 0.61, h, w * 0.61, steel);
        for (const y of [0.35, 1.45, 3.11]) bar(p, 0, y, 0, w, 0.11, d, y === 1.45 ? red : ivory);
      } else if (t === 'grill') {
        cube(steel);
        for (let x = -1.18; x < 1.26; x += 0.16) box(p, x, h, 0, 0.074, 0.055, d, ink);
        for (const x of [-0.91, -0.3, 0.3, 0.91]) oval(p, x, h - 0.18, d * 0.5, 0.16, 0.16, 0.16, red);
        if (m.theme !== 'diner') box(p, 0.5, h + 0.04, 0, 0.38, 0.035, 0.73, ivory).rotation.y = 0.25;
        box(p, 0, 2.73, 0, w, 0.31, d, steel);
        box(p, 0, 3.92, 0, w * 0.65, 2.1, d * 0.76, ink);
      } else if (t === 'phone') {
        box(p, 0, 0.46, 0, w, 0.92, d, oak);
        box(p, 0, 1, 0, w * 0.91, 0.16, d * 0.84, ink);
        box(p, -0.32, 1.13, 0, 0.25, 0.12, d * 0.85, 0x343b44);
        for (const z of [-0.26, 0.26]) box(p, -0.32, 1.12, z, 0.29, 0.17, 0.145, 0x272d36);
        for (let i = 0; i < 12; i++)
          box(p, 0.094 + (i % 3) * 0.09, 1.1, Math.floor(i / 3) * 0.083 - 0.08, 0.07, 0.058, 0.061, ivory);
        const led = box(p, 0.11, 1.104, -0.22, 0.33, 0.051, 0.104, red, true);
        animated.push((s, g) => (led.visible = !g.has(b.clue) && (g.reduce || Math.sin(s * 6) > 0)));
      } else if (t === 'record' || t === 'mixer') {
        box(p, 0, 0.48, 0, w, 0.96, d, 0x291e26);
        box(p, 0, 1, 0, w, 0.11, d, steel);
        if (t === 'record') {
          bar(p, -0.09, 1.075, 0, 0.65, 0.031, 0.65, ink);
          bar(p, -0.09, 1.099, 0, 0.24, 0.018, 0.24, red);
          const dash = box(p, -0.09, 1.12, 0, 0.16, 0.008, 0.022, ivory);
          animated.push((s, g) => (dash.rotation.y = g.phase ? s * 3.49 : 0));
          box(p, 0.224, 1.13, -0.14, 0.048, 0.062, 0.36, ivory).rotation.y = -0.57;
        } else
          for (let i = 0; i < 8; i++) {
            box(p, -0.42 + i * 0.12, 1.06, 0, 0.038, 0.021, 0.55, ink);
            box(
              p,
              -0.42 + i * 0.12,
              1.09,
              0.16 * Math.sin(i * 3),
              0.084,
              0.062,
              0.072,
              i % 2 ? red : ivory,
              true,
            );
          }
      } else if (t === 'scanner') {
        cube(0xb72524);
        box(p, 0, h * 0.5, 0, 0.12, h + 0.02, d + 0.02, ivory);
        front('17');
        for (const side of [-1, 1]) {
          label(p, '17', side * (w / 2 + 0.012), h * 0.57, 0, 0.69, 0.28, ivory, ink, (side * pi) / 2);
          box(p, side * (w / 2 + 0.014), h * 0.84, 0, 0.018, 0.042, d, 0xff8055, true);
        }
      } else if (t === 'pc' || t === 'camera' || t === 'mirror') {
        box(p, 0, h * 0.26, 0, w, h * 0.52, d, ink);
        box(p, 0, h * 0.76, -0.11, w, h * 0.48, 0.21, steel);
        box(p, 0, h * 0.76, 0.01, w * 0.91, h * 0.41, 0.04, 0x345369, true);
        for (let j = 0; j < 6; j++)
          box(p, -0.12, h * (0.6 + j * 0.059), 0.04, w * ((j % 3) * 0.15 + 0.21), 0.014, 0.02, blue, true);
        if (t === 'pc') box(p, 0, h * 0.54, 0.24, 1, 0.047, 0.32, ivory);
        if (t === 'camera') label(p, '07:38   REC', 0, h * 0.79, 0.08, 1.02, 0.27, ivory, red);
      } else if (t === 'window') {
        const glass = new T.Mesh(
          new T.BoxGeometry(w, h, d),
          new T.MeshPhongMaterial({ transparent: true, opacity: 0.19, color: 0xabcce6, depthWrite: false }),
        );
        glass.position.y = h / 2;
        p.add(glass);
        for (const z of [-0.87, 0.87]) box(p, 0, 1, z, 0.034, h, 0.039, ivory);
      } else if (t === 'radio') {
        box(p, 0, 0.39, 0, w * 0.88, 0.78, d * 0.87, oak);
        box(p, 0, 0.99, 0, w, 0.42, d, ink);
        const dial = box(p, 0, 1.07, d * 0.51, w * 0.7, 0.055, 0.03, red, true);
        for (const x of [-0.36, 0.36]) oval(p, x, 0.926, d * 0.5, 0.14, 0.14, 0.06, steel);
        animated.push((s) => dial.tint.setHex(b.on && Math.cos(6 * s) > -0.3 ? 0x78ee9a : red));
      } else if (b.serviceHatch) {
        Pain.serviceHatch(k, p, b, canvasMap);
      } else if (t === 'wall') {
        const shape = new T.BoxGeometry(w, h, d),
          { uv, position, normal } = shape.attributes;
        // Keep a continuous dado across wall segments and over door openings.
        const base = b.y + h / 2 - m.height(b.z);
        for (let i = 0; i < uv.count; i++) {
          const x = b.x + position.getX(i),
            z = b.z + position.getZ(i);
          const y = base + position.getY(i);
          if (normal.getY(i)) uv.setXY(i, x / 4.6, z / 5);
          else uv.setXY(i, (normal.getZ(i) * x - normal.getX(i) * z) / 4.6, y / 5);
        }
        const surface = new T.Mesh(shape, wallMat);
        surface.position.y = h / 2;
        p.add(surface);
        box(p, 0, 0.105, 0, w + 0.026, 0.21, d + 0.026, 0x202733);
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
          const pool = plane(empty, rad, 0, 0.023, 0.89, 2.68, 2.57, 0, 0.43);
          pool.rotation.x = -pi / 2;
          pool.material.color.setHex(0x71cfff);
          pool.material.blending = T.AdditiveBlending;
          const leaf = group(empty);
          leaf.position.set(-0.59, 0, 0);
          box(leaf, 0.58, 0.803, 0, 1.171, 1.41, 0.082, 0xb1bfc9);
          animated.push((s, g) => {
            empty.visible = g.phase > 0;
            const amount = g.reduce ? 1 : Pain.ease(clamp((s - (g.progress.examinedAt ?? -1)) / 0.51, 0, 1));
            leaf.rotation.y = -1.93 * amount;
            pool.material.opacity = 0.43 * amount;
          });
          oval(p, -0.5, 0.075, 0.88, 0.187, 0.138, 0.42, 0x59732d).rotation.y = 0.64;
          box(p, 0.3, 1.05, 0.498, 0.016, 0.207, 0.013, 0x454344).rotation.z = 0.6;
        }
      } else if (b.motor) {
        box(p, 0, 0.63, 0, w, 0.78, d, b.paint || 0x753339);
        box(p, -0.35, 1.18, 0, 2.93, 0.74, 1.85, 0x253f51).finish = 'glass';
        box(p, -0.35, 1.57, 0, 3.1, 0.105, 1.96, steel);
        for (const side of [-1, 1]) {
          for (const x of [-1.37, 1.37]) {
            const tyre = bar(p, x, 0.38, side, 0.79, 0.22, 0.79, ink);
            tyre.rotation.x = pi / 2;
            tyre.finish = 'rubber';
          }
          const beam = plane(p, rad, w / 2 + 2.75, 0.033, side * 0.65, 8.2, 1.76, 0, 0.55);
          beam.material.color.setHex(0xffd995);
          beam.material.blending = T.AdditiveBlending;
          beam.rotation.x = -pi / 2;
          beam.rotation.z = side * 0.099;
          box(p, w * 0.5, 0.83, side * 0.67, 0.1, 0.22, 0.49, amber, true);
          box(p, -w * 0.5, 0.83, side * 0.67, 0.1, 0.22, 0.49, red, true);
        }
      } else if (['car', 'van'].includes(t)) {
        const paint =
          b.paint || (t === 'van' ? 0xacaeab : [0x304457, 0x702e2a, 0x59635b, 0x393643, 0x856644][b.id % 5]);
        box(p, 0, 0.59, 0, w, 0.7, d, paint);
        box(p, 0, 0.54, d / 2 + 0.025, w * 0.375, 0.247, 0.085, ink);
        for (let z = 0; z < 4; z++)
          box(p, 0, 0.45 + z * 0.055, d / 2 + 0.079, w * 0.343, 0.017, 0.023, steel);
        box(p, 0, 0.256, d / 2 + 0.04, w * 0.953, 0.115, 0.131, 0x29313e);
        for (const s of [-1, 1]) {
          box(p, s * w * 0.432, h * 0.68, d * 0.279, 0.081, h * 0.44, 0.096, paint).rotation.x = -0.19;
          box(p, s * w * 0.499, 0.55, 0, 0.043, 0.072, d * 0.92, ink);
        }
        box(p, 0, 0.413, -d / 2, w, 0.2, 0.13, ink);
        for (const s of [-1, 1]) {
          box(p, s * w * 0.34, 0.78, -d / 2, 0.476, 0.19, 0.088, red, true);
          box(p, s * w * 0.46, h / 2 + 0.41, -0.16, 0.093, h - 0.94, 0.127, paint);
          box(p, s * w * 0.51, 0.972, d * 0.196, 0.266, 0.137, 0.193, paint);
          box(p, s * w * 0.502, 0.824, 0.42, 0.074, 0.044, 0.24, ivory);
          for (const j of [-1, 1]) {
            bar(p, s * (w * 0.46 + 0.16), 0.394, j * d * 0.31, 0.446, 0.039, 0.446, steel).rotation.z =
              pi / 2;
            bar(p, s * (w * 0.46 + 0.19), 0.394, j * d * 0.31, 0.17, 0.046, 0.17, ink).rotation.z = pi / 2;
          }
        }
        if (t === 'van') {
          box(p, 0, 1.59, -d * 0.164, w * 0.98, 1.54, d * 0.645, paint);
          label(p, 'KÜHLBUND', 0, 1.64, -d * 0.493, 1.98, 0.412, ivory, 0x21416a, pi);
        }
        box(p, 0, h / 2 + 0.42, -0.15, w * 0.92, h - 0.96, d * 0.64, 0x284453).finish = 'glass';
        box(p, 0, h - 0.061, -0.15, w * 0.96, 0.12, d * 0.68, paint);
        for (const s of [-1, 1]) {
          for (const j of [-1, 1]) {
            const tyre = bar(p, s * w * 0.46, 0.394, j * d * 0.31, 0.79, 0.31, 0.79, ink);
            tyre.rotation.z = pi / 2;
            tyre.finish = 'rubber';
          }
          const lamp = box(p, s * w * 0.31, 0.72, d / 2, 0.51, 0.21, 0.065, 0xffecbd, true);
          animated.push((s, g) =>
            lamp.tint.setHex(!g.reduce && b.alarm > 0 && Math.sin(s * 16) > 0 ? 0xff3611 : 0xffecbd),
          );
        }
        label(
          p,
          b.plate || 'ZH  ' + String(50172 + b.id * 1711),
          0,
          0.362,
          d / 2 + 0.099,
          0.83,
          0.176,
          ink,
          ivory,
        );
      } else if (t === 'glass') {
        const mesh = new T.Mesh(
          new T.BoxGeometry(w, h, d),
          new T.MeshPhongMaterial({
            color: blue,
            transparent: true,
            opacity: 0.24,
            depthWrite: false,
            specular: 0xc3eafa,
            shininess: 46,
          }),
        );
        mesh.position.y = h / 2;
        p.add(mesh);
        for (let s of [-1, 1]) box(p, s * w * 0.49, h / 2, 0, 0.06, h, 0.075, steel);
        box(p, 0, 1, 0, w, 0.054, 0.1, 0xc3e6e7);
        for (const s of [-1, 1]) {
          box(p, w * 0.33 + s * 0.05, h * 0.76, d * 0.51, 0.023, h * 0.23, 0.012, 0x99cede, true).rotation.z =
            -0.45;
        }
      } else if (t === 'paper' && !b.glove) {
        box(p, 0, h / 2, 0, w, h, d, ivory);
        if (h < 0.1) {
          for (let j = 0; j < 5; j++)
            box(p, -0.043, h + 0.003, (j - 2) * 0.059, 0.32, 0.006, 0.022, j ? ink : red);
          box(p, 0.152, h + 0.004, 0.088, 0.075, 0.008, 0.076, red);
        } else box(p, 0, h * 0.51, d * 0.52, w * 0.67, 0.031, 0.023, red);
      } else if (['sofa', 'booth', 'bed', 'bench', 'chair', 'seat'].includes(t)) {
        const colour = t === 'bed' ? ivory : t === 'chair' ? ink : 0x763536;
        const seatH = b.tip ? Pain.sizes[t][1] : h;
        box(p, 0, seatH * 0.4, 0, t === 'bed' ? w : w * 0.81, seatH * 0.51, d, colour);
        box(p, 0, seatH * 0.57, -d * 0.43, w * 0.99, seatH * 0.86, 0.24, t === 'bed' ? oak : colour);
        if (t === 'bed') for (let x of [-0.57, 0.57]) oval(p, x, 0.62, -0.78, 0.96, 0.34, 0.73, ivory);
        else for (let s of [-1, 1]) box(p, s * w * 0.45, h * 0.43, 0, w * 0.1, h * 0.63, d * 1.012, oak);
        if (t === 'chair') {
          if (m.theme === 'home' || m.theme === 'diner') {
            for (const s of [-1, 1])
              for (const r of [-1, 1]) box(p, s * w * 0.391, 0.19, r * d * 0.39, 0.056, 0.38, 0.056, oak);
          } else bar(p, 0, 0.13, 0, 0.57, 0.22, 0.57, steel);
        }
      } else if (['desk', 'counter', 'table', 'conference'].includes(t)) {
        box(p, 0, h - 0.072, 0, w, 0.144, d, oak);
        for (const x of [-1, 1])
          for (const z of [-1, 1])
            box(p, x * w * 0.415, (h - 0.08) / 2, z * d * 0.389, 0.135, h - 0.08, 0.135, ink);
        if (b.number) {
          box(p, 0.69, h + 0.18, 0.31, 0.045, 0.36, 0.045, steel);
          // Keep the digit legible from the door at the smallest render scale.
          const number = canvasMap(128, 128, (c) => {
            c.fillStyle = '#ffebbd';
            c.fillRect(0, 0, 128, 128);
            c.fillStyle = '#8c1e1e';
            c.fillRect(5, 5, 118, 118);
            c.fillStyle = '#fff7db';
            c.font = '900 121px Arial';
            c.textAlign = 'center';
            c.fillText(String(b.number), 64, 108);
          });
          plane(p, number, 0.69, h + 0.34, 0.34, 0.44, 0.44);
          box(p, 0, h - 0.03, d / 2, w, 0.05, 0.024, 0xdba878);
          for (const s of [-1, 1]) box(p, 0.76 * s, h - 0.16, 0, 0.09, 0.06, d * 0.97, steel);
        }
        if (t === 'counter' && m.theme !== 'diner' && m.theme !== 'hq')
          box(p, 0, h * 0.45, 0, w * 0.92, h * 0.87, d * 0.9, 0x724232);
      } else if (['diana', 'lara', 'cook'].includes(t)) {
        const rig = actor(k, t);
        p.add(rig.root);
        animated.push((s, g) => {
          const conversation = t === 'cook' && !g.has(4) ? g.progress.cookAt : undefined;
          const camera = t === 'diana' && g.has(0) && !g.has(4);
          const directing = t === 'cook' && conversation !== undefined && !g.has(4);
          const escape = t === 'diana' && g.progress.escape > 0;
          const time = escape ? 12 - g.progress.escape : s - (conversation ?? -5);
          const point = camera
            ? 0.88
            : directing
              ? g.reduce
                ? 1
                : Pain.ease(time / 0.48) * (0.84 + 0.16 * Math.sin(time * 3))
              : time < 0 || time > 2
                ? 0
                : g.reduce
                  ? 1
                  : Math.sin((pi * time) / 2);
          const towardPlayer = pi - Math.atan2(g.p.x - b.x, g.p.z - b.z);
          const direction = escape
            ? Math.atan2(-11.3 - b.x, b.z + 49)
            : Math.atan2(m.items[4].x - b.x, b.z - m.items[4].z);
          const turn = direction - towardPlayer;
          rig.pose({
            x: 0,
            y: 0,
            z: 0,
            gun: 0,
            point,
            yaw: towardPlayer + point * Math.atan2(Math.sin(turn), Math.cos(turn)),
            pitch: g.reduce ? 0 : 0.04 * Math.sin(s * 2) + (g.has(b.clue) ? 0.12 : 0),
            stride: g.reduce ? 0 : s,
            moving: g.reduce ? 0 : 0.035,
          });
        });
      } else if (t === 'burger') {
        for (const [y, c] of [
          [0.28, 0xd58732],
          [0.58, 0x61251a],
          [0.83, 0x66a72a],
          [1, 0xfbb126],
          [1.26, 0xd48a36],
        ])
          oval(p, 0, y, 0, w, y === 1.26 ? 0.86 : 0.46, d, c);
      } else if (m.theme === 'diner' && t === 'lamp') {
        // A freestanding work light by the sink, on the original footprint.
        bar(p, 0, 0.055, 0, w, 0.11, w, ink);
        bar(p, 0, 0.848, 0, 0.075, 1.63, 0.075, steel);
        bar(p, 0, 1.69, -0.112, 0.051, 0.31, 0.051, steel).rotation.x = -0.84;
        bar(p, 0, 1.715, -0.239, w, 0.245, w, 0x326867, 0.58);
        bar(p, 0, 1.591, -0.239, 0.466, 0.023, 0.466, ivory);
        oval(p, 0, 1.584, -0.239, 0.284, 0.103, 0.284, 0xfff0b3, true);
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
        if (t === 'tv' || t === 'monitor') {
          const cracks = group(p);
          box(cracks, 0, h * 0.55, d * 0.5 + 0.026, w * 0.83, h * 0.72, 0.008, 0x15161a);
          for (let i = -2; i <= 2; i++)
            box(cracks, i * 0.071, h * 0.55, d * 0.5 + 0.034, 0.016, h * 0.53, 0.01, steel).rotation.z =
              i * 0.55;
          animated.push(() => (cracks.visible = !!b.broken));
        }
        if (t === 'vending') {
          box(p, 0, h * 0.485, d * 0.5 + 0.043, w * 0.729, h * 0.622, 0.053, 0x441918);
          for (let j = 0; j < 9; j++) {
            const x = ((j % 3) - 1) * 0.212,
              y = 0.89 + Math.floor(j / 3) * 0.213;
            box(p, x, y, d / 2 + 0.091, 0.153, 0.132, 0.053, j === 4 ? amber : steel);
            box(p, x, y, d / 2 + 0.126, 0.091, 0.027, 0.036, ivory, true);
          }
          box(p, 0, 0.52, d / 2 + 0.081, w * 0.78, 0.311, 0.097, ink);
          label(p, 'ESPRESSO', 0, h * 0.731, d / 2 + 0.115, w * 0.73, 0.313, ivory, red);
        }
      } else if (t === 'shelf' || t === 'rack' || t === 'cabinet') {
        cube(steel);
        for (let i = 0; i < 4; i++) {
          box(p, 0, ((i + 0.48) * h) / 4, d / 2, w * 0.91, h * 0.216, 0.062, oak);
          box(p, 0, ((i + 0.53) * h) / 4, d / 2 + 0.04, 0.32, 0.045, 0.04, ivory);
        }
      } else if (t === 'box' || t === 'wrap' || t === 'papers') {
        if (m.theme === 'diner' && t === 'wrap') continue; // The fourth bag is its visible model.
        cube(t === 'box' ? 0xa47748 : ivory);
        box(p, 0, h / 2, 0, w * 0.21, h + 0.02, d + 0.02, t === 'box' ? 0xc7ab7c : red);
      } else if (t === 'belt') {
        cube(ink);
        for (let j = 0; j * 0.7 < d; j++) box(p, 0, h, -d * 0.5 + j * 0.7, w, 0.046, 0.087, steel);
        if (b.x > 0 || d < 2) continue;
        const load = box(p, 0, h + 0.44, 0, 1, 0.88, 1, 0xb58963);
        load.finish = 'carton';
        animated.push((s, g) => (load.position.z = g.trigger < 0 ? 0 : (((s - g.trigger) * 2) % d) - d / 2));
      } else if (t === 'pillar' || t === 'vent' || t === 'barrier') {
        cube(steel);
        for (let i = 0; i < 4; i++)
          box(
            p,
            0,
            h * 0.42 + i * Math.min(0.109, h * 0.14),
            0,
            w + 0.027,
            0.068,
            d + 0.027,
            i % 2 ? ink : amber,
          );
      } else if (t === 'basin' || t === 'bath') {
        if (t === 'basin') {
          box(p, 0, 0.51, 0, w * 0.94, 0.98, d * 0.87, 0x375058);
          box(p, 0, h, 0, w, 0.097, d, ivory);
          for (const x of w < 2 ? [0] : [-w * 0.27, w * 0.27]) {
            oval(p, x, h + 0.025, 0.04, 0.76, 0.083, 0.52, 0x85969d);
            bar(p, x, h + 0.151, -0.25, 0.064, 0.25, 0.064, steel);
            box(p, x, h + 0.286, -0.147, 0.064, 0.054, 0.264, steel);
            box(p, x, 1.94, -d * 0.49, 0.97, 1.27, 0.074, steel);
            box(p, x, 1.94, -d * 0.49 + 0.05, 0.88, 1.16, 0.045, 0x8aaeb9);
            box(p, x, 2.67, -d * 0.49, 1.1, 0.061, 0.149, ivory, true);
          }
        } else {
          box(p, 0, 0.124, 0, w, 0.245, d, ivory);
          for (const s of [-1, 1]) box(p, s * w * 0.47, 1.29, 0, 0.056, 2.4, d, 0x578597);
          box(p, 0, 2.44, 0, w, 0.09, d, steel);
          for (let i = 0; i < 7; i++)
            box(
              p,
              -w * 0.414 + i * w * 0.123,
              1.35,
              d * 0.43,
              w * 0.13,
              2.13,
              0.072,
              i % 2 ? 0xa6b5b2 : 0x76949c,
            );
        }
      } else if (t === 'bar') {
        box(p, 0, h * 0.45, 0, w, 0.9 * h, d, 0x44252b);
        box(p, 0, h, 0, w + 0.14, 0.14, d + 0.1, 0x9c7147);
        for (let j = 0; j < 16; j++)
          box(p, ((j - 7.5) * w) / 16, h * 0.45, d / 2, 0.041, 0.86 * h, 0.062, 0xa57444);
        for (let j = 0; j < 9; j++) {
          const x = ((j - 4) * w) / 11,
            c = [0x30735e, 0xaa5f35, 0x556a99][j % 3];
          bar(p, x, h + 0.224, -0.28, 0.113, 0.31, 0.113, c);
          bar(p, x, h + 0.423, -0.28, 0.051, 0.13, 0.051, c);
          bar(p, x, h + 0.205, -0.28, 0.116, 0.096, 0.116, ivory);
        }
      } else if (t === 'coat') {
        for (const sign of [-1, 1]) box(p, sign * w * 0.49, h / 2, 0, 0.061, h, 0.059, steel);
        box(p, 0, h, 0, w, 0.061, 0.057, steel);
        const n = Math.max(2, Math.floor(w / 0.48));
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) / n - 0.5) * w,
            c = [0x391a23, 0x21222a, 0x66513c, 0x243548][i % 4];
          box(p, x, h - 0.144, 0, 0.04, 0.26, 0.07, steel);
          box(p, x, h * 0.52, 0, 0.37, h * 0.73, 0.33, c);
          for (const s of [-1, 1])
            box(p, x + s * 0.178, h * 0.63, 0, 0.096, h * 0.43, 0.35, c).rotation.z = s * 0.119;
          box(p, x, h * 0.51, 0.17, 0.02, h * 0.64, 0.03, ink);
        }
      } else if (t === 'locker' || t === 'coldcase' || t === 'switchboard') {
        cube(0x242e37);
        const n = Math.max(1, Math.round(w / (t === 'coldcase' ? 0.91 : 0.68)));
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) / n - 0.5) * w;
          box(p, x, h * 0.5, d * 0.5, w / n - 0.026, h - 0.061, 0.069, t === 'coldcase' ? ivory : 0x526675);
          for (let j = 0; j < 4; j++)
            box(p, x, h * 0.84 - j * 0.071, d * 0.5 + 0.039, (w / n) * 0.61, 0.032, 0.021, ink);
          box(p, x + (w / n) * 0.35, h * 0.49, d * 0.5 + 0.054, 0.056, 0.23, 0.068, ink);
          if (t === 'coldcase') {
            box(p, x, h * 0.53, d * 0.5 + 0.048, (w / n) * 0.68, h * 0.441, 0.025, 0x163249);
            for (let j = 0; j < 3; j++)
              box(p, x, h * (0.39 + 0.127 * j), d * 0.5 + 0.063, (w / n) * 0.61, 0.046, 0.022, blue, true);
          } else if (t === 'switchboard')
            for (let j = 0; j < 3; j++)
              oval(
                p,
                x + (j - 1) * 0.12,
                h * 0.59,
                d * 0.5 + 0.045,
                0.076,
                0.076,
                0.045,
                [red, amber, 0x86cb91][j],
                true,
              );
        }
      } else if (t === 'key' && m.theme === 'hotel') {
        cube(0x4c2c1c);
        for (let j = 0; j < 8; j++) {
          const x = ((j % 4) - 1.5) * 0.52,
            y = j < 4 ? 0.83 : 0.34;
          label(p, String(301 + j), x, y + 0.109, 0.169, 0.323, 0.149, ink, ivory);
          box(p, x, y - 0.039, 0.174, 0.051, 0.044, 0.091, gold);
          if (j !== 6) {
            oval(p, x, y - 0.128, 0.226, 0.079, 0.093, 0.034, gold);
            box(p, x, y - 0.194, 0.226, 0.046, 0.15, 0.038, gold);
          }
        }
      } else if (t === 'key') {
        oval(p, -0.111, 0.057, 0, 0.16, 0.071, 0.141, gold);
        box(p, 0.07, 0.055, 0, 0.256, 0.047, 0.052, gold);
        box(p, 0.166, 0.054, 0.039, 0.048, 0.039, 0.084, gold);
      } else if (t === 'clock') {
        bar(p, 0, h / 2, 0, w, d, w, red).rotation.x = pi / 2;
        bar(p, 0, h / 2, d / 2, w * 0.885, 0.034, w * 0.885, ivory).rotation.x = pi / 2;
        for (let j = 0; j < 12; j++)
          box(
            p,
            Math.sin((j * pi) / 6) * w * 0.37,
            h / 2 + Math.cos((j * pi) / 6) * w * 0.37,
            d * 0.5 + 0.021,
            0.032,
            0.094,
            0.029,
            ink,
          ).rotation.z = (-j * pi) / 6;
        for (const [angle, size] of [
          [0.93, 0.19],
          [2.84, 0.274],
        ])
          box(
            p,
            Math.sin(angle) * size * w * 0.5,
            h / 2 + Math.cos(angle) * size * w * 0.5,
            d * 0.5 + 0.044,
            0.031,
            size * w,
            0.026,
            ink,
          ).rotation.z = -angle;
        if (m.theme === 'dream')
          for (const s of [-1, 1]) oval(p, 0.245 * s, h * 0.899, 0, 0.27, 0.18, 0.25, red);
      } else if (t === 'book' || t === 'manifest') {
        box(p, 0, 0.017, 0, w, 0.033, d, 0x6c3026);
        for (const s of [-1, 1]) {
          box(p, s * w * 0.242, 0.048, 0, w * 0.472, 0.051, d * 0.947, ivory);
          for (let i = 0; i < 6; i++)
            box(p, s * w * 0.244, 0.076, (i - 2.5) * 0.062, w * (i === 1 ? 0.23 : 0.34), 0.006, 0.015, steel);
        }
        box(p, 0.128, 0.093, 0.11, 0.031, 0.032, 0.32, red).rotation.y = 0.34;
      } else if (t === 'case') {
        box(p, 0, h / 2, 0, w, h, d, 0x61362b);
        for (const s of [-1, 1]) {
          box(p, s * w * 0.32, h / 2, 0, 0.059, h + 0.022, d + 0.021, 0xc2925c);
          box(p, s * 0.135, h + 0.041, 0, 0.029, 0.102, 0.05, gold);
        }
        box(p, 0, h + 0.092, 0, 0.31, 0.044, 0.054, oak);
        box(p, 0, h * 0.78, d * 0.51, 0.105, 0.085, 0.05, gold);
      } else if (t === 'till') {
        box(p, 0, 0.101, 0, w, 0.201, d, steel);
        box(p, 0, 0.327, -0.15, w * 0.841, 0.291, 0.187, ink);
        box(p, 0, 0.332, -0.049, w * 0.712, 0.143, 0.031, 0x2a9b67, true);
        for (let i = 0; i < 16; i++)
          box(
            p,
            ((i % 8) - 3.5) * 0.075,
            0.219,
            i < 8 ? 0.099 : 0.182,
            0.058,
            0.043,
            0.063,
            i === 7 ? red : ivory,
          );
        box(p, 0.168, 0.126, 0.285, 0.177, 0.025, 0.025, ink);
      } else if (t === 'gold' || t === 'token') {
        bar(p, 0, h * 0.5, 0, w, h, d, gold);
        if (t === 'gold') bar(p, 0, h * 0.52, 0, w + 0.008, h * 0.62, d + 0.008, red);
      } else if (t === 'lectern') {
        box(p, 0, 0.47, 0, w * 0.78, 0.94, d * 0.77, oak);
        box(p, 0, h - 0.072, 0, w, 0.144, d, ink);
        label(p, 'EDELWEISS', 0, 0.66, d * 0.39 + 0.014, 1.1, 0.24, gold, 0x43231e);
      } else if (t === 'machine' || t === 'ticket' || t === 'brake' || t === 'switch' || t === 'fuse') {
        if (b.mount === undefined) {
          cube(t === 'brake' ? red : t === 'machine' ? 0x275584 : steel);
          box(p, 0, h * 0.665, d / 2, w * 0.85, h * 0.43, 0.073, ink);
          box(p, 0, h * 0.73, d / 2 + 0.047, w * 0.66, h * 0.12, 0.031, 0x72cdb4, true);
          for (let j = 0; j < 4; j++)
            box(
              p,
              (j - 1.5) * w * 0.14,
              h * 0.54,
              d / 2 + 0.072,
              w * 0.083,
              0.071,
              0.041,
              j === 3 ? red : ivory,
            );
          box(p, 0, h * 0.347, d / 2 + 0.041, w * 0.55, 0.075, 0.084, ink);
          if (t === 'machine') front(m.theme === 'metro' ? 'BILLETT' : 'PARKEN', 0x12375b);
        } else box(p, 0, h / 2, 0, w, h, d, ivory);
      } else if (b.glove) {
        box(p, 0, 0.076, 0, 0.083, 0.31, 0.59, ink);
        box(p, -0.039, 0.067, 0, 0.071, 0.16, 0.312, ivory);
        box(p, -0.105, 0.075, 0, 0.09, 0.033, 0.198, gold);
      } else if (t === 'sill') {
        box(p, 0, h * 0.5, 0, w, h, d, amber);
      } else if (t === 'track') {
        // Give the raised wet blocks a dark edge even in specular light.
        const { wheelX, sign, length } = b.profile;
        for (const x of [0, 2 * wheelX])
          for (let j = 0; j < length / 0.172; j++) {
            for (const s of [-1, 1])
              box(
                p,
                x + s * 0.086,
                0.009,
                -sign * j * 0.172,
                0.16,
                0.01,
                0.061,
                j % 4 ? 0x231816 : 0x43261d,
              ).rotation.y = s * sign * 0.32;
          }
      } else if (t === 'antenna') {
        bar(p, 0, h / 2, 0, 0.32, h, 0.32, steel);
        oval(p, 0, 4, 0, 2.8, 2.81, 0.53, ivory);
        oval(p, 0, 5.9, 0, 0.34, 0.34, 0.34, red, true);
      } else if (['bin', 'tyre'].includes(t)) bar(p, 0, h * 0.5, 0, w, h, d, ink);
      else {
        box(p, 0, h * 0.4, 0, w * 0.94, h * 0.8, d * 0.94, oak);
        box(p, 0, h * 0.87, 0, w * 0.91, h * 0.23, d, ink);
        for (let j = -1; j <= 1; j++)
          box(p, w * j * 0.23, h * 0.89, d * 0.5, 0.086, 0.07, 0.04, j ? red : ivory, true);
      }
      if (b.clue !== undefined) {
        const glowing = oval(
          p,
          0,
          t === 'antenna' ? 2.76 : Math.min(h + 0.22, 1.87),
          d / 2 + 0.094,
          0.122,
          0.122,
          0.122,
          b.clue === 3 ? gold : ivory,
          true,
        );
        animated.push((s, g) => {
          glowing.visible = !g.has(b.clue) && (b.clue >= 3 || b.clue === g.phase);
          glowing.tint.setHex(b.clue === 3 ? gold : b.clue >= 4 && g.required !== b.clue ? blue : ivory);
          glowing.scale.setScalar(g.reduce ? 0.094 : 0.079 + 0.041 * Math.sin(s * 4));
        });
        if (
          b.clue !== 3 &&
          !b.style &&
          b.mount === undefined &&
          !b.fixture &&
          t !== 'diana' &&
          t !== 'lara' &&
          t !== 'cook' &&
          t !== 'brake' &&
          t !== 'antenna' &&
          t !== 'ted' &&
          t !== 'wax' &&
          t !== 'track'
        )
          label(
            p,
            Pain.chapters[m.index].cards[b.clue].split(' ')[0],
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

    // MP_ROOMS. Attach fittings to the same parents as the simulation objects.
    Pain.interiors(k, m, animated, canvasMap, props);
    Pain.locations(k, m, animated, canvasMap, props);
    Pain.kitchens(k, m, animated, canvasMap, props, rad);
    Pain.scenery(k, m, animated, canvasMap, props);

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
        o.visible = !!b.style || !b.gone;
        o.position.set(b.x, b.y, b.z);
        if (b.kind === 'table' && b.tip) {
          const plate = Pain.tablePose(b);
          o.rotation.x = -plate.angle;
          o.position.set(b.x, plate.y, plate.z);
        } else if (b.tip) {
          o.rotation.x = (-Pain.ease(b.tip) * pi) / 2;
          if (b.fallen) o.rotation.y = -1.08;
          o.position.y += -Math.sin(o.rotation.x) * b.d * 0.5;
          o.position.z += -Math.sin(o.rotation.x) * Pain.sizes[b.kind][1] * 0.5;
        }
        if (b.fall !== undefined) {
          o.rotation.z = Math.min(pi * 0.46, Math.max(0, b.fall * 0.35));
          o.position.y += (Math.sin(o.rotation.z) * b.w) / 2;
        }
        if (b.trainZ !== undefined) o.visible = !!g.phase && (g.arriving || !b.gone);
      });
      animated.forEach((f) => f(s, g));
      for (let j = 0; j < lights.length; j++)
        lights[j].visible =
          g.reduce || (m.event === 'beat' ? Math.sin(j + s * 7) > 0.01 : j % 5 || Math.sin(s * 12) > -0.86);
    };
  }
  // MP_SHOULDER. Resolve the entire boom from the current pivot after smoothing.
  // Wall approach is immediate. Retreat is damped. Aim uses this exact camera ray.
  function boom(g, distance = 3.56, shoulder = 0.68, pivot, heading = g.p.yaw, pitch = g.p.pitch) {
    const p = g.p,
      low = p.pose === 'slide' || p.pose === 'prone' || p.pose === 'roll',
      fly = p.pose === 'fly';
    const v = Pain.vector(heading, pitch),
      a = {
        x: p.x,
        y: Math.min(
          Pain.ceiling(g.map, p.x, p.z) - 0.2,
          p.y + (pivot ?? (low ? 0.91 : fly ? 1.15 : p.duck ? 1.12 : 1.79)),
        ),
        z: p.z,
      };
    const d = {
      x: -v.x * distance + Math.cos(heading) * shoulder * p.shoulder,
      y: -v.y * distance + 0.17,
      z: -v.z * distance + Math.sin(heading) * shoulder * p.shoulder,
    };
    // Limit the boom along the ray. Clamping just Y after a collision test
    // could put the eye back inside a carriage wall or a seat at steep pitch.
    let t = Math.max(0, trace(g.map.blocks, a, d, 0.169).t - 0.012);
    // MP_SWING_CAMERA. An unlocked doorway is traversable, but the rotated
    // leaves can still sit between the landing spot and the camera. Inverse
    // rotate the boom around each hinge, matching passage() exactly.
    for (const door of g.map.doors) {
      if (door.style !== 'swing' || !door.gone || Math.abs(a.z - door.z) > distance + door.w / 2 + 1)
        continue;
      for (const side of [-1, 1]) {
        const yaw = -1.56 * side * Pain.ease(door.aperture),
          c = Math.cos(yaw),
          s = Math.sin(yaw),
          dx = a.x - door.x - (side * door.w) / 2,
          dz = a.z - door.z,
          near = Pain.segment(
            { x: c * dx - s * dz, y: a.y, z: s * dx + c * dz },
            { x: c * d.x - s * d.z, y: d.y, z: s * d.x + c * d.z },
            { x: (-side * door.w) / 4, y: door.y, z: 0, w: door.w / 2, h: door.h, d: 0.14 },
            0.2,
          );
        t = Math.min(t, Math.max(0, near - 0.025));
      }
    }
    // A guard running between the shoulder and lens can otherwise cover
    // the reticle for the full length of the coach. Use the same shortened
    // boom for the aim ray, and ease back out after the guard passes.
    for (const e of g.enemies || []) {
      if (e.hp <= 0 || (e.ambush && !e.hot)) continue;
      if ((e.x - p.x) * v.x + (e.z - p.z) * v.z >= -0.15) continue;
      const near = Pain.segment(a, d, Pain.hitbox(e), 0.24);
      t = Math.min(t, Math.max(0, near - 0.04));
    }
    function withinHeight(u) {
      const x = a.x + d.x * u,
        z = a.z + d.z * u,
        y = a.y + d.y * u;
      const floor = g.map.height(z);
      const carriage =
        g.map.carriage && g.phase && !g.arriving && Math.abs(x) < 2.84 && z < -10.68 && z > -33.86;
      return y >= floor + 0.24 && y <= (carriage ? 2.92 : floor + g.map.high - 0.42);
    }
    if (!withinHeight(t)) {
      let lo = 0,
        hi = t;
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) * 0.5;
        if (withinHeight(mid)) lo = mid;
        else hi = mid;
      }
      t = lo;
    }
    return { x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t, t, pivotY: a.y };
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
      this.patterns ??= Pain.surfaces.create(T);
      const scene = (this.scene = new T.Scene()),
        m = g.map,
        k = (this.kit = kitFor(scene, this.patterns)),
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
        (this.flash = new T.PointLight(0xffb464, 0, 4.8)),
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
        const rig = actor(k, o.kind, o);
        rig.shadow = plane(root, shadow, 0, 0, 0, 1.63, 1.28);
        rig.shadow.rotation.x = -pi / 2;
        return rig;
      });
      this.fx = k.effectPool();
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
      this.cans = Array.from({ length: 12 }, () => {
        const tin = k.group();
        k.bar(tin, 0, 0, 0, 0.244, 0.32, 0.244, red);
        for (const y of [-0.159, 0.159]) k.bar(tin, 0, y, 0, 0.26, 0.029, 0.26, steel);
        for (const side of [-1, 1]) {
          oval(tin, 0, -0.013, side * 0.116, 0.11, 0.079, 0.026, ivory);
          for (const x of [-0.04, 0, 0.04]) oval(tin, x, 0.05, side * 0.116, 0.034, 0.047, 0.022, ivory);
        }
        return tin;
      });
      // Three sections fit entirely between the last swept position and the
      // projectile. All three reuse the emissive box batch, even at full load.
      this.shots = Array.from({ length: 80 }, () => {
        const bolt = k.group();
        bolt.tail = box(bolt, 0, 0, -0.33, 0.41, 0.41, 0.34, gold, true);
        bolt.core = box(bolt, 0, 0, 0.075, 0.7, 0.7, 0.47, amber, true);
        bolt.tip = box(bolt, 0, 0, 0.405, 1, 1, 0.19, ivory, true);
        return bolt;
      });
      this.marks = Array.from({ length: 48 }, () => oval(root, 0, 0, 0, 0.083, 0.083, 0.083, ink));
      this.drops = Array.from({ length: m.outside || m.event === 'dream' ? 420 : 0 }, () =>
        box(root, 0, 0, 0, 0.015, m.index >= 7 ? 0.032 : 0.28, 0.015, 0x97b0c0, true),
      );
      this.avoid = 3.55;
      this.distance = 3.55;
      this.offset = 0.71;
      this.follow = 1.79;
      this.orbit = 0;
      this.bank = 0;
      this.haze = new T.Color(m.theme === 'dream' ? 0x402d49 : 0x1a3b52);
      g.aimEye = () => this.eyeFor(g, g.p.yaw, g.p.pitch);
      g.muzzle = (side) => {
        const rig = this.rigs[0];
        rig.pose({ ...g.p, kick: 0 });
        const hand = rig.arms[side > 0 ? 1 : 0].hand;
        const point = hand.localToWorld(new V(0, 0.108, -Pain.guns[g.p.gun].length));
        const hit = Pain.barrel(g.map.blocks, g.p, point);
        return hit.blocked ? { ...hit.point, blocked: hit.blocked } : { x: point.x, y: point.y, z: point.z };
      };
    }
    eyeFor(g, yaw, pitch) {
      const eye = boom(
        g,
        this.distance - this.orbit * 0.5,
        this.offset * (1 - this.orbit / pi),
        this.follow - this.orbit * 0.086,
        yaw,
        pitch,
      );
      const k = eye.t ? Math.min(1, this.avoid / eye.t) : 1;
      return {
        x: g.p.x + (eye.x - g.p.x) * k,
        z: g.p.z + (eye.z - g.p.z) * k,
        y: eye.pivotY + (eye.y - eye.pivotY) * k,
        t: Math.min(this.avoid, eye.t),
      };
    }
    draw(g, dt) {
      const { p, map: m, sim: s } = g,
        cam = this.camera,
        fly = p.pose === 'fly',
        smooth = 1 - Math.exp(-dt * 10);
      this.world(g);
      // MP_SHUTTER. Ease the look, never the world clock, steering or aim.
      const exposure = this.kit.exposure;
      const target = g.clock === 'normal' ? 0 : g.clock === 'manual' ? 0.78 : 1;
      exposure.value += (target - exposure.value) * (1 - Math.exp(-dt * (target ? 19 : 12)));
      const focus = exposure.value;
      this.scene.fog.color.copy(this.scene.background).lerp(this.haze, focus);
      this.scene.fog.density = 0.029 + focus * 0.006;
      const event = g.trigger >= 0 && s - g.trigger < 5;
      this.ambient.intensity = event && ['blackout', 'power'].includes(m.event) ? 0.48 : 0.94 - 0.12 * focus;
      if (m.theme === 'club' && !g.reduce) this.neon.color.setHSL((0.91 + s * 0.17) % 1, 0.86, 0.58);
      if (m.theme === 'garage' && !g.reduce)
        this.ambient.intensity *= Math.sin(s * 14) + Math.cos(s * 31) > 1.57 ? 0.38 : 1;
      if (!g.reduce && m.blocks.some((b) => b.alarm > 0))
        this.ambient.color.setHex(Math.sin(s * 13) > 0 ? 0xff9483 : 0xc2d9fa);
      else this.ambient.color.setHex(0xc2d9fa);
      // MP_PRACTICALS. Select existing fixtures on either side of this bay.
      const lamps = this.kit.emitters;
      for (const [light, side] of [
        [this.neon, -1],
        [this.rim, 1],
      ]) {
        let best = Infinity;
        for (const lamp of lamps) {
          const d = Math.abs(lamp.position.z - p.z + 2);
          if (lamp.position.x * side > 0 && d < best) {
            light.position.copy(lamp.position);
            best = d;
          }
        }
        light.position.y -= 0.19;
        light.intensity = best > 10 ? 0 : 44;
      }
      if (m.theme !== 'club') this.neon.color.setHex(0xffbc75);
      this.rim.color.setHex(0x75caff);
      if (m.theme === 'diner') {
        const counter = p.z < -12;
        const grill = p.x < -4 && p.z < -6.8;
        this.neon.position.set(
          counter ? -1.9 : grill ? -6 : -2.85,
          counter ? 2.92 : 2.34,
          counter ? -18.7 : grill ? -9.68 : -6.26,
        );
        this.neon.color.setHex(counter ? 0xff9b52 : 0xff8837);
        this.neon.intensity = (counter ? 46 : 49) * (0.22 + 0.78 * Pain.ease(Math.abs(p.z + 12) / 2));
        if (counter) this.rim.position.set(6.6, 2.76, -21.36);
        else this.rim.position.set(-5.89, 2.91, -3.12);
        this.rim.color.setHex(counter ? 0x69cfff : 0x89ceff);
        this.rim.intensity = counter ? 76 : 26;
        if (event) this.neon.intensity *= 0.16;
      } else if (m.theme === 'hq' && p.z < -22) {
        this.neon.position.set(-2.73, 2.6, -40.14);
        this.neon.intensity = 52;
        this.rim.position.set(3.78, 2.98, -29.6);
        this.rim.intensity = g.linked ? 16 : 32;
      }
      if (m.carriage && g.phase && !g.arriving && Math.abs(p.x) < 3 && p.z < -10 && p.z > -34) {
        for (const [light, side] of [
          [this.neon, -1],
          [this.rim, 1],
        ]) {
          light.position.set(1.46 * side, 2.86, clamp(p.z - 2.2, -33, -11));
          light.intensity = 6.5;
        }
      }
      if (m.traffic && !m.traffic.gone) {
        this.neon.position.set(m.traffic.x + 2.39, 0.82, m.traffic.z);
        this.neon.color.setHex(0xffdfae);
        this.neon.intensity = 12;
      }
      if (g.progress.headlight !== undefined && s - g.progress.headlight < 1.45) {
        const van = m.cars.find((b) => b.kind === 'van' && b.z === -42);
        if (van) {
          this.rim.position.set(van.x - van.w * 0.31, van.y + 0.76, van.z + van.d / 2 + 0.12);
          this.rim.color.setHex(0xffdfae);
          this.rim.intensity = g.reduce ? 24 : 18 + 38 * Math.sin((s - g.progress.headlight) * 2.15);
        }
      }
      if (m.event === 'beat' && !g.reduce) this.neon.intensity = 55 + 22 * Math.sin(s * 8);
      this.neon.intensity *= 1 + focus * 0.24;
      this.rim.intensity *= 1 + focus * 0.34;
      const zoom = p.focus && !g.inspect ? Pain.guns[p.gun].scope : 0;
      const landing = g.reduce ? 0 : clamp((p.land || 0) / 0.18, 0, 1) * (p.landImpact ?? 0.6);
      this.distance +=
        ((zoom ? 1.76 : g.reduce ? 3.57 : fly ? 4.46 : g.scale < 1 ? 3.18 : 3.57) +
          (g.reduce ? 0 : p.sprint * 0.39) -
          this.distance) *
        smooth;
      this.offset += ((innerWidth < innerHeight ? 0.39 : 0.73) - this.offset) * smooth;
      // Give the leading shoulder room beneath the reticle while extending.
      // Keep the horizontal boom steady as the player turns past cover.
      const vault = g.reduce ? 0 : p.vault?.amount || 0;
      const clearance = fly && !g.reduce ? 0.32 * Pain.diveBlend(p) + 0.115 * vault : 0;
      this.follow +=
        ((p.pose === 'roll'
          ? 1.79 - 0.6 * Pain.rollBlend(p)
          : 1.79 - 0.88 * Pain.diveBlend(p) + (fly ? 0.24 : 0) + clearance - (p.duck ? 0.67 : 0)) -
          landing * 0.245 -
          this.follow) *
        smooth;
      this.orbit += ((g.inspect ? pi : 0) - this.orbit) * smooth;
      const yaw = p.yaw + this.orbit;
      const pitch = p.pitch + (-0.11 - p.pitch) * (this.orbit / pi);
      g.orbiting = this.orbit > 0.075;
      this.avoid += dt * 2.8;
      const eye = this.eyeFor(g, yaw, pitch);
      this.avoid = eye.t;
      g.eye = eye;
      cam.position.set(eye.x, eye.y, eye.z);
      const tilt = m.event === 'dream' && !g.reduce ? Math.sin(s) * 0.084 : 0;
      // A change of gaze cannot change the direction of the horizon bank.
      const bank = fly
        ? Math.sign(p.landing === 2 ? 0 : p.landing || 0) * 0.035 + (p.steerAngle || 0) * 0.05
        : 0;
      this.bank += (clamp(bank, -0.05, 0.05) - this.bank) * smooth;
      cam.rotation.set(
        pitch,
        -yaw,
        g.reduce || p.pose === 'roll' ? 0 : tilt + g.gait.roll + this.bank,
        'YXZ',
      );
      cam.fov +=
        ((zoom ? 58 / zoom : g.reduce ? 59 : fly ? 64 + 2.2 * vault : g.scale < 1 ? 54 : 59) +
          (g.reduce ? 0 : p.sprint * 5 + p.kick * 13) +
          (innerHeight > innerWidth ? 9 : 0) -
          cam.fov) *
        smooth;
      if (g.footage && !g.reduce) {
        const e = g.enemies[g.footage.id],
          v = 1 - g.footage.left / 0.85;
        const origin = { x: p.x, y: p.y + 1.3, z: p.z };
        const travel = { x: e.x - p.x, y: e.y + 0.89 - origin.y, z: e.z - p.z };
        const fraction = Math.min(
          0.76 * Pain.ease(v * 1.8),
          Math.max(0, trace(m.blocks, origin, travel, 0.24).t - 0.08),
        );
        cam.position.set(
          origin.x + travel.x * fraction,
          origin.y + travel.y * fraction,
          origin.z + travel.z * fraction,
        );
        cam.lookAt(e.x, e.y + 0.93 - e.dead * 1.6, e.z);
        cam.rotateZ(-0.085 * Math.sin(v * pi));
        g.orbiting = true;
      }
      cam.updateProjectionMatrix();
      // A wide shoulder view can still catch the near edge of a leaf to
      // either side of the boom. Cut away only that foreground leaf once
      // Martin has fully passed it. Neither its frame nor cover is hidden.
      for (const { pivot, door, side } of this.kit.swingLeaves) {
        const half = door.w / 2;
        pivot.visible = !(
          door.gone &&
          p.z < door.z - half - 0.2 &&
          cam.position.z > p.z &&
          cam.position.z > door.z - half - 0.7 &&
          Math.abs(cam.position.x - door.x - side * half) < 1.75
        );
      }
      this.flash.intensity = 0;
      [p, ...g.enemies].forEach((o, i) => {
        const rig = this.rigs[i];
        rig.root.visible = i ? o.dead < 3.5 && !(o.ambush && !o.hot) : eye.t > 0.27 && !zoom && !g.footage;
        rig.pose(!i && g.orbiting ? { ...o, pitch } : o, i ? null : m.blocks);
        if (o.courier && o.hp > 0 && g.linked && !g.arriving && !g.progress.chased && g.phase === 1) {
          const look = Math.atan2(2.65 - o.x, o.z + 16) - o.yaw;
          rig.head.rotation.y -= clamp(Math.atan2(Math.sin(look), Math.cos(look)), -0.63, 0.63);
        }
        rig.shadow.visible = rig.root.visible;
        const floor = i ? m.height(o.z) : Pain.support(m, o);
        rig.shadow.position.set(o.x, floor + 0.028, o.z);
        rig.shadow.material.opacity = 0.88 / (1 + 2.4 * Math.max(0, o.y - floor));
        if (!i) rig.shadow.scale.set(1 + Pain.diveBlend(o) * 0.4, 1 + Pain.diveBlend(o) * 0.55, 1);
        for (const arm of rig.arms) {
          if (g.reduce) arm.flash.visible = false;
          if (arm.flash.visible && arm.weapon.visible && !g.reduce && !this.flash.intensity) {
            // Keep the refrigerator, carriage and street fixtures anchored.
            // One short local pulse, with priority to Martin's firing hand.
            arm.flash.getWorldPosition(this.flash.position);
            this.flash.intensity = i ? 5.5 : 8.5;
          }
        }
      });
      const colors = {
        shell: gold,
        water: blue,
        flame: 0xff5717,
        can: red,
        flash: 0xffeca3,
        glass: 0xb7eaff,
        smoke: 0x9b9a97,
        dust: 0x827873,
        spark: 0xffb23e,
        aid: 0x78ffa0,
        debris: oak,
      };
      this.fx.clear();
      g.effects.forEach((f, i) => {
        if (g.reduce && f.kind === 'flash') return;
        const shape =
          { smoke: 'puff', dust: 'puff', shell: 'bar1', glass: 'shard', can: 'bar1' }[f.kind] || 'box';
        const o = this.fx.get(shape, i),
          life = f.life / f.max;
        o.position.set(f.x, f.y, f.z);
        const angle = (f.angle || 0) + (f.max - f.life) * (f.spin ?? 9);
        o.rotation.set(angle, angle * 0.51, angle * 0.83);
        if (f.kind === 'glass') o.scale.set(0.122, 0.206, 0.012);
        else if (f.kind === 'shell') o.scale.set(0.046, 0.112, 0.046);
        else if (shape === 'puff') o.scale.setScalar((f.kind === 'smoke' ? 0.49 : 0.16) * Math.sqrt(life));
        else if (f.kind === 'spark') o.scale.set(0.014, 0.21 * life, 0.014);
        else if (f.kind === 'flame') o.scale.set(0.11, 0.39 * life, 0.12);
        else if (f.kind === 'can') o.scale.set(0.11, 0.18, 0.11);
        else o.scale.setScalar(f.kind === 'debris' ? 0.12 : f.kind === 'flash' ? 0.16 : 0.043);
        o.tint.setHex(colors[f.kind]);
        if (f.kind === 'glass' || f.kind === 'shell') {
          const shine = g.reduce ? 0.74 : 0.6 + 0.65 * Math.abs(Math.sin(angle));
          o.tint.multiplyScalar(shine * Math.min(1, life * 6));
        }
      });
      this.marks.forEach((o, i) => {
        const f = g.marks[i];
        o.visible = !!f;
        if (f) o.position.set(f.x, f.y, f.z);
      });
      let burger = 0,
        can = 0;
      this.shots.forEach((o, i) => {
        const q = g.shots[i];
        o.visible = !!q && q.gun !== 11 && q.gun !== 25;
        if (!q) return;
        if (q.gun === 25 && can < this.cans.length) {
          const tin = this.cans[can++];
          tin.visible = true;
          tin.rotation.set(s * 5, s * 2, s * 7);
          tin.position.set(q.x, q.y, q.z);
          return;
        }
        if (q.gun === 11 && burger < this.burgers.length) {
          const bun = this.burgers[burger++];
          bun.position.set(q.x, q.y, q.z);
          bun.rotation.x = s * 5;
          bun.visible = true;
          return;
        }
        o.position.set(q.x, q.y, q.z);
        o.lookAt(q.x + q.vx, q.y + q.vy, q.z + q.vz);
        const big = Pain.guns[q.gun].arc;
        const r = big ? 0.19 : 0.033 + focus * 0.044;
        const len = big ? 0.22 : Math.min(q.trail || 0.01, 0.62 + focus * 1.34);
        o.scale.set(r, r, len);
        o.translateZ(-len * 0.5);
        o.tail.tint.setHex(q.enemy ? 0xb62426 : 0xc37732);
        o.core.tint.setHex(q.enemy ? 0xff6139 : q.gun === 22 ? 0xff731e : q.gun === 21 ? blue : 0xffc04d);
        o.tip.tint.setHex(q.enemy ? 0xffdb99 : 0xfff7d9);
      });
      for (; can < this.cans.length; can++) this.cans[can].visible = false;
      for (; burger < this.burgers.length; burger++) this.burgers[burger].visible = false;
      this.drops.forEach((o, i) => {
        const snow = m.index >= 7,
          x = ((i * 3.827) % (2 * m.w)) - m.w,
          z = -m.b - ((i * 7.33) % (m.l - m.b));
        o.position.set(
          x + Math.sin(s + i) * (m.event === 'snow' ? 1.33 : 0.58),
          m.rise + 9 - ((i * 0.917 + s * (snow ? 1.4 : 14)) % 9),
          z,
        );
        if (m.theme === 'diner') {
          const { x, y } = o.position;
          o.visible =
            !(x > 5.7 && x < 8.96 && z > -37.83 && z < -33.67 && y < 2.44) &&
            !(x > -8.92 && x < -4.52 && z > -29.67 && y < 3.59);
        }
        o.rotation.z = m.event === 'snow' ? 0.71 : 0.11;
      });
      this.kit.flush();
      this.renderer.render(this.scene, cam);
    }
  }
  Object.assign(Pain, { View, boom });
})();

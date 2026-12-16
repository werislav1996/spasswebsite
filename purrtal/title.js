// Purrtal title vignette. The scale, tin and Ted share one physical timeline.
// Built-in sight lines behind the bezels keep the menu to one render pass.
(() => {
  'use strict';
  const T = window.THREE;
  class PurrTitle {
    constructor(renderer) {
      const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(34, 1, 0.03, 60);
      const pi = Math.PI,
        TAU = 2 * pi,
        { sin, cos, min, max, sqrt } = Math;
      const vec = (...v) => new T.Vector3(...v);
      const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
      const soft = (a, b, x) => {
        const r = clamp((x - a) / (b - a));
        return r * r * (3 - 2 * r);
      };
      const basic = (color, options = {}) => new T.MeshBasicMaterial({ color, ...options });
      const lit = (color, shiny = 16) =>
        new T.MeshPhongMaterial({ color, shininess: shiny, specular: 0x26343d });
      const group = (p = scene) => {
        const g = new T.Group();
        p.add(g);
        return g;
      };
      const place = (p, o, x, y, z) => {
        o.position.set(x, y, z);
        p.add(o);
        return o;
      };
      const solid = (p, geo, mat, x, y, z) => place(p, new T.Mesh(geo, mat), x, y, z);
      const unit = new T.BoxGeometry(),
        flat = new T.PlaneGeometry();
      const box = (p, m, x, y, z, w, h, d) => {
        const b = solid(p, unit, m, x, y, z);
        b.scale.set(w, h, d);
        return b;
      };
      const plane = (p, m, x, y, z, w, h, floor = false) => {
        const a = solid(p, flat, m, x, y, z);
        a.scale.set(w, h, 1);
        if (floor) a.rotation.x = -pi / 2;
        return a;
      };
      const cyl = (p, m, x, y, z, r, h, top = r) =>
        solid(p, new T.CylinderGeometry(top, r, h, 48), m, x, y, z);
      const ring = (p, m, x, y, z, r, t) => {
        const l = solid(p, new T.TorusGeometry(r, t, 8, 64), m, x, y, z);
        l.rotation.x = -pi / 2;
        return l;
      };
      function paint(w, h, fn) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        fn(ctx, w, h);
        const map = new T.CanvasTexture(c);
        map.colorSpace = T.SRGBColorSpace;
        map.anisotropy = 4;
        return map;
      }
      function decal(map, opacity = 1, glow = false) {
        return basic(0xffffff, {
          map,
          transparent: true,
          depthWrite: false,
          opacity,
          blending: glow ? T.AdditiveBlending : T.NormalBlending,
        });
      }
      const steel = lit(0x62747b, 45),
        iron = lit(0x28363d),
        black = lit(0x111d24),
        enamel = lit(0xe4e6e2),
        rubber = lit(0x13212a),
        frost = basic(0xedfdff),
        amber = basic(0xff9540),
        ice = basic(0x25efff),
        white = basic(0xffffff);
      scene.background = new T.Color(0x243c48);
      scene.fog = new T.FogExp2(0x719eaf, 0.026);
      scene.add(new T.HemisphereLight(0xeeffff, 0x8093aa, 1.39));
      place(scene, new T.DirectionalLight(0xfff9ef, 1.65), -3, 6, 4);
      place(scene, new T.DirectionalLight(0x98eafd, 1.9), 2, 4, -6);
      const spot = (x, y, z, c, power, d) => place(scene, new T.PointLight(c, power, d, 1.8), x, y, z);
      const glowI = spot(-0.23, 1.23, 0.55, 0x00caff, 3.4, 3.85);
      const glowII = spot(2.66, 0.36, 1.52, 0xff671b, 6.9, 3.5);
      spot(2.44, 2.5, 2.8, 0xffc38f, 5.2, 3.6);
      spot(1.3, 1.98, 6.05, 0xfff2dd, 5.4, 4);
      const fade = paint(256, 256, (c, w, h) => {
        const g = c.createRadialGradient(128, 128, 1, 128, 128, 128);
        for (const [at, a] of [
          [0, 1],
          [0.28, 0.69],
          [0.57, 0.25],
          [0.79, 0.063],
          [1, 0],
        ])
          g.addColorStop(at, 'rgba(255,255,255,' + a + ')');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
      });
      function pool(p, x, y, z, w, h, color, opacity, floor = true, glow = false) {
        const a = decal(fade, opacity, glow);
        a.color.set(color);
        return plane(p, a, x, y, z, w, h, floor);
      }
      let s = 3142;
      const rand = () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
      function tile(w, h, nx, ny, base, edge, bolts = true) {
        const map = paint(w, h, (c, w, h) => {
          const g = c.createLinearGradient(0, 0, 0, h);
          g.addColorStop(0, edge);
          g.addColorStop(0.15, base);
          g.addColorStop(0.73, base);
          g.addColorStop(1, edge);
          c.fillStyle = g;
          c.fillRect(0, 0, w, h);
          for (let i = 0; i < nx; i++)
            for (let j = 0; j < ny; j++) {
              const a = (i * w) / nx,
                b = (j * h) / ny,
                u = w / nx,
                v = h / ny;
              c.fillStyle = 'rgba(29,56,64,' + (0.01 + rand() * 0.08) + ')';
              c.fillRect(a, b, u, v);
              c.strokeStyle = 'rgba(16,31,41,.61)';
              c.lineWidth = 2.2;
              c.strokeRect(a, b, u, v);
              c.strokeStyle = 'rgba(255,255,255,.45)';
              c.lineWidth = 1.3;
              c.strokeRect(a + 2, b + 2, u - 4, v - 4);
              if (bolts)
                for (const x of [a + 8, a + u - 8])
                  for (const y of [b + 8, b + v - 8]) {
                    c.fillStyle = '#30475172';
                    c.beginPath();
                    c.arc(x, y, 1.7, 0, TAU);
                    c.fill();
                  }
            }
          // Bake subtle porcelain imperfections once, without a draw call per speck.
          const field = c.getImageData(0, 0, w, h);
          const pixels = field.data;
          for (let i = 0; i < pixels.length; i += 4) {
            const grain = (rand() - 0.5) * 10;
            pixels[i] += grain;
            pixels[i + 1] += grain;
            pixels[i + 2] += grain;
          }
          c.putImageData(field, 0, 0);
        });
        const mat = lit(0xffffff, 35);
        mat.map = map;
        return mat;
      }
      // A single aperture profile is used by the ceramic cutout, its luminous border and the sparks.
      function outline() {
        const p = new T.Shape();
        p.moveTo(-0.86, -0.56);
        p.bezierCurveTo(-0.86, -1.04, -0.47, -1.18, 0, -1.18);
        p.bezierCurveTo(0.47, -1.18, 0.86, -1.04, 0.86, -0.56);
        p.lineTo(0.86, 0.68);
        p.bezierCurveTo(0.86, 1.25, 0.83, 1.39, 0.64, 1.24);
        p.lineTo(0.34, 1.01);
        p.quadraticCurveTo(0, 1.105, -0.34, 1.01);
        p.lineTo(-0.64, 1.24);
        p.bezierCurveTo(-0.83, 1.39, -0.86, 1.25, -0.86, 0.68);
        p.closePath();
        return p;
      }
      const edge = outline(),
        pts = edge.getSpacedPoints(280);
      function hole(x, y, z, l, r, b, u, mat, floor = false) {
        const sh = new T.Shape();
        sh.moveTo(l, b);
        sh.lineTo(l, u);
        sh.lineTo(r, u);
        sh.lineTo(r, b);
        sh.closePath();
        sh.holes.push(edge);
        const geo = new T.ShapeGeometry(sh, 30),
          uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++)
          uv.setXY(i, (uv.getX(i) - l) / (r - l), (uv.getY(i) - b) / (u - b));
        const el = solid(scene, geo, mat, x, y, z);
        if (floor) el.rotation.x = -pi / 2;
      }
      hole(0, 1.48, 0, -6, 6, -1.48, 3.32, tile(2048, 1024, 10, 4, '#e4ebe8', '#8ba1a6'));
      hole(
        2.66,
        0,
        1.52,
        -8.66,
        3.34,
        -10.48,
        1.52,
        tile(1536, 1536, 10, 10, '#a5b4b6', '#70878c', false),
        true,
      );
      const backTiles = tile(1024, 1024, 5, 5, '#647781', '#263b43', false);
      // Service well beyond the turquoise flap.
      box(scene, iron, 0, -0.03, -3.5, 5, 0.06, 7);
      plane(scene, backTiles, 0, 2.1, -5, 5, 5);
      for (const side of [-1, 1]) {
        box(scene, steel, side * 1.07, 1.32, -2.53, 0.19, 3.8, 5);
        for (let i = 0; i < 7; i++) {
          const z = -0.22 - 0.75 * i;
          box(scene, iron, side * 0.965, 1.5, z, 0.15, 3.1, 0.19);
          box(scene, ice, side * 0.88, 1.43, z, 0.018, 1.84, 0.064);
          if (side === 1) {
            box(scene, steel, 0, 2.88, z, 1.98, 0.15, 0.27);
            box(scene, frost, 0, 2.78, z, 1.39, 0.036, 0.13);
            box(scene, black, 0, 0.05, z, 1.95, 0.1, 0.73);
          }
          box(scene, ice, side * 0.65, 0.11, z, 0.029, 0.014, 0.73);
        }
        box(scene, black, side * 1.02, 1.6, -4.8, 0.23, 3, 0.24);
      }
      const fan = group();
      fan.position.set(0, 1.72, -4.68);
      cyl(fan, black, 0, 0, 0, 0.77, 0.16).rotation.x = pi / 2;
      for (let i = 0; i < 7; i++) {
        const a = group(fan);
        a.rotation.z = (i * TAU) / 7;
        box(a, steel, 0, 0.37, 0.115, 0.19, 0.66, 0.09).rotation.y = 0.55;
      }
      const safety = ring(scene, ice, 0, 1.72, -4.51, 0.764, 0.012);
      safety.rotation.x = 0;
      for (let i = -6; i <= 6; i++) box(scene, iron, i * 0.105, 1.72, -4.49, 0.015, 1.6, 0.028);
      for (let i = 0; i < 9; i++) {
        const y = -0.36 - i * 0.64;
        box(scene, iron, 2.66, y, -0.036, 2.2, 0.63, 0.15);
        box(scene, black, 2.66, y, 3.06, 2.2, 0.63, 0.15);
        for (const a of [-1, 1]) box(scene, steel, 2.66 + a * 1.08, y, 1.52, 0.12, 0.63, 3.16);
        box(scene, amber, 2.66, y, 0.06, 2.1, 0.052, 0.05);
      }
      // Wall lettering and observation window.
      const label = paint(768, 1024, (c, w, h) => {
        c.fillStyle = '#162c35';
        c.textAlign = 'left';
        c.font = 'bold 55px Arial';
        c.fillText('FLUGFUTTER', 41, 133);
        c.fillRect(42, 169, 676, 13);
        c.font = 'bold 580px Arial';
        c.fillText('07', 28, 653);
        c.fillRect(42, 706, 676, 9);
        c.font = 'bold 44px Consolas';
        c.fillText('MASSE   /   400 G', 42, 797);
        for (let i = 0; i < 60; i++) c.fillRect(42 + i * 11, 867, rand() * 7 + 1, 65);
      });
      plane(scene, decal(label), 1.78, 2.54, 0.012, 1.027, 1.37);
      for (const side of [-1, 1]) {
        const x = 4.26 * side;
        box(scene, black, x, 2.36, 0.049, 3.63, 4.72, 0.094);
        for (let i = 0; i < 10; i++) box(scene, iron, x, 0.35 + i * 0.44, 0.091, 3.6, 0.415, 0.065);
        box(scene, steel, x, 2.5, 0.146, 3.58, 2.1, 0.15);
        box(scene, black, x, 2.5, 0.237, 3.44, 1.95, 0.08);
        for (let j = 0; j < 3; j++) {
          const px = x + (j - 1) * 1.102;
          const g = paint(250, 400, (c, w, h) => {
            const grad = c.createLinearGradient(0, 0, w / 2, h);
            grad.addColorStop(0, '#395261');
            grad.addColorStop(0.68, '#0f202a');
            grad.addColorStop(1, '#26333b');
            c.fillStyle = grad;
            c.fillRect(0, 0, w, h);
            c.fillStyle = '#61869440';
            for (let n = -4; n < 4; n++) c.fillRect(0, 175 + n * 36, 260, 1);
            c.fillStyle = '#caffffab';
            c.fillRect(47, 54, 195, 7);
            c.fillStyle = '#b2dadd12';
            c.beginPath();
            c.moveTo(32, 0);
            c.lineTo(126, 0);
            c.lineTo(242, h);
            c.lineTo(149, h);
            c.fill();
            for (let a = 0; a < 37; a++) {
              c.fillStyle = rand() > 0.74 ? '#f0b066' : '#63858a';
              c.fillRect(rand() * 250, 323 + rand() * 35, rand() * 4 + 1, 2);
            }
          });
          plane(scene, basic(0xffffff, { map: g }), px, 2.5, 0.285, 1.065, 1.76);
        }
        box(scene, steel, x, 1.43, 0.266, 3.6, 0.13, 0.47);
        box(scene, frost, x, 1.317, 0.26, 3.42, 0.036, 0.064);
        box(scene, black, side * 2.411, 2.38, 0.075, 0.1, 4.8, 0.15);
        box(scene, frost, side * 2.411, 2.48, 0.156, 0.04, 3.72, 0.013);
        box(scene, black, side * 6, 2.39, 5, 0.1, 4.8, 10);
        for (let i = 0; i < 9; i++) box(scene, steel, side * 5.9, 2.39, i * 1.2, 0.2, 4.7, 0.16);
      }
      box(scene, black, 0, 4.68, 4, 12, 0.2, 12);
      for (let i = 0; i < 11; i++) {
        box(scene, iron, 0, 4.58, i * 0.85, 12, 0.18, 0.65);
        for (let j = -1; j <= 1; j++) box(scene, frost, 3.5 * j, 4.455, i * 0.85, 3.1, 0.078, 0.18);
      }
      box(scene, black, 0, 4.03, 0.14, 12, 0.28, 0.34);
      box(scene, frost, 0, 3.91, 0.349, 11.84, 0.055, 0.11);
      pool(scene, 0, 3.79, 0.355, 10.5, 1.32, 0xb9eeff, 0.58, false, true);
      box(scene, iron, 0, 0.095, 0.073, 12, 0.19, 0.17);
      box(scene, steel, 0, 0.204, 0.04, 12, 0.044, 0.13);
      for (let m = -4; m <= 4; m++) box(scene, frost, 1.28 * m, 0.088, 0.165, 1.16, 0.027, 0.025);
      pool(scene, 0, 0.013, 0.065, 13, 0.92, 0x0d1d26, 0.74);
      // Acoustic receiver and intercom on a porous tile.
      const speaker = group();
      speaker.position.set(1.79, 1.31, 0.086);
      box(speaker, black, 0, 0, 0, 0.9, 0.27, 0.12);
      for (let i = -12; i < 9; i++) box(speaker, steel, i * 0.032, 0.01, 0.071, 0.013, 0.178, 0.018);
      const signal = basic(0x8badaf);
      box(speaker, signal, 0.342, 0, 0.072, 0.058, 0.074, 0.02);
      const grains = [];
      function gate(x, y, z, floor, col, base, direction) {
        const g = group();
        g.position.set(x, y, z);
        if (floor) g.rotation.x = -pi / 2;
        const glow = paint(768, 1024, (c, w, h) => {
          c.save();
          c.translate(w * 0.5, h * 0.5);
          c.scale(300, -300);
          c.beginPath();
          pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
          c.closePath();
          for (const [w, a] of [
            [0.56, 0.026],
            [0.42, 0.038],
            [0.32, 0.065],
            [0.21, 0.105],
            [0.14, 0.23],
            [0.085, 0.54],
            [0.052, 0.92],
          ]) {
            c.strokeStyle = col;
            c.globalAlpha = a;
            c.lineWidth = w;
            c.stroke();
          }
          c.restore();
        });
        const sheet = plane(g, decal(glow, 1, true), 0, 0, 0.026, 2.56, 3.413);
        sheet.renderOrder = 1;
        const glowEdge = pts.map((v) => vec(v.x, v.y, 0));
        const crv = new T.CatmullRomCurve3(glowEdge.slice(0, -1), true);
        solid(g, new T.TubeGeometry(crv, 230, 0.043, 8, true), base, 0, 0, 0.016);
        solid(g, new T.TubeGeometry(crv, 230, 0.013, 8, true), white, 0, 0, 0.059);

        const geo = new T.BufferGeometry(),
          arr = new Float32Array(85 * 3);
        geo.setAttribute('position', new T.BufferAttribute(arr, 3));
        const sparks = new T.Points(
          geo,
          new T.PointsMaterial({
            size: 0.026,
            transparent: true,
            opacity: 0.92,
            color: col,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        );
        sparks.frustumCulled = false;
        g.add(sparks);
        const beads = Array.from({ length: direction < 0 ? 2 : 1 }, () =>
          solid(g, new T.SphereGeometry(0.042, 10, 8), frost, 0, 0, 0.076),
        );
        grains.push((t, lit) => {
          sheet.material.opacity = 0.82 + 0.115 * sin(t * 3) + lit * 0.5;
          for (let i = 0; i < 85; i++) {
            const life = (i * 0.7246 + t * (0.47 + (i % 8) * 0.11)) % 1;
            const p = pts[Math.floor(((i * 0.717 + direction * t * 0.036 + 600) % 1) * 280)];
            arr[i * 3] = p.x * (1 + life * life * 0.19);
            arr[i * 3 + 1] = p.y * (1 + life * life * 0.138) + life * 0.051;
            arr[i * 3 + 2] = 0.067 + life * 0.075;
          }
          geo.attributes.position.needsUpdate = true;
          beads.forEach((a, i) => {
            const p = pts[Math.floor(((500 + direction * t * 0.15 + i * 0.063) % 1) * 280)];
            a.position.set(p.x, p.y, 0.068);
          });
        });
      }
      gate(0, 1.48, 0.006, false, '#00c6ff', ice, 1);
      gate(2.66, 0.008, 1.52, true, '#ff671c', amber, -1);
      pool(scene, 0.05, 0.012, 1.19, 2.93, 4.62, 0x00d5ff, 0.47, true, true);
      pool(scene, 2.65, 0.017, 2.47, 3.15, 4.2, 0xff670f, 0.32, true, true);
      // The can is caught by a padded scale. The script uses the same ballistic arc as the diagram.
      const g = 12,
        drop = 3.2,
        speed = sqrt(2 * g * drop),
        fall = speed / g,
        flight = sqrt((2 * 1.16) / g),
        distance = flight * speed;
      const scale = group();
      scale.position.set(0, 0.004, distance);
      pool(scale, 0, 0.004, 0, 2.04, 2.04, 0x0c2028, 0.77);
      cyl(scale, black, 0, 0.031, 0, 0.668, 0.06, 0.627);
      cyl(scale, steel, 0, 0.069, 0, 0.618, 0.02);
      const confirm = basic(0xffa23e);
      ring(scale, confirm, 0, 0.08, 0, 0.575, 0.019);
      cyl(scale, rubber, 0, 0.106, 0, 0.55, 0.05, 0.54);
      for (let j = 0; j < 5; j++) ring(scale, steel, 0, 0.133, 0, 0.11 + j * 0.081, 0.005);
      for (let j = 0; j < 22; j++) {
        box(scene, confirm, -0.78 - j * 0.19, 0.013, distance, 0.1, 0.01, 0.046);
      }
      const chute = group();
      chute.position.set(2.66, 3.2, 1.52);
      cyl(chute, black, 0, 0.98, 0, 0.212, 1.42);
      cyl(chute, steel, 0, 0.533, 0, 0.354, 0.38);
      cyl(chute, enamel, 0, 0.455, 0, 0.393, 0.323, 0.355);
      cyl(chute, black, 0, 0.268, 0, 0.392, 0.081);
      ring(chute, amber, 0, 0.276, 0, 0.396, 0.014);
      const arms = [-1, 1].map((d) => {
        const a = group(chute);
        box(a, black, d * 0.286, 0.027, 0, 0.055, 0.47, 0.27);
        box(a, steel, d * 0.238, -0.21, 0, 0.135, 0.045, 0.25);
        return a;
      });
      const can = group();
      const stamp = paint(768, 256, (c, w, h) => {
        c.fillStyle = '#ff6a28';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 3; i++) {
          c.save();
          c.translate(128 + i * 256, 127);
          c.fillStyle = '#fdf4df';
          c.beginPath();
          c.moveTo(-80, -38);
          c.quadraticCurveTo(-32, -106, 56, -38);
          c.quadraticCurveTo(-32, 36, -80, -38);
          c.fill();
          c.beginPath();
          c.moveTo(42, -38);
          c.lineTo(80, -73);
          c.lineTo(80, -4);
          c.fill();
          c.fillStyle = '#1b3136';
          c.beginPath();
          c.arc(-47, -41, 6, 0, TAU);
          c.fill();
          c.textAlign = 'center';
          c.font = '900 53px Arial';
          c.fillText('MAMPF', 0, 63);
          c.restore();
        }
      });
      const tin = lit(0xffffff);
      tin.map = stamp;
      cyl(can, tin, 0, 0, 0, 0.227, 0.34);
      cyl(can, steel, 0, 0.18, 0, 0.235, 0.027);
      cyl(can, steel, 0, -0.18, 0, 0.235, 0.027);
      ring(can, enamel, 0, 0.196, 0, 0.218, 0.009);
      ring(can, enamel, 0, -0.193, 0, 0.218, 0.01);
      ring(can, iron, 0, 0.197, -0.049, 0.055, 0.008);
      const ted = new window.TedCat();
      this.hat = PurrTed.paperHat(ted.head);
      this.hat.visible = false;
      scene.add(ted.root);
      ted.root.rotation.y = pi - 0.37;
      ted.root.scale.setScalar(1.65);
      ted.root.position.set(1.25, 0.008, 3.55);
      const shadow = group();
      pool(shadow, 1.16, 0.019, 3.52, 1.93, 2.13, 0x0b1d26, 0.84);
      pool(shadow, 1.13, 0.02, 3.59, 1.36, 1.59, 0x0a1217, 0.73);
      shadow.position.set(0.08, 0, 0.16);
      ted.root.updateMatrix();
      for (const leg of ted.legs) {
        const center = leg.foot.position.clone().applyMatrix4(ted.root.matrix);
        pool(scene, center.x, 0.027, center.z, 0.53, 0.48, 0x051318, 0.79);
      }
      const scaleSeal = paint(256, 256, (c) => {
        c.fillStyle = '#cedfe0';
        const pad = (x, y, w, h, a) => {
          c.beginPath();
          c.ellipse(x, y, w, h, a, 0, TAU);
          c.fill();
        };
        for (let i = 0; i < 4; i++) {
          const d = i - 1.5;
          pad(128 + d * 40, 76 + 19 * d * d, 15, 24, d * 0.26);
        }
        pad(128, 145, 48, 33, 0);
        pad(105, 164, 29, 23, -0.4);
        pad(151, 164, 29, 23, 0.4);
      });
      const seal = plane(scale, decal(scaleSeal, 0.82), 0, 0.144, 0, 0.56, 0.56, true);
      const rim = pool(scene, 0, 0.014, distance, 2.9, 2.82, 0x57ffdf, 0, true, true);
      const ventLight = pool(scene, 1.79, 1.31, 0.185, 1.22, 0.54, 0x00ccd8, 0.14, false, true);
      const reflection = pool(scene, 0.06, 0.015, 0.63, 1.52, 3.23, 0x25cfff, 0.47, true, true);
      const orangeLight = pool(scene, 2.63, 0.02, 2.78, 1.94, 3.2, 0xff7b24, 0.36, true, true);
      const beam = pool(scene, 0, 1.5, 0.12, 2.35, 3.17, 0x13e6ff, 0.04, false, true);
      const glint = pool(scene, 2.66, 0.036, 1.52, 2.3, 2.76, 0xff7d31, 0.04, true, true);
      const beamI = pool(scene, 0, 1.46, 0.108, 1.2, 1.6, 0xabfaff, 0.04, false, true);
      const contact = pool(scene, 0, 0.154, distance, 0.92, 0.91, 0x05111d, 0, true);
      for (const side of [-1, 1]) {
        // Bars under the tinted inspection windows and their blurred bounce light.
        pool(scene, 4.25 * side, 1.319, 0.354, 4.78, 0.44, 0xc3faff, 0.33, false, true);
        pool(scene, 4.28 * side, 0.023, 0.44, 3.83, 1.91, 0x90efff, 0.17, true, true);
        pool(scene, side * 2.42, 2.4, 0.237, 0.47, 5.36, 0xc8faff, 0.31, false, true);
      }
      // Static framing shares geometry. Keep all of the moving hardware independent.
      const batches = new Map();
      for (const raw of scene.children) {
        if (raw.geometry !== unit) continue;
        const batch = batches.get(raw.material) || [];
        batch.push(raw);
        batches.set(raw.material, batch);
      }
      for (const [material, boxes] of batches) {
        if (boxes.length < 2) continue;
        const inst = new T.InstancedMesh(unit, material, boxes.length);
        boxes.forEach((b, i) => {
          b.updateMatrix();
          inst.setMatrixAt(i, b.matrix);
          scene.remove(b);
        });
        scene.add(inst);
      }
      const target = vec();
      const ready = ted.ready;
      const before = 3.44,
        pace = 0.72,
        through = before + fall / pace,
        hit = through + flight / pace;
      const events = [
        [before - 0.17, 'launch', 0.73, 0.38],
        [through - 0.02, 'warp', 0.39, 0.42],
        [hit, 'can', 0.04, 0.44],
        [hit + 0.15, 'pad', 0.08, 0.42],
        [6.955, 'mrr', 0.31, 0.66],
        [8.29, 'paper', 0.15, 0.27],
      ];
      let age = 0;
      const chime = (previous, t) => {
        for (const [at, name, pan, level] of events) {
          if (previous <= at && t > at) this.onCue?.(name, pan, level);
        }
      };
      function paintFrame(dt, aspect, reduced) {
        const advance = reduced ? 0 : clamp(dt, 0, 0.1);
        const previous = age % 10.8;
        age = (age + advance) % 810;
        const time = reduced ? 0 : age;
        const t = time % 10.8;
        if (!reduced) chime(previous, t);
        const slice = (a, b, width = 0.22) => soft(a, a + width, t) - soft(b - width, b, t);
        const stage = clamp((t - before) * pace, 0, fall + flight);
        const flashI = slice(through - 0.12, through + 0.46, 0.19);
        const flashII = slice(through - 0.38, through + 0.14, 0.16);
        const elapsed = max(0, t - hit);

        const recover = soft(8.2, 8.87, t);
        const loaded = soft(9.19, 9.81, t);
        const bounce = Math.abs(sin(elapsed * 23)) * Math.exp(-elapsed * 10);
        const lifted = cos(elapsed * 33) * Math.exp(-elapsed * 11) * soft(0, 0.065, elapsed);
        const ejected = stage >= fall && t < 9;
        if (!ejected) {
          const tau = t < 9 ? stage : 0;
          const feed = t > 9 ? 0.62 * (1 - loaded) : 0;
          can.position.set(2.66, drop - 0.5 * g * tau * tau + feed, 1.52);
          can.rotation.set(0, 0.44 + tau * 0.44, 0);
        } else {
          const q = stage - fall,
            spin = q / flight;
          can.position.set(
            0,
            1.48 - 0.5 * g * q * q + 0.136 * bounce - 0.035 * lifted - 0.46 * recover,
            speed * q,
          );
          can.rotation.set(
            -pi / 2 + pi * 0.5 * spin + 0.19 * bounce,
            0.44 + 0.44 * fall + 1.71 * spin,
            0.125 * sin(pi * spin) + lifted * 0.23,
          );
        }
        contact.material.opacity = (ejected ? soft(through, hit, t) : 0) * (0.8 - bounce * 0.62);
        signal.color.setHex(slice(2.21, 4.7) + slice(6.6, 8) > 0.33 ? 0x6dfbe7 : 0x40616f);
        const green = slice(hit - 0.05, 8.85, 0.11);
        confirm.color.setRGB(1 - 0.87 * green, 0.33 + 0.66 * green, 0.055 + 0.47 * green);
        rim.material.opacity = green * (0.18 + 0.18 * bounce);
        scale.position.y = 0.004 - 0.031 * lifted;
        seal.material.opacity = 0.7 - 0.51 * green;
        const spread = slice(before - 0.23, 9.98, 0.225);
        arms[0].position.x = -0.22 * spread;
        arms[1].position.x = 0.22 * spread;
        fan.rotation.z = time * 0.83;
        ventLight.material.opacity = 0.04 + 0.26 * slice(2.2, 4.6) + 0.2 * slice(6.6, 8);
        glowI.intensity = 3.65 + 0.16 * sin(time * 3.5) + 8 * flashI;
        glowII.intensity = 7.59 + 0.31 * cos(time * 3.7) + 11 * flashII;
        beam.material.opacity = 0.036 + 0.45 * flashI;
        beamI.material.opacity = 0.03 + 0.82 * flashI;
        glint.material.opacity = 0.044 + 0.68 * flashII;
        reflection.material.opacity = 0.41 + 0.27 * flashI;
        orangeLight.material.opacity = 0.32 + 0.33 * flashII;
        grains[0](time, flashI);
        grains[1](time, flashII);
        // His ears lead the glance. Follow the tin, brace for contact, then ask for it.
        const listen = slice(1.92, 3.74, 0.47);
        const watch = slice(2.64, through + 0.07, 0.55);
        const peer = slice(through - 0.12, 6.78, 0.49);
        const recoil = slice(hit - 0.05, hit + 0.42, 0.14);
        const expect = slice(6.32, 8.13, 0.42);
        const mew = slice(6.94, 7.41, 0.16) + slice(7.47, 7.88, 0.15) * 0.65;
        const confused = slice(8.45, 9.58, 0.36);
        const peek = slice(0.08, 1.92, 0.53);
        ted.update(advance, {
          idle: true,
          panic: 0,
          proud: 0.62 * expect,
          near: 0.4 * watch,
          landing: clamp(elapsed / 0.29),
        });
        const blink =
          (1 - soft(0.007, 0.096, Math.abs(((time + 0.81) % 3.76) - 0.092))) * (1 - 0.95 * watch);
        const gaze = 0.6 * watch - 0.84 * peer;
        for (const eye of ted.eyes)
          eye.set(0.29 + 0.25 * expect + 0.34 * watch + 0.13 * confused, blink, gaze);
        ted.head.rotation.y +=
          0.085 + 0.96 * watch - 0.72 * peer - 0.42 * confused + 0.05 * sin(time * 1.55);
        ted.head.rotation.x +=
          0.21 +
          0.27 * watch -
          0.68 * peer +
          0.09 * expect +
          0.12 * recoil +
          0.022 * cos(time * 1.73) +
          0.066 * mew;
        ted.head.rotation.z +=
          -0.105 * peek +
          0.125 * listen -
          0.09 * peer +
          0.12 * expect -
          0.15 * confused +
          0.034 * sin(time * 0.93);
        ted.ears[0].rotation.y -= 0.46 * listen + 0.24 * recoil;
        ted.ears[1].rotation.z += 0.31 * listen + 0.08 * sin(24 * time) * expect;
        ted.ears[0].rotation.x += 0.36 * recoil;
        ted.ears[1].rotation.x += 0.28 * recoil;
        ted.jaw.visible = mew > 0.012;
        ted.jaw.scale.set(0.85, 0.72 * mew, 1);
        ted.bell.rotation.z +=
          0.15 * sin(elapsed * 17) * Math.exp(-elapsed * 2.5) + 0.096 * mew + 0.047 * sin(time * 2.1);
        const portrait = window.innerHeight > window.innerWidth;
        const wide = clamp((aspect - 1.76) * 0.47);
        const sway = 0.044 * sin(time * 0.64);
        camera.position.set(
          (portrait ? 1.37 : 0) + sway,
          2.46 + 0.038 * sin(time * 0.58),
          9.87 + 0.061 * cos(time * 0.51),
        );
        target.set(portrait ? 1.42 : 0, 1.03 + 0.018 * sin(time * 0.7), 0);
        camera.lookAt(target);
        const screenW = portrait ? 6.44 : 9.97;
        camera.fov = (2 * Math.atan(max(2.98, screenW / (2 * aspect)) / 9.55) * 180) / pi;
        camera.aspect = aspect;
        camera.setViewOffset(aspect, 1, portrait ? 0 : -aspect * (0.024 + wide * 0.126), 0, aspect, 1);
        renderer.render(scene, camera);
      }
      this.scene = scene;
      this.ready = ready;
      this.draw = paintFrame;
    }
  }
  window.PurrTitle = PurrTitle;
})();

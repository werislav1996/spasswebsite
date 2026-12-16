// Epilogue. Ted finally gets what he came for. The whole scene is procedural,
// including the sunrise beyond the glass and the print on the delivery box.
(() => {
  'use strict';
  const T = window.THREE;
  const { sin, cos, exp, max, min, PI } = Math,
    TAU = PI * 2;
  const unit = new T.BoxGeometry(),
    plane = new T.PlaneGeometry(),
    ball = new T.SphereGeometry(1, 18, 12);
  const lit = (color, opts = {}) =>
    new T.MeshPhongMaterial({ color, specular: 0x30271e, shininess: 19, ...opts });
  const ink = (color, opts = {}) => new T.MeshBasicMaterial({ color, ...opts });
  const add = (parent, node, x = 0, y = 0, z = 0) => {
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  };
  const mesh = (p, g, m, ...xyz) => add(p, new T.Mesh(g, m), ...xyz);
  const group = (p, ...xyz) => add(p, new T.Group(), ...xyz);
  function shape(p, g, m, x, y, z, w, h, d) {
    const a = mesh(p, g, m, x, y, z);
    a.scale.set(w, h, d);
    return a;
  }
  const box = (p, m, ...dims) => shape(p, unit, m, ...dims);
  const dot = (p, m, ...dims) => shape(p, ball, m, ...dims);
  const card = (p, m, x, y, z, w, h, floor = false) => {
    const a = shape(p, plane, m, x, y, z, w, h, 1);
    if (floor) a.rotation.x = -PI / 2;
    return a;
  };
  const cyl = (p, m, x, y, z, r, h, top = r) => mesh(p, new T.CylinderGeometry(top, r, h, 36), m, x, y, z);
  const ring = (p, m, x, y, z, r, t) => mesh(p, new T.TorusGeometry(r, t, 8, 44), m, x, y, z);
  const vec = (...v) => new T.Vector3(...v);
  function paint(w, h, fn) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    fn(canvas.getContext('2d'), w, h);
    const m = new T.CanvasTexture(canvas);
    m.colorSpace = T.SRGBColorSpace;
    m.anisotropy = 4;
    return m;
  }
  function fade(a, b, x) {
    const t = max(0, min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }
  function pane(p, points, material, radius) {
    return mesh(
      p,
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((a) => vec(...a))), 24, radius, 8),
      material,
    );
  }
  class PurrEnding {
    constructor(renderer) {
      const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(36, 1, 0.03, 50);
      this.scene = scene;
      let seed = 5433;
      const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      const cream = lit(0xfff0d6),
        chalk = lit(0xfff5ed),
        peach = lit(0xe57c52),
        sea = lit(0x417979);
      const blue = lit(0x244c4d),
        brass = lit(0xeab86c, { shininess: 54, specular: 0x95713e });
      const wood = lit(0xb87947),
        dark = lit(0x352c2b),
        leaf = lit(0x244b30);
      const shine = ink(0xfff7dc);
      const sky = paint(1440, 880, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#538fbc');
        g.addColorStop(0.32, '#f7d6c0');
        g.addColorStop(0.64, '#fff0c3');
        g.addColorStop(1, '#fed393');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fffdd3';
        c.beginPath();
        c.arc(971, 472, 73, 0, TAU);
        c.fill();
        const glow = c.createRadialGradient(971, 472, 57, 971, 472, 342);
        glow.addColorStop(0, '#fffbcfbe');
        glow.addColorStop(0.6, '#ffebad56');
        glow.addColorStop(1, '#ffde9e00');
        c.fillStyle = glow;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#fff9ef92';
        for (let i = 0; i < 40; i++) {
          c.beginPath();
          c.ellipse(rand() * w, 95 + rand() * 315, 14 + rand() * 171, 1 + rand() * 4, 0, 0, TAU);
          c.fill();
        }
        for (const [color, y0, rough] of [
          ['#c2a099', 536, 87],
          ['#aa8e91', 626, 51],
          ['#776f7a', 686, 36],
        ]) {
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(0, h);
          for (let x = 0; x <= w; x += 6) {
            const y =
              y0 +
              rough *
                (sin(x * 0.011 + y0) +
                  0.5 * sin(x * 0.027 + y0 * 0.7) +
                  0.25 * sin(x * 0.047) +
                  0.13 * rand());
            c.lineTo(x, y);
          }
          c.lineTo(w, h);
          c.fill();
        }
        for (let i = 0; i < 60; i++) {
          let x = rand() * w,
            z = 670 + rand() * 122;
          const roof = 45 + rand() * 89;
          c.fillStyle = '#4f535b';
          c.fillRect(x, z, roof, 168);
          c.beginPath();
          c.moveTo(x - 9, z);
          c.lineTo(x + roof / 2, z - 38);
          c.lineTo(x + roof + 9, z);
          c.fill();
          c.fillRect(x + roof * 0.72, z - 45, 8, 41);
          c.fillStyle = '#ffd997';
          for (let k = 0; k < 3; k++)
            if (rand() < 0.61) c.fillRect(x + 11 + k * roof * 0.26, z + 16, 8, 14);
        }
      });
      scene.background = new T.Color(0xf4dcc0);
      scene.add(new T.HemisphereLight(0xfff5eb, 0xe6cac1, 1.41));
      add(scene, new T.DirectionalLight(0xfff9ed, 1.46), -2, 5, 7);
      add(scene, new T.DirectionalLight(0xffd089, 2.87), 4, 3, -6);
      add(scene, new T.PointLight(0xffc578, 5.36, 5.3, 1.8), 3.1, 2.27, 0.17);
      add(scene, new T.PointLight(0xffefde, 3.62, 3.42, 1.7), 1.41, 2.125, 3.87);
      const fadeTexture = paint(256, 256, (c, w, h) => {
        const grad = c.createRadialGradient(128, 128, 0, 128, 128, 128);
        for (const [stop, a] of [
          [0, 1],
          [0.2, 0.89],
          [0.57, 0.3],
          [0.87, 0.032],
          [1, 0],
        ])
          grad.addColorStop(stop, 'rgba(255,255,255,' + a + ')');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);
      });
      const haze = (p, x, y, z, w, h, color, opacity, floor, bright = false) => {
        const mat = ink(color, {
          map: fadeTexture,
          opacity,
          transparent: true,
          depthWrite: false,
          blending: bright ? T.AdditiveBlending : T.NormalBlending,
        });
        return card(p, mat, x, y, z, w, h, floor);
      };
      const ao = (p, x, z, w, d, a = 0.71, y = 0.009) => haze(p, x, y, z, w, d, 0x29170e, a, true);
      const maple = paint(1536, 1536, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#9c6f50');
        g.addColorStop(0.76, '#e3af77');
        g.addColorStop(1, '#c99264');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 14; i++) {
          let y = (i * h) / 14;
          c.fillStyle = 'rgba(56,23,5,' + rand() * 0.09 + ')';
          c.fillRect(0, y, w, h / 14);
          c.fillStyle = '#613e2989';
          c.fillRect(0, y, w, 1.7);
          c.fillStyle = '#ffe9c576';
          c.fillRect(0, y + 2, w, 1.25);
        }
        for (let i = 0; i < 2000; i++) {
          c.strokeStyle = rand() > 0.5 ? '#ffe79737' : '#6a2e1719';
          c.lineWidth = 0.5 + rand() * 1.2;
          const x = rand() * (w + 370) - 370,
            y = rand() * h;
          c.beginPath();
          c.moveTo(x, y);
          c.bezierCurveTo(x + 65, y + rand() * 12 - 6, x + 228, y + rand() * 8 - 4, x + 388, y);
          c.stroke();
        }
      });
      card(scene, lit(0xffffff, { map: maple }), 0, 0, 1.8, 12, 10, true);
      const backsplash = paint(1024, 512, (c, w, h) => {
        c.fillStyle = '#dfdbcd';
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 8; j++)
          for (let i = -1; i < 8; i++) {
            const x = i * 128 + (j % 2) * 64,
              y = j * 64;
            c.fillStyle = 'rgba(255,252,233,' + (0.42 + rand() * 0.52) + ')';
            c.fillRect(x + 2, y + 2, 125, 61);
            c.fillStyle = '#fffbef';
            c.fillRect(x + 4, y + 3, 119, 2);
          }
      });
      card(scene, lit(0xffffff, { map: backsplash }), 0, 2.33, -2.64, 12, 5.2);
      card(scene, ink(0xffffff, { map: sky }), 1.86, 3.04, -2.62, 5.28, 3.23);
      for (const x of [-0.79, 0.83, 3.82, 4.51]) {
        box(scene, chalk, x, 3.045, -2.54, 0.102, 3.31, 0.145);
        box(scene, cream, x + 0.042, 3.055, -2.48, 0.027, 3.28, 0.088);
      }
      for (const y of [1.44, 3.63, 4.68]) box(scene, chalk, 1.86, y, -2.52, 5.4, 0.091, 0.123);
      box(scene, cream, 1.88, 1.425, -2.36, 5.56, 0.112, 0.665);
      const sun = haze(scene, 2.78, 2.912, -2.11, 3.89, 3.39, 0xffc266, 0.64, false, true);
      // Warm stripes of light cast by the mullions across the wooden surface.
      const light = paint(1024, 1024, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#fff4c5');
        g.addColorStop(0.7, '#ffbb6752');
        g.addColorStop(1, '#ffc46e00');
        c.fillStyle = g;
        c.transform(1, 0, -0.62, 1, 232, 0);
        for (const x of [190, 544, 914]) {
          c.fillRect(x, 0, 330, 392);
          c.fillRect(x, 411, 330, 650);
        }
      });
      card(
        scene,
        ink(0xffdeb1, {
          map: light,
          opacity: 0.41,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
        1.81,
        0.005,
        1.73,
        9.5,
        7.5,
        true,
      );
      box(scene, blue, 0, 0.52, -1.98, 12, 1.04, 1.21);
      for (let i = -5; i <= 5; i++) {
        const x = i * 1.12;
        box(scene, sea, x, 0.54, -1.337, 1.095, 0.9, 0.102);
        box(scene, blue, x, 0.534, -1.278, 0.95, 0.77, 0.025);
        box(scene, sea, x, 0.539, -1.254, 0.886, 0.69, 0.049);
        box(scene, brass, x, 0.803, -1.172, 0.32, 0.041, 0.056);
      }
      box(scene, wood, 0, 1.1, -1.915, 12, 0.159, 1.47);
      box(scene, cream, 0, 1.13, -1.885, 12, 0.1, 1.48);
      ao(scene, 0, -1.18, 14, 1.38, 0.77);
      // A dish rack, sink and one forgotten coffee cup.
      box(scene, blue, 0.53, 1.184, -1.735, 1.33, 0.044, 0.78);
      box(scene, dark, 0.53, 1.207, -1.735, 1.22, 0.017, 0.68);
      pane(
        scene,
        [
          [0.18, 1.18, -2.13],
          [0.18, 1.68, -2.13],
          [0.18, 1.78, -1.95],
          [0.18, 1.68, -1.74],
          [0.18, 1.59, -1.74],
        ],
        brass,
        0.037,
      );
      cyl(scene, brass, 0.18, 1.207, -2.13, 0.068, 0.08);
      cyl(scene, peach, 1.55, 1.365, -1.55, 0.117, 0.345, 0.153);
      cyl(scene, dark, 1.55, 1.53, -1.55, 0.13, 0.008);
      ring(scene, peach, 1.711, 1.372, -1.55, 0.084, 0.027);
      for (let i = 0; i < 5; i++) {
        const x = -1.51 + 0.13 * i;
        const plate = cyl(scene, i % 2 ? cream : sea, x, 1.38, -1.78, 0.27, 0.035);
        plate.rotation.z = 1.35;
      }
      box(scene, wood, -1.22, 1.26, -1.493, 0.92, 0.15, 0.062);
      box(scene, wood, -1.22, 1.26, -2.07, 0.92, 0.15, 0.062);
      for (const side of [-1, 1]) {
        const x = side < 0 ? -3.4 : 5.34;
        box(scene, blue, x, 3.34, -2.243, side < 0 ? 4.73 : 1.47, 2.21, 0.86);
        for (let n = 0; n < (side < 0 ? 3 : 1); n++) {
          const cx = side < 0 ? x - 1.55 + 1.55 * n : x;
          box(scene, sea, cx, 3.34, -1.758, 1.493, 2.15, 0.15);
          box(scene, brass, cx + 0.55, 2.51, -1.63, 0.075, 0.25, 0.082);
        }
        box(scene, shine, x, 2.216, -1.968, side < 0 ? 4.44 : 1.37, 0.037, 0.043);
      }
      // Fresh basil on the sill and a larger plant by the cardboard box.
      const plants = [];
      const stalk = new T.CylinderGeometry(0.012, 0.012, 1, 7);

      const stemBatch = new T.InstancedMesh(stalk, leaf, 52);
      const basil = lit(0xffffff, { vertexColors: true, side: T.DoubleSide, specular: 0x332d13 });
      const blade = new T.BufferGeometry();
      const verts = [],
        tints = [],
        indices = [];
      for (let j = 0; j <= 16; j++) {
        const u = j / 16,
          width = Math.pow(sin(PI * u), 0.69);
        for (let i = 0; i <= 12; i++) {
          const v = i / 6 - 1;
          const ridge = 1 - Math.abs(v);
          verts.push(
            v * width,
            2 * u - 1,
            0.065 * ridge +
              0.04 * sin(PI * u * 8 + 3 * Math.abs(v)) * width * ridge -
              1.44 * (u - 0.39) ** 2 +
              0.13 * (i === 6),
          );
          const c = new T.Color(i === 6 ? 0x98ac36 : 0x386a35).lerp(
            new T.Color(0x8ca139),
            u * 0.53 + 0.24 * (1 - ridge),
          );
          tints.push(c.r, c.g, c.b);
          const a = j * 13 + i;
          if (i < 12 && j < 16) indices.push(a, a + 1, a + 13, a + 1, a + 14, a + 13);
        }
      }
      const leafBatch = new T.InstancedMesh(blade, basil, 52);
      leafBatch.instanceMatrix.setUsage(T.DynamicDrawUsage);
      stemBatch.instanceMatrix.setUsage(T.DynamicDrawUsage);
      leafBatch.frustumCulled = stemBatch.frustumCulled = false;
      scene.add(leafBatch, stemBatch);
      blade.setIndex(indices);
      blade.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
      blade.setAttribute('color', new T.Float32BufferAttribute(tints, 3));
      blade.computeVertexNormals();
      function plant(x, y, z, size, m) {
        const p = group(scene, x, y, z);
        p.scale.setScalar(size);
        cyl(p, m, 0, 0.249, 0, 0.163, 0.5, 0.267);
        cyl(p, m, 0, 0.479, 0, 0.283, 0.089);
        cyl(p, dark, 0, 0.525, 0, 0.256, 0.013);
        for (let j = 0; j < 13; j++) {
          const a = 2.4 * j;
          const arm = group(p, 0, 0.507, 0);
          arm.rotation.y = a;
          const length = 0.39 + rand() * 0.57;
          arm.rotation.z = 0.13 + rand() * 1.22;
          const spread = 0.105 + rand() * 0.122;
          const frond = shape(arm, blade, basil, 0, length * 0.82, 0, spread * 0.86, length * 0.52, 0.22);
          frond.rotation.x = -0.27 + rand() * 0.62;
          frond.rotation.y = 0.25 + rand() * 1.53;
          const stem = shape(arm, stalk, leaf, 0, length * 0.32, 0, 1, length * 0.64, 1);
          frond.updateMatrix();
          stem.updateMatrix();
          arm.remove(frond, stem);
          p.remove(arm);
          p.updateMatrix();
          plants.push([arm, arm.rotation.z, p.matrix, frond.matrix, stem.matrix]);
        }
      }
      plant(3.59, 1.19, -1.69, 1.11, peach);
      plant(2.86, 1.19, -1.72, 0.66, cream);
      plant(3.37, 0, 0.55, 1.31, sea);
      ao(scene, 3.37, 0.55, 1.83, 1.52);
      plant(-2.17, 1.19, -1.85, 0.68, peach);
      const kraft = paint(1024, 512, (c, w, h) => {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#c2844c');
        g.addColorStop(0.18, '#dfaa72');
        g.addColorStop(1, '#bd804b');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#7344280c';
        for (let i = 0; i < w; i += 6) c.fillRect(i, 0, 1, h);
        for (let i = 0; i < 28000; i++) {
          c.fillStyle = rand() > 0.5 ? '#ffecbe2b' : '#51251728';
          c.fillRect(rand() * w, rand() * h, rand() * 3, 1);
        }
        c.fillStyle = '#5b3922f4';
        c.font = 'bold 40px Consolas';
        c.fillText('INSTITUT FÜR', 82, 265);
        c.fillText('ANGEWANDTEN HUNGER', 82, 311);
        c.fillRect(81, 339, 466, 4);
        c.font = 'bold 26px Consolas';
        c.fillText('KARTON  001   /   001', 82, 391);
        c.save();
        c.translate(801, 240);
        c.rotate(-0.115);
        c.fillStyle = '#ffedcf';
        c.fillRect(-130, -126, 260, 288);
        c.fillStyle = '#183034';
        c.font = 'bold 31px Consolas';
        c.fillText('PRIORITY', -108, -82);
        c.fillRect(-106, -61, 212, 3);
        c.font = 'bold 70px Arial';
        c.fillText('TED', -99, 13);
        for (let j = 0; j < 44; j++) c.fillRect(-99 + j * 4.61, 38, rand() * 3 + 0.7, 66);
        c.font = 'bold 20px Consolas';
        c.fillText('05.35  /  KÜCHE', -88, 137);
        c.restore();
      });
      const tan = lit(0xb47340),
        inner = lit(0x996238),
        edge = lit(0xf6c480),
        tape = lit(0xffce86);
      const carton = group(scene, 1.315, 0.006, 1.24);
      ao(carton, -0.08, 0.062, 3.9, 3.43, 0.83);
      ao(carton, 0.06, 0.53, 3.12, 2.77, 0.84);
      box(carton, inner, 0, 0.305, -0.867, 1.96, 0.61, 0.065);
      box(carton, inner, 0, 0.047, 0, 1.98, 0.094, 1.8);
      box(carton, tan, 0, 0.29, 0.89, 1.99, 0.58, 0.051);
      card(carton, lit(0xffffff, { map: kraft }), 0, 0.294, 0.918, 1.986, 0.569);
      box(carton, edge, 0, 0.589, 0.89, 2.011, 0.025, 0.071);
      const sideFlaps = [];
      for (const side of [-1, 1]) {
        box(carton, tan, side * 0.98, 0.315, 0.014, 0.04, 0.63, 1.784);
        const hinge = group(carton, side * 0.98, 0.632, 0);
        box(hinge, tan, side * 0.201, 0, 0, 0.406, 0.039, 1.734);
        box(hinge, edge, side * 0.408, 0, 0, 0.012, 0.041, 1.734);
        box(hinge, tape, side * 0.201, 0.023, -0.442, 0.393, 0.006, 0.164);
        sideFlaps.push([hinge, side]);
      }
      const tailFlap = box(carton, inner, 0, 0.794, -1.122, 1.93, 0.038, 0.66);
      tailFlap.rotation.x = 0.632;
      // A perfectly untouched serving on the floor.
      const bowl = group(scene, -0.21, 0.009, 2.04);
      ao(bowl, -0.09, 0.022, 1.56, 1.31, 0.93);
      cyl(bowl, blue, 0, 0.027, 0, 0.52, 0.055, 0.5);
      cyl(bowl, sea, 0, 0.132, 0, 0.5, 0.19, 0.4);
      cyl(bowl, cream, 0, 0.241, 0, 0.421, 0.045);
      cyl(bowl, dark, 0, 0.267, 0, 0.389, 0.009);
      const fish = paint(192, 90, (c) => {
        c.fillStyle = '#fff2d5';
        c.beginPath();
        c.moveTo(24, 45);
        c.quadraticCurveTo(72, -6, 129, 43);
        c.lineTo(166, 14);
        c.lineTo(166, 76);
        c.lineTo(129, 47);
        c.quadraticCurveTo(72, 93, 24, 45);
        c.fill();
        c.fillStyle = '#294648';
        c.beginPath();
        c.arc(51, 42, 6, 0, TAU);
        c.fill();
      });
      card(
        bowl,
        ink(0xffffff, { map: fish, transparent: true, depthWrite: false }),
        0,
        0.144,
        0.451,
        0.252,
        0.152,
      ).rotation.x = -0.54;
      const kibble = [lit(0x94512c), lit(0xb46130), lit(0x763923), lit(0xce8041)];
      for (let i = 0; i < 87; i++) {
        const d = 0.365 * Math.sqrt((i + 0.5) / 87),
          a = i * 2.4;
        const m = dot(
          bowl,
          kibble[i % 4],
          d * cos(a),
          0.31 + 0.066 * (1 - d / 0.37) + rand() * 0.029,
          d * sin(a),
          0.049,
          0.031,
          0.043,
        );
        m.rotation.set(rand(), rand(), rand());
      }
      for (let i = 0; i < 6; i++)
        dot(bowl, kibble[i % 4], -0.6 - rand() * 0.32, 0.029, rand() * 0.44, 0.04, 0.029, 0.037);
      const ted = new window.TedCat();
      this.hat = PurrTed.paperHat(ted.head);
      this.hat.visible = false;
      this.ready = ted.ready;
      carton.add(ted.root);
      ted.root.scale.setScalar(1.58);
      ted.root.rotation.y = PI - 0.13;
      // A small filtered plume rises from the coffee and catches the morning sun.
      const steam = [];
      for (let i = 0; i < 5; i++)
        steam.push(haze(scene, 1.55, 1.55, -1.55, 0.16, 0.32, 0xfff2de, 0.27, false, true));
      const bits = new Float32Array(65 * 3),
        dust = new T.BufferGeometry();
      dust.setAttribute('position', new T.BufferAttribute(bits, 3));
      const spark = new T.Points(
        dust,
        new T.PointsMaterial({
          color: 0xffefbb,
          size: 0.014,
          map: fadeTexture,
          transparent: true,
          depthWrite: false,
          opacity: 0.84,
          blending: T.AdditiveBlending,
        }),
      );
      spark.frustumCulled = false;
      scene.add(spark);
      // Bake repeated meshes after placement. The foliage and Ted remain fully articulated.
      function combine(container, shape) {
        const perMaterial = new Map();
        for (const node of container.children) {
          if (node.geometry !== shape || node.material.transparent) continue;
          const peers = perMaterial.get(node.material) || [];
          peers.push(node);
          perMaterial.set(node.material, peers);
        }
        for (const [material, nodes] of perMaterial) {
          if (nodes.length < 2) continue;
          const batch = new T.InstancedMesh(shape, material, nodes.length);
          nodes.forEach((node, i) => {
            node.updateMatrix();
            batch.setMatrixAt(i, node.matrix);
            container.remove(node);
          });
          container.add(batch);
        }
      }
      combine(scene, unit);
      combine(bowl, ball);
      // Ted plants his forepaws on the near fold and kneads it as he settles in.
      const point = vec(),
        shoulder = vec(),
        toBody = new T.Matrix4();
      const leafPose = new T.Matrix4(),
        instance = new T.Matrix4();
      // Trace Ted's actual closed-eye surface. Tapered fur-coloured strokes keep
      // his sleeping expression readable at the much longer final hold.
      const lidInk = ink(0x211d24, { transparent: true, opacity: 0, depthWrite: false });
      for (const eye of ted.eyes) {
        eye.set(0.24, 1, 0);
        const p = eye.cornea.geometry.attributes.position;
        const trace = [];
        for (let i = 0; i < p.count - 1; i += 9) {
          const v = vec().fromBufferAttribute(p, i);
          v.z -= 0.004;
          v.y += 0.0006;
          trace.push(v);
        }
        const brow = new T.TubeGeometry(new T.CatmullRomCurve3(trace), 24, 0.0058, 7);
        mesh(eye.lid, brow, lidInk);
      }
      // Both forepaws rest on the near edge. Hide the two rear foot pads inside the carton.
      for (const leg of ted.legs) if (leg.back) leg.foot.visible = false;
      dot(carton, lit(0xc49359), 0, 0.308, -0.038, 0.93, 0.174, 0.82);
      const paws = [-0.182, 0.182].map((x) => ao(carton, x + 0.032, 0.911, 0.48, 0.184, 0.84, 0.603));
      haze(carton, 0, 0.135, 0.891, 1.67, 0.46, 0x653615, 0.41, false);
      const bowlShade = ao(scene, -0.26, 2.14, 1.62, 1.49, 0.91, 0.013);
      bowlShade.renderOrder = 3;
      const cartonShade = ao(scene, 1.141, 1.97, 3.98, 1.03, 0.89, 0.017);
      cartonShade.renderOrder = 3;
      const plantShade = ao(scene, 3.18, 0.71, 1.83, 1.11, 0.87, 0.018);
      plantShade.renderOrder = 3;
      for (const [x, z, r] of [
        [1.55, -1.56, 0.46],
        [3.59, -1.69, 0.86],
        [2.86, -1.72, 0.56],
        [-2.17, -1.85, 0.79],
      ]) {
        ao(scene, x, z, r, 0.75 * r, 0.75, 1.187);
      }
      const cues = [
        [2.45, 'meow', 0.36, 0.77],
        [4.12, 'paper', 0.3, 0.32],
        [5.14, 'purr', 0.22, 0.83],
        [10.64, 'mrr', 0.26, 0.54],
      ];
      let elapsed = 0;
      this.reset = () => {
        elapsed = 0;
        ted.time = 0;
      };
      this.draw = (dt, aspect, reduced) => {
        const delta = reduced ? 0 : max(0, min(0.1, dt)),
          previous = elapsed;
        elapsed += delta;
        const t = reduced ? 0.81 : elapsed;
        for (const [at, name, pan, amount] of cues)
          if (!reduced && previous <= at && elapsed > at) this.onCue?.(name, pan, amount);
        const nap = fade(4.16, 5.34, t);
        const windowAt = (a, b, u) => fade(a, a + u, t) - fade(b - u, b, t);
        const chat = windowAt(2.35, 2.91, 0.127) + windowAt(3, 3.18, 0.063) * 0.51;
        const regard = windowAt(0.41, 2.31, 0.48);
        const nod = windowAt(3.5, 4.63, 0.24);
        const half = windowAt(10.32, 11.47, 0.26) * 0.47;
        const sleep = fade(5.09, 5.44, t) - half;
        const breathe = sin(t * 2.47);
        const crinkle = windowAt(3.85, 4.76, 0.31);
        ted.root.position.set(0.016, 0.144 - nap * 0.205 + breathe * 0.009, -0.09 + 0.092 * nap);
        ted.update(delta, { idle: true, panic: 0, proud: 0.48 * chat });
        ted.head.rotation.x +=
          0.205 - 0.32 * regard + 0.118 * chat - 0.15 * nod - 0.224 * nap + 0.018 * breathe;
        ted.head.rotation.y += 0.028 - 0.68 * regard + 0.17 * nod + 0.126 * nap + 0.074 * sin(t * 1.22);
        ted.head.rotation.z += -0.118 + 0.31 * nap + 0.18 * chat - 0.07 * nod + 0.018 * sin(t * 1.75);
        lidInk.opacity = fade(0.73, 0.98, sleep);
        const blink = 1 - fade(0.002, 0.122, Math.abs(((t + 0.41) % 3.48) - 0.112));
        for (const eye of ted.eyes)
          eye.set(0.26 + 0.22 * chat + half * 0.6, max(blink, 0.9999 * sleep), -0.77 * regard);
        ted.jaw.visible = chat > 0.02;
        ted.jaw.scale.set(0.86, 0.81 * chat, 1);
        ted.ears[0].rotation.y -= 0.29 * regard + 0.26 * half;
        ted.ears[1].rotation.z += 0.11 * chat + 0.14 * crinkle;
        ted.ears[0].rotation.x += nap * 0.21;
        ted.ears[1].rotation.x += nap * 0.21;
        ted.bell.rotation.z += chat * 0.28 + 0.052 * breathe;
        ted.root.updateMatrix();
        toBody.copy(ted.root.matrix).invert();
        for (const leg of ted.legs) {
          if (leg.back) continue;
          const d = leg.side;
          const press = max(0, sin(t * 13 + (d * PI) / 2)) * crinkle;
          point.set(-d * 0.182 + 0.032, 0.691 + press * 0.092, 0.949 + 0.026 * nap);
          point.applyMatrix4(toBody);
          paws[d < 0 ? 1 : 0].material.opacity = 0.82 - 0.47 * press;
          shoulder.set(d * 0.133, 0.465, -0.24);
          const a = shoulder.x,
            b = shoulder.y,
            c = shoulder.z,
            u = point.x,
            v = point.y,
            w = point.z;
          leg.foot.position.copy(point);
          leg.foot.rotation.x = -0.23 - press * 0.27;
          leg.skin.bend([
            [a, b + 0.083, c, 0.038, 0.045],
            [a, b, c, 0.098, 0.109],
            [a, b - 0.069, c - 0.033, 0.091, 0.09],
            [(a + u) * 0.5, (b + v) * 0.5 - 0.061, (c + w) * 0.5, 0.083, 0.068],
            [u, v + 0.016, w + 0.072, 0.063, 0.066],
            [u, v + 0.024, w + 0.017, 0.056, 0.061],
            [u, v, w, 0.034, 0.041],
          ]);
        }
        for (const [flap, side] of sideFlaps)
          flap.rotation.z = -side * (0.54 + 0.14 * crinkle * sin(t * 12) + 0.093 * nap);
        for (let i = 0; i < plants.length; i++) {
          const [arm, base, pot, frond, stem] = plants[i];
          arm.rotation.z = base + 0.022 * sin(1.43 * t + base * 8);
          arm.updateMatrix();
          leafPose.multiplyMatrices(pot, arm.matrix);
          leafBatch.setMatrixAt(i, instance.multiplyMatrices(leafPose, frond));
          stemBatch.setMatrixAt(i, instance.multiplyMatrices(leafPose, stem));
        }
        leafBatch.instanceMatrix.needsUpdate = stemBatch.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 65; i++) {
          bits[i * 3] = 0.02 + ((i * 1.784) % 4.4) + 0.1 * sin(i + t * 0.64);
          bits[i * 3 + 1] = 0.1 + ((i * 0.773 + 0.038 * t) % 3.48);
          bits[i * 3 + 2] = 0.4 + 2.73 * sin(i * 0.39) + 0.037 * cos(i + t * 0.31);
        }
        dust.attributes.position.needsUpdate = true;
        for (let i = 0; i < steam.length; i++) {
          const age = (i * 0.2 + t * 0.43) % 1;
          const puff = steam[i];
          puff.position.x = 1.55 + 0.061 * sin(age * TAU + t * 0.93);
          puff.position.y = 1.56 + 0.65 * age;
          puff.material.opacity = 0.25 * sin(age * PI);
        }
        sun.material.opacity = 0.55 + 0.065 * sin(t * 0.86);
        const portrait = window.innerHeight > window.innerWidth;
        const wide = fade(1.75, 3, aspect);
        const dolly = fade(0, 5, t) * Number(!reduced);
        camera.position.set(
          (portrait ? 1.06 : 0) + 0.019 * sin(0.46 * t),
          2.12 - 0.092 * dolly,
          7.18 - 0.31 * dolly,
        );
        camera.lookAt(portrait ? 1.13 : 0, 1.14 - 0.11 * dolly, 0);
        camera.fov = (2 * Math.atan(max(1.76, (portrait ? 4.46 : 7.32) / (2 * aspect)) / 5.55) * 180) / PI;
        camera.aspect = aspect;
        camera.setViewOffset(aspect, 1, portrait ? 0 : -aspect * (0.028 + wide * 0.081), 0, aspect, 1);
        renderer.render(scene, camera);
      };
    }
  }
  window.PurrEnding = PurrEnding;
})();

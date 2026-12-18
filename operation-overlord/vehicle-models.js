// Coordinates in metres. Local forward = -Z. Origin = centre at water/road level.
// Each rigid part becomes one indexed mesh. Copies share the buffers, but never
// their animation state. Fine fittings drop out of the distant silhouette.
import { vehiclePaint } from './vehicle-paint.js';
const T = window.THREE;
const PI = Math.PI,
  half = PI / 2,
  sides = [-1, 1];
const steel = 0x41494a,
  iron = 0x303537,
  rubber = 0x242726,
  black = 0x141a1b;
const olive = 0x626948,
  sage = 0x7f825b,
  dark = 0x404832,
  chalk = 0xdfdfc8;
const leather = 0x554731,
  canvas = 0x978c67,
  glass = 0x344a50;
const grey = 0x727e80,
  pale = 0x95a1a0,
  navy = 0x4d5a60,
  rust = 0x714e39;
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 12, 8);
const v = (x, y, z) => new T.Vector3(x, y, z);
const paint = vehiclePaint();
const prototypes = new Map(),
  primitives = new Map();
const up = v(0, 1, 0),
  axis = v(),
  vertex = v(),
  normal = v(),
  tint = new T.Color();
const matrix = new T.Matrix4(),
  normalMatrix = new T.Matrix3(),
  rotation = new T.Quaternion();

function primitive(key, make) {
  if (!primitives.has(key)) primitives.set(key, make());
  return primitives.get(key);
}

function node(parent, name, x = 0, y = 0, z = 0) {
  const n = new T.Group();
  n.name = name;
  n.position.set(x, y, z);
  if (parent) parent.add(n);
  return n;
}

class Batch {
  constructor() {
    this.points = [];
    this.colors = [];
    this.normals = [];
    this.triangles = [];
    this.far = [];
  }
  addVertex(p, n) {
    this.points.push(p.x, p.y, p.z);
    this.normals.push(n.x, n.y, n.z);
    this.colors.push(tint.r, tint.g, tint.b);
  }
  // Fine geometry is excluded only from the reduced index buffer.
  detail(fn) {
    const old = this.fine;
    this.fine = true;
    fn();
    this.fine = old;
  }
  tri(a, b, c) {
    this.triangles.push(a, b, c);
    if (!this.fine) this.far.push(a, b, c);
  }
  place(geo, color, centre, size, quat) {
    const start = this.points.length / 3;
    const { position, normal: n } = geo.attributes;
    tint.setHex(color);
    matrix.compose(centre, quat, size);
    normalMatrix.getNormalMatrix(matrix);
    for (let i = 0; i < position.count; i++) {
      vertex.fromBufferAttribute(position, i).applyMatrix4(matrix);
      normal.fromBufferAttribute(n, i).applyNormalMatrix(normalMatrix);
      this.addVertex(vertex, normal);
    }
    const indices = geo.index.array;
    for (let i = 0; i < indices.length; i += 3)
      this.tri(start + indices[i], start + indices[i + 1], start + indices[i + 2]);
  }
  box(c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    this.place(cube, c, v(x, y, z), v(w, h, d), rotation.setFromEuler(new T.Euler(rx, ry, rz)));
  }
  oval(c, x, y, z, w, h, d) {
    this.place(sphere, c, v(x, y, z), v(w, h, d), rotation.identity());
  }
  bar(c, a, b, r, r2 = r, n = 8) {
    const geo = primitive('c' + n + '/' + r2 / r, () => new T.CylinderGeometry(r2 / r, 1, 1, n));
    const start = v(...a),
      end = v(...b);
    axis.subVectors(end, start);
    this.place(
      geo,
      c,
      start.lerp(end, 0.5),
      v(r, axis.length(), r),
      rotation.setFromUnitVectors(up, axis.normalize())
    );
  }
  hoop(c, x, y, z, r, tube, rx = 0, ry = 0) {
    const geo = primitive('r' + tube / r, () => new T.TorusGeometry(1, tube / r, 5, 16));
    this.place(geo, c, v(x, y, z), v(r, r, r), rotation.setFromEuler(new T.Euler(rx, ry, 0)));
  }
  face(c, pts, inside) {
    const base = this.points.length / 3;
    const a = pts[0],
      b = pts[1],
      d = pts[2];
    const n = b.clone().sub(a).cross(d.clone().sub(a)).normalize();
    const flip = inside && n.dot(a.clone().sub(inside)) < 0;
    if (flip) n.negate();
    tint.setHex(c);
    for (const p of pts) this.addVertex(p, n);
    for (let i = 2; i < pts.length; i++) {
      if (flip) this.tri(base, base + i, base + i - 1);
      else this.tri(base, base + i - 1, base + i);
    }
  }
  // Join equal-size polygonal cross sections. This keeps chines, sloped
  // armour, wing taper and fabric arches independent of axis orientation.
  loft(c, rings) {
    const count = rings[0].length;
    const centre = (ring) => ring.reduce((a, p) => a.add(p), v(0, 0, 0)).multiplyScalar(1 / count);
    for (let i = 1; i < rings.length; i++) {
      const a = rings[i - 1],
        b = rings[i];
      const mid = centre(a).lerp(centre(b), 0.5);
      if (i === 1) this.face(c, a, mid);
      if (i === rings.length - 1) this.face(c, b, mid);
      for (let j = 0; j < count; j++) {
        const k = (j + 1) % count;
        this.face(c, [a[j], a[k], b[k], b[j]], mid);
      }
    }
  }
  finish(parent, range = 0) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(this.points, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geo.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3));
    geo.setIndex(this.triangles);
    geo.computeBoundingSphere();
    function mesh(g) {
      const out = new T.Mesh(g, paint);
      out.castShadow = out.receiveShadow = true;
      return out;
    }
    if (range && this.far.length && this.far.length < this.triangles.length) {
      const proxy = new T.BufferGeometry();
      for (const [key, attribute] of Object.entries(geo.attributes)) proxy.setAttribute(key, attribute);
      proxy.setIndex(this.far);
      proxy.boundingSphere = geo.boundingSphere;
      const lod = new T.LOD();
      lod.addLevel(mesh(geo), 0);
      lod.addLevel(mesh(proxy), range, 0.12);
      parent.add(lod);
    } else parent.add(mesh(geo));
  }
}

// White five-point recognition marking, tangent vectors orient it on a panel.
function star(m, centre, r, u = [1, 0, 0], w = [0, 0, 1]) {
  const origin = v(...centre),
    right = v(...u),
    down = v(...w);
  const pt = (i) => {
    const a = (PI * i) / 5,
      s = i % 2 ? r * 0.39 : r;
    return origin
      .clone()
      .addScaledVector(right, Math.sin(a) * s)
      .addScaledVector(down, -Math.cos(a) * s);
  };
  for (let i = 0; i < 10; i++) m.face(chalk, [origin, pt(i + 1), pt(i)]);
}

// Painted on the ramp, not an overlay. One quad per strip keeps the lettering
// readable on a low-resolution device without fetching textures or fonts.
function stencil(m, text, x, y, z, unit) {
  const glyphs = {
    K: [5, 5, 6, 5, 5],
    E: [7, 4, 6, 4, 7],
    P: [6, 5, 6, 4, 4],
    C: [7, 4, 4, 4, 7],
    L: [4, 4, 4, 4, 7],
    A: [2, 5, 7, 5, 5],
    R: [6, 5, 6, 5, 5],
  };
  for (let i = 0; i < text.length; i++) {
    const glyph = glyphs[text[i]];
    if (!glyph) continue;
    for (let j = 0; j < 5; j++) {
      let col = 0;
      while (col < 3) {
        if (!(glyph[j] & (4 >> col))) {
          col++;
          continue;
        }
        const left = x + (4 * i + col) * unit,
          top = y - j * unit;
        while (col < 3 && glyph[j] & (4 >> col)) col++;
        const right = x + (4 * i + col - 0.05) * unit;
        m.face(0xc7c8ac, [
          v(left, top, z),
          v(left, top - unit, z),
          v(right, top - unit, z),
          v(right, top, z),
        ]);
      }
    }
  }
}

function boat(g) {
  const b = new Batch(),
    gate = new Batch();
  // Flared, shallow-draught plywood hull. Troop deck stays clear up to the coxswain's station.
  b.loft(
    navy,
    [
      [-5.5, 1.53, -0.04],
      [-4.1, 1.7, -0.51],
      [3.3, 1.7, -0.65],
      [5.5, 1.48, -0.33],
    ].map(([z, x, y]) => [
      v(-x, 0.31, z),
      v(x, 0.31, z),
      v(x - 0.21, y, z),
      v(0, y - 0.1, z),
      v(0.21 - x, y, z),
    ])
  );
  b.box(steel, 0, 0.34, 0, 3.08, 0.08, 11);
  b.box(grey, 0, 1.02, 5.36, 3.16, 1.43, 0.18);
  b.box(navy, 0, 0.89, 4.34, 3.06, 1.06, 2.26);
  b.box(grey, 0, 1.44, 4.34, 3.24, 0.07, 2.38);
  for (const s of sides) {
    b.box(grey, 1.612 * s, 1, -0.04, 0.18, 1.44, 10.92);
    b.box(pale, 1.595 * s, 1.715, -0.04, 0.216, 0.068, 10.94);
    b.box(navy, 1.72 * s, 0.67, -0.04, 0.075, 0.12, 10.9);
    b.box(steel, 1.53 * s, 0.49, -1.1, 0.12, 0.19, 8.59);
    b.box(navy, 1.55 * s, 1.29, -5.39, 0.18, 1.98, 0.23);
    b.bar(steel, [s * 1.58, 2.15, -5.39], [s * 1.57, 1.72, -3.85], 0.036);
    b.bar(iron, [s * 1.49, 1.84, -5.39], [s * 1.68, 1.84, -5.39], 0.115);
    b.detail(() => {
      for (let j = 0; j < 13; j++) {
        const z = -5.01 + j * 0.83;
        b.box(j % 2 ? pale : grey, 1.501 * s, 1.064, z, 0.071, 1.255, 0.093);
        b.box(navy, 1.479 * s, 1.058, z, 0.04, 1.275, 0.026);
        b.box(steel, 1.7 * s, 1.105, z, 0.032, 1.078, 0.052);
        for (const h of [0.63, 1.5]) b.box(steel, 1.455 * s, h, z, 0.021, 0.041, 0.043);
      }
      // A handline sags a little between the cleats.
      b.bar(steel, [s * 1.764, 1.33, -5.31], [s * 1.764, 1.33, 4.97], 0.021);
      for (let j = 0; j < 12; j++) {
        const z = -5.01 + j * 0.83;
        const low = [s * 1.432, 1.259 + 0.022 * Math.sin(j * 43), z + 0.415];
        b.bar(canvas, [s * 1.446, 1.33, z], low, 0.021);
        b.bar(canvas, low, [s * 1.446, 1.33, z + 0.83], 0.021);
        b.box(navy, s * 1.438, 1.33, z, 0.063, 0.088, 0.084);
        b.box(navy, 1.514 * s, 0.732, z + 0.402, 0.022, 0.018, 0.751);
        b.box(0x818f90, 1.516 * s, 1.578, z + 0.402, 0.021, 0.024, 0.724);
        const dy = 0.034 + Math.cos(j * 11) ** 2 * 0.122;
        b.face(
          0x735e4d,
          [
            v(1.464 * s, 1.476, z - 0.026),
            v(1.464 * s, 1.476, z + 0.024),
            v(1.464 * s, 1.476 - dy, z - 0.013),
          ],
          v(s * 1.53, 1.44, z)
        );
      }
      for (const z of [-4.68, -2, 0.39, 2.46, 4.35]) {
        b.bar(iron, [s * 1.6, 1.735, z], [s * 1.6, 1.84, z], 0.036);
        b.bar(iron, [s * 1.6, 1.837, z - 0.125], [s * 1.6, 1.837, z + 0.125], 0.032);
      }
      for (const z of [-3.8, -0.5, 2.4]) {
        b.hoop(rubber, 1.782 * s, 0.99, z, 0.275, 0.077, 0, half);
        b.bar(canvas, [1.76 * s, 1.21, z], [1.62 * s, 1.75, z], 0.018);
      }
      b.box(navy, s * 1.19, 0.387, -1, 0.096, 0.014, 8.6);
      b.box(navy, s * 0.57, 0.387, -1, 0.096, 0.014, 8.6);
      for (let i = 0; i < 20; i++)
        b.box(i % 2 ? grey : 0x637071, 0.78 * s, 0.388, -5.26 + i * 0.42, 1.34, 0.017, 0.068);
      // Stern gun tubs and raised shield at the helm.
      b.bar(steel, [s * 0.864, 1.45, 4.65], [s * 0.864, 1.54, 4.65], 0.53, 0.53, 16);
      b.bar(black, [s * 0.864, 1.54, 4.65], [s * 0.864, 1.55, 4.65], 0.439, 0.439, 16);
      b.hoop(pale, s * 0.864, 1.582, 4.65, 0.484, 0.039, half);
      b.bar(steel, [s * 1.23, 1.52, 4.48], [s * 1.23, 1.93, 4.48], 0.041);
      b.box(iron, s * 1.23, 1.935, 4.4, 0.102, 0.127, 0.41);
      b.bar(iron, [s * 1.23, 1.94, 4.31], [s * 1.23, 2, 3.48], 0.025);
    });
    gate.box(navy, 1.433 * s, 0.943, 0.086, 0.103, 1.887, 0.148);
    gate.box(pale, s * 1.24, 0.901, 0.065, 0.089, 1.75, 0.07);
    gate.bar(steel, [s * 1.15, 0, 0], [s * 1.53, 0, 0], 0.097);
  }
  b.detail(() => {
    b.box(pale, -0.86, 1.71, 3.19, 1.18, 0.55, 0.092);
    b.box(navy, -0.86, 1.81, 3.131, 0.85, 0.132, 0.042);
    b.hoop(iron, -0.875, 1.75, 3.48, 0.267, 0.019);
    b.bar(steel, [-0.875, 1.75, 3.18], [-0.875, 1.75, 3.48], 0.048);
    for (let i = 0; i < 3; i++)
      b.bar(
        steel,
        [-0.875, 1.75, 3.48],
        [-0.875 + Math.cos((i * 2 * PI) / 3) * 0.26, 1.75 + Math.sin((i * 2 * PI) / 3) * 0.26, 3.48],
        0.012
      );
    b.hoop(0xa64b2d, 0.81, 1.018, 3.15, 0.289, 0.086);
    for (const i of sides)
      for (const j of sides)
        b.box(chalk, 0.81 + 0.207 * i, 1.018 + 0.207 * j, 3.15, 0.174, 0.097, 0.174, 0, 0, (i * j * PI) / 4);
    b.box(navy, -0.715, 0.954, 3.185, 1.165, 0.786, 0.085);
    for (let j = 0; j < 8; j++) b.box(steel, -0.715, 0.709 + 0.073 * j, 3.127, 0.987, 0.039, 0.059, 0.393);
    b.bar(iron, [1.43, 1.41, 5.04], [1.43, 3.77, 5.04], 0.019, 0.005);
    for (let i = 0; i < 4; i++) b.hoop(canvas, 1.05, 1.487 + 0.035 * i, 3.755, 0.272, 0.024, half);
  });
  const pivot = node(g, 'ramp', 0, 0.38, -5.5);
  // Open vision slots let passengers see the coast with the gate still up.
  gate.box(grey, 0, 0.761, 0, 2.964, 1.522, 0.1);
  gate.box(grey, 0, 1.824, 0, 2.964, 0.116, 0.1);
  gate.box(grey, 0, 1.644, 0, 0.951, 0.244, 0.1);
  for (const s of sides) gate.box(grey, 1.328 * s, 1.644, 0, 0.308, 0.244, 0.1);
  gate.box(pale, 0, 1.888, 0, 2.985, 0.056, 0.148);
  gate.detail(() => {
    gate.box(navy, 0, 1.644, 0.061, 0.867, 0.19, 0.026);
    stencil(gate, 'KEEP CLEAR', -0.389, 1.694, 0.076, 0.02);
    for (let i = 0; i < 10; i++) {
      const y = 0.12 + i * 0.156;
      gate.box(i % 3 ? navy : steel, 0, y, 0.059, 2.53, 0.041, 0.029);
      for (const s of sides) gate.box(iron, s * 0.83, y, 0.077, 0.044, 0.041, 0.02);
    }
    for (const x of [-1.43, -0.424, 0, 0.424, 1.43]) {
      gate.box(steel, x, 0.88, -0.085, 0.091, 1.76, 0.082);
      gate.box(navy, x, 1.75, -0.094, 0.16, 0.22, 0.082);
    }
    for (const s of sides) {
      for (const y of [1.529, 1.759]) gate.box(steel, 0.825 * s, y, 0.063, 0.764, 0.044, 0.05);
      for (const x of [0.48, 1.164]) gate.box(steel, x * s, 1.644, 0.063, 0.04, 0.244, 0.051);
      for (let i = 0; i < 28; i++) {
        const x = (0.032 + 1.11 * Math.sin(i * 41) ** 2) * s,
          y = 0.07 + 1.43 * Math.cos(i * 18.3) ** 2;
        gate.face(i % 3 ? 0x607075 : 0x99a2a1, [
          v(x, y, 0.052),
          v(x + 0.005, y - 0.019, 0.052),
          v(x + 0.084, y - 0.012, 0.052),
        ]);
      }
    }
  });
  // The two retaining dogs rotate clear just before the heavy door drops.
  for (const sign of sides) {
    const hinge = node(g, 'latch' + sign, 1.395 * sign, 1.699, -5.305);
    const latch = new Batch();
    latch.bar(iron, [0,0,-.07],[0,0,.068],.078,.065,12);
    latch.bar(steel, [0,0,.075],[-sign*.337,.01,.08],.034,.027);
    latch.box(0xb27837, -sign*.265, .008, .085, .195, .055, .083);
    latch.box(0xdcae54, -sign*.272,.026,.125,.171,.014,.011);
    latch.bar(pale,[0,0,.061],[0,0,.082],.037,.037,6);
    latch.finish(hinge);
  }
  b.detail(() => {
    // Checker tread, weld seams and recessed drains live in the hull's local
    // frame, so they roll with the boat even at the waterline.
    for (let j = 0; j < 20; j++) {
      const z = -5.23 + j*.42;
      for (let i = -7; i <= 7; i++)
        b.box((i+j)%3 ? steel : 0x566366,i*.178,.385,z+.174,.023,.008,.086,0,i%2?.66:-.66);
      for (const side of sides) {
        b.box(iron, side*1.342, .397, z+.12, .15,.008,.046);
        for (let n=0;n<3;n++) b.box(grey, side*1.341+n*.04-.04,.403,z+.12,.011,.007,.051);
      }
    }
    for (const side of sides) for (let j=0;j<10;j++) {
      b.box(navy,side*1.508,1.045,-4.62+j*.83,.039,.174,.388);
      b.box(iron,side*1.483,1.045,-4.62+j*.83,.011,.12,.322);
      for (const end of sides)
        b.box(0x9ba39e,side*1.473,1.061,-4.62+j*.83+.123*end,.016,.019,.02);
    }
  });
  b.finish(g, 62);
  gate.finish(pivot, 55);
}

function ship(g) {
  const m = new Batch();
  const profiles = [
    [-57, 0.11, 6],
    [-47, 3.2, 5.45],
    [-31, 5.45, 4.4],
    [29, 5.6, 3.86],
    [47, 4.76, 3.8],
    [54, 2.69, 3.76],
  ];
  const hull = (x, y, z) => [
    v(-x, y, z),
    v(x, y, z),
    v(x * 0.9, -0.1, z),
    v(x * 0.62, -2.45, z),
    v(-x * 0.62, -2.45, z),
    v(-x * 0.9, -0.1, z),
  ];
  m.loft(
    navy,
    profiles.map(([z, x, y]) => hull(x, y, z))
  );
  m.loft(
    grey,
    profiles.map(([z, x, y]) => [v(-x, y, z), v(x, y, z), v(x, y + 0.22, z), v(-x, y + 0.22, z)])
  );
  for (const [x, y, z, w, h, d] of [
    [0, 5.4, -11, 8.9, 2.64, 25],
    [0, 8.3, -10, 7.25, 4.1, 10],
    [0, 10.6, -12, 9.5, 1.1, 5],
    [0, 11.42, -12, 8.4, 0.74, 4.6],
    [0, 12.05, -12, 9, 0.48, 5],
    [0, 5.14, 14, 7.6, 2.47, 18],
    [0, 6.4, 21, 6.47, 3.1, 7],
  ])
    m.box(y === 11.42 ? glass : grey, x, y, z, w, h, d);
  for (const z of [-3, 9]) {
    m.bar(grey, [0, 5, z], [0, 13, z + 1.2], 2.23, 1.72, 10);
    m.bar(iron, [0, 12, z + 1.06], [0, 14.1, z + 1.39], 1.906, 1.81, 10);
  }
  for (const [z, h] of [
    [-7, 25],
    [19, 19],
  ]) {
    m.bar(steel, [0, 6, z], [0, h, z + 0.75], 0.315, 0.132);
    for (const s of sides) m.bar(steel, [s * 2.87, 7, z + 2.4], [0, h - 4, z + 0.65], 0.2, 0.099);
    for (const y of [h - 7, h - 3]) {
      m.box(steel, 0, y, z + 0.55, 9.32, 0.19, 0.29);
      m.box(navy, 0, y, z + 0.55, 2.31, 0.77, 1.91);
    }
    m.box(steel, 0, h, z + 0.75, 3.28, 1.02, 0.39);
    m.detail(() => {
      for (const s of sides) m.bar(steel, [0, h - 2, z + 0.64], [4 * s, 4, z + 20 * s], 0.052);
      m.bar(steel, [0, h, z + 0.75], [0, h + 3.2, z + 0.75], 0.076);
    });
  }
  for (const [z, y, s] of [
    [-34, 4.8, -1],
    [-21, 6.96, -1],
    [26, 5.95, 1],
    [39, 4.12, 1],
  ]) {
    m.bar(grey, [0, y - 0.44, z], [0, y + 1.1, z], 2.1);
    m.box(grey, 0, y + 1.95, z, 4.4, 2.87, 4.66);
    m.box(pale, 0, y + 3.21, z, 4.48, 0.24, 4.59);
    for (const x of [-0.52, 0.52]) m.bar(steel, [x, y + 2.11, z], [x, y + 3.59, z + s * 8.94], 0.24, 0.14);
  }
  m.detail(() => {
    for (const s of sides) {
      for (let i = -9; i <= 9; i++)
        m.bar(black, [s * 5.04, 2.73, i * 3.14], [s * 5.61, 2.73, i * 3.14], 0.171);
      for (const z of [-3, 7, 14]) m.oval(pale, s * 4.52, 6.56, z, 1, 0.93, 3.54);
      for (let i = 1; i < profiles.length; i++) {
        const [z, x, y] = profiles[i],
          [sZ, sX, sY] = profiles[i - 1];
        m.bar(pale, [s * sX, sY + 1.14, sZ], [s * x, y + 1.14, z], 0.052);
        for (let j = 0; j < 5; j++)
          m.box(
            grey,
            s * (sX + ((x - sX) * j) / 5),
            sY + ((y - sY) * j) / 5 + 0.61,
            sZ + ((z - sZ) * j) / 5,
            0.11,
            1.13,
            0.11
          );
      }
    }
  });
  m.finish(g, 195);
}

// Radial, ribbed tyres with pressed rims and separate hubs.
function tyre(m, x, y, z, r, h, c) {
  const s = Math.sign(x) || 1;
  const p = (a) => [x + s * h * a, y, z];
  m.bar(rubber, p(-0.5), p(0.5), r, r, 18);
  m.bar(black, p(0.5), p(0.533), r * 0.71, r * 0.71, 16);
  m.bar(c, p(0.53), p(0.57), r * 0.63, r * 0.586, 14);
  m.bar(steel, p(0.56), p(0.72), r * 0.275);
  m.detail(() => {
    for (let i = 0; i < 16; i++) {
      const a = (i * PI) / 8;
      m.box(
        i % 2 ? 0x2d302d : rubber,
        x,
        y + Math.cos(a) * r,
        z + Math.sin(a) * r,
        h * 1.046,
        0.03,
        r * 0.181,
        a
      );
      if (i % 2)
        m.box(
          iron,
          x + s * h * 0.578,
          y + Math.cos(a) * r * 0.431,
          z + Math.sin(a) * r * 0.431,
          0.018,
          0.044,
          0.034,
          a
        );
    }
  });
}

function axle(g, truck) {
  const c = truck ? 0x8e835f : olive,
    r = truck ? 0.475 : 0.355,
    w = truck ? 0.922 : 0.726;
  const chassis = new Batch();
  for (const [name, z] of [
    ['fore', truck ? -1.944 : -1.137],
    ['aft', truck ? 1.688 : 0.921],
  ]) {
    const wheel = node(g, name, 0, r, z),
      m = new Batch();
    for (const s of sides) {
      tyre(m, w * s, 0, 0, r, truck ? 0.3 : 0.22, c);
      if (truck && name === 'aft') tyre(m, (w - 0.309) * s, 0, 0, r, 0.276, c);
      chassis.box(iron, s * w * 0.613, r + 0.124, z, 0.123, 0.072, truck ? 1.63 : 0.89);
    }
    m.finish(wheel, 32);
    chassis.bar(iron, [-w, r, z], [w, r, z], truck ? 0.144 : 0.074);
    chassis.oval(iron, 0, r, z, truck ? 0.274 : 0.143, truck ? 0.248 : 0.133, truck ? 0.2 : 0.13);
  }
  for (const s of sides) chassis.box(steel, s * w * 0.621, r + 0.144, 0, 0.125, 0.155, truck ? 5.63 : 3.28);
  return chassis;
}

function jeep(g) {
  const m = axle(g, false);
  m.box(dark, 0, 0.494, 0.087, 1.4, 0.092, 2.923);
  m.box(olive, 0, 0.757, -1.012, 1.054, 0.514, 1.061);
  m.box(olive, 0, 1.018, -1.015, 1.127, 0.092, 1.108);
  m.box(olive, 0, 0.859, -0.436, 1.539, 0.519, 0.126);
  m.box(olive, 0, 0.79, -1.569, 1.39, 0.523, 0.103);
  m.box(olive, 0, 0.449, -1.706, 1.68, 0.135, 0.115);
  m.box(dark, 0, 0.776, 1.474, 1.527, 0.571, 0.114);
  m.box(olive, 0, 0.481, 1.534, 1.661, 0.128, 0.131);
  star(m, [0, 1.065, -0.999], 0.417);
  for (let i = -4; i <= 4; i++) {
    m.box(black, i * 0.094, 0.801, -1.624, 0.053, 0.324, 0.015);
    for (const s of sides)
      m.bar(black, [i * 0.094, 0.801 + 0.161 * s, -1.611], [i * 0.094, 0.801 + 0.161 * s, -1.631], 0.026);
  }
  for (const s of sides) {
    m.box(olive, s * 0.667, 0.834, -1.105, 0.352, 0.068, 0.949);
    m.box(olive, s * 0.629, 0.68, -0.549, 0.298, 0.066, 0.465, 0.746);
    m.box(sage, s * 0.762, 0.487, -0.068, 0.185, 0.059, 0.747);
    m.box(olive, s * 0.738, 0.782, 0.894, 0.072, 0.569, 1.192);
    m.box(olive, s * 0.566, 0.727, 1.031, 0.356, 0.385, 0.846);
    m.box(sage, s * 0.641, 1.069, 0.904, 0.276, 0.048, 1.219);
    m.box(olive, s * 0.721, 0.771, -0.383, 0.061, 0.507, 0.257);
    m.box(olive, s * 0.732, 0.595, 0.021, 0.064, 0.135, 0.619);
    m.bar(dark, [s * 0.538, 0.89, -1.563], [s * 0.538, 0.89, -1.655], 0.122, 0.11, 12);
    m.bar(0xc9c6a4, [s * 0.538, 0.89, -1.655], [s * 0.538, 0.89, -1.665], 0.088, 0.088, 12);
    m.box(olive, s * 0.538, 0.967, -1.684, 0.21, 0.048, 0.096);
    m.box(iron, s * 0.538, 0.679, -1.627, 0.146, 0.057, 0.045);
    // Upholstered seats leave the central rear gunner's position free.
    m.box(dark, s * 0.39, 0.632, 0.031, 0.461, 0.155, 0.467);
    m.box(0x77734d, s * 0.39, 0.772, 0.025, 0.553, 0.116, 0.518);
    m.box(0x77734d, s * 0.39, 1.015, 0.285, 0.549, 0.464, 0.112, 0.133);
    m.bar(dark, [s * 0.39, 0.623, 0.183], [s * 0.39, 1.207, 0.323], 0.026);
    m.box(olive, s * 0.743, 1.44, -0.376, 0.05, 0.803, 0.056, 0.149);
    m.detail(() => {
      m.box(iron, s * 0.581, 1.709, -0.36, 0.016, 0.326, 0.022, 0.13, 0, 0.506);
      m.box(iron, s * 0.502, 1.608, -0.371, 0.397, 0.016, 0.024, 0.15, 0, 0.311);
      m.bar(steel, [s * 0.732, 1.226, -0.391], [s * 0.732, 1.809, -0.301], 0.015);
      m.box(sage, s * 0.707, 0.984, 1.547, 0.166, 0.061, 0.062);
      m.box(0x8e3729, s * 0.707, 0.986, 1.583, 0.121, 0.037, 0.031);
      m.bar(iron, [s * 0.793, 0.879, 0.548], [s * 0.793, 0.879, 0.832], 0.016);
      for (const z of [0.548, 0.832]) m.bar(iron, [s * 0.735, 0.879, z], [s * 0.794, 0.879, z], 0.016);
      m.box(steel, s * 0.575, 0.954, -0.687, 0.04, 0.155, 0.046);
      for (let i = 0; i < 3; i++) m.box(chalk, s * 0.571, 0.961, -1.208 + i * 0.069, 0.016, 0.056, 0.038);
    });
  }
  m.box(olive, 0, 1.158, -0.419, 1.524, 0.166, 0.064, 0.15);
  m.box(olive, 0, 1.839, -0.311, 1.536, 0.047, 0.059);
  m.box(olive, 0, 1.525, -0.362, 0.049, 0.62, 0.059, 0.15);
  // The hinge frame is open for an unobstructed gunner's line of sight.
  m.bar(iron, [-0.39, 0.775, -0.45], [-0.39, 1.146, -0.163], 0.027);
  m.hoop(rubber, -0.39, 1.146, -0.163, 0.195, 0.019, -0.78);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * PI) / 3;
    m.bar(
      steel,
      [-0.39, 1.146, -0.163],
      [-0.39 + 0.195 * Math.cos(a), 1.146 + 0.138 * Math.sin(a), -0.163 - 0.138 * Math.sin(a)],
      0.012
    );
  }
  m.bar(rubber, [0.29, 0.933, 1.467], [0.29, 0.933, 1.755], 0.352, 0.352, 18);
  m.bar(olive, [0.29, 0.933, 1.746], [0.29, 0.933, 1.785], 0.208, 0.19, 14);
  m.box(olive, -0.43, 0.873, 1.581, 0.367, 0.513, 0.168);
  m.detail(() => {
    m.box(dark, -0.43, 1.137, 1.577, 0.231, 0.049, 0.073);
    for (const s of sides) m.box(dark, -0.43, 0.869, 1.674, 0.029, 0.49, 0.019, 0, 0, s * 0.592);
    for (let i = 0; i < 4; i++) {
      const x = -0.147 + i * 0.101;
      m.bar(iron, [x, 0.969, -0.376], [x, 0.969, -0.351], i === 1 ? 0.066 : 0.042);
      m.box(chalk, x, 0.972, -0.335, 0.008, 0.047, 0.008, 0, 0, i * 0.621);
    }
    m.bar(iron, [0, 0.539, -0.225], [0, 0.853, -0.048], 0.014);
    m.oval(rubber, 0, 0.853, -0.048, 0.031, 0.031, 0.031);
    m.bar(iron, [-0.806, 0.507, 1.36], [-0.806, 2.583, 1.615], 0.01, 0.004);
    m.bar(leather, [-0.795, 0.604, 0.46], [-0.795, 0.659, 1.244], 0.027);
    m.box(steel, -0.798, 0.659, 1.298, 0.028, 0.164, 0.258);
  });
  m.finish(g, 46);
}

function truck(g) {
  const m = axle(g, true),
    c = 0x918761,
    trim = 0x665e47,
    tarpaulin = 0x747055;
  m.box(trim, 0, 0.81, -1.46, 1.924, 0.336, 2.83);
  m.box(c, 0, 1.208, -1.123, 2.08, 0.811, 1.227);
  m.box(glass, 0, 1.903, -1.116, 1.989, 0.622, 1.136);
  m.box(c, 0, 2.279, -1.078, 2.135, 0.137, 1.332);
  m.box(c, 0, 1.794, -0.537, 2.031, 0.883, 0.157);
  m.box(c, 0, 1.912, -1.719, 0.053, 0.687, 0.093, 0.12);
  m.loft(
    c,
    [
      [-2.868, 0.599, 1.551],
      [-1.712, 0.805, 1.691],
    ].map(([z, x, h]) => [
      v(-x, 0.84, z),
      v(x, 0.84, z),
      v(x, h - 0.184, z),
      v(x - 0.147, h, z),
      v(0.147 - x, h, z),
      v(-x, h - 0.184, z),
    ])
  );
  m.box(iron, 0, 1.188, -2.887, 1.083, 0.631, 0.061);
  m.box(steel, 0, 0.691, -2.961, 2.21, 0.206, 0.115);
  m.box(trim, 0, 1.006, 1.251, 2.288, 0.187, 3.486);
  // Canvas cover, open at the rear. Its roof and sides follow the cab hoops.
  const sheet = (z) =>
    [
      [-1.149, 1.694],
      [-1.149, 2.507],
      [-0.96, 2.907],
      [-0.56, 3.051],
      [0, 3.098],
      [0.56, 3.051],
      [0.96, 2.907],
      [1.149, 2.507],
      [1.149, 1.694],
    ].map(([x, y]) => v(x, y, z));
  const front = sheet(-0.446),
    rear = sheet(2.879);
  m.face(tarpaulin, front, v(0, 2, 0));
  for (let i = 1; i < front.length; i++) {
    const a = front[i - 1],
      b = front[i],
      c = rear[i],
      d = rear[i - 1];
    m.face(tarpaulin, [a, b, c, d], v(0, 2.32, 1.343));
    m.face(0x474a39, [d, c, b, a], v(2 * (a.x + b.x), a.y + b.y - 2.32, 1.343));
  }
  for (const s of sides) {
    for (const z of [-1.706, -0.608]) m.box(c, 1.014 * s, 1.908, z, 0.101, 0.733, 0.111, z < -1 ? 0.118 : 0);
    m.box(c, s * 0.905, 1.059, -2.045, 0.552, 0.114, 1.038);
    for (const sign of sides)
      m.box(c, s * 0.911, 0.883, -2.042 + sign * 0.609, 0.533, 0.097, 0.447, sign * 0.988);
    m.box(steel, s * 1.044, 0.679, -1.04, 0.273, 0.142, 1.24);
    m.bar(trim, [s * 0.793, 1.247, -2.579], [s * 0.793, 1.247, -2.787], 0.176, 0.162, 12);
    m.bar(0xd3c49b, [s * 0.793, 1.247, -2.788], [s * 0.793, 1.247, -2.797], 0.128, 0.128, 12);
    for (let j = 0; j < 4; j++)
      m.box(j % 2 ? trim : 0x7a704d, s * 1.102, 1.186 + j * 0.195, 1.227, 0.093, 0.175, 3.445);
    m.box(trim, s * 0.782, 1.347, 1.392, 0.43, 0.14, 2.913);
    m.detail(() => {
      for (let i = 0; i < 7; i++)
        m.box(trim, s * (0.641 + 0.019 * i), 1.329, -2.787 + 0.107 * i, 0.046, 0.291, 0.04, 0, 0.211);
      m.bar(steel, [s * 0.98, 1.904, -1.622], [s * 1.263, 2.144, -1.619], 0.018);
      m.box(trim, 1.265 * s, 2.184, -1.591, 0.141, 0.198, 0.049);
      m.box(steel, s * 1.056, 1.496, -0.805, 0.039, 0.035, 0.172);
      for (let j = 0; j < 5; j++) {
        const z = -0.393 + 0.81 * j;
        m.box(trim, 1.158 * s, 1.419, z, 0.054, 0.881, 0.099);
        m.bar(leather, [1.184 * s, 1.801, z], [1.174 * s, 1.349, z + (j === 4 ? -0.39 : 0.39)], 0.022);
      }
      m.box(iron, s * 0.946, 0.818, 2.899, 0.354, 0.564, 0.056);
    });
  }
  m.detail(() => {
    for (let i = -6; i <= 6; i++) m.box(c, i * 0.078, 1.193, -2.925, 0.035, 0.626, 0.036);
    for (let j = 0; j < 5; j++) {
      const rib = sheet(-0.412 + 0.819 * j);
      for (let i = 1; i < rib.length; i++)
        m.bar(j === 4 ? trim : 0x88805e, rib[i - 1].toArray(), rib[i].toArray(), 0.034);
    }
    for (let i = 0; i < 4; i++) m.box(i % 2 ? trim : c, 0, 1.02 - i * 0.196, 2.998, 2.262, 0.185, 0.075);
  });
  m.finish(g, 55);

  // Recognition panels are rigid with the cab and share the template buffers.
  // Keep the marks in the coarse mesh. A gunner must be able to distinguish
  // the escort from a pursuer even at the far end of the road.
  const supply = new Batch(), pursuit = new Batch();
  supply.box(olive, 0, 1.202, -2.964, .818, .681, .028);
  star(supply, [0, 1.203, -2.981], .331, [-1, 0, 0], [0, -1, 0]);
  supply.box(chalk, 0, 2.28, -1.753, 2.116, .119, .026);
  pursuit.box(steel, 0, 2.28, -1.752, 2.116, .134, .029);
  pursuit.box(iron, 0, 2.453, -.825, .211, .172, .579);
  pursuit.bar(black, [0, 2.464, -1.1], [0, 2.464, -1.606], .044);
  for (const side of sides) {
    const z = 1.28;
    supply.box(olive, side * 1.164, 2.095, z, .025, .758, 1.148);
    star(supply, [side * 1.18, 2.096, z], .352, [0, 0, -side], [0, -1, 0]);
    supply.box(chalk, side * .745, .697, -3.026, .328, .18, .026);
    pursuit.box(steel, side * .745, .697, -3.026, .328, .18, .026);
  }
  for (const [color, inset, depth] of [[chalk, .224, -2.966], [black, .126, -2.985]]) {
    pursuit.box(color, 0, 1.2, depth, .719, inset, .016);
    pursuit.box(color, 0, 1.2, depth, inset, .63, .016);
  }
  supply.finish(node(g, 'supply-mark'));
  pursuit.finish(node(g, 'pursuit-mark'));
}

// Trapezoidal shoes, return rollers and bogies are modelled separately from
// the glacis. The two tanks differ in suspension, turret profile and barrel.
const trackProfile = [
  [0.05, -2.04],
  [0.05, 2.04],
  [0.501, 2.683],
  [0.827, 2.766],
  [1.155, 2.54],
  [1.155, -2.533],
  [0.85, -2.757],
  [0.55, -2.716],
];
const shoesMaterial = new T.MeshLambertMaterial({ color: 0x565246 });
const trackRoute = trackProfile.map(([y, z], i) => {
  const [ny, nz] = trackProfile[(i + 1) % trackProfile.length];
  const len = Math.hypot(ny - y, nz - z);
  return { y, z, len, dy: (ny - y) / len, dz: (nz - z) / len, angle: -Math.atan2(ny - y, nz - z) };
});

function tracks(g, us) {
  const length = trackRoute.reduce((sum, part) => sum + part.len, 0);
  const count = 66,
    pitch = length / count,
    width = us ? 0.507 : 0.486,
    x = us ? 1.18 : 1.241;
  const pads = new T.InstancedMesh(cube, shoesMaterial, count * 2);
  pads.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const tint = new T.Color();
  for (let i=0;i<count*2;i++) {
    tint.setHex(i%5 === 0 ? 0x9d815e : i%7 === 0 ? 0x817761 : 0xbebbb0);
    pads.setColorAt(i,tint);
  }
  pads.receiveShadow = true;
  const lod = new T.LOD(),
    transform = new T.Matrix4(),
    size = v(width, 0.129, 0.067);
  lod.addLevel(pads, 0);
  lod.addLevel(new T.Group(), 60, 0.12);
  g.add(lod);
  let offset = 0;
  function move(distance) {
    offset = (((offset + distance) % pitch) + pitch) % pitch;
    if (!pads.visible) return;
    let i = 0,
      along = offset;
    for (const { y, z, len, dy, dz, angle } of trackRoute) {
      transform.makeRotationX(angle).scale(size);
      while (along < len && i < count) {
        for (const s of sides) {
          transform.setPosition(s * x, y + dy * along, z + dz * along);
          pads.setMatrixAt(2 * i + (s + 1) / 2, transform);
        }
        i++;
        along += pitch;
      }
      along -= len;
    }
    pads.instanceMatrix.needsUpdate = true;
  }
  move(0);
  return move;
}

function runningGear(m, s, us) {
  const x = s * (us ? 1.18 : 1.241),
    width = us ? 0.468 : 0.447;
  const c = us ? olive : 0x948559,
    inner = us ? dark : 0x514f3c;
  for (const { y, z, dy, dz, angle, len } of trackRoute) {
    m.box(iron, x, y + (dy * len) / 2, z + (dz * len) / 2, width, 0.096, len + 0.042, angle);
  }
  function wheel(y, z, r, idler = false) {
    const at = (f) => [x + width * s * f, y, z];
    m.bar(idler ? inner : rubber, at(-0.409), at(0.402), r, r, 12);
    m.bar(c, at(0.4), at(0.454), r * 0.809, r * 0.806, 12);
    m.bar(inner, at(0.454), at(0.51), r * 0.339);
    if (idler)
      m.detail(() => {
        for (let i = 0; i < 8; i++) {
          const a = (i * PI) / 4;
          m.box(
            iron,
            x + s * width * 0.462,
            y + Math.cos(a) * r * 0.572,
            z + Math.sin(a) * r * 0.572,
            0.028,
            0.092,
            0.056,
            a
          );
        }
      });
  }
  for (const z of [-2.361, 2.361]) wheel(0.765, z, 0.368, true);
  for (let i = 0; i < (us ? 3 : 4); i++) {
    const z = (i - (us ? 1 : 1.5)) * (us ? 1.337 : 1.044);
    for (const d of sides) wheel(us ? 0.398 : 0.338, z + d * (us ? 0.326 : 0.262), us ? 0.312 : 0.244);
    m.box(inner, x, 0.716, z, width * 0.84, 0.285, us ? 0.792 : 0.579);
    m.detail(() => {
      wheel(0.951, z + 0.18, 0.138);
      for (const d of sides)
        m.box(
          c,
          x + s * width * 0.462,
          0.58,
          z + d * (us ? 0.202 : 0.129),
          0.076,
          0.431,
          0.098,
          d * (us ? 0.645 : 0.52)
        );
      m.box(c, x + s * width * 0.449, 0.789, z, 0.113, 0.158, us ? 0.683 : 0.48);
    });
  }
}

function armour(g, us) {
  const m = new Batch(),
    gun = new Batch(),
    c = us ? olive : 0x9d8e62,
    shade = us ? dark : 0x6c6448,
    light = us ? sage : 0xb6a478;
  m.box(shade, 0, 0.801, 0.049, 1.961, 0.881, 5.145);
  for (const s of sides) runningGear(m, s, us);
  function slope(z, x, y, h, top) {
    return [v(-x, y, z), v(x, y, z), v(top, h, z), v(-top, h, z)];
  }
  if (us) {
    m.loft(c, [
      slope(-2.848, 0.937, 0.874, 1.222, 1.108),
      slope(-1.956, 1.31, 1.131, 1.786, 1.147),
      slope(1.477, 1.308, 1.104, 1.782, 1.185),
      slope(2.831, 1.272, 1.034, 1.634, 1.126),
    ]);
    m.bar(c, [-0.98, 0.924, -2.511], [0.98, 0.924, -2.511], 0.391, 0.391, 12);
  } else {
    m.loft(c, [
      slope(-2.887, 1.191, 0.614, 0.853, 1.223),
      slope(-2.531, 1.289, 0.936, 1.257, 1.215),
      slope(-1.94, 1.256, 1.121, 1.328, 1.248),
      slope(2.899, 1.266, 0.965, 1.406, 1.245),
    ]);
    m.box(c, 0, 1.487, 0.215, 2.469, 0.46, 4.148);
    m.box(shade, -0.661, 1.543, -1.873, 0.522, 0.172, 0.067);
    m.box(black, -0.661, 1.559, -1.912, 0.398, 0.048, 0.016);
  }
  const deck = us ? 1.78 : 1.727;
  m.bar(steel, [0, deck - 0.093, -0.169], [0, deck + 0.067, -0.169], 1.006, 1.006, 16);
  const turret = node(g, 'turret', 0, deck, -0.169);
  if (us) {
    gun.bar(c, [0, 0.049, 0.072], [0, 0.734, 0.156], 1.058, 0.899, 14);
    gun.oval(c, 0, 0.478, 0.102, 1.004, 0.379, 0.995);
    gun.box(c, 0, 0.457, 0.83, 1.225, 0.508, 0.92);
    gun.bar(sage, [-0.539, 0.423, -0.76], [0.539, 0.423, -0.76], 0.379, 0.369, 12);
    gun.bar(c, [0, 0.424, -0.803], [0, 0.441, -1.406], 0.219, 0.148, 12);
    gun.bar(c, [0, 0.441, -1.367], [0, 0.514, -3.68], 0.108, 0.076, 12);
    gun.bar(black, [0, 0.514, -3.678], [0, 0.514, -3.693], 0.054);
    node(turret, 'muzzle', 0, 0.514, -3.71);
    gun.detail(() => {
      gun.bar(iron, [-0.314, 0.419, -0.961], [-0.314, 0.42, -1.502], 0.036);
      gun.box(iron, 0, 0.914, 0.483, 0.071, 0.324, 0.068);
      gun.box(black, 0, 1.079, 0.428, 0.129, 0.123, 0.475);
      gun.bar(iron, [0, 1.074, 0.224], [0, 1.086, -0.59], 0.031);
      gun.box(olive, 0.148, 1.031, 0.385, 0.142, 0.209, 0.279);
      for (const s of sides) {
        gun.box(c, s * 0.993, 0.409, 0.131, 0.136, 0.571, 0.673);
        star(gun, [s * 1.064, 0.409, 0.131], 0.276, [0, 0, -s], [0, -1, 0]);
      }
    });
  } else {
    gun.loft(c, [
      slope(-0.965, 0.691, 0.073, 0.723, 0.631),
      slope(-0.487, 1.047, 0.066, 0.766, 0.91),
      slope(0.505, 1.057, 0.077, 0.771, 0.899),
      slope(1.136, 0.705, 0.098, 0.718, 0.625),
    ]);
    gun.box(shade, 0, 0.416, 1.197, 1.024, 0.507, 0.418);
    gun.box(c, 0, 0.446, -1.003, 1.157, 0.64, 0.354);
    gun.box(light, 0, 0.427, -1.176, 0.672, 0.532, 0.195);
    gun.bar(shade, [0, 0.409, -1.232], [0, 0.426, -1.914], 0.164, 0.133, 12);
    gun.bar(c, [0, 0.425, -1.842], [0, 0.488, -4.091], 0.099, 0.075, 12);
    gun.bar(shade, [0, 0.488, -4.063], [0, 0.495, -4.362], 0.115, 0.126, 10);
    for (const z of [-4.128, -4.281]) gun.box(black, 0, 0.496, z, 0.25, 0.104, 0.077);
    gun.bar(black, [0, 0.495, -4.354], [0, 0.495, -4.372], 0.072);
    node(turret, 'muzzle', 0, 0.496, -4.382);
    for (const s of sides) {
      gun.box(c, s * 1.086, 0.423, -0.018, 0.048, 0.667, 1.333);
      gun.box(c, s * 0.88, 0.419, 0.927, 0.048, 0.667, 0.774, 0, -s * 0.594);
      gun.detail(() => {
        gun.box(shade, s * 1.119, 0.419, -0.229, 0.029, 0.648, 0.291, 0, 0, 0);
        gun.box(0x705339, s * 1.118, 0.417, 0.391, 0.031, 0.643, 0.219);
        for (let i = 0; i < 3; i++) {
          const z = -0.589 + i * 0.127;
          gun.bar(steel, [s * 0.827, 0.575, z], [s * 1.045, 0.895, z], 0.065);
        }
      });
    }
  }
  gun.bar(shade, [0.389, 0.688, 0.283], [0.389, 0.946, 0.283], 0.325, 0.316, 12);
  gun.bar(light, [0.389, 0.933, 0.283], [0.389, 0.999, 0.283], 0.343, 0.343, 12);
  gun.bar(c, [-0.401, 0.711, -0.124], [-0.401, 0.845, -0.124], 0.283, 0.283, 12);
  gun.bar(steel, [0.684, 0.644, 0.656], [0.775, 2.135, 0.918], 0.018, 0.006);
  for (const s of sides) {
    m.box(c, s * 1.218, 1.262, 0.044, 0.505, 0.072, 5.711);
    if (!us)
      for (let i = 0; i < 5; i++) {
        // Overlapping side skirts, with a missing plate.
        if (i === 3 && s < 0) continue;
        m.box(i % 3 ? c : shade, s * 1.494, 0.961, -1.937 + i * 0.95, 0.041, 0.845, 0.927, 0.016 * (i - 2));
      }
    m.detail(() => {
      // Bolted-on side armour, toolbox catches and welds sit proud of the casting.
      const flank = us ? 1.251 : 1.252, bevel = us ? .222 : 0;
      m.box(shade, s * flank, 1.488, -.563, .054, .36, 1.279, 0, 0, s * bevel);
      m.box(c, s * (flank + .031), 1.491, -.563, .026, .331, 1.244, 0, 0, s * bevel);
      for (const end of sides) {
        for (const z of [-1.128, -.563, .002]) {
          const x = flank + .04 - end * .112 * bevel, y = 1.49 + end * .112;
          m.bar(light, [s * x, y, z], [s * (x + .02), y, z], .026, .024, 6);
        }
        m.box(iron, s * 1.405, 1.552, 1.537 + end * .406, .038, .155, .059);
        m.box(light, s * 1.426, 1.538, 1.537 + end * .406, .022, .045, .072);
      }
      for (let i = 0; i < 8; i++) {
        const z = i * .679 - 2.383;
        m.box(shade, s * 1.411, 1.302, z, .117, .019, .063);
        m.bar(light, [s * 1.411, 1.307, z], [s * 1.411, 1.332, z], .024, .021, 6);
      }
      const head = us ? -2.432 : -2.473;
      m.bar(shade, [s * 0.995, 1.296, head], [s * 0.995, 1.542, head], 0.056);
      m.bar(steel, [s * 0.995, 1.499, head], [s * 0.995, 1.499, head - 0.149], 0.112);
      m.bar(0xc0b491, [s * 0.995, 1.499, head - 0.15], [s * 0.995, 1.499, head - 0.161], 0.079);
      m.box(c, s * 0.659, deck, -1.667, 0.531, 0.105, 0.427);
      m.box(iron, s * 0.621, deck + 0.073, -1.729, 0.223, 0.064, 0.159);
      m.box(shade, s * 1.224, 1.438, 1.537, 0.343, 0.332, 1.15);
      m.box(c, s * 1.224, 1.601, 1.537, 0.366, 0.045, 1.179);
      m.bar(canvas, [s * 0.996, 1.718, 2.351], [s * 0.203, 1.718, 2.351], 0.21);
      for (const x of [0.368, 0.826])
        m.bar(leather, [s * (x - 0.038), 1.718, 2.351], [s * (x + 0.038), 1.718, 2.351], 0.219);
      m.hoop(steel, s * 0.698, 0.871, -2.91, 0.084, 0.028);
      if (us) star(m, [s * 1.413, 1.476, 1.539], 0.159, [0, 0, -s], [0, -1, 0]);
      else {
        for (const [w, col, offset] of [
          [0.123, chalk, 0.026],
          [0.073, iron, 0.037],
        ]) {
          m.box(col, s * (1.494 + offset), 0.94, -0.037, 0.018, 0.491, w);
          m.box(col, s * (1.494 + offset + 0.001), 0.94, -0.037, 0.018, w, 0.491);
        }
      }
    });
  }
  m.detail(() => {
    if (us) {
      // A row of spare track links strapped across the sloping glacis.
      for (let i = -3; i <= 3; i++) {
        const x = i * .146;
        m.box(iron, x, 1.464, -2.52, .138, .086, .343, -.565);
        m.box(steel, x, 1.5, -2.553, .07, .049, .261, -.565);
        for (const side of sides) {
          const y = 1.51 + side * .083, z = -2.544 + side * .13;
          m.bar(shade, [x - .064, y, z], [x + .079, y, z], .031, .031, 6);
        }
      }
    }
    for (let i = 0; i < 8; i++)
      m.box(iron, 0, deck - 0.092 - 0.009 * i, 1.504 + i * 0.115, 1.751, 0.068, 0.048);
    m.bar(steel, [-0.686, 1.109, 2.873], [0.716, 1.109, 2.873], 0.136);
  });
  m.finish(g, 60);
  gun.finish(turret, 60);
}

// Rounded radial engine cowling and invasion stripes versus a narrow inline
// engine, squared tailplane and greenhouse canopy. No modern insignia.
function aircraft(g, us) {
  const m = new Batch(),
    prop = new Batch();
  const c = us ? 0x635f43 : 0x626859,
    low = us ? 0x9b9d88 : 0x8c9896,
    trim = us ? 0x424a33 : 0x494e45;
  const spinner = us ? 0xb6a05d : 0x997b36,
    span = us ? 6.19 : 4.986;
  const sections = us
    ? [
        [-4.17, 0.733, 0.781, 0],
        [-3.62, 0.804, 0.81, 0],
        [-1.31, 0.821, 0.891, -0.034],
        [0.69, 0.707, 0.806, -0.013],
        [2.061, 0.541, 0.603, 0.065],
        [4.764, 0.17, 0.232, 0.304],
        [5.181, 0.043, 0.084, 0.338],
      ]
    : [
        [-4.082, 0.397, 0.447, 0],
        [-3.74, 0.475, 0.563, -0.044],
        [-1.319, 0.575, 0.686, -0.028],
        [0.807, 0.475, 0.617, 0.019],
        [1.819, 0.393, 0.486, 0.074],
        [4.303, 0.118, 0.217, 0.23],
        [4.642, 0.044, 0.077, 0.262],
      ];
  const section = ([z, w, h, y]) =>
    Array.from({ length: 12 }, (_, i) => v(w * Math.cos((i * PI) / 6), y + h * Math.sin((i * PI) / 6), z));
  for (let i = 1; i < sections.length; i++)
    m.loft(i === 1 ? trim : c, [section(sections[i - 1]), section(sections[i])]);
  m.bar(black, [0, 0, -4.033], [0, 0, -4.227], us ? 0.688 : 0.381, us ? 0.688 : 0.337, 16);
  m.bar(spinner, [0, 0, -4.219], [0, 0, -4.672], us ? 0.293 : 0.372, 0.061, 14);
  if (us) {
    for (let j = 0; j < 5; j++) {
      const a = j * 0.119,
        b = a + 0.119;
      m.loft(
        j % 2 ? black : chalk,
        [a, b].map((t) =>
          section([2.061 + t * 2.703, 0.553 - 0.371 * t, 0.617 - 0.371 * t, 0.065 + 0.239 * t])
        )
      );
    }
    m.oval(glass, 0, 0.782, -0.428, 0.483, 0.534, 1.107);
    m.hoop(trim, 0, 0.796, -0.951, 0.451, 0.042);
  } else {
    const cabin = (z, w, h) => [v(-w, 0.441, z), v(w, 0.441, z), v(w * 0.772, h, z), v(-w * 0.772, h, z)];
    m.loft(glass, [
      cabin(-1.497, 0.385, 0.661),
      cabin(-0.987, 0.423, 1.146),
      cabin(0.12, 0.417, 1.105),
      cabin(0.814, 0.346, 0.661),
    ]);
    for (const z of [-0.982, -0.816, 0.12]) {
      m.box(trim, 0, 1.128, z, 0.679, 0.077, 0.061);
      for (const s of sides) m.box(trim, s * 0.36, 0.837, z, 0.043, 0.582, 0.057, 0, 0, s * 0.154);
    }
    m.box(trim, 0, -0.745, -2.215, 0.589, 0.259, 0.682);
  }
  for (const s of sides) {
    const wing = (x) => {
      const t = x / span,
        z = -0.851 + t * 0.38,
        y = -0.289 + t * 0.441;
      const chord = us ? 1.626 - 0.627 * t - 0.579 * t ** 8 : 1.371 - 0.614 * t - 0.216 * t ** 8;
      const thick = 0.164 - 0.106 * t;
      return [
        v(s * x, y, z - chord),
        v(s * x, y + thick, z - chord * 0.606),
        v(s * x, y + 0.77 * thick, z + 0.343 * chord),
        v(s * x, y, z + chord),
        v(s * x, y - 0.551 * thick, z + chord * 0.014),
        v(s * x, y - 0.592 * thick, z - chord * 0.627),
      ];
    };
    const bands = us
      ? [0.22, 1.606, 2.013, 2.42, 2.827, 3.234, 3.641, 5.281, 5.845, span]
      : [0.219, 3.519, 4.678, span];
    for (let i = 1; i < bands.length; i++) {
      const band = us && i >= 2 && i <= 6;
      m.loft(band ? (i % 2 ? black : chalk) : c, [wing(bands[i - 1]), wing(bands[i])]);
    }
    const tail = (x, z, y, depth) => [
      v(s * x, y, z - depth),
      v(s * x, y + 0.074, z - 0.306 * depth),
      v(s * x, y, z + depth),
      v(s * x, y - 0.056, z - 0.23 * depth),
    ];
    m.loft(c, [
      tail(0.062, us ? 4.1 : 3.667, 0.355, 0.934),
      tail(1.941, us ? 4.47 : 3.94, 0.469, 0.557),
      tail(us ? 2.287 : 2.127, us ? 4.526 : 3.992, 0.481, 0.238),
    ]);
    const x = s * (us ? 4.605 : 3.85);
    // Air recognition marks above and below the wing.
    for (const f of sides) {
      const y = -0.289 + (Math.abs(x) / span) * 0.441 + f * 0.118;
      if (us) {
        m.box(0x212f3e, x, y, -0.571, 1.741, 0.027, 0.446, 0, 0, s * 0.068);
        m.box(chalk, x, y + f * 0.021, -0.571, 1.624, 0.027, 0.334, 0, 0, s * 0.068);
        m.bar(0x202e3e, [x, y, -0.571], [x, y + 0.051 * f, -0.571], 0.505, 0.505, 16);
        star(m, [x, y + 0.063 * f, -0.571], 0.477, [f, 0, 0]);
      } else {
        for (const [w, col, delta] of [
          [0.32, chalk, 0],
          [0.198, iron, 0.018],
        ]) {
          m.box(col, x, y + delta * f, -0.56, 1.112, 0.021, w, 0, 0, s * 0.087);
          m.box(col, x, y + delta * f, -0.56, w, 0.021, 1.112, 0, 0, s * 0.087);
        }
      }
    }
    m.detail(() => {
      for (let j = 0; j < (us ? 4 : 1); j++) {
        const xp = 2.241 + 0.171 * j;
        m.bar(iron, [s * xp, -0.129, -1.687], [s * xp, -0.129, -2.511 + 0.091 * j], 0.039);
      }
      for (let j = 0; j < 6; j++)
        m.bar(
          steel,
          [s * (us ? 0.646 : 0.407), 0.082, -3.652 + j * 0.231],
          [s * (us ? 0.86 : 0.576), 0.111, -3.337 + j * 0.231],
          0.064
        );
      m.box(low, s * (us ? 0.369 : 0.284), -0.534, -1.157, 0.443, 0.311, 2.106);
      m.oval(s > 0 ? 0xb8362a : 0x497957, s * span, 0.143, -0.491, 0.058, 0.053, 0.121);
    });
  }
  const tailY = us ? 1.982 : 1.702,
    tailZ = us ? 5.221 : 4.684;
  m.loft(
    c,
    [
      [0.177, 0.113, tailZ - 2.179, tailZ],
      [tailY - 0.239, 0.081, tailZ - 1.011, tailZ - 0.116],
      [tailY, 0.046, tailZ - 0.765, tailZ - 0.319],
    ].map(([y, x, z0, z1]) => [v(-x, y, z0), v(x, y, z0), v(x, y, z1), v(-x, y, z1)])
  );
  m.bar(iron, [0, 0.656, 0.363], [0, 1.724, 0.624], 0.034, 0.019);
  m.detail(() => m.bar(iron, [0, 1.708, 0.624], [0, tailY - 0.091, tailZ - 0.579], 0.012));
  const hub = node(g, 'prop', 0, 0, -4.313);
  const blades = us ? 4 : 3;
  for (let i = 0; i < blades; i++) {
    const a = (i * PI * 2) / blades;
    prop.box(black, -Math.sin(a) * 0.972, Math.cos(a) * 0.972, 0, 0.176, 1.743, 0.061, 0, 0, a);
    prop.box(0xd7b54b, -Math.sin(a) * 1.783, Math.cos(a) * 1.783, 0, 0.182, 0.144, 0.063, 0, 0, a);
  }
  m.finish(g, 65);
  prop.finish(hub);
}

function battery(g) {
  const m = new Batch(),
    gun = new Batch();
  const base = 0x817f71,
    c = 0x727566,
    shade = 0x50584e;
  m.bar(base, [0, -0.292, 0], [0, 0.18, 0], 2.533, 2.456, 28);
  m.bar(steel, [0, 0.175, 0], [0, 0.295, 0], 2.278, 2.235, 28);
  m.bar(shade, [0, 0.275, 0], [0, 0.893, 0], 1.347, 1.049, 18);
  m.hoop(iron, 0, 0.296, 0, 1.953, 0.083, half);
  m.detail(() => {
    for (let j = 0; j < 28; j++) {
      const a = (j * PI) / 14;
      m.bar(
        rust,
        [Math.cos(a) * 2.132, 0.292, Math.sin(a) * 2.132],
        [Math.cos(a) * 2.132, 0.362, Math.sin(a) * 2.132],
        0.053,
        0.053,
        6
      );
    }
  });
  const t = node(g, 'turret', 0, 0.39, 0);
  gun.bar(c, [0, 0.231, 0], [0, 0.672, 0], 1.497, 1.486, 18);
  gun.box(shade, 0, 0.343, 0.986, 3.439, 0.152, 2.626);
  gun.box(iron, 0, 0.465, 1.128, 3.11, 0.093, 2.212);
  for (const s of sides) {
    gun.loft(
      c,
      [
        [-0.984, 0.938],
        [-0.5, 1.384],
        [0.378, 1.303],
        [1.177, 0.621],
      ].map(([z, h]) => [
        v(0.366 * s, 0.54, z),
        v(0.931 * s, 0.54, z),
        v(0.931 * s, h, z),
        v(0.366 * s, h, z),
      ])
    );
    gun.box(c, s * 1.086, 1.445, -1.145, 1.498, 2.159, 0.137, 0.169);
    gun.box(shade, s * 1.788, 1.358, -0.452, 0.128, 2.182, 1.589, 0.149, 0.078 * s);
    gun.box(c, s * 1.145, 2.458, -0.519, 1.431, 0.155, 1.785, -0.08);
    gun.bar(steel, [0.673 * s, 1.271, -0.062], [1.127 * s, 1.271, -0.062], 0.286, 0.275, 14);
    gun.bar(iron, [s * 1.29, 0.453, 1.124], [s * 1.29, 0.854, 1.124], 0.066);
    gun.bar(leather, [s * 1.29, 0.851, 1.124], [s * 1.29, 0.939, 1.124], 0.252, 0.252, 12);
    gun.detail(() => {
      gun.box(c, s * 1.043, 1.049, 0.38, 0.402, 0.537, 0.53);
      gun.hoop(iron, 1.118 * s, 1.094, 0.749, 0.279, 0.026);
      for (let i = 0; i < 4; i++)
        gun.bar(
          steel,
          [s * 1.118, 1.094, 0.749],
          [s * 1.118 + 0.273 * Math.cos(i * half), 1.094 + 0.273 * Math.sin(i * half), 0.749],
          0.024
        );
      gun.bar(leather, [s * 1.118, 1.373, 0.751], [s * 1.118, 1.373, 0.931], 0.036);
      for (const z of [0.171, 1.43, 2.19]) gun.bar(iron, [s * 1.689, 0.405, z], [s * 1.689, 1.104, z], 0.034);
      gun.bar(iron, [s * 1.689, 1.104, 0.148], [s * 1.689, 1.104, 2.22], 0.043);
      for (let j = 0; j < 6; j++) gun.box(steel, s * 1.879, 0.664 + j * 0.274, -0.092, 0.045, 0.064, 0.059);
    });
  }
  const bore = node(t, 'bore', 0, 1.379, -0.148),
    tube = new Batch();
  bore.rotation.x = 0.124;
  tube.box(shade, 0, 0, 0.61, 0.699, 0.723, 1.509);
  tube.box(steel, 0, 0.013, 1.378, 0.53, 0.521, 0.102);
  tube.bar(black, [0, 0, 1.419], [0, 0, 1.461], 0.198, 0.198, 12);
  tube.bar(steel, [0, 0, 0.19], [0, 0, -1.692], 0.419, 0.338, 16);
  tube.bar(c, [0, 0, -1.61], [0, 0, -3.299], 0.324, 0.244, 16);
  tube.bar(shade, [0, 0, -3.249], [0, 0, -6.979], 0.234, 0.149, 16);
  tube.bar(steel, [0, 0, -6.908], [0, 0, -7.227], 0.184, 0.186, 16);
  tube.bar(black, [0, 0, -7.222], [0, 0, -7.236], 0.113, 0.113, 14);
  for (const z of [-0.711, -1.534, -2.886])
    tube.bar(iron, [0, 0, z], [0, 0, z - 0.105], z < -2 ? 0.296 : 0.412);
  for (const s of sides) tube.bar(steel, [s * 0.173, -0.32, 0.963], [s * 0.173, -0.32, -1.736], 0.126);
  node(bore, 'muzzle', 0, 0, -7.24);
  m.finish(g, 57);
  gun.finish(t, 57);
  tube.finish(bore);
}

const builders = {
  boat,
  ship,
  jeep,
  truck,
  battery,
  sherman: (g) => armour(g, true),
  panzer: (g) => armour(g, false),
  fighter: (g) => aircraft(g, true),
  foePlane: (g) => aircraft(g, false),
};

export function vehicleModel(kind) {
  if (!Object.hasOwn(builders, kind)) throw new RangeError('Unbekanntes Fahrzeug ' + kind);
  if (!prototypes.has(kind)) {
    const template = node(null, kind);
    builders[kind](template);
    prototypes.set(kind, template);
  }
  const g = prototypes.get(kind).clone();
  for (const name of ['ramp', 'turret', 'muzzle', 'bore']) {
    const part = g.getObjectByName(name);
    if (part) g[name] = part;
  }
  const front = g.getObjectByName('fore'),
    back = g.getObjectByName('aft'),
    prop = g.getObjectByName('prop');
  const moveTracks = kind === 'sherman' || kind === 'panzer' ? tracks(g, kind === 'sherman') : null;
  const radius = kind === 'truck' ? 0.475 : 0.355;
  let last, state = -1;
  const marine = kind === 'boat' || kind === 'ship';
  const panels = [];
  g.traverse(o => { if (o.isMesh && o.material === paint) panels.push(o); });
  g.damage = value => {
    if (value === state) return;
    state = value;
    const material = vehiclePaint(marine, value);
    for (const panel of panels) panel.material = material;
  };
  g.damage(0);
  if (kind === 'truck') {
    const ally = g.getObjectByName('supply-mark'), foe = g.getObjectByName('pursuit-mark');
    g.identify = vehicle => {
      ally.visible = !!vehicle.supply || vehicle.id === 'convoy';
      foe.visible = !!vehicle.chaser || vehicle.id === 'pursuer';
    };
    ally.visible = foe.visible = false;
  }
  if (kind === 'boat') {
    const locks = sides.map(s => g.getObjectByName('latch' + s));
    g.release = fraction => {
      for (let i=0;i<locks.length;i++) locks[i].rotation.z = -sides[i]*fraction*1.49;
    };
  }
  g.dispose = () => g.traverse(o => { if (o.isInstancedMesh) o.dispose(); });
  g.animate = (time, speed = 0) => {
    if (prop) prop.rotation.z = time * 39;
    if ((front || moveTracks) && speed && last !== undefined) {
      // No wheel spin on parked vehicles, no jump when the driver changes speed.
      const dt = Math.max(0, Math.min(time - last, 0.12));
      if (front) front.rotation.x = back.rotation.x = (front.rotation.x - (dt * speed) / radius) % (2 * PI);
      else moveTracks(speed * dt);
    }
    last = time;
  };
  return g;
}

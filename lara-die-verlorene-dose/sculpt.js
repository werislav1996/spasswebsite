// A single lit buffer per articulated part. Positions, normals and colour live in
// model space. Profiles are ordered from the sole/chin towards the crown.
import { T } from './art.js';

const { PI, sin, cos, abs, sign } = Math;
const tau = 2 * PI;
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const bell = (x, y, w, h) => Math.exp(-((x / w) ** 2 + (y / h) ** 2));
const pow = (x, n) => sign(x) * abs(x) ** n;
const palette = new Map();
function tint(hex) {
  if (hex?.isColor) return hex;
  if (!palette.has(hex)) palette.set(hex, new T.Color(hex));
  return palette.get(hex);
}

// Cubic subdivision for shoulders, cheeks and the longitudinal shape of the coat.
export function profile(rows, y) {
  const end = rows.length - 1;
  let i = 0;
  while (i < end - 1 && y > rows[i + 1][0]) i++;
  const a = rows[Math.max(0, i - 1)],
    b = rows[i],
    c = rows[i + 1],
    d = rows[Math.min(end, i + 2)];
  const dy = c[0] - b[0],
    t = clamp01((y - b[0]) / dy);
  return b.map((v, k) => {
    const left = ((c[k] - a[k]) * dy) / (c[0] - a[0]);
    const right = ((d[k] - b[k]) * dy) / (d[0] - b[0]);
    return v + t * (left + t * (3 * (c[k] - v) - 2 * left - right + t * (2 * (v - c[k]) + left + right)));
  });
}

export class Sculpt {
  pos = [];
  colors = [];
  tris = [];

  // The first parameter may wrap, with shared positions and smooth seam normals.
  surface(width, height, sample, colour, closed = true, flip = false) {
    const start = this.pos.length / 3,
      span = closed ? width : width + 1;
    for (let j = 0; j <= height; ++j) {
      for (let i = 0; i < span; ++i) {
        const [x, y, z, light = 1, custom = colour] = sample(i / width, j / height);
        const c = tint(custom);
        this.pos.push(x, y, z);
        this.colors.push(light * c.r, light * c.g, light * c.b);
        if (j === height || i === width) continue;
        const a = start + j * span + i,
          b = start + j * span + ((i + 1) % span);
        if (flip) this.tris.push(a, a + span, b, b, a + span, b + span);
        else this.tris.push(a, b, a + span, b, b + span, a + span);
      }
    }
  }

  // Cross sections [height, half-width, half-depth, depth offset, lateral offset].
  shell(col, rows, exponent = 1, n = 16) {
    this.surface(
      n,
      rows.length - 1,
      (u, v) => {
        const [y, w, d, z = 0, x = 0] = rows[Math.round(v * (rows.length - 1))];
        return [x + pow(sin(tau * u), exponent) * w, y, z + pow(cos(tau * u), exponent) * d, 0.84 + 0.16 * v];
      },
      col
    );
  }

  oval(col, x, y, z, w, h, d, roll = 0, n = 12) {
    this.surface(
      n,
      Math.max(5, Math.ceil(n * 0.58)),
      (u, v) => {
        const a = tau * u,
          r = sin(PI * v),
          sx = w * r * sin(a),
          sy = -h * cos(PI * v);
        return [
          x + sx * cos(roll) - sy * sin(roll),
          y + sy * cos(roll) + sx * sin(roll),
          z + d * r * cos(a),
          0.82 + 0.18 * v,
        ];
      },
      col
    );
  }

  // A parallel-transport frame avoids flipping on tight bends in hair and rope.
  strand(col, path, radius, count = 10, sides = 6, stretch = [1, 1, 1]) {
    const curve = new T.CatmullRomCurve3(path.map((p) => new T.Vector3(...p)));
    let axis, normal, binormal, point, scale;
    this.surface(
      sides,
      count,
      (u, v) => {
        if (!u) {
          const tangent = curve.getTangent(v);
          axis ??= abs(tangent.x) < 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
          normal = axis.addScaledVector(tangent, -axis.dot(tangent)).normalize();
          binormal = new T.Vector3().crossVectors(tangent, normal).normalize();
          point = curve.getPoint(v);
          scale = typeof radius === 'function' ? radius(v) : radius;
        }
        const a = cos(tau * u) * scale,
          b = sin(tau * u) * scale;
        return [
          point.x + (a * normal.x + b * binormal.x) * stretch[0],
          point.y + (a * normal.y + b * binormal.y) * stretch[1],
          point.z + (a * normal.z + b * binormal.z) * stretch[2],
          0.91 + 0.09 * cos(tau * u),
        ];
      },
      col
    );
  }

  mesh(parent, label) {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    geo.setIndex(this.tris);
    geo.computeVertexNormals();
    const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    const m = new T.Mesh(geo, mat);
    m.name = label;
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
}

// Keep immutable authoring models across chapter changes. Each scene owns its
// own GPU resources and pose. The sampled curves and skulls are built only once.
const masters = new Map();
export function instance(parent, key, build) {
  if (!masters.has(key)) masters.set(key, build());
  const master = masters.get(key);
  const root = master.root.clone(true);
  const prototype = [],
    pose = new Map();
  master.root.traverse((o) => prototype.push(o));
  const shader = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  let i = 0;
  root.traverse((o) => {
    pose.set(prototype[i++], o);
    if (o.isMesh) {
      o.geometry = o.geometry.clone();
      o.material = shader;
    }
  });
  function bind(value) {
    if (!value || typeof value !== 'object') return value;
    if (value.isObject3D) return pose.get(value);
    if (Array.isArray(value)) return value.map(bind);
    return Object.fromEntries(Object.entries(value).map(([name, item]) => [name, bind(item)]));
  }
  parent?.add(root);
  return bind(master);
}

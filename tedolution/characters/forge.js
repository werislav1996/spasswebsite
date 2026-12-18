// Author articulated armour directly in joint space. Each chassis becomes one
// indexed skinned draw, with immutable geometry shared by all actors of a class.
const T = THREE,
  { PI, sin, cos, min, max, hypot } = Math;
export const V = (...v) => new T.Vector3(...v),
  signs = [-1, 1];
export const steel = 0x657789,
  gold = 0xc99749,
  trim = 0xe9c676,
  dark = 0x192332,
  black = 0x0b1019,
  red = 0x8f1724,
  blue = 0x355d81,
  bone = 0xdfc69c,
  iron = 0x8a4426,
  cyan = 0x59e9ff;
export const paint = 0,
  metal = 1,
  cloth = 2,
  glow = 3,
  flesh = 4,
  shell = 5;
let alloy;
// Atlas channels: linear albedo, ambient occlusion/roughness/metalness,
// tangent-space normals, emission mask. All fixtures use the same UV convention.
function material() {
  if (alloy) return alloy;
  let seed = 931;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const s = 128,
    w = s * 2,
    h = s * 3,
    size = w * h * 4;
  const dye = new Uint8Array(size),
    arm = new Uint8Array(size),
    nm = new Uint8Array(size),
    light = new Uint8Array(size);
  for (let k = 0; k < 6; k++) {
    const lines = new Uint8Array(s * s),
      pits = new Float32Array(s * s);
    for (let n = 0; n < 740; n++) {
      const ax = rnd() * s,
        ay = rnd() * s,
        l = rnd() ** 4 * 9 + 1,
        dir = rnd() > 0.32 ? -1 : 1;
      for (let j = 0; j < l * l * 0.8; j++) {
        const x = Math.floor(ax + l * (rnd() - 0.5)),
          y = Math.floor(ay + l * (rnd() - 0.5));
        if (x >= 0 && x < s && y >= 0 && y < s) pits[x + s * y] = dir * rnd();
      }
    }
    for (let n = 0; n < 135; n++) {
      let x = rnd() * s,
        y = rnd() * s,
        dx = rnd() - 0.4,
        dy = rnd() - 0.6;
      for (let j = 0, l = rnd() ** 4 * 64; j < l; j++) {
        if (x >= 0 && x < s && y >= 0 && y < s) lines[(x | 0) + (y | 0) * s] = 70 + rnd() * 175;
        x += dx;
        y += dy;
      }
    }
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const p = 4 * (x + (k % 2) * s + (y + (k >> 1) * s) * w),
          f = rnd() - 0.5,
          wear = lines[x + y * s] / 255,
          edge = min(x, y, s - x, s - y),
          thread = k === cloth ? ((x % 3) + (y % 3) - 2) * 12 : 0;
        let v = 205 + f * 49 + thread + 11 * sin(x * 0.13 + y * 0.09) + 9 * cos(y * 0.24 - x * 0.016);
        const pore = pits[x + s * y];
        if (k < 2)
          v =
            184 + f * 58 + wear * 131 + 25 * cos(x * 0.11 + y * 0.057) + pore * 74 - max(0, 14 - edge) * 4.8;
        if (k === glow) v = 245;
        if (k === shell)
          v += 22 * cos(0.62 * y + sin(x * 0.2)) + pore * 67 - 18 * Math.abs(sin(x * 0.26 + y * 0.079));
        v = min(255, max(0, v | 0));
        dye.set([v, v, min(255, max(0, v + (k < 2 ? pore * 42 : 0))), 255], p);
        const rough = [115, 86, 241, 95, 224, 126][k] + f * 32;
        arm.set([min(255, 212 + edge * 9), min(255, rough), [96, 158, 0, 0, 0, 30][k], 255], p);
        nm.set(
          [
            128 + 16 * f + wear * 43 + 31 * pore,
            128 + (rnd() - 0.5) * 13 + thread - wear * 32 + 17 * pore,
            255,
            255,
          ],
          p
        );
        const e = k === glow ? 255 : 0;
        light.set([e, e, e, 255], p);
      }
  }
  const texture = (a) => {
    const m = new T.DataTexture(a, w, h);
    m.generateMipmaps = true;
    m.minFilter = T.LinearMipmapLinearFilter;
    m.magFilter = T.LinearFilter;
    m.needsUpdate = true;
    return m;
  };
  const orm = texture(arm);
  alloy = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 1,
    roughness: 1,
    metalnessMap: orm,
    roughnessMap: orm,
    aoMap: orm,
    normalMap: texture(nm),
    map: texture(dye),
    emissiveMap: texture(light),
    emissive: 0xffffff,
    side: T.DoubleSide,
  });
  alloy.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb * 2.15;'
    );
  };
  return alloy;
}
const library = new Map();
export function fabricate(key, build) {
  if (!library.has(key)) {
    const jointList = [],
      plates = [],
      pos = [],
      uv = [],
      ids = [],
      rgb = [],
      indices = [],
      col = new T.Color();
    const origin = V(),
      axisY = V(0, 1, 0);
    let joint,
      offset,
      rot = null,
      pivot;
    function bone(name, parent, x = 0, y = 0, z = 0) {
      const i = jointList.length;
      const bind = V(x, y, z).add(parent != null ? jointList[parent].bind : origin);
      jointList.push({ name, parent, x, y, z, bind });
      use(i);
      return i;
    }
    function use(i) {
      joint = i;
      offset = jointList[i].bind;
    }
    function point(x, y, z, u, v, tex, shade = 1) {
      if (rot) {
        const p = V(x, y, z).applyQuaternion(rot).add(pivot);
        x = p.x;
        y = p.y;
        z = p.z;
      }
      pos.push(x + offset.x, y + offset.y, z + offset.z);
      uv.push((0.017 + (tex % 2) + 0.966 * u) / 2, (0.017 + (tex >> 1) + 0.966 * v) / 3);
      rgb.push(col.r * shade, col.g * shade, col.b * shade);
      ids.push(joint, 0, 0, 0);
    }
    // Rows: height, half-width, half-depth, z and x offsets. Exponent
    // interpolates from elliptical greaves to forged rectangular profiles.
    function loft(c, x, y, z, rows, tex = paint, n = 12, exp = 0.65) {
      col.set(c);
      const start = pos.length / 3;
      const curve = (a) => Math.sign(a) * Math.abs(a) ** exp;
      for (let j = 0; j < rows.length; j++) {
        const [dy, rx, rz = rx, dz = 0, dx = 0] = rows[j];
        for (let i = 0; i <= n; i++) {
          const a = (i * 2 * PI) / n,
            k = start + j * (n + 1) + i;
          point(
            x + dx + curve(sin(a)) * rx,
            y + dy,
            z + dz + curve(cos(a)) * rz,
            i / n,
            j / (rows.length - 1),
            tex,
            0.8 + (0.2 * j) / (rows.length - 1)
          );
          if (i < n && j < rows.length - 1) indices.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1);
        }
      }
      for (const end of [0, 1]) {
        const j = end * (rows.length - 1),
          [dy, , , dz = 0, dx = 0] = rows[j],
          center = pos.length / 3;
        point(x + dx, y + dy, z + dz, 0.5, 0.5, tex);
        for (let i = 0; i < n; i++) {
          const k = start + j * (n + 1) + i;
          indices.push(center, k + 1 - end, k + end);
        }
      }
    }
    function plate(c, x, y, z, w, h, d, tex = paint, taper = 1, angle = 0) {
      if (angle) {
        pivot = V(x, y, z);
        rot = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), angle);
        x = y = z = 0;
      }
      const a = w * 0.5,
        b = h * 0.5,
        r = d * 0.5;
      loft(
        c,
        x,
        y,
        z,
        [
          [-b, a * 0.88 * taper, r * 0.85],
          [-b * 0.73, a * taper, r],
          [b * 0.73, a, r],
          [b, a * 0.86, r * 0.85],
        ],
        tex,
        8,
        0.27
      );
      rot = null;
    }
    function bulge(c, x, y, z, w, h, d, tex = paint, n = 10) {
      loft(
        c,
        x,
        y,
        z,
        [
          [-h, w * 0.04, d * 0.04],
          [-0.62 * h, w * 0.8, d * 0.8],
          [0, w, d],
          [h * 0.62, w * 0.8, d * 0.8],
          [h, w * 0.04, d * 0.04],
        ],
        tex,
        n,
        1
      );
    }
    function rod(c, a, b, r, t = r, tex = metal, n = 8) {
      const d = V(...b).sub(V(...a)),
        l = d.length();
      rot = new T.Quaternion().setFromUnitVectors(axisY, d.normalize());
      pivot = V(...a);
      loft(
        c,
        0,
        0,
        0,
        [
          [0, r],
          [l, t],
        ],
        tex,
        n,
        1
      );
      rot = null;
    }
    function arc(c, arr, r, tex = metal) {
      for (let j = 1; j < arr.length; j++) rod(c, arr[j - 1], arr[j], r, r, tex, 7);
    }
    // Sweep a tapered cross-section down a curved horn, mandible, cable
    // or scythe. Keep the frame continuous through vertical tangencies.
    function sweep(c, points, widths, tex = shell, steps = 7, n = 6, flat = 1) {
      col.set(c);
      const start = pos.length / 3,
        path = new T.CatmullRomCurve3(points.map((v) => V(...v)));
      const axis = path.getTangent(0),
        normal = V(1, 0, 0),
        binormal = V(),
        delta = V();
      if (Math.abs(axis.x) > 0.88) normal.set(0, 0, 1);
      for (let j = 0; j <= steps; j++) {
        const v = j / steps,
          p = path.getPoint(v),
          t = v * (widths.length - 1),
          lo = Math.min(widths.length - 2, Math.floor(t));
        const radius = widths[lo] + (t - lo) * (widths[lo + 1] - widths[lo]);
        path.getTangent(v, axis);
        binormal.crossVectors(axis, normal).normalize();
        normal.crossVectors(binormal, axis).normalize();
        for (let k = 0; k <= n; k++) {
          const u = k / n,
            a = 2 * PI * u,
            i = start + j * (n + 1) + k;
          delta
            .copy(p)
            .addScaledVector(normal, radius * cos(a))
            .addScaledVector(binormal, radius * flat * sin(a));
          point(delta.x, delta.y, delta.z, u, v, tex, 0.63 + 0.34 * v + 0.044 * cos(4 * PI * v));
          if (j < steps && k < n) indices.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1);
        }
      }
    }
    function fin(c, points, depth, tex = paint) {
      col.set(c);
      const st = pos.length / 3,
        n = points.length;
      for (let side = 0; side < 2; side++) {
        const m = st + side * n;
        points.forEach(([x, y, z], i) => {
          point(x, y, z + (side - 0.5) * depth, i / (n - 1), side, tex, 0.8 + (i * 0.2) / n);
          const a = st + i,
            b = st + ((i + 1) % n);
          if (!side) indices.push(a, b, b + n, b + n, a + n, a);
          if (i > 1) indices.push(m, m + i - side, m + i - 1 + side);
        });
      }
    }
    bone('base', null);
    function at(name) {
      const i = jointList.findIndex((b) => b.name === name);
      if (i < 0) throw Error('Gelenk fehlt: ' + name);
      use(i);
      return i;
    }
    function detachable(boneName, buildPlate) {
      const parent = joint,
        start = pos.length / 3,
        indexStart = indices.length;
      bone(boneName, parent);
      buildPlate();
      plates.push({
        boneName,
        start,
        count: pos.length / 3 - start,
        indexStart,
        indexCount: indices.length - indexStart,
      });
      use(parent);
    }
    build({ bone, use, at, detachable, loft, plate, bulge, rod, arc, fin, sweep });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4));
    const weights = new Float32Array(ids.length);
    for (let i = 0; i < ids.length; i += 4) weights[i] = 1;
    g.setAttribute('skinWeight', new T.BufferAttribute(weights, 4));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    library.set(key, { g, jointList, plates });
  }
  const { g, jointList, plates } = library.get(key),
    body = new T.SkinnedMesh(g, material()),
    joints = {};
  const bones = [];
  jointList.forEach(({ name, parent, x, y, z }) => {
    const b = new T.Bone();
    b.name = name;
    b.position.set(x, y, z);
    joints[name] = b;
    bones.push(b);
    (parent == null ? body : bones[parent]).add(b);
  });
  body.bind(new T.Skeleton(bones));
  body.boundingSphere = g.boundingSphere.clone();
  body.boundingSphere.radius *= 1.6;
  body.castShadow = true;
  body.receiveShadow = true;
  body.name = String(key);
  body.userData.joints = joints;
  body.userData.plates = plates;
  body.userData.rest = jointList;
  return body;
}

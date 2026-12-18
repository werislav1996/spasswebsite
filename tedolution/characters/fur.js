// NINTENTEDS · Nassfutter Studios. Retained just the tools for Ted’s head.
// UV space runs from nape to nose around the head, ventral to dorsal along v.
const T = THREE;
export const { abs, sin, cos, sqrt, exp, max, min, PI, hypot } = Math;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export function rng(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
export function grid(cols, rows, point, reverse = false) {
  const pos = [],
    uv = [],
    indices = [],
    colors = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const u = i / cols,
        v = j / rows;
      const [x, y, z, c = 1] = point(u, v);
      pos.push(x, y, z);
      uv.push(u, v);
      if (typeof c === 'number') colors.push(c, c, c);
      else colors.push(...c);
      const a = j * (cols + 1) + i,
        b = a + cols + 1;
      if (i < cols && j < rows)
        indices.push(...(reverse ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b]));
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
export function mesh(parent, g, m, x = 0, y = 0, z = 0, zone = '') {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  if (zone) o.userData.zone = zone;
  parent.add(o);
  return o;
}
export function curve(parent, points, thickness, mat) {
  const g = new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => V(...p))), 12, thickness, 5, false);
  return mesh(parent, g, mat);
}
export function createFur() {
  const canvas = document.createElement('canvas'),
    w = (canvas.width = 1024),
    h = (canvas.height = 512);
  const ctx = canvas.getContext('2d'),
    r = rng(529);
  ctx.fillStyle = '#707178';
  ctx.fillRect(0, 0, w, h);
  // Short guard hairs, brushed outwards over the cheekbone and back from the shoulder.
  for (let i = 0; i < 120000; i++) {
    const x = r() * w,
      y = r() * h,
      dx = (x - w / 2) / 125,
      dy = (y - 273) / 116;
    // Hair is vertical on the nasal bridge, radiates over both cheeks and
    // flows around the brow. Small coherent changes make neighbouring locks.
    const brow = Math.exp(-((dy + 0.3) ** 2 / 0.045 + (abs(dx) - 0.46) ** 2 / 0.077));
    const a =
      Math.atan2(dy * 1.64 - 0.35 * brow, dx * (1.18 + 0.77 * brow)) +
      0.19 * sin(x * 0.11 + sin(y * 0.071)) +
      0.098 * cos(y * 0.079 - x * 0.06) +
      (r() - 0.5) * 0.44;
    const l = (2.7 + r() * 6.5) * (1 - 0.45 * brow);
    ctx.strokeStyle = r() < 0.53 ? 'rgba(227,226,220,.24)' : 'rgba(26,27,38,.26)';
    ctx.lineWidth = 0.29 + r() * 0.65;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + 0.51 * l * cos(a + 0.13),
      y + 0.51 * l * sin(a + 0.13),
      x + l * cos(a),
      y + l * sin(a)
    );
    ctx.stroke();
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  const coat = new T.MeshStandardMaterial({
    map: tex,
    bumpMap: tex,
    bumpScale: 0.00071,
    vertexColors: true,
    roughness: 0.97,
    side: T.DoubleSide,
  });
  coat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float rim = pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight += vec3(.105,.106,.112)*rim;
      float grazing=1.-max(.0,dot(normal,normalize(vViewPosition)));
      outgoingLight+=vec3(.048,.053,.061)*grazing*grazing;
      outgoingLight *= .94 + .092*normal.y + .075*normal.z;
      #include <opaque_fragment>`
    );
  };
  return coat;
}
// Sparse tapered tips pick up rim light. Their roots share the underlying skin coordinates.
export function hairs(parent, source, count, len, seed) {
  const g = source.geometry,
    p = g.attributes.position,
    n = g.attributes.normal,
    c = g.attributes.color;
  const r = rng(seed),
    vert = [],
    color = [],
    indices = [],
    weights = [];
  for (let k = 0; k < count; k++) {
    const j = 3 * Math.floor((r() * g.index.count) / 3),
      ids = [0, 1, 2].map((o) => g.index.getX(j + o));
    const a = r(),
      b = (1 - a) * r(),
      w = [a, b, 1 - a - b],
      v = V(),
      normal = V(),
      col = V();
    ids.forEach((id, i) => {
      v.addScaledVector(V().fromBufferAttribute(p, id), w[i]);
      normal.addScaledVector(V().fromBufferAttribute(n, id), w[i]);
      col.addScaledVector(V().fromBufferAttribute(c, id), w[i]);
    });
    const ax = abs(v.x),
      front = clamp(v.z * 14),
      forehead = clamp((v.y - 0.016) * 16);
    const pad = front * exp(-(((ax - 0.042) / 0.043) ** 2 + ((v.y + 0.061) / 0.025) ** 2));
    const orbit = front * exp(-(((ax - 0.064) / 0.033) ** 2 + ((v.y - 0.01) / 0.025) ** 2));
    const d = len * (0.26 + 0.82 * r()) * (1 - 0.57 * orbit - 0.34 * pad + (0.42 * ax) / 0.18),
      side = V(r() - 0.5, r() - 0.5, r() - 0.5)
        .cross(normal)
        .normalize()
        .multiplyScalar(0.00019 + 0.00034 * r());
    const end = v.clone().addScaledVector(normal, d * (0.59 - 0.21 * forehead));
    end.x += d * ((0.76 * v.x) / 0.15 + 0.42 * Math.sign(v.x) * pad + (r() - 0.5) * 0.33);
    end.y += d * (-0.68 + 1.55 * forehead + 0.54 * pad + 0.17 * sin(v.x * 145) + (r() - 0.5) * 0.31);
    end.z -= d * (0.34 + 0.43 * forehead);
    vert.push(...v.clone().sub(side).toArray(), ...v.add(side).toArray(), ...end.toArray());
    const brightness = 0.062 + r() * 0.186;
    for (let m = 0; m < 3; m++) {
      const l = brightness * (m === 2 ? 1.32 : 1);
      color.push(col.x * l * 0.94, col.y * l * 0.97, col.z * l * 1.09);
      if (source.isSkinnedMesh) {
        const id = ids[0] * 4;
        indices.push(...g.attributes.skinIndex.array.slice(id, id + 4));
        weights.push(...g.attributes.skinWeight.array.slice(id, id + 4));
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(vert, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true });
  // Each fine tip shares the smooth surface orientation of its follicle.
  const hairNormals = geo.attributes.normal,
    hairPos = geo.attributes.position;
  for (let i = 0; i < hairPos.count; i += 3) {
    const a = V().fromBufferAttribute(hairPos, i);
    a.x *= 0.74;
    a.y -= 0.003;
    a.normalize();
    for (let j = 0; j < 3; j++) hairNormals.setXYZ(i + j, a.x, a.y, a.z);
  }
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal *= faceDirection;'
    );
  };
  if (!source.isSkinnedMesh) return mesh(parent, geo, mat);
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(indices, 4));
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
  const coat = new T.SkinnedMesh(geo, mat);
  parent.add(coat);
  coat.bind(source.skeleton, source.bindMatrix);
  coat.frustumCulled = false;
  return coat;
}

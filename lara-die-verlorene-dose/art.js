export const T = window.THREE,
  pi = Math.PI,
  gold = 0xe8af50,
  bronze = 0x87542c,
  ink = 0x163436,
  light = 0xffde80,
  jade = 0x28c4af;
export const geo = {
  box: new T.BoxGeometry(),
  round: new T.CylinderGeometry(0.5, 0.5, 1, 20),
  orb: new T.SphereGeometry(0.5, 14, 10),
  gem: new T.OctahedronGeometry(0.56),
  rock: new T.DodecahedronGeometry(0.57),
  cone: new T.CylinderGeometry(0.06, 0.5, 1, 8),
  ring: new T.TorusGeometry(0.46, 0.04, 6, 48),
  plane: new T.PlaneGeometry(),
  taper: new T.CylinderGeometry(0.5, 0.38, 1, 12),
};
const mats = new Map(),
  textures = new Map();
export function paint(key, w, h, draw) {
  if (textures.has(key)) return textures.get(key);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  textures.set(key, t);
  return t;
}
export function load(url) {
  if (!textures.has(url)) {
    const tex = new T.TextureLoader().load(url);
    tex.colorSpace = T.SRGBColorSpace;
    textures.set(url, tex);
  }
  return textures.get(url);
}
export function surface(key) {
  return paint(key, 512, 512, (c, w) => {
    c.fillStyle = '#e7e4d9';
    c.fillRect(0, 0, w, w);
    for (let j = 0; j < 30000; j++) {
      const r = Math.random() * 5;
      c.fillStyle = 'rgba(39,32,17,' + Math.random() * 0.095 + ')';
      c.fillRect(Math.random() * w, Math.random() * w, r, r * 0.72);
    }
    for (let i = 0; i < 4; i++)
      for (let j = -1; j < 4; j++) {
        const x = j * 128 + (key === 'wall' ? 64 * (i % 2) : 0),
          y = i * 128;
        c.strokeStyle = '#716a5e';
        c.lineWidth = 4;
        c.strokeRect(x, y, 128, 128);
        c.strokeStyle = '#fff7e6';
        c.lineWidth = 2;
        c.strokeRect(x + 3, y + 3, 122, 122);
        if (key === 'tile' && (j + i) % 2 === 0) {
          c.strokeStyle = '#a29980';
          c.strokeRect(x + 10, y + 10, 108, 108);
        }
        c.fillStyle = 'rgba(37,36,28,' + Math.random() * 0.15 + ')';
        c.fillRect(x + 3, y + 3, 122, 122);
        for (let a = 0; a < 4; a++) {
          c.beginPath();
          c.moveTo(x + Math.random() * 45, y);
          c.lineTo(x + Math.random() * 34, y + Math.random() * 32);
          c.lineTo(x + Math.random() * 39, y);
          c.fill();
        }
      }
  });
}
export function material(col, mode = '') {
  if (col?.isMaterial) return col;
  const key = col + mode;
  if (mats.has(key)) return mats.get(key);
  const C =
    mode === 'glow' ? T.MeshBasicMaterial : mode === 'metal' ? T.MeshStandardMaterial : T.MeshLambertMaterial;
  const mat = new C({
    color: col,
    ...(mode === 'glow' ? {} : { flatShading: true }),
    ...(mode === 'metal' ? { metalness: 0.48, roughness: 0.33 } : {}),
    ...(['wall', 'tile'].includes(mode) ? { map: surface(mode) } : {}),
  });
  mats.set(key, mat);
  return mat;
}
export function group(p, x = 0, y = 0, z = 0) {
  const a = new T.Group();
  p?.add(a);
  a.position.set(x, y, z);
  return a;
}
export function part(p, shape, c, x, y, z, w = 1, h = w, d = w, mode = '') {
  const m = new T.Mesh(typeof shape === 'string' ? geo[shape] : shape, material(c, mode));
  p.add(m);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.receiveShadow = true;
  m.castShadow = mode !== 'glow';
  return m;
}
export const box = (p, c, ...a) => part(p, 'box', c, ...a),
  orb = (p, c, ...a) => part(p, 'orb', c, ...a),
  cyl = (p, c, ...a) => part(p, 'round', c, ...a);
export const ring = (p, c, x, y, z, r, flat = false) => {
  const m = part(p, 'ring', c, x, y, z, r, r, r, 'metal');
  if (flat) m.rotation.x = pi / 2;
  return m;
};
export function glow(p, x, y, z, size, color, opacity = 0.65) {
  const map = paint('glow', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.23, '#ffffff77');
    g.addColorStop(1, '#fff0');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map,
      color,
      opacity,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    })
  );
  s.position.set(x, y, z);
  s.scale.setScalar(size);
  p.add(s);
  return s;
}
export function shadow(p, size) {
  const t = paint('shadow', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, '#000b');
    g.addColorStop(1, '#0000');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const m = part(
    p,
    'plane',
    new T.MeshBasicMaterial({ transparent: true, map: t, depthWrite: false }),
    0,
    0.018,
    0,
    size,
    size
  );
  m.rotation.x = -pi / 2;
  m.castShadow = false;
  return m;
}
export function face(p, name, w, h, z) {
  const tex = load('../assets/cast/' + name + '.webp');
  const b = new T.PlaneGeometry(w, h, 24, 24),
    a = b.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) / w,
      v = a.getY(i) / h;
    a.setZ(i, -w * (0.84 * u * u + 0.3 * v * v) + 0.017 * Math.exp(-90 * (u * u + (v + 0.15) ** 2)));
  }
  b.computeVertexNormals();
  return part(p, b, new T.MeshBasicMaterial({ map: tex, alphaTest: 0.48 }), 0, 0, z);
}
export function paw(p, x, y, z, s, col = gold) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  orb(g, col, 0, -0.13, 0, 0.62, 0.48, 0.14);
  for (let i = 0; i < 4; i++)
    orb(g, col, (i - 1.5) * 0.245, 0.13 + (i === 1 || i === 2 ? 0.14 : 0), 0, 0.19, 0.26, 0.1).rotation.z =
      (1.5 - i) * 0.32;
  return g;
}
export function idol(p, x, y, z, s = 1, c = 0x244747) {
  const r = group(p, x, y, z);
  r.scale.setScalar(s);
  cyl(r, bronze, 0, 0.075, 0, 2, 0.15, 1.75, 'metal');
  cyl(r, c, 0, 0.23, 0, 1.9, 0.24, 1.66, 'wall');
  part(r, 'cone', c, 0, 1.32, -0.17, 1.64, 2.28, 1.4);
  orb(r, c, 0, 1.25, -0.14, 1.2, 1.86, 1.12);
  for (const j of [-1, 1]) {
    orb(r, c, j * 0.47, 0.86, -0.29, 0.67, 1.09, 1.05);
    cyl(r, c, j * 0.31, 0.94, 0.39, 0.35, 1.28, 0.35);
    orb(r, c, j * 0.31, 0.45, 0.54, 0.46, 0.29, 0.65);
    cyl(r, gold, j * 0.31, 0.64, 0.39, 0.374, 0.09, 0.37, 'metal');
    part(r, 'cone', c, j * 0.46, 2.87, -0.02, 0.55, 0.86, 0.43).rotation.z = -j * 0.24;
    part(r, 'cone', bronze, j * 0.477, 2.95, 0.11, 0.33, 0.54, 0.15).rotation.z = -j * 0.24;
  }
  orb(r, c, 0, 2.44, 0, 1.53, 1.22, 1.26);
  for (const j of [-1, 1]) {
    const eye = orb(r, light, j * 0.284, 2.49, 0.572, 0.34, 0.135, 0.081, 'glow');
    eye.rotation.z = j * 0.23;
    orb(r, ink, j * 0.28, 2.49, 0.619, 0.045, 0.13, 0.028);
    orb(r, c, j * 0.139, 2.25, 0.542, 0.39, 0.3, 0.272);
    for (let i = 0; i < 3; i++)
      box(r, gold, j * 0.396, 2.22 - i * 0.06, 0.57, 0.365, 0.014, 0.022).rotation.z = j * (0.13 - i * 0.1);
  }
  part(r, 'gem', gold, 0, 2.34, 0.69, 0.19, 0.12, 0.12, 'metal');
  for (let i = 0; i < 4; i++)
    cyl(r, i === 1 ? jade : gold, 0, 1.97 - i * 0.092, 0, 1.21 - i * 0.072, 0.095, 1.16 - i * 0.03, 'metal');
  part(r, 'gem', gold, 0, 1.56, 0.582, 0.44, 0.55, 0.13, 'metal');
  part(r, 'gem', jade, 0, 1.56, 0.65, 0.22, 0.33, 0.08, 'glow');
  part(r, 'gem', gold, 0, 2.76, 0.55, 0.19, 0.32, 0.06, 'metal');
  return r;
}
function parchment() {
  return paint('chart', 512, 384, (c, w, h) => {
    c.fillStyle = '#f4d295';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#855828';
    c.lineWidth = 5;
    c.strokeRect(12, 12, w - 24, h - 24);
    c.lineWidth = 2;
    c.strokeRect(22, 22, w - 44, h - 44);
    for (let j = 0; j < 24; j++) {
      let x = 35 + j * 18,
        y = Math.sin(j * 1.3) * 38 + 105;
      c.beginPath();
      c.moveTo(x - 15, y + 29);
      c.lineTo(x, y - 10);
      c.lineTo(x + 18, y + 27);
      c.stroke();
    }
    c.strokeStyle = '#568f83';
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(0, 330);
    c.bezierCurveTo(220, 150, 165, 360, 512, 190);
    c.stroke();
    c.strokeStyle = '#9c301c';
    c.setLineDash([12, 10]);
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(60, 205);
    c.bezierCurveTo(250, 345, 205, 115, 414, 155);
    c.stroke();
    c.font = 'bold 90px Georgia';
    c.fillStyle = '#942817';
    c.fillText('×', 386, 186);
    c.fillStyle = '#553a23';
    c.font = '86px Georgia';
    c.fillText('✧', 60, 137);
    c.font = 'italic 28px Georgia';
    c.fillText('IX   •   Felis', 300, 320);
  });
}
export function model(kind) {
  const p = group(),
    g = group(p);
  const metal = (x, y, z, w, h, d) => box(g, gold, x, y, z, w, h, d, 'metal');
  if (kind === 'map' || kind === 'half' || kind === 'half2' || kind === 'relic3') {
    for (let j = 0; j < 3; j++) {
      const tex = parchment().clone();
      tex.repeat.x = 1 / 3;
      tex.offset.x = j / 3;
      tex.needsUpdate = true;
      const m = part(
        g,
        'plane',
        new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide }),
        (j - 1) * 0.41,
        0,
        0,
        0.45,
        0.94,
        1
      );
      m.rotation.y = j % 2 ? 0.4 : -0.4;
    }
    g.rotation.x = -0.23;
    g.rotation.z = 0.12;
    if (kind === 'half' || kind === 'half2') {
      g.children[kind === 'half' ? 2 : 0].visible = false;
      g.rotation.z = kind === 'half' ? 0.4 : -0.45;
    }
    if (kind === 'relic3')
      for (let j = 0; j < 4; j++)
        cyl(g, [0xde973e, 0x663921, 0x89a34a, 0xecaa55][j], 0, -0.31 + j * 0.135, 0.3, 0.68, 0.14, 0.68);
  } else if (kind === 'book' || kind === 'relic4') {
    box(g, 0xf2dba2, 0, 0, 0, 0.84, 1.06, 0.22);
    for (const z of [-0.15, 0.15]) box(g, 0x74361d, 0, 0, z, 0.91, 1.16, 0.08);
    box(g, 0x482517, -0.44, 0, 0, 0.1, 1.16, 0.38);
    paw(g, 0, 0, 0.214, 0.54);
    for (const j of [-1, 1]) {
      metal(0, j * 0.48, 0.201, 0.77, 0.023, 0.02);
      metal(j * 0.37, 0, 0.201, 0.023, 0.97, 0.02);
    }
  } else if (kind === 'compass') {
    cyl(g, gold, 0, 0, 0, 1.1, 0.18, 1.1, 'metal').rotation.x = pi / 2;
    cyl(g, ink, 0, 0, 0.1, 0.98, 0.025, 0.98).rotation.x = pi / 2;
    ring(g, gold, 0, 0.61, 0, 0.26);
    ring(g, gold, 0, 0, 0.14, 0.93);
    for (let j = 0; j < 16; j++) {
      let a = (pi * j) / 8;
      metal(0.38 * Math.sin(a), 0.38 * Math.cos(a), 0.155, 0.022, j % 4 ? 0.06 : 0.14, 0.02).rotation.z = -a;
    }
    for (const j of [-1, 1])
      part(
        g,
        'cone',
        j === 1 ? 0xe14b33 : 0xffe9ad,
        0.059 * j,
        0.139 * j,
        0.19,
        0.17,
        0.42,
        0.09
      ).rotation.z = -0.4 + (j < 0 ? pi : 0);
  } else if (kind === 'can' || kind === 'relic1') {
    cyl(g, 0xad6a14, 0, 0, 0, 0.91, 0.93, 0.91, 'metal');
    for (const j of [-1, 1]) {
      cyl(g, gold, 0, j * 0.31, 0, 0.92, 0.036, 0.92, 'metal');
    }
    cyl(g, light, 0, -0.45, 0, 0.985, 0.074, 0.985, 'metal');
    const lid = group(g, 0, 0.45, -0.48);
    lid.name = 'Lid';
    cyl(lid, light, 0, 0, 0.48, 0.985, 0.074, 0.985, 'metal');
    ring(lid, bronze, 0, 0.073, 0.48, 0.33, true);
    cyl(g, 0xffcb49, 0, 0.443, 0, 0.9, 0.014, 0.9, 'glow');
    paw(g, 0, 0, 0.46, 0.54, light);
    g.rotation.x = 0.28;
  } else if (kind === 'key') {
    ring(g, gold, 0, 0.33, 0, 0.51);
    ring(g, gold, 0, 0.33, 0, 0.38);
    metal(0, -0.236, 0, 0.117, 0.8, 0.11);
    metal(0.124, -0.46, 0, 0.28, 0.12, 0.115);
    metal(0.09, -0.61, 0, 0.2, 0.098, 0.12);
    g.rotation.z = -0.69;
  } else if (kind === 'gear' || kind === 'cog') {
    for (let j = 0; j < 12; j++) {
      let a = (j * pi) / 6;
      metal(0.48 * Math.sin(a), 0.48 * Math.cos(a), 0, 0.137, 0.215, 0.16).rotation.z = -a;
    }
    for (let j = 0; j < 3; j++) metal(0, 0, 0, 0.09, 0.8, 0.14).rotation.z = (j * pi) / 3;
    for (const r of [0.98, 0.85, 0.71, 0.31]) ring(g, gold, 0, 0, 0, r);
  } else if (kind === 'letter') {
    box(g, 0xfae1ad, 0, 0, 0, 1.25, 0.8, 0.06);
    for (const j of [-1, 1]) box(g, bronze, j * 0.31, 0.16, 0.035, 0.76, 0.028, 0.017).rotation.z = j * 0.62;
    cyl(g, 0x942822, 0, 0, 0.07, 0.3, 0.075, 0.3).rotation.x = pi / 2;
    paw(g, 0, 0, 0.122, 0.2);
  } else if (kind === 'small' || kind === 'big') {
    box(g, kind === 'small' ? 0x536747 : 0x9c3124, 0, 0, 0, 1.08, 0.76, 0.48);
    ring(g, ink, 0, 0.38, 0, 0.36);
    for (const j of [0, 1]) box(g, 0xfff7ce, 0, 0, 0.25, j ? 0.16 : 0.52, j ? 0.52 : 0.16, 0.04);
  } else if (kind === 'lamp') {
    cyl(g, ink, 0, -0.15, 0, 0.37, 0.9, 0.37);
    part(g, 'taper', gold, 0, 0.31, 0, 0.59, 0.38, 0.59, 'metal');
    cyl(g, light, 0, 0.51, 0, 0.49, 0.022, 0.49, 'glow');
    g.rotation.z = -0.67;
    g.rotation.x = 1.04;
  } else if (kind === 'hook') {
    for (let j = 0; j < 5; j++) ring(g, 0xa26331, 0, -0.1, j * 0.074, 0.85);
    metal(0.21, 0.19, 0.32, 0.075, 0.85, 0.08);
    ring(g, gold, 0.21, 0.58, 0.32, 0.28);
  } else if (kind === 'relic0') {
    metal(0, 0, 0, 1.15, 0.067, 0.07);
    for (let j = -2; j <= 1; j++) metal(0.178 * j, 0, 0, 0.05, 0.5, 0.07).rotation.z = 0.38;
    part(g, 'gem', gold, 0.5, 0, 0, 0.45, 0.46, 0.17, 'metal');
    orb(g, ink, 0.53, 0.074, 0.079, 0.064);
    for (let j of [-1, 1]) metal(-0.537, 0.09 * j, 0, 0.08, 0.32, 0.08).rotation.z = j * 0.7;
    g.rotation.z = 0.41;
  } else if (kind === 'relic2') {
    idol(g, 0, -0.58, 0, 0.37, 0xb77f35);
  } else {
    part(g, 'gem', jade, 0, 0, 0, 0.82, 1.14, 0.78, 'metal');
    ring(g, gold, 0, 0, 0, 1);
  }
  return p;
}
// Freeze scenery in local batches. Moving actors and interactive mechanisms stay separate.
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    sets = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const key = o.geometry.uuid + o.material.uuid;
    if (!sets.has(key)) sets.set(key, { geo: o.geometry, mat: o.material, arr: [] });
    sets.get(key).arr.push(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
  });
  root.clear();
  for (const { geo, mat, arr } of sets.values()) {
    const m = new T.InstancedMesh(geo, mat, arr.length);
    arr.forEach((a, i) => m.setMatrixAt(i, a));
    root.add(m);
    m.castShadow = !mat.isMeshBasicMaterial;
    m.receiveShadow = true;
  }
}
export function dispose(root) {
  const stable = new Set([...mats.values()]),
    base = new Set(Object.values(geo)),
    maps = new Set(textures.values());
  root.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    if (o.isLight) o.dispose?.();
    if (o.geometry && !base.has(o.geometry) && !o.isSprite) o.geometry.dispose();
    if (o.material && !stable.has(o.material)) {
      if (o.material.map && !maps.has(o.material.map)) o.material.map.dispose();
      o.material.dispose();
    }
  });
  root.removeFromParent();
}

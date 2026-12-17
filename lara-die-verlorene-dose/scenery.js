import {
  T,
  group,
  part,
  box,
  orb,
  cyl,
  ring,
  paw,
  batch,
  idol,
  gold,
  ink,
  bronze,
  jade,
  light,
  pi,
  glow,
  paint,
  material,
  geo,
} from './art.js';
export function pillar(r, x, y, z, s = 1, col = 0x55645b) {
  const p = group(r, x, y, z);
  p.scale.setScalar(s);
  for (const i of [0, 1, 2, 3, 4, 5]) cyl(p, col, 0, i + 1, 0, 1.29, 0.985, 1.29, 'wall');
  for (const a of [0, 6.28]) {
    box(p, col, 0, a + 0.25, 0, 1.86, 0.5, 1.86, 'wall');
    cyl(p, bronze, 0, a + 0.49, 0, 1.69, 0.13, 1.69);
    cyl(p, gold, 0, a + 0.61, 0, 1.51, 0.095, 1.51, 'metal');
  }
  for (const a of [1, 3.5, 5.92]) cyl(p, gold, 0, a, 0, 1.32, 0.055, 1.32, 'metal');
}
export function fire(r, x, y, z, s = 1) {
  const p = group(r, x, y, z);
  p.scale.setScalar(s);
  cyl(p, bronze, 0, 0.68, 0, 0.14, 1.36, 0.14);
  cyl(p, ink, 0, 0.12, 0, 0.43, 0.24, 0.43);
  part(p, 'taper', gold, 0, 1.29, 0, 0.46, 0.35, 0.46, 'metal');
  const f = group(p, 0, 1.4, 0);
  for (let j = 0; j < 5; j++)
    part(
      f,
      'cone',
      j % 2 ? 0xffd36a : 0xff6619,
      Math.sin(j * 5) * 0.1,
      0.22,
      Math.cos(j * 5) * 0.12,
      0.19,
      0.39 + j * 0.09,
      0.2,
      'glow'
    ).rotation.z = j * 0.09 - 0.23;
  orb(f, 0xffef87, 0, 0.19, 0, 0.29, 0.61, 0.27, 'glow');
  glow(p, 0, 1.69, 0, 3.8, 0xff7b1f, 0.78);
  return f;
}
export function liquid(r, w, d, x, y, z, color = 0x188e91) {
  const geo = new T.PlaneGeometry(w, d, Math.ceil(w * 2), Math.ceil(d * 2));
  geo.rotateX(-pi / 2);
  const m = new T.Mesh(
    geo,
    new T.MeshPhongMaterial({
      color,
      transparent: true,
      opacity: 0.61,
      shininess: 84,
      specular: 0xa4faf2,
      side: T.DoubleSide,
      depthWrite: false,
    })
  );
  m.position.set(x, y, z);
  r.add(m);
  return m;
}
export function ripple(m, t) {
  const a = m.geometry.attributes.position;
  for (let i = 0; i < a.count; i++)
    a.setY(
      i,
      0.056 * Math.sin(a.getX(i) * 2.5 + t * 2.7) + 0.041 * Math.sin(a.getZ(i) * 4 + t * 1.8 + i * 0.04)
    );
  a.needsUpdate = true;
  m.geometry.computeVertexNormals();
}
export function motes(parent, count, w, h, d) {
  const pos = [];
  for (let i = 0; i < count; i++)
    pos.push((Math.random() - 0.5) * w, Math.random() * h, (Math.random() - 0.5) * d);
  const b = new T.BufferGeometry();
  b.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  const m = new T.Points(
    b,
    new T.PointsMaterial({
      color: 0xffdf96,
      size: 0.035,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  parent.add(m);
  return m;
}
export function decorate(p, kind, s = 1, c = 0x526153) {
  p.scale.setScalar(s);
  switch (kind) {
    case 'cat':
      idol(p, 0, 0, 0, 1, c);
      break;
    case 'idol':
      idol(p, 0, 0, 0, 1, 0xd59939);
      break;
    case 'column':
      pillar(p, 0, 0, 0, 1, c);
      break;
    case 'shelf':
      box(p, 0x4e281d, 0, 1.55, 0, 4, 3.1, 0.7);
      for (let j = 0; j < 5; j++) {
        box(p, 0xbe834b, 0, 0.18 + j * 0.58, 0, 4.09, 0.088, 0.91);
        for (let i = 0; i < 21; i++) {
          const h = 0.29 + ((i * 3 + j) % 5) * 0.049;
          box(
            p,
            [0x8d3026, 0x395c4a, 0xba7733, 0x232e3a, 0x73422e][(i * 3 + j) % 5],
            i * 0.18 - 1.81,
            0.22 + h * 0.5 + j * 0.58,
            0.38,
            0.158,
            h,
            0.31
          );
        }
      }
      break;
    case 'rug':
      box(p, 0x82382c, 0, 0.013, 0, 5, 0.026, 11);
      for (const j of [-1, 1]) box(p, gold, j * 2.21, 0.03, 0, 0.1, 0.02, 10.5);
      break;
    case 'tree': {
      part(p, 'cone', 0x443321, 0, 3.35, 0, 0.92, 7, 0.88);
      for (let i = 0; i < 17; i++) {
        const g = group(p, 0, 4.6 + i * 0.09, 0);
        g.rotation.y = i * 2.4;
        part(g, 'rock', i % 2 ? 0x254e30 : 0x437535, 0, 0.2, 1.13, 1.24, 0.42, 4.3).rotation.x =
          i * 0.063 - 0.52;
      }
      break;
    }
    case 'vine':
      for (let j = 0; j < 31; j++)
        orb(p, 0x376134, 0.44 * Math.sin(j * 0.19), j * 0.29, 0.12 * Math.cos(j * 0.22), 0.16, 0.43, 0.15);
      break;
    case 'peak':
      part(p, 'cone', 0x596b75, 0, 2, 0, 6, 12, 6);
      part(p, 'cone', 0xe1f1ff, 0, 6, 0, 2.55, 4.39, 2.55);
      break;
    case 'pyramid':
      part(p, 'cone', 0xbb7c40, 0, 1.39, 0, 8, 6, 8);
      break;
    case 'falls':
      for (let j = 0; j < 12; j++)
        cyl(p, j % 2 ? 0x7cbacb : 0xc6ecea, (j % 3) * 0.19, 4, -2 + j * 0.38, 0.48, 8, 0.52);
      break;
    case 'tower':
      cyl(p, c, 0, 2, 0, 3, 6, 3, 'wall');
      for (let i = 0; i < 8; i++)
        box(p, c, 1.28 * Math.sin((i * pi) / 4), 5.27, 1.28 * Math.cos((i * pi) / 4), 0.66, 0.61, 0.67);
      break;
    case 'battlement':
      for (let i = -7; i < 8; i++) box(p, c, i * 2, 0.5, 0, 1, 1, 1);
      break;
    case 'crystal':
      part(p, 'gem', jade, 0, 1, 0, 0.95, 2, 0.95, 'glow');
      ring(p, gold, 0, 1, 0, 1.55);
      break;
    case 'arch':
    case 'ruin':
      for (const j of [-1, 1]) pillar(p, j * 2, 0, 0, 0.64, c);
      box(p, c, 0, 4.6, 0, 5.35, 0.75, 1, 'wall');
      paw(p, 0, 4.55, 0.55, 0.73);
      break;
    case 'hut':
      box(p, 0x643825, 0, 1.42, 0, 5, 2.84, 4, 'wall');
      part(p, 'cone', 0xe6f4ff, 0, 3.21, 0, 7, 2, 7);
      box(p, 0xf6be59, 0, 1.45, 2.03, 1.57, 1.35, 0.09, 'glow');
      break;
    case 'rail':
      for (let j = 0; j < 7; j++) {
        box(p, bronze, 0, 0.48, j - 3, 0.1, 1, 0.1);
        box(p, 0x815634, 0, 0.96 - 0.3 * Math.sin((pi * j) / 6), j - 3, 0.066, 0.087, 1.04);
      }
      break;
    case 'sofa':
      box(p, 0x36574a, 0, 0.44, 0, 4, 0.72, 1.5);
      box(p, 0x466959, 0, 0.9, -0.6, 4, 1.18, 0.4);
      for (const j of [-1, 1]) box(p, 0x36574a, j * 1.79, 0.72, 0, 0.43, 0.66, 1.51);
      break;
    case 'car':
      box(p, 0xa13c25, 0, 0.72, 0, 2.94, 0.77, 5);
      box(p, 0x304457, 0, 1.35, -0.47, 2.6, 0.87, 2.76);
      for (const j of [-1, 1]) {
        box(p, light, j, 0.81, 2.51, 0.68, 0.3, 0.06, 'glow');
        for (const k of [-1, 1])
          cyl(p, 0x212022, j * 1.42, 0.44, k * 1.51, 0.94, 0.29, 0.94).rotation.z = pi / 2;
      }
      break;
    case 'fridge':
      box(p, 0xd9e2d3, 0, 1.2, 0, 1.5, 2.4, 1.4);
      box(p, ink, 0, 1.72, 0.72, 1.5, 0.039, 0.044);
      box(p, bronze, -0.57, 1.14, 0.75, 0.072, 0.76, 0.123);
      break;
    case 'geode':
      for (let j = 0; j < 11; j++) {
        const m = group(p);
        m.rotation.y = j * 2.4;
        const h = 2.3 + 2.9 * Math.cos(j * 0.83) ** 2;
        part(
          m,
          'gem',
          [0x75cce4, 0x8481c4, 0x5d5aaf][j % 3],
          0,
          h * 0.4,
          0.55,
          0.89,
          h,
          1.25,
          'metal'
        ).rotation.x = 0.23 + 0.25 * Math.sin(j);
        part(m, 'rock', 0x383463, 0, 0.34, 0.93, 1.24, 0.95, 1.23);
      }
      part(p, 'gem', 0x95e8ff, 0, 1.8, 0, 1.18, 4.5, 1.18, 'glow');
      break;
    case 'obelisk':
      part(p, 'taper', 0x9c5226, 0, 2.8, 0, 1.28, 5.6, 1.28, 'wall').rotation.x = pi;
      for (const y of [0.18, 0.4, 4.78, 5.35]) cyl(p, gold, 0, y, 0, 1.37, 0.12, 1.37, 'metal');
      part(p, 'cone', gold, 0, 6, 0, 1.12, 1.18, 1.12, 'metal');
      for (let j = 0; j < 5; j++) paw(p, 0, 1.28 + 0.67 * j, 0.63, 0.46, light);
      break;
    case 'sarcophagus':
      for (const j of [0, 1, 2, 3, 4]) {
        const trim = j % 2 === 1;
        box(
          p,
          trim ? gold : 0x343a49,
          0,
          0.18 + 0.25 * j,
          0,
          trim ? 2.11 : 1.98,
          trim ? 0.11 : 0.37,
          trim ? 3.93 : 3.8,
          trim ? 'metal' : 'wall'
        );
      }
      paw(p, 0, 1.4, 0, 1.24, gold).rotation.x = -pi / 2;
      for (let j = 0; j < 7; j++) box(p, bronze, 0, 1.392, 1.45 - 0.48 * j, 1.77, 0.032, 0.06);
      break;
    case 'carton':
      box(p, 0xa1764b, 0, 0.12, 0, 1.32, 0.24, 1.12);
      for (const j of [-1, 1]) {
        box(p, 0xa06539, j * 0.66, 0.29, 0, 0.044, 0.58, 1.16);
        box(p, 0xc49059, 0, 0.29, j * 0.56, 1.33, 0.58, 0.04);
        box(p, 0xbd8548, j * 0.86, 0.68, 0, 0.49, 0.036, 1.1).rotation.z = j * 0.47;
      }
      paw(p, 0, 0.3, 0.59, 0.38, ink);
      break;
    case 'crate':
      box(p, 0x925b35, 0, 0.8, 0, 1.6, 1.6, 1.6);
      for (const j of [-1, 1]) box(p, 0xbd8753, 0, 0.8, 0.808, 2.1, 0.154, 0.055).rotation.z = (j * pi) / 4;
      break;
    case 'display':
      cyl(p, bronze, 0, 0.4, 0, 1.69, 0.8, 1.69);
      cyl(p, gold, 0, 0.84, 0, 1.78, 0.13, 1.78);
      break;
    case 'paw':
      cyl(p, gold, 0, 0.05, 0, 1.33, 0.1, 1.33);
      paw(p, 0, 0.12, 0, 0.9, ink).rotation.x = -pi / 2;
      break;
    case 'camp':
      part(p, 'cone', 0xb47332, 4, 1, 0, 4, 2.8, 4);
      break;
  }
}
export function sign(text, w = 3) {
  const map = paint('sign' + text, 512, 96, (c) => {
    c.fillStyle = '#182b28';
    c.fillRect(0, 0, 512, 96);
    c.strokeStyle = '#dca54c';
    c.lineWidth = 5;
    c.strokeRect(5, 5, 502, 86);
    c.font = 'bold 37px Georgia';
    c.textAlign = 'center';
    c.fillStyle = '#ffe9ac';
    c.fillText(text, 256, 61, 484);
  });
  return new T.Mesh(
    new T.PlaneGeometry(w, (w * 96) / 512),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide })
  );
}

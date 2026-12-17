'use strict';
(() => {
  const T = THREE,
    pi = Math.PI;
  const primitives = {
    box: new T.BoxGeometry(),
    orb: new T.SphereGeometry(0.5, 12, 8),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    cone: new T.ConeGeometry(0.5, 1, 8),
    gem: new T.OctahedronGeometry(0.5),
    rock: new T.DodecahedronGeometry(0.5),
    ring: new T.TorusGeometry(0.42, 0.08, 6, 18),
    roof: new T.ConeGeometry(0.71, 1, 4, 1, false, pi / 4),
    low: new T.IcosahedronGeometry(0.5),
    drum: new T.CylinderGeometry(0.5, 0.5, 1, 7),
  };
  // Bake instances of unit primitives into one vertex-painted mesh per articulation.
  function batch(low = false) {
    const xyz = [],
      norm = [],
      rgb = [],
      indices = [],
      o = new T.Object3D(),
      n = new T.Matrix3(),
      v = new T.Vector3(),
      color = new T.Color();
    function put(kind, c, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) {
      if (low) kind = { orb: 'low', rock: 'low', tube: 'drum' }[kind] || kind;
      const geo = primitives[kind],
        a = geo.attributes.position,
        b = geo.attributes.normal,
        start = xyz.length / 3;
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, rz);
      o.scale.set(w, h, d);
      o.updateMatrix();
      color.setHex(c);
      n.getNormalMatrix(o.matrix);
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(o.matrix);
        xyz.push(v.x, v.y, v.z);
        v.fromBufferAttribute(b, i).applyNormalMatrix(n);
        norm.push(v.x, v.y, v.z);
        const shade = 0.86 + 0.14 * clamp01(a.getY(i) + 0.5);
        rgb.push(color.r * shade, color.g * shade, color.b * shade);
      }
      if (geo.index) for (const i of geo.index.array) indices.push(start + i);
      else for (let i = 0; i < a.count; i++) indices.push(start + i);
    }
    function build() {
      const g = new T.BufferGeometry();
      for (const [key, arr] of [
        ['position', xyz],
        ['normal', norm],
        ['color', rgb],
      ])
        g.setAttribute(key, new T.Float32BufferAttribute(arr, 3));
      g.setIndex(indices);
      return g;
    }
    const api = { build, put };
    for (const k in primitives) api[k] = (...args) => put(k, ...args);
    return api;
  }
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const steel = 0x495063,
    ink = 0x161525,
    white = 0xfff4cd,
    gold = 0xffb125,
    red = 0xff2735,
    blue = 0x43edff,
    lime = 0xaddd25;
  function monster(id, low = false) {
    const b = batch(low),
      a = batch(low),
      kind = [0, 2, 4, 17][id - 18] ?? id;
    const { orb, box, tube, cone, ring } = b;
    let eyeY = 0.24,
      eyeZ = 0.73,
      space = 0.31,
      legs = true;
    const pair = (fn) => {
      fn(-1);
      fn(1);
    };
    switch (kind) {
      case 22:
        legs = false;
        eyeY = 0.51;
        eyeZ = 1.04;
        orb(0x72372a, 0, -0.03, -0.15, 1.96, 1.56, 2.48);
        box(0x984426, 0, 0.24, 0.64, 1.31, 1.32, 0.93);
        orb(0xd8907c, 0, -0.12, 1.17, 1.25, 0.59, 0.54);
        ring(gold, 0, -0.31, 1.44, 0.38, 0.41, 0.26);
        pair((s) => {
          cone(white, s * 0.81, 0.82, 0.66, 0.41, 1.27, 0.47, 0, 0, -s * 0.88);
          orb(ink, s * 0.26, -0.09, 1.4, 0.155);
          for (const k of [-1, 1]) a.box(ink, s * 0.51, -0.76, k * 0.63, 0.39, 0.82, 0.38);
        });
        break;
      case 23:
        eyeY = 0.69;
        eyeZ = 0.58;
        box(white, 0, 0.62, 0.23, 1.18, 0.78, 0.71);
        box(ink, 0, 0.43, 0.61, 0.96, 0.22, 0.09);
        tube(white, 0, -0.13, 0, 0.19, 1.63, 0.19);
        for (let j = 0; j < 4; j++) ring(white, 0, 0.16 - j * 0.22, 0, 1.42 - j * 0.14, 0.72, 0.61, pi / 2);
        pair((s) => {
          cone(white, s * 0.53, 1.06, 0.21, 0.29, 0.61, 0.21, 0, 0, -s * 0.47);
          a.box(white, s * 0.74, -0.14, 0.14, 0.17, 1.08, 0.19, 0.43, 0, -s * 0.32);
          a.cone(blue, s * 0.89, -0.51, 0.62, 0.19, 0.83, 0.2, 1.1);
        });
        break;
      case 24:
      case 26:
        eyeZ = 0.67;
        eyeY = 0.67;
        box(0x283069, 0, -0.12, 0, 1.51, 1.34, 1.02);
        b.rock(0x8cd8cc, 0, 0.67, 0.15, 1.59, 1.28, 1.17);
        box(ink, 0, 0.65, 0.56, 1.35, 0.47, 0.22);
        cone(gold, 0, -0.08, 0.56, 0.62, 0.59, 0.18, 0, 0, pi);
        pair((s) => {
          box(id === 26 ? gold : 0x3470dc, s * 0.86, 0.28, 0, 0.56, 0.57, 1.13);
          a.tube(steel, s * 0.86, -0.19, 0.52, 0.49, 1.49, 0.47, pi / 2);
          a.tube(blue, s * 0.86, -0.19, 1.24, 0.34, 0.12, 0.34, pi / 2);
          if (id === 26) box(red, s * 0.87, 0.79, -0.35, 0.18, 1.69, 0.32, 0, 0, -s * 0.59);
        });
        if (id === 26) tube(gold, 0, 1.17, 0.16, 1.49, 0.26, 1.25);
        break;
      case 25:
        eyeY = 0.45;
        eyeZ = 0.71;
        tube(0x294d72, 0, -0.16, 0, 1.43, 1.98, 1.37);
        for (let j = 0; j < 7; j++) tube(gold, 0, 0.97 - j * 0.31, 0, 1.52, 0.095, 1.46);
        box(gold, 0, 0.41, 0.51, 1.03, 0.91, 0.39);
        pair((s) => {
          cone(gold, s * 0.48, 1.15, 0, 0.59, 0.76, 0.52);
          box(0x25304a, s * 0.71, 0.21, 0, 0.49, 1.58, 1, 0, 0, s * 0.18);
          a.box(gold, s * 1.13, -0.08, 0.31, 0.14, 2.56, 0.13);
          a.gem(blue, s * 1.13, 1.26, 0.31, 0.59, 0.95, 0.59);
        });
        break;
      case 27:
        legs = false;
        eyeZ = 0;
        orb(0x62345b, 0, 0, 0, 3.36, 1.47, 2.54);
        ring(0xf25586, 0, 0.14, 0, 3.8, 3.23, 1.13, pi / 2);
        orb(0xff7343, 0, 0.32, 0.75, 1.42, 1.22, 1.28);
        orb(ink, 0, 0.38, 1.31, 0.29, 0.85, 0.24);
        for (let j = 0; j < 9; j++) {
          const angle = (j * 2 * pi) / 9;
          a.cone(0xb766be, Math.sin(angle) * 1.21, -0.6, Math.cos(angle), 0.41, 1.52, 0.41, pi + 0.3, angle, 0.2);
        }
        break;
      case 28:
        legs = false;
        eyeY = 0.23;
        eyeZ = 0.78;
        tube(0xa93055, 0, 0, 0, 1.64, 1.31, 1.64);
        tube(steel, 0, 0.65, 0, 1.79, 0.12, 1.79);
        tube(0x75bf47, 0, 0.69, 0, 1.33, 0.45, 1.41);
        for (let j = 0; j < 7; j++)
          a.cone(
            0x901942,
            Math.sin(j * 0.9) * 0.85,
            -0.56,
            Math.cos(j * 0.9) * 0.85,
            0.38,
            1.37,
            0.32,
            pi + 0.46,
            j * 0.9,
          );
        break;
      case 0:
        orb(0x76bd22, 0, 0, 0, 1.35, 2.52, 1.39);
        eyeY = 0.48;
        eyeZ = 0.58;
        for (let j = 0; j < 10 && !low; j++)
          orb(0xb6d42e, Math.sin(j * 4) * 0.55, 0.94 - j * 0.21, Math.cos(j * 4) * 0.53, 0.15);
        pair((s) => {
          a.orb(0x4d8a1c, s * 0.78, -0.22, 0, 0.34, 0.76, 0.38, 0, 0, s * 0.44);
          a.box(steel, s * 0.92, -0.19, 0.45, 0.32, 0.36, 0.9);
        });
        if (id === 18) {
          tube(gold, 0, 0.92, 0, 1.58, 0.31, 1.52);
          for (let j = -2; j <= 2; j++) cone(gold, j * 0.29, 1.2, 0.44, 0.33, 0.59, 0.3);
          orb(red, 0, 1, 0.76, 0.28);
        }
        break;
      case 1:
      case 6:
        legs = false;
        orb(kind === 1 ? 0x299acd : 0xeb4e3e, 0, 0, 0, 1.51, 1.32, 2.04);
        orb(white, 0, -0.28, 0.23, 1.4, 0.78, 1.55);
        eyeZ = 0.91;
        cone(0x153b75, 0, 0.73, -0.3, 0.25, 0.72, 0.78, -0.49);
        a.cone(gold, 0, 0, -1.15, 1.37, 0.84, 0.35, -pi / 2);
        pair((s) => {
          a.cone(0x245690, s * 0.96, 0, 0, 0.33, 0.99, 0.9, 0, 0, -s * 1.16);
          if (kind === 6) {
            tube(steel, s * 0.94, 0, 0, 0.49, 0.9, 0.49, pi / 2);
            a.box(blue, s * 0.94, 0.49, 0, 1.31, 0.08, 0.15);
          }
        });
        break;
      case 2:
      case 9:
        orb(0xef8f26, 0, 0.35, 0, 2.1, 1.12, 2);
        tube(0x8c371e, 0, -0.17, 0, 2.09, 0.35, 2.08);
        box(0xffd223, 0, 0.017, 0, 1.79, 0.09, 1.83, 0, 0.27);
        tube(0x86c922, 0, -0.36, 0, 2.13, 0.14, 2.1);
        orb(0xe97a27, 0, -0.52, 0, 2, 0.59, 2);
        eyeY = 0.39;
        eyeZ = 0.99;
        if (!low)
          for (let j = 0; j < 9; j++)
            orb(white, Math.sin(j * 3.8) * 0.65, 0.8 - (j % 3) * 0.05, Math.cos(j * 3.8) * 0.56, 0.15, 0.08, 0.09);
        pair((s) => a.orb(kind === 9 ? red : ink, s * 1.06, -0.19, 0.34, 0.52));
        if (id === 19)
          pair((s) => {
            a.box(steel, s * 1.26, 0, 0, 0.65, 0.95, 0.66);
            a.tube(ink, s * 1.26, 0.08, 0.59, 0.49, 1.3, 0.49, pi / 2);
          });
        break;
      case 3:
      case 15:
        tube(kind === 3 ? red : 0x555871, 0, 0, 0, 1.51, 1.68, 1.51);
        for (const h of [-0.79, -0.68, 0.64, 0.8]) tube(0xc7d0d1, 0, h, 0, 1.63, 0.09, 1.63);
        a.ring(gold, 0, 0.99, 0, 0.88, 0.66, 0.8, -0.62);
        box(ink, 0, 0.11, 0.64, 1.36, 0.76, 0.31);
        if (kind === 15)
          pair((s) => {
            box(0xb33326, s * 0.83, 0.24, 0, 0.6, 1.4, 1.25, 0, 0, s * 0.16);
            a.box(steel, s * 1.12, -0.18, 0.65, 0.62, 0.6, 1.55);
          });
        eyeZ = 0.82;
        break;
      case 4:
        legs = false;
        tube(0xb5255c, 0, 0, 0, 2, 0.99, 2);
        tube(steel, 0, -0.35, 0, 2.1, 0.44, 2.1);
        orb(0x8029ab, 0, 0.47, 0, 1.75, 1.15, 1.77);
        eyeZ = 0.88;
        eyeY = 0.35;
        tube(ink, 0, -0.26, 1.05, 0.68, 0.99, 0.68, pi / 2);
        a.ring(blue, 0, -0.26, 1.55, 0.8, 0.8, 0.6);
        pair((s) => a.box(gold, s * 0.8, -0.58, 0.69, 0.83, 0.17, 0.14, 0, s * 0.63));
        break;
      case 5:
        orb(white, 0, -0.2, 0, 1.68, 1.65, 1.45);
        orb(white, 0, 0.55, 0.21, 1.36, 1.19, 1.22);
        for (let j = 0; j < 3; j++) orb(red, 0, 1.12, 0.55 - 0.34 * j, 0.31, 0.57, 0.41);
        cone(gold, 0, 0.32, 1, 0.62, 0.87, 0.49, pi / 2);
        eyeY = 0.65;
        eyeZ = 0.78;
        pair((s) => a.orb(0xf3cf9c, s * 0.85, 0.04, -0.1, 0.4, 1.68, 0.9, 0, 0, s * 1.08));
        break;
      case 7:
      case 17:
        b.rock(kind === 7 ? 0x66ae65 : 0x912949, 0, 0.26, 0, 2.11, 1.79, 1.97);
        box(ink, 0, 0.27, 0.89, 1.55, 0.52, 0.39);
        eyeZ = 1.08;
        legs = false;
        pair((s) => {
          for (const k of [-1, 1]) {
            a.box(steel, s * 1.13, 0, k * 0.72, 1.48, 0.32, 0.38, 0, k * s * -0.28, s * 0.37);
            a.cone(ink, s * 1.84, -0.41, k * 0.99, 0.53, 1.68, 0.53, 0, 0, pi + s * 0.35);
            a.orb(gold, s * 1.67, 0.21, k * 0.93, 0.52);
          }
          tube(steel, s * 0.66, 0.75, 0.55, 0.49, 1.52, 0.5, pi / 2);
          tube(red, s * 0.66, 0.75, 1.34, 0.32, 0.1, 0.32, pi / 2);
        });
        break;
      case 8:
        orb(0x7d45b4, 0, -0.11, -0.24, 1.44, 1.24, 2.1);
        box(0xae68e2, 0, 0.28, 0.54, 1.51, 1.21, 1.1);
        pair((s) => a.cone(0x63308e, s * 0.52, 1, 0.41, 0.69, 0.89, 0.53, 0, 0, -s * 0.26));
        orb(ink, 0, 0.06, 1.18, 0.64, 0.4, 0.52);
        eyeY = 0.5;
        eyeZ = 1.12;
        break;
      case 10:
        legs = false;
        tube(ink, 0, 0, 0, 2.01, 1.51, 2.01, 0, 0, pi / 2);
        pair((s) => tube(gold, s * 0.78, 0, 0, 1.61, 0.12, 1.61, 0, 0, pi / 2));
        for (let j = 0; j < 9; j++)
          a.box(steel, 0, Math.sin(j * 0.698) * 0.96, Math.cos(j * 0.698) * 0.96, 1.62, 0.16, 0.28, -j * 0.698);
        eyeZ = 1;
        break;
      case 11:
        legs = false;
        b.rock(0x14a496, 0, 0, 0, 1.94, 1.41, 2.17);
        eyeZ = 0.89;
        pair((s) => {
          for (let j = -1; j <= 1; j++)
            a.box(0x282044, s * 1, -0.44, j * 0.69, 1.33, 0.19, 0.21, 0, j * s * -0.42, -s * 0.63);
          cone(0xfdb840, s * 0.47, -0.24, 1, 0.31, 0.97, 0.34, 1.21, 0, -s * 0.39);
        });
        break;
      case 12:
      case 16:
        cone(kind === 12 ? 0x622ab2 : 0x16394d, 0, -0.1, 0, 1.97, 2.57, 1.7);
        b.rock(ink, 0, 0.46, 0.16, 1.43, 1.16, 1.27);
        eyeY = 0.48;
        eyeZ = 0.72;
        pair((s) => {
          a.orb(kind === 12 ? 0xe75eff : 0x34ffad, s * 0.98, 0.18, 0.44, 0.43);
          if (kind === 16) cone(gold, s * 0.66, 0.95, 0, 0.39, 0.99, 0.41, 0, 0, -s * 0.4);
        });
        if (kind === 16) a.ring(blue, 0, 0.62, -0.41, 2.39, 2.39, 1);
        legs = false;
        break;
      case 13:
        orb(0xf6e8d0, 0, 0, 0, 1.83);
        orb(red, 0, 0, 0.73, 1.21, 0.99, 0.54);
        orb(ink, 0, 0, 0.98, 0.44);
        a.ring(0xa34ce6, 0, 0, 0, 2.75, 2.75, 1.16, 0.4);
        legs = false;
        eyeZ = 0;
        break;
      case 14:
        legs = false;
        orb(0x48eeff, 0, 0.18, 0, 1.24, 1.19, 1.24);
        orb(steel, 0, -0.12, 0, 2.64, 0.68, 2.64);
        for (let j = 0; j < 9; j++) a.orb(red, Math.sin(j * 0.698) * 1.15, -0.17, Math.cos(j * 0.698) * 1.15, 0.21);
        eyeZ = 0.57;
        eyeY = 0.35;
        space = 0.19;
        break;
    }
    if (eyeZ)
      pair((s) => {
        orb([3, 7, 15, 17].includes(kind) ? red : white, s * space, eyeY, eyeZ, 0.46, 0.45, 0.23);
        if (!low) {
          orb(ink, s * space, eyeY, eyeZ + 0.105, 0.16, 0.24, 0.08);
          box(ink, s * space, eyeY + 0.19, eyeZ + 0.092, 0.6, 0.123, 0.13, 0, 0, s * 0.32);
        }
      });
    if (legs)
      pair((s) => {
        a.box(ink, s * 0.4, -0.81, 0, 0.24, 0.62, 0.29);
        a.orb(0x432730, s * 0.43, -1.1, 0.15, 0.59, 0.32, 0.84);
      });
    if (ST.types[id].boss) {
      const t = ST.types[id],
        wy = (t.weak - t.y) / (id === 18 ? t.y * 0.83 : id === 20 ? 5 : id === 21 ? t.y * 0.82 : t.r);
      const scale = id === 25 || id === 26 ? 0.68 : 1;
      const front = id === 25 || id === 26 ? 0.78 : id === 20 ? 1.6 : id === 27 ? 1.43 : 1.15;
      ring(gold, 0, wy, front, 0.81 * scale, 0.81 * scale, 0.64 * scale);
      orb(red, 0, wy, front + 0.03, 0.6 * scale, 0.6 * scale, 0.22);
      orb(white, 0, wy, front + 0.15, 0.25 * scale);
    }
    return [b.build(), a.build()];
  }
  Object.assign(ST, { batch, monster });
})();

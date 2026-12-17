import {
  T,
  part,
  group,
  box,
  cyl,
  ring,
  orb,
  glow,
  paw,
  model,
  idol,
  batch,
  pi,
  ink,
  gold,
  light,
  bronze,
} from './art.js';
import { decorate, pillar, sign } from './scenery.js';
import { pattern } from './puzzles.js';
import { glyphs } from './expedition.js';

const colors = [0xa4eb95, 0x61ebef, 0xffbd74, 0xa593ff, 0xffa444, 0x84d7ff];
function wheel(r, x, y, z, size, color) {
  const disk = group(r, x, y, z);
  for (const s of [0.73, 0.94, 1]) ring(disk, s === 1 ? bronze : gold, 0, 0, 0, size * s);
  for (let j = 0; j < 24; j++) {
    const a = (j * pi) / 12;
    part(
      disk,
      'gem',
      j % 3 ? gold : color,
      Math.sin(a) * size * 0.42,
      Math.cos(a) * size * 0.42,
      0.03,
      size * 0.025,
      size * (j % 3 ? 0.055 : 0.14),
      0.11,
      j % 3 ? 'metal' : 'glow'
    ).rotation.z = -a;
  }
  return disk;
}
function bell(r, x, y, z, s) {
  const b = group(r, x, y, z);
  b.scale.setScalar(s);
  cyl(b, ink, 0, 1.1, 0, 0.075, 2.2, 0.075);
  part(b, 'taper', bronze, 0, 0, 0, 0.85, 0.92, 0.85, 'metal').rotation.x = pi;
  for (const d of [-0.43, -0.32, 0.29])
    cyl(b, gold, 0, d, 0, d < 0 ? 1 : 0.79, 0.06, d < 0 ? 1 : 0.79, 'metal');
  orb(b, light, 0, -0.49, 0, 0.24);
  paw(b, 0, 0, 0.39, 0.41);
  return b;
}
export function hangingBell(r, n) {
  return bell(r, 0, 0.53, 0, 1.18 - n * 0.18);
}
function canopy(r, x, z, y, s) {
  for (let j = 0; j < 13; j++) {
    const leaf = group(r, x, y, z);
    leaf.rotation.y = j * 2.4;
    part(
      leaf,
      'rock',
      [0x123e36, 0x295a34, 0x58823e][j % 3],
      0,
      0,
      s * 0.59,
      s * 0.41,
      0.22,
      s * 1.56
    ).rotation.x = 0.58 * Math.sin(j * 0.37);
  }
}
function court(l, section, c, accent) {
  const id = l.id;
  for (const q of l.locks) {
    const r = section(q.start + 12),
      z = -q.end;
    // A broken barrel vault over the full height of the yard.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const at = z + 3 + j * 5;
        const width = 9 + 2.3 * Math.cos(j + id);
        box(r, c, side * (18 - width / 2), 11.1, at, width, 0.7, 4.95, 'wall');
        box(r, bronze, side * (18 - width), 10.72, at, 0.34, 0.29, 4.9);
        box(r, c, side * 17.68, 7.4, at, 1.3, 6.3, 1.48, 'wall');
        box(r, gold, side * 17.4, 8.7, at, 1.91, 0.11, 1.94);
        if (id === 9) {
          canopy(r, side * 13, at, 9.7, 3.8);
          decorate(group(r, side * (17 - width), 2.3 + Math.sin(j), at), 'vine', 1.1);
          if (j % 2 === 1) canopy(r, side * 16.7, at, 0.18, 1.65);
        }
        if (id === 10) {
          for (let a = 0; a < 3; a++) box(r, 0x428c91, side * 17.8, 1.3 + a * 0.31, at, 0.28, 0.08, 4.95);
          decorate(group(r, side * 16, 6.4, at), 'arch', 0.84, c);
        }
        if (id === 11) {
          box(r, 0x6e1920, side * 14.8, 7.4, at, 1.8, 5.6, 0.065);
          paw(r, side * 14.8, 6.3, at + 0.075, 1.37);
          bell(r, side * 10, 7.9, at, 1.44);
        }
        if (id === 12) {
          for (let a = 0; a < 4; a++) {
            const h = 2.5 + 3 * Math.abs(Math.cos(j * 3 + a));
            part(
              r,
              'gem',
              a % 2 ? 0x7674d5 : 0x75ddea,
              side * (10 + a * 1.75),
              10.4,
              at,
              1.35,
              h,
              1.3,
              'glow'
            ).rotation.z = 0.48 * Math.sin(j + a);
            part(r, 'rock', 0x2b3151, side * (11 + a * 1.7), 10.96, at, 4, 3.1, 5.6);
          }
        }
        if (id === 13) {
          for (let a = 0; a < 5; a++)
            box(r, a === 4 ? bronze : c, side * (17.5 - a * 0.95), 5.7 + a, at, 1.25, 1, 4.92, 'wall');
          part(r, 'cone', gold, side * 13, 10.2, at, 0.94, 2.6, 0.94, 'metal');
        }
        if (id === 14) {
          const m = group(r, side * 17.4, 7.2, at);
          m.rotation.y = (-side * pi) / 2;
          wheel(m, 0, 0, 0.82, 4, accent);
          paw(m, 0, 0, 0.98, 2.1, gold);
        }
      }
      for (let j = 0; j < 3; j++) pillar(r, side * (9.8 + j * 2.9), 0, z + 0.29, 1.55, c);
    }
    const w = wheel(r, q.gx, 7.48, z + 0.77, 5.14, accent);
    paw(w, 0, 0, 0.1, 2.65, accent);
    if (id === 9) canopy(r, q.gx, z + 0.75, 10.9, 4.1);
    if (id === 10)
      for (let j = 0; j < 5; j++)
        decorate(group(r, -12 + j * 6, 11.9, z - 1.6), 'tower', 1 + 0.4 * (j % 2), c);
    if (id === 11) bell(r, q.gx, 11.5, z, 2.74);
    if (id === 12) part(r, 'gem', accent, q.gx, 11, z, 4, 9, 4, 'glow');
    if (id === 13)
      for (let j = 0; j < 8; j++) box(r, c, 0, 11.5 + j * 0.84, z, 31 - 3.6 * j, 0.87, 19 - j * 2, 'wall');
    if (id === 14) idol(r, q.gx, 10, z, 2.3, bronze);
    const at = -q.start - 4.4;
    const disk = wheel(r, 0, 0.035, at, 6.4, accent);
    disk.rotation.x = -pi / 2;
    disk.scale.z = 0.16;
    paw(disk, 0, 0, 0.1, 2.8, bronze);
  }
}
// Each court has a different silhouette and a visible landmark on the return journey.
function approach(l, section, scene, c, tint) {
  const r = section(16);
  function runners(x, z, w, d, col) {
    box(r, col, x, 0.026, -z, w, 0.046, d);
    for (const side of [-1, 1]) {
      for (const off of [0.12, 0.23]) box(r, gold, x + side * (w / 2 - off), 0.052, -z, 0.038, 0.02, d);
      for (let j = 0; j < d; j++)
        box(
          r,
          bronze,
          x + side * (w / 2 - 0.38),
          0.055,
          -z - d / 2 + 0.5 + j,
          0.145,
          0.021,
          0.145
        ).rotation.y = pi / 4;
    }
  }
  for (const b of l.walls)
    if (b.type === 'floor' && b.top > 2.5 && b.d >= 3) {
      const base = section(b.z);
      for (const h of [0.2, b.top - 0.32])
        box(base, bronze, b.x, h, -b.z, b.w + 0.08, 0.16, b.d + 0.08, 'metal');
      for (const j of [-1, 1])
        for (const k of [-1, 1]) {
          box(
            base,
            c,
            b.x + j * (b.w / 2 - 0.15),
            b.top / 2,
            -b.z + k * (b.d / 2 - 0.15),
            0.37,
            b.top,
            0.37,
            'wall'
          );
        }
    }
  const id = l.id;
  if (id === 9) {
    // A broken root arch leading into the western chapel.
    for (let k = 0; k < 18; k++) {
      const a = (k / 17) * pi;
      const x = -8.5 - 0.5 * Math.cos(a),
        z = -15.5 + Math.cos(a) * 4.5,
        y = 1.54 + Math.sin(a) * 7.78;
      part(r, 'rock', k % 2 ? 0x453023 : 0x624a2f, x, y, z, 2.2, 2.15, 2.2).rotation.x = k;
      canopy(r, x, z, y + 0.7, 1.6);
      if (k % 4 === 0 && y > 3) decorate(group(r, x, y - 3, z), 'vine', 0.48);
    }
    for (let j = 0; j < 21; j++) {
      canopy(r, -16.86, -2 - 1.34 * j, 0.1, 0.46 + (j % 4) * 0.2);
      if (j % 3 === 0) canopy(r, 10.7, -7.5 - 0.77 * j, 0.07, 0.94);
    }
  }
  if (id === 10) {
    for (const j of [-1, 1]) {
      for (const x of [2.35, 7.68]) {
        pillar(r, j * x, -3.82, -14, 1.02, c);
      }
      box(r, c, j * 5, 2.89, -14, 6.74, 0.43, 1.37, 'wall');
      paw(r, j * 5, 1.68, -13.64, 1.36, gold);
      for (let a = 0; a < 4; a++) box(r, bronze, j * (2.5 + a * 1.65), 3.31, -14, 0.91, 0.53, 0.85);
    }
  }
  if (id === 11) {
    runners(0, 15, 4.6, 18, 0x711e26);
    for (const z of [10, 16, 22]) {
      box(r, 0x472526, 0, 8.8, -z, 10, 0.55, 1);
      box(r, gold, 0, 8.42, -z, 9.35, 0.12, 0.82);
      bell(r, 0, 5.4, -z, 1.49);
    }
  }
  if (id === 12) {
    for (const [x, z] of [
      [-9, 11],
      [-5, 18],
      [-12, 20],
      [5, 37],
      [-8, 36],
    ]) {
      glow(scene, x, 2.4, -z, 7, 0x65adff, 0.41);
      for (let j = 0; j < 19; j++) {
        const a = 2.4 * j;
        part(
          section(z),
          'rock',
          j % 2 ? 0x25375a : 0x515a81,
          x + 1.85 * Math.sin(a),
          0.09,
          -z + 1.74 * Math.cos(a),
          0.23 + (j % 5) * 0.09,
          0.17,
          0.76
        );
      }
    }
  }
  if (id === 13) {
    const sun = wheel(r, 0, 10.74, -18.5, 8.45, light);
    cyl(sun, 0x241833, 0, 0, 0, 6.52, 0.37, 6.52).rotation.x = pi / 2;
    ring(sun, light, 0, 0, 0.22, 7.2);
    glow(scene, 0, 10.74, -18.94, 17, 0xff8f24, 0.82);
    for (const j of [-1, 1])
      for (let a = 0; a < 6; a++) {
        const h = 0.48 + 0.35 * Math.cos(a * 3.1);
        part(r, 'rock', 0xbd834a, 17.65 * j, 0.07, -6 - a * 4, 3.3, h, 5.4);
      }
  }
  if (id === 14) {
    runners(0.5, 15, 3.65, 18, 0x182335);
    for (const x of [-3, 4])
      for (const z of [12, 19]) {
        const arch = group(r, x, 5.44, -z);
        for (let j = 0; j < 3; j++) ring(arch, j % 2 ? tint : gold, 0, j * 0.55, 0, 2.36 - j * 0.38, true);
        part(arch, 'gem', tint, 0, 0, 0, 0.36, 2.49, 0.36, 'glow');
        glow(scene, x, 5, -z, 5.44, tint, 0.52);
      }
  }
}
function shaft(scene, x, z, tint) {
  const mat = new T.MeshBasicMaterial({
    color: tint,
    blending: T.AdditiveBlending,
    transparent: true,
    opacity: 0.036,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const mesh = part(scene, 'cone', mat, x, 5.7, z, 3.9, 13.6, 3.9);
  mesh.rotation.z = -0.33;
  mesh.rotation.x = 0.13;
  mesh.castShadow = false;
  glow(scene, x + 1.76, 10.9, z, 5, tint, 0.4);
  return mesh;
}
export function temple(l, section, scene, c) {
  if (!l.id) return () => {};
  const tint = colors[l.id - 9] || 0xffd28a;
  if (l.id >= 9) {
    court(l, section, c, tint);
    approach(l, section, scene, c, tint);
  }
  const shafts = [],
    falls = [],
    rubble = [];
  for (const q of l.locks) {
    const r = section(q.end - 9);
    shafts.push(shaft(scene, q.gx - 2.4, 9 - q.end, tint));
    if (q.kind === 'symbols' || q.kind === 'bells') {
      const text =
        q.kind === 'bells'
          ? 'Tief   ·   Hoch   ·   Mittel'
          : pattern(q.n)
              .map((n) => glyphs[n])
              .join('     ');
      const plate = sign(text, 5.8);
      plate.position.set(q.gx, 5.96, -q.end + 0.97);
      scene.add(plate);
    }
    if (l.id < 9) {
      for (let j of [-1, 1]) {
        for (let a = 0; a < 4; a++) {
          const x = j * (10 + a * 1.29);
          box(r, c, x, 8.4, -q.end + 3.5, 1.31, 0.57, 6.5 + Math.sin(a + l.id), 'wall');
        }
      }
    }
  }
  if (l.id === 9) for (const x of [-16.9, 16.9]) decorate(group(section(11), x, 0, -11), 'falls');
  for (const o of [
    ...l.props.filter((o) => o.kind === 'falls'),
    ...(l.id === 9
      ? [
          { x: 16.9, y: 0, z: 11 },
          { x: -16.9, y: 0, z: 11 },
        ]
      : []),
  ]) {
    const spray = group(scene, o.x, o.y, -o.z);
    for (let j = 0; j < 26; j++)
      orb(spray, 0xc0f2f2, Math.cos(j) * 0.49, 0, Math.sin(j * 7) * 2.1, 0.08, 0.54, 0.08, 'glow');
    falls.push(spray);
    glow(scene, o.x, 0.28, -o.z, 4.5, 0xafedee, 0.41);
  }
  if (l.id >= 9)
    for (let j = 0; j < 26; j++) {
      const x = (j % 2 ? 1 : -1) * (4.55 + 2.6 * Math.sin(j * 7) ** 2);
      const rock = part(scene, 'rock', c, x, 8, -90 - j * 0.72, 1.44, 1.8, 2.1, 'wall');
      rubble.push(rock);
    }
  const z = l.id >= 9 ? -112.5 : l.id === 8 ? -99 : -77.3;
  const shrine = group(scene, 0, 4.4, z);
  const halo = wheel(shrine, 0, 0, 0, 6.7, tint);
  batch(halo);
  const heart = part(shrine, 'gem', tint, 0, 0, 0, 1.13, 2.1, 1.13, 'glow');
  const aura = glow(shrine, 0, 0, 0, 7.1, tint, 0.42);
  const reveal = group(shrine, 0, -2, 0.53);
  if (l.id >= 9) {
    const kind = ['relic2', 'hook', 'can', 'seal', 'gear', 'key'][l.id - 9];
    const m = model(kind);
    m.scale.setScalar(1.83);
    reveal.add(m);
    if (l.id === 11) bell(reveal, 0, 1.38, 0, 0.74);
  }
  const petals = group(shrine);
  for (let j = 0; j < 18; j++) {
    const a = (j * 2 * pi) / 18;
    const p = part(
      petals,
      'gem',
      j % 2 ? tint : light,
      Math.sin(a) * 2.1,
      Math.cos(a) * 2.1,
      0.4,
      0.21,
      0.54,
      0.3,
      'glow'
    );
    p.rotation.z = -a;
  }
  batch(petals);
  return (g, t) => {
    const end = g.film?.startsWith('end'),
      u = end ? Math.min(1, g.elapsed * 0.44) : 0;
    for (const [j, m] of shafts.entries()) m.material.opacity = 0.036 + 0.012 * Math.sin(t + j);
    for (const spray of falls)
      spray.children.forEach((a, j) => (a.position.y = 8 - ((t * 7.4 + j * 1.43) % 8)));
    for (const [j, m] of rubble.entries()) {
      const k = Math.max(0, (g.s.surge || 0) - 0.5 - j * 0.31);
      m.position.y = 8 - k * k * 5;
      m.rotation.z = k * (j % 2 ? 1 : -1);
      m.visible = k < 2;
    }
    shrine.visible = g.film !== 'end14' || g.elapsed < 3.05;
    reveal.visible = !!end;
    reveal.position.y = -3 + u * 3.15;
    reveal.rotation.y = t * 1.7;
    reveal.scale.setScalar(0.2 + u);
    halo.rotation.z = t * 0.05 + u * 1.15;
    heart.rotation.y = t * 0.81;
    heart.position.y = Math.sin(t) * 0.24 + u;
    petals.rotation.z = -t * 0.11 - u * 1.95;
    petals.scale.setScalar(0.8 + u * 1.66);
    aura.material.opacity = 0.42 + 0.4 * u;
    aura.scale.setScalar(7.1 + u * 7);
  };
}

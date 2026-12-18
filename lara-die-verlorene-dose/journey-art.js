// Regional architecture and terrain. One small set of meshes is shared by the
// dressing of a site. Collidable floor outlines and ramp gradients come from l.
import {
  T,
  group,
  part,
  box,
  cyl,
  ring,
  orb,
  paw,
  batch,
  light,
  bronze,
  gold,
  ink,
  jade,
  pi,
  glow,
  paint,
} from './art.js';
import { decorate, pillar, sign } from './scenery.js';
import { shrineArt } from './shrine-art.js';
const timber = 0x70442e,
  iron = 0x293c42,
  rope = 0xceb487,
  moss = 0x3b6445;
function texture(id, kind) {
  const t = paint('bedrock-' + kind, 256, 256, (ctx, w, h) => {
    let v = 123456;
    const rand = () => (v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296;
    ctx.fillStyle = '#eee8db';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6200; i++) {
      ctx.fillStyle = i % 2 ? '#66513516' : '#fffaf21f';
      ctx.fillRect(rand() * w, rand() * h, rand() * (kind === 'planks' ? 36 : 7), rand() * 2);
    }
    if (kind === 'planks')
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = '#27180d9c';
        ctx.fillRect(0, 32 * i, w, 2);
        for (let j = 0; j < 2; j++) ctx.fillRect(10 + 228 * j, 32 * i + 11, 3, 3);
      }
  });
  return new T.MeshLambertMaterial({ map: t, color: id });
}
export function journeyArt(root, l) {
  const { id } = l,
    r = group(root),
    scene = root.parent;
  let seed = id * 2173;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const stone = l.meta[5],
    sand = id === 5 || id === 13,
    green = id === 3 || id === 9,
    sea = id === 7 || id === 10;
  const cliff = sand ? 0xa26842 : green ? 0x43554b : id === 2 ? 0x738597 : sea ? 0x4c636b : 0x534944;
  const ground = texture(id === 2 ? 0xc4d3d9 : green ? 0x889872 : sand ? 0xe2ba7e : stone, 'grit');
  const boards = texture(0xb67948, 'planks');
  const updates = [];
  const beam = (p, a, b, w, col = rope) => {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a)),
      mid = new T.Vector3(...a).addScaledVector(dir, 0.5);
    const m = cyl(p, col, mid.x, mid.y, mid.z, w, dir.length, w);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    return m;
  };
  const rock = (x, y, z, w, h, d, c = cliff) => {
    const m = part(r, 'rock', c, x, y, z, w, h, d);
    m.rotation.set(random() * 0.3, random() * pi, random() * 0.25);
    return m;
  };
  const smallLight = (x, y, z, color = 0xffbc64, s = 1) => {
    glow(root, x, y, z, 2 * s, color, 0.62);
    orb(r, color, x, y, z, 0.2 * s, 0.31 * s, 0.2 * s, 'glow');
  };
  const pine = (x, y, z, k) => {
    cyl(r, timber, x, y + 1.8 * k, z, 0.3 * k, 4 * k, 0.3 * k);
    for (let j = 0; j < 4; j++) {
      const size = (3.6 - j * 0.54) * k;
      part(r, 'cone', j % 2 ? 0x335047 : 0x274941, x, y + (2 + j) * k, z, size, k * 3.4, size);
      part(r, 'cone', 0xdbe4e7, x, y + (2.55 + j) * k, z, size * 0.7, k * 2.51, size * 0.7);
    }
  };
  const foliage = (x, y, z, s) => {
    const base = group(r, x, y, z);
    for (let j = 0; j < 9; j++) {
      const g = group(base);
      g.rotation.y = j * 2.4;
      const leaf = part(
        g,
        'gem',
        [0x417347, 0x668440, 0x234e3a][j % 3],
        0,
        0.3 * s,
        0.44 * s,
        0.38 * s,
        0.13 * s,
        1.26 * s
      );
      leaf.rotation.x = -0.35 - random() * 0.8;
    }
  };
  // Work in site coordinates, including the offset ravine and the two-sided sanctuary.
  const x0 = id === 9 ? 12 : 0,
    z0 = id === 8 ? 63 : id === 1 ? 18 : 32;
  if (![1, 8, 14].includes(id)) {
    const y = sea ? -4.45 : green ? -7.5 : sand ? -6 : -9;
    box(r, sea || green ? 0x195961 : sand ? 0xb68352 : 0x42545a, x0, y - 0.25, -z0, 208, 0.5, 208);
    for (let i = 0; i < 62; i++) {
      const a = (2 * pi * i) / 62,
        rad = 44 + random() * 22;
      const x = x0 + Math.cos(a) * rad,
        z = -z0 + Math.sin(a) * rad,
        h = 7 + random() * (id === 2 ? 44 : green ? 24 : sea ? 13 : 18);
      if (sea && i % 6 > 2) continue;
      rock(x, y + h * 0.22, z, 16 + random() * 15, h, 16 + random() * 11);
      if (id === 2) {
        part(r, 'cone', 0xbecdd7, x, y + h * 0.63, z, 13, h * 0.45, 12).rotation.y = a;
        pine(x * 0.85, y + 4, z, 1 + random() * 1.8);
      }
      if (green) decorate(group(r, x, y + h * 0.5, z), 'tree', 1 + random() * 2);
    }
  }
  for (const b of l.walls) {
    const { x, z, w, d, top: y } = b;
    if (b.slope) {
      const { axis, from, to } = b.slope;
      const g = group(b.shortcut !== undefined ? root : r, x, (from + to) * 0.5, -z);
      const len = axis === 'x' ? w : d,
        angle = Math.atan2(to - from, len),
        length = Math.hypot(len, to - from);
      if (axis === 'x') g.rotation.z = angle;
      else g.rotation.x = angle;
      const span = axis === 'x' ? d : w;
      box(
        g,
        b.shortcut === undefined ? ground : boards,
        0,
        -0.27,
        0,
        axis === 'x' ? length : w,
        0.55,
        axis === 'x' ? d : length
      );
      for (const j of [-1, 1]) {
        const edge = group(
          g,
          axis === 'x' ? 0 : j * (span / 2 - 0.1),
          0,
          axis === 'x' ? j * (span / 2 - 0.1) : 0
        );
        box(
          edge,
          b.shortcut === undefined ? cliff : timber,
          0,
          -0.07,
          0,
          axis === 'x' ? length : 0.17,
          0.22,
          axis === 'x' ? 0.17 : length
        );
        if (b.shortcut !== undefined) {
          box(edge, rope, 0, 0.81, 0, 0.052, 0.052, length);
          for (let a = -length / 2; a <= length / 2; a += 2.35)
            box(edge, timber, 0, 0.37, a, 0.12, 1.2, 0.12);
        }
      }
      if (b.shortcut !== undefined) updates.push(() => (g.visible = !b.disabled));
      continue;
    }
    if (b.type === 'gate') {
      const arch = group(r, x, b.sill, -z);
      if (b.side) arch.rotation.y = pi / 2;
      const w = b.side ? b.d : b.w;
      for (const j of [-1, 1]) {
        const dx = j * (w * 0.5 + 0.29);
        box(arch, stone, dx, 2.5, 0, 0.72, 5, 0.9, 'wall');
        box(arch, bronze, dx, 4.25, 0, 0.89, 0.33, 1.1);
        box(arch, light, dx, 2.65, 0.49, 0.13, 0.71, 0.06, 'glow');
      }
      box(arch, stone, 0, 4.55, 0, w + 1.6, 0.94, 1.1, 'wall');
      box(arch, bronze, 0, 4.08, 0, w + 1.6, 0.1, 1.15);
      paw(arch, 0, 4.53, 0.6, 0.85, gold);
      continue;
    }
    if (b.type === 'wood' || b.type === 'bridge' || b.type === 'beam') {
      if (b.hidden || b.pontoon || b.shortcut !== undefined) continue;
      b.color = boards;
      const axial = d > w,
        span = axial ? w : d,
        length = axial ? d : w;
      const g = group(r, x, y, -z);
      if (!axial) g.rotation.y = pi / 2;
      for (const j of [-1, 1]) {
        box(g, timber, j * span * 0.42, -0.43, 0, 0.21, 0.34, length);
        if (length >= 5)
          for (let m = -length / 2 + 0.38; m < length / 2; m += 3.6) {
            const u = j * (span / 2 - 0.13);
            box(g, timber, u, -1.95, m, 0.19, 5.65, 0.19);
            box(g, rope, u, 0.69, m, 0.21, 0.12, 0.21);
          }
        if (length >= 5 && span > 1.3) box(g, rope, j * (span / 2 - 0.13), 0.75, 0, 0.063, 0.061, length);
      }
      continue;
    }
    if (b.type !== 'floor') continue;
    if (id === 2 || green || sand) b.color = ground;
    if (id === 1 || id === 14) {
      // Continuous vaults stand on the outer walls, leaving the axes of movement clear.
      box(r, stone, x, y + 6.25, -z, w + 0.5, 0.55, d + 0.5, 'wall');
      for (let j = -d / 2 + 0.5; j < d / 2; j += 4.4) {
        box(r, id === 1 ? timber : bronze, x, y + 5.84, -z + j, w, 0.33, 0.37);
      }
    }
    box(r, cliff, x, b.base - 5, -z, w - 0.12, 10, d - 0.12, 'wall');
    if (id === 2 || green) {
      for (let j = 0; j < Math.ceil((w + d) * 0.55); j++) {
        const angle = random() * 2 * pi,
          s = 0.6 + random() * 1.6;
        const edge = Math.max(Math.abs(Math.sin(angle)), Math.abs(Math.cos(angle)));
        const xx = x + (w * 0.49 * Math.cos(angle)) / edge,
          zz = -z + (d * 0.49 * Math.sin(angle)) / edge;
        rock(xx, y - 1.1 * s, zz, s * 1.55, s * 1.7, s * 1.46, id === 2 ? 0x74818d : cliff);
        if (green && j % 3 === 0) foliage(xx, y, zz, 0.45 + random() * 0.6);
      }
    }
  }
  // In the villa cellar, the ceiling beams, barrel racks and archive light make
  // the changes of use visible even before reading the room names.
  const lantern = (x, y, z) => {
    const g = group(r, x, y, z);
    cyl(g, iron, 0, 1.12, 0, 0.042, 2.18, 0.042);
    for (const a of [-1, 1]) cyl(g, iron, 0, a * 0.36, 0, 0.61, 0.1, 0.61);
    cyl(g, 0xffc971, 0, 0, 0, 0.42, 0.68, 0.42, 'glow');
    smallLight(x, y, z, 0xffbd51, 1.45);
  };
  const arch = (x, y, z, w, col) => {
    const g = group(r, x, y, z);
    for (const j of [-1, 1]) {
      box(g, col, (j * w) / 2, 1.45, 0, 0.55, 2.9, 0.74, 'wall');
      box(g, bronze, (j * w) / 2, 2.86, 0, 0.73, 0.23, 0.92);
    }
    for (let i = 0; i < 13; i++) {
      const a = ((i + 0.5) * pi) / 13;
      box(
        g,
        i === 6 ? bronze : col,
        w * 0.5 * Math.cos(a),
        2.95 + 1.65 * Math.sin(a),
        0,
        w * 0.133,
        0.53,
        0.78,
        'wall'
      ).rotation.z = a + pi / 2;
    }
  };
  if (id === 1) {
    for (const [x, z] of [
      [0, 3.5],
      [0, 14],
      [-7, 23],
      [3, 30],
      [18, 14],
      [18, 5],
    ])
      lantern(x, 3.89, -z);
    for (const [x, y, z, w] of [
      [0, 0, 12, 9],
      [-7, 0, 21, 6],
      [18, 0, 16, 9],
    ])
      arch(x, y, -z, w, 0x9f8064);
    for (const j of [-1, 1]) {
      for (let z = 2; z <= 14; z += 4) {
        const shelf = group(r, j * 11.36, 0, -z);
        shelf.rotation.y = (-j * pi) / 2;
        if (z !== 10) decorate(shelf, 'shelf', 0.85);
      }
      for (let i = 0; i < 7; i++) {
        const x = j * (1.65 + i * 1.71);
        for (let row = 0; row < (i < 3 ? 2 : 1); row++) {
          const g = group(r, x, 0.74 + 1.52 * row, -36.75);
          g.rotation.x = pi / 2;
          cyl(g, timber, 0, 0, 0, 1.46, 1.9, 1.46);
          for (const a of [-0.85, 0, 0.85]) cyl(g, iron, 0, a, 0, 1.51, 0.11, 1.51);
          cyl(g, 0xbd8552, 0, 1, 0, 1.29, 0.1, 1.29);
        }
      }
    }
    const carpet = group(r, 0, 0.017, -7);
    box(carpet, 0x784039, 0, 0, 0, 4.6, 0.025, 12);
    for (const x of [-2, 2]) box(carpet, 0xe0b470, x, 0.02, 0, 0.075, 0.02, 12);
    for (let i = 0; i < 5; i++) ring(carpet, 0xd8a668, 0, 0.02, 5 - i * 2.5, 1.53, true);
    for (const [x, z] of [
      [-7, 10],
      [7, 12],
    ]) {
      box(r, 0x402c22, x, 1.7, -z, 2.4, 3.4, 0.31);
      ring(r, gold, x, 2.15, -z + 0.2, 1.42);
      paw(r, x, 2.15, -z + 0.24, 0.94);
      for (const j of [-1, 1]) cyl(r, bronze, x + j * 1, 1.78, -z + 0.16, 0.17, 3.65, 0.17);
    }
    box(r, 0x594331, 18, 1.9, -1.7, 9, 4, 0.5);
    for (let i = 0; i < 9; i++) box(r, 0xffd793, 14.8 + i * 0.8, 2.13, -2, 0.51, 2.4, 0.1, 'glow');
    scene.fog.density = 0.029;
    const lamp = new T.PointLight(0xffb260, 28, 16);
    lamp.position.set(0, 3.35, -9);
    root.add(lamp);
  }
  if (id === 2) {
    for (let i = 0; i < 32; i++) {
      const x = i % 2 ? 31 : -20,
        z = 4 + random() * 56;
      pine(x + random() * 3, random() * 6, -z, 0.85 + random() * 1.25);
    }
    for (let j = 0; j < 18; j++) {
      const a = (j * pi) / 17;
      part(
        r,
        'rock',
        0xb0e0eb,
        -13.7 + Math.cos(a) * 0.45,
        Math.sin(a) * 4.1,
        -10 + Math.cos(a) * 4.2,
        1.7,
        1.23,
        1.5
      );
    }
    for (const [z, y] of [
      [14, 0],
      [31.5, 6],
    ]) {
      for (const x of [0.36, 3.64]) box(r, iron, x, y + 2.5, -z, 0.25, 5, 0.25);
      box(r, timber, 2, y + 4.85, -z, 4.2, 0.42, 0.38);
      for (const j of [-1, 1]) ring(r, bronze, 2 + j, y + 4.63, -z, 0.97).rotation.y = pi / 2;
    }
    for (const x of [1, 3]) beam(r, [x, 4.92, -14], [x, 10.92, -31.5], 0.085, iron);
    const lift = group(root);
    box(lift, timber, 0, 0.4, 0, 1.6, 0.85, 1.18);
    for (const j of [-1, 1]) beam(lift, [j * 0.74, 0.7, 0], [0, 2.22, 0], 0.06, iron);
    updates.push((g) => {
      const f = g.s.locks[1].done ? 0.5 + 0.5 * Math.cos(g.s.time * 0.38) : 0;
      lift.position.set(2, 2.62 + f * 6, -14 - 17.5 * f);
    });
    for (let j = 0; j < 6; j++) {
      const z = -44 - j * 2.85;
      rock(-16, 9, z, 4, 6, 4);
      if (j % 2 === 0) {
        box(r, timber, -13.9, 9.83, z, 0.24, 3.66, 0.24);
        box(r, timber, -11, 11.6, z, 6, 0.3, 0.3);
      }
    }
  }
  if (green) {
    for (let i = 0; i < 42; i++) {
      const a = i * 2.4,
        x = x0 + Math.sin(a) * (33 + random() * 9),
        z = -25 + Math.cos(a) * (33 + random() * 9);
      decorate(group(r, x, -4, z), 'tree', 1.6 + random() * 1.9);
    }
    for (let i = 0; i < 52; i++) {
      const x = x0 + Math.sin(i * 2.4) * 32,
        z = -27 + Math.cos(i * 2.4) * 32;
      rock(x, -2, z, 7, 13 + random() * 8, 9);
    }
  }
  if (id === 3) {
    for (let j = 0; j < 9; j++) {
      const a = (j * 2 * pi) / 9;
      const g = group(r, 6, 0, -22);
      g.rotation.y = a;
      box(g, 0x48b8b4, 0, 0.019, 3.1, 0.21, 0.027, 5.95);
      for (const x of [-0.2, 0.2]) box(g, bronze, x, 0.028, 3.1, 0.08, 0.05, 5.9);
      const rt = group(r, 6, 1, -22);
      rt.rotation.y = a;
      beam(rt, [0, 6, 0], [0, 3.9, 2.4], 0.63, timber);
      beam(rt, [0, 3.9, 2.4], [0, 3, 5.2], 0.37, timber);
      decorate(group(rt, 0, 3, 5.2), 'vine', 0.72);
    }
    for (const x of [-20, -12, -4, 4, 12, 20, 28]) {
      pillar(r, x, 2, -42, 0.83, cliff);
      foliage(x, 7.8, -42, 2);
    }
    for (const z of [3, 9, 15, 30, 35, 41])
      for (const x of [-23, 31]) {
        rock(x, 0, -z, 5, 9, 8);
        foliage(x, 3, -z, 3);
      }
    for (const x of [-17, -8, 0, 8]) {
      decorate(group(r, x, 0, -11.5), 'tree', 1.3);
      foliage(x, 0, -11, 1.5);
    }
  }
  if (id === 5) {
    for (let j = 0; j < 8; j++) {
      const w = 44 - j * 4.3,
        d = 39 - j * 4;
      box(r, 0xc6864c, 0, 1.5 * j - 1, -87, w, 2, d, 'wall');
      box(r, 0x895032, 0, 1.5 * j, -87, w + 0.27, 0.16, d + 0.27);
    }
    for (let j = 0; j < 5; j++)
      for (const side of [-1, 1]) {
        pillar(r, side * 4.7, 1 + j * 1.08, -21 - j * 3.5, 1.12, 0xcc9c63);
        box(r, 0xab683c, side * 9, j * 0.56, -21 - j * 3.5, 11, 2 + j * 1.11, 3.52, 'wall');
      }
    for (const x of [-10, 10]) pillar(r, x, 6, -65, 1.7, 0xd39a5a);
    box(r, bronze, 0, 17.8, -65, 23, 1.6, 3);
    ring(r, gold, 0, 14, -67.5, 6.68);
    paw(r, 0, 14, -67.3, 4.7);
    smallLight(0, 14, -66.5, 0xffca66, 4);
    for (const x of [-23, 21]) for (const z of [29, 37, 43]) pillar(r, x, 6, -z, 0.83, stone);
  }
  if (id === 6) {
    for (const [x, z, w, h] of [
      [-29, 40, 2, 39],
      [28, 43, 2, 37],
      [0, 59, 58, 2],
      [-14, 23, 16, 2],
      [14, 23, 16, 2],
    ]) {
      const high = h > w;
      box(r, 0x62616b, x, 2, -z, w, 9, h, 'wall');
      for (let j = 1; j < Math.max(w, h); j += 2.55)
        box(
          r,
          0x777582,
          x + (high ? 0 : j - w / 2),
          7,
          -z + (high ? j - h / 2 : 0),
          1.55,
          1.25,
          1.55,
          'wall'
        );
    }
    for (const x of [-6, 6]) {
      cyl(r, stone, x, 3, -24, 6, 15, 6, 'wall');
      part(r, 'cone', 0x443b47, x, 13, -24, 7.2, 6, 7.2);
      for (let j = 0; j < 3; j++) box(r, light, x, 3 + j * 2.5, -20.99, 0.32, 1.29, 0.1, 'glow');
      beam(r, [x, 8, -21], [x * 0.29, 0.12, -14], 0.09, iron);
    }
    arch(0, 0, -24, 5.5, stone);
    const draw = group(root, 0, 0, -24);
    for (let j = 0; j < 21; j++) box(draw, 0x8a5738, 0, -0.18, 0.25 + j * 0.475, 4, 0.36, 0.455);
    for (const x of [-1.85, 1.85]) box(draw, iron, x, 0.03, 5, 0.17, 0.12, 10);
    batch(draw);
    updates.push((g) => {
      draw.rotation.x = (-pi / 2) * (1 - g.level.bridgeProgress);
    });
    for (let j = 0; j < 5; j++) decorate(group(r, -10 + 5 * j, 0, -50.3), 'shelf');
    for (const x of [-20, 20]) for (const z of [28, 55]) lantern(x, 7, -z);
  }
  if (id === 7) {
    for (const [x, z, w, h] of [
      [-19, 33, 9, 9],
      [21, 33, 9, 12],
      [0, 45, 7, 14],
      [25, 23, 7, 6],
      [-26, 16, 7, 11],
      [26, 16, 7, 11],
      [-17, 48, 8, 12],
      [17, 48, 8, 12],
    ]) {
      const g = group(r, x, 0, -z);
      const atEdge = z === 33;
      box(g, stone, 0, h / 2, atEdge ? -1.5 : 0, w, h, atEdge ? 2 : 4, 'wall');
      for (let j = 0; j < 3; j++) {
        const y = 1.83 + 3 * j;
        if (y + 1 > h) break;
        for (const dx of [-w / 3, 0, w / 3]) {
          box(g, iron, dx, y, atEdge ? -0.48 : 2.04, 1.48, 1.8, 0.11);
          for (const side of [-1, 1])
            box(g, light, dx + side * 0.31, y, atEdge ? -0.4 : 2.11, 0.52, 1.52, 0.11, 'glow');
        }
        box(g, bronze, 0, y - 1.1, atEdge ? -0.21 : 2.21, w + 0.37, 0.24, 1.27);
      }
      box(g, 0x88442d, 0, h, 0, w + 1, 0.62, 5);
    }
    for (let j = 0; j < 4; j++) {
      const stall = group(r, -22 + j * 5, 0, -30.2);
      for (const x of [-2, 2]) cyl(stall, timber, x, 1.56, 0, 0.15, 3.12, 0.15);
      for (let k = 0; k < 7; k++)
        box(stall, k % 2 ? 0xdfbb80 : 0xa74430, -1.95 + 0.65 * k, 3.36, 0, 0.65, 0.16, 3.1).rotation.x = 0.23;
      for (let k = 0; k < 7; k++)
        orb(stall, k % 2 ? 0xd7a56b : 0xbd6c3c, -1.95 + 0.65 * k, 0.91, 0, 0.51, 0.37, 0.53);
      box(stall, timber, 0, 0.37, 0, 4, 0.72, 1.3);
    }
    arch(-6, 3, -55, 5.4, stone);
    for (let j = 0; j < 9; j++) lantern(-23 + 5.8 * j, 5 + Math.abs(j - 4) * 0.32, -20);
    beam(r, [-26, 8.35, -20], [0, 7.1, -20], 0.08);
    beam(r, [0, 7.1, -20], [26, 8.35, -20], 0.08);
  }
  if (id === 8) {
    for (const [x, z] of [
      [-25, 41],
      [25, 41],
      [0, 61],
      [0, 71],
    ]) {
      const g = group(root, x, 6.5, -z);
      for (let k = 0; k < 3; k++)
        ring(g, k === 1 ? gold : bronze, 0, 0, 0, 5 + k * 2.7).rotation.y = (k * pi) / 3;
      for (let i = 0; i < 16; i++) {
        const a = (i * pi) / 8;
        box(g, bronze, 5 * Math.cos(a), 5 * Math.sin(a), 0, 1.12, 0.64, 0.98).rotation.z = a;
      }
      updates.push((gm) => {
        g.rotation.y = gm.s.time * 0.18;
        g.rotation.z = gm.s.locks[2].done ? 0 : 0.19 * Math.sin(gm.s.time);
      });
      smallLight(x, 6.5, -z, 0x9bffea, 3);
    }
    for (let i = 0; i < 28; i++) {
      const a = (i * pi) / 14;
      pillar(r, 35 * Math.sin(a), -6, -63 + 38 * Math.cos(a), 4, stone);
    }
    for (let j = 0; j < 6; j++) ring(r, bronze, 0, -3 - j, -61, 26 + 2 * j, true);
    for (const j of [-1, 1]) {
      beam(r, [j * 8, 1, -59], [0, 1, -61], 0.17, bronze);
      for (let k = 0; k < 8; k++) orb(r, light, j * (k + 0.5), 1, -61 + 0.25 * k, 0.22, 0.22, 0.22, 'glow');
    }
  }
  if (id >= 9) {
    const update = shrineArt(group(root), l);
    if (update) updates.push(update);
  }
  // Bedrock surrounds the engineered walking surfaces. It stays below the
  // snow lip and away from the landing zones on the crest.
  if (id === 2) {
    for (const a of [
      [0, 7, 12, 14, 0],
      [-10, 10, 8, 8, 0],
      [24, 12, 8, 12, 4],
      [19, 33, 18, 10, 4],
      [-11, 34, 10, 10, 8],
      [-11, 54, 8, 18, 8],
      [9, 58, 8, 8, 8],
    ]) {
      const [x, z, w, d, y] = a;
      for (let i = 0; i < 26; i++) {
        const a = (i * pi) / 13,
          cs = Math.cos(a),
          sn = Math.sin(a);
        const depth = 6 + random() * 7,
          edge = Math.max(Math.abs(cs), Math.abs(sn));
        const xx = x + (w * 0.54 * cs) / edge,
          zz = -z + (d * 0.54 * sn) / edge;
        const outcrop = rock(
          xx,
          y - depth * 0.59,
          zz,
          4 + random() * 3,
          depth,
          4 + random() * 3,
          i % 3 ? 0x81939c : 0x617484
        );
        outcrop.rotation.y = 0.2 + random() * 0.36;
        rock(xx, y - 1.28, zz, 3.6, 2.32, 3.48, 0xdde8ec);
        if (i % 5 === 0 && y > 1) pine(xx + cs * 2, y - 5, zz + sn * 2, 0.53 + random() * 0.45);
      }
    }
    for (let j = 0; j < 14; j++) {
      const x = 6.5 + j,
        z = -10,
        h = (j * 4) / 14;
      rock(x, h - 4.3, z, 4.8, 7.6, 5.2, 0x718590);
      for (const side of [-1, 1]) rock(x, h - 0.55, z + side * 2.98, 1.6, 1.47, 1.35, 0xd8e7ee);
    }
    for (let j = 0; j < 10; j++) {
      const x = -14 + 0.51 * j;
      rock(x, 1.03, -13.7, 2.1, 4, 2.3, 0x699bb4);
      rock(x, 3.15, -12.6, 2.7, 2.2, 4, 0xd8e7eb);
    }
    for (const [x, z, y] of [
      [5, 8, 0],
      [5, 12, 0],
      [20.5, 8, 4],
      [23, 18, 4],
      [21, 29, 4],
      [-8, 39, 8],
      [-13, 48, 8],
      [-13, 58, 8],
    ]) {
      cyl(r, timber, x, y + 1.03, -z, 0.096, 2.06, 0.096);
      for (const h of [1.16, 1.5, 1.84]) cyl(r, 0xe9ba57, x, y + h, -z, 0.101, 0.152, 0.101);
      box(r, 0xb9482f, x + 0.37, y + 1.83, -z, 0.68, 0.37, 0.049).rotation.z = -0.1;
    }
    // Carved path through the snow, scattered stones and exposed scree.
    for (let j = 0; j < 116; j++) {
      const x = random() * 10 - 5;
      const z = 1 + random() * 12;
      if (Math.abs(x) > 4.1 || z > 12) rock(x, 0.01, -z, 0.15 + random() * 0.5, 0.06 + random() * 0.18, 0.4);
    }
    for (let j = 0; j < 12; j++)
      orb(r, 0xa5b5bc, 0.35 * j + (j % 2 ? 0.1 : -0.1), 0.004, -4 - 0.44 * j, 0.21, 0.018, 0.33).rotation.y =
        -0.48;
    const ravine = group(r, 10, -5.7, -23);
    ravine.rotation.y = 0.13;
    box(ravine, 0x428e9e, 0, 0, 0, 13, 0.5, 60);
    for (let i = 0; i < 24; i++)
      box(ravine, 0xb7e0e7, random() * 9 - 4.5, 0.27, random() * 51 - 25, 0.06, 0.02, 1.8 + random() * 4);
  }
  if (id === 1) {
    // Cover lateral gaps at the haunches of the cellar vault.
    box(r, 0x35251e, 0, 6.78, -19, 57, 0.5, 44);
    for (const v of l.walls)
      if (v.type === 'wall' && v.top >= 4.6) box(r, 0x785642, v.x, 5.54, -v.z, v.w, 1.84, v.d, 'wall');
    for (const x of [-5.1, 5.1]) {
      box(r, 0x744529, x, 0.56, -1.24, 5.6, 1.12, 0.85);
      box(r, 0x3d2519, x, 1.17, -1.24, 5.84, 0.17, 0.93);
    }
  }
  if (green) {
    // Cover eroded edges with rounded strata, fern clumps and leaf litter.
    for (const b of l.walls) {
      if (b.type !== 'floor' || b.top < 0) continue;
      for (let j = 0; j < 22; j++) {
        const a = (j * pi) / 11,
          cs = Math.cos(a),
          sn = Math.sin(a),
          edge = Math.max(Math.abs(cs), Math.abs(sn));
        const xx = b.x + (b.w * 0.49 * cs) / edge,
          zz = -b.z + (b.d * 0.49 * sn) / edge;
        rock(xx, b.top - 2.98, zz, 4.5, 5.6, 4.3, j % 3 === 0 ? moss : cliff);
        if (j % 3 === 1) foliage(xx, b.top, zz, 0.73);
      }
      for (let j = 0; j < 62; j++) {
        const x = b.x + (random() - 0.5) * b.w,
          z = -b.z + (random() - 0.5) * b.d;
        part(
          r,
          'gem',
          [0xa48c53, 0x707536, 0x515a31, 0x99994a][j % 4],
          x,
          b.top + 0.014,
          z,
          0.12,
          0.021,
          0.32
        ).rotation.y = random() * pi;
      }
    }
  }
  if (id === 3) {
    for (let i = 0; i < 9; i++) {
      const x = -15 + 3.8 * i;
      box(r, 0x465339, x, 0.006, -5.1, 0.18, 0.018, 9.4);
      box(r, 0x419993, x, 0.018, -5.1, 0.105, 0.016, 9.4);
      for (const j of [-1, 1]) box(r, 0x58553b, x + j * 0.21, 0.04, -5.1, 0.18, 0.076, 9.4);
    }
    for (const j of [-1, 1]) {
      const x = j * 6.7;
      pillar(r, x, 0, -9.4, 0.89, cliff);
      foliage(x, 6.15, -9.4, 1.45);
      decorate(group(r, x, 4.35, -9.4), 'vine', 1.3);
    }
    box(r, cliff, 0, 6.4, -9.4, 15, 0.79, 1.62, 'wall');
    for (const j of [-1, 1]) box(r, 0x8a794a, 0, 6.4 + 0.32 * j, -9.4, 15.1, 0.115, 1.73);
    for (let j = -4; j <= 4; j++) paw(r, j * 1.61, 6.44, -8.54, 0.55);
  }
  if (id === 5) {
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * 3.35;
      box(r, 0xa95925, x, 0.008, -8, 0.06, 0.019, 15.8);
    }
    for (const x of [-11, 11]) {
      ring(r, 0x9b6728, x, 0.03, -12, 5.7, true);
      for (const z of [2, 6, 10, 14]) box(r, 0xc48a51, x, 0.018, -z, 7, 0.03, 0.13);
    }
    for (const x of [-16, 16])
      for (let j = 0; j < 3; j++) rock(x + Math.sign(x) * 3 * j, -1, -8 - j * 6, 6, 3.4, 10, 0xc6823d);
    // Track and suspension above the falling ceiling stone.
    for (const x of [16.75, 21.25]) box(r, bronze, x, 9.45, -33, 0.31, 7.2, 0.42);
    box(r, stone, 19, 13, -33, 5.36, 0.77, 2.14, 'wall');
  }
  if (id === 6) {
    for (const x of [-7.45, 7.45]) {
      box(r, stone, x, 0.45, -7, 0.92, 0.9, 14, 'wall');
      for (let z = 1; z <= 14; z += 3.1) box(r, stone, x, 1.24, -z, 0.94, 0.73, 1.29, 'wall');
    }
    for (const j of [-1, 1]) {
      for (const z of [2, 12]) {
        cyl(r, iron, j * 6.35, 2.45, -z, 0.11, 5, 0.11);
        box(r, 0x873730, j * 6.35, 3.62, -z, 1.39, 2.1, 0.094);
        paw(r, j * 6.35, 3.79, -z + 0.08, 0.86);
        box(r, gold, j * 6.35, 4.8, -z, 1.68, 0.12, 0.15);
      }
      box(r, 0x676576, j * 4.1, 0.01, -7, 1.4, 0.035, 13.9);
    }
  }
  if (id === 8) {
    for (let j = 0; j < 3; j++) ring(r, j === 1 ? gold : bronze, 0, 0.036, -39, 6 + j * 1.6, true);
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6;
      box(
        r,
        light,
        Math.sin(a) * 3.65,
        0.041,
        -39 + 3.65 * Math.cos(a),
        0.068,
        0.044,
        0.64,
        'glow'
      ).rotation.y = a;
    }
    for (const x of [-10, 10]) {
      pillar(r, x, 0, -44, 1.4, stone);
      smallLight(x, 5, -43, 0x5bd7cc, 2);
    }
  }

  for (const q of l.locks) {
    if (q.kind === 'symbols' && id !== 14) {
      const symbols = [q.n, (q.n + 2) % 4, (q.n + 1) % 4].map((k) => ['☀', '☾', '♢', '♧'][k]).join('   ');
      const relief = sign(symbols, 4.4);
      relief.position.set(q.x, q.y + 3.16, -q.z - 0.36);
      root.add(relief);
    }
  }
  for (const b of l.climbs) {
    const z = -b.z + (b.side || 1) * 0.04;
    box(r, gold, b.x, b.top - 0.06, z, 1.44, 0.12, 0.08);
  }
  batch(r);
  return (g, dt) => {
    for (const update of updates) update(g, dt);
  };
}

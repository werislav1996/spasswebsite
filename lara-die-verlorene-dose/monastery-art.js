// Bauhütte des Hangklosters. Die statischen Teile werden nach Material instanziert.
// Der Bauplan verwendet +z nach Norden. In diesem Modul ist die Nordrichtung immer -Z.
import { T, group, box, cyl, orb, part, ring, batch, gold, bronze, light, paw, paint, pi } from './art.js';

const lime = 0xe4c69a,
  stone = 0xa98768,
  coping = 0xd8bd94,
  slate = 0x3f4952,
  wood = 0x6b3e28,
  beam = 0x4a2b22,
  iron = 0x303d40,
  copper = 0xb77737,
  ochre = 0xba6432;
const stairs = [0xa8937e, 0xb7a18b, 0xada08e];
const field = [0xb9a087, 0xafa08b, 0xbda991, 0xb4a086];
const foliage = [0x254e38, 0x335c40, 0x4b6b40, 0x59713d];
function alpineSky() {
  const tex = paint('monastery-alpenglow', 1536, 768, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    for (const [p, c] of [
      [0, '#395272'],
      [0.28, '#8292aa'],
      [0.44, '#efa984'],
      [0.55, '#f7d5b1'],
      [1, '#95674f'],
    ])
      g.addColorStop(p, c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) {
      const ridge = [];
      for (let x = 0; x <= w; x += 2) {
        const a = (x * 2 * pi) / w,
          f = j * 1.7;
        ridge.push([
          x,
          377 +
            19 * j -
            75 *
              Math.abs(
                Math.sin(a * 5 + f) +
                  0.36 * Math.sin(12 * a + f) +
                  0.16 * Math.cos(34 * a + f) +
                  0.08 * Math.sin(79 * a + 2 * f) +
                  0.025 * Math.sin(198 * a + f)
              ),
        ]);
      }
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (const v of ridge) ctx.lineTo(...v);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = ['#ba9c94', '#a58b88', '#897c80', '#625f6a'][j];
      ctx.fill();
      if (j > 1) continue;
      ctx.beginPath();
      for (const v of ridge) ctx.lineTo(...v);
      for (const [x, y] of ridge.reverse())
        ctx.lineTo(x, y + Math.max(0, 291 - y) * (0.56 + 0.17 * Math.sin(x * 0.08)));
      ctx.closePath();
      ctx.fillStyle = j ? '#e2c4ad' : '#f8dcc2';
      ctx.fill();
    }
  });
  tex.mapping = T.EquirectangularReflectionMapping;
  return tex;
}
function arch(r, x, y, z, w, h, angle = 0) {
  const a = group(r, x, y, z);
  a.rotation.y = angle;
  const radius = w * 0.5,
    spring = h - radius * 0.83;
  for (const sign of [-1, 1]) {
    const xx = radius * sign;
    box(a, stone, xx, spring * 0.5, 0, 0.56, spring, 0.56, 'wall');
    for (const yy of [0.2, spring]) box(a, coping, xx, yy, 0, 0.79, 0.31, 0.81);
  }
  for (let i = 0; i <= 14; i++) {
    const t = (pi * i) / 14;
    const keystone = i === 7;
    const m = box(
      a,
      keystone ? coping : i % 2 ? stone : 0xc8aa85,
      Math.cos(t) * radius,
      spring + 0.83 * Math.sin(t) * radius,
      0,
      w * 0.126,
      keystone ? 0.66 : 0.5,
      0.61
    );
    m.rotation.z = Math.atan2(0.83 * Math.cos(t), -Math.sin(t));
  }
}
function gable(r, x, y, z, w, d, h, angle = 0) {
  const g = group(r, x, y, z);
  g.rotation.y = angle;
  const pitch = Math.atan2(h, d * 0.5),
    span = Math.hypot(h, d * 0.5);
  for (const j of [-1, 1]) {
    box(g, slate, 0, h * 0.5, j * d * 0.25, w + 0.6, 0.26, span + 0.45, 'wall').rotation.x = j * pitch;
    box(g, beam, 0, -0.13, j * d * 0.5, w + 0.61, 0.28, 0.35);
    for (let k = 1; k < 7; k++)
      box(g, 0x586268, 0, (h * k) / 7 + 0.12, (j * d * (1 - k / 7)) / 2, w + 0.64, 0.057, 0.092);
    for (let k = -1; k <= 1; k += 2)
      box(g, wood, k * w * 0.5, h * 0.5 - 0.21, j * d * 0.25, 0.3, 0.33, span + 0.26).rotation.x = j * pitch;
  }
  box(g, copper, 0, h + 0.1, 0, w + 0.66, 0.2, 0.24);
  for (let i = 0; i < 10; i++) box(g, wood, 0, (h * (i + 0.5)) / 10, 0, w, h * 0.102, d * (1 - i / 10));
}
function windowBay(r, x, y, z, angle = 0, w = 1.1, h = 2.2) {
  const g = group(r, x, y, z);
  g.rotation.y = angle;
  box(g, beam, 0, 0, 0, w + 0.28, h + 0.24, 0.16);
  box(g, 0xffc373, 0, 0, 0.09, w, h, 0.04, 'glow');
  for (const j of [-1, 0, 1]) {
    box(g, iron, j * w * 0.32, 0, 0.14, 0.052, h, 0.055);
    box(g, iron, 0, j * h * 0.31, 0.14, w, 0.058, 0.054);
  }
  box(g, coping, 0, -0.5 * h - 0.12, 0.05, w + 0.53, 0.19, 0.42);
}
function cypress(r, x, y, z, s) {
  cyl(r, wood, x, y + s * 0.57, z, 0.28 * s, 1.3 * s, 0.28 * s);
  for (let j = 0; j < 9; j++)
    part(
      r,
      'rock',
      foliage[j % 4],
      x + 0.12 * s * Math.sin(j * 6.9),
      y + s * (1.55 + j * 0.28),
      z + 0.12 * s * Math.cos(j * 7.2),
      s * (1.52 - j * 0.11),
      s * 2.4,
      s * (1.36 - j * 0.088)
    );
}
function wheel(parent, x, y, z, s) {
  const r = group(parent, x, y, z);
  ring(r, bronze, 0, 0, 0, s);
  for (let j = 0; j < 5; j++) box(r, wood, 0, 0, 0, s * 0.91, s * 0.046, s * 0.055).rotation.z = (j * pi) / 5;
  cyl(r, copper, 0, 0, 0.07, s * 0.24, 0.28, s * 0.24, 'metal').rotation.x = pi / 2;
  return r;
}
function kettle(r, x, y, z, size) {
  part(r, 'taper', copper, x, y + 0.22 * size, z, 0.76 * size, 0.38 * size, 0.76 * size, 'metal');
  cyl(r, iron, x, y + 0.415 * size, z, 0.74 * size, 0.03, 0.74 * size);
  ring(r, bronze, x, y + 0.43 * size, z, 0.86 * size, true);
  ring(r, beam, x, y + 0.44 * size, z, 0.68 * size);
}
function buildStonework(r, l) {
  let seed = 5081;
  const noise = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (a) => a[Math.floor(noise() * a.length)];
  for (const b of l.walls) {
    const { type, finish: f, x, w, d, top, base } = b,
      z = -b.z;
    if (!f || type === 'gate' || type === 'platform' || f === 'cage') continue;
    if (f === 'pier') continue;

    const timber = f === 'timber' || f === 'table',
      floor = type === 'floor',
      step = type === 'step';
    const c =
      f === 'grass'
        ? 0x64753d
        : timber
          ? wood
          : step
            ? pick(stairs)
            : floor
              ? pick(field)
              : f === 'parapet'
                ? stone
                : lime;
    const nx = Math.ceil(w / (timber ? 6 : 3.2)),
      nz = Math.ceil(d / (timber ? 6 : 3.2));
    for (let i = 0; i < nx; i++)
      for (let k = 0; k < nz; k++)
        box(
          r,
          c,
          x + ((i + 0.5) / nx - 0.5) * w,
          (top + base) / 2,
          z + ((k + 0.5) / nz - 0.5) * d,
          w / nx,
          top - base,
          d / nz,
          timber || f === 'grass' || step ? '' : floor ? 'tile' : 'wall'
        );
    if (step) {
      box(r, timber ? 0xaa7247 : coping, x, top - 0.034, z, w + 0.012, 0.068, d + 0.012);
    } else if (type === 'wall' && !timber && f !== 'spring') {
      for (const y of [base + 0.14, top - 0.13]) box(r, stone, x, y, z, w + 0.12, 0.25, d + 0.12, 'wall');
      if (f === 'parapet') box(r, coping, x, top, z, w + 0.17, 0.12, d + 0.17);
    }
  }
  // Niedrige Bruchsteinmauer mit versetzten Fugen unterhalb des Kreuzgangs.
  for (const [start, end] of [
    [-8, -4.2],
    [4.2, 20.87],
  ]) {
    for (let j = 0; j < 7; j++) {
      let x = start;
      while (x < end - 0.02) {
        const w = Math.min(end - x, 0.57 + noise() * 0.94);
        box(r, pick(field), x + w / 2, 0.208 + j * 0.421, -13.98, w - 0.014, 0.41, 0.09 + noise() * 0.08);
        x += w;
      }
    }
    box(r, stone, (start + end) / 2, 2.88, -14, end - start, 0.21, 0.33);
  }
  // Bergwald und Schutthalden ausserhalb der Stützmauern.
  for (let i = 0; i < 49; i++) {
    const a = (i / 49) * 2 * pi,
      x = 4.5 + Math.sin(a) * 39,
      z = -19 + Math.cos(a) * 33;
    const s = 1.2 + noise() * 0.95;
    const h = z < -35 ? 12 + noise() * 12 : 2 + noise() * 7;
    part(r, 'rock', i % 2 ? 0x766963 : 0x887770, x, h * 0.22 - 4, z, 10, h * 1.6, 12).rotation.z =
      noise() - 0.5;
    if (i % 3) cypress(r, x, s * 2 - 6, z, s * (z < -35 ? 2 : 1.45));
  }
  for (const [x, z] of [
    [-6.8, 13.3],
    [7.6, 13.3],
  ])
    cypress(r, x, 0, -z, 1.6);
  cypress(r, -2.2, 3.24, -21.35, 1.45);
  cypress(r, 6.2, 3.24, -21.35, 1.09);
  for (let j = 0; j < 29; j++) {
    const x = noise() * 11 - 3.5;
    part(r, 'rock', pick(foliage), x, 3.48, -(j % 2 ? 23.5 : 19.4), 0.63 + noise(), 0.69, 0.71);
    orb(r, j % 3 ? 0xa04427 : 0xe89a46, x, 3.77, -(j % 2 ? 23.5 : 19.4), 0.17);
  }
  for (let i = 0; i < 110; i++) {
    const x = noise() * 23 - 7,
      z = -1 - noise() * 12;
    if (Math.abs(x) < 4 && z < -7) continue;
    part(r, 'rock', i % 3 ? ochre : 0xd9a246, x, 0.015, z, 0.17, 0.022, 0.105).rotation.y = noise() * pi * 2;
  }
}

function buildCloister(r) {
  // Blickachse von der Treppe zur Glockenstube.
  for (const [x, w] of [
    [-6.5, 4.6],
    [0, 8.3],
    [6.5, 4.6],
    [11.9, 5.5],
  ])
    arch(r, x, 3, -14.1, w, 4.2);
  for (const z of [-18, -24.8]) for (const x of [-1.5, 5.5]) arch(r, x, 3, z, 7, 4.14);
  for (const x of [-5, 9]) arch(r, x, 3, -21.4, 6.8, 4.14, pi / 2);
  for (const z of [-16.3, -26.2]) gable(r, 3, 7.53, z, 23.8, 4.1, 1.31);
  for (const x of [-6.1, 11.6]) gable(r, x, 7.54, -21.45, 6.3, 5.6, 1.31, pi / 2);
  // Brunnenbecken und Wasserauslass.
  for (const y of [4.05, 4.3]) cyl(r, stone, 1.85, y, -21.45, 3.9, 0.27, 3.9, 'wall');
  cyl(r, 0x477d7b, 1.85, 4.46, -21.45, 3.64, 0.023, 3.64);
  cyl(r, coping, 1.85, 5.06, -21.45, 0.52, 1.21, 0.52);
  orb(r, copper, 1.85, 5.81, -21.45, 0.6, 0.67, 0.6);
  for (let i = 0; i < 7; i++) {
    const a = (i * pi * 2) / 7;
    cyl(r, 0x94cad0, 1.85 + 0.51 * Math.sin(a), 4.96, -21.45 + 0.51 * Math.cos(a), 0.039, 1.05, 0.039);
  }
  // Westkapelle, Kanzel und freistehender Glockenstuhl über der Treppenwende.
  arch(r, -9, 3, -18, 4, 4.45, pi / 2);
  gable(r, -15, 8.95, -17.2, 12, 6.2, 1.7);
  for (const x of [-18.6, -15, -11.3]) windowBay(r, x, 6.8, -13.77, 0, 1.22, 2.6);
  for (const x of [-18.2, -11.8]) arch(r, x, 14.21, -21.08, 5.85, 5.45);
  for (const x of [-20.7, -9.3]) {
    for (const z of [-24, -30.7]) arch(r, x, 14.21, z, 6.5, 5.45, pi / 2);
    for (const z of [-21.1, -33.72]) box(r, lime, x, 16.81, z, 1.1, 5.2, 1.03, 'wall');
  }
  for (const y of [14.09, 19.76]) {
    box(r, coping, -15, y, -27.5, 12.56, 0.41, 14.5, 'wall');
    box(r, wood, -15, y - 0.28, -27.5, 12.34, 0.19, 14.3);
  }
  gable(r, -15, 20, -27.5, 13, 14.7, 4.2);
  box(r, iron, -15, 24.96, -27.5, 0.14, 2.31, 0.14);
  box(r, iron, -15, 25.31, -27.5, 1.35, 0.15, 0.14);
  for (const x of [-19.8, -10]) windowBay(r, x, 11.83, -20.21, 0, 0.81, 2.3);
  // Glocken an echten Tragjochen.
  for (const [x, y, z] of [
    [-16, 3, 18],
    [12.1, 3, 21.8],
    [-17.5, 9, 21.98],
  ]) {
    for (const j of [-1, 1]) box(r, beam, x + j * 1.23, y + 1.78, -z, 0.14, 3.56, 0.14);
    box(r, wood, x, y + 3.57, -z, 3.05, 0.29, 0.3);
    cyl(r, bronze, x, y + 2.85, -z, 0.074, 1.5, 0.074);
    for (const j of [-1, 1]) box(r, copper, x + j * 1.23, y + 0.2, -z, 0.25, 0.38, 0.25);
  }
  // Hohe Scharten und ein durchgehender Handlauf begleiten die Treppenwende.
  for (let i = 0; i < 3; i++) {
    windowBay(r, -9.26, 6.1 + i * 0.93, -24.7 - i * 2.17, -pi / 2, 1.07, 2.32);
    windowBay(r, -20.74, 11.5 - i * 0.9, -24.7 - i * 2.17, pi / 2, 1.04, 1.94);
  }
  for (const [x, y, j] of [
    [-13.74, 5.37, 1],
    [-14.56, 8.37, -1],
  ]) {
    box(r, wood, x, y, -27, 0.13, 0.15, 7.64).rotation.x = Math.atan2(3 * j, 7);
    for (let k = -3; k <= 3; k++) box(r, iron, x, y - 0.11 + (k * j * 3) / 7, -27 - k, 0.12, 0.22, 0.08);
  }
  arch(r, -17.6, 9, -20.72, 5.95, 4.83);
  for (const [x, z] of [
    [-20.76, -18],
    [-20.76, -15.6],
  ])
    windowBay(r, x, 5.56, z, pi / 2, 1.35, 3.4);
  // Küche und Schreibstube.
  gable(r, -13, 4.89, -9, 10.5, 10.3, 2.7);
  box(r, stone, -16.57, 5.33, -9, 1.36, 7.4, 1.43, 'wall');
  box(r, beam, -16.57, 9.12, -9, 1.75, 0.28, 1.71);
  for (const z of [-5.5, -12.7]) windowBay(r, -7.7, 2.38, z, pi / 2);
  box(r, iron, -15.76, 1.14, -9, 0.12, 1.52, 2.8);
  for (let i = 0; i < 5; i++) {
    const x = -15.42,
      z = -8 - i * 0.52;
    part(r, 'cone', i % 2 ? 0xff6e28 : 0xffbf49, x, 0.36, z, 0.3, 0.72 + i * 0.052, 0.36, 'glow');
    if (i % 2) kettle(r, x, 1.03, z, 0.8);
  }
  for (const z of [-10, -8]) cyl(r, iron, -15.38, 1.87, z, 0.046, 1.17, 0.046);
  box(r, iron, -15.38, 2.44, -9, 0.09, 0.09, 2.86);
  const cart = group(r, -6.15, 0, -7.59);
  cart.rotation.y = 0.26;
  for (const j of [-1, 1]) {
    wheel(cart, 0, 0.58, 0.83 * j, 1.24);
    box(cart, wood, 0.42, 0.59, j * 0.56, 3.36, 0.12, 0.11);
  }
  box(cart, wood, -0.28, 0.85, 0, 1.91, 0.18, 1.53);
  for (const j of [-1, 1]) {
    box(cart, wood, -0.28, 1.12, j * 0.74, 1.98, 0.49, 0.07);
    box(cart, beam, -0.28 + j * 0.96, 1.12, 0, 0.07, 0.49, 1.57);
  }
  for (let k = 0; k < 3; k++) {
    const x = -0.79 + 0.52 * k;
    orb(cart, 0xcfac7c, x, 1.45, 0.14, 0.71, 1.11, 0.82);
    cyl(cart, bronze, x, 1.93, 0.14, 0.17, 0.16, 0.17);
  }
  for (let i = 0; i < 6; i++) {
    box(r, wood, -17.6, 6.35 + i * 0.51, -34, 5, 0.085, 0.48);
    for (let k = 0; k < 15; k++)
      box(
        r,
        [0x773d28, 0x32443b, 0xb69467, 0x973734][(i + k) % 4],
        -19.78 + 0.309 * k,
        6.56 + i * 0.51,
        -33.98,
        0.265,
        0.31 + (k % 3) * 0.047,
        0.31
      );
  }
  const book = group(r, -6.5, 3, -15.6);
  cyl(book, beam, 0, 0.49, 0, 0.22, 1, 0.22);
  box(book, wood, 0, 1.03, 0, 1.32, 0.12, 0.74).rotation.x = 0.27;
  for (const j of [-1, 1]) box(book, 0xf6d9a2, 0.257 * j, 1.15, 0, 0.51, 0.064, 0.69).rotation.x = 0.27;
  for (const [x, s] of [
    [-0.31, 0.32],
    [0, 0.15],
    [0.29, 0.24],
  ])
    part(book, 'taper', bronze, x, 1.31, 0, s, s, s).rotation.x = pi;
  // Die drei Töne sind als grosse, kleine und mittlere Silhouette am Pult lesbar.
  for (const [x, y, z] of [
    [-16, 3, 18],
    [12.1, 3, 21.8],
    [-17.5, 9, 21.98],
  ]) {
    ring(r, bronze, x, y + 0.032, -z, 2.57, true);
  }
  // Speisesaal und oberer Chor.
  gable(r, 20.5, 9.03, -21, 11.1, 14.27, 3.16);
  for (const z of [-16, -19.6, -22.4]) windowBay(r, 25.7, 6.5, z, -pi / 2, 1.34, 2.56);
  for (const x of [17.24, 18.72, 20.14, 21.53, 23.03]) {
    cyl(r, coping, x, 4.065, -23.31, 0.66, 0.064, 0.66);
    orb(r, 0xc57a44, x, 4.19, -23.31, 0.5, 0.24, 0.34);
    cyl(r, bronze, x - 0.46, 4.16, -23.63, 0.22, 0.31, 0.22);
  }
  wheel(r, 17.65, 4.14, -14.4, 1.92);
  // Von beiden Halten sieht man, welches Rad die Lastplatte freigibt.
  for (const x of [17.4, 17.9]) {
    cyl(r, bronze, x, 6.58, -14.42, 0.055, 4.5, 0.055);
    box(r, beam, (x + 23.8) / 2, 8.69, -14.44, 23.8 - x, 0.12, 0.23);
  }
  for (let j = 0; j < 4; j++) box(r, iron, 20.99, 3.024, -19.5 + (j - 1.5) * 0.44, 5.38, 0.043, 0.059);
  for (const z of [-31, -23, -15, -8.2])
    for (const x of [26.47, 29.63]) box(r, wood, x, 7.79, z, 0.22, 3.6, 0.22);
  gable(r, 28, 9.6, -21, 28, 4.56, 1.43, pi / 2);
  gable(r, 5.5, 11.85, -32.5, 29.3, 9.2, 3.6);
  for (const x of [-3.5, 15, 6]) arch(r, x, 6, x === 6 ? -35 : -31.61, 4, 4.44);
  for (const x of [-3.6, 14.8, 23]) windowBay(r, x, 9.3, -36.67, 0, 1.7, 2.9);
  for (const x of [-6, 1, 10, 17]) {
    windowBay(r, x, 9.66, -27.74, 0, 2.11, 2.83);
    for (const j of [-1, 1]) box(r, stone, x + j * 1.26, 9.36, -27.95, 0.3, 4.52, 0.4, 'wall');
  }
  for (const x of [1.77, 10.21]) {
    for (let k = 0; k < 5; k++) {
      const z = -32.3 - k * 0.9;
      box(r, wood, x, 6.93, z, 0.14, 1.81, 0.84);
      box(r, copper, x, 7.72, z, 0.16, 0.054, 0.85);
      cyl(r, 0xf4dfb2, x, 8.13, z, 0.114, 0.55, 0.114);
      part(r, 'gem', light, x, 8.46, z, 0.12, 0.21, 0.12, 'glow');
    }
  }
  for (const j of [-1, 1]) box(r, beam, 6 + j * 1.52, 6.042, -34.8, 0.064, 0.02, 11.61);
  box(r, 0x87372a, 6, 6.018, -34.8, 3.14, 0.034, 11.61);
  for (const x of [4.58, 7.42]) box(r, gold, x, 6.044, -34.8, 0.066, 0.017, 11.6);
  for (const z of [-36.5, -38.6, -40.4]) arch(r, 6, 6, z, 3.63, 4.74);
}

function hoist(root, r, l) {
  const deck = group(root, 23.5, 0, -11.5);
  for (let j = 0; j < 12; j++) {
    box(deck, j % 2 ? 0x97613a : 0xab794d, 0, -0.09, -2.5 + ((j + 0.5) * 5) / 12, 4.98, 0.18, 0.403);
  }
  for (const j of [-1, 1]) {
    box(deck, beam, 1.9 * j, -0.266, 0, 0.34, 0.25, 5.17);
    box(deck, copper, 2.2 * j, 0.019, 0, 0.085, 0.034, 4.92);
    box(deck, wood, 2.19 * j, 0.53, 2.23, 0.19, 1.17, 0.19);
    for (let k = 0; k < 2; k++)
      cyl(r, 0xb7925b, 23.5 + j * 2.18, 4.75, -11.5 + (k - 0.5) * 4.36, 0.095, 9.5, 0.095);
  }
  box(deck, wood, 0, 0.92, 2.23, 4.55, 0.17, 0.17);
  cyl(deck, copper, 0, 0.76, 0.78, 0.14, 1.52, 0.14);
  ring(deck, gold, 0, 1.41, 0.78, 0.62);
  batch(deck);
  const cogs = [];
  for (const x of [21.12, 25.88]) {
    for (const z of [-9.13, -13.88]) {
      box(r, beam, x, 4.96, z, 0.33, 9.92, 0.33);
      for (const y of [0.39, 3.46, 6.28, 9.44]) box(r, iron, x, y, z, 0.39, 0.36, 0.39);
    }
    box(r, wood, x, 9.55, -11.5, 0.5, 0.53, 5.77);
    cogs.push(wheel(root, x, 9.3, -8.68, 1.27));
  }
  box(r, wood, 23.5, 9.65, -9, 5.58, 0.53, 0.51);
  gable(r, 23.5, 9.86, -11.4, 5.55, 5.97, 1.93);
  const chains = [],
    doors = [];
  for (const b of l.walls) {
    if (b.type !== 'gate') continue;
    const g = group(root, b.x, b.base, -b.z);
    g.rotation.y = b.w < b.d ? pi / 2 : 0;
    if (b.finish === 'chain') {
      for (let i = 0; i < 2; i++) box(g, i ? copper : beam, 0, 0.44 + i * 0.57, 0, 4.95, 0.128, 0.095);
      for (const x of [-2.15, 2.15]) box(g, iron, x, 0.74, 0, 0.1, 1, 0.1);
      chains.push({ g, b });
    } else {
      const width = Math.max(b.w, b.d);
      for (let n = 0; n < 10; n++)
        box(g, n % 2 ? wood : 0x805338, width * ((n + 0.5) / 10 - 0.5), 2, 0, width * 0.097, 4, 0.34);
      for (const y of [0.3, 2.12, 3.7]) box(g, iron, 0, y, 0, width, 0.21, 0.44);
      for (const j of [-1, 1]) {
        ring(g, gold, 0, 2, 0.24 * j, 1.45);
        paw(g, 0, 2, 0.25 * j, 0.9);
      }
      doors.push({ g, b });
    }
    batch(g);
  }
  // Die Rufleinen sitzen an Streben des Schachtgerüsts.
  for (const [x, y, z, w, d] of [
    [20.4, 3.4, -11.5, 1.8, 0.19],
    [23.5, 6.4, -14.6, 0.19, 2.2],
    [26.7, 9.4, -11.5, 2, 0.19],
  ])
    box(r, beam, x, y, z, w, 0.21, d);
  const ropes = [];
  for (const o of l.items.filter((t) => t.kind === 'callLift')) {
    const cord = group(root, o.x, o.y, -o.z);
    cyl(cord, bronze, 0, 2.15, 0, 0.069, 2.48, 0.069);
    ring(cord, gold, 0, 0.97, 0, 0.57);
    for (let j = 0; j < 3; j++) cyl(cord, ochre, 0, 1.28 + j * 0.106, 0, 0.142, 0.077, 0.142);

    ropes.push({ cord, o });
    batch(cord);
  }
  return (s) => {
    const f = s.hoist;
    deck.position.y = f.y;
    for (const cog of cogs) cog.rotation.z = f.y * 1.7;
    for (const { g, b } of doors) {
      g.visible = !b.disabled;
      g.position.y = b.base;
    }
    for (const { g, b } of chains) g.visible = !b.open;
    for (const { cord, o } of ropes) cord.visible = f.y !== o.y || !s.locks[1].done;
  };
}

export function monasteryArt(root, l) {
  const r = group(root);
  buildStonework(r, l);
  buildCloister(r);
  const move = hoist(root, r, l);
  const belfry = group(root, -18.22, 19.35, -21.55);
  cyl(belfry, iron, 0, -0.69, 0, 0.21, 1.49, 0.21);
  part(belfry, 'taper', bronze, 0, -2.19, 0, 2.64, 2.16, 2.64, 'metal').rotation.x = pi;
  for (const y of [-2.64, -3.22])
    cyl(belfry, gold, 0, y, 0, y === -2.64 ? 2.66 : 2.96, 0.17, y === -2.64 ? 2.66 : 2.96, 'metal');
  orb(belfry, copper, 0, -3.42, 0, 0.68);
  batch(belfry);
  batch(r);
  const sky = alpineSky();
  root.parent.fog.color.setHex(0xbb9891);
  root.parent.fog.density = 0.015;
  return (g) => {
    if (g.world?.scene === root.parent) g.world.sky = sky;
    const { s } = g,
      f = s.hoist;
    move(s);
    const t = s.time - (f.struck ?? -8);
    belfry.rotation.z = f.bell === 0 ? 0.44 * Math.sin(t * 4.8) * Math.exp(-t * 0.82) : 0;
  };
}

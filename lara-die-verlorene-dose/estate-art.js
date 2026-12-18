// Architecture for the two maps whose original footprint is retained. All x/z
// positions below use the simulation's north-positive convention.
import { T, box, group, cyl, orb, part, ring, glow, batch, pi } from './art.js';

const oak = 0x643e29,
  pine = 0x985c32,
  ivory = 0xf1dbb0,
  copper = 0xbb743b,
  iron = 0x263b40;
const sides = [-1, 1];
const panel = (p, c, x, y, z, w, h, d, mode) => box(p, c, x, y, -z, w, h, d, mode);
const post = (p, c, x, y, z, w, h) => cyl(p, c, x, y, -z, w, h, w);

function frame(p, x, y, z, width, height, angle = 0, shutters = false) {
  const r = group(p, x, y, -z);
  r.rotation.y = angle;
  box(r, oak, 0, 0, 0, width + 0.18, height + 0.21, 0.081);
  box(r, 0x92bfc1, 0, 0, 0.055, width, height, 0.045, 'glow');
  for (const s of sides) {
    box(r, ivory, width * 0.48 * s, 0, 0.096, 0.087, height, 0.06);
    box(r, ivory, 0, height * 0.47 * s, 0.098, width, 0.083, 0.084);
    if (shutters) {
      box(r, 0x235246, s * width * 0.727, 0, 0.017, 0.345 * width, height, 0.119);
      for (let i = -3; i <= 3; i++)
        box(
          r,
          0x356d59,
          s * width * 0.727,
          (i * height) / 8,
          0.092,
          width * 0.302,
          height * 0.075,
          0.055
        ).rotation.x = 0.24;
    }
  }
  box(r, oak, 0, 0, 0.102, 0.082, height, 0.066);
  box(r, oak, 0, height * 0.138, 0.105, width, 0.071, 0.066);
  box(r, pine, 0, -height * 0.53, 0.106, width + 0.29, 0.113, 0.23);
}

function spruce(r, x, z, h, y = 0) {
  post(r, oak, x, y + 0.22 * h, z, h * 0.061, h * 0.5);
  for (let j = 0; j < 4; j++)
    part(
      r,
      'cone',
      [0x23473d, 0x315a42, 0x426e51, 0x537d56][j],
      x,
      y + h * (0.38 + 0.152 * j),
      -z,
      h * (0.54 - 0.088 * j),
      h * 0.44,
      h * (0.54 - 0.088 * j)
    ).rotation.y = j * 0.67;
}

function villa(root, level) {
  const inside = group(root),
    terrace = group(root),
    range = group(root);
  // Keep all floor elevations, collision faces, crawl spaces and original openings.
  for (const b of level.walls) {
    if (b.type === 'wall' || b.type === 'lintel') b.color = b.z > 30 ? 0xae9970 : 0xf3dba9;
    if (b.type === 'floor' && b.top === 0) b.color = b.z > 37 ? 0x809260 : 0xad8359;
    if (b.type === 'floor' && b.top < 0) b.color = 0x5395a3;
    if (b.type === 'floor' && b.top > 0) b.color = 0xad8050;
    if (b.type === 'step') b.color = 0xb9d9d0;
  }
  // Larch planks in the maisonette. The kitchen and garage have their own floors.
  for (const [x, z, w, d] of [
    [0, 12, 13.72, 24],
    [-14, 6, 13.56, 11.38],
  ]) {
    const n = Math.round(w / 0.43),
      step = w / n;
    for (let i = 0; i < n; i++)
      panel(
        inside,
        [0xa36538, 0xb47a4e, 0xb1703f, 0x9e643d, 0xb47849][(i * 3) % 5],
        x - w / 2 + step * (i + 0.5),
        0.003,
        z,
        step - 0.012,
        0.009,
        d
      );
    for (let k = 0; k < 4; k++) panel(inside, oak, x, 0.009, z + (d * (k - 1.5)) / 4, w, 0.003, 0.013);
  }
  for (let i = 0; i < 12; i++)
    for (let k = 0; k < 10; k++)
      panel(
        inside,
        (i + k) % 2 ? 0xb9b79c : 0x78594a,
        7.82 + i * 1.14,
        0.002,
        1 + k * 1.05,
        1.132,
        0.012,
        1.041
      );
  panel(inside, 0x675f54, 14, 0.002, 18, 13.6, 0.013, 11);
  for (const x of [12.7, 17.3]) panel(inside, ivory, x, 0.011, 18, 0.074, 0.007, 10);
  // The main trusses span the tall hall. The west roof clears the mezzanine.
  for (const x of [-14, 0, 14]) {
    const eave = x < 0 ? 6.42 : 4.42;
    for (const side of sides) {
      const slope = panel(inside, 0x414b51, x + 3.74 * side, eave + 1.17, 12, 8.05, 0.205, 25.8);
      slope.rotation.z = -side * 0.315;
      for (let k = 0; k < 7; k++) {
        const z = 0.24 + k * 3.94;
        panel(inside, oak, x + 3.46 * side, eave + 1.01, z, 7.54, 0.217, 0.215).rotation.z = -side * 0.315;
      }
    }
    panel(inside, oak, x, eave + 2.19, 12, 0.25, 0.3, 25.7);
    for (const z of [0.18, 23.76]) {
      panel(inside, pine, x, eave - 0.073, z, 14, 0.27, 0.37);
      for (let k = -7; k <= 7; k++) {
        const height = 2.19 - 0.302 * Math.abs(k);
        panel(inside, k % 3 === 0 ? pine : oak, x + k * 0.917, eave + height * 0.5, z, 0.922, height, 0.125);
      }
    }
  }
  for (const j of sides) {
    // In the existing floor plan the end walls sit directly on x = ±21 m.
    panel(inside, ivory, 21.08 * j, 2.15, 12, 0.167, 4.32, 24.05);
    panel(inside, pine, 20.946 * j, 0.28, 12, 0.127, 0.54, 24.03);
    for (const z of [2.12, 6.12, 10.12, 14.62, 18.62, 22.22])
      frame(inside, 20.946 * j, 2.22, z, 1.85, 2.041, (-j * pi) / 2);
    for (const z of [0.22, 4.18, 7.82, 12.16, 16.27, 19.76, 23.839]) {
      panel(inside, oak, 6.97 * j, 2.03, z, 0.494, 4.07, 0.234);
      panel(inside, oak, 20.95 * j, 2.17, z, 0.35, 4.32, 0.293);
    }
    for (const z of [3.05, 9.27, 14.93, 21.23]) {
      const x = 9.13 * j;
      panel(inside, oak, x, 4.193, z, 4.127, 0.214, 0.21);
    }
    for (const z of [6, 18]) {
      panel(inside, oak, 7 * j, 3.84, z, 0.621, 0.349, 4.17);
      for (const a of sides)
        panel(inside, pine, 7 * j, 3.56, z + 1.648 * a, 0.453, 0.19, 1.16).rotation.x = -a * 0.63;
    }
  }
  // Hanging lamps, vaulted library and the opening at the ladder.
  for (const z of [5.8, 14.81, 20.04]) {
    post(inside, oak, 0, 3.943, z, 0.043, 0.88);
    ring(inside, 0xbd8b49, 0, 3.49, -z, 1.41, true);
    for (let k = 0; k < 6; k++) {
      const a = (k * pi) / 3,
        x = 0.618 * Math.sin(a),
        at = z + 0.618 * Math.cos(a);
      post(inside, copper, x, 3.564, at, 0.164, 0.135);
      panel(inside, 0xffdb8f, x, 3.692, at, 0.139, 0.217, 0.139, 'glow');
    }
    glow(root, 0, 3.38, -z, 3.8, 0xffb769, 0.21);
  }
  for (const j of sides) {
    panel(inside, oak, -14 + j * 3.52, 4.042, 5.459, 4.952, 0.107, 0.136);
    for (let k = 0; k <= 8; k++)
      panel(inside, pine, -14 + j * (1.083 + 0.605 * k), 3.57, 5.462, 0.074, 0.919, 0.084);
    frame(inside, -14 + j * 2.61, 4.825, 0.071, 2.7, 1.74, pi);
  }
  // Inventory shelves stop above the garage and kitchen work areas. No furniture
  // is placed on traversable ground that lacks a corresponding solid.
  for (let n = 0; n < 6; n++) {
    const x = 8.62 + n * 2.04;
    panel(inside, pine, x, 2.806, 0.185, 1.982, 1.341, 0.264);
    panel(inside, oak, x, 2.812, 0.322, 1.738, 1.107, 0.043);
    panel(inside, ivory, x, 2.808, 0.364, 1.531, 0.897, 0.051);
    panel(inside, iron, x + 0.665, 2.511, 0.418, 0.057, 0.195, 0.044);
    for (let k = 0; k < 4; k++) panel(inside, 0x506467, x, 0.771 + k * 0.603, 12.583, 1.98, 0.569, 0.079);
  }
  for (let i = 0; i < 7; i++) {
    const y = 1.14 + i * 0.321;
    panel(inside, 0x716f62, 14, y, 23.44, 7.26, 0.3, 0.085);
    for (const j of sides) panel(inside, iron, 14 + j * 3.37, y, 23.355, 0.099, 0.313, 0.092);
  }
  for (const x of [11.62, 14, 16.38]) frame(inside, x, 2.633, 23.306, 1.91, 0.542);
  for (const x of [-18.5, -13.9, -9.7, -4.52, 4.52, 9.7, 13.9, 18.5]) {
    frame(terrace, x, 2.281, 24.546, 1.85, 2.12, pi, true);
    panel(terrace, oak, x, 0.717, 24.545, 1.98, 0.523, 0.099);
  }
  for (const x of [-19.8, -14.4, -7.1, -2.23, 2.23, 7.1, 14.4, 19.8])
    panel(terrace, oak, x, 2.04, 24.51, 0.236, 4.11, 0.196);
  // Terrace stones and lap lines sit flush with the basin floor.
  for (const j of sides) {
    for (let k = 0; k < 12; k++) {
      panel(
        terrace,
        k % 2 ? 0xaf8960 : 0xb7946c,
        4 + j * 7.513,
        0.013,
        26.976 + k * 0.953,
        0.693,
        0.027,
        0.933
      );
      panel(terrace, 0x315969, 4 + j * 3.997, -2.986, 26.976 + k * 0.953, 0.138, 0.018, 0.953);
    }
    for (let k = 0; k < 15; k++)
      panel(terrace, ivory, -2.51 + k * 0.93, 0.017, 32.25 + j * 5.874, 0.91, 0.029, 0.29);
    for (let k = 0; k < 31; k++) {
      const x = j * (21.7 + 0.74 * Math.sin(k * 0.89) ** 2),
        z = 24.814 + k * 0.976;
      orb(
        terrace,
        k % 2 ? 0x3a6141 : 0x4b7848,
        x,
        1.079,
        -z,
        1.363,
        1.01 + 0.396 * Math.sin(k * 2.31),
        1.608
      );
      if (k % 4 === 0) spruce(terrace, x + 3 * j, z, 4.42 + 1.927 * Math.cos(k));
    }
  }
  for (let n = 0; n < 19; n++) {
    const x = -18 + n * 2.13;
    if (x > -3.3 && x < 11.2) continue;
    for (let k = 0; k < 6; k++) {
      const z = 26.08 + k * 2.012;
      panel(terrace, (k + n) % 2 ? 0x668344 : 0x6d8949, x, 0.005, z, 2.14, 0.015, 2.024);
    }
  }
  for (let i = 0; i < 8; i++)
    panel(terrace, 0xae976f, -5 + 0.181 * Math.sin(i), 0.022, 25.848 + i * 1.688, 2.17, 0.03, 1.496);
  for (const x of [-11.38, 11.38]) {
    const r = group(range, x, 0, -65);
    box(r, 0x7e543a, 0, 1, 0, 5.8, 2, 4.19);
    for (const j of sides) {
      box(r, iron, 1.614 * j, 2.48, 0, 3.52, 0.18, 4.81).rotation.z = -j * 0.346;
      box(r, 0xffc881, j * 1.36, 1.14, 2.13, 0.86, 0.897, 0.15, 'glow');
    }
  }
  panel(range, 0x3c8397, 0, -0.65, 80, 118, 0.13, 54);
  for (let k = -6; k <= 6; k++) {
    const h = 11 + Math.abs(sinSeed(k)) * 13;
    const m = group(range, k * 8.8, -2, -(67 + 8 * Math.cos(k)));
    m.rotation.z = 0.223 * sinSeed(k);
    part(m, 'cone', 0x405b65, 0, h * 0.5, 0, 21, h, 15);
    part(m, 'cone', 0xd7e6dc, 0, h * 0.885, 0, 6.741, h * 0.257, 5.43);
    spruce(range, k * 4.11, 56.721, 5.111 + sinSeed(k * 3) * 2);
  }
  batch(inside);
  batch(terrace);
  batch(range);
  const lamp = new T.PointLight(0xffca80, 24, 9, 1.7);
  root.add(lamp);
  return ({ s }) => {
    const p = s.p;
    lamp.position.set(Math.round(p.x / 14) * 14, 3.681, p.z < 10 ? -5.8 : -17.1);
    lamp.intensity = 24 * Math.max(0, Math.min(1, (25 - p.z) / 4));
    inside.visible = p.z < 48;
    range.visible = p.z > 18;
  };
}
const sinSeed = (i) => Math.sin(2.381 * i + 0.831);

// Cast-iron waterworks. Rotors and floats follow the simulation; they never
// decide whether a valve or door is usable.
function wheel(parent, x, y, z, size, turn) {
  const disc = group(parent, x, y, -z);
  disc.rotation.y = turn;
  const rotor = group(disc);
  for (const [c, r] of [
    [iron, 1],
    [copper, 0.885],
    [0x648a73, 0.724],
    [copper, 0.229],
  ])
    ring(rotor, c, 0, 0, 0, size * r);
  for (let i = 0; i < 8; i++) {
    const q = group(rotor);
    q.rotation.z = (i * pi) / 4;
    box(q, 0xb2784b, 0, size * 0.251, 0, size * 0.041, size * 0.374, size * 0.064);
    box(q, iron, 0, size * 0.463, 0, size * 0.16, size * 0.059, size * 0.084);
    orb(q, 0xd9ab64, 0, size * 0.406, size * 0.046, size * 0.038);
  }
  cyl(rotor, iron, 0, 0, 0, size * 0.145, size * 0.156, size * 0.145).rotation.x = pi / 2;
  batch(rotor);
  return rotor;
}
function aqueduct(root, l) {
  const stone = group(root),
    service = group(root),
    reef = group(root);
  const verde = 0x397c76,
    dark = 0x204848,
    glowBlue = 0x96e3d9;
  const floats = [],
    wheels = [],
    lamps = [];
  const lantern = (r, x, y, z) => {
    post(r, iron, x, y, z, 0.236, 0.48);
    panel(r, glowBlue, x, y, z, 0.265, 0.318, 0.258, 'glow');
    for (const j of sides) post(r, copper, x, y + j * 0.221, z, 0.322, 0.089);
    const light = glow(root, x, y, -z, 1.72, 0x70fff0, 0.29);
    lamps.push(light);
  };
  for (const b of l.walls) {
    if (b.type === 'wall' || b.type === 'lintel') b.color = b.base < 0 ? 0x326a65 : 0x47766b;
    if (b.type === 'floor' && b.top === 0) b.color = 0x9a9d7c;
    if (b.top < 0) b.color = 0x39726b;
  }
  for (const base of [0, 46]) {
    const pool = l.pools.find((p) => p.x === 0 && Math.abs(p.z - base - 11.25) < 0.1);
    const gauge = group(root, 0, 0, -(base + 11.25));
    for (const j of sides) {
      const x = j * 14.807;
      // Height markers beside the water, on the retaining walls and outside the landing zones.
      post(stone, copper, x, -1.44, base + 11.19, 0.143, 4.28);
      panel(stone, iron, x, -1.42, base + 11.629, 0.133, 4.2, 0.58);
      for (let k = 0; k < 16; k++)
        panel(
          stone,
          k % 4 === 0 ? 0xf8da8b : 0x92bcaa,
          x - j * 0.082,
          -3.203 + 0.25 * k,
          base + 11.753,
          0.061,
          0.055,
          k % 4 === 0 ? 0.481 : 0.251
        );
      cyl(gauge, 0xf3be68, x, 0, 0.067, 0.311, 0.14, 0.31);
      box(gauge, 0xfcdf8b, x - j * 0.133, 0, -0.41, 0.084, 0.084, 0.843, 'glow');
      for (const d of [6.472, 16.03]) {
        for (let k = -7; k <= 7; k++) {
          const x = k * 1.88;
          panel(stone, k % 2 === 0 ? 0xb09567 : 0xa3a378, x, -0.106, base + d, 1.836, 0.23, 0.161);
          panel(stone, verde, x, -0.368, base + d, 1.797, 0.25, 0.095);
        }
      }
      // Overhead inlet manifold carried by the two bridge piers.
      const atop = base + 9;
      panel(stone, iron, 6 * j, 2.78, atop, 6.03, 0.227, 1.016);
      for (const dx of [-2.7, -1.44, -0.19, 1.04, 2.29]) {
        panel(stone, verde, j * 6 + dx, 0.561, atop - 0.464, 0.187, 4.18, 0.117);
        for (const y of [-1.35, 0.317, 2.518]) orb(stone, copper, j * 6 + dx, y, 0.534 - atop, 0.162);
      }
      panel(stone, copper, 6 * j, -1.52, atop, 6.022, 0.157, 0.966);
      panel(stone, glowBlue, 6 * j, -1.454, atop - 0.513, 5.871, 0.04, 0.045, 'glow');
      lantern(stone, j * 7.96, 2.09, atop - 0.611);
      const shaft = post(stone, verde, j * 6, 4.79, atop, 0.363, 4.026);
      for (const y of [3.039, 4.23, 6.451]) post(stone, copper, shaft.position.x, y, atop, 0.531, 0.132);
      post(stone, verde, j * 10.49, 6.731, atop, 0.389, 9.27).rotation.z = pi / 2;
      // Mooring jetties follow the playable shape, so no railing blocks a jump.
      for (let k = 0; k < 16; k++)
        panel(
          stone,
          k % 3 === 0 ? 0x875237 : 0x9c6646,
          10 * j,
          0.385,
          base + 6.792 + k * 0.591,
          2.984,
          0.021,
          0.562
        );
      for (const dx of [-1.32, 1.32])
        panel(stone, iron, j * 10 + dx, 0.404, base + 11.25, 0.091, 0.019, 9.421);
      for (const k of [0, 1, 2, 3, 4]) {
        const mid = base + 1.937 + k * 4.56;
        panel(stone, dark, j * 14.612, 6.63, mid, 0.842, 0.665, 0.74);
        panel(stone, verde, j * 13.1, 7.294, mid, 4.92, 0.57, 0.473).rotation.z = -j * 0.39;
      }
    }
    floats.push({ gauge, pool });
  }
  // This dry hall houses the main flywheel and a smaller geared return.
  const shaft = post(stone, verde, 0, 6.68, 34, 0.546, 29.82);
  shaft.rotation.z = pi / 2;
  for (const j of sides) {
    for (const z of [24.71, 31.21, 38.51, 43.48]) {
      panel(stone, dark, j * 14.69, 5.764, z, 0.487, 4.18, 0.739);
      panel(stone, copper, j * 14.48, 7.534, z, 1.206, 0.181, 0.913);
      panel(stone, verde, j * 11.92, 8.299, z, 7.001, 0.412, 0.486).rotation.z = -0.22 * j;
    }
    for (const k of [0, 1, 2]) {
      const z = 29 + 4.765 * k;
      post(stone, verde, j * 14.718, 5.749, z, 0.356, 5.019);
      lantern(stone, j * 14.292, 4.097, z);
    }
  }
  wheels.push(wheel(root, -14.454, 4.12, 38.6, 5.661, pi / 2));
  wheels.push(wheel(root, -14.348, 5.075, 34.66, 2.782, pi / 2));
  wheels.push(wheel(root, 4.39, 6.52, 44.021, 2.84, 0));
  for (const [x, z] of [
    [-18, 27],
    [21, 48.5],
  ]) {
    const west = x < 0,
      h = west ? -1.48 : -1.76,
      width = west ? 1.15 : 2;
    // Torn copper edge and bands identify the low lintel from either direction.
    for (const j of sides) {
      panel(service, copper, x, h + 0.092, z + j * (width * 0.5 + 0.013), 3.987, 0.17, 0.084);
      panel(service, glowBlue, x, h + 0.209, z + j * (width * 0.5 + 0.033), 3.91, 0.043, 0.063, 'glow');
      for (let i = 0; i < 5; i++) {
        const y = h + 0.521 + i * 0.43;
        panel(service, verde, x, y, z + j * (width * 0.5 + 0.02), 3.981, 0.199, 0.055);
      }
    }
  }
  for (const [x, start, n] of [
    [-18, 22.465, 4],
    [21, 34.127, 8],
  ]) {
    const west = x < 0;
    const span = west ? 15.8 : 31.3,
      top = west ? 6.15 : 5.14;
    for (const j of sides) {
      post(service, verde, x + j * 1.53, top, start + span * 0.45, 0.225, span).rotation.x = pi / 2;
      for (let k = 0; k < n; k++) {
        const z = start + k * 3.961;
        panel(service, iron, x, top + 0.141, z, 3.979, 0.212, 0.271);
        if (k % 2 === (j > 0 ? 1 : 0)) lantern(service, x + 1.84 * j, west ? -2.01 : -0.836, z + 1.297);
      }
    }
  }
  // Low relief growth stays close to the tank walls and off the escape ladders.
  for (const [x, z, y] of [
    [-28.57, 17.343, -3.09],
    [-19.828, 29.03, -3.58],
    [22.786, 54.73, -2.78],
    [14.78, 13.262, -3.594],
    [-14.455, 56.123, -3.573],
  ]) {
    for (let k = 0; k < 9; k++) {
      const az = z + sinSeed(k * 3.33) * 2.467,
        h = 0.4 + 0.77 * Math.abs(sinSeed(k * 5));
      part(reef, 'rock', k % 2 ? 0x435c57 : 0x284f4d, x, y + 0.109, -az, 0.714, 0.578, 0.821);
      for (const j of sides) {
        const branch = part(
          reef,
          'cone',
          k % 2 ? 0xc56848 : 0xcf9b6d,
          x,
          y + 0.246 + h * 0.46,
          -az,
          0.138,
          h,
          0.168
        );
        branch.rotation.x = j * (0.277 + 0.288 * Math.sin(k));
      }
    }
  }
  batch(stone);
  batch(service);
  batch(reef);
  const lamp = new T.PointLight(0x65fff2, 19, 8, 1.6);
  root.add(lamp);
  return ({ s }) => {
    const p = s.p,
      mechanism = s.locks[1];
    for (const { gauge, pool } of floats) gauge.position.y = pool.y + 0.108;
    for (const [i, w] of wheels.entries()) {
      const rate = mechanism.done ? 0.37 : 0;
      w.rotation.z = (mechanism.dial * 0.785 + s.time * rate) * [1, -2, 0.81][i];
    }
    lamp.position.set(p.x, p.y + 1.13, -p.z - 1.23);
    lamp.intensity = p.y < -0.55 ? 13 : 0;
    service.visible = Math.abs(p.x) > 7.12;
    reef.visible = p.y < 1.12;
    lamps.forEach((o) => (o.visible = Math.hypot(o.position.x - p.x, o.position.z + p.z) < 18));
  };
}

export function estateArt(root, l) {
  return l.id === 0 ? villa(root, l) : aqueduct(root, l);
}

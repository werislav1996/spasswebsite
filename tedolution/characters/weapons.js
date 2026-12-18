import {
  fabricate,
  steel,
  gold,
  trim,
  dark,
  black,
  red,
  blue,
  bone,
  iron,
  cyan,
  metal,
  paint,
  glow,
  cloth,
  signs,
} from './forge.js';

const length = [0.96, 1.12, 1.06, 0.97, 0.84, 0.87, 1.18, 1.47, 0.93, 1.09, 0.44, 0.4];
const accent = [
  gold,
  iron,
  bone,
  0x48cbff,
  0xffc34f,
  0xff6627,
  gold,
  0x98edff,
  red,
  0xa5a4ff,
  bone,
  0x59e9ff,
];
function firearm(i, { plate: p, rod: r, bulge: e, arc, bone: b, use }) {
  const side = i >= 10,
    d = length[i],
    a = accent[i],
    h = side ? 0.085 : 0.12,
    mid = side ? 0.17 : 0.33;
  const casing = [
    blue,
    dark,
    0x717975,
    0x234d65,
    iron,
    red,
    dark,
    0x344957,
    0x566647,
    0x412c47,
    0x9d814b,
    blue,
  ][i];
  const tube = (c, z, z2, r0, r1 = r0, m = metal, x = 0, y = h) =>
    r(c, [x, y, -z], [x, y, -z2], r0, r1, m, 12);
  p(black, 0, 0, 0, 0.109, 0.244, 0.125, cloth);
  if (!side) {
    arc(
      steel,
      [
        [0, -0.048, -0.054],
        [0, -0.064, -0.118],
        [0, 0.067, -0.135],
      ],
      0.013
    );
    r(gold, [0, 0.056, -0.089], [0, -0.022, -0.072], 0.012);
    for (let j = 0; j < 5; j++)
      p(j === 0 || j === 4 ? gold : steel, 0, 0.193, 0.061 - j * 0.061, 0.074, 0.071, 0.033, metal);
    p(dark, 0, 0.233, -0.062, 0.106, 0.018, 0.317, metal);
  }
  p(casing, 0, h, -mid * 0.45, side ? 0.135 : 0.22, side ? 0.115 : 0.21, mid * 1.66);
  p(steel, 0, h * 1.69, -mid * 0.55, side ? 0.14 : 0.23, 0.05, mid * 1.56, metal);
  for (const s of signs) {
    p(gold, s * (side ? 0.069 : 0.107), h, -mid * 0.58, 0.014, 0.064, mid * 0.95, metal);
    for (let j = 0; j < 4; j++)
      p(black, s * (side ? 0.074 : 0.112), h, -mid * (0.24 + j * 0.17), 0.019, 0.041, 0.014);
  }
  if (!side) {
    p(dark, 0, h * 0.91, 0.176, 0.157, 0.16, 0.24);
    p(black, 0, h * 0.86, 0.32, 0.172, 0.213, 0.084, cloth);
    p(gold, 0, h * 0.91, 0.27, 0.167, 0.18, 0.022, metal);
    p(black, 0, h * 0.15, -0.36, 0.143, 0.12, 0.18, cloth);
  }
  tube(black, 0.15, d - 0.03, side ? 0.048 : 0.075);
  if (i === 0 || i === 1 || i === 2) {
    p(steel, 0, h, -d + 0.121, 0.207, 0.219, 0.116, metal);
    p(gold, 0, h, -d + 0.082, 0.221, 0.165, 0.021, metal);
    for (const s of signs)
      for (let j = 0; j < 3; j++) p(black, s * 0.106, h + 0.057 - j * 0.057, -d + 0.113, 0.016, 0.024, 0.076);
    p(steel, 0, 0.242, -d + 0.139, 0.03, 0.067, 0.053, metal);
  }
  tube(steel, d - 0.11, d, 0.068, 0.079);
  tube(black, d - 0.012, d + 0.004, 0.055);
  tube(a, d + 0.003, d + 0.007, 0.033, 0.029, glow);
  b('bolt', 0, side ? -0.073 : -0.127, h + 0.013, -mid * 0.54);
  p(steel, 0, 0, 0, side ? 0.037 : 0.069, 0.059, side ? 0.121 : 0.192, metal);
  p(gold, -0.021, 0, 0.037, 0.046, 0.033, 0.049, metal);
  use(0);
  switch (i) {
    case 0:
    case 1:
    case 2:
    case 10:
      p(casing, 0, h, -d * 0.58, 0.165, 0.151, d * 0.47);
      for (let j = 0; j < (side ? 3 : 6); j++)
        p(dark, 0, h, -d * (0.44 + 0.053 * j), 0.18, 0.18, 0.029, metal);
      if (i === 1) {
        b('drum', 0);
        tube(iron, 0.22, 0.55, 0.205, 0.204, metal, 0, -0.046);
        tube(dark, 0.24, 0.53, 0.216, 0.215, paint, 0, -0.046);
        for (let j = 0; j < 9; j++)
          r(
            gold,
            [0.11 + j * 0.018, 0.05, -0.24 - j * 0.012],
            [0.11 + j * 0.018, -0.1, -0.24 - j * 0.012],
            0.018
          );
        use(0);
      }
      if (i === 2) {
        tube(steel, 0.11, 0.43, 0.052, 0.048, metal, 0, 0.284);
        tube(cyan, 0.435, 0.44, 0.039, 0.039, glow, 0, 0.284);
        tube(dark, d - 0.166, d, 0.086);
      }
      if (i === 10) p(gold, 0, 0.178, -0.21, 0.062, 0.047, 0.045, metal);
      break;
    case 3:
    case 11:
      tube(a, d * 0.34, d * 0.84, side ? 0.062 : 0.117, side ? 0.069 : 0.104, glow);
      b('vent', 0);
      for (let j = 0; j < 7; j++)
        tube(steel, d * (0.35 + j * 0.07), d * (0.388 + j * 0.07), side ? 0.073 : 0.137);
      use(0);
      tube(casing, d * 0.81, d - 0.014, side ? 0.071 : 0.138, side ? 0.089 : 0.103, metal);
      break;
    case 4:
    case 5:
      tube(dark, 0.34, d - 0.033, 0.128, i === 4 ? 0.193 : 0.136);
      for (let j = 0; j < 7; j++) {
        const t = j / 7;
        tube(
          i === 4 ? a : gold,
          0.37 + 0.39 * t,
          0.39 + 0.39 * t,
          0.136 + t * (i === 4 ? 0.07 : 0.02),
          undefined,
          j % 2 ? glow : metal
        );
      }
      for (const s of signs) {
        b(s < 0 ? 'tankL' : 'tankR', 0, s * 0.144, 0.017, 0);
        tube(i === 4 ? gold : red, 0.07, 0.42, 0.075, 0.071, paint, 0, 0);
        tube(steel, 0.087, 0.114, 0.082, 0.082, metal, 0, 0);
        tube(dark, 0.377, 0.419, 0.076, 0.076, metal, 0, 0);
      }
      use(0);
      if (i === 5)
        arc(
          iron,
          [
            [0.12, 0, -0.13],
            [0.181, -0.168, -0.47],
            [0.06, -0.14, -0.76],
            [0.06, 0.076, -0.76],
          ],
          0.03
        );
      break;
    case 6: {
      tube(steel, 0.18, 0.56, 0.182, 0.165);
      tube(gold, 0.44, 0.48, 0.188);
      b('belt', 0, -0.153, 0.051, -0.21);
      p(dark, -0.09, -0.063, 0, 0.173, 0.28, 0.242);
      for (let n = 0; n < 5; n++)
        r(gold, [-0.177, 0.047, 0.09 - 0.043 * n], [-0.036, 0.047, 0.09 - 0.043 * n], 0.019);
      b('lid', 0, -0.084, 0.225, -0.211);
      p(steel, -0.12, 0, 0, 0.253, 0.042, 0.22, metal);
      b('rotor', 0, 0, h, 0);
      for (let j = 0; j < 6; j++) {
        const a = (j * Math.PI) / 3,
          x = 0.1 * Math.cos(a),
          y = 0.1 * Math.sin(a);
        tube(steel, 0.49, d, 0.045, 0.041, metal, x, y);
        tube(black, d, d + 0.005, 0.033, 0.032, paint, x, y);
      }
      for (const z of [0.64, 0.73, 1.02]) tube(dark, z, z + 0.07, 0.157, 0.157, paint, 0, 0);
      use(0);
      break;
    }
    case 7:
      for (const s of signs) {
        p(steel, 0.072 * s, h, -0.825, 0.058, 0.136, 1.08, metal);
        p(a, 0.103 * s, h, -0.815, 0.014, 0.023, 0.92, glow);
        p(blue, 0.072 * s, h, -1.328, 0.09, 0.199, 0.187);
      }
      p(dark, 0, 0.25, -0.112, 0.127, 0.116, 0.145);
      tube(dark, -0.081, 0.407, 0.072, 0.062, metal, 0, 0.328);
      tube(a, 0.402, 0.415, 0.049, 0.055, glow, 0, 0.328);
      break;
    case 8:
      b('drum', 0);
      tube(steel, 0.185, 0.554, 0.213);
      tube(dark, 0.21, 0.52, 0.225);
      for (let j = 0; j < 6; j++) {
        const t = (j * Math.PI) / 3;
        tube(gold, 0.19, 0.55, 0.073, 0.078, metal, 0.16 * Math.cos(t), h + 0.16 * Math.sin(t));
      }
      use(0);
      tube(iron, 0.54, d, 0.117, 0.135);
      tube(black, d, d + 0.007, 0.101);
      break;
    case 9:
      for (const s of signs) {
        arc(
          gold,
          [
            [s * 0.071, h, -0.28],
            [s * 0.174, h, -0.53],
            [s * 0.125, h, -0.92],
            [s * 0.073, h, -1.136],
          ],
          0.036
        );
        for (let k = 0; k < 4; k++) e(a, 0.141 * s, h, -0.55 - k * 0.092, 0.062, 0.065, 0.036, glow);
      }
      b('cell', 0, -0.106, 0.168, -0.31);
      p(dark, 0, 0.058, 0, 0.091, 0.154, 0.156, metal);
      for (let k = 0; k < 4; k++) p(a, 0, 0.03 + 0.025 * k, 0, 0.099, 0.012, 0.159, glow);
      use(0);
      tube(a, 0.32, d, 0.044, 0.02, glow);
      break;
  }
  if (i === 0 || i === 2 || i === 7 || i === 10) {
    b('mag', 0, 0, side ? -0.123 : -0.061, side ? 0 : -0.183);
    p(dark, 0, -0.02, 0, side ? 0.098 : 0.151, side ? 0.07 : 0.24, side ? 0.127 : 0.184, metal);
    p(gold, 0, side ? -0.055 : -0.121, 0, side ? 0.112 : 0.158, 0.035, side ? 0.13 : 0.195, metal);
  }
}
function melee(i, { plate: p, rod: r, fin, bulge: e, bone: b }) {
  const reach = i === 13 ? 1.11 : i === 16 ? 0.96 : i === 14 ? 0.16 : i === 17 ? 0.49 : 0.81;
  r(black, [0, 0, 0.175], [0, 0, -reach], 0.048, 0.041, metal);
  for (let j = 0; j < 6; j++)
    r(j === 0 || j === 5 ? gold : dark, [0, 0, 0.154 - 0.061 * j], [0, 0, 0.124 - 0.061 * j], 0.06);
  if (i === 12 || i === 15 || i === 17) {
    const l = i === 17 ? 0.68 : 1.16;
    p(gold, 0, 0, -0.178, 0.148, 0.432, 0.075, metal);
    p(steel, 0, 0, -0.232, 0.1, 0.185, 0.136, metal);
    if (i === 12) {
      p(steel, 0, 0, -0.69, 0.096, 0.192, 0.93, metal);
      p(blue, 0, 0, -0.67, 0.115, 0.114, 0.865);
      p(gold, 0, 0, -0.67, 0.12, 0.025, 0.772, metal);
      b('teeth', 0);
      for (let j = 0; j < 18; j++)
        for (const s of signs)
          p(j % 3 ? bone : steel, 0, 0.107 * s, -0.284 - j * 0.048, 0.082, 0.069, 0.036, metal);
    } else {
      for (const s of signs)
        for (const j of [0, 1]) {
          const x = s * (j ? 0.038 : 0.024);
          // Forged central fuller and two illuminated cutting edges.
          r(j ? steel : cyan, [x, 0, -0.19], [0, 0, -l], j ? 0.065 : 0.083, 0.004, j ? metal : glow);
          if (!j) r(gold, [s * 0.09, 0, -0.27], [s * 0.02, 0, -l + 0.109], 0.018, 0.004, metal);
        }
      if (i === 17) {
        for (const s of signs)
          fin(
            gold,
            [
              [0, 0.4, 0.04],
              [s * 0.315, 0.302, 0.035],
              [s * 0.29, -0.188, 0.035],
              [0, -0.488, 0.04],
            ],
            0.114,
            metal
          );
        for (const s of signs)
          fin(
            blue,
            [
              [0, 0.366, -0.027],
              [s * 0.283, 0.277, -0.03],
              [s * 0.255, -0.165, -0.03],
              [0, -0.432, -0.03],
            ],
            0.046
          );
        p(cyan, 0, 0, -0.057, 0.028, 0.608, 0.024, glow);
      }
    }
  } else if (i === 13) {
    for (const s of signs) {
      p(steel, s * 0.133, 0, -1.046, 0.073, 0.474, 0.181, metal);
      r(gold, [s * 0.12, 0, -1.046], [s * 0.184, 0, -1.046], 0.074, 0.059, metal);
    }
    p(dark, 0, 0, -1.04, 0.286, 0.69, 0.295);
    p(gold, 0, 0, -1.04, 0.305, 0.275, 0.328, metal);
    for (const s of signs) {
      p(cyan, 0, s * 0.278, -1.04, 0.296, 0.056, 0.308, glow);
      p(steel, 0, s * 0.373, -1.04, 0.353, 0.131, 0.353, metal);
    }
  } else if (i === 14) {
    p(blue, 0, 0, -0.068, 0.346, 0.344, 0.429);
    p(gold, 0, 0, 0.12, 0.37, 0.365, 0.059, metal);
    for (let k = 0; k < 4; k++) {
      const x = (k - 1.5) * 0.087;
      p(steel, x, 0, -0.281, 0.083, 0.27, 0.207, metal);
      p(cyan, x, 0, -0.392, 0.049, 0.195, 0.022, glow);
    }
  } else {
    for (const s of signs) {
      p(gold, 0, 0.159 * s, -0.841, 0.129, 0.388, 0.165, metal);
      r(gold, [0, 0, -0.84], [s * 0.102, 0, -0.84], 0.09, 0.069, metal);
      r(steel, [0, 0.091 * s, -0.8], [0, 0.283 * s, -0.661], 0.062, 0.037, metal);
      e(steel, 0, 0.295 * s, -0.858, 0.071, 0.136, 0.288, metal);
      e(cyan, 0, 0.38 * s, -0.856, 0.036, 0.062, 0.288, glow);
      for (let j = 0; j < 3; j++)
        r(gold, [0, 0.279 * s, -0.773 - j * 0.088], [0, 0.286 * s, -0.812 - j * 0.088], 0.081);
    }
  }
}
export function createWeapon(index) {
  const body = fabricate('armament' + index, (tool) =>
    index < 12 ? firearm(index, tool) : melee(index, tool)
  );
  const tip = new THREE.Object3D();
  tip.position.set(0, index >= 10 ? 0.085 : 0.12, -(length[index] || 0.9));
  body.add(tip);
  body.userData.muzzle = tip;
  body.userData.index = index;
  return body;
}

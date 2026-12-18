import {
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
import { mounts } from './handling.js';
const { cos, sin, PI } = Math;
const nickel = 0xa7b1b9,
  navy = 0x233c5b,
  oxide = 0x66352b,
  amber = 0xff8037;
// Joint origins are the grip centre and the moving part's real hinge.
// Use the same dimensions in hand, on the sling and in the armoury.
function fixtures(i, tool) {
  const { plate: p, rod: r, loft: l, bulge: e, arc, bone: b, use } = tool;
  const side = i >= 10,
    bore = side ? 0.085 : 0.12;
  function ring(c, z, back, r0, r1 = r0, tex = metal, x = 0, y = bore, n = 12) {
    r(c, [x, y, -z], [x, y, -back], r0, r1, tex, n);
  }
  function fastener(x, y, z, size = 0.016) {
    const d = Math.sign(x);
    r(black, [x - d * 0.008, y, z], [x + d * 0.005, y, z], size * 1.4, size * 1.4, metal, 8);
    r(nickel, [x, y, z], [x + d * 0.011, y, z], size, size * 0.88, metal, 6);
  }
  function crest(x, y, z, scale = 1, c = gold) {
    e(c, x, y - 0.011 * scale, z, 0.011, 0.021 * scale, 0.032 * scale, metal, 7);
    for (const a of [-1, 0, 1])
      e(
        trim,
        x,
        y + (0.027 - 0.009 * Math.abs(a)) * scale,
        z + a * 0.026 * scale,
        0.009,
        0.012 * scale,
        0.01 * scale,
        metal,
        6
      );
  }
  function breech(width, height, front, back, tone, top, shift = 0) {
    const a = (front + back) * 0.5,
      z = (back - front) * 0.5,
      w = width * 0.5,
      h = height * 0.5;
    l(
      tone,
      0,
      bore + shift,
      z,
      [
        [-h, w * 0.78, a * 0.81, 0.012],
        [-h * 0.62, w, a * 0.98],
        [h * 0.43, w, a],
        [h * 0.83, w * 0.92, a * 0.91, 0.02],
        [h, w * 0.69, a * 0.74, 0.032],
      ],
      paint,
      8,
      0.24
    );
    if (top) p(top, 0, bore + shift + h, -0.115, width * 0.63, 0.041, (front + back) * 0.75, metal);
  }
  function shoe(w, h, z, c, x = 0) {
    p(dark, x * 0.48, 0.124, z * 0.55, w * 0.76, h * 0.75, z * 0.86, metal);
    p(c, x, 0.104, z, w, h, 0.108, paint, 1.09);
    p(black, x, 0.102, z + 0.051, w * 1.03, h * 1.07, 0.038, cloth, 1.1);
    // The shoulder camera sees the heel first. Two forged corner rails,
    // four capped studs and a ribbed recoil pad break up its back plane.
    const heel = z + 0.071;
    for (const s of signs) {
      r(nickel, [s * 0.068, 0.177, 0.044], [x + s * w * 0.41, 0.197, z], 0.027, 0.036);
      p(i === 6 ? nickel : trim, x + s * w * 0.412, 0.105, heel, 0.029, h * 0.954, 0.022, metal, 1.045);
      p(steel, x + s * w * 0.405, 0.105, heel + 0.013, 0.011, h * 0.812, 0.006, metal);
      for (const end of signs) {
        const y = 0.105 + end * h * 0.387;
        r(
          dark,
          [x + s * w * 0.386, y, heel + 0.009],
          [x + s * w * 0.386, y, heel + 0.022],
          0.014,
          0.014,
          metal,
          8
        );
        r(
          0xe3e8ef,
          [x + s * w * 0.386, y, heel + 0.019],
          [x + s * w * 0.386, y, heel + 0.026],
          0.009,
          0.009,
          metal,
          6
        );
      }
    }
    p(nickel, x, 0.104, heel + 0.004, w * 0.684, h * 0.858, 0.016, metal, 0.956);
    p(navy, x, 0.104, heel + 0.016, w * 0.582, h * 0.788, 0.018, paint, 0.96);
    for (let k = 0; k < 4; k++)
      p(
        k === 0 ? gold : steel,
        x,
        0.1 - h * (0.249 - k * 0.114),
        heel + 0.025,
        w * 0.49,
        0.012,
        0.014,
        metal
      );
    p(dark, x, 0.104 + h * 0.258, heel + 0.026, w * 0.501, 0.041, 0.018, cloth);
    const lights = i === 0 ? 3 : i === 6 ? 4 : 2;
    for (let k = 0; k < lights; k++)
      p(
        i === 6 ? amber : i === 7 ? cyan : 0xffb455,
        x + ((k - (lights - 1) * 0.5) * w * 0.413) / lights,
        0.104 + h * 0.258,
        heel + 0.036,
        (w * 0.299) / lights,
        0.017,
        0.008,
        glow
      );
  }
  function magazine(w = 0.168, d = 0.169, h = 0.211, c = dark) {
    b('mag', 0, 0, -0.061, -0.183);
    p(c, 0, -0.046, 0, w, h, d, metal, 0.86);
    for (const s of signs) {
      for (let k = -1; k <= 1; k++)
        p(black, w * 0.49 * s, -0.041, d * 0.206 * k, 0.012, h * 0.66, 0.021, cloth);
    }
    p(steel, 0, -0.047 - h * 0.46, 0, w * 1.046, 0.038, d * 1.01, metal);
    p(gold, 0, -0.054 - h * 0.5, 0, w * 0.78, 0.026, d * 0.83, metal);
    use(0);
  }
  function bolt(x = 0.149, y = 0.171) {
    b('bolt', 0, -x, y, side ? -0.0918 : -0.1782);
    for (const sideDir of signs) {
      const dx = x * (1 + sideDir);
      p(steel, dx, 0, 0.016, 0.041, 0.059, side ? 0.098 : 0.137, metal);
      p(trim, dx + sideDir * 0.019, 0, 0.031, 0.022, 0.051, 0.045, metal);
    }
    use(0);
  }
  const grip = mounts[i][0];
  // The stock stops and two grip centres stay fixed under changes of calibre.
  p(black, 0, -0.021, 0.003, 0.096, 0.225, 0.107, cloth, 1.13);
  for (let k = 0; k < 4; k++) p(dark, 0, -0.057 + k * 0.031, 0.002, 0.107, 0.012, 0.115, metal);
  p(steel, 0, -0.121, 0.003, 0.119, 0.021, 0.128, metal);
  if (side) {
    arc(
      steel,
      [
        [0, -0.058, -0.036],
        [0, -0.064, -0.123],
        [0, 0.05, -0.148],
      ],
      0.012
    );
    r(gold, [0, 0.051, -0.084], [0, -0.029, -0.069], 0.013, 0.01);
  } else {
    arc(
      steel,
      [
        [0, -0.048, -0.042],
        [0, -0.065, -0.113],
        [0, 0.066, -0.135],
      ],
      0.011
    );
    r(gold, [0, 0.052, -0.079], [0, -0.021, -0.068], 0.013, 0.009);
    const [gx, gy, gz] = grip;
    r(black, [gx, gy - 0.096, gz], [gx, gy + 0.092, gz], 0.043, 0.041, cloth);
    for (const s of signs) {
      const z = gz + 0.044 * s;
      r(steel, [gx, gy + 0.083 * s, gz], [gx * 0.48, 0.081 + s * 0.059, z], 0.029, 0.042);
      r(gold, [gx, gy + s * 0.079, gz], [gx, gy + s * 0.092, gz], 0.051, 0.052);
    }
  }
  return { p, r, l, e, arc, b, use, ring, fastener, crest, breech, shoe, magazine, bolt };
}
export function judicator(tool) {
  const { p, r, ring, breech, shoe, magazine, bolt, fastener, crest } = fixtures(0, tool);
  breech(0.27, 0.28, 0.412, 0.095, blue, steel, 0.027);
  shoe(0.231, 0.289, 0.271, navy, -0.062);
  p(black, 0, 0.078, -0.181, 0.207, 0.093, 0.251, metal);
  magazine(0.171, 0.183, 0.259, navy);
  p(black, 0, 0.308, -0.131, 0.102, 0.022, 0.397, metal);
  // Deep rear aperture with gold ears and a double datum mark.
  for (const s of signs) {
    p(gold, 0.091 * s, 0.337, -0.002, 0.047, 0.081, 0.102, metal);
    p(0xbee4f5, 0.091 * s, 0.351, 0.052, 0.021, 0.024, 0.008, glow);
    p(nickel, 0.14 * s, 0.21, -0.158, 0.036, 0.038, 0.42, metal);
    p(steel, 0.064 * s, 0.252, 0.12, 0.038, 0.041, 0.201, metal);
  }
  p(nickel, 0, 0.306, 0.028, 0.211, 0.027, 0.046, metal);
  p(black, 0, 0.313, 0.056, 0.097, 0.027, 0.018, cloth);
  for (let k = 0; k < 6; k++)
    p(k === 0 ? gold : steel, 0, 0.321, 0.018 - k * 0.055, 0.104, 0.026, 0.028, metal);
  for (const s of signs) {
    p(navy, s * 0.134, 0.134, -0.17, 0.031, 0.165, 0.436, paint, 0.91);
    p(gold, s * 0.154, 0.092, -0.182, 0.012, 0.023, 0.389, metal);
    p(black, s * 0.151, 0.181, -0.132, 0.019, 0.071, 0.266, cloth);
    for (const z of [0.01, -0.344]) fastener(s * 0.152, 0.108, z);
    crest(s * 0.157, 0.164, -0.323, 0.89);
    p(steel, s * 0.092, 0.307, -0.013, 0.043, 0.092, 0.089, metal, 0.91);
  }
  bolt(0.162, 0.181);
  ring(black, 0.31, 0.914, 0.098, 0.092);
  ring(steel, 0.342, 0.443, 0.145, 0.156);
  ring(gold, 0.403, 0.428, 0.16);
  ring(navy, 0.435, 0.707, 0.153, 0.126, paint);
  for (const s of signs) {
    p(blue, 0.129 * s, 0.124, -0.561, 0.037, 0.198, 0.261, paint, 0.89);
    for (let j = 0; j < 4; j++) p(black, 0.149 * s, 0.128, -0.484 - 0.049 * j, 0.012, 0.106, 0.024, cloth);
    p(gold, 0.136 * s, 0.055, -0.574, 0.024, 0.018, 0.254, metal);
  }
  ring(steel, 0.694, 0.744, 0.135, 0.116);
  ring(black, 0.74, 0.812, 0.094);
  ring(gold, 0.783, 0.805, 0.109);
  ring(steel, 0.807, 0.926, 0.133, 0.139, metal, 0, 0.12, 8);
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4;
    p(black, 0.131 * sin(a), 0.12 + 0.131 * cos(a), -0.871, 0.047, 0.013, 0.075, cloth, 1, -a);
  }
  ring(nickel, 0.925, 0.952, 0.14, 0.116);
  ring(black, 0.949, 0.958, 0.098);
  ring(amber, 0.957, 0.959, 0.072, 0.071, glow);
  ring(black, 0.958, 0.96, 0.059);
  p(steel, 0, 0.259, -0.837, 0.042, 0.079, 0.071, metal);
  p(trim, 0, 0.295, -0.843, 0.019, 0.023, 0.042, metal);
}
export function bastion(tool) {
  const { p, r, b, use, ring, breech, shoe, bolt, fastener, crest, arc } = fixtures(6, tool);
  breech(0.364, 0.326, 0.412, 0.124, navy, dark, 0.012);
  shoe(0.214, 0.197, 0.225, dark, -0.082);
  for (const s of signs) {
    p(steel, s * 0.161, 0.104, -0.166, 0.059, 0.212, 0.413, metal, 0.92);
    p(black, s * 0.181, 0.173, -0.159, 0.036, 0.116, 0.265, cloth);
    for (let n = 0; n < 3; n++) p(iron, s * 0.201, 0.182, -0.081 - 0.071 * n, 0.021, 0.093, 0.036, metal);
    r(steel, [s * 0.127, 0.021, 0.047], [s * 0.113, -0.084, -0.451], 0.036, 0.053);
  }
  bolt(0.197, 0.178);
  // Remote drive and spinning tachometer on the starboard return housing.
  for (const s of signs) {
    p(nickel, s * 0.124, 0.268, -0.08, 0.054, 0.055, 0.431, metal);
    p(gold, s * 0.124, 0.296, -0.079, 0.031, 0.014, 0.378, metal);
  }
  const dialX = 0.085,
    dialY = 0.216,
    dialZ = 0.181;
  r(steel, [dialX, dialY, 0.082], [dialX, dialY, dialZ], 0.104, 0.099, metal, 10);
  r(gold, [dialX, dialY, dialZ], [dialX, dialY, dialZ + 0.017], 0.093, 0.089, metal, 12);
  r(black, [dialX, dialY, dialZ + 0.016], [dialX, dialY, dialZ + 0.024], 0.078, 0.078, cloth, 14);
  for (let n = 0; n < 9; n++) {
    const a = -2.24 + n * 0.56;
    p(
      n > 6 ? amber : 0x629da9,
      dialX + 0.059 * sin(a),
      dialY + 0.059 * cos(a),
      dialZ + 0.026,
      0.008,
      0.017,
      0.008,
      glow,
      1,
      -a
    );
  }
  b('tach', 0, dialX, dialY, dialZ + 0.031);
  p(0xffce72, 0, 0.023, 0, 0.009, 0.063, 0.01, glow);
  r(nickel, [0, 0, 0], [0, 0, 0.011], 0.015, 0.013, metal, 8);
  use(0);
  // U-shaped lifting bail, accessible behind the rotor bearings.
  arc(
    black,
    [
      [-0.177, 0.032, -0.364],
      [-0.245, 0.009, -0.477],
      [-0.245, 0.22, -0.477],
      [-0.171, 0.314, -0.366],
      [0.153, 0.314, -0.366],
      [0.185, 0.211, -0.39],
    ],
    0.034
  );
  p(gold, 0, 0.308, -0.367, 0.18, 0.071, 0.092, metal);
  b('belt', 0, -0.153, 0.051, -0.21);
  p(dark, -0.115, -0.079, 0, 0.216, 0.309, 0.25, paint, 0.882);
  p(steel, -0.111, -0.206, 0, 0.216, 0.062, 0.254, metal);
  p(oxide, -0.215, -0.068, 0, 0.036, 0.204, 0.229, metal);
  for (let n = 0; n < 5; n++)
    r(gold, [-0.224, 0.064, 0.09 - 0.044 * n], [-0.022, 0.064, 0.09 - 0.044 * n], 0.02, 0.018);
  crest(-0.236, -0.06, 0, 1.51);
  b('lid', 0, -0.084, 0.225, -0.211);
  p(steel, -0.16, 0, 0, 0.298, 0.056, 0.271, metal);
  p(dark, -0.169, 0.024, 0, 0.207, 0.027, 0.217, paint);
  p(gold, -0.294, 0, 0, 0.047, 0.095, 0.211, metal);
  use(0);
  ring(steel, 0.286, 0.415, 0.152, 0.224);
  ring(black, 0.408, 0.574, 0.224, 0.232);
  ring(iron, 0.415, 0.449, 0.231);
  ring(gold, 0.547, 0.57, 0.237);
  ring(steel, 0.569, 0.61, 0.237, 0.194);
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6;
    p(j % 3 ? navy : steel, 0.222 * sin(a), 0.12 + 0.222 * cos(a), -0.493, 0.061, 0.041, 0.115, metal, 1, -a);
    ring(nickel, 0.574, 0.617, 0.015, 0.015, metal, 0.181 * sin(a), 0.12 + 0.181 * cos(a), 6);
  }
  b('rotor', 0, 0, 0.12, 0);
  ring(black, 0.588, 1.086, 0.072, 0.058, metal, 0, 0);
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3,
      x = 0.121 * cos(a),
      y = 0.121 * sin(a);
    ring(j % 2 ? steel : 0x474b52, 0.55, 1.17, 0.049, 0.047, metal, x, y);
    ring(nickel, 1.108, 1.176, 0.056, 0.055, metal, x, y);
    ring(black, 1.175, 1.18, 0.036, 0.036, cloth, x, y);
  }
  for (const z of [0.654, 0.96, 1.042]) {
    ring(z === 0.96 ? navy : dark, z, z + 0.042, 0.181, 0.182, metal, 0, 0);
    ring(z === 0.96 ? iron : steel, z + 0.037, z + 0.049, 0.183, 0.179, metal, 0, 0);
  }
  use(0);
}
export function cathedral({ plate: p, rod: r, loft: l, bulge: e }) {
  r(black, [0, 0, 0.195], [0, 0, -1.078], 0.046, 0.045, cloth, 10);
  function sleeve(z, b, w, c) {
    r(c, [0, 0, -z], [0, 0, -b], w, w, metal, 10);
  }
  for (const z of [-0.156, 0.117, 0.204, 0.415, 0.715, 0.84]) {
    sleeve(z, z + 0.043, 0.071, gold);
    sleeve(z + 0.039, z + 0.058, 0.068, steel);
  }
  sleeve(0.448, 0.793, 0.062, steel);
  for (const s of signs) {
    p(navy, s * 0.052, 0, -0.617, 0.036, 0.087, 0.314, paint);
    p(gold, s * 0.068, 0, -0.624, 0.018, 0.021, 0.281, metal);
    r(steel, [s * 0.043, 0, -0.704], [s * 0.158, 0, -0.938], 0.039, 0.058);
    p(steel, s * 0.139, 0, -1.04, 0.091, 0.53, 0.211, metal, 0.95);
  }
  sleeve(0.771, 0.921, 0.104, navy);
  l(
    blue,
    0,
    0,
    -1.046,
    [
      [-0.294, 0.125, 0.124],
      [-0.222, 0.172, 0.174],
      [-0.141, 0.177, 0.209],
      [0.141, 0.177, 0.209],
      [0.222, 0.172, 0.174],
      [0.294, 0.125, 0.124],
    ],
    paint,
    8,
    0.41
  );
  for (const s of signs) {
    r(gold, [0.173 * s, 0, -1.05], [0.202 * s, 0, -1.05], 0.118, 0.115, metal, 8);
    r(dark, [0.2 * s, 0, -1.05], [0.212 * s, 0, -1.05], 0.089, 0.092, metal, 8);
    e(trim, s * 0.217, -0.013, -1.05, 0.019, 0.037, 0.055, metal, 7);
    for (let n = -1; n <= 1; n++)
      e(gold, s * 0.216, 0.046 - 0.013 * Math.abs(n), -1.05 + 0.043 * n, 0.016, 0.02, 0.018, metal, 7);
    p(black, 0, 0.254 * s, -1.048, 0.303, 0.086, 0.333, metal);
    p(cyan, 0, 0.296 * s, -1.048, 0.332, 0.034, 0.341, glow);
    p(gold, 0, 0.321 * s, -1.048, 0.396, 0.037, 0.369, metal);
    p(steel, 0, 0.373 * s, -1.048, 0.426, 0.082, 0.397, metal);
    for (let j = -2; j <= 2; j++) p(nickel, j * 0.076, 0.419 * s, -1.052, 0.059, 0.041, 0.353, metal);
    for (let j = -1; j <= 1; j++) p(black, s * 0.21, 0.368, -1.052 + j * 0.091, 0.019, 0.053, 0.05, cloth);
  }
}

function dominion(tool) {
  const { p, r, b, use, breech, shoe, bolt, ring, fastener, crest } = fixtures(1, tool);
  // Ammunition carousel in a deep horseshoe yoke. The rear chassis bears the
  // recoil load through two exposed return springs and a split butt plate.
  breech(0.326, 0.316, 0.429, 0.13, 0x3a3e45, steel, 0.042);
  shoe(0.245, 0.286, 0.304, oxide, -0.057);
  p(black, 0, 0.356, -0.129, 0.155, 0.048, 0.443, metal);
  for (const s of signs) {
    p(iron, s * 0.148, 0.198, -0.183, 0.068, 0.225, 0.471, metal, 0.81);
    p(black, s * 0.18, 0.193, -0.124, 0.019, 0.091, 0.247, cloth);
    p(dark, s * 0.123, 0.029, -0.305, 0.091, 0.126, 0.292, metal);
    ring(steel, -0.256, 0.076, 0.038, 0.047, metal, s * 0.103, 0.144);
    for (let k = 0; k < 6; k++)
      ring(black, -0.239 + 0.033 * k, -0.224 + 0.033 * k, 0.048, 0.048, metal, s * 0.103, 0.144);
    for (const z of [0.014, -0.346]) fastener(s * 0.178, 0.246, z);
    crest(s * 0.178, 0.177, -0.31);
  }
  bolt(0.189, 0.195);
  b('drum', 0);
  ring(black, 0.172, 0.463, 0.22, 0.231, metal, 0, -0.094);
  for (const z of [0.175, 0.411]) {
    ring(iron, z, z + 0.039, 0.239, 0.239, metal, 0, -0.094);
    ring(nickel, z + 0.019, z + 0.028, 0.241, 0.241, metal, 0, -0.094);
  }
  for (let n = 0; n < 16; n++) {
    const a = (n * PI) / 8;
    ring(n % 4 ? dark : gold, 0.216, 0.409, 0.029, 0.03, metal, 0.22 * cos(a), -0.094 + 0.22 * sin(a), 7);
  }
  use(0);
  ring(black, 0.344, 1.08, 0.122, 0.079);
  ring(steel, 0.389, 0.534, 0.17, 0.176);
  for (const s of signs) {
    p(iron, s * 0.099, 0.153, -0.685, 0.118, 0.272, 0.424, metal, 0.79);
    for (let n = 0; n < 5; n++) p(black, s * 0.159, 0.182, -0.537 - 0.067 * n, 0.018, 0.137, 0.037, cloth);
    p(nickel, s * 0.11, 0.051, -0.707, 0.064, 0.044, 0.418, metal);
  }
  ring(dark, 0.827, 0.953, 0.161, 0.112);
  ring(iron, 0.927, 0.992, 0.112, 0.116);
  ring(steel, 0.987, 1.108, 0.149, 0.149, metal, 0, 0.12, 8);
  for (const s of signs)
    for (let k = 0; k < 2; k++) p(black, s * 0.141, 0.131, -1.023 - k * 0.047, 0.03, 0.072, 0.024, cloth);
  ring(black, 1.105, 1.12, 0.107);
}
function vesper(tool) {
  const { p, r, breech, bolt, magazine, ring, fastener } = fixtures(2, tool);
  const sage = 0x747e75;
  breech(0.221, 0.245, 0.389, 0.104, sage, black, 0.027);
  // Open triangular shoulder stock and high, narrow reflex bridge.
  for (const s of signs) {
    r(steel, [s * 0.065, 0.195, 0.055], [s * 0.079, 0.224, 0.326], 0.034, 0.041);
    r(dark, [s * 0.059, 0.013, 0.031], [s * 0.081, 0.171, 0.287], 0.031, 0.042);
    p(dark, s * 0.113, 0.119, -0.154, 0.023, 0.08, 0.35, cloth);
    p(bone, s * 0.113, 0.072, -0.17, 0.021, 0.016, 0.316, paint);
    fastener(s * 0.112, 0.152, -0.31, 0.013);
  }
  p(sage, 0, 0.145, 0.312, 0.202, 0.174, 0.073, metal, 0.854);
  p(black, 0, 0.145, 0.35, 0.206, 0.192, 0.027, cloth);
  for (const s of signs) {
    p(nickel, s * 0.081, 0.145, 0.365, 0.026, 0.174, 0.021, metal);
    p(gold, s * 0.045, 0.154, 0.366, 0.018, 0.105, 0.014, metal, 1, -s * 0.21);
  }
  p(cyan, 0, 0.218, 0.367, 0.043, 0.011, 0.014, glow);
  bolt(0.128, 0.131);
  magazine(0.139, 0.155, 0.215, sage);
  for (const z of [-0.067, -0.255]) p(steel, 0, 0.291, z, 0.117, 0.107, 0.054, metal);
  ring(dark, -0.004, 0.304, 0.067, 0.053, metal, 0, 0.355);
  ring(steel, 0.237, 0.346, 0.071, 0.083, metal, 0, 0.355);
  ring(cyan, 0.346, 0.349, 0.061, 0.056, glow, 0, 0.355);
  ring(black, 0.346, 1.044, 0.078, 0.062);
  p(sage, 0, 0.113, -0.536, 0.181, 0.19, 0.43, paint, 0.784);
  p(dark, 0, 0.223, -0.514, 0.073, 0.03, 0.511, metal);
  for (const s of signs) {
    p(bone, 0.09 * s, 0.124, -0.521, 0.019, 0.067, 0.316, paint);
    for (let k = 0; k < 4; k++) p(black, 0.099 * s, 0.128, -0.404 - k * 0.072, 0.014, 0.049, 0.047, cloth);
  }
  ring(nickel, 0.735, 0.819, 0.089, 0.075);
  ring(dark, 0.856, 1.056, 0.105, 0.089, metal, 0, 0.12, 10);
  for (const z of [0.861, 0.931, 1.012]) ring(steel, z, z + 0.019, 0.107);
  ring(black, 1.054, 1.06, 0.066);
}
function induction(i, tool) {
  const { p, r, b, use, ring, breech, shoe, bolt, crest } = fixtures(i, tool);
  const short = i === 11,
    z = short ? 0.142 : 0.308,
    end = short ? 0.4 : 0.97,
    h = short ? 0.085 : 0.12;
  const c = short ? 0x345c86 : 0x215869,
    size = short ? 0.086 : 0.189;
  breech(
    short ? 0.177 : 0.286,
    short ? 0.159 : 0.305,
    z,
    short ? 0.078 : 0.149,
    c,
    nickel,
    short ? 0.016 : 0.032
  );
  if (short) {
    p(steel, 0, 0.028, 0.047, 0.128, 0.14, 0.084, metal);
    p(blue, 0, -0.129, 0.009, 0.131, 0.072, 0.126, paint);
    p(cyan, 0, -0.167, 0.011, 0.094, 0.017, 0.084, glow);
  } else {
    shoe(0.199, 0.219, 0.235, c, -0.043);
    p(steel, 0, 0.227, -0.168, 0.166, 0.207, 0.344, metal);
    for (const s of signs) {
      p(dark, s * 0.14, 0.176, -0.066, 0.027, 0.15, 0.332, paint);
      crest(s * 0.159, 0.181, -0.008);
      r(steel, [s * 0.103, 0.287, -0.174], [s * 0.14, 0.245, -0.55], 0.039, 0.028);
    }
  }
  bolt(short ? 0.097 : 0.15, short ? 0.105 : 0.142);
  const core = short ? 0.056 : 0.114,
    finish = short ? 0.333 : 0.806;
  ring(black, z - 0.04, end - 0.025, core * 0.95, core * 0.85);
  ring(short ? 0x70dbff : cyan, z - 0.009, finish, core, core * 0.9, glow);
  const count = short ? 4 : 6;
  for (let j = 0; j < count; j++) {
    const a = z + ((finish - z) * j) / count;
    ring(j === 0 ? gold : steel, a, a + (short ? 0.016 : 0.028), core * 1.17, core * 1.18);
  }
  // Four sliding radiator leaves, spaced around the plasma column.
  b('vent', 0);
  for (let k = 0; k < 4; k++) {
    const a = ((k + 0.5) * PI) / 2;
    b('leaf' + k, 0, 0, h, 0);
    p(
      c,
      size * 0.79 * sin(a),
      size * 0.79 * cos(a),
      -(z + finish) * 0.5,
      size * 0.782,
      size * 0.272,
      (finish - z) * 0.89,
      metal,
      0.91,
      -a
    );
    p(
      nickel,
      size * 0.89 * sin(a),
      size * 0.89 * cos(a),
      -finish + 0.054,
      size * 0.76,
      size * 0.149,
      short ? 0.032 : 0.06,
      metal,
      1,
      -a
    );
  }
  tool.at('vent');
  ring(dark, finish - 0.052, finish + 0.011, size * 0.964, size, metal);
  ring(gold, finish - 0.036, finish - 0.019, size * 1.015);
  use(0);
  ring(c, finish - 0.013, end - 0.017, size * 0.927, size * 0.716, metal);
  ring(black, end - 0.023, end - 0.006, size * 0.696);
  ring(cyan, end - 0.007, end, size * 0.458, size * 0.397, glow);
}
function thermal(i, tool) {
  const { p, r, b, use, ring, breech, shoe, bolt, arc, fastener } = fixtures(i, tool);
  const sun = i === 4,
    c = sun ? 0xaf5927 : 0x96252b,
    tip = sun ? 0.84 : 0.87;
  breech(sun ? 0.341 : 0.272, sun ? 0.309 : 0.277, 0.364, 0.073, c, nickel, 0.051);
  shoe(sun ? 0.262 : 0.199, sun ? 0.194 : 0.254, sun ? 0.247 : 0.285, dark, -0.052);
  for (const s of signs) {
    p(steel, s * (sun ? 0.158 : 0.121), 0.21, -0.128, 0.061, 0.114, 0.372, metal);
    for (let j = 0; j < 3; j++)
      p(black, s * (sun ? 0.184 : 0.148), 0.22, -0.057 - j * 0.072, 0.017, 0.063, 0.045, cloth);
    const x = s * 0.144;
    b(s < 0 ? 'tankL' : 'tankR', 0, x, 0.017, 0);
    ring(sun ? gold : red, 0.058, 0.413, 0.083, 0.074, paint, 0, 0);
    ring(black, 0.036, 0.081, 0.052, 0.077, metal, 0, 0);
    for (const z of [0.093, 0.315, 0.384]) ring(steel, z, z + 0.026, 0.085, 0.085, metal, 0, 0);
    p(sun ? amber : gold, s * 0.075, 0, -0.205, 0.017, 0.033, 0.173, paint);
  }
  use(0);
  bolt(sun ? 0.191 : 0.154, 0.195);
  if (sun) {
    // Flared octagonal projector and independently travelling blast vanes.
    ring(black, 0.287, 0.735, 0.148, 0.189);
    ring(steel, 0.339, 0.456, 0.165, 0.18);
    ring(amber, 0.445, 0.81, 0.168, 0.209, glow);
    b('flame', 0);
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      r(
        k % 2 ? iron : c,
        [0.148 * sin(a), 0.12 + 0.148 * cos(a), -0.433],
        [0.224 * sin(a), 0.12 + 0.224 * cos(a), -0.797],
        0.054,
        0.071,
        metal,
        6
      );
    }
    use(0);
    ring(iron, 0.768, 0.823, 0.263, 0.294, metal, 0, 0.12, 8);
    ring(black, 0.82, 0.833, 0.241, 0.231);
    ring(amber, 0.831, 0.837, 0.169, 0.185, glow);
    ring(black, 0.836, 0.84, 0.122);
  } else {
    // Gas return runs underneath the burner, with a smaller ignition lance.
    ring(black, 0.316, 0.828, 0.097, 0.083);
    for (let k = 0; k < 4; k++) ring(steel, 0.364 + 0.077 * k, 0.389 + 0.077 * k, 0.124);
    ring(red, 0.605, 0.823, 0.145, 0.132, metal);
    for (const s of signs) {
      arc(
        iron,
        [
          [s * 0.144, 0, -0.09],
          [s * 0.217, -0.126, -0.26],
          [s * 0.146, -0.147, -0.572],
          [s * 0.066, 0.007, -0.713],
        ],
        0.031
      );
      for (let k = 0; k < 3; k++) p(black, s * 0.134, 0.133, -0.645 - 0.061 * k, 0.022, 0.095, 0.035, cloth);
    }
    ring(iron, 0.62, 0.877, 0.031, 0.023, metal, 0, -0.025);
    ring(amber, 0.874, 0.892, 0.022, 0.008, glow, 0, -0.025);
    ring(steel, 0.815, 0.847, 0.157, 0.151);
    ring(black, 0.846, 0.862, 0.112);
    ring(amber, 0.858, tip, 0.068, 0.042, glow);
  }
}

function longinus(tool) {
  const { p, r, b, use, ring, breech, bolt, fastener, magazine } = fixtures(7, tool);
  const railBlue = 0x365c71;
  breech(0.239, 0.278, 0.478, 0.129, railBlue, steel, 0.034);
  magazine(0.134, 0.194, 0.216, dark);
  bolt(0.134, 0.168);
  p(dark, 0, 0.183, 0.217, 0.172, 0.105, 0.327, cloth);
  p(railBlue, 0, 0.081, 0.311, 0.187, 0.267, 0.113, metal, 0.936);
  p(black, 0, 0.091, 0.379, 0.175, 0.291, 0.042, cloth);
  for (const s of signs) {
    p(nickel, 0.067 * s, 0.093, 0.403, 0.019, 0.246, 0.017, metal);
    p(railBlue, 0.044 * s, 0.092, 0.409, 0.022, 0.213, 0.019, paint);
  }
  for (let k = 0; k < 5; k++)
    p(k === 4 ? cyan : steel, 0, 0.036 + k * 0.032, 0.413, 0.066, 0.016, 0.014, k === 4 ? glow : metal);
  ring(black, -0.184, -0.162, 0.074, 0.071, cloth, 0, 0.389);
  ring(0x245d79, -0.187, -0.183, 0.057, 0.063, metal, 0, 0.389);
  ring(cyan, -0.189, -0.186, 0.011, 0.013, glow, 0.018, 0.412);
  r(steel, [0, 0.032, 0.031], [0, -0.014, 0.29], 0.039, 0.051);
  for (const z of [-0.014, -0.306]) p(steel, 0, 0.318, z, 0.141, 0.122, 0.081, metal);
  ring(black, -0.159, 0.399, 0.061, 0.067, metal, 0, 0.389);
  ring(steel, 0.276, 0.472, 0.077, 0.101, metal, 0, 0.389);
  ring(cyan, 0.467, 0.476, 0.066, 0.074, glow, 0, 0.389);
  ring(nickel, -0.176, -0.069, 0.089, 0.078, metal, 0, 0.389);
  p(dark, 0, 0.462, -0.122, 0.074, 0.071, 0.094, metal);
  ring(black, 0.41, 1.459, 0.055, 0.046);
  b('rail', 0);
  for (const s of signs) {
    p(steel, 0.085 * s, 0.12, -0.868, 0.082, 0.178, 1.025, metal, 0.924);
    p(railBlue, 0.127 * s, 0.143, -0.585, 0.033, 0.229, 0.423, paint, 0.819);
    p(cyan, 0.136 * s, 0.132, -0.93, 0.027, 0.019, 0.887, glow);
    for (const z of [-0.422, -0.549, -0.733]) fastener(0.145 * s, 0.081, z, 0.012);
    p(steel, 0.078 * s, 0.116, -1.367, 0.117, 0.221, 0.177, metal);
    p(navy, 0.111 * s, 0.14, -1.334, 0.079, 0.204, 0.184, paint, 0.653);
    r(black, [s * 0.093, 0.143, -1.45], [s * 0.093, 0.143, -1.46], 0.035, 0.035, cloth);
  }
  use(0);
  ring(black, 1.398, 1.47, 0.067, 0.052);
}
function tremor(tool) {
  const { p, r, b, use, ring, breech, shoe, bolt, fastener } = fixtures(8, tool);
  const olive = 0x565e41;
  breech(0.306, 0.255, 0.246, 0.127, olive, steel, 0.047);
  shoe(0.238, 0.264, 0.278, olive, -0.06);
  bolt(0.168, 0.186);
  // Five live chambers in a swing-out cassette, indexed around the true bore.
  ring(dark, 0.148, 0.193, 0.237, 0.248);
  b('drum', 0, 0, 0.12, 0);
  ring(black, 0.18, 0.557, 0.171, 0.171, metal, 0, 0);
  for (let k = 0; k < 5; k++) {
    const angle = (k * 2 * PI) / 5,
      x = 0.147 * cos(angle),
      y = 0.147 * sin(angle);
    ring(iron, 0.194, 0.544, 0.098, 0.097, metal, x, y, 9);
    ring(steel, 0.219, 0.283, 0.101, 0.1, metal, x, y, 9);
    ring(k === 0 ? red : gold, 0.486, 0.527, 0.099, 0.1, metal, x, y, 9);
    ring(black, 0.541, 0.552, 0.077, 0.077, cloth, x, y);
  }
  use(0);
  ring(olive, 0.557, 0.615, 0.246, 0.189, metal);
  ring(iron, 0.612, 0.87, 0.136, 0.146, metal, 0, 0.12, 10);
  ring(steel, 0.838, 0.913, 0.172, 0.172, metal, 0, 0.12, 10);
  ring(black, 0.909, 0.93, 0.129, 0.123);
  p(olive, 0, 0.372, -0.356, 0.186, 0.057, 0.524, metal, 0.86);
  for (const z of [-0.157, -0.571]) p(steel, 0, 0.306, z, 0.171, 0.138, 0.071, metal);
  p(dark, 0, 0.432, -0.17, 0.116, 0.076, 0.101, metal);
  for (const s of signs) {
    p(steel, 0.158 * s, 0.116, -0.098, 0.044, 0.156, 0.145, metal);
    fastener(0.18 * s, 0.121, -0.096, 0.028);
    p(black, 0.136 * s, 0.119, -0.749, 0.038, 0.074, 0.155, cloth);
  }
}
function tempest(tool) {
  const { p, r, e, b, use, breech, bolt, shoe, ring, arc } = fixtures(9, tool);
  const violet = 0x594064,
    light = 0xb69aff;
  breech(0.267, 0.263, 0.36, 0.098, violet, steel, 0.036);
  shoe(0.193, 0.234, 0.255, violet, -0.062);
  bolt(0.149, 0.156);
  b('cell', 0, -0.106, 0.168, -0.31);
  p(dark, 0, 0.058, 0, 0.119, 0.222, 0.183, metal);
  for (let j = 0; j < 4; j++) p(light, 0, 0.015 + 0.041 * j, 0, 0.133, 0.018, 0.185, glow);
  p(gold, 0, 0.169, 0, 0.137, 0.034, 0.192, metal);
  use(0);
  ring(black, 0.281, 0.619, 0.136, 0.103);
  // The fork leaves a genuine opening between the conductors.
  for (const s of signs) {
    arc(
      steel,
      [
        [s * 0.103, 0.12, -0.323],
        [s * 0.224, 0.12, -0.497],
        [s * 0.187, 0.12, -0.815],
        [s * 0.087, 0.12, -1.045],
      ],
      0.047
    );
    arc(
      gold,
      [
        [s * 0.082, 0.22, -0.322],
        [s * 0.162, 0.209, -0.543],
        [s * 0.135, 0.17, -0.806],
        [s * 0.077, 0.14, -1.054],
      ],
      0.024
    );
    for (let j = 0; j < 4; j++) {
      const z = 0.489 + 0.087 * j,
        x = s * (0.202 - 0.009 * j);
      ring(violet, z, z + 0.054, 0.084, 0.077, metal, x, 0.12, 8);
      ring(light, z + 0.043, z + 0.064, 0.078, 0.062, glow, x, 0.12, 8);
    }
    ring(steel, 1.016, 1.076, 0.055, 0.042, metal, 0.08 * s);
    ring(light, 1.073, 1.09, 0.034, 0.021, glow, 0.08 * s);
  }
  b('spark', 0);
  arc(
    light,
    [
      [-0.08, 0.12, -1.079],
      [-0.041, 0.152, -1.086],
      [-0.018, 0.099, -1.087],
      [0.04, 0.142, -1.089],
      [0.081, 0.121, -1.078],
    ],
    0.008,
    glow
  );
  use(0);
}
function sentinel(tool) {
  const { p, ring, bolt, breech, fastener, crest, b, use } = fixtures(10, tool);
  breech(0.178, 0.146, 0.327, 0.088, 0x735b3a, steel, 0.042);
  p(dark, 0, 0.055, -0.157, 0.148, 0.067, 0.251, metal);
  p(gold, 0, 0.058, 0.039, 0.166, 0.085, 0.096, metal);
  for (const s of signs) {
    p(black, s * 0.087, 0.134, -0.111, 0.022, 0.081, 0.271, cloth);
    for (let k = 0; k < 4; k++)
      p(nickel, s * 0.096, 0.135, 0.014 - 0.025 * k, 0.016, 0.067, 0.015, metal, 1, 0.135 * s);
    crest(s * 0.104, 0.131, -0.202, 0.736);
  }
  bolt(0.104, 0.154);
  b('slide', 0);
  p(dark, 0, 0.189, -0.152, 0.177, 0.066, 0.478, metal, 0.88);
  p(steel, 0, 0.225, -0.151, 0.11, 0.028, 0.446, metal);
  for (const z of [0.019, -0.32]) p(gold, 0, 0.254, z, 0.048, 0.055, 0.046, metal);
  use(0);
  ring(black, 0.293, 0.437, 0.084, 0.082);
  ring(nickel, 0.356, 0.428, 0.109, 0.109, metal, 0, 0.085, 8);
  ring(black, 0.427, 0.44, 0.067, 0.061);
  b('mag', 0, 0, -0.123, 0);
  p(dark, 0, -0.02, 0, 0.103, 0.107, 0.122, metal);
  p(gold, 0, -0.073, 0, 0.129, 0.034, 0.145, metal);
}
export const guns = [
  judicator,
  dominion,
  vesper,
  (t) => induction(3, t),
  (t) => thermal(4, t),
  (t) => thermal(5, t),
  bastion,
  longinus,
  tremor,
  tempest,
  sentinel,
  (t) => induction(11, t),
];

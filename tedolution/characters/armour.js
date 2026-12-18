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
  flesh,
  shell,
  signs,
} from './forge.js';

const palette = {
  ted: [blue, gold, cyan],
  martin: [0x435365, 0xed7b32, 0xffad55],
  diana: [0x632532, 0xbe4545, 0xff6248],
  lara: [0x475551, 0xe0d9b8, cyan],
  guard: [0x566351, 0xaa9469, 0xffb358],
};
const boneName = (s, what) => what + (s === 1 ? 'R' : 'L');
export function order(tool, x, y, z, scale = 1, sign = -1) {
  const { fin, bulge: e, rod: r } = tool;
  for (const k of [1, 0.84]) {
    const points = [
      [0, -0.148],
      [0.124, -0.038],
      [0.118, 0.103],
      [0, 0.144],
      [-0.118, 0.103],
      [-0.124, -0.038],
    ];
    fin(
      k === 1 ? gold : dark,
      points.map(([a, b]) => [x + a * k * scale, y + b * k * scale, z + sign * (1 - k) * 0.12 * scale]),
      0.026 * scale,
      metal
    );
  }
  const at = z + sign * 0.041 * scale;
  e(trim, x, y - 0.026 * scale, at, 0.055 * scale, 0.044 * scale, 0.012 * scale, metal);
  for (const s of signs)
    for (let i = 0; i < 2; i++) {
      e(
        trim,
        x + s * (i ? 0.064 : 0.024) * scale,
        y + (i ? 0.023 : 0.057) * scale,
        at,
        0.017 * scale,
        0.024 * scale,
        0.009 * scale,
        metal
      );
    }
}
function harness(tool, kind) {
  const { plate: p, loft: l, rod: r, bulge: e, bone: b, arc, fin, use } = tool;
  const hero = kind === 'ted',
    heavy = kind === 'martin',
    scout = kind === 'lara',
    assault = kind === 'diana',
    guard = kind === 'guard';
  const [c, a, light] = palette[kind],
    t = hero ? trim : a;
  const span = heavy ? 0.58 : scout ? 0.424 : assault ? 0.465 : 0.508,
    outer = heavy ? 0.291 : scout ? 0.194 : assault ? 0.21 : 0.264;
  const hip = b('hips', 0, 0, 1.004, 0);
  p(black, 0, 0.066, 0, 0.595, 0.39, 0.374, cloth, 0.73);
  p(dark, 0, 0.08, -0.02, 0.71, 0.126, 0.44, metal);
  p(a, 0, 0.08, -0.239, 0.186, 0.144, 0.073, metal);
  p(black, 0, 0.08, -0.281, 0.122, 0.079, 0.023, metal);
  for (const s of signs) {
    use(hip);
    p(c, s * 0.295, -0.037, 0, 0.212, 0.283, 0.348, paint, 0.79, 0.18 * s);
    for (let j = 0; j < 2; j++)
      p(0x574133, s * (0.159 + j * 0.094), 0.08, -0.229, 0.084, 0.147, 0.104, cloth);
    if (!guard)
      for (let j = 0; j < 2; j++) {
        p(0x86634c, s * (0.159 + j * 0.094), 0.112, -0.288, 0.081, 0.062, 0.016, cloth);
        e(a, s * (0.159 + j * 0.094), 0.098, -0.302, 0.01, 0.01, 0.01, metal, 6);
      }
    const leg = b(boneName(s, 'thigh'), hip, s * 0.203, 0, 0);
    l(
      black,
      0,
      0,
      0,
      [
        [-0.46, 0.121, 0.119],
        [-0.22, 0.152, 0.146],
        [0.012, 0.151, 0.147],
      ],
      cloth
    );
    l(c, 0, 0, 0, [
      [-0.376, 0.137, 0.151],
      [-0.321, 0.15, 0.177],
      [-0.156, 0.175, 0.18],
      [-0.101, 0.156, 0.17],
    ]);
    p(steel, s * 0.115, -0.228, -0.089, 0.094, 0.195, 0.165, metal);
    p(a, 0, -0.335, -0.05, 0.283, 0.038, 0.268, metal);
    const shin = b(boneName(s, 'shin'), leg, 0, -0.423, 0);
    r(steel, [-0.164, 0, 0], [0.164, 0, 0], 0.115);
    r(dark, [0, -0.41, 0], [0, 0, 0], 0.119, 0.126);
    for (const m of signs) {
      r(steel, [m * 0.123, -0.37, 0.095], [m * 0.131, -0.192, 0.112], 0.032);
      r(black, [m * 0.131, -0.21, 0.112], [m * 0.129, -0.021, 0.089], 0.043);
    }
    l(c, 0, 0, 0, [
      [-0.377, 0.141, 0.168, -0.017],
      [-0.333, 0.153, 0.149, -0.036],
      [-0.129, 0.17, 0.18, -0.012],
      [-0.039, 0.145, 0.162],
    ]);
    p(a, 0, -0.329, -0.036, 0.319, 0.047, 0.326, metal);
    p(steel, 0, -0.209, -0.176, 0.064, 0.231, 0.061, metal, 0.55);
    p(a, 0, -0.007, -0.163, 0.286, 0.241, 0.142, metal, 0.76);
    p(c, 0, 0.001, -0.194, 0.259, 0.214, 0.137, paint, 0.74);
    if (hero)
      for (const m of signs) p(a, m * 0.054, -0.013, -0.265, 0.027, 0.131, 0.028, metal, 0.74, -m * 0.29);
    b(boneName(s, 'boot'), shin, 0, -0.418, 0);
    p(black, 0, -0.106, -0.067, 0.352, 0.114, 0.524, cloth);
    p(steel, 0, -0.053, -0.067, 0.351, 0.048, 0.522, metal);
    p(c, 0, 0.008, -0.071, 0.352, 0.157, 0.506, paint, 1.04);
    for (let j = 0; j < 3; j++)
      p(j === 2 ? a : dark, 0, 0.071 - j * 0.015, -0.12 - j * 0.083, 0.336, 0.068, 0.042, metal);
    if (hero)
      for (let j = 0; j < 6; j++) p(black, (j - 2.5) * 0.046, -0.104, -0.327, 0.028, 0.085, 0.021, cloth);
  }
  const spine = b('spine', hip, 0, 0.115, 0);
  for (let j = 0; j < 4; j++) {
    const rx = 0.29 + j * 0.02;
    l(j === 0 ? dark : c, 0, j * 0.075, 0, [
      [0, rx, 0.216],
      [0.034, rx + 0.019, 0.248],
      [0.098, rx + 0.024, 0.261],
    ]);
    p(a, 0, j * 0.075 + 0.024, -0.237, 0.236 + j * 0.056, 0.014, 0.021, metal);
  }
  l(
    c,
    0,
    0,
    0,
    [
      [0.184, 0.338, 0.232],
      [0.314, 0.449, 0.29],
      [0.512, 0.502, 0.303],
      [0.621, 0.448, 0.265],
      [0.664, 0.322, 0.221],
    ],
    paint,
    16,
    0.71
  );
  l(
    dark,
    0,
    0.625,
    0,
    [
      [-0.034, 0.335, 0.244],
      [0.023, 0.329, 0.26],
      [0.084, 0.296, 0.222],
    ],
    metal,
    18,
    1
  );
  l(
    a,
    0,
    0.682,
    0,
    [
      [0, 0.321, 0.247],
      [0.026, 0.315, 0.243],
    ],
    metal,
    18,
    1
  );
  r(black, [0, 0.62, 0], [0, 0.837, 0], 0.18, 0.168, cloth);
  for (const s of signs) {
    p(c, s * 0.191, 0.447, -0.208, 0.419, 0.311, 0.228, paint, 0.76, -s * 0.123);
    if (!guard)
      for (let j = 0; j < 4; j++) {
        const x = 0.223 + j * 0.019,
          w = 0.275 - j * 0.052;
        p(a, s * x, 0.526 - j * 0.036, -0.331, w, 0.028, 0.029, metal, 0.79, s * 0.264);
      }
    if (hero) {
      for (let j = 0; j < 5; j++)
        e(trim, s * (0.109 + j * 0.055), 0.606 - j * 0.008, -0.295, 0.012, 0.012, 0.012, metal, 6);
      arc(
        gold,
        [
          [s * 0.32, 0.597, -0.286],
          [s * 0.301, 0.492, -0.333],
          [s * 0.183, 0.33, -0.328],
          [s * 0.019, 0.287, -0.307],
        ],
        0.01
      );
    }
  }
  if (hero || heavy) order(tool, 0, 0.441, -0.333, 1.174);
  else p(a, 0, 0.435, -0.331, 0.129, 0.19, 0.042, metal, 0.38);
  if (hero) {
    p(0xc9ad81, -0.288, 0.218, -0.306, 0.062, 0.321, 0.025, cloth, 0.72, -0.186);
    p(0xa98866, -0.34, 0.255, -0.296, 0.056, 0.289, 0.018, cloth, 0.78, -0.26);
    for (let j = 0; j < 7; j++)
      p(0x67483a, -0.292 + j * 0.003, 0.257 - j * 0.021, -0.322, 0.036, 0.006, 0.009, cloth);
    e(red, -0.314, 0.372, -0.351, 0.063, 0.061, 0.023, paint);
    order(tool, -0.314, 0.372, -0.375, 0.24);
  }
  // Twin exhaust stacks, distributor lines and armoured return manifold.
  p(dark, 0, 0.421, 0.315, 0.674, 0.636, 0.264);
  p(c, 0, 0.502, 0.412, 0.355, 0.519, 0.223);
  p(a, 0, 0.698, 0.416, 0.394, 0.066, 0.242, metal);
  for (const s of signs) {
    const x = s * (heavy ? 0.37 : 0.292),
      size = assault ? 0.142 : 0.108;
    r(dark, [x, 0.155, 0.369], [x, 0.731, 0.369], size, size, metal, 12);
    for (const y of [0.171, 0.245, 0.654, 0.728])
      r(a, [x, y, 0.369], [x, y + 0.034, 0.369], size * 1.07, size * 1.07, metal, 12);
    for (let j = 0; j < 4; j++)
      p(
        j === 0 ? light : steel,
        x,
        0.568 - j * 0.066,
        0.369 + size,
        0.114,
        0.028,
        0.023,
        j === 0 ? glow : metal
      );
    if (!guard)
      arc(
        a,
        [
          [x, 0.27, 0.4],
          [x * 1.25, 0.193, 0.355],
          [x * 1.33, 0.224, 0.054],
          [x * 1.22, 0.283, -0.144],
        ],
        0.028
      );
    if (assault) r(light, [x, 0.17, 0.369], [x, 0.026, 0.42], 0.086, 0.024, glow);
    if (heavy) {
      p(steel, x, 0.358, 0.492, 0.196, 0.463, 0.157, metal);
      for (let j = 0; j < 8; j++)
        r(gold, [x - 0.105, 0.167 + j * 0.052, 0.573], [x + 0.104, 0.167 + j * 0.052, 0.573], 0.021);
    }
  }
  for (let j = 0; j < 4; j++)
    r(
      [a, dark, light, black][j],
      [0, 0.49, 0.535 + j * 0.017],
      [0, 0.49, 0.557 + j * 0.017],
      0.16 - 0.027 * j,
      0.16 - 0.027 * j,
      [metal, paint, glow, metal][j],
      20
    );
  if (hero) order(tool, 0, 0.49, 0.613, 0.616, 1);
  if (hero)
    for (let j = 0; j < 3; j++) {
      const s = j === 1 ? -1 : 1;
      b('tear' + j, spine, j === 2 ? -0.096 : s * 0.518, j === 2 ? 0.556 : 0.546, j === 2 ? 0.526 : 0.317);
      // Scratches, exposed metal and scored paint accumulate with shell loss.
      for (let k = 0; k < 4; k++) {
        const z = j === 2 ? 0.004 : -0.002;
        p(
          k % 2 ? steel : black,
          (k - 1.5) * 0.024,
          (k - 1) * 0.028,
          z,
          0.017,
          0.114 - k * 0.013,
          0.021,
          metal,
          0.28,
          0.531
        );
      }
      e(black, 0.024, 0.031, 0.009, 0.038, 0.027, 0.011, metal, 7);
      e(iron, 0.016, 0.036, 0.017, 0.019, 0.018, 0.008, metal, 7);
    }
  for (let j = 0; j < 3; j++) {
    b('lamp' + j, spine, 0.107 * (j - 1), 0.272, 0.547);
    p(light, 0, 0, 0, 0.078, 0.021, 0.025, glow);
  }
  for (const s of signs) {
    const x = span * s;
    const pauldron = b(boneName(s, 'pad'), spine, x, 0.536, 0);
    const radius = outer;
    l(
      c,
      0,
      0,
      0,
      [
        [-0.159, radius, 0.292],
        [-0.096, radius + 0.024, 0.322],
        [0.078, radius, 0.298],
        [0.175, radius * 0.78, 0.238],
        [0.217, radius * 0.39, 0.151],
      ],
      paint,
      18,
      0.78
    );
    for (const [y, h, w] of [
      [-0.176, 0.052, 1.03],
      [-0.093, 0.019, 1.11],
      [0.118, 0.026, 0.93],
    ]) {
      l(
        a,
        0,
        y,
        0,
        [
          [0, radius * w, 0.306 * w],
          [h, radius * w, 0.306 * w],
        ],
        metal,
        18,
        0.78
      );
    }
    if (!guard) {
      for (let j = 0; j < 5; j++)
        e(t, (j - 2) * 0.075, -0.119, -0.322 + 0.016 * (j - 2) ** 2, 0.013, 0.013, 0.012, metal, 6);
      if (hero) {
        if (s === 1) order(tool, 0, 0.03, -0.306, 0.641);
        else for (const m of signs) p(t, m * 0.033, 0.028, -0.309, 0.032, 0.164, 0.026, metal, 1, -m * 0.329);
        for (const m of signs) p(t, m * 0.039, 0.028, 0.31, 0.042, 0.131, 0.025, metal, 1, -m * 0.234);
        for (let j = 0; j < 3; j++)
          p(a, s * radius, 0.007, -0.08 + j * 0.08, 0.038, 0.179, 0.043, metal, 0.66);
      }
      if (assault)
        for (let j = 0; j < 3; j++)
          fin(
            bone,
            [
              [s * 0.13, 0.092 - j * 0.051, -0.289],
              [s * 0.026, 0.132 - j * 0.051, -0.315],
              [-s * 0.07, 0.072 - j * 0.051, -0.313],
            ],
            0.019
          );
      if (scout || heavy) p(a, s * 0.07, 0.02, -0.291, 0.068, 0.2, 0.045, paint, 1, -s * 0.28);
    }
    const arm = b(boneName(s, 'arm'), spine, x, 0.51, 0);
    r(black, [0, -0.357, 0], [0, 0, 0], 0.122, 0.146);
    p(c, 0, -0.207, 0, 0.307, 0.23, 0.305);
    r(steel, [-0.158, -0.354, 0], [0.158, -0.354, 0], 0.108);
    const elbow = b(boneName(s, 'elbow'), arm, 0, -0.36, 0);
    l(c, 0, 0, 0, [
      [-0.369, 0.107, 0.117],
      [-0.295, 0.143, 0.146],
      [-0.127, 0.152, 0.154],
      [-0.062, 0.117, 0.124],
    ]);
    for (const y of [-0.306, -0.117]) r(a, [0, y, 0], [0, y + 0.037, 0], 0.153, 0.151, metal, 12);
    p(steel, s * 0.125, -0.217, 0, 0.096, 0.216, 0.17, metal, 0.73);
    if (!guard)
      for (let j = 0; j < 3; j++)
        p(
          j === 0 ? light : black,
          s * 0.174,
          -0.155 - j * 0.049,
          0,
          0.018,
          0.025,
          0.107,
          j === 0 ? glow : paint
        );
    const palm = b(boneName(s, 'fist'), spine, x, -0.14, -0.26);
    p(dark, 0.017 * s, 0, 0.009, 0.153, 0.168, 0.134, cloth);
    p(c, 0.064 * s, 0, 0.022, 0.067, 0.152, 0.138, metal);
    for (let k = 0; k < 4; k++) {
      const length = 0.11 - 0.008 * Math.abs(1 - k);
      const knuckle = b(boneName(s, 'finger' + k), palm, 0.071 * s, 0.064 - k * 0.043, -0.045);
      p(c, -0.022 * s, 0, -0.032, 0.078, 0.038, 0.085, metal);
      const tip = b(boneName(s, 'joint' + k), knuckle, -0.047 * s, 0, -0.063);
      p(dark, -0.5 * s * length, 0, 0, length, 0.036, 0.053, cloth);
      p(steel, -0.053 * s, 0, -0.018, 0.073, 0.033, 0.028, metal);
      p(c, -0.097 * s, 0, 0.024, 0.043, 0.034, 0.073, metal);
    }
    b(boneName(s, 'thumb'), palm, -s * 0.039, 0.056, 0.072);
    p(steel, -s * 0.029, 0, -0.056, 0.068, 0.062, 0.143, metal, 1, -s * 0.15);
    p(c, -s * 0.052, -0.014, -0.121, 0.061, 0.053, 0.065, metal);
  }
  b('neck', spine, 0, 0.884, -0.073);
  if (guard) {
    e(c, 0, 0, 0, 0.178, 0.2, 0.184);
    p(dark, 0, -0.01, -0.143, 0.284, 0.131, 0.094);
    p(light, 0, 0.004, -0.195, 0.228, 0.019, 0.021, glow);
  } else if (!hero) {
    for (const s of signs) {
      e(dark, s * 0.164, -0.029, 0.023, 0.043, 0.087, 0.084, metal);
      e(a, s * 0.187, -0.024, 0.023, 0.026, 0.054, 0.055, metal);
    }
    arc(
      steel,
      [
        [0.183, -0.057, 0.013],
        [0.185, -0.118, -0.087],
        [0.096, -0.134, -0.184],
      ],
      0.009
    );
    if (scout) {
      r(steel, [0.076, 0.002, -0.146], [0.076, 0.002, -0.216], 0.044);
      r(cyan, [0.076, 0.002, -0.214], [0.076, 0.002, -0.224], 0.034, 0.034, glow);
      e(0x4b3025, 0, 0.016, 0.106, 0.189, 0.207, 0.121, cloth);
      for (const s of signs) e(0x503729, s * 0.148, -0.065, 0.037, 0.043, 0.203, 0.118, cloth);
    } else if (assault) e(0x402a26, 0, 0.048, 0.159, 0.098, 0.086, 0.084, cloth);
  }
}
export const soldier = (kind) => fabricate(kind, (tool) => harness(tool, kind));
export function helmet() {
  return fabricate('helmet', ({ plate: p, loft: l, rod: r, fin }) => {
    l(blue, 0, 0, 0, [
      [-0.196, 0.136, 0.166, -0.04],
      [-0.082, 0.198, 0.202],
      [0.085, 0.215, 0.213],
      [0.165, 0.169, 0.173],
      [0.203, 0.068, 0.108],
    ]);
    for (const s of signs) {
      fin(
        gold,
        [
          [s * 0.066, 0.124, 0],
          [s * 0.181, 0.266, 0],
          [s * 0.191, 0.076, 0],
        ],
        0.128,
        metal
      );
      p(dark, s * 0.091, 0.022, -0.191, 0.204, 0.089, 0.061, metal, 1, s * 0.174);
      p(cyan, s * 0.091, 0.019, -0.22, 0.162, 0.024, 0.024, glow, 1, s * 0.185);
      r(steel, [s * 0.125, -0.128, -0.119], [s * 0.125, -0.128, -0.204], 0.051);
    }
    p(gold, 0, -0.084, -0.217, 0.108, 0.161, 0.056, metal, 0.58);
    for (let j = 0; j < 4; j++) p(black, 0, -0.043 - j * 0.032, -0.244, 0.068, 0.013, 0.015);
  });
}

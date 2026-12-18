import { carapace, vestments, scrapwork } from './regalia.js';
import { enemies } from '../combat/arsenal.js';
import {
  fabricate,
  steel,
  gold,
  trim,
  dark,
  black,
  red,
  bone,
  iron,
  metal,
  paint,
  glow,
  cloth,
  flesh,
  shell,
  signs,
} from './forge.js';

const { sin, cos, PI, min, max, abs } = Math,
  violet = 0xe06bff,
  ash = 0x372f37,
  lava = 0xff3e19,
  moss = 0x91a073,
  rust = 0xb76031;
const id = (limb, s, k = '') => limb + (s > 0 ? 'R' : 'L') + k;
function brood(tool, i) {
  const { bone: b, use, loft: l, plate: p, bulge: e, fin, rod: r, arc, sweep: q } = tool;
  const boss = i === 25,
    queen = i === 5,
    tank = i === 7 || boss,
    leaper = i === 1,
    fly = i === 4,
    sneak = i === 6;
  const shellColor =
    [0x4f344f, 0x733752, 0x583668, 0x624759, 0x613661, 0x784249, 0x1d1837, 0x634447][i] || 0x882c43;
  const ivory = boss ? 0xe5b465 : sneak ? 0x777493 : 0xdcc395,
    meat = 0x46223d;
  const hips = b('hips', 0, 0, 0.76, 0),
    body = b('torso', 0, 0, 0.76, 0);
  e(meat, 0, 0.083, 0.021, 0.389, 0.314, 0.602, flesh);
  e(shellColor, 0, 0.173, 0.436, queen ? 0.493 : 0.347, queen ? 0.56 : 0.29, 0.494, shell);
  for (let j = 0; j < 4; j++) {
    const z = 0.027 + j * 0.207,
      rad = 0.418 - 0.031 * j;
    e(j === 0 ? ivory : shellColor, 0, 0.236, z, rad, 0.231 - 0.016 * j, 0.205, shell, 8);
    if (!sneak)
      r(
        j % 2 ? violet : ivory,
        [0, 0.369, z],
        [0, 0.582 - j * 0.025, z + 0.126],
        0.082,
        0.005,
        j % 2 ? glow : shell
      );
  }
  if (i === 2)
    for (let j = 0; j < 3; j++) e(violet, 0, 0.424 + j * 0.031, 0.152 + j * 0.2, 0.161, 0.151, 0.128, glow);
  if (boss || tank)
    for (let j = 0; j < 6; j++) {
      const x = (j - 2.5) * 0.096;
      arc(
        bone,
        [
          [x, 0.253, -0.211],
          [x, 0.519, -0.061],
          [x * 1.14, 0.492, 0.082],
        ],
        0.031,
        shell
      );
    }
  for (const s of signs) {
    for (let j = 0; j < 3; j++) {
      const z = (j - 1) * 0.352,
        side = (j - 1) * 0.271,
        x = 0.296 * s,
        spread = s * (leaper && j === 2 ? 0.673 : 0.491);
      const leg = b(id('leg', s, j), hips, x, 0, z);
      r(shellColor, [0, 0, 0], [spread, 0.262, side], 0.123, 0.074, shell, 7);
      r(ivory, [0.111 * s, 0.082, 0.16 * side], [spread, 0.274, side], 0.09, 0.086, shell, 7);
      e(violet, spread, 0.269, side, 0.088, 0.08, 0.074, glow, 6);
      b(id('toe', s, j), leg, spread, 0.274, side);
      r(shellColor, [0, 0, 0], [0.091 * s, -0.637, side * 0.533], 0.119, 0.065, shell, 7);
      r(
        ivory,
        [0.091 * s, -0.637, side * 0.533],
        [0.154 * s, -1.033, side * 0.766 - 0.124],
        0.069,
        0.004,
        shell,
        6
      );
      if (tank || (leaper && j === 2)) r(ivory, [0, 0, 0], [s * 0.156, 0.261, 0.105], 0.105, 0.002, shell, 6);
    }
    use(body);
    if (queen)
      for (let k = 0; k < 7; k++)
        e(
          k % 2 ? red : violet,
          s * (0.352 + 0.043 * sin(k)),
          0.205 + 0.23 * sin(k),
          0.461 + 0.301 * cos(k),
          0.104,
          0.129,
          0.11,
          k % 2 ? shell : glow,
          7
        );
    if (fly) {
      b(id('wing', s), body, s * 0.196, 0.291, 0.047);
      for (let j = 0; j < 3; j++) {
        const x = s * (1.623 - j * 0.24),
          z = j * 0.296;
        fin(
          j === 0 ? ivory : 0x925897,
          [
            [0, 0, 0],
            [x, 0.343 - j * 0.203, z - 0.18],
            [x * 0.72, 0.089 - j * 0.169, z + 0.144],
            [0.172 * s, -0.028, z * 0.39],
          ],
          0.05,
          shell
        );
        r(violet, [0, 0, 0], [x, 0.343 - j * 0.203, z - 0.18], 0.027, 0.002, glow);
      }
    }
    b(id('claw', s), body, 0.29 * s, 0.063, -0.392);
    const extent = tank ? 0.78 : 0.58;
    r(shellColor, [0, 0, 0], [0.328 * s, 0.322, -0.366], 0.128, 0.102, shell);
    tool.detachable(id('shell', s), () => {
      q(
        ivory,
        [
          [0.328 * s, 0.322, -0.365],
          [0.396 * s, 0.314, -extent - 0.084],
          [0.345 * s, 0.195, -extent - 0.274],
          [0.187 * s, -0.13, -extent - 0.358],
          [0.076 * s, -0.288, -extent - 0.425],
        ],
        [0.121, 0.141, 0.092, 0.066, 0.003],
        shell,
        10,
        8,
        0.671
      );
      if (i === 3 || tank) {
        e(shellColor, 0.338 * s, 0.124, -0.711, 0.159, 0.231, 0.262, shell, 9);
        for (let j = 0; j < 3; j++)
          r(
            bone,
            [0.339 * s, 0.171, -0.568 - j * 0.154],
            [0.473 * s, 0.288, -0.656 - j * 0.17],
            0.058,
            0.004,
            shell
          );
      }
    });
  }
  const head = b('head', body, 0, 0.089, -0.49);
  e(shellColor, 0, 0, 0, 0.329, 0.268, 0.334, shell);
  e(black, 0, -0.127, -0.234, 0.218, 0.156, 0.134, flesh);
  l(
    i === 3 ? bone : shellColor,
    0,
    0,
    0,
    [
      [0.031, 0.205, 0.094, -0.237],
      [0.16, 0.359, 0.258, -0.031],
      [0.283, 0.283, 0.224],
      [0.364, 0.051, 0.197, 0.082],
    ],
    shell
  );
  if (i === 2) {
    e(violet, 0, -0.124, -0.308, 0.166, 0.144, 0.104, glow);
    r(black, [0, -0.087, -0.374], [0, -0.081, -0.465], 0.079, 0.099, flesh);
  }
  for (const s of signs) {
    use(head);
    for (let j = 0; j < (s === 1 ? 3 : 2); j++) {
      const x = s * (0.091 + j * 0.061),
        y = 0.045 + j * 0.032,
        z = -0.315 + j * 0.021;
      e(black, x, y, z, 0.057, 0.069 - j * 0.008, 0.048, shell, 8);
      e(violet, x, y, z - 0.038, 0.031, 0.041 - j * 0.006, 0.017, glow, 8);
      e(black, x, y, z - 0.054, 0.009, 0.028 - j * 0.005, 0.007, shell, 6);
    }
    for (let j = 0; j < 3; j++)
      r(
        ivory,
        [s * (0.04 + j * 0.046), -0.056, -0.363 + j * 0.01],
        [s * (0.036 + j * 0.033), -0.189 - j * 0.027, -0.417],
        0.031,
        0.003,
        shell,
        5
      );
    q(
      ivory,
      [
        [0.206 * s, 0.098, -0.067],
        [0.331 * s, 0.227, -0.032],
        [0.398 * s, 0.461, 0.191],
      ],
      [0.104, 0.072, 0.002],
      shell
    );
    r(shellColor, [s * 0.163, 0.098, -0.277], [s * 0.309, 0.162, -0.184], 0.083, 0.056, shell);
    r(ivory, [s * 0.091, 0.123, -0.316], [s * 0.296, 0.199, -0.209], 0.031, 0.014, shell);
    if (boss || i === 3) {
      for (let m = 0; m < 4; m++) {
        const w = 0.344 - m * 0.026;
        r(
          ivory,
          [s * (0.092 + m * 0.041), 0.122, -0.301 + m * 0.028],
          [s * (0.177 + m * 0.118), w, -0.617 + m * 0.035],
          0.066,
          0.004,
          shell
        );
      }
      p(shellColor, s * 0.174, 0.191, -0.289, 0.258, 0.138, 0.119, shell, 0.752, s * 0.378);
    }
    if (tank || sneak) r(ivory, [0.252 * s, 0.172, -0.056], [0.416 * s, 0.379, -0.606], 0.09, 0.002, shell);
    b(id('jaw', s), head, 0.219 * s, -0.062, -0.183);
    q(
      ivory,
      [
        [0, 0, 0],
        [0.051 * s, -0.177, -0.113],
        [0.066 * s, -0.243, -0.201],
        [-0.111 * s, -0.187, -0.374],
      ],
      [0.078, 0.064, 0.048, 0.003],
      shell,
      9,
      7
    );
    if (boss) {
      b(id('plate', s), body, 0.313 * s, 0.202, 0.121);
      for (let j = 0; j < 4; j++)
        r(
          ivory,
          [0, 0.014, 0.117 * j],
          [s * (0.412 - j * 0.059), 0.713 - j * 0.078, 0.292 * j],
          0.139,
          0.008,
          shell
        );
      e(violet, 0, -0.038, -0.267, 0.107, 0.138, 0.117, glow);
    }
  }
  b('muzzle', head, 0, -0.11, -0.477);
}
function engineLegs(tool, body, count, warrior, col, trim) {
  const { bone: b, bulge: e, plate: p, rod: r } = tool;
  for (const s of signs)
    for (let j = 0; j < count; j++) {
      const d = (j - (count - 1) / 2) * 0.51;
      const leg = b(id('leg', s, j), body, s * (warrior ? 0.181 : 0.261), 0, d);
      const x = warrior ? 0.016 * s : 0.353 * s;
      r(dark, [0, 0, 0], [x, -0.391, d * 0.443], 0.121, 0.079);
      p(col, x * 0.59, -0.185, d * 0.193, 0.241, 0.352, 0.273, paint, 0.821, s * (warrior ? 0.072 : 0.66));
      r(steel, [x - 0.143, -0.386, d * 0.443], [x + 0.143, -0.386, d * 0.443], 0.098);
      b(id('toe', s, j), leg, x, -0.391, d * 0.443);
      p(col, 0, -0.176, 0, 0.239, 0.366, 0.251, paint, 0.84);
      p(trim, 0, -0.016, -0.112, 0.21, 0.204, 0.103, metal, 0.647);
      p(black, 0, -0.389, -0.062, 0.271, 0.15, 0.374, cloth);
      p(steel, 0, -0.347, -0.116, 0.261, 0.139, 0.291, metal);
      r(steel, [s * 0.087, -0.066, 0.098], [s * 0.093, -0.291, 0.102], 0.029, 0.037, metal, 6);
      p(black, 0, -0.306, -0.109, 0.251, 0.048, 0.182, metal);
      p(trim, 0, -0.298, -0.147, 0.219, 0.018, 0.137, metal);
      if (!warrior) {
        r(gold, [s * 0.138, -0.031, 0.042], [s * 0.146, -0.324, 0.049], 0.03);
        p(trim, 0.156 * s, -0.218, 0.041, 0.088, 0.123, 0.192);
      }
    }
}
function legion(tool, i) {
  const { bone: b, use, plate: p, bulge: e, rod: r, loft: l, fin, arc } = tool;
  const boss = i === 26,
    priest = i === 13,
    knight = i === 15,
    leader = i === 14,
    heavy = i === 12,
    scope = i === 10;
  const melee = i === 9 || knight,
    accent = boss ? gold : knight ? 0x96674c : steel;
  const body = b('torso', 0, 0, 0.853, 0);
  engineLegs(tool, b('hips', 0, 0, 0.853, 0), 1, true, ash, accent);
  use(body);
  l(
    black,
    0,
    0,
    0,
    [
      [-0.029, 0.226, 0.151],
      [0.125, 0.257, 0.176],
      [0.46, 0.364, 0.226],
      [0.651, 0.268, 0.192],
    ],
    cloth
  );
  for (let j = 0; j < 3; j++)
    p(ash, 0, 0.112 + j * 0.126, -0.084, 0.466 + j * 0.062, 0.157, 0.242, metal, 0.882);
  p(red, 0, 0.027, -0.116, 0.52, 0.076, 0.207, cloth);
  p(steel, 0, 0.025, -0.224, 0.148, 0.117, 0.056, metal, 0.678);
  p(black, 0, 0.025, -0.257, 0.104, 0.083, 0.028, metal, 0.677);
  r(black, [0, 0.459, 0], [0, 0.794, 0], 0.161, 0.118);
  for (let j = 0; j < 3; j++)
    p(steel, 0, 0.149 + 0.065 * j, -0.196, 0.371 + j * 0.044, 0.024, 0.061, metal, 0.81);
  for (const s of signs) {
    p(black, s * 0.19, 0.07, -0.161, 0.122, 0.181, 0.156, cloth);
    p(accent, s * 0.19, 0.131, -0.25, 0.132, 0.059, 0.019, metal);
  }
  p(steel, 0, 0.46, 0, 0.759, 0.32, 0.446, metal, 0.71);
  p(ash, 0, 0.453, -0.101, 0.782, 0.277, 0.348, paint, 0.676);
  for (const s of signs) {
    use(body);
    arc(
      lava,
      [
        [0.307 * s, 0.54, -0.211],
        [0.172 * s, 0.516, -0.281],
        [0.133 * s, 0.442, -0.281],
        [0, 0.364, -0.266],
      ],
      0.017,
      glow
    );
    if (priest || boss || leader || knight) {
      fin(
        red,
        [
          [s * 0.062, 0.601, 0.238],
          [s * 0.313, 0.641, 0.224],
          [s * 0.464, -0.46, 0.347],
          [s * 0.095, -0.337, 0.288],
        ],
        0.036,
        cloth
      );
      for (let k = 0; k < 3; k++)
        r(
          accent,
          [s * (0.132 + k * 0.117), 0.517, 0.162],
          [s * (0.222 + k * 0.194), 0.887 + 0.12 * (2 - k), 0.191],
          0.061,
          0.001,
          metal
        );
    }
    if (i === 11 || heavy)
      r(i === 11 ? red : steel, [s * 0.218, 0.091, 0.267], [s * 0.218, 0.659, 0.267], 0.133, 0.123);
    const arm = b(id('arm', s), body, 0.372 * s, 0.516, 0);
    const outer = heavy || knight || boss ? 0.412 : 0.313;
    tool.detachable(id('shell', s), () => {
      p(ash, 0, 0, 0, outer, 0.304, 0.428, paint, 1.17, -s * 0.19);
      p(accent, 0, -0.116, 0, outer + 0.03, 0.043, 0.448, metal, 1, -s * 0.19);
      p(lava, 0, 0.01, -0.211, 0.039, 0.192, 0.034, glow, 1, s * 0.59);
      for (let j = 0; j < 3; j++)
        r(
          accent,
          [s * 0.099, 0.079 - 0.047 * j, -0.18],
          [s * 0.054, 0.144 - 0.047 * j, -0.231],
          0.016,
          0.009,
          metal,
          6
        );
      p(accent, 0, -0.361, -0.382, 0.183, 0.046, 0.04, metal);
      if (boss || knight)
        for (let j = 0; j < 3; j++) {
          p(ash, s * 0.097, -0.024 * j, 0.052 - j * 0.037, 0.272, 0.111, 0.312, metal, 1.1, -s * 0.238);
          r(
            accent,
            [s * 0.168, 0.06, 0.121 - j * 0.112],
            [s * 0.318, 0.308, 0.125 - j * 0.129],
            0.069,
            0.003,
            metal
          );
        }
      if (knight || boss || i === 9) r(accent, [s * 0.071, 0.086, 0], [s * 0.251, 0.327, 0.06], 0.078, 0.004);
    });
    r(black, [0, 0, 0], [0.046 * s, -0.35, -0.005], 0.123, 0.096);
    p(ash, 0.041 * s, -0.336, -0.128, 0.214, 0.223, 0.347);
    p(steel, 0.039 * s, -0.337, -0.32, 0.173, 0.166, 0.144, metal);
    if (s === 1) {
      if (melee) {
        r(steel, [0, -0.531, -0.261], [0, 0.366, -0.401], 0.032);
        if (knight) {
          r(lava, [0, -0.282, -0.311], [0, 0.731, -0.664], 0.082, 0.012, glow);
          r(steel, [0, -0.274, -0.371], [0, 0.754, -0.619], 0.071, 0.004);
        } else {
          p(iron, 0, 0.302, -0.407, 0.276, 0.209, 0.447, metal);
          p(lava, 0, 0.312, -0.609, 0.269, 0.216, 0.062, glow);
        }
      } else {
        const z = scope ? 1.248 : heavy || boss ? 0.981 : 0.767,
          R = heavy || boss ? 0.142 : 0.077;
        p(ash, 0, -0.293, -0.387, R * 2.46, R * 2.3, 0.519);
        r(steel, [0, -0.293, -0.453], [0, -0.293, -z], R, R * 0.942);
        r(lava, [0, -0.293, -z], [0, -0.293, -z - 0.027], R * 0.581, R * 0.581, glow);
        for (let n = 0; n < 3; n++)
          r(n ? accent : ash, [0, -0.293, -z + 0.066 * n], [0, -0.293, -z + 0.046 + 0.066 * n], R * 1.16);
        r(black, [0, -0.293, -z - 0.024], [0, -0.293, -z - 0.029], R * 0.226);
        if (scope) r(black, [0, -0.166, -0.217], [0, -0.166, -0.552], 0.045);
        if (i === 11)
          arc(
            iron,
            [
              [0, -0.28, -0.3],
              [0.156, -0.506, 0],
              [0, -0.276, 0.171],
            ],
            0.039
          );
        b('muzzle', arm, 0, -0.293, -z);
      }
    } else if (priest) {
      r(gold, [0, -1.195, -0.212], [0, 0.466, -0.346], 0.024);
      e(lava, 0, 0.54, -0.351, 0.078, 0.126, 0.076, glow);
    } else if (boss) {
      r(steel, [0, -0.632, -0.21], [0, 0.556, -0.431], 0.049);
      p(gold, 0, -0.161, -0.289, 0.462, 0.069, 0.141, metal);
      for (const dir of signs) {
        r(gold, [dir * 0.073, -0.186, -0.316], [0, 0.887, -0.497], 0.039, 0.008);
        r(ash, [dir * 0.049, -0.124, -0.352], [0, 0.886, -0.513], 0.046, 0.009);
      }
      r(lava, [0, -0.159, -0.294], [0, 0.888, -0.574], 0.085, 0.009, glow);
    }
    if (boss) {
      b(id('plate', s), body, s * 0.147, 0.469, -0.267);
      p(ash, 0, 0, 0, 0.286, 0.344, 0.084, metal, 0.64, -s * 0.176);
      p(gold, 0.079 * s, 0, -0.054, 0.046, 0.321, 0.046, metal, 1, -s * 0.136);
    }
  }
  b('head', body, 0, 0.778, -0.051);
  l(
    ash,
    0,
    0,
    0,
    [
      [-0.174, 0.081, 0.119, -0.06],
      [-0.073, 0.17, 0.165],
      [0.103, 0.176, 0.178],
      [0.174, 0.135, 0.134],
      [0.213, 0.029, 0.061],
    ],
    metal
  );
  for (const s of signs) {
    p(lava, s * 0.073, 0.018, -0.17, 0.136, 0.032, 0.041, glow, 0.79, s * 0.271);
    p(steel, s * 0.064, -0.091, -0.144, 0.041, 0.142, 0.046, metal, 0.492, -s * 0.196);
    if (leader || boss || knight) r(accent, [s * 0.12, 0.048, 0], [s * 0.241, 0.342, -0.159], 0.069, 0.005);
    if (priest) p(black, s * 0.163, 0.048, 0.076, 0.133, 0.414, 0.334, cloth, 1.4, s * 0.24);
  }
  for (let j = 0; j < 3; j++) p(steel, 0, -0.053 - j * 0.029, -0.191, 0.106 - 0.016 * j, 0.011, 0.026, metal);
  p(accent, 0, 0.136, -0.152, 0.038, 0.167, 0.042, metal, 0.371);
  if (scope) e(lava, 0.073, 0.033, -0.197, 0.057, 0.057, 0.033, glow);
  if (leader) p(red, 0, 0.191, 0.061, 0.034, 0.224, 0.394, cloth);
  if (boss) {
    for (let j = 0; j < 11; j++) {
      const angle = -1.8 + 0.36 * j,
        x = sin(angle),
        y = cos(angle);
      r(gold, [x * 0.346, y * 0.346, 0.183], [x * 0.411, y * 0.411, 0.183], 0.029, 0.012);
      if (j > 0)
        r(
          gold,
          [sin(angle - 0.36) * 0.346, cos(angle - 0.36) * 0.346, 0.183],
          [x * 0.346, y * 0.346, 0.183],
          0.017
        );
      if (j === 0 || j === 10) r(gold, [x * 0.346, y * 0.346, 0.183], [x * 0.061, -0.231, 0.101], 0.029);
    }
    b('core', body, 0, 0.467, -0.279);
    e(lava, 0, 0, 0, 0.15, 0.185, 0.088, glow);
  }
}
function foundry(tool, i) {
  const { bone: b, use, plate: p, bulge: e, rod: r, loft: l, fin, arc } = tool;
  const boss = i === 24,
    tank = i === 23,
    machine = tank || boss,
    ram = i === 18,
    jump = i === 20,
    gun = i === 17 || i === 21 || machine;
  const col = [0x875238, 0x585750, 0xa14e2e, 0x5c6058, 0x692f26, 0x916039, 0x795649, 0x626454, 0x9d3e24][
    i - 16
  ];
  const body = b('torso', 0, 0, 0.853, 0);
  engineLegs(tool, b('hips', 0, 0, 0.853, 0), tank ? 2 : 1, !machine, col, rust);
  use(body);
  e(machine ? dark : moss, 0, 0.273, 0, 0.391, 0.415, 0.24, machine ? metal : flesh);
  p(col, 0, 0.264, 0.134, 0.743, 0.562, 0.398, metal, 0.857);
  p(dark, 0, 0.106, -0.116, 0.628, 0.151, 0.292, cloth);
  p(steel, 0, 0.104, -0.277, 0.224, 0.114, 0.063, metal, 0.832);
  for (let j = 0; j < 3; j++) p(black, (j - 1) * 0.046, 0.104, -0.31, 0.017, 0.072, 0.021, metal);
  for (const s of signs) {
    p(iron, s * 0.216, 0.113, -0.189, 0.124, 0.178, 0.164, metal);
    p(gold, s * 0.217, 0.14, -0.277, 0.093, 0.017, 0.033, metal);
    r(steel, [s * 0.356, 0.17, 0.071], [s * 0.455, 0.546, 0.111], 0.047, 0.041);
    arc(
      black,
      [
        [s * 0.249, 0.139, -0.112],
        [s * 0.374, 0.221, -0.087],
        [s * 0.38, 0.316, 0.148],
      ],
      0.034
    );
  }
  p(
    i === 17 || i === 20 || i === 21 || i === 23 ? col : rust,
    0,
    0.477,
    -0.133,
    0.719,
    0.344,
    0.322,
    paint,
    0.775,
    0.098
  );
  for (let j = 0; j < 3; j++) p(black, 0, 0.356 + j * 0.057, -0.3, 0.312, 0.033, 0.031, metal, 1, -0.271);
  if (ram) p(iron, 0, 0.51, -0.329, 0.735, 0.236, 0.317, metal, 0.961);
  for (const s of signs) {
    use(body);
    if (jump || machine) {
      r(steel, [s * 0.231, 0.121, 0.301], [s * 0.231, 0.889, 0.292], 0.109, 0.092);
      r(black, [s * 0.231, 0.857, 0.292], [s * 0.231, 0.924, 0.284], 0.101, 0.11);
      if (jump) r(0xffbc3d, [s * 0.229, 0.16, 0.318], [s * 0.233, -0.233, 0.388], 0.087, 0.011, glow);
    }
    if (ram || boss) r(bone, [s * 0.246, 0.544, -0.187], [s * 0.324, 0.637, -0.731], 0.116, 0.004);
    const arm = b(id('arm', s), body, 0.426 * s, 0.478, 0.021);
    r(machine ? dark : moss, [0, 0, 0], [s * 0.087, -0.371, -0.109], 0.134, 0.116, machine ? metal : flesh);
    tool.detachable(id('shell', s), () => {
      p(s === 1 ? col : steel, 0, 0, 0, s === 1 ? 0.362 : 0.316, 0.317, 0.408, metal, 1.156, -s * 0.207);
      for (let j = 0; j < 3; j++)
        e(gold, s * (0.11 - j * 0.092), 0.058, -0.213, 0.019, 0.019, 0.016, metal, 5);
    });
    p(iron, s * 0.088, -0.35, -0.133, 0.249, 0.27, 0.269, metal);
    p(machine ? dark : moss, s * 0.092, -0.433, -0.271, 0.212, 0.191, 0.191, machine ? metal : flesh);
    if ((gun && s === 1) || tank) {
      const R = machine ? 0.131 : 0.078;
      r(steel, [0, -0.336, -0.193], [0, -0.336, -0.84], R);
      for (let k = 0; k < 3; k++)
        r(iron, [0, -0.336, -0.513 - k * 0.104], [0, -0.336, -0.547 - k * 0.104], R * 1.16);
      r(0xffb646, [0, -0.336, -0.84], [0, -0.336, -0.851], R * 0.467, R * 0.467, glow);
      r(black, [0, -0.336, -0.847], [0, -0.336, -0.856], R * 0.203);
      if (boss || tank)
        for (let k = 0; k < 6; k++) {
          const x = R * cos((k * PI) / 3),
            y = -0.336 + R * sin((k * PI) / 3);
          r(steel, [x, y, -0.531], [x, y, -0.891], 0.037, 0.036, metal, 8);
          r(black, [x, y, -0.891], [x, y, -0.894], 0.023, 0.022, metal, 8);
        }
      if (s === 1) b('muzzle', arm, 0, -0.336, -0.855);
    } else if (i === 19 && s === -1) {
      p(steel, 0.139, -0.331, -0.467, 0.836, 1.182, 0.143, metal, 0.826);
      for (let k = 0; k < 5; k++)
        p(k % 2 ? col : dark, 0.14, -0.802 + 0.232 * k, -0.541, 0.768, 0.189, 0.064, metal, 0.945, 0.057);
    } else if (i === 21) {
      for (const dir of signs) r(steel, [0, -0.351, -0.211], [dir * 0.164, -0.202, -0.478], 0.062, 0.038);
    } else if (i === 22 || boss) {
      for (let k = 0; k < 3; k++)
        r(bone, [(k - 1) * 0.092, -0.337, -0.218], [(k - 1) * 0.119, -0.412, -0.61], 0.048, 0.008);
    } else {
      r(dark, [0, -0.638, -0.256], [0, 0.091, -0.324], 0.039);
      p(steel, 0, 0.031, -0.368, 0.104, 0.304, 0.229, metal, 0.676);
      p(bone, 0, 0.046, -0.482, 0.057, 0.319, 0.047, metal);
    }
    if (boss) {
      b(id('plate', s), body, 0.213 * s, 0.452, -0.312);
      p(iron, 0, 0, 0, 0.381, 0.424, 0.109, metal, 0.81, -s * 0.214);
      for (let j = 0; j < 3; j++) p(gold, 0, 0.116 - j * 0.111, -0.056, 0.366, 0.045, 0.03, metal, 1, -0.218);
    }
  }
  if (boss) {
    b('core', body, 0, 0.459, -0.329);
    e(0xffbe51, 0, 0, 0, 0.141, 0.183, 0.065, glow);
  }
  b('head', body, 0, machine ? 0.699 : 0.741, -0.116);
  if (machine) {
    p(dark, 0, 0.064, 0, 0.488, 0.349, 0.395, metal, 0.775);
    p(iron, 0, 0.168, -0.019, 0.548, 0.129, 0.389, metal);
    p(0xffb13e, 0, 0.068, -0.201, 0.331, 0.052, 0.041, glow);
    for (let j = 0; j < 5; j++) p(steel, (j - 2) * 0.064, -0.046, -0.209, 0.037, 0.123, 0.031, metal);
  } else {
    e(moss, 0, 0, 0, 0.21, 0.21, 0.202, flesh);
    p(0x718263, 0, -0.113, -0.139, 0.302, 0.138, 0.201, flesh, 1.038);
    p(iron, 0, 0.121, -0.062, 0.381, 0.113, 0.283, metal);
    for (const s of signs) {
      p(black, s * 0.087, 0.036, -0.177, 0.153, 0.078, 0.043, metal, 1, s * 0.171);
      e(0xffb53e, s * 0.072, 0.031, -0.211, 0.034, 0.019, 0.013, glow, 6);
      p(0x687151, s * 0.078, 0.076, -0.202, 0.179, 0.053, 0.042, flesh, 1, s * 0.336);
      r(0x7c8960, [s * 0.152, 0.036, 0], [s * 0.293, 0.101, 0.071], 0.076, 0.005, flesh);
      p(0x5c6144, s * 0.036, -0.022, -0.206, 0.075, 0.075, 0.059, flesh, 1, -s * 0.297);
      p(black, s * 0.038, -0.033, -0.239, 0.023, 0.014, 0.025, metal);
      p(black, s * 0.058, -0.084, -0.24, 0.118, 0.014, 0.018, cloth);
      for (let k = 0; k < 3; k++)
        r(
          bone,
          [s * (0.016 + k * 0.024), -0.099, -0.249],
          [s * (0.019 + k * 0.024), -0.069, -0.251],
          0.013,
          0.003,
          shell,
          5
        );
      r(bone, [s * 0.111, -0.141, -0.23], [s * 0.163, -0.018, -0.331], 0.04, 0.004, shell);
    }
    if (i === 21) e(gold, 0, 0.139, -0.213, 0.069, 0.068, 0.04, metal);
  }
}
export function invader(kind) {
  const spec = enemies[kind],
    model = new THREE.Group();
  const factory = spec.team === 'vesper' ? brood : spec.team === 'ash' ? legion : foundry;
  const regalia = spec.team === 'vesper' ? carapace : spec.team === 'ash' ? vestments : scrapwork;
  const body = fabricate(kind, (tool) => {
      factory(tool, kind);
      regalia(tool, kind);
    }),
    j = body.userData.joints;
  if (!body.geometry.boundingBox) body.geometry.computeBoundingBox();
  const scale = spec.height / body.geometry.boundingBox.max.y;
  const girth = [
    0.79, 0.81, 0.89, 1.03, 0.81, 1.09, 0.736, 1.01, 0.88, 1.126, 0.781, 0.93, 1.19, 0.811, 0.96, 1.052,
    0.907, 0.983, 1.204, 0.94, 0.86, 0.828, 1.243, 0.91, 1.116, 0.948, 1.085,
  ][kind];
  body.scale.set(scale * girth, scale, scale * (spec.team === 'vesper' ? 0.811 : 1));
  model.add(body);
  model.name = spec.name;
  model.userData = {
    kind,
    j,
    body,
    scale,
    plates: body.userData.plates,
    muzzle: j.muzzle || j.head,
    height: spec.height,
    fall: 0,
  };
  return model;
}
export function animateInvader(d, s, t, dt) {
  const { kind: i, j, body } = d,
    beast = i < 8 || i === 25;
  const pace = ((s.stride ?? t * (s.speed || 0)) * 3.26) / max(0.61, d.scale),
    run = min(1, (s.speed || 0) * 0.53);
  const swing = s.attack || s.melee || 0,
    attack = sin(swing * PI),
    strike = sin(swing * PI * 2),
    hit = s.hit || 0;
  const phase = (s.phase || 1) - 1,
    wind = s.warning > 0 ? 1 : 0;
  const wobble = sin(3 * t + i * 0.54),
    recoil = s.fire || 0;
  d.fall += ((s.dead ? 1 : 0) - d.fall) * (1 - Math.exp(-dt * 7));
  j.hips.position.y = (beast ? 0.76 : 0.853) - 0.34 * d.fall;
  j.hips.rotation.z = 0.42 * d.fall;
  j.torso.position.y =
    (beast ? 0.76 : 0.853) +
    0.016 * wobble +
    0.038 * run * abs(sin(pace)) -
    0.063 * attack -
    0.065 * hit -
    0.51 * d.fall;
  j.torso.rotation.set(
    (beast ? 0.036 : -0.072) +
      0.05 * wobble +
      0.16 * hit +
      0.081 * recoil -
      0.21 * attack +
      0.16 * wind -
      0.747 * d.fall,
    0.086 * run * cos(pace) + 0.248 * strike,
    0.07 * run * sin(pace) + 0.086 * hit + 0.606 * d.fall
  );
  j.head.rotation.set(
    0.047 * cos(t * 3.7) - 0.176 * wind + 0.177 * hit,
    -0.174 * sin(1.8 * t + i) * 0.63,
    0.037 * wobble
  );
  if (j.halo) j.halo.rotation.z = t * (0.14 + phase * 0.213);
  if (j.mill) j.mill.rotation.z -= dt * (2.6 + 18 * attack + phase * 4);
  if (j.core) j.core.scale.setScalar((phase ? 1.11 : 0.48) + 0.097 * wobble + (s.expose > 0 ? 0.37 : 0));
  for (const a of signs) {
    const plate = j[id('plate', a)];
    if (plate) {
      plate.rotation.y = -a * min(1.57, phase * 0.772 + (s.expose > 0 ? 0.881 : 0));
      plate.rotation.z = a * phase * 0.161;
    }
    const arm = j[id('arm', a)];
    if (arm) {
      const ranged = enemies[i].range > 5 || i === 24 || i === 26;
      arm.rotation.set(
        (ranged ? 0.143 : 0.279 * run * a * sin(pace)) +
          0.235 * recoil +
          attack * (a === 1 ? 1.374 : 0.772) +
          0.791 * wind +
          0.111 * wobble,
        -0.11 * a + 0.512 * strike * a,
        0.082 * a - 0.319 * a * attack
      );
    }
    if (beast) {
      j[id('claw', a)].rotation.set(
        0.131 * wobble + 0.924 * strike + 0.217 * wind,
        -a * (0.081 + 0.322 * strike),
        a * (0.11 + 0.461 * attack)
      );
      j[id('jaw', a)].rotation.y = a * (0.071 * wobble - 0.241 * wind - 0.732 * attack);
      if (i === 4) j[id('wing', a)].rotation.z = a * (0.621 * sin(t * 29) + 0.212);
    }
    for (let k = 0; k < (beast ? 3 : i === 23 ? 2 : 1); k++) {
      const leg = j[id('leg', a, k)],
        toe = j[id('toe', a, k)],
        cycle = pace + (a === 1 ? PI : 0) + k * PI;
      const step = run * sin(cycle),
        lift = max(0, run * cos(cycle));
      if (beast) {
        leg.rotation.y = a * (0.269 * step + 0.048 * wobble);
        leg.rotation.z = a * (0.153 * lift - 0.068 * attack);
        toe.rotation.x = 0.201 * step - 0.08 * lift;
      } else {
        leg.rotation.x = 0.47 * step + 0.167 * lift;
        toe.rotation.x = -0.391 * lift;
      }
    }
  }
}

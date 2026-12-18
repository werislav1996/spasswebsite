// Armour profiles, glands and operating mechanisms. All shapes become part
// of the existing indexed skin. The two sacrificial shells stay independent.
import {
  steel,
  gold,
  trim,
  black,
  dark,
  red,
  iron,
  metal,
  paint,
  glow,
  cloth,
  flesh,
  shell,
  signs,
} from './forge.js';

const ember = 0xff5321,
  venom = 0xff8ee5,
  horn = 0xe1be88,
  plum = 0x41273b,
  midnight = 0x201829;
const patina = 0x755647,
  brass = 0xbb873d,
  oxide = 0x914129,
  scarlet = 0x861b20;
const { sin, cos, PI } = Math;
const suffix = (s) => (s < 0 ? 'L' : 'R');

export function profile(t, i) {
  if (i < 8 || i === 25) brood(t, i);
  else if (i < 16 || i === 26) legion(t, i);
  else scrap(t, i);
}

// A low, folded breast shield. The trailing rim is a different material
// from the chitin underneath, so its edge survives strong backlighting.
function brood(t, i) {
  const { at, bone: b, loft: l, rod: r, fin, bulge: e, sweep: q } = t;
  const siege = i === 7 || i === 25;
  const coat =
    [0x6f3552, 0xa1494a, 0x804471, 0x863e48, 0x674064, 0x924255, 0x30233f, 0x7c463a][i] || 0x983e36;
  if (i === 2) {
    b('throat', at('head'), 0, -0.157, -0.164);
    l(
      0x923057,
      0,
      0,
      0,
      [
        [-0.29, 0.056, 0.075, 0.03],
        [-0.203, 0.259, 0.166],
        [-0.05, 0.296, 0.226],
        [0.054, 0.211, 0.133],
      ],
      flesh,
      9
    );
    for (const s of signs)
      for (let k = 0; k < 3; k++) {
        r(
          k === 1 ? venom : horn,
          [s * (0.055 + k * 0.067), -0.011, -0.217],
          [s * (0.031 + k * 0.049), -0.206, -0.143],
          0.02,
          0.009,
          k === 1 ? glow : shell,
          5
        );
      }
  }
  if (i === 5) {
    b('sac', at('torso'), 0, 0.27, 0.588);
    e(0x812647, 0, 0, 0.077, 0.552, 0.514, 0.56, flesh, 10);
    for (const s of signs)
      for (let k = 0; k < 3; k++) {
        const a = k * 0.76 - 0.74;
        e(
          k === 1 ? venom : 0xba5885,
          s * 0.457,
          0.27 * sin(a),
          0.164 + 0.329 * sin(a),
          0.128,
          0.114,
          0.114,
          k === 1 ? glow : flesh,
          7
        );
        q(
          horn,
          [
            [0, 0.378, 0.141 + k * 0.064],
            [s * 0.337, 0.456, 0.13 + k * 0.127],
            [s * 0.55, 0.213, 0.047 + k * 0.144],
            [s * 0.541, -0.112, 0.091 + k * 0.109],
          ],
          [0.067, 0.087, 0.049, 0.004],
          shell,
          5,
          5
        );
      }
  }
  if (i === 25) {
    b('core', at('head'), 0, 0.184, -0.382);
    e(venom, 0, 0, 0, 0.167, 0.136, 0.083, glow, 9);
    for (const s of signs)
      r(horn, [s * 0.097, -0.086, 0], [s * 0.196, 0.127, -0.052], 0.032, 0.005, shell, 6);
  }
  for (const s of signs) {
    const side = suffix(s);
    at('torso');
    if (i === 0 || i === 1 || i === 6) {
      // Low scutes, compact hook on a crawler and arched spring tendons.
      for (let k = 0; k < 2; k++) {
        const z = 0.041 + k * 0.253;
        fin(
          k ? coat : horn,
          [
            [s * 0.124, 0.329, z],
            [s * 0.397, 0.238, z - 0.032],
            [s * (i === 6 ? 0.518 : 0.471), 0.09, z + 0.144],
            [s * 0.186, 0.019, z + 0.207],
          ],
          0.099,
          shell
        );
      }
      if (i === 0) {
        at('jaw' + side);
        r(horn, [s * 0.063, -0.16, -0.107], [s * 0.131, -0.282, -0.397], 0.067, 0.002, shell, 6);
      }
      if (i === 1) {
        at('leg' + side + '2');
        q(
          0xc97056,
          [
            [0.19 * s, 0.186, 0.099],
            [s * 0.45, 0.512, 0.162],
            [s * 0.711, 0.342, 0.234],
            [s * 0.785, 0.083, 0.279],
          ],
          [0.079, 0.129, 0.087, 0.019],
          flesh,
          6,
          6
        );
      }
      if (i === 6) {
        at('head');
        fin(
          midnight,
          [
            [s * 0.018, 0.151, 0.006],
            [s * 0.316, 0.239, 0.198],
            [s * 0.52, 0.51, 0.553],
            [s * 0.077, 0.281, 0.437],
          ],
          0.127,
          shell
        );
      }
    }
    if (i === 4) {
      at('wing' + side);
      for (let k = 0; k < 2; k++)
        fin(
          0x68405d,
          [
            [s * 0.157, 0.16, 0],
            [s * (1.57 - k * 0.28), 0.272 - k * 0.22, k * 0.33],
            [s * (1.01 - k * 0.24), -0.128, k * 0.31 + 0.221],
            [s * 0.109, -0.063, 0.132],
          ],
          0.023,
          shell
        );
    }
    if (i === 3 || siege) {
      // Prow projects from a separate scapula and can turn away on impact.
      b('mantle' + side, at('torso'), s * 0.312, 0.221, -0.236);
      const a = siege ? 0.409 : 0.365;
      l(
        coat,
        0,
        0,
        0,
        [
          [-0.27, 0.111, 0.181, -0.077, s * 0.105],
          [-0.12, a * 0.68, 0.33, -0.058, s * 0.104],
          [0.162, a * 0.77, 0.312, 0.017, s * 0.118],
          [0.327, 0.161, 0.193, 0.105, s * 0.072],
          [0.397, 0.033, 0.057, 0.221],
        ],
        shell,
        9,
        0.55
      );
      for (let k = 0; k < 3; k++) {
        const y = -0.143 + 0.113 * k;
        fin(
          k === 2 ? horn : 0xb97755,
          [
            [s * -0.066, y + 0.078, -0.296],
            [s * 0.249, y + 0.132, -0.254],
            [s * 0.378, y + 0.082, -0.153],
            [s * 0.057, y - 0.04, -0.336],
          ],
          0.041,
          shell
        );
      }
      if (siege) {
        at('claw' + side);
        q(
          coat,
          [
            [s * 0.074, 0.079, -0.131],
            [s * 0.301, 0.235, -0.344],
            [s * 0.36, 0.125, -0.685],
            [s * 0.229, -0.188, -0.921],
          ],
          [0.197, 0.181, 0.149, 0.049],
          shell,
          6,
          7
        );
        q(
          horn,
          [
            [s * 0.245, -0.106, -0.831],
            [s * 0.288, -0.173, -0.972],
            [s * 0.266, -0.424, -1.083],
            [s * 0.179, -0.51, -1.032],
          ],
          [0.126, 0.114, 0.067, 0.002],
          shell,
          6,
          7
        );
        // Empty socket at the working tip, useful for stage contact effects.
        b('hook' + side, at('claw' + side), s * 0.179, -0.51, -1.032);
      }
      if (i === 25) {
        at('plate' + side);
        for (let k = 0; k < 3; k++) {
          const z = 0.15 * k;
          fin(
            k === 1 ? 0xc78166 : coat,
            [
              [0, 0.037, z],
              [s * 0.413, 0.677 - k * 0.077, z + 0.08],
              [s * 0.283, 0.221, z + 0.249],
              [s * 0.096, -0.015, z + 0.227],
            ],
            0.092,
            shell
          );
          r(venom, [s * 0.029, 0.003, z], [s * 0.291, 0.407 - k * 0.037, z + 0.118], 0.029, 0.008, glow, 6);
        }
      }
    }
  }
}

function legion(t, i) {
  const { at, bone: b, plate: p, rod: r, fin, loft: l, bulge: e } = t;
  const major = i === 14 || i === 15 || i === 26;
  const alloy = major ? gold : steel;
  for (const s of signs) {
    const side = suffix(s);
    at('torso');
    // A deep V gorget, with larger overlapping lames on armoured ranks.
    const size = i === 10 ? 0.28 : i === 12 || i === 26 ? 0.415 : 0.342;
    fin(
      i === 9 ? 0x6f5450 : 0x4d4249,
      [
        [s * 0.035, 0.27, -0.25],
        [s * size, 0.363, -0.18],
        [s * (size + 0.051), 0.575, -0.198],
        [s * 0.121, 0.584, -0.292],
      ],
      0.092,
      metal
    );
    r(alloy, [s * 0.027, 0.292, -0.307], [s * size, 0.421, -0.262], 0.021, 0.014, metal, 5);
    if (i === 8) {
      at('arm' + side);
      p(0x4f3537, s * 0.149, -0.087, 0.021, 0.211, 0.321, 0.39, metal, 0.618, -s * 0.127);
      p(red, s * 0.139, 0.001, -0.18, 0.191, 0.06, 0.064, paint);
    } else if (i === 9) {
      at('arm' + side);
      fin(
        0x604c49,
        [
          [s * -0.1, 0.19, -0.193],
          [s * 0.21, 0.324, -0.24],
          [s * 0.421, 0.13, -0.231],
          [s * 0.351, -0.22, -0.192],
          [s * 0.014, -0.299, -0.24],
        ],
        0.186,
        metal
      );
      for (let k = 0; k < 3; k++)
        r(
          steel,
          [s * (0.074 + k * 0.1), 0.19 - k * 0.032, -0.311],
          [s * (0.117 + k * 0.123), 0.223 - k * 0.046, -0.472],
          0.057,
          0.001,
          metal,
          6
        );
    } else if (i === 11) {
      // Charred pressure bottles are visible above both shoulder guards.
      l(
        0x391f1d,
        s * 0.317,
        0.441,
        0.341,
        [
          [-0.28, 0.146],
          [0.123, 0.193],
          [0.436, 0.176],
          [0.562, 0.112],
          [0.589, 0.091],
        ],
        metal,
        9
      );
      for (let k = 0; k < 3; k++)
        r(
          k === 1 ? 0xd18b39 : dark,
          [s * 0.317, 0.419 + k * 0.194, 0.341],
          [s * 0.317, 0.467 + k * 0.194, 0.341],
          0.206,
          0.206,
          metal,
          8
        );
      r(black, [s * 0.314, 1, 0.341], [s * 0.322, 1.117, 0.331], 0.071, 0.065, metal, 7);
      r(ember, [s * 0.322, 1.117, 0.331], [s * 0.322, 1.164, 0.331], 0.032, 0.019, glow, 6);
    } else if (i === 12) {
      at('armR');
      p(dark, 0.164 * s, -0.248, -0.565, 0.091, 0.277, 0.546, metal, 0.84);
      r(brass, [s * 0.179, -0.237, -0.548], [s * 0.179, -0.237, -0.846], 0.034, 0.039, metal, 6);
      at('torso');
      p(0x635251, s * 0.337, 0.263, 0.313, 0.271, 0.58, 0.417, metal, 0.866);
    } else if (i === 13) {
      at('armL');
      r(gold, [0, 0.295, -0.325], [s * 0.169, 0.657, -0.332], 0.041, 0.027, metal, 7);
      r(gold, [s * 0.169, 0.657, -0.332], [s * 0.075, 0.92, -0.399], 0.044, 0.002, metal, 7);
    } else if (i === 14) {
      b('standard' + side, at('torso'), s * 0.251, 0.336, 0.241);
      r(brass, [0, -0.145, 0], [s * 0.16, 1.046, 0.066], 0.036, 0.022, metal, 6);
      for (let k = 0; k < 3; k++) {
        const x = 0.134 + k * 0.165,
          h = 0.914 - 0.061 * k;
        fin(
          k === 1 ? scarlet : 0x581921,
          [
            [s * x, h, 0.075],
            [s * (x + 0.17), h - 0.062, 0.094],
            [s * (x + 0.287), 0.047 + k * 0.141, 0.284],
            [s * (x + 0.056), 0.178 - k * 0.036, 0.241],
          ],
          0.026,
          cloth
        );
      }
      r(trim, [s * 0.127, 0.94, 0.039], [s * 0.594, 0.791, 0.064], 0.019, 0.013, metal, 5);
    } else if (i === 15) {
      at('armR');
      fin(
        steel,
        [
          [s * 0.027, -0.241, -0.388],
          [s * 0.143, 0.034, -0.442],
          [s * 0.064, 0.696, -0.619],
          [0, 0.922, -0.68],
        ],
        0.069,
        metal
      );
      r(gold, [0, -0.207, -0.336], [s * 0.241, -0.18, -0.386], 0.042, 0.021, metal, 6);
    } else if (i === 26) {
      at('plate' + side);
      fin(
        0x632821,
        [
          [s * -0.028, -0.166, -0.028],
          [s * 0.116, -0.107, -0.076],
          [s * 0.149, 0.205, -0.031],
          [s * -0.049, 0.254, -0.037],
        ],
        0.062,
        metal
      );
      at('torso');
      for (let k = 0; k < 3; k++) {
        const x = 0.215 + 0.124 * k;
        fin(
          k === 2 ? gold : 0x66182a,
          [
            [s * x, 0.568, 0.193],
            [s * (x + 0.218), 0.615, 0.196],
            [s * (x + 0.553), -0.197 - 0.153 * k, 0.411],
            [s * (x + 0.161), -0.154, 0.449],
          ],
          0.039,
          k === 2 ? metal : cloth
        );
      }
    }
  }
  if (i === 10) {
    at('armR');
    r(dark, [0, -0.11, -0.103], [0, -0.111, -0.861], 0.073, 0.059, metal, 8);
    r(ember, [0, -0.111, -0.859], [0, -0.111, -0.882], 0.041, 0.034, glow, 7);
    p(black, 0, -0.288, -1.168, 0.151, 0.152, 0.461, metal, 0.868);
    b('sight', at('armR'), 0, -0.117, -0.877);
    e(ember, 0, 0, 0, 0.046, 0.049, 0.017, glow, 7);
  }
  if (i === 13) {
    b('beacon', at('armL'), 0, 0.545, -0.371);
    e(0xffdaa1, 0, 0, 0, 0.084, 0.154, 0.08, glow, 8);
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      r(
        ember,
        [0.143 * sin(a), 0.143 * cos(a), 0],
        [0.238 * sin(a), 0.238 * cos(a), 0],
        0.023,
        0.001,
        glow,
        5
      );
    }
  }
}

function scrap(t, i) {
  const { at, bone: b, plate: p, rod: r, fin, loft: l } = t;
  const machine = i === 23 || i === 24;
  for (const s of signs) {
    const side = suffix(s);
    if (i === 16) {
      at('arm' + side);
      fin(
        oxide,
        [
          [s * -0.071, 0.099, -0.287],
          [s * 0.241, 0.145, -0.294],
          [s * 0.286, -0.274, -0.176],
          [s * 0.002, -0.206, -0.228],
        ],
        0.141,
        metal
      );
      r(steel, [s * 0.055, -0.149, -0.399], [s * 0.143, 0.104, -0.684], 0.089, 0.009, metal, 5);
    } else if (i === 17) {
      at('armR');
      r(dark, [s * 0.079, -0.381, -0.221], [s * 0.079, -0.381, -0.922], 0.072, 0.081, metal, 8);
      r(steel, [s * 0.079, -0.381, -0.793], [s * 0.079, -0.381, -0.918], 0.089, 0.089, metal, 7);
      r(black, [s * 0.079, -0.381, -0.908], [s * 0.079, -0.381, -0.934], 0.065, 0.061, metal, 7);
    } else if (i === 18) {
      b('plough' + side, at('torso'), s * 0.067, 0.521, -0.361);
      fin(
        oxide,
        [
          [0, -0.246, -0.201],
          [s * 0.541, -0.113, -0.096],
          [s * 0.654, 0.132, 0.051],
          [s * 0.355, 0.324, 0.038],
          [0, 0.121, -0.203],
        ],
        0.133,
        metal
      );
      r(steel, [s * 0.643, 0.112, -0.024], [0, -0.102, -0.32], 0.069, 0.057, metal, 6);
      for (let k = 0; k < 3; k++)
        r(
          k === 1 ? gold : black,
          [s * (0.052 + k * 0.139), -0.094 + k * 0.04, -0.297 + k * 0.052],
          [s * (0.108 + k * 0.139), 0.017 + k * 0.022, -0.233 + k * 0.048],
          0.049,
          0.048,
          paint,
          5
        );
    } else if (i === 19) {
      b('spike' + side, at('armL'), 0.142 + s * 0.302, -0.851, -0.507);
      p(iron, 0, 0, 0, 0.135, 0.211, 0.159, metal, 0.814);
      r(steel, [0, 0, 0], [0, -0.312, -0.031], 0.067, 0.001, metal, 7);
    } else if (i === 20) {
      at('leg' + side + '0');
      r(black, [s * 0.151, 0.009, -0.043], [s * 0.15, -0.223, -0.119], 0.062, 0.077, metal, 7);
      b('piston' + side, at('toe' + side + '0'), s * 0.139, -0.214, -0.036);
      r(steel, [0, -0.053, 0], [0, 0.442, -0.052], 0.043, 0.044, metal, 7);
      r(brass, [0, 0.013, 0], [0, 0.086, -0.005], 0.057, 0.051, metal, 7);
    } else if (i === 21) {
      b('tool' + side, at('torso'), s * 0.341, 0.796, 0.134);
      r(oxide, [0, 0, 0], [s * 0.232, 0.162, 0], 0.079, 0.061, metal, 7);
      r(steel, [s * 0.232, 0.162, 0], [s * 0.371, 0.144, -0.37], 0.048, 0.043, metal, 6);
      for (const k of signs)
        r(
          k === s ? brass : black,
          [s * 0.371, 0.144, -0.37],
          [s * 0.397 + 0.091 * k, 0.079, -0.573],
          0.049,
          0.019,
          metal,
          6
        );
    } else if (i === 22) {
      at('arm' + side);
      const w = s > 0 ? 0.402 : 0.267;
      l(
        s > 0 ? oxide : patina,
        s * 0.144,
        -0.249,
        -0.209,
        [
          [-0.32, 0.154, 0.253],
          [-0.217, w * 0.92, 0.352],
          [0.038, w, 0.318],
          [0.176, w * 0.7, 0.243],
        ],
        metal,
        8,
        0.42
      );
      for (let k = 0; k < 3; k++)
        r(
          steel,
          [s * 0.211, -0.401 + 0.12 * k, -0.371],
          [s * 0.311, -0.341 + 0.12 * k, -0.612],
          0.058,
          0.008,
          metal,
          5
        );
    }
    if (machine) {
      // Triangular outriggers and concentric protective sleeves.
      for (let k = 0; k < (i === 23 ? 2 : 1); k++) {
        b('strut' + side + k, at('toe' + side + k), s * 0.086, -0.231, 0);
        r(steel, [0, 0.126, 0], [s * 0.166, -0.092, 0], 0.057, 0.078, metal, 7);
        p(oxide, s * 0.19, -0.118, 0, 0.251, 0.193, 0.352, metal, 0.694);
        p(black, s * 0.191, -0.206, 0, 0.282, 0.066, 0.402, metal);
      }
      at('arm' + side);
      for (let k = 0; k < 3; k++)
        p(
          k === 1 ? brass : oxide,
          s * 0.12,
          0.055 - k * 0.109,
          -0.269,
          0.465,
          0.095,
          0.101,
          metal,
          0.76,
          s * 0.167
        );
      at('torso');
      p(oxide, s * 0.341, 0.529, 0.193, 0.333, 0.428, 0.273, metal, 0.87);
      for (let k = 0; k < 3; k++)
        r(
          steel,
          [s * 0.328, 0.457 + 0.087 * k, 0.298],
          [s * 0.499, 0.457 + 0.087 * k, 0.288],
          0.031,
          0.026,
          metal,
          6
        );
      if (i === 24) {
        b('drive' + side, at('torso'), s * 0.247, 0.395, -0.333);
        l(
          brass,
          0,
          0,
          0,
          [
            [-0.175, 0.084],
            [-0.139, 0.113],
            [0.162, 0.109],
            [0.193, 0.071],
          ],
          metal,
          9
        );
        for (let k = 0; k < 3; k++) p(ember, 0, k * 0.083 - 0.07, -0.106, 0.124, 0.036, 0.024, glow);
        at('arm' + side);
        fin(
          oxide,
          [
            [s * 0.028, 0.156, -0.152],
            [s * 0.348, 0.206, -0.076],
            [s * 0.446, 0.106, 0.081],
            [s * 0.281, -0.282, -0.031],
            [s * 0.028, -0.19, -0.134],
          ],
          0.216,
          metal
        );
      }
    }
  }
}

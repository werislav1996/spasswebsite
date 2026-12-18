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
import { guns, cathedral } from './armaments.js';
import { mounts } from './handling.js';

const length = [
  0.96, 1.12, 1.06, 0.97, 0.84, 0.87, 1.18, 1.47, 0.93, 1.09, 0.44, 0.4, 1.226, 1.048, 0.435, 1.312, 1.174,
  0.722,
];
const silver = 0xbdc8d1,
  navy = 0x233752;
function haft({ rod: r, plate: p }, end, guard = 0.147) {
  r(black, [0, 0, 0.179], [0, 0, -end], 0.052, 0.047, cloth);
  for (let j = 0; j < 6; j++)
    r(
      j === 0 || j === 5 ? gold : dark,
      [0, 0, 0.167 - 0.062 * j],
      [0, 0, 0.143 - 0.062 * j],
      0.062,
      0.062,
      metal
    );
  p(steel, 0, 0, 0.17, 0.104, 0.107, 0.031, metal);
  p(gold, 0, 0, -guard, 0.142, 0.154, 0.073, metal);
}
function requiem(tool) {
  const { plate: p, rod: r, bulge: e, bone: b, loft: l, use } = tool;
  haft(tool, 0.263);
  // Shielded motor and gearbox. The tooth carrier has a 45 mm pitch.
  p(steel, 0, 0, -0.207, 0.179, 0.401, 0.139, metal, 0.81);
  p(navy, 0, 0, -0.326, 0.226, 0.31, 0.267, paint, 0.788);
  p(black, 0, 0, -0.742, 0.115, 0.278, 0.937, metal, 0.983);
  p(blue, 0, 0, -0.72, 0.127, 0.208, 0.944, paint);
  for (const s of signs) {
    p(steel, s * 0.063, 0, -0.714, 0.017, 0.066, 0.832, metal);
    p(gold, s * 0.076, 0, -0.744, 0.012, 0.026, 0.704, metal);
    for (const z of [-0.31, -1.129]) {
      r(black, [0, 0, z], [s * (z > -0.6 ? 0.131 : 0.079), 0, z], 0.099, 0.099, metal, 10);
      r(gold, [0, 0, z], [s * (z > -0.6 ? 0.147 : 0.094), 0, z], 0.066, 0.059, metal, 8);
      r(dark, [0, 0, z], [s * (z > -0.6 ? 0.157 : 0.103), 0, z], 0.034, 0.03, metal, 6);
    }
    p(dark, 0, s * 0.137, -0.279, 0.21, 0.055, 0.248, metal);
    p(gold, 0, s * 0.191, -0.192, 0.16, 0.048, 0.111, metal);
  }
  for (const s of signs) {
    b(s < 0 ? 'return' : 'teeth', 0);
    for (let n = 0; n < 18; n++) {
      const z = -0.342 - 0.045 * n;
      r(dark, [0, 0.115 * s, z], [0, 0.157 * s, z], 0.039, 0.035, metal, 6);
      r(n % 3 ? silver : bone, [0, 0.147 * s, z], [0, 0.184 * s, z - 0.032 * s], 0.032, 0.012, metal, 5);
    }
  }
  use(0);
  for (let k = -2; k <= 2; k++) {
    const a = k * 0.61;
    r(
      steel,
      [0, 0.095 * Math.sin(a), -1.102 - 0.078 * Math.cos(a)],
      [0, 0.159 * Math.sin(a), -1.093 - 0.156 * Math.cos(a)],
      0.04,
      0.021,
      metal,
      5
    );
  }
}
function titan(tool) {
  const { plate: p, rod: r, bulge: e, bone: b, use } = tool;
  p(navy, 0, 0, 0.051, 0.387, 0.363, 0.254, paint, 0.878);
  p(gold, 0, 0, 0.145, 0.41, 0.39, 0.079, metal);
  p(black, 0, 0, 0.187, 0.349, 0.327, 0.054, cloth);
  for (const s of signs) {
    for (const h of [-0.11, 0.108]) {
      r(steel, [s * 0.147, h, 0.071], [s * 0.17, h, -0.262], 0.052, 0.039);
      r(gold, [s * 0.157, h, 0.028], [s * 0.168, h, -0.109], 0.058);
    }
    p(blue, s * 0.183, 0, -0.044, 0.081, 0.236, 0.283, paint, 1, 0.14 * s);
    p(gold, s * 0.224, 0, -0.041, 0.014, 0.183, 0.057, metal);
  }
  b('ram', 0);
  p(steel, 0, 0, -0.212, 0.362, 0.314, 0.221, metal);
  p(blue, 0, 0.103, -0.207, 0.384, 0.164, 0.198, paint);
  for (let n = 0; n < 4; n++) {
    const x = (n - 1.5) * 0.096,
      z = -0.302 + 0.013 * Math.abs(n - 1);
    p(dark, x, 0, z, 0.091, 0.305, 0.186, metal, 0.788);
    p(silver, x, 0.071, z - 0.061, 0.092, 0.182, 0.114, metal);
    p(cyan, x, 0.052, z - 0.119, 0.059, 0.157, 0.017, glow);
    p(gold, x, -0.082, z - 0.061, 0.084, 0.079, 0.096, metal);
  }
  p(gold, -0.169, -0.114, -0.149, 0.164, 0.11, 0.219, metal, 0.751, -0.36);
  use(0);
}
function vigil(tool) {
  const { plate: p, rod: r, sweep, bulge: e } = tool;
  haft(tool, 0.21);
  // A tapered central web between curved guards and a continuous cutting edge.
  sweep(
    silver,
    [
      [0, 0, -0.169],
      [0, 0, -0.335],
      [0, 0, -0.872],
      [0, 0, -1.116],
      [0, 0, -1.312],
    ],
    [0.033, 0.057, 0.046, 0.035, 0.001],
    metal,
    13,
    8,
    2.21
  );
  for (const s of signs) {
    sweep(
      gold,
      [
        [0, 0, -0.182],
        [0, s * 0.094, -0.176],
        [0, s * 0.227, -0.126],
        [0, s * 0.252, -0.19],
      ],
      [0.067, 0.058, 0.039, 0.016],
      metal,
      9,
      7,
      0.76
    );
    r(navy, [s * 0.047, 0, -0.237], [s * 0.029, 0, -1.143], 0.033, 0.018, metal);
    r(cyan, [s * 0.075, 0, -0.256], [s * 0.029, 0, -1.172], 0.014, 0.006, glow);
    r(gold, [0, 0, -0.196], [s * 0.079, 0, -0.196], 0.094, 0.067, metal, 8);
    e(cyan, s * 0.083, 0, -0.194, 0.021, 0.039, 0.039, glow, 8);
  }
  p(gold, 0, 0, 0.191, 0.122, 0.139, 0.054, metal, 0.831);
}
function executor(tool) {
  const { plate: p, rod: r, sweep, loft: l, bulge: e } = tool;
  haft(tool, 0.952);
  r(steel, [0, 0, -0.199], [0, 0, -0.957], 0.061, 0.054);
  for (let n = 0; n < 4; n++)
    r(n === 3 ? gold : navy, [0, 0, -0.231 - 0.141 * n], [0, 0, -0.33 - 0.141 * n], 0.071, 0.07, metal);
  for (const s of signs) {
    p(gold, s * 0.059, 0, -0.508, 0.022, 0.043, 0.523, metal);
    r(iron, [s * 0.092, 0, -0.878], [s * 0.114, 0, -0.878], 0.123, 0.108, metal, 8);
    r(trim, [s * 0.101, 0, -0.878], [s * 0.13, 0, -0.878], 0.071, 0.057, metal, 6);
  }
  p(blue, 0, 0, -0.878, 0.197, 0.321, 0.247, paint, 0.899);
  // Beard facing the striking side. A short poll balances the flared blade.
  l(
    steel,
    0,
    0,
    -0.9,
    [
      [-0.453, 0.028, 0.188, 0.024],
      [-0.386, 0.054, 0.304, 0.046],
      [-0.283, 0.083, 0.237, 0.024],
      [-0.117, 0.108, 0.146],
      [0.126, 0.086, 0.116],
    ],
    metal,
    10,
    0.45
  );
  l(
    cyan,
    0,
    0,
    -0.861,
    [
      [-0.472, 0.009, 0.186],
      [-0.433, 0.034, 0.267],
      [-0.408, 0.042, 0.286],
    ],
    glow,
    10,
    0.4
  );
  for (const s of signs) {
    p(blue, s * 0.067, -0.27, -0.908, 0.029, 0.142, 0.363, paint, 1.13);
    r(gold, [s * 0.079, -0.138, -0.822], [s * 0.068, -0.379, -0.657], 0.024, 0.012, metal);
  }
  sweep(
    iron,
    [
      [0, 0.077, -0.881],
      [0, 0.235, -0.885],
      [0, 0.358, -0.787],
    ],
    [0.11, 0.073, 0.014],
    metal,
    7,
    7,
    1.4
  );
}
function aegis(tool) {
  const { plate: p, rod: r, loft: l, bulge: e } = tool;
  haft(tool, 0.695);
  const hull = [
    [-0.547, 0.038, 0.072],
    [-0.376, 0.257, 0.081],
    [-0.138, 0.364, 0.103],
    [0.352, 0.336, 0.118],
    [0.471, 0.21, 0.081],
    [0.521, 0.062, 0.069],
  ];
  l(gold, 0, 0, -0.068, hull, metal, 10, 0.51);
  l(
    blue,
    0,
    0,
    -0.111,
    hull.map(([y, x, z]) => [y * 0.915, x * 0.914, z]),
    paint,
    10,
    0.52
  );
  for (const s of signs) {
    r(steel, [0, 0.035, -0.214], [s * 0.27, 0.322, -0.177], 0.054, 0.031, metal);
    r(steel, [0, 0.035, -0.211], [s * 0.231, -0.269, -0.154], 0.05, 0.018, metal);
    p(gold, s * 0.284, 0.052, -0.184, 0.033, 0.412, 0.032, metal);
    for (let n = 0; n < 5; n++) e(trim, s * 0.254, 0.212 - n * 0.089, -0.2, 0.017, 0.017, 0.019, metal, 6);
  }
  r(gold, [0, 0, -0.176], [0, 0, -0.274], 0.157, 0.122, metal, 10);
  r(black, [0, 0, -0.272], [0, 0, -0.715], 0.096, 0.014, metal, 6);
  r(cyan, [0, 0, -0.331], [0, 0, -0.716], 0.068, 0.015, glow, 6);
  for (const s of signs) r(silver, [s * 0.068, 0, -0.271], [0, 0, -0.72], 0.054, 0.007, metal, 5);
  p(cyan, 0, 0.293, -0.229, 0.036, 0.217, 0.021, glow);
}
const patterns = [...guns, requiem, cathedral, titan, vigil, executor, aegis];
export function createWeapon(index) {
  const body = fabricate('armament' + index, patterns[index]);
  const point = (name, x = 0, y = 0, z = 0) => {
    const socket = new THREE.Object3D();
    socket.name = name;
    socket.position.set(x, y, z);
    body.add(socket);
    body.userData[name] = socket;
  };
  point('muzzle', 0, index < 10 ? 0.12 : index < 12 ? 0.085 : 0, -length[index]);
  point('grip');
  if (mounts[index][0]) point('support', ...mounts[index][0]);
  body.userData.index = index;
  return body;
}

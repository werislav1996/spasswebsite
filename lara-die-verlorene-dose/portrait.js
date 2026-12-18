// The photographic references are used only for proportions. Faces are closed
// swept volumes with recessed sockets, shaped muzzles and separate eyelids.
import { T, group } from './art.js';
import { Sculpt, profile, bell, clamp01 } from './sculpt.js';
const { sin, cos, abs, sqrt, PI } = Math;
const tau = PI * 2;
const chinToCrown = [
  [-1.18, 0.015, 0.018, 0.53],
  [-1.145, 0.27, 0.28, 0.424],
  [-1.04, 0.49, 0.498, 0.238],
  [-0.84, 0.673, 0.714, 0.047],
  [-0.61, 0.806, 0.851, -0.054],
  [-0.31, 0.913, 0.935, -0.085],
  [-0.13, 0.942, 0.977, -0.114],
  [0.12, 0.914, 1.01, -0.12],
  [0.44, 0.91, 1.018, -0.105],
  [0.77, 0.832, 0.933, -0.11],
  [1.04, 0.637, 0.732, -0.13],
  [1.205, 0.36, 0.409, -0.123],
  [1.27, 0.003, 0.004, -0.11],
];
function relief(x, y, male) {
  const a = abs(x);
  return (
    0.109 * bell(x, y + 0.124, 0.126, 0.354) +
    0.218 * bell(x, y + 0.392, 0.127, 0.129) +
    0.099 * bell(a - 0.109, y + 0.44, 0.073, 0.057) -
    0.032 * bell(x, y + 0.522, 0.14, 0.059) -
    0.088 * bell(a - 0.363, y - 0.003, 0.232, 0.121) +
    0.037 * bell(a - 0.379, y - 0.216, 0.306, 0.117) +
    0.09 * bell(a - 0.48, y + 0.313, 0.28, 0.227) +
    0.071 * bell(x, y + 0.728, 0.462, 0.225) +
    0.044 * bell(x, y + 1.016, 0.326, 0.123) -
    0.026 * bell(x, y + 0.88, 0.292, 0.075) -
    (male ? 0.046 : 0.018) * bell(a - 0.388 + 0.5 * (y + 0.684), y + 0.673, 0.047, 0.141)
  );
}

function skin(s, name) {
  const man = name === 'martin',
    diana = name === 'diana';
  const base = man ? 0xd59972 : diana ? 0xedb18d : 0xf2b38f;
  const cheekTone = new T.Color(0xe57b70),
    skinTone = new T.Color(base),
    stubble = new T.Color(0x603e32);
  const pigment = new T.Color();
  const rows = chinToCrown.map(([y, w, d, z]) => [
    y,
    w * (1 + (man ? 0.135 : diana ? -0.041 : 0) * bell(y + 0.72, 0, 0.65, 1)),
    d,
    z,
  ]);
  s.surface(
    96,
    74,
    (u, v) => {
      const y = -1.18 + v * 2.45,
        [, w, d, z0] = profile(rows, y);
      const a = tau * u,
        x = sin(a) * w,
        ax = abs(x),
        f = clamp01(3 * cos(a));
      const z = z0 + cos(a) * d + f * relief(x, y, man);
      const orbit = bell(ax - 0.37, y - 0.036, 0.255, 0.152);
      const shade =
        0.92 +
        0.09 * cos(a) -
        0.16 * clamp01((-y - 0.84) * 3) -
        f *
          (0.25 * orbit + 0.22 * bell(x, y + 0.478, 0.187, 0.055) + 0.21 * bell(x, y + 0.832, 0.213, 0.069)) -
        0.12 * bell(ax - 0.71, y + 0.74, 0.26, 0.35);
      const rouge = f * bell(ax - 0.534, y + 0.367, 0.22, 0.136);
      pigment.copy(skinTone).lerp(cheekTone, 0.39 * rouge);
      if (man) {
        const beard =
          clamp01((-y - 0.729 + 0.273 * ax) * 8) +
          0.83 * bell(ax - 0.777, y + 0.604, 0.15, 0.239) +
          0.72 * bell(x, y + 0.597, 0.311, 0.073);
        pigment.lerp(stubble, clamp01(beard) * (0.405 + 0.1 * cos(500 * x + 120 * y)));
      }
      return [x, y, z, shade, pigment];
    },
    base
  );
  const front = (x, y) => {
    const [, w, d, z] = profile(rows, y);
    return z + d * sqrt(Math.max(0, 1 - (x / w) ** 2)) + relief(x, y, man);
  };
  for (const j of [-1, 1]) {
    s.oval(base, j * 0.91, -0.198, -0.076, 0.139, 0.246, 0.108, -j * 0.24);
    s.oval(0xb0725b, j * 0.969, -0.188, -0.003, 0.062, 0.146, 0.05, -j * 0.24);
    if (!man) s.oval(0xfcd298, j * 0.98, -0.398, 0.002, 0.044, 0.052, 0.032);
    const nz = front(j * 0.086, -0.459);
    s.oval(0x783f30, j * 0.085, -0.459, nz - 0.006, 0.043, 0.016, 0.013, j * 0.21);
    if (man) {
      const crease = Array.from({ length: 7 }, (_, i) => {
        const x = j * (0.265 + 0.032 * i),
          y = -0.495 - 0.038 * i;
        return [x, y, front(x, y) + 0.004];
      });
      s.strand(0xae714e, crease, (v) => 0.012 * sin(v * PI), 9);
    }
  }
  if (!man) {
    const side = diana ? 1 : -1;
    s.strand(
      0xf8d18c,
      Array.from({ length: 11 }, (_, i) => {
        const t = 0.29 + i * 0.522;
        return [side * (0.146 + 0.055 * cos(t)), -0.443 - 0.062 * sin(t), 0.959 + 0.035 * cos(t - 0.85)];
      }),
      0.012,
      16,
      7
    );
  }
  if (name === 'lara') s.oval(0x94553c, -0.49, -0.802, front(-0.49, -0.802), 0.013, 0.012, 0.01);
  return front;
}

// Corneal surface and catchlights share the same local curvature as the sockets.
// A blink closes the almond-shaped aperture while leaving the brow independent.
function eye(parent, front, side, name) {
  const cat = name === 'ted',
    man = name === 'martin',
    diana = name === 'diana';
  const x0 = side * (cat ? 0.376 : 0.359),
    y0 = cat ? 0.047 : -0.014;
  const width = cat ? 0.206 : man ? 0.207 : 0.205;
  const height = cat ? 0.122 : man ? 0.067 : diana ? 0.116 : 0.098;
  const offset = group(parent, 0, y0, 0),
    s = new Sculpt();
  const f = (u, v, lift = 0) => {
    const h = Math.max(0, 1 - u * u) ** 0.62,
      x = x0 + u * width;
    const y = height * ((v - 0.5) * 2 * h + side * u * (cat ? 0.243 : 0.119) - (cat ? 0.123 : 0));
    return [
      x,
      y,
      front(x, y + y0) + 0.012 + (cat ? 0.037 : 0.059) * h * (1 - 0.41 * (2 * v - 1) ** 2) + lift,
    ];
  };
  s.surface(
    36,
    16,
    (u, v) => {
      const p = 2 * u - 1,
        xyz = f(p, v);
      const dx = p + 0.079 * side,
        dy = (xyz[1] - height * 0.09) / width;
      const r = Math.hypot(dx, dy);
      let col = 0xffeee0;
      if (cat || r < 0.53) {
        col = cat ? 0xc99241 : man ? 0x6a7b78 : diana ? 0x6b4232 : 0x74805c;
        if (r > (cat ? 0.788 : 0.463)) col = 0x312720;
        if (Math.hypot(dx / (cat ? 0.32 : 0.265), dy / (cat ? 0.61 : 0.265)) < 1) col = 0x19141a;
      }
      return [...xyz, 1.08 - 0.48 * v, col];
    },
    0xffffff,
    false
  );
  for (const k of [0, 1]) {
    const line = Array.from({ length: 17 }, (_, i) => f(i / 8 - 1, k, 0.006));
    s.strand(
      k ? 0x2c1918 : cat ? 0x28232a : 0x8c5846,
      line,
      (t) => (0.008 + (k ? 0.012 : 0.005) * sin(PI * t)) * (cat ? 1.26 : 1),
      17,
      6
    );
  }
  const xyz = f(-0.079 * side - 0.115, 0.727, 0.013);
  s.oval(0xfffbe5, ...xyz, 0.022, 0.021, 0.014, 0, 8);
  s.mesh(offset, 'Lid und Auge');
  if (cat) return { eye: offset };
  const brow = group(parent, 0, 0, 0),
    b = new Sculpt();
  const path = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11,
      x = side * (0.15 + 0.497 * t);
    const y = 0.174 + (man ? 0.045 : diana ? 0.087 : 0.103) * sin(t * PI * 0.95) + 0.039 * t - 0.083 * t ** 4;
    return [x, y, front(x, y) + 0.013];
  });
  b.strand(
    man ? 0x6b452f : diana ? 0x321e20 : 0x593224,
    path,
    (t) =>
      (man ? 0.045 : diana ? 0.042 : 0.034) * (0.63 + 0.49 * sin(PI * (t + 0.12))) * (1 - t ** 4) + 0.003,
    16,
    7,
    [1, 1, 0.56]
  );
  b.mesh(brow, 'Braue');
  return { eye: offset, brow };
}

function smile(parent, front, name) {
  const man = name === 'martin',
    diana = name === 'diana';
  const s = new Sculpt(),
    root = group(parent, 0, -0.697, 0);
  const mouth = (t, h) => {
    const x = (2 * t - 1) * (man ? 0.382 : diana ? 0.294 : 0.342),
      a = abs(2 * t - 1);
    const y =
      (man ? 0.086 : diana ? 0.057 : 0.076) * a * a +
      (man ? 0.046 : 0.022) * (2 * t - 1) +
      h * (1 - a * a) ** 0.76 * (h > 0 ? 0.75 + 0.37 * bell(a - 0.28, 0, 0.19, 1) : 1);
    return [x, y, front(x, y - 0.697) + 0.009 + 0.027 * (1 - a * a) * (1 - Math.min(1, abs(h) / 0.084) ** 2)];
  };
  const height = man ? 0.045 : 0.073;
  for (const j of [-1, 1])
    s.surface(26, 5, (u, v) => smilePoint(u, v, j), man ? 0xab654c : j > 0 ? 0xb7554f : 0xd5726a, false);
  function smilePoint(u, v, j) {
    return mouth(u, height * (j === 1 ? v : v - 1));
  }
  s.strand(
    0x773534,
    Array.from({ length: 20 }, (_, i) => mouth(i / 19, 0)),
    (t) => 0.005 + 0.009 * sin(PI * t),
    21
  );
  s.mesh(root, 'Mundwinkel');
  return root;
}
function hair(s, name) {
  const lara = name === 'lara',
    man = name === 'martin',
    diana = name === 'diana';
  const tone = man ? 0x805036 : diana ? 0x37242a : 0x542d20;
  const highlight = man ? 0x9d6841 : diana ? 0x50333a : 0x76412b;
  const part = -0.22;
  s.surface(
    64,
    22,
    (u, v) => {
      const phi = u * tau,
        edge = (lara ? -0.81 : -0.635) + 1.31 * clamp01((cos(phi) + 0.065) * 1.144) + 0.067 * sin(phi * 3);
      const a = Math.acos(edge / 1.41) * (1 - v),
        r = sin(a) * (1 + 0.024 * sin(phi * 19 + a * 3));
      return [
        r * sin(phi) * (lara ? 1.17 : 1.045),
        1.414 * cos(a),
        r * cos(phi) * (lara ? 1.244 : 1.194) - 0.125,
        0.91 + 0.12 * cos(phi * 13 + 2 * a),
      ];
    },
    tone
  );
  if (lara) {
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.278,
        x = sin(a),
        z = -cos(a);
      s.strand(
        i % 3 === 0 ? highlight : tone,
        [
          [x * 0.49, 1.16, z * 0.69 - 0.12],
          [x * 0.91, 0.74, z - 0.156],
          [x * 1.001, -0.14, z * 1.1 - 0.112],
          [x * 1.08 + 0.054 * sin(i * 4), -0.69, z * 1.12 - 0.033],
          [x * 0.965, -1.084, z * 1.013 - 0.091],
          [x * 1.13, -1.516 + 0.122 * cos(i * 3), z * 0.91 - 0.107],
        ],
        (t) => (0.156 + 0.048 * cos(t * 10 + i)) * (1 - t ** 8),
        15,
        7
      );
    }
  }
  for (const side of [-1, 1]) {
    if (lara) {
      for (let i = 0; i < 4; i++) {
        const k = i * 0.097;
        const strand = [
          [part, 0.919 + k, 0.755 - k],
          [side * 0.517, 1.03 + k * 0.49, 0.761 - k],
          [side * (0.892 + k * 0.35), 0.641, 0.589 - k],
          [side * (0.903 + k * 0.48), 0.028, 0.485 - k],
          [side * (1.031 + k * 0.4), -0.503, 0.48 - k],
          [side * (0.941 + k * 0.4), -1.06, 0.581 - k],
          [side * (1.192 - k * 0.39), -1.68 - 0.166 * sin(i * 0.89 + side * 0.77), 0.402 - k],
        ];
        s.strand(
          i === 1 ? highlight : tone,
          strand,
          (t) => (0.147 + 0.027 * sin(12 * t)) * (1 - t ** 5),
          22,
          9
        );
        s.strand(
          0x814826,
          strand.map(([x, y, z]) => [x + side * 0.028, y, z + 0.104]),
          (t) => 0.014 * (1 - t ** 3),
          20,
          5
        );
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const k = i * 0.081;
        s.strand(
          i % 2 ? tone : highlight,
          [
            [man ? -0.537 : -0.234, 0.661 + k * 0.53, 0.795 - k * 0.5],
            [side * 0.43, 0.91 + k * 0.64, 0.75 - k * 0.91],
            [side * 0.91, 0.574 + k * 0.4, 0.356 - k],
            [side * 0.941, 0.224, -0.138 - k],
            [side * 0.8, -0.116, -0.597 - k * 0.4],
          ],
          (t) => 0.061 * (0.04 + 1.03 * sin(PI * t) ** 0.46) * (1 - t ** 4),
          12
        );
      }
    }
  }
  if (diana) {
    s.oval(tone, 0, 0.36, -1.21, 0.51, 0.562, 0.417);
    s.oval(0xc08b48, 0, 0.245, -1.449, 0.385, 0.237, 0.28);
    s.strand(
      tone,
      [
        [0, 0.36, -1.41],
        [0.099, 0.15, -1.73],
        [0.157, -0.705, -1.624],
        [0.062, -1.55, -1.53],
      ],
      (t) => 0.34 * (1 - 0.799 * t * t),
      14,
      10
    );
  }
  if (lara) {
    s.shell(
      0x402e25,
      [
        [0.449, 1.13, 1.17, -0.038],
        [0.478, 1.14, 1.183, -0.038],
        [0.687, 1.089, 1.119, -0.054],
        [0.707, 1.075, 1.102, -0.054],
      ],
      1,
      40
    );
    s.oval(0x302925, 0, 0.58, 1.065, 0.302, 0.215, 0.128);
    s.oval(0xc18a51, 0, 0.58, 1.146, 0.224, 0.192, 0.083);
    s.oval(0xffedbd, 0, 0.58, 1.22, 0.151, 0.137, 0.048);
    s.oval(0xffffef, -0.033, 0.621, 1.267, 0.071, 0.057, 0.016);
    for (const side of [-1, 1]) {
      s.oval(0xbf894e, side * 0.662, 0.558, 0.891, 0.066, 0.075, 0.066);
    }
  }
}

export function humanHead(head, name) {
  const frame = group(head, 0, -0.004, 0.009);
  frame.scale.setScalar(name === 'martin' ? 0.133 : 0.126);
  const s = new Sculpt(),
    front = skin(s, name);
  hair(s, name);
  if (name === 'rival') {
    s.oval(0x1e302d, 0, 0.008, 0.78, 0.839, 0.171, 0.231);
    s.shell(
      0x5e3938,
      [
        [-1.21, 0.044, 0.079, 0.41],
        [-0.977, 0.613, 0.826],
        [-0.503, 0.908, 1.016],
      ],
      1,
      24
    );
  }
  s.mesh(frame, 'Kopf · ' + name);
  const eyes = [-1, 1].map((j) => eye(frame, front, j, name));
  const mouth = smile(frame, front, name);
  return { eyes, mouth };
}

export function expression(face, t, pose, name) {
  const surprised = pose === 'startled' || pose === 'alert',
    focused = ['lever', 'inspect', 'hang', 'sniff', 'push'].includes(pose);
  const clock = t + (name === 'ted' ? 1.4 : name === 'diana' ? 2.5 : 0);
  const blink = bell(((clock + 1.11) % 3.936) - 0.27, 0, 0.073, 1);
  const closure =
    pose === 'sleep'
      ? 0.044
      : pose === 'groom'
        ? 0.53
        : surprised
          ? 1.17
          : focused
            ? 0.86
            : name === 'ted'
              ? 0.927
              : 1;
  for (const [i, e] of face.eyes.entries()) {
    e.eye.scale.y = Math.max(0.035, closure * (1 - blink));
    if (e.brow)
      e.brow.position.y = surprised
        ? 0.075
        : focused
          ? -0.041
          : (i ? 1 : -1) * (0.009 * sin(t * 1.97) + (pose === 'look' || name === 'diana' ? 0.032 : 0));
  }
  if (face.mouth)
    face.mouth.scale.y = focused ? 0.63 : pose === 'relief' ? 1.16 : 0.98 + 0.041 * sin(t * 1.64);
}

// Shorthaired blue-grey cat. The ridge above each eye is lower at the inner
// corner, the sides widen below the temples and the light pads sit ahead of the chin.
export function catHead(head) {
  const frame = group(head, 0, 0, 0),
    s = new Sculpt();
  frame.scale.setScalar(0.184);
  const radius = (y) =>
    Math.max(0, 1 - (y / 0.858) ** 2) ** 0.44 *
    (1 - 0.068 * bell(y - 0.498, 0, 0.293, 1) + 0.095 * bell(y + 0.207, 0, 0.31, 1));
  const shape = (x, y) => {
    const a = abs(x);
    return (
      0.207 * bell(x, y + 0.169, 0.163, 0.303) +
      0.354 * bell(a - 0.2, y + 0.38, 0.24, 0.202) +
      0.298 * bell(x, y + 0.657, 0.41, 0.196) +
      0.117 * bell(a - 0.592, y + 0.244, 0.332, 0.235) -
      0.117 * bell(a - 0.374, y - 0.038, 0.213, 0.162) +
      0.076 * bell(a - 0.38, y - 0.141 - 0.108 * a, 0.313, 0.117) -
      0.076 * bell(x, y + 0.436, 0.044, 0.108)
    );
  };
  const front = (x, y) =>
    0.839 * sqrt(Math.max(0, 1 - (y / 0.858) ** 2)) * sqrt(Math.max(0, 1 - (x / radius(y)) ** 2)) +
    shape(x, y);
  s.surface(
    92,
    61,
    (u, v) => {
      const a = tau * u,
        y = -0.858 * cos(PI * v),
        x = radius(y) * sin(a),
        b = abs(x),
        f = clamp01(3 * cos(a));
      const z = 0.839 * sin(PI * v) * cos(a) + shape(x, y) * f;
      const shade =
        1 +
        f *
          (1.73 * bell(b - 0.191, y + 0.419, 0.299, 0.207) +
            1.35 * bell(x, y + 0.674, 0.36, 0.17) +
            0.599 * bell(b - 0.601, y + 0.251, 0.264, 0.251) -
            0.642 * bell(b - 0.374, y - 0.018, 0.26, 0.19) +
            0.507 * bell(b - 0.4, y - 0.21 - 0.118 * b, 0.206, 0.063) -
            0.384 * bell(b - 0.188, y + 0.157, 0.074, 0.206) +
            0.33 * bell(x, y - 0.226, 0.14, 0.197) -
            0.266 * bell(b - 0.152, y - 0.527, 0.071, 0.312));
      const streak =
        0.057 * sin(98 * a - 29 * v) + 0.041 * cos(238 * a + 113 * v) + 0.036 * cos(247 * v + 213 * a);
      const ridges = y + 0.358 - 0.34 * (b - 0.163);
      const whiskers = f * bell(b - 0.325, y + 0.432, 0.22, 0.14) * (0.19 + 0.18 * sin(74 * ridges));
      return [x, y, z, (0.89 + 0.12 * v) * shade + streak - whiskers];
    },
    0x7c8290
  );
  const ears = [];
  for (const j of [-1, 1]) {
    const pivot = group(frame, j * 0.641, 0.461, -0.075),
      ear = new Sculpt();
    ear.shell(
      0x646a78,
      [
        [-0.216, 0.341, 0.243, 0, 0],
        [0.061, 0.331, 0.214, 0, j * 0.041],
        [0.433, 0.185, 0.127, -0.038, j * 0.131],
        [0.584, 0.093, 0.087, -0.066, j * 0.159],
        [0.623, 0.02, 0.041, -0.08, j * 0.167],
      ],
      1,
      16
    );
    ear.shell(
      0x997c80,
      [
        [0.008, 0.217, 0.08, 0.137, j * 0.052],
        [0.174, 0.193, 0.062, 0.132, j * 0.069],
        [0.437, 0.104, 0.026, 0.075, j * 0.126],
        [0.549, 0.018, 0.017, 0.021, j * 0.156],
      ],
      1,
      12
    );
    for (let k = 0; k < 4; k++)
      ear.strand(
        0xb7a9a2,
        [
          [j * (-0.113 + 0.058 * k), 0.064, 0.218],
          [j * (0.037 + 0.041 * k), 0.174, 0.209],
          [j * (0.096 + 0.034 * k), 0.274 + 0.037 * k, 0.174],
        ],
        (v) => 0.018 * (1 - v),
        5,
        4
      );
    ear.mesh(pivot, 'Ohr');
    ears.push(pivot);
    {
      const line = Array.from({ length: 7 }, (_, k) => {
        const x = j * (k * 0.047),
          y = -0.545 - 0.056 * sin(k * 0.5);
        return [x, y, front(x, y) + 0.007];
      });
      s.strand(0x312b33, line, (t) => 0.015 * (1 - t * 0.64), 8);
    }
    for (let i = 0; i < 5; i++) {
      const x = j * (0.239 + 0.065 * (i % 2)),
        y = -0.318 - i * 0.045,
        z = front(x, y);
      s.oval(0x56515b, x, y, z, 0.028, 0.017, 0.018, 0, 7);
      s.strand(
        0xe1decf,
        [
          [x, y, z],
          [j * 0.65, y + 0.08 - i * 0.024, 1.132],
          [j * (1.14 + 0.047 * i), y + 0.083 - i * 0.068, 1.089 - i * 0.034],
          [j * (1.51 - 0.061 * i), y + 0.079 - i * 0.112, 0.967],
        ],
        (t) => 0.008 * (1 - 0.77 * t),
        10,
        4
      );
    }
  }
  const z = front(0, -0.244);
  s.shell(
    0x39343f,
    [
      [-0.351, 0.014, 0.028, z],
      [-0.283, 0.115, 0.072, z],
      [-0.223, 0.139, 0.067, z],
      [-0.189, 0.076, 0.031, z],
    ],
    0.74,
    18
  );
  for (const j of [-1, 1]) s.oval(0x18161d, j * 0.082, -0.259, z + 0.061, 0.035, 0.022, 0.017, j * 0.41);
  s.strand(
    0x332c36,
    [
      [0, -0.31, z + 0.032],
      [0, -0.414, front(0, -0.414) + 0.02],
      [0, -0.545, front(0, -0.545) + 0.016],
    ],
    0.013,
    8
  );
  s.mesh(frame, 'Ted · Schädel und Schnurrhaare');
  return { eyes: [-1, 1].map((j) => eye(frame, front, j, 'ted')), ears };
}

import { T, group } from './art.js';
import { Sculpt, clamp01, instance } from './sculpt.js';
import { catHead, expression } from './portrait.js';
const { PI, sin, cos } = Math;
const coat = 0x727984,
  front = 0x868b93;
export function ted(parent) {
  return instance(parent, 'ted', catRig);
}
function catRig() {
  const root = group(null),
    body = group(root, 0, 0.306, 0),
    head = group(body, 0, 0.143, 0.304),
    tail = group(body, 0, 0.043, -0.305),
    face = catHead(head),
    legs = [];
  const mass = new Sculpt();
  // Shoulders, barrel chest and hindquarters have different radii along the spine.
  mass.surface(
    42,
    38,
    (u, v) => {
      const a = 2 * PI * u,
        f = sin(PI * v) ** 0.48,
        w = f * (0.191 + 0.019 * cos(v * 4 * PI) + 0.037 * (1 - v));
      const y = 0.201 * f * cos(a) + 0.025 * cos(v * 2 * PI) + 0.053 * v;
      return [
        w * sin(a),
        y,
        (v - 0.5) * 0.79,
        0.76 +
          0.37 * clamp01(y + 0.3) +
          0.072 * sin(a * 14 + v * 5) +
          0.068 * cos(91 * a + 39 * v) +
          0.062 * sin(147 * v + 21 * a) +
          0.38 * clamp01((-y - 0.064) * 7),
      ];
    },
    coat,
    true,
    false
  );
  mass.oval(front, 0, 0.092, 0.242, 0.173, 0.208, 0.169);
  mass.surface(
    28,
    4,
    (u, v) => {
      const a = u * PI * 2,
        r = 0.169 + 0.007 * sin(v * PI);
      return [sin(a) * r, 0.022 + v * 0.041 - 0.039 * cos(a), 0.264 + cos(a) * r, 0.79 + 0.17 * v];
    },
    0xa43523
  );
  mass.oval(0xd69d48, 0, -0.061, 0.43, 0.033, 0.035, 0.011);
  mass.oval(0xf4d893, -0.008, -0.047, 0.442, 0.006, 0.009, 0.004);
  mass.strand(
    0xc89859,
    [
      [0, 0.003, 0.443],
      [0, -0.027, 0.442],
      [0, -0.062, 0.433],
    ],
    0.01,
    6,
    5
  );
  mass.oval(0x764720, 0, -0.071, 0.441, 0.011, 0.007, 0.003);
  for (let i = -1; i <= 1; i++) mass.oval(0x8c5025, 0.011 * i, -0.059, 0.441, 0.004, 0.006, 0.004, 0, 7);
  mass.mesh(body, 'Ted · Rumpf und Halsband');
  for (const j of [-1, 1])
    for (const q of [-1, 1]) {
      const leg = group(body, j * 0.107, 0.016, 0.213 * q),
        ankle = group(leg, 0, -0.148, 0),
        paw = group(ankle, 0, -0.131, 0);
      const thigh = new Sculpt(),
        shin = new Sculpt(),
        toes = new Sculpt();
      thigh.shell(
        coat,
        [
          [-0.193, 0.027, 0.034],
          [-0.15, 0.056, 0.058],
          [-0.086, 0.071, q === 1 ? 0.072 : 0.091],
          [0.005, 0.083, q === 1 ? 0.081 : 0.112],
          [0.068, 0.068, 0.072],
          [0.095, 0.015, 0.015],
        ],
        1,
        12
      );
      shin.shell(
        front,
        [
          [-0.149, 0.031, 0.036],
          [-0.122, 0.042, 0.039],
          [-0.049, 0.046, 0.048],
          [0.004, 0.056, 0.056],
          [0.039, 0.029, 0.028],
        ],
        1,
        12
      );
      toes.oval(0x989da7, 0, -0.003, 0.021, 0.056, 0.039, 0.071);
      for (let k = -1; k <= 1; k++) toes.oval(0xa1a6ae, k * 0.028, -0.012, 0.069, 0.021, 0.026, 0.027, 0, 8);
      thigh.mesh(leg, 'Ted · Schulter');
      shin.mesh(ankle, 'Ted · Lauf');
      toes.mesh(paw, 'Ted · Pfote');
      legs.push({ leg, ankle, paw, j, q });
    }
  const brush = new Sculpt();
  brush.surface(
    10,
    24,
    (u, v) => [
      0.052 * cos(2 * PI * u),
      0.052 * sin(2 * PI * u),
      -0.5 * v,
      0.98 - 0.18 * v + 0.06 * sin(v * 24),
    ],
    0x6a7181,
    true,
    true
  );
  const fur = brush.mesh(tail, 'Ted · Schwanz');
  const actor = { root, body, head, tail, legs, face, fur };
  catPose(actor, 0, false, false, 'idle');
  return actor;
}

// Transport a ring down a spine with a fixed arc length. The side wave reaches
// the tip after the root. One continuous surface keeps the curved silhouette.
function tailPose(cat, t, moving, low, rest) {
  const geo = cat.fur.geometry,
    position = geo.attributes.position;
  const centre = new T.Vector3(),
    normal = new T.Vector3(1, 0, 0),
    tangent = new T.Vector3(),
    side = new T.Vector3();
  for (let k = 0; k <= 24; k++) {
    const f = k / 24,
      oscillation = sin(t * 1.57 - 3.89 * f);
    const pitch = rest ? -0.144 : low ? 0.107 : moving ? 0.297 + 0.45 * f : 0.314 + 1.14 * sin(2.69 * f);
    const yaw = rest ? 3.1 * f - 0.024 : 0.417 * oscillation + 0.77 * sin(f * 5.29);
    tangent.set(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
    normal.addScaledVector(tangent, -normal.dot(tangent)).normalize();
    side.crossVectors(normal, tangent);
    if (k) centre.addScaledVector(tangent, 0.022);
    const radius = (0.059 - 0.013 * f) * Math.sqrt(Math.max(0, 1 - Math.max(0, (f - 0.909) * 11) ** 2));
    for (let i = 0; i < 10; i++) {
      const a = cos(i * 0.2 * PI) * radius,
        b = sin(i * 0.2 * PI) * radius;
      position.setXYZ(
        k * 10 + i,
        centre.x + a * normal.x + b * side.x,
        centre.y + a * normal.y + b * side.y,
        centre.z + a * normal.z + b * side.z
      );
    }
  }
  position.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}

export function catPose(cat, t, move, sleep, pose) {
  const press = pose === 'press',
    sniff = pose === 'sniff',
    groom = pose === 'groom',
    sit = pose === 'sit' || groom,
    crawl = pose === 'crawl',
    leap = pose === 'leap',
    { head, body, face } = cat,
    phase = t * 14.5;
  expression(face, t, sleep ? 'sleep' : pose, 'ted');
  body.position.y = sleep ? 0.173 : crawl ? 0.217 : sit ? 0.273 : press ? 0.278 : 0.304 + 0.005 * sin(t * 3);
  body.scale.y = sleep ? 0.76 : crawl ? 0.73 : 1;
  body.rotation.x = sleep ? 0.067 : sit ? -0.365 : sniff ? 0.212 : move ? 0.025 * sin(phase * 2) : -0.055;
  head.position.y = sleep ? 0.021 : sniff ? 0.074 : 0.143 + 0.007 * sin(t * 4.5);
  head.rotation.x = sleep
    ? 0.39
    : press
      ? 0.25 + 0.078 * sin(t * 10)
      : groom
        ? 0.53 + 0.12 * sin(t * 5)
        : sniff
          ? 0.44 + 0.079 * sin(t * 13)
          : sit
            ? 0.163
            : 0;
  head.rotation.y = sleep
    ? -0.81
    : groom
      ? -0.51
      : press
        ? -0.17
        : move
          ? 0.036 * sin(phase)
          : 0.244 * sin(t * 1.44);
  head.rotation.z = sleep ? 0.69 : groom ? 0.25 * sin(t * 5) : 0.041 * sin(t * 1.91);
  face.ears.forEach((ear, i) => {
    const j = i ? 1 : -1,
      twitch = Math.max(0, cos(t * 2.33 + i + 0.05) - 0.975) * 12;
    ear.rotation.z = -j * (sleep ? 0.73 : crawl ? 0.44 : pose === 'alert' ? 0.012 : 0.072 + twitch);
    ear.rotation.x = sleep ? -0.4 : sniff ? 0.16 : move ? -0.18 : 0.054 * sin(t * 1.77 + 0.7 * i);
    ear.rotation.y = j * (0.26 + 0.16 * sin(t * 2.68 + i * 1.4));
  });
  tailPose(cat, t, move, crawl || leap, sleep || sit);
  cat.legs.forEach(({ leg, ankle, paw, j, q }, i) => {
    const cycle = phase + (j === q ? 0 : PI) + (q === 1 ? 0.19 : 0);
    const stride = move ? 0.104 * sin(cycle) : 0;
    let z = stride + (q === 1 ? 0.008 : -0.018),
      lift = move ? 0.047 * Math.max(0, cos(cycle)) : 0;
    if (sleep) {
      z = q === 1 ? -0.146 : 0.125;
      lift = 0.015;
    }
    if (sit) z = q === 1 ? 0.099 : 0.109;
    if (leap) {
      z = q * 0.214;
      lift = 0.104;
    }
    if (i === 3 && press) {
      z = 0.118;
      lift = 0.089 * Math.max(0, sin(t * 8.6));
    }
    if (i === 1 && groom) {
      z = 0.151;
      lift = 0.232 + 0.037 * sin(t * 5);
    }
    // Solve in the tilted local shoulder frame, keeping the toes on the supporting plane.
    const pitch = body.rotation.x,
      local =
        (body.position.y - 0.042 - lift - (leg.position.z + z) * sin(pitch)) / (body.scale.y * cos(pitch)) +
        leg.position.y;
    const length = Math.max(0.025, Math.min(0.279, Math.hypot(local, z)));
    const bend =
      Math.acos(
        Math.max(-1, Math.min(1, (length * length - 0.148 ** 2 - 0.131 ** 2) / (2 * 0.148 * 0.131)))
      ) * -q;
    leg.rotation.x = Math.atan2(-z, local) - Math.atan2(0.131 * sin(bend), 0.148 + 0.131 * cos(bend));
    ankle.rotation.x = bend;
    const extend = Math.min(1.39, Math.max(1, Math.hypot(local, z) / 0.279));
    leg.scale.setScalar(extend);
    paw.scale.setScalar(1 / extend);
    paw.rotation.x = -pitch - leg.rotation.x - bend;
  });
}

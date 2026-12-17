import { T, group, part, cyl, box, orb, ring, face, paw, gold, light, pi, ink, batch } from './art.js';
const coat = 0x1f5947,
  trousers = 0x594835,
  strap = 0x35251f,
  leather = 0x9e592d,
  boot = 0x352923;
export function human(parent, name = 'lara') {
  const root = group(parent),
    hips = group(root, 0, 0.91, 0),
    body = group(hips),
    head = group(body, 0, 0.772, 0);
  const jacket = { lara: coat, martin: 0x954323, diana: 0x356284 }[name] ?? 0x642626;
  const skin = 0xefbb93,
    hair = name === 'martin' ? 0x815334 : 0x432819;
  part(body, 'taper', jacket, 0, 0.284, 0, 0.49, 0.55, 0.33);
  orb(body, jacket, 0, 0.485, 0, 0.56, 0.239, 0.316);
  cyl(body, skin, 0, 0.595, 0, 0.164, 0.245, 0.17);
  cyl(body, coat, 0, 0.546, 0, 0.287, 0.115, 0.29);
  cyl(hips, trousers, 0, -0.01, 0, 0.447, 0.194, 0.345);
  cyl(hips, strap, 0, 0.05, 0, 0.481, 0.083, 0.355);
  box(body, gold, 0, 0.291, 0.168, 0.016, 0.461, 0.022);
  orb(head, hair, 0, 0.018, -0.027, 0.363, 0.402, 0.339);
  if (name !== 'rival') face(head, name, 0.44, 0.47, 0.186);
  else {
    orb(head, skin, 0, 0, 0.08, 0.31, 0.35, 0.25);
    box(head, ink, 0, 0.04, 0.205, 0.31, 0.077, 0.039);
  }
  const lid = group(body, 0, 0.48, -0.18);
  const limbs = [];
  for (const j of [-1, 1]) {
    if (name === 'lara') {
      orb(head, hair, j * 0.137, -0.047, -0.032, 0.125, 0.352, 0.3);
      orb(head, hair, j * 0.095, -0.11, -0.106, 0.17, 0.294, 0.191);
      for (let k = 0; k < 4; k++)
        orb(
          head,
          k % 2 ? hair : 0x583627,
          j * (0.123 - k * 0.026),
          0.03 - k * 0.058,
          -0.139,
          0.105,
          0.209,
          0.128
        );
    }
    box(body, strap, j * 0.158, 0.303, 0.124, 0.067, 0.466, 0.097).rotation.z = -j * 0.11;
    box(body, gold, j * 0.149, 0.307, 0.18, 0.071, 0.053, 0.013);
    const arm = group(body, j * 0.266, 0.47, 0),
      elbow = group(arm, 0, -0.314, 0),
      hand = group(elbow, 0, -0.297, 0);
    orb(arm, jacket, 0, -0.015, 0, 0.193, 0.188, 0.193);
    part(arm, 'taper', jacket, 0, -0.17, 0, 0.178, 0.341, 0.184);
    orb(elbow, jacket, 0, 0, 0, 0.142);
    part(elbow, 'taper', jacket, 0, -0.121, 0, 0.156, 0.264, 0.161);
    cyl(elbow, boot, 0, -0.234, 0, 0.144, 0.079, 0.142);
    orb(hand, strap, 0, 0, 0.02, 0.128, 0.171, 0.157);
    const leg = group(hips, j * 0.126, -0.043, 0),
      knee = group(leg, 0, -0.403, 0);
    part(leg, 'taper', trousers, 0, -0.19, 0, 0.219, 0.424, 0.249);
    orb(knee, trousers, 0, 0, 0, 0.191, 0.19, 0.204);
    box(leg, 0x66533c, j * 0.095, -0.19, 0, 0.062, 0.201, 0.164);
    part(knee, 'taper', trousers, 0, -0.154, 0, 0.186, 0.35, 0.203);
    cyl(knee, leather, 0, -0.304, 0, 0.183, 0.187, 0.215);
    box(knee, boot, 0, -0.391, 0.043, 0.19, 0.109, 0.333);
    box(knee, 0x191a16, 0, -0.445, 0.043, 0.196, 0.038, 0.346);
    for (let k = 0; k < 3; k++) box(knee, 0xcbb083, 0, -0.277 - k * 0.029, 0.105, 0.121, 0.013, 0.024);
    limbs.push({ arm, elbow, hand, leg, knee, j });
  }
  if (name === 'lara') {
    cyl(head, strap, 0, 0.122, 0.001, 0.406, 0.056, 0.401);
    cyl(head, gold, 0, 0.123, 0.2, 0.099, 0.058, 0.099, 'metal').rotation.x = pi / 2;
    cyl(head, light, 0, 0.123, 0.234, 0.068, 0.016, 0.068, 'glow').rotation.x = pi / 2;
    box(body, 0x64371f, 0, 0.283, -0.23, 0.415, 0.461, 0.23);
    box(body, leather, 0, 0.203, -0.366, 0.339, 0.215, 0.102);
    box(lid, leather, 0, 0.008, -0.12, 0.444, 0.138, 0.279);
    for (const j of [-1, 1]) box(body, strap, 0.119 * j, 0.3, -0.366, 0.043, 0.419, 0.049);
    paw(body, 0, 0.211, -0.425, 0.154);
    box(hips, leather, 0.246, 0.013, 0, 0.116, 0.179, 0.2);
    for (let i = 0; i < 4; i++) ring(body, 0xd29542, -0.244, 0.194, -0.31 - i * 0.015, 0.181);
    ring(hips, gold, -0.24, -0.023, 0.071, 0.1);
  }
  return { root, hips, body, head, limbs, lid };
}
const smooth = (o, k, v, s) => (o[k] += (v - o[k]) * s);
export function animate(r, pose, t, phase, dt, p) {
  const { body, head, hips, limbs, lid } = r,
    s = Math.min(1, dt * 13),
    wave = Math.sin(phase);
  let h = 0.91,
    bend = 0,
    lean = 0,
    tilt = 0,
    turn = 0,
    neck = 0,
    lift = 0,
    slide = 0;
  const walking = ['walk', 'run', 'sprint', 'balance'].includes(pose);
  const climbing = ['wall', 'rope', 'ladder'].includes(pose);
  const hanging = ['hang', 'shimmy'].includes(pose);
  if (walking) {
    h += 0.034 * Math.abs(wave);
    bend = pose === 'walk' ? 0.06 : pose === 'sprint' ? 0.34 : 0.19;
    turn = wave * 0.105;
  }
  if (pose === 'look') neck = Math.sin(t * 2) * 0.72;
  if (pose === 'brake') {
    bend = -0.21;
    h -= 0.09;
  }
  if (pose === 'land') {
    bend = 0.45;
    h -= 0.24;
  }
  if (pose === 'roll') {
    tilt = (1 - (p?.roll || p?.action || 0) / 0.48) * pi * 2;
    h = 0.54;
    bend = 0.54;
  }
  if (pose === 'slide') {
    h = 0.59;
    bend = -0.39;
    lean = 0.19;
  }
  if (pose === 'sit') {
    h = 0.55;
    bend = 0.11;
  }
  if (pose === 'swim' || pose === 'dive') {
    tilt = pose === 'swim' ? 1.27 : 1.63;
    h = 0.49;
    lift = -0.48;
  }
  if (pose === 'crouch' || pose === 'crawl') {
    h = 0.346;
    bend = 1.14;
    lift = -0.46;
  }
  if (pose === 'open') {
    bend = 0.38;
    turn = -0.49;
    lift = 0.32;
  }
  if (pose === 'lever' || pose === 'push' || pose === 'pull') {
    bend = pose === 'pull' ? -0.24 : 0.31;
    h -= 0.091;
  }
  if (pose === 'pickup') {
    bend = 1;
    h -= 0.3;
  }
  if (pose === 'inspect') {
    bend = 0.135;
    turn = 0.18;
    lift = 0.088;
    neck = 0.21;
  }
  if (pose === 'relief') {
    bend = -0.14;
    lift = -0.36;
  }
  if (pose === 'startled') {
    bend = -0.29;
    lean = 0.18;
  }
  if (pose === 'sidejump') lean = 0.27;
  if (pose === 'backjump') bend = -0.29;
  if (pose === 'pullup') {
    h = 0.73;
    bend = 0.87;
    slide = -0.17;
  }
  if (hanging) {
    h = 0.91;
    turn = 0;
  }
  if (pose === 'idle') bend = 0.025 * Math.sin(t * 2.7);
  smooth(hips.position, 'y', h, s);
  smooth(hips.position, 'z', slide, s);
  if (pose === 'roll') hips.rotation.x = tilt;
  else {
    hips.rotation.x = Math.atan2(Math.sin(hips.rotation.x), Math.cos(hips.rotation.x));
    smooth(hips.rotation, 'x', tilt, s);
  }
  smooth(body.rotation, 'x', bend, s);
  smooth(body.rotation, 'z', lean, s);
  smooth(body.rotation, 'y', turn, s);
  smooth(head.rotation, 'y', neck, s);
  smooth(head.rotation, 'x', lift - bend * 0.42, s);
  smooth(lid.rotation, 'x', pose === 'open' ? 1.43 : 0, s);
  for (const { arm, elbow, leg, knee, j } of limbs) {
    let a = 0.1,
      e = -0.25,
      v = -0.07,
      k = 0.128,
      z = j * 0.093;
    const f = wave * j;
    if (walking) {
      const power = pose === 'walk' ? 0.38 : pose === 'sprint' ? 0.97 : 0.67;
      v = -f * power - 0.16;
      k = 0.14 + Math.max(0, -Math.cos(phase) * j) * power;
      a = f * power + 0.2;
      e = pose === 'walk' ? -0.34 : -0.98;
      if (pose === 'balance') {
        z = j * 1.48;
        e = -0.08;
        a = f * 0.13;
      }
    }
    if (['jump', 'fall', 'sidejump', 'backjump'].includes(pose)) {
      v = j < 0 ? -1.09 : 0.21;
      k = 0.88;
      z = j * (pose === 'fall' ? 1.46 : 1.04);
      a = pose === 'backjump' ? -2 : -0.92 + j * 0.32;
    }
    if (['land', 'brake', 'roll', 'pickup', 'sit'].includes(pose)) {
      v = pose === 'sit' ? -1.48 : -1.03;
      k = pose === 'roll' ? 2.32 : 1.61;
      a = pose === 'pickup' ? -0.32 : -1.1;
    }
    if (pose === 'slide') {
      v = -1.32 + j * 0.42;
      k = 0.76;
      z = j * 1.1;
    }
    if (hanging) {
      a = -2.52;
      e = -0.07;
      z = 0;
      k = 0.32;
      v = -0.37 + (pose === 'shimmy' ? f * 0.31 : 0);
    }
    if (climbing) {
      a = -2.23 + f * 0.61;
      e = -0.55;
      v = -0.77 - f * 0.62;
      k = 1 + f * 0.65;
      z = pose === 'rope' ? -j * 0.3 : pose === 'wall' ? j * 0.26 : 0.04 * j;
    }
    if (pose === 'pullup') {
      a = -1.49;
      e = -0.36;
      v = -1 + j * 0.56;
      k = 1.54;
    }
    if (pose === 'swim' || pose === 'dive') {
      a = pose === 'dive' ? -2.91 : (phase % (pi * 2)) + (j < 0 ? pi : 0);
      z = j * 0.34;
      v = 0.39 * f;
      k = 0.27;
    }
    if (pose === 'crawl' || pose === 'crouch') {
      a = -0.21 + (pose === 'crawl' ? f * 0.4 : 0);
      e = -0.43;
      v = -1.17 + (pose === 'crawl' ? f * 0.48 : 0);
      k = 2.42;
    }
    if (pose === 'open') {
      a = j > 0 ? 1.36 : -1.37;
      e = -1.08;
    }
    if (pose === 'inspect' || pose === 'lever' || pose === 'flare') {
      a = j > 0 ? -1.41 : -0.31;
      e = pose === 'inspect' ? -1.01 : -0.3;
    }
    if (pose === 'push' || pose === 'pull') {
      a = pose === 'push' ? -1.12 : -1.64;
      e = pose === 'pull' ? -1.12 : -0.25;
      v = j * 0.39 - 0.42;
      k = 0.68;
    }
    if (pose === 'startled') {
      z = j * 0.97;
      e = -1.31;
    }
    if (pose === 'relief') {
      a = -0.5;
      z = j * 0.58;
    }
    smooth(arm.rotation, 'y', 0, s);
    smooth(leg.rotation, 'y', 0, s);
    smooth(arm.rotation, 'x', a, s);
    smooth(arm.rotation, 'z', z, s);
    smooth(elbow.rotation, 'x', e, s);
    smooth(leg.rotation, 'x', v, s);
    smooth(knee.rotation, 'x', k, s);
  }
  // A planted leg reaches its support. Limit compensation on the swing leg.
  if (p?.ground && (walking || pose === 'idle' || pose === 'look')) {
    const drops = limbs.map(
      ({ leg, knee }) =>
        0.043 + 0.403 * Math.cos(leg.rotation.x) + 0.464 * Math.cos(leg.rotation.x + knee.rotation.x)
    );
    hips.position.y = Math.max(0.73, ...drops);
  }
  if (climbing && p?.climb) {
    const c = p.climb;
    for (const { arm, elbow, leg, knee, j } of limbs) {
      const step = 0.335,
        above = p.y - c.base,
        rung = Math.min(
          c.top - c.base - 0.02,
          0.23 + step * Math.round((above + 1.38 + j * wave * 0.19) / step)
        );
      const foot = 0.23 + step * Math.round((above - 0.11 - j * wave * 0.14) / step);
      place(leg, knee, 0.403, 0.403, foot - above + 0.06 - hips.position.y + 0.043, 0.15, 0, 1);
      const reach =
        c.type === 'rope' ? -j * 0.245 : c.type === 'wall' ? -0.35 * Math.sin(rung * 8) - j * 0.266 : 0;
      place(arm, elbow, 0.314, 0.297, rung - above - hips.position.y - 0.47, 0.23, reach, -1);
    }
  }
  // Fix both glove centres on the ledge in world space after pose interpolation.
  if (hanging && p?.hang) {
    r.root.updateMatrixWorld(true);
    for (const { arm, elbow, hand, j } of limbs) {
      const target = r.root.localToWorld(new T.Vector3(j * 0.266, 1.9, 0.35));
      const from = arm.getWorldPosition(new T.Vector3()),
        d = target.sub(from);
      const local = d.applyQuaternion(body.getWorldQuaternion(new T.Quaternion()).invert());
      arm.rotation.set(Math.atan2(-local.z, -local.y), 0, 0);
      elbow.rotation.x = 0;
      arm.scale.y = local.length() / 0.611;
    }
  } else for (const { arm } of limbs) arm.scale.y = 1;
}
// Solve a two-link chain in the vertical plane through the contact point.
function place(upper, lower, a, b, y, z, x, dir) {
  const d = Math.max(0.025, Math.min(a + b - 0.001, Math.hypot(x, y, z)));
  const angle = Math.acos(Math.max(-1, Math.min(1, (d * d - a * a - b * b) / (2 * a * b)))) * dir;
  upper.rotation.set(
    Math.atan2(-Math.hypot(x, z), -y) - Math.atan2(b * Math.sin(angle), a + b * Math.cos(angle)),
    Math.atan2(x, z),
    0,
    'YXZ'
  );
  lower.rotation.x = angle;
}
export function ted(parent) {
  const root = group(parent),
    body = group(root, 0, 0.29, 0),
    head = group(body, 0, 0.2, 0.324),
    tail = group(body, 0, 0.026, -0.34),
    legs = [];
  orb(body, 0x74767c, 0, 0, 0, 0.436, 0.44, 0.783);
  orb(head, 0x65666b, 0, 0, -0.042, 0.46, 0.411, 0.393);
  face(head, 'ted', 0.509, 0.515, 0.176);
  cyl(body, 0x923426, 0, 0.047, 0.265, 0.43, 0.089, 0.41);
  orb(body, gold, 0, 0.02, 0.47, 0.085);
  for (const j of [-1, 1]) {
    part(head, 'cone', 0x53555c, j * 0.147, 0.17, -0.022, 0.151, 0.172, 0.131).rotation.z = -j * 0.17;
    for (const q of [-1, 1]) {
      const leg = group(body, j * 0.121, 0, 0.219 * q);
      legs.push(leg);
      cyl(leg, 0x656970, 0, -0.123, 0, 0.116, 0.24, 0.13);
      orb(leg, 0x87888c, 0, -0.235, 0.031, 0.143, 0.111, 0.2);
    }
  }
  for (let k = 0; k < 9; k++)
    orb(tail, k % 3 ? 0x65666a : 0x45494f, 0, 0.061 * k, -0.22 * Math.sin(0.32 * k), 0.11, 0.138, 0.121);
  batch(tail);
  return { root, body, head, legs, tail };
}
export function catPose(ted, t, move, sleep, pose) {
  const press = pose === 'press',
    sniff = pose === 'sniff',
    groom = pose === 'groom';
  ted.body.scale.y = pose === 'crawl' ? 0.64 : 1;
  ted.head.rotation.x = press
    ? 0.04 + 0.19 * Math.sin(t * 10)
    : sniff
      ? 0.38 + Math.sin(t * 14) * 0.1
      : groom
        ? 0.21
        : 0;
  ted.tail.rotation.x = pose === 'crawl' ? 1.41 : pose === 'alert' ? -0.58 : 0;
  ted.tail.rotation.z = 0.37 * Math.sin(t * 2.3);
  ted.head.rotation.y = Math.sin(t * 1.45) * 0.29;
  ted.body.rotation.x = sleep ? 0.31 : move ? 0 : -0.18;
  ted.body.position.y = sleep ? 0.16 : pose === 'crawl' ? 0.19 : press ? 0.23 : 0.29;
  ted.head.rotation.z = sleep ? 0.83 : 0.065 * Math.sin(t * 2);
  ted.legs.forEach((m, i) => {
    m.rotation.x = move
      ? Math.sin(t * 15) * (i === 0 || i === 3 ? 0.62 : -0.62)
      : sleep
        ? -1.39
        : pose === 'leap'
          ? i % 2
            ? -1.1
            : 1.2
          : 0;
    if (i === 3 && press) m.rotation.x = -0.87 - 0.7 * Math.sin(t * 10);
    if (i === 1 && groom) m.rotation.x = -1.7 - 0.43 * Math.sin(t * 5);
  });
  if (groom) ted.head.rotation.z = 0.31 * Math.sin(t * 5);
  if (press) ted.head.rotation.y = -0.17;
  if (sniff) ted.body.rotation.x = 0.35;
}

import { T, group, pi } from './art.js';
import { instance } from './sculpt.js';
import { humanHead, expression } from './portrait.js';
import { outfit, armature } from './wardrobe.js';
export { ted, catPose } from './ted-model.js';

export function human(parent, name = 'lara') {
  return instance(parent, name, () => humanRig(name));
}
function humanRig(name) {
  const root = group(null),
    hips = group(root, 0, 0.91, 0),
    body = group(hips);
  const head = group(body, 0, 0.747, 0);
  const face = humanHead(head, name);
  const { pack, lid } = outfit(body, hips, name);
  const limbs = [-1, 1].map((j) => armature(hips, body, name, j));
  const actor = { root, hips, body, head, limbs, lid, face, pack, name };
  animate(actor, 'idle', 0, 0, 0.1);
  return actor;
}
const smooth = (o, k, v, s) => (o[k] += (v - o[k]) * s);
export function animate(r, pose, t, phase, dt, p) {
  const { body, head, hips, limbs, lid } = r,
    s = Math.min(1, dt * 13),
    wave = Math.sin(phase);
  expression(r.face, t, pose, r.name);
  if (r.pack) {
    smooth(
      r.pack.rotation,
      'x',
      pose === 'run' || pose === 'sprint' ? 0.07 * Math.sin(phase * 2) : 0,
      s * 0.59
    );
    smooth(r.pack.rotation, 'z', Math.sin(phase) * 0.036, s * 0.58);
  }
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
  const martin = r.name === 'martin',
    diana = r.name === 'diana';
  if (martin || diana) {
    turn = 0.115 * Math.sin(t * 1.29) + (martin ? -0.16 : 0.08);
    neck = (martin ? 0.26 : -0.32) * Math.cos(t * 0.93);
    lift = 0.041 * Math.sin(3 * t) + (diana ? 0.055 : 0);
    lean = martin ? 0.067 : -0.041;
  }
  const cock = r.name === 'lara' ? -0.048 : diana ? 0.035 : 0.018;
  smooth(head.rotation, 'z', cock + (pose === 'look' ? 0.057 * Math.sin(t) : 0), s);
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
    let a = 0.125 + 0.033 * j,
      e = -0.32,
      v = -0.07,
      k = 0.128,
      z = j * (0.121 + 0.022 * Math.sin(t * 2.23));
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
    if (martin && j < 0) {
      a = 0.49;
      e = -1.1 + 0.19 * Math.sin(2 * t);
      z = -0.21;
    }
    if (diana && j > 0) {
      a = 0.21;
      e = -1.44;
      z = 0.39;
    }
    smooth(arm.rotation, 'y', 0, s);
    smooth(leg.rotation, 'y', 0, s);
    smooth(arm.rotation, 'x', a, s);
    smooth(arm.rotation, 'z', z, s);
    smooth(elbow.rotation, 'x', e, s);
    smooth(leg.rotation, 'x', v, s);
    smooth(knee.rotation, 'x', k, s);
  }
  // Match the contact interval to simulation.step rather than rotating a rigid
  // leg through the floor. During stance the local sole travels back by exactly
  // the distance covered by the root. The return stroke lifts the knee.
  const grounded =
    (p?.ground || !p) &&
    (walking ||
      [
        'idle',
        'look',
        'inspect',
        'brake',
        'land',
        'lever',
        'push',
        'pull',
        'pickup',
        'relief',
        'startled',
        'open',
        'flare',
      ].includes(pose));
  if (grounded) {
    const speed = p
      ? Math.hypot(p.vx || 0, p.vz || 0)
      : pose === 'walk'
        ? 1.85
        : pose === 'sprint'
          ? 7.3
          : 4.85;
    const length = speed / (2 + speed * 1.78);
    const step = pose === 'walk' || pose === 'balance' ? 0.258 : pose === 'sprint' ? 0.397 : 0.353;
    const stance = Math.min(pi * 0.5, step / Math.max(0.001, length));
    const reach = stance * length;
    const support = Math.abs(Math.asin(Math.sin(phase)));
    if (walking) {
      const extension = Math.sqrt(0.765 ** 2 - (length * Math.min(support, stance)) ** 2);
      hips.position.y = Math.min(0.145 + extension, 0.862 - 0.019 * Math.cos(phase * 2));
    } else if (pose === 'idle' || pose === 'look' || pose === 'inspect') hips.position.y = 0.905;
    for (const { leg, knee, j } of limbs) {
      let z = pose === 'push' || pose === 'pull' ? 0.205 * j : 0.017 * j,
        lift = 0;
      if (walking) {
        const angle = phase - (j === 1 ? pi : 0);
        const arc = Math.atan2(Math.sin(angle), Math.cos(angle));
        if (Math.abs(arc) <= stance) z = -length * arc;
        else {
          const u = ((arc < 0 ? arc + 2 * pi : arc) - stance) / (2 * (pi - stance));
          z = -reach * Math.cos(pi * u);
          lift = Math.sin(pi * u) ** 1.5 * (pose === 'sprint' ? 0.246 : pose === 'run' ? 0.183 : 0.084);
        }
      }
      const down = hips.position.y - 0.043 - 0.102 - lift;
      const a = 0.403,
        b = 0.364;
      const bend = Math.acos(Math.min(1, Math.max(-1, (down * down + z * z - a * a - b * b) / (2 * a * b))));
      leg.rotation.set(Math.atan2(-z, down) - Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend)), 0, 0);
      knee.rotation.x = bend;
    }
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
      place(leg, knee, 0.403, 0.364, foot - above + 0.102 - hips.position.y + 0.043, 0.15, 0, 1);
      const reach =
        c.type === 'rope' ? -j * 0.245 : c.type === 'wall' ? -0.35 * Math.sin(rung * 8) - j * 0.232 : 0;
      place(arm, elbow, 0.314, 0.297, rung - above - hips.position.y - 0.47, 0.23, reach, -1);
    }
  }
  // Fix both glove centres on the ledge in world space after pose interpolation.
  if (hanging && p?.hang) {
    r.root.updateMatrixWorld(true);
    for (const { arm, elbow, j } of limbs) {
      const target = r.root.localToWorld(new T.Vector3(j * 0.232, 1.9, 0.35));
      const from = arm.getWorldPosition(new T.Vector3()),
        d = target.sub(from);
      const local = d.applyQuaternion(body.getWorldQuaternion(new T.Quaternion()).invert());
      arm.scale.y = local.length() / 0.611;
      arm.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), local.normalize());
      elbow.rotation.set(0, 0, 0);
    }
  } else for (const { arm } of limbs) arm.scale.y = 1;
  for (const { leg, knee, foot } of limbs) {
    const plant = grounded || climbing;
    const flex = plant ? -(leg.rotation.x + knee.rotation.x) : pose === 'swim' || pose === 'dive' ? 0.74 : 0;
    foot.rotation.x = plant ? flex : foot.rotation.x + (flex - foot.rotation.x) * s;
  }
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

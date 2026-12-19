import { ledgePose } from './ledge-pose.js';
import { ease, mix, right } from './ledge.js';
import { reach } from './ik.js';
import { interact } from './interaction.js';
import { plantLeg, poseStride } from './stride.js';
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
  const water = pose === 'swim' || pose === 'dive';
  if (water && p && phase === p.step) phase = p.swimPhase ?? phase;
  r.waterExit = water ? 0.35 : Math.max(0, (r.waterExit || 0) - dt);
  const { body, head, hips, limbs, lid } = r,
    s = 1 - Math.exp(-14 * dt),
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
    h = pose === 'swim' ? 0.735 : 0.49;
    lift = pose === 'swim' ? -0.69 : -0.48;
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
  hips.position.x = 0;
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
      if (p?.reaching) {
        a = -2.67;
        z = 0.08 * j;
        e = -0.15;
      }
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
      a = -0.29;
      e = -0.48;
      v = -1 + j * 0.56;
      k = 1.54;
    }
    if (pose === 'swim' || pose === 'dive') {
      const paddling = (p?.stroke ?? 1) < 0.12;
      a = pose === 'dive' ? -2.91 : paddling ? -1.07 + f * 0.29 : phase + (j < 0 ? pi : 0);
      z = j * (pose === 'dive' ? 0.105 : paddling ? 0.83 : 0.34);
      e = pose === 'dive' ? -0.12 : paddling ? -0.74 : -0.49 + 0.29 * Math.cos(phase) * j;
      v = (paddling ? 0.13 : 0.39) * f;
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
    smooth(leg.rotation, 'z', 0, s);
    // Follow the nearest equivalent angle, also when leaving the water.
    const delta = a - arm.rotation.x;
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta)) * s;
    const limit = r.waterExit ? dt * 9.6 : Infinity;
    arm.rotation.x += Math.max(-limit, Math.min(limit, turn));
    smooth(arm.rotation, 'z', z, s);
    smooth(elbow.rotation, 'x', e, s);
    smooth(leg.rotation, 'x', v, s);
    smooth(knee.rotation, 'x', k, s);
  }
  const grip = p?.hang || p?.pull?.h;
  if (grip && r.name === 'lara') {
    ledgePose(r, p, grip);
    return;
  }
  const grounded = poseStride(r, pose, phase, p, dt);
  if (p?.reaching && !p.ground) {
    const h = p.reaching, w = ease(2.6 - (h.top - p.y), 0, 0.54);
    hips.position.y = mix(hips.position.y, 1.02, w);
    body.rotation.set(mix(body.rotation.x, 0.12, w), 0, 0);
    r.root.updateMatrixWorld(true);
    for (const { arm, elbow, j } of limbs) {
      const dx = -j * right(h) * 0.232;
      const target = new T.Vector3(h.axis === 'x' ? h.edge : p.x + dx, h.top,
        h.axis === 'z' ? -h.edge : -p.z - dx);
      const from = arm.quaternion.clone(), lower = elbow.quaternion.clone();
      reach(arm, elbow, target, j);
      arm.quaternion.slerp(from, 1 - w);
      elbow.quaternion.slerp(lower, 1 - w);
    }
  }
  if (p?.interaction && r.name === 'lara') interact(r, p, pose);
  if (grounded || pose === 'roll') return;
  if (climbing && p?.climb) {
    const c = p.climb, above = p.y - c.base, remaining = c.top - p.y;
    const approach = ease(1.45 - remaining, 0, 0.75);
    hips.position.set(0, Math.min(0.91, remaining - 0.17), -0.06 * approach);
    body.rotation.set(0.88 * approach, 0, 0);
    r.root.updateMatrixWorld(true);
    for (const limb of limbs) {
      const { arm, elbow, leg, j } = limb;
      const step = 0.335,
        rung = Math.min(
          c.top - c.base - 0.02,
          0.23 + step * Math.round((above + 1.38 + j * wave * 0.19) / step)
        );
      const foot = 0.23 + step * Math.round((above - 0.11 - j * wave * 0.14) / step);
      plantLeg(limb, 0, foot - above - hips.position.y - leg.position.y, 0.15 - hips.position.z);
      const x = c.type === 'rope' ? -j * 0.013 : c.type === 'wall' ? -0.35 * Math.sin(rung * 8) : j * 0.232;
      const target = new T.Vector3(mix(x, j * 0.232, approach), mix(rung - above, remaining, approach),
        mix(0.23, 0.37, approach));
      reach(arm, elbow, r.root.localToWorld(target), j);
    }
    return;
  }
  for (const { foot } of limbs) {
    smooth(foot.rotation, 'y', 0, s);
    smooth(foot.rotation, 'z', 0, s);
    smooth(foot.rotation, 'x', water ? 0.74 : 0, s);
  }
}

import { T } from './art.js';
import { clamp } from './terrain.js';
import { ease, facing, mix, pelvis, progress } from './ledge.js';
import { reach } from './ik.js';
import { plantLeg } from './stride.js';

function anchor(r, h, i, lift) {
  if (!h.hands) return r.root.localToWorld(new T.Vector3(r.limbs[i].j * 0.232, 1.9, 0.35));
  const at = h.hands[i].at;
  return new T.Vector3(h.axis === 'x' ? h.edge : at, h.top + lift, h.axis === 'z' ? -h.edge : -at);
}

// A short catch flexes the elbows and leaves the legs swinging independently.
// The lip, not the moving root, defines the support frame in either direction.
export function ledgePose(r, p, h) {
  const { hips, body, head, limbs } = r;
  const m = p.pull, u = m ? progress(m) : 0;
  const pose = pelvis(u), top = h.top == null ? 1.9 : h.top - p.y;
  const edge = h.axis ? (h.edge - p[h.axis]) * h.sign : 0.35;
  const age = h.age || 0, swing = (h.swing || 0) * Math.exp(-6 * age) * (1 - ease(u, 0, 0.4));
  const sway = (h.sway || 0) * (1 - ease(u, 0, 0.5));
  const end = m ? (m.end - h.edge) * h.sign : 0.55;
  const shift = (end - 0.55) * ease(u, 0.72, 1);
  hips.rotation.set(0, 0, 0);
  hips.position.set(sway, top + pose.y + swing * (0.078 + 0.07 * Math.sin(17 * age)), edge + pose.z + shift);
  body.rotation.set(pose.bend, 0, -sway * 0.65);
  head.rotation.x = -0.12 - 0.53 * pose.bend;
  head.rotation.y = (h.dir || 0) * -Math.abs(sway) * 4;

  const hold = 1 - ease(u, 0.72, 0.845);
  if (hold) {
    const targets = limbs.map((_, i) => anchor(r, h, i, (h.hands?.[i].lift || 0) * (1 - ease(u, 0, 0.13))));
    // Fit the torso to the reach of both real arms before solving the elbows.
    // In particular a reversal can leave one shoulder behind the planted hand.
    r.root.updateMatrixWorld(true);
    for (const i of [h.support ?? 0, 1 - (h.support ?? 0)]) {
      const goal = r.root.worldToLocal(targets[i].clone());
      const shoulder = limbs[i].arm.position.clone().applyQuaternion(body.quaternion).add(hips.position);
      const d = goal.sub(shoulder);
      if (u <= 0.72 && d.length() > 0.608) hips.position.addScaledVector(d, (1 - 0.608 / d.length()) * hold);
    }
    r.root.updateMatrixWorld(true);
    for (const [i, { arm, elbow, j }] of limbs.entries()) {
      reach(arm, elbow, targets[i], j);
      if (hold < 1) {
        const relax = new T.Quaternion().setFromEuler(new T.Euler(-0.29, 0, j * 0.23));
        arm.quaternion.slerp(relax, 1 - hold);
        elbow.rotation.x = mix(-0.48, elbow.rotation.x, hold);
      }
    }
  }
  const kick = swing * Math.sin(16 * age - 0.7) * 0.65;
  const lead = h.support ? 0 : 1;
  for (const [i, limb] of limbs.entries()) {
    const { leg, knee, foot, j } = limb;
    // The lead knee bears on the deck before the boot is drawn under it.
    const first = i === lead, fold = ease(u, first ? 0.36 : 0.47, first ? 0.54 : 0.74);
    const mount = ease(u, first ? 0.62 : 0.79, first ? 0.72 : 0.925);
    const hipY = hips.position.y + leg.position.y - top;
    const hipZ = hips.position.z - edge;
    const arc = Math.acos(clamp((hipY - 0.082) / 0.403, -1, 1));
    const kneeAngle = first ? -arc : 0.37;
    const thigh = mix(-0.27 + kick + sway * j * 4, kneeAngle, fold);
    const shin = mix(0.43 - kick * 0.45, (first ? 1.63 : 1.61) - kneeAngle, fold);
    if (!mount) {
      leg.rotation.set(thigh, 0, j * 0.055 * (1 - fold), 'XYZ');
      knee.rotation.set(shin, 0, 0);
      foot.rotation.set(mix(0.12, -0.52, fold), 0, 0);
      continue;
    }
    // Blend the ankle, not the joint angles. This keeps the boot clear of
    // the stone and transfers weight to a fixed sole before the hands lift.
    const back = hipZ - 0.403 * Math.sin(thigh) - 0.364 * Math.sin(thigh + shin);
    const high = hipY - 0.403 * Math.cos(thigh) - 0.364 * Math.cos(thigh + shin);
    const stand = Math.max(0.05, end + j * 0.017);
    const z = first ? mix(clamp(end, 0.13, 0.17), stand, ease(u, 0.925, 1)) : stand;
    const rise = Math.sin(Math.PI * mount) * (first ? 0.04 : 0.115) +
      (first ? 0.065 * Math.sin(Math.PI * ease(u, 0.925, 1)) : 0);
    const ankle = mix(high, 0.102, mount) + rise;
    let x = -sway, forward = mix(back, z, mount) - hipZ;
    if (m.down && u > 0.74) {
      // Pivot on the original rear boot while stepping towards the edge.
      // Once the lead boot lands it stays on that point through the turn.
      const local = (yaw, offset) => {
        const angle = yaw - p.yaw;
        const width = leg.position.x;
        return new T.Vector3(width * Math.cos(angle) - offset * Math.sin(angle),
          0, width * Math.sin(angle) + offset * Math.cos(angle));
      };
      const start = local(m.yaw, j * 0.017);
      const lip = new T.Vector3(-edge * Math.sin(facing(h) - p.yaw), 0, edge * Math.cos(facing(h) - p.yaw));
      const finish = local(facing(h), clamp(end, 0.13, 0.17));
      const step = ease(m.t, 0, 0.075);
      start.x -= (end * Math.sin(facing(h) - p.yaw));
      start.z += end * Math.cos(facing(h) - p.yaw);
      const fixed = first ? start.lerp(finish, step) : start;
      const load = first ? 1 : mount;
      x = mix(x, fixed.x + lip.x - leg.position.x - hips.position.x, load);
      forward = mix(forward, fixed.z + lip.z - hips.position.z, load);
    }
    plantLeg(limb, x, ankle - hipY - 0.102, forward);
  }
}

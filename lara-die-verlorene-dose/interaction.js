import { T } from './art.js';
import { reach } from './ik.js';
import { plantLeg } from './stride.js';

// Mechanism coordinates are in the simulation's +Z-north frame. Only the
// articulated rig works in scene space, where north points along negative Z.
export function interact(r, p, pose) {
  const a = p.interaction, { o, weight: w } = a;
  if (pose !== a.pose || !w) return;
  const { body, hips, limbs } = r;
  const pickup = pose === 'pickup';
  if (pickup) {
    // Fold the rear shin along the floor, with one knee and the other boot
    // carrying the weight while the hand closes around the actual find.
    hips.position.y = 0.905 - 0.361 * w;
    for (const [i, limb] of limbs.entries()) {
      const sole = p.stride?.feet[i]?.y ?? p.y;
      const z = (i ? -0.364 : 0.28) * w;
      plantLeg(limb, 0, sole - p.y - hips.position.y - limb.leg.position.y, z);
    }
  }
  body.rotation.x += ((pickup ? 0.74 : a.shift ? 0.55 : 0.46) - body.rotation.x) * w;
  r.root.updateMatrixWorld(true);
  for (const { arm, elbow, j } of limbs) {
    if (!a.shift && j !== -1) continue;
    const target = new T.Vector3(o.x, o.y, -o.z);
    if (a.shift) {
      // Fixed points on the moving 1.48 m face, half a glove outside it.
      target.x = a.block - a.shift * 0.25 - a.side * j * 0.215;
      target.z += a.side * 0.785;
      target.y += 1.11;
    } else if (pickup) target.y += a.height;
    else {
      // The lever rotates about (0,1,0), with its knob 0.51 m from the axle.
      target.x -= 0.51 * Math.sin(a.angle);
      target.y += 1 + 0.51 * Math.cos(a.angle);
    }
    const upper = arm.quaternion.clone(), lower = elbow.quaternion.clone();
    reach(arm, elbow, target, j);
    arm.quaternion.slerp(upper, 1 - w);
    elbow.quaternion.slerp(lower, 1 - w);
  }
}

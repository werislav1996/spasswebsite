import { T } from './art.js';
import { clamp } from './terrain.js';

// Work in the shoulder frame. The outside/backward pole fixes the elbow's
// bend plane independently of world heading. Both links keep their rig length.
export function reach(upper, lower, target, side) {
  const pole = new T.Vector3(side * 0.82, -0.38, -1);
  const delta = upper.parent.worldToLocal(target.clone()).sub(upper.position);
  const a = -lower.position.y, b = 0.297;
  const d = clamp(delta.length(), Math.abs(a - b) + 1e-5, a + b - 1e-6);
  if (!delta.lengthSq()) delta.set(0, -1, 0);
  delta.normalize();
  pole.addScaledVector(delta, -pole.dot(delta));
  if (pole.lengthSq() < 1e-8) pole.set(0, 1, 0).cross(delta);
  pole.normalize();
  const cos = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  const y = delta.clone().multiplyScalar(-cos).addScaledVector(pole, -Math.sqrt(1 - cos * cos));
  const x = delta.clone().cross(pole);
  const z = x.clone().cross(y);
  upper.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
  lower.rotation.set(-Math.acos(clamp((d * d - a * a - b * b) / (2 * a * b), -1, 1)), 0, 0);
}

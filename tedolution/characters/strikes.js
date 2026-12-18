// Map the simulation contact time onto anticipation / contact / follow-through.
// The hammer head lags the hips. Only a confirmed strike checks the swing.
const { sin, cos, min, max, PI } = Math,
  T = THREE,
  smooth = T.MathUtils.smoothstep;
const inv = new T.Quaternion(),
  orientation = new T.Quaternion(),
  angles = new T.Euler(),
  point = new T.Vector3(),
  frame = new T.Matrix4();
const mix = (a, b, t) => a + (b - a) * t;
function pulse(t, a, b, c) {
  return smooth(t, a, b) * (1 - smooth(t, b, c));
}
export function hammerWeight(s) {
  const u = s.melee || 0,
    charge = s.hammerCharge || 0;
  const c = s.swing?.contact || [0.59, 0.62, 0.7][s.combo || 0];
  return max(0.72 * charge, pulse(u, 0, c * 0.45, c) + 0.62 * pulse(u, c * 0.83, c + 0.035, 1));
}
export function hammer(d, s, progress, combo, block) {
  const { j } = d,
    w = j.fistR,
    charge = s.hammerCharge || 0;
  const c = s.swing?.contact || [0.59, 0.62, 0.7][combo];
  const hit = !!s.swing?.contactHit;
  const before = progress < c;
  const u = before ? progress / c : 1,
    recovery = before ? 0 : (progress - c) / (1 - c);
  const angle = smooth(u, 0.036, 0.71),
    swing = smooth(u, 0.664, 1.116);
  const check = hit ? pulse(recovery, 0, 0.085, 0.35) : 0;
  const through = smooth(recovery, 0, hit ? 0.347 : 0.416),
    settle = smooth(recovery, 0.325, 1);
  const hold = 1 - settle,
    effort = sin(u * PI) * (1 - recovery);
  const loaded = s.swing?.charged || charge;
  const lift = combo === 0 && !loaded,
    wheel = combo === 2 && !loaded;
  const arc = hit ? 0.49 : 1;
  const rest = 0.29 + block * 0.42 + 0.52 * charge;
  const windup = lift ? -0.295 : wheel ? 0.118 : 1.129 + 0.22 * loaded;
  const contact = lift ? 0.071 : wheel ? -0.045 : -0.395 - 0.245 * loaded;
  const end = lift ? 0.731 : wheel ? -0.196 : -0.614;
  const atContact = smooth(u, 0.62, 1);
  const pitch =
    mix(mix(mix(rest, windup, angle), contact, atContact), mix(contact, end, arc), through) + 0.083 * check;
  const yaw =
    mix(mix(0.297, wheel ? -1.25 : lift ? -0.83 : -0.296, angle), 0.081, atContact) +
    (wheel ? 1.31 : lift ? 0.671 : 0.257) * through * arc -
    0.11 * check;
  const roll = wheel ? 1.12 : lift ? 0.431 : -0.041;
  const z = mix(-0.54, -0.414, angle) - 0.146 * swing + 0.121 * check;
  const x = mix(0.339, 0.43, angle) - 0.37 * atContact - 0.089 * through;
  const y = 0.203 + (lift ? 0.089 : 0.283) * effort + 0.164 * charge + 0.175 * block + 0.041 * check;
  inv.copy(j.hips.quaternion).multiply(j.spine.quaternion).invert();
  point.set(mix(0.342, x, hold), mix(0.203, y, hold), mix(-0.54, z, hold)).applyQuaternion(inv);
  w.position.copy(point);
  orientation.setFromEuler(
    angles.set(mix(rest, pitch, hold), mix(0.289, yaw, hold), roll * (0.43 + 0.53 * hold), 'YXZ')
  );
  w.quaternion.copy(inv).multiply(orientation);
}
// Lowest corner of the hammer's head in rig space, including the two shoes.
// Lift both arms together before solving the elbows, including in finishers.
export function clearFloor(d) {
  const { j } = d,
    w = j.fistR;
  orientation.copy(j.hips.quaternion).multiply(j.spine.quaternion);
  point.copy(w.position).applyQuaternion(orientation);
  const palmHeight = point.y + j.hips.position.y + j.spine.position.y;
  frame.makeRotationFromQuaternion(orientation.multiply(w.quaternion));
  const m = frame.elements;
  const floor =
    palmHeight - 1.048 * m[9] - 0.219 * Math.abs(m[1]) - 0.44 * Math.abs(m[5]) - 0.213 * Math.abs(m[9]);
  if (floor < 0.033) {
    inv.copy(j.hips.quaternion).multiply(j.spine.quaternion).invert();
    w.position.add(point.set(0, 0.033 - floor, 0).applyQuaternion(inv));
  }
}

// Individual timing for the remaining melee implements. The actor's swing
// owns damage, duration and the hit flag. The pose only samples that clock.
export function bladeMotion(d, s, i, u, combo, block) {
  const { j } = d,
    w = j.fistR;
  const c = s.swing?.contact || 0.52;
  const a = smooth(u, 0, c * 0.64),
    wind = a * (1 - smooth(u, c * 0.57, c));
  const contact = pulse(u, c * 0.48, c, c + (1 - c) * 0.69),
    returning = pulse(u, c, c + 0.38 * (1 - c), 1);
  const dir = combo === 1 ? -1 : 1,
    hit = s.swing?.contactHit;
  const check = hit ? pulse(u, c, c + 0.045, Math.min(1, c + 0.184)) : 0;
  // Single-handed weapon trails use a common attack curve plus dedicated
  // wrist paths. Don't override scripted executions or the companion's pair.
  switch (i) {
    case 12:
      w.position.x += 0.065 * wind * dir - 0.032 * contact;
      w.rotation.z += 0.24 * dir * wind - 0.17 * check;
      w.rotation.y += 0.29 * returning * dir - 0.21 * wind * dir;
      w.position.z += check * 0.063;
      break;
    case 14: {
      const extension = pulse(u, c * 0.323, c, c + (1 - c) * 0.859);
      w.position.set(
        0.446 - 0.35 * extension + 0.067 * wind,
        0.209 + 0.147 * extension + 0.112 * block,
        -0.316 + 0.134 * wind - 0.487 * extension + 0.066 * check
      );
      w.rotation.set(
        0.043 + 0.178 * wind - 0.055 * extension,
        0.067 + 0.422 * wind * dir - 0.147 * returning * dir,
        -0.36 + extension * 0.52,
        'YXZ'
      );
      break;
    }
    case 15: {
      const recover = smooth(u, c + 0.018, Math.min(1, c + 0.209));
      w.rotation.x = mix(w.rotation.x, 0.93 + 0.12 * block, recover * (1 - smooth(u, 0.84, 1)));
      w.rotation.z += 0.24 * contact * dir - 0.31 * wind;
      w.position.z -= 0.114 * contact;
      w.position.y += 0.091 * recover * (1 - smooth(u, 0.79, 1));
      break;
    }
    case 16:
      w.position.x += 0.119 * wind * dir - 0.142 * returning * dir;
      w.position.y += 0.09 * wind - 0.043 * returning;
      w.rotation.y += dir * (-0.67 * wind + 0.719 * returning);
      w.rotation.z += 0.5 * wind * dir - 0.31 * contact * dir;
      break;
    case 17: {
      const press = Math.max(block, contact);
      w.position.set(0.301 - 0.241 * press, 0.188 + 0.187 * press, -0.379 - 0.227 * press + 0.061 * check);
      w.rotation.set(
        0.046 + 0.11 * wind,
        0.214 - 0.153 * press + 0.43 * returning * dir,
        -0.09 + 0.123 * press,
        'YXZ'
      );
      break;
    }
  }
}

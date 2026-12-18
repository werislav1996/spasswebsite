// Mechanical drives in the weapon's local frame. Each mechanism remains
// parented to its receiver, including when a reload is cancelled halfway.
const palm = new THREE.Vector3(),
  q = new THREE.Quaternion(),
  axes = new THREE.Euler();
const smooth = THREE.MathUtils.smoothstep;
function gate(t, a, b, c, d) {
  return smooth(t, a, b) * (1 - smooth(t, c, d));
}
const poses = [
  [-0.013, -0.15, -0.18],
  [-0.13, -0.16, -0.34],
  [-0.02, -0.137, -0.17],
  [-0.1, 0.11, -0.46],
  [-0.17, 0.019, -0.23],
  [-0.145, 0.01, -0.22],
  [-0.231, 0.023, -0.2],
  [-0.03, -0.13, -0.176],
  [-0.21, 0.07, -0.35],
  [-0.12, 0.22, -0.29],
  [0, -0.185, 0],
  [-0.067, 0.075, -0.19],
];
export function service(weapon, s, t, wrist, hand, h) {
  const { index: i, joints: j } = weapon.userData;
  if (i >= 12) {
    if (j.ram) {
      const c = s.swing?.contact || 0.46,
        p = s.melee || 0;
      j.ram.position.z = -0.175 * gate(p, c * 0.52, c, c + 0.037, 0.986);
    }
    return 0;
  }
  const cool = i === 3 || i === 11,
    side = i >= 10;
  const u = cool && s.overheated ? 0.49 + 0.075 * Math.sin(t * 9) : s.reload || 0;
  const hold = gate(u, 0.02, 0.18, 0.885, 1),
    back = gate(u, 0.731, 0.848, 0.864, 0.921);
  let pitch = 0,
    roll = 0,
    open = 0,
    bolt = 0;
  const latch = gate(u, 0.12, 0.21, 0.31, 0.39);
  palm.fromArray(poses[i]);
  switch (i) {
    case 0: {
      // Straight pull, catch under the lip, palm strike.
      const drop = gate(u, 0.185, 0.35, 0.49, 0.672),
        slap = gate(u, 0.611, 0.673, 0.681, 0.724);
      j.mag.position.y = -0.061 - 0.24 * drop + 0.026 * slap;
      palm.y += j.mag.position.y + 0.061;
      palm.x -= 0.08 * gate(u, 0.295, 0.412, 0.462, 0.595);
      j.mag.position.x = palm.x + 0.013;
      pitch = -0.38 * drop;
      bolt = back;
      break;
    }
    case 1: {
      // Roll a heavy drum out against the left hip.
      const rollOut = gate(u, 0.18, 0.377, 0.48, 0.69);
      j.drum.position.set(-0.18 * rollOut, -0.186 * rollOut, 0.061 * rollOut);
      j.drum.rotation.z = -0.97 * rollOut;
      palm.add(j.drum.position);
      roll = -0.72 * rollOut;
      bolt = gate(u, 0.72, 0.805, 0.85, 0.93);
      break;
    }
    case 2: {
      // Hook the forward tip of the curved magazine into the well.
      const arc = gate(u, 0.135, 0.295, 0.398, 0.687);
      j.mag.rotation.x = 0.81 * gate(u, 0.16, 0.35, 0.594, 0.72);
      j.mag.position.set(-0.07 * arc, -0.061 - 0.182 * arc, -0.183 - 0.114 * arc);
      palm.y -= 0.195 * arc;
      palm.z -= 0.122 * arc;
      palm.x -= 0.07 * arc;
      pitch = j.mag.rotation.x;
      bolt = gate(u, 0.71, 0.792, 0.804, 0.875);
      break;
    }
    case 3: // Helios exposes the blue induction coil, hands clear the vent.
    case 11: {
      const vent = Math.max(
        gate(u, 0.071, 0.266, 0.69, 0.944),
        0.89 * (s.charge || 0),
        h ? Math.max(0, 1 - h.age / (side ? 0.37 : 0.49)) * (side ? 0.99 : 0.57) : 0
      );
      for (let k = 0; k < 4; k++) {
        const angle = ((k + 0.5) * Math.PI) / 2,
          leaf = j['leaf' + k],
          distance = (side ? 0.038 : 0.078) * vent;
        leaf.position.set(
          Math.sin(angle) * distance,
          (side ? 0.085 : 0.12) + Math.cos(angle) * distance,
          (k % 2 ? 0.025 : -0.026) * vent
        );
      }
      j.vent.position.z = (side ? -0.043 : 0.154) * vent;
      j.vent.scale.z = 1 - (side ? 0.18 : 0.14) * vent;
      palm.x -= (side ? 0.21 : 0.16) * vent;
      palm.y -= (side ? 0.18 : 0.12) * vent;
      open = hold * 0.9 * vent;
      roll = side ? 0.47 : -0.7;
      break;
    }
    case 4: {
      // Alternating thermobaric cartridges.
      const a = gate(u, 0.123, 0.248, 0.296, 0.41),
        b = gate(u, 0.53, 0.66, 0.712, 0.81);
      j.tankL.position.z = 0.306 * a;
      j.tankR.position.z = 0.306 * b;
      palm.x += 0.305 * smooth(u, 0.4, 0.55);
      palm.z += 0.306 * (a + b);
      open = gate(u, 0.378, 0.438, 0.467, 0.53);
      roll = 0.44 * (a - b);
      bolt = gate(u, 0.842, 0.88, 0.89, 0.939);
      break;
    }
    case 5: {
      // Unlock the fuel canister before pulling it down.
      const fuel = gate(u, 0.274, 0.398, 0.52, 0.681);
      j.tankL.rotation.z = 1.75 * gate(u, 0.125, 0.262, 0.69, 0.816);
      j.tankL.position.y = 0.017 - 0.219 * fuel;
      j.tankL.position.x = -0.144 - 0.077 * fuel;
      palm.x -= 0.077 * fuel;
      palm.y -= 0.219 * fuel;
      roll = -j.tankL.rotation.z * 0.58;
      bolt = latch * 0.32;
      break;
    }
    case 6: {
      // Lift the feed lid, seat the belt box, shut and pull.
      const lid = gate(u, 0.078, 0.185, 0.665, 0.768),
        box = gate(u, 0.242, 0.38, 0.458, 0.6);
      j.lid.rotation.z = -1.34 * lid;
      if (j.tach) j.tach.rotation.z = 2.15 - 4.27 * (h?.spin || 0);
      j.belt.position.y = 0.051 - 0.28 * box;
      palm.y +=
        0.21 * gate(u, 0.01, 0.111, 0.17, 0.243) + 0.225 * gate(u, 0.6, 0.684, 0.733, 0.799) - 0.28 * box;
      palm.x -= 0.047 * lid;
      pitch = -0.51 * box;
      bolt = gate(u, 0.765, 0.848, 0.888, 0.965);
      break;
    }
    case 7: {
      // Retract before changing the rail pack. Lock after insertion.
      bolt = gate(u, 0.092, 0.218, 0.735, 0.861);
      const pack = gate(u, 0.305, 0.46, 0.536, 0.703);
      j.mag.position.set(-0.152 * pack, -0.061 - 0.164 * pack, -0.183 + 0.062 * pack);
      palm.x -= 0.152 * pack;
      palm.y -= 0.164 * pack;
      palm.z += 0.062 * pack;
      roll = 0.72 * pack;
      break;
    }
    case 8: {
      // Swing the grenade cylinder out and index each chamber.
      const pivot = gate(u, 0.119, 0.26, 0.736, 0.874);
      const spin = smooth(u, 0.242, 0.738) * Math.PI * 2;
      j.drum.position.set(-0.265 * pivot, 0.12 - 0.044 * pivot, 0);
      j.drum.rotation.z = spin + (h?.chamber || 0);
      palm.x -= 0.22 * pivot;
      palm.z += 0.095 * Math.sin(spin * 5);
      pitch = 0.31 * Math.cos(spin * 5);
      bolt = 0.65 * latch;
      break;
    }
    case 9: {
      // Pull the charged cell out of the upper receiver.
      const cell = gate(u, 0.16, 0.337, 0.506, 0.676);
      j.cell.position.set(-0.106 - 0.123 * cell, 0.168 + 0.182 * cell, -0.31 + 0.097 * cell);
      palm.copy(j.cell.position);
      palm.y += 0.047;
      roll = 1.07 * cell;
      bolt = gate(u, 0.69, 0.763, 0.778, 0.84);
      break;
    }
    case 10: {
      const eject = gate(u, 0.107, 0.26, 0.391, 0.606);
      j.mag.position.set(-0.064 * eject, -0.123 - 0.154 * eject, 0.025 * eject);
      palm.copy(j.mag.position);
      palm.y -= 0.042;
      pitch = -0.64 * eject;
      bolt = gate(u, 0.647, 0.746, 0.791, 0.826);
    }
  }
  j.bolt.position.z = -(side ? 0.17 : 0.33) * 0.54 + (side ? 0.061 : 0.125) * Math.max(bolt, h?.bolt ?? 0);
  if (i === 4) j.flame.position.z = 0.073 * (h?.recoil || 0);
  if (i === 7) {
    const age = h?.age ?? 1;
    j.rail.position.z = 0.135 * smooth(age, 0, 0.073) * (1 - smooth(age, 0.224, 0.339)) + 0.09 * bolt;
  }
  if (i === 9) j.spark.scale.setScalar(h?.age < 0.096 ? 1 : 0.0001);
  if (i === 10) j.slide.position.z = 0.083 * Math.max(bolt, h?.bolt ?? 0);
  if (hold > 0) {
    const grab =
      i === 7
        ? gate(u, 0.04, 0.12, 0.213, 0.28) + gate(u, 0.669, 0.735, 0.82, 0.915)
        : [0, 1, 2, 6, 10].includes(i)
          ? gate(u, 0.672, 0.772, 0.879, 0.965)
          : 0;
    palm.lerp(j.bolt.position, grab).applyQuaternion(wrist.quaternion).add(wrist.position);
    hand.position.lerp(palm, hold);
    q.setFromEuler(axes.set(pitch, 0.15 + grab * 0.38, roll - 0.26)).premultiply(wrist.quaternion);
    hand.quaternion.slerp(q, hold);
    open += 0.85 * gate(u, 0.02, 0.087, 0.123, 0.19) + 0.8 * gate(u, 0.855, 0.918, 0.93, 0.996);
  }
  return Math.min(1, open);
}

export function grip(j, side, extension, trigger, t) {
  const dir = side === 'R' ? 1 : -1;
  for (let k = 0; k < 4; k++) {
    const part = Math.max(0, Math.min(1, extension * (1.26 - k * 0.09)));
    const pull = k === 0 ? trigger : 0;
    j['finger' + k + side].rotation.set(
      (1.4 - k) * 0.11 * part,
      dir * (-0.56 * part + 0.29 * pull),
      dir * (0.027 * Math.sin(t * 2.2 + k) - 0.043 * k * part)
    );
    j['joint' + k + side].rotation.y = dir * (-1.03 * part + 0.31 * pull);
  }
  j['thumb' + side].rotation.set(0.73 * extension, dir * 0.53 * extension, dir * 0.16 * trigger);
}

// Distances are in rig metres. The barrel and both grips share a single
// transform. Lateral clearance comes from rotating the shoulder girdle and
// advancing the support arm, never from stretching a forearm.
const T = THREE,
  { sin, cos, PI, min, max, exp } = Math;
const smooth = T.MathUtils.smoothstep;
const clamp = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
const inv = new T.Quaternion(),
  target = new T.Quaternion(),
  angles = new T.Euler();
const v = new T.Vector3(),
  delta = new T.Vector3(),
  offset = new T.Vector3();
// Support socket, carried height/cant, aimed lateral/vertical position,
// impulse in metres and pitch in radians, peak/recovery times and handling time.
// prettier-ignore
export const mounts=[
  [[-.151,-.036,-.430], .152,.97,.671,.350,.087,.119,.039,.185,.235], // Judicator
  [[-.191,-.044,-.529], .088,.87,.661,.314,.058,.057,.032,.135,.307], // Dominion
  [[-.126,-.044,-.479], .182,1.08,.654,.365,.039,.046,.017,.075,.186], // Vesper
  [[-.173,-.041,-.431], .124,.84,.652,.345,.067,.089,.048,.226,.268], // Helios
  [[-.182,-.106,-.452], .121,.96,.644,.305,.114,.175,.055,.323,.316], // Solaris
  [[-.185,-.105,-.426], .091,.78,.651,.289,.025,.032,.023,.147,.289], // Infernum
  [[-.245,.111,-.477], .013,.72,.688,.239,.047,.046,.034,.169,.405], // Bastion
  [[-.132,-.058,-.525], .176,1.11,.650,.369,.137,.151,.052,.397,.324], // Longinus
  [[-.207,-.081,-.543], .074,.81,.663,.289,.123,.192,.059,.394,.348], // Tremor
  [[-.153,-.055,-.414], .184,.94,.658,.331,.048,.076,.031,.136,.249], // Tempest
  [null,.082,.31,.658,.382,.048,.306,.043,.212,.143], // Sentinel
  [null,.144,.21,.625,.395,.029,.107,.028,.155,.162], // Ember
  [null,.115,-.15,0,0,0,0,0,0,.24],
  [[0,0,-.313],.101,.12,0,0,0,0,0,0,.36],
  [null,.211,.02,0,0,0,0,0,0,.18],
  [null,.149,.34,0,0,0,0,0,0,.17],
  [null,.088,-.36,0,0,0,0,0,0,.278],
  [null,.181,.36,0,0,0,0,0,0,.30],
];
export function newHandling() {
  return {
    index: -1,
    age: 10,
    shot: undefined,
    fire: 0,
    recoil: 0,
    drive: 0,
    turn: 0,
    spin: 0,
    shotPower: 0,
    lastCharge: 0,
    close: 0,
    load: 0,
    chain: 0,
    stall: 0,
    hit: false,
    chamber: 0,
    rounds: 0,
  };
}
export function handling(d, s, i, dt) {
  const h = (d.handling ??= newHandling());
  if (h.index !== i) {
    Object.assign(h, newHandling());
    h.index = i;
  }
  const fire = s.fire || 0,
    charged = s.charge || 0;
  const fired = fire > 0 && (fire > h.fire + 0.002 || (s.shotSerial != null && h.shot !== s.shotSerial));
  if (fired) {
    h.age = 0.14 * (1 - clamp(fire));
    h.shotPower = Math.max(charged, h.lastCharge || 0);
    h.rounds = (h.rounds + 1) % 5;
  } else h.age += dt;
  h.fire = fire;
  h.shot = s.shotSerial;
  h.lastCharge = charged;
  const m = mounts[i],
    auto = i === 1 || i === 5 || i === 6;
  const follow = (current, goal, rate) => current + (goal - current) * (1 - exp(-dt * rate));
  const rise = i === 6 ? 7 : i === 1 ? 11 : 16;
  h.spin = follow(h.spin, i === 6 ? Math.max(s.spin || 0, fire) : 0, (s.spin || 0) > h.spin ? 15 : 4.8);
  h.drive = follow(h.drive, auto && h.age < 0.139 ? 1 : 0, h.age < 0.139 ? rise : 7.2);
  h.load = follow(h.load, [1, 6, 8, 13].includes(i) ? 1 : 0, 12);
  const lag = i === 6 ? 0.044 : i === 8 ? 0.034 : i === 7 ? 0.025 : 0.014;
  h.turn = follow(h.turn, Math.min(3, Math.max(-3, s.turn || 0)) * lag, i === 6 ? 7 : 16);
  const near = Number.isFinite(s.clearance)
    ? 1 - smooth(s.clearance, 0.44, i === 7 ? 1.93 : i >= 10 ? 0.92 : 1.52)
    : 0;
  // A fast turn can put the muzzle against a wall in a single frame.
  const contact = Number.isFinite(s.clearance) ? 1 - smooth(s.clearance, 0.45, 0.82) : 0;
  h.close = max(contact, follow(h.close, near, near > h.close ? 26 : 10));
  const peak = m[7],
    end = m[8],
    u = h.age;
  const pulse = u < peak ? smooth(u, 0, peak) : 1 - smooth(u, peak, end);
  const power = i === 3 || i === 11 ? 0.74 + 0.73 * h.shotPower : 1;
  h.recoil =
    i < 12
      ? power * (pulse * (auto ? 1 - 0.83 * h.drive : 1) + h.drive * (i === 6 ? 1.43 : i === 5 ? 0.87 : 0.96))
      : 0;
  h.bolt =
    i >= 12 ? 0 : smooth(u, 0, i === 0 ? 0.037 : peak) * (1 - smooth(u, peak + 0.008, Math.min(0.175, end)));
  if (i === 8) h.chamber = ((h.rounds - 1 + smooth(u, 0.054, 0.306)) * 2 * PI) / 5;
  if (i === 12) {
    if (!s.melee) h.hit = false;
    if (s.swing?.contactHit && !h.hit) {
      h.hit = true;
      h.stall = 0.072;
    }
    h.stall = Math.max(0, h.stall - dt);
    h.chain = (h.chain + dt * (h.stall > 0 ? 0.038 : s.melee ? 2.66 : 0.34)) % 0.045;
  }
  return h;
}
export function shoulder(d, i, s, ready, dt) {
  const { j } = d,
    h = handling(d, s, i, dt);
  const two = i < 10 ? ready : 0;
  const dip = 0.092 * two + 0.043 * h.load + 0.045 * h.drive;
  j.armL.position.z = -0.137 * two - 0.042 * h.load;
  j.armR.position.z = -0.031 * two + 0.046 * h.recoil;
  j.armL.position.y = 0.51 - dip * 0.54;
  j.armR.position.y = 0.51 - dip;
  j.padL.position.y = 0.536 - 0.57 * dip;
  j.padL.position.z = j.armL.position.z * 0.74;
  j.padR.position.y = 0.536 - dip;
  j.padR.position.z = j.armR.position.z;
  return h;
}
export function cradle(d, s, i, ready, draw, reload, movement) {
  const { j, handling: h, motion: o } = d;
  const m = mounts[i],
    right = j.fistR,
    side = i >= 10,
    kick = h.recoil;
  const idle = 1 - ready,
    running = movement.gait * movement.step,
    lift = ready * (1 - reload);
  const close = h.close * (1 - reload),
    spin = h.spin,
    aimPitch = s.pitch || 0;
  const service = reload * 0.9;
  const liftY = m[4] - (i === 6 ? 0.034 * h.drive : 0) + kick * (side ? 0.017 : 0.012);
  const height = m[1] - 0.052 * h.load - 0.039 * h.drive - 0.057 * movement.fall;
  const breath = idle * running;
  const tilt = side ? -0.55 : i === 7 ? -0.11 : i === 6 ? -0.16 : -0.205;
  const carryX = side ? 0.45 : i === 6 ? 0.341 : 0.334;
  // Start with the slung pose in chest space. Keep the firing pose aligned
  // with the actor even when the spine counter-rotates during a stride.
  right.position.set(
    carryX + 0.019 * breath,
    height - 0.065 * draw + 0.025 * breath + (o?.[4] || 0) * 0.67,
    (side ? -0.342 : i === 6 ? -0.539 : -0.448) + 0.089 * draw + (o?.[5] || 0) * 0.53
  );
  right.rotation.set(
    tilt - 0.43 * draw - 0.18 * movement.fall + 0.031 * breath + (o?.[8] || 0) * 0.47,
    m[2] + (o?.[9] || 0) * 0.49 + 0.036 * breath,
    (i === 6 ? -0.12 : -0.076) - 0.066 * breath,
    'YXZ'
  );
  inv.copy(j.hips.quaternion).multiply(j.spine.quaternion).invert();
  const x = m[3] + (d.kind === 'martin' ? 0.018 : 0);
  const offsetZ = (side ? -0.365 : i === 7 ? -0.073 : -0.115) + m[5] * kick - 0.059 * draw;
  v.set(x, liftY - 0.037 * draw, offsetZ).applyQuaternion(inv);
  right.position.lerp(v, lift);
  target
    .setFromEuler(
      angles.set(
        aimPitch + m[6] * kick - 0.49 * draw,
        0.016 + h.turn * fireScale(s),
        -0.046 - 0.016 * h.load + 0.011 * sin(8.7 * h.age) * spin,
        'YXZ'
      )
    )
    .premultiply(inv);
  right.quaternion.slerp(target, lift);
  if (service > 0) {
    right.position.lerp(v.set(0.208, 0.304 + 0.052 * (o?.[4] || 0), -0.431), service);
    target.setFromEuler(angles.set(-0.24 + (o?.[8] || 0) * 0.62, 0.973 + (o?.[9] || 0) * 0.54, -0.51, 'YXZ'));
    right.quaternion.slerp(target, service);
  }
  if (close > 0.001) {
    right.position.lerp(v.set(0.373, 0.211, -0.406), close);
    target.setFromEuler(angles.set(-1.045, 1.323, -0.21, 'YXZ'));
    right.quaternion.slerp(target, close);
  }
}
function fireScale(s) {
  return (s.fire || 0) > 0.01 ? 0.18 : 1;
}
// Project the entire two-hand assembly into both reach spheres. Independent
// hand clamps otherwise leave the front palm floating during diagonal travel.
export function seatHands(j, paired) {
  const a = j.fistR.position,
    b = j.fistL.position;
  if (!paired) return;
  offset.subVectors(b, a);
  for (let n = 0; n < 8; n++) {
    const ar = a.distanceToSquared(j.armR.position),
      al = b.distanceToSquared(j.armL.position);
    if (Math.max(ar, al) <= 0.755 ** 2) break;
    if (ar > al) {
      a.copy(delta.subVectors(a, j.armR.position).setLength(0.754)).add(j.armR.position);
      b.copy(a).add(offset);
    } else {
      b.copy(delta.subVectors(b, j.armL.position).setLength(0.754)).add(j.armL.position);
      a.copy(b).sub(offset);
    }
  }
}

import { blocked, clamp, elevation, floor } from './terrain.js';

const { PI, sin, cos, atan2, hypot } = Math;
const reach = { walk: 0.258, balance: 0.258, run: 0.353, sprint: 0.397 };
const standing = [
  'idle', 'look', 'inspect', 'brake', 'land', 'lever', 'push', 'pull', 'pickup',
  'relief', 'startled', 'open', 'flare',
];
const thigh = 0.403, shin = 0.364, sole = 0.102;

export function land(g, run) {
  const p = g.s.p;
  p.impact = -p.vy;
  const roll = run && p.impact > 10;
  g.pose(roll ? 'roll' : 'land', roll ? 0.48 : 0.2);
  g.sound(p.impact > 10 ? 'step2' : 'step1');
}

// Distances are measured after collision resolution. Keep only plain coordinates
// in the save, never floor objects, the actor, or a reference to the level.
export function advanceStride(g, previous, dt) {
  const { p, id } = g.s, l = g.level;
  const distance = hypot(p.x - previous.x, p.z - previous.z);
  if (p.pose === 'roll') {
    p.stride = null;
    rollStep(p, l, distance, dt);
    return;
  }
  p.tumble = null;
  if (!p.ground || p.swim || p.hang || p.pull || p.climb || (!reach[p.pose] && !standing.includes(p.pose))) {
    p.stride = null;
    return;
  }
  const speed = distance / dt;
  const coasting = p.pose === 'brake' || p.pose === 'land' || !!p.interaction;
  const gaitPose = coasting ? (speed > 6 ? 'sprint' : speed > 2.5 ? 'run' : 'walk') : p.pose;
  const walking = reach[gaitPose] && previous.ground && speed > 0.01;
  if (walking) p.step += (PI * distance) / (2 * reach[gaitPose]);
  else if (p.pose === 'run' || p.pose === 'walk' || p.pose === 'sprint') p.pose = 'idle';

  const old = p.stride, feet = [];
  for (const j of [-1, 1]) {
    const before = old?.feet[feet.length];
    const step = gait(gaitPose, p.step, j, walking);
    const x = j * 0.106, z = step.z;
    const sx = p.x - x * cos(p.yaw) + z * sin(p.yaw);
    const sz = p.z + x * sin(p.yaw) + z * cos(p.yaw);
    // The loaded shoe stays on its world point, including while turning.
    const fixed = walking && old?.walking && before?.plant && !step.lift &&
      hypot(before.x - p.x, before.z - p.z) < 0.51;
    const point = (fixed && support(l, p, before.x, before.z)) || support(l, p, sx, sz) ||
      edgeSupport(l, p, sx, sz);
    const plant = !!point && !step.lift;
    feet.push({ ...(point || { x: sx, y: p.y, z: sz }), plant, lift: step.lift });
    if (walking && old?.walking && plant && !before.plant)
      g.sound(id === 1 || !id ? 'step0' : id === 2 ? 'step2' : 'step1');
  }
  p.stride = { feet, walking: !!walking };
}

function support(l, p, x, z) {
  const b = floor(l, x, z, p.y + 0.42, 0);
  if (!b || b.top < p.y - 0.45 || blocked(l, x, z, b.top, 0.24, 0.025)) return null;
  const y = elevation(b, x, z);
  if (!b.slope) return { x, y, z };
  const { from, to, axis } = b.slope;
  const grade = (to - from) / (axis === 'x' ? b.w : b.d);
  const forward = grade * (axis === 'x' ? sin(p.yaw) : cos(p.yaw));
  const side = grade * (axis === 'x' ? -cos(p.yaw) : sin(p.yaw));
  return { x, y, z, pitch: -Math.atan(forward), bank: atan2(side, hypot(1, forward)) };
}

// The capsule can still overlap a beam after the nominal footprint has left it.
// Bring the shoe back to that surface instead of extending a leg into the void.
function edgeSupport(l, p, x, z) {
  const b = floor(l, p.x, p.z, p.y, 0.315);
  if (!b || b.top < p.y - 0.45) return null;
  return support(l, p,
    b.x + clamp(x - b.x, 0.035 - b.w / 2, b.w / 2 - 0.035),
    b.z + clamp(z - b.z, 0.035 - b.d / 2, b.d / 2 - 0.035)
  );
}

function gait(pose, phase, j, walking, speed) {
  if (!walking) return { z: j * (pose === 'push' || pose === 'pull' ? 0.205 : 0.017), lift: 0 };
  const angle = phase - (j === 1 ? PI : 0), arc = atan2(sin(angle), cos(angle));
  const span = reach[pose];
  // Standalone actor studies use the original speed-derived phase.
  const length = speed ? speed / (2 + speed * 1.78) : (2 * span) / PI;
  const stance = Math.min(PI / 2, span / length);
  if (Math.abs(arc) <= stance) return { z: -length * arc, lift: 0 };
  const u = ((arc < 0 ? arc + 2 * PI : arc) - stance) / (2 * (PI - stance));
  return {
    z: -length * stance * cos(PI * u),
    lift: sin(PI * u) ** 1.5 * (pose === 'sprint' ? 0.246 : pose === 'run' ? 0.183 : 0.084),
  };
}

// The ankle sits one sole thickness along the surface normal. Solve abduction
// first so that the knee always flexes forwards, including on side slopes.
function ankle(x, y, z, pitch, bank) {
  return {
    x: x - sole * sin(bank),
    y: y + sole * cos(pitch) * cos(bank),
    z: z + sole * sin(pitch) * cos(bank),
  };
}

export function plantLeg({ leg, knee, foot }, x, y, z, pitch = 0, bank = 0) {
  const a = ankle(x, y, z, pitch, bank), down = hypot(a.x, a.y);
  const roll = atan2(a.x, -a.y);
  const bend = Math.acos(clamp((down * down + a.z * a.z - thigh ** 2 - shin ** 2) / (2 * thigh * shin), -1, 1));
  const swing = atan2(-a.z, down) - atan2(shin * sin(bend), thigh + shin * cos(bend));
  leg.rotation.set(swing, 0, roll, 'ZXY');
  knee.rotation.set(bend, 0, 0);
  foot.rotation.set(-swing - bend, 0, -roll, 'XYZ');
  if (pitch) foot.rotateX(pitch);
  if (bank) foot.rotateZ(bank);
}

export function poseStride(r, pose, phase, p, dt) {
  if (pose === 'roll') {
    rollPose(r, p);
    return false;
  }
  if (p && ['jump', 'fall', 'sidejump', 'backjump'].includes(pose)) jumpPose(r, pose, p, dt);
  if ((p && !p.ground) || (!reach[pose] && !standing.includes(pose))) return false;
  const { hips, limbs } = r;
  hips.rotation.set(0, 0, 0);
  hips.position.z = 0;
  if (pose === 'land') {
    const impact = clamp(((p?.impact ?? 8) - 5) / 10, 0, 1);
    const t = 1 - (p?.action ?? 0.1) / 0.2;
    const load = (0.18 + 0.22 * impact) * sin(PI * Math.sqrt(clamp(t, 0, 1)));
    hips.position.y = 0.895 - load;
    r.body.rotation.x = 0.08 + 1.42 * load;
    if (r.pack) r.pack.rotation.x = load * 0.63;
  } else if (reach[pose]) hips.position.y = 0.862 - 0.019 * cos(phase * 2);
  else if (pose === 'idle' || pose === 'look' || pose === 'inspect') hips.position.y = 0.905;
  const targets = limbs.map(({ j, leg }, i) => {
    const f = p?.stride?.feet[i];
    let x = 0, y = 0, z, pitch = 0, bank = 0;
    if (f) {
      const dx = f.x - p.x, dz = f.z - p.z;
      x = -dx * cos(p.yaw) + dz * sin(p.yaw) - leg.position.x;
      y = f.y + f.lift - p.y;
      z = dx * sin(p.yaw) + dz * cos(p.yaw);
      pitch = f.pitch || 0;
      bank = f.bank || 0;
    } else {
      const speed = p ? hypot(p.vx || 0, p.vz || 0) : pose === 'walk' ? 1.85 : pose === 'sprint' ? 7.3 : 4.85;
      const step = gait(pose, phase, j, reach[pose], speed);
      z = step.z;
      y = step.lift;
    }
    const a = ankle(x, y, z, pitch, bank);
    const extension = Math.sqrt(Math.max(0, (thigh + shin - 0.002) ** 2 - a.x ** 2 - a.z ** 2));
    hips.position.y = Math.min(hips.position.y, a.y - leg.position.y + extension);
    return { x, y, z, pitch, bank };
  });
  limbs.forEach((limb, i) => {
    const f = targets[i];
    plantLeg(limb, f.x, f.y - hips.position.y - limb.leg.position.y, f.z, f.pitch, f.bank);
  });
  return true;
}

function jumpPose(r, pose, p, dt) {
  const up = clamp(p.vy / 7.85, 0, 1), down = clamp(-p.vy / 7.85, 0, 1);
  const apex = 1 - up - down, way = pose === 'backjump' ? -1 : 1;
  const side = pose === 'sidejump' ? Math.sign(p.vx * cos(p.yaw) - p.vz * sin(p.yaw)) : 0;
  r.body.rotation.x = way * ((p.long ? 0.38 : 0.2) * up + 0.08 * apex + 0.19 * down);
  r.body.rotation.z = side * (0.18 + 0.11 * apex);
  for (const { leg, knee, j } of r.limbs) {
    const lead = j === -(side || way);
    const drive = lead ? (p.long ? 1.29 : 0.98) : -0.26;
    leg.rotation.set(-drive * (up + 0.63 * apex) - 0.23 * apex - 0.31 * down, 0,
      side ? j * (lead ? 0.61 : 0.28) * (1 - 0.76 * down) : 0, 'XYZ');
    knee.rotation.set(0.38 + 0.67 * apex + (lead ? 0.34 : 0.71) * up + 0.13 * down, 0, 0);
  }
  if (r.pack) r.pack.rotation.x += (-0.14 * up + 0.12 * down - r.pack.rotation.x) * (1 - Math.exp(-18 * dt));
}

// Active dodges and impact rolls share a tuck, never speed or damage immunity.
// Blend travelled distance into the clock so a free roll completes exactly once.
function rollStep(p, l, distance, dt) {
  const active = p.roll > 0, time = active ? p.roll : p.action;
  if (!p.tumble || p.tumble.active !== active) p.tumble = { active, distance: 0 };
  const state = p.tumble;
  state.distance += distance;
  const u = clamp(1 - time / 0.48, 0, 1);
  const travelled = clamp(state.distance / (active ? 3.32 : 2.5), 0, 1);
  // If crouch is held during the dodge, anticipate a crawl space. Flatten
  // before reaching its lintel, without unwinding a completed revolution.
  const low = blocked(l, p.x, p.z, p.y, 1.7, 0.26);
  const angle = 2 * PI * (u * u + (1 - u) * travelled);
  if (p.crawl && !state.fold) {
    for (let d = 0.22; d < 7.6 * time + 0.35; d += 0.25) {
      const x = p.x + sin(p.yaw) * d, z = p.z + cos(p.yaw) * d;
      if (blocked(l, x, z, p.y, 0.85)) break;
      if (blocked(l, x, z, p.y, 1.7)) {
        state.fold = dt * 10;
        state.end = angle > PI ? 2 * PI : 0;
        break;
      }
    }
  }
  const fold = state.fold = low ? 1 : state.fold ? Math.min(1, state.fold + dt * 10) : 0;
  const spin = angle * (1 - fold) + (state.end || 0) * fold;
  const bend = (0.48 + 0.58 * sin(PI * u)) * (1 - fold) + 1.22 * fold;
  // Feet, knees, head and backpack successively carry the body around its
  // pivot. Keep the roll inside the capsule even at a stopped wall.
  const tuck = Math.max(fold, Math.min(1, 2.4 * sin(PI * u)));
  const hip = -0.52 - 1.27 * tuck, knee = 0.97 + 1.36 * tuck, boot = -0.45 + 0.73 * tuck;
  const thighDrop = 0.043 * cos(spin) + thigh * cos(spin + hip);
  const bootAngle = spin + hip + knee + boot;
  const shoeDrop = shin * cos(spin + hip + knee) + sole * Math.abs(cos(bootAngle)) +
    Math.max(0.211 * sin(bootAngle), -0.116 * sin(bootAngle));
  const height = 0.32 * fold + (1 - fold) * Math.max(
    0.32, thighDrop + 0.102, thighDrop + shoeDrop,
    0.23 - 0.747 * cos(spin + bend),
    0.26 - 0.28 * cos(spin + bend) - 0.29 * sin(spin + bend)
  );
  const ahead = 0.747 * sin(spin + bend);
  const y = p.y + height + 0.747 * cos(spin + bend);
  let offset = 0;
  for (let i = 1; i <= 16; i++) {
    const d = (ahead * i) / 16;
    if (blocked(l, p.x + d * sin(p.yaw), p.z + d * cos(p.yaw), y - 0.21, 0.42, 0.21)) break;
    offset = d;
  }
  Object.assign(state, { spin, bend, height, hip, knee, boot, shift: offset - ahead });
}

function rollPose(r, p) {
  const { hips, body, head, limbs } = r;
  const a = p?.tumble;
  if (!a) return;
  hips.rotation.set(a.spin, 0, 0);
  hips.position.set(0, a.height, a.shift);
  body.rotation.set(a.bend, 0, 0);
  head.rotation.x = 0.48;
  for (const { arm, elbow, leg, knee, foot } of limbs) {
    arm.rotation.set(-0.68, 0, 0);
    elbow.rotation.set(-1.5, 0, 0);
    leg.rotation.set(a.hip, 0, 0, 'XYZ');
    knee.rotation.set(a.knee, 0, 0);
    foot.rotation.set(a.boot, 0, 0);
  }
}

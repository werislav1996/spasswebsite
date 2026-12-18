// General Ted and the Aurelis expedition. Metres, Y up, model forward −Z.
import { hammerWeight, hammer, clearFloor, bladeMotion } from './characters/strikes.js';
import { mounts, shoulder, cradle, seatHands } from './characters/handling.js';
import { service, grip } from './characters/service.js';
import { drive } from './characters/motion.js';
import { finish, actionWeights, feedBelt } from './characters/clips.js';
import { createHead } from './characters/face.js';
import { createFur } from './characters/fur.js';
import { portrait } from './characters/portraits.js';
import { soldier, helmet } from './characters/armour.js';
import { mantle } from './characters/mantle.js';
import { createWeapon } from './characters/weapons.js';
import { invader, animateInvader } from './characters/invaders.js';
import { V, signs } from './characters/forge.js';
export { createWeapon };
const T = THREE,
  { sin, cos, min, max, abs, exp, PI } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const sole = new T.Euler(),
  up = V(0, -1, 0),
  toward = V(),
  bend = V(),
  lower = V(),
  hand = V(),
  socket = V(),
  rotation = new T.Quaternion();
const heights = { ted: 2.25, martin: 2.25, diana: 2.07, lara: 2.06, guard: 1.94 };
const defaults = { ted: 0, martin: 6, diana: 16, lara: 7, guard: 2 };
let fur;

// Two-link inverse kinematics in the parent's coordinate system.
function solve(upper, fore, end, l1, l2, x, y, z) {
  toward.subVectors(end, upper.position);
  const d = clamp(toward.length(), abs(l1 - l2) + 0.001, l1 + l2 - 0.0001);
  toward.normalize();
  const along = (d * d + l1 * l1 - l2 * l2) / (2 * d);
  bend.set(x, y, z);
  bend
    .addScaledVector(toward, -bend.dot(toward))
    .normalize()
    .multiplyScalar(Math.sqrt(max(0, l1 * l1 - along * along)))
    .addScaledVector(toward, along);
  lower.copy(toward).multiplyScalar(d).sub(bend);
  upper.quaternion.setFromUnitVectors(up, bend.normalize());
  fore.quaternion
    .setFromUnitVectors(up, lower.normalize())
    .premultiply(rotation.copy(upper.quaternion).invert());
  return rotation.copy(upper.quaternion).multiply(fore.quaternion);
}
function equipment(data, idx, slot) {
  let item = data[slot];
  if (!item || item.userData.index !== idx) {
    if (item && (slot !== 'active' || data.kind !== 'ted')) item.removeFromParent();
    item = data.weapons.get(idx);
    if (!item) {
      item = createWeapon(idx);
      data.weapons.set(idx, item);
    }
    data[slot] = item;
  }
  return item;
}
function put(item, joint, x, y, z, rx, ry, rz) {
  if (item.parent !== joint) joint.add(item);
  item.position.set(x, y, z);
  item.rotation.set(rx, ry, rz, 'YXZ');
}

export function createModel(kind = 'ted') {
  if (typeof kind === 'number') return invader(kind);
  const model = new T.Group(),
    body = soldier(kind),
    j = body.userData.joints;
  const data = (model.userData = {
    body,
    kind,
    j,
    height: heights[kind],
    weapons: new Map(),
    aim: 0,
    fall: 0,
    skid: 0,
    velocity: 0,
    turn: 0,
    defend: 0,
    look: new T.Vector2(),
    last: 0,
    draw: 0,
    walk: 0,
  });
  model.name = kind;
  model.add(body);
  body.scale.setScalar(heights[kind] / (kind === 'ted' ? 2.25 : 2.203));
  if (kind === 'ted') {
    data.face = createHead(j.neck, (fur ??= createFur()));
    data.face.head.rotation.y = PI;
    data.face.head.scale.setScalar(1.46);
    data.helmet = helmet();
    j.neck.add(data.helmet);
  } else if (kind !== 'guard') j.neck.add((data.portrait = portrait(kind)));
  if (kind === 'ted' || kind === 'lara') {
    data.cape = mantle(kind === 'lara');
    j.spine.add(data.cape.mesh);
  }
  if (kind === 'martin') data.feed = feedBelt(j.spine);
  if (kind === 'diana') {
    data.axe = createWeapon(16);
    j.fistL.add(data.axe);
  }
  pose(model, {}, 0, 0);
  return model;
}

function legs(data, s, t, dt) {
  const { j } = data,
    speed = s.speed || 0;
  data.walk += (clamp(speed / 2.14) - data.walk) * (1 - exp(-dt * 16));
  const gait = data.walk,
    osc = ((s.stride ?? t * speed) * PI) / 0.89;
  const dodge = sin(PI * (s.dodge || 0)),
    step = cos(osc),
    hit = s.hit || 0;
  const vault = sin(PI * (s.vault || 0)),
    impact = sin(PI * (s.melee || 0));
  data.fall += ((s.dead ? 1 : 0) - data.fall) * (1 - exp(-dt * 5));
  const fall = data.fall;
  const axial =
    s.strafe ??
    (speed > 1 ? clamp(((s.vx || 0) * cos(s.yaw || 0) - (s.vz || 0) * sin(s.yaw || 0)) / speed, -1, 1) : 0);
  const reverse = s.reverse ?? (s.vz || 0) * cos(s.yaw || 0) + (s.vx || 0) * sin(s.yaw || 0) > 0;
  const lift =
    (data.motion?.[3] || 0) +
    0.094 * gait * abs(cos(osc)) +
    0.158 * dodge +
    0.088 * impact +
    0.17 * vault +
    0.052 * hit +
    0.55 * fall;
  const lateral = 0.031 * step * gait - 0.046 * axial + (data.motion?.[15] || 0);
  const scale = data.body.scale.y,
    feet = (data.contacts ??= [V(), V()]);
  const distance = (s.stride ?? t * speed) / 1.78,
    heading = Math.sqrt(Math.max(0, 1 - axial * axial)) * (reverse ? -1 : 1);
  let hipY = 0.991 - lift + Math.min(0.15, (((s.feet?.[0] || 0) + (s.feet?.[1] || 0)) * 0.5) / scale);
  const brace = selected(data.kind, s) === 13 && (s.finisher ?? -1) < 0 ? hammerWeight(s) : 0;
  hipY -= 0.068 * brace;
  j.hips.rotation.set(
    -0.07 * dodge,
    -0.13 * gait * step + 0.19 * brace - (data.handling?.load || 0) * 0.023 * data.turn,
    -0.07 * axial - 0.116 * dodge - 0.036 * brace
  );
  const weight = clamp(gait * 2.5);
  for (let i = 0; i < 2; i++) {
    const side = i ? 'R' : 'L',
      dir = i ? 1 : -1,
      thigh = j['thigh' + side];
    const phase = (((distance + (i ? 0 : 0.5)) % 1) + 1) % 1;
    // A planted boot travels exactly opposite the actor for the support half-cycle.
    // Quintic swing keeps the velocity through takeoff and touchdown continuous.
    const swing = clamp((phase - 0.5) * 2);
    const air = sin(PI * swing) ** 2 * gait;
    const travel =
      ((phase - 0.25 - swing * swing * swing * (10 + swing * (6 * swing - 15))) * 1.78 * weight) / scale;
    const target = feet[i];
    target.set(
      thigh.position.x + 0.051 * dir - travel * axial,
      0.163 + (s.feet?.[i] || 0) / scale + (0.19 + 0.048 * Number(!!s.sprinting)) * air + 0.054 * vault,
      travel * heading + 0.072 * dir * (1 - weight)
    );
    target.pitch = air * (0.34 - 0.76 * swing);
    target.planted = swing === 0 || weight < 0.01;
    hand.copy(thigh.position).applyQuaternion(j.hips.quaternion);
    const dx = hand.x + lateral - target.x,
      dz = hand.z - target.z;
    hipY = Math.min(hipY, target.y - hand.y + Math.sqrt(Math.max(0, 0.8404 ** 2 - dx * dx - dz * dz)));
  }
  j.hips.position.set(lateral, hipY, 0);
  for (let i = 0; i < 2; i++) {
    const side = i ? 'R' : 'L',
      dir = i ? 1 : -1,
      thigh = j['thigh' + side],
      calf = j['shin' + side],
      foot = j['boot' + side];
    hand.copy(feet[i]).sub(j.hips.position).applyQuaternion(rotation.copy(j.hips.quaternion).invert());
    const q = solve(thigh, calf, hand, 0.423, 0.418, 0.174 * dir, 0, -1);
    foot.quaternion
      .copy(q)
      .premultiply(j.hips.quaternion)
      .invert()
      .multiply(rotation.setFromEuler(sole.set(feet[i].pitch, -0.113 * dir, 0)));
  }
  return { gait, step, dodge, vault, impact, hit, fall };
}
function selected(kind, s) {
  const i = s.weapon ?? defaults[kind];
  if (kind === 'diana' && !(s.fire > 0)) return 16;
  return s.melee > 0 || s.block || s.hammerCharge > 0 || (s.charge > 0 && i >= 12) ? (s.blade ?? 12) : i;
}
function hands(data, s, t, dt, motion) {
  const { j, kind } = data,
    { gait, step, impact, dodge, fall } = motion;
  const hero = kind === 'ted',
    dual = kind === 'diana',
    blade = s.blade ?? (dual ? 16 : 12),
    idx = selected(kind, s);
  const melee = idx >= 12,
    pistol = idx === 10 || idx === 11;
  const primary = s.primary ?? (idx < 10 ? idx : 0),
    side = s.side ?? (pistol ? idx : 10);
  if (hero) {
    const main = equipment(data, primary, 'primary');
    const spare = equipment(data, side, 'side');
    const sword = equipment(data, blade, 'blade');
    if (idx !== primary) {
      const bulky = primary === 6 || primary === 8 || primary === 4;
      const long = primary === 7;
      put(
        main,
        j.spine,
        bulky ? 0.405 : 0.362,
        long ? 0.718 : 0.615,
        bulky ? 0.688 : 0.595,
        long ? -1.085 : -1.28,
        bulky ? -0.258 : -0.18,
        1.31
      );
    }
    if (idx !== side) put(spare, j.thighR, 0.197, -0.123, 0.041, -1.455, 0, 0.13);
    if (idx !== blade) {
      if (blade === 17) put(sword, j.spine, -0.361, 0.29, 0.756, -1.224, -0.384, -0.97);
      else if (blade === 13) put(sword, j.spine, -0.426, 0.575, 0.713, -1.248, 0.49, -1.31);
      else put(sword, j.spine, -0.37, 0.531, 0.62, -1.423, 0.187, -0.61);
    }
    // Remove previous choices that have been replaced at a station.
    for (const [key, w] of data.weapons) if (![idx, primary, side, blade].includes(key)) w.removeFromParent();
  }
  const weapon = equipment(data, idx, 'active');
  if (data.last !== idx) {
    const prior = data.weapons.get(data.last);
    if (prior) service(prior, {}, 0, j.fistR, j.fistL);
    data.last = idx;
    data.draw = 1;
  }
  data.draw = max(0, data.draw - dt / mounts[idx][9]);
  const draw = sin(PI * data.draw),
    ready = melee ? 0 : clamp(data.aim + (s.fire || 0) * 0.54);
  const reload = sin(PI * (s.reload || 0)),
    kick = (s.fire || 0) * ([1, 0.74, 0.66, 1.16, 1.45, 0.12, 0.38, 1.65, 1.52, 0.75, 1.16, 0.56][idx] || 1),
    pitch = s.pitch || 0;
  const swing = s.melee || 0,
    combo = (s.combo || 0) % 3;
  const fin = (s.finisher ?? -1) >= 0 ? s.finisher : -1;
  const slash = sin(swing * PI * 2),
    windup = sin(PI * min(1, swing * 2));
  const bladeStyle = melee ? idx - 12 : 0,
    block = data.defend,
    charge = s.hammerCharge || s.charge || 0;
  const attackAngle = (combo === 1 ? -1 : 1) * (0.96 + 0.091 * bladeStyle);
  const thrust = impact * (1 + 0.21 * Number(s.heavy || false));
  const wrist = j.fistR;
  if (melee) {
    const overhead = combo === 2 || idx === 13 || fin % 2 === 1,
      stab = idx === 14 || idx === 17;
    const track = fin >= 0 ? finish(fin, swing, s.swing?.contact || 0.6) : null;
    wrist.position.set(
      0.453 - 0.242 * block - 0.32 * thrust + 0.087 * slash,
      0.09 + 0.36 * block + 0.228 * thrust + 0.222 * windup + 0.27 * charge,
      -0.366 - 0.292 * thrust + 0.111 * windup + 0.081 * charge + (track ? track[3] : 0)
    );
    wrist.rotation.set(
      0.542 + 0.37 * block + 0.085 * bladeStyle + (overhead ? 1.12 * slash : -0.39 * thrust) + 0.36 * charge,
      (dual ? -0.451 : 0.267) + (overhead ? 0.27 : attackAngle) * (-slash + 0.51 * impact) + 0.52 * block,
      -0.139 + (stab ? 0.09 : 0.69) * thrust + 0.53 * block,
      'YXZ'
    );
    if (track) {
      wrist.rotation.x = 0.12 + track[0];
      wrist.rotation.y = track[1];
      wrist.rotation.z = track[2];
    }
  } else {
    cradle(data, s, idx, ready, draw, reload, motion);
  }
  if (melee && data.motion) {
    wrist.rotation.x += data.motion[8] * (fin >= 0 ? 0.2 : 1);
    wrist.rotation.y += data.motion[9] * (fin >= 0 ? 0.2 : 1);
    wrist.position.y += data.motion[4];
    wrist.position.z += data.motion[5];
  }
  if (melee && idx !== 13 && !dual && fin < 0) bladeMotion(data, s, idx, swing, combo, block);
  if (idx === 13) {
    if (fin < 0) hammer(data, s, swing, combo, block);
    clearFloor(data);
  }
  put(weapon, wrist, 0, 0, 0, 0, 0, 0);
  data.muzzle = weapon.userData.muzzle;
  const joints = weapon.userData.joints;
  if (joints.rotor) joints.rotor.rotation.z += dt * data.handling.spin * 32;

  if (joints.teeth) {
    joints.teeth.position.z = -data.handling.chain;
    joints.return.position.z = data.handling.chain;
  }
  const left = j.fistL;
  if (dual || (melee && idx !== 13) || pistol) {
    left.position.set(
      -0.415 + 0.145 * block + 0.137 * thrust,
      0.041 + 0.392 * block + 0.165 * thrust + 0.074 * step * gait,
      -0.351 - 0.113 * block - 0.184 * thrust
    );
    left.rotation.set(0.418 + 0.341 * block - 0.787 * slash, (dual ? 0.45 : -0.301) - 0.841 * slash, -0.124);
    if (data.axe) data.axe.visible = melee;
  } else {
    socket.fromArray(mounts[idx][0]).applyQuaternion(wrist.quaternion).add(wrist.position);

    left.position.copy(socket);
    left.quaternion.copy(wrist.quaternion);
    if (idx === 13) left.rotateX(-Math.PI / 2);
  }
  if (s.interact > 0) left.position.lerp(socket.set(-0.207, 0.355, -0.571), sin(PI * s.interact));
  if (s.shield > 2.46 || s.ability > 0) left.position.set(-0.078, 0.419, -0.449);
  const paired =
    !!mounts[idx][0] && !dual && !(s.interact > 0 || s.shield > 2.46 || s.ability > 0 || fall > 0.33);
  data.fixedSupport = paired && !(s.reload > 0 || s.overheated || (s.charge > 0 && idx === 3));
  if (!paired && data.motion && data.motion[7] > 0.01)
    left.position.lerp(socket.set(-0.25, 0.28, -0.54), data.motion[7]);
  if (!paired && data.motion) {
    left.position.x += data.motion[10];
    left.position.y += data.motion[11];
    left.position.z += data.motion[12];
  }
  const handOpen = service(weapon, s, t, wrist, left, data.handling);
  seatHands(j, paired);
  const relax = clamp((data.motion?.[13] || 0) + 0.35 * fall);
  grip(j, 'L', paired ? handOpen : Math.max(handOpen, relax), 0, t);
  grip(j, 'R', clamp(0.19 * draw + 0.63 * fall), clamp(kick + 0.35 * Number(!!s.aim)), t);
  if (data.feed) data.feed(wrist, t, data.handling.spin);
  // A sword hilt runs along local Z. Rotate the palm onto the hilt while
  // retaining the authored weapon transform and all contact times.
  if (melee && idx !== 14 && idx !== 17) {
    wrist.rotateX(-PI / 2);
    weapon.rotation.x = PI / 2;
    if (dual && data.axe) {
      left.rotateX(-PI / 2);
      data.axe.rotation.x = PI / 2;
    }
  }
  for (const dir of signs) {
    const letter = dir === 1 ? 'R' : 'L',
      arm = j['arm' + letter],
      fist = j['fist' + letter],
      elbow = j['elbow' + letter];
    toward.subVectors(fist.position, arm.position).clampLength(0.046, 0.756);
    fist.position.copy(arm.position).add(toward);
    solve(
      arm,
      elbow,
      fist.position,
      0.36,
      0.402,
      dir * (0.654 + 0.3 * data.handling.recoil),
      -1,
      0.671 + 0.15 * data.handling.load
    );
    const pad = j['pad' + letter];
    pad.rotation.z = dir * (0.057 + 0.163 * ready + 0.136 * impact + 0.173 * block);
    pad.rotation.x = 0.092 * step * gait * dir - 0.075 * reload;
  }
}

function clearMotion(data) {
  for (const key of [
    'fall',
    'velocity',
    'turn',
    'skid',
    'aim',
    'raise',
    'defend',
    'walk',
    'draw',
    'loss',
    'speech',
    'gaze',
  ])
    data[key] = 0;
  if (typeof data.kind === 'number') {
    for (const { name, x, y, z } of data.body.userData.rest) {
      const bone = data.j[name];
      bone.matrixAutoUpdate = true;
      bone.scale.setScalar(1);
      bone.position.set(x, y, z);
      bone.quaternion.identity();
    }
  }
  data.cape?.reset();
  data.motion?.fill(0);
  if (data.active) service(data.active, {}, 0, data.j.fistR, data.j.fistL);
  data.actor = null;
  data.handling = null;
}
export function resetPose(model) {
  const data = model.userData;
  clearMotion(data);
  pose(model, {}, 0, 0);
  data.draw = 0;
}
export function pose(model, state = {}, time = 0, dt = 0.016) {
  const data = model.userData;
  if (state.id != null && state !== data.actor && !Number.isInteger(state.previewClip)) {
    clearMotion(data);
    data.actor = state;
  }
  if (typeof data.kind === 'number') {
    animateInvader(data, state, time, dt);
    return;
  }
  const { j, kind, face, cape } = data;
  const s = state,
    t = time + (kind === 'martin' ? 2 : kind === 'diana' ? 4 : kind === 'lara' ? 6 : 0);
  const resp = sin(2.15 * t),
    kick = s.fire || 0,
    charge = s.charge || 0;
  if (kind === 'ted') drive(data, s, t, dt);
  const motion = legs(data, s, t, dt);
  const { gait, step, dodge, impact, hit, fall } = motion;
  const melee = s.melee || 0;
  actionWeights(data, s, dt);
  const active = selected(kind, s);
  const ready = active < 12 ? data.aim : 0;
  const h = shoulder(data, active, s, ready, dt);
  const twist = sin(melee * PI * 2) * (s.combo === 1 ? -0.81 : 0.81);
  const roll = (s.dodge || 0) > 0 && s.sprinting ? PI * 2 * s.dodge : 0;
  j.spine.position.y = 0.115 + 0.008 * resp - 0.022 * dodge;
  j.spine.rotation.set(
    -0.018 -
      0.072 * gait -
      0.153 * (s.sprinting ? 1 : 0) +
      0.102 * hit -
      0.119 * impact -
      0.168 * dodge -
      0.705 * fall +
      0.038 * kick -
      0.053 * charge +
      0.16 * data.skid +
      0.115 * Number(s.shield > 2.45),
    0.088 * step * gait * (1 - data.aim) + twist - 0.037 * data.turn - 0.756 * data.aim * (1 - impact),
    -0.045 * gait * step + 0.049 * hit - 0.173 * dodge - 0.018 * data.turn
  );
  j.base.rotation.x = -roll;
  j.base.position.set(0, roll ? 1.03 * (1 - cos(roll)) - 0.33 * dodge : 0, roll ? 1.03 * sin(roll) : 0);
  j.neck.rotation.set(
    -0.017 + 0.045 * resp - 0.132 * hit + 0.107 * gait + (s.pitch || 0) * 0.62,
    -0.058 * gait * step +
      0.174 * sin(0.717 * t) * (1 - data.aim) -
      0.461 * twist +
      0.724 * data.aim * (1 - impact),
    -0.036 * cos(1.03 * t)
  );
  if (data.motion) {
    j.spine.rotation.x += data.motion[0];
    j.spine.rotation.y += data.motion[1];
    j.spine.rotation.z += data.motion[2];
    j.neck.rotation.y += data.motion[6];
    j.neck.rotation.x += data.motion[14] - data.motion[0] * 0.38;
  }
  if (active === 17 && (s.finisher ?? -1) < 0) {
    const press = Math.max(data.defend, impact);
    j.spine.rotation.x -= 0.109 * press;
    j.spine.rotation.y *= 1 - 0.69 * press;
    j.neck.rotation.x += 0.067 * press;
  }
  if (active === 13 && (s.finisher ?? -1) < 0) {
    const anticipation = hammerWeight(s);
    j.spine.rotation.x += 0.132 * anticipation + 0.057 * (s.swing?.contactHit ? 1 : 0);
    j.spine.rotation.y += 0.219 * anticipation;
    j.neck.rotation.y -= 0.258 * anticipation;
  }
  if (active < 12) {
    const gunsight = ready * (1 - 0.43 * sin(PI * (s.reload || 0)));
    const stance = (active >= 10 ? 0.61 : active === 6 ? 1.072 : 1.02) * gunsight;
    j.spine.rotation.y +=
      0.756 * data.aim - stance - 0.093 * h.drive - 0.018 * h.recoil - 0.51 * h.turn * h.load;
    j.spine.rotation.x += -0.049 * h.load - 0.048 * h.drive + 0.041 * h.recoil;
    j.spine.rotation.z += 0.041 * gunsight + 0.033 * h.load;
    j.neck.rotation.y += stance - 0.724 * data.aim + 0.08 * h.drive;
    j.neck.rotation.x += 0.03 * h.load;
  }
  const talk = clamp(s.speech || 0) * (1 - fall);
  data.speech =
    (data.speech || 0) + (talk - (data.speech || 0)) * (1 - exp(-dt * (talk > data.speech ? 46 : 26)));
  data.gaze = (data.gaze || 0) + (clamp(s.gaze || 0, -1, 1) - (data.gaze || 0)) * (1 - exp(-dt * 11));
  const blink = max(0, cos(1.661 * t + 2.43)) ** 360;
  j.neck.rotation.y += 0.375 * data.gaze;
  j.neck.rotation.x += 0.046 * data.speech * sin(8.5 * t);
  j.neck.rotation.z -= 0.057 * data.gaze;
  data.portrait?.userData.express(data.speech, data.gaze, clamp(blink + 0.98 * fall));
  if (face) {
    face.head.visible = !s.helmet;
    data.helmet.visible = !!s.helmet;
    if (!s.helmet) {
      data.look.set(0.225 * data.gaze + sin(t * 0.81) * 0.117 * (1 - data.aim), sin(1.142 * t) * 0.033);
      face.update({
        t,
        gaze: data.look,
        open: clamp(0.886 - blink - 0.105 * data.aim - 0.506 * hit - 0.827 * fall),
        pupil: 0.273 - 0.047 * data.aim,
        light: 0.953,
        ears: 0.21 + impact * 0.483 + hit * 0.846,
        meow: data.speech,
        lick: 0,
        sniff: 0.172,
        sleep: 0,
        earTurn: 0.041 * sin(t * 3) + 0.17 * data.gaze,
      });
    }
  }
  for (let k = 0; k < 3; k++) j['lamp' + k].scale.setScalar((s.armor ?? 3) > k ? 0.99 : 0.001);
  if (kind === 'ted') {
    for (let k = 0; k < 3; k++) j['tear' + k].scale.setScalar((s.armor ?? 3) < 3 - k ? 0.971 : 0.0001);
  }
  if (cape) cape.update(t, dt, s.speed || 0, s.turn || 0, hit + dodge);
  hands(data, s, t, dt, motion);
}

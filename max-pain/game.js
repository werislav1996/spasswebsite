'use strict';
(() => {
  const { chapters, build } = Pain;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v)),
    dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const panTo = (p, source) =>
    clamp(
      ((source.x - p.x) * Math.cos(p.yaw) + (source.z - p.z) * Math.sin(p.yaw)) /
        Math.max(1, dist(p, source)),
      -1,
      1,
    );
  const guns = [
    // name, magazine, reload, cadence, damage, spread, pellets, speed, barrel length
    ['Pistole 92', 13, 1.06, 0.192, 38, 0.004, 1, 84, 0.33],
    ['Doppelpistolen', 26, 1.47, 0.112, 34, 0.014, 1, 82, 0.33],
    ['Revolver', 6, 1.52, 0.43, 84, 0.004, 1, 105, 0.44],
    ['Pump-Action', 7, 1.8, 0.68, 22, 0.102, 8, 68, 0.91],
    ['Abgesägte', 2, 1.04, 0.28, 21, 0.164, 12, 58, 0.54],
    ['Kompakt-MP', 30, 1.33, 0.086, 23, 0.036, 1, 89, 0.48],
    ['Doppel-MP', 60, 2, 0.065, 19, 0.055, 1, 85, 0.46],
    ['Sturmgewehr C4', 30, 1.62, 0.116, 34, 0.017, 1, 115, 0.86],
    ['Präzisionsgewehr', 5, 2.05, 0.85, 172, 0.0008, 1, 185, 1.08],
    ['Schweres Automatikgewehr', 60, 2.7, 0.108, 46, 0.037, 1, 110, 0.98],
    ['Granatwerfer', 4, 2.35, 0.78, 140, 0.014, 1, 29, 0.74],
    ['Martins Burgerwerfer', 8, 1.4, 0.38, 119, 0.025, 1, 38, 0.68],
    ['Baseballschläger', 0, 0, 0.5, 90, 0, 0, 0, 1.05],
    ['Metallrohr', 0, 0, 0.36, 66, 0, 0, 0, 0.86],
    ['Adler .50', 7, 1.38, 0.31, 81, 0.007, 1, 111, 0.42],
    ['Zwei Adler', 14, 1.9, 0.184, 77, 0.016, 1, 106, 0.42],
    ['Trommelflinte', 10, 2.3, 0.235, 17, 0.13, 8, 73, 0.82],
    ['MP-5 Prisma', 30, 1.39, 0.084, 28, 0.018, 1, 100, 0.69],
    ['Sturmgewehr K47', 30, 1.97, 0.103, 43, 0.029, 1, 109, 0.94],
    ['Halbautomat S17', 12, 1.94, 0.29, 88, 0.003, 1, 152, 1.02],
    ['Granatwerfer G79', 1, 1.27, 0.54, 180, 0.008, 1, 32, 0.69],
    ['Impulswürfel', 3, 1.1, 0.64, 102, 0.019, 1, 18, 0.17],
    ['Glutkugel', 3, 1.2, 0.74, 43, 0.014, 1, 17, 0.19],
    ['Die letzte Bestellung', 2, 1.76, 0.41, 48, 0.15, 12, 64, 0.77],
    ['Dianas Feierabend', 8, 1.1, 0.29, 105, 0.003, 1, 121, 0.45],
    ['Teds Dosenwerfer', 6, 1.38, 0.44, 127, 0.014, 1, 21, 0.72],
  ].map(([name, mag, load, gap, damage, spread, pellets, speed, length], id) => ({
    name,
    mag,
    load,
    gap,
    damage,
    spread,
    pellets,
    speed,
    length,
    id,
    dual: [1, 6, 15].includes(id),
    melee: !mag,
    thrown: id === 21 || id === 22,
    blast: [10, 11, 20, 21, 25].includes(id),
    arc: [10, 20, 21, 22, 25].includes(id),
    scope: { 8: 4, 17: 1.8, 19: 3 }[id] || 0,
    chapter: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 99, 0, 1, 2, 7, 8, 4, 5, 9, 6, 2, 3, 99, 99, 99][id],
  }));
  const rewards = [
    [11, (s) => s.found.length >= 3],
    [24, (s) => s.found.includes(6) && s.links.includes(6)],
    [25, (s) => s.links.length >= 5],
    [23, (s) => s.found.length >= 10 && s.links.length >= 8],
  ];
  const roles = {
    W: [68, 2.05, 1.48, 9],
    R: [49, 4.15, 1.02, 7],
    H: [175, 1.45, 1.24, 16],
    S: [59, 1.82, 2.38, 22],
    M: [65, 2.55, 1.65, 8],
    B: [125, 2.5, 0.8, 9],
    E: [112, 3.14, 0.92, 13],
  };
  // MP_ENEMY_POSE. Weapon profile, raise time, final commitment, turn rate
  // and projectile speed. Timing is in world seconds, angles in radians.
  const tactics = {
    W: { gun: 0, raise: 0.39, hold: 0.12, turn: 4.2, speed: 28 },
    R: { gun: 5, raise: 0.33, hold: 0.1, turn: 5.4, speed: 26 },
    H: { gun: 9, raise: 0.56, hold: 0.14, turn: 2.4, speed: 32 },
    S: { gun: 8, raise: 0.71, hold: 0.14, turn: 2.8, speed: 54 },
    M: { gun: 0, raise: 0.43, hold: 0.12, turn: 3.9, speed: 28 },
    B: { gun: 5, raise: 0.36, hold: 0.11, turn: 3.4, speed: 30 },
    E: { gun: 18, raise: 0.35, hold: 0.11, turn: 4.8, speed: 35 },
  };
  const enemyScale = (e) => (e.kind === 'B' ? 0.82 : e.kind === 'H' ? 1.12 : 1);
  const enemyZone = (e, point) => {
    const h = (point.y - e.y) / hitbox(e).h;
    return h > 0.81 ? 'head' : h < 0.39 ? 'leg' : 'body';
  };
  // The right hand and barrel are built from the same numbers in actors.js.
  // Calculate in rig space first so simulation never needs a rendered frame.
  function enemyPose(e) {
    const scale = enemyScale(e),
      w = guns[e.gun ?? tactics[e.kind].gun],
      ready = e.kick ? 1 : ease(e.ready || 0),
      pitch = (e.pitch || 0) - (e.treating ? 0.83 : (1 - ready) * 0.43) + (e.kick || 0) * 0.62,
      c = Math.cos(pitch),
      s = Math.sin(pitch),
      reach = (w.length > 0.52 ? 0.402 : 0.608) - (1 - ready) * 0.1,
      grip = { x: 0.128, y: 1.365 + reach * s - (1 - ready) * 0.12, z: -reach * c };
    const z = grip.z + 0.108 * s - w.length * c,
      side = Math.cos(e.yaw),
      forward = Math.sin(e.yaw);
    const muzzle = {
      x: e.x + scale * (side * grip.x - forward * z),
      y: e.y + scale * (grip.y + 0.108 * c + w.length * s),
      z: e.z + scale * (forward * grip.x + side * z),
    };
    return { grip, muzzle, pitch, scale };
  }
  function lowerWeapon(e) {
    e.aiming = e.ready = 0;
    e.committed = false;
    e.mark = null;
  }
  // Cover is a reservation for one body. It has a sheltered point and,
  // where the footprint allows it, a clear point alongside an edge.
  function firingEdge(m, b, hide, target, e, clearance = 0.59) {
    if (b.w > 5 || b.d > 5) return null;
    for (const side of [e.side, -e.side]) {
      const edge = { x: b.x + side * (b.w * 0.5 + clearance), z: hide.z };
      if (!walk(m.blocks, edge.x, edge.z)) continue;
      const point = { ...edge, y: m.height(edge.z) + 1.365 * enemyScale(e) };
      if (trace(m.blocks, point, delta(point, target)).target) continue;
      const a = { x: hide.x, y: m.height(hide.z) + 0.58, z: hide.z };
      if (!trace(m.blocks, a, { x: edge.x - hide.x, y: 0, z: 0 }, 0.36).target) return edge;
    }
    return null;
  }
  function facePoint(e, target, dt) {
    const scale = enemyScale(e),
      dx = target.x - e.x,
      dz = target.z - e.z,
      range = Math.max(0.3, Math.hypot(dx, dz) / scale),
      dy = (target.y - e.y) / scale - 1.365,
      yaw = Math.atan2(dx, -dz) - Math.asin(0.128 / range),
      turn = tactics[e.kind].turn * dt,
      gap = Math.atan2(Math.sin(yaw - e.yaw), Math.cos(yaw - e.yaw));
    e.yaw += clamp(gap, -turn, turn);
    e.pitch = Math.atan2(dy, range) - Math.asin(0.108 / Math.hypot(range, dy));
    return Math.abs(gap) <= turn + 0.035;
  }
  function trackFeet(e, oldX, oldZ, dt) {
    e.vx = (e.x - oldX) / dt;
    e.vz = (e.z - oldZ) / dt;
    const speed = Math.hypot(e.vx, e.vz);
    e.stride += speed * dt * 2.4;
    e.moving = clamp(speed / 1.4, 0, 1);
  }
  // MP_SWEEP. Slab intersection extended from TEDDY_PROJECTILE_PHYSICS to x/y/z.
  // Delta is the entire displacement, so a thin pane cannot be skipped at low FPS.
  function segment(a, d, b, pad = 0) {
    let lo = 0,
      hi = 1;
    for (let k = 0; k < 3; k++) {
      const pos = k === 0 ? a.x : k === 1 ? a.y : a.z,
        delta = k === 0 ? d.x : k === 1 ? d.y : d.z;
      const h = (k === 0 ? b.w : k === 1 ? b.h : b.d) * 0.5 + pad,
        c = k === 0 ? b.x : k === 1 ? b.y + b.h * 0.5 : b.z;
      if (Math.abs(delta) < 1e-8) {
        if (Math.abs(pos - c) > h) return Infinity;
        continue;
      }
      let l = (c - h - pos) / delta,
        r = (c + h - pos) / delta;
      if (l > r) [l, r] = [r, l];
      lo = Math.max(lo, l);
      hi = Math.min(hi, r);
      if (lo > hi) return Infinity;
    }
    return lo;
  }
  const delta = (a, b) => ({ x: b.x - a.x, y: b.y - a.y, z: b.z - a.z });
  const ease = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
  const motion = {
    roll: 0.51,
    rise: 0.39,
    lift: 3.45,
    flight: (2 * 3.45) / 9.81,
    jump: Math.sqrt(2 * 9.81 * 0.8),
    diveSpeed: 8.3,
    steering: Math.PI / 18,
  };
  // Vertical velocity also reflects a clipped ascent and an early wall impact.
  function airPhase(p) {
    if (p.pose !== 'fly' && p.pose !== 'jump') return 1;
    // A hard stop during ascent changes vertical speed immediately. Let
    // the body fold over the remaining fall instead of snapping to prone.
    if (p.catchFlight) {
      const { phase, start, duration } = p.catchFlight;
      return phase + (1 - phase) * clamp((p.poseTime - start) / duration, 0, 1);
    }
    const lift = p.pose === 'jump' ? motion.jump : (p.vault?.lift ?? motion.lift);
    return clamp((1 - (p.vy ?? lift - 9.81 * p.poseTime) / lift) / 2, 0, 1);
  }
  function steerFlight(p, side, forward) {
    if (p.steerBlocked) return;
    // Project onto the transverse axis in the original camera frame. Current
    // yaw belongs to the sights, including while turning all the way around.
    const phase = airPhase(p),
      base = p.diveYaw - p.launchYaw,
      across = (side * Math.cos(base) - forward * Math.sin(base)) / Math.max(1, Math.hypot(side, forward)),
      intent = (Math.sign(across) * Math.max(0, Math.abs(across) - 0.15)) / 0.85,
      target = phase < 0.1 ? 0 : intent * motion.steering * ease((0.94 - phase) / 0.085),
      change = motion.steering / (0.08 * 120);
    p.steerAngle += clamp(target - p.steerAngle, -change, change);
    const speed = p.vault?.speed ?? motion.diveSpeed;
    p.vx = Math.sin(p.diveYaw + p.steerAngle) * speed;
    p.vz = -Math.cos(p.diveYaw + p.steerAngle) * speed;
  }
  function rollBlend(p) {
    const t = p.poseTime / motion.roll;
    return p.pose === 'roll' ? ease(Math.min(t, 1 - t) * 4.8) : 0;
  }
  function diveBlend(p) {
    switch (p.pose) {
      case 'fly':
        return ease(airPhase(p) / 0.34);
      case 'prone':
      case 'slide':
        return 1;
      case 'rise':
        return 1 - ease(p.poseTime / motion.rise);
      default:
        return 0;
    }
  }
  // MP_PLAYER_POSE. Joint coordinates in the aiming frame. ZXY is also the
  // rotation order of the chest in MP_RIG. No mesh or last drawn frame needed.
  function rotateJoint(x, y, z, rotation) {
    const a = Math.cos(rotation.y),
      b = Math.sin(rotation.y),
      c = Math.cos(rotation.x),
      s = Math.sin(rotation.x),
      u = Math.cos(rotation.z),
      v = Math.sin(rotation.z);
    const side = x * a + z * b,
      depth = z * a - x * b,
      up = y * c - depth * s;
    return { x: side * u - up * v, y: side * v + up * u, z: y * s + depth * c };
  }
  function worldPoint(p, local, yaw = p.yaw) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw);
    return { x: p.x + c * local.x - s * local.z, y: p.y + local.y, z: p.z + s * local.x + c * local.z };
  }
  function playerPose(p, guard = p.guard) {
    const flying = p.pose === 'fly',
      dive = diveBlend(p),
      roll = rollBlend(p),
      phase = airPhase(p),
      jump = p.pose === 'jump' ? Math.sin(Math.PI * phase) : 0,
      tuck = jump * ease(phase / 0.35) * (1 - ease((phase - 0.61) / 0.37)),
      push = jump * (1 - ease(phase / 0.36)),
      walk = p.pose === 'walk' ? p.moving || 0 : 0,
      duck = p.duck,
      stride = p.stride || 0,
      c = Math.cos(p.yaw),
      s = Math.sin(p.yaw),
      forward = (p.vx * s - p.vz * c) / 4.3,
      side = (p.vx * c + p.vz * s) / 4.3,
      angle = (p.diveYaw || 0) + (p.steerAngle || 0) + (p.twist || 0) - p.yaw,
      sx = Math.sin(angle),
      sz = -Math.cos(angle),
      settle = flying ? ease((phase - 0.65) / 0.35) : 1,
      load = ((p.land || 0) / 0.18) * (p.landImpact ?? 1),
      skid = p.skid || 0,
      back = p.landing === 2,
      flank = back ? 0 : p.landing || 0;
    // During the catch the leading shoulder rolls in. Back first, Martin
    // keeps the sights higher. A stopped slide has no residual drag.
    const catchLoad = (flying ? Math.sin(Math.PI * settle) : load) * dive,
      bank = flank * (0.55 + 0.18 * skid + 0.14 * catchLoad) + (back ? 0.31 : 0),
      high =
        (duck ? 0.335 : 0.923) +
        Math.sin(2 * stride) * walk * (duck ? 0.013 : 0.032) -
        0.42 * roll -
        (duck ? 0.04 : 0.205) * load -
        0.088 * tuck +
        0.09 * push,
      low =
        (0.643 + 0.045 * Math.sin(Math.PI * phase)) * (1 - settle) +
        (0.242 - (back ? 0.018 : 0.035) * load + 0.024 * skid) * settle,
      dx = guard?.x || 0,
      dz = guard?.z || 0,
      shiftX = c * dx + s * dz,
      shiftZ = c * dz - s * dx;
    const hip = {
      x: -0.15 * sx * dive + shiftX * 0.78,
      y: high + (low - high) * dive,
      z: (duck ? 0.196 : 0) - 0.15 * sz * dive + shiftZ * 0.78,
    };
    // Solve the lean from a unit vector. Adding pitch and bank independently
    // would lift the head on diagonals when the camera turns.
    const lean = dive * (1.105 + settle * (back ? 0.143 : 0.207) + 0.064 * catchLoad),
      horizontal = Math.sin(lean),
      pitch =
        (duck ? -0.69 : -0.1 - (p.sprint || 0) * 0.16) +
        (p.hurt || 0) * (duck ? 0.04 : 0.64) -
        0.76 * roll -
        0.304 * load -
        (0.173 + 0.118 * clamp(Math.hypot(p.vx, p.vz) / 7, 0, 1)) * tuck -
        (duck ? 0.028 : 0.07) * walk * forward;
    const rotation = {
      x: Math.asin(sz * horizontal) + pitch * (1 - dive),
      y:
        -0.12 +
        Math.sin(stride) * walk * 0.08 +
        0.36 * roll +
        bank * dive * settle -
        0.37 * (guard?.side || 0),
      z: -Math.atan2(sx * horizontal, Math.cos(lean)) - 0.11 * walk * side,
    };
    function joint(x, y, z) {
      const a = rotateJoint(x, y, z, rotation);
      return { x: a.x + hip.x, y: a.y + hip.y, z: a.z + hip.z };
    }
    const neck = joint(
      0.105 * roll,
      (duck ? 0.754 : 0.786) - 0.116 * roll,
      -0.022 * (1 - dive) - 0.124 * roll,
    );
    neck.x += shiftX * 0.22;
    neck.z += shiftZ * 0.22;
    neck.y = Math.max(0.24, neck.y - 0.046 * catchLoad);
    const shoulder = joint(0, 0.49, 0),
      centre = joint(0, 0.34, 0);
    const localHead = { ...neck },
      localShoulder = { ...shoulder };
    let pivot;
    if (p.pose === 'roll') {
      // The feet, hips and tucked head take turns supporting the roll.
      const spin = { x: -2 * Math.PI * ease(p.poseTime / motion.roll), y: 0, z: -0.28 * roll };
      const turn = (v) => rotateJoint(v.x, v.y - 0.55, v.z + 0.17, spin);
      const sole = { x: 0.14, y: 0.148 + 0.11 * roll, z: 0.22 * roll };
      pivot =
        0.006 -
        Math.min(
          turn(neck).y - 0.244,
          turn(hip).y - 0.18,
          turn(sole).y - 0.149 - 0.075 * roll,
          turn({ x: 0.126, y: (hip.y + sole.y) / 2, z: sole.z / 2 - 0.067 - 0.41 * roll }).y - 0.12,
        );
      for (const v of [neck, centre, shoulder]) {
        const a = turn(v);
        a.y += pivot;
        a.z -= 0.17;
        Object.assign(v, a);
      }
    }
    const yaw = p.pose === 'roll' ? p.diveYaw : p.yaw;
    return {
      hip,
      rotation,
      pivot,
      localHead,
      localShoulder,
      head: worldPoint(p, neck, yaw),
      chest: worldPoint(p, centre, yaw),
      shoulder: worldPoint(p, shoulder, yaw),
    };
  }
  function hitbox(o) {
    const tilt = diveBlend(o);
    let h = o.duck ? 1.15 : o.kind === 'B' ? 1.48 : o.kind === 'H' ? 2.05 : 1.86;
    h += (0.68 - h) * tilt;
    if (o.pose === 'fly') h += 0.39 * tilt * (1 - ease((airPhase(o) - 0.68) / 0.32));
    if (o.pose === 'roll') h -= 0.67 * rollBlend(o);
    if (o.pose === 'jump') h -= 0.11 * Math.sin(airPhase(o) * Math.PI);
    if (o.land) h -= (0.14 * o.land * (o.landImpact ?? 1)) / 0.18;
    return { x: o.x, y: o.y, z: o.z, w: 0.75 + tilt * 0.27, h, d: 0.75 + tilt * 0.27 };
  }
  // Broad body and cranial ellipsoid are independent candidates. In a
  // dive the whole head can be outside the movement footprint.
  function playerHit(q, d, p, blocks) {
    const body = hitbox(p),
      { head } = playerPose(p);
    if (p.duck || diveBlend(p)) body.h = Math.min(body.h, head.y - p.y + 0.015);
    let flat = segment(q, d, body, 0.035);
    if (flat < 1) {
      // The prone rectangle can protrude through a thin wall even before
      // this tick's projectile reaches it. Reject just that exposed corner.
      const at = { x: q.x + d.x * flat, y: q.y + d.y * flat, z: q.z + d.z * flat };
      if (trace(blocks, at, { x: p.x - at.x, y: 0, z: p.z - at.z }).target) flat = Infinity;
    }
    const x = (q.x - head.x) / 0.174,
      y = (q.y - head.y) / 0.204,
      z = (q.z - head.z) / 0.174,
      u = d.x / 0.174,
      v = d.y / 0.204,
      w = d.z / 0.174,
      a = u * u + v * v + w * w,
      b = x * u + y * v + z * w,
      c = x * x + y * y + z * z - 1;
    if (c <= 0) return 0;
    const disc = b * b - a * c;
    if (!a || disc < 0 || b >= 0) return flat;
    const t = (-b - Math.sqrt(disc)) / a;
    return t <= 1 ? Math.min(flat, t) : flat;
  }
  // MP_TABLE. The slab rotates about X. World bounds drive navigation,
  // inverse rotation gives projectiles the actual face, including the edge.
  function tablePose(b) {
    const angle = (ease(b.tip || 0) * Math.PI) / 2,
      sin = Math.sin(angle),
      cos = Math.cos(angle);
    const [, h, d] = Pain.sizes.table;
    return { sin, cos, angle, y: b.y + (sin * d) / 2, z: b.restZ + (sin * h) / 2 };
  }
  function tipTable(b) {
    const { sin, cos } = tablePose(b),
      [, h, d] = Pain.sizes.table;
    b.d = d * cos + 0.144 * sin;
    b.z = b.restZ - (h / 2 - 0.072) * sin;
    b.h = h * cos + d * sin;
  }
  function plateHit(a, v, b, pad) {
    const { sin, cos, y, z } = tablePose(b);
    const local = (x, y, z) => ({ x, y: y * cos - z * sin, z: y * sin + z * cos });
    return segment(
      local(a.x - b.x, a.y - y, a.z - z),
      local(v.x, v.y, v.z),
      { x: 0, y: 0.736, z: 0, w: b.w, h: 0.144, d: Pain.sizes.table[2] },
      pad,
    );
  }
  function trace(blocks, a, d, pad = 0, ignore = null) {
    let t = 1,
      target = null;
    for (const b of blocks) {
      if (b.gone || b === ignore) continue;
      const u = b.tip && b.kind === 'table' ? plateHit(a, d, b, pad) : segment(a, d, b, pad);
      if (u < t) {
        target = b;
        t = u;
      }
    }
    return { t, target };
  }
  // MP_BARREL. Test from the body to the shoulder, then along the selected
  // arm. A camera looking past cover cannot move the shot to its far side.
  function barrel(blocks, p, from, body = playerPose(p)) {
    const { shoulder } = body;
    let a = { x: p.x, y: shoulder.y, z: p.z };
    for (const end of [shoulder, from]) {
      const d = delta(a, end),
        hit = trace(blocks, a, d);
      if (hit.target) {
        const along = (t) => ({ x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t });
        const back = 0.038 / (Math.hypot(d.x, d.y, d.z) || 1);
        return { point: along(Math.max(0, hit.t - back)), blocked: along(hit.t) };
      }
      a = end;
    }
    return { point: from, blocked: null };
  }
  // Neutral grip before recoil. Also used when firing without a View.
  function playerGrip(p, side, pitch, body = playerPose(p)) {
    const w = guns[p.gun],
      dive = diveBlend(p),
      a = body.localShoulder;
    const fold = p.guard?.fold || 0,
      near = (p.guard?.side || 0) * side;
    const landing = p.pose === 'fly' ? ease((airPhase(p) - 0.65) / 0.35) : 1;
    const catchLoad =
      dive * (p.pose === 'fly' ? Math.sin(Math.PI * landing) : ((p.land || 0) / 0.18) * (p.landImpact ?? 1));
    const draw = 0.19 * fold + 0.1 * near + 0.08 * catchLoad;
    const reach = (w.length > 0.52 ? 0.402 : 0.608) + 0.08 * dive - draw;
    const grip = {
      x: a.x + (w.dual ? side * 0.29 : 0.128) - (p.guard?.side || 0) * 0.145,
      y: a.y + 0.044 + 0.045 * dive + reach * Math.sin(pitch),
      z: a.z - reach * Math.cos(pitch),
    };
    if (dive) grip.y = Math.max(0.16, grip.y);
    return grip;
  }
  function muzzlePoint(p, side, body) {
    const a = playerGrip(p, side, p.pitch, body),
      w = guns[p.gun],
      s = Math.sin(p.pitch),
      c = Math.cos(p.pitch);
    return worldPoint(p, { x: a.x, y: a.y + 0.108 * c + w.length * s, z: a.z + 0.108 * s - w.length * c });
  }
  const solid = (b) => !b.gone && !b.fixture && !b.overhead && b.h > 0.15 && b.parent === undefined;
  const inside = (b, x, z, r) =>
    solid(b) && Math.abs(x - b.x) < b.w * 0.5 + r && Math.abs(z - b.z) < b.d * 0.5 + r;
  const walk = (blocks, x, z, r = 0.39) => !blocks.some((b) => inside(b, x, z, r));
  // MP_FOOTING. The flow field still sees every solid from ground level.
  // A dive-only obstacle never becomes a general-purpose step. If a moving
  // blocker stops the player directly above it, keep his feet on the top
  // until he moves clear, including after loading a save in that position.
  const canStand = (b, p) =>
    b.support || (b.vault && b.id !== undefined && (b.id === p.vault?.id || b.id === p.bracedOn));
  const over = (b, x, z, r) => Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r;
  function support(m, p, x = p.x, z = p.z) {
    let floor = m.height(z);
    for (const b of m.blocks)
      if (canStand(b, p) && !b.gone && over(b, x, z, 0.39) && b.y + b.h <= p.y + 0.001)
        floor = Math.max(floor, b.y + b.h);
    return floor;
  }
  function ceiling(m, x, z) {
    let top = m.high + m.height(z);
    if (m.carriage && Math.abs(x) < 3 && z < -10.5 && z > -34) top = 3.1;
    for (const b of m.blocks) if (b.overhead && !b.gone && over(b, x, z, 0.39)) top = Math.min(top, b.y);
    return top;
  }
  function clearBody(m, p, x, z) {
    const feet = Math.max(p.y, m.height(z));
    return (
      feet + hitbox(p).h <= ceiling(m, x, z) + 0.0001 &&
      !m.blocks.some((b) => inside(b, x, z, 0.39) && !(canStand(b, p) && feet >= b.y + b.h - 0.001))
    );
  }
  // MP_VAULT. Only the launch can adjust the parabola. The normal sweep
  // still resolves every steering tick against the current solid geometry.
  function planVault(m, p) {
    if (Math.abs(p.y - m.height(p.z)) > 0.01 || !m.blocks.some((b) => b.vault && solid(b))) return;
    const dx = Math.sin(p.diveYaw),
      dz = -Math.cos(p.diveYaw);
    // Reserve the normal slide plus one integration tick before the next wall.
    const reach = motion.diveSpeed * motion.flight,
      runout = 1.08,
      length = reach + runout;
    const ray = { x: dx * length, y: 0, z: dz * length };
    let first,
      contact = Infinity,
      room = length;
    for (const b of m.blocks) {
      if (!solid(b)) continue;
      // Horizontal footprint sweep: the vertical clearance is checked below.
      const d = length * segment({ x: p.x, y: b.y, z: p.z }, ray, b, 0.39);
      if (d < contact) {
        room = Math.min(room, contact);
        contact = d;
        first = b;
      } else room = Math.min(room, d);
    }
    if (
      !first?.vault ||
      first.id === undefined ||
      first.h < 0.3 ||
      first.h > 0.75 ||
      first.motor ||
      first.style
    )
      return;
    const alongX = first.w < first.d;
    const normal = alongX ? dx : dz,
      depth = alongX ? first.w : first.d;
    const range = room - runout;
    if (Math.abs(normal) < 0.55 || depth > 0.95 || range < 4.6) return;
    const centre = (alongX ? first.x - p.x : first.z - p.z) / normal;
    // Exclude grazing an end, with enough slack for the last fixed step.
    const tangent = alongX ? dz : dx,
      width = alongX ? first.d : first.w;
    const miss = (alongX ? p.z - first.z : p.x - first.x) + centre * tangent;
    if (Math.abs(miss) + (depth / 2) * Math.abs(tangent / normal) > width / 2 - 0.05) return;
    const half = (depth / 2 + 0.48) / Math.abs(normal);
    const start = (centre - half) / range,
      end = (centre + half) / range;
    if (start < 0.16 || end > 0.84) return;
    // A level ballistic arc reaches height 4 H t (1 - t) at fraction t.
    // Set only enough lift to clear BOTH lips. Gravity stays unchanged.
    const required = first.y + first.h - p.y + 0.065;
    const apex = required / (4 * Math.min(start * (1 - start), end * (1 - end)));
    if (apex > 0.98 || required <= 0) return;
    const lift = Math.max(motion.lift, Math.sqrt(2 * 9.81 * apex));
    const speed = (range * 9.81) / (2 * lift);
    // Include the landing and room to get up. Samples are closer together
    // than the collision radius, so thin lintels are covered as well.
    const steps = Math.ceil(room / 0.12);
    for (let i = 0; i <= steps; i++) {
      const d = (room * i) / steps,
        x = p.x + dx * d,
        z = p.z + dz * d;
      const t = Math.min(1, d / range);
      const y = p.y + ((2 * lift * lift) / 9.81) * t * (1 - t);
      const h = t < 1 ? hitbox({ pose: 'fly', vy: motion.lift * (1 - 2 * t) }).h : 1.86;
      if (Math.abs(m.height(z) - p.y) > 0.03 || y + h + 0.04 > ceiling(m, x, z)) return;
    }
    return { id: first.id, start, end, lift, speed, amount: 0, crossed: false };
  }
  // MP_CONTACT. Leave space for a folded shoulder and head, sweeping only
  // the leading part of the pose. The root, navigation and headroom keep
  // their own profiles. The tip of a low obstacle can pass below the sweep.
  function contactTime(blocks, a, d, radius) {
    let t = 1;
    for (const b of blocks) {
      if (!solid(b) && !(b.overhead && !b.gone)) continue;
      const u = b.kind === 'table' && b.tip ? plateHit(a, d, b, radius) : segment(a, d, b, radius);
      t = Math.min(t, u);
    }
    return t;
  }
  function advanceShoulder(blocks, p, dx, dz) {
    const { head } = playerPose(p, null);
    // Curl the upper body before spending any of the normal momentum.
    const start = { x: p.x + (head.x - p.x) * 0.56, y: head.y, z: p.z + (head.z - p.z) * 0.56 };
    let flags = 0;
    for (const axis of ['x', 'z']) {
      const step = axis === 'x' ? dx : dz;
      if (!step) continue;
      const d = { x: 0, y: 0, z: 0 };
      d[axis] = step;
      const t = contactTime(blocks, start, d, 0.265);
      // A turn or an early hit can already have folded this shoulder.
      // fitPose handles that overlap without cancelling tangential motion.
      if (t > 0 && t < 1) flags |= axis === 'x' ? 1 : 2;
      else start[axis] += step;
    }
    return flags;
  }
  function fitPose(blocks, p, dt) {
    if (!diveBlend(p) && !p.duck) {
      delete p.guard;
      return;
    }
    const head = playerPose(p, null).head;
    const a = { x: p.x, y: head.y, z: p.z };
    const d = delta(a, head),
      reach = Math.hypot(d.x, d.z) || 1;
    const nx = d.x / reach,
      nz = d.z / reach;
    // The palm folds first, then the shoulder turns and the chin withdraws.
    // Re-evaluate from the centre even while stationary or turning in a corner.
    const extra = 0.24;
    const t = contactTime(blocks, a, { x: d.x + extra * nx, y: 0, z: d.z + extra * nz }, 0.27);
    const clear = t * (reach + extra),
      fold = ease((reach + extra - clear) / (extra + 0.12)),
      shift = Math.min(0, clear - reach),
      old = p.guard;
    const decay = Math.exp(-dt * 19);
    if (!fold && (!old || old.fold < 0.003)) {
      delete p.guard;
      return;
    }
    const strength = Math.max(fold, (old?.fold || 0) * decay);
    // Retraction is immediate. Only release is damped, in world space.
    const hold = Math.min(shift, ((old?.x || 0) * nx + (old?.z || 0) * nz) * decay);
    p.guard = {
      x: nx * hold,
      z: nz * hold,
      fold: strength,
      side: (nx * Math.cos(p.yaw) + nz * Math.sin(p.yaw)) * strength,
    };
  }
  function move(blocks, o, dx, dz, r = 0.39, map) {
    const free = map ? (x, z) => clearBody(map, o, x, z) : (x, z) => walk(blocks, x, z, r);
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.12) || 1;
    let flags = map && (o.pose === 'fly' || o.pose === 'slide') ? advanceShoulder(blocks, o, dx, dz) : 0;
    if (flags & 1) dx = 0;
    if (flags & 2) dz = 0;
    for (let i = 0; i < n; i++) {
      if (free(o.x + dx / n, o.z)) o.x += dx / n;
      else flags |= 1;
      if (free(o.x, o.z + dz / n)) o.z += dz / n;
      else flags |= 2;
    }
    return flags;
  }
  // MP_FLOW. One reverse breadth-first field per target cell, shared by pursuers.
  function navigation(m, goal) {
    const paths = m.blocks.filter((b) => !b.unlocked && !b.motor);
    const width = 2 * m.w + 1,
      n = (m.l + 3) * width,
      queue = [],
      next = new Int32Array(n).fill(-1);
    const cell = (x, z) => Math.round(x) + m.w + (1 - Math.round(z)) * width;
    const point = (i) => ({ x: (i % width) - m.w, z: 1 - Math.floor(i / width) });
    let x = Math.round(goal.x),
      z = Math.round(goal.z);
    if (!walk(paths, x, z))
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (walk(paths, x + a, z + b)) {
          x += a;
          z += b;
          break;
        }
    const start = cell(x, z);
    queue.push(start);
    next[start] = start;
    for (let j = 0; j < queue.length; j++) {
      const v = queue[j],
        p = point(v);
      for (const k of [v - 1, v + 1, v - width, v + width]) {
        if (k < 0 || k >= n || next[k] !== -1) continue;
        const q = point(k);
        if (
          Math.abs(q.x) >= m.w ||
          -q.z >= m.l ||
          !walk(paths, q.x, q.z) ||
          !walk(paths, (p.x + q.x) / 2, (p.z + q.z) / 2)
        )
          continue;
        next[k] = v;
        queue.push(k);
      }
    }
    return {
      point,
      cell,
      next,
      toward(o) {
        let best = next[cell(o.x, o.z)];
        if (best < 0) {
          let d = Infinity;
          for (const v of queue) {
            const q = point(v),
              l = dist(q, o);
            if (l < d) {
              best = v;
              d = l;
            }
          }
        }
        return best >= 0 ? point(best) : goal;
      },
    };
  }
  const vector = (yaw, pitch = 0) => ({
    x: Math.sin(yaw) * Math.cos(pitch),
    y: Math.sin(pitch),
    z: -Math.cos(yaw) * Math.cos(pitch),
  });
  const newStats = () => ({
    time: 0,
    kills: 0,
    shots: 0,
    hits: 0,
    dives: 0,
    jumps: 0,
    rolls: 0,
    manualSeconds: 0,
    air: 0,
    found: [],
    notes: [],
    links: [],
    best: 0,
  });
  // MP_WATCH. Each post has a task on its side of the next door.
  // The second point is the entrance, which the guard checks between jobs.
  // These references belong to the map. Only the actual guard pose is saved.
  const duties = {
    home: ['switchboard', 'bench'],
    garage: ['van', 'car'],
    diner: ['coldcase', 'box'],
    metro: ['seat', 'locker'],
    hotel: ['case', 'bar'],
    club: ['mixer', 'locker'],
    park: ['camera', 'van'],
    dream: ['fridge', 'ice'],
    depot: ['rack', 'belt'],
    office: ['desk', 'copier'],
    roof: ['conference', 'antenna'],
    hq: ['switch', 'table'],
  };
  function postFor(m, e, id) {
    const gate = m.doors[e.zone];
    if (e.crossfire) return gate;
    if (m.serviceBell && !e.zone && !id) return m.serviceBell;
    const kind = duties[m.theme][e.zone];
    let best = null;
    for (const b of m.blocks)
      if (b.kind === kind && !b.motor && (!best || dist(e, b) < dist(e, best))) best = b;
    return best || gate;
  }
  const locks = [[], [2], [2], [], [], [2], [], [1], [2], [1], [1], [2]];
  const clocks = {
    special: [0.14, 0.58, 0],
    dive: [0.16, 0.52, 0],
    manual: [0.3, 0.72, 22],
    normal: [1, 1, 0],
  };
  class Game {
    constructor(index, difficulty, emit = () => {}, run = {}, save = null) {
      this.map = build(index);
      // MP_SERVICE. Interaction only. The counter remains the sole collider
      // and keeps its existing block ID in all editions of a save.
      if (index === 2) {
        const host = this.map.blocks.find((b) => b.kind === 'counter');
        this.map.serviceBell = {
          kind: 'serviceBell',
          parent: host.id,
          x: host.x + 1.45,
          y: host.y + host.h,
          z: host.z + 0.22,
          w: 0.27,
          h: 0.19,
          d: 0.27,
        };
      }
      this.posts = this.map.enemies.map((e, i) => postFor(this.map, e, i));
      this.index = index;
      this.difficulty = difficulty;
      this.emit = emit;
      this.fxSeed = 0x08b451 + index;
      this.combatSeed = save?.state.combatSeed ?? Math.floor(Math.random() * 4294967296);
      const p = (this.p = {
        x: 0,
        y: 0,
        z: -1.56,
        vx: 0,
        vz: 0,
        vy: 0,
        land: 0,
        landImpact: 0,
        launchYaw: 0,
        steerAngle: 0,
        steerBlocked: false,
        brace: 0,
        yaw: 0,
        pitch: -0.105,
        pose: 'walk',
        poseTime: 0,
        duck: false,
        shoulder: 1,
        hp: 100,
        med: 3,
        energy: 100,
        gun: Math.min(10, index),
        reload: 0,
        cool: 0,
        kick: 0,
        hurt: 0,
        swap: 0,
        moving: 0,
        sprint: 0,
        stride: 0,
        ammo: guns.map((w) => [w.mag, w.mag * 4]),
        owned: [],
        focus: false,
        hand: 1,
        swing: 0,
        safe: 0,
        flash: 0,
      });
      this.gait = boardingStride();
      this.stats = structuredClone(run.stats || newStats());
      this.challenge = run.challenge || '';
      this.progress = {};
      this.fires = [];
      this.warp = 0;
      this.remainder = 0;
      this.cameraEnabled = false;
      this.clearInput();
      this.footage = null;
      this.timed = !!run.timed;
      this.phase = 0;
      this.doorTimers = [0, 0];
      this.elapsed = 0;
      this.sim = 0;
      this.scale = 1;
      this.trigger = -1;
      this.ending = 0;
      this.shots = [];
      this.effects = [];
      this.spares = [];
      this.marks = [];
      this.enemies = this.map.enemies.map((e, i) => {
        const [hp, speed, rate, dmg] = roles[e.kind];
        return {
          ...e,
          id: i,
          name: {
            '1/2': 'Kuno, der Abschlepper',
            '4/3': 'Frau Frost',
            '5/3': 'DJ Minus',
            '10/0': 'Direktor Rist',
            '11/4': 'Bruno, Leiter Küche',
          }[index + '/' + i],
          ambush: index === 1 && i === 2,
          courier: index === 3 && i === 0,
          gun: tactics[e.kind].gun,
          ready: 0,
          aiming: 0,
          committed: false,
          mark: null,
          treating: 0,
          pitch: 0,
          vx: 0,
          vz: 0,
          hp,
          max: hp,
          speed,
          rate,
          dmg,
          y: this.map.height(e.z),
          yaw: Math.PI,
          hot: false,
          wait: 1 + i * 0.17,
          think: 0,
          hurt: 0,
          kick: 0,
          heal: 3,
          dead: 0,
          stride: 0,
          moving: 0,
          side: i % 2 ? 1 : -1,
        };
      });
      if (save) this.restore(structuredClone(save.state));
      this.stats = { ...newStats(), ...this.stats };
      for (const key of ['notes', 'found', 'links'])
        if (!Array.isArray(this.stats[key])) this.stats[key] = [];
      p.ammo = guns.map((w) => {
        const a = p.ammo?.[w.id];
        return Array.isArray(a) && a.length === 2 && a.every(Number.isFinite) ? a : [w.mag, w.mag * 4];
      });
      const owned = new Set([...p.owned, ...guns.filter((w) => w.chapter <= index).map((w) => w.id)]);
      for (const [id, test] of rewards) if (test(this.stats)) owned.add(id);
      p.owned = [...owned].filter((id) => guns[id]);
      if (this.challenge === 'twins') p.owned = [0, 1];
      if (!p.owned.includes(p.gun)) p.gun = p.owned[0];
      if (this.stats.found.includes(index)) this.map.items[3].gone = true;
      if (this.challenge === 'dry') p.med = 0;
      this.syncScenery();
      if (save) {
        // A stepped wall can strand an old, non-overlapping position on the
        // locked side. Restrict migration to the region reached from spawn.
        const reachable = save.state.edition === 4 ? null : navigation(this.map, { x: 0, z: -1 });
        for (const body of [p, ...this.enemies]) {
          const m = this.map,
            r = body === p ? 0.39 : 0.36;
          const needsPath = reachable && (body === p || body.zone < this.phase);
          const connected = (x, z) => !needsPath || reachable.next[reachable.cell(x, z)] >= 0;
          const free = body === p ? clearBody(m, p, p.x, p.z) : walk(m.blocks, body.x, body.z, r);
          if (body.hp <= 0 || (free && connected(body.x, body.z))) continue;
          // Find the closest free point if a newly added prop overlaps an old save.
          let best = Infinity,
            clear;
          for (let x = -m.w + 1; x < m.w; x++)
            for (let z = -m.l + 1; z <= 1; z++) {
              if (body === p && ((this.phase < 2 && z <= -m.b) || (!this.phase && z <= -m.a))) continue;
              const d = Math.hypot(x - body.x, z - body.z);
              if (d < best && connected(x, z) && walk(m.blocks, x, z, r)) {
                best = d;
                clear = { x, z, y: m.height(z) };
              }
            }
          if (clear) {
            Object.assign(body, clear);
            if (body === p) {
              Object.assign(p, { pose: 'walk', poseTime: 0, vx: 0, vy: 0, vz: 0, safe: 0 });
              delete p.vault;
              delete p.catchFlight;
              delete p.guard;
              delete p.bracedOn;
            }
          }
        }
      }
      if (save && !p.guard) fitPose(this.map.blocks, p, 0);
      this.initialStats = save?.state.initialStats || structuredClone(this.stats);
    }
    restore(state) {
      const m = this.map;
      for (const key of [
        'stats',
        'phase',
        'timed',
        'elapsed',
        'sim',
        'trigger',
        'shots',
        'marks',
        'doorTimers',
        'progress',
        'fires',
        'warp',
        'challenge',
        'remainder',
      ])
        if (state[key] !== undefined) this[key] = state[key];
      Object.assign(this.p, state.p);
      if (this.p.pose === 'fly' && !Number.isFinite(state.p.launchYaw)) {
        const p = this.p;
        p.launchYaw = p.yaw;
        p.diveYaw ??= Math.atan2(p.vx, -p.vz);
        // An old save can be sliding along a wall with one component already lost.
        p.steerBlocked = Math.hypot(p.vx, p.vz) < motion.diveSpeed - 0.01;
      }
      state.enemies.forEach((e, i) => {
        const target = this.enemies[i];
        if (!target) return;
        Object.assign(target, e);
        if (state.edition !== 4) target.cover = null;
      });
      if (state.edition !== 4) {
        if (this.p.pose === 'fly') this.p.vy = 3.45 - 9.81 * this.p.poseTime;
        if (this.p.pose === 'roll') this.p.safe = Math.max(0, 0.21 - this.p.poseTime);
      }
      state.blocks.forEach((v, i) => {
        const b = m.blocks[i];
        if (!b || (b.trainZ !== undefined && !state.edition)) return;
        // Keep the new building, mount and doorway coordinates when loading
        // older editions. Only objects that could actually move keep a pose.
        if (state.edition === 4) {
          // An intact loose prop belongs on its original support, even in a
          // save from before MP_SURFACES. Fallen props keep their trajectory.
          // Static architecture also keeps the current ceiling, sill and
          // pillar positions. Restore broken windows and all damage flags.
          if (
            ['wall', 'pillar', 'window'].includes(b.kind) ||
            (b.reattached && v.fall === undefined && !v.gone)
          ) {
            const { x, y, z, h, ...flags } = v;
            Object.assign(b, flags);
          } else Object.assign(b, v);
        } else {
          const { x, y, z, h, ...flags } = v;
          Object.assign(b, flags);
          if (b.tip) b.h = h;
          if (
            ['box', 'tyre', 'bin'].includes(b.kind) &&
            walk(
              m.blocks.filter((o) => o !== b),
              x,
              z,
              Math.max(b.w, b.d) / 2,
            )
          )
            Object.assign(b, { x, z, y: m.height(z) });
          if (b.fall !== undefined && b.parent !== undefined) b.y = y ?? m.height(b.z);
          if (b === m.getaway && Number.isFinite(x)) b.x = clamp(x, -7.13, 10.1);
        }
      });
      for (const b of m.blocks) if (b.tip && b.kind === 'table') tipTable(b);
      m.doors.forEach((b, i) => (b.unlocked = i < this.phase && !this.arriving));
      if (!state.edition) {
        // Historical saves have neither case notes nor moving fixtures.
        this.stats.notes = Array.from({ length: this.phase }, (_, i) => this.index + '.' + i);
        this.stats.links = [];
        if (this.phase) {
          this.progress.trainAt = this.sim - 4;
          this.progress.legacy = true;
        }
        if (this.phase === 2) this.progress.chased = true;
        if (this.stats.found.includes(this.index)) this.stats.notes.push(this.index + '.3');
        if (this.phase && this.index === 3) this.progress.gapOpen = true;
        if (this.index === 0 && this.enemies[0].z > -24) {
          // Old flats had a guard in the bedroom, keep the bedroom safe.
          Object.assign(this.enemies[0], { x: -5, z: -26 });
        }
        this.p.y = m.height(this.p.z);
        for (const e of this.enemies) e.y = m.height(e.z);
      }
    }
    snapshot() {
      const { index, difficulty, p, stats, timed, phase, elapsed, sim, trigger, enemies, shots, marks } =
        this;
      const blocks = this.map.blocks.map(
        ({ hp, gone, x, y, z, tip, fall, driftX, driftZ, leak, broken, on, alarm, used, h, aperture }) => ({
          aperture,
          hp,
          gone,
          x,
          y,
          z,
          tip,
          fall,
          driftX,
          driftZ,
          leak,
          broken,
          on,
          alarm,
          used,
          h,
        }),
      );
      return JSON.parse(
        JSON.stringify({
          version: 1,
          index,
          difficulty,
          date: Date.now(),
          state: {
            edition: 4,
            combatSeed: this.combatSeed,
            progress: this.progress,
            fires: this.fires,
            warp: this.warp,
            challenge: this.challenge,
            initialStats: this.initialStats,
            remainder: this.remainder,
            p,
            stats,
            timed,
            phase,
            elapsed,
            sim,
            trigger,
            enemies,
            shots,
            marks,
            blocks,
            doorTimers: this.doorTimers,
          },
        }),
      );
    }
    get active() {
      if (this.ending || (this.index === 0 && this.phase < 2) || this.arriving) return [];
      return this.enemies.filter((e) => e.hp > 0 && e.zone < this.phase);
    }
    get arriving() {
      return this.index === 3 && this.phase > 0 && this.sim - this.progress.trainAt < 2.6;
    }
    has(n) {
      return this.stats.notes.includes(this.index + '.' + n);
    }
    get linked() {
      return this.stats.links.includes(this.index);
    }
    collect(n) {
      if (this.has(n)) return;
      const key = this.index + '.' + n;
      this.stats.notes.push(key);
      this.emit('evidence', key);
      this.p.energy = Math.min(100, this.p.energy + 12);
    }
    reward() {
      if (this.challenge === 'twins') return;
      for (const [id, test] of rewards)
        if (test(this.stats) && !this.p.owned.includes(id)) {
          this.p.owned.push(id);
          this.equip(id);
          this.emit('hint', 'Geheimwaffe · ' + guns[id].name);
        }
    }
    compare(a, b) {
      const lead = chapters[this.index].lead;
      if (
        this.linked ||
        a === b ||
        !this.has(a) ||
        !this.has(b) ||
        ![a, b].includes(4) ||
        ![a, b].includes(lead.pair)
      )
        return false;
      this.stats.links.push(this.index);
      if (this.map.shutter) {
        this.map.shutter.gone = true;
        this.progress.escape = 0;
      }
      this.pathsChanged();
      this.syncScenery();
      this.emit('link', this.index);
      if (this.map.serviceBell) this.emit('line', chapters[this.index].diner.yard);
      this.p.energy = 100;
      this.emit('sound', 'keys');
      if (this.index === 11)
        for (const e of this.active)
          if (e.kind === 'B') {
            e.hp = 0;
            e.offline = true;
            e.kick = 0;
            lowerWeapon(e);
            this.burst({ ...e, y: e.y + 1 }, 'spark', 14);
            this.emit('sound', 'shutdown');
          }
      if (this.index === 8) this.clearFreightLane();
      if (this.index === 10 && this.progress.waiting) {
        this.progress.sendDuration = 1;
        this.progress.waiting = Math.min(this.progress.waiting, 1);
      }
      this.reward();
      this.emit('checkpoint');
      return true;
    }
    // MP_LOCAL_RISK. Don't make Martin hunt a forgotten guard two rooms back.
    // Test from eye to body, so closed partitions and full cover count.
    threatsAt(target) {
      const p = this.p;
      if (this.linked || dist(p, target) > 4.5) return 0;
      const body = playerPose(p).chest;
      let n = 0;
      for (const e of this.active) {
        if (!e.hot || e.clearing || dist(e, p) > 11) continue;
        const eye = { x: e.x, y: e.y + 1.365 * enemyScale(e), z: e.z };
        if (!trace(this.map.blocks, eye, delta(eye, body)).target) n++;
      }
      return n;
    }
    get threats() {
      return locks[this.index].includes(this.phase) ? this.threatsAt(this.map.items[this.phase]) : 0;
    }
    get blocked() {
      return this.threats > 0;
    }
    // The existing bass accent and the booth lights share this downbeat.
    get clubBeat() {
      return 1 + ((Math.floor((this.sim + 0.25) / 0.4) + 3) % 4);
    }
    get sendProgress() {
      if (this.index !== 10) return 0;
      if (this.ending) return 1;
      const f = this.progress;
      return f.waiting ? clamp(1 - f.waiting / (f.sendDuration || (this.linked ? 1 : 3)), 0, 1) : 0;
    }
    get required() {
      const f = this.progress;
      if (this.phase === 1 && !f.legacy) {
        if (this.index === 0 && !this.has(4) && !this.has(5)) return 4;
        if (this.index === 2 && !this.has(4)) return 4;
        if (this.index === 6 && !this.has(4)) return 4;
      }
      return this.phase;
    }
    get target() {
      const m = this.map;
      if (this.arriving) return m.doors[0];
      if (this.index === 3 && this.phase === 1 && !this.progress.chased)
        return this.linked
          ? this.p.x > 3
            ? { x: 4, z: -22 }
            : m.carriage.early
          : this.progress.gapOpen
            ? { x: 0, z: -26 }
            : m.carriage.gap;
      if (m.event === 'lift' && this.phase === 1 && !this.linked) return m.doors[1];
      return m.items[this.required];
    }
    get objective() {
      const c = chapters[this.index],
        f = this.progress;
      if (this.ending) return 'Spur gesichert';
      if (this.arriving) return 'Zug fährt ein · hinter der Glastür warten';
      if (this.index === 3 && this.phase === 1 && !f.chased)
        return this.linked
          ? this.p.x > 3
            ? 'Perron Nord · zur Abfahrtsperre'
            : 'Expressausstieg rechts · weiter am Perron'
          : this.enemies[0].hp > 0
            ? 'Dem Kurier durch den Wagen folgen'
            : 'Durch den Wagen zur hinteren Tür';
      if (this.index === 10 && this.phase === 2 && !f.waiting)
        return 'Antenne · Mittelsteg oder links hinter die Lüfter';
      if (this.index === 0 && this.required === 4) return 'Ted befragen oder Wachsspur sichern';
      if (this.index === 6 && this.required === 4)
        return f.observed ? 'Standbild an der Kamera sichern' : 'Überwachungskamera beobachten';
      if (this.index === 6 && this.phase === 2 && !this.linked)
        return f.escape > 0
          ? 'Flucht zur Reifenspur · Tor schliesst in ' + Math.ceil(f.escape) + ' s'
          : 'Tor zu · seitlich ausweichen oder Spuren verbinden';
      if (f.waiting)
        return this.index === 10
          ? 'Sende Beweise · ' + Math.floor(this.sendProgress * 100) + ' % · oben in Deckung bleiben'
          : 'Kanal trennen · Schlag ' + this.clubBeat + ' / 4';
      const threats = this.threats;
      if (threats && this.index === 9) return 'Lift unter Beschuss · Treppe oder Laras Mail vergleichen';
      if (threats) return threats + ' Gegner in Sicht · Deckung suchen oder Spuren verbinden';
      if (this.index === 9 && this.phase === 1)
        return this.linked
          ? 'Konferenzetage · Lift freigegeben oder Treppe'
          : 'Zur Konferenzetage · Treppe oder Lift';
      if (this.index === 8 && this.phase === 2 && this.linked)
        return 'Liefergang frei · Kassenbuch beim Zoll';
      if (this.index === 2 && this.phase === 1 && this.has(4))
        return 'Zweitbon bei der Abrechnung im Büro prüfen';
      return c.cards[this.required];
    }
    get nearest() {
      const p = this.p,
        m = this.map;
      const options = m.items.filter((b) => b.clue === this.phase || (b.clue >= 3 && !this.has(b.clue)));
      const bell = m.serviceBell;
      if (
        bell &&
        this.phase === 1 &&
        this.progress.bellAt === undefined &&
        !m.blocks[bell.parent].gone &&
        this.enemies[1].hp > 0 &&
        !this.enemies[1].hot &&
        !this.enemies[0].hot &&
        dist(p, bell) < 1.75
      )
        options.push(bell);
      if (m.roomDoor && !m.roomDoor.gone) options.push(m.roomDoor);
      if (this.phase === 2 && m.elevator) options.push(m.elevator);
      if (this.phase === 2 && m.event === 'lift') options.push(m.items[1]);
      for (const b of m.blocks) {
        if (
          (b.kind === 'radio' && (b.clue === undefined || this.has(b.clue))) ||
          (b.kind === 'vending' && !b.used) ||
          (b.kind === 'gate' && b.unlocked && !b.gone)
        )
          options.push(b);
      }
      const range = (b) =>
        Math.hypot(
          Math.max(0, Math.abs(b.x - p.x) - b.w * 0.5),
          Math.max(0, Math.abs(b.z - p.z) - b.d * 0.5),
        );
      return options
        .filter(
          (b) =>
            !b.gone &&
            range(b) < 1.95 &&
            !trace(
              m.blocks,
              { x: p.x, y: p.y + 1.15, z: p.z },
              { x: b.x - p.x, y: b.y + Math.min(1.2, b.h * 0.7) - p.y - 1.15, z: b.z - p.z },
              0,
              b,
            ).target,
        )
        .sort((a, b) => range(a) - range(b))[0];
    }
    actionName(b) {
      if (b.kind === 'lift') return this.phase === 2 ? 'Aufzug nehmen' : 'Aufzug rufen';
      if (b.kind === 'mixer') return this.linked ? 'Funkkanal trennen' : 'Auf Schlag vier schalten';
      if (b.kind === 'vending') return 'Espresso ziehen';
      if (b.kind === 'radio' && (b.clue === undefined || this.has(b.clue)))
        return b.on ? 'Radio ausschalten' : 'Radio einschalten';
      if (b.kind === 'serviceBell') return 'Glocke · Läufer ablenken';
      if (b.kind === 'room') return 'Zimmertür öffnen';
      if (b.kind === 'gate') return 'Tür öffnen';
      return chapters[this.index].cards[b.clue];
    }
    say(i) {
      this.emit('line', chapters[this.index].lines[i]);
    }
    use() {
      const b = this.nearest,
        p = this.p,
        m = this.map,
        f = this.progress;
      if (this.ending || f.waiting) return;
      if (!b) return this.emit('hint', this.objective);
      if (b.kind === 'serviceBell') {
        f.bellAt = this.sim;
        this.emit('sound', 'serviceBell', panTo(p, b));
        this.emit('hint', 'Schritte zur Ausgabe · rechts wird Platz');
        this.emit('checkpoint');
        return;
      }
      if (b.kind === 'room') {
        b.gone = true;
        this.pathsChanged();
        this.emit('sound', 'hinge');
        this.noise(8, b);
        return;
      }
      if (b.kind === 'gate') return this.openDoor(m.doors.indexOf(b));
      if (b.kind === 'lift' && this.phase === 2) {
        if (m.elevator && !this.linked)
          return this.emit('hint', 'Schlüsselbrett und Gästebuch in der Akte vergleichen');
        if (m.event === 'lift' && this.threatsAt(b))
          return this.emit('hint', 'Lift unter Beschuss · Treppe oder Laras Mail vergleichen');
        const z = m.elevator ? -46.85 : -m.b - 6.65,
          x = m.elevator ? 1.16 : m.h;
        if (walk(m.blocks, x, z)) {
          Object.assign(p, { x, z, y: m.height(z), vx: 0, vz: 0, vy: 0, safe: 0.55 });
          this.buffer = null;
          this.pose('walk');
          this.emit('sound', 'bell');
          this.emit('hint', m.elevator ? 'Edelweiss · Dachterrasse' : 'Revision · Konferenzetage');
          return;
        }
      }
      if (b.kind === 'vending') {
        b.used = true;
        if (this.challenge === 'dry') {
          p.energy = 100;
          this.emit('sound', 'cup');
          return this.emit('hint', 'Schwarzer Kaffee · Zeitlupe aufgefüllt');
        }
        p.med++;
        this.emit('sound', 'cup');
        this.emit('hint', 'Doppelter Espresso · +1');
        return;
      }
      if (b.kind === 'radio') {
        b.on = !b.on;
        this.emit('sound', 'switch');
        if (b.on) this.noise(19, b);
        if (b.clue === undefined || this.has(b.clue)) return;
      }
      if (b.clue >= 3) {
        if (b.clue === 4 && m.event === 'belt' && this.phase < 2)
          return this.emit('hint', 'Zuerst das Förderband starten');
        if (b.clue === 4 && m.event === 'van' && !f.observed)
          return this.emit('hint', 'Kamera zwei Sekunden im Blick halten');
        this.collect(b.clue);
        if (b.clue === 3) {
          this.stats.found.push(this.index);
          b.gone = true;
          this.say(6);
          this.emit('secret', this.index);
          if (this.challenge !== 'dry') p.med++;
          this.emit(
            'hint',
            'Geheimnis · ' + chapters[this.index].secret + (this.challenge === 'dry' ? '' : '   +1 ✚'),
          );
        } else {
          this.emit('line', chapters[this.index].notes[b.clue]);
          this.emit('sound', b.kind === 'ted' ? 'mrr' : b.kind === 'pc' ? 'keys' : 'paper');
          this.emit('hint', 'Neue Spur · in der Fallakte vergleichen');
        }
        this.reward();
        this.emit('checkpoint');
        return;
      }
      if (
        this.blocked ||
        this.required !== this.phase ||
        this.arriving ||
        (this.index === 3 && this.phase === 1 && !f.chased)
      )
        return this.emit('hint', this.objective);
      if (this.index === 10 && this.phase === 2) {
        f.waiting = f.sendDuration = this.linked ? 1 : 3;
        this.emit('sound', 'relay');
        this.emit('hint', 'Verbindung steht · hinter den Lüftern in Deckung gehen');
        return;
      }
      if (this.index === 5 && this.phase === 1 && !this.linked && this.clubBeat !== 4) {
        // Arm once. Release on the next bass accent, even in slow motion.
        f.waiting = 1.6 - ((this.sim + 0.25) % 1.6);
        this.emit('sound', 'relay');
        this.emit('hint', 'Am Mischpult bleiben · Funk auf Schlag vier');
        return;
      }
      if (m.event === 'lift' && this.phase === 1) f.officeRoute = 'lift';
      this.advance();
    }
    advance() {
      const p = this.p,
        m = this.map;
      if (!this.phase && (this.index === 0 || this.index === 9)) this.progress.examinedAt = this.sim;
      this.collect(this.phase);
      if (m.serviceBell) {
        if (this.phase === 0) this.progress.cookAt = this.sim;
        if (this.phase === 1) this.progress.printAt = this.sim;
      }
      const replies = chapters[this.index].diner;
      if (replies && this.phase === 0 && this.has(4)) this.emit('line', replies.ordered);
      else if (replies && this.phase === 1 && !this.has(4)) this.emit('line', replies.single);
      else if (m.event === 'lift' && this.phase === 1 && this.progress.officeRoute === 'stairs')
        this.emit('line', chapters[this.index].stairs);
      else this.say(3 + this.phase);
      if (Pain.recordings[this.index] === this.phase) this.emit('message', this.index);
      const used = m.items[this.phase];
      if (used.kind === 'mixer') this.emit('sound', 'channel');
      else if (used.kind === 'lift' && this.progress.officeRoute === 'stairs') this.emit('sound', 'latch');
      else if (used.style) this.doorSound(used);
      else if (used.kind === 'phone') this.emit('sound', 'bell');
      else if (m.serviceBell && used.kind === 'till') {
        this.emit('sound', 'receipt', panTo(p, used));
        if (this.has(4)) this.emit('hint', 'Bon 441 · Grill und Kasse in der Fallakte vergleichen');
      } else if (used.kind === 'track') this.emit('sound', 'paper');
      else this.emit('sound', 'switch');
      if (this.phase === 2) {
        this.ending = 0.001;
        this.footage = null;
        return;
      }
      this.phase++;
      if (this.phase === 2) {
        this.trigger = this.sim;
        if (this.challenge !== 'dry') {
          p.hp = Math.min(100, p.hp + 26);
          p.med++;
        }
        p.ammo[p.gun][1] += guns[p.gun].mag * 2;
        this.emit('event', m.event);
        if (m.balcony) m.balcony.gone = true;
        if (m.shutter) {
          this.progress.escape = this.linked ? 0 : 12;
          // The second van follows the upper lane to the loading bay.
          this.progress.departure = this.sim;
        }
        if (m.event === 'dream') {
          this.progress.freezeAt = this.sim;
          this.emit('sound', 'frost');
        }
      }
      if (this.index === 3 && this.phase === 1) {
        this.progress.trainAt = this.sim;
        this.emit('sound', 'pass');
      } else this.openDoor(this.phase - 1);
      this.emit('checkpoint');
    }
    pathsChanged() {
      this.nav = this.searchField = null;
      this.routes?.clear();
      for (const e of this.enemies) e.cover = null;
    }
    route(goal) {
      this.routes ??= new Map();
      const key = goal.x + '/' + goal.z;
      if (!this.routes.has(key)) this.routes.set(key, navigation(this.map, goal));
      return this.routes.get(key);
    }
    openDoor(i) {
      this.map.doors[i].unlocked = true;
      this.map.doors[i].gone = true;
      this.doorTimers[i] = 3.8;
      this.pathsChanged();
      this.doorSound(this.map.doors[i]);
    }
    doorSound(b) {
      const cue = {
        roller: 'roller',
        splinter: 'hinge',
        room: 'hinge',
        oak: 'hinge',
        velvet: 'hinge',
        swing: 'swing',
        fire: 'latch',
        ice: 'frost',
        cold: 'frost',
        vault: 'latch',
        lift: 'lift',
      }[b.style];
      this.emit('sound', cue || 'slide');
    }
    // Door travel uses simulated time, including slow motion, reloads and
    // the last seconds before the next chapter.
    animateDoors(dt) {
      for (const d of this.map.passages) {
        const active =
          d.gone ||
          (d === this.map.items[2] && this.ending) ||
          (d.kind === 'vault' && this.phase === 2) ||
          (d.kind === 'lift' &&
            this.phase === 2 &&
            (!this.map.elevator || this.linked) &&
            dist(d, this.p) < 2.35);
        const speed = d.style === 'roller' ? 1.38 : d.style === 'vault' ? 1.65 : 3.48;
        d.aperture = clamp(d.aperture + (active ? 1 : -1) * dt * speed, 0, 1);
      }
    }
    // MP_AUTODOOR. Once unlocked, the sensor admits the player and pursuing
    // guards from either side, never closing across a body or an ongoing dive.
    sensors(dt) {
      // A stair approach is an independent route, even under fire. The
      // lift panel stays out of this trigger on the other side of the lobby.
      if (this.map.event === 'lift' && this.phase === 1) {
        const door = this.map.doors[1];
        if (Math.abs(this.p.x - door.x) < door.w / 2 + 0.4 && Math.abs(this.p.z - door.z) < 2.15) {
          this.progress.officeRoute = 'stairs';
          this.advance();
        }
      }
      for (let i = 0; i < this.phase; i++) {
        if (i === 0 && this.arriving) continue;
        const door = this.map.doors[i];
        const near = (o) =>
          Math.abs(o.z - door.z) < (door.style === 'roller' ? 4.5 : 2.85) &&
          Math.abs(o.x - door.x) < door.w / 2 + 1.15;
        if (near(this.p) || this.enemies.some((e) => e.hp > 0 && e.zone < this.phase && near(e))) {
          if (!door.gone) this.openDoor(i);
          this.doorTimers[i] = 2;
        } else if (door.gone && (this.doorTimers[i] -= dt) <= 0) {
          door.gone = false;
          if (dist(this.p, door) < 9) this.emit('sound', 'clunk');
          this.pathsChanged();
        }
      }
    }
    equip(id) {
      const p = this.p;
      if (!p.owned.includes(id) || id === p.gun) return;
      p.gun = id;
      p.focus = false;
      p.swing = p.flash = 0;
      p.swap = 0.32;
      p.reload = 0;
      this.emit('switch', id);
      this.emit('sound', 'switch');
    }
    cycle(dir) {
      const a = this.p.owned;
      this.equip(a[(a.indexOf(this.p.gun) + dir + a.length) % a.length]);
    }
    reload() {
      const p = this.p,
        a = p.ammo[p.gun],
        w = guns[p.gun];
      if (!p.reload && a[1] > 0 && a[0] < w.mag) {
        if (w.id === 24 && !this.progress.dianaLoad) {
          this.progress.dianaLoad = true;
          this.emit('line', 'Diana|Noch ein Magazin? Martin, du wolltest nur kurz etwas essen.');
        }
        p.reload = w.load;
        this.emit('sound', 'clunk');
      }
    }
    heal() {
      const p = this.p;
      if (this.challenge === 'dry') return this.emit('hint', 'Schwarzer Kaffee · keine Heilung');
      // Reserve only missing HP. Repeated taps cannot spend coffee on overhealing.
      const pending = p.healing || 0;
      if (p.med && p.hp + pending < 100 - 1e-6) {
        p.healing = Math.min(100 - p.hp, pending + 54);
        p.med--;
        this.emit('sound', 'cup');
      }
    }
    clearInput() {
      this.landingInput = null;
      this.heldFire = this.timeSwitch = this.manual = this.slowLock = false;
      this.shotBuffer = 0;
      this.buffer = null;
      this.clock = 'normal';
      this.scale = 1;
    }
    toggleTime() {
      if (this.p.energy > 0 && !this.ending) this.timeSwitch = !this.timeSwitch;
    }
    // MP_DIVE. The velocity is in world space. Camera and arms remain independent.
    dive(side, forward, roll = false) {
      const p = this.p;
      if (this.ending) return;
      this.footage = null;
      if (!roll && (p.pose === 'prone' || p.pose === 'slide')) {
        this.pose('rise');
        return;
      }
      if (p.pose === 'jump') {
        this.buffer = { action: roll ? 'roll' : 'dive', side, forward, left: 0.1 };
        return;
      }
      if (p.pose !== 'walk') return;
      if (Math.hypot(side, forward) < 0.15) {
        side = 0;
        forward = 1;
      }
      const angle = p.yaw + Math.atan2(side, forward);
      p.vx = Math.sin(angle) * (roll ? 6.4 : motion.diveSpeed);
      p.vz = -Math.cos(angle) * (roll ? 6.4 : motion.diveSpeed);
      p.diveYaw = angle;
      p.launchYaw = p.yaw;
      p.steerAngle = 0;
      p.steerBlocked = false;
      p.twist = p.skid = p.slideDistance = 0;
      delete p.guard;
      this.landingInput = null;
      p.duck = false;
      p.focus = false;
      p.sprint = 0;
      p.landing = Math.abs(side) > Math.abs(forward) ? Math.sign(side) : forward < 0 ? 2 : 0;
      p.land = 0;
      p.vy = roll ? 0 : motion.lift;
      if (roll) {
        p.safe = Math.max(p.safe, 0.21);
        this.stats.rolls++;
        this.shotBuffer = 0;
      }
      this.pose(roll ? 'roll' : 'fly');
      if (!roll) {
        this.stats.dives++;
        const vault = planVault(this.map, p);
        if (vault) {
          p.vault = vault;
          p.vy = vault.lift;
          p.vx = Math.sin(angle) * vault.speed;
          p.vz = -Math.cos(angle) * vault.speed;
        }
      }
      this.emit('sound', roll ? 'cloth' : 'takeoff');
    }
    jump() {
      const p = this.p;
      if (this.ending) return;
      this.footage = null;
      if (p.pose === 'jump') {
        this.buffer = { action: 'jump', left: 0.1 };
        return;
      }
      if (p.pose !== 'walk') return;
      p.duck = false;
      p.land = 0;
      p.vy = motion.jump;
      this.pose('jump');
      this.stats.jumps++;
      this.emit('sound', 'push');
    }
    land(dive) {
      const p = this.p;
      p.landImpact = clamp(-p.vy / 4 + (dive ? 0.12 : 0), 0.22, 1);
      p.vy = 0;
      delete p.catchFlight;
      if (p.vault) {
        if (p.y > this.map.height(p.z) + 0.01) p.bracedOn = p.vault.id;
        delete p.vault;
      }
      this.pose(dive ? 'slide' : 'walk');
      p.land = 0.18;
      const finish = this.map.zones.find(
        (r) => p.x > r.left && p.x < r.right && -p.z > r.start && -p.z < r.end,
      )?.finish;
      const floor = ['wood', 'rug', 'runner'].includes(finish)
        ? 'wood'
        : ['tile', 'check', 'frost'].includes(finish)
          ? 'tile'
          : [3, 8, 10].includes(this.index)
            ? 'metal'
            : 'concrete';
      if (dive) this.emit('sound', 'bodyLand', p.landImpact);
      this.emit('sound', floor + 'Land', p.landImpact);
      const sliding = Math.hypot(p.vx, p.vz);
      if (dive && sliding > 1)
        this.emit(
          'sound',
          'skid' + floor[0].toUpperCase() + floor.slice(1),
          Math.min(1, sliding / motion.diveSpeed),
        );
      const bell = this.map.serviceBell;
      if (bell && p.landImpact >= 0.78 && this.sim - (this.progress.trayAt ?? -2) > 0.9) {
        const booth = this.map.blocks.find((b) => b.kind === 'booth');
        const counter = this.map.blocks[bell.parent];
        const kitchen = !counter.gone && dist(p, counter) < 3.6;
        if (kitchen || (!booth.gone && p.z < -12.2 && p.z > -21.88 && p.x < 4.66)) {
          this.progress.trayAt = this.sim;
          this.progress.trayArea = kitchen ? 'kitchen' : 'booth';
          this.emit('sound', 'tray', panTo(p, kitchen ? counter : booth));
        }
      }
      this.noise(dive ? 11 : 7);
      const next = this.buffer;
      this.buffer = null;
      if (!dive && next) {
        if (next.action === 'jump') this.jump();
        else this.dive(next.side, next.forward, next.action === 'roll');
      }
    }
    pose(k) {
      if (k === 'rise') this.p.safe = Math.max(this.p.safe, motion.rise);
      if (k === 'prone' || k === 'rise') this.p.skid = this.p.vx = this.p.vz = 0;
      this.p.pose = k;
      this.p.poseTime = 0;
    }
    player(dt, input) {
      const p = this.p,
        { blocks, height } = this.map,
        c = Math.cos(p.yaw),
        s = Math.sin(p.yaw);
      const x = p.x,
        z = p.z,
        a = input.side || 0,
        b = input.forward || 0;
      if (p.bracedOn !== undefined) {
        const b = blocks[p.bracedOn];
        if (!b || b.gone || !over(b, p.x, p.z, 0.39)) delete p.bracedOn;
      }
      p.poseTime += dt;
      const t = p.poseTime;
      // A correction held through touchdown is not a fresh command to stand.
      if (
        this.landingInput &&
        (Math.hypot(a, b) < 0.15 || Math.hypot(a - this.landingInput.a, b - this.landingInput.b) > 0.4)
      )
        this.landingInput = null;
      p.land = Math.max(0, p.land - dt);
      p.brace = Math.max(0, p.brace - dt);
      if (this.buffer && (this.buffer.left -= 1 / 120) < -1e-9) this.buffer = null;
      if (p.pose === 'walk') {
        const sprint = input.run && !p.duck && !input.fire,
          pace = (p.duck ? 2.4 : sprint ? 7 : input.walk ? 2 : 4.35) / Math.max(1, Math.hypot(a, b));
        this.gait.steer(p, dt, (s * b + c * a) * pace, (s * a - c * b) * pace, sprint);
        const blocked = move(blocks, p, p.vx * dt, p.vz * dt, 0.39, this.map);
        if (blocked & 1) p.vx = 0;
        if (blocked & 2) p.vz = 0;
        const travel = Math.hypot(p.x - x, p.z - z);
        this.gait.track(p, dt, travel, sprint);
        const old = p.stride;
        p.stride += travel * 2.35;
        if (Math.floor(p.stride / Math.PI) !== Math.floor(old / Math.PI)) {
          this.emit('sound', 'step' + (Math.floor(p.stride / Math.PI) % 3));
          this.noise(sprint ? 12 : 5);
        }
      } else if (p.pose === 'prone') {
        if (!input.fire && (t > 1.8 || (t > 0.16 && !this.landingInput && Math.hypot(a, b) > 0.15)))
          this.pose('rise');
      } else if (p.pose === 'rise') {
        if (t >= motion.rise) {
          this.pose('walk');
          p.vx = p.vz = 0;
        }
      } else {
        if (p.pose === 'jump') {
          const steer = (6 * dt) / Math.max(1, Math.hypot(a, b));
          p.vx += (s * b + c * a) * steer;
          p.vz += (s * a - c * b) * steer;
          const cap = Math.max(1, Math.hypot(p.vx, p.vz) / 7);
          p.vx /= cap;
          p.vz /= cap;
        }
        if (p.pose === 'fly') steerFlight(p, a, b);
        const flags = move(blocks, p, p.vx * dt, p.vz * dt, 0.39, this.map);
        if (flags && Math.hypot(p.vx, p.vz) > 2) this.noise(7);
        if (flags && (p.pose === 'fly' || p.pose === 'slide')) {
          const lost = Math.hypot(flags & 1 ? p.vx : 0, flags & 2 ? p.vz : 0);
          if (lost > 0.35 && !p.brace) this.emit('sound', 'shoulder', Math.min(1, lost / motion.diveSpeed));
          if (lost > 0.35) p.brace = 0.19;
        }
        if (flags & 1) p.vx = 0;
        if (flags & 2) p.vz = 0;
        if (p.pose === 'fly' || p.pose === 'jump') {
          const fly = p.pose === 'fly';
          const floor = support(this.map, p);
          if (fly && flags) {
            p.steerBlocked = true;
            // A wall can interrupt the ascent. Once descending, keep the
            // existing parabola and landing tick, even if time is toggled.
            if (Math.hypot(p.vx, p.vz) < 2.1 && p.vy > 0) {
              const fall = Math.max(0, p.y - floor);
              p.catchFlight = {
                phase: airPhase(p),
                start: p.poseTime - dt,
                duration: Math.max(dt, (Math.sqrt(9 + 2 * 9.81 * fall) - 3) / 9.81),
              };
              p.vy = -3;
            }
          }
          const top = ceiling(this.map, p.x, p.z) - hitbox(p).h - 0.005;
          p.y += dt * (p.vy - 4.905 * dt);
          p.vy -= 9.81 * dt;
          if (p.y > top) {
            p.y = top;
            p.vy = Math.min(0, p.vy);
          }
          if (fly && p.vault) {
            const v = p.vault,
              b = blocks[v.id],
              phase = airPhase(p);
            v.amount =
              !b || b.gone || p.steerBlocked
                ? Math.max(0, v.amount - dt * 9)
                : ease(1 + (phase - v.start) / 0.19) * ease(1 + (v.end - phase) / 0.19);
            if (!v.crossed && b && !b.gone && over(b, p.x, p.z, 0.39) && p.y >= b.y + b.h) {
              v.crossed = true;
              this.emit('sound', 'vault');
            }
          }
          if (p.y <= floor && p.vy <= 0) {
            p.y = floor;
            if (fly && Math.hypot(a, b) >= 0.15) this.landingInput = { a, b };
            this.land(fly);
          }
        } else if (p.pose === 'slide') {
          const travel = Math.hypot(p.x - x, p.z - z);
          p.slideDistance = (p.slideDistance || 0) + travel;
          p.skid = Math.min(1, travel / (dt * motion.diveSpeed)) * ease(p.slideDistance / 0.14);
          p.vx *= Math.exp(-dt * 8);
          p.vz *= Math.exp(-dt * 8);
          if (t > 0.3) this.pose('prone');
        } else if (t >= motion.roll) {
          // A full roll already finishes upright. Entering the prone rise here
          // would snap the model to the floor and lock movement a second time.
          this.pose('walk');
          p.vx = p.vz = 0;
        }
      }
      if (p.pose !== 'jump' && p.pose !== 'fly') {
        const floor = support(this.map, p);
        if (p.y > floor + 0.045) {
          p.vy -= dt * 9.81;
          p.y = Math.max(floor, p.y + p.vy * dt);
          if (p.pose === 'walk') this.pose('jump');
        } else {
          p.y = floor;
          p.vy = 0;
        }
      }
      for (const k of ['swap', 'cool', 'hurt', 'kick', 'swing', 'safe']) p[k] = Math.max(0, p[k] - dt);
      // After touchdown the upper body can turn with the sights. The legs
      // and slide momentum stay in the launch frame. Limit angular speed so
      // a mouse flick cannot snap the head to the far side of an edge.
      if (p.pose === 'slide' || p.pose === 'prone') {
        const turn = p.yaw - p.launchYaw;
        const target = clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -1.22, 1.22);
        const old = p.twist || 0;
        p.twist = old + clamp((target - old) * (1 - Math.exp(-dt * 12)), -dt * 4, dt * 4);
      }
      fitPose(blocks, p, dt);
      if (p.reload) {
        p.reload = Math.max(0, p.reload - dt);
        if (!p.reload) {
          const a = p.ammo[p.gun],
            n = Math.min(guns[p.gun].mag - a[0], a[1]);
          a[0] += n;
          a[1] -= n;
          this.emit('sound', 'relay');
        }
      }
      if ((input.fire || this.shotBuffer > 0) && !p.cool && !p.reload && !p.swap && p.pose !== 'roll') {
        this.fire();
        this.shotBuffer = 0;
      }
      this.shotBuffer = Math.max(0, this.shotBuffer - dt);
    }
    noise(range, origin = this.p) {
      for (const e of this.active)
        if (!e.hot && dist(e, origin) < range) {
          e.search = { x: origin.x, z: origin.z, until: this.sim + 5 };
          e.think = 0;
        }
    }
    melee(w) {
      const p = this.p,
        range = w.length + 1.32;
      p.cool = p.swing = w.gap;
      p.hand *= -1;
      this.stats.shots++;
      this.emit('sound', 'cloth');
      this.noise(8);
      const a = { x: p.x, y: p.y + hitbox(p).h * 0.6, z: p.z };
      // A short fan of swept rays. Cover intercepts the swing like a projectile.
      let best;
      for (const offset of [0, -0.21, 0.21, -0.42, 0.42]) {
        const v = vector(p.yaw + offset, p.pitch),
          d = { x: v.x * range, y: v.y * range, z: v.z * range };
        let { target, t } = trace(this.map.blocks, a, d);
        for (const e of this.active) {
          const u = segment(a, d, hitbox(e), 0.08);
          if (u < t) {
            t = u;
            target = e;
          }
        }
        if (target && (!best || t < best.t))
          best = { target, t, point: { x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t } };
      }
      if (!best) return;
      this.emit('sound', w.id === 12 ? 'wood2' : 'clink');
      if (best.target.zone !== undefined) this.damage(best.target, w.damage, best.point);
      else this.impact(best.target, best.point);
    }
    fire() {
      const p = this.p,
        w = guns[p.gun],
        a = p.ammo[p.gun];
      if (w.melee) return this.melee(w);
      if (!a[0]) {
        if (a[1]) this.reload();
        else {
          const spare = p.owned.find((id) => p.ammo[id][0] || p.ammo[id][1]);
          if (spare !== undefined) this.equip(spare);
          else {
            // Never strand a run behind a mandatory firefight.
            this.equip(0);
            p.ammo[0][1] = guns[0].mag;
            this.reload();
            this.emit('hint', 'Letztes Magazin aus der Manteltasche');
          }
        }
        return;
      }
      a[0]--;
      p.cool = w.gap;
      p.kick = [2, 14, 15, 23, 24].includes(w.id) ? 0.19 : 0.12;
      p.flash = w.thrown ? 0 : 0.065;
      p.swing = w.thrown ? w.gap : 0;
      if (w.id === 23) this.warp = 1.65;
      if (w.id === 25) this.warp = Math.max(this.warp, 0.82);
      if (w.id === 24 && !this.progress.dianaShot) {
        this.progress.dianaShot = true;
        this.emit('line', 'Diana|Lass eine Patrone übrig. Für den Wecker morgen früh.');
      }
      this.stats.shots++;
      if (p.pose === 'fly') {
        this.stats.air++;
        if (w.id === 24 && !this.progress.dianaFlight) {
          this.progress.dianaFlight = true;
          this.emit('line', 'Diana|Ich sagte Feierabend. Von einem Abflug war nie die Rede.');
        }
      }
      this.noise(35);
      this.emit('bang', w.id);
      const side = (p.hand = w.dual && a[0] % 2 ? -1 : 1);
      const body = playerPose(p);
      const raw = (!w.thrown && this.muzzle?.(side)) || muzzlePoint(p, side, body);
      const { point: from, blocked } = raw.blocked
        ? { point: { x: raw.x, y: raw.y, z: raw.z }, blocked: raw.blocked }
        : barrel(this.map.blocks, p, raw, body);
      if (p.flash) p.flashPoint = { ...from };
      const eye = this.inspect || this.orbiting ? from : this.aimEye?.() || this.eye || from,
        f = vector(p.yaw, p.pitch),
        ray = { x: f.x * 90, y: f.y * 90, z: f.z * 90 };
      let u = trace(this.map.blocks, eye, ray).t;
      for (const e of this.enemies)
        if (e.hp > 0 && !(e.ambush && !e.hot)) u = Math.min(u, segment(eye, ray, hitbox(e)));
      const aim = delta(
        from,
        blocked || { x: eye.x + ray.x * u, y: eye.y + ray.y * u, z: eye.z + ray.z * u },
      );
      // If the camera is behind cover, never turn the barrel back through Martin.
      if (!blocked && aim.x * f.x + aim.y * f.y + aim.z * f.z < 0.08) Object.assign(aim, f);
      const length = Math.hypot(aim.x, aim.y, aim.z) || 1;
      for (let i = 0; i < w.pellets; i++) {
        const vel = (v) =>
          (v / length +
            (this.random() - 0.5) * w.spread * (blocked ? 0 : p.focus ? 0.33 : p.duck ? 0.6 : 1)) *
          w.speed;
        this.shots.push({
          ...from,
          vx: vel(aim.x),
          vy: vel(aim.y) + (w.arc && !blocked ? Math.min(4, (4.905 * length) / w.speed) : 0),
          vz: vel(aim.z),
          gun: w.id,
          life: 3,
          damage: w.damage,
        });
      }
      if (!w.thrown) {
        this.burst(from, 'shell', 1);
        const shell = this.effects.at(-1);
        shell.vx = 2.4 * side * Math.cos(p.yaw);
        shell.vz = 2.4 * side * Math.sin(p.yaw);
        shell.vy = 2.5;
        shell.life = shell.max = 1.4;
      }
    }
    // Particle count and decoration must never affect accuracy or AI choices.
    random() {
      this.combatSeed = (Math.imul(1664525, this.combatSeed) + 1013904223) >>> 0;
      return this.combatSeed / 4294967296;
    }
    fxRandom() {
      this.fxSeed = (Math.imul(1664525, this.fxSeed) + 1013904223) >>> 0;
      return this.fxSeed / 4294967296;
    }
    burst(point, kind, n) {
      for (let i = 0; i < n; i++) {
        const part = this.effects.length >= 128 ? this.effects.shift() : this.spares.pop() || {};
        const life =
          kind === 'spark'
            ? 0.13 + this.fxRandom() * 0.14
            : kind === 'flash'
              ? 0.072
              : kind === 'smoke'
                ? 1.38
                : 0.3 + this.fxRandom() * 0.72;
        this.effects.push(
          Object.assign(part, {
            x: point.x,
            y: point.y,
            z: point.z,
            kind,
            life,
            max: life,
            angle: this.fxRandom() * Math.PI * 2,
            spin: (4 + this.fxRandom() * 11) * (this.fxRandom() < 0.5 ? -1 : 1),
            vx: (this.fxRandom() - 0.5) * 6,
            vy: this.fxRandom() * 4,
            vz: (this.fxRandom() - 0.5) * 6,
          }),
        );
      }
    }
    damage(e, amount, point) {
      if (e.hp <= 0) return;
      e.hp -= amount;
      e.reaction = enemyZone(e, point);
      e.lean = Math.sign((point.x - e.x) * Math.cos(e.yaw) + (point.z - e.z) * Math.sin(e.yaw)) || e.side;
      // React to each hit. Only the first can interrupt until the recovery
      // expires, so a stream of small impacts cannot stun a guard forever.
      if (e.hp <= 0 || this.sim >= (e.recoverUntil || 0)) {
        e.hurt = 0.22;
        e.recoverUntil = this.sim + (e.kind === 'H' || e.kind === 'B' ? 1.3 : 0.92);
        lowerWeapon(e);
      } else e.hurt = Math.max(e.hurt, 0.085);
      if (e.treating) {
        e.treating = 0;
        e.patient = null;
        e.heal = 1.5;
      }
      e.clearing = e.search = null;
      e.hot = true;
      this.stats.hits++;
      this.emit('hit');
      this.p.energy = Math.min(100, this.p.energy + (e.hp <= 0 ? 26 : 5));
      this.burst(point, 'dust', 5);
      if (e.hp <= 0) {
        this.stats.kills++;
        if (e.name) this.emit('line', e.name + '|Schreib das als Betriebsunfall auf.');
        this.p.ammo[this.p.gun][1] += Math.ceil(guns[this.p.gun].mag * 0.55);
        if (!this.active.length) {
          if (
            this.cameraEnabled &&
            e.zone < this.phase &&
            dist(e, this.p) > 2 &&
            !this.p.focus &&
            !trace(
              this.map.blocks,
              { x: this.p.x, y: this.p.y + 1.3, z: this.p.z },
              { x: e.x - this.p.x, y: e.y - this.p.y - 0.3, z: e.z - this.p.z },
            ).target
          )
            this.footage = { id: e.id, left: 0.85 };
          this.emit('hint', this.objective);
          this.pendingSave = true;
        }
      }
    }
    impact(b, point) {
      // MP_SHAKE. Only the position and world tick survive the callback.
      // Do not retain a pooled projectile or persist an acoustic transient.
      const { x, y, z } = point;
      this.shock = { x, y, z, time: this.sim };
      if (this.sim - (this.lastClatter ?? -1) > 0.31) {
        const nearby = (kind, radius) =>
          this.map.blocks.some(
            (o) => o.kind === kind && !o.gone && Math.hypot(o.x - x, o.y + o.h - y, o.z - z) < radius,
          );
        const trays = this.map.serviceBell && (nearby('booth', 2.62) || nearby('counter', 2.35));
        if (
          trays ||
          nearby('bottle', 2.16) ||
          nearby('papers', 2.94) ||
          nearby('paper', 2.94) ||
          nearby('wrap', 2.94) ||
          (this.index === 0 && Math.hypot(x - 4, z + 5) < 3.2) ||
          (this.index === 2 && Math.abs(z + 18.7) < 2.9 && x < 0)
        ) {
          this.lastClatter = this.sim;
          this.emit('sound', trays ? 'tray' : 'rattle', panTo(this.p, point));
        }
      }
      const glass = ['glass', 'window', 'bottle', 'lamp', 'monitor', 'tv'].includes(b.kind);
      this.noise(glass ? 23 : 13, point);
      if (['car', 'van'].includes(b.kind) && !(b.alarm > 0)) {
        b.alarm = 5;
        this.emit('sound', 'alarm');
        this.noise(40, b);
      }
      if (b.kind === 'pipe' && !b.leak) {
        b.leak = 7;
        this.emit('sound', 'water');
      }
      if (b.kind === 'tv' || b.kind === 'monitor') b.broken = true;
      if (b.kind === 'vending' && !b.used) {
        b.used = true;
        this.burst(point, 'can', 5);
        this.emit('sound', 'clunk');
      }
      if (['chair', 'table'].includes(b.kind) && !b.tip) {
        b.tip = 0.001;
        if (this.map.serviceBell && b === this.map.tableFour)
          this.emit('line', chapters[this.index].diner.table);
        this.pathsChanged();
        this.drop(b);
      }
      this.burst(point, glass ? 'glass' : b.kind === 'wall' ? 'dust' : 'spark', glass ? 16 : 6);
      if (glass) this.emit('sound', 'clink');
      if (b.hp > 0) {
        b.hp--;
        if (!b.hp) {
          b.gone = true;
          this.pathsChanged();
          this.drop(b);
          this.noise(25, b);
          this.burst(point, b.kind === 'ext' ? 'smoke' : glass ? 'glass' : 'debris', 18);
          this.emit('sound', 'crack');
          if (b.kind === 'ext') this.explode(point, 75);
        } else if (['box', 'tyre', 'bin'].includes(b.kind)) {
          const kick = 0.27 / Math.max(1, dist(b, this.p));
          const dx = (b.x - this.p.x) * kick,
            dz = (b.z - this.p.z) * kick;
          if (
            !this.map.blocks.some(
              (o) =>
                o !== b &&
                o.parent !== b.id &&
                !o.gone &&
                Math.abs(o.x - b.x - dx) < (o.w + b.w) / 2 &&
                Math.abs(o.z - b.z - dz) < (o.d + b.d) / 2,
            ) &&
            ![this.p, ...this.enemies].some((o) => o.hp > 0 && inside(b, o.x - dx, o.z - dz, 0.42))
          ) {
            b.x += dx;
            b.z += dz;
            for (const c of this.map.blocks)
              if (c.parent === b.id) {
                c.x += dx;
                c.z += dz;
              }
            this.pathsChanged();
          }
        }
      } else if (!b.gone) {
        this.marks.push({ ...point });
        if (this.marks.length > 48) this.marks.shift();
      }
    }
    drop(b) {
      for (const c of this.map.blocks)
        if (!c.gone && c.parent === b.id && c.fall === undefined) {
          c.fall = b.tip ? -0.72 : 0;
          c.driftX = b.tip ? 1.65 * Math.sign(c.x - b.x || 1) : 0;
          c.driftZ = b.tip ? -2.7 : 0;
        }
    }
    explode(point, amount) {
      this.burst(point, 'spark', 30);
      this.burst(point, 'smoke', 12);
      this.emit('bang', 10);
      for (const e of this.active)
        if (dist(point, e) < 4.6) {
          const d = delta(point, { x: e.x, y: e.y + 1, z: e.z });
          if (!trace(this.map.blocks, point, d).target) this.damage(e, amount * (1 - dist(e, point) / 6), e);
        }
    }
    bullets(dt) {
      const p = this.p,
        m = this.map;
      for (let i = this.shots.length - 1; i >= 0; i--) {
        const q = this.shots[i],
          d = { x: q.vx * dt, y: q.vy * dt, z: q.vz * dt };
        const w = guns[q.gun];
        if (w.arc) {
          d.y -= 4.905 * dt * dt;
          q.vy -= 9.81 * dt;
        }
        let { t, target } = trace(m.blocks, q, d),
          victim;
        for (const e of q.enemy ? [p] : this.enemies) {
          if (e.hp <= 0 || (e.ambush && !e.hot)) continue;
          const u = q.enemy ? playerHit(q, d, p, m.blocks) : segment(q, d, hitbox(e), 0.035);
          if (u < t) {
            t = u;
            victim = e;
          }
        }
        q.trail = (q.trail || 0) + Math.hypot(d.x, d.y, d.z) * t;
        if (q.enemy && !q.whizz && !victim) {
          const dx = p.x - q.x,
            dz = p.z - q.z;
          const u = (dx * d.x + dz * d.z) / (d.x * d.x + d.z * d.z || 1);
          if (u >= 0 && u <= t) {
            const x = d.x * u - dx,
              z = d.z * u - dz;
            if (Math.hypot(x, z, q.y + d.y * u - p.y - hitbox(p).h * 0.72) < 1.65) {
              q.whizz = true;
              this.emit('whizz', Math.sign(x * Math.cos(p.yaw) + z * Math.sin(p.yaw)));
            }
          }
        }
        q.x += d.x * t;
        q.y += d.y * t;
        q.z += d.z * t;
        q.life -= dt;
        if (t === 1 && q.life > 0 && q.y > m.height(q.z)) continue;
        this.shots.splice(i, 1);
        const point = { x: q.x - d.x * 0.012, y: q.y - d.y * 0.012, z: q.z - d.z * 0.012 };
        if (victim === p && p.safe > 0) continue;
        if (victim === p) {
          p.hp = Math.max(0, p.hp - q.damage);
          p.hurt = 0.33;
          p.attacker = Math.atan2(-q.vx, q.vz);
          this.emit('sound', 'wood2');
        } else if (victim) this.damage(victim, q.damage * (enemyZone(victim, q) === 'head' ? 1.7 : 1), q);
        else if (target && t < 1) this.impact(target, point);
        else this.burst(q, 'dust', 3);
        if (w.blast) this.explode(point, q.damage);
        if (q.gun === 22) {
          this.fires.push({ ...point, life: 4, pulse: 0 });
          if (this.fires.length > 6) this.fires.shift();
          this.emit('sound', 'crack');
        }
      }
    }

    get radioOn() {
      return this.map.blocks.some((b) => b.kind === 'radio' && b.on && dist(b, this.p) < 14);
    }
    syncScenery() {
      const { map: m, progress: f, p } = this;
      if (m.balcony) m.balcony.gone = this.phase === 2;
      if (m.carriage) {
        const docked = this.phase > 0 && !this.arriving;
        for (const b of m.carriage.parts) {
          b.z =
            b.trainZ -
            (docked ? 0 : 24 * Math.pow(1 - clamp((this.sim - (f.trainAt ?? this.sim)) / 2.6, 0, 1), 2));
          const open =
            !docked ||
            (b.kind === 'gate' &&
              (b === m.carriage.gap ? !!f.gapOpen : !!f.chased || (b === m.carriage.early && this.linked)));
          if (open !== b.gone) this.pathsChanged();
          b.gone = open;
        }
      }
      if (m.event === 'belt' && this.phase === 2 && !this.has(4))
        m.items[4].z = -47 + Math.sin((this.sim - this.trigger) * 0.48) * 5.4;
      if (m.traffic && f.drive !== undefined) {
        const car = m.traffic;
        car.x = -m.w - 3 + f.drive;
        car.gone = car.x > m.w + 3;
      }
    }
    environment(dt) {
      const { map: m, progress: f, p, sim } = this;
      if (f.waiting) {
        const roof = this.index === 10;
        const receiver = m.items[this.phase];
        // The last ten metres include the western fans and the eastern
        // freight box. Crossing back to the bridge drops the radio link.
        const outside = roof ? p.z > receiver.z + 10 : dist(p, receiver) > 3.1;
        if (outside) {
          f.waiting = 0;
          this.emit('hint', roof ? 'Signal verloren · zurück zur Antenne' : 'Zurück zum Mischpult');
        } else if (roof) {
          const before = Math.ceil(f.waiting);
          f.waiting = Math.max(0, f.waiting - dt);
          if (Math.ceil(f.waiting) !== before) this.emit('sound', 'relay');
          if (!f.waiting) this.advance();
        } else if (this.clubBeat === 4 || this.linked) {
          f.waiting = 0;
          this.advance();
        } else f.waiting = 1.6 - ((sim + 0.25) % 1.6);
      }
      if (m.carriage && this.phase && !this.arriving) {
        if (!m.doors[0].unlocked) {
          this.openDoor(0);
          this.emit(
            'hint',
            this.linked ? 'Erster Ausstieg rechts · Perron Nord' : 'Durch den Zug · dem Kurier nach!',
          );
          this.emit('sound', 'bell');
        }
        if (!f.gapOpen && p.z < -17.3 && Math.abs(p.x) < 2.66) {
          f.gapOpen = true;
          this.pathsChanged();
          this.emit('sound', 'slide');
        }
        const platform = this.linked && p.z < -20.4 && p.x > 3.12;
        if (!f.chased && (platform || (p.z < -24 && Math.abs(p.x) < 2.66))) {
          f.platform = platform;
          f.chased = true;
          this.pathsChanged();
          this.emit('sound', 'slide');
          this.emit(
            'hint',
            platform ? 'Perron Nord · Abfahrtsperre voraus' : 'Rechts aussteigen · Abfahrt sperren',
          );
        }
      }
      if (m.event === 'dream' && f.freezeAt !== undefined && sim - f.freezeAt >= 0.64) {
        delete f.freezeAt;
        this.warp = 2.65;
      }
      if (m.event === 'beat' && this.phase === 1) {
        const beat = Math.floor((sim + 0.25) / 1.6);
        if (beat !== f.beat) {
          f.beat = beat;
          this.emit('sound', 'bass');
        }
      }
      if (m.event === 'van' && !f.observed) {
        const camera = m.items[4],
          d = dist(camera, p);
        const dir =
          ((camera.x - p.x) * Math.sin(p.yaw) - (camera.z - p.z) * Math.cos(p.yaw)) / Math.max(0.01, d);
        const visible =
          d < 7 &&
          dir > 0.79 &&
          !trace(
            m.blocks,
            { x: p.x, y: p.y + 1.4, z: p.z },
            { x: camera.x - p.x, y: 0, z: camera.z - p.z },
            0,
            camera,
          ).target;
        f.watch = visible ? (f.watch || 0) + dt : 0;
        if (f.watch >= 2) {
          f.observed = true;
          this.emit('sound', 'relay');
          this.emit('hint', 'Standbild gesichert · Kamera auswerten');
        }
      }
      if (m.shutter && this.phase === 2 && f.escape !== undefined) {
        f.escape = Math.max(0, f.escape - dt);
        const clear =
          this.linked ||
          f.escape > 0 ||
          [p, ...this.active].some((o) => Math.abs(o.z - m.shutter.z) < 0.93 && Math.abs(o.x) < 3.24);
        if (m.shutter.gone !== clear) {
          m.shutter.gone = clear;
          this.pathsChanged();
          this.emit('sound', 'roller');
        }
      }
      if (m.getaway && f.departure !== undefined && m.getaway.x < 10.1) {
        const x = Math.min(10.1, m.getaway.x + dt * 8);
        if (
          ![p, ...this.enemies].some((o) => o.hp > 0 && inside(m.getaway, o.x - (x - m.getaway.x), o.z, 0.52))
        )
          m.getaway.x = x;
      }
      if (m.traffic && this.phase >= 1 && (f.drive !== undefined || p.z < m.traffic.z + 7)) {
        const car = m.traffic;
        if (f.drive === undefined) {
          f.drive = 0;
          this.emit('sound', 'engine');
        }
        if (f.drive < 2 * m.w + 6.1) {
          const speed = m.theme === 'park' ? 10 : 7;
          const next = { ...car, gone: false, x: car.x + dt * speed };
          // Brake before contact, including a sideways dive. Never push a body into a wall.
          if (![p, ...this.enemies].some((o) => o.hp > 0 && inside(next, o.x, o.z, 0.57)))
            f.drive += dt * speed;
          car.gone = false;
        }
      }
      this.syncScenery();
      if (!f.chat && !this.phase && this.elapsed > 0.45 && -p.z >= m.a - 8.5) {
        f.chat = true;
        for (const line of chapters[this.index].lead.chat) this.emit('line', line);
      }
      for (const b of m.blocks) {
        if (b.gone) continue;
        if (b.tip && b.tip < 1) {
          const before = b.tip;
          b.tip = Math.min(1, b.tip + dt * 2.6);
          if (b.kind === 'table') tipTable(b);
          else b.h = Pain.sizes[b.kind][1] + (b.d - Pain.sizes[b.kind][1]) * ease(b.tip);
          if (b.tip === 1 || Math.floor(before * 4) !== Math.floor(b.tip * 4)) this.pathsChanged();
        }
        if (b.fall !== undefined && b.y > m.height(b.z)) {
          b.x += (b.driftX || 0) * dt;
          b.z += (b.driftZ || 0) * dt;
          b.fall += dt * 9.81;
          b.y = Math.max(m.height(b.z), b.y - b.fall * dt);
          if (b.y === m.height(b.z)) this.emit('sound', 'clink');
        }
        if (b.alarm > 0) {
          if (Math.floor(b.alarm) !== Math.floor(b.alarm - dt) && b.alarm > 1) this.emit('sound', 'alarm');
          b.alarm -= dt;
        }
        if (b.leak > 0) {
          if (Math.floor(b.leak * 24) !== Math.floor((b.leak - dt) * 24)) {
            this.burst({ ...b, y: b.y + 1.47 }, 'water', 1);
            this.effects.at(-1).vx = -Math.sign(b.x) * 3;
          }
          b.leak -= dt;
        }
      }
      for (const fire of this.fires) {
        fire.life -= dt;
        fire.pulse -= dt;
        if (fire.pulse > 0) continue;
        fire.pulse += 0.2;
        this.burst(fire, 'flame', 9);
        for (const e of this.active)
          if (
            dist(e, fire) < 3.25 &&
            !trace(m.blocks, fire, delta(fire, { x: e.x, y: e.y + 0.9, z: e.z })).target
          )
            this.damage(e, 10, fire);
      }
      this.fires = this.fires.filter((f) => f.life > 0);
    }

    // MP_ENEMY_FIRE. Evaluate again after movement. A locked aim point is a
    // world coordinate, so Martin can actually dodge the announced shot.
    enemyAttack(e, dt, diner, chest = playerPose(this.p).chest) {
      const p = this.p,
        m = this.map,
        spec = tactics[e.kind],
        raise = e.crossfire && !e.warned ? 0.65 : spec.raise,
        d = dist(e, p),
        shoulder = { x: e.x, y: e.y + 1.365 * enemyScale(e), z: e.z },
        target = { ...chest };
      if (e.wait > raise || e.hurt >= 0.12 || d >= 33 || e.treating) {
        lowerWeapon(e);
        facePoint(e, target, dt);
        return;
      }
      const ray = delta(shoulder, target),
        block = trace(m.blocks, shoulder, ray).target;
      // The first round from the aisle can strike the board itself. Aim at
      // its face, never at an invisible body, and let bullets() consume it.
      if (diner && !e.id && !e.tableShot && block === m.tableFour && block.tip && e.z < block.z) {
        if (block.tip < 1) return lowerWeapon(e);
        Object.assign(target, { x: block.x, y: block.y + 0.86, z: block.z, object: block.id });
      } else if (block) {
        // An alerted guard may shoot through one nearby pane. Doors, the
        // optional flank entrance and glass with a wall behind it stay intact.
        if (
          block.kind !== 'glass' ||
          block.style ||
          block === m.flankPane ||
          d > 9 ||
          dist(e, block) > 5 ||
          trace(m.blocks, shoulder, ray, 0, block).target
        )
          return lowerWeapon(e);
        target.object = block.id;
      }
      const bottle = m.decoy;
      if (diner && !e.id && !m.tableFour.tip && !e.warned && !bottle.gone && dist(p, bottle) < 3.7) {
        const point = { x: bottle.x, y: bottle.y + 0.27, z: bottle.z };
        if (trace(m.blocks, shoulder, delta(shoulder, point)).target === bottle)
          Object.assign(target, point, { object: bottle.id });
      }
      if (!e.aiming) {
        this.emit('sound', 'cock', panTo(p, e));
      }
      const wind = raise - spec.hold;
      e.aiming = Math.min(raise, e.aiming + dt);
      // Do not bank an already committed volley across protection or another
      // guard's shot. Keep tracking until a fresh commitment can finish.
      const delay = Math.max(e.wait, (this.progress.nextVolley || 0) - this.sim);
      if (p.safe > 0 || delay > spec.hold) {
        e.mark = null;
        e.committed = false;
        e.aiming = Math.min(wind, e.aiming);
      }
      const aligned = facePoint(e, e.mark || target, dt);
      if (!aligned) e.aiming = Math.min(wind, e.aiming);
      e.ready = Math.min(1, e.aiming / wind);
      if (!e.committed && e.aiming > wind) {
        e.committed = true;
        e.mark = target;
      }
      if (!aligned || !e.committed || e.aiming < raise || delay > 0 || p.safe > 0) return;
      const from = enemyPose(e).muzzle,
        aim = delta(from, e.mark),
        obstruction = trace(m.blocks, from, aim).target;
      if (
        trace(m.blocks, shoulder, delta(shoulder, from), 0.015).target ||
        (obstruction && obstruction.id !== e.mark.object) ||
        (diner && e.mark.object === m.tableFour.id && obstruction !== m.tableFour) ||
        aim.x * Math.sin(e.yaw) - aim.z * Math.cos(e.yaw) <= 0 ||
        (e.mark.object !== undefined && m.blocks[e.mark.object]?.gone)
      ) {
        e.wait = 0.28;
        return lowerWeapon(e);
      }
      const r = e.kind,
        warning = bottle && e.mark.object === bottle.id,
        spread = warning
          ? 0
          : (r === 'S' ? 0.02 : r === 'E' ? 0.05 : 0.105) * [1.35, 1, 0.85, 0.68][this.difficulty];
      const length = Math.hypot(aim.x, aim.y, aim.z);
      for (const key of ['x', 'y', 'z']) aim[key] += (this.random() - 0.5) * spread * length;
      const speed = spec.speed / Math.hypot(aim.x, aim.y, aim.z);
      this.shots.push({
        ...from,
        vx: aim.x * speed,
        vy: aim.y * speed,
        vz: aim.z * speed,
        life: 2,
        gun: spec.gun,
        enemy: true,
        damage: e.dmg * [0.42, 0.8, 1.14, 1.6][this.difficulty],
      });
      this.progress.nextVolley = this.sim + 0.24;
      if (diner && !e.id && m.tableFour.tip === 1) e.tableShot = true;
      if (e.cover?.exposed) {
        e.cover.exposed = false;
        e.cover.until = this.sim + 1.4;
        e.cover.rest = 0;
      }
      const lit =
        m.event === 'beat' &&
        p.z < -12.77 &&
        p.z > -22.5 &&
        Math.abs(p.x - (Math.floor(this.sim / 1.6) % 2 ? 2.5 : -2.5)) < 2.4;
      e.wait =
        (lit ? 0.76 : 1) * e.rate * (0.92 + this.random() * 0.22) * [1.25, 1, 0.86, 0.74][this.difficulty];
      e.warned = true;
      lowerWeapon(e);
      e.kick = 0.13;
      this.emit('bang', spec.gun, d);
      this.burst(from, 'flash', 1);
    }
    // Investigate from inside the dining room. This crosses neither the
    // door sensor nor Martin's original activation line. Damage still wins.
    followBell(e, dt) {
      const age = this.sim - this.progress.bellAt;
      if (age < 0.2) return;
      const goal = { x: -2.6, z: -16.5 };
      if (dist(e, goal) < 0.55 || age > 4) {
        e.flanked = true;
        e.vx = e.vz = e.moving = 0;
        return;
      }
      const next = this.route(goal).toward(e),
        x = e.x,
        z = e.z,
        stride = e.stride;
      e.yaw = Math.atan2(next.x - x, z - next.z);
      move(this.map.blocks, e, Math.sin(e.yaw) * dt * e.speed, -Math.cos(e.yaw) * dt * e.speed, 0.36);
      e.y = this.map.height(e.z);
      trackFeet(e, x, z, dt);
      if (Math.floor(stride / Math.PI) !== Math.floor(e.stride / Math.PI))
        this.emit('sound', 'runnerStep', panTo(this.p, e));
    }
    // MP_DELIVERY. The matched waybill tells the shift to stand aside.
    // Assign distinct bays beside the belts. Travel uses the same nav grid,
    // solid collision and stride tracking as a search. Damage interrupts it.
    clearFreightLane() {
      const bays = [
        { x: 12, z: -46 },
        { x: 11, z: -50 },
        { x: -12, z: -45 },
        { x: -11, z: -48 },
        { x: 2, z: -38 },
        { x: -2, z: -49 },
      ].filter((v) => walk(this.map.blocks, v.x, v.z));
      this.progress.trackClear = true;
      for (const e of this.active) {
        e.hot = false;
        e.wait = 4;
        e.search = e.cover = null;
        e.treating = 0;
        lowerWeapon(e);
        if (!e.zone) continue;
        bays.sort((a, b) => dist(e, a) - dist(e, b));
        const i = bays.findIndex((v) => {
          const route = this.route(v);
          return route.next[route.cell(e.x, e.z)] >= 0;
        });
        if (i >= 0) e.clearing = { ...bays.splice(i, 1)[0], until: this.sim + 9 };
      }
    }
    standAside(e, dt) {
      const goal = e.clearing;
      if (this.sim >= goal.until) {
        e.clearing = null;
        e.moving = e.vx = e.vz = 0;
        return;
      }
      if (dist(e, goal) < 0.52) {
        e.moving = e.vx = e.vz = 0;
        facePoint(e, { x: this.p.x, z: this.p.z, y: this.p.y + 1.25 }, dt);
        return;
      }
      const mark = this.route(goal).toward(e),
        x = e.x,
        z = e.z;
      e.yaw = Math.atan2(mark.x - x, z - mark.z);
      const stride = dt * Math.min(e.speed, 2.75);
      move(this.map.blocks, e, Math.sin(e.yaw) * stride, -Math.cos(e.yaw) * stride, 0.36);
      e.y = this.map.height(e.z);
      trackFeet(e, x, z, dt);
    }
    watchPost(e, dt) {
      const station = this.posts[e.id];
      if (!station) return;
      const cycle = (this.sim + e.id * 1.23) % 6.2;
      const checking = cycle < 4.2 && !station.gone;
      const look = checking ? station : this.map.doors[e.zone];
      const y = look.y + Math.min(checking ? 0.9 : 1.45, look.h * 0.75);
      facePoint(e, { x: look.x, y, z: look.z }, dt);
      e.pitch = clamp(e.pitch, -0.42, 0.18);
      // Away from a counter a walking sentry takes a few steps up to
      // their station and back. Special ambush and chase starts stay put.
      const home = this.map.enemies[e.id];
      if (!home || this.map.serviceBell || e.crossfire || e.zone >= this.phase || e.kind !== 'W') return;
      const reach = Math.min(1.3, Math.max(0, dist(home, station) - 1.3));
      const k = checking ? reach / Math.max(0.1, dist(home, station)) : 0;
      const dx = home.x + (station.x - home.x) * k - e.x;
      const dz = home.z + (station.z - home.z) * k - e.z;
      const d = Math.hypot(dx, dz),
        x = e.x,
        z = e.z;
      if (d > 0.035 && d < 2.5) {
        const stride = (dt * 0.84) / d;
        move(this.map.blocks, e, dx * stride, dz * stride, 0.36);
        e.y = this.map.height(e.z);
      }
      trackFeet(e, x, z, dt);
    }
    // MP_TACTICS. Exposure, retreat and support use simulated seconds.
    ai(dt) {
      const p = this.p,
        m = this.map,
        all = this.active,
        to = all.length ? playerPose(p).chest : null;
      for (const e of this.enemies) {
        if (e.hp <= 0) e.dead += dt;
        else if (!e.hot && !e.ambush && !e.courier && e.zone >= this.phase) this.watchPost(e, dt);
      }
      for (const e of all) {
        const d = dist(e, p),
          r = e.kind,
          low = e.hp < e.max * 0.32;
        const from = { x: e.x, y: e.y + 1.365 * enemyScale(e), z: e.z };
        const ray = delta(from, to),
          block = trace(m.blocks, from, ray).target;
        if (e.clearing) {
          this.standAside(e, dt);
          continue;
        }
        if (e.courier && !this.progress.chased) {
          const z = e.z;
          if (p.z < -9 && e.z > -29) move(m.blocks, e, 0, -dt * 3.95, 0.36);
          trackFeet(e, e.x, z, dt);
          e.yaw = 0;
          continue;
        }
        if (e.ambush && !e.hot) {
          if (p.z > -31.4 && !e.search) continue;
          e.wait = Math.max(1.35, e.wait);
          this.progress.headlight = this.sim;
          e.hot = true;
          this.emit('sound', 'engine');
        }
        // B2: wait until Martin clears the first row of pillars. Noise
        // and damage still alert the sentry before he reaches the line.
        if (e.crossfire && !e.hot && !e.search && p.z > -14.75) {
          this.watchPost(e, dt);
          continue;
        }
        const crossfire = e.crossfire && this.phase === 1 && p.z > -22.5 && !low;
        const diner = m.tableFour && this.index === 2 && !e.zone;
        if (diner && !e.hot && p.z > -10.2 && !e.hurt) {
          if (e.id === 1 && this.progress.bellAt !== undefined && !e.flanked) this.followBell(e, dt);
          else if (!e.flanked) this.watchPost(e, dt);
          continue;
        }
        const facing = (p.x - e.x) * Math.sin(e.yaw) - (p.z - e.z) * Math.cos(e.yaw);
        if (!block && d < 29 && (diner || e.search || d < 5 || facing > 0.1 * d)) e.hot = true;
        if (diner && p.z < -11.4) e.hot = true;
        if (m.roomDoor && !m.roomDoor.gone && dist(e, m.roomDoor) < 1.74 && (e.hot || e.search)) {
          m.roomDoor.gone = true;
          this.pathsChanged();
          this.emit('sound', 'door');
        }
        if (!e.hot && e.search) {
          const mark = e.search;
          if (this.sim > mark.until || dist(e, mark) < 1.65) {
            e.search = null;
            e.moving = e.vx = e.vz = 0;
          } else {
            const tag = mark.x + '/' + mark.z;
            if (!this.searchField || this.searchKey !== tag) {
              this.searchField = navigation(m, mark);
              this.searchKey = tag;
            }
            const q = this.searchField.toward(e),
              oldX = e.x,
              oldZ = e.z;
            e.yaw = Math.atan2(q.x - e.x, e.z - q.z);
            move(m.blocks, e, Math.sin(e.yaw) * dt * e.speed, -Math.cos(e.yaw) * dt * e.speed, 0.36);
            e.y = m.height(e.z);
            trackFeet(e, oldX, oldZ, dt);
          }
        }
        if (!e.hot) {
          if (!e.search) this.watchPost(e, dt);
          continue;
        }
        if (e.name && !e.intro) {
          e.intro = true;
          e.wait = Math.max(e.wait, 1.1);
          this.emit(
            'line',
            e.name +
              '|' +
              {
                1: 'Falsch parkiert, Freundchen. Ich nehme auch den Fahrer mit.',
                4: 'Späte Abreise kostet extra. Ich kassiere im Voraus.',
                5: 'Der nächste Titel geht an den Mann im Mantel.',
                10: 'Ich habe Ihren Tod für halb sieben angesetzt.',
                11: 'Die Küche hat geschlossen. Das gilt auch für Stammgäste.',
              }[this.index],
          );
          this.emit('hint', e.name);
        }
        if (block?.unlocked) e.cover = null;
        if (!e.announced) {
          if (m.serviceBell && e.zone) {
            if (!this.linked) {
              this.say(8);
              this.emit('sound', 'yardLatch', panTo(p, m.doors[1]));
            }
          } else if (!diner || (!m.tableFour.tip && this.enemies[0].hp > 0)) this.say(7 + e.zone);
          for (const other of all) if (other.zone === e.zone) other.announced = true;
        }
        e.hurt = Math.max(0, e.hurt - dt);
        e.kick = Math.max(0, e.kick - dt);
        e.wait -= dt;
        e.think -= dt;
        e.heal -= dt;
        if (r === 'M' && e.heal < 0 && !e.hurt && !e.committed) {
          const ally = all.find(
            (a) =>
              a !== e &&
              (!e.treating || a.id === e.patient) &&
              a.hp < a.max &&
              dist(a, e) < 9 &&
              !trace(m.blocks, from, delta(from, { x: a.x, y: a.y + 1, z: a.z })).target,
          );
          if (ally) {
            if (!e.treating) {
              lowerWeapon(e);
              e.patient = ally.id;
              this.burst({ x: e.x, y: e.y + 1.25, z: e.z }, 'aid', 3);
            }
            e.treating += dt;
            e.moving = e.vx = e.vz = 0;
            facePoint(e, { x: ally.x, y: ally.y + 1, z: ally.z }, dt);
            if (e.treating < 0.65) continue;
            ally.hp = Math.min(ally.max, ally.hp + 25);
            this.burst(ally, 'aid', 8);
            e.heal = 5;
          }
          e.treating = 0;
          e.patient = null;
        }
        // A reserved position must still be shielded from Martin's current angle.
        const protects = (v) => {
          const cover = m.blocks[v.id];
          return (
            cover &&
            !cover.gone &&
            trace(m.blocks, to, delta(to, { x: v.x, y: m.height(v.z) + 0.96, z: v.z })).target === cover
          );
        };
        if (e.cover && (!protects(e.cover) || this.sim > (e.cover.until || 0))) {
          e.cover = null;
          e.think = 0.45;
        }
        // MP_TABLE_EDGE. Reuse the sheltered wait, sidestep, volley and
        // return. Only reserve a reachable position with an actual open ray.
        const table = diner && !e.id && m.tableFour;
        if (
          table &&
          block === table &&
          table.tip === 1 &&
          e.tableShot &&
          !e.cover &&
          e.z < table.z &&
          p.z > table.z &&
          this.sim >= (e.retryEdge || 0)
        ) {
          const hide = { id: table.id, x: table.x, z: table.z - 0.56 };
          e.retryEdge = this.sim + 0.45;
          if (walk(m.blocks, hide.x, hide.z) && protects(hide)) {
            const field = this.route(hide);
            if (field.next[field.cell(e.x, e.z)] >= 0) {
              hide.edge = firingEdge(m, table, hide, to, e, 0.95);
              if (hide.edge) e.cover = { ...hide, until: this.sim + 4.5 };
            }
          }
        }
        if (e.cover && !e.cover.exposed && dist(e, e.cover) < 0.42) {
          if (!e.cover.rest) e.cover.rest = this.sim + (r === 'E' ? 0.28 : 0.52);
          if (this.sim >= e.cover.rest) {
            if (e.cover.edge) e.cover.exposed = true;
            else e.cover = null;
          }
        }
        if (e.think < 0) {
          e.think = 0.85 + this.random() * 1.15;
          e.side *= -1;
          if (
            !e.cover &&
            !e.committed &&
            !diner &&
            !crossfire &&
            !block &&
            d < 16 &&
            (low || r === 'M' || r === 'S' || r === 'E' || this.random() < 0.28)
          ) {
            let best = 9;
            for (const b of m.blocks) {
              if (
                b.gone ||
                b.h < 1 ||
                b.h > 4 ||
                b.parent !== undefined ||
                b.motor ||
                b.overhead ||
                b.fixture ||
                b.style ||
                b.kind === 'glass'
              )
                continue;
              const v = {
                id: b.id,
                x: b.x + Math.sign(b.x - p.x) * Math.min(0.32, b.w * 0.25),
                z: b.z + Math.sign(b.z - p.z) * (b.d * 0.5 + 0.68),
              };
              if (
                dist(v, e) < best &&
                walk(m.blocks, v.x, v.z) &&
                dist(v, p) > d * 0.75 &&
                !all.some((a) => a.cover?.id === b.id) &&
                protects(v)
              ) {
                const field = this.route(v);
                if (field.next[field.cell(e.x, e.z)] < 0) continue;
                best = dist(v, e);
                v.until = this.sim + best / e.speed + 2.8;
                v.edge = firingEdge(m, b, v, to, e);
                e.cover = v;
              }
            }
          }
        }
        const ideal = e.name && low ? 2 : r === 'S' ? 15 : r === 'R' ? 2 : r === 'H' ? 5 : 8;
        if (e.name && low && !e.rushed) {
          e.rushed = true;
          e.speed *= 1.45;
          e.rate *= 0.82;
          this.emit('line', e.name + '|Schluss mit den Verhandlungen!');
        }
        let mx = 0,
          mz = 0;
        // One guard holds the aisle. The runner cuts right and can use the
        // broken pane, or go around the partition if Martin gets there first.
        const holdAisle =
          table &&
          !e.cover &&
          !table.gone &&
          table.tip &&
          !e.tableShot &&
          e.z < table.z &&
          p.z > table.z &&
          (!block || block === table || block.parent === table.id);
        const flank = diner && e.id === 1 && !e.flanked && p.z > -21;
        if (flank) {
          const goal = !e.wide ? { x: 7, z: -18 } : m.flankPane.gone ? { x: 7, z: -22 } : { x: 4, z: -22 };
          const next = this.route(goal).toward(e);
          mx = next.x - e.x;
          mz = next.z - e.z;
          if (dist(e, goal) < 0.65) {
            if (e.wide) e.flanked = true;
            else e.wide = true;
          }
        } else if ((crossfire && !block) || holdAisle || (table && !e.cover && !block && d > 4 && !low)) {
          mx = mz = 0;
        } else if (e.cover || block) {
          const key = Math.round(p.x) + '/' + Math.round(p.z);
          if (!this.nav || key !== this.navKey) {
            this.nav = navigation(m, p);
            this.navKey = key;
          }
          const goal = !e.cover
            ? this.nav.toward(e)
            : e.cover.exposed
              ? e.cover.edge
              : dist(e, e.cover) < 1.1
                ? e.cover
                : this.route(e.cover).toward(e);
          mx = goal.x - e.x;
          mz = goal.z - e.z;
        } else {
          const forward = d > ideal ? 1 : d < ideal * 0.62 || low ? -0.7 : 0,
            side = (r === 'R' ? 0.21 : 0.62) * e.side;
          mx = (ray.x * forward - ray.z * side) / Math.max(1, d);
          mz = (ray.z * forward + ray.x * side) / Math.max(1, d);
        }
        for (const o of all)
          if (e !== o && dist(e, o) < 1.2) {
            mx += e.x - o.x;
            mz += e.z - o.z;
          }
        const norm = Math.max(1, Math.hypot(mx, mz)),
          brace = e.committed ? 0 : e.aiming && ['H', 'S', 'B'].includes(r) ? 0.24 : 1,
          pace = e.speed * (e.hurt > 0.1 ? 0.23 : brace);
        const oldX = e.x,
          oldZ = e.z;
        if (move(m.blocks, e, (mx / norm) * dt * pace, (mz / norm) * dt * pace, 0.36)) e.cover = null;
        e.y = m.height(e.z);
        trackFeet(e, oldX, oldZ, dt);
        if (table) {
          const peek = e.cover?.exposed ? Math.sign(e.cover.edge.x - e.cover.x) : 0;
          if (peek && !e.peek && e.moving) this.emit('sound', 'runnerStep', panTo(p, e));
          e.peek = (e.peek || 0) + clamp(peek - (e.peek || 0), -dt * 6, dt * 6);
        }
        if (e.cover && !e.cover.exposed && dist(e, e.cover) < 0.48) lowerWeapon(e);
        else this.enemyAttack(e, dt, diner, to);
      }
    }
    // MP_CLOCKS. Fixed wall-clock ticks preserve short clicks, shot cadence,
    // contact times and AI decisions across fractional display refresh rates.
    step(real, input = {}) {
      if (this.p.pose !== 'roll' && (input.tap || (input.fire && !this.heldFire))) this.shotBuffer = 0.115;
      this.heldFire = !!input.fire;
      if (!input.slow) this.slowLock = false;
      this.remainder += clamp(real, 0, 0.25);
      const h = 1 / 120;
      while (this.remainder + 1e-10 >= h && this.p.hp > 0 && !this.complete) {
        this.remainder -= h;
        const p = this.p,
          fly = p.pose === 'fly';
        if (
          this.footage &&
          (!this.cameraEnabled || input.tap || input.side || input.forward || (this.footage.left -= h) <= 0)
        )
          this.footage = null;
        if (p.energy <= 0 || this.ending) {
          this.timeSwitch = false;
          this.slowLock = !!input.slow;
        }
        this.manual = p.energy > 0 && !this.ending && (this.timeSwitch || (!!input.slow && !this.slowLock));
        this.clock =
          this.warp > 0 || this.footage ? 'special' : fly ? 'dive' : this.manual ? 'manual' : 'normal';
        const [world, player, drain] = clocks[this.clock];
        this.scale = world;
        const sim = h * world,
          control = h * player;
        this.warp = Math.max(0, this.warp - h);
        this.elapsed += h;
        this.stats.time += h;
        this.sim += sim;
        this.animateDoors(sim);
        p.flash = Math.max(0, p.flash - sim);
        if (!p.flash) delete p.flashPoint;
        if (drain) {
          this.stats.manualSeconds += h;
          p.energy = Math.max(0, p.energy - h * drain);
          if (!p.energy) {
            this.timeSwitch = this.manual = false;
            this.slowLock = !!input.slow;
          }
        }
        if (this.ending) {
          this.ending += h;
          if (this.ending > 3.5) {
            this.complete = true;
            this.emit('next');
          }
          continue;
        }
        if (p.healing > 0) {
          // 54 HP over two seconds of player time. The queue travels with the save.
          const recovered = Math.min(p.healing, 27 * control);
          p.hp = Math.min(100, p.hp + recovered);
          p.healing = p.hp === 100 || p.healing - recovered < 1e-6 ? 0 : p.healing - recovered;
        }
        this.environment(sim);
        if (this.ending) continue;
        this.sensors(sim);
        this.player(control, input);
        this.ai(sim);
        this.bullets(sim);
        if (this.pendingSave) {
          this.pendingSave = false;
          this.shots = this.shots.filter((q) => !q.enemy);
          if (p.hp > 0) this.emit('checkpoint');
        }
        for (let i = this.effects.length - 1; i >= 0; i--) {
          const f = this.effects[i];
          f.life -= sim;
          if (f.life <= 0) {
            this.spares.push(f);
            this.effects.splice(i, 1);
            continue;
          }
          if (f.kind === 'flash') continue;
          f.x += f.vx * sim;
          f.y += f.vy * sim;
          f.z += f.vz * sim;
          if (f.kind === 'flame') f.vy += sim * 1.5;
          else if (f.kind !== 'smoke') f.vy -= 9.81 * sim;
          const ground = this.map.height(f.z) + 0.035;
          if (f.y < ground) {
            f.y = ground;
            f.vy = Math.abs(f.vy) * 0.37;
          }
        }
      }
      if (this.p.hp <= 0 && !this.complete) {
        this.complete = true;
        this.clearInput();
        this.emit('dead');
      }
    }
  }
  Object.assign(Pain, {
    Game,
    clamp,
    segment,
    move,
    walk,
    navigation,
    trace,
    vector,
    guns,
    panTo,
    roles,
    tactics,
    enemyPose,
    playerPose,
    playerGrip,
    barrel,
    dist,
    hitbox,
    diveBlend,
    airPhase,
    motion,
    rollBlend,
    support,
    ceiling,
    clearBody,
    tablePose,
    ease,
  });
})();

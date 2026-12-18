// Enemy posing uses cumulative distance for feet and simulation time for
// attacks, fire and impact. The renderer owns the root and world placement.
const { PI, sin, cos, min, max, abs, exp } = Math;
const clamp = (x) => max(0, min(1, x));
function ease(a, b, x) {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
}
const sides = ['L', 'R'];
const meleeRanks = new Set([9, 15, 16, 18, 19, 20, 22]);
const tip = new THREE.Vector3();
// Sample the underside of a boot, stinger or blade in its support frame.
// The rig keeps foot contacts above the root plane, including bent knees.
function floorY(joint, x, y, z) {
  tip.set(x, y, z);
  for (let b = joint; b && b.name !== 'base'; b = b.parent) {
    tip.applyQuaternion(b.quaternion).add(b.position);
  }
  return tip.y;
}
function contact(d, m) {
  if (d.fall > 0.01 || m.air || d.kind === 4) return;
  for (const limb of d.limbs) {
    const { a, legs, claw } = limb;
    for (let k = 0; k < legs.length; k++) {
      const { leg, toe, strut } = legs[k];
      let low;
      if (m.crew) {
        low = min(floorY(toe, 0, -0.464, -0.249), floorY(toe, 0, -0.464, 0.125));
        if (strut) low = min(low, floorY(strut, a * 0.229, -0.23, 0));
      } else low = floorY(toe, a * 0.154, -1.033, (k - 1) * 0.2076 - 0.124);
      if (low < -0.008) leg.position.y -= low + 0.008;
    }
    if (claw) {
      const reach = d.kind === 6 ? 1.357 : d.kind === 7 || d.kind === 25 ? 1.083 : 1.005;
      const y = d.kind === 6 ? -0.515 : d.kind === 7 || d.kind === 25 ? -0.51 : -0.288;
      const low = floorY(claw, a * 0.159, y, -reach);
      if (low < -0.01) claw.rotation.x += min(0.5, (-0.007 - low) / reach);
    }
    if (limb.spike) {
      const low = floorY(limb.spike, 0, -0.312, -0.031);
      if (low < 0) limb.spike.position.y -= low;
    }
  }
}

export function rig(data) {
  data.rest = data.body.userData.rest.map(({ name, x, y, z }) => ({ bone: data.j[name], x, y, z }));
  data.limbs = sides.map((side, n) => {
    const take = (name) => data.j[name + side];
    const legs = [];
    for (let k = 0; k < 3; k++) {
      const leg = data.j['leg' + side + k];
      if (leg) legs.push({ leg, toe: data.j['toe' + side + k], strut: data.j['strut' + side + k] });
    }
    return {
      a: n * 2 - 1,
      legs,
      arm: take('arm'),
      jaw: take('jaw'),
      claw: take('claw'),
      plate: take('plate'),
      shell: take('shell'),
      mantle: take('mantle'),
      wing: take('wing'),
      standard: take('standard'),
      drive: take('drive'),
      tool: take('tool'),
      spike: take('spike'),
      plough: take('plough'),
      piston: take('piston'),
    };
  });
  data.enemyMotion = {};
}

function state(d, s, t, dt) {
  const i = d.kind,
    m = d.enemyMotion,
    crew = i >= 8 && i !== 25;
  const entrance = Number.isFinite(s.entrance) ? clamp(s.entrance) : null;
  if (m.identity !== (s.id ?? s) || dt === 0) {
    m.identity = s.id ?? s;
    m.speed = 0;
    m.stop = 0;
    m.follow = 0;
    m.landing = 0;
    m.air = 0;
    m.rotation = 0;
    m.prev = 0;
    m.tracked = false;
    m.tool = 0;
  }
  const speed = max(0, s.speed || 0);
  const mass =
    i >= 24
      ? 1
      : i === 7 || i === 23 || i === 22 || i === 12
        ? 0.86
        : i === 3 || i === 9 || i === 18 || i === 19
          ? 0.65
          : 0.31;
  m.stop = max(m.stop * exp(-7 * dt), clamp((m.speed - speed) / 3.8));
  m.speed = speed;
  const jump = s.jump?.t ?? 0;
  m.landing = m.air > 0.5 && jump === 0 ? 1 : m.landing * exp(-dt * 11);
  m.air = jump;
  m.mass = mass;
  m.run = clamp(speed * 0.49);
  m.crew = crew;
  m.pace = ((s.stride ?? t * speed) * (i === 6 ? 2.46 : i === 8 ? 3.72 : 3.14)) / max(0.63, d.scale);
  m.wind = s.windup || s.warning > 0;
  m.progress = clamp(s.attack || s.melee || 0);
  // The strike reaches the end of its arc when the simulation releases it.
  // The short recovery does not shift the damage or weak timer.
  if (m.prev > 0.78 && !m.progress && !s.stun && !s.dead) m.follow = 1;
  m.prev = m.progress;
  m.follow *= exp(-dt * (9 - mass * 4));
  const reach = ease(0.7, 1, m.progress);
  m.load = ease(0, 0.56, m.progress) * (1 - reach);
  m.strike = max(reach, m.follow);
  m.recoil = clamp(s.fire || 0);
  m.phase = max(0, (s.phase || 1) - 1);
  m.weak = s.weak > 0 && !s.dead && entrance === null ? 1 : 0;
  m.wobble = sin(t * (3.65 - mass * 1.36) + i * 0.54 + (s.id || 0));
  m.entrance = entrance;
  m.tight = clamp(s.clearance || 0);
  m.unfold = (i === 21 || i === 13) && s.skillCD > 0 ? ease(3.38, 4.51, s.skillCD) : 0;
  m.tool += (m.unfold - m.tool) * (1 - exp(-dt * 11));
  return m;
}

function insect(d, s, t, m) {
  const { kind: i, j, limbs } = d;
  const { run, pace, wobble, load, strike, tight } = m;
  const big = i === 7 || i === 25;
  const jump = m.air,
    fold = jump ? ease(0.0, 0.09, jump) * (1 - ease(0.15, 0.32, jump)) : 0;
  const drop = i === 0 ? 0.134 : i === 1 ? 0.13 * fold + 0.067 * run : i === 6 ? 0.094 : 0;
  const feet = i === 6 ? 0.118 : big ? 0.109 : 0.188;
  const dive = i === 4 ? clamp((2.29 - (s.lift ?? 2.6)) / 1.77) : 0;
  const settle = big ? 0.114 * load + 0.037 * strike : i === 3 ? 0.054 * load : 0;
  const pitch =
    i === 0
      ? -0.089
      : i === 1
        ? 0.147 * sin(PI * jump)
        : i === 4
          ? -0.42 * dive
          : i === 5
            ? -0.097
            : i === 6
              ? -0.086
              : big
                ? -0.044
                : 0;
  j.torso.position.y -= drop + settle;
  j.torso.position.z -= (big ? 0.137 : 0.064) * load;
  j.torso.rotation.x += pitch + (big ? -0.127 * load + 0.079 * strike : 0.098 * load - 0.147 * strike);
  j.hips.position.y -= drop + settle * 0.83;
  j.head.rotation.x += 0.054 * load - pitch * 0.64;
  if (i === 2) j.throat.scale.set(1 + 0.31 * load, 1 + 0.57 * load - 0.11 * m.recoil, 1 + 0.43 * load);
  if (i === 5) {
    const beat = 0.055 * sin(t * 4.55) + 0.052 * cos(t * 2.9);
    j.sac.scale.set(1 + beat, 1 + beat * 0.74, 1 + beat * 0.86);
    j.sac.rotation.x = 0.089 * sin(2.77 * t) + 0.054 * run * cos(pace);
  }
  for (const limb of limbs) {
    const { a, legs, claw, wing, mantle, jaw } = limb;
    const action = a < 0 ? 1 : 0.72;
    const dig = big ? -0.124 * load - 0.112 * strike : 0;
    claw.rotation.set(
      0.062 * wobble + dig + action * (big ? 0.091 : 0.36) * load - action * (big ? 0.13 : 0.33) * strike,
      a * (-0.047 - 0.117 * load + 0.096 * strike + 0.26 * tight),
      a * (0.08 + 0.27 * load - 0.15 * strike)
    );
    if (big) {
      claw.position.z -= 0.117 * load;
      claw.position.y -= 0.056 * load;
    }
    if (i === 3) {
      claw.position.z -= a < 0 ? 0.229 + 0.116 * load : 0.044;
      claw.rotation.z += a * 0.143;
    }
    if (i === 0) claw.rotation.x += 0.081 + 0.053 * run * a * sin(pace);
    if (i === 6) claw.rotation.x += 0.067 + 0.218 * strike;
    if (big) claw.rotation.x += 0.044 * load + 0.031 * strike;
    jaw.rotation.y = a * (0.037 * wobble - 0.49 * load - 0.21 * strike - (i === 2 ? 0.28 * load : 0));
    if (wing) {
      wing.rotation.set(
        0.15 * dive,
        -a * (0.94 * dive + 0.42 * tight),
        a * ((0.69 - 0.47 * dive) * sin(t * 29) + 0.318 + 0.64 * dive)
      );
    }
    if (mantle) {
      const guard = i === 3 && a < 0;
      mantle.position.z -= guard ? 0.23 + 0.143 * load : 0.035 * load;
      mantle.rotation.set(
        -0.09 * load,
        a * (guard ? 0.399 : 0.117 * load),
        a * (0.17 * load - 0.134 * tight)
      );
    }
    for (let k = 0; k < legs.length; k++) {
      const { leg, toe } = legs[k];
      const cycle = pace + (a > 0 ? PI : 0) + k * (i === 6 ? (PI * 2) / 3 : PI);
      const step = run * sin(cycle),
        lift = run * max(0, cos(cycle));
      if (big) leg.position.x -= a * (0.027 * load + 0.082 * tight);
      leg.rotation.set(
        0,
        a * (0.27 * step + 0.031 * wobble + 0.224 * tight * (1 - k)),
        a * (feet * lift + (drop + settle * 0.83) * 1.79 + (k === 2 ? 0.132 * fold : 0))
      );
      toe.rotation.x = 0.19 * step - 0.073 * lift;
      toe.rotation.z = -a * (drop + 0.08 * lift + 0.27 * tight + (big ? 0.062 * load : 0));
      if (i === 1 && k === 2) {
        leg.rotation.y += a * 0.48 * sin(PI * jump);
        toe.rotation.x += 0.49 * fold - 0.447 * sin(PI * jump);
      }
      if (i === 4) toe.rotation.x += 0.667 * dive;
      if (k === 0 && big) toe.rotation.x -= 0.23 * load;
    }
  }
}

function armour(d, s, t, m) {
  const { kind: i, j, limbs } = d;
  const { run, pace, wobble, recoil, load, strike, tight } = m;
  const aimed = s.aim || m.wind || recoil > 0.03;
  const brace = i === 23 ? max(load, recoil, m.follow) : i === 12 ? max(load, 0.51 * recoil) : 0;
  const kneel = i === 10 ? (aimed ? 1 : 0.27) * (1 - run) : 0;
  const squat = clamp(
    0.48 * m.landing + 0.31 * brace + 0.82 * kneel + (i === 18 || i === 19 ? 0.34 * load : 0) + 0.22 * m.stop
  );
  j.torso.position.y -= 0.32 * squat;
  j.hips.position.y -= 0.23 * squat;
  j.torso.rotation.x -= 0.143 * squat;
  if (i === 8) j.torso.rotation.y += run * 0.054 * sin(pace);
  if (i === 9) j.torso.rotation.y += 0.35 + 0.312 * load - 0.48 * strike;
  if (i === 11) j.torso.rotation.y += 0.059 * sin(t * 5.1) + 0.183 * recoil;
  if (i === 12 || i === 23) j.torso.position.z += 0.112 * recoil;
  if (i === 13) j.beacon.scale.setScalar(0.84 + 0.63 * m.tool + 0.101 * sin(t * 6));
  if (i === 14) j.head.rotation.y += 0.21 * sin(t * 2.13);
  if (i === 15) j.torso.rotation.y += -0.37 * load + 0.48 * strike;
  if (i === 16) j.torso.rotation.x -= 0.294 * run;
  if (i === 17) j.torso.rotation.y -= 0.316;
  if (i === 18) j.torso.rotation.x -= 0.228 * load + (s.dash ? 0.193 : 0);
  if (i === 20) j.torso.rotation.x += 0.21 * sin(PI * m.air) - 0.153 * m.landing;
  if (i === 22) j.torso.rotation.y += 0.47 * load - 0.613 * strike;
  if (i === 23) j.torso.rotation.x -= 0.16 * brace;
  for (const limb of limbs) {
    const { a, arm, legs, standard, plough, piston, tool, spike } = limb;
    const melee = meleeRanks.has(i);
    arm.rotation.set(
      (melee ? 0.27 * run * a * sin(pace) : 0.121) + 0.175 * recoil + 0.04 * wobble,
      -0.069 * a + a * 0.161 * tight,
      a * (0.087 - 0.068 * tight)
    );
    if (melee) {
      arm.rotation.x += (a > 0 ? 0.566 : 0.173) * load - 0.49 * strike;
      arm.rotation.y += a * 0.313 * strike;
    } else {
      arm.rotation.x += 0.1 * load;
      if (a > 0) arm.position.z += 0.086 * recoil;
    }
    if (i === 8 && a < 0) arm.rotation.y -= 0.58;
    if (i === 9 && a < 0) {
      arm.position.z -= 0.161 + 0.122 * load;
      arm.rotation.x += 0.26;
    }
    if (i === 10) {
      arm.rotation.x += 0.144 * kneel;
      arm.rotation.y -= a < 0 ? 0.68 : 0.04;
    }
    if (i === 12 && a < 0) {
      arm.rotation.y -= 0.93 + 0.14 * brace;
      arm.rotation.x = 0.256;
    }
    if (i === 13 && a < 0) {
      arm.position.y += 0.167 * m.tool;
      arm.rotation.x = 0.01 + 0.034 * wobble;
    }
    if (standard)
      standard.rotation.set(0.082 * run, 0.135 * sin(t * 3.1 + a), a * (0.056 + 0.056 * sin(t * 3.7 + a)));
    if (i === 15 && a > 0)
      arm.rotation.x = -0.95 + 0.24 * run + 0.99 * ease(0.49, 0.82, m.progress) - 0.87 * strike;
    if (i === 16) arm.rotation.z += a * (0.153 * run + 0.31 * strike);
    if (i === 17) {
      arm.rotation.z += 0.316;
      arm.rotation.y += a > 0 ? 0.18 : -0.571;
    }
    if (plough) {
      plough.rotation.x = -0.13 - 0.35 * load;
      plough.rotation.y = -a * 0.087;
    }
    if (i === 19 && a < 0) {
      arm.rotation.x = -0.125 - 0.105 * load;
      arm.position.y -= 0.097 * load;
    }
    if (spike) spike.position.y += 0.19 * (1 - load);
    if (piston) piston.scale.y = 1 + 0.17 * sin(PI * m.air) - 0.29 * m.landing;
    if (tool) {
      tool.rotation.y = a * (0.84 - 0.91 * m.tool);
      tool.rotation.z = a * (-0.452 + 0.611 * m.tool + 0.114 * wobble);
    }
    if (i === 22 && a > 0) {
      arm.rotation.x += 0.48 * load - 0.137 * strike;
      arm.rotation.z += 0.614 * load;
      arm.position.z += 0.173 * load - 0.231 * strike;
    }
    if (i === 23) {
      arm.rotation.x += 0.143 * brace;
      arm.position.z += 0.141 * recoil;
    }
    for (let k = 0; k < legs.length; k++) {
      const { leg, toe, strut } = legs[k];
      const cycle = pace + (a > 0 ? PI : 0) + k * PI;
      const step = run * sin(cycle),
        lift = run * max(0, cos(cycle));
      const bend = 0.73 * squat;
      leg.rotation.x = (i === 23 ? 0.286 : 0.471) * step + 0.143 * lift + bend;
      toe.rotation.x = -0.411 * lift - 1.91 * bend;
      leg.rotation.z = a * (i === 23 ? 0.132 * brace : 0.037 + 0.04 * squat);
      if (kneel && a < 0) {
        leg.rotation.x -= 0.817 * kneel;
        toe.rotation.x -= 0.237 * kneel;
      }
      if (i === 20 && m.air) {
        leg.rotation.x += a * 0.54 * sin(PI * m.air);
        toe.rotation.x -= 0.514 * sin(PI * m.air);
      }
      if (strut) {
        const stand = brace * (1 - tight);
        strut.position.x += a * (0.115 * stand - 0.137 - 0.142 * tight);
        strut.rotation.z = a * 0.153 * stand;
        leg.position.x -= a * 0.082 * tight;
      }
    }
  }
}

// Combat state is authoritative. Permanent deformation and the brief
// vulnerable interval are intentionally represented by separate mechanisms.
function boss(d, s, t, dt, m) {
  const { kind: i, j, limbs } = d;
  const { phase, weak, load, strike, stop } = m;
  const active = s.windup?.action;
  const pulse = sin(t * (i === 26 ? 5.7 + phase * 2.32 : 7));
  const overcharge = active === 'rupture' ? load * (0.23 + 0.15 * sin(t * 22)) : 0;
  j.core.scale.setScalar(0.31 + 0.105 * phase + 0.054 * pulse + weak * (0.938 + 0.09 * pulse) + overcharge);
  if (i === 24) {
    m.rotation = (m.rotation - dt * (2.52 + phase * 3.1 + load * 14 + strike * 21)) % (2 * PI);
    j.mill.rotation.z = m.rotation;
    const rush = s.dash ? 1 : 0;
    j.torso.rotation.x -= 0.162 * load + 0.144 * rush;
    j.torso.rotation.y += 0.161 * phase * stop + 0.37 * strike;
    j.armL.rotation.x += 0.32 * load - 0.253 * strike;
    j.armR.rotation.x += active === 'cannon' ? 0.132 * load : 0.058 * strike;
    j.armL.rotation.z -= 0.293 * load;
  } else if (i === 25) {
    j.torso.rotation.x -= 0.058 * load;
    j.head.rotation.x += active === 'summon' ? 0.316 * load : 0.065 * load;
    j.torso.position.z -= 0.069 * load;
  } else {
    const disorder = phase * 0.042 * sin(5 * t);
    j.torso.rotation.x += 0.072 - 0.039 * phase;
    j.torso.rotation.z += disorder;
    j.armL.rotation.x += 0.114 + 0.482 * load - 0.572 * strike;
    j.armR.rotation.x += 0.076 * phase + 0.158 * load;
    j.halo.rotation.z = t * (0.14 + phase * 0.232) + 0.131 * load;
    for (let k = 0; k < 5; k++) {
      const ray = j['ray' + k],
        a = k * PI * 0.4 + 0.414;
      const offset = 0.015 * phase * (1 + sin(t * 4 + k)) + 0.079 * weak + 0.064 * load;
      ray.position.set(sin(a) * offset, cos(a) * offset, 0.047 * phase * cos(t * 5 + k));
      ray.rotation.z = disorder * sin(k * 3);
      ray.scale.setScalar(1 + 0.057 * phase + 0.082 * weak);
    }
  }
  for (const { a, plate, drive } of limbs) {
    if (i === 25) {
      plate.rotation.set(
        -0.08 * phase,
        -a * (0.204 * phase + 0.34 * weak),
        -a * (0.132 * phase + 0.724 * weak)
      );
      plate.position.x += a * (0.027 * phase + 0.079 * weak);
    } else {
      plate.rotation.y = -a * (0.226 * phase + 0.99 * weak);
      plate.position.x += a * (0.061 * phase + 0.126 * weak);
      plate.rotation.z = a * (0.093 * phase + 0.161 * weak + 0.032 * phase * sin(6 * t + a));
    }
    if (drive) {
      drive.position.z -= 0.026 * phase + 0.052 * weak;
      drive.rotation.x = 0.168 * phase * stop;
    }
  }
}

function entrance(d, m) {
  const { j, limbs, kind: i } = d;
  const f = m.entrance;
  if (f === null || f >= 0.99) return;
  const weight = 1 - ease(0.875, 0.99, f);
  const blend = (v, target) => v + (target - v) * weight;
  if (i === 24) {
    const drop = ease(0.035, 0.302, f) * (1 - ease(0.63, 0.799, f));
    const stamp = ease(0, 0.081, f) * (1 - ease(0.082, 0.19, f));
    const lean = ease(0.656, 0.87, f);
    // Move the loaded shoulder with the whole torso, keeping the mill hub
    // bolted to its fixed mount and clear of the supporting left foot.
    j.torso.position.x -= weight * 0.1123 * drop;
    j.torso.position.z -= weight * 0.22876 * drop;
    j.torso.position.y = blend(j.torso.position.y, 0.853 - 0.35326 * drop);
    j.torso.rotation.x = blend(j.torso.rotation.x, -0.43 * drop - 0.225 * lean);
    j.torso.rotation.y *= 1 - weight;
    j.torso.rotation.z *= 1 - weight;
    j.hips.position.y = blend(j.hips.position.y, 0.853 - 0.154 * drop);
    j.head.rotation.x = blend(j.head.rotation.x, 0.214 * drop + 0.143 * lean);
    for (const { a, arm, legs } of limbs) {
      const knee = 0.665 * drop,
        boot = a > 0 ? stamp : 0;
      const { leg, toe } = legs[0];
      leg.rotation.x = blend(leg.rotation.x, knee + 0.83 * boot);
      toe.rotation.x = blend(toe.rotation.x, -1.85 * knee - 1.34 * boot);
      leg.rotation.z = blend(leg.rotation.z, 0);
      arm.rotation.x = blend(
        arm.rotation.x,
        a < 0 ? 0.091 - 0.101 * drop + 0.172 * lean : 0.127 + 0.343 * drop + 0.341 * lean
      );
      arm.rotation.y = blend(arm.rotation.y, a < 0 ? 0.35 * drop : -0.086);
      arm.rotation.z = blend(arm.rotation.z, a * 0.248 * lean);
      arm.position.z -= weight * 0.115 * lean;
    }
    // The disc face stays vertical while the shoulder and elbow lower.
    j.mill.rotation.set(0.44 * drop, -0.35 * drop, j.mill.rotation.z, 'YXZ');
    const q = max(0, f - 0.32);
    // Integrate the spin-up, steady contact and coast. Continue from this
    // exact phase after the camera hands control back to the player.
    const coast = max(0, q - 0.363);
    m.rotation = (-(q < 0.074 ? (q * q) / 0.148 : q - 0.037) * 121.4 + coast * coast * 183) % (2 * PI);
    j.mill.rotation.z = m.rotation;
  } else if (i === 25) {
    const climb = ease(0.075, 0.54, f),
      air = ease(0.54, 0.62, f) * (1 - ease(0.72, 0.79, f)),
      land = ease(0.79, 0.805, f) * (1 - ease(0.81, 0.875, f));
    const crest = ease(0.56, 0.764, f);
    j.torso.rotation.x = blend(j.torso.rotation.x, 0.33 * (1 - climb) + 0.06 * air - 0.112 * land);
    j.torso.position.y = blend(j.torso.position.y, 0.76 + 0.124 * (1 - climb) - 0.094 * land);
    j.head.rotation.x += weight * (0.143 * climb - 0.096 * land);
    for (const { a, claw, legs, plate, jaw } of limbs) {
      const hook = ease(0.017 + (a > 0 ? 0.073 : 0), 0.23, f);
      claw.rotation.x = blend(claw.rotation.x, 0.74 * (1 - hook) + 0.41 * (1 - climb) - 0.129 * land);
      claw.rotation.y = blend(claw.rotation.y, -a * (0.381 - 0.181 * climb));
      claw.position.z -= weight * (0.253 * (1 - climb) - 0.12 * air);
      claw.position.y += weight * 0.147 * (1 - climb);
      jaw.rotation.y -= a * weight * 0.51 * crest;
      plate.rotation.z -= a * weight * 0.59 * crest;
      for (let k = 0; k < 3; k++) {
        const step = 0.805 + k * 0.012 + (a > 0 ? 0.006 : 0);
        const flex = ease(step - 0.015, step, f) * (1 - ease(step, 0.875, f));
        legs[k].leg.rotation.z +=
          a * weight * (0.287 * (1 - ease(0.25, 0.54, f)) + 0.197 * air + 0.168 * flex);
        legs[k].toe.rotation.x += weight * (0.29 * air + 0.183 * flex);
      }
    }
  } else {
    const ready = ease(0.593, 0.811, f),
      core = ease(0.492, 0.766, f);
    for (let k = 0; k < 5; k++) {
      const ray = j['ray' + k],
        a = k * PI * 0.4 + 0.414;
      const v = 1 - ease(0.037 * k, 0.408 + k * 0.035, f);
      ray.position.set(0.477 * v * sin(a), 0.477 * v * cos(a), -0.15 * v);
      ray.rotation.z = weight * v * 0.431;
      ray.scale.setScalar(1 - 0.87 * v);
    }
    j.halo.rotation.z += weight * (1 - ease(0.02, 0.55, f)) * 1.46;
    j.head.rotation.x -= weight * 0.257 * (1 - ready);
    j.armR.rotation.x = blend(j.armR.rotation.x, -0.712 + 0.956 * ready);
    j.armL.rotation.z -= weight * 0.287 * core;
    j.core.scale.setScalar(blend(j.core.scale.x, 0.245 + 0.734 * core));
    for (const { plate, a } of limbs) plate.position.x += weight * a * 0.071 * core;
  }
}

function impact(d, s, m) {
  const { j, limbs, kind: i } = d;
  const e = s.impactState;
  const age = e ? clamp(e.age / max(0.001, e.duration)) : 0;
  const impulse = e
    ? (1 - age) ** 2 * (0.87 + 0.74 * sin(age * PI * 2)) * min(1.45, 0.36 + e.force)
    : s.hit || 0;
  if (!(impulse > 0)) return;
  const side = (e?.side || ((s.hitCount || 0) % 2 ? 1 : -1)) > 0 ? 1 : -1;
  const h = e?.height ?? 0.58;
  const limb = limbs[side > 0 ? 1 : 0];
  const shield = e?.material === 'shield';
  const armour = shield || e?.material === 'metal' || e?.material === 'chitin' || i === 3;
  const boss = i >= 24;
  const give = impulse * (boss ? 0.056 : armour ? 0.53 : 1) * (1 - 0.642 * m.mass);
  // Protect the silhouette of a telegraphed attack. Patched armour twists
  // locally while a small unarmoured creature can buckle at the hip.
  const deflect = give * (m.wind ? 0.47 : 1);
  j.torso.rotation.y -= side * deflect * (armour ? 0.37 : 0.248);
  j.torso.rotation.z += side * deflect * (i === 0 ? 0.45 : 0.189);
  j.torso.rotation.x += deflect * 0.19;
  j.torso.position.y -= deflect * (i === 0 ? 0.142 : 0.083);
  if (h > 0.69) j.head.rotation.x += impulse * (boss ? 0.071 : 0.218);
  if (h < 0.39) limb.legs[0].leg.rotation.x += deflect * 0.221;
  if (limb.arm) limb.arm.rotation.z += side * impulse * (shield ? 0.286 : boss ? 0.045 : 0.096);
  if (limb.claw) limb.claw.rotation.y -= side * impulse * (boss ? 0.067 : 0.136);
  if (limb.mantle) limb.mantle.rotation.y -= side * impulse * 0.37;
  if (limb.plate) {
    limb.plate.position.z += 0.062 * impulse;
    limb.plate.rotation.x += 0.148 * impulse;
    if (e?.material === 'core') j.core.scale.multiplyScalar(1 - 0.127 * impulse);
  }
  if (i === 0) limb.legs[1].leg.rotation.z += side * 0.42 * give;
}

export function animateInvader(d, s, t, dt) {
  const { kind: i, j } = d;
  const m = state(d, s, t, dt),
    b = m.crew ? 0.853 : 0.76;
  // Restore local transforms even after a skipped entrance. Keep detached
  // shell scales and the rigid-body solver's matrices under their own control.
  for (const part of d.rest) {
    const bone = part.bone;
    bone.position.set(part.x, part.y, part.z);
    bone.rotation.set(0, 0, 0);
  }
  d.fall += ((s.dead ? 1 : 0) - d.fall) * (1 - exp(-dt * 7));
  const stride = sin(m.pace) * m.run;
  j.hips.position.y = b - 0.34 * d.fall;
  j.hips.rotation.z = 0.42 * d.fall;
  j.torso.position.y = b + 0.013 * m.wobble + 0.033 * abs(stride) - 0.48 * d.fall;
  j.torso.rotation.set(
    (m.crew ? -0.062 : 0.012) + 0.023 * m.wobble + 0.081 * m.recoil - 0.747 * d.fall,
    0.093 * m.run * cos(m.pace),
    0.067 * stride + 0.606 * d.fall
  );
  j.head.rotation.set(0.032 * cos(t * 3.7) - 0.061 * m.load, -0.101 * sin(1.8 * t + i), 0.027 * m.wobble);
  if (m.crew) armour(d, s, t, m);
  else insect(d, s, t, m);
  if (i >= 24) {
    boss(d, s, t, dt, m);
    entrance(d, m);
  }
  impact(d, s, m);
  contact(d, m);
}

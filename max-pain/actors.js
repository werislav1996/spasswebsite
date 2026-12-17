'use strict';
(() => {
  const T = THREE,
    { guns, clamp } = Pain,
    pi = Math.PI,
    V = T.Vector3;
  const mix = (a, b, f) => a + (b - a) * f;
  // MP_RIG. Joint endpoints and both grips are solved in the same local space.
  // The upper body can roll into a dive without taking the weapon aim with it.
  function actor(kit, kind = 'martin') {
    const { group, box, oval, bar, face } = kit,
      root = group(),
      martin = kind === 'martin',
      bot = kind === 'B',
      heavy = kind === 'H';
    const coat = martin
      ? 0x171e29
      : {
          W: 0x48566a,
          R: 0x8c3131,
          H: 0x4a554f,
          S: 0x4e5158,
          M: 0x437463,
          B: 0x7b8795,
          E: 0x33283e,
          diana: 0x322836,
          lara: 0xae8968,
          cook: 0xddd8ba,
        }[kind];
    const skin = bot ? 0x454c55 : 0xb47e67,
      boots = 0x13161c,
      steel = 0x586477,
      denim = martin ? 0x303d56 : 0x252d37;
    const chest = group(root),
      head = group(root),
      hips = group(root);
    const bodyWidth = heavy ? 0.66 : 0.51;
    bar(chest, 0, 0.29, 0, bodyWidth, 0.61, 0.335, coat, 0.81);
    oval(chest, 0, 0.5, 0, bodyWidth + 0.11, 0.25, 0.36, coat);
    box(chest, 0, 0.01, 0, 0.46, 0.085, 0.345, boots);
    box(chest, 0, 0.01, -0.176, 0.11, 0.06, 0.025, steel);
    oval(hips, 0, 0, 0, 0.415, 0.25, 0.32, denim);
    const tails = [];
    if (martin) {
      for (const s of [-1, 1]) {
        const tail = group(chest);
        tail.position.set(0.124 * s, 0.036, 0.011);
        tails.push(tail);
        bar(tail, 0, -0.274, 0.025, 0.345, 0.644, 0.391, coat, 0.784);
        box(tail, 0, -0.275, 0.177, 0.258, 0.58, 0.051, coat);
        box(tail, 0, -0.578, 0.182, 0.274, 0.023, 0.055, 0x2b3544);
        const flap = box(chest, 0.112 * s, 0.43, -0.176, 0.11, 0.37, 0.045, 0x313844);
        flap.rotation.z = -0.36 * s;
        const collar = box(chest, 0.18 * s, 0.62, 0.03, 0.11, 0.167, 0.315, 0x222d3b);
        collar.rotation.z = -s * 0.36;
        box(chest, 0.196 * s, 0.19, -0.1, 0.123, 0.035, 0.14, boots);
        box(chest, 0.14 * s, 0.48, 0.139, 0.26, 0.026, 0.08, 0x38404a);
      }
      box(chest, 0, 0.318, 0.168, 0.014, 0.56, 0.012, 0x353e4d);
      box(chest, 0, 0.25, -0.17, 0.117, 0.4, 0.027, 0x101316);
      const slip = box(chest, 0.231, 0.24, -0.153, 0.08, 0.119, 0.016, 0xe6d8b3);
      slip.rotation.z = -0.23;
      for (let i = 0; i < 3; i++) box(chest, -0.07, 0.13 + i * 0.103, -0.177, 0.029, 0.029, 0.03, steel);
    } else {
      box(chest, 0, 0.34, -0.153, bodyWidth * 0.84, 0.362, 0.099, bot ? steel : 0x242c38);
      box(chest, 0, 0.43, -0.21, 0.22, 0.055, 0.023, kind === 'M' ? 0x73ffaf : 0xeb4638, true);
      for (let i = -1; i <= 1; i++) box(chest, 0.13 * i, 0.208, -0.215, 0.109, 0.155, 0.056, coat);
    }
    bar(chest, 0, 0.63, 0, 0.172, 0.19, 0.178, skin);
    if (martin || kind === 'diana' || kind === 'lara' || kind === 'cook') {
      oval(head, 0, 0, 0, 0.325, 0.413, 0.349, skin);
      for (const s of [-1, 1]) oval(head, s * 0.153, -0.025, 0.004, 0.052, 0.105, 0.063, skin);
      oval(head, 0, 0.075, 0.042, 0.356, 0.318, 0.342, martin ? 0x412c21 : 0x33231e);
      oval(head, 0, 0.001, 0.092, 0.323, 0.29, 0.233, 0x35251e);
      for (let i = 0; i < 8; i++) {
        const strand = oval(
          head,
          (i - 3.5) * 0.034,
          0.143 - Math.abs(i - 3.5) * 0.011,
          0.116,
          0.059,
          0.122,
          0.082,
          i % 2 ? 0x453126 : 0x4c3526,
        );
        strand.rotation.z = -0.37;
        strand.rotation.x = -0.16;
      }
      if (kind !== 'cook') face(head, kind, 0, 0, -0.18, 0.339, 0.426);
      else {
        box(head, 0, 0.144, 0, 0.353, 0.101, 0.37, 0xf5f2df);
        box(head, 0, -0.068, -0.168, 0.2, 0.032, 0.034, boots);
      }
    } else {
      oval(head, 0, 0, 0, 0.36, 0.431, 0.383, boots);
      bar(head, 0, 0.105, 0, 0.396, 0.207, 0.416, coat, 0.91);
      box(head, 0, 0.012, -0.157, 0.305, bot ? 0.105 : 0.067, 0.081, bot ? 0xf64422 : 0xac6245, true);
      box(head, 0, -0.104, -0.153, 0.181, 0.086, 0.097, steel);
    }
    const legs = [],
      arms = [];
    for (const s of [-1, 1]) {
      const thigh = bar(root, 0, 0, 0, 0.209, 1, 0.241, denim, 1.25),
        calf = bar(root, 0, 0, 0, 0.16, 1, 0.188, denim, 1.17);
      const foot = group(root);
      box(foot, 0, -0.048, -0.042, 0.197, 0.144, 0.344, boots);
      box(foot, 0, -0.12, -0.05, 0.209, 0.046, 0.371, 0x292724);
      oval(foot, 0, 0.023, 0, 0.185, 0.234, 0.207, boots);
      legs.push({ s, thigh, calf, foot, knee: oval(root, 0, 0, 0, 0.192, 0.194, 0.201, denim) });
      const upper = bar(root, 0, 0, 0, 0.173, 1, 0.184, coat, 1.26),
        lower = bar(root, 0, 0, 0, 0.153, 1, 0.161, coat, 1.08);
      const hand = group(root),
        weapon = group(hand);
      oval(hand, 0, 0, 0, 0.13, 0.15, 0.164, martin ? skin : boots);
      const receiver = box(weapon, 0, 0.102, -0.093, 0.091, 0.112, 0.31, 0x343c4b);
      box(weapon, 0, 0.047, -0.006, 0.084, 0.181, 0.081, boots).rotation.x = 0.19;
      const muzzle = box(weapon, 0, 0.108, 0, 0.061, 0.064, 0.17, steel);
      const clip = box(weapon, 0, 0.008, -0.17, 0.068, 0.199, 0.089, 0x15181d);
      const scope = bar(weapon, 0, 0.204, -0.24, 0.066, 0.31, 0.066, 0x232933);
      scope.rotation.x = pi / 2;
      const flash = oval(weapon, 0, 0.11, -0.36, 0.13, 0.13, 0.38, 0xffcb6b, true);
      arms.push({
        s,
        upper,
        lower,
        hand,
        weapon,
        receiver,
        muzzle,
        clip,
        scope,
        flash,
        elbow: oval(root, 0, 0, 0, 0.172, 0.167, 0.172, coat),
      });
    }
    const up = new V(0, 1, 0);
    function limb(m, a, b) {
      const v = b.clone().sub(a);
      m.position.copy(a).lerp(b, 0.5);
      m.scale.y = v.length() + 0.057;
      m.quaternion.setFromUnitVectors(up, v.normalize());
    }
    function pose(p) {
      const state = p.pose,
        t = p.poseTime || 0,
        stride = p.stride || 0,
        walking = (p.moving || 0) * (state && state !== 'walk' ? 0 : 1);
      const dive =
        state === 'fly'
          ? clamp(t * 4, 0, 1)
          : state === 'slide' || state === 'prone'
            ? 1
            : state === 'rise'
              ? clamp(1 - t / 0.39, 0, 1)
              : 0;
      const roll = state === 'roll' ? Math.sin((pi * t) / 0.51) : 0,
        angle = (p.diveYaw || 0) - p.yaw;
      const sx = Math.sin(angle),
        sz = -Math.cos(angle),
        duck = p.duck ? 1 : 0,
        bob = Math.sin(stride * 2) * walking * 0.032;
      const height = mix(0.923 + bob - 0.31 * duck - 0.44 * roll, state === 'fly' ? 0.68 : 0.245, dive);
      const hip = new V(-sx * 0.15 * dive, height, -sz * 0.15 * dive);
      root.rotation.y = -p.yaw;
      root.rotation.x = p.dead ? Math.min(1, p.dead * 3) * -1.53 : 0;
      root.scale.setScalar(bot ? 0.82 : heavy ? 1.12 : 1);
      root.position.set(p.x, p.y, p.z);
      hips.position.copy(hip);
      chest.position.copy(hip);
      chest.rotation.set(
        -0.1 -
          0.18 * duck -
          (p.sprint || 0) * 0.16 +
          sz * dive * 1.24 +
          (p.hurt || 0) * 0.74 +
          (roll ? (-2 * pi * t) / 0.51 : 0),
        -0.12 + Math.sin(stride) * walking * 0.08,
        -sx * dive * 1.21,
        'ZXY',
      );
      const neck = new V(0, 0.786, -0.022).applyQuaternion(chest.quaternion).add(hip);
      head.position.copy(neck);
      head.rotation.set((p.pitch || 0) * 0.68 + sz * dive * 0.24, 0, -sx * dive * 0.44);
      for (const [i, tail] of tails.entries())
        tail.rotation.set(
          -0.077 - (p.sprint || 0) * 0.47 + 0.17 * walking * Math.sin(stride + i * pi) + sz * dive * 0.42,
          0,
          (i ? 1 : -1) * (0.06 + 0.135 * walking) + sx * dive * 0.4,
        );
      const forward = martin ? ((p.vx || 0) * Math.sin(p.yaw) - (p.vz || 0) * Math.cos(p.yaw)) / 4.3 : 1;
      const side = martin ? ((p.vx || 0) * Math.cos(p.yaw) + (p.vz || 0) * Math.sin(p.yaw)) / 4.3 : 0;
      for (const { s, thigh, calf, foot, knee } of legs) {
        const step = Math.sin(stride) * s * walking,
          lift = Math.max(0, Math.cos(stride) * s) * walking;
        const start = hip.clone().add(new V(s * 0.111, 0, 0));
        const end = new V(
          s * 0.14 + 0.22 * step * side,
          0.148 + lift * 0.2 + 0.11 * roll,
          -0.285 * step * forward + 0.13 * duck,
        );
        end.lerp(
          new V(-sx * 0.95 + s * 0.169, state === 'fly' ? 0.49 + s * 0.104 : 0.15, -sz * 0.95 + 0.12 * s),
          dive,
        );
        const bend = start.clone().lerp(end, 0.5);
        bend.z -= 0.067 + 0.2 * lift + 0.26 * duck + 0.24 * roll;
        bend.y += 0.04 * walking + 0.117 * dive;
        knee.position.copy(bend);
        limb(thigh, start, bend);
        limb(calf, bend, end);
        foot.position.copy(end);
        foot.rotation.x = lift * 0.39 + dive * sz;
      }
      const w = guns[p.gun ?? (bot ? 5 : 7)],
        load = p.reload ? Math.sin((pi * p.reload) / w.load) : 0;
      const aim = (p.pitch || 0) + 0.62 * (p.kick || 0) - 1.1 * load - (p.swap || 0) * 2.9;
      const direction = new V(0, Math.sin(aim), -Math.cos(aim)),
        shoulder = new V(0, 0.49, 0).applyQuaternion(chest.quaternion).add(hip);
      const grip = shoulder.clone().addScaledVector(direction, w.length > 0.52 ? 0.402 : 0.608);
      grip.x += w.dual ? 0.29 : 0.128;
      grip.y += 0.044;
      for (const a of arms) {
        const s = a.s,
          start = new V(s * (bodyWidth * 0.51), 0.504, 0).applyQuaternion(chest.quaternion).add(hip);
        const end = grip.clone();
        if (s < 0) {
          if (w.dual) end.x -= 0.58;
          else {
            end.x -= 0.067;
            end.y -= 0.029;
            end.addScaledVector(direction, w.length > 0.5 ? 0.24 : 0.051);
          }
          end.y -= load * 0.2;
        }
        if (!martin && !rolesFor(kind)) end.copy(start).add(new V(s * 0.067, -0.59, -0.097));
        const elbow = start.clone().lerp(end, 0.5);
        elbow.y -= Math.sqrt(Math.max(0.003, 0.1225 - start.distanceToSquared(end) * 0.25)) * 0.8;
        elbow.x += s * (0.09 + load * 0.14);
        a.elbow.position.copy(elbow);
        limb(a.upper, start, elbow);
        limb(a.lower, elbow, end);
        a.hand.position.copy(end);
        a.hand.rotation.x = aim;
        a.weapon.visible = (martin || rolesFor(kind)) && (s > 0 || w.dual);
        a.muzzle.scale.z = w.length * 0.56;
        a.muzzle.position.z = -w.length * 0.72;
        a.receiver.scale.z = w.length * 0.62;
        a.receiver.position.z = -w.length * 0.27;
        a.receiver.scale.x = w.id >= 10 ? 0.195 : 0.092;
        a.receiver.scale.y = w.id >= 10 ? 0.18 : 0.111;
        a.scope.visible = w.id === 8;
        a.clip.visible = w.id >= 5 && w.id <= 9;
        a.flash.position.z = -w.length - 0.083;
        a.flash.visible = p.kick > 0.065 && (!w.dual || (p.ammo[w.id][0] % 2 ? -1 : 1) === s);
      }
    }
    return { root, pose };
  }
  function rolesFor(k) {
    return !!Pain.roles[k];
  }
  Pain.actor = actor;
})();

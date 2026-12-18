'use strict';
(() => {
  const T = THREE,
    { guns, clamp } = Pain,
    pi = Math.PI,
    V = T.Vector3;
  const mix = (a, b, f) => a + (b - a) * f;
  // All parts are created before the first instanced draw. Only the equipped
  // variant is visible. Local -Z is the muzzle axis, Y the slide height.
  function hardware(k, hand) {
    const { box, bar, oval, group } = k,
      steel = 0x82909b,
      black = 0x181c22,
      wood = 0x854127,
      brass = 0xd6a350;
    const kits = guns.map((w) => {
      const id = w.id,
        L = w.length,
        body = group(hand),
        action = group(body);
      const tube = (parent, x, y, z, r, d, c) => {
        const m = bar(parent, x, y, z, r, d, r, c);
        m.rotation.x = pi / 2;
        return m;
      };
      if (w.melee) {
        const bat = id === 12,
          c = bat ? 0xc78a4a : steel;
        bar(body, 0, 0.32, 0, 0.063, L, 0.063, c, bat ? 1.92 : 1);
        for (let i = 0; i < 6; i++) bar(body, 0, -0.14 + 0.034 * i, 0, 0.082, 0.022, 0.082, black);
        bar(body, 0, 0.28 + L * 0.5, 0, bat ? 0.126 : 0.095, 0.071, bat ? 0.126 : 0.095, bat ? wood : black);
        if (!bat) tube(body, 0, 0.71, -0.055, 0.093, 0.16, steel);
      } else if (w.thrown) {
        (id === 21 ? box : oval)(action, 0, 0.045, -0.073, 0.17, 0.17, 0.17, id === 21 ? steel : 0xf24921);
        bar(action, 0, 0.045, -0.073, 0.22, 0.034, 0.22, brass);
      } else if ([11, 23, 25].includes(id)) {
        const twin = id === 23,
          burger = id === 11;
        const color = twin ? brass : burger ? 0xad2921 : 0x2e6375;
        for (const side of twin ? [-1, 1] : [0]) {
          const x = side * 0.092,
            r = twin ? 0.166 : 0.245;
          tube(action, x, 0.11, -L * 0.61, r, L * 0.77, color);
          for (let i = 0; i < 4; i++) tube(action, x, 0.11, -L * (0.46 + i * 0.16), r + 0.018, 0.025, steel);
          tube(action, x, 0.11, -L, r * 0.8, 0.025, black);
        }
        box(body, 0, 0.045, -0.14, 0.24, 0.16, 0.27, wood);
        if (burger) {
          for (const [j, c] of [0xd18833, 0x692714, 0x71a72c, 0xffcd41, 0xf1af51].entries())
            oval(action, 0, 0.22 + j * 0.045, -0.22, 0.31, j === 4 ? 0.135 : 0.064, 0.31, c);
          for (let i = 0; i < 7; i++)
            oval(
              action,
              Math.sin(i * 4) * 0.082,
              0.46,
              -0.22 + Math.cos(i * 4) * 0.086,
              0.026,
              0.014,
              0.045,
              0xffefd7,
            );
        } else if (!twin) {
          bar(action, 0, 0.3, -0.24, 0.237, 0.27, 0.237, color);
          for (const y of [0.17, 0.43]) bar(action, 0, y, -0.24, 0.25, 0.032, 0.25, steel);
          oval(action, 0, 0.316, -0.11, 0.095, 0.082, 0.02, 0xf6ebca);
        } else {
          bar(action, 0, 0.27, -0.29, 0.165, 0.09, 0.165, steel);
          oval(action, 0, 0.34, -0.29, 0.189, 0.091, 0.19, brass);
          bar(action, 0, 0.398, -0.29, 0.054, 0.065, 0.054, black);
        }
      } else if ([0, 1, 2, 14, 15, 24].includes(id)) {
        const heavy = id >= 14;
        box(
          action,
          0,
          0.157,
          -L * 0.34,
          0.104,
          0.049,
          L * 0.88,
          id === 24 ? brass : heavy ? steel : 0x485263,
        );
        for (let i = 0; i < 4; i++) box(action, 0, 0.155, 0.019 - i * 0.018, 0.11, 0.051, 0.006, black);
        box(action, 0, 0.19, -L * 0.71, 0.025, 0.023, 0.019, 0xf94d33, true);
        box(body, 0, 0.032, -0.099, 0.056, 0.02, 0.112, steel);
        box(body, 0, 0.068, -0.153, 0.047, 0.076, 0.019, steel);
        if (id === 2) tube(body, 0, 0.1, -0.103, 0.163, 0.126, steel);
        if (heavy) box(body, 0, -0.022, 0, 0.097, 0.141, 0.074, id === 24 ? 0x932435 : wood);
      } else {
        const rifle = [7, 8, 9, 17, 18, 19].includes(id);
        if (L > 0.6)
          box(body, 0, 0.077, 0.148, 0.106, 0.127, 0.32, [3, 8, 18, 20].includes(id) ? wood : black);
        if (id === 4) for (const x of [-0.043, 0.043]) tube(action, x, 0.1, -0.32, 0.08, 0.44, steel);
        if (id === 3 || rifle) {
          box(action, 0, 0.064, -L * 0.58, 0.132, 0.11, 0.25, [3, 8, 18].includes(id) ? wood : black);
          for (let i = 0; i < 5; i++)
            box(action, 0, 0.06, -L * 0.58 + 0.047 * i - 0.096, 0.14, 0.114, 0.014, 0x474648);
        }
        if (id === 16 || id === 10 || id === 9) bar(body, 0, -0.042, -0.21, 0.25, 0.18, 0.25, black);
        if (id === 20 || id === 10) tube(action, 0, 0.115, -L * 0.68, 0.205, L * 0.65, 0x46534c);
        if (id === 18) box(body, 0, -0.117, -0.206, 0.08, 0.145, 0.095, black).rotation.x = 0.48;
        if (id === 17) tube(body, 0, 0.21, -0.195, 0.119, 0.179, steel);
        if (w.scope) tube(body, 0, 0.202, -0.113, 0.078, 0.019, 0xdd3c23);
        if (id === 5 || id === 6) box(body, 0, 0.1, -0.08, 0.127, 0.137, 0.32, 0x292d35);
      }
      return { body, action };
    });
    function show(w, p, s, load) {
      if (show.prev) show.prev.visible = false;
      const { body, action } = kits[w.id];
      show.prev = body;
      body.visible = true;
      const kick = (p.hand === s ? p.kick : 0) || 0;
      action.position.z = kick * (w.id === 3 ? 1.1 : 0.37);
      action.rotation.x = w.id === 23 || w.id === 4 || w.id === 20 ? load * 0.66 : 0;
      action.rotation.z = w.id === 11 ? kick * 3.6 : w.id === 25 ? load * pi * 2 : 0;
      if (w.thrown) action.visible = p.swing < 0.16;
    }
    for (const kit of kits) kit.body.visible = false;
    return show;
  }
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
    const tails = [],
      indicators = [];
    if (martin) {
      for (const s of [-1, 1]) {
        const tail = group(chest);
        tail.position.set(0.124 * s, 0.036, 0.011);
        tails.push(tail);
        bar(tail, 0, -0.274, 0.025, 0.345, 0.644, 0.391, coat, 0.784);
        box(tail, 0, -0.275, 0.177, 0.258, 0.58, 0.051, coat);
        box(tail, 0, -0.578, 0.182, 0.274, 0.023, 0.055, 0x52657b);
        const flap = box(chest, 0.112 * s, 0.43, -0.176, 0.11, 0.37, 0.045, 0x313844);
        flap.rotation.z = -0.36 * s;
        const collar = box(chest, 0.18 * s, 0.62, 0.03, 0.11, 0.167, 0.315, 0x222d3b);
        collar.rotation.z = -s * 0.36;
        box(chest, 0.196 * s, 0.19, -0.1, 0.123, 0.035, 0.14, boots);
        box(chest, 0.14 * s, 0.48, 0.139, 0.26, 0.026, 0.08, 0x38404a);
      }
      box(chest, 0, 0.318, 0.168, 0.014, 0.56, 0.012, 0x4d6075);
      box(chest, 0, 0.25, -0.17, 0.117, 0.4, 0.027, 0x101316);
      const slip = box(chest, 0.231, 0.24, -0.153, 0.08, 0.119, 0.016, 0xe6d8b3);
      slip.rotation.z = -0.23;
      for (let i = 0; i < 3; i++) box(chest, -0.07, 0.13 + i * 0.103, -0.177, 0.029, 0.029, 0.03, steel);
    } else {
      box(chest, 0, 0.34, -0.153, bodyWidth * 0.84, 0.362, 0.099, bot ? steel : 0x242c38);
      const badge = box(chest, 0, 0.43, -0.21, 0.22, 0.055, 0.023, kind === 'M' ? 0x73ffaf : 0xeb4638, true);
      if (bot) indicators.push(badge);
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
      const visor = box(
        head,
        0,
        0.012,
        -0.157,
        0.305,
        bot ? 0.105 : 0.067,
        0.081,
        bot ? 0xf64422 : 0xac6245,
        true,
      );
      if (bot) indicators.push(visor);
      box(head, 0, -0.104, -0.153, 0.181, 0.086, 0.097, steel);
    }
    const legs = [],
      arms = [];
    for (const s of [-1, 1]) {
      const thigh = bar(root, 0, 0, 0, 0.209, 1, 0.241, denim, 1.25),
        calf = bar(root, 0, 0, 0, 0.16, 1, 0.188, denim, 1.17);
      const foot = group(root);
      box(foot, 0, -0.048, -0.042, 0.197, 0.144, 0.344, boots);
      if (martin) box(foot, 0, -0.086, 0.132, 0.194, 0.027, 0.016, 0x57657b);
      box(foot, 0, -0.12, -0.05, 0.209, 0.046, 0.371, 0x292724);
      oval(foot, 0, 0.023, 0, 0.185, 0.234, 0.207, boots);
      legs.push({ s, thigh, calf, foot, knee: oval(root, 0, 0, 0, 0.192, 0.194, 0.201, denim) });
      const upper = bar(root, 0, 0, 0, 0.173, 1, 0.184, coat, 1.26),
        lower = bar(root, 0, 0, 0, 0.153, 1, 0.161, coat, 1.08);
      const hand = group(root),
        weapon = group(hand);
      oval(hand, 0, 0, 0, 0.13, 0.15, 0.164, martin ? skin : boots);
      const receiver = box(weapon, 0, 0.102, -0.093, 0.091, 0.112, 0.31, 0x526177);
      const handle = box(weapon, 0, 0.047, -0.006, 0.084, 0.181, 0.081, boots);
      handle.rotation.x = 0.19;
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
        handle,
        detail: martin ? hardware(kit, weapon) : null,
        muzzle,
        clip,
        scope,
        flash,
        elbow: oval(root, 0, 0, 0, 0.172, 0.167, 0.172, coat),
      });
    }
    // Rotate the tucked skeleton about the shoulder in the launch frame.
    // All limbs and the weapon share this pivot. Keep the world origin at the feet.
    const pivot = group(root),
      skeleton = group(pivot);
    for (const part of [...root.children]) if (part !== pivot) skeleton.add(part);
    const up = new V(0, 1, 0);
    function limb(m, a, b) {
      const v = b.clone().sub(a);
      m.position.copy(a).lerp(b, 0.5);
      m.scale.y = v.length() + 0.057;
      m.quaternion.setFromUnitVectors(up, v.normalize());
    }
    function pose(p) {
      for (const light of indicators) light.visible = !p.offline;
      const state = p.pose,
        t = p.poseTime || 0,
        stride = p.stride || 0,
        walking = (p.moving || 0) * (state && state !== 'walk' ? 0 : 1);
      const dive = Pain.diveBlend(p);
      const landing = state === 'fly' ? Pain.ease((t - 0.46) / (Pain.motion.flight - 0.46)) : 1;
      const hit = p.hurt || 0;
      const roll = Pain.rollBlend(p),
        turn = state === 'roll' ? Pain.ease(t / Pain.motion.roll) : 0,
        jump = state === 'jump' ? Math.max(0, 1 - Math.abs(p.vy) / Pain.motion.jump) : 0,
        compress = (p.land || 0) / 0.18,
        impact = (p.brace || 0) / 0.19,
        angle = (p.diveYaw || 0) - p.yaw;
      const sx = Math.sin(angle),
        sz = -Math.cos(angle),
        duck = p.duck ? 1 : 0,
        bob = Math.sin(stride * 2) * walking * 0.032;
      const height = mix(
        0.923 + bob - 0.31 * duck - 0.42 * roll - 0.16 * compress - 0.08 * jump,
        mix(0.68, 0.245, landing),
        dive,
      );
      const hip = new V(
        -sx * 0.15 * dive,
        height - (p.reaction === 'leg' ? hit * 1.06 : 0),
        -sz * 0.15 * dive,
      );
      root.rotation.y = -(state === 'roll' ? p.diveYaw : p.yaw);
      pivot.rotation.set(-2 * pi * turn, 0, -0.28 * roll, 'ZXY');
      pivot.position.set(0, 0.55, -0.17);
      skeleton.position.set(0, -0.55, 0.17);
      root.rotation.x = p.dead ? Math.min(1, p.dead * 3) * -1.53 : 0;
      root.rotation.z = p.dead ? 0 : (p.lean || 0) * hit * (p.reaction === 'body' ? 1.4 : 0.48);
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
          -0.76 * roll -
          0.21 * compress -
          0.19 * jump +
          0.22 * impact,
        -0.12 +
          Math.sin(stride) * walking * 0.08 +
          0.36 * roll +
          (p.landing === 2 ? 0.27 : (p.landing || 0) * 0.65) * dive * landing,
        -sx * dive * 1.21 + hit * (p.lean || 0) * 0.63,
        'ZXY',
      );
      const neck = new V(0.105 * roll, 0.786 - 0.116 * roll, -0.022 - 0.124 * roll)
        .applyQuaternion(chest.quaternion)
        .add(hip);
      neck.y = Math.max(0.24, neck.y);
      head.position.copy(neck);
      head.rotation.set(
        (p.reaction === 'head' ? hit * 1.9 : 0) +
          (p.pitch || 0) * (1 - roll) * 0.68 +
          sz * dive * 0.24 -
          1.52 * roll,
        0,
        -sx * dive * 0.44,
      );
      for (const [i, tail] of tails.entries()) {
        tail.scale.y = 1 - 0.65 * roll;
        tail.rotation.set(
          -0.077 -
            (p.sprint || 0) * 0.47 +
            0.17 * walking * Math.sin(stride + i * pi) +
            sz * dive * 0.42 +
            Math.sin(t * 15 + i) * dive * 0.16 -
            0.42 * jump -
            0.62 * roll,
          0,
          (i ? 1 : -1) * (0.06 + 0.135 * walking) + sx * dive * 0.4,
        );
      }
      const forward = martin ? ((p.vx || 0) * Math.sin(p.yaw) - (p.vz || 0) * Math.cos(p.yaw)) / 4.3 : 1;
      const side = martin ? ((p.vx || 0) * Math.cos(p.yaw) + (p.vz || 0) * Math.sin(p.yaw)) / 4.3 : 0;
      for (const { s, thigh, calf, foot, knee } of legs) {
        const step = Math.sin(stride) * s * walking,
          lift = Math.max(0, Math.cos(stride) * s) * walking;
        const start = hip.clone().add(new V(s * 0.111, 0, 0));
        const end = new V(
          s * 0.14 + 0.22 * step * side,
          0.148 + lift * 0.2 + 0.11 * roll + jump * (0.27 + s * 0.1),
          -0.285 * step * forward + 0.13 * duck + 0.22 * roll + jump * (0.1 + s * 0.19),
        );
        end.lerp(
          new V(-sx * 0.95 + s * 0.169, mix(0.49 + s * 0.104, 0.15, landing), -sz * 0.95 + 0.12 * s),
          dive,
        );
        const bend = start.clone().lerp(end, 0.5);
        bend.z -= 0.067 + 0.2 * lift + 0.26 * duck + 0.41 * roll + 0.25 * jump + 0.21 * compress;
        bend.y += 0.04 * walking + 0.117 * dive;
        knee.position.copy(bend);
        limb(thigh, start, bend);
        limb(calf, bend, end);
        foot.position.copy(end);
        foot.rotation.x = lift * 0.39 + dive * sz + jump * 0.41;
        foot.rotation.z = dive * (0.26 * sx + 0.15 * s);
      }
      const w = guns[p.gun ?? (bot ? 5 : 7)],
        load = p.reload ? Math.sin((pi * p.reload) / w.load) : 0;
      const swing = (p.swing || 0) / w.gap;
      const ready = p.aiming ? Pain.ease(p.aiming / 0.26) : 0;
      const aim =
        (!martin && rolesFor(kind) && !p.kick ? -0.39 * (1 - ready) : 0) +
        (p.pitch || 0) +
        (w.dual ? 0 : 0.62 * (p.kick || 0)) -
        1.1 * load -
        (p.swap || 0) * 2.9;
      const arc = Math.sin(pi * swing);
      const direction = new V(0, Math.sin(aim), -Math.cos(aim)),
        shoulder = new V(0, 0.49, 0).applyQuaternion(chest.quaternion).add(hip);
      const grip = shoulder.clone().addScaledVector(direction, w.length > 0.52 ? 0.402 : 0.608);
      grip.x += w.dual ? 0.29 : 0.128;
      grip.y += 0.044 + dive * 0.045;
      grip.addScaledVector(direction, 0.08 * dive - 0.23 * impact);
      for (const a of arms) {
        const s = a.s,
          start = new V(s * (bodyWidth * 0.51), 0.504, 0).applyQuaternion(chest.quaternion).add(hip);
        const end = grip.clone();
        const recoil = (p.hand === s && w.dual ? p.kick : 0) || 0;
        end.y += recoil * 0.44;
        end.z += recoil * 0.52;
        if (w.melee) {
          end.x += p.hand * (swing - 0.5) * 0.72 * arc;
          end.z += 0.17 - 0.22 * arc;
          end.y -= 0.22;
        }
        if (w.thrown) {
          end.z += 0.62 * arc;
          end.y += 0.45 * arc;
        }
        if (s < 0) {
          if (w.dual) end.x -= 0.58;
          else {
            end.x -= 0.067;
            end.y -= 0.029;
            if (w.melee) end.y -= 0.12;
            else if (w.thrown) end.set(-0.39, hip.y + 0.26, -0.32);
            else end.addScaledVector(direction, w.length > 0.5 ? 0.24 : 0.051);
          }
          end.y -= load * 0.2;
        }
        if (roll) end.lerp(new V(0.08 + s * 0.06, 0.56, -0.35), roll);
        if (dive) end.y = Math.max(0.16, end.y);
        if (!martin && !rolesFor(kind)) end.copy(start).add(new V(s * 0.067, -0.59, -0.097));
        const elbow = start.clone().lerp(end, 0.5);
        elbow.y -= Math.sqrt(Math.max(0.003, 0.1225 - start.distanceToSquared(end) * 0.25)) * 0.8;
        elbow.x += s * (0.09 + load * 0.14);
        a.elbow.position.copy(elbow);
        limb(a.upper, start, elbow);
        limb(a.lower, elbow, end);
        a.hand.position.copy(end);
        a.hand.rotation.set(
          aim + recoil * 1.42 - (w.melee ? 0.48 + arc * 1.14 : 0),
          w.melee ? p.hand * (swing - 0.5) * arc * 3 : 0,
          w.dual ? -s * load * 0.72 : 0,
        );
        if (roll) {
          a.hand.rotation.x *= 1 - roll;
          a.hand.rotation.y += s * 1.48 * roll;
        }
        a.detail?.(w, p, s, load);
        a.handle.visible = a.receiver.visible = !w.melee && !w.thrown;
        a.muzzle.visible = a.receiver.visible && ![4, 11, 23, 25].includes(w.id);
        a.weapon.visible = (martin || rolesFor(kind)) && (s > 0 || w.dual);
        a.muzzle.scale.z = w.length * 0.56;
        a.muzzle.position.z = -w.length * 0.72;
        a.receiver.scale.z = w.length * 0.62;
        a.receiver.position.z = -w.length * 0.27;
        a.receiver.scale.x = w.blast ? 0.195 : 0.092;
        a.receiver.scale.y = w.blast ? 0.18 : 0.111;
        a.scope.visible = !!w.scope;
        a.clip.visible = [5, 6, 7, 8, 17, 18, 19].includes(w.id);
        a.clip.position.y = 0.008 - load * 0.215;
        a.flash.position.z = -w.length - 0.083;
        const flare = martin ? Math.min(1, p.flash / 0.046) : 1;
        a.flash.scale.set(0.156 * flare, 0.14 * flare, 0.45 * flare);
        a.flash.visible = (martin ? p.flash > 0 : p.kick > 0.065) && (!w.dual || p.hand === s);
      }
      if (state === 'roll') {
        // Lowest contact switches from boots to shoulder, back, then boots.
        let bottom = Infinity;
        for (const [pos, radius] of [
          [neck, 0.244],
          [hip, 0.18],
          ...legs.flatMap((l) => [
            [l.knee.position, 0.12],
            [l.foot.position, 0.149 + 0.075 * roll],
          ]),
          ...arms.flatMap((a) => [
            [a.elbow.position, 0.11],
            [a.hand.position, 0.16],
            [new V(0, 0.108, -w.length).applyQuaternion(a.hand.quaternion).add(a.hand.position), 0.09],
          ]),
        ]) {
          const contact = pos.clone().add(skeleton.position).applyQuaternion(pivot.quaternion);
          bottom = Math.min(bottom, contact.y - radius);
        }
        pivot.position.y = 0.006 - bottom;
      }
    }
    return { root, pose, head, arms };
  }
  function rolesFor(k) {
    return !!Pain.roles[k];
  }
  Pain.actor = actor;
})();

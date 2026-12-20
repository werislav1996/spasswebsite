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
        tube(action, 0, 0.108, -L + 0.019, 0.083, 0.042, id === 24 ? brass : steel);
        tube(action, 0, 0.108, -L - 0.002, 0.054, 0.008, black);
        box(action, 0, 0.183, -L * 0.252, 0.087, 0.011, 0.082, black);
        box(action, 0.042, 0.176, -L * 0.223, 0.029, 0.012, 0.058, brass);
        for (const side of [-1, 1]) box(action, side * 0.038, 0.194, -0.013, 0.021, 0.029, 0.031, steel);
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
        if (rifle || id === 3 || id === 5 || id === 6) {
          tube(action, 0, 0.108, -L + 0.027, 0.088, 0.058, black);
          tube(action, 0, 0.108, -L + 0.046, 0.094, 0.011, steel);
          box(action, 0, 0.169, -L * 0.304, 0.086, 0.024, 0.52 * L, 0x344154);
          box(action, 0.057, 0.137, -L * 0.146, 0.038, 0.031, 0.076, brass);
        }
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
  // MP_UNIFORMS. Silhouette and equipment identify the job from both sides.
  // All pieces share existing batches. Insignia sit on the moving torso.
  function uniform(kit, kind, identity, head, chest, indicators) {
    const { box, bar, oval } = kit,
      dark = 0x17202b,
      warm = 0xe4ad54,
      pale = 0xe4ded0,
      steel = 0x768a96;
    const strap = (x, side, colour) => {
      for (const z of [-0.232, 0.177])
        box(chest, x, 0.338, z, 0.085, 0.588, 0.029, colour).rotation.z = side * 0.67;
    };
    if (kind === 'W') {
      // Peaked cap, brass band and a strapped shoulder radio.
      bar(head, 0, 0.173, 0, 0.435, 0.12, 0.444, 0x27364a);
      box(head, 0, 0.119, -0.186, 0.366, 0.032, 0.227, dark).rotation.x = -0.13;
      box(head, 0, 0.161, -0.216, 0.08, 0.086, 0.025, warm);
      box(chest, -0.22, 0.455, 0.144, 0.137, 0.237, 0.144, dark);
      bar(chest, -0.258, 0.686, 0.163, 0.026, 0.255, 0.026, dark);
      box(chest, 0, 0.333, 0.172, 0.396, 0.07, 0.022, pale);
    } else if (kind === 'R') {
      // The courier and runners wear a short hood and a diagonal dispatch bag.
      oval(head, 0, 0.052, 0.055, 0.447, 0.465, 0.419, 0x9d3028);
      bar(chest, 0, 0.544, 0.046, 0.54, 0.17, 0.403, 0x742820);
      strap(0, 1, 0xf0ab4f);
      box(chest, 0.104, 0.237, 0.23, 0.351, 0.309, 0.159, dark).rotation.z = 0.23;
      box(chest, 0.104, 0.285, 0.316, 0.307, 0.046, 0.018, identity.courier ? 0xffe54d : warm);
      if (identity.courier) {
        box(chest, 0.103, 0.2, 0.317, 0.174, 0.093, 0.02, pale);
        box(head, 0, 0.123, -0.182, 0.361, 0.037, 0.205, warm);
      }
    } else if (kind === 'H') {
      bar(chest, 0, 0.592, 0.012, 0.629, 0.178, 0.493, 0x293631);
      box(chest, 0, 0.339, 0.207, 0.503, 0.46, 0.173, 0x37423d);
      for (const side of [-1, 1]) {
        const plate = box(chest, side * 0.354, 0.51, 0, 0.281, 0.256, 0.442, 0x69765e);
        plate.rotation.z = -side * 0.338;
        box(chest, side * 0.36, 0.497, -0.224, 0.235, 0.042, 0.028, warm).rotation.z = plate.rotation.z;
        box(head, side * 0.185, -0.011, 0, 0.092, 0.267, 0.282, 0x34413d);
      }
      for (let i = 0; i < 3; i++) box(chest, 0, 0.195 + i * 0.114, -0.234, 0.492, 0.088, 0.057, 0x526050);
    } else if (kind === 'S') {
      oval(head, 0, 0.043, 0.071, 0.452, 0.47, 0.485, 0x66828c);
      box(chest, 0, 0.453, 0.123, 0.58, 0.362, 0.279, 0x536c75).rotation.x = -0.21;
      box(chest, 0, 0.579, -0.119, 0.498, 0.148, 0.206, 0x91aeb1);
      for (const s of [-1, 1])
        box(chest, s * 0.213, 0.267, 0.221, 0.133, 0.544, 0.093, 0x536c75).rotation.z = s * 0.154;
      bar(head, 0.095, 0.023, -0.223, 0.157, 0.153, 0.157, dark).rotation.x = pi / 2;
      oval(head, 0.095, 0.023, -0.305, 0.129, 0.129, 0.032, 0x67bfc6, true);
    } else if (kind === 'M') {
      box(chest, 0, 0.304, 0.226, 0.423, 0.478, 0.232, 0x16483e);
      for (const z of [-0.25, 0.353]) {
        box(chest, 0, 0.324, z, 0.096, 0.297, 0.021, 0xb3ffda);
        box(chest, 0, 0.324, z, 0.297, 0.096, 0.021, 0xb3ffda);
      }
      bar(head, 0, 0.159, 0, 0.417, 0.068, 0.438, pale);
      box(chest, -0.267, 0.153, 0.042, 0.176, 0.236, 0.271, 0xcaa269);
    } else if (kind === 'B') {
      box(head, 0, 0.053, 0.036, 0.484, 0.265, 0.351, 0x3d484d);
      box(chest, 0, 0.313, 0.203, 0.54, 0.458, 0.193, 0x333c43);
      for (const s of [-1, 1]) {
        box(chest, s * 0.305, 0.501, 0, 0.21, 0.247, 0.436, steel);
        bar(chest, s * 0.229, 0.64, 0.206, 0.048, 0.401, 0.048, dark);
        indicators.push(box(chest, s * 0.229, 0.848, 0.206, 0.07, 0.07, 0.07, 0xff7938, true));
      }
      for (let i = 0; i < 3; i++)
        indicators.push(box(chest, 0, 0.226 + 0.085 * i, 0.304, 0.331, 0.034, 0.021, 0xff7434, true));
    } else if (kind === 'E') {
      strap(0, -1, 0x878096);
      bar(head, 0, 0.144, 0.028, 0.453, 0.138, 0.416, 0x241d37).rotation.z = -0.234;
      for (const s of [-1, 1]) {
        box(chest, s * 0.204, 0.529, 0.038, 0.125, 0.112, 0.369, 0x88789a);
        box(chest, 0.154 * s, 0.41, -0.248, 0.041, 0.197, 0.027, warm).rotation.z = -s * 0.685;
      }
    }
    // Named opponents keep their class, with a cue from their workplace.
    const name = identity.name || '';
    if (name.startsWith('Kuno')) {
      bar(head, 0, 0.17, 0, 0.477, 0.14, 0.488, 0xe59a2b);
      box(head, 0, 0.113, -0.155, 0.429, 0.035, 0.331, warm);
      for (const s of [-1, 1]) box(chest, 0.178 * s, 0.314, -0.248, 0.074, 0.483, 0.032, 0xffe6a0);
    } else if (name === 'Frau Frost') {
      bar(chest, 0, 0.583, 0.002, 0.633, 0.191, 0.492, 0xe0eef1);
      oval(head, 0, 0.171, 0.228, 0.262, 0.286, 0.21, pale);
      box(chest, -0.226, 0.356, -0.212, 0.122, 0.45, 0.105, 0xb2d4d7).rotation.z = -0.112;
    } else if (name === 'DJ Minus') {
      box(head, 0, 0.243, 0, 0.461, 0.063, 0.121, dark);
      for (const s of [-1, 1]) {
        oval(head, s * 0.224, 0.024, 0, 0.161, 0.325, 0.325, 0xaa4188);
        oval(head, s * 0.294, 0.024, 0, 0.061, 0.193, 0.193, 0xf68bbe, true);
      }
    } else if (name.startsWith('Direktor')) {
      box(chest, 0, 0.37, -0.272, 0.082, 0.357, 0.023, 0xa62f39);
      for (const s of [-1, 1])
        box(chest, s * 0.079, 0.531, -0.251, 0.14, 0.076, 0.04, pale).rotation.z = s * 0.46;
    } else if (name.startsWith('Bruno')) {
      bar(head, 0, 0.212, 0, 0.419, 0.168, 0.427, pale);
      oval(head, 0, 0.296, 0, 0.51, 0.166, 0.478, pale);
      box(chest, 0, 0.16, -0.276, 0.472, 0.457, 0.032, 0xc3b59a);
    }
  }
  // MP_RIG. Joint endpoints and both grips are solved in the same local space.
  // The upper body can roll into a dive without taking the weapon aim with it.
  function actor(kit, kind = 'martin', identity = {}) {
    const { group, box, oval, bar, face } = kit,
      root = group(),
      martin = kind === 'martin',
      bot = kind === 'B',
      heavy = kind === 'H',
      enemy = rolesFor(kind);
    root.actorRole = kind || 'martin';
    const coat = martin
      ? 0x1a2638
      : {
          W: 0x364d6a,
          R: 0xb73728,
          H: 0x4b584b,
          S: 0x5c7078,
          M: 0x227361,
          B: 0x818d96,
          E: 0x332c48,
          diana: 0x322836,
          lara: 0xae8968,
          cook: 0xddd8ba,
        }[kind];
    const skin = bot ? 0x454c55 : 0xb47e67,
      boots = 0x13161c,
      steel = 0x65788d,
      pearl = 0x849bad,
      bronze = 0xb1814e,
      denim = martin ? 0x303d56 : 0x252d37;
    const chest = group(root),
      head = group(root),
      hips = group(root);
    const bodyWidth = heavy ? 0.66 : bot ? 0.61 : kind === 'R' ? 0.46 : martin ? 0.55 : 0.51;
    bar(chest, 0, 0.29, 0, bodyWidth, 0.61, 0.335, coat, 0.81).finish = 'cloth';
    oval(chest, 0, 0.5, 0, bodyWidth + 0.11, 0.25, 0.36, coat).finish = 'cloth';
    box(chest, 0, 0.01, 0, 0.46, 0.085, 0.345, boots);
    box(chest, 0, 0.01, -0.176, 0.11, 0.06, 0.025, steel);
    oval(hips, 0, 0, 0, 0.415, 0.25, 0.32, denim);
    const tails = [],
      indicators = [];
    let glint, cowl;
    if (martin) {
      // MP_COAT. Double storm flap, worn edging and a short leather half-belt.
      // The two lower panels have separate hinges so the hem can trail a turn.
      cowl = group(chest);
      cowl.position.set(0, 0.555, 0.13);
      box(chest, 0, 0.562, 0.074, 0.41, 0.159, 0.258, 0x101827).rotation.x = -0.26;
      box(chest, 0, 0.621, 0.115, 0.395, 0.021, 0.191, 0x7e3e31).rotation.x = -0.26;
      box(chest, 0, 0.067, 0.183, 0.42, 0.077, 0.025, 0x49372e);
      box(chest, 0.098, 0.068, 0.2, 0.087, 0.073, 0.018, bronze);
      box(chest, 0.098, 0.068, 0.211, 0.052, 0.042, 0.012, 0x463326);
      box(hips, -0.229, -0.022, 0.071, 0.108, 0.224, 0.145, 0x3b2b25).rotation.x = -0.27;
      box(hips, -0.229, 0.019, 0.145, 0.107, 0.035, 0.023, bronze);
      for (const s of [-1, 1]) {
        const cape = group(cowl);
        cape.finish = 'cloth';
        cape.position.set(s * 0.155, 0, 0);
        cape.rotation.z = s * 0.16;
        box(cape, 0, -0.084, 0.037, 0.31, 0.195, 0.077, 0x2c3e55).rotation.x = -0.18;
        box(cape, 0, -0.177, 0.082, 0.311, 0.021, 0.017, 0x66819b);
        box(cape, s * 0.065, -0.012, 0.07, 0.138, 0.013, 0.013, pearl);
        const tail = group(chest),
          hem = group(tail);
        tail.position.set(0.126 * s, 0.042, 0.013);
        tail.finish = 'cloth';
        hem.position.set(0.013 * s, -0.333, 0.013);
        tails.push({ tail, hem, s });
        bar(tail, 0, -0.153, 0.024, 0.329, 0.38, 0.383, coat, 0.784);
        box(tail, 0, -0.153, 0.173, 0.266, 0.383, 0.051, 0x1c2b40);
        box(tail, s * 0.079, -0.17, 0.201, 0.022, 0.339, 0.016, 0x354960).rotation.z = s * 0.102;
        bar(hem, 0, -0.141, 0.022, 0.364, 0.315, 0.391, 0x152132, 0.784);
        box(hem, 0, -0.134, 0.174, 0.287, 0.316, 0.051, 0x1c2b40);
        box(hem, 0, -0.286, 0.174, 0.298, 0.019, 0.056, 0x566b80);
        box(hem, -s * 0.134, -0.135, 0.199, 0.017, 0.307, 0.011, 0x745043);
        const flap = box(chest, 0.112 * s, 0.43, -0.176, 0.11, 0.37, 0.045, 0x313844);
        flap.rotation.z = -0.36 * s;
        const collar = box(chest, 0.18 * s, 0.62, 0.03, 0.11, 0.167, 0.315, 0x222d3b);
        collar.rotation.z = -s * 0.36;
        box(chest, 0.196 * s, 0.19, -0.1, 0.123, 0.035, 0.14, boots);
        box(chest, 0.203 * s, 0.614, 0.013, 0.044, 0.025, 0.281, 0x576b82).rotation.z = -0.36 * s;
      }
      box(chest, 0, 0.26, 0.169, 0.014, 0.396, 0.012, 0x4d6075);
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
      uniform(kit, kind, identity, head, chest, indicators);
    }
    const legs = [],
      arms = [];
    for (const s of [-1, 1]) {
      const thigh = bar(root, 0, 0, 0, 0.209, 1, 0.241, denim, 1.25),
        calf = bar(root, 0, 0, 0, 0.16, 1, 0.188, denim, 1.17);
      const foot = group(root);
      box(foot, 0, -0.048, -0.042, 0.197, 0.144, 0.344, boots);
      if (martin) {
        box(foot, 0, -0.086, 0.132, 0.194, 0.027, 0.016, pearl);
        box(foot, 0, -0.027, -0.158, 0.185, 0.039, 0.126, 0x344051);
        box(foot, 0, 0.051, 0.101, 0.128, 0.056, 0.022, 0x513931);
        box(foot, s * 0.091, 0.066, 0, 0.025, 0.046, 0.084, bronze);
        for (let i = 0; i < 4; i++) box(foot, 0, -0.142, 0.084 - i * 0.091, 0.171, 0.012, 0.052, 0x584638);
      }
      if (bot) {
        box(foot, 0, 0.057, -0.022, 0.247, 0.193, 0.27, steel);
        box(foot, 0, -0.079, -0.095, 0.285, 0.122, 0.392, 0x303942);
      }
      box(foot, 0, -0.12, -0.05, 0.209, 0.046, 0.371, 0x292724);
      oval(foot, 0, 0.023, 0, 0.185, 0.234, 0.207, boots);
      legs.push({ s, thigh, calf, foot, knee: oval(root, 0, 0, 0, 0.192, 0.194, 0.201, denim) });
      const upper = bar(root, 0, 0, 0, 0.173, 1, 0.184, coat, 1.26),
        lower = bar(root, 0, 0, 0, 0.153, 1, 0.161, coat, 1.08);
      upper.finish = lower.finish = 'cloth';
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
      if (enemy && s > 0) {
        // Same grip and barrel axis as the simulation. No 26-kit copies on NPCs.
        const length = guns[identity.gun ?? Pain.tactics?.[kind]?.gun ?? 7].length;
        box(weapon, 0, 0.156, -length * 0.289, 0.106, 0.028, length * 0.625, 0x87939a);
        if (length > 0.55) {
          box(weapon, 0, 0.094, 0.119, 0.096, 0.129, 0.282, 0x242a30);
          box(weapon, 0, 0.069, -length * 0.613, 0.111, 0.075, 0.181, 0x31343c);
        }
        if (kind === 'H') bar(weapon, 0, -0.053, -0.219, 0.262, 0.184, 0.265, 0x303b3a);
        if (kind === 'S') {
          glint = oval(weapon, 0, 0.206, -0.403, 0.105, 0.105, 0.035, 0xffe8a1, true);
          glint.visible = false;
        }
      }
      if (martin) {
        const guard = box(hand, 0, -0.003, 0.068, 0.166, 0.164, 0.102, 0x27384b);
        guard.rotation.x = 0.21;
        box(hand, 0, 0.032, 0.118, 0.165, 0.027, 0.027, s < 0 ? bronze : pearl);
      }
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
    // Standing height, torso pitch, stance width, stride, time to fall.
    const posture = {
      W: [0.917, -0.09, 0.165, 0.28, 0.51],
      R: [0.846, -0.24, 0.149, 0.39, 0.38],
      H: [0.884, -0.135, 0.232, 0.22, 0.69],
      S: [0.89, -0.17, 0.185, 0.249, 0.47],
      M: [0.903, -0.11, 0.158, 0.286, 0.52],
      B: [0.9, -0.04, 0.211, 0.23, 0.34],
      E: [0.854, -0.208, 0.196, 0.332, 0.44],
    }[kind];
    const up = new V(0, 1, 0),
      down = new V(0, -1, 0);
    function limb(m, a, b) {
      const v = b.clone().sub(a);
      m.position.copy(a).lerp(b, 0.5);
      m.scale.y = v.length() + 0.057;
      m.quaternion.setFromUnitVectors(up, v.normalize());
    }
    function pose(p, blocks) {
      for (const light of indicators) light.visible = !p.offline;
      const state = p.pose,
        t = p.poseTime || 0,
        stride = p.stride || 0,
        fall = enemy ? Pain.ease((p.dead || 0) / posture[4]) : 0,
        stagger = Math.sin(fall * pi),
        walking = (p.moving || 0) * (state && state !== 'walk' ? 0 : 1) * (1 - fall),
        ready = enemy ? Pain.ease(p.ready || 0) * (1 - fall) : 0,
        heal = Pain.ease((p.treating || 0) / 0.22),
        extent = Math.hypot(p.vx || 0, p.vz || 0),
        speed = enemy ? Math.max(0.5, extent) : 4.3,
        forward = ((p.vx || 0) * Math.sin(p.yaw) - (p.vz || 0) * Math.cos(p.yaw)) / speed,
        side = ((p.vx || 0) * Math.cos(p.yaw) + (p.vz || 0) * Math.sin(p.yaw)) / speed;
      const dive = Pain.diveBlend(p);
      // MP_CLEARANCE. The physical lift comes from the trajectory. Draw the
      // trailing boots in and up in launch space as the thigh clears the lip.
      const clearance = state === 'fly' ? p.vault?.amount || 0 : 0;
      const flight = state === 'fly' || state === 'jump' ? Pain.airPhase(p) : 1,
        landing = state === 'fly' ? Pain.ease((flight - 0.65) / 0.35) : 1,
        hit = (p.hurt || 0) * (1 - fall),
        recoilSide = p.lean || (p.id % 2 ? 1 : -1);
      const roll = Pain.rollBlend(p),
        turn = state === 'roll' ? Pain.ease(t / Pain.motion.roll) : 0,
        jump = state === 'jump' ? Math.sin(pi * flight) : 0,
        push = jump * (1 - Pain.ease(flight / 0.36)),
        tuck = jump * Pain.ease(flight / 0.35) * (1 - Pain.ease((flight - 0.61) / 0.37)),
        run = clamp(extent / 7, 0, 1),
        compress = ((p.land || 0) / 0.18) * (0.52 + 0.48 * (p.landImpact ?? 1)),
        angle = (p.diveYaw || 0) + (p.steerAngle || 0) - p.yaw;
      const sx = Math.sin(angle),
        sz = -Math.cos(angle),
        duck = p.duck ? 1 : 0;
      const body = martin ? Pain.playerPose(p) : null,
        brace = Math.max(p.guard?.fold || 0, (p.brace || 0) / 0.19) * (1 - roll),
        skid = p.skid || 0,
        catchLoad = (state === 'fly' ? Math.sin(pi * landing) : compress) * dive;
      const bob = Math.sin(stride * 2) * walking * (bot ? 0.014 : kind === 'R' ? 0.054 : 0.032);
      const height = (posture?.[0] ?? 0.923) + bob - 0.13 * heal - 0.055 * ready;
      const hip = body
        ? new V().copy(body.hip)
        : new V(
            recoilSide * (fall * 0.125 + stagger * 0.07),
            mix(height - (p.reaction === 'leg' ? hit * 1.06 : 0), 0.216, fall) - 0.136 * stagger,
            (bot ? 0.08 : 0.187) * fall,
          );
      root.rotation.y = -(state === 'roll' ? p.diveYaw : p.yaw);
      pivot.rotation.set(-2 * pi * turn, 0, -0.28 * roll, 'ZXY');
      pivot.position.set(0, body?.pivot ?? 0.55, -0.17);
      skeleton.position.set(0, -0.55, 0.17);
      // Flinches bend at the hips. The root remains the simulation's yaw frame.
      root.rotation.x = root.rotation.z = 0;
      root.scale.setScalar(bot ? 0.82 : heavy ? 1.12 : 1);
      root.position.set(p.x, p.y, p.z);
      hips.position.copy(hip);
      chest.position.copy(hip);
      if (body) {
        const { x, y, z } = body.rotation;
        chest.rotation.set(x, y, z, 'ZXY');
      } else
        chest.rotation.set(
          (posture?.[1] ?? -0.1) +
            hit * (p.reaction === 'body' ? 1.36 : 0.64) -
            0.2 * heal -
            (kind === 'R' ? 0.17 : 0.07) * walking * forward -
            0.097 * ready +
            (p.kick || 0) * 0.6,
          -0.12 +
            Math.sin(stride) * walking * 0.08 +
            (enemy ? 0.27 * side * walking - (kind === 'S' ? 0.33 : 0.11) * ready : 0),
          hit * (p.lean || 0) * 1.12 - 0.11 * walking * side + (p.peek || 0) * 0.2,
          'ZXY',
        );
      if (fall) {
        const backward = p.reaction === 'head' || kind === 'R';
        chest.rotation.x = mix(chest.rotation.x, bot ? -1.17 : backward ? 1.37 : -1.395, fall);
        chest.rotation.z += recoilSide * (0.385 * stagger + 0.277 * fall);
        chest.rotation.y += recoilSide * 0.53 * fall;
      }
      if (body) head.position.copy(body.localHead);
      else {
        head.position.set(0, 0.786, -0.022).applyQuaternion(chest.quaternion).add(hip);
        head.position.y = Math.max(0.24, head.position.y);
      }
      head.rotation.set(
        (p.reaction === 'head' ? hit * 2.24 : 0) +
          (p.pitch || 0) * (1 - roll) * 0.68 +
          sz * dive * 0.24 -
          1.52 * roll -
          0.178 * compress -
          0.14 * brace -
          0.126 * ready -
          0.355 * heal +
          fall * chest.rotation.x,
        enemy ? -0.195 * side * walking + hit * recoilSide + 0.35 * fall * recoilSide : 0,
        -sx * dive * 0.44 + recoilSide * fall * 0.52,
      );
      if (cowl) cowl.rotation.x = -0.11 * walking - 0.47 * jump - 0.29 * dive + 0.16 * compress;
      // The coat fans across the contact plane as the shoulder rolls down.
      // Keep both panels behind the hips even when the sights turn through 180°.
      // The hem trails the shoulder, then follows distance along the floor.
      const settle = dive * (state === 'fly' ? Pain.ease((flight - 0.72) / 0.28) : 1);
      const inverse = settle ? chest.quaternion.clone().invert() : null;
      for (const { tail, hem, s } of tails) {
        const wave = Math.sin((t - 0.064) * 13.5 + s * 1.47) * dive * (1 - settle);
        tail.scale.y = 1 - 0.65 * roll - 0.45 * duck;
        tail.rotation.set(
          -0.077 -
            (p.sprint || 0) * 0.47 +
            0.17 * walking * Math.sin(stride) * s +
            sz * dive * 0.35 +
            wave * 0.178 -
            0.54 * jump -
            0.62 * roll -
            0.25 * compress,
          0,
          s * (0.06 + 0.135 * walking + 0.156 * dive + 0.186 * jump) + sx * dive * 0.26,
        );
        hem.rotation.set(
          -0.067 - 0.173 * walking * s * Math.cos(stride) + 0.207 * wave - 0.273 * tuck + 0.24 * compress,
          -0.297 * dive * sx - 0.147 * side * walking,
          s * (0.049 + 0.129 * tuck) - 0.75 * (p.steerAngle || 0) * dive,
        );
        tail.position.set(0.126 * s, 0.042, 0.013);
        if (settle) {
          const offset = new V(-sz * 0.126 * s, 0.055, sx * 0.126 * s);
          const spread = s * (0.115 + 0.14 * skid + 0.06 * Math.sin((p.slideDistance || 0) * 6));
          const sweep = new V(-sx - sz * spread, 0.043 + 0.095 * skid, -sz + sx * spread).normalize();
          const flat = new T.Quaternion().setFromUnitVectors(down, sweep);
          tail.position.lerp(offset.applyQuaternion(inverse), settle);
          tail.quaternion.slerp(flat.premultiply(inverse), settle);
          hem.rotation.x *= 1 - settle;
          hem.rotation.z *= 1 - settle;
        }
      }
      for (const { s, thigh, calf, foot, knee } of legs) {
        const step = Math.sin(stride) * s * walking,
          lift = Math.max(0, Math.cos(stride) * s) * walking,
          lead = s * (forward < 0 ? -1 : 1),
          extension = 0.883 + s * 0.114 - 0.118 * brace + 0.053 * Math.sin(flight * 7 + s),
          split = 0.14 + 0.071 * (1 - landing) + 0.084 * brace;
        const start = hip.clone().add(new V(s * 0.111, 0, 0));
        const end = new V(
          s * (posture?.[2] ?? 0.14) + 0.22 * step * side + s * (tuck * 0.052 + duck * 0.064),
          0.148 +
            lift * (duck ? 0.077 : bot ? 0.12 : 0.2) +
            0.11 * roll +
            tuck * (0.245 + 0.124 * lead) +
            (p.reaction === 'leg' && recoilSide === s ? hit * 0.73 : 0),
          -(posture?.[3] ?? 0.285) * step * forward +
            (0.127 + s * 0.089) * duck +
            0.22 * roll +
            tuck * (0.085 - lead * (0.166 + 0.19 * run)) +
            0.16 * push * lead +
            s * ready * 0.136,
        );
        if (dive) {
          const target = new V(
            -sx * extension - sz * s * split,
            mix(0.427 + s * 0.118 + 0.115 * Math.sin(flight * pi), 0.214, landing),
            -sz * extension + sx * s * split,
          );
          const draw = clearance * (0.31 + 0.043 * s);
          target.x += sx * draw;
          target.z += sz * draw;
          target.y += clearance * (0.29 - 0.056 * s);
          end.lerp(target, dive);
          // One planted boot pushes off. On the back the knees absorb the
          // load together, on the side the upper leg crosses the lower.
          const plant = p.landing === 1 ? -1 : 1;
          const drive = state === 'fly' ? 1 - Pain.ease(flight / 0.21) : 0;
          if (s === plant) {
            end.y = mix(end.y, Math.max(0.148 - p.y * 0.72, 0.04), drive);
            end.x -= sx * 0.12 * drive;
            end.z -= sz * 0.12 * drive;
          }
          const absorb = (p.landing === 2 ? 0.146 : p.landing === s ? 0.11 : 0.047) * catchLoad;
          end.x += sx * absorb;
          end.z += sz * absorb;
          end.y += absorb * 0.44;
        }
        if (fall)
          end.lerp(
            new V(
              s * 0.211,
              0.158,
              bot ? 0.49 : (p.reaction === 'head' || kind === 'R' ? -0.587 : 0.88) + s * 0.125,
            ),
            fall,
          );
        const bend = start.clone().lerp(end, 0.5);
        bend.z -=
          0.067 +
          0.2 * lift +
          0.315 * duck +
          0.41 * roll +
          tuck * (0.275 + 0.049 * run) +
          0.249 * compress * (1 - dive) +
          0.205 * stagger +
          0.068 * ready +
          0.137 * heal;
        bend.y += 0.04 * walking + 0.117 * dive + 0.158 * tuck * (1 + 0.41 * lead) + 0.09 * fall;
        bend.y += duck * (0.105 + 0.034 * s) + (p.landing === 2 ? 0.158 : 0.063) * catchLoad;
        bend.x += s * (0.075 * brace + 0.056 * dive * landing + 0.055 * duck);
        if (clearance) {
          bend.x += clearance * (0.16 * sx - s * sz * 0.091);
          bend.z += clearance * (0.16 * sz + s * sx * 0.091);
          bend.y += clearance * (0.085 + 0.033 * s);
        }
        knee.position.copy(bend);
        limb(thigh, start, bend);
        limb(calf, bend, end);
        foot.position.copy(end);
        foot.rotation.x =
          lift * (duck ? 0.16 : 0.39) +
          dive * sz * (1 - 0.79 * landing - 0.5 * clearance) -
          tuck * (0.51 - 0.27 * lead) +
          0.08 * fall;
        foot.rotation.y = s * (0.093 * ready + 0.312 * fall) - 0.31 * side * walking;
        foot.rotation.z = dive * (0.26 * sx + 0.15 * s) + fall * 0.32 * s;
      }
      const mount = enemy ? Pain.enemyPose(p) : null;
      const w = guns[p.gun ?? Pain.tactics[kind]?.gun ?? 7],
        // The weapon is tucked against the body throughout a roll. Reload
        // time still advances, without swinging a long barrel through the floor.
        load = p.reload && state !== 'roll' ? Math.sin((pi * p.reload) / w.load) : 0;
      const swing = (p.swing || 0) / w.gap;
      const aim =
        state === 'roll'
          ? clamp(p.pitch, -0.6, 0.6)
          : mount
            ? mix(mount.pitch, -0.04, fall)
            : (p.pitch || 0) + (w.dual ? 0 : 0.62 * (p.kick || 0)) - 1.1 * load - (p.swap || 0) * 2.9;
      const arc = Math.sin(pi * swing);
      const direction = new V(0, Math.sin(aim), -Math.cos(aim)),
        shoulder = new V(0, 0.49, 0).applyQuaternion(chest.quaternion).add(hip);
      const grip = mount ? new V().copy(mount.grip) : shoulder;
      if (glint) {
        glint.visible = !!p.committed && !fall;
        glint.scale.setScalar(0.119 + 0.047 * ready);
      }
      for (const a of arms) {
        const s = a.s,
          start = new V(s * (bodyWidth * 0.51), 0.504, 0).applyQuaternion(chest.quaternion).add(hip);
        const end = body ? new V().copy(Pain.playerGrip(p, w.dual ? s : 1, aim, body)) : grip.clone();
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
          if (!w.dual) {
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
        if (!martin && !enemy) {
          end.copy(start).add(new V(s * 0.067, -0.59, -0.097));
          if (p.point && s > 0) end.lerp(start.clone().add(new V(0.073, 0.12, -0.664)), p.point);
        }
        if (s < 0 && enemy) {
          if (heal) end.lerp(new V(-0.31, hip.y + 0.18, -0.235), heal);
          if (kind === 'R' && !p.kick)
            end.lerp(new V(-0.315, hip.y + 0.147, -0.131 + 0.281 * Math.sin(stride)), walking * (1 - ready));
        }
        const near = Math.max(0, (p.guard?.side || 0) * s);
        if (body && s < 0 && !w.dual && (near || catchLoad)) {
          // The free palm catches the fall. Keep the firing hand on the sights.
          const palm = shoulder.clone().add(new V(-0.19, -0.22, -0.19));
          palm.y = Math.max(0.135, palm.y);
          end.lerp(palm, Math.max(near, catchLoad * (p.landing === 2 ? 0.28 : 0.72)));
        }
        let stop;
        if (body && blocks && !w.melee && !w.thrown && !roll) {
          // Pull the hand back with its weapon. Test each pistol separately,
          // including the extra movement of the barrel during recoil.
          const pitch = aim + recoil * 1.42;
          const tip = new V(0, 0.108, -w.length).applyAxisAngle(new V(1, 0, 0), pitch).add(end);
          const raw = root.localToWorld(tip.clone());
          const hit = Pain.barrel(blocks, p, raw, body);
          if (hit.blocked) {
            stop = hit.point;
            end.add(root.worldToLocal(new V().copy(stop)).sub(tip));
          }
        }
        if (fall) end.lerp(new V(s * 0.457, 0.116, -0.162 - 0.15 * s), fall);
        const elbow = start.clone().lerp(end, 0.5);
        elbow.y -= Math.sqrt(Math.max(0.003, 0.1225 - start.distanceToSquared(end) * 0.25)) * 0.8;
        elbow.x += s * (0.09 + load * 0.14 - near * 0.126 + (heavy ? 0.065 : 0));
        elbow.y = Math.max(0.091, elbow.y);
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
        a.weapon.visible = (martin || enemy) && (s > 0 || w.dual);
        a.muzzle.scale.z = w.length * 0.56;
        a.muzzle.position.z = -w.length * 0.72;
        a.receiver.scale.z = w.length * 0.62;
        a.receiver.position.z = -w.length * 0.27;
        a.receiver.scale.x = w.blast ? 0.195 : 0.092;
        a.receiver.scale.y = w.blast ? 0.18 : 0.111;
        a.scope.visible = !!w.scope;
        a.clip.visible = [5, 6, 7, 8, 17, 18, 19].includes(w.id);
        a.clip.position.y = 0.008 - load * 0.215;
        a.flash.position.set(0, 0.108, -w.length);
        const flare = martin ? Math.min(1, p.flash / 0.046) : 1;
        a.flash.scale.set(0.156 * flare, 0.14 * flare, 0.45 * flare);
        a.flash.visible =
          (martin ? p.flash > 0 : p.kick > 0.065 && !fall && !p.offline) && (!w.dual || p.hand === s);
        if (body && a.flash.visible && a.weapon.visible) {
          const point = (!blocks || p.flash === 0.065) && p.flashPoint ? p.flashPoint : stop;
          if (point) a.flash.position.copy(a.weapon.worldToLocal(new V().copy(point)));
          if (blocks) {
            // Even a free muzzle can graze a corner. Fit the entire flare,
            // also when recoil has lifted the barrel away from that corner.
            const centre = point || a.flash.getWorldPosition(new V());
            const still = { x: 0, y: 0, z: 0 };
            const clear = (size) => !Pain.trace(blocks, centre, still, 0.225 * flare * size).target;
            if (!clear(1)) {
              let lo = 0,
                hi = 1;
              for (let i = 0; i < 6; i++) {
                const mid = (lo + hi) / 2;
                if (clear(mid)) lo = mid;
                else hi = mid;
              }
              a.flash.scale.multiplyScalar(lo);
            }
          }
        }
      }
    }
    return { root, pose, head, chest, legs, arms };
  }
  function rolesFor(k) {
    return !!Pain.roles[k];
  }
  Pain.actor = actor;
})();

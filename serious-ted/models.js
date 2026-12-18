'use strict';
(() => {
  const T = THREE,
    pi = Math.PI;
  // Sweep an asymmetric cross-section along Z. A varying centre line lets the same
  // builder cut the edge of a forged part or curve a horn towards its tip.
  function loft(sections, sides = 8, power = 1) {
    const xyz = [],
      triangles = [];
    for (const [z, w, h, y = 0, x = 0] of sections) {
      const base = xyz.length / 3;
      const shape = (n) => Math.sign(n) * Math.abs(n) ** power;
      for (let j = 0; j < sides; j++) {
        const a = ((j + 0.5) * 2 * pi) / sides,
          scale = 0.5 / shape(Math.cos(pi / sides));
        xyz.push(x + w * scale * shape(Math.cos(a)), y + h * scale * shape(Math.sin(a)), z);
        const u = base + j,
          v = base + ((j + 1) % sides);
        if (base) triangles.push(u - sides, v - sides, u, u, v - sides, v);
      }
    }
    const end = xyz.length / 3 - sides;
    for (let j = 1; j + 1 < sides; j++) triangles.push(0, j + 1, j, end, end + j, end + j + 1);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    g.setIndex(triangles);
    g.computeVertexNormals();
    return g;
  }
  const primitives = {
    crag: loft(
      [
        [-0.5, 1, 0.91],
        [-0.31, 0.967, 1, 0.039],
        [0.21, 0.93, 0.895, -0.055],
        [0.42, 1, 0.95, 0.061],
        [0.5, 0.92, 0.861],
      ],
      9,
      0.52,
    ),
    ridge: loft(
      [
        [-0.5, 1, 1],
        [-0.14, 0.71, 0.73, 0.043, 0.012],
        [0.12, 0.43, 0.471, -0.012],
        [0.265, 0.265, 0.311, 0.031, 0.03],
        [0.43, 0.114, 0.133, 0.027, -0.03],
        [0.5, 0.055, 0.064, 0.019],
      ],
      9,
      0.69,
    ),
    plate: loft(
      [
        [-0.5, 0.8, 0.8],
        [-0.45, 1, 1],
        [0.45, 1, 1],
        [0.5, 0.8, 0.8],
      ],
      12,
      0.38,
    ).toNonIndexed(),
    carapace: loft(
      [
        [-0.5, 0.23, 0.35, -0.18],
        [-0.17, 0.92, 0.93],
        [0.19, 1, 0.97, 0.05],
        [0.45, 0.69, 0.58],
        [0.5, 0.25, 0.24, -0.12],
      ],
      10,
      0.74,
    ),
    tendon: loft(
      [
        [-0.5, 0.43, 0.4],
        [-0.19, 0.94, 1, 0.04],
        [0.12, 1, 0.91],
        [0.5, 0.38, 0.36, -0.04],
      ],
      8,
    ),
    talon: loft(
      [
        [-0.5, 1, 0.86],
        [-0.21, 0.82, 0.84, 0.1],
        [0.13, 0.56, 0.58, 0.1],
        [0.37, 0.28, 0.34, -0.02],
        [0.5, 0.018, 0.018, -0.3],
      ],
      7,
    ),
    fin: loft(
      [
        [-0.5, 0.7, 0.75],
        [-0.32, 1, 1],
        [0.16, 0.65, 0.8, 0.05],
        [0.5, 0.013, 0.04, 0.21],
      ],
      6,
      0.68,
    ),
    bevel: loft(
      [
        [-0.5, 0.85, 0.85],
        [-0.45, 1, 1],
        [0.45, 1, 1],
        [0.5, 0.85, 0.85],
      ],
      20,
    ),
    rim: new T.TorusGeometry(0.46, 0.04, 7, 28),
    bore: new T.CylinderGeometry(0.5, 0.5, 1, 24, 1, true),
    box: new T.BoxGeometry(),
    orb: new T.SphereGeometry(0.5, 12, 8),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    cone: new T.ConeGeometry(0.5, 1, 8),
    gem: new T.OctahedronGeometry(0.5),
    rock: new T.DodecahedronGeometry(0.5),
    ring: new T.TorusGeometry(0.42, 0.08, 6, 18),
    roof: new T.ConeGeometry(0.71, 1, 4, 1, false, pi / 4),
    low: new T.IcosahedronGeometry(0.5),
    drum: new T.CylinderGeometry(0.5, 0.5, 1, 7),
  };
  primitives.plate.computeVertexNormals();
  // Bake instances of unit primitives into one vertex-painted mesh per articulation.
  function batch(low = false) {
    const xyz = [],
      norm = [],
      rgb = [],
      indices = [],
      o = new T.Object3D(),
      n = new T.Matrix3(),
      v = new T.Vector3(),
      color = new T.Color();
    function put(kind, c, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) {
      if (low)
        kind =
          {
            orb: 'low',
            rock: 'low',
            tube: 'drum',
            plate: 'box',
            tendon: 'low',
            carapace: 'low',
            talon: 'fin',
            rim: 'ring',
          }[kind] || kind;
      const geo = primitives[kind],
        a = geo.attributes.position,
        b = geo.attributes.normal,
        start = xyz.length / 3;
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, rz);
      o.scale.set(w, h, d);
      o.updateMatrix();
      color.setHex(c);
      n.getNormalMatrix(o.matrix);
      for (let i = 0; i < a.count; i++) {
        v.fromBufferAttribute(a, i).applyMatrix4(o.matrix);
        xyz.push(v.x, v.y, v.z);
        v.fromBufferAttribute(b, i).applyNormalMatrix(n);
        norm.push(v.x, v.y, v.z);
        const shade = 0.86 + 0.14 * clamp01(a.getY(i) + 0.5);
        rgb.push(color.r * shade, color.g * shade, color.b * shade);
      }
      if (geo.index) for (const i of geo.index.array) indices.push(start + i);
      else for (let i = 0; i < a.count; i++) indices.push(start + i);
    }
    function build() {
      const g = new T.BufferGeometry();
      for (const [key, arr] of [
        ['position', xyz],
        ['normal', norm],
        ['color', rgb],
      ])
        g.setAttribute(key, new T.Float32BufferAttribute(arr, 3));
      g.setIndex(indices);
      return g;
    }
    const api = { build, put };
    for (const k in primitives) api[k] = (...args) => put(k, ...args);
    return api;
  }
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const steel = 0x576574,
    silver = 0x9fabb2,
    black = 0x111621,
    joint = 0x252939,
    hide = 0x79383a,
    tendon = 0x402336,
    bone = 0xdec29b,
    brass = 0xb27636,
    heat = 0xff4c24,
    acid = 0xbade4b,
    ice = 0x51ecff,
    violet = 0xb466ff,
    blood = 0xb2212c;
  const pair = (fn) => {
    fn(-1);
    fn(1);
  };
  const circle = (n, fn) => {
    for (let j = 0; j < n; j++) {
      const a = (j * pi * 2) / n;
      fn(Math.sin(a), Math.cos(a), a, j);
    }
  };
  // Author in a common rest pose. The renderer applies the local transform at
  // each named joint before composing the world and actor transforms.
  function monster(id, low = false) {
    const groups = [];
    function section(role, x = 0, y = 0, z = 0, side = 0, phase = 0) {
      const b = batch(low);
      groups.push({ b, role, x, y, z, side, phase });
      return b;
    }
    const body = section('body'),
      t = ST.types[id],
      boss = t.boss;
    const armour = [
      0x673333, 0x625167, 0x754334, 0x90231c, 0x445168, 0x87452b, 0x2f4758, 0x556050, 0x343148, 0xa0432c, 0x524437,
      0x306048, 0x343352, 0x5e2f4b, 0x4b495b, 0x394d61, 0x652b47, 0x593941, 0x714835, 0x574537, 0x29415b, 0x343e50,
      0x63392a, 0x8a372c, 0x284671, 0x262126, 0x54272e, 0x492137, 0x463354,
    ][id];
    const armourEdge = { 12: violet, 15: ice, 16: violet, 24: ice, 25: 0xffb638, 26: 0xff7e23 }[id] || heat;
    function core(x, y, z, r, c = heat, role = 'core', side = 0) {
      const a = section(role, x, y, z, side);
      a.rim(black, x, y, z, r * 1.22, r * 1.22, r * 1.19);
      a.bevel(c, x, y, z + 0.027, r, r, 0.173);
      if (!low) {
        a.rim(silver, x, y, z + 0.062, r * 0.97, r * 0.97, r * 0.74);
        a.gem(0xfff4bd, x, y, z + 0.121, r * 0.43, r * 0.68, 0.087);
      }
      return a;
    }
    // Bowed femur, shin, dew claw and toes. Diagonal pairs share a gait.
    function legs(pairs = 1, spread = 0.36, size = 0.32, mech = false, hip = -0.155) {
      for (let i = 0; i < pairs; i++)
        pair((s) => {
          const z = pairs === 1 ? 0 : (i / (pairs - 1) - 0.5) * (pairs === 2 ? 1.21 : 1.55),
            x = s * spread,
            reach = pairs > 1 ? 0.391 : 0.108,
            length = hip + 1;
          const a = section('leg', x, hip, z, s, i % 2);
          const knee = x + s * reach;
          a.tendon(
            mech ? steel : hide,
            (x + knee) * 0.5,
            hip - length * 0.24,
            z + 0.09,
            size * 1.32,
            size * 1.44,
            length * 0.66,
            1.22,
            s * (pairs > 1 ? 0.74 : 0.19),
          );
          a.carapace(armour, knee, hip - length * 0.44, z + 0.166, size * 1.26, size, 0.39);
          a.tendon(
            mech ? joint : tendon,
            knee,
            -1 + length * 0.31,
            z - 0.027,
            size * 0.75,
            size * 0.85,
            length * 0.68,
            2.025,
          );
          a.carapace(mech ? steel : armour, knee, -0.903, z + 0.081, size * 1.09, 0.193, size * 1.63);
          if (!low) {
            a.bevel(
              mech ? silver : bone,
              knee + s * 0.069,
              hip - length * 0.64,
              z + 0.04,
              size * 0.29,
              size * 0.26,
              length * 0.472,
              2.19,
            );
            for (const k of [-1, 1])
              a.talon(
                mech ? joint : bone,
                knee + k * size * 0.31,
                -0.943,
                z + 0.32,
                size * 0.27,
                0.112,
                0.281,
                0,
                k * 0.21,
              );
            if (mech) a.tube(brass, knee, hip - length * 0.44, z + 0.182, 0.136, size * 1.35, 0.136, 0, 0, pi / 2);
          }
        });
    }
    function skull(y, z, size, mask = false) {
      const a = section('head', 0, y, z);
      a.carapace(mask ? armour : hide, 0, y, z, size * 0.92, size * 0.8, size * 0.93);
      a.carapace(
        mask ? steel : bone,
        0,
        y + size * 0.16,
        z + size * 0.12,
        size * 1.04,
        size * 0.56,
        size * 0.92,
        -0.17,
      );
      if (mask) {
        a.plate(black, 0, y, z + size * 0.442, size * 0.82, size * 0.267, size * 0.27);
        a.plate(armourEdge, 0, y + 0.021, z + size * 0.574, size * 0.613, size * 0.064, 0.054);
        if (!low)
          for (let i = -2; i <= 2; i++)
            a.bevel(joint, i * 0.076 * size, y - size * 0.163, z + 0.583 * size, size * 0.059, size * 0.13, 0.057);
      } else {
        // Predators have a recessed maw, forked cheek armour and sensory pits.
        a.carapace(0x241220, 0, y - 0.098 * size, z + 0.432 * size, 0.651 * size, 0.39 * size, 0.39 * size);
        a.tendon(0x96232b, 0, y - 0.193 * size, z + 0.48 * size, 0.375 * size, 0.129 * size, 0.277 * size);
        a.fin(armour, 0, y + 0.236 * size, z + 0.338 * size, 0.382 * size, 0.3 * size, 0.675 * size, 0.099);
        pair((side) => {
          a.fin(
            bone,
            side * 0.379 * size,
            y + 0.151 * size,
            z + 0.211 * size,
            0.34 * size,
            0.326 * size,
            0.81 * size,
            0.29,
            -side * 0.36,
          );
          a.carapace(
            tendon,
            side * 0.235 * size,
            y + 0.061 * size,
            z + 0.509 * size,
            0.263 * size,
            0.173 * size,
            0.111 * size,
            0,
            0,
            side * 0.281,
          );
          a.gem(
            id === 8 ? 0xe24d37 : 0xeb9c39,
            side * 0.252 * size,
            y + 0.062 * size,
            z + 0.563 * size,
            0.174 * size,
            0.057 * size,
            0.059 * size,
            0,
            0,
            side * 0.31,
          );
          if (!low)
            for (let j = 0; j < 4; j++) {
              a.talon(
                bone,
                side * size * (0.045 + j * 0.064),
                y - size * 0.038,
                z + size * (0.624 - j * 0.012),
                size * 0.055,
                size * 0.066,
                size * (0.157 + j * 0.018),
                1.51,
                -side * 0.082,
              );
              a.talon(
                0xae8964,
                side * size * (0.066 + j * 0.063),
                y - size * 0.231,
                z + size * (0.602 - j * 0.012),
                size * 0.057,
                size * 0.05,
                size * 0.139,
                -1.48,
                side * 0.046,
              );
            }
        });
      }
      pair((s) => {
        a.talon(
          mask ? joint : bone,
          s * size * 0.304,
          y - size * 0.147,
          z + size * 0.329,
          size * 0.24,
          size * 0.395,
          size * 0.62,
          0.477,
          -s * 0.18,
        );
        if (!mask && !low)
          for (let j = 0; j < 3; j++)
            a.talon(
              bone,
              s * size * (0.29 + 0.035 * j),
              y - size * 0.175,
              z + size * 0.491,
              0.063,
              0.069,
              size * (0.273 + j * 0.046),
              1.31,
              -s * 0.22,
            );
      });
      if (mask) a.fin(steel, 0, y - size * 0.164, z + size * 0.545, size * 0.369, size * 0.33, size * 0.19, 0.63);
      return a;
    }
    function ribs(w, y, d, plates = 4) {
      body.tendon(hide, 0, y, 0, w * 0.787, 0.74, d, 1.19);
      for (let j = 0; j < plates; j++) {
        body.carapace(
          j % 2 ? tendon : armour,
          0,
          y + 0.332 - j * 0.147,
          0.039,
          w * (1 - j * 0.085),
          0.372,
          d * 0.78,
          -0.21,
        );
        if (!low)
          pair((s) =>
            body.fin(
              bone,
              s * (w * 0.311 - 0.03 * j),
              y + 0.323 - j * 0.147,
              0.25,
              0.113,
              0.082,
              0.479,
              0.331,
              -s * 0.479,
            ),
          );
      }
    }
    function claw(s, x, y, z, width, blade = false, role = 'arm') {
      const a = section(role, x, y, z, s);
      a.carapace(armour, x, y, z, width * 1.31, width, width * 1.28);
      a.tendon(hide, x + s * 0.11, y - 0.242, z - 0.041, width, width, 0.72, 1.56, s * 0.29);
      a.carapace(blade ? joint : armour, x + s * 0.171, y - 0.469, z + 0.24, width * 1.14, width * 0.838, 0.893, 0.41);
      if (blade) a.fin(bone, x + s * 0.221, y - 0.39, z + 0.632, 0.165, 0.368, 1.172, -0.11, s * 0.139);
      else
        for (let j = -1; j <= 1; j++)
          a.talon(
            bone,
            x + s * 0.17 + j * width * 0.24,
            y - 0.63,
            z + 0.672,
            width * 0.212,
            width * 0.29,
            0.56,
            0.4,
            j * 0.14,
          );
      return a;
    }
    function muzzle(a, x, y, z, r, l, c = heat) {
      a.bevel(steel, x, y, z + l * 0.46, r, r, l);
      a.bevel(black, x, y, z + l * 0.928, r * 1.27, r * 1.27, l * 0.224);
      a.bevel(0x04060b, x, y, z + l * 1.046, r * 0.898, r * 0.898, 0.027);
      a.rim(c, x, y, z + l * 1.065, r * 0.664, r * 0.664, r * 0.601);
      if (!low) {
        a.rim(silver, x, y, z + l * 1.052, r * 1.138, r * 1.138, r * 0.81);
        a.bevel(c, x, y, z + l * 1.063, r * 0.247, r * 0.247, 0.029);
      }
      if (!low)
        for (let j = 0; j < 3; j++)
          a.bevel(j === 1 ? brass : joint, x, y, z + l * (0.18 + j * 0.14), r * 1.29, r * 1.29, 0.064);
    }
    function turbine(x, y, z, d, s) {
      const a = section('rotor', x, y, z, s);
      body.bevel(black, x, y, z - 0.24, d * 1.14, d * 1.14, 0.422);
      a.rim(steel, x, y, z, d * 1.14, d * 1.14, d * 1.9);
      a.rim(ice, x, y, z + 0.016, d * 0.955, d * 0.955, d * 0.57);
      circle(low ? 5 : 10, (u, v, angle, j) =>
        a.fin(
          j % 2 ? silver : steel,
          x + u * d * 0.273,
          y + v * d * 0.273,
          z + 0.035,
          d * 0.125,
          d * 0.421,
          0.119,
          0,
          0.21,
          -angle + 0.36,
        ),
      );
      a.bevel(brass, x, y, z + 0.083, d * 0.266, d * 0.266, 0.161);
    }
    function tread(s, y = -0.605) {
      const a = section('track', s * 0.724, y, 0, s);
      a.plate(black, s * 0.724, y, 0, 0.491, 0.714, 2.049);
      a.plate(armour, s * 0.731, y + 0.271, 0, 0.543, 0.381, 2.129);
      if (!low)
        for (let j = -3; j <= 3; j++) {
          a.tube(steel, s * 0.968, y, -j * 0.252, 0.33, 0.082, 0.33, 0, 0, pi / 2);
          a.plate(joint, s * 0.729, y - 0.29, -j * 0.315, 0.529, 0.172, 0.201);
          a.plate(j % 2 ? steel : joint, s * 0.73, y - 0.094 + j * 0.069, 1.029, 0.46, 0.049, 0.096);
        }
    }
    function gun(x, y, z, s, barrels = 1, r = 0.23) {
      const a = section('turret', x, y, z, s);
      a.plate(armour, x, y, z, 0.53 + barrels * 0.09, 0.48, 0.87);
      a.plate(steel, x, y + 0.192, z, 0.51 + barrels * 0.064, 0.127, 0.81);
      if (!low) {
        for (let i = -2; i <= 2; i++) a.plate(joint, x + i * 0.083, y + 0.26, z - 0.051, 0.043, 0.019, 0.39);
        a.plate(black, x, y + 0.214, z + 0.417, 0.294, 0.15, 0.13);
        a.bevel(heat, x + 0.073, y + 0.22, z + 0.497, 0.067, 0.067, 0.071);
        a.bevel(ice, x - 0.039, y + 0.22, z + 0.497, 0.092, 0.092, 0.071);
      }
      for (let j = 0; j < barrels; j++) muzzle(a, x + (j - (barrels - 1) * 0.5) * r * 1.37, y, z + 0.231, r, 0.941);
      return a;
    }
    function tentacles(n, r, y) {
      circle(n, (x, z, a, j) => {
        const arm = section('tendril', x * r, y, z * r, j % 2 ? 1 : -1, j);
        arm.talon(hide, x * r * 1.21, y - 0.317, z * r * 1.21, 0.239, 0.233, 0.931, 1.24, a, 0.265);
        arm.talon(armour, x * r * 1.63, y - 0.678, z * r * 1.63, 0.148, 0.184, 0.816, 0.42, a);
        if (!low)
          for (let k = 0; k < 4; k++)
            arm.orb(k % 2 ? bone : brass, x * r * (1 + 0.101 * k), y - 0.15 * k, z * r * (1 + 0.101 * k), 0.079);
      });
    }
    switch (id) {
      case 0:
        ribs(1.233, 0.104, 0.92);
        skull(0.61, 0.199, 0.658);
        legs();
        pair((s) => {
          claw(s, s * 0.631, 0.339, 0, 0.391, true);
          body.fin(bone, s * 0.571, 0.455, -0.188, 0.323, 0.32, 0.912, -0.887, s * 2.536);
        });
        break;
      case 1:
        body.carapace(armour, 0, 0.055, -0.154, 1.065, 0.821, 2.109);
        skull(0.014, 0.583, 0.677);
        pair((s) => {
          const a = section('wing', s * 0.417, 0, 0, s);
          a.fin(hide, s * 0.931, 0.048, -0.086, 0.413, 0.27, 1.635, 0, s * 1.945, s * 0.27);
          a.carapace(tendon, s * 0.892, -0.067, 0, 0.513, 0.58, 1.235);
          for (let j = 0; j < 3; j++)
            a.talon(bone, s * (0.72 + j * 0.134), 0.011, 0.512, 0.127, 0.161, 0.835, 0.093, s * 0.061);
          a.orb(acid, s * 0.899, 0.145, 0.211, 0.274, 0.24, 0.338);
        });
        break;
      case 2:
        ribs(1.674, 0.151, 1.581);
        legs(1, 0.45, 0.449);
        skull(0.469, 0.53, 0.887);
        pair((s) => {
          const a = claw(s, s * 0.8, 0.336, -0.101, 0.688);
          a.carapace(bone, s * 1.016, -0.342, 0.305, 0.684, 0.677, 0.863, 0.45);
          for (let j = 0; j < 3; j++)
            body.talon(armour, s * (0.41 + j * 0.206), 0.686, -0.22, 0.276, 0.365, 0.835, -1.436, s * 0.19);
        });
        break;
      case 3:
        legs(2, 0.452, 0.189, true, -0.138);
        body.carapace(joint, 0, -0.171, 0, 1.421, 0.632, 1.202);
        core(0, 0.196, 0.381, 0.872, 0xff5325);
        for (let j = 0; j < 4; j++) body.rim(j % 2 ? brass : joint, 0, 0.197, 0.15 - j * 0.13, 1.02, 0.965, 0.91);
        pair((s) => body.bevel(steel, s * 0.357, -0.152, 0.401, 0.139, 0.214, 0.521));
        pair((s) => body.talon(steel, s * 0.521, 0.362, 0, 0.142, 0.219, 0.871, -1.435, -s * 0.31));
        break;
      case 4:
        body.plate(armour, 0, -0.17, -0.039, 1.718, 0.936, 1.672);
        pair((s) => {
          tread(s, -0.569);
          body.plate(steel, 0.686 * s, 0.046, 0.012, 0.387, 0.351, 1.53, 0, 0, -s * 0.36);
          for (let j = 0; j < 4; j++)
            body.plate(j % 2 ? ice : joint, s * 0.693, 0.161, 0.649 - j * 0.21, 0.226, 0.147, 0.092);
        });
        turbine(0, 0.118, 0.883, 1.279, 1);
        body.rim(violet, 0, 0.135, 0.946, 1.548, 1.548, 0.54);
        break;
      case 5:
      case 23: {
        const hunter = id === 5;
        legs(1, hunter ? 0.38 : 0.29, hunter ? 0.338 : 0.236, false, 0.053);
        body.tendon(hide, 0, 0.241, 0, 0.897, 0.771, 1.58, -0.307);
        body.talon(armour, 0, 0.116, -0.981, 0.482, 0.423, 1.53, -0.409, pi);
        const a = skull(0.487, 0.617, hunter ? 0.671 : 0.626);
        pair((s) => {
          if (hunter) {
            a.talon(bone, s * 0.149, 0.643, 0.276, 0.191, 0.237, 0.911, -0.496, s * 2.839);
            claw(s, s * 0.433, 0.269, 0.341, 0.226);
          } else {
            claw(s, s * 0.436, 0.39, 0.261, 0.242, true, 'blade');
            body.fin(bone, s * 0.338, 0.522, -0.351, 0.232, 0.54, 1.535, -0.525, s * 2.765);
          }
        });
        break;
      }
      case 6:
      case 14: {
        const big = id === 14;
        body.carapace(armour, 0, 0, 0, big ? 1.543 : 0.717, big ? 0.756 : 0.492, big ? 2.538 : 1.973);
        body.fin(black, 0, 0.109, 0.557, 0.667, 0.312, 1.179);
        body.plate(heat, 0, 0.171, 0.776, 0.433, 0.044, 0.393);
        pair((s) => {
          const x = s * (big ? 1.101 : 0.772),
            a = section('wing', x, 0, 0, s);
          body.fin(steel, x * 0.68, 0, -0.211, 0.643, 0.177, Math.abs(x) * 1.72, 0, s * 2.01);
          a.bevel(joint, x, 0.019, -0.241, big ? 0.63 : 0.395, big ? 0.62 : 0.395, 1.411);
          a.bevel(ice, x, 0.019, -0.938, big ? 0.48 : 0.295, big ? 0.48 : 0.295, 0.116);
          a.fin(armour, x, 0.291, -0.596, 0.105, 0.629, 0.744, 0.31);
          if (!low)
            for (let i = 0; i < 5; i++)
              a.bevel(
                i === 2 ? brass : steel,
                x,
                0.019,
                0.334 - i * 0.168,
                big ? 0.675 : 0.442,
                big ? 0.675 : 0.442,
                0.041,
              );
          if (big) {
            const bay = section('bay', s * 0.519, -0.227, 0, s);
            bay.plate(steel, s * 0.283, -0.383, 0.057, 0.542, 0.153, 1.639);
            for (let j = -1; j <= 1; j++) body.bevel(heat, s * 0.28, -0.319, 0.412 * j, 0.199, 0.215, 0.407);
          } else muzzle(a, x, -0.173, 0.08, 0.155, 0.999);
        });
        break;
      }
      case 7:
        pair((s) => tread(s));
        body.plate(armour, 0, -0.309, 0, 1.631, 0.633, 1.965);
        body.tube(steel, 0, 0.021, 0, 1.245, 0.263, 1.245);
        pair((s) => {
          const a = gun(s * 0.467, 0.335, 0.038, s, 3, 0.211);
          a.plate(heat, s * 0.46, 0.595, 0.122, 0.377, 0.037, 0.323);
        });
        break;
      case 8:
        legs(2, 0.299, 0.286, false, -0.196);
        body.carapace(armour, 0, 0.116, -0.157, 1.138, 0.988, 2.032, -0.232);
        skull(0.137, 0.926, 0.852);
        for (let k = 0; k < 6; k++)
          body.fin(0x69647e, 0, 0.54 - k * 0.047, 0.381 - k * 0.266, 0.17, 0.499, 0.649, -0.41, pi);
        body.talon(tendon, 0, 0.03, -1.419, 0.244, 0.279, 1.291, 0.442, pi);
        break;
      case 9:
        legs(1, 0.34, 0.242, false, 0.226);
        body.tendon(armour, 0, 0.141, 0, 0.704, 0.77, 1.61, -0.39);
        pair((s) => {
          const a = section('jaw', s * 0.249, 0.134, 0.66, s);
          a.talon(bone, s * 0.259, 0.17, 0.885, 0.234, 0.243, 0.817, 0.28, -s * 0.339);
          body.talon(heat, s * 0.205, 0.489, -0.172, 0.096, 0.113, 0.954, -0.63, s * 2.94);
        });
        break;
      case 10: {
        const a = section('wheel');
        a.tube(black, 0, 0, 0, 1.796, 1.431, 1.796, 0, 0, pi / 2);
        circle(low ? 8 : 16, (y, z, angle, j) =>
          a.plate(j % 2 ? steel : joint, 0, y * 0.888, z * 0.888, 1.473, 0.263, 0.203, -angle),
        );
        pair((s) => {
          const shield = section('bay', s * 0.739, 0.094, 0.516, s);
          shield.carapace(armour, s * 0.427, 0.299, 0.766, 0.837, 1.114, 0.53, -0.121);
          shield.fin(brass, s * 0.451, 0.339, 1.025, 0.101, 0.834, 0.143);
          body.tube(brass, s * 0.754, 0, 0, 0.953, 0.144, 0.953, 0, 0, pi / 2);
        });
        break;
      }
      case 11:
        legs(3, 0.662, 0.207, false, -0.193);
        for (let j = 0; j < 4; j++)
          body.carapace(
            j % 2 ? 0x3c745a : armour,
            0,
            0.066 + j * 0.064,
            0.48 - j * 0.412,
            1.781 - j * 0.115,
            1.096,
            0.961,
            -0.124,
          );
        pair((s) => {
          const a = section('jaw', s * 0.649, 0, 0.663, s);
          a.talon(acid, s * 0.82, -0.14, 1.12, 0.379, 0.357, 1.235, 0.133, -s * 0.154);
          a.talon(bone, s * 0.582, -0.211, 1.166, 0.154, 0.236, 0.824, -0.11, s * 0.354);
        });
        core(0, -0.129, 0.949, 0.388, acid);
        break;
      case 12:
      case 15:
      case 24: {
        const guard = id === 15,
          phase = id === 12;
        legs(1, guard ? 0.427 : 0.326, guard ? 0.397 : 0.291, true);
        ribs(guard ? 1.462 : phase ? 0.818 : 1.231, 0.121, 0.923);
        skull(0.613, 0.11, 0.687, true);
        pair((s) => {
          body.carapace(armour, s * 0.564, 0.361, -0.042, guard ? 0.792 : 0.481, 0.506, 0.771);
          body.plate(armourEdge, s * 0.59, 0.38, 0.293, 0.289, 0.052, 0.132);
          if (phase) {
            claw(s, s * 0.461, 0.32, 0.003, 0.219, true);
            body.fin(0x68588f, s * 0.496, 0.574, -0.279, 0.23, 0.395, 1.287, -0.861, s * 2.65);
          } else if (guard && s < 0) {
            const a = section('shield', -0.61, 0.1, 0.44, -1);
            a.plate(0x264658, -0.676, 0, 0.687, 1.033, 1.424, 0.268);
            a.rim(ice, -0.676, 0, 0.856, 0.938, 1.427, 0.411);
            a.fin(ice, -0.676, 0, 0.849, 0.178, 1.131, 0.179);
          } else if (s > 0) gun(0.634, 0.121, 0.453, s, guard ? 2 : 1, guard ? 0.205 : 0.227);
          else claw(s, -0.501, 0.31, -0.082, 0.246);
        });
        if (phase) core(0, 0.211, 0.468, 0.33, violet);
        if (id === 24) body.plate(steel, 0.248, 0.04, 0.58, 0.85, 0.224, 0.33, 0.19, -0.13);
        break;
      }
      case 13:
        body.carapace(tendon, 0, 0, -0.29, 1.29, 1.32, 1.212);
        core(0, 0, 0.222, 1.193, 0xfe56ac);
        circle(5, (x, y, a, j) => {
          const flap = section('petal', x * 0.479, y * 0.479, 0, j % 2 ? 1 : -1, j);
          flap.carapace(armour, x * 0.739, y * 0.739, -0.183, 0.761, 0.59, 1.351, 0.03, 0.13, -a);
          muzzle(flap, x * 0.777, y * 0.777, 0.117, 0.195, 0.441, violet);
        });
        break;
      case 16:
        legs(1, 0.313, 0.297, true);
        ribs(1.076, 0.016, 0.871);
        skull(0.532, 0.141, 0.648, true);
        body.rim(brass, 0, 0.381, -0.52, 2.349, 1.633, 0.529);
        const gate = section('rotor', 0, 0.381, -0.53, 1);
        gate.rim(violet, 0, 0.381, -0.53, 2.047, 1.967, 0.511);
        circle(7, (x, y, a) => gate.fin(steel, x, y + 0.381, -0.56, 0.222, 0.404, 0.331, 0, 0, -a));
        pair((s) => {
          claw(s, s * 0.551, 0.284, 0.05, 0.296, false, 'summon');
          claw(s, s * 0.532, 0.017, -0.17, 0.211, true, 'arm');
        });
        break;
      case 17:
        legs(3, 0.737, 0.282, true, 0.13);
        body.plate(armour, 0, 0.152, 0, 1.787, 0.621, 1.823);
        pair((s) => gun(0.548 * s, 0.535, 0.271, s, 2, 0.263));
        core(0, 0.12, 0.933, 0.426);
        break;
      case 22: {
        legs(2, 0.429, 0.417, false, -0.147);
        body.carapace(armour, 0, 0.084, -0.165, 1.585, 1.239, 2.357);
        const head = skull(0.087, 0.873, 1.046);
        head.carapace(armour, 0, -0.104, 1.342, 0.76, 0.486, 0.787);
        pair((s) => head.bevel(joint, s * 0.154, -0.097, 1.731, 0.125, 0.064, 0.056));
        for (let j = 0; j < 6; j++)
          body.talon(bone, 0, 0.641 - 0.033 * j, 0.315 - 0.223 * j, 0.271, 0.218, 0.701, -1.32, 0, 0.142);
        pair((s) => {
          head.talon(bone, s * 0.636, 0.384, 0.97, 0.369, 0.388, s < 0 ? 1.461 : 0.822, -0.779, s * 0.939);
          for (let j = 0; j < 3; j++)
            body.carapace(bone, s * 0.5, 0.429, 0.311 - 0.395 * j, 0.518, 0.451, 0.617, 0.06, s * 0.16);
        });
        break;
      }
      case 28:
        body.carapace(armour, 0, 0.279, -0.034, 1.362, 1.589, 1.224);
        for (let j = 0; j < 4; j++)
          body.rim(j % 2 ? hide : brass, 0, 0.19 * j, 0.051, 1.398 - 0.09 * j, 1.48 - 0.081 * j, 0.401, pi / 2);
        tentacles(8, 0.626, -0.16);
        core(0, 0.277, 0.617, 0.528, acid);
        break;
      case 18:
        legs(1, 0.473, 0.534, false, -0.112);
        for (let j = 0; j < 5; j++)
          body.rock(j % 2 ? 0x966244 : armour, 0, 0.385 - j * 0.135, -0.063, 1.969 - j * 0.137, 0.556, 1.332);
        pair((s) => {
          const a = claw(s, s * 0.924, 0.362, 0, 0.761);
          a.rock(0x684439, s * 1.119, -0.292, 0.26, 0.951, 0.897, 1.133);
          for (let j = 0; j < 4; j++)
            body.fin(
              j % 2 ? brass : 0xb87948,
              s * (0.239 + j * 0.184),
              0.695 - j * 0.061,
              -0.063,
              0.336,
              0.373,
              0.949,
              -1.495,
              s * 0.472,
            );
        });
        body.rock(0x42323a, 0, 0.631, 0.434, 0.845, 0.779, 0.781);
        break;
      case 19:
        pair((s) => {
          tread(s);
          const a = section('press', s * 0.864, 0.434, 0, s);
          a.plate(steel, s * 0.923, 0.32, 0.219, 0.486, 0.598, 1.269);
          for (const k of [-1, 1]) a.tube(silver, s * 0.911 + k * 0.113, 0.023, 0.619, 0.13, 0.781, 0.13);
          a.plate(brass, s * 0.918, -0.363, 0.677, 0.721, 0.293, 0.647);
          const saw = section('saw', s * 0.74, -0.177, 0.929, s);
          saw.bevel(steel, s * 0.74, -0.177, 0.929, 0.77, 0.77, 0.092);
          circle(14, (x, y, a) =>
            saw.fin(silver, s * 0.74 + x * 0.395, -0.177 + y * 0.395, 0.932, 0.15, 0.247, 0.071, 0, 0, 0.52 - a),
          );
          body.bevel(hide, s * 0.372, 0.082, 0.069, 0.271, 0.308, 1.187);
        });
        body.plate(armour, 0, 0.003, 0, 1.311, 1.376, 1.338);
        for (let j = -3; j <= 3; j++) body.plate(j % 2 ? black : brass, 0, 0.116 * j, 0.678, 1.076, 0.081, 0.106);
        body.plate(brass, 0, 0.701, 0, 1.689, 0.178, 1.413);
        break;
      case 20:
        body.carapace(armour, 0, -0.059, -0.277, 1.758, 1.53, 1.589);
        body.rim(joint, 0, 0.084, -0.174, 2.46, 2.081, 1.963);
        pair((s) => {
          turbine(0.775 * s, 0.149, 0.428, 0.913, s);
          core(0.666 * s, -0.456, 0.749, 0.372, ice, 'node', s);
        });
        turbine(0, 0.514, 0.11, 0.846, -1);
        body.bevel(black, 0, -0.456, 0.423, 0.821, 0.779, 1.387);
        break;
      case 21:
        legs(3, 0.833, 0.381, true, 0.219);
        body.plate(armour, 0, -0.154, 0, 1.821, 0.657, 2.471);
        body.plate(steel, 0, 0.243, -0.273, 1.566, 0.422, 1.738);
        pair((s) => {
          gun(s * 0.724, 0.371, 0.454, s, 2, 0.247);
          gun(s * 0.425, 0.649, -0.574, s * 0.5, 1, 0.303);
          for (let j = 0; j < 5; j++) body.plate(brass, s * 0.936, -0.076, 0.755 - 0.398 * j, 0.224, 0.282, 0.202);
        });
        break;
      case 25: {
        // Obsidian vestments, travelling solar halo and an inlaid bronze mantle.
        legs(1, 0.371, 0.349, true, -0.193);
        for (let j = 0; j < 7; j++) {
          const w = 1.351 - j * 0.072;
          body.plate(armour, 0, 0.449 - j * 0.151, 0, w, 0.248, 0.894);
          body.plate(brass, 0, 0.54 - j * 0.151, 0, w + 0.018, 0.032, 0.902);
        }
        const mask = section('head', 0, 0.616, 0);
        mask.carapace(0x1d1b21, 0, 0.707, 0.114, 0.657, 0.801, 0.757);
        mask.fin(0xd0974c, 0, 0.746, 0.417, 0.251, 0.546, 0.257);
        // Six independently hinged sectors form the solar crown.
        for (let sector = 0; sector < 6; sector++) {
          const halo = section('sun', 0, 0.493, -0.488, 1, sector);
          for (let j = sector * 3; j < sector * 3 + 3; j++) {
            const a = (j * pi) / 9,
              x = Math.sin(a),
              y = Math.cos(a);
            halo.plate(0xffb938, x * 1.09, 0.493 + y * 1.09, -0.488, 0.41, 0.143, 0.134, 0, 0, -a);
            halo.fin(
              j % 2 ? brass : armour,
              x * 1.209,
              0.493 + y * 1.209,
              -0.478,
              0.171,
              j % 3 ? 0.349 : 0.641,
              0.199,
              0,
              0,
              -a,
            );
          }
        }
        pair((s) => {
          const arm = section('summon', s * 0.723, 0.391, 0, s);
          arm.bevel(armour, s * 0.85, 0.015, 0, 0.377, 0.409, 1.167, 1.36);
          for (let j = 0; j < 4; j++) arm.tube(brass, s * 0.85, 0.322 - j * 0.172, 0, 0.439, 0.042, 0.437);
          arm.bevel(brass, s * 0.955, -0.106, 0.437, 0.074, 0.079, 1.657, pi / 2);
          arm.gem(ice, s * 0.955, 0.761, 0.437, 0.351, 0.436, 0.336);
          mask.fin(brass, s * 0.313, 0.92, 0, 0.206, 0.223, 0.684, -1.07, s * 0.48);
        });
        break;
      }
      case 26:
        legs(1, 0.376, 0.414, true, -0.106);
        ribs(1.417, 0.107, 1.063);
        skull(0.618, 0.178, 0.732, true);
        pair((s) => {
          const pauldron = section('arm', s * 0.729, 0.439, 0, s);
          pauldron.carapace(armour, s * 0.753, 0.408, -0.079, 0.805, 0.571, 1.108);
          pauldron.bevel(black, s * 0.883, -0.042, 0.041, 0.372, 0.374, 0.844, 1.376);
          pauldron.fin(brass, s * 0.815, 0.722, -0.215, 0.234, 0.431, 1.055, -1.031, s * 2.681);
          gun(s * 0.84, -0.227, 0.327, s, s === 1 ? 3 : 1, s === 1 ? 0.154 : 0.29);
          for (let k = 0; k < 3; k++)
            body.fin(brass, s * (0.74 + k * 0.173), 0.513, 0.023 - k * 0.17, 0.139, 0.243, 0.968, -0.553, s * 2.295);
        });
        break;
      case 27:
        body.carapace(armour, 0, 0.014, -0.092, 2.501, 1.486, 2.58);
        body.rim(steel, 0, 0.028, 0, 3.108, 2.695, 0.956, pi / 2);
        tentacles(10, 0.889, -0.287);
        for (let j = -3; j <= 3; j++)
          body.carapace(hide, j * 0.216, 0.514, -0.012, 0.295, 0.535 - Math.abs(j) * 0.06, 1.551);
        pair((s) => {
          gun(s * 1.061, 0.152, 0.696, s, 2, 0.159);
          core(s * 0.708, 0.024, 1.033, 0.326, 0xff6399, 'node', s);
          body.talon(bone, s * 0.862, 0.489, -0.675, 0.379, 0.441, 1.662, -0.687, s * 2.951);
        });
        break;
    }
    if (boss) {
      const y = (t.weak - t.y) / (t.fly ? t.r : t.y),
        z = { 18: 0.905, 19: 0.779, 20: 1.132, 21: 1.236, 25: 0.578, 26: 0.731, 27: 1.274 }[id];
      core(0, y, z, id === 27 ? 0.417 : 0.357, 0xff3514, 'weak');
      pair((s) => {
        // Stowed outriggers deploy at 66% and 32%. Only the outer armour
        // is shed. Omega's sockets have independent damage state.
        const module = section('deploy', s * 0.643, 0.446, -0.16, s);
        const base = s * 0.723;
        if (id === 18) {
          for (let j = 0; j < 5; j++) {
            const len = 1.51 - j * 0.141;
            module.crag(
              j % 2 ? 0x985432 : 0x794536,
              base + s * j * 0.166,
              0.75 - j * 0.093,
              -0.139,
              0.33,
              0.35,
              len,
              -1.15,
              s * 0.791,
            );
            module.fin(
              0xff9442,
              base + s * j * 0.166,
              0.79 - j * 0.093,
              0.028,
              0.133,
              0.11,
              len * 0.886,
              -1.18,
              s * 0.791,
            );
          }
        } else if (id === 19) {
          module.plate(steel, s * 1.031, 0.593, -0.063, 0.927, 0.23, 0.556);
          for (let j = 0; j < 3; j++) {
            module.bevel(
              j % 2 ? brass : joint,
              base + s * 0.259 * j,
              0.922,
              -0.011,
              0.217,
              0.246,
              1.19 - j * 0.16,
              -1.27,
            );
            module.bevel(heat, base + s * 0.259 * j, 1.408 - j * 0.069, 0.151, 0.166, 0.212, 0.067, -1.27);
          }
        } else if (id === 20) {
          module.rim(ice, s * 0.85, 0.21, -0.309, 1.934, 1.89, 0.811);
          module.rim(brass, s * 0.85, 0.21, -0.317, 2.13, 2.07, 1.39);
          for (let j = 0; j < 5; j++)
            module.plate(
              steel,
              s * (0.85 + Math.sin(j * 0.61) * 0.956),
              0.21 + Math.cos(j * 0.61) * 0.956,
              -0.309,
              0.271,
              0.231,
              0.321,
              0,
              0,
              -s * j * 0.61,
            );
        } else if (id === 21) {
          module.plate(armour, s * 1.079, 0.679, -0.332, 1.15, 0.502, 1.09);
          for (let j = 0; j < 4; j++) muzzle(module, s * (0.804 + j * 0.187), 0.83, 0.013, 0.144, 1.21, 0xffaf2f);
          module.bevel(steel, s * 1.27, 1.034, -0.718, 0.071, 0.103, 1.11, -pi * 0.5);
        } else if (id === 25) {
          for (let j = 0; j < 9; j++) {
            const a = j * pi * 0.096 - 0.424;
            module.fin(
              j % 2 ? brass : 0x261c29,
              s * (0.934 + Math.sin(a) * 0.672),
              0.608 + Math.cos(a) * 0.698,
              -0.501,
              0.213,
              0.371,
              1.209,
              -1.31,
              s * a,
            );
            module.gem(
              ice,
              s * (0.934 + Math.sin(a) * 0.674),
              0.616 + Math.cos(a) * 0.699,
              -0.317,
              0.124,
              0.263,
              0.127,
              0,
              0,
              -s * a,
            );
          }
        } else if (id === 26) {
          module.plate(steel, s * 0.894, 0.621, -0.241, 0.492, 0.441, 0.89);
          module.plate(brass, s * 0.921, 0.774, 0.19, 0.419, 0.103, 0.062);
          for (let j = 0; j < 3; j++) muzzle(module, s * (0.733 + j * 0.189), 0.863, -0.218, 0.149, 0.987);
          module.fin(0xbf3526, s * 1.12, 0.754, -0.304, 0.231, 0.291, 1.622, -0.958, s * 1.401);
        } else {
          for (let j = 0; j < 6; j++) {
            module.talon(
              j % 2 ? hide : 0x945068,
              s * (0.743 + j * 0.174),
              0.612 - j * 0.079,
              -0.137 - j * 0.087,
              0.339,
              0.352,
              1.645,
              -0.761,
              s * (0.92 + j * 0.164),
            );
            module.bevel(0xff6953, s * (0.743 + j * 0.174), 0.598 - j * 0.079, 0.026 - j * 0.087, 0.113, 0.161, 0.29);
          }
          module.rim(0xe66364, s * 1.202, 0.733, -0.114, 1.154, 1.154, 0.151);
        }
        const armourPlate = section('breakaway', s * 0.516, 0.221, 0, s);
        armourPlate.carapace(armour, s * 0.513, 0.221, z * 0.585, 0.463, 0.569, 0.456, -0.209, s * 0.35);
        armourPlate.fin(brass, s * 0.513, 0.221, z * 0.585 + 0.201, 0.136, 0.419, 0.118, 0.1, s * 0.31);
        body.fin(heat, s * 0.517, 0.216, z * 0.585, 0.253, 0.458, 0.161);
      });
    }
    return groups.map(({ b, ...art }) => {
      const geo = b.build();
      geo.userData = art;
      return geo;
    });
  }
  Object.assign(ST, { batch, monster });
})();

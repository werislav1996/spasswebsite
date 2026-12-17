'use strict';
(() => {
  const T = THREE,
    pi = Math.PI,
    metal = 0x424b5a,
    edge = 0x929fad,
    black = 0x171b25,
    grip = 0x292c36,
    brass = 0xffb847;
  // View and terminal use the same receivers, magazines and moving parts.
  function weaponModel(id, hands = true) {
    const group = new T.Group(),
      b = ST.batch(),
      spin = ST.batch(),
      paws = ST.batch();
    const dual = id === 1 || id === 25;
    const c = ST.weapons[id].color,
      L = [
        0.6, 0.48, 0.97, 0.87, 0.58, 0.94, 1.06, 0.92, 0.68, 1.08, 0.84, 0.89, 0.91, 0.83, 1.06, 0.55, 0.93, 0.63, 1.06,
        0.93, 1.21, 1.05, 0.4, 0.81, 0.71, 0.57,
      ][id];
    const tube = (m, col, x, y, z, r, len) => m.tube(col, x, y, z, r, len, r, pi / 2);
    function barrel(m, x, y, r, end = -L) {
      tube(m, metal, x, y, end / 2, r, -end);
      for (const f of [0.38, 0.57, 0.88, 0.98]) tube(m, f === 0.88 ? c : black, x, y, end * f, r * 1.22, 0.032);
      tube(m, black, x, y, end - 0.006, r * 0.74, 0.016);
    }
    function paw(x, y, z, sign, parts = paws) {
      // Four separate knuckles and a dark glove rim remain visible above the lower HUD.
      parts.orb(0x575662, x + sign * 0.068, y - 0.14, z + 0.13, 0.19, 0.45, 0.24, -0.61, 0, sign * 0.32);
      parts.tube(grip, x + sign * 0.023, y - 0.073, z + 0.05, 0.215, 0.127, 0.215, -0.62, 0, sign * 0.28);
      parts.orb(0x8791a1, x, y, z, 0.235, 0.218, 0.25);
      for (let j = 0; j < 4; j++) {
        parts.orb(0xbac1ca, x - sign * 0.057, y + 0.072, z - 0.085 + j * 0.057, 0.128, 0.126, 0.064);
        parts.orb(0x4d5060, x - sign * 0.107, y + 0.109, z - 0.085 + j * 0.057, 0.044, 0.041, 0.035);
      }
    }
    for (const s of dual ? [-1, 1] : [1]) {
      const x = dual ? s * 0.28 : 0;
      paw(
        x + s * (dual ? 0.097 : 0.091),
        id === 0 || id === 15 ? -0.012 : dual || id === 17 ? -0.057 : -0.081,
        -0.074,
        s,
      );
      if (id === 0) {
        b.tube(black, 0, 0.078, 0, 0.067, 0.58, 0.067);
        b.tube(c, 0, 0.04, 0, 0.072, 0.077, 0.072);
        b.tube(metal, 0, 0.47, 0, 0.52, 0.092, 0.52, pi / 2);
        b.ring(edge, 0, 0.47, 0.05, 0.581, 0.581, 0.41);
        b.orb(black, 0, 0.47, 0.046, 0.46, 0.46, 0.061);
        b.orb(brass, 0, 0.433, 0.081, 0.137, 0.11, 0.01);
        for (let j = -1; j <= 1; j++) b.orb(brass, j * 0.068, 0.517 - 0.021 * Math.abs(j), 0.085, 0.049, 0.067, 0.01);
        continue;
      }
      if (id === 17 || id === 25) {
        const m = s < 0 ? spin : b;
        const wood = 0x8c431c;
        m.box(wood, x, -0.107, 0.045, 0.096, 0.241, 0.142, -0.36);
        m.box(black, x, -0.206, 0.082, 0.106, 0.026, 0.151, -0.36);
        // Cut-out frame, long ribbed barrel and exposed six-chamber cylinder.
        m.box(metal, x, 0.011, 0.014, 0.103, 0.119, 0.094);
        m.box(edge, x, 0.088, -0.155, 0.084, 0.037, 0.414);
        m.box(black, x, -0.063, -0.132, 0.082, 0.034, 0.296);
        tube(m, edge, x, 0.053, -L * 0.68, 0.093, L * 0.65);
        tube(m, black, x, 0.053, -L, 0.069, 0.024);
        m.box(black, x, 0.101, -L * 0.71, 0.021, 0.021, L * 0.58);
        m.box(brass, x, 0.122, -L + 0.042, 0.017, 0.044, 0.033);
        tube(m, metal, x, -0.012, -L * 0.7, 0.061, L * 0.49);
        tube(m, black, x, 0, -0.144, 0.196, 0.205);
        for (let j = 0; j < 6; j++) {
          const a = ((j + 0.5) * pi) / 3;
          tube(m, edge, x + 0.08 * Math.sin(a), 0.08 * Math.cos(a), -0.149, 0.049, 0.182);
          tube(m, brass, x + 0.072 * Math.sin(a), 0.072 * Math.cos(a), -0.033, 0.042, 0.014);
          tube(m, 0x85512a, x + 0.072 * Math.sin(a), 0.072 * Math.cos(a), -0.023, 0.02, 0.01);
        }
        m.ring(brass, x, -0.11, -0.124, 0.156, 0.118, 0.127, 0, pi / 2);
        m.box(black, x, 0.079, 0.044, 0.033, 0.116, 0.036, -0.42);
        m.box(brass, x, 0.126, 0.072, 0.041, 0.024, 0.055);
        if (!dual) paw(-0.099, -0.059, -0.083, -1);
        continue;
      }
      if (id === 15) {
        b.tube(0x513127, 0, 0.02, 0, 0.08, 0.31, 0.08);
        for (let j = 0; j < 6; j++) b.tube(black, 0, j * 0.033 - 0.07, 0, 0.089, 0.012, 0.089);
        b.box(brass, 0, 0.18, 0, 0.06, 0.038, 0.235);
        b.box(edge, 0, 0.364, -0.018, 0.036, 0.345, 0.139);
        b.box(0xf2faff, 0, 0.364, -0.087, 0.018, 0.345, 0.019);
        b.cone(edge, 0, 0.593, -0.018, 0.036, 0.122, 0.14);
        for (let j = 0; j < 7; j++) b.box(metal, 0, 0.23 + j * 0.032, 0.057, 0.039, 0.019, 0.024, 0.42);
        continue;
      }
      if (id === 16) {
        b.box(black, 0, -0.054, -0.012, 0.087, 0.1, 0.33);
        b.box(c, 0, 0, -0.243, 0.26, 0.244, 0.38);
        b.box(black, 0, 0.066, -0.234, 0.27, 0.061, 0.39);
        for (let j = 0; j < 7; j++) b.box(metal, 0, 0.132, -0.12 - j * 0.033, 0.21, 0.023, 0.018);
        b.ring(grip, -0.087, 0.094, -0.31, 0.48, 0.44, 0.56, 0, 0.17, -0.27);
        b.box(edge, 0, 0, -0.64, 0.051, 0.168, 0.6);
        b.box(grip, 0, 0, -0.64, 0.061, 0.112, 0.55);
        for (let j = 0; j < 15; j++)
          for (const s of [-1, 1]) spin.box(black, 0, s * 0.092, -0.412 - 0.036 * j, 0.079, 0.044, 0.021, s * 0.43);
        b.tube(edge, 0, 0, -0.927, 0.178, 0.05, 0.178, 0, 0, pi / 2);
        paw(-0.243, 0.033, -0.29, -1);
        continue;
      }
      if (id === 22) {
        b.orb(black, 0, 0.048, -0.123, 0.39);
        b.tube(brass, 0, 0.047, -0.123, 0.396, 0.108, 0.396);
        b.tube(metal, 0, 0.233, -0.123, 0.144, 0.077, 0.144);
        spin.ring(0xff4734, 0, 0.317, -0.123, 0.142, 0.139, 0.17);
        for (let j = -1; j <= 1; j++) b.gem(0xff381f, j * 0.058, 0.048, 0.078, 0.04, 0.067, 0.017);
        paw(-0.149, -0.061, -0.169, -1);
        continue;
      }
      const heavy = [6, 7, 8, 10, 13, 14, 19, 21, 23, 24].includes(id),
        w = heavy ? 0.255 : dual || id === 17 ? 0.096 : 0.159;
      b.box(grip, x, -0.124, -0.02, w * 0.68, 0.237, 0.133, -0.32);
      b.box(metal, x, -0.014, -0.131, w, 0.14, 0.42);
      b.box(black, x, 0.044, -0.194, w * 1.07, 0.046, 0.47);
      b.box(c, x, 0.004, 0.082, w * 0.84, 0.092, 0.028);
      b.box(grip, x, 0.006, 0.099, w * 0.65, 0.066, 0.014);
      for (let j = -1; j <= 1; j++) tube(b, j === 0 ? c : edge, x + j * w * 0.24, 0.011, 0.108, 0.013, 0.008);
      for (const k of [-1, 1]) {
        b.box(c, x + k * w * 0.48, 0.006, -0.21, 0.018, 0.079, 0.28);
        b.box(black, x + k * w * 0.46, 0.059, 0.02, 0.026, 0.077, 0.052);
        b.box(0x91fcf8, x + k * w * 0.46, 0.08, 0.049, 0.012, 0.015, 0.009);
      }
      if (!heavy) {
        for (let j = 0; j < 8; j++) b.box(edge, x, 0.061, -0.095 - 0.036 * j, w * 0.9, 0.026, 0.016);
        b.box(black, x, 0.062, -L * 0.77, 0.022, 0.095, 0.031);
      }
      switch (id) {
        case 1:
          barrel(s < 0 ? spin : b, x, 0, 0.085);
          (s < 0 ? spin : b).box(edge, x, 0.04, -0.205, 0.104, 0.061, 0.41);
          break;
        case 2:
        case 3:
        case 18:
          if (id === 2) {
            for (const k of [-1, 1]) barrel(spin, x + k * 0.056, 0.025, 0.107);
          } else {
            barrel(b, 0, 0.02, 0.116);
            tube(b, black, 0, -0.081, -0.37, 0.08, 0.64);
            if (id === 3) b.tube(grip, 0, -0.17, -0.2, 0.28, 0.17, 0.28);
          }
          for (let j = 0; j < 7; j++)
            (id === 3 ? b : spin).box(j % 2 ? 0x773315 : c, 0, -0.047, -0.4 - j * 0.038, 0.205, 0.097, 0.037);
          for (let j = 0; j < 4; j++) {
            b.tube(0xe72a22, -0.093, -0.04, -j * 0.057, 0.046, 0.119, 0.046);
            b.tube(brass, -0.093, 0.023, -j * 0.057, 0.047, 0.023, 0.047);
          }
          break;
        case 4:
        case 5:
          barrel(b, 0, 0, 0.084);
          b.box(black, 0, -0.154, -0.275, 0.099, 0.267, 0.131, 0.19);
          b.box(c, 0, 0, -0.46, 0.14, 0.156, 0.28);
          for (let j = 0; j < 5; j++) b.box(grip, 0, 0.074, -0.38 - j * 0.041, 0.15, 0.019, 0.022);
          if (id === 4) {
            b.tube(0x252c33, 0, -0.163, -0.276, 0.312, 0.14, 0.312);
            b.tube(brass, 0, -0.123, -0.276, 0.318, 0.012, 0.318);
            b.box(0x804426, 0, -0.112, -0.482, 0.107, 0.219, 0.098, 0.19);
            spin.box(edge, -0.084, 0.073, -0.2, 0.047, 0.045, 0.111);
          }
          if (id === 5) {
            tube(b, black, 0, 0.127, -0.192, 0.104, 0.35);
            tube(b, 0x44e7ff, 0, 0.127, -0.011, 0.082, 0.016);
          }
          break;
        case 6:
          for (let i = 0; i < 6; i++)
            barrel(spin, 0.116 * Math.sin((i * pi) / 3), 0.116 * Math.cos((i * pi) / 3), 0.077);
          for (const z of [-0.89, -0.52, -0.27]) tube(spin, z === -0.52 ? c : grip, 0, 0, z, 0.337, 0.072);
          tube(b, metal, 0, 0, -0.09, 0.368, 0.34);
          for (const z of [-0.23, -0.058, 0.079]) tube(b, z === -0.058 ? brass : black, 0, 0, z, 0.381, 0.026);
          for (let i = 0; i < 9; i++) {
            const a = i * 0.35;
            tube(b, edge, Math.sin(a) * 0.146, Math.cos(a) * 0.146, 0.093, 0.023, 0.02);
            tube(b, black, Math.sin(a) * 0.146, Math.cos(a) * 0.146, 0.105, 0.011, 0.01);
          }
          b.box(grip, 0, 0.173, -0.087, 0.125, 0.081, 0.291);
          for (let j = 0; j < 5; j++) b.box(edge, 0, 0.216, -0.2 + j * 0.047, 0.13, 0.012, 0.02);
          for (let i = 0; i < 10; i++) {
            const x = -0.183 - i * 0.023,
              y = -0.024 - i * i * 0.0015;
            tube(b, brass, x, y, -0.09, 0.022, 0.27);
            tube(b, 0xad5c24, x, y, 0.052, 0.02, 0.023);
          }
          break;
        case 7:
        case 8:
        case 13:
          barrel(b, 0, 0, id === 13 ? 0.342 : 0.257);
          tube(b, id === 7 ? 0x526737 : metal, 0, 0, -0.26, 0.317, 0.62);
          for (let j = 0; j < 5; j++) tube(b, j === 4 ? c : grip, 0, 0, -0.056 - j * 0.087, 0.341, 0.037);
          if (id === 8)
            for (let j = 0; j < 6; j++)
              tube(spin, c, Math.sin((j * pi) / 3) * 0.145, Math.cos((j * pi) / 3) * 0.145, -0.332, 0.102, 0.195);
          if (id === 13) {
            spin.orb(c, 0, 0.056, -0.382, 0.39);
            for (let j = 0; j < 3; j++)
              spin.orb(black, 0.07 * Math.sin(j * 2.094), 0.221, -0.382 + 0.07 * Math.cos(j * 2.094), 0.051);
          }
          b.ring(edge, -0.134, 0.145, -0.3, 0.124, 0.124, 0.19);
          break;
        case 9:
          for (let j = 0; j < 4; j++) {
            const a = (j * pi) / 2,
              xx = Math.sin(a) * 0.094,
              yy = Math.cos(a) * 0.094;
            barrel(spin, xx, yy, 0.098);
            tube(spin, [0x2df3ff, 0xff2751, 0xc272ff, 0x99ff5c][j], xx, yy, -0.668, 0.102, 0.44);
          }
          tube(b, metal, 0, 0, -0.206, 0.326, 0.33);
          tube(b, edge, 0, 0, -0.32, 0.347, 0.04);
          break;
        case 19:
          barrel(b, 0, 0, 0.102);
          for (const k of [-1, 1]) {
            tube(b, 0xb52c20, k * 0.152, -0.043, -0.235, 0.143, 0.534);
            for (const z of [-0.44, -0.16, -0.01]) tube(b, edge, k * 0.152, -0.043, z, 0.155, 0.03);
          }
          b.cone(black, 0, 0, -0.8, 0.205, 0.251, 0.205, pi / 2);
          tube(b, brass, 0, -0.058, -0.84, 0.024, 0.31);
          spin.orb(0xff9f11, 0, -0.056, -1, 0.056, 0.049, 0.139);
          break;
        case 20:
          barrel(b, 0, 0, 0.073);
          b.box(0x405536, 0, -0.062, -0.282, 0.158, 0.099, 0.664);
          tube(b, black, 0, 0.143, -0.242, 0.125, 0.487);
          for (const z of [-0.47, -0.043]) {
            tube(b, grip, 0, 0.143, z, 0.187, 0.143);
            tube(b, c, 0, 0.143, z + 0.048, 0.193, 0.018);
          }
          tube(b, 0x327983, 0, 0.143, 0.031, 0.151, 0.008);
          b.tube(black, 0, 0.235, -0.209, 0.062, 0.075, 0.062);
          spin.orb(edge, -0.147, 0.023, -0.114, 0.065);
          spin.box(metal, -0.092, 0.01, -0.114, 0.125, 0.035, 0.035);
          break;
        case 21:
          tube(spin, black, 0, 0, -0.505, 0.37, 1.03);
          for (const z of [-1, -0.94, -0.6, -0.27, -0.17]) tube(spin, z === -1 ? brass : metal, 0, 0, z, 0.429, 0.066);
          b.orb(metal, 0, 0, -0.146, 0.482, 0.473, 0.49);
          b.ring(brass, 0, 0.027, 0.067, 0.244, 0.244, 0.224);
          b.gem(c, 0, 0.027, 0.09, 0.107, 0.152, 0.071);
          for (const k of [-1, 1]) b.box(0x744221, k * 0.221, -0.096, -0.428, 0.071, 0.247, 0.641);
          break;
        case 23:
          for (let j = 0; j < 6; j++) {
            const a = (j * pi) / 3,
              xx = 0.124 * Math.sin(a),
              yy = 0.124 * Math.cos(a);
            tube(spin, 0x215471, xx, yy, -0.49, 0.133, 0.62);
            tube(spin, c, xx, yy, -0.65, 0.142, 0.095);
            spin.cone(0xacfcff, xx, yy, -0.834, 0.097, 0.197, 0.096, -pi / 2);
          }
          b.orb(c, 0, 0.084, -0.224, 0.257, 0.229, 0.39);
          b.cone(0x168bbb, 0, 0.221, -0.18, 0.048, 0.19, 0.137, -0.46);
          break;
        case 24:
          b.box(0xb33221, 0, 0, -0.33, 0.355, 0.25, 0.624);
          for (let j = -1; j <= 1; j++) {
            tube(b, brass, j * 0.127, 0, -0.56, 0.126, 0.299);
            b.box(edge, j * 0.117, 0.12, -0.339, 0.016, 0.088, 0.49);
          }
          for (let j = 0; j < 4; j++)
            spin.tube([c, 0x692f21, 0xaadb3b, c][j], 0, 0.14 + j * 0.046, -0.283, 0.285, 0.045, 0.285);
          spin.orb(c, 0, 0.286, -0.283, 0.282, 0.146, 0.282);
          break;
        default:
          tube(b, black, 0, 0, -L * 0.44, 0.19, L * 0.9);
          tube(b, c, 0, 0, -L * 0.66, 0.142, L * 0.71);
          for (let j = 0; j < 5; j++) tube(b, j % 2 ? edge : c, 0, 0, -0.17 - j * 0.082, 0.224, 0.037);
          for (const k of [-1, 1]) {
            const gap = id === 11 ? 0.184 : id === 9 ? 0.082 : 0.126;
            b.box(metal, k * gap, 0, -L * 0.62, 0.077, 0.153, L * 0.65);
            b.box(c, k * gap, 0.08, -L * 0.62, 0.042, 0.014, L * 0.53);
            if (id === 11 || id === 12) b.cone(c, k * gap, 0, -L, 0.094, 0.32, 0.094, -pi / 2);
            if (id === 12) b.tube(0x44e7ff, k * 0.125, 0.032, -0.21, 0.077, 0.247, 0.077, 0.31);
          }
          if (id === 10) spin.orb(c, 0, 0.076, -0.32, 0.226);
          if (id === 14) {
            for (let j = 0; j < 3; j++) {
              b.tube(j === 1 ? c : edge, 0, 0.139, -0.258, 0.239, 0.16 - j * 0.027, 0.239);
            }
            for (let j = 0; j < 8; j++)
              tube(
                spin,
                j % 2 ? c : metal,
                0.155 * Math.sin((j * pi) / 4),
                0.155 * Math.cos((j * pi) / 4),
                -0.63,
                0.08,
                0.68,
              );
          }
      }
      if (!dual)
        paw(
          -w * (id === 21 ? 1.04 : 0.84),
          id === 6 ? 0.09 : id === 18 ? -0.054 : 0.007,
          -L * (id === 18 ? 0.49 : 0.42),
          -1,
          id === 18 && hands ? spin : paws,
        );
    }

    const mat = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x545264, shininess: 32, flatShading: true });
    // A narrow, camera-relative specular band keeps the dark metal readable in shade.
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 reflected=reflect(-normalize(vViewPosition),normal);
        float strip=1.-smoothstep(.025,.23,abs(reflected.y-.46));
        float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=vec3(.55,.75,1.)*(.10*strip+.16*rim);
        #include <opaque_fragment>`,
      );
    };
    const primary = new T.Mesh(b.build(), mat);
    group.add(primary);
    const rotor = new T.Mesh(spin.build(), mat);
    if (rotor.geometry.index.count) group.add(rotor);
    if (hands) group.add(new T.Mesh(paws.build(), new T.MeshLambertMaterial({ vertexColors: true })));
    group.userData = { primary, rotor, L };
    return group;
  }
  ST.weaponModel = weaponModel;
})();

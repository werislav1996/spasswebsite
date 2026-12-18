import { road } from './campaign.js';

// Detail assemblies share the streaming section, materials and instance batches
// of their host buildings. Coordinates are in metres, relative to the 6 m plateau.
// All ground-level fittings sit on existing collision solids, outside the lane or
// flush with the ground. No independent navigation or hit boxes are generated.
export function landmarks(item, sign, rig) {
  const pi = Math.PI,
    iron = 0x393933,
    steel = 0x4c514b,
    dark = 0x353b33,
    oak = 0x634b33,
    timber = 0x805c3f,
    brass = 0xb89952,
    ivory = 0xe9dab2,
    slate = 0x465651;
  const box = (c, x, y, z, w, a, d, rz = 0, rx = 0, ry = 0, id = '') =>
    item(0, c, x, y + 6, z, w, a, d, rz, rx, ry, id);
  const drum = (c, x, y, z, w, a, d, rz = 0, rx = 0, ry = 0, id = '') =>
    item(2, c, x, y + 6, z, w, a, d, rz, rx, ry, id);
  const lamp = (c, x, y, z, r, id = '') => item(8, c, x, y + 6, z, r, 0.035, r, 0, pi / 2, 0, id);
  const when = (id, test) =>
    rig(id, 0, 0, 0, (m, s) => {
      m.visible = !!test(s);
    });
  function rotate(id, x, y, z, active, rate) {
    rig(id, x, y + 6, z, (m, s) => {
      const elapsed = s.t - (m.userData.last ?? s.t);
      if (active(s) && elapsed > 0 && elapsed < 1) m.rotation.z += elapsed * rate;
      m.userData.last = s.t;
    });
  }

  // Telephone handset, dial, brass bells and coiled wire on the radio crate.
  function phone(x, z) {
    box(slate, x, 0.94, z, 0.74, 0.28, 0.47);
    box(iron, x, 1.108, z, 0.66, 0.065, 0.42);
    for (const side of [-1, 1]) {
      drum(brass, x + side * 0.19, 1.136, z - 0.074, 0.158, 0.081, 0.158);
      box(iron, x + side * 0.255, 1.184, z + 0.11, 0.065, 0.163, 0.09);
      drum(dark, x + side * 0.266, 1.246, z + 0.11, 0.159, 0.119, 0.159);
    }
    box(iron, x, 1.304, z + 0.11, 0.48, 0.081, 0.079);
    drum(iron, x, 0.95, z + 0.24, 0.207, 0.024, 0.207, 0, pi / 2);
    drum(brass, x, 0.95, z + 0.258, 0.12, 0.024, 0.12, 0, pi / 2);
    for (let j = 0; j < 7; j++) item(5, iron, x - 0.338, 7.18 - j * 0.038, z + 0.16, 0.109, 0.115, 0.15);
  }
  function gate(x, z, w, a, id) {
    for (const side of [-1, 1]) {
      const u = x + (side * w) / 4;
      for (const y of [0.38, a - 0.38]) {
        box(iron, u, y, z, w / 2 - 0.08, 0.179, 0.115, 0, 0, 0, id);
        for (const l of [-1, 1])
          drum(brass, u + l * (w / 4 - 0.29), y, z + 0.086, 0.086, 0.08, 0.086, 0, pi / 2, 0, id);
      }
      box(
        timber,
        u,
        a / 2,
        z - 0.013,
        Math.hypot(w / 2 - 0.41, a - 0.93),
        0.22,
        0.114,
        -side * Math.atan2(a - 0.93, w / 2 - 0.41),
        0,
        0,
        id
      );
      box(iron, x + side * 0.12, a / 2, z + 0.049, 0.13, a - 0.13, 0.095, 0, 0, 0, id);
      const p = x + side * w * 0.5;
      box(0x777466, p, a / 2 + 0.18, z - 0.38, 0.67, a + 0.52, 0.92);
      box(0x998e79, p, a + 0.5, z - 0.38, 0.97, 0.26, 1.22);
      box(dark, p, a + 0.8, z - 0.35, 0.37, 0.41, 0.45);
      lamp(0xffce79, p, a + 0.84, z - 0.111, 0.19);
    }
    box(iron, x, 1.36, z + 0.152, 1.08, 0.14, 0.11, 0, 0, 0, id);
    box(steel, x + 0.18, 1.295, z + 0.224, 0.18, 0.28, 0.1, 0, 0, 0, id);
  }
  function battery() {
    gate(-26, -364.23, 9.7, 3.43, 'gate');
    for (const x of [-39, 15, 37]) {
      for (const side of [-1, 1]) {
        box(steel, x, 8.78, -384 + side * 1.62, 3.23, 0.69, 0.16);
        box(steel, x + side * 1.62, 8.78, -384, 0.16, 0.69, 3.23);
      }
      for (let j = 0; j < 14; j++) box(iron, x + 0.93, 0.38 + j * 0.59, -382.415, 0.74, 0.062, 0.097);
      for (const side of [-1, 1]) box(iron, x + 0.93 + side * 0.38, 4.19, -382.44, 0.069, 8.23, 0.122);
      drum(dark, x, 9.39, -382.24, 0.66, 0.75, 0.66, 0, pi / 2);
      drum(0xded5ab, x, 9.39, -381.853, 0.56, 0.04, 0.56, 0, pi / 2);
      box(iron, x - 0.99, 11.92, -384, 0.052, 3.29, 0.052);
    }
    // Concrete ribs, armoured ceiling lights and cable trays guide the way
    // through the generator bunker, the ammunition tunnel and the hoist bay.
    for (const [x, z, w, d] of [
      [-28, -386, 14, 13],
      [-6, -409, 12, 9],
    ]) {
      for (const side of [-1, 1]) {
        const u = x + side * (w / 2 - 0.37);
        for (const y of [0.42, 2.86]) box(steel, u, y, z, 0.12, 0.122, d - 0.67);
        for (let i = 0; i < 4; i++) box(0x65675e, u, 1.641, z + ((i - 1.5) * d) / 4, 0.331, 3.277, 0.387);
      }
      for (const dz of [-d * 0.283, 0, d * 0.283]) {
        const v = z + dz;
        box(steel, x, 3.177, v, w - 0.58, 0.254, 0.329);
        box(dark, x, 3.012, v, 1.722, 0.154, 0.451);
        for (let i = 0; i < 6; i++) box(ivory, x - 0.672 + i * 0.269, 2.962, v, 0.222, 0.102, 0.458);
      }
    }
    sign('MASCHINENRAUM', -28, -379.086, 2.94, 4);
    // The generator housing sits on the existing machinery plinth. Its flywheel
    // stops on loss of power, with no simulated side effects in the renderer.
    for (let i = 0; i < 2; i++) {
      const x = -32.14 + i * 7.86;
      drum(steel, x, 4.94, -389.5, 0.45, 2.18, 0.45);
      drum(iron, x, 5.88, -389.5, 0.64, 0.22, 0.64);
      drum(iron, x, 6.25, -389.5, 0.12, 0.57, 0.12);
      drum(slate, x, 6.52, -389.5, 0.87, 0.09, 0.87);
    }
    for (const y of [0.65, 2.69]) box(steel, -34.52, y, -386, 0.19, 0.18, 11.6);
    for (let i = 0; i < 4; i++) {
      const z = -389.83 + i * 2.31;
      box(iron, -34.43, 1.69, z, 0.107, 2.15, 0.13);
      box(brass, -34.4, 2.69, z, 0.245, 0.23, 0.12);
    }
    const gx = -27,
      gz = -388;
    box(steel, gx, 1.295, gz, 1.03, 0.969, 0.655);
    box(iron, gx, 1.79, gz, 1.12, 0.113, 0.74);
    for (let i = 0; i < 6; i++) box(iron, gx - 0.365, 1.04 + 0.097 * i, gz + 0.351, 0.214, 0.031, 0.03);
    drum(iron, gx + 0.131, 1.31, gz + 0.346, 0.62, 0.061, 0.62, 0, pi / 2);
    const wheel = 'generator-rotor';
    rotate(wheel, gx + 0.131, 1.31, gz + 0.406, (s) => s.ch <= 5 && !s.broken.generator, 5.6);
    for (let j = 0; j < 4; j++)
      box(brass, gx + 0.131, 1.31, gz + 0.411, 0.516, 0.045, 0.052, (j * pi) / 4, 0, 0, wheel);
    drum(steel, gx + 0.131, 1.31, gz + 0.46, 0.14, 0.118, 0.14, 0, pi / 2);
    lamp(0xff5422, gx - 0.39, 1.668, gz + 0.346, 0.103, 'generator');
    when('generator', (s) => s.ch <= 5 && !s.broken.generator);
    for (const [x, z] of [
      [-28, -386],
      [-6, -409],
    ]) {
      for (let n = -3; n <= 3; n++) box(0x5a5748, x + n * 1.443, 0.008, z, 0.029, 0.011, 7.9);
      for (let n = -2; n <= 2; n++) box(0x5a5748, x, 0.008, z + n * 1.75, 9.02, 0.011, 0.029);
    }
    for (let i = 0; i < 3; i++) {
      const x = -33.9 + i * 0.32;
      drum(steel, x, 1.29, -391.89, 0.22, 2.58, 0.22);
      drum(brass, x, 2.36, -391.89, 0.31, 0.17, 0.31);
    }
    // Hoist rails and lifting chains are on the side of the ammunition room.
    for (const side of [-1, 1]) {
      box(iron, -8.96 + side * 1.24, 1.57, -412.71, 0.186, 3.16, 0.246);
      box(steel, -8.96 + side * 1.11, 1.59, -412.55, 0.078, 3.175, 0.087);
      drum(iron, -8.96 + side * 0.718, 1.73, -412.29, 0.031, 2.57, 0.031);
    }
    box(steel, -8.96, 3.045, -412.54, 2.68, 0.26, 0.44);
    box(iron, -8.96, 0.264, -412.34, 2.46, 0.235, 0.79);
    for (let i = 0; i < 8; i++) {
      const x = -9.912 + i * 0.273;
      drum(0x9a7437, x, 0.821, -412.35, 0.23, 0.867, 0.23);
      item(3, steel, x, 7.39, -412.35, 0.208, 0.42, 0.203);
    }
    box(oak, -8.96, 0.71, -412.02, 2.32, 0.514, 0.104);
    box(iron, -8.96, 2.699, -412.32, 1.6, 0.32, 0.28);
    lamp(0xff5817, -8.96, 2.701, -412.147, 0.166, 'lift');
    when('lift', (s) => s.ch <= 5 && !s.broken.lift);
    sign('AUFZUG', -8.97, -412.135, 2.186, 2.1);
    for (const x of [-19, 24]) {
      const z = x < 0 ? -429 : -434;
      for (let i = 0; i < 10; i++) {
        const a = i * 0.35 - 1.58;
        drum(0x908977, x + Math.sin(a) * 5, 1.45, z - Math.cos(a) * 5, 2.04, 0.127, 2.04);
      }
      for (let i = 0; i < 5; i++) {
        const u = x - 4.43 + i * 0.308;
        drum(brass, u, 0.395, z + 1.6, 0.204, 0.73, 0.206);
        drum(iron, u, 0.756, z + 1.6, 0.221, 0.037, 0.22);
      }
    }
  }
  function lane(index) {
    const start = -488 - index * 102;
    // Telegraph wires run with the road. A segment uses the next section's
    // first pole as its end point, so no gaps open at streaming boundaries.
    for (let i = 0; i < 4; i++) {
      const z = start - 6 - i * 25.5,
        x = road(z) - 8.3,
        next = road(z - 25.5) - 8.3;
      drum(oak, x, 3.28, z, 0.211, 6.82, 0.211);
      box(timber, x, 6.13, z, 2.31, 0.148, 0.137);
      for (const side of [-1, 1]) {
        drum(0x999886, x + side * 0.866, 6.29, z, 0.136, 0.26, 0.136);
        box(iron, x + side * 0.376, 5.79, z, 0.081, 0.918, 0.074, -side * 0.838);
        if (index === 3 && i === 3) continue;
        for (let k = 0; k < 4; k++) {
          const t = (k + 0.5) / 4,
            sag = 0.325 * (Math.sin((pi * k) / 4) + Math.sin((pi * (k + 1)) / 4));
          const dx = (next - x) / 4,
            dz = 25.5 / 4,
            length = Math.hypot(dx, dz);
          const dy = 0.65 * (Math.sin((pi * k) / 4) - Math.sin((pi * (k + 1)) / 4));
          box(
            dark,
            x + (next - x) * t + side * 0.866,
            6.38 - sag,
            z - 25.5 * t,
            0.034,
            0.034,
            Math.hypot(length, dy) + 0.036,
            0,
            Math.atan2(dy, dz),
            -Math.atan2(dx, dz)
          );
        }
      }
    }
    for (let i = 0; i < 12; i++) {
      const z = start - 5 - 8.5 * i,
        x = road(z) + (i % 2 ? 1 : -1) * 5.08;
      box(0xbfb397, x, 0.28, z, 0.24, 0.57, 0.24);
      box(i % 4 === 0 ? 0x883229 : ivory, x, 0.617, z, 0.247, 0.142, 0.249);
    }
    for (let i = 0; i < 74; i++) {
      const z = start - 1.378 * i - 0.71,
        angle = -Math.atan2(road(z - 0.69) - road(z + 0.69), 1.38);
      for (const side of [-1, 1]) {
        const x = road(z) + side * 1.19 + 0.17 * Math.cos(z * 0.39);
        box(i % 3 ? 0x9c8059 : 0x9f8460, x, -0.026, z, 0.238, 0.013, 1.392 / Math.cos(angle), 0, 0, angle);
      }
    }
    // Verge at the farm: post-and-rail fencing against the existing hedgerow.
    for (const side of [-1, 1])
      for (const n of [0, 2, 4]) {
        const z = start - 9 - n * 16,
          x = road(z) + side * 11.91;
        for (let k = -2; k <= 2; k++) box(timber, x, 0.62, z + 2.33 * k, 0.14, 1.24, 0.17, 0.031 * k);
        for (const y of [0.49, 0.96]) box(oak, x - side * 0.12, y, z, 0.103, 0.141, 9.61);
      }
  }
  function village() {
    // Sunshades, a shuttered bakery and the last loaves left on the window ledge.
    for (const [x, z, w, c] of [
      [-18, -926, 12, 0x8e3e32],
      [17, -925, 11, 0x335f56],
      [12, -969.5, 10.9, 0x597157],
    ]) {
      for (let i = 0; i < 25; i++) {
        const u = x + ((i - 12) * w) / 25,
          dye = i % 2 ? c : ivory;
        box(dye, u, 2.766, z + 0.831, w / 25 + 0.005, 0.07, 1.32, 0, 0.29);
        box(dye, u, 2.472, z + 1.45, w / 25 + 0.005, 0.235, 0.065);
      }
      for (const side of [-1, 1]) {
        box(iron, x + side * (w * 0.5 - 0.17), 2.48, z + 0.874, 0.057, 0.065, 1.37, 0, -0.44);
        box(oak, x + side * w * 0.312, 0.929, z + 0.452, 2.141, 0.122, 0.51);
      }
    }
    for (const side of [-1, 1])
      for (let j = 0; j < 5; j++) {
        const x = -18 + side * 3.74 + (j - 2) * 0.354;
        item(4, 0xc98944, x, 7.082, -925.54, 0.241, 0.189, 0.581, 0, 0.11, -0.22);
      }
    phone(17, -941);
    // Copper fountain with a scalloped bowl, worn coping and four spouts.
    for (let i = 0; i < 18; i++) {
      const t = (i * pi) / 9;
      box(
        i % 3 ? 0xb1a18a : 0x938773,
        2.32 * Math.cos(t),
        0.798,
        -949 + 2.32 * Math.sin(t),
        1,
        0.136,
        0.86,
        0,
        0,
        -t
      );
    }
    drum(0x778482, 0, 1.73, -949, 1.69, 0.23, 1.69);
    drum(0x616c61, 0, 1.89, -949, 2.19, 0.19, 2.19);
    drum(0x8d8976, 0, 2.26, -949, 0.62, 0.68, 0.62);
    item(4, 0x64847b, 0, 8.751, -949, 0.66, 0.77, 0.66);
    for (const side of [-1, 1]) {
      drum(brass, 0, 1.45, -949 + side * 0.72, 0.14, 0.52, 0.14, 0, pi / 2);
      drum(brass, 0.72 * side, 1.45, -949, 0.14, 0.52, 0.14, pi / 2);
    }
    // Recessed lancets and dressed stone around the church clock.
    for (const side of [-1, 1]) {
      const x = -19 + side * 4.321;
      for (let k = 0; k < 4; k++) {
        const z = -954 - 4 * k;
        box(0x756e5f, x, 4.482, z + 1.36, 0.469, 9, 1.02);
        box(0x949481, x, 9.02, z + 1.36, 0.612, 0.399, 1.146, 0.09);
        box(0x303d41, x, 5.49, z, 0.098, 4.73, 1.52);
        box(0x3c5a5b, x + side * 0.08, 5.55, z, 0.077, 4.375, 1.2);
        box(0x303d41, x, 7.847, z, 0.092, 1.048, 1.048, 0, pi / 4);
        box(0x726c5f, x + side * 0.11, 5.38, z, 0.087, 4.755, 0.154);
        for (const y of [3.1, 4.63, 6.16]) box(0x706054, x + side * 0.11, y, z, 0.114, 0.142, 1.66);
      }
      const u = -19 + side * 2.938;
      box(0x393933, u, 6.59, -951.622, 1.28, 4.022, 0.123);
      for (let i = 0; i < 13; i++) box(oak, u, 4.72 + i * 0.304, -951.52, 1.15, 0.215, 0.117, 0, 0.24);
      box(0xa99d89, -19 + side * 4.074, 5.51, -951.829, 0.92, 10.98, 1.097);
    }
    drum(iron, -19, 9.24, -951.596, 3.92, 0.32, 3.92, 0, pi / 2);
    drum(ivory, -19, 9.24, -951.398, 3.478, 0.132, 3.478, 0, pi / 2);
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6;
      box(dark, -19 + 1.49 * Math.sin(a), 9.24 + 1.49 * Math.cos(a), -951.319, 0.104, 0.33, 0.058, -a);
    }
    box(iron, -19.317, 9.492, -951.243, 0.114, 0.947, 0.077, 0.92);
    box(iron, -18.557, 9.811, -951.241, 0.083, 1.49, 0.086, -0.658);
    drum(brass, -19, 9.24, -951.171, 0.263, 0.146, 0.263, 0, pi / 2);
    // Bell hangs from a real yoke at the top landing.
    box(oak, -17, 10.163, -965, 2.136, 0.262, 0.312);
    for (const side of [-1, 1]) box(oak, -17 + side * 0.806, 9.032, -965, 0.132, 2.54, 0.132);
    drum(brass, -17, 9.452, -965, 0.663, 0.831, 0.663);
    drum(brass, -17, 8.476, -965, 1.406, 0.178, 1.406);
    item(4, iron, -17, 14.339, -965, 0.31, 0.429, 0.31);
    drum(0x8c6941, -16.468, 8.806, -964.831, 0.036, 2.034, 0.036);
    // Linen crosses on the dressing station and pharmacy.
    for (const [x, z] of [
      [-21, -1001],
      [12, -969.5],
    ]) {
      box(ivory, x, 5.405, z + 0.28, 1.704, 1.704, 0.118);
      for (const [w, a] of [
        [0.381, 1.338],
        [1.338, 0.381],
      ])
        box(0x882e25, x, 5.405, z + 0.366, w, a, 0.071);
    }
  }
  function bridge() {
    // The stone arches are a facing on the existing embankment. Nothing
    // projects above the parapet into the gunner's view of the north bank.
    for (const side of [-1, 1]) {
      const x = 4.37 * side;
      for (const z of [-1060.45, -1067.5, -1074.5, -1081.55]) {
        box(0x847d72, x, 0.044, z, 0.684, 4.15, 1.125);
        box(0x9b917c, x, 1.398, z, 0.871, 0.243, 1.242);
        for (let k = 0; k < 7; k++)
          box(k % 2 ? 0x746f62 : 0x8c8578, x + side * 0.295, -1.785 + k * 0.458, z, 0.283, 0.397, 1.166);
      }
      for (const z of [-1064, -1071, -1078]) {
        box(0x39474b, x, -1.449, z, 0.142, 1.313, 6.24);
        for (let i = -9; i <= 9; i++) {
          const angle = (pi * i) / 19,
            y = 1.718 * Math.cos(angle) - 1.771,
            v = z + 3.41 * Math.sin(angle);
          box(
            i % 2 ? 0x9b907c : 0x807963,
            x + side * 0.167,
            y,
            v,
            0.451,
            0.523,
            0.59,
            0,
            Math.atan2(0.504 * Math.sin(angle), Math.cos(angle))
          );
          if (Math.abs(i) < 8) box(0x374549, x, -1.95 + (y + 1.95) / 2, v, 0.155, y + 1.95, 0.59);
        }
      }
      const u = side * 4.091;
      for (const z of [-1060.42, -1081.58]) {
        box(iron, u, 2.225, z, 0.113, 1.53, 0.113);
        box(iron, u, 2.94, z, 0.461, 0.135, 0.441);
        box(0xf0d59c, u, 3.259, z, 0.342, 0.529, 0.355);
        item(3, iron, u, 9.655, z, 0.758, 0.35, 0.754);
        for (const sign of [-1, 1]) box(iron, u + sign * 0.176, 3.245, z + 0.156, 0.037, 0.618, 0.043);
      }
      // Erosion gauge on the upstream cutwater.
      box(ivory, x + side * 0.533, -0.488, -1067.5, 0.048, 2.945, 0.317);
      for (let k = 0; k < 15; k++)
        box(iron, x + side * 0.57, -1.851 + 0.19 * k, -1067.44, 0.035, 0.053, k % 5 ? 0.111 : 0.235);
    }
    for (const z of [-1060.4, -1081.6]) box(0x83755f, 0, 0.018, z, 7.32, 0.069, 0.55);
    phone(6, -1051);
  }
  function estate() {
    // Broken fruit boxes and fallen apples beneath the existing orchard trees.
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        const x = -38 + i * 6,
          z = -1148 - j * 9;
        for (let k = 0; k < 5; k++) {
          const t = 1.8 * i + 2.852 * k + j,
            r = 0.42 + 0.24 * k;
          item(
            1,
            k % 3 ? 0x903524 : 0xc5ac39,
            x + r * Math.cos(t),
            6.063,
            z + r * Math.sin(t),
            0.143,
            0.138,
            0.139,
            t
          );
        }
        if ((i + j) % 3 === 0)
          for (let n = 0; n < 4; n++)
            box(timber, x + 0.51, 0.064 + n * 0.069, z, 0.731, 0.049, 0.42, 0, 0, i * 0.7 + n * 0.11);
      }
    // Half-timbered hay loft with pulley, double doors and a field telephone.
    const face = -1154.168;
    for (const side of [-1, 1]) {
      box(timber, 20 + side * 1.357, 2.76, face, 0.267, 5.5, 0.25);
      box(oak, 20 + side * 1.438, 1.34, face + 0.182, 0.256, 2.722, 0.432);
      box(oak, 20 + side * 3.602, 4.9, face, 7.527, 0.263, 0.19, -side * 0.51);
      for (const x of [3.12, 5.83, 7.648]) box(oak, 20 + side * x, 2.83, face, 0.212, 5.628, 0.241);
    }
    for (const y of [2.712, 5.398]) box(oak, 20, y, face + 0.103, 15.692, 0.273, 0.298);
    box(dark, 20, 4.137, face, 2.494, 2.357, 0.102);
    for (let n = 0; n < 3; n++) box(0xa5854f, 19.278 + n * 0.744, 3.399, face + 0.18, 0.723, 0.841, 0.702);
    box(timber, 20, 6.187, face + 0.864, 0.212, 0.303, 2.184);
    drum(iron, 20, 5.907, face + 1.684, 0.37, 0.096, 0.37, 0, pi / 2);
    drum(oak, 20, 4.74, face + 1.684, 0.029, 2.357, 0.029);
    phone(21, -1163);
    gate(4, -1217.42, 8.88, 2.59, 'estate');
    for (const side of [-1, 1]) {
      box(0xa29885, side * 30 - 0.48, 2.56, -1218, 43.34, 0.19, 1.185);
      for (let k = 0; k < 6; k++) {
        const x = side * (10 + 6.92 * k);
        box(0x8d8779, x, 1.305, -1218, 0.792, 2.594, 1.268);
        box(0xad9f8b, x, 2.724, -1218, 0.983, 0.264, 1.404);
      }
      const x = 4 + side * 4.44;
      drum(0xb4a386, x, 3.784, -1217.78, 0.523, 0.196, 0.523);
      item(4, 0xa8967d, x, 10.109, -1217.78, 0.628, 0.781, 0.628);
    }
    // The manor's central pediment frames the end of the orchard avenue.
    for (const side of [-1, 1]) {
      for (const k of [2.77, 5.76]) {
        const x = k * side;
        drum(0xede0bb, x, 2.715, -1262.515, 0.44, 5.372, 0.44);
        for (const y of [0.22, 5.176]) box(0xb9ac90, x, y, -1262.515, 0.671, 0.453, 0.708);
      }
      box(0xd3c5a5, side * 3.101, 6.662, -1262.393, 6.896, 0.322, 0.786, -side * 0.387);
      for (let k = 1; k < 4; k++)
        box(iron, side * 12.214, 5.62 + k * 0.49, -1262.911, 2.92 - k * 0.68, 0.138, 0.177);
    }
    box(0xddcdaa, 0, 5.54, -1262.418, 13.427, 0.371, 1.484);
    drum(iron, 0, 6.518, -1262.184, 1.417, 0.168, 1.417, 0, pi / 2);
    drum(0xad9a73, 0, 6.518, -1262.052, 1.04, 0.151, 1.04, 0, pi / 2);
  }
  function rollingStock(i, z) {
    const id = 'wagon' + i;
    for (const side of [-1, 1]) {
      const x = -12 + side * 1.62;
      for (let j = 0; j < 7; j++) box(iron, x, 2.146, z - 5.828 + j * 1.943, 0.122, 2.85, 0.141, 0, 0, 0, id);
      for (const y of [0.71, 3.478]) box(iron, x, y, z, 0.19, 0.139, 12.107, 0, 0, 0, id);
      for (const k of [-1, 1]) box(steel, x, 2.134, z + k * 4.801, 0.126, 3.299, 0.105, k * 0.58, 0, 0, id);
      for (const k of [-1, 1]) {
        box(0xaaa28b, x + side * 0.06, 2.784, z + 4.61 * k, 0.057, 0.395, 1.105, 0, 0, 0, id);
        box(iron, x + side * 0.092, 2.773, z + 4.56 * k, 0.026, 0.185, 0.948, 0, 0, 0, id);
      }
      // The moving door exposes a dark, loaded wagon. The body stays solid.
      if (i !== 1 || side < 0) continue;
      box(0x171a1a, x + 0.082, 2.06, z, 0.071, 2.571, 2.719, 0, 0, 0, id);
      for (let j = 0; j < 3; j++)
        box(0x785538, x + 0.118, 1.195, z - 0.902 + 0.897 * j, 0.061, 0.81, 0.829, 0, 0, 0, id);
      const door = 'freight-door';
      rig(door, 0, 0, 0, (m, s) => {
        m.visible = !s.broken.wagon1;
        m.position.z = s.rescued.waggon || s.flags.waggon ? -2.978 : 0;
      });
      box(timber, x + 0.184, 2.045, z, 0.113, 2.588, 2.682, 0, 0, 0, door);
      box(oak, x + 0.252, 2.045, z, 0.056, 3.418, 0.128, 0, 0.813, 0, door);
      for (const y of [0.817, 3.261]) box(iron, x + 0.265, y, z, 0.093, 0.162, 2.719, 0, 0, 0, door);
      box(brass, x + 0.296, 1.584, z + 1.06, 0.087, 0.368, 0.078, 0, 0, 0, door);
    }
  }
  function spool(x, y, z, id) {
    drum(0x522e1e, x, y, z, 0.67, 0.523, 0.67, 0, pi / 2, 0, id);
    for (const side of [-1, 1]) drum(timber, x, y, z + side * 0.287, 0.859, 0.078, 0.859, 0, pi / 2, 0, id);
    drum(iron, x, y, z + 0.344, 0.188, 0.061, 0.188, 0, pi / 2, 0, id);
  }
  function signal(x, z, id, active) {
    const face = z - 1.63;
    box(iron, x, 6.29, face - 0.138, 0.934, 2.286, 0.451);
    for (const [state, y, color] of [
      [true, 6.813, 0xff311a],
      [false, 5.768, 0x53fc9d],
    ]) {
      const key = id + '-' + state;
      drum(dark, x, y, face + 0.192, 0.844, 0.54, 0.844, 0, pi / 2);
      lamp(color, x, y, face + 0.473, 0.511, key);
      when(key, (s) => !!active(s) === state);
    }
  }
  function night(index) {
    if (index === 0) {
      // Distinctive signal box over the approach to the marshalling yard.
      for (const side of [-1, 1]) {
        drum(steel, 14 + side * 6.32, 7.485, -1505, 0.214, 4.642, 0.214);
        box(iron, 14 + side * 6.32, 9.707, -1505, 2.601, 0.163, 0.173);
        for (let i = 0; i < 4; i++)
          drum(ivory, 14 + side * 6.32 - 1 + i * 0.671, 9.898, -1505, 0.19, 0.216, 0.19);
      }
      for (let i = 0; i < 4; i++) {
        const x = 12.797 + i * 0.803;
        box(steel, x, 1.076, -1505.374, 0.182, 0.231, 0.339);
        drum(iron, x, 1.469, -1505.494, 0.068, 0.921, 0.068, 0, i % 2 ? 0.354 : -0.354);
        item(4, i % 2 ? 0x8c281f : ivory, x, 7.922, -1505.494 + (i % 2 ? 0.157 : -0.157), 0.18, 0.172, 0.171);
      }
      lamp(0xffcc7e, -28, 8.995, -1453.588, 0.62, 'beam-on');
      when('beam-on', (s) => !s.flags.dark);
      // Water tower outside the railway embankment.
      for (const dx of [-1, 1])
        for (const dz of [-1, 1]) {
          box(steel, -36 + dx * 1.9, 4.23, -1492 + dz * 1.9, 0.34, 8.46, 0.34);
          for (const y of [2.11, 6.3]) box(iron, -36 + dx * 1.9, y, -1492, 0.19, 5.61, 0.201, 0, dz * 0.735);
        }
      drum(0x703e2f, -36, 10.021, -1492, 6.22, 4.294, 6.22);
      for (const y of [8, 10, 12]) drum(iron, -36, y, -1492, 6.43, 0.252, 6.43);
      item(3, steel, -36, 18.67, -1492, 6.93, 1.71, 6.93);
    }
    if (index === 1) {
      signal(24, -1600, 'stop', (s) => s.flags.signalStop);
      // Platform canopy fastened to the depot exterior, above head height.
      for (let i = 0; i < 10; i++) {
        const z = -1646 - i * 1.785;
        box(i % 2 ? slate : steel, -9.424, 3.868, z, 3.85, 0.141, 1.805, 0, 0, 0);
        box(iron, -9.596, 3.583, z, 0.116, 0.497, 0.117);
      }
      for (const z of [-1646, -1654, -1662]) {
        box(iron, -9.449, 3.472, z, 3.593, 0.131, 0.136);
        lamp(0xffd58f, -8.367, 3.284, z, 0.162);
      }
      sign('QUAI  2', -8.743, -1645.2, 3.023, 2.584);
    }
    if (index === 2) {
      when('locator-on', (s) => !s.flags.locatorOff);
      lamp(0xff4737, -26, 8.89, -1751.594, 0.52, 'locator-on');
      // A timber breastshot wheel attached to the west bay of the mill.
      const x = 12.973,
        y = 2.659,
        z = -1853.712,
        wheel = 'mill-wheel';
      rotate(wheel, x, y, z, (s) => s.flags.millOn, -0.587);
      drum(steel, x, y, z - 0.261, 0.713, 1.891, 0.713, 0, pi / 2);
      drum(brass, x, y, z + 0.669, 0.361, 0.104, 0.361, 0, pi / 2);
      for (let j = 0; j < 20; j++) {
        const a = (j * pi) / 10,
          u = Math.cos(a),
          v = Math.sin(a);
        for (const side of [-1, 1])
          box(oak, x + 2.24 * u, y + 2.24 * v, z + side * 0.43, 0.222, 0.731, 0.161, a, 0, 0, wheel);
        box(timber, x + 2.407 * u, y + 2.407 * v, z, 0.349, 0.099, 1.169, a, 0, 0, wheel);
        if (j % 2 === 0) box(oak, x + 1.118 * u, y + 1.118 * v, z, 2.274, 0.18, 0.25, a, 0, 0, wheel);
      }
      // Low sluice feeding the wheel. Keep the mill entrance clear.
      box(0x465f65, x, 0.042, z - 0.098, 5.971, 0.122, 2.79);
      for (const side of [-1, 1]) box(oak, x, 0.114, z - 0.098 + side * 1.338, 5.974, 0.226, 0.161);
      for (let n = 0; n < 13; n++) {
        const t = n * 0.492;
        box(
          0x84a1a0,
          x - 2.842 + t,
          0.117,
          z + 0.644 + 0.351 * Math.sin(n * 4),
          0.311,
          0.015,
          0.048,
          0,
          0,
          n * 0.397
        );
      }
      lamp(0xffd57c, 17, 3.028, -1854.116, 0.25, 'mill-lamp');
      when('mill-lamp', (s) => s.flags.millOn);
      spool(-22, 1.23, -1909.32, 'cable-west');
      when('cable-west', (s) => !s.flags.supply1);
      spool(22.5, 1.23, -1962, 'cable-pump');
      when('cable-pump', (s) => !s.flags.supply2 && !s.broken['radio-1961']);
      for (let i = 0; i < 3; i++) {
        const u = 16.134 + i * 1.02;
        drum(0x7e4d33, u, 2.541, -1955.166, 0.47, 5.08, 0.47);
        for (const y of [1.173, 2.009, 4.736]) drum(iron, u, y, -1955.166, 0.564, 0.156, 0.564);
        drum(slate, u, 5.023, -1955.711, 0.47, 1.58, 0.47, 0, pi / 2);
        item(5, 0x943323, u, 7.627, -1954.837, 0.894, 0.896, 0.98);
        for (let k = 0; k < 3; k++) box(iron, u, 1.627, -1954.837, 0.074, 0.783, 0.075, (k * pi) / 3);
      }
    }
    if (index === 3) {
      lamp(0xffd170, -25, 8.92, -2013.611, 0.48, 'line-on');
      when('line-on', (s) => s.flags.lineLive);
      for (const [flag, x] of [
        ['aid', 7.749],
        ['guns', 8.251],
      ]) {
        lamp(flag === 'aid' ? 0x78f9ca : 0xffb435, x, 0.646, -2060.858, 0.164, 'power-' + flag);
        when('power-' + flag, (s) => s.flags.power === flag);
      }
      lamp(0xffdd81, -17, 3.01, -2104.186, 0.235, 'relay-on');
      when('relay-on', (s) => s.flags.relayConnected);
    }
    if (index === 4) {
      box(steel, 26.5, 1.031, -2165, 0.742, 0.444, 0.393, 0, 0, 0, 'battery-box');
      when('battery-box', (s) => !s.flags.supply6 && !s.broken['radio-2164']);
      for (const side of [-1, 1]) {
        box(slate, side * 1.097, 14.427, -2202, 2.21, 0.107, 0.15);
        box(iron, side * 1.695, 14.407, -2202, 0.105, 2.911, 0.101);
        for (let k = -2; k <= 2; k++)
          box(steel, side * 1.695, 14.442 + k * 0.59, -2202, 0.966 - 0.12 * k, 0.064, 0.084);
      }
      for (const y of [5.44, 10.69, 16.413]) {
        box(iron, 0, y, -2202, 2.71, 0.224, 1.614);
        for (const side of [-1, 1]) box(iron, side * 1.261, y + 0.472, -2202, 0.077, 0.99, 0.099);
        box(iron, 0, y + 0.899, -2201.354, 2.685, 0.072, 0.103);
      }
      lamp(0xf74b38, 0, 18.034, -2201.577, 0.446, 'transmitting');
      lamp(0x76e79a, 0, 18.034, -2201.577, 0.446, 'sent');
      when('transmitting', (s) => !s.flags.relaySent);
      when('sent', (s) => s.flags.relaySent);
    }
  }
  return { battery, lane, village, bridge, estate, night, rollingStock };
}

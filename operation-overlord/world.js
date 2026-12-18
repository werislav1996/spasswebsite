import { ground as h, road, seeded, clamp, pt } from './campaign.js';
import { physics, surface, skyAndWater } from './terrain.js';
const T = window.THREE,
  pi = Math.PI;
export function world(scene) {
  const phys = physics(),
    sections = [],
    sky = skyAndWater(scene),
    fires = [],
    roofs = [];
  const geometries = [
    new T.BoxGeometry(),
    new T.IcosahedronGeometry(0.5, 0),
    new T.CylinderGeometry(0.5, 0.5, 1, 9),
    new T.ConeGeometry(0.55, 1, 8),
    new T.SphereGeometry(0.5, 10, 6),
    new T.TorusGeometry(0.45, 0.04, 4, 16),
  ];
  const paint = new T.MeshLambertMaterial({ flatShading: true }),
    green = new T.MeshLambertMaterial({ flatShading: true });
  // A world-space aggregate keeps metre-sized panels and thin rails at the same grain scale.
  const grit = document.createElement('canvas');
  grit.width = grit.height = 256;
  const ink = grit.getContext('2d'),
    random = seeded(1944);
  ink.fillStyle = '#dfded9';
  ink.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 20000; i++) {
    ink.fillStyle = random() < 0.5 ? '#fff9db93' : '#52412a57';
    ink.fillRect(random() * 256, random() * 256, random() * 2 + 0.3, random() * 2 + 0.3);
  }
  for (let i = 0; i < 180; i++) {
    ink.fillStyle = '#52473826';
    ink.fillRect(random() * 256, random() * 256, random() * 3 + 0.2, random() * 19);
  }
  const aggregate = new T.CanvasTexture(grit);
  aggregate.wrapS = aggregate.wrapT = T.RepeatWrapping;
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.grit = { value: aggregate };
    shader.vertexShader =
      'varying vec3 wallPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nwallPos=(instanceMatrix * vec4(position,1.)).xyz;'
      );
    shader.fragmentShader =
      'varying vec3 wallPos;uniform sampler2D grit;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nvec2 tile=vec2(wallPos.x+wallPos.z,wallPos.y+wallPos.z*.31);diffuseColor.rgb*=.38+.72*texture2D(grit,tile*.48).r;'
      );
  };
  const time = { value: 0 };
  green.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = time;
    shader.vertexShader =
      'uniform float breeze;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed.x+=.047*sin(breeze*1.8+instanceMatrix[3][0]+instanceMatrix[3][2])*(position.y+.5);'
      );
  };
  const stone = 0x86877b,
    wood = 0x634b33,
    iron = 0x393933,
    dark = 0x353b33,
    bag = 0x958465,
    ochre = 0xb2986b;
  let section, rand;
  function start(min, max) {
    section = { min, max, groups: new Map(), signs: [] };
    sections.push(section);
    rand = seeded(666 - min);
  }
  function item(kind, color, x, y, z, w, a, d, rz = 0, rx = 0, ry = 0, id = '') {
    const key = kind + ':' + id;
    if (!section.groups.has(key)) section.groups.set(key, { kind, id, parts: [] });
    section.groups.get(key).parts.push([color, x, y, z, w, a, d, rz, rx, ry]);
  }
  const cube = (...args) => item(0, ...args);
  function block(x, z, w, a, d, c = stone, y = 0, id = '', hp = 0, mat = 'stone') {
    const top = h(x, z) + a / 2 + y;
    cube(c, x, top, z, w, a, d, 0, 0, 0, id);
    phys.add(x, top, z, w, a, d, id, hp, mat);
  }
  function sign(text, x, z, y = 2, w = 4, rot = 0) {
    section.signs.push({ text, x, z, y: h(x, z) + y, w, rot });
  }
  function crate(x, z, id = '', radio = false) {
    const y = h(x, z);
    block(x, z, 1.14, 0.8, 0.84, radio ? dark : 0x7b6740, 0, id, id ? 4 : 0, 'wood');
    for (let s of [-1, 1]) cube(iron, x + s * 0.4, y + 0.41, z, 0.067, 0.84, 0.86, 0, 0, 0, id);
    if (radio) {
      cube(iron, x + 0.39, y + 1.5, z, 0.025, 1.6, 0.025);
      for (let s of [-1, 1]) item(2, ochre, x + s * 0.23, y + 0.54, z + 0.436, 0.18, 0.045, 0.18, 0, pi / 2);
    }
  }
  function bags(x, z, n, id = '') {
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * 1.05,
        y = h(u, z),
        tag = id ? id + i : '';
      phys.add(u, y + 0.47, z, 1.04, 0.94, 0.71, tag, 6, 'sand');
      for (let j = 0; j < 3; j++)
        item(
          4,
          [bag, 0xafa081, 0xa39070][j],
          u + (j % 2) * 0.13,
          y + 0.17 + j * 0.32,
          z,
          1.27,
          0.45,
          0.84,
          rand() * 0.11,
          0,
          rand() * 0.17,
          tag
        );
    }
  }
  function tree(x, z, s = 1) {
    const y = h(x, z);
    item(2, wood, x, y + 2 * s, z, 0.63 * s, 4.6 * s, 0.6 * s, 0.05);
    if (Math.abs(x) < 56) phys.add(x, y + 1.9 * s, z, 0.5 * s, 3.8 * s, 0.55 * s, '', 0, 'wood');
    for (let k = 0; k < 7; k++) {
      const a = (pi * 2 * k) / 7;
      item(
        6,
        [0x4f6833, 0x435833, 0x5a6e32, 0x728043][k % 4],
        x + Math.cos(a) * s * 1.34,
        y + (4 + rand() * 2.6) * s,
        z + Math.sin(a) * s * 1.28,
        (2 + rand() * 2.5) * s,
        (3 + rand() * 2) * s,
        3.5 * s,
        rand()
      );
    }
  }
  function hedge(x, z, len) {
    phys.add(x, h(x, z) + 0.79, z, 1.5, 1.58, len, '', 0, 'wood');
    for (let i = -len / 2; i < len / 2; i += 0.86)
      item(
        6,
        rand() > 0.5 ? 0x586439 : 0x47552c,
        x,
        h(x, z + i) + 1,
        z + i,
        2 + rand(),
        1.8 + rand(),
        2,
        rand() * 0.4
      );
  }
  function field(min, max) {
    for (let i = 0; i < (max - min) * 1.1; i++) {
      const x = (rand() < 0.5 ? 1 : -1) * (44 + rand() * 86);
      tree(x, min + rand() * (max - min), 0.6 + rand() * 0.95);
    }
    for (let i = 0; i < (max - min) * 31; i++) {
      let z = min + rand() * (max - min),
        x = rand() * 130 - 65;
      if (
        Math.abs(x - road(z)) < 5 ||
        z > -113 ||
        (z < -901 && z > -1084 && Math.abs(x) < 37) ||
        (z < -182 && z > -223 && Math.abs(x) < 15)
      )
        continue;
      item(
        7,
        rand() > 0.5 ? 0x849045 : 0x697837,
        x,
        h(x, z) + 0.14,
        z,
        0.15 + rand() * 0.22,
        0.15 + rand() * 0.72,
        0.12,
        rand() - 0.5
      );
    }
  }
  function hedgehog(x, z) {
    const y = h(x, z) + 0.84;
    for (const [rx, rz] of [
      [0, 0.83],
      [0, -0.83],
      [pi / 2, 0],
    ]) {
      cube(iron, x, y, z, 0.24, 2.72, 0.16, rz, rx);
      for (const s of [-1, 1]) cube(0x494435, x, y, z + s * 0.09, 0.33, 2.74, 0.035, rz, rx);
    }
    item(2, 0x756b57, x, y, z + 0.15, 0.16, 0.14, 0.16, 0, pi / 2);
    phys.add(x, y, z, 1.3, 1.64, 1.3, '', 0, 'metal');
  }
  function wire(x, z, n) {
    for (let i = 0; i < n; i++) {
      const u = x + i * 0.51;
      item(5, iron, u, h(u, z) + 0.55, z, 1.2, 1.2, 1.2, 0, 0.2, pi / 2 + 0.24);
      if (i % 7 === 0) cube(wood, u, h(u, z) + 0.62, z, 0.12, 1.6, 0.12, -0.13);
    }
    phys.add(x + n * 0.255, h(x, z) + 0.46, z, n * 0.51, 0.92, 0.6, '', 0, 'metal');
  }
  function bunker(x, z, w, d, entry = true) {
    const y = h(x, z);
    for (let side of [-1, 1]) {
      block(x + (side * w) / 2, z, 0.64, 3.4, d);
      block(x + side * (w / 4 + 0.75), z + d / 2, w / 2 - 1.5, 3.4, 0.72);
      block(x + side * (w / 4 + 0.8), z - d / 2, w / 2 - 1.6, 3.4, 0.8);
    }
    block(x, z - d / 2, 3.5, 0.9, 0.68);
    block(x, z - d / 2, 3.5, 1.3, 0.7, 0x727465, 2.1);
    block(x, z, w + 1.5, 0.79, d + 1.2, stone, 3.35);
    for (let i = 0; i < 12; i++)
      cube(0x65685c, x + (rand() - 0.5) * w, y + 3.77, z + d / 2 + 0.63, rand() * 0.9, 0.58, 0.04);
    if (!entry) block(x, z + d / 2, 3, 3.4, 0.72);
    crate(x + 2, z - 0.8);
    crate(x + 2, z + 0.3);
  }
  function tunnel(x, z, l) {
    for (const side of [-1, 1]) {
      block(x + side * 2.25, z, 0.7, 3.35, l, 0x65675e);
      for (let k = -l / 2; k < l / 2; k += 3)
        cube(wood, x + side * 1.87, h(x, z) + 1.65, z + k, 0.22, 3.2, 0.21);
    }
    block(x, z, 5.2, 0.61, l, 0x595b54, 3.05);
    for (let k = -l / 2; k < l / 2; k += 3) {
      cube(dark, x, h(x, z) + 2.87, z + k, 4, 0.21, 0.2);
      cube(0xffdea1, x, h(x, z) + 2.72, z + k, 0.62, 0.12, 0.25);
    }
  }
  function stairs(x, z, width, length, rise, base = 0) {
    const count = Math.ceil(length / 0.36);
    for (let i = 0; i < count; i++) {
      const zz = z + length / 2 - ((i + 0.5) * length) / count;
      const y = h(x, zz) + base + (rise * (i + 0.5)) / count;
      cube(wood, x, y - 0.12, zz, width, 0.23, length / count + 0.02);
    }
    phys.steps.push({ x, z, w: width, d: length, rise, y: base });
  }
  function house(x, z, w = 10, d = 9, label = '', color = 0xc6b79c, id = '', loft = false) {
    roofs.push({ x, z, w, d, id });
    const y = h(x, z);
    for (let s of [-1, 1]) {
      const flank = 'facade' + x + '_' + z + '_' + s;
      block(x + (s * w) / 2, z, 0.38, 5.65, d, color, 0, flank, 26);
      const shelf = x + s * (w / 2 - 0.56);
      if (!loft) {
        for (let j = 0; j < 4; j++) {
          cube(wood, shelf, y + 0.4 + j * 0.49, z, 0.72, 0.09, 3, 0, 0, 0, flank);
          for (let i = 0; i < 5; i++)
            item(
              2,
              [0x6f7456, 0x9f7f51, 0xb9a888][i % 3],
              shelf,
              y + 0.61 + j * 0.49,
              z - 1 + i * 0.48,
              0.24,
              0.32,
              0.24,
              0,
              0,
              0,
              flank
            );
        }
        for (const f of [-1, 1]) cube(wood, shelf, y + 1.05, z + f * 1.52, 0.73, 2.12, 0.1, 0, 0, 0, flank);
      }
      for (let k = 0; k < 8; k++) {
        const u = x + s * w * 0.31 + (rand() - 0.5) * 2,
          v = z + d * 0.5 + 1 + rand() * 2;
        item(1, k % 2 ? stone : 0x99523d, u, y + 0.09, v, 0.45, 0.3, 0.28, rand(), 0, rand() * pi);
      }
      for (let f of [-1, 1]) {
        const u = x + s * (w / 4 + 0.55),
          v = z + (f * d) / 2,
          b = w / 2 - 1.1;
        block(u, v, b, 1, 0.38, color);
        if (loft && f < 0) {
          block(u, v, b, 1.46, 0.38, color, 2.18);
          block(u, v, b, 0.73, 0.38, color, 4.83);
          for (const q of [-1, 1]) block(u + q * (b / 2 - 0.38), v, 0.76, 1.21, 0.38, color, 3.63);
        } else block(u, v, b, 3.38, 0.38, color, 2.18);
        for (let q of [-1, 1]) {
          block(u + q * (b / 2 - 0.53), v, 1.06, 1.22, 0.38, color, 1);
          cube(0x4b6259, u + q * (b / 2 - 0.5), y + 1.58, v + f * 0.26, 0.69, 1.37, 0.13);
        }
        cube(wood, u, y + 2.32, v + f * 0.26, b, 0.13, 0.16);
      }
      block(x, z + (s * d) / 2, 2.3, 3.21, 0.39, color, 2.34);
      for (let k = 0; k < 9; k++)
        cube(
          [0x783d29, 0x90452f, 0x693c31][k % 3],
          x + s * w * 0.26,
          y + 6.76,
          z + ((k - 4) * (d + 0.92)) / 9,
          w * 0.62,
          0.23,
          (d + 1.01) / 9,
          -s * 0.49,
          0,
          0,
          id
        );
      cube(stone, x + s * (w / 2 - 0.45), y + 2.8, z + d / 2 + 0.17, 0.25, 5.6, 0.26);
    }
    cube(0x785242, x + w * 0.32, y + 7.3, z - 2, 0.95, 2.4, 0.93, 0, 0, 0, id);
    // Filled gable ends, slate bands, stone quoins, lintels and dormers.
    for (const side of [-1, 1]) {
      for (let k = 0; k < 9; k++) {
        const span = w * (1 - k / 9);
        cube(color, x, y + 5.57 + k * 0.257, z + (side * d) / 2, span, 0.28, 0.36, 0, 0, 0, id);
      }
      for (let k = 0; k < 10; k++) {
        cube(
          k % 2 ? 0x837764 : 0x998e7a,
          x + (side * w) / 2,
          y + 0.32 + k * 0.53,
          z + d / 2,
          0.68,
          0.46,
          0.52
        );
      }
      for (const dir of [-1, 1]) {
        const u = x + side * w * 0.27,
          v = z + dir * (d / 2 + 0.21);
        cube(wood, u, y + 1.58, v, 0.066, 1.2, 0.072);
        cube(wood, u, y + 1.71, v, 1.84, 0.07, 0.081);
        cube(0x635848, u, y + 0.98, v, 2.33, 0.12, 0.47);
        if (!(loft && dir < 0)) cube(dark, u, y + 4.22, v, 1.14, 1.34, 0.05);
        for (const a of [-1, 1]) cube(0x465651, u + a * 0.76, y + 4.22, v, 0.4, 1.47, 0.09);
        cube(wood, u, y + 4.24, v + dir * 0.05, 0.08, 1.38, 0.09);
        cube(wood, u, y + 4.24, v + dir * 0.05, 1.13, 0.08, 0.09);
      }
      for (let k = 0; k < 8; k++)
        cube(
          0x5e3e34,
          x + side * w * (0.035 + k * 0.069),
          y + 8.18 - k * 0.364,
          z,
          0.082,
          0.067,
          d + 1,
          -side * 0.49,
          0,
          0,
          id
        );
    }
    cube(0x663b28, x, y + 8.19, z, 0.39, 0.22, d + 1, 0, 0, 0, id);
    if (label) {
      for (const s of [-1, 1]) {
        cube(wood, x + s * 1.21, y + 1.18, z + d / 2 + 0.201, 0.21, 2.4, 0.26);
        cube(wood, x + s * 1.52, y + 0.45, z - 0.4, 0.16, 0.91, 0.14);
      }
      cube(wood, x, y + 0.87, z - 0.4, 3.28, 0.14, 0.89);
    }
    for (let k = 0; k < 6; k++) cube(wood, x, y + 5.32, z + ((k - 2.5) * d) / 6, w, 0.2, 0.22);
    if (label) sign(label, x, z + d / 2 + 0.29, 3.46, Math.min(6.8, w * 0.65));
    if (loft) {
      stairs(x - w / 2 + 1.6, z + 0.5, 2.35, d - 4, 2.93);
      phys.steps.push({ x, z: z - d / 2 + 1.23, w: w - 0.6, d: 2.52, rise: 0, y: 2.93 });
      cube(wood, x, y + 2.83, z - d / 2 + 1.23, w - 0.5, 0.21, 2.5);
    }
    for (let i = 0; i < 3; i++) cube(wood, x + w * 0.34, y + 0.51, z + i * 0.68, 0.92, 1, 0.65);
  }
  // The visible approach, tidal flat and the shingle embankment.
  start(-122, 190);
  // Small wreckage on the tide line, pallets and fragments of broken obstacles.
  for (let i = 0; i < 215; i++) {
    const x = Math.sin(i * 2.4) * 99,
      z = -2 - ((i * 17) % 82);
    cube(i % 3 ? wood : iron, x, h(x, z) + 0.08, z, 0.09 + (i % 6) * 0.13, 0.11, 0.17, 0, 0.07, i * 1.72);
  }
  for (let i = 0; i < 88; i++) {
    const x = rand() * 220 - 110,
      z = rand() * 77 - 76;
    if (Math.abs(x) < 4 || Math.abs(x + 6) < 3 || Math.abs(x - 8) < 3 || Math.abs(x + 12) < 3) continue;
    if (i % 3) hedgehog(x, z);
    else {
      cube(wood, x, h(x, z) + 1, z, 0.35, 3.45, 0.32, 0.53);
      cube(wood, x, h(x, z) + 0.8, z, 0.24, 2, 0.24, -0.59);
      phys.add(x, h(x, z) + 0.82, z, 0.8, 1.64, 0.6, '', 0, 'wood');
    }
  }
  for (const [x, z] of [
    [-6, -21],
    [8, -37],
    [-12, -57],
    [15, -65],
    [-18, -43],
    [-3, -10],
    [3, -10],
  ])
    hedgehog(x, z);
  for (let i = 0; i < 2400; i++) {
    let x = rand() * 200 - 100,
      z = -91 + rand() * 3;
    item(
      1,
      [stone, bag, 0x746951][i % 3],
      x,
      h(x, z) + rand() * 0.56,
      z,
      0.3 + rand() * 0.6,
      0.3 + rand() * 0.54,
      0.6,
      rand()
    );
  }
  for (let i = 0; i < 22; i++) {
    const x = rand() * 150 - 75,
      z = -rand() * 80 - 4;
    for (let j = 0; j < 19; j++) {
      let a = (j * pi * 2) / 19;
      item(1, 0x877859, x + Math.cos(a) * 2, h(x, z) + 0.08, z + Math.sin(a) * 2, 1, 0.45, 0.84);
    }
    item(4, 0x61564b, x, h(x, z) + 0.04, z, 3.9, 0.1, 4);
  }
  for (let i = -90; i < 100; i += 20) {
    if (Math.abs(i) > 16) wire(i, -100, 22);
    bags(i, -93, 7);
  }
  wire(-21, -104, 40);
  wire(6, -107, 32);
  crate(-8, -98, '', true);
  crate(29, -83);
  crate(-31, -74, 'boxA');
  for (const x of [-72, -43, 35, 65]) {
    bunker(x, -116, 11, 8);
    fires.push(pt(x, -116, 4));
  }
  fires.push(pt(27, -54, 1), pt(-39, -45), pt(54, -20));
  start(-335, -122);
  field(-333, -122);
  for (let i = -176; i < -123; i += 3.25)
    for (const s of [-1, 1]) if (i < -156 || i > -150) block(4 + s * 2.23, i, 0.59, 1.63, 3.35, wood, -0.48);
  for (let j = 0; j < 43; j++) {
    const z = -124 - j * 1.16;
    for (const s of [-1, 1]) {
      const x = 4 + s * 1.88;
      if (z > -150 || z < -156) {
        for (let k = 0; k < 5; k++)
          cube(
            [0x634229, 0x805c3f, 0x674d37][(j + k) % 3],
            x,
            h(x, z) + 0.14 + k * 0.27,
            z,
            0.095,
            0.24,
            1.12,
            0,
            -0.13
          );
        if (j % 2 === 0) cube(iron, x - s * 0.08, h(x, z) + 0.75, z, 0.15, 1.8, 0.17);
        item(4, bag, x, h(x, z) + 1.47, z, 0.65, 0.4, 1.24);
      }
    }
    cube(wood, 4, h(4, z) + 0.025, z, 1.72, 0.07, 0.19, 0, -0.12);
  }
  for (const x of [-41, 28, 54]) bunker(x, -157, 12, 10);
  for (const x of [-13, 17, -28]) bags(x, -147, 5);
  for (const x of [-0.28, 8.28]) {
    for (let j = 0; j < 7; j++) item(1, 0x646841, x, 13.4, -177 - j * 2.9, 5.4, 5.5, 5.9, 0.12);
  }
  for (let j = 0; j < 6; j++) item(1, 0x7b774e, 4, 16.23, -178 - j * 3, 10.6, 1.64, 6.7);
  tunnel(4, -185, 20);
  block(4, -194, 3.78, 2.98, 0.28, wood, 0, 'door', 4, 'wood');
  // Sheltered barracks, rear entrances, gun embrasure and side exits.
  for (const x of [-13, 13]) {
    block(x, -201, 0.8, 3.7, 14);
    block(x, -215, 0.8, 3.7, 7);
  }
  for (const x of [-6, 10]) block(x, -195, x < 0 ? 16 : 8, 3.45, 0.68);
  block(0, -206.8, 27.4, 0.68, 24, stone, 3.35);
  for (const x of [-9, 9]) {
    block(x, -218, 8, 3.56, 0.83);
    bags(x * 0.42, -218, 4, 'nest' + x);
    crate(x, -214);
  }
  block(-1.7, -218, 7.6, 1.2, 0.77, stone, 2.25);
  block(3.8, -218, 3.4, 1.2, 0.77, stone, 2.25, 'lintel', 36);
  for (let i = 0; i < 12; i++) {
    cube(iron, 2.2 + i * 0.26, 16.05, -218, 0.034, 0.89 + 0.23 * Math.sin(i), 0.044, i * 0.09);
    cube(0x59574d, 6 + i * 0.39, 13.09, -217 + Math.sin(i) * 0.43, 0.4, 0.24, 0.53, i, i * 0.2);
  }
  sign('SIGNAL', -4, -212.54, 0.51, 1.04, pi);
  block(-5, -202, 0.46, 2.8, 6);
  crate(-9, -203);
  crate(5, -212, '', true);
  crate(-4, -213, '', true);
  sign('RESERVE', -4, -213.5, 1.86, 2.3);
  for (let i = 0; i < 4; i++) {
    cube(0x48483b, -11.7, 13.55, -197 - i * 2.8, 1, 0.58, 2.25);
    cube(0xb5ae90, -11.7, 13.89, -197 - i * 2.8, 0.88, 0.18, 0.4);
  }
  for (let x = -12; x <= 12; x += 3) {
    cube(0x545446, x, 15.99, -206.5, 0.27, 0.51, 22.1);
    for (let z = -216; z <= -196; z += 5) {
      cube(0x706d63, x, 13.01, z, 2.94, 0.057, 4.94);
      if (x % 6 === 0) cube(0xffe5af, x, 15.66, z, 0.58, 0.137, 0.57);
    }
  }
  for (let i = 0; i < 4; i++) cube(0x635740, -11 + i * 1.36, 13.54, -210, 1.18, 1.08, 1.2);
  sign('FUNK', 5, -212.5, 1.86, 1.9);
  sign('B  04', 9, -194.58, 2.25);
  for (const x of [-32, -12, 13, 32])
    for (let i = 0; i < 7; i++) item(6, 0x465832, x + i - 3, h(x, -307) + 1.3, -307, 2.4, 3.3, 2.45);
  for (let i = 0; i < 32; i++) {
    const x = rand() * 86 - 43;
    if (Math.abs(x) > 5) tree(x, -299 - rand() * 24, 0.85 + rand() * 0.6);
  }
  for (const [x, z] of [
    [12, -263],
    [-19, -253],
    [-8, -284],
    [31, -272],
  ]) {
    bags(x, z, 4, 'front' + x);
    crate(x + 2, z + 1, 'supply' + x);
  }
  // Shell holes, splintered orchard and the remains of a cart below the embrasure.
  for (const [x, z] of [
    [-8, -236],
    [17, -249],
    [8, -271],
    [-22, -274],
    [-1, -288],
    [31, -262],
  ]) {
    for (let i = 0; i < 24; i++) {
      const u = x + 3.4 * Math.cos(i * 0.262),
        v = z + 3.4 * Math.sin(i * 0.262);
      item(1, i % 3 ? 0x66543f : 0x493b2d, u, h(u, v), v, 1.42, 0.25 + rand() * 0.43, 1.66, 0.1, 0.1, i);
    }
  }
  for (const [x, z] of [
    [-17, -241],
    [22, -244],
    [-27, -264],
    [4, -281],
    [32, -277],
  ]) {
    const y = h(x, z);
    item(2, 0x40382f, x, y + 2.2, z, 0.46, 4.9, 0.47, 0.14);
    for (let i = 0; i < 5; i++)
      item(
        2,
        0x47392b,
        x - 0.24 + (i % 2 ? -0.87 : 0.7),
        y + 2.9 + i * 0.44,
        z,
        0.175,
        2.6,
        0.175,
        (i % 2 ? 1 : -1) * (0.63 + i * 0.14)
      );
    phys.add(x, y + 1.9, z, 0.53, 3.8, 0.55, '', 0, 'wood');
  }
  for (let i = 0; i < 16; i++) {
    const x = -32 + i * 4.3;
    if (Math.abs(x) < 7 || i === 3 || i === 12) continue;
    const z = -247 + x * 0.19;
    cube(wood, x, h(x, z) + 0.5, z, 0.15, 1.2, 0.16, Math.sin(i) * 0.33);
    cube(wood, x + 1.76, h(x, z) + 0.65, z + 0.2, 3.72, 0.14, 0.12, i % 2 ? -0.27 : 0.14, 0, -0.19);
  }
  fires.push(pt(-23, -274), pt(32, -262), pt(-31, -1117));
  start(-488, -335);
  field(-488, -335);
  for (let x = -59; x < 60; x += 4) {
    if (x > -32 && x < -20) continue;
    cube(0x727566, x, 7.63, -364.43, 0.42, 3.76, 0.54);
    cube(0x686961, x, 9.44, -365, 4.02, 0.31, 1.45);
    for (let i = 0; i < 3; i++) cube(0x757467, x + 1.53, 6.71 + i * 0.96, -364.546, 3, 0.039, 0.038);
  }
  for (const x of [-31, -23]) cube(iron, x, 7.9, -364.2, 0.36, 3.8, 0.49);
  for (let i = 0; i < 16; i++)
    cube(0x645137, -30.6 + i * 0.5, 7.74, -364.45, 0.42, 3.39, 0.17, 0, 0, 0, 'gate');
  sign('BATTERIE   3', -16, -364.12, 2.45, 5);
  for (const x of [-39, 15, 37]) {
    cube(stone, x, 10, -384, 3, 8, 3);
    cube(dark, x, 14.4, -384, 4, 0.35, 4);
    for (const s of [-1, 1])
      for (const k of [-1, 1]) cube(iron, x + s * 1.56, 15.25, -384 + k * 1.53, 0.18, 2, 0.18);
    cube(stone, x, 16.24, -384, 4.5, 0.39, 4.5);
    phys.add(x, 10, -384, 3, 8, 3);
  }
  for (const x of [-28, 27])
    for (let i = 0; i < 4; i++) cube(0x736c50, x + 4, 6.57, -391 + i * 2, 1.5, 0.82, 1.66);

  for (const x of [-45, -11, 9, 29, 49]) block(x, -365, x === -45 ? 28 : 20, 3.5, 0.86);
  block(-26, -365, 10, 3.4, 0.9, wood, 0, 'gate', 6, 'wood');
  bunker(-28, -386, 14, 13);
  crate(-27, -388, '', true);
  tunnel(-6, -396, 18);
  bunker(-6, -409, 12, 9);
  bunker(27, -390, 17, 16);
  crate(12, -464, '', true);
  for (const x of [-19, 24]) {
    const z = x < 0 ? -429 : -434;
    phys.add(x, 7.12, z, 4.34, 2.29, 4.34, '', 0, 'metal');
    for (let i = 0; i < 10; i++)
      item(
        2,
        stone,
        x + Math.sin(i * 0.35 - 1.58) * 5,
        h(x, z) + 0.7,
        z - Math.cos(i * 0.35 - 1.58) * 5,
        2,
        1.4,
        2
      );
    cube(dark, x, h(x, z) + 0.12, z, 10, 0.24, 10);
  }
  for (let i = 0; i < 4; i++) crate(-24, -382 - i * 1.4, 'gen' + i);
  sign('MUNITION', -6, -404.12, 2.71);
  bags(-4, -452, 4);
  bags(4, -452, 4);
  for (let i = 0; i < 4; i++) {
    const max = -488 - i * 102;
    start(max - 102, max);
    field(max - 102, max);
    for (let j = 0; j < 6; j++) {
      const z = max - 9 - j * 16,
        x = road(z);
      for (const s of [-1, 1]) {
        if (j % 2) tree(x + s * 11, z, 0.8 + rand() * 0.48);
        else hedge(x + s * 13, z, 10);
        if (j % 3 === 0)
          house(x + s * (23 + rand() * 8), z, 10, 10, j === 0 ? 'FERME' : '', j % 2 ? 0xb6a997 : 0xc7b393);
      }
    }
    if (i === 1 || i === 3) {
      const z = max - 45;
      sign(i === 1 ? 'COLLEVILLE   →' : '←   TRÉVIÈRES', road(z) + 4.6, z);
      cube(wood, road(z) + 4.6, 7, z, 0.16, 2, 0.16);
    }
  }
  start(-1030, -896);
  field(-1030, -896);
  for (let j = 0; j < 102; j++)
    for (let i = 0; i < 12; i++) {
      const x = -5.5 + i + (j % 2) * 0.44,
        z = -914 - j * 0.97;
      cube([0x8c8071, 0x968577, 0x9e907e, 0x857d73][(i * j + j + i) % 4], x, 5.982, z, 0.976, 0.071, 0.939);
    }
  for (const x of [-8, 8])
    for (let j = 0; j < 7; j++) {
      const z = -919 - j * 15;
      item(2, iron, x, 7.91, z, 0.115, 3.8, 0.115);
      item(2, dark, x, 6.39, z, 0.28, 0.79, 0.28);
      cube(0xffdd9a, x, 9.87, z, 0.38, 0.64, 0.38);
      item(3, iron, x, 10.29, z, 0.74, 0.35, 0.74);
    }
  for (let i = 0; i < 12; i++) {
    const x = 13 + (i % 4) * 1.07,
      z = -961 - Math.floor(i / 4) * 0.9;
    cube(wood, x, 6.52, z, 1, 0.95, 0.73);
  }
  for (const x of [12.6, 16.7]) cube(wood, x, 7.08, -962, 0.13, 2.27, 0.13);
  for (let i = 0; i < 8; i++)
    cube(i % 2 ? 0x9b463b : 0xdfd4ad, 12.55 + i * 0.61, 8.28, -962, 0.62, 0.11, 3.35, 0, 0.19);

  house(-18, -932, 13, 12, 'BOULANGERIE');
  house(17, -931, 12, 12, 'CAFÉ DE LA PLACE', 0xad987b);
  house(20, -954, 14, 11, 'ÉPICERIE');
  house(12, -975, 12, 11, 'PHARMACIE', 0xb9ad90);
  house(-21, -1006, 12, 10, 'PRESBYTÈRE');
  house(25, -1007, 15, 11, 'GARAGE', 0xbaa27f);
  for (const s of [-1, 1])
    for (let j = 0; j < 6; j++) house(s * 39, -915 - j * 19, 12, 12, '', j % 2 ? 0xb7ab93 : 0xc99976);
  // Cellar of the bakery. The ground mesh and navigation use the same descending profile.
  for (let j = 0; j < 19; j++) {
    const z = -934 - j * 0.42;
    cube(wood, -29, h(-29, z) + 0.01, z, 4.45, 0.13, 0.43);
  }
  for (const x of [-31.65, -26.35]) {
    const y = 4.26;
    cube(stone, x, y, -942, 1.06, 4.08, 16);
    phys.add(x, y, -942, 1.06, 4.08, 16);
  }
  cube(stone, -29, 5.88, -946, 6.4, 0.61, 8.2);
  phys.add(-29, 5.88, -946, 6.4, 0.61, 8.2);
  cube(stone, -29, 4.31, -949.4, 6.4, 4.13, 0.7);
  phys.add(-29, 4.31, -949.4, 6.4, 4.13, 0.7);
  for (let j = 0; j < 3; j++) crate(-30, -944 - j * 1.55);
  sign('CAVE', -29, -941.72, 3.33, 2.2);
  sign('SAINTE-LUCE', -11, -910, 2.2, 5);
  cube(wood, -11, 7, -910, 0.16, 2.4, 0.16);
  crate(17, -941, '', true);
  // Church with a continuous stair from the nave to the belfry.
  for (const s of [-1, 1]) {
    block(-19 + s * 4, -960, 0.6, 12, 16, 0xa69c88);
    block(-19 + s * 2.9, -952, 2.45, 12, 0.64);
    block(-19 + s * 2.9, -968, 2.45, 12, 0.64);
    cube(0x4c4943, -19 + s * 2, 18.9, -960, 5, 0.34, 16.5, -s * 0.5);
    for (let j = 0; j < 3; j++) cube(0x635545, -19 + s * 3.4, 8, -955 - j * 4, 0.3, 4.2, 1.1);
  }
  block(-19, -952, 3.6, 8.5, 0.5, stone, 3.4);
  block(-19, -968, 3.6, 5.9, 0.5, stone);
  stairs(-19, -958, 3.45, 12, 7.2);
  phys.steps.push({ x: -19, z: -966, w: 7.1, d: 4.1, y: 7.2, rise: 0 });
  cube(wood, -19, 13.1, -966, 7.6, 0.2, 4.1);
  item(3, 0x495355, -19, 23, -965, 10, 10, 10);
  item(3, 0xab864a, -17, 15.1, -965, 1.2, 1.36, 1.2);
  cube(wood, -19, 27.6, -965, 0.22, 3, 0.21);
  cube(wood, -19, 28, -965, 1.6, 0.21, 0.23);
  for (let i = 0; i < 18; i++)
    item(
      2,
      stone,
      Math.cos((i * pi) / 9) * 2.32,
      6.37,
      -949 + Math.sin((i * pi) / 9) * 2.32,
      0.92,
      0.74,
      0.91
    );
  item(2, 0x607a75, 0, 6.6, -949, 4.2, 0.15, 4.2);
  item(2, stone, 0, 7, -949, 1.1, 2, 1.1);
  phys.add(0, 6.4, -949, 4.6, 0.85, 4.6);
  for (const x of [-12, 15]) {
    for (const a of [-1, 1]) {
      item(5, iron, x + a * 0.75, 6.49, -925, 1, 1, 1);
      cube(iron, x + a * 0.42, 6.8, -925, 0.055, 1.1, 0.055, a * 0.66);
    }
    cube(iron, x, 6.99, -925, 1.15, 0.06, 0.07);
  }
  for (let i = 0; i < 10; i++) {
    tree(29, -984 - i * 2.6, 0.65);
    tree(-31, -978 - i * 2.6, 0.85);
  }
  start(-1120, -1030);
  field(-1120, -1030);
  house(-12, -1045, 12, 14, '', 0xb7a98c, 'roof', true);
  house(16, -1041, 12, 12, 'MOULIN', 0xb19778);
  for (let j = 0; j < 22; j++) {
    for (const x of [-4, 4]) {
      cube(0x766f61, x, 7.165, -1060.5 - j, 0.81, 0.21, 0.94);
      cube(0x736955, x * 0.92, 6.57, -1060.5 - j, 0.099, 0.126, 0.96);
    }
  }
  for (const x of [-4, 4]) {
    block(x, -1071, 0.58, 1.16, 22);
    for (let z = -1081; z < -1060; z += 3) cube(stone, x, 6.65, z, 0.87, 1.48, 0.9);
  }
  cube(0x456669, 0, 3.91, -1071, 200, 0.2, 16);
  bags(-4, -1056, 5, 'bridgeW');
  bags(4, -1056, 5, 'bridgeE');
  block(10, -1059, 10, 2, 0.7, stone, 0, 'wall', 8);
  crate(-6, -1053);
  crate(6, -1051, '', true);
  for (let x of [-23, 24]) {
    hedge(x, -1103, 21);
    tree(x - 4, -1092);
    tree(x + 5, -1098);
  }
  start(-1320, -1120);
  field(-1320, -1120);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) tree(-38 + i * 6, -1148 - j * 9, 0.82);
  house(20, -1162, 16, 15, '', 0x92533b);
  house(-33, -1204, 15, 16, '', 0x89533c);
  fires.push(pt(-33, -1202, 5), pt(24, -1166, 6));
  crate(21, -1163, '', true);
  for (let x of [-30, 29]) {
    bags(x, -1188, 9);
    block(x, -1218, 43, 2.5, 1);
  }
  block(4, -1218, 9, 2.6, 0.84, wood, 0, 'estate', 7, 'wood');
  for (let x of [-25, 25]) house(x, -1246, 16, 25, '', 0xbda787);
  house(0, -1271, 32, 16, 'DOMAINE DES ORMES', 0xd3c7aa);
  block(-5, -1256.51, 13, 0.72, 0.65);
  bags(7, -1231, 5);
  crate(-9, -1239, 'finalCrate');
  for (const x of [-11, 11]) for (let i = 0; i < 4; i++) tree(x, -1225 - i * 10, 1.2);
  // Railway, flooded hedgerows and training yard occupy separate streaming sections.
  for (let j = 0; j < 5; j++) {
    const hi = -1320 - j * 200,
      lo = hi - 200;
    start(lo, hi);
    field(lo, hi);
    for (let i = 0; i < 12; i++) {
      const z = hi - i * 16 - 5;
      for (const s of [-1, 1]) {
        tree(s * (36 + rand() * 6), z, 0.93 + rand() * 0.5);
        if (i % 3 === 1) hedge(s * 32, z, 16);
      }
      if (z > -1820) {
        cube(wood, -12, 6.045, z, 3, 0.12, 0.28);
        for (let n = 1; n < 12; n++) cube(wood, -12, 6.045, z - n * 1.35, 3, 0.12, 0.28);
        for (const x of [-12.8, -11.2]) cube(iron, x, 6.15, z - 7.5, 0.11, 0.15, 16.4);
      } else {
        item(
          4,
          0x465f65,
          (i % 2 ? 1 : -1) * (7 + rand() * 12),
          6.012,
          z,
          5 + rand() * 7,
          0.046,
          4 + rand() * 8
        );
      }
    }
    for (const [x, z, label] of [
      [14, -1505, 'AIGUILLAGE'],
      [-17, -1654, 'QUAI 2'],
      [16, -1704, 'DÉPÔT'],
      [17, -1860, 'MOULIN'],
      [21, -1961, 'POMPES'],
      [-17, -2110, 'RELAIS'],
      [25, -2164, 'MAISON FORESTIÈRE'],
    ]) {
      if (z <= lo || z > hi) continue;
      house(x, z, 13, 11, label, z < -1800 ? 0xa39374 : 0x927563);
      crate(x + 1.5, z - 1, 'radio' + z, true);
      bags(x - 10, z + 8, 4, 'bags' + z);
    }
    for (const [x, z] of [
      [-28, -1452],
      [9, -1424],
      [24, -1600],
      [-26, -1750],
      [9, -1794],
      [-22, -1908],
      [-25, -2012],
      [8, -2060],
      [0, -2200],
      [-24, -2250],
    ]) {
      if (z <= lo || z > hi) continue;
      crate(x, z - 1.32, '', true);
      const ht = z === -2200 ? 18 : 9;
      for (const s of [-1, 1]) {
        cube(iron, x + s * 0.46, 6 + ht / 2, z - 2, 0.13, ht, 0.13);
        for (let k = 1; k < ht; k += 2) cube(iron, x, 6 + k, z - 2, 0.07, 2.23, 0.07, s * 0.44);
      }
      cube(ochre, x, 6 + ht, z - 2, 2, 0.45, 0.7);
      if (z === -2200)
        for (const s of [-1, 1]) {
          bags(s * 6, z - 6, 6, 'relay' + s);
          crate(s * 8, z + 3, 'relaybox' + s);
        }
    }
    if (j === 1) {
      for (let i = 0; i < 5; i++) {
        const z = -1535 - i * 15;
        block(-12, z, 3.2, 2.9, 12, 0x744832, 0.7, 'wagon' + i, 16, 'wood');
        cube(iron, -12, 9.68, z, 3.44, 0.23, 12.2, 0, 0, 0, 'wagon' + i);
        for (const side of [-1, 1])
          for (let t of [-4.5, -3.3, 3.3, 4.5])
            item(2, iron, -12 + side * 1.25, 6.55, z + t, 0.95, 0.26, 0.95, pi / 2);
      }
      sign('S.N.C.F.', -12, -1528.93, 2.6, 2.8);
    }
  }
  start(-2510, -2320);
  field(-2510, -2320);
  for (const x of [-43, 43]) hedge(x, -2410, 151);
  for (const s of [-1, 1]) {
    bags(8 * s, -2366, 5, 'training' + s);
    house(29 * s, -2391, 12, 14, s < 0 ? 'A' : 'B');
    for (let j = 0; j < 5; j++) crate(s * (17 + (j % 2) * 6), -2377 - j * 10, 'yard' + j + s);
    block(22 * s, -2442, 36, 3, 1, 0x625846);
    for (let k = 0; k < 3; k++) sign([15, 30, 50][k] + ' M', 13 * s, -2360 - [15, 30, 50][k], 1, 2);
  }
  sign('STAND DE TIR', 0, -2441, 3.6, 8);
  function load(s) {
    const root = (s.root = new T.Group());
    scene.add(root);
    s.changes = [];
    root.add(surface(s.min, s.max));
    const dummy = new T.Object3D();
    for (const { kind, id, parts } of s.groups.values()) {
      const mesh = new T.InstancedMesh(
        geometries[kind === 6 ? 1 : kind === 7 ? 3 : kind],
        kind > 5 ? green : paint,
        parts.length
      );
      mesh.castShadow = kind !== 7;
      mesh.receiveShadow = true;
      for (let i = 0; i < parts.length; i++) {
        const [c, x, y, z, w, a, d, rz, rx, ry] = parts[i];
        dummy.position.set(x, y, z);
        dummy.rotation.set(rx, ry, rz);
        dummy.scale.set(w, a, d);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, new T.Color(c));
      }
      root.add(mesh);
      if (id) s.changes.push([id, mesh]);
      if (kind === 7) mesh.userData.grass = parts.length;
    }
    for (const { text, x, y, z, w, rot } of s.signs) {
      const el = document.createElement('canvas');
      el.width = 512;
      el.height = 108;
      const c = el.getContext('2d');
      c.fillStyle = '#273f3d';
      c.fillRect(0, 0, 512, 108);
      c.strokeStyle = c.fillStyle = '#f5ddaa';
      c.lineWidth = 6;
      c.strokeRect(7, 7, 498, 94);
      c.textAlign = 'center';
      c.font = 'bold 56px Georgia';
      c.fillText(text, 256, 73, 470);
      const map = new T.CanvasTexture(el);
      map.colorSpace = T.SRGBColorSpace;
      const m = new T.Mesh(
        new T.PlaneGeometry(w, w * 0.21),
        new T.MeshLambertMaterial({ map, side: T.DoubleSide })
      );
      m.position.set(x, y, z);
      m.rotation.y = rot;
      root.add(m);
    }
  }
  function unload(s) {
    scene.remove(s.root);
    for (const m of s.root.children)
      if (m.isInstancedMesh) m.dispose();
      else {
        m.geometry.dispose();
        m.material.map?.dispose();
        m.material.dispose();
      }
    s.root = null;
    s.changes = null;
  }
  function update(camera, state, q) {
    sky(camera, state.t, state.lightLevel ?? 1);
    time.value = state.t;
    for (const s of sections) {
      const d = Math.max(s.min - camera.position.z, camera.position.z - s.max);
      if (d < [115, 156, 209, 263][q] && !s.root) load(s);
      if (!s.root) continue;
      if (d > 310) {
        unload(s);
        continue;
      }
      s.root.visible = d < [115, 156, 209, 263][q];
      for (const [id, m] of s.changes) m.visible = !state.broken[id];
      for (const m of s.root.children)
        if (m.userData.grass) m.count = Math.ceil(m.userData.grass * [0.13, 0.35, 0.67, 1][q]);
    }
  }
  function sheltered(p, state) {
    return roofs.some(
      (b) =>
        (!b.id || !state.broken[b.id]) && Math.abs(p.x - b.x) < b.w * 0.5 && Math.abs(p.z - b.z) < b.d * 0.5
    );
  }
  return { ...phys, fires, update, sheltered };
}

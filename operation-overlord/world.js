import { situationChart } from './map.js';
import { landmarks } from './landmarks.js';
import { fieldMaterial } from './field-materials.js';
import { coastalPosts, craters } from './coast.js';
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
    new T.TorusGeometry(0.45, 0.018, 3, 12),
  ];
  // Seam-pulled ends and flattened faces, shared by every sandbag in the campaign.
  const sack = new T.SphereGeometry(0.5, 10, 6);
  const fabric = sack.attributes.position;
  for (let i = 0; i < fabric.count; i++) {
    const x = fabric.getX(i), y = fabric.getY(i), z = fabric.getZ(i);
    const flatten = (v) => 0.5 * Math.sign(v) * Math.pow(2 * Math.abs(v), 0.56);
    fabric.setXYZ(i, flatten(x), flatten(y) * (1 - 0.48 * x * x), flatten(z));
  }
  sack.computeVertexNormals();
  const lenses = new T.MeshBasicMaterial();
  const green = new T.MeshLambertMaterial({ flatShading: true });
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
  const boards = new Set([wood, 0x805c3f, 0x674d37, 0x634229, 0x7b6740, 0x645137, 0x744832, 0x6f5639]);
  const metals = new Set([iron, dark, 0x625140, 0x897760, 0x48483b, 0x465651, 0x4c514b]);
  function finish(kind, color) {
    if (kind > 5) return 'leaf';
    if (kind === 4 && [bag, 0xafa081, 0xa39070, 0x9d906e, 0x8c7756].includes(color)) return 'jute';
    if (kind === 5 || metals.has(color)) return 'metal';
    return boards.has(color) ? 'wood' : 'stone';
  }
  let section, rand;
  function start(min, max) {
    section = { min, max, groups: new Map(), rigs: new Map(), signs: [], floors: [] };
    sections.push(section);
    rand = seeded(666 - min);
  }
  function item(kind, color, x, y, z, w, a, d, rz = 0, rx = 0, ry = 0, id = '') {
    const material = finish(kind, color), key = kind + ':' + id + ':' + material;
    if (!section.groups.has(key)) section.groups.set(key, { kind, id, material, parts: [] });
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
  const places = landmarks(item, sign, (id,x,y,z,update) => section.rigs.set(id,{x,y,z,update}));
  function floorSlab(x,z,w,d,color) {
    // Put the surface a few millimetres above the terrain to avoid z fighting.
    // The player's height and the collision ground remain unchanged.
    section.floors.push({x,z,w,d});
    cube(color,x,h(x,z)-.03,z,w,.066,d);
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
  function bags(x, z, n, id = '', layers = 3) {
    for (let i = 0; i < n; i++) {
      const u = x + (i - (n - 1) / 2) * 1.05,
        y = h(u, z),
        tag = id ? id + i : '';
      const spacing = layers === 5 ? 0.304 : 0.317, height = spacing * layers;
      phys.add(u, y + height / 2, z, 1.05, height, 0.71, tag, 6, 'sand');
      for (let j = 0; j < layers; j++)
        item(
          4,
          [bag, 0xafa081, 0xa39070, 0x9d906e, 0x8c7756][j],
          u + (j % 2) * 0.13,
          y + 0.17 + j * spacing,
          z,
          1.14 + 0.07 * Math.cos(i * 3 + j),
          0.39 + 0.023 * Math.sin(i + j * 3),
          0.78 + 0.042 * Math.cos(i * 5 - j),
          (rand() - 0.5) * 0.14,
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
    // Movement collides with the central tangle. Projectiles test the nine visible
    // I-beam webs/flanges, including the longitudinal rail, in their local frames.
    const obstacle = phys.add(x, y, z, 2.32, 2.16, 2.75, '', 0, 'metal');
    obstacle.walk = [0.64, 0.64];
    obstacle.beams = [];
    for (const [rx, rz] of [[0, 0.83], [0, -0.83], [pi / 2, 0]]) {
      for (const side of [-1, 0, 1]) {
        const offset = side * 0.092;
        const cy = y - Math.sin(rx) * offset, cz = z + Math.cos(rx) * offset;
        const w = side ? 0.29 : 0.095, d = side ? 0.033 : 0.16;
        cube(side ? 0x625140 : iron, x, cy, cz, w, 2.72, d, rz, rx);
        obstacle.beams.push({ y: cy, z: cz, w, d, longitudinal: rx !== 0, sin: Math.sin(rz), cos: Math.cos(rz) });
      }
    }
    for (const s of [-1, 1]) {
      cube(iron, x, y, z + 0.123 * s, 0.37, 0.34, 0.032);
      for (const dx of [-0.11, 0.11])
        item(2, 0x897760, x + dx, y, z + s * 0.16, 0.062, 0.061, 0.062, 0, pi / 2);
    }
  }
  function wire(left, right, z, id = '') {
    const n = Math.ceil((right - left) / 0.47);
    for (let i = 0; i < n; i++) {
      const u = left + ((i + 0.5) * (right - left)) / n;
      item(5, iron, u, h(u, z) + 0.55, z, 1.2, 1.2, 1.2, 0, 0.2, pi / 2 + 0.24, id);
      if (i % 7 === 0) block(u, z, 0.12, 1.46, 0.12, wood, 0, id, 0, 'wood');
      const step = (right - left) / n, slope = h(u + step / 2, z) - h(u - step / 2, z);
      const length = Math.hypot(slope, step), angle = Math.atan2(slope, step);
      for (const height of [0.41,0.92])
        cube(iron, u, h(u,z) + height, z, length + 0.025, 0.022, 0.022, angle, 0, 0, id);
      for (const sign of [-1,1]) cube(iron, u, h(u,z) + 0.92, z, 0.016, 0.15, 0.019, angle + sign * 0.67, 0, 0, id);
    }
    // Wire stops feet but cannot absorb bullets in otherwise empty space.
    for (let i = 0; i < n; i++) {
      const u = left + ((i + 0.5) * (right - left)) / n;
      const fence = phys.add(u, h(u, z) + 0.53, z, (right - left) / n, 1.35, 0.84, id, 0, 'metal');
      fence.walkOnly = true;
    }
  }
  function casemate(x, z) {
    const y = h(x, z);
    // Align physical and visible surfaces to a single surveyed slab, even on the bluff.
    function panel(dx, dz, w, height, d, low, colour = stone) {
      const cy = y + low + height / 2;
      cube(colour, x + dx, cy, z + dz, w, height, d);
      phys.add(x + dx, cy, z + dz, w, height, d);
    }
    panel(0, 0.78, 9.2, 2.9, 0.53, -2.08, 0x7d817a);
    panel(0, 0.78, 9.2, 0.87, 0.68, 2.23, 0x71776b);
    panel(0, -2, 10.7, 0.95, 7.75, 3.05, 0x8e9180);
    panel(0, -2, 10.3, 0.22, 7.35, 4, 0x585f43);
    for (const side of [-1, 1]) {
      panel(side * 4.33, -2, 0.97, 3.34, 6.1, -0.17);
      panel(side * 3.75, 0.78, 1.68, 1.48, 0.69, 0.8);
      panel(side * 2.85, -4.57, 3.65, 3.32, 0.66, -0.16);
      cube(dark, x + side * 2.9, y + 2.23, z + 1.12, 0.13, 0.2, 0.13);
      for (let j = 0; j < 6; j++) {
        const u = x + side * (4.9 + j * 0.7);
        item(1, j % 2 ? 0x716953 : 0x736e60, u, h(u, z) + 0.34, z,
          2.2, 1.25 + rand(), 1.8, rand() * 0.4);
      }
    }
    for (let i = 0; i < 13; i++) {
      const dx = rand() * 9.5 - 4.75;
      cube(i % 3 ? 0x5c604a : 0x444b3f, x + dx, y + 3.54, z + 1.9,
        0.07 + rand() * 0.39, 0.69 + rand() * 0.2, 0.035, rand() * 0.2);
    }
    // Shutter, cable, concrete joints and rear blackout screen make the embrasure
    // readable against a dark interior even when viewed from the ramp.
    panel(-0.55, -3.1, 3.4, 2.85, 0.21, 0.02, 0x393b34);
    for (const side of [-1, 1]) {
      cube(iron, x + side * 2.91, y + 1.47, z + 1.14, 0.13, 1.46, 0.16);
      cube(0x575e52, x + side * 3.54, y + 1.53, z + 1.14, 1.14, 1.39, 0.15);
    }
    for (const h of [0.77, 2.24]) cube(iron, x, y + h, z + 1.07, 6.24, 0.076, 0.21);
    for (let j = 0; j < 26; j++) {
      const u = x + rand() * 15.5 - 7.75, v = z + 2.2 + rand() * 12.6;
      const r = 0.34 + rand() * 1.21;
      item(1, [0x735944, 0x67624b, 0x736c59, 0x545435][j % 4],
        u, h(u,v) - r * 0.31, v, r * 1.6, r, r * 1.34, rand() * 0.5);
    }
    for (let j = 0; j < 100; j++) {
      const u = x + rand() * 20 - 10, v = z + 2.8 + rand() * 11;
      item(7, j % 2 ? 0x6f753d : 0x908552, u, h(u,v) + 0.08, v,
        0.22 + rand() * 0.3, 0.24 + rand() * 0.37, 0.16, rand() - 0.5);
    }
    cube(iron, x + 4.36, y + 5.71, z - 3.2, 0.062, 4.1, 0.062);
    cube(dark, x + 4.3, y + 7.1, z - 3.2, 0.87, 0.055, 0.06);
    roofs.push({ x, z: z - 2, w: 9.2, d: 6.1 });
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
    if (z < -335 && z > -2320) floorSlab(x,z,w,d,wood);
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
    // Keep the nameboards clear of the waterwheel and the pump risers.
    if (z === -1860 || z === -1961) sign(label, x + 1.58, z + d / 2 + 0.29, 3.12, 4.62);
    else if (label) sign(label, x, z + d / 2 + 0.29, 3.46, Math.min(6.8, w * 0.65));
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
  // Trail of paired boot heels and broad track shoes pressed into the wet sand.
  for (const column of [-17, -5, 5, 12, 23]) for (let i = 0; i < 33; i++) {
    const x = column + Math.sin(i * 0.154 + column) * 1.21 + (i % 2 ? 0.12 : -0.12);
    const z = -4.5 - i * 0.69, a = Math.cos(i * 0.154 + column) * 0.25;
    cube(0x6a5745, x, h(x,z) - 0.02, z, 0.108, 0.012, 0.166, 0, 0, -a);
    cube(0x635444, x - a * 0.14, h(x,z + 0.15) - 0.02, z + 0.15, 0.095, 0.012, 0.086, 0, 0, -a);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 196; i++) {
    const z = -5 - i * 0.4, x = -14.6 - Math.sin(z * 0.061) * 2.6 + side * 1.25;
    cube(0x786248, x, h(x,z) - 0.022, z, 0.48, 0.012, 0.074, 0, 0, 0.165 * Math.cos(z * 0.061));
  }
  // No random solids in the playable lanes. Silhouette-only obstacles beyond the flanks.
  for (let i = 0; i < 50; i++) {
    const x = (i % 2 ? -1 : 1) * (66 + rand() * 54), z = rand() * 76 - 76;
    if (i % 3) hedgehog(x, z);
    else cube(wood, x, h(x, z) + 1, z, 0.35, 3.45, 0.32, 0.53);
  }
  for (const [x, z] of [
    [-3, -10], [3, -10], [-15, -17], [16, -14], [-23, -24], [29, -19],
    [-4, -29], [6, -33], [-18, -43], [18, -44], [-6, -47], [4, -44],
    [-23, -58], [22, -64], [-3, -61], [13, -62], [-29, -35], [35, -38],
    [-47, -20], [51, -19], [-52, -40], [45, -57], [-38, -69], [38, -73],
  ]) hedgehog(x, z);
  for (const [x, z] of [[-25, -7], [12, -8], [-35, -53], [25, -37], [-33, -19], [48, -31]]) {
    block(x, z, 0.32, 2.37, 0.32, wood, 0, '', 0, 'wood');
    cube(iron, x, h(x, z) + 2.17, z, 0.36, 0.19, 0.36);
    cube(wood, x, h(x, z) + 0.92, z - 0.66, 0.24, 2.3, 0.23, 0, 0.65);
  }
  // Cover is deliberately asymmetric. West has a shell hole then a truck. East
  // has a shattered sea wall and a deeper, waterlogged hollow. Keep mid-beach open.
  for (const [x, z, n] of [[-6, -19, 5], [7, -19, 5], [-20, -41, 4], [14, -71, 6],
    [28, -76, 5], [-31, -72, 5], [-44, -38, 4], [33, -29, 5]]) bags(x, z, n, '', 4);
  for (const [x, z] of [[12, -36], [-8, -71], [-21, -62], [20, -55]]) {
    block(x, z, 4.7, 1.32, 0.86, 0x8b897d);
    block(x - 1.4, z, 1.8, 0.62, 0.81, 0x79796e, 1.32);
    for (let j = 0; j < 5; j++) {
      cube(iron, x + 0.16 + 0.47 * j, h(x, z) + 1.44, z, 0.036, 0.32 + rand() * 0.4, 0.036, rand() - 0.5);
      item(1, stone, x + j * 0.4, h(x, z) + 0.086, z + 0.59, 0.39, 0.21, 0.31, rand());
    }
  }
  for (const [x, z, radius] of craters) {
    if (z < -122) continue;
    for (let j = 0; j < 32; j++) {
      const a = (j * pi) / 16, r = radius * (0.69 + rand() * 0.2);
      const u = x + Math.cos(a) * r, v = z + Math.sin(a) * r;
      item(1, j % 3 ? 0x867258 : 0x624f3b, u, h(u, v), v, 0.47, 0.22, 0.58, rand());
    }
    item(4, 0x59655e, x, h(x, z) + 0.062, z, radius * 0.48, 0.05, radius * 0.39);
  }
  for (let i = 0; i < 1430; i++) {
    const x = rand() * 156 - 78, z = -92.8 + rand() * 4.1;
    const r = 0.15 + rand() * 0.55;
    item(1, [stone, bag, 0x746951][i % 3], x, h(x, z) + r * 0.12, z, r, r * 0.66, r, rand());
  }
  // The shingle crest itself blocks shots. Loose pebbles never block a path.
  for (const x of [-53, -41, -29, -17, -4, 10, 22, 34, 46, 58]) {
    bags(x, -90.2, 8, '', 5);
    for (let i = 0; i < 50; i++) {
      const u = x + (rand() - 0.5) * 8.4, v = -90.86 - rand() * 0.71;
      item(1, i % 2 ? 0x7e7564 : 0x90846c, u, h(u, v) + 0.28 + rand() * 0.32, v, 0.91, 0.83, 0.88, rand());
    }
  }
  // Low supply cases lie against the wall. Their lids are below step height.
  for (const [x,z,medical] of [[-3,-89,false],[14,-88,true]]) {
    const y = h(x,z);
    const u = x - 0.68;
    cube(medical ? 0xaba885 : 0x4c5138, u, y + 0.14, z, 0.97, 0.26, 0.55);
    cube(medical ? 0xe8e1c2 : 0x737251, u, y + 0.28, z, 1, 0.047, 0.57);
    for (const side of [-1, 1]) cube(iron, u + side * 0.37, y + 0.159, z, 0.035, 0.3, 0.59);
    if (medical) {
      cube(0x9c3828, u, y + 0.308, z, 0.32, 0.014, 0.086);
      cube(0x9c3828, u, y + 0.309, z, 0.086, 0.014, 0.32);
    } else {
      for (let i = 0; i < 11; i++) item(2, 0xc89e56, u - 0.24 + i * 0.049, y + 0.33, z, 0.034, 0.21, 0.034, 0, pi / 2);
    }
    // Mark the outside edge of each cache. The two boards face the beach
    // and leave the view across the gap clear from behind the sandbags.
    const post = medical ? 14.45 : -5.27, y0 = h(post,-90.2);
    cube(wood, post, y0 + 1.71, -90.2, .083, .84, .083);
    cube(wood, post, y0 + 1.96, -90.14, 1.54, .35, .081);
    sign(medical ? 'SANITÄT' : 'MUNITION', post, -90.092, 1.96, 1.49);
  }
  // Pair the striped stakes at the shingle with those at the wire. They
  // sit on the flanks of existing cover, outside the squad's walking lane.
  for (const [x,z] of [[-.34,-90.2],[6.34,-90.2],[1.63,-104],[6.37,-104]]) {
    const y=h(x,z), top=z===-104?1.78:2.22;
    cube(wood,x,y+top/2,z,.114,top,.114);
    for(let i=0;i<4;i++)
      cube(i%2?0xa44028:0xf6e4b1,x,y+top-.08-i*.156,z,.121,.156,.121);
  }
  wire(-64, 2, -104);
  wire(2, 6, -104, 'breach');
  wire(6, 64, -104);
  crate(-8, -98, '', true);
  crate(29, -83);
  crate(-31, -74, 'boxA');
  for (const x of coastalPosts) casemate(x, -112);
  // Eroded shoulders of the cut, kept clear of the four-metre breach. Scree and
  // tufts sit in the slope, never floating between its two faces or in the lane.
  const erosion = seeded(3037);
  function shoulders(front, back) {
    for (const side of [-1,1]) {
      for (let i = 0; i < 21; i++) {
        const z = front + (back - front) * (i + erosion() * 0.58) / 21;
        const x = 4 + side * (3.2 + erosion() * 4.34);
        for (let j = 0; j < 7; j++) {
          const u = x + (erosion() - 0.5) * 1.48, v = z + (erosion() - 0.5) * 2.35;
          const size = (j ? 0.17 : 0.53) + erosion() * (j ? 0.51 : 0.98);
          item(1, [0x655c4c, 0x7c735e, 0x605544, 0x847e6b][(j+i)%4],
            u, h(u,v) - size * 0.09, v, size * 1.25, size * 0.81, size * 1.33, side * 0.58, 0, erosion() * 3);
          const w = u + side * 0.24;
          item(7, j % 2 ? 0x78804e : 0xa68d54, w, h(w,v) + 0.12, v,
            0.2, 0.29 + erosion() * 0.42, 0.25, -side * 0.64);
        }
      }
      for (let i = 0; i < 37; i++) {
        const z = front + (back - front) * erosion(), x = 4 + side * (1.95 + erosion() * 1.1);
        item(1, i % 2 ? 0x75654f : 0x625a42, x, h(x,z) + 0.026, z, 0.21, 0.14, 0.28, 0,0,i);
      }
    }
  }
  shoulders(-99,-122);
  for (const x of [-72, 69]) {
    bunker(x, -116, 11, 8);
    fires.push(pt(x, -116, 4));
  }
  fires.push(pt(54, -20), pt(-48, -57), pt(29, -97), pt(-23, -111));
  start(-335, -122);
  field(-333, -122);
  shoulders(-122, -145);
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
  // Opposite the inland gun, a second, walk-up observation slit frames the surf.
  block(10, -195, 8, 3.45, 0.68);
  block(-12.25, -195, 3.5, 3.45, 0.68);
  block(-2, -195, 8, 3.45, 0.68);
  block(-8.25, -195, 4.5, 0.92, 0.68);
  block(-8.25, -195, 4.5, 1.12, 0.68, stone, 2.33);
  cube(iron, -8.25, 13.92, -195.17, 4.63, 0.083, 0.83);
  for (const side of [-1,1]) {
    const u = -8.25 + side * 2.21;
    cube(iron, u, 14.6, -195.4, 0.092, 1.48, 0.115);
    cube(0x535b53, u + side * 0.69, 14.62, -195.41, 1.2, 1.43, 0.15);
    for (const y of [14.19,15.11]) cube(iron, u + side * 0.69, y, -195.5, 1.14, 0.062, 0.05);
  }
  sign('SEKTOR   04', -8.25, -195.37, 2.59, 2.4, pi);
  // Map board by the field desk. Two cable runs lead to the radio rack and ducts.
  cube(wood, -5.29, 14.63, -202, 0.086, 1.93, 3.04);
  section.signs.push({ chart: true, x: -5.35, y: 14.62, z: -202, w: 2.84, rot: -pi / 2 });
  for (const u of [-1,1]) for (const v of [-1,1])
    item(2, iron, -5.37, 14.62 + u * 0.79, -202 + v * 1.34, 0.034, 0.027, 0.034, pi/2);
  for (const x of [-10.39, 10.39]) {
    cube(0x4c514b, x, 15.8, -206.5, 0.68, 0.45, 21.83);
    for (let i = 0; i < 11; i++) {
      const z = -216.31 + i * 1.97;
      cube(iron, x, 15.8, z, 0.75, 0.52, 0.067);
      for (const side of [-1, 1]) {
        cube(iron, x + side * 0.43, 15.64, z, 0.042, 0.042, 2.01, 0, 0.06 * (i % 2 ? 1 : -1));
      }
    }
    cube(iron, x, 15.76, -196.05, 0.8, 0.57, 0.085);
    for (let i = 0; i < 6; i++) cube(stone, x, 15.54 + i * 0.084, -196.11, 0.68, 0.035, 0.15, 0, 0.52);
  }
  for (const x of [-12.54,12.54]) {
    cube(0x4c514b, x, 14.28, -206.77, 0.14, 2.56, 2.05);
    cube(iron, x, 15.75, -209.76, 0.41, 0.44, 3.76);
    for (const y of [13.52,14.64,15.25]) cube(iron, x, y, -206.72, 0.2, 0.082, 1.91);
  }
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
  cube(0xe3d5aa, -9, 13.825, -203.04, 0.69, 0.013, 0.53, 0, 0, 0.24);
  for (let i = 0; i < 7; i++) cube(0x6b7667, -9, 13.837, -203.22 + i * 0.058, 0.38, 0.006, 0.012, 0, 0, 0.09);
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
  places.battery();
  for (const [x,z,w,d] of [[-28,-386,14,13],[-6,-396,4.5,18],[-6,-409,12,9],[27,-390,17,16]])
    floorSlab(x,z,w,d,0x676c62);
  for (let x = -59; x < 60; x += 4) {
    if (x > -32 && x < -20) continue;
    cube(0x727566, x, 7.63, -364.43, 0.42, 3.76, 0.54);
    cube(0x686961, x, 9.44, -365, 4.02, 0.31, 1.45);
    for (let i = 0; i < 3; i++) cube(0x757467, x + 1.53, 6.71 + i * 0.96, -364.546, 3, 0.039, 0.038);
  }
  for (let i = 0; i < 20; i++)
    cube(0x645137, -30.75 + i * 0.5, 7.74, -364.45, 0.42, 3.39, 0.17, 0, 0, 0, 'gate');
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
    places.lane(i);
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
  places.village();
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
  places.bridge();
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
  places.estate();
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
    places.night(j);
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
        places.rollingStock(i,z);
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
  // Remove grass inside occupied buildings once, before uploading instances.
  for (const s of sections) {
    if (!s.floors.length) continue;
    for (const batch of s.groups.values()) {
      if (batch.kind !== 7) continue;
      batch.parts = batch.parts.filter(([,x,,z]) => !s.floors.some(f =>
        Math.abs(x-f.x)<f.w/2 && Math.abs(z-f.z)<f.d/2));
    }
  }
  function load(s) {
    const root = (s.root = new T.Group());
    scene.add(root);
    s.changes = [];
    s.animations = [];
    root.add(surface(s.min, s.max, phys.solids));
    const dummy = new T.Object3D();
    for (const { kind, id, material, parts } of s.groups.values()) {
      const pivot = s.rigs.get(id);
      const mesh = new T.InstancedMesh(
        material === 'jute' ? sack : geometries[kind === 6 ? 1 : kind === 7 ? 3 : kind === 8 ? 2 : kind],
        kind === 8 ? lenses : kind > 5 ? green : fieldMaterial(material),
        parts.length
      );
      mesh.castShadow = kind !== 7 && kind !== 8;
      mesh.receiveShadow = true;
      for (let i = 0; i < parts.length; i++) {
        const [c, x, y, z, w, a, d, rz, rx, ry] = parts[i];
        if (pivot) dummy.position.set(x-pivot.x,y-pivot.y,z-pivot.z);
        else dummy.position.set(x, y, z);
        dummy.rotation.set(rx, ry, rz);
        dummy.scale.set(w, a, d);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, new T.Color(c));
      }
      root.add(mesh);
      if (pivot) {
        mesh.position.set(pivot.x,pivot.y,pivot.z);
        mesh.name = id;
        s.animations.push([mesh,pivot.update]);
      } else if (id) {
        mesh.name = id;
        s.changes.push([id, mesh]);
      }
      if (kind === 7) mesh.userData.grass = parts.length;
    }
    for (const { text, x, y, z, w, rot, chart } of s.signs) {
      const el = document.createElement('canvas');
      if (chart) situationChart(el);
      else {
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
      }
      const map = new T.CanvasTexture(el);
      map.colorSpace = T.SRGBColorSpace;
      const m = new T.Mesh(
        new T.PlaneGeometry(w, w * el.height / el.width),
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
        if (m.userData.sharedTerrain) continue;
        m.material.map?.dispose();
        m.material.dispose();
      }
    s.root = null;
    s.changes = s.animations = null;
  }
  function update(camera, state, q) {
    sky(camera, state.t, state.lightLevel ?? 1);
    time.value = state.t;
    for (const s of sections) {
      const d = Math.max(s.min - camera.position.z, camera.position.z - s.max);
      const range = s.min >= -335 ? 282 : [115, 156, 209, 263][q];
      if (d < range && !s.root) load(s);
      if (!s.root) continue;
      if (d > 310) {
        unload(s);
        continue;
      }
      s.root.visible = d < range;
      if (!s.root.visible) continue;
      for (const [id, m] of s.changes) m.visible = !state.broken[id];
      for (const [mesh, animate] of s.animations) animate(mesh,state);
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

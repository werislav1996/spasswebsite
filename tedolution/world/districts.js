// Playable interiors. Each arcade has two through doors and a side exit.
// Parts marked "overhead" stop shots and the camera but leave the route free.
const sides = [-1, 1],
  PI = Math.PI;
export function districts(api) {
  const { chapter, rooms, forge: f, arch, ground, obstacle, rubble, fx } = api;
  if (chapter < 0) return;
  const { box, beam, tube, ring, part, local } = f;
  const sacred = chapter === 1,
    industrial = [2, 4, 5].includes(chapter);
  const wall = sacred ? 'stone' : industrial ? 'coal' : 'steel',
    trim = sacred ? 'pale' : 'brass';
  const light = ['gCool', 'gGold', 'gHeat', 'gCool', 'gGold', 'gHeat', 'gCool'][chapter];
  for (const [i, { x, z, half }] of rooms.entries()) {
    const s = Math.sign(x),
      base = ground(x, z),
      roof = sacred ? 7.32 : 5.84;
    const width = 8.6,
      outer = x + s * 4.12,
      inner = x - s * 4.12;
    const length = 2 * half;
    // Outer load-bearing wall and roof.
    obstacle(outer, z, 0.57, length, roof, base);
    box(wall, outer, base + roof * 0.5, z, 0.57, roof, length);
    obstacle(x, z, width, length, 0.54, base + roof, 1);
    box(wall, x, base + roof + 0.27, z, width, 0.54, length);
    box(trim, x, base + roof + 0.09, z, width + 0.14, 0.17, length + 0.25);
    for (const d of sides) {
      const pz = z + d * half;
      const jambs = [];
      for (const side of sides) {
        const px = x + side * 3.22;
        jambs.push(rubble.module(px, pz, 2.14, 0.62, 4.45, base, sacred ? 1 : 2));
      }
      // A broken bearing drops its lintel. The fixed roof remains supported
      // by the buttresses and the uninterrupted rear wall.
      const header = rubble.module(x, pz, width, 0.62, roof - 4.45, base + 4.45, sacred ? 1 : 0, 1);
      for (const bearing of jambs) bearing.supported.push(header);
      const wing = half - 1.94;
      rubble.module(inner, z + d * (half - wing * 0.5), 0.51, wing, roof, base, sacred ? 1 : 2);
      const columnX = outer - s * 0.51;
      tube(trim, columnX, base + roof * 0.5, z + d * (half - 0.74), 0.58, roof);
      box(light, columnX - s * 0.29, base + 2.61, z + d * (half - 0.74), 0.06, 3.91, 0.18);
      box('brass', x, base + 0.031, pz - d * 0.52, width - 0.57, 0.057, 0.14);
      for (const k of sides) box(light, x + k * 1.93, base + 0.067, pz - d * 0.55, 0.33, 0.084, 0.41);
    }
    // Cross passage, high enough for armoured troops.
    box(wall, inner, base + roof - 0.66, z, 0.63, 1.32, 4.13);
    box(light, inner - s * 0.34, base + roof - 1.17, z, 0.086, 0.17, 3.57);
    obstacle(inner, z, 0.63, 4.13, 1.32, base + roof - 1.32, 1);
    for (let j = -1; j <= 1; j++) {
      const zz = z + j * half * 0.53;
      box('iron', x, base + roof - 0.17, zz, width, 0.31, 0.28);
      box(light, x, base + roof - 0.36, zz, 4.1, 0.12, 0.15);
      box('brass', outer - s * 0.34, base + 2.5, zz, 0.15, 3.84, 1.99);
      if (sacred) {
        part('plane', 'glass', outer - s * 0.49, base + 3.62, zz, 2.24, 2.24, 1, (-s * PI) / 2);
        arch.ogive(x, base + 4.29, zz, 3.64, 2.97, 0.31, 0.51, 'pale');
      } else {
        box('night', outer - s * 0.46, base + 2.5, zz, 0.14, 3.51, 1.72);
        for (let k = 0; k < 6; k++)
          box(k === i + 2 ? light : 'steel', outer - s * 0.58, base + 1.4 + k * 0.45, zz, 0.18, 0.21, 1.47);
        beam(trim, x - 3.65, base + 4.35, zz, x - 2.19, base + roof, zz, 0.3);
        beam(trim, x + 3.65, base + 4.35, zz, x + 2.19, base + roof, zz, 0.3);
      }
      fx.glow(x, base + roof - 0.45, zz, 5.51, 1.33, sacred ? 0xffb54c : 0x73bbec, 0.35);
      fx.glow(x, base + 0.042, zz, 6.12, 3.4, sacred ? 0xffb54c : 0x73bbec, 0.12, -PI / 2);
    }
    // Wall-side furnishings change the use and silhouette of each room.
    // Confine their collision to the strip alongside the outer wall.
    for (const k of sides) {
      const px = x + s * 2.92,
        pz = z + k * (half * 0.39),
        y = base;
      const h = [1.27, 1.1, 1.57, 2.37, 3.87, 1.21, 3.12][chapter];
      obstacle(px, pz, 1.45, 1.12, h, base);
      if (chapter === 1) {
        box('pale', px, y + 0.45, pz, 1.2, 0.9, 0.84);
        box('brass', px, y + 1, pz, 1.37, 0.16, 1.11);
        for (let j = -1; j <= 1; j++) {
          tube('white', px + j * 0.33, y + 1.36, pz, 0.13, 0.61);
          part('spike', 'gGold', px + j * 0.33, y + 1.82, pz, 0.16, 0.35, 0.16);
        }
        fx.glow(px, y + 1.72, pz, 1.54, 1.36, 0xffad53, 0.45);
      } else if ([3, 4, 6].includes(chapter)) {
        tube('iron', px, y + h * 0.5, pz, 1.1, h);
        for (let n = 0; n < 5; n++) {
          tube(n % 2 ? 'brass' : light, px, y + h * (0.16 + 0.16 * n), pz, 1.21, 0.17);
        }
        for (const a of sides) tube('steel', px + a * 0.53, y + h * 0.5, pz + 0.31, 0.12, h);
      } else {
        box('coal', px, y + h * 0.5, pz, 1.45, h, 1.12);
        for (const a of sides) box(trim, px + a * 0.52, y + h * 0.5, pz, 0.12, h + 0.04, 1.18);
        box(i ? 'white' : 'rust', px, y + h * 0.52, pz, 1.47, 0.37, 1.135);
        box(light, px, y + h * 0.82, pz, 0.52, 0.087, 1.14);
        if (chapter === 5) {
          box('iron', px, y + h + 0.48, pz, 0.95, 0.96, 0.18);
          box('gCool', px, y + h + 0.51, pz, 0.78, 0.67, 0.19);
        }
      }
    }
    // Chapter-specific rooflines are visible in both directions.
    if (sacred) {
      for (const d of sides) {
        part('spike', 'ash', x + d * 3.93, base + roof + 2.85, z + half, 1.48, 5.65, 1.48);
        beam('stone', x + d * 4.29, base + roof + 0.55, z + half, x, base + roof + 3.9, z + half, 0.54, 1.02);
        arch.pennant(x + d * 3.49, base + roof + 0.39, z + half + 0.87, 2.55);
      }
      part('plane', 'glass', x, base + roof + 1.68, z + half - 0.19, 2.56, 2.56, 1);
      ring('brass', x, base + roof + 1.68, z + half - 0.22, 2.91, 5.65);
    } else if (chapter === 3 || chapter === 6) {
      tube('iron', x, base + roof + 0.93, z, 3.27, 1.55);
      tube(light, x, base + roof + 1.47, z, 3.46, 0.14);
      ring('steel', x, base + roof + 3.17, z, 4.58, 6.47, 0.51 * s, 0.31);
      beam(trim, x, base + roof + 1.47, z, x + s * 0.51, base + roof + 4.44, z + 1.11, 0.23);
    } else {
      for (const d of sides) {
        tube('rust', x + d * 1.69, base + roof + 1.17, z, 1.23, length - 0.48, 1.23, 0, PI / 2);
        for (let j = -1; j <= 1; j++)
          tube('brass', x + d * 1.69, base + roof + 1.17, z + j * half * 0.67, 1.49, 0.24, 1.49, 0, PI / 2);
      }
      if (chapter === 4) fx.fire(outer, base + roof, z, 0.85, true);
      if (chapter === 5) arch.pennant(inner - s * 0.46, base + roof + 0.92, z, 3.22, (-s * PI) / 2);
    }
  }
  // Alternating fragments of the old city walls interrupt the main avenue.
  // Either move round the broken corner, detour through a building or breach.
  const corners = [
    [
      [-2.5, -30, 7, 1.35],
      [3, -63, 7.1, 1.32],
    ],
    [
      [2.4, -38, 7.1, 2.4],
      [-3, -56, 7.6, 1.39],
    ],
    [
      [-2.6, -30, 8.3, 2.72],
      [2.5, -40, 8.6, 2.42],
      [-3.5, -58, 7.3, 1.7],
    ],
    [
      [2.5, -33, 7.3, 1.53],
      [-3.5, -62, 8.1, 1.18],
    ],
    [
      [-3.1, -32, 8.5, 3.1],
      [3.1, -40, 8.15, 2.51],
      [-2.6, -63, 7.9, 1.75],
    ],
    [
      [-3.4, -38, 8.3, 1.29],
      [3.3, -57, 8.14, 1.62],
      [2.1, -71, 6.58, 1.4],
    ],
    [
      [2.5, -36, 7.6, 1.69],
      [-2.7, -61, 8.1, 1.21],
    ],
  ][chapter];
  for (const [x, z, w, h] of corners) {
    const dir = Math.sign(x);
    rubble.module(x, z, w, 0.81, h, ground(x, z), sacred ? 1 : 0);
    const xx = x - dir * (w * 0.5 - 0.41);
    rubble.module(xx, z + 1.36, 0.82, 1.92, h * 0.79, ground(xx, z + 1.36), sacred ? 1 : 2);
  }
}

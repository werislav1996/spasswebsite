// The Aurelis IX processional way, chapels, transept, and the city.
const PI = Math.PI,
  sides = [-1, 1];
export function architecture(factory, rand) {
  const { box, beam, tube, part, local, ring } = factory;
  function pennant(x, y, z, h = 9, angle = 0) {
    local(x, y, z, angle, () => {
      const w = h * 0.34;
      part('hanging', 'flag', 0, 0, 0, w, h, w);
      box('gold', 0, h / 2, 0.01, w * 1.27, 0.11, 0.13);
      for (const s of sides) {
        part('lump', 'gold', s * w * 0.64, h / 2, 0.01, 0.28, 0.28, 0.28);
        beam('brass', 0, h * 0.59, -0.3, s * w * 0.53, h * 0.5, 0, 0.075);
      }
    });
  }
  function ogive(x, y, z, w, h, thick, depth, colour = 'pale') {
    for (const s of sides) {
      box(colour, x + s * w, y + h * 0.31, z, thick, h * 0.62, depth);
      const pts = [
        [1, 0.62],
        [0.87, 0.77],
        [0.58, 0.88],
        [0, 1],
      ];
      for (let i = 1; i < pts.length; i++) {
        const [u, v] = pts[i - 1],
          [a, b] = pts[i];
        beam(colour, x + s * w * u, y + h * v, z, x + s * w * a, y + h * b, z, thick, depth);
      }
    }
  }
  function lancet(x, y, z, w, h, warm = false) {
    box('night', x, y + h * 0.34, z, w * 0.95, h * 0.69, 0.27);
    box('night', x, y + h * 0.72, z, w * 0.65, h * 0.22, 0.24);
    ogive(x, y, z + 0.2, w * 0.5, h, w * 0.105, 0.43, 'ash');
    for (let j = -1; j <= 1; j++) {
      const high = h * (j === 0 ? 0.836 : 0.73);
      box(warm ? 'gHeat' : 'gGold', x + j * w * 0.243, y + high * 0.5, z + 0.154, w * 0.16, high, 0.084);
    }
    for (let j = 1; j <= 4; j++) box('soot', x, y + h * j * 0.157, z + 0.255, w * 0.8, 0.106, 0.091);
    box('stone', x, y, z + 0.18, w * 1.35, 0.42, 1.11);
  }
  function spire(x, z, h, w = 7) {
    box('basalt', x, h * 0.35, z, w, h * 0.7, w);
    for (const ax of sides)
      for (const az of sides) {
        const px = x + ax * w * 0.45,
          pz = z + az * w * 0.45;
        box('stone', px, h * 0.36, pz, w * 0.184, h * 0.72, w * 0.184);
        part('spike', 'ash', px, h * 0.78, pz, w * 0.21, h * 0.16, w * 0.21);
        box('brass', px, h * 0.67, pz, w * 0.22, h * 0.032, w * 0.22);
      }
    for (const f of [0.12, 0.39, 0.56, 0.68]) box('stone', x, h * f, z, w * 1.14, h * 0.019, w * 1.14);
    for (const s of sides) {
      box('night', x + s * w * 0.161, h * 0.49, z + w * 0.51, w * 0.175, h * 0.6, 0.11);
      box('gGold', x + s * w * 0.161, h * 0.595, z + w * 0.53, w * 0.061, h * 0.11, 0.11);
    }
    part('spike', 'coal', x, h * 0.85, z, w, h * 0.31, w);
    part('spike', 'gold', x, h * 1.026, z, w * 0.114, h * 0.128, w * 0.114);
    box('gold', x, h * 1.02, z, w * 0.27, 0.18, 0.23);
  }
  function cathedral(anim) {
    // An uninterrupted central sight line frames the warm nave.
    for (let i = 0; i < 14; i++) box(i % 3 ? 'ash' : 'stone', 0, i * 0.17, -105.5 - i * 0.34, 38, 0.34, 1.2);
    box('ash', 0, 16.1, -114, 44, 32.2, 6.5);
    for (const s of sides) {
      spire(16.7 * s, -110, 66, 9);
      spire(26 * s, -116, 47, 6);
      spire(9.6 * s, -109, 38, 3);
      for (let j = 0; j < 3; j++) {
        box('stone', s * (11.9 - j * 0.55), 16.5, -108 + j * 0.42, 0.34, 33, 0.52);
        part('spike', 'gold', s * (11.9 - j * 0.55), 34.4, -108 + j * 0.42, 0.5, 3, 0.5);
      }
      beam('stone', s * 13.2, 30, -109, 0, 42, -109, 1.55, 4.8);
      beam('brass', s * 13.2, 31, -107, 0, 43, -107, 0.24, 0.85);
      pennant(15.9 * s, 16.3, -104.4, 18);
      lancet(7.8 * s, 3.7, -110.1, 2.13, 11.2, true);
      lancet(8.1 * s, 18, -110.1, 1.92, 12.9);
      for (let i = 0; i < 11; i++) box('basalt', s * 5.25, 3.2 + i * 0.78, -109, 1.1, 0.74, 3.55);
    }
    for (let j = 0; j < 10; j++) box('ash', 0, 32.4 + j, -112, 22 - j * 2.16, 1.2, 5);
    box('night', 0, 7.49, -110.59, 9.7, 10.47, 0.2);
    for (const s of sides) {
      box('gGold', s * 3.31, 6.31, -110.37, 0.19, 7.29, 0.15);
      box('brass', s * 2.99, 6.31, -110.4, 0.25, 7.4, 0.17);
    }
    const grille = factory.assembly(0, 0, 0, () => {
      box('night', 0, 7.4, -109.74, 9.6, 10.1, 1.78);
      for (let j = 0; j < 13; j++) box('night', 0, 12 + j * 0.3, -109.74, 8.7 - j * 0.69, 0.45, 1.78);
    });
    for (let j = 0; j < 5; j++)
      ogive(
        0,
        2.1,
        -108.75 + j * 0.46,
        6.41 - j * 0.49,
        15.21 - j * 0.75,
        0.56,
        1.5,
        j === 1 ? 'gold' : j === 4 ? 'soot' : 'stone'
      );
    const seal = factory.assembly(0, 0, 0, () => {
      for (let i = -5; i <= 5; i++) box('brass', i * 0.715, 7.4, -108.6, 0.1, 9.7, 0.34);
      for (let i = 0; i < 4; i++) box('brass', 0, 3.4 + i * 2.66, -108.44, 8.26, 0.15, 0.25);
      part('plane', 'glass', 0, 24.55, -108.7, 12.7, 12.7, 1);
      for (const r of [13.3, 14.4]) ring('gold', 0, 24.55, -108.9, r, 12);
      ring('brass', 0, 7.6, -108, 4, 3);
      ring('gold', 0, 7.6, -108, 3.5, 2);
      box('gGold', 0, 7.56, -107.61, 0.19, 4.7, 0.22);
      box('gGold', 0, 8.1, -107.61, 2.53, 0.19, 0.22);
    });
    anim.push((t, dt, p) => {
      seal.position.y = grille.position.y = -Math.min(1, (p.travel || 0) * 1.4) * 14;
    });
    box('pale', 0, 43.5, -108, 0.85, 7.1, 1);
    box('pale', 0, 44.2, -108, 4.2, 0.85, 1);
  }
  function arcade(s, z) {
    local(22 * s, 0, z, (-s * PI) / 2, () => {
      box('basalt', 0, 10, -2.4, 18, 24, 5);
      box('stone', 0, 21.8, 0.1, 18, 0.54, 1);
      box('ash', 0, 4, 0.4, 18, 0.65, 2);
      for (const k of sides) {
        lancet(k * 3.8, 5, 0.36, 3.1, 13, k === s);
        box('ash', k * 8, 12.5, 1, 2, 25, 3.36);
        box('pale', k * 8, 1.8, 2.6, 2.2, 3.6, 1.2);
        part('spike', 'stone', k * 8, 27.4, 0.62, 2.64, 7, 2.64);
      }
      ogive(0, 3.9, 1.23, 7.9, 16.6, 0.62, 0.85);
      pennant(0, 10.8, 1.45, 9.9);
      for (let i = 0; i < 6; i++) box('stone', 0, 0.19 + 0.31 * i, 3.9 - i * 0.56, 15, 0.36, 1.4);
    });
  }
  function saint(s, z, broken = false) {
    local(18.1 * s, 0, z, -s * 0.82, () => {
      for (let i = 0; i < 4; i++)
        box(i % 2 ? 'pale' : 'ash', 0, 0.3 + i * 0.6, 0, 4.35 - 0.31 * i, 0.61, 4.35 - 0.31 * i);
      part('foot', 'stone', 0, 4.46, 0, 3.24, 4.3, 2.81);
      for (let i = -2; i <= 2; i++) beam('pale', i * 0.39, 6, 0.62, i * 0.51, 2.38, 1.25, 0.34, 0.55);
      part('lump', 'stone', 0, 6.92, 0, 3.12, 3.15, 2.46);
      for (const side of sides) {
        part('lump', 'pale', side * 1.52, 7.23, 0, 1.56, 1.48, 1.77);
        beam('pale', side * 1.53, 7.36, 0.1, side * 1.4, 5.8, 1.36, 0.83);
        beam('stone', side * 1.4, 5.87, 1.36, side * 0.29, 6.55, 1.84, 0.68);
        if (!broken || side === s) {
          for (let j = 0; j < 6; j++) {
            beam(
              'stone',
              side * 1.07,
              7.67 - j * 0.22,
              -0.97,
              side * (3.74 - j * 0.4),
              11.42 - j * 0.83,
              -1.73,
              0.55,
              0.32
            );
          }
        }
      }
      if (!broken) {
        part('lump', 'pale', 0, 8.72, 0.56, 1.85, 2.1, 1.99);
        box('soot', 0, 8.55, 1.36, 1.1, 0.31, 0.39);
        ring('brass', 0, 9.42, 0.16, 3.6, 3.3);
      }
      box('brass', 0, 5.96, 1.97, 2, 0.23, 0.29);
      part('spike', 'pale', 0, 4.26, 1.98, 0.64, 3.47, 0.38, 0, PI);
    });
  }
  function city(chapter) {
    const high = chapter === 6 || chapter === 3;
    for (let i = 0; i < 95; i++) {
      const a = i * 2.39996,
        r = 64 + rand() * 88;
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r - 53;
      if (Math.abs(x) < 30 && z > -125 && z < 15) continue;
      if (chapter === -1 && z < -33 && Math.abs(x) < Math.abs(z) * 0.39) continue;
      const base = high ? -82 : -22;
      const top = rand() ** 2 * (high ? 48 : 59) + (high ? -19 : 3);
      const w = 3 + rand() * 11;
      box(i % 2 ? 'basalt' : 'coal', x, (top + base) * 0.5, z, w, top - base, w);
      box('ash', x, top - 1.4, z, w * 1.14, 1.42, w * 1.14);
      box('night', x, top + 2, z, w * 0.61, 5, w * 0.68);
      if (i % 3) part('spike', 'iron', x, top + 6, z, w * 0.6, 14 + rand() * 10, w * 0.6);
      for (let j = -1; j <= 1; j++) {
        box('soot', x + w * j * 0.29, top - 8, z + w * 0.51, 0.87, 12, 0.53);
        box('gHeat', x + w * j * 0.29, top - 6, z + w * 0.52, 0.23, 4 + rand() * 6, 0.54);
      }
    }
  }
  return { city, saint, arcade, cathedral, spire, pennant, lancet, ogive };
}

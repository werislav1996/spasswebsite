import {
  T,
  box,
  part,
  group,
  cyl,
  orb,
  ring,
  paw,
  pi,
  ink,
  light,
  gold,
  bronze,
  jade,
  idol,
  paint,
  glow,
} from './art.js';
import { decorate, pillar, sign } from './scenery.js';
// Architecture above and behind collision faces. Locations share a measured
// grid but have different horizons, masonry, reliefs, vegetation and ceilings.
function frieze(r, w, h, c) {
  box(r, c, 0, h, 0, w, 0.76, 0.38, 'wall');
  for (const d of [-1, 1]) box(r, bronze, 0, h + d * 0.32, 0.22, w, 0.086, 0.125);
  for (let i = -Math.floor(w / 2.15); i <= Math.floor(w / 2.15); i++) {
    const x = i * 1.03;
    if (i % 3 === 0) paw(r, x, h, 0.241, 0.48, gold);
    else {
      box(r, gold, x, h, 0.216, 0.29, 0.29, 0.092).rotation.z = 0.785;
      box(r, ink, x, h, 0.28, 0.18, 0.18, 0.061).rotation.z = 0.785;
    }
  }
}
function rug(r, x, z, w, d, color) {
  box(r, color, x, 0.022, z, w, 0.041, d);
  for (const i of [-1, 1]) {
    box(r, 0xd19c59, x + i * (w * 0.5 - 0.13), 0.047, z, 0.039, 0.02, d - 0.15);
    box(r, 0xd19c59, x, 0.047, z + i * (d * 0.5 - 0.13), w - 0.15, 0.02, 0.039);
  }
}
function duskWindow(r, x, z, y, w, h) {
  box(r, 0x392d25, x, y, z, w + 0.38, h + 0.35, 0.19);
  box(r, 0xffcb74, x, y, z + 0.125, w, h, 0.08, 'glow');
  for (const a of [-1, 0, 1]) box(r, 0x553820, x + (a * w) / 3, y, z + 0.2, 0.082, h, 0.05);
  box(r, 0x553820, x, y, z + 0.2, w, 0.083, 0.06);
}
const foliage = [0x426b35, 0x30573b, 0x587945, 0x1c4a39];
function palm(r, x, y, z, size) {
  for (let j = 0; j < 11; j++) {
    const b = group(r, x, y, z);
    b.rotation.y = 2.36 * j;
    const leaf = part(
      b,
      'rock',
      foliage[j % 4],
      0,
      size * 0.38,
      size * 0.32,
      size * 0.18,
      size * 0.11,
      size * (0.93 + (j % 3) * 0.13)
    );
    leaf.rotation.x = 0.31 + 0.089 * j;
  }
}
function pennant(r, x, y, z, col) {
  box(r, col, x, y, z, 1.33, 3.55, 0.096);
  for (const j of [-1, 1]) box(r, gold, x + 0.55 * j, y, z + 0.06, 0.046, 3.55, 0.046);
  cyl(r, gold, x, y + 1.8, z, 0.11, 1.77, 0.11).rotation.z = pi / 2;
  ring(r, gold, x, y + 0.13, z + 0.081, 0.921);
  paw(r, x, y + 0.13, z + 0.117, 0.61, light);
}
export function landmarks(l, section, scene, c) {
  const id = l.id;
  if (!id) {
    const r = section(10);
    rug(r, 0, -8, 6.3, 12, 0x713629);
    rug(r, -3, -16, 5, 2.2, 0x305945);
    for (const j of [-1, 1]) {
      for (let i = 0; i < 3; i++) duskWindow(r, 14 * j + i * 3 - 3, -11.54, 2, 1.82, 2.39);
      for (const z of [2.4, 9.6, 21.5]) {
        pillar(r, 6.33 * j, 0, -z, 0.57, 0x946338);
        palm(r, 5.7 * j, 0, -z, 1);
      }
      for (let k = 0; k < 6; k++) box(r, 0x653722, 4.3 * j, 4.2, -2 - k * 4, 1.46, 0.32, 3.85);
      box(r, 0x432516, j * 6, 4.14, -12, 0.47, 0.38, 24);
    }
    for (let k = 0; k < 10; k++) {
      box(r, 0x703b29, 0, 4.34, -1 - k * 2.4, 14, 0.32, 0.3);
    }
    const garden = section(33);
    for (const x of [-13, -7, 12, 18])
      for (let j = 0; j < 8; j++) palm(garden, x, 0.045, -26 - j * 1.5, 0.79 + Math.sin(j) * 0.24);
    for (const a of [-1, 1]) box(garden, 0xd8ca9b, 4 + a * 7.13, 0.03, -32.28, 0.26, 0.09, 11.5);
    return;
  }
  for (let k = 0; k < 3; k++) {
    const q = l.locks[k],
      z = q.start ?? 23 * k,
      r = section(z + 11),
      end = q.end;
    for (const j of [-1, 1]) {
      const x = q.gx + j * 2.48;
      pillar(r, x, 0, -end + 0.33, 0.81, c);
      pennant(
        r,
        q.gx + 4.5 * j,
        4.89,
        -end + 0.62,
        [
          0, 0x79312a, 0x254566, 0x28533a, 0x1d4b68, 0x8e3623, 0x652033, 0x30304a, 0x58281f, 0x1a563a,
          0x20496a, 0x811e28, 0x41358c, 0x7e351e, 0x243750,
        ][id]
      );
    }
    const trim = group(r, 0, 0, -end + 0.54);
    frieze(trim, 29, 7.05, c);
    if (id === 1) {
      for (const j of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const x = j * (6.7 + 2.85 * i);
          duskWindow(r, x, -end + 0.53, 5, 1.81, 2.41);
        }
        for (let i = 0; i < 4; i++) {
          box(r, 0x4b2b1e, j * 7.3, 6.87, -z - 3 - i * 5.5, 14.61, 0.47, 0.48);
        }
        for (let i = 0; i < 4; i++) {
          const a = group(r, j * 14.49, 3.27, -z - i * 5.5 - 3);
          a.rotation.y = (-j * pi) / 2;
          decorate(a, 'shelf');
        }
        for (const f of [3, 18]) {
          palm(r, j * 12.9, 0.1, -z - f, 1.56);
        }
      }
      if (k === 0) {
        for (const j of [-1, 1]) {
          const x = j * 4.18;
          box(r, 0x683622, x, 0.08, -5, 0.69, 0.16, 0.69);
          cyl(r, bronze, x, 0.91, -5, 0.19, 1.7, 0.19);
          cyl(r, 0xffcd77, x, 1.95, -5, 0.55, 0.61, 0.55, 'glow');
          cyl(r, gold, x, 2.29, -5, 0.65, 0.08, 0.65, 'metal');
          glow(scene, x, 1.94, -5, 2, 0xffbb66, 0.43);
        }
      } else {
        for (let i = 0; i < 9; i++)
          for (let j of [-1, 1]) {
            const a = group(r, j * 13.93, 0.65, -z - 2 - 2.22 * i);
            a.rotation.z = pi / 2;
            cyl(a, 0x6c3b22, 0, 0, 0, 1.3, 1.7, 1.3);
            for (let b of [-0.6, 0.6]) cyl(a, 0x29312c, 0, b, 0, 1.34, 0.1, 1.34);
          }
      }
    }
    if (id === 2) {
      for (const j of [-1, 1]) {
        for (let a = 0; a < 10; a++) {
          const h = 4 + Math.sin(a + z) * 2;
          part(r, 'rock', a % 2 ? 0x92acbd : 0xa9c7da, 15.8 * j, h * 0.35, -z - a * 2.45, 3.7, h, 4.5);
          part(r, 'cone', 0xf1fcff, 15.8 * j, h * 0.76, -z - a * 2.45, 3.66, h * 0.48, 4.45);
        }
        for (let a = 0; a < 6; a++)
          part(
            r,
            'cone',
            0xc5eeff,
            (a * 2 + 1) * j,
            4.2 + Math.cos(a),
            -z - 7.9,
            0.5,
            2.16,
            0.48
          ).rotation.x = pi;
      }
    }
    if (id === 3) {
      for (const j of [-1, 1])
        for (let i = 0; i < 9; i++) {
          palm(r, j * (13.39 + 0.4 * Math.sin(i)), 0, -z - i * 2.4, 2.4);
          if (i % 2 === 0) decorate(group(r, j * 13, 1, -z - i * 2.4), 'tree', 1.21);
          decorate(group(r, j * (13 - i * 0.94), 5.1 + Math.sin(i), -end + 0.8), 'vine', 0.77);
        }
      idol(r, -4, 6.95, -end, 2.15, c);
    }
    if (id === 4 || id === 7) {
      for (const j of [-1, 1])
        for (let a = 0; a < 4; a++) {
          const x = j * (7.7 + a * 1.99);
          pillar(r, x, 3.2, -end + 0.35, 0.68, c);
          part(r, 'gem', a % 2 ? 0x4acbb8 : 0x91eff9, x, 7.83, -end + 0.5, 0.56, 1.57, 0.53, 'glow');
        }
    }
    if (id === 5) {
      for (const j of [-1, 1]) {
        for (let i = 0; i < 4; i++) part(r, 'rock', 0xdab074, j * 14.71, 0.24, -z - 3 - i * 5, 4.2, 1.1, 7.3);
        for (let i = 0; i < 3; i++) {
          const a = group(r, j * (12.5 - i * 3), 0, -end + 0.6);
          part(a, 'cone', 0xbc8d43, 0, 4.18, 0, 2.1, 8.4, 1.94);
          part(a, 'gem', light, 0, 8.22, 0, 0.54, 1.03, 0.55, 'metal');
        }
      }
    }
    if (id === 6) {
      for (const j of [-1, 1])
        for (const d of [3, 11, 19]) {
          decorate(group(r, j * 15.6, 3.6, -z - d), 'tower', 1.6, c);
          if (k === 1)
            for (let i = 0; i < 9; i++) cyl(r, 0x1b2123, j * 14.71, 2.67, -z - d + i * 0.4, 0.14, 5.34, 0.14);
        }
    }
    if (id === 8) {
      for (let i = 0; i < 4; i++) {
        const h = group(r, 0, 6, -z - 4 - i * 5);
        ring(h, gold, 0, 0, 0, 18);
        ring(h, bronze, 0, 0, 0, 19);
        for (let j = 0; j < 15; j++)
          part(h, 'gem', light, 8 * Math.sin(j * 0.42), 8 * Math.cos(j * 0.42), 0, 0.39, 0.39, 0.62, 'glow');
      }
    }
  }
  for (const b of l.walls)
    if (b.top === 2.65 && b.d === 3) {
      const r = section(b.z),
        x = b.x,
        z = -b.z + 1.53;
      const a = group(r, x, 0, z);
      frieze(a, b.w, 0.64, c);
      for (const j of [-1, 1])
        for (let u = 3; u < b.w / 2 - 1; u += 4) {
          const xx = x + j * u;
          if (l.climbs.some((v) => Math.abs(v.x - xx) < 1.1 && Math.abs(v.z + z) < 1)) continue;
          if (id === 2) part(r, 'rock', 0xbbdae9, xx, 1.28, z, 2.45, 2.59, 0.35);
          else if (id === 3) {
            palm(r, xx, 2.46, z, 1.6);
            decorate(group(r, xx, 0.21, z), 'vine', 0.31);
          } else {
            box(r, bronze, xx, 1.57, z, 0.083, 1.76, 0.1);
            part(r, 'gem', light, xx, 1.55, z + 0.01, 0.47, 0.6, 0.14, 'metal');
          }
        }
    }
}
export function horizon(id, sky) {
  if (![0, 2, 3, 5, 6].includes(id)) return sky;
  const t = paint('sky' + id, 1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, ['#447da3', '', '#2b699a', '#145555', '', '#bc6d3c', '#605478'][id]);
    g.addColorStop(0.56, '#fce4c2');
    g.addColorStop(1, '#b9caad');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let j = 0; j < 3; j++) {
      c.fillStyle = ['#a0b5b5', '#778c95', '#4c6c6d'][j];
      if (id === 5) c.fillStyle = ['#f9be76', '#edab69', '#d89b5f'][j];
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) {
        const a = (x * 2 * pi) / w;
        c.lineTo(
          x,
          253 +
            j * 24 -
            58 * Math.abs(Math.sin(a * 8 + j * 4) + 0.44 * Math.cos(a * 19 + j) + 0.2 * Math.cos(a * 39))
        );
      }
      c.lineTo(w, h);
      c.fill();
    }
  });
  t.mapping = T.EquirectangularReflectionMapping;
  return t;
}

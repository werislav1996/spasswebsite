// Vier prägende Orte des zweiten Bogens. Alle sichtbaren Baugruppen liegen auf
// den Rändern des Spielgrundrisses oder darüber. Spielkoordinaten bleiben +z Nord.
import { T, group, box, part, ring, cyl, orb, paw, gold, light, bronze, batch, pi, glow } from './art.js';
import { sign } from './scenery.js';
import { glyphs } from './expedition.js';

const timber = 0x77442d,
  oak = 0xa96a39,
  iron = 0x253e44,
  linen = 0xe2c699,
  clay = 0xa14a32,
  stone = 0x77614c,
  sand = 0xc89455,
  ochre = 0xb26a31,
  kelp = 0x235640,
  jade = 0x40957d;
const pt = (x, y, z) => new T.Vector3(x, y, -z);
const up = new T.Vector3(0, 1, 0);
function bar(r, c, a, b, w, h = w) {
  const from = pt(...a),
    to = pt(...b),
    centre = from.clone().lerp(to, 0.5),
    dir = to.sub(from);
  const m = box(r, c, centre.x, centre.y, centre.z, w, dir.length(), h);
  m.quaternion.setFromUnitVectors(up, dir.normalize());
  return m;
}
function tendril(r, points, start, end, color) {
  const line = new T.CatmullRomCurve3(points.map((p) => pt(...p)));
  const last = line.getPoint(0);
  for (let i = 1; i <= 15; i++) {
    const t = i / 15,
      next = line.getPoint(t);
    const width = (1 - t) * start + t * end,
      c = last.clone().lerp(next, 0.5),
      v = next.clone().sub(last);
    const link = cyl(r, color, c.x, c.y, c.z, width, v.length() + width * 0.24, width);
    link.quaternion.setFromUnitVectors(up, v.normalize());
    last.copy(next);
  }
}
function lantern(r, x, y, z, colour = 0xffc26a) {
  cyl(r, iron, x, y + 0.23, -z, 0.34, 0.11, 0.34);
  cyl(r, bronze, x, y - 0.26, -z, 0.32, 0.12, 0.32);
  cyl(r, colour, x, y, -z, 0.22, 0.46, 0.22, 'glow');
  for (const j of [-1, 1]) box(r, iron, x + 0.13 * j, y, -z, 0.036, 0.45, 0.06);
}
function truss(r, x, z, w, y, h, c = timber) {
  for (const j of [-1, 1]) {
    const u = x + (j * w) / 2;
    box(r, c, u, y + h / 2, -z, 0.4, h, 0.4);
    box(r, iron, u, y + 0.35, -z, 0.55, 0.7, 0.55);
    bar(r, c, [u, y + h * 0.69, z], [x + j * w * 0.26, y + h, z], 0.29);
  }
  box(r, c, x, y + h, -z, w + 0.87, 0.5, 0.52);
}
function pillared(r, x, y, z, h, s, c, cap = gold) {
  const b = group(r, x, y, -z);
  box(b, c, 0, 0.23, 0, 1.72 * s, 0.46, 1.72 * s, 'wall');
  part(b, 'taper', c, 0, h / 2, 0, 1.24 * s, h - 0.4, 1.24 * s, 'wall').rotation.x = pi;
  for (const t of [0.12, 0.16, 0.84, 0.94]) cyl(b, cap, 0, t * h, 0, 1.37 * s, 0.131, 1.37 * s);
  box(b, c, 0, h - 0.23, 0, 1.79 * s, 0.52, 1.79 * s);
}
function faceMedallion(r, x, y, z, s, colour, eyes) {
  const b = group(r, x, y, -z);
  b.scale.setScalar(s);
  part(b, 'rock', colour, 0, 0, 0, 3.8, 3.2, 1.9, 'wall');
  for (const j of [-1, 1]) {
    part(b, 'cone', colour, j * 1.14, 1.24, 0, 1.49, 1.9, 1.48, 'wall').rotation.z = -j * 0.25;
    part(b, 'gem', colour, j * 0.65, -0.28, 0.9, 1.73, 1.1, 0.64);
    orb(b, iron, j * 0.67, 0.44, 0.88, 0.86, 0.44, 0.21);
    part(b, 'gem', eyes, j * 0.67, 0.44, 1, 0.49, 0.26, 0.18, 'glow');
    box(b, colour, j * 0.73, 0.78, 0.89, 1.44, 0.34, 0.7).rotation.z = j * 0.21;
    for (const k of [-1, 0, 1])
      box(b, bronze, j * 1.01, -0.45 + 0.19 * k, 1.15, 1.08, 0.045, 0.044).rotation.z = j * k * 0.15;
  }
  part(b, 'gem', bronze, 0, -0.01, 1.27, 0.57, 0.46, 0.45);
}
function ravine(r, dynamic, updates, site) {
  const { x, z } = site;
  // Dasselbe gebrochene Motiv setzt sich auf beiden Seiten des Falls fort.
  const rock = [0x405c50, 0x5f7762, 0x526c62, 0x506958];
  for (let i = 0; i < 29; i++) {
    const a = i * 2.4,
      radius = 3 + (i % 5) * 0.68;
    const px = x + Math.cos(a) * radius,
      pz = z + 4 + Math.sin(a) * radius;
    const h = 8 + (i % 6) * 1.8;
    const m = part(r, 'rock', rock[i % 4], px, h * 0.32 - 7, -pz, 4 + (i % 3), h, 3.4 + (i % 4));
    m.rotation.z = 0.14 * Math.sin(a);
  }
  // Eine abgerutschte Fassade steht schräg in der Klamm. Der Wasserlauf trennt beide Reliefhälften.
  for (const j of [-1, 1]) {
    const p = group(r, x + j * 4.2, 1.4, -z - 4.1);
    p.rotation.z = -j * 0.134;
    for (let h = 0; h < 6; h++) box(p, rock[h % 4], 0, h * 1.32, 0, 4.6, 1.27, 2.87, 'wall');
    for (const h of [1.5, 6, 7.4]) box(p, 0x8e9868, 0, h, 0, 5.2, 0.31, 3.25, 'wall');
    for (let k = -1; k <= 1; k++) {
      box(p, 0x3e5344, k * 1.4, 5.28, 1.49, 0.86, 0.86, 0.21).rotation.z = pi / 4;
      paw(p, k * 1.4, 5.28, 1.64, 0.54, 0x9ca86e);
    }
  }
  faceMedallion(r, x + 3.1, 4.2, z + 0.85, 1.66, 0x819279, 0xeaac61);
  // Würgefeige mit hohlen Wurzeln. Der Sonnenweg bleibt frei.
  for (const j of [-1, 1]) {
    tendril(
      r,
      [
        [x + 3, 17, z + 3],
        [x + 2, 12, z + 4],
        [x + j * 4, 8.5, z + 3],
        [x + j * 6, 3, z + 2],
        [x + j * 7, -4, z + 1],
      ],
      1.6,
      0.64,
      0x574430
    );
    tendril(
      r,
      [
        [x + 2.6, 13, z + 3],
        [x + 1, 9.4, z + 1],
        [x + j * 5, 7.4, z],
        [x + j * 6.3, 0, z - 3],
      ],
      0.77,
      0.17,
      0x81603b
    );
    for (let i = 0; i < 5; i++) {
      const u = x + j * (2 + i * 0.8);
      tendril(
        r,
        [
          [u, 9, z + 3],
          [u + j * 0.41, 7, z + 1],
          [u, 0.4 + i * 0.64, z + 0.4],
        ],
        0.13,
        0.054,
        kelp
      );
    }
  }
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4;
    part(
      r,
      'rock',
      i % 2 ? kelp : 0x427448,
      x + 3 + Math.sin(a) * 3.83,
      15 + Math.cos(i) * 1.81,
      -z - 3 + Math.cos(a) * 4,
      6.6,
      4.1,
      6.9
    );
  }
  for (let i = 0; i < 65; i++) {
    const a = i * 2.4;
    part(
      r,
      'rock',
      i % 3 ? 0x598239 : 0x8b9e44,
      x + Math.sin(a) * 6.2,
      8.4 + Math.sin(i * 0.48) * 1.34,
      -z - 3 + Math.cos(a) * 1.85,
      1.84,
      0.64,
      1.76
    );
  }
  // Verwachsene Aussenjoche der Saatkammer und eine hohle Borke über Teds Durchlass.
  for (const j of [-1, 1]) pillared(r, -12 + j * 3.74, 0, 16.82, 4.84, 1, rock[0], 0x9ea36a);
  box(r, rock[2], -12, 4.9, -16.82, 8.6, 0.7, 2.2, 'wall');
  for (const x of [-14.2, -12, -9.8]) part(r, 'taper', clay, x, 0.65, -16.94, 1.12, 1.34, 1.19);
  for (const x of [19.18, 22.82]) {
    part(r, 'rock', 0x5b3e28, x, 1.54 + 5, -39.81, 2.31, 3.65, 1.11);
    for (const j of [-1, 1])
      tendril(
        r,
        [
          [x + j * 0.62, 8.51, 40.1],
          [x + j * 0.73, 7.61, 39.18],
          [x + j * 0.91, 5.03, 39.17],
        ],
        0.51,
        0.22,
        0x805634
      );
  }
  // Am Bruch der Fassade läuft ein zweiter, schmaler Schwall direkt zwischen die Wurzeln.
  for (let i = 0; i < 9; i++) {
    const u = x - 4.15 + i * 0.29,
      v = z - 2.41 + 0.29 * Math.cos(i * 0.84);
    const c = i % 3 === 1 ? 0xa7d6cf : 0x619a9b;
    bar(r, c, [u, 7.2 + Math.sin(i) * 0.1, v + 3.9], [u, 6.9, v + 0.47], 0.36, 0.32);
    bar(r, c, [u, 6.9, v + 0.47], [u + 0.08 * Math.sin(i), -7.45, v - 0.53], 0.32, 0.26);
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 2.08;
    const mist = glow(
      dynamic,
      x - 3 + Math.cos(a) * 1.2,
      -0.2,
      -z + 2.6 + Math.sin(a) * 1.61,
      3.8,
      0xcaf7dc,
      0.26
    );
    updates.push((s) => {
      mist.position.y = 0.72 * Math.sin(s.time * 1.35 + a);
    });
  }
}

// Glockenhafen. Eine Schwenkwinde verbindet das Pumpenhaus mit dem alten Packhaus.
function harbourCrane(r, dynamic, updates, { x, z }) {
  const p = x - 3.88;
  for (const j of [-1, 1]) {
    const footX = p + j * 2.46;
    bar(r, timber, [footX, -2, z + 4 * j], [p, 8.9, z], 0.58);
    bar(r, timber, [p, -3, z + 3 * j], [p, 7, z], 0.45);
  }
  cyl(r, iron, p, 4, -z, 1.17, 12, 1.17);
  for (const h of [0, 2.7, 6.7, 8.2, 10]) cyl(r, bronze, p, h, -z, 1.41, 0.27, 1.41);
  bar(r, oak, [x - 8, 7, z + 1], [x + 0.1, 7, z - 1], 0.61);
  for (const j of [-1, 1]) {
    bar(r, iron, [p, 9.8, z], [x - 4.08 + j * 3.97, 7.35, z - j], 0.095);
    bar(r, oak, [p, 4.81, z], [x - 4.08 + j * 3.23, 7, z - j * 0.8], 0.27);
  }
  box(r, stone, x - 8, 5.96, -z - 1, 1.8, 1.98, 1.8, 'wall');
  ring(r, bronze, x, 6.88, -z + 1, 1.09);
  const cable = cyl(dynamic, iron, x, 4, -z + 1, 0.068, 6, 0.068);
  const hook = group(dynamic, x, 0, -z + 1);
  ring(hook, gold, 0, 0, 0, 0.7);
  for (const j of [-1, 1]) bar(hook, timber, [0, 0, 0], [j * 0.61, -0.75, 0], 0.061);
  box(hook, oak, 0, -0.75, 0, 1.52, 0.15, 1.21);
  batch(hook);
  const spool = group(dynamic, p, 3.24, -z + 0.81);
  cyl(spool, timber, 0, 0, 0, 1.49, 0.56, 1.49).rotation.x = pi / 2;
  ring(spool, bronze, 0, 0, 0.38, 1.67);
  for (let i = 0; i < 4; i++) box(spool, iron, 0, 0, 0.44, 0.06, 1.51, 0.075).rotation.z = (i * pi) / 4;
  batch(spool);
  updates.push((s) => {
    const a = s.locks[1];
    const t = a.done ? 1 : a.dial / 3;
    hook.position.y = s.locks[2].key ? 5.7 : 5.7 - 4.82 * t;
    cable.position.y = (6.86 + hook.position.y) * 0.5;
    cable.scale.y = 6.86 - hook.position.y;
    spool.rotation.z = t * 4.83;
  });
}
function harbour(r, dynamic, updates, { x, z }) {
  for (const j of [-1, 1]) {
    // Erhaltene Kaikante mit Pegellatten. Die untere Reihe wird erst bei Ebbe sichtbar.
    for (let k = 0; k < 5; k++) {
      const v = 13 + k * 4.1;
      box(r, iron, j * 10.16, -1.23, -v, 0.47, 5.22, 0.63);
      for (let u = 0; u < 14; u++)
        box(r, u % 4 ? linen : ochre, j * 9.891, 0.15 - u * 0.247, -v, 0.081, 0.092, u % 4 ? 0.22 : 0.5);
    }
    for (let h = 0; h < 3; h++) box(r, timber, j * 10.29, -3 + h * 1.43, -21, 0.53, 0.59, 18.32);
    for (const u of [12, 17.23, 23, 29.83]) {
      cyl(r, oak, j * 10.08, -0.56, -u, 0.48, 6.62, 0.48);
      for (const y of [0.64, 0.76, 2.52]) cyl(r, iron, 10.08 * j, y, -u, 0.56, 0.113, 0.56);
    }
    truss(r, 0.05, 13.4 + j * 1.45, 17.46, -2, 9.2);
    bar(r, oak, [-8.71, 7.36, 13.4 + j * 1.45], [0.05, 9.7, 13.4 + j * 1.45], 0.24);
    bar(r, oak, [8.78, 7.36, 13.4 + j * 1.45], [0.05, 9.7, 13.4 + j * 1.45], 0.24);
  }
  for (const u of [-0.6, 0.6]) {
    cyl(r, timber, u, 6.6, -13.45, 0.067, 2.05, 0.067);
    ring(r, gold, u, 5.69, -13.45, 0.25);
  }
  part(r, 'taper', bronze, 0, 6.37, -13.4, 1.22, 1.5, 1.22, 'metal').rotation.x = pi;
  cyl(r, gold, 0, 5.68, -13.4, 1.32, 0.12, 1.32);
  orb(r, light, 0, 5.52, -13.4, 0.31);
  // Pumpenwerk aus gebranntem Ziegel, Messingrohren und einem grossen Druckrad.
  for (const dz of [-6.24, 6.23]) {
    truss(r, x + 0.97, z + dz, 16.2, 0, 6.4);
    if (dz > 0)
      for (const j of [-1, 1])
        box(r, j < 0 ? 0x257378 : 0x2e6965, x + 1 + j * 4.22, 7.88, -z, 9.1, 0.29, 13.35, 'wall').rotation.z =
          -0.312 * j;
  }
  for (const dx of [-7.12, 8.99]) {
    for (const j of [-1, 1]) {
      box(r, clay, x + dx, 2.87, -z - j * 4.49, 0.45, 5.77, 3.2, 'wall');
      lantern(r, x + dx * 0.94, 3.24, z + j * 3.23);
    }
  }
  box(r, 0xa15a3d, x + 0.93, 3.09, -z - 6.28, 15.83, 6.18, 0.5, 'wall');
  for (const j of [-1, 1]) {
    bar(r, bronze, [5 + j * 1.6, -3.54, 28.88], [5 + j * 1.6, -3.54, 42.41], 0.48);
    cyl(r, bronze, 4.7 + j * 3.14, 2.74, -z - 5.79, 0.48, 5.83, 0.48);
    for (let k = 0; k < 6; k++) cyl(r, iron, 4.7 + j * 3.14, 0.38 + k * 0.98, -z - 5.79, 0.66, 0.078, 0.66);
  }
  const pump = group(dynamic, x + 1.7, 3.18, -z - 5.5);
  ring(pump, bronze, 0, 0, 0, 5.2);
  for (let j = 0; j < 17; j++) {
    const a = (j * pi * 2) / 17;
    box(pump, oak, Math.cos(a) * 2.48, Math.sin(a) * 2.48, 0.02, 0.56, 0.29, 0.56).rotation.z = a;
    bar(pump, iron, [0, 0, -0.08], [Math.cos(a) * 2.31, Math.sin(a) * 2.31, -0.08], 0.116);
  }
  cyl(pump, bronze, 0, 0, 0.09, 1.2, 0.69, 1.2, 'metal').rotation.x = pi / 2;
  batch(pump);
  updates.push((s) => {
    pump.rotation.z = s.locks[1].done ? -s.time * 0.63 : -s.locks[1].dial * 0.37;
  });
  // Die Laterne über dem Wellenbrecher ist aus dem Trockendock zu sehen.
  for (const [u, v, h] of [
    [-10.75, 31.2, 9],
    [29.7, 62.5, 15],
    [-29.5, 16, 7],
  ]) {
    for (let j = 0; j < 5; j++)
      cyl(r, j % 2 ? clay : linen, u, ((j + 0.5) * h) / 5 - 1, -v, 4 - j * 0.31, h / 5, 4 - j * 0.31, 'wall');
    cyl(r, iron, u, h - 0.87, -v, 3.84, 0.38, 3.84);
    cyl(r, 0xffd990, u, h + 0.27, -v, 2.3, 2.05, 2.3, 'glow');
    for (let j = 0; j < 9; j++) {
      const a = (j * 2 * pi) / 9;
      cyl(r, iron, u + 1.24 * Math.sin(a), h + 0.15, -v + 1.24 * Math.cos(a), 0.095, 2.23, 0.095);
    }
    part(r, 'cone', clay, u, h + 2.2, -v, 3.75, 2.25, 3.75);
    glow(dynamic, u, h + 0.23, -v, 6.8, 0xffd68c, 0.45);
  }
}
function flotilla(r, dynamic, updates, { x, z }) {
  // Ankerpunkte ausserhalb der beiden Leitern und des Sprungwegs über die Pontons.
  for (const j of [-1, 1]) {
    const u = x + j * 11.44,
      v = z + j * 2.4;
    const boat = group(dynamic, u, 0, -v);
    boat.rotation.y = j * 0.43;
    for (let k = -4; k <= 4; k++) {
      const w = 3.94 - k * k * 0.206;
      box(boat, timber, 0, 0.1 + 0.03 * k * k, k * 1.03, w, 1.29, 1.06);
      box(boat, oak, 0, 0.81 + 0.03 * k * k, k * 1.03, w + 0.1, 0.2, 1.06);
      if (Math.abs(k) < 3) box(boat, bronze, 0, 1.06, k * 1.03, w * 0.9, 0.12, 0.25);
    }
    cyl(boat, timber, 0, 4.03, 0, 0.24, 8.43, 0.24);
    for (const t of [-1, 1]) bar(boat, iron, [0, 8, 0], [0, 1.39, t * 4.05], 0.056);
    for (let k = 0; k < 12; k++) {
      const w = 3.91 - k * 0.278;
      box(
        boat,
        k % 4 === 1 ? (j > 0 ? clay : jade) : linen,
        0.37 + Math.sin(k * 0.27) * 0.45,
        2.6 + k * 0.444,
        -w / 2,
        0.085,
        0.45,
        w
      );
    }
    batch(boat);
    updates.push((s) => {
      boat.position.y = -4.57 + 0.07 * Math.min(1, (s.surge || 0) / 12) + Math.sin(s.time * 1.17 + j) * 0.088;
      boat.rotation.z = j * 0.11 + Math.sin(s.time * 0.81 + j) * 0.052;
    });
  }
}

function mill(r, dynamic, updates, { x, z, y }) {
  // Die Windseite überragt den Mahlgang. Das Rad dreht erst, wenn das Bronzerad sitzt.
  const v = z + 5.4;
  for (let i = 0; i < 8; i++) {
    const w = 9.3 - i * 0.57;
    cyl(r, i % 3 === 1 ? ochre : sand, x, y + 0.66 + i * 1.38, -v - 3.9, w, 1.42, w, 'wall');
    cyl(r, stone, x, y + 1.35 + i * 1.38, -v - 3.9, w + 0.25, 0.19, w + 0.25);
  }
  for (const j of [-1, 1]) {
    cyl(r, stone, x + j * 5.15, y + 3.37, -v, 0.76, 6.74, 0.76);
    bar(r, timber, [x + j * 5.15, y + 6.38, v], [x, y + 7.82, v], 0.53);
    for (let k = 0; k < 3; k++) box(r, timber, x + j * 5.15, y + 0.93 + k * 2.25, -v, 1, 0.32, 1);
  }
  part(r, 'cone', iron, x, y + 12.69, -v - 3.9, 6.14, 3.78, 6.14);
  const axle = group(dynamic, x, y + 7.18, -v + 0.87);
  for (let k = 0; k < 6; k++) {
    const sail = group(axle);
    sail.rotation.z = (k * pi) / 3;
    box(sail, timber, 0.42, 3.28, 0, 0.19, 6.7, 0.25);
    for (let n = 0; n < 9; n++) {
      const w = 0.73 + n * 0.105;
      box(sail, n % 4 === 1 ? ochre : linen, 0.42 - w / 2, 2.39 + n * 0.462, -0.06, w, 0.44, 0.104);
    }
    bar(sail, timber, [0.45, 2.22, 0], [-0.29, 2.22, 0], 0.106);
    bar(sail, timber, [-0.29, 2.22, 0], [-1.19, 6.35, 0], 0.099);
  }
  ring(axle, gold, 0, 0, 0.18, 3.9);
  cyl(axle, bronze, 0, 0, -1.75, 1.73, 5.58, 1.73, 'metal').rotation.x = pi / 2;
  orb(axle, gold, 0, 0, 1.06, 1.01);
  batch(axle);
  updates.push((s) => {
    axle.rotation.z = s.locks[0].done ? -s.time * 0.35 : -s.locks[0].dial * 0.11;
  });
  // Mühlstein und Vorräte in der östlichen Mehlkammer.
  for (const [u, h] of [
    [17, 1.1],
    [21.5, 1.34],
    [23.8, 0.84],
  ]) {
    cyl(r, sand, u, y + h * 0.5, -16.61, 1.28, h, 1.28, 'wall');
    orb(r, linen, u, y + h, -16.61, 1.37, 0.62, 1.37);
    ring(r, bronze, u, y + h, -16.61, 1.38, true);
  }
  for (const j of [-1, 1]) {
    box(r, ochre, 20 + j * 4, y + 2.2, -15.25, 0.48, 4.4, 3.91, 'wall');
    box(r, ochre, 20 + j * 4, y + 2.2, -7.26, 0.48, 4.4, 3.59, 'wall');
  }
  box(r, stone, 20, y + 4.56, -11.48, 8.69, 0.42, 12.4, 'wall');
}
function granaries(r, dynamic, updates, { x, z }) {
  // Trichter, Stützen und Überlaufkanäle vermitteln die Höhenfolge von der Mühle zur Abfüllung.
  for (const [u, v, h, rad] of [
    [x - 6, z - 1, 18, 4.2],
    [x + 3, z, 14, 3.7],
    [x - 15, z + 4, 11, 4.3],
  ]) {
    for (let j = 0; j < 8; j++) {
      const t = (j * pi) / 4;
      const px = u + Math.sin(t) * rad,
        pz = v + Math.cos(t) * rad;
      box(r, stone, px, 3, -pz, 0.53, 17, 0.53);
      box(r, ochre, px, h - 0.69, -pz, 0.54, 1.59, 0.54);
    }
    part(r, 'cone', bronze, u, 3, -v, rad * 2.04, 7.1, rad * 2.04).rotation.x = pi;
    cyl(r, sand, u, (6.45 + h) / 2, -v, rad * 2, h - 6.45, rad * 2, 'wall');
    for (let j = 0; j <= 5; j++) {
      cyl(r, j % 2 ? ochre : stone, u, 6.6 + (j * (h - 6.6)) / 5, -v, rad * 2 + 0.29, 0.23, rad * 2 + 0.29);
    }
    part(r, 'cone', ochre, u, h + 1.61, -v, rad * 2.18, 3.25, rad * 2.18);
    bar(r, timber, [u, 0, v], [9, -1.8, 25], 0.43);
    bar(r, timber, [0, 21, 23], [u, h + 2.2, v], 0.63);
  }
  // Schutzbögen markieren die Ausweichnischen abseits der Steinrinne.
  for (const t of [17.2, 23.2, 31.5, 37.95]) {
    truss(r, -27, t, t < 25 ? 10.45 : 6.62, 4.6, 6.3, stone);
    for (let j = 0; j < 3; j++) box(r, ochre, -27, 11.4 + j * 0.35, -t, 5 - j, 0.37, 0.91);
    lantern(r, -29.37, 8.78, t);
  }
}
function hopper(r, dynamic, updates, { x, z }) {
  const v = z + 6.78;
  for (const j of [-1, 1]) {
    pillared(r, x + j * 4.51, 0, v, 9.1, 1.28, stone, ochre);
    bar(r, timber, [x + j * 4.48, 4.84, v], [x, 10.15, v], 0.42);
  }
  part(r, 'cone', ochre, x, 6, -v, 7.23, 6.73, 7.23, 'wall').rotation.x = pi;
  cyl(r, bronze, x, 9.39, -v, 7.41, 0.41, 7.41);
  cyl(r, sand, x, 10.43, -v, 7.12, 1.9, 7.12, 'wall');
  box(r, timber, x, 9.6, -v, 10.39, 0.41, 0.78);
  const stream = group(dynamic, x, 0, -v);
  for (let j = 0; j < 46; j++)
    part(
      stream,
      'gem',
      j % 3 ? gold : linen,
      Math.cos(j) * 0.23,
      Math.sin(j * 3.1) * 1.29 + 1.38,
      Math.sin(j) * 0.23,
      0.16,
      0.24,
      0.16
    );
  batch(stream);
  updates.push((s) => {
    stream.visible = s.locks[2].done;
    stream.position.y = -0.43 * ((s.time * 3) % 1);
  });
  for (let j = 0; j < 3; j++) {
    const cx = 8.43 + 1.23 * j;
    for (const u of [-1, 1]) box(r, oak, cx, 0.79, -(22.18 + u * 0.69), 0.99, 1.53, 0.12);
    box(r, stone, cx, 0.24, -22.18, 1.07, 0.31, 1.44);
    orb(r, sand, cx, 0.98, -22.18, 1, 1.04, 1.35);
  }
}

function procession(r, dynamic, updates, { x, z }, l) {
  const basalt = 0x343841,
    violet = 0x64525c;
  const flame = (x, y, z) => {
    cyl(r, bronze, x, y + 0.65, -z, 0.19, 1.37, 0.19);
    part(r, 'taper', bronze, x, y + 1.27, -z, 0.81, 0.41, 0.81);
    part(r, 'gem', 0xffbe5e, x, y + 1.74, -z, 0.41, 0.93, 0.41, 'glow');
    glow(dynamic, x, y + 1.74, -z, 2.47, 0xffa053, 0.72);
  };
  // Zwei eigene Prozessionswege. Die Westseite trägt Königsinsignien,
  // gegenüber begleiten Zeilen aus kleinen Tonsiegeln den Weg ins Archiv.
  for (const j of [-1, 1]) {
    const u = x + j * 23;
    for (let k = 0; k < 8; k++) {
      const v = z - 23 + k * 4;
      box(r, basalt, u + j * 5.15, 3, -v, 0.5, 6, 4, 'wall');
      pillared(r, u + j * 4.87, 0, v - 2, 6, 0.65, violet, bronze);
      if (k % 2 === 0) flame(u + j * 4.52, 0, v);
      const inset = group(r, u + j * 4.83, 3.32, -v);
      inset.rotation.y = (-j * pi) / 2;
      box(inset, violet, 0, 0, 0, 3.49, 4.13, 0.16, 'wall');
      if (j < 0) {
        for (let k = 0; k < 5; k++) {
          const h = k % 2 ? 0.8 : 1.35;
          part(inset, 'gem', gold, (k - 2) * 0.51, 0.45, 0.14, 0.55, h, 0.19);
        }
        box(inset, bronze, 0, -0.24, 0.14, 2.45, 0.31, 0.083);
        paw(inset, 0, -0.89, 0.19, 0.77, light);
      } else {
        for (let n = 0; n < 4; n++)
          for (let m = 0; m < 5; m++) {
            const t = (k + n * 3 + m * 7) % 5;
            part(
              inset,
              t === 3 ? 'gem' : 'box',
              t ? 0xb89766 : jade,
              0.58 * (m - 2),
              0.76 * (n - 1.5),
              0.14,
              0.32,
              0.43,
              0.11
            ).rotation.z = 0.21 * t;
          }
      }
    }
    for (const v of [4, 14]) {
      pillared(r, x + j * 7.7, 0, v, 6.03, 0.9, basalt);
      lantern(r, j * 7, 3.4, v);
    }
    for (let k = 0; k < 5; k++) {
      const v = z - 2 + k * 3.16;
      pillared(r, x + j * 7.83, 3, v, 6, 0.82, violet);
      box(r, basalt, x + j * 7.84, 7, -v, 0.44, 4.4, 3.12, 'wall');
    }
    for (let k = 0; k < 5; k++) {
      const v = z + 13.04 + k * 2.47;
      const y = 3 * (1 - k / 5) - 0.32;
      pillared(r, x + j * 3.88, y, v, 5.3, 0.58, basalt);
      if (k % 2 === 0) flame(x + j * 3.17, y, v);
      box(r, basalt, x + j * 3.9, y + 2.29, -v, 0.4, 5.14, 2.53, 'wall');
    }
    for (const v of [54, 58, 63.5]) pillared(r, j * 9.77, 0, v, 6, 0.82, basalt);
    box(r, violet, j * 10.16, 2.8, -59, 0.38, 6, 10, 'wall');
  }
  for (let k = 0; k < 5; k++)
    box(r, violet, x, 7.98 - 0.6 * k, -z - 13.05 - k * 2.47, 8.14, 0.44, 2.61, 'wall');
  // Die Zeichen am Sturz verwenden dieselbe Codierung wie das Relief.
  const n = l.locks[2].n;
  const plaque = sign([n, (n + 2) % 4, (n + 1) % 4].map((i) => glyphs[i]).join('    •    '), 6.41);
  plaque.position.set(x, 4.65, -z - 33.33);
  dynamic.add(plaque);
  for (const j of [-1, 1]) {
    box(r, basalt, x + 6.95 * j, 2.86, -z - 34, 6.46, 5.71, 0.64, 'wall');
    faceMedallion(r, x + 6.67 * j, 3.23, z + 33.68, 0.86, stone, 0x8ee8e4);
  }
}
function crypt(r, dynamic, updates, { x, z }) {
  // Ruhiger, niedriger Grabraum mit einer vergoldeten Ahnenscheibe in der Nordwand.
  for (let k = 0; k < 5; k++) {
    const v = z - 5.41 + k * 2.75;
    for (const j of [-1, 1]) {
      pillared(r, x + j * 7.41, 0, v, 5.95, 0.69, 0x303947);
      if (k % 2 === 0) lantern(r, x + j * 6.97, 2.72, v, 0xeeb264);
    }
  }
  const b = group(r, x, 2.89, -z - 6.31);
  cyl(b, iron, 0, 0, 0.14, 5.64, 0.37, 5.64).rotation.x = pi / 2;
  for (const w of [3.57, 4.88, 5.72]) ring(b, w === 4.88 ? jade : gold, 0, 0, 0.32, w);
  for (let i = 0; i < 36; i++) {
    const a = (i * pi) / 18;
    box(b, i % 3 ? bronze : gold, 2 * Math.sin(a), 2 * Math.cos(a), 0.38, 0.095, 0.51, 0.083).rotation.z = -a;
  }
  // Unter dem Oberlicht liegt das Testament. Ein freier seitlicher Blick bleibt auf Teds Karton.
  for (const [c, w] of [
    [bronze, 7.34],
    [gold, 6.85],
  ]) {
    const inlay = ring(r, c, x, 0.018, -z, w, true);
    inlay.scale.z = 0.25;
  }
  for (let n = 0; n < 12; n++) {
    const a = (n * pi) / 6;
    box(r, bronze, x + 3.11 * Math.sin(a), 0.038, -z + 3.11 * Math.cos(a), 0.12, 0.022, 0.45).rotation.y = a;
  }
  ring(r, gold, x, 5.61, -z, 5.45, true);
  cyl(r, 0xffda91, x, 5.68, -z, 4.69, 0.075, 4.69, 'glow');
  for (let j = 0; j < 7; j++)
    bar(r, iron, [-2.19 + j * 0.73, 5.58, z - 2.07], [-2.19 + j * 0.73, 5.58, z + 2.07], 0.062);
  const shaft = new T.MeshBasicMaterial({
    color: 0xffdda3,
    transparent: true,
    opacity: 0.055,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  for (let j = 0; j < 4; j++)
    part(dynamic, 'taper', shaft, x, 2.74, -z, 4.21 - j * 0.73, 5.66, 4.21 - j * 0.73).rotation.z = 0.087;
  const lamp = new T.PointLight(0xffc579, 28, 9);
  lamp.position.set(x, 4.75, -z);
  dynamic.add(lamp);
  const halo = glow(dynamic, x, 2.71, -z - 5.63, 5.2, 0xffc579, 0.29);
  updates.push((s) => {
    halo.material.opacity = s.locks[2].done ? 0.47 + 0.04 * Math.sin(s.time) : 0.095;
  });
}

const builders = {
  ravine,
  crane: harbourCrane,
  port: harbour,
  boats: flotilla,
  mill,
  silos: granaries,
  hopper,
  procession,
  crypt,
};
export function shrineArt(root, l) {
  const r = group(root),
    updates = [];
  for (const site of l.sites) builders[site.type]?.(r, root, updates, site, l);
  batch(r);
  return (g) => {
    for (const fn of updates) fn(g.s);
  };
}

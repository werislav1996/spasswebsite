// Each raised district has an outer stair and a sloping route around the
// higher side. The same function drives floor vertices, contacts and sight.
const levels = [
  [1, 1.8, 1.35, 1.45, 1.05], // landing bays
  [-1, 2.4, 1.8, 1.45, 0.8], // chapel and cloister
  [-1, 1.5, 2.1, 0.75, 1.3], // broken avenue
  [-1, 2.1, 1.2, 1.65, 0.7], // anchor houses
  [1, 1.8, 2.1, 0.9, 1.5], // turbine halls
  [1, 1.5, 1.8, 1.2, 1.4], // command posts
  [-1, 2.4, 2.1, 1.8, 1.75], // relay stations
];
const names = [
  ['Frachtterminal', 'Sanitätsstation'],
  ['Seitenkapelle', 'Kreuzgang'],
  ['Zollhalle', 'Fahrzeugdepot'],
  ['Ankerhaus', 'Stellwerk'],
  ['Turbinenraum', 'Druckkammer'],
  ['Feldleitstelle', 'Artilleriebunker'],
  ['Induktionshalle', 'Relaiskammer'],
];
export function rooms(chapter) {
  const data = levels[chapter];
  return data
    ? names[chapter].map((name, i) => ({
        x: data[0] * (i ? -11 : 11),
        z: i ? -60 : -35,
        name,
        half: i ? 4.5 : 6.5,
      }))
    : [];
}
const clamp = (x) => Math.max(0, Math.min(1, x));
export function ground(chapter, x, z) {
  const l = levels[chapter];
  if (!l || z >= -23 || z <= -69) return 0;
  const second = z < -50;
  const d = -z,
    side = l[0] * (second ? -1 : 1);
  const f = second
    ? clamp(Math.min((d - 51) / 4, (69 - d) / 4))
    : clamp(Math.min((d - 23) / 5, (47 - d) / 5));
  const edge = clamp((side * x + 3) / 9);
  const stairs = Math.round(f * (second ? 8 : 10)) / (second ? 8 : 10);
  const top = l[second ? 2 : 1],
    low = l[second ? 4 : 3];
  return low * f + (top * stairs - low * f) * edge;
}

export function terraceDeck(floor, chapter, forge, width, T) {
  if (chapter < 0) return;
  const positions = [],
    uv = [];
  const breaks = [-width / 2, -16, -6, -3, 3, 6, 16, width / 2];
  const plateaux = [-9, 23, 28, 42, 47, 51, 55, 65, 69, 107];
  const row = (d, end, y0 = d, y1 = end) => {
    const strip = (x, off) => [x, d, ground(chapter, x, -off)];
    for (let i = 0; i < breaks.length - 1; i++) {
      const x0 = breaks[i],
        x1 = breaks[i + 1];
      const a = strip(x0, y0),
        b = strip(x1, y0),
        c = strip(x1, y1),
        e = strip(x0, y1);
      c[1] = e[1] = end;
      for (const p of [a, b, c, a, c, e]) {
        positions.push(...p);
        const riserUV = d === end ? p[2] : 0;
        uv.push(0.5 + p[0] / width, (p[1] + 9 + riserUV) / 116);
      }
    }
  };
  // The two vertices on each riser have the same horizontal coordinate.
  // Use the height a fraction of a millimetre to either side of the edge.
  for (let i = 1; i < plateaux.length; i++) {
    const low = plateaux[i - 1],
      high = plateaux[i];
    const flight = [1, 3, 5, 7].includes(i - 1);
    let from = low;
    if (flight)
      for (let d = low + 0.25; d < high; d += 0.5) {
        row(from, d, from + 0.0001, d - 0.0001);
        row(d, d, d - 0.0001, d + 0.0001);
        from = d;
      }
    row(from, high, from + 0.0001, high);
  }
  const geo = new T.BufferGeometry();
  // Mesh has a -90° X rotation inherited from the floor.
  for (let i = 1; i < positions.length; i += 3) positions[i] -= 49;
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  floor.geometry.dispose();
  floor.geometry = geo;
  floor.material.side = T.DoubleSide;
  for (const [a, b] of [
    [23, 28],
    [42, 47],
    [51, 55],
    [65, 69],
  ]) {
    const side = levels[chapter][0] * (a > 50 ? -1 : 1);
    for (let d = a + 0.25; d < b; d += 0.5) {
      const h = Math.max(ground(chapter, side * 11, -d - 0.001), ground(chapter, side * 11, -d + 0.001));
      forge.box(chapter === 1 ? 'gold' : 'steel', side * 11, h + 0.009, -d, 10, 0.024, 0.089);
      for (const x of [6.21, 15.45]) forge.box('gGold', side * x, h + 0.036, -d, 0.41, 0.055, 0.081);
    }
  }
}

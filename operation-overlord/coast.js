// Metres, X east and -Z inland. Shared by the height field, collision, map and squad.
export const coastalPosts = [-31, -11, 19, 39];
export const craters = [
  // X, Z, radius, depth. The two deep bowls interrupt the inland firing lanes.
  [-11, -34, 4.5, 1.36],
  [8, -53, 4.6, 1.39],
  [-19, -76, 4.2, 1.11],
  [20, -26, 3.6, 1.02],
  [32, -60, 3.3, 0.96],
  [-33, -27, 3.4, 1.04],
  [-44, -62, 4.8, 1.31],
  [46, -42, 4.1, 1.26],
  [-21, -11, 3.8, 0.72],
  [32, -12, 3.6, 0.59],
  [1, -65, 2.7, 0.91],
  [-34, -128, 4.2, 1.02],
  [14, -137, 3.2, 0.93],
  [-9, -158, 3.2, 0.83],
];
export const approaches = [
  [[-6, -18], [-11, -34], [-13, -51], [-8, -70], [-3, -89]],
  [[7, -18], [12, -35], [8, -53], [14, -70], [10, -89]],
];
// Local bins keep terrain lookups independent of the total number of shell holes.
const cells = new Map();
for (const crater of craters) {
  const [x, z, r] = crater;
  for (let i = Math.floor((x - r) / 8); i <= Math.floor((x + r) / 8); i++)
    for (let j = Math.floor((z - r) / 8); j <= Math.floor((z + r) / 8); j++) {
      const id = i + j * 128;
      if (!cells.has(id)) cells.set(id, []);
      cells.get(id).push(crater);
    }
}
function ease(t) {
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
}
export function beachRelief(x, z, base) {
  if (z > -6 || z < -163) return 0;
  if (z <= -94 && z >= -146) {
    // Level gun platforms with sloping aprons. Keep the sunken approach at x=4 open.
    const post = x < -21 ? -31 : x < 4 ? -11 : x < 29 ? 19 : 39;
    const factor = ease((12.7 - Math.abs(x - post)) / 6.7) *
      ease((-z - 94) / 16.5) * ease((z + 146) / 27);
    if (factor > 0) return factor * ((post === -11 ? 9.9 : post === 19 ? 10.4 : 11.6) - base);
  }
  const nearby = cells.get(Math.floor(x / 8) + Math.floor(z / 8) * 128);
  if (nearby) for (const [u, v, r, depth] of nearby) {
    const d2 = ((x - u) ** 2 + (z - v) ** 2) / (r * r);
    if (d2 >= 1) continue;
    const d = Math.sqrt(d2);
    return -depth * (1 - ease(d / 0.78)) + 0.23 * (1 - ease(Math.abs(d - 0.78) / 0.22));
  }
  return 0;
}

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const inside = (o, x, z, r = 0) => Math.abs(o.x - x) < o.w / 2 + r && Math.abs(o.z - z) < o.d / 2 + r;
// Four-metre buckets keep camera rays and Ted's search local. Cache references, never heights.
export function indexTerrain(l) {
  const cells = (l.cells = new Map());
  for (const b of l.walls) {
    const r = b.type === 'block' ? 4 : 0.6;
    for (let x = Math.floor((b.x - b.w / 2 - r) / 4); x <= Math.floor((b.x + b.w / 2 + r) / 4); x++)
      for (let z = Math.floor((b.z - b.d / 2 - r) / 4); z <= Math.floor((b.z + b.d / 2 + r) / 4); z++) {
        const key = x + z * 128;
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(b);
      }
  }
}
function local(l, x, z, r) {
  return !l.cells || r > 0.6 ? l.walls : l.cells.get(Math.floor(x / 4) + 128 * Math.floor(z / 4)) || [];
}
// The drawing and collision tests evaluate the same plane at the contact point.
export function elevation(b, x, z) {
  if (!b.slope) return b.top;
  const { axis, from, to } = b.slope;
  const t = clamp(0.5 + (axis === 'x' ? (x - b.x) / b.w : (z - b.z) / b.d), 0, 1);
  return from + (to - from) * t;
}
export function floor(l, x, z, y, r = 0.21) {
  let best = null;
  for (const b of local(l, x, z, r))
    if (!b.disabled && inside(b, x, z, r)) {
      const top = elevation(b, x, z);
      if (top <= y + 0.035 && (!best || top > best.top)) best = b.slope ? { ...b, top } : b;
    }
  return best;
}
export function blocked(l, x, z, y, h = 1.78, r = 0.32) {
  return local(l, x, z, r).some(
    (b) => !b.disabled && b.base < y + h && inside(b, x, z, r) && elevation(b, x, z) > y + 0.035
  );
}

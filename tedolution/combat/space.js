export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const centre = (u, f = 0.56) => ({ x: u.x, y: (u.y || 0) + u.height * f, z: u.z });

// Slab intersection. Direction is normalised, so the returned parameter is a distance.
function slab(o, d, lo, hi) {
  if (Math.abs(d) < 1e-8) return o < lo || o > hi ? [Infinity, -Infinity] : [-Infinity, Infinity];
  return d > 0 ? [(lo - o) / d, (hi - o) / d] : [(hi - o) / d, (lo - o) / d];
}

export function cylinder(o, d, u, pad = 0) {
  const x = o.x - u.x,
    z = o.z - u.z,
    a = d.x * d.x + d.z * d.z,
    b = x * d.x + z * d.z;
  const c = x * x + z * z - (u.radius + pad) ** 2;
  const disc = b * b - a * c;
  if (disc < 0) return Infinity;
  const [lo, hi] = slab(o.y, d.y, u.y - pad, u.y + u.height + pad);
  if (a < 1e-9) return c <= 0 && hi >= 0 ? Math.max(0, lo) : Infinity;
  const sq = Math.sqrt(disc),
    near = Math.max(0, lo, (-b - sq) / a);
  return near <= Math.min(hi, (-b + sq) / a) ? near : Infinity;
}

export function createSpace(obstacles, ground = null) {
  // Parallel rows let the narrow phase skip architecture in distant sectors.
  const bands = new Map();
  const band = (z) => Math.floor(z / 7);
  function replace(next) {
    if (next !== obstacles) obstacles.splice(0, obstacles.length, ...next);
    bands.clear();
    for (const b of obstacles)
      for (let n = band(b.z - b.d / 2); n <= band(b.z + b.d / 2); n++) {
        if (!bands.has(n)) bands.set(n, []);
        bands.get(n).push(b);
      }
  }
  replace(obstacles);

  // Pathfinding tests the horizontal footprint and follows the walkable
  // height profile. Shots also intersect risers and the lintels overhead.
  function wall(o, d, length, r = 0, walk = false) {
    let t = length;
    const end = o.z + d.z * length,
      hi = band(Math.max(o.z, end) + r);
    for (let n = band(Math.min(o.z, end) - r); n <= hi; n++)
      for (const box of bands.get(n) || []) {
        if (!box.h || box.destroyed || (walk && box.overhead)) continue;
        const base = box.base || 0;
        if (
          !walk &&
          (Math.min(o.y, o.y + d.y * length) > base + box.h + r ||
            Math.max(o.y, o.y + d.y * length) < base - r)
        )
          continue;
        const [a, b] = slab(o.x, d.x, box.x - box.w / 2 - r, box.x + box.w / 2 + r);
        if (a >= t || b < 0) continue;
        const [c, e] = slab(o.z, d.z, box.z - box.d / 2 - r, box.z + box.d / 2 + r);
        if (c >= t || e < 0) continue;
        const [f, g] = walk ? [0, length] : slab(o.y, d.y, base - r, base + box.h + r);
        const near = Math.max(0, a, c, f);
        if (near <= Math.min(b, e, g)) t = Math.min(t, near);
      }
    if (ground && !walk && Math.min(o.y, o.y + d.y * t) <= 2.5 + r) {
      const inside = (at) => o.y + d.y * at < ground(o.x + d.x * at, o.z + d.z * at) + r - 0.002;
      if (inside(0)) return 0;
      for (let u = 0; u < t; u += 0.37) {
        let high = Math.min(t, u + 0.37);
        if (!inside(high)) continue;
        let low = u;
        for (let j = 0; j < 7; j++) {
          const mid = (high + low) * 0.5;
          if (inside(mid)) high = mid;
          else low = mid;
        }
        return high;
      }
    }
    return t;
  }

  function clear(a, b, r = 0, walk = false) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      dz = b.z - a.z,
      len = Math.hypot(dx, dy, dz);
    return len < 0.001 || wall(a, { x: dx / len, y: dy / len, z: dz / len }, len, r, walk) >= len - 0.001;
  }

  function contact(x, z, r, y = 0) {
    for (let i = band(z - r); i <= band(z + r); i++)
      for (const b of bands.get(i) || []) {
        if (
          !b.destroyed &&
          !b.overhead &&
          b.h > 0 &&
          (b.base || 0) + b.h > y + 0.025 &&
          Math.abs(x - b.x) < r + b.w / 2 &&
          Math.abs(z - b.z) < r + b.d / 2
        )
          return b;
      }
    return null;
  }
  function place(u, x, z) {
    const r = u.radius;
    u.x = clamp(x, -16 + r, 16 - r);
    u.z = clamp(z, -104 + r, 6 - r);
    if (!contact(u.x, u.z, r, 0)) return;
    for (let i = 1; i <= 50; i++)
      for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 8;
        const nx = clamp(x + Math.cos(a) * i * 0.35, -16 + r, 16 - r);
        const nz = clamp(z + Math.sin(a) * i * 0.35, -104 + r, 6 - r);
        if (!contact(nx, nz, r, 0)) {
          u.x = nx;
          u.z = nz;
          return;
        }
      }
  }

  function move(u, dx, dz) {
    const r = u.radius;
    // Substeps also cover thin barriers during rolls and charging attacks.
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.22));
    for (let i = 0; i < n; i++) {
      const nx = clamp(u.x + dx / n, -16 + r, 16 - r),
        nz = clamp(u.z + dz / n, -104 + r, 6 - r);
      if (!contact(nx, u.z, r, u.y)) u.x = nx;
      if (!contact(u.x, nz, r, u.y)) u.z = nz;
    }
  }

  // Local A* over metre squares, shared by the squad and attackers. A new trail is
  // requested only when a straight sweep fails and the previous route has expired.
  function route(u, b) {
    const floor = { x: u.x, z: u.z, y: 0.04 };
    const dest = { x: clamp(b.x, -15, 15), z: clamp(b.z, -103, 5), y: 0.04 };
    if (clear(floor, dest, u.radius - 0.01, true)) return dest;
    const start = { x: Math.round(u.x), z: Math.round(u.z), g: 0, f: 0 };
    const open = [start],
      best = new Map(),
      r = u.radius + 0.015;
    let nearest = start,
      close = distance(start, dest);
    for (let n = 0; open.length && n < 330; n++) {
      let idx = 0;
      for (let i = 1; i < open.length; i++) if (open[i].f < open[idx].f) idx = i;
      const p = open[idx];
      open[idx] = open[open.length - 1];
      open.pop();
      const d = distance(p, dest);
      if (d < close) {
        nearest = p;
        close = d;
      }
      if (d < 1) break;
      for (const [dx, dz] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]) {
        const x = p.x + dx,
          z = p.z + dz,
          key = x * 256 + z;
        if (
          x < -16 + r ||
          x > 16 - r ||
          z < -104 + r ||
          z > 6 - r ||
          best.get(key) <= p.g + 1 ||
          contact(x, z, r, 0)
        )
          continue;
        best.set(key, p.g + 1);
        open.push({ x, z, g: p.g + 1, f: p.g + 1 + Math.abs(x - dest.x) + Math.abs(z - dest.z), prev: p });
      }
    }
    if (nearest === start) return dest;
    while (
      nearest.prev !== start &&
      !clear(floor, { x: nearest.x, z: nearest.z, y: 0.04 }, u.radius - 0.01, true)
    )
      nearest = nearest.prev;
    return { x: nearest.x, z: nearest.z };
  }
  return { obstacles, wall, clear, route, contact, place, move, replace };
}

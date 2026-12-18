import { centre, clamp, cylinder } from './space.js';

// The collision hull, not a graphics bone, owns the contact. Hitscan calls
// provide the exact trace. Sweeps and pressure waves enter the same hull on
// the line from their own origin to the centre of the affected unit.
export function direction(a, b) {
  const x = b.x - a.x,
    y = b.y - a.y,
    z = b.z - a.z;
  const length = Math.hypot(x, y, z);
  return length > 1e-8 ? { x: x / length, y: y / length, z: z / length } : { x: 0, y: 1, z: 0 };
}
export const along = (p, d, t) => ({ x: p.x + d.x * t, y: p.y + d.y * t, z: p.z + d.z * t });

export function entry(v, from, d = direction(from, centre(v))) {
  const t = cylinder(from, d, v);
  return Number.isFinite(t) ? along(from, d, t) : centre(v);
}

export function contact(v, source, power, opt, plates, shield) {
  const from = opt.origin || centre(source);
  const d = opt.direction || direction(from, centre(v));
  const point = opt.point || entry(v, from, d);
  const height = clamp((point.y - v.y) / v.height, 0, 1);
  const x = point.x - v.x,
    z = point.z - v.z;
  const side = clamp((Math.cos(v.yaw) * x - Math.sin(v.yaw) * z) / v.radius, -1, 1);
  const r = Math.hypot(x, z);
  const cap = height < 0.001 ? -1 : height > 0.999 ? 1 : 0;
  const nx = cap ? 0 : r > 0.001 ? x / r : -d.x;
  const ny = cap || (r > 0.001 ? 0 : -d.y);
  const nz = cap ? 0 : r > 0.001 ? z / r : -d.z;
  const armor = plates > 0 && !opt.critical && !v.weak;
  const broken = plates > 0 && v.armor <= 1e-6;
  const material = shield
    ? 'shield'
    : v.weak && v.spec?.boss
      ? 'core'
      : v.team === 'vesper'
        ? armor
          ? 'chitin'
          : 'flesh'
        : armor || v.team === 'iron' || v.spec?.boss || v.team === 'ted'
          ? 'metal'
          : 'flesh';
  const force = clamp(
    ((Math.sqrt(power / 52) + (broken ? 0.29 : 0)) * (shield ? 0.5 : armor ? 0.74 : 1)) /
      Math.sqrt(Math.max(0.6, v.radius)),
    0.12,
    1.5
  );
  return {
    ...point,
    dx: d.x,
    dy: d.y,
    dz: d.z,
    nx,
    ny,
    nz,
    force,
    material,
    side,
    height,
    weapon: opt.weapon,
    broken,
    critical: !!opt.critical,
    melee: !!opt.melee,
    blast: !!opt.blast,
    origin: opt.blast ? { x: from.x, y: from.y, z: from.z } : null,
    serial: v.hitCount + 1,
    duration: clamp(0.14 + 0.24 * force, 0.15, 0.55),
  };
}

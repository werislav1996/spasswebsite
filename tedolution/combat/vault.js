import { slab } from './space.js';

const duration = 0.67;
const reach = 6.7 * duration;
const ease = (t) => t * t * (3 - 2 * t);

// Same expanded footprint as space.contact. Only the chosen obstacle may pass
// beneath Ted. Check the whole column for a second wall and overhead beams.
function sample(s, a, phase) {
  const { entry, exit, rise, drop, distance, edge } = a;
  let travel, y;
  if (phase < rise) {
    const t = phase / rise;
    travel = entry * t;
    y = a.startY + (edge + 0.08 - a.startY) * ease(t);
  } else if (phase < drop) {
    const t = (phase - rise) / (drop - rise);
    travel = entry + (exit - entry) * t;
    y = edge + 0.08 + 0.12 * Math.sin(Math.PI * t);
  } else {
    const t = (phase - drop) / (1 - drop);
    travel = exit + (distance - exit) * t;
    y = edge + 0.08 + (a.endY - edge - 0.08) * ease(t);
  }
  const x = a.startX + a.dirX * travel,
    z = a.startZ + a.dirZ * travel;
  const floor = s.ground(x, z),
    p = s.player,
    r = p.radius;
  if (Math.abs(x) > 16 - r || z < -104 + r || z > 6 - r || y < floor - 0.025) return null;
  const passage = { cover: a.cover, head: Math.max(y, floor) + p.height };
  if (a.retreat) {
    // If a new wall already overlaps the capsule, allow only retreat out
    // of that overlap. Once clear, it is solid in both directions again.
    passage.leaving = s.space.contact(p.x, p.z, r, s.ground(p.x, p.z), false, passage);
  }
  if (s.space.contact(x, z, r, floor, false, passage)) return null;
  return { x, y: Math.max(floor, y), z };
}

export function planVault(s, cover, dirX, dirZ) {
  const { x, z, y, radius } = s.player;
  const edge = (cover.base || 0) + cover.h;
  if (cover.h > 1.32 || edge - y > 1.32 + 1e-6) return null;
  const w = cover.w / 2 + radius,
    d = cover.d / 2 + radius;
  const [left, right] = slab(x, dirX, cover.x - w, cover.x + w);
  const [near, far] = slab(z, dirZ, cover.z - d, cover.z + d);
  const entry = Math.max(left, near),
    exit = Math.min(right, far);
  if (entry < 0 || exit <= entry || exit > reach) return null;

  // Reserve time for the hands and knees. A longer oblique crossing can
  // borrow from both ends, never exceeding 6.7 m/s on any of the three legs.
  const across = (exit - entry) / reach;
  const rise = Math.max(entry / reach, Math.min(0.2, (1 - across) / 2));
  const drop = Math.max(0.8, rise + across);
  if (rise < 0.1 || drop > 0.9) return null;
  const distance = exit + Math.min(0.75, reach * (1 - drop));
  const endY = s.ground(x + dirX * distance, z + dirZ * distance);
  const a = {
    cover,
    dirX,
    dirZ,
    startX: x,
    startZ: z,
    startY: y,
    endY,
    edge,
    entry,
    exit,
    rise,
    drop,
    distance,
  };
  // At most 7 cm between samples, including the exact landing point.
  for (let i = 0; i <= 66; i++) if (!sample(s, a, i / 66)) return null;
  return a;
}

function canLand(s) {
  const p = s.player,
    floor = s.ground(p.x, p.z);
  return !s.space.contact(p.x, p.z, p.radius, floor, false, { head: floor + p.height });
}

function land(s) {
  const p = s.player;
  p.lift = p.vault = 0;
  p.vaultPlan = null;
  p.landing = 0.16;
  s.event('land', p, { y: p.y, material: 'stone' });
}

export function advanceVault(s, dt) {
  const p = s.player,
    a = p.vaultPlan;
  // Once the support breaks, or if the runout closes after clearance,
  // settle vertically. Never search sideways for a spawn point.
  const broken = a.cover.destroyed || !a.cover.h || !s.space.obstacles.includes(a.cover);
  if (a.settle || (!a.retreat && (broken || !sample(s, a, 1)))) {
    if (canLand(s)) a.settle ??= { lift: p.lift, age: 0 };
    else {
      a.retreat = true;
      a.settle = null;
    }
  }
  if (a.settle) {
    a.settle.age += dt;
    const t = Math.min(1, a.settle.age / 0.16);
    p.lift = a.settle.lift * (1 - ease(t));
    if (t === 1) land(s);
    return;
  }
  const next = Math.max(0, Math.min(1, p.vault + (a.retreat ? -dt : dt) / duration));
  const point = sample(s, a, next);
  if (!point) {
    // A changed corridor can force us back along the already cleared path.
    if (canLand(s)) {
      a.settle = { lift: p.lift, age: 0 };
    } else a.retreat = true;
    return;
  }
  p.x = point.x;
  p.z = point.z;
  p.y = point.y;
  const brace = a.rise * 0.6;
  const contact = p.vault < brace && next >= brace;
  p.vault = next;
  if (contact)
    s.event('vaultContact', p, { y: a.edge, material: a.cover.metal ? 'metal' : 'stone', force: 0.48 });
  if (next === 1 || next === 0) land(s);
}

import { blocked, clamp, floor } from './terrain.js';

export const mix = (a, b, t) => a + (b - a) * t;
export function ease(t, a = 0, b = 1) {
  const x = clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
}
export const facing = (h) => h.axis === 'x' ? h.sign * Math.PI / 2 : h.sign === 1 ? 0 : Math.PI;
export const right = (h) => (h.axis === 'z' ? 1 : -1) * h.sign;
export const lateral = (h) => h.axis === 'x' ? 'z' : 'x';
const handAt = (h, at) => h.min == null ? at : clamp(at, h.min - 0.21, h.max + 0.21);

// All anchors are scalar coordinates on the actual edge in simulation space.
// The root bounds already reserve 28 cm at either end. Leave 7 cm for the glove.
export function grips(h, p) {
  const x = p[lateral(h)];
  h.hands = [1, -1].map(side => ({ at: handAt(h, x + right(h) * side * 0.232), lift: 0 }));
  h.support = 0;
  h.dir = h.sway = h.swing = 0;
}

export function shuffle(h, p, distance, dt) {
  const dir = Math.sign(distance);
  if (!dir) {
    h.sway *= Math.exp(-22 * dt);
    for (const hand of h.hands) hand.lift = Math.max(0, hand.lift - dt * 0.15);
    return;
  }
  // One contact lasts ~0.1 s at 2.15 m/s. The other glove lands half a
  // stride ahead of its shoulder and becomes the new weight-bearing hand.
  const span = 0.215;
  if (!h.dir) h.support = dir === right(h) ? 1 : 0;
  const free = 1 - h.support, hand = h.hands[free];
  // Retrace the unfinished reach on reversal. Discarding its progress on
  // every brief counter-input can leave the loaded hand metres behind.
  let travel = Math.abs(distance);
  if (h.move && dir !== h.dir && travel >= h.move.distance) {
    travel -= h.move.distance;
    hand.at = h.move.from;
    h.move = null;
  }
  if (!h.move) {
    h.dir = dir;
    const start = p[h.along] - dir * travel;
    const goal = start + (free ? -1 : 1) * right(h) * 0.232 + dir * span * 1.5;
    h.move = { from: hand.at, to: handAt(h, goal), distance: 0 };
  }
  const move = h.move;
  move.distance += dir === h.dir ? travel : -travel;
  const u = Math.min(move.distance / span, 1);
  hand.at = mix(move.from, move.to, ease(u));
  hand.lift = 0.009 * Math.sin(Math.PI * u);
  h.sway = mix(h.sway, (h.support ? 1 : -1) * 0.045, 1 - Math.exp(-20 * dt));
  if (u >= 1 - 1e-8) {
    hand.lift = 0;
    h.support = free;
    h.move = null;
  }
  p.step += distance * right(h) * Math.PI / span;
}

function surface(l, p, h, offset) {
  const at = h.edge + h.sign * offset;
  return floor(l, h.axis === 'x' ? at : p.x, h.axis === 'z' ? at : p.z, h.top, 0);
}
export function carries(g, h) {
  return !(h.fragile != null && g.s.fallen[h.fragile] > 1.55) &&
    Math.abs((surface(g.level, g.s.p, h, 0.06)?.top ?? -Infinity) - h.top) < 0.05;
}

// Height, inward offset and forward lean of the pelvis, measured from the lip.
// Both travel directions and the camera use the same course. Tangents blend
// through the key poses instead of coming to a stop at every load transfer.
const course = [
  [0, -0.94, -0.33, 0.10],
  [0.2, -0.63, -0.35, 0.14],
  [0.29, -0.435, -0.36, 0.31],
  [0.4, -0.17, -0.43, 0.88],
  [0.51, 0.14, -0.435, 1.1],
  [0.59, 0.27, -0.237, 1.22],
  [0.65, 0.31, -0.194, 1.26],
  [0.72, 0.345, -0.102, 1.31],
  [0.81, 0.55, 0.09, 1.04],
  [0.93, 0.755, 0.422, 0.51],
  [1, 0.905, 0.55, 0],
];
export function pelvis(u) {
  let i = 1;
  while (i < course.length - 1 && u > course[i][0]) i++;
  const a = course[i - 1], b = course[i], left = course[i - 2], right = course[i + 1];
  const span = b[0] - a[0], t = clamp((u - a[0]) / span, 0, 1);
  function interpolate(k) {
    const start = left ? span * (b[k] - left[k]) / (b[0] - left[0]) : 0;
    const end = right ? span * (right[k] - a[k]) / (right[0] - a[0]) : 0;
    return mix(a[k], b[k], ease(t)) + t * (1 - t) * ((1 - t) * start - t * end);
  }
  const z = interpolate(2);
  // Stand up before the face can overshoot the available landing.
  const bend = Math.min(interpolate(3), Math.asin(Math.min(1, (0.74 - z) / 0.747)));
  return { y: interpolate(1), z, bend };
}

export function progress(m) {
  return m.down ? 1 - m.t : mix(m.start, 1, m.t);
}

function path(m, u) {
  const { h } = m;
  const lift = ease(u, m.start, 0.61);
  const at = mix(m.at, m.end, ease(u, 0.61, 1));
  const y = mix(m.y, h.top, lift);
  const pose = pelvis(u);
  pose.z += ((m.end - h.edge) * h.sign - 0.55) * ease(u, 0.72, 1);
  return { at, y, pose };
}

function heading(m, u) {
  if (!m.down) return facing(m.h);
  const a = facing(m.h) - m.yaw;
  return m.yaw + Math.atan2(Math.sin(a), Math.cos(a)) * ease(1 - u, 0, 0.255);
}

function clear(l, p, m, u) {
  const { h } = m, { at, y, pose } = path(m, u);
  const x = h.axis === 'x' ? at : p.x, z = h.axis === 'z' ? at : p.z;
  const height = h.top - y + pose.y + 0.75 * Math.cos(pose.bend) + 0.22;
  if (blocked(l, x, z, y, Math.max(0.44, height), 0.30)) return false;
  // Check the leaning head as well as the lower capsule. It crosses the lip
  // long before the feet and needs clearance beneath overhangs.
  const forward = (h.edge - at) * h.sign + pose.z + 0.747 * Math.sin(pose.bend);
  const yaw = heading(m, u);
  return !blocked(l, x + Math.sin(yaw) * forward, z + Math.cos(yaw) * forward,
    y + height - 0.42, 0.42, 0.18);
}

function sweep(l, p, m, from, to) {
  const n = Math.max(1, Math.ceil(Math.abs(to - from) * 120));
  for (let j = 1; j <= n; j++) if (!clear(l, p, m, mix(from, to, j / n))) return false;
  return true;
}

function exitFree(l, p, m) {
  const h = m.h;
  return !blocked(l, h.axis === 'x' ? m.end : p.x, h.axis === 'z' ? m.end : p.z, h.top) &&
    Math.abs((surface(l, p, h, (m.end - h.edge) * h.sign)?.top ?? -Infinity) - h.top) < 0.05;
}

export function transfer(g, h, down = false) {
  const p = g.s.p;
  const m = {
    h, down, t: 0, yaw: p.yaw, climb: p.climb,
    at: down ? h.edge - h.sign * 0.35 : p[h.axis],
    end: down ? p[h.axis] : h.edge + h.sign * 0.55,
    y: down ? h.top - 1.9 : p.y,
    // A ladder, wall or rope finishes just under the lip.
    start: h.along ? 0 : 0.40,
  };
  if (!carries(g, h) || (!down && !exitFree(g.level, p, m)) ||
      !sweep(g.level, p, m, down ? 1 : m.start, down ? 0 : 1)) {
    g.say(down ? 'Hier ist kein Platz zum Absenken.' : 'Hier ist kein Platz zum Hochziehen.');
    return false;
  }
  if (!h.hands) grips(h, p);
  p.pull = m;
  p.hang = p.climb = null;
  p.action = 0;
  return true;
}

export function release(p, wait = 0.55) {
  p.hang = p.pull = p.climb = null;
  p.wait = wait;
  p.vy = -1;
  p.action = 0;
  p.ground = false;
  return 'fall';
}

export function transferStep(g, dt) {
  const { p } = g.s, { level: l } = g, m = p.pull, { h } = m;
  const old = progress(m);
  if (!m.down && !m.returning && !exitFree(l, p, m)) m.returning = true;
  const rate = m.down ? 1 / 0.9 : 1.65;
  m.t = clamp(m.t + dt * rate * (m.returning ? -1 : 1), 0, 1);
  const u = progress(m);
  if (!sweep(l, p, m, old, u)) {
    if (m.returning || !clear(l, p, m, old)) return release(p);
    m.returning = true;
    m.t = clamp(m.t - dt * rate, 0, 1);
    return 'pullup';
  }
  const { at, y } = path(m, u);
  p[h.axis] = at;
  p.y = y;
  if (m.down) p.yaw = heading(m, u);
  if (m.returning ? m.t > 0 : m.t < 1 - 1e-8) return 'pullup';
  p.pull = null;
  if (m.down !== !!m.returning) {
    if (m.climb) {
      p.climb = m.climb;
      return p.climb.type;
    }
    if (!h.along) return release(p);
    p.hang = h;
    p.yaw = facing(h);
    return 'hang';
  }
  p.ground = true;
  p.wait = 0.25;
  return 'idle';
}

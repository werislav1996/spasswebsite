import { distance, inside, floor, blocked } from './terrain.js';
import { solve, callTed } from './puzzles.js';

const point = ({ x, y, z }) => ({ x, y, z });
const groundTypes = new Set(['gate', 'wall', 'lintel', 'roof', 'statue', 'block', 'break']);
const near = (a, b) => distance(a, b) < 0.15 && Math.abs(a.y - b.y) < 0.18;
function safe(l, x, z, top) {
  const b = floor(l, x, z, top, 0.02);
  if (!b || groundTypes.has(b.type) || blocked(l, x, z, b.top, 0.55, 0.18)) return;
  if (l.pools.some((w) => inside(w, x, z) && w.y > b.top + 0.17)) return;
  return { x, z, y: b.top };
}
function hazard(l, p) {
  return l.traps.some(
    (h) => (h.active || h.warn) && Math.hypot(p.x - h.x - (h.offset || 0), p.z - h.z - (h.dz || 0)) < 1.65
  );
}
// Sample the actual arc, including the landing. Never step up a wall by sampling its roof.
function segment(l, a, b, jump, cautious) {
  const d = distance(a, b),
    n = Math.ceil(d / (jump ? 0.13 : 0.095));
  for (let j = 1; j <= n; j++) {
    const t = j / n,
      x = a.x + (b.x - a.x) * t,
      z = a.z + (b.z - a.z) * t;
    const y = a.y + (b.y - a.y) * t + (jump ? Math.sin(t * Math.PI) * 0.95 : 0);
    if (blocked(l, x, z, y, 0.55, jump ? 0.18 : 0.208) || (cautious && hazard(l, { x, z }))) return false;
    if (!jump && Math.abs((floor(l, x, z, y, 0.04)?.top ?? -100) - y) > 0.1) return false;
  }
  return true;
}
const dirs = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
// Bounded A* on metre centres. Full collision checks also apply to diagonals and gap crossings.
export function path(l, start, end, cautious = true) {
  if (Math.abs(start.y - end.y) < 0.05 && segment(l, start, end, false, cautious)) return [point(end)];
  const pending = [{ ...point(start), cost: 0, score: 0 }],
    best = new Map();
  for (let budget = 0; pending.length && budget < 460; budget++) {
    let j = 0;
    for (let k = 1; k < pending.length; k++) if (pending[k].score < pending[j].score) j = k;
    const a = pending[j];
    pending[j] = pending.at(-1);
    pending.pop();
    if (best.get(a.key) < a.cost) continue;
    if (distance(a, end) < 1.6 && Math.abs(a.y - end.y) < 0.05 && segment(l, a, end, false, cautious)) {
      const result = [point(end)];
      for (let u = a; u.parent; u = u.parent) result.push({ ...point(u), jump: u.jump });
      return result.reverse();
    }
    for (const [dx, dz] of dirs) {
      for (let stride = 1; stride <= 3; stride++) {
        if (stride > 1 && dx && dz) break;
        const x = Math.round(a.x) + dx * stride,
          z = Math.round(a.z) + dz * stride;
        const b = safe(l, x, z, a.y + 1.22);
        if (!b || b.y < a.y - 1.65) continue;
        const jump = stride > 1 || Math.abs(b.y - a.y) > 0.05;
        const key = (z * 128 + x) * 1000 + Math.round(b.y * 100);
        const cost = a.cost + distance(a, b) + (jump ? 1.1 : 0);
        if ((best.get(key) ?? Infinity) <= cost) break;
        if (!segment(l, a, b, jump, cautious)) continue;
        best.set(key, cost);
        pending.push({ ...b, key, jump, parent: a, cost, score: cost + distance(b, end) * 1.15 });
        break;
      }
    }
  }
  return [];
}
function interest(g, range) {
  const { s, level: l } = g;
  return l.items
    .filter((o) => {
      if (distance(s.p, o) > range || Math.abs(o.y - s.p.y) > 1.25) return false;
      if (o.kind === 'relic') return !s.found.includes((s.id - 1) * 5 + o.k);
      if (o.kind === 'panel') return !s.bonus;
      return ['key', 'cog', 'half', 'half2'].includes(o.kind) && !s.locks[o.k][o.kind];
    })
    .sort((a, b) => distance(s.p, a) - distance(s.p, b))[0];
}
export const orders = {
  follow: 'Folgen',
  wait: 'Warten',
  inspect: 'Untersuchen',
  press: 'Schalter betätigen',
};
export function command(g, mode) {
  const { s, level: l } = g,
    t = s.ted;
  if (mode === 'press') {
    const q = l.locks.find(
      (q) =>
        q.hatch &&
        !s.locks[q.k].pressed &&
        !s.locks[q.k].done &&
        distance(s.p, q.hatch) < 4 &&
        Math.abs(s.p.y - (q.hatch.y || 0)) < 1
    );
    if (!q) {
      g.say('Lara · Zeig Ted zuerst den kleinen Durchlass.');
      return false;
    }
    return callTed(g, q) !== false;
  }
  if (!orders[mode]) return false;
  for (const a of s.locks) {
    a.called = false;
    if (!a.pressed) a.paw = 0;
  }
  t.mode = mode;
  t.idle = 0;
  t.wait = 0;
  t.sleep = false;
  t.inspect =
    mode === 'inspect' ? interest(g, 11) || g.level.gates.find((b) => !b.lift && distance(s.p, b) < 9) : null;
  if (t.inspect?.type === 'gate') t.inspect = { x: t.inspect.x, y: 0, z: t.inspect.z - 0.68, kind: 'gate' };
  if (mode === 'inspect' && !t.inspect) {
    t.inspect = { x: s.p.x, y: s.p.y, z: s.p.z, kind: 'ground' };
  }
  g.nav = {};
  g.sound('mew');
  g.say('Ted · ' + orders[mode]);
  return true;
}
function idle(t, dt) {
  t.idle = (t.idle || 0) + dt;
  t.sleep = t.idle > 17;
  t.pose = t.sleep ? 'sleep' : t.idle > 6 ? 'groom' : 'sit';
}
function regroup(g) {
  const { s, level: l } = g,
    p = s.p,
    t = s.ted;
  if (!p.ground || p.swim || p.hang || p.pull || p.climb) return false;
  for (const [dx, dz] of dirs) {
    const b = safe(l, p.x + dx, p.z + dz, p.y + 0.1);
    if (b && l.locks.some((q) => q.hatch && distance(b, { x: q.hatch.x, z: q.hatch.z + 3.1 }) < 1.2))
      continue;
    if (!b || Math.abs(b.y - p.y) > 0.12 || hazard(l, b) || !segment(l, p, b, false, false)) continue;
    if (l.locks.some((q) => q.hatch && distance(q.hatch, b) < 3.7 && b.z > q.hatch.z + 0.6)) continue;
    for (const a of s.locks) if (a.called) Object.assign(a, { stage: 0, through: false, paw: 0 });
    Object.assign(t, b, { leap: null, moving: false, pose: 'sit' });
    g.nav = {};
    g.sound('mrr');
    return true;
  }
  return false;
}
export function companion(g, dt) {
  const { s, level: l, nav: n } = g,
    t = s.ted,
    p = s.p;
  t.moving = false;
  t.wait = Math.max(0, (t.wait || 0) - dt);
  if (typeof t.leap === 'object' && t.leap) {
    const { from, to } = t.leap,
      u = Math.min(1, (t.leap.u += dt / 0.48));
    const x = from.x + (to.x - from.x) * u,
      z = from.z + (to.z - from.z) * u,
      y = from.y + (to.y - from.y) * u + Math.sin(u * Math.PI) * 0.95;
    if (blocked(l, x, z, y, 0.55, 0.18)) {
      Object.assign(t, from);
      t.leap = null;
      n.route = null;
      return;
    }
    Object.assign(t, { x, y, z, pose: 'leap' });
    if (u === 1) t.leap = null;
    return;
  }
  // A lift can move under a waiting cat. A collapsing floor cannot leave him in mid-air.
  const support = floor(l, t.x, t.z, t.y + 0.06, 0.04);
  if (support?.type === 'lift' && Math.abs(t.y - support.top) < 0.1) t.y = support.top;
  if (!support || Math.abs(t.y - support.top) > 0.17 || blocked(l, t.x, t.z, t.y, 0.53, 0.16)) {
    if (!regroup(g)) {
      idle(t, dt);
      return;
    }
    return;
  }
  if (t.mode === 'wait' || t.wait > 0) {
    idle(t, dt);
    return;
  }
  const q = l.locks.find((q) => q.hatch && s.locks[q.k].called && !s.locks[q.k].done);
  let goal, interestPoint;
  if (q) {
    const a = s.locks[q.k],
      h = q.hatch;
    // The two aligned points force the path through the hatch even if a detour exists.
    goal = { x: h.x, z: h.z + [0.78, 1.8, 3.1][a.stage || 0], y: h.y || 0 };
    if (near(t, goal) && safe(l, goal.x, goal.z, goal.y)) {
      if ((a.stage || 0) < 2) {
        a.stage = (a.stage || 0) + 1;
        a.through = a.stage === 2;
        n.route = null;
        return;
      }
      t.pose = 'press';
      t.yaw = 0;
      a.paw = (a.paw || 0) + dt;
      if (a.paw >= 0.84 && a.through) {
        a.pressed = true;
        a.called = false;
        t.mode = 'follow';
        t.wait = 2.1;
        g.sound('mew');
        if (q.kind === 'cat' || a.dial === 3) solve(g, q.k);
        else {
          g.say('Ted sitzt. Jetzt fehlt das Steingewicht.');
          g.save();
        }
      }
      return;
    }
    a.paw = 0;
  } else {
    if (!s.id && t.sleep && s.time < 11 && t.mode === 'follow' && distance(t, p) > 3) return;
    if (p.swim) {
      if (!t.refused) {
        t.refused = true;
        g.sound('mew');
        g.say('Ted · Ich sichere das trockene Ufer.');
      }
      idle(t, dt);
      return;
    }
    t.refused = false;
    const gate = l.gates.find((b) => !b.side && !b.lift && distance(p, b) < 3.6 && p.z < b.z);
    interestPoint =
      t.inspect ||
      interest(g, 4.6) ||
      (gate && { x: gate.x, z: gate.z - 0.75, y: gate.sill || 0, kind: 'gate' });
    if (interestPoint) {
      goal = interestPoint;
      if (distance(t, goal) < 0.61 && Math.abs(t.y - goal.y) < 0.28) {
        if (t.pose !== 'sniff' && t.pose !== 'groom' && !t.sleep) g.sound('mrr');
        if (t.inspect) {
          g.say(
            goal.kind === 'ground'
              ? 'Ted · Nur Staub. Sehr alter Staub.'
              : 'Ted · Hier riecht etwas verdächtig.'
          );
          t.inspect = null;
          t.mode = 'follow';
        }
        idle(t, dt);
        if (t.idle < 5) t.pose = 'sniff';
        return;
      }
    } else {
      if ((!p.ground || p.climb || p.pull || p.hang) && !n.route?.length) {
        idle(t, dt);
        return;
      }
      const moving = Math.hypot(p.vx, p.vz) > 1.3,
        ahead = moving && s.time % 19 > 15;
      const offset = ahead ? 2.2 : -1.15;
      goal = safe(
        l,
        p.x + Math.sin(p.yaw) * offset - 0.68 * Math.cos(p.yaw),
        p.z + Math.cos(p.yaw) * offset + 0.68 * Math.sin(p.yaw),
        p.y + 0.12
      );
      if (!goal || Math.abs(goal.y - p.y) > 0.6) goal = safe(l, p.x, p.z, p.y + 0.12);
      if (
        !goal ||
        (!moving && distance(p, t) < 1.95 && Math.abs(p.y - t.y) < 0.2) ||
        distance(t, goal) < 0.32
      ) {
        idle(t, dt);
        return;
      }
    }
  }
  t.sleep = false;
  t.idle = 0;
  n.delay = (n.delay || 0) - dt;
  if (
    !n.route ||
    (n.delay <= 0 && (!n.route.length || distance(n.goal, goal) > 0.8 || n.goal.y !== goal.y))
  ) {
    n.goal = point(goal);
    n.route = path(l, t, goal, true);
    n.delay = n.route.length ? 0.32 : 1.15;
    if (!n.route.length && (q || n.stuck > 1.5)) n.route = path(l, t, goal, false);
  }
  const b = n.route[0];
  if (!b || (hazard(l, b) && !hazard(l, t))) {
    t.pose = b ? 'alert' : 'sit';
    if (b && !n.alarm) g.sound('mew');
    n.alarm = !!b;
    n.stuck = (n.stuck || 0) + dt;
    if (b && n.delay <= 0) n.route = null;
    if (
      n.stuck > 2.4 &&
      (distance(t, p) > 5 || Math.abs(t.y - p.y) > 1.5 || blocked(l, t.x, t.z, t.y, 0.5, 0.17))
    ) {
      regroup(g);
    }
    if (t.inspect && n.stuck > 3) {
      t.inspect = null;
      t.mode = 'follow';
      g.say('Ted · Von hier komme ich da nicht hin.');
    }
    return;
  }
  n.alarm = false;
  const d = distance(t, b),
    f = d ? Math.min(1, (dt * (q ? 6.6 : 5.55)) / d) : 1;
  t.yaw = Math.atan2(b.x - t.x, b.z - t.z);
  if (b.jump) {
    t.leap = { from: point(t), to: b, u: 0 };
    n.route.shift();
    return;
  }
  const x = t.x + (b.x - t.x) * f,
    z = t.z + (b.z - t.z) * f;
  const step = safe(l, x, z, t.y + 0.06);
  if (!step || Math.abs(step.y - t.y) > 0.12) {
    n.stuck = (n.stuck || 0) + dt;
    if (n.stuck > 2.4) regroup(g);
    n.route = null;
    return;
  }
  n.stuck = 0;
  t.x = x;
  t.y = step.y;
  t.z = z;
  t.moving = true;
  t.pose = blocked(l, x, z, t.y, 0.86, 0.17) ? 'crawl' : 'walk';
  if (f === 1) n.route.shift();
}

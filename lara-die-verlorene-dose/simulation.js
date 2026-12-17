import { layout } from './expedition.js';
import { use, solve } from './puzzles.js';

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const inside = (o, x, z, r = 0) => Math.abs(o.x - x) < o.w / 2 + r && Math.abs(o.z - z) < o.d / 2 + r;
const point = (x, z, y = 0) => ({ x, z, y });
const fresh = (x, z) => ({
  ...point(x, z),
  vx: 0,
  vy: 0,
  vz: 0,
  yaw: 0,
  ground: true,
  hp: 100,
  air: 100,
  pose: 'idle',
  strain: 0,
  flash: 0,
  action: 0,
  grace: 0,
  wait: 0,
  light: false,
  step: 0,
  swim: false,
  dive: false,
});
const newLock = () => ({
  done: false,
  dial: 0,
  seq: 0,
  left: false,
  right: false,
  time: 0,
  help: 0,
  water: 0,
  called: false,
  catTime: 0,
  gate: 0,
});
export function start(id, old) {
  return {
    id,
    p: fresh(0, 3),
    yaw: 0,
    pitch: 0.13,
    check: [0, 3],
    time: 0,
    found: [],
    areas: [],
    locks: layout(id).locks.map(newLock),
    small: old?.small ?? 3,
    big: old?.big ?? 1,
    used: 0,
    ted: { ...point(id ? 1 : -3, id ? 2 : 18, id ? 0 : 0.75), yaw: 0, sleep: !id, wait: 0 },
    fallen: {},
    flags: [],
    race: 0,
    stun: 0,
    attack: 0,
    escape: false,
    seen: [],
    marker: false,
    secret: false,
  };
}
export function enter(g, s) {
  g.s = s;
  g.level = layout(s.id);
  g.shot = g.pick = g.near = null;
  g.notice = null;
  const l = g.level;
  for (const q of l.locks)
    if (q.kind === 'block') {
      q.solid = { x: q.x + s.locks[q.k].dial, z: q.z, top: 1.5, base: 0, w: 1.48, d: 1.48, type: 'block' };
      l.walls.push(q.solid);
    }
  if (!l.id) for (const [i, b] of l.walls.filter((b) => b.top === 2.6).entries()) b.flag = i;
  sync(g, 0);
}
export function available(g, o) {
  const { s } = g,
    a = s.locks[o.k];
  switch (o.kind) {
    case 'cog':
    case 'half':
    case 'half2':
      return !a[o.kind];
    case 'relic':
      return !s.found.includes((s.id - 1) * 5 + o.k);
    case 'pylon':
      return !s.locks[2][o.k < 0 ? 'left' : 'right'];
    case 'lever':
    case 'lever2':
      return !a[o.kind === 'lever' ? 'left' : 'right'];
    case 'secret':
      return !s.secret;
    case 'open':
      return !s.escape;
    case 'exit':
      return s.locks.every((a) => a.done) && (s.id !== 8 || s.escape);
    case 'note':
    case 'start':
    case 'finish':
    case 'diana':
    case 'martin':
      return true;
    case 'block':
      return !s.id || !a.done;
    default:
      return !a.done && !a.called;
  }
}
function sync(g, dt) {
  const { s, level: l } = g,
    p = s.p;
  for (const b of l.gates) {
    const a = s.locks[b.k];
    if (a?.time > 0) {
      if (p.z > b.z + 0.55) {
        a.time = 0;
        solve(g, b.k);
        s.check = [b.x, b.z + 1.2];
      } else if (!inside(b, p.x, p.z, 0.5)) a.time = Math.max(0, a.time - dt);
    }
    const open = b.k === -1 ? s.secret : a.done || a.time > 0;
    b.lift = clamp((b.lift ?? (open ? 1 : 0)) + (open ? dt * 2 : -dt * 2), 0, 1);
    b.base = b.lift * 4;
    b.top = b.base + 4;
  }
  for (const pool of l.pools) {
    const q = l.locks[pool.k],
      a = s.locks[pool.k];
    if (!q) {
      pool.y = pool.low;
      continue;
    }
    a.water = clamp(a.water + (a.done ? dt * 0.35 : 0), 0, 1);
    pool.y = pool.low + (pool.high - pool.low) * (q.kind === 'flood' ? a.water : 1 - a.water);
  }
  for (const b of l.walls) if (b.type === 'drawbridge') b.disabled = !s.locks[0].done;
  for (const b of l.walls)
    if (b.type === 'lift') {
      s.lift ??= { y: 0, delay: 0, up: false };
      const f = s.lift,
        on = inside(b, p.x, p.z, -0.35) && p.ground && Math.abs(p.y - f.y) < 0.1;
      if (on) {
        if (!f.delay) f.up = f.y < 1.85;
        f.delay += dt;
      } else if (!inside(b, p.x, p.z, 0.31)) {
        f.delay = 0;
        f.up = p.x >= 23 && p.y > 3;
      }
      if (f.delay > 0 && f.delay < 0.48) continue;
      const old = f.y;
      f.y = clamp(old + (f.up ? 1 : -1) * dt * 2.1, 0, 3.7);
      b.top = f.y;
      b.base = f.y - 0.46;
      if (on) p.y += f.y - old;
    }
  for (const b of l.walls)
    if (b.type === 'break') {
      if (b.j in s.fallen) s.fallen[b.j] += dt;
      b.drop = Math.max(0, (s.fallen[b.j] || 0) - 1.55) * 6;
      b.disabled = b.drop > 0;
    }
  for (const q of l.locks) if (q.solid) q.solid.x = q.x + s.locks[q.k].dial;
}
export function floor(l, x, z, y, r = 0.21) {
  let best = null;
  for (const b of l.walls)
    if (!b.disabled && b.top <= y + 0.035 && inside(b, x, z, r) && (!best || b.top > best.top)) best = b;
  return best;
}
export function blocked(l, x, z, y, h = 1.78, r = 0.32) {
  return l.walls.some((b) => !b.disabled && b.top > y + 0.035 && b.base < y + h && inside(b, x, z, r));
}
function lineClear(l, p, o) {
  for (let t = 0.1; t < 0.96; t += 0.1)
    if (blocked(l, p.x + (o.x - p.x) * t, p.z + (o.z - p.z) * t, p.y + 0.69, 0.1, 0.01)) return false;
  return true;
}
export function nearby(g) {
  const { s, level: l } = g,
    p = s.p;
  let near = null,
    best = 2.05;
  if (p.hang || p.climb || p.pull) return null;
  for (const o of l.items) {
    if (!available(g, o)) continue;
    const b = o.kind === 'block' ? l.locks[o.k].solid : o;
    const d = distance(p, b);
    if (d < best && Math.abs(p.y - o.y) < 1.55 && (o.kind === 'block' || lineClear(l, p, b))) {
      best = d;
      near = o;
    }
  }
  for (const c of l.climbs) {
    const d = distance(p, c);
    if (d < Math.min(1.36, best) && p.y >= c.base - 0.5 && p.y <= c.top + 0.3)
      near = { kind: 'climb', ref: c };
  }
  return near;
}
function beginClimb(g, c) {
  const p = g.s.p,
    side = c.side || 1;
  p.climb = { ...c, side };
  p.ground = false;
  p.swim = p.dive = false;
  p.yaw = side === 1 ? 0 : Math.PI;
  p.vy = p.vx = p.vz = 0;
  g.sound('creak');
}
function grab(g, down = false, automatic = false) {
  const { level: l, s } = g,
    p = s.p;
  const candidates = [];
  for (const b of l.walls) {
    if (
      b.disabled ||
      b.type === 'gate' ||
      b.type === 'lintel' ||
      b.type === 'statue' ||
      b.type === 'wall' ||
      b.type === 'block'
    )
      continue;
    const dy = b.top - p.y;
    if (down ? Math.abs(dy) > 0.08 : dy < 0.7 || dy > 2.02) continue;
    for (const axis of ['z', 'x']) {
      const along = axis === 'x' ? 'z' : 'x',
        size = axis === 'x' ? b.w : b.d,
        half = (axis === 'x' ? b.d : b.w) / 2;
      if (Math.abs(p[along] - b[along]) > half - 0.14) continue;
      for (const sign of [-1, 1]) {
        const edge = b[axis] - (sign * size) / 2,
          d = (edge - p[axis]) * sign;
        if (automatic && sign * (axis === 'x' ? Math.sin(p.yaw) : Math.cos(p.yaw)) < 0.34) continue;
        if (down ? d < -0.44 || d > 0.1 : d < 0.12 || d > 0.79) continue;
        const x = axis === 'x' ? edge - sign * 0.35 : p.x,
          z = axis === 'z' ? edge - sign * 0.35 : p.z;
        if (
          blocked(l, x, z, b.top - 1.9, 1.78, 0.3) ||
          blocked(l, x + (axis === 'x' ? sign * 0.85 : 0), z + (axis === 'z' ? sign * 0.85 : 0), b.top)
        )
          continue;
        candidates.push({
          axis,
          along,
          sign,
          edge,
          top: b.top,
          min: b[along] - half + 0.28,
          max: b[along] + half - 0.28,
          d,
        });
      }
    }
  }
  const h = candidates.sort((a, b) => a.d - b.d)[0];
  if (!h) return;
  p.hang = h;
  p.ground = p.swim = p.dive = false;
  p.vx = p.vz = p.vy = 0;
  p.yaw = h.axis === 'x' ? (h.sign * Math.PI) / 2 : h.sign === 1 ? 0 : Math.PI;
  p[h.axis] = h.edge - h.sign * 0.35;
  p.y = h.top - 1.9;
  g.sound('clink');
}
function pull(p, h) {
  p.pull = { h, at: p[h.axis], y: p.y, t: 0 };
  p.hang = p.climb = null;
}
function climbStep(g, i, dt) {
  const p = g.s.p,
    l = g.level;
  if (p.pull) {
    const m = p.pull,
      h = m.h,
      t = (m.t = Math.min(1, m.t + dt * 1.65));
    p.y = m.y + (h.top - m.y) * Math.sin((Math.min(1, t / 0.7) * Math.PI) / 2);
    p[h.axis] = m.at + (h.edge + h.sign * 0.55 - m.at) * clamp((t - 0.7) / 0.3, 0, 1);
    if (t >= 1) {
      p.pull = null;
      p.ground = true;
      p.wait = 0.25;
    }
    return 'pullup';
  }
  if (i.drop) {
    p.climb = p.hang = null;
    p.wait = 0.55;
    p.vy = -1;
    return 'fall';
  }
  if (p.hang) {
    const h = p.hang,
      dir = (h.axis === 'z' ? 1 : -1) * h.sign;
    const old = p[h.along];
    p[h.along] = clamp(old + i.x * dir * dt * 2.15, h.min, h.max);
    if (blocked(l, p.x, p.z, p.y)) p[h.along] = old;
    if (i.jump || (i.y > 0.5 && i.hit)) pull(p, h);
    return i.x ? 'shimmy' : 'hang';
  }
  const c = p.climb;
  p.x += (c.x - p.x) * Math.min(1, dt * 14);
  p.z += (c.z - c.side * 0.36 - p.z) * Math.min(1, dt * 14);
  p.y = clamp(p.y + i.y * dt * 2.75, c.base, c.top);
  if (i.y < 0 && p.y === c.base) {
    p.climb = null;
    p.wait = 0.25;
    p.ground = true;
  } else if (p.y >= c.top - 0.7 && (i.y > 0 || i.jump))
    pull(p, { axis: 'z', edge: c.z, sign: c.side, top: c.top });
  return c.type;
}
function locomotion(g, i, dt) {
  const { s, level: l } = g,
    p = s.p;
  p.wait = Math.max(0, p.wait - dt);
  p.flash = Math.max(0, p.flash - dt);
  if (p.hang || p.pull || p.climb) return climbStep(g, i, dt);
  const pool = l.pools.find((b) => inside(b, p.x, p.z)),
    water = pool?.y ?? -20;
  const dive = i.crouch || i.sink;
  p.swim =
    !!pool && p.vy < 4.1 && p.y <= water - 0.76 && water - (floor(l, p.x, p.z, water)?.top ?? -10) > 0.82;
  p.dive = p.swim && p.y < water - 1.47;
  p.air = clamp(p.air + dt * (p.dive ? -5.5 : 22), 0, 100);
  if (!p.air) hurt(g, 18);
  if (i.hit && g.near) {
    if (g.near.kind === 'climb') {
      beginClimb(g, g.near.ref);
      return p.climb.type;
    }
    use(g, g.near, dive);
    g.near = null;
    return p.pose;
  }
  if (i.hit && p.ground && !p.swim) {
    grab(g, true);
    if (p.hang) return 'hang';
  }
  const sin = Math.sin(s.yaw),
    cos = Math.cos(s.yaw);
  let x = i.x * cos + i.y * sin,
    z = i.y * cos - i.x * sin;
  const mag = Math.hypot(x, z) || 1;
  if (mag > 1) {
    x /= mag;
    z /= mag;
  }
  const moving = Math.abs(x) + Math.abs(z) > 0.05;
  p.crawl =
    !p.swim &&
    (i.crouch || (blocked(l, p.x, p.z, p.y, 1.76, 0.29) && !blocked(l, p.x, p.z, p.y, 0.85, 0.29)));
  const h = p.crawl ? 0.85 : p.swim ? 0.8 : 1.76;
  const speed = p.swim ? 4.1 : p.crawl ? 1.75 : i.slow ? 1.85 : i.run ? 7.3 : 4.85;
  if (moving && !p.jumpDir)
    p.yaw +=
      Math.atan2(Math.sin(Math.atan2(x, z) - p.yaw), Math.cos(Math.atan2(x, z) - p.yaw)) *
      Math.min(1, dt * 15);
  const alpha = 1 - Math.exp(-dt * (p.ground ? 21 : p.swim ? 9 : 8));
  p.vx += (speed * x - p.vx) * alpha;
  p.vz += (speed * z - p.vz) * alpha;
  p.grace = p.ground ? 0.105 : p.grace - dt;
  if (i.jump && p.grace > 0 && !p.swim && !p.crawl) {
    p.vy = 7.85;
    p.ground = false;
    p.grace = 0;
    p.jumpDir = i.y < -0.4 ? 'backjump' : Math.abs(i.x) > 0.6 ? 'sidejump' : 'jump';
    if (p.jumpDir !== 'jump') p.yaw = s.yaw;
    g.sound('creak');
  }
  if (p.swim) {
    p.vy = dive ? -3.2 : clamp((water - 0.98 - p.y) * 5, -3, i.rise ? 4 : 2.4);
    if (i.jump && p.y > water - 1.38) {
      p.vy = 7.85;
      p.swim = false;
    }
  } else p.vy -= 20 * dt;
  const oldY = p.y,
    ny = p.y + p.vy * dt;
  if (p.vy > 0 && blocked(l, p.x, p.z, ny, h)) {
    p.vy = 0;
  } else p.y = ny;
  for (const axis of ['x', 'z']) {
    const old = p[axis],
      v = 'v' + axis;
    p[axis] += p[v] * dt;
    if (blocked(l, p.x, p.z, p.y, h)) {
      const step = floor(l, p.x, p.z, p.y + 0.46, 0.32);
      if ((p.ground || p.swim) && step && step.top > p.y && !blocked(l, p.x, p.z, step.top, h)) {
        p.y = step.top;
        if (p.swim) {
          p.ground = true;
          p.vy = 0;
        }
      } else {
        p[axis] = old;
        p[v] = 0;
      }
    } else if (i.slow && p.ground && !p.swim && (floor(l, p.x, p.z, p.y, 0.18)?.top ?? -99) < p.y - 0.55)
      p[axis] = old;
  }
  const b = floor(l, p.x, p.z, Math.max(oldY, p.y), 0.315);
  if (b && p.vy <= 0 && p.y <= b.top + 0.035) {
    if (!p.ground && p.vy < -5 && !p.swim) {
      if (p.vy < -14) hurt(g, 28);
      g.pose(i.run ? 'roll' : 'land', i.run ? 0.48 : 0.2);
      g.sound('step1');
    }
    p.y = b.top;
    p.ground = true;
    p.vy = 0;
    p.jumpDir = null;
    if (b.type === 'slide') p.vz = Math.max(p.vz, 5);
    if (b.type === 'break' && !(b.j in s.fallen)) {
      s.fallen[b.j] = 0;
      g.sound('crack');
    }
    if (s.race && b.flag === s.flags.length) s.flags.push(b.flag);
  } else p.ground = false;
  if (!p.ground && !p.wait && !p.swim && (i.grip || i.hit || (g.profile.assist && p.vy < 1 && moving))) {
    grab(g, false, !i.grip && !i.hit);
    if (p.hang) return 'hang';
  }
  if (p.y < -6 || !p.hp) {
    recover(g);
    return 'startled';
  }
  if (p.swim) return p.dive ? 'dive' : 'swim';
  if (!p.ground) return p.jumpDir || 'fall';
  if (p.crawl) return moving ? 'crawl' : 'crouch';
  if (b?.type === 'beam') return 'balance';
  if (!moving) return Math.hypot(p.vx, p.vz) > 1 ? 'brake' : s.time % 9 > 6 ? 'look' : 'idle';
  return i.slow ? 'walk' : i.run ? 'sprint' : 'run';
}
export function recover(g) {
  const { s } = g;
  const [x, z] = s.check;
  s.p = fresh(x, z);
  s.yaw = 0;
  s.pitch = 0.31;
  s.fallen = {};
  s.race = 0;
  if (s.escape) s.check = [0, 72];
  g.shot = null;
  g.say('Zurück am Kontrollpunkt');
  g.sound('water');
}
export function heal(g, kind) {
  const { s } = g,
    p = s.p;
  if (!['small', 'big'].includes(kind) || !s[kind] || p.hp >= 100) return false;
  s[kind]--;
  p.hp = Math.min(100, p.hp + (kind === 'big' ? 100 : 35));
  p.strain = 4;
  return true;
}
export function hurt(g, n) {
  const p = g.s.p;
  if (p.flash > 0) return;
  p.hp = Math.max(0, p.hp - n);
  p.flash = 1.65;
  p.strain = 4;
  g.pose('startled', 0.45);
  g.sound('clunk');
}
function companion(g, dt) {
  const { s, level: l } = g,
    t = s.ted,
    p = s.p;
  let goal = { x: p.x - 1.2, z: p.z - 0.85 },
    speed = 4.85;
  if (!s.id && s.time % 38 < 11 && distance(t, { x: -3, z: 18 }) < 3) {
    t.sleep = true;
    return;
  }
  t.sleep = false;
  const q = l.locks.find((q) => s.locks[q.k].called && !s.locks[q.k].done);
  if (q) {
    const a = s.locks[q.k];
    a.catTime += dt;
    speed = 6.8;
    goal = { x: q.x, z: q.z + (a.through ? 3.1 : 0.8) };
    if (distance(t, goal) < 0.24) {
      if (a.through) {
        solve(g, q.k);
        t.wait = 3;
        return;
      }
      a.through = true;
    }
    if (a.catTime > 9) {
      solve(g, q.k);
      g.say('Ted hat die Reserveklappe gefunden.');
      return;
    }
  } else if ((t.wait -= dt) > 0) return;
  else if (p.swim) {
    if (!t.refused) {
      t.refused = true;
      g.sound('mew');
      g.say('Ted · Wasser? Ich sichere das Ufer.');
    }
    return;
  } else {
    t.refused = false;
    const find = l.items.find((o) => o.kind === 'relic' && available(g, o) && distance(p, o) < 5);
    if (find) goal = find;
    const cog = l.items.find((o) => o.kind === 'cog' && available(g, o) && distance(p, o) < 3.5);
    if (cog) {
      goal = cog;
      if (distance(t, cog) < 0.65) {
        use(g, cog);
        g.say('Ted bringt das fehlende Zahnrad.');
        return;
      }
    }
  }
  const d = distance(t, goal);
  t.moving = d > 0.22;
  if (!t.moving) return;
  const angle = Math.atan2(goal.x - t.x, goal.z - t.z);
  for (const offset of [0, 0.7, -0.7, 1.45, -1.45]) {
    const yaw = angle + offset,
      x = t.x + Math.sin(yaw) * dt * speed,
      z = t.z + Math.cos(yaw) * dt * speed;
    const b = floor(l, x, z, t.y + 4, 0.15);
    if (!b || blocked(l, x, z, b.top, 0.53, 0.15)) continue;
    if (b.top > t.y + 0.45) t.leap = 0.48;
    t.y += (b.top - t.y) * Math.min(1, dt * 12);
    t.leap = Math.max(0, (t.leap || 0) - dt);
    t.x = x;
    t.z = z;
    t.yaw = yaw;
    break;
  }
}
export function danger(g, dt) {
  const { s, level: l } = g,
    p = s.p;
  p.strain = Math.max(0, p.strain - dt);
  const now = s.time;
  for (const h of l.traps) {
    const phase = (now + h.k) % 3.4,
      cycle = phase / 3.4,
      sw = Math.sin(now * 2.1);
    h.offset = 0;
    h.height = 0;
    h.dz = 0;
    h.active = phase > 2;
    h.warn = phase > 1 && phase < 2;
    let radius = 1.22;
    switch (h.type) {
      case 'ice':
      case 'fall':
        h.height = phase < 2 ? 5 : Math.max(0, 5 - (phase - 2) * 11);
        h.active = h.height < 1.7;
        break;
      case 'rock':
        h.dz = 3 - cycle * 11;
        h.active = true;
        break;
      case 'avalanche': {
        const timer = s.locks[h.k].time,
          phase = (13 - timer + h.delay) % 3.3;
        h.dz = 4 - phase * 3.85;
        h.active = timer > 0;
        h.warn = !h.active;
        break;
      }
      case 'swing':
        h.offset = sw * 3;
        h.height = 1 + 1.5 * sw * sw;
        h.active = h.height < 1.8;
        break;
      case 'wall':
        h.offset = -3 + 3.5 * (0.5 + 0.5 * sw);
        h.active = true;
        radius = 1.3;
        break;
      case 'blade':
        h.offset = Math.cos(now * 2) * 1.6;
        h.dz = Math.sin(now * 2) * 1.6;
        h.active = true;
        break;
      case 'column':
        h.height = 2 + 2 * sw;
        h.active = h.height < 1;
        break;
    }
    if (Math.hypot(p.x - h.x - h.offset, p.z - h.z - h.dz) < radius && p.y < 1.6 && h.active) hurt(g, 22);
  }
  s.stun = Math.max(0, s.stun - dt);
  s.attack = Math.max(0, s.attack - dt);
  for (const e of l.enemies) {
    e.x = 4 * Math.sin(now * 0.87);
    e.y = e.type === 'beetle' ? 0.28 : 0.8;
    if (distance(e, p) < 1.38 && Math.abs(p.y) < 1.2 && !s.stun) hurt(g, 18);
  }
  if (s.id === 8 && !s.locks[2].done && Math.abs(p.z - 61) < 8) {
    const r = Math.hypot(p.x, p.z - 61);
    if (Math.abs(r - (now % 4) * 3) < 0.38 && p.y < 0.58 && !(s.locks[2].left && s.locks[2].right))
      hurt(g, 20);
  }
}
export function tick(g, i, dt) {
  const { s, level: l } = g,
    p = s.p;
  s.time += dt;
  if (s.race) s.race += dt;
  sync(g, dt);
  g.near = nearby(g);
  if (g.near?.kind === 'symbols' && i.turn) {
    const a = s.locks[g.near.k];
    a.dial = (a.dial + i.turn + 4) % 4;
    g.sound('clink');
  }
  if (g.near?.kind === 'symbols' && !i.y) i = { ...i, x: 0 };
  if (i.defend && !s.attack) {
    s.stun = 4;
    s.attack = 1.4;
    g.sound('clank');
    g.pose('flare', 0.6);
  }
  p.action = Math.max(0, p.action - dt);
  const state = locomotion(g, i, dt);
  if (!p.action) p.pose = state;
  p.step += dt * (p.swim ? 4 : 2 + Math.hypot(p.vx, p.vz) * 1.78);
  if (p.ground && Math.hypot(p.vx, p.vz) > 1 && Math.floor(p.step / Math.PI) !== p.last) {
    p.last = Math.floor(p.step / Math.PI);
    g.sound(s.id === 1 || !s.id ? 'step0' : s.id === 2 ? 'step2' : 'step1');
  }
  companion(g, dt);
  danger(g, dt);
  const area = l.areas.find((a) => inside(a, p.x, p.z));
  const name = !s.id && p.y > 2.8 && p.z < 6 ? 'Dachboden' : area?.name;
  if (name && !s.areas.includes(name)) {
    s.areas.push(name);
    g.area = { name, t: 3.3 };
    if (s.id && l.areas.indexOf(area) < 3) g.line(l.areas.indexOf(area));
    if (s.id && area && l.areas.indexOf(area) < 3 && s.locks[l.areas.indexOf(area) - 1]?.done) {
      const q = l.locks[l.areas.indexOf(area) - 1];
      s.check = [q.gx, q.end + 1.4];
      g.save();
    }
  }
  if (s.id === 1 && s.time > 4.35 && !s.tutorial) {
    s.tutorial = true;
    g.say('E · Hebel betätigen     Tab · Karte     H · Hinweis');
  }
  if (s.id && s.time > 12 && !s.seen.includes(3)) g.line(3);
  if (s.id && s.time > 17 && !s.seen.includes(4)) g.line(4);
  g.near = nearby(g);
}

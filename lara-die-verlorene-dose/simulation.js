import { carries, facing, grips, release, right, shuffle, transfer, transferStep } from './ledge.js';
import { advanceStride, land } from './stride.js';
import { indexTerrain, clamp, distance, inside, floor, blocked } from './terrain.js';
export { clamp, distance, inside, floor, blocked } from './terrain.js';
import { companion } from './companion.js';
import { layout } from './expedition.js';
import { use, solve, updateInteraction } from './puzzles.js';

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
  through: false,
  gate: 0,
});
export function start(id, old, version = 2) {
  const l = layout(id, version),
    a = l.spawn || { x: 0, z: 3, y: 0, yaw: 0 };
  return {
    layoutVersion: version,
    id,
    p: { ...fresh(a.x, a.z), ...a },
    yaw: a.yaw || 0,
    pitch: 0.13,
    check: l.spawn ? [a.x, a.z, a.y, a.yaw || 0] : [0, 3],
    time: 0,
    found: [],
    areas: [],
    locks: l.locks.map(newLock),
    small: Math.max(1, old?.small ?? 3),
    big: Math.max(1, old?.big ?? 1),
    used: 0,
    ted: { ...point(id ? 1 : -3, id ? 2 : 18, id ? 0 : 0.75), yaw: 0, sleep: !id, wait: 0, ...l.tedSpawn },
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
  delete s.p.interaction;
  // Older slots may contain an active call, an interrupted jump or no command.
  s.ted.mode ??= 'follow';
  g.nav = {};
  s.bonus ??= false;
  s.ted.idle ??= 0;
  g.level = layout(s.id, s.layoutVersion ?? 1);
  g.shot = g.pick = g.near = null;
  g.notice = null;
  const l = g.level;
  for (const q of l.locks)
    if (['block', 'duet'].includes(q.kind)) {
      q.solid = {
        x: q.x + s.locks[q.k].dial,
        z: q.z,
        top: (q.y || 0) + 1.5,
        base: q.y || 0,
        w: 1.48,
        d: 1.48,
        type: 'block',
      };
      l.walls.push(q.solid);
    }
  if (!l.id) for (const [i, b] of l.walls.filter((b) => b.top === 2.6).entries()) b.flag = i;
  indexTerrain(l);
  sync(g, 0);
  // Never restore animation anchors from a different instance of the level.
  // Rebuild valid legacy grips from geometry, including pulls saved mid-air.
  const p = s.p, h = p.hang || p.pull?.h;
  delete p.reaching;
  if (h) {
    if (!carries(g, h)) p.pose = release(p);
    else {
      grips(h, p);
      delete h.move;
      if (p.pull) {
        const m = p.pull;
        m.start ??= h.along ? 0 : 0.4;
        m.end ??= h.edge + h.sign * 0.55;
        m.down ??= false;
        m.yaw ??= p.yaw;
      }
    }
  }
}
export function available(g, o) {
  const local = g.level.available?.(g, o);
  if (local !== undefined) return local;
  const { s } = g,
    a = s.locks[o.k];
  switch (o.kind) {
    case 'pump':
      return s.id === 4 && s.locks[2].done;
    case 'panel':
      return !s.bonus;
    case 'cache':
      return !s.cache;
    case 'cat':
      return !a.done && !a.pressed && !a.called;
    case 'key':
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
  // Update the actuator only once, even when two basins share its water level.
  // Old saves have no refill flag. Preserve their intermediate levels and continue towards the solved state.
  for (const q of l.locks) {
    if (q.kind !== 'flood' && q.kind !== 'drain') continue;
    const a = s.locks[q.k];
    const reversed = s.id === 4 && s.locks[2].done && (q.kind === 'flood' ? !s.refill : s.refill);
    a.water = clamp(a.water + (a.done ? (reversed ? -1 : 1) * dt * 0.35 : 0), 0, 1);
  }
  for (const b of l.gates) {
    const a = s.locks[b.k];
    if ((!b.side || b.crossed) && a?.time > 0) {
      if (b.crossed ? b.crossed(p) : p.z > b.z + 0.55) {
        a.time = 0;
        solve(g, b.k);
        if (!l.custom) s.check = [b.x, b.z + 1.2];
      } else if (!inside(b, p.x, p.z, 0.5)) a.time = Math.max(0, a.time - dt);
    }
    const open = b.channel
      ? a.done && a.water >= 0.96 && (b.k === 0 ? !s.locks[2].done || s.refill : !s.refill)
      : b.k === -2
        ? s.bonus
        : b.k === -1
          ? s.secret
          : a.done || ((!b.side || b.crossed) && a.time > 0);
    b.lift = clamp((b.lift ?? (open ? 1 : 0)) + (open ? dt * 2 : -dt * 2), 0, 1);
    b.base = (b.sill ?? 0) + b.lift * 4;
    b.top = b.base + 4;
  }
  for (const pool of l.pools) {
    const q = l.locks[pool.k],
      a = s.locks[pool.k];
    if (pool.k === -3) {
      // The tidal basin fills from below. The west/east banks and two ladders remain usable.
      const wave = clamp(((s.surge || 0) - 1.8) / 11, 0, 1);
      pool.y = pool.low + (pool.high - pool.low) * wave;
      continue;
    }
    if (!q) {
      pool.y = pool.low;
      continue;
    }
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
  l.sync?.(g, dt);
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
    if (
      d < Math.min(1.36, best) &&
      p.y >= c.base - 0.5 &&
      p.y <= c.top + 0.3 &&
      !blocked(l, c.x, c.z - (c.side || 1) * 0.37, Math.max(c.base, p.y), 1.72, 0.3)
    ) {
      best = d;
      near = { kind: 'climb', ref: c };
    }
  }
  return near;
}
function beginClimb(g, c) {
  const p = g.s.p,
    side = c.side || 1;
  p.climb = { ...c, side, from: { x: p.x, z: p.z, y: p.y }, align: 0 };
  p.jumpDir = null;
  p.crawl = false;
  p.action = 0;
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
      b.slope ||
      b.type === 'gate' ||
      b.type === 'lintel' ||
      b.type === 'statue' ||
      b.type === 'wall' ||
      b.type === 'block'
    )
      continue;
    const dy = b.top - p.y;
    if (down ? Math.abs(dy) > 0.08 : dy < 0.7 || dy > 2.65) continue;
    for (const axis of ['z', 'x']) {
      const along = axis === 'x' ? 'z' : 'x',
        size = axis === 'x' ? b.w : b.d,
        half = (axis === 'x' ? b.d : b.w) / 2;
      if (Math.abs(p[along] - b[along]) > half - 0.27 || b.type === 'roof') continue;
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
        if (!down && dy > 2.02) {
          // Anticipate a reachable lip without extending the acquisition range.
          if (p.vy > 0 && dy - p.vy ** 2 / 40 <= 2.02 && (!p.reaching || d < p.reaching.d))
            p.reaching = { axis, edge, sign, d, top: b.top };
          continue;
        }
        candidates.push({
          axis,
          along,
          sign,
          edge,
          top: b.top,
          min: b[along] - half + 0.28,
          max: b[along] + half - 0.28,
          d,
          fragile: b.type === 'break' ? b.j : null,
        });
      }
    }
  }
  const h = candidates.sort((a, b) => a.d - b.d)[0];
  if (!h) {
    if (p.reaching) {
      const angle = facing(p.reaching) - p.yaw;
      p.yaw += Math.atan2(Math.sin(angle), Math.cos(angle)) * 0.42;
    }
    return;
  }
  if (down) {
    if (!transfer(g, h, true)) return;
  } else {
    p.hang = h;
    grips(h, p);
    h.swing = clamp((Math.abs(p.vy) + Math.hypot(p.vx, p.vz)) / 9, 0.18, 1);
    h.age = 0;
    h.catchY = p.y - (h.top - 1.9);
    p.yaw = facing(h);
    p[h.axis] = h.edge - h.sign * 0.35;
    if (blocked(l, p.x, p.z, p.y, 1.78, 0.3)) h.catchY = 0;
    p.y = h.top - 1.9 + h.catchY;
  }
  p.action = p.roll = 0;
  p.jumpDir = null;
  p.long = p.crawl = p.reaching = false;
  p.ground = p.swim = p.dive = false;
  p.vx = p.vz = p.vy = 0;
  g.sound('clink');
}
function climbStep(g, i, dt) {
  const p = g.s.p, l = g.level;
  const h = p.pull?.h || p.hang;
  if (i.drop || (h && !carries(g, h))) return release(p, i.drop ? 0.55 : 0.4);
  if (h) h.age = Math.min(2, (h.age || 0) + dt);
  if (p.pull) return transferStep(g, dt);
  if (p.hang) {
    if (h.catchY) {
      p.y = h.top - 1.9 + h.catchY * (1 - Math.min(1, h.age / 0.22)) ** 2;
      if (h.age >= 0.22) delete h.catchY;
    }
    if (blocked(l, p.x, p.z, p.y, 1.78, 0.3)) return release(p);
    const old = p[h.along];
    p[h.along] = clamp(old + clamp(i.x, -1, 1) * right(h) * dt * 2.15, h.min, h.max);
    if (blocked(l, p.x, p.z, p.y) || !carries(g, h)) p[h.along] = old;
    const delta = p[h.along] - old;
    shuffle(h, p, delta, dt);
    if ((i.jump || (i.y > 0.5 && i.hit)) && transfer(g, h)) return 'pullup';
    return delta ? 'shimmy' : 'hang';
  }
  const c = p.climb;
  if (c.from && c.align < 1) {
    const u = (c.align = Math.min(1, c.align + dt * 7.5));
    const k = u * u * (3 - 2 * u);
    p.x = c.from.x + (c.x - c.from.x) * k;
    p.z = c.from.z + (c.z - c.side * 0.37 - c.from.z) * k;
    if (u < 1) return c.type;
  } else {
    p.x = c.x;
    p.z = c.z - c.side * 0.37;
  }
  const limit = i.y > 0 ? Math.max(p.y, c.top - 0.7) : c.top;
  const ny = clamp(p.y + i.y * dt * 2.95, c.base, limit);
  if (!blocked(l, p.x, p.z, ny, 1.72, 0.3)) p.y = ny;
  if (i.y < 0 && p.y === c.base) {
    p.climb = null;
    p.wait = 0.25;
    p.ground = !!floor(l, p.x, p.z, p.y);
  } else if (p.y >= c.top - 0.7 && (i.y > 0 || i.jump)) {
    if (transfer(g, { axis: 'z', edge: c.z, sign: c.side, top: c.top })) return 'pullup';
  }
  return c.type;
}
function locomotion(g, i, dt) {
  const { s, level: l } = g,
    p = s.p;
  p.reaching = false;
  p.wait = Math.max(0, p.wait - dt);
  p.flash = Math.max(0, p.flash - dt);
  if (p.hp <= 0) {
    recover(g);
    return 'startled';
  }
  const pool = l.pools.find((b) => inside(b, p.x, p.z)),
    water = pool?.y ?? -20;
  if (p.hang || p.pull || p.climb) {
    p.dive = p.y + 1.47 < water;
    p.air = clamp(p.air + dt * (p.dive ? -5.5 : 22), 0, 100);
    if (!p.air) hurt(g, 18);
    return climbStep(g, i, dt);
  }
  const dive = i.crouch || i.sink;
  p.swim =
    !!pool && p.vy < 4.1 && p.y <= water - 0.76 && water - (floor(l, p.x, p.z, water)?.top ?? -10) > 0.82;
  p.dive = p.swim && p.y < water - 1.47;
  p.air = clamp(p.air + dt * (p.dive ? -5.5 : 22), 0, 100);
  if (!p.air) hurt(g, 18);
  p.roll = Math.max(0, (p.roll || 0) - dt);
  if (i.hit && g.near && !p.roll) {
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
    if (p.pull) return 'pullup';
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
  if (i.roll && p.ground && !p.crawl && !p.swim && !p.roll && !p.wait) {
    p.roll = 0.48;
    p.wait = 0.83;
    p.rollYaw = moving ? Math.atan2(x, z) : p.yaw;
    p.action = 0;
  }
  if (p.roll) {
    p.yaw = p.rollYaw;
    x = Math.sin(p.yaw);
    z = Math.cos(p.yaw);
  }
  const speed = p.roll ? 7.6 : p.swim ? 4.1 : p.crawl ? 1.75 : i.slow ? 1.85 : i.run ? 7.3 : 4.85;
  if (moving && !p.jumpDir)
    p.yaw +=
      Math.atan2(Math.sin(Math.atan2(x, z) - p.yaw), Math.cos(Math.atan2(x, z) - p.yaw)) *
      Math.min(1, dt * 15);
  const alpha = 1 - Math.exp(-dt * (p.ground ? 21 : p.swim ? 9 : p.long ? 2.3 : 8));
  p.vx += (speed * x - p.vx) * alpha;
  p.vz += (speed * z - p.vz) * alpha;
  p.grace = p.ground ? 0.105 : p.grace - dt;
  if (i.jump && !p.roll) p.buffer = 0.105;
  else p.buffer = Math.max(0, (p.buffer || 0) - dt);
  if (p.buffer && p.grace > 0 && !p.swim && !p.crawl && !p.roll) {
    p.buffer = 0;
    p.action = 0;
    const runUp = i.run && Math.hypot(p.vx, p.vz) > 6.15 && x * p.vx + z * p.vz > 5.9;
    if (runUp) {
      p.vx = x * 8.5;
      p.vz = z * 8.5;
    }
    p.long = runUp;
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
  if (b && p.vy <= 0 && p.y <= b.top + (p.ground && b.slope ? 0.11 : 0.035)) {
    if (!p.ground && p.vy < -5 && !p.swim) {
      // Keep short drops safe. A hard landing at 18 costs 28 HP.
      if (p.vy < -14) hurt(g, Math.min(100, Math.ceil((-p.vy - 14) * 7)));
      land(g, i.run);
    }
    p.y = b.top;
    p.ground = true;
    p.vy = 0;
    p.jumpDir = null;
    p.long = false;
    if (b.type === 'slide') {
      p.vz = Math.max(p.vz, 5);
      p.sliding = 0.17;
    }
    if (b.type === 'break' && !(b.j in s.fallen)) {
      s.fallen[b.j] = 0;
      g.sound(s.id === 11 ? 'bell' + (b.j % 3) : 'crack');
    }
    if (s.race && b.flag === s.flags.length) s.flags.push(b.flag);
  } else p.ground = false;
  if (!p.ground && !p.wait && !p.swim && (i.grip || i.hit || (g.profile.assist && p.vy < 1 && moving))) {
    grab(g, false, !i.grip && !i.hit);
    if (p.hang) return 'hang';
  }
  if (p.y < (l.killY ?? -6) || !p.hp) {
    recover(g);
    return 'startled';
  }
  p.sliding = Math.max(0, (p.sliding || 0) - dt);
  if (p.swim) return p.dive ? 'dive' : 'swim';
  if (p.roll) return 'roll';
  if (p.sliding) return 'slide';
  if (!p.ground) return p.jumpDir || 'fall';
  if (p.crawl) return moving ? 'crawl' : 'crouch';
  if (b?.type === 'beam') return 'balance';
  if (!moving) return Math.hypot(p.vx, p.vz) > 1 ? 'brake' : s.time % 9 > 6 ? 'look' : 'idle';
  return i.slow ? 'walk' : i.run ? 'sprint' : 'run';
}
export function recover(g) {
  const { s } = g;
  const [x, z, y = 0, yaw = 0] = s.check;
  s.p = { ...fresh(x, z), y, yaw };
  s.yaw = yaw;
  s.pitch = 0.31;
  s.fallen = {};
  s.race = 0;
  if (s.escape && s.id === 8) s.check = [0, 72];
  s.surge = 0;
  g.nav = {};
  for (const a of s.locks)
    if (a.called) {
      a.stage = 0;
      a.paw = 0;
      a.through = false;
    }
  Object.assign(s.ted, { x: x + 0.75, z, y, leap: null, sleep: false, wait: 0 });
  g.level.recover?.(g);
  sync(g, 0);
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
  if (p.flash > 0 || (p.roll > 0.09 && p.roll < 0.43)) return;
  p.hp = Math.max(0, p.hp - n);
  p.flash = 1.65;
  p.strain = 4;
  g.pose('startled', 0.45);
  g.sound('clunk');
}
export function danger(g, dt) {
  const { s, level: l } = g,
    p = s.p;
  p.strain = Math.max(0, p.strain - dt);
  if (s.id === 10 && s.escape && p.z > 91 && p.z < 109 && p.y < -0.75 && s.surge > 7) {
    if (!p.flash) g.say('Strömung! An den Leitern kommst du ans Ufer.');
    hurt(g, 12);
  }
  const now = s.time;
  for (const h of l.traps) {
    const phase = (now + h.k) % 3.4,
      sw = Math.sin(now * 2.1);
    h.offset = 0;
    h.height = 0;
    h.dz = 0;
    h.active = phase > 2;
    h.warn = phase > 1 && phase < 2;
    let radius = 1.22;
    switch (h.type) {
      case 'poison':
        radius = 2.2;
        h.warn = phase > 0.65 && phase <= 2;
        break;
      case 'ice':
      case 'fall':
        h.height = phase < 2 ? 5 : Math.max(0, 5 - (phase - 2) * 11);
        h.active = h.height < 1.7;
        break;
      case 'rock':
        h.warn = phase < 0.95;
        h.dz = 3 - Math.max(0, phase - 0.95) * 4.5;
        h.active = !h.warn;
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
    if (h.warn && !h.sounded && distance(p, h) < 8) g.sound(h.type === 'poison' ? 'water' : 'creak');
    h.sounded = h.warn;
    if (
      Math.hypot(p.x - h.x - h.offset, p.z - h.z - h.dz) < radius &&
      (l.custom ? Math.abs(p.y - (h.y || 0)) : p.y) < 1.6 &&
      h.active
    )
      hurt(g, 22);
  }
  s.stun = Math.max(0, s.stun - dt);
  s.attack = Math.max(0, s.attack - dt);
  for (const e of l.enemies) {
    const ground = e.groundY ?? 0;
    e.x = (e.origin ?? 0) + (e.span ?? 4) * Math.sin(now * 0.87);
    e.y = ground + (e.type === 'beetle' ? 0.28 : 0.8);
    if (distance(e, p) < 1.38 && Math.abs(p.y - ground) < 1.2 && !s.stun) hurt(g, 18);
  }
  if (s.id === 8 && !s.locks[2].done && !s.stun && Math.abs(p.z - 61) < 8) {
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
  if (!l.custom && s.id >= 9 && p.z > 87 && s.locks[2].done && !s.escape) {
    s.escape = true;
    s.check = [0, 89];
    g.sound('crack');
    g.say(
      [
        'Die Wurzeln reissen!',
        'Eine Flutwelle! Auf die Platten!',
        'Die Glocken schwingen über dem Abgrund!',
        'Der Kristallsteg zerspringt!',
        'Steinschlag! Achte auf die Schatten.',
        'Das Grab stürzt ein. Zum Licht!',
      ][s.id - 9]
    );
    g.save();
  }
  if (!l.custom && s.escape && s.id >= 9) {
    s.surge = (s.surge || 0) + dt;
    if (s.id === 10 && s.surge >= 6 && s.surge < 6 + dt) {
      g.sound('water');
      g.say('Die Strömung wird stärker!');
    }
  }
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
  const previous = { x: p.x, y: p.y, z: p.z, ground: p.ground };
  const state = locomotion(g, i, dt);
  if (!p.action) p.pose = state;
  if (s.p === p) {
    updateInteraction(g, i, dt);
    advanceStride(g, previous, dt);
    if (p.climb) p.step += (p.y - previous.y) * (9 / 2.95);
    if (!p.swim) delete p.stroke;
    else {
      const speed = Math.hypot(p.x - previous.x, p.z - previous.z) / dt;
      p.stroke = clamp(speed / 1.35, 0, 1);
      p.swimPhase = (p.swimPhase || 0) + dt * (1.65 + 2.35 * p.stroke);
    }
  }
  companion(g, dt);
  danger(g, dt);
  l.afterStep?.(g, dt);
  const area = l.areas.find(
    (a) => inside(a, p.x, p.z) && p.y >= (a.minY ?? -Infinity) && p.y <= (a.maxY ?? Infinity)
  );
  if (s.p !== p) return;
  const name = !s.id && p.y > 2.8 && p.z < 6 ? 'Dachboden' : area?.name;
  if (name && !s.areas.includes(name)) {
    s.areas.push(name);
    g.area = { name, t: 3.3 };
    if (s.id && !l.custom && l.areas.indexOf(area) < 3) {
      const k = l.areas.indexOf(area);
      g.line(k);
      if (!g.shot && k > 0 && !s.locks[k].done && !s.locks.some((a) => a.time > 0)) {
        const q = l.locks[k];
        g.shot = { x: q.x, y: (q.y || 0) + 1.2, z: q.z, t: 1.75, overview: true };
      }
    }
    if (s.id && !l.custom && area && l.areas.indexOf(area) < 3 && s.locks[l.areas.indexOf(area) - 1]?.done) {
      const q = l.locks[l.areas.indexOf(area) - 1];
      if (!s.escape) s.check = [q.gx, q.end + 1.4];
      g.save();
    }
  }
  if (s.id === 1 && s.time > 4.35 && !s.tutorial) {
    s.tutorial = true;
    g.say('E · Benutzen     T · Ted rufen     R · Rollen     H · Hinweis');
  }
  if (s.id && !g.notice && s.time > 12 && !s.seen.includes(3)) g.line(3);
  if (s.id && !g.notice && s.time > 17 && !s.seen.includes(4)) g.line(4);
  g.near = nearby(g);
}

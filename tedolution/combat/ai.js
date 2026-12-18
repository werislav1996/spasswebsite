import { hostile } from './arsenal.js';
import { centre, clamp, distance } from './space.js';

function acquire(s, u) {
  let best = null,
    score = -Infinity;
  const friend = u.team === 'ted';
  for (const v of s.units) {
    if (v.dead || v.reserved || !hostile(u.team, v.team)) continue;
    const n = distance(u, v);
    if (n > u.sight || (v.cloaked && n > 4 && v.marked <= 0)) continue;
    if (friend && distance(v, s.player) > 34) continue;
    let value = 36 - n + (u.target === v.id ? 5 : 0) + (u.hunter === v.id ? u.threat : 0);
    if (v === s.player) value += 3 + s.difficulty;
    if (u.kind === 'martin') {
      if (v.radius > 0.8) value += 4;
      for (const a of s.units)
        if (a !== v && a.team === v.team && !a.dead && distance(v, a) < 4) value += 1.7;
    } else if (u.kind === 'diana')
      value += (v.spec.range < 5 ? 7 : 0) + (v.warning ? 7 : 0) + (distance(v, s.player) < 4 ? 8 : 0);
    else if (u.kind === 'lara') value += (v.spec.range > 8 ? 12 : 0) + (v.spec.elite ? 11 : 0);
    else if (u.team === 'iron') value += v.radius * 2.7;
    if (value <= score) continue;
    const visible = s.space.clear(centre(u, 0.76), centre(v));
    if (!visible && !(v.noise && n < u.hearing) && !(u.hunter === v.id && u.threat > 0) && n > 7) continue;
    if (!visible) value -= 13;
    if (value > score) {
      score = value;
      best = v;
    }
  }
  u.target = best?.id || 0;
  if (best) {
    u.lastKnown = { x: best.x, z: best.z };
    u.memory = s.time + 3.4;
    if (u.spec && u.spec.range > 8) u.cover = cover(s, u, best);
  }
  u.rethink = (distance(u, s.player) > 28 ? 0.47 : 0.19) + s.random() * 0.16;
}

function cover(s, u, v) {
  if (u.team !== 'ash' || u.spec.boss) return null;
  let point = null,
    dist = 9;
  for (const b of s.space.obstacles) {
    if (b.h < 0.85 || distance(u, b) > 10) continue;
    const side = Math.sign(b.z - v.z) || 1;
    const candidate = { x: b.x, z: b.z + side * (b.d / 2 + u.radius + 0.34) };
    const n = distance(u, candidate);
    if (n < dist && Math.abs(candidate.x) < 15 && !s.space.contact(candidate.x, candidate.z, u.radius, 0)) {
      dist = n;
      point = candidate;
    }
  }
  return point;
}

function steer(s, u, goal, speed, dt, face = true) {
  if (!u.repath || !u.nav || (!u.nav.hold && distance(u, u.nav) < 0.32)) {
    u.nav = u.lift > 0.7 ? goal : s.space.route(u, goal);
    u.repath = 0.31 + s.random() * 0.18;
  }
  let dx = u.nav.x - u.x,
    dz = u.nav.z - u.z;
  const len = Math.hypot(dx, dz);
  if (len < 0.04) return;
  dx /= len;
  dz /= len;
  if (face) u.yaw = Math.atan2(-dx, -dz);
  const step = Math.min(len, speed * dt);
  s.space.move(u, dx * step, dz * step);
}
function jump(u, v, seconds, height) {
  u.jump = { x: u.x, z: u.z, tx: v.x, tz: v.z, t: 0, seconds, height };
  u.jumpCD = 4.7;
}
function leap(s, u, dt) {
  const j = u.jump;
  j.t = Math.min(1, j.t + dt / j.seconds);
  u.lift = j.height * Math.sin(Math.PI * j.t);
  s.space.move(u, ((j.tx - j.x) * dt) / j.seconds, ((j.tz - j.z) * dt) / j.seconds);
  if (j.t === 1) {
    u.lift = 0;
    u.jump = null;
    s.space.place(u, u.x, u.z);
    s.event('step', u);
  }
}
function support(s, u, v, dt) {
  const p = s.player;
  const offset = { martin: [-3.1, 0.65], diana: [3.7, -1.4], lara: [-2.8, 4.7] }[u.kind];
  const [rx, rz] = offset || [0, 0],
    cs = Math.cos(p.yaw),
    sn = Math.sin(p.yaw);
  const post = u.post || (offset ? { x: p.x + rx * cs + rz * sn, z: p.z + rz * cs - rx * sn } : u.home);
  const dist = v ? distance(u, v) : Infinity;
  const away = distance(u, p) > 13 && offset && !u.post;
  if (
    u.kind === 'martin' &&
    !u.skillCD &&
    v &&
    s.squad.some((a) => !a.dead && (a.armor <= 1 || a.hp < a.maxHp * 0.65))
  ) {
    u.skillCD = 22;
    for (const a of s.squad)
      if (!a.dead && distance(u, a) < 13) {
        a.shield = 3;
        s.repair(a, 0.45);
      }
    s.event('shield', u);
  }
  if (u.kind === 'lara' && v && !u.skillCD) {
    v.marked = 6;
    u.skillCD = 9;
    u.cloaked = 4;
    s.event('mark', u, { target: v });
    s.event('cloak', u);
  }
  let goal = post;
  let pace = away ? 8.6 : u.kind === 'diana' ? 5.7 : 4.8;
  if (v && !away) {
    u.yaw = Math.atan2(u.x - v.x, u.z - v.z);
    const visible = s.space.clear(centre(u, 0.68), centre(v));
    if (u.kind === 'diana' && distance(v, p) < 14) {
      goal = dist > 2.2 ? v : null;
      if (!u.jumpCD && dist > 4 && dist < 10 && Math.abs(v.y - u.y) < 1.5) {
        jump(u, v, 0.55, 2.4);
        return;
      }
    } else if (!visible && offset) {
      goal = { x: clamp(post.x + u.flank * 4, -14, 14), z: post.z - 2 };
    } else if (u.kind === 'lara' && dist < 7) {
      goal = { x: post.x, z: post.z + 2 };
    }
    if (!u.cooldown && visible) {
      const n = u.kind;
      if ((n === 'diana' || n === 'martin') && dist < 2.6 + v.radius && Math.abs(v.y - u.y) < 1.7) {
        const axes = n === 'diana';
        u.weapon = u.blade;
        u.combo = (u.combo + 1) % 3;
        u.swingTime = axes ? 0.62 : 0.89;
        u.cooldown = u.swingTime;
        u.melee = 0.001;
        u.swingTarget = v.id;
        u.swing = { contactHit: false, duration: u.swingTime };
        s.event('melee', u, { target: v, weapon: u.blade });
      } else {
        u.weapon = n === 'diana' || (n === 'lara' && dist < 6) ? u.side : u.primary;
        u.cooldown = n === 'martin' ? 0.19 : n === 'diana' ? 0.54 : n === 'lara' ? 1.87 : 0.78;
        u.aim = true;
        s.shots.bot(u, centre(v), u.weapon, n === 'martin' ? 3.1 : n === 'lara' ? 32 : n === 'diana' ? 6 : 8);
      }
    }
  }
  u.state = v ? 'engage' : 'follow';
  if (goal && distance(u, goal) > 0.85) steer(s, u, goal, pace, dt, !v);
}
function ability(s, u, v) {
  const role = u.spec.role;
  if (u.skillCD) return;
  const troop = s.units.filter((a) => a !== u && !a.dead && a.team === u.team && distance(a, u) < 12);
  if (role === 'command') {
    for (const ally of troop) {
      ally.hunter = v.id;
      ally.threat = 22;
      ally.rage = 4;
      ally.rethink = 0;
    }
    u.skillCD = 7;
    s.event('mark', u, { target: v });
  } else if (role === 'priest' || role === 'repair') {
    const eligible = troop.filter((a) => role === 'priest' || a.spec.armor > 0);
    const a = eligible.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (!a) {
      u.skillCD = 1;
      return;
    }
    if (role === 'priest') {
      a.shield = 3;
      s.repair(a, 0.5);
    } else a.hp = Math.min(a.maxHp, a.hp + 45);
    u.skillCD = 5;
    s.event(role === 'priest' ? 'shield' : 'heal', u, { target: a });
  } else if (role === 'stealth') {
    u.cloaked = 3.4;
    u.skillCD = 8;
    s.event('cloak', u);
  } else if (role === 'brood' && u.summons < 2) {
    if (troop.length < 12) {
      s.spawn(0, u.x + 1, u.z);
      s.spawn(0, u.x - 1, u.z);
      u.summons++;
    }
    u.skillCD = 7;
  } else if (role === 'malachor' && u.phase >= 2) {
    if (troop.length === 0) {
      for (const side of [-1, 1]) {
        const shade = s.spawn(8, u.x + side * 3, u.z + 1);
        shade.cloaked = 2;
        shade.marked = 2;
        shade.armor = 0;
        shade.hp = shade.maxHp = 74;
      }
    }
    if (u.phase === 3) {
      u.shield = 3;
      s.event('shield', u);
    }
    u.skillCD = u.phase === 2 ? 14 : 10;
  }
}

function pattern(u, n) {
  const { role, range } = u.spec;
  const plans = {
    gromm:
      u.phase > 1 ? ['charge', 'sweep', 'cannon', 'charge', 'stomp'] : ['charge', 'stomp', 'sweep', 'cannon'],
    vorax:
      u.phase > 1 ? ['summon', 'charge', 'quake', 'spit', 'charge'] : ['quake', 'charge', 'summon', 'spit'],
    malachor:
      u.phase === 3
        ? ['rupture', 'cut', 'pulse', 'sweep', 'rupture', 'charge']
        : u.phase === 2
          ? ['charge', 'cut', 'sweep', 'orb', 'cut']
          : ['cannon', 'cut', 'pulse', 'stomp'],
  };
  if (plans[role]) {
    const action = plans[role][u.attacks % plans[role].length];
    if (['stomp', 'sweep', 'cut', 'quake'].includes(action) && n > 9 && u.attacks % 2 === 1) return 'charge';
    return action;
  }
  if (role === 'tank' && n < 5) return 'stomp';
  if (role === 'ram' && n > 3 && n < 14) return 'charge';
  if (role === 'tremor') return 'stomp';
  if (range > 8) return role;
  return role === 'crush' ? 'smash' : 'cut';
}
function begin(s, u, v, action, n) {
  const boss = u.spec.boss;
  const aoe = { stomp: boss ? 6.2 : 4, sweep: 6.6, quake: 7.5, rupture: 10.3 }[action];
  const ranged = !aoe && !['cut', 'charge', 'smash', 'summon'].includes(action);
  const radius =
    aoe ||
    (action === 'charge'
      ? 17
      : ranged
        ? boss
          ? 44
          : u.spec.range
        : action === 'summon'
          ? 38
          : u.spec.range);
  if (n > radius + v.radius || !s.space.clear(centre(u, 0.7), centre(v))) return false;
  if (
    v === s.player &&
    !ranged &&
    !boss &&
    s.units.filter((a) => a.warning > 0 && a.windup?.target === v).length >= 2 + s.difficulty
  )
    return false;
  const heavy = !!aoe || ['charge', 'smash', 'sniper', 'tank', 'cannon', 'pulse', 'orb'].includes(action);
  const duration =
    (action === 'rupture'
      ? 1.52
      : action === 'sniper'
        ? 1.34
        : heavy
          ? 0.94
          : boss
            ? 0.75
            : ranged
              ? 0.45
              : 0.56) * [1.17, 1, 0.92, 0.84][s.difficulty];
  const goal = centre(v);
  u.heavy = heavy;
  u.telegraph = heavy || (!ranged && action !== 'summon');
  u.warning = duration;
  u.attack = 0.001;
  u.windup = { target: v, action, goal, radius, aoe, ranged, duration, heavy };
  u.state = 'warning';
  u.aim = ranged;
  s.event('warn', u, { target: v, duration, heavy, radius, action, tx: goal.x, ty: goal.y, tz: goal.z });
  return true;
}
function release(s, u) {
  const { target: v, action, goal, radius, aoe, ranged, heavy } = u.windup;
  const power = u.spec.damage;
  u.windup = null;
  u.attacks++;
  u.attack = 0;
  u.aim = false;
  u.cooldown =
    u.spec.period * [1.2, 1, 0.87, 0.73][s.difficulty] * (u.rage ? 0.6 : 1) * (u.phase > 1 ? 0.77 : 1);
  if ((u.kind === 15 || (u.kind === 26 && u.phase >= 2)) && u.attacks % 2) u.cooldown = 0.24;
  if (u.spec.boss) {
    u.weak = u.kind === 25 ? 1.55 : 0.78;
    u.shield = 0;
  }
  if (action === 'charge') {
    u.dash = { x: -Math.sin(u.yaw), z: -Math.cos(u.yaw), left: 0.79, hits: new Set() };
  } else if (action === 'summon') {
    if (s.units.filter((a) => !a.dead && a.team === u.team).length < 9) {
      for (const k of [-1, 1]) s.spawn(u.phase === 1 ? 0 : 1, u.x + 3 * k, u.z);
    }
  } else if (aoe) {
    s.shots.blast(u, { x: u.x, y: u.y + 0.45, z: u.z }, radius, power, u.weapon, null, {
      heavy: true,
      melee: true,
      push: 6,
    });
  } else if (ranged) {
    s.shots.bot(u, goal, u.weapon, power, action);
    if (action === 'orb' || action === 'pulse')
      for (const delta of [-2.5, 2.5])
        s.shots.bot(u, { ...goal, x: goal.x + delta }, u.weapon, power * 0.72, action);
  } else {
    s.event('melee', u, { target: v, weapon: u.blade });
    s.event('strike', u, { weapon: u.blade });
    if (!v.dead && distance(u, v) < radius + v.radius + 0.37 && s.space.clear(centre(u), centre(v))) {
      s.damage(v, u, power, { melee: true, heavy, push: heavy ? 4 : 0.6, weapon: u.blade });
    }
  }
}
function assault(s, u, v, dt) {
  const spec = u.spec,
    n = distance(u, v),
    role = spec.role;
  u.yaw = Math.atan2(u.x - v.x, u.z - v.z);
  ability(s, u, v);
  if (role === 'dive') {
    const h = n < 3.8 ? 0.51 : 2.35 + Math.sin(s.time * 3) * 0.55;
    u.lift += (h - u.lift) * Math.min(1, dt * 6);
  }
  if (role === 'leap' && !u.jumpCD && n > 3.6 && n < 9) {
    jump(u, v, 0.63, 2.2);
    return;
  }
  if (role === 'pack' && !u.jumpCD && n > 3) {
    const dx = -Math.sin(u.yaw),
      dz = -Math.cos(u.yaw);
    const ledge = s.space.contact(u.x + dx * 0.95, u.z + dz * 0.95, u.radius, 0);
    if (ledge && ledge.h < 1.6 && !s.space.contact(u.x + dx * 3.3, u.z + dz * 3.3, u.radius, 0)) {
      jump(u, { x: u.x + dx * 3.3, z: u.z + dz * 3.3 }, 0.82, ledge.h + 0.48);
      return;
    }
  }
  if (!u.cooldown && !u.suppressed && begin(s, u, v, pattern(u, n), n)) return;
  const close = spec.range < 8 || spec.boss;
  const visible = s.space.clear(centre(u, 0.7), centre(v));
  let goal = v;
  if (!close && visible) {
    if (u.cover && (u.suppressed || u.hp < u.maxHp * 0.3) && u.cooldown > 0.6) goal = u.cover;
    else if (n < spec.range * 0.29) goal = { x: u.x + Math.sin(u.yaw) * 4, z: u.z + Math.cos(u.yaw) * 4 };
    else if (n < spec.range * 0.79) {
      if (u.team !== 'ash') return;
      goal = { x: u.x + u.flank * 3, z: u.z + 0.35 };
      if (Math.abs(u.x) > 13) u.flank = -Math.sign(u.x);
    }
  } else if (close && n < spec.range * 0.74 + v.radius) return;
  else if ((role === 'pack' || role === 'stealth') && n > 5.35 && n < 13) {
    goal = { x: v.x + u.flank * (role === 'stealth' ? 4 : 2.2), z: v.z + Math.sin(u.id) * 1.4 };
  }
  u.state = goal === u.cover ? 'cover' : 'pursue';
  steer(s, u, goal, spec.speed * (u.phase > 1 ? 1.36 : 1) * (u.suppressed ? 0.57 : 1), dt, false);
}
function separate(s, u, dt) {
  if (u.lift > 0.7 || u.spec?.boss) return;
  for (const v of s.units) {
    if (v === u || v.dead || v.lift > 0.7 || Math.abs(u.x - v.x) > 4 || Math.abs(u.z - v.z) > 4) continue;
    const r = (u.radius + v.radius) * (v === s.player && !u.spec ? 1.52 : 0.89);
    const dist = distance(u, v);
    if (dist >= r) continue;
    const force = ((r - dist) * Math.min(1, dt * 9)) / (dist || 1);
    s.space.move(u, (dist ? u.x - v.x : u.flank) * force, (u.z - v.z) * force);
  }
}
export function think(s, u, dt) {
  if (u.climb > 0) {
    u.climb = Math.max(0, u.climb - dt / 1.25);
    u.lift = -1.8 * u.climb + 1.42 * Math.sin(Math.PI * u.climb);
    u.stride += dt * 2.8;
    if (!u.climb) {
      u.lift = 0;
      s.event('step', u);
    }
    return;
  }
  if (u.stun || u.reserved) return;
  if (u.jump) {
    leap(s, u, dt);
    return;
  }
  if (u.dash) {
    const dash = u.dash,
      x = u.x,
      z = u.z;
    s.space.move(u, dash.x * dt * 19, dash.z * dt * 19);
    for (const a of s.units)
      if (
        !a.dead &&
        hostile(u.team, a.team) &&
        !dash.hits.has(a.id) &&
        distance(u, a) < u.radius + a.radius + 0.58 &&
        s.space.clear(centre(u), centre(a))
      ) {
        dash.hits.add(a.id);
        s.damage(a, u, u.spec.damage, { melee: true, heavy: true, push: 9 });
      }
    dash.left -= dt;
    if (dash.left <= 0 || Math.hypot(x - u.x, z - u.z) < dt * 3) {
      u.dash = null;
      u.weak = 1.35;
    }
    return;
  }
  if (u.windup) {
    u.warning = Math.max(0, u.warning - dt);
    u.attack = 1 - u.warning / u.windup.duration;
    if (!u.warning) release(s, u);
    return;
  }
  if (u.melee && u.swingTime) {
    const prev = u.melee;
    u.melee += dt / u.swingTime;
    const v = s.get(u.swingTarget);
    if (prev < 0.46 && u.melee >= 0.46) s.event('strike', u, { weapon: u.blade });
    if (
      prev < 0.46 &&
      u.melee >= 0.46 &&
      v &&
      !v.reserved &&
      !v.dead &&
      distance(u, v) < 3.2 + v.radius &&
      s.space.clear(centre(u), centre(v))
    ) {
      s.damage(v, u, (u.kind === 'diana' ? 15 : 18) * (1 + s.buffs.support * 0.16), {
        melee: true,
        weapon: u.blade,
      });
    }
    if (u.melee >= 1) {
      u.melee = 0;
      u.swing = null;
      u.weapon = u.primary;
    }
    return;
  }
  if (!u.rethink || (u.target && (!s.get(u.target) || s.get(u.target).dead))) acquire(s, u);
  const v = s.get(u.target);
  if (!u.spec) support(s, u, v, dt);
  else if (v && !v.dead) assault(s, u, v, dt);
  else if (u.lastKnown && u.memory > s.time && distance(u, u.lastKnown) > 0.7) {
    u.state = 'search';
    steer(s, u, u.lastKnown, u.spec.speed, dt);
  } else u.state = 'idle';
  separate(s, u, dt);
}

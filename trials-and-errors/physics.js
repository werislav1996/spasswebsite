// Newton–Euler in SI units, y up. Positive pitch raises the front wheel.
(function (root) {
  'use strict';
  const dt = 1 / 240,
    skillTicks = 30 / dt,
    holdTicks = 96,
    R = 0.345,
    TAU = 2 * Math.PI,
    clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // ECMAScript allows different last bits for Math.sin/cos. In long replays
  // these can change a tyre contact. Use identical binary64 operations for
  // angles in both the browser and the offline solver (Taylor through x^19).
  function sin(angle) {
    let x = angle - TAU * Math.round(angle / TAU);
    if (x > Math.PI / 2) x = Math.PI - x;
    if (x < -Math.PI / 2) x = -Math.PI - x;
    const u = x * x;
    let p = -1 / 121645100408832000;
    p = 1 / 355687428096000 + u * p;
    p = -1 / 1307674368000 + u * p;
    p = 1 / 6227020800 + u * p;
    p = -1 / 39916800 + u * p;
    p = 1 / 362880 + u * p;
    p = -1 / 5040 + u * p;
    p = 1 / 120 + u * p;
    p = -1 / 6 + u * p;
    return x * (1 + u * p);
  }
  const cos = (angle) => sin(angle + Math.PI / 2);
  const grip = { i: 0.46, w: 0.94, s: 0.88, r: 1.05, t: 1.17, b: 0.97, l: 1.28 };
  const classic = typeof module !== 'undefined' ? require('./classic/physics.js') : root.ClassicTrialPhysics;
  const mobile = 'ohpvmnudaq';
  function platform(s, time, state) {
    if (state) time -= state.phaseStart || 0;
    const { type, x, y, X, Y } = s;
    if (type === 'm' || type === 'd' || type === 'a') {
      // Suspended cargo, moving deck or tram. Horizontal speed enters tyre slip.
      const rate = s.rate ?? (type === 'm' ? 1.32 : 0.84),
        phase = rate * time + s.idx * 0.72;
      const arm = type === 'm' ? 0.66 : type === 'd' ? 0.57 : 0.76;
      const dx = arm * sin(phase),
        vx = arm * rate * cos(phase);
      const lift = type === 'm' ? 0.22 : type === 'd' ? 0.19 : 0;
      const dy = lift * cos(2 * phase),
        vy = -2 * lift * rate * sin(2 * phase);
      return { type, x: x + dx, X: X + dx, y: y + dy, Y: Y + dy, vx, VX: vx, vy, VY: vy };
    }
    if ('nuq'.includes(type)) {
      const start = state?.triggers?.[s.idx];
      if (start == null) return s;
      const age = Math.max(0, state.time - start),
        duration = type === 'n' ? 0.58 : 1.18;
      const t = clamp(age / duration, 0, 1),
        r = type === 'n' ? 0.135 : type === 'u' ? 0.34 : 0.25;
      const dy = type === 'n' ? -r * t * t * (3 - 2 * t) : -r * sin(t * Math.PI);
      const vy =
        t >= 1 ? 0 : (type === 'n' ? -r * 6 * t * (1 - t) : -r * Math.PI * cos(t * Math.PI)) / duration;
      if (type === 'u') return { type, x, X, y: y - dy, Y: Y + dy, vy: -vy, VY: vy };
      return { type, x, X, y: y + dy, Y: Y + dy, vy, VY: vy };
    }
    if (type === 'o') {
      const speed = s.rate ?? 1.3,
        angle = speed * time + x * 0.31;
      const cx = (x + X) / 2,
        cy = (y + Y) / 2;
      const dx = ((X - x) * cos(angle) - (Y - y) * sin(angle)) * 0.5;
      const dy = ((Y - y) * cos(angle) + (X - x) * sin(angle)) * 0.5;
      return {
        type,
        x: cx - dx,
        y: cy - dy,
        X: cx + dx,
        Y: cy + dy,
        vx: dy * speed,
        VX: -dy * speed,
        vy: -dx * speed,
        VY: dx * speed,
      };
    }
    if (!['h', 'p', 'v'].includes(type)) return s;
    const freq = s.rate ?? (type === 'v' ? 1.55 : 1.15),
      amp = s.amp ?? (type === 'v' ? 0.29 : type === 'h' ? 0.19 : 0.48);
    const a = time * freq + x * 0.27,
      v = amp * sin(a),
      dv = amp * freq * cos(a);
    // The pivot rotates around its centre. Its end height is also used by the renderer.
    if (type === 'p') return { x, y: y - v, X, Y: Y + v, vy: -dv, VY: dv, type };
    return { x, y: y + v, X, Y: Y + v, vy: dv, VY: dv, type };
  }
  // Reuse the same two contact samples. Unlike wheel.down (also true at
  // spawn), loaded always means the solver applied a load in this step.
  function clearContact(c) {
    c.loaded = c.powered = c.braking = false;
    c.type = '';
    c.segment = -1;
    c.x = c.y = c.nx = c.ny = c.load = c.slip = c.impact = 0;
    return c;
  }
  function spray(s, i) {
    const c = s.wheels[i].contact;
    if (s.wreck || !c?.loaded) return false;
    return i ? c.braking && c.slip < -1.2 : c.powered && s.gas > 0.12 && c.slip > 1.2;
  }
  function material(type) {
    if (type === 'i') return 'ice';
    if ('wkqu'.includes(type)) return 'wood';
    if ('smnahdopvl'.includes(type)) return 'metal';
    if ('tjbz'.includes(type)) return 'rubber';
    return 'gravel';
  }
  // Visual response only. The wheel needs sustained unloading to rearm:
  // clipping the damper force to zero on rebound is not a second landing.
  function compression(age) {
    const t = clamp(age <= 11 ? age / 11 : (53 - age) / 42, 0, 1);
    return t * t * (3 - 2 * t);
  }
  function suspensionPose(w, tick) {
    if (w.contact.loaded) {
      if (w.free >= 10 && (tick - w.landed > 53 || w.free >= 29)) {
        w.landed = tick;
        w.strength = 0;
      }
      w.free = 0;
    } else w.free++;
    const age = tick - w.landed;
    if (age <= 11 && w.contact.loaded)
      w.strength = Math.max(w.strength, Math.min(1, w.contact.impact * 0.09 + w.travel * 2.3));
    w.compression = w.strength * compression(age);
    w.follow = w.strength * compression(age - 6);
  }
  function reset(s) {
    if (s.track.classic) return classic.reset(s);
    const p = s.track.cps[s.cp];
    Object.assign(s, {
      x: p.x,
      y: p.y + 0.705,
      vx: 0,
      vy: 0,
      a: 0,
      w: 0,
      lean: 0,
      shift: 0,
      gas: 0,
      wheels: [0, 1].map(() => ({
        travel: 0.055, spin: 0, angle: 0, down: true, load: 0,
        contact: clearContact({}),
        free: 0, landed: -60, strength: 0, compression: 0, follow: 0,
      })),
      air: 0,
      ground: 2,
      wreck: false,
      fall: 0,
      wheelStart: null,
      phaseStart: s.time,
      triggers: {},
      lane: 0,
      nextFork: (s.track.forks || []).filter((f) => f.merge < p.x).length,
      aligned: false,
      tech: false,
      hits: s.track.rule === 'safe' ? 0 : s.savedHits || 0,
      steady: 0,
      lastZone: 0,
      reward: s.track.rule !== 'safe' && !!s.track.all && s.savedHits === s.track.all,
      touchTime: -1,
      choice: 0,
      distanceOnZone: 0,
      loop: (s.track.loops || []).filter((l) => l.x < p.x).length,
      stage: 0,
      impact: 0,
      surface: 'c',
      slip: 0,
      lastLanding: 0,
      flight: null,
      doll: null,
    });
    if (s.track.target) {
      s.attempt = { hold: 0 };
      s.stats[s.track.skill] = 0;
    }
    return s;
  }
  function create(track, bike) {
    if (track.classic) return classic.create(track, bike);
    return reset({
      track,
      bike,
      time: 0,
      ticks: 0,
      cp: 0,
      splits: [],
      faults: 0,
      finished: false,
      stats: { wheelie: 0, jump: 0, back: 0, front: 0, tricks: 0, balance: 0, slow: 0, precision: 0, braking: 0 },
    });
  }
  function retry(s) {
    if (s.track.classic) return classic.retry(s);
    if (!s.wreck) s.faults++;
    return reset(s);
  }
  function com(s) {
    return (s.lean * 0.42 * 72) / (s.bike.mass + 72) - 0.034;
  }
  function point(s, u, v) {
    const c = cos(s.a),
      t = sin(s.a);
    u -= com(s);
    return { x: s.x + c * u - t * v, y: s.y + t * u + c * v };
  }
  // Axles follow an inclined telescopic fork and a radius-constrained swingarm.
  function axle(b, i, z) {
    return i
      ? { x: b.half - 0.26 * z, y: -0.42 + z }
      : { x: -b.half + 0.59 - Math.sqrt(0.59 ** 2 + 0.15 ** 2 - (0.15 - z) ** 2), y: -0.42 + z };
  }
  function pose(s) {
    const l = s.lean;
    return {
      hip: point(s, -0.18 + 0.27 * l, 0.24 + 0.045 * l * l),
      shoulder: point(s, 0.055 + 0.42 * l, 0.69 - 0.105 * l * l),
      head: point(s, 0.135 + 0.46 * l, 0.935 - 0.12 * l * l),
      hand: point(s, 0.43, 0.42),
      foot: point(s, -0.09, -0.18),
    };
  }
  function joint(a, b, len, bend) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.max(0.001, Math.hypot(dx, dy));
    const k = (bend * Math.sqrt(Math.max(0.002, len * len - d * d * 0.25))) / d;
    return { x: (a.x + b.x) / 2 - dy * k, y: (a.y + b.y) / 2 + dx * k };
  }
  function skeleton(p) {
    const { hip, shoulder, head, hand, foot } = p;
    const pts = [hip, shoulder, head];
    for (let i = 0; i < 2; i++)
      pts.push(joint(shoulder, hand, 0.296, -1), { ...hand }, joint(hip, foot, 0.31, 1), { ...foot });
    return pts;
  }
  const links = [
    [0, 1],
    [1, 2],
    [1, 3],
    [3, 4],
    [0, 5],
    [5, 6],
    [1, 7],
    [7, 8],
    [0, 9],
    [9, 10],
    [0, 2],
  ];
  function crash(s) {
    if (s.wreck || s.finished) return;
    s.wreck = true;
    if (s.track.target) s.attempt = { hold: 0 };
    for (const w of s.wheels) {
      clearContact(w.contact);
      w.compression = w.follow = w.strength = 0;
    }
    s.faults++;
    s.fall = 0;
    const pts = skeleton(pose(s));
    pts.forEach((p, i) => {
      p.vx = s.vx - (p.y - s.y) * s.w + sin(i * 7) * 1.3;
      p.vy = s.vy + (p.x - s.x) * s.w + 2.5 + cos(i) * 1.5;
    });
    s.doll = { pts, lengths: links.map(([a, b]) => Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y)) };
  }
  function advanceDoll(s, parts) {
    const { pts, lengths } = s.doll;
    for (const p of pts) {
      p.ox = p.x;
      p.oy = p.y;
      p.vy -= 9.81 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    for (let it = 0; it < 5; it++) {
      links.forEach(([i, j], n) => {
        const a = pts[i],
          b = pts[j],
          x = b.x - a.x,
          y = b.y - a.y;
        const k = 0.5 * (1 - lengths[n] / (Math.hypot(x, y) || 1));
        a.x += x * k;
        a.y += y * k;
        b.x -= x * k;
        b.y -= y * k;
      });
      for (const [i, p] of pts.entries())
        for (const f of parts) {
          if (p.x < f.x || p.x > f.X || f.type === 'l') continue;
          const y = f.y + ((f.Y - f.y) * (p.x - f.x)) / (f.X - f.x) + (i === 2 ? 0.195 : 0.068);
          if (p.y < y && p.y > y - 0.6) {
            p.y = y;
            p.x += (p.ox - p.x) * 0.08;
          }
        }
    }
    for (const p of pts) {
      p.vx = clamp((p.x - p.ox) * 239.85, -32, 32);
      p.vy = clamp((p.y - p.oy) * 239.85, -32, 32);
    }
  }
  function nearby(s) {
    const near = [],
      l = s.track.loops?.[s.loop];
    // A crossover has two lanes at the same elevation. Switch the live rail only
    // after physically passing the top and then the descending side of the loop.
    if (l) {
      if (s.stage === 0 && s.y > l.y + l.r && s.x > l.x) s.stage = 1;
      if (s.stage === 1 && s.x < l.x && s.y > l.y + l.r) s.stage = 2;
      if (s.stage === 2 && s.y < l.y + l.r * 0.45 && s.x < l.x) s.stage = 3;
      if (s.stage === 3 && s.x > l.x + 0.95) {
        s.stage = 0;
        s.loop++;
      }
    }
    const a = s.track.loops?.[s.loop];
    const fork = s.track.forks?.[s.nextFork];
    if (fork) {
      if (s.x > fork.merge + 1.5) {
        s.lane = 0;
        s.nextFork++;
      } else if (!s.lane && s.x + s.bike.half >= fork.x - 0.24) {
        const front = point(s, s.bike.half, -0.37);
        s.lane = front.y >= fork.y + 0.15 && s.y >= fork.y + 0.2 ? 1 : -1;
        s.choice = s.lane;
      }
    }
    const list = s.track.bins?.[Math.floor(s.x / 5)] || s.track.parts;
    for (const p of list) {
      if (p.lane && p.lane !== (p.fork === s.nextFork ? s.lane || -1 : -1)) continue;
      if (Math.min(p.x, p.X) > s.x + 2.5 || Math.max(p.x, p.X) < s.x - 2.5) continue;
      if (p.type === 'l') {
        if (p.loop !== s.loop || (s.stage < 2 && p.j > 53) || (s.stage >= 2 && p.j < 24)) continue;
      } else if (a && Math.abs(p.x - a.x) < 0.01 && s.stage < 3) continue;
      else if (a && Math.abs(p.X - a.x) < 0.01 && s.stage >= 2) continue;
      if (mobile.includes(p.type)) {
        const moved = platform(p, s.time, s);
        if (moved !== p) {
          moved.idx = p.idx;
          moved.star = p.star;
          moved.lane = p.lane;
        }
        near.push(moved);
      } else near.push(p);
    }
    return near;
  }
  function contact(parts, x, y, r) {
    let best = null,
      min = r;
    for (const p of parts) {
      const dx = p.X - p.x,
        dy = p.Y - p.y,
        u = clamp(((x - p.x) * dx + (y - p.y) * dy) / (dx * dx + dy * dy), 0, 1);
      const rx = x - p.x - u * dx,
        ry = y - p.y - u * dy,
        d = Math.sqrt(rx * rx + ry * ry);
      if (d >= min || d < 1e-6) continue;
      min = d;
      best = {
        u,
        nx: rx / d,
        ny: ry / d,
        depth: r - d,
        vx: p.vx ? p.vx + (p.VX - p.vx) * u : 0,
        vy: p.vy ? p.vy + (p.VY - p.vy) * u : 0,
        type: p.type,
        part: p,
      };
    }
    return best;
  }
  // A bonus is earned by contacts, never by passing a horizontal coordinate.
  // Stage-local progress is restored on a retry. Only crossing the finish banks it.
  function contract(s, zone, rear, front, gas, brake) {
    const rule = s.track.rule;
    if (!zone) {
      s.steady = 0;
      s.lastZone = 0;
      s.distanceOnZone = 0;
      s.touchTime = -1;
      return;
    }
    const start = !(s.lastZone & zone);
    if (start) {
      s.distanceOnZone = 0;
      s.steady = 0;
      s.touchTime = s.time;
      s.firstAxle = rear ? 0 : 1;
    }
    s.lastZone = zone;
    s.distanceOnZone += Math.max(0, s.vx) * dt;
    s.steady += dt;
    let good = false;
    switch (rule) {
      case 'both':
        good = !!(rear & front);
        break;
      case 'rear':
        good = !!rear;
        break;
      case 'rearFirst':
        good = !!rear && s.firstAxle === 0;
        break;
      case 'roll':
        if (gas > 0.08) s.distanceOnZone = 0;
        good = s.distanceOnZone >= 5;
        break;
      case 'stop':
        if (Math.abs(s.vx) > 0.7) s.steady = 0;
        good = s.steady > 0.23;
        break;
      case 'coast':
        if (gas > 0.08 || brake > 0.1) s.distanceOnZone = 0;
        good = s.distanceOnZone >= 2.5;
        break;
      case 'forkLanding':
        // Judge the first impact, before the suspension settles. Rolling over
        // a strip or touching it with the other axle later cannot repair a miss.
        good = start && s.air > 0.12 && s.impact < 10 && cos(s.a) > 0.9;
        break;
      case 'upper':
        good = s.choice === 1;
        break;
      case 'fast':
        good = s.vx > 10;
        break;
      case 'gentle':
        good = s.impact <= 6.5 && start && s.air > 0.045;
        break;
      case 'level':
        good = !!(front && rear) && s.time - s.touchTime <= 0.1;
        break;
      case 'air':
        good = start && s.air > 0.24;
        break;
      case 'jump':
        good = start && s.air > 0.45;
        break;
      case 'safe':
        good = s.faults === 0;
        break;
      case 'wheel':
        good = !!rear && !s.wheels[1].down && sin(s.a) > 0.15;
        break;
      case 'touch':
        good = true;
        break;
      default:
        throw Error('Unknown contract ' + rule);
    }
    if (good) s.hits |= zone;
    s.reward = s.hits === s.track.all;
  }
  // The landing or stop is measured once. Only a completed attempt banks points.
  function measure(s, previousX) {
    const a = s.attempt,
      { skill, gate, target, parts } = s.track;
    if (a.tick != null) return;
    const apron = parts.at(-1);
    if (skill === 'precision') {
      if (!s.ground || !s.wheels.some((w) => w.contact.segment === apron.idx)) return;
      // s.air and s.flight still describe the uninterrupted flight before this contact.
      if (!(s.air > 0.12 && s.flight?.x < apron.x)) a.reason = 'flight';
      else if (s.impact >= 10) a.reason = 'impact';
      else if (cos(s.a) < 0.9) a.reason = 'angle';
    } else {
      if (a.entry == null && previousX < gate && s.x >= gate) {
        a.entry = s.vx;
        a.entryTick = s.ticks;
        if (a.entry < 8) a.reason = 'slow';
      }
      const stable =
        a.entry != null && s.x > apron.x && s.ground === 2 && Math.abs(s.vx) < 0.45 && cos(s.a) > 0.96;
      a.hold = stable ? a.hold + 1 : 0;
      if (a.hold < holdTicks) return;
      s.finished = true;
      s.finish = s.time;
    }
    a.tick = s.ticks;
    a.x = s.x;
    a.offset = a.x - target.center;
    if (a.x < target.center - target.radius || a.x > target.center + target.radius)
      a.reason ??= 'outside';
  }
  function step(s, gas = 0, brake = 0, lean = 0, coasting = false) {
    if (s.track.classic) return classic.step(s, gas, brake, lean, coasting);
    if (s.finished && !coasting) return;
    s.time = ++s.ticks * dt;
    const parts = nearby(s),
      b = s.bike,
      m = b.mass + 72,
      I = m * (0.352 + 0.048 * s.lean * s.lean) * (b.half / 0.72) ** 2;
    if (s.wreck) {
      s.fall += dt;
      if (s.fall < 3) advanceDoll(s, parts);
      gas = brake = lean = 0;
      if (s.fall > 2) return;
    }
    const prev = s.lean,
      oldI = I;
    s.lean += clamp(lean - s.lean, -7.2 * dt, 7.2 * dt);
    const delta = (s.lean - prev) / dt,
      shiftV = (delta * 0.42 * 72) / m;
    const c = cos(s.a),
      t = sin(s.a),
      cx = com(s);
    s.gas += clamp(gas - s.gas, -dt * 16, dt * 11);
    let fx = -0.48 * s.vx * Math.abs(s.vx) - 1.8 * s.vx,
      fy = -9.81 * m,
      tau = -s.w * 8;
    // Reaction to torso motion. No target pitch or pitch correction.
    tau -= ((delta - s.shift) * 1.7) / dt;
    s.shift = delta;
    let down = 0,
      zone = 0,
      rear = 0,
      front = 0;
    s.impact = 0;
    s.slip = 0;
    for (let i = 0; i < 2; i++) {
      const w = s.wheels[i],
        ax = axle(b, i, 0),
        u = ax.x - cx,
        v = ax.y;
      const rx = c * u - t * v,
        ry = t * u + c * v;
      const hit = contact(parts, s.x + rx, s.y + ry, R);
      const inertia = i ? 0.62 : 0.79;
      const motor = i
        ? 0
        : b.torque *
          (1 + (b.burst || 0) * clamp(1 - Math.abs(s.vx) / 9, 0, 1)) *
          s.gas *
          clamp(1 - ((Math.max(w.spin, 0) * R) / b.speed) ** 2, 0, 1);
      const drag = (i ? 0.042 : 0.32 + 1.1 * (1 - s.gas)) * w.spin;
      const braking =
        Math.sign(w.spin) * Math.min((Math.abs(w.spin) * inertia) / dt, brake * (i ? 355 : 275));
      const drive = motor - drag - braking;
      w.spin += (drive / inertia) * dt;
      tau += drive;
      w.down = false;
      w.load = 0;
      if (hit) {
        const { nx, ny, depth, type } = hit;
        const axis = ny * c - nx * t - (i ? 0.26 : 0.21) * (nx * c + ny * t);
        const travel = clamp(depth / Math.max(axis, 0.55), 0, 0.245);
        const at = axle(b, i, travel),
          x = c * (at.x - cx) - t * at.y,
          y = t * (at.x - cx) + c * at.y;
        const vx = s.vx - s.w * y - c * shiftV - hit.vx,
          vy = s.vy + s.w * x - t * shiftV - hit.vy;
        const vn = vx * nx + vy * ny;
        const bump = Math.max(0, depth - 0.17);
        const normal = clamp(
          (type === 'j' ? 0.72 : type === 't' ? 0.93 : 1) * b.k * travel +
            105000 * bump -
            (b.d + 9000 * bump) * vn,
          0,
          21500
        );
        const slip = w.spin * R - vx * ny + vy * nx + (type === 'b' ? 3.7 : type === 'z' ? -2.9 : 0);
        const max = normal * b.grip * (grip[type] || 1);
        const traction = clamp(
          slip / (dt * ((R * R) / inertia + 1 / m + (x * nx + y * ny) ** 2 / I)),
          -max,
          max
        );
        w.spin -= ((traction * R) / inertia) * dt;
        const X = nx * normal + ny * traction,
          Y = ny * normal - nx * traction;
        fx += X;
        fy += Y;
        tau += x * Y - y * X;
        w.travel = travel;
        w.load = normal;
        w.down = normal > 1;
        if (w.down) {
          down++;
          const part = hit.part;
          if (part.star) {
            zone |= part.star;
            if (i) front |= part.star;
            else rear |= part.star;
          }
          if ('nuq'.includes(type) && s.triggers[part.idx] == null) {
            s.triggers = { ...s.triggers, [part.idx]: s.time };
          }
          if (!s.wreck) {
            const sample = w.contact;
            sample.loaded = true;
            sample.type = type;
            sample.segment = part.idx;
            sample.x = part.x + hit.u * (part.X - part.x);
            sample.y = part.y + hit.u * (part.Y - part.y);
            sample.nx = nx;
            sample.ny = ny;
            sample.load = normal;
            sample.slip = slip;
            sample.impact = Math.max(0, -vn);
            sample.powered = motor > 0 && drive > 0;
            sample.braking = brake > 0;
          }
          s.surface = type;
          s.slip = Math.max(s.slip, Math.abs(slip));
          s.impact = Math.max(s.impact, -vn);
        }
      } else w.travel *= 0.87;
      if (!w.down) clearContact(w.contact);
      if (!s.wreck) suspensionPose(w, s.ticks);
      w.angle -= w.spin * dt;
    }
    if (!down) tau -= lean * I * 9.8;
    else tau -= lean * I * 2.15;
    s.vx += (fx / m) * dt;
    s.vy += (fy / m) * dt;
    const newI = m * (0.352 + 0.048 * s.lean * s.lean) * (b.half / 0.72) ** 2;
    s.w = (s.w * oldI + tau * dt) / newI;
    const previousX = s.x;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.a += s.w * dt;
    s.ground = down;
    if (s.wreck || coasting) return;
    const body = pose(s),
      p = s.track.cps[s.cp];
    if (
      s.y < (s.track.floor?.[Math.max(0, Math.floor(s.x))] ?? p.y) - 7 ||
      s.x < p.x - 8 ||
      contact(parts, body.head.x, body.head.y, 0.188) ||
      contact(parts, body.shoulder.x, body.shoulder.y, 0.1) ||
      contact(parts, s.x, s.y, 0.18) ||
      s.impact > 17.8
    ) {
      crash(s);
      return;
    }
    if (s.track.all) contract(s, zone, rear, front, gas, brake);
    if (s.track.target) measure(s, previousX);
    if (!down && Math.abs(s.lean) > 0.32) s.aligned = true;
    if (down) {
      // The rider shifted weight in flight and landed below the hard-impact limit.
      if (s.aligned && s.air > 0.12 && s.impact < 13 && cos(s.a) > 0.52) s.tech = true;
      s.aligned = false;
    }
    const stats = s.stats;
    if (!down) {
      s.wheelStart = null;
      if (!s.flight) s.flight = { x: s.x, a: s.a };
      s.air += dt;
    } else {
      if (s.air > 0.1 && s.flight) {
        const length = Math.max(0, s.x - s.flight.x),
          turns = (s.a - s.flight.a) / TAU;
        s.lastLanding = s.time;
        stats.jump = Math.max(stats.jump, length);
        if (Math.abs(turns) > 0.82 && cos(s.a) > 0.55) {
          stats[turns > 0 ? 'back' : 'front'] = Math.max(length, stats[turns > 0 ? 'back' : 'front']);
          stats.tricks += Math.round(Math.abs(turns));
        }
      }
      s.air = 0;
      s.flight = null;
      if (s.wheels[0].down && !s.wheels[1].down && sin(s.a) > 0.14) {
        s.wheelStart ??= s.x;
        stats.wheelie = Math.max(stats.wheelie, s.x - s.wheelStart);
      } else s.wheelStart = null;
      if (s.vx > 0.18 && s.vx < 2.2) stats.slow += dt;
      if (s.track.balance && s.x > 8 && s.x < 12 && Math.abs(s.vx) < 0.6) stats.balance += dt;
    }
    const next = s.track.cps[s.cp + 1];
    if (next && s.x >= next.x && s.y > next.y - 0.1) {
      s.cp++;
      s.savedHits = s.hits;
      s.splits.push(s.time);
    }
    if (
      s.x >= s.track.end.x &&
      s.y >= s.track.end.y - 0.05 &&
      s.cp === s.track.cps.length - 1 &&
      s.loop === (s.track.loops?.length || 0)
    ) {
      s.finished = true;
      s.finish = s.time;
    }
    if (s.finished && s.attempt?.tick && !s.attempt.reason && s.ticks <= skillTicks)
      stats[s.track.skill] = Math.round(100 - 50 * Math.abs(s.attempt.offset) / s.track.target.radius);
  }
  // Career progression only needs a finish. A medal is independent of the star.
  function medal(s) {
    let rank = -1;
    s.track.limits.forEach(([t, f], i) => {
      if (s.time <= t && s.faults <= f && (i < 2 || !s.track.id || s.tech)) rank = i;
    });
    return rank;
  }
  const api = {
    medal,
    skillTicks,
    holdTicks,
    sin,
    cos,
    mobile,
    dt,
    R,
    axle,
    com,
    point,
    pose,
    skeleton,
    links,
    platform,
    material,
    spray,
    step,
    create,
    retry,
    reset,
    clamp,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.TrialPhysics = api;
})(globalThis);

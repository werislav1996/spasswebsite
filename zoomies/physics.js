/* World coordinates in pixels, positive y down. Ted's position is the paw contact.
   A rail is an oriented polyline with arc length and an optional outgoing fork. */
(() => {
  'use strict';
  const Z = (globalThis.Zoomies = {});
  const { sin, cos, abs, max, min, hypot, PI, sign } = Math;
  const clamp = (x, a, b) => max(a, min(x, b));
  const approach = (x, target, step) => x + clamp(target - x, -step, step);
  const DT = 1 / 120,
    G = 1650;
  // The roll gate is a posture check. Its lintel is drawn at its actual
  // collision height. Keep clearance for the nose and the tail on both sides.
  const gateReach = 65;
  const friction = {
    ice: 52,
    sauce: 95,
    cable: 28,
    carpet: 880,
    snow: 230,
    wood: 490,
    belt: 320,
    rubber: 710,
    slide: 38,
  };
  class Grid {
    constructor() {
      this.bins = new Map();
    }
    put(item, a, b = a) {
      for (let i = Math.floor(a / 256); i <= Math.floor(b / 256); i++) {
        if (!this.bins.has(i)) this.bins.set(i, []);
        this.bins.get(i).push(item);
      }
    }
    at(x) {
      return this.bins.get(Math.floor(x / 256)) || [];
    }
  }
  class Track {
    constructor() {
      this.rails = [];
      this.surfaces = new Grid();
      this.walls = new Grid();
      this.boxes = [];
      this.platforms = [];
    }
    // Moving decks use world-space endpoints for drawing and contact. Sweep in
    // the deck's frame so a rising deck can catch a descending paw between ticks.
    platform(x, y, width, amplitude, phase) {
      const r = this.path(
        [
          [x, y],
          [x + width, y],
        ],
        'rubber',
        'moving',
      );
      Object.assign(r, { base: y, amplitude, phase, offset: 0, vy: 0 });
      this.platforms.push(r);
      return r;
    }
    animate(time, p) {
      for (const r of this.platforms) {
        const y = r.base + r.amplitude * sin(r.phase + time * 2.8);
        r.offset = y - r.edges[0].y;
        r.vy = r.offset / DT;
        r.points[0][1] = r.points[1][1] = r.edges[0].y = y;
        if (p.rail === r) p.y = y;
      }
    }
    path(points, mat = 'wood', kind = 'floor', prev = null) {
      const r = { points, mat, kind, prev, len: 0, edges: [], left: Infinity, right: -Infinity };
      this.rails.push(r);
      if (prev) prev.next = r;
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i - 1],
          [u, v] = points[i],
          d = hypot(u - x, v - y);
        if (d < 1e-6) continue;
        const e = { r, x, y, dx: (u - x) / d, dy: (v - y) / d, d, s: r.len };
        r.edges.push(e);
        r.len += d;
        r.left = min(r.left, x, u);
        r.right = max(r.right, x, u);
        // Loops are entered along their tangent. A separate floor catches missed attempts.
        if (e.dx > 0.05 && !['loop', 'wall', 'moving'].includes(kind)) this.surfaces.put(e, x - 6, u + 6);
      }
      return r;
    }
    curve(fn, steps, mat, kind, prev) {
      return this.path(
        Array.from({ length: steps + 1 }, (_, i) => fn(i / steps)),
        mat,
        kind,
        prev,
      );
    }
    loop(start, radius) {
      const [x, y] = start.points.at(-1);
      const r = this.curve(
        (t) => [x + radius * sin(t * 2 * PI), y + radius * (cos(t * 2 * PI) - 1)],
        120,
        start.mat,
        'loop',
      );
      r.minSpeed = 250;
      r.radius = radius;
      r.prev = start;
      start.fork = r;
      return r;
    }
    wall(start, rise = 215, R = 72) {
      const [x, y] = start.points.at(-1),
        pts = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i * PI) / 64;
        pts.push([x + R * sin(a), y + R * (cos(a) - 1)]);
      }
      for (let i = 0; i <= 32; i++) {
        const a = (i * PI) / 64;
        pts.push([x + R * (2 - cos(a)), y - rise + R * (1 - sin(a))]);
      }
      const r = this.path(pts, 'carpet', 'wall');
      r.minSpeed = 520;
      start.fork = r;
      r.prev = start;
      return r;
    }
    box(x, y, w, h, kind = 'solid') {
      const b = { x, y, w, h, kind };
      this.boxes.push(b);
      const reach = kind === 'gate' ? gateReach : 30;
      this.walls.put(b, x - reach, x + w + reach);
      return b;
    }
    // First crossing of a one-way edge, including uphill edges during horizontal flight.
    sweep(x, y, X, Y, ignore, remaining = 0, step = 0) {
      let best = 2,
        hit = null;
      for (const e of this.surfaces.at(X)) {
        if (e.r === ignore || e.r.locked) continue;
        const a = (y - e.y) * e.dx - (x - e.x) * e.dy,
          b = (Y - e.y) * e.dx - (X - e.x) * e.dy;
        if (a > 0.001 || b < 0 || b - a < 1e-8) continue;
        const t = max(0, -a / (b - a)),
          s = (x + (X - x) * t - e.x) / e.dx;
        if (t < best && s >= -0.001 && s <= e.d + 0.001) {
          best = t;
          hit = { e, s: e.s + s };
        }
      }
      for (const r of this.platforms) {
        if (r === ignore || max(x, X) < r.left || min(x, X) > r.right) continue;
        const e = r.edges[0],
          top = e.y - remaining * r.offset;
        const a = y - top,
          b = Y - (top + step * r.offset);
        if (a > 0 || b < 0 || b <= a) continue;
        const t = -a / (b - a),
          s = x + t * (X - x) - r.left;
        if (t < best && s >= 0 && s <= r.len) {
          best = t;
          hit = { e, s };
        }
      }
      return hit;
    }
  }
  function point(r, s) {
    let lo = 0,
      hi = r.edges.length;
    while (lo + 1 < hi) {
      const m = (lo + hi) >> 1;
      if (r.edges[m].s <= s) lo = m;
      else hi = m;
    }
    const e = r.edges[lo],
      d = clamp(s - e.s, 0, e.d);
    return { x: e.x + e.dx * d, y: e.y + e.dy * d, tx: e.dx, ty: e.dy };
  }
  function rider(rail, s = 80) {
    return {
      ...point(rail, s),
      rail,
      s,
      v: 0,
      vx: 0,
      vy: 0,
      face: 1,
      buffer: 0,
      coyote: 0,
      edge: null,
      charge: 0,
      cooldown: 0,
      dash: 0,
      zoom: 0,
      idle: 0,
      shock: 0,
      hurt: 0,
      safe: 0,
      ignore: null,
      skip: 0,
      angle: 0,
      rolling: false,
      brake: false,
      slide: false,
      prev: {},
      steps: 0,
      gait: 0,
      spin: 0,
      run: 0,
      exhaust: 0,
      airTime: 0,
    };
  }
  function clearEdge(p) {
    p.edge = null;
    p.coyote = 0;
  }
  function launch(p, { tx, ty, v, deckVy }, force, steering = 0) {
    p.vx = tx * v + ty * force + steering;
    p.vy = ty * v - tx * force + deckVy;
  }
  function detach(p, force = 0, freeEdge = false) {
    const takeoff = { tx: p.tx, ty: p.ty, v: p.v, deckVy: p.rail?.vy || 0 };
    clearEdge(p);
    if (freeEdge && !p.rail.tube && !p.warp && !p.hurt) {
      p.edge = takeoff;
      p.coyote = 0.09;
    }
    launch(p, takeoff, force);
    p.ignore = p.rail;
    p.skip = 0.09;
    p.rail = null;
    p.airTime = 0;
  }
  function command(p, k, emit) {
    const dir = k.dir || 0;
    for (const key of ['buffer', 'coyote', 'dash', 'cooldown', 'shock', 'hurt', 'safe', 'skip', 'exhaust'])
      p[key] = max(0, p[key] - DT);
    if (p.edge && (!p.coyote || p.rail || p.warp || p.hurt)) clearEdge(p);
    if (p.zoom > 0 && (p.zoom = max(0, p.zoom - DT)) === 0) {
      p.exhaust = 1;
      emit('tired');
    }
    if (p.hurt > 0) return;
    if (p.rail?.tube || p.warp) p.buffer = 0;
    if (p.rail && abs(p.v) < 2 && !dir && !k.jump && !k.down && !k.dash && !k.zoom) p.idle += DT;
    else {
      if (p.idle > 10) {
        p.shock = 0.48;
        emit('wake');
      }
      p.idle = 0;
    }
    if (dir && (abs(p.v) < 35 || !p.rail || sign(p.v) === dir)) p.face = dir;
    if (p.rail && !p.rail.tube && k.down && (abs(p.v) < 50 || p.charge) && k.jump) {
      if (!p.charge) emit('charge');
      p.charge = min(1, p.charge + DT * 1.32);
      p.v = p.vx = p.vy = p.buffer = 0;
    } else if (p.charge) {
      p.v = p.face * (670 + 805 * p.charge);
      p.charge = 0;
      p.dash = 0.16;
      emit('sprint');
    } else if (k.jump && !p.prev.jump) p.buffer = 0.115;
    if (p.buffer && (p.rail || p.edge) && !p.charge && !p.rail?.tube && !p.warp) {
      if (p.rail) detach(p, 710);
      else {
        // Replace the vertical launch, including the deck exactly once. Keep
        // horizontal air control (including a dash) since leaving the edge.
        launch(p, p.edge, 710, p.vx - p.edge.tx * p.edge.v);
        clearEdge(p);
      }
      p.buffer = 0;
      emit('jump');
    }
    if (!p.rail && !k.jump && p.prev.jump && p.vy < -295 && !p.spring) p.vy *= 0.48;
    if (k.dash && !p.prev.dash && !p.cooldown && !p.charge) {
      p.dash = 0.19;
      p.cooldown = 0.89;
      p.face = dir || p.face;
      const key = p.rail ? 'v' : 'vx';
      p[key] = p.face * max(1200, p[key] * p.face + 240);
      if (!p.rail) p.vy *= 0.36;
      emit('dash');
    }
    p.prev = { ...k };
  }
  function ground(p, k, h, emit) {
    const r = p.rail,
      dir = p.hurt ? 0 : k.dir || 0,
      speed = abs(p.v),
      special = r.kind === 'loop' || r.kind === 'wall';
    const grip = friction[r.mat] || 490;
    p.brake = dir * p.v < -50 && !k.down;
    p.rolling = !!((k.down || r.tube || r.mat === 'slide') && speed > 65);
    p.slide = !!((p.brake && speed > 390) || (p.rolling && grip < 150));
    const maxRun = p.zoom ? 1480 : 960;
    const accel = (p.zoom ? 1950 : r.accel || 955) * (grip < 150 ? 0.61 : 1);
    if (p.charge) return;
    if (!k.down && dir) {
      if (p.brake) p.v = approach(p.v, 0, (grip < 150 ? 810 : 1860) * h);
      else if (speed < maxRun) p.v = approach(p.v, dir * maxRun, h * accel * (special ? 0.28 : 1));
      else if (!p.dash && !special) p.v = approach(p.v, dir * maxRun, h * (r.mat === 'carpet' ? 133 : 83));
    } else if (p.rolling && dir * p.v < 0) {
      p.v = approach(p.v, 0, (grip < 150 ? 260 : 760) * h);
    } else if (k.down && dir && speed < 105) p.v = approach(p.v, dir * 105, h * 520);
    else p.v = approach(p.v, 0, grip * h * (p.rolling ? 0.105 : k.down ? 2 : 1));
    const downhill = p.ty * p.v >= 0;
    p.v += G * p.ty * h * (p.rolling && !special ? (downhill ? 1.32 : 1.04) : 1);
    if (r.tube && p.v >= 0 && p.v < 1420) p.v = approach(p.v, 1420, h * 1400);
    if (r.soft && speed > 650 && !p.zoom && !p.dash) p.v = approach(p.v, sign(p.v) * 650, 1580 * h);
    if (r.drive && p.v > 0 && p.v < r.drive) p.v = approach(p.v, r.drive, 1350 * h);
    if (r.mat === 'belt') p.v += h * (p.v < 1240 ? 740 : 0);
    if (r.mat === 'magnet') p.v = approach(p.v, 1300, h * 1900);
    const limit = p.zoom ? 1820 : 1540 + 280 * p.exhaust;
    p.v = clamp(p.v, -limit, limit);
    if (p.warp) {
      if (p.x >= p.warp.exit) {
        p.v = p.warp.carry;
        p.warp = null;
      } else {
        p.v = 2200;
        p.rolling = true;
      }
    }
    // At the crown the normal force must be positive. On vertical rails a
    // stalled cat lets go before reversing direction.
    if (special && ((r.radius && (p.v * p.v) / r.radius + G * p.tx < 0) || (p.tx < 0.38 && abs(p.v) < 175))) {
      detach(p);
      emit('fall');
      return;
    }
    p.s += p.v * h;
    if (p.s > r.len || p.s < 0) {
      const forward = p.s > r.len;
      let next = forward ? r.next : r.prev;
      if (forward && r.middle && !k.down && p.v > r.middle.minSpeed) next = r.middle;
      if (forward && r.fork && !r.fork.locked && p.v > r.fork.minSpeed && (!k.down || r.fork.kind === 'loop'))
        next = r.fork;
      if (!next) {
        if ((!forward && r.start) || r.end) {
          p.s = clamp(p.s, 0, r.len);
          p.v = 0;
        } else {
          p.s = clamp(p.s, 0, r.len);
          Object.assign(p, point(r, p.s));
          detach(p, 0, true);
          return;
        }
      } else {
        if (forward && special) emit(r.kind);
        p.s = forward ? p.s - r.len : next.len + p.s;
        p.rail = next;
        if (next.kind !== r.kind) emit('enter', next.kind);
      }
    }
    Object.assign(p, point(p.rail, p.s));
    p.vx = p.v * p.tx;
    p.vy = p.v * p.ty;
  }
  function air(p, k, h, track, emit, field, remaining) {
    const d = p.hurt ? 0 : k.dir || 0;
    p.brake = p.slide = false;
    p.rolling = !!k.down;
    p.airTime += h;
    if (p.rolling) p.spin += min(14, 5 + abs(p.vx) / 110) * h;
    const airLimit = p.zoom ? 1450 : 940;
    if (d && d * p.vx < airLimit) p.vx = approach(p.vx, d * airLimit, h * (d * p.vx < 0 ? 1520 : 760));
    p.vx = clamp(p.vx + (field?.wind || 0) * h, -1840, 1840);
    p.vy = clamp(p.vy + G * (field?.gravity ?? 1) * h, -1250, 1500);
    const x = p.x + p.vx * h,
      y = p.y + p.vy * h;
    const hit = track.sweep(p.x, p.y, x, y, p.skip ? p.ignore : null, remaining, h / DT);
    if (hit) {
      const { e, s } = hit;
      clearEdge(p);
      p.impact = max(0, (p.vy - (e.r.vy || 0)) * e.dx - p.vx * e.dy);
      p.rail = e.r;
      p.s = s;
      p.v = p.vx * e.dx + p.vy * e.dy;
      Object.assign(p, point(p.rail, s));
      p.spring = false;
      if (p.airTime > 0.09) emit('land', p.airTime);
      emit('enter', p.rail.kind);
    } else {
      p.x = x;
      p.y = y;
      p.v = p.vx;
    }
  }
  function solid(p, track, oldX, oldY, rail, s, emit) {
    for (const b of track.walls.at(p.x)) {
      const gate = b.kind === 'gate';
      const tucked = p.rolling || p.duck;
      const radius = gate ? gateReach : 16;
      if (b.gone || p.x + radius <= b.x || p.x - radius >= b.x + b.w || p.y <= b.y) continue;
      const height = gate ? (tucked ? 76 : 88) : tucked ? 21 : 42;
      if (p.y - height >= b.y + b.h) {
        if (gate && tucked) p.passage = b;
        continue;
      }
      if (b.kind === 'light' && (p.zoom || p.dash || (p.rolling && abs(p.v) > 520))) {
        b.gone = true;
        emit('break', b);
        continue;
      }
      if (!p.rail && oldY <= b.y && p.vy > 0) {
        p.y = b.y;
        p.vy = -485;
        clearEdge(p);
        emit('bounce');
        continue;
      }
      if (!p.rail && oldY - height >= b.y + b.h) {
        p.y = b.y + b.h + height;
        p.vy = max(0, p.vy);
        continue;
      }
      p.x = oldX;
      p.y = oldY;
      if (rail) {
        if (rail !== p.rail) {
          clearEdge(p);
          p.rail = rail;
          Object.assign(p, point(rail, s));
        }
        p.s = s;
        if (gate && !p.braced) {
          p.braced = true;
          emit('brace');
        }
      }
      if (abs(p.v) > 200) emit('bump', b);
      p.v = p.vx = 0;
    }
  }
  function frontOffset(speed) {
    const t = clamp((speed - 175) / 200, 0, 1);
    return 0.25 + 0.25 * t * t * (3 - 2 * t);
  }
  // Commit only resolved contact travel. A free edge clamps s to its endpoint,
  // while a seam includes the tail of the old rail and the head of the new one.
  function travel(p, rail, s, speed, emit) {
    const distance =
      !p.rail || p.rail === rail ? abs(p.s - s) : p.v > 0 ? rail.len - s + p.s : s + p.rail.len - p.s;
    if (!distance) return;
    const phase = p.gait;
    p.steps += distance;
    p.gait += distance / stride(speed);
    if (p.rolling) p.spin += distance * min(1 / 34, 14 / abs(p.v));
    if (!p.rail || p.rolling || p.duck || p.brake || p.slide || p.curl || speed < 55) return;
    if (Math.floor(p.gait) > Math.floor(phase)) emit('step', false);
    if (Math.floor(p.gait + frontOffset(abs(p.v))) > Math.floor(phase + frontOffset(speed)))
      emit('step', true);
  }
  function move(p, k, track, emit = () => {}, interact = () => {}, field) {
    if (p.passage) {
      const { x, w } = p.passage;
      if ((p.x <= x - gateReach && p.v <= 0) || p.x >= x + w + gateReach) p.passage = null;
      else k = { ...k, down: true, jump: false };
    }
    if (p.braced && (!p.rail || k.down || !k.dir || k.dir !== p.face || abs(p.v) > 50)) p.braced = false;
    command(p, k, emit);
    if (!p.rail) p.braced = false;
    p.duck = !!k.down;
    const n = max(1, Math.ceil(((hypot(p.vx, p.vy) + abs(p.v) + 35) * DT) / 5));
    const h = DT / n;
    for (let i = 0; i < n; i++) {
      const x = p.x,
        y = p.y,
        rail = p.rail,
        s = p.s,
        speed = abs(p.v);
      if (rail) ground(p, k, h, emit);
      else air(p, k, h, track, emit, field, 1 - i / n);
      solid(p, track, x, y, rail, s, emit);
      if (rail && !p.warp) travel(p, rail, s, speed, emit);
      if (interact(h) === false) break;
    }
    const target = p.rail ? Math.atan2(p.ty, p.tx) : clamp(p.vy * 0.00036, -0.52, 0.6) * p.face;
    const delta = target - p.angle;
    p.angle += Math.atan2(sin(delta), cos(delta)) * (p.rail ? 0.55 : 0.14);
    p.crouch = approach(p.crouch || 0, p.duck || p.slide ? 1 : 0, 0.105);
    if (p.passage) {
      p.rolling = true;
      p.slide = false;
      // Tuck during the lead-in, even when the roll starts from a standstill.
      p.curl = approach(p.curl || 0, 1, 0.22);
    } else p.curl = approach(p.curl || 0, p.rolling && !p.slide ? 1 : 0, 0.12);
    p.balance = !!(
      p.rail &&
      abs(p.v) < 75 &&
      !p.duck &&
      ((p.face > 0 && !p.rail.next && !p.rail.end && p.rail.len - p.s < 26) ||
        (p.face < 0 && !p.rail.prev && !p.rail.start && p.s < 26))
    );
  }
  class Clock {
    constructor() {
      this.rest = 0;
    }
    advance(dt, tick) {
      this.rest += clamp(dt, 0, 0.2);
      while (this.rest >= DT - 1e-10) {
        this.rest -= DT;
        tick();
      }
    }
  }
  function stride(speed) {
    return 57 + speed * 0.087;
  }
  function camera(p, c, dt, aspect = 16 / 9, reduced = false) {
    const loop = p.rail?.kind === 'loop',
      speed = abs(p.v),
      wall = p.rail?.kind === 'wall';
    const width =
      max(aspect < 0.85 ? 535 : 815, min(1420, 555 * aspect)) *
      (1 + (reduced ? 0 : p.finish ? -0.08 : min(speed, 1620) * 0.00019));
    const look = clamp(p.vx * 0.3, -width * 0.31, width * 0.245);
    const follow = (v, target, rate) => v + (target - v) * (1 - Math.exp(-dt * rate));
    c.width = follow(c.width || width, width, 3.8);
    c.look = follow(c.look || 0, loop || p.finish ? 0 : wall ? width * 0.12 : look, reduced ? 3 : 5);
    const x = loop ? p.rail.points[0][0] : p.x;
    const ahead = p.rail && point(p.rail, p.s + p.v * 0.19);
    const y = loop
      ? p.rail.points[0][1] - p.rail.radius
      : ahead
        ? p.y + clamp((ahead.y - p.y) * 0.67, -93, 93)
        : p.y + clamp(p.vy * 0.09, -54, 86);
    c.x = follow(c.x ?? x, x + c.look + width * 0.07, loop ? 3 : 12);
    const offset = min(107, (c.width / aspect) * 0.17),
      target = y - offset;
    c.y = follow(c.y ?? target, target, loop ? 3.1 : wall ? 6.8 : reduced ? 3.8 : 5.5);
    // Keep Ted clear of the HUD on very wide or reduced-motion displays.
    const h = c.width / aspect;
    c.y = clamp(c.y, p.y - 0.38 * h, p.y + 0.27 * h - 48);
    c.x = clamp(c.x, p.x - 0.4 * c.width, p.x + 0.39 * c.width);
    return c;
  }
  Object.assign(Z, {
    Grid,
    Track,
    rider,
    move,
    point,
    DT,
    G,
    Clock,
    camera,
    clamp,
    detach,
    clearEdge,
    stride,
    frontOffset,
  });
})();

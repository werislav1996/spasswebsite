/* A spring-driven paw and a freely moving box. All gameplay is integrated
   at 120 Hz, independently of rendering, mouse and touchscreen event rates. */
(() => {
  'use strict';
  const mountain = typeof module !== 'undefined' ? require('./mountain.js') : window.TedMountain;
  const { min, max, hypot, abs, sin, cos, sign } = Math;
  const clamp = (v, a, b) => min(b, max(a, v)),
    dt = 1 / 120,
    H = 0.415,
    P = 0.105,
    R = 2.08,
    gravity = 16;
  const finite = (v, lo, hi, fallback = 0) => (Number.isFinite(v) ? clamp(v, lo, hi) : fallback);
  // The free yarn loop and the blue pulleys share a pivot, only pulleys operate gates.
  const swivel = (ledge) => ledge.pendulum || ledge.kind === 'wool-loop';
  const mask = (v) => (v | 0) & 255;

  class Climb {
    static reach = R;
    static half = H;
    static pad = P;
    constructor(mode = 0, save = null, version = save?.v === 2 ? 2 : 1) {
      this.map = mountain.build(version);
      this.wide = version === 2;
      this.passage = null;
      if (this.wide)
        this.timedPaths = new Map([
          ['roofs', this.map.paths.find((path) => path[1] === 'pylon-0')],
          ['ridge', this.map.paths.find((path) => path[1] === 'ridge-0')],
        ]);
      this.brake = this.glide = 0;
      this.lastSafe = 0;
      if (this.wide && save) save = this.unpack(save);
      this.mode = clamp(mode | 0, 0, 2);
      this.events = [];
      this.rest = 0;
      this.ticks = 0;
      this.x = 0;
      this.y = H;
      this.vx = 0;
      this.vy = 0;
      this.tx = this.rx = 0.79;
      this.ty = this.ry = 0.18;
      this.markAim();
      this.grip = null;
      // Screen side of the reaching shoulder. Cosmetic only: the single
      // physical contact remains in world coordinates.
      this.pawSide = 1;
      this.stand = 0;
      this.angle = this.spin = this.wear = this.strain = 0;
      this.catchTime = this.glare = this.scrabble = this.tapDelay = 0;
      this.pivot = null;
      this.wind = 0;
      this.cool = 0;
      this.up = 0;
      this.sliding = 0;
      this.peak = this.high = this.floorHigh = this.zone = this.highZone = 0;
      this.flags = this.fish = this.falls = this.bigFalls = this.idle = this.failCount = 0;
      this.lastFail = -1;
      this.support = 0;
      this.cleared = 0;
      this.finished = false;
      this.slept = false;
      this.perched = 0;
      this.longestFall = 0;
      this.trace = [0];
      this.traceEvery = 120;
      this.basil = false;
      this.ham = false;
      this.gondola = false;
      this.missedRide = false;
      this.handle = false;
      this.open = Array(8).fill(0);
      if (save?.v === 1) this.restore(save);
      // Earlier saves had no hatches. Do not put a closed hatch under Ted.
      if (save?.v === 1 && !Number.isInteger(save.cleared)) {
        for (const g of this.map.gates) {
          if (
            this.map.ledges[this.floorHigh].progress >= this.map.ledges[g.exit].progress ||
            this.stand === g.exit ||
            this.y > g.bottom - H
          )
            this.cleared |= 1 << g.index;
        }
      }
      this.animate(true);
      // Before the higher jumps, saves did not include mechanism states.
      // Keep the same support when a room's ledge height has changed.
      if (save?.v === 1 && !save.mechanisms && this.on?.active) {
        const ledge = this.on;
        this.x = clamp(this.x, ledge.x - ledge.width * 0.48, ledge.x + ledge.width * 0.48);
        this.y = this.topAt(ledge, this.x) + H;
        this.zone = this.zoneAt(this.height);
        this.peak = this.height;
      }
      if (
        this.on &&
        (Math.abs(this.topAt(this.on, this.x) - this.height) > 0.05 ||
          Math.abs(this.x - this.on.x) > this.on.width / 2 + 0.29)
      )
        this.stand = -1;
      if (
        this.grip &&
        hypot(
          this.held.x + this.grip.u - this.x,
          this.topAt(this.held, this.held.x + this.grip.u) + P - this.y,
        ) >
          R + 0.25
      )
        this.grip = null;
      if (!this.map.ledges[this.stand]?.active) this.stand = -1;
      if (this.grip && !this.map.ledges[this.grip.id]?.active) this.grip = null;
      if (this.wide && !this.returned && save?.passage) {
        const { route, start, index } = save.passage;
        const path = this.timedPaths.get(route);
        if (
          path &&
          Number.isSafeInteger(start) &&
          start > 0 &&
          start <= this.ticks &&
          Number.isInteger(index) &&
          index >= 0 &&
          index < path.length - 1 &&
          (!this.on || this.on.key === path[index])
        )
          this.passage = { route, start, index };
      }
      this.updatePaw();
      if (
        this.grip &&
        save?.pivot &&
        Number.isFinite(save.pivot.radius) &&
        Number.isFinite(save.pivot.start)
      ) {
        this.pivot = {
          radius: finite(save.pivot.radius, 0.38, R + 0.26),
          start: finite(save.pivot.start, -R, R),
          travel: finite(save.pivot.travel, 0, 5),
        };
      }
    }
    get time() {
      return this.ticks * dt;
    }
    get height() {
      return max(0, this.y - H);
    }
    get temptation() {
      if (!this.on || this.grip || this.perched < 4 || this.perched > 7 || this.fish & (1 << this.zone))
        return null;
      const b = this.map.bones[this.zone],
        d = hypot(b.x - this.x, b.y - this.y);
      return d > R && d < 3.5 && b.y > this.y - 0.3 ? b : null;
    }
    get room() {
      return mountain.zones[this.zone];
    }
    get on() {
      return this.map.ledges[this.stand];
    }
    get held() {
      return this.map.ledges[this.grip?.id];
    }
    get focus() {
      const here = this.on || this.map.ledges[this.support];
      if (!here) return null;
      if (here.key === 'chute' && this.glide >= 1.5) return this.map.at('lip');
      const gate = this.map.gates[here.gateStart];
      if (gate && !(this.cleared & (1 << gate.index))) return this.map.ledges[gate.hook];
      if (here.key === 'chute' && this.glide < 1.5)
        return this.map.at(this.x < -2 ? 'ice-step' : 'ice-step-east');
      const choices = here.next
        .map((id) => this.map.ledges[id])
        .filter((l) => l.active && !l.smooth && !l.shortcut);
      return choices[0];
    }
    get stage() {
      return this.map.ledges[this.floorHigh]?.stage ?? 0;
    }
    emit(type, data = {}) {
      this.events.push({ type, ...data });
    }
    drain() {
      const list = this.events;
      this.events = [];
      return list;
    }
    save() {
      const data = {
        v: 1,
        trace: this.trace.slice(),
        traceEvery: this.traceEvery,
        mode: this.mode,
        grip: this.grip ? { ...this.grip } : null,
        pivot: this.pivot ? { ...this.pivot } : null,
        gates: this.map.gates.map((g) => g.open),
        open: this.open.slice(),
        loads: this.map.ledges.map((l) => l.load),
        mechanisms: this.map.ledges.map((l) => [l.timer, l.broken, l.turn]),
      };
      for (const key of [
        'angle',
        'pawSide',
        'spin',
        'wear',
        'catchTime',
        'glare',
        'scrabble',
        'tapDelay',
        'strain',
        'ticks',
        'x',
        'y',
        'vx',
        'vy',
        'tx',
        'ty',
        'rx',
        'ry',
        'stand',
        'peak',
        'high',
        'floorHigh',
        'flags',
        'fish',
        'falls',
        'bigFalls',
        'support',
        'cleared',
        'lastFail',
        'failCount',
        'slept',
        'perched',
        'longestFall',
        'basil',
        'ham',
        'gondola',
        'missedRide',
        'handle',
        'cool',
        'up',
        'rest',
        'idle',
      ])
        data[key] = this[key];
      if (this.wide) {
        data.v = 2;
        if (this.passage) data.passage = { ...this.passage };
        data.lastSafe = this.lastSafe;
        const ledges = this.map.ledges;
        data.names = ledges.map((l) => l.key);
        data.gateNames = this.map.gates.map((g) => g.key);
        data.rooms = this.map.rooms.map((r) => r.key);
      }
      return data;
    }
    // Runtime indices address the hot collision arrays. Disk snapshots carry
    // the corresponding keys so a later insertion cannot move an anchor.
    unpack(s) {
      if (!s || ![1, 2].includes(s.v)) return null;
      const map = this.map;
      const old = s.v === 1 ? mountain.build(1) : null;
      const names = old ? old.ledges.map((l) => l.key) : s.names;
      if (
        !Array.isArray(names) ||
        !names.length ||
        names.length > 2048 ||
        new Set(names).size !== names.length
      )
        return null;
      const ids = new Map(names.map((key, i) => [key, i]));
      const id = (i, missing = -1) => map.byKey.get(names[i])?.id ?? missing;
      const source = old?.ledges[s.floorHigh];
      const highest = id(s.floorHigh, 0);
      const safe = map.rooms[map.ledges[highest].stage].anchor;
      const out = {
        ...s,
        v: 1,
        stand: id(s.stand),
        support: id(s.support, 0),
        floorHigh: highest,
        lastFail: id(s.lastFail),
        lastSafe: id(s.lastSafe, safe),
        loads: map.ledges.map((l) => s.loads?.[ids.get(l.key)]),
        mechanisms: map.ledges.map((l) => s.mechanisms?.[ids.get(l.key)]),
      };
      if (s.grip)
        out.grip =
          id(s.grip.id) < 0 || map.ledges[id(s.grip.id)]?.smooth ? null : { ...s.grip, id: id(s.grip.id) };
      if (!old) {
        const reorder = (bits, keys, list) =>
          list.reduce((mask, l, i) => {
            const oldId = keys?.indexOf(l.key) ?? -1;
            return oldId >= 0 && bits & (1 << oldId) ? mask | (1 << i) : mask;
          }, 0);
        if (!Array.isArray(s.rooms) || !Array.isArray(s.gateNames)) return null;
        out.open = map.rooms.map((l) => s.open?.[s.rooms.indexOf(l.key)]);
        out.gates = map.gates.map((l) => s.gates?.[s.gateNames.indexOf(l.key)]);
        out.flags = reorder(s.flags, s.rooms, map.rooms);
        out.fish = reorder(s.fish, s.rooms, map.rooms);
        out.cleared = reorder(s.cleared, s.gateNames, map.gates);
      }
      const moved = old && (s.floorHigh > 0 || s.grip || s.stand !== 0);
      const shelf = map.ledges[out.stand];
      const movedShelf =
        shelf &&
        !shelf.motion &&
        (abs(s.x - shelf.ox) > shelf.w * 0.55 + 0.33 || abs(s.y - H - this.topAt(shelf, s.x)) > 0.15);
      if (moved || movedShelf || (s.stand >= 0 && out.stand < 0) || (s.grip && !out.grip)) {
        const anchor =
          source?.key === 'tree'
            ? 'tree'
            : source?.key === 'gondola' && s.flags & 64
              ? 'snow'
              : map.ledges[safe].key;
        const l = map.at(anchor);
        this.returned = l.key;
        Object.assign(out, {
          stand: l.id,
          support: l.id,
          lastSafe: l.id,
          x: l.ox,
          y: l.oy + H,
          peak: l.oy,
          grip: null,
          pivot: null,
          loads: [],
          mechanisms: [],
          vx: 0,
          vy: 0,
          spin: 0,
          angle: 0,
          perched: 0,
          idle: 0,
          tx: 0.79,
          rx: 0.79,
          ty: 0.18,
          ry: 0.18,
          cool: 0,
          up: 0,
          strain: 0,
        });
      }
      return out;
    }
    restore(s) {
      this.mode = clamp(s.mode | 0, 0, 2);
      this.angle = finite(s.angle, -0.99, 0.99);
      this.spin = finite(s.spin, -8, 8);
      for (const k of ['wear', 'catchTime', 'glare', 'scrabble', 'tapDelay', 'strain'])
        this[k] = finite(s[k], 0, 3);
      this.ticks = Math.floor(finite(s.ticks, 0, 120 * 86400 * 365));
      this.x = finite(s.x, this.map.left, this.map.right);
      this.y = finite(s.y, H, this.map.top + 5, H);
      this.vx = finite(s.vx, -16, 16);
      this.vy = finite(s.vy, -16, 9);
      for (const k of ['tx', 'ty', 'rx', 'ry']) this[k] = finite(s[k], -R, R);
      this.aim(this.tx, this.ty);
      this.markAim();
      this.high = finite(s.high, 0, this.map.top + 5);
      this.peak = finite(s.peak, 0, this.map.top + 5);
      const valid = (i) =>
        Number.isInteger(i) &&
        this.map.ledges[i] &&
        !this.map.ledges[i].pendulum &&
        !this.map.ledges[i].shortcut;
      this.floorHigh = valid(s.floorHigh) ? s.floorHigh : 0;
      this.stand = valid(s.stand) ? s.stand : -1;
      this.lastSafe = valid(s.lastSafe) ? s.lastSafe : this.map.rooms[this.stage].anchor;
      this.zone = this.zoneAt(this.height);
      this.highZone = this.stage;
      this.flags = mask(s.flags);
      this.fish = mask(s.fish);
      this.falls = max(0, s.falls | 0);
      this.bigFalls = max(0, s.bigFalls | 0);
      this.cleared = (s.cleared | 0) & 7;
      for (const g of this.map.gates)
        g.open = this.cleared & (1 << g.index) ? finite(s.gates?.[g.index], 0, 1, 1) : 0;
      this.support = this.map.ledges[s.support]?.id ?? max(0, this.stand);
      this.lastFail = Number.isInteger(s.support)
        ? clamp(s.lastFail | 0, -1, this.map.ledges.length - 1)
        : -1;
      this.failCount = this.lastFail < 0 ? 0 : max(0, s.failCount | 0);
      for (const k of ['slept', 'ham', 'gondola', 'basil', 'missedRide', 'handle']) this[k] = s[k] === true;
      this.rest = finite(s.rest, 0, dt);
      this.idle = finite(s.idle, 0, 3400);
      this.perched = finite(s.perched, 0, this.idle);
      this.longestFall = finite(s.longestFall, 0, this.map.top + 5);
      this.traceEvery = Math.floor(finite(s.traceEvery, 120, 120 * 86400, 120));
      this.trace =
        Array.isArray(s.trace) && s.trace.length
          ? s.trace.slice(-1025).map((h) => finite(h, 0, this.map.top + 5))
          : [this.height];
      this.cool = finite(s.cool, 0, 0.3);
      this.up = finite(s.up, 0, 0.3);
      this.open = this.open.map((_, i) => (this.flags & (1 << i) ? finite(s.open?.[i], 0, 1, 1) : 0));
      for (const l of this.map.ledges) {
        l.load = finite(s.loads?.[l.id], 0, 1);
        const state = s.mechanisms?.[l.id];
        l.timer = finite(state?.[0], 0, 10);
        l.broken = finite(state?.[1], 0, 6);
        l.turn = finite(state?.[2], -2, 2);
      }
      this.pawSide = s.pawSide === -1 || s.pawSide === 1 ? s.pawSide : this.rx < 0 ? -1 : 1;
      const g = s.grip;
      if (g && Number.isInteger(g.id) && this.map.ledges[g.id])
        this.grip = { id: g.id, u: finite(g.u, -5, 5), age: finite(g.age, 0, 1e6) };
      if (this.grip && g.rescueSpeed) this.grip.rescueSpeed = finite(g.rescueSpeed, 0, 14.5);
    }
    zoneAt(h) {
      let i = this.map.rooms.length - 1;
      while (i > 0 && h < this.map.starts[i] - 0.03) i--;
      return i;
    }
    markAim(x = this.tx, y = this.ty) {
      this.awakeX = x;
      this.awakeY = y;
    }
    aim(x, y) {
      if (this.finished || !Number.isFinite(x) || !Number.isFinite(y)) return;
      // At full reach even an upward swipe can have zero projected height.
      // Use the incoming gesture for release while the paw is pinned.
      const lift = y - this.ty;
      const scale = R / max(R, hypot(x, y));
      x *= scale;
      y *= scale;
      // Compare with the last deliberate displacement. Small directed
      // corrections accumulate, but alternating sensor noise cancels out.
      if (hypot(x - this.awakeX, y - this.awakeY) > 0.003) {
        this.markAim(x, y);
        this.idle = this.perched = 0;
      }
      if (this.grip) {
        this.up = max(0, this.up + (this.pivot ? lift : y - this.ty));
        if (this.up > (this.pivot ? 0.22 : 0.17)) this.release(this.pivot ? 0.1 : 0.075);
      }
      this.tx = x;
      this.ty = y;
    }
    nudge(dx, dy) {
      this.aim(this.tx + dx, this.ty + dy);
    }
    // A ring pivots as soon as it takes weight. A normal rim pivots only
    // when it catches a falling box off to one side, never on a climbing pull.
    startSwing(ax, ay) {
      const dx = this.x - ax,
        dy = this.y - ay,
        radius = hypot(dx, dy);
      if (radius < 0.38 || dy > -0.08) return;
      this.pivot = { radius, start: this.tx, travel: 0 };
      this.emit('swing');
    }
    // Sweep in the moving shelf's frame. A bevel may leave the side of a
    // narrow ledge during the same tick in which it crosses the top.
    contactHeight(l, oldX, x, prev, bottom, standing = false) {
      const before = this.topAt(l, oldX + (standing ? 0 : l.dx)) - (standing ? 0 : l.dy);
      const top = this.topAt(l, x);
      if (!standing && before > prev + 0.012) return -Infinity;
      if (bottom > top + (standing && this.vy <= 0 ? 0.11 : 0.00001)) return -Infinity;
      const radius = l.width * 0.5 + (l.smooth || l.flush || l.key === 'saddle' ? 0 : 0.26);
      if (abs(x - l.x) <= radius) return top;
      if (!this.wide || standing || l.smooth || prev < before || bottom > top) return -Infinity;
      const f = clamp((prev - before) / max(0.000001, prev - before + top - bottom), 0, 1);
      const hitX = oldX + (x - oldX) * f + l.dx * (1 - f);
      return abs(hitX - l.x) <= radius ? top : -Infinity;
    }
    // The release preview shares the fixed step, gravity and shelf test.
    get canDisembark() {
      if (!this.pivot || !this.held?.pendulum || !(this.cleared & (1 << this.held.index))) return false;
      const gate = this.map.gates[this.held.index],
        exit = this.map.ledges[gate.exit];
      if ((this.x - this.held.x) * gate.dir < 0.1) return false;
      let x = this.x,
        h = this.height,
        vx = this.vx,
        vy = this.vy;
      for (let i = 0; i < 144; i++) {
        const before = h,
          oldX = x;
        vy = clamp(vy - this.gravityAt(h + H) * dt, -14.5, 8.25);
        vx = clamp((vx + this.wind * dt) * 0.997, -7, 7);
        h += vy * dt;
        x += vx * dt;
        if (vy <= 0 && h <= exit.y)
          return this.wide
            ? this.contactHeight(exit, oldX, x, before, h) !== -Infinity
            : before >= exit.y && abs(x - exit.x) < exit.width * 0.5 + 0.08;
      }
      return false;
    }
    latchDistance(gate) {
      return gate.threshold * (this.mode === 1 ? 0.6 : this.mode === 2 ? 1.12 : 1);
    }
    pendulum(l, ax, ay) {
      const p = this.pivot,
        dx = this.x - ax,
        dy = this.y - ay,
        dist = max(0.001, hypot(dx, dy));
      const nx = dx / dist,
        ny = dy / dist;
      if (l.pendulum) {
        // A sprung pulley takes up slack. The weight still has to travel
        // sideways through the marked arc before the latch can open.
        const gate = this.map.gates[l.index],
          bit = 1 << gate.index;
        // The catch takes up the first handspan of slack before reeling in.
        if (this.grip.age < 0.105 && this.on) return;
        p.radius = max(0.98, p.radius - 1.8 * dt);
        const forward = gate.dir * this.vx;
        p.travel = max(0, p.travel + forward * dt);
        const target = this.latchDistance(gate);
        if (!(this.cleared & bit) && p.travel > 0.54 && dx * gate.dir > target && forward > 0.42) {
          this.cleared |= bit;
          this.emit('crux', { id: gate.exit, index: gate.index, title: gate.title });
        }
      }
      const wx = this.vx - l.dx / dt,
        wy = this.vy - l.dy / dt;
      const radial = nx * wx + ny * wy,
        tangent = ny * wx - nx * wy;
      const tension = clamp(
        (dist - p.radius) * 2100 + radial * 74 + (tangent * tangent) / p.radius - 16 * ny,
        -80,
        130,
      );
      const torque = clamp((this.tx - p.start) * 15, -12, 12);
      // The spool brakes as it reaches the stop. Keep the outgoing arc
      // controllable, even if the finger stays at full deflection.
      let pump = torque;
      if (l.pendulum) {
        const open = this.cleared & (1 << l.index);
        const brake = open ? max(0, ny + 0.36) : 0;
        const damping = (this.mode === 1 ? 0.78 : 1) * (0.65 + brake * 8);
        pump = torque * max(0, 0.86 - brake) - damping * tangent;
      }
      this.vx += (-tension * nx + ny * pump) * dt;
      this.vy += (-tension * ny - nx * pump) * dt;
      this.spin += dt * (nx * tension * 0.53 - tangent * 1.7);
      this.strain = min(1, abs(tension) / 65);
      if (dist > R + 0.26) this.release();
    }
    // World-space contact for flat rims, angled boards and elliptical crowns.
    topAt(l, x) {
      if (l.contour) return mountain.sample(l, x);
      const half = l.width * 0.5,
        u = clamp(x - l.x, -half, half);
      const dome = l.round ? l.round * (1 - Math.sqrt(max(0, 1 - (u / half) ** 2))) : 0;
      return l.y - l.tilt * u - dome;
    }
    tap(l, speed) {
      if (this.tapDelay > 0) return;
      this.tapDelay = 0.115;
      this.emit('tap', { mat: l.mat, speed: min(12, speed) });
    }
    release(delay = 0.055) {
      this.pivot = null;
      if (this.grip)
        this.emit('release', { mat: this.held.mat, time: this.time, vy: this.vy, strain: this.strain });
      this.strain = 0;
      this.grip = null;
      this.up = 0;
      this.sliding = 0;
      this.cool = delay;
    }
    choosePaw(dx) {
      // A small dead band prevents chatter when drawing a vertical stroke.
      if (abs(dx) > 0.17) this.pawSide = sign(dx);
    }
    updatePaw() {
      if (!this.grip) this.choosePaw(this.rx);
      this.px = this.grip ? this.held.x + this.grip.u : this.x + this.rx;
      this.py = this.grip ? this.topAt(this.held, this.px) + P : this.y + this.ry;
    }
    animate(initial = false) {
      const t = this.time;
      for (const g of this.map.gates) {
        if (this.cleared & (1 << g.index)) g.open = initial ? g.open : min(1, g.open + dt * 2.75);
        else g.open = 0;
      }
      const breeze = sin(1.36 * t) + 0.47 * sin(3.7 * t);
      this.wind = this.zone === 3 ? 3.1 * breeze : this.zone === 6 ? 1.55 * breeze : 0;
      if (this.mode === 1) this.wind *= 0.48;
      for (let i = 0; i < this.map.rooms.length; i++)
        if (this.flags & (1 << i)) this.open[i] = min(1, this.open[i] + (initial ? 0 : dt * 1.85));
      for (const l of this.map.ledges) {
        const at = l.motion;
        if (!at && !l.gateExit && !initial && !l.load && l.id !== this.stand && l.id !== this.grip?.id) {
          l.dx = l.dy = 0;
          continue;
        }
        const ox = l.x,
          oy = l.y;
        if (!initial)
          l.load += ((this.stand === l.id ? 1 : this.grip?.id === l.id ? 0.32 : 0) - l.load) * 0.072;
        if (l.load < 0.0001) l.load = 0;
        const f = this.open[l.zone],
          a = t * (this.mode === 1 ? 0.79 : 1) + l.id * 1.72;
        l.width = l.w * (!l.safe && !l.fixed ? (this.mode === 2 ? 0.86 : this.mode === 1 ? 1.09 : 1) : 1);
        l.x = l.ox;
        l.y = l.oy;
        l.active = true;
        if (l.gateExit) l.active = !!(this.cleared & (1 << l.index));
        if (l.pendulum) l.active = !(this.cleared & (1 << l.index)) || this.grip?.id === l.id;
        l.tilt = 0;
        const bearing = this.stand === l.id;
        const held = this.grip?.id === l.id;
        if (!initial) {
          const point = held ? this.grip.u : bearing ? this.x - l.x : 0;
          l.turn += (clamp(point * 1.7, -1, 1) - l.turn) * 0.058;
        }
        if (l.fragile) {
          const deadline = l.fragile * (this.mode === 1 ? 2 : this.mode === 2 ? 0.83 : 1);
          if (!initial) {
            if (l.broken > 0) l.broken = max(0, l.broken - dt);
            else if (bearing || held) l.timer += dt * (bearing ? 1 : 0.55);
            else l.timer = max(0, l.timer - dt * 0.62);
            if (l.timer >= deadline) {
              l.broken = 2.95;
              l.timer = 0;
              this.emit('break', { kind: l.kind, id: l.id, x: l.x, y: l.y });
              if (held) this.release();
            }
          }
          l.active = l.broken <= 0;
          if (!initial && l.kind === 'floe' && l.stress < 0.46 && l.timer >= deadline * 0.46)
            this.emit('crackle');
          l.stress = l.timer / deadline;
          l.x += 0.043 * sin(42 * t) * l.stress ** 3;
          l.y -= l.stress ** 2 * 0.185;
          if (at === 'drift') l.x += 0.58 * l.stress ** 2;
          if (at === 'pot') l.tilt = 0.49 * l.stress ** 3;
          if (at === 'vapour') {
            // The last cloud drifts above the open shaft before it bursts.
            const gust = l.key === 'cloud' ? clamp((l.stress - 0.53) / 0.47, 0, 1) : 0;
            l.x += 0.23 * sin(a) + gust * gust * (this.mode === 1 ? 0.5 : 1.36);
            l.y += 0.095 * cos(a);
          }
        }
        if (at === 'toast') {
          if (!initial) l.timer = bearing ? min(0.65, l.timer + dt) : 0;
          l.y -= (0.13 * l.timer) / 0.65;
          if (bearing && l.timer >= 0.65 && !initial) {
            this.release(0.15);
            this.vy = 8.15;
            this.stand = -1;
            l.timer = 0;
            this.emit('toast');
          }
        }
        if (at === 'shortcut') l.y += 0.09 * sin(t * 2 + l.id);
        if (at === 'roll') {
          l.x += 0.34 * sin(a * 0.93);
          l.roll = (l.x - l.ox) / 0.32;
        }
        if (at === 'roof') l.tilt = 0.39;
        if (at === 'glacier') l.tilt = -0.16;
        if (at === 'pan' || at === 'beam' || at === 'chandelier') {
          const wave = sin(a * (at === 'beam' ? 1.32 : 1.54));
          const theta = wave * (at === 'chandelier' ? 0.49 : 0.34);
          l.x += 1.31 * sin(theta);
          l.y += 1.31 * (1 - cos(theta));
          l.tilt = (at === 'pan' ? 0.37 : at === 'beam' ? 0.19 : 0.08) * l.turn + theta * 0.19;
        }
        l.y -= l.load * l.contact.compression;
        if (at === 'deploy' || at === 'crane' || at === 'ride') {
          l.active = f > 0.68;
          if (at === 'deploy') l.width *= max(0.04, f);
          if (at === 'crane') {
            l.arm = a * 1.41;
            l.x += 0.93 * sin(l.arm);
            l.y += 0.21 * cos(l.arm);
            l.y -= 1.8 * (1 - f);
          }
          if (at === 'ride') {
            l.x += 0.94 * sin(a * 0.99);
            l.y += 0.43 * sin(a * 0.99) - 1.44 * (1 - f);
          }
        }
        // These props start under the weight of the box. The paw alone can
        // hold the mechanism in place. Use the saved timer for the return trip.
        if (at === 'trolley' || at === 'hoist' || at === 'seesaw') {
          const delay = 0.72,
            duration = at === 'hoist' ? 1.45 : 1.1;
          if (!initial) {
            const before = l.timer;
            // A steady seat engages the clutch. A quick paw traverse leaves
            // the prop parked. Once engaged the box can ride it while reaching.
            if (bearing && l.timer < delay) l.timer = min(delay, this.perched);
            else l.timer = clamp(l.timer + dt * (bearing ? 1 : held ? 0 : -0.73), 0, delay + duration);
            if (before < delay && l.timer >= delay) this.emit('travel', { id: l.id, motion: at });
          }
          const f = clamp((l.timer - delay) / duration, 0, 1);
          const s = f * f * (3 - 2 * f);
          if (at === 'trolley') l.x += 0.64 * s;
          if (at === 'hoist') {
            l.x -= 0.42 * s;
            l.y += 0.58 * s;
          }
          if (at === 'seesaw') l.tilt = 0.39 * l.turn * s;
        }
        if (at === 'line' || at === 'ferry') {
          const delay = 0.46;
          l.active = at !== 'ferry' || f > 0.68;
          if (!initial) {
            const before = l.timer;
            l.timer = clamp(l.timer + dt * (bearing ? 1 : held ? 0 : -0.62), 0, delay + l.journey);
            if (before < delay && l.timer >= delay)
              this.emit('travel', { id: l.id, motion: l.kind === 'tram' ? 'tram' : at });
          }
          const k = clamp((l.timer - delay) / l.journey, 0, 1),
            s = k * k * (3 - 2 * k);
          l.x += l.travel * s;
          if (at === 'ferry') {
            l.arm = k * Math.PI;
            l.y += 0.45 * sin(Math.PI * k) - 1.8 * (1 - f);
          } else if (l.kind !== 'tram') l.y -= 0.54 * sin(Math.PI * s);
        }
        if (at === 'orbit') {
          l.x += 0.35 * cos(a * 1.48);
          l.y += 0.23 * sin(a * 1.48);
        }
        if (at === 'swing') {
          l.x += 0.38 * sin(a * 1.63);
          l.y += 0.13 * (1 - cos(a * 1.63)) - 0.07 * l.load;
        }
        if (at === 'wind' || at === 'float') {
          l.x += 0.22 * sin(a * 1.69);
          l.y += 0.13 * cos(a * 1.29) - 0.09 * l.load;
        }
        if (at === 'tip') {
          l.tilt = l.turn * (l.kind === 'dish' ? 0.105 : 0.23);
          l.y -= 0.17 * l.load;
          l.x += 0.1 * l.load;
        }
        l.dx = initial ? 0 : l.x - ox;
        l.dy = initial ? 0 : l.y - oy;
      }
    }
    touch() {
      for (const b of this.map.bones) {
        if (this.fish & (1 << b.zone) || abs(this.y - b.y) > 3) continue;
        if (hypot(b.x - this.px, b.y - this.py) < 0.36 || hypot(b.x - this.x, b.y - this.y) < 0.6) {
          this.fish |= 1 << b.zone;
          this.emit('fish', { zone: b.zone });
        }
      }
      for (const b of this.map.switches) {
        if (this.flags & (1 << b.zone) || abs(this.y - b.y) > 3) continue;
        const weight = b.zone === 4;
        const pull = b.zone === 2;
        const nearby = hypot(this.px - b.x, this.py - b.y) < 0.39;
        if (pull && nearby) this.handle = true;
        if (
          weight
            ? this.stand === b.id || this.grip?.id === b.id
            : pull
              ? this.handle && this.px < b.x - 0.19 && abs(this.py - b.y) < 0.5
              : nearby
        ) {
          this.flags |= 1 << b.zone;
          this.emit('switch', { zone: b.zone });
        }
        if (pull && !nearby) this.handle = false;
      }
      const dinner = this.map.at('toaster'),
        herbs = this.map.at('basil');
      if (!this.ham && hypot(this.px - dinner.x + 0.43, this.py - dinner.y - 0.33) < 0.32) {
        this.ham = true;
        this.emit('ham');
      }
      if (!this.basil && hypot(this.px - herbs.x + 0.48, this.py - herbs.y - 0.4) < 0.3) {
        this.basil = true;
        this.emit('basil');
      }
    }
    // Lip contact is swept in platform coordinates. A paw passes behind
    // the edge on the way up and hooks over it only on a downward stroke.
    seek(x0, y0, falling = false) {
      for (const g of this.map.gates) {
        if (!(this.cleared & (1 << g.index)) && this.y < g.bottom) {
          this.ry = min(this.ry, g.bottom - P - this.y);
          break;
        }
      }
      const x = this.x + this.rx,
        y = this.y + this.ry;
      let best = Infinity,
        hit;
      for (const l of this.map.ledges) {
        if (!l.active || (this.wide && l.mat === 'ice') || abs(y - l.y) > 1.1 + (l.depth || l.solid || 0))
          continue;
        const from = y0 - P - this.topAt(l, x0 + (falling ? 0 : l.dx)) + (falling ? 0 : l.dy),
          to = y - P - this.topAt(l, x);
        if (l.solid && !falling) {
          const underside = this.topAt(l, x) - l.solid;
          if (
            y0 + P <= underside - l.dy + 0.001 &&
            y + P >= underside &&
            abs(x - l.x) < l.width * 0.5 &&
            y > y0
          ) {
            this.ry = underside - P - this.y;
            this.vy -= min(0.8, 3 * abs(y - y0));
            this.tap(l, (y - y0) / dt);
            continue;
          }
        }
        if (from >= -0.018 && to <= 0.012 && from > to + 0.0001) {
          const f = clamp(from / (from - to), 0, 1),
            u = x0 + (x - x0) * f - l.x + (falling ? 0 : l.dx * (1 - f));
          if (abs(u) <= l.width * 0.5 + 0.065 && f < best) {
            best = f;
            hit = { id: l.id, u: clamp(u, -l.width / 2, l.width / 2), age: 0 };
          }
        }
        if (
          !falling &&
          l.id &&
          to < -0.02 &&
          to > -(l.solid || 0.29) &&
          abs(y0 - y) < abs(x - x0) * (l.solid ? 1.1 : 0.26)
        ) {
          const side = sign(x0 - l.x),
            edge = l.x + side * (l.width * 0.5 + P);
          if ((x0 - edge + l.dx) * side >= 0 && (x - edge) * side < 0) {
            this.rx = edge - this.x;
            // When a platform carries an idle arm into a wall, let the elbow
            // fold. Otherwise the old target pushes the box back on every tick.
            if (this.idle > 0.45 && this.on?.dx * side < 0) {
              if (abs(this.tx - this.rx) < 0.025) {
                this.tx = this.rx;
                this.markAim();
              }
              continue;
            }
            this.vx += side * min(0.42, abs(x - x0) * 3);
            this.spin -= side * abs(x - x0) * 0.37;
            this.tap(l, abs(x - x0) / dt);
          }
        }
      }
      if (hit) {
        this.grip = hit;
        if (swivel(this.held)) {
          hit.u = 0;
          this.rx = this.held.x - this.x;
          this.ry = this.held.y + P - this.y;
          this.tx = this.rx;
          this.ty = this.ry;
          this.markAim();
        }
        this.choosePaw(this.held.x + hit.u - this.x);
        if (this.held.shortcut) this.emit('shortcut');
        if (this.vy < -4.2 && this.peak - this.height > 1.4) {
          hit.rescueSpeed = -this.vy;
        }
        this.up = 0;
        this.emit('grip', {
          id: this.held.id,
          time: this.time,
          x: this.held.x + hit.u,
          y: this.topAt(this.held, this.held.x + hit.u) + P,
          mat: this.held.mat,
          catchSpeed: max(0, -this.vy),
          speed: min(13, hypot(x - x0, y - y0) / dt),
        });
        const l = this.held,
          ax = l.x + hit.u;
        if (falling && !l.shortcut && !swivel(l) && l.id && abs(ax - this.x) > 0.45)
          this.startSwing(ax, this.topAt(l, ax) + P);
      }
    }
    pull() {
      const g = this.grip,
        l = this.held;
      if (!l?.active) {
        this.release();
        return;
      }
      g.age += dt;
      if (g.age >= 0.14 && (!this.on || this.on.id === l.id)) this.support = l.id;
      // A glancing touch during a fall is not a rescue. Wait until the paw
      // has actually stopped the drop before acknowledging it.
      if (g.rescueSpeed && g.age > 0.14 && this.vy > -0.9 && !this.on) {
        this.passage = null;
        this.catchTime = 1.65;
        this.peak = this.height;
        this.emit('saveGrip', { mat: l.mat, speed: g.rescueSpeed });
        delete g.rescueSpeed;
      }
      const ax = l.x + g.u,
        ay = this.topAt(l, ax) + P;
      if (swivel(l) && !this.pivot) this.startSwing(ax, ay);
      if (this.pivot) {
        this.pendulum(l, ax, ay);
        return;
      }
      if (swivel(l)) {
        // A loose handle turns freely. It cannot be used as a rigid step.
        if (hypot(ax - this.x, ay - this.y) > R + 0.22) this.release();
        return;
      }
      const errX = ax - this.x - this.rx,
        errY = ay - this.y - this.ry;
      const grip = clamp(
        (this.wide ? l.contact.grip : mountain.materials[l.mat]) +
          (this.mode === 1 ? 0.2 : this.mode === 2 ? -0.07 : 0),
        0.1,
        1,
      );
      const load = abs(errX) + 0.06 * abs(this.vx);
      const slip = min(3.15, (1 - grip) * (max(0, load - 0.08) * 3.2 + max(0, 0.75 - grip) * 0.57));
      this.sliding = slip;
      g.u -= sign(errX || g.u) * slip * dt;
      if (abs(g.u) > l.width / 2 + 0.069 || errY < -0.145 || hypot(ax - this.x, ay - this.y) > R + 0.24) {
        if (abs(g.u) > l.width / 2 + 0.069) {
          this.scrabble = 0.54;
          this.emit('slip', { mat: l.mat, time: this.time, x: ax, y: ay });
        }
        this.release(0.085);
        return;
      }
      // Only the contact applies force. A fast extension stores momentum;
      // the normal constraint opens when the body outruns the paw.
      const fx = clamp(565 * errX - 34 * (this.vx - l.dx / dt), -119, 119) * (0.35 + 0.65 * grip);
      const fy = clamp(650 * errY - 32 * (this.vy - l.dy / dt) + 16, 0, 167);
      // Torque about the centre of mass and angular damping are integrated
      // separately from the hand spring, so a centred push produces no spin.
      this.spin += clamp(((ax - this.x) * fy - (ay - this.y) * fx) * 0.78, -114, 114) * dt;
      this.strain = min(
        1,
        (abs(fx) + abs(fy - 16)) * 0.012 + max(0, hypot(ax - this.x, ay - this.y) - 1.35) * 0.55,
      );
      this.vx += fx * dt;
      this.vy += fy * dt;
    }
    // Only the box's successive landings count. The paw may already be
    // gripping the next ledge, and a push may touch down again on the same one.
    passageArrival(key) {
      const attempt = this.passage;
      const path = this.timedPaths.get(attempt.route);
      if (key === path[attempt.index]) return;
      if (key !== path[attempt.index + 1]) {
        this.passage = null;
        return;
      }
      attempt.index++;
      if (attempt.index === path.length - 1) {
        this.passage = null;
        this.emit('split', { route: attempt.route, ticks: this.ticks - attempt.start });
      }
    }
    land(l, speed) {
      const drop = this.peak - this.height;
      this.spin -= clamp(this.x - l.x, -0.48, 0.48) * speed * 0.75;
      if (speed > 6) this.wear = min(1, this.wear + (speed - 5) * 0.037);
      if (speed > 1.25) {
        const slope = l.contour ? mountain.sample(l, this.x, true) : -l.tilt;
        this.emit('land', {
          mat: l.mat,
          speed,
          drop,
          time: this.time,
          x: this.x,
          y: this.y,
          angle: this.angle - Math.atan(slope),
          edge: clamp((abs(this.x - l.x) - l.width / 2 + 0.32) / 0.58, 0, 1) * sign(l.x - this.x),
        });
      }
      if (drop > 2.35 && speed > 2) {
        this.passage = null;
        this.longestFall = max(this.longestFall, drop);
        if (this.map.ledges[this.support]?.zone === 6 && !this.gondola) this.missedRide = true;
        this.falls++;
        if (drop > 6) this.bigFalls++;
        if (this.lastFail === this.support) this.failCount++;
        else this.failCount = 1;
        this.lastFail = this.support;
        if (this.failCount > 1) this.glare = 2.2;
        this.emit('fall', { drop, repeat: this.failCount, from: this.support });
      }
      this.peak = this.height;
      this.support = l.id;
      if (l.kind === 'cabin' && !this.gondola) {
        this.gondola = true;
        if (!this.missedRide) this.emit('firstRide');
      }
      this.emit('arrive', { id: l.id });
      if (this.passage) this.passageArrival(l.key);
      if (l.safe || l.rest) this.lastSafe = l.id;
      if (this.map.higher(l.id, this.floorHigh)) {
        this.floorHigh = l.id;
        this.emit('higher', { id: l.id, challenge: l.challenge });
        if (this.stage > this.highZone) {
          this.highZone = this.stage;
          this.emit('area', { zone: this.stage });
        }
      }
      if (l.contact.bounce && speed > 3.5 && !this.grip) {
        this.vy = min(7.65, speed * (l.kind === 'sofa' ? 0.86 : l.contact.bounce));
        this.stand = -1;
        this.emit('spring');
        return;
      }
      if (l.kind === 'bed' && this.flags & 128) this.finish();
    }
    finish() {
      if (!this.finished) {
        this.finished = true;
        this.emit('win');
      }
    }
    rescue() {
      if (this.mode !== 1 || this.finished) return false;
      this.passage = null;
      const saved = this.map.ledges[this.lastSafe];
      const l =
        saved?.active && saved.stage === this.stage
          ? saved
          : this.map.ledges[this.map.rooms[this.stage].anchor];
      this.x = l.x;
      this.y = l.y + H;
      this.stand = this.support = l.id;
      this.peak = l.y;
      this.vx = this.vy = this.angle = this.spin = 0;
      this.release();
      this.aim(0.77, 0.22);
      this.markAim();
      this.idle = this.perched = 0;
      this.rx = this.tx;
      this.ry = this.ty;
      this.updatePaw();
      this.emit('net');
      return true;
    }
    // The box has a bevelled contact band. Resolve swept side and ceiling
    // crossings only on solid props. The rear scenery stays out of the plane.
    block(oldX, oldY) {
      const hw = 0.39 + 0.08 * abs(sin(this.angle)),
        hh = H + 0.09 * abs(sin(this.angle));
      for (const l of this.map.ledges) {
        if (!l.solid || !l.active || l.id === this.stand || abs(l.y - this.y) > 1.7 + l.solid) continue;
        const side = sign(oldX - l.x + l.dx),
          outer = l.width * 0.5 + hw;
        const roof = this.topAt(l, this.x),
          base = roof - l.solid;
        if (abs(this.x - l.x) < outer - 0.03 && oldY + hh <= base - l.dy + 0.001 && this.y + hh > base) {
          this.tap(l, abs(this.vy));
          this.y = base - hh;
          this.vy = min(0, -this.vy * 0.27);
          this.spin -= side * 0.7;
        } else if (
          this.y - H < roof - 0.015 &&
          this.y + hh > base + 0.01 &&
          (oldX - l.x + l.dx) * side >= outer - 0.003 &&
          (this.x - l.x) * side < outer
        ) {
          this.tap(l, abs(this.vx));
          this.x = l.x + side * outer;
          this.spin += this.vx * 0.44;
          this.vx = l.dx / dt - this.vx * 0.2;
        }
      }
    }
    rotate() {
      const contact = this.on;
      const balance = contact?.contour
        ? Math.atan(mountain.sample(contact, this.x, true))
        : contact
          ? -Math.atan(contact.tilt)
          : 0;
      const edge = contact ? clamp(this.x - contact.x, -0.5, 0.5) : 0;
      const torque =
        (balance - this.angle) * (contact ? 109 : 36) -
        this.spin * (contact ? 13 : 6) -
        (contact && abs(this.x - contact.x) > contact.width * 0.5 ? edge * 23 : 0);
      this.spin = clamp(this.spin + torque * dt, -6, 6);
      this.angle = clamp(this.angle + this.spin * dt, -0.95, 0.95);
    }
    gravityAt(y) {
      return this.wide && this.zone === 7 && y < this.map.at('crown').oy - 0.2 ? 12.6 : gravity;
    }
    // Grip and base friction are separate. A paw on polished ice cannot
    // anchor the arm. Sliding converts height to kinetic energy (and back)
    // with a bounded loss per metre, independent of frame rate.
    glideOn(l) {
      const slope = mountain.sample(l, this.x, true),
        metric = hypot(1, slope);
      const speed = (this.vx + this.vy * slope) / metric;
      const x = this.x + this.rx;
      const below = mountain.sample(l, x) + P - (this.y + this.ry);
      const touch = abs(x - l.x) <= l.width / 2 && below > 0 && below < 1.7;
      if (touch) {
        this.brake = clamp(below * 2.45 + max(0, -this.rx * sign(speed)) * 0.37, 0, 1);
        this.ry += below;
      }
      const drag = l.contact.friction + this.brake * l.contact.braking;
      const trial = speed - (gravity * slope * dt) / metric;
      const direction = sign(trial);
      // On flat ice the exact distance uses mean speed during this tick.
      const flat = abs(slope) < 1e-10;
      const step = (direction * max(0, abs(trial) - drag * dt * (flat ? 0.5 : 1)) * dt) / metric;
      const end = clamp(this.x + step, l.x - l.width / 2, l.x + l.width / 2);
      const h = mountain.sample(l, end);
      const loss = drag * hypot(end - this.x, h - this.height);
      const v =
        step === 0
          ? 0
          : direction * Math.sqrt(max(0, speed * speed + 2 * gravity * (this.height - h) - 2 * loss));
      if (v || abs(trial) > 0.1) {
        this.x = end;
        this.y = h + H;
      }
      const nextSlope = mountain.sample(l, this.x, true);
      this.vx = v / hypot(1, nextSlope);
      this.vy = this.vx * nextSlope;
      this.glide = abs(v);
      this.peak = this.height;
      if ((this.x === l.x + l.width / 2 && v > 0) || (this.x === l.x - l.width / 2 && v < 0)) {
        this.stand = -1;
        this.emit('takeoff', { speed: v });
      }
    }
    tick() {
      this.ticks++;
      for (const key of ['catchTime', 'glare', 'scrabble', 'tapDelay']) this[key] = max(0, this[key] - dt);
      this.rotate();
      this.idle += dt;
      this.cool = max(0, this.cool - dt);
      this.animate();
      const was = this.on?.active ? this.on : null;
      if (was?.active) {
        this.support = was.id;
        this.x += was.dx;
        this.y += was.dy;
      }
      const x0 = this.px,
        y0 = this.py;
      this.rx += (this.tx - this.rx) * 0.214;
      this.ry += (this.ty - this.ry) * 0.214;
      if (!this.grip && !this.cool) this.seek(x0, y0);
      if (this.grip) this.pull();
      this.brake = this.glide = 0;
      if (was?.smooth && !this.grip) {
        this.glideOn(was);
        this.afterMotion();
        return;
      }
      this.vy = clamp(this.vy - this.gravityAt(this.y) * dt, -14.5, 8.25);
      if (!this.grip && !was) this.vx += this.wind * dt;
      if (was?.kind === 'butter' && !this.grip) this.vx += 0.53 * dt;
      if (was && !this.grip) {
        if (this.wide && was.mat === 'ice')
          this.vx = sign(this.vx) * max(0, abs(this.vx) - dt * was.contact.friction);
        else this.vx *= 1 - (this.wide ? was.contact.friction : 0.113 * mountain.materials[was.mat]);
      }
      const oldX = this.x,
        oldY = this.y;
      const prev = this.y - H,
        freeX = this.x + this.rx,
        freeY = this.y + this.ry;
      this.vx = clamp(this.vx * (this.wide && was?.mat === 'ice' ? 1 : 0.997), -7, 7);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.block(oldX, oldY);
      for (const g of this.map.gates) {
        if (this.cleared & (1 << g.index)) continue;
        if (this.y + H > g.bottom && oldY <= g.bottom) {
          this.tap({ mat: g.index === 0 ? 'wood' : 'metal' }, abs(this.vy));
          this.y = g.bottom - H;
          this.vy = -max(0, this.vy) * 0.23;
        }
        break;
      }
      const bounds = this.map.rooms[this.zone];
      if (this.x < bounds.left || this.x > bounds.right) {
        // Retain horizontal position when dropping into a narrower room.
        // Guide an outlying box back in without warping it to the new wall.
        const edge = clamp(this.x, bounds.left, bounds.right);
        const d = sign(edge - this.x);
        if (oldX >= bounds.left && oldX <= bounds.right) {
          this.x = edge;
          this.vx *= -0.15;
        } else {
          this.vx += d * dt * 14;
          this.x = clamp(this.x, this.map.left, this.map.right);
        }
      }
      this.stand = -1;
      let surface,
        level = -Infinity;
      if (this.vy <= 0.01 || was) {
        for (const l of this.map.ledges) {
          if (
            l.shortcut ||
            swivel(l) ||
            !l.active ||
            abs(l.y - prev) > 0.75 + (l.depth || 0) ||
            abs(this.x - l.x) > l.width * 0.5 + 0.26 + abs(this.x - oldX) + abs(l.dx)
          )
            continue;
          const top = this.contactHeight(l, oldX, this.x, prev, this.y - H, was === l);
          if (top > level) {
            surface = l;
            level = top;
          }
        }
      }
      if (this.wide && was && was !== surface && !this.passage) {
        for (const [route, path] of this.timedPaths)
          if (was.key === path[0]) this.passage = { route, start: this.ticks, index: 0 };
      }
      if (this.passage && this.held && !this.timedPaths.get(this.passage.route).includes(this.held.key))
        this.passage = null;
      if (surface) {
        const speed = -this.vy;
        if (surface.smooth) {
          const slope = mountain.sample(surface, this.x, true);
          this.vx = (this.vx + slope * this.vy) / (1 + slope * slope);
        }
        this.stand = surface.id;
        this.y = level + H;
        this.vy = surface.smooth ? this.vx * mountain.sample(surface, this.x, true) : 0;
        if (!this.grip) {
          const gradient = surface.smooth
            ? 0
            : (this.topAt(surface, this.x - 0.04) - this.topAt(surface, this.x + 0.04)) / 0.08;
          this.vx +=
            dt *
            clamp(
              sign(gradient) *
                max(
                  0,
                  abs(gradient) -
                    (this.wide ? surface.contact.stick : 0.11 * mountain.materials[surface.mat]),
                ) *
                12,
              -8,
              8,
            );
        }
        if (this.pivot && (!this.held.pendulum || this.map.gates[this.held.index].exit === surface.id))
          this.release(0.1);
        if (was !== surface) this.land(surface, speed);
        if (surface.kind === 'bed' && this.flags & 128) this.finish();
      }
      // An extended paw can also catch a lip as the box falls past it.
      // The earlier sweep already accounted for the ledge's own motion.
      if (!surface && !this.grip && !this.cool && this.vy < 0) this.seek(freeX, freeY, true);
      if (was?.travel && !surface && !this.grip) {
        this.vx = clamp(this.vx + was.dx / dt, -7, 7);
        this.vy = clamp(this.vy + was.dy / dt, -14.5, 8.25);
      }
      this.afterMotion();
    }
    afterMotion() {
      if (this.mode === 1 && this.y < this.map.starts[this.stage] - 1.35) this.rescue();
      this.updatePaw();
      this.touch();
      this.zone = this.zoneAt(this.height);
      this.perched =
        this.on && !this.on.smooth && (!this.wide || abs(this.vx) < 0.22) && !this.grip
          ? min(this.idle, this.perched + dt)
          : 0;
      if (this.perched > 28 && !this.slept && !this.finished) {
        this.slept = true;
        this.emit('sleep');
      }
      // Keep a bounded, evenly spaced ascent profile even on very long attempts.
      if (this.ticks % this.traceEvery === 0) {
        this.trace.push(Math.round(this.height * 10) / 10);
        if (this.trace.length > 1024) {
          this.trace = this.trace.filter((_, i) => i % 2 === 0);
          this.traceEvery *= 2;
        }
      }
      this.high = max(this.high, this.height);
      this.peak = max(this.peak, this.height);
    }
    step(seconds) {
      if (!Number.isFinite(seconds) || seconds <= 0 || this.finished) return;
      this.rest += seconds;
      while (this.rest + 1e-10 >= dt && !this.finished) {
        this.rest -= dt;
        this.tick();
      }
    }
  }
  if (typeof module !== 'undefined') module.exports = Climb;
  else window.TedClimb = Climb;
})();

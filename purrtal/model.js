// Purrtal. Metres, +Y up, bodies at their centre. No rendering or browser input in the simulation.
((root) => {
  'use strict';
  const T = root.THREE,
    V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const { abs, min, max, cos, sin, PI, hypot } = Math;
  const clamp = (n, l, h) => max(l, min(h, n)),
    H = 0.395,
    W = 0.23,
    STEP = 1 / 120,
    G = 12;
  const axes = ['x', 'z', 'y'];
  function look(yaw, pitch) {
    return V(-sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch));
  }
  function basis([x, y, z, face, w, h], index = -1) {
    const n = V();
    n[face[1]] = face[0] === '+' ? 1 : -1;
    const up = abs(n.y) === 1 ? V(0, 0, -n.y) : V(0, 1, 0);
    const right = up.clone().cross(n);
    const pos = V(x, y, z);
    const matrix = new T.Matrix4().makeBasis(right, up, n).setPosition(pos);
    return { pos, n, up, right, matrix, face, w, h, index };
  }
  const flip = new T.Matrix4().makeRotationY(PI);
  function transfer(a, b) {
    return b.matrix.clone().multiply(flip).multiply(a.matrix.clone().invert());
  }
  function angles(d) {
    return [Math.atan2(-d.x, -d.z), Math.asin(clamp(d.y, -1, 1))];
  }
  function bounds([x, y, z, w, h, d, kind], i) {
    const half = V(w / 2, h / 2, d / 2);
    return Object.assign(new T.Box3(V(x, y, z).sub(half), V(x, y, z).add(half)), { kind, i });
  }
  const walls = [
    [0, -0.5, 0, 14, 1, 18],
    [0, 7.5, 0, 14, 1, 18],
    [-6.5, 3.5, 0, 1, 7, 18],
    [6.5, 3.5, 0, 1, 7, 18],
    [0, 3.5, -8.5, 14, 7, 1],
    [0, 3.5, 8.5, 14, 7, 1],
  ].map(bounds);
  function body(x, y, z, cat = false) {
    const h = cat ? H : 0.2,
      r = cat ? W : 0.19;
    return {
      p: V(x, y + h, z),
      v: V(),
      spawn: V(x, y + h, z),
      ext: V(r, h, r),
      cat,
      grounded: true,
      launched: false,
      sneak: 0,
      sneaking: false,
      roll: 0,
      rollAxis: V(1, 0, 0),
      spin: 0,
      warps: 0,
    };
  }
  function contains(g, p, b = null) {
    const d = p.clone().sub(g.pos);
    return (
      abs(g.right.dot(d)) <= 0.77 - (b ? b.ext.x * 0.68 : 0) &&
      abs(g.up.dot(d)) <= 1.135 - (b ? (g.n.y ? b.ext.x : b.ext.y) * 0.9 : 0)
    );
  }
  function ahead(g, p) {
    return g.n.dot(p) - g.n.dot(g.pos);
  }
  function ready(array) {
    return array.every(Boolean);
  }

  class Run {
    constructor(level, { paper = false, assist = true } = {}) {
      this.level = level;
      const [x, y, z, yaw = 0, pitch = 0] = level.spawn;
      this.player = body(x, y, z, true);
      this.yaw = yaw;
      this.pitch = pitch;
      this.assist = assist;
      this.boxes = (level.boxes || []).map(bounds);
      this.solid = walls.concat(this.boxes);
      const [ex, ey, ez] = level.exit;
      const across = abs(ex) > 4.1 && abs(ez) < 5.7;
      this.door = bounds([ex, ey + 1.11, ez, across ? 0.18 : 1.84, 2.22, across ? 1.84 : 0.18, 'door']);
      this.solid.push(this.door);
      if (level.shutter) {
        this.barrier = bounds(level.shutter);
        this.solid.push(this.barrier);
      }
      this.panels = level.panels.map(basis);
      this.gates = [0, 1].map((i) => (level.gates?.[i] ? basis(level.gates[i]) : null));
      this.cans = (level.cans || []).map((c) => body(...c.slice(0, 3)));
      this.pads = (level.pads || []).map(() => false);
      this.ears = level.ears || [];
      this.sequence = level.sequence?.length ? level.sequence : this.ears.map((_, i) => i);
      this.heard = 0;
      this.echoPad = -1;
      this.echoSince = -1;
      this.paper = paper;
      this.paperNew = false;
      this.drops = level.dropper;
      this.heightIndex = 0;
      this.pending = -1;
      this.time = 0;
      this.remainder = 0;
      this.placing = 0;
      this.events = [];
      this.won = false;
      this.nextStep = 0;
      this.held = null;
      this.coyote = 0.12;
      this.jumpBuffer = 0;
      this.voiceUntil = 0;
      this.open = false;
      this.lifting = false;
      this.canWarps = 0;
      this.flights = this.canFlights = 0;
      this.jetTimes = (level.jets || []).map(() => -100);
      this.lit = (level.beams || []).map(() => false);
      this.rays = this.lit.map(() => []);
      this.failures = 0;
      this.check(false);
    }
    get eye() {
      return this.player.p.clone().add(V(0, 0.59 - H - this.player.sneak * 0.18, 0));
    }
    get dir() {
      return look(this.yaw, this.pitch);
    }
    get paired() {
      return !!(this.gates[0] && this.gates[1]);
    }
    get lift() {
      return this.drops?.heights?.[this.heightIndex] ?? this.drops?.at[1];
    }
    event(name, text = '', pos, strength = 1) {
      this.events.push({ name, text, pos: pos?.clone(), strength });
    }
    drain() {
      const e = this.events;
      this.events = [];
      return e;
    }
    turn(dx, dy) {
      this.yaw += dx;
      this.pitch = clamp(this.pitch + dy, -1.564, 1.564);
    }
    ray(origin, direction, passGrate = false) {
      let dist = Infinity,
        hit = null;
      const ray = new T.Ray(origin, direction),
        p = V();
      for (const s of this.solid) {
        if (
          (s === this.door && this.open) ||
          (s === this.barrier && this.lifting) ||
          (passGrate && s.kind === 'grate')
        )
          continue;
        if (ray.intersectBox(s, p)) {
          const d = origin.distanceTo(p);
          if (d < dist) {
            dist = d;
            hit = s;
          }
        }
      }
      return { dist, hit };
    }
    sight(a, b, grate = false) {
      const d = b.clone().sub(a),
        len = d.length();
      return len < 0.03 || this.ray(a, d.normalize(), grate).dist >= len - 0.08;
    }
    aim(origin = this.eye, direction = this.dir) {
      const stop = this.ray(origin, direction, true);
      let best = null,
        dist = min(24, stop.dist + 0.045);
      for (const p of this.panels) {
        const facing = p.n.dot(direction);
        if (facing >= -0.001) continue;
        const d = -ahead(p, origin) / facing;
        if (d < 0.025 || d > dist) continue;
        const local = origin.clone().addScaledVector(direction, d).sub(p.pos);
        let u = p.right.dot(local),
          v = p.up.dot(local);
        const snap = this.assist ? 0.19 : 0.015;
        if (abs(u) > p.w / 2 + snap || abs(v) > p.h / 2 + snap) continue;
        u = p.w <= 2.41 ? 0 : clamp(u, -p.w / 2 + 0.83, p.w / 2 - 0.83);
        if (!p.n.y) {
          const bottom = p.pos.y - p.h / 2;
          const aligned =
            bottom < 0.101 ||
            this.boxes.some(
              (b) =>
                abs(b.max.y - bottom) < 0.105 &&
                p.pos.x >= b.min.x - 0.1 &&
                p.pos.x <= b.max.x + 0.1 &&
                p.pos.z >= b.min.z - 0.1 &&
                p.pos.z <= b.max.z + 0.1,
            );
          if (aligned) {
            // Blend out the step-free entry assist. Aiming a millimetre higher
            // must not suddenly raise the whole opening by eighty centimetres.
            const height = v + p.h / 2;
            const free = p.h <= 2.81 ? 0 : clamp((height - 1.95) / 0.7, 0, 1);
            v = 1.13 - p.h / 2 + free * (min(height, p.h - 1.15) - 1.13);
          } else v = p.h <= 2.81 ? 0 : clamp(v, -p.h / 2 + 1.13, p.h / 2 - 1.15);
        } else v = p.h <= 2.81 ? 0 : clamp(v, -p.h / 2 + 1.18, p.h / 2 - 1.18);
        const q = p.pos.clone().addScaledVector(p.right, u).addScaledVector(p.up, v);
        best = basis([q.x, q.y, q.z, p.face, p.w, p.h], p.index);
        dist = d;
      }
      return best;
    }
    valid(g, i) {
      if (!g) return 'Auf weisse Keramik zielen';
      if (this.level.locked === i) return 'Diese Klappe bleibt hier';
      const other = this.gates[1 - i];
      if (other && other.face === g.face && abs(ahead(other, g.pos)) < 0.05) {
        const d = g.pos.clone().sub(other.pos);
        if (abs(g.right.dot(d)) < 1.67 && abs(g.up.dot(d)) < 2.38) return 'Etwas mehr Abstand';
      }
      const old = this.gates[i];
      if (
        this.paired &&
        old &&
        [this.player, ...this.cans].some(
          (b) =>
            b !== this.held && abs(ahead(old, b.p)) < b.ext[old.face[1]] - 0.006 && contains(old, b.p, b),
        )
      )
        return 'Klappe noch belegt';
      return '';
    }
    place(i, g = this.aim()) {
      const reason = this.valid(g, i);
      if (reason) {
        this.event('bad', reason);
        return false;
      }
      this.gates[i] = g;
      this.placing++;
      this.event('gate' + i, !this.paired ? 'Jetzt die zweite Klappe setzen' : '', g.pos);
      return true;
    }
    nearSwitch() {
      if (!this.drops?.switch) return false;
      const p = V(...this.drops.switch).add(V(0, 0.46, 0));
      return this.eye.distanceTo(p) < 1.66 && this.sight(this.eye, p);
    }
    closestCan() {
      const eye = this.eye,
        dir = this.dir;
      let choice = null,
        nearest = 1.58;
      for (const b of this.cans) {
        const diff = b.p.clone().sub(eye),
          d = diff.length();
        if (b === this.held || d > nearest || !this.sight(eye, b.p)) continue;
        if (d > 0.77 && diff.normalize().dot(dir) < 0.45) continue;
        nearest = d;
        choice = b;
      }
      return choice;
    }
    carryPoint() {
      const origin = this.eye,
        dir = this.dir;
      const dist = this.ray(origin, dir).dist;
      const p = origin.clone().addScaledVector(dir, min(0.83, max(0.06, dist - 0.24)));
      p.y = max(this.player.p.y - H + 0.207, p.y - 0.16);
      for (const a of axes)
        p[a] = clamp(
          p[a],
          a === 'y' ? 0.202 : a === 'x' ? -5.799 : -7.799,
          a === 'y' ? 6.799 : a === 'x' ? 5.799 : 7.799,
        );
      return p;
    }
    release(push) {
      const b = this.held || this.closestCan();
      if (!b) {
        this.event('bad', 'Geh näher an die Dose');
        return;
      }
      if (b === this.held) b.p.copy(this.carryPoint());
      this.held = null;
      b.grounded = false;
      b.v.set(0, 0, 0);
      if (push) {
        b.v.copy(this.dir).multiplyScalar(4.7);
        b.v.y = max(0.08, b.v.y + 0.28);
        b.spin = 2.8;
        b.rollAxis.set(b.v.z, 0, -b.v.x).normalize();
      } else {
        // A gentle magnetic lip makes placing a can predictable at cat eye height.
        for (const [x, y, z] of this.level.pads || []) {
          const target = V(x, y + 0.203, z);
          if (
            hypot(b.p.x - x, b.p.z - z) < 0.85 &&
            abs(b.p.y - target.y) < 1.24 &&
            this.sight(b.p, target)
          ) {
            b.p.copy(target);
            break;
          }
        }
      }
      this.event(push ? 'push' : 'drop', '', b.p);
    }
    action(key) {
      if (this.won) return;
      if (key === 'gate0' || key === 'gate1') return this.place(Number(key.at(-1)));
      if (key === 'jump') {
        this.jumpBuffer = 0.15;
        return;
      }
      if (key === 'meow') return this.meow();
      if (key === 'recall') return this.recall();
      if (key === 'use' || key === 'push') {
        if (this.held) return this.release(key === 'push');
        if (this.nearSwitch()) {
          if (key === 'use') {
            this.heightIndex = (this.heightIndex + 1) % this.drops.heights.length;
            this.event('ui', 'Abwurfhöhe ' + this.lift.toFixed(2).replace('.', ',') + ' m');
          } else if (!this.drops.voice) this.drop();
          else this.event('bad', 'Miaue ins Mikrofon');
          return;
        }
        if (key === 'push') return this.release(true);
        const b = this.closestCan();
        if (!b) {
          this.event('bad', 'Geh näher an die Dose');
          return;
        }
        this.held = b;
        b.launched = false;
        b.v.set(0, 0, 0);
        b.roll = b.spin = 0;
        this.event('pickup', '', b.p);
      }
    }
    recall() {
      this.held = null;
      this.cans = this.cans.filter((b) => !b.fromDrop);
      for (const b of this.cans) {
        b.p.copy(b.spawn);
        b.launched = false;
        b.v.set(0, 0, 0);
        b.roll = b.spin = 0;
      }
      if (this.drops?.voice) {
        this.heard = 0;
        this.pending = -1;
      }
      this.event('can', 'Dosenausgabe zurückgesetzt');
    }
    drop() {
      if (!this.drops) return;
      if (this.held?.fromDrop) this.held = null;
      this.cans = this.cans.filter((b) => !b.fromDrop);
      const [x, , z] = this.drops.at;
      const b = body(x, this.lift - 0.2, z);
      b.fromDrop = true;
      b.grounded = false;
      this.cans.push(b);
      this.pending = -1;
      this.event('launch', '', b.p);
    }
    standingOn(i) {
      const [x, y, z] = this.level.pads[i],
        p = this.player.p;
      return abs(p.y - H - y) < 0.09 && hypot(p.x - x, p.z - z) < 0.71;
    }
    echoHere() {
      if (!this.level.echo || !this.player.grounded) return -1;
      return this.level.echoPads.find((i) => this.standingOn(i)) ?? -1;
    }
    meow() {
      if (this.time < this.voiceUntil) return;
      this.voiceUntil = this.time + 0.78;
      const origin = this.eye,
        dir = this.dir;
      const pad = this.echoHere();
      if (pad !== -1) {
        this.echoPad = pad;
        this.echoSince = this.time;
        this.event('meow', '', origin);
        this.event('echo', 'Echo-Ted hält die Waage', V(...this.level.pads[pad]));
        return;
      }
      let source = origin,
        via = false;
      if (this.paired) {
        for (const [i, g] of this.gates.entries()) {
          const d = g.pos.clone().sub(origin);
          if (d.length() > 2.15 || ahead(g, origin) < -0.02 || !this.sight(origin, g.pos, true)) continue;
          if (dir.dot(d.normalize()) < 0.4 && !(ahead(g, origin) < 1.1 && contains(g, origin))) continue;
          const other = this.gates[1 - i];
          source = other.pos.clone().addScaledVector(other.n, 0.12);
          via = true;
          break;
        }
      }
      this.event('meow', '', source);
      this.events.at(-1).via = via;
      if (!this.ears.length || this.pending >= 0) return;
      if (this.heard === this.sequence.length) {
        if (!this.drops?.voice) return;
        this.heard = 0;
      }
      if (this.level.throughSound && !via) {
        this.event('tip', 'Miaue direkt in eine verbundene Klappe');
        return;
      }
      const heard = this.ears
        .map((a, i) => {
          const p = V(...a);
          return { i, p, d: p.distanceTo(source) };
        })
        .filter((a) => a.d <= 3.04 && this.sight(source, a.p, true))
        .sort((a, b) => a.d - b.d);
      if (!heard.length) {
        this.event('tip', 'Das Mikrofon hört dich hier nicht');
        return;
      }
      if (heard[0].i !== this.sequence[this.heard]) {
        this.heard = 0;
        this.event('bad', 'Falsches Ohr · Folge wiederholen');
        this.events.at(-1).wrongEar = true;
        return;
      }
      this.heard++;
      this.event('ear', '', heard[0].p);
      if (this.heard === this.sequence.length && this.drops?.voice) this.pending = this.drops.delay || 3;
    }

    // The collider stays closed except at a linked cutout in the actual face being touched.
    mouth(b, s, a, sign) {
      if (!this.paired) return null;
      for (const g of this.gates) {
        if (g.n[a] !== -sign || abs(g.pos[a] - (sign > 0 ? s.min[a] : s.max[a])) > 0.04) continue;
        if (contains(g, b.p, b)) return g;
      }
      return null;
    }
    transport(b, g) {
      const out = this.gates[1 - this.gates.indexOf(g)],
        matrix = transfer(g, out);
      const gaze = b.cat
        ? new T.Quaternion()
            .setFromRotationMatrix(matrix)
            .multiply(new T.Quaternion().setFromEuler(new T.Euler(this.pitch, this.yaw, 0, 'YXZ')))
        : null;
      b.p.applyMatrix4(matrix);
      const rotation = new T.Matrix3().setFromMatrix4(matrix);
      b.v.applyMatrix3(rotation);
      b.p.addScaledVector(out.n, 0.003);
      if (b.cat) {
        const d = this.dir.applyMatrix3(rotation);
        const fallback = V(-sin(this.yaw), 0, -cos(this.yaw)).applyMatrix3(rotation);
        const face = abs(d.y) > 0.995 ? (abs(fallback.y) < 0.99 ? fallback : out.n) : d;
        this.yaw = angles(face)[0];
        const limit = g.n.y === -out.n.y ? 1.564 : 0.91;
        this.pitch = clamp(angles(d)[1], -limit, limit);
        if (out.n.y === 0 && g.n.y !== 0) {
          this.yaw = angles(out.n)[0];
          this.pitch = -0.1;
        }
        this.coyote = 0;
        this.player.control = 0.18;
        if (this.held) {
          this.canWarps++;
          this.held.warps++;
        }
      } else {
        this.canWarps++;
        b.rollAxis.applyMatrix3(rotation);
        b.spin = 3.2;
        b.roll = g.n.y !== 0 ? -PI / 2 : 0;
      }
      b.warps++;
      b.grounded = false;
      this.event('warp', '', out.pos, b.cat ? 1 : 0.62);
      // Keep the optical exit orientation separate from the upright movement frame.
      if (gaze) {
        const upright = new T.Quaternion().setFromEuler(new T.Euler(this.pitch, this.yaw, 0, 'YXZ'));
        this.events.at(-1).viewOffset = upright.invert().multiply(gaze);
      }
    }
    jetActive(index) {
      const lock = this.level.jetLocks?.[index];
      return lock == null || !!this.lit[lock];
    }
    launch(body) {
      if (!body.grounded || !this.level.jets) return;
      for (const [i, jet] of this.level.jets.entries()) {
        const [x, y, z, vx, vy, vz] = jet;
        if (
          !this.jetActive(i) ||
          abs(body.p.y - body.ext.y - y) > 0.075 ||
          hypot(x - body.p.x, z - body.p.z) > 0.71
        )
          continue;
        // The air cup centres its load before pushing. The launch follows the
        // ordinary gravity, collision and portal integrator from this point.
        body.p.set(x, y + body.ext.y, z);
        body.v.set(vx, vy, vz);
        body.grounded = false;
        body.launched = true;
        if (body.cat) {
          this.flights++;
          this.jumpBuffer = this.coyote = 0;
        } else {
          this.canFlights++;
          body.spin = 3.1;
          body.rollAxis.set(vz, 0, -vx);
          if (body.rollAxis.lengthSq() < 1e-8) body.rollAxis.x = 1;
          body.rollAxis.normalize();
        }
        this.jetTimes[i] = this.time;
        this.event('jet', '', body.p, body.cat ? 1 : 0.6);
        return;
      }
    }
    // A light path only changes when a gate moves or a door/shutter flips.
    // Trace to solid surfaces; a connected opening transports the actual
    // intersection point and direction, including any off-centre offset.
    illuminate(signals) {
      if (!this.lit.length) return;
      const [a, b] = this.gates;
      const last = this.optics;
      if (last && last.a === a && last.b === b && last.open === this.open && last.up === this.lifting)
        return;
      this.optics = { a, b, open: this.open, up: this.lifting };
      for (const [index, beam] of this.level.beams.entries()) {
        const target = V(...beam.target);
        let start = V(...beam.from),
          dir = basis([...beam.from, beam.dir]).n;
        const segments = this.rays[index];
        segments.length = 0;
        // Bound the visible path even when parallel panels form an optical loop.
        for (let pass = 0; pass < 4; pass++) {
          const stop = this.ray(start, dir, true);
          const range = min(32, stop.dist);
          const projection = target.clone().sub(start).dot(dir);
          const focus = start.clone().addScaledVector(dir, projection);
          if (
            projection >= 0 &&
            projection <= range + 0.001 &&
            focus.distanceToSquared(target) <= 0.53 * 0.53
          ) {
            segments.push([start, focus]);
            if (!this.lit[index] && this.level.ordered && index !== this.lit.indexOf(false)) {
              if (signals) {
                this.event('tip', 'Zuerst Licht ' + (this.lit.indexOf(false) + 1) + ' verbinden');
                this.events.at(-1).wrongOrder = true;
              }
            } else if (!this.lit[index]) {
              this.lit[index] = true;
              if (signals) {
                this.event('light', '', target);
                this.events.at(-1).index = index;
              }
            }
            break;
          }
          const end = start.clone().addScaledVector(dir, range);
          segments.push([start, end]);
          if (!this.paired || pass === 3) break;
          const mouth = this.gates.findIndex(
            (g) => g.n.dot(dir) < -0.001 && abs(ahead(g, end)) < 0.035 && contains(g, end),
          );
          if (mouth < 0) break;
          const exit = this.gates[1 - mouth],
            tx = transfer(this.gates[mouth], exit);
          start = end.clone().applyMatrix4(tx).addScaledVector(exit.n, 0.018);
          dir.transformDirection(tx);
        }
      }
    }
    physics(b, dt) {
      const grounded = b.grounded,
        fallSpeed = -b.v.y;
      b.v.y = max(-39, b.v.y - G * dt);
      b.grounded = false;
      const count = max(1, Math.ceil((b.v.length() * dt) / 0.075));
      for (let j = 0; j < count; j++) {
        const from = b.p.clone(),
          inc = b.v.clone().multiplyScalar(dt / count);
        for (const a of axes) {
          if (abs(inc[a]) < 1e-10) continue;
          const sign = Math.sign(inc[a]),
            h = b.ext[a];
          b.p[a] += inc[a];
          for (const s of this.solid) {
            if ((s === this.door && this.open) || (s === this.barrier && this.lifting)) continue;
            const face = sign > 0 ? s.min[a] : s.max[a];
            if ((b.p[a] - face) * sign < -h || (from[a] - face) * sign > 0.001) continue;
            if (
              axes.some(
                (k) =>
                  k !== a && (b.p[k] + b.ext[k] <= s.min[k] + 1e-6 || b.p[k] - b.ext[k] >= s.max[k] - 1e-6),
              )
            )
              continue;
            if (this.mouth(b, s, a, sign)) continue;
            b.p[a] = face - sign * h;
            b.launched = false;
            const floor = a === 'y' && sign === -1;
            const impact = abs(b.v[a]);
            // The magnetic dishes catch the first contact, even on a high-speed drop.
            const caught =
              !b.cat &&
              floor &&
              this.level.pads?.some(
                ([x, y, z]) => abs(y - face) < 0.082 && hypot(x - b.p.x, z - b.p.z) < 0.71,
              );
            if (!b.cat && !caught && impact > (floor ? 3.1 : 1.4)) {
              b.v[a] = -sign * min(floor ? 1.85 : 3.2, impact * (floor ? 0.21 : 0.38));
              if (!floor) b.spin = -0.52 * b.spin;
              this.event('bounce', '', b.p, clamp(impact / 7, 0.25, 1.2));
            } else {
              if (floor) b.grounded = true;
              b.v[a] = 0;
            }
          }
        }
        if (this.paired) {
          for (const g of this.gates) {
            if (ahead(g, from) >= -1e-6 && ahead(g, b.p) < -1e-7 && contains(g, b.p, b)) {
              this.transport(b, g);
              break;
            }
          }
        }
      }
      if (b.grounded && !grounded && fallSpeed > 1.9) {
        this.event(b.cat ? 'land' : 'can', '', b.p, clamp(fallSpeed / 6, 0.4, 1.2));
      }
      if (!b.cat) {
        if (!b.grounded) b.roll += b.spin * dt;
        else {
          // Settle along the shortest arc, without unwinding a long drop in reverse.
          b.roll = Math.atan2(sin(b.roll), cos(b.roll));
          const drag = Math.exp(-dt * 5.2);
          b.v.x *= drag;
          b.v.z *= drag;
          b.spin -= (340 * b.roll + 28 * b.spin) * dt;
          b.roll += b.spin * dt;
          if (abs(b.roll) + abs(b.spin) < 0.002) b.roll = b.spin = 0;
          if (b.v.length() < 0.028) b.v.set(0, 0, 0);
        }
        for (const [x, y, z] of this.level.pads || []) {
          if (
            b.v.y <= 0 &&
            abs(b.p.y - y - 0.2) < 0.082 &&
            hypot(x - b.p.x, z - b.p.z) < 0.71 &&
            (b.grounded || b.v.y < -0.1)
          ) {
            b.p.set(x, y + 0.2, z);
            b.v.set(0, 0, 0);
            b.grounded = true;
            b.roll = b.spin = 0;
            break;
          }
        }
      }
      const lost =
        abs(b.p.x) > 6.07 ||
        b.p.y < -0.05 ||
        b.p.y > 7.05 ||
        abs(b.p.z) > 8.07 ||
        (b.p.y - b.ext.y < 0.05 &&
          (this.level.pit || []).some(([x, z, w, d]) => abs(b.p.x - x) < w / 2 && abs(b.p.z - z) < d / 2));
      if (lost) {
        b.p.copy(b.spawn);
        b.v.set(0, 0, 0);
        b.grounded = true;
        b.roll = b.spin = 0;
        if (b.fromDrop) this.cans = this.cans.filter((c) => c !== b);
        b.launched = false;
        this.failures++;
        if (b.cat) {
          this.yaw = this.level.spawn[3] || 0;
          this.pitch = this.level.spawn[4] || 0;
        }
        this.event('fall', b.cat ? 'Noch einmal · zurück auf festem Boden' : 'Dose zurück an der Ausgabe');
        this.events.at(-1).player = b.cat;
      } else this.launch(b);
    }
    check(signals = true) {
      const level = this.level;
      for (let i = 0; i < this.pads.length; i++) {
        const [x, y, z] = level.pads[i];
        const yes =
          this.echoPad === i ||
          (level.latch && this.pads[i]) ||
          [this.player, ...this.cans].some(
            (b) => b !== this.held && abs(b.p.y - b.ext.y - y) < 0.09 && hypot(b.p.x - x, b.p.z - z) < 0.71,
          );
        if (yes !== this.pads[i] && signals) this.event('pad', '', V(x, y, z), yes ? 1 : 0.55);
        this.pads[i] = yes;
      }
      if (!this.paper && level.paper) {
        const p = V(...level.paper).add(V(0, 0.35, 0));
        if (this.player.p.distanceTo(p) < 1.05 && this.sight(this.eye, p)) {
          this.paper = this.paperNew = true;
          this.event('paper', 'Kassenbon gefunden', p);
        }
      }
      this.illuminate(signals);
      const allLit = ready(this.lit),
        allPads = ready(this.pads),
        allEars = this.heard === this.sequence.length;
      const open =
        level.sandbox ||
        (allPads &&
          allEars &&
          allLit &&
          this.flights >= (level.flights || 0) &&
          this.canFlights >= (level.canFlights || 0) &&
          this.player.warps >= (level.warps || 0) &&
          this.canWarps >= (level.canWarps || 0));
      const lift =
        level.shutterMode === 'light'
          ? allLit
          : level.shutterMode === 'pads'
            ? allPads
            : allPads && allEars && allLit;
      if (!lift && this.barrier && this.lifting) {
        this.lifting = [this.player, ...this.cans].some((b) => this.barrier.distanceToPoint(b.p) < 0.48);
      } else this.lifting = lift;
      if (open !== this.open && open && signals) this.event('door', 'Ausgang offen', V(...level.exit));
      this.open = open;
      const [x, y, z] = level.exit,
        p = this.player.p;
      if (signals && open && hypot(p.x - x, p.z - z) < 0.96 && abs(p.y - H - y) < 0.73) {
        this.won = true;
        this.event('win');
      }
    }
    tick(delta, input = {}) {
      this.remainder += min(0.25, max(0, delta));
      while (this.remainder + 1e-10 >= STEP && !this.won) {
        this.remainder -= STEP;
        this.step(STEP, input);
      }
    }
    step(dt, control) {
      this.time += dt;
      const b = this.player,
        forward = control.forward || 0,
        side = control.side || 0;
      if (this.pending >= 0) {
        const beat = Math.ceil(this.pending);
        this.pending -= dt;
        if (this.pending <= 0) this.drop();
        else if (beat !== Math.ceil(this.pending)) this.event('tick', '', V(...this.drops.at));
      }
      b.sneaking = !!control.sneak;
      b.sneak += (Number(b.sneaking && b.grounded) - b.sneak) * (1 - Math.exp(-dt * 13));
      const speed = (control.slow || b.sneaking ? 2.2 : 4.5) / max(1, hypot(forward, side));
      const targetX = (cos(this.yaw) * side - sin(this.yaw) * forward) * speed,
        targetZ = (-cos(this.yaw) * forward - sin(this.yaw) * side) * speed;
      b.control = max(0, (b.control || 0) - dt);
      this.coyote = b.grounded ? 0.099 : this.coyote - dt;
      if (!b.control && !b.launched) {
        if (b.grounded) {
          const smooth = 1 - Math.exp(-dt * (side || forward ? 19 : 26));
          b.v.x += (targetX - b.v.x) * smooth;
          b.v.z += (targetZ - b.v.z) * smooth;
        } else if (side || forward) {
          const alignment = (b.v.x * targetX + b.v.z * targetZ) / 4.5;
          const extra = clamp(4.5 - alignment, 0, dt * 9);
          b.v.x += (targetX * extra) / 4.5;
          b.v.z += (targetZ * extra) / 4.5;
        }
      }
      if (this.jumpBuffer > 0 && this.coyote > 0) {
        this.jumpBuffer = this.coyote = 0;
        b.v.y = 4.8;
        b.grounded = false;
        this.event('jump');
      }
      this.jumpBuffer -= dt;
      this.physics(b, dt);
      if (b.grounded && hypot(b.v.x, b.v.z) > 0.48 && this.time > this.nextStep) {
        this.event('step', '', null, min(1, hypot(b.v.x, b.v.z) / 4.5));
        this.nextStep = this.time + (b.sneaking ? 0.335 : 0.235);
      }
      for (const c of this.cans) {
        if (c === this.held) {
          c.p.copy(this.carryPoint());
          continue;
        }
        this.physics(c, dt);
      }
      this.check();
    }
  }
  // Daily plans are tied to the civil day in Zurich. Mirroring preserves every distance and normal.
  function day(date = new Date()) {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Zurich',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = Object.fromEntries(fmt.formatToParts(date).map((a) => [a.type, a.value]));
    return parts.year + '-' + parts.month + '-' + parts.day;
  }
  function random(seed) {
    let s = 2166136261;
    for (const c of String(seed)) s = Math.imul(s ^ c.charCodeAt(0), 16777619) >>> 0;
    return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  function series(seed, limit = 36) {
    const rng = random('napf-1/' + seed),
      ids = Array.from({ length: limit }, (_, i) => i + 1);
    for (let i = ids.length - 1; i > 0; i--) {
      const n = Math.floor(rng() * (i + 1));
      [ids[i], ids[n]] = [ids[n], ids[i]];
    }
    return ids;
  }
  // Each block contains all chambers once. Shuffle within six bands of six,
  // shuffling the order and reversing the layout on the next visit.
  function nightRoom(seed, index, count = 36) {
    const cycle = Math.floor(index / count),
      slot = index % count,
      band = Math.floor(slot / 6);
    const base = series(seed, count);
    const group = base.slice(band * 6, band * 6 + 6);
    const order = series(seed + '-block-' + cycle + '-' + band, 6);
    const choice = order[slot % 6] - 1;
    return { id: group[choice], flipped: (cycle + choice) % 2 === 1 };
  }
  function mirror(input) {
    const l = JSON.parse(JSON.stringify(input));
    const x = (p) => {
      if (p) p[0] *= -1;
    };
    x(l.spawn);
    l.spawn[3] = -(l.spawn[3] || 0);
    x(l.exit);
    x(l.paper);
    x(l.shutter);
    for (const k of ['boxes', 'cans', 'ears', 'pads', 'pit']) l[k]?.forEach(x);
    for (const jet of l.jets || []) {
      x(jet);
      jet[3] *= -1;
    }
    const reverse = (face) => (face === '+x' ? '-x' : face === '-x' ? '+x' : face);
    for (const beam of l.beams || []) {
      x(beam.from);
      x(beam.target);
      beam.dir = reverse(beam.dir);
      if (beam.normal) beam.normal = reverse(beam.normal);
    }
    for (const p of [...(l.panels || []), ...(l.gates || [])]) {
      if (!p) continue;
      x(p);
      p[3] = reverse(p[3]);
    }
    if (l.dropper) {
      x(l.dropper.at);
      x(l.dropper.switch);
    }
    for (const key of ['objective', 'hint', 'solution'])
      if (l[key])
        l[key] = l[key].replace(/\b(links?|rechts?)(e[nrms]?)?\b/gi, (full, side, ending) => {
          let out =
            (side.toLowerCase().startsWith('link') ? 'recht' : 'link') +
            (side.endsWith('s') ? 's' : '') +
            (ending || '');
          return full[0] === full[0].toUpperCase() ? out[0].toUpperCase() + out.slice(1) : out;
        });
    return l;
  }
  root.PurrGame = {
    Run,
    V,
    basis,
    angles,
    look,
    transfer,
    STEP,
    day,
    series,
    nightRoom,
    mirror,
    contains,
    ahead,
    H,
  };
})(window);

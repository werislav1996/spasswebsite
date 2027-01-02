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
      ride: null,
      wind: V(),
      launched: false,
      sneak: 0,
      sneaking: false,
      roll: 0,
      rollAxis: V(1, 0, 0),
      spin: 0,
      warps: 0,
    };
  }
  const apertureWidth = 0.77,
    apertureHeight = 1.135;
  function contains(g, p, b = null) {
    const d = p.clone().sub(g.pos);
    return (
      abs(g.right.dot(d)) <= apertureWidth - (b ? b.ext.x * 0.68 : 0) &&
      abs(g.up.dot(d)) <= apertureHeight - (b ? (g.n.y ? b.ext.x : b.ext.y) * 0.9 : 0)
    );
  }
  function ahead(g, p) {
    return g.n.dot(p) - g.n.dot(g.pos);
  }
  function ready(array) {
    return array.every(Boolean);
  }

  // Runtime state belongs to one attempt. Never mutate a shared room when a
  // spindle turns, a prism latches or a platform carries an opening.
  const workshopMachines = [
    { kind: 'platform', at: [3.86, 0.35, -5.6], to: [3.86, 2.16, -5.6], w: 2.6, d: 3, panel: true },
    { kind: 'belt', at: [3.11, 0, 1.45], w: 1.54, d: 4.72, dir: [0, 0, -1], speed: 1.35, mode: 'reverse' },
    {
      kind: 'fan',
      at: [-4.77, 0.12, 0.78],
      dir: [0, 1, 0],
      ear: [-5.67, 1.03, 1.98],
      length: 4.5,
      force: 21,
    },
    { kind: 'mirror', at: [2.02, 1.13, -3.1], angle: 0 },
    { kind: 'timer', at: [2.96, 0.64, 4.44], target: [3.1, 0, 3.58], delay: 3, duration: 5, link: 'belt' },
  ];
  function normalFor(m, angle) {
    return m.axis === 'x' ? V(0, cos(angle), sin(angle)) : V(sin(angle), 0, cos(angle));
  }
  function equipment(level, options) {
    const specs = [...(level.machines ?? (level.workshop ? workshopMachines : []))];
    if (options.watch && level.beams?.length) {
      const beam = level.beams[0],
        start = V(...beam.from).addScaledVector(basis([...beam.from, beam.dir]).n, 1.7);
      const end = start.clone();
      end.y += 2.1;
      specs.push({
        kind: 'blind',
        at: start.toArray(),
        to: end.toArray(),
        speed: 1.65,
        w: beam.dir[1] === 'x' ? 0.09 : 1.58,
        h: 1.35,
        d: beam.dir[1] === 'x' ? 1.58 : 0.09,
      });
    }
    if (options.wind && !specs.some((m) => m.kind === 'fan')) {
      const [x, y, z] = level.spawn;
      const side = x < 0 ? -1 : 1;
      specs.push({
        kind: 'fan',
        at: [side * 5.8, y + 0.61, z - 1.2],
        dir: [-side, 0, 0],
        length: 11.6,
        radius: 1.4,
        active: true,
        force: 6,
      });
    }
    return specs;
  }
  function equipmentState(run, spec) {
    const m = { ...spec, p: V(...spec.at), v: V(), active: spec.active ?? true, phase: 0 };
    const scale = run.speedScale;
    switch (m.kind) {
      case 'belt':
        m.mode ||= 'standard';
        m.dir = V(...spec.dir).normalize();
        m.speed = (spec.speed ?? (m.mode === 'express' ? 2.82 : 1.68)) * scale * (run.express ? 1.6 : 1);
        break;
      case 'platform':
      case 'blind': {
        m.h ??= 0.17;
        m.from = m.p.clone();
        m.to = V(...spec.to);
        m.progress = m.pause = 0;
        m.sign = 1;
        m.travel = max(0.5, m.p.distanceTo(m.to) / ((m.speed ?? 1.03) * scale));
        if (m.kind === 'blind') break;
        m.box = bounds([m.p.x, m.p.y - m.h / 2, m.p.z, m.w, m.h, m.d, 'platform']);
        run.solid.push(m.box);
        if (m.panel) {
          const index = m.panelIndex ?? run.panels.length;
          m.panel = basis([...spec.at, '+y', m.w - 0.04, m.d - 0.04], index);
          m.panel.machine = m;
          run.panels[index] = m.panel;
        }
        break;
      }
      case 'fan':
        m.dir = V(...spec.dir).normalize();
        m.ear = V(...(run.ears[m.earIndex] || spec.ear || spec.at));
        m.active = spec.active ?? false;
        m.power = 0;
        m.length ??= 4;
        m.radius ??= 1.04;
        m.force ??= 16;
        break;
      case 'timer':
        m.target = V(...spec.target);
        m.active = false;
        m.stage = 'idle';
        m.left = 0;
        m.delay ??= 3;
        m.duration = (m.duration || 5) * run.timeScale;
        break;
      case 'mirror':
        m.angle ??= 0;
        m.normal = normalFor(m, m.angle);
        m.preview = V();
        m.active = !m.prism;
        if (m.portable) {
          m.carrier = body(m.p.x, m.p.y - 1.13, m.p.z);
          m.carrier.mirror = m;
          run.cans.push(m.carrier);
        }
        break;
    }
    return m;
  }
  const inside = (b, box) =>
    axes.every((k) => b.p[k] + b.ext[k] > box.min[k] + 1e-5 && b.p[k] - b.ext[k] < box.max[k] - 1e-5);
  // Trace a centre through a box expanded by the load's half extents. Return
  // the first contact on [0, 1]. Sliding on a face (including the floor) is fine.
  function sweep(from, to, ext, box) {
    let enter = 0,
      leave = 1;
    for (const a of axes) {
      const lo = box.min[a] - ext[a] + 1e-7,
        hi = box.max[a] + ext[a] - 1e-7,
        delta = to[a] - from[a];
      if (abs(delta) < 1e-10) {
        if (from[a] <= lo || from[a] >= hi) return 1;
      } else {
        const first = (lo - from[a]) / delta,
          last = (hi - from[a]) / delta;
        enter = max(enter, min(first, last));
        leave = min(leave, max(first, last));
        if (enter >= leave) return 1;
      }
    }
    return enter;
  }
  const onDeck = (b, m) =>
    abs(b.p.x - m.p.x) <= m.w / 2 && abs(b.p.z - m.p.z) <= m.d / 2 && abs(b.p.y - b.ext.y - m.p.y) < 0.009;
  const mix = (a, b, t) => a + (b - a) * t;

  class Run {
    constructor(level, options = {}) {
      const { paper = false, assist = true, speedScale = 1, timeScale = 1, aimScale = 1 } = options;
      this.aimScale = clamp(aimScale, 0.1, 2);
      this.timeScale = clamp(timeScale, 0.3, 3);
      this.speedScale = clamp(speedScale, 0.35, 2.5);
      this.gravity = options.moon ? G * 0.64 : G;
      this.express = !!options.express;
      this.crosswind = !!options.wind;
      this.stats = {
        meows: 0,
        wrongEars: 0,
        pickups: 0,
        drops: 0,
        pushes: 0,
        recalls: 0,
        echoes: 0,
        launches: 0,
        rotations: 0,
        fanSwitches: 0,
        timerStarts: 0,
        movingWarps: 0,
        deckLandings: 0,
        airWarps: 0,
        firstLight: -1,
        viaMeows: 0,
        directCalls: 0,
        slotPlacements: [0, 0],
        beltCans: 0,
        firstDropOnPad: false,
        landedJet: false,
        mirrorWarps: 0,
        jetWarps: 0,
      };
      this.level = level;
      this.landingZone = level.landingZone;
      this.landingPasses = 0;
      this.landingSuccess = false;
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
      this.grabTime = -1;
      this.coyote = 0.12;
      this.jumpBuffer = 0;
      this.voiceUntil = 0;
      this.open = false;
      this.arrived = !level.exitZone;
      this.cargoPads = new Set(level.cargoPads || []);
      this.lifting = false;
      this.canWarps = 0;
      this.flights = this.canFlights = 0;
      this.jetTimes = (level.jets || []).map(() => -100);
      this.lit = (level.beams || []).map(() => false);
      this.rays = this.lit.map(() => []);
      this.failures = 0;
      this.machines = equipment(level, options).map((spec) => {
        const m = equipmentState(this, spec);
        m.startAngle = m.angle;
        m.startActive = m.active;
        m.startPull = !!m.pull;
        return m;
      });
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
      if (this.held && (dx || dy)) this.updateCarry();
    }
    passable(s) {
      return (s === this.door && this.open) || (s === this.barrier && this.lifting);
    }
    ray(origin, direction, passGrate = false) {
      let dist = Infinity,
        hit = null;
      const ray = new T.Ray(origin, direction),
        p = V();
      for (const s of this.solid) {
        if (this.passable(s) || (passGrate && s.kind === 'grate')) continue;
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
        dist = min(24, stop.dist + 0.045),
        margin = Infinity;
      // Sneaking gives continuous, edge-clamped aim, also on small sockets.
      // In normal play keep step-free entrances and the marked drop centres.
      const precise = this.player.sneaking;
      const snap = this.assist && !precise ? 0.19 * this.aimScale : 0.015;
      for (const p of this.panels) {
        const facing = p.n.dot(direction);
        if (facing >= -0.001) continue;
        const d = -ahead(p, origin) / facing;
        if (d < 0.025 || d > dist + 1e-6) continue;
        const local = origin.clone().addScaledVector(direction, d).sub(p.pos);
        let u = p.right.dot(local),
          v = p.up.dot(local);
        // When assist regions touch, favour the actual hit over a nearby edge.
        const outside = max(0, abs(u) - p.w / 2, abs(v) - p.h / 2);
        if (outside > snap || (abs(d - dist) < 1e-6 && outside >= margin)) continue;
        margin = outside;
        u = !precise && p.w <= 2.41 ? 0 : clamp(u, -p.w / 2 + 0.83, p.w / 2 - 0.83);
        if (precise) {
          const bottom = p.n.y ? 1.18 : 1.13;
          const top = p.n.y ? 1.18 : 1.15;
          v = clamp(v, -p.h / 2 + bottom, p.h / 2 - top);
        } else if (!p.n.y) {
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
    // A ray can see the centre even when a ledge or shutter covers part of
    // the opening. Check the volume in front, excluding its support surface.
    exitClear(g) {
      const length = g.n.y ? 2 * H + 0.01 : 2 * W + 0.02;
      const centre = g.pos.clone().addScaledVector(g.n, length / 2 + 0.001);
      // Step-free gates sit 1.13 m above the floor. Leave the lip flush.
      const width = 2 * apertureWidth,
        height = 2 * (apertureHeight - 0.006);
      const size = g.n.y
        ? V(width, length, height)
        : g.n.x
          ? V(length, height, width)
          : V(width, height, length);
      const space = new T.Box3().setFromCenterAndSize(centre, size);
      return !this.solid.some((s) => !this.passable(s) && space.intersectsBox(s));
    }
    preview(g, next) {
      const reason = this.valid(g, next);
      // A small nudge can move the existing gate even if placing its partner
      // here would overlap. Keep the button bindings and show the viable colour.
      if (reason && g && !this.valid(g, 1 - next)) return { slot: 1 - next, reason: '' };
      return { slot: next, reason };
    }
    valid(g, i) {
      if (!g) return 'Auf weisse Keramik zielen';
      if (this.level.locked === i) return 'Diese Klappe bleibt hier';
      if (!this.exitClear(g)) return 'Zu wenig Platz für die Öffnung';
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
      const panel = this.panels[g.index];
      if (panel?.machine) {
        g.machine = panel.machine;
        g.local = g.pos.clone().sub(panel.pos);
      }
      this.stats.slotPlacements[i]++;
      this.gates[i] = g;
      this.placing++;
      if (this.level.demonstrationHeight && !this.reducedMotion && !this.demonstrated) {
        this.practiceTin = null;
        const floor = this.gates.find((p) => p?.face === '+y');
        if (floor && this.paired && this.gates.some((p) => p.n.y === 0)) {
          // Use an isolated physics scene. The projected tin must never touch
          // a real scale, count a warp, or be selectable with the grab key.
          const demo = new Run({
            ...this.level,
            demonstrationHeight: 0,
            cans: [[floor.pos.x, this.level.demonstrationHeight, floor.pos.z]],
          });
          demo.gravity = this.gravity;
          demo.gates = this.gates.slice();
          demo.cans[0].grounded = false;
          this.practiceTin = { demo, age: -0.35, fade: 1 };
        }
      }
      this.event('gate' + i, !this.paired ? 'Jetzt die zweite Klappe setzen' : '', g.pos);
      return true;
    }
    nearMachine() {
      if (!this.machines.length || this.held) return null;
      const eye = this.eye,
        dir = this.dir;
      let nearest = 1.98,
        near = null;
      for (const m of this.machines) {
        if (!['timer', 'platform', 'mirror'].includes(m.kind) || m.fixed || m.dock) continue;
        const delta = m.p.clone().sub(eye);
        const distance = delta.length();
        // A platform can be braked from its rim, or while riding it.
        const riding = m.kind === 'platform' && onDeck(this.player, m);
        const remote =
          m.panel &&
          delta.clone().normalize().dot(dir) > 0.935 &&
          this.aim(eye, dir)?.index === m.panel.index;
        if (distance >= nearest && !riding && !remote) continue;
        if (delta.normalize().dot(dir) < (riding ? 0.44 : 0.68) || !this.sight(eye, m.p)) continue;
        nearest = distance;
        near = m;
      }
      if (near) {
        const can = this.closestCan();
        if (can && can.p.clone().sub(eye).normalize().dot(dir) > near.p.clone().sub(eye).normalize().dot(dir))
          return null;
      }
      return near;
    }
    machineHint() {
      if (this.held?.mirror) return 'Greifen · Spiegel absetzen';
      const m = this.nearMachine();
      if (!m) return '';
      if (m.kind === 'platform') return m.brake ? 'Greifen · Weiterfahren' : 'Greifen · Plattform anhalten';
      if (m.kind === 'timer') return 'Greifen · Zeitfenster starten';
      return m.portable ? 'Greifen · Würfel tragen   ·   Stossen · 45°' : 'Greifen · Spiegel um 45° drehen';
    }
    interactMachine(m, key) {
      if (m.kind === 'mirror') {
        if (m.portable && key === 'use') {
          this.grab(m.carrier);
        } else {
          m.angle = (m.angle + ((m.turn || 1) * PI) / 4) % (2 * PI);
          m.normal.copy(normalFor(m, m.angle));
          this.stats.rotations++;
          this.optics = null;
          this.event('spin', 'Spiegel eingerastet', m.p);
        }
      } else if (m.kind === 'timer') this.startTimer(m);
      else if (m.kind === 'platform') {
        m.brake = !m.brake;
        this.event(m.brake ? 'halt' : 'motor', m.brake ? 'Bremse eingerastet' : 'Bremse gelöst', m.p);
      }
    }
    recallCarriages() {
      for (const m of this.machines) {
        if (m.kind !== 'platform' || m.dock || m.pad != null) continue;
        // Backtrack along the same rail. Keep riders and both gates attached.
        m.brake = false;
        m.returning = m.phase > 0;
        m.sign = m.returning ? -1 : 1;
        m.pause = m.returning ? 0 : 3 * this.timeScale;
        this.event(
          m.returning ? 'motor' : 'halt',
          m.returning ? 'Wagen auf der Rückfahrt' : 'Wagen bereit',
          m.p,
        );
      }
    }
    resetMachines(kind) {
      for (const m of this.machines) {
        if (kind && m.kind !== kind) continue;
        if (m.kind === 'platform' || m.kind === 'blind') {
          if (m.panel) {
            for (const [i, g] of this.gates.entries()) if (g?.machine === m) this.gates[i] = null;
          }
          // Do not reset a moving lift onto a player standing below it.
          if (!this.movePlatform(m, m.from.clone().sub(m.p))) {
            this.event('bad', 'Bitte die Schiene frei machen');
            continue;
          }
          m.progress = m.pause = 0;
          m.sign = 1;
          m.brake = m.returning = false;
        } else if (m.kind === 'mirror') {
          m.angle = m.startAngle;
          m.normal.copy(normalFor(m, m.angle));
          m.active = !m.prism;
          if (m.portable) {
            if (this.held === m.carrier) this.held = null;
            m.carrier.p.copy(m.carrier.spawn);
            m.carrier.v.set(0, 0, 0);
            m.p.set(...m.at);
          }
        } else if (m.kind === 'timer') {
          m.stage = 'idle';
          m.left = 0;
          m.active = false;
        } else if (m.kind === 'fan') {
          m.active = m.startActive;
          m.pull = m.startPull;
          m.power = 0;
        } else if (m.kind === 'belt') {
          m.reversed = false;
          // Restore the test parcel for another run on the conveyor.
          if (this.level.workshop) this.recall();
        }
        m.phase = 0;
        m.v.set(0, 0, 0);
      }
      this.optics = null;
    }
    startTimer(m) {
      m.stage = 'waiting';
      m.active = false;
      m.left = m.delay;
      this.stats.timerStarts++;
      this.event('timer', 'Zeitrelais läuft', m.p);
    }
    timerAllows(link, index = 0) {
      return this.machines.every(
        (m) => m.kind !== 'timer' || m.link !== link || (m.index ?? 0) !== index || m.active,
      );
    }
    updateTimer(m, dt) {
      const held =
        (m.pad != null && this.pads[m.pad]) ||
        (m.earIndex != null && this.heard >= this.sequence.length) ||
        (m.light != null && this.lit[m.light]);
      if (m.stage === 'idle' && held) this.startTimer(m);
      if (m.stage === 'idle') return;
      const sec = Math.ceil(m.left);
      if (m.active && this.echoPad === m.pad && m.holdEcho) return;
      m.left = max(0, m.left - dt);
      if (m.left < 1e-8) {
        if (m.active) {
          m.stage = 'idle';
          m.active = false;
          this.event('halt', 'Zeitfenster beendet', m.p, 0.5);
        } else {
          m.stage = 'active';
          m.active = true;
          m.left = m.duration;
          this.event('chime', 'Zeitfenster offen', m.p);
        }
      } else if (Math.ceil(m.left) < sec) this.event('tick', '', m.p);
    }
    switchFan(m) {
      if (m.reverse && m.active) m.pull = !m.pull;
      else m.active = !m.active;
      this.stats.fanSwitches++;
      this.event(
        'fan',
        m.active ? (m.pull ? 'Lüfter saugt an' : 'Lüfter an') : 'Lüfter aus',
        m.p,
        m.active ? 1 : 0.4,
      );
    }
    movePlatform(m, delta) {
      if (m.kind === 'blind') {
        m.p.add(delta);
        return true;
      }
      const newBox = m.box.clone().translate(delta);
      const barriers = this.solid.filter((s) => s !== m.box && !this.passable(s));
      if (barriers.some((s) => newBox.clone().expandByScalar(-0.0001).intersectsBox(s))) return false;
      const riders = [];
      for (const b of [this.player, ...this.cans]) {
        if (b === this.held) {
          // The rider and its load travel together. Otherwise sweep the moving
          // deck in its own frame, including a one-step return to the depot.
          if (riders.includes(this.player)) {
            const next = b.p.clone().add(delta);
            if (barriers.some((s) => sweep(b.p, next, b.ext, s) < 1)) return false;
            riders.push(b);
          } else if (sweep(b.p, b.p.clone().sub(delta), b.ext, m.box) < 1) return false;
          continue;
        }
        const crossing =
          this.paired &&
          this.gates.some(
            (g) => g.machine === m && abs(ahead(g, b.p)) < b.ext.y + 0.012 && contains(g, b.p, b),
          );
        if (crossing || (b.grounded && onDeck(b, m))) {
          const next = { p: b.p.clone().add(delta), ext: b.ext };
          if (barriers.some((s) => inside(next, s))) return false;
          riders.push(b);
        } else if (inside(b, newBox)) return false;
      }
      m.p.add(delta);
      m.box.copy(newBox);
      for (const b of riders) b.p.add(delta);
      if (m.panel) {
        m.panel.pos.copy(m.p);
        m.panel.matrix.setPosition(m.p);
        for (const g of this.gates) {
          if (g?.machine !== m) continue;
          g.pos.copy(m.p).add(g.local);
          g.matrix.setPosition(g.pos);
        }
      }
      return true;
    }
    animateRail(m, dt) {
      m.v.set(0, 0, 0);
      // A dock follows a real switch in both directions. A released switch
      // reverses the carriage from its current position, even between stops.
      if (m.dock) {
        const demand =
          m.dock === 'call'
            ? this.heard > m.channel
            : m.dock === 'light'
              ? this.lit[m.channel]
              : m.dock === 'anyPad'
                ? this.pads.some(Boolean)
                : this.pads[m.channel];
        const target = demand ? 1 : 0;
        if (m.targetPhase !== target && m.phase !== target) this.event('motor', '', m.p);
        m.targetPhase = target;
        m.active = m.phase !== target;
        m.sign = demand ? 1 : -1;
        if (!m.active) m.blocked = false;
      } else m.active = !(m.brake || (m.pad != null && this.pads[m.pad]));
      if (!m.active) return;
      if (m.pause > 0) {
        m.pause = max(0, m.pause - dt);
        return;
      }
      const phase = clamp(m.phase + (m.sign * dt) / m.travel, 0, 1);
      const progress = 0.5 - 0.5 * cos(phase * PI);
      const delta = m.from.clone().lerp(m.to, progress).sub(m.p);
      if (!this.movePlatform(m, delta)) {
        if (!m.blocked) this.event('halt', 'Schiene belegt', m.p);
        m.blocked = true;
        return;
      }
      m.blocked = false;
      this.optics = null;
      m.v.copy(delta).multiplyScalar(1 / dt);
      m.progress = progress;
      m.phase = phase;
      if (phase === 0 || phase === 1) {
        if (m.dock) m.active = false;
        else {
          m.sign *= -1;
          m.pause = (m.returning ? 3 : (m.dwell ?? 0.96)) * this.timeScale;
          m.returning = false;
        }
        if (m.kind === 'platform') this.event('halt', '', m.p, 0.6);
      }
    }
    animateMachines(dt) {
      for (const m of this.machines) if (m.kind === 'timer') this.updateTimer(m, dt);
      for (const m of this.machines) {
        if (m.kind === 'platform' || m.kind === 'blind') this.animateRail(m, dt);
        if (m.kind === 'belt') {
          const down = m.pad != null && this.pads[m.pad];
          m.active = (m.mode !== 'pad' || down) && this.timerAllows('belt', m.index || 0);
          const reverse =
            m.mode === 'reverse' && (m.pad != null ? down : Math.floor(this.time / 5) % 2 === 1);
          const speed = !m.active ? 0 : reverse ? -m.speed : m.speed;
          m.v.copy(m.dir).multiplyScalar(speed);
          m.phase += speed * dt;
        }
        if (m.kind === 'fan') {
          const pulse = this.time % 9;
          if (this.crosswind) {
            m.active = pulse < 2.8 || (pulse > 4.5 && pulse < 7.3);
            m.pull = pulse > 4.5;
          }
          m.power = mix(m.power, Number(m.active), 1 - Math.exp(-dt * (m.active ? 6 : 3.4)));
          m.phase += m.power * dt * (m.pull ? -17 : 17);
        }
      }
    }
    windForce(b) {
      const wind = b.wind.set(0, 0, 0);
      for (const m of this.machines) {
        if (m.kind !== 'fan' || m.power < 0.001) continue;
        const d = b.p.clone().sub(m.p);
        const depth = d.dot(m.dir);
        if (
          depth < -0.03 ||
          depth > m.length ||
          d.addScaledVector(m.dir, -depth).lengthSq() > m.radius ** 2 ||
          !this.sight(m.p, b.p)
        )
          continue;
        wind.addScaledVector(m.dir, (m.pull ? -1 : 1) * m.force * m.power);
      }
      return wind;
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
        if (b.mirror || b === this.held || d > nearest || !this.sight(eye, b.p)) continue;
        if (d > 0.77 && diff.normalize().dot(dir) < 0.45) continue;
        nearest = d;
        choice = b;
      }
      return choice;
    }
    reach(b, from, to) {
      let t = 1;
      for (const s of this.solid) {
        if (!this.passable(s)) t = min(t, sweep(from, to, b.ext, s));
      }
      return t;
    }
    overPad(b, x, y, z) {
      return hypot(b.p.x - x, b.p.z - z) < 0.71 && this.reach(b, b.p, V(x, y + b.ext.y, z)) === 1;
    }
    carryAnchor(b) {
      const p = this.eye;
      p.y = max(this.player.p.y - H + b.ext.y + 0.007, p.y - 0.26);
      // Ted can straddle a linked cutout. Keep the whole load on his current
      // side until his centre crosses, then start afresh at the exit.
      if (this.paired) {
        for (const g of this.gates) {
          const a = g.face[1],
            depth = ahead(g, this.player.p);
          if (depth >= 0 && depth < this.player.ext[a] && contains(g, this.player.p, this.player))
            p.addScaledVector(g.n, max(0, b.ext[a] + 0.001 - ahead(g, p)));
        }
      }
      return p;
    }
    carryPoint(b = this.held, rebase = false) {
      if (!b) return null;
      const start = this.carryAnchor(b);
      if (this.reach(b, start, start) < 1) return null;
      const cat = this.player;
      const pace = cat.grounded ? min(1, hypot(cat.v.x, cat.v.z) / 4.5) : 0;
      const bob = this.reducedMotion ? 0 : 0.009 * pace * sin(this.time * 13);
      const dip = this.reducedMotion ? 0 : 0.045 * Math.exp(-8 * (this.time - this.grabTime));
      // Keep the top below the reticle even when aiming at ceiling ceramic.
      const down = look(this.yaw, this.pitch - PI / 2),
        eye = this.eye;
      const target = eye.clone()
        .addScaledVector(this.dir, 0.83 + dip - bob)
        .addScaledVector(down, 0.245 - bob + dip);
      target.y = max(cat.p.y - H + b.ext.y + 0.007, target.y);
      const t = this.reach(b, start, target);
      if (t < 1) target.lerpVectors(start, target, max(0, t - 0.001));
      // A wall can retract an upward grip right into the eye, especially
      // while sneaking. Lower it along a second checked path from the paws.
      if (
        hypot(target.x - eye.x, target.z - eye.z) < b.ext.x + 0.03 &&
        abs(target.y - eye.y) < b.ext.y + 0.003
      ) {
        target.y = start.y;
        const room = this.reach(b, start, target);
        if (room < 1) target.lerpVectors(start, target, max(0, room - 0.001));
      }
      if (rebase || this.reach(b, b.p, target) === 1) return target;
      // Even when both endpoints are visible, a fast turn can cut a corner.
      // Retract first, then extend from the paws on the next step.
      if (this.reach(b, b.p, start) === 1) return start;
      // Slide off a raised shelf at the original height before lowering the load.
      const above = start.clone().setY(b.p.y);
      if (b.p.y > start.y && this.reach(b, b.p, above) === 1 && this.reach(b, above, start) === 1)
        return start;
      return null;
    }
    updateCarry(rebase = false) {
      const p = this.carryPoint(this.held, rebase);
      if (p) this.held.p.copy(p);
      return !!p;
    }
    grab(b) {
      this.grabTime = this.time;
      this.held = b;
      if (!this.updateCarry()) {
        this.held = null;
        this.event('bad', 'Kein Platz zum Greifen · geh etwas näher');
        return;
      }
      if (!b.mirror) this.stats.pickups++;
      b.ride = null;
      b.grounded = false;
      b.launched = false;
      b.v.set(0, 0, 0);
      b.roll = b.spin = 0;
      this.event('pickup', b.mirror ? 'Spiegelwürfel aufgenommen' : '', b.p);
    }
    release(push) {
      const b = this.held || this.closestCan();
      if (!b) {
        this.event('bad', 'Geh näher an die Dose');
        return;
      }
      if (b === this.held && this.reach(b, this.carryAnchor(b), b.p) < 1) {
        this.event('bad', 'Kein Platz zum Ablegen · geh einen Schritt zurück');
        return;
      }
      this.held = null;
      if (!b.mirror) {
        if (push) this.stats.pushes++;
        else this.stats.drops++;
      } else {
        // A gentle magnetic foot lets a hand-placed cube rejoin its optical path.
        if (!push && b.p.distanceTo(b.spawn) < 0.87 && this.reach(b, b.p, b.spawn) === 1) b.p.copy(b.spawn);
        this.optics = null;
      }
      b.ride = null;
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
            this.reach(b, b.p, target) === 1
          ) {
            b.p.copy(target);
            break;
          }
        }
      }
      if (!push && !b.mirror && this.stats.drops === 1)
        this.stats.firstDropOnPad = !!this.level.pads?.some(
          ([x, y, z]) => abs(b.p.y - y - b.ext.y) < 0.09 && this.overPad(b, x, y, z),
        );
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
        const machine = this.nearMachine();
        if (machine) return this.interactMachine(machine, key);
        if (key === 'push') return this.release(true);
        const b = this.closestCan();
        if (!b) {
          this.event('bad', 'Geh näher an die Dose');
          return;
        }
        this.grab(b);
      }
    }
    recall(index = null) {
      if (index != null && (!this.cans[index] || this.cans[index].fromDrop)) return;
      this.stats.recalls++;
      this.optics = null;
      if (index == null || this.held === this.cans[index]) this.held = null;
      if (index == null) this.cans = this.cans.filter((b) => !b.fromDrop);
      for (const b of index == null ? this.cans : [this.cans[index]]) {
        b.p.copy(b.spawn);
        b.grounded = true;
        b.ride = null;
        b.launched = false;
        b.v.set(0, 0, 0);
        b.roll = b.spin = 0;
      }
      if (index == null && this.drops?.voice) {
        this.heard = 0;
        this.pending = -1;
      }
      this.event(
        'can',
        index == null ? 'Dosenausgabe zurückgesetzt' : 'Dose ' + (index + 1) + ' zurück an der Ausgabe',
      );
    }
    drop() {
      if (!this.drops) return;
      if (this.held?.fromDrop) this.held = null;
      this.cans = this.cans.filter((b) => !b.fromDrop);
      this.stats.launches++;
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
    // Resolve one listener, independently of which one the puzzle expects.
    // Aimed microphones win locally. A call out of a gate spreads from its exit.
    listenerAt(source, direction) {
      let best = null;
      const listen = (p, i, fan = null) => {
        const delta = p.clone().sub(source),
          distance = delta.length();
        if (distance > 3.04) return;
        delta.normalize();
        if (distance > 0.001 && this.ray(source, delta, true).dist < distance - 0.001) return;
        const alignment = direction ? direction.dot(delta) : 0;
        const aimed = alignment >= 0.86;
        if (
          !best ||
          (aimed && !best.aimed) ||
          (aimed === best.aimed && (aimed ? alignment > best.alignment : distance < best.distance))
        )
          best = { p, i, fan, alignment, aimed, distance };
      };
      if (this.pending < 0 && (this.heard < this.sequence.length || this.drops?.voice))
        this.ears.forEach((point, i) => listen(V(...point), i));
      for (const m of this.machines) if (m.kind === 'fan' && m.earIndex == null) listen(m.ear, -1, m);
      return best;
    }
    callTarget() {
      const origin = this.eye,
        dir = this.dir;
      const local = this.listenerAt(origin, dir);
      if (local?.aimed || !this.paired) return { source: origin, via: false, listener: local };
      let gate = null;
      for (const [i, g] of this.gates.entries()) {
        const delta = g.pos.clone().sub(origin);
        if (delta.length() > 2.15 || ahead(g, origin) < -0.02 || !this.sight(origin, g.pos, true)) continue;
        const alignment = dir.dot(delta.normalize());
        if (alignment < 0.4 && !(ahead(g, origin) < 1.1 && contains(g, origin))) continue;
        if (!gate || alignment > gate.alignment) gate = { out: this.gates[1 - i], alignment };
      }
      if (gate) {
        const source = gate.out.pos.clone().addScaledVector(gate.out.n, 0.12);
        const listener = this.listenerAt(source, null);
        if (!local || (listener && gate.alignment > local.alignment)) return { source, via: true, listener };
      }
      return { source: origin, via: false, listener: local };
    }
    meow() {
      if (this.time < this.voiceUntil) return;
      this.voiceUntil = this.time + 0.78;
      this.stats.meows++;
      const origin = this.eye;
      const pad = this.echoHere();
      if (pad !== -1) {
        this.stats.echoes++;
        this.echoPad = pad;
        this.echoSince = this.time;
        this.event('meow', '', origin);
        this.event('echo', 'Echo-Ted hält die Waage', V(...this.level.pads[pad]));
        return;
      }
      const { source, via, listener } = this.callTarget();
      this.event('meow', '', source);
      this.events.at(-1).via = via;
      if (via) this.stats.viaMeows++;
      if (listener?.fan) {
        this.switchFan(listener.fan);
        return;
      }
      if (!this.ears.length || this.pending >= 0) return;
      if (this.heard === this.sequence.length && !this.drops?.voice) return;
      if (!listener) {
        this.event('tip', 'Das Mikrofon hört dich hier nicht');
        return;
      }
      if (this.heard === this.sequence.length) this.heard = 0;
      const correct = listener.i === this.sequence[this.heard];
      this.earResponse = { index: listener.i, correct, time: this.time };
      if (!correct) {
        this.heard = 0;
        this.event('bad', 'Falsches Ohr · Folge wiederholen', listener.p);
        this.stats.wrongEars++;
        this.events.at(-1).wrongEar = true;
        return;
      }
      this.heard++;
      if (!via) this.stats.directCalls++;
      this.event('ear', '', listener.p);
      this.events.at(-1).via = via;
      // A wired microphone has one output. Only the requested step changes it.
      const linked = this.machines.find(
        (m) => m.kind === 'fan' && m.earIndex === listener.i && (m.step == null || m.step === this.heard),
      );
      if (linked) this.switchFan(linked);
      if (this.heard === this.sequence.length && this.drops?.voice) this.pending = this.drops.delay || 3;
    }

    // The collider stays closed except at a linked cutout in the actual face being touched.
    mouth(b, s, a, sign) {
      if (!this.paired) return null;
      for (let i = 0; i < 2; i++) {
        const g = this.gates[i];
        if (g.n[a] !== -sign || abs(g.pos[a] - (sign > 0 ? s.min[a] : s.max[a])) > 0.04) continue;
        if (contains(g, b.p, b) && this.exitClear(this.gates[1 - i])) return g;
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
      if (g.machine) b.v.sub(g.machine.v);
      b.v.applyMatrix3(rotation);
      const relativeVelocity = b.v.clone();
      if (out.machine) b.v.add(out.machine.v);
      b.ride = null;
      if (b.cat) {
        if (b.launched) this.stats.jetWarps++;
        if (g.machine?.v.lengthSq() > 0.001 || out.machine?.v.lengthSq() > 0.001) this.stats.movingWarps++;
        b.airChain = (b.airChain || 0) + 1;
        this.stats.airWarps = max(this.stats.airWarps, b.airChain);
        // Only a falling loop, a second loop and then a turn through a wall count.
        if (this.landingZone) {
          const next = this.landingPasses + 1;
          const exit = next <= 2 ? out.n.y === -1 : next === 3 && !out.n.y;
          this.landingPasses = b.airChain === next && g.n.y === 1 && exit ? next : 0;
        }
      } else if (b.mirror) this.stats.mirrorWarps++;
      b.p.addScaledVector(out.n, 0.003);
      if (b.cat) {
        const d = this.dir.applyMatrix3(rotation);
        const fallback = V(-sin(this.yaw), 0, -cos(this.yaw)).applyMatrix3(rotation);
        const face = abs(d.y) > 0.995 ? (abs(fallback.y) < 0.99 ? fallback : out.n) : d;
        this.yaw = angles(face)[0];
        const limit = g.n.y === -out.n.y || (this.freeExit && !out.n.y && g.n.y) ? 1.564 : 0.91;
        this.pitch = clamp(angles(d)[1], -limit, limit);
        if (!this.freeExit && out.n.y === 0 && g.n.y !== 0) {
          this.yaw = angles(out.n)[0];
          this.pitch = -0.1;
        }
        this.coyote = 0;
        this.player.control = 0.18;
        if (this.held) {
          this.canWarps++;
          this.held.warps++;
          this.updateCarry(true);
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
      Object.assign(this.events.at(-1), { relativeVelocity, exitFace: out.face });
      // Keep the optical exit orientation separate from the upright movement frame.
      if (gaze) {
        const upright = new T.Quaternion().setFromEuler(new T.Euler(this.pitch, this.yaw, 0, 'YXZ'));
        this.events.at(-1).viewOffset = upright.invert().multiply(gaze);
      }
    }
    jetActive(index) {
      const lock = this.level.jetLocks?.[index];
      return (lock == null || !!this.lit[lock]) && this.timerAllows('jet', index);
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
        body.ride = null;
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
    // A mirror only intercepts its physical disc. Preview the next detent at
    // the actual point of incidence, including a ray arriving via a gate.
    opticalStop(start, dir, index, maxRange) {
      let range = maxRange,
        surface = null;
      for (const m of this.machines) {
        if (m.kind === 'blind') {
          const box = bounds([...m.p.toArray(), m.w, m.h, m.d]);
          const hit = new T.Ray(start, dir).intersectBox(box, V());
          if (hit && start.distanceTo(hit) < range) {
            range = start.distanceTo(hit);
            surface = m;
          }
          continue;
        }
        if (
          m.kind !== 'mirror' ||
          (this.held && m.carrier === this.held) ||
          !m.active ||
          (m.beam != null && m.beam !== index)
        )
          continue;
        const delta = m.p.clone().sub(start);
        const incidence = dir.dot(m.normal);
        const t = abs(incidence) < 0.0001 ? Infinity : delta.dot(m.normal) / incidence;
        const next = normalFor(m, m.angle + ((m.turn || 1) * PI) / 4);
        const projected = delta.dot(dir);
        if (
          projected > 0 &&
          projected < range &&
          delta.clone().addScaledVector(dir, -projected).length() < 0.65
        )
          m.preview.copy(dir).reflect(next);
        if (t <= 0.006 || t > range || delta.addScaledVector(dir, -t).lengthSq() > 0.65 ** 2) continue;
        range = t;
        surface = m;
      }
      return { range, surface };
    }
    illuminate(signals) {
      if (!this.lit.length) return;
      for (const m of this.machines) {
        if (!m.carrier) continue;
        const desired = m.carrier.p.clone().add(V(0, m.carrier === this.held ? 0.15 : 0.93, 0));
        if (desired.distanceToSquared(m.p) > 1e-11) {
          m.p.copy(desired);
          this.optics = null;
        }
      }
      const [a, b] = this.gates;
      const last = this.optics;
      if (last && last.a === a && last.b === b && last.open === this.open && last.up === this.lifting) return;
      this.optics = { a, b, open: this.open, up: this.lifting };
      const previouslyLit = ready(this.lit);
      for (const m of this.machines) if (m.preview) m.preview.set(0, 0, 0);
      for (const [index, beam] of this.level.beams.entries()) {
        const target = V(...beam.target);
        let start = V(...beam.from),
          dir = basis([...beam.from, beam.dir]).n;
        const segments = this.rays[index];
        segments.length = 0;
        segments.loop = false;
        let received = false;
        // Four visible segments also bound cycles between opposed mirrors or openings.
        for (let pass = 0; pass < 4; pass++) {
          const stop = this.ray(start, dir, true);
          const { range, surface } = this.opticalStop(start, dir, index, min(32, stop.dist));
          const projection = target.clone().sub(start).dot(dir);
          const focus = start.clone().addScaledVector(dir, projection);
          if (
            projection >= 0 &&
            projection <= range + 0.001 &&
            focus.distanceToSquared(target) <= 0.53 ** 2
          ) {
            segments.push([start, focus]);
            if (!this.lit[index] && this.level.ordered && index !== this.lit.indexOf(false)) {
              if (signals) {
                this.event('tip', 'Zuerst Licht ' + (this.lit.indexOf(false) + 1) + ' verbinden');
                this.events.at(-1).wrongOrder = true;
              }
            } else {
              received = true;
              if (!this.lit[index]) {
                this.lit[index] = true;
                if (this.stats.firstLight < 0) this.stats.firstLight = index;
                // A prism redirects its source once the *real* return path
                // has been established. Turning it away breaks a live loop.
                for (const m of this.machines) {
                  if (m.prism && m.beam === index && !m.active) {
                    m.active = true;
                    this.optics = null;
                    if (signals) this.event('spin', 'Prisma eingerastet', m.p);
                  }
                }
                if (signals) {
                  this.event('light', '', target);
                  this.events.at(-1).index = index;
                }
              }
            }
            break;
          }
          const end = start.clone().addScaledVector(dir, range);
          segments.push([start, end]);
          if (surface?.kind === 'blind') break;
          if (surface) {
            dir.reflect(surface.normal).normalize();
            start = end.clone().addScaledVector(dir, 0.009);
          } else {
            if (!this.paired) break;
            const mouth = this.gates.findIndex(
              (g) => g.n.dot(dir) < -0.001 && abs(ahead(g, end)) < 0.035 && contains(g, end),
            );
            if (mouth < 0) break;
            const exit = this.gates[1 - mouth],
              tx = transfer(this.gates[mouth], exit);
            start = end.clone().applyMatrix4(tx).addScaledVector(exit.n, 0.018);
            dir.transformDirection(tx);
          }
          if (pass === 3) segments.loop = true;
        }
        if (beam.live && !received) this.lit[index] = false;
      }
      if (signals && !previouslyLit && ready(this.lit) && this.lit.length > 1)
        this.event('chime', '', V(...this.level.beams.at(-1).target), 1.3);
    }
    physics(b, dt) {
      const grounded = b.grounded,
        fallSpeed = -b.v.y;
      const support = b.ride;
      const wasLaunched = b.launched;
      if (this.machines.length) b.v.addScaledVector(this.windForce(b), dt);
      const belt = grounded && support?.kind === 'belt' ? support : null;
      const relative = belt ? b.v.clone() : null;
      if (belt) b.v.add(belt.v);
      const warps = b.warps;
      b.v.y = max(-39, b.v.y - this.gravity * dt);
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
            if (this.passable(s)) continue;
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
            // Ted can step over the low, bevelled lip of a loading tray.
            if (
              b.cat &&
              grounded &&
              a !== 'y' &&
              s.kind === 'platform' &&
              s.max.y - (b.p.y - b.ext.y) < 0.25
            ) {
              const raised = b.p.clone();
              raised.y = s.max.y + b.ext.y;
              if (
                !this.solid.some((obstacle) => obstacle !== s && inside({ p: raised, ext: b.ext }, obstacle))
              ) {
                b.p.y = raised.y;
                from.y = raised.y;
                continue;
              }
            }
            b.p[a] = face - sign * h;
            b.launched = false;
            const floor = a === 'y' && sign === -1;
            const impact = abs(b.v[a]);
            // The magnetic dishes catch the first contact, even on a high-speed drop.
            const caught =
              !b.cat &&
              floor &&
              this.level.pads?.some(
                ([x, y, z]) => abs(y - face) < 0.082 && this.overPad(b, x, y, z),
              );
            const tray =
              floor && !b.cat && !grounded && this.machines.some((m) => m.kind === 'belt' && onDeck(b, m));
            if (tray) {
              // Rubber lamellae catch the first impact. The parcel moves on
              // with the conveyor instead of bouncing across the whole belt.
              b.v.x *= 0.16;
              b.v.z *= 0.16;
            }
            if (!b.cat && !caught && !tray && impact > (floor ? 3.1 : 1.4)) {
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
          for (let i = 0; i < 2; i++) {
            const g = this.gates[i];
            if (
              ahead(g, from) >= -1e-6 &&
              ahead(g, b.p) < -1e-7 &&
              contains(g, b.p, b) &&
              this.exitClear(this.gates[1 - i])
            ) {
              this.transport(b, g);
              break;
            }
          }
        }
      }
      const deck =
        b.grounded && this.machines.find((m) => (m.kind === 'platform' || m.kind === 'belt') && onDeck(b, m));
      if (belt && b.warps === warps && b.grounded) {
        // Player controls, air velocity and friction stay relative to the support.
        for (const axis of ['x', 'z']) {
          const expected = relative[axis] + belt.v[axis];
          if (abs(b.v[axis] - expected) < 1e-8 && deck === belt) b.v[axis] = relative[axis];
        }
      }
      if (!b.grounded && support?.kind === 'platform' && b.warps === warps && grounded) b.v.add(support.v);
      b.ride = deck || null;
      if (b.grounded) {
        if (wasLaunched && b.cat) this.stats.landedJet = true;
        if (deck && deck !== support) {
          if (deck.kind === 'platform') {
            if (b.cat) this.stats.deckLandings++;
            this.event('deck', '', b.p, b.cat ? 1 : 0.54);
          } else if (!b.cat) {
            this.stats.beltCans++;
            this.event('belt', '', b.p);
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
            (b.grounded || b.v.y < -0.1) &&
            this.overPad(b, x, y, z)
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
      if (b.grounded || lost) {
        if (b.cat && this.landingZone) {
          const { x, z, radius } = this.landingZone;
          if (
            !lost &&
            !this.landingSuccess &&
            this.landingPasses === 3 &&
            abs(b.p.y - H) < 0.001 &&
            hypot(b.p.x - x, b.p.z - z) <= radius
          ) {
            this.landingSuccess = true;
            this.event('chime', 'Dritter Durchgang bestanden · Landung aktenkundig.', b.p);
          }
          this.landingPasses = 0;
          if (lost) this.landingSuccess = false;
        }
        b.airChain = 0;
      }
      if (lost) {
        b.ride = null;
        b.p.copy(b.spawn);
        b.v.set(0, 0, 0);
        b.grounded = true;
        b.roll = b.spin = 0;
        if (b.fromDrop) this.cans = this.cans.filter((c) => c !== b);
        b.launched = false;
        this.failures++;
        if (b.cat) {
          this.yaw = b.spawnView?.yaw ?? (this.level.spawn[3] || 0);
          this.pitch = b.spawnView?.pitch ?? (this.level.spawn[4] || 0);
          if (this.held) this.updateCarry(true);
        }
        this.event('fall', b.cat ? 'Noch einmal · zurück auf festem Boden' : 'Dose zurück an der Ausgabe');
        this.events.at(-1).player = b.cat;
      } else this.launch(b);
    }
    check(signals = true) {
      const level = this.level;
      for (let i = 0; i < this.pads.length; i++) {
        const [x, y, z] = level.pads[i];
        const delivery = this.cargoPads.has(i);
        const yes =
          (!delivery && (this.echoPad === i || this.standingOn(i))) ||
          (!delivery && level.latch && this.pads[i]) ||
          this.cans.some(
            (b) =>
              b !== this.held &&
              (!delivery || (!b.mirror && b.grounded)) &&
              abs(b.p.y - b.ext.y - y) < 0.09 &&
              this.overPad(b, x, y, z),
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
      // Route counters belong to mastery and records. Only the physical
      // destination and the chamber's actual switches control the door.
      if (!this.arrived) {
        const [x0, x1, z0, z1] = level.exitZone,
          p = this.player.p;
        this.arrived =
          p.x >= x0 && p.x <= x1 && p.z >= z0 && p.z <= z1 && abs(p.y - H - level.exit[1]) < 0.73;
      }
      const open =
        (!this.stamp || this.stamp.found) &&
        this.timerAllows('door') &&
        (level.sandbox ||
          (this.arrived && allPads && allEars && allLit && (!level.echo || this.echoPad !== -1)));
      const lift =
        this.timerAllows('shutter') &&
        (level.shutterMode === 'light'
          ? allLit
          : level.shutterMode === 'pads'
            ? allPads
            : allPads && allEars && allLit);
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
    stepPracticeTin(dt) {
      const sample = this.practiceTin;
      const { demo } = sample;
      const tin = demo.cans[0];
      sample.age += dt;
      if (sample.age < 0) return;
      this.demonstrated = true;
      if (this.player.warps || this.gates.some((g, i) => g !== demo.gates[i]) || sample.age > 3) {
        this.practiceTin = null;
        return;
      }
      if (tin.grounded) {
        sample.fade -= dt * 3;
        if (sample.fade <= 0) this.practiceTin = null;
        return;
      }
      demo.physics(tin, dt);
      for (const e of demo.drain()) {
        if (e.name === 'warp' || e.name === 'can' || e.name === 'bounce') {
          this.event(e.name, '', e.pos, e.strength * 0.43);
          if (e.relativeVelocity) this.events.at(-1).relativeVelocity = e.relativeVelocity;
        }
      }
    }
    step(dt, control) {
      this.time += dt;
      if (this.practiceTin) this.stepPracticeTin(dt);
      if (this.machines.length) this.animateMachines(dt);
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
          // Accelerate only the requested component. A fling may already be faster.
          const wish = hypot(targetX, targetZ);
          if (wish > 1e-9) {
            const along = (b.v.x * targetX + b.v.z * targetZ) / wish;
            const gain = clamp(wish - along, 0, (9 * dt * wish) / 4.5);
            b.v.x += (targetX * gain) / wish;
            b.v.z += (targetZ * gain) / wish;
          }
        }
      }
      if (this.jumpBuffer > 0 && this.coyote > 0) {
        this.jumpBuffer = this.coyote = 0;
        b.v.y = 4.8;
        if (b.ride) b.v.add(b.ride.v);
        b.ride = null;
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
          this.updateCarry();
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
    if (l.exitZone) {
      const [x0, x1, z0, z1] = l.exitZone;
      l.exitZone = [-x1, -x0, z0, z1];
    }
    x(l.paper);
    x(l.shutter);
    for (const k of ['boxes', 'cans', 'ears', 'pads', 'pit']) l[k]?.forEach(x);
    for (const jet of l.jets || []) {
      x(jet);
      jet[3] *= -1;
    }
    const reverse = (face) => (face === '+x' ? '-x' : face === '-x' ? '+x' : face);
    for (const mark of l.takeoffs || []) {
      x(mark);
      mark[4] = reverse(mark[4]);
    }
    for (const m of l.machines || []) {
      for (const key of ['at', 'to', 'ear', 'target', 'dir']) x(m[key]);
      if (m.kind === 'mirror' && m.axis !== 'x') {
        m.angle = -(m.angle || 0);
        m.turn = -(m.turn || 1);
      }
    }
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

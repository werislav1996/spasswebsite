'use strict';
(() => {
  const { chapters, build } = Pain;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v)),
    dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const guns = [
    // name, magazine, reload, cadence, damage, spread, pellets, speed, barrel length
    ['Pistole', 13, 1.1, 0.23, 37, 0.006, 1, 84, 0.33],
    ['Doppelpistolen', 26, 1.62, 0.135, 32, 0.021, 1, 82, 0.33],
    ['Revolver', 6, 1.52, 0.43, 84, 0.004, 1, 105, 0.44],
    ['Schrotflinte', 7, 1.8, 0.68, 22, 0.102, 8, 68, 0.91],
    ['Abgesägte', 2, 1.04, 0.28, 21, 0.164, 12, 58, 0.54],
    ['Maschinenpistole', 30, 1.33, 0.086, 23, 0.036, 1, 89, 0.48],
    ['Doppel-MP', 60, 2, 0.065, 19, 0.055, 1, 85, 0.46],
    ['Sturmgewehr', 30, 1.62, 0.116, 34, 0.017, 1, 115, 0.86],
    ['Präzisionsgewehr', 5, 2.05, 0.85, 172, 0.0008, 1, 185, 1.08],
    ['Schweres Automatikgewehr', 60, 2.7, 0.108, 46, 0.037, 1, 110, 0.98],
    ['Granatwerfer', 4, 2.35, 0.78, 140, 0.014, 1, 29, 0.74],
    ['Burgerwerfer', 8, 1.4, 0.38, 119, 0.025, 1, 38, 0.68],
  ].map(([name, mag, load, gap, damage, spread, pellets, speed, length], id) => ({
    name,
    mag,
    load,
    gap,
    damage,
    spread,
    pellets,
    speed,
    length,
    id,
    dual: id === 1 || id === 6,
  }));
  const roles = {
    W: [68, 2.05, 1.48, 9],
    R: [49, 4.15, 1.02, 7],
    H: [175, 1.45, 1.24, 16],
    S: [59, 1.82, 2.38, 22],
    M: [65, 2.55, 1.65, 8],
    B: [125, 2.5, 0.8, 9],
    E: [112, 3.14, 0.92, 13],
  };
  // MP_SWEEP. Slab intersection extended from TEDDY_PROJECTILE_PHYSICS to x/y/z.
  // Delta is the entire displacement, so a thin pane cannot be skipped at low FPS.
  function segment(a, d, b, pad = 0) {
    let lo = 0,
      hi = 1;
    for (let k = 0; k < 3; k++) {
      const pos = k === 0 ? a.x : k === 1 ? a.y : a.z,
        delta = k === 0 ? d.x : k === 1 ? d.y : d.z;
      const h = (k === 0 ? b.w : k === 1 ? b.h : b.d) * 0.5 + pad,
        c = k === 0 ? b.x : k === 1 ? b.y + b.h * 0.5 : b.z;
      if (Math.abs(delta) < 1e-8) {
        if (Math.abs(pos - c) > h) return Infinity;
        continue;
      }
      let l = (c - h - pos) / delta,
        r = (c + h - pos) / delta;
      if (l > r) [l, r] = [r, l];
      lo = Math.max(lo, l);
      hi = Math.min(hi, r);
      if (lo > hi) return Infinity;
    }
    return lo;
  }
  const delta = (a, b) => ({ x: b.x - a.x, y: b.y - a.y, z: b.z - a.z });
  function hitbox(o) {
    const low = o.pose === 'prone' || o.pose === 'slide',
      h = low ? 0.61 : o.duck ? 1.15 : o.kind === 'B' ? 1.48 : 1.86;
    return { x: o.x, y: o.y, z: o.z, w: low ? 1.1 : 0.75, h, d: low ? 1.1 : 0.75 };
  }
  function trace(blocks, a, d, pad = 0, ignore = null) {
    let t = 1,
      target = null;
    for (const b of blocks) {
      if (b.gone || b === ignore) continue;
      const u = segment(a, d, b, pad);
      if (u < t) {
        target = b;
        t = u;
      }
    }
    return { t, target };
  }
  const inside = (b, x, z, r) =>
    !b.gone &&
    b.h > 0.15 &&
    b.parent === undefined &&
    Math.abs(x - b.x) < b.w * 0.5 + r &&
    Math.abs(z - b.z) < b.d * 0.5 + r;
  const walk = (blocks, x, z, r = 0.39) => !blocks.some((b) => inside(b, x, z, r));
  function move(blocks, o, dx, dz, r = 0.39) {
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.12) || 1;
    let flags = 0;
    for (let i = 0; i < n; i++) {
      if (walk(blocks, o.x + dx / n, o.z, r)) o.x += dx / n;
      else flags |= 1;
      if (walk(blocks, o.x, o.z + dz / n, r)) o.z += dz / n;
      else flags |= 2;
    }
    return flags;
  }
  // MP_FLOW. One reverse breadth-first field per target cell, shared by pursuers.
  function navigation(m, goal) {
    const paths = m.blocks.filter((b) => !b.unlocked);
    const width = 2 * m.w + 1,
      n = (m.l + 3) * width,
      queue = [],
      next = new Int32Array(n).fill(-1);
    const cell = (x, z) => Math.round(x) + m.w + (1 - Math.round(z)) * width;
    const point = (i) => ({ x: (i % width) - m.w, z: 1 - Math.floor(i / width) });
    let x = Math.round(goal.x),
      z = Math.round(goal.z);
    if (!walk(paths, x, z))
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        if (walk(paths, x + a, z + b)) {
          x += a;
          z += b;
          break;
        }
    const start = cell(x, z);
    queue.push(start);
    next[start] = start;
    for (let j = 0; j < queue.length; j++) {
      const v = queue[j],
        p = point(v);
      for (const k of [v - 1, v + 1, v - width, v + width]) {
        if (k < 0 || k >= n || next[k] !== -1) continue;
        const q = point(k);
        if (
          Math.abs(q.x) >= m.w ||
          -q.z >= m.l ||
          !walk(paths, q.x, q.z) ||
          !walk(paths, (p.x + q.x) / 2, (p.z + q.z) / 2)
        )
          continue;
        next[k] = v;
        queue.push(k);
      }
    }
    return {
      point,
      cell,
      next,
      toward(o) {
        let best = next[cell(o.x, o.z)];
        if (best < 0) {
          let d = Infinity;
          for (const v of queue) {
            const q = point(v),
              l = dist(q, o);
            if (l < d) {
              best = v;
              d = l;
            }
          }
        }
        return best >= 0 ? point(best) : goal;
      },
    };
  }
  const vector = (yaw, pitch = 0) => ({
    x: Math.sin(yaw) * Math.cos(pitch),
    y: Math.sin(pitch),
    z: -Math.cos(yaw) * Math.cos(pitch),
  });
  const newStats = () => ({ time: 0, kills: 0, shots: 0, hits: 0, dives: 0, air: 0, found: [], best: 0 });
  class Game {
    constructor(index, difficulty, emit = () => {}, run = {}, save = null) {
      this.map = build(index);
      this.index = index;
      this.difficulty = difficulty;
      this.emit = emit;
      const p = (this.p = {
        x: 0,
        y: 0,
        z: -1.56,
        vx: 0,
        vz: 0,
        yaw: 0,
        pitch: -0.105,
        pose: 'walk',
        poseTime: 0,
        duck: false,
        shoulder: 1,
        hp: 100,
        med: 3,
        energy: 100,
        gun: Math.min(10, index),
        reload: 0,
        cool: 0,
        kick: 0,
        hurt: 0,
        swap: 0,
        moving: 0,
        sprint: 0,
        stride: 0,
        ammo: guns.map((w) => [w.mag, w.mag * 4]),
        owned: guns.filter((w) => w.id <= Math.min(10, index)).map((w) => w.id),
      });
      this.gait = boardingStride();
      this.stats = run.stats || newStats();
      this.timed = !!run.timed;
      if (this.stats.found.length >= 3) p.owned.push(11);
      this.phase = 0;
      this.doorTimers = [0, 0];
      this.elapsed = 0;
      this.sim = 0;
      this.scale = 1;
      this.trigger = -1;
      this.ending = 0;
      this.shots = [];
      this.effects = [];
      this.marks = [];
      this.enemies = this.map.enemies.map((e, i) => {
        const [hp, speed, rate, dmg] = roles[e.kind];
        return {
          ...e,
          id: i,
          hp,
          max: hp,
          speed,
          rate,
          dmg,
          y: this.map.height(e.z),
          yaw: Math.PI,
          hot: false,
          wait: 1 + i * 0.17,
          think: 0,
          hurt: 0,
          kick: 0,
          heal: 3,
          dead: 0,
          stride: 0,
          moving: 0,
          side: i % 2 ? 1 : -1,
        };
      });
      if (save) {
        const { p: player, blocks, ...state } = save.state;
        Object.assign(this, state);
        Object.assign(p, player);
        blocks.forEach((v, i) => Object.assign(this.map.blocks[i], v));
        this.map.doors.forEach((b, i) => (b.unlocked = i < this.phase));
      }
      if (this.stats.found.includes(index)) this.map.items[3].gone = true;
    }
    snapshot() {
      const { index, difficulty, p, stats, timed, phase, elapsed, sim, trigger, enemies, shots, marks } =
        this;
      const blocks = this.map.blocks.map(({ hp, gone, x, z }) => ({ hp, gone, x, z }));
      return JSON.parse(
        JSON.stringify({
          version: 1,
          index,
          difficulty,
          date: Date.now(),
          state: {
            p,
            stats,
            timed,
            phase,
            elapsed,
            sim,
            trigger,
            enemies,
            shots,
            marks,
            blocks,
            doorTimers: this.doorTimers,
          },
        }),
      );
    }
    get active() {
      return this.enemies.filter((e) => e.hp > 0 && e.zone < this.phase);
    }
    get objective() {
      return this.active.length
        ? 'Deckung suchen · ' + this.active.length + ' Gegner'
        : chapters[this.index].goals[this.phase] || '';
    }
    get nearest() {
      const p = this.p,
        m = this.map;
      return [m.items[3], m.items[this.phase]].find(
        (b) =>
          b &&
          !b.gone &&
          Math.hypot(
            Math.max(0, Math.abs(b.x - p.x) - b.w * 0.5),
            Math.max(0, Math.abs(b.z - p.z) - b.d * 0.5),
          ) < 1.95 &&
          !trace(m.blocks, { x: p.x, y: p.y + 1, z: p.z }, { x: b.x - p.x, y: 0, z: b.z - p.z }, 0, b).target,
      );
    }
    say(i) {
      this.emit('line', chapters[this.index].lines[i]);
    }
    use() {
      const b = this.nearest,
        p = this.p;
      if (this.ending) return;
      if (this.map.event === 'lift' && this.phase === 2 && dist(p, this.map.items[1]) < 2.56) {
        const z = -this.map.b - 6.65;
        if (walk(this.map.blocks, this.map.h, z)) {
          p.x = this.map.h;
          p.z = z;
          p.y = this.map.height(z);
          p.vx = p.vz = 0;
          this.emit('sound', 'bell');
          this.emit('hint', 'Revision · Konferenzetage');
          return;
        }
      }
      if (!b) return this.emit('hint', this.objective);
      if (b.clue === 3) {
        this.stats.found.push(this.index);
        b.gone = true;
        this.say(6);
        this.emit('secret', this.index);
        if (this.stats.found.length === 3) {
          p.owned.push(11);
          this.equip(11);
          this.emit('hint', 'Geheimwaffe · Burgerwerfer');
        } else {
          p.med++;
          this.emit('hint', 'Geheimnis · ' + chapters[this.index].secret + '   +1 ✚');
        }
        return;
      }
      if (this.active.length) return this.emit('hint', this.objective);
      this.say(3 + this.phase);
      this.emit('sound', 'door');
      if (this.phase === 2) {
        this.ending = 0.001;
        return;
      }
      this.phase++;
      if (this.phase === 2) {
        this.trigger = this.sim;
        p.hp = Math.min(100, p.hp + 26);
        p.med++;
        p.ammo[p.gun][1] += guns[p.gun].mag * 2;
        this.emit('event', this.map.event);
      }
      this.openDoor(this.phase - 1);
      this.emit('checkpoint');
    }
    openDoor(i) {
      this.map.doors[i].unlocked = true;
      this.map.doors[i].gone = true;
      this.doorTimers[i] = 3.8;
      this.nav = null;
      this.emit('sound', 'slide');
    }
    // MP_AUTODOOR. Once unlocked, the sensor admits the player and pursuing
    // guards from either side, never closing across a body or an ongoing dive.
    sensors(dt) {
      for (let i = 0; i < this.phase; i++) {
        const door = this.map.doors[i];
        const near = (o) => Math.abs(o.z - door.z) < 2.85 && Math.abs(o.x - door.x) < 3.74;
        if (near(this.p) || this.enemies.some((e) => e.hp > 0 && e.zone < this.phase && near(e))) {
          if (!door.gone) this.openDoor(i);
          this.doorTimers[i] = 2;
        } else if (door.gone && (this.doorTimers[i] -= dt) <= 0) {
          door.gone = false;
          this.nav = null;
        }
      }
    }
    equip(id) {
      const p = this.p;
      if (!p.owned.includes(id) || id === p.gun) return;
      p.gun = id;
      p.swap = 0.32;
      p.reload = 0;
      this.emit('switch', id);
      this.emit('sound', 'switch');
    }
    cycle(dir) {
      const a = this.p.owned;
      this.equip(a[(a.indexOf(this.p.gun) + dir + a.length) % a.length]);
    }
    reload() {
      const p = this.p,
        a = p.ammo[p.gun],
        w = guns[p.gun];
      if (!p.reload && a[1] > 0 && a[0] < w.mag) {
        p.reload = w.load;
        this.emit('sound', 'clunk');
      }
    }
    heal() {
      const p = this.p;
      if (p.med && p.hp < 100) {
        p.hp = Math.min(100, p.hp + 54);
        p.med--;
        this.emit('sound', 'cup');
      }
    }
    // MP_DIVE. The velocity is in world space. Camera and arms remain independent.
    dive(side, forward, roll = false) {
      const p = this.p;
      if (p.pose === 'prone') {
        this.pose('rise');
        return;
      }
      if (p.pose !== 'walk') return;
      if (Math.hypot(side, forward) < 0.1) forward = 1;
      const angle = p.yaw + Math.atan2(side, forward);
      p.vx = Math.sin(angle) * (roll ? 6.4 : 8.3);
      p.vz = -Math.cos(angle) * (roll ? 6.4 : 8.3);
      p.diveYaw = angle;
      p.duck = false;
      this.pose(roll ? 'roll' : 'fly');
      if (!roll) this.stats.dives++;
      this.emit('sound', 'cloth');
    }
    pose(k) {
      this.p.pose = k;
      this.p.poseTime = 0;
    }
    player(dt, input) {
      const p = this.p,
        { blocks, height } = this.map,
        c = Math.cos(p.yaw),
        s = Math.sin(p.yaw);
      const x = p.x,
        z = p.z,
        a = input.side || 0,
        b = input.forward || 0;
      p.poseTime += dt;
      const t = p.poseTime;
      let lift = 0;
      if (p.pose === 'walk') {
        const sprint = input.run && !p.duck && !input.fire,
          pace = (p.duck ? 2.4 : sprint ? 7 : input.walk ? 2 : 4.35) / Math.max(1, Math.hypot(a, b));
        this.gait.steer(p, dt, (s * b + c * a) * pace, (s * a - c * b) * pace, sprint);
        const blocked = move(blocks, p, p.vx * dt, p.vz * dt);
        if (blocked & 1) p.vx = 0;
        if (blocked & 2) p.vz = 0;
        const travel = Math.hypot(p.x - x, p.z - z);
        this.gait.track(p, dt, travel, sprint);
        const old = p.stride;
        p.stride += travel * 2.35;
        if (Math.floor(p.stride / Math.PI) !== Math.floor(old / Math.PI)) {
          this.emit('sound', 'step' + (Math.floor(p.stride / Math.PI) % 3));
          this.noise(sprint ? 12 : 5);
        }
      } else if (p.pose === 'prone') {
        if (t > 1.8 || (t > 0.22 && Math.hypot(a, b) > 0.1)) this.pose('rise');
      } else if (p.pose === 'rise') {
        if (t > 0.39) {
          this.pose('walk');
          p.vx = p.vz = 0;
        }
      } else {
        const flags = move(blocks, p, p.vx * dt, p.vz * dt, 0.42);
        if (flags & 1) p.vx = 0;
        if (flags & 2) p.vz = 0;
        if (p.pose === 'fly') {
          lift = Math.max(0, 3.45 * t - 4.905 * t * t);
          if (t >= 0.704) {
            this.pose('slide');
            this.emit('sound', 'wood');
            this.noise(11);
          }
        } else if (p.pose === 'slide') {
          p.vx *= Math.exp(-dt * 8);
          p.vz *= Math.exp(-dt * 8);
          if (t > 0.3) this.pose('prone');
        } else if (t > 0.51) this.pose('rise');
      }
      p.y = height(p.z) + lift;
      for (const k of ['swap', 'cool', 'hurt', 'kick']) p[k] = Math.max(0, p[k] - dt);
      if (p.reload) {
        p.reload = Math.max(0, p.reload - dt);
        if (!p.reload) {
          const a = p.ammo[p.gun],
            n = Math.min(guns[p.gun].mag - a[0], a[1]);
          a[0] += n;
          a[1] -= n;
          this.emit('sound', 'relay');
        }
      }
      if (input.fire && !p.cool && !p.reload && !p.swap && p.pose !== 'roll') this.fire();
    }
    noise(range) {
      for (const e of this.active) if (dist(e, this.p) < range) e.hot = true;
    }
    fire() {
      const p = this.p,
        w = guns[p.gun],
        a = p.ammo[p.gun];
      if (!a[0]) {
        if (a[1]) this.reload();
        else {
          const spare = p.owned.find((id) => p.ammo[id][0] || p.ammo[id][1]);
          if (spare !== undefined) this.equip(spare);
          else {
            // Never strand a run behind a mandatory firefight.
            this.equip(0);
            p.ammo[0][1] = guns[0].mag;
            this.reload();
            this.emit('hint', 'Letztes Magazin aus der Manteltasche');
          }
        }
        return;
      }
      a[0]--;
      p.cool = w.gap;
      p.kick = 0.12;
      this.stats.shots++;
      if (p.pose === 'fly') this.stats.air++;
      this.noise(35);
      this.emit('bang', w.id);
      const side = w.dual && a[0] % 2 ? -1 : 1;
      const from = {
        x: p.x + 0.22 * side * Math.cos(p.yaw),
        y: p.y + hitbox(p).h * 0.76,
        z: p.z + 0.22 * side * Math.sin(p.yaw),
      };
      const eye = this.inspect || this.orbiting ? from : this.eye || from,
        f = vector(p.yaw, p.pitch),
        ray = { x: f.x * 90, y: f.y * 90, z: f.z * 90 };
      let u = trace(this.map.blocks, eye, ray).t;
      for (const e of this.enemies) if (e.hp > 0) u = Math.min(u, segment(eye, ray, hitbox(e)));
      const aim = delta(from, { x: eye.x + ray.x * u, y: eye.y + ray.y * u, z: eye.z + ray.z * u });
      const length = Math.hypot(aim.x, aim.y, aim.z) || 1;
      for (let i = 0; i < w.pellets; i++) {
        const vel = (v) => (v / length + (Math.random() - 0.5) * w.spread * (p.duck ? 0.6 : 1)) * w.speed;
        this.shots.push({
          ...from,
          vx: vel(aim.x),
          vy: vel(aim.y) + (w.id === 10 ? 1.9 : 0),
          vz: vel(aim.z),
          gun: w.id,
          life: 3,
          damage: w.damage,
        });
      }
      this.burst(from, 'shell', 1);
      this.burst({ ...from, x: from.x + f.x * 0.65, z: from.z + f.z * 0.65 }, 'flash', 1);
    }
    burst(point, kind, n) {
      for (let i = 0; i < n; i++) {
        if (this.effects.length >= 128) this.effects.shift();
        const life = kind === 'flash' ? 0.072 : kind === 'smoke' ? 1.38 : 0.3 + Math.random() * 0.72;
        this.effects.push({
          x: point.x,
          y: point.y,
          z: point.z,
          kind,
          life,
          max: life,
          vx: (Math.random() - 0.5) * 6,
          vy: Math.random() * 4,
          vz: (Math.random() - 0.5) * 6,
        });
      }
    }
    damage(e, amount, point) {
      if (e.hp <= 0) return;
      e.hp -= amount;
      e.hurt = 0.22;
      e.hot = true;
      this.stats.hits++;
      this.emit('hit');
      this.p.energy = Math.min(100, this.p.energy + (e.hp <= 0 ? 26 : 5));
      this.burst(point, 'dust', 5);
      if (e.hp <= 0) {
        this.stats.kills++;
        this.p.ammo[this.p.gun][1] += Math.ceil(guns[this.p.gun].mag * 0.55);
        if (!this.active.length) {
          this.emit('hint', this.objective);
          this.pendingSave = true;
        }
      }
    }
    impact(b, point) {
      const glass = ['glass', 'bottle', 'lamp', 'monitor', 'tv'].includes(b.kind);
      this.burst(point, glass ? 'glass' : b.kind === 'wall' ? 'dust' : 'spark', glass ? 16 : 6);
      if (glass) this.emit('sound', 'clink');
      if (b.hp > 0) {
        b.hp--;
        if (!b.hp) {
          b.gone = true;
          this.nav = null;
          for (const c of this.map.blocks) if (c.parent === b.id) c.gone = true;
          this.burst(point, b.kind === 'ext' ? 'smoke' : glass ? 'glass' : 'debris', 18);
          this.emit('sound', 'crack');
          if (b.kind === 'ext') this.explode(point, 75);
        } else if (['box', 'chair', 'tyre', 'bin', 'table'].includes(b.kind)) {
          const kick = 0.27 / Math.max(1, dist(b, this.p));
          const dx = (b.x - this.p.x) * kick,
            dz = (b.z - this.p.z) * kick;
          if (
            !this.map.blocks.some(
              (o) =>
                o !== b &&
                o.parent !== b.id &&
                !o.gone &&
                Math.abs(o.x - b.x - dx) < (o.w + b.w) / 2 &&
                Math.abs(o.z - b.z - dz) < (o.d + b.d) / 2,
            ) &&
            ![this.p, ...this.enemies].some((o) => o.hp > 0 && inside(b, o.x - dx, o.z - dz, 0.42))
          ) {
            b.x += dx;
            b.z += dz;
            for (const c of this.map.blocks)
              if (c.parent === b.id) {
                c.x += dx;
                c.z += dz;
              }
            this.nav = null;
          }
        }
      } else if (!b.gone) {
        this.marks.push({ ...point });
        if (this.marks.length > 48) this.marks.shift();
      }
    }
    explode(point, amount) {
      this.burst(point, 'spark', 30);
      this.burst(point, 'smoke', 12);
      this.emit('bang', 10);
      for (const e of this.active)
        if (dist(point, e) < 4.6) {
          const d = delta(point, { x: e.x, y: e.y + 1, z: e.z });
          if (!trace(this.map.blocks, point, d).target) this.damage(e, amount * (1 - dist(e, point) / 6), e);
        }
    }
    bullets(dt) {
      const p = this.p,
        m = this.map;
      for (let i = this.shots.length - 1; i >= 0; i--) {
        const q = this.shots[i],
          d = { x: q.vx * dt, y: q.vy * dt, z: q.vz * dt };
        if (q.gun === 10) q.vy -= 9.81 * dt;
        let { t, target } = trace(m.blocks, q, d),
          victim;
        for (const e of q.enemy ? [p] : this.enemies) {
          if (e.hp <= 0) continue;
          const u = segment(q, d, hitbox(e), 0.035);
          if (u < t) {
            t = u;
            victim = e;
          }
        }
        q.x += d.x * t;
        q.y += d.y * t;
        q.z += d.z * t;
        q.life -= dt;
        if (t === 1 && q.life > 0 && q.y > m.height(q.z)) continue;
        this.shots.splice(i, 1);
        const point = { x: q.x - d.x * 0.012, y: q.y - d.y * 0.012, z: q.z - d.z * 0.012 };
        if (victim === p) {
          p.hp = Math.max(0, p.hp - q.damage);
          p.hurt = 0.33;
          p.attacker = Math.atan2(-q.vx, q.vz);
          this.emit('sound', 'wood2');
        } else if (victim) this.damage(victim, q.damage * (q.y > victim.y + 1.53 ? 1.7 : 1), q);
        else if (target && t < 1) this.impact(target, point);
        else this.burst(q, 'dust', 3);
        if (q.gun >= 10) this.explode(point, q.damage);
      }
    }

    // MP_TACTICS. Exposure, retreat and support use simulated seconds.
    ai(dt) {
      const p = this.p,
        m = this.map,
        all = this.active;
      for (const e of this.enemies) if (e.hp <= 0) e.dead += dt;
      for (const e of all) {
        const d = dist(e, p),
          r = e.kind,
          low = e.hp < e.max * 0.32;
        const from = { x: e.x, y: e.y + 1.29, z: e.z },
          to = { x: p.x, y: p.y + hitbox(p).h * 0.59, z: p.z };
        const ray = delta(from, to),
          block = trace(m.blocks, from, ray).target;
        if ((!block && d < 29) || d < 6) e.hot = true;
        if (!e.hot && -p.z > (e.zone ? m.b : m.a) - 1) e.hot = true;
        if (!e.hot) continue;
        if (block?.unlocked) e.cover = null;
        if (block?.kind === 'glass' && d < 20 && e.wait <= 0) {
          this.impact(block, block);
          e.wait = 0.42;
        }
        if (!e.announced) {
          this.say(7 + e.zone);
          for (const other of all) if (other.zone === e.zone) other.announced = true;
        }
        e.yaw = Math.atan2(ray.x, -ray.z);
        e.hurt = Math.max(0, e.hurt - dt);
        e.kick = Math.max(0, e.kick - dt);
        e.wait -= dt;
        e.think -= dt;
        e.heal -= dt;
        if (r === 'M' && e.heal < 0) {
          const ally = all.find(
            (a) =>
              a !== e &&
              a.hp < a.max &&
              dist(a, e) < 9 &&
              !trace(m.blocks, from, delta(from, { x: a.x, y: a.y + 1, z: a.z })).target,
          );
          if (ally) {
            ally.hp = Math.min(ally.max, ally.hp + 25);
            this.burst(ally, 'aid', 8);
            e.heal = 5;
          }
        }
        if (e.think < 0) {
          e.think = 0.85 + Math.random() * 1.15;
          e.side *= -1;
          e.cover = null;
          if ((low || r === 'M' || r === 'S' || Math.random() < 0.28) && !block && d < 16) {
            let best = 9;
            for (const b of m.blocks) {
              if (b.gone || b.h < 1 || b.h > 4 || b.parent !== undefined) continue;
              const v = {
                x: b.x + Math.sign(b.x - p.x) * (b.w * 0.5 + 0.68),
                z: b.z + Math.sign(b.z - p.z) * (b.d * 0.5 + 0.68),
              };
              if (dist(v, e) < best && walk(m.blocks, v.x, v.z) && dist(v, p) > d * 0.75) {
                best = dist(v, e);
                e.cover = v;
              }
            }
          }
        }
        const ideal = r === 'S' ? 15 : r === 'R' ? 2 : r === 'H' ? 5 : 8;
        let mx = 0,
          mz = 0;
        if (e.cover || block) {
          const key = Math.round(p.x) + '/' + Math.round(p.z);
          if (!this.nav || key !== this.navKey) {
            this.nav = navigation(m, p);
            this.navKey = key;
          }
          const goal = e.cover || this.nav.toward(e);
          mx = goal.x - e.x;
          mz = goal.z - e.z;
        } else {
          const forward = d > ideal ? 1 : d < ideal * 0.62 || low ? -0.7 : 0,
            side = (r === 'R' ? 0.21 : 0.62) * e.side;
          mx = (ray.x * forward - ray.z * side) / Math.max(1, d);
          mz = (ray.z * forward + ray.x * side) / Math.max(1, d);
        }
        for (const o of all)
          if (e !== o && dist(e, o) < 1.2) {
            mx += e.x - o.x;
            mz += e.z - o.z;
          }
        const norm = Math.max(1, Math.hypot(mx, mz)),
          pace = e.speed * (e.hurt ? 0.23 : 1);
        const old = { x: e.x, z: e.z };
        if (move(m.blocks, e, (mx / norm) * dt * pace, (mz / norm) * dt * pace, 0.36)) e.cover = null;
        e.y = m.height(e.z);
        e.stride += dist(old, e) * 2.4;
        e.moving = clamp(dist(old, e) / (dt * 1.4), 0, 1);
        if (!block && e.wait <= 0 && e.hurt < 0.12 && d < 33) {
          const precision =
            (r === 'S' ? 0.02 : r === 'E' ? 0.05 : 0.105) * [1.35, 1, 0.85, 0.68][this.difficulty];
          const speed = r === 'S' ? 54 : 28,
            aim = (v) =>
              speed * (v / Math.max(1, Math.hypot(ray.x, ray.y, ray.z)) + (Math.random() - 0.5) * precision);
          this.shots.push({
            ...from,
            vx: aim(ray.x),
            vy: aim(ray.y),
            vz: aim(ray.z),
            life: 2,
            gun: 0,
            enemy: true,
            damage: e.dmg * [0.42, 0.8, 1.14, 1.6][this.difficulty],
          });
          e.wait = e.rate * (0.92 + Math.random() * 0.22) * [1.25, 1, 0.86, 0.74][this.difficulty];
          e.kick = 0.13;
          this.emit('bang', 0, d);
          this.burst(from, 'flash', 1);
        }
      }
    }
    // MP_CLOCKS. Input and HUD use wall seconds. Integrate bounded substeps so
    // landing, energy, fire cadence and bullets remain stable during frame spikes.
    step(real, input = {}) {
      let left = Math.min(0.25, real);
      while (left > 1e-6 && this.p.hp > 0 && !this.complete) {
        const h = Math.min(left, 1 / 90);
        left -= h;
        const p = this.p,
          fly = p.pose === 'fly',
          slow = fly || (input.slow && p.energy > 0);
        this.scale = slow ? (fly ? 0.235 : 0.3) : 1;
        const sim = h * this.scale,
          control = h * (fly ? 0.62 : slow ? 0.72 : 1);
        this.elapsed += h;
        this.stats.time += h;
        this.sim += sim;
        if (!fly && slow) p.energy = Math.max(0, p.energy - h * 22);
        if (this.ending) {
          this.ending += h;
          if (this.ending > 3.5) {
            this.complete = true;
            this.emit('next');
          }
          continue;
        }
        this.sensors(sim);
        this.player(control, input);
        this.ai(sim);
        this.bullets(sim);
        if (this.pendingSave) {
          this.pendingSave = false;
          this.shots = this.shots.filter((q) => !q.enemy);
          if (p.hp > 0) this.emit('checkpoint');
        }
        for (let i = this.effects.length - 1; i >= 0; i--) {
          const f = this.effects[i];
          f.life -= sim;
          if (f.life <= 0) {
            this.effects.splice(i, 1);
            continue;
          }
          f.x += f.vx * sim;
          f.y += f.vy * sim;
          f.z += f.vz * sim;
          if (f.kind !== 'smoke') f.vy -= 10 * sim;
          const ground = this.map.height(f.z) + 0.035;
          if (f.y < ground) {
            f.y = ground;
            f.vy = Math.abs(f.vy) * 0.37;
          }
        }
      }
      if (this.p.hp <= 0 && !this.complete) {
        this.complete = true;
        this.emit('dead');
      }
    }
  }
  Object.assign(Pain, {
    Game,
    clamp,
    segment,
    move,
    walk,
    navigation,
    trace,
    vector,
    guns,
    roles,
    dist,
    hitbox,
  });
})();

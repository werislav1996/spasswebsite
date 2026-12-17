(() => {
  const Z = globalThis.Zoomies;
  const { clamp, DT } = Z;
  const { sin, cos, abs, max, min } = Math;
  function pose(o, time) {
    const a = time * 3 + o.id;
    let x = o.x,
      y = o.y,
      h = 42,
      w = 26;
    switch (o.name) {
      case 'mouse':
        x += sin(a * 1.6) * 113;
        h = 29;
        break;
      case 'dog':
        x += sin(a) * 132;
        y -= 58 * max(0, sin(a * 1.7));
        break;
      case 'feed':
        y -= max(0, sin(a)) * 119;
        h = 58;
        break;
      case 'arm':
      case 'press':
        y -= 90 * (1 + cos(a * 1.35));
        w = 53;
        h = 72;
        break;
      case 'bot':
        x += sin(a * 0.8) * 98;
        h = 32;
        break;
      case 'cart':
        x += sin(a * 0.72) * 165;
        w = 42;
        h = 54;
        break;
      case 'vac':
        x += sin(a * 0.9) * 91;
        h = 53;
        break;
      case 'lara':
        h = 42 + 85 * max(0, sin(a));
        break;
      case 'plant':
        h = 50;
        break;
      case 'crane':
      case 'lift':
      case 'wheel':
        x += cos(a * 0.6) * 100;
        y -= 85 + 85 * sin(a * 0.6);
        w = 62;
        h = 24;
        break;
    }
    return { x, y, h, w, a };
  }
  function rating(m) {
    const { level, stats: s } = m,
      [type, count] = level.challenge;
    const n = {
      Fischlis: m.fish,
      Dosen: m.cans,
      'Ohne Treffer': s.hits,
      Loopings: s.loops,
      Sprünge: s.jumps,
      Abkürzungen: s.high,
      ZOOM: m.letters.filter(Boolean).length,
    }[type];
    return { n, type, count, paws: 1 + (m.time <= level.par) + (count ? n >= count : n === 0) };
  }
  class Race {
    constructor(level, mode = 'campaign', callback = () => {}) {
      this.level = level;
      this.mode = mode;
      this.map = new Z.Course(level, mode);
      this.p = Z.rider(this.map.startRail);
      this.time = 0;
      this.fish = 0;
      this.cans = 0;
      this.meter = 0;
      this.stats = { hits: 0, loops: 0, jumps: 0, high: 0, falls: 0, respawns: 0, near: 0 };
      this.record = [];
      this.frame = 0;
      this.letters = Array(4).fill(false);
      this.drops = [];
      this.shots = [];
      this.check = null;
      this.callback = callback;
      this.boss = null;
      this.done = false;
      this.events = this.events.bind(this);
      this.interact = this.interact.bind(this);
    }
    events(name, data) {
      const s = this.stats;
      if (name === 'jump') s.jumps++;
      if (name === 'land' && data > 0.58) this.gain(6);
      if (name === 'enter' && data === 'high') s.high++;
      if (name === 'fall') s.falls++;
      if (name === 'loop') {
        s.loops++;
        this.gain(19);
      }
      if (name === 'wall') this.gain(11);
      this.callback(name, data, this);
    }
    gain(n) {
      if (this.p.zoom) return;
      const before = this.meter;
      this.meter = min(100, before + n);
      if (before < 100 && this.meter === 100) this.events('ready');
    }
    reset(reason) {
      this.stats.respawns++;
      this.p = this.check ? Z.rider(this.check.rail, this.check.s) : Z.rider(this.map.startRail);
      this.p.safe = 2;
      this.drops.length = this.shots.length = 0;
      this.boss = null;
      this.rope = null;
      this.meter = 0;
      for (const o of this.map.items) if (o.kind === 'bossTarget') o.gone = false;
      this.events('reset', reason);
    }
    hit() {
      const p = this.p;
      if (p.safe || p.zoom || this.mode === 'training') return;
      this.stats.hits++;
      this.events('hurt');
      if (!this.fish) {
        this.reset('Keine Fischlis!');
        return;
      }
      const count = min(16, Math.ceil(this.fish * 0.5));
      this.fish -= count;
      for (let i = 0; i < count; i++)
        this.drops.push({ x: p.x, y: p.y - 26, vx: cos(i * 2.4) * 280 + 75, vy: -260 - 45 * (i % 5), age: 0 });
      if (p.rail) Z.detach(p);
      p.vx = -160;
      p.vy = -320;
      p.hurt = 0.34;
      p.safe = 1.85;
      p.run = 0;
    }
    scatter() {
      const p = this.p;
      for (let i = this.drops.length - 1; i >= 0; i--) {
        const f = this.drops[i];
        f.age += DT;
        f.vy += 1200 * DT;
        const x = f.x + f.vx * DT,
          y = f.y + f.vy * DT;
        if (this.map.sweep(f.x, f.y, x, y)) {
          f.vy = -abs(f.vy) * 0.62;
          f.vx *= 0.8;
        } else f.y = y;
        f.x = x;
        if (f.age > 4.5) this.drops.splice(i, 1);
        else if (f.age > 0.28 && abs(f.x - p.x) < 39 && abs(f.y - p.y + 20) < 39) {
          this.drops.splice(i, 1);
          this.fish++;
          this.events('fish');
        }
      }
    }
    collect(o) {
      o.gone = true;
      switch (o.kind) {
        case 'fish':
          this.fish++;
          this.gain(2.4);
          break;
        case 'n':
          this.gain(50);
          break;
        case 'c':
          this.cans++;
          this.gain(10);
          break;
        case 'p':
          this.photo = true;
          break;
        case 'y':
          this.yarn = true;
          break;
        default:
          this.letters[o.slot] = true;
          this.gain(8);
      }
      this.events(o.kind, o);
    }
    bounce(force) {
      const p = this.p;
      if (p.rail) Z.detach(p);
      p.vy = -force;
      p.spring = true;
      this.events('bounce');
    }
    encounter(o, p) {
      const q = pose(o, this.time),
        dx = abs(q.x - p.x);
      const above = q.y - q.h - p.y;
      if (dx > q.w + 16) return;
      if (above > 0 && above < 54 && !o.near) {
        this.gain(6);
        o.near = true;
        this.stats.near++;
        this.events('near');
      }
      if (above >= 0 || p.y - (p.duck ? 21 : 39) > q.y) return;
      if (o.kind === 'machine' && above > -13 && p.vy > 0) {
        this.bounce(675);
        return;
      }
      if (
        o.name === 'plant' ||
        p.zoom ||
        p.dash ||
        (p.rolling && abs(p.v) > 430) ||
        (!p.rail && p.vy > 0 && above > -18)
      ) {
        o.gone = true;
        o.brokenAt = this.time;
        this.events('break', o);
        if (!p.rail && p.vy > 0) this.bounce(490);
      } else this.hit();
    }
    bossTick() {
      const { map, p } = this,
        w = this.level.world;
      if (!map.boss || p.x < map.boss || this.boss?.won) return;
      if (!this.boss) {
        this.boss = { start: this.time, x: map.boss - 375, count: 0, deadline: 5.9, won: false };
        this.events('boss', w);
      }
      const b = this.boss,
        t = this.time - b.start;
      if (w === 7) {
        for (const shot of this.shots) {
          shot.x += shot.vx * DT;
          shot.y += shot.vy * DT;
          if (!shot.hit && shot.x >= p.x + 270) {
            shot.hit = true;
            b.damage = (b.damage || 0) + 1;
            this.events('impact', shot);
          }
        }
      }
      b.x = map.boss - 375 + [625, 735, 0, 415, 0, 0, 520, 0][w] * t;
      if (w === 3) b.x += 65 * t * t;
      if (w === 6) {
        const pull = p.dash || p.zoom ? 0 : DT * (p.duck ? 120 : 415);
        if (p.rail) p.v -= pull;
        else p.vx -= pull;
      }
      if (([0, 1, 3, 6].includes(w) && b.x > p.x - 36) || (w === 5 && t > b.deadline)) {
        this.reset(w === 5 ? 'Gate geschlossen' : 'Eingeholt!');
        return;
      }
      if (p.x >= map.bossEnd) {
        if ((w === 7 && (b.damage || 0) < 3) || ((w === 2 || w === 5) && b.count < 3)) {
          this.reset('Alle drei Ziele treffen!');
          return;
        }
        b.won = true;
        this.events('escape');
      }
    }
    target(o, p) {
      const b = this.boss,
        w = this.level.world;
      if (!b || b.won) return;
      const q = this.targetPose(o);
      if (abs(p.x - q.x) > q.w + 17) return;
      if (w === 5) {
        b.deadline += 0.64;
      } else if (w === 2 || w === 7) {
        if (p.y < -68 || !(p.rolling || p.dash || p.zoom)) return;
        if (w === 7) this.shots.push({ x: q.x, y: -30, vx: max(900, p.v) + 1240, vy: -810 });
      } else if (w !== 3 && w !== 0 && p.y > -q.h) {
        if (w === 6 && (p.dash || p.zoom || p.rolling)) this.events('break', o);
        else if (!p.zoom) this.hit();
      }
      if (this.p !== p) return;
      o.gone = true;
      b.count++;
      this.events('target', o);
    }
    targetPose(o) {
      const w = this.level.world,
        t = this.time - (this.boss?.start || 0);
      const x = o.x + (w === 4 ? 185 * cos(t * 4) : w === 7 ? 118 * sin(t * 5) : 0);
      return { x, y: 0, h: [0, 72, 21, 0, 48, 0, 58, 40][w], w: w === 4 ? 57 : 33 };
    }
    interact() {
      const p = this.p,
        m = this.map;
      for (const o of m.objects.at(p.x)) {
        if (o.gone) continue;
        const dx = abs(p.x - o.x);
        switch (o.kind) {
          case 'check':
            if (p.x >= o.x && (!this.check || o.x > this.check.x)) {
              this.check = o;
              this.events('check', o);
            }
            break;
          case 'spring':
            if (dx < 38 && p.rail && !p.duck && p.v > 0) {
              this.bounce(818);
              p.vx = min(960, max(540, p.vx));
            }
            break;
          case 'rope':
            if (
              !this.rope &&
              !p.rail &&
              dx < 86 &&
              p.y < -34 &&
              p.y > -248 &&
              !p.duck &&
              p.vx > 0 &&
              this.time > (o.until || 0)
            ) {
              this.rope = {
                o,
                angle: Math.atan2(p.x - o.x, p.y - o.top),
                length: Math.hypot(p.x - o.x, p.y - o.top),
                v: max(410, p.vx),
                time: 0,
              };
              this.events('rope');
              return false;
            }
            break;
          case 'portal':
            if (dx < 24 && p.rail && !p.duck && p.v > 0) {
              p.s += o.exit - o.x;
              p.x += o.exit - o.x;
              this.events('portal');
            }
            break;
          case 'lift': {
            const top = o.base - 43 * sin(this.time * 3);
            if (dx < 66 && !p.rail && p.vy > 0 && p.y >= top && p.y < top + 12) this.bounce(484);
            break;
          }
          case 'enemy':
          case 'machine':
            this.encounter(o, p);
            break;
          case 'bossTarget':
            this.target(o, p);
            break;
          case 'secret':
          case 'exit':
          case 'field':
            break;
          default:
            if (dx < 39 && abs(p.y - 22 - o.y) < 43) this.collect(o);
        }
        if (this.p !== p) return false;
      }
    }
    swing(k) {
      const p = this.p,
        r = this.rope;
      r.time += DT;
      r.v -= Z.G * sin(r.angle) * DT;
      r.angle += (r.v / r.length) * DT;
      p.x = r.o.x + r.length * sin(r.angle);
      p.y = r.o.top + r.length * cos(r.angle);
      p.vx = p.v = r.v * cos(r.angle);
      p.vy = -r.v * sin(r.angle);
      if (r.angle > 0.59 || r.time > 0.53 || k.down || !k.jump) {
        r.o.until = this.time + 0.8;
        p.vy = clamp(p.vy, -455, -245);
        this.rope = null;
      }
    }
    prune() {
      const m = this.map,
        cut = this.check.x - 3100;
      // Endless never needs geometry behind its previous checkpoint.
      for (const grid of [m.objects, m.surfaces, m.walls]) {
        for (const i of grid.bins.keys()) if ((i + 1) * 256 < cut) grid.bins.delete(i);
      }
      m.rails = m.rails.filter((r) => r.right >= cut);
      if (m.startRail.right < cut) m.startRail = m.rails[0];
      for (const r of m.rails)
        if (r.prev && r.prev.right < cut) {
          r.prev = null;
          r.start = true;
        }
      for (const group of ['items', 'sections', 'boxes', 'marks', 'checks'])
        m[group] = m[group].filter((o) => o.x >= cut);
    }
    tick(k = {}) {
      if (this.done) return;
      this.time = ++this.frame * DT;
      const p = this.p,
        m = this.map;
      if (k.zoom && this.meter >= 100 && !p.zoom) {
        p.zoom = 6;
        this.meter = 0;
        this.events('zoom');
      }
      const field = m.objects.at(p.x).find((o) => o.kind === 'field' && p.x >= o.x && p.x <= o.x + o.size);
      if (field && p.y < -320) p.vy = max(0, p.vy);
      if (this.rope) this.swing(k);
      else Z.move(p, k, m, this.events, this.interact, field);
      if (p !== this.p) return;
      if (abs(p.v) > 790) {
        p.run += DT;
        this.gain((p.run > 2 ? 6 : 3) * DT);
      } else p.run = 0;
      if (p.y > 880 || p.x < -90) {
        this.reset('Noch ein Versuch');
        return;
      }
      this.scatter();
      this.bossTick();
      if (this.mode === 'endless' && p.x > m.x - 3700) {
        m.extend();
        if (this.check) this.prune();
      }
      if (this.mode === 'time' && this.frame % 6 === 1 && this.record.length < 7200)
        this.record.push([Math.round(p.x), Math.round(p.y), Math.round(p.angle * 100), p.face]);
      if (p.x >= m.goal && (!m.boss || this.boss?.won)) {
        this.done = true;
        p.finish = true;
        this.events('finish');
      }
    }
  }
  Object.assign(Z, { Race, pose, rating });
})();

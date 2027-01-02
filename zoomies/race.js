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
  // Closest point on the projectile's path in the moving core's coordinate frame.
  function coreHit(from, to, oldCore, core) {
    const x = from.x - oldCore.x,
      y = from.y - oldCore.y;
    const dx = to.x - core.x - x,
      dy = to.y - core.y - y;
    const u = clamp(-(x * dx + y * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(x + dx * u, y + dy * u) <= core.radius + to.radius;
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
    const clean = !s.hits && !s.respawns && !s.falls;
    const paws = 1 + (m.time <= level.par) + (count ? n >= count : n === 0);
    const medal =
      m.mode === 'damage'
        ? m.damage >= level.damageGoal
          ? 1 + (m.damage >= level.damageGoal * 1.15) + (m.damage >= level.damageGoal * 1.38)
          : 0
        : 1 + (m.time <= level.par) + (m.time <= level.par && clean && m.gold > 0);
    return { n, type, count, paws, medal, clean };
  }
  class Race {
    constructor(level, mode = 'campaign', callback = () => {}) {
      this.level = level;
      this.mode = mode;
      this.map = new Z.Course(level, mode);
      this.p = Z.rider(this.map.startRail);
      this.time = 0;
      this.fish = 0;
      this.gold = 0;
      this.shield = false;
      this.damage = 0;
      this.bill = {};
      this.points = 0;
      this.peak = 0;
      this.cans = 0;
      this.meter = 0;
      this.stats = {
        hits: 0,
        loops: 0,
        jumps: 0,
        high: 0,
        falls: 0,
        respawns: 0,
        near: 0,
        bonus: 0,
        guards: 0,
        boosts: 0,
        stars: 0,
        flights: 0,
      };
      this.record = [];
      this.frame = 0;
      this.letters = Array(4).fill(false);
      this.drops = [];
      this.shots = [];
      this.check = null;
      this.callback = callback;
      this.boss = null;
      this.done = false;
      this.taskDone = false;
      this.events = this.events.bind(this);
      this.interact = this.interact.bind(this);
    }
    // A fresh rider forgets an unfinished attempt. A completed route belongs to this race.
    taskEvent(name) {
      const { p, map } = this,
        { sofa, branch } = map;
      if (name === 'hurt' || name === 'guard') p.taskStep = null;
      else if (sofa) {
        if (name === 'jump') p.taskStep = p.taskStep === 'sofa' && p.ignore === sofa.lift ? 'jump' : null;
        if (name === 'bounce' || name === 'rope' || name === 'portal') p.taskStep = null;
        // These shelves are disconnected. Even a very short flight emits enter on contact.
        if (name === 'enter') {
          if (p.taskStep === 'jump' && sofa.landings.has(p.rail)) this.taskDone = true;
          p.taskStep = p.rail === sofa.lift ? 'sofa' : null;
        }
      } else if (name === 'land' && branch?.tram && p.taskStep === 'tram') {
        this.taskDone = p.rail === branch.finals[1] && !branch.links['21'].locked && p.x < branch.end;
      }
    }
    events(name, data) {
      const s = this.stats;
      if (this.level.task && !this.taskDone) this.taskEvent(name);
      // Race seconds, never wall time. A new rider at a checkpoint clears every reaction.
      const p = this.p;
      if (name === 'brace') p.bracedAt = this.time;
      if (name === 'bounce' || name === 'rope' || name === 'portal' || name === 'check') Z.clearEdge(p);
      if (name === 'jump' || name === 'bounce') p.takeoffAt = this.time;
      if (name === 'land') {
        p.landedAt = this.time;
        p.flight = data;
      }
      if (name === 'near' || name === 'guard') p.alarmAt = this.time;
      if (name === 'finish') p.finishedAt = this.time;
      if (name === 'gold' || (name === 'fish' && this.time - (p.treatAt ?? -1) > 0.84)) p.treatAt = this.time;
      if (name === 'jump') s.jumps++;
      if (name === 'land' && data > 0.58) this.gain(6);
      if (name === 'enter' && data === 'high') s.high++;
      if (name === 'enter' && data === 'bonus' && !s.bonus) {
        s.bonus++;
        this.points += 1500;
        this.events('bonus');
      }
      if (name === 'break') {
        const name = data.kind === 'light' ? 'crate' : data.name;
        if (Z.property[name] && !data.billed) {
          data.billed = true;
          const [label, value] = Z.property[name];
          this.damage += value;
          this.bill[label] = (this.bill[label] || 0) + 1;
          this.points += Math.floor(value / 5);
          this.events('damage', { name, label, value, x: data.x, y: data.y });
        }
      }
      if (name === 'fall') s.falls++;
      if (name === 'loop') {
        s.loops++;
        this.points += 500;
        this.gain(19);
      }
      if (name === 'wall') {
        this.gain(11);
        this.points += 250;
      }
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
      this.p.alarmAt = this.time;
      this.drops.length = this.shots.length = 0;
      this.boss = null;
      this.rope = null;
      this.meter = 0;
      this.shield = false;
      for (const o of this.map.items) if (o.kind === 'bossTarget') o.gone = false;
      this.events('reset', reason);
    }
    hit() {
      const p = this.p;
      if (p.safe || p.zoom || this.mode === 'training') return;
      Z.clearEdge(p);
      this.stats.hits++;
      if (this.shield) {
        this.shield = false;
        this.stats.guards++;
        p.safe = 1.5;
        this.events('guard');
        return;
      }
      this.events('hurt');
      if (!this.fish) {
        this.reset('Keine Fischlis!');
        return;
      }
      const count = min(16, Math.ceil(this.fish * 0.5));
      this.fish = this.loseAll ? 0 : this.fish - count;
      for (let i = 0; i < count; i++)
        this.drops.push({
          x: p.x,
          y: p.y - 26,
          vx: cos(i * 2.4) * 280 + 75,
          vy: -260 - 45 * (i % 5),
          age: 0,
        });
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
      this.points += o.kind === 'gold' ? 1000 : o.kind === 'fish' ? 100 : 300;
      switch (o.kind) {
        case 'gold':
          this.gold++;
          this.shield = true;
          this.gain(25);
          break;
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
      if (o.kind === 'prop') {
        if (abs(o.x - p.x) > o.w + 16 || p.y < o.y - o.h || p.y - (p.duck ? 21 : 39) > o.y) return;
        if (!(p.zoom || p.dash || p.rolling || abs(p.v) > 640 || (!p.rail && p.vy > 180))) return;
        o.gone = true;
        o.brokenAt = this.time;
        this.events('break', o);
        return;
      }
      const q = pose(o, this.time),
        dx = abs(q.x - p.x),
        above = q.y - q.h - p.y;
      if (dx > q.w + 16) return;
      if (above > 0 && above < 54 && !o.near) {
        this.gain(6);
        o.near = true;
        this.stats.near++;
        this.events('near');
      }
      if (above >= 0 || p.y - (p.duck ? 21 : 39) > q.y) return;
      if (o.kind === 'machine' && above > -13 && p.vy > 0 && !p.dash && !p.zoom) {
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
    // World-space geometry at the current simulation step. The renderer applies
    // precisely this transform, including the lean after each successful return.
    bossPose() {
      const { p, boss: b, time: t } = this,
        w = this.level.world;
      const chase = [0, 1, 3, 6].includes(w);
      const x = chase ? b.x : p.x + (w === 7 ? 304 : 385);
      const y = chase ? 0 : w === 7 ? -89 + sin(t * 4) * 16 : -139 + sin(t * 4) * 19;
      const angle = w === 7 ? b.lean : 0;
      const scale = w === 7 ? 1.32 : w === 0 ? 1.45 : 1;
      const core = { x: x + sin(angle) * scale * 81, y: y - cos(angle) * scale * 81, radius: 19 * scale };
      const front = x + [131, 66, 0, 109, 0, 0, 176, 0][w];
      return { x, y, angle, scale, core, chase, front };
    }
    returns() {
      const b = this.boss,
        core = this.bossPose().core;
      for (const shot of this.shots) {
        const dx = core.x - shot.x,
          dy = core.y - shot.y;
        const stride = min(1, ((max(0, this.p.vx) + 1770) * DT) / (Math.hypot(dx, dy) || 1));
        const from = { x: shot.x, y: shot.y };
        shot.x += dx * stride;
        shot.y += dy * stride;
        shot.age += DT;
        if (coreHit(from, shot, b.lastCore || core, core)) {
          shot.hit = true;
          b.damage++;
          this.points += 1200;
          this.events('impact', core);
        }
      }
      b.lastCore = core;
      this.shots = this.shots.filter((shot) => !shot.hit && shot.age < 1.2);
    }
    bossTick() {
      const { map, p } = this,
        w = this.level.world;
      if (!map.boss || this.boss?.won) return;
      if (!this.boss) {
        if (p.x < map.boss) return;
        this.boss = {
          start: this.time,
          x: map.boss - 375,
          count: 0,
          damage: 0,
          lean: 0,
          deadline: 4.4,
          won: false,
        };
        this.events('boss', w);
      }
      const b = this.boss,
        t = this.time - b.start;
      b.x = map.boss - 375 + [665, 735, 0, 415, 0, 0, 510, 0][w] * t;
      if (w === 3) b.x += 65 * t * t;
      if (w === 7) {
        b.lean += (-0.09 * b.damage - b.lean) * 0.12;
        this.returns();
      }
      if (w === 6) {
        const pull = p.dash || p.zoom ? 0 : DT * (p.duck ? 120 : 450 + 185 * sin(t * 6));
        if (p.rail) p.v -= pull;
        else p.vx -= pull;
      }
      const body = this.bossPose();
      if ((body.chase && body.front >= p.x - 16) || (w === 5 && t > b.deadline)) {
        this.reset(w === 5 ? 'Gate geschlossen' : 'Eingeholt!');
        return;
      }
      if (p.x < map.bossEnd) return;
      if (w === 7 && this.shots.length) return;
      if ((w === 7 && b.damage !== 3) || ([2, 5].includes(w) && b.count !== 3)) {
        this.reset('Alle drei Ziele treffen!');
        return;
      }
      b.won = true;
      this.points += 2500;
      this.events('escape');
    }
    target(o, p) {
      const b = this.boss,
        w = this.level.world;
      if (!b || b.won) return;
      const q = this.targetPose(o),
        dx = abs(p.x - q.x);
      const height = p.rolling || p.duck ? 21 : 39;
      const contact = dx <= q.w + 16 && p.y >= q.y - q.h && p.y - height <= q.y;
      const attacking = p.rolling || p.dash || p.zoom;
      if (w === 2 || w === 7) {
        if (!attacking || !contact) return;
        if (w === 7) {
          // Circle against the nearest point of Ted's collision rectangle.
          const cy = q.y - q.h / 2;
          if (Math.hypot(max(0, dx - 16), clamp(cy, p.y - height, p.y) - cy) > q.w) return;
          this.shots.push({ x: q.x, y: cy, radius: 16, age: 0 });
        }
      } else if (w === 5) {
        if (!contact) return;
        b.deadline += 0.54;
      } else if (contact) {
        if (w === 0 || w === 3) {
          if (!attacking) p.v *= w === 0 ? 0.73 : 0.64;
        } else if (w === 6 && attacking) this.events('break', o);
        else this.hit();
      } else if (p.x <= q.x + q.w + 16) return;
      if (this.p !== p) return;
      o.gone = true;
      b.count++;
      this.events('target', o);
    }
    targetPose(o) {
      const w = this.level.world,
        t = this.time - (this.boss?.start ?? this.time);
      const x = o.x + (w === 4 ? 185 * cos(t * 4) : w === 7 ? 118 * sin(t * 5) : 0);
      return { x, y: o.y, h: [34, 72, 21, 29, 64, 148, 58, 48][w], w: [42, 31, 36, 52, 57, 52, 31, 24][w] };
    }
    interact() {
      const p = this.p,
        m = this.map;
      // The sign consumes the jump key. Crossing the selected rails proves both choices.
      if (m.branch?.tram && !this.taskDone) {
        const b = m.branch;
        if (p.x < b.x || p.x >= b.end || b.i !== 2) p.taskStep = null;
        else if (p.rail === b.lanes[2] && b.j === 2) p.taskStep = 'quay';
        else if (p.taskStep === 'quay' && p.rail === b.links['21'] && p.v > 0) p.taskStep = 'tram';
      }
      const last = p.lastBooster;
      if (last && (p.rail !== last.rail || abs(p.s - last.s) > 92)) p.lastBooster = null;
      if (p.rail) p.starGroup = null;
      for (const o of m.objects.at(p.x)) {
        if (o.gone || o.branchRail?.locked) continue;
        if (o.lane === 'bonus' && m.bonus.locked) continue;
        const dx = abs(p.x - o.x);
        switch (o.kind) {
          case 'launch':
            if (p.rail === o.rail && p.v > 0 && p.x >= o.x && dx < 15) {
              this.bounce(-o.vy);
              p.vx = max(1460, p.vx);
            }
            break;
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
            if (dx < 24 && p.rail && !p.duck && !p.warp && p.v > 0) {
              p.warp = { exit: o.exit, carry: max(1210, p.v) };
              this.events('portal');
            }
            break;
          case 'booster': {
            if (
              p.rail !== o.rail ||
              p.v < 0 ||
              (!p.v && (!o.gate || p.face < 0)) ||
              p.brake ||
              p.hurt ||
              p.charge ||
              abs(p.s - o.s) > 65 ||
              p.lastBooster === o ||
              (o.roll ? !p.duck : p.duck) ||
              this.time < (o.readyAt || 0)
            )
              break;
            // Preserve incoming momentum without granting a dash attack.
            const limit = p.zoom ? 1820 : 1540;
            p.v = max(p.v, min(limit, max(o.roll ? 1100 : 1140, p.v + (o.roll ? 390 : 315))));
            p.vx = p.v * p.tx;
            p.vy = p.v * p.ty;
            p.lastBooster = o;
            // A tap on the gate strip carries the roll through the whole opening.
            if (o.gate) p.passage = o.gate;
            p.boostAt = o.fired = this.time;
            o.readyAt = this.time + 0.65;
            this.stats.boosts++;
            this.events('boost', o);
            break;
          }
          case 'star': {
            if (p.rail || p.hurt || p.vx <= 0 || Math.hypot(p.x + 14 - o.x, p.y - 34 - o.y) > 53) break;
            o.gone = true;
            const group = o.group;
            if (group !== p.starGroup) group.hits = 0;
            p.starGroup = group;
            group.hits++;
            this.stats.stars++;
            this.points += 150;
            this.gain(4);
            this.events('star', o);
            if (group.hits === 3) {
              this.stats.flights++;
              this.points += 750;
              this.gain(12);
              this.events('flight', o);
            }
            break;
          }
          case 'pad':
            if (
              dx < 45 &&
              this.time >= (o.until || 0) &&
              p.rail === o.rail &&
              p.v > 480 &&
              !p.duck &&
              !p.brake &&
              p.v < o.speed
            ) {
              p.v = o.speed;
              o.until = this.time + 0.42;
              this.events('pad');
            }
            break;
          case 'catapult': {
            if (dx < 39 && p.rail === o.rail && !p.duck && p.v > 0) {
              this.bounce(o.force);
              p.vx = max(710, p.vx);
              o.launched = this.time;
            }
            break;
          }
          case 'prop':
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
      m.platforms = m.platforms.filter((r) => r.right >= cut);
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
      this.advance(k);
      // Keep ghost timestamps stable even on early returns from a respawn.
      if (this.mode === 'time' && this.frame % 6 === 1 && this.record.length < 7200) {
        const p = this.p;
        this.record.push([
          Math.round(p.x),
          Math.round(p.y),
          Math.round(p.angle * 100),
          p.face,
          Math.round(p.v),
          Math.round(p.steps),
          Number(!!p.rail),
          Number(!!p.rolling),
        ]);
      }
      if (this.done) this.events('finish');
    }
    advance(k) {
      const p = this.p,
        m = this.map;
      m.animate(this.time, p);
      if (m.branch) k = Z.branchStep(m.branch, p, k);
      if (
        m.bonus &&
        m.bonus.locked &&
        (this.gold || (this.stats.loops && !this.stats.hits && !this.stats.respawns && !this.stats.falls))
      ) {
        m.bonus.locked = false;
      }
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
      this.peak = max(this.peak, abs(p.v));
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
      if (p !== this.p) return;
      if (this.mode === 'endless' && p.x > m.x - 3700) {
        m.extend();
        if (this.check) this.prune();
      }
      if (p.x >= m.goal && (!m.boss || this.boss?.won)) {
        this.done = true;
        p.finish = true;
        if (rating(this).clean) this.points += 5000;
        this.points += 1000 + Math.floor(max(0, this.level.par - this.time) * 100);
      }
    }
  }
  Object.assign(Z, { Race, pose, rating, coreHit });
})();

/* Pure simulation. The browser and the regression tests use the same fixed steps. */
(function (root) {
  'use strict';
  const { guns, fleet, maps, lines, bosses, challenges, formations } =
    typeof module !== 'undefined' ? require('./data.js') : root.HeliData;
  const FLOOR = 618,
    clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
    dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const approach = (v, to, amount) => v + clamp(to - v, -amount, amount);
  function pivot(p) {
    return { x: p.x, y: p.y - (p.crouch || p.roll > 0 ? 24 : 42) };
  }
  function grip(p) {
    return { ...pivot(p), x: p.x + p.face * 14 };
  }
  // The two barrels are parallel. The rear paw is set back and above the front one.
  const offHand = { x: -7, y: -9 };
  function nextHand(p) {
    return guns[p.gun].type === 'twin' ? (p.hand === 1 ? -1 : 1) : 0;
  }
  function aimAngle(p, x, y) {
    const base = grip(p),
      dx = x - base.x,
      dy = y - base.y,
      angle = Math.atan2(dy, dx);
    if (nextHand(p) !== -1) return angle;
    // The rear barrel is parallel to the front one. Rotate its lateral offset
    // with the gun so a point target still lies on the firing line.
    const distance = Math.hypot(dx, dy);
    return distance > Math.abs(offHand.y) ? angle - Math.asin((offHand.y * p.face) / distance) : angle;
  }
  function muzzle(p, hand = p.hand, angle = p.angle) {
    const base = grip(p),
      dx = Math.cos(angle),
      dy = Math.sin(angle),
      reach = guns[p.gun].length;
    if (hand === -1) {
      base.x += offHand.x * dx - offHand.y * dy * p.face;
      base.y += offHand.x * dy + offHand.y * dx * p.face;
    }
    return { x: base.x + dx * reach, y: base.y + dy * reach, dx, dy, base };
  }
  // The cockpit frame and the pilot are specified in unmirrored model pixels.
  const pilot = { x: 22, y: -7.5, w: 24, h: 25 }, frameWidth = 2.7;
  const airframes = fleet.map(({ id }) => {
    const nose = [1, 8, 13].includes(id) ? 68 : 55,
      heavy = [2, 3, 6, 10, 11, 12, 14, 15].includes(id),
      top = heavy ? -28 : -21;
    return {
      nose, heavy, top,
      hull: [-54, -7, -44, top, ...(heavy ? [-11, top - 2] : [3, -25]), 28, -21,
        nose - 6, -6, nose, 9, nose - 11, 18, 25, 24, -33, 22, -49, 14],
      glass: [4, -21, 24, -19, nose - 10, -5, nose - 6, 5, 23, 6, 3, 0],
    };
  });
  function heliPose(e) {
    // Use the simulation clock for the damaged airframe, never camera shake.
    const angle = clamp(e.vx * e.dir * 0.0006, -0.18, 0.18) +
      (e.hp < e.max * 0.3 ? Math.sin(e.age * 18) * 0.12 : 0);
    return { x: e.x, y: e.y, sx: e.def.size * e.dir, sy: e.def.size, angle };
  }
  function cockpitCenter(e) {
    if (e.def.id >= 12) return null;
    const { x, y, sx, sy, angle } = heliPose(e), c = Math.cos(angle), s = Math.sin(angle);
    return { x: x + sx * (pilot.x * c - pilot.y * s), y: y + sy * (pilot.x * s + pilot.y * c) };
  }
  function toLocal(p, pose) {
    const x = (p.x - pose.x) / pose.sx, y = (p.y - pose.y) / pose.sy,
      c = Math.cos(pose.angle), s = Math.sin(pose.angle);
    return { x: x * c + y * s, y: y * c - x * s };
  }
  // Clip against the inward half-planes of a convex, clockwise Canvas path.
  // Keep the exit fraction beyond 1 so the next tick can continue this passage.
  function clipPath(a, b, path, inset) {
    let enter = 0, exit = Infinity;
    for (let j = path.length - 2, i = 0; i < path.length; j = i, i += 2) {
      const dx = path[i] - path[j], dy = path[i + 1] - path[j + 1],
        start = dx * (a.y - path[j + 1]) - dy * (a.x - path[j]) - inset * Math.hypot(dx, dy),
        delta = dx * (b.y - a.y) - dy * (b.x - a.x);
      if (delta > 0) enter = Math.max(enter, -start / delta);
      else if (delta < 0) exit = Math.min(exit, -start / delta);
      else if (start < 0) return null;
      if (enter > exit || enter > 1) return null;
    }
    return { enter, exit };
  }
  function snipePassage(q, from, e, stop) {
    const pose = heliPose(e), model = airframes[e.def.id],
      last = q.passing?.get(e.id),
      a = last?.dir === e.dir ? last.point : toLocal(from, pose),
      b = toLocal(q, pose),
      hull = clipPath(a, b, model.hull, -q.r / pose.sy);
    // Keep the point relative to the moving aircraft. Recompute it after a flip
    // so the cockpit never sweeps through the middle of the hull.
    q.passing?.delete(e.id);
    if (!hull || hull.enter >= stop) return last ? { obj: e, t: 0, entered: -1 } : null;
    if (!e.def.boss) {
      const glass = clipPath(a, b, model.glass, frameWidth / 2);
      // Only the centreline crossing clear glass counts. The painted rim and
      // contacts just with the bullet radius are ordinary hull hits.
      if (glass && glass.enter < Math.min(glass.exit, hull.exit, stop, 1))
        return { obj: e, t: glass.enter, cockpit: true };
    }
    if (hull.exit > 1 && stop > 1 && q.life > 0) {
      q.passing ??= new Map();
      q.passing.set(e.id, { point: b, dir: e.dir });
      return null;
    }
    // Resolve an unfinished passage at cover or expiry, never beyond it.
    return { obj: e, t: Math.min(hull.exit, stop, 1), entered: last ? -1 : hull.enter };
  }
  // Entry fraction on a swept segment against a radius-expanded rectangle.
  function contact(a, b, x, y, w, h, r = 0) {
    let near = 0,
      far = 1;
    for (const [start, delta, mid, size] of [
      [a.x, b.x - a.x, x, w / 2 + r],
      [a.y, b.y - a.y, y, h / 2 + r],
    ]) {
      if (!delta) {
        if (Math.abs(start - mid) > size) return Infinity;
        continue;
      }
      const lo = (mid - size - start) / delta,
        hi = (mid + size - start) / delta;
      near = Math.max(near, Math.min(lo, hi));
      far = Math.min(far, Math.max(lo, hi));
      if (near > far) return Infinity;
    }
    return near;
  }
  // Signed speeds and staggered arrivals keep the two lanes of the last pass distinct.
  const flybys = [
    { name: 'Späher von links', flights: [[0, 225, 270]] },
    { name: 'Sturmfalke von rechts', flights: [[1, -345, 240]] },
    { name: 'Kreuzflug', flights: [[2, 160, 195], [1, -380, 322, 2.4]] },
  ];
  class HeliGame {
    constructor({
      level = 0,
      mode = 'campaign',
      flyby = false,
      unlocked = 0,
      weapon = 0,
      checkpoint = null,
      challenge = 0,
      variants = [],
      emit = () => {},
      rand = Math.random,
    } = {}) {
      this.mode = mode;
      if (this.training && flyby) {
        this.flyby = { round: 0, hits: 0, results: [], end: 1 };
        weapon = 8;
      }
      this.challenge = mode === 'challenge' ? challenges[challenge] : null;
      if (this.challenge) {
        level = this.challenge.level;
        weapon = this.challenge.gun;
      }
      this.variants = this.challenge ? [] : variants;
      this.map = maps[level];
      this.unlocked = unlocked;
      this.emit = emit;
      this.rand = rand;
      this.world = 0;
      this.real = 0;
      this.scale = 1;
      this.timeLock = false;
      this.focus = false;
      this.aimTarget = null;
      this.cinema = 0;
      this.pending = [];
      this.hazard = null;
      this.challengeProgress = 0;
      this.over = false;
      this.delay = 0;
      this.score = 0;
      this.combo = 0;
      this.chain = 0;
      this.progress = 0;
      this.stage = 0;
      this.wave = 0;
      this.nextId = 0;
      this.stats = {
        kills: 0,
        shots: 0,
        hits: 0,
        damage: 0,
        slow: 0,
        combo: 0,
        usage: guns.map(() => 0),
        deaths: 0,
        precision: 0,
        reflected: 0,
        grazes: 0,
        modules: 0,
      };
      this.player = {
        x: 563,
        y: FLOOR,
        vx: 0,
        vy: 0,
        face: 1,
        angle: -1,
        ground: true,
        jumps: 0,
        deck: null,
        hp: 100,
        shield: 25,
        lives: 3,
        energy: 100,
        grenades: 4,
        roll: 0,
        evade: 0,
        flip: 0,
        immune: 0,
        flash: 0,
        flashOrigin: null,
        recoil: 0,
        reload: 0,
        cool: 0,
        grenadeWait: 0,
        kick: 0,
        bloom: 0,
        cheer: 0,
        shock: 0,
        hit: 0,
        empty: 0,
        run: 0,
        wind: 0,
        grace: 0,
        buffer: 0,
        burst: 0,
        spin: 0,
        spinAngle: 0,
        hand: 0,
        gloat: 0,
        idle: 0,
        gun: 0,
        bag: guns.map((g) => ({ mag: g.mag, reserve: g.id ? 0 : Infinity, owned: !g.id })),
      };
      this.enemies = [];
      this.bullets = [];
      this.drops = [];
      this.fx = [];
      this.fields = [];
      this.spawnWait = 0.5;
      this.delivery = 3;
      this.crateTime = 1;
      this.eventWait = 8;
      this.eventLeft = 0;
      this.eventX = 0;
      this.talk = 0;
      this.decks = this.map.decks.map(([x, y, w, move = 0]) => ({ x, y, w, move, base: x }));
      this.boxes = this.map.boxes.map((x, i) => ({
        x,
        y: FLOOR,
        w: 54 + (level % 3) * 8,
        h: 49 + ((level + i) % 4) * 7,
        hp: 80 + level * 6,
      }));
      this.ally = { x: 640, y: FLOOR - 24, hp: 300 };
      this.marked = ['defend', 'protect', 'evac'].includes(this.map.kind) && mode === 'campaign';
      this.checkpoint = null;
      this.banner = '';
      this.notice = 0;
      this.lastLine = -1;
      if (this.challenge) {
        this.player.bag[0].owned = false;
        this.player.grenades = 0;
      }
      this.equip(weapon);
      if (checkpoint && mode === 'campaign' && level === checkpoint.level) {
        this.fromCheckpoint = true;
        this.progress = clamp(checkpoint.progress, 0, this.map.goal);
        this.score = checkpoint.score || 0;
        Object.assign(this.stats, checkpoint.stats);
        if (checkpoint.settled) this.resumedStats = { ...checkpoint.stats };
        this.stats.usage = guns.map((g) => Number(checkpoint.stats?.usage?.[g.id]) || 0);
        this.real = checkpoint.real || 0;
        this.world = checkpoint.world || 0;
        this.wave = checkpoint.wave || 0;
        this.checkpoint = checkpoint;
        this.ally.hp = Math.max(160, checkpoint.ally ?? 300);
        for (const id of checkpoint.owned || []) if (guns[id]) this.equip(id);
        this.equip(checkpoint.gun);
        this.alert('Kontrollpunkt geladen');
      }
      if (this.map.boss && this.checkpoint && this.progress >= this.map.goal) this.startBoss(this.map.boss);
      else if (mode === 'rush') this.startBoss(12);
      else if (this.flyby) {
        this.boxes = [];
        this.decks = [];
        this.nextFlyby();
      } else if (mode === 'training') this.spawn(0, 800, 200);
      else this.spawn(this.targetType() ?? this.map.types[0], 835, 205);
      if (mode === 'campaign' && this.map.conveyor) this.startConveyor(this.checkpoint?.belt);
      if (!this.boss) this.say(mode === 'training' ? 11 : level === 0 ? 6 : 7 + (level % 5), true);
    }
    startConveyor(saved) {
      const cfg = this.map.conveyor;
      const direction = saved?.direction === -1 ? -1 : 1;
      this.belt = {
        direction,
        pending: direction > 0 && Number.isFinite(saved?.pending) ? clamp(saved.pending, 0, cfg.warning) : 0,
        offset: Number.isFinite(saved?.offset) ? clamp(saved.offset, 0, 80) : 0,
        dx: 0,
        changed: 0,
      };
      if (Number.isFinite(saved?.eventLeft)) this.eventLeft = clamp(saved.eventLeft, 0, 4);
      if (Number.isFinite(saved?.eventWait)) this.eventWait = clamp(saved.eventWait, 0, 12);
      if (saved?.hazardWait > 0 && Number.isFinite(saved.hazardWait))
        this.hazard = { wait: Math.min(saved.hazardWait, 1.12), x: this.player.x };
      // The relay flies ahead of Lara's first carrier. It is never an objective unit.
      if (direction > 0 && !this.belt.pending) {
        const lead = this.spawn(cfg.leader, 535, 175);
        lead.leader = true;
        lead.dir = -1;
        lead.vx = -lead.def.speed;
        lead.tx = 165;
        lead.ty = 175;
        lead.entry = 1.3;
        if (Number.isFinite(saved?.hp) && saved.hp > 0) lead.hp = Math.min(saved.hp, lead.max);
      }
    }
    get beltAlert() {
      if (!this.belt || this.delay) return '';
      const { pending, changed } = this.belt;
      if (pending > 0) return 'Bandwechsel nach links in ' + (Math.ceil(pending * 10) / 10).toFixed(1) + ' s';
      if (changed > 0) return '← Förderband läuft links';
      return '';
    }
    conveyorStep(d) {
      const belt = this.belt, config = this.map.conveyor;
      belt.changed = Math.max(0, belt.changed - d);
      if (belt.pending > 0) {
        belt.pending = Math.max(0, belt.pending - d);
        if (!belt.pending) {
          belt.direction = -1;
          belt.changed = 1.35;
          this.emit('switch');
        }
      }
      belt.dx = belt.direction * (this.eventLeft > 0 ? config.surge : config.speed) * d;
      belt.offset = (belt.offset + belt.dx + 80) % 80;
    }
    get gun() {
      return guns[this.player.gun];
    }
    get boss() {
      return this.enemies.find((e) => e.def.boss && e.hp > 0);
    }
    get training() {
      return this.mode === 'training';
    }
    get infiniteAmmo() {
      return this.training || !!this.challenge;
    }
    get variant() {
      return this.variants[this.player.gun] ? this.gun.mod : -1;
    }
    get reloadTime() {
      return this.gun.reload * (this.variant === 0 ? 0.7 : 1);
    }
    get maxJumps() {
      return this.unlocked >= 4 || this.training ? 3 : 2;
    }
    get bonus() {
      switch (this.map.id) {
        case 1:
        case 4:
        case 8:
        case 10:
          return this.stats.combo >= [, 3, , , 4, , , , 5, , 5][this.map.id];
        case 2:
        case 5:
        case 7:
          return this.ally.hp > 150;
        case 3:
        case 9:
          return this.real < (this.map.id === 3 ? 55 : 75);
        default:
          return !this.stats.deaths;
      }
    }
    get objective() {
      if (this.challenge)
        return (
          this.challengeProgress +
          ' / ' +
          this.challenge.goal +
          '  ·  ' +
          Math.max(0, Math.ceil(this.challenge.limit - this.real)) +
          ' s'
        );
      if (this.flyby) return 'Kanzel treffen · ' + this.flyby.hits + ' / ' + flybys.length;
      if (this.training) return 'Schiessstand · Esc zum Labor';
      if (this.mode === 'survival') return 'Überleben · Welle ' + (1 + Math.floor(this.world / 24));
      if (this.mode === 'rush') return 'Boss-Rush · ' + (this.stage + 1) + ' / 4';
      if (this.boss) return 'Boss besiegen';
      const unit = ['survive', 'defend', 'protect', 'evac'].includes(this.map.kind) ? ' s' : '';
      return (
        {
          survive: 'Überleben',
          defend: 'Zone halten',
          protect: 'Wagen schützen',
          evac: 'Evakuierung',
          kill: 'Abschüsse',
          collect: 'Kisten bergen',
          hunt: this.map.id === 6 ? 'Drohnenträger' : 'Kommandostände',
          intercept: 'Futtertransporter',
        }[this.map.kind] +
        '  ' +
        Math.floor(this.progress) +
        ' / ' +
        this.map.goal +
        unit
      );
    }
    alert(text, t = 2) {
      this.banner = text;
      this.notice = t;
    }
    say(id, force = false) {
      if (!force && this.talk > 0) return;
      this.lastLine = id;
      this.talk = 3.4;
      this.emit('voice', id);
    }
    quip(first, count) {
      this.say(first + Math.floor(this.rand() * count));
    }
    targetType() {
      return this.mode === 'campaign' ? (this.map.target ?? undefined) : undefined;
    }
    equip(id) {
      const p = this.player,
        g = guns[id],
        a = p.bag[id];
      if (this.challenge && id !== this.challenge.gun) return;
      a.owned = true;
      a.mag = g.mag;
      a.reserve = id ? g.mag * 3 : Infinity;
      this.select(id);
    }
    select(id) {
      const p = this.player;
      if (!p.bag[id]?.owned) return false;
      if (p.gun !== id) {
        p.gun = id;
        p.burst = p.spin = p.spinAngle = p.kick = p.recoil = p.hand = p.aimHand = p.flash = 0;
        p.flashOrigin = null;
        p.cool = Math.min(p.cool, 0.085);
        p.reload = 0;
        p.reloadRounds = 0;
        p.empty = 0;
        p.bloom = 0;
        this.emit('switch', id);
      }
      p.modified = this.variant >= 0;
      return true;
    }
    cycle(dir) {
      const p = this.player;
      for (let n = 1; n <= guns.length; n++) {
        let id = (p.gun + n * dir + guns.length) % guns.length,
          a = p.bag[id];
        if (a.owned && (a.mag || a.reserve || this.infiniteAmmo)) {
          this.select(id);
          break;
        }
      }
    }
    reload() {
      const p = this.player,
        a = p.bag[p.gun];
      if (!p.reload && a.mag < this.gun.mag && (a.reserve || this.infiniteAmmo)) {
        p.burst = 0;
        p.reload = this.reloadTime;
        p.reloadTime = p.reload;
        p.reloadRounds = Math.min(this.gun.mag - a.mag, this.infiniteAmmo ? Infinity : a.reserve);
        this.emit('reload');
      }
    }
    aim(i) {
      const p = this.player, previous = this.aimTarget;
      this.aimTarget = null;
      p.aimHand = nextHand(p);
      if (Number.isFinite(i.x) && Number.isFinite(i.y)) {
        if (Math.abs(i.x - p.x) > 14) p.face = Math.sign(i.x - p.x);
        if (dist(i, grip(p)) > 0.001) p.angle = aimAngle(p, i.x, i.y);
        return;
      }
      const length = Math.hypot(i.aimX, i.aimY);
      if (!(length > 0.001)) return;
      // Only the raw stick can cross the two facing thresholds around vertical.
      if (Math.abs(i.aimX) > length * 0.1) p.face = Math.sign(i.aimX);
      const raw = Math.atan2(i.aimY, i.aimX);
      p.angle = raw;
      if (!i.assist) return;
      let best = 0.24;
      for (const e of this.enemies) {
        if (e.hp <= 0) continue;
        const target = (this.gun.type === 'snipe' && cockpitCenter(e)) || e;
        if (target.x < 0 || target.x > 1280 || target.y < 0 || target.y > FLOOR) continue;
        const dir = aimAngle(p, target.x, target.y),
          delta = dir - raw,
          gap = Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)));
        // Score every candidate against the same unassisted direction. A small
        // angular advantage stops two crossing helicopters swapping every tick.
        const cost = gap - (e.id === previous ? 0.055 : 0);
        if (cost >= best) continue;
        const m = muzzle(p, p.aimHand, dir);
        if ((target.x - m.x) * m.dx + (target.y - m.y) * m.dy <= 0 ||
            dist(m, target) > this.gun.speed * this.gun.life) continue;
        if (this.boxes.some((b) => b.hp > 0 &&
            contact(m, target, b.x, b.y - b.h / 2, b.w, b.h, 3) !== Infinity)) continue;
        best = cost;
        this.aimTarget = e.id;
        p.angle = dir;
      }
    }
    step(dt, i = {}) {
      if (this.over) return;
      const p = this.player;
      if (!i.slow) this.timeLock = false;
      const slow = !this.delay && i.slow && p.energy > 0 && !this.timeLock;
      this.focus = !!slow;
      if ((slow || this.cinema > 0) && this.scale === 1) {
        this.emit('slow');
        this.quip(26, 5);
      }
      this.scale = this.cinema > 0 ? 0.19 : slow ? 0.28 : 1;
      this.cinema = Math.max(0, this.cinema - dt);
      const d = dt * this.scale;
      this.world += d;
      if (!this.delay) this.real += dt;
      this.talk -= dt;
      this.notice -= dt;
      this.chain -= d;
      if (this.chain <= 0) this.combo = 0;
      if (slow) {
        this.stats.slow += dt;
        p.energy = Math.max(0, p.energy - 23 * dt);
        if (!p.energy) this.timeLock = true;
      } else p.energy = Math.min(100, p.energy + 4 * dt);
      if (this.delay > 0) {
        this.delay -= dt;
        this.effects(d);
        if (this.delay <= 0) {
          this.delay = 0;
          if (this.mode === 'rush' && this.stage < 3) {
            this.stage++;
            p.hp = 100;
            p.shield = 40;
            p.grenades = 4;
            this.startBoss(12 + this.stage);
          } else this.finish(true);
        }
        return;
      }
      this.move(dt, d, i);
      this.director(d);
      for (const e of this.enemies.slice()) if (e.hp > 0) this.fly(e, d);
      this.projectiles(d);
      this.pickups(d);
      this.effects(d);
      this.enemies = this.enemies.filter((e) => e.hp > 0);
      this.boxes = this.boxes.filter((b) => b.hp > 0);
      if (this.marked && this.ally.hp <= 0) this.finish(false, 'Schutzziel verloren');
      if (this.challenge && !this.over && !this.delay) {
        this.challengeProgress = {
          kills: this.stats.kills,
          focus: this.stats.precision,
          reflect: this.stats.reflected,
        }[this.challenge.kind];
        if (this.challengeProgress >= this.challenge.goal) this.victory();
        else if (this.real >= this.challenge.limit) this.finish(false, 'Zeit abgelaufen');
      }
      if (this.mode === 'campaign' && !this.over && !this.delay && !this.boss) {
        if (!this.checkpoint && this.progress >= this.map.goal / 2) this.saveCheckpoint();
        if (this.progress >= this.map.goal) {
          this.progress = this.map.goal;
          if (this.map.boss) {
            this.saveCheckpoint();
            this.startBoss(this.map.boss);
          } else this.victory();
        }
      }
    }
    saveCheckpoint() {
      const p = this.player;
      this.checkpoint = {
        level: this.map.id,
        progress: this.progress,
        score: this.score,
        stats: { ...this.stats, usage: [...this.stats.usage] },
        real: this.real,
        world: this.world,
        wave: this.wave,
        ally: this.ally.hp,
        gun: p.gun,
        owned: guns.filter((g) => p.bag[g.id].owned).map((g) => g.id),
      };
      if (this.belt) {
        const { direction, pending, offset } = this.belt;
        this.checkpoint.belt = {
          direction, pending, offset,
          hp: this.enemies.find((e) => e.leader)?.hp,
          eventLeft: Math.max(0, this.eventLeft),
          eventWait: this.eventWait,
          hazardWait: this.hazard?.wait,
        };
      }
      this.emit('checkpoint', this.checkpoint);
      this.alert('Kontrollpunkt gesichert');
      p.hp = Math.min(100, p.hp + 30);
    }
    move(dt, d, i) {
      const p = this.player;
      for (const k of [
        'cool',
        'grenadeWait',
        'hit',
        'flash',
        'shock',
        'cheer',
        'gloat',
        'buffer',
        'grace',
        'flip',
        'roll',
        'immune',
        'evade',
        'empty',
      ])
        p[k] = Math.max(0, p[k] - dt);
      if (!p.flash) p.flashOrigin = null;
      if (p.recoil) {
        p.recoil = Math.max(0, p.recoil - dt);
        // Peak at one quarter of the cycle, then settle before the next round.
        const phase = 1 - p.recoil / p.recoilTime;
        p.kick = p.recoil ? this.gun.kick * Math.sin(Math.PI * Math.sqrt(phase)) ** 2 : 0;
      }
      p.bloom = approach(p.bloom, 0, 0.34 * dt);
      for (const deck of this.decks) {
        const old = deck.x;
        deck.x = deck.base + deck.move * Math.sin(this.world * 1.05);
        if (p.deck === deck) p.x += deck.x - old;
      }
      const mx = clamp(i.move || 0, -1, 1);
      p.crouch = !!i.down && p.ground;
      if (i.roll && !p.evade) {
        p.roll = 0.36;
        p.evade = 1.15;
        p.rollDir = Math.sign(mx) || p.face;
        p.immune = Math.max(0.39, p.immune);
        this.emit('roll');
        this.burst(p.x, p.y - 5, '#e5dbb6', 10, 90);
      }
      if (i.jump && (p.jumps < this.maxJumps || p.vy > 0)) p.buffer = 0.105;
      if (p.ground) p.grace = 0.085;
      if (p.buffer && (p.ground || p.grace || p.jumps < this.maxJumps)) {
        if (p.grace) p.jumps = 0;
        p.buffer = p.grace = 0;
        if (!p.ground) {
          p.flip = 0.42;
          this.burst(p.x, p.y, '#bdeeff', 12, 125);
        }
        p.vy = p.ground ? -800 : -730;
        p.jumps++;
        p.ground = false;
        p.deck = null;
        p.crouch = false;
        this.emit('jump');
      }
      const speed = p.crouch ? 143 : i.sprint ? 505 : 360;
      p.idle = mx || !p.ground || i.fire || p.roll ? 0 : p.idle + dt;
      p.vx = p.roll ? p.rollDir * 695 : approach(p.vx, mx * speed, dt * (p.ground ? 5500 : 2880));
      let wash = 0;
      for (const e of this.enemies) {
        const dx = p.x - e.x,
          gap = p.y - e.y;
        const radius = 125 * e.def.size;
        if (gap > 0 && gap < 365 && Math.abs(dx) < radius)
          wash += (Math.sign(dx) || e.dir) * (1 - Math.abs(dx) / radius) * (1 - gap / 365) * 265 * e.def.size;
      }
      p.wind = approach(p.wind, clamp(wash, -188, 188), dt * 850);
      if (this.belt) this.conveyorStep(d);
      const drift =
        this.eventLeft > 0 && !this.belt
          ? { 0: 128, 5: -112, 6: p.ground && !p.deck ? 187 : 0, 7: this.eventLeft > 2.8 ? 310 : -72 }[
              this.map.id
            ] || 0
          : 0;
      const travel = this.belt && p.ground && !p.deck ? this.belt.dx : 0;
      const push = ((p.wind + drift) * d + travel) * (p.crouch ? 0.18 : p.roll ? 0 : 1);
      p.x = clamp(p.x + p.vx * dt + push, 20, 1260);
      p.run += (p.vx * p.face * dt) / 24;
      const grounded = p.ground,
        old = p.y;
      p.vy += dt * (i.down ? 3950 : 1690);
      p.y += p.vy * dt;
      if (p.y < 103) {
        p.y = 103;
        p.vy = Math.max(0, p.vy);
      }
      p.ground = false;
      p.deck = null;
      if (p.vy >= 0) {
        for (const deck of this.decks)
          if (
            p.x >= deck.x - 7 &&
            p.x <= deck.x + deck.w + 7 &&
            old <= deck.y &&
            p.y >= deck.y &&
            !(i.down && old === deck.y)
          ) {
            p.y = deck.y;
            p.deck = deck;
            p.ground = true;
          }
        if (p.y >= FLOOR) {
          p.ground = true;
          p.y = FLOOR;
        }
        if (p.ground) {
          p.vy = 0;
          p.jumps = 0;
          p.flip = 0;
        }
      }
      if (grounded && !p.ground) p.jumps = Math.max(1, p.jumps);
      if (i.switch) this.cycle(i.switch);
      if (i.slot != null) this.select(i.slot);
      this.aim(i);
      if (i.reload) this.reload();
      if (p.reload) {
        p.reload = Math.max(0, p.reload - dt);
        if (!p.reload) {
          const a = p.bag[p.gun],
            add = Math.min(this.gun.mag - a.mag, this.infiniteAmmo ? Infinity : a.reserve);
          a.mag += add;
          if (!this.infiniteAmmo) a.reserve -= add;
          this.emit('switch');
        }
      }
      p.spin = approach(p.spin, i.fire && p.gun === 7 && !p.reload ? 1 : 0, dt * 1.6);
      // Six barrels per revolution. Integrate rather than multiplying time by
      // spin, so releasing the trigger coasts to a stop without a phase jump.
      if (p.spin) p.spinAngle = (p.spinAngle + (Math.PI / 3) * this.gun.rate * 1.55 * p.spin * dt) % (2 * Math.PI);
      if ((i.fire || p.burst) && !p.cool && !p.reload) this.shoot();
      if (!this.challenge && i.grenade && !p.grenadeWait && (p.grenades || this.training)) {
        if (!this.training) p.grenades--;
        p.grenadeWait = 0.7;
        const m = muzzle(p);
        this.bullet(m, Math.atan2(m.dy, m.dx), 800, {
          kind: 'grenade',
          damage: 182,
          blast: 142,
          gravity: 720,
          r: 8,
          life: 1.6,
          color: '#caff58',
        });
        this.stats.shots++;
        this.emit('grenade');
      }
    }
    bullet(pos, a, speed, info) {
      let q = {
        x: pos.x,
        y: pos.y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 5,
        gravity: 0,
        r: 4,
        blast: 0,
        enemy: false,
        hit: new Set(),
        counted: false,
        tail: [],
        ...info,
      };
      if (this.bullets.length >= 270) this.bullets.shift();
      this.bullets.push(q);
      return q;
    }
    shoot() {
      const p = this.player,
        g = this.gun,
        ammo = p.bag[p.gun];
      if (!ammo.mag) {
        p.empty = 0.3;
        p.cool = 0.18;
        this.emit('empty');
        this.reload();
        return;
      }
      ammo.mag--;
      p.cool = 1 / g.rate;
      if (g.type === 'rifle') {
        if (!p.burst) p.burst = Math.min(3, ammo.mag + 1);
        if (!--p.burst) p.cool = 0.24;
      }
      if (g.type === 'spin') p.cool /= 1 + p.spin * 0.55;
      p.hand = nextHand(p);
      const m = muzzle(p);
      p.flashOrigin = m;
      p.flash = p.flashTime = Math.min(0.075, p.cool * 0.76);
      p.recoil = p.recoilTime = Math.min(p.cool * 0.96, 0.09 + g.kick * 0.045);
      p.kick = 0;
      this.stats.usage[g.id]++;
      this.stats.shots += g.count;
      const steady = (g.type === 'belt' && p.crouch) || (g.type === 'smg' && Math.abs(p.vx) > 370);
      for (let j = 0; j < g.count; j++) {
        const off =
          g.count > 1
            ? ((j / (g.count - 1)) * 2 - 1) * g.spread
            : (this.rand() - 0.5) * 2 * (g.spread + (g.spread ? p.bloom : 0)) * (steady ? 0.21 : 1);
        this.bullet(m, p.angle + off, g.speed, {
          kind: g.type,
          mod: this.variant,
          pulse: this.variant === 2 && this.stats.usage[g.id] % 4 === 0,
          focus: this.focus,
          hand: p.hand,
          travel: 0,
          bounces: g.type === 'fish' ? 3 : g.type === 'auto' ? 1 : 0,
          damage: g.damage,
          color: g.color,
          gravity: g.gravity,
          blast: g.blast,
          life: g.life,
          r: g.type === 'vacuum' ? 23 : g.blast || ['flame', 'fish', 'burger'].includes(g.type) ? 8 : 3,
          pierce: g.type === 'rail' ? 6 : g.type === 'snipe' ? 1 : 0,
        });
      }
      if (g.id < 9)
        this.particle(
          m.base.x,
          m.base.y,
          -p.face * (55 + this.rand() * 100),
          -132,
          g.color,
          0.44,
          3,
          'brass',
        );
      p.bloom = Math.min(0.09, p.bloom + g.spread * 0.28);
      p.vx -= m.dx * g.kick * 16;
      this.emit('shot', g);
      if (!ammo.mag) {
        p.empty = 0.3;
        this.reload();
        if (!p.reload) this.alert('Reserve leer · Q / E wechseln');
      }
    }
    spawn(id, x, y) {
      const def = fleet[id],
        n = ++this.nextId,
        side = n % 2 ? 1 : -1;
      const hp = def.hp * (this.mode === 'survival' ? 1 + this.world / 210 : 1);
      const e = {
        id: n,
        def,
        x: x ?? (side === 1 ? -60 : 1340),
        y: y ?? 136 + this.rand() * 142,
        vx: side * def.speed,
        vy: 0,
        hp,
        max: hp,
        age: 0,
        phase: 1,
        wait: 1.5 + this.rand(),
        warn: 0,
        flash: 0,
        ice: 0,
        shield: 0,
        retreat: 0,
        strafe: 0,
        attack: 0,
        rotation: 0,
        tx: 160 + this.rand() * 960,
        ty: 133 + this.rand() * 138,
        turn: 2 + this.rand() * 2,
        dir: side,
        parts: [],
        marks: [],
        stagger: 0,
        confused: 0,
        sauce: 0,
        heat: 0,
        burn: 0,
        burnWait: 0,
        evade: 0,
      };
      if (def.boss) {
        const hp = [140, 175, 225, 310][id - 12];
        const labels = [
          ['Fritteuse', 'Bombenschacht'],
          ['Turbine', 'Raketenpod'],
          ['Hangar', 'Schild'],
          ['L', 'R', 'S'],
        ][id - 12];
        e.parts = labels.map((label, j) => ({
          dx: [-1, 1, 0][j] * def.size * 48,
          dy: def.size * 28,
          label,
          hp,
          max: hp,
        }));
        e.core = { dx: 0, dy: 52 };
      }
      this.enemies.push(e);
      return e;
    }
    startBoss(id) {
      this.enemies = [];
      this.bullets = [];
      this.fields = [];
      this.pending = [];
      this.hazard = null;
      this.drops = [];
      this.marked = false;
      this.eventLeft = 0;
      this.delivery = 10;
      const e = this.spawn(id, 640, 261);
      this.alert('ALARM  //  ' + e.def.name, 2.6);
      this.say(50 + id - 12, true);
      this.emit('alarm');
      this.drop('gun', this.player.x, 320);
      if (this.mode === 'campaign') this.player.energy = 100;
    }
    nextFlyby() {
      const f = this.flyby, pass = flybys[f.round++];
      f.results.push({ name: pass.name, hit: '' });
      this.alert(pass.name, 1.5);
      this.pending = pass.flights.map(([id, vx, y, delay = 0]) => ({
        id, vx, y, side: Math.sign(vx), wait: 1.6 + delay,
      }));
    }
    flybyStep(d) {
      const f = this.flyby;
      this.enemies = this.enemies.filter((e) => e.x >= -100 && e.x <= 1380);
      for (const slot of this.pending) {
        if ((slot.wait -= d) > 0) continue;
        const e = this.spawn(slot.id, slot.side > 0 ? -90 : 1370, slot.y);
        e.dir = slot.side;
        e.vx = slot.vx;
        e.ty = slot.y;
        e.flybyRound = f.round;
      }
      this.pending = this.pending.filter((slot) => slot.wait > 0);
      if (this.pending.length || this.enemies.length) return;
      if (f.round < flybys.length) this.nextFlyby();
      else if ((f.end -= d) <= 0) this.finish(f.hits === flybys.length);
    }
    scoreFlyby(e) {
      const f = this.flyby;
      if (!f || e.flybyRound !== f.round) return;
      const result = f.results[f.round - 1],
        { x } = cockpitCenter(e);
      if (result.hit || x < 0 || x > 1280) return;
      result.hit = e.def.name;
      f.hits++;
      this.float(e.x, e.y + 48, 'KANZEL ' + f.hits + ' / ' + flybys.length, '#caff58');
    }
    director(d) {
      if (this.flyby) return this.flybyStep(d);
      const m = this.map,
        p = this.player;
      this.delivery -= d;
      if (this.boss) {
        if (this.delivery <= 0) {
          this.drop('gun', 115 + this.rand() * 1050);
          this.delivery = 11;
        }
        return;
      }
      this.spawnWait -= d;
      this.eventWait -= d;
      this.eventLeft -= d;
      if (this.training) {
        if (!this.enemies.length) {
          const practice = fleet.filter((f) => !f.boss);
          this.spawn(practice[++this.wave % practice.length].id, 640, 180);
        }
        return;
      }
      if (this.marked) {
        if (m.kind === 'protect') this.ally.x = 640 + Math.sin(this.world * 0.55) * 366;
        if (m.kind === 'evac') this.ally.x = 90 + (this.progress / m.goal) * 1100;
      }
      if (this.mode === 'campaign') {
        if (this.marked || m.kind === 'survive') this.progress += d;
        if (
          m.kind === 'collect' &&
          (this.crateTime -= d) <= 0 &&
          this.drops.filter((b) => b.kind === 'supply').length < 3
        ) {
          this.drop('supply', 125 + this.rand() * 1030);
          this.crateTime = 5;
        }
      }
      const survival = this.mode === 'survival';
      const intensity = survival ? Math.floor(this.world / 24) : m.id;
      // Sparing the optional pilot must not occupy the last slot for a carrier.
      const target = this.targetType();
      const missing = () => target != null && !this.enemies.some((e) => e.def.id === target);
      const regular = Math.min(9, 3 + Math.floor(intensity / 3)) + Number(this.enemies.some((e) => e.leader));
      const cap = this.belt && missing() ? Math.min(9, Math.max(regular, this.enemies.length + 1)) : regular;
      for (const slot of this.pending) {
        slot.wait -= d;
        const limit = this.belt && slot.id !== target ? Math.min(8, cap) : cap;
        if (slot.wait <= 0 && this.enemies.length < limit) {
          const e = this.spawn(slot.id, slot.x, slot.y);
          e.dir = slot.side;
          e.vx = e.def.speed * e.dir;
          e.tx = slot.side > 0 ? 985 : 295;
          e.ty = slot.y;
          e.formation = slot.name;
          e.entry = 0.95;
        }
      }
      this.pending = this.pending.filter((slot) => slot.wait > 0);
      if (this.spawnWait <= 0 && !this.pending.length && this.enemies.length < cap) {
        const book = survival ? maps[Math.min(maps.length - 1, intensity)].orders : m.orders;
        const order = book[this.wave % book.length];
        const [shape, ...ids] = missing() ? m.orders.find(([, ...group]) => group.includes(target)) : order;
        this.formation(shape, ids.slice(0, cap - this.enemies.length));
        this.wave++;
        this.spawnWait =
          Math.max(1.12, 3.05 - intensity * 0.115 - this.world * 0.003) + this.pending.length * 0.18;
      }
      if (this.delivery <= 0) {
        this.drop(this.challenge ? 'energy' : 'gun', 115 + this.rand() * 1050);
        this.delivery = 9;
      }
      if (this.eventWait <= 0) {
        this.eventWait = 12 + (m.id % 3);
        this.hazard = { wait: 1.12, x: clamp(p.x, 55, 1225) };
        this.alert(this.belt ? 'Band beschleunigt · Dosen fallen!' : m.event + '  !', 1.45);
        this.emit('warning');
      }
      if (this.hazard && (this.hazard.wait -= d) <= 0) {
        this.eventX = this.hazard.x;
        this.eventLeft = 4;
        this.hazard = null;
        this.environment();
      }
      if (m.id === 9 && this.eventLeft > 0) {
        this.eventX = 640 + 525 * Math.sin((4 - this.eventLeft) * 1.65 - 1.55);
        if (Math.abs(p.x - this.eventX) < 76 && !p.crouch)
          for (const e of this.enemies) if (!e.warn) e.wait = Math.min(e.wait, 0.22);
      }
      if (this.talk < -5) {
        if (this.rand() < 0.42) this.quip(0, 6);
        else this.quip(41, 9);
      }
    }

    formation(name, ids) {
      const side = this.wave % 2 ? 1 : -1;
      const y = 205 + this.rand() * 44;
      ids.forEach((id, j) => {
        const [dx, dy, sign = 1] = formations[name][j];
        const dir = sign * side;
        this.pending.push({
          name,
          id,
          x: (dir > 0 ? -45 : 1325) + dir * dx,
          y: y + dy,
          side: dir,
          wait: 0.01 + j * 0.13,
        });
      });
    }
    environment() {
      const x = this.eventX;
      const hazard = (kind, x, y, a, speed, r, color, damage = 19) =>
        this.bullet({ x, y }, a, speed, { kind, enemy: true, hazard: true, damage, r, color, life: 6 });
      switch (this.map.id) {
        case 0:
          this.drop('energy', 640, 335);
          break;
        case 1:
          hazard('signal', 1300, 581, Math.PI, 445, 31, '#fa592d');
          break;
        case 2:
          hazard('weight', x, 0, Math.PI / 2, 324, 24, '#ffbc5b');
          break;
        case 3:
          hazard('wave', -25, 587, 0, 360, 29, '#88dbff');
          break;
        case 4:
          for (const e of this.enemies) {
            e.dive = 2.35;
            e.tx = x;
          }
          break;
        case 5:
          hazard('snow', 1300, 577, Math.PI, 390, 39, '#d8f6ff');
          break;
        case 6: {
          const reverse = this.belt?.direction < 0;
          for (const at of [160, 760])
            hazard('can', reverse ? 1280 - at : at, 0, reverse ? Math.PI - 1.32 : 1.32, 256, 16, '#ff7949');
          break;
        }
        case 7:
          hazard('tire', -16, 588, 0, 342, 26, '#f99b51');
          break;
        case 8:
          for (const at of [x, x < 640 ? x + 295 : x - 295])
            hazard('weight', at, 0, Math.PI / 2, 245, 30, '#ffd84c');
          break;
        case 9:
          this.drop('energy', x, 230);
          break;
        case 10:
          this.link({ x, y: 0 }, { x, y: FLOOR }, '#7bdaff');
          if (Math.abs(this.player.x - x) < 52) {
            this.hurt(24);
            if (!this.player.roll) this.player.energy = Math.max(0, this.player.energy - 16);
          }
          for (const e of this.enemies) if (Math.abs(e.x - x) < 70) e.ice = 3;
          break;
        case 11:
          for (let n = 0; n < 6; n++)
            hazard('meteor', 140 + n * 196, -n * 17, 1.7, 230 + n * 12, 11, '#ff6930', 15);
          break;
      }
    }
    fly(e, d) {
      const f = e.def,
        role = f.role,
        p = this.player;
      e.ice = Math.max(0, e.ice - d);
      e.flash = Math.max(0, e.flash - d);
      e.shield = Math.max(0, e.shield - d);
      for (const timer of [
        'confused',
        'sauce',
        'stagger',
        'heat',
        'burn',
        'burnWait',
        'entry',
        'dive',
        'evade',
      ])
        e[timer] = Math.max(0, (e[timer] || 0) - d);
      if (e.burn && !e.burnWait) {
        e.burnWait = 0.2;
        this.damage(e, 6, e.ignition);
        if (e.hp <= 0) return;
      }
      d *= e.ice ? 0.32 : e.sauce ? 0.52 : 1;
      e.age += d;
      e.rotation += d * (f.id === 7 ? 59 : 42 / f.size);
      if (e.flybyRound) {
        e.x += e.vx * d;
        e.y = e.ty + 14 * Math.sin(e.age * 1.8);
        e.vy = 25.2 * Math.cos(e.age * 1.8);
        return;
      }
      e.turn -= d;
      e.retreat -= d;
      e.strafe -= d;
      const phase = 1 + Number(e.hp <= (e.max * 2) / 3) + Number(e.hp <= e.max / 3);
      if (f.boss && phase > e.phase) {
        e.phase = phase;
        e.warn = 0;
        e.wait = 0.75;
        this.cinema = Math.max(this.cinema, 0.36);
        this.emit('alarm');
        this.alert('Phase ' + phase + ' · ' + bosses[f.id - 12][1][phase - 1]);
        this.drop(phase === 2 ? 'shield' : 'gun', p.x, 290);
        p.grenades += 2;
      }
      const a = e.age + e.id,
        speed = f.speed * (1 + (e.phase - 1) * 0.17);
      if (e.turn < 0 || Math.abs(e.x - e.tx) < 25) {
        e.tx = e.x > 640 ? 130 + this.rand() * 280 : 870 + this.rand() * 260;
        e.ty = 137 + this.rand() * 132;
        e.turn = 2.6 + this.rand() * 2.1;
      }
      let tx = e.tx,
        ty = e.ty + 24 * Math.sin(a * 2.3);
      switch (role) {
        case 'scout':
          tx = 640 + 395 * Math.sin(a * 0.61);
          ty = 202 + 77 * Math.cos(a * 1.45);
          break;
        case 'dash':
          ty = 245 + 105 * Math.sin(a * 2.7);
          if (e.warn) tx = p.x;
          break;
        case 'armor':
          tx = clamp(p.x - e.dir * 200, 175, 1105);
          ty = 226 + 34 * Math.sin(a);
          break;
        case 'lift':
          ty = 251 + 88 * Math.sin(a * 0.73);
          if (e.warn) tx = e.x;
          break;
        case 'bomb':
          ty = 155 + 46 * Math.sin(a);
          tx = p.x + e.dir * 156;
          break;
        case 'rocket':
          tx = 640 + 430 * Math.cos(a * 0.42);
          ty = 158 + 31 * Math.sin(3 * a);
          break;
        case 'carrier':
          ty = 150 + 42 * Math.cos(a * 0.85);
          if (e.wait < 1) tx = e.x;
          break;
        case 'medic':
          tx = 640 + 410 * Math.sin(a * 0.42);
          ty = 185 + 37 * Math.cos(a);
          break;
        case 'elite':
          ty += Math.sin(a * 4) * 64;
          break;
        case 'volt':
          tx = 640 + 360 * Math.sin(a);
          ty = 235 + 92 * Math.cos(a * 2);
          break;
        case 'food':
          ty = 206 + 76 * Math.cos(a * 1.42);
          break;
        case 'hq':
          tx = 640 + 260 * Math.cos(a * 0.35);
          ty = 169 + 23 * Math.sin(a);
          break;
        case 'drone':
          tx = p.x + Math.cos(a * 2) * 225;
          ty = 300 + 82 * Math.sin(a * 3);
          break;
        case 'repair': {
          e.patient = this.patient(e);
          tx = (e.patient?.x ?? 640) + 105 * Math.sin(a * 2);
          ty = (e.patient?.y ?? 270) - 60 + 34 * Math.cos(a * 3);
          break;
        }
        case 'proto':
          if (!e.evade) {
            e.evade = 0.46 + this.rand() * 0.91;
            e.tx = 120 + this.rand() * 1040;
            e.ty = 120 + this.rand() * 240;
            e.vy = (this.rand() - 0.5) * 530;
          }
          tx = e.tx;
          ty = e.ty;
          break;
        case 'burger':
          ty = phase === 3 && e.strafe > 0 ? 390 : 251 + 54 * Math.sin(a * 1.66);
          break;
        case 'rage':
          ty = 253 + Math.sin(a * 4) * 44;
          if (phase === 2) ty += Math.max(0, Math.sin(a * 3)) * (e.parts[0].hp > 0 ? 161 : 65);
          break;
        case 'corp':
          tx = 640 + 395 * Math.sin(a * 0.61);
          ty = 276 + 51 * Math.cos(a * 1.45);
          break;
        case 'mother':
          tx = 640 + 365 * Math.sin(a * 0.48);
          ty = 254 + 33 * Math.cos(a);
          break;
      }
      if (f.boss) {
        e.core.dx = Math.sin(e.age * (1.6 + phase * 0.42)) * 27 * f.size;
        e.core.dy = f.size * (e.parts[2]?.hp > 0 ? 21 : 30) + Math.cos(e.age * 3) * 8;
        for (const [j, part] of e.parts.entries()) {
          part.dy = f.size * 28 + Math.sin(a * 2.8 + j * 2) * 10;
          if (j < 2) part.dx = (j ? 1 : -1) * (f.size * 48 + Math.sin(a * 2) * 13);
        }
        if (role === 'mother' && phase === 2)
          for (const q of this.bullets) if (!q.enemy) q.vx += (e.x - q.x) * d * 1.3;
      }
      if (e.dive) {
        ty = 404;
        tx = this.eventX;
      }
      if (e.entry) {
        tx = e.tx;
        ty = e.ty;
      }
      if (e.stagger) {
        ty += 70;
        tx = e.x + e.vx * 0.1;
      }
      if (e.retreat > 0) {
        tx = e.x < 640 ? 90 : 1190;
        ty = 112;
      }
      if (e.strafe > 0) tx = e.dir === 1 ? 1220 : 60;
      const vmax = speed * (e.strafe > 0 ? 2.15 : 1) * (role === 'rage' && e.parts[0].hp <= 0 ? 0.63 : 1);
      e.vx = approach(e.vx, clamp((tx - e.x) * 1.7, -vmax, vmax), d * speed * 3);
      e.vy = approach(e.vy, clamp((ty - e.y) * 2.8, -speed, speed), d * speed * 4);
      e.x += e.vx * d;
      e.y = clamp(
        e.y + e.vy * d + (e.hp < e.max * 0.3 ? Math.sin(a * 19) * d * 85 : 0),
        f.boss ? 215 : 111,
        425,
      );
      if (Math.abs(e.vx) > 12) e.dir = Math.sign(e.vx);
      if (e.y > 300 && this.rand() < d * 9)
        this.particle(
          e.x + this.rand() * 96 - 48,
          FLOOR - 12,
          (this.rand() - 0.5) * 245,
          -54,
          '#fae2b6',
          0.44,
          14,
          'smoke',
        );
      if (e.hp < e.max * 0.55 && this.rand() < d * 12)
        this.particle(e.x, e.y - 14, 45, -65, '#393d3f', 0.75, 11, 'smoke');
      if (this.training) return;
      if (e.stagger && (role === 'repair' || role === 'medic')) return;
      if (e.warn > 0) {
        e.warn -= d;
        if (e.warn <= 0) {
          this.attack(e);
          e.wait = f.delay * (1 - (e.phase - 1) * 0.15) * (0.84 + this.rand() * 0.34);
        }
      } else if ((e.wait -= d) <= 0 && e.x > 20 && e.x < 1260) {
        e.warn = f.boss ? 0.76 : 0.57;
        e.target = this.marked && (e.attack + e.id) % 2 === 0 ? { ...this.ally } : pivot(p);
      }
    }
    patient(e) {
      return this.enemies
        .filter((o) => o !== e && o.hp > 0 && o.hp < o.max && !o.def.boss)
        .sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    }
    attack(e) {
      const f = e.def,
        phase = e.phase,
        r = f.role,
        decoy = e.confused && !f.boss && this.enemies.find((o) => o !== e && o.hp > 0),
        t = decoy || e.target || pivot(this.player);
      const fire = (n = 1, spread = 0.16, speed = 315, kind = 'round', origin = e) => {
        if (origin === e && e.def.pilot) {
          const turret = { x: e.x + e.def.size * e.dir * 34, y: e.y + e.def.size * 18 };
          const aim = Math.atan2(t.y - turret.y, t.x - turret.x);
          origin = {
            x: turret.x + Math.cos(aim) * e.def.size * 24,
            y: turret.y + Math.sin(aim) * e.def.size * 24,
          };
        }
        const a = Math.atan2(t.y - origin.y, t.x - origin.x);
        for (let j = 0; j < n; j++)
          this.bullet(origin, a + (j - (n - 1) / 2) * spread, speed, {
            kind,
            enemy: !decoy,
            counted: !!decoy,
            source: decoy ? e.id : null,
            r: kind === 'round' ? 5 : 9,
            color: kind === 'zap' ? '#73cfff' : kind === 'pink' ? '#ff5098' : '#ff723d',
            damage: kind === 'round' ? 9 : kind === 'zap' ? 13 : 16,
            gravity: kind === 'bomb' ? 320 : 0,
            life: 5,
          });
      };
      const support = (id, n = 1) => {
        if (decoy) return;
        const limit = this.belt ? 8 : 9;
        for (let j = 0; j < n && this.enemies.length < limit; j++) this.spawn(id, e.x + j * 40, e.y + 48);
      };
      e.attack++;
      this.emit('enemy', f.id);
      if (decoy && ['medic', 'repair', 'hq'].includes(r)) {
        fire(2, 0.07, 480, 'zap');
        return;
      }
      switch (r) {
        case 'scout':
          fire();
          break;
        case 'dash':
          e.strafe = 1;
          fire(2, 0.13, 402);
          break;
        case 'armor':
          fire(3, 0.18, 272, 'shell');
          break;
        case 'lift':
          support(0);
          fire();
          break;
        case 'bomb':
          fire(3, 0.27, 197, 'bomb');
          break;
        case 'rocket':
          fire(2, 0.32, 236, 'rocket');
          break;
        case 'carrier':
          support(16, 2);
          fire();
          break;
        case 'repair': {
          const patient = this.patient(e);
          if (patient && dist(patient, e) < 330) {
            this.link(e, patient, '#77ffaf');
            patient.hp = Math.min(patient.max, patient.hp + 38);
            patient.ice = patient.burn = 0;
          } else fire(2, 0.29, 250, 'zap');
          break;
        }
        case 'proto':
          e.strafe = 0.46;
          if (this.rand() < 0.5) fire(3, 0.33, 290, 'rocket');
          else fire(5, 0.17, 365, 'pink');
          break;
        case 'medic': {
          const friend = this.enemies.find((o) => o !== e && o.hp < o.max && o.hp > 0);
          if (friend) {
            friend.hp = Math.min(friend.max, friend.hp + 55);
            this.link(e, friend, '#79ff98');
          } else fire();
          break;
        }
        case 'elite':
          e.strafe = 0.68;
          fire(4, 0.15, 423);
          break;
        case 'volt':
          fire(3, 0.24, 386, 'zap');
          break;
        case 'food':
          fire(2, 0.24, 259, 'can');
          break;
        case 'hq':
          for (const other of this.enemies) if (other !== e) other.shield = 1.5;
          fire(4);
          break;
        case 'burger':
          if (phase === 1) fire(e.parts[0].hp > 0 ? 5 : 2, 0.125, 310);
          if (phase === 2) fire(e.parts[1].hp > 0 ? 5 : 1, 0.24, 245, 'bomb');
          if (phase === 3) {
            e.strafe = 1.35;
            fire(3 + e.parts.filter((part) => part.hp > 0).length * 2, 0.16, 351, 'burger');
          }
          break;
        case 'rage':
          if (phase === 1) fire(4, 0.2, 370, 'pink');
          if (phase === 2) {
            e.strafe = 0.8;
            fire(6, 0.15, 390, 'pink');
          }
          if (phase === 3) {
            e.strafe = 1;
            if (e.parts[1].hp > 0) fire(3, 0.44, 285, 'rocket');
            fire(3, 0.12, 416, 'pink');
          }
          break;
        case 'corp':
          if (phase === 1) {
            if (e.parts[0].hp > 0) support(16, 2);
            fire(2);
          }
          if (phase === 2) {
            if (e.parts[1].hp > 0) e.shield = 1.25;
            if (e.parts[0].hp > 0) support(16);
            fire(3, 0.32, 321, 'zap');
          }
          if (phase === 3) {
            if (e.parts[0].hp > 0) support(16);
            fire(7, 0.21, 333, 'shell');
          }
          break;
        case 'mother':
          for (const part of e.parts)
            if (part.hp > 0 && part.label !== 'S')
              fire(2, 0.12, 315, 'shell', { x: e.x + part.dx, y: e.y + part.dy });
          if (phase === 1) fire(3, 0.22, 305);
          if (phase === 2) fire(6, 0.21, 352, 'zap');
          if (phase === 3) {
            fire(8, 0.18, 310, 'can');
            fire(2, 0.43, 220, 'rocket');
          }
          break;
        case 'drone':
          fire(1, 0, 380);
          break;
      }
    }
    projectiles(worldStep) {
      const p = this.player;
      for (const q of this.bullets) {
        if (this.delay || this.over) break;
        const snipe = !q.enemy && q.kind === 'snipe';
        let d = q.enemy ? worldStep : worldStep / Math.max(this.scale, 0.35);
        if (snipe) d = Math.min(d, q.life);
        if (q.kind === 'burger' && !q.enemy && q.travel != null) {
          const speed = Math.hypot(q.vx, q.vy);
          q.travel += speed * d;
          const ratio = Math.min(1710, speed + 1850 * d) / speed;
          q.vx *= ratio;
          q.vy *= ratio;
          q.r = 8 + Math.min(11, q.travel / 30);
          if (q.travel >= 240 && !q.charged) {
            q.charged = true;
            q.pierce = 2;
            q.damage *= 2;
          }
        }
        if (q.kind === 'vacuum') {
          q.r = Math.min(62, q.r + d * 123);
          for (const other of this.bullets)
            if (other.enemy && !other.hazard && other.life > 0 && dist(other, q) < q.r + other.r + 14) {
              other.enemy = false;
              other.counted = true;
              other.near = false;
              other.damage *= 3;
              other.color = '#88ffe5';
              other.vx = q.vx * 0.92;
              other.vy = q.vy * 0.92;
              other.tail.length = 0;
              this.stats.reflected++;
              this.score += 80;
              this.burst(other.x, other.y, other.color, 7, 122);
            }
        }
        const from = { x: q.x, y: q.y };
        q.life -= d;
        if (q.kind === 'seeker' || (q.enemy && q.kind === 'rocket' && q.life > 3.8)) {
          const target = q.enemy
            ? pivot(p)
            : this.enemies.filter((e) => e.hp > 0).sort((a, b) => dist(a, q) - dist(b, q))[0];
          if (target) {
            const speed = Math.hypot(q.vx, q.vy),
              a = Math.atan2(target.y - q.y, target.x - q.x),
              b = Math.atan2(q.vy, q.vx),
              turn = d * (q.enemy ? 0.95 : 6);
            const next = b + clamp(Math.atan2(Math.sin(a - b), Math.cos(a - b)), -turn, turn);
            q.vx = Math.cos(next) * speed;
            q.vy = Math.sin(next) * speed;
          }
        }
        if (!q.tail.length || dist(q, q.tail[q.tail.length - 1]) > 6) q.tail.push(from);
        if (q.tail.length > (this.scale < 1 ? 18 : 6)) q.tail.shift();
        q.vy += q.gravity * d;
        q.x += q.vx * d;
        q.y += q.vy * d;
        if (
          q.bounces > 0 &&
          (q.y >= FLOOR - q.r || (q.kind === 'fish' && (q.x < 0 || q.x > 1280 || q.y < 0)))
        ) {
          if (q.x < 0 || q.x > 1280) q.vx *= -1;
          if (q.y >= FLOOR - q.r || q.y < 0) q.vy *= -1;
          q.x = clamp(q.x, 0, 1280);
          q.y = clamp(q.y, 0, FLOOR - q.r - 1);
          q.bounces--;
          this.burst(q.x, q.y, q.color, 4, 83);
        }
        const hits = [];
        const test = (obj, x, y, w, h, part = null) => {
          const t = contact(from, q, x, y, w, h, q.r);
          if (t !== Infinity) hits.push({ obj, t, part });
        };
        for (const b of this.boxes) if (b.hp > 0) test(b, b.x, b.y - b.h / 2, b.w, b.h);
        if (q.y >= FLOOR) test(null, 640, FLOOR + 60, 1480, 120);
        if (q.enemy) {
          const h = p.crouch || p.roll ? 36 : 66;
          if (!p.immune) test(p, p.x, p.y - h / 2, 36, h);
          if (this.marked) test(this.ally, this.ally.x, this.ally.y, 85, 47);
          if (!q.near && Math.hypot(q.x - p.x, q.y - (p.y - h / 2)) < 68) q.near = true;
        } else {
          const stop = snipe ? Math.min(...hits.map((hit) => hit.t)) : Infinity;
          for (const e of this.enemies) {
            if (e.hp <= 0 || q.hit.has(e.id) || q.source === e.id) continue;
            if (e.core) test(e, e.x + e.core.dx, e.y + e.core.dy, 35, 32, e.core);
            for (const part of e.parts) if (part.hp > 0) test(e, e.x + part.dx, e.y + part.dy, 50, 42, part);
            if (snipe && e.def.id < 16) {
              const hit = snipePassage(q, from, e, stop);
              if (hit) hits.push(hit);
            } else test(e, e.x, e.y, 98 * e.def.size, 51 * e.def.size);
          }
        }
        const end = { x: q.x, y: q.y };
        hits.sort((a, b) => a.t - b.t || (a.entered ?? a.t) - (b.entered ?? b.t));
        for (const { obj, t, part, cockpit } of hits) {
          if (obj?.def && q.hit.has(obj.id)) continue;
          q.x = from.x + (end.x - from.x) * t;
          q.y = from.y + (end.y - from.y) * t;
          if (obj === p) {
            q.near = false;
            this.hurt(q.damage);
            if (q.kind === 'zap') p.energy = Math.max(0, p.energy - 16);
          } else if (obj === this.ally) obj.hp -= q.damage;
          else if (obj?.def) {
            // Other weapons keep their centre-line focus rule (including Zeitfenster).
            const precise = obj.def.boss
              ? part === obj.core
              : snipe
                ? cockpit
                : Math.abs((obj.x - q.x) * q.vy - (obj.y - q.y) * q.vx) <
                  12 * obj.def.size * Math.max(1, Math.hypot(q.vx, q.vy));
            let amount = q.damage;
            if (precise && snipe) amount *= 2;
            if (cockpit && this.flyby) this.scoreFlyby(obj);
            if (cockpit && !q.focus && !this.flyby) this.float(q.x, q.y - 24, 'KANZEL ×2', '#8fffff');
            if (precise && (q.focus || cockpit) && !q.precisionSound) {
              q.precisionSound = true;
              this.emit('precision');
            }
            if (precise && q.focus && !q.precise) {
              q.precise = true;
              this.stats.precision++;
              this.score += 125;
              this.float(q.x, q.y, cockpit ? 'KANZEL ×2 · +125' : 'FOKUS +125', '#8fffff');
            }
            if (q.kind === 'laser') {
              amount *= 1 + obj.heat;
              obj.heat = Math.min(1, obj.heat + 0.29);
            }
            this.damage(obj, amount, q, part);
            if (snipe) {
              // Preserve the actual approach briefly, even on the final impact
              // when the round disappears between two display frames.
              this.fx.push({
                type: 'trace', x: q.x, y: q.y, vx: 0, vy: 0, life: 0.13, max: 0.13,
                points: q.tail.flatMap((p) => [p.x, p.y]).concat(q.x, q.y),
                color: precise ? '#8fffff' : guns[8].color,
              });
            }
            q.passing?.delete(obj.id);
            q.hit.add(obj.id);
            if (q.kind === 'fish' && q.bounces > 0) {
              const next = this.enemies
                .filter((e) => e.hp > 0 && !q.hit.has(e.id))
                .sort((a, b) => dist(a, q) - dist(b, q))[0];
              if (next) {
                const a = Math.atan2(next.y - q.y, next.x - q.x);
                q.vx = Math.cos(a) * 920;
                q.vy = Math.sin(a) * 920;
                q.bounces--;
                this.emit('bounce');
                break;
              }
            }
            if (q.kind === 'arc') {
              let source = obj;
              for (let k = 0; k < 2; k++) {
                const next = this.enemies
                  .filter((e) => !q.hit.has(e.id) && e.hp > 0 && dist(source, e) < 370)
                  .sort((a, b) => dist(source, a) - dist(source, b))[0];
                if (!next) break;
                this.link(source, next, q.color);
                this.damage(next, q.damage * 0.76, q);
                q.hit.add(next.id);
                source = next;
              }
            }
            if (q.pierce > 0) {
              q.pierce--;
              q.x = end.x;
              q.y = end.y;
              continue;
            }
          } else if (obj) {
            this.breakCover(obj, q.damage);
          }
          this.burst(q.x, q.y, q.color, q.enemy ? 4 : 8, 110);
          q.life = 0;
          break;
        }
        if (q.near && !q.grazed && (q.life <= 0 || dist(q, pivot(p)) > 76)) {
          p.energy = Math.min(100, p.energy + 7);
          q.grazed = true;
          this.stats.grazes++;
          if (this.focus || p.roll) {
            this.score += 90;
            this.float(p.x, p.y - 85, 'KNAPP +90', '#80f7ff');
          }
          this.say(31);
        }
        if (q.life <= 0 && q.blast) this.explode(q);
        if (q.x < -140 || q.x > 1420 || q.y < -200 || q.y > 725) q.life = 0;
      }
      this.bullets = this.bullets.filter((q) => q.life > 0);
      const d = worldStep;
      for (const zone of this.fields) {
        zone.life -= d;
        zone.tick -= d;
        for (const e of this.enemies)
          if (e.hp > 0 && dist(e, zone) < 205) {
            e.x += (zone.x - e.x) * d * 2;
            e.y += (zone.y - e.y) * d * 2;
            if (zone.tick <= 0) this.damage(e, 19, zone.q);
          }
        if (zone.tick <= 0) zone.tick = 0.14;
      }
      this.fields = this.fields.filter((z) => z.life > 0);
    }
    breakCover(box, amount) {
      if (box.hp <= 0) return;
      box.hp -= amount;
      if (box.hp > 0) return;
      this.burst(box.x, box.y - 30, '#dcaf76', 22, 210);
      this.drop('energy', box.x, FLOOR - 40);
      for (let j = 0; j < 5; j++)
        this.particle(
          box.x,
          FLOOR - 42,
          (j - 2) * 70,
          -140 - this.rand() * 155,
          this.map.color,
          0.79,
          7,
          'scrap',
        );
    }
    float(x, y, text, color) {
      this.fx.push({
        type: 'text',
        x: clamp(x, 76, 1204),
        y,
        vy: -61,
        vx: 0,
        text,
        color,
        life: 0.68,
        max: 0.68,
      });
    }
    explode(q) {
      this.boom(q.x, q.y, q.blast * 0.7, q.color);
      if (q.kind === 'vortex') this.fields.push({ x: q.x, y: q.y, life: 1.75, tick: 0, q });
      for (const e of this.enemies)
        if (e.hp > 0 && !q.hit.has(e.id) && dist(e, q) < q.blast + 30 * e.def.size)
          this.damage(e, q.damage * 0.82, q);
      for (const b of this.boxes) if (dist(b, q) < q.blast) this.breakCover(b, q.damage);
    }
    damage(e, amount, q, part = null) {
      if (e.hp <= 0 || this.delay || this.over) return;
      const core = !!part && part === e.core;
      if (core) {
        part = null;
        amount *= 1.85;
        if (!e.flash) this.float(e.x + e.core.dx, e.y + e.core.dy, 'KERN ×1.85', '#8dffed');
      }
      if (e.shield > 0 && !part && !core) amount *= 0.2;
      if (e.parts[2]?.hp > 0 && !part && !core) amount *= 0.42;
      if (part) {
        part.hp -= amount;
        if (part.hp <= 0) {
          this.boom(e.x + part.dx, e.y + part.dy, 52);
          this.stats.modules++;
          if (part.label === 'Schild') e.shield = 0;
          this.alert('Modul zerstört · ' + part.label);
          this.cinema = 0.27;
          amount += 155;
        }
      }
      const p = this.player;
      if (!q.counted) {
        this.stats.hits++;
        q.counted = true;
        const twin = q.kind === 'twin' && q.hand === -1;
        if (!this.focus) p.energy = Math.min(100, p.energy + 1.35 + (q.mod === 1 ? 2.4 : 0) + (twin ? 4 : 0));
      }
      if (q.kind === 'flame') {
        e.burn = 1.24;
        e.ignition = { kind: 'burn', counted: true };
      }
      if (q.kind === 'can') e.sauce = 2.15;
      if (q.kind === 'mint' && !e.def.boss) e.confused = 3;
      if (q.kind === 'vacuum') {
        e.vx += (q.vx * 0.23) / e.def.size;
        e.vy += (q.vy * 0.18) / e.def.size;
      }
      if (q.pulse) e.ice = Math.max(e.ice, 0.85);
      if (
        e.def.role === 'armor' &&
        e.hp > e.max * 0.6 &&
        ['ball', 'twin', 'smg', 'belt', 'spin'].includes(q.kind)
      )
        amount *= 0.68;
      this.stats.damage += Math.min(amount, e.hp);
      p.hit = 0.115;
      const before = e.hp / e.max;
      e.hp -= amount;
      if (!e.flash && q.kind !== 'burn') {
        this.emit('impact', e.def.id);
        this.reaction(e);
      }
      e.flash = 0.072;
      for (const threshold of [0.65, 0.33])
        if (before > threshold && e.hp <= e.max * threshold)
          this.particle(e.x - e.dir * 32, e.y, -e.dir * 170, -125, e.def.color, 1.5, e.def.size * 9, 'scrap');
      if (q.kind === 'ice') e.ice = 2.3;
      if (e.marks.length < 9) e.marks.push([this.rand() * 65 - 32, this.rand() * 27 - 13]);
      if (e.hp <= 0) {
        if (e.leader && this.belt) {
          this.belt.pending = this.map.conveyor.warning;
          this.emit('warning');
        }
        this.stats.kills++;
        this.combo++;
        this.chain = 5;
        this.stats.combo = Math.max(this.combo, this.stats.combo);
        this.score += Math.round(e.def.hp * 2) * Math.min(this.combo, 8);
        if (!this.focus) p.energy = Math.min(100, p.energy + 11);
        p.cheer = 0.42;
        if (e.def.boss || this.combo % 4 === 0 || q.precise || (q.kind === 'fish' && q.hit?.size)) {
          p.gloat = 0.85;
          this.cinema = e.def.boss ? 0.65 : 0.24;
        }
        this.float(e.x, e.y - 40, '+' + Math.round(e.def.hp * 2) * Math.min(this.combo, 8), '#ffdf71');
        this.boom(e.x, e.y, e.def.size * 52);
        this.fx.push({
          type: 'wreck',
          x: e.x,
          y: e.y,
          vx: e.def.id === 13 ? e.dir * 265 : e.vx * 0.42,
          vy: e.def.id === 12 ? -119 : 65,
          life: 1.62,
          max: 1.62,
          e,
        });
        if (e.def.boss) {
          this.victory(e);
          return;
        }
        if (this.mode === 'campaign' && (this.map.kind === 'kill' || this.targetType() === e.def.id))
          this.progress = Math.min(this.map.goal, this.progress + 1);
        if (!this.training && !this.challenge && e.def.id !== 16)
          this.drop(
            this.stats.kills % 3 === 0 ? 'shield' : this.stats.kills % 2 ? 'gun' : 'energy',
            e.x,
            e.y,
          );
        if (this.combo >= 3) this.quip(20, 6);
        else this.quip(12, 8);
      } else if (e.hp < e.max * 0.32 && !e.fled && !e.def.boss) {
        e.fled = true;
        e.retreat = 1.7;
      }
    }
    reaction(e) {
      // Airframes react mechanically to hits. Frequent fire cannot retrigger
      // a dodge until the flash has cleared.
      switch (e.def.role) {
        case 'scout':
          e.vy -= 85;
          break;
        case 'dash':
          e.strafe = 0.42;
          break;
        case 'armor':
          this.burst(e.x, e.y + 12, '#ffd979', 8, 180);
          break;
        case 'lift':
          e.vy += 87;
          break;
        case 'bomb':
          e.ty = 120;
          e.turn = 0;
          break;
        case 'rocket':
          e.vx *= 0.56;
          break;
        case 'carrier':
          e.stagger = 0.19;
          break;
        case 'medic':
          e.stagger = 0.17;
          e.vy -= 40;
          break;
        case 'elite':
          e.vy = e.y > 215 ? -175 : 175;
          break;
        case 'volt':
          this.link(e, { x: e.x - 44, y: e.y - 36 }, '#a9edff');
          break;
        case 'food':
          e.vx += e.dir * 67;
          break;
        case 'hq':
          e.shield = 0;
          break;
        case 'drone':
          e.vx *= -0.7;
          break;
        case 'repair':
          e.stagger = 0.29;
          e.vy += 120;
          break;
        case 'proto':
          e.evade = 0;
          break;
        case 'burger':
          e.vy += 26;
          break;
        case 'rage':
          e.strafe = 0.16;
          break;
        case 'corp':
          e.vx *= 0.84;
          break;
        case 'mother':
          this.burst(e.x, e.y + 36, '#ff9c54', 5, 96);
          break;
      }
    }
    hurt(damage) {
      const p = this.player;
      if (p.immune || this.training || this.over) return;
      const lost = Math.min(damage, p.shield);
      p.shield -= lost;
      p.hp -= damage - lost;
      p.immune = 0.55;
      p.shock = 0.22;
      this.emit('hurt');
      this.quip(31, 5);
      if (p.hp <= 0) {
        this.stats.deaths++;
        if (--p.lives <= 0) {
          p.hp = 0;
          this.finish(false, 'Keine Leben mehr');
          return;
        }
        Object.assign(p, {
          x: 563,
          y: FLOOR,
          hp: 100,
          shield: 20,
          immune: 2.5,
          vy: 0,
          vx: 0,
          deck: null,
          ground: true,
          jumps: 0,
          roll: 0,
          wind: 0,
          grenades: this.challenge ? 0 : Math.max(2, p.grenades),
        });
        this.alert('Verstärkung · ' + p.lives + ' Leben');
      }
    }
    drop(kind, x, y = -22) {
      if (this.challenge && kind === 'gun') return;
      const level =
        this.mode === 'rush'
          ? 3 + this.stage * 3
          : this.mode === 'survival'
            ? Math.floor(this.world / 18)
            : this.map.id;
      const options = guns.filter((g) => g.id && g.level <= Math.max(this.unlocked, level));
      const gun = options[Math.floor(this.rand() * options.length)].id;
      this.drops.push({
        x: clamp(x, 40, 1240),
        y,
        kind,
        gun,
        life: kind === 'supply' ? Infinity : 16,
        ground: false,
      });
    }
    pickups(d) {
      const p = this.player;
      for (const b of this.drops) {
        b.life -= d;
        if (!b.ground) {
          const old = b.y;
          b.y += d * 123;
          for (const deck of this.decks)
            if (b.x > deck.x && b.x < deck.x + deck.w && old <= deck.y - 17 && b.y >= deck.y - 17) {
              b.y = deck.y - 17;
              b.ground = true;
              b.deck = deck;
              b.dx = b.x - deck.x;
            }
          if (b.y >= FLOOR - 17) {
            b.y = FLOOR - 17;
            b.ground = true;
          }
        } else if (b.deck) b.x = b.deck.x + b.dx;
        else if (this.belt) b.x = clamp(b.x + this.belt.dx, 24, 1256);
        if (Math.abs(p.x - b.x) < 44 && b.y > p.y - 95 && b.y < p.y + 18) {
          b.life = 0;
          this.emit('pickup');
          this.quip(36, 5);
          if (b.kind === 'gun') {
            this.equip(b.gun);
            this.alert(this.gun.name);
          }
          if (b.kind === 'supply') {
            this.progress++;
            this.alert('Versorgung geborgen');
          }
          if (b.kind === 'shield') {
            p.shield = Math.min(100, p.shield + 45);
            p.grenades += 2;
            this.alert('Schutzschild + Granaten');
          }
          if (b.kind === 'energy') {
            p.energy = Math.min(100, p.energy + 37);
            p.hp = Math.min(100, p.hp + 24);
            this.alert('Energie + Gesundheit');
          }
          this.score += 75;
        }
      }
      this.drops = this.drops.filter((b) => b.life > 0);
    }
    particle(x, y, vx, vy, color, life, r, type = 'spark') {
      if (this.fx.length < 480) this.fx.push({ type, x, y, vx, vy, color, life, max: life, r });
    }
    burst(x, y, color, n, speed) {
      for (let j = 0; j < n; j++) {
        const a = this.rand() * 6.283,
          v = speed * (0.2 + this.rand());
        this.particle(
          x,
          y,
          Math.cos(a) * v,
          Math.sin(a) * v,
          color,
          0.14 + this.rand() * 0.36,
          1 + this.rand() * 3,
        );
      }
    }
    boom(x, y, size, color = '#ff9534') {
      this.emit('boom', size);
      this.burst(x, y, color, 24, 295);
      this.particle(x, y, 0, 0, color, 0.38, size, 'ring');
      for (let k = 0; k < 9; k++)
        this.particle(
          x + (this.rand() - 0.5) * size,
          y + (this.rand() - 0.5) * size,
          0,
          -65,
          '#383331',
          0.63 + this.rand() * 0.46,
          size * 0.34,
          'smoke',
        );
    }
    link(a, b, color) {
      this.fx.push({
        type: 'link',
        x: a.x,
        y: a.y,
        x2: b.x,
        y2: b.y,
        color,
        life: 0.21,
        max: 0.21,
        vx: 0,
        vy: 0,
      });
    }
    effects(d) {
      for (const f of this.fx) {
        f.life -= d;
        f.x += f.vx * d;
        f.y += f.vy * d;
        if (['spark', 'wreck', 'scrap', 'brass'].includes(f.type)) f.vy += d * 650;
        if (f.type === 'wreck' && f.e.def.id === 14) f.x += Math.sin(f.life * 19) * 160 * d;
        if (f.type === 'wreck' && f.e.def.id === 15 && this.rand() < d * 10)
          this.burst(f.x + Math.sin(f.life * 35) * 95, f.y, '#ff713e', 9, 165);
        if (f.type === 'wreck' && !f.burn && f.y >= FLOOR - 14) {
          f.life = 0;
          f.burn = true;
          this.boom(f.x, f.y, 37 * f.e.def.size);
        }
      }
      this.fx = this.fx.filter((f) => f.life > 0);
    }
    victory(e) {
      this.delay = e ? 2 : 1.35;
      this.pending = [];
      this.hazard = null;
      this.fields = [];
      if (e) this.enemies = [];
      this.bullets = [];
      this.say(54 + (this.map.id % 6), true);
      this.alert(e ? e.def.name + ' · ausgeschaltet' : 'Ziel erreicht');
      if (e)
        for (let j = 0; j < 7; j++)
          this.particle(
            e.x,
            e.y,
            Math.cos(j * 3) * 250,
            -this.rand() * 210,
            e.def.color,
            1.6,
            12 + e.def.id,
            'debris',
          );
    }
    finish(win, reason = '') {
      if (this.over) return;
      this.over = true;
      this.win = win;
      this.reason = reason;
      if (win && this.mode === 'campaign' && this.bonus) this.score += 2500;
      this.emit('finish', win);
    }
    report() {
      const s = this.stats,
        accuracy = Math.round((100 * s.hits) / Math.max(1, s.shots));
      const rank =
        (this.win ? 1 : 0) +
        (accuracy >= 42 ? 1 : 0) +
        (s.combo >= 4 ? 1 : 0) +
        (!s.deaths && this.win ? 1 : 0);
      const medal =
        this.win && this.mode === 'campaign'
          ? 1 + Number(this.bonus) + Number(!s.deaths && accuracy >= 42)
          : 0;
      return {
        accuracy,
        medal,
        singleLife: !!(this.win && this.mode === 'campaign' && !s.deaths && !this.fromCheckpoint),
        rank: 'DCBAS'[rank],
        favorite: guns[s.usage.indexOf(Math.max(...s.usage))].name,
      };
    }
  }
  const api = {
    HeliGame, pivot, grip, offHand, nextHand, aimAngle, muzzle, contact, FLOOR, clamp,
    airframes, pilot, frameWidth, heliPose, cockpitCenter,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.HeliSim = api;
})(globalThis);

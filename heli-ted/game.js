/* Pure simulation. The browser and the regression tests use the same fixed steps. */
(function (root) {
  'use strict';
  const { guns, fleet, maps, lines, bosses } =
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
  function muzzle(p) {
    const base = grip(p),
      dx = Math.cos(p.angle),
      dy = Math.sin(p.angle),
      reach = guns[p.gun].length;
    return { x: base.x + dx * reach, y: base.y + dy * reach, dx, dy, base };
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
  class HeliGame {
    constructor({
      level = 0,
      mode = 'campaign',
      unlocked = 0,
      weapon = 0,
      checkpoint = null,
      emit = () => {},
      rand = Math.random,
    } = {}) {
      this.mode = mode;
      this.map = maps[level];
      this.unlocked = unlocked;
      this.emit = emit;
      this.rand = rand;
      this.world = 0;
      this.real = 0;
      this.scale = 1;
      this.timeLock = false;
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
      this.equip(weapon);
      if (checkpoint && mode === 'campaign' && level === checkpoint.level) {
        this.progress = checkpoint.progress;
        this.score = checkpoint.score;
        this.stats = JSON.parse(JSON.stringify(checkpoint.stats));
        this.real = checkpoint.real;
        this.checkpoint = checkpoint;
        this.ally.hp = Math.max(160, checkpoint.ally);
        this.equip(checkpoint.gun);
        this.alert('Kontrollpunkt geladen');
      }
      if (mode === 'rush') this.startBoss(12);
      else if (mode === 'training') this.spawn(0, 800, 200);
      else this.spawn(this.targetType() ?? this.map.types[0], 835, 205);
      if (mode !== 'rush') this.say(mode === 'training' ? 11 : level === 0 ? 6 : 7 + (level % 5), true);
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
      if (this.training) return 'Schiesstand · Esc zum Labor';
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
      return this.mode === 'campaign'
        ? { intercept: 10, hunt: this.map.id === 6 ? 6 : 11 }[this.map.kind]
        : undefined;
    }
    equip(id) {
      const p = this.player,
        g = guns[id],
        a = p.bag[id];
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
        p.reload = 0;
        p.empty = 0;
        p.bloom = 0;
        this.emit('switch');
      }
      return true;
    }
    cycle(dir) {
      const p = this.player;
      for (let n = 1; n <= guns.length; n++) {
        let id = (p.gun + n * dir + guns.length) % guns.length,
          a = p.bag[id];
        if (a.owned && (a.mag || a.reserve || this.training)) {
          this.select(id);
          break;
        }
      }
    }
    reload() {
      const p = this.player,
        a = p.bag[p.gun];
      if (!p.reload && a.mag < this.gun.mag && (a.reserve || this.training)) {
        p.reload = this.gun.reload;
        this.emit('reload');
      }
    }
    aim(i) {
      const p = this.player,
        c = pivot(p);
      let ax = i.aimX,
        ay = i.aimY;
      const mouse = Number.isFinite(i.x) && Number.isFinite(i.y);
      if (mouse) {
        if (Math.abs(i.x - p.x) > 14) p.face = Math.sign(i.x - p.x);
        ax = i.x - grip(p).x;
        ay = i.y - c.y;
      }
      if (!(Math.hypot(ax, ay) > 0.001)) return;
      let a = Math.atan2(ay, ax);
      if (i.assist) {
        let best = 0.24;
        for (const e of this.enemies) {
          const dir = Math.atan2(e.y - c.y, e.x - grip(p).x),
            gap = Math.abs(Math.atan2(Math.sin(dir - a), Math.cos(dir - a)));
          if (gap < best && e.hp > 0) {
            a = dir;
            best = gap;
          }
        }
      }
      p.angle = a;
      if (!mouse && Math.abs(Math.cos(a)) > 0.04) p.face = Math.sign(Math.cos(a));
    }
    step(dt, i = {}) {
      if (this.over) return;
      const p = this.player;
      if (!i.slow) this.timeLock = false;
      const slow = !this.delay && i.slow && p.energy > 0 && !this.timeLock;
      if (slow && this.scale === 1) {
        this.emit('slow');
        this.quip(26, 5);
      }
      this.scale = slow ? 0.28 : 1;
      const d = dt * this.scale;
      this.world += d;
      this.real += dt;
      this.talk -= dt;
      this.notice -= dt;
      this.chain -= dt;
      if (this.chain <= 0) this.combo = 0;
      if (slow) {
        this.stats.slow += dt;
        p.energy = Math.max(0, p.energy - 23 * dt);
        if (!p.energy) this.timeLock = true;
      } else p.energy = Math.min(100, p.energy + 4 * dt);
      if (this.delay > 0) {
        this.delay -= d;
        this.effects(d);
        if (this.delay <= 0) {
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
      if (this.mode === 'campaign' && !this.over && !this.delay && !this.boss) {
        if (!this.checkpoint && this.progress >= this.map.goal / 2) {
          this.checkpoint = {
            level: this.map.id,
            progress: this.progress,
            score: this.score,
            stats: JSON.parse(JSON.stringify(this.stats)),
            real: this.real,
            ally: this.ally.hp,
            gun: p.gun,
          };
          this.emit('checkpoint', this.checkpoint);
          this.alert('Kontrollpunkt gesichert');
          p.hp = Math.min(100, p.hp + 30);
        }
        if (this.progress >= this.map.goal) {
          this.progress = this.map.goal;
          if (this.map.boss) this.startBoss(this.map.boss);
          else this.victory();
        }
      }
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
        'flip',
        'roll',
        'immune',
        'evade',
        'empty',
      ])
        p[k] = Math.max(0, p[k] - dt);
      p.kick = approach(p.kick, 0, 35 * dt);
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
      if (i.jump && (p.ground || p.jumps < this.maxJumps)) {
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
      const speed = p.crouch ? 125 : i.sprint ? 480 : 325;
      p.vx = p.roll ? p.rollDir * 695 : approach(p.vx, mx * speed, dt * (p.ground ? 3400 : 2130));
      const drift = this.eventLeft > 0 ? { 3: 132, 4: -88, 9: p.ground ? 165 : 0 }[this.map.id] || 0 : 0;
      p.x = clamp(p.x + (p.vx + drift) * dt, 20, 1260);
      p.run += (Math.abs(p.vx) * dt) / 29;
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
      this.aim(i);
      if (i.switch) this.cycle(i.switch);
      if (i.slot != null) this.select(i.slot);
      if (i.reload) this.reload();
      if (p.reload) {
        p.reload = Math.max(0, p.reload - dt);
        if (!p.reload) {
          const a = p.bag[p.gun],
            add = Math.min(this.gun.mag - a.mag, this.training ? Infinity : a.reserve);
          a.mag += add;
          if (!this.training) a.reserve -= add;
          this.emit('switch');
        }
      }
      if (i.fire && !p.cool && !p.reload) this.shoot();
      if (i.grenade && !p.grenadeWait && (p.grenades || this.training)) {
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
      p.flash = Math.min(0.075, p.cool * 0.76);
      p.kick = g.kick;
      this.stats.usage[g.id]++;
      this.stats.shots += g.count;
      const m = muzzle(p);
      for (let j = 0; j < g.count; j++) {
        const off =
          g.count > 1
            ? ((j / (g.count - 1)) * 2 - 1) * g.spread
            : (this.rand() - 0.5) * 2 * (g.spread + (g.spread ? p.bloom : 0));
        this.bullet(m, p.angle + off, g.speed, {
          kind: g.type,
          damage: g.damage,
          color: g.color,
          gravity: g.gravity,
          blast: g.blast,
          life: g.life,
          r: g.blast || g.type === 'flame' ? 8 : 3,
          pierce: g.type === 'rail' ? 6 : g.type === 'snipe' ? 1 : 0,
        });
      }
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
      };
      if (id === 15)
        e.parts = [
          [-106, 48, 'L'],
          [106, 48, 'R'],
          [0, 57, 'S'],
        ].map(([dx, dy, label]) => ({ dx, dy, label, hp: 310 }));
      this.enemies.push(e);
      return e;
    }
    startBoss(id) {
      this.enemies = [];
      this.bullets = [];
      this.fields = [];
      this.marked = false;
      this.eventLeft = 0;
      this.delivery = 10;
      const e = this.spawn(id, 640, 261);
      this.alert('ALARM  //  ' + e.def.name, 2.6);
      this.say(50 + id - 12, true);
      this.emit('alarm');
      this.drop('gun', this.player.x, 320);
    }
    director(d) {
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
        if (!this.enemies.length) this.spawn(++this.wave % 12, 640, 180);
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
      const intensity = this.mode === 'survival' ? Math.floor(this.world / 20) : m.id;
      if (this.spawnWait <= 0 && this.enemies.length < Math.min(8, 3 + Math.floor(intensity / 3))) {
        const key = this.targetType(),
          ids =
            this.mode === 'survival' ? fleet.slice(0, Math.min(12, 3 + intensity)).map((f) => f.id) : m.types;
        this.wave++;
        this.spawn(
          key != null && !this.enemies.some((e) => e.def.id === key)
            ? key
            : ids[Math.floor(this.rand() * ids.length)],
        );
        this.spawnWait = Math.max(1.12, 3.25 - intensity * 0.15 - this.world * 0.004);
      }
      if (this.delivery <= 0) {
        this.drop('gun', 115 + this.rand() * 1050);
        this.delivery = 9;
      }
      if (this.eventWait <= 0) {
        this.eventWait = 14;
        this.eventLeft = 4;
        this.eventX = p.x;
        this.alert(m.event);
        switch (m.id) {
          case 0:
            this.drop('energy', 640, 345);
            break;
          case 1:
          case 8:
            this.drop('gun', 250);
            this.drop('shield', 1030);
            break;
          case 2:
          case 7:
            this.bullet({ x: p.x, y: 0 }, Math.PI / 2, 185, {
              kind: 'weight',
              enemy: true,
              damage: 21,
              r: 22,
              color: '#ffe07c',
            });
            break;
          case 5:
          case 6:
            this.bullet({ x: -20, y: 590 }, 0, 345, {
              kind: m.id === 5 ? 'wave' : 'train',
              enemy: true,
              damage: 24,
              r: 26,
              color: m.id === 5 ? '#83dfff' : '#ff934b',
            });
            break;
          case 10:
            for (const e of this.enemies) e.ice = 4;
            p.energy = Math.max(0, p.energy - 20);
            break;
          case 11:
            for (let n = 0; n < 6; n++)
              this.bullet({ x: 140 + n * 196, y: -n * 17 }, 1.7, 230 + n * 12, {
                kind: 'meteor',
                enemy: true,
                damage: 15,
                r: 11,
                color: '#ff6930',
              });
            break;
        }
      }
      if (this.talk < -5) {
        if (this.rand() < 0.42) this.quip(0, 6);
        else this.quip(41, 9);
      }
    }

    fly(e, d) {
      const f = e.def,
        role = f.role,
        p = this.player;
      e.ice = Math.max(0, e.ice - d);
      e.flash = Math.max(0, e.flash - d);
      e.shield = Math.max(0, e.shield - d);
      d *= e.ice ? 0.32 : 1;
      e.age += d;
      e.rotation += d * (f.id === 7 ? 59 : 42 / f.size);
      e.turn -= d;
      e.retreat -= d;
      e.strafe -= d;
      const phase = 1 + Number(e.hp <= (e.max * 2) / 3) + Number(e.hp <= e.max / 3);
      if (f.boss && phase > e.phase) {
        e.phase = phase;
        e.warn = 0;
        e.wait = 0.75;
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
      if (['scout', 'medic', 'volt', 'corp'].includes(role)) {
        tx = 640 + 395 * Math.sin(a * 0.61);
        ty = 202 + 77 * Math.cos(a * 1.45);
      }
      if (['bomb', 'lift', 'food'].includes(role)) {
        ty = 160 + 46 * Math.sin(a);
        if (e.x > 1080) e.tx = 100;
        else if (e.x < 200) e.tx = 1180;
      }
      if (role === 'drone') {
        tx = p.x + Math.cos(a * 2) * 225;
        ty = 300 + 82 * Math.sin(a * 3);
      }
      if (role === 'mother') {
        tx = 640 + 365 * Math.sin(a * 0.48);
        ty = 254 + 33 * Math.cos(a);
      } else if (f.boss) ty += 60;
      if (role === 'elite' || role === 'rage') {
        ty += Math.sin(a * 4) * 44;
        if (role === 'rage' && phase === 2) ty += Math.max(0, Math.sin(a * 3)) * 161;
      }
      if (e.retreat > 0) {
        tx = e.x < 640 ? 90 : 1190;
        ty = 112;
      }
      if (e.strafe > 0) tx = e.dir === 1 ? 1220 : 60;
      const vmax = speed * (e.strafe > 0 ? 2.15 : 1);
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
    attack(e) {
      const f = e.def,
        phase = e.phase,
        r = f.role,
        t = e.target || pivot(this.player);
      const fire = (n = 1, spread = 0.16, speed = 315, kind = 'round', origin = e) => {
        if (origin === e && e.def.id !== 16) {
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
            enemy: true,
            r: kind === 'round' ? 5 : 9,
            color: kind === 'zap' ? '#73cfff' : kind === 'pink' ? '#ff5098' : '#ff723d',
            damage: kind === 'round' ? 9 : kind === 'zap' ? 13 : 16,
            gravity: kind === 'bomb' ? 320 : 0,
            life: 5,
          });
      };
      const support = (id, n = 1) => {
        for (let j = 0; j < n && this.enemies.length < 9; j++) this.spawn(id, e.x + j * 40, e.y + 48);
      };
      e.attack++;
      this.emit('enemy', f.id);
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
          if (phase === 1) fire(5, 0.125, 310);
          if (phase === 2) fire(5, 0.24, 245, 'bomb');
          if (phase === 3) {
            e.strafe = 1.35;
            fire(7, 0.16, 351, 'burger');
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
            fire(3, 0.44, 285, 'rocket');
            fire(3, 0.12, 416, 'pink');
          }
          break;
        case 'corp':
          if (phase === 1) {
            support(16, 2);
            fire(2);
          }
          if (phase === 2) {
            e.shield = 1.25;
            support(16);
            fire(3, 0.32, 321, 'zap');
          }
          if (phase === 3) {
            support(16);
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
    projectiles(d) {
      const p = this.player;
      for (const q of this.bullets) {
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
        const hits = [];
        const test = (obj, x, y, w, h, part = null) => {
          const t = contact(from, q, x, y, w, h, q.r);
          if (t !== Infinity) hits.push({ obj, t, part });
        };
        for (const b of this.boxes) if (b.hp > 0) test(b, b.x, b.y - b.h / 2, b.w, b.h);
        if (q.enemy) {
          const h = p.crouch || p.roll ? 36 : 66;
          if (!p.immune) test(p, p.x, p.y - h / 2, 36, h);
          if (this.marked) test(this.ally, this.ally.x, this.ally.y, 85, 47);
          if (!q.near && Math.hypot(q.x - p.x, q.y - (p.y - h / 2)) < 68) q.near = true;
        } else
          for (const e of this.enemies) {
            if (e.hp <= 0 || q.hit.has(e.id)) continue;
            for (const part of e.parts) if (part.hp > 0) test(e, e.x + part.dx, e.y + part.dy, 50, 42, part);
            test(e, e.x, e.y, 98 * e.def.size, 51 * e.def.size);
          }
        if (q.y >= FLOOR) test(null, 640, FLOOR + 60, 1480, 120);
        const end = { x: q.x, y: q.y };
        for (const { obj, t, part } of hits.sort((a, b) => a.t - b.t)) {
          if (obj?.def && q.hit.has(obj.id)) continue;
          q.x = from.x + (end.x - from.x) * t;
          q.y = from.y + (end.y - from.y) * t;
          if (obj === p) {
            q.near = false;
            this.hurt(q.damage);
            if (q.kind === 'zap') p.energy = Math.max(0, p.energy - 16);
          } else if (obj === this.ally) obj.hp -= q.damage;
          else if (obj?.def) {
            this.damage(obj, q.damage, q, part);
            q.hit.add(obj.id);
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
            obj.hp -= q.damage;
            if (obj.hp <= 0) {
              this.burst(obj.x, obj.y - 30, '#dcaf76', 22, 210);
              this.drop('energy', obj.x, FLOOR - 40);
            }
          }
          this.burst(q.x, q.y, q.color, q.enemy ? 4 : 8, 110);
          q.life = 0;
          break;
        }
        if (q.near && !q.grazed && (q.life <= 0 || dist(q, pivot(p)) > 76)) {
          p.energy = Math.min(100, p.energy + 7);
          q.grazed = true;
          this.say(31);
        }
        if (q.life <= 0 && q.blast) this.explode(q);
        if (q.x < -140 || q.x > 1420 || q.y < -200 || q.y > 725) q.life = 0;
      }
      this.bullets = this.bullets.filter((q) => q.life > 0);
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
    explode(q) {
      this.boom(q.x, q.y, q.blast * 0.7, q.color);
      if (q.kind === 'vortex') this.fields.push({ x: q.x, y: q.y, life: 1.75, tick: 0, q });
      for (const e of this.enemies)
        if (e.hp > 0 && !q.hit.has(e.id) && dist(e, q) < q.blast + 30 * e.def.size)
          this.damage(e, q.damage * 0.82, q);
      for (const b of this.boxes) if (dist(b, q) < q.blast) b.hp -= q.damage;
    }
    damage(e, amount, q, part = null) {
      if (e.hp <= 0) return;
      if (e.shield > 0) amount *= 0.2;
      if (e.parts[2]?.hp > 0 && !part) amount *= 0.42;
      if (part) {
        part.hp -= amount;
        if (part.hp <= 0) {
          this.boom(e.x + part.dx, e.y + part.dy, 52);
          this.alert('Modul zerstört · ' + part.label);
          amount += 155;
        }
      }
      const p = this.player;
      if (!q.counted) {
        this.stats.hits++;
        q.counted = true;
        p.energy = Math.min(100, p.energy + 1.35);
      }
      this.stats.damage += Math.min(amount, e.hp);
      p.hit = 0.115;
      e.hp -= amount;
      e.flash = 0.072;
      if (q.kind === 'ice') e.ice = 2.3;
      if (e.marks.length < 9) e.marks.push([this.rand() * 65 - 32, this.rand() * 27 - 13]);
      if (e.hp <= 0) {
        this.stats.kills++;
        this.combo++;
        this.chain = 5;
        this.stats.combo = Math.max(this.combo, this.stats.combo);
        this.score += Math.round(e.def.hp * 2) * Math.min(this.combo, 8);
        p.energy = Math.min(100, p.energy + 11);
        p.cheer = 0.42;
        this.boom(e.x, e.y, e.def.size * 52);
        this.fx.push({ type: 'wreck', x: e.x, y: e.y, vx: e.vx * 0.42, vy: 65, life: 1.05, max: 1.05, e });
        if (e.def.boss) {
          this.victory(e);
          return;
        }
        if (this.mode === 'campaign' && (this.map.kind === 'kill' || this.targetType() === e.def.id))
          this.progress = Math.min(this.map.goal, this.progress + 1);
        if (!this.training && e.def.id !== 16)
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
          grenades: Math.max(2, p.grenades),
        });
        this.alert('Verstärkung · ' + p.lives + ' Leben');
      }
    }
    drop(kind, x, y = -22) {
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
        if (f.type === 'spark' || f.type === 'wreck') f.vy += d * 545;
        if (f.type === 'wreck' && !f.burn && f.life < 0.55) {
          f.burn = true;
          this.boom(f.x, f.y, 37 * f.e.def.size);
        }
      }
      this.fx = this.fx.filter((f) => f.life > 0);
    }
    victory(e) {
      this.delay = e ? 2 : 1.1;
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
      return { accuracy, rank: 'DCBAS'[rank], favorite: guns[s.usage.indexOf(Math.max(...s.usage))].name };
    }
  }
  const api = { HeliGame, pivot, grip, muzzle, contact, FLOOR, clamp };
  if (typeof module !== 'undefined') module.exports = api;
  else root.HeliSim = api;
})(globalThis);

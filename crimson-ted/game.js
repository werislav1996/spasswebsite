'use strict';
(() => {
  const { weapons, perks, missions, arenas, powers, bosses } = CT;
  const { sin, cos, PI, hypot, atan2, min, max, floor } = Math,
    tau = 2 * PI,
    limit = 1120;
  const clamp = (v, l, h) => min(h, max(l, v)),
    dist = (a, b) => hypot(a.x - b.x, a.y - b.y),
    angle = (a, b) => atan2(b.y - a.y, b.x - a.x);
  const vec = (p, a, d) => ({ x: p.x + cos(a) * d, y: p.y + sin(a) * d });
  function random(seed) {
    let n = seed | 0;
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
      return n / 4294967296;
    };
  }
  function daily(day = new Date().toISOString().slice(0, 10)) {
    const seed = Number(day.replaceAll('-', '')),
      r = random(seed);
    return {
      day,
      seed,
      arena: floor(r() * 8),
      gun: weapons[floor(r() * weapons.length)].id,
      rule: floor(r() * 4),
      focus: CT.enemies[floor(r() * CT.enemies.length)].id,
    };
  }
  const dailyRules = ['Doppelte EP', 'Rasende Gegner', 'Endlosmagazin', 'Heilung halbiert'];
  // Fixed-size buckets for the arena plus a margin for spawns and projectiles.
  class Grid {
    constructor() {
      this.cells = Array.from({ length: 4096 }, () => []);
      this.dirty = [];
    }
    reset() {
      for (const cell of this.dirty) cell.length = 0;
      this.dirty.length = 0;
    }
    put(e) {
      const cell = this.cells[32 + floor(e.x / 64) + 64 * (32 + floor(e.y / 64))];
      if (!cell.length) this.dirty.push(cell);
      cell.push(e);
    }
    near(p, r, fn) {
      const x0 = max(0, 32 + floor((p.x - r) / 64)),
        x1 = min(63, 32 + floor((p.x + r) / 64)),
        y1 = min(63, 32 + floor((p.y + r) / 64));
      for (let y = max(0, 32 + floor((p.y - r) / 64)); y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const cell = this.cells[x + y * 64];
          for (let i = 0; i < cell.length; i++) if (!cell[i].dead && fn(cell[i])) return;
        }
    }
  }
  function onRoute(point, a, b) {
    const x = b.x - a.x, y = b.y - a.y;
    const t = clamp(((point.x-a.x)*x + (point.y-a.y)*y) / (x*x+y*y), 0, 1);
    return hypot(point.x-a.x-t*x, point.y-a.y-t*y) < 108;
  }
  function makeProps(g) {
    const rng = random(310 + g.arena * 317 + (g.m?.id || 0)),
      a = g.arena;
    for (let j = 0; j < 44; j++) {
      const x = (rng() - 0.5) * 2050,
        y = (rng() - 0.5) * 2050,
        r = [30, 24, 35, 36, 37, 31, 29, 32][a] + rng() * 9;
      if (
        hypot(x, y) < 260 ||
        g.routes?.some(({gate, exit}) =>
          onRoute({x,y}, g.p, g.targets[0]) ||
          onRoute({x,y}, g.targets[0], gate) || onRoute({x,y}, gate, exit)) ||
        g.props.some((o) => dist(o, { x, y }) < 165) ||
        [...g.targets, ...g.enemies].some((o) => dist(o, { x, y }) < 125)
      )
        continue;
      const fixed = j % 4 === 0;
      g.props.push({ x, y, r, hp: fixed ? Infinity : 86, max: 86, fixed, kind: a, spin: rng() * tau });
    }
  }
  class Game {
    constructor({
      mode = 1,
      mission = 0,
      arena = 0,
      difficulty = 1,
      seed,
      day,
      practice,
      recentGuns = [],
      emit = () => {},
    } = {}) {
      const m = mode === 0 ? missions[mission] : null,
        d = mode === 7 ? daily(day) : null;
      const start = d?.seed ?? seed ?? Date.now();
      this.rand = random(start);
      this.cardRandom = random(start ^ 0x2df74e33);
      this.gunRandom = random(start ^ 0x731fc59a);
      this.packRandom = random(start ^ 0x572681d7);
      this.deck = [];
      this.history = d || practice ? [] : recentGuns.slice(-12);
      this.defeated = {};
      this.effects = new Map();
      this.timers = {};
      this.zones = [];
      this.aux = {};
      this.trail = [];
      Object.assign(this, {
        mode,
        m,
        daily: d,
        arena: m?.arena ?? d?.arena ?? arena,
        emit,
        difficulty: d ? 1 : difficulty,
        time: 0,
        level: 1,
        xp: 0,
        need: 80,
        score: 0,
        kills: 0,
        bossKills: 0,
        shots: 0,
        hits: 0,
        combo: 0,
        peak: 0,
        comboTime: 0,
        cans: 0,
        damage: 0,
        revives: 0,
        lives: 0,
        gunUse: {},
        found: {},
        trophies: [],
        wave: 1,
        clock: 0,
        progress: 0,
        spawned: 0,
        nextBoss: mode === 4 || m?.type === 'boss' ? 0 : 82,
        nextGun: 12,
        grid: new Grid(),
        props: [],
        enemies: [],
        bullets: [],
        pool: [],
        drops: [],
        fields: [],
        targets: [],
        seq: 0,
        buffs: Array(14).fill(0),
        k: Object.fromEntries(perks.map((o) => [o.key, 0])),
        p: {
          x: 0,
          y: 0,
          a: 0,
          r: 16,
          hp: 100,
          max: 100,
          shield: 0,
          inv: 0,
          dash: 0,
          dodge: 0,
          special: 0,
          fire: 0,
          reload: 0,
          recoil: 0,
          spin: 0,
          hurt: 0,
          stride: 0,
          idle: 0,
          walk: 0,
        },
        notice: '',
        note: 0,
        speech: '',
        radioTime: 0,
        lastCall: -20,
        lastHurt: -9,
        burst: 0,
        boxAt: Infinity,
        drone: 0,
        freeze: 0,
        finish: 0,
        slow: 0,
        pace: 0,
        chain: 0,
        zoom: 0,
        shotsFired: 0,
        rank: 0,
        pending: 0,
        choices: [],
        state: 'play',
        reason: '',
        rest: 0,
        screenR: 540,
      });
      this.danger = [0.74, 1, 1.34][this.difficulty] * (mode === 5 ? 1.65 : 1);
      this.equip(m?.gun ?? d?.gun ?? (mode === 4 ? 4 : mode === 2 ? 5 : mode === 6 ? 29 : 0));
      this.practice = practice;
      if (practice) {
        this.nextBoss = Infinity;
        if (practice.section === 'guns') this.equip(practice.id);
        if (practice.section === 'perks') {
          const card = perks[practice.id];
          const gun = { coupon: 38, second: 25, border: 24, terminal: 21, steam: 22, aim: 8, triple: 8 };
          this.equip(gun[card.key] ?? (card.trigger === 'chain' ? 21 : card.trigger === 'multi' ? 8 : 4));
          if (card.key === 'triple') this.grant(perks.find((o) => o.key === 'double'));
          if (card.key === 'steam') this.grant(perks.find((o) => o.key === 'burn'));
          if (card.trigger === 'absorb') this.p.shield = 100;
          this.grant(card);
        }
        this.message(practice.name + ' · Training ohne Wertung', 4);
      }
      this.setup();
      makeProps(this);
      if (this.nextBoss === 0) this.startBoss();
      else
        for (let i = 0; i < (mode === 2 ? 24 : mode === 6 ? 16 : 6); i++)
          this.reinforce((i * tau) / (mode === 2 ? 24 : mode === 6 ? 16 : 6), 330 + this.rand() * 145);
    }
    pick(arr) {
      return arr[floor(this.rand() * arr.length)];
    }
    get gun() {
      return weapons[this.buffs[13] > 0 ? 37 : this.id];
    }
    get capacity() {
      return Math.ceil(weapons[this.id].mag * (1 + this.k.mag * 0.35));
    }
    get locked() {
      return this.m?.type === 'fixed' || this.mode === 3;
    }
    get waveTime() {
      return this.time % 26;
    }
    get boost() {
      return this.mode === 6 || this.buffs[12] > 0;
    }
    get health() {
      return this.p.hp / this.p.max;
    }
    equip(id, rank = 0) {
      this.id = id;
      this.aux = {};
      this.deck = this.deck.filter((entry) => entry !== id);
      this.weaponHistory(id);
      this.rank = rank;
      this.found[id] = true;
      this.p.reload = 0;
      this.p.fire = 0;
      this.p.spin = 0;
      this.p.ammo = this.capacity;
      this.p.happy = 0;
      this.emit('equip', this.p, id);
      if (rank >= 2) this.emit('purr', this.p);
    }
    setup() {
      const m = this.m;
      if (!m) return;
      const t = m.type,
        a = m.id * 1.618;
      if (t === 'nest' || t === 'collect')
        for (let i = 0; i < m.goal; i++) {
          const pos = vec(this.p, a + (i * tau) / m.goal, 360 + ((i * 157 + m.id * 32) % 475));
          if (t === 'nest') this.spawn(35, pos, false, { nest: true });
          else this.targets.push({ ...pos, type: 'Dose' });
        }
      if (t === 'escape')
        for (let i = 0; i < 3; i++)
          this.targets.push({
            ...vec(this.p, a + i * 2.25, 530 + i * 110),
            type: i === 2 ? 'Ausgang' : 'Tor ' + (i + 1),
          });
      if (t === 'defend') this.targets.push({ x: 0, y: 0, type: 'Halten', r: 158 });
      if (['rescue', 'escort', 'protect'].includes(t)) {
        const name = t === 'rescue' ? 'Martin' : t === 'escort' ? 'Diana' : 'Lara';
        this.ally = { ...vec(this.p, a, t === 'rescue' ? 520 : 70), type: name, hp: 240, max: 240, r: 18, inv: 0 };
        if (t === 'escort')
          for (let j = 0; j < 2; j++)
            this.targets.push({
              ...vec(this.p, a + j * 1.66, 540 + 80 * j),
              type: ['Sammelpunkt', 'Kontrolle'][j],
            });
        if (t !== 'protect') this.targets.push({ ...vec(this.p, a + PI, 820), type: 'Ausgang' });
      }
      if (t === 'escape' || t === 'escort') {
        const side = m.arena % 2 ? -1 : 1, cross = a + PI / 2;
        const at = (forward, across) => vec(vec(this.p, a, forward), cross, across);
        const reach = 510 + 30 * (m.id % 5);
        this.routes = [
          { gate: { ...at(125, side * reach), type: 'Umweg' },
            exit: { ...at(-760, side * 250), type: 'Notausgang' } },
          { gate: { ...at(145, -side * 335), type: 'Abkürzung · Wache' },
            exit: { ...at(-645, -side * 170), type: 'Servicetor' } },
        ];
        Object.assign(this.targets[1], at(-445, 0));
        Object.assign(this.targets[2], at(-820, 0));
      }
    }
    // At the first checkpoint the direct corridor closes. Both side gates
    // remain live until Ted (and Diana, if present) reach the same one.
    passGate() {
      this.targets.shift();
      this.emit('pickup', this.p);
      if (this.targets.length === 2) {
        const a = this.m.id * 1.618;
        for (let j = -2; j <= 2; j++) {
          const at = vec(vec({x:0,y:0}, a, 135), a + PI/2, j*62);
          this.props.push({ ...at, r:35, kind:this.arena, hp:Infinity, max:86,
            fixed:true, shutter:true, spin:a });
        }
        Object.assign(this.targets[0], this.routes[0].gate);
        this.shortcut = this.routes[1].gate;
        this.summon({ ...this.shortcut, r:36 }, this.m.focus, 3);
        this.say('Lara · Tor zu! Umweg oder durch die Wache?', true);
      } else if (this.targets.length === 1) {
        Object.assign(this.targets[0], this.routes[this.usedShortcut ? 1 : 0].exit);
        this.shortcut = null;
        this.say('Lara · ' + this.targets[0].type + ' ist offen!', true);
      }
    }
    atGate(ally) {
      const reached = gate => dist(this.p,gate) < (ally ? 83 : 60) && (!ally || dist(ally,gate) < 110);
      if (this.shortcut && reached(this.shortcut)) {
        this.usedShortcut = true;
        return true;
      }
      return reached(this.targets[0]);
    }
    message(s, sec = 2) {
      this.notice = s;
      this.note = sec;
    }
    say(s, force = false) {
      if (!force && (this.time - this.lastCall < 11 || this.speech === s)) return;
      this.speech = s;
      this.radioTime = 4;
      this.lastCall = this.time;
      this.emit('radio', this.p);
    }
    grant(perk) {
      const k = this.k,
        p = this.p;
      k[perk.key]++;
      if (perk.trigger) {
        if (!this.effects.has(perk.trigger)) this.effects.set(perk.trigger, []);
        this.effects.get(perk.trigger).push(perk);
      }
      if (perk.key === 'hp' || perk.key === 'glass') {
        p.max = (100 + k.hp * 30) / (1 + k.glass);
        p.hp = min(p.max, p.hp + (perk.key === 'hp' ? 30 : 0));
      }
      if (perk.key === 'shield') p.shield += 30;
      if (perk.key === 'box') this.boxAt = this.time;
      if (perk.key === 'life') this.lives++;
      if (perk.key === 'nine') this.lives += 2;
      if (perk.key === 'mag') p.ammo = this.capacity;
      if (perk.key === 'risk')
        for (const e of this.enemies) {
          e.hp *= 1.25;
          e.max *= 1.25;
        }
    }
    offer() {
      const k = this.k,
        avoid = new Set();
      if (!k.double) avoid.add('triple');
      if (this.mode === 5) {
        avoid.add('nine');
        avoid.add('life');
      }
      if (k.vamp) avoid.add('food');
      if (k.food) avoid.add('vamp');
      if (this.locked) {
        avoid.add('luck');
        avoid.add('options');
      }
      if (this.daily?.rule === 2) for (const key of ['free', 'mag', 'load', 'roll']) avoid.add(key);
      if (this.locked && this.gun.spread === 0) avoid.add('aim');
      let list = perks.filter((o) => k[o.key] < o.max && !avoid.has(o.key) && this.eligible(o));
      if (list.length < 3) {
        this.addShield(30);
        this.message('Meisterbonus  +30 Schild');
        return;
      }
      this.choices = [];
      this.drawCards(list, 3 + k.board);
      this.state = 'perk';
      this.emit('level', this.p);
    }
    select(i) {
      const o = this.choices[i];
      if (this.state !== 'perk' || !o) return;
      this.grant(o);
      this.choices = [];
      this.state = 'play';
      this.message(o.name + '  ·  Stufe ' + this.k[o.key]);
    }
    heal(n) {
      this.p.hp = min(this.p.max, this.p.hp + n * (this.mode === 5 || this.daily?.rule === 3 ? 0.5 : 1));
    }
    hurt(n, source, ground = false) {
      const p = this.p,
        k = this.k;
      if (this.state !== 'play' || p.inv > 0 || p.dash > 0 || this.buffs[2] > 0 || this.box > 0 || this.finish > 0)
        return;
      n *= this.danger * (1 - k.armour * 0.12) * (ground ? 0.5 ** k.boots : 1);
      const absorbed = min(n, p.shield);
      p.shield -= absorbed;
      p.hp = max(0, p.hp - n + absorbed);
      p.inv = 0.51 + k.safe * 0.25;
      p.hurt = 0.22;
      this.lastHurt = this.time;
      this.trigger('hurt');
      if (absorbed) this.trigger('absorb');
      if (this.health < 0.4) this.trigger('red');
      this.emit('hurt', p, n);
      if (this.health < 0.3) {
        this.say('Diana · Nassfutterversorgung kritisch.');
        this.emit('hiss', p);
        if (k.sos && this.burst <= 0) {
          this.pulse();
          this.burst = 15;
        }
      }
      if (p.hp <= 0) {
        if (this.lives && this.mode !== 5) {
          this.lives--;
          this.revives++;
          p.hp = p.max * 0.6;
          p.inv = 3;
          this.pulse();
          this.message('Noch ein Leben!');
        } else if (this.practice) {
          p.hp = p.max;
          p.inv = 2.5;
        } else this.end(false, 'Ted braucht eine Pause.');
      }
    }
    end(win, reason) {
      if (this.state === 'won' || this.state === 'lost') return;
      this.state = win ? 'won' : 'lost';
      this.reason = reason;
      this.emit(win ? 'win' : 'lose', this.p);
    }
    handleMission(dt) {
      const m = this.m,
        p = this.p,
        t = m?.type;
      if (this.mode === 2 && this.time >= 90) this.end(true, 'Die Schicht ist vorbei.');
      if (!m || this.finish > 0) return;
      if (['survive', 'fixed', 'protect', 'escape'].includes(t)) this.progress += dt;
      if (t === 'clear' && this.spawned >= m.goal && !this.enemies.some((e) => !e.dead)) this.progress = m.goal;
      if (t === 'defend' && dist(p, this.targets[0]) < 158) this.progress += dt;
      if (t === 'collect') {
        this.targets = this.targets.filter((o) => {
          if (dist(p, o) > 45) return true;
          this.progress++;
          this.cans++;
          this.emit('pickup', p);
          return false;
        });
      }
      if (t === 'escape') {
        if (this.progress >= m.goal) {
          this.end(false, 'Die Schleuse ist zu.');
          return;
        }
        if (this.atGate()) {
          this.passGate();
          if (!this.targets.length) this.end(true, 'Gerade noch entkommen.');
        }
        return;
      }
      if (this.ally) {
        const o = this.ally;
        o.inv -= dt;
        if (o.hp <= 0) {
          this.end(false, o.type + ' braucht Hilfe.');
          return;
        }
        if (t === 'rescue' && !this.progress && dist(p, o) < 72) {
          this.progress = 1;
          this.say('Martin · Hast du wenigstens den Kühlschrank gerettet?', true);
        }
        if (t !== 'protect' && (t === 'escort' || this.progress)) {
          if (dist(p, o) > 52) this.move(o, angle(o, p), min(255, 100 + dist(p, o) * 0.8) * dt, true);
          if (this.atGate(o)) {
            if (this.targets.length === 1) this.end(true, o.type + ' ist in Sicherheit.');
            else {
              this.passGate();
              this.summon(o, this.m.focus, 4);
            }
          }
        }
        if (t !== 'protect') return;
      }
      if (t !== 'boss' && this.progress >= m.goal) this.end(true, 'Auftrag erfüllt.');
    }
    move(e, a, d, slide = false, fly = false) {
      const b = limit - e.r;
      e.x += cos(a) * d;
      e.y += sin(a) * d;
      if (!fly)
        for (const o of this.props) {
          const r = o.r + e.r,
            x = e.x - o.x,
            y = e.y - o.y;
          if (Math.abs(x) > r || Math.abs(y) > r || x * x + y * y >= r * r) continue;
          const t = atan2(y, x),
            f = slide ? Math.sign(sin(a - t) || 1) * d * 0.84 : 0;
          e.x = o.x + cos(t) * r - sin(t) * f;
          e.y = o.y + sin(t) * r + cos(t) * f;
        }
      e.x = clamp(e.x, -b, b);
      e.y = clamp(e.y, -b, b);
    }
    player(i, dt) {
      const p = this.p,
        k = this.k;
      for (const key of ['inv', 'dash', 'dodge', 'special', 'hurt', 'recoil', 'happy'])
        p[key] = max(0, p[key] - dt);
      p.fire = p.fire > 0 ? p.fire - dt : 0;
      if (p.reload > 0) {
        p.reload = max(0, p.reload - dt);
        if (!p.reload) {
          p.ammo = this.capacity;
          this.reloaded();
          this.emit('ready', p);
        }
      }
      if (Number.isFinite(i.aim)) p.a = i.aim;
      if (i.assist && i.fire) {
        const target = this.nearest(p, 540, null, p.a);
        if (target) p.a = angle(p, target);
      }
      const dx = i.x || 0,
        dy = i.y || 0,
        len = hypot(dx, dy),
        a = len ? atan2(dy, dx) : p.a;
      if (i.dash && !p.dodge) {
        p.dash = 0.155;
        p.da = a;
        p.dodge = 1.7 * 0.8 ** k.dash;
        p.inv = max(p.inv, 0.21);
        this.dashFrom = { x: p.x, y: p.y };
        this.trigger('dash');
        this.emit('dash', p);
        if (k.roll) {
          p.reload = 0;
          p.ammo = this.capacity;
        }
      }
      if (i.special && !p.special) {
        p.special = 8 * 0.8 ** k.cool;
        this.pulse();
        this.trigger('pulse');
      }
      const speed =
        235 *
        (1 +
          (this.timers.sprint > this.time ? 0.25 : 0) +
          0.14 * k.speed +
          (this.pace > 0 ? 0.18 : 0) +
          (this.zoom > 0 ? 0.45 : 0)) *
        (this.boost ? 1.52 : 1) *
        (i.fire && !k.strafe ? 0.86 : 1) *
        (this.mud ? 1 - 0.48 * 0.5 ** k.boots : 1);
      p.walk = min(1, len);
      p.stride += dt * speed * p.walk * 0.052;
      p.idle = len || i.fire ? 0 : p.idle + dt;
      if (p.dash) this.move(p, p.da, dt * 890 * (1 + 0.25 * k.long));
      else if (len) this.move(p, a, dt * speed * p.walk);
      this.tickTalents(dt, i);
      if (i.reload) this.reload(true);
      if (i.fire && !p.dash && !p.reload && p.fire <= 1e-9) this.shoot();
      else if (!i.fire || p.dash || p.reload) p.fire = max(0, p.fire);
      if (!i.fire) p.spin = max(0, p.spin - dt * 2);
      if (!p.ammo && !p.reload && !this.buffs[7] && !this.buffs[13]) this.reload();
      this.nearDrop = null;
      for (const o of this.drops) {
        o.life -= dt;
        const d = dist(o, p);
        if (o.weapon) {
          if (!this.locked && d < 78 && (!this.nearDrop || d < dist(p, this.nearDrop))) this.nearDrop = o;
        } else if (d < 36) {
          this.power(o.id);
          o.life = 0;
        } else if (d < 66 + k.magnet * 95 + this.buffs[10] * 65)
          Object.assign(o, vec(o, angle(o, p), min(d, dt * 500)));
      }
      if (i.take && this.nearDrop) {
        let o = this.nearDrop;
        this.equip(o.id, o.rank);
        this.trigger('swap');
        if (this.k.handover && this.nearest(p, 130) && this.ready('handover', 6)) this.clearShots(p, 90);
        o.life = 0;
        this.message(this.gun.name);
        this.nearDrop = null;
      }
      for (let j = this.drops.length - 1; j >= 0; j--)
        if (this.drops[j].life <= 0) {
          const o = this.drops[j];
          if (o.weapon && o.id !== this.id && this.k.recycle && dist(o, p) < 180 && this.ready('recycle', 4))
            this.addShield(6);
          this.drops.splice(j, 1);
        }
    }
    step(dt, i = {}) {
      if (this.state !== 'play') return;
      if (this.freeze > 0) {
        this.freeze -= dt;
        return;
      }
      if (this.finish > 0) {
        this.bullets.length = 0;
        this.fields.length = 0;
        this.zones.length = 0;
        this.aux.lids = 0;
        this.finish -= dt;
        this.slow = this.finish;
        if (this.finish <= 0) {
          if (this.mode === 4 && this.bossKills < 8) {
            this.nextBoss = this.time + 2;
            this.pending++;
            this.heal(45);
            this.p.shield += 30;
          } else {
            this.end(true, 'Die Geschäftsleitung gibt Entwarnung.');
            return;
          }
        } else return;
      }
      this.time += dt;
      const p = this.p,
        k = this.k;
      for (const key of ['note', 'radioTime', 'comboTime', 'drone', 'burst', 'pace', 'zoom', 'slow', 'box'])
        this[key] = max(0, (this[key] || 0) - dt);
      if (!this.comboTime) this.combo = 0;
      for (let j = 0; j < 14; j++) this.buffs[j] = max(0, this.buffs[j] - dt);
      if (this.time >= this.boxAt) {
        this.box = 4;
        this.boxAt = this.time + 22;
      }
      this.heal((k.regen + (this.time - this.lastHurt > 4 ? k.purr * 3 : 0)) * dt);
      if (this.mode === 3 && this.time >= this.nextGun) {
        this.nextGun += 12;
        this.equip(this.nextWeapon(), 1);
        this.message(this.gun.name);
      }
      const world = dt * (this.slow > 0 ? 0.32 : this.buffs[3] ? 0.48 : 1);
      this.direct(dt);
      this.grid.reset();
      for (const e of this.enemies) if (!e.dead) this.grid.put(e);
      this.tickFields(world);
      this.tickZones(world);
      this.player(i, dt);
      this.horde(world);
      this.projectiles(dt, world);
      if (this.buffs[11] && !this.drone) {
        const e = this.nearest(p, 500);
        if (e) {
          this.link(vec(p, this.time * 3, 60), e, 55);
          this.drone = 0.21;
        }
      }
      let n = 0;
      for (const e of this.enemies) if (!e.dead) this.enemies[n++] = e;
      this.enemies.length = n;
      if (this.state !== 'play') return;
      this.handleMission(dt);
      if (this.state !== 'play' || this.finish > 0) return;
      if (this.practice) {
        this.p.hp = max(1, this.p.hp);
        this.xp = min(this.xp, this.need);
        if (this.practice.section === 'perks' && this.xp >= this.need && !this.previewed) {
          this.previewed = true;
          this.offer();
        }
        return;
      }
      if (this.pending) {
        this.pending--;
        this.offer();
      } else if (this.xp >= this.need) {
        this.level++;
        this.xp -= this.need;
        this.need = CT.levelCost(this.level);
        this.offer();
      }
    }
  }
  Object.assign(CT, { Game, random, daily, dailyRules, vec, angle, dist, clamp, tau, limit });
})();

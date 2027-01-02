/* Positions are in world units, Y increases upwards. Gameplay uses only the
   course seed, simulation ticks and player inputs. All cosmetic RNG is separate. */
((host) => {
  'use strict';
  const W = 400,
    H = 720,
    DT = 1 / 120,
    // 45 fixed ticks to the apex. Preserve the 144-unit rise and all item clearances.
    gravity = 2048,
    jump = 768,
    stride = 348;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wrap = (x) => ((x % W) + W) % W;
  const dx = (a, b) => wrap(a - b + 200) - 200;
  const powers = ['spring', 'prop', 'can', 'bubble', 'magnet', 'umbrella'];
  const names = [
    'WG-Sofa',
    'Fensterbank',
    'Wäscheboden',
    'Über den Dächern',
    'Wolkenküche',
    'Mondpicknick',
  ];
  function hash(s) {
    let h = 2166136261;
    for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  // TEDOODLE_FORKS · offsets from one fixed origin. A lane lasts for the
  // entry and two more jumps. Even the cross-lane jumps are within reach.
  const forks = [
    { hearts: [47, 76, 41], stars: [-57, -29, -64] },
    { hearts: [55, -49, 31], stars: [-49, 56, -74] },
    { hearts: [68, 42, -55], stars: [-36, -63, 49] },
    { hearts: [41, -62, -38], stars: [-63, 43, 66] },
  ];
  function zone(y, seed) {
    const h = y / 100;
    if (h < 500) return [40, 100, 180, 300, 450, 500].findIndex((v) => h < v);
    // All six rooms rotate. Start with a different room after the first picnic.
    const n = Math.floor(h / 100) - 5;
    return (n + (seed % 5)) % 6;
  }
  function center(p, t) {
    return wrap(p.x + p.amp * Math.sin(t * p.rate + p.phase));
  }
  const paw = 10, preview = 0.065;
  function contactAt(p, time, x, y, cx, vx, speed, foe = false) {
    const offset = dx(x, cx),
      w = foe ? 2 * (enemies[p.kind].rx - paw) : p.w;
    return {
      time, x, y, vx, speed, offset, w, kind: p.kind,
      id: foe ? p.row ?? p.kind : p.id,
      first: foe ? p.landed === undefined : !p.used,
      mid: Math.abs(offset) <= w / 6,
      support: clamp((w / 2 + paw - Math.abs(offset)) / (2 * paw), 0, 1),
    };
  }
  // Use the same descent scale as the integrator. The positive root is the
  // downward crossing, even if this tick also contains the apex. At exactly
  // 144 units the existing routes touch down as the descent starts (tau = 0).
  function crossing(path, p, foe, best) {
    const y0 = foe ? p.prevY + (p.kind === 'plane' ? 7 : 6) : p.y,
      rise = foe ? (p.y - p.prevY) / DT : 0,
      v = path.vy - rise / path.scale,
      disc = v * v + 2 * gravity * (path.y - y0) / path.scale;
    if (disc < -1e-7 || (Math.abs(disc) <= 1e-7 && v > 1e-7)) return best;
    const root = (v + Math.sqrt(Math.max(0, disc))) / gravity;
    if (root < -1e-10 || root > path.limit + 1e-10) return best;
    const tau = Math.max(0, root);
    // A stopped crown can still carry the paws during its final partial tick.
    if (foe && p.kind === 'cream' && tau >= p.prevStop - 1e-10) return best;
    const time = path.time + tau;
    if (best && best.contact.time < time) return best;
    const x = wrap(path.x + path.vx * tau),
      cx = foe ? wrap(p.prevX + dx(p.x, p.prevX) * tau / DT) : center(p, time),
      distance = Math.abs(dx(x, cx));
    if (foe ? distance >= enemies[p.kind].rx : distance > p.w / 2 + paw) return best;
    const contact = contactAt(p, time, x, y0 + rise * tau, cx, path.vx,
      (gravity * tau - path.vy) * path.scale, foe);
    if (best && best.contact.time === time) {
      const other = best.contact;
      if (other.support > contact.support) return best;
      if (other.support === contact.support) {
        const sameType = typeof other.id === typeof contact.id;
        if (sameType ? other.id <= contact.id : typeof other.id === 'number') return best;
      }
    }
    return { target: p, contact, foe };
  }
  function reachable(p, q) {
    // Conservative time left after a reversal, plus the full sweep of both platforms.
    const disc = jump * jump - 2 * gravity * (q.y - p.y);
    if (disc <= 0) return false;
    const seconds = (jump + Math.sqrt(disc)) / gravity;
    return Math.abs(dx(q.x, p.x)) + p.amp + q.amp + 18 <= stride * (seconds - 0.15);
  }
  // Coordinates describe the centre of the dangerous part, never the decorative wings or line.
  const enemies = {
    sock: {
      name: 'Socki',
      from: 100,
      warn: 1.25,
      span: 44,
      rise: 16,
      rx: 24,
      ry: 17,
      hint: 'Socki · Miau zieht die Socke hoch',
      help: 'Dianas Socke schwingt weit und schnell. Die erste kitzelt nur. Miau rollt sie ein.',
    },
    bird: {
      name: 'Trudi',
      from: 180,
      warn: 1,
      span: 38,
      rise: 52,
      rx: 28,
      ry: 21,
      hint: 'Trudi · Mit Miau verscheuchen',
      help: 'Trudi peilt dich beim Warnsignal an und stürzt sich dann in die Tiefe. Hüpf hinter ihr hoch oder verscheuche sie.',
    },
    plane: {
      name: 'Brummli',
      from: 300,
      warn: 1,
      span: 39,
      rise: 0,
      rx: 31,
      ry: 19,
      hint: 'Brummli · Von oben drauf!',
      help: 'Miau bremst Martins Flieger zwei Sekunden lang. Seine Flügel federn Ted auch während des Fluges hoch.',
    },
    cream: {
      name: 'Schäumli',
      from: 360,
      warn: 1.25,
      span: 0,
      rise: 64,
      rx: 26,
      ry: 17,
      hint: 'Schäumli · Miau macht ein Kissen',
      help: 'Nach drei Blasen schiesst der Schaum zweimal hoch. Miau macht den Schaum zwei Sekunden lang zum Kissen für einen Sprung.',
    },
    sardine: {
      name: 'Käpt’n Sardini',
      from: 450,
      warn: 1.25,
      span: 36,
      rise: 6,
      rx: 30,
      ry: 17,
      hint: 'Sardini · Miau rettet das Fischli',
      help: 'Die Dose verfolgt dich kurz und schnappt sich ein Bonusfischli. Miau oder der Magnet holen es zu Ted. Dein Vorrat bleibt sicher.',
    },
    vacuum: {
      name: 'Saugbert',
      from: 520,
      warn: 1.5,
      span: 52,
      rise: 46,
      rx: 30,
      ry: 21,
      hint: 'Saugbert · Ausweichen oder miauen',
      help: 'Saugbert zieht dich in kurzen Schüben zu sich. Miau legt seinen Rückwärtsgang ein.',
    },
  };
  function pace(y) {
    return y >= 120000 ? 1.55 : y >= 80000 ? 1.38 : y >= 30000 ? 1.18 : 1;
  }
  function foePosition(o, t) {
    const { span, rise } = enemies[o.kind];
    const u = t * o.speed;
    let a = 0,
      b = 0;
    if (o.kind === 'sock') {
      a = Math.sin(6.4 * u);
      b = a * a;
    } else if (o.kind === 'bird') {
      // Lock the dive point during the warning, within the checked flight corridor.
      const arc = Math.cos(u * 2.6);
      b = arc * arc;
      a = (o.aim ?? 0) * (1 - Math.abs(arc)) + arc;
    } else if (o.kind === 'plane') {
      a = Math.cos(u * 3.25);
      b = a * a;
    } else if (o.kind === 'cream') {
      const start = u < 0.8 ? 0.08 : 0.94;
      b = Math.sin(Math.PI * clamp((u - start) / 0.66, 0, 1)) ** 2;
    } else if (o.kind === 'sardine') {
      a = (o.chase ?? 0) / span;
      b = 0.5 - 0.5 * Math.cos(5 * u);
    } else {
      a = 1 - 2 * Math.min(1, u / 2.55);
      b = 1 - a * a;
    }
    return { x: wrap(o.homeX + o.side * span * a), y: o.homeY + rise * b };
  }
  function makeFoe(kind, homeX, homeY, side = 1) {
    const o = {
      kind,
      homeX,
      homeY,
      speed: pace(homeY - 44),
      side,
      age: 0,
      time: 0,
      stop: 0,
      gone: false,
      exit: 0,
      phase: 'waiting',
    };
    return Object.assign(o, foePosition(o, 0));
  }
  // Keep the entire swept shape away from the main landing corridor. Test in wrapped
  // coordinates, including the travel of a moving platform and the two following rows.
  function clearLane(kind, x, y, nearby) {
    const spec = enemies[kind];
    for (const pad of nearby) {
      const gap = pad.y - y;
      if (gap < -202 || gap > spec.rise + 48) continue;
      if (pad.wind && gap >= -76) return false;
      const room = Math.abs(dx(pad.x, x)) - spec.span - pad.amp;
      if (pad.bonus) {
        if (gap >= -45 && room < pad.w / 2 + 17) return false;
      } else {
        const buffer = gap >= -64 ? Math.max(64, pad.w / 2 + 24) : 52;
        if (room < buffer) return false;
      }
    }
    return true;
  }
  class Game {
    constructor(seed = 1, record = 0, classic = false, single = false) {
      this.classic = classic;
      this.pending = [];
      this.lastSock = this.lastFoe = 0;
      this.metSock = false;
      this.partner = null;
      this.vacuumBlock = -1;
      this.lastKitchen = '';
      this.seed = this.rng = seed >>> 0;
      this.time = this.ticks = this.rem = this.top = this.y = this.vx = this.fish = 0;
      this.camera = -145;
      this.x = 200;
      this.vy = jump;
      this.from = 0;
      this.force = jump;
      this.events = [];
      this.pads = [];
      this.fishes = [];
      this.foes = [];
      this.stage = 0;
      this.picnic = 0;
      this.gone = false;
      this.transit = 0;
      this.maxLives = single ? 1 : 3;
      this.lives = this.maxLives;
      this.healing = 0;
      this.defeatedBy = null;
      this.netCharge =
        this.combo =
        this.bestCombo =
        this.rescues =
        this.stuns =
        this.landings =
        this.picked =
          0;
      this.wraps = 0;
      this.used = 0;
      this.highestPad = 0;
      this.record = record;
      this.recorded = false;
      this.effects = { magnet: 0, bubble: 0, prop: 0, can: 0, umbrella: 0 };
      this.queue = '';
      this.freeze = 0;
      this.wave = 0;
      this.note = null;
      this.hit = 0;
      this.meowWait = 0;
      this.net = null;
      this.nextItem = 8;
      this.nextFork = 16;
      this.fork = null;
      this.trail = null;
      this.trailsFinished = 0;
      this.clearUntil = 0;
      this.bag = [];
      this.stand = null;
      this.contact = this.approach = null;
      this.wind = 0;
      this.knock = 0;
      this.last = this.pad(0, 200, 0, 164, 'home', 0);
      this.pads.push(this.last);
      this.extend();
      this.emit('start');
    }
    random() {
      let n = (this.rng = (this.rng + 0x6d2b79f5) >>> 0);
      n = Math.imul(n ^ (n >>> 15), n | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    }
    int(n) {
      return Math.floor(this.random() * n);
    }
    emit(type, props = {}) {
      this.events.push({ type, time: this.time, ...props });
    }
    drain() {
      const result = this.events;
      this.events = [];
      return result;
    }
    get height() {
      return Math.floor(this.top / 100);
    }
    roomAt(y) {
      return zone(y, this.seed);
    }
    pad(id, x, y, w, kind, amp) {
      return {
        id,
        x,
        y,
        w,
        kind,
        amp,
        phase: this.random() * 6.28,
        rate: 1.1 + this.random() * 0.58,
        used: false,
        landed: -10,
        vanish: 0,
        bonus: false,
        zone: zone(y, this.seed),
      };
    }
    item() {
      if (!this.bag.length) {
        const a = powers.slice(1);
        if (this.nextItem > 8) a.push('spring');
        for (let i = a.length - 1; i > 0; i--) {
          let j = this.int(i + 1);
          [a[j], a[i]] = [a[i], a[j]];
        }
        if (this.nextItem === 8) a.push('spring');
        this.bag = a;
      }
      return this.bag.pop();
    }
    // Keep the landing above the sofa under Ted. Vary the direction, the
    // turning point and stride of the first six steps without a global RNG.
    opening(id) {
      const roll = hash(this.seed + '/sofa/' + id);
      if (id === 1) return (roll % 25) - 12;
      const pattern = hash(this.seed + '/turn');
      const direction = (pattern & 1 ? -1 : 1) * (id >= 3 + (pattern % 3) && id < 6 ? -1 : 1);
      return direction * (40 + (roll % 38));
    }
    startFork(id, last) {
      const roll = hash(this.seed + '/stars/' + id);
      this.fork = {
        id,
        origin: wrap(last.x + (roll % 29) - 14),
        side: roll & 16 ? -1 : 1,
        pattern: forks[(roll >>> 8) % forks.length],
        exit: ((roll >>> 16) % 81) - 40,
      };
      this.nextFork = id + 10 + ((roll >>> 24) % 6);
    }
    make() {
      // Publish all three pairs and their common landing together. Generation
      // can stop after any call without leaving a star pointing into empty air.
      do this.makeRow(); while (this.fork);
    }
    makeRow() {
      const last = this.last,
        id = last.id + 1,
        difficulty = Math.min(last.y / 100000, 1);
      const gift = id === this.nextItem;
      // A normal jump reaches 144 units. Keep the row above an item beyond that
      // apex so it cannot intercept a player on the way down to the item.
      const spacing = id <= 8 ? 74 + this.int(5) : 52 + Math.round(difficulty * 31) + this.int(27);
      // A four-row window contains no pickups, gusts or active flight exits.
      if (id >= this.nextFork && this.nextItem > id + 3 && !last.power && !last.wind &&
          !last.amp && (id === 16 || last.y >= this.clearUntil)) this.startFork(id, last);
      const fork = this.fork;
      const step = fork ? id - fork.id : -1;
      // The entry clears the previous jump's apex. The common landing above a
      // chimney must also be the first pad crossed on the way back down.
      const up = fork ? (step === 0 ? 94 : step === 3 ? 86 : 76 + spacing % 7)
        : gift || last.power || last.join ? Math.max(74, spacing) : spacing;
      const y = last.y + up,
        z = zone(y, this.seed);
      const calm = !!fork || id < 9 || gift || id % 13 === 0 || y < this.clearUntil || z !== last.zone;
      const horizontal =
        fork
          ? dx(fork.origin + fork.side * (step === 3 ? fork.exit : fork.pattern.hearts[step]), last.x)
          : id < 7
          ? this.opening(id)
          : (this.int(2) ? 1 : -1) * (40 + this.int(52 + Math.floor(18 * difficulty)));
      const moving = !calm && (z === 1 || z === 2) && this.int(3) === 0;
      let kind = moving ? (z === 1 ? 'plant' : 'basket') : this.int(4) === 0 ? 'board' : 'soft';
      let amp = moving ? 12 + this.int(9) : 0;
      let w = calm ? 124 : 104 - Math.round(difficulty * 23) - this.int(12);
      if (fork && step < 3) w = 100 - Math.round(difficulty * 18);
      const pad = this.pad(id, wrap(last.x + horizontal), y, w, kind, amp);
      pad.safe = true;
      if (!reachable(last, pad)) {
        pad.x = wrap(last.x + Math.sign(horizontal) * 57);
        pad.amp = 0;
        pad.kind = 'soft';
      }
      if (!reachable(last, pad)) {
        pad.x = last.x;
        pad.kind = 'board';
        pad.w = 125;
      }
      if (gift) {
        pad.power = this.item();
        this.nextItem += 12 + this.int(7);
        if (['can', 'prop', 'spring'].includes(pad.power))
          this.clearUntil = y + { can: 1550, prop: 1790, spring: 520 }[pad.power];
      }
      if (!calm && z === 3 && id % 11 === 3) {
        pad.wind = this.int(2) ? 1 : -1;
      }
      this.pads.push(pad);
      if (id > 1 && !gift && id % 3 !== 0) this.fishes.push({ pad, y: y + 27, offset: 0, value: 1 });
      if (fork && step < 3) {
        pad.fork = fork.id;
        pad.leg = step + 1;
        const type = z === 4 ? 'foam' : z === 3 && step === 2 ? 'vent' :
          z === 2 ? 'box' : z === 1 && step === 1 ? 'plant' : 'soft';
        const x = wrap(fork.origin + fork.side * fork.pattern.stars[step]);
        const bonus = this.pad(-id, x, y, 64, type, type === 'plant' ? 6 : 0);
        Object.assign(bonus, { bonus: true, fork: fork.id, leg: step + 1, next: step === 2 ? id + 1 : -id - 1 });
        this.pads.push(bonus);
        for (let i = -1; i <= 1; i++)
          this.fishes.push({ pad: bonus, y: y + (i ? 30 : 40), offset: i * 19, value: 1 });
      } else if (fork) {
        pad.join = fork.id;
        this.fork = null;
      }
      // The classic and six-opponent versions use the same course stream.
      const oldSlot = !calm && z >= 3 && id % 7 === 2 && !pad.wind && !moving;
      const roll = oldSlot ? this.random() : hash(this.seed + '@' + id) / 4294967296;
      const side = horizontal > 0 ? -1 : 1;
      if (this.classic && oldSlot) {
        const legacy = makeFoe(z === 3 ? 'bird' : 'plane', pad.x, y + 44, side);
        legacy.classicPhase = roll * 6.28;
        legacy.x = wrap(pad.x + side * 168);
        this.foes.push(legacy);
      } else if (!this.classic) {
        // Check the full swept corridor, including approaching forks.
        while (this.pending.length && this.pending[0].pad.id <= id - 3) this.placeFoe(this.pending.shift());
        if (
          !calm &&
          !pad.wind &&
          !moving &&
          (oldSlot || z === 2 || y >= 50000)
        )
          this.pending.push({ pad, side, roll, oldSlot });
      }
      this.last = pad;
    }
    placeFoe({ pad, side, roll, oldSlot }) {
      const { id, zone: z, y } = pad;
      const gap = id - this.lastFoe;
      const pair = y >= 50000 && this.partner && gap <= 2;
      if (!pair && gap < (y >= 120000 ? 4 : y >= 80000 ? 5 : 7)) return;
      const block = Math.floor(y / 10000);
      const options = [];
      if (y >= 52000 && id % 7 === 2 && this.vacuumBlock !== block) options.push('vacuum');
      if (z === 2 && id - this.lastSock >= 12) options.push('sock');
      if (oldSlot) {
        if (z === 3) options.push('bird');
        if (z === 4) options.push(y >= 36000 && this.lastKitchen === 'plane' ? 'cream' : 'plane');
        if (z === 5) options.push('sardine');
      }
      if (y >= 50000 && (pair || id % (y >= 120000 ? 4 : 6) === 0)) {
        const kinds = ['plane', 'bird', 'cream', 'sardine'].filter((kind) => !pair || kind !== this.partner);
        options.push(kinds[Math.floor(roll * kinds.length)]);
      }
      if (!options.length) return;
      const nearby = this.pads.slice(-16);
      for (const kind of options) {
        if (pair && kind === this.partner) continue;
        const cy = y + 44;
        // Approach the edge of the safe lane in later rooms. Skip crowded encounters.
        const offset = y < 30000 ? 174 : enemies[kind].span + (y < 80000 ? 90 : 70);
        for (let n = 0; n < 31; n++) {
          const x = wrap(
            pad.x + side * (offset + Math.round(roll * 32) + (n % 2 ? -1 : 1) * Math.ceil(n / 2) * 8),
          );
          if (!clearLane(kind, x, cy, nearby)) continue;
          const o = makeFoe(kind, x, cy, side);
          o.row = id;
          if (kind === 'vacuum') this.vacuumBlock = block;
          if (kind === 'sock') this.lastSock = id;
          if (kind === 'cream' || kind === 'plane') this.lastKitchen = kind;
          if (kind === 'sardine') {
            o.loot = { pad, y: cy - 56, offset: dx(x, pad.x), value: 1 };
            this.fishes.push(o.loot);
          }
          const pairChance = y >= 120000 ? 1 : y >= 80000 ? 0.65 : 0.35;
          this.partner = !pair && y >= 50000 && roll < pairChance ? kind : null;
          this.lastFoe = id;
          this.foes.push(o);
          return;
        }
      }
    }
    extend() {
      while (this.last.y < this.top + 2000) this.make();
      if (this.pads[0].y < this.camera - 185) {
        const keep = this.camera - 90;
        this.pads = this.pads.filter((p) => p.y > keep);
        this.fishes = this.fishes.filter((o) => !o.taken && (o.y > keep || o.fy > keep));
        this.foes = this.foes.filter((o) => (!o.gone || o.exit > 0) && o.y > keep);
      }
    }
    meow(aimX = this.x, aimY = this.y + 340) {
      if (this.gone || this.meowWait > 0) return false;
      this.meowWait = 1.2;
      this.wave = 0.49;
      this.waveX = this.x;
      this.waveY = this.y + 25;
      // The nearby wave works in every direction. A sung note also travels
      // towards the tapped point, in world coordinates even as the camera rises.
      const angle = Math.atan2(aimX - this.x, Math.max(40, aimY - this.waveY));
      this.note = {
        x: this.x,
        y: this.waveY,
        vx: 1120 * Math.sin(angle),
        vy: 1120 * Math.cos(angle),
        left: 0.74,
      };
      this.emit('meow');
      for (const o of this.foes)
        if (!o.gone && Math.hypot(dx(o.x, this.x), o.y - this.y - 25) <= 205) this.shoo(o);
      return true;
    }
    depart(o, reason) {
      o.gone = true;
      o.phase = 'exit';
      o.reason = reason;
      o.exit = 0.68;
      if (o.loot && !o.loot.taken && o.loot.fx === undefined) {
        if (reason === 'shoo') {
          o.loot.fx = o.homeX;
          o.loot.fy = o.loot.y;
        } else o.loot.taken = true;
      }
    }
    shoo(o) {
      if (o.gone || o.stop > 0) return;
      if (o.kind === 'plane' || o.kind === 'cream') {
        o.stop = 2;
        o.phase = 'stopped';
        if (o.kind === 'cream') o.y = o.homeY;
      } else this.depart(o, 'shoo');
      if (!o.counted) {
        this.stuns++;
        o.counted = true;
      }
      this.emit('shoo', { kind: o.kind, x: o.x, y: o.y });
    }
    sing() {
      const n = this.note;
      if (!n) return;
      n.x = wrap(n.x + n.vx * DT);
      n.y += n.vy * DT;
      n.left -= DT;
      if (n.left <= 0 || n.y > this.camera + H + 12) {
        this.note = null;
        return;
      }
      for (const o of this.foes) {
        if (o.gone || o.stop > 0 || Math.hypot(dx(n.x, o.x), n.y - o.y) > 33) continue;
        this.shoo(o);
        this.note = null;
        return;
      }
      for (const f of this.fishes) {
        if (f.taken || Math.abs(n.y - (f.fy ?? f.y)) > 20) continue;
        const x = f.fx ?? wrap(center(f.pad, this.time) + f.offset),
          y = f.fy ?? f.y;
        if (Math.hypot(dx(n.x, x), n.y - y) < 20) this.takeFish(f, x, y);
      }
    }
    takeFish(f, x, y) {
      f.taken = true;
      this.fish += f.value;
      this.emit('fish', { x, y, bite: this.effects.magnet > 0 && this.fish % 5 === 0 });
    }
    activate(k) {
      const e = this.effects;
      if (k === 'spring') {
        this.force = jump * Math.sqrt(2.2);
        this.vy = this.force;
      } else {
        if (['prop', 'can', 'umbrella'].includes(k)) {
          if (this.flight && this.flight !== k) {
            this.queue = k;
            this.emit('queue', { kind: k });
            return;
          }
          this.flight = k;
        }
        e[k] = { prop: 3, can: 1.6, umbrella: 3, magnet: 8, bubble: 12 }[k];
      }
      this.emit('power', { kind: k });
    }
    // TEDOODLE_STAR_TRAIL · only actual landings count. A player may switch
    // lanes or skip a step at any time, keeping all collected fish.
    followTrail(p, first) {
      const before = this.trail;
      if (p.fork) {
        if (!first && before?.pad === p.id) return;
        const linked = p.leg === 1 || (before?.fork === p.fork && before.stars === p.leg - 1);
        const stars = first && p.bonus && linked ? p.leg : 0;
        this.trail = { pad: p.id, fork: p.fork, leg: p.leg, stars, bonus: p.bonus };
        if (stars) this.emit('star', { amount: stars });
        return;
      }
      this.trail = null;
      if (first && p.join && before?.fork === p.join && before.stars === 3) {
        this.trailsFinished++;
        this.fish += 3;
        this.emit('trail', { amount: 3, x: this.x, y: p.y });
      }
    }
    bounce(p, contact = contactAt(p, this.time, this.x, p.y, center(p, this.time), this.vx, Math.max(0, -this.vy))) {
      const { first, mid, time, x, y } = contact;
      this.contact = p.contact = contact;
      this.approach = null;
      this.x = x;
      this.y = p.y;
      this.from = p.y;
      this.vy = this.force = jump;
      this.stand = p;
      this.freeze = 3 * DT;
      p.landed = time;
      p.used = true;
      if (p.kind === 'box' || p.kind === 'foam') p.vanish = time + 0.12;
      if (this.effects.umbrella > 0) {
        if (this.effects.umbrella === 1) this.emit('expire', { kind: 'umbrella' });
        if (--this.effects.umbrella === 0) this.flight = '';
      }
      if (!this.flight && this.queue) {
        const k = this.queue;
        this.queue = '';
        this.activate(k);
      }
      if (first) {
        this.landings++;
        if (p.id > 0) this.highestPad = Math.max(p.id, this.highestPad);
        this.combo = mid ? this.combo + 1 : 0;
        this.bestCombo = Math.max(this.combo, this.bestCombo);
        if (mid && !p.bonus && this.lives < this.maxLives) this.healing++;
        if (this.healing === 5) {
          this.healing = 0;
          this.lives++;
          this.emit('heal', { x, y, time, contact });
        }
        if (mid && !p.bonus && this.netCharge < 3) {
          this.netCharge++;
          this.emit('stitch', { amount: this.netCharge, x, y, time, contact });
        }
        if (p.id === 4) this.emit('martin');
      } else this.combo = 0;
      this.followTrail(p, first);
      this.emit('land', { x, y, time, contact, kind: p.kind, mid: first && mid });
      if (first && p.power) {
        this.used |= 1 << powers.indexOf(p.power);
        this.picked++;
        this.activate(p.power);
      }
      if (p.kind === 'vent') {
        // A short chimney lift reaches 156 units, below the next two rows (160+).
        this.vy = this.force = jump * (p.fork || p.short ? 1.04 : 1.3);
        this.emit('vent');
      }
      // Once the paws touch, only the surface moves them through the rest
      // of the tick. Preserve the contact offset, even on the outermost edge.
      if (p.amp && time < this.time) this.x = wrap(center(p, this.time) + contact.offset);
    }
    reserve() {
      // End each powered climb above two predictable cushions. Their locations
      // are fixed by the seed and never rewritten after becoming visible.
      this.transit = 0.86;
      // Give half a second for steering even when flight ends just above a cushion.
      this.vy = gravity / 4;
      this.from = this.y;
      this.force = jump;
    }
    timers() {
      const tick = (v) => (v <= DT + 1e-8 ? 0 : v - DT);
      this.meowWait = tick(this.meowWait);
      this.wave = tick(this.wave);
      this.hit = tick(this.hit);
      this.knock = tick(this.knock);
      this.transit = tick(this.transit);
      for (const k of ['prop', 'can', 'bubble', 'magnet']) {
        const left = this.effects[k];
        if (!left) continue;
        const v = (this.effects[k] = tick(left));
        if (left > 1 + 1e-8 && v <= 1 + 1e-8) this.emit('warning', { kind: k });
        if (!v) {
          this.emit('expire', { kind: k });
          if (this.flight === k) {
            this.flight = '';
            this.reserve();
          }
        }
      }
      if (this.net && this.net.until <= this.time) this.net = null;
    }
    // The preview continues the current velocity for at most 65 ms. It only
    // guides the pose. Every tick rechecks the actual integrated path.
    resolveContact(path) {
      let best = null;
      this.approach = null;
      if (this.vy < 0) {
        if (!path.foesOnly) {
          const low = path.y + (path.vy - gravity * path.limit / 2) * path.limit * path.scale,
            high = path.y + Math.max(0, path.vy) ** 2 * path.scale / (2 * gravity);
          for (const p of this.pads) {
            if (p.vanish || p.y < low - 1e-7 || p.y > high + 1e-7) continue;
            best = crossing(path, p, false, best);
          }
        }
        if (!this.transit && !this.hit && !this.effects.can && !this.effects.prop && !this.freeze) {
          for (const o of this.foes) {
            if (o.gone || (o.phase !== 'active' && o.phase !== 'stopped')) continue;
            if (o.kind === 'plane' || (o.kind === 'cream' && o.phase === 'stopped'))
              best = crossing(path, o, true, best);
          }
        }
      }
      if (best && best.contact.time > this.time + 1e-10) {
        this.approach = best.contact;
        best = null;
      }
      // Only count a seam crossing that happened before the paws stopped.
      const endX = best ? best.contact.x : this.x;
      if (Math.abs(endX - path.x) > W / 2) {
        this.wraps |= endX > path.x ? 1 : 2;
        this.emit('wrap');
      }
      if (!best) return;
      const { target, contact, foe } = best;
      if (!foe) return this.bounce(target, contact);
      const { x, y, time, kind } = contact;
      this.contact = target.contact = contact;
      this.x = x;
      this.y = this.from = y;
      this.vy = this.force = jump;
      if (kind === 'plane') {
        target.stop = Math.max(target.stop, 1);
        target.phase = 'stopped';
        target.landed = time;
        target.x = wrap(x - contact.offset);
      } else this.depart(target, 'pop');
      this.emit('stomp', { kind, x, y, time, contact });
    }
    updateFoes(previousY = this.y, path = null) {
      for (const o of this.foes) {
        if (o.gone) {
          o.exit = Math.max(0, o.exit - DT);
          continue;
        }
        const spec = enemies[o.kind];
        if (o.phase === 'waiting') {
          // Approach from below. During a powered climb wait until steering is free.
          if (o.homeY > this.top + 260 || this.effects.can || this.effects.prop || this.transit) continue;
          if (o.homeY < this.y - 65) {
            this.depart(o, 'miss');
            continue;
          }
          const limit = o.homeY - 44 >= 50000 ? 2 : 1;
          const busy = this.foes.filter((f) => !f.gone && f.phase !== 'waiting');
          if (busy.length >= limit) {
            const passed = busy.find((f) => f.y < this.y - 90);
            if (!passed) continue;
            this.depart(passed, 'miss');
          }
          if (o.kind === 'sock') {
            o.practice = !this.metSock;
            this.metSock = true;
          }
          if (o.kind === 'bird') o.aim = clamp(dx(this.x, o.homeX) * o.side / spec.span, -1, 1);
          o.phase = 'warn';
          this.emit('foe', { kind: o.kind, practice: o.practice });
        }
        o.age += DT;
        if (o.phase === 'warn') {
          if (o.age + 1e-8 < spec.warn) continue;
          o.phase = 'active';
          this.emit('approach', { kind: o.kind });
        }
        o.prevX = o.x;
        o.prevY = o.y;
        o.prevStop = o.stop;
        if (o.stop > 0) {
          o.stop = o.stop <= DT + 1e-8 ? 0 : o.stop - DT;
          if (!o.stop) {
            if (o.kind === 'cream') continue; // Retire it after testing the swept contact.
            o.phase = 'active';
            this.emit('approach', { kind: o.kind });
          }
        } else {
          o.time += DT;
          if (o.classicPhase !== undefined) {
            o.classicPhase += DT * (o.kind === 'plane' ? 2.24 : 1.64);
            o.x = wrap(o.homeX + o.side * (157 + 32 * Math.sin(o.classicPhase)));
          } else {
            if (o.kind === 'sardine' && o.time <= 1) {
              const step = 65 * o.speed * DT;
              o.chase = clamp((o.chase ?? 0) + o.side * clamp(dx(this.x, o.x), -step, step), -spec.span, spec.span);
            }
            const position = foePosition(o, o.time);
            o.x = position.x;
            o.y = position.y;
          }
          if (o.kind === 'sardine') {
            if (o.loot && !o.loot.taken && o.loot.fx === undefined)
              o.loot.y = o.homeY - 56 + Math.min(1, o.time / 1.5) * 52;
            if (o.time >= 1.5) {
              this.depart(o, 'away');
              continue;
            }
          }
          if ((o.kind === 'sock' || o.kind === 'vacuum') && o.time * o.speed >= 2.55) {
            this.depart(o, 'away');
            continue;
          }
          if (o.kind === 'cream' && o.time * o.speed >= 1.6) {
            this.depart(o, 'pop');
            continue;
          }
        }
      }
      if (path) {
        this.resolveContact(path);
        this.collect();
      } else if (this.vy < 0 && previousY > this.y) {
        // Standalone encounter callers supply both endpoint heights.
        this.resolveContact({
          x: this.x, y: previousY, vx: 0, vy: (this.y - previousY) / DT + gravity * DT / 2,
          time: this.time - DT, scale: 1, limit: DT, foesOnly: true,
        });
      }
      for (const o of this.foes)
        if (o.kind === 'cream' && o.phase === 'stopped' && !o.stop) this.depart(o, 'pop');
      if (this.transit || this.effects.can || this.effects.prop || this.freeze > 0 || this.hit) return;
      for (const o of this.foes) {
        if (o.gone || o.phase !== 'active' || o.stop > 0) continue;
        const spec = enemies[o.kind];
        if (o.kind === 'vacuum' && !this.effects.bubble) {
          const distance = dx(o.x, this.x);
          if (Math.abs(distance) < 115 && Math.abs(this.y + 19 - o.y) < 82) {
            const pulse = 0.55 + 0.45 * Math.cos(12 * o.time * o.speed);
            this.x = wrap(this.x + Math.sign(distance) * 86 * pulse * o.speed * DT);
          }
        }
        if (Math.abs(dx(this.x, o.x)) >= spec.rx) continue;
        if (Math.abs(this.y + 19 - o.y) > spec.ry) continue;
        if (o.practice) {
          this.depart(o, 'tickle');
          this.emit('tickle', { kind: o.kind, x: o.x, y: o.y });
          continue;
        }
        this.hit = 1.5;
        if (this.effects.bubble) {
          this.effects.bubble = 0;
          this.emit('pop', { x: this.x, y: this.y + 22 });
        } else {
          this.lives--;
          this.knock = 0.18;
          this.vx = dx(this.x, o.x) < 0 ? -188 : 188;
          this.vy = Math.min(70, this.vy);
          this.emit('hit', { kind: o.kind, x: this.x, y: this.y + 24 });
          if (!this.lives) {
            this.defeatedBy = o.kind;
            this.gone = true;
            this.emit('over');
            return;
          }
        }
        return;
      }
    }
    collect() {
      for (const f of this.fishes) {
        if (f.taken || (f.fx === undefined && Math.abs(f.y - this.y) > 215)) continue;
        const x = f.fx ?? wrap(center(f.pad, this.time) + f.offset),
          y = f.fy ?? f.y;
        const a = dx(this.x, x),
          b = this.y + 22 - y,
          d = Math.hypot(a, b);
        if ((this.effects.magnet && d <= 140) || f.fx !== undefined) {
          const q = Math.min(1, (690 * DT) / (d || 1));
          const bend = Math.min(0.21, d / 600);
          f.fx = wrap(x + q * (a - b * bend));
          f.fy = y + q * (b + a * bend);
        }
        if (d < 28) this.takeFish(f, x, y);
      }
    }
    step(dt, axis = 0) {
      if (this.gone || !Number.isFinite(dt) || dt <= 0) return;
      this.rem += dt;
      axis = Number.isFinite(axis) ? clamp(axis, -1, 1) : 0;
      while (!this.gone && this.rem + 1e-10 >= DT) {
        this.rem -= DT;
        this.tick(axis);
      }
    }
    tick(axis) {
      const t0 = this.time;
      this.time = ++this.ticks * DT;
      this.timers();
      this.sing();
      this.wind = 0;
      if (this.freeze > 0) {
        this.freeze = this.freeze <= DT + 1e-8 ? 0 : this.freeze - DT;
        if (this.stand)
          this.x = wrap(this.x + dx(center(this.stand, this.time), center(this.stand, this.time - DT)));
        if (!this.freeze) {
          const contact = this.stand ? this.contact : null;
          this.stand = null;
          this.emit('jump', { contact, kind: contact?.kind });
        }
        return;
      }
      const e = this.effects,
        path = { x: this.x, y: this.y, vy: this.vy, time: t0, scale: 1, limit: DT + preview };
      for (const p of this.pads)
        if (p.wind && this.y > p.y - 60 && this.y < p.y + 40) this.wind = p.wind * 57;
      if (!this.knock) {
        const target = axis * stride,
          change = (axis ? 4350 : 5200) * DT;
        this.vx += clamp(target - this.vx, -change, change);
      }
      this.x = wrap(this.x + (this.vx + this.wind) * DT);
      path.vx = dx(this.x, path.x) / DT;
      if (e.prop || e.can) {
        this.vy = e.can ? 724 : 448;
        this.y += this.vy * DT;
      } else {
        this.vy -= gravity * DT;
        if (this.vy < 0 && e.umbrella) path.scale = 0.5;
        this.y += (this.vy + (gravity * DT) / 2) * DT * path.scale;
      }
      this.updateFoes(path.y, path);
      if (this.gone) return;
      this.top = Math.max(this.top, this.y);
      this.camera = Math.max(this.camera, this.top - 338);
      if (!this.recorded && this.record > 0 && this.height > this.record) {
        this.recorded = true;
        this.emit('record');
      }
      const current = this.roomAt(this.top),
        round = Math.floor(this.height / 500);
      if (current !== this.stage || round !== this.picnic) {
        this.stage = current;
        this.picnic = round;
        this.emit('stage', { stage: current, round });
      }
      if (this.y < this.camera + 48 && this.vy < 0 && this.netCharge === 3) {
        this.netCharge = 0;
        this.approach = null;
        this.rescues++;
        this.combo = 0;
        this.net = { x: this.x, y: this.y, until: this.time + 0.65 };
        this.freeze = 0.11;
        this.from = this.y;
        this.vy = this.force = Math.sqrt(2 * gravity * 330);
        this.emit('net', { x: this.x, y: this.y });
        this.transit = 0.74;
      }
      if (this.y < this.camera - 38) {
        this.gone = true;
        this.emit('over');
      }
      this.extend();
    }
  }
  const api = {
    Game,
    enemies,
    makeFoe,
    foePosition,
    clearLane,
    W,
    H,
    jump,
    gravity,
    stride,
    powers,
    names,
    hash,
    zone,
    wrap,
    dx,
    center,
    reachable,
  };
  if (typeof module !== 'undefined') module.exports = api;
  if (host) host.JumpGame = api;
})(typeof window === 'undefined' ? null : window);

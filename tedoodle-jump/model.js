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
  function reachable(p, q) {
    // Conservative time left after a reversal, plus the full sweep of both platforms.
    const disc = jump * jump - 2 * gravity * (q.y - p.y);
    if (disc <= 0) return false;
    const seconds = (jump + Math.sqrt(disc)) / gravity;
    return Math.abs(dx(q.x, p.x)) + p.amp + q.amp + 18 <= stride * (seconds - 0.15);
  }
  class Game {
    constructor(seed = 1, record = 0) {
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
      this.hearts =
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
      this.clearUntil = 0;
      this.bag = [];
      this.stand = null;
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
      this.events.push({ type, ...props });
    }
    drain() {
      const result = this.events;
      this.events = [];
      return result;
    }
    get height() {
      return Math.floor(this.top / 100);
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
    make() {
      const last = this.last,
        id = last.id + 1,
        difficulty = Math.min(last.y / 100000, 1);
      const gift = id === this.nextItem;
      // A normal jump reaches 144 units. Keep the row above an item beyond that
      // apex so it cannot intercept a player on the way down to the item.
      const spacing = id <= 8 ? 74 + this.int(5) : 52 + Math.round(difficulty * 31) + this.int(27);
      const up = gift || last.power ? Math.max(74, spacing) : spacing;
      const y = last.y + up,
        z = zone(y, this.seed);
      const calm = id < 9 || gift || id % 13 === 0 || y < this.clearUntil || z !== last.zone;
      const horizontal =
        id < 7
          ? [0, 0, 52, 61, -66, -72, 49][id]
          : (this.int(2) ? 1 : -1) * (40 + this.int(52 + Math.floor(18 * difficulty)));
      const moving = !calm && (z === 1 || z === 2) && this.int(3) === 0;
      let kind = moving ? (z === 1 ? 'plant' : 'basket') : this.int(4) === 0 ? 'board' : 'soft';
      let amp = moving ? 12 + this.int(9) : 0;
      let w = calm ? 124 : 104 - Math.round(difficulty * 23) - this.int(12);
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
      if (!calm && id % 3 === 1 && !moving && !pad.wind) {
        const side = horizontal > 0 ? -1 : 1;
        const bonusKind =
          z === 4 ? 'foam' : z === 3 ? 'vent' : z === 2 ? 'box' : z === 1 ? 'plant' : 'soft';
        const b = this.pad(-id, wrap(last.x + side * 94), y, 69, bonusKind, bonusKind === 'plant' ? 13 : 0);
        b.bonus = true;
        // A side route is admitted one row later, after both neighbours are known.
        this.branch = { start: last, alt: b };
      }
      if (this.branch && this.branch.alt.y < y) {
        const { start, alt } = this.branch;
        const preferred = alt.x;
        let found = false;
        for (let i = 0; i < 80; i++) {
          alt.x = wrap(preferred + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 5);
          if (Math.abs(dx(alt.x, last.x)) < (alt.w + last.w) / 2 + alt.amp + last.amp + 14) continue;
          if (!reachable(start, alt) || !reachable(alt, pad)) continue;
          found = true;
          break;
        }
        if (found) {
          this.pads.splice(this.pads.length - 1, 0, alt);
          for (let i = -1; i <= 1; i++)
            this.fishes.push({
              pad: alt,
              y: alt.y + 30 + (1 - Math.abs(i)) * 10,
              offset: i * 19,
              value: 1,
            });
        }
        this.branch = null;
      }
      if (!calm && z >= 3 && id % 7 === 2 && !pad.wind && !moving && !this.branch) {
        const side = horizontal > 0 ? -1 : 1;
        this.foes.push({
          pad,
          y: y + 44,
          kind: z === 3 ? 'bird' : 'plane',
          side,
          phase: this.random() * 6.28,
          stop: 0,
          gone: false,
          age: 0,
          warned: false,
          x: wrap(pad.x + side * 168),
        });
      }
      this.last = pad;
    }
    extend() {
      while (this.last.y < this.top + 2000) this.make();
      if (this.pads[0].y < this.camera - 185) {
        const keep = this.camera - 90;
        this.pads = this.pads.filter((p) => p.y > keep);
        this.fishes = this.fishes.filter((o) => !o.taken && o.y > keep);
        this.foes = this.foes.filter((o) => !o.gone && o.y > keep);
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
    shoo(o) {
      if (o.kind === 'bird') o.gone = true;
      else o.stop = 2;
      this.stuns++;
      this.emit('shoo', { x: o.x, y: o.y });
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
    bounce(p) {
      const first = !p.used;
      this.y = p.y;
      this.from = p.y;
      this.vy = this.force = jump;
      this.stand = p;
      this.freeze = 3 * DT;
      p.landed = this.time;
      p.used = true;
      if (p.kind === 'box' || p.kind === 'foam') p.vanish = this.time + 0.12;
      if (this.effects.umbrella > 0) {
        if (this.effects.umbrella === 1) this.emit('expire', { kind: 'umbrella' });
        if (--this.effects.umbrella === 0) this.flight = '';
      }
      if (!this.flight && this.queue) {
        const k = this.queue;
        this.queue = '';
        this.activate(k);
      }
      const mid = Math.abs(dx(this.x, center(p, this.time))) <= p.w / 6;
      if (first) {
        this.landings++;
        if (p.id > 0) this.highestPad = Math.max(p.id, this.highestPad);
        this.combo = mid ? this.combo + 1 : 0;
        this.bestCombo = Math.max(this.combo, this.bestCombo);
        if (mid && !p.bonus && this.hearts < 3) {
          this.hearts++;
          this.emit('heart', { amount: this.hearts, x: this.x, y: this.y });
        }
        if (p.id === 4) this.emit('martin');
      } else this.combo = 0;
      this.emit('land', { x: this.x, y: this.y, kind: p.kind, mid: first && mid });
      if (first && p.power) {
        this.used |= 1 << powers.indexOf(p.power);
        this.picked++;
        this.activate(p.power);
      }
      if (p.kind === 'vent') {
        this.vy = this.force = jump * 1.3;
        this.emit('vent');
      }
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
    updateFoes() {
      for (const o of this.foes) {
        if (o.gone || o.y > this.camera + H + 28) continue;
        o.age += DT;
        if (!o.warned) {
          o.warned = true;
          this.emit('foe', { kind: o.kind });
        }
        if (o.stop > 0) {
          o.stop = Math.max(0, o.stop - DT);
          continue;
        }
        if (o.age < 1) continue;
        o.phase += DT * (o.kind === 'plane' ? 2.24 : 1.64);
        o.x = wrap(o.pad.x + o.side * (157 + 32 * Math.sin(o.phase)));
        if (this.hit || this.transit || this.effects.can || this.effects.prop || this.freeze > 0) continue;
        if (Math.abs(dx(this.x, o.x)) >= 32 || Math.abs(this.y + 19 - o.y) > 27) continue;
        if (o.kind === 'plane' && this.vy < 0 && this.y >= o.y + 1) {
          this.y = o.y + 8;
          this.from = this.y;
          this.vy = this.force = jump;
          this.emit('stomp');
          o.stop = 1;
          continue;
        }
        this.hit = 0.9;
        if (this.effects.bubble) {
          this.effects.bubble = 0;
          this.emit('pop', { x: this.x, y: this.y + 22 });
        } else {
          this.knock = 0.18;
          this.vx = dx(this.x, o.x) < 0 ? -188 : 188;
          this.vy = Math.min(70, this.vy);
          this.emit('hit', { x: this.x, y: this.y + 24 });
        }
      }
    }
    collect() {
      for (const f of this.fishes) {
        if (f.taken || Math.abs(f.y - this.y) > 215) continue;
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
      this.time = ++this.ticks * DT;
      this.timers();
      this.sing();
      this.wind = 0;
      if (this.freeze > 0) {
        this.freeze = this.freeze <= DT + 1e-8 ? 0 : this.freeze - DT;
        if (this.stand)
          this.x = wrap(this.x + dx(center(this.stand, this.time), center(this.stand, this.time - DT)));
        if (!this.freeze) {
          this.stand = null;
          this.emit('jump');
        }
        return;
      }
      const e = this.effects,
        prev = this.y;
      for (const p of this.pads)
        if (p.wind && this.y > p.y - 60 && this.y < p.y + 40) this.wind = p.wind * 57;
      if (!this.knock) {
        const target = axis * stride,
          change = (axis ? 4350 : 5200) * DT;
        this.vx += clamp(target - this.vx, -change, change);
      }
      this.x += (this.vx + this.wind) * DT;
      if (this.x < 0 || this.x >= W) {
        this.wraps |= this.x < 0 ? 1 : 2;
        this.x = wrap(this.x);
        this.emit('wrap');
      }
      if (e.prop || e.can) {
        this.vy = e.can ? 724 : 448;
        this.y += this.vy * DT;
      } else {
        this.vy -= gravity * DT;
        this.y += (this.vy + (gravity * DT) / 2) * DT * (this.vy < 0 && e.umbrella ? 0.5 : 1);
      }
      if (this.y < prev) {
        let best = null;
        for (const p of this.pads) {
          if (p.vanish || p.y > prev + 1e-7 || p.y < this.y - 1e-7) continue;
          if (Math.abs(dx(this.x, center(p, this.time))) > p.w * 0.5 + 10) continue;
          if (!best || best.y < p.y) best = p;
        }
        if (best) this.bounce(best);
      }
      this.collect();
      this.updateFoes();
      this.top = Math.max(this.top, this.y);
      this.camera = Math.max(this.camera, this.top - 338);
      if (!this.recorded && this.record > 0 && this.height > this.record) {
        this.recorded = true;
        this.emit('record');
      }
      const current = zone(this.top, this.seed),
        round = Math.floor(this.height / 500);
      if (current !== this.stage || round !== this.picnic) {
        this.stage = current;
        this.picnic = round;
        this.emit('stage', { stage: current, round });
      }
      if (this.y < this.camera + 48 && this.vy < 0 && this.hearts === 3) {
        this.hearts = 0;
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
  const api = { Game, W, H, jump, gravity, stride, powers, names, hash, zone, wrap, dx, center, reachable };
  if (typeof module !== 'undefined') module.exports = api;
  if (host) host.JumpGame = api;
})(typeof window === 'undefined' ? null : window);

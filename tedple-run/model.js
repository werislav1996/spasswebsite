/* Tedple Run. All z coordinates are absolute metres along the centre line.
   The same model drives the browser, recordings and the headless tests. */
(() => {
  'use strict';

  const HZ = 120,
    STEP = 1 / HZ,
    LANES = [-1, 0, 1];
  const WIDTH = 1.65,
    TURN = 8,
    CHANGE = 0.2,
    JUMP = 0.68,
    SLIDE = 0.65;
  const START = 6.3,
    TOP_SPEED = 12,
    RAMP = 90,
    ACCEL = (TOP_SPEED - START) / RAMP,
    RAMP_END = ((START + TOP_SPEED) * RAMP) / 2;
  const speedAt = (t) => START + Math.min(t, RAMP) * ACCEL;
  const metresAt = (t) => (t < RAMP ? t * (START + (ACCEL * t) / 2) : RAMP_END + (t - RAMP) * TOP_SPEED);
  const timeAt = (z) =>
    z < RAMP_END
      ? (2 * z) / (START + Math.sqrt(START * START + 2 * ACCEL * z))
      : RAMP + (z - RAMP_END) / TOP_SPEED;
  const OFFERS = ['magnet', 'boost', 'ghost', 'can'];
  const EFFECTS = { magnet: [6, 8, 10], ghost: [5, 6, 7], boost: [3, 4, 5], can: [15, 25, 40] };
  const depth = (kind) => (kind === 'box' || kind === 'cart' ? 0.69 : 0.46);
  const heightAt = (f) => 5.2 * f * (1 - f);
  const decay = (value) => (value > STEP + 1e-9 ? value - STEP : 0);
  const direction = (d) => (d < 0 ? 'left' : 'right');

  // L, C, R mark the open lane. B blocks only the previous fish trail.
  // J and S are full-width jumps and crouches. The rooms have different
  // rhythms, mirrored independently of the turns and the order of the rooms.
  const PHRASES = [
    ['BCR', 'LCB', 'BJC', 'RBS', 'BCL', 'JBR'], // Hall
    ['JCB', 'LJR', 'CBJ', 'SCL', 'BJS', 'RCJ'], // Kitchen
    ['BSR', 'LSC', 'SBS', 'BCS', 'RSJ', 'CSB'], // Laundry
    ['LCR', 'JBS', 'RJL', 'BSC', 'LBJ', 'SCR'], // Conservatory
    ['WBC', 'CWR', 'LJW', 'WSC', 'BWL', 'RBW'], // Parcel hall, moving laundry carts
  ];

  class TedRunModel {
    static get effects() {
      return EFFECTS;
    }

    constructor(seed = 1, levels = {}) {
      this.seed = this._rng = seed >>> 0;
      this.levels = {};
      for (const kind of OFFERS) this.levels[kind] = Math.min(2, Math.max(0, levels?.[kind] | 0));
      this.effects = { magnet: 0, ghost: 0, boost: 0 };
      this.recovery = this.trackTime = this._trackTicks = 0;
      this.time = this.distance = this._ticks = this._remainder = 0;
      this.speed = speedAt(0);
      this.x = this.y = this.lane = this._fromX = this._shift = this._queued = 0;
      this.jump = this.slide = this.danger = this.invulnerable = 0;
      this.fish = this.room = 0;
      this.over = false;
      this.obstacles = [];
      this.pickups = [];
      this.powers = [];
      this._candidates = [];
      this.turns = [];
      this.rooms = [{ id: 0, z: 0, room: 0 }];
      this._events = [];
      this._id = this._route = this._section = this._zone = 0;
      this._lastDirection = this._consecutiveTurns = 0;

      // First run, and every retry, introduce each gesture on its own.
      this._fish(2.3, 0);
      this._gate(1.85, 'C');
      this._gate(4.5, 'L');
      this._gate(7.45, 'J');
      this._gate(10.4, 'S');
      this._offer(12, this._route, 'magnet');
      this._gate(13.7, 'C');
      this._corner(16.65, -1);
      this._extend(metresAt(25));
    }

    _random(limit) {
      // Mulberry32. No ambient RNG or frame-dependent calls from the renderer.
      this._rng = (this._rng + 0x6d2b79f5) >>> 0;
      let n = this._rng;
      n = Math.imul(n ^ (n >>> 15), n | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return Math.floor((((n ^ (n >>> 14)) >>> 0) * limit) / 4294967296);
    }

    _fish(z, lane, y = 0.61, bonus = false) {
      const value = z >= 800 ? 3 : z >= 300 ? 2 : 1;
      this.pickups.push({ id: ++this._id, z, lane, y, taken: false, value, bonus, pull: 0 });
    }

    _offer(t, lane, kind) {
      this._lastOffer = t;
      this._lastKind = kind;
      const z = metresAt(t);
      this.powers.push({ id: ++this._id, z, lane, kind, taken: false, y: 0.76 });
      if (kind === 'boost') {
        // Leave a straight landing zone for all three upgrades, even when the
        // pickup is skipped. Choosing an upgrade never edits a visible course.
        const start = metresAt(t + 3.6),
          end = metresAt(t + 8.6);
        const cleared = this.obstacles.filter((o) => o.z >= start && o.z <= end);
        this.obstacles = this.obstacles.filter((o) => o.z < start || o.z > end);
        for (const item of this.pickups) {
          if (cleared.some((o) => Math.abs(item.z - o.z) < 4.11)) item.y = 0.61;
        }
      }
    }

    _scheduleOffers() {
      // Reserve enough future track to judge the longest possible boost.
      // A five-second boost saves 1.5 seconds, already included in the gap.
      while (timeAt(this._through) >= this._lastOffer + 31) {
        const gap = this._lastKind === 'boost' ? 15.6 : 14.1;
        const candidates = this._candidates.filter(
          ({ t }) => t >= this._lastOffer + gap && t <= this._lastOffer + 21.9,
        );
        const target = this._lastOffer + 16 + this._random(5);
        candidates.sort((a, b) => Math.abs(a.t - target) - Math.abs(b.t - target));
        let kind = OFFERS[(OFFERS.indexOf(this._lastKind) + 1) % OFFERS.length];
        let spot = candidates[0];
        if (kind === 'boost') {
          const landing = candidates.find(({ t }) =>
            this.turns.every((turn) => turn.z + TURN < metresAt(t + 3.6) || turn.z > metresAt(t + 8.6)),
          );
          if (landing) spot = landing;
          else kind = 'magnet'; // A busy bend defers the boost to the next offer.
        }
        this._offer(spot.t, spot.lane, kind);
        this._candidates = this._candidates.filter(({ t }) => t > spot.t);
      }
      // A second trail opens between rows. The primary trail never points
      // through a blocked lane and stays visible as the magnet pulls fish in.
      const extras = [];
      for (const fish of this.pickups) {
        if (fish.bonus || fish.decorated || fish.z > metresAt(this._lastOffer + 14)) continue;
        fish.decorated = true;
        if (
          fish.y !== 0.61 ||
          !this.powers.some((p) => p.kind === 'magnet' && fish.z > p.z + 3 && fish.z < p.z + 43)
        )
          continue;
        if (this.obstacles.some((o) => Math.abs(o.z - fish.z) < 1.5)) continue;
        extras.push(fish);
      }
      for (const item of extras) {
        for (const lane of LANES) if (lane !== item.lane) this._fish(item.z, lane, item.y, true);
      }
      this.pickups.sort((a, b) => a.z - b.z);
    }

    _gate(t, code) {
      const z = metresAt(t);
      const obstacle = (kind, lane) => {
        const gate = { id: ++this._id, z, lane, kind, passed: false, openLane: this._route };
        if (kind === 'cart') gate.x = lane * 2.55;
        this.obstacles.push(gate);
      };
      // Every row has a constructive witness: a reachable lane or exactly
      // one vertical action. No random decoration can introduce a collider.
      if (code === 'B') {
        const blocked = this._route;
        this._route = this._route ? 0 : this._random(2) ? 1 : -1;
        obstacle('box', blocked);
      } else if (code === 'W') {
        this._route = this._route ? -this._route : this._random(2) ? 1 : -1;
        obstacle('cart', -this._route);
      } else if (code === 'J' || code === 'S') {
        obstacle(code === 'J' ? 'jump' : 'slide', 0);
      } else {
        this._route = 'LCR'.indexOf(code) - 1;
        for (const lane of LANES) if (lane !== this._route) obstacle('box', lane);
      }
      if (t > 18) {
        // The previous row must be visible and clear before a new pickup.
        // A second option sits beyond the open lane of a side obstruction.
        this._candidates.push({ t: Math.max(t - 0.66, this._lastGate + 0.91), lane: this._route });
        if (code !== 'S' && code !== 'J') this._candidates.push({ t: t + 0.65, lane: this._route });
      }
      this._lastGate = t;
      const interval = Math.min(0.4, 2.05 / speedAt(t));
      for (const offset of [-2 * interval, -interval, 0, interval]) {
        let height = 0.61;
        if (code === 'J' && Math.abs(offset) < JUMP / 2) {
          height += heightAt(0.5 + offset / JUMP);
        } else if (code === 'S' && Math.abs(offset) < SLIDE / 2) height = 0.32;
        this._fish(metresAt(t + offset), this._route, height);
      }
    }

    _corner(t, dir) {
      const z = metresAt(t);
      this.turns.push({ id: ++this._id, z, dir, accepted: false, passed: false });
      for (let dz = -2; dz <= TURN + 2; dz += 2) this._fish(z + dz, this._route);
      this._consecutiveTurns = dir === this._lastDirection ? this._consecutiveTurns + 1 : 1;
      this._lastDirection = dir;
      this._section++;
      this._zone = this._section < 5 ? this._section : (this._zone + 1 + this._random(4)) % 5;
      this._through = z + TURN;
      this.rooms.push({ id: ++this._id, z: this._through, room: this._zone });
    }

    _extend(until) {
      while (this._through < until) {
        // Schedule in seconds, not metres. Even two full lane changes take
        // only 0.4 s. Between rows at least 1.4 s remain at maximum speed.
        // Keep the approach and exit clear of the 1.25 s turn-input window.
        let t = timeAt(this._through) + 2.65;
        const phrases = PHRASES[this._zone].slice();
        const count = t < 110 ? 3 : 4;
        for (let i = 0; i < count; i++) {
          const phrase = phrases.splice(this._random(phrases.length), 1)[0];
          const mirror = this._random(2);
          for (const code of phrase) {
            this._gate(t, !mirror ? code : code === 'L' ? 'R' : code === 'R' ? 'L' : code);
            t += 1.4 + 0.95 * Math.max(0, 1 - t / RAMP) + 0.08 * this._random(4);
          }
        }
        const dir = this._consecutiveTurns >= 2 ? -this._lastDirection : this._random(2) ? 1 : -1;
        this._corner(t + 0.85, dir);
        this._scheduleOffers();
      }
    }

    _nextTurn() {
      for (const turn of this.turns) if (!turn.passed) return turn;
      return null;
    }

    // HUD cues reflect the current target, even while Ted is changing lanes.
    // An accepted action clears its cue. A double lane change gives two cues.
    get prompt() {
      if (this.over || this.effects.boost) return null;
      const turn = this._nextTurn();
      if (turn && !turn.accepted) {
        const seconds = timeAt(turn.z) - this.trackTime;
        if (seconds <= 1.2 + 1e-9) {
          return { kind: 'turn', z: turn.z, action: direction(turn.dir), seconds, active: true };
        }
      }
      const target = this.lane + this._queued;
      let nearest;
      for (const gate of this.obstacles) {
        if (gate.passed) continue;
        if (gate.z <= this.distance || (nearest !== undefined && nearest !== gate.z)) return null;
        nearest = gate.z;
        const { kind, z } = gate;
        const seconds = timeAt(z) - this.trackTime;
        if (seconds > 1.45) break;
        if (this.effects.ghost > 0 && timeAt(z - depth(kind)) < this.trackTime + this.effects.ghost) continue;
        if (kind === 'box' || kind === 'cart') {
          if (kind === 'box' ? gate.lane !== target : target === gate.openLane) continue;
          // When a single carton blocks the middle both directions work.
          // Point to the one with the fish, so visual and text cues agree.
          const dir = gate.openLane - target;
          return { kind, z, action: direction(dir), seconds, active: true };
        }
        if (seconds > 0.64 || this[kind] > 0) return null;
        return {
          kind,
          z,
          action: kind === 'jump' ? 'up' : 'down',
          seconds,
          active: seconds <= 0.44 && seconds >= 0.18,
        };
      }
      return null;
    }

    _change(dir) {
      this._fromX = this.x;
      this._shift = CHANGE;
      this.lane += dir;
      this._events.push({ type: 'lane', dir });
    }

    input(action) {
      if (this.over) return false;
      if (action === 'left' || action === 'right') {
        const dir = action === 'left' ? -1 : 1;
        if (this.turns.some((corner) => corner.passed && this.distance < corner.z + TURN)) return false;
        const turn = this._nextTurn();
        if (turn && turn.z <= metresAt(this.trackTime + 1.25)) {
          if (turn.accepted || dir !== turn.dir) return false;
          turn.accepted = true;
          this._events.push({ type: 'turn', dir });
          return true;
        }
        if (Math.abs(this.lane + dir) > 1 || this._queued) return false;
        if (this._shift) this._queued = dir;
        else this._change(dir);
        return true;
      }
      if (action !== 'up' && action !== 'down') return false;
      if (this.jump || this.slide) return false;
      if (action === 'up') this.jump = JUMP;
      else this.slide = SLIDE;
      this._events.push({ type: action === 'up' ? 'jump' : 'slide' });
      return true;
    }

    _hit(kind) {
      if (this.invulnerable || this.over) return;
      if (this.danger) {
        this.over = true;
        this._events.push({ type: 'over', kind });
      } else {
        this.danger = 6;
        this.invulnerable = 1;
        this._events.push({ type: 'hit', kind });
      }
    }

    _activate(kind) {
      const value = EFFECTS[kind][this.levels[kind]];
      const amount = kind === 'can' ? value : 0;
      const duration = kind === 'can' ? 0 : value;
      if (duration) this.effects[kind] = duration;
      this.fish += amount;
      this._events.push({ type: 'power', kind, duration, amount });
    }

    _timers() {
      this.recovery = decay(this.recovery);
      for (const kind in this.effects) {
        const previous = this.effects[kind];
        if (!previous) continue;
        const remaining = (this.effects[kind] = decay(previous));
        if (previous > 1 + 1e-9 && remaining <= 1 + 1e-9) this._events.push({ type: 'warning', kind });
        if (!remaining) {
          if (kind === 'boost') this.recovery = 1.5;
          this._events.push({ type: 'expire', kind });
        }
      }
    }

    _move() {
      if (this._shift) {
        this._shift = decay(this._shift);
        const f = 1 - this._shift / CHANGE;
        this.x = this._fromX + (this.lane * WIDTH - this._fromX) * f * f * (3 - 2 * f);
        if (!this._shift && this._queued) {
          this._change(this._queued);
          this._queued = 0;
        }
      }
      if (this.jump) {
        this.jump = decay(this.jump);
        this.y = heightAt(this.jump / JUMP);
        if (!this.jump) this._events.push({ type: 'land' });
      }
      this.slide = decay(this.slide);
      this.invulnerable = decay(this.invulnerable);
      if (this.danger) {
        this.danger = decay(this.danger);
        if (!this.danger) this._events.push({ type: 'safe' });
      }
    }

    _contacts(lastGhostTick) {
      const z = this.distance;
      for (const power of this.powers) {
        if (power.z > z + 0.32) break;
        if (power.taken || power.z < z - 0.32 || Math.abs(power.lane * WIDTH - this.x) > 0.78) continue;
        power.taken = true;
        this._activate(power.kind);
      }
      for (const gate of this.obstacles) {
        if (gate.z > z + 26) break;
        if (gate.passed) continue;
        if (gate.kind === 'cart') {
          const f = Math.max(0, Math.min(1, (this.trackTime - timeAt(gate.z) + 2) / 1.6));
          gate.x = gate.lane * (2.55 - (2.55 - WIDTH / 2) * f * f * (3 - 2 * f));
        }
        const half = depth(gate.kind);
        if (gate.z < z - half) {
          gate.passed = true;
          continue;
        }
        if (gate.z > z + half) continue;
        // Once protected on entry Ted may leave the entire collider safely,
        // even when his last fraction of a second of ghost runs out inside it.
        if (lastGhostTick || this.effects.ghost || this.effects.boost || this.recovery) {
          gate.protected = gate.passed = true;
          continue;
        }
        const hit =
          gate.kind === 'cart'
            ? Math.abs(gate.x - this.x) < 1.4
            : gate.kind === 'box'
              ? Math.abs(gate.lane * WIDTH - this.x) < 0.79
              : gate.kind === 'jump'
                ? this.y < 0.4
                : !this.slide;
        if (hit) {
          gate.passed = true;
          this._hit(gate.kind);
          if (this.over) return;
        }
      }
      const turn = this._nextTurn();
      if (turn && z >= turn.z) {
        turn.passed = true;
        if (!turn.accepted && this.effects.boost) {
          turn.accepted = true;
          this._events.push({ type: 'turn', dir: turn.dir, auto: true });
        }
        if (!turn.accepted) this._hit('turn');
        if (this.over) return;
      }
      for (const item of this.pickups) {
        if (item.z > z + 5.5) break;
        if (item.taken || item.z < z - 0.3) continue;
        // Side trails only materialise with the magnet. A missed power-up
        // must not send a player following the fish toward a blocked lane.
        if (item.bonus && !this.effects.magnet && !item.pull) continue;
        if (this.effects.magnet || item.pull) {
          item.pull = Math.min(1, Math.max(0, 1 - (item.z - z) / 5.5));
        }
        if (item.z > z + 0.3) continue;
        if (!item.pull && Math.abs(item.lane * WIDTH - this.x) > 0.7) continue;
        if (!item.pull && Math.abs(item.y - (this.y + (this.slide ? 0.32 : 0.61))) > 0.6) continue;
        item.taken = true;
        this.fish += item.value;
        this._events.push({ type: 'fish', id: item.id, value: item.value, magnet: item.pull > 0 });
      }
    }

    _advance() {
      const previous = this.distance;
      this.time = ++this._ticks / HZ;
      // Integer tenths of a simulation tick keep replays identical at any
      // frame rate. Jump, pursuit and effect timers use real simulation time.
      this._trackTicks += this.effects.boost ? 13 : 10;
      this.trackTime = this._trackTicks / (HZ * 10);
      this.distance = metresAt(this.trackTime);
      const lastGhostTick = this.effects.ghost > 0;
      this._timers();
      this._move();
      this._contacts(lastGhostTick);
      this.speed = this.effects.boost ? (speedAt(this.trackTime) * 13) / 10 : speedAt(this.trackTime);
      for (const section of this.rooms) {
        if (section.z > this.distance) break;
        if (section.z > previous) {
          this.room = section.room;
          this._events.push({ type: 'room', room: this.room });
        }
      }
      const cutoff = this.distance - 28;
      while (this.obstacles[0]?.z < cutoff) this.obstacles.shift();
      while (this.pickups[0]?.z < cutoff) this.pickups.shift();
      while (this.powers[0]?.z < cutoff) this.powers.shift();
      while (this.turns[0]?.z < cutoff) this.turns.shift();
      while (this.rooms[1]?.z < cutoff) this.rooms.shift();
      const lookahead = metresAt(this.trackTime + 25);
      if (this._through < lookahead) this._extend(lookahead);
    }

    step(dt) {
      if (this.over || !Number.isFinite(dt) || dt <= 0) return;
      this._remainder += dt;
      while (!this.over && this._remainder + 1e-10 >= STEP) {
        this._remainder -= STEP;
        this._advance();
      }
    }

    drainEvents() {
      if (!this._events.length) return [];
      const events = this._events;
      this._events = [];
      return events;
    }
  }

  if (typeof module === 'object' && module.exports) module.exports = TedRunModel;
  if (typeof window !== 'undefined') window.TedRunModel = TedRunModel;
})();

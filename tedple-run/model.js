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
  const TOP_SPEED = 9,
    RAMP = 150,
    RAMP_END = 1012.5;
  const speedAt = (t) => 4.5 + Math.min(t, RAMP) * 0.03;
  const metresAt = (t) => (t < RAMP ? t * (4.5 + 0.015 * t) : RAMP_END + (t - RAMP) * TOP_SPEED);
  const timeAt = (z) =>
    z < RAMP_END ? (2 * z) / (4.5 + Math.sqrt(20.25 + 0.06 * z)) : RAMP + (z - RAMP_END) / TOP_SPEED;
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
  ];

  class TedRunModel {
    constructor(seed = 1) {
      this.seed = this._rng = seed >>> 0;
      this.time = this.distance = this._ticks = this._remainder = 0;
      this.speed = speedAt(0);
      this.x = this.y = this.lane = this._fromX = this._shift = this._queued = 0;
      this.jump = this.slide = this.danger = this.invulnerable = 0;
      this.fish = this.room = 0;
      this.over = false;
      this.obstacles = [];
      this.pickups = [];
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
      this._gate(13.35, 'C');
      this._corner(16.65, -1);
      this._extend(90);
    }

    _random(limit) {
      // Mulberry32. No ambient RNG or frame-dependent calls from the renderer.
      this._rng = (this._rng + 0x6d2b79f5) >>> 0;
      let n = this._rng;
      n = Math.imul(n ^ (n >>> 15), n | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return Math.floor((((n ^ (n >>> 14)) >>> 0) * limit) / 4294967296);
    }

    _fish(z, lane, y = 0.61) {
      this.pickups.push({ id: ++this._id, z, lane, y, taken: false });
    }

    _gate(t, code) {
      const z = metresAt(t);
      const obstacle = (kind, lane) => {
        this.obstacles.push({ id: ++this._id, z, lane, kind, passed: false });
      };
      // Every row has a constructive witness: a reachable lane or exactly
      // one vertical action. No random decoration can introduce a collider.
      if (code === 'B') {
        obstacle('box', this._route);
        this._route = this._route ? 0 : this._random(2) ? 1 : -1;
      } else if (code === 'J' || code === 'S') {
        obstacle(code === 'J' ? 'jump' : 'slide', 0);
      } else {
        this._route = 'LCR'.indexOf(code) - 1;
        for (const lane of LANES) if (lane !== this._route) obstacle('box', lane);
      }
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
      this._zone = this._section < 4 ? this._section : (this._zone + 1 + this._random(3)) % 4;
      this._through = z + TURN;
      this.rooms.push({ id: ++this._id, z: this._through, room: this._zone });
    }

    _extend(until) {
      while (this._through < until) {
        // Schedule in seconds, not metres. Even two full lane changes take
        // only 0.4 s. Between rows at least 1.55 s remain at maximum speed.
        // Keep the approach and exit clear of the 1.25 s turn-input window.
        let t = timeAt(this._through) + 2.65;
        const phrases = PHRASES[this._zone].slice();
        const count = t < 110 ? 3 : 4;
        for (let i = 0; i < count; i++) {
          const phrase = phrases.splice(this._random(phrases.length), 1)[0];
          const mirror = this._random(2);
          for (const code of phrase) {
            this._gate(t, !mirror ? code : code === 'L' ? 'R' : code === 'R' ? 'L' : code);
            t += 1.55 + 0.85 * Math.max(0, 1 - t / RAMP) + 0.08 * this._random(4);
          }
        }
        const dir = this._consecutiveTurns >= 2 ? -this._lastDirection : this._random(2) ? 1 : -1;
        this._corner(t + 0.85, dir);
      }
    }

    _nextTurn() {
      for (const turn of this.turns) if (!turn.passed) return turn;
      return null;
    }

    // HUD cues reflect the current target, even while Ted is changing lanes.
    // An accepted action clears its cue. A double lane change gives two cues.
    get prompt() {
      if (this.over) return null;
      const turn = this._nextTurn();
      if (turn && !turn.accepted && turn.z - this.distance <= 11) {
        const seconds = timeAt(turn.z) - this.time;
        if (seconds <= 1.2) {
          return { kind: 'turn', z: turn.z, action: direction(turn.dir), seconds, active: true };
        }
      }
      const target = this.lane + this._queued;
      for (const gate of this.obstacles) {
        if (gate.passed || gate.z <= this.distance) continue;
        const { kind, z } = gate;
        const seconds = timeAt(z) - this.time;
        if (seconds > 1.45) break;
        if (kind === 'box') {
          if (gate.lane !== target) continue;
          // When a single carton blocks the middle both directions work.
          // Point to the one with the fish, so visual and text cues agree.
          const dir = this.pickups.find((item) => item.z === z).lane - target;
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
        if (turn && turn.z <= metresAt(this.time + 1.25)) {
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

    _contacts() {
      const z = this.distance;
      for (const gate of this.obstacles) {
        if (gate.z > z + 0.75) break;
        if (gate.passed) continue;
        const depth = gate.kind === 'box' ? 0.69 : 0.46;
        if (gate.z < z - depth) {
          gate.passed = true;
          continue;
        }
        if (gate.z > z + depth) continue;
        const hit =
          gate.kind === 'box'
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
        if (!turn.accepted) this._hit('turn');
        if (this.over) return;
      }
      for (const item of this.pickups) {
        if (item.z > z + 0.3) break;
        if (item.taken || item.z < z - 0.3) continue;
        if (Math.abs(item.lane * WIDTH - this.x) > 0.7) continue;
        if (Math.abs(item.y - (this.y + (this.slide ? 0.32 : 0.61))) > 0.6) continue;
        item.taken = true;
        this.fish++;
        this._events.push({ type: 'fish', id: item.id });
      }
    }

    _advance() {
      const previous = this.distance;
      this.time = ++this._ticks / HZ;
      this.distance = metresAt(this.time);
      this.speed = speedAt(this.time);
      this._move();
      this._contacts();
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
      while (this.turns[0]?.z < cutoff) this.turns.shift();
      while (this.rooms[1]?.z < cutoff) this.rooms.shift();
      this._extend(this.distance + 90);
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

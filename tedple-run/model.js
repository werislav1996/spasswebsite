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
    ['LCR', 'RCL'], // Conservatory: staggered single-lane crossings
    ['WBC', 'CWR', 'LJW', 'WSC', 'BWL', 'RBW'], // Parcel hall
    ['SJW', 'BJS', 'LSJ', 'SJR'], // Balcony
    ['JSL', 'RSJ', 'LJS', 'JSW'], // Downhill combinations
    ['JCL', 'BJR', 'LJB', 'RCJ', 'JSL'], // Roofs
    ['BSW', 'SCJ', 'RSB', 'WSJ'], // Cellar
    ['LCJ', 'JCR', 'BCL', 'RCW'], // Courtyard bridge
    ['WJS', 'BJW', 'SWJ', 'JWR'], // Market
  ];

  const STARTS = ['CJ', 'CS', 'CR', 'CL', 'BJ', 'BS', 'LC', 'RC', 'BL', 'BR', 'JR', 'SL'];

  function propFor(room, code, n) {
    if (code === 'J')
      return { 1: 'water', 3: 'water', 5: 'ledge', 7: 'gap', 9: 'water', 10: 'belt' }[room] || 'bar';
    if (code === 'S')
      return { 1: 'shutter', 2: 'rack', 5: 'line', 8: 'pipe', 10: 'shutter' }[room] || 'shelf';
    if (code === 'W') return { 1: 'robot', 4: 'cart', 10: 'trolley' }[room] || 'chair';
    if (room === 1) return n % 2 ? 'fridge' : 'peel';
    if (room === 4 || room === 10) return n % 3 ? 'parcel' : 'collapse';
    if (room === 7) return 'chimney';
    if (room === 5 || room === 9) return 'planter';
    if (code === 'B' && n % 2) return 'martin';
    return ['box', 'peel', 'parcel', 'collapse'][n % 4];
  }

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
      this.turns = [];
      this.rooms = [{ id: 0, z: 0, room: 0, height: 0, rise: 0 }];
      this._events = [];
      this._id = this._route = this._section = this._zone = 0;
      this._lastDirection = this._consecutiveTurns = 0;

      this.fell = false;
      this.risk = false;
      this.combo = this.proud = this.closeCall = this.slip = this.landing = 0;
      this._lastRow = this._failedRow = this._lastCrack = -1;
      this._destinations = [];
      this.section = this.rooms[0];
      this._fish(2.3, 0);
      const start = STARTS[this._random(STARTS.length)];
      this._gate(1.85, start[0]);
      this._gate(4.5, start[1]);
      this._corner(7 + this._random(6) / 10, this._random(2) ? 1 : -1);
      this._extend(metresAt(32));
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
      const z = metresAt(t);
      this.powers.push({ id: ++this._id, z, lane, kind, taken: false, y: 0.76 });
      if (kind === 'boost') {
        // Reserve the straight landing until this pickup is decided. The
        // following room is still hidden behind the turn at that point.
        const start = metresAt(t + 3.6),
          end = metresAt(t + 8.6);
        const cleared = this.obstacles.filter((o) => o.z >= start && o.z <= end);
        this.obstacles = this.obstacles.filter((o) => o.z < start || o.z > end);
        const heights = [];
        for (const item of this.pickups) {
          if (item.y === 0.61 || !cleared.some((o) => Math.abs(item.z - o.z) < 4.11)) continue;
          heights.push([item.id, item.y]);
          item.y = 0.61;
        }
        this.powers.at(-1).reserve = { cleared, heights };
      }
    }

    _scheduleOffers() {
      // One offer every other bend. Zoomies always start just before a
      // connecting stretch, never erasing a fork or a staged sequence.
      if (this._section >= 4 && this._section % 2 === 0) {
        const turn = this.turns.at(-2);
        const kind = ['magnet', 'can', 'boost', 'ghost'][(this._section / 2 - 1) % 4];
        const lead = kind === 'boost' ? 1.4 : 0.7 + this._random(6) * 0.12;
        this._offer(timeAt(turn.z) - lead, turn.lane, kind);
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
        if (this.obstacles.some((o) => Math.abs(o.z - fish.z) < (o.half || 1.5))) continue;
        extras.push(fish);
      }
      for (const item of extras) {
        for (const lane of LANES) if (lane !== item.lane) this._fish(item.z, lane, item.y, true);
      }
      this.pickups.sort((a, b) => a.z - b.z);
    }

    _gate(t, code) {
      const z = metresAt(t);
      const section = this.rooms.at(-1);
      const prop =
        section.scene === 'parcels' && code !== 'W'
          ? 'parcel'
          : section.scene === 'escape' && t < section.start + 3
            ? 'window'
            : propFor(this._zone, code, (this.seed + this._id) >>> 0);
      // Missing ground uses the same route and time axis as the fish trail.
      // The first row stays forgiving. Keep staged scenes and fork choices intact.
      const broken = !section.scene && !section.fork && (
        (this._zone === 0 && t > 2 && prop !== 'collapse') ||
        (this._zone === 9 && code === 'C') ||
        (this._zone === 7 && code === 'B') ||
        this._zone === 3
      );
      const obstacle = (kind, lane) => {
        const gate = { id: ++this._id, z, lane, kind, prop, at: t, passed: false, openLane: this._route };
        if (broken && kind === 'box') {
          gate.prop = 'breach';
          gate.half = speedAt(t) * (this._zone === 9 ? 0.59 : this._zone === 3 ? 0.43 : 0.24);
        } else if (prop === 'gap') gate.half = speedAt(t) * 0.14;
        if (kind === 'box' && !gate.half && !section.scene && lane &&
            (this._zone === 0 || this._zone === 1) && prop !== 'peel' && prop !== 'martin' &&
            (gate.id + this.seed) % 3 === 0) gate.prop = 'wardrobe';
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
      const fork = this._section % 4 === 1 && this._section % 16 !== 13;
      if (fork) dir = -1;
      this.turns.push({ id: ++this._id, z, dir, fork, lane: this._route, accepted: false, passed: false });
      for (let dz = -2; dz <= TURN + 2; dz += 2) this._fish(z + dz, this._route);
      this._consecutiveTurns = dir === this._lastDirection ? this._consecutiveTurns + 1 : 1;
      this._lastDirection = dir;
      this._section++;
      // Shuffle the connecting stretches without starving any destination.
      const slot = (this._section - 1) % 16;
      const fixed = [1, 0, 2, 4, null, 0, 1, null, null, 0, 4, null, null, 2, 5, null][slot];
      if (!slot) this._destinations = [3, 6, 7, 8, 9, 10];
      this._zone = fixed ?? this._destinations.splice(this._random(this._destinations.length), 1)[0];
      this._through = z + TURN;
      const previous = this.rooms.at(-1);
      const rise = { 6: -8.4, 7: 5.4, 8: -2.8, 9: 1.6 }[this._zone] || 0;
      this.rooms.push({
        id: ++this._id,
        z: this._through,
        room: this._zone,
        fork,
        height: previous.height + previous.rise,
        rise,
        // Finish each grade before the corner, even on slower early runs.
        gradeLength: this._zone === 6 ? 32 : 39,
        start: timeAt(this._through),
        portal: slot === 14 ? metresAt(timeAt(this._through) + 2.65) : 0,
        scene: { 2: 'chase', 6: 'flood', 10: 'parcels', 14: 'escape' }[slot],
      });
    }

    _extend(until) {
      // Reserve a clear approach and exit. Each section is one short phrase.
      while (this._through < until) {
        let t = timeAt(this._through) + 2.65;
        const choices = PHRASES[this._zone];
        const mirror = this._random(2);
        const section = this.rooms.at(-1);
        const eventRows = { chase: 'SWJ', flood: 'JBJ', parcels: 'LCW', escape: 'JSJ' };
        const phrase =
          this._section === 1
            ? ['WJS', 'WSJ', 'WBJ', 'WCS'][this._random(4)]
            : section.fork
              ? ['BJB', 'BSB'][this._random(2)]
              : eventRows[section.scene] || choices[this._random(choices.length)];
        for (const [i, code] of [...phrase].entries()) {
          this._gate(t, !mirror ? code : code === 'L' ? 'R' : code === 'R' ? 'L' : code);
          if (this._section === 1 && !i) this._offer(12, this._route, 'magnet');
          if (i < 2) t += 1.42 + 0.53 * Math.max(0, 1 - t / RAMP) + 0.06 * this._random(3);
        }
        const dir = this._consecutiveTurns >= 2 ? -this._lastDirection : this._random(2) ? 1 : -1;
        const earliest = this._section === 2 ? 27.6 : 0;
        this._corner(Math.max(earliest, t + 2.32 + this._random(4) * 0.08), dir);
        this._scheduleOffers();
      }
    }

    _balcony(turn) {
      // Both rooms use the original distance axis. Preserve the fish trail and the
      // generated exit lane, including any reserved boost landing zone.
      const section = this.rooms.find((s) => s.z === turn.z + TURN);
      section.room = 5;
      section.risk = true;
      const end = this.turns.find((t) => t.z > turn.z).z;
      const extra = [];
      for (const o of this.obstacles) {
        if (o.z < section.z || o.z >= end) continue;
        o.prop = propFor(5, o.kind === 'jump' ? 'J' : o.kind === 'slide' ? 'S' : 'B', 0);
        if (o.kind !== 'box') continue;
        const lane = LANES.find((v) => v !== o.lane && v !== o.openLane);
        o.prop = 'breach';
        o.half = speedAt(o.at) * 0.39;
        extra.push({ ...o, id: -o.id, lane });
      }
      this.obstacles.push(...extra);
      const [entry, exit] = this.turns.filter(t => t.z > turn.z);
      const next = this.rooms.find(r => r.z === entry.z + TURN);
      const shared = this.rooms.find(r => r.z === exit.z + TURN);
      // The balcony leads to the kitchen, laundry or supermarket, avoiding
      // the chase, flood or parcel conveyor on the indoor route respectively.
      const shop = shared.room === 10 ? 1 : 10;
      const [zone, codes] = {chase:[1,'JS'], flood:[2,'SJ'], parcels:[shop,'JJ']}[next.scene];
      next.room = zone;
      next.scene = undefined;
      next.detour = true;
      const inside = o => o.z >= next.z && o.z < exit.z;
      const rows = [...new Map(this.obstacles.filter(inside).map(o => [o.z, o])).values()];
      this.obstacles = this.obstacles.filter(o => !inside(o));
      for (const [i, row] of rows.entries()) {
        const code = codes[i], lane = code ? entry.lane : exit.lane;
        const prop = propFor(zone, code || 'B', i);
        if (code) {
          this.obstacles.push({id:row.id, z:row.z, at:row.at, kind:code==='J'?'jump':'slide',
            prop, lane:0, openLane:lane, passed:false});
        } else {
          // Finish in the original exit lane so all later rooms and items
          // stay byte-for-byte reproducible without consuming the generator.
          const blocked = LANES.filter(v => v!==lane);
          blocked.forEach((v,j)=>this.obstacles.push({id:j?-row.id:row.id, z:row.z,
            at:row.at, kind:'box', prop, lane:v, openLane:lane, passed:false}));
        }
        for (const f of this.pickups) {
          const offset = timeAt(f.z) - row.at;
          if (f.bonus || offset < -.801 || offset > .401) continue;
          f.lane = lane;
          f.y = code==='J' && Math.abs(offset)<JUMP/2 ? 0.61+heightAt(.5+offset/JUMP)
            : code==='S' && Math.abs(offset)<SLIDE/2 ? .32 : .61;
        }
      }
      this.obstacles.sort((a, b) => a.z - b.z);
    }

    get sceneTime() {
      return this.section.scene ? this.trackTime - this.section.start : -1;
    }

    get throughWindow() {
      return this.section.scene === 'escape' && this.sceneTime >= 2.35 && this.sceneTime < 2.86;
    }

    get rail() {
      if (this.room !== 6) return 0;
      const f = (this.distance - this.section.z) / 13;
      return f >= 1 ? 0 : Math.min(1, f * 4, (1 - f) * 4);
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
        if (seconds <= (turn.fork ? 1.85 : 1.2) + 1e-9) {
          return {
            kind: 'turn',
            fork: turn.fork,
            z: turn.z,
            action: direction(turn.dir),
            seconds,
            active: true,
          };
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
        const entry = timeAt(z - (gate.half || depth(kind)));
        if (this.effects.ghost > 0 && entry < this.trackTime + this.effects.ghost) continue;
        if (kind === 'box' || kind === 'cart') {
          if (kind === 'box' ? gate.lane !== target : target === gate.openLane) continue;
          if (gate.prop === 'robot' && this.jump > 0) return null;
          // When a single carton blocks the middle both directions work.
          // Point to the one with the fish, so visual and text cues agree.
          const dir = gate.openLane - target;
          return { kind, prop: gate.prop, z, action: direction(dir), seconds, active: true };
        }
        if (seconds > 0.64 || this[kind] > 0) return null;
        return {
          kind,
          prop: gate.prop,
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
        if (turn && turn.z <= metresAt(this.trackTime + (turn.fork ? 1.9 : 1.25))) {
          if (turn.accepted || (!turn.fork && dir !== turn.dir)) return false;
          if (turn.fork) turn.chosenAt = this.time;
          if (turn.fork && dir > 0) {
            turn.brokenAt = this.time;
            turn.dir = dir;
            this._balcony(turn);
          }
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
      this.combo = this.proud = 0;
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
      this.closeCall = decay(this.closeCall);
      this.proud = decay(this.proud);
      this.slip = decay(this.slip);
      this.landing = decay(this.landing);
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
        if (!this.jump) {
          this.landing = 0.22;
          this._events.push({ type: 'land' });
        }
      }
      this.slide = decay(this.slide);
      this.invulnerable = decay(this.invulnerable);
      if (this.danger) {
        this.danger = decay(this.danger);
        if (!this.danger) this._events.push({ type: 'safe' });
      }
    }

    // Use the leading edge, not the row centre. A speed change cannot rewind
    // the fracture, and the entire opening is visible before Ted gets there.
    breakAge(gate) {
      return this.trackTime - timeAt(gate.z - gate.half) + 1.55;
    }

    _contacts(lastGhostTick) {
      const z = this.distance;
      for (const power of this.powers) {
        if (power.z > z + 0.32) break;
        if (power.reserve && power.z < z - 0.32) {
          // A runner who skipped Zoomies plays the full original room.
          this.obstacles.push(...power.reserve.cleared);
          this.obstacles.sort((a, b) => a.z - b.z);
          const heights = new Map(power.reserve.heights);
          for (const item of this.pickups) if (heights.has(item.id)) item.y = heights.get(item.id);
          delete power.reserve;
        }
        if (power.taken || power.z < z - 0.32 || Math.abs(power.lane * WIDTH - this.x) > 0.78) continue;
        power.taken = true;
        delete power.reserve;
        this._activate(power.kind);
      }
      for (const gate of this.obstacles) {
        if (gate.z > z + 32) break;
        if (gate.half && !gate.cracked && this.breakAge(gate) >= 0) {
          gate.cracked = true;
          if (this._lastCrack !== gate.z) {
            this._lastCrack = gate.z;
            this._events.push({ type: 'crack', kind: gate.prop });
          }
        }
        if (gate.prop === 'wardrobe' && !gate.landed && this.trackTime >= gate.at - 0.48) {
          gate.landed = true;
          this._events.push({ type: 'slam' });
        }
        // After impact the pursuing nozzle catches the obstruction behind Ted.
        if (gate.crushed && gate.smashedAt === undefined && z >= gate.z + 0.86) {
          gate.smashedAt = this.time;
          this._events.push({ type: 'smash', kind: gate.prop });
        }
        if (gate.passed) continue;
        if (gate.kind === 'cart') {
          const f = Math.max(0, Math.min(1, (this.trackTime - timeAt(gate.z) + 2) / 1.6));
          gate.x = gate.lane * (2.55 - (2.55 - WIDTH / 2) * f * f * (3 - 2 * f));
        }
        const half = gate.half || depth(gate.kind);
        if (gate.z < z - half) {
          gate.passed = true;
          if (this._lastRow !== gate.z && this._failedRow !== gate.z) {
            this._lastRow = gate.z;
            this.combo++;
            if (this.combo % 5 === 0) {
              this.proud = 1.15;
              this._events.push({ type: 'combo', count: this.combo });
            }
          }
          if (gate.tight && this._failedRow !== gate.z && !this.closeCall) {
            this.closeCall = 0.62;
            this._events.push({ type: 'near', prop: gate.prop });
          }
          continue;
        }
        if (gate.z > z + half) continue;
        // Once protected on entry Ted may leave the entire collider safely,
        // even when his last fraction of a second of ghost runs out inside it.
        if (lastGhostTick || this.effects.ghost || this.effects.boost || this.recovery) {
          gate.protected = gate.passed = true;
          continue;
        }
        // Use the same clearance for collisions and close calls. A late
        // contact cancels the reward for the whole row, even with two props.
        let margin;
        if (gate.half) {
          // Keep checking until the far edge, including landings and late lane changes.
          const lateral = gate.prop === 'gap'
            ? -Infinity
            : Math.abs(gate.lane * WIDTH - this.x) - WIDTH / 2;
          margin = Math.max(lateral, this.y - 0.015);
          if (margin < 0) {
            this.fell = this.over = true;
            this._events.push({ type: 'over', kind: 'fall' });
            return;
          }
        } else if (gate.kind === 'cart') {
          margin = Math.abs(gate.x - this.x) - 1.4;
          if (gate.prop === 'robot') margin = Math.max(margin, this.y - 0.4);
        } else if (gate.kind === 'box') margin = Math.abs(gate.lane * WIDTH - this.x) - 0.79;
        else if (gate.kind === 'jump') margin = this.y - 0.4;
        else margin = this.slide ? Math.min(this.slide, SLIDE - this.slide) * 2 : -1;
        if (margin < 0.21) gate.tight = true;
        if (margin < 0) {
          this._failedRow = gate.z;
          gate.passed = true;
          if (gate.prop === 'peel' && !this.invulnerable) {
            this.slip = 0.8;
            this._events.push({ type: 'slip' });
          }
          this._hit(gate.kind);
          if (!this.over && ['parcel', 'box', 'collapse', 'wardrobe'].includes(gate.prop))
            gate.crushed = true;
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
        const value = item.value * (this.risk ? 2 : 1);
        this.fish += value;
        this._events.push({ type: 'fish', id: item.id, value, magnet: item.pull > 0 });
      }
    }

    _advance() {
      const previous = this.distance;
      this.time = ++this._ticks / HZ;
      // Integer tenths of a simulation tick keep replays identical at any
      // frame rate. Jump, pursuit and effect timers use real simulation time.
      this._trackTicks += this.effects.boost ? 13 : this.risk ? 11 : 10;
      this.trackTime = this._trackTicks / (HZ * 10);
      this.distance = metresAt(this.trackTime);
      const lastGhostTick = this.effects.ghost > 0;
      this._timers();
      // A protected crossover still gets its leap even without a jump cue.
      if (
        this.section.scene === 'escape' &&
        this.effects.ghost > 0.42 &&
        this.sceneTime >= 2.31 &&
        this.sceneTime < 2.33 &&
        !this.jump &&
        !this.slide
      ) {
        this.input('up');
      }
      this._move();
      this._contacts(lastGhostTick);
      for (const section of this.rooms) {
        if (section.z > this.distance) break;
        if (section.z > previous) {
          this.section = section;
          this.room = section.room;
          this.risk = !!section.risk;
          this._events.push({ type: 'room', room: this.room });
          if (section.scene) this._events.push({ type: 'scene', scene: section.scene });
        }
      }
      this.speed = (speedAt(this.trackTime) * (this.effects.boost ? 13 : this.risk ? 11 : 10)) / 10;
      const cutoff = this.distance - 28;
      while (this.obstacles[0]?.z < cutoff) this.obstacles.shift();
      while (this.pickups[0]?.z < cutoff) this.pickups.shift();
      while (this.powers[0]?.z < cutoff) this.powers.shift();
      while (this.turns[0]?.z < cutoff) this.turns.shift();
      while (this.rooms[1]?.z < cutoff) this.rooms.shift();
      const lookahead = metresAt(this.trackTime + 32);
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

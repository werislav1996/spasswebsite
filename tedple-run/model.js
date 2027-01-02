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
  const BUFFER = 11 * STEP, LOWER = 10 * STEP, RISE = 11 * STEP;
  const smooth = (f) => (f >= 1 ? 1 : f <= 0 ? 0 : f * f * (3 - 2 * f));
  // Local metres. Align the near trim with the row centre, then sweep from
  // the forehead to the rump. Camera clearance never changes these bounds.
  const opening = (height, offset, back) => ({
    height, offset, front: 0.46, rear: offset + back + 0.46,
  });
  const OPENINGS = {
    shelf: opening(0.643, 0.255, 0.255),
    shutter: opening(0.630, 0.43, 0.145),
    pipe: opening(0.630, 0.43, 0.34),
    rack: opening(0.635, 0.43, 0.045),
    line: opening(0.635, 0.43, 0.045),
  };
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

  // Hundredths of a second. All three cuts of a scene share the same exit
  // time, even if a balcony choice skips a visit already in the lookahead.
  const SCENES = {
    chase: [
      ['SWJ', 171, 147],
      ['JCS', 148, 170],
      ['WSJ', 163, 155],
    ],
    flood: [
      ['JBJ', 150, 164],
      ['SJW', 144, 170],
      ['WJS', 169, 145],
    ],
    parcels: [
      ['LCW', 147, 175],
      ['CWR', 151, 171],
      ['WBL', 172, 150],
    ],
    escape: [
      ['JSJ', 158, 162],
      ['JWL', 155, 165],
      ['JCS', 175, 145],
    ],
  };
  const mirrored = (code, flip) => flip && code === 'L' ? 'R' : flip && code === 'R' ? 'L' : code;

  // A separate, random-access sequence per scene. Revisit order is a
  // permutation of ABC, so *any* three consecutive played visits cover it.
  function sceneOrder(seed, slot) {
    let n = seed ^ Math.imul(slot + 1, 0x9e3779b9);
    n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
    return (n ^ (n >>> 16)) >>> 0;
  }

  function propFor(room, code, n, scene) {
    // Vertical and moving hazards take precedence over the parcel theme.
    if (scene === 'escape' && code === 'J' && n === 0) return 'window';
    if (code === 'J')
      return { 1: 'water', 3: 'water', 5: 'ledge', 7: 'gap', 9: 'water', 10: 'belt' }[room] || 'bar';
    if (code === 'S')
      return { 1: 'shutter', 2: 'rack', 5: 'line', 8: 'pipe', 10: 'shutter' }[room] || 'shelf';
    if (code === 'W') return { 1: 'robot', 4: 'cart', 10: 'trolley' }[room] || 'chair';
    if (scene === 'parcels') return 'parcel';
    if (scene === 'chase') return 'basket';
    if (scene === 'flood') return 'fridge';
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

    constructor(seed = 1, levels = {}, strict = false) {
      this.strict = strict;
      this.seed = this._rng = seed >>> 0;
      this.levels = {};
      for (const kind of OFFERS) this.levels[kind] = Math.min(2, Math.max(0, levels?.[kind] | 0));
      this.effects = { magnet: 0, ghost: 0, boost: 0 };
      this.recovery = this.trackTime = this._trackTicks = 0;
      this.time = this.distance = this._ticks = this._remainder = 0;
      this.speed = speedAt(0);
      this.x = this.y = this.lane = this._fromX = this._shift = this._queued = 0;
      this.jump = this.slide = this.danger = this.invulnerable = 0;
      this._followUp = this._under = null;
      this._bumpTuck = 0;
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
      this._visits = { chase: 0, flood: 0, parcels: 0, escape: 0 };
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

    _fish(z, lane, y = 0.61, bonus = false, id = ++this._id) {
      const value = z >= 800 ? 3 : z >= 300 ? 2 : 1;
      this.pickups.push({ id, z, lane, y, taken: false, value, bonus, pull: 0 });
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

    _gate(t, code, plan) {
      const z = metresAt(t);
      const section = plan?.section || this.rooms.at(-1);
      const prop = propFor(section.room, code, plan?.index ?? ((this.seed + this._id) >>> 0), section.scene);
      let route = plan?.from ?? this._route;
      let id = plan?.id ?? this._id;
      let first;
      // Missing ground uses the same route and time axis as the fish trail.
      // The first row stays forgiving. Keep staged scenes and fork choices intact.
      const broken = !plan && !section.fork && (
        (this._zone === 0 && t > 2 && prop !== 'collapse') ||
        (this._zone === 9 && code === 'C') ||
        (this._zone === 7 && code === 'B') ||
        this._zone === 3
      );
      const obstacle = (kind, lane) => {
        const gate = { id: ++id, z, lane, kind, prop, at: t, passed: false, openLane: route };
        first ??= gate;
        if (broken && kind === 'box') {
          gate.prop = 'breach';
          gate.half = speedAt(t) * (this._zone === 9 ? 0.59 : this._zone === 3 ? 0.43 : 0.24);
        } else if (prop === 'gap') gate.half = speedAt(t) * 0.14;
        if (kind === 'box' && !gate.half && !plan && lane &&
            (this._zone === 0 || this._zone === 1) && prop !== 'peel' && prop !== 'martin' &&
            (gate.id + this.seed) % 3 === 0) gate.prop = 'wardrobe';
        if (kind === 'cart') gate.x = lane * 2.55;
        if (gate.prop === 'parcel' || gate.prop === 'shutter')
          gate.settleAt = t - (gate.prop === 'parcel' ? 0.68 : 0.44);
        this.obstacles.push(gate);
      };
      // Every row has a constructive witness: a reachable lane or exactly
      // one vertical action. No random decoration can introduce a collider.
      if (code === 'B') {
        const blocked = route;
        route = route ? 0 : (plan?.side ?? (this._random(2) ? 1 : -1));
        obstacle('box', blocked);
      } else if (code === 'W') {
        route = plan?.side ?? (route ? -route : this._random(2) ? 1 : -1);
        obstacle('cart', -route);
      } else if (code === 'J' || code === 'S') {
        if (plan?.last) route = plan.section.exitLane;
        obstacle(code === 'J' ? 'jump' : 'slide', 0);
      } else {
        route = 'LCR'.indexOf(code) - 1;
        for (const lane of LANES) if (lane !== route) obstacle('box', lane);
      }
      if (plan) id = plan.id + 2; // two prop slots per staged row, including singletons
      const interval = Math.min(0.4, 2.05 / speedAt(t));
      for (const offset of [-2 * interval, -interval, 0, interval]) {
        let height = 0.61;
        if (code === 'J' && Math.abs(offset) < JUMP / 2) {
          height += heightAt(0.5 + offset / JUMP);
        } else if (code === 'S' && Math.abs(offset) < SLIDE / 2) height = 0.32;
        this._fish(metresAt(t + offset), route, height, false, ++id);
      }
      if (!plan) {
        this._route = route;
        this._id = id;
      }
      return first;
    }

    _stage(section) {
      const { scene, order, visit, exitLane, entryLane } = section;
      const index = (order % 3 + visit * (order & 8 ? 1 : 2)) % 3;
      const [phrase, a, b] = SCENES[scene][index];
      section.variant = 'ABC'[index];
      // A cart before a mandatory outside lane sends Ted across twice.
      // For a final L/R, choose the reflection that rejoins the common exit.
      section.mirror = phrase.endsWith('R') || phrase === 'LCW' ? exitLane < 0 : exitLane > 0;
      const first = section.start + 2.65;
      const extra = 0.43 * Math.max(0, 1 - first / RAMP);
      const times = [first, first + a / 100 + extra, first + (a + b) / 100 + 2 * extra];
      section.rows = [];
      let from = entryLane;
      for (let i = 0; i < 3; i++) {
        const code = mirrored(phrase[i], section.mirror);
        const side = code === 'W' && /[LR]$/.test(phrase) && i === 1 ? -exitLane : exitLane;
        const row = this._gate(times[i], code, {
          section, id: section.baseId + 6 * i, index: i, from, side, last: i === 2,
        });
        section.rows.push(row);
        from = row.openLane;
      }
      if (scene === 'escape') {
        section.portal = section.rows[0].z;
        section.apartment = section.variant === 'C' ? section.rows[2].z : 0;
      }
      return times[2];
    }

    _removeStage(section) {
      const inside = item => item.id > section.baseId && item.id <= section.baseId + 18;
      this.obstacles = this.obstacles.filter(o => !inside(o));
      this.pickups = this.pickups.filter(f => !inside(f));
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
        portal: 0,
        scene: { 2: 'chase', 6: 'flood', 10: 'parcels', 14: 'escape' }[slot],
      });
      const section = this.rooms.at(-1);
      if (section.scene) {
        section.order = sceneOrder(this.seed, slot);
        section.entryLane = this._route;
        // At a window the chair rolls into the arrival lane after landing.
        section.exitLane = (section.scene === 'escape' ? this._route : -this._route)
          || (sceneOrder(this.seed, this._section) & 1 ? 1 : -1);
      }
    }

    _extend(until) {
      // Reserve a clear approach and exit. Each section is one short phrase.
      while (this._through < until) {
        let t = timeAt(this._through) + 2.65;
        const section = this.rooms.at(-1);
        if (section.scene) {
          section.visit = this._visits[section.scene]++;
          section.baseId = this._id;
          this._id += 18; // 3 × (two possible props and four fish)
          t = this._stage(section);
          this._route = section.exitLane;
        } else {
          const choices = PHRASES[this._zone];
          const mirror = this._random(2);
          const phrase = this._section === 1
            ? ['WJS', 'WSJ', 'WBJ', 'WCS'][this._random(4)]
            : section.fork
              ? ['BJB', 'BSB'][this._random(2)]
              : choices[this._random(choices.length)];
          for (const [i, code] of [...phrase].entries()) {
            this._gate(t, mirrored(code, mirror));
            if (this._section === 1 && !i) this._offer(12, this._route, 'magnet');
            if (i < 2) t += 1.42 + 0.53 * Math.max(0, 1 - t / RAMP) + 0.06 * this._random(3);
          }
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
        delete o.settleAt;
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
      const skipped = next.scene;
      const [zone, codes] = { chase: [1, 'JS'], flood: [2, 'SJ'], parcels: [shop, 'JJ'] }[skipped];
      this._removeStage(next);
      next.room = zone;
      next.scene = undefined;
      next.detour = true;
      delete next.variant;
      delete next.visit;
      delete next.mirror;
      next.rows = next.rows.map((row, i) => {
        const code = codes[i] || 'LCR'[exit.lane + 1];
        return this._gate(row.at, code, {
          section: next, id: next.baseId + 6 * i, index: i, from: entry.lane,
        });
      });
      // Only a deliberate detour releases a visit. Normal play has 32 s of
      // lookahead, but a long recording may already contain the next cycle.
      this._visits[skipped]--;
      for (const future of this.rooms) {
        if (future.z <= next.z || future.scene !== skipped || !future.rows) continue;
        this._removeStage(future);
        future.visit--;
        this._stage(future);
      }
      this.obstacles.sort((a, b) => a.z - b.z);
      this.pickups.sort((a, b) => a.z - b.z);
    }

    get sceneTime() {
      return this.section.scene ? this.trackTime - this.section.start : -1;
    }

    // The room ID identifies the full section. Its floor changes at the
    // window and, in cut C, once more at the neighbour's washing line.
    static floorAt(section, z) {
      if (z < section.portal || (section.apartment && z >= section.apartment)) return 2;
      return section.room;
    }

    get floorRoom() {
      return TedRunModel.floorAt(this.section, this.distance);
    }

    get windowLead() {
      return this.section.scene === 'escape' ? this.section.rows[0].at - this.trackTime : Infinity;
    }

    get throughWindow() {
      return this.windowLead <= 0.30 && this.windowLead > -0.21;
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

    clearance(gate) {
      return OPENINGS[gate.prop] || OPENINGS.shelf;
    }

    get tuck() {
      if (!this.slide) return this._bumpTuck * smooth((this.invulnerable - 0.9) / 0.1);
      return smooth((SLIDE - this.slide) / LOWER) * smooth(this.slide / RISE);
    }

    // Envelope of the articulated mesh in side view. The hips lag the head.
    // Riding the banister is purely decorative and never reduces these heights.
    get headTop() {
      return this.y + 1.055 - 0.465 * this.tuck;
    }

    get backTop() {
      return this.y + 0.79 - 0.265 * this.tuck ** 2;
    }

    get _rate() {
      return this.effects.boost ? 1.3 : this.risk ? 1.1 : 1;
    }

    // HUD cues reflect the current target, even while Ted is changing lanes.
    // An accepted action clears its cue. A double lane change gives two cues.
    get prompt() {
      if (this.over || this.effects.boost) return null;
      const turn = this._nextTurn();
      if (turn && !turn.accepted) {
        const seconds = (timeAt(turn.z) - this.trackTime) / this._rate;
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
        const seconds = (timeAt(z) - this.trackTime) / this._rate;
        if (seconds > 1.45) break;
        const low = kind === 'slide' && this.clearance(gate);
        const half = gate.half || depth(kind);
        const entry = (timeAt(z - (low ? low.front : half)) - this.trackTime) / this._rate;
        if (this.effects.ghost && entry <= this.effects.ghost) continue;
        if (kind === 'box' || kind === 'cart') {
          if (kind === 'box' ? gate.lane !== target : target === gate.openLane) continue;
          if (gate.prop === 'robot' && this.jump > 0) return null;
          // When a single carton blocks the middle both directions work.
          // Point to the one with the fish, so visual and text cues agree.
          const dir = gate.openLane - target;
          const travel = this._shift + Math.abs(dir) * CHANGE;
          return { kind, prop: gate.prop, z, action: direction(dir), seconds,
            active: !this._queued && entry >= travel };
        }
        if (seconds > 0.68 || this[kind] > 0 || this._followUp) return null;
        const exit = (timeAt(z + (low ? low.rear : half)) - this.trackTime) / this._rate;
        // Enter on the plateau and clear the rear within the slide duration.
        // A late rise can be held under this gate. Leave one tick at each lip.
        const jumpLead = JUMP * (0.5 - Math.sqrt(0.25 - (gate.half ? 0.04 : 0.62) / 5.2));
        const ready = low ? LOWER : jumpLead;
        const until = low ? SLIDE : JUMP - jumpLead;
        const wait = this.jump || this.slide;
        return {
          kind,
          prop: gate.prop,
          z,
          action: kind === 'jump' ? 'up' : 'down',
          seconds,
          active: wait <= BUFFER + 1e-9 && !this._holding() &&
            entry >= ready + wait + STEP && exit <= until + wait - STEP &&
            (!low || entry <= SLIDE - RISE + wait - STEP),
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
        if (turn && turn.z <= metresAt(this.trackTime + this._rate * (turn.fork ? 1.9 : 1.25))) {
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
      if (this.jump || this.slide) {
        if (this._followUp || (this.jump ? action !== 'down' : action !== 'up') ||
            (this.jump || this.slide) > BUFFER + 1e-9 || this._holding()) return false;
        this._followUp = action;
        return true;
      }
      if (action === 'up') this.jump = JUMP;
      else this.slide = SLIDE;
      this._events.push({ type: action === 'up' ? 'jump' : 'slide' });
      return true;
    }

    clearInput() {
      this._followUp = null;
    }

    _holding() {
      return !!this._under && this.distance <= this._under.z + this.clearance(this._under).rear;
    }

    _hit(kind) {
      if (this.over) return;
      if (this.strict && kind === 'turn') {
        this.clearInput();
        this.over = this.missedTurn = true;
        this._events.push({ type: 'over', kind });
        return;
      }
      if (this.invulnerable) return;
      this.clearInput();
      this._bumpTuck = kind === 'slide' ? this.tuck : 0;
      if (kind === 'slide') {
        this.slide = 0;
        this._under = null;
      }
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
      // Delay only the rise of a slide that actually cleared the front edge.
      if (this.slide && (this.slide > RISE + 1e-9 || !this._holding())) {
        this.slide = decay(this.slide);
        if (!this.slide && !this._followUp) this._events.push({ type: 'rise' });
      }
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

    _finishRow(gate) {
      gate.passed = true;
      if (this._under === gate) this._under = null;
      if (this._lastRow === gate.z || this._failedRow === gate.z) return;
      let tight = false;
      for (const other of this.obstacles) {
        if (other.z !== gate.z) continue;
        if (!other.passed || other.protected) return;
        if (other.tight) tight = true;
      }
      this._lastRow = gate.z;
      this.combo++;
      if (this.combo % 5 === 0) {
        this.proud = 1.15;
        this._events.push({ type: 'combo', count: this.combo });
      }
      if (tight) {
        this.closeCall = 0.62;
        this._events.push({ type: 'near', prop: gate.prop });
      }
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
        const low = gate.kind === 'slide' && this.clearance(gate);
        if (gate.z < z - (low ? low.rear : half)) {
          this._finishRow(gate);
          continue;
        }
        if (gate.z > z + (low ? low.front : half)) continue;
        // Once protected on entry Ted may leave the entire collider safely,
        // even when his last fraction of a second of ghost runs out inside it.
        if (lastGhostTick || this.effects.ghost || this.effects.boost || this.recovery) {
          gate.protected = gate.passed = true;
          if (this._under === gate) this._under = null;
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
            this.clearInput();
            this._events.push({ type: 'over', kind: 'fall' });
            return;
          }
        } else if (gate.kind === 'cart') {
          margin = Math.abs(gate.x - this.x) - 1.4;
          if (gate.prop === 'robot') margin = Math.max(margin, this.y - 0.4);
        } else if (gate.kind === 'box') margin = Math.abs(gate.lane * WIDTH - this.x) - 0.79;
        else if (gate.kind === 'jump') margin = this.y - 0.4;
        else {
          // All margins are in metres. Allow 15 mm for the fur outline.
          margin = low.height + 0.015 - Math.max(this.headTop, this.backTop);
          if (margin >= 0 && this.slide && !this._under) this._under = gate;
        }
        if (margin < (low ? 0.035 : 0.21)) gate.tight = true;
        if (margin < 0) {
          gate.passed = true;
          if (this._failedRow === gate.z) continue;
          this._failedRow = gate.z;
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
        if (!item.pull && Math.abs(item.y - (this.y + 0.61 - 0.29 * this.tuck)) > 0.6) continue;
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
      if (this.effects.ghost && this.windowLead <= JUMP / 2 && this.windowLead > JUMP / 2 - STEP &&
          this.trackTime + this.effects.ghost >= timeAt(this.section.portal - depth('jump')) &&
          !this.jump && !this.slide) {
        this.input('up');
      }
      this._move();
      this._contacts(lastGhostTick);
      // Resolve landing contact first. A hit or fall on this exact tick
      // cancels the request before it can emit a spurious slide or jump.
      if (this._followUp && !this.jump && !this.slide) {
        const action = this._followUp;
        this.clearInput();
        this.input(action);
      }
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

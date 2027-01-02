'use strict';

// Regellogik in Sekunden. Nur der Spielplan verbraucht den gesetzten Zufallsgenerator.
const Arcade = (() => {
  const modes = [
    ['Klassisch', 60, '60 Sekunden Punktejagd. Verschone Ted!'],
    ['Blitzrunde', 20, '20 Sekunden im Turbotempo.'],
    ['Überleben', Infinity, 'Drei Leben. Pro entkommener Figur oder Ted-Treffer verlierst du ein Leben.'],
    ['Nur Martin', 60, 'Nur Martin und Gold-Martin zählen. Andere kosten Punkte.'],
    ['Nicht den Ted', 60, 'Der Chef taucht besonders oft auf.'],
    ['Chaos', 60, 'Schnelle Boni und wechselnde Sonderregeln.'],
    ['Zwei Spieler', 45, 'Zweimal 45 Sekunden am selben Gerät. Gleiche Reihenfolge.'],
  ];
  // Name, Lack, Schatten, Spielfeld, Reflex, Ereignis, Geräusch
  const arenas = [
    ['Die Spielhalle', '#fd2634', '#85051a', '#1039b0', '#167dfa', 'Martin-Invasion', 'bell'],
    ['Martins Burgerrestaurant', '#ff5115', '#8a1420', '#a71424', '#ff7a23', 'Burgerregen', 'cup'],
    ['Die WG', '#22b699', '#034449', '#592991', '#bd5de6', 'Wäschetag', 'creak'],
    ['Dianas Autobahn', '#fc353c', '#8a1529', '#192337', '#4c5a72', 'Diana übernimmt', 'pass'],
    ['Das Büro', '#2283c3', '#092857', '#16646e', '#42afaa', 'Kaffeepause', 'keys'],
    ['Die Schweizer Alpen', '#ee2a40', '#851234', '#3887ca', '#9cecff', 'Schneegestöber', 'bird'],
    ['Das Bergkino Rex', '#9b30bc', '#380c4f', '#361453', '#972e64', 'Zombie-Premiere', 'slide'],
    ['Die Geschäftsleitung', '#e5a02c', '#794218', '#05313b', '#107769', 'Chefsache', 'mrr'],
  ];
  // Ziffernblock und Abstand zum nächsten Auftritt in Zehnteln eines Takts.
  // Jede Folge hat im Mittel einen Takt pro Figur, einschliesslich der Pausen.
  const patterns = [
    [['753951', [8, 10, 19, 10, 7, 6]], ['15937', [8, 8, 14, 8, 12]], ['35791', [7, 9, 16, 8, 10]]],
    [['4628', [5, 13, 9, 13]], ['8264', [6, 15, 5, 14]], ['17539', [5, 14, 12, 5, 14]]],
    [['17395', [9, 9, 9, 13, 10]], ['93715', [8, 11, 8, 15, 8]], ['31975', [11, 7, 11, 7, 14]]],
    [['789654', [8, 8, 13, 8, 8, 15]], ['321456', [7, 8, 15, 7, 8, 15]], ['456987', [9, 8, 12, 9, 8, 14]]],
    [['794613', [7, 12, 7, 12, 7, 15]], ['215487', [8, 13, 8, 13, 8, 10]], ['895623', [9, 12, 9, 12, 9, 9]]],
    [['147963', [9, 9, 16, 9, 9, 8]], ['369741', [9, 10, 15, 9, 10, 7]], ['258741', [10, 9, 14, 10, 9, 8]]],
    [['519', [15, 5, 10]], ['7328', [5, 15, 5, 15]], ['6482', [5, 16, 5, 14]]],
    [['2856', [8, 10, 14, 8]], ['6491', [7, 12, 15, 6]], ['1357', [9, 9, 16, 6]]],
  ];
  const powers = [
    'Doppelhammer',
    'Riesenhammer',
    'Zeitlupe',
    'Doppelte Punkte',
    'Combo-Schutz',
    '+3 Sekunden',
    'Goldener Hammer',
  ];
  const events = {
    'Martin-Invasion': 'Überall Martin!',
    Burgerregen: 'Martin gibt doppelte Punkte',
    Wäschetag: 'Alle tragen falsche Schnurrbärte',
    'Diana übernimmt': 'Diana zählt dreifach',
    Kaffeepause: 'Lara zählt doppelt',
    Schneegestöber: 'Figuren bleiben länger',
    'Zombie-Premiere': 'Doppelte Punkte für Zombies',
    Chefsache: 'Ted kontrolliert • doppelter Abzug',
    Schnurrbartalarm: 'Alle tragen falsche Schnurrbärte',
  };
  const scores = { martin: 100, diana: 200, lara: 150, ted: -400, gold: 1000 };
  const clamp = (x) => Math.max(0, Math.min(x, 1));
  function rng(seed) {
    let x = seed >>> 0;
    return () => (x = (Math.imul(1664525, x) + 1013904223) >>> 0) / 4294967296;
  }
  const goal = (mode, kind) => kind !== 'ted' && (mode !== 3 || kind === 'martin' || kind === 'gold');
  const smooth = (u) => u * u * (3 - 2 * u);
  function pose(a, time) {
    const age = time - a.born,
      left = a.until - time;
    const hit = time - a.hit;
    const rise = a.act === 0 ? 0.31 : a.act === 1 ? 0.085 : 0.16;
    // Die Feder beschleunigt, bremst oben und schwingt einmal nach. Beim
    // Einziehen löst die Rastung erst langsam, dann fällt der Schlitten.
    const lift = smooth(clamp(age / rise));
    const settle = clamp((age - rise) / 0.14);
    const stop = 0.026 * Math.sin(settle * Math.PI * 2) * (1 - settle);
    let height = (lift + stop) * (1 - clamp(1 - left / 0.19) ** 2);
    if (a.kind === 'diana' && a.trick) height *= 1 - 0.64 * Math.exp(-(((age - 0.36) / 0.09) ** 2));
    if (a.kind === 'martin' && a.trick) height *= 1 - 0.48 * Math.exp(-(((age - 0.62) / 0.14) ** 2));
    if (a.hit != null) height = a.atHit * (1 - smooth(clamp((hit - 0.14) / 0.24)));
    const shield =
      a.kind === 'lara' &&
      a.trick &&
      age > 0.12 &&
      age < Math.min(0.64, (a.until - a.born) * 0.51) &&
      a.hit == null;
    const block = shield && a.blocked != null ? time - a.blocked : -1;
    return { age, height, shield, block, hit: a.hit == null ? -1 : hit };
  }

  // Time and slot alone determine the moving side edges. A hammer still
  // has to hit an opaque part of the figure inside those edges.
  function laneWindow(i, time) {
    const row = Math.floor(i/3);
    const swing = Math.sin(time * (2.4 + row * .5) + i * 1.8) * 29;
    return { left:swing-43, right:swing+43 };
  }

  class Round {
    constructor(mode, arena, seed) {
      Object.assign(this, {
        mode,
        arena,
        seed,
        random: rng(seed),
        rhythm: rng(Math.imul(seed, 0x9e3779b1)),
        pattern: 0,
        beat: 0,
        lastSlot: -1,
        lastDeadline: 0,
        elapsed: 0,
        time: 0,
        remaining: modes[mode][1],
        score: 0,
        attempts: 0,
        success: 0,
        reaction: {},
        counts: { martin: 0, diana: 0, lara: 0, ted: 0 },
        combo: 0,
        best: 0,
        lives: 3,
        charge: 0,
        power: -1,
        powerEnd: 0,
        special: '',
        specialEnd: 0,
        eventIndex: 0,
        bonusIndex: 0,
        nextEvent: mode === 1 ? 5 : 8,
        next: 0,
        serial: 0,
        over: false,
        cues: [],
        holes: Array(9).fill(null),
        free: Array(9).fill(0),
      });
    }
    get threshold() {
      return this.mode === 5 ? 3 : 6;
    }
    get difficulty() {
      return this.mode === 1 ? 1 : clamp(this.elapsed / (this.mode === 2 ? 85 : 70));
    }
    emit(type, data = {}) {
      this.cues.push({ type, ...data });
    }
    specialEvent() {
      const index = this.eventIndex++;
      const choices = ['Martin-Invasion', 'Burgerregen', 'Diana übernimmt', 'Chefsache', 'Schnurrbartalarm'];
      this.special =
        !index || (index % 3 === 0 && this.mode !== 5)
          ? arenas[this.arena][5]
          : choices[(this.seed + index - 1) % choices.length];
      // Keine Runde ohne gültige Ziele oder mit widersprüchlicher Punkteanzeige.
      if (this.mode === 3 && ['Diana übernimmt', 'Kaffeepause'].includes(this.special))
        this.special = 'Burgerregen';
      this.specialEnd = this.time + (this.mode === 1 ? 4 : 6);
      this.nextEvent += this.mode === 5 ? 7 : this.mode === 1 ? 9 : 13;
      this.emit('event');
    }
    desk(i, time = this.time) {
      if (this.arena !== 4 || time < 2.8) return '';
      const turn = Math.floor((time-2.8)/4.5);
      const first = (this.seed % 9 + turn*5) % 9;
      if (i !== first && i !== (first+4)%9) return '';
      const phase = time - (2.8 + turn*4.5);
      return phase < 1.2 ? 'warning' : phase < 3.7 ? 'closed' : '';
    }
    nextBeat() {
      const choices = patterns[this.arena];
      if (this.beat === choices[this.pattern][0].length) {
        // Bei jedem Wechsel eine andere Folge, manchmal mit einem freien Zwischenton.
        this.pattern = (this.pattern + 1 + Math.floor(this.rhythm() * 2)) % choices.length;
        this.beat = 0;
        if (this.rhythm() < 0.4) return { slot: -1, pace: 1, step: -1 };
      }
      const [keys, gaps] = choices[this.pattern];
      const step = this.beat++;
      return { slot: '789456123'.indexOf(keys[step]), pace: gaps[step] / 10, step };
    }
    chooseSlot(open, slot, t) {
      const draw = this.random();
      if (this.arena === 4) {
        const alternate = open.filter((i) => i % 3 !== this.lastSlot % 3);
        if (alternate.length) open = alternate;
      }
      if (open.includes(slot)) return slot;
      // Ersatz möglichst in derselben Bewegung: Ecke, Fahrspur oder Spalte.
      const row = (i) => Math.floor(i / 3);
      const preferred = open.filter((i) => {
        if (this.arena === 6) return i !== 4;
        if (slot < 0) return true;
        if (this.arena === 2) return i % 2 === 0 && i !== 4;
        if (this.arena === 3) return row(i) === row(slot);
        if (this.arena === 4 || this.arena === 5) return i % 3 === slot % 3;
        return row(i) === row(slot) || i % 3 === slot % 3;
      });
      const candidates = preferred.length ? preferred : open;
      if (this.arena === 3 && slot >= 0) {
        // Bei mehreren Ausweichspuren die am weitesten zur Mitte offene wählen.
        const offset = (i) => {
          const { left, right } = laneWindow(i, t + 0.16);
          return Math.abs(left + right);
        };
        return candidates.reduce((a, b) => offset(a) < offset(b) ? a : b);
      }
      return candidates[Math.floor(draw * candidates.length)];
    }
    spawn() {
      const r = this.random,
        t = this.next,
        d = this.difficulty;
      // Reservierungen bleiben auch nach einem Treffer bestehen. So sieht Spieler 2 denselben Plan.
      // Die längste Bürofigur inklusive Laras Verzögerung und Rücklauf muss Platz haben.
      const open = this.free.flatMap((end, i) =>
        end <= t && !this.desk(i,t) && !this.desk(i,t+2.55) ? [i] : []);
      const { slot, pace, step } = this.nextBeat();
      const tempo = (0.64 - d * 0.34) * (this.special === 'Martin-Invasion' ? 0.65 : 1);
      const gap = tempo * pace * (0.96 + r() * 0.08) * (this.arena === 5 ? 1.02 : 1);
      this.next += this.mode === 2 ? Math.max(0.22, gap) : gap;
      if (!open.length) return;
      const i = this.chooseSlot(open, slot, t);
      this.lastSlot = i;
      // Bei der Geschäftsleitung bündelt sich Teds übliche Chance auf dem dritten Takt.
      // Gold wird genau einmal regulär ausgewürfelt. Sonderregeln behalten Vorrang.
      const board = this.arena === 7 && step >= 0 && !this.special && this.mode !== 4;
      const roll = r(),
        ted = this.special === 'Chefsache' ? 0.58 : this.mode === 4 ? 0.48 : board ? [0, 0, 0.54, 0.18][step] : 0.18;
      let kind =
        roll < 0.018
          ? 'gold'
          : roll < 0.018 + ted
            ? 'ted'
            : roll < 0.018 + ted + (1 - ted) * 0.48
              ? 'martin'
              : r() < 0.52
                ? 'diana'
                : 'lara';
      if (kind !== 'gold') {
        if (this.special === 'Martin-Invasion') kind = 'martin';
        if (this.special === 'Diana übernimmt' && kind !== 'ted') kind = 'diana';
        if (this.special === 'Kaffeepause' && kind !== 'ted' && r() < 0.65) kind = 'lara';
      }
      if (this.arena === 7 && kind === 'gold') this.next = Math.max(this.next, t + tempo * 1.5);
      const born = t + (kind === 'lara' ? r() * Math.min(0.32, gap * 0.55) : 0);
      const span =
        { martin: 1.65, ted: 1.66, diana: 1.19, lara: 1.52, gold: 0.95 }[kind] *
        (1 - 0.31 * d) *
        (0.93 + 0.15 * r()) *
        (this.special === 'Schneegestöber' ? 1.5 : this.arena === 5 ? 1.015 : 1);
      let until = born + span;
      if (this.mode === 2 && goal(this.mode, kind)) {
        // Auch bei kurzen Paaren und nach einem langen Auftritt nie zwei Leben auf einmal verlieren.
        until = Math.max(until, this.lastDeadline + 0.2);
        this.lastDeadline = until;
      }
      this.free[i] = until + 0.42;
      const a = {
        i,
        kind,
        born,
        until,
        id: ++this.serial,
        act: Math.floor(r() * 16),
        trick: r() < 0.34,
        hit: null,
      };
      if (board && step < 2) a.trick = false;
      if (board && step === 2) {
        a.trick = true;
        if (kind === 'ted') a.act = 0;
      }
      this.holes[i] = a;
      this.emit('spawn', { a });
    }
    advance(dt) {
      if (this.over || dt <= 0) return;
      // Kleine feste Teilschritte halten Spawnfolge und Ablauf auch bei langsamen Frames stabil.
      const step = 1 / 120;
      this.debt = (this.debt || 0) + dt;
      while (this.debt + 1e-10 >= step && !this.over) {
        this.debt -= step;
        this.elapsed += step;
        this.remaining -= step;
        this.time += step * (this.power === 2 ? 0.54 : 1);
        if (this.elapsed >= this.powerEnd) this.power = -1;
        if (this.time >= this.specialEnd) this.special = '';
        if (this.remaining < 1e-8) {
          this.remaining = 0;
          this.over = true;
          break;
        }
        if (this.time >= this.nextEvent) this.specialEvent();
        for (const a of this.holes) {
          if (a && a.appeared == null && this.time >= a.born) a.appeared = this.elapsed;
          if (!a || this.time < (a.hit == null ? a.until : a.hit + 0.4)) continue;
          this.holes[a.i] = null;
          if (a.hit == null && goal(this.mode, a.kind)) {
            this.breakCombo();
            if (this.mode === 2) {
              this.lives--;
              this.emit('escape', { a });
              if (!this.lives) {
                this.over = true;
                break;
              }
            }
          }
        }
        if (!this.over && this.time >= this.next) this.spawn();
      }
    }
    breakCombo() {
      if (this.power !== 4) this.combo = 0;
    }
    grant() {
      this.charge = 0;
      let key = (this.seed + this.bonusIndex++ * 3) % powers.length;
      if ((key === 5 && [2, 6].includes(this.mode)) || (key === 2 && this.mode === 6)) key = 6;
      if (key === 5) this.remaining += 3;
      else {
        this.power = key;
        this.powerEnd = this.elapsed + 6;
      }
      this.emit('bonus', { key });
    }
    eligible(a) {
      if (!a || a.hit != null || this.holes[a.i] !== a || this.over || this.desk(a.i) === 'closed') return false;
      const p = pose(a, this.time);
      return p.height > 0.12 && !p.shield;
    }
    strike(a, neighbours = [], contact = {}) {
      if (this.over || (a && a.hit != null)) return;
      // Ein einziges Ergebnis für Wertung, Ton und Bild. grant() kann den
      // Hammer schon mitten in der Auswertung des ersten Ziels wechseln.
      const power = this.power;
      const shot = { ...contact, id: a?.id, i: a?.i ?? contact.i, power, time: this.time, hits: [] };
      this.attempts++;
      if (contact.miss || !this.eligible(a)) {
        const shield = a && this.holes[a.i] === a && this.desk(a.i) !== 'closed' && pose(a, this.time).shield;
        shot.result = contact.miss || (shield ? 'shield' : a ? 'early' : 'empty');
        if (shot.result === 'shield') {
          a.blocked = this.time;
          a.side = contact.side ?? 0;
        }
        this.breakCombo();
        this.emit('miss', { a, shot });
        return shot;
      }
      shot.result = 'hit';
      const valid = goal(this.mode, a.kind);
      if (valid) {
        this.success++;
        // Only direct hits count. The elapsed clock stays real-time during slow motion.
        const sample = this.reaction[a.kind] ??= { count: 0, sum: 0 };
        sample.count++;
        sample.sum += this.elapsed - (a.appeared ?? this.elapsed);
      }
      const targets = [a];
      if (valid && (power === 0 || power === 1)) {
        for (const other of neighbours) {
          if (targets.includes(other) || !this.eligible(other) || !goal(this.mode, other.kind)) continue;
          targets.push(other);
          if (power === 0) break;
        }
      }
      for (const b of targets) {
        const kind = b.kind;
        b.atHit = pose(b, this.time).height;
        b.side = b === a ? contact.side ?? 0 : 0;
        b.hit = this.time;
        let points = scores[kind];
        if (valid) {
          this.counts[kind === 'gold' ? 'martin' : kind]++;
          this.combo++;
          this.best = Math.max(this.best, this.combo);
          const eventBoost =
            this.special === 'Diana übernimmt' && kind === 'diana'
              ? 3
              : (this.special === 'Burgerregen' && kind === 'martin') ||
                  (this.special === 'Kaffeepause' && kind === 'lara') ||
                  this.special === 'Zombie-Premiere'
                ? 2
                : 1;
          if (kind !== 'gold') points *= eventBoost * (power === 3 ? 2 : power === 6 ? 3 : 1);
          if (++this.charge >= this.threshold) this.grant();
        } else {
          if (kind === 'ted') {
            this.counts.ted++;
            if (this.special === 'Chefsache') points *= 2;
            if (this.mode === 2 && --this.lives <= 0) this.over = true;
            this.combo = 0;
          } else {
            points = -150;
            this.breakCombo();
          }
        }
        this.score += points;
        const hit = { a: b, points };
        shot.hits.push(hit);
        this.emit('hit', { ...hit, shot });
      }
      return shot;
    }
  }
  return { modes, arenas, events, powers, Round, pose, clamp, goal, rng, laneWindow };
})();
if (typeof module !== 'undefined') module.exports = Arcade;

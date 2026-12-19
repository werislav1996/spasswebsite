/* Offline mixer. Sample groups share the library, music and contact sounds
   are performed live. Only the fixed-step model decides when a contact occurs. */
(() => {
  'use strict';
  const { max, min, abs } = Math;
  const profiles = {
    card: ['paper', 'wood2', 630],
    wood: ['wood', 'creak', 970],
    paper: ['paper', 'drawer', 1260],
    rubber: ['wood2', 'slide', 475],
    cloth: ['paper', 'step0', 396],
    soil: ['step1', 'step2', 800],
    metal: ['clink', 'clunk', 3560],
    stone: ['wood', 'clunk', 1350],
    glass: ['cup', 'clink', 4890],
    ice: ['slide', 'cup', 3870],
    butter: ['water', 'cup', 730],
    leather: ['creak', 'wood2', 670],
    bounce: ['wood2', 'slide', 470],
    plastic: ['switch', 'relay', 1830],
    bread: ['paper', 'step0', 500],
    snow: ['step2', 'paper', 2300],
  };
  const rooms = [0.93, 0.37, 0.72, 0.14, 0.09, 0.57, 0.96, 0.48];
  const calls = new Set(['mew', 'mrr', 'trill', 'softCall', 'question', 'purrBreath', 'purr', 'purrLoud']);
  const score = [
    [77, [0, 7, 12, 15, 14, 7, 10, 3], 'triangle'],
    [104, [0, 4, 7, 11, 14, 7, 4, 2], 'sine'],
    [133, [0, 7, 12, 16, 7, 14, 10, 7], 'triangle'],
    [91, [0, 7, 16, 9, 12, 16, 19, 14], 'triangle'],
    [66, [0, 12, 15, 7, 14, 10, 7, 3], 'sine'],
    [92, [0, 12, 7, 3, 10, 7, 12, 14], 'triangle'],
    [57, [0, 7, 12, 19, 16, 14, 12, 7], 'sine'],
    [76, [0, 12, 19, 24, 28, 19, 16, 14], 'sine'],
  ];
  // A single, eight-second cadence in F. Each row gives an eighth-note
  // position, lead, sustain and optional left-hand voicing. Leave room for
  // Martin's last sentence, then answer it with the opening figure.
  const summit = [
    [0, 72, 0.61, [41, 48, 57]],
    [1, 77, 0.65],
    [2, 81, 0.87],
    [4, 79, 0.41],
    [5, 76, 0.44],
    [6, 77, 1.17, [38, 45, 53]],
    [9, 74, 0.63],
    [10, 72, 0.73],
    [12, 69, 1.38, [34, 41, 50]],
    [16, 65, 0.95],
    [18, 67, 1.12, [36, 43, 52]],
    [21, 69, 0.67],
    [23, 72, 0.56],
    [24, 77, 1.37, [41, 48, 57]],
    [25, 81, 0.91],
    [26, 84, 1.16],
  ];
  const speakers = { M: 'Martin', L: 'Lara', D: 'Diana' };
  const ambients = [
    ['water', 'switch', 'creak'],
    ['wood', 'keys', 'mrr'],
    ['cup', 'water', 'drawer'],
    ['bird', 'paper', 'bell'],
    ['bell', 'bird', 'pass'],
    ['clink', 'wood', 'clunk'],
    ['bell', 'bird', 'creak'],
    ['bird', 'mrr', 'bell'],
  ];
  class ClimbSound extends TedAudio {
    constructor(settings, say, listen) {
      super('pet');
      this.settings = settings;
      this.say = say;
      this.listen = listen;
      this.tension = 0;
      this.resolveUntil = 0;
      this.used = new Set();
      this.active = false;
      this.region = 0;
      this.hush = 0;
    }
    // Two long-running, filtered noise sources avoid clicks between grains.
    // The same AudioContext is suspended on pause and reused on the next climb.
    texture(hz, q, bus = this.foley) {
      const src = this.ctx.createBufferSource(),
        filter = this.ctx.createBiquadFilter(),
        volume = this.ctx.createGain();
      src.buffer = this.noise;
      src.loop = true;
      filter.type = 'bandpass';
      filter.frequency.value = hz;
      filter.Q.value = q;
      volume.gain.value = 0;
      src.connect(filter).connect(volume).connect(bus);
      src.start();
      return { level: volume.gain, hz: filter.frequency };
    }
    textures(m, t) {
      // One continuous bed of filtered friction, including while braking.
      const glide = m.on?.smooth ? min(1, (m.glide || 0) / 8) : 0,
        pressureOnIce = m.brake || 0;
      this.runners.level.setTargetAtTime(
        this.settings.effects ? glide * (0.21 + 0.32 * pressureOnIce) : 0,
        t,
        0.035,
      );
      this.runners.hz.setTargetAtTime(570 + 1640 * glide + 980 * pressureOnIce, t, 0.05);
      const exterior = m.zone >= 3;
      const drop = min(1, max(0, (-m.vy - 2) / 11)),
        altitude = min(1, m.height / m.map.top);
      const strength = exterior ? 0.047 + altitude * 0.078 + abs(m.wind) * 0.023 : 0;
      this.wind.level.setTargetAtTime(m.finished ? 0 : strength + 0.31 * drop, t, 0.115);
      this.wind.hz.setTargetAtTime(350 + altitude * 400 + drop * 1250 + 91 * Math.sin(t * 0.59), t, 0.13);
      // A swinging box can be very fast while the paw stays planted.
      // Keep one friction voice across the slip and its last claw strokes.
      const rub = m.grip ? m.sliding * 1.2 : (m.scrabble || 0) * 1.8;
      const pressure =
        m.on?.smooth || !this.settings.effects ? 0 : min(1, rub + (m.grip ? m.strain * 0.14 : 0));
      const profile = profiles[m.held?.mat ?? this.slipMaterial] || profiles.wood;
      this.claws.level.setTargetAtTime(
        pressure > 0.07 ? (0.085 + 0.19 * pressure) * (0.85 + 0.15 * Math.sin(t * 70)) : 0,
        t,
        0.018,
      );
      this.claws.hz.setTargetAtTime(profile[2] * (0.76 + pressure * 0.57), t, 0.032);
      if (m.grip && pressure > 0.22 && t >= this.nextScratch) {
        this.sample(profile[0], 0.058 + 0.095 * pressure, {
          rate: 0.76 + 0.43 * pressure,
          x: (m.px - m.x) * 0.26,
          variant: 0.24,
          group: 'scratch',
        });
        this.nextScratch = t + 0.26 - 0.12 * pressure;
      }
      if (t > this.nextFold && (abs(m.spin) > 1.6 || m.strain > 0.7)) {
        this.sample('paper', 0.09 + 0.11 * m.wear, {
          rate: 1.12 - m.wear * 0.41,
          variant: 0.31,
          group: 'fold',
        });
        this.nextFold = t + 0.55;
      }
    }
    // The recording choices are deliberately different even on a mono phone.
    // Use one cooldown so a slip, fall and landing cannot all meow at once.
    react(mood, t, wait = 0) {
      if (!this.settings.effects || t + wait < this.nextMeow) return;
      const [name, rate, volume] = {
        fear: ['mew', 1.29, 0.36],
        frustration: ['mrr', 0.79, 0.39],
        relief: ['trill', 1.06, 0.33],
      }[mood];
      this.sample(name, volume * (this.speech.talkUntil > t ? 0.64 : 1), {
        rate,
        wait,
        variant: 0.09,
        group: 'reaction',
      });
      this.nextMeow = t + wait + 2.15;
    }
    effort(m, t) {
      const hanging = m.grip && !m.on;
      const gripAge = hanging ? m.grip.age : 0;
      const drop = m.peak - m.height;
      const falling = !m.on && !m.grip && drop > 1.6 && m.vy < -6.9;
      const danger = max(
        (m.on?.stress || 0) > 0.63 ? m.on.stress : 0,
        hanging && m.sliding > 0.57 ? min(1, m.sliding) : 0,
        hanging && m.held?.pendulum ? (m.pivot?.radius ? 0.85 : 0.57) : 0,
        hanging && m.pivot && abs(m.vx) > 3 ? 0.61 : 0,
        falling ? min(1, drop / 4) : 0,
      );
      const level = this.speech.talkUntil > t ? 0.55 : 1;
      if (danger && m.height > 1.3 && t >= this.nextPulse) {
        const cycle = 0.76 - 0.32 * danger;
        // The upper partial is audible on speakers that roll off below 150 Hz.
        for (const [time, gain] of [
          [t, 0.094],
          [t + cycle * 0.27, 0.064],
        ]) {
          this._tone(time, 131, 67, 0.17, gain * level, 'sine', this.tedBus || this.foley, 0.014);
          this._tone(time, 254, 159, 0.105, gain * 0.44 * level, 'triangle', this.tedBus || this.foley, 0.01);
        }
        this.nextPulse = t + cycle;
      }
      if (falling && m.height > 1.7) this.react(m.failCount ? 'frustration' : 'fear', t);
      if (gripAge > 1.6 && m.idle < 28 && t >= this.nextBreath) {
        const strain = min(1, 0.37 + m.strain * 0.55 + gripAge * 0.036);
        const gain = (0.056 + 0.092 * strain) * level;
        const cycle = 1.86 - 0.75 * strain;
        this._air(t, 0.36, gain, 1980 + 400 * strain, this.tedBus || this.foley, 0.125);
        const out = t + cycle * 0.33;
        this._air(out, 0.56, gain * 1.26, 950 + 200 * strain, this.tedBus || this.foley, 0.095);
        this._tone(
          out,
          397 + 58 * strain,
          291,
          0.31,
          0.013 * level,
          'sine',
          this.tedBus || this.foley,
          0.065,
        );
        if (strain > 0.7) this.sample('purrBreath', 0.14, { rate: 1.26, group: 'strain', gap: 3.7 });
        this.nextBreath = t + cycle;
      }
    }
    debris(e, m, t) {
      const clips = {
        stack: ['crack', 'paper', 'wood2', 'wood'],
        pot: ['cup', 'clink', 'cup', 'clink'],
        cloud: ['paper', 'water', 'step1', 'paper'],
        floe: ['crack', 'clink', 'step2', 'clink'],
        snow: ['step2', 'step0', 'step2', 'step1'],
      }[e.kind] || ['wood2', 'wood', 'creak', 'step0'];
      const origin = max(-0.36, min(0.36, (e.x - m.x) * 0.13));
      const drift = (origin === 0 ? Math.sign(e.x) || 1 : Math.sign(origin)) * 0.085;
      const room = m.zone < 3 ? 0.8 : 0.26;
      // Impacts hit progressively lower shelves. Panning, damping, pitch and
      // level recede together so the downward motion also reads in mono.
      for (const [i, name] of clips.entries()) {
        this.sample(name, [0.45, 0.38, 0.32, 0.28][i], {
          wait: [0, 0.145, 0.385, 0.81][i],
          x: origin + drift * i,
          y: [0, 0.12, 0.31, 0.55][i],
          rate: 1.21 - 0.17 * i,
          low: 10400 - 2420 * i,
          variant: 0.11,
          room,
          group: 'debris' + i,
        });
      }
      this._air(t, 0.55, 0.17, e.kind === 'cloud' ? 2100 : 740, this.foley, 0.03);
    }
    summitPhrase(t) {
      while (this.beat < summit.length) {
        const [slot, pitch, duration, chord] = summit[this.beat];
        const at = this.summitAt + slot * 0.286;
        if (at > t + 0.12) break;
        this.beat++;
        if (!this.music || at < t - 0.055) continue;
        const level = this.speech.talkUntil > t ? 0.42 : 1;
        if (chord)
          for (const [i, n] of chord.entries()) this._note(at + 0.033 * i, n, 1.64, 0.079 * level, 'sine');
        this._note(at, pitch, duration, 0.101 * level, 'sine');
        this._note(at + 0.009, pitch + 12, 0.41 * duration, 0.032 * level, 'triangle');
        this._note(at + 0.055, pitch + 19, 0.29 * duration, 0.018 * level, 'sine');
      }
    }
    skyline(m, t) {
      if (m.zone === 4) {
        // Street traffic below, church bells above.
        this.sample('pass', 0.135, { ambient: true, rate: 0.62, x: -0.52, low: 1230, room: 0.54 });
        for (const d of [0, 0.94])
          for (const [ratio, volume] of [
            [1, 0.083],
            [2.05, 0.033],
            [2.73, 0.016],
          ]) {
            const hz = ratio * (d ? 294 : 247);
            this._tone(t + d, hz, hz * 0.998, 2.24, volume, 'sine', this.ambientBus, 0.018);
          }
      }
      if (m.zone === 5) {
        for (let j = 0; j < 4; j++)
          this.sample('clink', 0.18, {
            ambient: true,
            wait: 0.23 * j,
            x: 0.46,
            rate: 0.6 + j * 0.02,
            group: 'hammer' + j,
          });
        this._tone(t, 83, 106, 1.46, 0.064, 'triangle', this.ambientBus, 0.38);
      }
      if (m.zone === 6) {
        for (let j = 0; j < 3; j++)
          this.sample('bell', 0.13 / (1 + j * 0.68), {
            ambient: true,
            wait: j * 0.58,
            rate: 0.61,
            room: 0.95,
            low: 1880,
            x: 0.43 - j * 0.34,
            group: 'echo' + j,
          });
      }
    }
    begin(greeting = 'start') {
      this.unlock();
      if (!this.ctx) return;
      if (!this.fx) {
        this.speechBus = this.ctx.createGain();
        this.speechBus.connect(this.sfx);
        this.foley = this.ctx.createGain();
        this.foley.connect(this.sfx);
        this.tedBus = this.ctx.createGain();
        this.ambientBus = this.ctx.createGain();
        this.ambientBus.connect(this.foley);
        this.tedBus.connect(this.foley);
        this.petSounds = new TedScene(this.ctx, this.tedBus);
        this.scenery = new TedScene(this.ctx, this.ambientBus);
        this.wind = this.texture(520, 0.82, this.ambientBus);
        this.claws = this.texture(730, 1.74, this.tedBus);
        this.runners = this.texture(980, 1.13);
        this.fx = new TedScene(this.ctx, this.foley);
        this.speech = new TedScene(this.ctx, this.speechBus);
        for (const name of ['paper', 'wood', 'creak']) this.fx.decode(name);
        for (const name of calls) this.petSounds.decode(name);
      }
      this.clearEffects();
      this.speech.stop();
      this.tension = this.resolveUntil = this.nextFlap = 0;
      this.lastSceneTime = null;
      this.sawBone = false;
      this.quietUntil = 0;
      this.pause(false);
      this.apply();
      this.active = true;
      this.beat = 0;
      this.next = this.ctx.currentTime + 0.15;
      this.nextBed = this.nextTalk = this.nextScratch = this.nextPurr = this.hush = 0;
      this.amb = 0;
      this.nextBell = this.nextBrush = 0;
      this.lastStroke = null;
      this.swingDirection = 0;
      this.idled = false;
      this.near = false;
      this.used.clear();
      this.holdLine = null;
      this.nextHit = this.nextLanding = this.nextRelease = 0;
      this.slipMaterial = null;
      this.startLine = greeting;
      this.nextFold = this.nextSky = 0;
      this.nextBreath = this.nextPulse = this.nextMeow = 0;
      this.region = 0;
    }
    clearEffects() {
      this.fx?.stop();
      this.petSounds?.stop();
      this.scenery?.stop();
    }
    musicLevel() {
      return 0.51 * (this.settings.musicVolume ?? 1);
    }
    mixMusic() {
      if (!this.song || !this.ctx || this.paused) return;
      const g = this.song.gain,
        t = this.ctx.currentTime;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(this.settings.music ? this.musicLevel() : 0, t, 0.014);
    }
    apply() {
      this.setMusic(this.settings.music);
      this.mixMusic();
      if (this.tedBus) {
        this.tedBus.gain.setTargetAtTime(this.settings.tedVolume ?? 1, this.ctx.currentTime, 0.014);
        this.ambientBus.gain.setTargetAtTime(this.settings.ambientVolume ?? 1, this.ctx.currentTime, 0.014);
      }
      if (this.foley) {
        const t = this.ctx.currentTime;
        this.foley.gain.cancelScheduledValues(t);
        this.foley.gain.setTargetAtTime(this.settings.effects ? 1 : 0, t, 0.014);
        if (!this.settings.effects) {
          this.lastStroke = null;
          this.wind.level.setTargetAtTime(0, t, 0.01);
          this.claws.level.setTargetAtTime(0, t, 0.01);
          this.runners.level.setTargetAtTime(0, t, 0.01);
        }
      }
      // Speech remains independent when the effects switch is off.
      if (!this.settings.effects) this.clearEffects();
      if (!this.settings.voices) {
        this.speech?.stop();
        this.holdLine = null;
      }
      if (this.speechBus)
        this.speechBus.gain.value = this.settings.voices ? (this.settings.voiceVolume ?? 1) : 0;
      if (this.ctx && this.ctx.currentTime < this.quietUntil) this.holdSilence();
    }
    holdSilence(delay = 0) {
      const t = this.ctx.currentTime;
      for (const [bus, on, level] of [
        [this.foley, this.settings.effects, 1],
        [this.song, this.settings.music, this.musicLevel()],
      ]) {
        const gain = bus.gain;
        gain.cancelScheduledValues(t);
        gain.setTargetAtTime(0, t + delay, 0.045);
        gain.setTargetAtTime(on ? level : 0, this.quietUntil, 0.29);
      }
    }
    pause(v) {
      this.lastStroke = null;
      if (v) {
        this.speech?.stop();
        this.clearEffects();
        this.runners?.level.setTargetAtTime(0, this.ctx.currentTime, 0.012);
        this.claws?.level.setTargetAtTime(0, this.ctx.currentTime, 0.012);
        this.holdLine = null;
      }
      super.pause(v);
      if (!v) this.mixMusic();
      if (!v && this.ctx && this.ctx.currentTime < this.quietUntil) this.holdSilence();
    }
    stop() {
      this.active = false;
      this.pause(true);
    }
    _schedule() {
      if (!this.active || this.paused || !this.ctx) return;
      const t = this.ctx.currentTime,
        zone = this.region;
      if (zone === 8) return this.summitPhrase(t);
      const [tempo, notes, shape] = score[zone],
        beat = 30 / tempo;
      if (this.next < t) this.next = t + 0.02;
      while (this.next < t + 0.12) {
        const i = this.beat++ % 64,
          bar = i >> 3,
          k = i % 8;
        if (this.music && t > this.hush && bar !== 3 && bar !== 7) {
          const at = this.next + (zone === 2 && k % 2 ? 0.082 : 0),
            base = [49, 53, 55, 50, 50, 46, 48, 53][zone] + [0, 5, 0, 7, 0, -5, 7, 0][bar],
            level =
              (this.speech?.talkUntil > t ? 0.42 : 1) *
              (0.88 + Math.random() * 0.12) *
              (1 - 0.63 * this.tension);
          if (t < this.resolveUntil && (k === 0 || k === 4))
            this._note(at + beat * 0.48, base + 19, beat * 2.8, 0.042 * level, 'sine');
          if (!k) this._note(at, base - 12, beat * 4.2, 0.073 * level, 'sine');
          if (k % 2 === 0 || [1, 2, 7].includes(zone)) {
            const key = base + notes[(k + bar * 2) % 8],
              duration = zone === 5 ? 0.18 : zone === 2 ? 0.31 : beat * 2.9;
            this._note(at, key, duration, 0.064 * level, shape);
            if (this.tension < 0.54) this._note(at, key + 12, duration * 0.45, 0.023 * level, 'sine');
            if (zone === 7) this._note(at + 0.083, key + 19, duration * 0.36, 0.012 * level, 'sine');
          }
          if ((zone === 2 || zone === 5) && k % 2)
            this._air(at, 0.12, 0.039, zone === 5 ? 2700 : 7600, this.song, 0.014);
          if (zone === 6 && k === 0) this._tone(at, 146, 147, 2.18, 0.054, 'triangle', this.song, 0.38);
        }
        this.next += beat;
      }
    }
    sample(name, v, options = {}) {
      if (!this.settings.effects) return;
      const pet = !options.ambient && calls.has(name);
      const pool = pet ? this.petSounds : options.ambient ? this.scenery : this.fx;
      const gain = pet ? this.settings.tedVolume : options.ambient ? this.settings.ambientVolume : 1;
      if (gain === 0) return;
      const room = rooms[this.region] ?? 0.35;
      const played = (pool || this.fx)?.play(name, v, { room, ...options });
      if (played && options.ambient && abs(options.x || 0) > 0.1) this.listen?.(options.x);
      if (played && this.region === 6 && !options.wait && (pet || options.ambient) && name !== 'bell') {
        (pool || this.fx).play(name, v * 0.21, {
          ...options,
          wait: 0.29,
          x: -(options.x || 0.28),
          low: 2850,
          group: 'valley',
          gap: 1.4,
        });
      }
    }
    comment(group, force = false, delay = 0) {
      if (!this.speech || !this.active || this.paused || (!this.settings.voices && !this.settings.subtitles))
        return;
      const t = this.ctx.currentTime;
      if (!force && (this.holdLine || this.nextTalk > t || this.speech.talkUntil > t)) return;
      const options = [];
      TED_CLIMB_LINES.forEach(([key], i) => {
        if (key === group && !this.used.has(i)) options.push(i);
      });
      if (!options.length) {
        const fallback = {
          fifth: 'again',
          plunge: 'big',
          rescue: 'catch',
          revenge: 'master',
          reunion: 'return',
        }[group];
        if (fallback) this.comment(fallback, force, delay);
        return;
      }
      const idx = options[Math.floor(Math.random() * options.length)];
      this.holdLine = { idx, time: max(t + delay, this.speech.talkUntil + 0.08) };
      if (this.settings.voices) this.speech.decode('climb' + idx);
    }
    deliver(t) {
      const line = this.holdLine;
      if (!line || t < line.time || this.ctx.state !== 'running') return;
      const [, who, text] = TED_CLIMB_LINES[line.idx];
      this.used.add(line.idx);
      this.holdLine = null;
      if (this.settings.voices)
        this.speech.play('climb' + line.idx, 0.75, {
          speech: true,
          x: who === 'D' ? 0.11 : who === 'L' ? -0.1 : 0,
        });
      if (this.settings.subtitles) this.say(speakers[who] + ' · ' + text, max(2.45, text.length * 0.063));
      this.nextTalk = t + 11;
    }
    // The inherited instrument defaults to the speech + effects master.
    // All game effects belong to the separately ducked foley bus instead.
    _tone(t, hz, end, duration, level, shape, bus = this.foley, attack) {
      return super._tone(t, hz, end, duration, level, shape, bus, attack);
    }
    _air(t, duration, level, hz, bus = this.foley, attack) {
      return super._air(t, duration, level, hz, bus, attack);
    }
    collar(t, level) {
      if (t < this.nextBell) return;
      this.nextBell = t + 1.1;
      const hz = 1520 + Math.random() * 115;
      const gain = level * (this.speech.talkUntil > t ? 0.54 : 1);
      this._tone(t, hz, hz * 0.98, 0.19, gain, 'sine', this.tedBus || this.foley);
      this._tone(t + 0.034, hz * 1.49, hz * 1.47, 0.27, gain * 0.52, 'sine', this.tedBus || this.foley);
    }
    // Paw movement relative to the box, independent of camera pans. A short
    // pair of filtered noise envelopes follows a brisk sweep or a grooming stroke.
    movement(m, t) {
      if (!this.settings.effects || m.finished || t < this.quietUntil) {
        this.lastStroke = null;
        return;
      }
      const x = m.px - m.x,
        y = m.py - m.y,
        last = this.lastStroke;
      this.lastStroke = { x, y, t };
      const dt = last ? t - last.t : 0;
      const speed = dt > 0 && dt < 0.15 ? Math.hypot(x - last.x, y - last.y) / dt : 0;
      const grooming = m.on && !m.grip && m.perched > 12.8 && m.perched < 15.35;
      if (!m.grip && (speed > 4.2 || grooming) && t >= this.nextBrush) {
        const level = (grooming ? 0.035 : min(0.086, 0.01 * speed)) * (this.speech.talkUntil > t ? 0.55 : 1);
        this._air(t, 0.14, level, 940, this.tedBus || this.foley, 0.035);
        this._air(t + 0.046, 0.095, level * 0.62, 2430, this.tedBus || this.foley, 0.019);
        this.nextBrush = t + (grooming ? 0.7 : 0.38);
      }
      if (!m.pivot) this.swingDirection = 0;
      else if (abs(m.vx) > 1.45) {
        const dir = Math.sign(m.vx);
        if (this.swingDirection && dir !== this.swingDirection) this.collar(t, 0.027);
        this.swingDirection = dir;
      }
    }
    contact(e, m, t) {
      const [a, b, hz] = profiles[e.mat] || profiles.wood;
      const pressure = min(1, max(e.speed || 0, e.catchSpeed || 0) / 9),
        level = 0.1 + 0.31 * pressure;
      const x = min(
          0.58,
          max(-0.58, e.type === 'land' ? (e.edge || 0) * 0.42 : ((e.x ?? m.px) - m.x) * 0.26),
        ),
        room = rooms[m.zone];
      this.sample(e.type === 'land' ? b : a, level, { rate: 0.78 + pressure * 0.39, variant: 0.26, x, room });
      this._air(t, 0.068 + pressure * 0.075, level * 0.33, hz);
      if (e.type === 'land') {
        const support = 1 - 0.76 * abs(e.edge || 0);
        this._tone(t, 134 + 83 * pressure, 56, 0.18, pressure * 0.15 * support, 'sine');
        if (b !== 'paper')
          this.sample('paper', 0.13 + 0.16 * pressure, { wait: 0.047, rate: 0.9, variant: 0.3, room });
        if (e.speed > 7 && b !== 'wood2') this.sample('wood2', 0.29 * support, { wait: 0.086, x: -x });
      }
    }
    act(e, m) {
      if (!this.ctx || this.paused) return;
      const t = this.ctx.currentTime;
      if (t < this.quietUntil && e.type !== 'win') return;
      if (e.mastered) this.comment(e.attempts >= 3 ? 'revenge' : 'master', true, 0.53);
      if (e.recordHeight) this.comment('record', false, 0.58);
      if (e.type === 'higher' || e.type === 'crux') this.resolveUntil = t + 3.3;
      if (e.type === 'saveGrip') {
        this.comment('rescue', true, 1.1);
        this.react('relief', t, 0.15);
        this.sample('purrLoud', 0.32, { wait: 0.81, rate: 1.1, group: 'relief', gap: 4 });
      }
      if (e.type === 'shortcut') this.comment('secret', false, 0.26);
      if (e.type === 'toast') this.comment('toast', false, 0.33);
      if (e.type === 'break' && e.kind !== 'snow')
        this.comment(e.kind === 'stack' ? 'crumble' : e.kind, false, 0.45);
      if (e.type === 'crux') this.react('relief', t, 0.08);
      if ((e.type === 'crux' || (e.type === 'higher' && e.challenge)) && this.settings.music) {
        const root = [58, 62, 64, 65, 62, 58, 60, 65][m.zone];
        for (const [i, n] of [0, 7, 12, 16].entries())
          this._note(t + i * 0.102, root + n, 0.82, 0.087, 'sine');
      }
      if (e.type === 'area') {
        this.comment('area' + e.zone, true, 0.3);
        this.hush = t + 1.6;
        this.sample('bell', 0.16, { rate: 1.3 });
      }
      if (e.type === 'switch') {
        this.comment('task' + e.zone, false, 0.27);
        this.sample(['door', 'creak', 'drawer', 'slide', 'clink', 'clunk', 'bell', 'bell'][e.zone], 0.46, {
          variant: 0.12,
        });
      }
      if (e.type === 'fall') {
        const deep = e.drop > 6;
        if (deep) {
          this.hush = t + 3.6;
          this.quietUntil = t + 2.45;
          this.holdLine = null;
          this.speech.stop();
          this.nextBed = t + 3;
          this.nextSky = t + 6;
          this.holdSilence(0.14);
        }
        this.react(e.repeat >= 2 || deep ? 'frustration' : 'fear', t, deep ? 2.63 : 0.34);
        const repeat = max(e.repeat, e.attempts || 0);
        const line = repeat === 5 ? 'fifth' : repeat > 5 ? 'again' : deep ? 'plunge' : 'small';
        this.comment(line, repeat === 5 || deep, deep ? 3.2 : 1.03);
      }
      if (['fish', 'ham', 'basil', 'sleep'].includes(e.type)) this.comment(e.type);
      if (e.type === 'win') {
        const ducked = t < this.quietUntil;
        this.region = 8;
        this.beat = 0;
        this.summitAt = t + 0.09;
        this.hush = this.quietUntil = 0;
        if (ducked) this.apply();
        this.nextPurr = t + 2.72;
        this.sample('purrLoud', 0.5);
        this.comment(e.returning ? 'rested' : 'end', true, 3.5);
      }
      if (!this.settings.effects) return;
      if (e.type === 'toast') {
        this.sample('slide', 0.46, { rate: 1.36 });
        this.sample('bell', 0.18, { wait: 0.065, rate: 1.48 });
      }
      if (e.type === 'travel') {
        const x = ['hoist', 'tram', 'ferry'].includes(e.motion) ? -0.35 : 0.38;
        if (e.motion === 'tram') {
          this.sample('bell', 0.34, { x: 0.53, rate: 1.12 });
          this.sample('bell', 0.24, { x: -0.28, rate: 1.05, wait: 0.24 });
        }
        this.sample(
          { trolley: 'slide', hoist: 'creak', seesaw: 'crack', tram: 'slide', ferry: 'creak', line: 'creak' }[
            e.motion
          ],
          0.26,
          {
            x,
            rate: 0.82,
            group: 'travel',
            gap: 1.5,
          },
        );
      }
      if (e.type === 'crackle') {
        this.sample('crack', 0.23, { rate: 1.34 });
        this._tone(t, 410, 173, 0.19, 0.11, 'triangle');
      }
      if (e.type === 'takeoff') this._air(t, 0.45, 0.13, 1600);
      if (e.type === 'arrive' && m.map.ledges[e.id]?.key === 'lip') {
        this.react('relief', t, 0.13);
        this.resolveUntil = t + 2.35;
      }
      if (e.type === 'arrive' && m.map.ledges[e.id]?.kind === 'powder') {
        this._air(t, 0.37, 0.24, 675);
        this.sample('paper', 0.24, { rate: 0.64 });
      }
      if (e.type === 'arrive' && m.map.ledges[e.id]?.smooth) this.react('fear', t);
      if (e.type === 'break' && e.kind === 'floe') this._tone(t, 182, 46, 0.58, 0.16, 'triangle');
      if (e.type === 'break') this.debris(e, m, t);
      if (e.type === 'swing') this.sample('creak', 0.21, { rate: 0.78 });
      // Gate all the layers of a contact, including the delayed claw sounds.
      // A genuine landing must still be audible after a quick paw catch.
      if (e.type === 'land' || e.type === 'grip' || e.type === 'tap') {
        const timer = e.type === 'land' ? 'nextLanding' : 'nextHit';
        if (t < this[timer]) return;
        this[timer] = t + 0.074;
        this.nextScratch = t + 0.115;
        this.nextFold = max(this.nextFold || 0, t + 0.15);
        this.contact(e, m, t);
      }
      if (e.type === 'release' && e.vy > 2) {
        if (t < this.nextRelease) return;
        this.nextRelease = t + 0.12;
        this.nextBrush = max(this.nextBrush || 0, t + 0.12);
        this._air(t, 0.17, 0.081, 1450);
        if (e.vy > 4.5) this.collar(t, 0.044);
      }
      if (e.type === 'grip' && e.catchSpeed > 3.5) this.collar(t, 0.044);
      if (e.type === 'land' && e.speed > 5) this.collar(t + 0.065, 0.033);
      if (e.type === 'saveGrip') this._air(t + 0.17, 0.49, 0.11, 1020, this.foley, 0.079);
      if (e.type === 'grip' && e.speed > 4 && ['wood', 'card', 'metal'].includes(e.mat)) {
        const hz = profiles[e.mat][2];
        // Two claws seat on the lip in quick succession.
        this._air(t + 0.021, 0.032, 0.066, 1.48 * hz);
        this._air(t + 0.053, 0.041, 0.038, 1.19 * hz);
      }
      if (e.type === 'shortcut') this.sample('question', 0.29, { group: 'curiosity', gap: 2.5 });
      if (e.type === 'spring') this._tone(t, 120, 530, 0.31, 0.103, 'triangle');
      if (e.type === 'slip') {
        this.slipMaterial = e.mat;
        if (!m.on && m.height > 1.6) this.react(m.failCount ? 'frustration' : 'fear', t);
      }
      if (e.type === 'fish' || e.type === 'net')
        for (let i = 0; i < 3; i++)
          this._note(t + i * 0.07, 76 + [0, 7, 12][i], 0.29, 0.078, 'sine', this.foley);
      if (e.type === 'basil') this.sample('crack', 0.32);
      if (e.type === 'ham') this.sample('trill', 0.31, { rate: 1.18 });
    }
    roomAction(zone, clock) {
      const previous = this.lastSceneTime;
      this.lastSceneTime = clock;
      if (
        !Number.isFinite(clock) ||
        !Number.isFinite(previous) ||
        clock - previous > 0.2 ||
        clock <= previous
      )
        return;
      const passed = (period, at) => previous % period < at && clock % period >= at;
      if (zone === 2 && passed(11, 6.57)) {
        this.sample('clink', 0.25, { ambient: true, x: -0.21, rate: 1.19 });
        this.sample('clink', 0.12, {
          ambient: true,
          x: -0.18,
          rate: 1.36,
          wait: 0.136,
          group: 'spoonBounce',
        });
      }
      if (zone === 4 && passed(1670 / 102, (1360 - 370 - 810) / 102))
        this.sample('bell', 0.14, { ambient: true, x: 0.48, rate: 0.91 });
      if (zone === 6 && passed(18, 3))
        this._air(this.ctx.currentTime, 3.6, 0.123, 332, this.ambientBus, 0.89);
      if (zone === 7 && passed(7, 5.36)) this.sample('bell', 0.094, { ambient: true, x: 0.34, rate: 1.56 });
    }
    update(m, clock) {
      if (!this.active || !this.ctx || this.paused || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      if (!m.finished && this.region !== m.zone) {
        this.region = m.zone;
        this.nextBed = t + 0.21;
        this.beat = 0;
      }
      if (this.startLine) {
        this.comment(this.startLine, false, 0.47);
        this.startLine = false;
      }
      const danger = max(
        m.on?.stress || 0,
        min(0.85, (m.glide || 0) / 10),
        m.grip ? (m.pivot ? 0.74 : m.strain * 0.68) : min(1, max(0, (-m.vy - 2) / 7)),
      );
      this.tension += (danger - this.tension) * (danger > this.tension ? 0.18 : 0.042);
      if (m.temptation && !this.sawBone) {
        this.sawBone = true;
        this.comment('tempted', false, 0.7);
        this.sample('softCall', 0.31, { x: m.temptation.x > m.x ? 0.15 : -0.15, group: 'curiosity', gap: 5 });
      }
      if (!m.temptation) this.sawBone = false;
      if (m.perched > 12 && !this.idled) {
        this.idled = true;
        this.comment('idle');
      }
      if (m.perched < 2) this.idled = false;
      if (m.height > m.map.top - 3.9 && !this.near) {
        this.near = true;
        this.comment('near');
      }
      // A queued line can wait. Keep the contact and the warning crack
      // audible until the landing, recovery or release is complete.
      const busy = !m.finished && (m.pivot || m.glide > 0.45 || (!m.on && !m.grip) || m.on?.stress > 0.44);
      if (!busy) this.deliver(t);
      if (!this.settings.effects) return;
      if ((m.perched > 17 || m.finished) && t >= this.nextPurr) {
        this.nextPurr = t + 1.75;
        this.sample(m.finished ? 'purrLoud' : 'purr', 0.32, { variant: 0.1 });
      }
      this.movement(m, t);
      this.textures(m, t);
      if (t < this.quietUntil) return;
      if (!m.finished && !m.on && !m.grip && m.vy < -7 && m.peak - m.height > 2 && t >= this.nextFlap) {
        const rush = min(1, (-m.vy - 7) / 7);
        this.sample('paper', 0.09 + 0.14 * rush, {
          ambient: true,
          x: min(0.48, max(-0.48, m.vx * 0.12)),
          rate: 1.14 + 0.35 * rush,
          variant: 0.18,
          group: 'flap',
        });
        this.nextFlap = t + 0.29 - rush * 0.12;
      }
      if (!m.finished) {
        this.effort(m, t);
        this.roomAction(m.zone, clock);
      }
      if (!m.finished && t >= this.nextSky && m.zone >= 4 && m.zone <= 6) {
        this.skyline(m, t);
        this.nextSky = t + 9.5 + Math.random() * 6;
      }
      if (!m.finished && t >= this.nextBed) {
        this.nextBed = t + 3.4 + Math.random() * 2.95;
        const k = this.amb++ % 3;
        this.sample(ambients[m.zone][k], m.zone === 0 ? 0.115 : 0.193, {
          x: k === 1 ? -0.39 : 0.33,
          rate: m.zone === 6 ? 0.76 : 1,
          ambient: true,
          variant: 0.2,
        });
        if (m.zone === 0) this._tone(t, 116, 113, 2, 0.019, 'triangle', this.ambientBus, 0.34);
        if (m.zone === 2) this._air(t, 1.36, 0.061, 4170, this.ambientBus, 0.21);
        if (m.zone === 5) this.sample('clunk', 0.22, { ambient: true, wait: 0.39, x: 0.35 });
      }
    }
  }
  window.ClimbSound = ClimbSound;
})();

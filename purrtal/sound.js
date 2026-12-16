/* Purrtal – room tone, responsive score and the institute's intercom.
   Load voices.js before sound.js. All media are local, including the speech.
   const audio = new PurrSound((speaker, text, seconds) => showCaption(...))
   audio.unlock() in the input gesture. room(1..18) or menu() sets the ambience.
   say('intro'|'hint'|'solved'|'reset'|'offer'|'bonus'|'shortcut'|'daily'|'night'|'final')
   fx(name, stereoPan = 0, strength = 1), pause(bool), settings({ music, effects, voice })
   Levels are 0..1. Muting Diana keeps the timed subtitles. dispose() releases the context. */
(() => {
  'use strict';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : 0));
  const tune = (n) => 220 * 2 ** (n / 12);
  const choose = (a) => a[Math.floor(Math.random() * a.length)];
  const jitter = (size = 0.06) => 1 + size * (Math.random() * 2 - 1);
  const wallTime = () => performance.now() / 1000;
  const wetLevel = 10 ** (-5 / 20);
  const cooldown = {
    step: 0.088,
    land: 0.13,
    bad: 0.16,
    can: 0.115,
    meow: 0.42,
    ui: 0.045,
    warp: 0.1,
    ear: 0.1,
    pad: 0.12,
  };
  const score = [
    // Pitches in semitones from A3, rests left for the clicks of the machinery.
    [0, null, 7, null, 14, 12, null, null, 3, null, null, 10, null, 7, 2, null],
    [0, null, null, null, 14, null, null, 7, null, null, 3, null, null, null, 2, null],
    [0, null, 7, null, null, 12, null, null, 10, 7, null, 2, null, null, 14, null],
    [12, null, 3, 7, null, null, 14, null, 7, null, 10, null, null, 3, 2, null],
  ];
  const footsteps = ['step0', 'step1', 'step2'];
  const stages = ['menu', 'ceramic', 'machine', 'kitchen'];
  class PurrSound {
    constructor(caption) {
      this.caption = typeof caption === 'function' ? caption : () => {};
      this.bank = window.PurrAudioBank || { lines: {}, samples: {} };
      this.volume = { music: 0.72, effects: 0.86, voice: 1 };
      this.ctx = null;
      this.live = new Set();
      this.samples = new Map();
      this.recent = new Map();
      this.frame = 0;
      this.voiceVersion = 0;
      this.dialog = null;
      this.roomId = 0;
      this.stage = 0;
      this.resetIndex = 0;
      this.paws = 0;
      this.mews = 0;
      this.paused = false;
      this.gates = [false, false];
      this.offset = 0;
      this.closed = false;
      this.timer = null;
    }

    // A silent clock still drives subtitles if WebAudio is unavailable.
    _time() {
      if (this.paused) return this.frozen;
      return (this.ctx ? this.ctx.currentTime : wallTime()) + this.offset;
    }
    unlock() {
      if (this.closed) return;
      if (!this.ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        const before = this._time();
        try {
          this.ctx = new Audio({ latencyHint: 'interactive' });
          this._build();
        } catch {
          try {
            this.ctx?.close()?.catch(() => {});
          } catch {}
          this.ctx = null;
          return;
        }
        this.offset = before - this.ctx.currentTime;
        this._atmosphere();
        this._prefetch();
      }
      if (!this.paused && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      this._tick();
    }
    settings(levels = {}) {
      for (const key of Object.keys(this.volume)) {
        if (Number.isFinite(levels[key])) this.volume[key] = clamp(levels[key]);
        if (this.ctx) this._fade(this.mix[key].gain, this.volume[key], 0.022);
      }
      if (this.ctx) this._duck(!!this.dialog);
    }
    pause(on) {
      if (this.closed || this.paused === !!on) return;
      if (on) {
        this.frozen = this._time();
        this.paused = true;
        clearTimeout(this.timer);
        this.ctx?.suspend().catch(() => {});
      } else {
        this.offset = this.frozen - (this.ctx ? this.ctx.currentTime : wallTime());
        this.paused = false;
        this.ctx?.resume().catch(() => {});
        this._tick();
      }
    }
    menu() {
      this.room(0);
    }
    room(id) {
      const next = clamp(Math.round(id), 0, 18);
      const same = next === this.roomId;
      this._cancelSpeech();
      this.roomId = next;
      this.stage = Math.ceil(next / 6);
      this.gates = [false, next === 1];
      this.recent.clear();
      this.frame++;
      this.coda = null;
      this.progress = 0;
      if (!this.ctx) return;
      for (const n of this.live) if (n.group === 'effects') this._cut(n);
      this._fade(this.pair.gain, 0, 0.06);
      if (!same) this._atmosphere();
      this._prefetch();
      this._tick();
    }
    dispose() {
      if (this.closed) return;
      this.closed = true;
      this.frame++;
      clearTimeout(this.timer);
      this._cancelSpeech();
      for (const n of this.live) this._cut(n);
      this.live.clear();
      this.samples.clear();
      this.ctx?.close().catch(() => {});
      this.ctx = null;
    }

    _gain(to, level = 1) {
      const g = this.ctx.createGain();
      g.gain.value = level;
      g.connect(to);
      return g;
    }
    _pan(to, side) {
      if (!this.ctx.createStereoPanner) return to;
      const node = this.ctx.createStereoPanner();
      node.pan.value = clamp(side, -1, 1);
      node.connect(to);
      return node;
    }
    _fade(param, value, seconds) {
      const now = this.ctx.currentTime;
      param.cancelScheduledValues(now);
      param.setTargetAtTime(value, now, seconds);
    }
    _build() {
      const c = this.ctx,
        limit = c.createDynamicsCompressor();
      limit.threshold.value = -7;
      limit.knee.value = 5;
      limit.ratio.value = 9;
      limit.attack.value = 0.003;
      limit.release.value = 0.17;
      limit.connect(c.destination);
      this.duck = this._gain(limit);
      this.mix = {
        music: this._gain(this.duck, this.volume.music),
        effects: this._gain(this.duck, this.volume.effects),
        voice: this._gain(limit, this.volume.voice),
      };
      // The delay taps receive signals after volume controls. They have no feedback path.
      this.space = this._gain(limit, 0.85);
      const wall = c.createBiquadFilter();
      wall.frequency.value = 4750;
      this.duck.connect(wall);
      this.mix.voice.connect(wall);
      for (const [seconds, amount, pan] of [
        [0.021, 0.104, -0.62],
        [0.036, 0.081, 0.74],
        [0.079, 0.051, -0.36],
        [0.139, 0.036, 0.46],
        [0.227, 0.019, -0.75],
      ]) {
        const d = c.createDelay(0.25);
        d.delayTime.value = seconds;
        wall.connect(d).connect(this._gain(this._pan(this.space, pan), amount));
      }
      this.noise = c.createBuffer(1, Math.ceil(c.sampleRate * 2.35), c.sampleRate);
      const pixels = this.noise.getChannelData(0);
      for (let i = 0; i < pixels.length; i++) pixels[i] = Math.random() * 2 - 1;
      this.pair = this._gain(this.mix.effects, 0);
      this.bed = this._gain(this.mix.effects, 0.8);
      // Quiet non-harmonic beating of ventilation fans. Continuous sources are created once.
      for (const [hz, amount, pan] of [
        [55, 0.024, 0.05],
        [110, 0.016, -0.48],
        [110.39, 0.013, 0.48],
        [165.15, 0.006, 0.59],
        [329.82, 0.003, -0.54],
      ]) {
        const osc = c.createOscillator();
        osc.frequency.value = hz;
        osc.connect(this._gain(this._pan(this.bed, pan), amount));
        osc.start();
      }
      const vent = c.createBufferSource(),
        low = c.createBiquadFilter();
      vent.buffer = this.noise;
      vent.loop = true;
      low.frequency.value = 720;
      vent.connect(low).connect(this._gain(this.bed, 0.036));
      vent.start();
      this.portals = [-0.52, 0.52].map((x, i) => {
        const p = this._pan(this.pair, x),
          r = c.createOscillator();
        r.frequency.value = i === 0 ? 220 : 220.56;
        r.connect(this._gain(p, 0.012));
        r.start();
        return p;
      });
    }
    _atmosphere() {
      const now = this.ctx.currentTime;
      this.beat = 0;
      this.progress = 0;
      this.nextBeat = now + 0.24;
      this.nextMachine = now + 2.7 + Math.random() * 2;
      this._fade(this.bed.gain, [0.5, 0.74, 1, 0.66][this.stage], 0.42);
      this._fade(this.space.gain, [0.73, 1, 0.82, 0.51][this.stage], 0.35);
      for (const n of this.live) if (n.group === 'music') this._cut(n);
    }
    _duck(talking) {
      if (this.ctx)
        this._fade(this.duck.gain, talking && this.volume.voice > 0 ? wetLevel : 1, talking ? 0.036 : 0.17);
    }
    _cut(n) {
      if (n.cut) return;
      n.cut = true;
      try {
        const t = this.ctx.currentTime;
        const gain = n.gain.gain;
        if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(t);
        else {
          const val = gain.value;
          gain.cancelScheduledValues(t);
          gain.setValueAtTime(val, t);
        }
        gain.linearRampToValueAtTime(0, t + 0.022);
        n.source.stop(t + 0.025);
      } catch {}
    }
    _play(source, group, at, duration, vol, pan, filter, attack, release, offset = 0) {
      const c = this.ctx;
      if (!c || this.closed || vol <= 0 || (this.live.size >= 70 && group !== 'voice')) return;
      at = Math.max(at, c.currentTime);
      const out = this.mix[group],
        spatial = pan ? this._pan(out, pan) : out;
      const gain = this._gain(spatial, 0);
      if (filter) source.connect(filter).connect(gain);
      else source.connect(gain);
      const param = gain.gain;
      param.setValueAtTime(0, at);
      param.linearRampToValueAtTime(vol, at + Math.min(attack, duration * 0.7));
      const end = at + duration;
      if (release > 0) {
        param.setValueAtTime(vol, Math.max(at + attack, end - release));
        param.exponentialRampToValueAtTime(0.00003, end);
      } else {
        param.setValueAtTime(vol, end - 0.008);
        param.linearRampToValueAtTime(0, end);
      }
      const n = { source, group, gain };
      this.live.add(n);
      source.onended = () => {
        this.live.delete(n);
        source.disconnect();
        filter?.disconnect();
        gain.disconnect();
        if (spatial !== out) spatial.disconnect();
      };
      if (source.buffer) source.start(at, offset);
      else source.start(at);
      source.stop(end + 0.008);
    }
    _tone(group, t, hz, to, d, vol, x = 0, attack = 0.008) {
      if (!this.ctx || vol <= 0) return;
      const osc = this.ctx.createOscillator();
      osc.frequency.setValueAtTime(hz, t);
      if (to !== hz) osc.frequency.exponentialRampToValueAtTime(to, t + d);
      this._play(
        osc,
        group,
        t,
        d,
        vol,
        x,
        null,
        attack,
        Math.abs(to / hz - 1) > 0.35 ? d * 0.6 : d - attack,
      );
    }
    _air(t, d, vol, x, hz, to, front = 0.18, group = 'effects') {
      const c = this.ctx,
        source = c.createBufferSource(),
        bp = c.createBiquadFilter();
      source.buffer = this.noise;
      bp.type = 'bandpass';
      bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(hz, t);
      bp.frequency.exponentialRampToValueAtTime(to, t + d);
      this._play(source, group, t, d, vol, x, bp, d * front, d * (1 - front), Math.random() * 0.35);
    }
    _decode(key) {
      const c = this.ctx;
      const data = this.bank.samples[key];
      if (!c || !data) return Promise.resolve(null);
      let job = this.samples.get(key);
      if (job) this.samples.delete(key);
      else {
        try {
          const raw = atob(data),
            buf = new Uint8Array(raw.length);
          for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
          job = c.decodeAudioData(buf.buffer).catch(() => null);
        } catch {
          job = Promise.resolve(null);
        }
      }
      this.samples.set(key, job);
      if (this.samples.size > 38) this.samples.delete(this.samples.keys().next().value);
      return job;
    }
    _prefetch() {
      if (!this.ctx) return;
      for (const clip of ['relay', 'switch', 'clink', 'mew', 'mrr', ...footsteps]) this._decode(clip);
      for (const type of ['intro', 'solved', 'hint']) {
        for (const [key] of this.bank.lines[this.roomId + '.' + type] || []) this._decode(key);
      }
    }
    _clip(key, t, vol, pan = 0, speed = 1, cutoff = 15000, group = 'effects', max = 10) {
      if (!this.ctx) return;
      const generation = this.frame,
        version = this.voiceVersion;
      this._decode(key).then((buf) => {
        if (
          !buf ||
          !this.ctx ||
          this.frame !== generation ||
          (group === 'voice' && version !== this.voiceVersion)
        )
          return;
        const c = this.ctx;
        if (c.currentTime > t + 0.29) return;
        const source = c.createBufferSource(),
          filter = c.createBiquadFilter();
        source.buffer = buf;
        source.playbackRate.value = speed;
        filter.frequency.value = cutoff;
        this._play(
          source,
          group,
          t,
          Math.min(max, (buf.duration - 0.036) / speed),
          vol,
          pan,
          filter,
          0.004,
          max < 3 ? 0.06 : 0,
          0.036,
        );
      });
    }

    _cancelSpeech() {
      this.voiceVersion++;
      const active = this.dialog;
      this.dialog = null;
      if (active?.captioned) this.caption('', '', 0);
      if (!this.ctx) return;
      for (const n of this.live) if (n.group === 'voice') this._cut(n);
      this._duck(false);
    }
    say(kind) {
      if (this.closed) return 0;
      const key =
        kind === 'reset'
          ? 'reset' + (this.resetIndex++ % 5)
          : this.bank.lines[this.roomId + '.' + kind]
            ? this.roomId + '.' + kind
            : kind;
      const lines = this.bank.lines[key];
      if (!Array.isArray(lines)) return 0;
      if (this.dialog?.key === key) return Math.max(0, this.dialog.end - this._time());
      this._cancelSpeech();
      const t = this._time();
      const voice = (this.dialog = { key, index: 0, parts: [], captioned: false, end: t });
      // Keep subtitles on the same clock as the score, even through a pause.
      let cursor = t + (kind === 'intro' ? 0.7 : 0.44);
      const gap = kind === 'solved' ? 0.285 : 0.2;
      for (const [name, phrase, length] of lines) {
        voice.parts.push({ name, phrase, at: cursor, length });
        cursor += length + gap;
      }
      voice.end = cursor + 0.15;
      if (this.ctx) {
        const now = this.ctx.currentTime;
        this._duck(true);
        this._clip('relay', now, 0.22, -0.27, 1.05, 8800, 'voice');
        this._tone('voice', now + 0.085, 660, 658, 0.31, 0.063, -0.18);
        this._tone('voice', now + 0.203, 493.9, 493, 0.29, 0.054, -0.18);
        const version = this.voiceVersion;
        for (const part of voice.parts) {
          this._decode(part.name).then((buf) => {
            if (!buf || this.closed || version !== this.voiceVersion) return;
            const offset = Math.max(0, this._time() - part.at);
            if (offset > buf.duration - 0.02) return;
            const source = this.ctx.createBufferSource();
            source.buffer = buf;
            this._play(
              source,
              'voice',
              part.at - this.offset,
              buf.duration - offset,
              0.97,
              -0.06,
              null,
              0.003,
              0,
              offset,
            );
          });
        }
        this._clip('switch', cursor - this.offset - 0.08, 0.135, -0.25, 0.85, 8900, 'voice');
        if (kind === 'final') {
          // The intercom signs off on the same cooking-pot motif introduced in act III.
          // A lazy response from Ted leaves room for the last syllable of "Feierabend".
          this._coda(cursor - this.offset + 0.1);
        }
        if (kind === 'bonus') {
          this._clip('mrr', voice.parts[2].at - this.offset - 0.34, 0.21, 0.33, 1.18, 7500, 'voice');
          this._clip('keys', voice.parts[4].at - this.offset - 0.26, 0.2, 0.38, 0.92, 6200, 'voice');
        }
      }
      this._tick();
      return voice.end - t;
    }
    _tick() {
      clearTimeout(this.timer);
      if (this.paused || this.closed) return;
      const v = this.dialog,
        t = this._time();
      if (v) {
        while (v.index < v.parts.length && v.parts[v.index].at <= t + 0.018) {
          const part = v.parts[v.index++];
          if (part.at + part.length > t) {
            v.captioned = true;
            const next = v.parts[v.index]?.at || v.end;
            this.caption('Diana', part.phrase, Math.max(0.16, next - t));
          }
        }
        if (t >= v.end) {
          if (v.captioned) this.caption('', '', 0);
          this.dialog = null;
          this._duck(false);
        }
      }
      if (this.ctx && this.ctx.state === 'running') {
        const t = this.ctx.currentTime;
        if (this.coda) {
          while (this.coda.length && this.coda[0].at <= t + 0.23) {
            const { at, pitch, i } = this.coda.shift();
            if (at < t - 0.15) continue;
            const x = ((i % 3) - 1) * 0.4;
            this._clip('cup', at, 0.113, x, 0.79 + pitch * 0.043, 4260, 'music');
            this._bell(at, tune(pitch + 12), 0.092, x, 'music', i === 12 ? 3.72 : 2.06);
            if (i % 4 === 0) this._tone('music', at, 110, 110, 2.45, 0.076, -x, 0.072);
            if (i === 12) this._clip('mrr', at + 0.38, 0.19, 0.22, 0.98, 4300, 'music');
          }
          if (!this.coda.length) this.coda = null;
        }
        if (this.nextBeat < t - 0.25) this.nextBeat = t + 0.03;
        if (this.nextBeat <= t + 0.23) this._score(this.nextBeat);
        if (this.nextMachine <= t + 0.26) this._machine(Math.max(t + 0.02, this.nextMachine));
      }
      if (this.ctx || this.dialog) this.timer = setTimeout(() => this._tick(), this.dialog ? 36 : 155);
    }
    _bell(t, hz, amount, pan, group = 'music', duration = 1.95) {
      this._tone(group, t, hz, hz * 0.998, duration, amount, pan);
      this._tone(group, t, hz * 2.008, hz * 2.002, duration * 0.58, amount * 0.25, pan);
      this._tone(
        group,
        t,
        hz * (this.stage === 2 ? 3.71 : 3.02),
        hz * 3,
        duration * 0.23,
        amount * 0.105,
        pan,
      );
    }
    _score(t) {
      const stage = this.stage;
      const index = this.beat++ % 64,
        bar = Math.floor(index / 16);
      this.nextBeat = t + [0.49, 0.59, 0.42, 0.455][stage];
      if (this.volume.music <= 0) return;
      const root = [0, -5, -7, -2][bar];
      const step = index % 16;
      const amp = stage === 0 ? 0.065 : 0.035;
      const side = Math.sin(index * 1.34) * 0.53;
      if (step === 0) {
        // Tension, pause, resolution. Give voice and footsteps the middle frequencies.
        for (const [shift, v, pan] of [
          [-12, 0.67, -0.43],
          [0, 0.34, 0.29],
          [7, 0.24, 0.49],
          [14, 0.12, -0.21],
        ]) {
          const f = tune(root + shift);
          this._tone('music', t, f, f * jitter(0.004), 7.25, amp * v, pan, 1.24);
        }
      }
      const note = score[stage][step];
      if (note !== null) {
        const pitch = tune(root + note + 12);
        this._bell(t, pitch, amp * (step === 0 ? 1 : 0.73), side, 'music', stage === 2 ? 1.57 : 2.92);
        if (stage === 3 && step % 4 === 0)
          this._clip('cup', t, 0.042, side, 0.83 + (step / 16) * 0.45, 3700, 'music');
      }
      if ((this.progress > 0 || !stage) && [3, 11, 14].includes(step)) {
        this._bell(t, tune(root + (step === 11 ? 19 : 12)), amp * 0.37, -side, 'music', 1.41);
      }
      if (stage === 2 && step % 4 === 2) {
        this._air(t, 0.19, 0.014, side, 1350, 480, 0.13, 'music');
        this._tone('music', t, 114, 75, 0.18, 0.025, side);
      }
    }
    _coda(t) {
      this.nextBeat = t + 7.15;
      const at = [0, 0.32, 0.73, 1.1, 1.79, 2.18, 2.68, 3.27, 3.94, 4.37, 4.67, 4.95, 5.61];
      this.coda = [0, 7, 14, 12, 3, 7, 10, 2, 0, 7, 14, 15, 12].map((pitch, i) => ({
        pitch,
        i,
        at: t + at[i],
      }));
    }
    _machine(t) {
      const side = choose([-0.74, 0.69]);
      this.nextMachine = t + 6.4 + Math.random() * 6;
      if (this.dialog || this.coda || this.volume.effects <= 0) return;
      switch (stages[this.stage]) {
        case 'menu':
          this._clip('purr', t, 0.075, side * 0.35, 0.96, 1500);
          break;
        case 'ceramic':
          this._clip('slide', t, 0.064, side, 0.66, 1180);
          this._clip('relay', t + 0.46, 0.045, side, 0.75, 1240);
          break;
        case 'machine':
          this._air(t, 1.57, 0.022, side, 290, 1310, 0.47);
          this._clip('clunk', t + 1.21, 0.079, side, 0.73, 1650);
          break;
        case 'kitchen':
          this._clip('drawer', t, 0.062, side, 0.76, 1480);
          this._clip('cup', t + 0.57, 0.051, -side, 0.91, 2620);
          break;
      }
    }
    // Optional continuously updated stereo positions for the two portal openings.
    gatesPan(left, right) {
      if (!this.ctx) return;
      [left, right].forEach((x, i) => {
        const p = this.portals[i]?.pan;
        if (p && Number.isFinite(x) && Math.abs(p.value - x) > 0.045)
          this._fade(p, clamp(x, -0.95, 0.95), 0.09);
      });
    }
    fx(name, pan = 0, strength = 1, via = false) {
      if (!this.ctx || this.closed || this.paused) return;
      const t = this.ctx.currentTime,
        x = clamp(pan, -1, 1),
        v = clamp(strength, 0, 1.5);
      if (v <= 0 || t - (this.recent.get(name) ?? -10) < (cooldown[name] || 0.042)) return;
      this.recent.set(name, t);
      const note = (a, b, d, level, at = 0, p = x, attack = 0.007) =>
        this._tone('effects', t + at, a, b, d, level * v, p, attack);
      const bell = (hz, level, at = 0, p = x, d = 1) => this._bell(t + at, hz, level * v, p, 'effects', d);
      const air = (a, b, d, level, at = 0, p = x, front = 0.18) =>
        this._air(t + at, d, level * v, p, a, b, front);
      const hit = (key, level, rate = 1, at = 0, p = x, filter = 12800, max = 10) =>
        this._clip(key, t + at, level * v, p, rate, filter, 'effects', max);
      switch (name) {
        case 'ui':
          note(924, 780, 0.103, 0.05);
          note(1650, 1550, 0.063, 0.016, 0.019);
          break;
        case 'gate0':
        case 'gate1': {
          const i = name === 'gate0' ? 0 : 1;
          const [f, g] = i ? [660, 220] : [192, 576];
          const side = clamp(x * 0.8 + (i ? 0.2 : -0.2), -0.94, 0.94);
          note(f, g, 0.39, 0.117, 0.003, side, 0.047);
          note(f * 2.01, g * 2, 0.34, 0.034, 0.012, side, 0.045);
          note(111, 62, 0.52, 0.092, 0.115, side);
          air(i ? 1190 : 440, i ? 395 : 2460, 0.55, 0.118, 0, side, 0.24);
          bell(g, 0.057, 0.245, side, 0.86);
          hit('clink', i ? 0.196 : 0.102, i ? 0.92 : 1.54, i ? 0.228 : 0.046, side);
          this.gates[i] = true;
          const port = this.portals[i];
          if (port.pan) this._fade(port.pan, side, 0.063);
          if (this.gates.every(Boolean)) this._fade(this.pair.gain, 0.84, 0.21);
          break;
        }
        case 'bad':
          note(342, 181, 0.148, 0.105);
          note(211, 144, 0.155, 0.052, 0.067);
          air(1610, 720, 0.19, 0.056);
          break;
        case 'warp': {
          const prev = Math.abs(x) < 0.15 ? -0.48 : -x,
            exit = Math.abs(x) < 0.15 ? 0.48 : x;
          air(1350, 273, 0.185, 0.23, 0, prev, 0.63);
          note(111, 48, 0.45, 0.205, 0.033);
          note(190, 782, 0.28, 0.078, 0.09, exit, 0.026);
          air(360, 2620, 0.47, 0.155, 0.099, exit, 0.18);
          bell(659, 0.044, 0.2, exit, 0.6);
          break;
        }
        case 'step': {
          const p = clamp(x + (this.paws % 2 ? 0.12 : -0.12), -0.94, 0.94);
          const k = footsteps[this.paws++ % 3];
          hit(k, 0.135, 1.48 * jitter(), 0, p, this.stage === 3 ? 2680 : 3480, 0.178);
          hit(footsteps[this.paws % 3], 0.067, 1.63 * jitter(), 0.059, -p * 0.56, 2370, 0.158);
          if (this.paws % 9 === 4) hit('bell', 0.043, 1.7, 0.023, p, 5530, 0.174);
          break;
        }
        case 'jump':
          hit('step1', 0.13, 1.5, 0, x, 2450, 0.152);
          note(217, 410, 0.174, 0.043);
          air(420, 1250, 0.23, 0.057);
          hit('bell', 0.078, 1.56, 0.012, x, 7600, 0.25);
          break;
        case 'land':
          note(127, 62, 0.215, 0.123);
          hit('step0', 0.27, 1.27, 0, x, 2480, 0.24);
          hit('step2', 0.18, 1.47, 0.062, x, 2130, 0.2);
          hit('bell', 0.085, 1.31, 0.041, x, 7100, 0.23);
          break;
        case 'bell':
          hit('bell', 0.143, 1.41 * jitter(), 0, x, 7750, 0.33);
          break;
        case 'mrr':
          hit('mrr', 0.34, jitter(0.064), 0, x, 8300);
          break;
        case 'purr':
          hit('purr', 0.31, 1.005, 0, x, 3200);
          hit('purr', 0.195, 0.965, 1.34, x, 2750);
          hit('purr', 0.113, 0.93, 2.73, x, 2040);
          break;
        case 'meow': {
          const k = this.mews++ % 4 === 2 ? 'mrr' : 'mew';
          const speed = jitter(0.088);
          hit(k, k === 'mew' ? 0.54 : 0.36, speed, 0, via ? 0 : x, 9500);
          if (via && this.gates.every(Boolean)) {
            // Only one acoustic hop, never a recursive echo.
            hit(k, 0.19, speed, 0.091, x, 3750);
          }
          break;
        }
        case 'pickup':
          hit('clink', 0.23, 1.23 * jitter());
          hit('mrr', 0.092, 1.3, 0.06, x, 2270, 0.32);
          note(295, 494, 0.188, 0.046, 0.03);
          break;
        case 'push':
          hit('step2', 0.215, 1.65, 0, x, 3150, 0.14);
          hit('clink', 0.22, 1.27, 0.035);
          air(328, 1290, 0.28, 0.106);
          break;
        case 'countdown':
        case 'tick':
          hit('relay', 0.123, 1.28);
          note(659, 658, 0.196, 0.064);
          break;
        case 'drop':
          hit('wood2', 0.175, 1.23, 0, x, 2500);
          hit('clink', 0.21, 0.94 * jitter(), 0.035);
          break;
        case 'can':
          hit('clunk', 0.249, 0.97 * jitter(0.13));
          hit('clink', 0.24, 1.2 * jitter(0.12), 0.03);
          note(390, 332, 0.197, 0.064);
          break;
        case 'pad':
          if (v < 0.7) {
            this.progress = Math.max(0, this.progress - 1);
            hit('relay', 0.21, 0.7);
            bell(330, 0.073, 0.04);
            bell(247, 0.07, 0.14);
            break;
          }
          this.progress++;
          hit('relay', 0.25, 0.87);
          bell(330, 0.1, 0.045);
          bell(495, 0.086, 0.146);
          break;
        case 'ear':
          hit('switch', 0.21, 1.48);
          bell(587, 0.083, 0.019);
          bell(879, 0.076, 0.113);
          break;
        case 'door':
          this.progress++;
          hit('clunk', 0.199, 0.87);
          hit('slide', 0.34, 0.74, 0.126);
          air(270, 1050, 0.69, 0.12, 0.079, x, 0.31);
          hit('relay', 0.15, 1.04, 0.56);
          [330, 495, 660, 825].forEach((f, i) => bell(f, 0.085 - i * 0.009, 0.103 + i * 0.086, x, 1.93));
          break;
        case 'paper':
          hit('paper', 0.325, 1.08);
          [659, 988, 1318].forEach((f, i) => bell(f, 0.084 - i * 0.015, 0.05 + i * 0.08));
          break;
        case 'win':
          [0, 7, 12, 14, 10, 7, 12].forEach((n, i) => {
            const at = [0, 0.144, 0.306, 0.59, 0.77, 0.93, 1.35][i];
            bell(tune(n + 12), 0.099, at, ((i % 3) - 1) * 0.38, 2.18);
            if (i % 2 === 0) hit('cup', 0.12, 0.81 + n * 0.037, at, 0, 4250);
          });
          note(220, 220, 2.06, 0.079, 0.05, 0, 0.16);
          note(330, 330, 2.28, 0.065, 0.36, 0, 0.14);
          break;
        case 'fall':
          air(1950, 193, 0.57, 0.14, 0, x, 0.32);
          hit('water', 0.23, 1.14, 0.15, x, 4200, 0.61);
          hit('mrr', 0.19, 1.15, 0.245, x, 3900, 0.48);
          break;
        case 'launch':
          hit('relay', 0.21, 1.07);
          hit('slide', 0.305, 1.48, 0.05);
          air(1300, 387, 0.72, 0.09, 0.06, x, 0.53);
          note(446, 166, 0.78, 0.057, 0.053, x, 0.069);
          break;
        case 'box':
          hit('paper', 0.315, 0.83);
          hit('wood2', 0.21, 0.91, 0.189, x, 1490);
          hit('purr', 0.23, 1.02, 0.26, x, 3800);
          hit('mrr', 0.25, 0.94, 0.81);
          break;
      }
    }
  }
  window.PurrSound = PurrSound;
})();

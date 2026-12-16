/* Local Web Audio instruments for the WG and the chase. No sound is fetched. */
(() => {
  'use strict';
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  const clamp = (v) => Math.min(1, Math.max(0, v));
  class TedAudio {
    constructor(mode) {
      this.pet = mode === 'pet';
      this.music = this.effects = true;
      this.paused = this.running = false;
      this.pressure = 0;
      this.barStep = this.foot = 0;
    }
    unlock() {
      try {
        if (!this.ctx) {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (!Context) return;
          const ctx = (this.ctx = new Context());
          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -12;
          limiter.ratio.value = 6;
          limiter.connect(ctx.destination);
          this.song = ctx.createGain();
          this.sfx = ctx.createGain();
          this.song.connect(limiter);
          this.sfx.connect(limiter);
          this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          const samples = this.noise.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
          if (!this.pet) this._motor();
          this.next = ctx.currentTime + 0.045;
          this._mix(true);
          this.clock = setInterval(() => this._schedule(), 55);
          this._schedule();
        }
        if (!this.paused && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      } catch (_) {
        /* A disabled audio device must never block play. */
      }
    }
    _mix(initial = false) {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      for (const [node, on, level] of [
        [this.song, this.music, 0.51],
        [this.sfx, this.effects, 0.76],
      ]) {
        const gain = node.gain,
          v = on && !this.paused ? level : 0;
        gain.cancelScheduledValues(t);
        if (initial) gain.value = v;
        else gain.setTargetAtTime(v, t, 0.014);
      }
    }
    setMusic(v) {
      this.music = !!v;
      this._mix();
    }
    setEffects(v) {
      this.effects = !!v;
      this._mix();
    }
    pause(v) {
      this.paused = !!v;
      if (!this.ctx) return;
      this._mix();
      if (this.paused) this.ctx.suspend().catch(() => {});
      else {
        this.next = this.ctx.currentTime + 0.055;
        this.ctx.resume().catch(() => {});
      }
    }
    _motor() {
      const c = this.ctx,
        g = (this.motor = c.createGain());
      g.gain.value = 0;
      g.connect(this.sfx);
      const osc = (this.rotor = c.createOscillator());
      osc.type = 'triangle';
      osc.frequency.value = 96;
      osc.connect(g);
      osc.start();
      const air = c.createBufferSource(),
        filter = (this.filter = c.createBiquadFilter());
      air.buffer = this.noise;
      air.loop = true;
      filter.type = 'bandpass';
      filter.frequency.value = 640;
      filter.Q.value = 0.65;
      air.connect(filter).connect(g);
      air.start();
    }
    chase(active, pressure = 0, zoomies = false) {
      this.turbo = active && zoomies;
      this.running = active;
      this.pressure = clamp(pressure);
      if (!this.motor) return;
      const t = this.ctx.currentTime,
        p = this.turbo ? 0.04 : this.pressure;
      this.rotor.frequency.setTargetAtTime(98 + 83 * p, t, 0.16);
      this.filter.frequency.setTargetAtTime(480 + 850 * p, t, 0.18);
      this.motor.gain.setTargetAtTime(
        active ? (this.turbo ? 0.009 : 0.033) + 0.109 * p : 0,
        t,
        active ? 0.15 : 0.055,
      );
    }
    _tone(t, f, end, d, level, type = 'sine', bus = this.sfx, attack = 0.006) {
      const c = this.ctx,
        o = c.createOscillator(),
        g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(end, t + d);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(level, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + d + 0.01);
      return o;
    }
    _air(t, d, volume, freq, bus = this.sfx, attack = 0.004) {
      const c = this.ctx,
        src = c.createBufferSource(),
        g = c.createGain(),
        fl = c.createBiquadFilter();
      src.buffer = this.noise;
      fl.type = 'bandpass';
      fl.frequency.value = freq;
      fl.Q.value = 0.62;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(volume, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      src.connect(fl).connect(g).connect(bus);
      src.start(t, Math.random() * 0.35);
      src.stop(t + d);
    }
    _note(t, n, d, v, type = 'triangle', bus = this.song) {
      this._tone(t, hz(n), hz(n), d, v, type, bus);
    }
    _schedule() {
      const c = this.ctx;
      if (!c || this.paused || c.state === 'closed' || (!this.pet && !this.running)) return;
      const tick = 30 / (this.pet ? 96 : this.turbo ? 174 : 144);
      if (this.next < c.currentTime) this.next = c.currentTime + 0.008;
      while (this.next < c.currentTime + 0.14) {
        const t = this.next,
          i = this.barStep % 8,
          bar = Math.floor(this.barStep / 8) % 8;
        if (this.music) {
          if (this.pet) {
            const chord = [
              [60, 64, 67, 71],
              [57, 60, 64, 67],
              [53, 57, 60, 64],
              [55, 59, 62, 69],
              [60, 64, 67, 71],
              [53, 57, 60, 64],
              [55, 59, 62, 67],
              [48, 55, 60, 64],
            ][bar];
            if (i === 0 || i === 5) this._note(t, chord[i === 0 ? 0 : 2] - 12, 0.9, 0.092, 'sine');
            if (i !== 2 && i !== 6) {
              const n = chord[[0, 2, 1, 3, 1, 2, 3, 2][i]] + 12;
              this._note(t, n, 0.54, 0.047);
              this._note(t, n + 12, 0.18, 0.012, 'sine');
            }
            if (bar % 2 === 0 && [0, 3, 5].includes(i))
              this._note(t, chord[2] + (i === 3 ? 17 : 12), 0.57, 0.038);
          } else {
            const root = [38, 38, 34, 36, 38, 41, 36, 33][bar];
            if (i % 2 === 0 || i === 3) this._tone(t, 154, 42, 0.23, 0.2, 'sine', this.song);
            if (i === 2 || i === 6) this._air(t, 0.156, 0.104, 1820, this.song);
            this._air(t, 0.055, i % 2 ? 0.058 : 0.026, 8000, this.song);
            if (i !== 2 && i !== 6) this._note(t, root + [0, 12, 0, 7, 0, 12, 0, 7][i], 0.245, 0.15);
            if (i % 2) this._note(t, root + 24, 0.18, 0.064);
            if (this.turbo) this._note(t, root + [31, 36, 39, 36][i % 4], 0.105, 0.049, 'sine');
            if (bar % 2 || this.pressure > 0.65) {
              const n = [24, 19, 15, 0, 12, 0, 15, 19][i];
              if (n) this._note(t, root + 12 + n, 0.21, 0.062);
            }
          }
        }
        this.next += tick;
        this.barStep = (this.barStep + 1) % 64;
      }
    }
    _voice(t) {
      const c = this.ctx,
        o = c.createOscillator(),
        formant = c.createBiquadFilter(),
        g = c.createGain();
      const d = this.pet ? 0.67 : 0.42,
        shift = (this.pet ? 1 : 1.32) * (0.94 + Math.random() * 0.12);
      o.type = 'sawtooth';
      o.frequency.setValueCurveAtTime(
        new Float32Array([286, 441, 592, 641, 633, 605, 501, 370, 261].map((x) => x * shift)),
        t,
        d,
      );
      formant.type = 'lowpass';
      formant.Q.value = 4;
      formant.frequency.setValueCurveAtTime(
        new Float32Array([480, 1050, 1840, 1970, 1530, 1030, 650]),
        t,
        d,
      );
      g.gain.setValueCurveAtTime(
        new Float32Array([0, 0.06, 0.111, 0.107, 0.09, 0.085, 0.075, 0.028, 0]),
        t,
        d,
      );
      o.connect(formant).connect(g).connect(this.sfx);
      o.start(t);
      o.stop(t + d);
    }
    play(event) {
      if (!this.ctx || !this.effects || this.paused) return;
      const t = this.ctx.currentTime,
        s = this.sfx;
      const tune = (notes, gap = 0.089, v = 0.12, d = 0.32) =>
        notes.forEach((n, i) => this._note(t + i * gap, n, d, v, 'triangle', s));
      switch (event) {
        case 'cardboard':
          this._air(t, 0.128, 0.17, 580);
          this._air(t + 0.087, 0.12, 0.116, 1160);
          this._tone(t + 0.045, 172, 84, 0.148, 0.175, 'triangle');
          break;
        case 'rustle':
          for (let i = 0; i < 3; i++) this._air(t + i * 0.043, 0.107, 0.086, 1190 + i * 560, s, 0.012);
          break;
        case 'sun':
          for (let i = 0; i < 3; i++) this._note(t + 0.066 * i, [81, 88, 93][i], 0.45, 0.081, 'sine', s);
          break;
        case 'bluff':
          tune([64, 68, 71, 78], 0.088, 0.091);
          this._air(t + 0.26, 0.15, 0.05, 3000);
          break;
        case 'album':
          this._air(t, 0.06, 0.14, 2730);
          this._air(t + 0.063, 0.048, 0.14, 1350);
          tune([76, 83, 88, 95], 0.066, 0.082, 0.54);
          break;
        case 'magnet':
          this._tone(t, 280, 1180, 0.37, 0.098, 'sine', s, 0.097);
          this._tone(t + 0.052, 297, 1250, 0.37, 0.09, 'sine', s, 0.11);
          break;
        case 'ghost':
          for (let i = 0; i < 3; i++)
            this._tone(t + i * 0.082, 570 + i * 156, 325 + i * 92, 0.7, 0.11, 'sine', s, 0.087);
          this._air(t, 0.62, 0.086, 1710, s, 0.16);
          break;
        case 'boost':
          this._air(t, 0.7, 0.21, 1940, s, 0.19);
          this._tone(t, 113, 890, 0.57, 0.105, 'triangle', s, 0.12);
          tune([69, 76, 81, 88], 0.067, 0.077);
          break;
        case 'warning':
          tune([79, 74], 0.167, 0.112, 0.18);
          break;
        case 'cart':
          for (let i = 0; i < 3; i++) this._tone(t + 0.13 * i, 810, 639, 0.105, 0.044, 'sine');
          this._air(t, 0.45, 0.1, 480, s, 0.11);
          break;
        case 'miaow':
          this._voice(t);
          break;
        case 'click':
          this._tone(t, 840, 510, 0.055, 0.092, 'triangle');
          break;
        case 'confirm':
          tune([76, 83]);
          break;
        case 'deny':
        case 'miss':
          tune([68, 63], 0.13);
          break;
        case 'purr':
          for (let i = 0; i < 9; i++) {
            this._tone(t + i * 0.16, 102, 95, 0.39, 0.09, 'triangle', s, 0.075);
            this._air(t + i * 0.16, 0.315, 0.07, 260, s, 0.08);
          }
          break;
        case 'can':
          this._air(t, 0.38, 0.22, 4200);
          this._tone(t, 923, 1890, 0.135, 0.12);
          tune([86, 93], 0.04, 0.068);
          break;
        case 'bowl':
          this._tone(t, 360, 167, 0.12, 0.16);
          tune([82, 89], 0.025, 0.087);
          break;
        case 'eat':
          for (let i = 0; i < 3; i++) {
            this._air(t + i * 0.19, 0.098, 0.18, 1020);
            this._tone(t + i * 0.19, 510, 260, 0.077, 0.054);
          }
          break;
        case 'wash':
          for (let i = 0; i < 4; i++) this._air(t + i * 0.19, 0.29, 0.108, 3800 - i * 530, s, 0.071);
          break;
        case 'sleep':
          this._air(t, 1.24, 0.13, 560, s, 0.42);
          tune([67, 64, 60], 0.29, 0.052, 0.66);
          break;
        case 'wake':
          tune([60, 67, 76], 0.12);
          break;
        case 'level':
        case 'win':
          tune([74, 78, 81, 86, 90], 0.097, 0.111, 0.57);
          break;
        case 'bell':
        case 'catch':
        case 'fish':
          tune([event === 'fish' ? 86 + (this.foot++ % 4) * 2 : 91, 98], 0.028, 0.079, 0.29);
          break;
        case 'flip':
          this._air(t, 0.2, 0.14, 1700, s, 0.062);
          break;
        case 'stamp':
          this._tone(t, 214, 71, 0.18, 0.21);
          this._air(t, 0.115, 0.21, 940);
          break;
        case 'play':
          tune([76, 81, 88], 0.077);
          break;
        case 'step':
        case 'tile':
          this._tone(t, event === 'tile' ? 384 : 265, 96, 0.066, 0.049 + Math.random() * 0.019);
          this._air(t, 0.05, 0.052, event === 'tile' ? 2610 : 1420);
          break;
        case 'land':
          this._tone(t, 290, 89, 0.145, 0.24);
          this._air(t, 0.119, 0.11, 870);
          tune([94], 0, 0.061);
          break;
        case 'jump':
          this._tone(t, 325, 824, 0.265, 0.109, 'triangle', s, 0.046);
          break;
        case 'slide':
          this._air(t, 0.58, 0.205, 790, s, 0.094);
          break;
        case 'lane':
        case 'turn':
          this._air(t, 0.189, 0.112, 1182, s, 0.052);
          break;
        case 'hit':
          this._air(t, 0.22, 0.3, 980);
          this._tone(t, 311, 72, 0.4, 0.25, 'triangle');
          break;
        case 'safe':
          tune([83, 90], 0.091);
          break;
        case 'over':
          this._tone(t, 302, 52, 0.51, 0.21);
          tune([74, 69, 68, 62], 0.14, 0.145);
          break;
      }
    }
    dispose() {
      clearInterval(this.clock);
      if (this.ctx) this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
  window.TedAudio = TedAudio;
})();

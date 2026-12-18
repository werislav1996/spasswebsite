'use strict';
(() => {
  // MP_SCORE. Original 32-beat nocturne, resonating strings and a detuned piano.
  // AudioContext owns envelope time. Beat spacing follows the eased world speed.
  const bass = [38, 34, 41, 36, 38, 31, 33, 33],
    melody = [
      69,
      null,
      65,
      64,
      62,
      null,
      60,
      57,
      65,
      69,
      null,
      72,
      67,
      null,
      64,
      60,
      62,
      null,
      69,
      74,
      70,
      69,
      65,
      null,
      64,
      60,
      61,
      null,
      64,
      67,
      61,
      null,
    ];
  class Sound {
    start() {
      if (this.ctx) {
        this.ctx.resume().catch(() => {});
        return;
      }
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      const c = (this.ctx = new C());
      this.master = c.createGain();
      this.master.gain.value = 0;
      this.master.connect(c.destination);
      this.bus = c.createBiquadFilter();
      this.bus.type = 'lowpass';
      this.bus.frequency.value = 15500;
      this.bus.connect(this.master);
      this.clips = new TedScene(c, this.bus);
      this.foley = boardingFoley(c, this.bus);
      this.music = c.createGain();
      this.music.connect(this.bus);
      const echo = c.createDelay(1),
        feedback = c.createGain();
      echo.delayTime.value = 0.375;
      feedback.gain.value = 0.23;
      this.music.connect(echo).connect(feedback);
      feedback.connect(echo);
      feedback.connect(this.bus);
      const rain = c.createBuffer(1, 3 * c.sampleRate, c.sampleRate),
        samples = rain.getChannelData(0);
      let x = 0;
      for (let i = 0; i < samples.length; i++) {
        x = x * 0.85 + (Math.random() - 0.5) * 0.15;
        samples[i] = x + (Math.random() - 0.5) * 0.055;
      }
      const src = c.createBufferSource();
      src.buffer = rain;
      src.loop = true;
      // A continuous motor follows the live vehicle instead of retriggering a clip.
      this.motor = c.createOscillator();
      this.motor.type = 'triangle';
      this.engine = c.createGain();
      this.engine.gain.value = 0;
      this.motor.connect(this.engine).connect(this.bus);
      this.motor.start();
      this.rain = c.createGain();
      src.connect(this.rain).connect(this.bus);
      src.start();
      this.index = 0;
      this.next = c.currentTime;
      this.rate = 1;
    }
    note(midi, duration, volume, string = false) {
      const c = this.ctx,
        t = c.currentTime,
        freq = 440 * 2 ** ((midi - 69) / 12);
      for (const n of string ? [1, 1.004, 2] : [1, 2.002, 3.014, 4.032]) {
        const osc = c.createOscillator(),
          gain = c.createGain();
        osc.type = string ? 'triangle' : 'sine';
        osc.frequency.value = freq * n;
        gain.gain.setValueAtTime(0.00001, t);
        gain.gain.exponentialRampToValueAtTime(volume / (n * n), t + (string ? 0.49 : 0.009));
        gain.gain.exponentialRampToValueAtTime(0.00001, t + duration);
        osc.connect(gain).connect(this.music);
        osc.start(t);
        osc.stop(t + duration + 0.02);
      }
    }
    message(i) {
      const c = this.ctx;
      if (!c || !Pain.messages[i]) return;
      this.stopMessage();
      const raw = atob(Pain.messages[i]),
        buffer = c.createBuffer(1, raw.length, 8000);
      const samples = buffer.getChannelData(0);
      for (let n = 0; n < samples.length; n++) samples[n] = (raw.charCodeAt(n) - 128) / 128;
      const source = c.createBufferSource(),
        filter = c.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 324;
      source.buffer = buffer;
      source.connect(filter).connect(this.master);
      source.onended = () => {
        filter.disconnect();
        if (this.voice === source) this.voice = null;
      };
      this.voice = source;
      this.chirp(980, 980, 0.09, 0.064);
      source.start(c.currentTime + 0.12);
    }
    stopMessage() {
      this.voice?.stop();
      this.voice = null;
    }
    tick(opts, g, paused) {
      if (!this.ctx) return;
      const c = this.ctx,
        t = c.currentTime,
        slow = g?.scale < 1;
      if (this.voice) this.voice.playbackRate.value = paused ? 0 : 1;
      this.master.gain.setTargetAtTime(opts.volume * (paused ? 0.32 : 0.72), t, 0.055);
      this.music.gain.setTargetAtTime(opts.music ? (this.voice ? 0.31 : 0.79) : 0, t, 0.15);
      this.rain.gain.setTargetAtTime(!g?.map || g.map.outside ? 0.7 : 0.25, t, 0.3);
      this.bus.frequency.setTargetAtTime(slow ? 1250 : 14800, t, 0.1);
      if (g && !!slow !== !!this.wasSlow) {
        if (slow) this.chirp(810, 127, 0.17, 0.074);
        else this.chirp(160, 862, 0.14, 0.06);
      }
      this.wasSlow = slow;
      this.foley.duck(slow);
      this.rate = slow ? Math.sqrt(g.scale) : 1;
      const car = g?.map.traffic,
        machine = g?.index === 11 && g.active.find((e) => e.kind === 'B');
      const source = machine || (car && !car.gone && car);
      const proximity = source ? 1 / (1 + Pain.dist(source, g.p) * 0.17) : 0;
      this.engine.gain.setTargetAtTime(proximity * (this.voice ? 0.09 : 0.24), t, 0.06);
      this.motor.frequency.setTargetAtTime((machine ? 89 : 48 + 91 * proximity) * this.rate, t, 0.08);
      this.club = !!g && g.index === 5 && g.phase === 1;
      this.radio = g?.radioOn;
      if (g?.scale !== this.lastScale) {
        this.next = Math.min(this.next, t + 0.12);
        this.lastScale = g?.scale;
      }
      if (t < this.next) return;
      const i = this.index++ % 32,
        base = bass[i >> 2];
      this.next = t + (this.club ? 0.264 : this.radio ? 0.39 : 0.535) / this.rate;
      if (i % 4 === 0) {
        this.note(base, 4.8, 0.06, true);
        this.note(base + 7, 3.1, 0.024, true);
      }
      if (i % 2 === 0) this.note(base + 12, 2.5, 0.059);
      if (melody[i]) this.note(melody[i], 3.2, 0.092);
      if (i === 15 && this.index % 96 === 16) {
        const siren = c.createOscillator(),
          fade = c.createGain();
        siren.frequency.setValueAtTime(550, t);
        for (let j = 1; j <= 6; j++) siren.frequency.linearRampToValueAtTime(j % 2 ? 733 : 550, t + j * 0.72);
        fade.gain.setValueAtTime(0, t);
        fade.gain.linearRampToValueAtTime(0.008, t + 1.85);
        fade.gain.linearRampToValueAtTime(0, t + 4.32);
        siren.connect(fade).connect(this.bus);
        siren.start(t);
        siren.stop(t + 4.33);
      }
      if (this.club) {
        this.note(i % 4 === 3 ? 38 : 31, 0.24, 0.18);
        if (i % 2) this.note(62 + (i % 3) * 5, 0.29, 0.067);
      }
      if (this.radio) {
        this.chirp(i % 4 === 0 ? 440 : 330, i % 4 === 0 ? 442 : 329, 0.18, 0.041);
        this.chirp(659, 660, 0.21, 0.018, 0.11);
      }
    }
    chirp(from, to, duration, level, delay = 0) {
      const c = this.ctx,
        t = c.currentTime + delay,
        osc = c.createOscillator(),
        env = c.createGain();
      const end = t + duration / this.rate;
      osc.frequency.setValueAtTime(from * this.rate, t);
      osc.frequency.exponentialRampToValueAtTime(to * this.rate, end);
      env.gain.setValueAtTime(0.00001, t);
      env.gain.exponentialRampToValueAtTime(level, t + 0.006);
      env.gain.exponentialRampToValueAtTime(0.00001, end);
      osc.connect(env).connect(this.bus);
      osc.start(t);
      osc.stop(end + 0.01);
    }
    pass(side) {
      const c = this.ctx;
      if (!c) return;
      const osc = c.createOscillator(),
        gain = c.createGain(),
        pan = c.createStereoPanner();
      const t = c.currentTime,
        end = t + 0.138 / this.rate;
      pan.pan.value = side * 0.88;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1840 * this.rate, t);
      osc.frequency.exponentialRampToValueAtTime(280 * this.rate, end);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.088, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain).connect(pan).connect(this.bus);
      osc.start(t);
      osc.stop(end);
    }
    effect(name) {
      if (!this.ctx) return;
      if (name === 'bass') this.chirp(105, 36, 0.31, 0.25);
      else if (name === 'shutdown') {
        this.chirp(1240, 45, 0.9, 0.125);
        this.effect('clunk');
      } else if (name === 'cock') {
        this.chirp(690, 425, 0.07, 0.035);
        this.chirp(1170, 720, 0.08, 0.038, 0.07);
      } else if (name === 'metalLand' || name === 'concreteLand') {
        this.clips.play(name === 'metalLand' ? 'clunk' : 'wood2', 0.56, { rate: this.rate, room: 0.6 });
        this.chirp(name === 'metalLand' ? 540 : 102, 48, 0.24, 0.13);
      } else if (name === 'roller') {
        this.effect('slide');
        for (let i = 0; i < 7; i++) this.chirp(142 + i * 8, 58, 0.14, 0.062, (i * 0.078) / this.rate);
      } else if (name === 'hinge' || name === 'swing') {
        this.effect('door');
        this.chirp(name === 'hinge' ? 495 : 290, 188, 0.33, 0.032, 0.035);
        if (name === 'hinge') this.chirp(292, 464, 0.19, 0.017, 0.21);
      } else if (name === 'latch' || name === 'lift' || name === 'frost') {
        this.effect(name === 'latch' ? 'clunk' : 'slide');
        if (name === 'lift') this.chirp(1090, 1089, 0.77, 0.058);
        else this.chirp(name === 'frost' ? 1650 : 187, 80, 0.43, 0.052);
      } else if (name === 'alarm') {
        this.chirp(840, 630, 0.46, 0.083);
        this.chirp(630, 840, 0.46, 0.083, 0.46 / this.rate);
      } else if (name === 'cloth') this.foley.cue(1, name);
      else this.clips.play(name, 0.57, { rate: this.rate, room: 0.8, variant: 0.08 });
    }
    shot(id, distance = 0) {
      if (!this.ctx) return;
      if (id === 11) {
        this.foley.cue(1, 'pop');
        this.chirp(241, 49, 0.32, 0.25);
        this.chirp(890, 213, 0.12, 0.09, 0.065);
      } else if (id === 25) {
        for (const n of [673, 1157, 1689]) this.chirp(n, n * 0.95, 0.48, 0.064);
        this.effect('clink');
      } else if (id === 21 || id === 22) this.foley.cue(1, 'cloth');
      else {
        const timbre = { 14: 14, 15: 14, 16: 3, 17: 5, 18: 7, 19: 8, 20: 10, 23: 4, 24: 14 }[id] ?? id;
        this.foley.play(timbre, id > 6 ? 'hall' : 'terminal', distance, 0, this.rate < 1);
        if (id === 23) this.chirp(1540, 1536, 1.4, 0.13, 0.085);
        if ([0, 1, 14, 15, 24].includes(id) && !distance) {
          this.chirp(id === 1 ? 203 : 175, 51, 0.135, 0.18);
          this.chirp(1350, 620, 0.051, 0.065, 0.05);
        }
      }
      if (this.rate < 1 && !distance) {
        const c = this.ctx,
          t = c.currentTime,
          body = c.createOscillator(),
          gain = c.createGain();
        body.frequency.setValueAtTime(129, t);
        body.frequency.exponentialRampToValueAtTime(32, t + 0.42);
        gain.gain.setValueAtTime(0.23, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.59);
        body.connect(gain).connect(this.bus);
        body.start(t);
        body.stop(t + 0.6);
      }
    }
    accent() {
      if (this.ctx) {
        this.note(26, 2.8, 0.15, true);
        this.note(50, 2.5, 0.13);
      }
    }
  }
  Pain.Sound = Sound;
})();

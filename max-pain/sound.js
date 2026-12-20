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
      // MP_PERSPECTIVE. The room closes around Martin in slow motion. Cloth,
      // the gun action and warning signals have a separate dry return. A
      // raised voice ducks both, the phone itself goes straight to master.
      this.room = c.createGain();
      this.bus.connect(this.room).connect(this.master);
      this.detail = c.createGain();
      this.detail.connect(this.master);
      this.alerts = c.createGain();
      this.alerts.connect(this.master);
      this.clips = new TedScene(c, this.bus);
      this.foley = boardingFoley(c, this.detail);
      this.space = 'terminal';
      this.grains = 0;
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
      this.noise = rain;
      const src = c.createBufferSource();
      src.buffer = rain;
      this.weather = src;
      src.loop = true;
      // A continuous motor follows the live vehicle instead of retriggering a clip.
      this.motor = c.createOscillator();
      this.motor.type = 'triangle';
      this.engine = c.createGain();
      this.engine.gain.value = 0;
      this.road = c.createStereoPanner();
      this.motor.connect(this.engine).connect(this.road).connect(this.bus);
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
        slow = paused ? !!this.wasSlow : !!g && g.clock !== 'normal',
        flying = paused ? this.wasFlying : g?.p.pose === 'fly';
      if (this.voice) this.voice.playbackRate.value = paused ? 0 : 1;
      if (opts.volume > 0) this.master.gain.setTargetAtTime(opts.volume * (paused ? 0.32 : 0.72), t, 0.055);
      else this.master.gain.setValueAtTime(0, t);
      const theme = g?.map.theme;
      this.space =
        theme === 'metro'
          ? 'cabin'
          : g?.map.outside
            ? 'apron'
            : g?.map.traffic || theme === 'depot' || theme === 'hq'
              ? 'hall'
              : 'terminal';
      if (theme === 'diner' || this.fryer) this.kitchen(theme === 'diner' ? g : null);
      this.music.gain.setTargetAtTime(opts.music ? (this.voice ? 0.31 : 0.79) : 0, t, 0.15);
      this.rain.gain.setTargetAtTime(!g?.map || g.map.outside ? 0.7 : 0.25, t, 0.3);
      // Reach 95% of the new bed in 130 ms in / 210 ms out, independently
      // of simulation time. A hand-off from T to a dive carries the same bed.
      const decay = slow ? 0.044 : 0.07;
      this.bus.frequency.setTargetAtTime(slow ? (flying ? 860 : 1400) : 14800, t, decay);
      this.room.gain.setTargetAtTime((slow ? (flying ? 0.46 : 0.63) : 1) * (this.voice ? 0.53 : 1), t, decay);
      this.detail.gain.setTargetAtTime(this.voice ? 0.48 : 0.92, t, 0.04);
      this.alerts.gain.setTargetAtTime(this.voice ? 0.64 : 1, t, 0.035);
      if (g && slow !== !!this.wasSlow) {
        if (slow) {
          this.air(2900, 260, 0.19, 0.46);
          this.chirp(162, 46, 0.28, 0.18, 0, this.detail);
        } else {
          this.air(320, 4100, 0.22, 0.25);
          this.chirp(286, 680, 0.13, 0.038, 0, this.detail);
        }
      }
      this.wasFlying = flying;
      this.wasSlow = slow;
      this.foley.duck(slow);
      if (!paused) this.rate = slow ? Math.sqrt(g.scale) : 1;
      const car = g?.map.traffic,
        machine = g?.index === 11 && g.active.find((e) => e.kind === 'B');
      const source = machine || (car && !car.gone && car);
      const proximity = source ? 1 / (1 + Pain.dist(source, g.p) * 0.17) : 0;
      const bearing = source ? Pain.panTo(g.p, source) : 0;
      this.road.pan.setTargetAtTime(bearing * 0.83, t, 0.055);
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
    // A filtered bleed of the running storm buffer. One source, even after
    // a checkpoint reload. The power cut silences the fryer at the till.
    kitchen(g) {
      const c = this.ctx;
      if (!this.fryer) {
        const hiss = c.createBiquadFilter();
        hiss.type = 'highpass';
        hiss.frequency.value = 3350;
        this.fryer = c.createGain();
        this.fryer.gain.value = 0;
        this.vent = c.createStereoPanner();
        this.weather.connect(hiss).connect(this.fryer).connect(this.vent).connect(this.bus);
      }
      const grill = g && g.phase < 2 && g.map.items[4];
      const level = grill ? Math.max(0, 1 - Pain.dist(g.p, grill) / 14) : 0;
      this.fryer.gain.setTargetAtTime(0.56 * level, c.currentTime, grill ? 0.14 : 0.046);
      if (grill) this.vent.pan.setTargetAtTime(Pain.panTo(g.p, grill) * 0.74, c.currentTime, 0.09);
    }
    // Re-cut a short piece of the existing storm buffer into a coat sweep,
    // floor scrape or release of air, with no new per-event sample buffers.
    air(from, to, duration, level, pan = 0, delay = 0) {
      if (this.grains >= 10) return;
      const c = this.ctx,
        t = c.currentTime + delay;
      const src = c.createBufferSource(),
        filter = c.createBiquadFilter(),
        gain = c.createGain(),
        stereo = c.createStereoPanner();
      src.buffer = this.noise;
      filter.type = 'bandpass';
      filter.Q.value = 0.78;
      filter.frequency.setValueAtTime(from, t);
      filter.frequency.exponentialRampToValueAtTime(to, t + duration);
      stereo.pan.value = Math.min(0.9, Math.max(-0.9, pan));
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level, t + Math.min(0.052, duration * 0.15));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      src.connect(filter).connect(gain).connect(stereo).connect(this.detail);
      this.grains++;
      src.onended = () => this.grains--;
      src.start(t, t % 1.7, duration);
    }
    chirp(from, to, duration, level, delay = 0, output = this.bus, side = 0) {
      const c = this.ctx,
        t = c.currentTime + delay,
        osc = c.createOscillator(),
        env = c.createGain();
      const rate = output === this.bus ? this.rate : 1;
      const end = t + duration / rate;
      osc.frequency.setValueAtTime(from * rate, t);
      osc.frequency.exponentialRampToValueAtTime(to * rate, end);
      env.gain.setValueAtTime(0.00001, t);
      env.gain.exponentialRampToValueAtTime(level, t + 0.006);
      env.gain.exponentialRampToValueAtTime(0.00001, end);
      osc.connect(env);
      if (side) {
        const pan = c.createStereoPanner();
        pan.pan.value = Math.min(0.9, Math.max(-0.9, side));
        env.connect(pan).connect(output);
      } else env.connect(output);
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
      pan.pan.setValueAtTime(side * 0.31, t);
      pan.pan.linearRampToValueAtTime(side * 0.94, end);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1840 * this.rate, t);
      osc.frequency.exponentialRampToValueAtTime(280 * this.rate, end);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.088, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(gain).connect(pan).connect(this.alerts);
      osc.start(t);
      osc.stop(end);
    }
    effect(name, amount) {
      if (!this.ctx || typeof name !== 'string') return;
      if (name === 'bass') this.chirp(105, 36, 0.31, 0.25);
      else if (name === 'shutdown') {
        this.chirp(1240, 45, 0.9, 0.125);
        this.effect('clunk');
      } else if (name === 'serviceBell') {
        for (const [hz, level, tail] of [
          [1470, 0.104, 1.22],
          [2318, 0.048, 0.84],
          [3811, 0.019, 0.34],
        ])
          this.chirp(hz, hz * 0.998, tail, level, 0, this.detail, amount);
        this.air(2400, 880, 0.045, 0.29, amount);
      } else if (name === 'runnerStep') {
        this.chirp(126, 63, 0.166, 0.084, 0, this.bus, amount);
        this.air(1340, 520, 0.115, 0.2, amount, 0.022);
      } else if (name === 'receipt') {
        for (const delay of [0, 0.078, 0.156]) {
          this.chirp(431, 485, 0.087, 0.053, delay, this.detail, amount);
          this.air(2520, 1560, 0.071, 0.32, amount, delay);
        }
        this.air(4250, 1100, 0.154, 0.52, amount, 0.27);
      } else if (name === 'tray') {
        for (const delay of [0.047, 0.119, 0.208]) {
          this.chirp(924, 902, 0.24, 0.095 - delay * 0.27, delay, this.bus, amount);
          this.chirp(1493, 1480, 0.21, 0.051 - delay * 0.14, delay, this.bus, amount);
        }
        this.air(2650, 520, 0.23, 0.45, amount, 0.04);
      } else if (name === 'yardLatch') {
        this.air(1810, 410, 0.11, 0.38, amount, 0.49);
        this.chirp(575, 268, 0.1, 0.056, 0.62, this.bus, amount);
      } else if (name === 'cock') {
        this.chirp(880, 470, 0.066, 0.056, 0, this.alerts, amount);
        this.chirp(1530, 970, 0.079, 0.059, 0.065, this.alerts, amount);
      } else if (name === 'vault') {
        // Cloth above the edge, then a short reflective tail below the body.
        this.air(2180, 420, 0.29, 0.53);
        this.air(610, 147, 0.23, 0.36, 0, 0.055);
        this.chirp(159, 69, 0.16, 0.064, 0.018, this.detail);
      } else if (name === 'channel') {
        this.air(4600, 1430, 0.18, 0.37);
        for (const [i, hz] of [880, 660, 990].entries())
          this.chirp(hz, hz * 0.993, 0.112, 0.067, i * 0.074, this.detail);
      } else if (name === 'rattle') {
        this.air(3600, 890, 0.16, 0.21, amount);
        this.chirp(630, 419, 0.095, 0.047, 0.019, this.detail, amount);
      } else if (name === 'takeoff' || name === 'push') {
        const long = name === 'takeoff';
        this.chirp(145, 54, 0.128, 0.14, 0, this.detail);
        this.air(1630, 340, long ? 0.63 : 0.29, long ? 0.64 : 0.48, amount || 0);
        this.foley.cue(1, 'cloth');
      } else if (name === 'shoulder') {
        // A grazing sleeve gives way to a short, muffled knock. Keep it
        // separate from the full body and material sounds at touchdown.
        const force = Pain.clamp(amount ?? 0.5, 0, 1);
        this.air(1510 - 950 * force, 230, 0.135 - 0.06 * force, 0.17 + 0.12 * force);
        this.chirp(164 - 42 * force, 63, 0.092, 0.012 + 0.108 * force * force, 0, this.detail);
      } else if (name === 'bodyLand') {
        const force = 0.48 + 0.52 * (amount ?? 1);
        this.chirp(123, 34, 0.34, 0.25 * force, 0, this.detail);
        this.chirp(245, 86, 0.2, 0.11 * force, 0.056, this.detail);
        this.air(800, 170, 0.21, 0.58 * force);
      } else if (name.startsWith('skid')) {
        const hz = { skidMetal: 2650, skidWood: 720, skidConcrete: 1370, skidTile: 1980 }[name];
        const speed = amount ?? 1;
        if (hz) this.air(hz, hz * 0.31, 0.09 + 0.34 * speed, 0.57 * speed, 0, 0.046);
      } else if (name.endsWith('Land')) {
        const material = {
          tileLand: ['clink', 860, 0.14],
          metalLand: ['clunk', 540, 0.36],
          concreteLand: ['wood2', 104, 0.2],
          woodLand: ['wood', 179, 0.26],
        }[name];
        if (!material) return;
        const [sample, hz, tail] = material;
        const force = 0.5 + (amount ?? 0.7) * 0.5;
        this.clips.play(sample, 0.52 * force, { rate: 0.9, room: 0.62 });
        this.chirp(hz, hz * 0.36, tail, 0.105 * force, 0, this.detail);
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
        this.foley.play(timbre, this.space, distance, 0, this.rate < 1);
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
        body.connect(gain).connect(this.detail);
        this.air(3700, 1420, 0.068, 0.22, 0.28, 0.072);
        this.chirp(1750, 1180, 0.04, 0.031, 0.083, this.detail, 0.34);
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

'use strict';
(() => {
  const steps = [
    [0, 0, 3, 0, 7, 5, 0, -2],
    [0, 7, 0, 10, 0, 3, 5, -2],
    [0, 0, 1, 0, 6, 5, 3, 1],
    [0, 5, 12, 5, 3, 7, 3, 1],
    [0, 0, 7, 6, 0, 0, 3, 1],
    [0, 3, 7, 10, 6, 3, 1, -2],
    [0, 8, 7, 5, 3, 1, 5, 6],
    [0, 7, 0, 3, 10, 0, 8, 7],
    [0, 1, 0, 6, 0, 12, 10, 6],
    [0, 0, -5, 0, 3, -2, -5, 0],
  ];
  class AudioRack {
    constructor(settings) {
      this.s = settings;
      this.buffers = {};
      this.n = 0;
      this.limits = {};
      this.muted = false;
    }
    start() {
      try {
        if (!this.ctx) {
          const c = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
          const limiter = c.createDynamicsCompressor();
          limiter.threshold.value = -14;
          limiter.connect(c.destination);
          for (const k of ['music', 'fx', 'voice']) {
            this[k] = c.createGain();
            this[k].connect(limiter);
          }
          this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
          const v = this.noise.getChannelData(0);
          for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
          for (const id of ['mew', 'mrr', 'purr', 'bird', 'clink', 'slide', 'paper', 'relay']) {
            const clip = window.TED_SOUNDS?.[id];
            if (clip)
              c.decodeAudioData(Uint8Array.from(atob(clip), (a) => a.charCodeAt(0)).buffer)
                .then((b) => (this.buffers[id] = b))
                .catch(() => {});
          }
          this.next = c.currentTime;
          this.mix();
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      } catch {
        this.ctx = null;
      }
    }
    mix(pause = false) {
      this.paused = pause;
      if (!this.ctx) return;
      for (const k of ['music', 'fx', 'voice'])
        this[k].gain.setTargetAtTime(this.muted || pause ? 0 : this.s[k] / 100, this.ctx.currentTime, 0.012);
      if (this.muted || pause || !this.s.voice) this.cancel();
    }
    cancel() {
      if (this.talking) {
        window.speechSynthesis?.cancel();
        this.talking = false;
      }
    }
    play(hz, end, duration, level, type = 'sine', bus = 'fx', delay = 0) {
      const c = this.ctx;
      if (!c || !this.s[bus] || this.muted || this.paused) return;
      const when = c.currentTime + delay,
        g = c.createGain();
      let source, output;
      if (type === 'noise' || this.buffers[type]) {
        source = c.createBufferSource();
        source.buffer = this.buffers[type] || this.noise;
        if (type === 'noise') {
          output = c.createBiquadFilter();
          output.type = 'lowpass';
          output.frequency.value = hz;
          source.connect(output);
        } else output = source;
      } else {
        source = output = c.createOscillator();
        source.type = type;
        source.frequency.setValueAtTime(hz, when);
        source.frequency.exponentialRampToValueAtTime(end, when + duration);
      }
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(level, when + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, when + duration);
      output.connect(g);
      g.connect(this[bus]);
      source.start(when);
      source.stop(when + duration + 0.01);
    }
    tick(g) {
      const c = this.ctx;
      if (!c || this.paused || this.muted || !this.s.music || this.next > c.currentTime + 0.06) return;
      const track = g?.boss ? g.boss.id - 26 : g ? 9 : 0,
        n = this.n++,
        off = Math.max(0, this.next - c.currentTime);
      const beat = 60 / (g ? (track === 9 ? 131 : 134 + track * 4) : 93) / 4;
      this.next = c.currentTime + off + beat;
      const note = steps[track][(n >> 1) % 8],
        f = (g ? 46.25 : 36.71) * 2 ** ((note + (track % 3) * 2) / 12);
      const tone = (a, b, t, v, w) => this.play(a, b, t, v, w, 'music', off);
      if (n % 4 === 0 || n % 16 === 11) tone(146, 34, 0.24, 0.55, 'sine');
      if (n % 8 === 4) {
        tone(2100, 1, 0.16, 0.23, 'noise');
        tone(187, 78, 0.13, 0.19, 'triangle');
      }
      if (n % 2 || track > 0) tone(6450, 1, n % 4 === 2 ? 0.125 : 0.05, 0.065, 'noise');
      if (!(n % 2) || n % 8 === 7) {
        tone(f, f * 0.985, beat * 2.6, 0.17, 'sawtooth');
        tone(f / 2, f / 2, beat * 3, 0.29, 'sine');
      }
      if (n % 8 === 0) {
        tone(f * 3, f * 3.01, 0.9, 0.051, 'square');
        tone(f * 4, f * 3.99, 1.1, 0.052, 'triangle');
      }
      if (track > 0 && track < 9) tone(f * (n % 3 === 0 ? 8 : 4), f * 2, beat, 0.065, 'sawtooth');
      if (g && n % 32 === 1) {
        const a = g.arena;
        if (!a && this.buffers.bird) this.play(1, 1, 1.6, 0.22, 'bird', 'music');
        else {
          tone([930, 137, 990, 1770, 488, 2600, 820, 120][a], 70, 0.9, 0.13, 'noise');
          tone([320, 125, 610, 411, 750, 310, 1220, 76][a], 92, 0.6, 0.07, 'sine');
        }
      }
    }
    event(name, o, v) {
      if (!this.ctx || this.muted || this.paused) return;
      const time = this.ctx.currentTime;
      if (time < (this.limits[name] || 0)) return;
      this.limits[name] =
        time +
        ({ hit: 0.07, kill: 0.11, hurt: 0.22, mew: 2, hiss: 2, boom: 0.07, shot: 0.025, link: 0.09, warp: 0.25 }[
          name
        ] || 0.05);
      const tone = (...args) => this.play(...args);
      if (name === 'shot') {
        const w = v,
          base = 99 + 17 * w.id;
        tone(900 + w.id * 149, 1, 0.065 + 0.012 * w.kick, 0.43, 'noise');
        tone(160 + w.id * 3, 34 + w.id, 0.09 + w.kick * 0.016, 0.42, 'triangle');
        tone(
          w.id >= 18 ? base * 2 : base,
          w.id >= 18 ? base * 0.23 : 45,
          0.07 + 0.009 * (w.id % 7),
          0.128,
          w.id % 2 ? 'sawtooth' : 'square',
        );
      } else if (name === 'radio') {
        tone(1870, 1, 0.18, 0.15, 'noise', 'voice');
        tone(980, 935, 0.12, 0.1, 'sine', 'voice');
        const sys = window.speechSynthesis,
          local = sys?.getVoices().filter((t) => t.localService && t.lang.startsWith('de'));
        if (local?.length && this.s.voice) {
          this.cancel();
          const line = new SpeechSynthesisUtterance(v.split(' · ').at(-1));
          line.voice = local[0];
          line.pitch = v.startsWith('Martin') ? 0.78 : 1.1;
          line.rate = 1.1;
          line.volume = this.s.voice / 100;
          sys.speak(line);
          this.talking = true;
        }
      } else if (['mew', 'purr', 'win', 'lose'].includes(name)) {
        const id = name === 'win' ? 'mew' : name === 'lose' ? 'mrr' : name;
        if (this.buffers[id]) tone(1, 1, 2.1, 0.85, id, 'voice');
        else tone(600, 290, 0.47, 0.18, 'triangle', 'voice');
      } else if (name === 'hiss') tone(5400, 1, 0.61, 0.25, 'noise', 'voice');
      else if (['boom', 'pulse', 'finale', 'boss'].includes(name)) {
        tone(880, 1, 0.62, 0.56, 'noise');
        tone(112, 24, 0.59, 0.8, 'sine');
        if (name === 'finale' || name === 'boss') tone(75, 28, 1.8, 0.35, 'sawtooth');
      } else if (['pickup', 'level', 'wave', 'equip'].includes(name)) {
        [440, 660, 880, 1320]
          .slice(0, name === 'level' ? 4 : 2)
          .forEach((f, i) => tone(f, f * 1.02, 0.24, 0.17, 'triangle', 'fx', i * 0.075));
      } else if (name === 'hurt') {
        tone(130, 42, 0.25, 0.25, 'sawtooth');
        tone(1310, 1, 0.19, 0.26, 'noise');
      } else if (name === 'reload' || name === 'ready') {
        let id = name === 'reload' ? 'slide' : 'clink';
        tone(2300, 1, 0.39, 0.5, this.buffers[id] ? id : 'noise');
      } else if (name === 'kill') {
        tone(230, 52, 0.21, 0.17, 'triangle');
        tone(930, 1, 0.1, 0.14, 'noise');
      } else if (name === 'hit') tone(1010, 129, 0.067, 0.1, 'triangle');
      else if (name === 'link' || name === 'warp') tone(990, 63, 0.18, 0.1, 'sawtooth');
      else if (name === 'dash') tone(1600, 1, 0.28, 0.2, 'noise');
      else if (name === 'click') tone(430, 155, 0.105, 0.14, 'square');
    }
  }
  CT.AudioRack = AudioRack;
})();

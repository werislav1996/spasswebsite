// Eigene Sequenzen in Sechzehntelschritten. Der Audiotakt läuft unabhängig von der Bildrate.
(() => {
  'use strict';
  const M = globalThis.MIA;
  const tracks = [
    [136, 38, [0, 7, 12, 15, 19, 14, 10, 7], [0, 0, -4, -2], 'sine', '1000001000100010'],
    [148, 33, [0, 3, 7, 12, 8, 7, 3, 2], [0, -5, -4, -7], 'triangle', '1001000010100010'],
    [154, 29, [0, 1, 0, 7, 6, 1, 10, 6], [0, 0, -2, 1], 'sawtooth', '1000101001001010'],
    [174, 42, [0, 12, 15, 19, 22, 19, 14, 10], [0, -4, -5, -2], 'triangle', '1000001001000010'],
    [128, 36, [7, 12, 14, 15, 19, 15, 14, 5], [0, 3, -4, -2], 'sine', '1000000010010000'],
    [142, 35, [0, 5, 7, 8, 12, 17, 15, 12], [0, -2, -4, -5], 'triangle', '1001001000100100'],
    [178, 31, [0, 12, 13, 7, 0, 3, 6, 10], [0, -2, 0, 3], 'square', '1000010010100010'],
    [156, 33, [0, 1, 4, 5, 7, 8, 11, 12], [0, 0, 1, -2], 'sawtooth', '1001000010010010'],
  ];
  const cues = {};
  function sheet(name, ids, cuts) {
    ids.split(' ').forEach((id, i) => (cues[id] = [name, cuts[i], cuts[i + 1] - cuts[i]]));
  }
  sheet(
    'arena',
    'three two one fight first double triple multi head spree lead lost minute ten',
    [0, 0.54, 1.18, 1.76, 2.34, 3.41, 4.44, 5.45, 6.55, 7.35, 8.26, 9.18, 10.12, 11.2, 12.34],
  );
  sheet(
    'teams',
    'redCan blueCan redBack blueBack stolen defend redScore blueScore redLead blueLead overtime shock five four complete',
    [0, 1.46, 3.07, 4.28, 5.48, 6.97, 8, 9.18, 10.55, 12.29, 13.82, 14.71, 15.73, 16.3, 16.94, 18.19],
  );
  sheet('final', 'victory defeat minute ten fight', [0, 0.615, 1.3, 2.395, 3.49, 4.32]);
  const pitch = (n) => 440 * Math.pow(2, (n - 69) / 12);
  class Sound {
    constructor(settings) {
      this.settings = settings;
      this.clips = {};
      this.map = -1;
      this.queue = [];
    }
    unlock() {
      if (!window.AudioContext) return;
      if (this.ctx) {
        this.ctx.resume().catch(() => {});
        return;
      }
      const c = (this.ctx = new AudioContext());
      const compressor = c.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.ratio.value = 6;
      compressor.connect(c.destination);
      for (const name of ['music', 'sfx', 'voice']) {
        this[name] = c.createGain();
        this[name].connect(compressor);
      }
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.volume();
      for (const name of ['arena', 'teams', 'final']) {
        fetch(M.asset(name + '.mp3'))
          .then((r) => r.arrayBuffer())
          .then((b) => c.decodeAudioData(b))
          .then((buf) => (this.clips[name] = buf))
          .catch(() => {
            this.noVoice = true;
          });
      }
    }
    volume() {
      if (!this.ctx) return;
      for (const k of ['sfx', 'music', 'voice'])
        this[k].gain.setTargetAtTime(this.settings[k] / 100, this.ctx.currentTime, 0.015);
    }
    start(id) {
      this.map = id;
      this.bar = 0;
      this.next = this.ctx?.currentTime || 0;
      this.queue = [];
      this.call?.stop();
      this.call = null;
    }
    pause() {
      this.ctx?.suspend().catch(() => {});
    }
    stop() {
      this.map = -1;
      this.queue = [];
      this.call?.stop();
      this.call = null;
    }
    say(id, priority = 1) {
      if (!this.ctx || !cues[id] || !this.settings.voice) return;
      if (priority >= 3) {
        this.call?.stop();
        this.call = null;
      }
      this.queue = this.queue.filter((q) => q.priority > priority);
      this.queue.push({ id, priority, at: this.ctx.currentTime });
      this.playVoice();
    }
    playVoice() {
      const c = this.ctx,
        q = this.queue[0];
      if (this.call || !q) return;
      const [bank, t, d] = cues[q.id],
        buf = this.clips[bank];
      if (!buf || c.currentTime - q.at > 1.35) {
        if (c.currentTime - q.at > 1.35) this.queue.shift();
        return;
      }
      this.queue.shift();
      const src = (this.call = c.createBufferSource());
      src.buffer = buf;
      src.playbackRate.value = 0.915;
      const gain = c.createGain();
      gain.gain.value = 1.9;
      const delay = c.createDelay(),
        echo = c.createGain();
      delay.delayTime.value = 0.088;
      echo.gain.value = 0.24;
      src.connect(gain);
      gain.connect(this.voice);
      gain.connect(delay);
      delay.connect(echo);
      echo.connect(this.voice);
      src.onended = () => {
        if (this.call === src) this.call = null;
      };
      src.start(0, t, d);
    }
    tone(type, f, end, d, vol, at, bus = this.sfx, pan = 0) {
      if (!this.ctx || vol < 0.0005) return;
      const c = this.ctx,
        t = at ?? c.currentTime,
        env = c.createGain(),
        noise = type === 'noise';
      const src = noise ? c.createBufferSource() : c.createOscillator();
      let osc = src;
      if (noise) {
        src.buffer = this.noise;
        osc = c.createBiquadFilter();
        osc.type = 'bandpass';
        osc.Q.value = 0.85;
        src.connect(osc);
      } else src.type = type;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(8, end), t + d);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(vol, t + Math.min(0.018, d * 0.08));
      env.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(env);
      if (pan && c.createStereoPanner) {
        const p = c.createStereoPanner();
        p.pan.value = pan;
        env.connect(p);
        p.connect(bus);
      } else env.connect(bus);
      src.start(t);
      src.stop(t + d + 0.02);
    }
    fx(type, p, d, listener) {
      if (!this.ctx || !this.settings.sfx) return;
      const x = p.x - listener.x,
        z = p.z - listener.z,
        r = Math.hypot(x, z, p.y - listener.y);
      const pan = (x * Math.cos(listener.yaw) + z * Math.sin(listener.yaw)) / (r + 1);
      const vol = 1 / (1 + (r / 10) ** 1.6);
      const f = (w, h, e, t, v, delay = 0) =>
        this.tone(w, h, e, t, v * vol, this.ctx.currentTime + delay, this.sfx, pan);
      const id = d.weapon;
      if (type === 'fire') {
        const hz = [95, 142, 240, 580, 1430, 830, 344, 132, 189, 122, 366, 76, 1200][id] * (d.alt ? 0.77 : 1),
          metal = [0, 1, 2, 6, 7, 8, 9, 10].includes(id);
        f(metal ? 'triangle' : 'sine', hz, hz * (metal ? 0.22 : 0.19), id === 10 ? 0.65 : 0.24, 0.39);
        f('noise', metal ? 2900 : 980, metal ? 210 : 1200, id === 7 ? 0.09 : 0.28, metal ? 0.53 : 0.2);
        if (metal) f('sine', 1830, 1460, 0.06, 0.07, 0.04);
        else f('triangle', hz * 0.32, hz * 1.85, 0.16, 0.1);
      } else if (type === 'boom' || type === 'kill') {
        f('sine', 165, 24, 0.58, 0.63);
        f('noise', 2300, 79, type === 'kill' ? 0.34 : 0.86, 0.82);
        f('noise', 580, 50, 1.2, 0.38, 0.08);
        if (d.combo) this.say('shock');
      } else if (type === 'impact') {
        f('noise', 4600, 890, 0.095, 0.17);
        f('sine', 867, 230, 0.06, 0.06);
      } else if (type === 'charge') f('sawtooth', 49, 435, 0.68, 0.115);
      else if (type === 'pickup') {
        f('sine', 570, 670, 0.14, 0.24);
        f('sine', 850, 1180, 0.21, 0.2, 0.07);
      } else if (type === 'teleport' || type === 'pad') {
        f('triangle', 110, 1400, 0.5, 0.32);
        f('noise', 220, 3900, 0.55, 0.32);
      } else if (type === 'jump' || type === 'dodge') f('noise', 351, 1200, 0.23, 0.24);
    }
    update() {
      if (!this.ctx) return;
      this.playVoice();
      if (this.map < 0) return;
      const now = this.ctx.currentTime,
        [bpm, key, lead, roots, wave, kicks] = tracks[this.map],
        beat = 15 / bpm;
      if (this.next < now - 0.1) this.next = now;
      while (this.next < now + 0.13) {
        const n = this.bar++,
          s = n % 16,
          b = (n >> 4) % 16,
          t = this.next,
          root = key + roots[(b >> 1) % 4];
        const note = (w, f, e, d, v, offset = 0, pan = 0) => this.tone(w, f, e, d, v, t + offset, this.music, pan);
        if (this.settings.music) {
          if (kicks[s] === '1') {
            note('sine', 158, 38, 0.27, 0.54);
            note('noise', 3800, 250, 0.065, 0.16);
          }
          if (s === 4 || s === 12 || (b % 4 === 3 && s === 15)) {
            note('noise', 2700, 650, 0.25, 0.35);
            note('triangle', 230, 130, 0.14, 0.17);
          }
          if (s % 2 || b % 4 > 1)
            note('noise', 7700, 4800, s % 4 === 2 ? 0.13 : 0.06, s % 2 ? 0.067 : 0.13, 0, (s % 3) * 0.5 - 0.5);
          if ([0, 3, 6, 8, 10, 14].includes(s)) {
            const f = pitch(root + (s === 6 || s === 14 ? 7 : 0));
            note('triangle', f, f * 0.98, beat * 3, 0.27);
            note('sawtooth', f * 2, f * 1.98, 0.16, 0.045);
          }
          if (!(n % 16))
            for (const k of [12, 19, 27])
              note('sine', pitch(root + k), pitch(root + k) * 0.997, 1.8, 0.07, 0, (k - 19) * 0.09);
          if (s % 2 === 0 && (s !== 8 || b % 2)) {
            const f = pitch(root + 24 + lead[(s / 2 + (b % 2) * 3) % 8] + (b % 8 > 5 ? 12 : 0));
            note(wave, f * 1.006, f, beat * 2.9, wave === 'square' ? 0.036 : 0.084, 0, Math.sin(n) * 0.48);
            note('sine', f, f, beat * 3, 0.046, beat * 3, -0.4);
          }
        }
        if (!s) {
          const ambient = [75, 124, 280, 6400, 1600, 3400, 118, 520][this.map];
          this.tone('noise', ambient, ambient * 0.65, 1.94, 0.115, t, this.sfx, Math.cos(b) * 0.6);
        }
        this.next += beat;
      }
    }
  }
  M.Sound = Sound;
})();

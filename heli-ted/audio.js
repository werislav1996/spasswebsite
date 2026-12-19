(function (root) {
  'use strict';
  const riffs = [
    [0, 0, 7, 0, 10, 0, 5, 7, 0, 3, 0, 7, 10, 8, 7, 3],
    [0, 7, 0, 3, 5, 5, 7, 10, 0, 3, 0, 7, 5, 10, 12, 7],
    [0, 12, 3, 10, 0, 12, 3, 8, 5, 8, 12, 10, 7, 10, 3, 5],
    [0, 3, 7, 10, 14, 10, 7, 3, -2, 2, 5, 9, 12, 9, 5, 2],
    [0, 0, 1, 0, 6, 0, 1, 0, -2, 0, 3, 0, 6, 5, 3, 1],
  ];
  // Fundamental, decay target, duration, oscillator, noise cutoff and optional echo.
  const voices = {
    ball: [312, 58, 0.16, 'triangle', 4100],
    twin: [370, 72, 0.115, 'square', 3260, 0.047],
    smg: [195, 76, 0.08, 'triangle', 5200],
    rifle: [252, 43, 0.12, 'sawtooth', 6200],
    buck: [156, 28, 0.37, 'sine', 5700, 0.16],
    auto: [202, 47, 0.22, 'triangle', 4500, 0.09],
    belt: [142, 46, 0.17, 'triangle', 3800],
    spin: [110, 53, 0.081, 'sawtooth', 2800],
    snipe: [680, 36, 0.41, 'triangle', 7300, 0.19],
    lob: [180, 54, 0.28, 'sine', 1350, 0.11],
    rocket: [94, 340, 0.4, 'sawtooth', 1880],
    seeker: [620, 190, 0.29, 'square', 2100, 0.08],
    flame: [76, 51, 0.22, 'sine', 960],
    laser: [1820, 398, 0.109, 'sawtooth', 920],
    plasma: [840, 84, 0.32, 'sine', 1600, 0.082],
    arc: [1190, 163, 0.18, 'square', 7800, 0.046],
    rail: [3220, 62, 0.44, 'sawtooth', 7100, 0.12],
    ice: [1050, 2440, 0.26, 'sine', 5900, 0.058],
    vortex: [390, 28, 0.64, 'sine', 1200, 0.145],
    can: [725, 140, 0.26, 'triangle', 2650, 0.09],
    fish: [445, 960, 0.18, 'sine', 1600, 0.083],
    mint: [615, 1280, 0.23, 'triangle', 1060, 0.112],
    burger: [77, 480, 0.38, 'square', 1640, 0.135],
    vacuum: [795, 47, 0.31, 'sawtooth', 970, 0.087],
  };
  class HeliAudio {
    constructor(settings) {
      this.settings = settings;
      this.tick = 0;
      this.next = 0;
      this.throb = 0;
      this.paused = false;
      this.shots = new Set();
      this.voice = new Audio();
      this.voice.preload = 'none';
    }
    unlock() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const c = (this.ctx = new AudioContext());
        this.main = c.createGain();
        this.main.connect(c.destination);
        this.scene = new TedScene(c, this.main);
        this.weaponClips = new TedScene(c, this.main);
        this.combat = c.createGain();
        this.combat.connect(this.main);
        this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
        const data = this.noise.getChannelData(0);
        for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1;
        this.volume();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    }
    volume() {
      const v = this.settings.mute ? 0 : this.settings.volume / 100;
      if (this.main) this.main.gain.value = this.paused ? 0 : v * 0.65;
      this.voice.volume = this.paused || !this.settings.voice ? 0 : v;
    }
    pause(on) {
      this.paused = on;
      this.volume();
      if (on) {
        this.voice.pause();
        this.scene?.stop();
        this.stopWeapon();
      }
    }
    stopWeapon() {
      this.weaponClips?.stop();
      for (const s of this.shots) s.stop();
      this.shots.clear();
    }
    tone(freq, end, duration, gain, wave = 'sine', delay = 0, group = '') {
      const c = this.ctx;
      if (!c || !gain || this.paused || this.settings.mute) return;
      const start = c.currentTime + delay,
        node = c.createGain(),
        s = wave === 'noise' ? c.createBufferSource() : c.createOscillator();
      if (wave === 'noise') {
        s.buffer = this.noise;
        const filter = c.createBiquadFilter();
        filter.frequency.value = freq;
        filter.frequency.exponentialRampToValueAtTime(end, start + duration);
        s.connect(filter).connect(node);
      } else {
        s.type = wave;
        s.frequency.setValueAtTime(freq, start);
        s.frequency.exponentialRampToValueAtTime(end, start + duration);
        s.connect(node);
      }
      node.gain.setValueAtTime(0.0001, start);
      node.gain.linearRampToValueAtTime(gain, start + 0.004);
      node.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      node.connect(['shot', 'impact', 'boom', 'enemy'].includes(group) ? this.combat : this.main);
      if (group === 'shot') {
        this.shots.add(s);
        s.onended = () => this.shots.delete(s);
      }
      s.start(start);
      s.stop(start + duration + 0.012);
    }
    play(name, v, scale = this.slow ? 0.28 : 1) {
      // A reload latch and the factory relay share the switch sample. Only a
      // real gun change cancels the previous slide, blast and delayed echoes.
      if (name === 'switch' && Number.isInteger(v)) this.stopWeapon();
      if (!this.ctx || this.settings.mute || this.paused) return;
      const s = this.scene,
        tone = (f, end, d, gain, wave, delay) => this.tone(f, end, d, gain, wave, delay, name),
        pitch = scale < 1 && name !== 'shot' ? 0.65 : 1;
      switch (name) {
        case 'voice':
          if (!this.settings.voice) return;
          tone(925, 700, 0.085, 0.085, 'square');
          this.voice.src = 'audio/' + v + '.mp3';
          this.voice.playbackRate = 1.04;
          this.voice.play().catch(() => {});
          break;
        case 'shot': {
          const [f, end, d, wave, cut, echo] = voices[v.type];
          const duration = d / pitch;
          tone(f * pitch, end * pitch, duration, wave === 'square' ? 0.073 : 0.137, wave);
          tone(cut * pitch, 112 * pitch, duration * 0.85, 0.104 + v.kick * 0.027, 'noise');
          if (echo)
            tone(f * pitch * 1.49, end * pitch * 1.18, duration * 0.69, 0.055, 'triangle', echo / pitch);
          if (v.blast) tone(115 * pitch, 25, duration, 0.17, 'triangle');
          break;
        }
        case 'precision': {
          const now = this.ctx.currentTime, gain = this.combat.gain;
          if (now < this.nextPrecision) break;
          this.nextPrecision = now + 0.055;
          gain.cancelScheduledValues(now);
          gain.setTargetAtTime(0.28, now, 0.004);
          gain.setTargetAtTime(1, now + 0.09, 0.035);
          tone(1100, 1740, 0.14, 0.115, 'sine');
          break;
        }
        case 'impact':
          tone((360 + v * 21) * pitch, 154 * pitch, 0.071 / pitch, 0.049, 'triangle');
          break;
        case 'bounce':
          tone(480, 890, 0.12, 0.065, 'sine');
          break;
        case 'warning':
          tone(565, 772, 0.13, 0.085, 'square');
          tone(565, 772, 0.13, 0.085, 'square', 0.19);
          break;
        case 'enemy':
          tone(320 + v * 17, 82, 0.19, 0.065, 'square');
          break;
        case 'boom':
          tone(1700 * pitch, 61, 0.89 / pitch, 0.45, 'noise');
          tone(121, 28, 0.7, 0.25);
          break;
        case 'grenade':
          tone(472, 65, 0.31, 0.15, 'triangle');
          break;
        case 'alarm':
          for (let k = 0; k < 3; k++) tone(775, 510, 0.23, 0.086, 'square', k * 0.28);
          break;
        case 'jump':
          tone(173, 464, 0.14, 0.082, 'triangle');
          break;
        case 'roll':
          tone(1900, 140, 0.2, 0.17, 'noise');
          break;
        case 'hurt':
          s.play('mew', 0.42, { rate: 0.73 });
          tone(188, 37, 0.24, 0.14, 'sawtooth');
          break;
        case 'pickup':
          tone(666, 1220, 0.145, 0.15);
          s.play('clink', 0.28);
          break;
        case 'slow':
          tone(870, 38, 0.57, 0.15, 'sawtooth');
          break;
        case 'finish':
          for (const j of [0, 1, 2, 3])
            tone(
              (v ? 260 : 400) * 2 ** ((j * (v ? 1 : -1)) / 3),
              v ? 525 : 120,
              0.39,
              0.1,
              'triangle',
              j * 0.12,
            );
          break;
        case 'reload':
        case 'empty':
        case 'switch':
          this.weaponClips.play({ reload: 'slide', empty: 'relay', switch: 'clunk' }[name], 0.32);
          break;
        default:
          s.play('switch', 0.32, { rate: pitch });
          break;
      }
    }
    update(g) {
      if (!this.ctx || this.paused || this.settings.mute) return;
      const now = this.ctx.currentTime,
        b = g?.boss,
        k = b ? b.def.id - 11 : 0,
        phase = b?.phase || 1;
      if (this.slow && !(g?.scale < 1)) this.tone(110, 660, 0.26, 0.075, 'triangle');
      this.slow = g?.scale < 1;
      const pitch = this.slow ? 0.68 : 1;
      if (g?.enemies.length && now >= this.throb) {
        const e = b || g.enemies[0],
          n = e.def.id;
        this.throb = now + (0.067 + e.def.size * 0.028) / pitch;
        this.tone((103 + 5 * n) * pitch, 37 * pitch, 0.11 / pitch, 0.075, 'triangle');
        this.tone((375 + n * 24) * pitch, 119, 0.08 / pitch, 0.045, 'noise');
      }
      if (!this.settings.music || now < this.next) return;
      const j = this.tick++ % 16,
        f = (k ? [55, 65, 49, 58, 41][k] : 55) * pitch * 2 ** (riffs[k][j] / 12);
      const beat = 60 / ((g ? 127 : 94) + k * 4 + phase * 4) / 4 / pitch;
      this.next = Math.max(this.next + beat, now + beat * 0.6);
      const gain = g?.talk > 1 ? 0.47 : 1;
      if (j % 4 === 0 || (j === 14 && k)) this.tone(145 * pitch, 35, 0.23, 0.22 * gain);
      if (j % 8 === 4 || j === 15) this.tone(3700 * pitch, 470, 0.16, 0.115 * gain, 'noise');
      if (j % 2 || k) this.tone(8500 * pitch, 5300, 0.06, 0.041 * gain, 'noise');
      if (j % 2 === 0 || k) this.tone(f, f * 0.99, beat * 1.9, 0.11 * gain, 'triangle');
      if (g && (j % 4 === 2 || phase === 3 || (k && j % 3 === 1)))
        this.tone(f * 4, f * 4, beat * 1.68, 0.037 * gain, k % 2 ? 'square' : 'sawtooth');
      if (k && j % 8 === 0) this.tone(f * 1.5, f * 1.5, beat * 6, 0.045 * gain, 'sawtooth');
    }
  }
  root.HeliAudio = HeliAudio;
})(globalThis);

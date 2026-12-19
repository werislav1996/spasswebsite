/* Original 96 BPM arrangement for the cat tree. The two mixer buses and
   Ted's voice use the same local instruments as the other WG games. */
(() => {
  'use strict';
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  class JumpSound extends TedAudio {
    constructor() {
      super('pet');
      this.zone = 0;
      this.running = false;
      this.lastBite = -1;
      this.fly = '';
    }
    begin(settings, zone = 0) {
      this.barStep = 0;
      this.zone = zone;
      this.foeBus?.disconnect();
      this.foeBus = this.impact = null;
      this.fly = '';
      this.running = false;
      this.setEffects(settings.sfx);
      this.setMusic(settings.music);
      this.unlock();
      this.pause(false);
      this.running = true;
      this._schedule();
    }
    // A plucked string has a much shorter upper partial and a slightly flat octave.
    pluck(t, n, v, d, bus = this.song) {
      const f = hz(n);
      this._tone(t, f * 1.006, f, d, v, 'sine', bus, 0.003);
      this._tone(t, f * 2.001, f * 1.997, d * 0.4, v * 0.38, 'triangle', bus, 0.002);
      this._tone(t, f * 3.02, f * 3, d * 0.21, v * 0.095, 'sine', bus, 0.003);
    }
    bell(t, n, v, d, bus = this.sfx) {
      this._note(t, n, d, v, 'sine', bus);
      this._tone(t, hz(n) * 2.71, hz(n) * 2.708, d * 0.36, v * 0.16, 'sine', bus);
    }
    _schedule() {
      const c = this.ctx;
      if (!c || this.paused || !this.running || c.state === 'closed') return;
      const beat = 60 / 96,
        step = beat / 2;
      if (this.next < c.currentTime) this.next = c.currentTime + 0.008;
      while (this.next < c.currentTime + 0.14) {
        const i = this.barStep % 8,
          bar = Math.floor(this.barStep / 8) % 8,
          z = this.zone;
        const chord = [
          [50, 57, 62, 66, 69, 73],
          [47, 54, 62, 66, 69, 74],
          [43, 50, 59, 62, 66, 69],
          [45, 52, 61, 64, 69, 71],
          [50, 57, 62, 66, 69, 73],
          [42, 49, 57, 61, 64, 69],
          [43, 50, 59, 62, 69, 71],
          [45, 52, 61, 64, 67, 69],
        ][bar];
        const melody = [
          [78, 0, 81, 0, 83, 81, 76, 0],
          [74, 0, 0, 78, 0, 0, 73, 74],
          [71, 0, 74, 78, 0, 81, 0, 78],
          [76, 0, 73, 0, 0, 69, 71, 73],
          [74, 81, 0, 0, 78, 0, 76, 74],
          [73, 0, 69, 0, 73, 76, 0, 0],
          [71, 74, 0, 78, 0, 0, 83, 81],
          [76, 0, 73, 0, 71, 73, 0, 0],
        ];
        const t = this.next + (i % 2 ? 0.028 : 0);
        if (this.music) {
          const soft = z === 5 ? 0.67 : 1;
          if (i === 0 || i === 4) this.pluck(t, chord[i === 0 ? 0 : 1] - 12, 0.139 * soft, 0.64);
          const a = [2, 3, 4, 3, 5, 3, 4, 3][(i + (z === 2 ? 1 : 0)) % 8];
          if (i !== 3 && i !== 6) this.pluck(t, chord[a], 0.059 * soft, 0.5);
          if (i === 0 || i === 4) this._tone(t, 153, 54, 0.18, 0.116 * soft, 'sine', this.song);
          if ((i === 2 || i === 6) && z !== 5) this._air(t, 0.086, 0.061, 1660, this.song);
          if (i % 2 && z === 2) this._air(t, 0.076, 0.038, 5550, this.song);
          const n = melody[bar][i];
          if (n) {
            if (z === 3 || z === 4)
              this._tone(t, hz(n) * 0.985, hz(n), 0.285, 0.053, 'sine', this.song, 0.055);
            else if (z === 5 || z === 1) this.bell(t, n, 0.048, z === 5 ? 1.12 : 0.59, this.song);
            else this.pluck(t, n, 0.046, 0.39);
          }
          if (z === 4 && i % 4 === 0) this.bell(t, chord[4] + 19, 0.033, 0.99, this.song);
        }
        if (this.effects && this.fly) {
          if (this.fly === 'prop')
            for (let j = 0; j < 3; j++) this._air(t + 0.096 * j, 0.08, 0.065, 650 + 110 * j);
          else this._air(t, 0.37, 0.105, 355, this.sfx, 0.09);
        }
        this.barStep = (this.barStep + 1) % 64;
        this.next += step;
      }
    }
    enemy(event, kind, t) {
      // Fade a previous warning, including any notes still waiting for their beat.
      if (this.foeBus) this.foeBus.gain.setTargetAtTime(0, t, 0.012);
      const voice = (this.foeBus = this.ctx.createGain());
      voice.connect(this.sfx);
      const tone = (a, b, len, delay = 0, v = 0.1, wave = 'sine') =>
        this._tone(t + delay, a, b, len, v, wave, voice);
      const air = (freq, len, delay = 0, level = 0.09) => this._air(t + delay, len, level, freq, voice);
      const note = (key, delay = 0) => this.pluck(t + delay, key, 0.095, 0.28, voice);
      if (event === 'foe') {
        if (kind === 'sock') {
          tone(630, 360, 0.055, 0, 0.14, 'triangle');
          tone(760, 436, 0.065, 0.115, 0.11, 'triangle');
        }
        if (kind === 'bird') {
          tone(374, 492, 0.17);
          tone(430, 262, 0.36, 0.14, 0.11);
          tone(820, 520, 0.28, 0.15, 0.023);
        }
        if (kind === 'plane')
          for (const n of [0, 0.21]) {
            tone(112, 235, 0.14, n, 0.094, 'triangle');
            air(600, 0.12, n);
          }
        if (kind === 'cream')
          for (let k = 0; k < 3; k++) tone(289 + 59 * k, 528 + 125 * k, 0.1, k * 0.3125);
        if (kind === 'sardine')
          [74, 78, 81].forEach((v, i) => this.bell(t + i * 0.15625, v, 0.08, 0.38, voice));
        if (kind === 'vacuum') {
          tone(63, 172, 0.65, 0, 0.14, 'triangle');
          air(470, 0.5, 0.05, 0.15);
          air(950, 0.22, 0.56);
          air(1125, 0.22, 0.89);
        }
      } else if (event === 'approach') {
        if (kind === 'sock') {
          air(1540, 0.25);
          air(1060, 0.21, 0.32);
        }
        if (kind === 'bird') {
          air(640, 0.25);
          air(820, 0.21, 0.32);
        }
        if (kind === 'plane') {
          tone(249, 147, 0.6, 0, 0.053, 'triangle');
          air(710, 0.42);
        }
        if (kind === 'cream') {
          air(2700, 0.33, 0, 0.09);
          tone(470, 864, 0.18, 0.13, 0.045);
        }
        if (kind === 'sardine') {
          tone(375, 912, 0.62, 0, 0.076);
          tone(568, 1370, 0.61, 0.02, 0.04);
        }
        if (kind === 'vacuum') {
          air(630, 0.52, 0, 0.13);
          tone(192, 89, 0.68, 0, 0.115, 'triangle');
        }
      } else {
        if (kind === 'sock') {
          tone(245, 1075, 0.194);
          note(86, 0.136);
        }
        if (kind === 'bird') {
          tone(498, 840, 0.17);
          air(1450, 0.21, 0.12);
          air(1860, 0.18, 0.3);
        }
        if (kind === 'plane') {
          tone(459, 69, 0.39, 0, 0.11, 'triangle');
          note(67, 0.29);
        }
        if (kind === 'cream') {
          tone(788, 139, 0.14);
          this.bell(t + 0.14, 82, 0.045, 0.19, voice);
        }
        if (kind === 'sardine') {
          tone(2400, 670, 0.082, 0, 0.055, 'triangle');
          air(3280, 0.07);
          note(79, 0.09);
        }
        if (kind === 'vacuum') {
          for (let j = 0; j < 6; j++) tone(246 - j * 25, 134 - j * 16, 0.075, j * 0.044, 0.091, 'triangle');
          for (let j = 0; j < 3; j++) tone(811 + j * 272, 535, 0.037, 0.34 + j * 0.09, 0.065);
        }
      }
    }

    event(ev) {
      if (ev.type === 'stage') this.zone = ev.stage;
      if (ev.type === 'power' && ['prop', 'can'].includes(ev.kind)) this.fly = ev.kind;
      if (ev.type === 'expire' && ev.kind === this.fly) this.fly = '';
      if (ev.type === 'over') {
        this.fly = '';
        this.running = false;
      }
      if (!this.ctx || !this.effects || this.paused) return;
      const now = this.ctx.currentTime, b = this.sfx;
      // Keep the paw beats apart even if land and jump arrived in the same frame.
      if (ev.type === 'land') this.impact = { contact: ev.contact, at: now };
      const t = ev.type === 'jump' && ev.contact && ev.contact === this.impact?.contact
        ? Math.max(now, this.impact.at + ev.time - ev.contact.time) : now;
      const tune = (notes, gap = 0.09, v = 0.1) =>
        notes.forEach((n, i) => this.bell(t + i * gap, n, v, 0.36));
      const hiss = (f, d = 0.14, v = 0.1) => this._air(t, d, v, f);
      const swoop = (f, g, d, v = 0.12) => this._tone(t, f, g, d, v, 'sine', b, 0.009);
      switch (ev.type === 'power' ? ev.kind : ev.type) {
        case 'start':
          this.play('can');
          tune([62, 69, 74, 78]);
          break;
        case 'jump': {
          const { speed = 530, support = 1 } = ev.contact || {};
          const pitch = { board: 455, basket: 540, plant: 515, box: 420, foam: 690, vent: 750 }[ev.kind] || 500;
          swoop(215 + 25 * support, pitch, 0.075 + support * 0.03, 0.032 + Math.min(speed, 900) * 0.00003);
          if (support < 0.7) hiss(1140, 0.055, 0.035 * (1 - support));
          this.impact = null;
          break;
        }
        case 'land': {
          const { speed = 530, support = 1 } = ev.contact || {};
          const attack = (0.48 + 0.6 * Math.min(1, speed / 700)) * (0.65 + 0.35 * support);
          const ring = 0.65 + 0.35 * support + Math.min(0.15, speed / 6000);
          if (ev.kind === 'box') {
            // The two cardboard creases and low knock from TedAudio, under the paws.
            hiss(580, 0.128 * ring, 0.17 * attack);
            this._air(t + 0.087 * ring, 0.12 * ring, 0.116 * attack, 1160, b);
            this._tone(t + 0.045, 172, 84, 0.148 * ring, 0.175 * attack, 'triangle', b);
          } else if (ev.kind === 'foam') {
            swoop(760, 232, 0.085 * ring, 0.12 * attack);
            hiss(3800, 0.14 * ring, 0.1 * attack);
          } else if (ev.kind === 'board') {
            this.pluck(t, 53, 0.085 * attack, 0.118 * ring, b);
            hiss(490, 0.08 * ring, 0.08 * attack);
          } else if (ev.kind === 'basket' || ev.kind === 'plant') {
            const wicker = ev.kind === 'basket';
            hiss(wicker ? 1160 : 840, 0.098 * ring, 0.083 * attack);
            this.pluck(t, wicker ? 48 : 61, 0.071 * attack, (wicker ? 0.13 : 0.23) * ring, b);
            if (wicker) this._air(t + 0.036, 0.068, 0.045 * attack, 640, b);
          } else {
            hiss(288, 0.122 * ring, 0.11 * attack);
            swoop(140, 58, 0.09 * ring, 0.095 * attack);
          }
          if (!ev.mid) this.bell(t + 0.049, 83, 0.025, 0.127);
          break;
        }
        case 'stamp':
          hiss(520, 0.058, 0.1);
          tune([76, 83], 0.071, 0.064);
          break;
        case 'heal':
          tune([76, 81, 88], 0.1, 0.08);
          break;
        case 'star':
          this.bell(t, [0, 76, 81, 85][ev.amount], 0.085, 0.32, b);
          break;
        case 'trail':
          tune([85, 88, 93], 0.075, 0.085);
          break;
        case 'stitch':
          hiss(2900, 0.046, 0.034);
          this._air(t + 0.038, 0.064, 0.022, 1620, b);
          this.pluck(t + 0.025, [0, 74, 78, 81][ev.amount], 0.135, 0.48, b);
          if (ev.amount === 3) {
            this.play('purr');
            tune([86, 90], 0.115, 0.065);
          }
          break;
        case 'fish':
          if (t - this.lastBite > 0.046) {
            this.lastBite = t;
            this.bell(t, 85, 0.057, 0.18);
            this.bell(t + 0.048, 90, 0.035, 0.17);
          }
          if (ev.bite) this.play('eat');
          break;
        case 'meow':
          this.play('miaow');
          this.bell(t + 0.065, 81, 0.055, 0.19, b);
          this.bell(t + 0.14, 88, 0.04, 0.16, b);
          break;
        case 'foe':
        case 'shoo':
        case 'approach':
          this.enemy(ev.type, ev.kind, t);
          break;
        case 'tickle':
          tune([78, 86, 83], 0.055, 0.057);
          break;
        case 'spring':
          swoop(126, 877, 0.35);
          this._tone(t + 0.115, 435, 230, 0.18, 0.06);
          break;
        case 'prop':
          tune([69, 74, 78, 81, 86], 0.074, 0.075);
          break;
        case 'can':
          this.play('can');
          swoop(85, 760, 0.56, 0.137);
          hiss(810, 0.58, 0.18);
          break;
        case 'magnet':
          this.play('magnet');
          break;
        case 'bubble':
          tune([79, 83, 90], 0.074, 0.09);
          swoop(267, 876, 0.105);
          break;
        case 'umbrella':
          hiss(1580, 0.27);
          tune([81, 83, 86, 78], 0.112, 0.089);
          break;
        case 'pop':
          swoop(945, 133, 0.114, 0.2);
          hiss(2560, 0.086);
          break;
        case 'vent':
        case 'stomp':
          if (ev.kind === 'cream') this.bell(t + 0.085, 86, 0.067, 0.29);
          swoop(225, 725, 0.193);
          hiss(901, 0.15);
          break;
        case 'warning':
          tune([83, 79], 0.12, 0.067);
          break;
        case 'net':
          this.pluck(t, 48, 0.2, 0.385, b);
          swoop(146, 733, 0.36);
          this.play('miaow');
          break;
        case 'hit':
          hiss(476, 0.24, 0.19);
          swoop(398, 116, 0.18);
          break;
        case 'wrap':
          hiss(975, 0.088, 0.052);
          break;
        case 'stage':
          tune([62, 69, 74, 78, 81], 0.095, 0.103);
          if (ev.stage === 5) this.play('purr');
          break;
        case 'record':
          tune([74, 78, 81, 86, 90], 0.091, 0.115);
          this.pluck(t, 38, 0.14, 0.57, b);
          for (let i = 0; i < 2; i++) this._air(t + 0.18 + i * 0.18, 0.061, 0.16, 970);
          break;
        case 'over':
          if (ev.complete) {
            tune([74, 78, 81, 86, 93], 0.109, 0.088);
            this.play('purr');
            break;
          }
          hiss(448, 0.34, 0.21);
          swoop(288, 102, 0.195);
          tune([74, 71, 69, 62], 0.164, 0.107);
          this.play('miaow');
          break;
      }
    }
  }
  window.JumpSound = JumpSound;
})();

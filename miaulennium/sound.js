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
    [166, 31, [0, 7, 14, 15, 22, 19, 10, 14], [0, 3, -2, -5], 'triangle', '1000001001100010'],
  ];
  const cues = {};
  function sheet(name, ids, cuts) {
    ids.split(' ').forEach((id, i) => (cues[id] = [name, cuts[i], cuts[i + 1] - cuts[i]]));
  }
  sheet(
    'arena',
    'three two one fight first double triple multi head spree lead lost minute ten',
    [0, 0.54, 1.18, 1.76, 2.34, 3.41, 4.44, 5.45, 6.55, 7.35, 8.26, 9.81, 11.13, 12.5, 13.8],
  );
  sheet(
    'teams',
    'redCan blueCan redBack blueBack stolen defend redScore blueScore redLead blueLead overtime shock five four complete',
    [0, 1.72, 3.44, 4.9, 6.36, 8.11, 9.4, 10.85, 12.3, 14.25, 16.2, 17.3, 18.55, 19.25, 19.95, 21.45],
  );
  sheet('league', 'rampage unstoppable legend rival duel laststand champion', [0, 1.4, 2.8, 4.2, 5.6, 7, 8.4, 9.8]);
  sheet('final', 'victory defeat minute ten fight', [0, 1.02, 2.69, 4.12, 5.54, 6.37]);
  const pitch = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // Je ein kurzer Schussimpuls pro Waffe und ein Sohlenklang je Bodenbelag.
  // Die Puffer werden einmal pro Audiokontext erzeugt, nicht für jedes Projektil.
  const attacks = [
    [119, 48, 0.24, 0.6, 0.19],
    [196, 82, 0.12, 0.23, 0.19],
    [137, 49, 0.19, 0.56, 0.29],
    [203, 62, 0.25, 0.34, 0.12],
    [181, 43, 0.29, 0.5, 0.16],
    [228, 94, 0.11, 0.23, 0.09],
    [137, 51, 0.2, 0.35, 0.16],
    [130, 55, 0.115, 0.41, 0.27],
    [108, 37, 0.31, 0.68, 0.42],
    [96, 31, 0.41, 0.72, 0.31],
    [160, 45, 0.35, 0.65, 0.45],
    [80, 26, 0.57, 0.75, 0.27],
    [376, 120, 0.16, 0.24, 0.12],
  ];
  function sample(c, duration, fill) {
    const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * duration), c.sampleRate),
      samples = buffer.getChannelData(0);
    let seed = 49153;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      samples[i] = fill(i / c.sampleRate, seed / 2147483648 - 1);
    }
    return buffer;
  }
  function attack(c, [start, end, d, weight, bite]) {
    const k = d * 0.082;
    let last = 0;
    return sample(c, d, (t, noise) => {
      const click = noise - last * 0.7;
      last = noise;
      const phase = 2 * Math.PI * (end * t + (start - end) * k * (1 - Math.exp(-t / k)));
      const kick = Math.sin(phase) + 0.14 * Math.sin(phase * 2.02);
      return (
        Math.tanh((weight * kick * Math.exp((-5.1 * t) / d) + bite * click * Math.exp((-13 * t) / d)) * 1.38) *
        Math.min(1, t * 1500)
      );
    });
  }
  function stepSample(c, material) {
    const [resonance, decay, rough, air] = {
      metal: [873, 25, 0.32, 0.29],
      glass: [1782, 22, 0.31, 0.2],
      stone: [357, 55, 0.43, 0.12],
      sand: [170, 61, 0.24, 0.36],
      snow: [318, 56, 0.24, 0.46],
      water: [572, 35, 0.46, 0.31],
    }[material];
    let low = 0,
      body = 0;
    return sample(c, 0.31, (t, noise) => {
      const t2 = Math.max(0, t - 0.062),
        splash = material === 'water';
      low += Math.min(1, 10500 / c.sampleRate) * (noise - low);
      body += Math.min(1, 2100 / c.sampleRate) * (noise - body);
      const heel = Math.sin(2 * Math.PI * (68 * t + 1.2 * (1 - Math.exp(-68 * t)))) * Math.exp(-36 * t);
      const toe = Math.sin(2 * Math.PI * (splash ? 380 * t2 + 1260 * t2 * t2 : 128 * t2)) * Math.exp(-41 * t2);
      const ring = Math.sin(2 * Math.PI * resonance * t) * Math.exp(-decay * t);
      const grit = low * rough * 3 * Math.exp(-33 * t) + body * air * 5 * Math.exp(-17 * t2) * Math.min(1, t2 * 45);
      const crunch = material === 'snow' || material === 'sand' ? Math.abs(Math.sin(160 * t)) : 0.3;
      return (
        (0.58 * heel + 0.27 * toe + 0.27 * ring + grit + air * noise * crunch * Math.exp(-20 * t)) *
        Math.min(1, t * 700) *
        Math.min(1, (0.31 - t) * 60)
      );
    });
  }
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
      // Eine gemeinsame, gefilterte Reflexion für alle Schüsse. Sprache und Trefferwarnung bleiben direkt.
      this.worldFx = c.createGain();
      this.room = c.createDelay(0.4);
      this.reflection = c.createGain();
      const filter = c.createBiquadFilter();
      filter.frequency.value = 3100;
      this.worldFx.connect(this.sfx);
      this.worldFx.connect(this.room).connect(filter).connect(this.reflection);
      this.reflection.connect(this.sfx);
      this.reflection.connect(this.room);
      this.attacks = attacks.map((spec) => attack(c, spec));
      this.steps = Object.fromEntries(
        ['metal', 'glass', 'stone', 'snow', 'sand', 'water'].map((m) => [m, stepSample(c, m)]),
      );
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      this.volume();
      for (const name of ['arena', 'teams', 'final', 'league']) {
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
    start(id, boss = false) {
      this.map = id;
      this.boss = boss;
      this.lastStand = false;
      if (this.ctx) {
        this.room.delayTime.value = [0.086, 0.193, 0.128, 0.11, 0.136, 0.182, 0.093, 0.158, 0.12][id];
        this.reflection.gain.value = [0.14, 0.32, 0.24, 0.09, 0.12, 0.28, 0.21, 0.13, 0.22][id];
      }
      this.bar = 0;
      this.next = this.ctx?.currentTime || 0;
      this.nextHurt = 0;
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
      src.playbackRate.value = 0.97;
      const gain = c.createGain();
      gain.gain.value = 1.52;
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
    menu(kind) {
      if (!this.settings.sfx) return;
      this.unlock();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.tone('noise', 3600, 680, 0.049, 0.12, t);
      this.tone('triangle', 670, 310, 0.065, 0.072, t);
      if (kind === 'step') return;
      const back = kind === 'back';
      this.tone('sine', back ? 440 : 660, back ? 330 : 990, 0.135, 0.064, t + 0.027);
    }
    buffered(buffer, vol, rate, pan, position = null) {
      if (!buffer || vol < 0.008) return;
      const c = this.ctx,
        src = c.createBufferSource(),
        amp = c.createGain();
      src.buffer = buffer;
      src.playbackRate.value = rate;
      amp.gain.value = vol;
      src.connect(amp);
      let last = amp;
      // Ortsvektor relativ zur Blickrichtung. Auf kleinen Geräten reicht Stereo.
      if (position && this.settings.detail !== 0 && c.createPanner) {
        const loc = c.createPanner();
        loc.panningModel = 'HRTF';
        loc.rolloffFactor = 0;
        loc.positionX.value = position.x;
        loc.positionY.value = position.y;
        loc.positionZ.value = position.z;
        last.connect(loc);
        last = loc;
      } else if (pan && c.createStereoPanner) {
        const stereo = c.createStereoPanner();
        stereo.pan.value = pan;
        last.connect(stereo);
        last = stereo;
      }
      last.connect(this.worldFx);
      src.start();
    }
    foot(p, d, listener, game) {
      const self = d.actor === listener,
        x = p.x - listener.x,
        y = p.y - listener.y - 1.5,
        z = p.z - listener.z;
      const range = Math.hypot(x, y, z);
      if (!self && (range > 23 || (d.actor.invis > 0 && range > 6))) return;
      const c = Math.cos(listener.yaw),
        s = Math.sin(listener.yaw);
      const pos = { x: x * c + z * s, y, z: -x * s + z * c };
      const occluded =
        !self &&
        game &&
        !game.clear({ x: listener.x, y: listener.y + 1.58, z: listener.z }, { x: p.x, y: p.y + 0.36, z: p.z });
      const volume = d.weight * (self ? 0.235 : 0.73 / (1 + (range / 6.7) ** 2)) * (occluded ? 0.28 : 1);
      const pitch = d.water === 'enter' ? 0.76 : d.water === 'surface' ? 1.24 : d.landing ? 0.77 : 1;
      const rate = pitch * (1 + d.side * 0.045) * (occluded ? 0.85 : 1);
      this.buffered(
        this.steps?.[d.material],
        volume,
        rate,
        self ? d.side * 0.115 : pos.x / range,
        !self && range < 15 && !occluded ? pos : null,
      );
    }
    fx(type, p, d, listener, game) {
      if (!this.ctx || !this.settings.sfx) return;
      if (type === 'foot') return this.foot(p, d, listener, game);
      if (type === 'hurt') {
        // Ein Klang pro Einschlag, auch wenn gleichzeitig Rüstung und Leben verloren gehen.
        const t = this.ctx.currentTime;
        if (t < this.nextHurt) return;
        this.nextHurt = t + 0.12;
        const pan = d.sector == null ? 0 : 0.55 * Math.sin((d.sector * Math.PI) / 4);
        const level = 0.55 + 0.45 * Math.min(1, (d.healthLoss + d.armorLoss) / 40);
        if (d.armorLoss > 0) {
          this.tone('sine', 1630, 1320, 0.09, 0.24 * level, t, this.sfx, pan);
          this.tone('sine', 2530, 2120, 0.064, 0.13 * level, t, this.sfx, pan);
        }
        if (d.healthLoss > 0) {
          this.tone('triangle', 227, 59, 0.17, 0.55 * level, t, this.sfx, pan);
          this.tone('noise', 630, 210, 0.115, 0.43 * level, t, this.sfx, pan);
        }
        return;
      }
      const x = p.x - listener.x,
        z = p.z - listener.z,
        r = Math.hypot(x, z, p.y - listener.y);
      const pan = (x * Math.cos(listener.yaw) + z * Math.sin(listener.yaw)) / (r + 1);
      const vol = 1 / (1 + (r / 10) ** 1.6);
      const f = (w, h, e, t, v, delay = 0) =>
        this.tone(w, h, e, t, v * vol, this.ctx.currentTime + delay, this.worldFx || this.sfx, pan);
      const id = d.weapon;
      if (type === 'break') {
        f('noise', 8600, 810, 0.29, 0.49);
        f('triangle', 615, 103, 0.32, 0.33);
        for (let i = 0; i < 4; i++) f('sine', 1850 + i * 622, 1530 + 540 * i, 0.19, 0.125, 0.029 + i * 0.036);
        return;
      }
      if (type === 'fire') {
        this.buffered(this.attacks?.[id], (d.actor === listener ? 0.9 : 0.67) * vol, d.alt ? 0.865 : 1, pan);
        const hz = [95, 142, 240, 580, 1430, 830, 344, 132, 189, 122, 366, 76, 1200][id] * (d.alt ? 0.77 : 1),
          metal = [0, 1, 2, 6, 7, 8, 9, 10].includes(id);
        f(metal ? 'triangle' : 'sine', hz, hz * (metal ? 0.22 : 0.19), id === 10 ? 0.65 : 0.24, 0.39);
        f('noise', metal ? 2900 : 980, metal ? 210 : 1200, id === 7 ? 0.09 : 0.28, metal ? 0.53 : 0.2);
        if (id === 0) {
          f('noise', 440, 145, 0.24, 0.32);
          f('triangle', 305, 85, 0.085, 0.25, 0.13);
        } else if (id === 1) {
          f('sawtooth', d.alt ? 148 : 122, 64, 0.17, 0.113);
        } else if (id === 3) {
          f('sine', 143, 590, 0.19, 0.16, 0.048);
          f('noise', 267, 1790, 0.2, 0.18, 0.062);
        } else if (id === 6) {
          f('triangle', 1542, 763, 0.09, 0.17);
          f('sine', 2110, 1230, 0.26, 0.052, 0.047);
        } else if (id === 4) {
          f('sine', d.alt ? 254 : 2100, d.alt ? 925 : 590, 0.37, 0.19);
          f('triangle', 188, 37, 0.31, 0.26);
          f('sine', 980, 162, 0.37, 0.08, 0.092);
        } else if (id === 5) {
          f('sine', d.alt ? 338 : 689, d.alt ? 411 : 148, 0.17, 0.17);
          f('sawtooth', 312, 91, 0.084, 0.046, 0.012);
        } else if (id === 8) {
          f('noise', 7800, 530, 0.163, 0.28);
          f('triangle', 134, 43, 0.25, 0.29);
          f('noise', 1250, 3500, 0.12, 0.26, 0.23);
          f('triangle', 640, 155, 0.08, 0.12, 0.31);
        } else if (id === 10) {
          f('noise', 8800, 135, 0.38, 0.34);
          f('sine', 65, 32, 0.38, 0.34);
          f('noise', 2940, 1800, 0.13, 0.14, 0.39);
        } else if (id === 11) {
          f('sawtooth', 106, 27, 0.72, 0.1);
          f('noise', 100, 1600, 0.62, 0.38);
        } else if (id === 2 || id === 7) {
          f('noise', 5200, 840, 0.044, 0.31);
          f('triangle', id === 7 ? 630 : 990, 210, 0.043, 0.15, 0.045);
        } else if (id === 9) {
          f('noise', 1090, 65, 0.49, 0.32);
          f('sine', 77, 31, 0.36, 0.39);
          f('triangle', 310, 113, 0.07, 0.14, 0.21);
        }
        if (metal) f('sine', 1830, 1460, 0.06, 0.07, 0.04);
        else f('triangle', hz * 0.32, hz * 1.85, 0.16, 0.1);
      } else if (type === 'boom' || type === 'kill') {
        f('sine', 165, 24, 0.58, 0.63);
        f('noise', 2300, 79, type === 'kill' ? 0.34 : 0.86, 0.82);
        f('noise', 580, 50, 1.2, 0.38, 0.08);
        if (d.combo) this.say('shock');
      } else if (type === 'impact') {
        const kind = d.material;
        if (kind === 'water') {
          f('noise', 760, 3700, 0.3, 0.23);
          f('sine', 164, 472, 0.13, 0.13, 0.04);
        } else if (kind === 'stone') {
          f('noise', 1540, 150, 0.16, 0.29);
          f('noise', 4200, 700, 0.09, 0.09, 0.06);
        } else if (kind === 'glass' || kind === 'ice') {
          const h = kind === 'ice' ? 1650 : 3120;
          f('noise', 7300, 1420, 0.13, 0.18);
          f('sine', h, h * 0.83, 0.21, 0.092);
          f('sine', h * 1.37, h * 1.32, 0.14, 0.07, 0.047);
        } else if (kind === 'energy') {
          f('sine', 920, 175, 0.18, 0.145);
          f('triangle', 185, 590, 0.12, 0.072);
        } else if (kind === 'armor') {
          f('noise', 1120, 170, 0.11, 0.24);
          f('triangle', 302, 58, 0.1, 0.18);
        } else {
          f('noise', 4600, 890, 0.095, 0.17);
          f('sine', 1310, 1120, 0.115, 0.069);
        }
        if (d.rebound) f('sine', 2380, 440, 0.19, 0.095, 0.012);
      } else if (type === 'charge') f('sawtooth', 49, 435, 0.68, 0.115);
      else if (type === 'pickup') {
        f('sine', 570, 670, 0.14, 0.24);
        f('sine', 850, 1180, 0.21, 0.2, 0.07);
      } else if (type === 'teleport' || type === 'pad') {
        f('triangle', 110, 1400, 0.5, 0.32);
        f('noise', 220, 3900, 0.55, 0.32);
      } else if (type === 'boost') {
        f('noise', 166, 3800, 0.81, 0.41);
        f('triangle', 107, 709, 0.63, 0.21);
      } else if (type === 'jump' || type === 'dodge') {
        f('noise', 351, 1200, 0.23, 0.24);
        if (d.air || d.wall) f('sine', 343, 1200, 0.16, 0.1);
      }
    }
    award(won, boss) {
      if (!this.ctx || !this.settings.music) return;
      const notes = won ? (boss ? [48, 55, 60, 64, 67, 72] : [48, 55, 60, 64]) : [48, 46, 41];
      notes.forEach((n, i) => {
        const t = this.ctx.currentTime + 0.14 * i,
          f = pitch(n);
        this.tone('triangle', f, f, 1.45, 0.21, t, this.music, ((i % 2) - 0.5) * 0.75);
        this.tone('sine', f * 2, f * 1.996, 1.62, 0.095, t, this.music);
      });
    }
    ambience(t, b) {
      const map = this.map,
        pan = Math.cos(b) * 0.63;
      const bed = [75, 124, 280, 6400, 1600, 3400, 118, 520, 94][map];
      const emit = (wave, f, end, d, v, delay = 0, side = pan) =>
        this.tone(wave, f, end, d, v, t + delay, this.worldFx, side);
      emit('noise', bed, bed * 0.65, 1.94, 0.115);
      if (map === 0 && !(b % 4)) emit('sine', 440, 446, 0.43, 0.037);
      if (map === 1 && !(b % 4)) {
        for (const f of [131, 262, 394, 560]) emit('sine', f, f * 0.997, 1.92, 0.049);
      }
      if (map === 2 && b % 2) {
        emit('noise', 176, 64, 0.62, 0.29);
        emit('triangle', 87, 33, 0.35, 0.14, 0.09);
      }
      if (map === 3 && b % 4 === 1) {
        emit('noise', 1100, 270, 0.98, 0.16, 0, -0.91);
        emit('noise', 730, 140, 1.3, 0.19, 0.26, 0.92);
      }
      if (map === 4) emit('noise', 430 + 150 * pan, 950, 1.85, 0.112, 0.25, -pan);
      if (map === 5)
        for (let i = 0; i < 3; i++) emit('sine', 670 + i * 50, 1190 + i * 80, 0.094, 0.046, 0.23 + i * 0.36);
      if (map === 6) emit('triangle', 55, 51, 1.47, 0.09);
      if (map === 7 && !(b % 3)) emit('noise', 750, 1650, 1.87, 0.14, 0.48);
      if (map === 8 && b % 4 === 2) {
        emit('sine', 392, 391, 0.35, 0.047);
        emit('sine', 523, 522, 0.47, 0.04, 0.23);
      }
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
          if (this.boss && s % (this.lastStand ? 2 : 4) === 0) {
            const h = pitch(root + (s % 8 ? 19 : 12));
            note('sawtooth', h * 1.02, h * 0.99, beat * 1.95, 0.058);
            if (this.lastStand) note('sine', 95, 35, 0.18, 0.29, beat * 0.5);
          }
          if (this.map === 8 && !(s % 8)) {
            const high = pitch(root + 31 + (b % 4 === 3 ? 5 : 0));
            note('sine', high * 0.5, high * 0.499, beat * 12, 0.065, 0, -0.6);
            note('triangle', high * 1.004, high, beat * 7, 0.037, beat * 1.5, 0.62);
            if (b > 7) note('noise', 9400, 310, beat * 4, 0.075);
          }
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
        if (!s && this.settings.sfx) this.ambience(t, b);
        this.next += beat;
      }
    }
  }
  M.Sound = Sound;
})();

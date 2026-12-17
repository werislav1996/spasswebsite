// Original modal variations over a quiet held fifth. TedScene supplies the local CC0 effects.
const themes = [
  [0, 7, 12, 11, 7, 4, 5, 7],
  [0, 3, 7, 10, 7, 2, 3, -2],
  [12, 7, 9, 4, 0, 7, 2, 7],
  [0, 5, 3, 7, 10, 8, 3, 5],
  [0, 7, 14, 15, 10, 5, 3, 7],
  [0, 1, 4, 5, 7, 8, 13, 12],
  [0, 7, 5, 2, 3, -2, -5, 2],
  [0, 12, 10, 7, 15, 14, 5, 7],
  [0, 1, 7, 6, 3, 0, -5, -2],
  [0, 7, 9, 14, 11, 7, 4, 2],
  [0, 2, 7, 10, 14, 9, 5, 2],
  [0, 12, 7, 0, 7, 14, 12, 7],
  [12, 19, 15, 9, 7, 10, 5, 0],
  [0, 1, 7, 8, 13, 10, 4, 1],
  [0, 7, 3, 12, 10, 7, 2, -5],
];
export class Audio {
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const c = (this.ctx = new AudioContext());
    this.out = c.createGain();
    this.out.connect(c.destination);
    this.clips = new TedScene(c, this.out);
    this.next = 0;
    this.beat = 0;
    const noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate),
      a = noise.getChannelData(0);
    for (let j = 0; j < a.length; j++) a[j] = Math.random() * 2 - 1;
    const wind = c.createBufferSource();
    wind.buffer = noise;
    wind.loop = true;
    this.filter = c.createBiquadFilter();
    this.filter.frequency.value = 290;
    const v = c.createGain();
    v.gain.value = 0.083;
    wind.connect(this.filter);
    this.filter.connect(v);
    v.connect(this.out);
    wind.start();
  }
  note(hz, delay, length, vol, type = 'sine') {
    const c = this.ctx,
      t = c.currentTime + delay,
      o = c.createOscillator(),
      a = c.createGain();
    o.type = type;
    o.frequency.value = hz;
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(vol, t + Math.min(0.125, length * 0.27));
    a.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(a);
    a.connect(this.out);
    o.start(t);
    o.stop(t + length + 0.02);
  }
  fx(name) {
    if (!this.ctx) return;
    if (name.startsWith('bell') && name.length === 5) {
      const hz = [196, 294, 392][Number(name.at(-1))];
      for (const n of [1, 2.01, 3.12]) this.note(hz * n, 0, 2.8 / n, 0.14 / n);
      return;
    }
    if (name === 'solve' || name === 'secret') {
      (name === 'secret' ? [0, 7, 12, 16, 19] : [0, 3, 7]).forEach((k, j) =>
        this.note(329.63 * 2 ** (k / 12), j * 0.11, 1.22, 0.062)
      );
      return;
    }
    this.clips.play(name === 'clank' ? 'clink' : name, name.startsWith('step') ? 0.18 : 0.37, {
      variant: 0.15,
      room: name.startsWith('step') ? 0.93 : 0.53,
      low: this.under ? 800 : 12000,
    });
  }
  tick(g) {
    const c = this.ctx;
    if (!c) return;
    this.out.gain.setTargetAtTime(
      g.profile.muted || document.hidden ? 0 : g.mode === 'play' ? 0.76 : 0.54,
      c.currentTime,
      0.075
    );
    const id = g.mode === 'menu' ? 3 : g.s?.id || 0,
      escape = g.s?.escape || g.s?.locks.some((a) => a.time > 0);
    this.under = g.s?.p.dive;
    this.filter.frequency.value = this.under ? 166 : id === 2 ? 640 : 290;
    if (g.mode === 'play' && !escape && (this.ambient ?? 0) < c.currentTime) {
      this.ambient = c.currentTime + 5.7 + Math.random() * 6;
      const wet = g.level.pools.length > 0 || id === 9;
      const pan = Math.sin(g.s.time * 0.37) * 0.54;
      if (wet) {
        this.note(730 + Math.random() * 180, 0, 0.14, 0.022);
        this.note(1280, 0.08, 0.36, 0.011);
      }
      this.clips.play(
        wet ? 'water' : [3, 9, 11].includes(id) ? 'bird' : Math.random() > 0.5 ? 'creak' : 'mrr',
        0.21,
        { x: pan, y: 0.42, low: 1200, room: 1, rate: 0.74, variant: 0.2 }
      );
    }
    if (this.next > c.currentTime) return;
    const j = this.beat++ % 16,
      root = [
        130.81, 110, 146.83, 123.47, 98, 110, 92.5, 130.81, 82.41, 110, 98, 146.83, 123.47, 92.5, 82.41,
      ][id];
    this.next =
      c.currentTime +
      (escape
        ? 0.27
        : [0.8, 0.65, 0.73, 0.55, 0.83, 0.61, 0.57, 0.69, 0.52, 0.71, 0.83, 0.98, 0.84, 0.65, 0.91][id]);
    if (!escape && g.mode === 'play' && this.beat % 48 >= 16) return;
    if (j % 4 === 0) {
      this.note(root, 0, 3, 0.047);
      this.note(root * 1.5, 0.1, 2.7, 0.029);
    }
    if (j < 8 || j % 3 === 0 || escape)
      this.note(
        root * 2 ** (themes[id][j % 8] / 12) * (escape ? 1 : 2),
        0.02,
        escape ? 0.32 : 1.84,
        0.039,
        'triangle'
      );
    if (escape) this.note(65, 0, 0.18, 0.093, 'triangle');
    if (j === 11) this.fx(this.under || id === 4 ? 'water' : id === 3 || !id ? 'bird' : 'cup');
  }
}

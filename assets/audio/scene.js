/* One mixer per game. The host owns the AudioContext and its volume controls.
   Short local MP3s also work when the game is opened via file://. */
(() => {
  'use strict';
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  class TedScene {
    constructor(ctx, output) {
      this.ctx = ctx;
      this.output = output;
      this.buffers = new Map();
      this.live = new Set();
      this.last = new Map();
      this.talkUntil = 0;
      this.generation = 0;
    }
    decode(name) {
      if (!this.buffers.has(name)) {
        const clip = window.TED_SOUNDS?.[name];
        if (!clip) return Promise.resolve(null);
        const bytes = Uint8Array.from(atob(clip), c => c.charCodeAt(0));
        this.buffers.set(name, this.ctx.decodeAudioData(bytes.buffer).catch(() => null));
      }
      return this.buffers.get(name);
    }
    stop() {
      ++this.generation;
      this.talkUntil = 0;
      this.last.clear();
      for (const { source, delay } of this.live) {
        try { source.stop(); } catch {}
        delay?.disconnect();
      }
      this.live.clear();
    }
    // Positions are relative to the listener, in units of audible range.
    play(name, volume, options = {}) {
      const ctx = this.ctx, now = ctx.currentTime;
      const { x = 0, y = 0, rate = 1, low = 14500, room = 0, wait = 0,
        gap = .045, group = name, speech = false, variant = 0 } = options;
      const distance = Math.hypot(x, y);
      if (!window.TED_SOUNDS?.[name] || ctx.state !== 'running' || !(volume > 0) ||
          distance >= 1 || now - (this.last.get(group) ?? -100) < gap ||
          (speech && this.talkUntil > now) || this.live.size >= 18) return false;
      this.last.set(group, now);
      const generation = this.generation;
      if (speech) this.talkUntil = now + wait + .45;
      this.decode(name).then(buffer => {
        if (!buffer || generation !== this.generation || ctx.state !== 'running' ||
            ctx.currentTime - now > wait + .35 || this.live.size >= 18) return;
        const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
        const start = Math.max(ctx.currentTime, now + wait);
        const speed = clamp(rate + variant * (Math.random() - .5), .55, 1.8);
        source.buffer = buffer;
        source.playbackRate.value = speed;
        if (speech) this.talkUntil = start + buffer.duration / speed + .18;
        filter.frequency.value = Math.max(300, low * (1 - .82 * distance));
        const gain = ctx.createGain();
        gain.gain.value = volume * (1 - distance) ** 1.45;
        const pan = ctx.createStereoPanner?.() || ctx.createGain();
        if (pan.pan) pan.pan.value = clamp(x * 1.5, -.9, .9);
        source.connect(filter).connect(gain).connect(pan).connect(this.output);
        const nodes = { source, filter, gain, pan };
        if (room) {
          // A single early reflection, longer and brighter in hard rooms.
          const delay = nodes.delay = ctx.createDelay(.15);
          delay.delayTime.value = .018 + .056 * room;
          const wet = nodes.wet = ctx.createGain();
          wet.gain.value = .24 * room;
          pan.connect(delay).connect(wet).connect(this.output);
        }
        this.live.add(nodes);
        source.onended = () => {
          const release = () => {
            this.live.delete(nodes);
            for (const node of Object.values(nodes)) node.disconnect();
          };
          if (room) setTimeout(release, 95);
          else release();
        };
        source.start(start);
      });
      return true;
    }
  }
  window.TedScene = TedScene;
})();

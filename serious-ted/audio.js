'use strict';
(() => {
  function audio(settings) {
    let ctx,
      foley,
      music,
      fx,
      beat = 0,
      at = 0,
      warning = 0,
      meow,
      noise;
    function levels() {
      if (!ctx) return;
      if (meow) meow.muted = settings.mute;
      fx.gain.setTargetAtTime(settings.mute ? 0 : settings.fx * 0.53, ctx.currentTime, 0.03);
      music.gain.setTargetAtTime(settings.mute ? 0 : settings.music * 0.55, ctx.currentTime, 0.06);
    }
    function unlock() {
      if (ctx) {
        if (ctx.state !== 'running') ctx.resume().catch(() => {});
        return;
      }
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ctx = new Audio();
      music = ctx.createGain();
      fx = ctx.createGain();
      const limiter = ctx.createDynamicsCompressor();
      limiter.connect(ctx.destination);
      music.connect(limiter);
      fx.connect(limiter);
      levels();
      foley = window.boardingFoley(ctx, fx);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      // A media element also works when index.html was opened directly from disk.
      meow = new window.Audio('../assets/studio/mew.mp3');
      meow.preload = 'auto';
    }
    function tone(freq, end, length, level, type = 'triangle', pan = 0, when = ctx.currentTime, bus = fx) {
      const g = ctx.createGain(),
        osc = type === 'noise' ? ctx.createBufferSource() : ctx.createOscillator();
      let tail = osc;
      if (type === 'noise') {
        osc.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.frequency.value = freq;
        filter.frequency.exponentialRampToValueAtTime(end, when + length);
        osc.connect(filter);
        tail = filter;
      } else {
        osc.type = type;
        osc.frequency.setValueAtTime(freq, when);
        osc.frequency.exponentialRampToValueAtTime(end, when + length);
      }
      if (pan && ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = pan;
        tail.connect(p);
        tail = p;
      }
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(level, when + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, when + length);
      tail.connect(g);
      g.connect(bus);
      osc.start(when);
      osc.stop(when + length + 0.01);
    }
    function event(g, k, a) {
      if (!ctx || settings.mute) return;
      const now = ctx.currentTime;
      if (k === 'fire') {
        const timbre = a < 15 ? a : [null, null, 3, 2, null, 9, 14, null, null, 10, 1][a - 15];
        if (timbre != null) foley.play(timbre, g?.id >= 6 ? 'hall' : 'apron');
        if (a === 6) tone(87 + g.p.spin * 96, 35, 0.16, 0.53, 'sawtooth');
        if (a === 2 || a === 18) {
          tone(2240, 280, 0.18, 0.57, 'noise', -0.25, now + 0.18);
          tone(620, 140, 0.089, 0.41, 'square', 0.13, now + (a === 2 ? 0.49 : 0.34));
        }
        if (a >= 15) {
          const [f, end, d, kind] = [
            [8400, 440, 0.14, 'noise'],
            [113, 62, 0.15, 'sawtooth'],
            [164, 39, 0.34, 'triangle'],
            [201, 47, 0.33, 'sine'],
            [1160, 170, 0.32, 'noise'],
            [3100, 56, 0.65, 'noise'],
            [115, 28, 0.91, 'sine'],
            [55, 1400, 0.91, 'sawtooth'],
            [322, 2130, 0.35, 'triangle'],
            [387, 69, 0.32, 'square'],
            [239, 72, 0.19, 'triangle'],
          ][a - 15];
          tone(f, end, d, a === 19 ? 0.88 : 0.45, kind, a === 25 ? g.p.hand * 0.54 : 0);
          if (a === 16) tone(270, 201, 0.115, 0.18, 'square');
          if (a === 23) tone(368, 2350, 0.32, 0.33, 'triangle', 0.48, now + 0.097);
        }
        if (a >= 9 && a < 15) tone(370 + a * 39, a === 12 ? 2100 : 75, 0.16 + a * 0.009, 0.23, 'sawtooth');
        if (a === 0) tone(1760, 621, 0.44, 0.41);
      } else if (k === 'charge') tone(63, 606, 0.84, 0.29, 'sawtooth');
      else if (k === 'scope') tone(1780, 690, 0.14, 0.21, 'noise');
      else if (k === 'break') tone(2410, 371, 0.31, 0.37, 'square');
      else if (k === 'warn' && now > warning) {
        const p = g.p,
          d = ST.dist(p, a),
          pan = Math.sin(Math.atan2(a.x - p.x, p.z - a.z) - p.yaw);
        warning = now + 0.079;
        if (a.id === 22) for (let j = 0; j < 3; j++) tone(89, 31, 0.24, 0.7, 'sine', pan, now + j * 0.21);
        if (a.id === 23) for (let j = 0; j < 5; j++) tone(3860, 550, 0.07, 0.27, 'noise', pan, now + j * 0.076);
        if (a.id === 3) tone(423, 2010, 0.58, 0.28, 'sawtooth', pan);
        const f = 85 + 31 * a.id;
        tone(
          f,
          a.id === 3 ? 1740 : f * (0.52 + (a.id % 4) * 0.46),
          a.t.wind,
          0.55 / (1 + d * 0.1),
          ['square', 'sawtooth', 'triangle'][a.id % 3],
          pan,
        );
      } else if (k === 'boom' || (k === 'kill' && a.t.boss)) {
        tone(193, 29, 0.69, 0.9, 'sine');
        tone(2300, 108, 0.86, 0.85, 'noise');
      } else if (k === 'pickup') {
        tone(395, 1230, 0.19, 0.23);
        foley.cue(0, 'star');
        if (meow && a === 1) {
          meow.volume = settings.fx * 0.55;
          meow.currentTime = 0;
          meow.play().catch(() => {});
        }
      } else if (k === 'hurt') tone(153, 41, 0.31, 0.47, 'square');
      else if (k === 'jump') foley.cue(2, 'cloth');
      else if (k === 'radio') tone(1310, 801, 0.082, 0.09);
      else if (k === 'hover') foley.cue(1, 'snap');
      else if (['swap', 'door', 'gate', 'menu'].includes(k)) {
        foley.cue(3, 'in');
        foley.cue(4, 'out');
      }
    }
    // Schedule eighth notes against the audio clock. Switch arrangements on the next beat.
    function tick(g, paused) {
      if (!ctx || settings.mute || !settings.music || paused) return;
      const m = g?.map.m || ST.missions[2],
        busy = (g?.fighting || g?.enemies.length) && g.mode !== 'lab',
        boss = g?.enemies.some((e) => e.t.boss);
      const dur = 30 / ((boss ? 163 : busy ? 135 : 84) + m.id * 2);
      at = Math.max(at, ctx.currentTime);
      while (at < ctx.currentTime + 0.12) {
        const i = beat % 8,
          n = m.riff[i] + [0, -5, 3, -2][(beat >> 4) % 4],
          f = (boss ? 41 : 55) * 2 ** ((n + (m.id % 4)) / 12);
        const note = (a, b, t, v, w) => tone(a, b, t, v, w, 0, at, music);
        if (busy) {
          note(f, f, dur * 1.65, 0.52, 'triangle');
          if (i !== 3 && i !== 6) {
            note(f * 2, f * 1.98, dur * 1.49, 0.131, 'sawtooth');
            note(f * 3.005, f * 2.98, dur * 1.47, 0.082, 'sawtooth');
          }
          if (i % 2 === 0 || i === 7) note(137, 34, 0.23, 0.89, 'sine');
          if (i === 2 || i === 6) note(4900, 451, 0.18, 0.52, 'noise');
          note(14600, 7120, 0.061, 0.18, 'noise');
          if (boss || beat % 16 > 11) note(f * 8, f * 8.01, dur * 1.67, 0.116, 'square');
        } else {
          if (!g && i % 4 === 0) {
            note(f, f * 0.5, dur * 4, 0.46, 'sawtooth');
            note(143, 31, 0.48, 0.87, 'sine');
            note(f * 1.5, f * 1.51, dur * 5, 0.23, 'triangle');
          }
          if (i % 2 === 0) {
            note(f, f, dur * 5, 0.42, 'sine');
            note(f * 3, f * 3.01, dur * 4, 0.11, 'triangle');
          }
          note(f * (i % 3 ? 4 : 6), f * (i % 3 ? 4 : 6), dur * 2.3, 0.114, 'sine');
          if (i === 0) note(1550, 200, 0.49, 0.1, 'noise');
        }
        at += dur;
        beat++;
      }
    }
    return { unlock, levels, event, tick };
  }
  ST.audio = audio;
})();

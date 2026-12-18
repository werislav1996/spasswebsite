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
      nextPulse = 0,
      urgent = 0,
      nextBlast = 0,
      strings,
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
      // Saturated fifths over the clean percussion bus. Low-pass the pick attack.
      const drive = ctx.createWaveShaper(),
        cab = ctx.createBiquadFilter();
      strings = ctx.createGain();
      drive.curve = Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 5));
      drive.oversample = '2x';
      cab.frequency.value = 2450;
      cab.Q.value = 0.62;
      strings.connect(drive);
      drive.connect(cab);
      const trim = ctx.createGain();
      trim.gain.value = 0.24;
      cab.connect(trim);
      trim.connect(music);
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
        filter.frequency.setValueAtTime(freq, when);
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
    function event(g, k, a, b) {
      if (!ctx || settings.mute) return;
      const now = ctx.currentTime;
      function stereo(target) {
        const p = g.p;
        return Math.sin(Math.atan2(target.x - p.x, p.z - target.z) - p.yaw);
      }
      if (k === 'pulse' && g && now >= nextPulse) {
        const f = 208 + b * 680;
        nextPulse = now + 0.05;
        tone(f, f * 0.65, 0.121, 0.04 + 0.51 * b * b, 'triangle', stereo(a));
        tone(f * 1.97, f * 2, 0.057, 0.018 + 0.16 * b, 'sine', stereo(a));
      } else if (k === 'case') {
        const side = ST.clamp(a, -1, 1),
          hz = 2700 + Math.random() * 940;
        tone(hz, hz * 0.88, 0.078, 0.081, 'triangle', side);
        tone(hz * 0.72, hz * 0.64, 0.05, 0.043, 'sine', side, now + 0.103);
      } else if (k === 'arrival') {
        if (a === 'portals') {
          for (const side of [-1, 1]) tone(1930, 112, 1.28, 0.32, 'sawtooth', side * 0.88);
          tone(31, 144, 1.32, 0.56, 'sine');
        } else {
          tone(75, a === 'pods' ? 28 : 142, 1.73, 0.44, 'sawtooth');
          tone(3640, 190, 1.21, 0.6, 'noise', -0.59);
          tone(693, 46, 1.49, 0.53, 'noise', 0.72, now + 0.145);
        }
      }
      if (k === 'fire') {
        const timbre = a < 15 ? a : [null, null, 3, 2, null, 9, 14, null, null, 10, 1][a - 15];
        const profile = ST.profiles[a],
          cycle = b?.length || ST.weapons[a].delay,
          pan = profile.dual ? (b?.side || 1) * 0.54 : 0;
        const room = g?.map.canopies.find(
          (r) =>
            Math.abs(g.p.x - r.x) < r.w / 2 && Math.abs(g.p.z - r.z) < r.d / 2 && g.p.y < r.base + g.map.datum(r.z),
        );
        if (timbre != null)
          foley.play(timbre, room ? (room.base > 9 ? 'hall' : 'cabin') : g?.id === 7 ? 'bridge' : 'apron', 0, pan);
        const hz = profile.voice * (b?.alt ? 0.89 : 1);
        tone(hz * 2.03, hz * 0.48, 0.095 + Math.min(0.44, cycle * 0.4), 0.17 + (b?.charge || 0) * 0.3, 'triangle', pan);
        if ([1, 3, 4, 5, 6, 7, 13, 20, 24].includes(a)) {
          const start = now + cycle * (a === 20 ? 0.34 : 0.09);
          tone(hz * 13, hz * 3, 0.055, 0.21, 'noise', pan, start);
          tone(hz * 7, hz * 2, 0.047, 0.135, 'square', pan, now + cycle * (a === 20 ? 0.8 : 0.62));
        }
        if (a === 8 || a === 17 || a === 25) {
          for (let j = 0; j < 3; j++)
            tone(hz * (12 - j), hz * 6, 0.042, 0.122, 'triangle', pan, now + cycle * (0.16 + j * 0.17));
          tone(4800, 920, 0.047, 0.29, 'noise', pan, now + cycle * 0.676);
        }
        if (a === 6) tone(87 + g.p.spin * 96, 35, 0.16, 0.53, 'sawtooth');
        if (a === 2 || a === 18) {
          tone(2240, 280, 0.18, 0.57, 'noise', -0.25, now + cycle * (a === 2 ? 0.2 : 0.25));
          tone(620, 140, 0.089, 0.41, 'square', 0.13, now + cycle * (a === 2 ? 0.844 : 0.76));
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
          tone(f, end, d, a === 19 ? 0.88 : 0.45, kind, pan);
          if (a === 16) tone(270, 201, 0.115, 0.18, 'square');
          if (a === 23) tone(368, 2350, 0.32, 0.33, 'triangle', 0.48, now + 0.097);
        }
        if (a >= 9 && a < 15) tone(370 + a * 39, a === 12 ? 2100 : 75, 0.16 + a * 0.009, 0.23, 'sawtooth');
        if (a === 0) tone(1760, 621, 0.44, 0.41);
      } else if (k === 'charge') tone(63, 606, 0.84, 0.29, 'sawtooth');
      else if (k === 'scope') tone(1780, 690, 0.14, 0.21, 'noise');
      else if (k === 'break') tone(2410, 371, 0.31, 0.37, 'square');
      else if (k === 'warn' && a.id === 3 && g) {
        if (now < urgent) return;
        urgent = now + 0.13;
        const pan = stereo(a);
        for (let j = 0; j < 3; j++) {
          tone(1260 + j * 337, 2100 + j * 216, 0.109, 0.38, 'square', pan, now + 0.103 * j);
        }
        tone(309, 2130, a.t.wind, 0.35, 'sawtooth', pan);
      } else if (k === 'warn' && g && now > warning) {
        const p = g.p,
          d = ST.dist(p, a),
          pan = Math.sin(Math.atan2(a.x - p.x, p.z - a.z) - p.yaw);
        warning = now + 0.079;
        if (a.id === 22) for (let j = 0; j < 3; j++) tone(89, 31, 0.24, 0.7, 'sine', pan, now + j * 0.21);
        if (a.id === 23) for (let j = 0; j < 5; j++) tone(3860, 550, 0.07, 0.27, 'noise', pan, now + j * 0.076);

        const f = 85 + 31 * a.id;
        tone(
          f,
          f * (0.52 + (a.id % 4) * 0.46),
          a.t.wind,
          0.55 / (1 + d * 0.1),
          ['square', 'sawtooth', 'triangle'][a.id % 3],
          pan,
        );
      } else if (k === 'boom' || (k === 'kill' && a.t.boss)) {
        if (now < nextBlast && !a.t?.boss) return;
        nextBlast = now + 0.043;
        const r = ST.clamp((b || 14) / 10, 0.54, 2.4),
          plasma = [10, 14, 23].includes(a.id),
          pan = g ? stereo(a) * 0.74 : 0;
        tone(185 / r, 31 / r, 0.55 * r, 0.82, 'sine', pan);
        tone(plasma ? 4900 : 2150, 108, 0.69 * r, 0.8, 'noise', pan);
        if (plasma) tone(1210, 54, 0.57, 0.4, 'sawtooth', pan);
        if (r > 1.2) tone(240, 38, 0.79, 0.42, 'noise', -pan, now + 0.21);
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
      const pressure = Math.min(1, (g?.enemies.length || 0) / 52),
        urgent = g?.task?.started && !g.task.done;
      const dur = 30 / ((boss ? 164 : busy ? 125 + pressure * 18 : urgent ? 109 : 84) + m.id * 2);
      at = Math.max(at, ctx.currentTime);
      while (at < ctx.currentTime + 0.12) {
        const i = beat % 8,
          n =
            (boss ? [0, 0, 7, 1, 0, -2, 6, 1, 0, 0, 3, 1, 7, 6, 3, -2][beat % 16] : m.riff[i]) +
            [0, -5, 3, -2][(beat >> 4) % 4],
          f = (boss ? 41 : 55) * 2 ** ((n + (m.id % 4)) / 12);
        const note = (a, b, t, v, w) => tone(a, b, t, v, w, 0, at, music);
        if (busy) {
          note(f, f, dur * 1.65, 0.52, 'triangle');
          if ((boss || pressure > 0.37) && [0, 1, 3, 4, 6, 7].includes(i)) {
            const palm = i % 3 === 1 ? 0.68 : 1.47;
            for (const mul of [2, 3.005, 4.01])
              tone(f * mul * 1.027, f * mul, dur * palm, 0.123, 'sawtooth', i % 2 ? 0.28 : -0.28, at, strings);
          }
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
          const octave = [6, 3, 4, 2, 8, 5, 2, 4][m.id],
            hz = f * (i % 3 ? octave : octave * 1.5);
          const voice = ['triangle', 'sine', 'triangle', 'square', 'sine', 'triangle', 'sawtooth', 'sine'][m.id];
          note(hz * 1.017, hz, dur * (m.id === 5 ? 0.66 : 2.3), voice === 'sine' ? 0.143 : 0.077, voice);
          if (urgent || g?.transition > 0) note(98, 41, dur * 0.93, 0.47, 'sine');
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

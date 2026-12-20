'use strict';
(() => {
  function audio(settings) {
    let ctx,
      foley,
      music,
      fx,
      contacts,
      charging,
      nextSurface = 0,
      nextPierce = 0,
      beat = 0,
      at = 0,
      warning = 0,
      nextPulse = 0,
      urgent = 0,
      nextBlast = 0,
      strings,
      meow,
      noise;
    // A single running engine. Exhaust pulses drive the crank and modulate the
    // air intake. The clutch, cut and revs follow the same simulation as the bar.
    let engine = null,
      lastHit = 0,
      lastPass = 0;
    function stopEngine() {
      if (!engine) return;
      const { bus, sources } = engine,
        now = ctx.currentTime;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setTargetAtTime(0, now, 0.009);
      for (const source of sources) source.stop(now + 0.05);
      sources[0].onended = () => bus.disconnect();
      engine = null;
    }
    function startEngine() {
      const bus = ctx.createGain(),
        crank = ctx.createOscillator(),
        chatter = ctx.createOscillator();
      const real = new Float32Array(29),
        imag = new Float32Array(29);
      for (let i = 1; i < imag.length; i++) {
        const amp = (i % 2 ? 0.64 : 1) * Math.exp(-i * 0.094);
        imag[i] = Math.sin(i * 0.71) * amp;
        real[i] = Math.cos(i * 0.71) * amp;
      }
      crank.setPeriodicWave(ctx.createPeriodicWave(real, imag));
      const rumble = ctx.createBiquadFilter();
      rumble.type = 'lowpass';
      rumble.Q.value = 1.9;
      crank.connect(rumble).connect(bus);
      const gear = ctx.createGain();
      chatter.type = 'triangle';
      chatter.connect(gear).connect(bus);
      const air = ctx.createBufferSource(),
        intake = ctx.createBiquadFilter(),
        buzz = ctx.createGain();
      air.buffer = noise;
      air.loop = true;
      intake.type = 'bandpass';
      intake.Q.value = 0.96;
      air.connect(intake).connect(buzz).connect(bus);
      const pulse = ctx.createGain();
      pulse.gain.value = 0.27;
      crank.connect(pulse).connect(buzz.gain);
      const cut = ctx.createBiquadFilter(),
        grind = ctx.createGain();
      cut.type = 'bandpass';
      air.connect(cut).connect(grind).connect(bus);
      const lfo = ctx.createOscillator(),
        jitter = ctx.createGain();
      lfo.frequency.value = 12.7;
      jitter.gain.value = 2.8;
      lfo.connect(jitter).connect(crank.frequency);
      const sources = [crank, chatter, air, lfo];
      bus.gain.value = gear.gain.value = buzz.gain.value = grind.gain.value = 0;
      bus.connect(fx);
      for (const source of sources) source.start();
      tone(1650, 120, 0.19, 0.19, 'noise');
      tone(47, 136, 0.24, 0.14, 'triangle');
      return { bus, sources, crank, rumble, chatter, gear, intake, buzz, cut, grind };
    }
    function motor(g, paused) {
      if (!ctx) return;
      if (paused || settings.mute || !settings.fx || g?.status !== 'play' || g.p.weapon !== 16) {
        stopEngine();
        return;
      }
      const m = (engine ??= startEngine()),
        p = g.p,
        now = ctx.currentTime;
      const rpm = p.sawRPM || 0.12,
        load = p.sawLoad || 0;
      const tune = (param, value, tau = 0.024) => param.setTargetAtTime(value, now, tau);
      const rough = Math.sin(g.time * 23) * 1.1 + Math.sin(g.time * 41) * 0.7;
      tune(m.crank.frequency, 30 + rpm * 126 + rough * (load * 3 + 1));
      tune(m.rumble.frequency, 360 + rpm * 1750 - load * 230);
      tune(m.chatter.frequency, 135 + rpm * 675 + rough * 4);
      tune(m.gear.gain, Math.max(0, rpm - 0.19) * 0.23);
      tune(m.buzz.gain, 0.19 + rpm * 0.42);
      tune(m.intake.frequency, 430 + rpm * 2520);
      tune(m.grind.gain, load * (p.sawMetal ? 1.68 : 1.32), 0.013);
      tune(m.cut.frequency, p.sawMetal ? 3220 + rough * 150 : 540 + rough * 40);
      tune(m.cut.Q, p.sawMetal ? 3.6 : 1.22);
      tune(m.bus.gain, 0.128 + rpm * 0.161 + load * 0.09);
    }
    function stopCharge() {
      if (!charging) return;
      const { osc, level } = charging,
        now = ctx.currentTime;
      level.gain.cancelScheduledValues(now);
      level.gain.setTargetAtTime(0, now, 0.005);
      osc.stop(now + 0.03);
      osc.onended = () => level.disconnect();
      charging = null;
    }
    function chargeSound(charge) {
      if (!charging) {
        const osc = ctx.createOscillator(),
          level = ctx.createGain();
        osc.type = 'triangle';
        level.gain.value = 0;
        osc.frequency.value = 78;
        osc.connect(level).connect(fx);
        osc.start();
        charging = { osc, level };
      }
      charging.osc.frequency.setTargetAtTime(78 * 7 ** charge, ctx.currentTime, 0.018);
      charging.level.gain.setTargetAtTime(0.09 + 0.12 * charge, ctx.currentTime, 0.012);
    }
    function levels() {
      if (!ctx) return;
      if (settings.mute || !settings.fx) {
        stopEngine();
        stopCharge();
      }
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
      contacts = ctx.createGain();
      contacts.connect(fx);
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
      if (k === 'fire' || k === 'swap' || k === 'cancelCharge') stopCharge();
      if (k === 'fire' && a === 16) return;
      if (k === 'flank') {
        const pan = stereo(a);
        // Two blades scraping in succession, or a gate latch and rattling rails.
        if (b === 'gallery') {
          for (const dt of [0, 0.19]) {
            tone(3400, 370, 0.22, 0.37, 'noise', pan, now + dt);
            tone(985, 694, 0.24, 0.23, 'triangle', pan, now + dt);
          }
        } else {
          tone(511, 124, 0.22, 0.37, 'square', pan);
          for (const dt of [0.09, 0.19, 0.26]) {
            tone(1960, 171, 0.12, 0.38, 'noise', pan, now + dt);
            tone(221, 70, 0.14, 0.31, 'triangle', pan, now + dt);
          }
        }
      }
      if (k === 'impact' && a.source === 21) {
        // Resolve close ranks into short individual taps, with a bounded tail.
        nextPierce = Math.max(nextPierce, now);
        if (nextPierce < now + 0.1) {
          tone(a.t.family === 'Maschine' ? 780 : 245, 82, 0.077, 0.22, 'triangle', stereo(a), nextPierce, contacts);
          nextPierce += 0.017;
        }
      }
      if (k === 'surface') {
        const cannon = a.id === 21 && !a.enemy;
        if (!cannon && now < nextSurface) return;
        nextSurface = now + 0.064;
        const material = ST.surfaceMaterial(a.block, b),
          pan = stereo(a);
        const gain = (cannon ? 0.43 : 0.14) / (1 + ST.dist(a, g.p) * 0.022);
        if (cannon) tone(127, 32, 0.31, gain, 'sine', pan, now, contacts);
        if (material === 'wood') {
          tone(397, 97, 0.08, gain, 'triangle', pan, now, contacts);
          tone(1800, 140, 0.055, gain, 'noise', pan, now, contacts);
        } else if (material === 'metal') {
          tone(3780, 470, 0.06, gain, 'noise', pan, now, contacts);
          tone(1030, 972, 0.23, gain * 0.61, 'sine', pan, now, contacts);
        } else tone(material === 'earth' ? 690 : 3100, 160, 0.13, gain, 'noise', pan, now, contacts);
      }
      if (k === 'swap' && a !== 16) stopEngine();
      if (k === 'cowbells') {
        for (let i = 0; i < 7; i++) {
          const s = i % 2 ? 1 : -1,
            hz = 470 + s * 92;
          tone(hz, hz * 0.94, 0.57, 0.19, 'sine', s * 0.72, now + 0.25 * i);
          tone(hz * 2.41, hz * 2.35, 0.17, 0.084, 'triangle', s * 0.72, now + 0.25 * i);
        }
      }
      if (k === 'pass' && now > lastPass) {
        lastPass = now + 0.56;
        tone(1730, 182, 0.81, 0.29, 'noise', stereo(a));
        tone(287, 64, 0.64, 0.089, 'triangle', stereo(a));
      }
      if (k === 'body' && now > lastHit) {
        lastHit = now + 0.08;
        const pan = stereo(a);
        tone(a.t.family === 'Maschine' ? 820 : 170, 42, 0.26, 0.21, 'noise', pan);
        tone(94, 32, 0.19, 0.133, 'sine', pan);
      }
      if (k === 'drain') {
        tone(2310, 132, 2.78, 0.35, 'noise');
        tone(94, 24, 1.2, 0.32, 'triangle');
      }
      if (k === 'press') tone(1240, 210, 0.52, 0.18, 'noise', stereo(a));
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
            [146 - 31 * (b?.charge || 0), 28, 0.26 + 0.51 * (b?.charge || 0), 'sine'],
            [55, 1400, 0.91, 'sawtooth'],
            [322, 2130, 0.35, 'triangle'],
            [387, 69, 0.32, 'square'],
            [239, 72, 0.19, 'triangle'],
          ][a - 15];
          tone(f, end, d, a === 19 ? 0.88 : 0.45, kind, pan);

          if (a === 23) tone(368, 2350, 0.32, 0.33, 'triangle', 0.48, now + 0.097);
        }
        if (a >= 9 && a < 15) tone(370 + a * 39, a === 12 ? 2100 : 75, 0.16 + a * 0.009, 0.23, 'sawtooth');
        if (a === 0) tone(1760, 621, 0.44, 0.41);
      } else if (k === 'charge' && settings.fx) chargeSound(0);
      else if (k === 'scope') tone(1780, 690, 0.14, 0.21, 'noise');
      else if (k === 'break') tone(2410, 371, 0.31, 0.37, 'square');
      else if (k === 'warn' && a.id === 3 && g) {
        if (now < urgent) return;
        urgent = now + 0.13;
        // The warning has its own cooldown and ducks even already ringing hits.
        contacts.gain.cancelScheduledValues(now);
        contacts.gain.setTargetAtTime(0.24, now, 0.006);
        contacts.gain.setTargetAtTime(1, now + Math.max(0.31, a.t.wind), 0.05);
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
      motor(g, paused);
      if (ctx && !paused && !settings.mute && settings.fx && g?.status === 'play' && g.p.weapon === 21 && g.p.charge)
        chargeSound(g.p.charge);
      else stopCharge();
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
    return { unlock, levels, event, tick, stopEngine, stopCharge };
  }
  ST.audio = audio;
})();

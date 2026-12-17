const Sound = (() => {
  let ctx,
    out,
    hum,
    jet,
    grind,
    filter,
    next = 0,
    beat = 0;
  let volume = 0.48,
    music = 0.4;
  function loop(noise = false) {
    const node = noise ? ctx.createBufferSource() : ctx.createOscillator(),
      gain = ctx.createGain();
    if (noise) {
      const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate),
        v = b.getChannelData(0);
      for (let i = 0; i < v.length; i++) v[i] = 2 * Math.random() - 1;
      node.buffer = b;
      node.loop = true;
    } else node.type = 'triangle';
    gain.gain.value = 0;
    node.connect(gain);
    gain.connect(out);
    node.start();
    return { node, gain: gain.gain, level: gain };
  }
  function start() {
    if (!window.AudioContext) return;
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = volume;
      out.connect(ctx.destination);
      hum = loop();
      jet = loop(true);
      grind = loop(true);
      filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 4;
      grind.node.disconnect();
      grind.node.connect(filter).connect(grind.level);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function tone(hz, end, duration, gain = 0.16, kind = 'sine', wait = 0) {
    if (!ctx || !volume) return;
    const t = ctx.currentTime + wait,
      n = ctx.createOscillator(),
      g = ctx.createGain();
    n.type = kind;
    n.frequency.setValueAtTime(hz, t);
    n.frequency.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    n.connect(g).connect(out);
    n.start(t);
    n.stop(t + duration + 0.01);
  }
  function cue(type, i) {
    if (type === 'siren' || type === 'hit') {
      tone(770, 450, 0.42, 0.16, 'square');
      tone(770, 450, 0.42, 0.13, 'square', 0.36);
    }
    if (type === 'click') {
      tone(200, 63, 0.095, 0.23, 'square');
      tone(1320, 440, 0.052, 0.13, 'triangle', 0.045);
    }
    if (type === 'station' || type === 'travel') {
      tone(65, 290, 0.45, 0.17, 'sawtooth');
      tone(550, 94, 0.26, 0.1, 'triangle', 0.18);
    }
    if (type === 'break') tone(110, 34, 0.18, 0.17, 'triangle');
    if (type === 'land') tone(93, 32, 0.22, Math.min(0.4, i.impact / 45), 'triangle');
    if (type === 'ore') {
      const hz = Mining.ores[i].pitch;
      tone(hz, hz * 1.4, 0.18);
      tone(hz * 2, hz * 2, 0.33, 0.08, 'sine', 0.09);
    }
    if (type === 'reward' || type === 'use' || type === 'won')
      [390, 523, 784].forEach((v, j) => tone(v, v, 0.35, 0.14, 'triangle', j * 0.085));
    if (type === 'radio') tone(940, 730, 0.11, 0.08);
  }
  function update(game) {
    if (!ctx) return;
    const t = ctx.currentTime,
      r = game?.rig,
      s = game?.s;
    hum.gain.setTargetAtTime(game?.s ? (s.vx ? 0.13 : 0.05) : 0, t, 0.06);
    const model = s?.vehicle ?? 0;
    const wave = ['triangle', 'sawtooth', 'sine'][model];
    if (hum.node.type !== wave) hum.node.type = wave;
    hum.node.frequency.setTargetAtTime(
      [54, 37, 29][model] +
        Math.abs(s?.vx || 0) * 6 +
        (r?.active ? 21 : r?.jet ? 32 : 0) +
        Math.sin(t * (16 + model * 5)) * (1 + model),
      t,
      0.055,
    );
    jet.gain.setTargetAtTime(r?.jet ? 0.064 : 0, t, 0.06);
    grind.gain.setTargetAtTime(r?.active ? 0.48 : 0, t, 0.04);
    filter.frequency.value = (Mining.ores[r?.tile]?.pitch || 120) + 60 + Math.sin(t * 77) * 38;
    if (game && music && t >= next) {
      const z = game.zone,
        root = Mining.regions[z][7],
        notes =
          z === 10 || z === 13
            ? [2, 1.875, 1.5, 2.5, 1.25, 1.875, 1, 1.5]
            : z === 5 || z === 12
              ? [1, 1.07, 1, 1.5, 1, 1.07, 2, 1.2]
              : [1, 1.5, 2, 1.2, 1.5, 1, 2.25, 1.5],
        f = root * notes[(beat + z) % 8];
      tone(f, f * 0.996, 2, music * 0.13, z === 10 || z === 13 ? 'sine' : 'triangle');
      if (z === 10) tone(320, 670, 0.19, 0.035, 'sine', 0.24);
      if (z === 11 && !(beat % 4)) tone(920, 900, 0.12, 0.04, 'triangle');
      if (z === 12 || z === 5) tone(74, 31, 0.4, 0.14, 'triangle');
      if (beat % 4 === 0) tone(root / 2, root / 2, 3.5, music * 0.27);
      if (beat % 3 === 0) tone(root * (z + 3), root * (z + 2), 0.68, music * 0.047);
      beat++;
      next = t + (z === 10 ? 0.95 : 0.86 - Mining.strata.indexOf(z) * 0.033);
    }
  }
  function set(v, m) {
    volume = v;
    music = m;
    if (out) out.gain.value = v;
  }
  return { start, cue, update, set };
})();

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
    // One-shot cues follow the physics edges, even when several ticks share a frame.
    if (type === 'ignition') tone(68, 220, 0.14, 0.15, 'sawtooth');
    if (type === 'break') {
      tone(110, 34, 0.18, 0.17, 'triangle');
      if (i.contact) {
        const hz = Mining.ores[i.contact.tile]?.pitch || 120;
        tone(hz, hz * 1.65, 0.09, 0.095, 'triangle');
      }
    }
    if (type === 'land') {
      const force = Math.min(1, (i.impact * (i.mass ?? 1)) / 22);
      tone(145 - 65 * force, 38, 0.09 + 0.2 * force, 0.04 + 0.32 * force, 'triangle');
      if (force > 0.55) tone(73, 26, 0.32, 0.25 * force, 'sine', 0.025);
      if (i.damage > 0) tone(530, 105, 0.16, Math.min(0.2, 0.1 + i.damage / 200), 'sawtooth');
    }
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
    const t = ctx.currentTime;
    if (!game) {
      for (const sound of [hum, jet, grind]) sound.gain.setTargetAtTime(0, t, 0.012);
      return;
    }
    const { s, rig: r } = game,
      model = s.vehicle,
      speed = Math.abs(s.vx),
      traction = r.grounded ? Math.min(1, speed / 4) : 0,
      surface = s.y === 0 ? 0.5 : Mining.ores[r.groundTile]?.hard || 1,
      drive = Math.min(1, Math.abs(r.ax || 0) * (r.mass || 1) / 80 + traction * surface * 0.35),
      load = r.contact ? Math.min(1, Math.sqrt(r.contact.hard) / 4) : 0;
    hum.gain.setTargetAtTime(0.05 + 0.1 * drive + 0.11 * load, t, 0.035);
    const wave = ['triangle', 'sawtooth', 'sine'][model];
    if (hum.node.type !== wave) hum.node.type = wave;
    hum.node.frequency.setTargetAtTime(
      [54, 37, 29][model] +
        speed * 6 + drive * 14 +
        (r.contact ? 31 - load * 22 : r.jet ? 32 : 0) +
        Math.sin(s.clock * (16 + model * 5)) * (1 + model + load * 4),
      t,
      0.055,
    );
    jet.gain.setTargetAtTime(r.jet ? 0.064 : 0, t, r.jet ? 0.012 : 0.055);
    grind.gain.setTargetAtTime(r.contact ? 0.32 + 0.32 * load : 0, t, 0.014);
    if (r.contact) {
      const hz = Mining.ores[r.contact.tile]?.pitch || 120;
      filter.frequency.value = hz + Math.sin(s.clock * (82 - 35 * load)) * 26;
    }
    if (music && t >= next) {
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

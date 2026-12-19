// Browser-local procedural engine, tyres, wind and short one-shot sounds.
window.TrialSound = (() => {
  const P = TrialPhysics;
  let ctx,
    master,
    osc,
    pulse,
    motor,
    noise,
    wind,
    rollers,
    spin,
    skid,
    scraping = false,
    nextScrape = 0,
    enabled = true;
  function gain(v, target) {
    const g = ctx.createGain();
    g.gain.value = v;
    g.connect(target);
    return g;
  }
  function init() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    if (!window.AudioContext) return;
    ctx = new AudioContext();
    master = gain(enabled ? 0.34 : 0, ctx.destination);
    motor = gain(0, master);
    const low = ctx.createBiquadFilter();
    low.frequency.value = 520;
    low.connect(motor);
    osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.connect(low);
    osc.start();
    pulse = ctx.createOscillator();
    pulse.type = 'triangle';
    pulse.connect(motor);
    pulse.start();
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    wind = hiss(430);
    rollers = [hiss(1100), hiss(1100)];
    spin = hiss(1250);
    skid = hiss(2850);
  }
  function hiss(freq) {
    const g = gain(0, master),
      filter = ctx.createBiquadFilter(),
      src = ctx.createBufferSource();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    src.buffer = noise;
    src.loop = true;
    src.connect(filter);
    filter.connect(g);
    src.start();
    return { g, filter };
  }
  function note(freq, duration, vol, delay = 0, end = freq) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime + delay,
      g = gain(vol, master),
      o = freq ? ctx.createOscillator() : ctx.createBufferSource();
    if (freq) {
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(end, t + duration);
    } else o.buffer = noise;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g);
    o.start(t);
    o.stop(t + duration);
  }
  function effect(id) {
    if (id === 'star') {
      [784, 988, 1318].forEach((hz, i) => note(hz, 0.22, 0.21, i * 0.073));
    } else if (id === 'finish') {
      for (let i = 0; i < 18; i++) note(418 + i * 35, 1.1, 0.036, i * 0.035, 590 + i * 48);
      note(0, 1.9, 0.24);
      [440, 554, 659, 880].forEach((f, i) => note(f, 0.7, 0.35, 0.19 * i));
    } else if (id === 'crash') {
      note(95, 0.48, 0.64, 0, 28);
      note(0, 0.33, 0.38);
      note(879, 0.21, 0.2, 0.12, 320);
    } else if (id === 'cp') {
      note(660, 0.13, 0.28);
      note(985, 0.23, 0.28, 0.09);
    } else if (id === 'start') {
      note(62, 0.56, 0.49, 0, 181);
      note(0, 0.1, 0.23);
    } else {
      note(197, 0.095, 0.34, 0, 63);
      note(0, 0.04, 0.13);
    }
  }
  // Copy peaks, not references to contacts overwritten by the next physics step.
  function createPeak() {
    return { wheels: [0, 1].map((axis) => ({ axis, impact: 0, type: '', tick: 0 })), quietUntil: 0 };
  }
  function clearPeak(peak, quietUntil = 0) {
    if (!peak) return;
    peak.quietUntil = quietUntil;
    for (const p of peak.wheels) {
      p.impact = p.tick = 0;
      p.type = '';
    }
  }
  function collect(peak, s) {
    if (s.wreck || s.ticks < peak.quietUntil) return;
    for (const p of peak.wheels) {
      const c = s.wheels[p.axis].contact;
      // Archived V1 has one aggregate impact and no individual contact samples.
      const impact = c ? c.impact : p.axis ? 0 : s.impact;
      if (impact > 2.2 && impact > p.impact) {
        p.impact = impact;
        p.type = c ? c.type : s.surface;
        p.tick = s.ticks;
      }
    }
  }
  function strike(p, vol, delay) {
    const v = Math.min(1.1, p.impact / 8 + 0.22) * vol,
      material = P.material(p.type);
    note(p.axis ? 142 : 114, 0.19, v * 0.4, delay, 44);
    note(0, 0.12, v * 0.25, delay);
    if (material === 'metal') note(1640, 0.18, v * 0.14, delay, 930);
    if (material === 'wood') note(430, 0.095, v * 0.22, delay, 205);
    if (material === 'ice') note(2860, 0.09, v * 0.08, delay, 1510);
    if (p.type === 'r') for (let i = 0; i < 4; i++) note(0, 0.052, v * 0.128, delay + i * 0.036);
  }
  function landing(peak, s, vol) {
    const [rear, front] = peak.wheels;
    const first = rear.impact >= front.impact ? rear : front,
      second = first === rear ? front : rear;
    if (!first.impact) return;
    // Give the other axle up to 25 ms across a frame boundary. A light
    // touchdown must not suppress a harder blow during the old 140 ms lockout.
    if (!second.impact && !s.finished && s.ticks - first.tick < 6) return;
    strike(first, vol, 0);
    if (second.impact && Math.abs(first.tick - second.tick) <= 6) strike(second, vol * 0.52, 0.04);
    clearPeak(peak, s.ticks + 34);
  }
  const tones = { ice: 3400, wood: 660, metal: 2500, rubber: 310, gravel: 1100 };
  function update(s, vol = 1, peak) {
    if (!ctx) return clearPeak(peak);
    const t = ctx.currentTime,
      run = s && !s.wreck && enabled;
    const target = (param, v) => param.setTargetAtTime(v, t, 0.047);
    target(motor.gain, run ? (0.11 + 0.18 * s.gas) * vol : 0);
    target(wind.g.gain, run ? Math.abs(s.vx) * 0.012 * vol : 0);
    let drive = 0, slide = 0, metal = false;
    const load = run && Math.max(1000, s.wheels[0].load + s.wheels[1].load);
    for (let i = 0; i < rollers.length; i++) {
      const w = run && s.wheels[i], c = w?.contact;
      let roll = 0;
      if (w && (c ? c.loaded : w.down)) {
        const material = P.material(c ? c.type : s.surface),
          weight = w.load / load;
        roll = Math.min(0.15, Math.abs(w.spin) * P.R * 0.006) * weight;
        target(rollers[i].filter.frequency, tones[material]);
        if (c) {
          const volume = Math.min(0.21, Math.max(0, Math.abs(c.slip) - 0.6) * 0.022) * Math.sqrt(weight);
          if (c.powered && c.slip > 0) drive = volume;
          if (c.braking && c.slip < 0) slide = Math.max(slide, volume);
          if (material === 'metal' && P.spray(s, i)) metal = true;
        }
      }
      target(rollers[i].g.gain, roll * vol);
    }
    target(spin.g.gain, drive * vol);
    target(skid.g.gain, slide * vol);
    if (metal && !scraping && t >= nextScrape) {
      note(1960, 0.085, 0.095 * vol, 0, 1250);
      nextScrape = t + 0.19;
    }
    scraping = metal;
    if (!run) return clearPeak(peak);
    const rpm = 38 + Math.abs(s.wheels[0].spin) * 1.7 + s.gas * (s.ground ? 37 : 62) + Math.sin(t * 31) * 2;
    target(osc.frequency, rpm);
    target(pulse.frequency, rpm * 0.501);
    if (peak) landing(peak, s, vol);
  }
  return {
    init,
    effect,
    createPeak,
    clearPeak,
    collect,
    update,
    set(v) {
      enabled = v;
      if (master) master.gain.value = v ? 0.34 : 0;
    },
  };
})();

// Browser-local procedural engine, tyres, wind and short one-shot sounds.
window.TrialSound = (() => {
  let ctx,
    master,
    osc,
    pulse,
    motor,
    noise,
    wind,
    rubber,
    enabled = true,
    hit = 0;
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
    rubber = hiss(1500);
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
  function update(s, vol = 1, impact = s?.impact, surface = s?.surface) {
    if (!ctx) return;
    const t = ctx.currentTime,
      run = s && !s.wreck && enabled;
    const target = (param, v) => param.setTargetAtTime(v, t, 0.047);
    target(motor.gain, run ? (0.11 + 0.18 * s.gas) * vol : 0);
    target(wind.g.gain, run ? Math.abs(s.vx) * 0.012 * vol : 0);
    target(
      rubber.g.gain,
      run && s.ground
        ? Math.min(0.23, 0.006 * Math.abs(s.vx) + (s.surface === 'i' ? 0.025 : 0.009) * s.slip) * vol
        : 0
    );
    if (!run) return;
    const rpm = 38 + Math.abs(s.wheels[0].spin) * 1.7 + s.gas * (s.ground ? 37 : 62) + Math.sin(t * 31) * 2;
    target(osc.frequency, rpm);
    target(pulse.frequency, rpm * 0.501);
    target(
      rubber.filter.frequency,
      { r: 1730, n: 2300, w: 660, s: 2500, i: 3400, t: 310 }[s.surface] || 1100
    );
    if (impact > 2.2 && t > hit + 0.14) {
      hit = t;
      note(114, 0.19, 0.4, 0, 44);
      note(0, 0.12, 0.25);
      if (surface === 'r') for (let i = 0; i < 4; i++) note(0, 0.052, 0.128, i * 0.036);
      if ('spvlndmaqu'.includes(surface)) note(1640, 0.23, 0.14, 0, 930);
    }
  }
  return {
    init,
    effect,
    update,
    set(v) {
      enabled = v;
      if (master) master.gain.value = v ? 0.34 : 0;
    },
  };
})();

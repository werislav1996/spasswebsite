/* Web Audio score and foley. The context is opened only by a user gesture. */
const Sound = (() => {
  let ctx,
    master,
    noise,
    on = true;
  const voices = new Set();
  function reset() {
    for (const src of voices) src.stop();
    voices.clear();
  }
  const tunes = [
    [523, 659, 784, 1046],
    [392, 494, 587, 740],
    [440, 554, 659, 831],
    [329, 494, 587, 659],
    [587, 880, 740, 1175],
    [196, 233, 294, 349],
    [659, 494, 740, 880],
    [330, 415, 622, 830],
    [784, 988, 1175, 1568],
  ];
  function enable(value) {
    on = value;
    if (!ctx && on && window.AudioContext) {
      try {
        ctx = new AudioContext();
        master = ctx.createGain();
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      } catch {
        ctx = null;
        return;
      }
    }
    if (!ctx) return;
    if (on && ctx.state === 'suspended') ctx.resume().catch(() => {});
    master.gain.value = on ? 0.43 : 0;
  }
  function tone(freq, to, duration, volume = 0.2, type = 'sine', start = 0) {
    const t = ctx.currentTime + start,
      amp = ctx.createGain();
    amp.connect(master);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.exponentialRampToValueAtTime(volume, t + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    let src, pitch;
    if (type === 'wind') {
      src = ctx.createBufferSource();
      src.buffer = noise;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.6;
      pitch = filter.frequency;
      src.connect(filter);
      filter.connect(amp);
    } else {
      src = ctx.createOscillator();
      src.type = type;
      pitch = src.frequency;
      src.connect(amp);
    }
    pitch.setValueAtTime(freq, t);
    pitch.exponentialRampToValueAtTime(to, t + duration);
    voices.add(src);
    src.onended = () => voices.delete(src);
    src.start(t);
    src.stop(t + duration + 0.01);
  }
  function play(event, world = -1) {
    if (!ctx || !on) return;
    const notes = tunes[world + 1];
    switch (event) {
      case 'flap':
        tone(1550, 270, 0.16, 0.44, 'wind');
        tone(255, 470, 0.108, 0.13, 'triangle');
        break;
      case 'feather':
        tone(3500, 7900, 0.27, 0.12, 'wind');
        tone(1230, 876, 0.23, 0.048);
        break;
      case 'near':
      case 'point':
        if (event === 'near') tone(3300, 750, 0.19, 0.39, 'wind');
        tone(notes[1], notes[1], 0.14);
        tone(notes[3], notes[3], 0.33, 0.21, 'sine', 0.075);
        break;
      case 'record':
      case 'won':
        notes.forEach((n, i) => tone(n, n * 1.005, 0.45, 0.23, 'triangle', i * 0.085));
        break;
      case 'crash':
        tone(620, 81, 0.59, 0.28, 'triangle');
        tone(4500, 380, 0.39, 0.4, 'wind');
        break;
      case 'save':
        tone(490, 92, 0.11, 0.33);
        tone(2600, 530, 0.16, 0.38, 'wind');
        break;
      case 'land':
        tone(180, 44, 0.25, 0.6);
        tone(870, 200, 0.3, 0.61, 'wind');
        tone(360, 165, 0.22, 0.15, 'triangle', 0.12);
        break;
      case 'purr':
        for (let i = 0; i < 19; i++) tone(79 + 5 * Math.sin(i / 5), 48, 0.09, 0.26, 'triangle', i * 0.044);
        break;
      case 'meow':
        tone(470, 747, 0.21, 0.18, 'triangle');
        tone(737, 372, 0.39, 0.19, 'triangle', 0.108);
        tone(1370, 930, 0.4, 0.04, 'sine', 0.12);
        break;
      case 'item':
        tone(400, 900, 0.28);
        tone(815, 1440, 0.38, 0.14, 'triangle', 0.12);
        break;
      case 'bolt':
        tone(178, 58, 0.82, 0.73, 'wind');
        tone(98, 39, 0.94, 0.23);
        break;
      case 'world':
        // Doorbell, saucepan, city horn, cowbell, thunder, boarding call,
        // orbiting radio and music box each have their own timbre and rhythm.
        if (world === 4) play('bolt');
        else if (world === 2 || world === 5) {
          for (const i of [0, 1])
            tone(notes[i], notes[i], 0.5, 0.12, world === 2 ? 'triangle' : 'sine', i * 0.22);
        } else if (world === 3 || world === 1) {
          for (const j of [1, 1.48, 2.67]) tone(notes[0] * j, notes[0] * j * 0.99, 0.68, 0.1 / j, 'sine');
        } else if (world === 6) tone(330, 1640, 0.63, 0.085);
        else notes.forEach((n, i) => tone(n, n, 0.54, 0.09, 'sine', i * 0.12));
        break;
      default:
        tone(448, 580, 0.12, 0.13, 'triangle');
    }
  }
  return { enable, play, reset };
})();

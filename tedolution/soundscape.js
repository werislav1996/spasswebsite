import { sections } from './orchestra-index.js';
import { weapons } from './combat/arsenal.js';

const fundamentals = {
  horn: 146.5,
  cello: 146.65,
  organ: 130.81,
  strings: 293.5,
  violins: 293.5,
  viola: 293.5,
  pulse: 220,
  brass: 116.54,
  timpani: 90,
  roll: 128,
};
const seats = {
  horn: 0.29,
  cello: 0.43,
  organ: 0,
  viola: 0.08,
  violins: -0.55,
  pulse: 0.4,
  brass: 0.6,
  timpani: -0.18,
  crash: -0.52,
  snare: -0.25,
  bass: 0,
  roll: -0.14,
};

export function orchestra(ac, dest) {
  const samples = new Map();
  fetch(new URL('./orchestra.bin', import.meta.url))
    .then((r) => r.arrayBuffer())
    .then((buf) =>
      Promise.all(
        Object.entries(sections).map(async ([id, [at, bytes]]) => {
          samples.set(id, await ac.decodeAudioData(buf.slice(at, at + bytes)));
        })
      )
    )
    .catch(() => {}); // The synth score remains playable on browsers without an MP3 decoder.
  function note(id, freq, t, duration, level, attack = 0.018) {
    const sample = samples.get(id);
    if (!sample) return;
    const source = ac.createBufferSource(),
      env = ac.createGain(),
      pan = ac.createStereoPanner();
    source.buffer = sample;
    source.playbackRate.value = freq ? freq / fundamentals[id] : 1;
    const end = t + Math.min(duration, (sample.duration - 0.065) / source.playbackRate.value);
    if (end <= t + attack) return;
    pan.pan.value = seats[id];
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(level, t + attack);
    env.gain.setValueAtTime(level, Math.max(t + attack, end - Math.min(0.32, duration * 0.4)));
    env.gain.linearRampToValueAtTime(0.0001, end);
    source.connect(env).connect(pan).connect(dest);
    source.start(t, 0.038);
    source.stop(end + 0.008);
    source.onended = () => {
      source.disconnect();
      env.disconnect();
      pan.disconnect();
    };
  }
  return {
    get count() {
      return samples.size;
    },
    bar(key, beat, start, h, base, notes, intensity) {
      const n = beat % 32,
        variation = (beat >> 5) % 3,
        major = key === 'victory',
        quiet = key === 'hangar' || key === 'defeat';
      const octave = base * 4,
        line = 146.83 * 2 ** (notes[n >> 2] / 12),
        third = major ? 4 : 3;
      const theatre = key === 'malachor' || key === 'church' || key === 'dome';
      if (!(n % 8)) {
        note('cello', octave, start, 9 * h, 0.23, 0.13);
        note(
          'viola',
          octave * (variation === 1 ? 2 : 1.4983),
          start + 0.025,
          8.6 * h,
          0.105 + intensity * 0.09,
          0.19
        );
        if (theatre || quiet || major) note('organ', octave, start, 9.1 * h, 0.18, 0.13);
        if (!quiet && (intensity > 0.2 || major)) {
          note('timpani', base * 2, start, 3 * h, 0.31);
          note('bass', 0, start, 4 * h, 0.4);
          if (!n) note('crash', 0, start, 6 * h, major ? 0.22 : 0.113);
        }
      }
      if (!(n % 4)) {
        const legato = quiet || variation === 2;
        note('violins', line * 2, start, 4.6 * h, legato ? 0.18 : 0.143, 0.083);
        if (major || intensity > 0.2 || variation === 1) {
          note('horn', line, start + 0.02, 4.35 * h, 0.225, 0.07);
          if (n === 12 || n === 28) note('horn', octave * 2 ** (third / 12), start + 0.07, 4 * h, 0.115);
        }
      }
      if (intensity > 0.2 || major) {
        const step = (n + variation) % 8;
        if ([0, 2, 3, 5, 6].includes(step)) {
          note(
            'pulse',
            octave * 2 ** ([7, 0, 12, 7, 0, third, 0, 7][step] / 12),
            start,
            h * 1.45,
            0.24,
            0.005
          );
        }
        if (n % 8 === 4 || (intensity > 0.9 && n % 8 === 7))
          note('brass', base * 3, start, h * 1.5, 0.24, 0.004);
        if (n % 8 === 4 || n % 8 === 6 || n === 31) note('snare', 0, start, 0.62, 0.146, 0.004);
        if (n === 24) note('roll', base * 4, start, 8 * h, 0.136, 0.25);
      }
    },
  };
}

// The chassis responds continuously to load and direction; the rotor coasts
// independently of a fired shot. All loops feed the same effects volume.
export function mechanism(ac, bus, noise) {
  function motor(kind, hz) {
    const mix = ac.createGain();
    mix.gain.value = 0;
    mix.connect(bus);
    let source, pitch;
    if (kind === 'air') {
      source = ac.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const valve = ac.createBiquadFilter();
      valve.type = 'bandpass';
      valve.Q.value = 4.5;
      pitch = valve.frequency;
      source.connect(valve).connect(mix);
    } else {
      source = ac.createOscillator();
      source.type = kind;
      pitch = source.frequency;
      source.connect(mix);
    }
    pitch.value = hz;
    source.start();
    return (frequency, value, lag = 0.07) => {
      const t = ac.currentTime;
      pitch.setTargetAtTime(frequency, t, lag);
      mix.gain.setTargetAtTime(value, t, lag);
    };
  }
  const turbine = motor('sine', 44),
    servo = motor('triangle', 128),
    oil = motor('air', 750),
    motorA = motor('sawtooth', 48),
    motorB = motor('triangle', 144),
    coil = motor('sine', 220);
  let turning = 0,
    spin = 0,
    prev = null,
    lastTime = null;
  return (p) => {
    const t = ac.currentTime;
    const dt = Math.min(0.1, Math.max(0, t - (lastTime ?? t)));
    lastTime = t;
    if (p?.dead) p = null;
    if (prev !== p) {
      turning = spin = 0;
      prev = p;
    }
    const load = Math.min(1, (p?.speed || 0) / 7),
      twist = Math.min(1, Math.abs(p?.turn || 0) / 4);
    const exertion = p?.melee ? Math.sin(p.melee * Math.PI) : p?.dodge ? 0.8 : 0;
    const pressure = load * 0.69 + twist * 0.17 + exertion * 0.66;
    turbine(43 + load * 21 + Math.sin(t * 0.66), p ? 0.035 + 0.028 * load : 0, 0.13);
    servo(131 + 112 * pressure + Math.cos((p?.stride || 0) * 4.2) * 36, 0.021 * pressure + 0.009 * twist);
    oil(690 + pressure * 920, 0.041 * pressure + 0.048 * Math.max(0, twist - turning));
    const target = p?.weapon === 6 ? p.spin || 0 : p?.blade === 12 && p.melee ? 0.98 : 0;
    spin += (1 - Math.exp(-dt * (target > spin ? 16 : 6.9))) * (target - spin);
    motorA(31 + spin * 72, 0.028 * spin, 0.09);
    motorB(94 + spin * 249, 0.038 * spin, 0.085);
    const charge = p?.charge || 0;
    coil(157 + charge * 594, charge * 0.061);
    turning = twist;
  };
}

export function weaponSound(e, w, tone, hiss, brass) {
  const q = weapons[w],
    type = e.type;
  if (type === 'reload') {
    const t = q?.reload || 1.65;
    const r = [750, 493, 1210, 800, 355, 269, 544, 1390, 360, 840, 1240, 900][w] || 620;
    const clack = (delay, scale) => {
      tone(r * scale, r * 0.16, 0.098, 0.12, 'triangle', delay);
      hiss(4300, r * 0.5, 0.094, 0.22, delay);
    };
    clack(0, 1);
    clack(0.24 * t, 0.72);
    if ([4, 5, 8].includes(w)) hiss(2200, 180, 0.48 * t, 0.22, 0.26 * t);
    if ([1, 6].includes(w)) for (let j = 0; j < 6; j++) clack((0.28 + j * 0.057) * t, 0.52 + j * 0.062);
    if ([7, 9].includes(w)) tone(r * 0.2, r * 0.84, 0.55 * t, 0.064, 'sine', t * 0.31);
    clack(0.69 * t, 1.25);
    clack(0.91 * t, 1.8);
    return;
  }
  if (type === 'melee' || type === 'finisher' || type === 'contact') {
    const k = Math.max(0, Math.min(5, w - 12));
    const freq = [155, 66, 89, 410, 121, 220][k];
    // No fixed contact delay. A miss produces only air and tool noise.
    if (type !== 'contact') {
      const duration =
        type === 'finisher'
          ? 0.48
          : Math.max(
              0.096,
              (q?.combo?.[e.combo || 0]?.duration || 0.4) * (q?.combo?.[e.combo || 0]?.contact || 0.46)
            );
      hiss(239, [3650, 973, 1850, 5460, 2210, 1290][k], duration, 0.28);
      tone(
        freq,
        k === 0 ? 386 : freq * 0.56,
        duration,
        0.115,
        k === 0 ? 'sawtooth' : k === 3 ? 'sine' : brass
      );
      return;
    }
    const strong = e.combo === 2 || e.finisher >= 0;
    tone(freq * 1.79, k === 1 ? 23 : 37, k === 1 ? 0.63 : 0.31, strong ? 0.48 : 0.34);
    switch (k) {
      case 0:
        for (let i = 0; i < 4; i++) hiss(2810, 207, 0.082, 0.26, 0.041 * i);
        break;
      case 1:
        hiss(1260, 49, 0.64, 0.57);
        tone(431, 384, 0.85, 0.108, 'triangle', 0.029);
        tone(89, 31, 0.49, 0.31, brass, 0.064);
        break;
      case 2:
        hiss(970, 57, 0.39, 0.49);
        tone(243, 770, 0.17, 0.15, 'triangle', 0.039);
        break;
      case 3:
        tone(1610, 748, 0.54, 0.124, 'sine');
        hiss(4700, 136, 0.21, 0.37);
        break;
      case 4:
        tone(753, 211, 0.61, 0.119, 'triangle');
        hiss(2530, 92, 0.38, 0.4);
        break;
      case 5:
        for (const f of [390, 556, 888]) tone(f, f * 0.94, 0.31, 0.087, 'sine', 0.01);
        break;
    }
    return;
  }
  const power = e.charge || 0;
  const mechanical = (body, tail, metal) => {
    tone(body * 1.92, body * 0.42, tail, 0.395, brass);
    hiss(3100, body, tail * 0.78, 0.49);
    tone(metal, metal * 0.31, 0.065, 0.142, 'triangle', 0.034);
    hiss(920, 130, 0.081, 0.25, tail * 0.45);
  };
  switch (w) {
    case 0:
      mechanical(73, 0.34, 910);
      hiss(5260, 1490, 0.056, 0.35);
      tone(624, 197, 0.076, 0.159, 'triangle', 0.126);
      hiss(3300, 479, 0.055, 0.195, 0.127);
      tone(112, 33, 0.57, 0.35, 'sine', 0.028);
      break;
    case 1:
      mechanical(61, 0.25, 530);
      hiss(2300, 400, 0.061, 0.32, 0.076);
      break;
    case 2:
      mechanical(136, 0.17, 1980);
      tone(416, 151, 0.18, 0.105, 'sine', 0.044);
      break;
    case 3:
      tone(980 + power * 410, 72, 0.52, 0.26, 'sawtooth');
      tone(141, 44, 0.55, 0.42);
      hiss(4800, 185, 0.67, 0.42, 0.05);
      break;
    case 4:
      hiss(340, 31, 0.82, 0.88);
      tone(89, 22, 0.64, 0.56);
      tone(493, 310, 0.26, 0.11, 'triangle');
      break;
    case 5:
      hiss(1530, 242, 0.37, 0.61);
      tone(91, 43, 0.24, 0.19, 'triangle');
      break;
    case 6:
      mechanical(62, 0.127, 630);
      hiss(4270, 342, 0.045, 0.16, 0.044);
      tone((e.shotSerial || 0) % 2 ? 844 : 711, 319, 0.047, 0.113, 'triangle', 0.04);
      tone(185, 71, 0.09, 0.17, 'sawtooth');
      break;
    case 7:
      tone(3980, 121, 0.19, 0.18, 'sawtooth');
      mechanical(81, 0.68, 1980);
      tone(2320, 2317, 1.1, 0.061, 'sine', 0.04);
      break;
    case 8:
      tone(137, 37, 0.37, 0.5);
      hiss(1700, 130, 0.21, 0.51);
      tone(437, 185, 0.17, 0.17, 'triangle', 0.18);
      break;
    case 9:
      for (let j = 0; j < 4; j++) {
        tone(780 + j * 330, 86, 0.095, 0.13, 'sawtooth', 0.035 * j);
        hiss(5900, 930, 0.09, 0.28, 0.042 * j);
      }
      break;
    case 10:
      mechanical(111, 0.26, 1340);
      hiss(2630, 490, 0.14, 0.22, 0.13);
      break;
    case 11:
      tone(1072 + 440 * power, 143, 0.32, 0.29, 'triangle');
      tone(208, 82, 0.23, 0.24);
      hiss(5500, 1090, 0.21, 0.27);
      break;
    default:
      mechanical(79, 0.27, 410);
  }
}

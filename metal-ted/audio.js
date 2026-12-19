/* METAL TED · Operation Nassfutter
 * SUCHANKER: METAL_AUDIO / NASSFUTTER_KLANGBANK / ANKUNFTSKLAENGE_V3 / DAUERFLAMME_V3 / WELTATMOSPHAERE_V4 / ORIGINAL_ARCADE_MUSIK
 * All musical phrases and sound samples are generated here. No external audio assets.
 */
(function (root) {
  'use strict';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const finite = (n, d = 0) => (Number.isFinite(n) ? n : d);
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
  const TAU = Math.PI * 2;
  const THEMES = {
    burgerhof: {
      name: 'Anlieferung unter Beschuss',
      bpm: 146,
      bossBpm: 166,
      roots: [38, 38, 43, 45, 34, 41, 38, 45],
      thirds: [3, 3, 3, 4, 4, 4, 3, 4],
      melody: [
        0,
        null,
        0,
        3,
        7,
        null,
        10,
        7,
        3,
        null,
        0,
        null,
        7,
        5,
        3,
        null,
        0,
        null,
        7,
        10,
        12,
        null,
        10,
        7,
        5,
        3,
        null,
        5,
        7,
        null,
        3,
        2,
      ],
      brass: 1700,
    },
    abriss: {
      name: 'Verladung mit Nachdruck',
      bpm: 158,
      bossBpm: 176,
      roots: [40, 36, 40, 43, 45, 41, 38, 35],
      thirds: [3, 4, 3, 4, 3, 4, 4, 4],
      melody: [
        0,
        7,
        null,
        10,
        12,
        null,
        7,
        5,
        3,
        null,
        5,
        7,
        10,
        7,
        null,
        3,
        0,
        null,
        3,
        7,
        12,
        10,
        null,
        7,
        5,
        null,
        2,
        5,
        7,
        3,
        2,
        null,
      ],
      brass: 2300,
    },
    chefetage: {
      name: 'Die Nassfutterzentrale',
      bpm: 138,
      bossBpm: 162,
      roots: [36, 31, 32, 34, 36, 39, 32, 31],
      thirds: [3, 4, 4, 4, 3, 4, 4, 4],
      melody: [
        0,
        null,
        null,
        7,
        8,
        null,
        7,
        null,
        3,
        null,
        2,
        3,
        7,
        null,
        5,
        null,
        0,
        null,
        3,
        null,
        7,
        8,
        null,
        10,
        12,
        null,
        10,
        7,
        5,
        3,
        2,
        null,
      ],
      brass: 1250,
    },
  };
  for (const [id, name, bpm, roots, phrase, brass, wave] of [
    [
      'express',
      'Nachtfahrplan',
      166,
      [33, 36, 40, 35, 33, 36, 38, 32],
      [0, 3, 7, null, 10, 7, 3, 2, 0, null, 3, 7, 12, 10, 7, null],
      1980,
      'square',
    ],
    [
      'frost',
      'Fisch auf Eis',
      122,
      [41, 38, 34, 36, 41, 45, 43, 36],
      [12, null, 7, 5, null, 3, 5, null, 10, 7, null, 3, 2, null, 0, null],
      1420,
      'sine',
    ],
    [
      'hafen',
      'Acht Glasen',
      149,
      [31, 38, 36, 34, 31, 34, 41, 38],
      [0, null, 0, 7, 5, null, 3, 2, 0, null, 7, 10, 12, null, 7, 5],
      1720,
      'triangle',
    ],
    [
      'finale',
      'Kernschmelze',
      173,
      [32, 32, 33, 39, 32, 35, 37, 31],
      [0, 0, 7, 0, 1, 0, 10, 7, 0, 3, 7, 12, 13, null, 12, 7],
      2560,
      'sawtooth',
    ],
  ])
    THEMES[id] = {
      name,
      bpm,
      bossBpm: bpm + 18,
      roots,
      thirds: [3, 3, 4, 3, 3, 4, 4, 3],
      melody: [...phrase, ...phrase.map((n) => (n === null ? null : n + 5))],
      brass,
      wave,
    };
  const WEAPON_NAMES = {
    pistol: 'Dienstpistole',
    mg: 'Kaffee M G',
    shotgun: 'Pommes Schrotflinte',
    rocket: 'Thunfisch Raketen',
    flame: 'Chili Flammenwerfer',
    paper: 'Aktenvernichter',
  };
  const BOSS_LINES = {
    martin: 'Finger weg von meinem Vorrat!',
    diana: 'Hier wird nichts verladen!',
    lara: 'Ted! Das Nassfutter bleibt hier!',
  };
  const AMBIENCE = {
    express: { sample: 'rail', level: 0.074, cutoff: 970 },
    frost: { sample: 'wind', level: 0.065, cutoff: 1650 },
    hafen: { sample: 'surf', level: 0.081, cutoff: 1350 },
    finale: { sample: 'reactor', level: 0.072, cutoff: 810 },
    burgerhof: { sample: 'ambienceStreet', level: 0.075, cutoff: 1100 },
    abriss: { sample: 'ambienceConstruction', level: 0.061, cutoff: 950 },
    chefetage: { sample: 'ambienceConveyor', level: 0.069, cutoff: 1250 },
  };

  // NASSFUTTER_KLANGBANK — reusable PCM, deterministic noise, zero-valued sample edges.
  // Synthesis runs once after the start gesture; gameplay only schedules buffer sources.
  function synthesize(rate = 22050) {
    rate = Math.round(clamp(finite(rate, 22050), 8000, 96000));
    let seed = 0x6d746564;
    const random = () => {
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      return ((seed >>> 0) / 4294967296) * 2 - 1;
    };
    const bank = Object.create(null);
    function sample(name, duration, make, level = 0.76) {
      const length = Math.max(16, Math.ceil(duration * rate)),
        a = new Float32Array(length);
      let low = 0,
        bass = 0,
        phase = 0,
        peak = 0;
      const state = {
        get phase() {
          return phase;
        },
        set phase(v) {
          phase = v;
        },
      };
      for (let i = 0; i < length; i++) {
        const t = i / rate,
          n = random();
        low += (n - low) * 0.24;
        bass += (n - bass) * 0.035;
        const edge = Math.min(1, i / Math.max(2, rate * 0.0015), (length - 1 - i) / Math.max(2, rate * 0.012));
        const value = make(t, n, low, bass, state) * edge;
        a[i] = Number.isFinite(value) ? value : 0;
        peak = Math.max(peak, Math.abs(a[i]));
      }
      if (peak > 0) for (let i = 0; i < length; i++) a[i] *= level / peak;
      a[0] = 0;
      a[length - 1] = 0;
      bank[name] = a;
    }
    const pulse = (t, f, drop, rateDrop) => Math.sin(TAU * (f * t + (drop * (1 - Math.exp(-rateDrop * t))) / rateDrop));
    const click = (t, at, spread) => (t < at ? 0 : Math.exp(-(t - at) / spread));
    sample(
      'pistol',
      0.19,
      (t, n, l, b) =>
        (n - l) * Math.exp(-t * 115) * 0.95 +
        l * Math.exp(-t * 43) * 0.45 +
        pulse(t, 116, 310, 55) * Math.exp(-t * 39) * 0.65 +
        n * click(t, 0.055, 0.008) * 0.18
    );
    sample(
      'mg',
      0.13,
      (t, n, l) =>
        n * Math.exp(-t * 130) * 0.75 +
        pulse(t, 92, 170, 65) * Math.exp(-t * 51) * 0.55 +
        l * click(t, 0.031, 0.012) * 0.84 +
        Math.sin(TAU * 1280 * t) * click(t, 0.043, 0.006) * 0.14,
      0.69
    );
    sample(
      'shotgun',
      0.47,
      (t, n, l, b) =>
        (n * 0.58 + l * 1.45 + b * 1.15) * Math.exp(-t * 24) +
        pulse(t, 48, 150, 30) * Math.exp(-t * 12) * 1.1 +
        l * click(t, 0.073, 0.06) * 0.4
    );
    sample(
      'pump',
      0.25,
      (t, n, l, b) =>
        (l * 1.2 + n * 0.22) * click(t, 0.005, 0.027) +
        (n - l) * click(t, 0.115, 0.016) * 0.65 +
        Math.sin(TAU * 690 * t) * click(t, 0.139, 0.019) * 0.25 +
        b * click(t, 0.13, 0.035),
      0.46
    );
    sample(
      'rocket',
      0.47,
      (t, n, l, b) =>
        pulse(t, 58, 190, 36) * Math.exp(-t * 22) * 0.8 +
        n * Math.exp(-t * 80) * 0.6 +
        (l * 1.2 + b * 2.1) * Math.exp(-t * 7) * Math.min(1, t * 90) +
        Math.sin(TAU * (210 * t + 380 * t * t)) * Math.exp(-t * 11) * 0.18
    );
    sample(
      'flame',
      0.23,
      (t, n, l, b) =>
        (l * 1.5 + b * 2.3 + n * 0.2) * Math.sin(Math.PI * Math.min(1, t / 0.23)) * (0.78 + 0.22 * Math.sin(t * 260)),
      0.59
    );
    sample(
      'flameIgnite',
      0.2,
      (t, n, l, b) =>
        (n - l) * Math.exp(-t * 120) * 0.35 + (l * 1.6 + b * 2.2) * Math.sin((Math.PI * t) / 0.2) * Math.exp(-t * 8),
      0.48
    );
    sample(
      'paper',
      0.24,
      (t, n, l) =>
        (n - l) * Math.exp(-t * 30) * (0.35 + 0.25 * Math.sin(TAU * 64 * t) ** 2) +
        Math.sin(TAU * (640 * t + 1100 * t * t)) * Math.exp(-t * 28) * 0.23 +
        Math.sin(TAU * 185 * t) * (0.55 + 0.45 * Math.abs(Math.sin(TAU * 57 * t))) * Math.exp(-t * 16) * 0.33 +
        Math.sin(TAU * 1220 * t) * click(t, 0.035, 0.019) * 0.16,
      0.65
    );
    sample(
      'cannon',
      0.7,
      (t, n, l, b) =>
        pulse(t, 37, 140, 18) * Math.exp(-t * 8) +
        l * Math.exp(-t * 12) * 1.2 +
        n * Math.exp(-t * 65) +
        b * click(t, 0.09, 0.15) * 1.6
    );
    sample(
      'grenade',
      0.25,
      (t, n, l) =>
        n * Math.exp(-t * 75) * 0.4 +
        Math.sin(TAU * 815 * t) * Math.exp(-t * 22) * 0.28 +
        Math.sin(TAU * 1934 * t) * Math.exp(-t * 36) * 0.17 +
        l * click(t, 0.075, 0.035),
      0.6
    );
    sample(
      'explosion',
      0.88,
      (t, n, l, b) =>
        pulse(t, 31, 130, 17) * Math.exp(-t * 7) * 0.8 +
        (l * 1.8 + b * 2) * Math.exp(-t * 6.6) +
        n * Math.exp(-t * 72) +
        l * click(t, 0.23, 0.13) * 0.26
    );
    sample(
      'bossExplosion',
      1.5,
      (t, n, l, b) =>
        pulse(t, 28, 90, 12) * Math.exp(-t * 4.5) +
        (l * 2 + b * 3) * Math.exp(-t * 4.0) +
        n * Math.exp(-t * 80) +
        l * click(t, 0.24, 0.15) * 1.2 +
        b * click(t, 0.53, 0.25) * 2.2
    );
    sample(
      'flesh',
      0.13,
      (t, n, l, b) => (l * 0.9 + b * 2.6) * Math.exp(-t * 42) + pulse(t, 78, 100, 70) * Math.exp(-t * 45) * 0.4,
      0.59
    );
    sample(
      'metal',
      0.23,
      (t, n, l) =>
        n * Math.exp(-t * 90) * 0.35 +
        Math.sin(TAU * 734 * t) * Math.exp(-t * 21) * 0.32 +
        Math.sin(TAU * 1746 * t) * Math.exp(-t * 37) * 0.17 +
        l * Math.exp(-t * 55),
      0.61
    );
    sample(
      'armor',
      0.23,
      (t, n, l, b) =>
        (l * 0.9 + b * 1.8) * Math.exp(-t * 36) +
        Math.sin(TAU * 234 * t) * Math.exp(-t * 23) * 0.5 +
        Math.sin(TAU * 901 * t) * Math.exp(-t * 39) * 0.22 +
        n * Math.exp(-t * 150) * 0.25,
      0.62
    );
    sample(
      'weakpoint',
      0.32,
      (t, n, l, b) =>
        (n - l) * Math.exp(-t * 95) * 0.8 +
        pulse(t, 98, 240, 40) * Math.exp(-t * 26) * 0.65 +
        Math.sin(TAU * 1120 * t) * Math.exp(-t * 16) * 0.25 +
        Math.sin(TAU * 1680 * t) * Math.exp(-t * 20) * 0.19,
      0.66
    );
    sample(
      'shield',
      0.35,
      (t, n) =>
        n * Math.exp(-t * 100) * 0.3 +
        Math.sin(TAU * 267 * t) * Math.exp(-t * 12) * 0.5 +
        Math.sin(TAU * 641 * t) * Math.exp(-t * 18) * 0.24 +
        Math.sin(TAU * 1394 * t) * Math.exp(-t * 28) * 0.1
    );
    sample(
      'wood',
      0.27,
      (t, n, l, b) =>
        l * Math.exp(-t * 39) +
        b * Math.exp(-t * 23) * 1.9 +
        n * click(t, 0.037, 0.013) * 0.32 +
        l * click(t, 0.08, 0.026) * 0.42,
      0.57
    );
    sample(
      'jump',
      0.2,
      (t, n, l) => Math.sin(TAU * (145 * t + 460 * t * t)) * Math.exp(-t * 20) * 0.4 + l * Math.exp(-t * 50) * 0.4,
      0.44
    );
    sample(
      'land',
      0.2,
      (t, n, l, b) =>
        b * Math.exp(-t * 24) * 2 + pulse(t, 48, 110, 55) * Math.exp(-t * 33) * 0.6 + l * click(t, 0.024, 0.03) * 0.3,
      0.52
    );
    sample('paw', 0.09, (t, n, l, b) => l * Math.exp(-t * 65) + b * Math.exp(-t * 45), 0.25);
    sample(
      'meow',
      0.56,
      (t, n, l, b, s) => {
        const freq = t < 0.14 ? 340 + t * 1700 : 580 * Math.exp(-(t - 0.14) * 2.1);
        s.phase += (TAU * freq) / rate;
        const f = Math.sin(s.phase) * 0.75 + Math.sin(s.phase * 2) * 0.25 + Math.sin(s.phase * 3) * 0.13;
        return f * Math.pow(Math.sin((Math.PI * t) / 0.56), 1.4) * (0.85 + 0.15 * Math.sin(t * 72));
      },
      0.55
    );
    sample(
      'nova',
      1.02,
      (t, n, l, b) =>
        (pulse(t, 40, 600, 8) * 0.65 + l * 1.6 + b * 1.4) * Math.exp(-t * 4.5) * Math.min(1, t * 75) +
        Math.sin(TAU * (900 * t - 290 * t * t)) * Math.exp(-t * 7) * 0.22
    );
    sample(
      'warning',
      0.46,
      (t) => {
        const local = t % 0.15,
          gate = Math.sin(Math.PI * clamp(local / 0.12, 0, 1));
        return (Math.sin(TAU * 864 * t) + Math.sin(TAU * 1296 * t) * 0.2) * gate * Math.exp(-t * 1.6);
      },
      0.48
    );
    sample('bossIntro', 1.12, (t, n, l, b) => {
      const strikes = Math.exp(-t * 12) + click(t, 0.23, 0.11) * 0.8 + click(t, 0.46, 0.2);
      return (
        (pulse(t, 40, 45, 8) + l * 1.2 + b * 1.3) * strikes +
        Math.sin(TAU * (180 * t + 33 * t * t)) * Math.exp(-t * 3) * 0.26
      );
    });
    sample(
      'servo',
      0.36,
      (t, n, l) => (Math.sin(TAU * (120 * t + 50 * t * t)) * 0.4 + l * 0.65) * Math.sin((Math.PI * t) / 0.36),
      0.48
    );
    // ANKUNFTSKLAENGE_V3 — vehicle/door cues have separate physical identities.
    sample(
      'truckArrival',
      1.18,
      (t, n, l, b, s) => {
        s.phase += (TAU * (62 + 22 * Math.sin(Math.PI * Math.min(t / 1.18, 1)))) / rate;
        const motor = Math.sin(s.phase) * 0.5 + Math.sin(s.phase * 2) * 0.21 + Math.sin(s.phase * 3) * 0.12;
        return (
          (motor + b * 1.8 + l * 0.28) * Math.sin((Math.PI * t) / 1.18) ** 0.55 * (0.8 + 0.2 * Math.sin(TAU * 17 * t))
        );
      },
      0.58
    );
    sample(
      'truckBrake',
      0.52,
      (t, n, l, b) =>
        (n - l) * Math.sin((Math.PI * t) / 0.52) * Math.exp(-t * 3) * 0.7 +
        Math.sin(TAU * (980 * t - 380 * t * t)) * Math.sin((Math.PI * t) / 0.52) * 0.19 +
        b * click(t, 0.33, 0.07),
      0.47
    );
    sample(
      'doorMove',
      0.8,
      (t, n, l, b) =>
        (l * 0.9 + b * 0.8 + Math.sin(TAU * 96 * t) * 0.2) *
          Math.sin((Math.PI * t) / 0.8) *
          (0.55 + 0.45 * Math.abs(Math.sin(TAU * 21 * t))) +
        n * click(t, 0.66, 0.03) * 0.35,
      0.5
    );
    sample(
      'doorLatch',
      0.27,
      (t, n, l, b) =>
        l * Math.exp(-t * 40) * 1.2 +
        Math.sin(TAU * 393 * t) * Math.exp(-t * 21) * 0.28 +
        b * click(t, 0.055, 0.05) * 1.9,
      0.52
    );
    sample(
      'ramp',
      0.54,
      (t, n, l, b) =>
        (l * 1.3 + Math.sin(TAU * 310 * t) * 0.26) * Math.exp(-t * 17) +
        (b * 2 + n * 0.25) * click(t, 0.18, 0.08) +
        Math.sin(TAU * 718 * t) * click(t, 0.19, 0.055) * 0.16,
      0.55
    );
    sample(
      'forkliftArrival',
      1.08,
      (t, n, l, b) => {
        const whirr =
          (Math.sin(TAU * (260 * t + 65 * t * t)) * 0.36 + Math.sin(TAU * 1160 * t) * 0.07 + l * 0.35) *
          Math.sin((Math.PI * t) / 1.08);
        const local = t % 0.44,
          beep = local < 0.11 ? Math.sin((Math.PI * local) / 0.11) * Math.sin(TAU * 730 * t) * 0.3 : 0;
        return whirr + beep;
      },
      0.46
    );
    sample(
      'commandArrival',
      1.04,
      (t, n, l, b) =>
        (Math.sin(TAU * (128 * t + 35 * t * t)) * 0.32 + Math.sin(TAU * (384 * t + 80 * t * t)) * 0.13 + l * 0.27) *
          Math.sin((Math.PI * t) / 1.04) +
        n * click(t, 0.13, 0.02) * 0.12,
      0.42
    );
    sample(
      'radioChirp',
      0.23,
      (t, n, l) =>
        (Math.sin(TAU * (1380 * t - 920 * t * t)) * 0.44 + (n - l) * 0.15) *
        Math.sin((Math.PI * t) / 0.23) *
        Math.exp(-t * 5),
      0.42
    );
    sample(
      'jetpackArrival',
      1.14,
      (t, n, l, b) =>
        (l * 1.35 + b * 0.8 + n * 0.14 + Math.sin(TAU * (320 * t + 170 * t * t)) * 0.12) *
        Math.sin((Math.PI * t) / 1.14) ** 0.7 *
        (0.84 + 0.16 * Math.sin(TAU * 31 * t)),
      0.55
    );
    sample(
      'dropAir',
      0.42,
      (t, n, l) =>
        (n - l) * Math.sin((Math.PI * t) / 0.42) * 0.46 +
        Math.sin(TAU * (610 * t - 380 * t * t)) * Math.sin((Math.PI * t) / 0.42) * 0.13,
      0.34
    );
    sample(
      'boots',
      0.23,
      (t, n, l, b) =>
        (b * 2.4 + l * 0.7) * Math.exp(-t * 29) +
        n * click(t, 0.027, 0.017) * 0.32 +
        Math.sin(TAU * 154 * t) * Math.exp(-t * 35) * 0.27,
      0.47
    );
    sample(
      'hydraulicWarning',
      0.46,
      (t, n, l) =>
        (Math.sin(TAU * (180 * t + 140 * t * t)) * 0.36 + l * 0.5) * Math.sin((Math.PI * t) / 0.46) +
        Math.sin(TAU * 920 * t) * click(t, 0.21, 0.055) * 0.18,
      0.46
    );
    sample(
      'stamp',
      0.39,
      (t, n, l, b) =>
        n * Math.exp(-t * 95) * 0.7 +
        pulse(t, 43, 190, 38) * Math.exp(-t * 17) * 0.8 +
        b * Math.exp(-t * 13) * 1.2 +
        Math.sin(TAU * 468 * t) * Math.exp(-t * 19) * 0.15
    );
    sample('kick', 0.21, (t, n) => pulse(t, 43, 140, 36) * Math.exp(-t * 25) + n * Math.exp(-t * 170) * 0.16, 0.68);
    sample(
      'snare',
      0.19,
      (t, n, l) => (n - l) * Math.exp(-t * 31) * 0.85 + Math.sin(TAU * 188 * t) * Math.exp(-t * 38) * 0.45,
      0.57
    );
    sample('hat', 0.07, (t, n, l) => (n - l) * Math.exp(-t * 75), 0.4);
    sample('openHat', 0.24, (t, n, l) => (n - l) * Math.exp(-t * 22), 0.39);
    // Periodic noise made from integral harmonics: the held flame loops without
    // recurring shot envelopes or a discontinuous seam. It is not a stack of shots.
    const loopLength = Math.max(64, rate),
      loop = new Float32Array(loopLength),
      partials = [];
    for (let k = 0; k < 30; k++)
      partials.push({
        harmonic: 45 + k * 53 + Math.floor((random() + 1) * 19),
        amp: (0.35 + Math.abs(random())) / (1 + k * 0.07),
      });
    // Oscillator recurrence avoids a trigonometric call for every harmonic/sample.
    for (const p of partials) {
      const step = (TAU * p.harmonic) / (loopLength - 1),
        s = Math.sin(step),
        c = Math.cos(step);
      let sv = 0,
        cv = 1;
      for (let i = 0; i < loopLength; i++) {
        loop[i] += sv * p.amp;
        const next = sv * c + cv * s;
        cv = cv * c - sv * s;
        sv = next;
      }
    }
    let loopPeak = 0;
    for (let i = 0; i < loopLength; i++) {
      const phase = i / (loopLength - 1);
      loop[i] *= 0.85 + 0.1 * Math.sin(TAU * 7 * phase) + 0.05 * Math.sin(TAU * 19 * phase);
      loopPeak = Math.max(loopPeak, Math.abs(loop[i]));
    }
    for (let i = 0; i < loopLength; i++) loop[i] *= 0.58 / loopPeak;
    loop[0] = loop[loopLength - 1] = 0;
    bank.flameLoop = loop;

    // WELTATMOSPHAERE_V4 — quiet periodic textures, with no recorded voices.
    // Integer harmonics and periodic envelopes meet with equal values/slopes.
    // Four-second buffers breathe more slowly through the live gain/filter below.
    function ambience(name, motor, low, spread, rhythm, texture) {
      const length = rate * 4 + 1,
        a = new Float32Array(length);
      function partial(frequency, amplitude) {
        const harmonic = Math.max(1, Math.round(frequency * 4));
        const step = (TAU * harmonic) / (length - 1),
          s = Math.sin(step),
          c = Math.cos(step);
        let sv = 0,
          cv = 1;
        for (let i = 0; i < length; i++) {
          a[i] += sv * amplitude;
          const next = sv * c + cv * s;
          cv = cv * c - sv * s;
          sv = next;
        }
      }
      partial(motor, 0.34);
      partial(motor * 2, 0.13);
      partial(motor * 3, 0.05);
      for (let k = 0; k < 18; k++) partial(low + k * spread + Math.abs(random()) * spread, texture / (1 + k * 0.13));
      let peak = 0;
      for (let i = 0; i < length; i++) {
        const phase = (TAU * i) / (length - 1),
          roller = 0.86 + 0.14 * Math.cos(phase * rhythm);
        a[i] *= roller * (0.84 + 0.1 * Math.sin(phase) + 0.06 * Math.sin(phase * 3));
        peak = Math.max(peak, Math.abs(a[i]));
      }
      for (let i = 0; i < length; i++) a[i] *= 0.36 / peak;
      a[0] = a[length - 1] = 0;
      bank[name] = a;
    }
    ambience('ambienceStreet', 47, 67, 43, 3, 0.24);
    ambience('ambienceConstruction', 63, 89, 61, 7, 0.18);
    ambience('ambienceConveyor', 92, 135, 37, 12, 0.13);
    ambience('rail', 58, 112, 71, 18, 0.21);
    ambience('wind', 77, 216, 54, 2, 0.4);
    ambience('surf', 39, 99, 84, 3, 0.31);
    ambience('reactor', 34, 40, 21, 9, 0.16);
    return bank;
  }

  class MetalAudio {
    constructor() {
      this.supported = Boolean(root.AudioContext || root.webkitAudioContext);
      this.context = null;
      this.unlocked = false;
      this.muted = false;
      this.paused = false;
      this.scene = 'menu';
      this.missionId = 'burgerhof';
      this.voicesEnabled = false;
      this.volume = { master: 0.8, music: 0.56, sfx: 0.9 };
      this._voices = new Set();
      this._maxVoices = 48;
      this._maxMusic = 22;
      this._last = Object.create(null);
      this._buffers = Object.create(null);
      this._timer = null;
      this._step = 0;
      this._next = 0;
      this._game = null;
      this._disposed = false;
      this._unlocking = null;
      this._duckUntil = 0;
      this._engine = null;
      this._flame = null;
      this._flameUntil = 0;
      this._weaponMechanism = null;
      this._pan = 0;
      this._gain = 1;
      this._noiseVariation = 0;
      this._ambience = null;
      this._lastPaw = 0;
      this._lastCommand = 0;
      this._outcome = null;
      this._speechActive = false;
      this.stats = { sourcesStarted: 0, peakVoices: 0, dropped: 0, musicSteps: 0 };
    }

    // SUCHANKER: AUDIO_STARTGESTE — no context is created or resumed from frame updates.
    unlock() {
      if (this._disposed || !this.supported) return Promise.resolve(false);
      if (this._unlocking) return this._unlocking;
      const operation = (async () => {
        try {
          if (!this.context) this._create();
          const c = this.context;
          if (c.state !== 'running') await c.resume();
          if (this._disposed || this.context !== c) return false;
          this.unlocked = c.state === 'running';
          this._syncMusic();
          return this.unlocked;
        } catch (_) {
          this.unlocked = false;
          return false;
        }
      })();
      this._unlocking = operation;
      operation.finally(() => {
        if (this._unlocking === operation) this._unlocking = null;
      });
      return operation;
    }

    setVolume(values = {}) {
      for (const key of ['master', 'music', 'sfx'])
        if (Number.isFinite(values[key])) this.volume[key] = clamp(values[key], 0, 1);
      if (!this.volume.sfx || !this.volume.master) {
        this._cancelSpeech();
        this._stopFlame(true);
        this._stopEngine();
        this._stopAmbience();
      }
      this._applyVolumes();
      this._syncMusic();
      return { ...this.volume };
    }
    setMuted(value) {
      this.muted = Boolean(value);
      if (this.muted) {
        this._stopMusic();
        this._stopVoices();
        this._stopEngine();
        this._stopFlame(true);
        this._cancelSpeech();
      }
      this._applyVolumes();
      this._syncMusic();
      return this.muted;
    }
    setVoices(value) {
      this.voicesEnabled = Boolean(value);
      if (!this.voicesEnabled) this._cancelSpeech();
      return this.voicesEnabled;
    }
    setScene(id, state = 'play') {
      if (this._disposed) return;
      const mission = THEMES[id] ? id : this.missionId;
      const scene = ['menu', 'play', 'boss', 'result'].includes(state) ? state : 'play';
      if (scene === this.scene && mission === this.missionId) {
        this._syncMusic();
        return;
      }
      const changedMission = mission !== this.missionId;
      this._stopMusic();
      this._duckUntil = 0;
      if (changedMission || scene === 'menu') {
        this._stopVoices();
        this._stopFlame(true);
        this._cancelSpeech();
        this._step = 0;
        this._outcome = null;
        this._last = Object.create(null);
      }
      if (scene === 'result' || scene === 'menu') {
        this._stopEngine();
        this._stopFlame(true);
        this._stopAmbience();
      }
      if (scene === 'play' && this.scene === 'menu') this._step = 0;
      this.missionId = mission;
      this.scene = scene;
      this._applyVolumes();
      this._syncMusic();
    }
    pause(value) {
      const next = Boolean(value);
      if (this.paused === next) return;
      this.paused = next;
      if (next) {
        this._stopMusic();
        this._stopVoices();
        this._stopEngine();
        this._stopFlame(true);
        this._cancelSpeech();
        this._duckUntil = 0;
      }
      this._applyVolumes();
      this._syncMusic();
    }
    update(dt, game) {
      if (this._disposed || !game) return;
      this._game = game;
      if (Boolean(game.paused) !== this.paused) this.pause(game.paused);
      const id = game.mission?.id || this.missionId;
      const scene =
        game.state === 'ready'
          ? 'menu'
          : game.state === 'boss'
            ? 'boss'
            : ['victory', 'defeat'].includes(game.state)
              ? 'result'
              : 'play';
      this.setScene(id, scene);
      this._reap();
      if (!this._canPlay()) return;
      if (this._duckUntil && this.context.currentTime >= this._duckUntil) {
        this._duckUntil = 0;
        this._applyVolumes();
      }
      const p = game.player;
      if (p?.vehicle && this.volume.sfx > 0 && (scene === 'play' || scene === 'boss')) this._vehicleSound(p);
      else this._stopEngine();
      this._updateFlame(p, scene);
      this._updateAmbience(game, scene);
      const now = this.context.currentTime;
      if (
        p?.grounded &&
        !p.vehicle &&
        Math.abs(finite(p.vx)) > 60 &&
        now - this._lastPaw > 0.15 &&
        scene !== 'menu' &&
        scene !== 'result'
      ) {
        this._lastPaw = now;
        const listener = this._audience({ x: p.x });
        this._sample('paw', {
          volume: 0.13,
          pan: listener.pan,
          rate: 0.92 + (this._noiseVariation++ % 4) * 0.05,
          bus: 'sfx',
        });
      }
    }

    // SUCHANKER: ARCADE_SOUND_EREIGNISSE — spatial effects use screen x, warnings are foreground.
    event(e) {
      if (this._disposed || !e || typeof e.type !== 'string') return;
      const type = e.type;
      if (type === 'start') {
        this._stopMusic();
        this._stopVoices();
        this._stopEngine();
        this._stopFlame(true);
        this._cancelSpeech();
        this.paused = false;
        this._outcome = null;
        this._step = 0;
        this._last = Object.create(null);
        this._duckUntil = 0;
        this.scene = 'play';
        if (THEMES[e.missionId]) this.missionId = e.missionId;
        this._applyVolumes();
        this._syncMusic();
      }
      if (type === 'bossIntro') this.setScene(this.missionId, 'boss');
      if (type === 'victory' || type === 'defeat') {
        if (this._outcome === type) return;
        this._outcome = type;
        this.setScene(this.missionId, 'result');
        this._stopVoices('sfx');
        this._stopEngine();
        this._stopFlame(true);
      }
      const uiOnly = ['click', 'select', 'invalid'].includes(type);
      if (!this._canPlay(uiOnly)) return;
      if (this.scene === 'menu' && !['click', 'select', 'invalid', 'start'].includes(type)) return;
      const listener = this._audience(e);
      if (!listener) return;
      this._gain = listener.gain;
      this._pan = listener.pan;
      const now = this.context.currentTime;
      try {
        switch (type) {
          case 'click':
          case 'select':
            if (this._allow('ui', 0.045)) {
              this._tone({ f: 710, end: 1040, duration: 0.055, volume: 0.065, wave: 'square', bus: 'ui' });
              this._tone({ f: 355, duration: 0.055, volume: 0.035, bus: 'ui' });
            }
            break;
          case 'invalid':
            if (this._allow('invalid', 0.2))
              this._notes([43, 42], 0.065, 0.09, 0.065, { wave: 'square', cutoff: 1000, bus: 'ui' });
            break;
          case 'start':
            this._notes([62, 67, 69, 74], 0.085, 0.18, 0.085, { wave: 'square', cutoff: 1850, bus: 'ui' });
            this._sample('meow', { delay: 0.18, volume: 0.32, bus: 'ui', pan: 0 });
            this._say('Operation Nassfutter. Los, Ted!');
            break;
          case 'shoot': {
            const weapon = e.vehicleType === 'tank' ? 'cannon' : this._weapon(e.weapon);
            const voice = { arc: 980, acid: 325, plasma: 540, mini: 248, ice: 1430, food: 119 }[e.weapon];
            if (voice)
              this._tone({
                f: voice,
                end: voice * 0.38,
                duration: 0.16,
                volume: 0.09,
                wave: e.weapon === 'ice' ? 'sine' : 'sawtooth',
                cutoff: 2100,
              });
            if (weapon === 'flame') {
              this._flameUntil = now + 0.16;
              if (!this._flame) {
                this._startFlame();
                this._sample('flameIgnite', { volume: 0.19 });
              }
              break;
            }
            this._stopFlame(false);
            if (e.weapon === 'charge') {
              const power = clamp(finite(e.charge), 0, 1);
              this._tone({ f: 180, end: 560 + power * 420, duration: 0.14, volume: 0.1, wave: 'sawtooth' });
              this._tone({ f: 150, end: 52, duration: 0.16 + power * 0.12, volume: 0.14, wave: 'triangle' });
              break;
            }
            if (this._allow('shot:' + weapon, 0.032)) {
              const volume =
                { pistol: 0.38, mg: 0.31, shotgun: 0.53, rocket: 0.44, flame: 0.34, paper: 0.32, cannon: 0.58 }[
                  weapon
                ] || 0.35;
              this._sample(weapon, { volume, rate: 0.97 + (this._noiseVariation++ % 5) * 0.015 });
              if (weapon === 'shotgun' && !e.empty && !e.reloading) this._weaponAction(e);
            }
            break;
          }
          case 'enemyShoot': {
            if (!this._allow('enemyShot', 0.068)) break;
            const tone = root.METAL_ROLES[e.role]?.tone;
            if (tone) this._tone({ f: tone, end: tone * 0.64, wave: 'triangle', duration: 0.16, volume: 0.1 });
            const family = e.family || 'martin',
              weapon = this._weapon(e.weapon);
            this._sample(
              weapon === 'pistol' ? (family === 'lara' ? 'paper' : family === 'diana' ? 'mg' : 'pistol') : weapon,
              { volume: 0.22, rate: family === 'martin' ? 0.83 : family === 'diana' ? 1.17 : 1.05 }
            );
            break;
          }
          case 'hit': {
            if (e.silent) break;
            const target = e.target || 'enemy';
            const kind =
              e.blocked || e.shield || e.material === 'shield'
                ? 'shield'
                : e.weakpoint
                  ? 'weakpoint'
                  : e.material === 'wood'
                    ? 'wood'
                    : e.material === 'metal'
                      ? 'armor'
                      : e.material === 'concrete'
                        ? 'land'
                        : target === 'boss' || target === 'prop' || target === 'terrain'
                          ? 'metal'
                          : 'flesh';
            if (
              !this._allow(
                'hit:' + target + ':' + kind,
                target === 'player' ? 0.23 : e.weapon === 'flame' ? 0.12 : 0.065
              )
            )
              break;
            this._sample(kind, {
              volume:
                target === 'player'
                  ? 0.4
                  : kind === 'weakpoint'
                    ? 0.34
                    : kind === 'shield'
                      ? 0.29
                      : e.weapon === 'flame'
                        ? 0.13
                        : target === 'boss'
                          ? 0.25
                          : 0.22,
              rate: e.material === 'glass' ? 1.75 : e.breaking ? 0.85 : e.weapon === 'shotgun' ? 0.88 : 1,
            });
            if (target === 'player') {
              this._duck(0.42, 0.35);
              this._sample('meow', { volume: 0.26, rate: 1.22 });
            }
            break;
          }
          case 'arrivalStart':
            this._arrival(e, false);
            break;
          case 'arrivalOpen':
            this._arrival(e, true);
            break;
          case 'enemyLand': {
            if (!this._allow('enemyLand', 0.17)) break;
            const heavy = e.role === 'shield' || e.role === 'stamper';
            this._sample('boots', {
              volume: heavy ? 0.26 : 0.19,
              rate: heavy ? 0.78 : e.family === 'diana' ? 1.12 : 0.95,
            });
            if (heavy) this._sample('armor', { volume: 0.1, rate: 0.72, delay: 0.025 });
            break;
          }
          case 'shieldBlock':
          case 'shieldBreak':
            if (this._allow('shield', 0.12)) this._sample('shield', { volume: 0.36 });
            break;
          case 'enemyDown':
            if (this._allow('enemyDown', 0.11)) {
              this._sample('land', { volume: 0.17, rate: e.family === 'martin' ? 0.72 : 1.12 });
              this._tone({
                f: e.family === 'martin' ? 165 : e.family === 'diana' ? 310 : 235,
                end: 72,
                duration: 0.13,
                wave: 'triangle',
                volume: 0.045,
              });
            }
            break;
          case 'weaponEmpty':
          case 'reload':
            this._weaponAction(e);
            break;
          case 'waveClear':
            if (this._allow('waveClear', 0.6))
              this._notes([74, 81], 0.07, 0.12, 0.044, { wave: 'triangle', bus: 'ui' });
            break;
          case 'explosion': {
            if (!this._allow('explosion', 0.085)) break;
            const size = finite(e.size, 65),
              large = size > 125 || e.kind === 'boss';
            const rate = large
              ? 0.96
              : e.kind === 'rocket'
                ? 0.85
                : e.kind === 'grenade'
                  ? 1.1
                  : e.kind === 'barrel'
                    ? 0.78
                    : 0.92 + (this._noiseVariation++ % 4) * 0.06;
            this._sample(large ? 'bossExplosion' : 'explosion', { volume: large ? 0.58 : 0.42, rate });
            if (large) this._duck(0.48, 0.32);
            break;
          }
          case 'grenade':
            this._sample('grenade', { volume: 0.3 });
            break;
          case 'grenadeBounce': {
            if (!this._allow('grenadeBounce', 0.075)) break;
            const material = e.material === 'metal' ? 'metal' : e.material === 'wood' ? 'wood' : 'land';
            this._sample(material, {
              volume: 0.07 + 0.13 * clamp(finite(e.strength, 0.4), 0, 1),
              rate: material === 'metal' ? 1.3 : 0.94,
            });
            break;
          }
          case 'jump':
            if (this._allow('jump', 0.1)) this._sample('jump', { volume: 0.25 });
            break;
          case 'rung':
            if (this._allow('rung', 0.065))
              this._sample('metal', { volume: 0.049, rate: e.rung % 2 ? 1.55 : 1.78 });
            break;
          case 'land':
            if (this._allow('land', 0.12))
              this._sample('land', { volume: e.vehicle ? 0.47 : 0.25, rate: e.vehicle ? 0.68 : 1 });
            break;
          case 'nova':
            if (!this._allow('nova', 0.7)) break;
            this._duck(0.26, 0.6);
            this._sample('nova', { volume: 0.61, bus: 'ui', pan: 0 });
            this._sample('meow', { volume: 0.36, rate: 0.86, bus: 'ui', pan: 0 });
            this._notes([62, 69, 74, 81], 0.055, 0.28, 0.06, { wave: 'triangle', bus: 'ui' });
            break;
          case 'pickup':
            this._pickup(e);
            break;
          case 'rescue':
            if (!this._allow('rescue', 0.2)) break;
            this._notes([76, 79, 83, 88], 0.055, 0.18, 0.075, { wave: 'triangle', bus: 'ui' });
            this._sample('meow', { volume: 0.21, rate: 1.2, delay: 0.1, bus: 'ui', pan: 0 });
            break;
          case 'warning':
            if (!this._allow('warning', 0.3)) break;
            this._duck(0.35, 0.45);
            this._sample('warning', { volume: 0.42, bus: 'warning', pan: clamp(this._pan, -0.45, 0.45) });
            if (['stamp', 'stomp', 'slam', 'press'].includes(e.kind))
              this._sample('hydraulicWarning', { volume: 0.24 });
            else if (['charge', 'leap'].includes(e.kind))
              this._sample(e.kind === 'leap' ? 'dropAir' : 'servo', { volume: 0.2, rate: 0.85 });
            else if (e.family === 'lara') this._sample('radioChirp', { volume: 0.12 });
            break;
          case 'stamp':
          case 'stomp':
          case 'hazardImpact':
            if (this._allow('stamp', 0.15))
              this._sample(e.kind === 'wave' ? 'land' : 'stamp', {
                volume: e.kind === 'wave' ? 0.3 : 0.53,
                rate: e.kind === 'press' ? 0.82 : 1,
              });
            break;
          case 'bossIntro':
            if (!this._allow('bossIntro', 2)) break;
            this._duck(0.28, 1.1);
            this._sample('bossIntro', { volume: 0.6, bus: 'warning', pan: 0 });
            this._notes([38, 39, 38], 0.23, 0.26, 0.105, { wave: 'sawtooth', cutoff: 800, bus: 'warning' });
            this._say(BOSS_LINES[e.family] || e.name);
            break;
          case 'bossPhase':
            if (!this._allow('bossPhase', 1.2)) break;
            this._duck(0.33, 0.8);
            this._sample('bossExplosion', { volume: 0.43, rate: 1.2 });
            this._sample('servo', { volume: 0.36, rate: 0.7, delay: 0.18 });
            this._notes([58, 59, 64], 0.095, 0.15, 0.085, { wave: 'square', bus: 'warning' });
            break;
          case 'bossDefeat':
            if (!this._allow('bossDefeat', 2)) break;
            this._duck(0.2, 1.5);
            this._sample('bossExplosion', { volume: 0.69, bus: 'ui', pan: 0 });
            this._sample('explosion', { volume: 0.36, rate: 0.82, delay: 0.25, bus: 'ui', pan: -0.22 });
            this._sample('metal', { volume: 0.31, rate: 0.55, delay: 0.48, bus: 'ui', pan: 0.28 });
            break;
          case 'victory':
            this._notes([62, 62, 69, 74, 73, 74, 78, 81], 0.13, 0.24, 0.1, { wave: 'square', cutoff: 2000, bus: 'ui' });
            this._notes([38, 45, 50, 57], 0.26, 0.35, 0.09, { wave: 'triangle', bus: 'ui' });
            this._sample('meow', { volume: 0.25, delay: 0.85, bus: 'ui', pan: 0 });
            this._say(
              this.missionId === 'finale' ? 'Das ist aber nicht meine Sorte.' : 'Weg frei. Weiter zum Nassfutter!'
            );
            break;
          case 'defeat':
            this._notes([62, 60, 57, 50], 0.18, 0.31, 0.08, { wave: 'triangle', bus: 'ui' });
            this._sample('meow', { volume: 0.23, rate: 0.72, delay: 0.16, bus: 'ui', pan: 0 });
            break;
          case 'checkpoint':
            if (this._allow('checkpoint', 0.8))
              this._notes([69, 74, 78], 0.085, 0.17, 0.065, { wave: 'triangle', bus: 'ui' });
            break;
          case 'vehicleEnter':
            this._sample('metal', { volume: 0.29 });
            this._sample('servo', { volume: 0.39, rate: 0.78, delay: 0.08 });
            this._notes([38, 45, 50], 0.08, 0.16, 0.07, { wave: 'square', cutoff: 750, bus: 'ui' });
            this._say((root.METAL_VEHICLES[this._game?.player?.vehicle?.type]?.name || 'Fahrzeug') + ' bereit!');
            break;
          case 'vehicleExit':
            this._stopEngine();
            this._sample('servo', { volume: 0.24, rate: 1.3 });
            break;
          default:
            break;
        }
      } finally {
        this._gain = 1;
        this._pan = 0;
      }
      this._lastCommand = now;
    }

    // Only one mechanism can be heard at a time, including already scheduled Web Audio sources.
    _weaponAction(e) {
      this._stopVoice(this._weaponMechanism);
      const cycle = finite(e.cycle, 0.52),
        slide = e.weapon === 'shotgun' && root.METAL_WEAPONS.shotgun.pump;
      if (e.type === 'weaponEmpty') {
        this._weaponMechanism = this._sample('metal', {
          volume: 0.16,
          rate: 1.8,
          delay: slide ? cycle * (slide.start + slide.end) / 2 : clamp(cycle * 0.42, 0.045, 0.18),
        });
      } else {
        this._weaponMechanism = this._sample('pump', {
          volume: slide ? 0.27 : 0.18,
          delay: slide ? cycle * slide.start : 0.095,
          rate: slide ? clamp(0.25 / (cycle * (slide.end - slide.start)), 0.95, 2.4) : 1.2,
        });
      }
    }
    _weapon(value) {
      const id = typeof value === 'string' ? value : value?.id;
      if (['pistol', 'mg', 'shotgun', 'rocket', 'flame', 'paper', 'cannon'].includes(id)) return id;
      if (['grenade', 'lob', 'lobber', 'fries', 'tool', 'bomber', 'bomb'].includes(id)) return 'grenade';
      if (id === 'ketchup') return 'rocket';
      if (id === 'screw' || id === 'drone') return 'paper';
      if (id === 'stamper') return 'servo';
      return 'pistol';
    }
    _arrival(e, opened) {
      const kind = e.kind || 'walk';
      if (kind === 'preplaced' || kind === 'sentry') return;
      const key = (opened ? 'arrivalOpen:' : 'arrivalStart:') + String(e.arrivalId || kind);
      if (!this._allow(key, 2) || !this._allow(opened ? 'arrivalOpeningMix' : 'arrivalStartingMix', 0.1)) return;
      if (opened) {
        if (kind === 'door') {
          this._sample('doorLatch', { volume: 0.28 });
          return;
        }
        if (kind === 'truck') {
          this._sample('truckBrake', { volume: 0.24 });
          this._sample('ramp', { volume: 0.29, delay: 0.1 });
          return;
        }
        if (kind === 'forklift') {
          this._sample('servo', { volume: 0.23, rate: 0.82 });
          this._sample('ramp', { volume: 0.22, rate: 1.18, delay: 0.08 });
          return;
        }
        if (kind === 'command') {
          this._sample('doorLatch', { volume: 0.19, rate: 1.25 });
          this._sample('radioChirp', { volume: 0.16, delay: 0.045 });
          return;
        }
        return;
      }
      if (kind === 'truck') this._sample('truckArrival', { volume: 0.34 });
      else if (kind === 'forklift') this._sample('forkliftArrival', { volume: 0.29 });
      else if (kind === 'command') {
        this._sample('commandArrival', { volume: 0.28 });
        this._sample('radioChirp', { volume: 0.15, delay: 0.16 });
      } else if (kind === 'door') this._sample('doorMove', { volume: 0.27 });
      else if (kind === 'jetpack' || kind === 'air') this._sample('jetpackArrival', { volume: 0.28 });
      else if (kind === 'drop') this._sample('dropAir', { volume: 0.21 });
      else if (kind === 'walk') {
        const rate = e.family === 'martin' ? 0.86 : e.family === 'diana' ? 1.18 : 1;
        for (let n = 0; n < 3; n++) this._sample('boots', { volume: 0.13, rate, delay: n * 0.18 });
      }
    }
    _pickup(e) {
      if (!this._allow('pickup', 0.13)) return;
      const type = typeof e.pickup === 'string' ? e.pickup : e.pickup?.type || e.kind || 'ammo';
      if (type === 'weapon') {
        this._duck(0.5, 0.5);
        this._notes([67, 74, 79], 0.055, 0.2, 0.085, { wave: 'square', cutoff: 2300, bus: 'ui' });
        this._sample('metal', { volume: 0.19, bus: 'ui', pan: 0, delay: 0.04 });
        this._say(WEAPON_NAMES[e.weapon?.id || e.weapon] || 'Neue Waffe!');
      } else if (type === 'overdrive') {
        this._notes([62, 65, 69, 74, 77, 81], 0.045, 0.2, 0.075, { wave: 'square', bus: 'ui', cutoff: 1800 });
        this._sample('nova', { volume: 0.25, rate: 1.7, bus: 'ui', pan: 0 });
        this._say('Overdrive!');
      } else if (type === 'heal' || type === 'rescue') {
        this._notes([74, 78, 81, 86], 0.05, 0.18, 0.065, { wave: 'triangle', bus: 'ui' });
      } else if (type === 'shield') {
        this._sample('shield', { volume: 0.25, bus: 'ui', pan: 0 });
        this._notes([69, 76, 81], 0.065, 0.2, 0.07, { wave: 'triangle', bus: 'ui' });
      } else if (type === 'nova') this._notes([62, 74, 81], 0.055, 0.2, 0.07, { wave: 'sine', bus: 'ui' });
      else this._notes([81, 86], 0.055, 0.12, 0.065, { wave: 'square', bus: 'ui', cutoff: 2600 });
    }

    _audience(e) {
      const width = Math.max(1, finite(this._game?.viewWidth, 960)),
        center = finite(this._game?.cameraX) + width / 2;
      if (!Number.isFinite(e.x)) return { pan: 0, gain: 1 };
      const distance = e.x - center,
        margin = width * 0.74;
      const entry = ['arrivalStart', 'arrivalOpen', 'enemyLand'].includes(e.type);
      if (
        Math.abs(distance) > (entry ? width * 0.86 : margin) &&
        [
          'enemyShoot',
          'hit',
          'explosion',
          'warning',
          'arrivalStart',
          'arrivalOpen',
          'enemyLand',
          'grenadeBounce',
        ].includes(e.type)
      )
        return null;
      return {
        pan: clamp(distance / (width * 0.55), -0.82, 0.82),
        gain: clamp(1.04 - Math.abs(distance) / (width * 1.65), 0.38, 1),
      };
    }

    // ORIGINAL_ARCADE_MUSIK — eight-bar phrases, shared Ted motif and varied instrumentation.
    _musicStep(index, at) {
      const theme = THEMES[this.missionId],
        step = index % 16,
        bar = Math.floor(index / 16) % 8,
        cycle = Math.floor(index / 128);
      const note = theme.roots[bar],
        third = theme.thirds[bar],
        boss = this.scene === 'boss',
        menu = this.scene === 'menu';
      const mini = boss && this._game?.boss?.mini,
        combat = !menu && this._game?.enemies.some((e) => !e.dead && !e.hidden && e.visibleTime > 0.35);
      if (mini && step % 3 === 0)
        this._tone({
          f: hz(note + 12 + (step % 2 ? 6 : 0)),
          duration: 0.13,
          volume: 0.096,
          wave: 'square',
          at,
          bus: 'music',
        });
      if (combat && step % 4 === 3) this._sample('hat', { at, rate: 1.35, volume: 0.1, bus: 'music' });
      const amp = menu ? 0.57 : 1,
        beats = mini ? [0, 3, 6, 8, 11, 14] : boss ? [0, 4, 8, 10, 14] : [0, 8];
      if (beats.includes(step)) this._sample('kick', { at, volume: 0.26 * amp, bus: 'music', pan: 0 });
      if (step === 4 || step === 12) this._sample('snare', { at, volume: 0.24 * amp, bus: 'music', pan: 0.08 });
      if (!menu && (step % 2 === 0 || (boss && bar % 2 && step > 11)))
        this._sample(step === 14 ? 'openHat' : 'hat', { at, volume: 0.105, bus: 'music', pan: -0.22 });
      if (!menu && bar === 7 && [13, 14, 15].includes(step))
        this._sample('snare', { at, volume: 0.09 + (step - 13) * 0.035, rate: 1.04, bus: 'music', pan: -0.12 });
      if ([0, 3, 6, 8, 11, 14].includes(step)) {
        const offset = step === 6 || step === 14 ? 7 : step === 3 || step === 11 ? 12 : 0;
        this._tone({
          f: hz(note + offset),
          duration: 0.14,
          volume: 0.12 * amp,
          wave: 'triangle',
          cutoff: 1100,
          at,
          bus: 'music',
          pan: -0.08,
        });
        if (!menu && step % 8 === 0)
          this._tone({ f: hz(note), duration: 0.18, volume: 0.038, wave: 'sawtooth', cutoff: 350, at, bus: 'music' });
      }
      if ((step === 2 || step === 10 || (boss && step === 7)) && !menu) {
        for (const interval of [0, third, 7])
          this._tone({
            f: hz(note + 24 + interval),
            duration: 0.12,
            volume: 0.028,
            wave: 'sawtooth',
            cutoff: theme.brass,
            endCutoff: 600,
            at,
            bus: 'music',
            pan: 0.18,
          });
      }
      const motif = (bar % 2) * 16 + step;
      const melody = mini ? theme.melody[31 - motif] : boss ? theme.melody[(motif + 7) % 32] : theme.melody[motif];
      const leadAllowed = menu ? step % 2 === 0 && bar % 4 === 0 : bar % 4 !== 3 || boss;
      if (melody !== null && leadAllowed) {
        const base = this.missionId === 'chefetage' ? 60 : 62;
        const n = base + melody + (mini ? -5 : boss ? 3 : 0) + (cycle % 2 && bar === 6 ? 12 : 0);
        this._tone({
          f: hz(n),
          duration: boss ? 0.15 : 0.18,
          attack: 0.008,
          volume: 0.063 * amp,
          wave: theme.wave || 'square',
          cutoff: theme.brass,
          endCutoff: theme.brass * 0.65,
          at,
          bus: 'music',
          pan: -0.12,
        });
        this._tone({
          f: hz(n + 12),
          duration: 0.12,
          volume: 0.015 * amp,
          wave: 'triangle',
          at,
          bus: 'music',
          pan: 0.1,
        });
      }
      if (this.missionId === 'abriss' && !menu && step % 2 === 1 && (bar >= 4 || cycle % 2)) {
        const arp = [0, 7, 12, 10, 7, third, 7, 12][(step - 1) / 2];
        this._tone({
          f: hz(note + 36 + arp),
          duration: 0.075,
          volume: 0.024,
          wave: 'triangle',
          at,
          bus: 'music',
          pan: 0.28,
        });
      }
      if (this.missionId === 'chefetage' && !menu && [3, 7, 11, 15].includes(step)) {
        this._tone({
          f: hz(note + 12 + (step === 15 ? 7 : 0)),
          duration: 0.09,
          volume: 0.046,
          wave: 'square',
          cutoff: 780,
          at,
          bus: 'music',
          pan: -0.2,
        });
      }
      if (bar === 0 && step === 0 && index > 0 && !menu)
        this._sample('openHat', { at, volume: 0.18, rate: 0.72, bus: 'music', pan: 0.23 });
      this.stats.musicSteps++;
    }
    _syncMusic() {
      const active = this._canPlay() && this.volume.music > 0 && this.scene !== 'result';
      if (!active) {
        this._stopMusic();
        return;
      }
      if (this._timer !== null) return;
      this._next = this.context.currentTime + 0.04;
      this._schedule();
      this._timer = root.setInterval(() => this._schedule(), 30);
    }
    _schedule() {
      if (!this._canPlay() || this.scene === 'result' || !this.volume.music) {
        this._stopMusic();
        return;
      }
      const now = this.context.currentTime;
      if (this._next < now - 0.06) this._next = now + 0.025;
      let scheduled = 0;
      while (this._next < now + 0.13 && scheduled < 3) {
        this._musicStep(this._step++, this._next);
        const theme = THEMES[this.missionId],
          bpm =
            this.scene === 'menu'
              ? 112
              : this.scene === 'boss'
                ? theme.bossBpm - (this._game?.boss?.mini ? 11 : 0)
                : theme.bpm;
        this._next += 60 / bpm / 4;
        scheduled++;
      }
    }
    _stopMusic() {
      if (this._timer !== null) {
        root.clearInterval(this._timer);
        this._timer = null;
      }
      this._stopVoices('music');
    }
    _duck(factor, duration) {
      if (!this.context || !this._buses) return;
      const now = this.context.currentTime;
      this._duckUntil = Math.max(this._duckUntil, now + duration);
      const p = this._buses.music.gain;
      p.cancelScheduledValues(now);
      p.setTargetAtTime(this.volume.music * 0.42 * factor, now, 0.012);
      p.setTargetAtTime(this.volume.music * 0.42, this._duckUntil, 0.13);
    }

    _vehicleSound(player) {
      const c = this.context,
        now = c.currentTime,
        speed = clamp(Math.abs(finite(player.vx)) / 260, 0, 1);
      if (!this._engine) {
        if (!this._reserve('sfx')) return;
        const source = c.createOscillator(),
          filter = c.createBiquadFilter(),
          gain = c.createGain();
        source.type = 'sawtooth';
        filter.type = 'lowpass';
        filter.Q.value = 0.6;
        source.frequency.value = 44;
        filter.frequency.value = 310;
        gain.gain.value = 0.00001;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this._buses.sfx);
        const voice = this._track(source, [source, filter, gain], 'engine', Infinity, gain);
        voice.filter = filter;
        source.start(now);
        this.stats.sourcesStarted++;
        this._engine = voice;
      }
      const voice = this._engine;
      voice.source.frequency.setTargetAtTime(
        (root.METAL_VEHICLES[player.vehicle.type]?.engine || 42) + speed * 46,
        now,
        0.09
      );
      voice.filter.frequency.setTargetAtTime(260 + speed * 540, now, 0.12);
      voice.gain.gain.setTargetAtTime(0.027 + speed * 0.026, now, 0.06);
    }
    _stopEngine() {
      if (this._engine) {
        this._stopVoice(this._engine);
        this._engine = null;
      }
    }

    // WELTATMOSPHAERE_V4 — one background source for the current world. Zone
    // changes retune it smoothly; combat, input and music keep their own clocks.
    _updateAmbience(game, scene) {
      const profile = AMBIENCE[game.mission?.id || this.missionId];
      if (!profile || !['play', 'boss'].includes(scene) || !this.volume.sfx || !this._canPlay()) {
        this._stopAmbience();
        return;
      }
      if (this._ambience?.sample !== profile.sample) this._stopAmbience();
      const c = this.context,
        now = c.currentTime;
      if (!this._ambience) {
        if (!this._buffers[profile.sample] || !this._reserve('ambience')) return;
        const source = c.createBufferSource(),
          filter = c.createBiquadFilter(),
          gain = c.createGain();
        source.buffer = this._buffers[profile.sample];
        source.loop = true;
        source.playbackRate.setValueAtTime(1, now);
        filter.type = 'lowpass';
        filter.Q.value = 0.35;
        filter.frequency.value = profile.cutoff;
        gain.gain.setValueAtTime(0.00001, now);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this._buses.ambience);
        const voice = this._track(source, [source, filter, gain], 'ambience', Infinity, gain);
        voice.sample = profile.sample;
        voice.filter = filter;
        voice.nextUpdate = 0;
        voice.zoneKind = '';
        source.start(now);
        this.stats.sourcesStarted++;
        this._ambience = voice;
      }
      const voice = this._ambience,
        kind = String(game.zone?.kind || '');
      if (now < voice.nextUpdate && voice.zoneKind === kind && voice.scene === scene) return;
      voice.nextUpdate = now + 0.12;
      voice.zoneKind = kind;
      voice.scene = scene;
      const enclosed = [
        'workshop',
        'depot',
        'underpass',
        'security',
        'production',
        'office',
        'vault',
        'warm',
        'tunnel',
        'hangar',
      ].includes(kind);
      const exposed = ['street', 'forecourt', 'construction', 'demolition', 'arena'].includes(kind);
      const breathing = 0.94 + 0.04 * Math.sin(now * 0.31) + 0.02 * Math.sin(now * 0.17);
      const level = profile.level * (enclosed ? 1.1 : exposed ? 0.86 : 1) * (scene === 'boss' ? 0.72 : 1) * breathing;
      voice.gain.gain.setTargetAtTime(level, now, 0.55);
      voice.filter.frequency.setTargetAtTime(profile.cutoff * (enclosed ? 0.72 : exposed ? 1.12 : 1), now, 0.65);
    }
    _stopAmbience() {
      if (this._ambience) {
        this._stopVoice(this._ambience);
        this._ambience = null;
      }
    }

    // DAUERFLAMME_V3 — one sustained source, attack/release envelope and no
    // overlapping retriggers. Actual shot events extend its short release deadline.
    _startFlame() {
      if (this._flame || !this._canPlay() || this.volume.sfx <= 0 || !this._buffers.flameLoop || !this._reserve('sfx'))
        return;
      const c = this.context,
        now = c.currentTime,
        source = c.createBufferSource(),
        filter = c.createBiquadFilter(),
        gain = c.createGain(),
        nodes = [source, filter, gain];
      source.buffer = this._buffers.flameLoop;
      source.loop = true;
      source.playbackRate.setValueAtTime(1, now);
      filter.type = 'lowpass';
      filter.frequency.value = 2400;
      filter.Q.value = 0.45;
      source.connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(0.00001, now);
      gain.gain.setTargetAtTime(0.24 * this._gain, now, 0.025);
      let pan = null;
      if (c.createStereoPanner) {
        pan = c.createStereoPanner();
        pan.pan.value = clamp(this._pan, -0.82, 0.82);
        gain.connect(pan);
        pan.connect(this._buses.sfx);
        nodes.push(pan);
      } else gain.connect(this._buses.sfx);
      const voice = this._track(source, nodes, 'sfx', Infinity, gain);
      voice.sample = 'flame';
      voice.loopSample = 'flameLoop';
      voice.panner = pan;
      voice.filter = filter;
      source.start(now);
      this.stats.sourcesStarted++;
      this._flame = voice;
    }
    _updateFlame(player, scene) {
      if (!this._flame) return;
      const now = this.context.currentTime;
      if (
        !['play', 'boss'].includes(scene) ||
        !this.volume.sfx ||
        player?.vehicle ||
        now > this._flameUntil
      ) {
        this._stopFlame(false);
        return;
      }
      const listener = this._audience({ x: player?.x });
      this._flame.gain.gain.setTargetAtTime(0.24 * listener.gain, now, 0.035);
      if (this._flame.panner) this._flame.panner.pan.setTargetAtTime(listener.pan, now, 0.06);
      this._flame.filter.frequency.setTargetAtTime(player?.overdrive ? 3100 : 2400, now, 0.1);
    }
    _stopFlame(immediate = false) {
      this._flameUntil = 0;
      const voice = this._flame;
      if (!voice) return;
      this._flame = null;
      if (immediate || !this.context) {
        this._stopVoice(voice);
        return;
      }
      const now = this.context.currentTime;
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setTargetAtTime(0.00001, now, 0.025);
      voice.end = now + 0.13;
      try {
        voice.source.stop(voice.end);
      } catch (_) {
        this._stopVoice(voice);
      }
    }

    _create() {
      const Context = root.AudioContext || root.webkitAudioContext;
      let c;
      try {
        c = new Context({ latencyHint: 'interactive' });
      } catch (_) {
        c = new Context();
      }
      this.context = c;
      this._master = c.createGain();
      this._compressor = c.createDynamicsCompressor();
      this._compressor.threshold.value = -11;
      this._compressor.knee.value = 6;
      this._compressor.ratio.value = 10;
      this._compressor.attack.value = 0.002;
      this._compressor.release.value = 0.13;
      this._buses = {};
      for (const name of ['music', 'sfx', 'ui', 'warning', 'ambience']) {
        const bus = c.createGain();
        bus.connect(this._compressor);
        this._buses[name] = bus;
      }
      if (c.createWaveShaper) {
        this._softClip = c.createWaveShaper();
        const curve = new Float32Array(2048);
        for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(((i / (curve.length - 1)) * 2 - 1) * 1.2) * 0.92;
        this._softClip.curve = curve;
        this._softClip.oversample = 'none';
        this._compressor.connect(this._softClip);
        this._softClip.connect(this._master);
      } else this._compressor.connect(this._master);
      this._master.connect(c.destination);
      // These compact arcade effects need no hardware-rate synthesis. Web Audio
      // resamples the immutable 22.05kHz buffers; high-rate devices avoid extra work.
      const pcmRate = Math.min(c.sampleRate, 22050),
        pcm = synthesize(pcmRate);
      for (const [name, array] of Object.entries(pcm)) {
        const buffer = c.createBuffer(1, array.length, pcmRate);
        buffer.getChannelData(0).set(array);
        this._buffers[name] = buffer;
      }
      this._applyVolumes();
      this._stateChange = () => {
        if (this._disposed || !this.context) return;
        this.unlocked = this.context.state === 'running';
        if (!this.unlocked) {
          this._stopMusic();
          this._stopVoices();
          this._stopEngine();
          this._stopFlame(true);
          this._cancelSpeech();
        } else this._syncMusic();
      };
      if (c.addEventListener) c.addEventListener('statechange', this._stateChange);
      else c.onstatechange = this._stateChange;
    }
    _applyVolumes() {
      if (!this.context || !this._buses) return;
      const now = this.context.currentTime,
        target = this.muted ? 0 : this.volume.master * 0.85;
      this._master.gain.cancelScheduledValues(now);
      this._master.gain.setTargetAtTime(target, now, 0.012);
      this._buses.sfx.gain.setTargetAtTime(this.paused ? 0 : this.volume.sfx * 0.78, now, 0.012);
      this._buses.ui.gain.setTargetAtTime(this.volume.sfx * 0.82, now, 0.012);
      this._buses.warning.gain.setTargetAtTime(this.paused ? 0 : this.volume.sfx * 0.88, now, 0.012);
      this._buses.ambience.gain.setTargetAtTime(this.paused ? 0 : this.volume.sfx * 0.34, now, 0.025);
      if (!this._duckUntil || this.paused)
        this._buses.music.gain.setTargetAtTime(this.paused ? 0 : this.volume.music * 0.42, now, 0.025);
    }
    _canPlay(allowPaused = false) {
      return (
        !this._disposed &&
        !this.muted &&
        (!this.paused || allowPaused) &&
        this.volume.master > 0 &&
        this.unlocked &&
        this.context?.state === 'running'
      );
    }
    _allow(key, gap) {
      const t = this.context?.currentTime || 0;
      if (this._last[key] !== undefined && t - this._last[key] < gap) return false;
      this._last[key] = t;
      return true;
    }
    _reap() {
      const now = this.context?.currentTime || 0;
      for (const v of Array.from(this._voices)) if (v.end < now - 0.03) this._forget(v);
    }
    _reserve(bus) {
      this._reap();
      const music = Array.from(this._voices).filter((v) => v.bus === 'music').length;
      if (
        (bus === 'music' && (music >= this._maxMusic || this._voices.size >= this._maxVoices - 10)) ||
        (bus === 'sfx' && this._voices.size >= this._maxVoices - 6) ||
        (bus === 'ambience' && this._voices.size >= this._maxVoices - 16)
      ) {
        this.stats.dropped++;
        return false;
      }
      if (this._voices.size < this._maxVoices) return true;
      const victim =
        Array.from(this._voices).find((v) => v.bus === 'ambience') ||
        Array.from(this._voices).find((v) => v.bus === 'music') ||
        Array.from(this._voices).find((v) => v.bus === 'sfx');
      if (victim && (bus === 'ui' || bus === 'warning')) {
        this._stopVoice(victim);
        return true;
      }
      this.stats.dropped++;
      return false;
    }
    _track(source, nodes, bus, end, gain) {
      const voice = { source, nodes, bus, end, gain, stopped: false };
      source.onended = () => this._forget(voice);
      this._voices.add(voice);
      this.stats.peakVoices = Math.max(this.stats.peakVoices, this._voices.size);
      return voice;
    }
    _forget(v) {
      if (!this._voices.delete(v)) return;
      v.source.onended = null;
      for (const node of v.nodes)
        try {
          node.disconnect();
        } catch (_) {}
      if (this._engine === v) this._engine = null;
      if (this._flame === v) this._flame = null;
      if (this._weaponMechanism === v) this._weaponMechanism = null;
      if (this._ambience === v) this._ambience = null;
    }
    _stopVoice(v) {
      if (!v || v.stopped) return;
      v.stopped = true;
      try {
        v.source.stop(this.context?.currentTime || 0);
      } catch (_) {}
      this._forget(v);
    }
    _stopVoices(bus) {
      for (const v of Array.from(this._voices)) if (!bus || v.bus === bus) this._stopVoice(v);
    }
    _route(node, nodes, bus, pan) {
      if (this.context.createStereoPanner && Math.abs(pan) > 0.002) {
        const p = this.context.createStereoPanner();
        p.pan.value = clamp(pan, -0.85, 0.85);
        node.connect(p);
        p.connect(this._buses[bus]);
        nodes.push(p);
      } else node.connect(this._buses[bus]);
    }
    _sample(name, o = {}) {
      const bus = o.bus || 'sfx';
      if (!this._canPlay(bus === 'ui') || !this._buffers[name] || !this._reserve(bus)) return null;
      if (bus !== 'music' && this.volume.sfx <= 0) return null;
      const c = this.context,
        buffer = this._buffers[name],
        rate = clamp(finite(o.rate, 1), 0.4, 2.4);
      const at = Math.max(c.currentTime, finite(o.at, c.currentTime)) + clamp(finite(o.delay), 0, 3);
      const gain = c.createGain(),
        source = c.createBufferSource(),
        nodes = [source, gain];
      source.buffer = buffer;
      source.playbackRate.setValueAtTime(rate, at);
      gain.gain.setValueAtTime(clamp(finite(o.volume, 0.3) * (bus === 'sfx' ? this._gain : 1), 0, 0.8), at);
      source.connect(gain);
      this._route(gain, nodes, bus, clamp(finite(o.pan, bus === 'sfx' ? this._pan : 0), -0.85, 0.85));
      const voice = this._track(source, nodes, bus, at + buffer.length / buffer.sampleRate / rate + 0.01, gain);
      voice.sample = name;
      source.start(at);
      source.stop(voice.end);
      this.stats.sourcesStarted++;
      return voice;
    }
    _tone(o = {}) {
      const bus = o.bus || 'sfx';
      if (!this._canPlay(bus === 'ui') || !this._reserve(bus)) return null;
      if (bus !== 'music' && this.volume.sfx <= 0) return null;
      const c = this.context,
        at = Math.max(c.currentTime, finite(o.at, c.currentTime)) + clamp(finite(o.delay), 0, 3);
      const duration = clamp(finite(o.duration, 0.15), 0.02, 1.5),
        volume = clamp(finite(o.volume, 0.045), 0, 0.25);
      const source = c.createOscillator(),
        gain = c.createGain(),
        nodes = [source, gain];
      source.type = o.wave || 'sine';
      source.frequency.setValueAtTime(clamp(finite(o.f, 440), 20, 16000), at);
      if (o.end !== undefined)
        source.frequency.exponentialRampToValueAtTime(clamp(finite(o.end, o.f), 20, 16000), at + duration * 0.9);
      let tail = source;
      if (o.cutoff) {
        const f = c.createBiquadFilter();
        f.type = 'lowpass';
        f.Q.value = 0.6;
        f.frequency.setValueAtTime(clamp(finite(o.cutoff, 2200), 40, 16000), at);
        if (o.endCutoff) f.frequency.exponentialRampToValueAtTime(clamp(o.endCutoff, 40, 16000), at + duration);
        source.connect(f);
        tail = f;
        nodes.push(f);
      }
      tail.connect(gain);
      gain.gain.setValueAtTime(0.00001, at);
      gain.gain.linearRampToValueAtTime(
        volume * (bus === 'sfx' ? this._gain : 1),
        at + clamp(finite(o.attack, 0.004), 0.001, duration * 0.4)
      );
      gain.gain.exponentialRampToValueAtTime(0.00001, at + duration);
      this._route(gain, nodes, bus, clamp(finite(o.pan) + (bus === 'sfx' ? this._pan : 0), -0.85, 0.85));
      const voice = this._track(source, nodes, bus, at + duration + 0.015, gain);
      source.start(at);
      source.stop(voice.end);
      this.stats.sourcesStarted++;
      return voice;
    }
    _notes(notes, gap, duration, volume, options = {}) {
      for (let i = 0; i < notes.length; i++)
        this._tone({ ...options, f: hz(notes[i]), duration, volume, delay: finite(options.delay) + i * gap });
    }
    _say(text) {
      if (
        !this.voicesEnabled ||
        !this._canPlay() ||
        this.volume.sfx <= 0 ||
        !root.speechSynthesis ||
        !root.SpeechSynthesisUtterance
      )
        return;
      const now = this.context.currentTime;
      if (!this._allow('speech', 1.25)) return;
      try {
        const voices = root.speechSynthesis.getVoices?.() || [];
        const voice = voices.find((v) => /^de[-_]/i.test(v.lang) && v.localService !== false);
        if (!voice) return; // No network voice fetch, and text remains visible in the UI.
        this._cancelSpeech();
        const line = new root.SpeechSynthesisUtterance(text);
        line.lang = 'de-DE';
        line.voice = voice;
        line.rate = 1.13;
        line.pitch = 0.88;
        line.volume = clamp(this.volume.master * this.volume.sfx * 0.66, 0, 1);
        this._speechActive = true;
        line.onend = line.onerror = () => {
          this._speechActive = false;
        };
        root.speechSynthesis.speak(line);
        this._duck(0.38, 1.1);
      } catch (_) {}
    }
    _cancelSpeech() {
      try {
        if (root.speechSynthesis && this._speechActive) root.speechSynthesis.cancel();
      } catch (_) {}
      this._speechActive = false;
    }
    dispose() {
      if (this._disposed) return;
      this._disposed = true;
      this._stopMusic();
      this._stopVoices();
      this._stopEngine();
      this._stopFlame(true);
      this._cancelSpeech();
      const c = this.context;
      if (c) {
        if (c.removeEventListener) c.removeEventListener('statechange', this._stateChange);
        else c.onstatechange = null;
        for (const n of [...Object.values(this._buses || {}), this._compressor, this._softClip, this._master])
          try {
            n?.disconnect();
          } catch (_) {}
        try {
          const closing = c.close();
          if (closing?.catch) closing.catch(() => {});
        } catch (_) {}
      }
      this.context = null;
      this.unlocked = false;
      this._game = null;
      this._buffers = Object.create(null);
      this._buses = null;
    }
    destroy() {
      this.dispose();
    }
  }
  MetalAudio.synthesize = synthesize;
  MetalAudio.themes = THEMES;
  root.MetalAudio = MetalAudio;
})(typeof window !== 'undefined' ? window : globalThis);

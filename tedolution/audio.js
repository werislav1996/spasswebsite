import { soundField, surfaceSound, entranceSound } from './acoustics.js';
import { orchestra, mechanism, weaponSound } from './soundscape.js';
// Melodieintervalle, Bassgang und Vierteltempo pro Schauplatz bzw. Gefechtslage.
export const score = {
  hangar: [58, [0, -5, -2, -7], [7, 12, 10, 8, 7, 3, 5, 2]],
  landing: [66, [0, 0, -4, -5], [12, 7, 5, 7, 3, 2, 0, -2]],
  church: [72, [0, -4, -5, -7], [7, 8, 12, 15, 14, 12, 8, 7]],
  vesper: [116, [0, 1, -2, -1], [12, 13, 7, 8, 1, 7, 6, 1]],
  iron: [102, [0, -3, -7, -2], [0, 7, 0, 3, 10, 0, 7, 5]],
  ash: [92, [0, -5, -1, 1], [12, 8, 7, 1, 7, 8, 5, 1]],
  bridge: [84, [0, -2, -7, -4], [0, 5, 7, 12, 10, 8, 3, 5]],
  dome: [76, [0, -7, 1, -5], [0, 1, 7, 8, 1, 8, 13, 12]],
  gromm: [124, [0, 0, -3, -5], [0, 3, 6, 7, 0, 10, 6, 3]],
  vorax: [132, [0, -1, -5, -4], [0, 1, 8, 7, 6, 1, 12, 13]],
  malachor: [116, [0, -4, -2, 1], [12, 19, 18, 13, 12, 8, 7, 1]],
  victory: [78, [0, -5, -3, 0], [0, 4, 7, 12, 16, 19, 14, 12]],
  defeat: [46, [0, -4, -5, -7], [12, 10, 7, 3, 2, 1, 0, -5]],
};
export function sound(options) {
  let instruments,
    servo,
    actor = '',
    onset = 0,
    voiceOutput,
    activeVoice,
    voiceToken = 0,
    spoken = 0;
  const clips = new Map();
  const source = fetch(new URL('./radio.bin', import.meta.url))
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .catch(() => null);
  async function speak(line, block) {
    stopVoice();
    if (!ac || !block || !options.voice) return;
    const token = voiceToken;
    try {
      const archive = await source;
      if (!archive || token !== voiceToken) return;
      if (!clips.has(line)) {
        const [offset, length] = block;
        const buffer = await ac.decodeAudioData(archive.slice(offset, offset + length));
        if (clips.size >= 12) clips.delete(clips.keys().next().value);
        clips.set(line, buffer);
      }
      if (token !== voiceToken) return;
      const clip = node('BufferSource', voiceOutput);
      clip.buffer = clips.get(line);
      clip.onended = () => {
        clip.disconnect();
        if (activeVoice === clip) activeVoice = null;
      };
      activeVoice = clip;
      actor = line.split('|')[0].toLowerCase();
      onset = ac.currentTime;
      clip.start(onset);
      spoken++;
    } catch {
      /* Der Funktext bleibt auch bei deaktiviertem MP3-Decoder verfügbar. */
    }
  }
  function articulation() {
    if (!activeVoice) return { actor: '', level: 0 };
    const buf = activeVoice.buffer,
      pcm = buf.getChannelData(0);
    const at = Math.max(0, Math.floor((ac.currentTime - onset) * buf.sampleRate));
    const end = Math.min(pcm.length, at + Math.ceil(buf.sampleRate * 0.044));
    let sum = 0,
      weight = 0;
    for (let i = at; i < end; i += 4) {
      sum += pcm[i] * pcm[i];
      weight++;
    }
    return { actor, level: Math.min(1, Math.sqrt(sum / Math.max(1, weight)) * 4.4) };
  }
  function stopVoice() {
    voiceToken++;
    if (activeVoice) {
      activeVoice.stop();
      activeVoice = null;
    }
  }
  let ac,
    master,
    fx,
    music,
    echo,
    noise,
    organ,
    brass,
    next = 0,
    beat = 0,
    key = '',
    loud = 0,
    stack = 0,
    paused = false;
  function node(type, dest) {
    const n = ac['create' + type]();
    n.connect(dest);
    return n;
  }
  function unlock() {
    if (!window.AudioContext) return;
    if (ac) {
      if (!paused && ac.state === 'suspended') ac.resume();
      return;
    }
    ac = new AudioContext();
    master = node('DynamicsCompressor', ac.destination);
    master.threshold.value = -18;
    master.ratio.value = 7;
    const band = node('BiquadFilter', master);
    band.type = 'lowpass';
    band.frequency.value = 5400;
    voiceOutput = node('Gain', band);
    voiceOutput.gain.value = options.voice;
    music = node('Gain', master);
    fx = node('Gain', master);
    echo = node('Delay', master);
    echo.delayTime.value = 0.164;
    const send = node('Gain', echo);
    send.gain.value = 0.17;
    fx.connect(send);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const wave = (values) =>
      ac.createPeriodicWave(new Float32Array(values.length), Float32Array.from(values));
    organ = wave([0, 1, 0.55, 0.08, 0.38, 0.15, 0.01, 0.08, 0.1]);
    brass = wave([0, 1, 0.68, 0.42, 0.24, 0.23, 0.15, 0.08, 0.04]);
    instruments = orchestra(ac, music);
    servo = mechanism(ac, fx, noise);
    volume(false);
  }
  function volume(duck, quiet = false) {
    if (!ac) return;
    voiceOutput.gain.setTargetAtTime(options.voice, ac.currentTime, 0.05);
    music.gain.setTargetAtTime(options.music * (quiet ? 0.055 : duck ? 0.32 : 0.76), ac.currentTime, 0.18);
    fx.gain.setTargetAtTime(options.volume, ac.currentTime, 0.035);
  }
  function voice(dest, shape, hz, to, duration, gain, t, attack = 0.004) {
    const env = node('Gain', dest);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gain, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    let source;
    if (shape === 'noise') {
      const filter = node('BiquadFilter', env);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(hz, t);
      filter.frequency.exponentialRampToValueAtTime(to, t + duration);
      source = node('BufferSource', filter);
      source.buffer = noise;
      source.loop = true;
    } else {
      source = node('Oscillator', env);
      if (typeof shape === 'string') source.type = shape;
      else source.setPeriodicWave(shape);
      source.frequency.setValueAtTime(hz, t);
      source.frequency.exponentialRampToValueAtTime(to, t + duration);
    }
    source.start(t);
    source.stop(t + duration + 0.005);
    source.onended = () => {
      source.disconnect();
      env.disconnect();
    };
  }
  function update(theme, intensity, radio, room, player, quiet = false) {
    if (!ac || paused) return;
    const now = ac.currentTime;
    volume(radio, quiet);
    servo(player);
    if (key !== theme) {
      key = theme;
      next = now + 0.03;
      beat = 0;
    }
    echo.delayTime.setTargetAtTime(room ? 0.265 : 0.117, now, 0.12);
    const [tempo, bass, notes] = score[theme] || score.hangar,
      half = 30 / tempo;
    next = Math.max(now, next);
    while (next < now + 0.16) {
      const n = beat % 32,
        base = 36.71 * 2 ** (bass[n >> 3] / 12),
        chord = theme === 'victory' ? 4 : 3;
      instruments.bar(key, beat, next, half, base, notes, intensity);
      if (n % 8 === 0) {
        for (const interval of [0, 12, 19, 24, 24 + chord]) {
          const hz = base * 2 ** (interval / 12);
          voice(music, organ, hz, hz * 1.001, half * 11, interval ? 0.045 : 0.115, next, half * 0.65);
        }
        voice(music, 'noise', 175, 55, half * 9, 0.16, next, 0.28);
      }
      if (!(n % 4)) {
        const hz = 146.83 * 2 ** (notes[n >> 2] / 12);
        voice(music, organ, hz, hz, half * 5, 0.066, next, 0.12);
        voice(music, brass, hz * 0.499, hz * 0.501, half * 4, 0.04 + intensity * 0.025, next, 0.14);
        voice(music, 'triangle', hz * 1.003, hz, half * 6, 0.038, next, 0.32);
      }
      if (intensity > 0.2 && (n % 4 === 0 || n % 8 === 7 || (intensity > 0.75 && n % 2 === 0))) {
        voice(music, 'sine', 109, 29, 0.58, 0.24, next);
        voice(music, 'noise', 490, 65, 0.42, 0.18, next);
      }
      if (intensity > 0.46) {
        const hz = base * [2, 3, 4, 3][n % 4];
        voice(music, brass, hz, hz, 0.34, 0.052, next, 0.026);
      }
      if (n === 13 || n === 27) {
        voice(fx, 'noise', 118, 44, 2, 0.19, next);
        voice(fx, 'sine', 57, 26, 1.3, 0.08, next);
      }
      next += half;
      beat++;
    }
  }
  function event(e, listener) {
    if (!ac || paused || !options.volume) return;
    const t = ac.currentTime,
      type = e.type,
      w = e.weapon ?? 0;
    if (t - loud > 0.08) {
      stack = 0;
      loud = t;
    }
    if (
      ![
        'contact',
        'impact',
        'entrance',
        'shot',
        'step',
        'land',
        'vaultContact',
        'explode',
        'melee',
        'finisher',
        'parry',
        'break',
        'armor',
        'special',
        'warn',
        'reload',
        'death',
        'hit',
        'radio',
        'use',
        'phase',
        'empty',
        'revive',
        'evade',
        'select',
        'pickup',
        'heal',
      ].includes(type)
    )
      return;
    const { gain: distance, pan: balance, local, warn, r } = soundField(e, listener);
    if (type === 'warn' && !warn) return;
    if (type === 'step' && !local && (!(e.unit?.spec?.boss || e.unit?.height > 2.45) || r > 20)) return;
    if (type === 'hit' && !local && e.target !== listener && r > 8) return;
    if (type === 'impact' && !local && r > 39) return;
    if (!local && !warn) {
      if (stack >= 6 && !(e.target === listener || e.unit === listener)) return;
      if (stack >= 10 && type !== 'contact' && type !== 'break') return;
      stack++;
    }
    const pan = node('StereoPanner', fx);
    pan.pan.value = balance;
    const tone = (a, b, d, v, shape = 'sine', wait = 0) => voice(pan, shape, a, b, d, v * distance, t + wait);
    const hiss = (a, b, d, v, wait = 0) => tone(a, b, d, v, 'noise', wait);
    if (type === 'entrance') {
      entranceSound(e.cue, tone, hiss, brass);
    } else if (['shot', 'melee', 'finisher', 'reload', 'contact'].includes(type)) {
      weaponSound(e, w, tone, hiss, brass);
    } else if (type === 'step' && !local) {
      const stone = e.unit.team === 'vesper';
      const size = e.unit.spec?.boss ? 1 : 0.57;
      tone(stone ? 93 : 117, 29, 0.42, 0.46 * size);
      hiss(stone ? 1550 : 960, 87, 0.31, 0.41 * size);
      if (!stone) tone(399, 152, 0.205, 0.16 * size, 'triangle', 0.072);
    } else if (type === 'vaultContact') {
      surfaceSound(e, tone, hiss);
    } else if (type === 'step' || type === 'land') {
      const drive = type === 'land' ? 1.42 : e.unit?.sprinting ? 1.27 : 1;
      tone(96, 26, 0.31, 0.28 * drive);
      hiss(850, 360, 0.17, 0.16 * drive, 0.089);
      tone(143, 251 * drive, 0.17, 0.041, 'triangle', 0.135);
      hiss(620, 120, 0.17, 0.29);
      hiss(4800, 680, 0.13, 0.16, 0.06);
      tone(244, 110, 0.17, 0.048, 'triangle', 0.085);
    } else if (type === 'explode' && e.radius < 1.1) {
      tone(197, 84, 0.086, 0.095);
      hiss(4100, 860, 0.1, 0.16);
    } else if (type === 'explode' || type === 'phase') {
      tone(95, 21, 1.3, 0.56);
      hiss(1750, 48, 1.4, 0.86);
    } else if (type === 'death') {
      const f = { ash: 190, iron: 88, vesper: 670 }[e.unit?.team] || 133;
      tone(f, f * 0.24, 0.45, 0.18, brass);
      hiss(f * 4, 77, 0.46, 0.33);
    } else if (type === 'warn') {
      if (e.target === listener && e.unit?.telegraph) {
        tone(e.heavy ? 155 : 930, e.heavy ? 69 : 1430, 0.36, 0.54, 'triangle');
        tone(625, 200, 0.26, 0.3, 'sine', 0.11);
      }
    } else if (['hit', 'break', 'impact'].includes(type)) {
      surfaceSound(e, tone, hiss);
    } else if (type === 'radio' || type === 'empty') {
      hiss(3600, 1800, 0.15, 0.14);
      tone(960, 740, 0.056, 0.06);
    } else {
      tone(type === 'select' ? 370 : 215, type === 'select' ? 244 : 849, 0.32, 0.12, 'triangle');
      hiss(3500, 400, 0.21, 0.14);
    }
  }
  function pause(value) {
    paused = value;
    if (ac) value ? ac.suspend() : ac.resume();
  }
  return {
    unlock,
    event,
    update,
    pause,
    speak,
    stopVoice,
    articulation,
    get sectionCount() {
      return instruments?.count || 0;
    },
    get spoken() {
      return spoken;
    },
    get context() {
      return ac;
    },
  };
}

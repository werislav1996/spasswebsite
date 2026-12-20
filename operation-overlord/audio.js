import { dialogueCues } from './dialogue.js';
import { voices } from './cues.js';
import { media } from './media.js';
import { clamp, dist } from './campaign.js';
// Bank voice, body (Hz and seconds), near-field cutoff, optional steel strike.
// Keep the original reports tied to the gun, independent of arsenal ordering.
// Grenades use the pull/release cues and the explosion, never a muzzle report.
const reports = {
  garand:      [0, 57, .14, 1200],
  thompson:    [1, 60, .175, 1320, 1.17],
  carbine:     [2, 63, .21, 1440],
  bar:         [3, 66, .245, 1560],
  springfield: [4, 69, .14, 1680, 1.17],
  colt:        [5, 72, .175, 1800],
  bazooka:     [6, 75, .21, 1920],
  m1919:       [7, 78, .245, 2040, 1.17],
  m2:          [8, 81, .14, 2160],
  k98:        [10, 87, .21, 2400, 1.17],
  mp40:       [11, 90, .245, 2520],
  mg34:       [12, 93, .14, 2640],
  mg42:       [13, 96, .175, 2760, 1.17],
  g43:        [14, 99, .21, 2880],
  p38:         [8, 138, .11, 3800, 1.46],
  schreck:     [9, 52, .31, 940],
  flak:        [2, 46, .29, 1950],
};

// The score and engine beds are synthesized. One shared context for field effects, local clips and radio.
export function sound(g) {
  let ctx,
    bus,
    filter,
    foley,
    distant,
    ducked = false,
    noise,
    bed,
    motor,
    rumble,
    wind,
    rain,
    music,
    beat = 0,
    next = 0,
    listener,
    lastEngine = 0;
  const reels = {};
  const rates = { Ted: 0.96, Martin: 1, Owen: 1.035, Baker: 0.9, Cole: 1.08 };
  let voice, pending, mouth;
  function silence() {
    if (voice) {
      voice.stop();
      voice = null;
    }
    pending = null;
  }
  function speak(line) {
    const reel = dialogueCues[line] ? 'squad' : 'voices';
    const cue = dialogueCues[line] || voices[line];
    if (!g.opts.voices || g.fast || !cue) return;
    silence();
    if (!reels[reel]) {
      pending = line;
      return;
    }
    const [offset, duration] = cue,
      speaker = line.split('|')[0],
      radio = ['Funker', 'Cole', 'Offizier'].includes(speaker);
    const n = (voice = ctx.createBufferSource()),
      gain = ctx.createGain();
    n.buffer = reels[reel];
    n.playbackRate.value = rates[speaker] || 1.04;
    gain.gain.value = 0.97;
    n.connect(gain);
    if (radio) {
      const eq = ctx.createBiquadFilter();
      eq.type = 'bandpass';
      eq.frequency.value = 1420;
      eq.Q.value = 0.64;
      gain.connect(eq);
      eq.connect(bus);
    } else gain.connect(bus);
    if (speaker === 'Ted') {
      mouth ??= ctx.createAnalyser();
      mouth.fftSize = 256;
      n.connect(mouth);
    }
    n.start(0, offset, duration);
  }
  const samples = {},
    attack = {},
    hits = [],
    feedback = boardingFeedback(THREE);
  function start() {
    if (ctx) {
      ctx.resume();
      return;
    }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    ctx = new Context();
    for (const reel of ['voices', 'squad']) {
      media[reel]()
        .then((b) => ctx.decodeAudioData(b))
        .then((decoded) => {
          reels[reel] = decoded;
          if (pending && g.playing && g.s.dialog?.until > g.s.t) speak(pending);
        })
        .catch(() => {
          /* The subtitles still work if a reel is unavailable. */
        });
    }
    bus = ctx.createGain();
    bus.gain.value = g.opts.volume / 100;
    const limiter = ctx.createDynamicsCompressor();
    bus.connect(limiter);
    limiter.connect(ctx.destination);
    filter = ctx.createBiquadFilter();
    filter.frequency.value = 18000;
    filter.connect(bus);
    // Each bank owns a bounded voice pool and its own variation counters.
    // A volley on the beach must not steal the player's next attack or cue.
    foley = boardingFoley(ctx, filter);
    distant = boardingFoley(ctx, filter);
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    for (const name of [
      'step0',
      'step1',
      'step2',
      'clink',
      'water',
      'wood',
      'relay',
      'engine',
      'crack',
      'bell',
      'creak',
      'paper',
      'door',
      'pass',
      'clunk',
      'slide',
      'bird',
    ]) {
      const raw = window.TED_SOUNDS?.[name];
      if (!raw) continue;
      const bytes = Uint8Array.from(atob(raw), (ch) => ch.charCodeAt(0));
      ctx
        .decodeAudioData(bytes.buffer)
        .then((b) => {
          samples[name] = b;
          // Keep the normal clips intact for ambient use. Only close contacts
          // and sharp attacks skip the MP3 lead-in (42–61 ms in Chrome).
          if (['clink', 'clunk', 'slide', 'crack'].includes(name)) {
            const onset = b.getChannelData(0).findIndex(x => Math.abs(x) > .01);
            attack[name] = Math.max(0, onset / b.sampleRate - .002);
          }
        })
        .catch(() => {});
    }
    hits.push(feedback.clip(ctx, false, false), feedback.clip(ctx, true, true));
    music = ctx.createGain();
    music.connect(bus);
    function loop(type, hz) {
      const node = type ? ctx.createOscillator() : ctx.createBufferSource(),
        amp = ctx.createGain(),
        low = ctx.createBiquadFilter();
      if (type) {
        node.type = type;
        node.frequency.value = hz;
      } else {
        node.buffer = noise;
        node.loop = true;
      }
      low.frequency.value = type ? 145 : hz;
      amp.gain.value = 0;
      node.connect(low);
      low.connect(amp);
      amp.connect(filter);
      node.start();
      return { node, vol: amp.gain };
    }
    bed = loop(null, 680);
    wind = loop(null, 224);
    rain = loop(null, 4200);
    motor = loop('sawtooth', 54);
    rumble = loop('triangle', 35);
  }
  function spatial(source, pos) {
    if (!pos || !listener) {
      source.connect(filter);
      return;
    }
    const p = ctx.createPanner();
    p.panningModel = 'equalpower';
    p.refDistance = 6;
    p.rolloffFactor = 0.88;
    const dx = pos.x - listener.x,
      dz = pos.z - listener.z,
      dy = pos.y - listener.y,
      cs = Math.cos(listener.yaw),
      sn = Math.sin(listener.yaw);
    p.setPosition(dx * cs + dz * sn, dy, dz * cs - dx * sn);
    source.connect(p);
    p.connect(filter);
  }
  const effects = new Set(), contacts = new Set();
  function track(node, group) {
    group.add(node);
    node.onended = () => group.delete(node);
  }
  function stopGroup(group) {
    for (const node of group) node.stop();
    group.clear();
  }
  function tone(hz, len, amp, type = 'sine', delay = 0, pos, score = false) {
    if (!ctx || g.fast) return;
    const at = ctx.currentTime + delay,
      n = ctx.createOscillator(),
      gain = ctx.createGain();
    n.type = type;
    n.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(amp, at + (score ? Math.min(0.29, len * 0.27) : 0.006));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + len);
    n.connect(gain);
    if (score) gain.connect(music);
    else spatial(gain, pos);
    if (!score) track(n, effects);
    n.start(at);
    n.stop(at + len);
  }
  function play(buffer, vol = 1, rate = 1, pos, duration, cut = 15000, group = effects, offset = 0) {
    if (!buffer || !ctx || g.fast) return;
    const n = ctx.createBufferSource(),
      gain = ctx.createGain(),
      low = ctx.createBiquadFilter();
    n.buffer = buffer;
    n.playbackRate.value = rate;
    gain.gain.value = vol;
    low.frequency.value = cut;
    n.connect(low);
    low.connect(gain);
    spatial(gain, pos);
    track(n, group);
    if (duration) {
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      n.start(0, Math.random(), duration);
    } else n.start(0, offset);
  }
  const sample = (name, vol = 0.37, rate = 1, pos) => play(samples[name], vol, rate, pos);
  function strike(name, vol, rate, pos, group) {
    play(samples[name], vol, rate, pos, undefined, 15000, group, attack[name]);
  }
  function impact(pos, mat) {
    if (!ctx || g.fast) return;
    if (mat === 'metal') return sample('clink', .38, .79 + Math.random() * .32, pos);
    if (mat === 'water') return sample('water', .28, 1.47, pos);
    if (mat === 'wood') return sample('crack', .24, 1.28, pos);
    const sand = mat === 'earth' || mat === 'sand';
    play(noise, sand ? .25 : .45, sand ? .72 : 1.26, pos, sand ? .21 : .12, sand ? 1300 : 4700);
  }
  function shot(id, pos, hostile = false, own = !pos) {
    if (!foley || g.fast || !reports[id]) return;
    const [voice, hz, decay, cut, steel] = reports[id];
    listener = g.s?.p ?? listener;
    const d = pos && listener ? Math.hypot(pos.x - listener.x, pos.z - listener.z, pos.y - listener.y) : 0;
    const pan = d
      ? clamp(
          ((pos.x - listener.x) * Math.cos(listener.yaw) + (pos.z - listener.z) * Math.sin(listener.yaw)) / d,
          -1,
          1
        )
      : 0;
    const inside = g.s?.inside;
    const room = inside ? (id === 'flak' || id === 'schreck' ? 'tower' : 'cabin') : 'apron';
    // The operator's weapon still pans from the actual muzzle on a mount.
    // Reserve the shorter alternate takes for two additional actions. Layer
    // their own sharp attack in front of the softer mechanical component.
    const alternate = id === 'p38' || id === 'flak';
    (own ? foley : distant).play(voice, room, inside && !own ? d * 1.6 : d, pan, alternate);
    if (id === 'p38') strike('crack', .26, 1.69, pos);
    if (id === 'flak') strike('crack', .46, .82, pos);
    if (id === 'mg42' || id === 'm2' || id === 'm1919')
      play(noise, pos ? .63 : .41, .86, pos, .23, hostile ? 2200 : 1500);
    if (inside && own) tone(id === 'p38' ? 492 : id === 'schreck' ? 188 : 331, .32, .064, 'triangle', .046);
    tone(hz, decay, id === 'flak' ? .41 : .16, 'triangle', 0, pos);
    if (own && !pos) {
      play(noise, .31, 1, null, id === 'schreck' ? .29 : .1, cut);
      if (steel) sample('clink', .08, steel);
    }
  }
  function boom(pos) {
    if (!ctx) return;
    play(noise, 2.6, 0.76, pos, 1.8, 382);
    tone(46, 1.65, 1.1, 'sine', 0, pos);
    tone(68, 0.88, 0.77, 'triangle', 0.03, pos);
    if (!g.fast && listener && dist(listener, pos) < 10) {
      filter.frequency.cancelScheduledValues(ctx.currentTime);
      filter.frequency.setTargetAtTime(430, ctx.currentTime, 0.015);
      filter.frequency.setTargetAtTime(18000, ctx.currentTime + 0.7, 0.52);
      tone(2200, 1.28, 0.022);
    }
  }
  function ping() {
    for (const [f, v] of [
      [1830, 0.33],
      [2710, 0.18],
      [3670, 0.12],
      [4882, 0.066],
    ])
      tone(f, 0.85, v, 'sine', 0.045);
    sample('clink', 0.32, 1.27);
  }
  function step(surface) {
    if (!ctx) return;
    const i = Math.floor(Math.random() * 3);
    if (surface === 'water') sample('water', 0.3, 1.3 + i * 0.13);
    if (surface === 'metal') sample('clunk', 0.25, 1 + i * 0.1);
    if (surface === 'wood') sample('step' + i, 0.22);
    if (surface === 'grass' || surface === 'sand')
      play(noise, 0.28, 1, null, 0.24, surface === 'grass' ? 2300 : 800);
    if (surface === 'concrete') {
      sample('step' + i, .33, .84);
      if (g.s.inside) tone(168 + i * 12, .24, .057, 'triangle', .067);
    }
    tone(84 + i * 7, 0.135, 0.09, 'triangle');
  }
  function update(s, muted = false) {
    if (!ctx || ctx.state !== 'running' || g.fast) return;
    const t = ctx.currentTime,
      p = s?.p;
    listener = p;
    const sea = !s || p.z > -130,
      driving = s?.mount === 'rear',
      intensity = s?.movie === 'intro' ? clamp((s.filmTime - 9) / 56) : s?.tension || 0,
      combat = intensity > 0.54;
    const closing = s?.movie === 'outro' || s?.movie === 'relief';
    bus.gain.setTargetAtTime(((muted ? 0.24 : 1) * g.opts.volume) / 100, t, 0.09);
    bed.vol.setTargetAtTime(sea ? 0.13 + 0.056 * Math.sin(t * 1.61) : 0.001, t, 0.7);
    wind.vol.setTargetAtTime(s?.inside ? .028 : .11, t, 0.5);
    rain.vol.setTargetAtTime(s?.ch === 11 ? (s.inside ? 0.024 : 0.088) : sea ? 0.017 : 0.001, t, 0.5);
    motor.vol.setTargetAtTime(driving ? 0.105 : s?.ch === 0 ? 0.082 : 0.001, t, 0.2);
    motor.node.frequency.setTargetAtTime(driving ? 73 + Math.sin(s.drive * 0.18) * 11 : 42, t, 0.14);
    rumble.vol.setTargetAtTime(combat ? 0.066 : 0.01, t, 0.5);
    const speaking = s?.dialog?.until > s?.t;
    if (speaking !== ducked) {
      ducked = speaking;
      distant.duck(speaking);
    }
    const underSpeech = speaking ? 0.48 : 1;
    const volume = closing ? 0.31 : s?.quiet ? 0.14 : 0.46 + 0.26 * intensity;
    music.gain.setTargetAtTime(g.opts.music ? volume * underSpeech : 0, t, 0.29);
    if (t > next) {
      next = t + (closing ? 0.93 : 0.82 - intensity * 0.46);
      const base = [73.42, 65.41, 58.27, 65.41, 73.42, 87.31, 82.41, 65.41][Math.floor(beat / 4) % 8];
      if (!(beat % 4)) {
        tone(base, 4.8, 0.085, 'triangle', 0, null, true);
        tone(base * 1.5, 4.1, 0.06, 'sine', 0, null, true);
      }
      if (combat && !closing) {
        if (intensity > 0.84) {
          tone(base * 3, 0.47, 0.04, 'triangle', 0.17, null, true);
          tone(base * 0.5, 0.7, 0.12, 'sine', 0, null, true);
        }
        tone(base * 0.72, 0.34, 0.18, 'triangle', 0, null, true);
        tone(base * 2, 0.7, 0.045, 'triangle', 0.12, null, true);
      } else tone(base * [2, 3, 4, 3, 2, 2.5, 3, 4][beat % 8], 2.8, 0.042, 'sine', 0, null, true);
      beat++;
    }
    if (s && t > lastEngine) {
      lastEngine = t + 5;
      const v = s.vehicles.find((v) => v.speed && !v.destroyed && dist(v, p) < 50);
      if (v && !driving) sample('engine', 0.35, 0.65, v);
      if (s.ch > 5 && Math.random() < 0.25) sample('bird', 0.06);
    }
  }
  function radio() {
    if (!ctx) return;
    play(noise, 0.08, 1, null, 0.32, 2000);
    tone(740, 0.094, 0.034);
  }
  const levels = new Float32Array(256);
  return {
    articulation() {
      if (!mouth || !voice || !g.opts.voices) return null;
      mouth.getFloatTimeDomainData(levels);
      let rms = 0;
      for (const x of levels) rms += x * x;
      return clamp(Math.sqrt(rms / levels.length) * 7.5);
    },
    duration(line) {
      const cue = dialogueCues[line] || voices[line];
      return cue ? cue[1] / (rates[line.split('|')[0]] || 1.04) : 0;
    },
    start,
    speak,
    silence,
    get ready() {
      return !!reels.voices && !!reels.squad;
    },
    shot,
    impact,
    ping,
    step,
    boom,
    update,
    sample,
    contact: (name, vol, rate) => strike(name, vol, rate, null, contacts),
    cancelReload: () => stopGroup(contacts),
    radio,
    signal() {
      for (let j = 0; j < 5; j++) tone(j === 4 ? 930 : 740, 0.135, 0.055, 'sine', j * 0.22);
    },
    hit: (critical) => play(hits[+critical], 0.24),
    cue: (name) => {
      if (!g.fast) foley?.cue(0, name);
    },
    whizz() {
      if (!ctx || g.fast) return;
      tone(1630, .21, .058, 'sawtooth');
      play(noise, .12, .72, null, .59, 720);
      const now = ctx.currentTime;
      if (filter.frequency.value > 6000) {
        filter.frequency.setTargetAtTime(3100, now, .025);
        filter.frequency.setTargetAtTime(18000, now + .15, .28);
      }
    },
    stop: () => {
      foley?.stop();
      distant?.stop();
      stopGroup(contacts);
      stopGroup(effects);
      silence();
    },
  };
}

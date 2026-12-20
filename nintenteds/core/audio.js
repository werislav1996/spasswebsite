// NINTENTEDS · lokale Katzenaufnahmen und eigene Spielmusik. Quellen in AUDIO.md.
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
const rand = (a, b) => a + Math.random() * (b - a);
const levels = {master:.8, voice:.85, purr:.9, ambience:.55, toys:.75, music:.35, ui:.6};
const catClips = {
  m: ['katze_miau', .032, .71, .95], e: ['mew', .39, .87, .52],
  b: ['katze_betteln', .38, 2.15, .86], r: ['mrr', .039, .90, .34]
};
// Bevorzugte Aufnahme, Ausweichaufnahme, Tempo, Pegel, Frequenz am Ausklang, Höhenfilter.
const calls = {
  greet: ['m','e',1.04,.72,.99,6300], expect: ['b','m',.99,.84,1.02,6200],
  hungry: ['b','m',1.045,.91,.93,5500], question: ['e','m',1.02,.67,1.09,6700],
  sleepy: ['m','r',.91,.40,.93,2600], excited: ['e','m',1.07,.76,1.04,7800],
  attention: ['m','b',1.02,.87,1.03,6900], soft: ['e','r',.94,.31,.97,3600],
  happy: ['m','r',.995,.58,.97,5400], sad: ['m','b',.935,.62,.90,3900],
  trill: ['r','e',1.02,.62,1.015,4100], hello: ['r','m',1.055,.67,1.05,5300],
  chirrup: ['r','e',1.10,.72,1.035,6400], reply: ['r','m',1.01,.72,1.055,5700],
  query: ['r','e',.98,.39,1.095,4200]
};
const material = {
  // Pegel, Frequenz, Geschwindigkeit, Resonanz des Bodens
  wood: [.115,2400,1.42,172], tile: [.13,6200,1.65,275],
  grass: [.062,2200,1.18,125], rug: [.047,920,1.16,106],
  pillow: [.036,610,.92,85], sofa: [.055,800,1.02,94]
};
const clips = {
  // Varianten, Lautstärke, Geschwindigkeit, Filter, optionale Dauer
  lick: [['blob1','blob0'],.20,1.48,4700,.135],
  groom: [['bite3','bite1'],.14,1.39,3200,.19],
  wet: [['bite1','bite2','bite3'],.25,1.19,3900,.28],
  dry: [['crunch','bite1'],.30,1.33,6400,.42],
  drink: [['blob0','blob1'],.155,1.54,4200],
  swallow: [['blob0','blob1'],.16,.75,960],
  box: [['paper','slide'],.30,.84,4200], paper: [['paper','slide'],.34,1.22,6900],
  can: [['relay'],.57,.83,8500], pour: [['water'],.28,1.18,7700,1.04],
  ball: [['wood','wood2'],.29,1.25,3700], impact: [['wood2','wood'],.36,.92,2100],
  ring: [['wood','wood2'],.23,1.55,6600], roll: [['slide','paper'],.11,.77,2000],
  click: [['switch'],.25,1.34,6700], pop: [['drop2','drop1','drop0'],.106,1.96,7200,.16],
  bird: [['bird'],.24,1.02,9600], drop: [['drop1','drop0','drop2'],.067,1.16,6900]
};
const textures = {
  // Dauer, Mittenfrequenz, Güte, Pegel, Attack, Fall der Filterfrequenz
  breath: [.92,570,1,.017,.36,.65], sniff: [.16,2150,1.2,.051,.085,.57],
  yawn: [1.62,480,1.5,.091,.61,2.8], sleep: [1.14,280,1.5,.049,.52,1.3],
  scratch: [.24,1540,.64,.12,.025,.50], tree: [.4,1100,.56,.145,.044,1.68],
  brush: [.34,1970,.75,.067,.15,.55], feather: [.21,4050,.69,.043,.094,.48],
  rustle: [.32,2740,.95,.05,.04,.71], toy: [.24,935,.53,.097,.042,.43],
  jump: [.18,370,.44,.115,.042,3.3], thunder: [3.8,125,.73,.43,.24,.34]
};
const toys = new Set(['box','paper','ball','impact','ring','roll','pop','feather','rustle','toy','bell','mouse','squeak','spring','light']);
const outdoors = new Set(['bird','drop','thunder']);
export const soundNames = [...Object.keys(calls), ...Object.keys(clips), ...Object.keys(textures),
  'step','land','chatter','bell','mouse','squeak','spring','light','success','unlock'];

// Verwandte, aber unabhängig geführte Stimmen. Akkordwechsel pro 6/8-Takt.
const chords = [
  [48,55,62,64,67,72], [45,52,60,64,67,71], [41,48,57,62,64,69],
  [43,50,59,62,67,69], [50,57,60,65,69,72], [40,47,55,59,62,67]
];
// Tempo eines Achtels, Transposition, Stufenfolge, Melodie, Pause nach acht Takten.
const scores = {
  menu:      [.33,2,[0,2,4,3,1,2,3,0], [4,5,3,4,2,3,4,3],7],
  morning:   [.36,5,[2,0,4,3,2,0,3,0], [2,4,5,3,4,3,5,4],13],
  afternoon: [.39,0,[0,5,1,4,2,4,3,0], [3,4,2,4,5,4,3,2],19],
  play:      [.25,7,[0,3,1,2,4,3,2,0], [5,3,4,2,4,5,3,4],5],
  garden:    [.32,5,[2,3,1,5,2,4,3,0], [4,3,5,2,5,3,4,2],17],
  evening:   [.45,-2,[1,5,2,0,4,1,3,0],[3,2,4,3,5,4,3,2],24],
  sleep:     [.58,-5,[2,0,2,1,5,1,4,0],[3,2,3,2,4,3,2,3],39],
  album:     [.41,3,[0,2,1,5,4,3,2,0], [4,5,4,3,4,2,3,4],15]
};

// Einmal beim Dekodieren. Benachbarte 90-ms-Fenster gleichen nur die gröbsten Pegelunterschiede
// aus. Der schnelle Puls bleibt unangetastet, die Schleifennaht verwendet dieselbe Lautstärke.
function balancePurr(data, sampleRate) {
  const n = Math.ceil(data.length/(sampleRate*.09)), block = data.length/n;
  const gains = new Float32Array(n);
  for (let i=0;i<n;i++) {
    let energy=0;
    for (let j=Math.floor(i*block);j<Math.floor((i+1)*block);j++) energy+=data[j]*data[j];
    gains[i]=clamp((.048/Math.max(.008,Math.sqrt(energy/block)))**.57,.58,1.72);
  }
  const prev = i=>gains[(i+n)%n];
  const smoothed = i=>(prev(i-1)+2*prev(i)+prev(i+1))*.25;
  for (let i=0;i<n;i++) {
    const a=smoothed(i), b=smoothed(i+1);
    for (let j=Math.floor(i*block);j<Math.floor((i+1)*block);j++) {
      const f=j/block-i;
      data[j]*=a+(b-a)*f;
    }
  }
}

export function createAudio() {
  const gains = {...levels}, bus = {}, buffers = new Map(), last = {}, throttle = {};
  let ctx, mix, meters, spectrum, noise, compressor, cat, pan, wall, reflection, delay, roomTone;
  let vibrations, purrGain, air, rain, wind, activeVoice, lastCall, lastRoom = -1;
  let envelope, mic, micGeneration = 0, serial = 0, paused = false, duckUntil = 0;
  let suspending, breathPrev, breaths=0, lastBreath=-10, recording;
  let nextBird = 4, nextDrop = 2, nextStorm = 5, nextMusic = 0, music = '', beat = 0;
  let decoded = 0, failed = 0;
  const active = new Set(), waves = {};
  const gain = (out, value = 1) => {
    const n = ctx.createGain();
    n.gain.value = value;
    n.connect(out);
    return n;
  };
  const filter = (out, type, frequency, q = .7) => {
    const n = ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = frequency;
    n.Q.value = q;
    n.connect(out);
    return n;
  };
  function target(param, value, time = .05) {
    param.setTargetAtTime(value, ctx.currentTime, time);
  }
  function setVolumes(v = {}) {
    for (const k of Object.keys(gains)) {
      if (Number.isFinite(v[k])) gains[k] = clamp(v[k]);
      if (bus[k]) target(bus[k].gain, gains[k], .035);
    }
  }
  function load(name) {
    if (!buffers.has(name)) {
      const url = new URL('../assets/audio/' + name + '.mp3', import.meta.url);
      buffers.set(name, fetch(url).then(res => {
        if (!res.ok) throw Error(name);
        return res.arrayBuffer();
      }).then(bytes => ctx.decodeAudioData(bytes)).then(buffer => {
        decoded++;
        return buffer;
      }).catch(() => { failed++; return null; }));
    }
    return buffers.get(name);
  }
  function loop(buffer, out, offset = 0) {
    const n = ctx.createBufferSource();
    n.buffer = buffer;
    n.loop = true;
    n.connect(out);
    n.start(0, offset);
    return n;
  }
  function populate() {
    compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.knee.value = 9;
    compressor.ratio.value = 8;
    compressor.attack.value = .003;
    compressor.release.value = .18;
    // Als letzte Sicherung nach dem Kompressor erst oberhalb 0,64 weich begrenzen.
    const guard = ctx.createWaveShaper();
    guard.curve = Float32Array.from({length:4097}, (_,i) => {
      const x=i/2048-1, a=Math.abs(x);
      return a<=.64 ? x : Math.sign(x)*(.64+.28*Math.tanh((a-.64)/.28));
    });
    compressor.connect(guard).connect(ctx.destination);
    const split = ctx.createChannelSplitter(2);
    guard.connect(split);
    meters = [0,1].map(k => {
      const m = ctx.createAnalyser();
      m.fftSize=2048;
      split.connect(m,k,0);
      return m;
    });
    spectrum = new Float32Array(meters[0].fftSize);
    bus.master = gain(compressor, gains.master);
    wall = filter(bus.master, 'lowpass', 14000);
    pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    pan.connect(wall);
    cat = gain(pan);
    reflection = gain(bus.master, .06);
    delay = ctx.createDelay(.15);
    delay.delayTime.value = .027;
    delay.connect(filter(reflection,'lowpass',3300));
    cat.connect(delay);
    for (const k of ['voice','purr','ambience','toys','music','ui']) {
      bus[k] = gain(['voice','purr','toys'].includes(k) ? cat : bus.master, gains[k]);
    }
    mix = gain(bus.music);
    roomTone = gain(bus.ambience, 0);
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const values = noise.getChannelData(0);
    for (let i = 0; i < values.length; i++) values[i] = rand(-1,1);
    air = gain(roomTone, 0);
    rain = gain(roomTone, 0);
    wind = gain(roomTone, 0);
    const breeze = loop(noise, filter(air,'bandpass',430,.65));
    breeze.connect(filter(rain,'highpass',1700));
    const gust = loop(noise, filter(wind,'lowpass',460), .86);
    gust.playbackRate.value = .76;
    const harmonics = {
      piano: [1,.43,.18,.08,.039,.034,.007], pluck: [1,.41,.12,.18,.06,.055,.04,.025],
      felt: [1,.22,.11,.024], string: [1,.47,.29,.16,.079,.023], bell: [1,.08,.012,.21,.047,.011]
    };
    for (const [key, h] of Object.entries(harmonics)) {
      waves[key] = ctx.createPeriodicWave(new Float32Array(h.length + 1), Float32Array.from([0,...h]));
    }
    startPurr();
    // Kurzgeräusche mit sichtbarem Pfoten- oder Zungenkontakt laden, bevor die erste Aktion beginnt.
    for (const id of ['katze_miau','mrr','mew','step0','step1','step2','blob0','blob1','bite1','bite2','bite3','crunch','wood','wood2']) load(id);
  }

  function startPurr() {
    purrGain = gain(bus.purr, 0);
    const presence = filter(purrGain, 'peaking', 365, .94);
    presence.gain.value = 3.6;
    // Weiche, leicht unregelmässige Druckimpulse. Die kurzen Anteile bleiben auf kleinen Lautsprechern hörbar.
    const sr = ctx.sampleRate, pulse = ctx.createBuffer(1, sr * 4, sr), data = pulse.getChannelData(0);
    for (let i = 0; i < 100; i++) {
      const begin = Math.round(sr * (i * .04 + rand(0,.0022)));
      const power = rand(.69,1);
      for (let j = 0; j < sr * .031; j++) {
        const t = j / sr, damp = Math.exp(-t*135) * power * Math.min(1,t*1100);
        data[begin+j] = damp * (.088*Math.sin(654*t) + .039*Math.sin(1272*t) + .027*Math.sin(2388*t) + rand(-.014,.014));
      }
    }
    vibrations = loop(pulse, presence);
    loop(noise, filter(gain(purrGain,.024),'bandpass',890,.78), .17);
    load('katze_schnurren').then(buffer => {
      if (!buffer || !ctx || ctx.state === 'closed') return;
      // Aus zwei Abschnitten überlappend einen nahtlosen Zyklus erzeugen. Kein Timer, keine zweite Aufnahme.
      const n = buffer.length, overlap = Math.floor(buffer.sampleRate * .27);
      const left = buffer.getChannelData(0), out = ctx.createBuffer(1, n-overlap, buffer.sampleRate);
      const a = out.getChannelData(0);
      a.set(left.subarray(overlap));
      for (let i = 0; i < overlap; i++) {
        const k = a.length - overlap + i, f = i * Math.PI / (2*overlap);
        a[k] = a[k] * Math.cos(f) + left[i] * Math.sin(f);
      }
      balancePurr(a,buffer.sampleRate);
      const layer=gain(presence,0);
      recording=loop(out,layer);
      target(layer.gain,1.13,.11);
    });
  }

  // Nach einem Anruf oder Audioausgang-Wechsel erfordert Safari mitunter eine neue Geste.
  // Nur einen bereits freigegebenen Kontext reaktivieren. Das Mikrofon bleibt dabei aus.
  function recover() {
    if (ctx && !paused && (ctx.state==='interrupted' || ctx.state==='suspended')) unlock();
  }
  async function unlock() {
    if (typeof document !== 'undefined' && document.hidden) return false;
    try {
      if (!ctx) {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Audio) return false;
        ctx = new Audio({latencyHint:'interactive'});
        populate();
        globalThis.addEventListener?.('pointerdown',recover,true);
        globalThis.addEventListener?.('keydown',recover,true);
        ctx.onstatechange=()=>{if(ctx.state==='interrupted')stopMic();};
      }
      paused = false;
      const requested=serial;
      if (suspending) await suspending;
      if (paused || serial!==requested || ctx.state==='closed' || globalThis.document?.hidden) return false;
      if (ctx.state !== 'running') await ctx.resume();
      return !paused && serial===requested && ctx.state === 'running';
    } catch { return false; }
  }

  // Einmalige Quellen inklusive bereits geplanter Noten zählen und am Ende freigeben.
  function playNode(n, out, when, duration, level, attack, offset = 0, sustain = .18) {
    if (active.size >= 24 || duration <= .004 || level <= 0) return null;
    const g = gain(out, 0), end = when + duration;
    attack = Math.min(duration * .72, attack);
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(level, when + attack);
    g.gain.setValueAtTime(level, when + Math.max(attack,duration*sustain));
    g.gain.exponentialRampToValueAtTime(.00001, end);
    n.connect(g);
    n.onended = () => {
      active.delete(n);
      if (activeVoice === n) activeVoice = null;
      n.disconnect();
      g.disconnect();
    };
    active.add(n);
    if (n.buffer) n.start(when,offset);
    else n.start(when);
    n.stop(end+.006);
    return n;
  }
  function note(channel, pitch, at, duration, power, kind = 'felt', to = pitch) {
    const o = ctx.createOscillator();
    o.setPeriodicWave(waves[kind]);
    const hz = n => 440 * 2 ** ((n-69)/12);
    o.frequency.setValueAtTime(hz(pitch),at);
    if (pitch !== to) o.frequency.exponentialRampToValueAtTime(hz(to),at+duration*.68);
    const attack = kind === 'string' ? .43 : kind === 'felt' ? .026 : .006;
    return playNode(o, channel, at, duration, power, attack, 0, kind === 'string' ? .58 : .015);
  }
  function hiss(channel, spec, when, level) {
    const [d,f,q,g,a,to] = spec;
    const b = ctx.createBufferSource();
    b.buffer = noise;
    b.loop = true;
    const eq = filter(channel,'bandpass',f,q);
    eq.frequency.setValueAtTime(f*rand(.9,1.1),when);
    eq.frequency.exponentialRampToValueAtTime(f*to,when+d);
    return playNode(b,eq,when,d,g*level,a,rand(0,2));
  }
  function pick(family, list) {
    const options = list.length > 1 ? list.filter(id => id !== last[family]) : list;
    return last[family] = options[Math.floor(Math.random()*options.length)];
  }
  function sample(name, channel, spec, when, level, version) {
    const [list, volume, ratio, freq, len] = spec;
    const clip = pick(name,list);
    load(clip).then(buffer => {
      if (!buffer || paused || version !== serial || ctx.currentTime - when > .12) return;
      const b = ctx.createBufferSource();
      b.buffer = buffer;
      const rate = ratio * rand(.965,1.035);
      b.playbackRate.value = rate;
      playNode(b, filter(channel,'lowpass',freq), Math.max(ctx.currentTime,when),
        Math.min(len || 10,(buffer.duration-.041)/rate), volume*level, .007, .041, .82);
    });
  }


  let pendingCall = false;
  async function meow(name, level, version) {
    pendingCall = true;
    try {
      const [primary, alternate, speed, amp, endRate, cutoff] = calls[name];
      const key = lastCall === primary ? alternate : primary;
      const [id, start, stop, strength] = catClips[key];
      const buffer = await load(id);
      if (!buffer || paused || version !== serial || activeVoice || active.size >= 24) return;
      const when = ctx.currentTime + .009, speed0 = speed*rand(.98,1.02);
      const speed1 = speed0*endRate, duration = 2*(Math.min(stop,buffer.duration)-start)/(speed0+speed1);
      const b = ctx.createBufferSource();
      b.buffer = buffer;
      b.playbackRate.setValueAtTime(speed0,when);
      b.playbackRate.linearRampToValueAtTime(speed1,when+duration);
      const formant = filter(filter(bus.voice,'lowpass',cutoff), 'peaking', key==='r' ? 610 : 1150, 1.1);
      formant.gain.value = key==='r' ? 1.7 : 1.1;
      activeVoice = playNode(b,formant,when,duration,amp*strength*level,.025,start,.895);
      if (!activeVoice) return;
      lastCall = key;
      duckUntil = when + duration + .24;
      // Kiefer folgt dem 24-ms-Effektivwert der tatsächlich dekodierten Aufnahme.
      const data = buffer.getChannelData(0), size = Math.round(buffer.sampleRate*.024);
      const track = [], samples = Math.floor(duration/.024)+1;
      for (let i = 0; i < samples; i++) {
        const t = i*.024, pos = start + t*(speed0 + (speed1-speed0)*t/(2*duration));
        const a = Math.floor(pos * buffer.sampleRate);
        let e = 0;
        for (let j = a; j < Math.min(a+size,data.length); j++) e += data[j]*data[j];
        track.push(Math.sqrt(e/size));
      }
      const peak = Math.max(.001,...track);
      envelope = {when, duration, track: track.map((v,i) => Math.sqrt((2*v+(track[i-1]||0)+(track[i+1]||0))/(4*peak)) * (key==='r' ? .41 : .86))};
    } finally { pendingCall = false; }
  }
  function mouth() {
    if (!envelope || paused || ctx.state !== 'running') return 0;
    // Die Hardware läuft hinter der Rendering-Uhr her. Beim nächsten Bild ist ein Teil der
    // Verzögerung schon verstrichen. Grosse, unplausible Treiberwerte begrenzen.
    const latency=clamp((ctx.outputLatency||0)+(ctx.baseLatency||0)+.006-.012,0,.16);
    const t = ctx.currentTime-envelope.when-latency;
    if (t>=envelope.duration) { envelope=null; return 0; }
    if (t<0) return 0;
    const pos = t/.024, i = Math.floor(pos), w = pos - i;
    return (envelope.track[i]||0)*(1-w) + (envelope.track[i+1]||0)*w;
  }

  function play(name, options = {}) {
    if (!ctx || paused || ctx.state === 'closed' || active.size >= 24 || !soundNames.includes(name)) return false;
    const when = ctx.currentTime;
    const gap = name === 'step' ? .042 : name === 'brush' || name === 'feather' ? .16 : .076;
    // Ein Aufsetzer darf den unmittelbar folgenden Pfotenschlag nicht stummschalten.
    const key = name === 'impact' && options.surface ? 'bounce' : name;
    if (when - (throttle[key] ?? -1) < gap) return false;
    const v = clamp(options.volume ?? options.level ?? 1, 0, 1.25) * rand(.93,1.02);
    throttle[key] = when;
    if (calls[name]) {
      if (pendingCall || activeVoice || when < duckUntil-.17) return false;
      meow(name,v,serial);
      return true;
    }
    const c = outdoors.has(name) ? bus.ambience : toys.has(name) ? bus.toys :
      name === 'click' ? bus.ui : bus.voice;
    if (key === 'bounce') {
      const surface = options.surface === 'carpet' ? 'rug' : options.surface;
      const [g,filterHz,speed] = material[surface] || material.wood;
      sample(key,c,[clips.impact[0],g*1.7,speed*.76,filterHz,.16],when,v,serial);
      if (surface === 'grass') hiss(c,textures.rustle,when,v*.48);
      return true;
    }
    if (name === 'step' || name === 'land') {
      const surface = options.surface === 'carpet' ? 'rug' : options.surface;
      const [g,filterHz,speed,pitch] = material[surface] || material.wood;
      const power = v * (name === 'step' ? 1 : 2.08);
      sample('paw',c,[['step0','step1','step2'],g,speed,filterHz,.18],when,power,serial);
      const midi = 69 + 12*Math.log2(pitch/440);
      note(c,midi,when,.15,power*g*.18,'felt',midi-7);
      if (surface === 'grass') hiss(c,textures.rustle,when,power*.8);
      if (name === 'land') hiss(c,[.33,185,.86,.17,.012,.45],when,power);
      return true;
    }
    if (clips[name]) sample(name,c,clips[name],when,v,serial);
    if (textures[name]) hiss(c,textures[name],when,v);
    switch (name) {
      case 'tree':
      case 'scratch':
        hiss(c,textures.scratch,when+.143,v*.78);
        break;
      case 'sniff': hiss(c,textures.sniff,when+.185,v*.59); break;
      case 'chatter':
        for (let i=0;i<5;i++) {
          const t = when + i*.082 + rand(0,.012);
          hiss(c,[.032,2780,1,.104,.004,.67],t,v);
          note(c,71+rand(-1,1),t,.055,.029*v,'pluck',66);
        }
        break;
      case 'yawn':
        note(c,49,when+.13,1.38,.026*v,'string',56);
        hiss(c,textures.breath,when+.88,v*1.4);
        break;
      case 'can':
        note(c,86,when+.025,.29,.08*v,'bell',83);
        hiss(c,[.44,3170,.57,.11,.017,.29],when+.065,v);
        sample('lid',c,clips.paper,when+.22,v,serial);
        break;
      case 'ring':
      case 'bell':
        for (const [d,n] of [[0,87],[.023,94],[.119,90]]) note(c,n,when+d,.56,v*(name==='ring'?.019:.047),'bell');
        break;
      case 'light': note(c,94,when,.185,.023*v,'felt',99); break;
      case 'mouse':
      case 'squeak':
        note(c,name==='mouse'?84:79,when,.165,.047*v,'pluck',91);
        hiss(c,textures.feather,when,v*.48);
        if (name === 'mouse') note(c,90,when+.122,.114,.026*v,'felt',84);
        break;
      case 'spring': note(c,51,when,.26,.068*v,'pluck',72); break;
      case 'success':
      case 'unlock':
        (name==='success'?[67,71,74,79]:[60,67,72,76,81,84]).forEach((n,i) =>
          note(bus.music,n,when+.105*i,1,.09*v,i>2?'bell':'piano'));
        break;
    }
    return true;
  }

  function playScore(theme, now) {
    if (theme !== music) {
      music = theme;
      nextMusic = now + .38;
      beat = 0;
    }
    if (gains.music <= 0 || gains.master <= 0 || now + .16 < nextMusic || !Object.hasOwn(scores,theme)) return;
    const [interval,transpose,sequence,melody,rest] = scores[theme];
    const bar = Math.floor(beat/6)%8, k = beat%6, chord = chords[sequence[bar]];
    const at = Math.max(now+.008,nextMusic) + rand(0,.012);
    const soft = theme==='sleep', velocity = rand(.87,1.1)*(soft?.56:1);
    if (!k) {
      note(mix,chord[0]+transpose,at,interval*6.9,.082*velocity,'felt');
      if (bar%2===0) note(mix,chord[2]+transpose,at+.026,interval*8.2,.018*velocity,'string');
    }
    if (!soft && (k===1 || k===4) && Math.random()<.83) {
      note(mix,chord[k===1?1:2]+transpose,at,interval*3.75,.054*velocity,'pluck');
    }
    if (k===2 || k===5 && !soft && Math.random()<.49) {
      const index = k===2 ? melody[bar] : pick('melody',[2,3,4]);
      const bell = !soft && bar===3 && k===5;
      note(mix,chord[index]+transpose+(bell?12:0),at,interval*5.6,(bell?.035:.075)*velocity,bell?'bell':'piano');
    }
    beat++;
    nextMusic = Math.max(nextMusic,now) + interval;
    if (beat%48===0) nextMusic += rand(rest*.84,rest*1.32);
  }

  let lastUpdate = -1;
  function update({room=0,catRoom=room,distance=1,pan:x=0,purr=0,breath=.5,hour=12,weather='Sonne',music:theme} = {}) {
    if (!ctx || paused || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    checkMic(now);
    if (now - lastUpdate < .033) return;
    lastUpdate = now;
    const adjacent = room!==catRoom, metres = clamp(distance,.3,50);
    const strength = clamp(purr), cycle = clamp(breath);
    target(cat.gain, (adjacent?.34:1) / (1+.26*Math.max(0,metres-.78)), adjacent?.14:.19);
    if (pan.pan) target(pan.pan,clamp(x,-1,1)*.69,.075);
    target(wall.frequency,adjacent?1290:Math.max(5200,15700-metres*894),.18);
    if (lastRoom !== room) {
      target(reflection.gain,[.09,.14,.045,.22,.072,.015][room]??.08,.24);
      target(delay.delayTime,[.032,.024,.018,.037,.028,.012][room]??.025,.21);
      target(roomTone.gain,[.49,.54,.37,.46,.39,1][room]??.5,.84);
      lastRoom = room;
    }
    const wave = .80 + .32*cycle + .023*Math.sin(now*2.15) + .015*Math.sin(now*3.51);
    if(recording)target(recording.playbackRate,.982+.023*cycle+.012*strength,.29);
    const intensity = strength*wave/(1+.16*Math.max(0,metres-1));
    target(purrGain.gain,intensity,intensity>purrGain.gain.value?.18:.43);
    target(vibrations.playbackRate,.952 + .066*cycle + .028*strength + .015*Math.sin(now*1.82),.07);
    const wet = weather==='Regen' || weather==='Gewitter', night = hour<6 || hour>=21;
    target(air.gain,(night?.009:.024)*(weather==='Schnee'?.48:1),.93);
    target(rain.gain,wet ? (.015+.005*Math.sin(now*.67)) : 0,.72);
    target(wind.gain,(weather==='Wind'?.067:wet?.034:.007)*(.72+.25*Math.sin(now*.42)),.75);
    if (now>=nextBird && !wet && !night && weather!=='Schnee') {
      play('bird',{volume:room===5?1:.38});
      nextBird = now + rand(19,43);
    }
    if (now>=nextStorm && weather==='Gewitter') {
      play('thunder',{volume:room===5?1:.53});
      nextStorm = now + rand(15,36);
    }
    if (now>=nextDrop && (room===3 || wet)) {
      play('drop',{volume:room===3?.57:.24});
      nextDrop = now + rand(wet?.58:3,wet?2.46:11);
    }
    // An der steigenden Flanke des sichtbaren Brustkorbs einatmen. Keine unabhängige
    // Zufallsuhr, die beim Einschlafen gegen das langsamere Bild weiterläuft.
    if (breathPrev<=.24 && cycle>.24 && now-lastBreath>1.45 && !activeVoice) {
      if(play(theme==='sleep' && Math.random()<.31?'sleep':'breath',{volume:metres<2?.91:.48})){
        lastBreath=now;
        breaths++;
      }
    }
    breathPrev=cycle;
    target(mix.gain,now<duckUntil?.29:1-strength*.51,now<duckUntil?.052:.59);
    playScore(theme || (night?'evening':room===5?'garden':hour<11?'morning':hour<18?'afternoon':'evening'),now);
  }

  // Nur Pegeländerungen. Kein Recorder, kein Anschluss des Eingangs an Lautsprecher oder Netzwerk.
  function stopMic() {
    micGeneration++;
    if (!mic) return;
    mic.source.disconnect();
    for (const track of mic.stream.getTracks()) track.stop();
    mic = null;
  }
  async function startMic(onLoud) {
    if (!globalThis.navigator?.mediaDevices?.getUserMedia || typeof onLoud !== 'function')
      throw new Error('Das Mikrofon braucht HTTPS oder localhost und Browserunterstützung.');
    stopMic();
    const id = micGeneration;
    if (!await unlock() || id !== micGeneration) return false;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {echoCancellation:true, noiseSuppression:true, autoGainControl:false}
    });
    try {
      if (id!==micGeneration || paused || document.hidden || ctx.state!=='running') return false;
      const source = ctx.createMediaStreamSource(stream), analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      mic = {analyser,source,stream,onLoud,data:new Float32Array(1024),floor:.014,last:ctx.currentTime-.8,ready:true};
      for (const track of stream.getTracks()) track.onended = () => { if (mic?.stream===stream) stopMic(); };
      return true;
    } finally {
      if (mic?.stream!==stream) for (const track of stream.getTracks()) track.stop();
    }
  }
  function checkMic(now) {
    if (!mic) return;
    mic.analyser.getFloatTimeDomainData(mic.data);
    let rms = 0;
    for (const v of mic.data) rms += v*v;
    rms = Math.sqrt(rms/mic.data.length);
    if (rms<Math.max(.034,mic.floor*1.75)) mic.ready = true;
    if (rms>Math.max(.047,mic.floor*3.15) && !activeVoice && now>duckUntil && mic.ready && now-mic.last>1.3) {
      mic.ready = false;
      mic.last = now;
      mic.onLoud();
    } else mic.floor += .024*(clamp(rms,.002,.12)-mic.floor);
  }

  function suspend() {
    stopMic();
    serial++;
    paused = true;
    breathPrev=undefined;
    if (!ctx || ctx.state==='closed' || ctx.state==='suspended') return suspending;
    if (!suspending) suspending=ctx.suspend().catch(()=>false).finally(()=>{suspending=null;});
    return suspending;
  }
  function resume() {
    if (ctx) return unlock();
    return false;
  }
  function probe() {
    if (!ctx) return {state:'locked',active:0,rms:0,peak:0};
    let sum=0,peak=0;
    const stereo=meters.map(m=>{
      m.getFloatTimeDomainData(spectrum);
      let power=0;
      for (const v of spectrum) { power+=v*v; peak=Math.max(peak,Math.abs(v)); }
      sum+=power;
      return Math.sqrt(power/spectrum.length);
    });
    return {state:ctx.state,active:active.size,decoded,failed,peak,rms:Math.sqrt(sum/(2*spectrum.length)),stereo,breaths,music};
  }
  function dispose() {
    stopMic();
    serial++;
    paused = true;
    globalThis.removeEventListener?.('pointerdown',recover,true);
    globalThis.removeEventListener?.('keydown',recover,true);
    if (ctx && ctx.state!=='closed') {ctx.onstatechange=null; return ctx.close();}
  }

  return {unlock, play, update, setVolumes, suspend, resume, startMic, stopMic, probe, dispose,
    get micActive(){return !!mic;}, get mouth(){return mouth();}};
}

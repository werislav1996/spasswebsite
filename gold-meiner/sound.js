/* GOLD MEINER! · Seilwinden-Swing und Teds Schichtkommentare.
   Alle zeitkritischen Einsätze laufen auf der Uhr des AudioContext. */
(() => {
  'use strict';

  const GM = globalThis.GM ||= {};
  const bank = GM.audioBank || {};
  const { PI, sin, exp, random, max, min, abs } = Math;
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const clamp = (v, lo, hi) => min(hi, max(lo, v));
  const cache = new Map();
  const samples = new Map();
  const playing = new Set();
  let ctx, band, effects, voice, noise, timer;
  let enabled = true, musicEnabled = true, scene = 'menu', world = 1;
  let nextBeat = 0, count = 0, rush = false, lastBoom = -1;
  let nextLine = 0, nextVoice = 0;
  const recent = [], spoken = new Set();

  // Stummer Text bleibt auch ohne AudioContext verfügbar.
  const lines = {
    gold: ['Damit bekomme ich mindestens zwei Beutel.', 'Endlich eine vernünftige Ausbeute.', 'kraulen_01'],
    tiny: ['Das reicht für die Lasche.', 'ja_01'],
    rock: ['nein_01', 'Wunderbar. Ein Stein.', 'Davon kann ich mir exakt nichts kaufen.'],
    can: ['nass_01', 'Die Schicht hat sich gelohnt.', 'Das kommt direkt in den Eigenbedarf.'],
    premium: ['acht_02', 'Das ist mein Weihnachtsgeld.', 'Endlich standesgemäss.'],
    dry: ['trocken_07', 'Das vergraben wir gleich wieder.'],
    carrot: ['karotte_01', 'SOFORT WIEDER RUNTER!', 'Das hat hier Wurzeln geschlagen!'],
    diamond: ['Hübsch. Kann man das gegen Futter tauschen?', 'Glitzert. Riecht nach nichts.', 'ja_01'],
    pull: ['Der ist ja noch schwerer als gestern.', 'Warum ist der schon wieder hier unten?', 'abstand_05'],
    martin: ['Das ist kein Gold.', 'Ich hätte den Stein nehmen sollen.', 'Der Burger wäre leichter gewesen.', 'Das erklärt die Lebensmittelpreise.'],
    bird: ['vogel_01', 'Den hab ich doch gestern auf dem Dach gesehen.'],
    diana: ['netz_07', 'Ja, ich seh den Finger.'],
    lara: ['Die Winde quietscht seit Dienstag.', 'Lara, hast du den Kassenzettel noch?'],
    blast: ['pups_08', 'Das war so geplant.'],
    end: ['Ich hätte ohnehin gleich Pause gemacht.', 'Feierabend. Wo ist mein Napf?']
  };
  function say(group, chance, urgent = false) {
    const now = performance.now() / 1000;
    if (now < nextVoice || (!urgent && now < nextLine) || random() > chance) return;
    const options = lines[group].filter(line => !recent.some(r => line === r.key && now - r.time < 60));
    if (!options.length) return;
    // Bei der ersten passenden Gelegenheit hat die vorhandene E2-Stimme Vorrang.
    const key = options.find(id => bank[id] && !spoken.has(id)) ?? options[Math.floor(random() * options.length)];
    const line = bank[key];
    recent.push({ key, time: now });
    if (recent.length > 4) recent.shift();
    nextLine = now + 7 + 3 * random();
    nextVoice = now + 3.3;
    Sound.onLine?.(line ? line.text : key);
    if (!line || !active() || !samples.has(key)) return;
    spoken.add(key);
    const at = ctx.currentTime + .09;
    const duration = samples.get(key).duration - line.start;
    sample(key, line.gain * .88, at, 1, 0, voice, line.start);
    for (const bus of [band, effects]) {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setTargetAtTime(bus === band ? .3 : .56, ctx.currentTime, .025);
      bus.gain.setTargetAtTime(1, at + duration, .12);
    }
  }

  // Eine gemeinsame Mischung. Alle Stimmen sind kurz und geben ihre Knoten wieder frei.
  function active() {
    return ctx && enabled && scene !== 'paused' && !document.hidden;
  }
  function stopVoices(bus) {
    for (const note of playing) {
      if (bus && note.bus !== bus) continue;
      note.source.stop();
      playing.delete(note);
    }
  }
  function prepare() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (ctx || !Context) return;
    ctx = new Context();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.ratio.value = 5;
    limiter.knee.value = 8;
    limiter.attack.value = .004;
    limiter.release.value = .14;
    const main = ctx.createGain();
    main.gain.value = .83;
    main.connect(limiter).connect(ctx.destination);
    band = ctx.createGain();
    effects = ctx.createGain();
    voice = ctx.createGain();
    for (const bus of [band, effects, voice]) bus.connect(main);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const values = noise.getChannelData(0);
    for (let i = 0; i < values.length; i++) values[i] = 2 * random() - 1;
    for (const [key, item] of Object.entries(bank)) {
      const raw = atob(item.data);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      ctx.decodeAudioData(bytes.buffer).then(buffer => samples.set(key, buffer))
        .catch(() => { /* Bei fehlendem Codec bleiben die Texteinblendungen. */ });
    }
  }
  function play(source, volume, at, duration, bus, pan = 0, filter = null, attack = .003, offset = 0, decay = true) {
    if (playing.size >= 56 || volume <= 0) return;
    const gain = ctx.createGain();
    const end = at + duration;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + min(attack, duration / 3));
    if (decay) gain.gain.exponentialRampToValueAtTime(.0001, end);
    else {
      gain.gain.setValueAtTime(volume, end - min(.018, duration / 3));
      gain.gain.linearRampToValueAtTime(0, end);
    }
    if (filter) source.connect(filter).connect(gain);
    else source.connect(gain);
    const panner = pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = clamp(pan, -.8, .8);
      gain.connect(panner).connect(bus);
    } else gain.connect(bus);
    const note = {source, bus};
    playing.add(note);
    source.onended = () => {
      playing.delete(note);
      source.disconnect();
      gain.disconnect();
      panner?.disconnect();
      filter?.disconnect();
    };
    if (source.buffer) source.start(at, offset);
    else source.start(at);
    source.stop(end + .004);
  }
  function sample(name, volume, at, speed = 1, pan = 0, bus = effects, offset = 0) {
    const buffer = samples.get(name);
    if (!buffer) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = speed;
    play(src, volume, at, (buffer.duration - offset) / speed, bus, pan, null, .003, offset, false);
  }
  function note(f, to, volume, at, len, type = 'sine', pan = 0, bus = effects) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f, at);
    if (to !== f) osc.frequency.exponentialRampToValueAtTime(to, at + len);
    play(osc, volume, at, len, bus, pan);
  }
  function rustle(f, to, volume, at, len, pan = 0, bus = effects) {
    const sound = ctx.createBufferSource();
    sound.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .9;
    filter.frequency.setValueAtTime(f, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + len);
    play(sound, volume, at, len, bus, pan, filter, .004, random() * .08);
  }

  // Eigene Instrumente. Die Tonhöhe des gezupften Basses sackt nach dem Anschlag ab,
  // die oberen Teiltöne der Saiten klingen schneller aus als ihr Grundton.
  function instrument(name, n) {
    const id = name + n;
    if (cache.has(id)) return cache.get(id);
    const rate = 24000;
    const buffer = ctx.createBuffer(1, Math.round((name === 'bass' ? .71 : .58) * rate), rate);
    const a = buffer.getChannelData(0), w = 2 * PI * hz(n);
    for (let i = 0; i < a.length; i++) {
      const t = i / rate, p = t * w;
      if (name === 'harp') {
        const phase = p + .18 * sin(32 * t) + .35 * (exp(-t * 34) - 1);
        a[i] = (1 - exp(-t * 45)) * exp(-t * 4.5) *
          (.65 * sin(phase) + .24 * sin(2 * phase) + .1 * sin(3 * phase));
      } else if (name === 'bass') {
        const phase = p - .09 * exp(-t * 45);
        a[i] = exp(-t * 6) * (.72 * sin(phase) + .27 * sin(2 * phase) +
          exp(-t * 52) * (.24 * sin(3 * p) + .17 * sin(5 * p)));
      } else {
        const bright = name === 'banjo';
        a[i] = exp(-t * (bright ? 9 : 7)) * (.6 * sin(p) + .27 * sin(2.002 * p)
          + exp(-t * 12) * (.19 * sin(3.007 * p) + (bright ? .3 : .09) * sin(4.02 * p))
          + exp(-t * 120) * .19 * (random() - .5));
      }
    }
    cache.set(id, buffer);
    return buffer;
  }
  function string(name, n, volume, at, pan, len = .58, bus = band) {
    const src = ctx.createBufferSource();
    src.buffer = instrument(name, n);
    play(src, volume, at, len, bus, pan, null, .002, 0, false);
  }

  // Eigene Achtelphrasen. Eine Pause lässt Platz für das Ratschen der Winde.
  const riffs = [
    [0,4,7,null,9,7,4,null], [7,9,12,null,7,null,4,2],
    [0,null,4,7,12,9,7,null], [4,null,2,0,null,null,7,4],
    [12,null,9,7,4,null,2,0], [0,4,7,9,null,7,null,null],
    [7,4,2,null,0,null,2,4], [7,null,null,null,4,2,0,null]
  ];
  const arrangements = [
    {bpm:100, key:55, form:[0,0,5,0,9,5,7,0], riff:0},
    {bpm:112, key:55, form:[0,5,0,0,5,0,7,0], riff:2},
    {bpm:105, key:50, form:[9,9,5,0,5,9,7,0], riff:6},
    {bpm:119, key:53, form:[0,7,5,0,9,5,0,7], riff:1},
    {bpm:114, key:57, form:[5,0,7,9,5,0,7,0], riff:4},
    {bpm:122, key:52, form:[9,5,0,7,9,5,7,0], riff:5},
    {bpm:94, key:53, form:[0,5,7,0,9,5,7,0], riff:3}
  ];
  function schedule() {
    if (!active() || !musicEnabled) return;
    const shop = scene === 'shop';
    const tune = arrangements[shop ? 6 : scene === 'menu' ? 0 : world];
    const beat = 60 / tune.bpm;
    if (nextBeat < ctx.currentTime) nextBeat = ctx.currentTime + .012;
    while (nextBeat < ctx.currentTime + .135) {
      const at = nextBeat, slot = count % 8, bar = Math.floor(count / 8);
      const step = tune.form[bar % 8], minor = step === 9;
      const root = tune.key + step, low = root > 60 ? root - 24 : root - 12;
      const third = minor ? 3 : 4;
      if (slot === 0 || slot === 4) {
        string('bass', low + (slot ? (low >= 43 ? -5 : 7) : 0), .145, at, -.05, .57);
        note(122, 48, .071, at, .126, 'sine', 0, band);
      } else if (slot === 2 || slot === 6) {
        [0, third, 7].forEach((delta, i) => string('guitar', root + delta, .042, at + .011 * i, -.23, .158));
        rustle(2900, 1050, .047, at, .124, .28, band);
      } else if (!shop && slot % 2 && (bar + slot) % 3) {
        rustle(6800, 4200, .024, at, .06, -.28, band);
      }
      const riff = riffs[(tune.riff + bar + Math.floor(bar / 8) * 3) % riffs.length];
      const tone = riff[slot];
      if (!rush && tone !== null && bar % 4 !== 3 && (!shop || slot % 2 === 0)) {
        const melody = bar % 8 >= 4 || shop ? 'harp' : 'banjo';
        const pitch = root + (minor && tone === 4 ? third : tone) + (root < 59 ? 12 : 0);
        string(melody, pitch, melody === 'harp' ? .062 : .075, at, .17, riff[slot + 1] === null ? .5 : .26);
      }
      if (bar % 4 === 3 && slot === 7 && !rush) string('bass', low + 2, .08, at, -.15, .16);
      nextBeat += beat * (slot % 2 ? .43 : .57);
      count++;
    }
  }
  function clock() {
    clearInterval(timer);
    if (!ctx) return;
    if (!active()) {
      stopVoices();
      ctx.suspend().catch(() => {});
      return;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (musicEnabled && ['game','menu','shop'].includes(scene)) {
      schedule();
      timer = setInterval(schedule, 55);
    }
  }

  function chime(midi, at, volume, pan = 0, length = .38) {
    const f = hz(midi);
    note(f, f, volume, at, length, 'sine', pan);
    note(f * 2.68, f * 2.69, volume * .26, at, length * .48, 'sine', pan);
  }
  function tune(notes, at, pace, volume = .12) {
    notes.forEach((n, i) => chime(n, at + pace * i, volume, i % 2 ? .12 : -.12));
  }
  function clack(at, pan = 0, strength = 1) {
    rustle(3900, 820, .14 * strength, at, .067, pan);
    note(1160, 650, .068 * strength, at, .046, 'triangle', pan);
    note(374, 270, .093 * strength, at + .013, .069, 'sine', pan);
  }
  function payout(kind, at) {
    switch (kind) {
      case 'rock1': case 'rock2':
        note(122, 48, .26, at, .29, 'triangle');
        rustle(960, 240, .31, at, .28);
        sample('wood', .32, at + .07, .76);
        break;
      case 'can': case 'premium': case 'golden':
        note(545, 510, .16, at, .25);
        note(807, 770, .092, at, .17);
        rustle(7100, 3600, .12, at + .04, .18);
        sample('mew', .26, at + .15);
        if (kind === 'golden') tune([79, 83, 86, 91], at + .05, .078);
        break;
      case 'diamond': case 'ruby':
        tune(kind === 'diamond' ? [81,88,93,97] : [77,84,89], at, .067, .113);
        sample('purr', .34, at + .27);
        break;
      case 'gold1': case 'gold2': case 'gold3': case 'gold4':
        tune([72,76,79,84,88].slice(0, Number(kind.at(-1)) + 1), at, .069);
        if (kind === 'gold4') sample('mrr', .33, at + .22);
        break;
      case 'martin':
        [52,48,41].forEach((n, i) => string('bass', n, .28, at + i * .14, 0, .55, effects));
        break;
      default:
        chime(83, at, .092);
        chime(90, at + .063, .09);
    }
  }
  const quips = {
    gold1:'tiny', gold2:'tiny', gold3:'gold', gold4:'gold', rock1:'rock', rock2:'rock',
    can:'can', premium:'premium', golden:'premium', dry:'dry', diamond:'diamond', ruby:'diamond',
    martin:'martin', diana:'diana', lara:'lara', bird:'bird'
  };
  function event(e, g) {
    let k = e.kind;
    if (e.type === 'deliver') {
      if (k === 'bag' || k === 'box') k = g?.reaction || k;
      if (k === 'cart' || k === 'mole') k = 'diamond';
      // Das eigene Karottenereignis hat den Schreck schon ausgelöst.
      if (k === 'carrot') return;
    }
    if (e.type === 'carrot') say('carrot', 1, true);
    if (e.type === 'grab' && k === 'martin') say('pull', .66, true);
    if (e.type === 'explosion' && k === 'tnt') say('blast', .22);
    if (e.type === 'deliver' && quips[k]) {
      const special = ['martin','diana','lara','bird','dry','gold4','golden'].includes(k);
      say(quips[k], special ? 1 : k === 'gold1' ? .13 : .47, k === 'martin');
    }
    if (!active()) return;
    const at = ctx.currentTime;
    const pan = clamp(((e.x ?? 600) - 600) / 940, -.62, .62);
    switch (e.type) {
      case 'swing':
        note(470, 375, .019, at, .067, 'triangle', pan);
        rustle(2500, 1200, .018, at, .082, pan);
        break;
      case 'launch':
        clack(at, 0, .78);
        note(550, 128, .083, at + .015, .27, 'triangle', pan);
        rustle(4200, 550, .14, at + .018, .33, pan);
        break;
      case 'grab':
        clack(at, pan, 1.4);
        sample('clunk', .44, at + .019, .94, pan);
        if (k === 'martin' || k === 'rock2' || k === 'gold4') {
          note(165, 57, .19, at + .076, .53, 'triangle', pan);
        }
        break;
      case 'miss':
        note(285, 116, .124, at, .25, 'triangle', pan);
        rustle(680, 240, .17, at, .24, pan);
        break;
      case 'retract':
        note(192, 395, .06, at, .18, 'triangle');
        break;
      case 'carrot':
        note(330, 1100, .112, at, .165, 'triangle', pan);
        note(1140, 312, .09, at + .134, .166, 'triangle', pan);
        break;
      case 'dynamite':
        rustle(8200, 5400, .18, at, .43, pan);
        [0,.072,.155,.22].forEach(t => rustle(6400, 1500, .155, at + t, .042, pan));
        note(870, 252, .078, at, .25, 'sine', pan);
        break;
      case 'explosion': {
        // Kettenreaktionen dürfen den Mix nicht übersteuern.
        const mult = at - lastBoom < .14 ? .32 : 1;
        lastBoom = at;
        rustle(3000, 140, .52 * mult, at, .595, pan);
        note(157, 34, .37 * mult, at, .52, 'sine', pan);
        rustle(440, 74, .5 * mult, at + .068, .78, pan);
        for (let i = 0; i < 3; i++) rustle(1700, 560, .16 * mult, at + .09 + random() * .26, .14, pan);
        break;
      }
      case 'escape':
        rustle(1800, 370, .19, at, .41, pan);
        note(366, 838, .125, at, .24, 'sine', pan);
        note(880, 645, .069, at + .16, .35, 'sine', pan);
        break;
      case 'open':
        sample('wood', .4, at, 1.25, pan);
        rustle(2450, 570, .175, at + .048, .28, pan);
        tune([67,71,74], at + .048, .072, .089);
        break;
      case 'deliver': payout(k, at); break;
      case 'bonus': tune([86,91], at + .137, .079, .075); break;
      case 'tick':
        if (e.amount > 0) {
          note(e.amount <= 3 ? 1046 : 784, 688, .083, at, .115);
          if (e.amount <= 3) note(1174, 880, .073, at + .107, .138);
        }
        break;
      case 'goal': tune([67,72,76,79], at + .27, .113, .112); break;
      case 'buy':
        sample('clunk', .31, at, 1.17);
        tune([84,88,91], at + .037, .069);
        break;
    }
  }

  function update(g, travel, seconds) {
    if (!active() || scene !== 'game') return;
    if (world !== g.world && arrangements[g.world]) {
      world = g.world;
      count = 0;
    }
    rush = g.time <= 10;
    const c = g.claw;
    if (!travel || !(seconds > 0) || c.fuse >= 0) return;
    const winding = travel > 0;
    if (c.state !== (winding ? 'RETRACTING' : 'RETURNING')) return;
    // Sechs Zähne je Umdrehung. Nur der gerade durchlaufene Weg zählt,
    // auch im ersten Bild nach einer Pause oder dem Laden.
    const tooth = length => Math.floor(GM.turn(length) * 3 / PI);
    const before = tooth(c.length + travel), after = tooth(c.length);
    if (before === after) return;
    const at = ctx.currentTime;
    const heavy = winding && c.item?.pull >= 5;
    const pitch = clamp(abs(travel) / seconds / 275, .27, 1.65);
    const duration = clamp(.1 / pitch, .055, .34);
    clack(at, 0, heavy ? .63 : winding ? .37 : .22);
    if (!winding) return;
    note(143 * pitch + 80, 123 * pitch + 63, .043, at, duration, 'triangle');
    rustle(1250 * pitch, 590 * pitch, .057, at, duration);
    if (heavy && Math.floor(before / 3) !== Math.floor(after / 3)) {
      sample('creak', .38, at, .74 + random() * .2);
      note(208, 74, .075, at, .42, 'triangle');
    }
  }
  function changeScene(name) {
    if (scene === name) return;
    const prior = scene;
    scene = name;
    if (ctx) {
      if (!['won','lost','complete','result'].includes(name)) {
        stopVoices();
        for (const bus of [effects, band]) {
          bus.gain.cancelScheduledValues(ctx.currentTime);
          bus.gain.value = 1;
        }
      } else stopVoices(band);
      if (name !== 'paused' && prior !== 'paused') count = 0;
      nextBeat = ctx.currentTime + .08;
      rush = false;
      clock();
    }
    if (name === 'lost') say('end', 1, true);
    if (!active() || prior === 'paused') return;
    const at = ctx.currentTime;
    switch (name) {
      case 'shop': tune([83,88], at, .114); break;
      case 'won': tune([67,71,74,79,83], at + .13, .103, .16); break;
      case 'complete':
        tune([67,71,74,79,83,86,91], at + .13, .114, .165);
        sample('mew', .48, at + 1);
        break;
      case 'lost':
        [59,55,52,48].forEach((n, i) => string('harp', n, .17, at + i * .19, 0, .53, effects));
        break;
    }
  }
  const Sound = GM.Sound = {
    onLine: null, scene: changeScene, update, event,
    unlock() {
      if (!enabled || (ctx?.state === 'running' && timer)) return;
      prepare();
      clock();
    },
    enable(value) {
      enabled = !!value;
      if (enabled && !ctx && navigator.userActivation?.isActive) prepare();
      clock();
    },
    music(value) {
      musicEnabled = !!value;
      if (ctx && !musicEnabled) stopVoices(band);
      clock();
    }
  };
  document.addEventListener('visibilitychange', clock);
})();

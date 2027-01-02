/* Talking Ted. Ein einziger Sprachkanal für E2 und lokales Echo.
   Die Dateifassung verwendet normale Medienquellen, HTTP lokale Audiopuffer. */
(() => {
  'use strict';

  const HISTORY = 'talking-ted.sprueche.v1';
  const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, Number(x) || 0));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const closed = Object.freeze({open: 0, round: 0, tongue: 0, level: 0});
  const tracks = {
    meow: ['katze_miau', 'mew', 'mrr'], long: ['katze_betteln'], beg: ['katze_betteln'],
    chirp: ['mrr'], purr: ['katze_schnurren'], yawn: ['katze_miau'],
    distant: ['katze_miau', 'mew'], eat: ['chew0', 'chew1', 'chew2'], crunch: ['crisp0', 'crisp1', 'crisp2'],
    lick: ['lick0', 'lick1'], drink: ['lap0', 'lap1', 'lap2', 'lap3'], rustle: ['paper'],
    box: ['box0', 'box1'], kibble: ['kibble0', 'kibble1'], pouch: ['foil0', 'foil1'],
    tear: ['rip0', 'rip1'], wetFood: ['wet0', 'wet1'], step: ['step0', 'step1', 'step2'], spring: ['creak'],
    thud: ['wood2'], bounce: ['wood', 'wood2'], pick: ['switch'], hang: ['clunk'],
    window: ['slide'], bird: ['bird'], click: ['relay']
  };
  const mix = {
    meow: .75, long: .72, beg: .76, purr: .58, chirp: .48, yawn: .57, distant: .34, drink: .38, lick: .36,
    eat: .4, crunch: .52, step: .19, bounce: .31, click: .3, spring: .5, bird: .46,
    rustle: .43, box: .42, kibble: .55, pouch: .38, wetFood: .48, thud: .44, tear: .41, window: .51, hang: .48
  };
  const cats = new Set(['meow','long','beg','chirp','purr','distant','yawn','snore','sneeze','sigh','laugh','eat','lick','drink','crunch','fart']);
  const room = new Set(['bird','fly','wind']);
  const channel = name => cats.has(name) ? 'cat' : room.has(name) ? 'room' : 'fx';

  function choose(group, explicit, history) {
    const all = globalThis.TedLines?.[group];
    if (!all) return null;
    if (explicit) return all.find(row => row.id === explicit) || null;
    const pool = group === 'ja' || group === 'nein' ? all.slice(1) : all;
    const recent = history.recent[group] || [];
    const eligible = pool.filter(row => !recent.includes(row.id));
    const options = eligible.length ? eligible : pool;
    // Die erste Begegnung mit einer Kategorie erhält, wenn möglich, eine Aufnahme.
    if (!recent.length && group !== 'ja' && group !== 'nein') {
      const first = options.find(row => row.audio);
      if (first) return first;
    }
    const now = Date.now();
    const weights = options.map(row => {
      const last = history.at[row.id] || 0;
      const elapsed = now - last;
      const cooldown = elapsed >= 0 && elapsed < 90000 ? .08 : 1;
      const rare = row.id.endsWith('_10') ? .33 : 1;
      return cooldown * rare * (row.audio ? 2.8 : 1) * (last ? 1 : 2);
    });
    let choice = Math.random() * weights.reduce((a, b) => a + b, 0);
    return options.find((_, i) => (choice -= weights[i]) <= 0) || options[0];
  }

  function history() {
    const result = {recent: {}, at: {}};
    try {
      const saved = JSON.parse(localStorage.getItem(HISTORY));
      for (const [id, rows] of Object.entries(globalThis.TedLines)) {
        const valid = new Set(rows.map(r => r.id));
        const recent = saved?.recent?.[id];
        if (Array.isArray(recent)) result.recent[id] = recent.filter(s => valid.has(s)).slice(-5);
        for (const key of valid) if (Number.isFinite(saved?.at?.[key])) result.at[key] = saved.at[key];
      }
    } catch { /* Ohne persistenten Speicher bleibt der Verlauf für diese Sitzung erhalten. */ }
    return result;
  }

  class TedAudio {
    constructor({caption = () => {}, mic = () => {}, level = () => {}, heard = () => {}} = {}) {
      this.caption = caption;
      this.mic = mic;
      this.level = level;
      this.heard = heard;
      this.history = history();
      this.levels = {voice: .9, cat: .7, room: .45, fx: .75};
      this.channels = {};
      this.voices = new Set();
      this.loops = new Map();
      this.lastSample = new Map();
      this.cache = new Map();
      this.wanted = new Map();
      this.micMode = null;
      this.session = 0;
      this.blockMicUntil = 0;
      this.local = location.protocol === 'file:';
    }

    unlock() {
      if (this.closed || this.paused) return;
      if (!this.ctx) {
        try {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)();
          for (const [key, level] of Object.entries(this.levels)) {
            const bus = this.channels[key] = this.ctx.createGain();
            bus.gain.value = level;
            bus.connect(this.ctx.destination);
          }
          for (const [name, pan] of this.wanted) this.loop(name, true, pan);
        } catch { this.local = true; }
      }
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    }

    volume(key, value) {
      if (!Object.hasOwn(this.levels, key)) return;
      const level = this.levels[key] = clamp(value);
      if (this.channels[key]) this.channels[key].gain.setTargetAtTime(level, this.ctx.currentTime, .012);
      for (const v of this.voices) {
        if (v.el && v.channel === key) v.el.volume = clamp(level * v.gain);
      }
    }

    get busy() { return !!this.speech; }

    start(channel, gain, pan = 0) {
      const v = {channel, gain, sources: [], nodes: []};
      if (this.ctx) {
        const c = this.ctx;
        v.out = c.createGain();
        v.out.gain.value = gain;
        v.pan = c.createStereoPanner?.();
        if (v.pan) {
          v.pan.pan.value = clamp(pan, -1, 1);
          v.out.connect(v.pan).connect(this.channels[channel]);
          v.nodes.push(v.pan);
        } else v.out.connect(this.channels[channel]);
        v.nodes.push(v.out);
      }
      this.voices.add(v);
      return v;
    }

    stop(v) {
      if (!v || !this.voices.delete(v)) return;
      clearTimeout(v.timer);
      for (const node of v.sources) {
        node.onended = null;
        try { node.stop(); } catch { /* bereits beendet */ }
        node.disconnect();
      }
      for (const node of v.nodes) node.disconnect();
      if (v.el) {
        v.el.onerror = v.el.onended = v.el.onloadedmetadata = null;
        v.el.pause();
        v.el.removeAttribute('src');
        v.el.load();
      }
      if (this.speech === v) {
        this.speech = null;
        this.blockMicUntil = performance.now() + 300;
      }
      if (this.loops.get(v.name) === v) this.loops.delete(v.name);
      if (v.echo) this.mic('off');
    }

    buffer(path) {
      this.loads ??= new AbortController();
      if (!this.cache.has(path)) {
        const promise = fetch(path, {credentials: 'omit', signal: this.loads.signal})
          .then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error('Ton fehlt')))
          .then(bytes => this.ctx.decodeAudioData(bytes))
          .catch(e => { if (this.cache.get(path) === promise) this.cache.delete(path); throw e; });
        if (this.cache.size >= 26) this.cache.delete(this.cache.keys().next().value);
        this.cache.set(path, promise);
      }
      return this.cache.get(path);
    }

    async sample(v, path, loop = false, offset = 0) {
      const end = () => this.stop(v);
      const fail = () => {
        if (!this.voices.has(v)) return;
        if (v.line) this.caption(v.line.text, v.duration, true);
        end();
      };
      v.timer = setTimeout(fail, 6000);
      try {
        if (this.local) {
          const el = v.el = new Audio();
          el.volume = clamp(this.levels[v.channel] * v.gain);
          el.loop = loop;
          el.onended = end;
          el.onerror = fail;
          if (offset) el.onloadedmetadata = () => { el.currentTime = offset; };
          el.src = path;
          await el.play();
        } else {
          await Promise.resolve();
          if (!this.voices.has(v)) return;
          const buf = await this.buffer(path);
          if (!this.voices.has(v)) return;
          const source = this.ctx.createBufferSource();
          source.buffer = buf;
          source.loop = loop;
          source.onended = end;
          source.connect(v.out);
          v.sources.push(source);
          v.start = this.ctx.currentTime - offset;
          source.start(0, offset);
        }
        clearTimeout(v.timer);
      } catch { fail(); }
    }

    // Die Gruppengrösse beeinflusst die Chance auf Ja, Nein oder einen Kommentar nicht.
    decide(roll = Math.random()) {
      const yes = roll < .4, no = !yes && roll < .8;
      const group = yes ? 'zuspruch' : no ? 'absage' : roll < .9 ? 'vielleicht' : 'typisch';
      const ids = globalThis.TedLines[group].map(line => line.id);
      if (yes) ids.push(...globalThis.TedLines.ja.filter(line => line.id !== 'ja_09').map(line => line.id));
      else if (no) ids.push('nein_01','nein_02','nein_03','nein_04','nein_06','nein_07','nein_08');
      else if (group === 'vielleicht') ids.push('nein_09', 'telefon_09');
      const recent = this.history.recent;
      const available = ids.filter(id => !recent[id.split('_')[0]]?.includes(id));
      const id = pick(available.length ? available : ids);
      this.say(id.split('_')[0], id);
      return yes ? 1 : no ? -1 : 0;
    }

    randomLine() {
      const options = [];
      for (const [group, lines] of Object.entries(globalThis.TedLines)) {
        const recent = this.history.recent[group] || [];
        for (const {id} of lines) if (!recent.includes(id)) options.push({group,id});
      }
      // Auch beim ersten Druck steht die gesamte Sammlung zur Auswahl.
      if (!options.length) return null;
      const {group,id} = pick(options);
      return this.say(group, id);
    }

    say(group, explicit) {
      if (this.paused || this.closed) return null;
      const line = choose(group, explicit, this.history);
      if (!line) return null;
      const {recent, at} = this.history;
      const keep = Math.min(5, globalThis.TedLines[group].length - 1);
      recent[group] = [...(recent[group] || []), line.id].slice(-keep);
      at[line.id] = Date.now();
      try { localStorage.setItem(HISTORY, JSON.stringify(this.history)); } catch { /* Sitzung */ }
      this.stop(this.speech);
      const duration = Math.max(1.32, line.text.length / 15 + .65, line.seconds || 0);
      const play = line.audio && (this.ctx || this.local);
      this.caption(line.text, duration, !play);
      const v = this.speech = this.start('voice', line.gain || 1);
      v.line = line;
      v.duration = duration;
      if (play) {
        v.mouth = atob(line.mouth);
        this.sample(v, line.audio, false, line.start);
      } else v.timer = setTimeout(() => this.stop(v), duration * 1000);
      return line;
    }

    frame() {
      const v = this.speech;
      if (v?.meter) {
        v.meter.getByteFrequencyData(v.spectrum);
        const band = (a, b) => {
          let sum = 0;
          for (let i = a; i < b; i++) sum += v.spectrum[i];
          return sum / (b - a) / 255;
        };
        const low = band(1, 6), high = band(7, 25);
        const open = clamp((low + high*.55 - .12) * 1.12);
        return open ? {open, round: clamp(low - high), tongue: high, level: open} : closed;
      }
      if (!v?.mouth || (v.el ? v.el.paused : v.start == null)) return closed;
      const t = Math.max(0, (v.el ? v.el.currentTime : this.ctx.currentTime - v.start) * 40);
      const i = Math.floor(t), a = v.mouth.charCodeAt(i) || 0, b = v.mouth.charCodeAt(i+1) || 0;
      if (!(a | b)) return closed;
      const mix = (shift, mask) => (((a >> shift) & mask)*(1-t+i) + ((b >> shift) & mask)*(t-i)) / mask;
      const open = mix(0, 15);
      return {open, round: mix(4, 3), tongue: mix(6, 3) * Math.min(1, open*2), level: open};
    }

    // Hüllkurven und frequenzgefilterte Geräusche für Requisiten ohne Sample.
    sound(v, type, hz, to, seconds, level, delay = 0, repeat = false) {
      const c = this.ctx;
      if (!c) return;
      const start = c.currentTime + delay;
      const gain = c.createGain();
      let source, frequency;
      if (type === 'noise') {
        if (!this.noise) {
          this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
          const data = this.noise.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = 2*Math.random()-1;
        }
        source = c.createBufferSource();
        source.buffer = this.noise;
        source.loop = repeat;
        const filter = c.createBiquadFilter();
        filter.type = repeat ? 'lowpass' : 'bandpass';
        filter.Q.value = repeat ? .57 : .87;
        source.connect(filter).connect(gain);
        frequency = filter.frequency;
        v.nodes.push(filter);
      } else {
        source = c.createOscillator();
        source.type = type;
        frequency = source.frequency;
        source.connect(gain);
      }
      v.sources.push(source);
      v.nodes.push(gain);
      frequency.setValueAtTime(hz, start);
      frequency.exponentialRampToValueAtTime(to, start+seconds);
      gain.connect(v.out);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.linearRampToValueAtTime(level, start + (repeat ? .19 : Math.min(.014, seconds*.1)));
      source.start(start);
      if (!repeat) {
        gain.gain.exponentialRampToValueAtTime(.0001, start+seconds);
        source.stop(start+seconds+.01);
      }
      return {gain, frequency};
    }

    fx(name, pan = 0, gain = 1, bell = false) {
      if (this.closed || this.paused || !this.ctx && !this.local) return;
      if (this.voices.size > 22 && name !== 'hang') return;
      const v = this.start(channel(name), clamp(gain, 0, 2) * (mix[name] || 1), pan);
      v.name = name;
      const noise = (...args) => this.sound(v, 'noise', ...args);
      const tone = (...args) => this.sound(v, 'sine', ...args);
      if (name === 'distant' && this.ctx) {
        // Zwei leise Reflexionen aus dem Nebenraum, keine Rückkopplung.
        for (const [offset, level] of [[.073, .25], [.133, .13]]) {
          const delay = this.ctx.createDelay(), damp = this.ctx.createGain();
          delay.delayTime.value = offset;
          damp.gain.value = level;
          v.out.connect(delay).connect(damp).connect(v.pan || this.channels.cat);
          v.nodes.push(delay, damp);
        }
      }
      if (name === 'ring') {
        this.blockMicUntil = Math.max(this.blockMicUntil, performance.now() + 1100);
        for (let i=0; i<9; i++) {
          const offset = i*.083;
          const pitch = i%2 ? 1375 : 1090;
          tone(pitch, pitch*.998, .31, .12, offset);
          tone(pitch*1.58, pitch*1.58, .17, .045, offset);
          noise(2700, 1450, .045, .085, offset);
        }
      } else if (name === 'fart') {
        const count = pick([3, 5, 7]);
        for (let i=0; i<count; i++) {
          const shift = i*.029;
          this.sound(v, 'triangle', 122+Math.random()*37, 53, .075, .23, shift);
          noise(320, 116, .1, .23, shift);
        }
      } else if (name === 'scratch') {
        for (let i=0; i<3; i++) noise(1050+Math.random()*550, 360, .105, .088, i*.065);
      } else if (name === 'snore' || name === 'sigh' || name === 'sneeze' || name === 'yawn') {
        noise(720, 330, .58, .074);
        if (name === 'sneeze') noise(2450, 930, .22, .31, .14);
        if (name === 'snore') this.sound(v, 'triangle', 137, 73, .63, .065);
      } else if (name === 'roll') {
        noise(520, 180, .4, .24);
      } else if (name === 'laugh') {
        for (let i=0; i<3; i++) noise(520, 240, .19, .37, i*.145);
      } else if (bell) {
        // Ein kurzer Metallnachklang auf derselben Effektstimme wie der Anschlag.
        tone(1940, 1925, .18, .102);
        tone(3075, 3050, .115, .056, .009);
      } else if (name === 'bounce') {
        tone(184+Math.random()*36, 85, .104, .21);
      } else if (name === 'pick' || name === 'hang') {
        tone(name === 'hang' ? 295 : 422, 164, .16, .085);
      }
      if (tracks[name]) {
        const tracksForSound = tracks[name];
        const candidates = tracksForSound.filter(key => key !== this.lastSample.get(name));
        const key = pick(candidates.length ? candidates : tracksForSound);
        this.lastSample.set(name, key);
        this.sample(v, 'audio/'+key+'.mp3');
      } else v.timer = setTimeout(() => this.stop(v), 1150);
    }

    loop(name, on, pan = 0) {
      if (this.closed) return;
      const current = this.loops.get(name);
      if (!on) {
        this.wanted.delete(name);
        if (!current) return;
        if (this.paused || current.el || !current.out || !current.sources.length) return this.stop(current);
        this.loops.delete(name);
        current.out.gain.setTargetAtTime(0, this.ctx.currentTime, .025);
        clearTimeout(current.timer);
        current.timer = setTimeout(() => this.stop(current), 145);
        return;
      }
      if (!['purr','fly','snore','wind','roll'].includes(name)) return;
      this.wanted.set(name, pan);
      if (this.paused || !this.ctx) return;
      if (current) {
        if (current.pan) current.pan.pan.setTargetAtTime(clamp(pan, -1, 1), this.ctx.currentTime, .035);
        return;
      }
      const v = this.start(channel(name), mix[name] || 1, pan);
      this.loops.set(name, v);
      v.name = name;
      if (name === 'purr') return this.sample(v, 'audio/katze_schnurren.mp3', true);
      const fly = name === 'fly', snore = name === 'snore';
      const freq = {fly: 197, snore: 180, wind: 245, roll: 216}[name];
      const level = {fly: .014, snore: .041, wind: .013, roll: .034}[name];
      const body = this.sound(v, fly ? 'triangle' : 'noise', freq, freq, .5, level, 0, true);
      const lfo = this.ctx.createOscillator(), amp = this.ctx.createGain();
      lfo.frequency.value = fly ? 5.3 : snore ? .32 : name === 'roll' ? 8 : .13;
      amp.gain.value = fly ? 18 : level*(snore ? .99 : name === 'wind' ? .86 : .42);
      lfo.connect(amp).connect(fly ? body.frequency : body.gain.gain);
      v.sources.push(lfo);
      v.nodes.push(amp);
      lfo.start();
    }

    // Nur der Mikrofonpfad schreibt PCM in diesen kurzlebigen Ringspeicher.
    // Keine MediaRecorder-Dateien, kein Sprachdienst, keine Audioverbindung zum Lautsprecher.
    resetPhrase() {
      this.lead = [];
      this.phrase = [];
      this.activeSeconds = this.quietSeconds = this.onset = this.elapsed = 0;
    }

    release() {
      this.session++;
      this.asking = false;
      this.continueRequest?.();
      clearTimeout(this.watchdog);
      this.level(0);
      this.micMode = null;
      if (this.input) {
        const {stream, source, node, sink} = this.input;
        for (const track of stream.getTracks()) {
          track.onended = null;
          track.stop();
        }
        source?.disconnect();
        sink?.disconnect();
        if (node) {
          node.disconnect();
          if (node.port) {
            node.port.postMessage('stop');
            node.port.onmessage = null;
            node.port.close();
          } else node.onaudioprocess = null;
        }
        this.input = null;
      }
      this.resetPhrase();
    }

    async listen(mode) {
      this.release();
      if (this.speech?.echo) this.stop(this.speech);
      if (!mode || this.paused || this.closed) {
        this.mic('off');
        return;
      }
      this.unlock();
      if (mode !== 'phone') {
        this.stop(this.speech);
        this.blockMicUntil = 0;
      }
      if (!window.isSecureContext) {
        this.mic('insecure');
        return;
      }
      if (!this.ctx || !navigator.mediaDevices?.getUserMedia) {
        this.mic('unavailable');
        return;
      }
      const session = this.session, c = this.ctx;
      this.micMode = mode;
      this.asking = true;
      this.mic('asking');
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true},
          video: false
        });
        if (session !== this.session) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        const input = this.input = {stream};
        // Berechtigungsdialoge können den Fokus vor oder nach der Freigabe zurückgeben.
        // Keine Verarbeitung im Hintergrund. Ein abgebrochener Versuch darf nie wieder anlaufen.
        if (this.paused) {
          await new Promise(resolve => {
            const timer = setTimeout(() => this.continueRequest?.(), 1500);
            this.continueRequest = () => {
              clearTimeout(timer);
              this.continueRequest = null;
              resolve();
            };
          });
          if (session !== this.session) return;
          if (this.paused) { this.listen(null); return; }
        }
        this.asking = false;
        this.unlock();
        const ended = () => {
          if (this.session !== session) return;
          this.release();
          this.mic('unavailable');
        };
        if (!stream.getAudioTracks().some(t => t.readyState === 'live')) { ended(); return; }
        stream.getTracks().forEach(t => { t.onended = ended; });
        input.source = c.createMediaStreamSource(stream);
        let received = false;
        const send = samples => {
          if (session !== this.session) return;
          received = true;
          this.detect(samples);
        };
        if (c.audioWorklet && window.AudioWorkletNode) {
          // Der Prozessor bündelt rund 40 ms und liefert ausschliesslich Stille am Ausgang.
          this.captureReady ??= (async () => {
            const code = [
              'class Mic extends AudioWorkletProcessor {',
              '  constructor(){super();this.data=new Float32Array(2048);this.used=0;this.port.onmessage=()=>this.done=true;}',
              // Firefox kann bei digitaler Stille den ganzen Eingangskanal auslassen.
              // Erst nach dem ersten echten Block die lautlose Ausgabe als Pausenzeit zählen.
              '  process(inputs,outputs){if(this.done)return false;',
              '    const input=inputs[0][0];if(input)this.received=true;',
              '    const samples=input||(this.received&&outputs[0][0]);',
              '    if(samples)for(const x of samples){',
              '    this.data[this.used++]=x;if(this.used===2048){',
              '      this.port.postMessage(this.data);this.used=0;',
              '    }}return true;}',
              '} registerProcessor("ted-mic",Mic);'
            ].join('\n');
            const url = URL.createObjectURL(new Blob([code], {type:'text/javascript'}));
            try { await c.audioWorklet.addModule(url); return true; }
            catch { return false; }
            finally { URL.revokeObjectURL(url); }
          })();
          const supported = await this.captureReady;
          if (session !== this.session) return;
          if (supported) {
            try {
              input.node = new AudioWorkletNode(c, 'ted-mic');
              input.node.port.onmessage = e => send(e.data);
              input.node.onprocessorerror = ended;
            } catch { /* Auch bei blockiertem Prozessor den zweiten Aufnahmeweg versuchen. */ }
          }
        }
        if (!input.node) {
          // Für lokale Dateistarts und ältere Browser ohne AudioWorklet.
          input.node = c.createScriptProcessor(2048, 1, 1);
          input.node.onaudioprocess = e => send(e.inputBuffer.getChannelData(0).slice());
        }
        input.sink = c.createGain();
        input.sink.gain.value = 0;
        input.source.connect(input.node).connect(input.sink).connect(c.destination);
        this.floor = .0012;
        this.mic(mode === 'test' ? 'recording' : 'listening');
        this.watchdog = setTimeout(() => {
          if (session !== this.session || received) return;
          this.release();
          this.mic('silent');
        }, 3000);
      } catch (err) {
        if (session !== this.session) return;
        this.release();
        this.mic(['NotAllowedError', 'SecurityError'].includes(err.name) ? 'denied' :
          err.name === 'NotFoundError' ? 'unavailable' : err.name === 'NotReadableError' ? 'occupied' : 'error');
      }
    }

    detect(samples) {
      if (!this.micMode) return;
      const c = this.ctx, dt = samples.length / c.sampleRate;
      let power = 0;
      for (let i=0; i<samples.length; i++) power += samples[i]*samples[i];
      const rms = Math.sqrt(power/samples.length);
      this.level(clamp((20*Math.log10(rms + .00001) + 62) / 50));
      // Der Test arbeitet unabhängig von der Spracherkennung und erfasst auch leise Eingänge.
      if (this.micMode === 'test') {
        this.phrase.push(samples);
        this.elapsed += dt;
        if (this.elapsed >= 3) this.playRecording(this.phrase);
        return;
      }
      if (this.busy || performance.now() < this.blockMicUntil) {
        if (this.activeSeconds) this.mic('listening');
        this.resetPhrase();
        return;
      }
      this.elapsed += dt;
      const loud = rms > Math.max(this.activeSeconds ? .002 : .0035, this.floor * (this.activeSeconds ? 1.65 : 2.45));
      if (!this.activeSeconds) {
        if (this.micMode === 'echo' && this.elapsed > 16) {
          this.release();
          this.mic('quiet');
          return;
        }
        if (!loud) this.floor = Math.min(.02, .92*this.floor + .08*rms);
        this.onset = loud ? this.onset+dt : 0;
        if (this.micMode === 'echo') {
          this.lead.push(samples);
          if (this.lead.length*dt > .27) this.lead.shift();
        }
        if (this.onset < .065) return;
        this.phrase = this.lead;
        this.mic('recording');
      } else if (this.micMode === 'echo') this.phrase.push(samples);
      this.activeSeconds += dt;
      this.quietSeconds = loud ? 0 : this.quietSeconds + dt;
      if (this.quietSeconds < .65 && this.activeSeconds < 10) return;
      if (this.micMode === 'phone') {
        this.resetPhrase();
        this.blockMicUntil = performance.now() + 450;
        this.mic('listening');
        this.heard();
        return;
      }
      this.finishEcho();
    }

    // Taste und Sprechpause schliessen denselben Satz genau einmal ab.
    finishEcho() {
      if (this.micMode !== 'echo' || !this.phrase.length) return;
      const dt = this.phrase[0].length / this.ctx.sampleRate;
      const trim = Math.floor(Math.max(0, this.quietSeconds - .13) / dt);
      this.playRecording(this.phrase.slice(0, Math.max(1, this.phrase.length - trim)), this.tedEcho);
    }

    playRecording(parts, higher = false) {
      const c = this.ctx;
      this.release();
      const buffer = c.createBuffer(1, parts.length * parts[0].length, c.sampleRate);
      let peak = 0;
      for (const [i, chunk] of parts.entries()) {
        buffer.copyToChannel(chunk, 0, i*chunk.length);
        for (const x of chunk) peak = Math.max(peak, Math.abs(x));
      }
      if (peak < .0005) { this.mic('silent'); return; }
      const v = this.speech = this.start('voice', clamp(.7 / peak, 1, 6));
      v.echo = true;
      v.meter = c.createAnalyser();
      v.meter.fftSize = 512;
      v.meter.smoothingTimeConstant = .45;
      v.spectrum = new Uint8Array(v.meter.frequencyBinCount);
      const source = c.createBufferSource();
      source.buffer = buffer;
      if (higher) source.playbackRate.value = 1.28;
      source.connect(v.meter).connect(v.out);
      v.nodes.push(v.meter);
      v.sources.push(source);
      source.onended = () => this.stop(v);
      this.mic('playing');
      source.start();
    }

    pause(keepRequest = false) {
      if (!(keepRequest && this.asking)) this.listen(null);
      if (this.paused) return;
      this.paused = true;
      for (const v of this.voices) this.stop(v);
      this.blockMicUntil = 0;
      this.loads?.abort();
      this.loads = null;
      this.cache.clear();
      this.ctx?.suspend().catch(() => {});
    }

    resume() {
      if (this.closed || !this.paused) return;
      this.paused = false;
      this.continueRequest?.();
      if (!this.ctx) return;
      this.ctx.resume().catch(() => {});
      for (const [name, pan] of this.wanted) this.loop(name, true, pan);
    }

    close() {
      if (this.closed) return;
      this.pause();
      this.closed = true;
      this.wanted.clear();
      this.ctx?.close().catch(() => {});
      this.ctx = this.noise = null;
    }
  }

  globalThis.TedAudio = TedAudio;
})();

/* Geräuschwerkstatt. Der Browser erzeugt alles aus gefiltertem Rauschen und Teiltönen.
   Die Fahrt liefert Ereignisse. Die Tonuhr beeinflusst nie den Simulationsschritt. */
(() => {
  'use strict';
  const FR = globalThis.FR ||= {};
  const clamp = n => Math.max(0, Math.min(1, n));
  const midi = n => 440 * 2 ** ((n-69)/12);

  FR.audio = function audio() {
    let ctx, sounds, song, ride, noise, mew, wind, scrape, rumble;
    let effects = .65, music = .22, active = false, nextBeat = 0, beat = 0;
    let lastKnock = -1, lastCry = -2, nextFlap = 0, lastPurr = -2;
    function gain(target, value = 0) {
      const out = ctx.createGain();
      out.gain.value = value;
      out.connect(target);
      return out;
    }
    function fade(node, value, decay = .023) {
      node.gain.setTargetAtTime(value, ctx.currentTime, decay);
    }
    function filter(type, hz, q) {
      const f = ctx.createBiquadFilter();
      f.type = type; f.frequency.value = hz; f.Q.value = q;
      return f;
    }
    function bed(type, hz, rate) {
      const src = ctx.createBufferSource(), f = filter(type, hz, .85), out = gain(ride);
      src.buffer = noise; src.loop = true; src.playbackRate.value = rate;
      src.connect(f).connect(out); src.start(0, rate);
      return {src, f, out};
    }
    function mix(fx, bg) {
      effects = clamp(fx); music = clamp(bg);
      if (!ctx) return;
      fade(sounds, effects); fade(song, active ? music : 0);
    }
    function unlock() {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return;
      if (!ctx) {
        try { ctx = new Audio(); } catch { return; }
        sounds = gain(ctx.destination, effects); song = gain(ctx.destination);
        ride = gain(sounds);
        noise = ctx.createBuffer(1, ctx.sampleRate*2, ctx.sampleRate);
        const samples = noise.getChannelData(0);
        let seed = 843;
        for (let i = 0; i < samples.length; i++) {
          seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
          samples[i] = seed / 2147483648 - 1;
        }
        wind = bed('lowpass', 390, .78);
        scrape = bed('bandpass', 1200, 1.01);
        rumble = bed('lowpass', 180, .51);
        mew = ctx.createPeriodicWave(new Float32Array(10),
          Float32Array.from([0,1,.49,.29,.19,.36,.22,.056,.04,.012]));
        document.addEventListener('visibilitychange', () => {
          if (document.hidden) {
            update(null, false);
            ctx.suspend().catch(() => {});
          } else if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        });
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    }
    function envelope(source, start, duration, peak, bus, attack = .004) {
      const g = gain(bus);
      g.gain.setValueAtTime(0,start);
      g.gain.linearRampToValueAtTime(peak,start+attack);
      g.gain.exponentialRampToValueAtTime(.00001,start+duration);
      source.connect(g);
    }
    function tone(t, from, to, length, volume, bus = sounds, type = 'sine') {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, t+length*.72);
      envelope(osc,t,length,volume,bus);
      osc.start(t); osc.stop(t+length+.01);
    }
    function rustle(t, hz, length, strength, bus = sounds) {
      const src = ctx.createBufferSource(), f = filter('bandpass', hz, .68);
      src.buffer = noise;
      src.connect(f);
      envelope(f, t, length, strength, bus, .002);
      src.start(t,t%1.25); src.stop(t + length + .01);
    }
    function cardboard(t, amount, bus = sounds) {
      rustle(t, 930, .095, .35 * amount, bus);
      rustle(t + .023, 2540, .081, .22 * amount, bus);
      rustle(t + .069, 1270, .104, .19 * amount, bus);
    }
    function meow(t) {
      const osc = ctx.createOscillator(), f = filter('lowpass', 800, .85);
      osc.setPeriodicWave(mew);
      const a = osc.frequency;
      a.setValueAtTime(355, t);
      a.exponentialRampToValueAtTime(685,t+.108);
      a.exponentialRampToValueAtTime(630,t+.21);
      a.exponentialRampToValueAtTime(443,t+.357);
      a.exponentialRampToValueAtTime(466,t+.426);
      f.frequency.setValueAtTime(685,t);
      f.frequency.exponentialRampToValueAtTime(3420,t+.15);
      f.frequency.exponentialRampToValueAtTime(680,t+.44);
      const g = gain(ride);
      g.gain.setValueCurveAtTime(Float32Array.from([0,.078,.135,.115,.086,.055,.025,0]),t,.48);
      osc.connect(f).connect(g);
      osc.start(t); osc.stop(t+.49);
    }
    function purr(t) {
      // Leises, gepulstes Brummen mit zwei verschieden langen Atemzügen.
      for (const [start, dur, hz] of [[t,.38,27],[t+.4,.49,24]]) {
        const main = ctx.createOscillator(), pulse = ctx.createOscillator();
        const depth = ctx.createGain(), body = ctx.createGain();
        main.type = 'triangle'; main.frequency.value = hz*4;
        pulse.frequency.value = hz; depth.gain.value = .69;
        pulse.connect(depth).connect(body.gain);
        main.connect(body);
        const g = gain(ride);
        body.connect(g);
        g.gain.setValueCurveAtTime(Float32Array.from([0,.056,.076,.059,.053,0]),start,dur);
        main.start(start); pulse.start(start);
        main.stop(start+dur+.01); pulse.stop(start+dur+.01);
      }
    }
    function click() {
      if (!ctx || !effects) return;
      const t = ctx.currentTime;
      tone(t,710,338,.048,.067);
      rustle(t,3800,.036,.038);
    }
    function event(name, value = 0) {
      if (!ctx || !effects) return;
      const t = ctx.currentTime;
      switch (name) {
        case 'start': cardboard(t,.58); break;
        case 'load': cardboard(t,.15,ride); break;
        case 'pillow': {
          const hit = clamp(value / 750);
          tone(t,104,47,.14,.05+.09*hit,ride);
          rustle(t,430,.16,.12+.38*hit,ride);
          rustle(t+.012,1020,.09,.1*hit,ride);
          break;
        }
        case 'landing':
        case 'impact': {
          if (value < 40 || (name === 'impact' && t-lastKnock < .07)) break;
          lastKnock = t;
          const hit = clamp(value / 530);
          tone(t,160+hit*52,56,.155+hit*.13,.06+.2*hit,ride);
          rustle(t,280,.24,.12+.6*hit,ride);
          cardboard(t+.01,.2+.8*hit,ride);
          break;
        }
        case 'spring':
          rustle(t,2300,.047,.24,ride);
          tone(t,430,126,.059,.1,ride,'triangle');
          tone(t,180,670,.41,.16,ride,'triangle');
          tone(t+.016,365,980,.34,.06,ride); break;
        case 'crash':
          cardboard(t,.88,ride);
          if (t-lastCry > 1.5) { meow(t+.115); lastCry = t; }
          break;
        case 'can':
          tone(t,987,990,.23,.094,ride);
          tone(t+.051,1480,1478,.3,.078,ride);
          rustle(t,5400,.058,.075,ride);
          if (t-lastPurr > 1.7) { purr(t+.08); lastPurr = t; }
          break;
        case 'win':
        case 'flag':
          (name === 'win' ? [71,74,78,81] : [69,76]).forEach((n,i) => {
            tone(t+i*.078,midi(n)*1.01,midi(n),.45,.1);
            tone(t+i*.078,midi(n)*2,midi(n)*2,.24,.021);
          });
          break;
      }
    }

    // Ein kleines gezupftes Thema mit Pausen für die Geräusche auf der Fahrt.
    const bass = [47,42,43,38,40,45,38,42];
    const melody = [
      [66,0,69,71,0,66,0,62], [64,0,0,61,0,0,0,0],
      [62,0,66,0,71,0,69,0], [66,0,64,0,62,0,0,0],
      [64,0,0,67,0,71,0,74], [73,0,69,0,64,0,0,0],
      [66,0,69,0,0,74,73,0], [69,0,66,0,61,0,0,0]
    ];
    function schedule(t) {
      if (!music) return;
      nextBeat = Math.max(nextBeat,t+.002);
      while (nextBeat < t+.078) {
        const bar = (beat >> 3) % 8, step = beat % 8, n = melody[bar][step];
        if (step === 0 || step === 4) {
          const f = midi(bass[bar] + (step ? 7 : 0));
          tone(nextBeat,f*1.008,f,1.26,.143,song);
          tone(nextBeat,f*2,f*2,.52,.039,song,'triangle');
        }
        if (n) {
          const f = midi(n);
          tone(nextBeat,f*1.003,f,.86,.126,song);
          tone(nextBeat,2.006*f,2.001*f,.38,.038,song);
          tone(nextBeat,3.03*f,3.02*f,.19,.015,song);
        }
        if (step === 2 || step === 6) rustle(nextBeat,2800,.2,.058,song);
        nextBeat += step % 2 ? .193 : .234; beat++;
      }
    }
    function update(state, playing) {
      if (!ctx) return;
      const run = Boolean(state && playing && !document.hidden);
      if (run !== active) {
        active = run;
        fade(ride,run ? 1 : 0); fade(song,run ? music : 0);
        nextBeat = ctx.currentTime;
      }
      if (!run) return;
      const t = ctx.currentTime, b = state.box;
      const v = clamp(Math.hypot(b.vx,b.vy)/850), track = state.grounded ? v : 0;
      fade(wind.out,.28 * v*v,.12); fade(scrape.out,.145 * Math.sqrt(track),.045);
      fade(rumble.out,.27 * track,.043);
      wind.f.frequency.setTargetAtTime(310+800*v,t,.12);
      scrape.f.frequency.setTargetAtTime(470+1330*v,t,.09);
      scrape.src.playbackRate.setTargetAtTime(.43+1.11*v,t,.08);
      if (effects && t >= nextFlap && v > .15) {
        cardboard(t,.044 + .11*v,ride);
        nextFlap = t + .39 - v*.23 + .06*Math.sin(t*9.1);
      }
      schedule(t);
    }
    return {unlock, mix, click, event, update};
  };
})();

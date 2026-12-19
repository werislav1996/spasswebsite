/* Purrtal – room tone, responsive score and the institute's intercom.
   Load voices.js, voices2.js and voices3.js before sound.js. All media are local, including the speech.
   const audio = new PurrSound((speaker, text, seconds) => showCaption(...))
   audio.unlock() in the input gesture. room(1..36) or menu() sets the ambience.
   say('intro'|'hint'|'solved'|'reset'|'offer'|'bonus'|'shortcut'|'daily'|'night'|'archive'|'final')
   say('secret1'..'secret12'|'discover1'..'discover12'|'shift1'..'shift10'|'lounge'), award(0..3, 'time'|'gates'|'master'|'shortcut')
   fx(name, stereoPan = 0, strength = 1, via = false, position = null, relativeVelocity = null)
   pause(bool), settings({ music, effects, voice })
   react('fall'|'groom'|'wrongEar'|'order') queues at most one optional intercom aside.
   spatial(run, dt) goes after physics and before dispatching events.
   Levels are 0..1. Muting Diana keeps the timed subtitles. dispose() releases the context. */
(() => {
  'use strict';
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, Number.isFinite(v) ? v : 0));
  const tune = (n) => 220 * 2 ** (n / 12);
  const choose = (a) => a[Math.floor(Math.random() * a.length)];
  const jitter = (size = 0.06) => 1 + size * (Math.random() * 2 - 1);
  const wallTime = () => performance.now() / 1000;
  const wetLevel = 10 ** (-5 / 20);
  const cooldown = {
    step: 0.088,
    land: 0.13,
    bad: 0.16,
    can: 0.115,
    bounce: 0.065,
    meow: 0.42,
    ui: 0.045,
    warp: 0.28, // longer than the full exit envelope, including the bell
    jet: 0.14,
    light: 0.085,
    echo: 0.24,
    ear: 0.1,
    pad: 0.12,
    belt: 0.38,
    deck: 0.26,
    fan: 0.18,
    spin: 0.088,
    halt: 0.14,
    chime: 0.23,
    seal: 6.8,
    brake: 1.3,
  };
  // The force of a button press and the loudness at the listener are independent.
  const apparatus = new Set([
    'warp',
    'belt',
    'fan',
    'spin',
    'motor',
    'halt',
    'timer',
    'tick',
    'chime',
    'deck',
    'brake',
    'seal',
  ]);
  const drives = ['platform', 'belt', 'fan'];
  // The first successful use of a machine may follow an introduction. Fleeting
  // observations (in flight, standing still) only make sense in the moment.
  const importance = {
    motor: 2,
    belt: 3,
    spin: 2,
    fan: 3,
    timer: 2,
    timeout: 3,
    deck: 2,
    jet: 3,
    light: 3,
    echo: 3,
    order: 3,
    wrongEar: 3,
    parcel: 3,
    fall: 2,
    paper: 2,
    warp: 2,
    rebound: 2,
    flight: 1,
    groom: 1,
    wait: 1,
    carry: 1,
  };
  // Fixed arrival times avoid Doppler artefacts when the room changes. Each row
  // describes a different balance of early reflections and high-frequency damping.
  const arrivals = [
    [0.013, -0.71],
    [0.022, 0.63],
    [0.038, -0.45],
    [0.056, 0.78],
    [0.086, -0.74],
    [0.137, 0.47],
    [0.209, -0.21],
  ];
  const spaces = [
    { hz: 4450, reflections: [0.064, 0.049, 0.038, 0.027, 0.017, 0.009, 0.005], motor: 92 },
    { hz: 5800, reflections: [0.074, 0.098, 0.076, 0.055, 0.034, 0.026, 0.012], motor: 110 },
    { hz: 3790, reflections: [0.044, 0.062, 0.08, 0.066, 0.052, 0.033, 0.023], motor: 82.41 },
    { hz: 2650, reflections: [0.078, 0.058, 0.039, 0.023, 0.011, 0.005, 0], motor: 123.47 },
    { hz: 4110, reflections: [0.029, 0.038, 0.066, 0.092, 0.078, 0.051, 0.03], motor: 73.42 },
    { hz: 6370, reflections: [0.096, 0.074, 0.049, 0.058, 0.022, 0.009, 0.004], motor: 164.81 },
    { hz: 3170, reflections: [0.037, 0.043, 0.059, 0.043, 0.034, 0.025, 0.018], motor: 110 },
  ];
  const range = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const attenuation = (d) => 1 / (1 + 0.095 * d * d);
  const score = [
    // Pitches in semitones from A3, rests left for the clicks of the machinery.
    [0, null, 7, null, 14, 12, null, null, 3, null, null, 10, null, 7, 2, null],
    [0, null, null, null, 14, null, null, 7, null, null, 3, null, null, null, 2, null],
    [0, null, 7, null, null, 12, null, null, 10, 7, null, 2, null, null, 14, null],
    [12, null, 3, 7, null, null, 14, null, 7, null, 10, null, null, 3, 2, null],
    [0, null, 2, 7, null, 12, null, null, 14, null, null, 10, 7, null, null, null],
    [12, null, null, 7, null, null, 19, null, null, null, 14, 12, null, 3, null, null],
    [0, null, null, 7, null, 14, null, 12, null, null, 3, null, 7, null, 2, null],
  ];
  const footsteps = ['step0', 'step1', 'step2'];
  const stages = ['menu', 'ceramic', 'machine', 'kitchen', 'airmail', 'archive', 'night'];
  class PurrSound {
    constructor(caption) {
      this.caption = typeof caption === 'function' ? caption : () => {};
      this.bank = window.PurrAudioBank || { lines: {}, samples: {} };
      this.volume = { music: 0.72, effects: 0.86, voice: 1 };
      this.ctx = null;
      this.live = new Set();
      this.samples = new Map();
      this.recent = new Map();
      this.frame = 0;
      this.voiceVersion = 0;
      this.dialog = null;
      this.roomId = 0;
      this.stage = 0;
      this.resetIndex = 0;
      this.loungeIndex = 0;
      this.records = new Map();
      this.shift = 0;
      this.replies = new Map();
      this.pendingReply = null;
      this.paws = 0;
      this.mews = 0;
      this.paused = false;
      this.gates = [false, false];
      this.offset = 0;
      this.closed = false;
      this.timer = null;
      this.motion = null;
    }

    // A silent clock still drives subtitles if WebAudio is unavailable.
    _time() {
      if (this.paused) return this.frozen;
      return (this.ctx ? this.ctx.currentTime : wallTime()) + this.offset;
    }
    unlock() {
      if (this.closed) return;
      if (!this.ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        const before = this._time();
        try {
          this.ctx = new Audio({ latencyHint: 'interactive' });
          this._build();
        } catch {
          try {
            this.ctx?.close()?.catch(() => {});
          } catch {}
          this.ctx = null;
          return;
        }
        this.offset = before - this.ctx.currentTime;
        this._atmosphere();
        this._prefetch();
      }
      if (!this.paused && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      this._tick();
    }
    settings(levels = {}) {
      for (const key of Object.keys(this.volume)) {
        if (Number.isFinite(levels[key])) this.volume[key] = clamp(levels[key]);
        if (this.ctx) this._fade(this.mix[key].gain, this.volume[key], 0.022);
      }
      if (this.ctx) this._duck(!!this.dialog);
    }
    pause(on) {
      if (this.closed || this.paused === !!on) return;
      if (on) {
        this.frozen = this._time();
        this.paused = true;
        clearTimeout(this.timer);
        this.ctx?.suspend().catch(() => {});
      } else {
        this.offset = this.frozen - (this.ctx ? this.ctx.currentTime : wallTime());
        this.paused = false;
        this.ctx?.resume().catch(() => {});
        this._tick();
      }
    }
    menu() {
      this.room(0);
    }
    room(id) {
      const next = clamp(Math.round(id), 0, 36);
      const same = next === this.roomId && this.stage === Math.ceil(next / 6);
      this._cancelSpeech();
      this.pendingReply = null;
      this.reactions = next ? { heard: new Set(), ready: 0, warps: 0, sky: 0, idle: 0, carry: 0 } : null;
      this.roomId = next;
      this.shift = 0;
      this.stage = Math.ceil(next / 6);
      this.gates = [false, next === 1];
      this.recent.clear();
      this.frame++;
      this.coda = null;
      this.progress = 0;
      if (!this.ctx) return;
      for (const n of this.live) if (n.group === 'effects' || n.group === 'machine') this._cut(n);
      this._fade(this.pair.gain, 0, 0.06);
      this._still();
      if (!same) this._atmosphere();
      else this._space(this.stage);
      this._prefetch();
      this._tick();
    }
    dispose() {
      if (this.closed) return;
      this.closed = true;
      this.pendingReply = null;
      this.frame++;
      clearTimeout(this.timer);
      this._cancelSpeech();
      for (const n of this.live) this._cut(n);
      this.live.clear();
      this.samples.clear();
      this.ctx?.close().catch(() => {});
      this.ctx = null;
    }

    _gain(to, level = 1) {
      const g = this.ctx.createGain();
      g.gain.value = level;
      g.connect(to);
      return g;
    }
    _pan(to, side) {
      if (!this.ctx.createStereoPanner) return to;
      const node = this.ctx.createStereoPanner();
      node.pan.value = clamp(side, -1, 1);
      node.connect(to);
      return node;
    }
    _fade(param, value, seconds) {
      const now = this.ctx.currentTime;
      param.cancelScheduledValues(now);
      param.setTargetAtTime(value, now, seconds);
    }
    _build() {
      const c = this.ctx,
        limit = c.createDynamicsCompressor();
      limit.threshold.value = -7;
      limit.knee.value = 5;
      limit.ratio.value = 9;
      limit.attack.value = 0.003;
      limit.release.value = 0.17;
      limit.connect(c.destination);
      this.duck = this._gain(limit);
      this.mix = {
        music: this._gain(this.duck, this.volume.music),
        effects: this._gain(this.duck, this.volume.effects),
        voice: this._gain(limit, this.volume.voice),
      };
      // The delay taps receive signals after volume controls. They have no feedback path.
      this.space = this._gain(limit, 0.85);
      this.wall = c.createBiquadFilter();
      this.duck.connect(this.wall);
      this.mix.voice.connect(this.wall);
      this.taps = arrivals.map(([seconds, pan]) => {
        const d = c.createDelay(0.25);
        d.delayTime.value = seconds;
        const g = this._gain(this._pan(this.space, pan), 0);
        this.wall.connect(d).connect(g);
        return g.gain;
      });
      this.noise = c.createBuffer(1, Math.ceil(c.sampleRate * 2.35), c.sampleRate);
      const pixels = this.noise.getChannelData(0);
      for (let i = 0; i < pixels.length; i++) pixels[i] = Math.random() * 2 - 1;
      this.pair = this._gain(this.mix.effects, 0);
      this.bed = this._gain(this.mix.effects, 0.8);
      // Quiet non-harmonic beating of ventilation fans. Continuous sources are created once.
      for (const [hz, amount, pan] of [
        [55, 0.024, 0.05],
        [110, 0.016, -0.48],
        [110.39, 0.013, 0.48],
        [165.15, 0.006, 0.59],
        [329.82, 0.003, -0.54],
      ]) {
        const osc = c.createOscillator();
        osc.frequency.value = hz;
        osc.connect(this._gain(this._pan(this.bed, pan), amount));
        osc.start();
      }
      const vent = c.createBufferSource(),
        low = c.createBiquadFilter();
      vent.buffer = this.noise;
      vent.loop = true;
      low.frequency.value = 720;
      vent.connect(low).connect(this._gain(this.bed, 0.036));
      vent.start();
      this.portals = [-0.52, 0.52].map((x, i) => {
        const p = this._pan(this.pair, x),
          r = c.createOscillator();
        r.frequency.value = i === 0 ? 220 : 220.56;
        r.connect(this._gain(p, 0.012));
        r.start();
        return p;
      });
      this._motionGraph();
    }
    // These sources and filters belong to the context, never to a physics frame.
    // A machine has three finite paths to the listener: direct and once via each flap.
    _motionGraph() {
      const c = this.ctx;
      this.targets = new WeakMap();
      const layer = (out, hz, q, amount = 0) => {
        const src = c.createBufferSource(),
          filter = c.createBiquadFilter();
        src.buffer = this.noise;
        src.loop = true;
        filter.type = 'bandpass';
        filter.frequency.value = hz;
        filter.Q.value = q;
        const p = this._pan(out, 0),
          gain = this._gain(p, amount);
        src.connect(filter).connect(gain);
        src.start(0, Math.random());
        return { pan: p.pan, gain: gain.gain, hz: filter.frequency, rate: src.playbackRate };
      };
      this.wind = layer(this.mix.effects, 620, 0.85);
      this.roll = layer(this.mix.effects, 345, 1.92);
      // At most one motor per family. Allocate on first use, then keep the
      // audio graph intact on retries, in the sandbox and between chapters.
      this.drives = new Map();
      this._createDrive = (kind) => {
        const p = this._pan(this.mix.effects, 0),
          out = this._gain(p, 0),
          motor = c.createOscillator();
        motor.type = kind === 'fan' ? 'sine' : 'triangle';
        motor.connect(this._gain(out, kind === 'platform' ? 0.034 : 0.025));
        motor.start();
        const wind = layer(out, 400, kind === 'belt' ? 2.1 : 0.82, kind === 'fan' ? 0.097 : 0.076);
        const drive = { gain: out.gain, pan: p.pan, hz: motor.frequency, wind };
        this.drives.set(kind, drive);
        return drive;
      };
      this.mix.machine = c.createGain();
      this.machineNoise = layer(this.mix.machine, 435, 0.87, 0.061);
      this.motor = c.createOscillator();
      this.motor.connect(this._gain(this.mix.machine, 0.021));
      this.motor.start();
      this.paths = [0, 0.009, 0.009].map((delay) => {
        const p = this._pan(this.mix.effects, 0),
          g = this._gain(p, 0);
        const lp = c.createBiquadFilter();
        lp.frequency.value = 2700;
        let src = this.mix.machine;
        if (delay) {
          const tap = c.createDelay(0.05);
          tap.delayTime.value = delay;
          src = src.connect(tap);
        }
        src.connect(lp).connect(g);
        return { pan: p.pan, gain: g.gain, hz: lp.frequency };
      });
    }
    // AudioParam.value lags behind a ramp. Compare desired values instead so a
    // stationary camera produces no new automation events on the sound thread.
    _move(param, value, seconds = 0.055, epsilon = 0.0005) {
      if (!param || !Number.isFinite(value)) return;
      if (Math.abs((this.targets.get(param) ?? Infinity) - value) < epsilon) return;
      this.targets.set(param, value);
      this._fade(param, value, seconds);
    }
    _still() {
      this.motion = null;
      this._move(this.wind.gain, 0, 0.028);
      this._move(this.roll.gain, 0, 0.024);
      for (const drive of this.drives.values()) {
        this._move(drive.gain, 0, 0.024);
        drive.source = null;
      }
      for (const path of this.paths) this._move(path.gain, 0, 0.06);
    }
    _path(route, pan, gain, hz) {
      const path = this.paths[route];
      this._move(path.pan, pan, 0.05, 0.018);
      this._move(path.gain, gain, 0.065, 0.003);
      this._move(path.hz, hz, 0.082, 48);
    }
    // Work with simulation time, including when audio is unavailable and we
    // only display subtitles. A stationary camera alone isn't an idle Ted.
    _observe(run, dt) {
      const r = this.reactions;
      if (!r || run.level.sandbox) return;
      const p = run.player,
        v = p.v;
      const idle =
        p.grounded &&
        Math.abs(v.x) + Math.abs(v.z) < 0.1 &&
        Math.abs(run.yaw - r.yaw) + Math.abs(run.pitch - r.pitch) < 0.003;
      r.yaw = run.yaw;
      r.pitch = run.pitch;
      r.idle = idle ? r.idle + dt : 0;
      r.sky = p.grounded ? 0 : r.sky + dt;
      r.carry = run.held ? r.carry + dt : 0;
      if (r.sky >= 0.88 && r.sky - dt < 0.88 && v.y > -9.8) this.react('flight');
      if (r.carry >= 6 && r.carry - dt < 6) this.react('carry');
      if (r.idle >= 29 && r.idle - dt < 29) this.react('wait');
    }
    // Use the nearest active device as the room's one motor. Its direct sound
    // and both through-flap routes switch together, without adding audio nodes.
    _device(run, m, eye) {
      let nearest = Infinity,
        point,
        mode;
      const consider = (at, kind) => {
        const d = (eye.x - at[0]) ** 2 + (eye.y - at[1]) ** 2 + (eye.z - at[2]) ** 2;
        if (d < nearest) {
          nearest = d;
          point = at;
          mode = kind;
        }
      };
      run.level.jets?.forEach((jet, i) => {
        if (run.jetActive?.(i) !== false) consider(jet, 'jet');
      });
      run.level.beams?.forEach((beam, i) => {
        if (!run.lit?.[i]) consider(beam.from, 'beam');
        else consider(beam.target, 'lit');
      });
      if (!point || (m.device === point && m.mode === mode)) return;
      m.device = point;
      m.mode = mode;
      m.origin.set(point[0], point[1] + (mode === 'jet' ? 0.12 : 0), point[2]);
      const [motor, hiss, gain] =
        mode === 'jet' ? [73.42, 810, 0.109] : mode === 'beam' ? [164.81, 1720, 0.038] : [220, 840, 0.021];
      this._move(this.motor.frequency, motor, 0.19);
      this._move(this.machineNoise.hz, hiss, 0.16);
      this._move(this.machineNoise.gain, gain, 0.16);
    }
    // A moving source can arrive directly or through either connected flap.
    // Ray checks are cached at the occlusion rate. Distances and directions
    // still follow every pan and move, even when a flap rides a platform.
    _route(m, pos, route = {}, refresh = true) {
      const { run } = m,
        eye = run.eye,
        rightX = Math.cos(run.yaw),
        rightZ = -Math.sin(run.yaw);
      const pan = (p) =>
        clamp(((p.x - eye.x) * rightX + (p.z - eye.z) * rightZ) / Math.max(0.58, range(eye, p)), -0.95, 0.95);
      if (refresh) route.clear = run.sight(eye, pos, true);
      let energy = attenuation(range(eye, pos)) * (route.clear ? 1 : 0.19);
      let side = pan(pos) * energy,
        via = 0;
      if (run.paired) {
        for (let i = 0; i < 2; i++) {
          const local = run.gates[i],
            remote = run.gates[1 - i];
          if (refresh) route[i] = run.sight(remote.pos.clone().addScaledVector(remote.n, 0.08), pos, true);
          if (!route[i] || !m.clear[i + 1]) continue;
          if (
            local.n.dot(eye) < local.n.dot(local.pos) - 0.1 ||
            remote.n.dot(pos) < remote.n.dot(remote.pos) - 0.1
          )
            continue;
          const spill = 0.89 * attenuation(range(eye, local.pos) + range(pos, remote.pos));
          via += spill;
          side += spill * pan(local.pos);
        }
      }
      energy += via;
      route.pan = clamp(side / Math.max(0.00001, energy), -0.96, 0.96);
      route.level = Math.sqrt(clamp(energy));
      route.damping = route.clear ? 1 : via > 0.075 ? 0.78 : 0.35;
      return route;
    }
    _driveMotion(m, eye, dt, refresh) {
      const { run } = m;
      for (const kind of drives) {
        let driver = this.drives.get(kind),
          unit,
          speed = 0,
          loudest = 0;
        for (const d of run.machines || []) {
          if (d.kind !== kind) continue;
          const speedHere = kind === 'fan' ? clamp(d.power) : d.v.length();
          if (speedHere < 0.013) continue;
          let strength = attenuation(range(eye, d.p));
          if (run.paired)
            for (let i = 0; i < 2; i++)
              strength = Math.max(
                strength,
                0.89 * attenuation(range(eye, run.gates[i].pos) + range(d.p, run.gates[1 - i].pos)),
              );
          if (strength > loudest) {
            loudest = strength;
            speed = speedHere;
            unit = d;
          }
        }
        if (!unit) {
          if (driver?.source) {
            this._move(driver.gain, 0, kind === 'fan' ? 0.125 : 0.04);
            driver.source = null;
          }
          continue;
        }
        driver ||= this._createDrive(kind);
        const changed = driver.source !== unit;
        if (changed) {
          driver.source = unit;
          driver.phase = 0;
          driver.braking = false;
        }
        const path = this._route(m, unit.p, (driver.route ||= {}), refresh || changed);
        let pitch, hiss, gain;
        if (kind === 'fan') {
          pitch = 43 + speed * (unit.pull ? 54 : 71);
          hiss = 270 + speed * (unit.pull ? 850 : 1260);
          gain = speed * (0.85 + 0.15 * Math.cos(driver.phase * 2 * Math.PI));
          driver.phase = (driver.phase + dt * (1.3 + speed * 3.7)) % 1;
        } else if (kind === 'belt') {
          const loaded = run.cans.some((b) => b !== run.held && b.ride === unit);
          pitch = 68 + 23 * speed - (loaded ? 7 : 0);
          hiss = 330 + speed * 148;
          // The joints in the belt pass its rollers once per 55 cm of travel.
          driver.phase = (driver.phase + (dt * speed) / 0.55) % 1;
          gain =
            clamp(speed / 1.8) * (0.56 + (loaded ? 0.16 : 0) + 0.23 * Math.cos(driver.phase * Math.PI) ** 8);
        } else {
          pitch = 57 + 32 * speed;
          hiss = 216 + 108 * speed;
          gain = 0.83 * Math.sqrt(clamp(speed / 1.3));
          const approaching = unit.sign < 0 ? unit.progress < 0.085 : unit.progress > 0.915;
          if (approaching && !driver.braking && !changed) this.fx('brake', path.pan, 1, false, unit.p);
          driver.braking = approaching;
        }
        this._move(driver.hz, pitch, 0.08, 0.51);
        this._move(driver.wind.hz, hiss * path.damping, 0.08, 15);
        this._move(driver.wind.rate, clamp(pitch / 95, 0.35, 2), 0.066, 0.018);
        this._move(driver.gain, gain * path.level, 0.04, 0.003);
        this._move(driver.pan, path.pan, 0.045, 0.012);
      }
      // The seal is a local cue, not a navigation beacon across the room.
      const seal = run.seal;
      if (refresh && seal?.pos && !seal.found && range(eye, seal.pos) < 3.3 && run.sight(eye, seal.pos, true))
        this.fx('seal', 0, 1, false, seal.pos);
    }
    spatial(run, dt) {
      if (this.paused || this.closed || !run?.player) return;
      if (run.won) {
        this.pendingReply = null;
        if (this.motion) {
          this._still();
          this._fade(this.pair.gain, 0, 0.07);
        }
        return;
      }
      this._observe(run, clamp(dt, 0, 0.1));
      if (!this.ctx) return;
      const p = run.player,
        v = p.v,
        pair = !!run.paired;
      if (!this.motion) {
        // The dispenser, microphone or door motor acts as a local sound source.
        const point = run.drops?.at || run.ears?.[0] || run.level.exit;
        const origin = run.eye;
        const motor = origin
          .clone()
          .set(point[0], point[1] + (run.drops?.at || run.ears?.[0] ? 0 : 2.36), point[2]);
        this.motion = {
          elapsed: 1,
          obstruct: 0,
          origin: motor,
          clear: [true, true, true],
          inlet: [true, true],
          paired: false,
          rollPhase: 0,
          sandbox: !!run.level.sandbox,
          run,
        };
        if (run.level.sandbox) this._space(1);
        // Branches share id 0 with free play. Use the adjacent chapter's
        // room tone and score, with a closer, drier sound inside the alcove.
        if (run.level.secret) {
          this.stage = clamp(Math.ceil(run.level.secret / 2), 1, 6);
          this._atmosphere();
          this._fade(this.space.gain, 0.42, 0.27);
          this._fade(this.bed.gain, 0.51, 0.25);
        }
      }
      const m = this.motion;
      // Steps, landings and pitch glides use this very tick's state.
      m.sneak = !!p.sneaking;
      m.carry = !!run.held;
      m.speed = Math.hypot(v.x, v.y, v.z);
      m.jet = p.grounded ? 0 : clamp((m.speed - 4.65) / 12);
      m.phase =
        run.pending > 0 || run.machines?.some((d) => d.kind === 'timer' && d.stage !== 'idle' && d.left > 0)
          ? 'timer'
          : run.open && !m.sandbox
            ? 'solved'
            : run.heard > 0 ||
                run.pads.some(Boolean) ||
                run.canWarps > 0 ||
                run.lit?.some(Boolean) ||
                run.echoPad >= 0
              ? 'progress'
              : pair
                ? 'paired'
                : 'idle';
      m.elapsed += clamp(dt, 0, 0.1);
      if (m.elapsed < 1 / 30 && m.paired === pair) return;
      const delta = Math.min(0.1, m.elapsed);
      m.elapsed = 0;
      const eye = run.eye,
        rightX = Math.cos(run.yaw),
        rightZ = -Math.sin(run.yaw);
      const pan = (point) =>
        clamp(
          ((point.x - eye.x) * rightX + (point.z - eye.z) * rightZ) / Math.max(0.58, range(eye, point)),
          -0.95,
          0.95,
        );
      const gates = run.gates;
      const moved = m.left !== gates[0] || m.right !== gates[1];
      m.left = gates[0];
      m.right = gates[1];
      this.gates[0] = !!gates[0];
      this.gates[1] = !!gates[1];
      m.obstruct -= delta;
      const refresh = m.obstruct <= 0 || moved;
      if (refresh) {
        m.obstruct = 0.17;
        if (run.level.jets?.length || run.level.beams?.length) this._device(run, m, eye);
        m.clear[0] = run.sight(eye, m.origin, true);
        if (pair)
          for (let i = 0; i < 2; i++) {
            const gate = gates[i];
            m.clear[1 + i] = run.sight(eye, gate.pos, true);
            m.inlet[i] = run.sight(gate.pos.clone().addScaledVector(gate.n, 0.08), m.origin, true);
          }
      }
      if (run.machines?.length || run.seal || this.drives.size) this._driveMotion(m, eye, delta, refresh);
      const clear = m.clear[0];
      this._path(
        0,
        pan(m.origin),
        attenuation(range(eye, m.origin)) * (clear ? 0.83 : 0.25),
        clear ? 4200 : 580,
      );
      let nearest = 30;
      for (let i = 0; i < 2; i++) {
        if (!pair) {
          this._move(this.paths[1 + i].gain, 0);
          continue;
        }
        const local = gates[i],
          remote = gates[1 - i];
        const d = range(eye, local.pos),
          src = range(m.origin, remote.pos);
        const front = local.n.dot(eye) >= local.n.dot(local.pos) - 0.1;
        const facing = remote.n.dot(m.origin) >= remote.n.dot(remote.pos) - 0.1;
        const audible = m.clear[1 + i] && front,
          feed = m.inlet[1 - i] && facing;
        nearest = Math.min(nearest, d);
        const spill =
          attenuation(d) * (0.16 + 0.79 * attenuation(src)) * (audible ? 1 : 0.14) * (feed ? 1 : 0.32);
        const side = pan(local.pos);
        this._move(this.portals[i]?.pan, side, 0.065, 0.018);
        this._path(i + 1, side, spill, audible && feed ? 3350 : 890);
      }
      // Distinct but quiet edge resonance, with a ceiling even at contact.
      const pairLevel = pair ? 0.16 + 0.59 * attenuation(nearest) : 0;
      if (moved || pair !== m.paired) this.targets.delete(this.pair.gain);
      this._move(this.pair.gain, pairLevel, 0.097, 0.006);
      m.paired = pair;
      // Colour a dive more darkly than a level flight. Only the lateral
      // component of the wind should move across Ted's ears as he turns.
      const speed = Math.max(0.001, m.speed),
        descent = clamp(-v.y / speed),
        crosswind = (v.x * rightX + v.z * rightZ) / speed;
      this._move(this.wind.gain, m.jet * (0.119 + 0.063 * m.jet), m.jet > 0 ? 0.073 : 0.03);
      this._move(this.wind.hz, 442 + (1630 - 780 * descent) * m.jet, 0.071, 24);
      this._move(this.wind.pan, 0.52 * crosswind * m.jet, 0.065, 0.015);
      this._move(this.wind.rate, 0.78 + 0.66 * m.jet, 0.072, 0.009);
      // Pick the most audible rolling tin. A held, airborne or stationary one
      // never rubs against the floor. A light seam click follows actual travel.
      let level = 0,
        rate = 0,
        where = 0;
      for (const b of run.cans) {
        if (b === run.held || !b.grounded) continue;
        const conveyor = b.ride?.kind === 'belt' ? b.ride.v : null;
        const speed = Math.hypot(b.v.x + (conveyor?.x || 0), b.v.z + (conveyor?.z || 0));
        if (speed < 0.17) continue;
        const gain = attenuation(range(b.p, eye)) * clamp(speed / 4.6);
        if (gain > level) {
          level = gain;
          rate = speed;
          where = pan(b.p);
        }
      }
      this._move(this.roll.gain, 0.125 * Math.sqrt(level), 0.027);
      if (level > 0) {
        this._move(this.roll.hz, 226 + Math.min(12, rate) * 104, 0.037, 8);
        this._move(this.roll.pan, where, 0.04, 0.018);
        m.rollPhase += (Math.min(9, rate) * delta) / 1.18;
        if (m.rollPhase >= 1) {
          m.rollPhase %= 1;
          this._clip(
            'clink',
            this.ctx.currentTime,
            0.094 * Math.sqrt(level),
            where,
            1.34 * jitter(),
            2290,
            'effects',
            0.093,
          );
        }
      } else m.rollPhase = 0;
    }
    _space(stage) {
      const { hz, reflections, motor } = spaces[stage];
      this._fade(this.wall.frequency, hz, 0.13);
      this.taps.forEach((param, i) => this._fade(param, reflections[i], 0.12));
      this.targets.delete(this.motor.frequency);
      this._move(this.motor.frequency, motor, 0.16);
      this._move(this.machineNoise.hz, 435, 0.16);
      this._move(this.machineNoise.gain, 0.061, 0.16);
    }
    _atmosphere() {
      const now = this.ctx.currentTime;
      this.beat = 0;
      this.progress = 0;
      this.nextBeat = now + 0.24;
      this._space(this.stage);
      this.nextMachine = now + 2.7 + Math.random() * 2;
      this._fade(this.bed.gain, [0.5, 0.74, 1, 0.66, 0.91, 0.56, 0.45][this.stage], 0.42);
      this._fade(this.space.gain, [0.73, 1, 0.82, 0.51, 0.91, 0.76, 0.82][this.stage], 0.35);
      for (const n of this.live) if (n.group === 'music') this._cut(n);
    }
    _duck(talking) {
      if (this.ctx)
        this._fade(this.duck.gain, talking && this.volume.voice > 0 ? wetLevel : 1, talking ? 0.036 : 0.17);
    }
    _cut(n) {
      if (n.cut) return;
      n.cut = true;
      try {
        const t = this.ctx.currentTime;
        const gain = n.gain.gain;
        if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(t);
        else {
          const val = gain.value;
          gain.cancelScheduledValues(t);
          gain.setValueAtTime(val, t);
        }
        gain.linearRampToValueAtTime(0, t + 0.022);
        n.source.stop(t + 0.025);
      } catch {}
    }
    _play(source, group, at, duration, vol, pan, filter, attack, release, offset = 0) {
      const c = this.ctx;
      if (!c || this.closed || vol <= 0 || (this.live.size >= 70 && group !== 'voice')) return;
      at = Math.max(at, c.currentTime);
      const out = this.mix[group],
        spatial = pan ? this._pan(out, pan) : out;
      const gain = this._gain(spatial, 0);
      if (filter) source.connect(filter).connect(gain);
      else source.connect(gain);
      const param = gain.gain;
      param.setValueAtTime(0, at);
      param.linearRampToValueAtTime(vol, at + Math.min(attack, duration * 0.7));
      const end = at + duration;
      if (release > 0) {
        param.setValueAtTime(vol, Math.max(at + attack, end - release));
        param.exponentialRampToValueAtTime(0.00003, end);
      } else {
        param.setValueAtTime(vol, end - 0.008);
        param.linearRampToValueAtTime(0, end);
      }
      const n = { source, group, gain };
      this.live.add(n);
      source.onended = () => {
        this.live.delete(n);
        source.disconnect();
        filter?.disconnect();
        gain.disconnect();
        if (spatial !== out) spatial.disconnect();
      };
      if (source.buffer) source.start(at, offset);
      else source.start(at);
      source.stop(end + 0.008);
    }
    _tone(group, t, hz, to, d, vol, x = 0, attack = 0.008) {
      if (!this.ctx || vol <= 0) return;
      const osc = this.ctx.createOscillator();
      osc.frequency.setValueAtTime(hz, t);
      if (to !== hz) osc.frequency.exponentialRampToValueAtTime(to, t + d);
      this._play(osc, group, t, d, vol, x, null, attack, Math.abs(to / hz - 1) > 0.35 ? d * 0.6 : d - attack);
    }
    _air(t, d, vol, x, hz, to, front = 0.18, group = 'effects') {
      const c = this.ctx,
        source = c.createBufferSource(),
        bp = c.createBiquadFilter();
      source.buffer = this.noise;
      bp.type = 'bandpass';
      bp.Q.value = 0.9;
      bp.frequency.setValueAtTime(hz, t);
      bp.frequency.exponentialRampToValueAtTime(to, t + d);
      this._play(source, group, t, d, vol, x, bp, d * front, d * (1 - front), Math.random() * 0.35);
    }
    _decode(key) {
      const c = this.ctx;
      const data = this.bank.samples[key];
      if (!c || !data) return Promise.resolve(null);
      let job = this.samples.get(key);
      if (job) this.samples.delete(key);
      else {
        try {
          const raw = atob(data),
            buf = new Uint8Array(raw.length);
          for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
          job = c.decodeAudioData(buf.buffer).catch(() => null);
        } catch {
          job = Promise.resolve(null);
        }
      }
      this.samples.set(key, job);
      if (this.samples.size > 38) this.samples.delete(this.samples.keys().next().value);
      return job;
    }
    _prefetch() {
      if (!this.ctx) return;
      for (const clip of ['relay', 'switch', 'clink', 'mew', 'mrr', ...footsteps]) this._decode(clip);
      for (const type of ['intro', 'solved', 'hint']) {
        for (const [key] of this.bank.lines[this.roomId + '.' + type] || []) this._decode(key);
      }
    }
    _clip(key, t, vol, pan = 0, speed = 1, cutoff = 15000, group = 'effects', max = 10) {
      if (!this.ctx) return;
      const generation = this.frame,
        version = this.voiceVersion;
      this._decode(key).then((buf) => {
        if (
          !buf ||
          !this.ctx ||
          this.frame !== generation ||
          (group === 'voice' && version !== this.voiceVersion)
        )
          return;
        const c = this.ctx;
        if (c.currentTime > t + 0.29) return;
        const source = c.createBufferSource(),
          filter = c.createBiquadFilter();
        source.buffer = buf;
        source.playbackRate.value = speed;
        filter.frequency.value = cutoff;
        this._play(
          source,
          group,
          t,
          Math.min(max, (buf.duration - 0.036) / speed),
          vol,
          pan,
          filter,
          0.004,
          max < 3 ? 0.06 : 0,
          0.036,
        );
      });
    }

    _cancelSpeech() {
      this.voiceVersion++;
      this.nextRecord = null;
      const active = this.dialog;
      this.dialog = null;
      if (active?.captioned) this.caption('', '', 0);
      if (!this.ctx) return;
      for (const n of this.live) if (n.group === 'voice') this._cut(n);
      this._duck(false);
    }
    // One intercom, one pending aside. Explicit dialogue always takes priority.
    // Remember the last take across rooms so a retry doesn't repeat the joke.
    react(kind) {
      const rank = importance[kind],
        r = this.reactions;
      if (this.closed || this.paused || !r || !rank || r.heard.size >= 4 || r.heard.has(kind)) return false;
      if (!this.bank.lines['react.' + kind + '0']) return false;
      const t = this._time();
      const previous = this.replies.get(kind);
      if (previous && t < previous.at + 55) return false;
      if (this.dialog && !this.dialog.key.endsWith('.intro')) return false;
      if (this.pendingReply && this.pendingReply.until > t && this.pendingReply.rank >= rank) return false;
      const at = Math.max(t + 0.09, r.ready, this.dialog ? this.dialog.end + 0.32 : 0);
      const until = t + (rank === 3 ? 6.4 : rank === 2 ? 3.5 : 0.42);
      if (at > until) return false;
      this.pendingReply = { kind, rank, at, until };
      this._tick();
      return true;
    }
    _reply(t) {
      const r = this.reactions,
        request = this.pendingReply;
      if (!request || this.dialog || t < request.at) return false;
      this.pendingReply = null;
      const { kind } = request;
      if (
        !r ||
        t > request.until ||
        (kind === 'flight' && !r.sky) ||
        (kind === 'carry' && !r.carry) ||
        (kind === 'wait' && !r.idle)
      )
        return false;
      const prefix = 'react.' + kind;
      const next = (this.replies.get(kind)?.take ?? -1) + 1;
      const take = this.bank.lines[prefix + next] ? next : 0;
      r.heard.add(kind);
      r.ready = t + 13.5;
      this.replies.set(kind, { take, at: t });
      return this.say(prefix + take) > 0;
    }
    // The soft chimes match the star animation. A record is an optional
    // follow-up to the room's closing line, cancelled on any new request.
    award(stars, record) {
      if (this.closed || this.paused) return;
      const count = clamp(Math.round(stars), 0, 3);
      for (let i = 0; this.ctx && i < count; i++) {
        const at = this.ctx.currentTime + 0.1 + 0.17 * i;
        this._bell(at, [440, 659.25, 880][i], 0.065, (i - 1) * 0.25, 'effects', 0.92);
      }
      if (!['time', 'gates', 'master', 'shortcut'].includes(record)) return;
      const last = this.records.get(record);
      if (last && this._time() - last.at < 23) return;
      const take = ((last?.take ?? -1) + 1) % 3;
      const key = 'record.' + record + take;
      if (!this.bank.lines[key]) return;
      if (this.dialog) {
        if (this.dialog.solved) this.nextRecord = { key, record, take };
      } else {
        this.records.set(record, { take, at: this._time() });
        this.say(key);
      }
    }
    say(kind, finishLine = '') {
      if (this.closed) return 0;
      if (kind === 'lounge') kind += this.loungeIndex++ % 5;
      const shift = /^shift([1-9]|10)$/.test(kind) ? Number(kind.slice(5)) : 0;
      if (shift && !this.bank.lines[kind]) return this.say('night');
      const key =
        kind === 'solved' && finishLine && this.bank.lines[finishLine]
          ? finishLine
          : kind === 'reset'
            ? 'reset' + (this.resetIndex++ % 5)
            : this.bank.lines[this.roomId + '.' + kind]
              ? this.roomId + '.' + kind
              : kind;
      const lines = this.bank.lines[key];
      if (!Array.isArray(lines)) return 0;
      this.pendingReply = null;
      const aside = key.startsWith('react.') || key.startsWith('record.');
      if (shift) this.shift = shift;
      if (kind === 'solved' || kind === 'final' || kind === 'bonus') this.reactions = null;
      if (this.dialog?.key === key) return Math.max(0, this.dialog.end - this._time());
      this._cancelSpeech();
      const t = this._time();
      const voice = (this.dialog = {
        key,
        solved: kind === 'solved',
        index: 0,
        parts: [],
        captioned: false,
        end: t,
      });
      // Keep subtitles on the same clock as the score, even through a pause.
      const opening = kind === 'intro' || shift || key.startsWith('secret');
      let cursor = t + (aside ? 0.16 : opening ? 0.7 : 0.44);
      const gap = kind === 'solved' ? 0.285 : 0.2;
      for (const [name, phrase, length] of lines) {
        voice.parts.push({ name, phrase, at: cursor, length });
        cursor += length + gap;
      }
      voice.end = cursor + 0.15;
      // Room construction can block the main thread while the audio clock is
      // already running. Arm the intro after the initial paint, in time for
      // the regular 700 ms lead-in on fast devices.
      if (opening) voice.armAt = t + 0.18;
      else this._playSpeech(voice, kind, aside);
      this._tick();
      return voice.end - t;
    }
    _playSpeech(voice, kind, aside) {
      const cursor = voice.end - 0.15;
      if (this.ctx) {
        const now = this.ctx.currentTime;
        this._duck(true);
        this._clip('relay', now, aside ? 0.103 : 0.22, -0.27, 1.05, 8800, 'voice');
        if (!aside) {
          this._tone('voice', now + 0.085, 660, 658, 0.31, 0.063, -0.18);
          this._tone('voice', now + 0.203, 493.9, 493, 0.29, 0.054, -0.18);
        }
        const version = this.voiceVersion;
        for (const part of voice.parts) {
          this._decode(part.name).then((buf) => {
            if (!buf || this.closed || version !== this.voiceVersion) return;
            const offset = Math.max(0, this._time() - part.at);
            if (offset > buf.duration - 0.02) return;
            const source = this.ctx.createBufferSource();
            source.buffer = buf;
            this._play(
              source,
              'voice',
              part.at - this.offset,
              buf.duration - offset,
              0.97,
              -0.06,
              null,
              0.003,
              0,
              offset,
            );
          });
        }
        this._clip('switch', cursor - this.offset - 0.08, 0.135, -0.25, 0.85, 8900, 'voice');
        if (kind === 'final') {
          // The intercom signs off on the same cooking-pot motif introduced in act III.
          // A sleepy reply from Ted follows Diana’s final whispered sign-off.
          this._coda(cursor - this.offset + 0.1);
        }
        if (kind === 'bonus') {
          this._clip('mrr', voice.parts[2].at - this.offset - 0.34, 0.21, 0.33, 1.18, 7500, 'voice');
          this._clip('keys', voice.parts[4].at - this.offset - 0.26, 0.2, 0.38, 0.92, 6200, 'voice');
        }
      }
    }
    _tick() {
      clearTimeout(this.timer);
      if (this.paused || this.closed) return;
      const v = this.dialog,
        t = this._time();
      if (v) {
        if (v.armAt && t >= v.armAt) {
          v.armAt = 0;
          const slip = Math.max(0, t + 0.44 - v.parts[0].at);
          if (slip > 0) {
            for (const part of v.parts) part.at += slip;
            v.end += slip;
            if (this.pendingReply) {
              this.pendingReply.at += slip;
              this.pendingReply.until += slip;
            }
          }
          this._playSpeech(v, 'intro', false);
        }
        while (v.index < v.parts.length && v.parts[v.index].at <= t + 0.018) {
          const part = v.parts[v.index++];
          if (part.at + part.length > t) {
            v.captioned = true;
            const next = v.parts[v.index]?.at || v.end;
            this.caption('Diana', part.phrase, Math.max(0.16, next - t));
          }
        }
        if (t >= v.end) {
          if (v.captioned) this.caption('', '', 0);
          this.dialog = null;
          this._duck(false);
          if (this.nextRecord) {
            const { key, record, take } = this.nextRecord;
            this.nextRecord = null;
            this.records.set(record, { take, at: t });
            if (this.say(key)) return;
          }
        }
      }
      // say() schedules its own tick. Do not leave two timer chains running.
      if (this._reply(t)) return;
      if (this.ctx && this.ctx.state === 'running') {
        const t = this.ctx.currentTime;
        if (this.coda) {
          while (this.coda.length && this.coda[0].at <= t + 0.23) {
            const { at, pitch, i } = this.coda.shift();
            if (at < t - 0.15) continue;
            const x = ((i % 3) - 1) * 0.4;
            this._clip('cup', at, 0.113, x, 0.79 + pitch * 0.043, 4260, 'music');
            this._bell(at, tune(pitch + 12), 0.092, x, 'music', i === 12 ? 3.72 : 2.06);
            if (i % 4 === 0) this._tone('music', at, 110, 110, 2.45, 0.076, -x, 0.072);
            if (i === 12) this._clip('mrr', at + 0.38, 0.19, 0.22, 0.98, 4300, 'music');
          }
          if (!this.coda.length) this.coda = null;
        }
        if (this.nextBeat < t - 0.25) this.nextBeat = t + 0.03;
        if (this.nextBeat <= t + 0.23) this._score(this.nextBeat);
        if (this.nextMachine <= t + 0.26) this._machine(Math.max(t + 0.02, this.nextMachine));
      }
      if (this.ctx || this.dialog || this.pendingReply)
        this.timer = setTimeout(() => this._tick(), this.dialog || this.pendingReply ? 36 : 155);
    }
    _bell(t, hz, amount, pan, group = 'music', duration = 1.95) {
      this._tone(group, t, hz, hz * 0.998, duration, amount, pan);
      this._tone(group, t, hz * 2.008, hz * 2.002, duration * 0.58, amount * 0.25, pan);
      this._tone(
        group,
        t,
        hz * (this.stage === 2 ? 3.71 : 3.02),
        hz * 3,
        duration * 0.23,
        amount * 0.105,
        pan,
      );
    }
    _score(t) {
      const stage = this.stage;
      const index = this.beat++ % 64,
        bar = Math.floor(index / 16);
      this.nextBeat = t + [0.49, 0.59, 0.42, 0.455, 0.395, 0.525, 0.565][stage];
      if (this.volume.music <= 0) return;
      const root = [0, -5, -7, -2][bar];
      const step = index % 16;
      const phase = this.motion?.phase;
      const amp = stage === 0 ? 0.065 : phase === 'solved' ? 0.029 : 0.035;
      const side = Math.sin(index * 1.34) * 0.53;
      if (step === 0) {
        // Tension, pause, resolution. Give voice and footsteps the middle frequencies.
        for (const [shift, v, pan] of [
          [-12, 0.67, -0.43],
          [0, 0.34, 0.29],
          [7, 0.24, 0.49],
          [14, 0.12, -0.21],
        ]) {
          const f = tune(root + shift);
          this._tone('music', t, f, f * jitter(0.004), 7.25, amp * v, pan, 1.24);
        }
      }
      const note = score[stage][step];
      if (note !== null) {
        const pitch = tune(root + note + 12);
        this._bell(t, pitch, amp * (step === 0 ? 1 : 0.73), side, 'music', stage === 2 ? 1.57 : 2.92);
        if (stage === 3 && step % 4 === 0)
          this._clip('cup', t, 0.042, side, 0.83 + (step / 16) * 0.45, 3700, 'music');
      }
      // Each night-shift variant has a distinct two-note signature. Leave
      // timer pulses, the PA and the solution chord unobstructed.
      if (
        this.shift &&
        !this.dialog &&
        phase !== 'timer' &&
        phase !== 'solved' &&
        (step === 3 || step === 12)
      ) {
        const offset = [0, -5, 7, 12, 5, 2, -7, -2, 14, 10, 3][this.shift];
        const f = tune(root + (step === 3 ? 0 : offset));
        this._tone('music', t, f, f * 1.003, 1.73, 0.027, -side, 0.16);
        this._air(t + 0.06, 0.45, 0.014, side, 1300, 490, 0.38, 'music');
      }
      if (phase === 'timer') {
        // A short muted pulse underneath the physical countdown clicks.
        this._tone('music', t, tune(root - 5), tune(root - 12), 0.33, 0.028, -side, 0.026);
        if (step % 2 === 0) this._bell(t, tune(root + 19), amp * 0.39, side, 'music', 0.72);
      } else if (phase === 'solved') {
        if (step === 1 || step === 9) this._bell(t, tune(root + 16), amp * 0.55, -side, 'music', 2.32);
        if (step === 4 || step === 12) this._bell(t, tune(root + 19), amp * 0.48, side, 'music', 2.04);
      } else if (
        (phase === 'progress' || (!this.motion && (this.progress > 0 || !stage))) &&
        [3, 11, 14].includes(step)
      ) {
        this._bell(t, tune(root + (step === 11 ? 19 : 12)), amp * 0.37, -side, 'music', 1.41);
      } else if (phase === 'paired' && step % 8 === 3) {
        this._bell(t, tune(root + 7), amp * 0.29, -side, 'music', 1.68);
      }
      if (stage === 4 && step % 8 === 6) {
        // Pump bellows pick up the rhythm of Ted's flight.
        const lift = this.motion?.jet || 0;
        this._air(t, 0.57, 0.021 + lift * 0.013, side, 320, 1120, 0.54, 'music');
        this._tone('music', t + 0.15, tune(root - 12), tune(root - 5), 0.55, 0.024, -side, 0.082);
      } else if (stage === 5 && note !== null) {
        const shimmer = tune(root + note + 19);
        this._tone('music', t + 0.15, shimmer, shimmer * 1.002, 1.61, amp * 0.31, -side, 0.27);
      } else if (stage === 6 && step % 8 === 4) {
        // Quiet kitchen motif emerging again before the end credits.
        this._clip('cup', t, 0.036, -side, 0.77 + 0.02 * bar, 2150, 'music');
        this._tone('music', t + 0.04, tune(root + 7), tune(root + 7), 2.36, 0.021, side, 0.32);
      }
      if (stage === 2 && step % 4 === 2) {
        this._air(t, 0.19, 0.014, side, 1350, 480, 0.13, 'music');
        this._tone('music', t, 114, 75, 0.18, 0.025, side);
      }
    }
    _coda(t) {
      this.nextBeat = t + 7.15;
      const at = [0, 0.32, 0.73, 1.1, 1.79, 2.18, 2.68, 3.27, 3.94, 4.37, 4.67, 4.95, 5.61];
      this.coda = [0, 7, 14, 12, 3, 7, 10, 2, 0, 7, 14, 15, 12].map((pitch, i) => ({
        pitch,
        i,
        at: t + at[i],
      }));
    }
    _machine(t) {
      const group = this.motion ? 'machine' : 'effects';
      const side = this.motion ? 0 : choose([-0.74, 0.69]);
      this.nextMachine = t + 6.4 + Math.random() * 6;
      if (this.dialog || this.coda || this.volume.effects <= 0) return;
      switch (stages[this.motion?.sandbox ? 1 : this.stage]) {
        case 'menu':
          this._clip('purr', t, 0.075, side * 0.35, 0.96, 1500);
          break;
        case 'ceramic':
          this._clip('slide', t, this.motion ? 0.145 : 0.064, side, 0.66, 1180, group);
          this._clip('relay', t + 0.46, this.motion ? 0.102 : 0.045, side, 0.75, 1240, group);
          break;
        case 'machine':
          this._air(t, 1.57, this.motion ? 0.093 : 0.022, side, 290, 1310, 0.47, group);
          this._clip('clunk', t + 1.21, this.motion ? 0.19 : 0.079, side, 0.73, 1650, group);
          break;
        case 'airmail':
          this._clip('relay', t, 0.08, side, 0.69, 2640, group);
          this._air(t + 0.11, 1.44, 0.079, side, 220, 1270, 0.55, group);
          this._clip('slide', t + 0.85, 0.115, side, 1.21, 1650, group);
          break;
        case 'archive':
          this._clip('paper', t, 0.069, side, 0.78, 2210, group);
          this._tone(group, t + 0.15, 329, 330, 0.92, 0.021, side, 0.19);
          this._clip('switch', t + 0.83, 0.095, side, 1.09, 2950, group);
          break;
        case 'night':
          this._clip('keys', t, 0.068, side, 0.67, 1320, group);
          this._clip('wood2', t + 0.57, 0.092, side, 0.73, 1160, group);
          this._tone(group, t + 0.78, 165, 110, 1.28, 0.022, side, 0.21);
          break;
        case 'kitchen':
          this._clip('drawer', t, this.motion ? 0.14 : 0.062, side, 0.76, 1480, group);
          this._clip('cup', t + 0.57, this.motion ? 0.126 : 0.051, -side, 0.91, 2620, group);
          break;
      }
    }
    // Optional continuously updated stereo positions for the two portal openings.
    gatesPan(left, right) {
      if (!this.ctx || this.motion) return;
      [left, right].forEach((x, i) => {
        const p = this.portals[i]?.pan;
        if (p && Number.isFinite(x) && Math.abs(p.value - x) > 0.045)
          this._fade(p, clamp(x, -0.95, 0.95), 0.09);
      });
    }
    fx(name, pan = 0, strength = 1, via = false, position = null, relativeVelocity = null) {
      if (this.closed || this.paused) return;
      const clock = this._time(),
        v = clamp(strength, 0, 1.5);
      if (v <= 0 || clock - (this.recent.get(name) ?? -10) < (cooldown[name] || 0.042)) return;
      this.recent.set(name, clock);
      if (this.reactions && !this.motion?.sandbox) {
        // The automatic platform stop (0.6) and the switch expiry (0.5)
        // have distinct semantics. A parcel landing isn't a cat landing.
        if (name === 'halt' && v === 0.5) this.react('timeout');
        else if (name === 'deck' && v >= 0.9) this.react('deck');
        else if (name === 'fan' && v > 0.7) this.react('fan');
        else if (['belt', 'motor', 'spin', 'timer'].includes(name)) this.react(name);
        else if (name === 'jet') this.react(v > 0.8 ? 'jet' : 'parcel');
        else if (name === 'light' || name === 'echo' || name === 'paper') this.react(name);
        else if (name === 'bounce' && v > 0.85) this.react('rebound');
        else if (name === 'warp' && v >= 0.9 && (++this.reactions.warps >= 2 || this.reactions.carry))
          this.react('warp');
      }
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const route =
        this.motion && position?.isVector3 && apparatus.has(name) ? this._route(this.motion, position) : null;
      const x = route?.pan ?? clamp(pan, -1, 1),
        level = v * (route ? 0.18 + 0.82 * route.level : 1);
      const note = (a, b, d, amount, at = 0, p = x, attack = 0.007) =>
        this._tone('effects', t + at, a, b, d, amount * level, p, attack);
      const bell = (hz, amount, at = 0, p = x, d = 1) =>
        this._bell(t + at, hz, amount * level, p, 'effects', d);
      const air = (a, b, d, amount, at = 0, p = x, front = 0.18) =>
        this._air(t + at, d, amount * level, p, a, b, front);
      const hit = (key, amount, rate = 1, at = 0, p = x, filter = 12800, max = 10) =>
        this._clip(key, t + at, amount * level, p, rate, filter * (route?.damping ?? 1), 'effects', max);
      switch (name) {
        case 'motor':
          hit('relay', 0.18, 0.86);
          air(215, 1020, 0.44, 0.09, 0.04);
          note(54, 128, 0.46, 0.083, 0.024, x, 0.11);
          break;
        case 'brake':
          note(413, 414, 0.29, 0.075);
          note(619, 620, 0.42, 0.06, 0.094);
          air(1200, 290, 0.42, 0.104, 0.042);
          break;
        case 'deck':
          note(98, 54, 0.32, 0.112);
          hit('clunk', 0.128, 0.93, 0, x, 1640, 0.19);
          hit('keys', 0.067, 1.4, 0.044, x, 3860, 0.145);
          break;
        case 'halt':
          hit('relay', 0.22, 0.76, 0.05);
          note(132, 61, 0.24, 0.1);
          if (v === 0.5) {
            bell(493.88, 0.17, 0.01, x, 0.38);
            bell(329.63, 0.12, 0.145, x, 0.57);
          } else air(1490, 280, 0.36, 0.068);
          break;
        case 'belt':
          hit('clink', 0.29, 1.14, 0, x, 5360, 0.165);
          hit('clink', 0.19, 0.91, 0.096, x, 3670, 0.15);
          note(166, 116, 0.21, 0.084);
          air(840, 366, 0.37, 0.052, 0.03);
          break;
        case 'spin':
          hit('switch', 0.133, 1.53, 0, x, 6100, 0.08);
          note(696, 884, 0.123, 0.042, 0, x, 0.048);
          hit('relay', 0.22, 1.35, 0.112, x, 4350);
          bell(1174.66, 0.04, 0.114, x, 0.64);
          break;
        case 'fan': {
          const up = v > 0.7;
          hit('switch', up ? 0.18 : 0.32, up ? 1.1 : 0.84);
          air(
            up ? 217 : 1750,
            up ? 1700 : 243,
            up ? 0.62 : 0.87,
            up ? 0.115 : 0.206,
            0.045,
            x,
            up ? 0.52 : 0.14,
          );
          note(up ? 61 : 138, up ? 138 : 61, 0.57, up ? 0.057 : 0.108, 0.071, x, 0.16);
          break;
        }
        case 'timer':
          hit('relay', 0.245, 1.15);
          note(246, 246, 0.18, 0.092);
          note(493, 493, 0.18, 0.059, 0.11);
          break;
        case 'chime':
          hit('switch', 0.143, 1.07, 0, x, 6350);
          if (v > 1.1) {
            // Closing both optical paths is a chord, never a countdown beep.
            [440, 554.37, 659.25, 987.77].forEach((hz, i) => bell(hz, 0.064 - i * 0.008, i * 0.042, x, 1.42));
          } else {
            note(658, 658, 0.2, 0.079);
            bell(880, 0.077, 0.082, x, 0.93);
          }
          break;
        case 'seal':
          hit('paper', 0.109, 0.87, 0, x, 3150, 0.28);
          bell(739.99, 0.036, 0.035, x, 0.61);
          bell(1108.73, 0.023, 0.156, x, 0.54);
          break;
        case 'secret':
          hit('paper', 0.22, 1.2, 0.095, x, 3740);
          hit('mrr', 0.13, 1.2, 0.269, 0.33, 5240);
          [369.99, 739.99, 1108.73, 880].forEach((hz, i) =>
            bell(hz, 0.069 - i * 0.008, 0.102 * i, -0.45 + i * 0.25, 1.52),
          );
          break;
        case 'ui':
          note(924, 780, 0.103, 0.05);
          note(1650, 1550, 0.063, 0.016, 0.019);
          break;
        case 'gate0':
        case 'gate1': {
          const i = name === 'gate0' ? 0 : 1;
          const [f, g] = i ? [660, 220] : [192, 576];
          const side = clamp(x * 0.8 + (i ? 0.2 : -0.2), -0.94, 0.94);
          note(f, g, 0.39, 0.117, 0.003, side, 0.047);
          note(f * 2.01, g * 2, 0.34, 0.034, 0.012, side, 0.045);
          note(111, 62, 0.52, 0.092, 0.115, side);
          air(i ? 1190 : 440, i ? 395 : 2460, 0.55, 0.118, 0, side, 0.24);
          bell(g, 0.057, 0.245, side, 0.86);
          hit('clink', i ? 0.196 : 0.102, i ? 0.92 : 1.54, i ? 0.228 : 0.046, side);
          this.gates[i] = true;
          const port = this.portals[i];
          if (!this.motion) {
            if (port.pan) this._fade(port.pan, side, 0.063);
            if (this.gates.every(Boolean)) this._fade(this.pair.gain, 0.84, 0.21);
          }
          break;
        }
        case 'jet': {
          // Catch the pressure cup, unload its piston, then hear the receding
          // air column. A tin leaves a shorter, higher metallic after-ring.
          const cat = v > 0.8;
          hit('clunk', 0.23, cat ? 1.09 : 1.42, 0, x, 4230, 0.16);
          note(167, 48, 0.36, 0.172);
          air(340, 3100, 0.47, 0.245, 0.021, x, 0.21);
          note(cat ? 118 : 170, cat ? 510 : 827, 0.39, 0.084, 0.038, x, 0.042);
          air(1950, 390, 0.68, 0.105, 0.19, x * 0.6, 0.19);
          hit(cat ? 'bell' : 'clink', 0.171, cat ? 1.65 : 1.1, 0.12, x, 6280, 0.21);
          break;
        }
        case 'light':
          this.progress++;
          hit('switch', 0.132, 1.28, 0, x, 6570);
          note(488, 1319, 0.154, 0.066, 0, x, 0.056);
          air(1410, 4280, 0.19, 0.045, 0.01);
          bell(659.25, 0.082, 0.077, x, 1.39);
          bell(987.77, 0.054, 0.145, x * 0.7, 1.05);
          bell(1318.51, 0.032, 0.237, x * 0.35, 0.82);
          break;
        case 'echo': {
          // The real meow is emitted separately, the echo answers one fifth up.
          const across = Math.abs(x) > 0.21 ? -x : 0.45;
          note(247, 369.99, 0.63, 0.052, 0.085, x, 0.14);
          note(370, 554.37, 0.78, 0.038, 0.09, across, 0.18);
          air(320, 1730, 0.81, 0.068, 0.11, across, 0.42);
          hit('mrr', 0.162, 1.48, 0.355, x, 4150);
          bell(739.99, 0.054, 0.45, across, 1.42);
          bell(1108.73, 0.031, 0.58, x, 1.05);
          break;
        }
        case 'bad':
          note(342, 181, 0.148, 0.105);
          note(211, 144, 0.155, 0.052, 0.067);
          air(1610, 720, 0.19, 0.056);
          break;
        case 'warp': {
          if (!this.volume.effects) break;
          // Sampled in the exit frame at the crossing. The body may already
          // have accelerated again (or landed) by the time the frame is drawn.
          const prev = Math.abs(x) < 0.15 ? -0.48 : -x,
            exit = Math.abs(x) < 0.15 ? 0.48 : x,
            speed = relativeVelocity?.length() ?? (v >= 0.9 ? this.motion?.speed : 0) ?? 0,
            falling = relativeVelocity?.y < -0.7 * speed,
            rush = clamp(speed / 24),
            pitch = 0.82 + 0.48 * rush,
            gain = 0.62 + 0.38 * rush;
          air(1350 * pitch, 273 * pitch, 0.095, 0.22 * gain, 0, prev, 0.63);
          note(111 * pitch, 48 * pitch, 0.19, 0.19 * gain, 0.018);
          note((falling ? 745 : 220) * pitch, (falling ? 165 : 835) * pitch, 0.17, 0.078 * gain, 0.05, exit, 0.026);
          air((falling ? 2160 : 360) * pitch, (falling ? 415 : 2620) * pitch, 0.2, 0.19 * gain, 0.058, exit);
          bell((falling ? 329.63 : 659.25) * pitch, 0.044 * gain, 0.084, exit, 0.17);
          break;
        }
        case 'step': {
          const p = clamp(x + (this.paws % 2 ? 0.12 : -0.12), -0.94, 0.94);
          const k = footsteps[this.paws++ % 3];
          const soft = this.motion?.sneak;
          const damp = soft ? 0.46 : 1;
          hit(
            k,
            0.135 * damp,
            (soft ? 1.26 : 1.48) * jitter(),
            0,
            p,
            soft ? 1430 : this.stage === 3 ? 2680 : 3480,
            0.178,
          );
          hit(
            footsteps[this.paws % 3],
            0.067 * damp,
            1.63 * jitter(),
            0.059,
            -p * 0.56,
            soft ? 1180 : 2370,
            0.158,
          );
          if (this.motion?.carry && this.paws % 3 === 1)
            hit('keys', 0.074 * damp, 0.88 * jitter(), 0.035, p * 0.7, 2910, 0.14);
          else if (!soft && this.paws % 9 === 4) hit('bell', 0.043, 1.7, 0.023, p, 5530, 0.174);
          break;
        }
        case 'jump':
          hit('step1', 0.13, 1.5, 0, x, 2450, 0.152);
          note(217, 410, 0.174, 0.043);
          air(420, 1250, 0.23, 0.057);
          hit('bell', 0.078, 1.56, 0.012, x, 7600, 0.25);
          break;
        case 'land':
          note(127, 62, 0.215, 0.123);
          hit('step0', 0.27, 1.27, 0, x, 2480, 0.24);
          hit('step2', 0.18, 1.47, 0.062, x, 2130, 0.2);
          if (this.motion?.carry) hit('clink', 0.125, 0.94 * jitter(), 0.026, x, 3970, 0.19);
          else if (!this.motion?.sneak) hit('bell', 0.085, 1.31, 0.041, x, 7100, 0.23);
          break;
        case 'bell':
          hit('bell', 0.143, 1.41 * jitter(), 0, x, 7750, 0.33);
          break;
        case 'mrr':
          hit('mrr', 0.34, jitter(0.064), 0, x, 8300);
          break;
        case 'purr':
          hit('purr', 0.31, 1.005, 0, x, 3200);
          hit('purr', 0.195, 0.965, 1.34, x, 2750);
          hit('purr', 0.113, 0.93, 2.73, x, 2040);
          break;
        case 'meow': {
          const k = this.mews++ % 4 === 2 ? 'mrr' : 'mew';
          const speed = jitter(0.088);
          hit(k, k === 'mew' ? 0.54 : 0.36, speed, 0, via ? 0 : x, 9500);
          if (via && this.gates.every(Boolean)) {
            // Only one acoustic hop, never a recursive echo.
            hit(k, 0.19, speed, 0.091, x, 3750);
          }
          break;
        }
        case 'pickup':
          hit('clink', 0.23, 1.23 * jitter());
          hit('mrr', 0.092, 1.3, 0.06, x, 2270, 0.32);
          note(295, 494, 0.188, 0.046, 0.03);
          break;
        case 'push':
          hit('step2', 0.215, 1.65, 0, x, 3150, 0.14);
          hit('clink', 0.22, 1.27, 0.035);
          air(328, 1290, 0.28, 0.106);
          break;
        case 'countdown':
        case 'tick':
          hit('relay', 0.123, 1.28);
          note(659, 658, 0.196, 0.064);
          break;
        case 'drop':
          hit('wood2', 0.175, 1.23, 0, x, 2500);
          hit('clink', 0.21, 0.94 * jitter(), 0.035);
          break;
        case 'bounce': {
          const f = (352 + 70 * clamp(v)) * jitter(0.055);
          hit('clink', 0.183, 1.22 * jitter(0.14), 0, x, 3110 + 1840 * v, 0.136);
          note(f, f * 0.914, 0.17, 0.064);
          note(f * 2.46, f * 2.31, 0.122, 0.037, 0.004);
          if (v > 0.62) hit('clunk', 0.117, 1.62, 0.007, x, 2240, 0.128);
          break;
        }
        case 'can':
          hit('clunk', 0.249, 0.97 * jitter(0.13));
          hit('clink', 0.24, 1.2 * jitter(0.12), 0.03);
          note(390, 332, 0.197, 0.064);
          break;
        case 'pad':
          if (v < 0.7) {
            this.progress = Math.max(0, this.progress - 1);
            hit('relay', 0.21, 0.7);
            bell(330, 0.073, 0.04);
            bell(247, 0.07, 0.14);
            break;
          }
          this.progress++;
          hit('relay', 0.25, 0.87);
          bell(330, 0.1, 0.045);
          bell(495, 0.086, 0.146);
          break;
        case 'ear':
          hit('switch', 0.21, 1.48);
          bell(587, 0.083, 0.019);
          bell(879, 0.076, 0.113);
          break;
        case 'door':
          this.progress++;
          hit('clunk', 0.199, 0.87);
          hit('slide', 0.34, 0.74, 0.126);
          air(270, 1050, 0.69, 0.12, 0.079, x, 0.31);
          hit('relay', 0.15, 1.04, 0.56);
          [330, 495, 660, 825].forEach((f, i) => bell(f, 0.085 - i * 0.009, 0.103 + i * 0.086, x, 1.93));
          break;
        case 'paper':
          hit('paper', 0.325, 1.08);
          [659, 988, 1318].forEach((f, i) => bell(f, 0.084 - i * 0.015, 0.05 + i * 0.08));
          break;
        case 'win':
          // Leave the upper register free for the earned stars and Diana.
          hit('cup', 0.074, 0.81, 0, 0, 3440);
          bell(329.63, 0.046, 0.05, -0.12, 1.63);
          note(220, 220, 2.06, 0.079, 0.05, 0, 0.16);
          note(330, 330, 2.28, 0.065, 0.36, 0, 0.14);
          break;
        case 'fall':
          air(1950, 193, 0.57, 0.14, 0, x, 0.32);
          hit('water', 0.23, 1.14, 0.15, x, 4200, 0.61);
          hit('mrr', 0.19, 1.15, 0.245, x, 3900, 0.48);
          break;
        case 'launch':
          hit('relay', 0.21, 1.07);
          hit('slide', 0.305, 1.48, 0.05);
          air(1300, 387, 0.72, 0.09, 0.06, x, 0.53);
          note(446, 166, 0.78, 0.057, 0.053, x, 0.069);
          break;
        case 'box':
          hit('paper', 0.315, 0.83);
          hit('wood2', 0.21, 0.91, 0.189, x, 1490);
          hit('purr', 0.23, 1.02, 0.26, x, 3800);
          hit('mrr', 0.25, 0.94, 0.81);
          break;
      }
    }
  }
  window.PurrSound = PurrSound;
})();

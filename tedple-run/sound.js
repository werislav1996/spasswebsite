/* Keep the original score, mixer and pause/resume lifecycle. Additional
   percussion follows its step clock, including the faster Zoomies tempo. */
(() => {
  'use strict';
  const lines = { chase: 'runChase', flood: 'runFlood', parcels: 'runParcels', escape: 'runWindow' };
  const props = {
    fridge: 'drawer',
    rack: 'slide',
    parcel: 'paper',
    basket: 'wood2',
    planter: 'cup',
    water: 'water',
    bar: 'wood',
    ledge: 'wood2',
    shelf: 'creak',
    pipe: 'clink',
    window: 'door',
    cart: 'clink',
    collapse: 'crack',
    robot: 'switch',
    chair: 'creak',
    trolley: 'clink',
    line: 'paper',
    martin: 'runJump',
  };
  // The same surface controls the first scrape and the return to the stride.
  const carpet = { rate: 0.78, low: 980, level: 0.23 };
  const planks = { rate: 1.05, low: 3900, level: 0.3 };
  const wet = { rate: 1.48, low: 8500, level: 0.33 };
  const tile = { rate: 1.24, low: 5400, level: 0.26 };
  function surface(m) {
    if (m.section.scene === 'flood') return wet;
    const room = m.floorRoom ?? m.room;
    if (room === 0) return carpet;
    if ([5, 6, 7, 8, 9].includes(room)) return planks;
    return tile;
  }

  class RunSound extends TedAudio {
    constructor() {
      super('run');
      this.turns = {};
    }
    resetRun() {
      this.scene?.stop();
      if (this.ctx && !this.scene) this.scene = new TedScene(this.ctx, this.sfx);
      this.nextRoomSound = this.steps = this.intensity = this.hintUntil = this.pawsAfter = 0;
      this.location = this.lastHazard = this.lastImpact = this.lastPortal = this.lastTip = -1;
      this.skidPending = false;
      this._focus(false);
    }
    pause(value) {
      if (value) this.scene?.stop();
      super.pause(value);
    }
    setEffects(on) {
      if (!on) {
        this.scene?.stop();
        this.skidPending = this.focused = false;
        this.hintUntil = 0;
      }
      super.setEffects(on);
    }
    // Keep the mixer switches authoritative even while making room for a cue.
    _focus(value) {
      if (this.focused === value) return;
      this.focused = value;
      this._mix();
    }
    _mix(initial) {
      super._mix(initial);
      if (this.ctx && this.focused && this.music && !this.paused)
        this.song.gain.setTargetAtTime(0.28, this.ctx.currentTime, 0.025);
    }
    chase(active, pressure = 0, zoomies = false) {
      super.chase(active, this.focused ? pressure * 0.4 : pressure, zoomies);
    }
    _schedule() {
      const first = this.barStep;
      super._schedule();
      if (!this.music || !this.intensity || first === this.barStep) return;
      const n = (this.barStep - first + 64) % 64;
      for (let j = 0; j < n; j++) {
        const beat = (first + j) % 8,
          at = this.next - ((n - j) * 30) / (this.turbo ? 174 : 144);
        if (beat === 0 || beat === 5)
          this._tone(at, 177, 82, 0.16, 0.084 * this.intensity, 'sine', this.song);
        else if (beat % 2) this._air(at, 0.08, 0.062 * this.intensity, 4300, this.song, 0.014);
      }
    }
    say(name, volume = 0.67, options = {}) {
      this.scene?.play(name, volume, { speech: true, group: 'cast', gap: 3.4, ...options });
    }
    react(ev, m) {
      if (!this.ctx || this.paused) return;
      const t = this.ctx.currentTime;
      if (this.music && ev.type === 'combo') {
        for (const [i, key] of [74, 77, 81, 86].entries())
          this._note(t + 0.062 * i, key, 0.27, 0.057, 'sine');
      }
      if (!this.effects || !this.scene) return;
      const scene = this.scene;
      // The sole dispatch for model events. In particular, the generic slide,
      // landing and turn in TedAudio must not play over these surface cues.
      if (ev.type === 'scene') {
        const line = lines[ev.scene];
        this.turns[line] = !this.turns[line];
        const side = m.section.mirror ? -1 : 1;
        this.say(line + (this.turns[line] ? '' : '2'), 0.74, { x: side * 0.11, gap: 0.5 });
        if (ev.scene === 'chase') scene.play('creak', 0.42, { x: side * 0.34 });
      } else if (ev.type === 'slide') {
        // Wait until the paws are tucked. A late attempt can hit the edge
        // before reaching the floor and must not sound like a clean slide.
        this.skidPending = true;
      } else if (ev.type === 'rise' || ev.type === 'land') {
        this.pawsAfter = m.time + 0.07;
        this._paw(m, ev.type);
      } else if (ev.type === 'crack') {
        scene.play(ev.kind === 'gap' ? 'clink' : 'creak', 0.34, { rate: 0.83 });
        scene.play('wood', 0.29, { wait: 0.15, rate: 0.68 });
      } else if (ev.type === 'slam' || ev.type === 'smash') {
        scene.play('clunk', 0.39, { rate: 0.7 });
        scene.play('paper', 0.26, { wait: 0.06 });
      } else if (ev.type === 'near') {
        this._air(t, 0.22, 0.2, 1460, this.sfx, 0.049);
        this._tone(t, 490, 198, 0.22, 0.038);
      } else if (ev.type === 'slip') {
        this._tone(t, 810, 147, 0.33, 0.12, 'triangle');
        scene.play('slide', 0.32);
      } else if (ev.type === 'combo' && ev.count % 15 === 0) this.say('runCombo');
      else if (ev.type === 'turn') {
        this._air(t, 0.26, 0.09, 861, this.sfx, 0.08);
        if (m.turns.some((turn) => turn.brokenAt === m.time)) scene.play('clunk', 0.42);
      } else if (ev.type === 'power') this.play(ev.kind);
      else if (ev.type === 'room') this.play('confirm');
      else if (ev.type === 'hit') scene.play('mew', 0.43, { rate: 1.19, x: m.x * 0.1 });
      else if (['jump', 'lane', 'fish', 'over', 'safe', 'warning'].includes(ev.type))
        this.play(ev.type);
    }
    _paw(m, type) {
      const floor = surface(m), x = m.x * 0.09;
      const weight = type === 'land' ? 2.1 : type === 'rise' ? 1.42 : 1;
      if (floor === wet) {
        const t = this.ctx.currentTime;
        this._air(t, 0.105, 0.108 * weight, 3480);
        this._tone(t, 360, 132, 0.083, 0.066 * weight);
      } else if (floor === tile) {
        this.play(type === 'land' ? 'land' : m.room === 3 ? 'step' : 'tile');
      } else {
        this.scene.play('step' + (this.steps % 3), (floor === carpet ? 0.1 : 0.16) * weight, {
          room: m.room === 6 || m.room === 8 ? 1 : 0,
          low: floor.low, rate: floor.rate, variant: 0.17, x, group: 'paws', gap: 0.047,
        });
      }
    }
    _approach(m) {
      const gate = m.obstacles.find((o) => !o.passed && o.at > m.trackTime);
      if (!gate) return;
      const left = gate.at - m.trackTime;
      const rolling = gate.kind === 'cart';
      if (left > (rolling ? 1.92 : 1.62)) return;
      const scene = this.scene;
      if (this.lastHazard !== gate.z) {
        this.lastHazard = gate.z;
        this.nextPulse = m.trackTime;
        const other = m.obstacles.find((o) => o !== gate && o.z === gate.z);
        // A pair of boxes sounds centred between the two actual impacts.
        this.hazardX = (other ? (gate.lane + other.lane) / 2 : gate.lane) * 0.38;
        const key = props[gate.prop];
        if (key === 'runJump') this.say(key, 0.6, { x: this.hazardX });
        else if (key) scene.play(key, 0.38, { x: this.hazardX, variant: 0.15, room: 0.41 });
        if (key || gate.prop === 'shutter') this.hintUntil = m.time + 0.58;
      }
      // Sample position on the track clock. No queue of future sounds survives
      // a pause, and a slow frame never plays a backlog of wheel clicks.
      if (rolling && left > 0.4 && m.trackTime >= this.nextPulse) {
        this.nextPulse = m.trackTime + 0.19;
        const x = (gate.x - m.x) * 0.14;
        const robot = gate.prop === 'robot';
        scene.play(robot ? 'relay' : 'slide', robot ? 0.23 : 0.18, {
          x, rate: robot ? 1.46 : 1.17, low: robot ? 6400 : 2100, group: 'wheels',
        });
        if (robot) this._tone(this.ctx.currentTime, 534, 710, 0.16, 0.052, 'triangle');
      }
      if (gate.prop === 'shutter' && m.trackTime < gate.settleAt && m.trackTime >= this.nextPulse) {
        this.nextPulse = m.trackTime + 0.13;
        scene.play('relay', 0.25, { rate: 1.28, variant: 0.25, room: 0.64, group: 'slats' });
      }
      if ((gate.prop === 'parcel' || gate.prop === 'shutter') &&
          this.lastImpact !== gate.z && m.trackTime >= gate.settleAt) {
        this.lastImpact = gate.z;
        this.hintUntil = m.time + 0.32;
        if (gate.prop === 'parcel') {
          scene.play('wood', 0.46, { x: this.hazardX, rate: 0.84 });
          scene.play('crack', 0.27, { x: this.hazardX, wait: 0.034, rate: 1.31 });
        } else scene.play('clunk', 0.41, { rate: 0.88, room: 0.5 });
      }
    }
    follow(m, contacts) {
      const room = m.floorRoom ?? m.room;
      this.intensity =
        m.danger || (m.sceneTime >= 0 && m.sceneTime < 5) ? 1 : m.risk ? 0.8 : m.speed > 10 ? 0.46 : 0;
      if (!this.ctx || !this.scene || !this.effects || this.paused || this.ctx.state !== 'running') return;
      const scene = this.scene,
        t = this.ctx.currentTime;
      if (room !== this.location) {
        this.location = room;
        this.nextRoomSound = m.time + 0.14;
        if (room === 6) scene.play('slide', 0.27, { room: 1, rate: 0.76 });
        if (room === 9) this.say('runDog');
        if (room === 10) this.say('runMarket', 0.46, { room: 0.92, low: 2700 });
      }
      this._approach(m);
      if (m.section.scene === 'flood') {
        // The bucket tips next to the first wave, which can be the second row.
        const wave = m.section.rows?.find((row) => row.prop === 'water');
        if (wave && this.lastTip !== wave.z && m.trackTime >= wave.at - 1.94 && m.trackTime < wave.at - 1.62) {
          this.lastTip = wave.z;
          scene.play('clunk', 0.38, { x: m.section.mirror ? -0.36 : 0.36 });
        }
      }
      if (m.time >= this.nextRoomSound && m.time >= this.hintUntil) {
        const side = this.steps % 2 ? -0.34 : 0.35;
        this.nextRoomSound = m.time + 2.95;
        if (room === 0) {
          this.say(this.steps % 2 ? 'runLiving' : 'runTv', 0.38, { x: 0.43, low: 1950, gap: 6.8 });
          this._air(t, 1.3, 0.039, 870, this.sfx, 0.28);
        } else if (room === 1) {
          scene.play('cup', 0.19, { x: side, room: 0.68, variant: 0.21 });
          this._tone(t, 172, 166, 2.6, 0.038, 'triangle', this.sfx, 0.46);
        } else if (room === 2) {
          scene.play('relay', 0.18, { x: side });
          this._tone(t, 134, 228, 2.6, 0.05, 'sine', this.sfx, 0.62);
          this._air(t, 1.5, 0.063, 459, this.sfx, 0.43);
        } else if ([3, 5, 7, 9].includes(room)) {
          scene.play('bird', 0.21, { x: side, variant: 0.27 });
          this._air(t, 1.51, room === 7 ? 0.146 : 0.077, 724, this.sfx, 0.52);
          if (room === 9) scene.play('water', 0.16, { x: -side, rate: 1.25 });
        } else if (room === 4) scene.play('paper', 0.25, { x: side, rate: 0.74 });
        else if (room === 6) scene.play('creak', 0.25, { room: 1, x: side });
        else if (room === 8) {
          scene.play('clink', 0.25, { room: 1, x: side, rate: 0.57 });
          scene.play('water', 0.13, { x: -side, low: 1150, room: 0.8 });
        } else if (room === 10) {
          this._tone(t, 1024, 1024, 0.13, 0.037);
          scene.play('keys', 0.17, { wait: 0.42, x: side });
        }
      }
      if (m.throughWindow && m.jump && this.lastPortal !== m.section.portal) {
        this.lastPortal = m.section.portal;
        this._air(t, 0.52, 0.18, 1290, this.sfx, 0.09);
        scene.play('clink', 0.32, { rate: 1.47, x: m.x * 0.18 });
        this.hintUntil = m.time + 0.45;
      }
      this._focus(m.time < this.hintUntil);
      if (!m.slide) this.skidPending = false;
      if (this.skidPending && m.tuck >= 0.9) {
        this.skidPending = false;
        const floor = surface(m);
        scene.play('slide', floor.level, {
          rate: floor.rate, low: floor.low, x: m.x * 0.1, group: 'skid', room: floor === wet ? 0.67 : 0,
        });
      }
      if (m.jump || m.slide || m.rail || m.tuck || m.over || m.time < this.pawsAfter) return;
      for (let j = 0; j < contacts; j++) {
        this.steps++;
        this._paw(m, 'step');
      }
    }
  }
  window.RunSound = RunSound;
})();

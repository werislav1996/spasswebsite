/* Keep the original score, mixer and pause/resume lifecycle. Additional
   percussion follows its step clock, including the faster Zoomies tempo. */
(() => {
  'use strict';
  const lines = { chase: 'runChase', flood: 'runFlood', parcels: 'runParcels', escape: 'runWindow' };
  const props = {
    fridge: 'drawer',
    rack: 'slide',
    parcel: 'wood',
    collapse: 'crack',
    robot: 'switch',
    chair: 'creak',
    trolley: 'clink',
    shutter: 'clunk',
    line: 'paper',
    martin: 'runJump',
  };
  class RunSound extends TedAudio {
    constructor() {
      super('run');
      this.turns = {};
    }
    resetRun() {
      this.scene?.stop();
      if (this.ctx && !this.scene) this.scene = new TedScene(this.ctx, this.sfx);
      this.nextRoomSound = this.lastHazard = this.steps = this.intensity = 0;
      this.location = -1;
    }
    pause(value) {
      if (value) this.scene?.stop();
      super.pause(value);
    }
    setEffects(on) {
      if (!on) this.scene?.stop();
      super.setEffects(on);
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
      if (ev.type === 'scene') {
        const line = lines[ev.scene];
        this.turns[line] = !this.turns[line];
        this.say(line + (this.turns[line] ? '' : '2'), 0.74, { x: 0.11, gap: 0.5 });
        if (ev.scene === 'chase') {
          scene.play('creak', 0.42, { x: 0.34 });
          scene.play('wood', 0.36, { wait: 0.57, x: -0.42 });
        } else if (ev.scene === 'flood') {
          scene.play('clunk', 0.46, { x: -0.36, wait: 0.18 });
          scene.play('water', 0.39, { x: -0.25, wait: 0.41 });
          scene.play('cup', 0.28, { wait: 1.05, x: 0.3 });
        } else if (ev.scene === 'parcels') {
          for (let j = 0; j < 6; j++)
            scene.play(j % 2 ? 'wood' : 'paper', 0.32, {
              wait: j * 0.29,
              x: j % 2 ? 0.26 : -0.34,
              variant: 0.3,
              gap: 0,
            });
        } else {
          scene.play('door', 0.36, { wait: 0.69 });
          this._air(t + 1.04, 1.4, 0.078, 1290, this.sfx, 0.34);
        }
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
      else if (ev.type === 'land' && m.room === 1 && m.section.scene === 'flood')
        scene.play('water', 0.2, { rate: 1.52 });
      else if (ev.type === 'hit') scene.play('mew', 0.3, { rate: 1.19 });
      else if (ev.type === 'turn') {
        this._air(t, 0.26, 0.064, 861, this.sfx, 0.08);
        if (m.turns.some((turn) => turn.brokenAt === m.time)) scene.play('clunk', 0.42);
      }
    }
    follow(m, contacts) {
      const room = m.room;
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
      if (m.time >= this.nextRoomSound) {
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
      const gate = m.obstacles.find((o) => !o.passed && o.at > m.trackTime);
      if (gate && gate.z !== this.lastHazard && gate.at - m.trackTime < 1.32) {
        this.lastHazard = gate.z;
        const key = props[gate.prop];
        if (key === 'runJump') this.say(key, 0.6, { x: gate.lane * 0.24 });
        else if (key) scene.play(key, 0.26, { x: gate.lane * 0.34, variant: 0.15, room: 0.41, wait: 0.31 });
      }
      for (let j = 0; j < contacts; j++) {
        this.steps++;
        if ([0, 5, 6, 7, 8, 9].includes(room)) {
          scene.play('step' + (this.steps % 3), room === 0 || room === 9 ? 0.095 : 0.16, {
            room: room === 6 || room === 8 ? 1 : 0,
            low: room === 0 ? 930 : 4800,
            rate: 1.24,
            variant: 0.21,
            x: m.x * 0.09,
            group: 'paws',
            gap: 0.072,
          });
        } else this.play(room === 3 ? 'step' : 'tile');
      }
    }
  }
  window.RunSound = RunSound;
})();

(() => {
  const Z = globalThis.Zoomies;
  // Root notes, pulse, instrument, changing bass and eight-step lead for each world.
  const songs = [
    [38, 132, 'triangle', [0, 5, 9, 7], [12, 19, 24, 21, 19, 16, 14, 19]],
    [33, 146, 'square', [0, 3, 5, 7], [12, 15, 19, 22, 24, 22, 19, 15]],
    [41, 139, 'triangle', [0, -2, 3, 5], [24, 19, 16, 19, 22, 16, 17, 19]],
    [36, 128, 'sine', [0, 7, 9, 5], [19, 24, 28, 31, 28, 24, 26, 23]],
    [40, 152, 'square', [0, 7, 5, 3], [12, 19, 15, 22, 19, 26, 22, 19]],
    [35, 142, 'triangle', [0, 5, 3, 8], [24, 22, 19, 24, 15, 19, 17, 14]],
    [32, 155, 'sawtooth', [0, 0, 3, -2], [19, 15, 12, 24, 19, 12, 17, 15]],
    [39, 161, 'sine', [0, 5, -2, 7], [24, 31, 34, 36, 29, 27, 22, 19]],
  ];
  // Each world answers its opening phrase with a different syncopated riff.
  const replies = [
    [19, 0, 24, 21, 16, 19, 12, 0],
    [27, 22, 0, 19, 15, 19, 22, 0],
    [16, 19, 24, 0, 26, 24, 22, 17],
    [31, 0, 28, 0, 24, 26, 28, 19],
    [24, 27, 31, 22, 0, 19, 15, 22],
    [19, 0, 22, 24, 0, 15, 17, 22],
    [12, 12, 0, 19, 15, 0, 24, 19],
    [36, 34, 31, 0, 29, 31, 27, 24],
  ];
  const surface = { wood: 755, ice: 4600, carpet: 460, belt: 1780, sauce: 231, snow: 2800 };
  class Sound extends TedAudio {
    constructor() {
      super('zoomies');
      this.world = 0;
      this.lastStep = 0;
      this.nextVoice = 0;
      this.nextFish = 0;
      this.variation = 0;
    }
    _schedule() {
      if (!this.ctx || this.paused || !this.running) return;
      const [base, bpm, type, bass, lead] = songs[this.world],
        beat = 30 / (bpm + (this.turbo ? 31 : 0));
      this.next = Math.max(this.next, this.ctx.currentTime + 0.003);
      while (this.next < this.ctx.currentTime + 0.12) {
        const t = this.next,
          i = this.barStep % 8,
          j = Math.floor(this.barStep / 8) % 4,
          n = base + bass[j];
        if (this.music) {
          if (i % 2 === 0) this._tone(t, 140, 43, 0.18, 0.17, 'sine', this.song);
          if (i === 2 || i === 6) this._air(t, 0.12, 0.092, 1670, this.song);
          if (i % 2 || this.turbo) this._air(t, 0.049, 0.04, 7600, this.song);
          if (i !== 2 && i !== 6) this._note(t, n + [0, 12, 0, 7, 0, 12, 0, 7][i], beat * 1.6, 0.14);
          const melody = this.barStep < 32 ? lead[(i + j * 2) % 8] : replies[this.world][(i + j) % 8];
          if (melody && (i !== 3 || j % 2))
            this._note(
              t,
              n + melody,
              beat * 1.7,
              type === 'square' || type === 'sawtooth' ? 0.038 : 0.095,
              type,
            );
          if (this.turbo || this.fast)
            this._note(t + beat * 0.5, n + 12 + lead[i], beat, this.turbo ? 0.077 : 0.038, 'triangle');
          if (this.finale && i % 2) this._note(t, n - 5, beat * 0.7, 0.06, 'sawtooth');
        }
        this.barStep = (this.barStep + 1) % 64;
        this.next += beat;
      }
    }
    step(p, boss) {
      this.turbo = p.zoom > 0;
      this.fast = Math.abs(p.v) > 1130;
      this.finale = boss && !boss.won;
      if (!p.rail || !this.ctx || !this.effects || this.paused) return;
      const t = this.ctx.currentTime;
      if (p.idle > 11.8 && !p.balance && t >= this.nextVoice) {
        this.cue('snore');
        this.nextVoice = t + 3.8;
      }
      if (p.brake && !this.braking) {
        this._air(t, 0.29, 0.19, 3380);
        this._tone(t, 926, 235, 0.23, 0.047, 'triangle');
      }
      this.braking = p.brake;
      // Sliding friction is continuous. Paw strikes arrive from the simulation.
      if (p.warp || (!p.rolling && !p.brake) || t < this.lastStep || Math.abs(p.v) < 55) return;
      this.lastStep = t + 0.067;
      const frequency = p.brake ? 5200 : surface[p.rail.mat] || 1100;
      this._air(t, p.rolling ? 0.16 : 0.06, p.brake ? 0.19 : 0.07, frequency);
    }
    // Short, locally synthesised cat sounds share the effects bus and pause state.
    voice(name, t) {
      if (t < this.nextVoice && name !== 'hurt') return;
      const v = this.variation++ % 3;
      this.nextVoice = t + 1.9 + 0.22 * v;
      if (name === 'hurt' || name === 'boss') {
        this._air(t, 0.41, 0.24, 4870, this.sfx, 0.052);
        this._air(t + 0.06, 0.28, 0.16, 2500);
      } else if (name === 'near' || name === 'wake') {
        this._tone(t, 636, 1160, 0.125, 0.098, 'triangle');
        this._tone(t + 0.074, 1150, 749, 0.11, 0.061);
      } else if (name === 'finish' || (name === 'fish' && v === 0)) {
        const purr = this._tone(t, 101, 77, 0.73, 0.15, 'triangle', this.sfx, 0.12);
        const trill = this.ctx.createOscillator(),
          depth = this.ctx.createGain();
        trill.frequency.value = 24;
        depth.gain.value = 21;
        trill.connect(depth).connect(purr.frequency);
        trill.start(t);
        trill.stop(t + 0.74);
        this._air(t, 0.68, 0.077, 349, this.sfx, 0.12);
      } else {
        const peak = 593 + 61 * v;
        this._tone(t, 351, peak, 0.15, 0.083, 'triangle', this.sfx, 0.083);
        this._tone(t + 0.085, peak, 329, 0.29, 0.092, 'triangle', this.sfx, 0.048);
        this._tone(t + 0.088, peak * 2, 650, 0.24, 0.026);
      }
    }
    cue(name, data, rider) {
      if (!this.ctx || !this.effects || this.paused) return;
      const t = this.ctx.currentTime;
      if (name === 'boost') {
        this._air(t, 0.32, 0.17, 2300);
        this._tone(t, data.roll ? 117 : 165, 910, 0.26, 0.1, 'triangle');
        this._tone(t + 0.04, 330, 1318, 0.2, 0.048);
        return;
      }
      if (name === 'star') {
        this._note(t, [76, 80, 83][data.group.hits - 1], 0.24, 0.11, 'triangle', this.sfx);
        return;
      }
      if (name === 'step') {
        if (t < this.lastStep || !rider?.rail) return;
        this.lastStep = t + 0.085;
        this._air(t, 0.06, 0.045, surface[rider.rail.mat] || 1100);
        this._tone(t, rider.zoom ? 330 : data ? 206 : 168, 78, 0.051, 0.044);
        return;
      }
      if (name === 'land') {
        const weight = Z.impactWeight(rider?.impact);
        this.lastStep = t + 0.075;
        this._tone(t, 226 - 43 * weight, 58, 0.092 + 0.088 * weight, 0.032 + 0.138 * weight);
        this._air(t, 0.09, 0.024 + 0.106 * weight, 843);
        this._air(t + 0.055, 0.069, 0.012 + 0.049 * weight, 671);
        return;
      }
      if (['fish', 'gold', 'wake', 'hurt', 'near', 'finish', 'boss', 'sprint'].includes(name))
        this.voice(name, t);
      if (name === 'fish') {
        if (t < this.nextFish) return;
        this.nextFish = t + 0.064;
      }
      const notes = {
        fish: [82, 89],
        gold: [76, 83, 88, 95, 100],
        pad: [59, 71, 83],
        flight: [88, 92, 95, 100],
        guard: [94, 82, 70],
        bonus: [72, 76, 79, 84, 91, 96],
        c: [78, 82, 85, 94],
        check: [65, 72, 77],
        loop: [64, 71, 76, 83],
        wall: [60, 67, 72],
        boss: [41, 40, 35, 33],
        finish: [60, 64, 67, 72, 76, 79, 84],
        zoom: [55, 62, 67, 74, 79, 86],
        ready: [76, 83, 88],
        wake: [38, 50, 62, 74],
        target: [76, 72],
        escape: [60, 67, 74, 84],
        portal: [88, 84, 79, 75, 72],
        p: [69, 71, 73],
        y: [88, 82],
        n: [76, 80, 83],
        Z: [70, 73],
        O: [72, 75],
        M: [74, 77, 81],
      };
      if (notes[name])
        notes[name].forEach((n, i) =>
          this._note(t + i * (name === 'fish' ? 0.038 : 0.079), n, 0.21, 0.095, 'triangle', this.sfx),
        );
      const sweep = {
        jump: [234, 760, 0.18],
        bounce: [170, 963, 0.29],
        hurt: [521, 61, 0.4],
        dash: [229, 890, 0.13],
        charge: [77, 353, 0.52],
        sprint: [166, 665, 0.31],
        break: [152, 45, 0.18],
        bump: [129, 48, 0.15],
        reset: [327, 55, 0.44],
        rope: [448, 227, 0.19],
        snore: [93, 61, 0.87],
      };
      if (sweep[name]) this._tone(t, ...sweep[name], 0.115, 'triangle');
      if (['break', 'hurt', 'dash', 'sprint', 'snore', 'zoom'].includes(name))
        this._air(t, name === 'snore' ? 0.94 : 0.24, 0.18, name === 'snore' ? 346 : 1450);
    }
  }
  // Each line is tied to a gameplay event. The first letter selects its speaker.
  const lines = {
    vase: ['MDas war Omas Vase!', 'DWer hat jetzt die Blumen?'],
    chair: ['MDa wollte ich sitzen!', 'LEin Sofa weniger zum Staubsaugen.'],
    plant: ['DMein Gummibaum!', 'LJetzt wächst er im Teppich.'],
    dishes: ['LDie Teller waren frisch gespült!', 'MFrühstück gibt’s direkt aus der Dose.'],
    tv: ['MDas war die letzte Folge!', 'DUnser Fernseher hat jetzt ein Spinnennetz.'],
    sprint: [
      'TICH BIN GESCHWINDIGKEIT.',
      'MIch muss morgen arbeiten!',
      'TEine Pfote voraus.',
      'TIch muss dringend nach irgendwo.',
    ],
    dash: [
      'TKeine Ahnung, wohin.',
      'DWenn ich dich erwische!',
      'TTschüss, Luftwiderstand.',
      'MTED! ES IST DREI UHR NACHTS!',
    ],
    break: [
      'TDie Wohnung war vorher schon so.',
      'DDas war meine Zimmerpflanze!',
      'LDas zahlt keine Versicherung.',
      'MDas war tragend!',
      'LMietkaution ade.',
    ],
    launch: ['TIch lande auf allen vieren!', 'MSeit wann kann der Kater fliegen?', 'TNoch ein Stück!'],
    bounce: [
      'TDas Sofa hat angefangen.',
      'TDieses Bett kann fliegen.',
      'MKeine Pfoten auf dem Sofa!',
      'TDer Boden ist Lava.',
    ],
    fall: [
      'TDie Schwerkraft hat geschummelt.',
      'LWir hätten einen Goldfisch nehmen sollen.',
      'TTaktischer Abstieg.',
      'TKurz die Erde umarmen.',
    ],
    loop: [
      'TDie Decke ist sauber.',
      'MWarum sind da oben Pfoten?',
      'LDie Lampe bleibt hier!',
      'TIch hab die Welt gedreht.',
    ],
    wall: ['TTapete mit Grip!', 'MKeine Krallen an die Wand!', 'LBoden war wohl aus.'],
    zoom: [
      'MWER HAT DEN KATER AUFGELADEN?',
      'TBremsen ist optional.',
      'DIch sehe nur noch Grau.',
      'TKatzenminze trifft Lichtgeschwindigkeit.',
    ],
    hurt: [
      'TDas wird eine sehr schlechte Bewertung.',
      'TFischlis! Kommt zurück!',
      'MJetzt ist aber Ruhe. Oder?',
      'LDas wird eine lange Nacht.',
    ],
    near: ['TPasst doch.', 'DDas war um ein Schnurrhaar!', 'TAlles berechnet. Fast.'],
    check: ['LHier war er gerade noch.', 'MIch hol nur kurz die Hausschuhe.', 'TDen Weg kenne ich jetzt.'],
    c: ['TEine Dose für schlechte Zeiten.', 'TFrühstück Nummer drei.', 'LDie Dose bleibt zu!'],
    p: ['TMein gutes Profil.', 'DWer hat das fotografiert?', 'TDas kommt an den Kühlschrank.'],
    y: ['TDas gehört mir.', 'LDaraus sollte ein Schal werden.'],
    n: ['TDas riecht nach einer guten Idee.', 'MKeine Kräuter mehr für Ted!'],
    wake: ['TIch bin wach! Seit Stunden!', 'MEndlich schläft er … oh.'],
    escape: ['TSo. Und jetzt?', 'DIch brauche Ferien.', 'LWeckt mich im Dezember.'],
    portal: ['TKurz durch die Raumzeit.', 'LBitte die Klappe schliessen.'],
    rope: ['TFliegende Wäsche!', 'DDas war mein Lieblingsshirt.'],
  };
  Object.assign(Z, { Sound, lines });
})();

/* The course score is read left to right. Each entry specifies a landmark,
   an optional height/radius and the prizes on its lower and upper paths. */
(() => {
  const Z = globalThis.Zoomies;
  const worlds = [
    [
      '03:17 Uhr',
      'Martin im Schlafanzug',
      'Lauf Martin davon!',
      'carpet',
      '#191841',
      '#6757ac',
      '#f78294',
      '#ffc26d',
    ],
    [
      'Die Dächer der Stadt',
      'Diana auf dem Motorrad',
      'Wechsle über die Absperrungen.',
      'cable',
      '#111444',
      '#385993',
      '#fe5290',
      '#62ede4',
    ],
    [
      'Martins Burgerparadies',
      'Burgerpresse XL',
      'Rolle durch die drei Schalter.',
      'sauce',
      '#4a163e',
      '#ca5255',
      '#ffb638',
      '#93ed98',
    ],
    [
      'Die Schweizer Alpen',
      'Die grosse Schneekugel',
      'Überhole die Lawine vor dem Pass.',
      'snow',
      '#173f79',
      '#77c7dd',
      '#e7faff',
      '#fe8679',
    ],
    [
      'Der Freizeitpark',
      'Express ohne Bremsen',
      'Spring über die entgegenkommenden Wagen.',
      'rubber',
      '#321854',
      '#a53d9e',
      '#ffc341',
      '#5ef4eb',
    ],
    [
      'Der Flughafen',
      'Gepäckroboter G-17',
      'Erreiche die Gates vor Abflug.',
      'belt',
      '#1a3053',
      '#517aaa',
      '#56def8',
      '#ffca52',
    ],
    [
      'Die Nassfutterfabrik',
      'Industriestaubsauger 9000',
      'Halte gegen den Sog. Dash durch Filter!',
      'magnet',
      '#10233a',
      '#246076',
      '#3cdec3',
      '#ffa261',
    ],
    [
      'Die ultimativen Zoomies',
      'Der mechanische Napf',
      'Lenke die Futterkugeln mit einer Rolle zurück.',
      'ice',
      '#211044',
      '#7741b3',
      '#f66ac2',
      '#6dfff1',
    ],
  ].map(([name, boss, tip, mat, sky, far, edge, accent]) => ({ name, boss, tip, mat, sky, far, edge, accent }));
  // Prizes: c can, p photo, n catnip, y yarn. ZOOM keeps two distinct Os.
  // ! checkpoint, @ enemy, ~ moving machinery, | rolling gate, # breakable.
  const scores = [
    ['Wecker auf vier Pfoten', 22, 'D94Z F125yc @mouse S125cO ! L106 T90n W195pO @plant J98Mc D125'],
    ['Sofakissen-Katapult', 24, 'S135Zc D136 @plant W202yO | F174cn ! L115 @vac R108pO J116Mc T83'],
    ['Kühlschrank im Visier', 23, 'T70Z @bot B95c F165yp # J120On ! S144cO @lara L120 W226Mc D126'],
    ['Badezimmer-Blitz', 32, 'D155Z W190yc @plant L103 J112Op ! F145cn @vac S137Oc L112 T77M ! boss'],
    ['First am Morgen', 24, 'J105Zp @dog D147 W224yc ~crane F186On ! L125 B90c @mouse R105Oc J122M'],
    ['Leuchtreklame', 26, 'D170Z L141 R112yc F180Oc @lara ! J114pn ~crane W210O L113 S123Mc |'],
    ['Seiltanz über Zürich', 25, 'R102Zc B133 @cart J125yO L135 ! W233cp ~crane D180n F194Oc R117M #'],
    ['Vollgas auf dem First', 35, 'T96Z F170yc @dog L149 B125O J112cp ! ~crane R115On W235Mc D178 ! boss'],
    ['Brioche mit Anlauf', 23, 'B98Z S155yc @arm D164O L114 ! F143cp ~press J122On @cart W204Mc'],
    ['Ketchup-Kaskade', 27, 'D205Z F183yc | B145O @feed S132cp ! L126 J102On ~press T91 W230Mc #'],
    ['Pommes im Freiflug', 26, 'S160Zc ~press W192yO D162 B102c ! R117pn @arm F158Oc L119 @cart J95M'],
    ['Doppelt mit Chaos', 34, 'B122Z W213yc @arm S157Op L126 ! D169c F163On ~press J118Mc B90 ! boss'],
    ['Pistenkater', 25, 'I190Z J121yc D188O @dog W203cp ! I115 L129 R100On F181Mc ~lift'],
    ['Gondel zum Gipfel', 28, '~lift R112Zc T106 F162yp I173O L136 ! J129cn @vac W243Oc D151M ~lift'],
    ['Rösti auf Eis', 21, 'I140Z B134c W211yO @cart ! L143 D212n J115pc ~lift S161Oc F200M'],
    ['Die weisse Walze', 36, 'D208Z L131 W240yc I155O @dog ! R112cp J112On ~lift F180Mc I203 ! boss'],
    ['Eintritt für vier Pfoten', 27, 'S152Zc L111 L102 @cart F174yO ! R100pc T89n W230Oc ~wheel J115M'],
    ['Riesenrad rückwärts', 29, '~wheel J103Zy L131 D145c W212Op ! S174cn @dog F150Oc L119 L113 R118M'],
    ['Autoscooter-Attacke', 29, '@cart F173Zc B123y L117 L122 ! J127Op ~wheel W200cn @cart R108Oc S142M'],
    ['Die letzte Runde', 38, 'B125Z L130 L119 J105yc ~wheel W218Op ! F167cn @cart S178Oc L111 D138M ! boss'],
    ['Last Boarding', 26, 'B137Z @cart J119yc V154O L119 ! W211cp ~crane F180On B108c R123M'],
    ['Handgepäck mit Krallen', 28, 'V143Z F162yc | B126O @bot S154cp ! L142 R111On ~lift J120Mc D160'],
    ['Turbine Nummer neun', 29, 'J114Zc V188y W232Op B108 @dog ! D181c L143 V163n F177Oc @cart S125M'],
    ['Gate geschlossen', 36, 'B107Z F186yc ~crane L141 V161O ! J114cp @bot W216On R123Mc B150 ! boss'],
    ['Dose an Dose', 29, 'B160Z W223yc ~press F195Op @arm ! L137 J107cn # B146O R120Mc @feed'],
    ['Magnetischer Montag', 31, '~press F208Zc B128y L151 W237Op ! J129cn @feed B176O ~crane S154Mc |'],
    ['Unter Hochdruck', 31, 'W220Zy @arm D186c L142 # S174Op ! B152c ~press R107On F178Mc @vac L129'],
    [
      'Saugstufe Neuntausend',
      39,
      'B158Z J110yc @vac L138 W230Op ! ~press F209cn B147O @arm S172Mc D134 ! boss',
    ],
    ['Das Sofa schwebt', 31, 'G160Z S152yc P @lara F183Op ! L119 L124 J115cn G145O W208Mc'],
    ['Die Decke ist der Boden', 32, 'W219Zc G164y L141 J126Op ! P R114cn @feed F198Oc G155M L137 L116'],
    ['Sieben Leben zu schnell', 34, 'P J105Zy L137 L123 L111 D190c ! G176O F177cp ~wheel S176On W231Mc B153'],
    [
      'Noch sieben Sekunden',
      32,
      'D188Z W238yc G166O P L148 L128 ! R120cp F205On @feed S170Mc ! boss B140 L136 L119 L105 B184',
    ],
  ];
  const challenges = [
    ['Fischlis', 30],
    ['Loopings', 1],
    ['Dosen', 2],
    ['Ohne Treffer', 0],
    ['Abkürzungen', 2],
    ['Fischlis', 38],
    ['ZOOM', 4],
    ['Dosen', 3],
    ['Sprünge', 3],
    ['Fischlis', 41],
    ['Abkürzungen', 3],
    ['Ohne Treffer', 0],
    ['Dosen', 3],
    ['ZOOM', 4],
    ['Fischlis', 45],
    ['Loopings', 1],
    ['Loopings', 2],
    ['Abkürzungen', 3],
    ['Sprünge', 4],
    ['Loopings', 3],
    ['Fischlis', 44],
    ['Dosen', 2],
    ['ZOOM', 4],
    ['Ohne Treffer', 0],
    ['Abkürzungen', 3],
    ['Fischlis', 51],
    ['Loopings', 2],
    ['Dosen', 3],
    ['ZOOM', 4],
    ['Loopings', 3],
    ['Sprünge', 5],
    ['Loopings', 5],
  ];
  const levels = scores.map(([name, par, score], id) => ({
    name,
    par,
    score,
    id,
    world: id >> 2,
    challenge: challenges[id],
  }));
  const training = {
    world: 0,
    id: -1,
    name: 'Pfotenlabor',
    score: 'D142Z J108cO | # F145yc ! L112 W203Op S163Mn I147c @mouse R103',
    par: 30,
    challenge: ['Loopings', 1],
  };
  const endless = [
    'D155 F165yc L113 J109 @mouse B123 !',
    'S135 W215p @bot D139 L118 L109 !',
    'I164 R102 @dog F166nc T89 ~lift !',
    'J105 @cart B150 W212y L116 D146 !',
    'B115 L130 S148 ~press F165pc @arm !',
  ];
  class Course extends Z.Track {
    constructor(level, mode) {
      super();
      this.level = level;
      this.theme = worlds[level.world];
      this.mode = mode;
      this.items = [];
      this.objects = new Z.Grid();
      this.marks = [];
      this.sections = [];
      this.checks = [];
      this.x = 0;
      this.serial = 0;
      this.laps = 0;
      this.letters = 0;
      this.startRail = this.flat(690);
      this.startRail.start = true;
      this.mark(200, 'Los geht’s!');
      this.trail(this.startRail, '', 4, 0.26, 0.9);
      if (mode === 'endless') {
        this.extend();
        this.extend();
      } else {
        this.build(level.score);
        this.goal = this.x + 440;
        this.flat(1100).end = true;
      }
    }
    extend() {
      this.build(endless[(this.laps * 3 + Math.floor(this.laps / 5)) % endless.length]);
      this.laps++;
      this.goal = Infinity;
    }
    put(kind, x, y, extra = {}, reach = 70) {
      const o = { id: this.serial++, kind, x, y, ...extra };
      this.items.push(o);
      this.objects.put(o, x - reach, x + reach);
      return o;
    }
    mark(x, label, y = 0) {
      this.marks.push({ x, label, y });
    }
    flat(w, mat = 'wood') {
      const x = this.x;
      this.x += w;
      return (this.last = this.path(
        [
          [x, 0],
          [this.x, 0],
        ],
        mat,
        'floor',
        this.last,
      ));
    }
    wave(w, depth, mat = 'wood', kind = 'floor') {
      const x = this.x;
      this.x += w;
      return (this.last = this.curve(
        (t) => [x + w * t, depth * (1 - Math.cos(2 * Math.PI * t)) * 0.5],
        84,
        mat,
        kind,
        this.last,
      ));
    }
    trail(r, prize = '', count = 6, from = 0.16, to = 0.84) {
      for (let i = 0; i < count; i++) {
        const q = Z.point(r, r.len * (from + ((to - from) * i) / (count - 1)));
        const key = i === Math.floor(count / 2) && prize ? prize : 'fish';
        this.put(key, q.x + q.ty * 24, q.y - q.tx * 24, {
          lane: r.kind,
          slot: 'ZOM'.includes(key) ? this.letters++ : -1,
        });
      }
    }
    build(score) {
      for (const token of score.split(' ')) {
        const x = this.x,
          type = token[0],
          mat = this.theme.mat;
        const segment = { x, token, type };
        this.sections.push(segment);
        if (token === '!') {
          const rail = this.flat(625);
          this.checks.push(this.put('check', x + 240, 0, { rail, s: 240 }));
          this.trail(rail, '', 3, 0.56, 0.9);
        } else if (token === 'boss') {
          this.boss = x;
          this.bossEnd = x + 4140;
          this.mark(x - 320, 'Achtung! ' + this.theme.boss);
          for (let i = 0; i < 3; i++) {
            const r = this.flat(1380, i === 1 ? 'ice' : 'wood');
            this.trail(r, '', 4, 0.08, 0.38);
            this.put('bossTarget', x + i * 1380 + 940, 0, { index: i }, 320);
          }
        } else if (type === '@' || type === '~') {
          const r = this.flat(930);
          this.trail(r, '', 3, 0.08, 0.31);
          this.put(type === '@' ? 'enemy' : 'machine', x + 590, 0, { name: token.slice(1) }, 265);
        } else if (type === '|' || type === '#') {
          this.flat(860);
          this.mark(x + 40, type === '|' ? 'Ducken' : 'Dash oder Sprung');
          this.box(
            x + 635,
            type === '|' ? -136 : -61,
            38,
            type === '|' ? 109 : 61,
            type === '|' ? 'gate' : 'light',
          );
        } else if (type === 'P') {
          this.flat(1160);
          this.put('portal', x + 175, 0, { exit: x + 915 });
          this.put('exit', x + 915, 0);
          this.mark(x, 'Katzenklappe');
        } else {
          const [, code, num, lo, hi] = token.match(/^([A-Z])(\d+)([a-zA-Z]?)([a-zA-Z]?)$/);
          const h = Number(num);
          if (code === 'L') {
            this.flat(440);
            const loop = this.loop(this.last, h);
            loop.next = this.flat(470);
            this.mark(x + 25, 'Looping · Tempo!', 0);
            this.trail(loop, '', 9, 0.06, 0.94);
          } else if (code === 'W') {
            this.flat(320);
            const wall = this.wall(this.last, h);
            const upper = this.path(
              [
                [x + 464, -h],
                [x + 1260, -h],
              ],
              'cable',
              'high',
              wall,
            );
            this.mark(x, 'Wandlauf');
            this.trail(this.flat(1500, 'carpet'), lo, 7, 0.27, 0.74);
            this.trail(upper, hi, 6);
          } else if ('FJSR'.includes(code)) {
            const width = 1540 + h,
              fork = this.flat(325);
            const lower = this.wave(width, h + 50, 'carpet', 'low');
            this.trail(lower, lo, 9, 0.24, 0.78);
            const high =
              code === 'F'
                ? this.curve(
                    (f) => [x + 325 + f * width, -106 * Math.sin(Math.PI * f) ** 2],
                    74,
                    'belt',
                    'high',
                  )
                : this.path(
                    [
                      [x + 690, -h],
                      [x + width - 80, -h],
                      [x + width + 80, -h + 28],
                    ],
                    code === 'R' ? 'cable' : 'belt',
                    'high',
                  );
            if (code === 'F') {
              fork.fork = high;
              high.minSpeed = 790;
              high.prev = fork;
            }
            if (code === 'S') this.put('spring', x + 280, 0);
            if (code === 'R') this.put('rope', x + 469, -101, { top: -322 }, 270);
            if (code === 'J' || code === 'R') {
              const mid = this.path(
                [
                  [x + 325, 0],
                  [x + 1040, 0],
                ],
                'rubber',
                'mid',
              );
              this.path(
                [
                  [x + 1150, -15],
                  [x + width + 90, -15],
                ],
                'rubber',
                'mid',
              );
              if (code === 'J') this.put('lift', x + 1090, -34, { base: -34 }, 130);
              mid.minSpeed = 570;
              fork.middle = mid;
            }
            this.trail(high, hi, 5, code === 'F' ? 0.25 : 0.43, 0.87);
            if (lo === 'y' || lo === 'p') this.put('secret', x + 325 + width / 2, h + 50);
            this.mark(
              x + 6,
              { F: 'Ab 79 km/h', J: 'Jetzt springen', S: 'Federbett', R: 'Spring an die Leine' }[code],
            );
            const out = this.flat(490);
            if (code === 'F') high.next = out;
          } else {
            const surface = { I: 'ice', T: 'carpet', B: mat, D: 'wood', G: 'ice', V: 'belt' }[code];
            const width = 1000 + h * 2;
            if (code === 'V' || code === 'G') {
              this.put(
                'field',
                x + 90,
                0,
                { size: width - 180, gravity: code === 'G' ? -0.42 : 0.65, wind: code === 'V' ? 720 : 0 },
                width,
              );
              this.mark(x + 40, code === 'G' ? 'Mondgravitation' : 'Rückenwind');
            }
            const r = this.wave(width, code === 'T' ? -h : h, surface);
            if (
              (this.level.world === 6 && code === 'B') ||
              (this.level.world === 3 && code === 'I' && h >= 164)
            ) {
              r.tube = true;
              this.mark(x + 95, this.level.world === 6 ? 'Futterrohr' : 'Schneetunnel');
            }
            this.trail(r, lo, 9, 0.1, 0.9);
          }
        }
        segment.end = this.x;
      }
    }
  }
  Object.assign(Z, { Course, levels, worlds, training, endless });
})();

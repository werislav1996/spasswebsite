/* The course score is read left to right. Each entry specifies a landmark,
   an optional height/radius and the prizes on its lower and upper paths. */
(() => {
  const Z = globalThis.Zoomies;
  const worlds = [
    [
      '03:17 Uhr',
      'Martin mit der Riesendecke',
      'Lauf vor der Decke weg. Spring über die Kissen!',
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
      'Elektrogrill XL',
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
      'Minz-Prototyp MIAU-01',
      'Rolle in die Kugeln. Triff den leuchtenden Kern!',
      'ice',
      '#211044',
      '#7741b3',
      '#f66ac2',
      '#6dfff1',
    ],
  ].map(([name, boss, tip, mat, sky, far, edge, accent]) => ({
    name,
    boss,
    tip,
    mat,
    sky,
    far,
    edge,
    accent,
  }));
  // Prizes: c can, p photo, n catnip, y yarn. ZOOM keeps two distinct Os.
  // ! checkpoint, @ enemy, ~ moving machinery, | rolling gate, # breakable.
  // Suffixes place sprint strips, rolling shortcuts, paired lanes or air targets
  // on specific landmarks. withBranch inserts Y without reordering the landmarks.
  const scores = [
    [
      'Wecker auf vier Pfoten',
      22,
      'D94Z:boost F125yc @mouse S125cO:stars K180 ! L106 T90n W195pO:split @plant J98Mc:stars D125:boost X',
    ],
    [
      'Sofakissen-Katapult',
      24,
      'S135Zc:stars D136:boost @plant K210 W202yO | F174cn:split ! L115 @vac R108pO J116Mc:stars T83 X',
    ],
    [
      'Kühlschrank im Visier',
      23,
      'T70Z @bot B95c:boost F165yp:roll # J120On:stars K240 ! S144cO:split @lara L120:boost W226Mc D126 X',
    ],
    [
      'Badezimmer-Blitz',
      32,
      'D155Z:boost W190yc:split @plant L103 J112Op:stars ! F145cn:roll @vac K260 S137Oc:stars L112:boost T77M ! boss X',
    ],
    [
      'First am Morgen',
      24,
      'J105Zp:stars @dog D147:boost W224yc:split ~crane F186On K230 ! L125:boost B90c @mouse R105Oc:split J122M:stars X',
    ],
    [
      'Leuchtreklame',
      26,
      'D170Z:boost L141:boost R112yc:roll F180Oc @lara ! J114pn:stars ~crane K250 W210O:split L113 S123Mc:stars | X',
    ],
    [
      'Seiltanz über Zürich',
      25,
      'R102Zc:split B133:boost @cart K220 J125yO:stars L135 ! W233cp:split ~crane D180n:stars F194Oc R117M:roll # X',
    ],
    [
      'Vollgas auf dem First',
      35,
      'T96Z F170yc:split @dog L149:boost B125O K270 J112cp:stars ! ~crane R115On:roll W235Mc:split D178 ! boss X',
    ],
    [
      'Brioche mit Anlauf',
      23,
      'B98Z:boost S155yc:stars @arm D164O:stars K205 L114:boost ! F143cp:split ~press J122On:stars @cart W204Mc:roll X',
    ],
    [
      'Ketchup-Kaskade',
      27,
      'D205Z F183yc:split | B145O:boost @feed S132cp:stars K260 ! L126:boost J102On:stars ~press T91 W230Mc:roll # X',
    ],
    [
      'Pommes im Freiflug',
      26,
      'S160Zc:stars ~press W192yO:split D162:boost B102c:stars ! R117pn:roll @arm F158Oc K245 L119:boost @cart J95M:stars X',
    ],
    [
      'Doppelt mit Chaos',
      34,
      'B122Z:boost W213yc:roll @arm S157Op:stars L126:boost ! D169c K285 F163On:split ~press J118Mc:stars B90 ! boss X',
    ],
    [
      'Pistenkater',
      25,
      'I190Z:boost J121yc:stars D188O @dog W203cp:roll K235 ! I115:boost L129 R100On:split F181Mc:roll ~lift X',
    ],
    [
      'Gondel zum Gipfel',
      28,
      '~lift R112Zc:split T106 K255 F162yp:roll I173O:boost L136:boost ! J129cn:stars @vac W243Oc:split D151M:stars ~lift X',
    ],
    [
      'Rösti auf Eis',
      21,
      'I140Z:stars B134c:boost W211yO:split @cart ! L143:boost D212n J115pc:stars K280 ~lift S161Oc:stars F200M:roll X',
    ],
    [
      'Die weisse Walze',
      36,
      'D208Z:boost L131:boost W240yc:split I155O K270 @dog ! R112cp:roll J112On:stars ~lift F180Mc:split I203 ! boss X',
    ],
    [
      'Eintritt für vier Pfoten',
      27,
      'S152Zc:stars L111:boost L102:boost @cart F174yO:split ! R100pc:roll T89n K235 W230Oc:split ~wheel J115M:stars X',
    ],
    [
      'Riesenrad rückwärts',
      29,
      '~wheel J103Zy:stars L131:boost D145c W212Op:roll K245 ! S174cn:stars @dog F150Oc:split L119:boost L113:boost R118M:roll X',
    ],
    [
      'Autoscooter-Attacke',
      29,
      '@cart F173Zc:split K265 B123y:boost L117:boost L122:boost ! J127Op:stars ~wheel W200cn:roll @cart R108Oc:split S142M:stars X',
    ],
    [
      'Die letzte Runde',
      38,
      'B125Z:boost L130:boost L119:boost J105yc:stars ~wheel W218Op:roll ! K295 F167cn:split @cart S178Oc:stars L111 D138M ! boss X',
    ],
    [
      'Last Boarding',
      26,
      'B137Z:boost @cart J119yc:stars V154O:stars K220 L119 ! W211cp:split ~crane F180On:roll B108c:boost R123M:split X',
    ],
    [
      'Handgepäck mit Krallen',
      28,
      'V143Z:stars F162yc:split | B126O:boost @bot S154cp:stars ! L142:boost K255 R111On:roll ~lift J120Mc:stars D160 X',
    ],
    [
      'Turbine Nummer neun',
      29,
      'J114Zc:stars V188y:boost W232Op:split K230 B108 @dog ! D181c:boost L143 V163n:stars F177Oc:roll @cart S125M:stars X',
    ],
    [
      'Gate geschlossen',
      36,
      'B107Z:boost F186yc:split ~crane L141:boost V161O:stars K275 ! J114cp:stars @bot W216On:roll R123Mc:split B150 ! boss X',
    ],
    [
      'Dose an Dose',
      29,
      'B160Z:boost W223yc:roll ~press F195Op:split @arm ! L137:boost J107cn:stars K250 # B146O:boost R120Mc:roll @feed X',
    ],
    [
      'Magnetischer Montag',
      31,
      '~press F208Zc:split B128y:boost L151 K240 W237Op:roll ! J129cn:stars @feed B176O:boost ~crane S154Mc:stars | X',
    ],
    [
      'Unter Hochdruck',
      31,
      'W220Zy:split @arm D186c:boost L142:boost # S174Op:stars K270 ! B152c:boost ~press R107On:roll F178Mc:split @vac L129:boost X',
    ],
    [
      'Saugstufe Neuntausend',
      39,
      'B158Z:boost J110yc:stars @vac L138:boost W230Op:roll ! ~press F209cn:split B147O K290 @arm S172Mc:stars D134 ! boss X',
    ],
    [
      'Das Sofa schwebt',
      31,
      'G160Z:stars S152yc:stars P @lara F183Op:split K260 ! L119:boost L124:boost J115cn:stars G145O:boost W208Mc:split X',
    ],
    [
      'Die Decke ist der Boden',
      32,
      'W219Zc:split G164y:stars L141:boost J126Op:stars ! P R114cn:roll K280 @feed F198Oc:split G155M:boost L137:boost L116:boost X',
    ],
    [
      'Sieben Leben zu schnell',
      34,
      'P J105Zy:stars L137:boost L123:boost K255 L111:boost D190c ! G176O:stars F177cp:split ~wheel S176On:stars W231Mc:roll B153 X',
    ],
    [
      'Noch sieben Sekunden',
      32,
      'D188Z:boost W238yc:split G166O:stars P L148:boost L128:boost ! R120cp:roll F205On K300 @feed S170Mc:stars ! boss B140:boost L136:boost L119:boost L105:boost B184 X',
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
  const shortcuts = [
    'Sofalehne',
    'Neonkabel',
    'Senfrutsche',
    'Eiskanal',
    'Raketenbahn',
    'Expressband',
    'Dosenpost',
    'Sternentunnel',
  ];
  // Each pair is the horizontal distance from the landmark and the height above it.
  const starArcs = {
    S: [
      [385, 140],
      [535, 208],
      [690, 235],
    ],
    J: [
      [380, 137],
      [545, 181],
      [710, 181],
    ],
    G: [
      [250, 196],
      [420, 305],
      [590, 350],
    ],
    V: [
      [245, 144],
      [435, 196],
      [625, 221],
    ],
    dip: [
      [215, 137],
      [385, 181],
      [555, 175],
    ],
  };
  const property = {
    vase: ['Vase', 385],
    chair: ['Sessel', 990],
    tv: ['Fernseher', 2490],
    plant: ['Zimmerpflanze', 167],
    dishes: ['Geschirr', 468],
    crate: ['Regal', 310],
  };
  const levels = scores.map(([name, par, score], id) => ({
    name,
    par: par + (id === 4 ? 12 : 11),
    damageGoal: [5100, 5350, 5500, 5700][id % 4] + (id >> 2) * 95,
    score: Z.withBranch(score, id),
    id,
    world: id >> 2,
    challenge: challenges[id],
  }));
  levels[4].task = {
    name: 'Fliegend umsteigen',
    hint: 'Rolle auf den Limmatsteg. Wähle am zweiten Schild mit Sprung den Tramplatz. Lande auf dem Tram, bevor die Wege zusammenlaufen.',
  };
  levels[28].task = {
    name: 'Im Takt',
    hint: 'Rolle am Katapult vorbei. Lande auf dem ersten Sofa und springe ohne Treffer auf die mittlere Bahn.',
    sofa: true,
  };
  const training = {
    world: 0,
    id: -1,
    name: 'Pfotenlabor',
    score:
      'D142Z:boost J108cO:stars | # F145yc:split ! L112:boost W203Op:roll S163Mn:stars I147c @mouse R103',
    par: 30,
    challenge: ['Loopings', 1],
  };
  const endless = [
    'D155:boost F165yc:split L113 J109:stars @mouse B123 !',
    'S135:stars W215p:roll @bot D139 L118:boost L109:boost !',
    'I164:boost R102:split @dog F166nc:roll T89 ~lift !',
    'J105:stars @cart B150:boost W212y:split L116 D146 !',
    'B115:boost L130:boost S148:stars ~press F165pc:roll @arm !',
    'V144:stars W204nc:split ~crane L121:boost @feed I152 !',
    'F148cn:split @vac R111:roll D135:boost L127:boost S161:stars !',
  ];
  // Five approaches, three gaps and seven finishes give 105 distinct sections.
  // Geometry is generated ahead of the rider. Only the actual flight decides the route.
  const approaches = ['D128', 'I185', 'D164:boost', 'T98', 'B133:boost'];
  const gaps = [470, 570, 670];
  function endlessScore(lap) {
    const approach = approaches[lap % approaches.length];
    const gap = gaps[lap % gaps.length];
    const finish = endless[(lap * 3 + Math.floor(lap / approaches.length)) % endless.length];
    return approach + ' H' + gap + ' ' + finish;
  }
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
      this.props = 0;
      this.startRail = this.flat(690);
      this.startRail.start = true;
      this.startRail.accel = 1190;
      this.mark(200, 'Los geht’s!');
      this.trail(this.startRail, '', 4, 0.26, 0.9);
      if (level.score.includes('K') && mode !== 'endless') this.prop(548, 0, 'vase');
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
      this.build(endlessScore(this.laps));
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
    prop(x, y, name) {
      const kinds = ['plant', 'chair', 'dishes', 'vase', 'tv'];
      const type = name || kinds[(this.level.id + this.props++) % kinds.length];
      this.put('prop', x, y, { name: type, w: type === 'chair' ? 52 : 29, h: type === 'tv' ? 79 : 58 });
    }
    booster(rail, fraction, roll = false) {
      const s = rail.len * fraction;
      const q = Z.point(rail, s);
      return this.put('booster', q.x, q.y, { s, rail, roll, angle: Math.atan2(q.ty, q.tx) }, 90);
    }
    lanes(action, low, high) {
      if (action === 'split') this.booster(high, 0.73);
      if (action === 'split' || action === 'roll') this.booster(low, 0.68, true);
    }
    stars(x, type) {
      // Airborne targets follow the spring, a jump off the lip or the local
      // gravity field. The original fish trail stays available on the ground.
      const arc = starArcs[type] || starArcs.dip;
      const group = { hits: 0 };
      for (const [dx, height] of arc) this.put('star', x + dx, -height, { group }, 100);
    }
    // H: the ramp ends in free flight. No pad, minimum launch speed or scripted jump.
    springboard(segment) {
      const gap = Number(segment.token.slice(1));
      const approach = this.flat(310);
      const start = this.x, run = 352, rise = 110, height = 64;
      const lip = start + run, span = 2460;
      const ramp = this.curve((t) => [start + run * t, -rise * t * t], 48, 'wood', 'mid');
      approach.fork = ramp;
      ramp.prev = approach;
      ramp.minSpeed = 0;
      // Estimate the take-off speed from the last tangent and the first landing point.
      const { tx, ty } = Z.point(ramp, ramp.len);
      const speed = Math.sqrt((Z.G * gap * gap) / (2 * tx * tx * (-gap * ty / tx - height)));
      segment.target = Math.ceil(speed / 10);
      segment.lip = lip;
      this.mark(start - 175, 'Hochbahn · ca. ' + segment.target + ' km/h');

      const low = this.wave(run + span, 144, 'carpet', 'low');
      this.trail(low, 'c', 15, 0.14, 0.92);
      this.booster(low, 0.7, true);
      const high = this.curve(
        (t) => {
          const x = gap + t * (span - gap);
          const descent = Math.max(0, (x - (span - 690)) / 690);
          return [lip + x, -(rise + height) * (1 + Math.cos(Math.PI * descent)) / 2];
        },
        90,
        'cable',
        'high',
      );
      this.trail(high, 'gold', 7, 0.33, 0.91);
      this.booster(high, 0.76);
      high.next = this.flat(390);
    }
    interchange(height) {
      const { world, id } = this.level,
        act = id % 4;
      const approach = this.flat(595),
        x = this.x,
        length = 2780 + act * 210;
      this.mark(x - 530, 'Dash ↑   ·   Rolle ↓');
      this.put('pad', x - 195, 0, { speed: 1010, rail: approach });
      // A soft fabric chute underneath the whole fork catches missed landings.
      const low = this.wave(length, height + 126, 'carpet', 'low');
      low.soft = true;
      const hide = Z.point(low, low.len * 0.5);
      this.put('secret', hide.x, hide.y);
      this.trail(low, 'gold', 11, 0.14, 0.86);
      const upper = this.curve(
        (t) => {
          const rise = Math.sin(Math.PI * t) ** 2;
          const bend = Math.sin((2 + act) * Math.PI * t) ** 2;
          return [x + t * length, -rise * (height + bend * [35, 65, 42, 70, 114, 20, 84, 96][world])];
        },
        132,
        this.theme.mat,
        'high',
      );
      Object.assign(upper, { minSpeed: 1100, prev: approach, drive: 1530, landmark: shortcuts[world] });
      approach.fork = upper;
      if ([3, 6, 7].includes(world)) upper.tube = true;
      if (world === 2) upper.mat = 'slide';
      this.trail(upper, 'gold', 13, 0.1, 0.9);
      const crest = Z.point(upper, upper.len / 2);
      this.mark(crest.x, upper.landmark, crest.y - 61);
      // The central shelves leave room for a short hop, a lift ride or a long launch.
      const first = this.path(
        [
          [x, 0],
          [x + 815, 0],
        ],
        'wood',
        'mid',
      );
      first.minSpeed = 0;
      first.prev = approach;
      approach.middle = first;
      this.trail(first, '', 4, 0.17, 0.77);
      this.put('catapult', x + 720, 0, { rail: first, force: 570 + act * 24 });
      const lift = this.platform(x + 890, 65, 292 - act * 22, 34 + 4 * world, id * 0.8);
      lift.landmark = shortcuts[world];
      const shelves = [];
      for (let i = 0; i < 3; i++) {
        const u = x + 1330 + act * 24 + i * (295 + act * 62) - (i === 2 && act > 1 ? 62 : 0);
        const y = [58, 22, 61][i] + 10 * Math.sin(world + i);
        const shelf = this.path(
          [
            [u, y],
            [u + 220 - act * 12, y],
          ],
          'rubber',
          'mid',
        );
        shelves.push(shelf);
      }
      const end = x + length;
      const ramp = this.curve((t) => [end - 620 + 620 * t, 60 * (1 - t) ** 2], 32, 'wood', 'mid');
      if (this.level.task?.sofa && !this.sofa) this.sofa = { lift, landings: new Set([...shelves, ramp]) };
      this.prop(x + 490, 0, 'dishes');
      this.prop(end - 575, 52, 'tv');
      const out = this.flat(735);
      ramp.next = out;
      upper.next = out;
      this.prop(end + 345, 0, 'chair');
      this.prop(end + 605, 0, 'plant');
    }
    bonusRoom() {
      const entry = this.flat(450),
        x = this.x;
      this.mark(x - 345, 'Gold oder sauberer Loop');
      const base = this.flat(1650);
      this.trail(base, '', 6);
      this.prop(x + 505, 0, 'tv');
      this.prop(x + 810, 0, 'dishes');
      this.prop(x + 1280, 0, 'chair');
      const bonus = this.curve(
        (t) => [x + 1650 * t, -224 * Math.sin(Math.PI * t) ** 2],
        96,
        'cable',
        'bonus',
      );
      entry.fork = this.bonus = bonus;
      Object.assign(bonus, { prev: entry, minSpeed: 0, tube: true, locked: true, drive: 1580 });
      this.trail(bonus, 'gold', 15, 0.09, 0.91);
      bonus.next = this.flat(325);
    }
    build(score) {
      for (const entry of score.split(' ')) {
        const [token, action] = entry.split(':');
        const x = this.x,
          type = token[0],
          mat = this.theme.mat;
        const segment = { x, token, type, action };
        this.sections.push(segment);
        if (type === 'H') this.springboard(segment);
        else if (type === 'Y') Z.buildBranch(this, segment);
        else if (type === 'K') this.interchange(Number(token.slice(1)));
        else if (token === 'X') this.bonusRoom();
        else if (token === '!') {
          const rail = this.flat(625);
          this.checks.push(this.put('check', x + 240, 0, { rail, s: 240 }));
          this.trail(rail, '', 3, 0.56, 0.9);
          if (this.level.score.includes('K') && this.mode !== 'endless') this.prop(x + 450, 0);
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
        } else if (type === '|') {
          const table = this.level.id === 1;
          const floor = this.flat(table ? 1850 : 860);
          this.mark(x + 42, 'Rolle halten');
          const strip = this.booster(floor, 465 / floor.len, true);
          strip.gate = this.box(x + 535, -141, table ? 830 : 170, 59, 'gate');
          if (table) {
            this.table = { name: 'tisch', x, y: -605 * 0.84, w: 1850, height: 749 * 0.84 };
            floor.scene = strip.gate.scene = this.table;
          }
        } else if (type === '#') {
          this.flat(860);
          this.mark(x + 40, 'Dash oder Sprung');
          this.box(x + 635, -61, 38, 61, 'light');
        } else if (type === 'P') {
          this.flat(1160);
          this.put('portal', x + 175, 0, { exit: x + 915 });
          this.put('exit', x + 915, 0);
          this.mark(x, 'Katzenklappe');
        } else {
          const [, code, num, lo, hi] = token.match(/^([A-Z])(\d+)([a-zA-Z]?)([a-zA-Z]?)$/);
          const h = Number(num);
          if (code === 'L') {
            const runUp = this.flat(440);
            if (action === 'boost') this.booster(runUp, 0.55);
            else this.put('pad', x + 255, 0, { speed: 1060, rail: runUp });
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
            const low = this.flat(1500, 'carpet');
            this.trail(low, lo, 7, 0.27, 0.74);
            this.trail(upper, hi, 6);
            this.lanes(action, low, upper);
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
              if (code === 'J') this.platform(x + 1041, -34, 108, 43, 0);
              mid.minSpeed = 570;
              fork.middle = mid;
            }
            this.trail(high, hi, 5, code === 'F' ? 0.25 : 0.43, 0.87);
            this.lanes(action, lower, high);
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
            if (action === 'boost') this.booster(r, 0.52);
          }
        }
        if (action === 'stars') this.stars(x, type);
        segment.end = this.x;
      }
    }
  }
  Object.assign(Z, { Course, levels, worlds, training, endless, property, shortcuts });
})();

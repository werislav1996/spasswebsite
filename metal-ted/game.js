/* METAL TED — Operation Nassfutter
 * SUCHANKER: METAL_SPIELLOGIK / TED_BEWEGUNG / GEGNER_ROLLEN / BOSS_MUSTER
 * World coordinates use positive x to the right. Camera transforms are shared with mouse aim.
 */
(function (root) {
  'use strict';
  const GROUND = 420,
    GRAVITY = 1450,
    TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const finite = (v, f = 0) => (Number.isFinite(v) ? v : f);
  const lerp = (a, b, t) => a + (b - a) * t;
  const WORLD = root.METAL_WORLD || (typeof module !== 'undefined' && module.exports ? require('./world.js') : null);
  const M = Object.entries(WORLD.definitions).map(([id, d], index) => ({
    ...d,
    id,
    index,
    sections: d.sections.map((s) => s[1]),
  }));
  const VEHICLES = {
    tank: {
      name: 'Futterpanzer',
      hp: 9,
      speed: 240,
      accel: 5,
      jump: 425,
      gun: 'rocket',
      special: 'Panzerung',
      engine: 32,
    },
    jeep: { name: 'Geländewagen', hp: 6, speed: 370, accel: 9, jump: 535, gun: 'mg', special: 'Turbo', engine: 68 },
    forklift: {
      name: 'Gabelstapler',
      hp: 7,
      speed: 269,
      accel: 7,
      jump: 395,
      gun: 'shotgun',
      special: 'Gabelstoß',
      engine: 49,
    },
    walker: {
      name: 'Laufroboter',
      hp: 8,
      speed: 264,
      accel: 12,
      jump: 670,
      gun: 'plasma',
      special: 'Stampfer',
      engine: 26,
    },
    boat: {
      name: 'Schnellboot',
      hp: 7,
      speed: 406,
      accel: 4,
      jump: 486,
      gun: 'mini',
      special: 'Torpedofächer',
      engine: 85,
    },
  };
  const POWER = {
    helper: 'Begleitdrohne',
    magnet: 'Magnet',
    triple: 'Dreifachschuss',
    slow: 'Zeitlupe',
    grenades: 'Granaten XL',
    explosive: 'Sprengmunition',
    repair: 'Reparatur',
    berserk: 'Berserker',
  };
  root.METAL_POWER = POWER;
  root.METAL_VEHICLES = VEHICLES;
  const TIMED_EFFECTS = [
    ...Object.keys(POWER).filter((k) => k !== 'grenades'),
    'grenadesXL',
    'landed',
    'startle',
    'switching',
    'proud',
    'boarding',
    'reload',
  ];
  const QUIPS = {
    burgerhof: [
      'Ich wollte nur Futter.',
      'Martin, mach den Grill aus!',
      'Eine Maus im Brötchen, bitte.',
      'Der Lieferservice war schon mal besser.',
      'Wer hat die Gurke bestellt?',
    ],
    abriss: [
      'Diana, beruhig dich!',
      'Mein Kratzbaum hatte auch mal vier Etagen.',
      'Helmpflicht für alle neun Leben?',
      'Ich bin das Abrisskätzchen.',
      'Dieses Haus fällt mit der Tür ins Haus.',
    ],
    chefetage: [
      'Lara, das kommt alles auf die Rechnung.',
      'Ich rieche eine feindliche Übernahme.',
      'Die Nachtschicht schnurrt.',
      'Bitte nicht am Fell scannen.',
      'Hier fehlt eine Qualitätskatze.',
    ],
    express: [
      'Mein Ticket hat Kratzspuren.',
      'Nächster Halt: Fressnapf.',
      'Der Speisewagen ist bewaffnet.',
      'Schaffner, die Dose fährt schwarz!',
      'Vier Pfoten, kein Sitzplatz.',
    ],
    frost: [
      'Meine Schnurrhaare klirren.',
      'So frisch muss der Fisch nicht sein.',
      'Auftauen vor dem Servieren!',
      'Meine Nase klebt am Lauf.',
      'Schnee ist Wasser in Verkleidung.',
    ],
    hafen: [
      'Wer hat das Wasser so tief gemacht?',
      'Kapitän auf der Matte!',
      'Ich werde doch noch seekrank.',
      'Frischer Fisch an Steuerbord!',
      'Ich kann schwimmen. Theoretisch.',
    ],
    finale: [
      'Es riecht nach Endgegner.',
      'Ich nehm den ganzen Vorrat.',
      'Die letzte Dose gehört mir.',
      'Kein Napf bleibt zurück.',
      'Der Dosenöffner ist geladen.',
    ],
    low: [
      'Ich habe neun Leben. Hoffentlich.',
      'Jetzt aber ganz vorsichtig.',
      'Mein Fell hat ein Loch.',
      'Nur noch ein Herz und kein Frühstück.',
      'Das war ein Warnkratzer.',
    ],
    ride: [
      'Oh, ein Fahrzeug. Meins.',
      'Wo ist hier die Hupe?',
      'Das passt durch jede Katzenklappe.',
      'Wer braucht schon einen Führerschein?',
      'Anschnallen, Schnurrhaare!',
    ],
    secret: [
      'Das hab ich gerochen!',
      'Die Rechnung geht an Martin.',
      'Das war bestimmt für mich.',
      'Mein kleines Dosenversteck.',
      'Das bleibt unter uns Katzen.',
    ],
    weapon: [
      'Das war noch die Warnung.',
      'Eine völlig angemessene Reaktion.',
      'Das schnurrt ja fast wie ich!',
      'Die nehm ich mit ins Körbchen.',
      'Jetzt wird scharf gefüttert.',
    ],
    rescue: [
      'Noch ein hungriges Maul.',
      'Willkommen im Rudel!',
      'Lauf, bevor sie dich baden.',
      'Die Tür war sowieso offen.',
      'Eine Katze kommt selten allein.',
    ],
    idle: [
      'Hat jemand eine Dose gesehen?',
      'Ich bin offiziell unterfüttert.',
      'Darf ich jetzt schlafen?',
      'Die Pfote muss glänzen.',
      'Mir knurrt schon der ganze Kater.',
    ],
    win: [
      'Eine Runde Schnurren für alle.',
      'Und wo bleibt mein Trinkgeld?',
      'Das war vor dem Frühstück.',
      'Ab ins Körbchen. Gleich.',
      'Ein Sieg mit ordentlich Soße.',
    ],
  };
  const EXTRA_WEAPONS = {
    arc: ['Kettenblitz', 'B', '#86ffff', 48, 0.32, 28, 980, 0.47, 6],
    acid: ['Säurewerfer', 'Ä', '#c7ff58', 64, 0.23, 19, 590, 0.65, 9],
    plasma: ['Prallplasma', 'O', '#ef9dff', 58, 0.28, 26, 750, 1.45, 8],
    charge: ['Ladekanone', 'C', '#ffdc67', 22, 0.36, 36, 1030, 0.97, 10],
    ice: ['Eiskanone', 'E', '#92ddff', 75, 0.18, 15, 724, 0.73, 7],
    mini: ['Mini-Raketen', 'M', '#ff926f', 54, 0.19, 22, 665, 1.05, 6, 48],
    food: ['Nassfutterkanone', 'N', '#ffb2a0', 24, 0.47, 62, 670, 0.86, 13, 104],
  };

  const W = {
    pistol: {
      id: 'pistol',
      name: 'Dienstpistole',
      letter: 'P',
      color: '#e9e0bc',
      ammo: 0,
      rate: 0.24,
      damage: 10,
      speed: 900,
      life: 0.95,
      r: 3,
    },
    mg: {
      id: 'mg',
      name: 'Kaffee-MG',
      letter: 'H',
      color: '#f7c84e',
      ammo: 160,
      rate: 0.085,
      damage: 6,
      speed: 1050,
      life: 0.85,
      r: 3,
    },
    shotgun: {
      id: 'shotgun',
      name: 'Pommes-Schrotflinte',
      letter: 'S',
      color: '#e99a4b',
      ammo: 32,
      rate: 0.52,
      damage: 5.5,
      speed: 780,
      life: 0.32,
      r: 4,
      pellets: 6,
      pump: { start: 0.18, end: 0.54 }, // fractions of the actual firing cycle, shared by motion and sound
    },
    rocket: {
      id: 'rocket',
      name: 'Thunfisch-Raketen',
      letter: 'R',
      color: '#ee7654',
      ammo: 16,
      rate: 0.76,
      damage: 68,
      speed: 520,
      life: 1.65,
      r: 9,
      explosive: 90,
    },
    flame: {
      id: 'flame',
      name: 'Chili-Flammenwerfer',
      letter: 'F',
      color: '#ff8443',
      ammo: 180,
      rate: 0.09,
      damage: 7,
      speed: 480,
      life: 0.36,
      r: 15,
      pierce: 2,
    },
    paper: {
      id: 'paper',
      name: 'Aktenvernichter',
      letter: 'L',
      color: '#79ded4',
      ammo: 80,
      rate: 0.22,
      damage: 17,
      speed: 980,
      life: 0.8,
      r: 7,
      pierce: 3,
    },
  };
  const ROLES = {
    gunner: { family: 'martin', hp: 58, speed: 65, range: 270, aim: 0.72, attack: 0.42, recover: 1.45 },
    shield: { family: 'martin', hp: 84, speed: 52, range: 100, aim: 0.65, attack: 0.3, recover: 1.35 },
    lobber: { family: 'martin', hp: 51, speed: 40, range: 330, aim: 0.9, attack: 0.15, recover: 2.1 },
    runner: { family: 'diana', hp: 47, speed: 95, range: 320, aim: 0.8, attack: 0.72, recover: 1.65 },
    jetpack: { family: 'diana', hp: 54, speed: 58, range: 315, aim: 0.8, attack: 0.42, recover: 1.65 },
    bomber: { family: 'diana', hp: 55, speed: 55, range: 300, aim: 0.95, attack: 0.2, recover: 1.9 },
    officer: { family: 'lara', hp: 61, speed: 55, range: 335, aim: 0.95, attack: 0.64, recover: 1.65 },
    drone: { family: 'lara', hp: 59, speed: 40, range: 345, aim: 1.1, attack: 0.2, recover: 2.5 },
    stamper: { family: 'lara', hp: 68, speed: 37, range: 340, aim: 1.05, attack: 0.15, recover: 2.3 },
  };
  for (const [id, [name, letter, color, ammo, rate, damage, speed, life, r, explosive]] of Object.entries(
    EXTRA_WEAPONS
  ))
    W[id] = { id, name, letter, color, ammo, rate, damage, speed, life, r, explosive };
  // Parameters are shared by simulation, equipment renderer and synthesized calls.
  for (const [role, family, hp, speed, range, aim, attack, recover, tone] of [
    ['sniper', 'lara', 42, 42, 570, 1.45, 0.16, 2.6, 980],
    ['heavy', 'martin', 97, 33, 385, 1.1, 1.1, 2.8, 86],
    ['medic', 'diana', 46, 87, 357, 0.8, 0.55, 2, 660],
    ['mechanic', 'martin', 56, 77, 340, 0.7, 0.45, 2.3, 280],
    ['flamer', 'martin', 70, 77, 161, 0.72, 0.8, 1.5, 105],
    ['rocketeer', 'diana', 69, 49, 446, 1.2, 0.24, 2.3, 134],
    ['brawler', 'diana', 55, 127, 203, 0.46, 0.53, 1.6, 176],
    ['para', 'diana', 46, 94, 247, 0.58, 0.52, 1.4, 456],
    ['disguise', 'martin', 40, 100, 168, 0.48, 0.55, 1.5, 320],
    ['turret', 'lara', 88, 0, 455, 0.95, 0.64, 1.9, 235],
    ['spider', 'lara', 55, 88, 300, 0.76, 0.44, 1.65, 730],
    ['generator', 'lara', 60, 51, 320, 1.05, 0.22, 2.6, 507],
    ['biker', 'martin', 78, 180, 373, 0.69, 0.86, 1.6, 67],
    ['exo', 'diana', 122, 45, 209, 0.98, 0.4, 2.1, 117],
    ['commander', 'lara', 83, 52, 380, 0.83, 0.8, 2.1, 385],
  ])
    ROLES[role] = { family, hp, speed, range, aim, attack, recover, tone };
  const FAMILIES = Object.groupBy
    ? Object.groupBy(Object.keys(ROLES), (r) => ROLES[r].family)
    : Object.keys(ROLES).reduce((a, r) => {
        (a[ROLES[r].family] ??= []).push(r);
        return a;
      }, {});
  root.METAL_FAMILIES = FAMILIES;
  const patterns = {
    gunner: ['burst', 'low'],
    shield: ['bash', 'toss'],
    lobber: ['fries', 'double'],
    runner: ['dash', 'pounce'],
    jetpack: ['burst', 'dive'],
    bomber: ['roller', 'lob'],
    officer: ['paper', 'fan'],
    drone: ['drone', 'cross'],
    stamper: ['stamp', 'doubleStamp'],
    sniper: ['snipe'],
    heavy: ['barrage'],
    medic: ['heal'],
    mechanic: ['repair'],
    flamer: ['fire'],
    rocketeer: ['rocket'],
    brawler: ['pounce'],
    para: ['fan', 'lob'],
    disguise: ['dash', 'burst'],
    turret: ['burst', 'barrage'],
    spider: ['cross', 'dive'],
    generator: ['field'],
    biker: ['ride'],
    exo: ['stomp', 'rocket'],
    commander: ['order', 'paper'],
  };
  const retreats = {
    gunner: 'cover',
    shield: 'guard',
    lobber: 'flee',
    runner: 'rush',
    jetpack: 'rise',
    bomber: 'jump',
    officer: 'order',
    drone: 'strafe',
    stamper: 'brace',
  };

  const BOSSES = {
    forkKing: [
      365,
      [
        ['ram', 'pallet', 'fork'],
        ['fork', 'ram'],
      ],
      ['Motor', 'Gabel'],
    ],
    digger: [
      434,
      [
        ['scoop', 'rubble'],
        ['rubble', 'scoop', 'slam'],
      ],
      ['Hydraulik', 'Schaufel'],
    ],
    press3000: [
      470,
      [
        ['production', 'grip'],
        ['stamp', 'production'],
      ],
      ['Steuerung', 'Greifer'],
    ],
    railgun: [
      415,
      [
        ['mg', 'broadside'],
        ['screw', 'mg'],
      ],
      ['Lafette', 'Kessel'],
    ],
    blower: [
      470,
      [
        ['ram', 'avalanche'],
        ['beam', 'ram'],
      ],
      ['Fräse', 'Antrieb'],
    ],
    patrol: [
      462,
      [
        ['broadside', 'mg'],
        ['ram', 'screw'],
      ],
      ['Bugkanone', 'Radar'],
    ],
    squad: [411, [['order']], []],
    martin: [
      925,
      [
        ['mg', 'ketchup'],
        ['ram', 'press', 'mg'],
        ['fork', 'ketchup', 'leap'],
      ],
      ['Kette', 'Kanone'],
    ],
    diana: [
      1010,
      [
        ['slam', 'screw'],
        ['arms', 'crumble', 'scoop'],
        ['leap', 'arms', 'slam'],
      ],
      ['Hydraulik', 'Panzerung'],
    ],
    lara: [
      1080,
      [
        ['droneWing', 'paper'],
        ['stamp', 'summon', 'grip'],
        ['production', 'droneWing', 'paper'],
      ],
      ['Schild I', 'Schild II'],
    ],
    engine: [
      1140,
      [
        ['mg', 'broadside'],
        ['grip', 'ram'],
        ['grip', 'screw', 'ram'],
      ],
      ['Puffer', 'Kamin', 'Kessel'],
    ],
    titan: [
      1190,
      [
        ['avalanche', 'ram'],
        ['beam', 'screw'],
        ['beam', 'avalanche', 'slam'],
      ],
      ['Kühler', 'Kompressor', 'Tank'],
    ],
    frigate: [
      1250,
      [
        ['broadside', 'mg'],
        ['droneWing', 'broadside'],
        ['crumble', 'mg', 'grip'],
      ],
      ['Bugkanone', 'Radar', 'Brücke', 'Heck'],
    ],
    napf: [
      1540,
      [
        ['mg', 'screw'],
        ['arms', 'grip'],
        ['crumble', 'production', 'leap'],
        ['core', 'broadside', 'arms', 'core'],
      ],
      ['Brustplatte', 'Greifer', 'Schulter', 'Reaktor'],
    ],
  };
  root.METAL_BOSSES = BOSSES;

  // The rail, rungs and planted paw use one world-space grid. The leading
  // paw reaches 56 units above the feet, then holds until the next grip.
  const LADDER = {
    rail: 17,
    first: -9,
    pitch: 16,
    phase(l, y) {
      return (y - 56 - l.top - this.first) / this.pitch;
    },
    rung(l, y) {
      return Math.max(0, Math.ceil(this.phase(l, y)));
    },
  };
  root.METAL_LADDER = LADDER;

  // Shared with rendering: weapon geometry, its flash, and the physical shot
  // all use the same pivot and direction, including upright and diagonal aim.
  const MUZZLE = {
    foot: { pivotX: -6, standY: -39, crouchY: -23, pistol: 35, other: 44 },
    tank: { pivotX: 15, pivotY: -64, length: 60 },
    pivot(p) {
      const dir = p.facing === -1 ? -1 : 1,
        drive = p.moveFacing === -1 ? -1 : p.moveFacing === 1 ? 1 : dir;
      return p.vehicle ? { x: p.x + drive * 15, y: p.y - 64 } : { x: p.x - dir * 6, y: p.y - (p.crouch ? 23 : 39) };
    },
    position(p, weapon = p.weapon) {
      const pivot = this.pivot(p),
        dir = p.facing === -1 ? -1 : 1,
        ax = finite(p.aim?.x, dir),
        ay = finite(p.aim?.y),
        norm = Math.hypot(ax, ay) || 1;
      const dx = ax / norm,
        dy = ay / norm,
        length = p.vehicle ? 60 : weapon === 'pistol' ? 35 : 44;
      return { x: pivot.x + dx * length, y: pivot.y + dy * length, pivotX: pivot.x, pivotY: pivot.y, dx, dy, length };
    },
  };
  // SUCHANKER: GETEILTE_WELTKOLLISION — only authored action-plane geometry
  // blocks a shot; façades and their decorative depth never create hitboxes.
  function rectContact(x0, y0, x1, y1, r, b) {
    const dx = x1 - x0,
      dy = y1 - y0;
    let near = -Infinity,
      far = Infinity,
      nx = 0,
      ny = 0;
    for (const [p, d, min, max, ax, ay] of [
      [x0, dx, b.x - r, b.x + b.w + r, 1, 0],
      [y0, dy, b.y - r, b.y + b.h + r, 0, 1],
    ]) {
      if (Math.abs(d) < 1e-9) {
        if (p < min - 1e-7 || p > max + 1e-7) return null;
        continue;
      }
      let a = (min - p) / d,
        z = (max - p) / d,
        sign = -1;
      if (a > z) {
        const t = a;
        a = z;
        z = t;
        sign = 1;
      }
      if (a > near) {
        near = a;
        nx = ax * sign;
        ny = ay * sign;
      }
      far = Math.min(far, z);
      if (near > far + 1e-8) return null;
    }
    if (far < 0 || near > 1 || !Number.isFinite(near)) return null;
    if (near < -1e-7) {
      // A muzzle may touch the expanded edge of a low barrier. Tangential or
      // outward motion does not get stuck; a true interior start is blocked.
      const edges = [
        [x0 - (b.x - r), -1, 0],
        [b.x + b.w + r - x0, 1, 0],
        [y0 - (b.y - r), 0, -1],
        [b.y + b.h + r - y0, 0, 1],
      ].sort((a, z) => a[0] - z[0]);
      nx = edges[0][1];
      ny = edges[0][2];
      if (edges[0][0] < 1e-6 && dx * nx + dy * ny >= -1e-8) return null;
    }
    return { t: Math.max(0, near), nx, ny, shape: b, material: b.material || 'metal' };
  }
  function slopeContact(x0, y0, x1, y1, r, s, includeEnd) {
    const sx = s.x2 - s.x1,
      sy = s.y2 - s.y1,
      len = Math.hypot(sx, sy);
    if (len < 1) return null;
    let nx = sy / len,
      ny = -sx / len;
    const d0 = (x0 - s.x1) * nx + (y0 - s.y1) * ny,
      d1 = (x1 - s.x1) * nx + (y1 - s.y1) * ny;
    let t;
    // Include a bullet touching the slope exactly at t=1, as for rectangles.
    // Grenade steps retain their original strict crossing and rebound timing.
    if (d0 >= r - 1e-7 && (includeEnd ? d1 <= r : d1 < r) && d1 < d0) t = (d0 - r) / (d0 - d1);
    else if (d0 <= -r + 1e-7 && (includeEnd ? d1 >= -r : d1 > -r) && d1 > d0) {
      t = (-r - d0) / (d1 - d0);
      nx = -nx;
      ny = -ny;
    } else return null;
    t = clamp(t, 0, 1);
    const x = lerp(x0, x1, t),
      y = lerp(y0, y1, t),
      along = ((x - s.x1) * sx + (y - s.y1) * sy) / len;
    return along >= -r && along <= len + r ? { t, nx, ny, shape: s, material: s.material || 'metal' } : null;
  }
  function terrainContact(game, x0, y0, x1, y1, r = 0, kind = 'shot', ground = false) {
    const flag = kind === 'grenade' ? 'blockGrenades' : 'blockShots';
    let best = null;
    const add = (hit) => {
      if (hit && (!best || hit.t < best.t || (kind === 'shot' && hit.t === best.t && hit.shape.id < best.shape.id)))
        best = hit;
    };
    if (game) {
      const low = Math.min(x0, x1) - r,
        high = Math.max(x0, x1) + r;
      for (const s of [...(game.solids || []), ...(game.platforms || [])])
        if (!s.gone && s[flag] === true && s.x <= high && s.x + s.w >= low) add(rectContact(x0, y0, x1, y1, r, s));
      for (const s of game.ramps || [])
        if (!s.gone && s[flag] === true && s.x1 <= high && s.x2 >= low)
          add(slopeContact(x0, y0, x1, y1, r, s, kind === 'shot'));
    }
    const cellar = game?.world?.tunnel,
      below = cellar && y0 > GROUND + 1 && x0 >= cellar.entry - 80 && x0 <= cellar.exit + 80;
    const floor = below ? cellar.floor : GROUND;
    if (below && y1 - r <= GROUND && y1 < y0)
      add({ t: clamp((GROUND + r - y0) / (y1 - y0), 0, 1), nx: 0, ny: 1, shape: { id: 'ceiling' }, material: 'metal' });
    if (
      (ground || (cellar && x0 >= cellar.entry && x0 <= cellar.exit)) &&
      !game?._gap?.(x1) &&
      y1 + r >= floor &&
      y1 > y0
    )
      add({
        t: clamp((floor - r - y0) / (y1 - y0), 0, 1),
        nx: 0,
        ny: -1,
        shape: { id: 'ground' },
        material: 'concrete',
      });
    if (best) {
      best.x = lerp(x0, x1, best.t);
      best.y = lerp(y0, y1, best.t);
    }
    return best;
  }
  function slopeY(s, x) {
    return lerp(s.y1, s.y2, clamp((x - s.x1) / (s.x2 - s.x1), 0, 1));
  }
  // SUCHANKER: GRANATEN_WURFBAHN — simulation and preview share every bounce.
  const GRENADE = {
    launch(p) {
      return {
        x: p.x + p.facing * 33,
        y: p.y - 44,
        vx: p.facing * (p.vehicle ? 440 : 365) + p.vx * 0.25,
        vy: -480,
        r: 9,
        kind: 'grenade',
        team: 'player',
        life: 1.3,
        gravity: 1050,
        damage: 110,
        explosive: 120,
        bounces: 0,
      };
    },
    step(q, dt, game) {
      dt = Math.min(dt, Math.max(0, q.life));
      q.life = Math.max(0, q.life - dt);
      if (q.life < 1e-7) q.life = 0;
      q.vy += q.gravity * dt;
      q.bounceHit = null;
      const x = q.x + q.vx * dt,
        y = q.y + q.vy * dt,
        hit = terrainContact(game, q.x, q.y, x, y, q.r, 'grenade', true);
      if (!hit) {
        q.x = x;
        q.y = y;
        return;
      }
      const normal = q.vx * hit.nx + q.vy * hit.ny,
        tangentX = q.vx - normal * hit.nx,
        tangentY = q.vy - normal * hit.ny;
      q.x = hit.x + hit.nx * 0.001;
      q.y = hit.y + hit.ny * 0.001;
      q.vx = tangentX * 0.72 - normal * hit.nx * 0.42;
      q.vy = tangentY * 0.72 - normal * hit.ny * 0.42;
      q.bounces++;
      if (q.bounces > 2 && hit.ny < -0.5) q.vy = 0;
      q.bounceHit = { ...hit, speed: Math.abs(normal) };
    },
    trajectory(p, game) {
      const q = this.launch(p),
        points = [{ x: q.x, y: q.y, t: 0 }];
      let t = 0,
        n = 0;
      while (q.life > 1e-7) {
        const dt = Math.min(1 / 120, q.life);
        this.step(q, dt, game);
        t += dt;
        if (++n % 8 === 0 || q.life <= 1e-7) points.push({ x: q.x, y: q.y, t });
      }
      return points;
    },
  };
  function rng(seed) {
    let s = seed >>> 0;
    const next = () => {
      s += 0x6d2b79f5;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    next.state = () => s >>> 0;
    return next;
  }
  function body(a, shrink = 0) {
    const h = a.crouch ? Math.min(a.h, 37) : a.h;
    return { x: a.x - a.w / 2 + shrink, y: a.y - h + shrink, w: a.w - 2 * shrink, h: h - 2 * shrink };
  }
  function bossArmor(b) {
    return { x: b.x - b.w / 2 + 10, y: b.y - b.h * 0.7, w: b.w - 20, h: b.h * 0.7 };
  }
  function shootable(prop) {
    return !prop.destroyed && !(prop.open > 0.8);
  }
  function propMaterial(prop) {
    return prop.type === 'crate' ? 'wood' : prop.type === 'window' ? 'glass' : prop.material || 'metal';
  }
  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  // Swept ray/expanded AABB prevents a fast bullet tunnelling through a small target.
  function sweep(x0, y0, x1, y1, r, b) {
    const x = b.x - r,
      y = b.y - r,
      w = b.w + r * 2,
      h = b.h + r * 2,
      dx = x1 - x0,
      dy = y1 - y0;
    let near = 0,
      far = 1;
    for (const axis of [
      [x0, dx, x, x + w],
      [y0, dy, y, y + h],
    ]) {
      if (Math.abs(axis[1]) < 1e-8) {
        if (axis[0] < axis[2] || axis[0] > axis[3]) return false;
      } else {
        let a = (axis[2] - axis[0]) / axis[1],
          z = (axis[3] - axis[0]) / axis[1];
        if (a > z) {
          const q = a;
          a = z;
          z = q;
        }
        near = Math.max(near, a);
        far = Math.min(far, z);
        if (near > far) return false;
      }
    }
    return far >= 0 && near <= 1;
  }

  class MetalGame {
    constructor(options = {}) {
      this.onEvent = typeof options.onEvent === 'function' ? options.onEvent : () => {};
      this.viewWidth = 960;
      this._serial = 0;
      this.reset();
    }
    _emit(type, data = {}) {
      const e = { type, time: this.time, ...data };
      this.lastEvent = e;
      try {
        this.onEvent(e);
      } catch (err) {
        this.lastCallbackError = String((err && err.message) || err);
      }
    }
    _id(prefix = 'o') {
      return prefix + ++this._serial;
    }
    reset(missionId = 'burgerhof', seed) {
      this.mission = M.find((m) => m.id === missionId) || M[0];
      this.seed = Number.isFinite(seed) ? seed >>> 0 : 1337 + this.mission.index * 971;
      this._rand = rng(this.seed);
      this._serial = 0;
      this.state = 'ready';
      this.paused = false;
      this.time = 0;
      this.score = 0;
      this.kills = 0;
      this.rescued = 0;
      this.rescueChain = 0;
      this.shots = 0;
      this.hits = 0;
      this.damageTaken = 0;
      this.groundY = GROUND;
      this.cameraX = 0;
      this.progress = 0;
      this.section = this.mission.sections[0];
      this.objective = 'Nassfutter erreichen';
      this.assist = true;
      this.result = null;
      this.checkpoint = false;
      this._checkpointData = null;
      this.nearVehicle = false;
      this.nearWeapon = null;
      this._invalidAt = {};
      this._input = {};
      this._prevInput = {};
      this._pendingActions = null;
      this._jumpBuffer = 0;
      this._coyote = 0.1;
      this._gunCooldown = 0;
      this._grenadeCooldown = 0;
      this._activeGate = null;
      this.gate = null;
      this._novaTimer = 0;
      this.projectiles = [];
      this.enemies = [];
      this.arrivals = [];
      this.pickups = [];
      this.props = [];
      this.platforms = [];
      this.ramps = [];
      this.solids = [];
      this.hazards = [];
      this.boss = null;
      this.world = null;
      this.zone = null;
      this.route = null;
      this.player = {
        id: 'ted',
        x: 105,
        y: GROUND,
        vx: 0,
        vy: 0,
        w: 54,
        h: 69,
        facing: 1,
        moveFacing: 1,
        requestedAim: { x: 1, y: 0 },
        aim: { x: 1, y: 0 },
        aimSource: 'retained',
        assistTargetId: null,
        assistOffset: 0,
        hp: 5,
        maxHp: 5,
        invulnerable: 0,
        weapon: 'pistol',
        ammo: 0,
        grenades: 5,
        nova: 0.42,
        overdrive: 0,
        shield: false,
        grounded: true,
        climbing: false,
        ladder: null,
        supportId: 'ground',
        routeId: null,
        crouch: false,
        anim: 'idle',
        animTime: 0,
        fireFlash: 0,
        shotTime: 99,
        lastShotWeapon: 'pistol',
        shotSerial: 0,
        throwTime: 0,
        hurtTime: 0,
        vehicle: null,
      };
      this._buildMission();
      return this;
    }
    start(options = {}) {
      if (typeof options === 'string') options = { missionId: options };
      this.reset(options.missionId || this.mission.id, options.seed);
      this.assist = options.assist !== false;
      this.state = 'playing';
      this.rush = !!options.rush;
      this.player.skin = options.skin || 0;
      this._emit('start', { missionId: this.mission.id, x: this.player.x, y: this.player.y });
      this.quipAt = 2.7;
      if (this.rush) {
        const gun = ['shotgun', 'plasma', 'mini', 'rocket', 'flame', 'arc', 'food'][this.mission.index];
        this.player.weapon = gun;
        this.player.ammo = W[gun].ammo;
        this.player.x = this.world.end - 900;
        this.cameraX = this.world.end - 960;
        this._beginBoss();
      }
      return this;
    }
    setViewport(width) {
      this.baseWidth = clamp(finite(width, 960), 600, 1280);
      this.viewWidth = this.baseWidth / this.zoom;
      this.cameraX = clamp(this.cameraX, 0, Math.max(0, this.mission.length - this.viewWidth));
    }
    pause(value = true) {
      this.paused = !!value;
      this._prevInput = {};
      this._pendingActions = null;
      this._jumpBuffer = 0;
      return this.paused;
    }
    // CHECKPOINTS: one structured clone preserves shared platform, encounter and vehicle references.
    _saveCheckpoint(key) {
      if (this.saved.includes(key) || this.state === 'defeat') return;
      this.saved.push(key);
      this.checkpoint = true;
      const data = {};
      for (const [k, v] of Object.entries(this))
        if (
          ![
            'onEvent',
            '_rand',
            '_checkpointData',
            'lastEvent',
            'mission',
            '_pendingActions',
            '_input',
            '_prevInput',
          ].includes(k)
        )
          data[k] = v;
      this._checkpointData = { data: structuredClone(data), random: this._rand.state() };
      this._emit('checkpoint', { x: this.player.x, y: this.player.y, key });
    }
    retryCheckpoint() {
      if (!this._checkpointData)
        return this.start({
          missionId: this.mission.id,
          assist: this.assist,
          seed: this.seed,
          rush: this.rush,
          skin: this.player.skin,
        });
      const { data, random } = this._checkpointData,
        view = this.baseWidth,
        assist = this.assist;
      const lostLife = this.state === 'defeat';
      Object.assign(this, structuredClone(data));
      // Crew stay free, but only an unbroken rescue run counts towards rank.
      if (lostLife) this.rescueChain = 0;
      this.assist = assist;
      this._rand = rng(random);
      this._input = {};
      this._prevInput = {};
      this._pendingActions = null;
      this.paused = false;
      this.player.invulnerable = Math.max(this.player.invulnerable, 1.5);
      this.setViewport(view);
      this._emit('restore', { x: this.player.x, y: this.player.y });
      return this;
    }
    _buildMission() {
      const m = this.mission,
        w = (this.world = WORLD.build(m.id));
      this.platforms = w.platforms;
      this.ramps = w.ramps;
      this.solids = w.solids;
      this.props = w.props;
      this.zone = w.sections[0];
      this.encounters = [
        ...m.scenes,
        { x: w.end - 940, type: 'boss', objective: m.bossName, groups: [], camera: 'arena', finish: 'boss' },
      ].map((s, index) => ({
        ...s,
        index,
        elapsed: 0,
        started: false,
        done: false,
        groupIndex: 0,
        spawned: 0,
        groups: s.groups.map((a) => ({ ...a })),
      }));
      this.waitingGuards = [];
      this.saved = [];
      this.flags = { belt: 1, heated: [], routes: [], secrets: [], alarm: false, challenge: false };
      this.opening =
        m.id === 'burgerhof' || m.rooftop
          ? { upper: w.routes.find((r) => r.access === 'ladder'), crossing: null, completed: null, rooftop: false }
          : null;
      this.stats = { items: 0, minis: 0, vehicles: 0, maxCombo: 0, bonus: 0 };
      this.cameraY = 0;
      this.zoom = 1;
      this.baseWidth = this.baseWidth || this.viewWidth;
      this.viewWidth = this.baseWidth;
      this.cue = null;
      this.combo = 0;
      this.comboUntil = 0;
      this.lastLine = null;
      this.speechAt = 0;
      this.said = {};
      this.speechPriority = 0;
      this.hitStop = 0;
      this.escape = null;
      this.rush = false;
      this.nearSwitch = null;
      this.fx = [];
      const [type, x, endX] = m.vehicle,
        cfg = VEHICLES[type];
      this.vehicle = { id: type, type, x, y: GROUND, w: 146, h: 90, available: true, hp: cfg.hp, maxHp: cfg.hp, endX };
      for (const d of w.doors)
        this.arrivals.push({
          ...d,
          kind: 'door',
          targetX: d.x,
          state: 'idle',
          timer: 0,
          progress: 0,
          open: 0,
          wheelPhase: 0,
          persistent: true,
          enemyIds: [],
        });
      for (const a of w.guards) {
        const e = this._spawnEnemy(a.role, a.x, {
          preplaced: true,
          patrol: true,
          waveRequired: false,
          routeId: a.routeId,
        });
        e.y = e.baseY = a.y;
        e.patrolMin = a.min;
        e.patrolMax = a.max;
      }
      for (const q of w.pickups) this._addPickup(q.type, q.x, q.y, q);
    }
    _say(key, priority = 1) {
      if (this.time < this.speechAt && priority <= this.speechPriority) return;
      const lines = QUIPS[key];
      if (!lines) return;
      const pool = (this.said[key] ??= []);
      if (!pool.length) pool.push(...lines);
      const index = Math.floor(this._rand() * pool.length),
        line = pool.splice(index, 1)[0];
      if (this.lastLine === line && pool.length) {
        pool.push(line);
        return;
      }
      this.lastLine = line;
      this.speechAt = this.time + 8;
      this.speechPriority = priority;
      this._emit('quip', { line });
    }
    _bonus(amount, x, y, label) {
      this.score += amount;
      this.stats.bonus++;
      this._emit('bonus', { x, y, label: label + ' +' + amount });
    }
    _surface(x) {
      return this.world.surfaces.find((s) => x >= s.from && x <= s.to)?.kind;
    }
    _gap(x) {
      return this.world.gaps.find((g) => x > g.from && x < g.to);
    }
    // Shots keep the actual attempt, even across a shared checkpoint clone.
    // A rocket fired below, by a helper or on a previous ascent cannot count.
    _roofOrigin() {
      return this.mission.rooftop ? this.opening.crossing : null;
    }
    _markRoute(id) {
      if (this.flags.routes.includes(id)) return;
      this.flags.routes.push(id);
      this._bonus(150, this.player.x, this.player.y - 60, 'UMWEG');
      if (id === 'path-5360' || id === 'path-1560') this.flags.challenge = true;
    }
    _trackOpening(previousX, ladder) {
      const o = this.opening,
        r = o.upper,
        p = this.player;
      if (this.mission.id === 'burgerhof' && !p.underground && p.y === GROUND) {
        if (Math.abs(p.x - r.from) < 170) o.lightAt ??= this.time;
        if (Math.abs(p.x - this.world.tunnel.entry) < 90) o.grateAt ??= this.time;
      }
      if (ladder?.routeId === r.id && p.grounded && p.routeId === r.id)
        o.crossing = { defended: false };
      if (!o.crossing) return;
      // routeId survives a jump. Dropping through the deck also keeps it until landing.
      if (p.routeId !== r.id || p.y > r.y || p.x < r.from) {
        o.crossing = null;
        return;
      }
      if (previousX < r.to && p.x >= r.to) {
        o.completed ||= r.id;
        this._markRoute(r.id);
        if (this.mission.rooftop && o.crossing.defended && !o.rooftop) {
          o.rooftop = true;
          const { label, bonus } = this.mission.rooftop;
          this._bonus(bonus, p.x, p.y - 60, label.toUpperCase());
          this._emit('notice', { label: '✓ ' + label });
        }
        o.crossing = null;
      }
    }
    _movingWorld(dt) {
      const p = this.player,
        w = this.world;
      for (const s of this.platforms) {
        if (s.gone) continue;
        const ox = s.x,
          oy = s.y,
          t = this.time + s.startX * 0.002;
        if (s.type === 'car') s.y = s.startY + Math.sin(t * 1.35) * 40;
        if (s.type === 'lift') s.y = s.startY + (389 - s.startY) * (0.5 + 0.5 * Math.cos(t * 1.55));
        if (s.type === 'swing' || s.type === 'crane')
          s.x = s.startX + Math.sin(t * 1.4) * (s.type === 'crane' ? 52 : 87);
        if (s.type === 'float') s.y = s.startY + Math.sin(t * 2.3) * 14;
        if (s.type === 'ice' && p.supportId === s.id) s.fallAt ??= this.time + 1;
        if (s.fallAt && this.time > s.fallAt) {
          s.y += dt * 435;
          s.blockShots = s.blockGrenades = s.blockActors = false;
          if (s.y > 640) s.gone = true;
        }
        if (p.supportId === s.id && !s.gone && s.blockActors !== false) {
          p.x += s.x - ox;
          p.y += s.y - oy;
        }
      }
      if (p.y > 565 && !p.underground) {
        const gap = this._gap(p.x);
        p.x = gap ? gap.from - 44 : p.safeX || 100;
        p.y = GROUND;
        p.vx = 0;
        p.vy = 0;
        p.grounded = true;
        this._hurtPlayer(1, p.x);
      }
      if (p.grounded && p.y === GROUND && !this._gap(p.x)) p.safeX = p.x;
      if (
        p.grounded &&
        p.y === GROUND &&
        !p.underground &&
        !p.vehicle &&
        this._input.crouch &&
        Math.abs(p.x - w.tunnel.entry) < 62 &&
        !this.boss
      ) {
        p.underground = true;
        p.y += 12;
        p.grounded = false;
        p.vy = 86;
        p.routeId = 'underground';
        if (!this.flags.tunnel) {
          this.flags.tunnel = true;
          const a = w.tunnel,
            e = this._spawnEnemy(a.guard, a.exit - 365, {
              preplaced: true,
              patrol: true,
              waveRequired: false,
              routeId: 'underground',
            });
          e.y = e.baseY = a.floor;
          e.patrolMin = a.entry + 125;
          e.patrolMax = a.exit - 216;
        }
        this._emit('notice', { label: w.tunnel.label.toUpperCase() + ' · AUSGANG RECHTS' });
      }
      // The first fork only pays on exit. Other routes keep their original entry bonus.
      const payOnExit = this.mission.id === 'burgerhof' && (p.routeId === this.opening.upper.id || p.underground);
      if (p.routeId && p.grounded && !payOnExit) this._markRoute(p.routeId);
      if (this.zone.kind === 'warm' && !this.flags.heated.includes(this.zone.id)) {
        this.flags.heated.push(this.zone.id);
        p.hp = Math.min(p.maxHp, p.hp + 1);
        if (this.flags.heated.length >= 2) this.flags.challenge = true;
      }
      if (this.combo && this.time > this.comboUntil) this.combo = 0;
      this.fx = this.fx.filter((f) => f.until > this.time);
      if (p.helper > 0 && this.time >= (p.droneAt || 0)) {
        const e = this.enemies.find(
          (e) => !e.dead && !e.hidden && Math.abs(e.x - p.x) < 400 && Math.abs(e.y - p.y) < 230
        );
        if (e) {
          p.droneAt = this.time + 0.6;
          const a = Math.atan2(e.y - 42 - (p.y - 110), e.x - p.x + 35);
          this._projectile({
            x: p.x - 35,
            y: p.y - 110,
            vx: 800 * Math.cos(a),
            vy: 800 * Math.sin(a),
            team: 'player',
            kind: 'arc',
            damage: 14,
            life: 0.7,
          });
          this.shots++;
        }
      }
      if (p.vehicle && p.repair > 0 && this.time >= (p.fixAt || 0)) {
        p.vehicle.hp = Math.min(p.vehicle.maxHp, p.vehicle.hp + 1);
        p.fixAt = this.time + 2;
      }
      for (const q of this.props) {
        if (q.destroyed || Math.abs(q.x - p.x) > 700) continue;
        if (q.dropAt && this.time > q.dropAt) q.y = Math.min(420, q.y + dt * 300);
        if (q.type === 'door') {
          const open = Math.abs(p.x - q.x) < 132 && (!this.flags.alarm || this.flags.powerOff);
          q.open = lerp(q.open || 0, open ? 1 : 0, 1 - Math.exp(-9 * dt));
        }
        if (
          !q.dropAt &&
          q.type === 'crate' &&
          q.y < GROUND &&
          !this.props.some((v) => !v.destroyed && v.type === 'crate' && v.x === q.x && v.y > q.y)
        )
          q.y = Math.min(GROUND, q.y + dt * 212);
        if (
          q.type === 'camera' &&
          !this.flags.powerOff &&
          !this.flags.alarm &&
          Math.abs(q.x - p.x) < 92 &&
          p.y > 355 &&
          !p.underground
        ) {
          this.flags.alarm = true;
          this._emit('notice', { label: 'ALARM · VERSTÄRKUNG' });
        }
        if (q.type === 'pipe' && q.hp < q.maxHp && this.time > (q.next || 0)) {
          this._hazard('steam', q.x, q.y - 55, 50, 110, 0.55, 0.6);
          q.next = this.time + 3;
        }
      }
      for (const a of w.traps) {
        if (
          !!p.underground !== a.y > GROUND ||
          this.boss ||
          Math.abs(p.x - a.x) > 310 ||
          Math.abs(a.y - p.y) > 145 ||
          this.time < a.next ||
          (a.kind === 'laser' && this.flags.powerOff)
        )
          continue;
        const high = ['press', 'laser', 'slam', 'icicle'].includes(a.kind);
        const h = this._hazard(
          a.kind,
          a.x,
          a.y - (high ? 67 : 21),
          a.kind === 'laser' ? 15 : 58,
          high ? 134 : 42,
          0.9,
          a.kind === 'laser' ? 1.3 : 0.65
        );
        if (h && a.kind === 'ball') {
          h.vx = -125;
          h.activeDuration = 1.6;
        }
        a.next = this.time + 3.4;
      }
      const van = this.flags.van;
      if (van && this.time > van.start && !van.done) {
        van.x -= dt * 409;
        for (const q of this.props)
          if (!q.destroyed && q.y === GROUND && Math.abs(q.x - van.x) < 75) this._damageProp(q, 200, 'van');
        for (const e of this.enemies)
          if (!e.dead && e.routeId !== 'underground' && Math.abs(e.x - van.x) < 70 && e.y > 362)
            this._damageEnemy(e, 100, { kind: 'van' });
        if (!p.underground && Math.abs(p.x - van.x) < 66 && p.y > 360) this._hurtPlayer(1, van.x);
        if (van.x < 380) van.done = true;
      }
      if (this.flags.chase && p.x < 4210 && p.x > 2140 && !this.boss) {
        const pursuit = (this.flags.pursuit ??= { x: p.x - 289, next: this.time + 1.8 });
        pursuit.x = lerp(pursuit.x, p.x - 181, 1 - Math.exp(-4 * dt));
        if (this.time > pursuit.next && pursuit.x > this.cameraX + 25) {
          pursuit.next = this.time + 2.6;
          this._hazard('mine', p.x + 136, 399, 43, 42, 0.72, 0.7);
          this._ballistic(pursuit.x, 361, p.x + 136, 409, 0.86, 'shell', 1, 49);
        }
      }
      if (this.flags.load) {
        const load = this.flags.load;
        if (
          load.y > 90 ||
          this.time > load.release ||
          this.enemies.some((e) => !e.dead && !e.hidden && e.y > 300 && Math.abs(e.x - load.x) < 165)
        )
          load.y = Math.min(420, load.y + dt * 535);
        if (load.y === 420 && !load.hit) {
          load.hit = true;
          this._explode(load.x, 386, 235, 185, 'player', 'crane');
          this._bonus(250, load.x, 316, 'KRAN');
        }
      }
      if (this.time > this.quipAt && !this.boss && this.time > this.speechAt) {
        this._say(this.mission.id);
        this.quipAt = this.time + 16;
      }
      if (p.idle > 5 && this.mission.id === 'burgerhof' && p.x < 340 && !this.flags.grill) {
        this.flags.grill = true;
        this._emit('quip', { line: 'Einmal ohne Brötchen. Und ohne Burger. Nur die Dose.' });
        this.speechAt = this.time + 9;
      } else if (this.time > 6 && this.time > this.speechAt && p.idle > 5) this._say('idle');
    }

    update(dt, input = {}) {
      if (this.paused || !['playing', 'boss'].includes(this.state)) return;
      dt = clamp(finite(dt), 0, 0.1);
      if (dt <= 0) return;
      const i = {
        move: clamp(finite(input.move), -1, 1),
        aimX: finite(input.aimX, NaN),
        aimY: finite(input.aimY, NaN),
        aimPointX: finite(input.aimPointX, NaN),
        aimPointY: finite(input.aimPointY, NaN),
        aimSource: typeof input.aimSource === 'string' ? input.aimSource : null,
        jump: !!input.jump,
        fire: !!input.fire,
        grenade: !!input.grenade,
        nova: !!input.nova,
        interact: !!input.interact,
        crouch: !!input.crouch,
        autoFire: !!input.autoFire,
      };
      this._input = i;
      if (i.jump && !this._prevInput.jump) this._jumpBuffer = 0.13;
      this._pendingActions = {
        grenade: i.grenade && !this._prevInput.grenade,
        nova: i.nova && !this._prevInput.nova,
        interact: i.interact && !this._prevInput.interact,
      };
      this._prevInput = { ...i };
      const steps = Math.max(1, Math.ceil(dt / (1 / 120))),
        h = dt / steps;
      for (let n = 0; n < steps; n++) {
        if (!['playing', 'boss'].includes(this.state)) break;
        const slow = this.player.slow > 0 ? 0.48 : 1;
        this.time += h;
        this._movingWorld(h);
        if (this.state === 'defeat') break;
        this._updatePlayer(h, i);
        this._updateDirector(h);
        this._updateArrivals(h * slow);
        for (const e of this.enemies) this._updateEnemy(e, h * slow);
        if (this.boss) this._updateBoss(h * slow);
        this._updateProjectiles(h);
        this._updateHazards(h * slow);
        this._updatePickups(h);
        this._updateCamera(h);
        this.enemies = this.enemies.filter((e) => !e.dead || e.stateTime < 0.5);
        this.projectiles = this.projectiles.filter((p) => p.life > 0).slice(-160);
        this.hazards = this.hazards.filter((v) => !v.done).slice(-14);
      }
      this.progress = clamp(this.player.x / this.mission.length, 0, 1);
      if (this.world) {
        this.zone =
          this.world.sections.find((s) => this.player.x >= s.from && this.player.x < s.to) ||
          this.world.sections[this.world.sections.length - 1];
        this.route = this.player.underground
          ? this.world.routes.find((r) => r.id === 'underground')
          : this.player.y < GROUND - 24
            ? this.world.routes.find(
                (r) => r.id === this.player.routeId && this.player.x >= r.from - 8 && this.player.x <= r.to + 8
              ) || null
            : null;
        this.section = this.zone.label;
      }
    }

    // SUCHANKER: BEGEHBARE_OBERFLAECHEN — one-way decks, continuous ramps,
    // and explicit low cover share their exact authored drawing coordinates.
    _resolveActorMotion(a, oldX, oldY, wasGrounded) {
      if (a.underground) {
        const tunnel = this.world.tunnel;
        a.x = Math.max(tunnel.entry - 28, a.x);
        const slope = clamp((a.x - tunnel.exit + 216) / 216, 0, 1),
          floor = tunnel.floor - (tunnel.floor - GROUND) * slope;
        if (a.y - 72 < GROUND && a.vy < 0 && slope === 0) {
          a.y = GROUND + 72;
          a.vy = 0;
        }
        a.grounded = a.y >= floor || (wasGrounded && a.vy >= 0);
        if (a.grounded) {
          a.y = floor;
          a.vy = 0;
          a.routeId = 'underground';
          a.supportId = 'underground';
        }
        if (a.x >= tunnel.exit) {
          if (a === this.player && this.mission.id === 'burgerhof' && this.flags.tunnel && oldX < tunnel.exit) {
            this.opening.completed ||= 'underground';
            this._markRoute('underground');
          }
          a.underground = false;
          a.y = GROUND;
          a.routeId = null;
          a.supportId = 'ground';
          a.grounded = true;
          a.vy = 0;
        }
        return;
      }
      const half = a.w * 0.35,
        height = a.crouch ? Math.min(a.h, 37) : a.h;
      let step = null;
      for (const s of this.solids) {
        if (!s.blockActors || a.y <= s.y + 0.01 || a.y - height >= s.y + s.h - 0.01) continue;
        const crossingRight = oldX + half <= s.x + 0.01 && a.x + half > s.x,
          crossingLeft = oldX - half >= s.x + s.w - 0.01 && a.x - half < s.x + s.w;
        if (!crossingRight && !crossingLeft) continue;
        if (wasGrounded && a.vy >= 0 && oldY - s.y > 0 && oldY - s.y <= 34) {
          step = s;
          a.y = s.y;
          a.vy = 0;
        } else {
          a.x = crossingRight ? s.x - half : s.x + s.w + half;
          a.vx = 0;
        }
      }
      a.grounded = false;
      if (a.vy < 0) {
        for (const s of this.solids)
          if (
            s.blockActors &&
            a.x + half > s.x &&
            a.x - half < s.x + s.w &&
            oldY - height >= s.y + s.h - 0.5 &&
            a.y - height <= s.y + s.h
          ) {
            a.y = s.y + s.h + height;
            a.vy = 0;
          }
      }
      if (a.vy >= 0) {
        // Once the feet have fallen past a carriage lip, its far wall
        // cannot pull Ted back up. The regular fall recovery handles the miss.
        if (a === this.player && oldY > GROUND + 22) {
          const gap = this._gap(oldX);
          if (gap) a.x = clamp(a.x, gap.from + 0.01, gap.to - 0.01);
        }
        let landing = step ? step.y : a === this.player && this._gap(a.x) ? 900 : GROUND,
          support = step;
        const tops = a.vehicle ? this.solids : [...this.platforms, ...this.solids];
        for (const s of tops) {
          if (s.gone || s.blockActors === false || a.x + half <= s.x || a.x - half >= s.x + s.w) continue;
          if (oldY <= s.y + (wasGrounded ? 3 : 0.6) && a.y >= s.y - 0.01 && s.y < landing) {
            landing = s.y;
            support = s;
          }
        }
        if (!a.vehicle)
          for (const s of this.ramps) {
            if (a.x < s.x1 || a.x > s.x2) continue;
            const y = slopeY(s, a.x),
              before = slopeY(s, oldX),
              following = wasGrounded && oldX >= s.x1 - 3 && oldX <= s.x2 + 3 && Math.abs(oldY - before) < 3;
            if ((following || (oldY <= before + 0.6 && a.y >= y)) && y < landing) {
              landing = y;
              support = s;
            }
          }
        if (a.y >= landing - 0.01 || (support && wasGrounded && support.x1 !== undefined)) {
          a.y = landing;
          a.vy = 0;
          a.grounded = true;
          a.supportId = support?.id || 'ground';
          a.routeId = support?.routeId || null;
        }
      }
      if (!a.grounded) a.supportId = null;
    }
    _clearShot(x0, y0, x1, y1, r = 0) {
      return !terrainContact(this, x0, y0, x1, y1, r, 'shot');
    }
    // SUCHANKER: TED_BEWEGUNG — exactly one positive-right input convention.
    _updatePlayer(dt, i) {
      const p = this.player;
      for (const key of ['invulnerable', 'overdrive', 'fireFlash', 'throwTime', 'hurtTime'])
        p[key] = Math.max(0, p[key] - dt);
      p.shotTime += dt;
      this._gunCooldown = Math.max(0, this._gunCooldown - dt);
      this._grenadeCooldown = Math.max(0, this._grenadeCooldown - dt);
      this._novaTimer = Math.max(0, this._novaTimer - dt);
      this._jumpBuffer = Math.max(0, this._jumpBuffer - dt);
      this._coyote = p.grounded ? 0.1 : Math.max(0, this._coyote - dt);
      p.crouch = !!i.crouch && p.grounded && !p.vehicle;
      if (Math.abs(i.move) > 1e-4) p.moveFacing = i.move > 0 ? 1 : -1;
      const v = p.vehicle,
        cfg = v && VEHICLES[v.type],
        surface = this._surface(p.x),
        support = this.platforms.find((s) => s.id === p.supportId);
      for (const key of TIMED_EFFECTS) if (p[key] > 0) p[key] = Math.max(0, p[key] - dt);
      if (v) {
        v.cool = Math.max(0, v.cool - dt);
        v.boost = Math.max(0, v.boost - dt);
      }
      p.swimming = this.mission.id === 'hafen' && !v && p.x > 2080 && p.x < 4220 && p.y >= 416;
      const move = p.crouch ? i.move * 0.43 : i.move,
        speed = p.swimming ? 127 : v ? cfg.speed * (v.type === 'jeep' && v.boost > 0 ? 1.55 : 1) : 235;
      const slide = p.grounded && (['ice', 'oil'].includes(surface) || support?.type === 'ice');
      const belt =
        p.grounded && (support?.type === 'belt' || (p.y === GROUND && surface === 'belt')) ? this.flags.belt * 66 : 0;
      p.vx = lerp(p.vx, move * speed + belt, 1 - Math.exp(-(slide ? 3 : v ? cfg.accel : 24) * dt));
      p.idle = Math.abs(p.vx) < 8 && !i.fire ? (p.idle || 0) + dt : 0;
      const ladder =
        !v &&
        !p.underground &&
        (i.jump || (p.ladder && p.y <= p.ladder.top + 3)) &&
        this.world.ladders.find((l) => Math.abs(p.x - l.x) < 35 && p.y > l.top + 2 && p.y <= l.bottom + 4);
      const lastLadder = p.ladder;
      if (lastLadder && !ladder) p.vy = Math.max(0, p.vy);
      p.ladder = ladder || null;
      p.climbing = !!ladder;
      if (ladder) {
        p.crouch = false;
        // A lift may be below its landing. Shift the weight onto the actual
        // fixed edge over the last two rungs, even when jump alone is held.
        const transfer = clamp(1 - (p.y - ladder.top) / (2 * LADDER.pitch), 0, 1);
        const deck = transfer > 0 && this.platforms.find(
          (s) => !s.gone && s.blockActors !== false && s.type !== 'lift' && s.y === ladder.top &&
            ladder.x >= s.x - 35 && ladder.x <= s.x + s.w + 35
        );
        const reach = p.w * 0.35 - 6; // Leave six units of overlap for the final easing step.
        const edge = deck ? clamp(ladder.x, deck.x - reach, deck.x + deck.w + reach) : ladder.x;
        p.x = lerp(p.x, lerp(ladder.x, edge, transfer), 0.25);
        p.vx = 0;
        p.vy = -211;
        this._jumpBuffer = 0;
        this._coyote = 0;
      } else if (this._jumpBuffer > 0 && this._coyote > 0) {
        if (i.crouch && support) {
          p.y += 9;
          p.vy = 62;
        } else p.vy = v ? -cfg.jump : -605;
        p.grounded = false;
        this._jumpBuffer = 0;
        this._coyote = 0;
        this._emit('jump', { x: p.x, y: p.y, vehicle: !!p.vehicle });
      }
      if (!i.jump && p.vy < -240) p.vy += 1850 * dt;
      const previousX = p.x,
        previousY = p.y,
        wasGrounded = p.grounded;
      p.x += p.vx * dt;
      p.vy += GRAVITY * dt;
      p.y += p.vy * dt;
      p.grounded = false;
      const fallSpeed = p.vy;
      const dismount = ladder && p.y <= ladder.top + 2;
      if (dismount) {
        p.y = ladder.top;
        p.vy = 0;
        p.climbing = false;
        p.ladder = null;
      }
      this._resolveActorMotion(p, previousX, dismount ? p.y : previousY, wasGrounded);
      if (p.climbing && ladder === lastLadder) {
        const rung = LADDER.rung(ladder, p.y);
        if (rung < LADDER.rung(ladder, previousY))
          this._emit('rung', { x: ladder.x, y: ladder.top + LADDER.first + rung * LADDER.pitch, rung });
      }
      if (p.grounded && fallSpeed > 160) {
        p.landed = 0.18;
        this._emit('land', { x: p.x, y: p.y, strength: clamp(fallSpeed / 650, 0, 1), vehicle: !!v });
      }
      const bossLeft = this.boss ? this.boss.left + 29 : 28;
      let right = this.boss ? this.boss.left + (this.boss.family === 'squad' ? 798 : 608) : this.mission.length - 42;
      if (this.gate) right = Math.min(right, this.gate.x);
      p.x = clamp(p.x, bossLeft, right);
      if (this.opening && !this.rush) this._trackOpening(previousX, ladder);
      this.nearSwitch = this.props.find(
        (q) => q.type === 'switch' && !q.used && !q.destroyed && Math.hypot(q.x - p.x, q.y - p.y) < 91
      );
      this.nearVehicle = !!(
        this.vehicle?.available &&
        !v &&
        Math.abs(p.x - this.vehicle.x) < 110 &&
        Math.abs(p.y - this.vehicle.y) < 65
      );
      if (v) {
        this.vehicle.x = p.x;
        this.vehicle.y = p.y;
        if (p.x >= this.vehicle.endX) {
          if (v.type === 'boat' && v.hp > 0) this.flags.challenge = true;
          this._exitVehicle(false);
        }
      }

      this._refreshNearWeapon();
      const actions = this._pendingActions;
      this._pendingActions = null;
      if (actions?.interact) this._interactVehicle();
      this._resolveManualAim(i);
      const target = this._findAimTarget();
      p.assistTargetId = target?.target.id || null;
      p.assistOffset = target?.rotation || 0;
      p.aim = target ? { x: target.direction.x, y: target.direction.y } : { ...p.requestedAim };
      // Action edges run only once, AFTER the new mouse/stick aim is resolved.
      if (actions?.grenade) this._throwGrenade();
      if (actions?.nova) this._activateNova();
      const firing = i.fire || (i.autoFire && target?.hittable);
      if (!p.vehicle && p.weapon === 'charge') {
        if (firing) p.charge = Math.min(1, (p.charge || 0) + dt * 1.28);
        if (p.charge && !this.boss?.dead && (!firing || p.charge >= 1) && this._gunCooldown <= 0) this._shoot();
      } else if (firing && this._gunCooldown <= 0 && !this.boss?.dead) this._shoot();
      p.animTime += dt;
      // Damage, throwing and the weapon retain their own overlay timers.
      if (p.climbing) {
        p.anim = 'climb';
        return;
      }
      p.anim =
        p.hurtTime > 0
          ? 'hurt'
          : this._novaTimer > 0.32
            ? 'nova'
            : p.throwTime > 0
              ? 'throw'
              : !p.grounded
                ? p.vy < 0
                  ? 'jump'
                  : 'fall'
                : p.crouch
                  ? 'crouch'
                  : Math.abs(p.vx) > 8
                    ? 'run'
                    : 'idle';
    }
    // SUCHANKER: UNABHAENGIG_ZIELEN — movement never supplies a gun direction.
    _resolveManualAim(i) {
      const p = this.player,
        hasPoint = Number.isFinite(i.aimPointX) && Number.isFinite(i.aimPointY);
      let ax, ay;
      if (hasPoint) {
        const tx = clamp(i.aimPointX, -1e6, 1e6),
          ty = clamp(i.aimPointY, -1e6, 1e6);
        // Decide facing before the aim-facing Ted pivot is recomputed. A
        // cursor directly above/below the body preserves horizontal facing.
        const centerX = tx - p.x,
          centerY = ty - (p.y - (p.vehicle ? 64 : p.crouch ? 23 : 39)),
          centerLength = Math.hypot(centerX, centerY);
        if (centerLength > 0.001 && Math.abs(centerX / centerLength) > 0.08) p.facing = centerX > 0 ? 1 : -1;
        const pivot = MUZZLE.pivot(p);
        ax = tx - pivot.x;
        ay = ty - pivot.y;
      } else {
        ax = finite(i.aimX);
        ay = finite(i.aimY);
      }
      const length = Math.hypot(ax, ay);
      if (length > 0.0001 && Number.isFinite(length)) {
        p.requestedAim = { x: ax / length, y: ay / length };
        if (!hasPoint && Math.abs(p.requestedAim.x) > 0.08) p.facing = p.requestedAim.x > 0 ? 1 : -1;
        p.aimSource = i.aimSource || (hasPoint ? 'mouse' : 'stick');
      } else if (!p.requestedAim) p.requestedAim = { x: 1, y: 0 };
      p.aim = { ...p.requestedAim };
    }
    _findAimTarget() {
      const p = this.player,
        manual = p.requestedAim || { x: 1, y: 0 },
        key = p.vehicle ? VEHICLES[p.vehicle.type].gun : p.weapon,
        weapon = W[key] || W.pistol,
        muzzle = MUZZLE.position(p, key),
        reach = muzzle.length + Math.min(weapon.speed * weapon.life, this.viewWidth * 1.1, 900),
        ray = { x: muzzle.pivotX, y: muzzle.pivotY, vx: 0, vy: 0, life: 0, r: weapon.r,
          team: 'player', underground: !!p.underground };
      const visible = (r) => r.y + r.h >= this.cameraY && r.y <= this.cameraY + 540 / this.zoom &&
        r.x + r.w >= this.cameraX && r.x <= this.cameraX + this.viewWidth;
      const trace = (dir) => this._shotContact(ray, ray.x + dir.x * reach, ray.y + dir.y * reach, true);
      // A direct shot needs no correction, even with aim assist disabled. The
      // optional trigger still requires a real, visible target on that ray.
      const direct = trace(manual);
      if (direct && direct.type !== 'terrain' && direct.target.type !== 'barrel' && !direct.target.disabled &&
          visible(direct.shape))
        return { target: direct.target, direction: manual, rotation: 0, hittable: true };
      if (!this.assist) return null;
      const automatic = this._input.autoFire && p.aimSource === 'retained',
        maxCone = ((automatic ? 88 : 12) * Math.PI) / 180,
        maxCorrection = ((automatic ? 88 : 6) * Math.PI) / 180;
      let best = null,
        bestScore = Infinity;
      const consider = (target, r) => {
        if (!visible(r)) return;
        const cx = r.x + r.w * 0.5,
          cy = r.y + r.h * 0.5,
          along = (cx - ray.x) * manual.x + (cy - ray.y) * manual.y;
        if (along <= 0) return;
        // Closest body point to the requested ray, without snapping to the head.
        const dx = clamp(ray.x + manual.x * along, r.x + 1, r.x + r.w - 1) - ray.x,
          dy = clamp(ray.y + manual.y * along, r.y + 1, r.y + r.h - 1) - ray.y,
          delta = Math.atan2(manual.x * dy - manual.y * dx, manual.x * dx + manual.y * dy);
        if (Math.abs(delta) > maxCone + 1e-8) return;
        const score = Math.abs(delta) * 500 + Math.hypot(dx, dy) + (target.type ? 100 : 0);
        if (score > bestScore || (score === bestScore && target.id >= best.target.id)) return;
        const rotation = clamp(delta, -maxCorrection, maxCorrection),
          co = Math.cos(rotation),
          si = Math.sin(rotation),
          direction = { x: manual.x * co - manual.y * si, y: manual.x * si + manual.y * co };
        if (trace(direction)?.target !== target) return;
        best = { target, direction, rotation, hittable: true };
        bestScore = score;
      };
      for (const e of this.enemies)
        if (!e.dead && !e.hidden && !e.disabled && !!p.underground === (e.routeId === 'underground'))
          consider(e, body(e, 3));
      const b = this.boss;
      if (b && !b.dead && b.family !== 'squad' && !p.underground) consider(b, bossArmor(b));
      for (const prop of this.props)
        if (shootable(prop) && prop.type !== 'barrel' && !!p.underground === (prop.y > GROUND)) consider(prop, body(prop));
      return best;
    }
    _shoot() {
      const p = this.player;
      let key = p.vehicle ? VEHICLES[p.vehicle.type].gun : p.weapon;
      if (key !== 'pistol' && !p.vehicle && p.ammo <= 0) {
        p.weapon = 'pistol';
        key = 'pistol';
      }
      const w = W[key],
        boost = p.berserk > 0 ? 1.85 : p.overdrive > 0 ? 1.55 : 1;
      this._gunCooldown = (p.vehicle ? w.rate * 0.72 : w.rate) / boost;
      if (key !== 'pistol' && !p.vehicle && p.overdrive <= 0) p.ammo = Math.max(0, p.ammo - 1);
      p.fireFlash = 0.075;
      p.shotTime = 0;
      p.switching = 0;
      p.lastShotCharge = key === 'charge' ? p.charge || 0 : 0;
      if (key === 'charge') p.charge = 0;
      p.lastShotWeapon = key;
      p.shotSerial++;
      const muzzle = MUZZLE.position(p, key),
        x = muzzle.x,
        y = muzzle.y,
        a = Math.atan2(muzzle.dy, muzzle.dx);
      const count = w.pellets || (p.triple > 0 ? 3 : 1),
        volley = [];
      for (let n = 0; n < count; n++) {
        const spread = count > 1 ? (n - (count - 1) / 2) * 0.095 : key === 'mg' ? (this._rand() - 0.5) * 0.025 : 0,
          ang = a + spread;
        const q = this._projectile({
          x: muzzle.pivotX,
          y: muzzle.pivotY,
          underground: !!p.underground,
          vx: Math.cos(ang) * w.speed,
          vy: Math.sin(ang) * w.speed,
          r: w.r,
          kind: key,
          team: 'player',
          fromRoof: this._roofOrigin(),
          life: w.life,
          damage:
            w.damage *
            (p.vehicle ? 1.45 : 1) *
            (p.berserk > 0 ? 1.5 : 1) *
            (1 + 3 * p.lastShotCharge),
          explosive: w.explosive || (p.explosive > 0 ? 55 : 0),
          pierce: w.pierce || 0,
        });
        volley.push(q);
      }
      this.shots += count;
      const reloading =
        !p.vehicle &&
        key !== 'pistol' &&
        key !== 'flame' &&
        p.ammo > 0 &&
        p.overdrive <= 0 &&
        p.ammo % ({ mg: 32, shotgun: 8, rocket: 4, mini: 12 }[key] || 16) === 0;
      const empty = key !== 'pistol' && !p.vehicle && p.ammo <= 0;
      if (reloading) {
        p.reload = 0.43;
        this._gunCooldown = Math.max(this._gunCooldown, 0.43);
      }
      p.shotCycle = this._gunCooldown;
      const shot = { weapon: key, shotSerial: p.shotSerial, cycle: p.shotCycle };
      this._emit('shoot', {
        ...shot,
        x,
        y,
        dx: muzzle.dx,
        dy: muzzle.dy,
        facing: p.facing,
        vehicle: !!p.vehicle,
        vehicleType: p.vehicle?.type,
        charge: p.lastShotCharge,
        empty,
        reloading,
      });
      // Emit the shot before any point-blank impacts. Each projectile keeps
      // its remaining hit budget when spread starts at the bore exit.
      for (const q of volley) this._travelShot(q, x, y, true);
      if (reloading) this._emit('reload', { ...shot, x: p.x, y: p.y });
      else if (empty) {
        p.weapon = 'pistol';
        p.switching = 0.35;
        this._emit('weaponEmpty', { ...shot, x: p.x, y: p.y });
      }
    }
    _projectile(data) {
      if (this.projectiles.length >= 160) {
        const oldest = this.projectiles.findIndex((p) => p.team === data.team);
        if (oldest >= 0) this.projectiles.splice(oldest, 1);
        else this.projectiles.shift();
      }
      const p = {
        id: this._id('shot'),
        r: 4,
        life: 3,
        gravity: 0,
        pierce: 0,
        damage: 1,
        team: 'enemy',
        explosive: 0,
        underground: data.y > GROUND,
        ...data,
        hitIds: new Set(),
      };
      this.projectiles.push(p);
      return p;
    }
    _throwGrenade() {
      const p = this.player;
      if (p.vehicle) {
        this._special();
        return;
      }
      if (p.grenades <= 0) {
        this._invalid('grenade');
        return;
      }
      if (this._grenadeCooldown > 0 || this.boss?.dead) return;
      p.grenades--;
      p.throwTime = 0.3;
      this._grenadeCooldown = 0.55;
      const g = this._projectile(GRENADE.launch(p));
      g.fromRoof = this._roofOrigin();
      if (p.grenadesXL > 0) {
        g.explosive *= 1.55;
        g.damage *= 1.65;
      }
      this._emit('grenade', { x: g.x, y: g.y, vehicle: !!p.vehicle });
    }
    _activateNova() {
      const p = this.player;
      if (p.nova < 0.999) {
        this._invalid('nova');
        return;
      }
      if (this.boss?.dead) return;
      p.nova = 0;
      this._novaTimer = 0.65;
      p.invulnerable = Math.max(p.invulnerable, 0.75);
      const radius = 310;
      for (const q of this.projectiles)
        if (q.team === 'enemy' && Math.hypot(q.x - p.x, q.y - (p.y - 35)) < radius) q.life = 0;
      for (const h of this.hazards) if (Math.abs(h.x - p.x) < radius) h.done = true;
      for (const e of this.enemies)
        if (!e.dead && !e.hidden && Math.hypot(e.x - p.x, e.y - p.y) < radius) {
          e.x += Math.sign(e.x - p.x) * 48;
          this._damageEnemy(e, 65, { kind: 'nova', fromRoof: this._roofOrigin() });
        }
      if (this.boss && !this.boss.dead && Math.abs(this.boss.x - p.x) < radius + this.boss.w / 2) this._damageBoss(130);
      this._emit('nova', { x: p.x, y: p.y - 35, size: radius });
    }
    _invalid(action) {
      if (this.time - (this._invalidAt[action] ?? -99) < 0.35) return;
      this._invalidAt[action] = this.time;
      this._emit('invalid', { action, x: this.player.x, y: this.player.y });
    }
    _interactVehicle() {
      if (this.player.vehicle) {
        this._exitVehicle(false);
        return;
      }
      if (this.nearSwitch) {
        this._useSwitch(this.nearSwitch);
        return;
      }
      this._refreshNearWeapon();
      if (this.nearWeapon) {
        const q = this.nearWeapon;
        this._takePickup(q);
        q.ttl = 0;
        this.nearWeapon = null;
        return;
      }
      if (this.nearVehicle) this._enterVehicle();
      else this._invalid('interact');
    }
    _enterVehicle() {
      const p = this.player;
      if (!this.vehicle?.available) return;
      // Changing mounts must never carry a live flash or a pending charge across.
      p.fireFlash = p.charge = p.reload = p.switching = 0;
      p.shotTime = 99;
      p.vehicle = { type: this.vehicle.type, hp: this.vehicle.hp, maxHp: this.vehicle.maxHp, cool: 0, boost: 0 };
      p.boarding = 0.4;
      this._say('ride', 2);
      this.vehicle.available = false;
      p.invulnerable = 1.2;
      p.climbing = false;
      p.ladder = null;
      p.y = GROUND;
      p.vy = 0;
      this._emit('vehicleEnter', { x: p.x, y: p.y });
    }
    _exitVehicle(destroyed) {
      const p = this.player;
      if (!p.vehicle) return;
      this.vehicle.hp = p.vehicle.hp;
      this.vehicle.x = p.x;
      this.vehicle.y = GROUND;
      this.vehicle.available = !destroyed && p.x < this.vehicle.endX - 10;
      this.vehicle.destroyed = !!destroyed;
      if (destroyed) this.stats.vehicles++;
      p.boarding = 0.3;
      p.vehicle = null;
      p.fireFlash = 0;
      p.shotTime = 99;
      p.invulnerable = 1.7;
      p.vy = -230;
      p.grounded = false;
      this._emit('vehicleExit', { x: p.x, y: p.y, destroyed });
      if (destroyed) this._emit('explosion', { x: p.x, y: p.y - 35, size: 100, kind: 'vehicle' });
    }

    _useSwitch(q) {
      if (!q || q.used) return;
      q.used = true;
      this.flags.belt *= -1;
      if (['burgerhof', 'hafen'].includes(this.mission.id)) {
        this.flags.load = { x: q.x + (this.mission.id === 'burgerhof' ? 660 : 430), y: 90, release: this.time + 4.4 };
        if (this.mission.id === 'burgerhof') this.flags.challenge = true;
      }
      this._emit('notice', { label: this.flags.load ? 'KRAN · LAST AB' : 'BAND RÜCKWÄRTS' });
    }
    _special() {
      const p = this.player,
        v = p.vehicle;
      if (!v || v.cool > 0) return;
      v.cool = 4;
      v.boost = 1.1;
      if (v.type === 'tank') p.invulnerable = 2.6;
      if (v.type === 'walker' || v.type === 'forklift') {
        const x = p.x + (v.type === 'walker' ? 0 : 110 * p.moveFacing);
        this._explode(x, p.y - 25, v.type === 'walker' ? 205 : 127, 110, 'player', v.type);
        if (v.type === 'forklift') {
          for (const e of this.enemies) if (Math.abs(e.x - x) < 125) e.vy = -500;
          const cargo = this.props.find(
            (q) => !q.destroyed && ['metal', 'crate'].includes(q.type) && Math.abs(q.x - x) < 190
          );
          if (cargo) {
            cargo.y -= 105;
            cargo.dropAt = this.time + 1;
          }
        }
      }
      if (v.type === 'boat')
        for (let j = -2; j < 3; j++)
          this._projectile({
            x: p.x,
            y: p.y - 44,
            vx: p.facing * 600,
            vy: j * 86,
            r: 8,
            kind: 'mini',
            team: 'player',
            explosive: 67,
            life: 1,
            damage: 37,
          });
      this._emit('notice', { label: VEHICLES[v.type].special.toUpperCase() });
    }
    _updateDirector(dt) {
      if (this.state !== 'playing') return;
      const p = this.player,
        w = this.world;
      if (this.escape) {
        const t = this.time - this.escape.start;
        if (t > this.escape.next) {
          this.escape.next = t + 0.95;
          this._hazard('slam', p.x - 45, 343, 98, 154, 0.78, 0.3);
        }
        if (p.x >= this.mission.length - 95) {
          this.flags.challenge = t <= 8;
          this._finish(true);
        }
        return;
      }
      for (const x of this.mission.checkpoints)
        if (p.x >= x && !this._activeGate && p.grounded) this._saveCheckpoint(x);
      for (const g of this.encounters) {
        if (g.done || (p.x < g.x && !g.started)) continue;
        if (!g.started) {
          if (this._activeGate) continue;
          if (g.condition === 'alarm' && !this.flags.alarm) {
            g.done = true;
            continue;
          }
          g.started = true;
          this.objective = g.objective;
          this.cue = g;
          if (g.finish === 'boss') {
            this._beginBoss(g);
            return;
          }
          if (g.event === 'hangar' && w.bypass.crew && p.routeId === w.bypass.id && p.y <= w.bypass.y + 4) {
            g.crossing = true;
            this.objective = 'Kransteg · Lücken überspringen';
          }
          this._emit('notice', { label: this.objective });
          if (['machine', 'sabotage', 'climb', 'defend'].includes(g.type)) {
            this._activeGate = g;
            this.gate = { active: true, x: g.target || g.x + 445, label: g.objective };
            if (g.type === 'defend') g.beacon = { x: g.x + 185, hp: 4, next: 1 };
          }
          switch (g.event) {
            case 'van':
              this.flags.van = { x: 1610, start: this.time + 1 };
              break;
            case 'collapse':
              for (const s of this.platforms) if (s.type === 'collapse') s.fallAt = this.time + 4 + (330 - s.y) / 80;
              break;
            case 'bridge':
              for (const s of this.platforms) if (s.type === 'bridge') s.fallAt = this.time + 3.1 + (s.x - g.x) / 245;
              break;
            case 'uncouple':
              w.gaps.push({ from: g.x + 218, to: g.x + 301 });
              break;
            case 'mixer':
              this._hazard('ball', g.x + 400, 386, 69, 68, 1, 2);
              break;
            case 'thaw':
              for (const x of [2830, 3220, 3630]) w.gaps.push({ from: x, to: x + 83, ice: true });
              break;
            case 'chase':
              this.flags.chase = true;
              break;
          }
        }
        // Auf dem Steg bleibt die Hangarwache in Bereitschaft. Wer abspringt
        // oder zurückklettert, löst den unveränderten Bodenkampf aus.
        if (g.crossing) {
          const r = w.bypass;
          if (p.routeId === r.id && p.y <= r.y + 12) {
            if (p.x >= r.to - 65) {
              g.done = this.flags.hangarBypassed = true;
              g.crossing = false;
              this.cue = null;
              this._bonus(350, p.x, p.y - 42, 'LEISE PFOTEN');
            }
            continue;
          }
          g.crossing = false;
          this.objective = g.objective;
          this._emit('notice', { label: g.objective });
        }
        g.elapsed += dt;
        while (g.groups[g.groupIndex]?.delay <= g.elapsed) this._spawnGroup(g);
        const live = this.enemies.filter((e) => e.gate === g.index && !e.dead);
        const target = g.target && this.props.find((q) => q.x === g.target);
        const cleared = !live.length && g.groupIndex === g.groups.length;
        let success = target ? target.destroyed : cleared;
        if (g.event === 'crew') success = w.bypass.crew > 0;
        if (g.type === 'climb') success = p.x > g.target - 80 && p.y <= g.top;
        if (g.type === 'defend') {
          const b = g.beacon;
          if (g.elapsed > b.next && live.some((e) => Math.abs(e.x - b.x) < 130 && !e.hidden)) {
            b.hp = Math.max(0, b.hp - 1);
            b.next = g.elapsed + 1.3;
          }
          success = g.elapsed >= g.duration;
        }
        const expired = g.limit && g.elapsed > g.limit;
        if (success || expired || (this._activeGate !== g && p.x > g.x + 1240)) {
          g.done = true;
          if (this._activeGate === g) {
            this.gate = null;
            this._activeGate = null;
          }
          if (success && !expired && (!g.beacon || g.beacon.hp > 0)) {
            if (g.reward) this._addPickup(g.reward, p.x + 25, p.y - 27);
            if (g.limit || g.beacon) this._bonus(400, p.x, p.y - 52, 'BONUS');
          }
          if (this.cue === g) this.cue = null;
        }
      }
    }
    _spawnGroup(g) {
      const a = g.groups[g.groupIndex++];
      if (!a) return;
      g.doorId = 'door-' + a.x;
      this._queueArrival(a.roles, g, a.kind, a.x, a.y);
    }

    _queueArrival(roles, g, kind, targetX, floor = GROUND) {
      const vehicle = ['truck', 'forklift', 'command'].includes(kind),
        simple = !vehicle && kind !== 'door';
      let a = kind === 'door' ? this.arrivals.find((v) => v.id === g.doorId) : null;
      if (!a) {
        a = {
          id: this._id('arrival'),
          kind,
          family: ROLES[roles[0]]?.family || this.mission.boss,
          x: targetX,
          y: GROUND,
          targetX,
          state: 'unload',
          timer: 0,
          progress: 0,
          open: simple ? 1 : 0,
          wheelPhase: 0,
          gate: g.index,
          persistent: false,
          enemyIds: [],
        };
        this.arrivals.push(a);
      }
      a.enemyIds = [];
      a.timer = 0;
      a.progress = 0;
      a.open = simple ? 1 : 0;
      a.state = vehicle ? 'approach' : kind === 'door' ? 'open' : 'unload';
      a.targetX = targetX;
      a.family = ROLES[roles[0]]?.family || a.family;
      if (vehicle) {
        a.startX = Math.max(targetX + 330, this.cameraX + this.viewWidth + 270);
        a.x = a.startX;
        a.duration = clamp((a.startX - targetX) / 540, 0.8, 2.3);
      } else {
        a.x = targetX;
        a.duration = 0.38;
      }
      roles.forEach((role, j) => {
        const targetY = role === 'jetpack' ? floor - 125 : floor,
          tx = targetX - 110 + j * 62;
        const air = role === 'jetpack' && simple,
          entryKind = role === 'para' ? 'drop' : air ? 'jetpack' : kind;
        let sx = targetX - 15 + j * 8,
          sy = vehicle ? GROUND - 43 : GROUND,
          duration = 0.48 + j * 0.08;
        if (simple) {
          sx = kind === 'drop' ? tx + 72 : Math.max(tx + 140, this.cameraX + this.viewWidth + 90 + j * 62);
          sy = kind === 'drop' ? -125 - j * 35 : air ? 120 : targetY;
          duration = kind === 'drop' ? 0.9 + j * 0.1 : clamp((sx - tx) / 330, 0.65, 2.4);
        }
        if (['window', 'lift', 'rope', 'tunnel', 'skiff'].includes(kind)) {
          sx = targetX + j * 15;
          sy =
            kind === 'rope'
              ? this.cameraY - 85
              : kind === 'window'
                ? floor - 171
                : kind === 'skiff'
                  ? floor - 32
                  : floor + 105;
          duration = 1.05 + j * 0.16;
        }
        if (role === 'para') {
          sy = this.cameraY - 105;
          sx = tx + 54;
          duration = 1.32;
        }
        if (kind === 'skiff') {
          sx = targetX + 290;
          duration = 1.4;
        }
        const e = this._spawnEnemy(role, sx, { gate: g.index, hidden: !simple });
        e.y = sy;
        e.group = g.groupIndex;
        e.baseY = targetY;
        e.state = simple ? 'enter' : 'transport';
        e.entry = {
          kind: entryKind,
          arrivalId: a.id,
          progress: 0,
          elapsed: 0,
          startX: sx,
          startY: sy,
          targetX: tx,
          targetY,
          duration,
        };
        a.enemyIds.push(e.id);
        g.spawned = (g.spawned || 0) + 1;
      });
      this._emit('arrivalStart', { kind, family: a.family, x: vehicle ? a.x : a.targetX, y: a.y, arrivalId: a.id });
      return a;
    }
    _updateArrivals(dt) {
      for (const a of this.arrivals) {
        if (a.state === 'idle' || a.state === 'done') continue;
        a.timer += dt;
        const members = a.enemyIds.map((id) => this.enemies.find((e) => e.id === id)).filter(Boolean);
        if (a.state === 'approach') {
          a.progress = clamp(a.timer / a.duration, 0, 1);
          const t = a.progress;
          a.x = lerp(a.startX, a.targetX, 1 - Math.pow(1 - t, 2));
          a.wheelPhase += dt * 8;
          for (const e of members)
            if (e.hidden) {
              e.x = a.x - 15;
              e.y = GROUND - 43;
            }
          if (t >= 1) {
            a.x = a.targetX;
            a.state = 'open';
            a.timer = 0;
            a.progress = 0;
            this._emit('arrivalOpen', { kind: a.kind, family: a.family, x: a.x, y: a.y, arrivalId: a.id });
          }
        } else if (a.state === 'open') {
          a.open = clamp(a.timer / 0.38, 0, 1);
          a.progress = a.open;
          if (a.open >= 1) {
            a.state = 'unload';
            a.timer = 0;
            if (a.kind === 'door')
              this._emit('arrivalOpen', { kind: a.kind, family: a.family, x: a.x, y: a.y, arrivalId: a.id });
          }
        } else if (a.state === 'unload') {
          a.open = 1;
          a.progress = clamp(a.timer / 0.9, 0, 1);
          members.forEach((e, j) => {
            if (e.hidden && !e.dead && a.timer >= j * 0.18) {
              e.hidden = false;
              e.state = 'enter';
              e.stateTime = 0;
              e.entry.elapsed = 0;
              e.entry.progress = 0;
              e.x = e.entry.startX = a.x - 15 + j * 8;
              e.y = e.entry.startY = a.kind === 'door' ? GROUND : GROUND - 43;
            }
          });
          if (a.timer > 0.35 && members.every((e) => e.dead || (!e.hidden && e.state !== 'enter'))) {
            a.state = 'depart';
            a.timer = 0;
            a.progress = 0;
            a.startX = a.x;
            a.endX = Math.max(a.x + 500, this.cameraX + this.viewWidth + 280);
          }
        } else if (a.state === 'depart') {
          if (a.kind === 'door') {
            a.open = 1 - clamp(a.timer / 0.42, 0, 1);
            if (a.open <= 0) {
              a.state = 'idle';
              a.enemyIds = [];
              a.progress = 0;
            }
          } else if (['truck', 'forklift', 'command'].includes(a.kind)) {
            a.progress = clamp(a.timer / 1.3, 0, 1);
            a.x = lerp(a.startX, a.endX, a.progress * a.progress);
            a.open = Math.max(0, 1 - a.timer * 4);
            a.wheelPhase += dt * 9;
            if (a.progress >= 1) a.state = 'done';
          } else a.state = 'done';
        }
      }
      this.arrivals = this.arrivals.filter((a) => a.persistent || a.state !== 'done');
    }
    _spawnEnemy(role, x, options = {}) {
      const cfg = ROLES[role] || ROLES.gunner;
      const e = {
        id: this._id('enemy'),
        family: cfg.family,
        role,
        x,
        y: role === 'jetpack' ? GROUND - 125 : GROUND,
        w: role === 'shield' ? 48 : 42,
        h: 90,
        vx: 0,
        vy: 0,
        dir: -1,
        hp: cfg.hp,
        maxHp: cfg.hp,
        state: options.preplaced ? 'sentry' : 'enter',
        stateTime: -(options.delay || 0),
        telegraph: 0,
        hurt: 0,
        fireFlash: 0,
        animTime: this._rand() * 2,
        dead: false,
        gate: options.gate ?? -1,
        originX: x,
        baseY: role === 'jetpack' ? GROUND - 125 : GROUND,
        hidden: !!options.hidden,
        preplaced: !!options.preplaced,
        patrol: !!options.patrol,
        active: !options.preplaced,
        visibleTime: 0,
        burnTime: 0,
        burnTick: 0.22,
        knockbackV: 0,
        entry: null,
        waveRequired: options.waveRequired !== false,
        optional: options.waveRequired === false,
        routeId: options.routeId || null,
        platformId: options.platformId || null,
        grounded: role !== 'jetpack',
        supportId: null,
        _shot: 0,
        _aimX: 0,
        _aimY: 0,
        _aimFootY: GROUND,
        _attackId: 0,
        config: cfg,
      };
      e.armor = role === 'exo' ? 68 : role === 'turret' ? 42 : 0;
      this.enemies.push(e);
      return e;
    }
    _enemyState(e, state) {
      e.state = state;
      e.stateTime = 0;
      e.telegraph = 0;
      e._shot = 0;
      if (state === 'aim') {
        const p = this.player,
          list = patterns[e.role];
        e.pattern = list[e._attackId++ % list.length];
        e._aimX = p.x;
        e._aimY = p.y - (p.crouch ? 22 : 38);
        e._aimFootY = p.y;
        e.dir = p.x < e.x ? -1 : 1;
        e.crouch = false;
      }
    }
    _attackEnemy(e, dt) {
      const p = this.player,
        a = e.pattern,
        x = e._aimX,
        y = e._aimY,
        foot = e._aimFootY;
      const one = !e._shot;
      if (['dash', 'ride', 'pounce', 'bash'].includes(a)) {
        if (one && a === 'pounce' && e.grounded) e.vy = -420;
        e.vx = e.dir * { ride: 410, dash: 363, pounce: 322, bash: 141 }[a];
        e.x += e.vx * dt;
        if (Math.abs(p.x - e.x) < (a === 'bash' ? 65 : 44) && Math.abs(p.y - e.y) < 59) this._hurtPlayer(1, e.x);
      } else if (['burst', 'paper', 'fan', 'barrage', 'low', 'cross'].includes(a)) {
        const count = { burst: 2, paper: 3, fan: 3, barrage: 8, low: 2, cross: 3 }[a];
        if (e._shot < count && e.stateTime >= e._shot * ({ barrage: 0.13, paper: 0.21, burst: 0.2 }[a] || 0.1)) {
          const offset =
            a === 'fan' || a === 'cross'
              ? (e._shot - 1) * 61
              : a === 'low'
                ? 29
                : a === 'barrage'
                  ? Math.sin(e._shot) * 23
                  : 0;
          this._enemyShoot(
            e,
            x,
            y + offset,
            a === 'barrage' ? 325 : 264,
            a === 'paper' ? 'paper' : a === 'cross' ? 'drone' : 'bolt'
          );
          e._shot++;
        }
        return;
      } else if (one) {
        switch (a) {
          case 'stamp':
          case 'doubleStamp':
          case 'stomp':
            this._hazard(a === 'stomp' ? 'slam' : 'stamp', x, foot - 49, 81, 98, 0.82, 0.25);
            if (a === 'doubleStamp') this._hazard('stamp', x + e.dir * 119, foot - 49, 70, 98, 1.25, 0.24);
            break;
          case 'fries':
          case 'double':
          case 'lob':
          case 'toss':
            for (const offset of a === 'double' ? [-77, 65] : [0])
              this._ballistic(
                e.x,
                e.y - 54,
                x + offset,
                foot - 10,
                a === 'lob' ? 0.76 : 1,
                a === 'fries' ? 'fries' : 'tool',
                1,
                a === 'toss' ? 34 : 53
              );
            break;
          case 'roller':
            this._projectile({
              x: e.x,
              y: e.y - 16,
              vx: e.dir * 207,
              vy: 0,
              r: 11,
              kind: 'tool',
              life: 2.6,
              explosive: 45,
            });
            break;
          case 'fire':
            this._hazard('fire', e.x + e.dir * 105, e.y - 20, 181, 40, 0.45, 1.6);
            break;
          case 'rocket':
            this._enemyShoot(e, x, y, 197, 'rocket', 8).explosive = 73;
            break;
          case 'snipe':
            this._enemyShoot(e, x, y, 665, 'screw', 5);
            break;
          case 'dive':
            this._ballistic(e.x, e.y - 23, x, foot - 12, 0.58, 'tool', 1, 52);
            break;
          case 'heal':
          case 'repair':
          case 'field':
          case 'order': {
            const q = this._ally(e, a);
            if (q) {
              if (a === 'field') q.field = this.time + 3;
              else if (a === 'order') q.order = this.time + 3.6;
              else q.hp = Math.min(q.maxHp, q.hp + 24);
              this.fx.push({ from: e, to: q, until: this.time + 0.42, kind: a });
            } else this._enemyShoot(e, x, y, 234, 'bolt');
            break;
          }
          default:
            this._enemyShoot(e, x, y, 178, 'drone', 11);
        }
      }
      if (one) {
        e._shot++;
        e.fireFlash = 0.16;
        this._emit('enemyShoot', { x: e.x, y: e.y - 44, weapon: e.role, family: e.family, role: e.role });
      }
    }
    _ally(e, action) {
      const machine = (q) => ['turret', 'spider', 'generator', 'exo', 'machine', 'car'].includes(q.role || q.type);
      const candidates = action === 'repair' ? [...this.enemies, ...this.props] : this.enemies;
      return candidates.find(
        (q) =>
          q !== e &&
          !q.dead &&
          !q.destroyed &&
          !q.hidden &&
          Math.hypot(e.x - q.x, e.y - q.y) < 303 &&
          (action === 'repair'
            ? machine(q) && q.hp < q.maxHp
            : action === 'heal'
              ? !machine(q) && q.hp < q.maxHp
              : action === 'guard'
                ? ['gunner', 'sniper', 'officer', 'heavy'].includes(q.role)
                : true)
      );
    }
    // GEGNER_ROLLEN: no attacks until both axes are on screen and the wind-up has played.
    _updateEnemy(e, dt) {
      if (!e.dead && !e.hidden && e.state !== 'enter' && Math.abs(e.x - this.player.x) > this.viewWidth + 500) {
        if (e.state === 'aim' || e.state === 'attack') this._enemyState(e, 'walk');
        e.visibleTime = 0;
        return;
      }
      if (e.frozen > this.time) dt *= 0.32;
      e.stateTime += dt;
      e.animTime += dt;
      e.hurt = Math.max(0, e.hurt - dt);
      e.fireFlash = Math.max(0, e.fireFlash - dt);
      if (e.dead || e.hidden) return;
      const p = this.player,
        cfg = e.config,
        dx = p.x - e.x,
        distance = Math.abs(dx);
      const visible =
        !!p.underground === (e.routeId === 'underground') &&
        e.x > this.cameraX + 18 &&
        e.x < this.cameraX + this.viewWidth - 18 &&
        e.y > this.cameraY + 45 &&
        e.y < this.cameraY + 540 / this.zoom - 10;
      e.visibleTime = visible ? e.visibleTime + dt : 0;
      if (e.burnTime > 0) {
        e.burnTime = Math.max(0, e.burnTime - dt);
        e.burnTick -= dt;
        if (e.burnTick <= 0) {
          e.burnTick = 0.22;
          this._damageEnemy(e, e.acid ? 5 : 2.4, { kind: 'burn', fromRoof: e.burnFromRoof });
          if (e.dead) return;
        }
      }
      if (e.state === 'sentry') {
        if (e.patrol) e.x = clamp(e.originX + Math.sin(e.animTime * 0.86) * 35, e.patrolMin, e.patrolMax);
        if (visible && e.visibleTime > 0.35) this._enemyState(e, 'walk');
        return;
      }

      if (e.state === 'transport') return;
      if (e.state === 'enter') {
        if (e.entry) {
          const a = e.entry,
            oldX = e.x,
            oldY = e.y;
          a.elapsed += dt;
          a.progress = clamp(a.elapsed / a.duration, 0, 1);
          const t = a.progress,
            u = t * t * (3 - 2 * t);
          e.x = lerp(a.startX, a.targetX, u);
          e.y =
            a.kind === 'drop'
              ? lerp(a.startY, a.targetY, t * t) - Math.sin(t * Math.PI) * (a.startY >= 0 ? 95 : 0)
              : lerp(a.startY, a.targetY, u) -
                Math.sin(t * Math.PI) *
                  (a.kind === 'jetpack' ? 45 : ['truck', 'forklift', 'command'].includes(a.kind) ? 25 : 0);
          e.vx = (e.x - oldX) / dt;
          e.vy = (e.y - oldY) / dt;
          if (t >= 1) {
            e.x = a.targetX;
            e.y = a.targetY;
            e.baseY = a.targetY;
            e.vy = 0;
            this._enemyState(e, 'walk');
            this._emit('enemyLand', {
              kind: a.kind,
              family: e.family,
              role: e.role,
              x: e.x,
              y: e.y,
              arrivalId: a.arrivalId,
            });
          }
        } else {
          e.vx = 0;
          if (e.stateTime > 0.45) this._enemyState(e, 'walk');
        }
        return;
      }
      const ox = e.x,
        oy = e.y,
        grounded = e.grounded;
      const airborne = e.role === 'jetpack' || e.role === 'spider',
        wounded = e.hp < e.maxHp * 0.38,
        instinct = wounded ? retreats[e.role] : null;
      if (airborne) {
        if (e.role === 'jetpack') e.y = e.baseY + Math.sin(e.animTime * 2.2) * 21 - (instinct === 'rise' ? 66 : 0);
        else {
          e.y = e.baseY - 125 * Math.abs(Math.sin(e.animTime * 1.12));
          e.wall = e.y > e.baseY - 108;
        }
      }
      if (e.role === 'disguise' && !e.revealed) {
        e.revealed = distance < 190 || e.hp < e.maxHp;
        if (!e.revealed) return;
      }
      if (e.role === 'turret' && this.flags.powerOff) {
        e.disabled = true;
        return;
      }
      if (e.knockbackV) {
        e.x += e.knockbackV * dt;
        e.knockbackV *= Math.exp(-11 * dt);
      }
      if (e.entry?.kind === 'skiff') {
        e.skiff = true;
        if (distance > 360) e.x += Math.sign(dx) * dt * 115;
      }
      if (e.state === 'walk') {
        e.dir = dx < 0 ? -1 : 1;
        const clear = this._clearShot(e.x, e.y - 47, p.x, p.y - 34, 3);
        const support = ['medic', 'mechanic', 'generator', 'commander'].includes(e.role);
        if (e.role === 'commander') {
          for (const member of this.enemies)
            if (member !== e && !member.dead && Math.abs(member.x - e.x) < 282) member.order = this.time + 0.5;
        }
        const friend =
          e.role === 'shield' ? this._ally(e, 'guard') : support ? this._ally(e, patterns[e.role][0]) : null;
        let move = distance > cfg.range * 0.76 || !clear ? e.dir : 0;
        if (support && distance < 192) move = -e.dir;
        if (friend && e.role === 'shield') move = Math.sign(friend.x + e.dir * 50 - e.x);
        if (instinct === 'flee' || (instinct === 'strafe' && Math.sin(e.animTime * 3) > 0)) move = -e.dir;
        if (instinct === 'rush') move = e.dir;
        if (instinct === 'cover' || e.hurt > 0) {
          const cover = this.props.find((q) => !q.destroyed && Math.abs(q.x - e.x) < 135 && q.y === e.y && q.h >= 44);
          if (cover) move = Math.sign(cover.x - e.dir * 40 - e.x);
        }
        const grenade = this.projectiles.find((q) => q.kind === 'grenade' && Math.hypot(q.x - e.x, q.y - e.y) < 132);
        const obstacle = this.props.find((q) => !q.destroyed && q.y === e.y && Math.abs(q.x - e.x) < 51 && q.h < 100);
        if (grenade) move = Math.sign(e.x - grenade.x) || 1;
        if (
          e.grounded &&
          !e.optional &&
          cfg.speed &&
          (grenade || (obstacle && move) || instinct === 'jump' || (p.y < e.y - 90 && distance < 140))
        )
          e.vy = -545;
        e.crouch = !!(
          instinct === 'brace' ||
          (instinct === 'cover' && e.stateTime < 0.65) ||
          (instinct === 'guard' && distance > 133)
        );
        e.vx = move * cfg.speed * (grenade ? 2.2 : instinct === 'rush' ? 1.7 : 1);
        e.x += e.vx * dt;
        if (instinct === 'order') {
          const ally = this._ally(e, 'order');
          if (ally) ally.order = this.time + 0.35;
        }
        const melee = ['runner', 'shield', 'brawler', 'disguise'].includes(e.role);
        const arc = e.role !== 'turret' || Math.abs(p.y - e.y) < distance * 0.6 + 27;
        const ready =
          visible &&
          arc &&
          e.visibleTime > 0.4 &&
          e.stateTime > 0.33 &&
          !grenade &&
          distance < cfg.range + 29 &&
          (!melee || Math.abs(p.y - e.y) < 95);
        if (
          ready &&
          (clear || friend || ['bomber', 'lobber', 'stamper'].includes(e.role)) &&
          this.enemies.filter((q) => !q.dead && ['aim', 'attack'].includes(q.state)).length <
            (e.order > this.time ? 3 : 2)
        )
          this._enemyState(e, 'aim');
      } else if (e.state === 'aim') {
        e.vx = 0;
        e.telegraph = clamp(e.stateTime / cfg.aim, 0, 1);
        if (!visible) this._enemyState(e, 'walk');
        else if (e.stateTime >= cfg.aim) this._enemyState(e, 'attack');
      } else if (e.state === 'attack') {
        if (visible) this._attackEnemy(e, dt);
        if (!visible || e.stateTime >= cfg.attack) this._enemyState(e, 'recover');
      } else if (e.state === 'recover') {
        e.vx *= Math.exp(-12 * dt);
        if (e.stateTime >= cfg.recover * (e.order > this.time ? 0.55 : 1)) this._enemyState(e, 'walk');
      }
      if (
        e.role === 'biker' &&
        e.state === 'attack' &&
        (e.x < this.cameraX + 31 || e.x > this.cameraX + this.viewWidth - 31)
      ) {
        e.dir *= -1;
        this._enemyState(e, 'recover');
      }
      e.x = clamp(e.x, e.patrolMin ?? 24, e.patrolMax ?? this.mission.length - 32);
      if (
        e.optional &&
        !airborne &&
        e.routeId &&
        e.routeId !== 'underground' &&
        !this.platforms.some(
          (s) => s.routeId === e.routeId && s.blockActors !== false && e.x >= s.x - 10 && e.x <= s.x + s.w + 10
        )
      ) {
        e.optional = false;
        e.patrolMin = e.patrolMax = null;
        e.grounded = false;
      }
      if (e.optional && !airborne) {
        e.y = e.baseY;
        e.vy = 0;
        e.grounded = true;
      } else if (!airborne) {
        e.vy += GRAVITY * dt;
        e.y += e.vy * dt;
        this._resolveActorMotion(e, ox, oy, grounded);
        e.baseY = e.y;
      }
    }

    _enemyShoot(e, tx, ty, speed = 250, kind = 'bolt', r = 5) {
      const x = e.x + e.dir * 28,
        y = e.y - (e.role === 'spider' ? 38 : 47),
        a = Math.atan2(ty - y, tx - x);
      const shot = this._projectile({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        r,
        kind,
        team: 'enemy',
        life: 3.1,
        damage: 1,
      });
      e.fireFlash = 0.12;
      this._emit('enemyShoot', { x, y, family: e.family, weapon: kind, role: e.role });
      return shot;
    }
    _ballistic(x, y, tx, ty, t, kind, damage, explosive) {
      const g = 750;
      return this._projectile({
        x,
        y,
        vx: clamp((tx - x) / t, -480, 480),
        vy: (ty - y - 0.5 * g * t * t) / t,
        r: 9,
        kind,
        team: 'enemy',
        life: t + 0.16,
        gravity: g,
        damage,
        explosive,
      });
    }

    // BOSS_MUSTER: arena coordinates are independent of display size and the final escape.
    _beginBoss(g = this.encounters.at(-1)) {
      if (this.state === 'boss') return;
      const p = this.player,
        m = this.mission,
        mini = g.type === 'mid',
        family = mini ? m.mini : m.boss;
      const [hp, phases, parts] = BOSSES[family],
        left = mini ? g.x - 45 : this.world.end - 960;
      this._activeGate = null;
      this.gate = null;
      this.cue = g;
      g.started = true;
      this.waitingGuards = mini ? this.enemies.filter((e) => e.preplaced && !e.dead && e.originX > left + 850) : [];
      this.enemies = [];
      this.projectiles = [];
      this.hazards = [];
      this.arrivals = this.arrivals.filter((a) => a.persistent);
      this.arrivals.forEach((a) => {
        a.state = 'idle';
        a.open = 0;
      });
      if (p.vehicle) this._exitVehicle(false);
      this.state = 'boss';
      this.objective = mini ? m.miniName : m.bossName;
      p.x = clamp(p.x, left + 32, left + 180);
      p.underground = false;
      p.hp = Math.max(p.hp, 3);
      p.invulnerable = 2.25;
      p.grenades = Math.max(p.grenades, 3);
      // Attach the exposed components to the matching parts of each silhouette.
      const sockets = {
        forkKing: [
          [45, -111],
          [-92, -75],
        ],
        digger: [
          [-62, -142],
          [-151, -67],
        ],
        press3000: [
          [-75, -192],
          [86, -151],
        ],
        railgun: [
          [-52, -159],
          [47, -103],
        ],
        blower: [
          [-84, -71],
          [62, -134],
        ],
        patrol: [
          [-63, -76],
          [-38, -155],
        ],
        engine: [
          [-100, -73],
          [-81, -166],
          [28, -103],
        ],
        titan: [
          [-64, -102],
          [23, -115],
          [89, -142],
        ],
        frigate: [
          [-113, -82],
          [18, -168],
          [-15, -112],
          [90, -64],
        ],
        napf: [
          [-40, -123],
          [-105, -96],
          [75, -173],
          [0, -94],
        ],
      }[family];
      this.boss = {
        id: 'boss-' + family,
        family,
        mini,
        name: this.objective,
        x: left + 773,
        home: left + 773,
        left,
        y: GROUND,
        w: mini ? 205 : 270,
        h: mini ? 185 : 241,
        hp,
        maxHp: hp,
        phase: 1,
        phases,
        state: 'enter',
        timer: 0,
        duration: 1.8,
        telegraph: 0,
        weakOpen: false,
        hurt: 0,
        attack: 'intro',
        dead: false,
        animTime: 0,
        attackIndex: 0,
        _shot: 0,
        _aimX: p.x,
        _aimY: p.y - 39,
        _startX: left + 773,
        _landed: false,
        parts: parts.map((name, i) => ({
          name,
          x: sockets?.[i][0] ?? [-90, -38][i],
          y: sockets?.[i][1] ?? [-89, -155][i],
          hp: mini ? 42 : 74,
        })),
      };
      if (family === 'squad') {
        const b = this.boss;
        this._queueArrival(['shield', 'exo', 'commander'], { index: -1, groupIndex: 1 }, 'rope', left + 605);
        this.enemies.forEach((e, i) => {
          e.elite = true;
          e.armor = 34;
          e.hp = e.maxHp = 137;
          e.entry.targetX = left + 385 + i * 137;
        });
        b.hp = b.maxHp = 411;
        b.x = left + 623;
      }
      if (['lara', 'napf', 'diana', 'frigate', 'press3000'].includes(family)) {
        for (const [x, y, type] of [
          [175, 322, 'swing'],
          [370, 240, 'lift'],
          [506, 319, 'girder'],
        ])
          this.platforms.push({
            id: this._id('arena'),
            arena: true,
            x: left + x,
            startX: left + x,
            y,
            startY: y,
            w: 136,
            h: 14,
            type,
            oneWay: true,
            blockGrenades: true,
          });
      }
      for (const [type, x] of [
        ['heal', 90],
        ['ammo', 164],
        ['nova', 238],
        ['shield', 333],
        ['heal', 501],
      ])
        this._addPickup(type, left + x, GROUND - 25, { ttl: Infinity });
      this._saveCheckpoint(family);
      this._emit('bossIntro', { family, name: this.objective, mini, x: this.boss.x, y: GROUND - 120 });
    }
    _bossState(state, duration) {
      const b = this.boss;
      b.state = state;
      b.timer = 0;
      b.duration = duration;
      b.telegraph = 0;
      b._shot = 0;
      b.weakOpen = state === 'recover' || b.overheat > this.time || (b.family === 'napf' && b.phase === 4);
    }
    _nextBossAttack() {
      const b = this.boss,
        p = this.player;
      const list = b.phases[b.phase - 1];
      b.attack = list[b.attackIndex++ % list.length];
      b._aimX = p.x;
      b._aimY = p.y - 39;
      b._startX = b.x;
      b._landed = false;
      this._bossState('aim', ['ram', 'leap', 'grip', 'beam'].includes(b.attack) ? 1.18 : 0.87);
      this._emit('warning', { x: b.x, y: b.y - 100, kind: b.attack, family: b.family });
    }
    _afterBoss(b) {
      if (b.mini) {
        this.enemies = this.waitingGuards;
        this.waitingGuards = [];
        this.stats.minis++;
        this.cue.done = true;
        this.cue = null;
        this.state = 'playing';
        this.boss = null;
        this._clearArena();
        this._addPickup('overdrive', this.player.x + 85, GROUND - 26);
        this._say('win', 3);
      } else if (this.mission.exit && !this.rush) {
        this.state = 'playing';
        this.boss = null;
        this._clearArena();
        this.escape = { start: this.time, next: 0.8 };
        this.objective = 'RAUS HIER!';
        this.cue.done = true;
        this.cue = null;
        this.player.invulnerable = 2;
        for (const s of this.platforms)
          if (s.type === 'collapse') s.fallAt = this.time + 5 + (s.x - this.world.end) / 235;
        this._saveCheckpoint('escape');
        this._emit('notice', { label: 'REAKTOR INSTABIL · LAUF!' });
      } else this._finish(true);
    }
    _clearArena() {
      this.platforms = this.world.platforms = this.platforms.filter((s) => !s.arena);
    }
    _machineAttack(b, p, dt) {
      const a = b.attack,
        t = b.timer / b.duration,
        x = b._aimX,
        y = b._aimY,
        left = b.left;
      const hit = (kind, x, w = 87, delay = 0.72, height = 98) =>
        this._hazard(kind, x, GROUND - height / 2, w, height, delay, 0.38);
      if ((a === 'scoop' || a === 'arms') && b.parts.some((s) => s.name === 'Hydraulik' && s.hp === 0)) {
        if (!b._shot) {
          hit('slam', x, 52, 1.2, 48);
          b._shot = 1;
        }
        return;
      }
      if (a === 'fork' || a === 'grip' || a === 'scoop' || a === 'arms') {
        b.arm = Math.sin(t * Math.PI);
        if (!b._shot) {
          hit(a === 'grip' ? 'press' : 'slam', x, a === 'scoop' ? 151 : 95, 0.68, a === 'arms' ? 155 : 82);
          if (a === 'arms' || a === 'grip') hit('press', clamp(x + 162, left + 55, left + 598), 84, 1.18, 192);
          if (a === 'fork') {
            const q = this.props.find((q) => !q.destroyed && Math.abs(q.x - b.x) < 330);
            if (q) {
              q.y = 291;
              q.dropAt = this.time + 1;
            }
            this._ballistic(b.x - 115, b.y - 58, x, GROUND - 11, 1.1, 'pallet', 1, 55);
          }
        }
      } else if (a === 'beam' || a === 'core') {
        if (!b._shot) {
          this._hazard(a, left + 350, a === 'beam' ? 383 : y, 690, 27, 1.03, 0.53);
          if (a === 'beam') b.overheat = this.time + 3;
        }
      } else if (a === 'production' || a === 'broadside' || a === 'avalanche') {
        if (b._shot < 4 && b.timer >= b._shot * 0.2) {
          if (a === 'production') hit('press', left + 110 + b._shot * 155, 93, 0.75, 176);
          else
            this._ballistic(
              b.x - 90,
              b.y - 148,
              x + (b._shot - 1.5) * 98,
              GROUND - 13,
              0.91,
              a === 'avalanche' ? 'ice' : 'shell',
              1,
              58
            );
          b._shot++;
        }
        return;
      } else if (a === 'droneWing') {
        if (
          !b._shot &&
          !b.parts.some((q) => q.name === 'Radar' && q.hp === 0) &&
          this.enemies.filter((e) => !e.dead).length < 2
        )
          this._queueArrival(['drone', 'jetpack'], { index: -1, groupIndex: 1 }, 'drop', left + 623);
      } else if (a === 'crumble') {
        if (!b._shot) {
          const deck = this.platforms.find((s) => s.arena && !s.fallAt);
          if (deck) deck.fallAt = this.time + 0.9;
          hit('slam', x, 120, 0.83);
          hit('slam', clamp(x + 221, left + 70, left + 590), 110, 1.25);
        }
      } else if (a === 'pallet' || a === 'rubble') {
        if (!b._shot) this._ballistic(b.x - 112, b.y - 93, x, GROUND - 13, 1.2, a, 1, 76);
      }
      b._shot = 1;
    }
    _updateBoss(dt) {
      const b = this.boss,
        p = this.player;
      b.timer += dt;
      b.animTime += dt;
      b.hurt = Math.max(0, b.hurt - dt);
      b.weakHit = Math.max(0, finite(b.weakHit) - dt);
      if (b.dead) {
        if (b.timer >= (b.mini ? 1.5 : 2.35)) this._afterBoss(b);
        return;
      }
      if (b.family === 'squad') {
        const team = this.enemies.filter((e) => e.elite && !e.dead);
        b.hp = team.reduce((sum, e) => sum + e.hp, 0);
        if (!team.length) this._damageBoss(1, { squad: true });
        for (const e of team) {
          e.x = clamp(e.x, b.left + 44, b.left + 685);
          if (e.role === 'commander') for (const q of team) q.order = this.time + 0.25;
        }
        return;
      }
      if (b.family === 'lara') b.y = 354 + Math.sin(b.animTime * 1.85) * 27;
      if (b.family === 'patrol' || b.family === 'frigate') b.y = GROUND + Math.sin(b.animTime * 2) * 7;
      if (b.phase < b.phases.length && b.hp <= b.maxHp * (1 - b.phase / b.phases.length) + 0.001) {
        b.phase++;
        b.attackIndex = 0;
        b.firstAttack = false;
        this._bossState('recover', 1.15);
        this.projectiles = this.projectiles.filter((q) => q.team === 'player');
        this.hazards = [];
        if (['diana', 'napf'].includes(b.family)) {
          const deck = this.platforms.find((s) => s.arena && !s.fallAt);
          if (deck) deck.fallAt = this.time + 0.84;
        }
        const part = b.parts.find((v) => v.hp > 0);
        if (part && !['lara', 'diana', 'digger'].includes(b.family)) this._breakPart(b, part);
        this._emit('bossPhase', { family: b.family, x: b.x, y: b.y - 110, phase: b.phase });
        return;
      }
      if (b.state === 'enter') {
        if (b.timer >= b.duration && b.x < this.cameraX + this.viewWidth) this._nextBossAttack();
        return;
      }
      if (b.state === 'aim') {
        b.telegraph = clamp(b.timer / b.duration, 0, 1);
        if (b.timer >= b.duration) this._bossState('attack', b.attack === 'leap' ? 1.2 : 1.1);
        return;
      }
      if (b.state === 'recover') {
        if (b.family !== 'lara') b.y = lerp(b.y, GROUND, Math.min(1, dt * 9));
        b.x = lerp(b.x, b.home, Math.min(1, dt * 4));
        if (b.timer >= b.duration) this._nextBossAttack();
        return;
      }
      if (b.state !== 'attack') return;
      if (b.timer > 0.38) {
        b.firstAttack = true;
        b.phaseGuard = false;
      }
      const left = b.left;

      if (b.attack === 'mg') {
        if (
          b._shot < (b.parts.some((q) => q.hp === 0 && ['Bugkanone', 'Kanone', 'Lafette'].includes(q.name)) ? 3 : 6) &&
          b.timer >= b._shot * 0.17
        ) {
          const lower = b._shot % 2,
            y = b.y - (lower ? 76 : 112),
            x = b.x - (lower ? 105 : 153),
            a = Math.atan2(b._aimY - y, b._aimX - x);
          this._projectile({
            x,
            y,
            vx: Math.cos(a) * 290,
            vy: Math.sin(a) * 290,
            r: 6,
            kind: 'bolt',
            team: 'enemy',
            life: 3,
            damage: 1,
          });
          b._shot++;
          this._emit('enemyShoot', { x, y, family: b.family, weapon: 'mg' });
        }
      } else if (b.attack === 'ketchup') {
        if (b._shot < 3 && b.timer >= b._shot * 0.28) {
          this._ballistic(b.x - 60, b.y - 155, b._aimX + (b._shot - 1) * 90, GROUND - 10, 0.95, 'ketchup', 1, 58);
          b._shot++;
          this._emit('enemyShoot', { x: b.x, y: b.y - 145, family: b.family, weapon: 'rocket' });
        }
      } else if (b.attack === 'press') {
        if (!b._shot) {
          b._shot = 1;
          this._hazard('press', clamp(b._aimX, left + 55, left + 890), GROUND - 100, 100, 200, 0.75, 0.25);
        }
      } else if (b.attack === 'ram') {
        const distance = b.parts.some((q) => q.name === 'Motor' && q.hp === 0)
          ? 178
          : Math.min(340, Math.min(this.viewWidth, 960) - 330);
        b.x = b._startX - distance * Math.sin(clamp(b.timer / b.duration, 0, 1) * Math.PI);
        if (overlaps({ x: b.x - 145, y: GROUND - 48, w: 145, h: 48 }, body(p, 5))) this._hurtPlayer(1, b.x);
      } else if (b.attack === 'slam') {
        if (!b._shot) {
          b._shot = 1;
          this._hazard('slam', b.x - 130, GROUND - 50, 95, 100, 0.38, 0.25);
          const wave = this._hazard('wave', b.x - 145, GROUND - 11, 30, 23, 0.55, 2.5);
          if (wave) wave.vx = -285;
        }
      } else if (b.attack === 'screw') {
        if (b._shot < 4 && b.timer >= b._shot * 0.18) {
          const x = b.x - 80,
            y = b.y - 115,
            a = Math.atan2(b._aimY - y, b._aimX - x) + (b._shot - 1.5) * 0.1;
          this._projectile({
            x,
            y,
            vx: Math.cos(a) * 260,
            vy: Math.sin(a) * 260,
            r: 9,
            kind: 'screw',
            team: 'enemy',
            life: 3,
            damage: 1,
          });
          b._shot++;
          this._emit('enemyShoot', { x, y, family: b.family, weapon: 'screw' });
        }
      } else if (b.attack === 'leap') {
        const q = clamp(b.timer / b.duration, 0, 1),
          dest = clamp(b._aimX + 130, left + 280, b.left + 795);
        b.x = lerp(b._startX, dest, q);
        b.y = GROUND - Math.sin(q * Math.PI) * 135;
        if (q > 0.92 && !b._landed) {
          b._landed = true;
          this._emit('explosion', { x: b.x, y: GROUND, size: 55, kind: 'landing' });
          const wave = this._hazard('wave', b.x - 135, GROUND - 11, 30, 23, 0, 2.2);
          if (wave) wave.vx = -285;
        }
      } else if (b.attack === 'stamp') {
        if (!b._shot) {
          b._shot = 1;
          this._hazard('stamp', clamp(b._aimX, left + 48, left + 860), GROUND - 100, 80, 200, 0.86, 0.22);
          if (b.phase === 2)
            this._hazard('stamp', clamp(b._aimX + 165, left + 48, left + 860), GROUND - 100, 75, 200, 1.12, 0.22);
        }
      } else if (b.attack === 'paper') {
        if (b._shot < 5 && b.timer >= b._shot * 0.21) {
          const x = b.x - 115,
            y = b.y - 100,
            a = Math.atan2(b._aimY - y, b._aimX - x) + ((b._shot % 3) - 1) * 0.08;
          this._projectile({
            x,
            y,
            vx: Math.cos(a) * 275,
            vy: Math.sin(a) * 275,
            r: 8,
            kind: 'paper',
            team: 'enemy',
            life: 3,
            damage: 1,
          });
          b._shot++;
          this._emit('enemyShoot', { x, y, family: b.family, weapon: 'paper' });
        }
      } else if (b.attack === 'summon') {
        if (!b._shot) {
          b._shot = 1;
          if (this.enemies.filter((e) => !e.dead).length < 2) {
            const role = b.phase === 1 ? 'officer' : 'runner';
            const target = p.x > left + 320 ? p.x - 165 : Math.min(p.x + 190, this.mission.length - 350);
            this._queueArrival([role], { index: -1, groupIndex: 1, spawned: 0 }, 'drop', target + 110);
          }
          this._hazard('stamp', clamp(b._aimX, left + 55, left + 890), GROUND - 80, 76, 160, 1.1, 0.2);
        }
      } else this._machineAttack(b, p, dt);
      if (b.timer >= b.duration) this._bossState('recover', b.phase === 1 ? 1.35 : 1.05);
    }
    // SUCHANKER: ECHTE_BOSS_SCHWACHSTELLEN — bounds are shared with rendering.
    getBossWeakspot() {
      const b = this.boss;
      if (!b) return null;
      const r =
        b.family === 'martin'
          ? { x: b.x - 25, y: b.y - 91, w: 53, h: 50 }
          : b.family === 'diana'
            ? { x: b.x - 45, y: b.y - 99, w: 91, h: 31 }
            : { x: b.x - 39, y: b.y - 130, w: 80, h: 65 };
      return { ...r, open: !!b.weakOpen && !b.dead, family: b.family };
    }
    _bossShotHit(q, x, y) {
      const b = this.boss;
      if (!b || b.dead || b.family === 'squad' || q.hitIds?.has(b.id)) return null;
      // Look ahead only to decide whether the silhouette has an opening along
      // this ray. Damage is always resolved on the current, uncut segment.
      const farX = x + q.vx * q.life,
        farY = y + q.vy * q.life;
      let opening = null;
      const consider = (bounds, part) => {
        const hit = rectContact(q.x, q.y, farX, farY, q.r, bounds);
        if (hit && (!opening || hit.t < opening.t || (hit.t === opening.t && part?.name < opening.part?.name)))
          opening = { t: hit.t, bounds, part };
      };
      for (const part of b.parts)
        if (part.hp > 0) consider({ x: b.x + part.x - 21, y: b.y + part.y - 21, w: 42, h: 42 }, part);
      const spot = this.getBossWeakspot();
      if (spot.open) consider(spot, null);
      const hit = rectContact(q.x, q.y, x, y, q.r, opening?.bounds || bossArmor(b));
      return hit && { ...hit, part: opening?.part, weakpoint: opening?.bounds === spot };
    }
    // SUCHANKER: ERSTER_KONTAKT. Compare t on the same segment, including the
    // barrel. Exact ties: cover, frontal shield, then immutable target ID.
    _shotContact(q, x, y, barrel = false) {
      const friendly = q.team === 'player',
        low = Math.min(q.x, x) - q.r,
        high = Math.max(q.x, x) + q.r,
        terrain = terrainContact(this, q.x, q.y, x, y, q.r, 'shot', true);
      let first = null;
      const add = (hit, type, target, priority = 2) => {
        if (friendly && type !== 'terrain') {
          // A wide body behind Ted can enclose the pivot and even the entire
          // barrel. Stay clear until exit. A later ricochet can hit it again.
          if (hit?.t !== 0) q.exiting?.delete(target.id);
          else if (q.exiting?.has(target.id)) return;
          else if (barrel) {
            const r = hit.shape;
            if ((r.x + r.w / 2 - q.x) * (x - q.x) + (r.y + r.h / 2 - q.y) * (y - q.y) <= 0) {
              if (q.hitIds) (q.exiting ??= new Set()).add(target.id);
              return;
            }
          }
        }
        if (!hit) return;
        if (first && hit.t > first.t) return;
        if (first && hit.t === first.t) {
          if (priority > first.priority || (priority === first.priority && target.id >= first.target.id)) return;
        }
        first = { ...hit, type, target, priority };
      };
      if (terrain) {
        const wall = this.props.find((o) => o.id === terrain.shape.id && o.type === 'wall');
        if (!wall) add(terrain, 'terrain', terrain.shape, 0);
        else if (shootable(wall) && !q.hitIds?.has(wall.id)) add(terrain, 'prop', wall, 0);
      }
      const contact = (target, shrink = 0) => {
        if (target.x + target.w / 2 < low || target.x - target.w / 2 > high || q.hitIds?.has(target.id)) return null;
        return rectContact(q.x, q.y, x, y, q.r, body(target, shrink));
      };
      for (const prop of this.props) {
        if (!shootable(prop) || !!q.underground !== (prop.y > GROUND)) continue;
        const cover = ['metal', 'crate', 'wall', 'car'].includes(prop.type);
        if (friendly || cover) add(contact(prop), 'prop', prop, cover ? 0 : 2);
      }
      if (friendly) {
        for (const e of this.enemies) {
          if (e.dead || e.hidden || !!q.underground !== (e.routeId === 'underground')) continue;
          const hit = contact(e, 3);
          if (!hit) {
            q.exiting?.delete(e.id);
            continue;
          }
          hit.blocked = e.role === 'shield' && ['sentry', 'walk', 'aim', 'enter'].includes(e.state) &&
            (q.x - e.x) * e.dir > 0;
          add(hit, 'enemy', e, hit.blocked ? 1 : 2);
        }
        if (this.boss && !q.underground) add(this._bossShotHit(q, x, y), 'boss', this.boss);
      } else if (!!q.underground === !!this.player.underground) {
        add(contact(this.player, this.player.vehicle ? 0 : 7), 'player', this.player);
      }
      if (first) {
        first.x = lerp(q.x, x, first.t);
        first.y = lerp(q.y, y, first.t);
      }
      return first;
    }
    _breakPart(b, part) {
      part.hp = 0;
      this._bonus(225, b.x + part.x, b.y + part.y, 'BAUTEIL');
      this._emit('explosion', { x: b.x + part.x, y: b.y + part.y, size: 58, kind: 'part' });
      if (part.name === 'Kühler') b.overheat = this.time + 5;
    }
    _damageBoss(damage, hit = {}) {
      const b = this.boss;
      if (!b || b.dead || (b.family === 'squad' && !hit.squad)) return;
      let part = hit.part || b.parts.find((v) => v.hp > 0 && Math.hypot(hit.x - b.x - v.x, hit.y - b.y - v.y) < 41);
      if (!part && hit.weapon === 'blast') part = b.parts.find((v) => v.hp > 0);
      if (part && part.hp > 0) {
        part.hp -= damage;
        if (part.hp <= 0) this._breakPart(b, part);
      }
      const weakpoint = !!hit.weakpoint && b.weakOpen,
        shield = b.family === 'lara' && b.parts.some((q) => q.hp > 0);
      const mult = weakpoint ? 1.9 : b.phase === b.phases.length ? 1.08 : 0.79;
      // Each stage completes a readable telegraph before it can be destroyed.
      const protectedPhase = b.family !== 'squad' && !b.firstAttack;
      const limit = b.maxHp * (1 - b.phase / b.phases.length) + (protectedPhase ? 1 : 0);
      b.phaseGuard = protectedPhase && b.hp <= limit + 1;
      const dealt = Math.max(0, Math.min(b.hp - limit, damage * mult * (shield ? 0.52 : 1)));
      b.hp = Math.max(limit, b.hp - dealt);
      b.hurt = weakpoint ? 0.13 : 0.085;
      b.weakHit = weakpoint ? 0.15 : finite(b.weakHit);
      this.score += Math.ceil(dealt);
      this.player.nova = clamp(this.player.nova + dealt * 0.00055, 0, 1);
      if (weakpoint || damage > 50) this.hitStop = 0.027;

      this._emit('hit', {
        x: finite(hit.x, b.x - 80),
        y: finite(hit.y, b.y - 90),
        target: 'boss',
        silent: !!hit.silent,
        family: b.family,
        damage: dealt,
        weapon: hit.weapon || 'blast',
        material: 'metal',
        weakpoint,
        blocked: false,
        armored: !weakpoint,
      });
      if (b.hp <= 0) {
        b.dead = true;
        b.state = 'defeated';
        b.timer = 0;
        b.telegraph = 0;
        this.hazards = [];
        this.enemies = [];
        this.projectiles = [];
        this.score += b.mini ? 2000 : 5000;
        if (b.family !== 'squad') this.stats.vehicles++;
        this.player.proud = 2;
        this.hitStop = 0.055;
        this.player.invulnerable = 5;
        this._emit('bossDefeat', { family: b.family, x: b.x, y: b.y - 90 });
      }
    }
    _damageEnemy(e, damage, projectile = {}, hit = {}) {
      if (e.dead || e.hidden) return;
      const weapon = projectile.kind || 'pistol',
        blocked = !!hit.blocked,
        armored = e.armor > 0 && !(e.role === 'exo' && projectile.y < e.y - 65);
      if (e.field > this.time) damage *= 0.38;
      if (armored) {
        e.armor -= damage;
        damage *= 0.46;
        if (e.armor <= 0)
          this._emit('explosion', { x: finite(hit.x, e.x), y: finite(hit.y, e.y - 43), size: 24, kind: 'armor' });
      }
      if (weapon === 'ice') e.frozen = this.time + 1.45;
      if (weapon === 'acid') {
        e.burnFromRoof = projectile.fromRoof;
        e.acid = true;
        e.burnTime = 1.8;
        e.burnTick = 0.12;
      }
      if (weapon === 'arc') {
        let from = e;
        const used = new Set([e]);
        for (let i = 0; i < 3; i++) {
          const next = this.enemies.find(
            (q) => !used.has(q) && !q.hidden && !q.dead && Math.hypot(q.x - from.x, q.y - from.y) < 186
          );
          if (!next) break;
          this.fx.push({ from, to: next, until: this.time + 0.2, kind: 'arc' });
          this._damageEnemy(next, damage * 0.6, { kind: 'chain', fromRoof: projectile.fromRoof }, { silent: true });
          used.add(next);
          from = next;
        }
      }

      if (weapon === 'flame' && !blocked) {
        e.burnFromRoof = projectile.fromRoof;
        e.burnTime = 1.05;
        e.burnTick = Math.min(e.burnTick, 0.22);
      }
      if (weapon === 'shotgun' && !blocked && e.state !== 'enter')
        e.knockbackV = clamp(e.knockbackV + Math.sign(projectile.vx || e.x - this.player.x) * 44, -170, 170);
      e.hp -= damage;
      e.hurt = weapon === 'shotgun' ? 0.15 : 0.1;
      this._emit('hit', {
        target: 'enemy',
        family: e.family,
        role: e.role,
        x: finite(hit.x, e.x),
        y: finite(hit.y, e.y - e.h * 0.5),
        silent: !!hit.silent,
        damage,
        weapon,
        material: blocked ? 'shield' : armored ? 'metal' : 'flesh',
        blocked,
        shield: blocked,
        side: blocked ? e.dir : undefined,
      });
      if (e.hp <= 0) {
        e.hp = 0;
        e.dead = true;
        e.state = 'dead';
        e.stateTime = 0;
        e.vx = e.dir * -90;
        this.kills++;
        if (projectile.fromRoof && projectile.fromRoof === this.opening?.crossing)
          this.opening.crossing.defended = true;
        this.combo = this.time < this.comboUntil ? this.combo + 1 : 1;
        this.comboUntil = this.time + 3.5;
        this.stats.maxCombo = Math.max(this.combo, this.stats.maxCombo);
        this.score += 25 * (this.combo - 1);
        if (e.role === 'biker' || e.entry?.kind === 'skiff') this.stats.vehicles++;
        this.score += 100 + (e.role === 'shield' ? 60 : 0);
        this.player.nova = clamp(this.player.nova + 0.027, 0, 1);
        this._emit('enemyDown', {
          x: e.x,
          y: e.y - 40,
          family: e.family,
          role: e.role,
          kind: projectile?.kind || 'pistol',
        });
        if (this._rand() < 0.2) this._addPickup(this._rand() < 0.52 ? 'ammo' : 'nova', e.x, e.y - 18, { ttl: 24 });
      }
    }
    _hurtPlayer(damage, sourceX, hit = {}) {
      const p = this.player;
      if (p.invulnerable > 0 || this.boss?.dead || this.state === 'defeat' || this.state === 'victory') return;
      if (p.shield && !p.vehicle) {
        p.shield = false;
        p.invulnerable = 1.25;
        this._emit('shieldBreak', { x: finite(hit.x, p.x), y: finite(hit.y, p.y - 35) });
        return;
      }
      if (p.vehicle) {
        p.vehicle.hp -= damage;
        this.vehicle.hp = p.vehicle.hp;
        p.invulnerable = 0.95;
        if (p.vehicle.hp <= 0) this._exitVehicle(true);
      } else {
        p.hp = Math.max(0, p.hp - damage);
        this.damageTaken += damage;
        p.invulnerable = 1.8;
      }
      if (p.hp === 1) this._say('low', 3);
      p.hurtTime = 0.22;
      this._emit('hit', { target: 'player', x: finite(hit.x, p.x), y: finite(hit.y, p.y - 35), damage, sourceX });
      if (p.hp <= 0) this._finish(false);
    }
    _damageProp(prop, damage, weapon = 'pistol', hit = {}) {
      if (prop.destroyed) return;
      prop.hp -= damage;
      prop.hurt = 0.1;
      prop.stage = Math.min(3, Math.floor((1 - prop.hp / prop.maxHp) * 4));
      this._emit('hit', {
        target: 'prop',
        x: finite(hit.x, prop.x),
        y: finite(hit.y, prop.y - prop.h * 0.5),
        silent: !!hit.silent,
        breaking: prop.hp <= 0,
        damage,
        weapon,
        material: propMaterial(prop),
      });
      if (prop.hp > 0) return;
      prop.destroyed = true;
      this.score += 35;
      this._emit('propBreak', { x: prop.x, y: prop.y - prop.h * 0.5, kind: prop.type });
      const { type, x, y } = prop;
      if (prop.secret && !this.flags.secrets.includes(prop.id)) {
        this.flags.secrets.push(prop.id);
        this._bonus(600, x, y - 80, prop.secret);
        this._say('secret', 2);
        if (W[prop.reward]) this._addPickup('weapon', x, y - 24, { weapon: prop.reward, ttl: Infinity });
        else this._addPickup(prop.reward, x, y - 24, { ttl: Infinity });
      }
      if (type === 'wall') {
        const wall = this.solids.find((q) => q.id === prop.id);
        if (wall) wall.blockActors = wall.blockGrenades = wall.blockShots = false;
        // The breached wall reveals a walk-in alcove and a second, jumpable shelf.
        this.platforms.push({
          id: prop.id + '-loft',
          type: 'girder',
          x: x - 26,
          y: y - 93,
          startX: x - 26,
          startY: y - 93,
          w: 124,
          h: 12,
          oneWay: true,
          blockActors: true,
          blockShots: false,
          blockGrenades: true,
        });
        this._addPickup('nova', x + 56, y - 122, { ttl: Infinity });
      }
      if (type === 'switch') this._useSwitch(prop);
      if (type === 'power') {
        this.flags.powerOff = true;
        this.hazards = this.hazards.filter((h) => h.kind !== 'laser');
        this._emit('notice', { label: 'STROM AUS · LASER OFFLINE' });
      }
      if (type === 'brace' || type === 'scaffold') {
        const platform = this.platforms.find((s) => !s.gone && s.x < x + 120 && s.x + s.w > x - 90);
        if (platform) platform.fallAt = this.time + 0.42;
      }
      if (type === 'pipe') this._hazard('steam', x, y - 68, 55, 136, 0.54, 1.6);
      if (type === 'car' || type === 'barrel') {
        if (type === 'car') {
          this.stats.vehicles++;
          const roof = this.platforms.find((s) => s.type === 'carRoof' && Math.abs(s.x - x) < 90);
          if (roof) {
            roof.gone = true;
            roof.blockActors = roof.blockShots = roof.blockGrenades = false;
          }
        }
        if (weapon === 'barrel' || weapon === 'car') this._bonus(240, x, y - 50, 'KETTE');
        this._explode(x, y - 25, type === 'car' ? 143 : 116, 90, 'player', type);
      }
      if (type === 'cage') {
        this.rescued++;
        this.rescueChain++;
        this._bonus(800, x, y - 50, 'RETTUNG');
        this.player.nova = clamp(this.player.nova + 0.15, 0, 1);
        const crew = prop.crew ? WORLD.freeCrew(this.world) : 0;
        if (crew === 2)
          this.hazards = this.hazards.filter(h => h.kind !== 'spark' || h.x !== this.world.bypass.spark);
        this._emit('rescue', { x, y: y - 22, crew });
        this._say('rescue', 2);
        this._addPickup('shield', x + 35, y - 20, { ttl: 60 });
      }
      if (type === 'fridge') for (let i = -1; i <= 1; i++) this._addPickup('ammo', x + 35 * i, y - 24);
      if (prop.loot) this._addPickup(prop.loot.type, x, y - 20, { ...prop.loot, ttl: 90 });
    }

    _explode(x, y, radius, damage, team, kind, hit = {}) {
      if (radius > 95) {
        this.player.startle = 0.27;
        this.hitStop = 0.032;
      }
      this._emit('explosion', { x, y, size: radius, kind, team });
      if (team === 'player') {
        // The direct impact is already proven. A door or a wall can be wider
        // than the splash radius, and its own solid must not shield its centre.
        const impact = (target) => hit.target === target ? hit : { silent: true };
        for (const e of this.enemies)
          if (
            !e.dead &&
            !e.hidden &&
            (hit.target === e || (Math.hypot(e.x - x, e.y - e.h * 0.4 - y) < radius + e.w * 0.35 &&
              this._clearShot(x, y, e.x, e.y - e.h * 0.4)))
          )
            this._damageEnemy(e, damage, { kind, fromRoof: hit.fromRoof }, impact(e));
        const b = this.boss;
        if (
          b &&
          !b.dead &&
          sweep(x, y, x, y, radius, { x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h }) &&
          this._clearShot(x, y, clamp(x, b.x - b.w / 2, b.x + b.w / 2), clamp(y, b.y - b.h, b.y))
        ) {
          const spot = this.getBossWeakspot(),
            weakpoint = spot.open && (hit.weakpoint || overlaps({ x: x - 8, y: y - 8, w: 16, h: 16 }, spot));
          this._damageBoss(damage, { ...impact(b), x, y, weapon: kind, weakpoint });
        }
        for (const q of this.props)
          if (
            shootable(q) &&
            (hit.target === q || (Math.hypot(q.x - x, q.y - q.h * 0.5 - y) < radius &&
              this._clearShot(x, y, q.x, q.y - q.h * 0.5)))
          )
            this._damageProp(q, damage, kind, impact(q));
      } else {
        const p = this.player;
        if (hit.target === p || (hit.type !== 'prop' && sweep(x, y, x, y, radius * 0.68, body(p, 8)) &&
            this._clearShot(x, y, p.x, p.y - p.h * 0.4)))
          this._hurtPlayer(1, x, hit.target === p ? hit : {});
      }
    }
    _travelShot(q, x, y, barrel = false) {
      // Every continuation either spends one bounce or adds a new hit ID.
      // The old segment ends at the impact, never at the intended endpoint.
      while (true) {
        const hit = this._shotContact(q, x, y, barrel);
        if (!hit) {
          q.x = x;
          q.y = y;
          return;
        }
        q.x = hit.x;
        q.y = hit.y;
        const { type, target } = hit;
        hit.silent = !!q.sounded;
        q.sounded = true;
        if (type === 'terrain' || (type === 'prop' && q.team === 'enemy')) {
          this._emit('hit', {
            target: 'terrain', x: q.x, y: q.y, weapon: q.kind, silent: hit.silent,
            material: type === 'prop' ? propMaterial(target) : target.glass ? 'glass' : hit.material,
          });
          if (q.kind === 'plasma' && (q.bounces || 0) < 3) {
            q.bounces = (q.bounces || 0) + 1;
            const normal = q.vx * hit.nx + q.vy * hit.ny,
              remaining = Math.hypot(x - q.x, y - q.y) / Math.hypot(q.vx, q.vy);
            q.vx -= 2 * normal * hit.nx;
            q.vy -= 2 * normal * hit.ny;
            q.x += hit.nx * 0.001;
            q.y += hit.ny * 0.001;
            x = q.x + q.vx * remaining;
            y = q.y + q.vy * remaining;
            barrel = false;
            continue;
          }
        } else if (q.team === 'player') {
          q.hitIds.add(target.id);
          if (!q.scoredHit) {
            this.hits++;
            q.scoredHit = true;
          }
          if (!q.explosive) {
            if (type === 'enemy') {
              this._damageEnemy(target, q.damage * (hit.blocked ? 0.16 : 1), q, hit);
              if (q.pierce > 0) {
                q.pierce--;
                continue;
              }
            } else if (type === 'boss') this._damageBoss(q.damage, { ...hit, weapon: q.kind });
            else this._damageProp(target, q.damage, q.kind, hit);
          }
        } else if (!q.explosive) this._hurtPlayer(1, q.x, hit);
        q.life = 0;
        if (q.explosive) {
          q.detonated = true;
          this._explode(q.x, q.y, q.explosive, q.damage, q.team, q.kind, { ...hit, fromRoof: q.fromRoof });
        }
        return;
      }
    }
    _updateProjectiles(dt) {
      for (const q of this.projectiles) {
        if (q.life <= 0) continue;
        if (q.kind === 'grenade') {
          GRENADE.step(q, dt, this);
          if (q.bounceHit?.speed > 80)
            this._emit('grenadeBounce', {
              x: q.x,
              y: q.y,
              material: q.bounceHit.material,
              strength: clamp(q.bounceHit.speed / 650, 0, 1),
            });
        } else {
          const step = Math.min(q.life, q.team === 'enemy' && this.player.slow > 0 ? dt * 0.48 : dt);
          q.life -= step;
          q.vy += q.gravity * step;
          this._travelShot(q, q.x + q.vx * step, q.y + q.vy * step);
        }
        if (q.life <= 0 && q.explosive && !q.detonated)
          this._explode(q.x, q.y, q.explosive, q.damage, q.team, q.kind, { fromRoof: q.fromRoof });
        if (q.y < -720 || q.y > this.world.tunnel.floor + 70 || q.x < 0 || q.x > this.mission.length + 80)
          q.life = 0;
      }
    }
    _hazard(kind, x, y, w, h, warn, active) {
      if (this.hazards.filter((v) => !v.done).length >= 8) return null;
      const a = {
        id: this._id('hazard'),
        kind,
        x,
        y,
        w,
        h,
        timer: 0,
        duration: Math.max(0.01, warn),
        stage: warn > 0 ? 'warn' : 'active',
        activeDuration: active,
        vx: 0,
        done: false,
        touched: false,
      };
      if (warn <= 0) a.duration = active;
      this.hazards.push(a);
      this._emit('warning', { x, y, kind });
      return a;
    }
    _updateHazards(dt) {
      for (const h of this.hazards) {
        if (h.done) continue;
        h.timer += dt;
        if (h.stage === 'warn' && h.timer >= h.duration) {
          h.stage = 'active';
          h.timer = 0;
          h.duration = h.activeDuration;
          this._emit('hazardImpact', { x: h.x, y: h.y, kind: h.kind });
        }
        if (h.stage === 'active') {
          h.x += h.vx * dt;
          if (!h.touched && overlaps({ x: h.x - h.w / 2, y: h.y - h.h / 2, w: h.w, h: h.h }, body(this.player, 7))) {
            h.touched = true;
            this._hurtPlayer(1, h.x);
          }
          if (h.timer >= h.duration) h.done = true;
        }
      }
    }
    _addPickup(type, x, y, more = {}) {
      const q = { id: this._id('pickup'), type, x, y, baseY: y, ttl: 90, age: 0, delay: 0, ...more };
      this.pickups.push(q);
      return q;
    }
    // SUCHANKER: WAFFEN_BEWUSST_AUFHEBEN — E chooses; movement never swaps guns.
    _refreshNearWeapon() {
      const p = this.player;
      this.nearWeapon = null;
      if (p.vehicle) return;
      let best = 104;
      for (const q of this.pickups) {
        if (q.type !== 'weapon' || q.weapon === p.weapon || q.ttl <= 0 || q.delay > 0) continue;
        const dy = p.y - 30 - q.y,
          d = Math.hypot(p.x - q.x, dy);
        if (Math.abs(dy) < 70 && d < best) {
          best = d;
          this.nearWeapon = q;
        }
      }
    }
    _updatePickups(dt) {
      const p = this.player;
      for (const q of this.pickups) {
        q.ttl -= dt;
        q.age += dt;
        q.delay = Math.max(0, q.delay - dt);
        if (q.ttl <= 0 || q.delay > 0) continue;
        const dy = p.y - 30 - q.y,
          dx = p.x - q.x,
          dist = Math.hypot(dx, dy);
        if (q.type === 'weapon' && q.weapon !== p.weapon) continue;
        if (!!p.underground !== q.y > GROUND + 10 && Math.abs(p.y - q.y) > 90) continue;
        if (q.type === 'heal' && p.hp >= p.maxHp && !p.vehicle) continue;
        if (dist < (p.magnet > 0 ? 280 : 94) && Math.abs(dy) < 72) {
          q.x += dx * Math.min(1, dt * 7);
          q.y += dy * Math.min(1, dt * 7);
        }
        if (dist < 42 && Math.abs(dy) < 65) {
          this._takePickup(q);
          q.ttl = 0;
        }
      }
      this.pickups = this.pickups.filter((q) => q.ttl > 0).slice(-70);
      this._refreshNearWeapon();
    }
    _takePickup(q) {
      const p = this.player;
      if (q.type === 'weapon') {
        const key = W[q.weapon] ? q.weapon : 'mg';
        if (p.weapon === key) p.ammo = Math.min(500, p.ammo + (q.ammo || W[key].ammo));
        else {
          if (p.weapon !== 'pistol' && p.ammo > 0)
            this._addPickup('weapon', p.x - p.facing * 55, p.y - 22, {
              weapon: p.weapon,
              ammo: p.ammo,
              ttl: 15,
              delay: 1.2,
              swapped: true,
            });
          p.weapon = key;
          p.ammo = q.ammo || W[key].ammo;
          p.switching = 0.42;
          p.charge = 0;
          p.reload = 0;
          this._say('weapon');
        }
      } else if (q.type === 'ammo') {
        if (p.weapon === 'pistol') {
          p.weapon = 'mg';
          p.ammo = 100;
        } else p.ammo = Math.min(500, p.ammo + Math.ceil(W[p.weapon].ammo * 0.55));
      } else if (q.type === 'heal') {
        if (p.vehicle) p.vehicle.hp = Math.min(p.vehicle.maxHp, p.vehicle.hp + 2);
        else p.hp = Math.min(p.maxHp, p.hp + 1);
      } else if (q.type === 'grenade') p.grenades = Math.min(12, p.grenades + 2);
      else if (q.type === 'shield') p.shield = true;
      else if (q.type === 'nova') p.nova = clamp(p.nova + 0.18, 0, 1);
      else if (q.type === 'overdrive') p.overdrive = 8;
      if (POWER[q.type]) p[q.type === 'grenades' ? 'grenadesXL' : q.type] = q.type === 'slow' ? 6 : 12;
      if (!q.swapped) {
        this.score += 50;
        this.stats.items++;
      }
      this._emit('pickup', { x: q.x, y: q.y, pickup: q.type, weapon: q.weapon });
    }
    _updateCamera(dt) {
      const p = this.player,
        b = this.boss,
        dir = p.moveFacing || 1,
        base = this.baseWidth;
      const z = b ? Math.min(1, base / 960) : p.vehicle ? 0.87 : this.cue?.camera === 'lead' ? 0.91 : 1;
      const rate = 1 - Math.exp(-6 * dt);
      this.zoom = lerp(this.zoom, z, rate);
      this.viewWidth = base / this.zoom;
      const fraction = dir < 0 ? 0.59 : p.vehicle ? 0.27 : 0.34;
      const ahead = clamp(p.vx * 0.16, -65, 65);
      const target = b ? b.left - (this.viewWidth - 960) * 0.5 : p.x - this.viewWidth * fraction + ahead;
      this.cameraX = lerp(this.cameraX, clamp(target, 0, Math.max(0, this.mission.length - this.viewWidth)), rate);
      const height = 540 / this.zoom;
      const top = p.underground
        ? p.y - height * 0.64
        : Math.min(0, GROUND - height * 0.765, p.y - height * 0.58 + (p.climbing ? -36 : 0));
      this.cameraY = lerp(this.cameraY, top, 1 - Math.exp(-7 * dt));
      this.cameraY = Math.min(this.cameraY, p.y - 105);
    }
    _finish(won) {
      if (this.state === 'victory' || this.state === 'defeat') return;
      this.state = won ? 'victory' : 'defeat';
      this.player.anim = won ? 'victory' : 'defeat';
      this.player.vx = 0;
      this.player.vy = 0;
      const accuracy = this.shots ? Math.min(100, Math.round((this.hits / this.shots) * 100)) : 0;
      if (this.mission.id === 'chefetage') this.flags.challenge = !this.flags.alarm;
      const merit =
        45 +
        this.rescueChain * 5 +
        this.flags.secrets.length * 5 +
        Math.min(14, this.stats.maxCombo * 2) +
        Math.max(0, 20 - this.damageTaken * 2) +
        accuracy * 0.13 +
        Math.max(0, 9 - (this.time - 90) / 10);
      this.result = {
        won,
        missionId: this.mission.id,
        time: this.time,
        score: this.score,
        kills: this.kills,
        rescued: this.rescued,
        rescueChain: this.rescueChain,
        accuracy,
        rank: !won ? '—' : merit >= 96 ? 'S' : merit >= 84 ? 'A' : merit >= 73 ? 'B' : merit >= 62 ? 'C' : 'D',
        damageTaken: this.damageTaken,
        ...this.stats,
        secrets: [...this.flags.secrets],
        challenge: this.flags.challenge,
        openingRoute: this.opening?.completed || null,
        rooftop: !!(won && this.opening?.rooftop),
        quip: QUIPS.win[Math.floor(this._rand() * QUIPS.win.length)],
      };
      this._emit(won ? 'victory' : 'defeat', {
        x: this.player.x,
        y: this.player.y,
        result: this.result,
        missionId: this.mission.id,
      });
    }
  }
  root.METAL_MISSIONS = M;
  root.METAL_WEAPONS = W;
  root.METAL_ROLES = ROLES;
  root.METAL_MUZZLE = MUZZLE;
  root.METAL_GRENADE = GRENADE;
  root.MetalGame = MetalGame;
  if (typeof module !== 'undefined' && module.exports)
    module.exports = {
      MetalGame,
      METAL_MISSIONS: M,
      METAL_WEAPONS: W,
      METAL_ROLES: ROLES,
      METAL_MUZZLE: MUZZLE,
      METAL_GRENADE: GRENADE,
      sweep,
    };
})(typeof window !== 'undefined' ? window : globalThis);

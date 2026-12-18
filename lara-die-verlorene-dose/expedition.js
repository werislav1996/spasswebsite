import { sanctuaries, trials, buildSanctuary, buildSluices } from './sanctuaries.js';
// Coordinates in metres. North is +z on the plan and -Z in Three.js.
export const chapters = [
  [
    'Trainingsvilla',
    'Schweiz · Freies Training',
    'Haus & Garten',
    'Hindernisparcours',
    'Schatzkammer',
    0x825439,
    0xb8d6cd,
  ],
  [
    'Teds geheimer Keller',
    'Schweiz · Villa am See',
    'Bibliothek',
    'Weinkeller',
    'Kartenarchiv',
    0x905335,
    0x354547,
  ],
  [
    'Das Geheimnis der Alpen',
    'Berner Oberland · 2860 m',
    'Gletscherbach',
    'Berghütte',
    'Lawinensteig',
    0x7595a6,
    0xb4dcec,
  ],
  [
    'Der Tempel der neun Leben',
    'Smaragdwald · Südkamm',
    'Lianenhof',
    'Halle der Neun',
    'Wurzelheiligtum',
    0x617455,
    0x53918a,
  ],
  [
    'Die versunkene Stadt',
    'Binnenmeer · Westufer',
    'Tauchglocke',
    'Schleusenhäuser',
    'Flutkammer',
    0x397777,
    0x1d646c,
  ],
  [
    'Die Pyramide des Futternapfs',
    'Wüste · Tal der Schatten',
    'Sonnenhof',
    'Grab der Schreiber',
    'Goldene Maske',
    0xc68c51,
    0xf4c598,
  ],
  [
    'Die vergessene Festung',
    'Nordgrat · Zitadelle',
    'Zugbrücke',
    'Kerker',
    'Geheimes Archiv',
    0x737078,
    0x948d9d,
  ],
  [
    'Die Stadt der Katzen',
    'Unterwelt · Basaltpalast',
    'Kristallkanal',
    'Markt der Pfoten',
    'Königssteg',
    0x405065,
    0x213452,
  ],
  [
    'Die Dose der ewigen Fütterung',
    'Innerstes Heiligtum',
    'Sternengewölbe',
    'Herz der Maschine',
    'Thronsaal',
    0x846347,
    0x372830,
  ],
  ...sanctuaries,
];
export const lastChapter = chapters.length - 1;
export const collectionSize = lastChapter * 5;
// Each row defines the lock, its position, exit, inscription/target and the local hazard.
export const routes = [
  [],
  [
    ['lever', -7, 10, 0, 0],
    ['block', 4, 38, 5, 1],
    ['cat', -4, 59, -5, 0],
  ],
  [
    ['gear', 6, 15, -5, 2, 'ice'],
    ['rope', -6, 34, 0, 2, 'swing'],
    ['timer', 3, 61, 2, 13, 'rock'],
  ],
  [
    ['symbols', -6, 15, 4, 1, 'swing'],
    ['block', -6, 38, -5, 1, 'column'],
    ['cat', 6, 59, 1, 0, 'fire'],
  ],
  [
    ['flood', 5, 12, -4, 0],
    ['gear', -7, 38, 4, 3, 'wall'],
    ['drain', -4, 59, 0, 0, 'fall'],
  ],
  [
    ['mirror', -6, 14, 0, 2, 'fire'],
    ['symbols', 6, 36, 5, 2, 'fall'],
    ['combine', 0, 61, -3, 0, 'blade'],
  ],
  [
    ['rope', -6, 14, 5, 3, 'wall'],
    ['timer', 4, 38, 0, 14, 'blade'],
    ['lever', 7, 60, -4, 1, 'swing'],
  ],
  [
    ['drain', -6, 12, 4, 0],
    ['cat', 6, 37, -4, 0, 'column'],
    ['mirror', -5, 60, 0, 3, 'blade'],
  ],
  [
    ['combine', 4, 14, -4, 0, 'fire'],
    ['gear', -5, 37, 4, 4, 'wall'],
    ['guardian', 0, 61, 0, 0, 'blade'],
  ],
  ...trials,
];
export const glyphs = ['☀', '☾', '♢', '♧'];
export const names = {
  lever: 'Bücherhebel',
  block: 'Wappenstein',
  cat: 'Teds Durchlass',
  gear: 'Uhrwerk',
  rope: 'Gegengewicht',
  timer: 'Sanduhr',
  symbols: 'Mondrelief',
  flood: 'Flutventil',
  drain: 'Ablassventil',
  mirror: 'Sonnenspiegel',
  combine: 'Gebrochenes Siegel',
  guardian: 'Tempelwächter',
  bells: 'Glockenspiel',
  duet: 'Doppelwaage',
};
export const treasures = [
  'Goldene Fischgräte',
  'Antike Futterdose',
  'Katzenstatuette',
  'Historisches Burgerrezept',
  'Expeditionstagebuch',
];
export const discovery = [
  '',
  'Eine Pfote im Familienwappen. Der Keller gehörte einst zum Orden der Neun.',
  'Die erste Steinkatze blickt genau zum südlichen Pass.',
  'Neun Priester hielten hier abwechselnd die Nachtwache.',
  'Hinter den Schleusen ist die Stadt noch voller Luft.',
  'Die Maske sammelt das Licht für eine einzige Dose.',
  'Die Ritter bewachten das Rezept für ein ewiges Abendessen.',
  'Das Porträt des Königs sieht Ted verdächtig ähnlich.',
  'Kein Schatz für einen König. Ein Vorrat für alle hungrigen Katzen.',
  'Eine Wurzel hat die Schleuse aufgebrochen. Unter den Blättern liegt ein Hafen.',
  'Die Flut trug die Tempelglocken bis zum Kloster am Pass.',
  'Jede Glocke ist aus einer einzigen leeren Dose gegossen.',
  'Ein Prisma wirft den Schatten einer Pyramide an die Höhlendecke.',
  'Auf der Waage wiegt eine einzige Katze so viel wie ein Steinblock. Ted bestreitet das.',
  'Die erste Dose war ein Versprechen. Kein Kater sollte allein zu Abend essen.',
];
import { buildMonastery } from './monastery.js';
import { buildCaverns } from './caverns.js';
import { buildJourney } from './journey.js';
export function layout(id, version = 2) {
  const walls = [],
    items = [],
    climbs = [],
    pools = [],
    props = [],
    gates = [],
    traps = [],
    areas = [],
    locks = [],
    enemies = [];
  const add = (x, z, w, d, top, base = -2, type = 'floor', extra = {}) => {
    const b = { x, z, w, d, top, base, type, ...extra };
    walls.push(b);
    return b;
  };
  const wall = (x, z, w, d, h = 7, base = 0, type = 'wall') => add(x, z, w, d, h, base, type);
  const prop = (kind, x, z, y = 0, s = 1, a = 0) => props.push({ kind, x, z, y, s, a });
  const item = (kind, x, z, y = 0, k = 0, label = '') => items.push({ kind, x, z, y, k, label });
  const climb = (type, x, z, top, base = 0) => climbs.push({ type, x, z, top, base });
  const water = (x, z, w, d, low, high, k = -1) => pools.push({ x, z, w, d, low, high, k });
  const area = (name, x, z, w, d) => areas.push({ name, x, z, w, d });
  const entry = (x, z, min, max, k, h = 7) => {
    wall((min + x - 2) / 2, z, x - 2 - min, 1, h);
    wall((max + x + 2) / 2, z, max - x - 2, 1, h);
    wall(x, z, 4, 1, h, 4, 'lintel');
    if (k !== null) gates.push(add(x, z, 4, 0.56, 4, 0, 'gate', { k }));
  };
  const bound = (width, len) => {
    wall(0, -0.5, width + 2, 1);
    wall(0, len + 0.5, width + 2, 1);
    for (const s of [-1, 1]) wall(s * (width / 2 + 0.5), len / 2, 1, len);
  };
  const statue = (x, z, s = 1) => {
    prop('cat', x, z, 0, s);
    wall(x, z, 1.75 * s, 1.45 * s, 3.3 * s, 0, 'statue');
  };
  // Keep the original builders reachable for unversioned saves, including mid-jump positions.
  if (version >= 2 && id !== 0 && id !== 4) {
    const level = {
      id,
      walls,
      items,
      props,
      gates,
      areas,
      climbs,
      pools,
      traps,
      locks,
      enemies,
      custom: true,
    };
    const build = id === 11 ? buildMonastery : id === 12 ? buildCaverns : buildJourney;
    build(
      Object.assign(level, {
        wall,
        add,
        climb,
        water,
        area,
        item,
        prop,
        entry,
        statue,
        bound,
        routes: routes[id],
        meta: chapters[id],
      })
    );
    return level;
  }
  if (!id) {
    bound(42, 54);
    add(0, 12, 42, 24, 0);
    add(0, 46, 42, 16, 0);
    add(-12, 31, 18, 14, 0);
    add(16, 31, 10, 14, 0);
    add(4, 31, 14, 14, -3, -4);
    add(4, 25.25, 14, 2.5, 0);
    water(4, 32.25, 14, 11.5, -0.23, -0.23);
    for (let i = 0; i < 6; i++) add(0, 26.9 + i * 0.8, 4, 0.8, -0.42 * (i + 1), -3, 'step');
    for (const x of [-7, 7])
      for (const [z, d] of [
        [2, 4],
        [12, 8],
        [21, 6],
      ])
        wall(x, z, 0.45, d, 4);
    for (const x of [-14, 14]) entry(x, 12, x - 7, x + 7, null, 4);
    entry(0, 24, -21, 21, null, 4);
    entry(-14, 45, -21, -7, -1, 4);
    wall(-7, 49.5, 0.5, 9, 4);
    for (const [name, x, z, w, d] of [
      ['Eingangshalle', 0, 6, 14, 12],
      ['Bibliothek', -14, 6, 14, 12],
      ['Wohnzimmer', 0, 18, 14, 12],
      ['Küche', 14, 6, 14, 12],
      ['Garage', 14, 18, 14, 12],
      ['Kellergewölbe', -14, 18, 14, 12],
      ['Garten', -12, 31, 18, 14],
      ['Swimmingpool', 4, 31, 14, 14],
      ['Kletterhalle', -14, 41.5, 14, 7],
      ['Hindernisparcours', 6, 46, 26, 16],
      ['Schatzkammer', -14, 49.5, 14, 9],
    ])
      area(name, x, z, w, d);
    add(-14, 3, 12, 5, 3.1, 2.85, 'wood');
    climb('ladder', -14, 5.5, 3.1);
    climbs.at(-1).side = -1;
    wall(-17, 9, 4, 0.92, 3, 0, 'statue');
    wall(-11, 9, 4, 0.92, 3, 0, 'statue');
    prop('shelf', -17, 9);
    prop('shelf', -11, 9);
    item('secret', -18, 8, 0, 0, 'Lockeren Buchrücken drücken');
    prop('sofa', -3, 18);
    prop('fridge', 16, 5);
    prop('car', 15, 18);
    prop('crate', -12, 18);
    prop('crate', -16, 20);
    for (const [x, z, w, d, h] of [
      [-3, 18, 4, 1.5, 0.75],
      [16, 5, 1.5, 1.4, 2.4],
      [15, 18, 3, 5, 1.5],
      [-12, 18, 1.6, 1.6, 1.6],
      [-16, 20, 1.6, 1.6, 1.6],
    ])
      wall(x, z, w, d, h, 0, 'statue');
    item('martin', 14, 5, 0, 0, 'Mit Martin reden');
    item('diana', 12, 18, 0, 0, 'Mit Diana reden');
    item('note', -14, 2, 3.1, 0, 'Dachboden · Klettertipps');
    item('note', -11, 18, 0, 1, 'Keller · Blocktraining');
    for (let i = 0; i < 3; i++) {
      add(-18 + i * 4, 42, 3.8, 2.2, 2.9);
      climb(['ladder', 'rope', 'wall'][i], -18 + i * 4, 40.9, 2.9);
    }
    item('start', -4, 40, 0, 0, 'Parcours starten');
    item('finish', 16, 51, 1.8, 0, 'Zielglocke läuten');
    add(0, 44, 4, 4, 2.6);
    add(4, 48, 2.3, 3, 2.6);
    add(9, 48, 7, 0.85, 2.6, 2.24, 'beam');
    add(15, 50, 5, 5, 1.8);
    add(17, 44, 5, 1, 3, 1.05, 'lintel');
    add(17, 40, 3, 3, 2.4);
    climb('wall', 17, 38.5, 2.4);
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) prop('tree', s * 18, 26 + j * 5, 0, 1.2);
    for (let i = 0; i < 5; i++) prop('display', -19 + i * 2.5, 52);
    for (const [x, z] of [
      [-5, 4],
      [5, 4],
      [-17, 15],
      [17, 14],
      [-18, 48],
      [-10, 48],
      [0, 22],
    ])
      prop('torch', x, z);
    locks.push({ kind: 'block', x: -16, z: 15, k: 0, n: 1 });
    item('block', -16, 15, 0, 0, 'Übungsstein');
    return { id, walls, items, props, gates, areas, climbs, pools, traps, locks, enemies };
  }
  if (id >= 9) {
    const l = { id, walls, items, props, gates, areas, climbs, pools, traps, locks, enemies };
    buildSanctuary(id, { ...l, wall, add, climb, water, area, item, prop, entry, statue });
    return l;
  }
  const length = id === 8 ? 100 : 78;
  // Two lateral sanctuaries branch off the principal route. Their entrances open
  // on different sides so the locks cannot be bypassed.
  wall(0, -0.5, 32, 1);
  wall(0, length + 0.5, 32, 1);
  const wings = [
    [],
    ['Familiengruft', 'Speicher'],
    ['Eisgrotte', 'Aussichtshütte'],
    ['Orchideenaltar', 'Brunnen der Neun'],
    ['Korallenhöhle', 'Luftkammer'],
    ['Königinnengrab', 'Sonnenarchiv'],
    ['Wachturm', 'Lastenaufzug'],
    ['Fischmarkt', 'Kanalpalast'],
    ['Vorraum des Orakels', 'Sternenbrücke'],
  ][id];
  const wingAreas = [];
  for (const [j, sign] of [-1, 1].entries()) {
    const z = j ? 28.4 : 17.15;
    if (!j) wall(sign * 15.5, (z - 1.65) / 2, 1, z - 1.65, 7, id === 4 ? -5 : 0);
    else {
      wall(15.5, 7, 1, 14, 7, id === 4 ? -5 : 0);
      if (id === 4) wall(15.5, 16, 1, 4, 0, -5);
      wall(15.5, 18 + (z - 19.65) / 2, 1, z - 19.65);
      wall(15.5, 16, 1, 4, 7, 4, 'lintel');
      gates.push(add(15.5, 16, 0.56, 4, 4, 0, 'gate', { k: -2, side: true }));
    }
    if (id === 4) {
      // The canal mouths lead back into the central halls, never behind a locked main door.
      const mouth = j ? 64.6 : 36.5;
      for (const [from, to] of [
        [z + 1.65, mouth - 2],
        [mouth + 2, length],
      ])
        wall(sign * 15.5, (from + to) / 2, 1, to - from, 7, -5);
      wall(sign * 15.5, mouth, 1, 4, 7, 4, 'lintel');
    } else wall(sign * 15.5, (length + z + 1.65) / 2, 1, length - z - 1.65);
    wall(sign * 15.5, z, 1, 3.3, 7, 3.3, 'lintel');
    for (const a of [-1, 1]) {
      if (id === 4 && a === 1) {
        const mouth = j ? 21 : -18;
        for (const [from, to] of [
          [j ? 15.5 : -29, mouth - 2],
          [mouth + 2, j ? 29 : -15.5],
        ])
          wall((from + to) / 2, z + 4.35, to - from, 0.7, 6, -4);
        wall(mouth, z + 4.35, 4, 0.7, 6, 4, 'lintel');
      } else wall(sign * 22.25, z + a * 4.35, 13.5, 0.7, 6, -4);
      prop('torch', sign * 16.7, z + a * 1.32);
    }
    wall(sign * 29.3, z, 0.6, 9.4, 6, -4);
    const high = id === 6 && j,
      basin = (id === 4 || id === 7) && !j,
      bridge = j && [2, 7, 8].includes(id);
    let y = 0;
    if (high) {
      add(17.5, z, 5, 8, 0);
      add(21.5, z, 3, 8, 0, -0.46, 'lift');
      add(26, z, 6, 8, 3.7);
      y = 3.7;
    } else if (basin) {
      add(-17.5, z, 5, 8, 0, id === 4 ? -4 : -2);
      add(-24.5, z, 9, 8, -3.1, -4);
      water(-24.5, z, 9, 8, -0.24, -0.24);
      y = -3.1;
      for (const a of [-1, 1]) wall(-23, z + 2.75 * a, 1.6, 2.5, 3.5, -3.1);
      wall(-23, z, 1.6, 3, 3.5, -1.23, 'lintel');
      for (let i = 0; i < 6; i++) add(-20.4 - i * 0.8, z - 2.9, 0.8, 1.95, -0.42 * (i + 1), -3.1, 'step');
    } else if (bridge) {
      add(17.5, z, 5, 8, 0);
      add(22.4, z, 4.8, 1.14, 0, -0.31, 'beam');
      add(26.9, z, 4.2, 8, 0);
      for (const a of [-1, 1])
        for (let i = 0; i < 3; i++) prop('crystal', 21 + i * 1.6, z + 2.8 * a, -3, 1.3);
    } else if (!j && [1, 5].includes(id)) {
      add(-17.5, z, 5, 8, 0);
      for (let i = 0; i < 6; i++) add(-20.4 - i * 0.8, z, 0.8, 8, -0.39 * (i + 1), -3.4, 'step');
      y = -2.34;
      add(-26.9, z, 4.2, 8, y, -4);
    } else {
      add(sign * 22, z, 14, 8, 0);
      if ((!j && id === 3) || (j && id === 1)) {
        add(sign * 26.5, z, 5, 6, 2.48);
        y = 2.48;
      }
    }
    item('relic', sign * 26.3, z, y, j + 1);
    if (j) item('panel', 28, z - 1.7, y, 0, 'Lose Steinpfote drücken');
    for (const a of [-1, 1]) {
      const style = ['', 'shelf', 'peak', 'tree', 'crystal', 'idol', 'column', 'crystal', 'cat'][id];
      prop(
        style,
        sign * 27,
        z + 2.85 * a,
        y,
        id === 2 ? 0.51 : id === 3 ? 0.71 : 0.82,
        (-sign * Math.PI) / 2
      );
    }
    if (id === 2 && j) prop('hut', 27, z + 3, 0, 0.64);
    if ([1, 4, 5, 6, 7, 8].includes(id)) wall(sign * 22.5, z, 13, 8, 6.5, 6.12, 'roof');
    wingAreas.push({ name: wings[j], x: sign * 22.5, z, w: 13, d: 8 });
  }
  for (const [k, [kind, x, z, gx, n, hazard]] of routes[id].entries()) {
    const start = 23 * k,
      end = start + 22,
      mid = start + 11,
      side = Math.sign(x) || 1;
    const lock = { kind, x, z, k, n, gx, end };
    locks.push(lock);
    area(chapters[id][k + 2], 0, mid, 30, 23);
    entry(gx, end, -15, 15, k, 9);
    const wet = ['drain', 'flood'].includes(kind);
    if (wet) {
      add(0, start + 3, 30, 7, 0, id === 4 ? -5 : -2);
      add(0, start + 19.5, 30, 7, 0, id === 4 ? -5 : -2);
      add(0, start + 11.25, 30, 9.5, -3.6, -5);
      water(0, start + 11.25, 30, 9.5, -3.1, 0.1, k);
      for (const sign of [-1, 1]) {
        add(sign * 10, start + 11.25, 3, 9.5, 0.38, -3.6, 'bridge');
        wall(sign * 6, start + 9, 6, 0.9, 2.7, -1.6, 'lintel');
        prop('arch', sign * 6, start + 9, -3.6);
      }
      add(0, start + 12, 3, 3, -0.4, -3.6);
      climb('ladder', 0, start + 16, 0, -3.6);
      climb('wall', 12.5, start + 16, 0, -3.6);
      climb('ladder', -2, start + 6.5, 0, -3.6);
      climbs.at(-1).side = -1;
      item(kind, x, z, -3.6, k);
    } else {
      const ledge =
        (k === 0 && id !== 1) ||
        (k === 1 && [1, 3, 5, 6, 7].includes(id)) ||
        (k === 2 && [2, 4, 8].includes(id));
      if (ledge) {
        const tall = 2.65,
          lane = [0, -4, 4, 0][(id + k) % 4];
        add(0, start + 3.75, 30, 8.5, 0);
        const offset = [0, 0, 0, -5.7, 0, 4.9, -4.8, 0, 2.9][id];
        add(offset, start + 9.5, 30 - Math.abs(offset) * 2, 3, tall);
        if (offset)
          add(-Math.sign(offset) * (15 - Math.abs(offset)), start + 9.5, Math.abs(offset) * 2, 3, 0);
        if (id === 6 && k === 0) {
          add(0, 14.6, 30, 7.2, 0);
          add(gx, 20.35, 3.96, 4.3, 0, -0.34, 'drawbridge');
          for (const sign of [-1, 1]) add(sign * 12.75, 20.35, 4.5, 4.3, 0);
        } else add(0, start + 16.75, 30, 11.5, 0);
        climb(['ladder', 'rope', 'wall'][(id + k) % 3], lane, start + 8, tall);
        // Gold lip can be caught from any approach, even away from the climbing route.
        add(-10, start + 12, 3, 2, 1.3);
        add(10, start + 12, 3, 2, 1.3);
        if (id === 2 || id === 6 || id === 7) {
          const a = id === 6 && k === 0 ? -4 : gx;
          add(a, start + 14, 2.35, 6, tall, 2.32, 'bridge');
          for (const s of [-1, 1]) prop('rail', a + s * 1.12, start + 14, tall);
        }
        if (id === 2 && k === 0)
          for (let j = 0; j < 6; j++) add(10, 11.45 + j * 0.9, 3, 0.9, 2.3 - j * 0.39, 0, 'slide');
      } else {
        add(0, mid, 30, 23, 0);
        const q = kind === 'lever' ? -side * 11 : -side * 9;
        add(q, mid - 2, 5, 5, 2.7);
        climb((id + k) % 2 ? 'ladder' : 'rope', q, mid - 4.5, 2.7);
        add(q, mid + 5, 4, 4, 2.7);
        add(q, mid + 1.75, 1, 3, 2.7, 2.3, 'beam');
      }
      item(kind, x, z, 0, k);
    }
    if (kind === 'cat') {
      lock.hatch = { x, z };
      wall(x - 1.7, z + 1.8, 2.6, 0.6, 3);
      wall(x + 1.7, z + 1.8, 2.6, 0.6, 3);
      wall(x, z + 1.8, 0.8, 0.6, 3, 0.76, 'lintel');
      prop('paw', x, z + 3.1);
    }
    if (kind === 'gear' && id !== 4) item('cog', -side * 9, start + 5, 0, k, 'Bronzerad nehmen');
    if (kind === 'combine') {
      item('half', -10, start + 5, 0, k, 'Linke Siegelhälfte');
      item('half2', 9, start + 17, 0, k, 'Rechte Siegelhälfte');
    }
    if (kind === 'guardian') for (const s of [-1, 1]) item('pylon', s * 8, z - 2, 0, s, 'Energie ableiten');
    if (kind === 'mirror')
      prop('crystal', x + Math.sin((n * Math.PI) / 4) * 5, z + Math.cos((n * Math.PI) / 4) * 5, 1);
    if (kind === 'lever') item('lever2', -x, z + 5, 0, k, 'Zweiter Hebel');
    if (hazard) traps.push({ type: hazard, x: gx, z: end - 3, k });
    if (hazard === 'rock')
      for (const j of [-2, -1, 1, 2])
        traps.push({ type: 'avalanche', x: gx + j * 2.6, z: end - 3, k, delay: Math.abs(j) * 0.66 });
    if (id > 1 && k === 1)
      enemies.push({
        type: ['', '', 'wolf', 'stone', 'beetle', 'rival', 'machine', 'cat', 'machine'][id],
        x: 0,
        z: end - 5,
        k,
      });
    for (const s of [-1, 1]) {
      prop('torch', gx + s * 2.7, end - 1.1);
      prop('column', s * 13.6, start + 3);
      wall(s * 13.6, start + 3, 1.55, 1.55, 8, 0, 'statue');
      if (!wet) statue(s * 12.5, end - 2, 1.2);
    }
    const style = ['', 'shelf', 'peak', 'tree', 'tower', 'pyramid', 'tower', 'crystal', 'idol'][id];
    for (let j = 0; j < 6; j++) {
      const s = j % 2 === 0 ? 1 : -1;
      const v = start + 4 + Math.floor(j / 2) * 6;
      if (Math.abs(v - (s < 0 ? 17 : 28)) > 6 && !(id === 4 && s > 0 && v > 28))
        prop(
          style,
          s * (id === 1 ? 14.42 : 23 + (j % 3) * 2),
          v,
          0,
          id === 1 ? 1 : 2 + (j % 3),
          (-s * Math.PI) / 2
        );
    }
    if (id === 1 && k === 0) {
      prop('rug', 0, mid);
      prop('shelf', 5, mid + 1);
      wall(5, mid + 1, 4, 1, 3, 0, 'statue');
    }
    if (id === 2) {
      prop('falls', 13, mid);
      if (k === 1) {
        prop('hut', 12, mid + 2);
        wall(12, mid + 2, 5, 4, 3, 0, 'statue');
      }
    }
    if (id === 3) {
      for (const s of [-1, 1]) {
        prop('tree', s * 11, mid + 1, 0, 1.65);
        prop('vine', s * 9, mid - 1);
      }
    }
    if (id === 4) prop('ruin', 12, mid, -3.6);
    if (id === 5) prop('idol', 0, end + 1, 7, 2.2);
    if (id === 6) prop('battlement', 0, end, 9);
    if (id === 7) {
      prop('crystal', 10, mid, 1, 2);
      prop('crystal', -12, mid + 4, 1, 2);
    }
    if (id === 8) prop('arch', 0, mid, 3, 2);
  }
  // One crawl vault and four side finds per chapter.
  const sx = id % 2 ? 1 : -1;
  wall(10 * sx, 4, 4, 0.6, 3, 1.02, 'lintel');
  wall(12.25 * sx, 2, 0.5, 4, 3);
  wall(7.75 * sx, 2, 0.5, 4, 3);
  item('relic', 10 * sx, 1.6, 0, 0);
  areas.push(...wingAreas);
  // A clue in the second wing opens the earlier eastern wall.
  const vault = [
    '',
    'Buchbinderei',
    'Firnbalkon',
    'Wurzelgang',
    'Perlentreppe',
    'Schattenloge',
    'Rüstkammer',
    'Pfotensteg',
    'Sternwarte',
  ][id];
  area(vault, 22.5, 16, 13, 8);
  add(18, 16, 6, 8, 0);
  for (const j of [-1, 1]) wall(22.5, 16 + j * 4.4, 13, 0.8, 7, -4);
  wall(29.5, 16, 1, 9, 7, -4);
  add(26.5, 16, 5, 8, 0);
  if (id % 2) add(22.5, 16, 3, 0.68, 0, -0.2, 'beam');
  if ([4, 7].includes(id)) {
    add(22.5, 16, 3, 8, -2.5, -4);
    water(22.5, 16, 3, 8, -0.25, -0.25);
  }
  const h = [0, 2.3, 2.8, 3.5, 2, 2.4, 3.1, 2.9, 3.6][id];
  add(26.5, 17.75, 4, 3.5, h);
  climb(['wall', 'ladder', 'rope'][id % 3], 26.5, 16, h);
  prop('torch', 28, 19, h);
  item('cache', 26.5, 18, h, 0, 'Verborgenes Fach öffnen');
  item('relic', -11, 51, 0, 3);
  if (id === 4) buildSluices({ wall, add, climb, water, area, item, prop, gates, climbs });
  else item('relic', 11, 65, 0, 4);
  if (id === 8) {
    add(0, 71.25, 30, 6.5, 0);
    item('open', 0, 72, 0, 0, 'Die goldene Dose öffnen');
    for (let j = 0; j < 5; j++) add([0, 2, 0, -2, 0][j], 76.5 + j * 4, 4, 3.2, 0, -0.6, 'break', { j });
    add(0, 97, 30, 6, 0);
    item('exit', 0, 97, 0, 0, 'Zum Expeditionsteam');
    prop('camp', 0, 98);
  } else {
    add(0, 73, 30, 10, 0);
    item('exit', 0, 73, 0, 0, id === 1 ? 'Schatzkarte bergen' : 'Weiterreisen');
    statue(0, 76, id === 7 ? 3 : 1.5);
  }
  return { id, walls, items, props, gates, areas, climbs, pools, traps, locks, enemies };
}

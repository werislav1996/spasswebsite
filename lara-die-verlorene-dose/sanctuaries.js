// Second expedition. The first eight numeric ids and the five relic slots per chapter stay stable.
export const sanctuaries = [
  [
    'Der überwucherte Tempel',
    'Nebeltal · Wasserfall',
    'Wurzelterrassen',
    'Der Pfotengang',
    'Sonnenlaub',
    0x446548,
    0x214d46,
  ],
  [
    'Die versunkene Katzenstadt',
    'Lagune · Unter dem Riff',
    'Glockenhafen',
    'Pumpenhaus',
    'Hochwasserlinie',
    0x346775,
    0x123957,
  ],
  [
    'Das Kloster der heiligen Dose',
    'Hochpass · Abendrot',
    'Hof der drei Glocken',
    'Refektorium',
    'Beide Sakristeien',
    0x995842,
    0x653449,
  ],
  [
    'Die unterirdischen Kristallhöhlen',
    'Salzsee · 400 m unter Tage',
    'Prismendom',
    'Schwarzer See',
    'Himmelsbohrer',
    0x474d81,
    0x171438,
  ],
  [
    'Die Pyramide des ewigen Hungers',
    'Dünenmeer · Sonnenfinsternis',
    'Mühle der Sonne',
    'Sanduhrschacht',
    'Zwei Gewichte',
    0xb07037,
    0x7e4227,
  ],
  [
    'Die Grabkammer des ersten Katers',
    'Nekropole · Vor der ersten Nacht',
    'Die geteilte Krone',
    'Waage der Seelen',
    'Schrift der Ahnen',
    0x485565,
    0x16202e,
  ],
];
export const trials = [
  [
    ['lever', 0, 'poison'],
    ['cat', 0, 'swing'],
    ['mirror', 2, 'wall'],
  ],
  [
    ['drain', 0, 'fall'],
    ['gear', 3, 'wall'],
    ['timer', 9, 'swing'],
  ],
  [
    ['bells', 0, 'swing'],
    ['block', 3, 'column'],
    ['lever', 0, 'blade'],
  ],
  [
    ['mirror', 1, 'column'],
    ['drain', 0, 'poison'],
    ['gear', 4, 'rock'],
  ],
  [
    ['gear', 2, 'rock'],
    ['timer', 8, 'wall'],
    ['duet', 3, 'fire'],
  ],
  [
    ['combine', 0, 'blade'],
    ['duet', 3, 'fall'],
    ['symbols', 3, 'poison'],
  ],
];
export const crossings = [
  [0, 2, 2, -1, 0],
  [-1, -2, 1, 2, 0],
  [1, 3, 0, -3, -1],
  [-1, 1, 3, 1, -1],
  [0, -3, -1, 2, 1],
  [1, -1, -3, 0, 2],
];
export const returns = [
  'Saatkammer',
  'Lotsenstube',
  'Schreibstube',
  'Geodenherz',
  'Mehlkammer',
  'Kronengruft',
];
export const galleries = [
  'Farnkanzel',
  'Trockendock',
  'Chorempore',
  'Echowarte',
  'Kornspeicher',
  'Archiv der Namen',
];
// Chapter 4. The western overflow links the coral cave to the clockwork.
// The eastern inspection tunnel returns to the air chamber after draining.
export function buildSluices({ wall, add, climb, water, area, item, prop, gates, climbs }) {
  function sluice(x, z, k, side) {
    if (side) add(x, z, 1, 4, 0, -4);
    gates.push(add(x, z, side ? 0.56 : 4, side ? 4 : 0.56, 4, 0, 'gate', { k, side, channel: true }));
  }
  sluice(-18, 21.5, 0, false);
  sluice(-15.5, 36.5, 0, true);
  area('Westüberlauf', -18, 29.75, 4, 17.5);
  add(-18, 22.075, 4, 1.85, 0, -4);
  add(-18, 28, 4, 10, -3.6, -5);
  water(-18, 28, 4, 10, -3.1, 0.1, 0);
  add(-18, 35.75, 4, 5.5, 0, -4);
  wall(-20.35, 30, 0.7, 17.7, 7, -5);
  wall(-18, 38.85, 4, 0.7, 7, -5);
  wall(-18, 27, 4, 1.15, 6.5, -1.48, 'lintel');
  climb('ladder', -18, 23, 0, -3.6);
  climbs.at(-1).side = -1;
  climb('ladder', -18, 33, 0, -3.6);
  item('cog', -18, 29.7, -3.6, 1, 'Bronzerad bergen');
  for (const z of [25, 29.7, 31.8]) prop('crystal', -19.65, z, -3.6, 0.64);
  for (const z of [22.4, 34]) prop('torch', -19.68, z);
  wall(-18, 30, 4, 17.7, 7, 6.6, 'roof');

  sluice(21, 32.75, 2, false);
  sluice(15.5, 64.6, 2, true);
  area('Östlicher Wartungsgang', 21, 49.5, 4, 34.2);
  wall(18.65, 47.5, 0.7, 30.2, 6, -5);
  wall(23.35, 49.5, 0.7, 34.2, 6, -5);
  wall(17.5, 62.25, 3, 0.7, 6, -5);
  wall(19.5, 66.95, 7, 0.7, 6, -5);
  add(21, 33.7, 4, 2.6, 0, -4);
  add(21, 48.5, 4, 27, -2.8, -5);
  water(21, 48.5, 4, 27, -2.65, 0.1, 2);
  add(21, 64.3, 4, 4.6, 0, -4);
  add(17.5, 64.6, 3, 4, 0, -4);
  for (let i = 0; i < 6; i++) {
    for (const z of [35.5 + i, 61.5 - i]) add(21, z, 4, 1, -0.4 * (i + 1), -2.8, 'step');
  }
  // Two inspection baffles alternate sides. The low crossbeam needs a crawl.
  wall(20.2, 44, 2.4, 1, 5, -2.8);
  wall(21.8, 53, 2.4, 1, 5, -2.8);
  wall(21, 48.5, 4, 2, 5, -1.76, 'lintel');
  wall(21, 49.5, 4, 34.2, 6, 5.6, 'roof');
  for (const z of [42, 46, 51, 55]) prop('crystal', 22.7, z, -2.8, 0.8);
  for (const z of [34, 63.4]) prop('torch', 22.6, z);
  item('relic', 21, 55, -2.8, 4);
  // Reversing valves are on dry ground, away from all four closing doors.
  for (const [x, z] of [[7, 18.8], [-10, 32], [8, 49]]) item('pump', x, z, 0, 0);
}

export function buildSanctuary(id, kit) {
  const { wall, add, climb, water, area, item, prop, entry, statue, locks, traps, gates, climbs } = kit;
  const i = id - 9,
    meta = sanctuaries[i],
    sign = [1, -1, -1, 1, 1, -1][i];
  const heights = [3.4, 3.1, 4.2, 3.8, 3.15, 4.55],
    high = heights[i];
  const door = [
    [-3, 4, 0],
    [4, -4, 1],
    [-5, 0, 4],
    [3, 5, -4],
    [-4, 3, 0],
    [0, -5, 3],
  ][i];
  const style = ['tree', 'ruin', 'tower', 'crystal', 'pyramid', 'idol'][i];
  const addClimb = (type, x, z, y, base = 0, side = 1) => {
    climb(type, x, z, y, base);
    climbs.at(-1).side = side;
  };
  wall(0, -0.5, 38, 1, 11);
  wall(0, 113.5, 38, 1, 11);
  // The western archive has a sliding inner door. The eastern gallery overlooks the second lock.
  for (const side of [-1, 1]) {
    const z = side < 0 ? 17 : 43;
    wall(side * 18.5, (z - 2) / 2, 1, z - 2, 11, -5);
    wall(side * 18.5, (115 + z) / 2, 1, 111 - z, 11, -5);
    wall(side * 18.5, z, 1, 4, 11, 4.8, 'lintel');
    add(side * 25, z, 14, 12, 0);
    wall(side * 32.5, z, 1, 13, 9);
    for (const j of [-1, 1]) {
      wall(side * 25, z + j * 6.5, 14, 1, 9);
      prop('torch', side * 20, z + j * 2);
    }
    wall(side * 25, z, 14, 12, 9, 8.6, 'roof');
  }
  for (const j of [-1, 1]) wall(-24, 17 + j * 4, 1, 4, 9);
  wall(-24, 17, 1, 4, 9, 4, 'lintel');
  gates.push(add(-24, 17, 0.56, 4, 4, 0, 'gate', { k: 1, side: true }));
  item('key', -29, 17, 0, 2, 'Sternenschlüssel nehmen');
  item('relic', -21, 21, 0, 1);
  add(26, 43, 7, 6, 3.15);
  addClimb(['rope', 'wall', 'ladder'][i % 3], 26, 40, 3.15);
  item('relic', 29, 44, 3.15, 2);
  // An offset pair of elevated islands makes the first device visible across a broken span.
  add(sign * 8, 10.5, 5, 5, high, -4);
  add(sign * 8, 18.5, 5, 5, high, -4);
  addClimb(['wall', 'ladder', 'rope'][i % 3], sign * 8, 8, high);
  addClimb('ladder', sign * 8, 21, high, id === 10 ? -3.8 : 0, -1);
  for (const j of [-1, 1]) prop('torch', sign * 8 + j * 1.8, 20, high);
  const crawl = -sign * 13;
  wall(crawl, 4, 4.6, 0.7, 3, 1.03, 'lintel');
  for (const j of [-1, 1]) wall(crawl + j * 2.15, 2, 0.4, 4, 3);
  item('relic', crawl, 1.6, 0, 0);
  // The aqueduct has dry perimeter walks, submerged ribs and ladders on both banks.
  function lake(base) {
    add(0, base + 5, 36, 10, 0);
    add(0, base + 26, 36, 8, 0);
    for (const j of [-1, 1]) add(j * 16, base + 16, 4, 12, 0, -4);
    add(0, base + 16, 28, 12, -3.8, -5);
    water(0, base + 16, 28, 12, -3.45, 0.08, base ? 1 : 0);
    for (const j of [-1, 1]) {
      wall(j * 5, base + 14, 6, 0.65, 2.65, -1.45, 'lintel');
      prop('falls', j * 13.3, base + 17, -3.8);
    }
    addClimb('ladder', 0, base + 22, 0, -3.8);
    addClimb('ladder', 0, base + 10, 0, -3.8, -1);
  }
  if (id === 10) lake(0);
  else add(0, 15, 36, 30, 0);
  if (id === 12) lake(30);
  else add(0, 45, 36, 30, 0);
  // Variable third crossing. A thin rope walk returns along the west edge.
  add(0, 64, 36, 8, 0);
  add(0, 80, 36, 12, 0);
  add(-15, 71, 0.64, 6, 0, -0.23, 'beam');
  const stone = [-3, 2, 4, -2, 0, 3][i];
  add(stone, 71, 3.5, 2.85, 0, -0.75, 'bridge');
  if (id === 10 || id === 12) {
    add(0, 71, 36, 6, -3.5, -5);
    water(0, 71, 36, 6, -0.7, -0.7);
    addClimb('wall', 6, 74, 0, -3.5);
    addClimb('ladder', -5, 68, 0, -3.5, -1);
  }
  // The nave, colonnade and tomb have different sightlines and cover.
  if (id === 9) {
    for (const [x, z] of [
      [-9, 11],
      [-8, 20],
      [4, 39],
      [10, 49],
    ]) {
      prop('tree', x, z, 0, 1.48);
      wall(x, z, 1.36, 1.36, 8, 0, 'statue');
      for (let j = 1; j < 4; j++) add(x, z, 1.38 + j * 0.87, 1.38 + j * 0.87, (4 - j) * 0.26);
    }
  }
  if (id === 10) {
    for (const x of [-9, 7])
      for (const z of [38, 50]) {
        prop('column', x, z, 0, 1.33);
        wall(x, z, 2.05, 2.05, 9, 0, 'statue');
      }
    for (const x of [-11, 11]) add(x, 17, 2.3, 2.3, -0.85, -3.8, 'bridge');
  }
  if (id === 11) {
    for (const x of [-4, 4])
      for (const z of [10, 16, 22]) {
        prop('column', x, z, 0, 1.42);
        wall(x, z, 2.28, 2.28, 9.6, 0, 'statue');
      }
    for (const x of [-10, 10]) for (const z of [37, 41]) add(x, z, 6, 1, 0.75);
  }
  if (id === 12) {
    for (const [x, z] of [
      [-9, 11],
      [-5, 18],
      [-12, 20],
      [5, 37],
      [-8, 36],
    ]) {
      prop('geode', x, z);
      wall(x, z, 2.74, 2.74, 5.2, 0, 'statue');
    }
  }
  if (id === 13) {
    for (const x of [-9, -4]) {
      for (let j = 0; j < 4; j++) add(x, 15, 4.45 - j * 0.69, 8 - j * 1.13, 0.37 * (j + 1));
      prop('obelisk', x, 15, 1.48);
      wall(x, 15, 1.4, 1.4, 7.85, 1.48, 'statue');
    }
    for (let j = 0; j < 7; j++) add(7, 38.5 + j, 6, 1, 2.7 - j * 0.39, 0, 'slide');
    traps.push({ type: 'avalanche', x: 0, z: 53, k: 1, delay: 0.5 });
  }
  if (id === 14) {
    for (const x of [-3, 4])
      for (const z of [12, 19]) {
        prop('sarcophagus', x, z);
        wall(x, z, 2.15, 3.95, 1.47, 0, 'statue');
      }
    for (const j of [-1, 1]) {
      wall(j * 10, 38, 6.5, 1, 4);
      prop('idol', j * 10, 38, 4, 1.4);
    }
  }
  // Different side routes, including low tunnels, a traverse and a spiral of cut steps.
  if (id === 9 || id === 14) {
    add(-12, 50, 4, 4, 2.8);
    add(-12, 56, 4, 3, 2.8);
    add(-12, 53.25, 0.75, 2.5, 2.8, 2.5, 'beam');
    addClimb('wall', -12, 48, 2.8);
    item('relic', -12, 56, 2.8, 3);
  } else if (id === 11 || id === 13) {
    for (let j = 0; j < 8; j++) add(-12, 47.5 + j, 5, 1, (j + 1) * 0.4);
    add(-12, 56.6, 5, 3.2, 3.2);
    item('relic', -12, 57, 3.2, 3);
  } else {
    wall(-11, 53.5, 6, 0.9, 4, 1.03, 'lintel');
    for (const j of [-1, 1]) wall(-11 + j * 2.85, 56.75, 0.3, 6.5, 4);
    item('relic', -11, 57, 0, 3);
  }
  add(13, 80.5, 5, 5, 3.25);
  addClimb('rope', 13, 78, 3.25);
  item('relic', 14, 81, 3.25, 4);
  const locations = [
    [
      [8, 19, high],
      [-5, 46, 0],
      [-6, 78, 0],
    ],
    [
      [5, 18, -3.8],
      [-6, 48, 0],
      [-5, 76, 0],
    ],
    [
      [-8, 19, high],
      [-5, 46, 0],
      [-8, 78, 0],
    ],
    [
      [8, 18, high],
      [-5, 48, -3.8],
      [-5, 79, 0],
    ],
    [
      [8, 19, high],
      [-6, 42, 0],
      [-6, 78, 0],
    ],
    [
      [-8, 19, high],
      [-6, 46, 0],
      [0, 79, 0],
    ],
  ][i];
  for (const [k, [kind, n, hazard]] of trials[i].entries()) {
    const [x, z, y] = locations[k],
      gx = door[k],
      end = [30, 60, 86][k],
      start = [0, 30, 60][k];
    const q = { kind, x, z, y, k, n, gx, end, start, needsKey: k === 2 };
    locks.push(q);
    entry(gx, end, -18, 18, k, 11);
    area(meta[2 + k], 0, (start + end) / 2, 36, end - start);
    for (const j of [-1, 1]) {
      prop('torch', gx + j * 2.85, end - 1.3);
      prop(style, j * 16.6, end - 5, 0, id === 13 ? 0.46 : 1.1);
      wall(j * 16.6, end - 5, 1.8, 1.7, 4, 0, 'statue');
    }
    traps.push({ type: hazard, x: gx, z: end - 4.3, k });
    if (kind === 'lever') {
      item('lever', x, z, y, k, 'Ersten Steinriegel lösen');
      if (k === 0) item('lever2', -21, 13, 0, k, 'Wurzelhebel ziehen');
      else {
        // Two separate shrines, each entered from its southern end.
        for (const j of [-1, 1]) wall(j * 5, 80, 0.65, 9, 5);
        item('lever2', 8, 82, 0, k, 'Zweiten Steinriegel lösen');
      }
    } else if (kind === 'bells') {
      for (const [n, [x, z, y]] of [
        [-8, 19, high],
        [9, 17, 0],
        [-21, 13, 0],
      ].entries()) {
        item('bell' + n, x, z, y, k, ['Tiefe Glocke', 'Mittlere Glocke', 'Hohe Glocke'][n]);
      }
    } else if (kind === 'duet' || kind === 'block') item('block', x, z, y, k);
    else item(kind, x, z, y, k);
    if (kind === 'gear')
      item(
        'cog',
        k === 0 ? -21 : k === 1 ? 26 : 8,
        k === 0 ? 13 : k === 1 ? 42 : 65,
        k === 1 ? 3.15 : 0,
        k,
        'Bronzerad nehmen'
      );
    if (kind === 'combine') {
      item('half', -21, 13, 0, k, 'Linke Krone');
      item('half2', 10, 22, 0, k, 'Rechte Krone');
    }
    if (kind === 'cat' || kind === 'duet') {
      const cx = kind === 'cat' ? x : 6;
      if (kind === 'duet') item('cat', cx, z, 0, k);
      q.hatch = { x: cx, z };
      for (const j of [-1, 1]) wall(cx + j * 1.7, z + 1.8, 2.6, 0.6, 3);
      wall(cx, z + 1.8, 0.8, 0.6, 3, 0.76, 'lintel');
      prop('paw', cx, z + 3.1);
    }
    if (kind === 'mirror')
      prop('crystal', x + Math.sin((n * Math.PI) / 4) * 5, z + Math.cos((n * Math.PI) / 4) * 5, y, 1);
  }
  area(returns[i], -25, 17, 14, 12);
  area(galleries[i], 25, 43, 14, 12);
  area(
    ['Fallende Gärten', 'Wellenbrecher', 'Glockenpfad', 'Splittergrat', 'Steinregen', 'Brücke der Ahnen'][i],
    0,
    99.5,
    36,
    27
  );
  // Final escape starts on safe stone. Each fallen span is reset by recovery.
  add(0, 88.5, 36, 5, 0);
  for (const [j, x] of crossings[i].entries()) add(x, 92.8 + 3.7 * j, 3.35, 2.65, 0, -0.63, 'break', { j });
  add(0, 111, 36, 4, 0);
  if (id === 10) {
    add(0, 100, 36, 18, -4.1, -5);
    water(0, 100, 36, 18, -3.9, 0.6, -3);
    addClimb('ladder', -6, 91, 0, -4.1, -1);
    addClimb('wall', 6, 109, 0, -4.1);
  }
  if (id === 11)
    for (const j of [1, 3]) traps.push({ type: 'swing', x: crossings[i][j], z: 92.8 + j * 3.7, k: j % 3 });
  if (id === 13)
    for (const j of [1, 3]) traps.push({ type: 'fall', x: crossings[i][j], z: 92.8 + j * 3.7, k: j % 3 });
  item('exit', 0, 111, 0, 0, id === 14 ? 'Die Grabkammer öffnen' : 'Den Schrein berühren');
  for (const j of [-1, 1]) {
    statue(6 * j, 111, 1.45);
    prop('torch', j * (id === 14 ? 4.8 : 2.5), 110.4);
  }
  if (id === 14) {
    prop('carton', 3.1, 111.4);
    for (const x of [-10, 10]) prop('sarcophagus', x, 111);
  }
}

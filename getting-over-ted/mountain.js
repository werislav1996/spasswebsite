/* Heights and contact profiles in metres. The main route has eight
   traverses. Optional paw holds are numbered separately from resting places. */
(() => {
  'use strict';
  const zones = [
    ['Umzugskeller', 'Stoss die Kellerluke auf', 'Luke offen!', 'Karton'],
    ['Wohnzimmer', 'Drück die Fernbedienung', 'Füsse hoch!', 'Sessel'],
    ['Martins Küche', 'Zieh am Kühlschrankgriff', 'Die Schublade fährt aus!', 'Kühlschrank'],
    ['Dianas Balkon', 'Öffne den Sonnenschirm', 'Schirm auf!', 'Schirm'],
    ['Über Zürich', 'Belaste die Satellitenschüssel', 'Empfang!', 'Schüssel'],
    ['Baustelle', 'Kipp den Kranhebel', 'Der Kran läuft!', 'Kran'],
    ['Schweizer Alpen', 'Läute die Gondelglocke', 'Die Gondel kommt!', 'Gondel'],
    ['Katzenhimmel', 'Berühre das goldene Glöckchen', 'Der Weg ist frei!', 'Glöckchen'],
  ];
  // Legacy route, in its original save order. The area anchors below
  // identify rests, rewards and devices independently of this order.
  const rows = [
    [
      ['parcel', 1.62, 0.98, 1.68, 'boxes', 'card'],
      ['manuals', 3.08, 1.09, 1.42, 'books', 'paper'],
      ['cartons', 1.47, 1.12, 1.37, 'stack', 'card', 'collapse'],
      ['tyre', -0.31, 1.16, 1.57, 'tyre', 'rubber', 'roll'],
      ['trunk', -2.13, 1.14, 1.86, 'chest', 'wood'],
      ['hatch', -3.18, 1.7, 1.52, 'hatch', 'wood', 'deploy'],
      ['atlas', -1.42, 0.74, 1.57, 'books', 'paper'],
      ['rack', 0.38, 1.23, 1.52, 'rack', 'metal'],
      ['carpet', 2.19, 1.24, 2.28, 'carpet', 'cloth'],
    ],
    [
      ['sofa', 0.34, 1.16, 1.69, 'sofa', 'bounce'],
      ['novels', -1.09, 1.37, 1.44, 'books', 'paper'],
      ['lamp', -3.18, 1.14, 1.42, 'lamp', 'metal', 'chandelier'],
      ['tv', -1.54, 1.69, 1.74, 'tv', 'glass', 'trolley'],
      ['shelf', 0.4, 0.85, 1.54, 'shelf', 'wood'],
      ['recliner', 2.21, 1.3, 1.74, 'sofa', 'cloth', 'deploy'],
      ['chair', 3.26, 1.43, 1.22, 'chair', 'leather', 'tip'],
      ['tree', 1.35, 1.29, 1.33, 'catTree', 'cloth'],
      ['landing', -0.7, 1.36, 2.46, 'carpet', 'cloth'],
    ],
    [
      ['skillet', -2.53, 1.38, 1.46, 'pan', 'metal', 'pan'],
      ['toaster', -0.61, 1.27, 1.73, 'toaster', 'bread', 'toast'],
      ['butter', 0.86, 1.39, 1.56, 'butter', 'butter'],
      ['burger', 3.27, 1.27, 1.45, 'burger', 'bounce', 'tip'],
      ['fridge', 1.52, 1.48, 1.68, 'fridge', 'metal'],
      ['drawer', -0.61, 0.96, 1.84, 'drawer', 'wood', 'deploy'],
      ['pan', -2.42, 1.88, 1.62, 'pan', 'metal', 'pan'],
      ['sink', -0.77, 1.42, 1.51, 'sink', 'metal'],
      ['counter', 1.28, 1.42, 2.39, 'counter', 'wood'],
    ],
    [
      ['pot', 3.27, 1.27, 1.32, 'pot', 'stone', 'pot'],
      ['laundry', 1.44, 1.44, 1.23, 'washing', 'cloth', 'wind'],
      ['hammock', -0.68, 1.32, 1.69, 'hammock', 'cloth', 'swing'],
      ['basil', -2.79, 1.29, 1.49, 'herbs', 'soil', 'tip'],
      ['bench', -0.89, 1.51, 1.42, 'bench', 'wood'],
      ['parasol', 1.17, 1.22, 1.76, 'parasol', 'bounce', 'deploy'],
      ['hoist', 3.26, 1.69, 1.21, 'railing', 'metal', 'hoist'],
      ['awning', 1.16, 1.34, 1.42, 'awning', 'cloth', 'wind'],
      ['roof', -0.28, 1.49, 2.11, 'tiles', 'stone'],
    ],
    [
      ['flue', -2.52, 1.36, 1.45, 'chimney', 'stone'],
      ['gutter', -1.05, 1.9, 1.52, 'gutter', 'metal'],
      ['neon', 1.13, 0.9, 1.31, 'sign', 'glass'],
      ['antenna', 3.27, 1.32, 1.21, 'aerial', 'metal', 'orbit'],
      ['dish', 1.25, 1.56, 1.47, 'dish', 'metal', 'tip'],
      ['eaves', -0.52, 1.39, 1.6, 'gutter', 'metal', 'deploy'],
      ['tiles', -2.75, 1.43, 1.56, 'tiles', 'stone', 'roof'],
      ['mast', -1.11, 1.58, 1.27, 'aerial', 'metal', 'wind'],
      ['stack', 1.14, 1.35, 2.14, 'chimney', 'stone'],
    ],
    [
      ['girder', 3.24, 1.44, 1.25, 'beam', 'metal', 'beam'],
      ['pipe', 1.17, 1.37, 1.32, 'pipe', 'stone'],
      ['ladder', -0.94, 1.47, 1.49, 'ladder', 'wood', 'tip'],
      ['loo', -2.89, 1.05, 1.53, 'toilet', 'plastic'],
      ['lever', -1.15, 1.92, 1.58, 'steel', 'metal'],
      ['cargo', 1.04, 1.42, 1.37, 'cargo', 'wood', 'crane'],
      ['beam', 2.65, 1.48, 1.45, 'beam', 'metal', 'beam'],
      ['steel', 1.03, 1.38, 1.28, 'steel', 'metal'],
      ['plank', -1.09, 1.42, 2.24, 'plank', 'wood'],
    ],
    [
      ['ice', -3.24, 1.44, 1.45, 'ice', 'ice', 'glacier'],
      ['sign', -1.26, 1.34, 1.41, 'swiss', 'wood'],
      ['pine', 0.84, 1.56, 1.33, 'pine', 'soil', 'wind'],
      ['bell', 3.06, 1.42, 1.16, 'bell', 'metal', 'swing'],
      ['snow', 1.01, 1.49, 1.56, 'snow', 'snow', 'drift'],
      ['gondola', -1.18, 1.36, 1.49, 'cabin', 'metal', 'ride'],
      ['chalet', -3.22, 1.67, 1.29, 'chalet', 'wood'],
      ['chocolate', -1.11, 1.55, 1.34, 'choc', 'leather', 'seesaw'],
      ['pass', 1.09, 1.52, 2.01, 'snow', 'snow'],
    ],
    [
      ['pillow', 3.18, 1.47, 1.31, 'pillow', 'bounce', 'float'],
      ['mist', 1.11, 1.13, 1.38, 'cloud', 'cloth', 'vapour'],
      ['fish', -0.94, 1.91, 1.49, 'fish', 'metal', 'float'],
      ['moon', -3.25, 1.52, 1.16, 'moon', 'glass'],
      ['scratch', -1.14, 1.54, 1.49, 'catTree', 'cloth'],
      ['star', 1.06, 1.48, 1.44, 'star', 'bounce', 'deploy'],
      ['cloud', 2.58, 1.63, 1.39, 'cloud', 'cloth', 'vapour'],
      ['crown', 1.14, 1.57, 1.1, 'crown', 'metal', 'orbit'],
      ['bed', -1.16, 1.63, 2.48, 'bed', 'cloth'],
    ],
  ];
  const materials = {
    wood: 0.9,
    card: 0.88,
    paper: 0.98,
    rubber: 1,
    cloth: 1,
    soil: 0.95,
    metal: 0.67,
    stone: 0.93,
    glass: 0.46,
    ice: 0.32,
    butter: 0.24,
    leather: 0.72,
    bounce: 0.98,
    plastic: 0.76,
    bread: 0.86,
    snow: 0.86,
  };
  // Grip is the coefficient at the paw. Friction applies to the base of
  // the box. Polished surfaces lose energy per metre along the contour.
  const contacts = Object.fromEntries(
    Object.entries(materials).map(([name, grip]) => [
      name,
      {
        grip,
        friction: 0.113 * grip,
        stick: 0.11 * grip,
        compression: 0,
        bounce: 0,
      },
    ]),
  );
  for (const key of ['card', 'bounce', 'bread']) contacts[key].compression = 0.065;
  contacts.bounce.bounce = 0.63;
  contacts.powder = { ...contacts.snow, grip: 0.62, friction: 0.3, compression: 0.16 };
  contacts.ice = { ...contacts.ice, grip: 0, friction: 0.42, stick: 0, braking: 3.65 };
  const ascent = typeof module !== 'undefined' ? require('./ascent.js') : window.TedAscent;
  const areas = [
    ['cellar', 'carpet', 'tyre', 'trunk', 'hatch'],
    ['lounge', 'landing', 'tv', 'shelf', 'recliner'],
    ['kitchen', 'counter', 'burger', 'fridge', 'drawer'],
    ['balcony', 'roof', 'basil', 'bench', 'parasol'],
    ['zurich', 'stack', 'antenna', 'dish', 'eaves'],
    ['works', 'plank', 'loo', 'lever', 'cargo'],
    ['alps', 'pass', 'bell', 'snow', 'gondola'],
    ['sky', 'bed', 'moon', 'scratch', 'star'],
  ];
  function build(version = 1) {
    const byKey = new Map(),
      rooms = [],
      paths = [];
    const at = (key) => {
      const l = byKey.get(key);
      if (!l) throw Error('Unbekanntes Kletterziel: ' + key);
      return l;
    };
    const ledges = [],
      starts = [],
      bones = [],
      switches = [];
    let y = 0;
    // Redistribute height within a room. Entries, saves and summit stay at the
    // same elevations. These five gaps exceed even a fully extended arm.
    const gaps = { novels: 2.64, butter: 2.78, roof: 2.72, beam: 2.67, cloud: 2.82 };
    function ledge(key, x, top, w, kind, mat, motion, zone, n = 0) {
      if (byKey.has(key)) throw Error('Doppelter Kletterort: ' + key);
      const l = {
        key,
        next: [],
        id: ledges.length,
        x,
        y: top,
        ox: x,
        oy: top,
        w,
        width: w,
        kind,
        mat,
        motion,
        zone,
        n,
        dx: 0,
        dy: 0,
        tilt: 0,
        load: 0,
        open: 1,
        active: true,
        timer: 0,
        broken: 0,
        turn: 0,
        solid:
          {
            rack: 0.14,
            beam: 0.15,
            steel: 0.15,
            pipe: 0.56,
            fridge: 0.28,
            crate: 0.45,
            ladder: 0.135,
            chimney: 0.29,
          }[kind] || 0,
        round: ['pipe', 'tyre'].includes(kind) ? 0.29 : 0,
        fragile: { collapse: 3.9, pot: 3.3, vapour: 2.65, drift: 3.65 }[motion] || 0,
        challenge: Boolean(gaps[key]),
        boost: false,
      };
      byKey.set(key, l);
      ledges.push(l);
      return l;
    }
    ledge('floor', 0, 0, 9, 'floor', 'wood', '', 0).safe = true;
    rows.forEach((arr, zone) => {
      starts.push(y);
      const [key, exit, bone, task, device] = areas[zone];
      const entry = zone ? rooms[zone - 1].exit : 'floor';
      const room = { key, entry, exit, bone, task, device, left: -4.32, right: 4.32 };
      rooms.push(room);
      const total = arr.reduce((sum, row) => sum + row[2], 0);
      const gapRow = arr.find(([name]) => gaps[name]);
      const scale = gapRow ? (total - gaps[gapRow[0]]) / (total - gapRow[2]) : 1;
      for (const [i, [name, x, rise, w, kind, mat, motion]] of arr.entries()) {
        y = Math.round((name === exit ? starts[zone] + total : y + (gaps[name] || rise * scale)) * 100) / 100;
        const l = ledge(name, x, y, w, kind, mat, motion, zone, i + 1);
        if (l.challenge && ledges[l.id - 1].kind !== 'toaster') ledges[l.id - 1].boost = true;
      }
      at(exit).safe = true;
      paths.push([entry, ...arr.map(([name]) => name)]);
    });
    const mainCount = ledges.length - 1;
    const shortcuts = [
      ['sofa', 'shelf', 1.21],
      ['pot', 'bench', 1.03],
      ['ice', 'snow', -1.23],
    ];
    for (const [from, to, x] of shortcuts) {
      const a = at(from),
        b = at(to);
      const l = ledge(from + '-hook', x, (a.y + b.y) / 2, 0.54, 'hook', 'rubber', 'shortcut', a.zone);
      l.shortcut = true;
      l.from = from;
      l.to = to;
    }
    // Three counterweighted hatches. A sideways swing pulls the latch past
    // the mark. The hook carries the paw only, never the bottom of the box.
    const gates = [];
    for (const [from, to, offset, lift, threshold, title] of [
      ['tree', 'landing', 1.06, 1.52, 0.21, 'Schrank geöffnet'],
      ['mast', 'stack', 0.99, 1.64, 0.38, 'Dachluke frei'],
      ['crown', 'bed', 1.15, 1.57, 0.6, 'Sternentor offen'],
    ]) {
      const start = at(from),
        end = at(to),
        exit = end.id,
        index = gates.length;
      const dir = Math.sign(end.x - start.x);
      const hook = ledge(
        to + '-ring',
        start.ox + dir * offset,
        start.oy + lift,
        0.56,
        'pulley',
        'rubber',
        'pulley',
        start.zone,
        0,
      );
      hook.pendulum = true;
      hook.index = index;
      end.gateExit = true;
      end.index = index;
      start.gateStart = index;
      gates.push({
        index,
        key: to + '-gate',
        offset,
        lift,
        start: start.id,
        exit,
        hook: hook.id,
        dir,
        threshold,
        title,
        bottom: start.oy + 2.17,
        open: 0,
      });
    }
    const map = {
      version,
      ledges,
      rooms,
      at,
      byKey,
      paths,
      starts,
      bones,
      switches,
      mainCount,
      gates,
      top: y,
    };
    if (version === 2) ascent.layout(map, ledge);
    else if (version !== 1) throw Error('Unbekannte Karte');
    for (const g of gates) {
      const a = ledges[g.start],
        b = ledges[g.exit],
        pin = ledges[g.hook];
      g.dir = Math.sign(b.ox - a.ox);
      pin.ox = pin.x = a.ox + g.dir * g.offset;
      pin.oy = pin.y = a.oy + g.lift;
      g.bottom = a.oy + 2.17;
    }
    for (const [zone, room] of rooms.entries()) {
      const a = at(room.bone),
        b = at(room.task),
        c = at(room.device);
      const dir = room.boneSide || -Math.sign(b.ox - a.ox) || 1;
      bones.push({ key: room.key + '-bone', zone, x: a.ox + dir * (a.w * 0.5 + 0.73), y: a.oy + 0.72 });
      switches.push({
        key: room.key + '-switch',
        zone,
        id: b.id,
        x: b.ox + (room.side || Math.sign(c.ox - b.ox)) * 0.39,
        y: b.oy + 0.51,
      });
      room.start = starts[zone];
      room.end = at(room.exit).oy;
      room.anchor = at(room.entry).id;
    }
    for (const l of ledges) {
      l.contact = contacts[l.kind === 'powder' ? 'powder' : l.mat];
      if (!l.contact) throw Error('Unbekannte Oberfläche: ' + l.mat);
      l.stage = l.safe && l.key !== 'floor' ? Math.min(rooms.length - 1, l.zone + 1) : l.zone;
      l.fallback = rooms[l.stage].entry;
      l.progress = l.recordY ?? l.oy;
      if (l.shortcut) paths.push([l.from, l.key, l.to]);
    }
    for (const path of paths) {
      let prev;
      for (const key of path) {
        const target = at(key);
        if (prev && !prev.next.includes(target.id)) prev.next.push(target.id);
        prev = target;
      }
    }
    map.higher = (a, b) => ledges[a].progress > ledges[b].progress + 0.001;
    map.farthest = (a, b) => (map.higher(a, b) ? a : b);
    map.summit = at(rooms.at(-1).exit).id;
    map.left = Math.min(...rooms.map((r) => r.left));
    map.right = Math.max(...rooms.map((r) => r.right));
    return map;
  }
  const data = { build, zones, materials, contacts, sample: ascent.sample };
  if (typeof module !== 'undefined') module.exports = data;
  else window.TedMountain = data;
})();

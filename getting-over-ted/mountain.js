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
  // x, rise, width, prop, surface, optional movement. Every ninth object
  // is a natural resting place. Zones alternate direction.
  const rows = [
    [
      [1.62, 0.98, 1.68, 'boxes', 'card'],
      [3.08, 1.09, 1.42, 'books', 'paper'],
      [1.47, 1.12, 1.37, 'stack', 'card', 'collapse'],
      [-0.31, 1.16, 1.57, 'tyre', 'rubber', 'roll'],
      [-2.13, 1.14, 1.86, 'chest', 'wood'],
      [-3.18, 1.7, 1.52, 'hatch', 'wood', 'deploy'],
      [-1.42, 0.74, 1.57, 'books', 'paper'],
      [0.38, 1.23, 1.52, 'rack', 'metal'],
      [2.19, 1.24, 2.28, 'carpet', 'cloth'],
    ],
    [
      [0.34, 1.16, 1.69, 'sofa', 'bounce'],
      [-1.09, 1.37, 1.44, 'books', 'paper'],
      [-3.18, 1.14, 1.42, 'lamp', 'metal', 'chandelier'],
      [-1.54, 1.69, 1.74, 'tv', 'glass', 'trolley'],
      [0.4, 0.85, 1.54, 'shelf', 'wood'],
      [2.21, 1.3, 1.74, 'sofa', 'cloth', 'deploy'],
      [3.26, 1.43, 1.22, 'chair', 'leather', 'tip'],
      [1.35, 1.29, 1.33, 'catTree', 'cloth'],
      [-0.7, 1.36, 2.46, 'carpet', 'cloth'],
    ],
    [
      [-2.53, 1.38, 1.46, 'pan', 'metal', 'pan'],
      [-0.61, 1.27, 1.73, 'toaster', 'bread', 'toast'],
      [0.86, 1.39, 1.56, 'butter', 'butter'],
      [3.27, 1.27, 1.45, 'burger', 'bounce', 'tip'],
      [1.52, 1.48, 1.68, 'fridge', 'metal'],
      [-0.61, 0.96, 1.84, 'drawer', 'wood', 'deploy'],
      [-2.42, 1.88, 1.62, 'pan', 'metal', 'pan'],
      [-0.77, 1.42, 1.51, 'sink', 'metal'],
      [1.28, 1.42, 2.39, 'counter', 'wood'],
    ],
    [
      [3.27, 1.27, 1.32, 'pot', 'stone', 'pot'],
      [1.44, 1.44, 1.23, 'washing', 'cloth', 'wind'],
      [-0.68, 1.32, 1.69, 'hammock', 'cloth', 'swing'],
      [-2.79, 1.29, 1.49, 'herbs', 'soil', 'tip'],
      [-0.89, 1.51, 1.42, 'bench', 'wood'],
      [1.17, 1.22, 1.76, 'parasol', 'bounce', 'deploy'],
      [3.26, 1.69, 1.21, 'railing', 'metal', 'hoist'],
      [1.16, 1.34, 1.42, 'awning', 'cloth', 'wind'],
      [-0.28, 1.49, 2.11, 'tiles', 'stone'],
    ],
    [
      [-2.52, 1.36, 1.45, 'chimney', 'stone'],
      [-1.05, 1.9, 1.52, 'gutter', 'metal'],
      [1.13, 0.9, 1.31, 'sign', 'glass'],
      [3.27, 1.32, 1.21, 'aerial', 'metal', 'orbit'],
      [1.25, 1.56, 1.47, 'dish', 'metal', 'tip'],
      [-0.52, 1.39, 1.6, 'gutter', 'metal', 'deploy'],
      [-2.75, 1.43, 1.56, 'tiles', 'stone', 'roof'],
      [-1.11, 1.58, 1.27, 'aerial', 'metal', 'wind'],
      [1.14, 1.35, 2.14, 'chimney', 'stone'],
    ],
    [
      [3.24, 1.44, 1.25, 'beam', 'metal', 'beam'],
      [1.17, 1.37, 1.32, 'pipe', 'stone'],
      [-0.94, 1.47, 1.49, 'ladder', 'wood', 'tip'],
      [-2.89, 1.05, 1.53, 'toilet', 'plastic'],
      [-1.15, 1.92, 1.58, 'steel', 'metal'],
      [1.04, 1.42, 1.37, 'cargo', 'wood', 'crane'],
      [2.65, 1.48, 1.45, 'beam', 'metal', 'beam'],
      [1.03, 1.38, 1.28, 'steel', 'metal'],
      [-1.09, 1.42, 2.24, 'plank', 'wood'],
    ],
    [
      [-3.24, 1.44, 1.45, 'ice', 'ice', 'glacier'],
      [-1.26, 1.34, 1.41, 'swiss', 'wood'],
      [0.84, 1.56, 1.33, 'pine', 'soil', 'wind'],
      [3.06, 1.42, 1.16, 'bell', 'metal', 'swing'],
      [1.01, 1.49, 1.56, 'snow', 'snow', 'drift'],
      [-1.18, 1.36, 1.49, 'cabin', 'metal', 'ride'],
      [-3.22, 1.67, 1.29, 'chalet', 'wood'],
      [-1.11, 1.55, 1.34, 'choc', 'leather', 'seesaw'],
      [1.09, 1.52, 2.01, 'snow', 'snow'],
    ],
    [
      [3.18, 1.47, 1.31, 'pillow', 'bounce', 'float'],
      [1.11, 1.13, 1.38, 'cloud', 'cloth', 'vapour'],
      [-0.94, 1.91, 1.49, 'fish', 'metal', 'float'],
      [-3.25, 1.52, 1.16, 'moon', 'glass'],
      [-1.14, 1.54, 1.49, 'catTree', 'cloth'],
      [1.06, 1.48, 1.44, 'star', 'bounce', 'deploy'],
      [2.58, 1.63, 1.39, 'cloud', 'cloth', 'vapour'],
      [1.14, 1.57, 1.1, 'crown', 'metal', 'orbit'],
      [-1.16, 1.63, 2.48, 'bed', 'cloth'],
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
  function build() {
    const ledges = [],
      starts = [],
      bones = [],
      switches = [];
    let y = 0;
    // Redistribute height within a room. Entries, saves and summit stay at the
    // same elevations. These five gaps exceed even a fully extended arm.
    const gaps = { 11: 2.64, 21: 2.78, 36: 2.72, 52: 2.67, 70: 2.82 };
    function ledge(x, top, w, kind, mat, motion, zone, n) {
      const l = {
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
        boost: !!gaps[ledges.length + 1] && kind !== 'toaster',
      };
      ledges.push(l);
      return l;
    }
    ledge(0, 0, 9, 'floor', 'wood', '', 0, 0);
    rows.forEach((arr, zone) => {
      starts.push(y);
      const total = arr.reduce((s, row) => s + row[1], 0);
      const gapIndex = arr.findIndex((_, i) => gaps[zone * 9 + i + 1]);
      const gap = gaps[zone * 9 + gapIndex + 1];
      const scale = gapIndex < 0 ? 1 : (total - gap) / (total - arr[gapIndex][1]);
      arr.forEach(([x, rise, w, kind, mat, motion], i) => {
        y =
          Math.round((i === 8 ? starts[zone] + total : y + (i === gapIndex ? gap : rise * scale)) * 100) /
          100;
        const l = ledge(x, y, w, kind, mat, motion, zone, i + 1);
        if (i === 3) bones.push({ x: x - Math.sign(arr[4][0] - x) * (w * 0.5 + 0.73), y: y + 0.72, zone });
        if (i === 4) switches.push({ x: x + Math.sign(arr[5][0] - x) * 0.39, y: y + 0.51, zone, id: l.id });
      });
    });
    const mainCount = ledges.length - 1;
    for (const [from, to, x] of [
      [10, 14, 1.21],
      [28, 32, 1.03],
      [55, 59, -1.23],
    ]) {
      const a = ledges[from],
        b = ledges[to];
      const l = ledge(x, (a.y + b.y) * 0.5, 0.54, 'hook', 'rubber', 'shortcut', a.zone, 0);
      l.shortcut = true;
    }
    // Three counterweighted hatches. A sideways swing pulls the latch past
    // the mark. The hook carries the paw only, never the bottom of the box.
    const gates = [];
    for (const [exit, offset, lift, threshold, title] of [
      [18, 1.06, 1.52, 0.21, 'Schrank geöffnet'],
      [45, 0.99, 1.64, 0.38, 'Dachluke frei'],
      [72, 1.15, 1.57, 0.6, 'Sternentor offen'],
    ]) {
      const start = ledges[exit - 1],
        end = ledges[exit],
        index = gates.length;
      const dir = Math.sign(end.x - start.x);
      const hook = ledge(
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
    return { ledges, starts, bones, switches, mainCount, gates, top: y };
  }
  const data = { build, zones, materials };
  if (typeof module !== 'undefined') module.exports = data;
  else window.TedMountain = data;
})();

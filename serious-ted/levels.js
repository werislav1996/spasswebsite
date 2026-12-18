'use strict';
(() => {
  const { clamp, missions, dist } = ST;
  const routes = [
    [0, 25, -8],
    [0, -40, -23],
    [0, 0, 0],
    [0, 43, 12],
    [0, -32, 8],
    [0, 31, 58],
    [0, -22, -60],
    [0, 35, 0],
  ];
  const layouts = [
    [
      [-26, 8, 12, 12],
      [24, -16, 12, 14],
      [-17, -25, 5, 5],
      [28, 18, 7, 7],
    ],
    [
      [-25, -18, 7, 7],
      [25, 18, 7, 7],
      [-25, 18, 7, 7],
      [25, -18, 7, 7],
    ],
    [
      [-18, -17, 5, 5],
      [18, -17, 5, 5],
      [-18, 8, 5, 5],
      [18, 8, 5, 5],
      [32, 0, 4, 4],
      [-32, 0, 4, 4],
    ],
    [
      [-26, 0, 11, 23],
      [22, 18, 14, 8],
      [26, -20, 12, 11],
      [-10, 24, 6, 6],
    ],
    [
      [-29, 8, 8, 8],
      [20, -24, 9, 10],
      [30, 12, 5, 5],
    ],
    [
      [-20, -16, 11, 6],
      [17, 8, 7, 14],
      [-22, 18, 7, 10],
      [28, -20, 7, 6],
    ],
    [
      [-18, 12, 8, 23],
      [24, -4, 10, 26],
      [-25, -21, 11, 7],
    ],
    [
      [-28, 0, 8, 8],
      [28, 0, 8, 8],
      [-14, 21, 5, 5],
      [14, -21, 5, 5],
    ],
  ];
  const secrets = [
    [
      'Die Notreserve',
      'Laras Laborbericht',
      'Der Prototyp verschiesst Kalorien. Der Rückstoss entspricht drei Sonntagsbraten.',
    ],
    ['Martins Denkmal', 'Ehrenurkunde', 'Für aussergewöhnliche Tapferkeit am Selbstbedienungsbuffet.'],
    ['Die Burgerdisco', 'Tanzverbot', 'Die Patties haben den Rhythmus im Blut. Und etwas zu viel Senf.'],
    ['Das Bettenlager', 'Schlafprotokoll', 'Testperson Ted bevorzugte den Karton, in dem die Betten geliefert wurden.'],
    [
      'Das falsche Frühstück',
      'Feindbefehl',
      'Die königliche Leibwache verteidigt die letzte Dose mit ihrem Mindesthaltbarkeitsdatum.',
    ],
  ];
  const finds = [
    [
      'Fischli im Heustock',
      'Martins Milchkasse',
      'Dorf im Massstab 1:30',
      'Dianas Heugabelstart',
      'Das grösste Ei der Schweiz',
    ],
    [
      'Das Echo im Tresor',
      'Wasserfallversicherung',
      'Klein-Karnak',
      'Laras Felsenschleuder',
      'Der durstige Gurkenchor',
    ],
    [
      'Die verplombte Sardine',
      'Goldene Katzenstreu',
      'Sandkasten des Pharaos',
      'Dianas Sonnenkatapult',
      'Die Mumie im eigenen Saft',
    ],
    [
      'Das geheime Menü',
      'Martins eiserne Schürze',
      'Drive-in für Ameisen',
      'Pommesbeschleuniger',
      'Käse mit Rückgaberecht',
    ],
    [
      'Fondue im Lawinenbunker',
      'Der gepanzerte Skilehrer',
      'Modellbahn ohne Billet',
      'Laras Skisprungschanze',
      'Raclette bis zum Umfallen',
    ],
    [
      'Die verborgene Quelle',
      'Der grüne Brustpanzer',
      'Das Reich der Mooszwerge',
      'Lianen-Express',
      'Der heilige Staubbeutel',
    ],
    [
      'Die vierte Schicht',
      'Dianas Sicherheitsprüfung',
      'Fabrik in der Konserve',
      'Druckluftversand',
      'Qualitätskontrolle mit Beinen',
    ],
    ['Der Beifang vom Mars', 'Martins Raumanzug', 'Sonnensystem im Napf', 'Orbitalpost', 'Das letzte Frühstück'],
  ];
  const reports = [
    [
      'Lara hat sechs Fischli aus dem Heu gerettet. Alle sechs sind zielsuchend.',
      'Martin hat den Milchkasten mit einer Panzerplatte verstärkt. Der Deckel geht noch auf.',
      'Im Miniaturdorf regiert eine Katze. Das Budget geht vollständig an die Metzgerei.',
      'Diana hat die Heugabel auf Abflug gestellt. Die Landung übernimmt die Versicherung.',
      'Drei Hühner verteidigen ein Ei mit eigener Postleitzahl.',
    ],
    [
      'Wer hier «Frost» ruft, bekommt eine Gefrierkanone zurück.',
      'Dianas Police deckt Wasserschäden bis zur Oberkante der Rüstung.',
      'Die kleinen Priester füttern eine sehr grosse Uhr. Sie läuft jetzt langsamer.',
      'Laras Felsenschleuder spart den Abstieg über 412 Treppen.',
      'Die Gurken singen nur eine Note. Sie reicht für einen ganzen Salat.',
    ],
    [
      'Die Warnung auf der Sardine war in Kilotonnen angegeben.',
      'Lara hat den Sand gesiebt. Die Goldplatten lagen ganz unten.',
      'Die Katzenpyramide ist ein Massmodell. Die Katzenminze darin ist echt.',
      'Ein Sonnenstrahl, zwei Spiegel, ein sehr schneller Kater.',
      'Gräten statt Bandagen. Die Mumie hatte Hunger.',
    ],
    [
      'Auf der Rückseite der Karte steht genau ein Gericht. Dreifach, mit Zünder.',
      'Martin empfiehlt die Schürze für Temperaturen bis 900 Grad.',
      'Zehn Mini-Filialen, ein einziger Parkplatz. Die Leitung serviert persönlich.',
      'Eine grosse Portion Pommes reicht für einen Flug quer über die Theke.',
      'Die Reklamation ist eingegangen. Der Käse kommt persönlich vorbei.',
    ],
    [
      'Im Fondue steckte ein Kettenblitz. Bitte keine Gabeln mehr hineinhalten.',
      'Diana hat die Schulterplatten aus zwei Snowboards geschnitten.',
      'Die Seilbahn im Massstab 1:87 fährt sogar bei Sturm.',
      'Lara hat den Schanzenrekord auf vier Pfoten umgerechnet.',
      'Das Käserad hat die Kühlkette verlassen. Jetzt kommt die Herde.',
    ],
    [
      'Die Quelle spült jede Stunde eine Bowlingkugel an Land.',
      'Lara liest die Inschrift. «Vor dem Saugen Rüstung anlegen.»',
      'Die Mooszwerge messen die Zeit in Nickerchen.',
      'Die Liane ist gespannt. Die Geschäftsleitung auch.',
      'Der Tempeldienst hat den Staubbeutel seit 3000 Jahren nicht gewechselt.',
    ],
    [
      'Die Nachtschicht hat Plasma in Dosen abgefüllt. Haltbar bis gestern.',
      'Martin hat die Sicherheitsprüfung mit Helm und Sojasauce bestanden.',
      'Miniaturpressen stanzen Deckel für einzelne Erbsen.',
      'Die Rohrpost akzeptiert Sendungen bis zu einem sehr grossen Kater.',
      'Die Stichprobe hat zurückgebissen.',
    ],
    [
      'Der Fang enthält sechs Exemplare der seltenen Orbitsardine.',
      'Dianas Raumanzug hat eine separate Luftversorgung für den Burger.',
      'Alle Planeten umkreisen den Napf. Ted hält das für selbstverständlich.',
      'Ein Einschreiben an die Erde. Porto bezahlt der Empfänger.',
      'Die Dose ist noch warm. Die Wachmannschaft auch.',
    ],
  ];
  const treasures = [23, 12, 14, 24, 11, 13, 10, 23];
  const heights = [2.4, 3.6, 4.3, 2, 3.9, 2.8, 2.3, 4.6];
  function level(id, mode = 'campaign') {
    const jungle = mode === 'campaign' && id === 5,
      factory = mode === 'campaign' && id === 6,
      stations = [],
      runways = [];
    const m = missions[id],
      floors = [],
      blocks = [],
      rooms = [],
      items = [],
      links = [],
      centres = [];
    const rect = (x, z, w, d) => ({ x, z, w, d });
    const item = (x, z, k, g = -1) => items.push({ x, z, k, g, key: items.length });
    for (let i = 0; i < 3; i++) {
      const x = routes[id][i],
        z = -174 * i,
        w = [
          [124, 166, 138],
          [112, 134, 148],
          [176, 116, 152],
          [128, 156, 124],
          [126, 164, 118],
          [146, 124, 158],
          [134, 116, 156],
          [152, 126, 170],
        ][id][i],
        d = [128, 144, 132][i],
        c = { x, z, w, d, i, cut: [18, 24, 15, 12, 23, 17, 14, 28][id] };
      centres.push(c);
      // Keep the three save sectors, but build the playable decks independently.
      // Neighbouring decks overlap by two metres so the collision margin never seals a seam.
      const deck = (u, v, w, d, raised = false) =>
        floors.push({ ...rect(x + u, z + v, w, d), i, raised });
      if (i === 1 && jungle) {
        deck(0, 0, 44, 144);
        for (const side of [-1, 1]) {
          deck(side * 46, 0, 32, 96);
          for (const end of [-1, 1]) deck(side * 26, end * 31, 12, 20, true);
        }
        for (const [name, u, v] of [['West', -46, 30], ['Ost', 46, 30], ['Nord', 0, -48]])
          stations.push({ name, x: x + u, z: z + v, id: stations.length });
      } else if (i === 1 && factory) {
        deck(0, 10, 36, 124);
        deck(-18, -61, 78, 22, true);
        for (const side of [-1, 1]) {
          deck(side * 44, 0, 28, 96);
          for (const end of [-1, 1]) deck(side * 24, end * 35, 16, 18, true);
        }
      } else floors.push(c);
      if (i) {
        const prev = centres[i - 1],
          from = prev.z - prev.d / 2,
          to = z + d / 2;
        const gate = {
          ...rect((x + prev.x) / 2, (from + to) / 2, [19, 11, 22, 25, 12, 14, 17, 18][id], from - to + 4),
          link: i,
        };
        if (factory && i === 2) {
          // Two independent exits. The wider loading ramp takes longer but avoids the barrage.
          const ramp = { ...gate, x: prev.x - 35, w: 22 };
          gate.x = prev.x;
          runways.push(gate, ramp);
          floors.push(ramp);
        }
        links.push(gate);
        floors.push(gate);
        item(gate.x - 3, gate.z, 10);
        item(gate.x + 3, gate.z, ((id + i) % 7) + 3);
      }
      if (id === 2 && i === 1) {
        for (const side of [-1, 1]) {
          blocks.push({ ...rect(x + side * 34, z + d / 2 - 5, 44, 5), i, h: 17, tomb: true });
          for (const dz of [-42, 42])
            blocks.push({ ...rect(x + side * 36, z + dz, 5, 1.9), i, h: 9, tomb: true, coffin: true });
        }
      }
      const layout = i === 1 && jungle
        ? [[-40, -4, 5, 5], [40, -4, 5, 5], [12, -22, 5, 5], [-11, 13, 5, 5]]
        : i === 1 && factory
          ? [[-46, -10, 8, 8], [46, 10, 8, 8], [-14, 0, 5, 5], [14, 0, 5, 5]]
          : layouts[(id + (i === 1 ? 3 : i === 2 ? 5 : 0)) % 8];
      for (const [lx, lz, a, b] of layout) {
        const x1 = x + lx * (id % 2 && i === 1 ? -1 : 1);
        blocks.push({
          ...rect(x1, z + lz, a, b),
          h: (Math.max(a, b) > 9 ? 9 : 6 + ((id + i) % 6)) * (id === 7 ? 1.45 : 1),
          kind: id,
          i,
        });
      }
      for (const sign of [-1, 1]) {
        if (id === 3) blocks.push({ ...rect(x + sign * 38, z - 41, 20, 6), h: 8, i, diner: true });
        if (id === 7) blocks.push({ ...rect(x + sign * 39, z - 37, 10, 10), h: 23, i });
      }
      for (let j = 0; j < 8; j++) {
        const a = ((j + 0.5) * Math.PI) / 4;
        item(
          x + Math.cos(a) * 38,
          z + Math.sin(a) * 38,
          [0, 10, 2, 3 + ((id + i) % 7), 0, 10, 2, 3 + ((id + i + 4) % 7)][j],
        );
      }
      item(x, z + 20, -1, m.loot[i]);
      item(x + 5, z + 25, 10);
      for (const side of [-1, 1]) {
        if (rooms.length === 5) break;
        const rz = z + (((id * 7 + i * 4) % 3) - 1) * side * 24,
          rx = x + (side * w) / 2;
        const r = {
          ...rect(rx + side * 8, rz, 18, 16),
          door: { x: rx, z: rz },
          side,
          id: rooms.length,
          name: finds[id][rooms.length],
          report: reports[id][rooms.length],
          reward: treasures[id],
          passage: rooms.length < 2,
          who: ['martin', 'diana', 'lara'][(id + rooms.length) % 3],
          i,
          open: false,
          found: false,
        };
        rooms.push(r);
      }
    }
    // Keep the first 34 pickup indices stable for the original checkpoints.
    const legacyCount = items.length;
    for (const c of centres) item(c.x, c.z + (c.i ? 36 : 27), -1, m.cache[c.i]);
    item(centres[2].x + 8, centres[2].z + 37, -1, 22);
    const ridges = centres.map((c) => ({
      x: c.x + [c.w * 0.29, 4, -c.w * 0.29][c.i],
      z: c.z + [0, -4, 5][c.i],
      w: [26, 20, 28][c.i],
      d: 28,
      h: heights[id] * (c.i === 1 ? 1 : 0.65),
      slope: 8,
    }));
    const platforms = [];
    if (id === 4 || id === 7) {
      const c = centres[1];
      platforms.push({ x: c.x, z: c.z + 29, start: c.z + 29, end: c.z - 29, w: 9, d: 9, h: 1, active: false });
    }
    function height(x, z, groundOnly = false) {
      if (!groundOnly)
        for (const a of platforms) if (Math.abs(x - a.x) <= a.w / 2 && Math.abs(z - a.z) <= a.d / 2) return a.h;
      for (const a of ridges) {
        const edge = Math.min(a.w / 2 - Math.abs(x - a.x), a.d / 2 - Math.abs(z - a.z));
        if (edge > 0) return a.h * Math.min(1, edge / a.slope);
      }
      return 0;
    }
    const inside = (a, x, z, r = 0) => Math.abs(x - a.x) <= a.w / 2 + r && Math.abs(z - a.z) <= a.d / 2 + r;
    function legal(x, z, r = 0, cleared = 3, fly = false) {
      const pad = Math.min(0.45, r);
      const zone = floors.find(
        (a) =>
          inside(a, x, z, -pad) &&
          (!a.cut || Math.abs(x - a.x) + Math.abs(z - a.z) <= (a.w + a.d) / 2 - a.cut - pad) &&
          (a.link || a.i || 0) <= cleared,
      );
      if (!zone) {
        if (
          !rooms.some(
            (a) =>
              a.open && inside(a, x, z, -pad) && (Math.abs(x - a.door.x) > 1 + pad || Math.abs(z - a.z) < 2.9 - pad),
          )
        )
          return false;
      }
      return fly || !blocks.some((b) => inside(b, x, z, r));
    }
    // Parametric intersection with horizontal slabs, shared by shots and line of sight.
    function trace(a, v, max) {
      for (const b of blocks) {
        const dx = v.x || 1e-8,
          dz = v.z || 1e-8,
          dy = v.y || 1e-8;
        const x = (b.x - a.x) / dx,
          z = (b.z - a.z) / dz,
          y = (b.h * 0.5 - a.y) / dy;
        const hx = Math.abs((b.w * 0.5) / dx),
          hz = Math.abs((b.d * 0.5) / dz),
          hy = Math.abs((b.h * 0.5) / dy);
        const lo = Math.max(x - hx, z - hz, y - hy, 0);
        if (lo < max && lo <= Math.min(x + hx, z + hz, y + hy)) max = lo;
      }
      // Only sample the short sections that actually cross raised ground.
      // Parametric t is in [0,1] for sight lines and in metres for a unit ray.
      const stride = Math.hypot(v.x, v.z);
      if (stride > 1e-6) {
        for (const ridge of ridges) {
          if (Math.min(a.y, a.y + v.y * max) > ridge.h) continue;
          const tx = (ridge.x - a.x) / (v.x || 1e-8),
            tz = (ridge.z - a.z) / (v.z || 1e-8);
          const hx = Math.abs((ridge.w * 0.5) / (v.x || 1e-8)),
            hz = Math.abs((ridge.d * 0.5) / (v.z || 1e-8));
          const end = Math.min(max, tx + hx, tz + hz);
          for (let t = Math.max(0, tx - hx, tz - hz); t < end; t += 0.7 / stride)
            if (a.y + v.y * t < height(a.x + v.x * t, a.z + v.z * t)) {
              max = t;
              break;
            }
        }
      }
      return max;
    }
    return {
      m,
      centres,
      stations,
      runways,
      floors,
      links,
      blocks,
      items,
      rooms,
      legal,
      inside,
      trace,
      height,
      ridges,
      platforms,
      activated: [],
      legacyCount,
      exit: { x: centres[2].x, z: centres[2].z - 55 },
    };
  }
  function move(g, p, dx, dz, r = 0.45, fly = false) {
    const legal = (x, z) => {
      if (p === g.p && g.map.platforms.length) {
        const lift = g.map.platforms[0];
        if (g.map.inside(lift, x, z) && p.y < lift.h + 1.46) return false;
      }
      return g.map.legal(x, z, r, g.cleared, fly);
    };
    if (legal(p.x + dx, p.z)) p.x += dx;
    if (legal(p.x, p.z + dz)) p.z += dz;
  }
  // One shared flow field per pursuit target. Cells are two world units across.
  function field(g) {
    const c = g.flight ? { ...g.map.links[1], d: 148 } : g.map.centres[g.area],
      n = 95,
      total = n * n,
      playerGrid = new Int16Array(total),
      guardGrid = new Int16Array(total),
      todo = new Int16Array(total);
    const cell = (p) =>
      clamp(Math.round((p.x - c.x) / 2) + 47, 0, 94) + n * clamp(Math.round((p.z - c.z) / 2) + 47, 0, 94);
    const pos = (i) => ({ x: c.x + ((i % n) - 47) * 2, z: c.z + (((i / n) | 0) - 47) * 2 });
    const nodes = Array.from({ length: total }, (_, i) => pos(i));
    const edges = nodes.map((p, i) =>
      [i - 1, i + 1, i + n, i - n].filter(
        (j) =>
          nodes[j] &&
          dist(p, nodes[j]) < 3 &&
          g.map.legal(nodes[j].x, nodes[j].z, 1.2, g.cleared) &&
          Math.abs(nodes[j].z - c.z) < c.d / 2 + 12,
      ),
    );
    const last = [-1, -1];
    return (a, p) => {
      // Attackers alternate between Ted and a fixed defence objective in the same frame.
      const slot = p === g.task ? 1 : 0,
        grid = slot ? guardGrid : playerGrid;
      let start = cell(p);
      if (last[slot] !== start) {
        last[slot] = start;
        grid.fill(-1);
        if (!edges[start].length) {
          let best = 1e5;
          nodes.forEach((v, i) => {
            if (edges[i].length && dist(v, p) < best) {
              start = i;
              best = dist(v, p);
            }
          });
        }
        let head = 0,
          end = 1;
        todo[0] = start;
        grid[start] = 0;
        while (head < end) {
          const i = todo[head++];
          for (const j of edges[i])
            if (grid[j] === -1) {
              grid[j] = grid[i] + 1;
              todo[end++] = j;
            }
        }
      }
      const k = cell(a);
      let best = 1e5,
        target = p;
      for (const j of edges[k])
        if (grid[j] >= 0 && grid[j] < best) {
          target = nodes[j];
          best = grid[j];
        }
      return target;
    };
  }
  Object.assign(ST, { level, move, field, secrets, finds });
})();

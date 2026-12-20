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
    ['Das Echo im Tresor', 'Wasserfallversicherung', 'Klein-Karnak', 'Laras Felsenschleuder', 'Das Echo der Legion'],
    [
      'Die verplombte Sardine',
      'Goldene Katzenstreu',
      'Sandkasten des Sonnenarchitekten',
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
      'Die Legion funkt auf einer einzigen Frequenz. Ted hat dort einen Dosenöffner aufgenommen.',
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
  // Each survey describes three save districts, not three room templates.
  // x,z,width,depth, south approach [offset,width], north approach, high ground.
  const atlas = [
    [
      [0, 0, 112, 116, [0, 46], [18, 62], [-33, -6, 23, 32, 2.8]],
      [46, -166, 166, 148, [-19, 95], [-24, 118], [48, -4, 44, 58, 5]],
      [-10, -354, 174, 158, [29, 98], [0, 146], [-47, 0, 37, 62, 4]],
    ],
    [
      [0, 0, 112, 126, [0, 34], [-21, 52], [29, 1, 29, 53, 6]],
      [-56, -187, 148, 154, [24, 69], [19, 68], [-43, -4, 41, 68, 9]],
      [-18, -365, 174, 148, [-21, 69], [0, 132], [49, 9, 48, 58, 7]],
    ],
    [
      [0, 0, 176, 146, [0, 68], [-28, 114], [53, -3, 49, 66, 4]],
      [-42, -191, 128, 150, [0, 113], [5, 114], [-37, 0, 33, 47, 3]],
      [36, -383, 190, 168, [-33, 114], [8, 156], [58, 4, 42, 66, 6]],
    ],
    [
      [0, 0, 138, 112, [12, 72], [24, 97], [-45, 8, 26, 43, 3]],
      [66, -163, 164, 140, [-31, 102], [-21, 86], [49, 0, 31, 45, 4]],
      [22, -346, 146, 154, [23, 103], [0, 64], [-38, 3, 32, 46, 4]],
    ],
    [
      [0, 0, 128, 134, [0, 73], [-29, 87], [36, -7, 39, 55, 8]],
      [-68, -184, 174, 144, [34, 112], [34, 114], [-46, 0, 49, 58, 7]],
      [14, -383, 146, 164, [-34, 88], [0, 48], [39, -7, 41, 61, 12]],
    ],
    [
      [0, 0, 146, 128, [0, 71], [12, 69], [36, 0, 27, 52, 4]],
      [31, -174, 124, 144, [-13, 48], [0, 44], [4, -4, 20, 28, 2.8]],
      [58, -348, 166, 132, [-12, 59], [5, 123], [-41, 0, 35, 57, 5]],
    ],
    [
      [0, 0, 134, 128, [0, 56], [-12, 63], [39, 1, 34, 52, 5]],
      [-22, -174, 116, 144, [0, 36], [-18, 78], [4, -4, 20, 28, 2.3]],
      [-60, -348, 156, 132, [21, 103], [0, 58], [-45, 4, 33, 55, 6]],
    ],
    [
      [0, 0, 164, 146, [5, 111], [29, 96], [-47, 4, 47, 63, 5]],
      [59, -195, 138, 156, [-27, 82], [-28, 79], [34, 4, 36, 52, 6]],
      [-6, -399, 216, 188, [31, 143], [0, 165], [-57, 2, 46, 66, 9]],
    ],
  ];
  // Footprints include the important landmarks. Gates, pickups, seals and
  // projectile tests all use this one set of colliders.
  const sites = [
    [
      [
        [-16, 25, 11, 16, 7, 'home'],
        [18, 22, 13, 19, 8, 'home'],
        [-10, 2, 6, 6, 2, 'well'],
        [30, -18, 13, 19, 12, 'church'],
        [-27, -29, 15, 11, 8, 'ruin'],
        [12, -23, 7, 4, 2, 'wreck'],
      ],
      [
        [-39, 11, 23, 22, 14, 'barn'],
        [27, -21, 9, 6, 4, 'tractor'],
        [28, 21, 13, 9, 8, 'home'],
        [-16, -26, 9, 4, 3, 'hay'],
        [-62, -9, 12, 21, 11, 'barn'],
      ],
      [
        [42, 24, 9, 8, 7, 'pod'],
        [-26, -26, 9, 8, 9, 'pod'],
        [26, -15, 12, 7, 4, 'wreck'],
        [-24, 19, 7, 5, 3, 'hay'],
        [49, -36, 12, 12, 10, 'pod'],
      ],
    ],
    [
      [
        [-21, 11, 12, 29, 19, 'cliff'],
        [17, 9, 9, 26, 22, 'cliff'],
        [-34, -23, 19, 13, 32, 'cliff'],
        [26, -32, 7, 9, 10, 'pillar'],
      ],
      [
        [-19, -14, 10, 21, 30, 'cliff'],
        [21, -28, 8, 8, 21, 'pillar'],
        [28, 7, 8, 8, 21, 'pillar'],
        [-22, 21, 6, 7, 14, 'pillar'],
        [49, 3, 14, 21, 38, 'cliff'],
      ],
      [
        [-32, 16, 16, 14, 24, 'idol'],
        [31, 26, 13, 13, 18, 'idol'],
        [-23, -22, 9, 11, 17, 'cliff'],
        [25, -17, 8, 8, 14, 'pillar'],
        [-54, -6, 15, 23, 30, 'cliff'],
      ],
    ],
    [
      [
        [-48, -7, 15, 17, 28, 'idol'],
        [25, 0, 6, 6, 23, 'obelisk'],
        [-25, 0, 6, 6, 23, 'obelisk'],
      ],
      [
        [-23, 12, 9, 9, 14, 'pillar'],
        [-27, -4, 4, 10, 2.65, 'relief'],
        [-24, 28, 4, 9, 3.1, 'relief'],
        [25, -21, 8, 8, 15, 'pillar'],
        [-21, -24, 6, 6, 13, 'pillar'],
        [25, 23, 7, 7, 13, 'pillar'],
      ],
      [
        [-48, 5, 19, 18, 27, 'idol'],
        [34, 19, 9, 8, 10, 'broken'],
        [29, -23, 8, 8, 29, 'obelisk'],
        [-31, -16, 8, 8, 29, 'obelisk'],
        [-20, 22, 11, 7, 6, 'broken'],
      ],
    ],
    [
      [
        [-22, 4, 14, 39, 19, 'parking'],
        [23, 24, 14, 13, 14, 'mall'],
        [28, -18, 16, 19, 29, 'ruin'],
        [-11, -26, 5, 8, 2, 'wreck'],
      ],
      [
        [-34, 2, 23, 16, 14, 'mall'],
        [24, 20, 12, 8, 4, 'wreck'],
        [-17, -21, 7, 9, 3, 'wreck'],
        [23, -9, 14, 20, 27, 'ruin'],
        [-55, 22, 12, 19, 14, 'parking'],
      ],
      [
        [-21, -9, 10, 21, 18, 'ruin'],
        [26, 16, 16, 14, 12, 'parking'],
        [22, -18, 9, 8, 9, 'pod'],
        [-17, 21, 7, 7, 4, 'wreck'],
      ],
    ],
    [
      [
        [-28, 9, 13, 26, 11, 'home'],
        [18, 18, 12, 11, 7, 'bunker'],
        [-20, -29, 15, 10, 10, 'ruin'],
        [26, -27, 17, 9, 15, 'cliff'],
      ],
      [
        [-26, 6, 11, 11, 9, 'bunker'],
        [24, 22, 7, 7, 12, 'cliff'],
        [36, -17, 12, 13, 13, 'cliff'],
        [-36, -19, 13, 8, 7, 'ruin'],
      ],
      [
        [-29, 18, 15, 12, 8, 'bunker'],
        [-21, -23, 16, 12, 15, 'cliff'],
        [23, -31, 12, 9, 9, 'bunker'],
        [18, 7, 7, 9, 7, 'cliff'],
      ],
    ],
    [
      [
        [-28, 9, 13, 12, 11, 'broken'],
        [23, 20, 9, 9, 18, 'pillar'],
        [-21, -19, 10, 16, 17, 'idol'],
        [28, -23, 16, 10, 13, 'ruin'],
      ],
      [
        [-40, -4, 5, 5, 9, 'pillar'],
        [40, -4, 5, 5, 9, 'pillar'],
        [12, -22, 5, 5, 8, 'pillar'],
        [-11, 13, 5, 5, 6, 'pillar'],
      ],
      [
        [-25, 18, 12, 10, 14, 'idol'],
        [23, -15, 9, 9, 19, 'pillar'],
        [30, 17, 11, 8, 5, 'broken'],
        [-24, -18, 9, 6, 6, 'broken'],
        [56, 3, 14, 24, 22, 'cliff'],
      ],
    ],
    [
      [
        [-22, 2, 13, 26, 16, 'rack'],
        [22, 18, 12, 14, 12, 'tank'],
        [-29, -29, 16, 10, 12, 'tank'],
        [26, -20, 10, 19, 16, 'rack'],
      ],
      [
        [-46, -10, 8, 8, 9, 'tank'],
        [46, 10, 8, 8, 9, 'tank'],
        [-14, 0, 5, 5, 12, 'tank'],
        [14, 0, 5, 5, 12, 'tank'],
      ],
      [
        [-24, 4, 11, 24, 14, 'rack'],
        [24, -17, 12, 12, 22, 'tank'],
        [-32, -23, 12, 12, 17, 'tank'],
        [27, 20, 9, 9, 16, 'tank'],
      ],
    ],
    [
      [
        [-33, -9, 14, 14, 25, 'core'],
        [26, 14, 11, 11, 19, 'core'],
        [-18, 21, 9, 9, 16, 'core'],
        [21, -23, 7, 7, 13, 'pod'],
      ],
      [
        [-24, 6, 14, 14, 24, 'core'],
        [20, -18, 11, 11, 16, 'core'],
        [-34, -19, 11, 11, 22, 'core'],
        [26, 22, 9, 9, 19, 'core'],
      ],
      [
        [-44, -21, 13, 13, 27, 'core'],
        [36, 22, 13, 13, 28, 'core'],
        [26, -8, 9, 9, 18, 'pod'],
        [-29, 16, 11, 11, 19, 'pod'],
        [64, -22, 17, 17, 32, 'core'],
      ],
    ],
  ];
  // A roof is a real slab, with headroom underneath for walking and firing.
  const roofs = [
    [
      [0, 2, 25, 31, 18, 6],
      // The accessible barn supplies its own roof and side walls.
    ],
    [
      [0, -2, 11, 42, 13, 16],
      [1, 37, 0, 34, 52, 17],
    ],
    [
      [0, 0, 1, 52, 69, 18],
      [1, 0, 0, 136, 143, 16.5],
      [2, 1, -46, 66, 24, 23],
    ],
    [
      [0, -25, 6, 42, 43, 13],
      [1, 0, 0, 67, 35, 11],
      [2, 28, 6, 39, 41, 12],
    ],
    [
      [0, -20, -33, 39, 17, 9],
      [1, 33, -41, 43, 32, 13],
      [2, -29, 22, 32, 34, 10],
    ],
    [
      [0, -26, -11, 32, 33, 13],
      [2, 31, 0, 32, 47, 17],
    ],
    [
      [0, 0, -9, 107, 74, 18],
      [1, 0, -1, 49, 104, 22],
      [2, 0, -13, 81, 74, 22],
    ],
    [
      [0, 0, -6, 114, 85, 31],
      [1, 0, 6, 54, 98, 27],
      [2, 4, -28, 133, 58, 38],
    ],
  ];
  const heights = [2.4, 3.6, 4.3, 2, 3.9, 2.8, 2.3, 4.6];
  // A sphere meets a convex face, the cylinder around an edge, or the sphere
  // around a vertex. The expanded bounds only reject distant obstacles.
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
  const along = (a, d, t) => ({ x: a.x + d.x * t, y: a.y + d.y * t, z: a.z + d.z * t });
  const cross = (a, b) => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
  function unit(v) {
    const length = Math.hypot(v.x, v.y, v.z);
    return { x: v.x / length, y: v.y / length, z: v.z / length };
  }
  function ring(a, y, inset = 0) {
    const x = a.w / 2 - inset,
      z = a.d / 2 - inset;
    return [
      { x: a.x - x, y, z: a.z - z },
      { x: a.x - x, y, z: a.z + z },
      { x: a.x + x, y, z: a.z + z },
      { x: a.x + x, y, z: a.z - z },
    ];
  }
  function sweepFace(a, v, r, points, contact) {
    const n = unit(cross(sub(points[1], points[0]), sub(points[2], points[0])));
    const gap = dot(n, sub(a, points[0])),
      speed = dot(n, v);
    if (gap < -1e-8 || gap + Math.min(speed, 0) > r + 1e-8) return;
    const t = gap <= r ? 0 : (r - gap) / speed;
    if (speed <= 0 && t >= 0 && t <= 1) {
      const p = along(along(a, v, t), n, -Math.min(gap, r));
      if (points.every((q, i) => dot(n, cross(sub(points[(i + 1) % 4], q), sub(p, q))) >= -1e-8)) {
        contact(t, p, n);
        return;
      }
    }
    // Distance squared to a line is quadratic after removing the component
    // parallel to it. Test its endpoints separately, including true tangency.
    for (let i = 0; i < 4; i++) {
      const q = points[i],
        edge = sub(points[(i + 1) % 4], q),
        len2 = dot(edge, edge);
      const offset = sub(a, q);
      for (const line of [false, true]) {
        const u = line ? dot(offset, edge) / len2 : 0,
          du = line ? dot(v, edge) / len2 : 0;
        const d = along(offset, edge, -u),
          w = along(v, edge, -du);
        const A = dot(w, w),
          B = dot(d, w),
          C = dot(d, d) - r * r;
        if (B >= 0 || A === 0 || B * B - A * C < -1e-9 * A) continue;
        const t = C <= 0 ? 0 : C / (-B + Math.sqrt(Math.max(0, B * B - A * C)));
        const s = u + du * t;
        if (t > 1 || s < 0 || s > 1) continue;
        const p = along(q, edge, s);
        contact(t, p, unit(sub(along(a, v, t), p)));
      }
    }
  }
  function level(id, mode = 'campaign') {
    const campaign = mode === 'campaign',
      canopies = [],
      shells = [];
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
      const [x, z, w, d, south, north] = campaign
        ? atlas[id][i]
        : [
            routes[id][i],
            -174 * i,
            [
              [124, 166, 138],
              [112, 134, 148],
              [176, 116, 152],
              [128, 156, 124],
              [126, 164, 118],
              [146, 124, 158],
              [134, 116, 156],
              [152, 126, 170],
            ][id][i],
            [128, 144, 132][i],
          ];
      const c = { x, z, w, d, i, cut: [18, 24, 15, 12, 23, 17, 14, 28][id] };
      centres.push(c);
      // Keep the three save sectors, but build the playable decks independently.
      // Neighbouring decks overlap by two metres so the collision margin never seals a seam.
      const deck = (u, v, w, d, raised = false) => floors.push({ ...rect(x + u, z + v, w, d), i, raised });
      if (i === 1 && jungle) {
        deck(0, 0, 44, 144);
        for (const side of [-1, 1]) {
          deck(side * 46, 0, 32, 96);
          for (const end of [-1, 1]) deck(side * 26, end * 31, 12, 20, true);
        }
        // Stone sills emerge as each sluice drains. Share the same floors with collision and navigation.
        for (const [sluice, u, v, w, d] of [
          [0, -26, 0, 14, 13],
          [1, 26, 0, 14, 13],
          [2, 0, -51, 90, 11],
        ])
          floors.push({ ...rect(x + u, z + v, w, d), i, raised: true, sluice });
        for (const [name, u, v] of [
          ['West', -46, 30],
          ['Ost', 46, 30],
          ['Nord', 0, -48],
        ])
          stations.push({ name, x: x + u, z: z + v, id: stations.length });
      } else if (i === 1 && factory) {
        deck(0, 10, 36, 124);
        deck(-18, -61, 78, 22, true);
        for (const side of [-1, 1]) {
          deck(side * 44, 0, 28, 96);
          for (const end of [-1, 1]) deck(side * 24, end * 35, 16, 18, true);
        }
      } else if (campaign) {
        // Overlapping terraces form switchbacks, crosses and recessed courtyards.
        const belt = id === 1 && i === 0 ? 33 : id === 3 ? 37 : 40;
        deck(0, 0, w, belt * 2);
        for (const sign of [-1, 1]) {
          const [u, width] = sign === 1 ? south : north;
          deck(u, (sign * (d / 2 + belt - 2)) / 2, width, d / 2 - belt + 2, true);
        }
        // A parallel gallery gives the player a way around the main approach.
        if (id === 7 || id === 3 || id === 5 || id === 1 || id === 2) {
          const side = (i + id) % 2 ? 1 : -1;
          deck(side * (w / 2 - 9), 0, 18, d - 16, true);
          for (const sign of [-1, 1]) {
            const [u, width] = sign === 1 ? south : north;
            const edge = u + (side * width) / 2;
            const stop = side * (w / 2 - 9);
            deck((edge + stop) / 2, sign * (d / 2 - 16), Math.abs(edge - stop) + 6, 11, true);
          }
        }
        for (const [area, dx, dz, bw, bd, base] of roofs[id])
          if (area === i) canopies.push({ ...rect(x + dx, z + dz, bw, bd), i, base, h: base + 1.8 });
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
        if (campaign && id === 2 && i === 1) gate.x = x;
        if (campaign && i === 1 && [0, 3, 7].includes(id)) {
          const other = { ...gate, x: gate.x + { 0: 18, 2: 24, 3: -22, 7: -23 }[id], w: 9, bypass: true };
          floors.push(other);
        }
        // A dry channel under the aqueduct, a sheltered approach on the ice
        // and a second crossing alongside the reactor's glass spine.
        if (campaign) {
          const offset = { '1/2': 22, '4/1': -21, '7/2': 24 }[id + '/' + i];
          if (offset) {
            const other = { ...gate, x: gate.x + offset, w: id === 1 ? 13 : 11, bypass: true };
            floors.push(other);
            if (id === 4 || id === 7)
              canopies.push({
                ...rect(other.x, other.z, other.w + 2, other.d - 5),
                i,
                base: id === 4 ? 8.5 : 7.5,
                h: id === 4 ? 10.3 : 9.3,
                span: true,
              });
          }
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
      const layout = campaign ? sites[id][i] : layouts[(id + (i === 1 ? 3 : i === 2 ? 5 : 0)) % 8];
      for (const [lx, lz, a, b, h, site] of layout) {
        if (campaign && id === 0 && i === 1 && site === 'barn' && lx === -39) {
          // The barn is open end to end. Its timber walls, workbench and roof stop shots.
          for (const s of [-1, 1])
            blocks.push({ ...rect(x + lx + s * 10.9, z + lz, 1.2, b), i, h: 10, site: 'workshop' });
          blocks.push({ ...rect(x + lx - 8.6, z + lz, 3, 6), i, h: 1.25, site: 'bench' });
          canopies.push({ ...rect(x + lx, z + lz, a, b), i, base: 10, h: 14, workshop: true });
          continue;
        }
        blocks.push({
          ...rect(x + lx * (campaign ? 1 : id % 2 && i === 1 ? -1 : 1), z + lz, a, b),
          h: h || (Math.max(a, b) > 9 ? 9 : 6 + ((id + i) % 6)) * (id === 7 ? 1.45 : 1),
          site,
          kind: id,
          i,
        });
      }
      if (campaign && id === 6) {
        for (const dz of [-25, 15])
          blocks.push({ ...rect(x + (i === 1 ? -17 : 14), z + dz, 1.08, 1.08), i, h: 9.5, site: 'steam' });
      }
      if (campaign && id === 7 && i === 2) {
        // Door leaves slide over an armoured bulkhead. Both attacks and
        // navigation use its footprint even while the doors are moving.
        for (const s of [-1, 1]) blocks.push({ ...rect(x + s * 67, z - 57, 35, 1.3), i, h: 25.4, site: 'hangar' });
      }
      if (campaign && id === 2) {
        for (const sign of [-1, 1]) {
          for (let j = -2; j <= 2; j++) {
            const u = i === 0 ? 15 : i === 1 ? 45 : 62;
            blocks.push({ ...rect(x + sign * u, z + j * 16, 4.4, 4.4), h: i === 1 ? 16.5 : 18, site: 'pillar', i });
          }
        }
      }
      for (const sign of [-1, 1]) {
        if (id === 3) blocks.push({ ...rect(x + sign * 38, z - 41, 20, 6), h: 8, i, diner: true });
        if (!campaign && id === 7) blocks.push({ ...rect(x + sign * 39, z - 37, 10, 10), h: 23, i });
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
    const ridges = campaign
      ? centres.map((c) => {
          const [u, v, w, d, h] = atlas[id][c.i][6];
          return { x: c.x + u, z: c.z + v, w, d, h, slope: Math.min(w * 0.46, Math.max(7, h * 1.52)) };
        })
      : centres.map((c) => ({
          x: c.x + [c.w * 0.29, 4, -c.w * 0.29][c.i],
          z: c.z + [0, -4, 5][c.i],
          w: [26, 20, 28][c.i],
          d: 28,
          h: heights[id] * (c.i === 1 ? 1 : 0.65),
          slope: 8,
        }));
    // The upper road carries Ted over the aqueduct. The exposed channel stays at water level.
    if (campaign && id === 1) {
      const a = links[1];
      ridges.push({ x: a.x, z: a.z, w: a.w, d: a.d, h: 3.4, slope: 5 });
    }
    const platforms = [];
    if (id === 4 || id === 7) {
      const c = centres[1];
      platforms.push({ x: c.x, z: c.z + 29, start: c.z + 29, end: c.z - 29, w: 9, d: 9, h: 1, active: false });
    }
    function datum(z) {
      if (!campaign || (id !== 4 && id !== 2)) return 0;
      const ramp = (a) => clamp((a.z + a.d / 2 - 2 - z) / (a.d - 4), 0, 1);
      return id === 4 ? 23 * ramp(links[1]) : -7 * (ramp(links[0]) - ramp(links[1]));
    }
    function height(x, z, groundOnly = false) {
      if (!groundOnly)
        for (const a of platforms) if (Math.abs(x - a.x) <= a.w / 2 && Math.abs(z - a.z) <= a.d / 2) return a.h;
      for (const a of ridges) {
        const edge = Math.min(a.w / 2 - Math.abs(x - a.x), a.d / 2 - Math.abs(z - a.z));
        if (edge > 0) return datum(z) + a.h * Math.min(1, edge / a.slope);
      }
      return datum(z);
    }
    const inside = (a, x, z, r = 0) => Math.abs(x - a.x) <= a.w / 2 + r && Math.abs(z - a.z) <= a.d / 2 + r;
    function legal(x, z, r = 0, cleared = 3, fly = false) {
      const pad = Math.min(0.45, r);
      const zone = floors.find(
        (a) =>
          (a.sluice === undefined || state.defended.includes(a.sluice)) &&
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
    // Walls and lids of the secret vaults also stop fire when the door is closed.
    for (const r of rooms) {
      for (const sign of [-1, 1]) {
        shells.push({ ...rect(r.door.x, r.z + sign * 5.49, 1, 5), h: 6 });
        shells.push({ ...rect(r.x, r.z + sign * 8, 18, 0.68), h: 6 });
      }
      shells.push(
        { ...rect(r.x + r.side * 17, r.z, 0.7, 16), h: 6 },
        { ...rect(r.x, r.z, 18, 16), base: 5.71, h: 6.3 },
        { ...rect(r.door.x, r.z, 0.98, 6), door: r, h: 6 },
      );
    }
    for (const a of floors) if (a.link) shells.push({ ...rect(a.x, a.z + a.d / 2 - 2, a.w, 0.42), link: a.link, h: 5 });
    const state = { cleared: mode === 'campaign' ? 0 : 3, defended: [], opening: [] };
    function inactive(b) {
      return b.door?.open || b.link <= state.cleared;
    }
    // Choose one side of a roof slab and keep the whole fuselage on that side.
    // Use the same slabs as the sight and projectile tests.
    function airspace(x, z, y, r, desired) {
      let lo = height(x, z) + r + 0.45,
        hi = Infinity;
      for (const a of canopies) {
        if (!inside(a, x, z, r + 0.2)) continue;
        const start = datum(a.z) + a.base,
          end = start + a.h - a.base;
        if (y >= end + r && desired > start) lo = Math.max(lo, end + r + 0.25);
        else hi = Math.min(hi, start - r - 0.3);
      }
      return hi < lo ? NaN : clamp(desired, lo, hi);
    }
    const obstacles = [blocks, canopies, shells];
    const grades =
      campaign && (id === 2 || id === 4)
        ? links.flatMap((a) => [a.z - a.d / 2 + 2, a.z + a.d / 2 - 2]).sort((a, b) => a - b)
        : [];
    // v is the displacement of this step, t a fraction of it. Keep the
    // surface point separate from the centre (important at grazing angles).
    function sweep(a, v, r, followFloor = false) {
      const minX = Math.min(a.x, a.x + v.x) - r,
        maxX = Math.max(a.x, a.x + v.x) + r;
      const minZ = Math.min(a.z, a.z + v.z) - r,
        maxZ = Math.max(a.z, a.z + v.z) + r;
      const minY = Math.min(a.y, a.y + v.y) - r,
        maxY = Math.max(a.y, a.y + v.y) + r;
      let result = null,
        block = null;
      function contact(t, point, normal) {
        if (result && t >= result.t) return;
        // Bias towards free space so the very first trace cannot hit its own face.
        result = { t, ...along(point, normal, 0.001), normal, block };
      }
      function nearby(b) {
        return b.x + b.w / 2 >= minX && b.x - b.w / 2 <= maxX && b.z + b.d / 2 >= minZ && b.z - b.d / 2 <= maxZ;
      }
      function volume(b, lo, hi, inset = 0) {
        if (hi < minY || lo > maxY) return;
        const base = ring(b, lo),
          top = ring(b, hi, inset);
        sweepFace(a, v, r, top, contact);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          sweepFace(a, v, r, [base[i], base[j], top[j], top[i]], contact);
        }
        if (block) sweepFace(a, v, r, base.reverse(), contact);
      }
      for (const list of obstacles)
        for (const b of list) {
          if (!nearby(b) || inactive(b)) continue;
          block = b;
          const y = datum(b.z);
          const lo = y + (b.base || 0),
            hi = y + b.h;
          if (a.y >= lo && a.y <= hi && inside(b, a.x, a.z)) {
            // A muzzle may already be embedded when a solid appears.
            const exits = [
              [a.x - b.x + b.w / 2, -1, 0, 0],
              [b.x + b.w / 2 - a.x, 1, 0, 0],
              [a.z - b.z + b.d / 2, 0, 0, -1],
              [b.z + b.d / 2 - a.z, 0, 0, 1],
              [a.y - lo, 0, -1, 0],
              [hi - a.y, 0, 1, 0],
            ];
            const [depth, x, dy, z] = exits.reduce((l, r) => (l[0] < r[0] ? l : r));
            const normal = { x, y: dy, z };
            contact(0, along(a, normal, depth), normal);
          } else volume(b, lo, hi);
        }
      if (followFloor) return result;
      block = null;
      // Each ridge has a flat top and four sloping sides. The ramps between
      // districts are separate strips and change gradient only at the landings.
      for (const b of ridges) {
        if (!nearby(b)) continue;
        const y = datum(b.z);
        volume(b, y, y + b.h, b.slope);
      }
      for (const b of platforms) if (nearby(b)) volume(b, Math.min(datum(b.z), b.h - 0.01), b.h);
      if (minY <= Math.max(datum(minZ), datum(maxZ))) {
        let z = minZ - 1;
        for (const end of [...grades.filter((s) => s > z && s < maxZ + 1), maxZ + 1]) {
          const low = datum(z),
            high = datum(end);
          sweepFace(
            a,
            v,
            r,
            [
              { x: minX - 1, y: low, z },
              { x: minX - 1, y: high, z: end },
              { x: maxX + 1, y: high, z: end },
              { x: maxX + 1, y: low, z },
            ],
            contact,
          );
          z = end;
        }
      }
      return result;
    }
    function solid(x, y, z) {
      for (const list of obstacles)
        for (const a of list) {
          if (!inside(a, x, z) || inactive(a)) continue;
          const above = y - datum(a.z);
          if (above >= (a.base || 0) && above <= a.h) return a;
        }
    }
    // Parametric intersection with horizontal slabs, shared by shots and line of sight.
    function trace(a, v, max) {
      for (const list of obstacles)
        for (const b of list) {
          if (inactive(b)) continue;
          const bottom = b.base || 0;
          const dx = v.x || 1e-8,
            dz = v.z || 1e-8,
            dy = v.y || 1e-8;
          const x = (b.x - a.x) / dx,
            z = (b.z - a.z) / dz,
            y = ((b.h + bottom) * 0.5 + datum(b.z) - a.y) / dy;
          const hx = Math.abs((b.w * 0.5) / dx),
            hz = Math.abs((b.d * 0.5) / dz),
            hy = Math.abs(((b.h - bottom) * 0.5) / dy);
          const lo = Math.max(x - hx, z - hz, y - hy, 0);
          if (lo < max && lo <= Math.min(x + hx, z + hz, y + hy)) max = lo;
        }
      // Only sample the short sections that actually cross raised ground.
      // Parametric t is in [0,1] for sight lines and in metres for a unit ray.
      const stride = Math.hypot(v.x, v.z);
      if (stride > 1e-6) {
        for (const ridge of ridges) {
          if (Math.min(a.y, a.y + v.y * max) > ridge.h + datum(ridge.z)) continue;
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
      if (campaign && (id === 2 || id === 4)) {
        // The bridge deck is linear between landings. Split the ray at each
        // change of gradient, then solve the floor intersection on that interval.
        let prev = 0;
        const cuts = [max];
        if (v.z)
          for (const link of links)
            for (const s of [-1, 1]) {
              const t = (link.z + s * (link.d / 2 - 2) - a.z) / v.z;
              if (t > 0 && t < max) cuts.push(t);
            }
        cuts.sort((u, v) => u - v);
        let h0 = a.y - datum(a.z);
        for (const end of cuts) {
          const h1 = a.y + v.y * end - datum(a.z + v.z * end);
          if (h1 < 0) {
            max = prev + (end - prev) * clamp(h0 / (h0 - h1), 0, 1);
            break;
          }
          h0 = h1;
          prev = end;
        }
      } else if (v.y < 0) max = Math.min(max, -a.y / v.y);
      return max;
    }
    if (campaign && id === 0) {
      // Move the existing workshop saw to the actual workbench. Preserve saved inventory indices.
      const saw = items.find((a) => a.g === 16);
      if (saw) Object.assign(saw, { x: centres[1].x - 44, z: centres[1].z + 11 });
    }
    // Preserve pickup indices while relocating any item covered by the survey.
    for (const a of items)
      if (!legal(a.x, a.z, 0.55, 3)) {
        const x = a.x,
          z = a.z;
        for (let j = 0; j < 240; j++) {
          const r = 1 + j * 0.13;
          a.x = x + Math.cos(j * 2.4) * r;
          a.z = z + Math.sin(j * 2.4) * r;
          if (legal(a.x, a.z, 0.65, 3)) break;
        }
      }
    return {
      campaign,
      state,
      canopies,
      shells,
      solid,
      sweep,
      airspace,
      datum,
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
      if (fly) {
        const body = p.r || r;
        if (g.map.blocks.some((b) => p.y - body < g.map.datum(b.z) + b.h && g.map.inside(b, x, z, r))) return false;
        if (
          g.map.shells.some(
            (b) =>
              !(b.door?.open || b.link <= g.cleared) &&
              g.map.inside(b, x, z, r) &&
              p.y - body < g.map.datum(b.z) + b.h &&
              p.y + body > g.map.datum(b.z) + (b.base || 0),
          )
        )
          return false;
        const free = g.map.airspace(x, z, p.y, body, p.y);
        if (!Number.isFinite(free) || Math.abs(free - p.y) > 0.035) return false;
      }
      return g.map.legal(x, z, r, g.cleared, fly);
    };
    if (legal(p.x + dx, p.z)) p.x += dx;
    if (legal(p.x, p.z + dz)) p.z += dz;
  }
  // One shared flow field per pursuit target. Cells are two world units across.
  function field(g) {
    const c = g.flight ? { ...g.map.links[1], d: 148 } : g.map.centres[g.area],
      radius = Math.ceil(Math.max(c.w + 36, c.d + 24) / 4),
      n = radius * 2 + 1,
      total = n * n,
      playerGrid = new Int16Array(total),
      guardGrid = new Int16Array(total),
      todo = new Int16Array(total);
    const cell = (p) =>
      clamp(Math.round((p.x - c.x) / 2) + radius, 0, n - 1) + n * clamp(Math.round((p.z - c.z) / 2) + radius, 0, n - 1);
    const pos = (i) => ({ x: c.x + ((i % n) - radius) * 2, z: c.z + (((i / n) | 0) - radius) * 2 });
    const nodes = Array.from({ length: total }, (_, i) => pos(i));
    const walkable = nodes.map((p) => Math.abs(p.z - c.z) < c.d / 2 + 12 && g.map.legal(p.x, p.z, 1.2, g.cleared));
    const edges = nodes.map((p, i) => [i - 1, i + 1, i + n, i - n].filter((j) => walkable[j] && dist(p, nodes[j]) < 3));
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
      // Prefer different equally short routes around cover. A unit's preferred
      // side is stable across ticks and can never beat one cell of progress.
      const bias = a.wing || 0,
        dx = p.x - a.x,
        dz = p.z - a.z;
      const norm = Math.max(1, Math.abs(dx) + Math.abs(dz));
      for (const j of edges[k]) {
        if (grid[j] < 0) continue;
        const v = nodes[j],
          ax = v.x - nodes[k].x,
          az = v.z - nodes[k].z;
        const alignment = (ax * dx + az * dz + bias * (ax * dz - az * dx)) / norm;
        const score = grid[j] - 0.17 * alignment;
        if (score < best) {
          target = v;
          best = score;
        }
      }
      return target;
    };
  }
  Object.assign(ST, { level, move, field, secrets, finds });
})();

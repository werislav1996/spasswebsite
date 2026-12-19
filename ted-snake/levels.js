// Authored on a 17×17 grid. Rectangles use x, y, width, height in cells.
(function () {
  'use strict';
  const worlds = [
    'Das Wohnzimmer',
    'Martins Küche',
    'Der Garten',
    'Das Badezimmer',
    'Das Fischlager',
    'Das Nassfutterlabor',
  ];
  const mazes = [
    ['Freie Bahn', []],
    [
      'Doppeltor',
      [
        [4, 3, 1, 4],
        [4, 10, 1, 4],
        [12, 3, 1, 4],
        [12, 10, 1, 4],
      ],
    ],
    [
      'Spangen',
      [
        [2, 3, 6, 1],
        [2, 4, 1, 3],
        [9, 13, 6, 1],
        [14, 10, 1, 3],
        [6, 11, 1, 4],
        [10, 2, 1, 4],
      ],
    ],
    [
      'Innenhof',
      [
        [3, 3, 4, 1],
        [10, 3, 4, 1],
        [3, 13, 4, 1],
        [10, 13, 4, 1],
        [3, 4, 1, 3],
        [13, 4, 1, 3],
        [3, 10, 1, 3],
        [13, 10, 1, 3],
        [8, 6, 1, 1],
        [8, 10, 1, 1],
      ],
    ],
  ];
  const block = (kind, x, y, w = 1, h = 1) => ({ kind, x, y, w, h });
  const shape =
    (kind) =>
    (...args) =>
      block(kind, ...args);
  const sofa = shape('sofa'),
    box = shape('box'),
    leg = shape('leg'),
    table = shape('table'),
    fridge = shape('fridge'),
    fence = shape('fence'),
    bed = shape('flowers'),
    pond = shape('pond'),
    chair = shape('chair'),
    tub = shape('tub'),
    wash = shape('washer'),
    rack = shape('rack'),
    crate = shape('crate'),
    bench = shape('bench');
  const ice = shape('ice'),
    belt = shape('belt'),
    rug = shape('rug');
  const levels = [];
  function level(name, goal, target, blocks, extra = {}) {
    levels.push({ name, world: Math.floor(levels.length / 5), goal, target, blocks, ...extra });
  }
  // Pickups for collection missions are fixed, with no random refill.
  const collect = (name, fish, blocks, extra) =>
    level(name, 'collect', fish.length, blocks, { fish, ...extra });
  const escape = (name, exit, blocks, extra) => level(name, 'exit', 1, blocks, { exit, ...extra });
  const switches = (name, pads, exit, blocks, extra) =>
    level(name, 'switch', pads.length, blocks, { pads, exit, ...extra });
  // A and B are reusable. Their passages only remove cells from the old
  // walls, so the original route around the furniture always stays available.
  const gate = (letter, pad, ...cells) => ({ letter, pad, cells });
  const patrol = (type, x, y, dx, dy, range) => ({ type, x, y, dx, dy, range });
  const bot = (...args) => patrol('bot', ...args);
  const ball = (...args) => patrol('ball', ...args);

  collect(
    'Unter dem Sofa',
    [
      [11, 8],
      [14, 5],
      [3, 12],
    ],
    [sofa(2, 3, 6, 2), box(12, 12, 2, 2)],
    { floor: [rug(5, 6, 7, 5)] }
  );
  level(
    'Platz auf dem Teppich',
    'length',
    8,
    [leg(4, 4), leg(12, 4), leg(4, 12), leg(12, 12), box(2, 7, 2, 2)],
    { floor: [rug(4, 4, 9, 9)] }
  );
  escape('Die Kartonburg', [14, 2], [box(10, 1, 2, 6), box(12, 5, 4, 2), sofa(3, 11, 8, 2), box(4, 2, 2, 3)]);
  level('Saugroboter im Dienst', 'time', 20, [sofa(2, 2, 5, 2), leg(3, 12), leg(12, 12), box(13, 2, 2, 2)], {
    timedFish: [[11, 5], [5, 10]],
    movers: [bot(2, 6, 1, 0, 12), bot(10, 10, 0, 1, 5)],
  });
  collect(
    'Hinter den Tischbeinen',
    [
      [13, 8],
      [8, 2],
      [1, 8],
      [14, 14],
      [5, 10],
      [2, 4],
    ],
    [leg(5, 5), leg(11, 5), leg(5, 11), leg(11, 11), sofa(1, 13, 6, 2), box(12, 2, 3, 2)],
    { movers: [ball(7, 4, 1, 0, 7)], floor: [rug(5, 5, 7, 7)] }
  );

  level('Doppelter Käse', 'length', 12, [table(3, 3, 4, 3), fridge(13, 10, 2, 4)], { menu: [3, 0] });
  collect(
    'Kühlschrank offen',
    [
      [14, 3],
      [13, 13],
      [8, 14],
      [3, 3],
      [8, 5],
    ],
    [fridge(10, 2, 2, 5), table(3, 10, 5, 3), chair(9, 11), chair(5, 6)]
  );
  escape(
    'Die Speisekammer',
    [2, 2],
    [table(4, 1, 2, 6), fridge(1, 5, 3, 2), table(9, 10, 6, 3), chair(11, 4)],
    { movers: [ball(1, 9, 1, 0, 14)] }
  );
  level(
    'Mittagsservice',
    'time',
    28,
    [fridge(1, 1, 2, 4), table(7, 3, 5, 2), table(4, 11, 6, 2), chair(13, 13)],
    {
      timedFish: [[14, 5], [3, 10]],
      movers: [bot(4, 6, 1, 0, 10), ball(12, 7, 0, 1, 8)],
      menu: [3, 0],
    }
  );
  switches(
    'Herd aus!',
    [
      [1, 8],
      [13, 2],
      [14, 14],
    ],
    [8, 1],
    [table(3, 3, 6, 2), table(3, 11, 6, 2), fridge(12, 6, 2, 5)],
    { menu: [0, 3] }
  );

  collect(
    'Im Blumenbeet',
    [
      [12, 8],
      [8, 2],
      [2, 6],
      [2, 14],
      [11, 13],
    ],
    [bed(3, 3, 4, 2), bed(10, 4, 4, 2), bed(4, 11, 4, 2), pond(13, 11, 3, 3)]
  );
  escape(
    'Ein Loch im Zaun',
    [15, 15],
    [fence(1, 5, 13, 1), fence(3, 11, 13, 1), pond(6, 13, 4, 2), bed(9, 1, 2, 3)]
  );
  level(
    'Gartenparty',
    'length',
    13,
    [table(5, 2, 5, 3), chair(3, 3), chair(11, 3), pond(2, 10, 4, 4), bed(11, 10, 3, 3), fence(8, 12, 1, 4)],
    { menu: [0, 0, 3] }
  );
  level('Rasenmäher', 'time', 35, [bed(2, 2, 3, 3), pond(12, 2, 3, 3), bed(12, 12, 3, 3), chair(2, 13)], {
    timedFish: [[7, 4], [11, 13], [4, 11]],
    movers: [bot(1, 6, 1, 0, 14), bot(15, 10, -1, 0, 14), ball(10, 1, 0, 1, 14)],
  });
  switches(
    'Sprinkleranlage',
    [
      [8, 1],
      [1, 8],
      [15, 8],
      [8, 15],
    ],
    [15, 1],
    [fence(4, 2, 1, 5), fence(12, 10, 1, 5), pond(7, 10, 3, 3), bed(8, 4, 5, 2), chair(4, 12)]
  );

  escape('Nasse Pfoten', [14, 3], [tub(2, 2, 6, 3), wash(11, 2, 2, 4), wash(3, 11, 3, 3)], {
    floor: [ice(10, 7, 4, 3), ice(6, 12, 4, 2)],
  });
  collect(
    'Schaumbad',
    [
      [1, 2],
      [12, 3],
      [8, 13],
      [15, 9],
      [4, 9],
      [3, 14],
    ],
    [tub(5, 2, 6, 3), wash(11, 10, 3, 3)],
    { floor: [ice(2, 5, 3, 3), ice(6, 10, 3, 2), ice(13, 6, 3, 2)] }
  );
  level('Schleudergang', 'time', 38, [wash(2, 3, 3, 3), wash(12, 3, 3, 3), tub(5, 12, 7, 3)], {
    timedFish: [[9, 5], [13, 11], [3, 14]],
    floor: [ice(6, 6, 5, 1), ice(4, 10, 8, 1)],
    movers: [ball(12, 7, 0, 1, 8), bot(1, 9, 1, 0, 9)],
  });
  level(
    'Handtuchrolle',
    'length',
    16,
    [tub(2, 2, 3, 5), tub(12, 10, 3, 5), wash(9, 3, 2, 3), wash(5, 11, 2, 3)],
    { floor: [ice(6, 2, 2, 4), ice(10, 11, 2, 4), ice(1, 9, 3, 2)] }
  );
  switches(
    'Wasser abstellen',
    [
      [2, 3],
      [8, 1],
      [14, 12],
      [6, 14],
    ],
    [15, 2],
    [tub(4, 4, 8, 2), wash(2, 10, 3, 3), wash(10, 10, 3, 3)],
    {
      gates: [gate('A', 0, [5, 4], [5, 5]), gate('B', 1, [10, 4], [10, 5])],
      floor: [ice(6, 9, 4, 3), ice(13, 4, 2, 5)],
      movers: [ball(1, 7, 1, 0, 10)],
    }
  );

  collect(
    'Frische Lieferung',
    [
      [3, 2],
      [8, 4],
      [13, 2],
      [1, 13],
      [10, 12],
      [14, 15],
    ],
    [rack(5, 1, 1, 6), rack(11, 1, 1, 6), crate(3, 11, 3, 3), crate(12, 11, 2, 2)],
    { floor: [belt(6, 9, 7, 1)] }
  );
  escape(
    'Gegen den Strom',
    [1, 1],
    [rack(3, 1, 1, 6), rack(7, 10, 1, 6), rack(12, 2, 1, 7), crate(9, 3, 2, 2)],
    { floor: [belt(1, 9, 5, 1), belt(5, 5, 6, 1), ice(10, 11, 3, 3)] }
  );
  level(
    'Tiefgekühlt',
    'length',
    19,
    [rack(2, 3, 5, 1), rack(10, 3, 5, 1), crate(7, 11, 3, 3), crate(2, 11, 2, 2)],
    { floor: [ice(5, 5, 7, 2), ice(11, 10, 4, 2)], menu: [0, 5, 1] }
  );
  level(
    'Nachtschicht',
    'time',
    42,
    [rack(2, 2, 1, 11), rack(14, 4, 1, 11), crate(6, 3, 3, 2), crate(8, 12, 3, 2)],
    { floor: [belt(4, 7, 9, 1), ice(5, 10, 3, 2)], movers: [bot(4, 6, 1, 0, 9), bot(12, 9, -1, 0, 9)] }
  );
  switches(
    'Kühlkette',
    [
      [1, 2],
      [15, 2],
      [1, 14],
      [15, 14],
      [8, 6],
    ],
    [8, 15],
    [rack(3, 3, 1, 10), rack(13, 3, 1, 10), crate(6, 2, 5, 2), crate(6, 12, 5, 2)],
    {
      gates: [gate('A', 0, [3, 10]), gate('B', 3, [13, 6])],
      floor: [belt(5, 10, 6, 1), ice(10, 5, 2, 4)],
      movers: [ball(1, 1, 1, 0, 14)],
    }
  );

  escape('Wurmloch', [14, 2], [bench(11, 0, 1, 7), bench(12, 6, 5, 1), bench(3, 10, 9, 2)], {
    portals: [
      [2, 3],
      [14, 4],
    ],
  });
  level('Versuchsreihe B', 'length', 22, [bench(3, 3, 3, 3), bench(11, 11, 3, 3), bench(3, 12, 4, 2)], {
    menu: [1, 7, 3, 4, 8],
    portals: [
      [13, 3],
      [8, 14],
    ],
    movers: [bot(2, 7, 1, 0, 12)],
  });
  collect(
    'Fischbeschleuniger',
    [
      [1, 1],
      [6, 3],
      [14, 2],
      [13, 7],
      [1, 10],
      [5, 14],
      [10, 11],
      [15, 15],
    ],
    [bench(3, 0, 1, 6), bench(9, 2, 2, 5), bench(3, 11, 1, 6), bench(12, 10, 1, 6)],
    {
      floor: [belt(5, 9, 7, 1)],
      portals: [
        [1, 4],
        [14, 12],
      ],
      movers: [ball(5, 6, 1, 0, 3), bot(6, 13, 1, 0, 5)],
    }
  );
  level('Kernschmelze', 'time', 50, [bench(3, 3, 4, 2), bench(10, 12, 4, 2), bench(3, 12, 3, 2)], {
    timedFish: [[13, 3], [3, 14], [12, 11], [3, 5]],
    portals: [
      [14, 3],
      [2, 14],
    ],
    menu: [8, 5, 7, 2, 6],
    movers: [bot(1, 6, 1, 0, 14), ball(11, 2, 0, 1, 9), bot(15, 10, -1, 0, 14)],
  });
  switches(
    'Das letzte Dösli',
    [
      [1, 1],
      [15, 1],
      [8, 5],
      [1, 15],
      [15, 15],
      [9, 13],
    ],
    [8, 1],
    [bench(4, 1, 1, 6), bench(12, 1, 1, 6), bench(4, 10, 1, 6), bench(12, 10, 1, 6), bench(6, 11, 5, 1)],
    {
      gates: [gate('A', 2, [4, 4], [12, 13]), gate('B', 5, [12, 4], [4, 13])],
      portals: [
        [2, 5],
        [14, 11],
      ],
      floor: [belt(6, 3, 5, 1), ice(6, 14, 3, 2)],
      menu: [1, 8, 7, 0],
      movers: [bot(2, 9, 1, 0, 12), ball(6, 6, 1, 0, 4)],
    }
  );

  const data = { levels, worlds, mazes };
  if (typeof module !== 'undefined') module.exports = data;
  else window.TedLevels = data;
})();

// GOLD MEINER! · Die fünf Reviere. Alle Positionen beziehen sich auf die Objektmitte.
(function (GM) {
  'use strict';

  // Halbe Breite, halbe Höhe, CHF, Sekunden für einen Einzug über 410 px.
  const items = {
    gold1: [22, 18, 50, 1.5], gold2: [34, 28, 100, 3],
    gold3: [47, 42, 250, 5.5], gold4: [65, 57, 500, 6.9],
    diamond: [24, 21, 600, 1], ruby: [22, 24, 350, 1.4],
    rock1: [30, 25, 11, 3.3], rock2: [53, 45, 20, 6.5],
    fish: [32, 18, 75, .8], can: [24, 30, 150, 1.8],
    premium: [29, 33, 300, 2.5], golden: [34, 39, 750, 4.2],
    dry: [32, 40, 15, 3.4], burger: [33, 28, 120, 1.7],
    ball: [24, 24, 40, .95], cheese: [36, 26, 180, 2.8],
    bag: [29, 34, 0, 2.1], box: [39, 35, 0, 3.5],
    carrot: [18, 36, 0, 0], martin: [50, 53, 10, 8],
    diana: [40, 51, 100, 3.4], lara: [40, 51, 250, 3],
    tnt: [27, 36, 0, 0], mole: [35, 32, 600, 2],
    cart: [42, 35, 600, 3.6], mouse: [33, 20, 75, 1.2],
    bird: [28, 23, 100, 1.2]
  };

  // Konvexe Konturen, im Uhrzeigersinn, in Einheiten der beiden Halbachsen.
  // Dieselbe Liste verwenden Zeichnung und kontinuierliche Kollisionsprüfung.
  const hulls = {
    gold1: [[-.98,-.27],[-.21,-1],[.66,-.72],[1,.3],[.35,.95],[-.68,.78]],
    gold2: [[-1,.24],[-.76,-.63],[-.12,-1],[.54,-.86],[1,-.2],[.89,.53],[.12,1],[-.73,.82]],
    gold3: [[-.96,-.28],[-.4,-.98],[.15,-.88],[.77,-.41],[1,.34],[.48,.95],[-.35,.91],[-1,.46]],
    gold4: [[-1,-.06],[-.84,-.54],[-.21,-.99],[.58,-.83],[.97,-.12],[.91,.54],[.37,.95],[-.4,.87],[-.94,.53]],
    rock1: [[-1,-.22],[-.36,-.97],[.56,-.82],[.99,.18],[.5,.9],[-.61,.83]],
    rock2: [[-1,.28],[-.76,-.64],[-.17,-.99],[.59,-.8],[1,.1],[.66,.83],[-.39,.95]],
    diamond: [[-.99,-.27],[-.54,-.91],[.54,-.91],[.99,-.27],[0,1]],
    ruby: [[-.95,-.22],[-.53,-.98],[.58,-.85],[.97,.07],[.3,.96],[-.54,.79]],
    cheese: [[-1,-.08],[.46,-.96],[.99,-.45],[.97,.66],[.39,.94],[-1,.64]],
    carrot: [[-.88,-.42],[-.56,-.91],[.58,-.98],[.91,-.29],[.13,1],[-.18,.92]]
  };

  const worlds = ['Der Vorgarten', 'Martins Keller', 'Schweizer Goldmine', 'Das geheime Futterlager', 'Teds Tiefbohrung'];
  // Notation: Fund:x,y oder Fund:x,y:Weg nach jeder Seite,Tempo. Die zweite
  // Spalte ergänzt im schweren Modus gezielt einen Stein vor einer Schussbahn.
  const fields = [
    ['Teds erste Schicht', 'rock1:708,245',
      'fish:144,310 gold2:408,302 gold1:626,344 can:879,290 gold1:1094,369',
      'gold3:252,457 rock1:500,472 can:744,442 gold2:960,520',
      'ball:87,599 gold1:368,650 gold4:578,651 fish:820,603 rock1:1076,673'],
    ['Zwischen den Wurzeln', 'rock1:447,246',
      'gold2:246,288 ball:567,292 can:757,330 gold3:1027,309',
      'gold1:85,444 rock1:341,402 gold3:473,505 gold1:664,470 rock1:893,431',
      'can:214,566 fish:349,696 gold2:599,646 gold4:829,629 can:1115,584'],
    ['Kies im Katzenbeet', 'rock1:670,242',
      'can:120,329 rock1:392,288 ruby:493,358 fish:769,299 can:975,348',
      'gold4:265,479 gold2:629,422 rock2:856,485 premium:1104,452',
      'ruby:86,631 bag:407,550 gold3:530,664 ball:725,567 ruby:842,665 gold3:1080,677'],
    ['Die Dose hinter dem Stein', 'rock1:502,247',
      'premium:194,283 gold3:375,336 rock1:626,274 bag:887,282 fish:1086,281',
      'gold3:87,474 rock2:477,468 can:651,414 premium:919,428',
      'can:227,541 premium:352,628 gold4:576,653 ruby:759,538 ruby:888,675 ruby:1078,574'],
    ['Finger weg vom Rüebli', 'rock1:752,248',
      'bag:270,308 premium:514,271 rock1:626,348 carrot:898,289 gold3:1098,325',
      'gold3:121,432 can:381,422 gold4:708,502 ruby:962,424',
      'fish:195,583 rock2:344,638 ruby:531,556 can:579,702 carrot:850,625 diamond:958,665 premium:1115,563'],

    ['Keller mit Verpflegung', 'rock1:451,250',
      'burger:132,289 ruby:322,344 bag:544,300 premium:810,304 premium:1104,331',
      'gold4:191,475 ruby:419,444 martin:668,462 diamond:945,423',
      'diamond:90,638 box:390,629 gold3:514,662 ruby:861,692 burger:902,575 gold4:1085,637'],
    ['Die Getränkereserve', 'rock1:649,248',
      'box:245,295 ruby:439,313 burger:557,386 rock1:815,286 ruby:1087,320',
      'rock2:138,428 premium:358,475 gold3:710,425 box:983,379',
      'gold4:171,632 bag:461,594 ruby:526,691 diamond:596,540 gold2:626,705 gold4:824,637 burger:1019,548 diamond:1115,666'],
    ['Zwei Gänge, ein Burger', 'rock1:516,246',
      'gold3:166,329 rock1:366,301 premium:625,285 ruby:898,338 diamond:1080,295',
      'bag:228,457 premium:460,405 rock2:765,436 gold4:1034,508',
      'gold4:116,644 diamond:365,608 burger:509,521 box:601,660 ruby:667,548 martin:874,615 diamond:1120,606'],
    ['Der falsche Safe', 'rock1:732,247',
      'premium:118,307 golden:322,350 bag:594,279 diamond:760,308 box:950,303 burger:1070,289',
      'gold2:133,459 diamond:412,464 rock2:604,423 ruby:789,458 gold4:988,503',
      'diamond:103,602 gold4:288,616 dry:476,570 diamond:612,617 box:763,690 premium:898,635 diamond:1117,692'],
    ['Feierabend auf Raten', 'rock1:417,246',
      'burger:164,336 rock1:324,294 ruby:548,342 diamond:746,312 box:1006,299',
      'diamond:94,454 gold4:368,487 martin:612,481 premium:855,432 ruby:1102,439',
      'gold3:187,633 diamond:457,659 box:651,649 rock2:799,585 diamond:910,638 gold4:1085,630'],

    ['Glück auf, Maulwurf', 'rock1:675,247',
      'premium:118,312 diamond:391,282 rock1:555,308 diamond:854,295 golden:1076,333',
      'gold4:214,488 mole:603,456:162,81 gold4:950,491',
      'diamond:96,659 gold3:361,619 bag:511,676 diamond:684,579 cheese:802,695 diamond:967,641 ruby:1125,558'],
    ['Vorfahrt für die Lore', 'rock1:444,244',
      'gold3:238,301 ruby:529,291 rock1:710,328 cheese:1028,293',
      'diamond:119,426 gold4:423,456 cart:869,454:157,98',
      'diamond:287,557 diamond:595,523 diamond:709,612 bag:988,591',
      'gold4:131,657 cheese:455,673 rock1:870,691 diamond:1105,694'],
    ['Der Käseexpress', 'rock1:754,248',
      'diamond:141,331 cheese:376,291 mouse:633,342:121,139 golden:958,305',
      'gold4:277,492 bag:512,463 rock2:751,453 diamond:1102,422',
      'ruby:99,576 mole:515,594:117,86 diamond:713,609 gold4:982,565',
      'gold3:282,678 diamond:618,695 cheese:870,707 diamond:1110,690'],
    ['Quarz zwischen den Schienen', 'rock1:559,247',
      'bag:154,304 rock1:347,300 cart:721,329:164,113 diamond:1084,292',
      'gold4:249,462 ruby:486,429 ruby:659,471 gold3:916,434',
      'diamond:81,541 diamond:414,563 rock2:567,609 diamond:783,588 ruby:1088,574',
      'mouse:253,681:112,163 diamond:479,699 gold4:930,658'],
    ['Die goldene Weiche', 'rock1:673,239',
      'gold2:159,296 mole:433,311:124,112 cheese:777,286 rock1:937,311 ruby:1109,323',
      'diamond:264,410 gold4:549,460 diamond:746,417 gold3:1000,461',
      'gold4:142,571 rock2:379,550 cart:796,561:129,145',
      'diamond:290,699 ruby:506,664 bag:665,689 diamond:889,678 golden:1090,622'],

    ['Zündstoff im Futterlager', 'rock1:434,247',
      'premium:145,303 bag:257,279 dry:583,301 ruby:801,318 can:1073,320',
      'diamond:92,451 tnt:388,463 gold4:690,490 premium:935,431',
      'golden:194,566 golden:522,579 carrot:916,536 diamond:1099,532',
      'ruby:101,690 gold3:326,676 diamond:609,694 golden:946,663 box:1107,685'],
    ['Diana kennt den Ausgang', 'rock1:683,243',
      'ruby:183,317 rock1:372,295 golden:564,349 carrot:836,304 golden:1048,322',
      'gold4:258,479 diana:492,492 tnt:622,437 tnt:756,450 diamond:968,456',
      'diamond:96,557 premium:374,619 ruby:631,585 dry:879,555 bag:1104,583',
      'golden:207,682 diamond:519,691 diamond:782,698 gold3:1000,675'],
    ['Laras Werkzeugkiste', 'rock1:462,246',
      'golden:112,321 ball:361,355:110,142 tnt:639,285 golden:851,305 diamond:1074,292',
      'diamond:159,467 ruby:411,469 lara:687,450 bag:933,441',
      'diamond:292,572 golden:519,585 rock2:815,545 gold4:1086,527',
      'golden:118,650 diamond:409,685 golden:656,665 ruby:926,664 diamond:1104,699'],
    ['Die Kettenreaktion', 'rock1:726,246',
      'bag:203,291 ruby:416,333 rock1:617,289 ruby:881,322 diamond:1092,300',
      'golden:97,443 golden:289,460 tnt:538,448 tnt:665,474 tnt:798,455 diamond:1048,449',
      'carrot:130,573 diamond:415,540 box:632,585 premium:904,571 golden:1101,579',
      'diamond:92,677 gold4:317,676 ruby:568,702 diamond:785,670 golden:971,693'],
    ['Letzte Dose vor Ladenschluss', 'rock1:517,241',
      'diamond:122,315 golden:356,311 carrot:652,312 burger:894,327:101,107',
      'tnt:115,421 dry:464,453 golden:746,444 golden:958,458 ruby:1121,435',
      'diamond:117,547 diana:332,555 diamond:607,557 tnt:699,555 lara:1014,567',
      'golden:82,681 diamond:493,663 box:693,678 golden:886,682 diamond:1103,696'],

    ['Der letzte Sonnenstrahl', 'rock1:714,245',
      'ruby:132,298 bird:395,319:135,124 premium:798,305 diamond:1026,320',
      'golden:238,449 tnt:475,437 rock2:636,435 ruby:909,456 golden:1116,426',
      'diamond:99,566 carrot:335,546 mole:635,565:157,111 diamond:1009,565',
      'gold4:228,665 golden:492,687 diamond:797,696 gold3:923,667 ruby:1129,689'],
    ['Fremdverkehr in der Tiefe', 'rock1:469,244',
      'diamond:145,294 rock1:346,302 ruby:590,340 cart:908,301:118,144',
      'golden:233,422 bag:455,455 tnt:700,438 golden:936,472 diamond:1107,460',
      'mouse:258,552:130,170 diamond:538,551 dry:826,561 ruby:1029,584',
      'ruby:93,695 golden:364,664 diamond:696,684 gold4:934,687 golden:1118,693'],
    ['Picknick am Erdkern', 'rock1:676,246',
      'golden:121,331 burger:396,297:118,95 rock1:782,323 diamond:1021,295',
      'diamond:261,434 premium:490,420 martin:648,454 box:893,435 golden:1096,442',
      'gold4:143,574 diamond:352,557 tnt:531,551 ruby:767,575 diamond:978,536',
      'golden:266,694 ruby:460,675 cart:777,679:152,141 diamond:1080,675'],
    ['Flucht vor dem Gemüse', 'rock1:538,245',
      'golden:168,328 carrot:379,286 mole:704,327:119,104 diamond:1035,300',
      'golden:95,420 diamond:306,438 diamond:509,455 tnt:670,465 tnt:782,454 golden:1111,435',
      'diamond:231,570 cart:508,573:127,146 carrot:738,564 ruby:988,553',
      'gold4:110,668 golden:364,677 ruby:675,683 diamond:897,692 golden:1102,679'],
    ['Ein letztes Mal kurbeln', 'rock1:726,244',
      'diamond:135,298 rock1:303,317 mole:526,309:110,161 golden:901,319 diamond:1093,292',
      'golden:205,448 martin:414,459 tnt:590,431 tnt:728,452 lara:889,454 diamond:1077,423',
      'diamond:103,558 diamond:338,582 golden:531,560 cart:834,568:139,165',
      'diana:181,680 golden:413,694 diamond:636,661 golden:926,685 diamond:1121,553']
  ];

  const training = ['Probebohrung', '',
    'gold1:136,302 gold2:329,332 gold3:536,309 rock2:787,317 can:1011,284',
    'diamond:82,455 fish:254,431 bag:415,461 martin:624,459 carrot:903,428 ruby:1082,412',
    'premium:132,576 box:322,554 rock1:498,551 burger:769,545 golden:995,574',
    'gold4:201,676 cheese:454,681 mole:745,671:147,88 tnt:1114,678'];

  const exercises = {
    window: { title: 'Das freie Fenster', world: 5, time: Infinity, target: 0,
      task: 'Fange den Maulwurf mit einem Schuss. Der Filter warnt vor Martin.' },
    two: { title: 'Zwei Züge vor Schluss', world: 3, time: 4, target: 1200,
      task: 'Hole 1’200 CHF in 4 Sekunden. Der letzte Schuss zählt noch.' }
  };
  function exerciseLayout(id) {
    // Die ursprünglichen IDs bestimmen Laufrichtung und Länge der Wendepause.
    if (id === 'window') return layout('classic', 25).filter(o => o.kind === 'mole' || o.kind === 'martin');
    if (id === 'two') return parseField('diamond:380,486 gold4:600,577 diamond:820,486');
    throw new RangeError('Unbekannte Übung');
  }

  // Drittes Wegfeld A/B: Ein Antrieb pro Förderband. Die Ladung wendet
  // gleichzeitig, auch wenn die Kralle schon ein Stück herausgepickt hat.
  const shafts = [
    ...fields.slice(20),
    ['Nachschub für die Chefetage', '',
      'diamond:175,297:94,122,A golden:461,297:94,122,A diamond:749,297:94,122,A ruby:1024,297:94,122,A',
      'golden:94,422 ruby:307,429 tnt:510,422 rock2:635,431 diamond:879,413 golden:1095,432',
      'diamond:238,544 mole:632,557:172,154 carrot:889,557 diamond:1060,546',
      'ruby:104,669 golden:387,681 diamond:623,689 gold4:855,667 golden:1105,686'],
    ['Gegenverkehr am Buffet', '',
      'golden:171,308:86,99,A diamond:435,308:86,99,A tnt:733,308:86,99,A golden:1021,308:86,99,A',
      'diamond:211,425:81,153,B ruby:469,425:81,153,B diamond:749,425:81,153,B golden:1022,425:81,153,B',
      'diamond:106,549 martin:338,566 box:521,545 tnt:680,541 rock1:803,553 ruby:992,566',
      'gold4:164,677 golden:444,692 diamond:651,670 golden:873,681 diamond:1114,684'],
    ['Freie Fahrt dank Zündschnur', '',
      'cart:246,301:134,140 golden:503,288 diamond:729,311 ruby:913,291 golden:1102,301',
      'diamond:126,410 tnt:392,401 tnt:530,405 rock2:663,410 diamond:897,436 bag:1102,440',
      'golden:168,531:96,154,A diamond:438,531:96,154,A diamond:702,531:96,154,A golden:989,531:96,154,A',
      'ruby:92,665 diamond:286,692 golden:489,666 lara:659,674 golden:853,688 diamond:1097,667'],
    ['Rüebli auf der Überholspur', '',
      'carrot:186,296:105,165,B diamond:468,296:105,165,B carrot:742,296:105,165,B golden:1022,296:105,165,B',
      'diamond:91,424 golden:267,422 tnt:484,421 diamond:654,398 rock1:851,415 golden:1081,444',
      'mole:272,550:152,103 ruby:565,536 tnt:748,542 cart:979,558:111,161',
      'golden:107,676 diamond:331,691 golden:567,679 diamond:794,659 ruby:980,695 diamond:1121,676'],
    ['Die geteilte Nachtschicht', '',
      'ruby:124,291 diamond:333,309 rock1:542,284 golden:773,316 bird:1000,301:124,137',
      'golden:146,406:80,95,A diamond:392,406:80,95,A tnt:590,429 diamond:792,458:83,151,B golden:1050,458:83,151,B',
      'diamond:100,534 diana:295,547 ruby:472,538 tnt:614,570 golden:796,571 diamond:990,580',
      'gold4:147,680 golden:352,677 diamond:580,694 ruby:760,682 golden:940,697 diamond:1111,680']
  ];

  // Reihenfolge, Spiegelung und Laufrichtung wechseln nur zwischen geprüften
  // Varianten. Keine zufällig blockierten Fundorte im Endlosbetrieb.
  function mix(value) {
    let n = Math.imul(value ^ (value >>> 16), 0x7feb352d);
    n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
    return (n ^ (n >>> 16)) >>> 0;
  }
  function endlessVariant(level, seed, count) {
    // Alle Schrittweiten sind sowohl zu 20 (alte Spielstände) als auch
    // zu 40 teilerfremd. Jedes Grundfeld kommt vor der ersten Wiederholung.
    const span = 4 * count;
    const block = Math.floor((level - 1) / span);
    const order = mix(seed + block);
    const stride = [3, 7, 13, 17][order % 4];
    return (seed % count + (level - 1) % span * stride + (order >>> 2) % 4 * count) % span;
  }
  function layout(mode, level, seed = 1, layoutVersion = 2) {
    const endless = mode === 'endless';
    const count = layoutVersion === 1 ? 5 : shafts.length;
    const variant = endless ? endlessVariant(level, seed, count) : 0;
    // Same campaign difficulty, independent of the player's local timezone.
    if (mode === 'daily') {
      const flags = mix(seed + 113 * level);
      return parseField(fields[level - 1].slice(2).join(' '), seed, level, !!(flags & 1), !!(flags & 2));
    }
    const field = mode === 'practice' ? training : endless ? shafts[variant % count] : fields[level - 1];
    const entries = field.slice(mode === 'hard' ? 1 : 2).join(' ');
    return parseField(entries, seed, level, variant % (2 * count) >= count, variant >= 2 * count);
  }
  function parseField(entries, seed = 1, level = 1, mirror = false, reverse = false) {
    return entries.split(' ').map((entry, id) => {
      const [kind, coords, track] = entry.split(':');
      const [rx, ry, value, basePull] = items[kind];
      const pull = kind === 'bag' ? (14 + mix(seed + level * 129 + id) % 17) / 10 : basePull;
      let [x, y] = coords.split(',').map(Number);
      if (mirror) x = 1200 - x;
      const [distance = 0, speed = 0, belt] = track ? track.split(',') : [];
      const range = Number(distance);
      const direction = belt ? (belt === 'A' ? 1 : -1) : (id % 2 ? 1 : -1);
      const vx = speed * direction * (reverse ? -1 : 1);
      const cargo = kind === 'cart' || kind === 'mole' ? 'diamond' : '';
      return { id, kind, x, y, rx, ry, value, pull, homeX: x, range, vx, pause: 0, cargo, ...(belt && { belt }) };
    });
  }

  Object.assign(GM, {
    items, hulls, layout, exercises, exerciseLayout,
    shaftName: (level, seed) => shafts[endlessVariant(level, seed, shafts.length) % shafts.length][0],
    worldName: world => worlds[world - 1],
    levelName: level => fields[level - 1]?.[0] || 'Schacht ' + level
  });
})(globalThis.GM ||= {});

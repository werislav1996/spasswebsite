/* METAL TED · Einsatzbuch. Alle Positionen in Weltpixeln, y ist die Fußlinie.
 * Eine Szene startet an x. Gruppen besitzen eigene Ankunftsorte und Verzögerungen.
 * Nur Aufstieg, Sabotage, Verteidigung und Maschinenkämpfe sperren den Weg. */
(function (root) {
  'use strict';
  const GROUND = 420;
  const group = (x, kind, roles, delay = 0, y = GROUND) => ({ x, kind, roles: roles.split(' '), delay, y });
  const scene = (x, type, objective, groups = [], options = {}) => ({ x, type, objective, groups, ...options });
  const mid = (x) => scene(x, 'mid', 'Zwischenboss', [], { camera: 'arena', finish: 'boss' });
  const route = (label, from, to, y, access, deck, guards, reward, trap) => ({
    label,
    from,
    to,
    y,
    access,
    deck,
    guards: guards.split(' '),
    reward,
    trap,
  });
  // Down through a grate follows a separate service floor below street level.
  const tunnels = {
    burgerhof: [490, 1530, 'Kanal 9', 'disguise', 'acid'],
    abriss: [5450, 6630, 'Unterführung', 'brawler', 'arc'],
    chefetage: [580, 1440, 'Kabelschacht', 'spider', 'food'],
    express: [1840, 2980, 'Posttunnel', 'runner', 'mg'],
    frost: [1470, 2350, 'Heizkeller', 'medic', 'plasma'],
    hafen: [650, 1630, 'Schmugglerlager', 'shield', 'charge'],
    finale: [1570, 2190, 'Versorgungstunnel', 'flamer', 'ice'],
  };
  const DEFINITIONS = {
    burgerhof: {
      name: 'Martins Burgerviertel',
      short: 'Burgerviertel',
      boss: 'martin',
      bossName: 'Martin · Burger-Belagerer',
      mini: 'forkKing',
      miniName: 'Der Gabelstapler-König',
      color: '#ffbc58',
      subtitle: 'Über die Feuerleiter zur Grillküche oder unten durch die Lieferzone. Setz den Werkstattkran in Gang.',
      length: 7460,
      card: 420,
      vehicle: ['forklift', 2200, 3500],
      challenge: 'Kran einsetzen',
      checkpoints: [1840, 3510, 5130],
      sections: [
        [0, 'Burgerstraße', 'street'],
        [1820, 'Werkstatthöfe', 'workshop'],
        [3490, 'Das Futterdepot', 'depot'],
        [5770, 'Martins Vorplatz', 'forecourt'],
      ],
      buildings: [
        ['diner', -60, 390, 200, 'MIT ALLEM!'],
        ['shop', 570, 480, 217, 'MARTINS GRILL'],
        ['apartment', 1170, 340, 217, 'OBEN OHNE GURKE'],
        ['garage', 1940, 420, 248, 'ÖL & MIAU'],
        ['workshop', 2640, 625, 181, 'NACHTSCHICHT'],
        ['depot', 3630, 600, 178, 'REGAL A · THUNFISCH'],
        ['depot', 5100, 480, 236, 'NASSFUTTER'],
        ['diner', 5930, 380, 235, 'DRIVE-IN'],
        ['diner', 6930, 510, 167, 'BURGER-FESTUNG'],
      ],
      decor: [
        ['lamp', 330],
        ['car', 1530],
        ['tree', 1730],
        ['crane', 2330, 590],
        ['fence', 3260],
        ['conveyor', 3660, 460],
        ['car', 5310],
        ['tree', 5610],
        ['bench', 5770],
        ['lamp', 6360],
      ],
      routes: [
        route('Feuerleiter · Grillterrasse', 390, 1510, 217, 'ladder', 'balcony', 'sniper lobber', 'shotgun', 'steam'),
        route('Hebebühne · Nachtwerkstatt', 2320, 3310, 181, 'lift', 'girder', 'mechanic gunner', 'arc', 'spark'),
        route('Hochregal A', 3370, 4230, 178, 'stairs', 'belt', 'shield', 'rocket', 'press'),
      ],
      platforms: [
        [1090, 316, 250, 'balcony'],
        [2010, 322, 161, 'lift'],
        [2870, 315, 230, 'car'],
        [3650, 324, 400, 'belt'],
        [5130, 315, 204, 'shelf'],
        [5390, 236, 230, 'shelf'],
        [5910, 324, 155, 'step'],
      ],
      props: [
        ['window', 893],
        ['car', 1080],
        ['sign', 1300, 217],
        ['barrel', 1660],
        ['switch', 2030],
        ['metal', 2460],
        ['machine', 2820],
        ['pipe', 3040],
        ['crate', 3560],
        ['crate', 3610],
        ['crate', 3610, 376],
        ['cage', 3950, 324],
        ['metal', 4800],
        ['metal', 5160],
        ['barrel', 5300],
        ['barrel', 5370],
        ['lamp', 6010],
      ],
      secrets: [
        ['vending', 920, 217, 'Grillmenü ohne Salat', 'triple'],
        ['wall', 3090, 181, 'Werkstatt für neun Leben', 'charge'],
        ['fridge', 5510, 236, 'Das heimliche Nassfutterlager', 'food'],
      ],
      surfaces: [
        ['oil', 2530, 2900],
        ['belt', 3540, 4130],
      ],
      traps: [
        ['steam', 850],
        ['saw', 2720],
        ['press', 3840],
      ],
      scenes: [
        scene(160, 'skirmish', 'Durch die Hinterhöfe', [group(720, 'door', 'gunner')]),
        scene(650, 'ambush', 'Achtung, Lieferverkehr!', [group(1170, 'window', 'lobber gunner')], {
          event: 'van',
          camera: 'lead',
        }),
        scene(1440, 'bonus', 'Biker vor dem Hof stoppen', [group(1990, 'walk', 'biker')], {
          limit: 8,
          reward: 'magnet',
        }),
        scene(
          2190,
          'vehicle',
          'Mit der Gabel durch die Werkstatt',
          [group(2780, 'truck', 'shield heavy'), group(3090, 'rope', 'brawler', 2.2)],
          { event: 'crane' }
        ),
        scene(3350, 'rescue', 'Katze aus dem Hochregal retten', [group(3970, 'door', 'disguise gunner')], {
          target: 3950,
          reward: 'berserk',
        }),
        mid(4270),
        scene(5170, 'pursuit', 'Durch den Verladehof', [
          group(5700, 'forklift', 'flamer medic'),
          group(6100, 'drop', 'para', 2),
        ]),
        scene(
          5740,
          'defend',
          'Schütze die Lieferung',
          [group(6250, 'door', 'runner'), group(6280, 'truck', 'gunner runner', 3)],
          { duration: 7, reward: 'overdrive', camera: 'hold' }
        ),
      ],
    },
    abriss: {
      name: 'Dianas Baustelle',
      short: 'Baustelle',
      boss: 'diana',
      bossName: 'Diana · Doppelstinkefinger',
      mini: 'digger',
      miniName: 'Der Abrissbagger',
      color: '#f2b735',
      subtitle: 'Halte Sprung an der gelben Leiter. Überquere den Kran, bevor unten die Böden nachgeben.',
      length: 7970,
      card: 730,
      vehicle: ['tank', 3470, 4430],
      challenge: 'Über die Brücke',
      checkpoints: [1440, 2980, 4440, 6820],
      sections: [
        [0, 'Bauzufahrt', 'construction'],
        [1480, 'Abbruchhaus', 'demolition'],
        [2980, 'Mischergrube', 'pit'],
        [5340, 'Brücke & Unterführung', 'underpass'],
        [6770, 'Dianas Abrissfläche', 'arena'],
      ],
      buildings: [
        ['siteOffice', -20, 375, 225, 'BAULEITUNG DIANA'],
        ['ruin', 700, 535, 226, 'RÜCKBAU 02'],
        ['ruin', 1610, 583, 86, 'HAUS 9'],
        ['siteOffice', 2490, 430, 160, 'KRANAUSSTIEG'],
        ['pumpHouse', 3430, 400, 206, 'BETONWERK'],
        ['bridgeHouse', 5590, 305, 204, 'WEST'],
        ['pumpHouse', 6250, 389, 204, 'OST'],
        ['ruin', 7480, 470, 172, 'DIANA REISST AB'],
      ],
      decor: [
        ['barrier', 380],
        ['crane', 550, 550],
        ['crane', 2040, 615],
        ['excavator', 3040],
        ['pipes', 4070],
        ['fence', 4490],
        ['crane', 5460, 540],
        ['excavator', 6920],
      ],
      routes: [
        route('Außengerüst', 420, 1270, 226, 'stairs', 'grate', 'bomber jetpack', 'paper', 'saw'),
        route('Brücke 04', 5360, 6650, 204, 'ramp', 'bridge', 'sniper para', 'plasma', 'slam'),
      ],
      platforms: [
        [1550, 327, 462, 'collapse'],
        [1680, 236, 467, 'collapse'],
        [1560, 146, 490, 'collapse'],
        [1670, 54, 505, 'collapse'],
        [1780, -40, 432, 'roof'],
        [2170, -40, 370, 'crane'],
        [2500, 54, 221, 'girder'],
        [2680, 154, 245, 'roof'],
        [2870, 253, 160, 'girder'],
        [3140, 315, 145, 'lift'],
        [3650, 320, 340, 'girder'],
        [5950, 312, 140, 'swing'],
      ],
      ladders: [
        [1830, -40, 420],
        [2560, 54, 420],
      ],
      props: [
        ['scaffold', 771],
        ['barrel', 995],
        ['cage', 1940, 146],
        ['metal', 2830],
        ['car', 3440],
        ['machine', 3800],
        ['barrel', 3900],
        ['brace', 6090],
        ['pipe', 6300],
        ['crate', 6800],
      ],
      secrets: [
        ['sign', 1070, 226, 'Unfallfrei seit vier Sekunden', 'grenades'],
        ['vending', 2040, -40, 'Kaffee über den Wolken', 'mini'],
        ['wall', 6440, 420, 'Keller der Bauleitung', 'slow'],
      ],
      surfaces: [['oil', 3650, 3980]],
      traps: [
        ['saw', 1200],
        ['ball', 3370],
        ['slam', 5770],
        ['saw', 6220],
      ],
      scenes: [
        scene(180, 'assault', 'Ins Abbruchviertel', [group(760, 'door', 'runner bomber')]),
        scene(870, 'ambush', 'Gerüst sichern', [group(1460, 'drop', 'para')]),
        scene(1490, 'climb', 'Gelbe Leiter hoch · Sprung halten', [group(2220, 'rope', 'jetpack', 1, 145)], {
          event: 'collapse',
          target: 2370,
          top: 75,
          camera: 'rise',
        }),
        scene(
          2840,
          'vehicle',
          'Panzer gegen Beton',
          [group(3650, 'door', 'rocketeer shield'), group(4090, 'forklift', 'heavy mechanic', 3)],
          { event: 'mixer' }
        ),
        mid(4460),
        scene(
          5300,
          'platform',
          'Brücke oder Unterführung',
          [group(5880, 'tunnel', 'flamer'), group(6500, 'rope', 'runner', 2)],
          { event: 'bridge' }
        ),
        scene(6300, 'bonus', 'Baggerdepot räumen', [group(6880, 'walk', 'exo')], { limit: 9, reward: 'explosive' }),
      ],
    },
    chefetage: {
      name: 'Laras Nassfutterzentrale',
      short: 'Zentrale',
      boss: 'lara',
      bossName: 'Lara · Dosen-Direktorin',
      mini: 'press3000',
      miniName: 'Dosenpresser 3000',
      color: '#6ff8d4',
      subtitle: 'Umgehe die Kameras im Wartungsschacht. Schalte den Strom ab und drehe das Band um.',
      length: 7660,
      card: 1950,
      vehicle: ['walker', 3030, 4130],
      challenge: 'Kein Alarm',
      checkpoints: [1660, 3040, 4140, 5060, 6340],
      sections: [
        [0, 'Sicherheitskontrolle', 'security'],
        [1650, 'Abfüllung', 'production'],
        [3020, 'Dosenpressen', 'presses'],
        [5030, 'Glasgang & Server', 'office'],
        [6320, 'Chefetage', 'vault'],
      ],
      buildings: [
        ['gatehouse', -25, 390, 222, 'PFÖRTNER'],
        ['administration', 540, 680, 218, 'AUSWEIS BITTE'],
        ['production', 1720, 493, 159, 'MIX 07'],
        ['production', 2520, 395, 211, 'ABFÜLLUNG'],
        ['production', 3500, 510, 180, 'PRESSE'],
        ['office', 5190, 452, 154, 'LEITSTAND'],
        ['office', 5860, 345, 154, 'SERVER'],
        ['vault', 6370, 350, 208, 'KÜHLRAUM'],
        ['vault', 7080, 530, 155, 'DIREKTION'],
      ],
      decor: [
        ['fence', 353],
        ['tanks', 1420],
        ['conveyor', 2160, 350],
        ['tanks', 2870],
        ['conveyor', 3200, 350],
        ['pipes', 3990],
        ['lamp', 5100],
        ['tanks', 6740],
      ],
      routes: [
        route('Wartungsschacht', 400, 1420, 218, 'ladder', 'duct', 'spider', 'acid', 'steam'),
        route('Mischerturm', 1670, 2910, 159, 'lift', 'belt', 'officer generator', 'arc', 'press'),
        route('Panorama · Glasgang', 4940, 6230, 154, 'stairs', 'glass', 'sniper drone', 'ice', 'laser'),
      ],
      platforms: [
        [660, 318, 290, 'duct'],
        [1860, 320, 280, 'belt'],
        [2680, 314, 200, 'lift'],
        [3660, 325, 260, 'shelf'],
        [5230, 311, 170, 'girder'],
        [5630, 244, 180, 'lift'],
        [5890, 320, 240, 'shelf'],
      ],
      props: [
        ['power', 470],
        ['camera', 805, 325],
        ['door', 1180],
        ['switch', 1800],
        ['pipe', 2090],
        ['metal', 2320],
        ['machine', 2770],
        ['barrel', 3540],
        ['crate', 3670],
        ['cage', 5400, 311],
        ['camera', 5740, 322],
        ['machine', 6120],
        ['fridge', 6490],
      ],
      secrets: [
        ['wall', 1100, 218, 'Laras Passwort ist „Miau“', 'helper'],
        ['fridge', 2420, 159, 'Probe 9 · Nur für Katzen', 'food'],
        ['sign', 6040, 154, 'Mitarbeiter des Monats', 'triple'],
      ],
      surfaces: [
        ['belt', 1910, 2830],
        ['belt', 3210, 3930],
      ],
      traps: [
        ['laser', 995],
        ['steam', 2080],
        ['press', 2450],
        ['press', 3350],
        ['laser', 5590],
      ],
      scenes: [
        scene(170, 'stealth', 'Stromkasten oder Schacht', [group(930, 'door', 'turret mechanic')], { event: 'scan' }),
        scene(1130, 'ambush', 'Durch die Schleuse', [group(1690, 'lift', 'officer drone')], { condition: 'alarm' }),
        scene(
          1690,
          'sabotage',
          'Mischer zerstören',
          [group(2340, 'command', 'stamper generator'), group(2780, 'door', 'spider', 3)],
          { target: 2770, reward: 'repair' }
        ),
        scene(3110, 'vehicle', 'Pressenstraße freikämpfen', [
          group(3730, 'door', 'turret commander'),
          group(3920, 'rope', 'jetpack', 1.8),
        ]),
        mid(4170),
        scene(5060, 'rescue', 'Ins Kontrollbüro', [group(5530, 'window', 'medic officer')], {
          target: 5400,
          reward: 'slow',
        }),
        scene(5620, 'machine', 'Serverkühlung zerstören', [group(6170, 'lift', 'exo mechanic')], {
          target: 6120,
          reward: 'overdrive',
        }),
      ],
    },

    express: {
      name: 'Der Nachtexpress',
      short: 'Nachtexpress',
      boss: 'engine',
      bossName: 'Der Schwarzfahrer',
      mini: 'railgun',
      miniName: 'Gepanzerter Geschützwaggon',
      color: '#abafff',
      subtitle: 'Am gelben Steg zum Gegenzug wechseln. Extra · Über die erste Leiter aufs Dach, einen Gegner besiegen und bis zum Dachende oben bleiben.',
      length: 7310,
      card: 300,
      vehicle: ['jeep', 2160, 3600],
      challenge: 'Auf den Gegenzug',
      rooftop: { label: 'Auf dem Zugdach', bonus: 350 },
      checkpoints: [1750, 3630, 4590, 6010],
      sections: [
        [0, 'Nachtbahnhof', 'station'],
        [1560, 'Gegenzug', 'parallel'],
        [3330, 'Eisentunnel', 'tunnel'],
        [4580, 'Blitzviadukt', 'viaduct'],
        [5990, 'Lok 13', 'engine'],
      ],
      buildings: [
        ['coach', -40, 394, 233, 'NACHTPOST'],
        ['coach', 542, 579, 215, 'SCHLAFWAGEN'],
        ['flat', 1240, 392, 295, 'FISCH'],
        ['coach', 1840, 645, 185, 'GLEIS 2'],
        ['flat', 2690, 493, 285, 'EILGUT'],
        ['coach', 3260, 425, 250, 'TUNNEL'],
        ['coach', 4760, 511, 209, 'ZOLL'],
        ['flat', 5520, 435, 265, 'MILCH'],
        ['coach', 6200, 358, 212, 'HEIZER'],
      ],
      decor: [
        ['lamp', 394],
        ['fence', 1650],
        ['lamp', 6030],
      ],
      routes: [
        route('Schlafwagendach', 348, 1250, 215, 'ladder', 'roof', 'sniper', 'mini', 'spark'),
        route('Gegenzug · Gleis 2', 1560, 3220, 185, 'ramp', 'train', 'para heavy', 'charge', 'steam'),
        route('Zollabteil oben', 4550, 5700, 209, 'lift', 'train', 'jetpack', 'arc', 'spark'),
      ],
      platforms: [
        [556, 318, 255, 'shelf'],
        [1920, 308, 305, 'shelf'],
        [2140, 90, 186, 'girder'],
        [4960, 315, 300, 'shelf'],
      ],
      props: [
        ['lamp', 450],
        ['window', 870],
        ['cage', 1310],
        ['metal', 2050],
        ['barrel', 2750],
        ['machine', 3220],
        ['door', 5070],
        ['barrel', 5510],
        ['pipe', 6050],
      ],
      secrets: [
        ['vending', 1000, 215, 'Fahrkarte für eine Katze', 'slow'],
        ['sign', 2250, 90, 'Gleis acht von neun', 'plasma'],
        ['wall', 5380, 209, 'Schlafwagen voller Sardinen', 'magnet'],
      ],
      gaps: [
        [1135, 1215],
        [1640, 1740],
        [5290, 5400],
        [5990, 6060],
      ],
      traps: [
        ['steam', 850],
        ['spark', 2580],
        ['steam', 5010],
      ],
      scenes: [
        scene(170, 'skirmish', 'Fahrkartenkontrolle', [group(760, 'door', 'officer brawler')]),
        scene(1120, 'pursuit', 'Wechsle das Gleis', [group(1650, 'drop', 'para jetpack')], { event: 'uncouple' }),
        scene(
          1990,
          'vehicle',
          'Flugeskorte abschütteln',
          [group(2760, 'rope', 'jetpack drone'), group(3290, 'drop', 'para', 2)],
          { camera: 'lead' }
        ),
        scene(2930, 'bonus', 'Motor vor dem Tunnel treffen', [group(3500, 'door', 'heavy')], {
          target: 3220,
          limit: 6,
          reward: 'berserk',
        }),
        mid(3700),
        scene(4610, 'assault', 'Den Zollwagen stürmen', [group(5080, 'door', 'shield flamer')]),
        scene(5410, 'escape', 'Über die letzte Kupplung', [group(6070, 'drop', 'para rocketeer')], {
          event: 'uncouple',
        }),
      ],
    },
    frost: {
      name: 'Operation Tiefgekühlt',
      short: 'Tiefgekühlt',
      boss: 'titan',
      bossName: 'Der Tiefkühl-Titan',
      mini: 'blower',
      miniName: 'Die Schneefräse',
      color: '#99e6ff',
      subtitle: 'Auf dem See bricht das Eis. Wärme dich in den orange beleuchteten Hallen auf.',
      length: 7520,
      card: 970,
      vehicle: ['jeep', 2430, 3960],
      challenge: 'Beide Heizräume',
      checkpoints: [1730, 3980, 4900, 6200],
      sections: [
        [0, 'Fischmarkt im Eis', 'snow'],
        [1480, 'Räucherei', 'warm'],
        [2480, 'Schollenpass', 'lake'],
        [4870, 'Heizhalle', 'warm'],
        [5900, 'Schockfroster', 'snow'],
      ],
      buildings: [
        ['cold', -65, 400, 243, 'EISZEIT'],
        ['cold', 625, 553, 212, 'FANGFRISCH'],
        ['warm', 1480, 917, 177, 'RÄUCHEREI'],
        ['cold', 3350, 420, 251, 'KÜHLZUG'],
        ['warm', 4900, 915, 147, 'HEIZHALLE'],
        ['cold', 6070, 366, 225, '−40 °C'],
        ['cold', 7000, 470, 199, 'POLAR 9'],
      ],
      decor: [
        ['pipes', 1260],
        ['conveyor', 1880],
        ['car', 3080],
        ['tanks', 5880],
      ],
      routes: [
        route('Kühlcontainer', 390, 1240, 212, 'ramp', 'ice', 'sniper', 'flame', 'icicle'),
        route('Räucherofen', 1350, 2320, 177, 'lift', 'grate', 'flamer', 'acid', 'steam'),
        route('Warmluftkanal', 4680, 5820, 147, 'stairs', 'duct', 'spider medic', 'ice', 'steam'),
      ],
      platforms: [
        [900, 308, 207, 'ice'],
        [1860, 313, 330, 'belt'],
        [2770, 352, 388, 'ice'],
        [3240, 289, 275, 'ice'],
        [5360, 327, 302, 'lift'],
      ],
      props: [
        ['fridge', 470],
        ['pipe', 1010],
        ['switch', 1580],
        ['cage', 2150, 313],
        ['car', 3360],
        ['machine', 3670],
        ['metal', 5140],
        ['barrel', 5660],
        ['pipe', 6250],
      ],
      secrets: [
        ['sign', 800, 212, 'Fischstäbchen mit Gräten', 'helper'],
        ['wall', 2040, 177, 'Die geheime Räucherkammer', 'explosive'],
        ['fridge', 5550, 147, 'Hundert Portionen auf Eis', 'mini'],
      ],
      surfaces: [
        ['ice', 300, 1380],
        ['belt', 1600, 2180],
        ['ice', 2460, 3940],
        ['ice', 5920, 6390],
      ],
      traps: [
        ['icicle', 1180],
        ['steam', 2030],
        ['icicle', 3470],
        ['icicle', 6130],
      ],
      scenes: [
        scene(210, 'ambush', 'Frostige Begrüßung', [group(800, 'window', 'disguise runner')]),
        scene(1420, 'rescue', 'Öffne den Käfig', [group(2070, 'door', 'flamer medic')], {
          target: 2150,
          reward: 'repair',
        }),
        scene(
          2410,
          'pursuit',
          'Vollgas über den See',
          [group(3080, 'walk', 'biker'), group(3590, 'drop', 'para bomber', 2)],
          { event: 'thaw', camera: 'lead' }
        ),
        mid(4010),
        scene(
          4950,
          'defend',
          'Heizkessel verteidigen',
          [group(5520, 'door', 'brawler'), group(5510, 'rope', 'spider heavy', 3)],
          { duration: 8, reward: 'triple' }
        ),
        scene(5740, 'platform', 'Vorsicht, Eiszapfen!', [group(6270, 'tunnel', 'exo')]),
      ],
    },
    hafen: {
      name: 'Hafen der verdammten Dosen',
      short: 'Dosenhafen',
      boss: 'frigate',
      bossName: 'Die Dosenfregatte',
      mini: 'patrol',
      miniName: 'Patrouillenboot',
      color: '#53d2db',
      subtitle: 'Unter dem Hafenkran wartet dein Boot. Spring über die Minen und häng die Patrouille ab.',
      length: 8160,
      card: 650,
      vehicle: ['boat', 1930, 4240],
      challenge: 'Boot heil anlegen',
      checkpoints: [1810, 4260, 5190, 6800],
      sections: [
        [0, 'Schmugglerkai', 'wharf'],
        [1860, 'Sturmfahrt', 'sea'],
        [4260, 'Reede', 'roadstead'],
        [5170, 'Containerbrücke', 'containers'],
        [6790, 'Trockendock', 'dock'],
      ],
      buildings: [
        ['hangar', -80, 436, 226, 'HAFEN 8'],
        ['box', 660, 665, 193, 'SARDINEN'],
        ['box', 1450, 345, 270, 'FRAGIL'],
        ['box', 5380, 422, 220, 'OSTKAI'],
        ['hangar', 6060, 591, 163, 'ZOLLFREI'],
        ['box', 6820, 310, 266, 'DECK 1'],
      ],
      decor: [
        ['crane', 380, 540],
        ['crane', 1480, 470],
        ['lamp', 5160],
        ['crane', 5630, 540],
        ['fence', 6660],
      ],
      routes: [
        route('Schmugglersteg', 397, 1470, 193, 'stairs', 'girder', 'rocketeer', 'plasma', 'ball'),
        route('Containerbrücke', 5110, 5940, 220, 'ladder', 'bridge', 'heavy', 'mini', 'spark'),
        route('Dach der Zollhalle', 5850, 6700, 163, 'lift', 'girder', 'para shield', 'food', 'ball'),
      ],
      platforms: [
        [890, 304, 315, 'car'],
        [2260, 378, 233, 'float'],
        [2720, 388, 218, 'float'],
        [3180, 374, 241, 'float'],
        [3710, 386, 239, 'float'],
        [5500, 319, 181, 'swing'],
        [6240, 309, 365, 'shelf'],
      ],
      props: [
        ['switch', 520],
        ['metal', 1000],
        ['barrel', 1580],
        ['barrel', 1670],
        ['lamp', 1920],
        ['brace', 5530],
        ['cage', 6320, 309],
        ['machine', 6640],
      ],
      secrets: [
        ['wall', 1240, 193, 'Piratensender Schnurr FM', 'arc'],
        ['vending', 5680, 220, 'Seemannsgarn im Becher', 'berserk'],
        ['fridge', 6480, 163, 'Schmuggelware mit Soße', 'grenades'],
      ],
      traps: [
        ['ball', 1070],
        ['mine', 2430],
        ['mine', 3080],
        ['mine', 3890],
        ['ball', 5660],
      ],
      scenes: [
        scene(180, 'assault', 'Zum Kran', [group(805, 'door', 'shield gunner')], { event: 'crane' }),
        scene(1020, 'ambush', 'Zollrazzia', [group(1550, 'tunnel', 'disguise brawler')]),
        scene(
          1810,
          'boat',
          'Schnellboot am Steg · E',
          [group(2660, 'skiff', 'gunner'), group(3430, 'skiff', 'rocketeer', 2.5), group(4070, 'skiff', 'heavy', 4.4)],
          { event: 'chase', camera: 'lead' }
        ),
        mid(4310),
        scene(5210, 'platform', 'Zum Containerkran', [group(5690, 'rope', 'spider runner')]),
        scene(5920, 'rescue', 'Schmugglerkatze befreien', [group(6450, 'door', 'commander shield')], {
          target: 6320,
          reward: 'triple',
        }),
        scene(6370, 'machine', 'Ankerwinde sprengen', [], { target: 6640 }),
      ],
    },
    finale: {
      name: 'Das letzte Abendessen',
      short: 'Abendessen',
      boss: 'napf',
      bossName: 'Projekt NAPF-0',
      mini: 'squad',
      miniName: 'Elite · Schild, Faust & Funk',
      color: '#ff9372',
      subtitle: 'Schieß die Käfige am Tor auf. Die Crew öffnet den Kransteg über dem Hangar. Oder nimm unten den Laufroboter.',
      length: 8640,
      exit: 1160,
      card: 1770,
      vehicle: ['walker', 2680, 4150],
      bypass: {
        id: 'crew-bridge', label: 'Kransteg', access: 'ladder',
        from: 2470, to: 4070, y: 108, gaps: [[2980, 3070], [3590, 3690]], spark: 3330,
        cages: [605, 1110],
      },
      challenge: 'Flucht in 8 Sekunden',
      checkpoints: [1560, 2580, 4160, 5120, 6430],
      sections: [
        [0, 'Panzertor', 'gate'],
        [1500, 'Versorgungstunnel', 'tunnel'],
        [2580, 'Hangar Null', 'hangar'],
        [5090, 'Reservelager', 'reserve'],
        [6330, 'Reaktorkern', 'reactor'],
        [7480, 'Notausgang', 'escape'],
      ],
      buildings: [
        ['bunker', -20, 464, 160, 'SPERRZONE'],
        ['bunker', 672, 709, 209, 'TOR 0'],
        ['lab', 1620, 765, 139, 'KONTROLLE'],
        ['hangar', 2930, 780, 185, 'HANGAR'],
        ['box', 3870, 315, 238, 'VORRAT'],
        ['lab', 5320, 720, 128, 'RESERVE'],
        ['bunker', 6790, 615, 160, 'REAKTOR'],
        ['lab', 7740, 478, 240, 'AUSGANG'],
      ],
      decor: [
        ['lamp', 480],
        ['pipes', 1390],
        ['conveyor', 1840],
        ['tanks', 2710],
        ['crane', 3350, 490],
        ['conveyor', 5650],
        ['tanks', 6240],
        ['pipes', 7640],
      ],
      routes: [
        route('Torwache', 410, 1420, 209, 'ladder', 'bridge', 'sniper generator', 'charge', 'laser'),
        route('Kontrollraum', 1450, 2430, 139, 'stairs', 'glass', 'spider', 'acid', 'press'),
        route('Lastenaufzug', 5070, 6150, 128, 'lift', 'belt', 'commander drone', 'food', 'steam'),
      ],
      platforms: [
        [946, 319, 303, 'girder'],
        [1780, 320, 280, 'belt'],
        [3000, 315, 200, 'swing'],
        [3430, 223, 236, 'girder'],
        [5520, 314, 396, 'belt'],
        [7620, 324, 210, 'collapse'],
        [7910, 240, 271, 'collapse'],
      ],
      props: [
        ['power', 535],
        ['cage', 605, 305],
        ['cage', 1110, 319],
        ['camera', 780, 315],
        ['door', 1290],
        ['switch', 1700],
        ['machine', 2320],
        ['car', 3200],
        ['barrel', 3740],
        ['metal', 3840],
        ['cage', 5680, 314],
        ['pipe', 6020],
        ['crate', 6340],
        ['barrel', 7890],
      ],
      secrets: [
        ['sign', 1180, 209, 'Wachkatze außer Dienst', 'explosive'],
        ['wall', 2090, 139, 'Schaltplan für den Dosenöffner', 'slow'],
        ['fridge', 5920, 128, 'Die eiserne Reserve', 'triple'],
      ],
      surfaces: [
        ['belt', 1700, 2360],
        ['belt', 5330, 5980],
      ],
      traps: [
        ['laser', 1070],
        ['press', 2020],
        ['spark', 3520],
        ['steam', 5900],
        ['slam', 8030],
      ],
      scenes: [
        scene(100, 'rescue', 'Käfig treffen · Crew befreien', [group(870, 'door', 'turret officer')], {
          event: 'crew', target: 605,
        }),
        scene(1030, 'ambush', 'Alarm im Tunnel', [group(1590, 'lift', 'commander runner')], { condition: 'alarm' }),
        scene(
          1490,
          'sabotage',
          'Zerstöre die Zugangskontrolle',
          [group(1970, 'tunnel', 'shield medic'), group(2370, 'door', 'stamper', 2)],
          { target: 2320, reward: 'repair' }
        ),
        scene(
          2650,
          'vehicle',
          'Hangar · Laufroboter oder zu Fuß',
          [group(3280, 'truck', 'exo mechanic'), group(3900, 'drop', 'para jetpack', 3)],
          { camera: 'lead', event: 'hangar' }
        ),
        mid(4220),
        scene(
          5130,
          'rescue',
          'Befreie den Vorkoster',
          [group(5640, 'lift', 'turret generator'), group(6050, 'rope', 'flamer', 2)],
          { target: 5680, reward: 'berserk' }
        ),
        scene(5940, 'bonus', 'Letzte Wache', [group(6450, 'command', 'commander heavy')], {
          limit: 9,
          reward: 'overdrive',
        }),
      ],
    },
  };

  function addDeck(w, x, y, width, type, routeId = null) {
    const p = {
      id: 'deck-' + w.platforms.length,
      x,
      y,
      startX: x,
      startY: y,
      w: width,
      h: 14,
      type,
      routeId,
      glass: type === 'glass',
      material: 'metal',
      oneWay: true,
      blockShots: ['roof', 'duct', 'train', 'glass', 'shelf', 'balcony'].includes(type),
      blockGrenades: true,
    };
    w.platforms.push(p);
    return p;
  }

  // Die Monteure hängen den Steg erst nach der Rettung ein. Vorher sind auch
  // über Autodach, Kran und Laufroboter keine unsichtbaren Böden erreichbar.
  function freeCrew(w) {
    const r = w.bypass;
    if (++r.crew === 1) {
      w.routes.push(r);
      w.ladders.push({ x: r.from + 45, top: r.y, bottom: GROUND });
      let start = r.from + 30;
      for (const [end, next] of r.gaps) {
        addDeck(w, start, r.y, end - start, 'duct', r.id);
        start = next;
      }
      addDeck(w, start, r.y, r.to - start, 'duct', r.id);
      w.traps.push({ kind: 'spark', x: r.spark, y: r.y, next: 0, routeId: r.id });
    } else {
      w.traps = w.traps.filter(t => t.routeId !== r.id);
    }
    return r.crew;
  }

  function build(id) {
    if (!DEFINITIONS[id]) id = 'burgerhof';
    const d = DEFINITIONS[id],
      end = d.length - (d.exit || 0);
    const w = {
      id,
      length: d.length,
      end,
      buildings: [],
      doors: [],
      ramps: [],
      platforms: [],
      solids: [],
      guards: [],
      routes: [],
      pickups: [],
      props: [],
      ladders: [],
      traps: [],
      gaps: [],
      surfaces: [],
      decor: [],
      sections: d.sections.map(([from, label, kind], i) => ({
        id: kind + from,
        from,
        label: label.toUpperCase(),
        kind,
        to: d.sections[i + 1]?.[0] ?? d.length + 1,
      })),
    };
    if (d.bypass) w.bypass = { ...d.bypass, crew: 0 };
    const [entry, exit, label, guard, prize] = tunnels[id];
    w.tunnel = { entry, exit, label, guard, prize, floor: 604 };
    const zone = (x) => w.sections.find((s) => x < s.to) || w.sections.at(-1);
    function building(type, x, width, roofY, sign) {
      const b = {
        id: id + '-house-' + x,
        type,
        x,
        y: GROUND,
        w: width,
        h: GROUND - roofY,
        roofY,
        sign,
        depth: 23,
        detailSeed: Math.abs(x) % 59,
        zoneId: zone(x).id,
        cutaway: true,
      };
      w.buildings.push(b);
    }
    function door(x, index) {
      const b = w.buildings.find((b) => b.x <= x && x < b.x + b.w);
      w.doors.push({
        id: 'door-' + x,
        x,
        y: GROUND,
        roofY: b?.roofY ?? 208,
        buildingId: b?.id,
        style: b?.type,
        gate: index,
      });
    }
    const deck = (...args) => addDeck(w, ...args);
    const ladder = (x, top, bottom, routeId) => w.ladders.push({ x, top, bottom, routeId });
    const trap = (kind, x, y = GROUND) => w.traps.push({ kind, x, y, next: 0 });
    const pickup = (type, x, y = GROUND, weapon) => w.pickups.push({ type, x, y: y - 26, ttl: Infinity, weapon });
    d.buildings.forEach((a) => building(...a));
    d.platforms.forEach((a) => deck(...a));
    d.ladders?.forEach((a) => ladder(...a));
    for (const [type, x, width] of d.decor)
      w.decor.push({ type, x, y: GROUND, w: width, zoneId: zone(x).id, seed: x % 71 });
    for (const [kind, from, to] of d.surfaces || []) w.surfaces.push({ kind, from, to });
    for (const [from, to] of d.gaps || []) w.gaps.push({ from, to });
    for (const a of d.traps) trap(...a);
    for (const spec of d.routes) {
      const { from, to, y, access, guards, reward } = spec,
        routeId = 'path-' + from;
      const x = from + (access === 'ladder' ? 30 : access === 'lift' ? 137 : 236),
        span = to - x;
      w.routes.push({ ...spec, id: routeId, start: x });
      if (access === 'ladder') ladder(x + 15, y, GROUND, routeId);
      else if (access === 'lift') {
        deck(from, y, 155, 'lift', routeId);
        ladder(x - 28, y, GROUND);
      } else
        w.ramps.push({
          id: 'ramp-' + from,
          x1: from,
          y1: GROUND - 35,
          x2: x,
          y2: y,
          type: access,
          routeId,
          material: access === 'stairs' ? 'wood' : 'metal',
          blockShots: false,
          blockGrenades: true,
        });
      const pieces = spec.deck === 'bridge' ? 5 : 1;
      for (let n = 0; n < pieces; n++) deck(x + (n * span) / pieces, y, span / pieces, spec.deck, routeId);
      for (const b of w.buildings) if (b.roofY === y && b.x < to && b.x + b.w > x) b.routeId = routeId;
      guards.forEach((role, i) =>
        w.guards.push({ role, x: x + span * (i ? 0.83 : 0.53), y, routeId, min: x + 18, max: to - 20 })
      );
      pickup('weapon', x + span * 0.2, y, reward);
      pickup('nova', to - 60, y);
      trap(spec.trap, x + span * 0.67, y);
    }
    w.routes.push({ id: 'underground', from: entry, to: exit, y: 604, access: 'grate', label });
    pickup('weapon', entry + 225, 604, prize);
    pickup('shield', exit - 220, 604);
    trap('steam', Math.min(entry + 460, exit - 270), 604);
    // Low kerbs can be stepped over. They stop low shots, including rolling tools.
    for (const [x, width] of {
      burgerhof: [
        [1585, 84],
        [3340, 72],
      ],
      abriss: [
        [1295, 63],
        [4090, 101],
      ],
      chefetage: [
        [1460, 70],
        [3920, 85],
      ],
      express: [
        [895, 66],
        [3570, 68],
      ],
      frost: [
        [1310, 62],
        [5840, 84],
      ],
      hafen: [
        [1690, 74],
        [6660, 76],
      ],
      finale: [
        [1410, 85],
        [3680, 86],
      ],
    }[id])
      w.solids.push({
        id: 'kerb-' + x,
        x,
        y: 392,
        w: width,
        h: 28,
        material: 'metal',
        blockActors: true,
        blockShots: true,
        blockGrenades: true,
      });
    const sizes = {
      car: [145, 79, 92],
      window: [95, 80, 13],
      door: [75, 129, 48],
      lamp: [22, 136, 21],
      pipe: [36, 89, 24],
      machine: [100, 112, 84],
      fridge: [59, 102, 51],
      wall: [95, 126, 62],
      cage: [50, 50, 18],
      camera: [49, 37, 18],
      sign: [110, 60, 22],
      barrel: [36, 53, 16],
      vending: [54, 94, 35],
      scaffold: [77, 103, 34],
      switch: [36, 64, 21],
    };
    for (const [type, x, y = GROUND, secret, reward] of [...d.props, ...d.secrets]) {
      const [width, h, hp] = sizes[type] || [44, 44, type === 'crate' ? 16 : 34];
      w.props.push({
        id: 'prop-' + x + '-' + y,
        type,
        x,
        y,
        w: width,
        h,
        hp,
        maxHp: hp,
        secret,
        reward,
        destroyed: false,
        loot: type === 'crate' ? { type: 'ammo' } : type === 'metal' ? { type: 'grenade' } : null,
      });
      if (type === 'cage' && w.bypass?.cages.includes(x)) w.props.at(-1).crew = true;
      if (type === 'wall') {
        const q = w.props.at(-1);
        w.solids.push({
          id: q.id,
          x: x - width / 2,
          y: y - h,
          w: width,
          h,
          blockActors: true,
          blockGrenades: true,
          blockShots: false,
          material: 'brick',
          concealed: true,
        });
      }
      if (type === 'car') deck(x - width * 0.5, y - h, width, 'carRoof');
    }
    if (w.bypass) deck(520, 305, 178, 'girder');
    for (const [i, g] of d.scenes.entries()) for (const a of g.groups) if (a.kind === 'door') door(a.x, i);
    pickup(
      'weapon',
      255,
      GROUND,
      ['mg', 'shotgun', 'paper', 'mini', 'flame', 'rocket', 'arc'][Object.keys(DEFINITIONS).indexOf(id)]
    );
    pickup('nova', 343);
    pickup('shield', d.vehicle[1] - 120);
    for (const cp of d.checkpoints) pickup('heal', cp + 50);
    for (const s of d.scenes)
      if (s.type === 'mid') {
        pickup('ammo', s.x - 85);
        pickup('nova', s.x - 32);
      }
    pickup('weapon', end - 1150, GROUND, 'rocket');
    pickup('heal', end - 1040);
    return w;
  }
  const api = { build, freeCrew, definitions: DEFINITIONS, groundY: GROUND };
  root.METAL_WORLD = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

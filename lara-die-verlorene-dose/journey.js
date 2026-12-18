// Hand-authored footprints. Heights in metres, +z points north. All bearings and
// waypoints belong to the site, not to the position of a puzzle in a list.
import { inside, clamp } from './terrain.js';
const pattern = (n) => [n, (n + 2) % 4, (n + 1) % 4];
const letters = ['☀', '☾', '♢', '♧'];
export function buildJourney(l) {
  const { id, add, item, prop, climb, water, area, wall, gates, locks, traps } = l;
  l.spawn = { x: 0, z: 3, y: 0, yaw: 0 };
  l.tedSpawn = { x: 1, z: 2, y: 0 };
  l.sites = [];
  const site = (type, x, z, y = 0, angle = 0) => l.sites.push({ type, x, z, y, angle });
  const deck = (x, z, w, d, y = 0, type = 'floor', base = y - 2.4) => add(x, z, w, d, y, base, type);
  const room = (name, x, z, w, d, y = 0, type = 'floor') => {
    area(name, x, z, w, d);
    Object.assign(l.areas.at(-1), { minY: y - 1.8, maxY: y + 2.2 });
    return deck(x, z, w, d, y, type);
  };
  const walk = (x, z, w, d, y = 0) => deck(x, z, w, d, y, 'bridge', y - 0.38);
  const slope = (x, z, w, d, from, to, axis = 'z') => {
    const b = add(x, z, w, d, Math.max(from, to), Math.min(from, to) - 0.55, 'ramp');
    b.slope = { axis, from, to };
    b.hidden = true;
  };
  const stairs = (x, z, w, d, a, b, axis = 'z') => {
    const n = Math.ceil(Math.abs(a - b) / 0.24);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n - 0.5;
      deck(
        x + (axis === 'x' ? w * t : 0),
        z + (axis === 'z' ? d * t : 0),
        axis === 'x' ? w / n : w,
        axis === 'z' ? d / n : d,
        a + ((b - a) * (j + 1)) / (n + 1),
        'step',
        Math.min(a, b) - 0.55
      );
    }
  };
  const gate = (k, x, z, width = 4, y = 0, side = false) => {
    const b = add(x, z, side ? 0.55 : width, side ? width : 0.55, y + 4, y, 'gate', { k, side, sill: y });
    gates.push(b);
    return b;
  };
  const mechanism = (x, z, y = 0, otherX = x) => {
    const k = locks.length,
      [kind] = l.routes[k],
      n = l.routes[k][id >= 9 ? 1 : 4];
    const q = { x, z, y, k, kind, n, gx: x, end: z, needsKey: id >= 9 && k === 2 };
    locks.push(q);
    item(kind === 'duet' ? 'block' : kind, x, z, y, k);
    if (kind === 'cat' || kind === 'duet') {
      const cx = otherX;
      if (kind === 'duet') item('cat', cx, z, y, k);
      q.hatch = { x: cx, z, y };
      for (const j of [-1, 1]) wall(cx + j * 1.8, z + 1.8, 2.68, 0.65, y + 3, y);
      wall(cx, z + 1.8, 0.92, 0.65, y + 3, y + 0.76, 'lintel');
      prop('paw', cx, z + 3.1, y);
    }
    if (kind === 'mirror')
      prop('crystal', x + Math.sin((n * Math.PI) / 4) * 5, z + Math.cos((n * Math.PI) / 4) * 5, y + 1);
    return q;
  };
  const pick = (kind, k, x, z, y = 0) =>
    item(
      kind,
      x,
      z,
      y,
      k,
      {
        lever2: 'Zweiten Hebel ziehen',
        cog: 'Bronzerad aufheben',
        half: 'Linke Hälfte nehmen',
        half2: 'Rechte Hälfte nehmen',
        key: 'Sternenschlüssel nehmen',
        pylon: 'Säule entladen',
      }[kind]
    );
  const finds = (...pts) => pts.forEach(([x, z, y = 0], k) => item('relic', x, z, y, k));
  const cache = (px, pz, cx, cz, py = 0, cy = 0) => {
    item('panel', px, pz, py, 0, 'Verborgene Steinpfote drücken');
    item('cache', cx, cz, cy, 0, 'Geheimfach öffnen');
    l.cache = l.items.at(-1);
  };
  const hazard = (type, x, z, y = 0, k = 0) => traps.push({ type, x, z, y, k });
  const end = (x, z, y = 0) => {
    item('exit', x, z, y, 0, id === 14 ? 'Die Grabkammer öffnen' : 'Weiterreisen');
    l.ending = { x, z, y: y + 1.3 };
  };
  const coping = (x, z, w, d, y = 0) => wall(x, z, w, d, y + 4.7, y);
  const trail = (...stops) => {
    l.stops = stops;
  };
  // Each stop gives a safe footing for saving and the next clue in the journal.
  switch (id) {
    case 1: {
      room('Bibliothek', 0, 8, 24, 16);
      room('Familiengruft', -19, 10, 6, 10, -2.4);
      stairs(-14, 10, 4, 4, -2.4, 0, 'x');
      room('Fassrampe', -7, 20, 8, 8);
      room('Weinkeller', 0, 31, 30, 14);
      room('Speicher', -9, 35, 9, 5, 3.1, 'wood');
      climb('ladder', -9, 32.5, 3.1);
      room('Buchbinderei', 18, 27, 6, 12);
      room('Kartenarchiv', 18, 10, 12, 18);
      // Cellar and archive share a load-bearing wall. The south bookcase opens from inside.
      for (const a of [
        [0, 0, 25, 0.7],
        [-12, 4, 0.7, 8],
        [-12, 14, 0.7, 4],
        [-22, 10, 0.6, 11],
        [-17, 5, 10, 0.6],
        [-17, 15, 10, 0.6],
        [4.5, 16, 15, 1],
        [-11.7, 20, 0.6, 8],
        [-2.7, 20, 0.6, 8],
        [-15, 31, 0.7, 15],
        [0, 38, 31, 0.7],
        [21, 27, 0.6, 13],
        [12, 4, 0.7, 8],
        [12, 14, 0.7, 8],
        [24, 10, 0.6, 19],
        [18, 1, 12, 0.7],
        [13.5, 19, 3, 0.6],
        [22.5, 19, 3, 0.6],
      ])
        coping(...a);
      deck(18, 20, 6, 2);
      gate(0, -7, 18, 8);
      gate(1, 18, 20, 6);
      gate(2, 12, 9, 3, 0, true);
      for (const x of [-9, 9]) {
        prop('shelf', x < 0 ? -9.65 : x, 14.7);
        prop('shelf', x, 1.4);
      }
      prop('rug', 0, 8);
      prop('sarcophagus', -19, 13, -2.4);
      for (const a of [
        [-7, 13],
        [7, 12],
        [-10, 24],
        [13, 29],
        [18, 6],
        [-19, 7],
      ])
        prop('torch', ...a, a[0] === -19 ? -2.4 : 0);
      site('cellar', 0, 8);
      site('barrels', 0, 31);
      site('atlas', 18, 5);
      mechanism(-7, 9);
      pick('lever2', 0, 7, 11);
      mechanism(2, 31);
      mechanism(18, 10);
      finds([4, 3], [-18, 8, -2.4], [-11, 35, 3.1], [19, 31], [21, 7]);
      cache(-9, 35, 18, 25, 3.1);
      trail(
        [-7, 13, 0, 'Die beiden Zughebel liegen zwischen den Bücherregalen.'],
        [2, 29, 0, 'Schiebe den Stein auf den Messingrahmen im Weinkeller.'],
        [18, 8, 0, 'Ruf Ted am niedrigen Durchlass im Archiv.']
      );
      end(18, 4);
      break;
    }
    case 2: {
      room('Gletscherbach', 0, 7, 12, 14);
      room('Eisgrotte', -10, 10, 8, 8);
      slope(13, 10, 14, 4, 0, 4, 'x');
      room('Bergstation', 24, 12, 8, 12, 4);
      walk(24, 23, 2.3, 10, 4);
      room('Berghütte', 19, 33, 18, 10, 4);
      slope(2, 34, 16, 5, 8, 4, 'x');
      room('Aussichtshütte', -11, 34, 10, 10, 8);
      deck(-11, 42, 6, 6, 8);
      room('Lawinensteig', -11, 54, 8, 18, 8);
      walk(-1, 58, 12, 2, 8);
      deck(9, 58, 8, 8, 8);
      // Service tramway gives the short route back across the ravine.
      slope(2, 22.75, 3, 17.5, 0, 6, 'z');
      l.walls.at(-1).shortcut = 1;
      const ridge = gate(2, -11, 56, 8, 8);
      ridge.crossed = (p) => p.z > 56.65 && p.y > 7.6;
      gate(0, 20, 10, 4, 4, true);
      gate(1, 12, 34, 10, 4, true);
      site('mast', 2, 14);
      site('mast', 2, 31, 6);
      site('ice', -11, 10);
      prop('hut', 22, 36, 4);
      prop('hut', -14, 31, 8);
      prop('falls', 14, 21, -5, 1.5);
      mechanism(3, 10);
      pick('cog', 0, -10, 11);
      mechanism(16, 32, 4);
      mechanism(-11, 40, 8);
      hazard('ice', -7, 8);
      hazard('rock', -12.8, 52, 8, 2);
      for (const x of [-14, -9]) traps.push({ type: 'avalanche', x, z: 54, y: 8, k: 2, delay: x + 15 });
      finds([-3, 4], [-12, 8], [26, 14, 4], [-8, 36, 8], [9, 60, 8]);
      cache(13, 30, 4, 7, 4);
      trail(
        [3, 8, 0, 'Das Rad der Transportbahn liegt in der Eisgrotte westlich des Bachs.'],
        [16, 30, 4, 'An der Hütte das Gegengewicht bis zur zweiten Kerbe heben.'],
        [-11, 58, 8, 'Die Sanduhr öffnet den Pass im Norden. Unterwegs die Nischen nutzen.']
      );
      end(10, 56, 8);
      break;
    }
    case 3: {
      room('Lianenhof', 0, 6, 36, 12);
      slope(21, 6, 6, 6, 0, 2, 'x');
      room('Orchideenaltar', 27, 11, 6, 16, 2);
      walk(27, 25, 3, 12, 2);
      room('Halle der Neun', 9, 37, 42, 12, 2);
      room('Wurzelgang', -17, 30, 10, 26, 2);
      slope(-7, 21, 10, 6, 2, 0, 'x');
      room('Wurzelheiligtum', 6, 22, 16, 12);
      room('Brunnen der Neun', 19, 22, 6, 8, -2);
      stairs(15, 22, 2, 4, 0, -2, 'x');
      gate(0, 27, 27, 3, 2);
      gate(1, -10, 37, 12, 2, true);
      gate(2, 14, 22, 5, 0, true);
      site('roots', 6, 22);
      site('rills', 12, 31, 2);
      prop('tree', 11, 8, 0, 1.6);
      prop('vine', -19, 19, 2);
      prop('falls', 31, 26, -4);
      mechanism(14, 6);
      mechanism(3, 37, 2);
      mechanism(6, 21);
      hazard('swing', 27, 24, 2);
      hazard('fire', -15, 24, 2);
      finds([-12, 5], [27, 15, 2], [20, 39, 2], [-20, 32, 2], [20, 24, -2]);
      cache(-15, 19, 8, 18, 2);
      trail(
        [12, 6, 0, 'Am Mondrelief die Zeichen in der Reihenfolge des Tagebuchs stellen.'],
        [3, 35, 2, 'Die Rinne im Norden führt zur Druckplatte.'],
        [6, 19, 0, 'Folge dem abfallenden Wurzelgang zum trockenen Katzenkanal.']
      );
      end(18, 20, -2);
      break;
    }
    case 5: {
      room('Sonnenhof', 0, 9, 30, 18);
      stairs(0, 27, 7, 18, 0, 6);
      room('Grab der Schreiber', 0, 42, 32, 12, 6);
      room('Sonnenarchiv', 18, 31, 8, 22, 6);
      room('Königinnengrab', -20, 37, 8, 14, 6);
      walk(-12, 28, 16, 2.2, 6);
      deck(-20, 29, 8, 2, 6);
      room('Schattenloge', -20, 54, 10, 10, 6);
      walk(-20, 46.5, 1.3, 5, 6);
      room('Goldene Maske', 0, 61, 22, 14, 6);
      walk(0, 51, 5, 6, 6);
      gate(0, 0, 18, 7);
      gate(1, 0, 49, 5, 6);
      gate(2, 0, 63, 22, 6);
      for (const x of [-11, 11]) {
        prop('obelisk', x, 12, 0, 1.5);
        prop('obelisk', x, 47, 6);
      }
      prop('idol', 0, 70, 6, 2.4);
      site('sun', 0, 66, 6);
      site('pyramid', 0, 30);
      mechanism(-4, 10);
      mechanism(0, 41, 6);
      mechanism(0, 59, 6);
      pick('half', 2, -20, 33, 6);
      pick('half2', 2, 18, 24, 6);
      hazard('fire', 0, 15);
      hazard('fall', 19, 33, 6);
      hazard('blade', -12, 42, 6);
      finds([9, 6], [-20, 39, 6], [16, 28, 6], [-20, 55, 6], [7, 60, 6]);
      cache(-17, 53, -7, 58, 6, 6);
      trail(
        [-4, 8, 0, 'Der Sonnenstrahl muss den Kristall im Osten treffen.'],
        [0, 39, 6, 'Die Zeichen stehen oben auf der Sonnentreppe.'],
        [0, 57, 6, 'Die Grabflügel bergen zwei Hälften. Verbinde sie im Rucksack.']
      );
      end(0, 66, 6);
      break;
    }
    case 6: {
      room('Zugbrücke', 0, 7, 16, 14);
      const bridge = walk(0, 19, 4, 10);
      bridge.shortcut = 0;
      bridge.hidden = true;
      room('Torhaus', 0, 28, 16, 8);
      stairs(-14, 28, 12, 5, 4, 0, 'x');
      room('Wachturm', -25, 29, 10, 14, 4);
      walk(-25, 44, 4, 16, 4);
      room('Wehrgang', -3, 55, 50, 6, 4);
      room('Lastenaufzug', 24, 47, 8, 22, 4);
      deck(24, 30, 8, 12, 4);
      stairs(18, 30, 4, 5, 0, 4, 'x');
      room('Kerker', 12, 30, 8, 12);
      walk(12, 40, 4, 8);
      room('Geheimes Archiv', 0, 46, 32, 10);
      walk(0, 36.5, 5, 9);
      gate(2, 0, 36, 5);
      gate(1, -4, 55, 6, 4, true).crossed = (p) => p.x > -3.4 && p.z > 51 && p.y > 3.7;
      site('portcullis', 0, 24);
      site('fort', 0, 46);
      site('winch', 24, 41, 4);
      for (const x of [-26, 26]) prop('tower', x, 61, 0, 1.5);
      mechanism(-4, 10);
      mechanism(-18, 55, 4);
      mechanism(11, 45);
      pick('lever2', 2, -12, 47);
      hazard('blade', -12, 56, 4);
      hazard('swing', 12, 38);
      finds([5, 4], [-28, 28, 4], [0, 56, 4], [23, 33, 4], [-10, 43]);
      cache(26, 50, 4, 27, 4);
      trail(
        [-4, 8, 0, 'Der Seilzug links senkt die Zugbrücke.'],
        [0, 55, 4, 'Auf der Nordmauer nach Osten bis hinter das Zeittor sprinten.'],
        [0, 44, 0, 'Löse beide Archivriegel von innen. Im Süden geht es zurück zum Torhaus.']
      );
      end(0, 29);
      break;
    }
    case 7: {
      room('Kristallkanal', 0, 5, 26, 10);
      room('Kanalbett', 0, 16, 38, 12, -3.6);
      water(0, 16, 38, 12, -3.1, 0.12, 0);
      climb('ladder', 0, 10, 0, -3.6);
      l.climbs.at(-1).side = -1;
      climb('wall', 0, 22, 0, -3.6);
      room('Fischmarkt', -12, 28, 28, 12);
      room('Markt der Pfoten', 14, 28, 24, 12);
      walk(-11, 16, 2, 12);
      gate(0, -11, 20, 2);
      room('Pfotensteg', 14, 38, 10, 8, 3);
      climb('ladder', 14, 34, 3);
      walk(6, 38, 6, 2, 3);
      room('Kanalpalast', -6, 40, 18, 8, 3);
      deck(-21, 39, 10, 10, 3);
      walk(-15.5, 39, 1, 2, 3);
      climb('rope', -21, 34, 3);
      gate(1, 4, 38, 2, 3, true);
      gate(2, -6, 44, 5, 3);
      room('Königssteg', -6, 51, 5, 14, 3, 'beam');
      site('market', -12, 31);
      site('palace', -6, 57, 3);
      site('balcony', 16, 29);
      prop('crystal', 10, 8, 0, 2);
      prop('falls', -20, 13, -3, 1.2);
      mechanism(-5, 16, -3.6);
      mechanism(7, 27);
      mechanism(-8, 40, 3);
      hazard('column', -12, 24);
      hazard('swing', -6, 49, 3);
      finds([-8, 6], [10, 16, -3.6], [-21, 27], [18, 40, 3], [-22, 41, 3]);
      cache(-4, 38, 21, 25, 3);
      trail(
        [0, 7, 0, 'Tauche zum Ventil unterhalb des Markts.'],
        [7, 25, 0, 'Ted gelangt durch den Laden im Osten auf die Rückseite.'],
        [-8, 38, 3, 'Vom Dach des Palasts den Strahl auf den Kristall richten.']
      );
      end(-6, 56, 3);
      break;
    }
    case 8: {
      l.spawn = { x: 0, z: 34, y: 0, yaw: 0 };
      l.tedSpawn = { x: 1, z: 34, y: 0 };
      room('Vorraum des Orakels', 0, 39, 22, 14);
      walk(-16, 41, 10, 3);
      walk(16, 41, 10, 3);
      room('Sternengewölbe', -25, 47, 8, 20);
      room('Sternenbrücke', 25, 47, 8, 20);
      walk(-25, 62, 6, 10);
      walk(25, 62, 6, 10);
      room('Herz der Maschine', 0, 69, 58, 6);
      room('Energiekammer', 0, 59, 22, 14);
      walk(0, 49, 4, 6);
      gate(0, 0, 47, 4);
      gate(1, 0, 66, 5);
      room('Thronsaal', 0, 74, 12, 4);
      for (const x of [-16, 16]) walk(x, 59, 12, 2.4);
      site('core', 0, 61);
      site('stars', 0, 39);
      mechanism(0, 43);
      pick('half', 0, -25, 43);
      pick('half2', 0, 25, 43);
      mechanism(0, 69);
      pick('cog', 1, -25, 55);
      mechanism(0, 61);
      for (const j of [-1, 1]) pick('pylon', j, j * 8, 59);
      hazard('fire', -17, 41);
      hazard('blade', 15, 59);
      hazard('wall', 19, 69);
      finds([-6, 35], [-27, 50], [24, 53], [-17, 69], [9, 64]);
      cache(26, 48, -6, 63);
      trail(
        [0, 41, 0, 'Beide Aussenstege führen zu einer Siegelhälfte.'],
        [0, 68, 0, 'Das Bronzerad liegt im Westen. Das Uhrwerk sitzt am Nordrand.'],
        [0, 58, 0, 'Entlade die Säulen rechts und links, dann stoppe den Kern.']
      );
      item('open', 0, 73, 0, 0, 'Die goldene Dose öffnen');
      walk(0, 79, 3, 6);
      for (const [j, x] of [0, 2, -1].entries()) add(x, 84 + j * 4, 3, 2.8, 0, -0.4, 'break', { j });
      deck(0, 98, 13, 8);
      end(0, 98);
      break;
    }
    case 9: {
      room('Wurzelterrassen', 0, 9, 16, 18);
      room('Saatkammer', -12, 12, 8, 10);
      slope(-4, 26, 6, 16, 0, 5);
      room('Farnkanzel', -4, 40, 12, 12, 5);
      walk(9, 40, 14, 2, 5);
      room('Der Pfotengang', 23, 39, 14, 16, 5);
      slope(24, 23, 6, 16, 0, 5);
      room('Sonnenlaub', 25, 9, 16, 12);
      room('Fallende Gärten', 37, 9, 8, 8);
      walk(12.5, 11, 9, 1.35).shortcut = 1;
      gate(0, 6, 40, 2, 5, true);
      gate(1, 24, 31, 6, 5);
      gate(2, 33, 9, 8, 0, true);
      site('ravine', 12, 23);
      prop('falls', 11, 30, -8, 2.15);
      prop('tree', -7, 42, 5, 1.6);
      prop('tree', 30, 11, 0, 1.3);
      prop('vine', 12, 39, 5);
      mechanism(4, 12);
      pick('lever2', 0, -12, 10);
      mechanism(21, 38, 5);
      pick('key', 2, 26, 41, 5);
      mechanism(24, 8);
      hazard('poison', -6, 8);
      hazard('swing', 14, 40, 5);
      hazard('wall', 33, 9);
      finds([-14, 15], [0, 15], [0, 43, 5], [28, 35, 5], [19, 6]);
      trail(
        [0, 12, 0, 'Zwei Zugstangen halten die Wurzel. Eine liegt im Saatlager.'],
        [21, 36, 5, 'Der hohle Stamm führt Ted an der Nordseite zum Gegengewicht.'],
        [24, 6, 0, 'Den Schlüssel am Stamm holen und den Spiegel am unteren Ostufer drehen.']
      );
      end(39, 9);
      break;
    }
    case 10: {
      room('Glockenhafen', 0, 6, 16, 12);
      room('Trockendock', 0, 21, 20, 18, -3.6);
      water(0, 21, 20, 18, -3.25, 0.2, 0);
      climb('ladder', 0, 12, 0, -3.6);
      l.climbs.at(-1).side = -1;
      climb('ladder', 3, 30, 0, -3.6);
      room('Pumpenhaus', 4, 36, 16, 12);
      walk(-12, 36, 16, 2);
      room('Kransteg', -24, 31, 8, 16);
      stairs(-24, 18, 4, 10, 3, 0);
      room('Lotsenstube', -24, 8, 10, 10, 3);
      walk(-13.5, 8, 11, 2, 3);
      deck(-6, 8, 4, 4, 3);
      climb('ladder', -6, 6, 3);
      gate(1, -15, 36, 2, 0, true);
      room('Hochwasserlinie', 20, 37, 16, 10);
      gate(2, 20, 41, 16);
      room('Wellenbrecher', 20, 60, 16, 10);
      deck(20, 48.5, 16, 13, -4);
      water(20, 48.5, 16, 13, -3.85, 0.03, -3);
      climb('ladder', 15, 55, 0, -4);
      climb('ladder', 25, 42, 0, -4);
      l.climbs.at(-1).side = -1;
      for (const [x, z] of [
        [20, 44],
        [21, 48],
        [19, 52],
      ])
        walk(x, z, 3.6, 3.2, -0.1).pontoon = true;
      site('crane', -24, 29);
      site('port', 3, 36);
      site('boats', 20, 48);
      prop('hut', -26, 6, 3);
      mechanism(0, 21, -3.6);
      mechanism(5, 37);
      pick('cog', 1, 10, 39);
      pick('key', 2, -24, 28);
      mechanism(17, 35);
      finds([5, 7], [-7, 24, -3.6], [-26, 35], [-21, 9, 3], [24, 61]);
      hazard('swing', -8, 36);
      hazard('fall', 24, 44, -4);
      trail(
        [0, 8, 0, 'Unter dem Kran liegt das Ablassrad am Grund des Docks.'],
        [4, 34, 0, 'Über die Nordleiter zum Pumpenhaus. Am östlichen Fenster liegt das Rad.'],
        [20, 42, 0, 'Hol den Sternenschlüssel am westlichen Kran und lauf durch das Fluttor.']
      );
      end(20, 63);
      break;
    }
    case 13: {
      l.spawn.y = l.tedSpawn.y = 10;
      l.killY = -7;
      room('Mühle der Sonne', 0, 9, 16, 18, 10);
      walk(12, 11, 8, 2, 10);
      room('Mehlkammer', 20, 11, 8, 12, 10);
      slope(-15, 11, 14, 5, 5, 10, 'x');
      room('Sanduhrschacht', -27, 16, 10, 20, 5);
      deck(-27, 32, 6, 12, 5);
      gate(0, -8, 11, 5, 10, true);
      gate(1, -27, 34, 6, 5);
      room('Kornspeicher', -24, 43, 14, 10, 5);
      slope(-7, 43, 20, 5, 5, 0, 'x');
      room('Zwei Gewichte', 13, 41, 20, 14);
      room('Steinregen', 30, 42, 14, 8);
      gate(2, 23, 42, 8, 0, true);
      deck(29, 31, 5, 14, 0);
      walk(20, 25, 14, 2);
      room('Abfüllung', 9, 25, 8, 8);
      site('mill', 0, 13, 10);
      site('silos', 0, 28);
      site('hopper', 16, 41);
      mechanism(-3, 11, 10);
      pick('cog', 0, 20, 14, 10);
      mechanism(-27, 20, 5);
      mechanism(9, 40, 0, 18);
      pick('key', 2, 6, 45);
      hazard('rock', -28, 29, 5, 1);
      hazard('wall', -25, 31, 5, 1);
      hazard('fire', 28, 36);
      finds([5, 5, 10], [18, 8, 10], [-30, 13, 5], [-28, 46, 5], [34, 41]);
      trail(
        [-3, 9, 10, 'Das Zahnrad liegt rechts der Mühle in der Mehlkammer.'],
        [-27, 39, 5, 'Durch das Zeittor am Ende des nördlichen Schutzgangs laufen.'],
        [11, 37, 0, 'Am Fuss der Rampe das Wiegebuch durchsuchen. Stein und Pfote gehören auf die Waage.']
      );
      end(9, 25);
      break;
    }
    case 14: {
      room('Die geteilte Krone', 0, 8, 16, 16);
      walk(-13, 9, 10, 3);
      walk(13, 9, 10, 3);
      room('Kronengruft', -23, 21, 10, 32);
      room('Archiv der Namen', 23, 21, 10, 32);
      stairs(-13, 33, 10, 5, 0, 3, 'x');
      stairs(13, 33, 10, 5, 3, 0, 'x');
      room('Waage der Seelen', 0, 34, 16, 16, 3);
      walk(0, 21, 2, 10, 3);
      deck(0, 14, 4, 4, 3);
      climb('rope', 0, 12, 3);
      gate(0, 0, 21, 2, 3);
      gate(1, 0, 42, 7, 3);
      stairs(0, 48, 7, 12, 3, 0);
      room('Schrift der Ahnen', 0, 59, 20, 10);
      gate(2, 0, 64, 6);
      deck(0, 67, 6, 6);
      room('Grabkammer', 0, 77, 16, 14);
      coping(-8.3, 77, 0.6, 14);
      coping(8.3, 77, 0.6, 14);
      coping(0, 84, 17, 0.6);
      site('procession', 0, 30);
      site('crypt', 0, 77);
      for (const x of [-23, 23]) {
        prop('sarcophagus', x + 3, 22);
        prop('torch', x - 3, 19);
      }
      prop('carton', 3.1, 78.4);
      prop('sarcophagus', -3, 79);
      prop('cat', 0, 83, 0, 1.5);
      mechanism(0, 9);
      pick('half', 0, -23, 17);
      pick('half2', 0, 23, 22);
      mechanism(-5, 33, 3, 4);
      pick('key', 2, 0, 38, 3);
      mechanism(0, 59);
      hazard('blade', -23, 27);
      hazard('fall', 23, 14);
      hazard('poison', -4, 56);
      finds([-6, 4], [-26, 31], [26, 31], [6, 56], [-5, 74]);
      trail(
        [0, 7, 0, 'Die beiden Trauerwege führen zur geteilten Krone. Im Rucksack vereinen.'],
        [0, 31, 3, 'Den Stein nach Osten schieben und Ted durch den Gang rechts schicken.'],
        [0, 57, 0, 'Der Sternenschlüssel ruht hinter der Waage. Lies den Fries über der Tür.']
      );
      end(0, 78);
      break;
    }
  }
  // Size the solid parts of the scenery in the simulation as well as in the renderer.
  const solid = (x, z, y, w, d, h) => add(x, z, w, d, y + h, y, 'statue', { hidden: true, noMap: true });
  for (const { kind, x, z, y, s } of l.props) {
    if (kind === 'shelf') solid(x, z, y, 4, 0.86, 3.1);
    if (kind === 'hut') solid(x, z, y, 5, 4, 2.84);
    if (kind === 'tree') solid(x, z, y, 0.68 * s, 0.68 * s, 4 * s);
    if (kind === 'obelisk') solid(x, z, y, 1.05 * s, 1.05 * s, 5 * s);
  }
  if (id === 7) for (const x of [-22, -17, -12, -7]) solid(x, 30.2, 0, 4, 1.3, 1.07);

  // Keep patrols on a single landing, even on the upper storeys.
  const patrol = {
    2: ['wolf', 18, 33, 4, 3],
    3: ['stone', 13, 36, 2, 4],
    5: ['rival', 8, 43, 6, 4],
    6: ['machine', -18, 55, 4, 3],
    7: ['cat', -9, 26, 0, 3],
    8: ['machine', -12, 69, 0, 4],
    9: ['stone', 24, 34, 5, 3],
    10: ['beetle', 5, 33, 0, 3],
    13: ['machine', -25, 45, 5, 3],
    14: ['stone', 23, 29, 0, 3],
  }[id];
  if (patrol) {
    const [type, origin, z, groundY, span] = patrol;
    l.enemies.push({ type, origin, z, groundY, span, x: origin });
  }
  l.opening = { x: locks[0].x, z: locks[0].z, y: locks[0].y + 1.65 };
  l.target = (g) => {
    const k = g.s.locks.findIndex((a) => !a.done);
    if (k < 0)
      return id === 8 && !g.s.escape
        ? 'Öffne die Dose im Thronsaal.'
        : id === 14
          ? 'Entdecke die Grabkammer hinter dem Fries.'
          : 'Der Weg ist offen. Folge dem Licht am Ausgang.';
    const a = g.s.locks[k],
      q = l.locks[k];
    if (q.needsKey && !a.key) return l.stops[k][3];
    if (q.kind === 'symbols')
      return (
        'Zeichenfolge  ' +
        pattern(q.n)
          .map((n) => letters[n])
          .join('   ') +
        '   ·   ' +
        a.seq +
        '/3'
      );
    if (q.kind === 'duet' && a.pressed) return 'Jetzt den Stein nach Osten schieben.';
    return l.stops[k][3];
  };
  l.hint = (g) => {
    const k = g.s.locks.findIndex((a) => !a.done);
    if (k < 0)
      return bearing(
        g.s.p,
        l.items.find((o) => o.kind === (id === 8 && !g.s.escape ? 'open' : 'exit'))
      );
    const a = g.s.locks[k],
      q = locks[k];
    if (!a.help++) return l.target(g);
    const needed =
      q.needsKey && !a.key
        ? 'key'
        : q.kind === 'gear' && !a.cog
          ? 'cog'
          : q.kind === 'lever' && a.left
            ? 'lever2'
            : q.kind === 'combine' && !a.half
              ? 'half'
              : q.kind === 'combine' && !a.half2
                ? 'half2'
                : q.kind === 'duet' && !a.pressed
                  ? 'cat'
                  : null;
    const dest = l.items.find((o) => o.kind === needed && o.k === k) || q;
    return l.target(g) + ' ' + bearing(g.s.p, dest);
  };
  l.available = (g, o) => {
    if (o.kind === 'cache') return g.s.bonus && !g.s.cache;
    if (o.kind === 'open') return !g.s.escape && g.s.locks.every((a) => a.done);
    if (o.kind === 'key') return g.s.locks[1].done && !g.s.locks[2].key;
  };
  l.use = (g, o) => {
    if (o.kind !== 'panel') return;
    g.s.bonus = true;
    g.sound('secret');
    g.say('Ein Riegel löst sich. ' + bearing(g.s.p, l.cache));
    g.shot = { x: l.cache.x, z: l.cache.z, y: l.cache.y + 0.7, t: 1.5 };
    g.save();
    return true;
  };
  l.solved = (g, k) => {
    const [x, z, y] = l.stops[k];
    g.s.check = [x, z, y];
    const b = gates.find((b) => b.k === k);
    if (b && !b.crossed) g.shot = { x: b.x, z: b.z, y: b.sill + 1.5, t: 1.3, side: b.side };
    if (id === 6 && k === 0) g.s.bridgeAt = g.s.time;
    if (id === 10 && k === 2) {
      g.s.escape = true;
      g.s.surge = 0;
      g.sound('water');
    }
    g.say(l.target(g));
  };
  l.afterStep = (g) => {
    const { s } = g;
    const phase = s.locks.findIndex((a) => !a.done);
    if (
      phase >= 0 &&
      !g.notice &&
      !s.seen.includes(phase) &&
      Math.hypot(s.p.x - locks[phase].x, s.p.z - locks[phase].z) < 8
    )
      g.line(phase);
  };
  l.sync = (g, dt) => {
    if (id === 6)
      l.bridgeProgress = g.s.locks[0].done ? clamp((g.s.time - (g.s.bridgeAt ?? 0)) * 1.65, 0, 1) : 0;
    if (id === 10 && g.s.escape) g.s.surge = (g.s.surge || 0) + dt;
    for (const b of l.walls) {
      if (b.shortcut !== undefined)
        b.disabled = !g.s.locks[b.shortcut].done || (id === 6 && l.bridgeProgress < 1);
      if (b.pontoon) {
        const old = b.top;
        b.top = -0.1 + clamp(((g.s.surge || 0) - 1.8) / 11, 0, 1) * 0.38;
        b.base = b.top - 0.4;
        for (const f of [g.s.p, g.s.ted]) if (inside(b, f.x, f.z) && Math.abs(f.y - old) < 0.04) f.y = b.top;
      }
    }
  };
}
function bearing(p, b) {
  const dir = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'][
    (Math.round((Math.atan2(b.x - p.x, b.z - p.z) * 4) / Math.PI) + 8) % 8
  ];
  return (
    dir +
    ' · ' +
    Math.round(Math.hypot(b.x - p.x, b.z - p.z)) +
    ' m' +
    (b.y > p.y + 1 ? ' höher' : b.y < p.y - 1 ? ' tiefer' : '')
  );
}

import { beachRelief } from './coast.js';
// Coordinates are metres. North/inland is -Z. Chapter selection uses the same world as a through-run.
export const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z);
export const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function seeded(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const road = (z) => (z <= -488 && z >= -896 ? Math.sin(((z + 488) / 408) * Math.PI * 4) * 13 : 0);
export const heights = [
  [-10000, 6],
  [-330, 6],
  [-228, 13],
  [-184, 13],
  [-110, 1.7],
  [-92, 1.35],
  [-7, 0.1],
  [18, -0.85],
  [200, -6],
];
export function ground(x, z) {
  let h = 6;
  for (let i = 1; i < heights.length; i++) {
    const [b, k] = heights[i],
      [a, j] = heights[i - 1];
    if (z <= b) {
      h = mix(j, k, clamp((z - a) / (b - a)));
      break;
    }
  }
  // Walk-in vaulted cellar, sloping down from the bakery yard.
  if (z < -934 && z > -952 && Math.abs(x + 29) < 5) {
    const depth = clamp((-934 - z) / 8) * clamp((z + 952) / 3) * clamp((5 - Math.abs(x + 29)) / 1.7);
    h -= 3.4 * depth;
  }
  if (z < -1060 && z > -1082 && Math.abs(x) > 4)
    h -= Math.min(4, (Math.abs(x) - 4) * 1.8, (-1060 - z) * 0.6, (z + 1082) * 0.6);
  if (z > -194 && z < -106) {
    const bank = clamp((-106 - z) / 12) * clamp((z + 194) / 13);
    h +=
      bank *
      (clamp((Math.abs(x) - 10) / 19) * (4 + 2 * Math.sin(x * 0.14 + z * 0.2)) -
        1.25 * clamp((4 - Math.abs(x - 4)) / 2));
  }
  if (z < -336 || z > -94)
    h +=
      clamp((Math.abs(x) - 48) / 50) *
      (Math.sin(x * 0.04 + z * 0.09) + 0.8 * Math.cos(z * 0.16)) *
      (z < -336 ? 3 : 0.32);
  if (z > -170 && z < 0) h += beachRelief(x, z, h);
  return h;
}
const goal = (text, x, z, action = '', line = '', extra = {}) => ({ text, x, z, action, line, ...extra });
const chapter = (name, spawn, goals) => ({ name, spawn, goals });
export const chapters = [
  chapter(
    'Der längste Morgen',
    [0, 121],
    [goal('Sieh dich im Boot um und höre Ted zu', 0, 18, '', '', { mode: 'intro' })]
  ),
  chapter(
    'Omaha Beach',
    [0, 19],
    [
      goal('Verlasse das Boot und erreiche Deckung', 0, 9, '', 'Ted|Runter von der Rampe! Bis zu den Stahligeln!', { combat: 'landingStarted' }),
      goal('Geh hinter den Sandsäcken in Deckung', -6, -18, '', 'Ted|Hierher, Martin. Kopf runter!', { combat: 'firstCoverReached' }),
      goal('Rücke mit Ted zum Wrackfeld vor', -11, -34, '', 'Ted|Von Sperre zu Sperre. Die freie Fläche ist zu gefährlich.', { combat: 'squadAdvanced' }),
      goal('Unterstütze den Trupp gegen die MGs', -8, -70, '', 'Mason|Achtet auf das Feuer aus den Scharten. Gebt uns Deckung!', { combat: 'sectorSecured' }),
      goal('Erreiche mit dem Trupp den Kieswall', -3, -89, '', 'Ted|Da vorn ist eine Lücke. Ich decke euch.', { combat: 'shingleReached' }),
    ]
  ),
  chapter(
    'Durch das Feuer',
    [-3, -89],
    [
      goal('Sichere den Zugang zum Hang', 4, -98, '', 'Ted|Sichert die Flanken. Cole, hol mir die Pioniere!', { combat: 'approachSecured' }),
      goal('Decke die Pioniere am Draht', 4, -102, '', 'Cole|Ich höre sie! Posten Linde meldet sich nicht mehr.', { combat: 'breachOpened' }),
      goal('Folge dem Trupp durch die Bresche', 4, -115, '', 'Mason|Der Draht ist offen. Durch die Mitte!', { combat: 'passedWire' }),
    ]
  ),
  chapter(
    'Die Höhen von Omaha',
    [4, -115],
    [
      goal('Sichere den Aufstieg am Hang', 4, -139, '', 'Ted|Die Mulde führt in den Graben. Bleibt dicht am Boden.', { combat: 'slopeSecured' }),
      goal('Erobere den Laufgraben', 4, -161, '', 'Cole|Die Leitung verschwindet unter der Betondecke.', { combat: 'trenchSecured' }),
      goal('Durchquere den Verbindungsgang', 4, -188, '', 'Ted|Ich nehme die Tür. Such du den Kartenraum.', { combat: 'passage' }),
      goal('Sichere die Karte im Mannschaftsraum', -8, -202, '', 'Martin|Hier. Eine Batterie und ein Dorf. Linde muss dort sein.', { combat: 'chart' }),
      goal(
        'Räume den Beobachtungsbunker',
        4,
        -211,
        'Funkposten übernehmen',
        'Ted|Öffnung zum Hinterland sichern!',
        {
          clear: 17,
          choice: {
            id: 'radio',
            main: 'Funkposten räumen · zusätzlicher MG-Gurt',
            detour: 'Feldsender · Besatzung bleibt im Rücken',
            other: goal('Melde dich am westlichen Feldsender', -4, -212, 'Über Ersatzsender melden'),
          },
        }
      ),
      goal('Erreiche die Scharte am MG42', 0, -216, '', 'Cole|Bewegung an der Baumlinie! Sie kommen zurück.'),
    ]
  ),
  chapter(
    'Haltet die Stellung!',
    [0, -215],
    [
      goal(
        'Sichere die Scharte und beide Zugänge',
        0,
        -217.2,
        '',
        'Ted|MARTIN! AN DAS MG! Wir halten diese Stellung!',
        {
          mode: 'mg',
        }
      ),
      goal('Sammle den Trupp am Ostzugang', 13, -209.7, '', ''),
      goal(
        'Folge dem Hohlweg zur Batterie',
        20,
        -339,
        '',
        'Ted|Die Geschütze feuern noch. Wir nehmen den Seiteneingang.',
        { range: 6 }
      ),
    ]
  ),
  chapter(
    'Die Küstenbatterie',
    [20, -339],
    [
      goal(
        'Öffne das Westtor am Riegel oder sprenge es',
        -28,
        -363,
        'Tor entriegeln',
        'Cole|Der Riegel sitzt links. Eine Granate macht auch auf.',
        { field: 'gate' }
      ),
      goal(
        'Sichere den Generatorraum für Cole',
        -28,
        -387,
        '',
        'Cole|Ich trenne die Zuleitung. Haltet mir den Eingang frei!',
        { clear: 11, field: 'generator' }
      ),
      goal('Decke Mason am Munitionsaufzug', -6, -407, '', 'Mason|Die nächste Ladung kommt hoch. Ich blockiere die Winde.', { clear: 10, field: 'lift' }),
      goal(
        'Sabotiere das westliche Geschütz',
        -19, -426, 'Verschluss entfernen',
        'Ted|Du wählst ein Geschütz. Die Pioniere übernehmen das andere.',
        { choice: {
          id: 'battery',
          main: 'Westgeschütz zuerst',
          detour: 'Ostgeschütz zuerst',
          other: goal('Sabotiere das östliche Geschütz', 24, -431, 'Richtwerk blockieren'),
        } }
      ),
      goal('Decke die Pioniere am zweiten Geschütz', 24, -431, '',
        'Owen|Verstärkung am Nordtor! Sie wollen zurück an die Rohre.',
        { field: 'sabotage', clear: 12 }),
      goal(
        'Schütze den Konvoi mit der 2-cm-Flak',
        0,
        -450,
        '',
        'Ted|An die Flak! Achte auf unsere schwarz-weissen Streifen.',
        { mode: 'flak' }
      ),
      goal(
        'Melde die Batterie als gesichert',
        12,
        -463,
        '',
        'Cole|Endlich ein Signal von Linde. Sie sitzen im Dorf fest.'
      ),
    ]
  ),
  chapter(
    'Hinter den Linien',
    [10, -466],
    [
      goal(
        'Steig am Heck des Jeeps auf',
        0,
        -487,
        'Browning übernehmen',
        'Ted|Mason fährt. Ich lese die Karte. Das wird schon gut gehen.'
      ),
      goal('Schütze den Jeep auf der Landstrasse', 0, -896, '', 'Mason|Haltet die Strasse frei!', {
        mode: 'ride',
      }),
      goal('Erreiche das Ortsschild', -7, -909, '', 'Ted|Alle da? Dann zählen wir das als gute Fahrt.'),
    ]
  ),
  chapter(
    'Das französische Dorf',
    [0, -909],
    [
      goal(
        'Finde Trupp Linde in der Bäckerei',
        -18,
        -932,
        '',
        'Funker|Wir sitzen hinter der Backstube fest. Zivilisten im Keller!',
        { clear: 12, field: 'linde' }
      ),
      goal(
        'Decke Cole am Feldtelefon im Hof',
        17,
        -940,
        '',
        'Cole|Das Kabel endet beim Brunnen. Von hier erreiche ich den Turm.', { clear: 12, field: 'phone' }
      ),
      goal(
        'Steige im Kirchturm zur Glocke',
        -19,
        -965,
        '',
        'Ted|Überblick vom Turm. Schau durch die Scharte nach Norden zur Brücke.',
        { upper: true, field: 'lookout' }
      ),
      goal(
        'Hole die Familie am Markt ab',
        12,
        -975,
        '',
        'Ted|Martin, ein Gegenangriff an der Brücke. Bring die Leute hier raus.'
      ),
      goal(
        'Begleite die Familie in den Pfarrhof',
        -21,
        -999,
        '',
        'Martin|Hinter mir bleiben! Am Tor wartet der Sanitäter.',
        { mode: 'escort' }
      ),
      goal(
        'Triff den Verbindungsoffizier',
        7,
        -1017,
        '',
        'Offizier|Der letzte Wagen muss über die Brücke. Verschafft uns Zeit.'
      ),
    ]
  ),
  chapter(
    'Die Brücke',
    [7, -1017],
    [
      goal(
        'Besetze den südlichen Brückenkopf',
        1,
        -1053,
        '',
        'Ted|Sichere die Zufahrt. Dann ans Browning, links steht ihr MG!',
        { clear: 16, field: 'bridgehead' }
      ),
      goal(
        'Decke den Rückzug am Brückenkopf',
        0,
        -1056,
        '',
        'Cole|Der Wagen ist unterwegs. Sie kommen über beide Ufer!',
        { mode: 'bridge' }
      ),
      goal(
        'Folge den Pionieren über die Steinbrücke',
        -2,
        -1096,
        '',
        'Ted|Der Wagen ist durch. Jetzt ist die andere Seite dran.',
        { range: 4 }
      ),
    ]
  ),
  chapter(
    'Der letzte Widerstand',
    [-2, -1096],
    [
      goal(
        'Sichere das Obstfeld für die Shermans',
        -25,
        -1136,
        '',
        'Offizier|Sichert den Hohlweg im Obstfeld. Dann rollen die Shermans.',
        { clear: 17, field: 'orchard' }
      ),
      goal(
        'Decke Cole am Telefon in der Scheune',
        20,
        -1162,
        '',
        'Cole|Ich rufe die Panzer. Wenn du die Bazooka hast, nimm den Turm!',
        { clear: 10, field: 'barn' }
      ),
      goal(
        'Nimm den Panzer IV ins Visier',
        -17,
        -1186,
        '',
        'Cole|Halte den Turm im Visier. Ich gebe die Richtung durch.',
        { field: 'spot' }
      ),
      goal(
        'Decke die Pioniere am Hoftor',
        5,
        -1216,
        '',
        'Ted|Ich gehe mit den Pionieren durch den Garten.',
        { clear: 12, field: 'breach' }
      ),
      goal(
        'Vertreibe die letzte Besatzung aus dem Hof',
        0,
        -1244,
        '',
        'Martin|Der Hof ist fast frei. Holt den Sanitäter!',
        { clear: 24, field: 'courtyard' }
      ),
      goal(
        'Setz dich zu Ted auf die Steinmauer',
        -5,
        -1256,
        'Feldration öffnen',
        'Ted|Setz dich. Nur für einen Moment.'
      ),
      goal('Feldration', -5, -1256, '', '', { mode: 'outro' }),
    ]
  ),
  // IDs 0–9 stay stable for existing saves. The two additional sorties run before the estate.
  chapter(
    'Im Schutz der Nacht',
    [0, -1360],
    [
      goal(
        'Schleiche mit Ted zum Bahndamm',
        -18,
        -1408,
        '',
        'Ted|Bleib hinter den Wachen. Im Licht flach auf den Boden!'
      ),
      goal(
        'Trenne das Kabel am Suchscheinwerfer',
        -28,
        -1452,
        'Strom abschalten',
        'Cole|Der Schalter sitzt am westlichen Mast.',
        {
          choice: {
            id: 'light',
            main: 'Westmast · leise durch den Lichtkegel',
            detour: 'Ostverteiler · Kurzschluss löst Alarm aus',
            other: goal('Geh zum Verteiler östlich der Gleise', 9, -1424, 'Kurzschluss auslösen'),
          },
        }
      ),
      goal(
        'Finde die Fahrpläne im Stellwerk',
        14,
        -1505,
        '',
        'Martin|Der letzte Zug hat Verwundete an Bord.'
      ),
      goal(
        'Decke den Trupp am Güterwagen',
        -10,
        -1550,
        '',
        'Ted|Hörst du das Klopfen? Da ist noch jemand drin.',
        { rescue: 'waggon', crew: 'waggon', clear: 10 }
      ),
      goal(
        'Stoppe den Zug am Signalposten',
        24,
        -1600,
        'Signal auf Halt stellen',
        'Cole|Das rote Signal hält den Zug ausserhalb des Dorfes.'
      ),
      goal('Sichere den Bahnsteig für die Verwundeten', -17, -1654, '',
        'Ted|Wir gehen am Güterschuppen vorbei. Haltet den Bahnsteig frei.', { clear: 21 }),
      goal(
        'Hole den Sender aus dem Depot',
        16,
        -1704,
        '',
        'Ted|Wenn der Sender so schwer ist wie die letzte Kiste, trägst du ihn.',
        { clear: 11 }
      ),
      goal('Sichere den Peilsender für Cole', -26, -1750, '',
        'Cole|Ich ziehe die Sicherung. Pass auf den Waldweg auf.', { crew: 'locatorOff', clear: 12 }),
      goal(
        'Sichere den Abholplatz für den Krankenwagen',
        9,
        -1794,
        '',
        'Cole|Hier ist Platz für den Krankenwagen. Deckt mich beim Funken.', { clear: 15, crew: 'pickup' }
      ),
      goal(
        'Erreiche den Sammelplatz am Waldrand',
        0,
        -1820,
        '',
        'Ted|Das Gewitter kommt näher. Ab in die Mühle!'
      ),
    ]
  ),
  chapter(
    'Unter Strom',
    [0, -1820],
    [
      goal(
        'Sichere die Mühle für den Notstrom',
        17,
        -1860,
        '',
        'Cole|Die Leitung zur Küste ist tot. Mason, wir brauchen den Generator.',
        { crew: 'millOn', clear: 12 }
      ),
      goal(
        'Decke Owen an der Kabeltrommel',
        -22,
        -1908,
        '',
        'Owen|Ich nehme die erste Rolle. Haltet mir den Rücken frei.',
        { crew: 'reel', clear: 12 }
      ),
      goal('Sichere die zweite Rolle im Pumpenhaus', 21, -1961, '',
        'Ted|Die zweite Rolle liegt im Pumpenhaus. Durch die Seitentür!', { clear: 18 }),
      goal(
        'Decke die Reparatur am Westmast',
        -25,
        -2012,
        '',
        'Cole|Ich flicke die Leitung. Lass sie nicht an den Mast.',
        { crew: 'lineLive', clear: 12 }
      ),
      goal(
        'Überprüfe den Verteiler am Deich',
        8,
        -2060,
        'Verteiler öffnen',
        'Ted|Entscheide dich. Wir haben nur Strom für einen Anschluss.'
      ),
      goal('Sichere die Relaisstation für Cole', -17, -2110, '',
        'Cole|Ich überbrücke das Relais. Du sicherst die Tür.', { crew: 'relayConnected', clear: 12 }),
      goal('Hole die Ersatzbatterie im Forsthaus', 25, -2164, '',
        'Ted|Hol die Batterie für den Funkhof. Wir gehen an der Hecke entlang.', { clear: 10 }),
      goal(
        'Schütze die Antenne vor dem Sturmtrupp',
        0,
        -2200,
        '',
        'Cole|Wir senden. Haltet sie von der Antenne fern!',
        { mode: 'relay' }
      ),
      goal('Sichere das Feldtelefon am Hang', -24, -2250, '', '', { clear: 18 }),
      goal(
        'Melde den Durchbruch am Lastwagen',
        0,
        -2290,
        'Zum Landgut fahren',
        'Ted|Das war es mit der Nachtschicht. Zum Wagen!'
      ),
    ]
  ),
];
export const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 9];
export const chapterNumber = (i) => String(order.indexOf(i) + 1).padStart(2, '0');
export const mounts = {
  nest: { id: 'mg42', x: 0, z: -217.2, arc: 1.09, lo: -0.29, hi: 0.42 },
  aa: { id: 'flak', x: 0, z: -450, arc: Math.PI, lo: 0.02, hi: 1.43 },
  rear: { id: 'm2', x: 0, z: -487, arc: Math.PI, lo: -0.38, hi: 0.88 },
  bridge: { id: 'm1919', x: 0, z: -1056, arc: 1.36, lo: -0.34, hi: 0.6 },
};
export const difficulty = ['Leicht', 'Normal', 'Schwer', 'Veteran'];
export const active = (s) => s.activity || chapters[s.ch].goals[s.step];
// Die Wegwahl verändert weder die Kapitel-ID noch den Index des Auftrags.
export function selectedGoal(s) {
  const q = active(s);
  return q.choice && s.detour === q.choice.id ? q.choice.other : q;
}
export const timeLabel = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
export const pt = (x, z, dy = 0) => ({ x, z, y: ground(x, z) + dy });
export const person = (id, side, x, z, role, gun) => ({
  ...pt(x, z),
  id,
  side,
  role,
  gun,
  hp: 100,
  yaw: side === 'axis' ? Math.PI : 0,
  pose: 'watch',
  speed: 0,
  phase: 0,
  wait: 0,
  path: [],
  next: 0,
  think: 0,
  clip: 8,
  duck: 0,
  stun: 0,
  down: 0,
  reload: 0,
});
export const key = 'overlord.campaign.v1';
export const slotKey = (slot) => (slot === 1 ? key : key + '.' + slot);
export const selectedSlot = () => ([1, 2, 3].includes(read('overlord.slot')) ? read('overlord.slot') : 1);
export function read(k = slotKey(selectedSlot())) {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
}
export function store(s, k = slotKey(selectedSlot())) {
  try {
    localStorage.setItem(k, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

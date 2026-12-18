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
      goal('Verlasse das Boot über die Rampe', 0, 9, '', 'Ted|Runter von der Rampe! Bis zu den Stahligeln!', {
        range: 4,
      }),
      goal('Geh hinter der Stahlsperre in Deckung', -6, -19, '', 'Ted|Hierher, Martin. Kopf runter!'),
      goal('Schliesse zu General Ted auf', 8, -35, '', 'Ted|Siehst du den Mann links? Er atmet noch.'),
      goal(
        'Erreiche den verwundeten Miller',
        -12,
        -55,
        'Miller verbinden',
        'Miller|Mein Bein … Lass mich hier nicht liegen.',
        { rescue: 'miller' }
      ),
      goal('Erreiche den Schutz des Kieswalls', -3, -89, '', 'Ted|Da vorn ist eine Lücke. Ich decke euch.', {
        range: 5,
      }),
    ]
  ),
  chapter(
    'Durch das Feuer',
    [-3, -89],
    [
      goal(
        'Suche Funker Cole im Wrackfeld',
        -34,
        -75,
        'Cole aufhelfen',
        'Ted|Unser Gerät ist hin. Findet Cole und seinen Sender!'
      ),
      goal(
        'Berge die Munitionskiste',
        29,
        -82,
        'Munition verteilen',
        'Cole|Da war noch eine Kiste neben dem ausgebrannten Boot.',
        {
          supply: true,
          choice: {
            id: 'supply',
            main: 'Kiste im Freien · Munition',
            detour: 'Sanitäter · Notverband statt Munition',
            other: goal('Hole die Sanitätstasche am Kieswall', 15, -88, 'Notverband einpacken'),
          },
        }
      ),
      goal(
        'Rette den Pionier am Draht',
        39,
        -104,
        'Druckverband anlegen',
        'Ted|Der Sanitäter ist beschäftigt. Wir übernehmen.',
        { rescue: 'reed' }
      ),
      goal(
        'Führe den Trupp am Wall zusammen',
        -8,
        -96,
        'Frequenz abstimmen',
        'Cole|Ich höre sie! Posten Linde meldet sich nicht mehr.'
      ),
      goal(
        'Nimm den westlichen Durchgang',
        -24,
        -115,
        'Draht durchtrennen',
        'Ted|Dann gehen wir selbst nachsehen. Links um den Wall!'
      ),
    ]
  ),
  chapter(
    'Die Höhen von Omaha',
    [-24, -115],
    [
      goal(
        'Sichere den Aufstieg am Westhang',
        -14,
        -139,
        '',
        'Ted|Die Mulde führt in den Graben. Bleibt dicht am Boden.'
      ),
      goal(
        'Folge dem Laufgraben',
        4,
        -161,
        'Feldleitung trennen',
        'Cole|Die Leitung verschwindet unter der Betondecke.'
      ),
      goal('Durchquere den Verbindungsgang', 4, -188, '', 'Ted|Ich nehme die Tür. Such du den Kartenraum.'),
      goal(
        'Durchsuche den Mannschaftsraum',
        -8,
        -202,
        'Lagekarte sichern',
        'Martin|Hier. Eine Batterie und ein Dorf. Linde muss dort sein.'
      ),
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
      goal('Sammle den Trupp am Ostzugang', 13, -209.7, 'Abmarsch melden', ''),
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
        'Finde das westliche Nebentor',
        -28,
        -363,
        'Tor entriegeln',
        'Cole|Die Zufahrt ist blockiert. Versuch es am Riegel.'
      ),
      goal(
        'Sichere den Generatorraum',
        -28,
        -387,
        'Antrieb abschalten',
        'Ted|Ich prüfe die Unterkünfte. Du trennst den Strom.',
        { clear: 11 }
      ),
      goal('Sperre den Munitionsaufzug', -6, -407, 'Aufzug blockieren', 'Martin|Der letzte Gurt ist oben.'),
      goal(
        'Lege das erste Geschütz still',
        -19,
        -426,
        'Verschluss entfernen',
        'Ted|Die Rohre müssen schweigen.'
      ),
      goal(
        'Lege das zweite Geschütz still',
        24,
        -431,
        'Richtwerk blockieren',
        'Cole|Feindliche Maschinen über dem Strand!'
      ),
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
        'Durchfahrt freigeben',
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
        'Tür sichern',
        'Funker|Wir sitzen hinter der Backstube fest. Zivilisten im Keller!',
        { clear: 12 }
      ),
      goal(
        'Schliesse das Feldtelefon im Hof an',
        17,
        -940,
        'Leitung flicken',
        'Cole|Das Kabel endet beim Brunnen. Von hier erreiche ich den Turm.'
      ),
      goal(
        'Steige im Kirchturm zur Glocke',
        -19,
        -965,
        'Glocke läuten',
        'Ted|Schau nach der Brücke. Ein Schlag, wenn der Weg frei ist.',
        { upper: true }
      ),
      goal(
        'Hole die Familie am Markt ab',
        12,
        -975,
        'Entwarnung geben',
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
        'Meldung übergeben',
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
        'Signal geben',
        'Ted|Ich nehme die linke Seite. Du hast das Haus und das Browning.'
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
        'Gelbes Tuch auslegen',
        'Offizier|Unsere Panzer brauchen eine sichere Zufahrt.',
        { clear: 17 }
      ),
      goal(
        'Finde einen Weg in die Scheune',
        20,
        -1162,
        'Feldtelefon nutzen',
        'Ted|Der Panzer steht quer zum Hof. Keine Munition am Stahl verschwenden.'
      ),
      goal(
        'Markiere den Panzer IV am Feldrand',
        -17,
        -1186,
        'Leuchtsignal geben',
        'Cole|Die Shermans warten auf dein Zeichen.'
      ),
      goal(
        'Öffne den Durchgang am Landgut',
        5,
        -1216,
        'Riegel lösen',
        'Ted|Ich gehe mit den Pionieren durch den Garten.'
      ),
      goal(
        'Sichere den Hof mit dem Trupp',
        0,
        -1244,
        'Waffenruhe melden',
        'Martin|Der Hof ist fast frei. Holt den Sanitäter!',
        { clear: 24 }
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
        'Geh mit Ted zum Bahndamm',
        -18,
        -1408,
        '',
        'Ted|Licht aus, Martin. Heute Nacht arbeiten wir nach Gehör.'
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
        'Fahrplan einstecken',
        'Martin|Der letzte Zug hat Verwundete an Bord.'
      ),
      goal(
        'Öffne den verschlossenen Güterwagen',
        -10,
        -1550,
        'Wagen entriegeln',
        'Ted|Hörst du das Klopfen? Da ist noch jemand drin.',
        { rescue: 'waggon' }
      ),
      goal(
        'Steige zum Signalposten hinauf',
        24,
        -1600,
        'Signal auf Halt stellen',
        'Cole|Das rote Signal hält den Zug ausserhalb des Dorfes.'
      ),
      goal('Sichere den Umschlagplatz', -17, -1654, 'Tornister durchsuchen', '', { clear: 21 }),
      goal(
        'Hole den Sender aus dem Depot',
        16,
        -1704,
        'Sender bergen',
        'Ted|Wenn der Sender so schwer ist wie die letzte Kiste, trägst du ihn.'
      ),
      goal('Schalte den Peilsender am Waldweg ab', -26, -1750, 'Sicherung ziehen', ''),
      goal(
        'Rufe den letzten Krankenwagen',
        9,
        -1794,
        'Abholung anfordern',
        'Martin|Wir bringen sie alle raus.'
      ),
      goal(
        'Erreiche den Sammelplatz am Waldrand',
        0,
        -1820,
        'Trupp sammeln',
        'Ted|Das Gewitter kommt näher. Ab in die Mühle!'
      ),
    ]
  ),
  chapter(
    'Unter Strom',
    [0, -1820],
    [
      goal(
        'Erreiche die Mühle im Gewitter',
        17,
        -1860,
        'Notstrom einschalten',
        'Cole|Die Leitung zur Küste ist tot.'
      ),
      goal(
        'Berge die erste Kabelrolle',
        -22,
        -1908,
        'Kabelrolle aufnehmen',
        'Ted|Eine Rolle fehlt noch. Schau beim alten Pumpenhaus nach.'
      ),
      goal('Sichere das Pumpenhaus', 21, -1961, 'Zweite Rolle aufnehmen', '', { clear: 18 }),
      goal(
        'Schliesse die Leitung am Westmast an',
        -25,
        -2012,
        'Kabel spannen',
        'Martin|Ich kann meine Stiefel ausgiessen.'
      ),
      goal(
        'Überprüfe den Verteiler am Deich',
        8,
        -2060,
        'Verteiler öffnen',
        'Ted|Entscheide dich. Wir haben nur Strom für einen Anschluss.'
      ),
      goal('Folge dem Weg zur Relaisstation', -17, -2110, 'Relais verbinden', ''),
      goal('Hole die Ersatzbatterie im Forsthaus', 25, -2164, 'Batterie nehmen', ''),
      goal(
        'Halte den Funkhof bis zur Bestätigung',
        0,
        -2200,
        '',
        'Cole|Wir senden. Haltet sie von der Antenne fern!',
        { mode: 'relay' }
      ),
      goal('Sichere das Feldtelefon am Hang', -24, -2250, 'Empfang bestätigen', '', { clear: 18 }),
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
export const difficulty = ['Rekrut', 'Soldat', 'Veteran', 'General Ted'];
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

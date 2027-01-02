'use strict';
const $ = (id) => document.getElementById(id),
  board = $('board'),
  ctx = board.getContext('2d'),
  TAU = 2 * Math.PI,
  clamp = (x, l, h) => Math.min(h, Math.max(l, x));
const cast = ['ted', 'martin', 'diana', 'lara', 'handL', 'handR'].map((name) => {
  const im = new Image();
  im.src = '../assets/cast/' + name + '.webp';
  return im;
});
const tables = [
  {
    name: 'Ted’s Nassfutter Factory',
    desc: 'Fülle Teds Napf und löse die Mitternachts-Zoomies aus.',
    a: '#50f5db',
    b: '#ffbe46',
    ink: '#103441',
    logo: 'FACTORY',
    host: 0,
    bumps: [
      [166, 218],
      [333, 218],
      [250, 319],
    ],
    pins: [
      [104, 382],
      [396, 382],
      [250, 152],
    ],
    tasks: ['Futterdosen', 'Burger bauen', 'Doppelte Ansage', 'Chefetage'],
    targets: [5, 7, 2, 2],
    final: 'NASSFUTTER-FINALE',
    bpm: 120,
  },
  {
    name: 'Martin’s Burger Paradise',
    desc: 'Serviere sieben Zutaten im Neon-Diner und knacke den Drive-in.',
    a: '#ff805c',
    b: '#ffe995',
    ink: '#562236',
    logo: 'DINER',
    host: 1,
    bumps: [
      [250, 196],
      [153, 299],
      [347, 299],
    ],
    pins: [
      [99, 201],
      [401, 201],
      [250, 392],
    ],
    tasks: ['Grill anzünden', 'Burger bauen', 'Doppelportion', 'Drive-in'],
    targets: [6, 7, 3, 2],
    final: 'BURGER-BUFFET',
    bpm: 135,
  },
  {
    name: 'Diana’s Chaos Casino',
    desc: 'Knacke Dianas Jackpot an den Walzen und räum die Bank leer.',
    a: '#ff72c7',
    b: '#baadff',
    ink: '#362250',
    logo: 'CASINO',
    host: 2,
    bumps: [
      [139, 240],
      [250, 275],
      [361, 240],
      [250, 392],
    ],
    pins: [
      [188, 154],
      [312, 154],
      [138, 391],
      [362, 391],
    ],
    tasks: ['Jetons sammeln', 'Lucky Seven', 'Doppelte Ansage', 'Roulette'],
    targets: [7, 7, 3, 3],
    final: 'ROYAL JACKPOT',
    bpm: 148,
  },

  {
    name: 'Lara’s Executive Tower',
    desc: 'Nimm den goldenen Lift bis zur Chefetage. Der rechte Zusatzflipper hilft beim Aufstieg.',
    a: '#ffcf66',
    b: '#fff1b4',
    ink: '#382c24',
    logo: 'TOWER',
    host: 3,
    bumps: [
      [162, 183],
      [338, 183],
      [250, 277],
      [152, 359],
    ],
    pins: [
      [250, 170],
      [388, 275],
      [307, 386],
    ],
    tasks: ['Verträge', 'Unterschriften', 'Überstunden', 'Chefetage'],
    targets: [6, 8, 3, 3],
    final: 'BEFÖRDERUNG!',
    bpm: 113,
  },
  {
    name: 'Ted’s Haunted Mansion',
    desc: 'Fang die Geisterkatze und wecke die geheime Falltür unter dem Friedhof.',
    a: '#88ffc0',
    b: '#c593ff',
    ink: '#123134',
    logo: 'HAUNTED',
    host: 0,
    bumps: [
      [250, 169],
      [135, 272],
      [365, 272],
      [305, 371],
    ],
    pins: [
      [138, 161],
      [362, 161],
      [215, 312],
    ],
    tasks: ['Geisterjagd', 'Schlüssel', 'Spukalarm', 'Fluchtwege'],
    targets: [7, 7, 4, 3],
    final: 'GEISTERSTUNDE',
    bpm: 98,
  },
  {
    name: 'Space Ted 3000',
    desc: 'Nutze die Schwerkraft des schwarzen Lochs und triff das Portal für einen Warp-Sprung.',
    a: '#56ccff',
    b: '#ff79e9',
    ink: '#201b57',
    logo: '3000',
    host: 0,
    bumps: [
      [136, 181],
      [362, 181],
      [151, 314],
      [349, 314],
    ],
    pins: [
      [251, 152],
      [250, 352],
    ],
    tasks: ['Planeten', 'Sternenstaub', 'Meteoriten', 'Warp-Sprünge'],
    targets: [8, 9, 3, 3],
    final: 'SUPERNOVA',
    bpm: 156,
  },
  {
    name: 'Martin’s Mitternachtsgrill',
    desc: 'Fang die Flamme und zünde die Grillspirale. Martins Happen kommt als Feuerschuss zurück.',
    a: '#ff9645',
    b: '#ffe86e',
    ink: '#4a1428',
    logo: 'MIDNIGHT',
    host: 1,
    bumps: [
      [137, 192],
      [362, 193],
      [250, 239],
      [193, 357],
      [308, 357],
    ],
    pins: [
      [250, 144],
      [120, 308],
      [380, 308],
    ],
    tasks: ['Glut', 'Käsescheiben', 'Grillzangen', 'Rauchabzug'],
    targets: [8, 6, 3, 2],
    final: 'FEUER FEST!',
    bpm: 129,
  },
  {
    name: 'Diana’s Neonpass',
    desc: 'Nimm die Haarnadelkurve und erwische Dianas Blitz. Jeder Blitz lädt einen Freipass.',
    a: '#ff4f96',
    b: '#46f6fb',
    ink: '#381745',
    logo: 'NEONPASS',
    host: 2,
    bumps: [
      [155, 156],
      [326, 207],
      [180, 310],
      [349, 385],
    ],
    pins: [
      [235, 214],
      [335, 295],
      [127, 375],
    ],
    tasks: ['Kehren', 'Leitplanken', 'Hupkonzert', 'Pässe'],
    targets: [7, 8, 3, 3],
    final: 'GIPFELSIEG!',
    bpm: 168,
  },
];
// All geometry is expressed in playfield units (540 × 900). Extras sit above
// the regular surface and only interact when a ball enters their marked zone.
const kits = [
  {
    multi: 'MITTERNACHTS-ZOOMIES',
    returnSpeed: 395,
    start: 'MIAU!',
    sx: 0,
    dx: 0,
    spinner: [250, 385],
    extra: [],
    rule: 'Der Laser füttert Ted. Triff den Förderband-Rotor für Extra-Punkte.',
  },
  {
    multi: 'POMMES-REGEN',
    returnSpeed: 400,
    start: 'MIT ALLEM!',
    sx: 8,
    dx: 14,
    spinner: [197, 403],
    extra: [0],
    rule: 'Sammle Käse und schiesse die Pommes-Rampe mit dem linken Zusatzflipper an.',
  },
  {
    multi: 'DREIFACH-JACKPOT',
    returnSpeed: 325,
    start: 'ALLES AUF PINK!',
    sx: -6,
    dx: -10,
    spinner: [250, 163],
    extra: [],
    rule: 'Triff die Sieben für einen Walzendreh. Drei gleiche Symbole zahlen den Jackpot.',
  },
  {
    multi: 'VORSTANDSSITZUNG',
    returnSpeed: 380,
    start: 'PÜNKTLICH!',
    sx: -2,
    dx: 17,
    spinner: [250, 378],
    extra: [1],
    rule: 'Der goldene Lift bringt die Kugel auf die Chefetage und verdoppelt deine Punkte.',
  },
  {
    multi: 'GEISTERPARADE',
    returnSpeed: 425,
    start: 'BUUUH!',
    sx: 5,
    dx: -8,
    spinner: [250, 222],
    extra: [0],
    rule: 'Die Geisterkatze öffnet eine Falltür. Die Kugel kommt aus dem gegenüberliegenden Tor.',
  },
  {
    multi: 'METEORITENSCHAUER',
    returnSpeed: 390,
    start: 'AB INS ALL!',
    sx: -4,
    dx: 8,
    spinner: [250, 397],
    extra: [0, 1],
    rule: 'Das schwarze Loch zieht die Kugel an. Triff die Mitte und lande auf der Warp-Rampe.',
  },
  {
    multi: 'DREIFACH BURGER',
    returnSpeed: 440,
    start: 'NACHTSCHICHT!',
    sx: -3,
    dx: -12,
    spinner: [250, 304],
    extra: [0, 1],
    rule: 'Triff die wandernde Flamme für einen Grillbonus und einen Feuerschuss.',
  },
  {
    multi: 'NEONKOLONNE',
    returnSpeed: 450,
    start: 'PASS FREI!',
    sx: 3,
    dx: 14,
    spinner: [309, 303],
    extra: [1],
    rule: 'Der Blitz öffnet die Bonusroute. Triff den Pfeil mit einem Schuss nach oben.',
  },
];
const types = [
  'Drei Kugeln. Jage den Tischrekord.',
  'Sechs Tische, je vier Missionen und ein Boss. Dein Fortschritt bleibt erhalten.',
  '120 Sekunden und unbegrenzt Kugeln.',
  'Abwechselnd je drei Kugeln am selben Gerät.',
  'Unbegrenzt Kugeln. Übe in aller Ruhe.',
  '10 % extra nach jeder Kugel. Bei Tilt verfällt der ganze Kugelbonus.',
];
const storage = 'tedpinball.v1',
  data = {
    records: [],
    timed: [],
    campaign: [],
    wins: [],
    crt: true,
    games: 0,
    shots: 0,
    ramps: 0,
    multi: 0,
    finals: 0,
    miniWins: 0,
    bossWins: 0,
    bossStage: [],
    cabinet3d: true,
    miniEnabled: true,
    seen: false,
    music: 0.24,
    fx: 0.6,
    tilt: true,
    detail: true,
  };
try {
  Object.assign(data, JSON.parse(localStorage.getItem(storage)));
} catch {}
// Keep the v1 key so old local files and hosted games both retain their
// scores. Rebuild variable-length arrays and clamp partial campaign saves.
const count = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0);
for (const k of ['records', 'timed', 'ballRecords']) data[k] = tables.map((t, i) => count(data[k]?.[i]));
data.wins = tables.map((t, i) => data.wins?.[i] === true);
data.campaign = tables.map((t, i) => t.targets.map((n, j) => Math.min(n, count(data.campaign?.[i]?.[j]))));
data.bossStage = tables.map((_, i) => Math.min(3, count(data.bossStage?.[i])));
for (const k of ['games', 'shots', 'ramps', 'multi', 'finals', 'miniWins', 'bossWins'])
  data[k] = count(data[k]);
for (const k of ['music', 'fx']) data[k] = clamp(Number(data[k]) || 0, 0, 1);
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(data));
  } catch {}
}
let index = 0,
  t = tables[0],
  mode = 0,
  players = [],
  turn = 0,
  p,
  playing = false,
  paused = false,
  time = 0,
  balls = [],
  sparks = [],
  scores = [],
  charge = 0,
  remaining = 120,
  saveBall = 0,
  heat = 0,
  tilted = 0,
  nudgeCooldown = 0,
  shake = 0,
  combo = 0,
  chain = 0,
  msgTime = 0,
  drainWait = 0,
  dialogAction,
  finalWait = 0,
  bonus = 0,
  mood = 0,
  background,
  showcase = 0,
  gameTime = 0;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let rotor = 0,
  spin = 0,
  reaction = 0,
  faceIndex = 0;
let flippers = [],
  walls = [],
  bumpers = [],
  posts = [],
  lamps = [],
  ramps = [],
  gates = [],
  input = {};
const format = (x) => Math.floor(x).toLocaleString('de-CH'),
  fresh = () => ({
    score: 0,
    left: 3,
    ballBonus: 0,
    forfeited: false,
    tasks: mode === 1 && !data.wins[index] ? data.campaign[index].slice() : [0, 0, 0, 0],
    miniPlayed: false,
    hits: 0,
    boss: null,
    won: false,
    locked: 0,
    freePass: 0,
    reel: [7, 7, 7],
    spins: 0,
    spinUntil: 0,
    cooldown: 0,
  });
function unlockHint(i) {
  return i === 6
    ? 'Gewinne ein LED-Spiel oder einen Kampagnentisch.'
    : i === 7
      ? 'Besiege einen Boss oder gewinne drei Kampagnentische.'
      : '';
}
function isUnlocked(i) {
  const cleared = data.wins.slice(0, 6).filter(Boolean).length;
  return (
    (i >= 0 && i < 6) ||
    (i === 6 && (data.miniWins > 0 || cleared >= 1)) ||
    (i === 7 && (data.bossWins > 0 || cleared >= 3))
  );
}
function campaignNext() {
  return data.wins.slice(0, 6).indexOf(false);
}
function select(i) {
  clearControls();
  const previous = index;
  const direction = i < index ? -1 : 1;
  index = (i + tables.length) % tables.length;
  while (!isUnlocked(index) || (mode === 1 && index > 5))
    index = (index + direction + tables.length) % tables.length;
  document.body.dataset.table = index;
  if (!playing && previous !== index && !reduceMotion.matches) {
    board.animate(
      [
        { opacity: 0.25, transform: 'scale(.965) translateY(-5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 240, easing: 'ease-out' },
    );
  }
  if (!playing && previous !== index && navigator.userActivation?.hasBeenActive) {
    audioStart();
    tone(840, 0.035, 'triangle', 0.24, 250);
    noise(0.04, 0.13);
    tone(1180 + 28 * index, 0.26, 'sine', 0.082, 1150 + 28 * index);
    tone(2570, 0.14, 'sine', 0.034, 2535);
  }
  showcase = 0;
  t = tables[index];
  document.body.style.setProperty('--a', t.a);
  document.body.style.setProperty('--b', t.b);
  $('name').textContent = $('tableLabel').textContent = t.name;
  $('description').textContent = t.desc;
  $('tableNum').textContent = 'TISCH 0' + (index + 1) + ' / 0' + tables.length;
  $('stars').textContent = data.wins[index] ? '★ FINALE' : '';
  $('dots').replaceChildren(...tables.map((_, x) => {
    const lamp = document.createElement('span');
    lamp.textContent = x === index ? '●' : !isUnlocked(x) ? '×' : '○';
    if (!playing && previous !== index && !reduceMotion.matches) {
      const delay = ((x - previous) * direction + tables.length) % tables.length;
      const distance = ((index - previous) * direction + tables.length) % tables.length;
      if (delay <= distance) lamp.animate([
        { color: '#fff', textShadow: '0 0 9px white, 0 0 13px var(--a)' },
        { color: 'var(--a)', textShadow: '0 0 2px var(--a)' },
      ], { duration: 260, delay: delay * 47 });
    }
    return lamp;
  }));
  $('score').textContent = String((mode === 5 ? data.ballRecords : mode === 2 ? data.timed : data.records)[index]).padStart(6, '0');
  $('scoreTitle').textContent = mode === 5 ? 'BONUSREKORD' : mode === 2 ? 'ZEITREKORD' : 'TISCHREKORD';
  $('mult').textContent = $('balls').textContent = $('timer').textContent = '';
  $('modeText').textContent = types[mode];
  $('players').hidden = mode !== 3;
  $('prev').disabled = $('next').disabled = mode === 1 && campaignNext() !== -1;
  layout();
  background = null;
}
$('prev').onclick = () => select(index - 1);
$('next').onclick = () => select(index + 1);
$('mode').onchange = () => {
  mode = $('mode').selectedIndex;
  let next = campaignNext();
  select(mode === 1 && next !== -1 ? next : index);
};
function dialog(html, actions, esc) {
  clearControls();
  paused = true;
  quietCabinet();
  rollSound();
  dialogAction = esc;
  $('content').innerHTML = html;
  $('modal').scrollTop = 0;
  actions.forEach(([label, fn], i) => {
    let b = document.createElement('button');
    b.textContent = label;
    if (!i) b.className = 'primary';
    b.onclick = () => {
      if (label === 'Abspann') {
        window.showCredits?.();
        return;
      }
      $('modal').close();
      fn();
    };
    $('content').append(b);
  });
  if (!$('modal').open) $('modal').showModal();
}
$('modal').oncancel = (e) => {
  e.preventDefault();
  if (dialogAction) {
    $('modal').close();
    dialogAction();
  }
};
function resume() {
  paused = false;
  audioStart();
}
function closePanel() {
  if (playing) pause();
  else paused = false;
}
function tutorial(starting = false, step = 0) {
  let pages = [
    [
      'Aufziehen',
      'Halte die Leertaste oder ZUG und lass los. Der Plunger rechts schleudert die Kugel aufs Feld. Acht Sekunden Kugelschutz helfen beim Start.',
    ],
    [
      'Flipper',
      'Nutze ← und → oder tippe auf die linke und rechte Spielfeldhälfte. Tippe für einen kurzen Schlag. Halte den Flipper oben, um die Kugel zu fangen. Lass sie bis zur Spitze rollen und drücke für einen weiten Schuss. Mit ↑ kannst du anstossen. Zu oft hintereinander löst Tilt aus!',
    ],
    [
      'Vier Missionen',
      'Triff die runden Bumper, die gelben Zutaten am Rand, beide pinken Schleudern und die Rampen unter den Pfeilen. Auf Teds Tisch füttert ein Lasertreffer den Kater. Schliesse alle vier Missionen für das Bossduell ab.',
    ],
    [
      'Rampen und Multiball',
      'Drei Einfahrten starten Multiball. Ab der zweiten Rampe zählt für die Mission ein gezielter Flipperschuss. Ist der Eingang belegt, prallt die nächste Kugel ab. Lass oben beide Flipper los. Sobald sich der Ring schliesst, tippe den gegenüberliegenden Flipper für 3500 Punkte. Zu frühes Halten zählt nicht. Pro Druck trifft die Kugel am nächsten zur Ringmitte.',
    ],
    [
      t.name,
      kits[index].rule +
        ' Alle vier versenkbaren Ziele einer Seite öffnen die Bonusroute. Der Rotor zählt jeden Durchgang.',
    ],
    [
      'LED-Bonus',
      'Nach fünf Wertungstreffern startet einmal pro Spieler ein Bonusspiel (ausser in Zeitattacke). Mit den Flippern fängst du Snacks oder triffst den Takt. Mit ZUG kannst du es überspringen. Ein Sieg öffnet den Mitternachtsgrill.',
    ],
    [
      'Bossduell',
      'Nach allen vier Missionen wartet der Boss. Folge den gelben Leuchten auf dem Tisch. Jeder Boss verlangt drei andere Treffer vor der wandernden Zielscheibe. Beim Sieg warten fünf Kugeln und der Neonpass.',
    ],
    [
      'Gamepad',
      'Schultertasten bedienen die Flipper, A zieht auf, Y stösst an und Start pausiert. In der Kampagne wird jede Mission automatisch gespeichert.',
    ],
  ];
  let done = () => {
    data.seen = true;
    save();
    starting ? start() : closePanel();
  };
  let [title, body] = pages[step];
  dialog(
    '<small>SPIELSCHULE · ' +
      (step + 1) +
      ' / ' +
      pages.length +
      '</small><h2>' +
      title +
      '</h2><p>' +
      body +
      '</p>',
    step < pages.length - 1
      ? [
          ['Weiter', () => tutorial(starting, step + 1)],
          ['Überspringen', done],
        ]
      : [[starting ? 'Los geht’s' : 'Zurück', done]],
    closePanel,
  );
}
$('help').onclick = () => tutorial();
$('fullscreen').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
};
$('prefs').onclick = () => {
  dialog(
    '<h2>Einstellungen</h2>' +
      [
        ['music', 'Musik'],
        ['fx', 'Geräusche'],
      ]
        .map(
          ([k, l]) =>
            '<label>' +
            l +
            '<input id="' +
            k +
            '" type="range" min="0" max="1" step=".01" value="' +
            data[k] +
            '"></label>',
        )
        .join('') +
      [
        ['tilt', 'Geneigte Ansicht'],
        ['detail', 'Lichteffekte & Partikel'],
        ['miniEnabled', 'LED-Bonusspiele'],
        ['cabinet3d', window.renderCabinet ? '3D-Tisch' : '3D-Tisch · WebGL nicht verfügbar'],
        ['crt', 'CRT-Scanlines'],
      ]
        .map(
          ([k, l]) =>
            '<label><input id="' +
            k +
            '" type="checkbox" ' +
            (data[k] ? 'checked' : '') +
            '> ' +
            l +
            '</label>',
        )
        .join(''),
    [['Fertig', closePanel]],
    closePanel,
  );
  for (let k of ['music', 'fx', 'tilt', 'detail', 'crt', 'cabinet3d', 'miniEnabled'])
    $(k).oninput = () => {
      data[k] = $(k).type === 'checkbox' ? $(k).checked : +$(k).value;
      preferences();
      save();
      if (k === 'fx') tone(510, 0.1);
    };
};
function preferences() {
  document.body.classList.toggle('crt', Boolean(data.crt));
  $('machine').style.transform = data.tilt ? '' : 'none';
  if (paused && background) draw();
}
$('stats').onclick = () => {
  let badges = [
    ['Erste Schicht', data.shots > 0],
    ['Rampenprofi', data.ramps >= 10],
    ['Zoomies', data.multi > 0],
    ['Hunderttausend', Math.max(...data.records) >= 100000],
    ['Finalist', data.finals > 0],
    ['König der Spielhalle', data.wins.slice(0, 3).every(Boolean)],
    ['Meister aller sechs Automaten', campaignNext() === -1],
    ['LED-Champion · ' + data.miniWins + ' Siege', data.miniWins > 0],
    ['Bossjäger · ' + data.bossWins + ' Siege', data.bossWins > 0],
  ];
  dialog(
    '<small>KLASSISCH / ZEITATTACKE</small><h2>Rekorde</h2>' +
      tables
        .map(
          (q, i) =>
            '<p>' +
            (isUnlocked(i) ? q.name : 'Tisch 0' + (i + 1) + ' · ' + unlockHint(i)) +
            '<br><b>' +
            format(data.records[i]) +
            ' / ' +
            format(data.timed[i]) +
            '</b></p>',
        )
        .join('') +
      '<h3>ERFOLGE</h3>' +
      badges.map(([l, won]) => '<p>' + (won ? '★' : '☆') + ' ' + l + '</p>').join('') +
      '<p>' +
      data.games +
      ' Spiele · ' +
      data.shots +
      ' Abschüsse · ' +
      data.ramps +
      ' Rampen</p>',
    [['Zurück', closePanel], ['Abspann']],
    closePanel,
  );
};
function pause() {
  if (!playing) return;
  dialog(
    '<small>' + t.name + '</small><h2>Pause</h2><p>' + format(p.score) + ' Punkte</p>',
    [
      ['Weiterspielen', resume],
      ['Anleitung', () => tutorial()],
      ['Einstellungen', $('prefs').onclick],
      ['Neu starten', start],
      ['Zum Menü', menu],
    ],
    resume,
  );
}
$('pause').onclick = pause;
function shell(on) {
  quietCabinet();
  playing = on;
  Showdown.reset();
  clearControls();
  showcase = 0;
  beat = nextBeat = 0;
  nudgeCooldown = 0;
  reaction = 0;
  $('machine').style.translate = '';

  paused = false;
  document.body.classList.toggle('playing', on);
  if ($('openHall')) $('openHall').disabled = on;
  $('branding').hidden = $('menu').hidden = on;
  $('pause').hidden = $('guide').hidden = $('playInfo').hidden = !on;
  balls = [];
  sparks = [];
  scores = [];
  msgTime = 0;
  $('flash').textContent = '';
  shake = 0;
  charge = 0;
  drainWait = finalWait = combo = bonus = tilted = heat = chain = 0;
}
function menu() {
  save();
  shell(false);
  rollSound();
  $('mode').onchange();
}
$('start').onclick = () => {
  audioStart();
  if (data.seen) start();
  else tutorial(true);
};
function start() {
  document.activeElement?.blur();
  shell(true);
  audioStart();
  gameTime = lastHit = 0;
  remaining = 120;
  data.games++;
  save();
  players = Array.from({ length: mode === 3 ? +$('players').value : 1 }, fresh);
  turn = 0;
  p = players[0];
  layout();
  serve();
  Showdown.restore();
  react(t.host, kits[index].start);
  jingle();
  updateHUD();
}
function announce(txt, seconds = 1.5) {
  $('flash').textContent = txt;
  msgTime = seconds;
}
function react(i, txt) {
  faceIndex = i;
  reaction = 1.25;
  if (i === 0 && txt === kits[index].start) meow(index === 4 ? 0.72 : index === 5 ? 1.24 : 0.93);
  if (i === 1) castCue(ac, data.fx, 'martin');
  if (i === 2) {
    tone(620, 0.14, 'square', 0.11, 810);
    tone(510, 0.21, 'triangle', 0.2, 980);
  }
  if (i === 3) {
    tone(980, 0.32, 'sine', 0.23);
    tone(1470, 0.25, 'sine', 0.14);
  }
  $('face').src = cast[i].src;
  $('quote').textContent = txt;
  $('face').animate(
    [
      ['translateY(12px)', 'translateY(-9px) rotate(8deg)', 'translateY(-3px) rotate(-9deg)'],
      ['scaleY(.8)', 'scaleY(1.15)', 'scaleY(.84)'],
      ['rotate(-20deg)', 'rotate(14deg) scale(1.15)', 'rotate(-9deg)'],
      ['translateX(-6px)', 'translateX(6px)', 'translateX(-4px)'],
    ][i]
      .concat('none')
      .map((transform) => ({ transform })),
    { duration: 480 },
  );
  mood = 0.65;
}
function updateHUD() {
  $('scoreTitle').textContent =
    mode === 3 ? 'SPIELER ' + (turn + 1) : ['PUNKTE', 'KAMPAGNE', 'ZEITATTACKE', 'PARTY', 'TRAINING', 'KUGELBONUS'][mode];
  $('score').textContent = String(p.score).padStart(6, '0');
  $('mult').textContent = '×' + multiplier();
  $('balls').textContent =
    mode === 2
      ? Math.ceil(remaining) + ' SEK'
      : mode === 4
        ? '∞ KUGELN'
        : 'KUGEL ' + Math.min(3, 4 - p.left - (drainWait > 0 ? 1 : 0)) + ' / 3';
  $('timer').textContent =
    tilted > 0
      ? 'TILT'
      : finalWait > 0
        ? 'FINALE ' + Math.ceil(finalWait)
        : saveBall > 0
          ? 'SCHUTZ ' + Math.ceil(saveBall)
          : bonus > 0
            ? 'BONUS ' + Math.ceil(bonus)
            : 'LOCK ' + p.locked + '/3';
  let markup = p.tasks
    .map((n, i) => '<div>' + t.tasks[i] + '<b>' + n + ' / ' + t.targets[i] + '</b></div>')
    .join('');
  if ($('missions').innerHTML !== markup) $('missions').innerHTML = markup;
  $('hint').textContent = mode === 5 && !balls.some(b => b.held)
    ? (p.forfeited ? 'Tilt · Kein Bonus für diese Kugel' : 'Kugelbonus + ' + format(p.ballBonus)) + ' · ' + kits[index].rule
    : balls.some((b) => b.held)
    ? 'Halte die Leertaste und lass sie los, um abzuschiessen.'
    : p.tasks[3] > 0 && p.tasks[3] < t.targets[3]
      ? 'Schiesse die Kugel mit dem Flipper in eine der beiden Rampen.'
      : kits[index].rule;
  Showdown.hud();
}
let nextBallId = 1;
function serve() {
  p.ballBonus = 0;
  p.forfeited = false;
  balls = [{ id: nextBallId++, x: 509, y: 758, vx: 0, vy: 0, held: true }];
  charge = 0;
  drainWait = 0;
  saveBall = 0;
  tilted = heat = 0;
  announce(mode === 3 ? 'SPIELER ' + (turn + 1) + ' · ZUG' : 'ZUG HALTEN & LOSLASSEN', 2);
}
function shoot() {
  let b = balls.find((b) => b.held);
  if (!b || paused || !playing) return;
  b.held = false;
  b.vy = -(1420 + charge * 350);
  b.vx = 0;
  saveBall = 8;
  charge = 0;
  data.shots++;
  cabinetAudio?.play('slide', data.fx * .63, { x: .37, variant: .1 });
  tone(130, 0.18, 'sawtooth', 0.3, 610);
  noise(0.11, 0.45);
  announce('');
}
function end(won = false) {
  let best = Math.max(...players.map((q) => q.score)),
    list = mode === 5 ? data.ballRecords : mode === 2 ? data.timed : data.records,
    record = best > list[index] && mode !== 4;
  if (record) list[index] = best;
  save();
  let next = campaignNext();
  let results = players
    .map(
      (q, i) =>
        '<p>' +
        (mode === 3 ? 'Spieler ' + (i + 1) + ' ' + (q.score === best ? '★ ' : '') : '') +
        '<b>' +
        format(q.score) +
        ' Punkte</b></p>',
    )
    .join('');
  let credits =
    won && mode === 1 && next === -1
      ? '<h3>ALLE TISCHE GEMEISTERT!</h3><p>Ted hat endlich sein Nassfutter. Martin isst die Requisiten. Diana verabschiedet sich mit beiden Händen. Lara schliesst die Spielhalle.</p>'
      : '';
  let actions = [['Nochmal spielen', start], ['Zum Menü', menu], ['Abspann']];
  if (won && mode === 1 && next !== -1)
    actions.unshift([
      'Weiter zu Tisch 0' + (next + 1),
      () => {
        select(next);
        start();
      },
    ]);
  dialog(
    '<small>' +
      t.name +
      '</small><h2>' +
      (won ? 'Finale geschafft!' : record ? 'Neuer Rekord!' : 'Spiel beendet') +
      '</h2>' +
      results +
      credits,
    actions,
    menu,
  );
}
let cabinetAudio, cabinetMix;
const chimes = new Set();
function quietCabinet() {
  cabinetAudio?.stop();
  for (const voice of chimes) { try { voice.stop(); } catch {} }
  chimes.clear();
}
let ac,
  beat = 0,
  nextBeat = 0;
function audioStart() {
  try {
    if (!ac) {
      ac = new AudioContext();
      // A bumper, two flippers and a fanfare can land on the same frame.
      cabinetMix = ac.createDynamicsCompressor();
      cabinetMix.threshold.value = -13;
      cabinetMix.knee.value = 9;
      cabinetMix.ratio.value = 6;
      cabinetMix.attack.value = .002;
      cabinetMix.release.value = .11;
      const output = ac.createGain();
      output.gain.value = .78;
      cabinetMix.connect(output).connect(ac.destination);
      cabinetAudio = window.TedScene && new window.TedScene(ac, cabinetMix);
    }
    if (ac.state === 'suspended') ac.resume();
  } catch {}
}
function tone(f, d, w = 'sine', vol = 0.45, to = f, music = false, delay = 0) {
  if (!ac || !(music ? data.music : data.fx)) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    now = ac.currentTime + delay;
  o.type = w;
  o.frequency.setValueAtTime(f, now);
  o.frequency.exponentialRampToValueAtTime(to, now + d);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime((music ? data.music : data.fx) * vol + 0.0001, now + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, now + d);
  o.connect(g).connect(cabinetMix);
  o.start(now);
  o.stop(now + d + 0.01);
  chimes.add(o);
  o.onended = () => { chimes.delete(o); o.disconnect(); g.disconnect(); };
}
function noise(d, v) {
  if (!ac || !data.fx) return;
  let buf = ac.createBuffer(1, Math.floor(ac.sampleRate * d), ac.sampleRate),
    arr = buf.getChannelData(0);
  for (let i = 0; i < arr.length; i++)
    arr[i] = (Math.random() - 0.5) * v * data.fx * (1 - i / arr.length) ** 3;
  let src = ac.createBufferSource();
  src.buffer = buf;
  src.connect(cabinetMix);
  src.start();
}
function meow(pitch = 0.84 + Math.random() * 0.36) {
  if (!ac || !data.fx) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    filter = ac.createBiquadFilter(),
    now = ac.currentTime;
  o.type = 'sawtooth';
  filter.type = 'bandpass';
  filter.frequency.value = 1080;
  filter.Q.value = 2;
  for (let [u, f, v] of [
    [0, 410, 0.001],
    [0.12, 790, 0.22],
    [0.23, 715, 0.18],
    [0.42, 455, 0.12],
    [0.58, 310, 0.001],
  ]) {
    o.frequency.linearRampToValueAtTime(f * pitch, now + u);
    g.gain.linearRampToValueAtTime(v * data.fx, now + u);
    filter.frequency.linearRampToValueAtTime(1.8 * f, now + u);
  }
  o.connect(filter).connect(g).connect(cabinetMix);
  o.start();
  o.stop(now + 0.6);
}
let lastHit = 0;
function reactiveHit(side) {
  if (gameTime - lastHit < 1) return;
  lastHit = gameTime;
  if (chain > 3) react(side ? 2 : 1, side ? 'DAS SITZT!' : 'NOCH EINE!');
}
function confetti() {
  if (!data.detail) return;
  for (let i = 0; i < 60; i++)
    sparks.push({
      x: 250,
      y: 430,
      vx: Math.random() * 410 - 205,
      vy: -Math.random() * 410,
      color: [t.a, t.b, '#ff7499', '#fff'][i % 4],
      life: 1 + Math.random(),
    });
}
function jingle() {
  const [key, wave] = tracks[index];
  const motif = [
    [0, 4, 7, 12], [0, 7, 10, 14], [12, 7, 15, 19], [0, 3, 7, 14],
    [7, 0, 12, 16], [0, 5, 11, 12], [0, 12, 7, 19], [7, 10, 14, 19],
  ][index];
  const beat = 15 / t.bpm;
  motif.forEach((note, i) => {
    const f = 2 * key * 2 ** (note / 12);
    tone(f, i === 3 ? .46 : .21, wave, wave === 'square' || wave === 'sawtooth' ? .14 : .34,
      f, false, beat * i * (index === 1 && i === 1 ? .73 : 1));
  });
}

// Each soundtrack has its own scale, bass progression and lead. Modulate
// every two bars and add the high response voice during multiball.
const tracks = [
  [130.81, 'triangle', [0, 5, -2, 7], [0, 4, 7, 11, 7, 4, 12, 7, 5, 9, 12, 16, 14, 12, 9, 7]],
  [146.83, 'triangle', [0, 0, 5, 7], [0, 7, 10, 12, 4, 7, 10, 5, 5, 9, 12, 9, 7, 10, 14, 10]],
  [110, 'square', [0, -2, -5, -2], [0, 3, 7, 12, 10, 7, 3, 7, -2, 3, 5, 8, 10, 8, 5, 3]],
  [164.81, 'sine', [0, 4, 5, 7], [7, 12, 11, 7, 4, 11, 9, 7, 4, 0, 7, 11, 14, 11, 7, 4]],
  [98, 'triangle', [0, -5, -1, -6], [12, 7, 3, 0, 6, 7, 12, 15, 13, 10, 6, 3, 7, 6, 3, -1]],
  [123.47, 'sawtooth', [0, -4, -2, 3], [0, 7, 14, 7, 12, 19, 14, 10, 7, 12, 15, 19, 22, 19, 15, 12]],
  [87.31, 'triangle', [0, 5, 3, 7], [0, 7, 10, 12, 15, 12, 10, 7, 3, 5, 7, 10, 12, 10, 7, 3]],
  [138.59, 'square', [0, 2, -2, 5], [0, 12, 7, 3, 10, 7, 15, 12, 5, 12, 17, 12, 7, 5, 3, 2]],
];
function music(dt) {
  nextBeat -= dt;
  if (nextBeat > 0) return;
  const rapid = balls.length > 1 || p.boss;
  const [key, wave, bass, notes] = tracks[index],
    n = beat % 16,
    bar = Math.floor(beat / 16) % 4;
  const pulse = 30 / (t.bpm + (rapid ? 22 : 0) + (finalWait > 0 ? 12 : 0));
  nextBeat += pulse * (index === 1 ? (n % 2 ? 0.8 : 1.2) : 1);
  beat++;
  const root = key * 2 ** (bass[bar] / 12),
    note = root * 2 ** (notes[bar % 2 ? 15 - n : n] / 12);
  const gain = wave === 'triangle' || wave === 'sine' ? 0.26 : 0.115;
  if (index !== 4 || n % 4 !== 3) tone(note * 2, pulse * 1.35, wave, gain, note * 2, true);
  if (rapid && n % 2) tone(note * 3, pulse * 0.85, 'triangle', 0.21, note * 4, true);
  if (finalWait > 0 && n % 4 === 0) tone(note * 4, 0.45, 'sine', 0.28, note * 6, true);
  if (n % 2 === 0) {
    tone(125, 0.18, 'sine', 0.46, 39, true);
    const f = root * (n % 8 === 6 ? 0.75 : 0.5);
    tone(f, pulse * 1.8, 'triangle', 0.36, f, true);
  }
  if (n % 4 === 2) tone(1050, 0.08, 'triangle', 0.1, 130, true);
  if (index === 4 && n % 8 === 0) tone(root * 1.5, 1.9, 'sine', 0.26, root * 1.46, true);
  if ((index === 2 || index === 5) && n % 2) tone(4200, 0.032, 'square', 0.033, 1350, true);
}
function relay(strength = 1) {
  noise(0.042, 0.64 * strength);
  tone(154, 0.09, 'triangle', 0.37 * strength, 48);
  tone(1560, 0.034, 'sine', 0.15 * strength, 440);
}
function layout() {
  rotor = spin = 0;
  walls = [];
  flippers = [];
  bumpers = [];
  posts = [];
  lamps = [];
  gates = [];
  ramps = [];
  const edge = (x, y, u, v, r = 4, kind = 'rail', side = 0) =>
    walls.push({ x, y, u, v, r, kind, side, lit: 0 });
  edge(18, 687, 18, 150);
  edge(148, 20, 396, 20);
  edge(526, 150, 526, 840);
  edge(488, 148, 488, 832);
  edge(488, 832, 526, 832);
  for (let i = 0; i < 24; i++) {
    let a = Math.PI + (i * Math.PI) / 24,
      b = a + Math.PI / 24,
      X = i < 12 ? 148 : 396;
    edge(X + 130 * Math.cos(a), 150 + 130 * Math.sin(a), X + 130 * Math.cos(b), 150 + 130 * Math.sin(b));
  }
  edge(18, 687, 150, 812);
  edge(488, 687, 350, 812);
  for (let side of [0, 1]) {
    let X = (x) => (side ? 500 - x : x);
    edge(X(59), 553, X(59), 680, 5);
    edge(X(59), 680, X(148), 747, 6);
    let sx = kits[index].sx;
    let triangle = [
      [104 + sx, 578],
      [109 + sx, 655],
      [176 + sx, 693],
    ];
    triangle.forEach(([x, y], i) => {
      let [u, v] = triangle[(i + 1) % 3];
      edge(X(x), y, X(u), v, 6, 'sling', side);
    });
    let f = { x: X(148), y: 747, side, r: 11, angle: 0.44, w: 0 };
    flippers.push(f);
    position(f);
    if (kits[index].extra.includes(side)) {
      const upper = { x: X(58), y: 436, side, r: 9, length: 62, angle: 0.44, w: 0 };
      flippers.push(upper);
      position(upper);
    }
    posts.push(
      { x: X(59), y: 553, r: 10 },
      { x: X(104 + sx), y: 578, r: 9 },
      { x: X(176 + sx), y: 693, r: 8 },
    );
    for (let j = 0; j < 4; j++) {
      let x = 28 + 10 * Math.sin((j * Math.PI) / 3),
        y = 231 + j * 49 + index * 5;
      edge(X(x), y, X(x), y + 34, 6, 'target', side);
    }
    for (let j = 0; j < 8; j++) lamps.push([X(31), 475 + j * 23]);
    let dx = kits[index].dx,
      path = [
        [X(91 + dx), 481],
        [X(47), 308],
        [X(58), 77],
        [X(233), 76],
        [X(380), 77],
        [X(447), 146],
        [X(416), 339],
      ];
    if (index === 3) {
      path[1] = [X(55), 387];
      path[2] = [X(60), 48];
      path[3] = [X(221), 59];
      path[4] = [X(463), 58];
      path[6] = [X(389), 335];
    } else if (index === 4) {
      path[1] = [X(23), 388];
      path[2] = [X(162), 138];
      path[3] = [X(235), 78];
      path[4] = [X(344), -2];
      path[5] = [X(492), 122];
    } else if (index === 5) {
      path[1] = [X(4), 201];
      path[2] = [X(178), 51];
      path[3] = [X(250), 65];
      path[4] = [X(367), 57];
      path[5] = [X(438), 209];
    }
    if (index === 6) {
      path[1] = [X(158), 333];
      path[2] = [X(4), 36];
      path[3] = [X(245), 66];
      path[4] = [X(445), 94];
      path[6] = [X(391), 352];
    } else if (index === 7) {
      path[1] = [X(16), 301];
      path[2] = [X(231), 251];
      path[3] = [X(195), 135];
      path[4] = [X(162), 24];
      path[5] = [X(461), 28];
      path[6] = [X(418), 307];
    }
    ramps.push(makeRamp(side, path));
    gates.push({ x: X(210), y: 78, lit: 0 });
  }
  for (let [x, y] of t.bumps) bumpers.push({ x, y, r: 34, lit: 0 });
  for (let [x, y] of t.pins) posts.push({ x, y, r: 14, lit: 0 });
  for (let x of [174, 250, 326]) edge(x, 62, x, 101, 4, 'gate');
}
function position(f) {
  const sign = f.side ? -1 : 1;
  f.u = f.x + sign * (f.length || 86) * Math.cos(f.angle);
  f.v = f.y + (f.length || 86) * Math.sin(f.angle);
}
function hit(b, w, k = 0, projectOnly = false) {
  if (w.down || w.restoreAt > gameTime) return;
  let dx = w.u === undefined ? 0 : w.u - w.x,
    dy = w.v === undefined ? 0 : w.v - w.y,
    s = clamp(((b.x - w.x) * dx + (b.y - w.y) * dy) / (dx * dx + dy * dy || 1), 0, 1),
    nx = b.x - w.x - s * dx,
    ny = b.y - w.y - s * dy,
    dist = Math.hypot(nx, ny),
    gap = 10 + w.r - dist;
  if (gap <= 0) return;
  if (dist < 1e-8) {
    // Exactly on a post or the centreline of a rail after a pair correction.
    nx = (b.prevX ?? b.x) - b.x;
    ny = (b.prevY ?? b.y) - b.y;
    if (dx || dy) {
      const side = nx * dy - ny * dx < 0 ? -1 : 1;
      nx = side * dy;
      ny = -side * dx;
    } else if (!nx && !ny) nx = 1;
    dist = Math.hypot(nx, ny);
  }
  nx /= dist;
  ny /= dist;
  b.x += nx * (gap + 0.02);
  b.y += ny * (gap + 0.02);
  if (projectOnly) return;
  let rel = b.vx * nx + b.vy * ny;
  if (k === 1) rel -= w.w * (w.side ? -1 : 1) * s * (dx * ny - dy * nx);
  if (rel >= 0) return true;
  // Rubber at the tip kicks harder. A raised bat absorbs a slow impact
  // and damps the tangent, creating a controllable cradle at the hinge.
  const cradle = k === 1 && w.angle <= -0.47 && w.w === 0 && ny < -0.4 && rel > -620;
  let impulse = -rel * (k === 1 ? (cradle ? 1.03 : w.w < 0 ? 1.18 + 0.25 * s : 1.31) : k === 2 ? 1.06 : 1.69);
  if (cradle) {
    const slip = clamp((b.vx * ny - b.vy * nx) * 0.12, -18, 18);
    b.vx -= slip * ny;
    b.vy += slip * nx;
  }
  if (k === 1 && w.w < 0 && rel < -130) {
    b.aimed = true;
    reactiveHit(w.side);
    cabinetAudio?.play('clunk', .4 * data.fx, { x: w.side ? .39 : -.39, variant: .13 });
    if (!reduceMotion.matches) shake = Math.max(shake, Math.min(.072, -rel / 18000));
  }
  if (k === 2 && w.lit <= 0) {
    w.lit = 0.115;
    impulse += 500;
    score(500, w.x, w.y, t.a);
    task(0, w.x === 250 ? null : Number(w.x > 250));
    cabinetAudio?.play('clink', .37 * data.fx, { x: (w.x - 270) / 470, variant: .14 });
    tone(260 + w.x, 0.23, 'triangle', 0.6, 150);
    if (index === 0 || index === 1 || index === 6) {
      w.damage = (w.damage || 0) + 1;
      if (w.damage === 3) {
        w.damage = 0;
        w.restoreAt = gameTime + 2.85;
        score(1250, w.x, w.y, t.b);
        relay(0.6);
        if (data.detail)
          for (let i = 0; i < 10; i++)
            sparks.push({
              x: w.x,
              y: w.y,
              vx: Math.cos(i * 2.4) * 150,
              vy: Math.sin(i * 2.4) * 170 - 120,
              life: 0.5 + Math.random() * 0.2,
              color: [t.a, t.b, '#ffd055', '#fff6de'][i % 4],
              shard: true,
            });
      }
    }
    if (index === 2 && p.spinUntil <= gameTime && chain % 3 === 0) rollSlots();
    if (index === 4) tone(410, 0.35, 'sine', 0.28, 1230);
    if (index === 5) tone(1040, 0.24, 'sawtooth', 0.12, 120);
  } else if (w.kind === 'sling' && w.lit <= 0 && rel < -55) {
    impulse += 310;
    for (let part of walls) if (part.kind === 'sling' && part.side === w.side) part.lit = 0.22;
    task(2, w.side);
    score(350, b.x, b.y, '#ff6aaf');
    tone(390, 0.14, 'sawtooth', 0.19, 120);
  } else if (w.kind === 'target' && w.lit <= 0) {
    w.lit = 0.35;
    w.down = true;
    relay(0.66);
    const bank = walls.filter((part) => part.kind === 'target' && part.side === w.side);
    if (bank.every((part) => part.down)) {
      for (const part of bank) part.reset = gameTime + 4;
      p.freePass = gameTime + 16;
      score(3200, w.x, w.y, t.b);
      announce('BONUSROUTE OFFEN!', 1);
      jingle();
    }
    impulse += 140;
    task(1, w.side);
    score(index === 1 ? 750 : 400, b.x, b.y, t.b);
    tone(620, 0.19, 'triangle', 0.47, 930);
  } else if (-rel > 155 && b.click <= 0) {
    b.click = 0.06;
    noise(0.035, clamp(-rel / 1500, 0.1, 0.55));
    tone(125, 0.054, 'triangle', 0.16, 54);
  }
  b.vx += impulse * nx;
  b.vy += impulse * ny;
  return true;
}
function multiplier() {
  return finalWait > 0 ? 10 : (bonus > 0 ? 2 : 1) * (1 + Math.min(3, Math.floor(chain / 4)));
}
function score(base, x, y, color) {
  if (tilted > 0) return;
  let amount = base * multiplier();
  p.score += amount;
  if (mode === 5 && !p.forfeited) p.ballBonus += Math.floor(amount / 10);
  p.hits++;
  chain++;
  combo = 1.7;
  scores.push({ x, y, color, amount, life: 0.65 });
  if (data.detail)
    for (let k = 0; k < 9; k++) {
      let a = Math.random() * TAU,
        s = 80 + Math.random() * 180;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        color,
        life: 0.24 + Math.random() * 0.23,
      });
    }
}
function task(i, side) {
  // Only real drop targets count towards a boss plate. Ordinary mission
  // progress also includes gates, traps and table-specific bonus items.
  if (side !== undefined) Showdown.advance(i, side);
  if (tilted > 0 || p.won || p.tasks[i] >= t.targets[i]) return;
  p.tasks[i]++;
  if (mode === 1 && !data.wins[index]) {
    data.campaign[index] = p.tasks.slice();
    save();
  }
  if (p.tasks[i] === t.targets[i]) {
    score(5000, 250, 443, t.b);
    jingle();
    react(i, ['MIAAAU!', 'NOM NOM NOM!', 'DOPPELTE ANSAGE!', 'GENEHMIGT.'][i]);
    announce(t.tasks[i].toUpperCase() + ' ✓', 1.2);
    if (i === 2) bonus = 16;
    if (i === 0) meow();
    if (p.tasks.every((n, j) => n >= t.targets[j])) Showdown.beginBoss();
  }
}
function extraBalls(n) {
  const slots = [115, 163, 211, 259, 307];
  while (balls.length < Math.min(n, slots.length)) {
    const k = balls.length;
    // Keep the normal feed positions, skipping a slot if a live ball is there.
    let slot = k;
    while (balls.some((b) => onField(b) && Math.hypot(b.x - slots[slot], b.y - 40) < diameter))
      slot = (slot + 1) % slots.length;
    balls.push({ id: nextBallId++, x: slots[slot], y: 40, vx: 140 * Math.sin(k * 4), vy: 120 + k * 27 });
  }
}
function finale() {
  p.won = true;
  p.boss = null;
  if (mode === 1) data.bossStage[index] = 0;
  data.bossWins++;
  Showdown.jackpot();
  confetti();
  finalWait = 18;
  extraBalls(5);
  data.finals++;
  if (mode === 1) data.wins[index] = true;
  save();
  announce(t.final, 2);
  react(t.host, 'JACKPOT!');
  jingle();
}
function curve(r, z) {
  let i = z < 0.5 ? 0 : 3,
    u = (z * 2) % 1;
  if (z === 1) u = 1;
  return [0, 1].map(
    (k) =>
      r.path[i][k] * (1 - u) ** 3 +
      3 * r.path[i + 1][k] * (1 - u) ** 2 * u +
      3 * r.path[i + 2][k] * u * u * (1 - u) +
      r.path[i + 3][k] * u ** 3,
  );
}
// Measure backwards from the exit. Warp paths start at different positions
// but share the entire second cubic and merge into the same return lane.
const diameter = 20, railSamples = 256;
function makeRamp(side, path, bonus = false) {
  const remaining = new Float64Array(railSamples + 1);
  const r = { side, path, bonus, lane: side + (bonus ? 2 : 0), x: path[0][0], y: path[0][1], remaining };
  let [x, y] = path[6];
  const dx = x - path[5][0], dy = y - path[5][1];
  const scale = (bonus ? 400 : kits[index].returnSpeed) / Math.hypot(dx, dy);
  r.exitVX = dx * scale;
  r.exitVY = dy * scale;
  // Two half-duration cubics give a terminal derivative of 6 × (P6 - P5).
  r.exitRate = scale / (6 * .96);
  for (let i = railSamples - 1; i >= 0; --i) {
    const [u, v] = curve(r, i / railSamples);
    remaining[i] = remaining[i + 1] + Math.hypot(x - u, y - v);
    x = u;
    y = v;
  }
  return r;
}
function railLeft(r, z) {
  const u = z * railSamples, i = Math.min(railSamples - 1, Math.floor(u));
  return r.remaining[i] + (u - i) * (r.remaining[i + 1] - r.remaining[i]);
}
function lock(b, r) {
  if (b.ramp || tilted > 0) return false;
  for (const a of balls) {
    if (a === b || a.ramp?.lane !== r.lane) continue;
    if (Math.abs(railLeft(a.ramp, a.z) - r.remaining[0]) < diameter ||
        Math.hypot(a.x - r.x, a.y - r.y) < diameter) return false;
  }
  b.id ??= nextBallId++;
  b.ramp = r;
  b.x = r.x;
  b.y = r.y;
  b.railSpeed = 0;
  b.travel = b.z = 0;
  b.ready = false;
  b.awarded = false;
  data.ramps++;
  score(2200, b.x, b.y, t.a);
  if (p.boss || b.aimed || !p.tasks[3] || r.bonus) task(3, r.side);
  else if (p.tasks[3] < t.targets[3]) announce('RAMPE MIT FLIPPER TREFFEN', 0.8);
  b.aimed = false;
  cabinetAudio?.play('clink', .57 * data.fx, { x: (r.x - 250) / 450, group: 'entry' + r.side });
  tone(1860, 0.085, 'sine', 0.15, 1280);
  if (++p.locked >= 3) {
    p.locked = 0;
    extraBalls(3);
    data.multi++;
    if (!finalWait) announce(kits[index].multi, 1.4);
    react(t.host, kits[index].multi);
    if (t.host === 0) meow();
    else relay();
    confetti();
    tone(820, 0.46, 'triangle', 0.53, 290);
  }
  return true;
}
function rampSensor(b, entries) {
  const r = ramps.find((r) => Math.abs(b.x - r.x) < 23 && Math.abs(b.y - r.y) < 13);
  if (!r) {
    b.sensor = null;
    return;
  }
  if (b.sensor === r || b.vy >= -130 || tilted > 0) return;
  b.sensor = r;
  // First intersection of this tick's segment with the 46 × 26 mouth.
  const dx = b.x - b.prevX, dy = b.y - b.prevY;
  const tx = dx ? (r.x - Math.sign(dx) * 23 - b.prevX) / dx : 0;
  const ty = dy ? (r.y - Math.sign(dy) * 13 - b.prevY) / dy : 0;
  const at = Math.max(0, tx, ty);
  entries.push({ b, r, at, offset: Math.abs(b.prevX + at * dx - r.x) });
}
function resolveEntries(entries) {
  entries.sort((a, b) => a.at - b.at || a.offset - b.offset || a.b.id - b.b.id);
  for (const { b, r } of entries) {
    if (lock(b, r)) continue;
    // Rounded tongue below the occupied mouth. Reflect only the incoming
    // normal component and leave the ball on the live playfield.
    const x = clamp((b.x - r.x) / 55, -.4, .4), y = Math.sqrt(1 - x * x);
    b.y = Math.max(b.y, r.y + diameter * y);
    const impulse = -1.58 * Math.min(0, b.vx * x + b.vy * y);
    b.vx += impulse * x;
    b.vy += impulse * y;
    cabinetAudio?.play('relay', data.fx * .42, { x: (r.x - 250) / 450 });
  }
}
// Ease into the exit tangent without changing the duration or the ring timing.
function railPosition(r, travel) {
  const u = Math.max(0, (travel - .75) * 4);
  return travel + .25 * (1 - r.exitRate) * u * u * (1 - u);
}
function ride(b, dt, ahead, field) {
  const r = b.ramp;
  const start = b.travel ?? b.z;
  let travel = Math.min(1, start + dt * .96);
  // Arc length orders the train. The chord additionally protects the inside
  // of bends. Only the last ball diameter shares space with the playfield.
  function clear(at) {
    const u = railPosition(r, at);
    const left = railLeft(r, u);
    if (!ahead && left >= diameter) return true;
    const [x, y] = curve(r, u);
    if (ahead && (left - ahead.left < diameter || Math.hypot(x - ahead.x, y - ahead.y) < diameter))
      return false;
    return left >= diameter || !field.some((a) => Math.hypot(x - a.x, y - a.y) < diameter);
  }
  if (!clear(travel)) {
    let lo = start, hi = travel;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (clear(mid)) lo = mid;
      else hi = mid;
    }
    travel = lo;
  }
  b.travel = travel;
  const z = railPosition(r, travel);
  const [x, y] = curve(r, z);
  b.railSpeed = Math.hypot(x - b.x, y - b.y) / dt;
  b.x = x;
  b.y = y;
  b.z = z;
  upperDeck(b);
  if (z < 1) return;
  b.vx = r.exitVX;
  b.vy = r.exitVY;
  b.ramp = b.sensor = null;
  field.push(b);
  cabinetAudio?.play('clunk', data.fx * .44, { x: (x - 250) / 450, rate: 1.38, group: 'exit' + r.side });
  tone(165, .045, 'triangle', .15, 71);
}
function moveRiders(riders, field, dt) {
  riders.sort((a, b) => railLeft(a.ramp, a.z) - railLeft(b.ramp, b.z) || a.id - b.id);
  const leaders = [];
  for (const b of riders) {
    const r = b.ramp;
    ride(b, dt, leaders[r.lane], field);
    leaders[r.lane] = { x: b.x, y: b.y, left: railLeft(r, b.z) };
  }
}
function nudge() {
  if (paused || !playing || nudgeCooldown > 0 || tilted > 0 || balls.some((b) => b.held)) return;
  nudgeCooldown = 0.25;
  heat += 1;
  shake = 0.18;
  noise(0.21, 0.7);
  for (let b of balls) {
    if (b.ramp || b.trap || b.catchTime || b.lift) continue;
    b.vy -= 135;
    b.vx += b.x < 250 ? 90 : -90;
  }
  if (heat > 2.5) {
    tilted = 3;
    if (mode === 5) { p.ballBonus = 0; p.forfeited = true; }
    heat = 0;
    announce('TILT!', 2);
    tone(125, 0.7, 'sawtooth', 0.25, 55);
  } else if (heat > 1.6) announce('VORSICHT!', 0.65);
}
function drain() {
  if (finalWait > 0) {
    extraBalls(3);
    return;
  }
  if (saveBall > 0) {
    balls.push({ id: nextBallId++, x: 509, y: 728, vx: 0, vy: -1570 });
    saveBall = 0;
    announce('KUGELSCHUTZ');
    tone(480, 0.3, 'sine', 0.4, 810);
    return;
  }
  drainWait = 1.5;
  react(3, 'ICH WARTE …');
  if (mode === 5) {
    p.score += p.ballBonus;
    announce(p.forfeited ? 'BONUS VERFALLEN' : 'KUGELBONUS +' + format(p.ballBonus), 1.4);
    p.ballBonus = 0;
  } else announce('KUGEL VERLOREN', 1.25);
  tone(410, 0.7, 'triangle', 0.5, 60);
  if (mode !== 4 && mode !== 2) p.left--;
}
function nextPlayer() {
  clearControls();
  if (players.every((q) => !q.left)) {
    end();
    return;
  }
  if (mode === 3) {
    do {
      turn = (turn + 1) % players.length;
    } while (players[turn].left <= 0);
    p = players[turn];
  }
  if (p.left === 1 && mode !== 2 && mode !== 4)
    cabinetAudio?.play('last', data.fx * .78, { speech: true, wait: .18 });
  chain = combo = bonus = 0;
  for (const w of [...walls, ...bumpers]) {
    w.down = false;
    w.damage = 0;
    w.restoreAt = 0;
  }
  p.cooldown = p.spinUntil = p.freePass = 0;
  serve();
  Showdown.restore();
}
// Each table has its own roaming bonus. Its motion also runs in attract mode.
function special() {
  let v = playing ? gameTime : time;
  if (index === 0) return [250 + Math.sin(v * 1.6) * 129, 430 + Math.cos(v * 2.7) * 83];
  if (index === 1) return [130 + ((v * 73) % 240), 497];
  if (index === 2) return [250 + Math.cos(v * 2.5) * 119, 261 + Math.sin(v * 2.5) * 118];
  if (index === 3) return [340, 445 + Math.sin(v * 1.5) * 34];
  if (index === 4) return [250 + Math.sin(v * 2) * 103, 435 + Math.cos(v * 3.1) * 32];
  if (index === 6) return [250 + Math.cos(v * 1.7) * 122, 449 + Math.sin(v * 2.3) * 28];
  if (index === 7) return [245 + Math.sin(v * 1.9) * 134, 445 + Math.sin(v * 3) * 30];
  return [250, 254];
}
function collectSpecial(b) {
  if (tilted > 0 || p.cooldown > gameTime) return;
  const [x, y] = special();
  if (Math.hypot(x - b.x, y - b.y) > 20) return;
  p.cooldown = gameTime + 6;
  if (index === 6) {
    b.catchTime = 0.95;
    b.fromX = b.x;
    b.fromY = b.y;
    b.vx = b.vy = 0;
    score(2900, x, y, t.b);
    bonus = 8;
    react(1, 'HEISS & KNUSPRIG!');
  }
  if (index === 7) {
    p.freePass = gameTime + 18;
    score(2400, x, y, t.a);
    react(2, 'FREIE FAHRT!');
    task(1);
  }
  if (index === 0) {
    b.catchTime = 0.95;
    b.fromX = b.x;
    b.fromY = b.y;
    b.vx = b.vy = 0;
    score(1250, x, y, '#ff4535');
    meow();
    react(0, 'LASER GEFANGEN!');
  }
  if (index === 1) {
    score(850, x, y, t.b);
    task(1);
    react(1, 'EXTRA KÄSE!');
  }
  if (index === 2) {
    rollSlots();
  }
  if (index === 3) {
    b.lift = 1.12;
    b.entryY = b.y;
    b.x = 340;
    b.vx = b.vy = 0;
    score(2300, x, y, t.b);
    react(3, 'NÄCHSTER HALT · CHEFETAGE');
    relay();
  }
  if (index === 4) {
    b.trap = 0.69;
    b.hidden = true;
    b.exit = b.x > 250 ? 92 : 408;
    score(1600, x, y, t.a);
    react(0, 'SPUK IM KELLER!');
    meow(0.58);
  }
  if (index === 5) {
    if (!warp(b)) {
      p.cooldown = 0;
      return;
    }
    react(0, 'LICHTGESCHWINDIGKEIT!');
    meow(1.5);
  }
  tone(480, 0.22, 'triangle', 0.4, 980);
}
function rollSlots() {
  if (p.spinUntil > gameTime) return;
  p.spins++;
  p.reel = Array.from({ length: 3 }, () => [3, 5, 7][Math.floor(Math.random() * 3)]);
  if (p.spins % 4 === 0) p.reel.fill(7);
  p.spinUntil = gameTime + 1.32;
  tone(360, 0.45, 'triangle', 0.4, 1400);
}
function warp(b) {
  const mirror = b.x > 250,
    x = (n) => (mirror ? 500 - n : n);
  const path = [
    [b.x, b.y],
    [x(87), 365],
    [x(55), 72],
    [250, 55],
    [x(432), 43],
    [x(476), 175],
    [x(394), 412],
  ];
  if (lock(b, makeRamp(Number(mirror), path, true))) return true;
  b.warpBlocked = true;
  b.vy = Math.abs(b.vy) * .58;
  return false;
}
function mechanisms(b, dt) {
  if (b.warpBlocked && Math.hypot(b.x - 250, b.y - 560) >= 30 &&
      Math.hypot(b.x - 250, b.y - 254) >= 20) b.warpBlocked = false;
  if (b.lift > 0) {
    b.lift = Math.max(0, b.lift - dt);
    b.y = 87 + (b.entryY - 87) * (b.lift / 1.12);
    if (!b.lift) {
      b.vx = -370;
      b.vy = 80;
      bonus = 10;
      task(3);
      relay();
      jingle();
    }
    return true;
  }
  if (b.trap > 0) {
    b.trap = Math.max(0, b.trap - dt);
    if (!b.trap) {
      b.x = b.exit;
      b.y = 165;
      b.vy = 150;
      b.vx = b.x < 250 ? 290 : -290;
      b.hidden = false;
      task(1);
      relay();
    }
    return true;
  }
  if (index === 5 && !(p.cooldown > gameTime) && tilted <= 0 && !p.boss) {
    const dx = 250 - b.x,
      dy = 254 - b.y,
      d = Math.hypot(dx, dy);
    if (d < 108) {
      const f = dt * (108 - d) * 0.16;
      b.vx += dx * f;
      b.vy += dy * f;
    }
  }
  const [sx, sy] = kits[index].spinner;
  if (Math.abs(b.x - sx) < 30 && Math.abs(b.y - sy) < 12 && !(b.spinLock > gameTime)) {
    b.spinLock = gameTime + 0.42;
    Showdown.advance(5);
    spin = Math.min(52, spin + 16 + Math.abs(b.vy) / 60);
    score(550, sx, sy, t.a);
    tone(1240, 0.12, 'sine', 0.25, 470);
    if (index === 1) {
      b.vy = -760;
      b.vx = b.x < sx ? -275 : 275;
      noise(0.13, 0.28);
      if (data.detail)
        for (let j = 0; j < 9; j++)
          sparks.push({
            x: sx,
            y: sy,
            vx: (j - 4) * 58,
            vy: -240 + Math.random() * 170,
            life: 0.58,
            color: '#ffd15f',
            fries: true,
          });
    }
  }
  if (!b.warpBlocked && p.freePass > gameTime && Math.hypot(b.x - 250, b.y - 560) < 30 && b.vy < 0 && tilted <= 0) {
    if (warp(b)) p.freePass = 0;
    return true;
  }
  return false;
}
// A laser hit pulls the ball into Ted's mouth before ejecting it toward the bumpers.
function feedTed(b, dt) {
  b.catchTime = Math.max(0, b.catchTime - dt);
  const u = Math.min(1, (0.95 - b.catchTime) / 0.38);
  b.x = b.fromX + (250 - b.fromX) * u;
  b.y = b.fromY + (480 - b.fromY) * u - 36 * Math.sin(Math.PI * u);
  b.hidden = b.catchTime > 0 && u === 1;
  if (!b.catchTime) {
    b.vx = b.fromX < 250 ? 210 : -210;
    b.vy = -875;
    task(0);
    tone(140, 0.16, 'triangle', 0.36, 680);
  }
}
function jaw(b) {
  const open = Math.min(1, (0.95 - b.catchTime) * 5, b.catchTime * 6);
  c.save();
  c.translate(250, 480);
  c.scale(1, Math.max(0.06, open));
  circle(0, 0, 21, '#2c1324', '#080611', 3);
  box(-12, 4, 24, 15, 8, '#ff7e9e');
  for (const x of [-12, 12])
    path(
      [
        [x - 4, -14],
        [x + 4, -14],
        [x, -4],
      ],
      '#fff9df',
    );
  c.restore();
}
// The release arms the ring. Judge the actual press, even between ticks.
function upperDeck(b) {
  if (b.z >= 0.33 && b.z <= 0.68 && !b.awarded && !input.l && !input.r) b.ready = true;
}
function ringOpen(b) {
  return Math.abs(b.z - 0.5) < 0.085;
}
function ringTarget(side) {
  let target;
  for (const b of balls) {
    if (b.ramp?.side !== side || !b.ready || b.awarded || !ringOpen(b)) continue;
    const delta = target && Math.abs(b.z - 0.5) - Math.abs(target.z - 0.5);
    if (!target || delta < 0 || (delta === 0 && b.id < target.id)) target = b;
  }
  return target;
}
function pressRing(key) {
  if (tilted > 0) return;
  const b = ringTarget(key === 'l' ? 1 : 0);
  if (!b) return;
  b.awarded = true;
  score(3500, b.x, b.y, t.b);
  cabinetAudio?.play('bell', data.fx * .54, { x: (b.x - 250) / 450, group: 'ring' });
  react(3, 'BONUS GENEHMIGT!');
  jingle();
}
function surfaceContacts(b, projectOnly = false) {
  for (const w of walls) hit(b, w, 0, projectOnly);
  for (const post of posts) hit(b, post, 0, projectOnly);
  for (const bumper of bumpers) hit(b, bumper, 2, projectOnly);
  for (const f of flippers) hit(b, f, 1, projectOnly);
}
function onField(b) {
  return !b.held && !b.ramp && !b.catchTime && !b.trap && !b.lift;
}
function separate(a, b, pass) {
  let x = a.x - b.x, y = a.y - b.y;
  const distance = Math.hypot(x, y);
  if (distance >= diameter) return false;
  if (distance < 1e-8) {
    x = a.prevX - b.prevX;
    y = a.prevY - b.prevY;
    if (!x && !y) {
      x = b.vx - a.vx;
      y = b.vy - a.vy;
      // An oblique axis also gives the pair room along a narrow channel.
      if (!x && !y) {
        x = a.id < b.id ? -1 : 1;
        y = x * .75;
      }
    }
  }
  const length = Math.hypot(x, y);
  x /= length;
  y /= length;
  const v = (a.vx - b.vx) * x + (a.vy - b.vy) * y;
  if (v < 0) {
    a.vx -= v * x;
    a.vy -= v * y;
    b.vx += v * x;
    b.vy += v * y;
    if (v < -35 && !(a.click > 0 || b.click > 0)) {
      a.click = b.click = .035;
      tone(1700, .048, 'triangle', .13);
    }
  }
  const shift = (diameter - distance + .001) / 2;
  // Opposing rails can cancel a purely normal correction indefinitely.
  // Break that symmetry once, using positions only, along the tangent.
  const pinned = pass === 8 && (Math.abs(x) < 1e-8 || Math.abs(y) < 1e-8);
  const slide = pinned ? Math.min(1, shift) : 0;
  const dx = x * shift - y * slide, dy = y * shift + x * slide;
  a.x += dx;
  a.y += dy;
  b.x -= dx;
  b.y -= dy;
  return true;
}
function solvePairs(active) {
  const field = active.filter(onField);
  if (!field.length) return;
  // The rail constrains the upper ball. At either mouth an oncoming free
  // ball must rebound too, even while the rider has stopped to yield.
  const mouths = [];
  for (const b of active) {
    if (!b.ramp) continue;
    const end = b.ramp.path[b.z < .5 ? 0 : 6];
    if (Math.hypot(b.x - end[0], b.y - end[1]) <= diameter)
      mouths.push({ x: b.x, y: b.y, r: diameter / 2 });
  }
  // Reproject displaced balls without firing kickers, targets or sounds a
  // second time. Normally the first pass finds no penetration at all.
  for (let pass = 0; pass < 80; pass++) {
    let changed = false;
    for (const mouth of mouths) {
      for (const b of field) {
        if (!hit(b, mouth)) continue;
        surfaceContacts(b, true);
        changed = true;
      }
    }
    for (let i = 1; i < field.length; i++) {
      for (let j = 0; j < i; j++) {
        if (!separate(field[i], field[j], pass)) continue;
        surfaceContacts(field[i], true);
        surfaceContacts(field[j], true);
        changed = true;
      }
    }
    if (!changed) break;
  }
}
function step(dt) {
  if (Showdown.tick(dt)) return;
  gameTime += dt;
  for (let key of ['l', 'r']) $(key).classList.toggle('pressed', !!input[key]);
  if (mode === 2 && (remaining -= dt) <= 0) {
    end();
    return;
  }
  if (msgTime > 0 && (msgTime -= dt) <= 0) announce('');
  if (combo > 0 && (combo -= dt) <= 0) chain = 0;
  if (finalWait > 0 && Math.floor(finalWait) !== Math.floor(finalWait - dt)) confetti();
  if (finalWait > 0 && (finalWait -= dt) <= 0) {
    finalWait = 0;
    if (mode === 1) {
      end(true);
      return;
    }
    announce('FINALE GESCHAFFT!');
    jingle();
  }
  for (let w of [...walls, ...bumpers, ...gates]) {
    if (w.lit > 0) w.lit -= dt;
    if (w.down && w.reset && w.reset <= gameTime) {
      w.down = false;
      w.reset = 0;
    }
  }
  rotor += dt * spin;
  spin = Math.max(0, spin - dt * 11);
  if (p.spinUntil && gameTime >= p.spinUntil) {
    p.spinUntil = 0;
    const same = new Set(p.reel).size,
      prize = same === 1 ? 7777 : same === 2 ? 1750 : 400;
    score(prize, 250, 215, t.b);
    react(2, same === 1 ? 'JACKPOT!' : 'NOCH EINE RUNDE!');
    if (same === 1) {
      bonus = 12;
      confetti();
      jingle();
    } else tone(580, 0.35, 'triangle', 0.31, 1240);
  }
  heat = Math.max(0, heat - dt * 0.36);
  shake = Math.max(0, shake - dt);
  saveBall = Math.max(0, saveBall - dt);
  tilted = Math.max(0, tilted - dt);
  bonus = Math.max(0, bonus - dt);
  nudgeCooldown -= dt;
  if (drainWait > 0 && (drainWait -= dt) <= 0) {
    nextPlayer();
    return;
  }
  for (let f of flippers) {
    let old = f.angle,
      active = input[f.side ? 'r' : 'l'] && tilted <= 0;
    // A tap delivered entirely between two animation frames is still
    // registered. Held input extends the stroke to the catching angle.
    f.pulse = Math.max(0, (f.pulse || 0) - dt);
    const up = active || (f.pulse > 0 && tilted <= 0);
    const rate = up ? -17.7 + Math.max(0, -old) * 5 : 11.6;
    f.angle = clamp(old + rate * dt, -0.48, 0.44);
    f.w = (f.angle - old) / dt;
    position(f);
  }
  // A lock or a boss strike can append up to four balls during this tick.
  // Only the original set is integrated. Assign unnumbered balls in spatial
  // order so importing a snapshot in a different order gives the same shot.
  const active = balls.slice();
  if (active.some((b) => b.id == null)) {
    active.sort((a, b) => a.x - b.x || a.y - b.y || a.vx - b.vx || a.vy - b.vy);
    for (const b of active) b.id ??= nextBallId++;
  }
  active.sort((a, b) => a.id - b.id);
  const entries = [], riders = [];
  for (const b of active) {
    b.prevX = b.x;
    b.prevY = b.y;
    if (b.held) {
      if (input.fire) charge = Math.min(1, charge + dt * 1.16);
      b.y = 758 + charge * 46;
      continue;
    }
    if (b.catchTime) {
      feedTed(b, dt);
      continue;
    }
    if (b.ramp) {
      riders.push(b);
      continue;
    }
    if (mechanisms(b, dt)) continue;
    b.click = (b.click || 0) - dt;
    b.vy += 1110 * dt;
    b.vx *= 1 - 0.092 * dt;
    b.vy *= 1 - 0.07 * dt;
    let limit = b.x > 485 || b.y < 155 ? 1880 : 1490,
      speed = Math.hypot(b.vx, b.vy);
    if (speed > limit) {
      b.vx *= limit / speed;
      b.vy *= limit / speed;
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x > 487 && b.y > 731 && b.vy > 0) {
      b.vy = -1620;
      b.vx = 0;
    }
    surfaceContacts(b);
    Showdown.strike(b);
    if (!p.boss && !b.catchTime && !b.warpBlocked) collectSpecial(b);
    if (b.ramp || b.catchTime || b.trap || b.lift) continue;
    rampSensor(b, entries);
    for (let g of gates)
      if (g.lit <= 0 && Math.abs(b.x - g.x) < 23 && Math.abs(b.y - g.y) < 14) {
        score(900, g.x, g.y, t.b);
        g.lit = 0.68;
        Showdown.advance(6);
        tone(840, 0.18);
        task(1);
      }
    if (b.x < 0 || b.y < 0 || b.x > 545) {
      b.x = 250;
      b.y = 45;
      b.vy = 210;
      b.vx = 60;
    }
  }
  if (riders.length) moveRiders(riders, active.filter(onField), dt);
  if (entries.length) resolveEntries(entries);
  if (active.length > 1) solvePairs(active);
  for (const b of active) {
    b.rollX = (b.rollX || 0) + b.x - b.prevX;
    b.rollY = (b.rollY || 0) + b.y - b.prevY;
  }
  balls = balls.filter((b) => b.y < 848);
  if (!balls.length && drainWait <= 0) drain();
}
let c = ctx;
function path(points, fill, stroke, width = 1) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (fill) {
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke();
  }
}
function line(x, y, u, v, color, w = 1) {
  path(
    [
      [x, y],
      [u, v],
    ],
    null,
    color,
    w,
  );
}
function circle(x, y, r, color, outline, w = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  if (color) {
    c.fillStyle = color;
    c.fill();
  }
  if (outline) {
    c.strokeStyle = outline;
    c.lineWidth = w;
    c.stroke();
  }
}
function box(x, y, w, h, r, fill, stroke, l = 1) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = l;
    c.stroke();
  }
}
function label(text, x, y, size, color, stroke = null) {
  c.font = size + 'px pixel';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (stroke) {
    c.lineWidth = size * 0.115;
    c.strokeStyle = stroke;
    c.strokeText(text, x, y);
  }
  c.fillStyle = color;
  c.fillText(text, x, y);
}
function glow(color, blur = 12) {
  if (data.detail) {
    c.shadowBlur = blur;
    c.shadowColor = color;
  }
}
function off() {
  c.shadowBlur = 0;
}
function gradient(x, y, u, v, colors) {
  let g = c.createLinearGradient(x, y, u, v);
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
  return g;
}
function metal(x, y, r) {
  return gradient(x - r, y - r, x + r, y + r, [
    '#283759',
    '#b1d9f6',
    '#fcffff',
    '#6b8ba8',
    '#172339',
    '#a2b7da',
    '#ecfaff',
    '#46526d',
  ]);
}
function screw(x, y, r = 4) {
  circle(x, y, r, metal(x, y, r), '#0c1224', 1);
  line(x - r * 0.55, y + r * 0.45, x + r * 0.55, y - r * 0.45, '#15233a', 1.5);
}
function portrait(i, x, y, h, tilt = 0) {
  let im = cast[i];
  if (!im.naturalWidth) return;
  let width = (h * im.naturalWidth) / im.naturalHeight;
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.drawImage(im, -width * 0.5, -h * 0.5, width, h);
  c.restore();
}
function bulb(x, y, color, on, r = 5) {
  circle(x, y, r + 2, '#050918', '#8facc699');
  if (on) glow(color, 10);
  circle(x, y, r, on ? color : color + '40');
  off();
  if (on) circle(x - r * 0.3, y - r * 0.3, r * 0.4, '#ffffffe0');
}
function rails(w) {
  let { x, y, u, v, r, kind } = w;
  line(x + 2, y + 5, u + 2, v + 5, '#0307139c', r * 2 + 3);
  line(x, y, u, v, '#1a2138', r * 2 + 3);
  line(x, y, u, v, '#8498b2', r * 2);
  line(x - 1, y - 1, u - 1, v - 1, '#ecf9ff', r * 0.7);
  line(x + 1, y + 2, u + 1, v + 2, '#536783', r * 0.5);
  if (kind === 'target') line(x, y, u, v, '#060b1c', 7);
}
// Static cabinet print stays in the cached background. Lamps, scenery
// and moving toys have separate draw passes so the ball stays on top.
function mural() {
  c.save();
  if (index === 6) {
    // Grill bars, flames and the glowing diner skyline.
    for (let i = 0; i < 24; i++) {
      const y = 112 + ((i * 31) % 96),
        x = 15 + i * 21;
      box(x, y, 20, 526 - y, 1, '#130f27a6');
      for (let j = 0; j < 8; j++) if ((j + i) % 3 !== 2) box(x + 6, y + 12 + j * 20, 8, 7, 1, '#ff995833');
    }
    for (let y = 237; y < 673; y += 18) line(45, y, 454, y, '#ffb5692e', 4);
    for (let i = 0; i < 17; i++) {
      const x = 15 + i * 28,
        top = 456 + ((i * 73) % 134);
      path(
        [
          [x, 715],
          [x - 16, top + 78],
          [x + 10, top],
          [x + 12, top + 71],
          [x + 26, top + 52],
          [x + 43, 715],
        ],
        '#f3452638',
        '#ff9b2738',
        2,
      );
    }
  } else if (index === 7) {
    circle(255, 172, 91, '#ff6d873c');
    for (let y = 112; y < 248; y += 13) line(159, y, 352, y, t.ink, 3);
    for (let i = 0; i < 9; i++) {
      const x = 33 + i * 53,
        y = 148 + ((71 * i) % 154);
      path(
        [
          [x - 124, 398],
          [x, y],
          [x + 124, 398],
        ],
        '#171944',
        '#6783f578',
        2,
      );
      path(
        [
          [x - 26, y + 52],
          [x, y],
          [x + 25, y + 50],
          [x + 3, y + 34],
          [x - 9, y + 51],
          [x - 13, y + 37],
        ],
        '#80ecff8a',
      );
    }
    for (const dir of [-1, 1]) {
      const linePts = Array.from({ length: 37 }, (_, i) => [
        250 + Math.sin(i * 0.205) * 102 + dir * (24 + i * 5.3),
        310 + i * 13,
      ]);
      path(linePts, null, t.b + '65', 6);
      for (let j = 1; j < 35; j += 4) line(...linePts[j], ...linePts[j + 2], t.a + 'aa', 7);
    }
    for (let i = 0; i < 13; i++)
      for (let j = 0; j < 3; j++) if ((i + j) % 2) box(i * 40, 680 + j * 14, 40, 14, 0, '#ffeff733');
  } else if (index === 0) {
    for (const x of [63, 436]) {
      for (const y of [192, 359, 558]) {
        c.save();
        c.translate(x, y);
        for (let k = 0; k < 12; k++) {
          c.rotate(TAU / 12);
          box(-7, -52, 14, 27, 2, '#36ffe025');
        }
        circle(0, 0, 39, t.ink, t.a + '33', 4);
        circle(0, 0, 25, null, t.a + '33', 5);
        c.restore();
      }
    }
  } else if (index === 1) {
    for (const x of [79, 421]) {
      for (let j = 0; j < 3; j++) {
        c.save();
        c.translate(x, 150 + 160 * j);
        c.rotate(-0.34);
        for (let k = -2; k <= 2; k++) box(9 * k, -30 + (k % 2) * 4, 7, 50, 1, '#ffc85275');
        path(
          [
            [-26, -6],
            [26, -6],
            [19, 35],
            [-19, 35],
          ],
          '#fa354288',
          '#ffc59199',
          2,
        );
        label('M', 0, 16, 28, '#fff695b0');
        c.restore();
      }
    }
  } else if (index === 2) {
    for (let i = 0; i < 24; i++) {
      c.save();
      c.translate(250, 275);
      c.rotate((i * TAU) / 24);
      path(
        [
          [-14, 120],
          [-23, 169],
          [21, 169],
          [13, 120],
        ],
        i % 2 ? '#ff285d65' : '#0d132b89',
        '#f5cb7866',
        1,
      );
      label(i + 1, 0, 146, 20, '#ffe2a7b0');
      c.restore();
    }
  } else if (index === 3) {
    for (let i = 0; i < 13; i++) {
      let x = 18 + i * 38,
        y = 122 + Math.round(70 * Math.sin(i * 15)) + (i % 3) * 54;
      box(x, y, 35, 720 - y, 1, '#100e18ad', '#fbc85f66', 2);
      line(x + 18, y, x + 18, y - 35, '#d08d5f88', 3);
      for (let j = 0; j < 20; j++)
        for (let k = 0; k < 3; k++)
          if ((i + j * 2 + k * 3) % 7 < 3) box(x + 5 + k * 10, y + 8 + j * 20, 6, 11, 0, '#ffe48b41');
    }
    for (let i = 0; i < 6; i++)
      path(
        [
          [39 + i * 7, 740],
          [39 + i * 7, 270],
          [250, 40 + i * 13],
          [461 - i * 7, 270],
          [461 - i * 7, 740],
        ],
        null,
        '#ffda6860',
        2,
      );
    for (const x of [312, 368]) line(x, 87, x, 486, '#ffe7b27a', 4);
    for (let y = 100; y < 480; y += 16) line(313, y, 367, y, '#fbda8055', 2);
  } else if (index === 4) {
    circle(250, 193, 93, '#9afbdd44', '#aff8c488', 4);
    for (const x of [85, 176, 316, 409]) {
      const y = x % 2 ? 192 : 146;
      box(x - 39, y, 78, 355, 1, '#070d24bd', '#a686fd77', 2);
      path(
        [
          [x - 51, y + 2],
          [x, y - 118],
          [x + 51, y + 2],
        ],
        '#170f2fbb',
        '#b897ff88',
        3,
      );
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 2; i++) {
          box(x - 26 + i * 33, y + 18 + j * 93, 19, 46, 9, '#83fabc66', '#060619', 3);
          line(x - 16 + i * 33, y + 22 + j * 93, x - 16 + i * 33, y + 64 + j * 93, '#070d24', 3);
        }
    }
    for (let i = 0; i < 11; i++) {
      c.save();
      c.translate(39 + i * 43, 533 + (i % 3) * 16);
      c.rotate(Math.sin(i) * 0.21);
      box(-14, 0, 28, 42, 11, '#162636', '#93e9bf66', 2);
      line(0, 7, 0, 30, '#bca3fe99', 3);
      line(-7, 15, 7, 15, '#bca3fe99', 3);
      c.restore();
    }
  } else {
    for (let i = 0; i < 12; i++) {
      c.save();
      c.translate(250, 254);
      c.rotate(-0.33);
      c.beginPath();
      c.ellipse(0, 0, 55 + i * 21, 39 + i * 11, 0, 0, TAU);
      c.strokeStyle = i % 2 ? '#f672fc60' : '#55dcff55';
      c.lineWidth = (i % 3) + 1;
      c.stroke();
      c.restore();
    }
    for (let i = -9; i <= 9; i++) line(250 + i * 6, 485, 250 + i * 132, 850, '#cb6dff55', 2);
    for (let i = 1; i <= 13; i++) line(10, 485 + i * i * 2, 477, 485 + i * i * 2, '#42baff55', 2);
    for (let i = 1; i < 65; i++) {
      let x = 32 + ((i * 317) % 422),
        y = 30 + ((i * 141) % 676);
      line(x - 4, y, x + 4, y, '#acd6ffbb', 2);
      line(x, y - 5, x, y + 5, '#fff9', 2);
    }
  }
  c.restore();
}
function art() {
  background = document.createElement('canvas');
  background.width = 810;
  background.height = 1350;
  c = background.getContext('2d');
  c.scale(1.5, 1.5);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  box(
    2,
    2,
    536,
    896,
    32,
    gradient(0, 0, 535, 898, ['#50617b', '#121931', '#384560', '#161628', '#62677b']),
    '#8894a6',
    2,
  );
  box(
    9,
    9,
    522,
    880,
    24,
    gradient(0, 0, 0, 890, ['#09152a', t.ink, '#0d1328', t.ink, '#0b0c1d']),
    '#05071a',
    3,
  );
  c.save();
  c.beginPath();
  c.roundRect(15, 15, 510, 867, 24);
  c.clip();
  for (let i = 0; i < 48; i++) {
    let a = (i * TAU) / 48;
    path(
      [
        [250, 493],
        [250 + 750 * Math.cos(a), 493 + 750 * Math.sin(a)],
        [250 + 750 * Math.cos(a + 0.048), 493 + 750 * Math.sin(a + 0.048)],
      ],
      i % 2 ? t.a + '11' : t.b + '0c',
    );
  }
  if (index === 1)
    for (let i = 0; i < 22; i++)
      for (let j = 0; j < 32; j++) if ((i + j) % 2) box(i * 25, j * 25, 25, 25, 0, '#fff1');
  if (index === 2)
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 25; j++) label(['♠', '♦', '♥', '♣'][(i + j) % 4], i * 36, j * 36, 20, '#ffffff26');
  mural();
  for (let i = 0; i < 220; i++) {
    let x = 18 + ((i * 13.73) % 470),
      y = 40 + ((i * 199.93) % 690);
    circle(x, y, i % 4 === 0 ? 1.6 : 0.8, '#f9ffff49');
  }
  for (let i = 0; i < 7; i++)
    circle(250, 463, 96 + i * 7, null, i % 2 ? t.a + '33' : t.b + '1e', i % 2 ? 2 : 5);
  for (let [x, y] of [
    [250, 475],
    [250, 232],
  ]) {
    circle(x, y, 112, null, t.a + '48', 3);
    circle(x, y, 106, null, t.a + '48', 1);
  }
  for (let r of ramps) {
    let pts = Array.from({ length: 65 }, (_, j) => curve(r, j / 64));
    path(pts, null, '#04081899', 42);
    path(pts, null, '#a9eff47d', 37);
    path(pts, null, '#0a1d39e0', 32);
    path(pts, null, r.side ? t.b + '55' : t.a + '55', 27);
    c.setLineDash([6, 9]);
    path(pts, null, '#d1fffa60', 21);
    c.setLineDash([]);
    path(pts, null, '#1217338a', 16);
    for (let side of [-1, 1]) {
      let track = pts.map(([x, y], i) => {
        let a = pts[Math.min(i + 1, 64)],
          b = pts[Math.max(0, i - 1)],
          dx = a[0] - b[0],
          dy = a[1] - b[1],
          n = (16 * side) / Math.hypot(dx, dy);
        return [x + dy * n, y - dx * n];
      });
      path(track, null, '#324360', 4);
      path(track, null, '#cffdffb0', 2);
    }
  }
  c.restore();
  for (let side of [0, 1]) {
    let X = (x) => (side ? 500 - x : x);
    path(
      [
        [X(59), 680],
        [X(148), 747],
        [X(148), 762],
        [X(52), 692],
      ],
      '#070918',
      t.a,
      2,
    );
    path(
      [
        [X(18), 687],
        [X(150), 812],
        [X(150), 842],
        [X(18), 842],
      ],
      t.ink,
      '#79859f',
      3,
    );
    for (let k = 0; k < 3; k++)
      path(
        [
          [X(32), 724 + k * 25],
          [X(97 - k * 12), 790 + k * 12],
          [X(32), 762 + k * 25],
        ],
        k === 1 ? t.b : t.a,
      );
    let tri = walls.filter((w) => w.side === side && w.kind === 'sling').map((w) => [w.x, w.y]);
    path(tri, gradient(X(103), 573, X(179), 690, [t.a, t.ink, '#301241', t.b]), '#14213c', 8);
    path(tri, null, t.b, 3);
    for (const [x, y] of tri) circle(x, y, 4, t.a);

    c.save();
    c.translate(X(127), 638);
    c.rotate(side ? -0.5 : 0.5);
    label('!', 0, 0, 39, '#ffdcab', '#4b133d');
    c.restore();
    box(X(109) - 30, 525, 60, 23, 7, '#0a1324', t.b, 1);
    label(side ? 'LOCK' : 'RAMP', X(109), 537, 18, t.b);
  }
  for (let w of walls) rails(w);
  for (let { x, y, r } of posts) {
    circle(x + 2, y + 5, r + 3, '#02061399');
    circle(x, y, r + 2, metal(x, y, r), '#070b21', 2);
    circle(x, y, r - 2, t.a, '#0b2330', 2);
    screw(x, y, r * 0.45);
  }
  for (let gate of gates) circle(gate.x, gate.y, 12, '#080d1c', t.b, 2);
  for (let [x, y] of t.bumps) {
    circle(x + 3, y + 8, 39, '#060717ab');
    circle(x, y, 39, metal(x, y, 37), '#162037', 3);
    circle(x, y, 34, '#152039', '#0e1729', 2);
  }
  for (let r of ramps) {
    path(
      [
        [r.x - 22, r.y + 5],
        [r.x, r.y - 26],
        [r.x + 22, r.y + 5],
      ],
      '#0d1933',
      t.a,
      3,
    );
  }
  box(492, 159, 30, 664, 10, gradient(492, 0, 522, 0, ['#212639', '#020817', '#2b3046']));
  for (let j = 0; j < 18; j++) line(497, 185 + j * 27, 502, 185 + j * 27, t.a, 1);
  c.save();
  c.translate(507, 413);
  c.rotate(-Math.PI / 2);
  label('P U L L   T O   L A U N C H', 0, 0, 18, t.a);
  c.restore();
  box(19, 819, 462, 57, 12, gradient(0, 819, 0, 876, ['#25304d', '#0c1022']), '#090b18', 4);
  box(36, 829, 429, 38, 5, '#08060d', '#594436', 1);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) screw([16, 477, 525][i], [18, 174, 815, 881][j], 4);
  c = ctx;
}
// The signal belongs to the moving ball, not to an independent light clock.
function drawReturnLights(b) {
  if (!data.detail || ![3, 5, 7].includes(index)) return;
  const fixed = reduceMotion.matches;
  for (let i = 0; i < 3; i++) {
    let z;
    if (index === 3) z = (fixed ? 0.72 : b.z) - 0.04 * i;
    if (index === 5) z = 0.56 + 0.048 * i + (fixed ? 0 : b.z * 0.28);
    if (index === 7) z = 0.76 + 0.06 * i + (fixed ? 0 : b.z * 0.1);
    if (z < 0.02 || z >= 0.99 || z < b.z - 0.1) continue;
    const [x, y] = curve(b.ramp, z), [u, v] = curve(b.ramp, z + 0.01);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(v - y, u - x));
    const color = i === 0 ? 'white' : t.b;
    if (index === 3) {
      for (const edge of [-12, 12]) line(-9, edge, 9, edge, color, 4);
    } else if (index === 5) {
      line(-9, 0, 8, 0, color, 5);
    } else {
      path([[-6, -8], [4, 0], [-6, 8]], null, color, 4);
    }
    c.restore();
  }
}
// Left-hand recess (x, y, half-width), mirrored for the right flipper.
// Narrow gaps between the rails leave room for just the arrow.
const deckPositions = [
  [192, 134, 38], [204, 136, 38], [101, 71, 25], [207, 127, 38],
  [143, 119, 23], [73, 109, 25], [187, 133, 38], [79, 91, 25],
];
function deckSignal(side) {
  const rides = balls.filter((b) => b.ramp?.side === side).sort((a, b) => b.z - a.z || a.id - b.id);
  if (!rides.length) return;
  drawReturnLights(rides[0]);
  if (tilted > 0) return;
  return ringTarget(side) || rides.find((b) => !b.awarded && (b.z < 0.5 || ringOpen(b))) ||
    rides.find((b) => b.awarded && b.z < 0.68);
}
function drawDeck(b, other) {
  const side = b.ramp.side;
  const [x, y] = b.ramp.path[3], dir = side ? -1 : 1;
  const release = b.z >= 0.33 && (!b.ready || input[side ? 'l' : 'r']);
  const open = !b.awarded && !release && ringOpen(b);
  const color = open || b.awarded ? 'white' : t.b;
  // On Space Ted the rings coincide. Keep the two halves legible.
  const shared = other && Math.hypot(other.ramp.path[3][0] - x, other.ramp.path[3][1] - y) < 20;
  const start = shared && !side ? Math.PI / 2 : -Math.PI / 2;
  const progress = reduceMotion.matches ? 1 : Math.min(1, b.z / 0.415);
  const radius = 17 + 8 * (1 - progress);
  c.save();
  if (!b.ready) c.setLineDash([5, 5]);
  c.beginPath();
  c.arc(x, y, radius, start, start + (shared ? Math.PI : TAU) * (0.25 + 0.75 * progress));
  c.strokeStyle = '#070e25';
  c.lineWidth = open ? 8 : 5;
  c.stroke();
  c.strokeStyle = color;
  c.lineWidth = open ? 5 : 2;
  c.stroke();
  c.restore();
  const [left, cy, width] = deckPositions[index];
  const cx = side ? left : 500 - left, arrow = cx + (width > 30 ? dir * 12 : 0);
  box(cx - width, cy - 15, width * 2, 30, 10, open ? 'white' : '#090d23', color, open ? 3 : 2);
  if (width > 30) portrait(3, cx - dir * 22, cy, 32);
  if (b.awarded || release) {
    label(b.awarded ? '+3500' : 'LÖSEN', arrow, cy + 1, 18, color);
  } else {
    c.save();
    c.translate(arrow, cy);
    c.scale(dir, 1);
    const ink = open ? '#090d23' : color;
    path([[-15, -4], [2, -4], [2, -10], [17, 0], [2, 10], [2, 4], [-15, 4], [-15, -4]],
      b.ready ? ink : null, ink, 2);
    c.restore();
  }
}
function drawFlipper(f) {
  let { x, y, u, v, r } = f;
  line(x + 3, y + 7, u + 3, v + 7, '#08081798', 2 * r + 5);
  line(x, y, u, v, '#091129', 2 * r + 3);
  line(x, y, u, v, data.flipperColor || (index < 3 ? '#ec3f63' : t.b), 2 * r);
  line(x - 1, y - 2, u - 1, v - 2, gradient(x, y - 8, x, y + 8, ['#ffffff', '#ffebca', '#edcda9']), 2 * r - 6);
  if (f.length) line(x, y, u, v, t.a, 8);
  line(x - 1, y - 5, u - 1, v - 5, '#fff', 4);
  screw(x, y, 6);
}
function ballGlint(b) {
  if (reduceMotion.matches) return [2, 3];
  return [2 + 4 * Math.sin((b.rollX || 0) / 10), 3 + 3 * Math.sin((b.rollY || 0) / 10)];
}
function drawBallShadow(b) {
  const lift = b.ramp ? rampHeight(b.ramp, b.z) / 36 : 0;
  c.save();
  // At a projected crossing keep both incoming tracks visible behind the steel.
  if (b.ramp && data.detail && !reduceMotion.matches && balls.some((q) =>
    q.ramp && q.ramp.side !== b.ramp.side && Math.hypot(q.x - b.x, q.y - b.y) < 56)) {
    const pts = [0.07, 0.05, 0.03, 0].map((dz) => curve(b.ramp, Math.max(0, b.z - dz)));
    const tail = gradient(...pts[0], b.x, b.y, ['#ffffff00', b.ramp.side ? t.b : t.a, '#ffffff']);
    path(pts, null, tail, 5);
  }
  c.globalAlpha = 0.6 - 0.35 * lift;
  c.beginPath();
  c.ellipse(b.x + 3 + 5 * lift, b.y + 5 + 14 * lift, 11 + 3 * lift, 10 + lift, 0, 0, TAU);
  c.fillStyle = '#020518';
  c.fill();
  c.restore();
}
function drawBall(b) {
  let { x, y } = b;
  let g = c.createRadialGradient(x - 4, y - 5, 1, x, y, 11);
  ['#fff', data.ballColor || '#d9f7ff', data.ballColor || '#536e90', '#0b142b', '#d4eeff'].forEach((v, i) =>
    g.addColorStop(i * 0.25, v),
  );
  circle(x, y, 10, g, '#070e25', 2);
  circle(x, y, 9.4, null, '#fff', 0.9);
  circle(x - 3, y - 4, 2.8, '#fff');
  const [dx, dy] = ballGlint(b);
  circle(x + dx, y + dy, 1.45, '#fbffff');
}
function ghost(x, y, size, alpha = 1) {
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.scale(size, size);
  path(
    [
      [-19, -16],
      [-19, -29],
      [-8, -21],
      [7, -21],
      [19, -29],
      [19, 16],
      [10, 11],
      [0, 19],
      [-10, 10],
      [-19, 16],
    ],
    '#c6ffed',
    '#66d5b5',
    2,
  );
  for (const dx of [-9, 9]) circle(dx, -7, 3, '#161031');
  line(-3, 0, 3, 0, '#8c58bb', 2);
  c.restore();
}
function spinner(x, y) {
  c.save();
  c.translate(x, y);
  line(-32, 2, 32, 2, '#010715', 9);
  line(-32, 0, 32, 0, '#f3f8ff', 4);
  for (const dx of [-31, 31]) screw(dx, 0, 5);
  c.scale(1, 0.15 + 0.85 * Math.abs(Math.cos(rotor)));
  box(-24, -12, 48, 24, 3, metal(0, 0, 19), '#030e27', 2);
  box(-21, -9, 42, 18, 2, t.ink, t.a, 1);
  label(spin > 0 ? '× 2' : 'SPIN', 0, 0, 18, t.b);
  c.restore();
}
function toys() {
  if (index === 0 || index === 1) {
    const y = index === 0 ? 155 : 498;
    const x = index === 0 ? 96 : 119;
    const width = 500 - x * 2;
    box(x - 4, y - 12, width + 8, 24, 11, '#101626', '#59617b', 2);
    for (let dx = 0; dx < width - 12; dx += 15)
      line(x + dx + ((time * 73) % 15), y - 7, x + dx + ((time * 73) % 15), y + 7, '#5b7d8d', 6);
    if (index === 0) {
      for (let i = 0; i < 4; i++) {
        const xx = x + ((time * 55 + i * 74) % (width - 18)) + 9;
        box(xx - 8, y - 9, 16, 18, 3, t.b, '#0e1220', 2);
        line(xx - 7, y - 7, xx + 7, y - 7, 'white', 3);
        circle(xx, y + 1, 3, t.ink);
      }
    }
  } else if (index === 2) {
    const reel = playing ? p.reel : [7, 7, 7];
    box(188, 195, 124, 45, 8, '#190d38', t.b, 3);
    for (let i = 0; i < 3; i++) {
      const x = 212 + 38 * i,
        rolling = playing ? p.spinUntil - gameTime > (2 - i) * 0.24 : time % 4 < 1 + i * 0.27;
      box(x - 16, 200, 32, 34, 5, gradient(0, 200, 0, 234, ['#9e79ba', '#fff3df', '#bba7df']));
      label(rolling ? [3, 5, 7][Math.floor(time * 19 + i) % 3] : reel[i], x, 217, 32, '#ac144b');
    }
  } else if (index === 4) {
    for (const x of [92, 408]) {
      circle(x, 165, 24, '#09111e', t.b, 2);
      ghost(x, 165 + Math.sin(time * 3) * 5, 0.78, 0.8);
    }
  }
  if (playing && p.freePass > gameTime) {
    glow(t.b, 12);
    box(204, 545, 92, 29, 8, '#091429', t.a, 3);
    off();
    label('BONUS ↑', 250, 559, 23, t.b);
  }
  for (const ball of balls) {
    if (!ball.ramp?.bonus) continue;
    const route = Array.from({ length: 41 }, (_, i) => curve(ball.ramp, i / 40));
    path(route, null, '#09122086', 27);
    path(route, null, t.a + 'a6', 23);
    path(route, null, '#091220bf', 17);
    c.setLineDash([6, 11]);
    c.lineDashOffset = -time * 112;
    path(route, null, t.b, 3);
    c.setLineDash([]);
    c.lineDashOffset = 0;
  }
  spinner(...kits[index].spinner);
}
function themedTarget(x, y) {
  if (index === 6) {
    glow(t.b, 16);
    path(
      [
        [x - 18, y + 10],
        [x - 12, y - 16],
        [x - 3, y - 5],
        [x + 1, y - 28],
        [x + 18, y + 7],
        [x + 6, y + 18],
        [x - 9, y + 18],
      ],
      '#ff3821',
      t.b,
      2,
    );
    off();
    circle(x, y + 6, 9, t.b);
  }
  if (index === 7) {
    glow(t.a, 13);
    path(
      [
        [x + 6, y - 23],
        [x - 16, y + 3],
        [x - 1, y + 3],
        [x - 6, y + 21],
        [x + 18, y - 7],
        [x + 4, y - 7],
      ],
      t.b,
      'white',
      2,
    );
    off();
  }
  if (index === 3) {
    const lift = balls.find((b) => b.lift > 0);
    if (lift) y = lift.y;
    box(x - 26, y - 26, 52, 52, 6, metal(x, y, 26), '#151726', 3);
    box(x - 22, y - 22, 44, 44, 4, '#17151f', t.a, 3);
    if (!lift) label('↑', x, y - 1, 34, t.b);
    else for (const dx of [-17, 17]) line(x + dx, y - 20, x + dx, y + 20, t.b, 3);
    bulb(x, y - 27, t.b, Math.sin(time * 12) > 0, 4);
  } else if (index === 4) {
    glow(t.b, 14);
    ghost(x, y, 1);
    off();
  } else if (index === 5) {
    c.save();
    c.translate(x, y);
    c.rotate(-time * 0.87);
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.arc(0, 0, 27 + i * 5, i, i + Math.PI * 1.4);
      c.lineWidth = 3;
      c.strokeStyle = i % 2 ? t.a : t.b;
      c.stroke();
    }
    glow(t.b, 13);
    circle(0, 0, 21, '#010210', '#e1c7ff', 3);
    off();
    c.restore();
  }
}
function drawReaction() {
  if (reaction <= 0 || reduceMotion.matches) return;
  const k = Math.sin((Math.PI * reaction) / 1.25);
  c.save();
  c.translate(250, 456);
  c.scale(k * 0.24 + 0.81, k * 0.24 + 0.81);
  if (faceIndex === 0) {
    for (const side of [-1, 1]) {
      const x = side * (68 + 12 * k),
        y = 14 + 14 * Math.sin(time * 15 + side);
      circle(x, y, 17, '#c9cfdb', '#1b2134', 3);
      circle(x, y + 3, 9, '#785069');
      for (let i = -1; i <= 1; i++) circle(x + 9 * i, y - 10 + Math.abs(i) * 3, 3.2, '#845269');
    }
  } else if (faceIndex === 1) {
    c.translate(0, 56 - 20 * k);
    box(-36, -17, 72, 22, 10, '#ffc459', '#662522', 2);
    box(-39, 2, 78, 8, 4, '#90ce43');
    box(-36, 10, 72, 10, 4, '#8c4536');
    box(-36, 20, 72, 10, 5, '#ffa343');
  } else if (faceIndex === 2) {
    for (let i = 0; i < 2; i++) portrait(4 + i, i ? 68 : -68, 4, 84, Math.sin(time * 12) * 0.18);
  } else {
    c.rotate(-0.21);
    box(-71, 20, 142, 32, 4, '#151734', t.b, 3);
    label('GENEHMIGT', 0, 36, 26, t.b);
  }
  c.restore();
}
function draw() {
  if (!background) art();
  c = ctx;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, 810, 1350);
  c.drawImage(background, 0, 0);
  c.scale(1.5, 1.5);
  c.lineJoin = c.lineCap = 'round';
  let wave = Math.sin(time * 3),
    active = playing && balls.length > 1;
  if (!(playing && p.boss)) {
    c.save();
    c.beginPath();
    c.arc(250, 460, 104, 0, TAU);
    c.clip();
    portrait(
      reaction > 0 ? faceIndex : t.host,
      250,
      457 + wave * 3,
      145 + (mood > 0 ? mood * 30 : 0),
      wave * 0.07,
    );
    drawReaction();
    c.restore();
    c.save();
    c.translate(250, 530);
    c.rotate(-0.09);
    label(t.logo, 0, 7, 59, '#000', '#050719');
    label(t.logo, 0, 2, 59, t.b, '#0e1224');
    label(t.logo, 0, -2, 59, '#ffefd3');
    c.restore();
  }
  toys();
  let led = playing
    ? p.tasks.map((n, i) => t.tasks[i].toUpperCase() + ' ' + n + '/' + t.targets[i])[Math.floor(time / 2) % 4]
    : showcase > 12
      ? '★  DEMO  ·  START DRÜCKEN  ★'
      : '★  T E D   P I N B A L L  ★';
  label(
    playing && (tilted > 0 || finalWait > 0) ? (tilted > 0 ? 'TILT!' : t.final) : led,
    250,
    850,
    30,
    '#ffb140',
  );
  for (let i = 0; i < 4; i++) {
    let x = 159 + i * 61,
      y = 598,
      complete = playing && p.tasks[i] === t.targets[i];
    circle(x, y, 26, '#0a1428', complete ? t.b : t.a, 2);
    c.save();
    c.beginPath();
    c.arc(x, y, 24, 0, TAU);
    c.clip();
    portrait(i, x, y + 1, 44, complete ? 0.12 * wave : 0);
    c.restore();
    bulb(x, y + 30, complete ? t.b : t.a, complete || (!playing && Math.floor(time * 3) % 4 === i), 4);
  }
  label('M U L T I B A L L', 250, 658, 19, t.a);
  for (let k = 0; k < 3; k++)
    bulb(217 + 33 * k, 682, t.b, playing ? active || p.locked > k : Math.floor(time * 3) % 4 > k, 9);
  for (let [i, w] of walls.entries())
    if (w.kind === 'target') {
      let on = w.lit > 0 || (!playing && (Math.floor(time * 6) + i) % 4 === 0);
      if (!w.down) line(w.x, w.y, w.u, w.v, on ? '#fff' : t.b, 7);
      else line(w.x, w.y, w.u, w.v, t.a + '73', 3);
      bulb(w.x + (w.side ? -1 : 1) * 13, w.y + 17, t.b, on, 4);
    }
  for (let [i, g] of gates.entries())
    bulb(g.x, g.y, t.b, g.lit > 0 || (!playing && wave * (i ? 1 : -1) > 0), 8);
  for (let [i, [x, y]] of lamps.entries())
    bulb(x, y, i % 2 ? t.a : t.b, active || (i + Math.floor(time * 7)) % 4 < 2, 4);
  for (let [i, b] of bumpers.entries()) {
    if (b.restoreAt > gameTime) {
      circle(b.x, b.y, 38, '#050b19', '#52617c', 3);
      circle(b.x, b.y, 22, null, t.a + '66', 2);
      label(Math.ceil(b.restoreAt - gameTime), b.x, b.y, 32, t.b);
      continue;
    }
    let pulse = b.lit > 0,
      lit = pulse || (!playing && Math.floor(time * 3) % bumpers.length === i);
    let col = lit ? '#fff' : i % 2 ? t.b : t.a,
      r = pulse ? 37 : 31;
    if (lit) glow(col, 18);
    circle(b.x, b.y, r, col);
    off();
    circle(b.x, b.y, r - 4, t.ink);
    circle(b.x, b.y, r - 8, null, col, 2);
    if (index === 0) {
      c.save();
      c.translate(b.x, b.y);
      c.rotate(0.21 * Math.sin(time * 2 + i));
      box(-13, -14, 26, 29, 5, t.b, '#080d20', 2);
      box(-14, -17, 28, 6, 3, '#e2ecfa', '#090e21');
      box(-14, 11, 28, 5, 2, '#e2ecfa', '#090e21');
      circle(2, 0, 6, t.ink);
      path(
        [
          [-3, 0],
          [-9, -5],
          [-9, 5],
        ],
        t.ink,
      );
      circle(4, -1, 1, 'white');
      c.restore();
    } else if (index === 1 || index === 6) {
      let x = b.x,
        y = b.y;
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(time * 2 + i) * 0.15 + (b.lit > 0 ? b.lit * 28 : 0));
      x = y = 0;
      box(x - 19, y - 14, 38, 13, 8, '#ffbf57');
      box(x - 20, y, 40, 7, 3, '#74d866');
      box(x - 19, y + 5, 38, 9, 4, '#e57936');
      box(x - 18, y + 2, 36, 5, 2, '#842f20');
      c.restore();
    } else if (index === 7) label(lit ? '★' : 'CH', b.x, b.y, 29, col);
    else if (index === 2) label(lit ? '★' : '7', b.x, b.y + 2, 39, col);
    else if (index === 3) {
      box(b.x - 15, b.y - 16, 30, 32, 4, '#090915', t.b, 2);
      label('0' + (i + 1), b.x, b.y, 24, t.b);
    } else if (index === 4) ghost(b.x, b.y + 4 * Math.sin(time * 3 + i), 0.78);
    else {
      c.save();
      c.translate(b.x, b.y);
      c.rotate(i + 0.35 * Math.sin(time));
      circle(0, 0, 17, gradient(-16, -13, 16, 11, ['#eafcff', i % 2 ? t.b : t.a, '#0c2050']));
      c.beginPath();
      c.ellipse(0, 0, 25, 7, 0, -0.1, Math.PI + 0.1);
      c.strokeStyle = '#fecc8a';
      c.lineWidth = 3;
      c.stroke();
      c.restore();
    }
  }
  for (let ramp of ramps) {
    let { x, y, side } = ramp;
    label('▲', x, y - 3, 22, wave > 0 ? t.a : '#fff');
    for (let i = 0; i < 3; i++)
      line(
        x - 13,
        y + 8 + 6 * i,
        x + 13,
        y + 8 + 6 * i,
        Math.floor(time * 5) % 3 === 2 - i ? '#fff' : t.a,
        3,
      );
    let s = walls.find((w) => w.kind === 'sling' && w.side === side);
    if (s.lit > 0 || (!playing && Math.sin(time * 2 + (side ? 3 : 0)) > 0.78))
      portrait(side ? 5 : 4, side ? 374 : 126, 622, 94, side ? -0.48 : 0.48);
  }
  if ((!playing || !(p.cooldown > gameTime) || balls.some((b) => b.lift > 0)) && !(playing && p.boss)) {
    let [x, y] = special();
    themedTarget(x, y);
    if (index === 0) {
      glow('#ff2314', 16);
      circle(x, y, 8, '#ff271c');
      circle(x, y, 3, 'white');
      off();
    }
    if (index === 1) {
      box(x - 13, y - 10, 26, 20, 5, '#ffa624', '#ffdf56', 2);
      circle(x + 6, y - 3, 4, '#ca5b11');
      circle(x - 7, y + 4, 3, '#ca5b11');
    }
    if (index === 2) {
      circle(x, y, 13, '#af1138', '#ffefac', 3);
      label('7', x, y, 22, '#fff');
    }
  }
  if (playing) Showdown.draw();
  for (let f of flippers) {
    if (!playing && showcase > 12) {
      const u = (showcase - 12) % 6;
      f.angle = 0.44 - 0.88 * clamp(1 - Math.min(u, 6 - u) * 5, 0, 1);
      position(f);
    }
    drawFlipper(f);
  }
  let startY = 771 + charge * 46;
  for (let i = 0; i < 9; i++)
    line(499, startY + ((827 - startY) * i) / 9, 516, startY + ((827 - startY) * (i + 1)) / 9, '#97aabe', 3);
  box(495, startY - 3, 24, 9, 3, t.b, '#fffeed');
  for (let i = 0; i < 10; i++)
    box(499, 710 - i * 12, 17, 8, 2, charge * 10 > i ? (i > 7 ? '#f55853' : t.a) : '#35354a');
  if (!playing) {
    if (showcase > 12) drawDemo();
    else {
      const resting = { x: 509, y: 758 };
      drawBallShadow(resting);
      drawBall(resting);
    }
  }
  for (const b of balls) if (b.catchTime && !p?.boss) jaw(b);
  for (let a of sparks) {
    c.globalAlpha = Math.min(1, a.life * 5);
    if (a.shard) {
      c.save();
      c.translate(a.x, a.y);
      c.rotate(a.life * 13);
      box(-6, -3, 12, 6, 1, a.color);
      c.restore();
    } else if (a.fries)
      line(a.x, a.y, a.x + Math.sin(a.life * 11) * 16, a.y + Math.cos(a.life * 11) * 16, a.color, 5);
    else circle(a.x, a.y, 2.7, a.color);
  }
  for (let a of scores) {
    c.globalAlpha = Math.min(1, a.life * 4);
    label('+' + a.amount, clamp(a.x, 50, 460), a.y, 25, a.color, '#091126');
  }
  c.globalAlpha = 1;
  // Draw every cue and shadow first so none can cover a second steel ball.
  if (balls.some((b) => b.ramp)) {
    const left = deckSignal(0), right = deckSignal(1);
    if (left) drawDeck(left, right);
    if (right) drawDeck(right, left);
  }
  for (const b of balls) if (!b.hidden) drawBallShadow(b);
  for (const b of balls) if (!b.hidden && !b.ramp) drawBall(b);
  for (const b of balls) if (b.ramp && !b.hidden) drawBall(b);
  window.renderCabinet?.(balls, t, data.cabinet3d, playing, time, finalWait > 0 || active);
}
// Attract mode is a visual preview. It never writes player state or runs
// campaign scoring, and never takes control of the table picker.
function drawDemo() {
  const u = (showcase - 12) % 6;
  const r = ramps[Math.floor((showcase - 12) / 6) % 2];
  const mirror = (x) => (r.side ? 500 - x : x);
  const spots = [
    [0, mirror(200), 737],
    [0.43, r.x, r.y],
    [2.55, ...r.path[6]],
    [3.04, mirror(365), 385],
    [3.65, mirror(331), 241],
    [4.13, mirror(193), 340],
    [4.97, mirror(110), 534],
    [5.53, mirror(106), 686],
    [6, mirror(200), 737],
  ];
  let x, y;
  if (u >= 0.43 && u <= 2.55) [x, y] = curve(r, (u - 0.43) / 2.12);
  else {
    const i = spots.findIndex((q) => q[0] > u);
    const [a, x0, y0] = spots[i - 1],
      [b, x1, y1] = spots[i],
      f = (u - a) / (b - a);
    x = x0 + (x1 - x0) * f;
    y = y0 + (y1 - y0) * f - Math.sin(f * Math.PI) * 24;
  }
  const z = (u - 0.43) / 2.12;
  const demo = { x, y, z, ramp: z >= 0 && z <= 1 ? r : null, rollX: x, rollY: y };
  drawBallShadow(demo);
  drawBall(demo);
}
function wake() {
  if (playing) return;
  showcase = 0;
  for (const f of flippers) {
    f.angle = 0.44;
    position(f);
  }
}
for (const event of ['pointerdown', 'keydown', 'wheel']) addEventListener(event, wake, { passive: true });
const sources = new Map();
function clearControls() {
  input = {};
  sources.clear();
  for (const f of flippers) f.pulse = 0;
  for (const key of ['l', 'r']) $(key).classList.remove('pressed');
}
function control(key, down, source = key) {
  if (!playing || paused) return;
  if (down) sources.set(source, key);
  else sources.delete(source);
  let before = !!input[key],
    after = [...sources.values()].includes(key);
  if (before === after) return;
  input[key] = after;
  if (Showdown.input(key, after)) return;
  if (key === 'fire' && !after) shoot();
  if (key === 'n' && after) nudge();
  if (key === 'l' || key === 'r') {
    cabinetAudio?.play(after ? 'switch' : 'relay', data.fx * (after ? .63 : .38),
      { x: key === 'l' ? -.35 : .35, group: key + (after ? 'on' : 'off'), variant: .1 });
    if (!after) {
      for (const b of balls) if (b.ramp) upperDeck(b);
      relay(0.29);
    }
  }
  if ((key === 'l' || key === 'r') && after) {
    pressRing(key);
    for (const f of flippers) if (f.side === (key === 'r' ? 1 : 0)) f.pulse = 0.042;
    relay(0.92);
    noise(0.04, 0.38);
    tone(195, 0.105, 'triangle', 0.57, 61);
  }
}
const bindings = { ArrowLeft: 'l', ArrowRight: 'r', KeyA: 'l', KeyD: 'r', ArrowUp: 'n', Space: 'fire' };
addEventListener('keydown', (e) => {
  if (e.repeat || $('modal').open) return;
  if (e.code === 'Escape' && playing) {
    e.preventDefault();
    pause();
    return;
  }
  if (playing && bindings[e.code]) {
    e.preventDefault();
    control(bindings[e.code], true, e.code);
  }
});
addEventListener('keyup', (e) => {
  if (bindings[e.code]) control(bindings[e.code], false, e.code);
});
for (let el of [board, $('l'), $('r'), $('fire'), $('n')]) {
  el.onpointerdown = (e) => {
    if (!playing || paused) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    let bounds = el.getBoundingClientRect(),
      x = (e.clientX - bounds.left) / bounds.width;
    let key = el === board ? (balls.some((b) => b.held) ? 'fire' : x < 0.5 ? 'l' : 'r') : el.id;
    control(key, true, e.pointerId);
  };
  el.onlostpointercapture = (e) => {
    let key = sources.get(e.pointerId);
    if (key) control(key, false, e.pointerId);
  };
}
let padPause = false;
// Keep physical edges separate from game state. A held shoulder button
// must not become a new press when a dialog or LED round ends.
const padHeld = new Set();
function padButton(key, down) {
  if (padHeld.has(key) === !!down) return;
  if (down) padHeld.add(key);
  else padHeld.delete(key);
  control(key, down, 'g' + key);
}
function gamepad() {
  if ($('arcadeHall')?.open) return;
  let pad;
  try {
    pad = navigator.getGamepads?.()[0];
  } catch {
    return;
  }
  const down = (i) => !!pad?.buttons[i]?.pressed;
  if (down(9) && !padPause) {
    if (playing && !paused) pause();
    else if ($('modal').open) $('content').querySelector('button')?.click();
    else $('start').click();
  }
  padPause = down(9);
  padButton('l', down(4) || down(6));
  padButton('r', down(5) || down(7));
  padButton('fire', down(0));
  padButton('n', down(3));
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing && !paused) pause();
});
window.addEventListener('blur', () => {
  if (playing && !paused) pause();
});
let last = performance.now(),
  acc = 0,
  hud = 0;
function frame(now) {
  let dt = clamp((now - last) / 1000, 0, 0.06);
  last = now;
  gamepad();
  if (paused || $('arcadeHall')?.open) {
    sources.clear();
    requestAnimationFrame(frame);
    return;
  }
  time += dt;
  mood -= dt;
  reaction = Math.max(0, reaction - dt);
  if (!playing && !reduceMotion.matches) {
    showcase += dt;
    rotor += dt * 2.6;
  }
  if (playing) {
    music(dt);
    acc += dt * Showdown.rate(dt);
    while (acc >= 1 / 240 && !paused) {
      step(1 / 240);
      acc -= 1 / 240;
    }
    rollSound();
    if (hud <= 0) {
      updateHUD();
      hud = 0.08;
    } else hud -= dt;
    for (let a of sparks) {
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.vy += 350 * dt;
      a.life -= dt;
    }
    for (let a of scores) {
      a.y -= dt * 82;
      a.life -= dt;
    }
    sparks = sparks.filter((a) => a.life > 0);
    scores = scores.filter((a) => a.life > 0);
    $('machine').style.translate = shake > 0 ? shake * 24 * Math.sin(time * 110) + 'px 0' : '';
  }
  draw();
  requestAnimationFrame(frame);
}
document.fonts.ready.then(() => (background = null));
preferences();
select(0);
requestAnimationFrame(frame);

// Reuse one noise buffer and at most five independently panned voices.
const rolling = [];
let rollBuffer;
function rollVoice() {
  if (!rollBuffer) {
    rollBuffer = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const samples = rollBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++)
      samples[i] = (Math.random() * 2 - 1) * (0.72 + 0.28 * Math.sin((2 * Math.PI * 29 * i) / ac.sampleRate));
  }
  const source = ac.createBufferSource(), filter = ac.createBiquadFilter(),
    gain = ac.createGain(), pan = ac.createStereoPanner?.() || ac.createGain();
  source.buffer = rollBuffer;
  source.loop = true;
  filter.type = 'bandpass';
  filter.Q.value = 1.9;
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(pan).connect(cabinetMix);
  source.start(0, rolling.length * .17);
  return { source, filter, gain, pan };
}
function rollSound() {
  if (!ac) return;
  const now = ac.currentTime;
  const audible = playing && !paused && !document.hidden && !Showdown.busy() && data.fx;
  const speeds = audible ? balls.map((b) => {
    if (b.hidden || b.held || b.catchTime || b.lift || b.trap) return 0;
    return Math.min(1, (b.ramp ? b.railSpeed || 0 : Math.hypot(b.vx, b.vy)) / 1300);
  }) : [];
  const level = data.fx * .25 / Math.max(1, speeds.reduce((sum, v) => sum + v, 0));
  while (rolling.length < speeds.length) rolling.push(rollVoice());
  rolling.forEach(({ source, filter, gain, pan }, i) => {
    const b = balls[i], speed = speeds[i] || 0;
    gain.gain.setTargetAtTime(speed * level, now, .025);
    if (!speed) return;
    pan.pan?.setTargetAtTime(clamp((b.x - 250) / 280, -.85, .85), now, .03);
    source.playbackRate.setTargetAtTime(.55 + speed, now, .04);
    filter.frequency.setTargetAtTime((b.ramp ? 680 : 115) + speed * 270, now, .04);
  });
}

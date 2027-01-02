'use strict';
const $ = (id) => document.getElementById(id),
  clamp = (n, min, max) => Math.min(max, Math.max(min, n)),
  mix = (a, b, t) => a + (b - a) * t;
// Name, briefing, rival, metres, sky stops, skyline and soundtrack tempo.
const tracks = [
  [
    'Zürich · Feierabendhölle',
    'Martin hat dich am Bellevue geschnitten. Zwischen Tramgeleisen und Grossmünster holst du ihn wieder ein!',
    'martin',
    1600,
    '#532790',
    '#ff797e',
    '#ffdf8a',
    '#803c78',
    126,
  ],
  [
    'Bern · Bundeshaus-Blitz',
    'Martin hat eine Bundeshaus-Lieferung. Lass dich vor der Zytglogge nicht von seiner Burgerspur überraschen!',
    'martin',
    2100,
    '#2952b8',
    '#fa705e',
    '#ffda8c',
    '#96345b',
    132,
  ],
  [
    'Gotthard · Vollgas',
    'Ted wartet an der Verzweigung. Links über den Pass oder rechts durch den Tunnel? Die Pfote zeigt nach oben!',
    'ted',
    2600,
    '#1655ad',
    '#8be4fa',
    '#fffbd4',
    '#456ea2',
    140,
  ],
  [
    'Luzern · Seebrücke',
    'Lara hat Vortritt gebucht. Überhole sie am Vierwaldstättersee, bevor sie an der Kapellbrücke abbiegt.',
    'lara',
    2900,
    '#29367d',
    '#bc73e7',
    '#ffba97',
    '#5f438c',
    136,
  ],
  [
    'Emmental · Kuh-Chaos',
    'Ted hat die Kühe entdeckt. Pass auf die Traktoren auf und wink dem Kater mit dem Daumen zu!',
    'ted',
    3300,
    '#305aa0',
    '#68cbcd',
    '#ffe685',
    '#367073',
    148,
  ],
  [
    'Tessin · Turbo Ticino',
    'Am Lago Maggiore jagt Martin der nächsten Gelateria nach. Nutze die Tunnel für deinen Endspurt!',
    'martin',
    3750,
    '#41359d',
    '#f9658e',
    '#ffa868',
    '#802876',
    152,
  ],
  [
    'Basel · Neon Nights',
    'Bei Regen am Rhein zieht Lara ihr Chefprivileg. Halt dich in ihrem Windschatten und kontere mit Turbo!',
    'lara',
    4050,
    '#08082b',
    '#44208f',
    '#fd4998',
    '#24154f',
    157,
  ],
  [
    'Swiss Grand Finale',
    'Alle drei wollen den letzten Parkplatz. Ein Hoch auf Ted und Vollgas durch die Schweiz!',
    'lara',
    4750,
    '#260d58',
    '#ec4976',
    '#ffce6f',
    '#60286d',
    164,
  ],
];
const finalStage = tracks.length - 1,
  allMedals = (1 << tracks.length) - 1;
const modesList = {
  career: 'Karriere',
  quick: 'Schnellrennen',
  endless: 'Endlos-Wahnsinn',
  time: 'Zeitrennen',
  boss: 'Bossrennen',
  chase: 'Burger-Verfolgung',
};
const bikes = [
  ['Dianas Dienstmofa', 0, 150, 1.1],
  ['Pink Panther', 350, 195, 1.22],
  ['Radau 600', 780, 230, 1.12],
  ['Mittelfinger 900 RR', 1250, 270, 1.04],
  ['Diana Unleashed', 1900, 310, 1.16],
];
const paints = ['#ff2489', '#08decb', '#ff9028', '#b776fe', '#fbeb51', '#ecf7ff', '#84fa16', '#e53344'];
const names = { martin: 'Martin', lara: 'Lara', ted: 'Ted' },
  rivals = Object.keys(names);
const defaults = {
  level: 0,
  medals: 0,
  bike: 0,
  bikes: [0],
  paint: 0,
  coins: 0,
  music: 0.35,
  fx: 0.65,
  haptics: false,
  motor: 0.25,
  high: true,
  use3D: false,
  records: {},
  ghost: {},
  distance: 0,
  played: 0,
  wins: 0,
  gestures: 0,
  fury: 0,
  longest: 0,
  manual: false,
  manualTour: { records: {}, ghost: {}, longest: 0 },
  grades: [0, 0, 0, 0],
  horn: 0,
  helmet: 0,
  help: true,
  plate: 'ZH 1',
  neon: 1,
  rims: 0,
  exhaust: 0,
  bestCombo: 0,
  likes: 0,
  radio: 0,
  greetings: 0,
  jumps: 0,
  shortcuts: 0,
  chases: 0,
  photoWins: 0,
  difficulty: 1,
};
const raceContacts = new Map();
const saveKey = 'diana.rage.v2';
let save = { ...defaults },
  volatile = false;
// V1's sixth bike becomes the fifth; its Executive is exchanged for a 900 RR.
// Preserve legacy time-trial records as an archive since course lengths changed.
function migrate(v1) {
  const map = [0, 1, 2, 3, 3, 4];
  const oldBikes = v1.bikes || [0];
  const refund = oldBikes.includes(4) ? (oldBikes.includes(3) ? 1450 : 200) : 0;
  const medals = v1.medals || 0;
  return {
    ...v1,
    coins: (v1.coins || 0) + refund,
    bikes: [...new Set(oldBikes.map((i) => map[i]))],
    bike: map[v1.bike] || 0,
    level: medals === 63 ? 6 : v1.level || 0,
    legacyRecords: v1.records || {},
    records: {},
    ghost: {},
    grades: [...(v1.grades || [0, 0, 0]).slice(0, 3), 0],
  };
}
try {
  const current = localStorage.getItem(saveKey);
  const old = localStorage.getItem('diana.rage.v1');
  if (current) {
    Object.assign(save, JSON.parse(current));
    // Unversioned v2 ghosts use the original sinusoidal tour. Keep their
    // records and inputs intact, separate from the faster/slower new routes.
    if (!save.roadVersion && (Object.keys(save.records).length || Object.keys(save.ghost).length)) {
      save.classicTour = { records:save.records, ghost:save.ghost };
      save.records = {};
      save.ghost = {};
    }
  }
  else if (old) {
    Object.assign(save, migrate(JSON.parse(old)));
    persist();
  }
} catch {
  volatile = true;
}
save.roadVersion = 2;
function persist() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(save));
    volatile = false;
  } catch {
    volatile = true;
  }
}
const displayTime = (v) => {
  const hundredths = Math.round(v * 100);
  return (
    Math.floor(hundredths / 6000) +
    ':' +
    String(Math.floor(hundredths / 100) % 60).padStart(2, '0') +
    '.' +
    String(hundredths % 100).padStart(2, '0')
  );
};
let roadAudio, announcedRace;
const activeHorns = new Map();
function silenceHorns() {
  for (const out of activeHorns.values()) out.gain.setTargetAtTime(0, audio.currentTime, .008);
  activeHorns.clear();
}
const stationCalls = ['zurich','bern','gotthard','lucerne','emmental','ticino','basel','race'];
let state = 'home',
  g = null,
  back = null,
  keys = {},
  pad = {},
  enemy = 0;
const button = (title, action, cls = '') =>
  '<button class="' + cls + '" onclick="' + action + '">' + title + '</button>';
function dialog(title, body, exit = home) {
  back = exit;
  $('sheet').dataset.view = '';
  $('modal').hidden = false;
  $('sheet').innerHTML = '<h1>' + title + '</h1>' + body + (exit ? button('← Zurück', 'back()') : '');
  $('sheet').scrollTop = 0;
}
// Keep the background menu and riding controls out of the tab order during a dialog.
const overlay = $('modal');
const syncFocus = () => {
  $('race').inert = $('home').inert = !overlay.hidden;
  if (!overlay.hidden && !overlay.contains(document.activeElement)) {
    $('sheet').tabIndex = -1;
    $('sheet').focus({ preventScroll: true });
  }
};
new MutationObserver(syncFocus).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
function home() {
  silenceHorns();
  clearTouchControls();
  roadAudio?.stop();
  if (g?.mode === 'duel') window.endDuel?.();
  state = 'home';
  g = null;
  keys = {};
  back = null;
  $('modal').hidden = $('race').hidden = true;
  $('home').hidden = false;
  $('career').innerText =
    save.medals === allMedals
      ? 'Karriere · alle Rennen'
      : save.level
        ? 'Weiter · Rennen ' + (save.level + 1)
        : 'Karriere starten';
}
function modes() {
  dialog(
    'Rennen wählen',
    Object.entries(modesList)
      .slice(1)
      .map(([k, label]) => button(label, "choose('" + k + "')"))
      .join('') +
      (typeof window.duelMenu === 'function' ? button('Splitscreen · 2 Spieler', 'window.duelMenu()') : '') +
      button('Karriere · Etappen', "choose('career')"),
  );
}
const places = [
  [236, 55],
  [142, 118],
  [229, 154],
  [215, 96],
  [179, 111],
  [245, 222],
  [169, 39],
  [327, 137],
];
function locked(mode, i) {
  return mode === 'career' && i > save.level;
}
function mapGraphic(mode) {
  const itinerary = places.map(([x, y]) => x + ',' + y).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 275" role="group" aria-label="Streckenkarte der Schweiz" style="display:block;width:100%">
 <defs><pattern id="mesh" patternUnits="userSpaceOnUse" width="19" height="19"><path d="M0 19V0H19" fill="none" stroke="#60fff7" stroke-opacity=".19"/></pattern></defs>
 <path d="M16 204 33 179 34 157 58 131 68 133 59 116 85 91 109 77 120 55 137 52 134 37 155 39 168 29 189 42 198 37 210 48 226 26 221 17 248 15 245 29 280 27 302 46 314 45 324 67 314 93 329 99 337 111 349 109 365 123 393 108 400 129 389 141 395 156 375 167 373 185 389 195 381 206 361 193 350 177 335 185 327 177 319 188 305 176 306 158 285 165 278 182 267 177 265 205 256 215 262 237 251 252 235 235 228 210 213 209 199 186 188 190 178 176 171 190 158 196 158 216 140 218 130 234 116 224 98 228 80 206 85 181 73 169 46 179 31 203Z" fill="#13214b" stroke="#45fff8" stroke-width="2"/>
 <rect width="420" height="275" fill="url(#mesh)"/>
 <path d="M38 176Q63 157 84 175L68 181 59 175Z M224 90l20 6-4 11-13-6-18 3 7-9z M237 57l19 14-11 0z M275 34l37 16-10-13z" fill="#64b7fc"/>
 <polyline points="${itinerary}" fill="none" stroke="#ff5eae" stroke-width="3" stroke-dasharray="6 5"/>
 ${places
   .map(([x, y], i) => {
     const off = locked(mode, i),
       won = save.medals & (1 << i);
     return `<g transform="translate(${x},${y})" ${off ? 'aria-hidden="true"' : `role="button" tabindex="0" aria-label="${tracks[i][0]}" style="cursor:pointer" onclick="brief('${mode}',${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.dispatchEvent(new Event('click'))}"`}>
 <circle r="15" stroke="#180d32" stroke-width="3" fill="${off ? '#7b7791' : won ? '#ffe249' : save.level === i ? '#ff69b8' : '#67fcec'}"/>
 <text y="6" text-anchor="middle" fill="#101533" font-family="monospace" font-weight="bold" font-size="18">${i + 1}</text></g>`;
   })
   .join('')}
 </svg>`;
}
// Time trials, endless records and local duels retain identical rules on every setting.
const assistedModes = ['career', 'quick', 'boss', 'chase'];
const levels = ['Locker', 'Normal', 'Profi'];
if (![0, 1, 2].includes(save.difficulty)) save.difficulty = 1;
function difficultyControl() {
  return (
    '<label class="paceChoice">Schwierigkeit<select aria-label="Schwierigkeit" onchange="save.difficulty=Number(this.value);persist()">' +
    levels
      .map(
        (name, i) =>
          '<option value="' + i + '" ' + (save.difficulty === i ? 'selected' : '') + '>' + name + '</option>',
      )
      .join('') +
    '</select></label>'
  );
}
function choose(mode) {
  const head =
    mode === 'boss' || mode === 'quick'
      ? '<div class="row">Rivale' +
        button('‹', 'cycleEnemy(-1)') +
        '<b id="enemy">' +
        names[rivals[enemy]] +
        '</b>' +
        button('›', 'cycleEnemy(1)') +
        '</div>'
      : '';
  const routes = tracks
    .map(([title], i) => {
      const label = ((save.medals >> i) & 1 ? '★ ' : '') + '0' + (i + 1) + ' · ' + title;
      return locked(mode, i)
        ? '<button disabled>🔒 ' + label + '</button>'
        : button(
            label,
            "brief('" + mode + "'," + i + ')',
            mode === 'career' && save.level === i ? 'primary' : '',
          );
    })
    .join('');
  dialog(
    modesList[mode],
    (assistedModes.includes(mode) ? difficultyControl() : '') +
      head +
      '<div class="tourMap"><div class="mapPane">' +
      mapGraphic(mode) +
      '</div><div class="routeList">' +
      routes +
      '</div></div>',
    modes,
  );
  $('sheet').dataset.view = 'map';
}
function raceRoster(mode, i) {
  if (mode === 'endless' || mode === 'time' || mode === 'duel') return [];
  if (mode === 'chase') return ['martin'];
  return mode === 'career' ? (i === finalStage ? rivals : [tracks[i][2]]) : [rivals[enemy]];
}
function cycleEnemy(n) {
  enemy = (enemy + n + 3) % 3;
  $('enemy').innerText = names[rivals[enemy]];
}
let careerBounceAt = -Infinity;
function openCareer() {
  choose('career');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    careerBounceAt = performance.now();
    // The menu already owns focus. Let the suspension move before the map covers it.
    $('modal').animate?.([{ opacity: 0 }, { opacity: 0.12, offset: 0.4 }, { opacity: 1 }], 280);
  }
  if (save.fx > 0) {
    initAudio();
    tone(73, 0.28, 0.15, 'triangle', 0, 173);
    tone(151, 0.32, 0.052, 'sawtooth', 0.026, 326);
    tone(166, 0.29, 0.105, 'triangle', 0.22, 65);
  }
}
function brief(mode, index) {
  if (mode === 'career' && $('modal').hidden) return openCareer();
  if (locked(mode, index)) return choose(mode);
  const friendly = raceRoster(mode, index).includes('ted');
  const [title, story, face, len] = tracks[index];
  const text = {
    career: 'Gewinne die Etappe, um die nächste freizuschalten.',
    quick: 'Schlag deinen Rivalen im Verkehr.',
    time: 'Fahr gegen deine persönliche Bestzeit. Dein Geist fährt ab der zweiten Runde mit.',
    endless: 'Drei Zusammenstösse und die Fahrt ist vorbei. Wie weit kommst du?',
    boss: 'Ein Duell mit besonders hartnäckigem Gegner.',
    chase:
      'Martin hat den Burger eingepackt. Er startet 65 Meter hinter dir. Erreicht sein Burger GT dich, ist die Flucht vorbei.',
  }[mode];
  const who =
    mode === 'chase' ? 'martin' : mode === 'career' ? (index === finalStage ? 'ted' : face) : rivals[enemy];
  dialog(
    title,
    '<small>' +
      modesList[mode].toUpperCase() +
      '  /  ' +
      (mode === 'endless' ? '∞' : len + ' m') +
      ' · ' +
      districts[index].name +
      ' · ' +
      weatherNames[districts[index].weather[0]] +
      '</small>' +
      (movieModes.includes(mode)
        ? '<p>' + (mode === 'career' ? story : text) + '</p>' + conversation(who, index, 'intro', mode)
        : '<div class="row"><img class="portrait" alt="" src="../assets/cast/' +
          (mode === 'quick' ? who : 'diana') +
          '.webp"><p>' +
          text +
          '</p></div>') +
      '<p class="pink">' +
      bikes[save.bike][0] +
      ' · ' +
      maxSpeed() +
      ' km/h' +
      (assistedModes.includes(mode) ? ' · ' + levels[save.difficulty] : '') +
      '</p>' +
      (index === 2 ? '<p>Bei 680 m wählst du mit der Fahrspur. Links warten Passkurven und zwei Turbofelder, rechts der ebene Tunnel mit Baustelle. Bei 1740 m treffen sich beide Wege.</p>' : '') +
      (friendly
        ? '<p class="pink">👍 Ted fährt mit! Beide Hände zeigen nur Daumen hoch. Applaus füllt den Turbo.</p>'
        : '') +
      '<p>' + (save.manual ? 'G halten · Gas' : 'Automatisch Gas') + ' · ← → lenken · ↓ bremsen · Q/E ' +
      (friendly ? 'loben' : 'gestikulieren') +
      ' · Leertaste für Turbo</p>' +
      button('Losfahren  ▶', "start('" + mode + "'," + index + ')', 'primary') +
      button('Steuerung', 'how()'),
    () => choose(mode),
  );
}
const stations = ['Neonpass FM', 'Gotthard Rock', 'Radio Chuchichäschtli', 'Aus'];
function nextStation() {
  save.radio = (save.radio + 1) % stations.length;
  if (save.radio === 3) roadAudio?.stop();
  persist();
  beat = 0;
  nextBeat = 0;
  if (state === 'play') notice('RADIO · ' + stations[save.radio], 1.25);
  else if (state === 'paused' && $('sheet').querySelector('h1')?.textContent === 'Boxenstopp') pauseMenu();
  else options();
}
function radioButton() {
  return button('Radio · ' + stations[save.radio], 'nextStation()');
}
function resumeDialog() {
  if (state === 'paused') pauseMenu();
  else home();
}
function cycleGraphics() {
  const next = !save.high ? 'retro' : save.use3D ? 'eco' : '3d';
  save.high = next !== 'eco';
  save.use3D = next === '3d';
  persist();
  resize();
  options();
}
function options() {
  dialog(
    'Optionen',
    ['music', 'motor', 'fx']
      .map(
        (k, i) =>
          '<div class="row"><label for="' +
          k +
          '">' +
          ['Musik', 'Motor', 'Effekte'][i] +
          '</label><input id="' +
          k +
          '" type="range" min="0" max="100" value="' +
          save[k] * 100 +
          '" oninput="save.' +
          k +
          '=this.value/100;persist()"></div>',
      )
      .join('') +
      radioButton() +
      difficultyControl() +
      '<small>Ab dem nächsten Rennen. Locker bietet mehr Platz und schnellere Erholung. Profi nutzt das ursprüngliche Tempo der Rivalen.</small>' +
      button(
        'Grafik · ' + (!save.high ? 'Retro · Sparmodus' : save.use3D ? '3D' : 'Retro Arcade'),
        'cycleGraphics()',
      ) +
      button('Gas · ' + (save.manual ? 'Manuell (G / RT)' : 'Automatisch'),
        'save.manual=!save.manual;persist();options()') +
      '<small>Gilt ab dem nächsten Einzelrennen. Duell und Klassik bleiben automatisch.</small>' +
      button('Tipps · ' + (save.help ? 'An' : 'Aus'), 'save.help=!save.help;persist();options()') +
      (document.fullscreenEnabled ? button('Vollbild umschalten', 'screenToggle()') : '') +
      (navigator.vibrate ? button('Vibration · ' + (save.haptics ? 'An' : 'Aus'),
        'save.haptics=!save.haptics;persist();options()') : '') +
      button('Steuerung', 'how()') +
      '<p><small>' +
      (volatile ? 'Speicherung nicht verfügbar' : 'Spielstand lokal auf diesem Gerät') +
      '</small></p>',
    resumeDialog,
  );
}
function screenToggle() {
  (document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
  ).catch(() => {});
}
function how() {
  const old = $('sheet').innerHTML,
    oldback = back,
    opened = !$('modal').hidden;
  dialog(
    'So spielst du',
    '<p>Dein Motorrad beschleunigt automatisch. Im manuellen Modus G, RT oder Gas gedrückt halten. Fahre knapp an Autos vorbei oder bleib in ihrem Windschatten, um Wut zu sammeln.</p><h2>Tastatur · Gamepad</h2><p>← → oder A/D · linker Stick zum Lenken<br>↓ oder S · B zum Bremsen<br>Q / E · LB / RB für die linke oder rechte Hand<br>V halten · Schulterblick (im Duell M für Spieler 2)<br>H · X für die Hupe<br>W oder ↑ · Y für einen Wheelie<br>Leertaste · A für den Diana-Modus<br>P oder Esc · Start für Pause</p><p>Halte beide Gesten gleichzeitig für die doppelte Ansage. Die Hupe bittet um Platz, wenn die Nachbarspur frei ist. Jeder neu provozierte Fahrer erhöht die Combo. Fährt Ted mit, zeigst du ausschliesslich Daumen hoch. Das gibt Turboenergie und bremst niemanden. Bei 100 % Wut macht der Turbo kurz unverwundbar.</p><p>Weiche den Streckenhindernissen aus (+8) oder fahre mit angehobenem Vorderrad darüber (+25). Sammle drei Snacks für einen Bonus.</p>' +
    '<p>Fahre mit mindestens 36 km/h über die weisse Kante der gelben Rampe (+14). Je schneller du ankommst, desto weiter fliegst du. Hohe Fahrzeuge brauchen mehr Platz. Wähle die Spur vorher, denn in der Luft kannst du nur leicht korrigieren. Wenn die Federung nachgibt, hast du wieder Bodenhaftung. Drücke für den nächsten Wheelie erneut.</p><p>Türkise Pfeile führen auf die schnelle Spur, grüne Tankstellen beheben Schäden. Regen und Schnee ändern die Lenkung. Mit R wechselst du den Radiosender.</p><p>Gelbe Pfeile kündigen Spurwechsel an. Bei roten Bremslichtern Abstand lassen und mit ↓, S oder der Bremstaste auf dem Bildschirm bremsen. Kratzer, kaputte Leuchten und Rauch verschwinden an der grünen Reparaturstation. Im Ergebnis zeigt U oder „Unfall ansehen“ den letzten Treffer in Zeitlupe. Mit Esc oder ▶▶ zurück.</p><p>Auf dem Handy mit dem linken Daumen weiterlenken und rechts einmal auf das Doppelsymbol tippen. Der Leuchtbalken zeigt, wann die Geste wieder bereit ist.</p>',
    opened
      ? () => {
          $('sheet').innerHTML = old;
          back = oldback;
        }
      : home,
  );
}
let viewed = 0;
const maxSpeed = () => bikes[save.bike][2] + save.grades[0] * 6;
const cantons = 'AG AI AR BE BL BS FR GE GL GR JU LU NE NW OW SG SH SO SZ TG TI UR VD VS ZG ZH'.split(' ');
const accessories = {
  horn: ['Stadthupe', 'Posthorn', 'Piepser'],
  helmet: ['Ohne Helm', 'Neonhelm', 'Goldhelm'],
  neon: ['Licht aus', 'Pink', 'Eisblau', 'Gold'],
  rims: ['Chrom', 'Sport', 'Gold'],
  exhaust: ['Serie', 'Doppel', 'Racing'],
};
function styleBike(field, value) {
  save[field] = value;
  if (field === 'horn') honk();
  persist();
  const scroll = $('sheet').scrollTop;
  garage(viewed);
  $('sheet').scrollTop = scroll;
}
function setPlate() {
  const nr = $('plateNumber').valueAsNumber;
  if (!(Number.isInteger(nr) && nr > 0 && nr <= 999999)) {
    $('plateNumber').reportValidity();
    return;
  }
  save.plate = $('canton').value + ' ' + nr;
  persist();
  window.previewBike?.($('bikePreview'), viewed);
}
function garage(index = save.bike) {
  const controlsScroll = $('sheet').querySelector('.garageControls')?.scrollTop || 0;
  viewed = (index + bikes.length) % bikes.length;
  const [model, price, top, turn] = bikes[viewed],
    owned = save.bikes.includes(viewed);
  const [code, number] = save.plate.split(' ');
  const paintButtons = paints
    .map((col, i) => {
      const need = [0, 0, 0, 0, 0, 1, 3, 6][i];
      const locked = save.wins < need;
      return `<button ${locked ? 'disabled' : ''} aria-label="Lack ${i + 1}${locked ? ' ab ' + need + ' Siegen' : ''}" aria-pressed="${i === save.paint}" style="background:${col};color:#201135" onclick="styleBike('paint',${i})">${locked ? '🔒' : i === save.paint ? '✓' : ' '}</button>`;
    })
    .join('');
  const options = Object.entries(accessories)
    .map(([k, labels], i) =>
      button(
        ['Hupe', 'Helm', 'Neon', 'Felgen', 'Auspuff'][i] + ' · ' + labels[save[k]],
        "styleBike('" + k + "'," + ((save[k] + 1) % labels.length) + ')',
      ),
    )
    .join('');
  const tuning = ['Motor', 'Reifen', 'Bremsen', 'Turbo']
    .map(
      (label, i) =>
        '<div class="row"><span>' +
        label +
        ' ' +
        save.grades[i] +
        '/3</span>' +
        (save.grades[i] === 3 ? '✓' : button(100 + 100 * save.grades[i] + ' CHF', 'upgrade(' + i + ')')) +
        '</div>',
    )
    .join('');
  const purchase =
    save.bike === viewed
      ? '<p class="pink">✓ In Gebrauch</p>'
      : owned || price <= save.coins
        ? button(owned ? 'Auswählen' : 'Kaufen · ' + price + ' CHF', 'equip()', 'primary')
        : '<p>Noch ' + (price - save.coins) + ' CHF bis zum Kauf</p>';
  dialog(
    'Garage · ' + save.coins + ' CHF',
    `
 <div class="turntable"><canvas id="bikePreview" width="640" height="300" aria-label="${model}"></canvas><div class="row">${button('‹', 'garage(viewed-1)')}<b>${model}</b>${button('›', 'garage(viewed+1)')}</div></div>
 <div class="garageControls">
 <p>${top + save.grades[0] * 6} km/h · Handling ${Math.round(turn * 100)} %</p>${purchase}
 <h2>Lackierung</h2><div class="swatches">${paintButtons}</div>
 ${save.wins < 6 ? '<small>Extralacke nach 1, 3 und 6 Siegen</small>' : ''}
 <div class="pair">${options}</div>
 <h2>Nummernschild</h2><div class="platePanel">
 <select aria-label="Kanton" id="canton" onchange="setPlate()">${cantons.map((c) => '<option ' + (c === code ? 'selected' : '') + '>' + c + '</option>').join('')}</select>
 <input type="number" id="plateNumber" required aria-label="Kennnummer" min="1" max="999999" step="1" value="${Number(number) || 1}" onchange="setPlate()">
 </div><h2>Tuning für alle Motorräder</h2>${tuning}</div>`,
  );
  $('sheet').dataset.view = 'garage';
  $('sheet').querySelector('.garageControls').scrollTop = controlsScroll;
  window.previewBike?.($('bikePreview'), viewed);
}
function upgrade(i) {
  let cost = 100 + save.grades[i] * 100;
  if (save.coins < cost) return announceShop();
  if (save.grades[i] < 3) {
    const scroll = $('sheet').scrollTop;
    save.grades[i]++;
    save.coins -= cost;
    persist();
    garage(viewed);
    $('sheet').scrollTop = scroll;
  }
}
function announceShop() {
  $('sheet').querySelector('h1').textContent = 'Zu wenig Guthaben';
}
function equip() {
  if (!save.bikes.includes(viewed)) {
    if (save.coins < bikes[viewed][1]) return;
    save.coins -= bikes[viewed][1];
    save.bikes.push(viewed);
  }
  save.bike = viewed;
  persist();
  garage();
}
function stats() {
  dialog(
    'Rekorde',
    '<p>' +
      save.played +
      ' Rennen · ' +
      save.wins +
      ' Siege · ' +
      (save.distance / 1000).toFixed(1) +
      ' km<br>Endlos-Rekord · ' +
      save.longest + ' m · Manuell ' + save.manualTour.longest +
      ' m</p><h2>Zeitrennen · Auto / Manuell</h2>' +
      tracks
        .map(
          ([t], i) =>
            '<div class="row">' +
            t +
            '<span>' +
            (save.records[i] ? displayTime(save.records[i]) : '–') + ' / ' +
            (save.manualTour.records[i] ? displayTime(save.manualTour.records[i]) : '–') +
            '</span></div>',
        )
        .join('') +
      (save.classicTour ? '<h2>Klassik · alte Zeitrennen</h2>' +
        tracks.map(([name],i) => {
          const best=save.classicTour.records[i], ghost=save.classicTour.ghost[i];
          if (!best && !ghost?.length) return '';
          const title=name+' · '+(best ? displayTime(best) : 'Geist');
          return ghost?.length ? button(title+' · antreten', "start('time',"+i+",1)") : '<p>'+title+'</p>';
        }).join('') : '') +
      (save.legacyRecords && Object.keys(save.legacyRecords).length
        ? '<h2>Archiv · Alte Strecken</h2>' +
          Object.entries(save.legacyRecords)
            .map(
              ([i, v]) =>
                '<div class="row">' +
                [
                  'Feierabendverkehr',
                  'Burger Boulevard',
                  'Gotthard-Wahnsinn',
                  'Zürich bei Nacht',
                  'Nassfutter Express',
                  'Die letzte Ausfahrt',
                ][i] +
                '<span>' +
                displayTime(v) +
                '</span></div>',
            )
            .join('')
        : '') +
      '<p>Beste Combo ×' +
      save.bestCombo +
      ' · ' +
      save.likes +
      ' Daumen hoch</p><h2>Erfolge</h2>' +
      [
        [save.wins, 'Erster Sieg'],
        [save.gestures >= 10, 'Zehn Ansagen'],
        [save.likes >= 5, 'Teds Fanclub'],
        [save.greetings >= 3, 'Beste Freunde · drei Pfotengrüsse'],
        [save.jumps >= 5, 'Überflieger · fünf Sprünge'],
        [save.shortcuts >= 5, 'Schleichweg · fünf Abkürzungen'],
        [save.chases, 'Burger auf Abstand'],
        [save.photoWins, 'Auf der Ziellinie'],
        [save.bestCombo >= 3, 'Dreiercombo'],
        [save.fury, 'Jetzt langts!'],
        [Math.max(save.longest, save.manualTour.longest) >= 3000, '3 km ohne Feierabend'],
        [save.medals === allMedals, 'Königin der Strasse'],
      ]
        .map(([ok, s]) => '<div>' + (ok ? '🏆' : '○') + ' ' + s + '</div>')
        .join('') +
      button('Abspann', 'credits()') +
      button('Versprecher', 'showCredits()'),
  );
}
function credits() {
  dialog(
    'Feierabend!',
    '<div class="row">' +
      ['diana', ...rivals]
        .map(
          (n, i) =>
            '<img style="width:22%;animation-delay:-' +
            i * 0.3 +
            's" class="portrait" alt="' +
            n +
            '" src="../assets/cast/' +
            n +
            '.webp">',
        )
        .join('') +
      '</div><p>Diana hat endlich ihren Parkplatz. Martin holt noch Burger. Lara hat für morgen früh einen Termin eingestellt. Und Ted? Der schläft auf dem Sattel.</p><h2>Nassfutter Studios</h2><p>Diana · Zwei Finger, keine Regeln<br>Martin · Burger GT XXL<br>Ted · Tuna Turbo<br>Lara · Executive RS</p>' +
      button('Zur Startlinie', 'home()', 'primary'),
    null,
  );
}
home();

// Race distances are metres. Four lanes run from -2 to +2, steering is lanes per second.
const weatherNames = { clear: 'Klar', rain: 'Regen', snow: 'Schnee', fog: 'Nebel', storm: 'Gewitter' };
const districts = [
  { name: 'Baustelle am Bellevue', weather: ['clear', 'rain', 'clear'], light: 0.7, kinds: [3, 12] },
  { name: 'Märit in der Altstadt', weather: ['clear', 'fog', 'clear'], light: 0.85, kinds: [10, 4] },
  { name: 'Stau am Nordportal', weather: ['fog', 'snow', 'clear'], light: 0.85, kinds: [3, 2] },
  { name: 'Seebrücke · Pendlerverkehr', weather: ['clear', 'rain', 'fog'], light: 0.63, kinds: [8, 11] },
  { name: 'Alpabzug', weather: ['clear', 'fog', 'clear'], light: 1, kinds: [9, 4] },
  { name: 'Gelati-Lieferung', weather: ['clear', 'storm', 'clear'], light: 0.82, kinds: [12, 1] },
  { name: 'Basler Fasnacht', weather: ['rain', 'storm', 'rain'], light: 0.1, kinds: [8, 10] },
  {
    name: 'Gotthard-Rückstau',
    weather: ['clear', 'rain', 'snow', 'storm', 'clear'],
    light: 0.76,
    kinds: [2, 3],
  },
];
const movieModes = ['career', 'boss', 'chase'];
const linesByDriver = {
  martin: [
    ['Diana, die Pommes sind noch warm!', 'Dann gib Gas, ich mag sie knusprig.'],
    ['Ich hab nur kurz beim Drive-in gehalten!', 'Das sagst du an jeder Ausfahrt.'],
    ['Mein Burger war schneller!', 'Warte, bis ich den Turbo finde.'],
  ],
  ted: [
    ['Mrrrau? ♥', 'Hoi Ted! Du bekommst beide Daumen.'],
    ['Miau! Die Pfote bleibt oben.', 'Dein Lieblingsplatz auf dem Sattel ist frei!'],
    ['Miauuuu!', 'Du hast gewonnen, Pelzrakete. High Five!'],
  ],
  lara: [
    ['Um Punkt fünf ist die Strasse für mich reserviert.', 'Dann bin ich um fünf vor fünf da.'],
    ['Das war nicht auf der Traktandenliste.', 'Unter Verschiedenes findest du meinen Sieg.'],
    ['Vortritt ist Chefsache.', 'Ich beantrage eine Revanche!'],
  ],
};
const openingLines = [
  ['Da vorne ist noch eine Lücke!', 'Das ist ein Tram, Martin.'],
  ['Eine Runde um die Zytglogge?', 'Wer verliert, zahlt die Rösti!'],
  ['Mrrrau? ♥', 'Die Pfote hoch und ab durch den Berg!'],
  ['Die Seebrücke steht auf meiner Agenda.', 'Dann reserviere mir den ersten Platz.'],
  ['Miau? Muuuuh?', 'Ted, du bist immer noch ein Kater.'],
  ['Gelato? Schoggi oder Pistazie?', 'Beides. Wenn du mich einholst!'],
  ['Das Meeting fängt am Rheinufer an.', 'Und endet auf der Ziellinie.'],
  ['Mrrr! Miau!', 'Ein Daumen für dich und einer für den Sieg!'],
];
function conversation(driver, i, chapter, mode) {
  const pair =
    chapter === 'intro' && mode === 'career'
      ? openingLines[i]
      : linesByDriver[driver][{ intro: 0, won: 1, lost: 2 }[chapter]];
  return (
    '<div class="conversation">' +
    pair
      .map((text, n) => {
        const speaker = n ? 'diana' : driver;
        return (
          '<div class="line"><img alt="" src="../assets/cast/' +
          speaker +
          '.webp"><p><b>' +
          (n ? 'Diana' : names[driver]) +
          '</b> · ' +
          text +
          '</p></div>'
        );
      })
      .join('') +
    '</div>'
  );
}

// Fixed distances keep ghosts, two-player runs and keyboard/touch runs comparable.
function updateRaceEnvironment(dt) {
  for (const key of ['surge', 'friendTime', 'shortcut']) g[key] = Math.max(0, g[key] - dt);
  const district = districts[g.i];
  const portion = (g.z % tracks[g.i][3]) / tracks[g.i][3];
  const part = Math.min(district.weather.length - 1, Math.floor(portion * district.weather.length));
  if (part !== g.weatherIndex) {
    g.weatherIndex = part;
    g.weather = district.weather[part];
    if (g.weather !== 'clear') roadShow.say(g.weather);
    if (g.weather === 'storm') {
      tone(105, 0.5, 0.12, 'triangle', 0, 24);
      noise(0.81, 0.12);
    }
  }
  g.daylight = clamp(district.light + 0.12 * Math.sin(Math.PI * 2 * portion) - 0.26 * portion, 0.05, 1);
  const course = raceRoad.courses[g.i], modern = raceRoad.modern(g);
  const metre = (items,n) => items[n % items.length][0] + Math.floor(n/items.length)*course.len;
  if (g.z >= g.nextEvent && g.len - g.z > 200) {
    const obstacleZ = g.nextEvent + 180, index=g.eventIndex++;
    const [,authoredSide,kind,branch] = course.events[index % course.events.length];
    g.nextEvent = modern ? metre(course.events,g.eventIndex)-180 : g.nextEvent+820;
    const side = modern ? authoredSide : index % 2 === 0 ? 1 : -1;
    const prop = modern && branch && raceRoad.side(g.x)!==branch ? null :
      roadShow.stage(side, obstacleZ, modern ? kind : null, modern ? branch : null);
    if (prop && prop !== 'cones' && !(modern && branch)) {
      const distance = Math.max(140, g.speed * 2.8);
      const speed = g.i === 4 ? 2 : 10;
      // Only non-construction events have a companion vehicle.
      const x = side * 1.5,
        z = g.z + distance + 22;
      roadTraffic.insert(g, {
        x,
        target: x,
        z,
        speed,
        base: speed,
        kind: district.kinds[(g.eventIndex - 1) % 2],
        signal: 0,
        passed: false,
        personality: 0,
        eventRoll: 0.5,
        brakeTime: 0,
        blink: 0,
        sprint: 0,
        timer: 0,
        decided: true,
      }, true);
    }
  }
  while (g.nextMarker < g.z + 270 && g.nextMarker < g.len - 48) {
    const n = g.markerIndex++;
    const [,slot,kind,branch] = course.pads[n % course.pads.length];
    if (modern) {
      g.markers.push({ x:lane(slot), z:g.nextMarker, kind, branch });
      g.nextMarker = metre(course.pads,g.markerIndex);
    } else {
      const classicKind = ['jump','shortcut','repair','jump','repair','shortcut'][n % 6];
      g.markers.push({ x:lane((n*3+g.i+1)%4), z:g.nextMarker, kind:classicKind });
      g.nextMarker += 254;
    }
  }
  for (const m of g.markers) {
    if (m.kind === 'jump') continue; // Needs the actual path of this tick.
    if (!raceRoad.shared(g,m) || m.used || m.z < g.z - 4 || m.z > g.z + 3 || Math.abs(g.x - m.x) > 0.51 || g.crash) continue;
    m.used = true;
    if (m.kind === 'repair') {
      const damaged = g.damage > 0;
      roadShow.say('repair');
      g.damage = g.damageSide = g.leftDamage = g.rightDamage = 0;
      anger(18);
      notice(damaged ? 'WIEDER WIE NEU!' : 'VOLLGETANKT! +18', 1);
      tone(460, 0.16, 0.16);
      tone(660, 0.18, 0.14, 'triangle', 0.12);
    } else {
      g.shortcut = 2.7;
      g.surge = 0.72;
      g.shortcuts++;
      roadShow.say('shortcut');
      if (g.mode !== 'duel') save.shortcuts++;
      notice('ABKÜRZUNG!', 1);
      turboSound();
    }
  }
  g.markers = g.markers.filter((m) => !m.used && m.z > g.z - 12);
}

// The yellow chevrons end at the lip. The authored pad is one lane wide.
const ramp = { minSpeed: 10, halfWidth: .51, slope: .20, maxKick: 11, gravity: 20 };
function onRamp(m, x) {
  return m.kind === 'jump' && !m.used && !m.passed && (!m.branch || m.branch === raceRoad.side(x)) &&
    raceRoad.shared(g, m, { x, z: m.z }) && Math.abs(x - m.x) <= ramp.halfWidth;
}
function crossRamps(path, dt) {
  if (g.z <= path.z) return;
  for (const m of g.markers) {
    if (m.kind !== 'jump' || m.z < path.z || m.z > g.z) continue;
    const u = (m.z - path.z) / (g.z - path.z), x = mix(path.x, g.x, u);
    if (path.airborne || g.crash || !g.lives || g.speed < ramp.minSpeed || !onRamp(m, x)) {
      m.passed = true; // Even an invalid crossing exactly at tick end cannot repeat.
      continue;
    }
    const road = raceRoad.sample(g, m.z, x);
    // Compress flight time above racing pace. At constant grade even the
    // fastest turbo covers at most 75 m, with the same readable apex.
    const rate = clamp(g.speed / 68, 1, 2.2);
    g.gravity = ramp.gravity * rate * rate;
    g.vy = road.grade * g.speed + Math.min(ramp.maxKick, 2.2 + ramp.slope * g.speed) * rate;
    g.y = road.y;
    g.launchSpeed = g.speed;
    g.airborne = true;
    g.wheel = g.airtime = g.landing = 0;
    m.used = true;
    g.jumps++;
    roadShow.say('jump');
    if (g.mode !== 'duel') save.jumps++;
    anger(14);
    notice('ABHEBEN! +14', .86);
    tone(190, .41, .12, 'sine', 0, 800);
    advanceFlight({ x, z: m.z, y: g.y, vy: g.vy }, dt * (1 - u));
    break;
  }
}

// y and vy are world coordinates. jump is always the clearance above the
// actual road, including the selected pass, descent or endless lap.
function clearance(path, dt, u) {
  const time = dt * u;
  return path.y + (path.vy - .5 * g.gravity * time) * time -
    raceRoad.sample(g, mix(path.z, g.z, u), mix(path.x, g.x, u)).y;
}
// The endpoints bracket one transition within this 1/120 s step.
function firstCrossing(lo, hi, crossed) {
  for (let n = 0; n < 12; n++) {
    const u = (lo + hi) / 2;
    if (crossed(u)) hi = u;
    else lo = u;
  }
  return hi;
}
function advanceFlight(path, dt) {
  const road = raceRoad.sample(g, g.z);
  g.y += (g.vy - .5 * g.gravity * dt) * dt;
  g.vy -= g.gravity * dt;
  g.jump = Math.max(0, g.y - road.y);
  g.airtime += dt;
  if (g.jump || g.vy > road.grade * g.speed) {
    const angle = Math.atan2(g.vy, g.speed) - Math.atan(road.grade);
    g.pitch = clamp(angle, -.23, .27) * Math.min(1, g.jump * 3.5);
    return;
  }
  // Locate the falling crossing inside the step, before clearing velocity.
  const u = firstCrossing(0, 1, t => clearance(path, dt, t) <= 0);
  const at = raceRoad.sample(g, mix(path.z, g.z, u), mix(path.x, g.x, u));
  g.impactSpeed = Math.max(0, at.grade * g.speed - (path.vy - g.gravity * dt * u));
  g.landedAt = g.t - (1 - u) * dt;
  g.airborne = false;
  g.y = road.y;
  g.jump = g.airtime = g.vy = g.pitch = 0;
}
function landingFeedback() {
  if (g.crash || !g.lives) return; // The crash owns sound and haptics.
  const force = clamp(g.impactSpeed / 12, .25, 1);
  tone(110, .13, .16 * force, 'triangle', 0, 42);
  noise(.075, .09 * force);
  if (save.haptics) navigator.vibrate?.(Math.round(12 + 17 * force));
}
function suspension(dt) {
  const force = clamp(g.impactSpeed / 12, 0, 1);
  const age = (g.t - g.landedAt) / (.042 + .038 * force);
  // Critically damped impulse: a single compression, no second bounce.
  g.landing = !g.airborne && age < 9 ? force * age * Math.exp(1 - age) : 0;
  const braking = clamp(-g.acceleration / 30, 0, 1), throttle = clamp(g.acceleration / 18, 0, 1);
  let preload = 0;
  if (!g.airborne && !g.crash && g.speed >= ramp.minSpeed) {
    for (const m of g.markers) {
      const seconds = (m.z - g.z) / g.speed;
      if (seconds >= 0 && seconds < .35 && onRamp(m, g.x))
        preload = 1 - seconds / .35;
    }
  }
  g.preload = preload;
  const extension = g.airborne ? Math.min(1, g.jump * 3.5) : 0;
  g.front = g.airborne ? -.85 * extension : clamp(.65 * braking - .23 * throttle + .36 * preload + g.landing, -1, 1);
  g.rear = g.airborne ? -.56 * extension : clamp(.45 * throttle - .23 * braking + .32 * preload + .83 * g.landing, -1, 1);
  const crouch = g.airborne ? .36 + .34 * extension : Math.max(preload, g.landing, .34 * braking);
  g.tuck = mix(g.tuck, crouch, Math.min(1, dt * 25));
}

// Neither camera advances the bike or owns timers. Old ghosts provide
// positions only, so they roll on the road with no invented flight data.
function ridePose(r) {
  const impact = impactPose(r), stunt = wheeliePose(r);
  const steer = r.steer || 0, lean = r.lean || 0, air = !!r.airborne;
  const brake = air ? 0 : clamp(-(r.acceleration || 0) / 30, 0, 1);
  const accel = air ? 0 : clamp((r.acceleration || 0) / 18, 0, 1);
  return {
    steer, lean, air, brake, accel, impact, stunt,
    steerAngle: steer * (.075 + .39 * clamp(1 - (r.speed || 0) / 18, 0, 1)),
    lead: mix(lean, steer, air ? .15 : .68),
    front: clamp((r.front || 0) + (impact?.pitch || 0) + (stunt?.compression || 0) - .63 * (stunt?.lift || 0), -1, 1),
    rear: clamp((r.rear || 0) + .42 * (stunt?.lift || 0) - .24 * (impact?.pitch || 0), -1, 1),
    tuck: r.tuck || 0, pitch: r.pitch || 0, jump: r.jump || 0, landing: r.landing || 0,
    spin: r.spin ?? (r.z || 0) / wheelRadius(r),
  };
}
function wheelRadius(r) {
  return (r.bike ?? save.bike) === 0 ? .36 : .423;
}

// A frame owns its actors. The time-trial ghost needs only nearby samples,
// never the entire saved lap. No frame points back into a recording.
function snapshot(r) {
  const n = Math.floor(r.t * 5);
  const frame = {
    ...r,
    replay: true,
    recording: null,
    accidentClip: null,
    trail: null,
    tips: { ...r.tips },
    quips: { ...r.quips },
    ghost: null,
  };
  if (r.ghost?.[n + 1]) {
    frame.ghost = { [n]: [...r.ghost[n]], [n + 1]: [...r.ghost[n + 1]] };
    if (r.ghost[n + 2]) frame.ghost[n + 2] = [...r.ghost[n + 2]];
  }
  for (const key of ['traffic', 'npc', 'features', 'markers']) frame[key] = r[key].map(a => ({ ...a }));
  return frame;
}
function recordFrame(force, peer = null, rider = g) {
  if (rider.replay || rider.t < 0) return;
  const at = Math.max(rider.crashAt, peer?.crashAt ?? -10);
  const frames = rider.recording;
  const last = frames.at(-1);
  const changed = (r, old) => r && (!old || r.airborne !== old.airborne ||
    r.damage !== old.damage || r.crashAt !== old.crashAt || r.stuntAt !== old.stuntAt);
  const transition = changed(rider, last?.rider) || changed(peer, last?.peer);
  if (!force && rider.t < rider.recordAt && !transition) return;
  if (last?.t === rider.t) {
    if (!transition) return;
    frames.pop(); // An input can arrive after this tick was sampled.
  }
  rider.recordAt = rider.t + 1 / 30 - 1e-7;
  frames.push({ rider: snapshot(rider), peer: peer && snapshot(peer), t: rider.t });
  if (frames.length > 92) frames.shift();
  // Keep the last incident even if the finish is minutes later.
  if (at >= 0 && at !== rider.savedImpact && (force || rider.t - at >= 1.45)) {
    rider.accidentClip = frames.slice();
    rider.savedImpact = at;
  }
}
function replayButtons(photo = false) {
  const accident = g.accidentClip;
  const separate = accident && (photo || accident.at(-1).t < g.t - 0.5);
  return (accident ? button('Unfall ansehen · U', 'watchReplay(true)') : '') +
    ((!accident || separate) && g.recording.length > 4
      ? button(photo ? 'Fotofinish · Zeitlupe' : 'Letzte Sekunden ansehen', 'watchReplay()') : '');
}
let replaySource = null;
function watchReplay(accident = false) {
  if (state !== 'result' || !g?.recording?.length) return;
  const frames = (accident && g.accidentClip) || g.recording;
  replaySource = { rider: g, peer: window.duelPeer, frames, cursor: frames[0].t, index: 0, accident };
  state = 'replay';
  $('race').dataset.replay = 'true';
  $('modal').hidden = true;
  $('race').hidden = false;
  $('touch').hidden = true;
  $('race').querySelector('button').textContent = '▶▶';
  $('race').querySelector('button').setAttribute('aria-label', 'Zur Wertung');
  replayStep(0);
}
function stopReplay() {
  if (!replaySource) return;
  state = 'result';
  g = replaySource.rider;
  window.duelPeer = replaySource.peer;
  delete $('race').dataset.replay;
  replaySource = null;
  $('modal').hidden = false;
  $('touch').hidden = false;
  $('race').querySelector('button').textContent = 'Ⅱ';
  $('race').querySelector('button').setAttribute('aria-label', 'Pause');
  hud();
}
function replayRider(a, b, u) {
  if (b && u >= 1) return snapshot(b);
  const r = snapshot(a);
  if (!b) return r;
  const interpolate = fields => {
    for (const key of fields)
      if (Number.isFinite(a[key]) && Number.isFinite(b[key])) r[key] = mix(a[key], b[key], u);
  };
  interpolate(['x', 'z', 't', 'spin', 'steer', 'glance', 'lean']);
  if (a.crashAt === b.crashAt && a.airborne === b.airborne) {
    interpolate(['crash', 'speed', 'acceleration', 'vx', 'y', 'vy', 'jump', 'airtime', 'pitch',
      'landing', 'front', 'rear', 'tuck', 'preload']);
    if (b.wheel <= a.wheel && a.stuntAt === b.stuntAt) interpolate(['wheel']);
    if (b.hand <= a.hand) interpolate(['hand']);
  }
  for (const key of ['traffic', 'npc']) {
    for (const car of r[key]) {
      const next = b[key].find(other => car.id ? other.id === car.id : other.uid === car.uid);
      if (next) {
        car.x = mix(car.x, next.x, u);
        car.z = mix(car.z, next.z, u);
      }
    }
  }
  return r;
}
function replayStep(dt) {
  if (!replaySource) return;
  const src = replaySource, frames = src.frames;
  src.cursor += dt * 0.5;
  if (src.cursor > frames.at(-1).t + 0.08) return stopReplay();
  while (frames[src.index + 1]?.t <= src.cursor) src.index++;
  const a = frames[src.index], b = frames[src.index + 1];
  const u = b ? (src.cursor - a.t) / (b.t - a.t) : 0;
  g = replayRider(a.rider, b?.rider, u);
  if (a.peer) window.duelPeer = replayRider(a.peer, b?.peer, u);
  hud();
}

const lane = (n) => n - 1.5;
const bend = (z, i, x=g?.x) => raceRoad.sample(g || {i,x:0,roadVersion:2,mode:'endless'},z,x).bend;
const tunnel = () => g && raceRoad.tube(g);
function start(mode, i, roadVersion=2) {
  silenceHorns();
  clearTouchControls();
  roadAudio?.stop();
  state = 'play';
  keys = {};
  pad = {};
  back = null;
  $('home').hidden = $('modal').hidden = true;
  $('race').hidden = false;
  const manual = !!save.manual && roadVersion !== 1 && mode !== 'duel';
  g = {
    mode, roadVersion, manual,
    difficulty: assistedModes.includes(mode) ? save.difficulty : 2,
    i,
    z: 0,
    x: 0,
    bike: save.bike,
    steer: 0,
    steering: 0,
    vx: 0,
    lean: 0,
    spin: 0,
    front: 0,
    rear: 0,
    preload: 0,
    tuck: 0,
    pitch: 0,
    speed: 0,
    t: -2.5,
    len: mode === 'endless' ? Infinity : tracks[i][3],
    rage: 0,
    boost: 0,
    hit: 0,
    near: 0,
    wheel: 0,
    hand: 0,
    side: 0,
    glance: 1,
    glanceSide: 1,
    glanceUntil: -1.1,
    horn: 0,
    cool: 0,
    lives: 3,
    traffic: [],
    next: 64,
    trafficId: 0,
    seed: (i + 1) * 4381,
    npc: [],
    note: '',
    until: 0,
    trail: [],
    ghost: mode === 'time' ? (roadVersion===1 ? save.classicTour : manual ? save.manualTour : save).ghost[i] : null,
    help: 0,
    tips: {},
    passes: 0,
    first: false,
    crash: 0,
    crashType: '',
    crashAt: -10,
    crashDir: 0,
    crashDuration: 0,
    damageSide: 0,
    leftDamage: 0,
    rightDamage: 0,
    weather: districts[i].weather[0],
    daylight: districts[i].light,
    event: '',
    eventIndex: 0,
    nextEvent: roadVersion===1 ? 290 : raceRoad.courses[i].events[0][0]-180,
    quips: {},
    snacks: 0,
    stunts: 0,
    talkUntil: -10,
    scatterAt: -10,
    weatherIndex: 0,
    features: [],
    markers: [],
    nextMarker: roadVersion===1 ? 180 : raceRoad.courses[i].pads[0][0],
    markerIndex: 0,
    jump: 0,
    airborne: false,
    y: 0,
    vy: 0,
    launchSpeed: 0,
    gravity: 20,
    landing: 0,
    landedAt: -10,
    impactSpeed: 0,
    airtime: 0,
    damage: 0,
    shortcut: 0,
    friendTime: 0,
    greetings: 0,
    jumps: 0,
    shortcuts: 0,
    recording: [],
    recordAt: 0,
    caught: false,
    acceleration: 0,
    surge: 0,
    gear: 1,
    rpm: 0,
    combo: 0,
    bestCombo: 0,
    comboEnd: 0,
    friendly: raceRoster(mode, i).includes('ted'),
  };
  if (!['endless', 'time'].includes(mode)) {
    const roster = raceRoster(mode, i);
    g.npc = roster.map((id, j) => ({
      id,
      x: lane(j === 0 ? 2 : j === 1 ? 0 : 3),
      z: mode === 'chase' ? -65 : 12 + j * 6,
      paw: 0,
      concern: 0,
      speed: 0,
      daze: 0,
      signal: 0,
      sequence: 4 + j * 2,
      turn: j,
    }));
  }
  $('race').dataset.mode = mode;
  $('gas').hidden = !manual;
  $('race').dataset.friendly = String(g.friendly);
  labelHands($('touch'), g.friendly);
  $('stage').textContent = (roadVersion===1 ? 'Klassik · ' : '')+tracks[i][0];
  $('note').textContent = '';
  hud();
  tone(290, 0.12, 0.3);
}
function random() {
  g.seed = (Math.imul(1664525, g.seed) + 1013904223) >>> 0;
  return g.seed / 4294967296;
}
function pause() {
  if (state === 'replay') {
    stopReplay();
    return;
  }
  if (state === 'play') {
    clearTouchControls();
    state = 'paused';
    silenceHorns();
    roadAudio?.stop();
    keys = {};
    pad = {};
    pauseMenu();
  }
}
function pauseMenu() {
  dialog(
    'Boxenstopp',
    button('Weiterfahren', 'resume()', 'primary') +
      button('Neu starten', g.mode === 'duel' ? 'window.restartDuel()' : 'start(g.mode,g.i,g.roadVersion)') +
      radioButton() +
      button('Optionen', 'options()') +
      button('Hauptmenü', 'home()'),
    null,
  );
}
function resume() {
  state = 'play';
  back = null;
  $('modal').hidden = true;
}
function notice(s, d = 1.45) {
  g.note = s;
  g.until = g.t + d;
}
function finish() {
  if (state !== 'play') return;
  const { mode, i } = g, z = g.finalZ ?? g.z, t = g.finalTime ?? g.t;
  const order = [...g.npc, { id: 'diana', z, finish: t }].sort((a, b) => {
    if (a.finish == null && b.finish == null) return b.z - a.z;
    return (a.finish ?? Infinity) - (b.finish ?? Infinity);
  });
  if (mode === 'chase' && g.caught) order.sort((a, b) => Number(a.id === 'diana') - Number(b.id === 'diana'));
  const board = g.roadVersion===1 ? save.classicTour : g.manual ? save.manualTour : save;
  const won = g.npc.length > 0 && order[0].id === 'diana',
    best = mode === 'time' && (!board.records[i] || board.records[i] > t);
  state = 'result';
  save.played++;
  save.distance += z;
  if (won) save.wins++;
  const photo = mode !== 'chase' && g.npc.some((a) => Math.abs(a.z - g.z) < 12);
  if (photo && won) save.photoWins++;
  if (won && mode === 'chase') save.chases++;
  recordFrame(true);
  const prize = Math.floor(z / 24) + g.passes * 5 + g.bestCombo * 8 + (won ? 300 : best ? 100 : 60);
  save.coins += prize;
  if (mode === 'endless') board.longest = Math.max(board.longest, Math.floor(z));
  if (best) {
    board.records[i] = t;
    board.ghost[i] = g.trail;
  }
  if (won && mode === 'career') {
    save.medals |= 1 << i;
    save.level = Math.max(save.level, Math.min(finalStage, i + 1));
  }
  persist();
  const end = won && mode === 'career' && i === finalStage;
  const champ = order[0].id;
  const speaker = g.friendly ? 'ted' : g.npc[0]?.id;
  const standings = order
    .map(
      (a, j) =>
        '<div class="rankRow"><b>0' +
        (j + 1) +
        ' · ' +
        (a.id === 'diana' ? 'Diana' : names[a.id]) +
        '</b><span>' +
        (a.finish != null ? displayTime(a.finish) : Math.max(0, Math.round(g.len - a.z)) + ' m zurück') +
        '</span></div>',
    )
    .join('');
  dialog(
    mode === 'chase'
      ? g.caught
        ? 'Martin hat dich!'
        : 'Abgehängt!'
      : end
        ? 'Königin der Strasse'
        : won
          ? 'Sieg!'
          : best
            ? 'Neue Bestzeit!'
            : mode === 'endless'
              ? 'Feierabend!'
              : mode === 'time'
                ? 'Im Ziel!'
                : names[champ] + ' gewinnt',
    '<div class="row"><img class="portrait" src="../assets/cast/' +
      champ +
      '.webp" alt=""><p>' +
      tracks[i][0] +
      '<br>' +
      displayTime(t) +
      ' · ' +
      Math.floor(z) +
      ' m' + (g.route ? ' · '+g.route : '') + '<br>' +
      g.passes +
      (g.passes === 1 ? ' knappes Manöver' : ' knappe Manöver') +
      '<br><strong class="pink">+' +
      prize +
      ' CHF</strong></p></div>' +
      (g.bestCombo || g.greetings || g.jumps || g.shortcuts || g.snacks || g.stunts
        ? '<p>' +
          [
            g.snacks ? 'Snacks ×' + g.snacks : '',
            g.stunts ? 'Stunts ×' + g.stunts : '',
            g.bestCombo ? 'Combo ×' + g.bestCombo : '',
            g.greetings ? 'Pfotenklatscher ×' + g.greetings : '',
            g.jumps ? 'Sprünge ×' + g.jumps : '',
            g.shortcuts ? 'Abkürzungen ×' + g.shortcuts : '',
          ]
            .filter(Boolean)
            .join(' · ') +
          '</p>'
        : '') +
      (movieModes.includes(mode) && speaker ? conversation(speaker, g.i, won ? 'won' : 'lost') : '') +
      (mode === 'chase'
        ? '<p>Vorsprung · ' + Math.max(0, Math.round(g.z - g.npc[0].z)) + ' m</p>'
        : g.npc.length
          ? '<div class="standings">' + standings + '</div>'
          : '') +
      replayButtons(photo) +
      (end
        ? button('Zum Finale', 'credits()', 'primary')
        : won && mode === 'career'
          ? button('Nächste Etappe', "brief('career',g.i+1)", 'primary')
          : '') +
      button('Noch einmal', 'start(g.mode,g.i,g.roadVersion)') +
      button('Garage', 'home();garage()') +
      button('Hauptmenü', 'home()'),
    null,
  );
  $('sheet').dataset.view = 'results';
  roadAudio?.stop();
  if (won || best) {
    if (won) roadAudio?.play('finish', save.fx * .7, { speech: true, wait: .46 });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $('sheet').querySelector('h1').animate?.([
        { transform: 'translateX(-20px) rotate(-3deg)', opacity: .42 },
        { transform: 'translateX(6px) rotate(1deg)', opacity: 1, offset: .65 },
        { transform: 'none' }
      ], { duration: 390, easing: 'ease-out' });
    }
  }
  if (photo && g.recording.length > 4 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    watchReplay();
  [0, 4, 7, 12].forEach((n, j) =>
    tone((won || best ? 440 : 220) * 2 ** ((won || best ? n : -n) / 12), 0.24, 0.2, 'triangle', j * 0.14),
  );
}
const held = (k) => !!(keys[k] || pad[k]);
function reactToHand(both) {
  let targets = 0;
  for (const a of [...g.npc, ...g.traffic]) {
    const d = a.z - g.z;
    if (!raceRoad.shared(g,a) || d < -7 || d > 38 || (!both && (a.x < g.x ? -1 : 1) !== g.side)) continue;
    if (!a.id && [6, 7, 9, 14].includes(a.kind)) continue;
    if (a.lastGesture && g.t - a.lastGesture < 2) continue;
    a.lastGesture = g.t;
    a.signal = 1.5;
    targets++;
    if (g.friendly) {
      // This rule covers every vehicle in a race with Ted, including the finale.
      // No daze, panic braking, aggressive response or middle-finger animation.
      a.reaction = a.id === 'ted' ? 'MIAU ♥' : a.id === 'lara' ? 'BRAVO!' : 'MERCI!';
      if (a.id === 'ted') {
        roadShow.say('ted', 'ted', 3);
        a.paw = 1.6;
        g.greetings++;
        save.greetings++;
        castCue(audio, save.fx, 'ted');
        if (g.greetings % 2 === 0) {
          g.friendTime = 2.4;
          g.surge = 0.65;
          turboSound();
        }
      }
      continue;
    }
    if (a.id) {
      roadShow.say(a.id, a.id, 3);
      a.daze = a.id === 'lara' ? 0.84 : 1.6;
      a.reaction = a.id === 'lara' ? 'PARDON?!' : 'MEIN BURGER!';
      castCue(audio, save.fx, a.id);
    } else {
      a.reaction = ['HÄ?!', 'SORRY GÄLL!', 'GSEH DI!', 'SELBER!', 'WART NUR!'][a.personality];
      switch (a.personality) {
        case 0:
          tone(256, 0.25, 0.13, 'square', 0.11);
          tone(310, 0.17, 0.13, 'square', 0.42);
          break;
        case 1:
          roadTraffic.request(g, a, a.x >= g.x ? 1 : -1);
          a.brakeTime = 0.8;
          break;
        case 2:
          for (let j = 0; j < 3; j++) tone(550 - j * 62, 0.105, 0.12, 'triangle', j * 0.13, 310);
          break;
        case 3:
          tone(300, 0.18, 0.1, 'sawtooth', 0.1, 180);
          break;
        case 4:
          a.sprint = 2;
          break;
      }
    }
  }
  if (targets) {
    g.combo = g.t < g.comboEnd ? g.combo + targets : targets;
    g.comboEnd = g.t + 3.4;
    g.bestCombo = Math.max(g.bestCombo, g.combo);
    save.bestCombo = Math.max(save.bestCombo, g.combo);
    anger(Math.min(34, targets * 12 + Math.min(10, g.combo * 2)));
  }
  return targets;
}
const handRest = 1.3;
const touchHands = matchMedia('(pointer: coarse)');
const calmHands = matchMedia('(prefers-reduced-motion: reduce)');
// The stunt counts during the first second. The rest of the timer is recovery.
function wheeliePose(rider) {
  if (rider.airborne || rider.crash || !rider.wheel || rider.wheel <= .82) return null;
  const t = 2 - rider.wheel;
  const f = clamp(Math.min(t / .26, (1 - t) / .29), 0, 1);
  // Put the front wheel down during the last 140 ms of the approach.
  // The ramp then owns pitch, without adding a second lift or an action.
  const approach = clamp((1 - (rider.preload || 0)) / .4, 0, 1);
  const lift = f * f * (3 - 2 * f) * approach * approach * (3 - 2 * approach);
  const landing = clamp((t - 1) / .18, 0, 1);
  return {
    lift,
    side: rider.wheelSide || 1,
    compression: calmHands.matches ? 0 : Math.sin(Math.PI * landing) * (1 - landing),
  };
}
function handLift(rider) {
  if (!rider.hand || calmHands.matches) return rider.hand ? 1 : 0;
  const f = clamp(Math.min((.9 - rider.hand) / .13, rider.hand / .18), 0, 1);
  return f * f * (3 - 2 * f);
}
function labelHands(panel, friendly) {
  const glyph = friendly ? '👍' : '🖕';
  for (const btn of panel.querySelectorAll('button')) {
    const code = btn.dataset.key || btn.dataset.split;
    if (!['KeyQ', 'KeyE', 'BothHands'].includes(code)) continue;
    const both = code === 'BothHands', left = code === 'KeyQ';
    btn.classList.add('handControl');
    btn.textContent = both ? glyph + glyph : left ? glyph + ' L' : 'R ' + glyph;
    btn.setAttribute('aria-label', (friendly ? 'Daumen hoch' : 'Stinkefinger') +
      (both ? ' mit beiden Händen' : left ? ' links' : ' rechts'));
  }
}
function handMeter(panel, rider) {
  const fill = Math.round((1 - clamp(rider.cool / handRest, 0, 1)) * 100);
  if (panel.handFill === fill) return;
  panel.handFill = fill;
  panel.style.setProperty('--hand-ready', fill + '%');
  panel.classList.toggle('resting', fill < 100);
}
function triggerHand(k) {
  const both = k === 'BothHands' || (held('KeyQ') && held('KeyE'));
  if (g.crash > 0 || (g.cool && !(both && g.hand > 0.56 && g.side !== 2))) return;
  const second = both && g.cool;
  g.tips.hand = true;
  g.side = both ? 2 : k === 'KeyQ' ? -1 : 1;
  g.hand = 0.9;
  g.cool = handRest;
  if (!second) {
    save.gestures++;
    if (g.friendly) save.likes++;
  }
  const count = reactToHand(both);
  anger(g.friendly ? 5 : 3);
  const praise = g.friendTime > 2 ? 'FREUNDSCHAFTSTURBO ♥' : both ? 'ZWEI DAUMEN FÜR TED!' : 'BRAVO TED!';
  const call = both ? 'DOPPELTE ANSAGE!' : 'DU MICH AUCH!';
  notice((g.friendly ? praise : call) + (count && g.combo > 1 ? ' ×' + g.combo : ''), 1.02);
  if (g.friendly) {
    tone(523, 0.19, 0.17, 'triangle');
    tone(784, 0.22, 0.15, 'triangle', 0.11);
  } else tone(400, 0.09, 0.18);
  if (both) {
    tone(g.friendly ? 1046 : 660, .16, .13, 'triangle', .075, g.friendly ? 1318 : 900);
    if (k === 'BothHands' && save.haptics) navigator.vibrate?.(24);
  }
}
function action(k) {
  if (state === 'result' && k === 'KeyU' && g?.accidentClip) return watchReplay(true);
  if (state === 'replay') {
    if (['Escape', 'Space', 'KeyP', 'Enter'].includes(k)) stopReplay();
    return;
  }
  if (state === 'play' && k === 'KeyR' && g.mode !== 'duel') {
    nextStation();
    return;
  }
  if (k === 'Escape' || k === 'KeyP') {
    if (back) back();
    else if (state === 'play') pause();
    else if (state === 'paused') resume();
    else if (state === 'result') home();
    return;
  }
  if (state !== 'play' || g.t < 0 || g.lives === 0) return;
  if (k === 'BothHands' || k === 'KeyQ' || k === 'KeyE') triggerHand(k);
  if (k === 'KeyH' && !g.horn) {
    g.horn = 1.6;
    g.tips.horn = true;
    honk();
    for (const a of g.traffic)
      if (raceRoad.shared(g,a) && !pickups.includes(a.kind) && a.z > g.z && a.z < g.z + 50) {
        roadTraffic.request(g, a, a.x >= g.x ? 1 : -1);
        a.signal = 1;
        a.reaction = a.kind === 9 ? 'MUUUH!' : roadShow.pick('horn');
      }
  }
  if ((k === 'KeyW' || k === 'ArrowUp') && !g.wheel && !g.airborne && !g.crash && g.speed > 12) {
    g.wheel = 2;
    g.stuntAt = g.t;
    g.wheelSide = g.x > 0 ? -1 : 1;
    g.tips.wheel = true;
    anger(8);
    notice('WHEELIE!', 0.8);
    if (g.mode === 'duel') window.recordDuelStunt?.();
    else recordFrame(false);
  }
  if (k === 'Space') {
    if (g.rage >= 100 && !g.boost) {
      g.boost = 5 + save.grades[3] * 0.5;
      g.rage = 0;
      save.fury++;
      roadShow.say('boost');
      notice(g.friendly ? 'TED-TURBO!' : 'JETZT LANGTS!', 1.3);
      g.surge = 0.85;
      turboSound();
      g.speed = Math.max(g.speed, Math.min(g.speed + 7, (maxSpeed() / 3.6) * 1.14));
    } else if (!g.boost) notice((g.friendly ? 'TURBO BEI ' : 'WUT BEI ') + Math.floor(g.rage) + ' %', 0.65);
  }
}
function anger(n) {
  if (!g.boost) g.rage = Math.min(100, g.rage + n);
}
function contactWidth(a) {
  return a.kind === 8 ? 0.36 : [2, 3, 4, 10, 11, 12, 13].includes(a.kind) ? 0.54 : 0.48;
}
const laneMetres = 3.68;
const contactLength = a => contactWidth(a) > .5 ? 3.25 : 2.35;
// Measure from the tyre to the road. Forgive roughly 30 cm of roof trim,
// mirrors and helmets on the stylised models in both views.
function roofHeight(a) {
  if (a.id) return 2.8;
  if (a.kind === 4) return 2.5;
  if (a.kind === 5) return 1.32;
  if (a.kind === 8) return 2.15;
  if (a.kind === 9) return 1.8;
  return contactWidth(a) > .5 ? 2.85 : 1.5;
}
// Sweep the two centres against the combined box in relative metres.
// The later of the two slab entries supplies the first loaded face.
function sweptContact(a, x, z, path, dt) {
  const width = contactWidth(a) * laneMetres, length = contactLength(a);
  const x0 = (x - path.x) * laneMetres, z0 = z - path.z;
  const dx = (a.x - g.x) * laneMetres - x0, dz = a.z - g.z - z0;
  if (Math.abs(z0) > length + Math.abs(dz) || Math.abs(x0) > width + Math.abs(dx)) return;
  if ((!dx && Math.abs(x0) >= width) || (!dz && Math.abs(z0) >= length)) return;
  const tx = dx ? (-Math.sign(dx) * width - x0) / dx : -Infinity;
  const tz = dz ? (-Math.sign(dz) * length - z0) / dz : -Infinity;
  const exit = Math.min(1, dx ? (Math.sign(dx) * width - x0) / dx : Infinity,
    dz ? (Math.sign(dz) * length - z0) / dz : Infinity);
  let u = Math.max(0, tx, tz);
  if (u > exit || exit <= 0) return;
  let axis = tx > tz ? 'x' : 'z';
  if (tx < 0 && tz < 0) {
    // Already embedded: load the shallower face, never the exit face.
    // A stationary axis carries no impulse (e.g. two parallel vehicles).
    axis = dx && (!dz || width - Math.abs(x0) < length - Math.abs(z0)) ? 'x' : 'z';
  }
  let closing = axis === 'x' ? -Math.sign(x0 + u * dx) * dx / dt : -Math.sign(z0 + u * dz) * dz / dt;
  const sharedAt = t => raceRoad.shared(g,
    { x: mix(x, a.x, t), z: mix(z, a.z, t) }, { x: mix(path.x, g.x, t), z: mix(path.z, g.z, t) });
  if (!sharedAt(u)) {
    if (!sharedAt(exit)) return;
    // The median can end while the two boxes are already side by side.
    u = firstCrossing(u, exit, sharedAt);
  }
  if (path.airborne) {
    const roof = roofHeight(a);
    if (clearance(path, dt, u) >= roof) {
      if (clearance(path, dt, exit) >= roof) return;
      // Crossed the roof while the footprints still overlapped.
      u = firstCrossing(u, exit, t => clearance(path, dt, t) < roof);
      axis = 'y';
      const road = raceRoad.sample(g, mix(path.z, g.z, u), mix(path.x, g.x, u));
      closing = road.grade * (g.z - path.z) / dt - path.vy + g.gravity * dt * u;
    }
  }
  if (closing <= .01) return;
  const rider = { x: mix(path.x, g.x, u), z: mix(path.z, g.z, u) };
  const other = { x: mix(x, a.x, u), z: mix(z, a.z, u) };
  if (!raceRoad.shared(g, other, rider)) return;
  return { a, u, axis, closing, dx: other.x - rider.x, dz: other.z - rider.z,
    z: rider.z, relative: -dz / dt, lateral: -dx / dt, otherVx: (a.x - x) / dt };
}
function impactLabel(r) {
  if (!r.damage || r.t - r.crashAt > 1.5 || !r.crashType) return '';
  const side = r.contactSide < 0 ? ' LINKS' : r.contactSide > 0 ? ' RECHTS' : '';
  return { scrape: 'STREIFER', rear: 'AUFFAHRUNFALL', spin: 'DREHER' }[r.crashType] + side;
}
function hit(a, contact) {
  if (g.replay || a.contact || g.hit || g.boost || g.friendTime || pickups.includes(a.kind)) return;
  if (!contact) {
    // A contact reported directly has no previous positions. Project its
    // current velocities back one step and use the same sweep.
    const dt = 1 / 120;
    if (g.jump >= roofHeight(a)) return;
    contact = sweptContact(a, a.x - (a.vx || 0) * dt, a.z - a.speed * dt,
      { x: g.x - g.vx * dt, z: g.z - g.speed * dt }, dt);
    if (!contact) return;
  }
  const { dx, dz, closing, relative, lateral, axis } = contact;
  const overlap = 1 - Math.abs(dx) / contactWidth(a);
  const side = Math.abs(dx) < 0.04 ? 0 : Math.sign(dx);
  const oblique = overlap < .69 || (side && Math.abs(lateral) > 2.1 * laneMetres);
  const type = axis === 'x' ? (closing >= 10 ? 'spin' : 'scrape') :
    overlap < .25 || closing < 5 ? 'scrape' : oblique && closing >= 17 ? 'spin' : 'rear';
  const fromBehind = axis === 'z' && dz < 0 && relative < 0;
  const cutIn = side && contact.otherVx * side < -.35;
  g.crashType = type;
  g.crashAt = g.t;
  g.crashZ = contact.z;
  g.crashDir = -side || 0;
  g.contactSide = g.damageSide = side;
  g.crashDuration = g.crash = { scrape: 0.43, rear: 0.78, spin: 1.32 }[type];
  g.damage = Math.min(3, g.damage + 1);
  if (side <= 0) g.leftDamage = g.damage;
  if (side >= 0) g.rightDamage = g.damage;
  g.hit = [2.9, 2.35, 1.95][g.difficulty];
  // Transfer forward momentum once. Friction then acts over the slide,
  // independently of camera shake, frame rate and the chosen graphics mode.
  const impulse = Math.min(12, closing * (type === 'scrape' ? .06 : .44));
  g.sideImpulse = Math.min(type === 'spin' ? .86 : .46, closing * .055);
  if (fromBehind) {
    g.speed += impulse;
    a.speed = Math.max(0, a.speed - impulse);
  } else if (axis === 'z') {
    g.speed = Math.max(0, g.speed - impulse);
    roadTraffic.push(g, a, impulse * (contactWidth(a) > 0.5 ? 0.56 : 1));
    if (type === 'rear' && dz >= 0) g.speed = Math.min(g.speed, Math.max(0, a.speed - 2));
    if (type === 'spin' && dz >= 0) g.speed = Math.min(g.speed, a.speed + 2);
  }
  const friction = { scrape: 0.08, rear: 0.35, spin: 0.64 }[type];
  g.skid = Math.min(g.speed * 0.65, closing * friction, fromBehind ? impulse * 0.6 : 20);
  g.hitSpeed = g.speed;
  a.contact = true;
  if (axis === 'x') {
    a.blockSide = side;
    if (cutIn) roadTraffic.abortTurn(g, a, side);
  }
  a.damageSide = -side;
  a.damage = type === 'scrape' ? 1 : 2;
  a.brakeTime = Math.max(a.brakeTime || 0, g.crash);
  a.brake = true;
  // Latch the local group until it has separated. Only two nearby followers
  // react directly; normal following distances propagate the brake wave.
  let followers = 0;
  for (const b of [...g.traffic, ...g.npc]) {
    if (!raceRoad.shared(g,b) || pickups.includes(b.kind) || Math.abs(b.z - g.z) > 16) continue;
    b.contact = true;
    if (b === a || b.z > a.z || Math.abs(b.x - a.x) > 0.85 || followers >= 2) continue;
    b.brakeTime = Math.max(b.brakeTime || 0, 0.88);
    followers++;
  }
  for (const other of g.npc)
    if (other.id === 'ted') {
      other.concern = 2.1;
      other.signal = 2.1;
      other.reaction = 'ALLES GUT? ♥';
    }
  g.hand = g.side = g.wheel = g.comboEnd = 0;
  if (save.haptics) navigator.vibrate?.(type === 'scrape' ? 15 : 36);
  if (g.mode === 'endless' && --g.lives === 0) {
    g.finalZ = g.z;
    g.finalTime = g.t;
  }
  anger(6);
  roadShow.accident(a, type, fromBehind || cutIn);
  noise(type === 'scrape' ? 0.16 : 0.25, type === 'scrape' ? 0.18 : 0.42, side * 0.5);
  if (type !== 'scrape') tone(155, 0.22, 0.21, 'triangle', 0, 38);
  notice(impactLabel(g), 1.35);
}
const trafficPools = [
  [0, 1, 2, 3, 5, 8, 11, 12],
  [0, 1, 2, 3, 4, 8, 10, 12],
  [0, 1, 2, 3, 5, 8, 11, 13],
  [0, 1, 2, 3, 5, 8, 10, 11],
  [0, 1, 3, 4, 4, 8, 9, 10, 13],
  [0, 1, 2, 3, 5, 5, 8, 12],
  [0, 1, 2, 5, 8, 10, 11, 12],
  [0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13],
];
const pickups = [6, 7, 14];
function spawnTraffic() {
  const density = g.mode === 'endless' ? Math.min(10, g.z / 660) : g.i;
  const pool = trafficPools[g.i];
  while (g.next < g.z + 350) {
    const x = lane(Math.floor(random() * 4));
    let kind = pool[Math.floor(random() * pool.length)];
    if (kind === 13 && !g.friendly) kind = 10;
    const pace = [18, 16, 14, 13, 10, 23, 0, 0, 21, 1, 13, 14, 15, 14];
    const speed = pace[kind] + (kind === 9 ? 0 : random() * 8);
    roadTraffic.insert(g, {
      x,
      target: x,
      z: g.next,
      speed,
      base: speed,
      kind,
      signal: 0,
      passed: false,
      personality: Math.floor(random() * 5),
      eventRoll: random(),
      brakeTime: 0,
      blink: 0,
      sprint: 0,
      timer: 0,
    });
    const spacing = g.difficulty === 0 ? 1.38 : g.difficulty === 1 ? 1.15 : 1;
    g.next += (43 + random() * 30 - density * 1.65) * spacing;
  }
  g.traffic = g.traffic.filter((a) => !a.collected && a.z > g.z - 30 && a.z < g.z + 550);
}
function updateTraffic(a, dt) {
  roadTraffic.update(a, dt);
}
function updateRival(a, dt) {
  a.daze = Math.max(0, a.daze - dt);
  a.paw = Math.max(0, a.paw - dt);
  a.concern = Math.max(0, a.concern - dt);
  a.sequence -= dt;
  a.signal = Math.max(0, a.signal - dt);
  a.skill = Math.max(0, (a.skill || 0) - dt);
  if (a.sequence < 0 && !a.concern && !a.contact) {
    a.sequence = 6 + random() * 5;
    a.skill = a.id === 'lara' ? 2.3 : a.id === 'ted' ? 1.25 : 1.8;
    a.signal = a.skill;
    a.reaction = { martin: 'BURGERBOOST!', ted: 'ZOOMIES!', lara: 'VORTRITT!' }[a.id];
    if (a.id !== 'lara' && a.z > g.z + 30 && a.z < g.z + 130) {
      g.traffic.push({
        uid: ++g.trafficId,
        x: a.x,
        target: a.x,
        z: a.z - 3,
        speed: 0,
        kind: a.id === 'ted' ? (random() < 0.5 ? 7 : 14) : 6,
        signal: 0,
        passed: false,
      });
    }
    if (Math.abs(a.z - g.z) < 60) {
      if (a.id === 'lara') tone(528, 0.22, 0.13, 'triangle', 0, 930);
      else castCue(audio, save.fx, a.id);
    }
  }
  // Allow for the rival's head start and bursts. An unmodified 150 km/h
  // moped only reaches 41.67 m/s. Keep overtaking possible without turbo.
  const pro = g.difficulty === 2,
    relaxed = g.difficulty === 0;
  const basePace = pro ? [34, 40, 45, 49, 53, 57, 61, 65] : [34, 36, 37, 39, 43, 47, 52, 57];
  const ceiling = (maxSpeed() / 3.6) * [0.83, 0.87, 0.88, 0.89, 0.9, 0.91, 0.92, 0.93][g.i];
  const pace =
    (pro ? basePace[g.i] : Math.min(basePace[g.i], ceiling) * (relaxed ? 0.89 : 1)) +
    (g.mode === 'boss' ? (pro ? 3 : 1.35) : 0) +
    a.turn * 0.3;
  const bonus = a.skill ? { martin: 7, ted: 11, lara: 8 }[a.id] : 0;
  const burst = bonus * (pro ? 1 : relaxed ? 0.5 : 0.76);
  let target =
    g.mode === 'chase'
      ? ([0.72, 0.8, 0.86][g.difficulty] * maxSpeed()) / 3.6 + burst + clamp((g.z - a.z - 45) * 0.064, -2, 12)
      : pace + burst + clamp((g.z - a.z) * 0.018, -3, 5);
  let destination = Math.sin(a.z / (a.id === 'ted' ? 49 : 115) + a.turn * 2) * 1.37;
  if (raceRoad.modern(g)) {
    const road = raceRoad.sample(g,a.z+25,a.x);
    destination = destination*.64-road.bend*.73;
    target *= 1-road.grade*.87-Math.abs(road.bend)*.025;
  }
  if (a.id === 'lara') {
    destination = -bend(a.z + 45, g.i, a.x) * 1.23;
    if (a.skill) destination = g.x > 0 ? -1.35 : 1.35;
  }
  if (a.id === 'martin' && a.skill) destination = 1.5;
  a.brakeTime = Math.max(0, (a.brakeTime || 0) - dt);
  let blocked = false;
  if (g.mode === 'chase') {
    const oldX=a.x;
    a.vx = a.brakeTime ? 0 : (g.x - a.x) * 1.65;
    a.x += a.vx * dt;
    if (raceRoad.forkAt(g,a.z)) a.x=raceRoad.side(oldX)*Math.max(.22,a.x*raceRoad.side(oldX));
  } else blocked = roadTraffic.rival(g, a, destination, dt);
  a.brake = blocked || a.brakeTime > 0 || a.daze > 0;
  a.brakeAge = a.brake ? (a.brakeAge || 0) + dt : 0;
  if (a.brakeTime || blocked) a.speed = Math.max(0, a.speed - (a.brakeAge > 0.16 ? 22 * dt : 0));
  else if (!a.brake || a.brakeAge > 0.16)
    a.speed = mix(a.speed, a.daze ? target * 0.48 : target, dt * (a.daze ? 2 : 0.66));
  a.z += a.speed * dt;
  if (a.z >= g.len && a.finish == null) a.finish = g.t;
}
// Keep each actor's old coordinates until its motion and crossing have
// been measured. Only the ordered contact list can apply an impulse.
function advanceActors(actors, path, dt) {
  const contacts = [], passes = new Map();
  for (const a of actors) {
    const x = a.x, z = a.z;
    if (a.id) updateRival(a, dt);
    else updateTraffic(a, dt);
    if (!g.lives || pickups.includes(a.kind)) continue;
    if (!a.passed && z >= path.z && a.z < g.z) {
      const u = (z - path.z) / (z - path.z + g.z - a.z);
      passes.set(a, mix(x - path.x, a.x - g.x, u));
    }
    if (a.contact) {
      // Hysteresis keeps a vibrating edge latched. The rider's protection
      // timer remains independent of this pair's separation.
      if (Math.abs(z - path.z) > contactLength(a) + 1 || Math.abs(x - path.x) > contactWidth(a) + .12) {
        a.contact = false;
        a.blockSide = 0;
      } else continue;
    }
    const contact = sweptContact(a, x, z, path, dt);
    if (contact) contacts.push(contact);
  }
  if (!g.lives) return passes;
  // Resolve the earliest contact regardless of traffic array order. A crash
  // at the lip preempts launch, a crash on touchdown preempts its sound.
  for (const contact of contacts.sort((a, b) => a.u - b.u)) {
    if (g.hit) contact.a.contact = true;
    else hit(contact.a, contact);
  }
  // Slide along, never reflect off, a flank. Bound the correction even
  // for a deep initial overlap. It cannot carry the rider across a median.
  if (g.hit && !g.boost && !g.friendTime) {
    for (const a of actors) {
      const side = a.blockSide;
      if (!side || !raceRoad.shared(g, a) || Math.abs(a.z - g.z) >= contactLength(a) || g.jump >= roofHeight(a)) continue;
      const depth = contactWidth(a) - side * (a.x - g.x);
      const x = clamp(g.x - side * clamp(depth, 0, .055), -2.08, 2.08);
      if (!raceRoad.forkAt(g, g.z) || x * raceRoad.side(g.x) >= .18) g.x = x;
    }
  }
  return passes;
}

// Turn the torso and head together. Keep the pose in race time for replay and pause.
function turnHead(rider, target, dt) {
  const old = rider.glance || 0;
  rider.glance = old + clamp(target - old, -dt * 3.65, dt * 3.65);
}
function shoulderLook(dt) {
  if (g.hand > 0.15) {
    g.glanceSide = g.side === 2 ? g.glanceSide : g.side;
    g.glanceUntil = g.t + 0.12;
  }
  const manual = held('KeyV');
  if (manual && Math.abs(g.lean) > 0.45) g.glanceSide = Math.sign(g.lean);
  const look = manual || g.t < g.glanceUntil || g.finished;
  turnHead(g, look ? g.glanceSide : g.lean * 0.085, dt);
  for (const a of g.npc) {
    const distance = a.z - g.z;
    if (!a.lookSide || Math.abs(a.glance || 0) < 0.1) a.lookSide = g.x < a.x ? -1 : 1;
    turnHead(a, a.signal || (distance < 24 && distance > -3) ? a.lookSide : 0, dt);
  }
}
function simulate(dt) {
  if (state !== 'play' || g.finished || g.replay) return;
  const prev = g.t;
  g.t += dt;
  // Let the bars move during the countdown, before the tyres can roll.
  const steer = Number(held('ArrowRight') || held('KeyD')) - Number(held('ArrowLeft') || held('KeyA'));
  g.steer = mix(g.steer, steer, Math.min(1, dt * 36));
  shoulderLook(dt);
  if (g.t <= 0) {
    if (Math.ceil(prev) !== Math.ceil(g.t)) tone(360, 0.12, 0.25);
    return;
  }
  if (prev <= 0) {
    notice('LOS!', 0.75);
    tone(820, 0.25, 0.25);
  }
  for (const p of ['hit', 'boost', 'hand', 'wheel', 'horn', 'cool', 'crash']) g[p] = Math.max(0, g[p] - dt);
  if (g.lives) updateRaceEnvironment(dt);
  const path = { x: g.x, z: g.z, y: g.y, vy: g.vy, airborne: g.airborne };
  const road = raceRoad.sample(g,g.z);
  const splitBefore = raceRoad.forkAt(g,g.z);
  const slide = g.crash ? g.crash / g.crashDuration : 0;
  const control = 1 - slide * (g.crashType === 'spin' ? 0.95 : 0.35);
  if (steer) g.help = 1;
  // Cancel the old steering command faster when the input reverses.
  const response = g.weather === 'snow' ? 10 : g.weather === 'rain' || g.weather === 'storm' ? 12 : 15;
  const rate = response * (steer * g.steering < 0 ? 1.8 : 1);
  const pace = clamp(g.speed / 16, 0, 1);
  const grip = pace * pace * (3 - 2 * pace);
  const handling = (4.1 + save.grades[1] * .23) * bikes[g.bike][3];
  const curve = road.bend * g.speed * .014;
  if (g.airborne) {
    // Carry take-off velocity. A full second of steering can add less
    // than a quarter of the normal lane-change speed.
    g.vx += g.steer * .78 * control * dt;
  } else {
    g.steering = mix(g.steering, steer * control, Math.min(1, dt * rate));
    g.vx = g.steering * control * handling * grip * (g.wheel > 1 ? .64 : 1) -
      curve + slide * g.crashDir * (g.sideImpulse || 0);
  }
  g.x = clamp(g.x + g.vx * dt, -2.08, 2.08);
  // A continuous median prevents crossing once the two roads have separated.
  if (splitBefore) {
    const side = raceRoad.side(path.x);
    g.x = side*Math.max(.18,side*g.x);
  }
  const braking = held('ArrowDown') || held('KeyS'), off = Math.abs(g.x) > 1.91;
  g.braking = braking;
  const oldSpeed = g.speed;
  // Until the player takes the handlebars, ease off in sharp bends. This
  // keeps the automatic throttle from winning unattended races.
  const assist = g.difficulty < 2 && !g.help && Math.abs(road.bend) > 0.52;
  const vmax =
    (maxSpeed() / 3.6) *
    (g.boost ? 1.42 : g.friendTime ? 1.31 : g.shortcut ? 1.24 : g.near ? 1.1 : 1) *
    (assist ? 0.52 : off ? 0.65 : 1) *
    (1 - g.damage * 0.012) * (1-road.grade*.87);
  if (g.airborne) {
    g.speed = Math.max(0, g.speed - dt * (braking ? 2.4 : .4));
  } else g.speed = clamp(
    g.speed +
      dt *
        (braking
          ? -(31 + save.grades[2] * 5)
          : g.manual && !held('KeyG') && !g.boost && !g.friendTime && !g.shortcut
            ? -4.8 - g.speed * .069
          : g.speed > vmax
            ? -20
            : 14.4 + save.bike * 1.36 + g.rage * 0.042 + (g.boost || g.friendTime || g.shortcut ? 38 : 0)),
    0,
    Math.max(vmax, g.speed),
  );
  if (slide && !g.airborne && !g.boost && !g.friendTime) {
    const coast = g.hitSpeed - g.skid * (1 - slide * slide);
    g.speed = braking ? Math.min(g.speed, coast) : Math.min(oldSpeed, coast);
  }
  g.acceleration = mix(g.acceleration, (g.speed - oldSpeed) / dt, Math.min(1, dt * 12));
  g.z += g.speed * dt;
  if (!splitBefore && raceRoad.forkAt(g,g.z)) {
    g.route = g.x<0 ? 'Pass' : 'Tunnel';
    g.x = raceRoad.side(g.x)*Math.max(.18,Math.abs(g.x));
    roadShow.say(g.x<0?'Ted, halt die Ohren fest!':'Licht an. Wer hat hier miaut?',g.driver||'diana',2);
  }
  g.spin += (g.airborne ? g.launchSpeed * dt : g.z - path.z) / wheelRadius(g);
  if (path.airborne) {
    advanceFlight(path, dt);
  } else g.y = raceRoad.sample(g, g.z).y;
  const engineLoad = (g.speed * 3.6) / maxSpeed();
  g.gear = clamp(Math.floor(engineLoad * 5.8) + 1, 1, 6);
  g.rpm = clamp(0.18 + 0.79 * (engineLoad * 5.8 - g.gear + 1), 0.18, 1);
  if (g.lives) {
    roadShow.step(dt);
    spawnTraffic();
    roadTraffic.stagger(g);
  }
  const actors = [...g.traffic, ...g.npc];
  const passes = advanceActors(actors, path, dt);
  g.vx = (g.x - path.x) / dt;
  const lean = clamp((g.vx + curve * grip) / handling, -1, 1);
  g.lean = mix(g.lean, lean, Math.min(1, dt * 20));
  if (path.airborne && !g.airborne) g.steering = lean;
  crossRamps(path, dt);
  if (path.airborne && !g.airborne) landingFeedback();
  suspension(dt);
  if (!g.lives) {
    // Let the last impact play out without collecting anything after death.
    if (g.crash) recordFrame(false);
    else finish();
    return;
  }
  if (g.mode === 'time' && g.trail.length <= Math.floor(g.t * 5) && g.trail.length < 4500)
    g.trail.push([Math.round(g.z * 10) / 10, Math.round(g.x * 100) / 100]);
  g.near = 0;
  for (const a of actors) {
    if (!raceRoad.shared(g,a)) continue;
    const d = a.z - g.z,
      dx = Math.abs(a.x - g.x);

    if (pickups.includes(a.kind)) {
      roadShow.resolve(a, d, dx);
      continue;
    }
    if (d > 4 && d < 23 && dx < 0.42 && a.speed > 0) g.near = 1;
    const width = contactWidth(a);
    if (passes.has(a)) {
      a.passed = true;
      const offset = passes.get(a), gap = Math.abs(offset);
      if (a.id) roadShow.say({ martin: 'passMart', ted: 'passTed', lara: 'passLara' }[a.id], a.id, 2);
      if (a.kind === 9 && dx < 1.6) roadShow.say('cow');
      if (gap < .95 && gap > width && !g.hit && !a.contact) {
        if (g.t > g.glanceUntil + 0.75 && !g.hand && !held('KeyV')) {
          g.glanceSide = Math.sign(offset);
          g.glanceUntil = g.t + 0.72;
        }
        flyBy(offset, g.speed);
        anger(15);
        g.passes++;
        roadShow.say('near');
        tone(880, 0.12, 0.1, 'sine', 0, 1330);
        notice('KNAPP! +15', 0.65);
      }
      if (dx < 1.4 && !a.contact) {
        if (a.kind !== 9 && g.mode !== 'duel') {
          roadAudio?.play('pass', .37 * save.fx, {
            x: clamp((a.x - g.x) * .52, -.68, .68), rate: .77 + Math.min(g.speed, 75) / 155,
            room: tunnel() ? .89 : .09, variant: .14, gap: .22
          });
        }
        noise(0.16, 0.09, a.x - g.x);
        if (a.kind === 9) {
          roadAudio?.play('bell', .36 * save.fx, { x: clamp((a.x-g.x)*.5,-.65,.65), rate: .72, gap: .55 });
          tone(154, 0.38, 0.12, 'triangle', 0, 85);
        }
        if (a.kind === 2) tone(210, 0.22, 0.07, 'sawtooth', 0.05, 160);
      }
    }
  }
  if (g.near && g.lives) anger(dt * 6);
  // When Martin is close the chase counter doubles as a warning horn.
  if (g.mode === 'chase') {
    const gap = g.z - g.npc[0].z;
    if (gap < 25 && !g.warned) {
      g.warned = true;
      notice('MARTIN HOLT AUF!', 0.85);
      honk('chase');
    } else if (gap > 45) g.warned = false;
  }
  if (g.mode === 'duel') {
    if (g.z >= g.len) g.finished = g.t;
    return;
  }
  if (g.mode === 'chase' && raceRoad.shared(g,g.npc[0]) && g.npc[0].z >= g.z - 1.65) g.caught = true;
  if (g.caught || g.z >= g.len) finish();
  else recordFrame(false);
}
function cue() {
  if (!g.help && g.difficulty < 2 && g.t > 3) return '◀  LENKEN  ▶';
  if (g.rage >= 100 && !g.boost) return 'TURBO!';
  if (!save.help || save.played >= 3) return '';
  if (!g.help && g.t < 7) return '◀  LENKEN  ▶';
  if (g.t > 6 && g.t < 10 && !g.tips.hand) {
    if (touchHands.matches) return g.friendly ? '👍👍 BEIDE DAUMEN!' : '🖕🖕 DOPPELSYMBOL ANTIPPEN';
    return g.friendly ? '👍 DAUMEN HOCH!' : '🖕  LINKS ODER RECHTS';
  }
  if (g.t > 12 && g.t < 16 && !g.tips.horn) return 'HUPEN MACHT PLATZ!';
  if (g.t > 19 && g.t < 23 && !g.tips.wheel) return g.friendly ? 'WHEELIE FÜR TURBO!' : 'WHEELIE FÜR WUT!';
  return '';
}
function hud() {
  if (!g) return;
  handMeter($('touch'), g);
  const rank = 1 + g.npc.filter((a) => a.z > g.z).length;
  $('position').textContent =
    g.mode === 'endless'
      ? '♥ '.repeat(Math.max(0, g.lives))
      : g.mode === 'time'
        ? 'ZEITRENNEN'
        : 'Platz ' + rank + '/' + (1 + g.npc.length);
  if (g.mode === 'chase') $('position').textContent = '+' + Math.max(0, Math.round(g.z - g.npc[0].z)) + ' m';
  if ($('weather')) $('weather').textContent = tunnel() ? 'Im Tunnel' :
    (raceRoad.forkAt(g,g.z) && g.route ? g.route+' · ' : '') + weatherNames[g.weather];
  if ($('damage'))
    $('damage').textContent = g.damage
      ? 'Schaden ' + '▰'.repeat(g.damage) + '▱'.repeat(3 - g.damage)
      : 'Motorrad OK';
  $('timer').textContent = displayTime(Math.max(0, g.t));
  $('distance').textContent = Math.floor(g.z) + ' m' + (isFinite(g.len) ? ' / ' + g.len : '');
  $('speed').textContent = Math.round(g.speed * 3.6);
  if ($('rpm')) $('rpm').style.width = 100 * g.rpm + '%';
  if ($('gear')) $('gear').textContent = g.gear;
  if ($('combo')) $('combo').textContent = g.t < g.comboEnd && g.combo > 1 ? 'COMBO ×' + g.combo : '';
  $('race').dataset.mood = g.boost ? 'turbo' : g.rage >= 75 ? 'rage' : g.rage >= 40 ? 'tense' : 'calm';
  $('progress').style.width = (isFinite(g.len) ? (g.z / g.len) * 100 : (g.z % 1000) / 10) + '%';
  $('rage').style.width = (g.boost ? (g.boost * 100) / (5 + 0.5 * save.grades[3]) : g.rage) + '%';
  $('mood').textContent = g.boost
    ? 'DIANA-MODUS'
    : g.rage >= 100
      ? 'TURBO BEREIT'
      : (g.near
          ? 'Windschatten'
          : g.friendly
            ? 'Fanpower'
            : g.rage > 49
              ? 'Stocksauer'
              : g.rage > 24
                ? 'Genervt'
                : 'Entspannt') +
        ' ' +
        Math.floor(g.rage) +
        '%';
  roadShow.show();
  const hint = roadShow.hint(g);
  $('note').classList.toggle('warning', !!hint);
  $('note').textContent =
    state === 'replay'
      ? impactLabel(g) || (replaySource.accident ? 'UNFALL · 0.5x' : 'ZIELKAMERA · 0.5x')
      : g.t <= 0
        ? Math.ceil(-g.t)
        : impactLabel(g) || hint || (g.until > g.t ? g.note : cue());
}
function press(k, on) {
  if (on === !!keys[k]) return;
  keys[k] = on;
  if (on) {
    if (state === 'play' && g && ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(k)) g.help = 1;
    action(k);
  }
}
addEventListener('keydown', (e) => {
  if (state === 'play' && ['Space', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(e.code))
    e.preventDefault();
  if (!e.repeat) press(e.code, true);
});
addEventListener('keyup', (e) => press(e.code, false));
addEventListener('blur', () => {
  keys = {};
  pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    silenceHorns();
    roadAudio?.stop();
    pause();
  }
});
// Track each contact independently, including simultaneous gestures in the two viewports.
function clearTouchControls() {
  for (const button of raceContacts.values()) button.classList.remove('active');
  raceContacts.clear();
}
function bindRaceButton(button, setPressed) {
  button.onpointerdown = e => {
    if (state !== 'play' || e.button !== 0) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    raceContacts.set(e.pointerId, button);
    button.classList.add('active');
    setPressed(true);
  };
  function release(e) {
    if (raceContacts.get(e.pointerId) !== button) return;
    raceContacts.delete(e.pointerId);
    for (const other of raceContacts.values()) if (other === button) return;
    button.classList.remove('active');
    setPressed(false);
  }
  button.onpointerup = button.onpointercancel = button.onlostpointercapture = release;
  button.onclick = e => {
    if (e.detail === 0 && state === 'play') { setPressed(true); setPressed(false); }
  };
}
for (const b of document.querySelectorAll('[data-key]'))
  bindRaceButton(b, down => press(b.dataset.key, down));
function poll() {
  let p;
  try {
    p = navigator.getGamepads?.()[0];
  } catch {
    return;
  }
  if (!p) {
    pad = {};
    return;
  }
  const buttons = {
    ArrowLeft: 14,
    ArrowRight: 15,
    ArrowDown: 1,
    KeyG: 7,
    KeyH: 2,
    KeyW: 3,
    KeyQ: 4,
    KeyE: 5,
    Space: 0,
    KeyP: 9,
  };
  for (const [k, b] of Object.entries(buttons)) {
    const value =
      p.buttons[b]?.pressed ||
      (k === 'ArrowLeft' && p.axes[0] < -0.23) ||
      (k === 'ArrowRight' && p.axes[0] > 0.23);
    if (!pad[k] && value) {
      pad[k] = true;
      if (k === 'Space' && state !== 'play' && state !== 'replay') {
        $('modal').hidden
          ? $('career').click()
          : (
              $('sheet').querySelector('.primary:not(:disabled)') ||
              $('sheet').querySelector('button:not(:disabled)')
            )?.click();
      } else action(k);
    }
    pad[k] = value;
  }
}

// Original step sequencer, pitched engine, filtered wind and passing traffic.
let echo,
  echoGain,
  audio,
  engine,
  harmonic,
  muffler,
  engineProfile = -1,
  volume,
  wind,
  windVolume,
  windBand,
  windPan,
  shiftCut = 0,
  buffer,
  beat = 0,
  nextBeat = 0,
  gear = 0;
function initAudio() {
  if (audio) {
    if (audio.state === 'suspended') audio.resume();
    return;
  }
  if (!window.AudioContext) return;
  audio = new AudioContext();
  roadAudio = window.TedScene && new window.TedScene(audio, audio.destination);
  buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  engine = audio.createOscillator();
  engine.type = 'sawtooth';
  volume = audio.createGain();
  volume.gain.value = 0;
  echo = audio.createDelay();
  echo.delayTime.value = 0.16;
  echoGain = audio.createGain();
  echoGain.gain.value = 0;
  echo.connect(echoGain).connect(audio.destination);
  volume.connect(echo);
  muffler = audio.createBiquadFilter();
  muffler.frequency.value = 390;
  engine.connect(muffler).connect(volume).connect(audio.destination);
  // Two voices create an uneven exhaust pulse under the engine note.
  harmonic = audio.createOscillator();
  const harmonicLevel = audio.createGain();
  harmonicLevel.gain.value = 0.38;
  harmonic.connect(harmonicLevel).connect(muffler);
  engine.start();
  harmonic.start();
  wind = audio.createBufferSource();
  wind.buffer = buffer;
  wind.loop = true;
  windVolume = audio.createGain();
  windVolume.gain.value = 0;
  windBand = audio.createBiquadFilter();
  windBand.type = 'bandpass';
  windBand.Q.value = 0.68;
  windBand.frequency.value = 890;
  windPan = audio.createStereoPanner();
  wind.connect(windBand).connect(windPan).connect(windVolume).connect(audio.destination);
  wind.start();
}
addEventListener('pointerdown', initAudio, { capture: true });
addEventListener('keydown', initAudio, { capture: true });
function tone(hz, dur, amp, shape = 'sine', delay = 0, to = hz, music = false) {
  if (!audio) return;
  const o = audio.createOscillator(),
    v = audio.createGain(),
    t = audio.currentTime + delay;
  o.type = shape;
  o.frequency.setValueAtTime(hz, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  v.gain.setValueAtTime(0.00001, t);
  v.gain.linearRampToValueAtTime(Math.max(0.00001, amp * (music ? save.music : save.fx) * (music && t < roadAudio?.talkUntil ? .38 : 1)), t + 0.008);
  v.gain.exponentialRampToValueAtTime(0.00001, t + dur);
  o.connect(v).connect(audio.destination);
  if (!music) v.connect(echo);
  o.start(t);
  o.stop(t + dur + 0.01);
}
function noise(dur, amp, pan = 0, music = false) {
  if (!audio) return;
  const o = audio.createBufferSource(),
    v = audio.createGain(),
    t = audio.currentTime;
  o.buffer = buffer;
  v.gain.setValueAtTime(Math.max(0.00001, amp * (music ? save.music : save.fx) * (music && t < roadAudio?.talkUntil ? .38 : 1)), t);
  v.gain.exponentialRampToValueAtTime(0.00001, t + dur);
  const p = audio.createStereoPanner();
  p.pan.value = clamp(pan, -1, 1);
  o.connect(v).connect(p).connect(audio.destination);
  o.start(t);
  o.stop(t + dur);
}
// Each horn has its own diaphragm spectrum and timing. Two slightly staggered
// trumpets sound together in the city, while the air horn plays three calls.
const hornParts = {
  0: [[400, 0, .42], [503, .013, .39]],
  1: [[330, 0, .24], [415, .263, .22], [277, .51, .39]],
  2: [[523, 0, .138], [523, .202, .165]],
  chase: [[305, 0, .21], [381, .01, .20], [305, .3, .17], [381, .31, .16]],
};
const hornSpectra = {
  0: [0, 1, .66, .48, .28, .39, .16, .09, .07, .04],
  1: [0, .65, 1, .83, .54, .42, .32, .26, .17, .09, .06, .04],
  2: [0, 1, .29, .65, .16, .23, .11, .06],
};
function honk(kind = save.horn) {
  if (!audio || !save.fx || document.hidden) return;
  const t = audio.currentTime, out = audio.createGain();
  const air = kind === 1, warning = kind === 'chase';
  const spectrum = hornSpectra[kind] || hornSpectra[0];
  const wave = audio.createPeriodicWave(new Float32Array(spectrum.length), new Float32Array(spectrum));
  out.gain.value = save.fx * (air ? .42 : kind === 2 ? .26 : warning ? .15 : .21);
  out.connect(audio.destination);
  if (state === 'play') out.connect(echo);
  // A new preview replaces the old one. Duel riders can sound independently.
  const channel = state !== 'play' ? 'garage' : warning ? 'warning' : g.driver || 'diana';
  activeHorns.get(channel)?.gain.setTargetAtTime(0, t, .008);
  activeHorns.set(channel, out);
  const parts = hornParts[kind] || hornParts[0];
  let remaining = parts.length;
  for (const [hz, delay, duration] of parts) {
    const start = t + delay, end = start + duration;
    const reed = audio.createOscillator(), level = audio.createGain();
    reed.setPeriodicWave(wave);
    reed.frequency.setValueAtTime(hz * (air ? .93 : .964), start);
    reed.frequency.exponentialRampToValueAtTime(hz * 1.006, start + (air ? .043 : .016));
    reed.frequency.linearRampToValueAtTime(hz * .997, end);
    reed.frequency.exponentialRampToValueAtTime(hz * .966, end + .05);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(1, start + (air ? .035 : .011));
    level.gain.linearRampToValueAtTime(.84, start + .062);
    level.gain.linearRampToValueAtTime(.89, end);
    level.gain.exponentialRampToValueAtTime(.001, end + (air ? .12 : .068));
    reed.connect(level).connect(out);
    reed.onended = () => {
      if (--remaining) return;
      out.disconnect();
      if (activeHorns.get(channel) === out) activeHorns.delete(channel);
    };
    reed.start(start);
    reed.stop(end + .13);

    // A short filtered breath or contact rasp precedes the sustained note.
    const breath = audio.createBufferSource(), band = audio.createBiquadFilter(), hiss = audio.createGain();
    breath.buffer = buffer;
    band.type = 'bandpass';
    band.frequency.value = hz * (air ? 4 : 6);
    band.Q.value = 1.4;
    hiss.gain.setValueAtTime(0, start);
    hiss.gain.linearRampToValueAtTime(air ? .42 : .24, start + .004);
    hiss.gain.exponentialRampToValueAtTime(air ? .071 : .022, start + .056);
    hiss.gain.exponentialRampToValueAtTime(.001, end + .03);
    breath.connect(band).connect(hiss).connect(out);
    breath.start(start, delay);
    breath.stop(end + .04);
  }
}
// A short, panned filtered sweep follows a car passing the rider.
function flyBy(dx, speed) {
  if (!audio || !save.fx) return;
  const source = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    gain = audio.createGain();
  const pan = audio.createStereoPanner(),
    t = audio.currentTime,
    velocity = clamp(speed / 85, 0.1, 1.5);
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.Q.value = 0.95;
  filter.frequency.setValueAtTime(680 + velocity * 1700, t);
  filter.frequency.exponentialRampToValueAtTime(200, t + 0.36);
  pan.pan.setValueAtTime(clamp(dx, -1, 1), t);
  pan.pan.linearRampToValueAtTime(0.19 * Math.sign(dx), t + 0.37);
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(save.fx * (0.19 + velocity * 0.4), t + 0.034);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.37);
  source.connect(filter).connect(gain).connect(pan).connect(audio.destination);
  source.start(t);
  source.stop(t + 0.39);
}
function turboSound() {
  tone(98, 0.55, 0.23, 'sawtooth', 0, 620);
  tone(330, 0.82, 0.105, 'triangle', 0.09, 1640);
  noise(0.46, 0.16);
  flyBy(0.7, 103);
  flyBy(-0.7, 103);
}
function stationBeat(n, d, root) {
  if (save.radio === 1) {
    const f = root * 2 ** ([0, 0, 3, 5, 0, 7, 5, 3][Math.floor(n / 2) % 8] / 12);
    if (n % 2 === 0) {
      for (const factor of [1, 1.5, 2]) tone(f * factor, d * 1.8, 0.088, 'sawtooth', 0, f * factor, true);
      tone(141, 0.16, 0.27, 'sine', 0, 31, true);
    }
    if (n % 4 === 2) noise(0.23, 0.17, 0, true);
    else noise(0.043, 0.04, 0.3, true);
    if (n % 8 === 5) tone(f * 4, d * 2, 0.078, 'square', 0, f * 4.45, true);
  } else {
    const melody = [0, 4, 7, 12, 7, 4, 2, 5, 9, 14, 9, 5, 7, 11, 14, 19, 12, 7];
    const f = root * 4 * 2 ** (melody[n % melody.length] / 12);
    if (n % 3 === 0) tone(root, 0.25, 0.25, 'triangle', 0, root, true);
    else
      for (const chord of [1, 1.25, 1.5])
        tone(root * 2 * chord, d * 0.8, 0.052, 'square', 0, root * 2 * chord, true);
    tone(f, d * 0.95, 0.12, 'triangle', 0, f * 1.008, true);
    if (n % 6 === 0) {
      tone(960, 0.19, 0.07, 'sine', 0, 960, true);
      tone(1470, 0.13, 0.04, 'sine', 0.055, 1450, true);
    }
  }
}

function sound() {
  if (!audio) return;
  const t = audio.currentTime,
    run = state === 'play',
    s = run ? g.speed : 0,
    stage = g?.i || 0,
    boost = run && (g.boost || g.friendTime || g.shortcut);
  if (state === 'play' && g !== announcedRace && audio.state === 'running' && !document.hidden) {
    announcedRace = g;
    if (g.t < 0 && save.radio !== 3 && save.music > 0)
      roadAudio?.play(stationCalls[stage] || 'race', save.music * 1.26, { speech: true, low: 4200, wait: .14 });
  }
  echoGain.gain.setTargetAtTime(run && tunnel() ? 0.45 : 0, t, 0.12);
  if (engineProfile !== save.bike) {
    engineProfile = save.bike;
    engine.type = ['square', 'triangle', 'sawtooth', 'sawtooth', 'sine'][save.bike];
    harmonic.type = ['triangle', 'square', 'triangle', 'square', 'sawtooth'][save.bike];
  }
  const ratio = run ? g.gear : 1;
  if (gear !== ratio && run) {
    shiftCut = t + 0.075;
    if (gear !== 0 && ratio > gear) {
      tone(126, 0.075, 0.1, 'triangle', 0, 49);
      noise(0.055, 0.047);
    }
    if (gear > ratio && save.bike >= 2) tone(120, 0.13, 0.19, 'sawtooth', 0.03, 36);
    gear = ratio;
  }
  const rpm = run ? g.rpm : 0;
  const pitch =
    ([37, 42, 33, 43, 54][save.bike] + rpm * [53, 91, 104, 126, 173][save.bike]) * (boost ? 1.12 : 1);
  engine.frequency.setTargetAtTime(
    pitch * (1 + 0.028 * Math.sin(t * 15) * (g?.damage || 0)) * (g?.airborne ? 1.17 : 1),
    t,
    0.025,
  );
  harmonic.frequency.setTargetAtTime(pitch * [1.003, 2.01, 1.51, 2.04, 3.001][save.bike], t, 0.04);
  muffler.frequency.setTargetAtTime(175 + save.exhaust * 130 + rpm * 740 + (boost ? 380 : 0), t, 0.035);
  const velocity = clamp(s / 86, 0, 1.5);
  volume.gain.setTargetAtTime(
    run && !document.hidden
      ? save.motor * (0.14 + velocity * 0.09 + (boost ? 0.045 : 0)) * (t < shiftCut ? 0.42 : 1)
      : 0,
    t,
    0.022,
  );
  windBand.frequency.setTargetAtTime(310 + velocity * 1800 + (boost ? 620 : 0), t, 0.06);
  windPan.pan.setTargetAtTime(run ? clamp(g.lean * 0.28 + Math.sin(t * 4) * 0.09, -1, 1) : 0, t, 0.12);
  const spray = g?.weather === 'storm' ? 0.063 : g?.weather === 'rain' ? 0.033 : 0;
  windVolume.gain.setTargetAtTime(
    run && !document.hidden
      ? save.fx * (velocity * velocity * 0.19 + (boost ? 0.044 : 0) + spray) * (tunnel() ? 0.45 : 1)
      : 0,
    t,
    0.09,
  );
  if (t < nextBeat || state === 'paused' || state === 'replay' || document.hidden) return;
  if (save.radio === 3) return;
  const interval = 30 / (run ? tracks[stage][8] + (boost ? 24 : g.rage * 0.09) : 105);
  nextBeat = t + interval;
  const n = beat++ % 32,
    root = [55, 65.41, 49, 58.27, 61.74, 51.91, 46.25, 55][stage];
  if (save.radio === 1 || save.radio === 2) {
    stationBeat(n, interval, root);
    return;
  }
  // Shift the ninths and fifths with the region, boosted races add a fast echo.
  const pattern = [
    [0, 7, 12, 10, 3, 7, 15, 12],
    [0, 2, 3, 7, 10, 7, 3, 2],
    [12, 7, 3, 0, 7, 12, 14, 15],
    [0, 5, 7, 12, 14, 12, 10, 5],
    [7, 10, 12, 7, 0, 3, 5, 3],
    [0, 4, 7, 9, 7, 11, 9, 4],
    [0, 3, 7, 10, 12, 7, 3, 5],
    [0, 12, 10, 7, 15, 12, 7, 3],
  ][stage];
  if (boost)
    tone(
      root * 6 * 2 ** (pattern[n % 8] / 12),
      interval * 0.56,
      0.038,
      'triangle',
      interval * 0.46,
      root * 5,
      true,
    );
  const bass = root * 2 ** ([0, -4, -2, 3, 0, 3, 5, -2][(Math.floor(n / 8) + stage) % 8] / 12);
  if (n % 2 === 0) tone(132, 0.16, 0.37, 'sine', 0, 38, true);
  if (n % 4 === 2) noise(0.19, 0.11, 0, true);
  else noise(0.045, 0.04, 0, true);
  tone(bass * (n % 4 === 3 ? 2 : 1), interval * 1.55, 0.21, 'triangle', 0, bass, true);
  if (n % 8 === 0)
    for (let r of [2, 3, 4]) tone(bass * r, interval * 7, 0.035, 'sawtooth', 0, bass * r, true);
  if (n % 2 === 1 || boost)
    tone(
      bass * 4 * 2 ** (pattern[(Math.floor(n / 2) + stage) % 8] / 12),
      interval * 1.25,
      0.065,
      boost ? 'square' : 'triangle',
      0,
      bass * 4,
      true,
    );
}

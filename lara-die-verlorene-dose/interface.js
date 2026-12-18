import { command, orders } from './companion.js';
import { chapters, discovery, collectionSize, lastChapter } from './expedition.js';
import { target, hint, combine, label, relicName, inscription } from './puzzles.js';
import { choices } from './stage.js';
import { available, nearby, recover, heal } from './simulation.js';
export const $ = (id) => document.getElementById(id);
export const time = (n) => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
const btn = (id, text, extra = '') => '<button data-act="' + id + '" ' + extra + '>' + text + '</button>';
const cats = ['Ausrüstung', 'Schlüssel & Rätsel', 'Artefakte', 'Vorräte', 'Tagebuch & Karte'];
const gear = {
  key: ['Sternenschlüssel', 'Öffnet die Sicherung am dritten Mechanismus.', 'Westkammer im ersten Saal'],
  compass: ['Kompass', 'Blendet Kurs und Ziel ein oder aus.', 'Dianas Handschuhfach'],
  lamp: ['Stirnlampe', 'Schaltet den Lichtkegel ein oder aus.', 'Expeditionskiste'],
  hook: ['Seil & Kletterhaken', 'Verankert sich mit E an Seilen, Leitern und Kletterwänden.', 'Kletterhalle'],
  book: ['Tagebuch', 'Ziele, Notizen und Hinweise.', 'Laras Schreibtisch'],
  map: ['Expeditionskarte', 'Zeigt deinen Standort und die Wege durch das Gebiet.', 'Teds Karton'],
  small: ['Kleines Verbandspäckchen', 'Heilt 35 Gesundheitspunkte.', 'Martins Proviant'],
  big: ['Grosses Erste-Hilfe-Paket', 'Stellt die Gesundheit vollständig wieder her.', 'Bordapotheke'],
  cog: ['Bronzerad', 'Passend zum Uhrwerk.', 'Mechanikerkiste'],
  half: ['Linke Siegelhälfte', 'Eine Kerbe zeigt nach Osten.', 'Westflügel'],
  half2: ['Rechte Siegelhälfte', 'Eine Kerbe zeigt nach Westen.', 'Ostflügel'],
  seal: ['Siegel der Neun', 'Setze es auf den Sockel.', 'Beide Flügel'],
};
const finds = [
  'Eine Gräte aus reinem Gold.',
  'Das älteste bekannte Dosenpfand.',
  'Die Statue eines heiligen Katers.',
  'Eine sehr frühe Form des Burgers.',
  'Die letzte Notiz einer früheren Expedition.',
];
export function bag(g) {
  const s = g.s,
    list = [];
  const add = (kind, qty = 1) =>
    list.push({
      kind,
      name: gear[kind][0] + (qty > 1 ? ' × ' + qty : ''),
      description: gear[kind][1],
      origin:
        kind === 'key' && g.level.custom
          ? ['Hohler Stamm', 'Hafenkran', 'Bremsrad', 'Messkasten', 'Wiegebuch', 'Waage der Seelen'][s.id - 9]
          : gear[kind][2],
    });
  switch (g.cat) {
    case 0:
      ['compass', 'lamp', 'hook'].forEach((k) => add(k));
      break;
    case 1:
      for (const a of s.locks)
        if (!a.done) {
          if (a.key) add('key');
          if (a.cog) add('cog');
          if (a.seal) add('seal');
          else {
            if (a.half) add('half');
            if (a.half2) add('half2');
          }
        }
      break;
    case 2:
      for (const i of [...g.profile.collection].sort((a, b) => a - b))
        list.push({
          kind: 'relic' + (i % 5),
          name: relicName(i),
          description: inscription(i)?.[1] ?? finds[i % 5],
          origin: chapters[1 + Math.floor(i / 5)][0],
          i,
        });
      break;
    case 3:
      if (s.small) add('small', s.small);
      if (s.big) add('big', s.big);
      break;
    case 4:
      add('book');
      add('map');
      break;
  }
  return list;
}
function map(g) {
  const c = $('plan').getContext('2d'),
    l = g.level,
    s = g.s;
  const bodies = l.walls.filter((b) => !b.noMap && !b.disabled && b.type !== 'roof');
  const bounds = (axis, size) => [
    Math.min(...bodies.map((b) => b[axis] - b[size] / 2)),
    Math.max(...bodies.map((b) => b[axis] + b[size] / 2)),
  ];
  const [west, east] = bounds('x', 'w'),
    [south, north] = bounds('z', 'd');
  const scale = l.custom
    ? Math.min(404 / (east - west), 550 / (north - south))
    : l.id >= 9
      ? 5.22
      : l.id
        ? 6
        : 9;
  c.resetTransform();
  c.clearRect(0, 0, 436, 658);
  const point = (x, z) =>
    l.custom
      ? [218 + (x - (west + east) / 2) * scale, 330 - (z - (north + south) / 2) * scale]
      : [218 + x * scale, 633 - z * scale];
  c.fillStyle = '#663d26';
  c.textAlign = 'center';
  c.font = '24px Georgia';
  c.fillText('✧   N   ✧', 218, 24);
  function rect(b, col) {
    const [x, y] = point(b.x, b.z);
    c.fillStyle = col;
    c.fillRect(x - (b.w * scale) / 2, y - (b.d * scale) / 2, b.w * scale, b.d * scale);
  }
  if (l.custom) {
    const y = s.p.y,
      isWall = (b) => ['wall', 'gate', 'lintel', 'statue', 'block'].includes(b.type);
    const floors = bodies.filter((b) => !isWall(b)).sort((a, b) => Math.abs(b.top - y) - Math.abs(a.top - y));
    for (const b of floors) if (Math.abs(b.top - y) < 2.3 || b.slope) rect(b, '#8366387a');
    for (const b of l.pools) if (b.y > y - 1.3) rect(b, '#2c778fa1');
    for (const b of bodies)
      if (isWall(b) && b.base < y + 1.6 && b.top > y + 0.28)
        rect(b, b.type === 'gate' ? '#b43725' : '#573b24');
    c.font = 'bold 15px Georgia';
    c.fillStyle = '#553116';
    c.fillText('Höhe ' + y.toFixed(1).replace('.', ',') + ' m  ·  aktuelle Ebene', 218, 620);
    for (const a of l.areas)
      if (s.areas.includes(a.name) && y >= (a.minY ?? -Infinity) && y <= (a.maxY ?? Infinity)) {
        c.fillText(a.name, ...point(a.x, a.z), Math.max(55, Math.min(a.w * scale, 115)));
      }
  } else {
    for (const b of l.walls) if (b.top <= 0) rect(b, '#937b4c40');
    for (const b of l.pools) rect(b, l.id === 4 && b.y < -2 ? '#937b4c33' : '#38727688');
    for (const b of l.walls)
      if (b.top > 0 && b.base < 3 && !(b.type === 'gate' && b.lift > 0.5))
        rect(b, b.type === 'gate' ? '#952c1f' : b.type === 'wall' ? '#624428' : '#78491759');
  }
  for (const o of l.items)
    if (
      (!l.custom || Math.abs(o.y - s.p.y) < 2.3) &&
      s.marker &&
      !['relic', 'panel', 'key', 'cache'].includes(o.kind) &&
      available(g, o)
    ) {
      const [x, y] = point(o.x, o.z);
      c.fillStyle = '#895224';
      c.font = '19px Georgia';
      c.fillText('◆', x, y + 6);
    }
  for (const b of l.climbs) {
    c.fillStyle = '#18705c';
    c.fillText('≡', ...point(b.x, b.z));
  }
  if (!l.id) {
    c.font = '14px DM';
    for (const a of l.areas) c.fillText(a.name, ...point(a.x, a.z));
  } else if (!l.custom) {
    c.font = 'bold 19px Georgia';
    for (let i = 0; i < 3; i++) c.fillText('0' + (i + 1), ...point(l.id === 4 ? -29 : -19, l.areas[i].z));
    if (l.id === 4) {
      c.font = 'bold 14px Georgia';
      for (const [k, x, z, name] of [
        [0, -28, 28, 'West'],
        [2, 28, 47, 'Ost'],
      ]) {
        const open = l.gates.find((b) => b.channel && b.k === k).lift > 0.5;
        c.fillStyle = open ? '#18705c' : '#952c1f';
        c.fillText(name + (open ? ' offen' : ' zu'), ...point(x, z));
      }
    }
  }
  c.fillStyle = '#245953';
  c.beginPath();
  c.arc(...point(s.ted.x, s.ted.z), 5, 0, Math.PI * 2);
  c.fill();
  c.translate(...point(s.p.x, s.p.z));
  c.rotate(s.yaw);
  c.beginPath();
  c.moveTo(0, -14);
  c.lineTo(9, 10);
  c.lineTo(0, 6);
  c.lineTo(-9, 10);
  c.closePath();
  c.fillStyle = '#b5311e';
  c.fill();
  c.stroke();
}
export function menu(g) {
  $('chosen').textContent = choices[g.index][1];
  $('dots').innerHTML = choices
    .map(([key, name], j) =>
      btn('select' + j, '', 'aria-label="' + name + '" class="' + (j === g.index ? 'on' : '') + '"')
    )
    .join('');
  g.wheel.set(choices.map((v) => v[0]));
}
export function show(g, mode) {
  g.mode = mode;
  g.clear();
  document.body.dataset.mode = mode;
  $('menu').hidden = $('tools').hidden = mode !== 'menu';
  $('hud').hidden = mode !== 'play';
  $('film').hidden = mode !== 'film';
  const out = $('overlay');
  out.hidden = ['play', 'film', 'menu'].includes(mode);
  out.className = '';
  out.innerHTML = '';
  if (mode === 'menu') {
    menu(g);
    return;
  }
  if (out.hidden) return;
  const s = g.s,
    meta = chapters[s?.id || 0];
  let tag = 'Expeditionstagebuch',
    title = '',
    content = '',
    footer = btn('back', 'Zurück');
  const list = (rows) => '<div class="list">' + rows.join('') + '</div>';
  const p = (t) => '<p>' + t + '</p>';
  switch (mode) {
    case 'pause':
      title = meta[0];
      tag = 'Pause · ' + time(s.time);
      content =
        p(target(g)) +
        list([
          btn('resume', 'Weiterspielen'),
          btn('inventory', 'Rucksack'),
          btn('ted', 'Ted rufen · T'),
          btn('book', 'Tagebuch & Karte'),
          btn('save', 'Speichern & Laden'),
          btn('settings', 'Einstellungen & Steuerung'),
          btn('recover', 'Zum Kontrollpunkt'),
        ]);
      footer = btn('menu', 'Hauptmenü');
      break;
    case 'ted':
      tag = 'Begleiter · ' + orders[s.ted.mode];
      title = 'General Ted';
      content =
        list(
          Object.entries(orders).map(([key, label], i) =>
            btn('order-' + key, i + 1 + ' · ' + label, s.ted.mode === key ? 'class="selected"' : '')
          )
        ) +
        p(
          'Lass Ted nahe Funde und Türen untersuchen. Zeige ihm zuerst den kleinen Durchlass, wenn er die Pfotenplatte bedienen soll.'
        );
      footer = btn('resume', 'Zurück');
      break;
    case 'settings':
      tag = 'Expeditionsausrüstung';
      title = 'Einstellungen';
      content =
        list([
          btn('quality', 'Grafik · ' + ['Retro', 'Ausgewogen', 'Hoch'][g.profile.quality]),
          btn('assist', 'Greifhilfe · ' + (g.profile.assist ? 'An' : 'Aus')),
          btn('sound', 'Ton · ' + (g.profile.muted ? 'Aus' : 'An')),
        ]) +
        p(
          'WASD bewegen · Maus ziehen oder Pfeiltasten zum Umsehen · Shift sprinten · Leertaste springen und hochziehen · E benutzen oder halten zum Greifen · Strg langsam gehen und loslassen.'
        ) +
        p(
          'R rollen · T Ted rufen · 1–4 Befehle · C kriechen oder tauchen · Leertaste auftauchen · Q Lichtblitz · F Stirnlampe · I Rucksack · Tab Karte · H Hinweis · Esc Pause.'
        ) +
        p(
          'Gamepad · Sticks bewegen und umsehen, A springen, X greifen, B tauchen, Y Rucksack, LB loslassen, RB sprinten, L3 rollen, R3 Ted, Start Pause.'
        );
      break;
    case 'save':
    case 'load': {
      title = mode === 'save' ? 'Speichern & Laden' : 'Spielstände';
      let rows = [];
      for (let j = 0; j <= 3; j++) {
        const save = g.read(j);
        rows.push(
          '<div class="row">' +
            btn(
              'load' + j,
              (j ? 'Platz ' + j : 'Automatisch') +
                ' · ' +
                (save ? chapters[save.id][0] + ' · ' + time(save.time) : 'Leer'),
              save ? '' : 'disabled'
            ) +
            (j && mode === 'save' ? btn('write' + j, 'Speichern') : '') +
            '</div>'
        );
      }
      content = list(rows) + p(g.status || 'Spielstände bleiben in diesem Browser.');
      break;
    }
    case 'chapters':
      out.className = 'chronicle';
      title = 'Kapitelauswahl';
      tag = 'Chronik der Reise';
      content = list(
        chapters
          .slice(1)
          .map(([name], i) =>
            btn(
              'level' + (i + 1),
              String(i + 1).padStart(2, '0') +
                '  ·  ' +
                name +
                (i + 1 <= g.profile.unlocked
                  ? '<small>' +
                    g.profile.collection.filter((v) => Math.floor(v / 5) === i).length +
                    ' / 5</small>'
                  : ''),
              i + 1 > g.profile.unlocked ? 'disabled' : ''
            )
          )
      );
      break;
    case 'inventory': {
      out.className = 'inventory';
      const items = (g.items = bag(g)),
        a = items[g.item];
      const shown =
        items.length > 7
          ? Array.from({ length: 7 }, (_, j) => items[(g.item + j - 3 + items.length) % items.length])
          : items;
      g.wheel.set(shown.map((i) => i.kind));
      g.selected = items.length > 7 ? 3 : g.item;
      let page =
        '<div class="cats">' +
        (g.collection
          ? '<h3>Artefakte · ' + items.length + ' / ' + collectionSize + '</h3>'
          : cats.map((name, i) => btn('cat' + i, name, g.cat === i ? 'class="selected"' : '')).join('')) +
        '</div><div id="display"></div>';
      page +=
        '<div class="panel"><div class="row">' +
        btn('prev', '‹', 'class="arrow" aria-label="Vorheriger Gegenstand"') +
        '<h3>' +
        (a ? a.name : 'Noch leer') +
        '</h3>' +
        btn('next', '›', 'class="arrow" aria-label="Nächster Gegenstand"') +
        '</div>';
      if (a) {
        let text = a.description;
        if (g.inspect) {
          if (a.i != null) text = discovery[1 + Math.floor(a.i / 5)];
          else if (a.kind.startsWith('half'))
            text = 'Im Bruch ist eine halbe Sonne eingeritzt. Beide Hälften ergeben das Siegel.';
          else if (a.kind === 'cog' || a.kind === 'compass') text = target(g);
          else text += ' · Zum Drehen ziehen oder R drücken.';
        }
        page += p(g.status || text) + '<div class="overline">' + a.origin + '</div>';
      } else
        page += p(
          g.cat === 2
            ? 'Halte Ausschau nach goldenem Schimmer in verborgenen Nischen.'
            : 'Hier landen deine nächsten Funde.'
        );
      page +=
        '<div class="actions">' +
        (a
          ? btn('inspect', g.inspect ? 'Übersicht' : 'Untersuchen') +
            btn('rotate', 'Drehen') +
            (g.cat !== 2
              ? btn(
                  a.kind.startsWith('half') ? 'combine' : 'use',
                  a.kind.startsWith('half') ? 'Kombinieren' : 'Benutzen'
                )
              : '')
          : '') +
        btn('back', 'Zurücklegen') +
        '</div></div>';
      out.innerHTML = page;
      return;
    }
    case 'book': {
      out.className = 'paper';
      title = meta[0];
      tag = 'Feldnotizen · ' + (g.page + 1) + ' / 3';
      const n = g.page;
      const text =
        n === 0
          ? '<b>Mein nächstes Ziel</b>' + p(target(g)) + p(g.help || '') + btn('hint', 'Hinweis · H')
          : n === 1
            ? p(s.id ? discovery[s.id] : 'Der lose Buchrücken sitzt im Westflügel.') +
              p(
                s.id
                  ? 'Geheimnisse · ' +
                      s.found.length +
                      '/5' +
                      (s.id < 9 ? (s.cache ? ' · Geheimfach geöffnet' : ' · Geheimfach verborgen') : '')
                  : 'Bestzeit · ' + (g.profile.best?.toFixed(2) || '—') + ' s'
              ) +
              p(s.areas.join(' · ')) +
              p(s.seen.length ? 'Am Rand steht „' + (g.noted || 'Die Pfote weist den Weg.') + '“' : '')
            : p(
                'Goldene Kanten mit E greifen, mit A und D hangeln, mit Leertaste hochziehen. Am Rand mit E hinunterlassen.'
              ) +
              p(
                'T für Ted, 1–4 für Befehle. R zum Ausweichen. C zum Tauchen. Mit Q hältst du Wächter kurz auf Abstand. Bei Reliefs A oder D wählen und mit E bestätigen.'
              );
      content =
        '<div class="pages"><div>' +
        text +
        '</div><div><canvas id="plan" width="436" height="658"></canvas><div class="overline">● Ted · ≡ Aufstieg · Ziele per Kompass</div></div></div>';
      footer =
        btn('prev', '‹ Zurückblättern') + btn('resume', 'Schliessen') + btn('next', 'Weiterblättern ›');
      break;
    }
    case 'report':
      out.className = 'paper';
      title = meta[0];
      tag =
        s.id === lastChapter
          ? 'Expedition abgeschlossen'
          : 'Kapitel ' + String(s.id).padStart(2, '0') + ' abgeschlossen';
      content =
        '<div class="pages"><div>' +
        p(discovery[s.id]) +
        p(s.id === lastChapter ? 'Den Karton durfte Ted behalten.' : 'Weiter nach ' + chapters[s.id + 1][0]) +
        (s.id < lastChapter && (!s.small || !s.big)
          ? p('Martin füllt die leeren Verbandsfächer vor der Weiterreise auf.')
          : '') +
        '</div><div>' +
        [
          'Zeit · ' + time(s.time),
          'Geheimnisse · ' + s.found.length + ' / 5' + (s.cache ? ' + Geheimfach' : ''),
          'Artefakte der Expedition · ' + g.profile.collection.length + ' / ' + collectionSize,
          'Rätsel · ' + s.locks.filter((a) => a.done).length + ' / 3',
          'Hinweise · ' + s.used,
          'Gebiete · ' + s.areas.length + ' / ' + g.level.areas.length,
        ]
          .map((t) => '<span>' + t + '</span>')
          .join('') +
        '</div></div>';
      footer =
        btn('menu', 'Hauptmenü') +
        (s.id < lastChapter ? btn('continue', 'Weiterreisen') : btn('villa', 'Zur Schatzkammer'));
      break;
  }
  out.innerHTML =
    '<div class="panel"><div class="overline">' +
    tag +
    '</div><h3>' +
    title +
    '</h3>' +
    content +
    '<div class="actions">' +
    footer +
    '</div></div>';
  if (mode === 'book') map(g);
}
export function hud(g) {
  const s = g.s,
    p = s.p;
  function set(id, str) {
    const el = $(id);
    el.hidden = !str;
    if (el.textContent !== str) el.textContent = str;
  }
  const a = s.locks.find((a) => a.time > 0);
  $('glyphPad').hidden = g.near?.kind !== 'symbols';
  set('area', a || s.marker || s.race ? '' : g.shot?.opening ? chapters[s.id][0] : g.area?.name || '');
  set('message', g.notice?.text || '');
  set(
    'action',
    g.shot
      ? 'Überspringen'
      : p.hang
        ? 'Leertaste · Hochziehen'
        : p.climb
          ? 'W / S · Klettern'
          : g.near
            ? 'E  ·  ' + label(g, g.near)
            : ''
  );
  set(
    'bearing',
    a
      ? 'Sanduhr · ' + a.time.toFixed(1)
      : s.race
        ? 'Parcours · ' + s.race.toFixed(2) + ' s · ' + s.flags.length + '/3'
        : s.marker
          ? ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'][((Math.round((s.yaw * 4) / Math.PI) % 8) + 8) % 8] +
            '  ·  ' +
            target(g)
          : ''
  );
  $('health').hidden = !(p.strain > 0 || p.hp < 31 || g.level.traps.some((b) => distanceTo(p, b) < 4));
  $('air').hidden = !p.dive;
  $('air').classList.toggle('low', p.air < 26);
  $('health').firstElementChild.style.width = p.hp + '%';
  $('air').firstElementChild.style.width = p.air + '%';
  $('pickup').hidden = !g.pick;
  if (g.pick)
    $('pickup').lastElementChild.textContent =
      (g.pick.kind.startsWith('relic') ? 'Geheimnis entdeckt · ' : '') + g.pick.title;
}
function distanceTo(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
export function action(g, act) {
  const mode = g.mode,
    s = g.s,
    p = s?.p;
  g.audio.init();
  g.status = '';
  g.sound('clink');
  if (act === 'fullscreen') {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
    return;
  }
  if (act === 'sound') {
    g.profile.muted = !g.profile.muted;
    g.store();
    if (mode === 'settings') show(g, mode);
    return;
  }
  if (act === 'prev' || act === 'next') {
    const d = act === 'prev' ? -1 : 1;
    if (mode === 'menu') {
      g.index = (g.index + d + 7) % 7;
      menu(g);
    }
    if (mode === 'inventory' && g.items.length) {
      g.item = (g.item + d + g.items.length) % g.items.length;
      g.spin = 0;
      show(g, mode);
    }
    if (mode === 'book') {
      g.page = (g.page + d + 3) % 3;
      show(g, mode);
    }
    return;
  }
  if (act.startsWith('select')) {
    g.index = +act.slice(6);
    menu(g);
    return;
  }
  if (act === 'choose') act = ['new', 'load', 'chapters', 'collection', 'villa', 'settings', 'home'][g.index];
  if (act === 'ted') {
    show(g, 'ted');
    return;
  }
  if (act.startsWith('order-')) {
    command(g, act.slice(6));
    show(g, 'play');
    return;
  }
  if (act === 'hit') {
    if (g.shot) g.shot = null;
    else g.tap(p.hang ? 'Space' : 'KeyE');
    return;
  }
  if (act === 'skip') {
    g.skip();
    return;
  }
  if (act === 'new') {
    g.begin(1);
    g.movie('intro');
    return;
  }
  if (act === 'home') {
    location.href = '../index.html';
    return;
  }
  if (act === 'menu') {
    if (mode === 'pause') g.save();
    g.home();
    return;
  }
  if (act === 'villa') {
    g.begin(0);
    return;
  }
  if (act === 'continue') {
    g.begin(s.id + 1, s);
    return;
  }
  if (act.startsWith('level')) {
    g.begin(+act.slice(5));
    return;
  }
  if (/^load\d/.test(act)) {
    const state = g.read(+act.at(-1));
    if (state) g.begin(state.id, null, state);
    return;
  }
  if (act.startsWith('write')) {
    g.status = g.save(+act.at(-1)) ? 'Spielstand gespeichert.' : 'Speichern ist im Browser gesperrt.';
    show(g, 'save');
    return;
  }
  if (act === 'settings' || act === 'load' || act === 'chapters' || act === 'save') {
    g.from = mode;
    show(g, act);
    return;
  }
  if (act === 'assist' || act === 'quality') {
    if (act === 'assist') g.profile.assist = !g.profile.assist;
    else g.profile.quality = (g.profile.quality + 1) % 3;
    g.store();
    g.resize();
    show(g, mode);
    return;
  }
  if (act === 'back') {
    if (mode === 'pause' || mode === 'book' || mode === 'ted') act = 'resume';
    else if (mode === 'inventory') {
      if (g.collection) {
        g.home();
        return;
      }
      act = 'resume';
    } else if (mode === 'report') {
      g.home();
      return;
    } else {
      show(g, g.from || 'menu');
      return;
    }
  }
  if (act === 'pause' || act === 'resume') {
    show(g, act === 'pause' ? 'pause' : 'play');
    return;
  }
  if (act === 'recover') {
    recover(g);
    show(g, 'play');
    return;
  }
  if (act === 'inventory' || act === 'collection') {
    g.collection = act === 'collection';
    g.cat = g.collection ? 2 : 0;
    g.item = g.spin = 0;
    g.inspect = false;
    show(g, 'inventory');
    return;
  }
  if (act.startsWith('cat')) {
    g.cat = +act.at(-1);
    g.item = g.spin = 0;
    g.inspect = false;
    show(g, 'inventory');
    return;
  }
  if (act === 'inspect') {
    g.inspect = !g.inspect;
    show(g, mode);
    return;
  }
  if (act === 'rotate') {
    g.spin += Math.PI / 3;
    return;
  }
  if (act === 'book' || act === 'hint') {
    g.page = 0;
    g.help = act === 'hint' ? hint(g) : '';
    if (g.help) s.used++;
    g.sound('paper');
    show(g, 'book');
    return;
  }
  if (act === 'combine') {
    g.status = combine(g) ? 'Siegel der Neun zusammengesetzt.' : 'Die zweite Hälfte fehlt noch.';
    g.item = 0;
    show(g, mode);
    return;
  }
  if (act === 'use') {
    const kind = g.items[g.item]?.kind;
    if (kind === 'map' || kind === 'book') {
      action(g, 'book');
      return;
    }
    if (kind === 'lamp') p.light = !p.light;
    if (kind === 'compass') s.marker = !s.marker;
    if (kind === 'small' || kind === 'big') {
      if (p.hp >= 100) {
        g.status = 'Lara ist unverletzt.';
        show(g, mode);
        return;
      }
      heal(g, kind);
    }
    if (kind === 'key') {
      g.status = 'Der Schlüssel entriegelt den dritten Mechanismus bei der Benutzung automatisch.';
      show(g, mode);
      return;
    }
    if (['seal', 'hook', 'cog'].includes(kind)) {
      const o = nearby(g);
      if (o?.kind !== { hook: 'climb', seal: 'combine', cog: 'gear' }[kind]) {
        g.status = 'Gehe näher an den passenden Mechanismus.';
        show(g, mode);
        return;
      }
      show(g, 'play');
      g.tap('KeyE');
      return;
    }
    show(g, 'play');
  }
}

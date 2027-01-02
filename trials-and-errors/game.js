(() => {
  'use strict';
  if (!window.TrialView) return;
  const D = TrialData,
    { tracks, levels, worlds, riders, bikes, medals, skills, arena } = D,
    P = TrialPhysics,
    V = TrialView,
    S = TrialSound,
    peak = S.createPeak();
  const $ = (id) => document.getElementById(id),
    ui = $('ui'),
    hud = $('hud');
  const pad = (n) => String(n).padStart(2, '0'),
    fmt = (t) =>
      t == null
        ? '– – : – – . – – –'
        : pad(Math.floor(t / 60)) +
          ':' +
          pad(Math.floor(t % 60)) +
          '.' +
          String(Math.floor(t * 1000 + 1e-6) % 1000).padStart(3, '0');
  const diff = (t) => (t > 0 ? '+' : '−') + Math.abs(t).toFixed(3) + ' s';
  const esc = (str) =>
    String(str).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  let toastHandle;
  function toast(s) {
    $('toast').textContent = s;
    $('toast').hidden = false;
    clearTimeout(toastHandle);
    toastHandle = setTimeout(() => ($('toast').hidden = true), 2400);
  }
  function load(key, fallback, version = 2) {
    try {
      return JSON.parse(localStorage.getItem('te.' + version + '.' + key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, data) {
    try {
      localStorage.setItem('te.2.' + key, JSON.stringify(data));
      return true;
    } catch {
      toast('Speicher nicht verfügbar. Der Spielstand bleibt in diesem Tab.');
      return false;
    }
  }
  // Copy a legacy value once and verify the write. On quota errors the
  // original remains readable and the in-memory copy still powers this tab.
  function migrate(key, fallback) {
    const existing = load(key, null);
    if (existing != null) return existing;
    const legacy = load(key, null, 1);
    if (legacy == null) return fallback;
    if (save(key, legacy)) {
      const copy = load(key, null);
      if (JSON.stringify(copy) === JSON.stringify(legacy)) return copy;
      toast('Spielstand nur in diesem Tab verfügbar.');
    }
    return legacy;
  }
  const prefs = Object.assign(
    { who: 0, bike: 0, paints: {}, sound: true, ghost: true, quality: 1, touch: false },
    migrate('settings', {})
  );
  const records = load('times', {}),
    clean = load('clean', {}),
    scores = load('skills', {}),
    career = migrate('career', {}),
    custom = migrate('custom', []),
    classic = load('times', {}, 1),
    oldSkills = load('skills', {}, 1);
  const stars = (w) => tracks.slice(w * 6, w * 6 + 6).filter((t) => records[t.id]?.star).length;
  const gear = () =>
    Number.isInteger(prefs.gear) && prefs.gear >= 0 && stars(prefs.gear) >= 3 ? prefs.gear : -1;
  const compatible = (r) => r?.physicsVersion === 2 && r.trackVersion === 2 && r.trackId === active.id;
  let inArchive = false,
    unlock = '',
    hintShown = false;
  function equip() {
    V.equip(gear());
  }

  function persist() {
    save('settings', prefs);
    S.set(prefs.sound);
    equip();
    document.body.classList.toggle('touch', prefs.touch || matchMedia('(pointer:coarse)').matches);
  }
  persist();
  V.resize(prefs.quality);
  const icons = {
    cup: 'M6 3h12v5c0 5-3 7-6 7s-6-2-6-7ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10',
    race: 'M4 22V3m0 1 5-1 7 2 5-1v10l-5 1-7-2-5 1m6-10v9m6-8v9M4 9l6-1 6 2 5-1',
    head: 'M2 14a10 10 0 1 1 19 4l-4 3H6l-3-4h12l3-6H3m4 6 2 4m4-10 1-1',
    tool: 'M14 7a5 5 0 0 0-6-5l3 3-3 3-4-3a5 5 0 0 0 6 7l9 9 3-3-9-9Zm1 0 4-4 2 2-4 4M8 15l-6 6',
    people: 'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 21c0-9 16-9 16 0M17 5a4 4 0 0 1 0 7m2 3q4 2 3 6',
    edit: 'M3 21l2-6L17 3l4 4L9 19ZM14 6l4 4M6 14l4 4m4 3h8',
    time: 'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 13l4-5M9 1h6m-3 0v3m7 2 2-2',
    gear: 'M9 3l1-2h4l1 3 3 1 2-1 2 4-2 2v4l2 2-2 4-3-1-2 1-1 3h-4l-1-3-3-1-2 1-2-4 2-2v-4L2 8l2-4 3 1ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    back: 'm10 5-7 7 7 7m-7-7h18',
    sound: 'M3 9h4l5-5v16l-5-5H3Zm13-1q4 4 0 8m3-11q7 7 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
    full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    error: 'M5 5l14 14M5 19 19 5',
    next: 'm4 12h16m-7-7 7 7-7 7',
    play: 'M6 3v18l15-9Z',
    up: 'm5 15 7-7 7 7',
  };
  const icon = (k) =>
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[k] + '"/></svg>';
  const btn = (a, txt, cl = 'secondary', extra = '') =>
    '<button class="' + cl + '" data-act="' + a + '" ' + extra + '>' + txt + '</button>';
  const back = (a = 'home') => btn(a, icon('back') + 'Zurück', 'back');
  const head = (pre, title, a = 'home') =>
    '<div class="header"><div><div class="kicker">' +
    pre +
    '</div><h1>' +
    title +
    '</h1></div>' +
    back(a) +
    '</div>';
  const opt = (a, title, val) => btn(a, title + '<b>' + val + '</b>', 'option');
  const pic = (i) => '<img alt="" src="../assets/cast/' + riders[i].id + '.webp">';
  const menu = [
    ['career', 'Karriere', 'cup'],
    ['quick', 'Schnelles Spiel', 'race'],
    ['rider', 'Fahrer', 'head'],
    ['garage', 'Garage', 'tool'],
    ['multi', 'Multiplayer', 'people'],
    ['editor', 'Streckeneditor', 'edit'],
    ['times', 'Bestzeiten', 'time'],
    ['options', 'Optionen', 'gear'],
    ['exit', 'Zurück', 'back'],
  ];
  const modes = {
    career: 'Karriere',
    single: 'Einzelstrecke',
    time: 'Zeitrennen',
    ghost: 'Bestzeit-Geist',
    trick: 'Trickmodus',
    local: 'Multiplayer',
    custom: 'Eigene Strecke',
    test: 'Probefahrt',
  };
  const paint = () => prefs.paints[prefs.bike] || bikes[prefs.bike].color;
  let page = '',
    mode = 'career',
    index = 0,
    world = 0,
    sel = 0,
    skill = null,
    players = [0, 1],
    turn = 0,
    results = [],
    originalWho;
  let active = null,
    sim = null,
    best = null,
    ghost = null,
    replay = null,
    prevRun = null,
    run = null,
    lag = 0,
    clock = 0,
    phase = 0,
    post = 0,
    notice = 0,
    space = 0,
    waiting = false,
    rank = -1,
    isRecord = false,
    score = 0;
  let keys = {},
    touch = new Map(),
    padPrev = [],
    padControl = [0, 0, 0];
  const clearInput = () => {
    keys = {};
    padControl = [0, 0, 0];
    touch.clear();
    space = 0;
    document.querySelectorAll('#touch .down').forEach((b) => b.classList.remove('down'));
  };
  function show(name, html = '', cl = 'screen') {
    page = name;
    document.body.dataset.screen = name;
    ui.innerHTML = cl ? '<main class="' + cl + '">' + html + '</main>' : html;
    ui.scrollTop = 0;
    hud.hidden = !['run', 'replay', 'finish'].includes(name);
    document.body.classList.toggle(
      'play',
      ['run', 'pause', 'finish', 'result', 'replay', 'handoff', 'confirm'].includes(name)
    );
    if (name !== 'run') clearInput();
    if (hud.hidden) {
      S.clearPeak(peak);
      S.update(null);
    }
  }
  function logo() {
    const el = $('logo');
    if (!el) return;
    const c = el.getContext('2d');
    c.clearRect(0, 0, 1200, 535);
    c.save();
    c.translate(126, 0);
    c.transform(1, -0.036, -0.208, 1, 0, 0);
    c.font = '800 360px Barlow,Impact,sans-serif';
    c.lineJoin = 'round';
    function word(t, x, y, w, color) {
      c.save();
      c.translate(x, y);
      c.scale(w / c.measureText(t).width, 1);
      c.strokeStyle = '#090b0e';
      c.lineWidth = 17;
      c.strokeText(t, 0, 0);
      c.fillStyle = color;
      c.fillText(t, 0, 0);
      c.restore();
    }
    word('TRIALS', 10, 270, 760, '#f4f3ed');
    word('&', 797, 270, 202, '#ff680d');
    word('ERRORS', 12, 516, 999, '#ff680d');
    c.fillStyle = '#eee';
    for (let i = 0; i < 3; i++) c.fillRect(1019 + i * 28, 337, 15, 177);
    c.restore();
    let seed = 753;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 5200; i++) {
      const x = rand() * 1200,
        y = rand() * 535;
      c.globalAlpha = rand() * 0.87;
      c.fillRect(x, y, rand() * 6, rand() * 4);
      if (i % 97 === 0) {
        c.strokeStyle = '#000';
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + rand() * 106, y - rand() * 65);
        c.lineWidth = rand() * 4;
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }
  function home() {
    if (originalWho != null) {
      prefs.who = originalWho;
      originalWho = null;
    }
    equip();
    inArchive = false;
    active = null;
    skill = null;
    sim = null;
    ghost = null;
    replay = null;
    phase = 0;
    show(
      'home',
      '<canvas class="logo" id="logo" width="1200" height="535" role="img" aria-label="TRIALS &amp; ERRORS"></canvas><nav class="nav" aria-label="Hauptmenü">' +
        menu
          .map(([a, title, k], i) =>
            btn(a, icon(k) + title + '<i class="slash"></i>', i === sel ? 'selected' : '')
          )
          .join('') +
        '</nav>' +
        '<div class="topbar">' +
        btn('rider', pic(prefs.who) + riders[prefs.who].name + ' <b>▾</b>', 'profile') +
        btn('sound', icon(prefs.sound ? 'sound' : 'mute'), '', 'aria-label="Ton umschalten"') +
        btn('full', icon('full'), '', 'aria-label="Vollbild"') +
        '</div>' +
        btn(
          'garage',
          '<div><small>Aktives Motorrad</small><strong>' + bikes[prefs.bike].name + '</strong></div>',
          'bikeLabel'
        ) +
        '<footer class="foot"><span><kbd>↑</kbd><kbd>↓</kbd> Navigieren</span><span><kbd>Enter</kbd> Auswählen</span><span><kbd>Esc</kbd> Zurück</span><i class="stripes"></i></footer>',
      'home'
    );
    document.fonts.load('800 360px Barlow').then(logo);
  }
  function highlight(i) {
    sel = (i + menu.length) % menu.length;
    document.querySelectorAll('.nav button').forEach((b, n) => b.classList.toggle('selected', n === sel));
  }
  ui.addEventListener('pointerover', (e) => {
    const b = e.target.closest('.nav button');
    if (b) highlight(menu.findIndex(([a]) => a === b.dataset.act));
  });
  function rider() {
    show(
      'rider',
      '<div class="stack">' +
        back() +
        '<div class="kicker">Team auswählen</div><h1>Fahrer</h1>' +
        riders
          .map((r, i) =>
            btn(
              'who:' + i,
              pic(i) +
                '<strong>' +
                r.name +
                '<small>' +
                ['Burgercrew', 'Rennteam', 'Werkstatt', 'Kommandant'][i] +
                '</small></strong>' +
                (i === prefs.who ? '✓' : ''),
              'choice ' + (i === prefs.who ? 'on' : '')
            )
          )
          .join('') +
        '<p>' +
        riders[prefs.who].info +
        '. Alle Fahrer haben dasselbe Fahrgewicht.</p>' +
        btn('home', 'Übernehmen', 'primary') +
        '</div>',
      'screen lite'
    );
  }
  function garage() {
    const b = bikes[prefs.bike];
    show(
      'garage',
      '<div class="stack">' +
        back() +
        '<div class="kicker">Garage &nbsp; / &nbsp; ' +
        pad(prefs.bike + 1) +
        ' — 06</div><div class="spread">' +
        btn('bike:-1', icon('back'), 'square', 'aria-label="Voriges Motorrad"') +
        '<h2>' +
        b.name +
        '</h2>' +
        btn('bike:1', icon('next'), 'square', 'aria-label="Nächstes Motorrad"') +
        '</div><p>' +
        b.info +
        '</p>' +
        [
          ['Gewicht', b.mass + ' kg', b.mass / 130],
          ['Leistung', Math.round(b.torque / 6.5) + ' / 100', b.torque / 650],
          ['0–10 m/s', b.sprint + ' s', 1.1 / Number(b.sprint.replace(',', '.'))],
          ['Federung', b.k / 1000 + ' kN/m', b.k / 22000],
          ['Grip', Math.round(b.grip * 70) + ' / 100', b.grip / 1.43],
        ]
          .map(
            ([n, v, f]) =>
              '<div class="stat"><span>' +
              n +
              ' &nbsp; <b>' +
              v +
              '</b></span><meter value="' +
              f +
              '"></meter></div>'
          )
          .join('') +
        '<div class="kicker">Lackierung</div><div class="row">' +
        [
          b.color,
          '#eeeeeb',
          '#ec2827',
          '#27c1c9',
          '#bdff28',
          '#875aff',
          ...D.paints.filter((_, i) => stars(i) === 6),
        ]
          .map((c, i) =>
            btn(
              'color:' + c,
              '',
              'swatch ' + (paint() === c ? 'on' : ''),
              'style="background:' + c + '" aria-label="Lack ' + (i + 1) + '"'
            )
          )
          .join('') +
        '</div>' +
        '<div class="kicker">Tour-Prämien</div><p>3 Sterne pro Welt für ein Extra, 6 für einen Lack. Sprint mit Vollgas und Gewicht vorn.</p>' +
        (D.rewards.some((_, i) => stars(i) >= 3)
          ? '<div class="row">' +
            btn('gear:-1', 'Ohne', gear() < 0 ? 'tab on' : 'tab') +
            D.rewards
              .map((v, i) => (stars(i) >= 3 ? btn('gear:' + i, v, gear() === i ? 'tab on' : 'tab') : ''))
              .join('') +
            '</div>'
          : '') +
        btn('home', 'Übernehmen', 'primary') +
        '</div>',
      'screen lite'
    );
  }
  function options() {
    show(
      'options',
      '<div class="stack">' +
        back() +
        '<h1>Optionen</h1>' +
        opt('sound', 'Ton', prefs.sound ? 'An' : 'Aus') +
        opt('ghost', prefs.clean ? 'Sauberste Fahrt' : 'Bestzeit-Geist', prefs.ghost ? 'An' : 'Aus') +
        opt('touch', 'Touch-Tasten', prefs.touch ? 'Immer' : 'Automatisch') +
        opt('quality', 'Grafik', prefs.quality === 1 ? 'Hoch' : 'Sparsam') +
        opt('full', 'Vollbild', icon('full')) +
        '<h3>Steuerung</h3><p>↑ / W Gas · ↓ / S Bremse<br>← / A zurücklehnen · → / D vorlehnen<br>R / ⌫ Checkpoint · Esc Pause<br>Leertaste 0,8 s halten für Neustart</p><p>Gamepad · RT Gas, LT Bremse, linker Stick für Balance, A zum Checkpoint, Start für Pause.</p></div>',
      'screen lite'
    );
  }
  function quick() {
    show(
      'quick',
      head('Freies Training', 'Schnelles Spiel') +
        '<div class="list">' +
        [
          ['single', 'Alle 48 Strecken frei befahrbar.'],
          ['time', 'Fahre fehlerfrei. Jeder Sturz startet die Uhr neu.'],
          ['ghost', 'Fordere deine aufgezeichnete Bestfahrt heraus.'],
          ['trick', 'Lande Vorwärts- und Rückwärtssaltos vor dem Ziel.'],
        ]
          .map(([m, text]) =>
            btn('mode:' + m, icon('race') + ' &nbsp; ' + modes[m] + '<p>' + text + '</p>', 'option')
          )
          .join('') +
        btn(
          'custom',
          icon('edit') + ' &nbsp; Eigene Strecken<p>' + custom.length + ' lokal gespeichert</p>',
          'option'
        ) +
        '</div><h2 style="margin:1.5rem 0 1rem">Geschicklichkeitsprüfungen</h2><div class="list">' +
        skills
          .map(([id, name, desc, unit], i) =>
            btn(
              'skill:' + i,
              '<span class="kicker">' + pad(i + 1) + ' &nbsp; / &nbsp; 30 s &nbsp; / &nbsp; Rekord ' +
                (scores[id] || 0) +
                ' ' +
                unit +
                '</span><br>' +
                name +
                '<p>' +
                desc +
                '</p>',
              'option'
            )
          )
          .join('') +
        '</div>'
    );
  }
  function multiplayer() {
    show(
      'multi',
      head('Lokal · Abwechselnd fahren', 'Multiplayer') +
        '<div class="stack boxed"><p>Gleiches Motorrad für alle. Die wenigsten Fehler gewinnen, bei Gleichstand entscheidet die Zeit.</p>' +
        players
          .map(
            (v, i) =>
              '<div class="spread"><h3>Spieler ' +
              (i + 1) +
              '</h3><select aria-label="Spieler ' +
              (i + 1) +
              '" data-player="' +
              i +
              '">' +
              riders
                .map(
                  (r, j) =>
                    '<option value="' + j + '" ' + (j === v ? 'selected' : '') + '>' + r.name + '</option>'
                )
                .join('') +
              '</select></div>'
          )
          .join('') +
        '<div class="row">' +
        (players.length < 4 ? btn('add', '+ Spieler') : '') +
        (players.length > 2 ? btn('remove', '− Spieler') : '') +
        '</div>' +
        btn('mode:local', 'Strecke wählen', 'primary') +
        '</div>'
    );
  }
  ui.addEventListener('change', (e) => {
    if (e.target.dataset.player != null) players[+e.target.dataset.player] = +e.target.value;
  });

  function preview(t) {
    const a = t.parts.slice(1, -1),
      min = Math.min(...a.map((p) => p.y)),
      max = Math.max(...a.map((p) => p.Y));
    const line = (x, y) => 12 + (x / t.end.x) * 576 + ',' + (187 - ((y - min) / (max - min + 1)) * 98);
    const zones = a
      .filter((p) => p.star)
      .map((p) => 'M' + line(p.x, p.y) + 'L' + line(p.X, p.Y))
      .join('');
    const d = a.map((p) => 'M' + line(p.x, p.y) + 'L' + line(p.X, p.Y)).join('');
    return (
      '<svg class="preview" viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true"><image width="600" height="340" y="-' +
      (20 + t.level * 13) +
      '" href="art/' +
      t.world +
      '.webp"/><rect width="600" height="220" fill="#061019" opacity=".31"/><path d="' +
      d +
      '" fill="none" stroke="#070a0e" stroke-width="12"/><path d="' +
      d +
      '" fill="none" stroke="#ff8c24" stroke-width="5"/><path d="' +
      zones +
      '" fill="none" stroke="#ffe455" stroke-width="8"/>' +
      t.cps
        .map(
          (p) =>
            '<circle cx="' +
            (12 + (p.x / t.end.x) * 576) +
            '" cy="' +
            line(p.x, p.y).split(',')[1] +
            '" r="6" fill="white"/>'
        )
        .join('') +
      '</svg>'
    );
  }
  const unlocked = (i) => mode !== 'career' || i === 0 || career[i - 1] || career[i];
  function trackSelect() {
    const t = tracks[index],
      r = records[t.id],
      tidy = clean[t.id] || r,
      lock = !unlocked(index),
      pre = mode === 'career' ? 'home' : mode === 'local' ? 'multi' : 'quick';
    show(
      'tracks',
      head(modes[mode] + ' &nbsp; / &nbsp; Welt ' + pad(world + 1), worlds[world], pre) +
        '<div class="tabs">' +
        worlds
          .map((v, i) =>
            btn(
              'world:' + i,
              pad(i + 1) + ' ' + v.replace(/^(Der|Die) /, '') + ' · ' + stars(i) + '★',
              'tab ' + (world === i ? 'on' : '')
            )
          )
          .join('') +
        '</div>' +
        '<div class="map"><div class="tiles">' +
        tracks
          .slice(world * 6, world * 6 + 6)
          .map((track) => {
            const rec = records[track.id],
              m = rec?.medal;
            return btn(
              'track:' + track.id,
              preview(track) +
                '<span class="num">' +
                pad(track.id + 1) +
                ' / ' +
                levels[track.level] +
                '</span><div class="spread">' +
                (rec?.star ? '★ ' : '') +
                track.name +
                '<small>' +
                (!unlocked(track.id) ? 'Gesperrt' : m >= 0 ? medals[m] : '—') +
                '</small></div>',
              'tile ' + (track.id === index ? 'on' : '')
            );
          })
          .join('') +
        '</div><div class="route">' +
        preview(t) +
        '<div class="spread"><div class="kicker">' +
        levels[t.level] +
        ' · ' +
        t.distance +
        ' m · ' +
        (t.cps.length - 1) +
        ' CP</div><strong>' +
        (r?.medal >= 0 ? medals[r.medal] : '') +
        '</strong></div><h2>' +
        t.name +
        '</h2><p>' +
        t.info +
        '</p><p class="mission">' +
        (r?.star ? '✓ ★ ' : '★ ') +
        t.goal +
        '</p>' +
        (t.id
          ? '<p class="tech">Gold und Platin brauchen eine kontrollierte Landung. In der Luft vor- oder zurücklehnen und auf den Rädern aufsetzen.</p>'
          : '') +
        '<div class="spread"><span>Bestzeit &nbsp; <b>' +
        fmt(r?.time) +
        '</b></span><span>Fehler &nbsp; <b>' +
        (r?.faults ?? '—') +
        '</b></span></div>' +
        (tidy ? '<div class="spread">Sauberste Fahrt · ' + tidy.faults + ' Fehler · ' +
          fmt(tidy.time) + btn('ghostRule', 'Geist · ' + (prefs.clean ? 'Sauberste Fahrt' : 'Bestzeit'), 'option') + '</div>' : '') +
        '<div class="medals">' +
        t.limits
          .map(
            ([sec, f], i) =>
              '<span><b>' + medals[i] + '</b>≤ ' + sec.toFixed(2) + ' s<br>≤ ' + f + ' Fehler</span>'
          )
          .join('') +
        '</div>' +
        (lock
          ? '<p>Schliesse zuerst „' + tracks[index - 1].name + '“ in der Karriere ab.</p>'
          : mode === 'ghost' && !r?.log
            ? '<p>Deine erste Fahrt zeichnet den Geist auf.</p>'
            : '') +
        btn(
          'start',
          icon('play') + ' ' + (lock ? 'Gesperrt' : 'Starten'),
          'primary',
          lock ? 'disabled' : ''
        ) +
        '</div></div>'
    );
  }
  function selectMode(m) {
    mode = m;
    skill = null;
    turn = 0;
    results = [];
    if (mode === 'career') {
      index = tracks.findIndex((t) => !career[t.id]);
      if (index < 0) index = 47;
    }
    world = Math.floor(index / 6);
    trackSelect();
  }
  function times() {
    inArchive = false;
    equip();
    skill = null;
    best = null;
    const history = tracks.filter((t) => classic[t.id]);
    const historicScores = tracks
      .filter((t) => oldSkills['trick-' + t.id] != null)
      .map((t) => '<p>' + t.name + ' · ' + Number(oldSkills['trick-' + t.id]) + ' Saltos</p>')
      .join('');
    const tab =
      history.length || Object.keys(oldSkills).length
        ? '<details class="archive"><summary>Frühere Tour · Bestzeiten und Wiederholungen</summary>' +
          history
            .map((t) => {
              const r = classic[t.id];
              return btn(
                'archive:' + t.id,
                t.name +
                  ' · ' +
                  fmt(r.time) +
                  ' · ' +
                  (medals[r.medal] || 'Ziel') +
                  (r.log?.length ? ' ▷' : ''),
                'option',
                r.log?.length ? '' : 'disabled'
              );
            })
            .join('') +
          skills
            .filter(([id]) => oldSkills[id] != null)
            .map(([id, name, , unit]) => '<p>' + name + ' · ' + Number(oldSkills[id]) + ' ' + unit + '</p>')
            .join('') +
          historicScores +
          '</details>'
        : '';
    show(
      'times',
      head('Persönliche Rekorde · ' + Object.keys(records).length + ' / 48', 'Bestzeiten') +
        tab +
        worlds
          .map(
            (name, i) =>
              '<h2>' +
              name +
              '</h2><div class="stack" style="margin-bottom:1.7rem">' +
              tracks
                .slice(i * 6, i * 6 + 6)
                .map((t) => {
                  const r = records[t.id];
                  return btn(
                    'best:' + t.id,
                    pad(t.id + 1) +
                      ' &nbsp; ' +
                      t.name +
                      '<span>' +
                      fmt(r?.time) +
                      ' &nbsp; ' +
                      (r ? r.faults + ' Fehler · ' + (medals[r.medal] || 'Ziel') : '') +
                      '</span>',
                    'option'
                  );
                })
                .join('') +
              '</div>'
          )
          .join('')
    );
  }
  function newRun(t) {
    $('toast').hidden = true;
    active = t;
    phase = 0;
    post = 0;
    if (mode === 'local') {
      originalWho ??= prefs.who;
      prefs.who = players[turn];
    }
    show('mount', '', '');
    S.effect('start');
  }
  function buildHUD() {
    $('progress').innerHTML =
      '<b></b><i></i>' +
      active.cps
        .slice(1)
        .map(
          (p) =>
            '<em style="left:' +
            ((p.x - active.cps[0].x) / (active.end.x - active.cps[0].x)) * 100 +
            '%"></em>'
        )
        .join('');
    $('contract').innerHTML = active.goal
      ? pic(replay?.r.who ?? prefs.who) + '<div><strong></strong><small></small></div>'
      : '';
    $('contract').hidden = !active.goal;
    hud.classList.toggle('target', !!active.target);
    $('message').textContent = '';
    $('metric').textContent = '';
    notice = 0;
  }
  function initRun() {
    best = typeof active.id === 'number'
      ? (prefs.clean && clean[active.id]) || records[active.id] : null;
    replay = null;
    sim = P.create(active, (active.classic ? ClassicTrialData : D).bikes[prefs.bike]);
    S.clearPeak(peak);
    unlock = '';
    hintShown = false;
    equip();
    run = {
      trackId: active.id,
      physicsVersion: active.classic ? 1 : 2,
      trackVersion: active.version ?? 2,
      gear: gear(),
      who: prefs.who,
      bike: prefs.bike,
      paint: paint(),
      log: [],
    };
    ghost = compatible(best) && best?.log && (prefs.ghost || mode === 'ghost') ? playback(best) : null;
    V.start(active, prefs.who, prefs.bike, paint(), ghost ? best : null);
    lag = 0;
    post = 0;
    space = 0;
    waiting = true;
    show('run', '', '');
    buildHUD();
    message(
      skill
        ? skill[2]
        : mode === 'local'
          ? 'Spieler ' + (turn + 1) + ' · ' + riders[prefs.who].name
          : document.body.classList.contains('touch')
            ? 'Gas zum Starten'
            : '↑ Gas   ·   ← → Balance   ·   R Checkpoint',
      active.target ? 'tip' : '',
      Infinity
    );
    V.race(sim, clock, 0, null, 0, true);
    updateHUD();
  }
  function playback(r) {
    return {
      s: P.create(active, (active.classic ? ClassicTrialData : D).bikes[r.bike]),
      r,
      pos: 0,
      c: [0, 0, 0],
    };
  }
  function replayStep(rec) {
    const { s, r } = rec;
    while (rec.pos < r.log.length && r.log[rec.pos][0] <= s.ticks) {
      const [, a, b, c] = r.log[rec.pos++];
      if (a === -1) {
        P.retry(s);
        if (rec === replay) S.clearPeak(peak);
      } else rec.c = [a, b, c];
    }
    P.step(s, ...rec.c);
  }
  function watch() {
    if (!prevRun) return;
    V.equip(prevRun.gear);
    replay = playback(prevRun);
    S.clearPeak(peak);
    sim = replay.s;
    ghost = null;
    lag = 0;
    post = 0;
    V.start(active, prevRun.who, prevRun.bike, prevRun.paint, null);
    show('replay', '', '');
    buildHUD();
    message((inArchive ? 'Frühere Tour' : 'Wiederholung') + ' · Esc beendet', '', Infinity);
  }
  function message(text, cls = '', seconds = 1.6) {
    $('message').textContent = text;
    $('message').className = cls;
    notice = clock + seconds;
  }
  const decimal = (v) => v.toFixed(1).replace('.', ',');
  function feedback(s) {
    const a = s.attempt;
    if (s.ticks >= P.skillTicks && !s.finished) return 'Zeit abgelaufen';
    if (a.reason === 'slow') return 'Einfahrt zu langsam · mindestens 8 m/s';
    if (a.reason === 'impact') return 'Zu hart gelandet · weniger Anlauf';
    if (a.reason === 'angle') return 'Zu steil gelandet · in der Luft ausbalancieren';
    if (a.reason === 'flight') return 'Zu kurz in der Luft · über die Lücke springen';
    if (a.x == null) return active.skill === 'braking' ? 'Kein Halt nach dem Eis' : 'Keine Landung';
    const d = Math.abs(a.offset);
    if (d < 0.005) return 'Genau in der Mitte';
    const distance = d < 0.1 ? Math.round(d * 100) + ' cm' : decimal(d) + ' m';
    return distance + (a.offset > 0 ? ' zu weit' : ' zu kurz');
  }
  function targetMetric(s) {
    const a = s.attempt;
    if (s.finished || s.ticks >= P.skillTicks) return s.stats[active.skill] + ' / 100 Punkte';
    if (s.wreck) return '';
    if (active.skill === 'precision') {
      if (a.tick != null) return a.reason ? 'Ausser Wertung' : 'Jetzt ins Ziel fahren';
      return 'Punktlandung · ' + decimal(Math.max(0, active.target.center - s.x)) + ' m';
    }
    if (a.hold) return 'Halten · ' + Math.floor(100 * a.hold / P.holdTicks) + ' %';
    const speed = decimal(Math.max(0, s.vx)) + ' m/s';
    if (a.entry == null) return speed + ' · Einfahrt ab 8 m/s';
    if (a.reason) return 'Einfahrt zu langsam';
    const distance = active.target.center - s.x;
    return speed + ' · ' + (distance > 0 ? 'noch ' + decimal(distance) + ' m' : 'Anhalten');
  }
  function updateHUD() {
    const s = sim,
      p = P.clamp((s.x - active.cps[0].x) / (active.end.x - active.cps[0].x), 0, 1);
    $('timer').textContent = fmt(skill ? Math.max(0, P.skillTicks * P.dt - s.time) : (s.finish ?? s.time));
    const faults = pad(s.faults),
      points = active.target ? s.stats[active.skill] + '/100' : s.cp + '/' + (active.cps.length - 1);
    if ($('faults').textContent !== faults) $('faults').innerHTML = icon('error') + faults;
    if ($('points').textContent !== points) $('points').innerHTML = icon('race') + points;
    const split = best?.splits?.[s.cp - 1],
      delta = split == null ? null : s.splits[s.cp - 1] - split;
    $('delta').textContent = delta == null ? (best ? (prefs.clean ? 'Sauber ' : 'PB ') + fmt(best.time) : '') : diff(delta);
    if (active.goal) {
      const count = s.hits.toString(2).split('1').length - 1;
      const rule = active.rule,
        lost = rule === 'safe' && s.faults;
      const metres = rule === 'roll' || rule === 'coast';
      const info = lost
        ? 'Neustart für den Stern'
        : s.reward
          ? 'Geschafft'
          : metres && s.lastZone
            ? s.distanceOnZone.toFixed(1) + ' m'
            : rule === 'stop' && s.lastZone
              ? Math.min(100, Math.floor((s.steady / 0.23) * 100)) + ' %'
              : active.zones.length > 1
                ? count + ' / ' + active.zones.length
                : '';
      const hud = $('contract');
      hud.classList.toggle('done', s.reward);
      hud.querySelector('strong').textContent = (s.reward ? '✓ ' : '★ ') + active.goal;
      hud.querySelector('small').textContent = [
        info,
        s.lane > 0 ? 'Oben' : s.lane < 0 ? 'Unten' : '',
        active.id && s.tech ? '✓ Landung' : '',
        Math.max(0, s.vx).toFixed(1) + ' m/s',
      ]
        .filter(Boolean)
        .join('  ·  ');
    }
    $('progress').firstChild.style.width = p * 100 + '%';
    $('progress').children[1].style.left = p * 100 + '%';
    $('metric').textContent = active.target
      ? targetMetric(s)
      : skill
        ? skill[1] + '   ' + s.stats[skill[0]].toFixed(2) + ' ' + skill[3]
        : mode === 'trick'
          ? 'Saltos   ' + s.stats.tricks
          : '';
    if (clock > notice && !s.wreck) $('message').textContent = '';
  }
  function retry() {
    if (active?.target && (page === 'result' || page === 'finish')) return initRun();
    if (page !== 'run') return;
    if (mode === 'time') {
      initRun();
      return;
    }
    if (waiting) return;
    run.log.push([sim.ticks, -1]);
    P.retry(sim);
    S.clearPeak(peak);
    message(active.target ? 'Neuer Versuch' : 'Checkpoint ' + sim.cp, 'good', 0.66);
    S.effect('cp');
    lag = 0;
    V.race(sim, clock, 0, ghost?.s, 0, true);
    updateHUD();
  }
  function finish() {
    prevRun = {
      ...run,
      ticks: sim.ticks,
      time: sim.time,
      faults: sim.faults,
      splits: [...sim.splits],
      stats: { ...sim.stats },
      goal: !!sim.reward,
      tech: !!sim.tech,
    };
    if (active.target) prevRun.feedback = feedback(sim);
    rank = -1;
    isRecord = false;
    if (active.limits) {
      rank = P.medal(sim);
      const fastest = records[active.id], tidy = clean[active.id] || fastest;
      isRecord = !fastest || sim.time < fastest.time;
      const medal = Math.max(rank, fastest?.medal ?? -1);
      const cleaner = !tidy || sim.faults < tidy.faults ||
        (sim.faults === tidy.faults && sim.time < tidy.time);
      // Preserve the previous ghost when a speed record costs extra faults.
      if (cleaner || !clean[active.id]) {
        clean[active.id] = cleaner ? prevRun : tidy;
      }
      const was = stars(active.world);
      records[active.id] = { ...(isRecord ? prevRun : fastest), medal, star: !!(sim.reward || fastest?.star) };
      const now = stars(active.world);
      if (was !== now)
        unlock =
          now === 3
            ? D.rewards[active.world] + ' freigeschaltet'
            : now === 6
              ? 'Neuer Lack in der Garage'
              : '';
      // Equal records can share the stored speed ghost, saving browser quota.
      if (clean[active.id].time === records[active.id].time &&
          clean[active.id].faults === records[active.id].faults) delete clean[active.id];
      save('times', records);
      save('clean', clean);
      if (mode === 'career') {
        career[active.id] = true;
        save('career', career);
      }
    }
    if (mode === 'local')
      results.push({ player: turn + 1, who: prefs.who, faults: sim.faults, time: sim.time });
    if (skill || mode === 'trick') {
      const k = skill ? skill[0] : 'trick-' + index;
      score = +sim.stats[skill ? skill[0] : 'tricks'].toFixed(2);
      scores[k] = Math.max(score, scores[k] || 0);
      save('skills', scores);
    }
    show('finish', '', '');
    post = 0;
    const missed = active.target && !score;
    S.effect(missed ? 'click' : 'finish');
    message(prevRun.feedback || riders[prefs.who].win, missed ? 'bad' : 'good', 2);
  }
  function comparison() {
    if (!active.goal) return '';
    if (!best?.splits || best.splits.length !== prevRun.splits.length)
      return prevRun.goal ? '' : '<p>' + active.info + '</p>';
    const reference = [0, ...best.splits, best.time],
      current = [0, ...prevRun.splits, prevRun.time];
    const sectors = current.slice(1).map((end, i) => ({
      name: (i ? 'CP ' + i : 'Start') + ' → ' + (i === current.length - 2 ? 'Ziel' : 'CP ' + (i + 1)),
      time: end - current[i],
      delta: end - current[i] - (reference[i + 1] - reference[i]),
    }));
    sectors.sort((a, b) => b.delta - a.delta);
    const sector = sectors[0].delta > 0.001 ? sectors[0] : sectors.at(-1);
    return (
      '<p>' +
      sector.name +
      ' · ' +
      fmt(sector.time) +
      ' (' +
      (Math.abs(sector.delta) < 0.001 ? 'gleich' : diff(sector.delta)) +
      ' zur bisherigen Bestfahrt)</p>'
    );
  }
  function result() {
    if (inArchive) return times();
    equip();
    const local = mode === 'local',
      more = local && turn + 1 < players.length;
    show(
      'result',
      '<div class="dialog stack">' +
        (rank >= 0
          ? '<span class="badge" style="background-color:' +
            ['#ae693a', '#879098', '#d48f15', '#529faa'][rank] +
            '">' +
            medals[rank] +
            '</span>'
          : '') +
        '<div class="kicker">' +
        esc(active.name) +
        ' · ' +
        riders[prevRun.who].name +
        '</div><h1>' +
        (skill ? 'Prüfung beendet' : isRecord ? 'Neue Bestzeit!' : 'Ziel erreicht') +
        '</h1>' +
        '<div class="spread"><h2>' +
        fmt(prevRun.time) +
        '</h2><h3>' +
        prevRun.faults +
        ' Fehler</h3></div>' +
        (active.limits
          ? '<p>Bestzeit ' +
            fmt(records[active.id].time) +
            ' &nbsp; ' +
            (best ? (prefs.clean ? 'Δ Sauberste Fahrt ' : '') + diff(prevRun.time - best.time) : 'Erste Fahrt') +
            '</p>'
          : '') +
        (skill || mode === 'trick'
          ? '<h3>' +
            score +
            ' ' +
            (skill ? skill[3] : 'Saltos') +
            ' · Rekord ' +
            scores[skill ? skill[0] : 'trick-' + index] +
            '</h3>'
          : '') +
        (active.goal
          ? '<div class="mission">' +
            (prevRun.goal ? '✓ ★ ' : '☆ ') +
            active.goal +
            ' · ' +
            stars(active.world) +
            '/6' +
            (unlock ? '<br>' + unlock : '') +
            '</div>' +
            (rank < 2 && active.id && !prevRun.tech
              ? '<p>Für Gold und Platin in der Luft das Gewicht verlagern und kontrolliert landen.</p>'
              : '')
          : '') +
        comparison() +
        (active.target
          ? '<p class="mission">' + prevRun.feedback + '</p>'
          : '<p class="quote">' + pic(prevRun.who) + ' „' + riders[prevRun.who].win + '“</p>') +
        (local
          ? results
              .slice()
              .sort((a, b) => a.faults - b.faults || a.time - b.time)
              .map(
                (row, i) =>
                  '<div class="spread"><b>' +
                  (i + 1) +
                  '. Spieler ' +
                  row.player +
                  ' · ' +
                  riders[row.who].name +
                  '</b><span>' +
                  row.faults +
                  ' Fehler · ' +
                  fmt(row.time) +
                  '</span></div>'
              )
              .join('')
          : '') +
        (more
          ? btn('turn', 'Nächster Spieler', 'primary')
          : !local && active.limits && index < 47
            ? btn('next', 'Nächste Strecke ' + icon('next'), 'primary')
            : '') +
        '<div class="row">' +
        (!more
          ? btn('restart', local ? 'Revanche' : 'Wiederholen', active.target ? 'primary' : 'secondary')
          : '') +
        (!local && active.goal ? btn('challenge', 'Gegen Geist') : '') +
        btn('watch', 'Wiederholung ansehen') +
        btn('leave', mode === 'test' ? 'Zum Editor' : 'Zurück') +
        '</div></div>',
      'center'
    );
  }
  function pause() {
    if (page === 'replay') {
      result();
      return;
    }
    if (page !== 'run') return;
    show(
      'pause',
      '<div class="dialog stack"><div class="kicker">' +
        esc(active.name) +
        '</div><h1>Pause</h1>' +
        btn('resume', 'Weiterfahren', 'primary') +
        btn('resumeRetry', 'Zum Checkpoint') +
        btn('confirm', 'Strecke neu starten') +
        btn('leave', mode === 'test' ? 'Zum Editor' : 'Fahrt beenden') +
        '<p>Gas ↑ · Bremse ↓ · Balance ← → · Checkpoint R</p></div>',
      'center'
    );
  }
  function resume() {
    show('run', '', '');
    lag = 0;
  }
  function confirmRestart() {
    show(
      'confirm',
      '<div class="dialog stack"><h2>Neu starten?</h2><p>Der aktuelle Lauf geht verloren.</p>' +
        btn('restart', 'Neu starten', 'primary') +
        btn('resume', 'Abbrechen') +
        '</div>',
      'center'
    );
  }
  function leave() {
    if (mode === 'test') return editor(false);
    if (mode === 'custom') return saved();
    if (mode === 'local') {
      prefs.who = originalWho;
      originalWho = null;
      return multiplayer();
    }
    if (skill) return quick();
    world = Math.floor(index / 6);
    trackSelect();
  }

  let editorState = null;
  function editor(fresh = true, course) {
    show('editor', head('Lokale Werkbank', 'Streckeneditor') + '<div id="bench"></div>');
    if (fresh) editorState = TrialEditor.create(course);
    TrialEditor.open($('bench'), editorState, {
      custom,
      save: () => save('custom', custom),
      toast,
      esc,
      btn,
      test: (t) => {
        skill = null;
        mode = 'test';
        newRun(t);
      },
    });
  }
  function saved() {
    show(
      'custom',
      head('Lokal gespeichert', 'Eigene Strecken', 'quick') +
        '<div class="stack">' +
        custom
          .map(
            (c, i) =>
              '<div class="spread boxed"><h3>' +
              esc(c.name) +
              '</h3><div class="row">' +
              btn('ride:' + i, 'Fahren', 'primary') +
              btn('edit:' + i, 'Bearbeiten') +
              btn('delete:' + i, 'Löschen') +
              '</div></div>'
          )
          .join('') +
        btn('editor', 'Neue Strecke', 'primary') +
        '</div>'
    );
  }
  function action(a) {
    S.init();
    S.effect('click');
    const [key, v] = a.split(':'),
      n = Number(v);
    switch (key) {
      case 'home':
        home();
        break;
      case 'exit':
        location.href = '../index.html';
        break;
      case 'sound':
        prefs.sound = !prefs.sound;
        persist();
        page === 'home' ? home() : options();
        break;
      case 'full':
        if (document.fullscreenElement) document.exitFullscreen();
        else if (document.documentElement.requestFullscreen)
          document.documentElement.requestFullscreen().catch(() => toast('Vollbild nicht verfügbar'));
        else toast('Vollbild nicht verfügbar');
        break;
      case 'rider':
        rider();
        break;
      case 'who':
        prefs.who = n;
        persist();
        rider();
        break;
      case 'garage':
        garage();
        break;
      case 'bike':
        prefs.bike = (prefs.bike + n + 6) % 6;
        persist();
        garage();
        break;
      case 'gear':
        prefs.gear = n;
        persist();
        garage();
        break;
      case 'color':
        prefs.paints[prefs.bike] = v;
        persist();
        garage();
        break;
      case 'options':
        options();
        break;
      case 'quality':
        prefs.quality = prefs.quality === 1 ? 0.72 : 1;
        V.resize(prefs.quality);
        persist();
        options();
        break;
      case 'ghostRule':
        prefs.clean = !prefs.clean;
        prefs.ghost = true;
        persist();
        trackSelect();
        break;
      case 'touch':
      case 'ghost':
        prefs[key] = !prefs[key];
        persist();
        options();
        break;
      case 'quick':
        quick();
        break;
      case 'career':
        selectMode('career');
        break;
      case 'mode':
        selectMode(v);
        break;
      case 'multi':
        multiplayer();
        break;
      case 'add':
        players.push(players.length);
        multiplayer();
        break;
      case 'remove':
        players.pop();
        multiplayer();
        break;
      case 'world':
        world = n;
        index = n * 6;
        trackSelect();
        break;
      case 'track':
        index = n;
        trackSelect();
        if (innerWidth <= 800) ui.querySelector('.route').scrollIntoView({ block: 'nearest' });
        break;
      case 'times':
        times();
        break;
      case 'archive':
        if (classic[n]?.log?.length) {
          inArchive = true;
          active = { ...ClassicTrialData.tracks[n], classic: true, version: 1 };
          prevRun = classic[n];
          best = null;
          skill = null;
          ghost = null;
          watch();
        }
        break;
      case 'best':
        index = n;
        selectMode('ghost');
        break;
      case 'skill':
        skill = skills[n];
        mode = 'skill';
        newRun(arena(n));
        break;
      case 'start':
        if (unlocked(index)) newRun(tracks[index]);
        break;
      case 'turn':
        turn++;
        newRun(active);
        break;
      case 'pause':
        pause();
        break;
      case 'resume':
        resume();
        break;
      case 'resumeRetry':
        resume();
        retry();
        break;
      case 'retry':
        retry();
        break;
      case 'confirm':
        confirmRestart();
        break;
      case 'restart':
        if (page === 'result' && mode === 'local') {
          turn = 0;
          results = [];
          newRun(active);
        } else initRun();
        break;
      case 'leave':
        leave();
        break;
      case 'challenge':
        mode = 'ghost';
        initRun();
        break;
      case 'watch':
        watch();
        break;
      case 'next':
        index++;
        newRun(tracks[index]);
        break;
      case 'editor':
        editor();
        break;
      case 'custom':
        saved();
        break;
      case 'ride':
        mode = 'custom';
        skill = null;
        newRun(TrialEditor.compile(custom[n]));
        break;
      case 'edit':
        editor(true, custom[n]);
        break;
      case 'delete':
        if (confirm('„' + custom[n].name + '“ löschen?')) {
          custom.splice(n, 1);
          save('custom', custom);
          saved();
        }
        break;
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b && !b.disabled) action(b.dataset.act);
  });
  function escapeKey() {
    if (page === 'run' || page === 'replay') pause();
    else if (page === 'pause' || page === 'confirm') resume();
    else if (page === 'result') leave();
    else if (page === 'home') action('exit');
    else if (page === 'tracks') action(mode === 'local' ? 'multi' : mode === 'career' ? 'home' : 'quick');
    else if (page !== 'mount' && page !== 'finish') home();
  }
  function navKey(code) {
    if (code === 'Escape') {
      escapeKey();
      return;
    }
    if (page === 'home') {
      if (code === 'ArrowUp' || code === 'ArrowDown') {
        highlight(sel + (code === 'ArrowUp' ? -1 : 1));
        S.effect('click');
        return;
      }
      if (code === 'Enter') action(menu[sel][0]);
    } else if (page === 'garage' && ['ArrowLeft', 'ArrowRight'].includes(code))
      action('bike:' + (code === 'ArrowLeft' ? -1 : 1));
    else if (page === 'tracks' && code === 'Enter') action('start');
  }
  window.addEventListener('keydown', (e) => {
    if (e.target.matches?.('input,select,textarea')) return;
    const k = e.code;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Backspace', 'Space', 'Escape'].includes(k))
      e.preventDefault();
    if (e.repeat) return;
    S.init();
    keys[k] = true;
    if (active?.target && (page === 'result' || page === 'finish') && (k === 'KeyR' || k === 'Backspace')) {
      retry();
    } else if (page === 'run') {
      if (k === 'Backspace' || k === 'KeyR') retry();
      if (k === 'Space') {
        space = clock || 0.001;
        message('Zum Neustart gedrückt halten', '', 0.8);
      }
      if (k === 'Escape') pause();
    } else if (k === 'Enter' && e.target.closest?.('button') && e.target.matches(':focus-visible')) return;
    else {
      if (k === 'Enter') e.preventDefault();
      navKey(k);
    }
  });
  window.addEventListener('keyup', (e) => {
    delete keys[e.code];
    if (e.code === 'Space') space = 0;
  });
  window.addEventListener('blur', () => {
    clearInput();
    if (page === 'run') pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && page === 'run') pause();
  });
  $('touch').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('[data-key]');
    if (!b) return;
    e.preventDefault();
    S.init();
    b.setPointerCapture(e.pointerId);
    touch.set(e.pointerId, b.dataset.key);
    b.classList.add('down');
  });
  function release(e) {
    const v = touch.get(e.pointerId);
    touch.delete(e.pointerId);
    if (v && ![...touch.values()].includes(v))
      document.querySelector('[data-key="' + v + '"]').classList.remove('down');
  }
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
    $('touch').addEventListener(ev, release);
  $('touch').oncontextmenu = (e) => e.preventDefault();
  function gamepad() {
    const p = navigator.getGamepads?.()?.[0];
    if (!p) {
      padControl = [0, 0, 0];
      padPrev = [];
      return;
    }
    const press = (i) => p.buttons[i]?.pressed && !padPrev[i],
      val = (i) => p.buttons[i]?.value || 0;
    padControl = [val(7), val(6), Math.abs(p.axes[0]) > 0.13 ? p.axes[0] : 0];
    if (page === 'run') {
      if (press(0)) retry();
      if (press(9)) pause();
    } else if (page === 'finish' && active.target && press(0)) retry();
    else if (press(9) && page === 'pause') resume();
    else if (press(1)) escapeKey();
    else if (page === 'home') {
      if (press(12)) navKey('ArrowUp');
      if (press(13)) navKey('ArrowDown');
      if (press(0)) navKey('Enter');
    } else {
      const opts = [...ui.querySelectorAll('button:not([disabled])')],
        i = opts.indexOf(document.activeElement);
      if (press(12) || press(14)) opts[(i - 1 + opts.length) % opts.length]?.focus();
      if (press(13) || press(15)) opts[(i + 1) % opts.length]?.focus();
      if (press(0)) (opts[i] || ui.querySelector('.primary') || opts[0])?.click();
    }
    padPrev = p.buttons.map((b) => b.pressed);
  }
  function controls() {
    const keysDown = new Set(touch.values()),
      on = (a, b, t) => (keys[a] || keys[b] || keysDown.has(t) ? 1 : 0);
    const gas = on('ArrowUp', 'KeyW', 'gas') || padControl[0],
      brake = on('ArrowDown', 'KeyS', 'brake') || padControl[1],
      right = on('ArrowRight', 'KeyD', 'right'),
      left = on('ArrowLeft', 'KeyA', 'left');
    return [
      gas && brake ? 0 : gas,
      gas && brake ? 0 : brake,
      left || right ? right - left : padControl[2],
    ].map((v) => Math.round(v * 100) / 100);
  }
  function tick(input) {
    const s = sim;
    if (page === 'replay') {
      replayStep(replay);
      S.collect(peak, s);
      if (s.ticks >= prevRun.ticks || s.finished) {
        updateHUD();
        result();
      }
      return;
    }
    const last = run.log.at(-1);
    if (!last || input.some((v, i) => last[i + 1] !== v)) run.log.push([s.ticks, ...input]);
    const cp = s.cp,
      wreck = s.wreck,
      tricks = s.stats.tricks;
    if (
      !hintShown &&
      active.goal &&
      !records[active.id]?.star &&
      s.time > 1 &&
      !s.wreck &&
      s.x >= active.zones[0].x - Math.max(10, s.vx * 1.45)
    ) {
      hintShown = true;
      message(active.info, 'tip', 2.1);
    }
    const hadGoal = s.reward,
      hadTech = s.tech;
    P.step(s, ...input);
    S.collect(peak, s);
    if (!hadGoal && s.reward) {
      message('★ Aufgabe geschafft', 'good', 1.1);
      S.effect('star');
    } else if (!hadTech && s.tech && active.goal && active.id)
      message('✓ Kontrollierte Landung', 'good', 0.8);
    if (ghost && !ghost.s.finished && ghost.s.ticks < ghost.r.ticks) replayStep(ghost);
    if (s.cp !== cp) {
      const old = best?.splits?.[s.cp - 1];
      S.effect('cp');
      if (notice < clock || $('message').className !== 'tip')
        message('✓ CP ' + s.cp + '   ' + fmt(s.time) + (old ? '   ' + diff(s.time - old) : ''), 'good');
    }
    if (s.attempt?.tick === s.ticks && !s.finished) message(feedback(s), s.attempt.reason ? 'bad' : 'good');
    else if (s.attempt?.entryTick === s.ticks)
      message(
        s.attempt.reason ? feedback(s) : '✓ Einfahrt · ' + decimal(s.attempt.entry) + ' m/s',
        s.attempt.reason ? 'bad' : 'good',
        1.1
      );
    else if (s.stats.tricks > tricks) message('Salto!   × ' + s.stats.tricks, 'good');
    if (s.wreck && !wreck) {
      S.effect('crash');
      const lines = riders[prefs.who].lines,
        reason = active.skill === 'precision' && s.impact >= 10
          ? 'Zu hart gelandet'
          : '„' + lines[(s.faults + Math.floor(s.time * 7)) % lines.length] + '“';
      message(
        reason + '  ·  ' + (document.body.classList.contains('touch') ? '↺' : 'R') + ' Neustart',
        'bad',
        Infinity
      );
    }
    if (s.finished || (skill && s.ticks >= P.skillTicks)) {
      finish();
      return;
    }
    if (s.wreck && s.fall > 1.05) retry();
  }
  let lastFrame = performance.now(),
    lastMenu = 0;
  function frame(now) {
    const delta = Math.min(0.25, Math.max(0, (now - lastFrame) * 0.001));
    lastFrame = now;
    clock += delta;
    gamepad();
    if (page === 'mount') {
      phase = Math.min(1, phase + delta * 1.88);
      V.garage(clock, delta, page, prefs.who, prefs.bike, paint(), phase);
      if (phase >= 1) initRun();
    } else if (page === 'run' || page === 'replay') {
      if (space && clock - space >= 0.8) {
        clearInput();
        initRun();
      }
      const input = controls();
      if (page === 'run' && waiting && input.some((v) => v !== 0)) {
        waiting = false;
        message('Los!', 'good', 0.52);
      }
      if (!waiting || page === 'replay') lag += delta;
      while (lag >= P.dt && (page === 'run' || page === 'replay')) {
        lag -= P.dt;
        tick(input);
      }
      if (page !== 'run' && page !== 'replay' && page !== 'finish') {
        requestAnimationFrame(frame);
        return;
      }
      updateHUD();
      V.race(sim, clock, delta, ghost?.s);
      S.update(sim, 1, peak);
    } else if (page === 'finish') {
      post += delta;
      if (!skill) {
        lag += delta * 0.36;
        while (lag >= P.dt) {
          lag -= P.dt;
          P.step(sim, 0, 0.36, 0, true);
          S.collect(peak, sim);
        }
      }
      const missed = active.target && !score;
      V.race(sim, clock, delta, null, missed ? 0 : post);
      S.update(sim, 0.35, peak);
      if (post > (missed ? 0.65 : 1.7) && (sim.ground || skill || post > 2.8)) result();
    } else if (!['pause', 'confirm', 'result'].includes(page)) {
      if (clock - lastMenu > (['home', 'garage', 'rider', 'options'].includes(page) ? 1 / 45 : 0.25)) {
        V.garage(clock, clock - lastMenu, page, prefs.who, prefs.bike, paint());
        lastMenu = clock;
      }
    }
    requestAnimationFrame(frame);
  }
  home();
  requestAnimationFrame(frame);
})();

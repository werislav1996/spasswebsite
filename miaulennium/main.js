(() => {
  'use strict';
  const M = globalThis.MIA,
    $ = (id) => document.getElementById(id);
  const rendered = new WeakMap();
  function html(id, text) {
    const el = $(id);
    if (!['content', 'overlay', 'footer'].includes(id) && rendered.get(el) === text) return;
    rendered.set(el, text);
    el.innerHTML = text;
  }
  const storage = 'nassfutter.miaulennium.v1';
  const settings = {
    index: 0,
    fov: 97,
    sensitivity: 1,
    touchSensitivity: 1,
    invert: false,
    bob: true,
    assist: true,
    buttons: 100,
    music: 38,
    sfx: 65,
    voice: 85,
    resolution: 100,
    cross: 0,
  };
  const stats = {
    stage: 0,
    wins: 0,
    matches: 0,
    frags: 0,
    deaths: 0,
    headshots: 0,
    captures: 0,
    returns: 0,
    seconds: 0,
  };
  let persist = true;
  try {
    const data = JSON.parse(localStorage.getItem(storage)) || {};
    for (const k in settings) if (typeof data.settings?.[k] === typeof settings[k]) settings[k] = data.settings[k];
    for (const k in stats)
      if (Number.isSafeInteger(data.stats?.[k]) && data.stats[k] >= 0) stats[k] = data.stats[k];
  } catch {
    persist = false;
  }
  stats.stage = Math.min(8, stats.stage);
  for (const [k, lo, hi] of [
    ['fov', 75, 118],
    ['sensitivity', 0.25, 3],
    ['touchSensitivity', 0.3, 3],
    ['resolution', 50, 150],
    ['buttons', 70, 135],
    ['music', 0, 100],
    ['voice', 0, 100],
    ['sfx', 0, 100],
    ['cross', 0, 3],
  ])
    settings[k] = Math.max(lo, Math.min(hi, settings[k]));
  if (!M.roster[settings.index] || settings.index > 7 + stats.stage) settings.index = 0;
  const cfg = { map: 0, mode: 'ctc', count: 8, minutes: 8, skill: 2, limit: 3, lives: 5, team: 0, friendly: false };
  const save = () => {
    try {
      localStorage.setItem(storage, JSON.stringify({ settings, stats }));
      persist = true;
    } catch {
      persist = false;
    }
  };
  const name = (a) => M.roster[a.index].name;
  const face = (i) => '<img class="face" alt="" src="' + M.portrait(i) + '">';
  const icon = (i) => '<img class="gunIcon" alt="" src="' + M.asset('icons/' + i + '.webp') + '">';
  const pad = (n) => String(n).padStart(2, '0'),
    clock = (n) =>
      n === Infinity ? '∞' : Math.floor(Math.max(0, n) / 60) + ':' + pad(Math.floor(Math.max(0, n) % 60));
  let view,
    game,
    input,
    screen = 'home',
    playing = false,
    paused = false,
    preview = false,
    chosen = 0,
    gun = 4,
    stage = Math.min(7, stats.stage),
    advanced = false;
  let time = 0,
    last = performance.now(),
    acc = 0,
    delay = 0,
    feed = [],
    notice = '',
    until = 0,
    note = '',
    noteUntil = 0,
    score = false,
    network = null,
    previewTime = 0,
    watch;
  const sound = new M.Sound(settings);
  const symbols = {
    tournament: 'M5 3h14v4c0 6-3 9-7 9S5 13 5 7zM5 5H1q0 7 6 7M19 5h4q0 7-6 7M12 16v5m-6 0h12',
    quick: 'M14 1 3 14h8l-1 9 11-14h-8z',
    lan: 'M1 3h9v7H1zM14 3h9v7h-9zM7 15h10v7H7zM5 10v2h14v-2m-7 2v3',
    actor: 'M7 4 12 2l5 2v6l-5 4-5-4zm-5 18v-4l6-3 4 3 4-3 6 3v4z',
    atlas: 'M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
    weapon: 'M1 9h4V6h13v2h5v4h-6l-2 3h-5l-2 6H3l2-8H1zM10 12h5',
    stats: 'M2 21h20M4 18v-6h3v6zm7 0V7h3v11zm7 0V2h3v16z',
    settings: 'M2 6h6m4 0h10M2 12h11m4 0h5M2 18h4m4 0h12M8 4h4v4H8zM13 10h4v4h-4zM6 16h4v4H6z',
    help: 'M2 5h20v14H2zM5 9h2m2 0h2m2 0h2m2 0h2M5 12h2m2 0h2m2 0h2m2 0h2M8 15h8',
    back: 'M11 4 3 12l8 8M3 12h19',
    play: 'M5 3v18l16-9z',
    download: 'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
  };
  const svg = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + symbols[k] + '"/></svg>';
  const btn = (key, label, style = '', sym = '') =>
    '<button type="button" class="btn ' +
    style +
    '" data-page="' +
    key +
    '">' +
    (sym ? svg(sym) : '') +
    label +
    '</button>';
  const row = (label, control) => '<label>' + label + control + '</label>';
  const select = (k, options, v) =>
    '<select data-field="' +
    k +
    '">' +
    options
      .map((p, i) => {
        const [x, t] = Array.isArray(p) ? p : [i, p];
        return '<option value="' + x + '" ' + (v == x ? 'selected' : '') + '>' + t + '</option>';
      })
      .join('') +
    '</select>';
  const range = (k, l, h, step = 1) =>
    '<span class="range"><input data-pref="' +
    k +
    '" type="range" min="' +
    l +
    '" max="' +
    h +
    '" step="' +
    step +
    '" value="' +
    settings[k] +
    '"><output>' +
    settings[k] +
    '</output></span>';
  const check = (k, config = false) =>
    '<input type="checkbox" ' +
    (config ? 'data-field' : 'data-pref') +
    '="' +
    k +
    '" ' +
    ((config ? cfg : settings)[k] ? 'checked' : '') +
    '>';
  const menu = [
    ['tournament', 'Turnier'],
    ['quick', 'Sofortspiel'],
    ['lan', 'Multiplayer'],
    ['actor', 'Charaktere'],
    ['atlas', 'Arenen'],
    ['weapon', 'Waffenübersicht'],
    ['stats', 'Statistiken'],
    ['settings', 'Einstellungen'],
    ['help', 'Steuerung'],
  ];
  function home() {
    return (
      '<div class="home"><section class="poster"><img src="' +
      M.asset('../assets/thumbnails/miaulennium.webp') +
      '" alt="MIAULENNIUM – Arena Tournament"><div class="ticker"><span>CTC</span> Hol die Dose. Bring sie heim. <b>Verteidige deine.</b></div></section><nav>' +
      menu
        .map(([k, t], i) =>
          btn(
            k,
            i === 0 ? (stats.stage && stats.stage < 8 ? 'Turnier fortsetzen' : 'Turnier starten') : t,
            !i ? 'gold' : '',
            k,
          ),
        )
        .join('') +
      '</nav></div>'
    );
  }
  function config() {
    const team = M.teamModes.includes(cfg.mode),
      lms = cfg.mode === 'lms';
    const nums = (k, a) =>
      select(
        k,
        Array.from(new Set([...a, cfg[k]]))
          .sort((a, b) => a - b)
          .map((n) => [n, n || 'Ohne']),
        cfg[k],
      );
    return (
      '<div class="pane rules"><h3>Spielregeln</h3>' +
      row(
        'Teilnehmer',
        nums(
          'count',
          Array.from({ length: 13 }, (_, i) => 4 + i).filter((n) => !team || n % 2 === 0),
        ),
      ) +
      row('Bot-Stärke', select('skill', M.skillNames, cfg.skill)) +
      (lms
        ? row('Leben', nums('lives', [1, 3, 5, 8, 10, 15]))
        : cfg.mode === 'assault'
          ? row(
              'Min. je Seite',
              select(
                'minutes',
                [1, 2, 3, 5, 8, 10, 15, 20].map((n) => [n, n]),
                cfg.minutes,
              ),
            )
          : row(
              cfg.mode === 'ctc' ? 'Dosen' : cfg.mode === 'dom' ? 'Punkte' : 'Fraglimit',
              nums('limit', cfg.mode === 'ctc' ? [1, 2, 3, 5, 8, 10] : [5, 10, 15, 20, 30, 50, 100, 150, 250]),
            ) + row('Minuten', nums('minutes', [0, 3, 5, 8, 10, 15, 20]))) +
      (team
        ? row('Dein Team', select('team', ['Rot', 'Blau'], cfg.team)) + row('Teamschaden', check('friendly', true))
        : '') +
      '<p>' +
      M.modes[cfg.mode][1] +
      '</p>' +
      (advanced ? preferences(true) : '') +
      '</div>'
    );
  }
  function preferences(small = false) {
    return (
      row('Sichtfeld', range('fov', 75, 118)) +
      row('Maus', range('sensitivity', 0.25, 3, 0.05)) +
      row('Wippen', check('bob')) +
      (small
        ? ''
        : row('Y invertieren', check('invert')) +
          row('Auflösung %', range('resolution', 50, 150, 5)) +
          row('Fadenkreuz', select('cross', ['Kreuz', 'Punkt', 'Ring', 'Winkel'], settings.cross)))
    );
  }
  function settingsPanel() {
    return (
      '<div class="columns"><div class="pane"><h3>Darstellung & Maus</h3>' +
      preferences() +
      '</div><div class="pane"><h3>Ton</h3>' +
      row('Musik', range('music', 0, 100)) +
      row('Effekte', range('sfx', 0, 100)) +
      row('Ansagen', range('voice', 0, 100)) +
      '<h3>Touch</h3>' +
      row('Empfindlichkeit', range('touchSensitivity', 0.3, 3, 0.05)) +
      row('Tasten %', range('buttons', 70, 135, 5)) +
      row('Zielhilfe', check('assist', false)) +
      '</div></div>'
    );
  }
  function previewBox(title, body) {
    return (
      '<div class="showcase"><div id="preview"></div><div class="caption"><h3>' +
      title +
      '</h3>' +
      body +
      '</div></div>'
    );
  }
  function page(k) {
    $('viewport').append($('game'));
    screen = k;
    preview = false;
    previewTime = 0;
    $('shell').hidden = false;
    $('hud').hidden = $('touch').hidden = $('board').hidden = $('overlay').hidden = true;
    $('viewport').hidden = true;
    $('profile').innerHTML = face(settings.index) + '<span>' + M.roster[settings.index].name + '</span>';
    let s = '',
      footer = btn('home', 'Zurück', '', 'back'),
      show = null;
    const key = k === 'home' ? '' : '<h2>' + svg(k) + menu.find(([id]) => id === k)[1] + '</h2>';
    if (k === 'home') {
      s = home();
      footer =
        (M.offline
          ? '<span>Offline-Version</span>'
          : '<a class="exit" href="../index.html#spiele">' + svg('back') + ' Spielekatalog</a>') +
        '<span class="readout">' +
        (persist ? 'LIGA &nbsp; ' + pad(stats.stage) + ' / 08' : 'Speichern blockiert') +
        '</span>' +
        (M.offline
          ? ''
          : '<a download="MIAULENNIUM.html" href="MIAULENNIUM.html" class="exit">' +
            svg('download') +
            ' Offline-Download</a>');
    } else if (k === 'quick' || k === 'atlas' || k === 'tournament') {
      const cup = k === 'tournament',
        o = cup ? M.ladder[stage] : cfg,
        map = M.maps[o.map];
      const list = cup ? M.ladder : M.maps;
      const left =
        '<section class="pane left">' +
        (k === 'quick'
          ? select(
              'mode',
              Object.entries(M.modes).map(([id, [text]]) => [id, text]),
              cfg.mode,
            )
          : '') +
        '<div class="list">' +
        list
          .map(
            (m, i) =>
              '<button data-pick="' +
              i +
              '" class="' +
              (i === (cup ? stage : cfg.map) ? 'on' : '') +
              '" ' +
              (cup && i > stats.stage ? 'disabled' : '') +
              '><small>' +
              pad(i + 1) +
              '</small>' +
              m.name +
              (cup && i < stats.stage ? ' ✓' : '') +
              '</button>',
          )
          .join('') +
        '</div></section>';
      const info = cup
        ? '<div class="pane"><h3>' +
          M.modes[o.mode][0] +
          '</h3><p>' +
          M.modes[o.mode][1] +
          '</p><p>' +
          o.count +
          ' Kämpfer · ' +
          M.skillNames[o.skill] +
          '</p><p>' +
          o.limit +
          ' ' +
          ({ ctc: 'Dosen', lms: 'Leben', dom: 'Punkte' }[o.mode] || 'Frags') +
          '</p>' +
          face(stage + 8) +
          '<p>' +
          (stats.stage > stage ? 'Freigeschaltet' : 'Sieg schaltet frei') +
          ' · ' +
          M.roster[stage + 8].name +
          '</p></div>'
        : '';
      s =
        '<div class="columns ' +
        (k === 'atlas' ? 'duo' : 'trio') +
        '">' +
        left +
        previewBox(map.name, '<p>' + map.desc + '</p>') +
        (k === 'quick' ? config() : info) +
        '</div>';
      footer +=
        (k === 'quick' ? btn('advanced', advanced ? 'Weniger' : 'Erweitert', '', 'settings') : '') +
        btn(k === 'atlas' ? 'quick' : 'begin', k === 'atlas' ? 'Sofortspiel' : 'Starten', 'gold', 'play');
      show = () => view.load(M.makeMap(o.map));
    } else if (k === 'actor' || k === 'weapon') {
      const actor = k === 'actor',
        i = actor ? chosen : gun,
        o = (actor ? M.roster : M.weapons)[i];
      s =
        '<div class="columns duo"><div class="pane ' +
        (actor ? 'portraits' : 'armory') +
        '">' +
        (actor ? M.roster : M.weapons)
          .map(
            (m, j) =>
              '<button class="' +
              (i === j ? 'on' : '') +
              '" data-pick="' +
              j +
              '">' +
              (actor ? face(j) : icon(j)) +
              m.name +
              (actor && j > stats.stage + 7 ? ' •' : '') +
              '</button>',
          )
          .join('') +
        '</div>' +
        previewBox(
          o.name,
          actor
            ? '<p>' + o.role + (i > stats.stage + 7 ? ' · Sieg in Liga ' + (i - 7) + ' nötig.' : '') + '</p>'
            : '<p><b>Primär</b> ' + o.primary + '<br><b>Alternativ</b> ' + o.alt + '</p>',
        ) +
        '</div>';
      if (actor && i <= stats.stage + 7)
        footer += btn('choose', i === settings.index ? 'Ausgewählt' : 'Auswählen', 'gold');
      show = () => view.exhibit(k, i);
    } else if (k === 'settings') s = settingsPanel();
    else if (k === 'stats') {
      s =
        '<div class="columns"><div class="pane"><h3>Laufbahn</h3>' +
        [
          ['Runden', stats.matches],
          ['Siege', stats.wins],
          ['Spielzeit', clock(stats.seconds)],
          ['Turnier', stats.stage + '/8'],
        ]
          .map(([a, b]) => row(a, '<b>' + b + '</b>'))
          .join('') +
        '</div><div class="pane"><h3>Alle Kämpfer</h3>' +
        ['Abschüsse', 'Kopftreffer', 'Tode', 'Eroberte Dosen', 'Rückgaben']
          .map((a, i) => row(a, '<b>' + stats[['frags', 'headshots', 'deaths', 'captures', 'returns'][i]] + '</b>'))
          .join('') +
        '</div></div>';
    } else if (k === 'help') {
      s =
        '<div class="columns"><div class="pane"><h3>Tastatur & Maus</h3>' +
        [
          ['WASD', 'Laufen'],
          ['Maus', 'Zielen'],
          ['Links / Rechts', 'Primär / Alternativ'],
          ['Leertaste', 'Springen'],
          ['Doppelt / Shift', 'Dodge'],
          ['1–0 · F · R · E', 'Waffen · Säge · Nova · Sender'],
          ['Mausrad / Q', 'Wechsel / Letzte'],
          ['Tab / Esc', 'Rangliste / Pause'],
        ]
          .map(([a, b]) => row(a, '<b>' + b + '</b>'))
          .join('') +
        '</div><div class="pane"><h3>Touch</h3><p>Links bewegen, rechts ziehen zum Zielen. Auch auf den Feuertasten kannst du weiter zielen. Halte WAFFE, ziehe auf ein Symbol und lass los.</p><h3>Capture the Can</h3><p>' +
        M.modes.ctc[1] +
        ' Berühre eine verlorene eigene Dose oder warte 18 Sekunden. Der Phasensender lässt deine Beute zurück.</p><p>Schockgewehr · Rechts eine Kugel abfeuern und mit dem linken Strahl in der Luft treffen.</p></div></div>';
    } else if (k === 'lan') {
      s = '<div id="lobby"></div>';
      footer = '<span>Lokales Netzwerk</span>';
    }
    html('content', key + s);
    html('footer', footer);
    if (show) {
      $('preview').append($('game'));
      preview = true;
      show();
    } else if (view) view.reset();
    if (k === 'lan')
      M.network.open($('lobby'), {
        index: settings.index,
        config: { ...cfg },
        back: () => page('home'),
        play: (g, step, leave) => {
          network = { step, leave };
          begin(g);
        },
        fx: effect,
      });
  }

  function board(g) {
    const net = network ? ' <th>Ping</th>' : '';
    return (
      '<div class="table"><h3>' +
      g.map.name +
      ' · ' +
      M.modes[g.mode][0] +
      '</h3><table><thead><tr><th>Kämpfer</th><th>Pkt.</th><th>Frags</th><th>Tode</th>' +
      (g.mode === 'ctc' ? '<th>Dosen</th><th>Zurück</th>' : g.mode === 'lms' ? '<th>Leben</th>' : '') +
      net +
      '</tr></thead><tbody>' +
      g
        .ranking()
        .map(
          (a) =>
            '<tr class="team' +
            a.team +
            (a.id === g.player.id ? ' self' : '') +
            '"><td>' +
            face(a.index) +
            name(a) +
            '</td><td>' +
            a.score +
            '</td><td>' +
            a.frags +
            '</td><td>' +
            a.deaths +
            '</td>' +
            (g.mode === 'ctc'
              ? '<td>' + a.captures + '</td><td>' + a.returns + '</td>'
              : g.mode === 'lms'
                ? '<td>' + a.lives + '</td>'
                : '') +
            (network ? '<td>' + (a.bot ? 'BOT' : (a.latency || 0) + ' ms') + '</td>' : '') +
            '</tr>',
        )
        .join('') +
      '</tbody></table></div>'
    );
  }
  function effect(type, p, d = {}) {
    if (type === 'event') {
      if (network && game?.mode === 'ctc' && ['redCan', 'blueCan', 'stolen'].includes(d.voice)) {
        const side = d.message.startsWith('Rot') ? 0 : 1;
        d.voice = game.player.team === 1 - side ? 'stolen' : side ? 'blueCan' : 'redCan';
      }
      if (d.message) {
        notice = d.message;
        until = time + 1.55;
      }
      if (d.voice) sound.say(d.voice, d.priority);
      return;
    }
    if (!game) return;
    if (type === 'kill') {
      feed.unshift({
        text: (d.attacker ? name(d.attacker) : 'Arena') + '  ›  ' + name(d.victim) + (d.head ? '  ◎' : ''),
        expires: time + 4,
      });
      feed = feed.slice(0, 4);
      if (d.victim.id === game.player.id) {
        notice = d.attacker && d.attacker !== d.victim ? 'Erwischt von ' + name(d.attacker) : 'Eliminiert';
        until = time + 1.6;
      }
    }
    if (type === 'pickup' && d.actor?.id === game.player.id) {
      note = '+ ' + d.label;
      noteUntil = time + 1.35;
    }
    if (type === 'boom' && d.combo) {
      notice = 'Schock-Kombo';
      until = time + 1.15;
    }
    view.fx(type, p, d);
    if (type !== 'beam') sound.fx(type, p, d, watch || game.player);
  }
  function begin(netGame = null) {
    preview = false;
    paused = false;
    score = false;
    feed = [];
    until = noteUntil = 0;
    time = 0;
    acc = 0;
    sound.unlock();
    input.clear();
    game =
      netGame ||
      new M.Game({ ...(screen === 'tournament' ? M.ladder[stage] : cfg), index: settings.index }, effect);
    watch = game.player;
    $('viewport').append($('game'));
    $('viewport').hidden = false;
    $('shell').hidden = $('overlay').hidden = $('board').hidden = true;
    $('hud').hidden = false;
    $('touch').hidden = !input.touch;
    $('cross').className = 'c' + settings.cross;
    $('slots').innerHTML = M.weapons
      .map(
        (w, i) =>
          '<span title="' +
          w.name +
          '">' +
          icon(i) +
          '<small>' +
          ['1', 'F', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'R', 'E'][i] +
          '</small><i></i></span>',
      )
      .join('');
    view.load(game.map, game);
    playing = true;
    delay = network ? 0 : 3.1;
    last = performance.now();
    sound.start(game.map.id);
    input.lock();
    redraw();
  }
  function pause() {
    if (!playing || paused) return;
    paused = true;
    input.clear();
    score = false;
    $('board').hidden = $('touch').hidden = true;
    document.exitPointerLock?.();
    sound.pause();
    $('overlay').hidden = false;
    html(
      'overlay',
      '<section class="dialog"><h2>' +
        (network ? 'Netzwerkspiel läuft' : 'Pause') +
        '</h2>' +
        btn('resume', 'Fortsetzen', 'gold', 'play') +
        btn('options', 'Einstellungen', '', 'settings') +
        (!network ? btn('retry', 'Neu starten') : '') +
        btn('exit', 'Hauptmenü', '', 'back') +
        '</section>',
    );
  }
  function end() {
    if (!playing) return;
    playing = false;
    paused = false;
    input.clear();
    document.exitPointerLock?.();
    $('hud').hidden = $('board').hidden = $('touch').hidden = true;
    $('overlay').hidden = false;
    sound.stop();
    sound.unlock();
    const g = game,
      a = g.player,
      cup = Number.isInteger(g.options.stage) && !network;
    let unlock = '';
    if (!a.spectator) {
      stats.matches++;
      stats.wins += Number(g.won);
      stats.seconds += Math.round(g.time);
      for (const k of ['frags', 'deaths', 'headshots', 'captures', 'returns']) stats[k] += a[k];
      if (g.won && cup && stage === stats.stage) {
        stats.stage++;
        unlock = M.roster[stage + 8].name + ' freigeschaltet';
      }
      save();
    }
    const result = a.spectator
      ? 'Match beendet'
      : g.won
        ? cup && stage === 7
          ? 'Turnier gewonnen'
          : 'Sieg'
        : 'Niederlage';
    const line =
      g.mode === 'assault'
        ? (g.winner ? 'Blau' : 'Rot') + ' gewinnt · ' + g.scores.join(' – ')
        : g.teams
          ? 'Rot ' + g.scores[0] + ' – ' + g.scores[1] + ' Blau'
          : name(g.actors[g.winner]) + ' gewinnt';
    html(
      'overlay',
      '<section class="results"><h2>' +
        result +
        ' · ' +
        line +
        '</h2>' +
        (unlock ? '<p>' + unlock + '</p>' : '') +
        board(g) +
        '<div class="row">' +
        btn('exit', 'Menü', '', 'back') +
        (network
          ? ''
          : btn(
              cup && g.won && stage < 7 ? 'next' : 'retry',
              cup && g.won && stage < 7 ? 'Nächste Liga' : 'Noch einmal',
              'gold',
              'play',
            )) +
        '</div></section>',
    );
    if (!a.spectator) sound.say(g.won ? (cup && stage === 7 ? 'complete' : 'victory') : 'defeat', 5);
  }
  function direction(a, p) {
    const bearing = Math.atan2(p.x - a.x, a.z - p.z) - a.yaw;
    const arrow = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'][((Math.round((bearing * 4) / Math.PI) % 8) + 8) % 8];
    return (
      arrow +
      ' ' +
      Math.round(Math.hypot(a.x - p.x, a.z - p.z)) +
      ' m' +
      (p.y > a.y + 2 ? ' oben' : p.y < a.y - 2 ? ' unten' : '')
    );
  }
  function redraw() {
    const g = game,
      a = watch,
      p = g.player;
    const rank = g.ranking();
    const can = (c) =>
      c.home
        ? c.team === p.team
          ? 'Eigene Basis'
          : 'Basis'
        : !c.carrier
          ? 'Frei ' + Math.ceil(c.wait) + 's'
          : c.carrier.id === p.id
            ? 'Du trägst sie'
            : c.team === p.team
              ? 'Gestohlen'
              : name(c.carrier) + ' trägt';
    const timer = g.mode === 'lms' ? a.lives + ' Leben' : g.overtime ? 'OVERTIME' : clock(Math.ceil(g.remaining));
    const points = g.teams ? g.scores : [a.score, rank[0].score];
    const left = g.teams ? 'Rot' : 'Du',
      right = g.teams ? 'Blau' : 'Spitze';
    const detail =
      g.mode === 'dom'
        ? '<div class="relay">' +
          g.points.map((pt, i) => '<b class="team' + pt.team + '">' + 'ABC'[i] + '</b>').join('') +
          '</div>'
        : '';
    html(
      'status',
      '<span class="team0">' +
        left +
        ' <b>' +
        points[0] +
        '</b>' +
        (g.mode === 'ctc' ? '<small>' + can(g.cans[0]) + '</small>' : '') +
        '</span><strong>' +
        timer +
        '</strong><span class="team1"><b>' +
        points[1] +
        '</b> ' +
        right +
        (g.mode === 'ctc' ? '<small>' + can(g.cans[1]) + '</small>' : '') +
        '</span>' +
        detail,
    );
    html(
      'feed',
      feed
        .filter((f) => f.expires > time)
        .map((f) => '<div>' + f.text + '</div>')
        .join(''),
    );
    html(
      'vitals',
      face(a.index) +
        '<div><span class="hp">✚ ' +
        Math.ceil(a.health) +
        '</span><small>◆ ' +
        Math.ceil(a.armor) +
        '</small></div>',
    );
    const w = a.weapon,
      ammo = g.mode === 'insta' || !M.weapons[w].max ? '∞' : Math.ceil(a.ammo[w]);
    html(
      'ammo',
      '<span>' +
        icon(w) +
        ammo +
        '</span><small>' +
        (a.dual && w === 2 ? 'Dual · ' : '') +
        M.weapons[w].name +
        (a.loaded ? ' × ' + a.loaded : '') +
        '</small><i style="width:' +
        Math.round((a.charge || 0) * 100) +
        '%"></i>',
    );
    for (let j = 0; j < 13; j++) {
      const b = $('slots').children[j];
      b.className = (j === w ? 'selected ' : '') + (a.owned[j] ? 'owned' : '');
      b.lastElementChild.style.width =
        (M.weapons[j].max ? Math.min(1, a.ammo[j] / M.weapons[j].max) : 1) * 100 + '%';
    }
    $('damage').style.opacity = Math.min(1, a.hit * 3.4);
    $('hit').style.opacity = a.confirm > 0 ? 1 : 0;
    $('scope').hidden = a.zoom <= 1;
    $('cross').hidden = a.dead;
    let mission = '';
    if (g.mode === 'assault' && !g.overtime && !g.done) {
      const goal = g.target();
      mission =
        (g.attack === a.team ? 'Angriff' : 'Verteidigung') +
        ' · ' +
        ['Generator', 'Netzknoten', 'Zentrale'][g.scores[g.attack]] +
        ' ' +
        Math.floor(g.progress * 100) +
        '% · ' +
        direction(a, goal);
    }
    const cues =
      mission ||
      (a.remote
        ? 'Supernova · Primär zum Zünden'
        : a.lock
          ? 'Ziel erfasst'
          : a.carry >= 0
            ? g.cans[a.team].home
              ? 'Deine Basis · ' + direction(a, g.map.bases[a.team])
              : 'Eigene Dose zurückholen'
            : a.beacon
              ? 'Sprungmodul aktiv'
              : '');
    html(
      'bonuses',
      ['damage', 'shield', 'jumpBoost', 'invis']
        .filter((k) => a[k] > 0)
        .map((k) => M.power[k === 'jumpBoost' ? 'jump' : k] + ' ' + Math.ceil(a[k]) + ' s')
        .join('<br>'),
    );
    html('banner', delay > 0 ? String(Math.min(3, Math.ceil(delay))) : until > time ? notice : '');
    html(
      'hint',
      a !== p
        ? 'Zuschauer · ' + name(a)
        : p.dead
          ? 'Wiedereinstieg in ' + Math.max(0, Math.ceil(p.respawn)) + ' s'
          : cues || (time < 4.5 ? M.modes[g.mode][1] : noteUntil > time ? note : ''),
    );
    if (score) {
      html('board', board(g));
      $('board').hidden = false;
    }
  }
  function run(now) {
    const dt = Math.max(0, Math.min(0.12, (now - last) * 0.001));
    last = now;
    if (preview) {
      previewTime += dt;
      view.preview(previewTime, dt);
    } else if (playing && (!paused || network)) {
      time += dt;
      acc += dt;
      if (delay > 0) {
        const old = delay;
        delay = Math.max(0, delay - dt);
        acc = 0;
        if (Math.ceil(old) > Math.ceil(delay)) sound.say(['fight', 'one', 'two', 'three'][Math.ceil(delay)], 3);
        if (!delay && game.mode === 'ctc') game.event('Capture the Can', 'defend', 2);
      }
      while (acc >= 1 / 60 && !game.done) {
        const i = paused ? {} : input.read(1 / 60);
        if (network) network.step(1 / 60, i);
        else game.step(1 / 60, i);
        acc -= 1 / 60;
      }
      const p = game.player;
      watch =
        p.spectator || (p.dead && game.mode === 'lms' && p.lives <= 0) ? game.actors.find((a) => !a.dead) || p : p;
      if (!paused) {
        view.draw(watch, dt);
        redraw();
      }
      if (game.done) end();
    }
    if (!paused) sound.update();
    requestAnimationFrame(run);
  }

  function applySettings() {
    document.documentElement.style.setProperty('--size', settings.buttons / 100);
    $('cross').className = 'c' + settings.cross;
    sound.volume();
  }
  document.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]'),
      k = e.target.closest('[data-page]')?.dataset.page;
    if (!k && !pick) return;
    if (pick) {
      const i = +pick.dataset.pick;
      const list = pick.closest('.pane'),
        scroll = list?.scrollTop || 0;
      const area = $('content').querySelector('.columns'),
        offset = area?.scrollTop || 0;
      if (screen === 'tournament') stage = i;
      else if (screen === 'actor') chosen = i;
      else if (screen === 'weapon') gun = i;
      else cfg.map = i;
      page(screen);
      if (list) {
        $('content').querySelector('.pane').scrollTop = scroll;
        $('content').querySelector('.columns').scrollTop = offset;
      }
      return;
    }
    if (k === 'resume') {
      paused = false;
      last = performance.now();
      $('overlay').hidden = true;
      $('touch').hidden = !input.touch;
      sound.unlock();
      input.lock();
    } else if (k === 'options') {
      html(
        'overlay',
        '<section class="results">' + settingsPanel() + btn('resume', 'Fortsetzen', 'gold', 'play') + '</section>',
      );
    } else if (k === 'exit') {
      playing = paused = false;
      network?.leave();
      network = null;
      game = null;
      watch = null;
      sound.stop();
      sound.unlock();
      page('home');
    } else if (['begin', 'next', 'retry'].includes(k)) {
      if (k === 'next') stage++;
      begin();
    } else if (k === 'advanced') {
      advanced = !advanced;
      page('quick');
    } else if (k === 'choose') {
      settings.index = chosen;
      save();
      page('home');
    } else {
      if (k === 'tournament') stage = Math.min(7, stats.stage);
      if (k === 'actor') chosen = settings.index;
      page(k);
    }
  });
  document.addEventListener('input', (e) => {
    const el = e.target,
      k = el.dataset.pref;
    if (!k) return;
    settings[k] = el.type === 'checkbox' ? el.checked : +el.value;
    if (el.nextElementSibling?.tagName === 'OUTPUT') el.nextElementSibling.textContent = el.value;
    applySettings();
    save();
  });
  document.addEventListener('change', (e) => {
    const el = e.target,
      k = el.dataset.field;
    if (!k) return;
    if (k === 'cross') {
      settings.cross = +el.value;
      applySettings();
      save();
      return;
    }
    cfg[k] = el.type === 'checkbox' ? el.checked : k === 'mode' ? el.value : +el.value;
    if (k === 'mode') {
      cfg.limit = { ctc: 3, dom: 80 }[cfg.mode] || 15;
      if (cfg.mode === 'assault') cfg.minutes = 3;
      if (M.teamModes.includes(cfg.mode) && cfg.count % 2) cfg.count++;
    }
    page('quick');
  });
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || e.repeat) return;
    if (!playing && screen !== 'home' && $('overlay').hidden) {
      if (screen === 'lan') M.network.close?.();
      page('home');
    }
  });
  try {
    view = new M.View($('game'), settings);
  } catch (error) {
    $('failure').hidden = false;
    $('failure').textContent =
      'WebGL 2 konnte nicht gestartet werden. Bitte Hardwarebeschleunigung aktivieren und die Seite neu laden.';
    console.error(error);
    return;
  }
  input = new M.Input(
    settings,
    () => game,
    () => playing && !paused,
    pause,
    (value) => {
      score = value;
      if (!value) $('board').hidden = true;
    },
  );
  applySettings();
  page('home');
  requestAnimationFrame(run);
  M.session = () => ({ game, view, playing, paused, settings, stats, screen, input, delay, sound, watch });
})();

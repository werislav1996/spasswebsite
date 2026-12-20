(() => {
  'use strict';
  const M = globalThis.MIA,
    $ = (id) => document.getElementById(id);
  function graphicsError(error) {
    $('shell').hidden = true;
    $('failure').hidden = false;
    $('retry').onclick = () => location.reload();
    $('retry').focus();
    console.warn('Unreal Tedament: Grafikstart fehlgeschlagen', error);
  }
  if (!M?.View || !M.roster) return graphicsError('Die 3D-Module konnten nicht geladen werden.');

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
    detail: matchMedia('(pointer:coarse)').matches ? 0 : 1,
    cross: 0,
    damageNumbers: true,
    calmDamage: matchMedia('(prefers-reduced-motion: reduce)').matches,
    skill: 1,
    cupLimit: 5,
    regalia: -1,
    intro: !matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
  const stats = {
    stage: 0,
    assaultWins: 0,
    wins: 0,
    matches: 0,
    bestStreak: 0,
    rivals: 0,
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
  if (!Number.isInteger(settings.regalia) || settings.regalia < 0 || settings.regalia > stats.stage)
    settings.regalia = stats.stage;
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
    ['detail', 0, 2],
  ])
    settings[k] = Math.max(lo, Math.min(hi, settings[k]));
  if (!Number.isInteger(settings.detail)) settings.detail = matchMedia('(pointer:coarse)').matches ? 0 : 1;
  if (!M.roster[settings.index] || settings.index > 7 + stats.stage) settings.index = 0;
  for (const key of ['skill', 'cupLimit']) {
    if (!Number.isInteger(settings[key]) || !M.skillNames[settings[key]]) settings[key] = key === 'skill' ? 1 : 5;
  }
  const cfg = {
    map: 8,
    mode: 'ctc',
    count: 8,
    minutes: 8,
    skill: settings.skill,
    limit: 3,
    lives: 5,
    team: 0,
    friendly: false,
  };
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
    gun = 9,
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
    previewTime = 0,
    watch,
    podium = null,
    openingDuration = 0,
    openingRemaining = 0;
  // WebGL attributes are fixed at context creation. Replace the canvas only
  // between rounds or previews, never while applying the pause menu.
  function prepareView() {
    const antialias = M.antialias(settings);
    if (view && view.antialias === antialias && (settings.detail !== 2 || view.r.getContext().getContextAttributes()?.antialias))
      return true;
    const current = $('game');
    const canvas = view ? current.cloneNode(false) : current;
    try {
      const gl = canvas.getContext('webgl2', { alpha: true, antialias, powerPreference: 'high-performance' });
      if (!gl || (settings.detail === 2 && !gl.getContextAttributes()?.antialias))
        throw new Error('WebGL 2 oder Kantenglättung ist nicht verfügbar.');
      const next = new M.View(canvas, settings);
      if (view) {
        view.reset();
        view.r.dispose();
        view.r.forceContextLoss();
        current.replaceWith(canvas);
      }
      view = next;
      return true;
    } catch (error) {
      if (settings.detail === 2) {
        $('failure').querySelector('p').textContent =
          'Ultra benötigt WebGL 2 mit Kantenglättung. Versuche einen anderen Browser oder wähle Kompakt.';
        const compact = document.createElement('button');
        compact.className = 'btn';
        compact.textContent = 'Kompakt starten';
        compact.onclick = () => {
          settings.detail = 0;
          save();
          location.reload();
        };
        $('retry').after(compact);
      }
      graphicsError(error);
      return false;
    }
  }
  if (!prepareView()) return;
  const sound = new M.Sound(settings);
  const damageHud = new M.DamageHud($('damage'), settings, sound);
  const feedback = new M.Feedback({
    number: $('outgoing'),
    frag: $('frag'),
    death: $('down'),
    face,
    icon,
    name,
    settings,
  });
  const symbols = {
    left: 'M15 4l-8 8 8 8',
    right: 'M9 4l8 8-8 8',
    shield: 'M3 5l9-3 9 3v7l-9 10-9-10zM12 3v18',
    cross: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7z',
    target: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 0v7m0 10v7M0 12h7m10 0h7',
    cat: 'M1 3l6 4h10l6-4-3 14-8 5-8-5zM6 11l4 3m8-3-4 3',
    can: 'M3 6c0-5 18-5 18 0s-18 5-18 0v12c0 5 18 5 18 0V6M3 15q9 6 18 0',
    spin: 'M18 9l3 3 2-4M21 11a9 9 0 1 0-3 8',
    close: 'M4 4l16 16M20 4L4 20',
    tournament: 'M5 3h14v4c0 6-3 9-7 9S5 13 5 7zM5 5H1q0 7 6 7M19 5h4q0 7-6 7M12 16v5m-6 0h12',
    quick: 'M14 1 3 14h8l-1 9 11-14h-8z',
    skill: 'M3 20v-5h3v5zM10 20V9h3v11zM17 20V4h3v16z',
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
    ['quick', 'Sofortspiel'],
    ['tournament', 'Turnier'],
    ['actor', 'Kämpfer'],
    ['weapon', 'Waffenkammer'],
    ['atlas', 'Arenen'],
    ['settings', 'Einstellungen'],
    ['stats', 'Statistiken'],
    ['help', 'Steuerung'],
  ];
  // Gezeichnete Versalien mit gemeinsamen Konturen für den Turnierschriftzug.
  function crest() {
    const chars = {
      U: [80, 'M0 0H23V59L28 64H52L57 59V0H80V69L66 83H13L0 70Z'],
      N: [79, 'M0 82V0H24L57 45V0H79V82H56L22 38V82Z'],
      R: [81, 'M0 0H66L78 12V43L63 55L81 82H54L37 56H23V82H0ZM23 19V37H50L55 32V23L51 19Z'],
      E: [69, 'M0 0H69V19H23V31H60L54 49H23V63H69V82H0Z'],
      A: [86, 'M0 82L27 0H60L86 82H61L57 68H28L24 82ZM34 49H52L43 18Z'],
      L: [64, 'M0 0H24V62H64L58 82H0Z'],
      T: [75, 'M0 0H75V21H49V82H26V21H0Z'],
      D: [78, 'M0 0H59L78 19V63L59 82H0ZM24 20V62H46L54 54V28L46 20Z'],
      M: [94, 'M0 82V0H28L47 38L66 0H94V82H72V33L49 74H45L22 33V82Z'],
    };
    function word(str, id, x, y, scale) {
      let cursor = 0;
      const glyphs = Array.from(str, (c) => {
        let [w, d] = chars[c],
          el = '<path transform="translate(' + cursor + ')" d="' + d + '"/>';
        cursor += w + 5;
        return el;
      }).join('');
      return (
        '<g fill-rule="evenodd" stroke-linejoin="bevel" transform="translate(' +
        x +
        ' ' +
        y +
        ') skewX(-17) scale(' +
        scale +
        ' 1.02)"><g id="' +
        id +
        'word">' +
        glyphs +
        '</g>' +
        '<use href="#' +
        id +
        'word" transform="translate(3 8)" stroke="#080e16" stroke-width="10"/>' +
        '<use href="#' +
        id +
        'word" transform="translate(2 5)" fill="#482919" stroke="' +
        (id === 'hot' ? '#b74e08' : '#526078') +
        '" stroke-width="4"/>' +
        '<use href="#' +
        id +
        'word" fill="url(#' +
        id +
        ')" stroke="url(#edge)" stroke-width="2.7"/></g>'
      );
    }
    return (
      '<svg role="img" aria-label="Unreal Tedament" class="crest" viewBox="0 0 700 216"><defs>' +
      '<linearGradient id="edge" x2="0" y2="1"><stop stop-color="white"/><stop offset=".42" stop-color="#fff6dc"/><stop offset=".56" stop-color="#70432b"/><stop offset="1" stop-color="#ffb947"/></linearGradient>' +
      '<linearGradient id="ice" x2=".05" y2="1"><stop stop-color="#ecf7ff"/><stop offset=".22" stop-color="#a7bdd0"/><stop offset=".46" stop-color="white"/><stop offset=".512" stop-color="#708192"/><stop offset=".74" stop-color="#dbe7f4"/><stop offset="1" stop-color="#fcffff"/></linearGradient>' +
      '<linearGradient id="hot" x2=".05" y2="1"><stop stop-color="#fff0ac"/><stop offset=".26" stop-color="#ffb321"/><stop offset=".45" stop-color="#ffe487"/><stop offset=".53" stop-color="#ed7a05"/><stop offset=".94" stop-color="#ffc44a"/><stop offset="1" stop-color="#fff0a8"/></linearGradient></defs>' +
      '<path fill="url(#ice)" d="M533 16h137l-73 17h-69zM524 45h112l-70 17h-47zM516 74h79l-73 17h-11z"/>' +
      word('UNREAL', 'ice', 69, 10, 0.931) +
      word('TEDAMENT', 'hot', 35, 103, 1.005) +
      '<path fill="url(#hot)" d="M10 204h602L93 211H7z"/></svg>'
    );
  }
  function leagueEntries() {
    return stats.stage === M.ladder.length ? [...M.ladder, M.assaultFinal] : M.ladder;
  }
  function tournamentOptions() {
    const entry = leagueEntries()[stage];
    return { ...entry, skill: Math.min(entry.skill, settings.cupLimit) };
  }
  function difficultyControl(cup) {
    const choices = cup ? [...M.skillNames.slice(0, -1), 'Automatisch'] : M.skillNames;
    const field = cup ? 'cupLimit' : 'skill';
    return row(cup ? 'Max. Bot-Stufe' : 'Bot-Stärke', select(field, choices, settings[field]));
  }
  function profileContent(key) {
    const title = key === 'home' ? '<small>Spielerprofil</small>' : '';
    return face(settings.index) + '<span>' + title + M.roster[settings.index].name + '</span>' + svg('actor');
  }
  function home() {
    const main = menu
      .slice(0, 6)
      .map(([key, text]) =>
        btn(
          key,
          text + (key === 'tournament' && stats.stage ? '<small>' + pad(stats.stage) + '/08</small>' : ''),
          key === 'quick' ? 'gold' : '',
          key,
        ),
      )
      .join('');
    const extra = menu
      .slice(6)
      .map(([key, text]) => '<button data-page="' + key + '">' + svg(key) + text + '</button>')
      .join('');
    return (
      '<div class="home">' +
      crest() +
      '<nav aria-label="Hauptmenü">' +
      main +
      '<div class="utilities">' +
      extra +
      '</div></nav></div>'
    );
  }
  function homeFooter() {
    const links = M.offline
      ? '<span>Offline-Version</span>'
      : '<a class="exit" href="../index.html#spiele">' +
        svg('back') +
        ' Katalog</a>' +
        '<a download="Unreal-Tedament.html" href="MIAULENNIUM.html" class="exit">' +
        svg('download') +
        ' Offline-Download</a>';
    const step = (direction, arrow, label) =>
      '<button data-skill-step="' + direction + '" aria-label="' + label + '">' + svg(arrow) + '</button>';
    return (
      '<div class="studioBlock"><div class="studio">' +
      svg('cat') +
      'Nassfutter <i>Studios</i></div>' +
      '<div class="links">' +
      (persist ? links : '<strong>Speichern blockiert</strong>' + links) +
      '</div></div>' +
      '<i class="vent"></i><div class="difficulty"><label for="skillHome">Bot-Stärke</label><div class="selector">' +
      step(-1, 'left', 'Bot-Stärke senken') +
      select('skill', M.skillNames, settings.skill).replace('<select ', '<select id="skillHome" ') +
      step(1, 'right', 'Bot-Stärke erhöhen') +
      '</div></div>' +
      '<button data-page="dominion" class="deploy"><span>Orbital Dominion<small>Capture the Can &nbsp; / &nbsp; 4 gegen 4</small></span>' +
      '<strong>' +
      svg('play') +
      'Direktstart</strong></button>'
    );
  }
  function panel(title, body, style = '') {
    return (
      '<section class="panelCard ' +
      style +
      '"><h3>' +
      title +
      '</h3><div class="panelBody">' +
      body +
      '</div></section>'
    );
  }
  function stepper(action, label, middle) {
    const arrow = (dir, text, key) =>
      '<button type="button" data-panel-step="' +
      action +
      '" data-dir="' +
      dir +
      '" aria-label="' +
      label +
      ' ' +
      text +
      '">' +
      svg(key) +
      '</button>';
    return (
      '<div class="panelStep">' + arrow(-1, 'zurück', 'left') + middle + arrow(1, 'weiter', 'right') + '</div>'
    );
  }
  // Das echte Auswahlfeld bleibt für Tastatur, Touch und direkte Auswahl erhalten.
  function choice(label, key, options, value) {
    const field = select(key, options, value).replace('<select ', '<select aria-label="' + label + '" ');
    return (
      '<div class="panelChoice ' + key + '"><span>' + label + '</span>' + stepper('option', label, field) + '</div>'
    );
  }
  function config() {
    const team = M.teamModes.includes(cfg.mode);
    const nums = (label, key, values) =>
      choice(
        label,
        key,
        Array.from(new Set([...values, cfg[key]]))
          .sort((a, b) => a - b)
          .map((n) => [n, n || 'Ohne']),
        cfg[key],
      );
    const counts = Array.from({ length: 13 }, (_, i) => i + 4).filter((n) => !team || n % 2 === 0);
    let limits;
    if (cfg.mode === 'lms') limits = nums('Leben', 'lives', [1, 3, 5, 8, 10, 15]);
    else if (cfg.mode === 'assault') limits = nums('Min. je Seite', 'minutes', [1, 2, 3, 5, 8, 10, 15, 20]);
    else {
      const title = cfg.mode === 'ctc' ? 'Dosen' : cfg.mode === 'dom' ? 'Punkte' : 'Fraglimit';
      limits =
        nums('Minuten', 'minutes', [0, 3, 5, 8, 10, 15, 20]) +
        nums(title, 'limit', cfg.mode === 'ctc' ? [1, 2, 3, 5, 8, 10] : [5, 10, 15, 20, 30, 50, 100, 150, 250]);
    }
    return panel(
      'Spielregeln',
      choice(
        'Spielmodus',
        'mode',
        Object.entries(M.modes).map(([id, [text]]) => [id, text]),
        cfg.mode,
      ) +
        choice('Bot-Stärke', 'skill', M.skillNames, settings.skill) +
        nums('Teilnehmer', 'count', counts) +
        limits +
        (team
          ? choice('Dein Team', 'team', ['Rot', 'Blau'], cfg.team) + row('Teamschaden', check('friendly', true))
          : '') +
        '<p>' +
        M.modes[cfg.mode][1] +
        '</p>' +
        (advanced ? '<div class="panelAdvanced"><h4>Erweitert</h4>' + preferences(true) + '</div>' : ''),
      'panelRules',
    );
  }
  function preferences(small = false) {
    return (
      row('Sichtfeld', range('fov', 75, 118)) +
      row('Maus', range('sensitivity', 0.25, 3, 0.05)) +
      row('Wippen', check('bob')) +
      row('Ruhige Trefferanzeige', check('calmDamage')) +
      (small ? '' : row('Schadenszahlen', check('damageNumbers'))) +
      choice('Details · nächste Runde', 'detail', ['Kompakt', 'Hohe Details', 'Ultra'], settings.detail) +
      (small
        ? ''
        : row('Y invertieren', check('invert')) +
          row('Auflösung %', range('resolution', 50, 150, 5)) +
          choice('Fadenkreuz', 'cross', ['Kreuz', 'Punkt', 'Ring', 'Winkel'], settings.cross))
    );
  }
  function settingsPanel() {
    return (
      '<div class="columns panels panelPair panelSettings">' +
      panel('Darstellung & Maus', preferences() + row('Kamerafahrt zum Start', check('intro'))) +
      panel(
        'Ton',
        row('Musik', range('music', 0, 100)) +
          row('Effekte', range('sfx', 0, 100)) +
          row('Ansagen', range('voice', 0, 100)) +
          '<h4>Touch</h4>' +
          row('Empfindlichkeit', range('touchSensitivity', 0.3, 3, 0.05)) +
          row('Tasten %', range('buttons', 70, 135, 5)) +
          row('Zielhilfe', check('assist')),
      ) +
      '</div>'
    );
  }
  function panelNumbers(rows) {
    return rows
      .map(([key, value]) => '<div class="panelFact"><span>' + key + '</span><b>' + value + '</b></div>')
      .join('');
  }
  function statisticsPanel() {
    const meter = (symbol, label, value) =>
      '<div class="panelMetric">' +
      svg(symbol) +
      '<small>' +
      label +
      '</small><strong>' +
      value +
      '</strong></div>';
    return (
      '<div class="columns panels panelPair panelStats">' +
      panel(
        'Laufbahn',
        meter('tournament', 'Siege', stats.wins) +
          panelNumbers([
            ['Runden', stats.matches],
            ['Direkte Duelle gewonnen', stats.rivals],
            ['Spielzeit', clock(stats.seconds)],
            ['Turnier', stats.stage + ' / 8'],
          ]) +
          '<div class="panelProgress" aria-hidden="true">' +
          M.ladder.map((_, i) => '<i class="' + (i < stats.stage ? 'won' : '') + '"></i>').join('') +
          '</div>',
      ) +
      panel(
        'Alle Kämpfer',
        meter('target', 'Abschüsse', stats.frags) +
          panelNumbers([
            ['Beste Abschussserie', stats.bestStreak],
            ['Kopftreffer', stats.headshots],
            ['Tode', stats.deaths],
            ['Eroberte Dosen', stats.captures],
            ['Rückgaben', stats.returns],
          ]),
      ) +
      '</div>'
    );
  }
  function helpPanel() {
    return (
      '<div class="columns panels panelPair panelHelp">' +
      panel(
        'Tastatur & Maus',
        panelNumbers([
          ['WASD', 'Laufen'],
          ['Maus', 'Zielen'],
          ['Links / Rechts', 'Primär / Alternativ'],
          ['Leertaste', 'Sprung · am Scheitel erneut'],
          ['Doppelt / Shift', 'Dodge · auch von Wänden'],
          ['B bei 100', 'Adrenalin · 8 s Tempo'],
          ['1–0 · F · R · E', 'Waffen · Säge · Nova · Sender'],
          ['Mausrad / Q', 'Wechsel / Letzte'],
          ['Tab / Esc', 'Rangliste / Pause'],
        ]),
      ) +
      panel(
        'Touch',
        '<p>Links bewegen, rechts ziehen zum Zielen. Auch auf den Feuertasten kannst du zielen. ' +
          'Halte WAFFE, ziehe und lass los. Für den Doppelsprung am höchsten Punkt erneut springen. ' +
          'Im Wasser die Leertaste oder SPRUNG zum Aufsteigen halten. Bei vollem Adrenalin BOOST antippen.</p><h4>Capture the Can</h4><p>' +
          M.modes.ctc[1] +
          ' Berühre eine verlorene eigene Dose oder warte 18 Sekunden. Der Phasensender lässt deine Beute zurück.</p>' +
          '<h4>Schockgewehr</h4><p>Rechts eine Kugel abfeuern und mit dem linken Strahl in der Luft treffen.</p>' +
          '<h4>Treffer</h4><p>Ein Bogen zeigt, woher der Angriff kam. Oben ist vorne. Ein Schild zeigt verlorene Rüstung, ' +
          'ein Plus verlorenes Leben. Das weisse Kreuz bestätigt deinen Treffer. Die Zahl daneben zählt den angerichteten Schaden. Gold markiert den Abschuss. Unter 30 Leben erscheint KRITISCH.</p>',
      ) +
      '</div>'
    );
  }

  const arenaOrder = [8, 0, 1, 2, 3, 4, 5, 6, 7];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let cameraIndex = 0,
    rotationStopped = reducedMotion.matches,
    dragModel = null;
  function previewDelta(dt) {
    if (view.flyby) return dt;
    if (screen !== 'actor' && screen !== 'weapon') return reducedMotion.matches ? 0 : dt * 0.74;
    if (dragModel || rotationStopped) return 0;
    return dt * (screen === 'weapon' ? 0.44 : 0.74);
  }
  function railButton(i, selected, body, disabled = false) {
    return (
      '<button type="button" data-pick="' +
      i +
      '" aria-pressed="' +
      selected +
      '" class="' +
      (selected ? 'on' : '') +
      '"' +
      (disabled ? ' disabled' : '') +
      '>' +
      body +
      '</button>'
    );
  }
  function mapList(cup) {
    const entries = cup ? leagueEntries() : M.maps;
    const ids = cup ? entries.map((_, i) => i) : arenaOrder;
    return panel(
      cup ? 'Turnierleiter' : 'Arena wählen',
      '<div class="pane panelList">' +
        ids
          .map((i) =>
            railButton(
              i,
              i === (cup ? stage : cfg.map),
              '<small>' +
                (entries[i].assaultFinal ? '+' : pad(i + 1)) +
                '</small><span>' +
                entries[i].name +
                '</span>' +
                (cup && (entries[i].assaultFinal ? stats.assaultWins > 0 : i < stats.stage) ? '<b aria-label="Gewonnen">✓</b>' : ''),
              cup && i > stats.stage,
            ),
          )
          .join('') +
        '</div>',
      'panelRail',
    );
  }
  function stagePanel(o) {
    if (o.assaultFinal) {
      return panel(
        'Abschlussliga',
        '<div class="stageTitle">' + svg('tournament') + '<small>Optional · 08/08 geschafft</small></div>' +
          '<h4>Orbital Dominion</h4><p>Assault · Mit drei Bots gegen vier. Überlade die drei Anlagen der Reihe nach. ' +
          'Verteidige sie nach dem Seitenwechsel.</p>' +
          '<div class="stageFacts"><b>3 Min. je Seite</b><b id="stageSkill">' + M.skillNames[o.skill] + '</b></div>' +
          choice('Max. Bot-Stufe', 'cupLimit', [...M.skillNames.slice(0, -1), 'Automatisch'], settings.cupLimit) +
          '<div class="rivalHint"><b>' + (stats.assaultWins ? 'Siege · ' + stats.assaultWins : 'Zugabe') +
          '</b> Dein Meistertitel und deine Ausrüstung bleiben erhalten.</div>',
        'panelStage',
      );
    }
    const rival = M.rivalIndex(stage, settings.index);
    const unit = { ctc: 'Dosen', lms: 'Leben', dom: 'Punkte' }[o.mode] || 'Frags';
    return panel(
      'Etappe',
      '<div class="stageTitle">' +
        svg('tournament') +
        '<small>Liga ' +
        pad(stage + 1) +
        ' / 08</small></div>' +
        '<h4>' +
        o.name +
        '</h4><p>' +
        M.modes[o.mode][1] +
        '</p>' +
        '<div class="stageFacts"><b>' +
        o.count +
        ' Kämpfer · ' +
        o.limit +
        ' ' +
        unit +
        '</b><b id="stageSkill">' +
        M.skillNames[o.skill] +
        '</b></div>' +
        choice('Max. Bot-Stufe', 'cupLimit', [...M.skillNames.slice(0, -1), 'Automatisch'], settings.cupLimit) +
        '<div class="stageReward">' +
        face(stage + 8) +
        '<div><small>' +
        (stats.stage > stage ? 'Freigeschaltet' : 'Sieg schaltet frei') +
        '</small>' +
        '<strong>' +
        M.roster[stage + 8].name +
        '</strong><span class="stageArmour">' +
        M.regaliaNames[stage + 1] +
        '</span></div></div>' +
        '<div class="rivalHint"><b>Rivale · ' +
        M.roster[rival].name +
        '</b> ' +
        M.botPersona(rival).hint +
        '</div>',
      'panelStage',
    );
  }
  function cameraControl(atlas) {
    const current = '<span id="cameraIndex" aria-live="polite">' + pad(cameraIndex + 1) + '</span>';
    return atlas
      ? '<div class="atlasCamera">' +
          stepper('camera', 'Kamera', '<span>Kamera ' + current + ' / 08</span>') +
          (cfg.map === 8
            ? '<button type="button" id="formation" aria-pressed="false">' + svg('play') + 'Formationsflug</button>'
            : '') +
          '</div>'
      : '<div class="cameraBadge">' +
          svg('target') +
          ' Cam ' +
          current +
          '</div>' +
          '<div class="panelCamera">' +
          stepper('camera', 'Ansicht', '<span>Ansicht</span>') +
          '</div>';
  }
  function mapPreview(map) {
    return panel(
      map.name,
      '<div id="preview">' + cameraControl(false) + '</div><p>' + map.desc + '</p>',
      'panelScene',
    );
  }
  function atlasPanel(map) {
    return (
      '<div class="columns atlasView"><div id="preview"></div>' +
      '<div class="atlasCaption"><small>Arena ' +
      pad(cfg.map + 1) +
      ' / 09</small>' +
      '<h3>' +
      map.name +
      '</h3><p>' +
      map.desc +
      '</p></div>' +
      cameraControl(true) +
      '<div id="arenaMenu" hidden>' +
      mapList(false) +
      '</div></div>'
    );
  }
  function rotationLabel() {
    return svg('spin') + (rotationStopped ? 'Drehen' : 'Drehung anhalten');
  }
  function collectionPanel(actor, i) {
    const list = actor ? M.roster : M.weapons,
      item = list[i];
    const ids = actor ? list.map((_, j) => j) : [9, 8, 4, 5, 0, 1, 2, 3, 6, 7, 10, 11, 12];
    const itemName = (j) => list[j].name.replace('Scharfschützen', 'Scharfschützen&shy;');
    const buttons = ids
      .map((j) =>
        railButton(
          j,
          i === j,
          (actor ? face(j) : icon(j)) +
            '<span>' +
            itemName(j) +
            '</span>' +
            (actor && j > stats.stage + 7 ? '<i class="locked" aria-label="Gesperrt"></i>' : ''),
        ),
      )
      .join('');
    const info = actor
      ? '<small>' +
        item.role.split(' · ')[0] +
        '</small><h3>' +
        item.name +
        '</h3>' +
        '<p>' +
        item.role.split(' · ')[1] +
        '</p>' +
        (i > stats.stage + 7
          ? '<p class="unlockHint">Sieg in Liga ' + (i - 7) + ' nötig.</p>'
          : '<section class="armourChoice"><small>Rüstung · ' +
            pad(settings.regalia) +
            ' / 08</small>' +
            (stats.stage
              ? choice('Ausrüstung', 'regalia', M.regaliaNames.slice(0, stats.stage + 1), settings.regalia)
              : '<p>Grundrüstung</p>') +
            (stats.stage < 8
              ? '<p class="nextArmour">Nächster Ligasieg · ' + M.regaliaNames[stats.stage + 1] + '</p>'
              : '') +
            '</section>')
      : '<small>Waffe &nbsp; ' +
        pad(i + 1) +
        ' / 13</small><h3>' +
        itemName(i) +
        '</h3><section><small>Primärfeuer</small><p>' +
        item.primary +
        '</p>' +
        '<small>Alternativfeuer</small><p>' +
        item.alt +
        '</p></section>';
    return (
      '<div class="columns panels panelLab">' +
      panel(
        actor ? 'Kader' : 'Arsenal',
        '<div class="pane ' + (actor ? 'panelFaces' : 'panelGuns') + '">' + buttons + '</div>',
        'panelRail',
      ) +
      '<article class="panelExhibit"><div class="panelTurntable"></div>' +
      '<div id="preview" title="Zum Drehen ziehen"></div><button type="button" id="rotation">' +
      rotationLabel() +
      '</button></article><aside>' +
      info +
      '</aside></div>'
    );
  }

  function page(k) {
    const same = screen === k && !$('shell').hidden;
    const focused = same && document.activeElement?.dataset.field;
    const inRules = same && $('content').querySelector('.panelRules .panelBody');
    const rulesOffset = inRules ? inRules.scrollTop : 0;
    const expand = advanced && !document.querySelector('.panelAdvanced');
    const offset = same ? $('content').querySelector('.columns')?.scrollTop || 0 : 0;
    const isMap = ['quick', 'atlas', 'tournament'].includes(k);
    if ((isMap || k === 'actor' || k === 'weapon') && !prepareView()) return;
    const o = k === 'tournament' ? tournamentOptions() : cfg;
    const reuse = isMap && preview && view.updateMap && !view.game && view.map.id === o.map;
    if (!reuse) {
      cameraIndex = 0;
      previewTime = k === 'weapon' ? 1.05 : 0;
    }
    $('viewport').append($('game'));
    screen = k;
    $('shell').dataset.screen = k;
    $('shell').classList.toggle('landing', k === 'home');
    dragModel = null;
    preview = false;
    $('shell').hidden = false;
    $('hud').hidden = $('touch').hidden = $('board').hidden = $('overlay').hidden = true;
    $('viewport').hidden = true;
    $('profile').innerHTML = profileContent(k);
    let s = '',
      footer = btn('home', 'Hauptmenü', '', 'back') + (k === 'atlas' ? '' : '<span class="vent"></span>'),
      show = null;
    const key = k === 'home' ? '' : '<h2>' + svg(k) + menu.find(([id]) => id === k)[1] + '</h2>';
    if (k === 'home') {
      s = home();
      footer = homeFooter();
    } else if (isMap) {
      const map = M.maps[o.map];
      if (k === 'atlas') {
        s = atlasPanel(map);
        footer +=
          '<div class="mapStepper">' +
          stepper(
            'arena',
            'Arena',
            '<button id="arenaToggle" aria-label="Arena wechseln" aria-controls="arenaMenu" aria-expanded="false">Arena<span> wechseln</span></button>',
          ) +
          '</div>' +
          btn('quick', 'Sofortspiel', 'gold', 'play');
      } else {
        const cup = k === 'tournament';
        s =
          '<div class="columns panels panelMatch">' +
          mapList(cup) +
          mapPreview(map) +
          (cup ? stagePanel(o) : config()) +
          '</div>';
        footer +=
          '<span class="hint">' +
          M.modes[o.mode][0] +
          '</span>' +
          (cup ? '' : btn('advanced', advanced ? 'Weniger' : 'Erweitert', '', 'settings')) +
          btn('begin', 'Starten', 'gold', 'play');
      }
      show = () => {
        if (!reuse) view.load(M.makeMap(o.map));
        view.view = view.map.views[cameraIndex];
      };
    } else if (k === 'actor' || k === 'weapon') {
      const actor = k === 'actor',
        i = actor ? chosen : gun;
      s = collectionPanel(actor, i);
      if (actor && i <= stats.stage + 7)
        footer += btn('choose', i === settings.index ? 'Ausgewählt' : 'Auswählen', 'gold', 'play');
      else if (actor) footer += btn('tournament', 'Zum Turnier', 'gold', 'tournament');
      else footer += btn('quick', 'Sofortspiel', 'gold', 'play');
      show = () => {
        view.exhibit(k, i);
        const holder = $('preview');
        holder.onpointerdown = (e) => {
          if (e.button !== 0 || dragModel) return;
          holder.setPointerCapture(e.pointerId);
          dragModel = { id: e.pointerId, x: e.clientX, time: previewTime };
        };
        holder.onpointermove = (e) => {
          if (dragModel?.id === e.pointerId)
            previewTime = dragModel.time + ((e.clientX - dragModel.x) * 12) / holder.clientWidth;
        };
        holder.onlostpointercapture = () => {
          dragModel = null;
        };
      };
    } else if (k === 'settings') s = settingsPanel();
    else if (k === 'stats') s = statisticsPanel();
    else if (k === 'help') s = helpPanel();
    $('pageTitle').innerHTML = key;
    html('content', s);
    html('footer', footer);
    if (show) {
      $('preview').append($('game'));
      preview = true;
      show();
    } else if (view) view.reset();

    const area = $('content').querySelector('.columns');
    if (area) area.scrollTop = offset;
    if (focused)
      $('content')
        .querySelector('[data-field="' + focused + '"]')
        ?.focus({ preventScroll: true });
    const rules = $('content').querySelector('.panelRules .panelBody');
    if (rules) {
      rules.scrollTop = expand ? rules.scrollHeight : rulesOffset;
      if (expand) rules.querySelector('.panelAdvanced').scrollIntoView({ block: 'nearest' });
    }
    // Beim Eintritt kann das gewählte Modell oder die nächste Liga unterhalb
    // des sichtbaren Ausschnitts liegen. Nur die Liste selbst verschieben.
    const active = $('content').querySelector('.pane .on');
    if (active && !same) {
      const rail = active.closest('.pane');
      const bottom = active.getBoundingClientRect().bottom - rail.getBoundingClientRect().bottom;
      if (bottom > 0) rail.scrollTop = bottom + 5;
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || screen !== 'atlas' || $('arenaMenu')?.hidden !== false) return;
    e.stopImmediatePropagation();
    $('arenaMenu').hidden = true;
    $('arenaToggle').setAttribute('aria-expanded', 'false');
    $('arenaToggle').focus();
  });
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-panel-step]');
    const menu = $('arenaMenu'),
      toggle = $('arenaToggle');
    if (toggle && e.target.closest('#arenaToggle')) {
      menu.hidden = !menu.hidden;
      toggle.setAttribute('aria-expanded', String(!menu.hidden));
      if (!menu.hidden) menu.querySelector('.on').focus();
      return;
    }
    if (menu && !menu.hidden && !menu.contains(e.target)) {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }
    if (e.target.closest('#formation')) {
      const button = $('formation'),
        fly = !view.flyby;
      if (fly) view.title();
      else {
        view.load(M.makeMap(cfg.map));
        view.view = view.map.views[cameraIndex];
      }
      previewTime = 0;
      $('preview').style.background = fly
        ? 'linear-gradient(90deg,#020c22aa,transparent 72%),url("' +
          M.asset('dominion/horizon.webp') +
          '") center/cover'
        : '';
      button.setAttribute('aria-pressed', String(fly));
      button.innerHTML = fly ? svg('back') + 'Zur Kamera' : svg('play') + 'Formationsflug';
      button.previousElementSibling.hidden = fly;
      $('content').querySelector('.atlasCaption').hidden = fly;
      return;
    }
    if (e.target.closest('#rotation')) {
      rotationStopped = !rotationStopped;
      $('rotation').innerHTML = rotationLabel();
      return;
    }
    if (!step) return;
    const action = step.dataset.panelStep,
      dir = Number(step.dataset.dir);
    const cycle = (i, n) => (i + dir + n) % n;
    if (action === 'option') {
      const el = step.parentElement.querySelector('select');
      el.selectedIndex = cycle(el.selectedIndex, el.options.length);
      el.dispatchEvent(new Event('change', { bubbles: true }));
      if (!step.isConnected) {
        const next = $('content').querySelector('[data-field="' + el.dataset.field + '"]');
        next?.parentElement.querySelector('[data-dir="' + dir + '"]').focus({ preventScroll: true });
      }
    } else if (action === 'camera') {
      const shots = view.map.views;
      cameraIndex = cycle(cameraIndex, shots.length);
      view.view = shots[cameraIndex];
      previewTime = 0;
      $('cameraIndex').textContent = pad(cameraIndex + 1);
    } else if (action === 'arena') {
      cfg.map = arenaOrder[cycle(arenaOrder.indexOf(cfg.map), arenaOrder.length)];
      page('atlas');
      $('footer')
        .querySelector('[data-dir="' + dir + '"]')
        .focus({ preventScroll: true });
    }
  });

  function board(g) {
    return (
      '<div class="table"><h3>' +
      g.map.name +
      ' · ' +
      M.modes[g.mode][0] +
      '<span>' +
      clock(Math.floor(g.time)) +
      '</span></h3><table><thead><tr><th>Kämpfer</th><th>Pkt.</th><th>Frags</th><th>Tode</th>' +
      (g.mode === 'ctc' ? '<th>Dosen</th><th>Zurück</th>' : g.mode === 'lms' ? '<th>Leben</th>' : '') +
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
            '</tr>',
        )
        .join('') +
      '</tbody></table></div>'
    );
  }
  function effect(type, p, d = {}) {
    if (type === 'event') {
      if (d.message) {
        notice = d.message;
        until = time + 1.55;
      }
      if (d.voice) sound.say(d.voice, d.priority);
      return;
    }
    if (!game) return;
    if (type === 'foot') {
      sound.fx('foot', p, d, watch || game.player, game);
      return;
    }
    if (type === 'hurt') {
      feedback.hurt(game, d);
      if (d.victim === game.player && !game.player.spectator) damageHud.push(d);
      return;
    }
    if (type === 'kill') {
      feedback.kill(game, d);
      if (
        Number.isInteger(game.options.stage) &&
        d.attacker === game.player &&
        d.victim === game.rival &&
        game.duel[0] === 1 &&
        !sound.call &&
        !sound.queue.length
      )
        sound.say('rival', 1);
      const own = d.attacker === game.player,
        lost = d.victim === game.player;
      const wy = d.attacker && M.weapons[d.weapon] ? icon(d.weapon) : ' › ';
      feed.unshift({
        kind: lost ? 'lost' : own ? 'own' : '',
        text: (d.attacker ? name(d.attacker) : 'Arena') + wy + name(d.victim) + (d.head ? ' ◎' : ''),
        expires: time + 4,
      });
      feed = feed.slice(0, 4);
      if (lost) until = 0;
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
  function hideOpening() {
    openingRemaining = 0;
    $('opening').hidden = true;
    html('opening', '');
  }
  function releasePodium() {
    hideOpening();
    if (!podium) return;
    $('viewport').append($('game'));
    podium.dispose();
    podium = null;
    $('overlay').classList.remove('ceremony');
  }
  function showOpening(g) {
    const rival = g.rival,
      persona = M.botPersona(rival.index),
      cup = Number.isInteger(g.options.stage);
    const others = g.actors.filter((a) => a !== rival && a !== g.player && (!g.teams || a.team !== g.player.team));
    const area = g.options.assaultFinal
      ? 'Abschlussliga &nbsp; / &nbsp; Optional'
      : cup
      ? 'Liga ' + pad(g.options.stage + 1) + ' &nbsp; / &nbsp; ' + g.options.name
      : 'Arena ' + pad(g.map.id + 1) + ' &nbsp; / &nbsp; Sofortspiel';
    const objective =
      g.mode === 'assault'
        ? '3 Anlagen'
        : g.mode === 'lms'
          ? g.player.lives + ' Leben'
          : g.limit + ' ' + ({ ctc: 'Dosen', dom: 'Punkte' }[g.mode] || 'Frags');
    html(
      'opening',
      '<div class="broadcast"><div class="venue"><small>' +
        area +
        '</small><h2>' +
        g.map.name +
        '</h2><b>' +
        M.modes[g.mode][0] +
        ' &nbsp; / &nbsp; ' +
        objective +
        '</b></div>' +
        '<div class="challenger">' +
        face(rival.index) +
        '<div><small>' +
        (g.options.boss ? 'Endgegner' : 'Rivale') +
        ' &nbsp; / &nbsp; ' +
        persona.name +
        '</small><strong>' +
        name(rival) +
        '</strong>' +
        (others.length
          ? '<div class="lineup">' +
            others
              .slice(0, 5)
              .map((a) => face(a.index))
              .join('') +
            (others.length > 5 ? ' +' + (others.length - 5) : '') +
            '</div>'
          : '<b>' + persona.hint + '</b>') +
        '</div></div></div>' +
        '<button id="skipIntro">' +
        (input.touch ? 'Überspringen' : 'Enter · Überspringen') +
        '</button>',
    );
    $('opening').hidden = false;
    $('skipIntro').addEventListener('click', hideOpening);
  }
  document.addEventListener('keydown', (e) => {
    if (openingRemaining && !paused && e.code === 'Enter' && !e.repeat) {
      e.preventDefault();
      hideOpening();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (e.target === $('game') && openingRemaining && !paused && e.pointerType === 'mouse') {
      e.preventDefault();
      hideOpening();
    }
  });
  function begin(fast = false) {
    releasePodium();
    if (!prepareView()) return;
    feedback.reset();
    damageHud.reset();
    preview = false;
    paused = false;
    score = false;
    feed = [];
    until = noteUntil = 0;
    time = 0;
    acc = 0;
    sound.unlock();
    input.clear();
    const options = screen === 'tournament' ? tournamentOptions() : cfg;
    game = new M.Game({ ...options, index: settings.index, regalia: settings.regalia }, effect);
    watch = game.player;
    $('viewport').append($('game'));
    $('viewport').hidden = false;
    $('shell').hidden = $('overlay').hidden = $('board').hidden = true;
    html('overlay', '');
    html('board', '');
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
    delay = 3.1;
    last = performance.now();
    sound.start(game.map.id, !!game.options.boss);
    openingRemaining = openingDuration = !fast && settings.intro ? (game.options.boss ? 2.65 : 2.4) : 0;
    if (openingRemaining) {
      showOpening(game);
      if (game.options.boss) sound.say('duel', 3);
    }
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
    pauseMenu();
  }
  function pauseMenu() {
    $('overlay').hidden = false;
    html(
      'overlay',
      '<section class="dialog"><h2 id="overlayTitle">' +
        svg('quick') +
        'Pause</h2>' +
        '<div class="matchName"><small>' +
        M.modes[game.mode][0] +
        '</small>' +
        game.map.name +
        '</div>' +
        difficultyControl(Number.isInteger(game.options.stage) || game.options.assaultFinal) +
        btn('resume', 'Fortsetzen', 'gold', 'play') +
        btn('options', 'Einstellungen', '', 'settings') +
        btn('retry', 'Neu starten', '', 'spin') +
        btn('exit', 'Hauptmenü', '', 'back') +
        '</section>',
    );
  }
  function awards(g, ranking) {
    const places = ranking.length === 2 ? [0, 1] : [1, 0, 2];
    return (
      '<div class="finalGrid"><article class="hall"><div id="podium"></div><div class="winners">' +
      places
        .map((i) => '<span class="place' + (i + 1) + '"><b>' + (i + 1) + '</b> ' + name(ranking[i]) + '</span>')
        .join('') +
      '</div></article><div class="summary">' +
      (g.player.spectator
        ? ''
        : '<div class="duelResult"><span>Du gegen ' +
          name(g.rival) +
          ' <b>' +
          g.duel.join(' – ') +
          '</b></span><span>Beste Serie <b>' +
          g.player.bestStreak +
          '</b></span></div>') +
      board(g) +
      '</div></div>'
    );
  }
  function end() {
    if (!playing) return;
    playing = false;
    damageHud.reset();
    paused = false;
    input.clear();
    document.exitPointerLock?.();
    $('hud').hidden = $('board').hidden = $('touch').hidden = true;
    $('overlay').hidden = false;
    sound.stop();
    sound.unlock();
    const g = game,
      a = g.player,
      cup = Number.isInteger(g.options.stage);
    const ranking = g.ranking().slice(0, 3);
    let unlock = '';
    if (!a.spectator) {
      stats.matches++;
      stats.bestStreak = Math.max(stats.bestStreak, a.bestStreak);
      if (g.duel[0] > g.duel[1]) stats.rivals++;
      stats.wins += Number(g.won);
      stats.seconds += Math.round(g.time);
      for (const k of ['frags', 'deaths', 'headshots', 'captures', 'returns']) stats[k] += a[k];
      if (g.won && g.options.assaultFinal) stats.assaultWins++;
      if (g.won && cup && stage === stats.stage) {
        if (settings.regalia === stats.stage) settings.regalia++;
        stats.stage++;
        unlock = M.roster[stage + 8].name + ' und ' + M.regaliaNames[stats.stage] + ' freigeschaltet';
      }
      save();
    }
    const result = a.spectator
      ? 'Match beendet'
      : g.won
        ? g.options.assaultFinal
          ? 'Abschlussliga gewonnen'
          : cup && stage === 7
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
      '<section class="results final' +
        (g.won ? ' victory' : '') +
        '"><div class="resultTitle"><h2 id="overlayTitle">' +
        svg(g.won ? 'tournament' : 'stats') +
        result +
        '</h2><strong>' +
        line +
        '</strong></div>' +
        (unlock ? '<p class="unlocked">' + face(stage + 8) + unlock + (stage === 7 ? ' · Abschlussliga im Turnier verfügbar' : '') + '</p>' : '') +
        awards(g, ranking) +
        '<div class="row">' +
        btn('exit', 'Menü', '', 'back') +
        btn(
          cup && g.won && stage < 7 ? 'next' : 'retry',
          cup && g.won && stage < 7 ? 'Nächste Liga' : 'Noch einmal',
          'gold',
          'play',
        ) +
        '</div></section>',
    );
    view.reset();
    $('viewport').hidden = true;
    $('overlay').classList.add('ceremony');
    $('podium').append($('game'));
    podium = new M.Podium(view, ranking, reducedMotion.matches);
    podium.draw(0);
    if (!a.spectator) {
      sound.award(g.won, g.options.boss);
      sound.say(g.won ? (cup && stage === 7 ? 'champion' : 'victory') : 'defeat', 5);
    }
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
  function hudScore(g, a, p) {
    const remaining = g.remaining === Infinity ? '∞' : clock(Math.ceil(g.remaining)).padStart(5, '0');
    const timer = g.options.boss
      ? 'Leben'
      : g.mode === 'lms'
        ? a.lives + ' Leben'
        : g.overtime
          ? 'OVERTIME'
          : remaining;
    const points = g.options.boss
      ? [g.player.lives, g.rival.lives]
      : g.teams
        ? g.scores
        : [a.score, g.ranking()[0].score];
    const labels = g.options.boss ? ['Du', name(g.rival)] : g.teams ? ['Rot', 'Blau'] : ['Du', 'Spitze'];
    const ctc = g.mode === 'ctc';
    const side = (i) => {
      const label = ctc ? svg('can') : '<small>' + labels[i] + '</small>';
      const score = '<b>' + points[i] + '</b>';
      return (
        '<span class="team' +
        i +
        '" aria-label="' +
        labels[i] +
        ' ' +
        points[i] +
        '">' +
        (i ? score + label : label + score) +
        '</span>'
      );
    };
    let detail = '';
    if (ctc && g.cans.some((can) => !can.home)) {
      detail =
        '<div class="can-state">' +
        g.cans
          .map((c) => {
            const text = c.home
              ? c.team === p.team
                ? 'Eigene Basis'
                : 'Basis'
              : !c.carrier
                ? 'Frei · ' + Math.ceil(c.wait) + ' s'
                : c.carrier === p
                  ? 'Du trägst sie'
                  : c.team === p.team
                    ? 'Gestohlen'
                    : name(c.carrier) + ' trägt';
            return '<b class="team' + c.team + '">' + text + '</b>';
          })
          .join('') +
        '</div>';
    } else if (g.mode === 'dom') {
      detail =
        '<div class="relay">' +
        g.points.map((pt, i) => '<b class="team' + pt.team + '">' + 'ABC'[i] + '</b>').join('') +
        '</div>';
    }
    return (
      '<div class="score-strip">' +
      side(0) +
      '<strong' +
      (timer.length > 5 ? ' class="long"' : '') +
      '>' +
      timer +
      '</strong>' +
      side(1) +
      '</div>' +
      detail
    );
  }

  function hudVital(health, value, max) {
    const stat = health ? 'hp' : 'armor';
    const shown = health && value > 29 && value < 30 ? 29 : Math.ceil(value);
    const label = health ? 'Leben' : 'Rüstung';
    const level = Math.max(0, Math.min(max, value));
    return (
      '<div class="' +
      stat +
      '">' +
      (health ? '<em>+</em>' : '') +
      svg(health ? 'cross' : 'shield') +
      '<b>' +
      shown +
      '</b>' +
      '<div class="hud-track"><meter aria-label="' +
      label +
      '" min="0" max="' +
      max +
      '" value="' +
      level +
      '" style="--level:' +
      (100 * level) / max +
      '%"></meter></div></div>'
    );
  }

  function redraw() {
    const g = game,
      a = watch,
      p = g.player;
    feedback.draw(g, a);
    html('status', hudScore(g, a, p));
    $('duel').hidden = !Number.isInteger(g.options.stage);
    if (!$('duel').hidden)
      html(
        'duel',
        '<span>' +
          (g.finalePhase ? 'Letztes Leben' : 'Rivale') +
          '</span> ' +
          name(g.rival) +
          ' <b>' +
          g.duel.join(' – ') +
          '</b>',
      );
    html(
      'feed',
      feed
        .filter((f) => f.expires > time)
        .map((f) => '<div class="' + f.kind + '">' + f.text + '</div>')
        .join(''),
    );
    html(
      'vitals',
      face(a.index) +
        '<div class="telemetry">' +
        hudVital(true, a.health, 100) +
        hudVital(false, a.armor, 150) +
        '</div>',
    );
    const w = a.weapon,
      ammo = g.mode === 'insta' || !M.weapons[w].max ? '∞' : Math.ceil(a.ammo[w]);
    const modifier =
      a.dual && w === 2
        ? 'Dual'
        : a.linking
          ? 'Link'
          : a.links
            ? '+' + a.links * 50 + '%'
            : a.loaded
              ? '× ' + a.loaded
              : '';
    html(
      'ammo',
      icon(w) +
        '<div><small>' +
        M.weapons[w].name +
        '</small><span>' +
        (modifier ? '<em>' + modifier + '</em>' : '') +
        '<b>' +
        ammo +
        '</b></span></div><i style="width:' +
        Math.round((a.charge || 0) * 100) +
        '%"></i>',
    );
    const belt = $('slots');
    let count = 0;
    for (let j = 0; j < M.weapons.length; j++) {
      const b = belt.children[j];
      const state = (j === w ? 'selected ' : '') + (a.owned[j] ? 'owned' : '');
      if (b.className !== state) b.className = state;
      if (!a.owned[j]) continue;
      count++;
      const max = M.weapons[j].max;
      b.lastElementChild.style.width = (max ? Math.min(1, a.ammo[j] / max) : 1) * 100 + '%';
    }
    if (+belt.dataset.count !== count) {
      belt.dataset.count = count;
      belt.classList.toggle('full', count > 7);
      belt.style.setProperty('--columns', count > 7 ? Math.ceil(count / 2) : count);
    }
    const charge = Math.floor(a.adrenaline || 0),
      fast = Math.ceil(a.haste || 0);
    $('boost').hidden = charge < 100 || fast > 0 || a.dead || a !== p;
    html(
      'adrenaline',
      '<span class="' +
        (charge === 100 || fast ? 'ready' : '') +
        '"><em>ϟ</em> ' +
        (fast
          ? 'BOOST ' + fast + ' s'
          : charge === 100
            ? input.touch
              ? 'BEREIT'
              : 'B · BOOST'
            : charge + ' / 100') +
        '</span><i style="width:' +
        (fast ? (fast / 8) * 100 : charge) +
        '%"></i>',
    );
    const x = Math.abs(a.x),
      z = a.z,
      side = a.x < 0 ? 'Alpha' : 'Bravo';
    const sector =
      g.map.id !== 8
        ? g.map.name
        : a.y < -0.7 || z > 22
          ? 'Wartungstunnel'
          : z < -22
            ? 'Aussenbrücke'
            : x < 18
              ? 'Reaktorkern'
              : x < 38
                ? z > 6
                  ? 'Turbinenhalle'
                  : 'Transit'
                : a.y > 5
                  ? 'Kommando ' + side
                  : 'Hangar ' + side;
    html(
      'sector',
      '<small>' +
        (g.map.id === 8 ? '09 &nbsp; / &nbsp; ORBITAL DOMINION' : M.modes[g.mode][0]) +
        '</small>' +
        sector,
    );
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
    if (podium) podium.draw(dt);
    else if (preview) {
      const elapsed = previewDelta(dt);
      previewTime += elapsed;
      view.preview(previewTime, elapsed);
    } else if (playing && !paused && openingRemaining > 0) {
      openingRemaining = Math.max(0, openingRemaining - dt);
      M.opening(view, game, 1 - openingRemaining / openingDuration, dt);
      if (score) redraw();
      if (!openingRemaining) hideOpening();
    } else if (playing && !paused) {
      sound.lastStand = game.finalePhase;
      time += dt;
      acc += dt;
      if (delay > 0) {
        const old = delay;
        delay = Math.max(0, delay - dt);
        acc = 0;
        if (Math.ceil(old) > Math.ceil(delay)) sound.say(['fight', 'one', 'two', 'three'][Math.ceil(delay)], 3);
        if (!delay && game.mode === 'ctc') game.event('Capture the Can', 'defend', 2);
      }
      // Bei exakt zwei Ticks pro Bild kann die Zeitdifferenz um Rundungsfehler zu klein sein.
      while (acc + 1e-9 >= 1 / 60 && !game.done) {
        game.step(1 / 60, input.read(1 / 60));
        acc -= 1 / 60;
      }
      const p = game.player;
      watch =
        p.spectator || (p.dead && game.mode === 'lms' && p.lives <= 0) ? game.actors.find((a) => !a.dead) || p : p;
      view.draw(watch, dt);
      redraw();
      damageHud.update(dt, watch === game.player ? watch : null);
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
  // Nur eine echte Menüaktion aktiviert Audio. In der Spielpause bleibt der Audiokontext angehalten.
  $('shell').addEventListener(
    'click',
    (event) => {
      const key = event.target.closest('button');
      if (!event.isTrusted || !key || key.disabled) return;
      const page = key.dataset.page;
      sound.menu(page === 'home' ? 'back' : page ? 'open' : 'step');
    },
    true,
  );
  document.addEventListener('click', (e) => {
    const step = e.target.closest('[data-skill-step]');
    if (step) {
      const field = $('skillHome');
      const n = field.options.length;
      field.selectedIndex = (field.selectedIndex + Number(step.dataset.skillStep) + n) % n;
      field.dispatchEvent(new Event('change', { bubbles: true }));
      return;
    }
    const pick = e.target.closest('[data-pick]'),
      k = e.target.closest('[data-page]')?.dataset.page;
    if (!k && !pick) return;
    if (pick) {
      const i = +pick.dataset.pick;
      const list = pick.closest('.pane'),
        scroll = list?.scrollTop || 0;
      const area = $('content').querySelector('.columns'),
        offset = area?.scrollTop || 0;
      if (screen === 'tournament') {
        if (!leagueEntries()[i] || i > stats.stage) return;
        stage = i;
      }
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
    if (k === 'dominion') {
      Object.assign(cfg, { mode: 'ctc', count: 8, map: 8, minutes: 8, limit: 3, friendly: false });
      begin(true);
    } else if (k === 'resume') {
      paused = false;
      last = performance.now();
      $('overlay').hidden = true;
      html('overlay', '');
      $('touch').hidden = !input.touch;
      sound.unlock();
      input.lock();
    } else if (k === 'pause') {
      pauseMenu();
    } else if (k === 'options') {
      html(
        'overlay',
        '<section class="results options"><h2 id="overlayTitle">' +
          svg('settings') +
          'Einstellungen</h2>' +
          settingsPanel() +
          '<div class="row">' +
          btn('pause', 'Zurück', '', 'back') +
          btn('resume', 'Fortsetzen', 'gold', 'play') +
          '</div></section>',
      );
    } else if (k === 'exit') {
      releasePodium();
      playing = paused = false;
      damageHud.reset();
      game = null;
      watch = null;
      sound.stop();
      sound.unlock();
      html('overlay', '');
      html('board', '');
      page('home');
    } else if (['begin', 'next', 'retry'].includes(k)) {
      if (k === 'next') stage++;
      begin(screen === 'home');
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
    if (k === 'regalia') {
      settings.regalia = Math.max(0, Math.min(stats.stage, +el.value));
      if (view.sample) view.sample.regalia = settings.regalia;
      $('content').querySelector('.armourChoice small').textContent =
        'Rüstung · ' + pad(settings.regalia) + ' / 08';
      save();
      return;
    }
    if (k === 'skill' || k === 'cupLimit') {
      settings[k] = +el.value;
      cfg.skill = settings.skill;
      const actual = k === 'cupLimit' ? tournamentOptions().skill : cfg.skill;
      if ($('stageSkill')) $('stageSkill').textContent = M.skillNames[actual];
      if (playing && paused) game.skill = game.options.skill = actual;
      save();
      return;
    }
    if (k === 'cross' || k === 'detail') {
      settings[k] = +el.value;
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
    if (
      !playing &&
      $('overlay').hidden &&
      screen === 'home' &&
      ['ArrowUp', 'ArrowDown'].includes(e.code) &&
      !e.target.closest('input,select')
    ) {
      const buttons = Array.from(document.querySelectorAll('.home nav button'));
      const index = buttons.indexOf(document.activeElement);
      const next =
        index < 0
          ? e.code === 'ArrowDown'
            ? 0
            : buttons.length - 1
          : (index + (e.code === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length;
      e.preventDefault();
      buttons[next].focus();
      return;
    }
    if (e.code !== 'Escape' || e.repeat) return;
    if (paused && $('overlay').querySelector('.options')) {
      pauseMenu();
    } else if (!playing && screen !== 'home' && $('overlay').hidden) {
      const previous = screen;
      page('home');
      $('content')
        .querySelector('[data-page="' + previous + '"]')
        ?.focus({ preventScroll: true });
    }
  });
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
  M.session = () => ({
    game,
    view,
    playing,
    paused,
    settings,
    stats,
    screen,
    input,
    delay,
    openingRemaining,
    podium,
    sound,
    watch,
    damageHud,
    feedback,
  });
})();

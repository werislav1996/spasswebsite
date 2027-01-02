(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    all = (q) => Array.from(document.querySelectorAll(q)),
    { day, series, V } = PurrGame;
  const levels = PurrLevels,
    app = $('app'),
    canvas = $('view'),
    caption = $('subtitle');
  const num = (n) => String(n).padStart(2, '0');
  const time = (n) => Math.floor(n / 60) + ':' + num(Math.floor(n % 60));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const key = 'purrtal.store.1';
  const bindings = {
    forward: 'KeyW',
    left: 'KeyA',
    back: 'KeyS',
    right: 'KeyD',
    gate0: 'Digit1',
    gate1: 'Digit2',
    use: 'KeyE',
    push: 'KeyF',
    jump: 'Space',
    sneak: 'ShiftLeft',
    meow: 'KeyQ',
    hint: 'KeyH',
    restart: 'KeyR',
  };
  const names = {
    forward: 'Vorwärts',
    left: 'Links',
    back: 'Rückwärts',
    right: 'Rechts',
    gate0: 'Klappe I',
    gate1: 'Klappe II',
    use: 'Greifen / ablegen',
    push: 'Schubsen',
    jump: 'Springen',
    sneak: 'Schleichen halten',
    meow: 'Miauen',
    hint: 'Hinweis',
    restart: 'Neustart halten',
  };
  const defaults = {
    difficulty: 'normal',
    stopwatch: false,
    effects: 0.83,
    music: 0.62,
    voice: 0.98,
    muted: false,
    assist: true,
    alternate: false,
    fov: 74,
    look: 1,
    subtitles: true,
    reduced: false,
    quality: 'auto',
  };
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch {
    $('saveNotice').hidden = false;
  }
  const options = { ...defaults, ...data.options },
    keys = { ...bindings, ...data.bindings };
  // Keep bindings from older saves intact if Shift already belongs to another action.
  if (!data.bindings?.sneak && Object.values(data.bindings || {}).includes(keys.sneak)) {
    const choices = ['ShiftRight', ...Array.from('CXZVBNMLKJGFDSAQWERTYUIO', (letter) => 'Key' + letter)];
    keys.sneak = choices.find((code) => !Object.values(keys).includes(code));
  }
  const {
    chapters,
    total,
    receipts,
    workshop,
    restore,
    difficulties,
    rewards,
    starCount,
    par,
    mastery,
    recordKey,
    archivedRecord,
    attempt,
    finish,
    rules,
  } = PurrCampaign;
  const trials = PurrTrials;
  if (!Object.hasOwn(difficulties, options.difficulty)) options.difficulty = 'normal';
  let variant = null,
    startTime = null,
    activeRecord = '',
    parentRun = null,
    activeSecret = 0;
  const progress = restore(data.progress);
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify({ options, bindings: keys, progress }));
    } catch {
      $('saveNotice').hidden = false;
    }
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
  } catch {
    $('loading').innerHTML =
      '<div><h2>Das Labor braucht WebGL 2.</h2><p>Aktiviere die Grafikbeschleunigung im Browser und lade die Seite neu.</p><br><a href="../index.html">← Alle Spiele</a></div>';
    return;
  }
  const coarse = () => matchMedia('(pointer:coarse)').matches;
  let touch = coarse(),
    page = 'home',
    modal = '',
    run = null,
    world = null,
    ending = null,
    mode = 'story',
    round = 0,
    seed = '',
    order = [],
    stats,
    nightRecord = false,
    expansionAt = 0;
  let next = 0,
    clock = 0,
    last = 0,
    alertEnd = 0,
    hold = 0,
    targetKey = '',
    pressed = new Set(),
    lastGoal = '',
    voice = '',
    resize = true;
  let dx = 0,
    dy = 0,
    drag = null,
    joy = null,
    sneakToggle = false,
    stick = { side: 0, forward: 0 },
    frameCounter = 0,
    previous = 0,
    loadScale = 1;
  const audio = new PurrSound((speaker, text) => {
    caption.querySelector('strong').textContent = speaker;
    caption.querySelector('span').textContent = text;
    if (text && speaker === 'Diana' && page === 'play' && !voice) world?.ted.act('listen');
    voice = text;
    caption.hidden = !text || !options.subtitles || (!!modal && modal !== 'win');
  });
  const title = new PurrTitle(renderer);
  title.onCue = (...args) => {
    if (!modal) audio.fx(...args);
  };
  function mix() {
    audio.settings(options.muted ? { music: 0, effects: 0, voice: 0 } : options);
    $('audioButton')
      .querySelector('use')
      .setAttribute('href', options.muted ? '#mute' : '#volume');
    $('audioButton').setAttribute('aria-label', options.muted ? 'Ton einschalten' : 'Ton ausschalten');
    if (!options.subtitles) caption.hidden = true;
  }
  function openAudio() {
    audio.unlock();
    audio.pause(false);
    mix();
  }
  function size() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const max =
      options.quality === 'low' ? 560000 : options.quality === 'high' ? 2250000 : touch ? 960000 : 1580000;
    const scale =
      Math.min(devicePixelRatio || 1, 1.65, Math.sqrt(max / (w * h))) *
      (options.quality === 'auto' ? loadScale : 1);
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
    resize = false;
  }
  new ResizeObserver(() => {
    resize = true;
  }).observe(canvas);
  function message(text, sec = 2.25) {
    $('alert').textContent = text;
    $('alert').hidden = !text;
    alertEnd = clock + sec;
  }
  const screen = (name) => {
    page = name;
    $('home').hidden = name !== 'home';
    $('hud').hidden = name !== 'play';
    $('finale').hidden = name !== 'final';
    app.classList.toggle('menu', name !== 'play');
    $('touch').hidden = !touch;
    $('keys').hidden = touch;
    resize = true;
    size();
    clearInput();
  };
  function clearInput() {
    pressed.clear();
    sneakToggle = false;
    $('sneak').setAttribute('aria-pressed', 'false');
    hold = dx = dy = 0;
    drag = joy = null;
    stick.side = stick.forward = 0;
    $('joy').firstElementChild.style.transform = '';
  }
  function releaseMouse() {
    if (document.pointerLockElement === canvas) document.exitPointerLock();
  }
  function grabMouse() {
    if (
      touch ||
      page !== 'play' ||
      modal ||
      !canvas.requestPointerLock ||
      document.pointerLockElement === canvas
    )
      return;
    try {
      const request = canvas.requestPointerLock();
      request?.catch(() => {});
    } catch {}
  }
  function panel(type, kicker, head, body, wide = false) {
    clearInput();
    modal = type;
    targetKey = '';
    releaseMouse();
    $('veil').classList.toggle('result', type === 'win');
    if (page === 'play' && type !== 'win') audio.pause(true);
    if (type !== 'win') caption.hidden = true;
    $('head').textContent = head;
    $('kicker').textContent = kicker;
    $('dialog').classList.toggle('wide', wide);
    $('content').innerHTML = body;
    $('close').hidden = type === 'win';
    $('veil').hidden = false;
    $('dialog').scrollTop = 0;
    $('dialog').focus({ preventScroll: true });
  }
  function hidePanel() {
    modal = '';
    targetKey = '';
    $('veil').hidden = true;
    $('veil').classList.remove('result');
    caption.hidden = !voice || !options.subtitles;
  }
  function home() {
    parentRun = null;
    activeSecret = 0;
    variant = null;
    hidePanel();
    releaseMouse();
    screen('home');
    run = null;
    audio.pause(false);
    audio.menu();
    mix();
    title.hat.visible = progress.paper.length >= 18;
    $('count').textContent = progress.won.length + ' / ' + total;
    $('fileCount').textContent = starCount(progress) + ' ★';
    $('stageTag').textContent =
      progress.won.length === total
        ? 'Versuchsreihe abgeschlossen'
        : 'Versuchsreihe ' + num(progress.current);
    $('playLabel').textContent =
      progress.won.length === total && progress.justFinished
        ? 'Noch einmal'
        : progress.won.length || progress.started
          ? 'Fortsetzen'
          : 'Spiel starten';
  }
  function resume() {
    $('keys').replaceChildren();
    hidePanel();
    openAudio();
    clearInput();
    grabMouse();
  }
  function button(cmd, text, primary = false, disabled = false) {
    return (
      '<button class="' +
      (primary ? 'primary' : 'action') +
      '" data-cmd="' +
      cmd +
      '" ' +
      (disabled ? 'disabled' : '') +
      '>' +
      text +
      (primary ? '<svg><use href="#arrow"/></svg>' : '') +
      '</button>'
    );
  }
  function keyName(code) {
    return (
      {
        Space: 'Leertaste',
        ShiftLeft: 'Shift',
        ShiftRight: 'Shift rechts',
        ArrowLeft: '←',
        ArrowRight: '→',
        ArrowUp: '↑',
        ArrowDown: '↓',
      }[code] || code.replace('Key', '').replace('Digit', '')
    );
  }
  const labelTime = (t) => time(t) + ',' + Math.floor((t * 10) % 10);
  function difficulty() {
    return mode === 'story' ? options.difficulty : 'normal';
  }
  function stars(bits) {
    return (
      '<i class="scoreStars" aria-label="' +
      [1, 2, 4].filter((x) => bits & x).length +
      ' von 3 Sternen">' +
      [1, 2, 4]
        .map(
          (bit) => '<em class="' + (bit & bits ? 'filled' : '') + '">' + (bit & bits ? '★' : '☆') + '</em>',
        )
        .join('') +
      '</i>'
    );
  }
  const scoreLine = (r) => (r?.time != null ? labelTime(r.time) + ' · ' + r.gates + ' Kl.' : '');
  const gateLabel = (n) => (n === 1 ? '1 Klappe' : n + ' Klappen');
  function goalBrief(id) {
    return (
      '<div class="brief"><b>' +
      stars(progress.stars[id] || 0) +
      '  ' +
      difficulties[difficulty()].name +
      '</b><span>Sparpfote · höchstens ' +
      gateLabel(par(id, difficulty())) +
      '</span><span>Meisterpfote · ' +
      mastery[id - 1][0] +
      '</span>' +
      (difficulty() === 'pro' ? '<span>Pflicht · Bodensiegel beim Kassenbon betreten.</span>' : '') +
      '</div>'
    );
  }
  function casefile() {
    const selected = options.difficulty;
    const entries = Object.values(progress.records);
    const sum = (k) => entries.reduce((n, r) => n + (r[k] || 0), 0);
    let html =
      '<div class="stats"><div><strong>' +
      starCount(progress) +
      '/108</strong>Sterne</div><div><strong>' +
      sum('attempts') +
      '</strong>Versuche</div><div><strong>' +
      sum('warps') +
      '</strong>Durchgänge¹</div></div>' +
      '<p class="mini">¹ In abgeschlossenen Versuchen · ' +
      progress.paper.length +
      '/36 Bons · ' +
      progress.artifacts.length +
      '/12 Fundstücke</p><div class="row">' +
      button('rooms', 'Kammerwahl') +
      button('difficulty', 'Spielstärke') +
      '</div>';
    html += '<h3>Spind · ' + progress.unlocks.length + ' / 8</h3><div class="locker">';
    for (const [at, id, label] of rewards) {
      const ready = progress.unlocks.includes(id),
        on = ready && progress.gear[id];
      html +=
        '<button class="action" ' +
        (!ready
          ? 'disabled'
          : id === 'lounge'
            ? 'data-cmd="lounge"'
            : 'aria-pressed="' + !!on + '" data-cmd="gear-' + id + '"') +
        '><span>' +
        label +
        '</span><i>' +
        (!ready ? at + ' ★' : id === 'lounge' ? '▶' : on ? 'An' : 'Aus') +
        '</i></button>';
    }
    html += '</div><h3>Nebenräume · ' + progress.secrets.length + ' / 12</h3>';
    if (!progress.secrets.length)
      html +=
        '<p>Suche das Pfotensiegel in den verborgenen Ecken der Kammern. Geh nah heran, schau es an und benutze die Pfote.</p>';
    else
      html +=
        '<div class="locker">' +
        progress.secrets
          .map((n) => {
            const l = trials.secrets[n - 1];
            return button(
              'secret-' + n,
              '<span>' +
                num(n) +
                ' · ' +
                l.name +
                '<small>' +
                (progress.artifacts.includes(n)
                  ? '✓ ' + l.artifact + ' · ' + scoreLine(progress.records[recordKey(n, 'secret')])
                  : 'Fundstück ausstehend') +
                '</small></span>',
            );
          })
          .join('') +
        '</div>';
    html +=
      '<h3>Bestleistungen · ' +
      difficulties[selected].name +
      '</h3><p class="mini">Zeit und Klappen zählen unabhängig voneinander. Frühere Zeiten stehen im Archiv.</p>';
    for (const l of levels.slice(0, progress.unlocked)) {
      const rec = progress.records[recordKey(l.id, 'story', selected)];
      const archived = archivedRecord(progress, l.id, selected);
      html +=
        '<details class="record"><summary>' +
        num(l.id) +
        ' · ' +
        l.name +
        ' ' +
        stars(progress.stars[l.id] || 0) +
        '<small>' +
        scoreLine(rec) +
        '</small></summary>' +
        '<p>' +
        mastery[l.id - 1][0] +
        ' Sparziel · ' +
        gateLabel(par(l.id, selected)) +
        '.</p><p class="mini">' +
        (rec?.attempts || 0) +
        ' Versuche · ' +
        (rec?.completions || 0) +
        ' Abschlüsse · ' +
        (rec?.warps || 0) +
        ' Durchgänge' +
        (archived?.completions ? ' · Vor dem Umbau ' + scoreLine(archived) : '') +
        (progress.legacyBest[l.id] != null ? ' · Archiv ' + labelTime(progress.legacyBest[l.id]) : '') +
        '</p>' +
        button('room' + l.id, 'Kammer spielen') +
        '</details>';
    }
    html +=
      '<h3>Sonderversuche</h3><div class="controlrow"><b>Nachtschicht</b><span>' +
      progress.night +
      ' Kammern</span></div>';
    if (progress.daily)
      html +=
        '<div class="controlrow"><b>Tagesnapf · ' +
        progress.daily.day +
        '</b><span>' +
        gateLabel(progress.daily.places) +
        ' · ' +
        labelTime(progress.daily.time) +
        '</span></div>';
    if (progress.streak)
      html +=
        '<p class="mini">Aktive Schicht · Runde ' +
        (progress.streak.round + 1) +
        ' · ' +
        gateLabel(progress.streak.stats.places) +
        ' · ' +
        labelTime(progress.streak.stats.time) +
        '</p>';
    html += '<div class="row">' + button('modes', 'Zu den Sonderversuchen') + '</div>';
    panel('casefile', 'Personalakte 03 · Institut für angewandten Hunger', 'Teds Versuchsakte', html, true);
  }
  function selectDifficulty() {
    const live = page === 'play';
    panel(
      'difficulty',
      'Kampagne · ' + difficulties[options.difficulty].name,
      'Spielstärke',
      '<p>' +
        (live ? 'Eine Änderung startet diese Kammer neu. ' : '') +
        'Sterne bleiben erhalten. Rekorde werden je Spielstärke getrennt gewertet.</p><div class="stack grades">' +
        Object.entries(difficulties)
          .map(([id, d]) =>
            button(
              'grade-' + id,
              '<span>' + d.name + '<small>' + d.note + '</small></span>',
              options.difficulty === id,
            ),
          )
          .join('') +
        '</div>' +
        '<div class="row">' +
        button(live ? 'pause' : 'rooms', 'Zurück') +
        '</div>',
    );
  }
  function resultSheet(outcome, id) {
    const { prev, fresh, earned, unlocks } = outcome;
    const items = [
      'Ausgang erreicht',
      'Sparpfote · ' + run.placing + ' / ' + gateLabel(par(id, difficulty())),
      mastery[id - 1][0],
    ];
    let delay = 0;
    const marks = items.map((label, i) => {
      const bit = 1 << i,
        has = progress.stars[id] & bit,
        now = earned & bit;
      const value = now ? 'Treffer' : has ? 'Gesammelt' : 'Offen';
      return (
        '<li class="' +
        (now ? 'hit' : has ? 'past' : '') +
        '"><i style="--wait:' +
        (now ? 100 + 170 * delay++ : 0) +
        'ms">' +
        (has ? '★' : '☆') +
        '</i><span>' +
        label +
        '</span><small>' +
        (fresh.includes(bit) ? 'Neu' : value) +
        '</small></li>'
      );
    });
    const changes = [];
    if (prev.time == null) changes.push('Erster Abschluss · ' + difficulties[difficulty()].name);
    else {
      if (outcome.betterTime)
        changes.push('Bestzeit um ' + (prev.time - elapsed()).toFixed(2).replace('.', ',') + ' s verbessert');
      if (outcome.betterGates) changes.push(prev.gates - run.placing + ' Kl. gespart');
      if (!changes.length) changes.push('Rekorde · ' + scoreLine(progress.records[activeRecord]));
    }
    return (
      '<ul class="gradesheet">' +
      marks.join('') +
      '</ul><p class="mini">' +
      changes.join(' · ') +
      (unlocks.length ? '<br>Neu im Spind · ' + unlocks.join(', ') : '') +
      '</p>'
    );
  }
  function workshopControls() {
    return (
      '<details><summary>Geräte einzeln zurücksetzen</summary><div class="labs">' +
      [
        ['platform', 'Plattform'],
        ['belt', 'Band'],
        ['fan', 'Lüfter'],
        ['mirror', 'Spiegel'],
        ['timer', 'Zeitrelais'],
      ]
        .map(([k, v]) => button('machine-' + k, v))
        .join('') +
      '</div></details>'
    );
  }
  function visit(n) {
    if (page === 'play') {
      // Keep the entire parent simulation intact, including object references in the gates,
      // the carried parcel and every machine's sub-step and remaining delay.
      parentRun = {
        run,
        mode,
        stats,
        clock,
        next,
        activeRecord,
        startTime,
        variant,
        alertEnd,
        alert: $('alert').textContent,
      };
      if (!progress.secrets.includes(n)) {
        progress.secrets.push(n);
        run.seal.found = true;
        persist();
      }
    }
    activeSecret = n;
    mode = 'secret';
    stats = { time: 0, places: 0 };
    variant = null;
    loadRoom(0);
    audio.fx('secret');
  }
  function returnFromSecret() {
    if (!parentRun) {
      home();
      casefile();
      return;
    }
    let alert;
    ({ run, mode, stats, clock, next, activeRecord, startTime, variant, alertEnd, alert } = parentRun);
    parentRun = null;
    activeSecret = 0;
    hidePanel();
    screen('play');
    mount(false, true);
    $('alert').textContent = alert;
    $('alert').hidden = clock >= alertEnd;
  }
  function startTiming() {
    if (startTime === null) startTime = run.time;
  }
  function elapsed() {
    return startTime === null ? 0 : Math.max(0, run.time - startTime);
  }
  function hints() {
    const l = run.level;
    panel(
      'hint',
      'Kammer ' + num(l.id) + ' / Hilfe',
      l.name,
      '<p>' +
        (variant?.description ? variant.description + ' ' : '') +
        l.hint +
        '</p><details id="solution"><summary>' +
        (l.sandbox ? 'Weitere Experimente' : 'Einen Lösungsweg zeigen') +
        '</summary><p>' +
        l.solution +
        (run.stamp ? ' Suche zusätzlich die leuchtende Bodenmarkierung beim Bon.' : '') +
        '</p></details>' +
        (mode === 'daily' ? '<p class="mini">Mit vollständiger Lösung gilt der Lauf als Übung.</p>' : '') +
        '<div class="row">' +
        ((run.level.id === 0 && !run.level.secret) ||
        variant?.flags.change ||
        (run.flipped && run.level.hint !== levels[run.level.id - 1].hint)
          ? ''
          : button('spoken', 'Tipp anhören')) +
        button('resume', 'Weiter', true) +
        '</div>',
    );
    $('solution').ontoggle = () => {
      if (!$('solution')?.open || stats.practice || mode !== 'daily') return;
      stats.practice = true;
      // Transfer the live attempt, preserving completed attempts on the ranked route.
      progress.records[activeRecord].attempts--;
      activeRecord += '-practice';
      attempt(progress, activeRecord);
      persist();
    };
  }
  function pause() {
    if (!run || run.won) return;
    panel(
      'pause',
      'Pause · Kammer ' + num(run.level.id),
      run.level.name,
      '<p>' +
        run.level.objective +
        '</p>' +
        (mode === 'story'
          ? goalBrief(run.level.id)
          : mode === 'workshop'
            ? workshopControls()
            : variant?.description
              ? '<p>' + variant.description + '</p>'
              : '') +
        '<div class="stack">' +
        button('resume', 'Weiterspielen', true) +
        button('hint', 'Hinweis holen') +
        (mode === 'story'
          ? button('difficulty', 'Spielstärke · ' + difficulties[options.difficulty].name)
          : '') +
        (mode === 'secret' ? button('return', parentRun ? 'Zur Hauptkammer' : 'Zur Versuchsakte') : '') +
        (run.cans.length > 1 && !run.drops && run.cans.every((b) => !b.mirror)
          ? '<div class="row">' +
            run.cans
              .map((b, i) =>
                button(
                  'can-' + i,
                  'Dose ' +
                    (run.level.id === 6 ? (b.spawn.x < 0 ? 'links' : 'rechts') : i + 1) +
                    ' zurückholen',
                ),
              )
              .join('') +
            '</div>'
          : run.cans.length || run.drops
            ? button('recall', 'Dosen zurückholen')
            : '') +
        (run.machines.some((m) => m.kind === 'platform' && !m.dock && m.pad == null)
          ? button('carriage', 'Wagen zurückrufen')
          : '') +
        button('reset', 'Kammer neu starten') +
        button('help', 'Steuerung') +
        button('options', 'Einstellungen') +
        (mode === 'secret' ? '' : button('home', 'Zum Hauptmenü')) +
        '</div>',
    );
  }
  function tileName(name) {
    return name.replace(
      /(Tisch|Schleuder|Spül|Arbeits|Anschluss|Doppel|Flüster|Negativ|Gegen|sprech|Mitternachts|Heim)(?=[a-zäöü])/g,
      '$1&shy;',
    );
  }
  function rooms() {
    let html =
      '<div class="labs">' +
      button('casefile', 'Versuchsakte · ' + starCount(progress) + ' / 108 ★') +
      button('difficulty', 'Spielstärke · ' + difficulties[options.difficulty].name) +
      button('lab', 'Freies Labor') +
      button('workshop', 'Neue Maschinen testen') +
      '</div>';
    for (let act = 0; act < chapters.length; act++) {
      html += '<h3>0' + (act + 1) + ' · ' + chapters[act] + '</h3><div class="roomgrid">';
      for (const l of levels.slice(act * 6, act * 6 + 6)) {
        const done = progress.won.includes(l.id);
        const best = progress.records[recordKey(l.id, 'story', options.difficulty)];
        html +=
          '<button data-cmd="room' +
          l.id +
          '" class="tile ' +
          (done ? 'done' : l.id === progress.current ? 'now' : '') +
          '" ' +
          (l.id > progress.unlocked ? 'disabled' : '') +
          ' title="' +
          (l.id <= progress.unlocked
            ? mastery[l.id - 1][0] + ' · Sparziel ' + par(l.id, options.difficulty)
            : l.name) +
          '">' +
          (progress.paper.includes(l.id) ? '<small>◆</small>' : '') +
          '<span>' +
          num(l.id) +
          '</span><b>' +
          tileName(l.name) +
          '</b>' +
          (l.id <= progress.unlocked
            ? stars(progress.stars[l.id] || 0) + '<i class="personal">' + scoreLine(best) + '</i>'
            : '') +
          '</button>';
      }
      html += '</div>';
    }
    html +=
      '<p class="mini">◆ ' +
      progress.paper.length +
      ' von ' +
      total +
      ' Kassenbons · Ab 18 gibt es den Papierhut und Dianas Versprecher. Alle 36 öffnen die Geheimakte.</p>';
    html +=
      '<div class="row archive">' +
      (progress.won.includes(total) ? button('ending', 'Finale ansehen') : '') +
      (progress.paper.length >= 18 ? button('outtake', 'Versprecher anhören') : '') +
      (progress.paper.length === total ? button('archive', 'Geheimakte') : '') +
      '</div>';
    panel('rooms', 'Kampagne · ' + progress.won.length + ' / ' + total, 'Kammerwahl', html, true);
  }
  function help() {
    const rows = [
      [
        'Laufen und umsehen',
        touch
          ? 'Links bewegen · rechts wischen'
          : keyName(keys.forward) +
            keyName(keys.left) +
            keyName(keys.back) +
            keyName(keys.right) +
            ' · Maus oder ziehen',
      ],
      [
        'Klappen platzieren',
        touch
          ? 'I und II'
          : 'Linke / rechte Maustaste oder ' + keyName(keys.gate0) + ' und ' + keyName(keys.gate1),
      ],
      ['Dose greifen / ablegen', touch ? 'Greifen / Ablegen' : keyName(keys.use)],
      ['Anstupsen / springen', touch ? 'Stoss / Sprung' : keyName(keys.push) + ' / ' + keyName(keys.jump)],
      ['Schleichen', touch ? 'Über dem Stick ein- und ausschalten' : keyName(keys.sneak) + ' halten'],
      ['Miauen', touch ? 'Miau' : keyName(keys.meow)],
      ['Hinweis / Pause', touch ? '? / Ⅱ' : keyName(keys.hint) + ' / Esc'],
      [
        'Am Pult',
        touch ? 'Höhe / Abwurf' : keyName(keys.use) + ' für Höhe · ' + keyName(keys.push) + ' für Abwurf',
      ],
    ];
    panel(
      'help',
      'Institut für angewandten Hunger',
      'Zwei Pfoten, zwei Klappen',
      '<p>Weisse Keramik trägt Klappen, auch über Kachelfugen hinweg. Auf grossen Flächen ist Platz für beide. Ziele tief zum Durchlaufen oder hoch für einen weiteren Flug. Dein Schwung bleibt erhalten.</p><p>Beim Schleichen kannst du die Öffnung präzise bis zum Rand verschieben. Der Umriss zeigt die neue Position. Rot bedeutet, dass der Platz fehlt.</p>' +
        rows
          .map(([k, v]) => '<div class="controlrow"><b>' + k + '</b><span>' + v + '</span></div>')
          .join('') +
        '<p>Mintgrüne Düsen transportieren Ted oder eine Dose. Lenke Licht durch die Klappen auf den passenden Empfänger. Ein grüner Empfänger bleibt aktiv. Miaue auf einer violetten Waage, damit Echo-Ted sie für dich hält.</p>' +
        '<p>Ein Mikrofon hört dich aus der Nähe auch direkt. Schau das gewünschte Ohr an oder nutze eine Klappe für grössere Entfernungen. Schall geht durch Gitter. Glas und Wände halten ihn auf.</p>' +
        '<p>Für einen kurzen Sprung lenkst du den Stick nur wenig aus oder schleichst beim Anlauf. Ein langer Fall gibt dir Schwung für einen weiten Flug.</p>' +
        '<p>Auf eine Waage mit Dosensymbol gehört eine Dose. Du kannst sie tragen, schubsen oder fliegen lassen. An Hindernissen zieht Ted sie zu sich. Ist es zu eng zum Ablegen, geh einen Schritt zurück. Besondere Lösungswege zählen für den Meisterstern.</p>' +
        '<p>Die Pfote dreht Spiegel und startet Schalter. Die Pfeile auf einem Band zeigen die Fahrtrichtung. Miauen schaltet den Lüfter am Ohr. Eine fahrende weisse Platte nimmt ihre Klappe mit.</p>' +
        '<p>Besuche Pfotensiegel in der Nähe versteckter Bons mit der Pfotentaste. Deine Hauptkammer wartet, während du den Nebenraum erkundest. In der Versuchsakte findest du alle freigeschalteten Geräte und Ziele.</p>' +
        '<p>Durch Gitter kannst du zielen. Glas stoppt die Pfote. Wenn du dich verläufst, zeigt dir die grüne Markierung den offenen Ausgang. Im Pausenmenü kannst du verlorene Dosen zurückholen.</p>' +
        '<p class="mini">Audio mit synthetischer Stimme für Diana und lokalen Geräuschen. <a href="../assets/audio/CREDITS.txt" target="_blank" rel="noopener">Tonquellen ↗</a></p><div class="row">' +
        button('back', 'Verstanden', true) +
        '</div>',
      true,
    );
  }
  function archive() {
    if (progress.paper.length !== total) return;
    panel(
      'archive',
      'Personalakte 00 · Freigabe durch 36 Bons',
      'Die Abrechnung',
      '<p>„Streng vertraulich. Die Dose war von Anfang an offen. Ted wollte nur den Karton.“ – Diana</p><article class="bill"><header><svg><use href="#cat"/></svg><b>Institut für angewandten Hunger</b></header>' +
        '<p>Interne Prüfung · Empfänger Ted</p><ol>' +
        receipts
          .map((item, i) => '<li><span>' + num(i + 1) + '</span>' + item + '<small>✓</small></li>')
          .join('') +
        '</ol><footer><b>Erstattet</b>Ein leerer Karton</footer><div class="seal">GENEHMIGT</div></article>' +
        '<div class="row">' +
        button('rooms', 'Kammerwahl') +
        button('archiveVoice', 'Dianas Vermerk', true) +
        '</div>',
    );
    audio.say('archive');
  }
  function blackout() {
    return mode === 'night' && variant?.flags.dark && !options.reduced;
  }
  function modes() {
    const d = day(),
      won = progress.won.includes(18),
      daily = progress.daily?.day === d && progress.daily.rules === rules ? progress.daily : null;
    panel(
      'modes',
      'Zusatzversuche',
      'Nach Feierabend',
      '<h3>Napf des Tages</h3><p>Drei Kammern für alle. Jeden Tag um Mitternacht in Zürich wechselt die Folge. Weniger Klappen gewinnen, dann zählt die Zeit.</p>' +
        (daily ? '<p class="mini">Heute · ' + daily.places + ' Klappen · ' + time(daily.time) + '</p>' : '') +
        '<div class="stack">' +
        button(
          'daily',
          won ? 'Tagesnapf starten' : progress.unlocked >= 7 ? 'Tagesnapf üben' : 'Ab Kammer 06',
          true,
          progress.unlocked < 7,
        ) +
        '</div>' +
        '<h3>Nachtschicht</h3><p>Eine endlose Reihe wechselnder, auch gespiegelter Kammern. ' +
        (options.reduced
          ? 'Bei reduzierter Bewegung bleibt das Labor beleuchtet.'
          : 'Ab Runde sechs wechseln die Versuchsregeln. Achte auf Mondschwerkraft, Gegenwind und knappe Klappenbudgets.') +
        ' Jede zehnte Runde ist eine Meisterprüfung. Nach sechs Räumen gibt es eine Pause.</p>' +
        '<details><summary>Schichtplan</summary>' +
        trials.shifts
          .slice(1)
          .map(([, name, tip]) => '<div class="controlrow"><b>' + name + '</b><span>' + tip + '</span></div>')
          .join('') +
        '</details>' +
        '<p class="mini">Persönlicher Rekord · ' +
        progress.night +
        ' Kammern</p><div class="stack">' +
        (progress.streak
          ? button('continueNight', 'Schicht fortsetzen · ' + progress.streak.round + ' geschafft', true)
          : '') +
        button('night', won ? 'Neue Schicht starten' : 'Nach Kammer 18', !progress.streak, !won) +
        '</div>',
    );
  }
  function settings() {
    function toggle(id, label) {
      return (
        '<label class="setting"><span>' +
        label +
        '</span><input data-opt="' +
        id +
        '" type="checkbox" ' +
        (options[id] ? 'checked' : '') +
        '></label>'
      );
    }
    function range(id, label, min, max, step) {
      return (
        '<label class="setting"><span>' +
        label +
        '</span><input type="range" data-opt="' +
        id +
        '" min="' +
        min +
        '" max="' +
        max +
        '" step="' +
        step +
        '" value="' +
        options[id] +
        '"><output>' +
        optLabel(id) +
        '</output></label>'
      );
    }
    panel(
      'options',
      'Persönliche Kalibrierung',
      'Einstellungen',
      toggle('muted', 'Ton aus') +
        range('music', 'Musik', 0, 1, 0.05) +
        range('effects', 'Effekte', 0, 1, 0.05) +
        range('voice', 'Diana', 0, 1, 0.05) +
        toggle('subtitles', 'Untertitel') +
        toggle('assist', 'Zielhilfe') +
        toggle('freeExit', 'Blick beim Wandaustritt beibehalten') +
        toggle('stopwatch', 'Stoppuhr anzeigen') +
        toggle('alternate', 'Klappen abwechselnd setzen') +
        toggle('reduced', 'Weniger Bewegung') +
        range('look', 'Empfindlichkeit', 0.3, 2.5, 0.1) +
        range('fov', 'Sichtfeld', 60, 90, 1) +
        '<label class="setting"><span>Bildqualität</span><select data-opt="quality">' +
        [
          ['auto', 'Automatisch'],
          ['high', 'Hoch'],
          ['low', 'Sparsam'],
        ]
          .map(
            ([k, v]) =>
              '<option value="' +
              k +
              '" ' +
              (options.quality === k ? 'selected' : '') +
              '>' +
              v +
              '</option>',
          )
          .join('') +
        '</select></label>' +
        '<details><summary>Tastenbelegung</summary>' +
        Object.entries(keys)
          .map(
            ([a, k]) =>
              '<div class="setting"><span>' +
              names[a] +
              '</span><button class="assign" data-bind="' +
              a +
              '">' +
              keyName(k) +
              '</button></div>',
          )
          .join('') +
        '<div class="row">' +
        button('bindings', 'Tasten zurücksetzen') +
        '</div></details><div class="row">' +
        button('back', 'Fertig', true) +
        '</div>',
    );
  }
  function optLabel(id) {
    return id === 'fov'
      ? options.fov + '°'
      : id === 'look'
        ? options.look.toFixed(1) + '×'
        : Math.round(options[id] * 100) + '%';
  }
  function begin(which, i = 1) {
    mode = which;
    parentRun = null;
    variant = null;
    round = 0;
    seed = day();
    stats = { time: 0, places: 0, practice: false, rules };
    nightRecord = false;
    expansionAt = 0;
    if (mode === 'story') {
      return loadRoom(i);
    }
    if (mode === 'lab' || mode === 'workshop') return loadRoom(0);
    if (mode === 'daily') {
      stats.practice = !progress.won.includes(18);
      stats.pool = stats.practice ? 6 : total;
      order = series(seed, stats.pool).slice(0, 3);
    } else {
      if (mode === 'continueNight' && progress.streak) {
        ({ seed, round, stats, expansionAt } = JSON.parse(JSON.stringify(progress.streak)));
        stats.rules = rules;
      } else seed = Math.random().toString(36).slice(2);
      mode = 'night';
    }
    challenge();
  }
  function challenge() {
    variant =
      mode === 'night'
        ? trials.night(seed, round, expansionAt)
        : trials.config(order[round], round === 1 ? 5 : 0, round === 1);
    loadRoom(variant.id);
  }
  function loadRoom(id, reset = false) {
    hidePanel();
    screen('play');
    const level =
      mode === 'secret'
        ? trials.secrets[activeSecret - 1]
        : mode === 'workshop'
          ? workshop
          : id === 0
            ? PurrLab
            : levels[id - 1];
    run = trials.create(level, mode, difficulty(), variant, progress, options.assist);
    run.restarted = reset;
    next = level.locked === 0 ? 1 : 0;
    startTime = null;
    clock = alertEnd = 0;
    const suffix = variant
      ? (variant.flipped ? 'L' : 'R') +
        variant.index +
        (mode === 'daily' && stats.practice ? '-practice' : '')
      : '';
    activeRecord = recordKey(mode === 'secret' ? activeSecret : id, mode, difficulty(), suffix);
    if (!level.sandbox) attempt(progress, activeRecord);
    if (mode === 'story') {
      progress.started = true;
      progress.current = id;
      progress.justFinished = false;
    }
    if (mode === 'night') progress.streak = { seed, round, expansionAt, stats: { ...stats } };
    persist();
    mount(reset);
  }
  function mount(reset, returning = false) {
    const level = run.level,
      id = level.id;
    frameCounter = previous = 0;
    lastGoal = '';
    if (!world) world = new PurrWorld(renderer);
    run.freeExit = !!options.freeExit;
    run.reducedMotion = options.reduced;
    world.load(run);
    app.classList.toggle('orchid', !!run.gear.colors);
    app.classList.toggle('calm', !!options.reduced);
    $('levelNum').textContent = level.secret ? 'G' + num(level.secret) : num(id);
    $('roomName').textContent = level.name;
    $('mission').textContent = level.objective;
    if (run.stamp) $('mission').textContent += ' · Bodensiegel beim Bon';
    if (mode === 'night' && variant.index) $('roomName').textContent += ' · ' + variant.name;
    $('alert').hidden = $('tip').hidden = $('mark').hidden = true;
    $('goals').innerHTML = $('keys').innerHTML = '';
    openAudio();
    audio.room(id);
    if (returning) {
      audio.fx('box');
    } else if (mode === 'secret') {
      message('Nebenraum · ' + level.artifact, 3);
    } else if (id === 0) {
      audio.fx('box');
      message(
        mode === 'workshop'
          ? 'Teste alle Geräte · einzeln zurücksetzen mit Pause'
          : 'Freiwillig · Dritter Durchgang',
        3,
      );
    } else if (reset) audio.say('reset');
    else if (mode === 'night' && variant.index) {
      const reducedLight = options.reduced && variant.flags.dark;
      message(
        (variant.master ? 'Meisterprüfung · ' : '') +
          (reducedLight ? 'Notlicht aus · weniger Bewegung' : variant.description),
        4.5,
      );
      if (!reducedLight) audio.say('shift' + variant.index);
    } else if (!run.flipped || !run.level.hint.match(/\b(?:links?|rechts?)/i)) audio.say('intro');
    else audio.say(mode === 'night' ? 'night' : 'daily');
    refreshHud(run.aim());
    grabMouse();
  }
  function reset() {
    if (!run || run.won) return;
    if (mode === 'daily' || mode === 'night') {
      stats.time += elapsed();
      stats.places += run.placing;
    }
    loadRoom(run.level.id, true);
  }
  function endingScreen() {
    hidePanel();
    releaseMouse();
    screen('final');
    openAudio();
    audio.room(total);
    if (!ending) {
      ending = new PurrEnding(renderer);
      ending.onCue = (...a) => audio.fx(...a);
    }
    ending.hat.visible = progress.paper.length >= 18;
    $('finish').textContent =
      total +
      ' Kammern, ' +
      progress.paper.length +
      (progress.paper.length === 1 ? ' Kassenbon' : ' Kassenbons') +
      ' und ein sehr zufriedener Kater.';
    ending.reset?.();
    audio.fx('box');
    audio.say('final');
  }
  function cleared() {
    const id = run.level.id;
    stats.time += elapsed();
    stats.places += run.placing;
    let heading = 'Versuch bestanden',
      nextAction = 'next',
      label = 'Nächste Kammer',
      extra = '';
    if (mode === 'lab' || mode === 'workshop') {
      home();
      return;
    }
    const outcome = finish(progress, activeRecord, run, elapsed(), difficulty(), mode === 'story');
    if (mode === 'secret') {
      if (!progress.artifacts.includes(activeSecret)) progress.artifacts.push(activeSecret);
      persist();
      panel(
        'win',
        'Nebenraum ' + num(activeSecret) + ' · ' + run.level.name,
        'Fundstück gesichert',
        '<article class="discovery"><svg><use href="#paper"/></svg><strong>' +
          run.level.artifact +
          '</strong><span>' +
          progress.artifacts.length +
          ' / 12 · ' +
          labelTime(elapsed()) +
          '</span></article><div class="stack">' +
          button('return', parentRun ? 'Zur Hauptkammer' : 'Zur Versuchsakte', true) +
          '</div>',
      );
      audio.fx('secret');
      audio.say('secret' + activeSecret);
      return;
    }
    if (mode === 'story') {
      progress.unlocked = Math.max(progress.unlocked, Math.min(total, id + 1));
      progress.current = Math.min(total, id + 1);
      progress.best[id] = Math.min(elapsed(), progress.best[id] ?? Infinity);
      if (id === 18) {
        heading = 'Falsch sortiert';
        label = 'Zur Luftpost';
        extra = 'Der Karton fährt ohne Ted weiter. Die Luftpost nimmt noch Passagiere mit.';
      }
      if (id === 24) {
        heading = 'Eingang bestätigt';
        extra = 'Das Lichtarchiv hat Teds Sendung erfasst. Jetzt fehlen noch die Leselampen.';
      }
      if (id === 30) {
        heading = 'Dienstschluss';
        extra = 'Diana hat die Nachtschicht übernommen. Offenbar braucht sie zwei Katzen.';
      }
      if (id === total) {
        progress.justFinished = true;
        heading = 'Der Karton gehört Ted.';
        nextAction = 'ending';
        label = 'Zum Frühstück';
      }
      if (id === 6) extra = 'Der Tagesnapf ist jetzt zum Üben offen.';
      if (id === 12) extra = 'Hinter der nächsten Tür riecht es verdächtig nach Küche.';
    } else {
      round++;
      if (mode === 'night') {
        nightRecord = round > progress.night;
        progress.night = Math.max(round, progress.night);
        progress.streak = { seed, round, expansionAt, stats: { ...stats } };
        if (round % 6 === 0) heading = 'Kleine Kaffeepause';
        extra = round + ' Kammern geschafft' + (nightRecord ? ' · Neuer Rekord!' : '');
      } else if (round === 3) {
        const old = progress.daily;
        if (
          !stats.practice &&
          (!old ||
            old.day !== seed ||
            old.rules !== rules ||
            stats.places < old.places ||
            (stats.places === old.places && stats.time < old.time))
        ) {
          if (old && old.rules !== rules) progress.dailyRecords['legacy/' + old.day] = old;
          progress.daily = { day: seed, ...stats };
          extra = 'Persönlicher Tagesrekord!';
        }
        heading = stats.practice ? 'Übung geschafft' : 'Tagesnapf gefüllt';
        nextAction = 'home';
        label = 'Zum Hauptmenü';
        extra += ' Insgesamt ' + stats.places + ' Klappen in ' + time(stats.time) + '.';
      } else extra = round + ' von 3 Kammern gelöst.';
    }
    persist();
    const result =
      '<div class="stats"><div><strong>' +
      labelTime(elapsed()) +
      '</strong>Zeit</div><div><strong>' +
      run.placing +
      '</strong>Klappen</div><div><strong>' +
      run.player.warps +
      '</strong>Durchgänge</div></div>';
    panel(
      'win',
      'Kammer ' + num(id) + ' · ' + run.level.name,
      heading,
      result +
        (mode === 'story' ? resultSheet(outcome, id) : '') +
        '<p>' +
        extra +
        (run.paperNew ? ' Kassenbon gefunden!' : '') +
        '</p><div class="stack">' +
        button(nextAction, label, true) +
        (mode === 'story' ? button('retry', 'Noch mal spielen') : '') +
        (nextAction !== 'home' ? button('home', 'Zum Hauptmenü') : '') +
        '</div>',
    );
    audio.say('solved', PurrCampaign.finishLine(run));
    if (mode === 'story')
      audio.award(
        [1, 2, 4].filter((b) => b & outcome.earned).length,
        outcome.fresh.includes(4)
          ? 'master'
          : run.placing === 0
            ? 'shortcut'
            : outcome.prev.time == null
              ? undefined
              : outcome.betterGates
                ? 'gates'
                : outcome.betterTime
                  ? 'time'
                  : undefined,
      );
  }
  function command(cmd) {
    if (!cmd) return;
    if (!modal || page !== 'play' || modal === 'win') openAudio();
    audio.fx('ui');
    if (cmd === 'back') {
      if (modal === 'pause') return resume();
      if (page === 'play') return pause();
      hidePanel();
      return;
    }
    if (cmd.startsWith('can-') && run) {
      run.recall(Number(cmd.slice(4)));
      return resume();
    }
    if (cmd.startsWith('grade-')) {
      const value = cmd.slice(6),
        previous = options.difficulty;
      if (!Object.hasOwn(difficulties, value)) return;
      options.difficulty = value;
      persist();
      if (page !== 'play') return rooms();
      if (previous === value) return resume();
      return begin('story', run.level.id);
    }
    if (cmd.startsWith('secret-')) {
      const number = Number(cmd.slice(7));
      if (progress.secrets.includes(number)) visit(number);
      return;
    }
    if (cmd.startsWith('gear-')) {
      const id = cmd.slice(5),
        scroll = $('dialog').scrollTop;
      if (progress.unlocks.includes(id)) progress.gear[id] = !progress.gear[id];
      persist();
      casefile();
      $('dialog').scrollTop = scroll;
      return;
    }
    if (cmd.startsWith('machine-') && mode === 'workshop') {
      run.resetMachines(cmd.slice(8));
      resume();
      message('Gerät zurückgesetzt');
      return;
    }
    if (cmd.startsWith('room') && cmd !== 'rooms') {
      const n = Number(cmd.slice(4));
      if (n && n <= progress.unlocked) begin('story', n);
      return;
    }
    switch (cmd) {
      case 'casefile':
        casefile();
        break;
      case 'difficulty':
        selectDifficulty();
        break;
      case 'lounge':
        if (progress.unlocks.includes('lounge')) {
          hidePanel();
          openAudio();
          audio.say('lounge');
        }
        break;
      case 'return':
        returnFromSecret();
        break;
      case 'start':
        begin('story', progress.won.length === total && progress.justFinished ? 1 : progress.current);
        break;
      case 'rooms':
        rooms();
        break;
      case 'archiveVoice':
        audio.say('archive');
        break;
      case 'archive':
        archive();
        break;
      case 'workshop':
      case 'lab':
        begin(cmd);
        break;
      case 'help':
        help();
        break;
      case 'modes':
        modes();
        break;
      case 'options':
        settings();
        break;
      case 'night':
      case 'continueNight':
      case 'daily':
        begin(cmd);
        break;
      case 'home':
        home();
        break;
      case 'pause':
        pause();
        break;
      case 'reset':
        reset();
        break;
      case 'carriage':
        run.recallCarriages();
        resume();
        break;
      case 'recall':
        resume();
        run.action('recall');
        break;
      case 'hint':
        hints();
        break;
      case 'resume':
        resume();
        break;
      case 'spoken':
        resume();
        if (run.level.secret) audio.say('discover' + run.level.secret);
        else if (run.flipped && run.level.hint !== levels[run.level.id - 1].hint) message(run.level.hint, 6);
        else audio.say('hint');
        break;
      case 'next':
        if (mode === 'story') loadRoom(run.level.id + 1);
        else challenge();
        break;
      case 'retry':
        begin('story', run.level.id);
        break;
      case 'ending':
        endingScreen();
        break;
      case 'outtake':
        hidePanel();
        audio.say('bonus');
        break;
      case 'bindings':
        Object.assign(keys, bindings);
        persist();
        settings();
        break;
    }
  }
  function pan(p) {
    if (!p || !run) return 0;
    const d = p.clone().sub(run.eye).normalize();
    return clamp(d.x * Math.cos(run.yaw) - d.z * Math.sin(run.yaw), -0.92, 0.92);
  }
  function events() {
    for (const e of run.drain()) {
      if (e.name !== 'tip') audio.fx(e.name, pan(e.pos), e.strength, e.via, e.pos, e.relativeVelocity);
      world.event(e);
      if (e.wrongEar) audio.react?.('wrongEar');
      if (e.wrongOrder) audio.react?.('order');
      if (e.name === 'fall' && e.player) audio.react?.('fall');
      if (e.text) message(e.text);
      if (e.name === 'light' && (!run.open || run.machines.some((m) => m.dock === 'light'))) {
        if (run.machines.some((m) => m.dock === 'light' && m.channel === e.index))
          message('Lichtsteg ' + (e.index + 1) + ' fährt hoch', 2);
        else if (run.level.jetLocks?.includes(e.index))
          message('Licht ' + (e.index + 1) + ' versorgt die Düse', 2);
        else if (run.lit.length > 1)
          message(
            'Licht ' + (e.index + 1) + (run.level.beams[e.index].live ? ' aktiv' : ' gespeichert'),
            1.8,
          );
      }
      if (e.name === 'paper' && !progress.paper.includes(run.level.id)) {
        progress.paper.push(run.level.id);
        persist();
        message(
          'Bon ' +
            num(run.level.id) +
            ' · ' +
            receipts[run.level.id - 1] +
            ' · ' +
            progress.paper.length +
            '/' +
            total,
          3.8,
        );
        if (progress.paper.length === 18) message('18 Kassenbons · Papierhut freigeschaltet!', 4);
        if (progress.paper.length === total) message('Alle Bons · Geheimakte in der Kammerwahl geöffnet!', 4);
      }
      if (e.name === 'gate0' || e.name === 'gate1') {
        if (run.paired && $('alert').textContent === 'Jetzt die zweite Klappe setzen') alertEnd = 0;
        const i = Number(e.name.at(-1)),
          gate = run.gates[i];
        const panel = run.panels[gate.index];
        if (
          run.level.id <= 3 &&
          run.level.id > 0 &&
          !run.player.warps &&
          panel &&
          !gate.n.y &&
          panel.pos.y - panel.h / 2 < 0.1 &&
          gate.pos.y > 1.18
        ) {
          message('Zum Durchlaufen die Klappe etwas tiefer setzen', 3);
        }
        if (run.level.locked == null) next = 1 - i;
      }
      if (e.name === 'warp' && e.strength === 1 && !options.reduced) {
        const f = $('glint');
        f.classList.remove('trigger');
        void f.offsetWidth;
        f.classList.add('trigger');
      }
      if (e.name === 'fall' && run.failures === (difficulty() === 'soft' ? 1 : 3)) {
        audio.say('offer');
        message('Ein Tipp von Diana? ' + (touch ? 'Tippe auf ?' : keyName(keys.hint) + ' drücken'), 4);
      }
      if (e.name === 'win') cleared();
    }
  }
  function hintBar(t) {
    let str = '';
    const machine = run.machineHint();
    if (t) str = t;
    else if (run.seal?.active && !run.held)
      str = (touch ? 'Greifen' : keyName(keys.use)) + ' · Pfotensiegel öffnen';
    else if (machine)
      str = touch
        ? machine
        : machine.replace('Greifen', keyName(keys.use)).replace('Stossen', keyName(keys.push));
    else if (run.pending > 0) str = 'Abwurf in ' + Math.ceil(run.pending) + ' …';
    else if (run.echoHere() !== -1 && run.echoHere() !== run.echoPad)
      str = touch ? 'Miau hinterlässt Echo-Ted' : keyName(keys.meow) + '  ·  Echo-Ted hier lassen';
    else if (run.held)
      str = touch
        ? 'Dose ablegen oder stossen'
        : keyName(keys.use) + '  Ablegen   ·   ' + keyName(keys.push) + '  Stossen';
    else if (run.nearSwitch()) {
      str = run.drops.voice
        ? 'Miau am Mikrofon löst den Abwurf aus'
        : (touch ? 'Höhe / Abwurf' : keyName(keys.use) + '  Höhe  ·  ' + keyName(keys.push) + '  Abwurf') +
          '   ·   ' +
          run.lift.toFixed(2).replace('.', ',') +
          ' m';
    } else if (run.closestCan()) str = touch ? 'Dose greifen' : keyName(keys.use) + '  Dose nehmen';
    else if (run.open && run.level.id === 1 && run.time < 22)
      str = touch ? 'Wische rechts zum Umsehen' : 'Mit der Maus umsehen';
    else if (run.level.id === 1) {
      if (run.player.p.y < 0.95) str = 'Über die seitlichen Stufen zurück';
      else if (!run.paired)
        str = touch
          ? 'Weisse Platte anvisieren und I antippen'
          : 'Linksklick oder ' + keyName(keys.gate0) + '  ·  Erste Klappe setzen';
      else if (!run.player.warps && run.gates[0].face === '+z' && run.player.p.z > 2.1)
        str = (touch ? 'Sprung' : keyName(keys.jump)) + '  ·  An der gelben Linie abspringen';
      else if (!run.player.warps)
        str = touch ? 'Geh durch die blaue Klappe' : keyName(keys.forward) + '  ·  Durch Klappe I gehen';
    } else if (run.level.id === 2 && run.placing === 0)
      str = touch ? 'I und II auf weisse Keramik setzen' : 'Linksklick für I  ·  Rechtsklick für II';
    else if (run.level.id === 2 && run.player.ride?.panel) str = 'Der weisse Wagen trägt eine Klappe';
    else if (run.level.id === 2 && run.player.warps === 1 && run.player.p.y > 1.3 && !run.player.ride)
      str = (touch ? 'Sprung' : keyName(keys.jump)) + '  ·  Auf den Wagen springen';
    else if (run.level.id === 4 && !run.placing && !run.open)
      str = touch
        ? 'Zum genauen Zielen Schleichen einschalten'
        : keyName(keys.sneak) + ' halten  ·  Genauer zielen';
    else if (run.ears.length && run.heard < run.sequence.length) {
      const { listener, via } = run.callTarget();
      if (listener && !listener.fan) {
        const verb = via ? 'Durch die Klappe rufen' : 'Direkt miauen';
        str = (touch ? '' : keyName(keys.meow) + '  ·  ') + verb + ' · Mikrofon ' + (listener.i + 1);
      }
    }
    if (!str && blackout() && run.time > run.voiceUntil + 3.3)
      str = touch ? 'Miau schaltet das Licht ein' : keyName(keys.meow) + '  ·  Licht einschalten';
    if (!str && run.time > 40 && run.time % 38 < 4 && !run.open)
      str = touch ? 'Tipp gesucht? Tippe auf ?' : keyName(keys.hint) + '  ·  Diana um einen Tipp bitten';
    if ($('tip').textContent !== str) $('tip').textContent = str;
    $('tip').hidden = !str;
  }
  function refreshHud(aim) {
    const l = run.level;
    const preview = aim && (aim.preview || run.preview(aim, next));
    $('aim').classList.toggle('valid', !!preview && !preview.reason);
    for (const i of [0, 1])
      $('aim')
        .querySelector(i ? '.aimR' : '.aimL')
        .classList.toggle('placed', !!run.gates[i]);
    const goal = (t, done) =>
      '<span class="' + (done ? 'ok' : '') + '">' + (done ? '✓ ' : '') + t + '</span>';
    const parts = [];
    if (mode === 'lab') {
      const tasks = ['Dritter Durchgang', '1/3 · Noch ein Fall', '2/3 · Wandklappe', '3/3 · Im Ring landen'];
      parts.push(
        goal('Tempo ' + run.player.v.length().toFixed(1).replace('.', ',') + ' m/s', false),
        goal('Durchgänge ' + run.player.warps, false),
        goal(tasks[run.landingSuccess ? 0 : run.landingPasses], run.landingSuccess),
      );
    } else if (mode === 'workshop') parts.push(goal('Flug', run.flights > 0));
    else if (mode === 'secret')
      parts.push(goal('Fund ' + num(activeSecret), progress.artifacts.includes(activeSecret)));
    else if (mode !== 'story')
      parts.push(goal(mode === 'daily' ? 'Napf ' + (round + 1) + ' / 3' : 'Nacht ' + (round + 1), false));
    const relay = run.machines.find((m) => m.kind === 'timer' && m.stage !== 'idle');
    if (relay)
      parts.push(
        goal(
          relay.holdEcho && relay.active && run.echoPad === relay.pad
            ? 'Echo hält Relais'
            : (relay.active ? 'Offen · ' : 'Start in ') + Math.ceil(relay.left) + ' s',
          relay.active,
        ),
      );
    if (options.stopwatch) parts.push(goal(labelTime(elapsed()), false));
    if (run.stamp) parts.push(goal('Siegel', run.stamp.found));
    if (variant?.limit != null)
      parts.push(goal('Klappen ' + run.placing + '/' + variant.limit, run.placing === variant.limit));
    if (run.pads.length)
      parts.push(
        goal(
          (run.cargoPads.size === run.pads.length ? 'Dosenwaage ' : 'Waage ') +
            run.pads.filter(Boolean).length +
            '/' +
            run.pads.length,
          run.pads.every(Boolean),
        ),
      );
    if (run.sequence.length)
      parts.push(goal('Rufe ' + run.heard + '/' + run.sequence.length, run.heard === run.sequence.length));
    if (l.exitZone) parts.push(goal('Zielbereich', run.arrived));
    if (run.lit.length) {
      const n = run.lit.filter(Boolean).length;
      parts.push(goal('Licht ' + n + '/' + run.lit.length, n === run.lit.length));
    }
    if (l.echo) parts.push(goal('Echo', run.echoPad !== -1));
    if (run.paper) parts.push(goal('Bon', true));
    const goals = parts.join('');
    if (lastGoal !== goals) {
      $('goals').innerHTML = goals;
      lastGoal = goals;
    }
    $('goals').style.top = $('mission').parentElement.parentElement.getBoundingClientRect().bottom + 6 + 'px';
    $('alert').hidden = clock >= alertEnd;
    const fineAim =
      preview && run.player.sneaking ? 'Präzise zielen · Klappe ' + (preview.slot ? 'II' : 'I') : '';
    hintBar(hold > 0 ? 'Neustart …' : preview?.reason || fineAim);
    if (touch) {
      const local = run.nearMachine();
      document.querySelector('[data-act=use]').textContent =
        run.seal?.active && !run.held
          ? 'Öffnen'
          : local?.kind === 'mirror' && !local.portable
            ? 'Drehen'
            : local?.kind === 'timer'
              ? 'Start'
              : local?.kind === 'platform'
                ? local.brake
                  ? 'Fahrt'
                  : 'Halt'
                : run.held
                  ? 'Ablegen'
                  : run.nearSwitch()
                    ? 'Höhe'
                    : 'Greifen';
      document.querySelector('[data-act=push]').textContent = local?.portable
        ? 'Drehen'
        : run.nearSwitch() && !run.held
          ? 'Abwurf'
          : 'Stoss';
    } else {
      const guide = [
        [keyName(keys.gate0), 'Klappe I'],
        [keyName(keys.gate1), 'Klappe II'],
        [keyName(keys.jump), 'Sprung'],
        [keyName(keys.sneak), 'Schleichen'],
        [keyName(keys.use), 'Pfote'],
        [keyName(keys.meow), 'Miau'],
        ['Esc', 'Pause'],
      ];
      if (!$('keys').children.length)
        $('keys').innerHTML = guide.map(([k, s]) => '<span><kbd>' + k + '</kbd> ' + s + '</span>').join('');
    }
  }
  function marker() {
    const el = $('mark');
    el.hidden = !run.open || mode === 'lab';
    if (!run.open || mode === 'lab') return;
    const [x, y, z] = run.level.exit;
    const d = V(x, y + 1.42, z).applyMatrix4(world.camera.matrixWorldInverse);
    const anchor = d.clone().applyMatrix4(world.camera.projectionMatrix);
    const behind = d.z > -0.03;
    const tx = behind ? (d.x > 0 ? 0.81 : -0.81) : clamp(anchor.x, -0.81, 0.81);
    const ty = behind ? 0.05 : clamp(anchor.y, -0.41, 0.45);
    el.style.left = 50 + tx * 50 + '%';
    el.style.top = 50 - ty * 50 + '%';
    el.firstElementChild.style.transform =
      'rotate(' + (behind || Math.abs(anchor.x) > 0.81 ? (tx > 0 ? 0 : 180) : 90) + 'deg)';
  }
  function act(key) {
    if (modal || page !== 'play' || run.won) return;
    if (key === 'hint') return hints();
    if (key === 'use' && run.seal?.active && !run.held) return visit(run.seal.number);
    startTiming();
    if (key === 'gate0' && options.alternate) key = 'gate' + next;
    if (key === 'restart') {
      hold = 0.001;
      return;
    }
    if (variant?.limit != null && (key === 'gate0' || key === 'gate1') && run.placing >= variant.limit) {
      panel(
        'budget',
        'Nachtschicht · ' + (round + 1),
        'Klappen aufgebraucht',
        '<p>Die bestehende Verbindung bleibt offen. Du kannst weiterspielen oder die Kammer sofort neu versuchen.</p><div class="stack">' +
          button('reset', 'Erneut versuchen', true) +
          button('resume', 'Weiterspielen') +
          '</div>',
      );
      return;
    }
    if (key === 'gate0' || key === 'gate1') run.place(Number(key.at(-1)), world.aim());
    else run.action(key);
    events();
  }
  $('audioButton').onclick = () => {
    options.muted = !options.muted;
    openAudio();
    audio.fx('ui');
    persist();
  };
  $('close').onclick = () => command('back');
  document.addEventListener('click', (e) => {
    const bind = e.target.closest('[data-bind]');
    if (bind) {
      if (targetKey)
        document.querySelector('[data-bind="' + targetKey + '"]').textContent = keyName(keys[targetKey]);
      targetKey = bind.dataset.bind;
      bind.textContent = 'Taste …';
      return;
    }
    const b = e.target.closest('[data-cmd]');
    if (b && !b.disabled) command(b.dataset.cmd);
  });
  $('veil').addEventListener('click', (e) => {
    if (e.target === $('veil') && modal !== 'win') command('back');
  });
  $('content').addEventListener('input', (e) => {
    const id = e.target.dataset.opt;
    if (!id) return;
    const el = e.target;
    options[id] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value;
    if (el.type === 'range') el.nextElementSibling.textContent = optLabel(id);
    for (const state of [run, parentRun?.run]) {
      if (!state) continue;
      state.freeExit = !!options.freeExit;
      state.assist = options.assist;
      state.reducedMotion = options.reduced;
      if (state.reducedMotion) state.practiceTin = null;
    }
    app.classList.toggle('calm', options.reduced);
    if (options.reduced) $('glint').classList.remove('trigger');
    mix();
    persist();
    resize = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (targetKey) {
      e.preventDefault();
      const old = keys[targetKey];
      if (
        e.code !== 'Escape' &&
        /^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Up|Down)|Space|ShiftLeft|ShiftRight)$/.test(e.code)
      ) {
        const conflict = Object.keys(keys).find((k) => keys[k] === e.code);
        if (conflict) {
          keys[conflict] = old;
          document.querySelector('[data-bind="' + conflict + '"]').textContent = keyName(old);
        }
        keys[targetKey] = e.code;
        persist();
      }
      document.querySelector('[data-bind="' + targetKey + '"]').textContent = keyName(keys[targetKey]);
      targetKey = '';
      return;
    }
    if (e.code === 'Escape') {
      if (e.repeat) return;
      if (modal && modal !== 'win') command('back');
      else if (page === 'play' && !modal) pause();
      else if (page === 'final') home();
      return;
    }
    if (modal) {
      if (e.code === 'Tab') {
        const tabbable = all(
          '#dialog button:not([disabled]):not([hidden]),#dialog a,#dialog input,#dialog summary,#dialog select',
        ).filter((el) => el.offsetParent);
        const i = tabbable.indexOf(document.activeElement);
        if (i === -1 || (e.shiftKey && i === 0) || (!e.shiftKey && i === tabbable.length - 1)) {
          e.preventDefault();
          tabbable[e.shiftKey ? tabbable.length - 1 : 0]?.focus();
        }
      }
      return;
    }
    if (page !== 'play') {
      if (page === 'home' && e.code === 'Enter' && !e.repeat && document.activeElement === document.body)
        command('start');
      return;
    }
    if (e.code === 'KeyP' && !Object.values(keys).includes(e.code)) {
      pause();
      return;
    }
    if (e.code === 'Tab') {
      e.preventDefault();
      pause();
      return;
    }
    const key = Object.keys(keys).find((k) => keys[k] === e.code);
    if (!key && !e.code.startsWith('Arrow')) return;
    e.preventDefault();
    pressed.add(e.code);
    if (!e.repeat && key && !['forward', 'left', 'right', 'back', 'sneak'].includes(key)) act(key);
  });
  document.addEventListener('keyup', (e) => {
    pressed.delete(e.code);
    if (e.code === keys.restart) hold = 0;
  });
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) {
      if (modal || page !== 'play') releaseMouse();
    } else if (!modal && page === 'play' && !run.won) pause();
  });
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas && !modal && page === 'play') {
      dx += e.movementX;
      dy += e.movementY;
    }
  });
  document.addEventListener('contextmenu', (e) => {
    if (page === 'play') e.preventDefault();
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (page !== 'play' || modal) return;
    e.preventDefault();
    if (e.pointerType === 'touch' && !touch) {
      touch = true;
      $('touch').hidden = false;
      $('keys').hidden = true;
    }
    if (document.pointerLockElement === canvas) {
      act(e.button === 2 ? 'gate1' : 'gate0');
      return;
    }
    if (e.pointerType !== 'touch' && e.button === 2) {
      act('gate1');
      return;
    }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, touch: e.pointerType === 'touch' };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId || modal || document.pointerLockElement === canvas) return;
    const a = e.clientX - drag.x,
      b = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.moved += Math.abs(a) + Math.abs(b);
    dx += a;
    dy += b;
  });
  canvas.addEventListener('pointerup', (e) => {
    if (drag?.id !== e.pointerId) return;
    if (!drag.touch && drag.moved < 6 && !modal) {
      act('gate0');
      grabMouse();
    }
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => (drag = null));
  for (const b of all('[data-act]'))
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      act(b.dataset.act);
    });
  $('sneak').addEventListener('click', () => {
    sneakToggle = !sneakToggle;
    $('sneak').setAttribute('aria-pressed', String(sneakToggle));
  });
  const controller = $('joy');
  function moveStick(e) {
    if (joy !== e.pointerId) return;
    const b = controller.getBoundingClientRect();
    const x = (e.clientX - b.left - b.width / 2) / (b.width * 0.34),
      y = (e.clientY - b.top - b.height / 2) / (b.width * 0.34);
    const n = Math.max(1, Math.hypot(x, y));
    stick.side = x / n;
    stick.forward = -y / n;
    controller.firstElementChild.style.transform =
      'translate(' + (x / n) * b.width * 0.28 + 'px,' + (y / n) * b.height * 0.28 + 'px)';
  }
  controller.onpointerdown = (e) => {
    if (e.target === $('sneak')) return;
    joy = e.pointerId;
    controller.setPointerCapture(joy);
    moveStick(e);
  };
  controller.onpointermove = moveStick;
  controller.onpointerup =
    controller.onpointercancel =
    controller.onlostpointercapture =
      (e) => {
        if (e.pointerId === joy) {
          joy = null;
          stick.side = stick.forward = 0;
          controller.firstElementChild.style.transform = '';
        }
      };
  window.addEventListener('blur', () => {
    clearInput();
    if (page === 'play' && !modal) pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (page === 'play' && !modal) pause();
      audio.pause(true);
    } else if (!modal || modal === 'win') audio.pause(false);
  });
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden || now - last < (page === 'play' && !modal ? 6 : 30)) return;
    const dt = last ? clamp((now - last) / 1000, 0, 0.1) : 0.016;
    last = now;
    if (modal && !resize) return;
    if (resize) size();
    const aspect = canvas.clientWidth / canvas.clientHeight;
    if (page !== 'play') {
      (page === 'home' ? title : ending).draw(dt, aspect, options.reduced);
      return;
    }
    if (!modal) {
      const pressedKey = (k) => Number(pressed.has(keys[k]));
      const arrow = (a, b) => Number(pressed.has('Arrow' + a)) - Number(pressed.has('Arrow' + b));
      const factor = (touch ? 0.0046 : 0.00245) * options.look;
      if (dx || dy || stick.forward || stick.side || pressed.size) startTiming();
      run.turn(
        -dx * factor + arrow('Left', 'Right') * dt * 2.11,
        -dy * factor + arrow('Up', 'Down') * dt * 1.86,
      );
      dx = dy = 0;
      clock += dt;
      if (hold > 0) {
        hold += dt;
        if (hold > 0.79) {
          reset();
          return;
        }
      }
      run.tick(dt, {
        forward: pressedKey('forward') - pressedKey('back') + stick.forward,
        side: pressedKey('right') - pressedKey('left') + stick.side,
        sneak: !!(sneakToggle || pressedKey('sneak')),
      });
      trials.update(run);
      audio.spatial(run, dt);
      events();
      if (page !== 'play') return;
      if (options.quality === 'auto' && ++frameCounter >= 75) {
        if (previous && now - previous > 2600 && loadScale > 0.67) {
          loadScale = Math.max(0.66, loadScale - 0.12);
          resize = true;
        }
        frameCounter = 0;
        previous = now;
      }
    }
    const aim = world.draw(modal ? 0 : dt, aspect, {
      ...options,
      next,
      hat: progress.paper.length >= 18,
      talking: !!voice,
      blackout: blackout(),
      nested: options.quality === 'high' || loadScale > 0.72,
    });
    if (!modal) {
      if (world.ted.groom > 0.55 && !world.wasGrooming) audio.react?.('groom');
      world.wasGrooming = world.ted.groom > 0.55;
      refreshHud(aim);
    }
    marker();
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (page === 'play' && !modal) pause();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    resize = true;
  });
  home();
  title.ready.then(() => {
    $('loading').hidden = true;
    app.dataset.ready = 'true';
  });
  requestAnimationFrame(loop);
})();

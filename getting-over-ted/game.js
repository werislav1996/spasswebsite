(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    { min, max, abs } = Math;
  const canvas = $('world'),
    panel = $('sheet'),
    key = 'getting-over-ted.v2';
  const course = TedMountain.build(2);
  const local =
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || location.protocol === 'file:';
  const probe = local && course.byKey.get(new URLSearchParams(location.search).get('probe'));
  // Local course inspection never opens or overwrites a player's slots.
  function demo(mode) {
    const m = new TedClimb(mode, null, 2),
      l = m.map.at(probe.key);
    m.flags = (1 << l.stage) - 1;
    if (l.oy >= m.map.at(m.map.rooms[l.zone].device).oy && (l.zone !== 6 || l.x > 5)) m.flags |= 1 << l.zone;
    m.cleared = m.map.gates.reduce(
      (mask, g) => mask | (m.map.ledges[g.exit].oy <= l.oy ? 1 << g.index : 0),
      0,
    );
    m.open.fill(1);
    m.ticks = 12000;
    m.animate(true);
    m.stand = m.support = m.floorHigh = l.id;
    m.zone = m.zoneAt(l.oy);
    m.highZone = m.stage;
    m.lastSafe = l.rest ? l.id : m.map.rooms[m.stage].anchor;
    m.x = l.x;
    m.y = m.topAt(l, l.x) + TedClimb.half;
    m.high = m.peak = m.height;
    m.updatePaw();
    return m.save();
  }
  const modes = [
    ['Eine Pfote reicht', 'Freier Aufstieg. Wo du landest, geht es weiter.'],
    ['Kuschelkater', 'Mehr Halt, breitere Kanten und ein Sicherheitsnetz in jedem Gebiet.'],
    ['Neun Leben waren gestern', 'Schmale Kanten und weniger Halt. Jede Bewegung zählt.'],
  ];
  const passages = { roofs: 'Über den Dächern', ridge: 'Über den Grat' };
  const skins = [
    'Umzugskarton',
    'Burgerbox',
    'Wäschekorb',
    'Melone',
    'Geschenk',
    'Käsekiste',
    'Goldener Karton',
  ];
  const badges = [
    ['Schwerkraft entdeckt', 'Stürze mehr als 2,35 Meter ab.'],
    ['Das war Absicht', 'Falle dreimal an derselben Stelle.'],
    ['Profikater', 'Komm ohne tiefen Sturz ins Ziel.'],
    ['Diana hatte recht', 'Wirf den Basilikum um.'],
    ['Immer mit der Ruhe', 'Lass Ted einschlafen.'],
    ['Schweizer Präzision', 'Erwische die Gondel, bevor du dort abstürzt.'],
    ['Kein Bock mehr', 'Falle aus dem Katzenhimmel bis zur Baustelle.'],
    ['Eine Pfote genügt', 'Erreiche das Bett.'],
    ['Zoomies', 'Schaff es unter fünf Minuten.'],
  ];
  const options = {
    music: 'Musik',
    effects: 'Geräusche',
    voices: 'Kommentare',
    subtitles: 'Untertitel',
    guide: 'Kletterhilfe',
    motion: 'Kamerabewegung',
    height: 'Höhe',
    clock: 'Stoppuhr',
    marker: 'Höhenrekord anzeigen',
    buzz: 'Kurze Vibration',
    fineTouch: 'Präzision bei langsamer Fingerbewegung',
    hover: 'Maus ohne Klicken',
    lock: 'Maus per Klick einfangen · Esc löst',
  };
  const levels = {
    musicVolume: 'Musik',
    voiceVolume: 'Stimmen',
    ambientVolume: 'Umgebung',
    tedVolume: 'Ted',
  };
  const prefs = {
    musicVolume: 1,
    voiceVolume: 1,
    ambientVolume: 1,
    tedVolume: 1,
    marker: true,
    music: true,
    effects: true,
    voices: true,
    subtitles: true,
    guide: true,
    motion: true,
    height: true,
    clock: false,
    buzz: false,
    fineTouch: true,
    hover: true,
    lock: false,
    sensitivity: 1.14,
  };
  const data = {
    mode: 0,
    skin: 0,
    best: [0, 0, 0],
    history: Array.from({ length: 3 }, () => ({
      runs: 0,
      stuck: 0,
      attempts: 0,
      bestLedge: 0,
      lastVisit: 0,
      splits: {},
    })),
    saved: [null, null, null],
    badges: 0,
    bones: 0,
    maxStage: 0,
    wins: 0,
    ham: false,
    prefs,
  };
  const count = (n) => ((n & 255).toString(2).match(/1/g) || []).length;
  function read() {
    try {
      if (probe) {
        data.saved = data.saved.map((_, i) => demo(i));
        return;
      }
      function readProfile(k) {
        try {
          const p = JSON.parse(localStorage.getItem(k));
          if (p && Array.isArray(p.saved) && p.saved.length === 3) return p;
        } catch (e) {
          if (e.name !== 'SyntaxError') throw e;
        }
      }
      const current = readProfile(key);
      const o = current || readProfile('getting-over-ted.v1');
      if (!o) return;
      for (const [k, v] of Object.entries(prefs)) if (typeof o.prefs?.[k] === typeof v) prefs[k] = o.prefs[k];
      prefs.sensitivity = min(2.3, max(0.5, prefs.sensitivity));
      for (const k of Object.keys(levels))
        prefs[k] = Number.isFinite(prefs[k]) ? min(1, max(0, prefs[k])) : 1;
      for (const k of ['badges', 'bones', 'wins', 'maxStage', 'mode', 'skin'])
        if (Number.isInteger(o[k])) data[k] = max(0, o[k]);
      data.mode %= 3;
      data.skin %= 7;
      data.ham = !!o.ham;
      for (let i = 0; i < 3; i++) {
        if (Number.isFinite(o.best?.[i]) && o.best[i] > 0) data.best[i] = o.best[i];
        const past = o.history?.[i];
        if (Number.isSafeInteger(past?.runs)) data.history[i].runs = max(0, past.runs);
        const saved = o.saved[i];
        const resolve = (name, id) =>
          name ? course.byKey.get(name)?.id || 0 : Number.isInteger(id) ? course.ledges[id]?.id || 0 : 0;
        const h = data.history[i];
        for (const route of Object.keys(passages)) {
          const ticks = past?.splits?.[route];
          if (Number.isSafeInteger(ticks) && ticks > 0) h.splits[route] = ticks;
        }
        h.stuck = resolve(past?.stuckKey, past?.stuck);
        h.bestLedge = data.best[i] ? course.summit : resolve(past?.bestKey, past?.bestLedge);
        if (
          saved &&
          saved.mode === i &&
          saved.v === (current ? 2 : 1) &&
          Number.isFinite(saved.x + saved.y + saved.ticks)
        ) {
          if (
            current &&
            (!Array.isArray(saved.names) ||
              !saved.names.length ||
              saved.names.length > 2048 ||
              new Set(saved.names).size !== saved.names.length ||
              !Array.isArray(saved.rooms) ||
              !Array.isArray(saved.gateNames))
          )
            continue;
          const loaded = new TedClimb(i, saved, 2);
          data.saved[i] = loaded.save();
          if (loaded.returned || saved.returned) data.saved[i].returned = loaded.returned || saved.returned;
          h.bestLedge = course.farthest(h.bestLedge, loaded.floorHigh);
        }
        data.history[i].attempts = max(0, past?.attempts | 0);
        if (Number.isSafeInteger(past?.lastVisit)) data.history[i].lastVisit = past.lastVisit;
      }
      if (!current) persist();
    } catch {
      $('storage').hidden = false;
    }
  }
  read();
  function persist() {
    try {
      if (probe) return;
      for (const h of data.history) {
        h.bestKey = course.ledges[h.bestLedge]?.key;
        h.stuckKey = course.ledges[h.stuck]?.key;
      }
      const body = JSON.stringify(data);
      localStorage.setItem(key, body);
      if (localStorage.getItem(key) !== body) throw Error('Speichern fehlgeschlagen');
      $('storage').hidden = true;
    } catch {
      $('storage').hidden = false;
    }
  }
  const time = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  // A tick is shorter than a hundredth, so retain the distinction between
  // consecutive finishes. Store integer simulation ticks in each mode.
  const splitTime = (ticks) => (ticks / 120).toFixed(3).replace('.', ',') + ' s';
  const meter = (h) => Math.floor(h * 10) / 10 + ' m';
  let model = new TedClimb(0, null, 2),
    view,
    mode = 'menu',
    page = '',
    touch = null,
    ending = 0,
    prev = 0,
    physicsTime = 0,
    slowFrames = 0,
    lastSave = 0,
    activeTime = 0,
    subUntil = 0,
    bannerUntil = 0,
    splitUntil = 0,
    splitText = '',
    frame = 0,
    record = false;
  const keys = new Set(),
    sound = new ClimbSound(
      prefs,
      (line, seconds) => {
        $('subtitle').textContent = line;
        subUntil = activeTime + seconds;
      },
      (side) => view?.cat.listen(side),
    );
  function unlocked(n) {
    return [
      true,
      data.ham,
      data.maxStage >= 2,
      data.maxStage >= 4,
      data.maxStage >= 6,
      data.wins > 0,
      data.bones === 255,
    ][n];
  }
  function save() {
    if (!model.finished && (mode === 'run' || mode === 'pause')) {
      data.saved[model.mode] = model.save();
      data.history[model.mode].lastVisit = Date.now();
      lastSave = model.time;
    }
    persist();
  }
  function clear() {
    if (document.pointerLockElement === canvas) document.exitPointerLock();
    keys.clear();
    if (touch && canvas.hasPointerCapture?.(touch.id)) canvas.releasePointerCapture(touch.id);
    touch = null;
  }
  function showMenu() {
    sound.stop();
    clear();
    if (panel.open) panel.close();
    mode = 'menu';
    page = '';
    ending = 0;
    model = new TedClimb(data.mode, null, 2);
    view.reset(model);
    view.cat.skin(data.skin);
    document.body.className = '';
    $('menu').hidden = false;
    $('hud').hidden = true;
    const save = data.saved[data.mode];
    $('start').lastElementChild.textContent = save
      ? 'Weiter · ' + meter(max(0, save.y - 0.415))
      : 'Auf geht’s!';
    $('mode').textContent = ['Spielmodus', 'Kuschelkater', 'Profi-Modus'][data.mode];
    if (!frame) frame = requestAnimationFrame(loop);
  }
  function start(fresh = false) {
    clear();
    if (panel.open) panel.close();
    page = '';
    const slot = fresh ? null : data.saved[data.mode];
    model = new TedClimb(data.mode, slot, 2);
    ending = 0;
    lastSave = model.time;
    activeTime = bannerUntil = subUntil = splitUntil = 0;
    record = false;
    const past = data.history[data.mode],
      resumeRun = !fresh && model.time > 0;
    if (!resumeRun) past.runs++;
    const reunion = resumeRun && past.lastVisit && Date.now() - past.lastVisit >= 6 * 3600000;
    view.bestLedge = past.bestLedge;
    sound.begin(
      reunion
        ? 'reunion'
        : resumeRun
          ? 'return'
          : data.best[data.mode]
            ? 'summiter'
            : past.runs > 1
              ? 'againRun'
              : 'start',
    );
    view.reset(model);
    view.cat.skin(data.skin);
    $('banner').textContent = $('subtitle').textContent = $('hint').textContent = '';
    $('menu').hidden = true;
    $('hud').hidden = false;
    $('stop').hidden = false;
    document.body.className = 'play';
    mode = 'run';
    if (slot?.returned)
      banner('Neuer Weg · sicherer Halt bei ' + meter(model.height) + ' · ' + model.room[0], 3.25);
    save();
    hud();
    prev = physicsTime = performance.now();
    if (!frame) frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (mode !== 'run') return;
    // A pointer handler may already have reached a finish since the last
    // frame. Settle those events before snapshotting the position.
    events();
    if (mode !== 'run') return;
    clear();
    mode = 'pause';
    document.body.className = '';
    sound.pause(true);
    save();
    $('subtitle').textContent = '';
    dialog('pause');
  }
  function resume() {
    if (mode !== 'pause') return;
    if (panel.open) panel.close();
    page = '';
    sound.apply();
    sound.pause(false);
    prev = physicsTime = performance.now();
    mode = 'run';
    document.body.className = 'play';
    if (!frame) frame = requestAnimationFrame(loop);
  }
  const button = (id, text, cls = '') =>
    '<button class="' + cls + '" data-do="' + id + '">' + text + '</button>';
  const stat = (a, b) => '<div class="score"><span>' + a + '</span><b>' + b + '</b></div>';
  function profile(m) {
    const points = m.trace.concat([m.height]);
    const top = Math.max(5, Math.ceil(max(m.high, ...points) / 5) * 5);
    const xs = points.map((h, i) => [
      +(12 + (324 * i) / (points.length - 1)).toFixed(1),
      +(115 - (99 * h) / top).toFixed(1),
    ]);
    const line = xs.map((p) => p.join(',')).join(' ');
    const [x, y] = xs.at(-1);
    const ticks = [16, 65.5, 115]
      .map((t) => '<path d="M12 ' + t + 'H336" stroke="#ffffff28" stroke-dasharray="3 5"/>')
      .join('');
    return (
      '<div class="profile"><div><span>Höhe in Metern</span><b>' +
      top +
      ' m</b></div>' +
      '<svg viewBox="0 0 348 128" role="img" aria-label="Höhenverlauf seit dem Start. Höchster Punkt ' +
      meter(m.high) +
      '">' +
      ticks +
      '<polygon fill="#73d7be35" points="12,115 ' +
      line +
      ' 336,115"/>' +
      '<polyline stroke="#91efd8" stroke-width="2.8" fill="none" stroke-linejoin="round" points="' +
      line +
      '"/>' +
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" fill="#ffcd62" r="5"/></svg>' +
      '<div><span>Start</span><b>' +
      time(m.time) +
      '</b></div></div>' +
      stat('Höchster Punkt', meter(m.high)) +
      stat('Tiefster Sturz', meter(m.longestFall)) +
      stat('Stürze', m.falls) +
      stat('Aufgaben', count(m.flags) + ' / 8') +
      stat('Goldene Gräten', count(m.fish) + ' / 8')
    );
  }
  function back() {
    if (page === 'pause') resume();
    else if (page === 'end') showMenu();
    else if (page === 'confirm') dialog('pause');
    else if (mode === 'pause') dialog('pause');
    else if (mode === 'end') dialog('end');
    else {
      page = '';
      panel.close();
    }
  }
  function dialog(name) {
    page = name;
    let title = '',
      text = '',
      footer = button('back', 'Zurück');
    if (name === 'pause') {
      title = 'Verschnaufpause';
      text =
        stat(model.room[0], meter(model.height)) +
        stat('Zeit', time(model.time)) +
        stat('Goldene Gräten', count(model.fish) + ' / 8') +
        button('resume', 'Weiterklettern', 'main') +
        (model.mode === 1 ? button('rescue', 'Zum letzten sicheren Platz') : '') +
        button('profile', 'Höhenverlauf') +
        button('help', 'Klettertipps') +
        button('options', 'Einstellungen') +
        button('confirm', 'Von vorne beginnen') +
        button('home', 'Speichern & Menü');
      footer = '';
    } else if (name === 'profile') {
      title = 'Dein Aufstieg';
      text = profile(model);
    } else if (name === 'confirm') {
      title = 'Zurück in den Keller?';
      text =
        '<p>Dein aktueller Aufstieg in diesem Modus wird ersetzt. Rekorde und Fundstücke bleiben erhalten.</p>' +
        button('again', 'Neuer Aufstieg', 'sub');
    } else if (name === 'modes') {
      title = 'Wie kletterst du?';
      text =
        modes
          .map(([n, desc], i) =>
            button(
              'mode' + i,
              '<b>' +
                n +
                '</b><small>' +
                desc +
                (data.saved[i] ? ' · Fortsetzen bei ' + meter(data.saved[i].y - 0.415) : '') +
                '</small>',
              'choice' + (i === data.mode ? ' selected' : ''),
            ),
          )
          .join('') + '<p>Jeder Modus hat seinen eigenen Spielstand und seine eigene Bestzeit.</p>';
    } else if (name === 'options') {
      title = 'Einstellungen';
      text =
        '<label>Empfindlichkeit<input type="range" aria-label="Empfindlichkeit" min="0.5" max="2.3" step="0.02" value="' +
        prefs.sensitivity +
        '" data-pref="sensitivity"></label>' +
        '<fieldset class="mix"><legend>Lautstärke</legend>' +
        Object.entries(levels)
          .map(
            ([k, label]) =>
              '<label>' +
              label +
              '<input type="range" min="0" max="1" step="0.05" value="' +
              prefs[k] +
              '" data-pref="' +
              k +
              '"><output>' +
              Math.round(100 * prefs[k]) +
              ' %</output></label>',
          )
          .join('') +
        '</fieldset>' +
        Object.entries(options)
          .filter(([k]) => k !== 'buzz' || navigator.vibrate)
          .map(
            ([k, n]) =>
              '<label>' +
              n +
              '<input type="checkbox" data-pref="' +
              k +
              '" ' +
              (prefs[k] ? 'checked' : '') +
              '></label>',
          )
          .join('') +
        button('skins', 'Kartons · ' + skins[data.skin]);
    } else if (name === 'skins') {
      title = 'Teds Kartons';
      const needed = [
        '',
        'Finde den Schinken',
        'Erreiche die Küche',
        'Erreiche die Dächer',
        'Erreiche die Alpen',
        'Schaff es bis ganz oben',
        'Finde alle acht Gräten',
      ];
      text = skins
        .map((s, i) =>
          unlocked(i)
            ? button('skin' + i, s, 'choice' + (i === data.skin ? ' selected' : ''))
            : stat(s, '<small>' + needed[i] + '</small>'),
        )
        .join('');
    } else if (name === 'records') {
      title = 'Hoch hinaus';
      text =
        modes.map(([s], i) => stat(s, data.best[i] ? time(data.best[i]) : '–')).join('') +
        stat(
          'Höhenrekord · ' + modes[data.mode][0],
          meter(model.map.ledges[data.history[data.mode].bestLedge].oy),
        ) +
        Object.entries(passages)
          .map(([route, name]) => {
            const ticks = data.history[data.mode].splits[route];
            return ticks ? stat('<small>' + name + '</small>', splitTime(ticks)) : '';
          })
          .join('') +
        stat('Gipfelsiege', data.wins) +
        stat('Goldene Gräten', count(data.bones) + ' / 8') +
        button('skins', 'Karton wechseln') +
        '<ul>' +
        badges
          .map(
            ([s, d], i) =>
              '<li class="' +
              (data.badges & (1 << i) ? '' : 'locked') +
              '">' +
              (data.badges & (1 << i) ? '★ ' : '○ ') +
              '<b>' +
              s +
              '</b> · ' +
              d +
              '</li>',
          )
          .join('') +
        '</ul>';
    } else if (name === 'help') {
      title = 'Eine Pfote reicht';
      text =
        '<p><b>1 · Greifen</b> Zieh mit einem Finger oder der Maus irgendwo im Bild. Führe die Pfote über eine Kante und senke sie, bis der Ring grün wird. Der Punkt zeigt die Stelle, die trägt. Gold bedeutet weichen Karton, Orange warnt vor dem Abrutschen.</p>' +
        '<p><b>2 · Hochziehen</b> Zieh langsam nach unten und zur Seite, aus der du kommst. Ted schiebt sich in die Gegenrichtung. Heb die Pfote ein wenig an, um loszulassen.</p>' +
        '<p><b>3 · Schwung holen</b> Drück die Pfote schnell gegen den Boden und wisch schräg weg. In der Luft kannst du dich an der nächsten Kante einhaken.</p>' +
        '<p><b>4 · Pendeln</b> Sobald Ted einen blauen Ring greift oder sich im Fallen seitlich an einer Kante fängt, schwingt er von selbst. Zieh die Pfote für mehr Schwung in die Gegenrichtung. Wisch am höchsten Punkt kurz nach oben, um loszulassen.</p>' +
        '<p><b>5 · Mitfahren</b> Bleib kurz auf dem Fernseher, der Wäscheleine, dem Tram oder der Kranladung sitzen. Teds Gewicht setzt sie in Bewegung. Auf der Schoggi bestimmt er, welche Seite kippt.</p>' +
        '<p><b>6 · Eisbahn</b> Stütz dich links auf dem Fels ab und schieb den Karton nach rechts. Heb die Pfote für Tempo. Beim Schleifen bremst sie. Auf blankem Eis hält sie nicht. Dunkle Felskanten tragen dein Gewicht.</p>' +
        '<p><b>Fein steuern</b> Zieh langsam für kleine Korrekturen. Auch wenn Ted schläft, folgt er dir. Zum Neuansetzen hebst du den Finger ab oder hältst die rechte Maustaste. Der Griff bleibt dabei bestehen. Zum Lösen führst du die Pfote nach oben.</p>' +
        '<p>Umschalt bremst die Maus. Pfeiltasten oder WASD führen die Pfote. P und Esc pausieren.</p>' +
        '<p><b>Freiwillige Bestzeiten</b> Von der Antenne über alle sieben Masten zur Schüssel oder vom Sattel über alle sieben Gratkanten zum Schnee. Lande der Reihe nach auf jeder Kante. Die Uhr läuft ab dem Absprung bis zur Landung am Ziel. Dann siehst du deine Zeit. Ein Sturz, eine Rettung oder ein Abstecher beendet nur den Zeitversuch. Die Rekorde gelten pro Modus. Tram und Eisrinne bleiben offen.</p>' +
        '<p>Ein Doppelpfeil markiert grosse Sprünge. Wische senkrecht nach unten, dann im Flug rasch zur nächsten Kante. Goldene Ringe sind versteckte Abkürzungen für die Pfote. Die gelben Schalter verändern den Weg. Sammle acht goldene Gräten für einen besonderen Karton. Im Kuschelkater-Modus fängt ein Netz tiefe Stürze ab.</p>';
    } else if (name === 'end') {
      title = record ? 'Neue Bestzeit!' : 'Endlich Sonne!';
      text =
        '<p>Ted schläft. Natürlich im Karton.</p>' +
        stat('Aufstieg', time(model.time)) +
        stat('Beste Zeit', time(data.best[model.mode])) +
        stat('Stürze', model.falls) +
        stat('Aufgaben', count(model.flags) + ' / 8') +
        stat('Goldene Gräten', count(model.fish) + ' / 8') +
        button('profile', 'Höhenverlauf') +
        button('again', 'Noch mal!', 'main') +
        button('records', 'Rekorde & Kartons') +
        button('home', 'Hauptmenü');
      footer = '';
    }
    panel.innerHTML = '<h2 id="heading">' + title + '</h2>' + text + footer;
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
  }
  function banner(text, seconds = 1.65) {
    $('banner').textContent = text;
    bannerUntil = activeTime + seconds;
  }
  function award(n) {
    if (data.badges & (1 << n)) return;
    data.badges |= 1 << n;
    banner('★ ' + badges[n][0]);
  }
  function events() {
    const m = model;
    for (const e of m.drain()) {
      const history = data.history[m.mode];
      if (e.type === 'higher' && m.map.higher(e.id, history.bestLedge)) {
        e.recordHeight =
          (view.bestLedge > 0 && history.bestLedge === view.bestLedge) || m.map.ledges[e.id].safe;
        history.bestLedge = e.id;
      }
      if (e.type === 'win') e.returning = data.wins > 0;
      if (e.type === 'fall') {
        const previous = history.stuck;
        const source = m.map.ledges[e.from];
        if (source?.pendulum) history.stuck = m.map.gates[source.index].start;
        else if (source?.shortcut) history.stuck = m.map.at(source.from).id;
        else history.stuck = e.from;
        history.attempts = previous === history.stuck ? history.attempts + 1 : 1;
        e.attempts = history.attempts;
      }
      if (e.type === 'arrive' && history.stuck && m.map.higher(e.id, history.stuck)) {
        e.mastered = true;
        e.attempts = history.attempts;
        history.attempts = 0;
        history.stuck = 0;
      }
      view.act(e, m);
      sound.act(e, m);
      switch (e.type) {
        case 'split': {
          const best = history.splits[e.route];
          const faster = !best || e.ticks < best;
          if (faster) history.splits[e.route] = e.ticks;
          splitText = passages[e.route] + ' · ' + splitTime(e.ticks) + (faster ? ' · Bestzeit!' : '');
          splitUntil = activeTime + 3;
          // Result and position past the finish go into the same snapshot.
          save();
          break;
        }
        case 'travel':
          if (prefs.guide && activeTime > bannerUntil)
            banner(
              {
                tram: 'Nächster Halt · Satellitenschüssel',
                line: 'Die Wäscheleine trägt dich hinüber',
                ferry: 'Der Kran schwenkt zum Gerüst',
                trolley: 'Der Fernseher rollt nach rechts',
                hoist: 'Mit der Wäsche nach oben',
                seesaw: 'Die Schoggi kippt mit deinem Gewicht',
              }[e.motion],
              1.48,
            );
          break;
        case 'area':
          data.maxStage = max(data.maxStage, e.zone);
          banner(e.zone + 1 + ' / 8 · ' + TedMountain.zones[e.zone][0]);
          break;
        case 'firstRide':
          award(5);
          break;
        case 'switch':
          banner(TedMountain.zones[e.zone][2]);
          break;
        case 'fish':
          data.bones |= m.fish;
          banner(data.bones === 255 ? 'Goldener Karton!' : 'Goldene Gräte · ' + count(m.fish) + ' / 8');
          break;
        case 'ham':
          data.ham = true;
          banner('Schinken! Burgerbox entdeckt');
          break;
        case 'basil':
          award(3);
          break;
        case 'sleep':
          award(4);
          break;
        case 'crux':
          banner(e.title + '!', 1.08);
          break;
        case 'shortcut':
          banner('Geheimer Griff!', 1.1);
          break;
        case 'saveGrip':
          banner('Gerettet!', 0.95);
          break;
        case 'net':
          banner('Im Netz gelandet!');
          break;
        case 'fall':
          award(0);
          if (e.repeat >= 3) award(1);
          if (m.height + e.drop >= m.map.starts[7] && m.height < m.map.starts[6]) award(6);
          break;
        case 'win': {
          const old = data.best[m.mode];
          record = old > 0 && m.time < old;
          data.best[m.mode] = min(old || Infinity, m.time);
          data.wins++;
          data.saved[m.mode] = null;
          award(7);
          if (m.time < 300) award(8);
          if (!m.bigFalls) award(2);
          persist();
          mode = 'ending';
          ending = 0.01;
          clear();
          $('stop').hidden = true;
          banner('Ganz oben!');
          break;
        }
      }
      if (prefs.buzz && (e.type === 'grip' || (e.type === 'land' && e.speed > 4)))
        navigator.vibrate?.(e.type === 'grip' ? 8 : 22);
    }
  }
  function hud() {
    const m = model;
    if (activeTime > bannerUntil) $('banner').textContent = '';
    if (activeTime > subUntil) $('subtitle').textContent = '';
    const label = (id, s) => {
      if ($(id).textContent !== s) $(id).textContent = s;
    };
    label('height', prefs.height ? meter(m.height) : '');
    label('clock', prefs.clock ? time(m.time) : '');
    let hint = '';
    const task = m.map.switches[m.zone];
    if (mode === 'run' && prefs.guide) {
      const gate = m.map.gates.find((g) => !(m.cleared & (1 << g.index)));
      if (m.held?.kind === 'wool-loop')
        hint = 'Wollschwung · nach links ziehen, zum Stern schwingen und nach oben loslassen.';
      else if (m.on?.rescueFrom) {
        const direction = m.map.at(m.on.rescueFrom).x > m.x ? 'rechts' : 'links';
        hint = 'Aufgefangen! Greif ' + direction + ' oben an die Kante und zieh dich zurück.';
      } else if (m.on?.key === 'soft-bank') hint = 'Greif oben ans rote Schild und zieh dich aus dem Schnee.';
      else if (m.on?.key === 'chute' && m.x > -5 && m.glide < 1.55)
        hint = 'Über dir sind raue Felskanten. Pfote darüberlegen und ziehen.';
      else if (m.on?.smooth)
        hint = m.brake > 0.1 ? 'Die Pfote bremst · heben zum Gleiten' : 'Pfote schleifen lassen zum Bremsen';
      else if (m.on?.key === 'saddle') hint = 'Rechts aufs Eis schieben oder oben am Grat festhalten.';
      else if (m.on?.kind === 'powder') hint = 'Rechts an den dunklen Felskanten hochziehen.';
      else if (m.on?.travel && m.on.timer < m.on.journey + 0.42) hint = 'Kurz sitzen bleiben und mitfahren.';
      else if (m.held?.pendulum) {
        const g = m.map.gates[m.held.index];
        if (m.canDisembark) hint = 'Jetzt nach oben wischen!';
        else if (m.cleared & (1 << g.index)) hint = 'Noch etwas Schwung holen · im Takt hin und her ziehen.';
        else if (m.grip.age > 1.2) hint = 'Für mehr Schwung die Pfote im Takt hin und her ziehen.';
        else hint = 'Für mehr Schwung die Pfote nach ' + (g.dir === 1 ? 'links' : 'rechts') + ' ziehen.';
      } else if (m.pivot) hint = 'Ted schwingt · zum Loslassen kurz nach oben wischen';
      else if (gate && m.y > m.map.ledges[gate.start].oy - 0.21)
        hint = 'Die Pfote über den blauen Ring führen und absenken.';
      else if (m.on?.timer < 0.72 && ['trolley', 'hoist', 'seesaw'].includes(m.on?.motion) && !m.grip)
        hint = 'Kurz stillhalten, bis sich die Plattform bewegt.';
      else if (m.on?.kind === 'toaster') hint = 'Gleich springt der Toast! Pfote zur Butter.';
      else if (m.on?.boost)
        hint = m.grip
          ? 'Pfote kurz anheben, dann kräftig nach unten!'
          : 'Doppelpfeil · Pfote mittig ansetzen, schnell nach unten wischen!';
      else if (m.on?.fragile && m.on.timer > 0) hint = 'Der Halt gibt nach – weiter!';
      else if (m.grip && !m.on && m.py > m.y + 0.5 && m.idle > 1.3)
        hint = 'Pfote nach unten ziehen zum Hochklettern.';
      else if (!m.floorHigh && m.height < 1.15) {
        hint =
          m.held?.key === 'parcel'
            ? 'Griff sitzt! Zieh langsam nach links unten.'
            : m.grip
              ? 'Drück nach unten für Schwung oder heb die Pfote kurz an.'
              : m.py > 1.14 && m.px > 0.72
                ? 'Jetzt langsam auf den Karton senken.'
                : 'Zieh die Pfote über den rechten Karton.';
      } else if (!(m.flags & (1 << m.zone)) && abs(task.y - m.y) < 2.08)
        hint = m.room[1] + (m.zone === 4 ? '' : ' · gelber Schalter');
      else if (m.map.ledges[m.floorHigh].key === 'parcel' && m.idle > 1.6)
        hint = 'Pfote hoch zum Lösen. Zum Neuansetzen kurz loslassen.';
      else if (m.idle > 6 && m.idle < 11) hint = 'Für Schwung die Pfote schnell gegen den Boden drücken.';
      else if (m.height > m.map.top - 1.8 && !(m.flags & 128))
        hint = 'Das goldene Glöckchen weiter unten fehlt noch.';
    }
    label('hint', mode === 'run' && activeTime < splitUntil ? splitText : hint);
  }
  // One clock for input and rendering. Each sample sets the target at its
  // timestamp, so the spring sees that target on the following tick.
  function advance(time) {
    integrate(time, 0, 0);
  }
  // Wait at most one 30 Hz report plus jitter for an unknown segment.
  // A sample already delivered by a busy browser can be older than that.
  const reportWindow = 40,
    catchUpLimit = 120; // ms, same limit for simulation time and stale input
  function flushDrag(dx = 0, dy = 0) {
    dx += touch.dx || 0;
    dy += touch.dy || 0;
    touch.dx = touch.dy = 0;
    if (dx || dy) model.nudge(dx, dy);
  }
  function integrate(time, dx, dy) {
    if (mode !== 'run' || !Number.isFinite(time)) return;
    if (time <= physicsTime) {
      if (dx || dy) flushDrag(dx, dy);
      return;
    }
    const elapsed = min(catchUpLimit, time - physicsTime) / 1000;
    physicsTime = time;
    if (!keys.size && !dx && !dy && !touch?.dx && !touch?.dy) {
      model.step(elapsed);
      return;
    }
    const held = (a, b) => Number(keys.has(a) || keys.has(b));
    const rate = 3.15 * prefs.sensitivity;
    const vx = (held('ArrowRight', 'KeyD') - held('ArrowLeft', 'KeyA')) * rate;
    const vy = (held('ArrowUp', 'KeyW') - held('ArrowDown', 'KeyS')) * rate;
    let left = elapsed;
    while (left > 1e-10 && !model.finished) {
      const part = min(left, max(1e-10, 1 / 120 - model.rest));
      const tick = model.ticks;
      if (vx || vy) model.nudge(vx * part, vy * part);
      model.step(part);
      if (touch) {
        // Keep sub-tick pieces together even when several samples fall
        // inside one tick or the loaded simulation has a fractional rest.
        touch.dx = (touch.dx || 0) + dx * (part / elapsed);
        touch.dy = (touch.dy || 0) + dy * (part / elapsed);
        if (tick !== model.ticks) flushDrag();
      }
      left -= part;
    }
  }
  function inputTime(e) {
    return e.timeStamp > 1e12 ? e.timeStamp - performance.timeOrigin : e.timeStamp;
  }
  function advanceFrame(now) {
    // A frame between two 30 Hz reports cannot yet know the path between
    // them. Samples themselves run immediately. A still finger cannot stall
    // the simulation beyond the next report plus a little delivery jitter.
    if (!touch || now - touch.time > reportWindow) advance(now);
  }
  function loop(now) {
    frame = 0;
    if (mode === 'pause' || mode === 'end' || document.hidden) return;
    const dt = min(0.1, max(0, (now - prev) / 1000));
    prev = now;
    if (!view.economy) {
      slowFrames = dt > 0.065 ? slowFrames + 1 : max(0, slowFrames - 1);
      if (slowFrames >= 10) {
        view.economy = true;
        view.resize();
      }
    }
    if (mode === 'menu') view.menu(model, dt, !prefs.motion);
    else {
      activeTime += dt;
      if (mode === 'run') {
        advanceFrame(now);
        events();
        if (model.time - lastSave >= 2.5) save();
      } else if (mode === 'ending') {
        ending += dt;
        if (ending > 9) {
          mode = 'end';
          sound.stop();
          dialog('end');
          return;
        }
      }
      sound.update(model, view.t);
      hud();
      view.draw(model, dt, prefs, ending);
    }
    frame = requestAnimationFrame(loop);
  }
  function click(id) {
    if (id === 'start') start();
    else if (id === 'pause') pause();
    else if (id === 'resume') resume();
    else if (id === 'again') start(true);
    else if (id === 'rescue') {
      model.rescue();
      resume();
    } else if (id === 'home') {
      save();
      showMenu();
    } else if (id === 'back') back();
    else if (/^mode\d$/.test(id)) {
      data.mode = +id.slice(-1);
      persist();
      showMenu();
    } else if (/^skin\d$/.test(id)) {
      data.skin = +id.slice(-1);
      persist();
      view.cat.skin(data.skin);
      dialog('skins');
    } else dialog(id);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (b) click(b.dataset.do);
  });
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    back();
  });
  panel.addEventListener('input', (e) => {
    const k = e.target.dataset.pref;
    if (!(k in prefs)) return;
    prefs[k] = e.target.type === 'range' ? Number(e.target.value) : e.target.checked;
    if (k === 'lock' && prefs.lock) {
      prefs.hover = true;
      panel.querySelector('[data-pref="hover"]').checked = true;
    } else if (k === 'hover' && !prefs.hover) {
      prefs.lock = false;
      panel.querySelector('[data-pref="lock"]').checked = false;
    }
    if (k in levels) e.target.nextElementSibling.textContent = Math.round(100 * prefs[k]) + ' %';
    sound.apply();
    persist();
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('pointerlockerror', () => {
    if (mode === 'run') banner('Maus frei · ohne Klick steuern', 2);
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'run' || e.button !== 0 || touch) return;
    const time = inputTime(e);
    if (!Number.isFinite(time)) return;
    view.skipIntro?.();
    advance(time);
    e.preventDefault();
    if (prefs.lock && prefs.hover && e.pointerType === 'mouse' && canvas.requestPointerLock) {
      if (document.pointerLockElement !== canvas) {
        try { canvas.requestPointerLock()?.catch(() => {}); } catch { banner('Maus frei', 2); }
      }
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY, time };
  });
  function drag(e) {
    if (mode !== 'run') return;
    const time = inputTime(e);
    if (!Number.isFinite(time)) return;
    if (!touch) return hover(e, e.movementX, e.movementY);
    if (touch.id !== e.pointerId || time < touch.time) return;
    const s = pointerScale(e);
    const dx = (e.clientX - touch.x) * s,
      dy = (touch.y - e.clientY) * s;
    const elapsed = time - touch.time;
    touch.time = time;
    touch.x = e.clientX;
    touch.y = e.clientY;
    // Rebase stale input without replaying it as a sudden shove. A fresh
    // movement after a long hold belongs at the end of the silent interval.
    if (time < physicsTime - catchUpLimit) return;
    const speed = (Math.hypot(dx, dy) * 1000) / max(1, min(45, elapsed));
    const gain = e.pointerType === 'touch' && prefs.fineTouch ? 0.62 + 0.38 * min(1, speed / 1.2) : 1;
    if (elapsed > 45) advance(time);
    integrate(time, dx * gain, dy * gain);
  }
  function pointerScale(e) {
    return (prefs.sensitivity / view.unit) * (e.shiftKey ? 0.39 : 1);
  }
  function hover(e, dx, dy) {
    if (e.pointerType !== 'mouse' || e.buttons || !prefs.hover) return;
    advance(inputTime(e));
    if ((dx || dy) && Math.abs(dx) + Math.abs(dy) < view.unit * 1.75) {
      const s = pointerScale(e);
      model.nudge(dx * s, -dy * s);
    }
  }
  function samples(e) {
    if (mode !== 'run') return;
    if (document.pointerLockElement === canvas)
      return hover(e, e.movementX, e.movementY);
    const points = e.getCoalescedEvents?.();
    if (points?.length) {
      for (const point of points) drag(point);
      const last = points[points.length - 1];
      // The parent mouse event reports the sum of the relative movements.
      // For hover only the remaining distance beyond the final sample counts.
      if (!touch) return hover(e, e.clientX - last.clientX, e.clientY - last.clientY);
      if (last.clientX === e.clientX && last.clientY === e.clientY && last.timeStamp === e.timeStamp) return;
    }
    drag(e);
  }
  canvas.addEventListener('pointermove', samples);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(type, (e) => {
      if (touch?.id !== e.pointerId) return;
      if (type === 'pointerup') {
        samples(e);
        flushDrag();
      }
      touch = null;
    });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (mode === 'run' && ['Escape', 'KeyP'].includes(e.code) && !e.repeat) {
      e.preventDefault();
      advance(inputTime(e));
      pause();
      return;
    }
    if (page === 'pause' && e.code === 'KeyP' && !e.repeat) {
      resume();
      return;
    }
    if (mode === 'run' && /^(Arrow(Left|Right|Up|Down)|Key[WASD])$/.test(e.code)) {
      e.preventDefault();
      view.skipIntro?.();
      if (keys.has(e.code)) return;
      advance(inputTime(e));
      keys.add(e.code);
    }
  });
  addEventListener('keyup', (e) => {
    if (!keys.has(e.code)) return;
    advance(inputTime(e));
    keys.delete(e.code);
  });
  addEventListener('blur', pause);
  addEventListener('pagehide', () => {
    pause();
    sound.pause(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause();
      sound.pause(true);
    } else if (!frame) {
      prev = physicsTime = performance.now();
      if (mode === 'ending') sound.pause(false);
      frame = requestAnimationFrame(loop);
    }
  });
  addEventListener('resize', () => {
    if (!view) return;
    clear();
    view.resize();
    if (mode === 'pause' || mode === 'end') view.draw(model, 0, prefs, ending);
  });
  try {
    view = new ClimbView(canvas);
    showMenu();
  } catch (err) {
    console.error(err);
    $('start').disabled = true;
    panel.innerHTML =
      '<h2 id="heading">Grafik nicht verfügbar</h2><p>Für Teds 3D-Modell muss WebGL im Browser aktiviert sein.</p><a style="color:white" href="../index.html#spiele">Zur Spielhalle</a>';
    panel.showModal();
  }
})();

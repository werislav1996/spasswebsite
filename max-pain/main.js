'use strict';
(() => {
  const $ = (id) => document.getElementById(id),
    { Game, View, chapters, levels, guns, ending, clamp } = Pain;
  const pad = (n) => String(n).padStart(2, '0'),
    duration = (s) => pad(Math.floor(s / 60)) + ':' + pad(Math.floor(s) % 60);
  let mobile = matchMedia('(pointer:coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.toggle('mobile', mobile);
  const audio = new Pain.Sound(),
    storeKey = 'nassfutter.maxpain.v1';
  let library = {
    slots: [],
    unlocked: 0,
    finished: false,
    archive: [],
    secrets: [],
    best: 0,
    options: { volume: 0.65, music: true, look: 1, quality: 1, auto: false },
  };
  try {
    const old = JSON.parse(localStorage.getItem(storeKey));
    if (old?.options && Array.isArray(old.slots)) Object.assign(library, old);
  } catch {}
  const opts = library.options;
  let noticeTimer;
  function toast(msg) {
    $('notice').textContent = msg;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => ($('notice').textContent = ''), 2600);
  }
  function persist() {
    try {
      localStorage.setItem(storeKey, JSON.stringify(library));
      return true;
    } catch {
      toast('Speicher blockiert · Spielstände nur in dieser Sitzung');
      return false;
    }
  }
  let game,
    view,
    mode = 'menu',
    now = 0,
    lineUntil = 0,
    hintUntil = 0,
    beltUntil = 0,
    titleUntil = 0,
    hitUntil = 0,
    chapterMsg = '',
    lineQueue = [],
    back = home,
    advance,
    autoAt = 0;
  const keys = new Set(),
    touch = {},
    held = {},
    stick = { x: 0, y: 0 };
  let tapFire = false;
  const lock = () => {
    if (!mobile && mode === 'play' && !document.pointerLockElement)
      try {
        $('world')
          .requestPointerLock()
          ?.catch(() => {});
      } catch {}
  };
  function clear() {
    keys.clear();
    tapFire = false;
    stick.x = stick.y = 0;
    for (const k in held) delete held[k];
    for (const k in touch) delete touch[k];
    $('pad').firstChild.style.transform = 'none';
    document.querySelectorAll('.down').forEach((b) => b.classList.remove('down'));
  }
  function screen(to) {
    mode = to;
    clear();
    $('front').hidden = !!game || to === 'comic' || to === 'end';
    $('world').hidden = !game || to === 'comic' || to === 'end';
    $('hud').hidden = to !== 'play';
    $('overlay').hidden = to !== 'dialog';
    $('comic').hidden = !['comic', 'end'].includes(to);
    if (to !== 'play' && document.pointerLockElement) document.exitPointerLock();
    if (to !== 'comic') autoAt = 0;
  }
  function button(text, fn, cls = '', disabled = false) {
    const el = document.createElement('button');
    el.innerHTML = text;
    el.className = cls;
    el.disabled = disabled;
    el.onclick = () => {
      audio.start();
      audio.effect('switch');
      fn();
    };
    return el;
  }
  function home() {
    game = null;
    screen('menu');
    const menu = $('menu');
    menu.replaceChildren();
    const actions = [
      ['Neues Spiel', () => difficulty(0)],
      ['Fortsetzen', () => load(0), !library.slots[0]],
      ['Kapitel', () => files(false)],
      ['Spielstände', slots],
      ['Fallakte', dossier],
      ['Comicarchiv', () => files(true)],
      ['Optionen', options],
      ['Beenden', () => (location.href = '../index.html#spiele')],
    ];
    actions.forEach(([name, fn, disabled]) => {
      const b = button(name, fn, '', disabled);
      const select = () => {
        if (!b.disabled) {
          menu.querySelector('.hot')?.classList.remove('hot');
          b.classList.add('hot');
        }
      };
      b.onpointerenter = select;
      b.onfocus = select;
      menu.append(b);
    });
    menu.firstChild.classList.add('hot');
    updateSound();
  }
  function updateSound() {
    $('sound').innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="' +
      (opts.volume ? 'M15 8q4 4 0 8M18 4q8 8 0 16' : 'M16 9l6 6m0-6-6 6') +
      '"/></svg>Ton ' +
      (opts.volume ? 'an' : 'aus');
  }
  $('sound').onclick = () => {
    audio.start();
    opts.volume = opts.volume ? 0 : 0.65;
    updateSound();
    persist();
  };
  addEventListener('pointerdown', () => audio.start(), { once: true });
  function dialog(title, ret = game ? pause : home, kicker = 'Fall Nr. 0742   /   Zürich') {
    screen('dialog');
    back = ret;
    $('overlay').innerHTML =
      '<div class="sheet"><div class="top"><div><div class="kicker">' +
      kicker +
      '</div><h2>' +
      title +
      '</h2></div></div><div id="content"></div></div>';
    $('overlay').scrollTop = 0;
    document.querySelector('.top').append(button('‹ Zurück', ret));
    return $('content');
  }
  function tools(parent, actions) {
    const div = document.createElement('div');
    div.className = 'tools';
    actions.forEach(([name, fn, cls, disabled]) => div.append(button(name, fn, cls, disabled)));
    parent.append(div);
  }
  function list(parent, actions) {
    const div = document.createElement('div');
    div.className = 'list';
    actions.forEach(([name, fn, note = '']) =>
      div.append(button('<span>' + name + '</span><small>' + note + '</small>', fn)),
    );
    parent.append(div);
  }
  function difficulty(start, timed = false) {
    const node = dialog(
      timed ? 'Zeitmodus' : 'Schwierigkeit',
      start ? () => record(start) : home,
      'Akt ' + ['I', 'II', 'III'][start >> 2] + ' / ' + chapters[start].act,
    );
    list(
      node,
      levels.map((name, i) => [
        name,
        () => begin(start, i, { timed }),
        ['Mehr Luft zum Zielen', 'Klassische Kampagne', 'Wenig Zeit für Fehler', 'Jeder Treffer zählt'][i],
      ]),
    );
    node.insertAdjacentHTML(
      'beforeend',
      '<p>' +
        (timed
          ? 'Die Uhr läuft nur im Spiel. Unterbiete deine Bestzeit über alle zwölf Kapitel.'
          : 'Ein neuer Lauf ersetzt den automatischen Spielstand. Manuelle Spielstände bleiben erhalten.') +
        '</p>',
    );
    if (!start && library.finished && !timed) tools(node, [['Zeitmodus', () => difficulty(0, true)]]);
  }
  function photo(ch, frame = 0) {
    const i = ch === 12 ? frame : ch * 3 + frame;
    const sheet = ch === 12 ? 5 : Math.floor(i / 9) + 1;
    const x = i % 3,
      y = Math.floor((i % 9) / 3);
    return (
      '<div class="pic" style="background-image:url(art/tafel-' +
      sheet +
      '.webp);background-position:' +
      [0.5, 50, 99.5][x] +
      '% ' +
      [0.5, 50, 99.5][y] +
      '%"></div>'
    );
  }
  function files(archive) {
    const node = dialog(archive ? 'Comicarchiv' : 'Kapitel');
    node.className = 'grid';
    for (let i = 0; i < (archive ? 13 : 12); i++) {
      const locked = archive ? !library.archive.includes(i) : i > library.unlocked;
      node.append(
        button(
          (locked ? '<div class="pic"></div>' : photo(i)) +
            '<small>' +
            pad(i + 1) +
            '  /  ' +
            (locked ? 'Gesperrt' : chapters[i]?.time || 'Epilog') +
            '</small>' +
            (chapters[i]?.title || 'Zweiter Kühlschrank'),
          () => (archive ? comic(i, () => files(true)) : record(i)),
          'file',
          locked,
        ),
      );
    }
  }
  function record(i) {
    const c = chapters[i],
      node = dialog(c.title, () => files(false), 'Akte ' + pad(i + 1) + ' / ' + c.act);
    node.innerHTML =
      '<div class="record"><div class="file">' +
      photo(i, 1) +
      '<div class="note">' +
      c.place +
      ' · ' +
      c.time +
      '</div></div><div><h3>' +
      c.goals[0] +
      '</h3><p>' +
      spoken(c.lines[0]) +
      '</p><p>' +
      (library.secrets.includes(i) ? 'Fundstück · ' + c.secret : 'Ein verstecktes Beweisstück') +
      '</p><div id="replay"></div></div></div>';
    tools($('replay'), [
      ['Kapitel spielen', () => difficulty(i), 'primary'],
      ['Comic ansehen', () => comic(i, () => record(i))],
    ]);
  }
  function stats(s) {
    if (!s) return '';
    return (
      '<div class="stats">' +
      [
        [duration(s.time), 'Spielzeit'],
        [s.kills, 'Gegner'],
        [s.shots, 'Schüsse'],
        [s.hits, 'Treffer'],
        [s.dives, 'Sprünge'],
        [s.air, 'im Flug geschossen'],
        [s.found.length + '/12', 'Geheimnisse'],
      ]
        .map(([a, b]) => '<span><b>' + a + '</b> ' + b + '</span>')
        .join('') +
      '</div>'
    );
  }
  // MP_CASE_MAP. The case file is paused. Use the live collider positions, including
  // broken windows, open doors and the player's current heading, for this sketch.
  function sketch(g) {
    const m = g.map,
      p = g.p;
    const bounds = m.blocks
      .filter((b) => !b.gone && b.clue === undefined && b.parent === undefined)
      .map(
        (b) =>
          '<rect x="' +
          (b.x - b.w / 2) +
          '" y="' +
          (b.z - b.d / 2) +
          '" width="' +
          b.w +
          '" height="' +
          b.d +
          '" fill="' +
          (b.unlocked ? '#769576' : b.kind === 'wall' ? '#171b21' : '#736c60') +
          '"/>',
      )
      .join('');
    const clue = m.items[g.phase];
    return (
      '<svg class="plan" role="img" aria-label="Lageplan mit Martin und dem nächsten Hinweis" viewBox="' +
      [-m.w - 1, -m.l - 1, m.w * 2 + 2, m.l + 4].join(' ') +
      '">' +
      bounds +
      '<circle cx="' +
      clue.x +
      '" cy="' +
      clue.z +
      '" r="1.1" stroke="#a02020" stroke-width=".25" fill="none"/>' +
      '<path d="M0 -1.42 L-.83 .87 0 .5 .83 .87Z" fill="#034281" transform="translate(' +
      p.x +
      ' ' +
      p.z +
      ') rotate(' +
      (p.yaw * 180) / Math.PI +
      ')"/></svg>' +
      '<div class="note"><span style="color:#034281">▲ Martin</span> &nbsp; <span style="color:#a02020">○ Hinweis</span></div>'
    );
  }
  function dossier() {
    const snap = library.slots[0],
      i = game?.index ?? snap?.index ?? 0,
      c = chapters[i],
      state = game || snap?.state;
    const node = dialog('Fallakte', game ? resume : home, 'Beweisstück ' + pad(i + 1) + '  /  ' + c.title);
    const objective = game?.objective || c.goals[state?.phase || 0];
    node.innerHTML =
      '<div class="record"><div class="file">' +
      photo(i, 2) +
      '<div class="note">Tatort · ' +
      c.place +
      ' / ' +
      c.time +
      '</div></div><div><div class="kicker">Nächster Schritt</div><h3>' +
      objective +
      '</h3><p>' +
      spoken(c.lines[2 + (state?.phase || 0)]) +
      '</p><p>Hinweise tragen einen weissen Lichtpunkt. Die rot beschrifteten Türen führen weiter. Goldene Punkte markieren Geheimnisse.</p><p>' +
      library.secrets.length +
      ' / 12 Fundstücke · ' +
      (library.secrets.map((k) => chapters[k].secret).join(', ') ||
        'Ab drei Funden pro Lauf wartet eine besondere Waffe.') +
      '</p></div></div>' +
      stats(state?.stats) +
      (library.best ? '<p>Bestzeit · ' + duration(library.best) + '</p>' : '');
    if (game) {
      node.querySelector('.file').innerHTML = sketch(game);
      tools(node, [
        ['Weiter', resume, 'primary'],
        ['Steuerung', () => help(dossier)],
      ]);
    }
  }
  function save(slot = 0) {
    if (!game || game.p.hp <= 0) return;
    library.slots[slot] = game.snapshot();
    if (persist() && slot) toast('Spielstand ' + slot + ' gespeichert');
  }
  function load(slot) {
    const snap = library.slots[slot];
    if (!snap || snap.version !== 1 || !chapters[snap.index]) return toast('Spielstand nicht lesbar');
    launch(new Game(snap.index, snap.difficulty, event, {}, JSON.parse(JSON.stringify(snap))));
  }
  function slots() {
    const node = dialog('Spielstände');
    node.className = 'list';
    for (let i = 0; i < 4; i++) {
      const snap = library.slots[i],
        row = document.createElement('div');
      row.className = 'slot';
      row.innerHTML =
        '<span>' +
        (i ? 'Platz ' + i : 'Kontrollpunkt') +
        '<br><small>' +
        (snap ? chapters[snap.index].title + ' · ' + new Date(snap.date).toLocaleString('de-CH') : 'Frei') +
        '</small></span>';
      if (game && i)
        row.append(
          button('Speichern', () => {
            save(i);
            slots();
          }),
        );
      row.append(button('Laden', () => load(i), '', !snap));
      node.append(row);
    }
  }
  function help(ret = options) {
    const node = dialog('Steuerung', ret);
    node.innerHTML =
      '<div class="record"><div><h3>Bewegung</h3><p>WASD bewegen · Umschalt sprinten · Alt gehen · C ducken · Q Schulter wechseln · V halten für den Blick zurück</p><p>Maus zielen · Linksklick feuern · Rechts halten für Zeitlupe · R nachladen · Mausrad oder Zahlen zum Wechseln</p><p>E untersuchen · F heilen · Tab Fallakte · Esc Pause</p></div><div><h3>Shootdodge</h3><p>Leertaste und Richtung zum Sprung. Halte die Feuertaste auch im Flug und beim Rutschen. Bewegung oder Leertaste zum Aufstehen. Geduckt rollst du.</p><p>Auf dem Touchscreen links laufen und rechts wischen. Die Uhr verlangsamt die Zeit. Treffer laden sie wieder auf.</p></div></div>';
  }
  function options() {
    const node = dialog('Optionen');
    for (const [key, name, min, max] of [
      ['volume', 'Lautstärke', 0, 1],
      ['look', 'Zielempfindlichkeit', 0.25, 2.5],
      ['quality', 'Bildauflösung', 0.5, 1],
      ['music', 'Musik'],
      ['auto', 'Comic automatisch abspielen'],
    ]) {
      const label = document.createElement('label');
      label.className = 'setting';
      label.textContent = name;
      const el = document.createElement('input');
      el.type = max ? 'range' : 'checkbox';
      if (max) {
        el.min = min;
        el.max = max;
        el.step = 0.05;
        el.value = opts[key];
      } else el.checked = opts[key];
      el.oninput = () => {
        opts[key] = max ? +el.value : el.checked;
        if (key === 'quality') view?.resize(opts.quality);
        persist();
      };
      label.append(el);
      node.append(label);
    }
    tools(node, [['Steuerung', () => help()]]);
  }
  function resume() {
    if (!game) return;
    screen('play');
    lock();
  }
  function pause() {
    if (!game || game.p.hp <= 0) return;
    const node = dialog('Pause', resume, chapters[game.index].title + '  /  ' + levels[game.difficulty]);
    list(node, [
      ['Weiterspielen', resume, 'Esc'],
      ['Fallakte', dossier, 'Tab'],
      ['Spielstände', slots],
      ['Optionen', options],
      ['Hauptmenü', home, 'Letzter Kontrollpunkt bleibt'],
    ]);
  }
  function spoken(line) {
    const [a, b] = line.split('|');
    return b ? '<b>' + a + '</b> · ' + b : a;
  }
  function comic(i, done) {
    screen('comic');
    let n = 0,
      auto = opts.auto;
    const lines = i === 12 ? ending : chapters[i].lines.slice(0, 3);
    const skip = () => {
      if (mode === 'comic') {
        autoAt = 0;
        done();
      }
    };
    advance = (amount = 1) => {
      n = Math.max(0, n + amount);
      if (n >= lines.length) return skip();
      paint();
    };
    back = skip;
    function paint() {
      const c = $('comic'),
        col = n % 3,
        start = n - col;
      c.innerHTML =
        '<div class="kicker">' +
        (i === 12 ? 'Epilog' : pad(i + 1) + ' / ' + chapters[i].title + ' · ' + chapters[i].time) +
        '</div><div class="folio at' +
        col +
        '"></div><div class="controls"><small>' +
        pad(n + 1) +
        ' / ' +
        pad(lines.length) +
        '</small></div>';
      const row = c.querySelector('.folio');
      for (let j = 0; j < 3; j++) {
        const frame = start + j,
          [a, b] = lines[frame].split('|'),
          active = n === frame;
        const cap =
          '<div class="caption ' +
          (b ? 'speech' : '') +
          '">' +
          (b ? '<span class="by">' + a + '</span>' + b : a) +
          '</div>';
        const panel = button(
          photo(i, frame) + (active ? cap : ''),
          () => advance(active ? 1 : frame - n),
          'panel' + (active ? ' active' : ''),
        );
        panel.setAttribute('aria-label', lines[frame]);
        row.append(panel);
      }
      c.querySelector('.controls').append(
        button('‹', () => advance(-1), '', n === 0),
        button(auto ? 'Auto an' : 'Auto aus', () => {
          auto = !auto;
          paint();
        }),
        button('Überspringen', skip),
        button(
          n === lines.length - 1 ? (i === 12 ? 'Abspann' : 'Weiter') : 'Weiter ›',
          () => advance(),
          'primary',
        ),
      );
      autoAt = auto ? now + Math.max(3.6, lines[n].length * 0.069) : 0;
      if (i === 12 && n === 8) audio.effect('mew');
    }
    paint();
  }
  function unlock(i) {
    if (!library.archive.includes(i)) library.archive.push(i);
    persist();
  }
  function begin(i, diff, run) {
    game = null;
    library.unlocked = Math.max(library.unlocked, i);
    unlock(i);
    audio.accent();
    comic(i, () => launch(new Game(i, diff, event, run)));
  }
  function credits() {
    screen('end');
    audio.accent();
    $('comic').innerHTML =
      '<div id="credits"><div class="kicker">Nassfutter Studios</div><h2>Martins Montag</h2><p>Martin · Diana · Lara · Ted</p><p>Musik — «Nachtschicht in d-Moll»</p><p>Three.js · Geräusche aus der Nassfutter-Bibliothek</p>' +
      stats(game.stats) +
      '<p>Zeitmodus freigeschaltet</p></div>';
    $('credits').append(button('Zum Hauptmenü', home, 'pick'));
    back = home;
  }
  function launch(g) {
    try {
      view ??= new View($('world'));
      view.resize(opts.quality);
      view.load(g);
      game = g;
      view.draw(game, 0);
    } catch (err) {
      console.error(err);
      game = null;
      dialog('Grafikfehler', home).innerHTML =
        '<p>Die 3D-Ansicht benötigt WebGL 2. Prüfe die Hardwarebeschleunigung deines Browsers.</p>';
      return;
    }
    lineQueue = [];
    lineUntil = beltUntil = hintUntil = hitUntil = 0;
    titleUntil = now + 4;
    chapterMsg = '';
    $('line').innerHTML = '';
    $('status').textContent = '';
    ammoCache = '';
    if (!g.elapsed) {
      save();
      if (g.index === 1)
        event(
          'hint',
          mobile ? 'Zeit halten · Sprung + Richtung' : 'Rechts halten · Leertaste + Richtung zum Sprung',
        );
    }
    resume();
  }
  function event(type, value, d) {
    switch (type) {
      case 'sound':
        audio.effect(value);
        break;
      case 'bang':
        audio.shot(value, d);
        break;
      case 'line':
        lineQueue.push(value);
        break;
      case 'hint':
        chapterMsg = value;
        hintUntil = now + 2.6;
        break;
      case 'switch':
        beltUntil = now + 1.75;
        break;
      case 'hit':
        hitUntil = now + 0.14;
        break;
      case 'secret':
        if (!library.secrets.includes(value)) library.secrets.push(value);
        persist();
        break;
      case 'event':
        audio.accent();
        audio.effect(
          {
            train: 'pass',
            van: 'engine',
            belt: 'relay',
            lift: 'bell',
            power: 'switch',
            phone: 'bell',
            dream: 'mrr',
          }[value] || 'creak',
        );
        break;
      case 'checkpoint':
        save();
        event('hint', 'Kontrollpunkt · ' + game.objective);
        break;
      case 'dead': {
        const node = dialog('Montag gewinnt', home, chapters[game.index].title);
        node.innerHTML = stats(game.stats);
        tools(node, [
          ['Kontrollpunkt laden', () => load(0), 'primary'],
          ['Kapitel neu starten', () => begin(game.index, game.difficulty, { timed: game.timed })],
          ['Hauptmenü', home],
        ]);
        break;
      }
      case 'next':
        if (game.index < 11) begin(game.index + 1, game.difficulty, { stats: game.stats, timed: game.timed });
        else {
          library.finished = true;
          if (game.timed) library.best = Math.min(library.best || Infinity, game.stats.time);
          unlock(12);
          comic(12, credits);
        }
        break;
    }
  }
  // MP_HUD. The same silhouettes drive the belt and current weapon display.
  const profiles = [
    'M8 9H78V19H43L34 23L26 41H12L20 20H8Z',
    'M3 6H61V14H34L25 31H14L19 14H3ZM34 18H95V26H64L56 43H44L51 26H34Z',
    'M7 12H26V7H46V11H89V17H49V23H31L26 40H10L17 23H7Z',
    'M0 24L31 13H96V18H72V23H37L4 36Z',
    'M6 11H82V22H36L23 38H9L16 22H6ZM54 5H82V9H54Z',
    'M6 8H64V14H84V19H62L60 37H49V23H32L26 39H14L18 22H6Z',
    'M0 4H54V8H66V13H51V21H42V14H24L20 29H9L13 14H0ZM33 19H82V23H99V28H80V40H72V30H55L52 42H41L45 30H33Z',
    'M0 12L22 17L34 10H75V14H99V18H72V22H52L59 37H45L40 23H31L24 36H16L19 24L0 30Z',
    'M0 15H69V18H100V21H65V25H49V33H38V24H27L22 35H14L17 25L0 30ZM31 5H65V11H54V15H40V11H31Z',
    'M0 13H33V8H59V13H80V17H100V21H72V25H59V40H35V25H28L22 36H13L17 23L0 27Z',
    'M1 14H25V9H87V28H45V36H30V28H22L14 40H5L11 23H1Z',
    'M3 15H33Q45 -7 65 15H89V19H31V23H89V28H60Q47 46 33 28H24L18 41H7L13 24H3Z',
  ];
  const icon = (i, sel = false) =>
    '<svg viewBox="0 0 100 46" class="' +
    (sel ? 'selected' : '') +
    '"><path fill="currentColor" d="' +
    profiles[i] +
    '"/></svg>';
  let ammoCache = '';
  function hud() {
    const g = game,
      p = g.p,
      c = chapters[g.index],
      w = guns[p.gun],
      a = p.ammo[p.gun],
      near = g.nearest;
    $('hp').textContent = Math.ceil(p.hp);
    $('health').setAttribute('height', (92 * p.hp) / 100);
    $('med').textContent = '✚ ' + p.med;
    $('watch').style.setProperty('--energy', p.energy + '%');
    $('cross').hidden = g.inspect;
    $('red').style.opacity = p.hurt * 2;
    $('direction').style.opacity = p.hurt * 4;
    $('direction').style.transform = 'translate(-50%,-50%) rotate(' + ((p.attacker || 0) - p.yaw) + 'rad)';
    $('hit').style.opacity = now < hitUntil ? 1 : 0;
    const cache = [p.gun, ...a, !!p.reload, now < beltUntil, p.owned.length].join('/');
    if (cache !== ammoCache) {
      ammoCache = cache;
      $('ammo').innerHTML =
        '<div>' +
        icon(p.gun) +
        '<small>' +
        w.name +
        '</small></div><div><strong>' +
        (p.reload ? '··' : a[0]) +
        '</strong> / ' +
        a[1] +
        '</div>';
      $('belt').innerHTML = now < beltUntil ? p.owned.map((i) => icon(i, i === p.gun)).join('') : '';
    }
    $('chapter').innerHTML =
      now < titleUntil
        ? '<span>Akt ' + ['I', 'II', 'III'][g.index >> 2] + ' · ' + c.time + '</span><b>' + c.title + '</b>'
        : '';
    $('hint').textContent =
      g.inspect || p.pose === 'fly'
        ? ''
        : now < hintUntil
          ? chapterMsg
          : g.phase === 2 && g.map.event === 'lift' && Pain.dist(p, g.map.items[1]) < 2.56
            ? (mobile ? 'Hand' : '[E]') + ' Aufzug nehmen'
            : near
              ? (mobile ? 'Hand' : '[E]') + '  ' + (near.clue === 3 ? c.secret : g.objective)
              : !g.phase && now < titleUntil + 3
                ? c.goals[0] + '  ·  ' + (mobile ? 'Hand' : 'E')
                : p.pose === 'prone'
                  ? 'Bewegen zum Aufstehen'
                  : '';
    $('clock').textContent = g.timed ? duration(g.stats.time) : '';
    if (now >= lineUntil) {
      const line = lineQueue.shift();
      $('line').innerHTML = line ? spoken(line) : '';
      lineUntil = now + (line ? Math.max(3.1, line.length * 0.054) : 0);
    }
  }
  function input() {
    const has = (k) => +keys.has(k);
    return {
      side: has('KeyD') - has('KeyA') + stick.x,
      forward: has('KeyW') - has('KeyS') - stick.y,
      run: keys.has('ShiftLeft') || stick.y < -0.89,
      walk: keys.has('AltLeft'),
      fire: held.fire || tapFire || keys.has('Enter'),
      slow: held.slow || keys.has('KeyT'),
    };
  }
  function action(a) {
    const p = game.p,
      v = input();
    if (a === 'dive') game.dive(v.side, v.forward, p.duck);
    if (a === 'swap') game.cycle(1);
    if (a === 'reload') game.reload();
    if (a === 'use') game.use();
    if (a === 'heal') game.heal();
    if (a === 'duck') p.duck = !p.duck;
    if (a === 'shoulder') p.shoulder *= -1;
    if (a === 'case') dossier();
    if (a === 'pause') pause();
  }
  function look(x, y) {
    if (!game || mode !== 'play') return;
    const p = game.p,
      rate = opts.look * (mobile ? 0.005 : 0.0024);
    p.yaw += x * rate;
    p.pitch = clamp(p.pitch - y * rate, -1.13, 0.95);
  }
  const keyMap = {
    Space: 'dive',
    KeyR: 'reload',
    KeyE: 'use',
    KeyF: 'heal',
    KeyC: 'duck',
    KeyQ: 'shoulder',
    Tab: 'case',
    Escape: 'pause',
  };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) return;
    const k = e.code;
    if (mode === 'menu' && ['ArrowUp', 'ArrowDown', 'Enter'].includes(k) && e.target !== $('sound')) {
      e.preventDefault();
      const a = [...$('menu').querySelectorAll('button:enabled')],
        i = a.findIndex((b) => b.classList.contains('hot'));
      if (k === 'Enter') a[i]?.click();
      else a[(i + (k === 'ArrowUp' ? -1 : 1) + a.length) % a.length].focus();
      return;
    }
    if (mode === 'comic' && ['Space', 'ArrowRight', 'ArrowLeft', 'Enter'].includes(k)) {
      e.preventDefault();
      if (!e.repeat) advance(k === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (mode !== 'play') {
      if (
        !e.repeat &&
        ((k === 'Escape' && mode !== 'menu') || (k === 'Tab' && mode === 'dialog' && back === resume))
      ) {
        e.preventDefault();
        back();
      }
      return;
    }
    if (keyMap[k] || k.startsWith('Arrow') || k === 'AltLeft') e.preventDefault();
    keys.add(k);
    if (e.repeat) return;
    if (keyMap[k]) action(keyMap[k]);
    else if (/^Digit/.test(k)) game.equip((Number(k.slice(-1)) + 9) % 10);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener(
    'wheel',
    (e) => {
      if (mode === 'play' && e.deltaY) {
        e.preventDefault();
        game.cycle(Math.sign(e.deltaY));
      }
    },
    { passive: false },
  );
  addEventListener('mousemove', (e) => {
    if (!mobile && mode === 'play' && (document.pointerLockElement || e.buttons))
      look(e.movementX, e.movementY);
  });
  addEventListener('mousedown', (e) => {
    if (e.target !== $('world') || mode !== 'play' || e.sourceCapabilities?.firesTouchEvents) return;
    if (mobile) {
      mobile = false;
      document.body.classList.remove('mobile');
    }
    lock();
    if (e.button === 0) tapFire = held.fire = true;
    if (e.button === 2) held.slow = true;
  });
  addEventListener('mouseup', (e) => {
    if (!mobile) {
      if (e.button === 0) held.fire = false;
      if (e.button === 2) held.slow = false;
    }
  });
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement && mode === 'play' && !mobile) pause();
  });
  addEventListener('blur', () => {
    clear();
    if (mode === 'play') pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && mode === 'play') pause();
  });
  for (const [id, label] of Object.entries({
    fire: 'Feuer',
    dive: 'Sprung',
    slow: 'Zeit',
    reload: 'Laden',
    swap: 'Waffe',
    use: 'Hand',
    heal: '✚',
    pause: 'Ⅱ',
    case: 'Akte',
  })) {
    const b = document.createElement('button');
    b.dataset.act = id;
    b.textContent = label;
    $('actions').append(b);
  }
  function touchMove(e) {
    const t = touch[e.pointerId];
    if (!t || mode !== 'play') return;
    if (t.a === 'pad') {
      const r = $('pad').getBoundingClientRect(),
        x = e.clientX - r.x - r.width / 2,
        y = e.clientY - r.y - r.height / 2,
        d = Math.max(r.width * 0.34, Math.hypot(x, y));
      stick.x = x / d;
      stick.y = y / d;
      $('pad').firstChild.style.transform = 'translate(' + stick.x * 76 + '%,' + stick.y * 76 + '%)';
    }
    if (t.a === 'look' || t.a === 'fire') {
      look(e.clientX - t.x, e.clientY - t.y);
      t.x = e.clientX;
      t.y = e.clientY;
    }
  }
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && !mobile) {
      mobile = true;
      document.body.classList.add('mobile');
    }
    if (mode !== 'play' || e.pointerType === 'mouse') return;
    const el = e.target.closest('button,#pad,canvas');
    if (!el) return;
    const a = el.id === 'pad' ? 'pad' : el.dataset.act || 'look';
    touch[e.pointerId] = { el, a, x: e.clientX, y: e.clientY };
    el.setPointerCapture(e.pointerId);
    el.classList.add('down');
    held[a] = true;
    if (a === 'fire') tapFire = true;
    touchMove(e);
    action(a);
  });
  addEventListener('pointermove', touchMove);
  function release(e) {
    const t = touch[e.pointerId];
    if (!t) return;
    t.el.classList.remove('down');
    held[t.a] = false;
    if (t.a === 'pad') {
      stick.x = stick.y = 0;
      $('pad').firstChild.style.transform = 'none';
    }
    delete touch[e.pointerId];
  }
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  const rain = $('rain'),
    ctx = rain.getContext('2d');
  function resize() {
    rain.width = innerWidth;
    rain.height = innerHeight;
    view?.resize(opts.quality);
  }
  function drizzle(t) {
    ctx.clearRect(0, 0, rain.width, rain.height);
    ctx.strokeStyle = '#afc7e833';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let j = 0; j < Math.min(500, innerWidth * 0.27); j++) {
      const y = (j * 91.3 + t * (560 + (j % 7) * 96)) % (innerHeight + 44),
        x = (j * 173.7 - y * 0.26 + innerWidth) % innerWidth;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 16);
    }
    ctx.stroke();
  }
  let tick = performance.now();
  function loop(t) {
    const dt = Math.min(0.15, (t - tick) / 1000);
    tick = t;
    if (mode !== 'dialog') now += dt;
    if (mode === 'comic' && autoAt && now > autoAt) advance();
    if (mode === 'menu' && !reduce) drizzle(now);
    if (mode === 'play') {
      const p = game.p;
      game.inspect = keys.has('KeyV') && !held.fire && !keys.has('Enter');
      p.yaw += (+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * dt * 1.86;
      p.pitch = clamp(p.pitch + (+keys.has('ArrowUp') - +keys.has('ArrowDown')) * dt * 1.32, -1.13, 0.95);
      game.step(dt, input());
      tapFire = false;
      if (mode === 'play') {
        view.draw(game, dt);
        hud();
      }
    }
    audio.tick(opts, mode === 'play' ? game : null, mode === 'dialog' && !!game);
    requestAnimationFrame(loop);
  }
  addEventListener('resize', resize);
  resize();
  home();
  requestAnimationFrame(loop);
})();

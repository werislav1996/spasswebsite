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
    evidence: [],
    links: [],
    cleared: [],
    options: {
      volume: 0.65,
      music: true,
      look: 1,
      quality: 1,
      ultra: false,
      auto: false,
      holdTime: false,
      swapJump: false,
      cinema: false,
    },
  };
  function readable(s) {
    const st = s?.state;
    return (
      s?.version === 1 &&
      Number.isInteger(s.index) &&
      !!chapters[s.index] &&
      levels[s.difficulty] &&
      st?.p &&
      Number.isFinite(st.p.x) &&
      Number.isFinite(st.p.z) &&
      Array.isArray(st.p.ammo) &&
      Array.isArray(st.p.owned) &&
      Array.isArray(st.stats?.found) &&
      ['blocks', 'enemies', 'shots', 'marks', 'doorTimers'].every((k) => Array.isArray(st[k])) &&
      Number.isInteger(st.phase) &&
      st.phase >= 0 &&
      st.phase <= 2
    );
  }
  try {
    const old = JSON.parse(localStorage.getItem(storeKey));
    if (old && Array.isArray(old.slots)) {
      const options = { ...library.options, ...old.options };
      Object.assign(library, old, { options });
      for (const key of ['archive', 'secrets', 'links', 'cleared', 'evidence'])
        if (!Array.isArray(library[key])) library[key] = [];
      library.secrets = library.secrets.filter((i) => Number.isInteger(i) && chapters[i]);
      for (const snap of library.slots)
        if (readable(snap))
          for (const note of snap.state.stats.notes || [])
            if (!library.evidence.includes(note)) library.evidence.push(note);
      for (const i of library.secrets)
        if (!library.evidence.includes(i + '.3')) library.evidence.push(i + '.3');
    }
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
    game?.clearInput();
    tapFire = false;
    stick.x = stick.y = 0;
    for (const k in held) delete held[k];
    for (const k in touch) delete touch[k];
    $('pad').firstChild.style.transform = 'none';
    document.querySelectorAll('.down').forEach((b) => b.classList.remove('down'));
  }
  function screen(to) {
    if (['menu', 'end', 'comic'].includes(to)) audio.stopMessage();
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
      ['Fortsetzen', () => load(0), !readable(library.slots[0])],
      ['Kapitel', () => files(false)],
      ['Spielstände', slots],
      ['Fallakte', dossier],
      ['Comicarchiv', () => files(true)],
      ['Optionen', options],
      ['Herausforderungen', challenges],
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
  function challenges() {
    const node = dialog('Herausforderungen', home, 'Sonderakten / Ein Lauf ab der Wohnung');
    const modes = [
      [
        'Zeitmodus',
        'time',
        library.finished,
        'Alle Akte abschliessen',
        library.best ? 'Bestzeit ' + duration(library.best) : 'Die Uhr läuft während des Spiels.',
      ],
      [
        'Doppelter Einsatz',
        'twins',
        library.links.length > 0,
        'Ein Spurenpaar verbinden',
        'Nur die Pistole und ihr Zwilling.',
      ],
      [
        'Schwarzer Kaffee',
        'dry',
        library.secrets.length >= 3,
        'Drei Geheimnisse finden',
        'Keine Heilung, auch nicht an Kontrollpunkten.',
      ],
    ];
    for (const [name, id, open, need, description] of modes) {
      node.insertAdjacentHTML(
        'beforeend',
        '<h3>' +
          name +
          '</h3><p>' +
          (open ? description : 'Gesperrt · ' + need) +
          (library.cleared.includes(id) ? ' · Geschafft' : '') +
          '</p>',
      );
      tools(node, [
        [
          open ? 'Schwierigkeit wählen' : 'Gesperrt',
          () => difficulty(0, id === 'time', id),
          'primary',
          !open,
        ],
      ]);
    }
  }
  function difficulty(start, timed = false, challenge = '') {
    const node = dialog(
      timed ? 'Zeitmodus' : 'Schwierigkeit',
      challenge ? challenges : start ? () => record(start) : home,
      'Akt ' + ['I', 'II', 'III'][start >> 2] + ' / ' + chapters[start].act,
    );
    list(
      node,
      levels.map((name, i) => [
        name,
        () => begin(start, i, { timed, challenge }),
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
    if (!challenge && !start && library.finished && !timed)
      tools(node, [['Zeitmodus', () => difficulty(0, true)]]);
  }
  // Three new triptychs. Each shot layers an existing painted background,
  // an original cast cutout and a drawn exhibit. No network assets.
  function insert(ch, j) {
    const [who] = Pain.interludes[ch][j];
    const prop =
      j === 0
        ? '<circle r="26" fill="none" stroke="currentColor" stroke-width="3"/><path d="M-2-21H2V0H-2ZM-2 0L-16 7L-14 11L2 2Z"/><circle r="3"/>'
        : j === 1
          ? '<path d="M-26-28H14L26-16V30H-26Z"/><path stroke="#22191a" stroke-width="4" d="M-18-13H8M-18-4H18M-18 5H16M-18 14H5"/>'
          : ch === 0
            ? '<path d="M-8 0H8L11 8 5 18Q-5 22-11 10Z"/><ellipse cx="-19" cy="-3" rx="6" ry="10"/><ellipse cx="-7" cy="-13" rx="6" ry="10"/><ellipse cx="8" cy="-13" rx="6" ry="10"/><ellipse cx="19" cy="-2" rx="6" ry="10"/>'
            : ch === 6
              ? '<ellipse cy="-21" rx="28" ry="9"/><path d="M-28-17Q0-3 28-17V18Q0 35-28 18Z"/><path fill="#22191a" d="M-28-3h56V8h-56z"/>'
              : '<path d="M-26-28H14L26-16V30H-26Z"/><path stroke="#22191a" stroke-width="4" d="M-18-13H8M-18-4H18M-18 5H16M-18 14H5"/>';
    return (
      '<div class="insert shot' +
      j +
      '">' +
      photo(ch, 2 - j) +
      '<div class="portrait ' +
      who +
      '"><img src="../assets/cast/' +
      who +
      '.webp" alt="' +
      who +
      '"/></div>' +
      '<svg viewBox="-42 -42 84 84" class="exhibit" fill="currentColor"><circle r="38" fill="#171317" stroke="currentColor" stroke-width="2"/>' +
      prop +
      '</svg><span class="slate">ZH &nbsp; / &nbsp; ' +
      chapters[ch].time +
      ' &nbsp; &nbsp; ' +
      ['A', 'B', 'C'][j] +
      '</span></div>'
    );
  }
  function photo(ch, frame = 0) {
    if (ch !== 12 && frame >= 3) return insert(ch, frame - 3);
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
        [s.dives, 'Hechtsprünge'],
        [s.jumps || 0, 'Sprünge'],
        [s.rolls || 0, 'Rollen'],
        [duration(s.manualSeconds || 0), 'Freie Zeitlupe'],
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
      .filter((b) => !b.gone && !b.overhead && (b.clue === undefined || b.style) && b.parent === undefined)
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
          (b.unlocked ? '#769576' : b.style ? '#8e342b' : b.kind === 'wall' ? '#171b21' : '#736c60') +
          '"/>',
      )
      .join('');
    const clue = g.target;
    const leads = m.items
      .filter((b) => b.clue >= 4 && !g.has(b.clue))
      .map((b) => '<circle cx="' + b.x + '" cy="' + b.z + '" r=".72" fill="#32678a"/>')
      .join('');
    return (
      '<svg class="plan" role="img" aria-label="Lageplan mit Martin und dem nächsten Hinweis" viewBox="' +
      [-m.w - 1, -m.l - 1, m.w * 2 + 2, m.l + 4].join(' ') +
      '">' +
      bounds +
      m.routes
        .map(({ name, x, z, gate }) => {
          const open = !gate || (gate.gone && (gate.trainZ === undefined || (g.phase && !g.arriving)));
          const colour = open ? '#94e6bb' : gate.kind === 'glass' ? '#86ceff' : '#ffbd65';
          return `<text x="${x}" y="${z}" fill="${colour}" text-anchor="middle" stroke="#211b17"
          stroke-width=".16" paint-order="stroke" font-size=".94" font-weight="bold">${name}</text>`;
        })
        .join('') +
      m.zones
        .map(
          ({ name, left, right, start, end }) =>
            '<text text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="' +
            Math.min(0.83, ((right - left) * 1.75) / name.length) +
            '" fill="#fff0cd" stroke="#211b17" stroke-width=".14" paint-order="stroke" x="' +
            (left + right) / 2 +
            '" y="' +
            -(start + end) / 2 +
            '">' +
            name +
            '</text>',
        )
        .join('') +
      leads +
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
      '<div class="note"><span style="color:#034281">▲ Martin</span> &nbsp; <span style="color:#a02020">○ Ziel</span> · ● Spur</div>'
    );
  }
  // Evidence keys are stable chapter/item pairs. Only authored strings reach
  // the page, never free text from the save or the browser's archive.
  function evidenceBoard(node, i, live) {
    const c = chapters[i],
      entries = live ? game.stats.notes : library.evidence;
    const indices = c.cards.map((_, n) => n).filter((n) => entries.includes(i + '.' + n));
    let selected = null;
    const el = document.createElement('div');
    el.className = 'evidence';
    node.append(el);
    function draw(message = '') {
      const solved = live ? game.linked : library.links.includes(i);
      el.innerHTML =
        '<div class="kicker">Martins Ermittlungsboard &nbsp; / &nbsp; ' +
        c.place +
        '</div>' +
        '<div class="deduction" role="status"></div><div class="pins"></div>';
      const hint = el.querySelector('.deduction'),
        cards = el.querySelector('.pins');
      hint.textContent =
        message ||
        (solved
          ? c.lead.reveal
          : !indices.length
            ? 'Noch keine Spur gesichert.'
            : live
              ? 'Zwei passende Belege anklicken. Blaue Punkte markieren weitere Spuren.'
              : 'Noch kein Zusammenhang belegt.');
      for (const n of indices) {
        const paired = solved && (n === 4 || n === c.lead.pair);
        const card = button(
          '<small>' +
            pad(i + 1) +
            ' / ' +
            String.fromCharCode(65 + n) +
            '</small><b>' +
            c.cards[n] +
            '</b><span>' +
            spoken(c.notes[n]) +
            '</span>',
          () => {
            if (!live || solved) return;
            if (selected === n) {
              selected = null;
              draw();
              return;
            }
            if (selected === null) {
              selected = n;
              draw('Jetzt das passende Gegenstück wählen.');
              return;
            }
            const ok = game.compare(selected, n);
            selected = null;
            if (ok) {
              dossier();
              document.querySelector('.evidence').scrollIntoView({ block: 'nearest' });
            } else draw('Keine Verbindung. Ich brauchte eine zweite Quelle.');
          },
          'pin' + (selected === n ? ' chosen' : '') + (paired ? ' linked' : ''),
        );
        if (!live || solved) {
          card.tabIndex = -1;
          card.setAttribute('aria-disabled', 'true');
          card.onclick = null;
        } else card.setAttribute('aria-pressed', String(selected === n));
        cards.append(card);
      }
    }
    draw();
  }
  function archive() {
    const node = dialog('Ermittlungsarchiv', dossier, 'Gesicherte Belege / Alle Läufe');
    if (!library.evidence.length) node.innerHTML = '<p>In der Wohnung liegt die erste Spur.</p>';
    chapters.forEach((c, i) => {
      if (c.cards.some((_, n) => library.evidence.includes(i + '.' + n))) evidenceBoard(node, i, false);
    });
  }
  function arsenal() {
    const node = dialog('Manteltaschen', dossier, 'Ausrüstung / Waffe wählen');
    node.className = 'arsenal';
    for (const id of game.p.owned) {
      const w = guns[id],
        a = game.p.ammo[id];
      node.append(
        button(
          icon(id) +
            '<span>' +
            w.name +
            '</span><small>' +
            (w.melee ? 'Nahkampf' : a.join(' / ')) +
            (w.scope ? ' · ' + w.scope + '×' : '') +
            '</small>',
          () => {
            game.equip(id);
            resume();
          },
          game.p.gun === id ? 'current' : '',
        ),
      );
    }
  }
  function dossier() {
    const snap = readable(library.slots[0]) ? library.slots[0] : null;
    const i = game?.index ?? snap?.index ?? 0,
      c = chapters[i],
      state = game || snap?.state;
    const node = dialog('Fallakte', game ? resume : home, 'Beweisstück ' + pad(i + 1) + '  /  ' + c.title);
    let objective = game?.objective || c.goals[state?.phase || 0];
    if (!game && snap) {
      try {
        objective = new Game(snap.index, snap.difficulty, () => {}, {}, snap).objective;
      } catch {}
    }
    node.innerHTML =
      '<div class="record"><div class="file">' +
      (game
        ? sketch(game)
        : photo(i, 2) + '<div class="note">Tatort · ' + c.place + ' / ' + c.time + '</div>') +
      '</div><div><div class="kicker">Nächster Schritt</div><h3>' +
      objective +
      '</h3><p>' +
      (game?.linked
        ? c.lead.reveal
        : 'Weiss markiert das Ziel, Blau eine Spur und Gold ein Geheimnis. Die grüne Tür ist freigegeben.') +
      '</p><p>' +
      library.secrets.length +
      ' / 12 Fundstücke · ' +
      library.links.length +
      ' / 12 Verbindungen</p><div id="fileTools"></div></div></div>';
    const actions = [
      ['Ermittlungsarchiv', archive],
      ['Steuerung', () => help(dossier)],
    ];
    if (game) actions.unshift(['Weiter', resume, 'primary'], ['Waffen', arsenal]);
    tools($('fileTools'), actions);
    if (game) evidenceBoard(node, i, true);
    node.insertAdjacentHTML(
      'beforeend',
      stats(state?.stats) + (library.best ? '<p>Bestzeit · ' + duration(library.best) + '</p>' : ''),
    );
  }
  function save(slot = 0) {
    if (!game || game.p.hp <= 0) return;
    library.slots[slot] = game.snapshot();
    if (persist() && slot) toast('Spielstand ' + slot + ' gespeichert');
  }
  function load(slot) {
    const snap = library.slots[slot];
    if (!readable(snap)) return toast('Spielstand nicht lesbar');
    try {
      launch(new Game(snap.index, snap.difficulty, event, {}, snap));
    } catch {
      toast('Spielstand beschädigt · andere Plätze bleiben erhalten');
    }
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
        (readable(snap)
          ? chapters[snap.index].title + ' · ' + new Date(snap.date).toLocaleString('de-CH')
          : snap
            ? 'Nicht lesbar'
            : 'Frei') +
        '</small></span>';
      if (game && i)
        row.append(
          button('Speichern', () => {
            save(i);
            slots();
          }),
        );
      row.append(button('Laden', () => load(i), '', !readable(snap)));
      node.append(row);
    }
  }
  // MP_BINDINGS. Keyboard labels and actions share the same preference.
  const moves = { dive: 'Hecht', jump: 'Sprung', roll: 'Rolle', slow: 'Zeit' };
  function bindings() {
    const dive = opts.swapJump ? 'G' : 'Leertaste',
      jump = opts.swapJump ? 'Leertaste' : 'G';
    return { dive, jump, time: (mobile ? moves.slow : 'T') + (opts.holdTime ? ' halten' : ' an/aus') };
  }
  function help(ret = options) {
    const node = dialog('Steuerung', ret);
    node.innerHTML = `<div class="record"><div><h3>Bewegung</h3>
       <p>WASD bewegen · Umschalt sprinten · Alt gehen · C ducken · Q Schulter wechseln · V halten für den Blick zurück</p>
       <p>Maus zielen · Linksklick feuern · R nachladen · Mausrad oder Zahlen für Waffen</p>
       <p>E untersuchen · F Espresso (+54 in 2 s) · X Optik · B Waffen · Tab Fallakte · Esc Pause</p></div>
       <div><h3>Zeit und Deckung</h3><p>${bindings().time} · rechte Maustaste zusätzlich halten. Treffer laden die Uhr auf.</p>
       <p>${bindings().dive} + Richtung zum Hechten · ${bindings().jump} springen · Y/Z oder C und ${bindings().dive} rollen.</p>
       <p>Gelbe Kanten und gesicherte Flachpaletten im Hecht überqueren. Vom gelben Bodenstrich abspringen und Platz zum Rutschen lassen.</p>
       <p>Im Flug quer nachlenken. Beim Hecht nach rechts führt W tiefer in den Raum. Frei zielen, am Handy auf Feuer ziehen.</p>
       <p>Feuer hält dich am Boden. Zum Aufstehen erneut bewegen oder hechten. Die Uhr zeigt Schutz und Erholung der Rolle.</p></div></div>`;
  }
  function options() {
    const node = dialog('Optionen');
    for (const [key, name, min, max] of [
      ['volume', 'Lautstärke', 0, 1],
      ['look', 'Zielempfindlichkeit', 0.25, 2.5],
      // Both profiles already draw the full effect pool. Retain any explicit
      // resolution and accessibility settings, including those in older saves.
      ['ultra', 'Ultra · volle Effekte'],
      ['quality', 'Bildauflösung', 0.5, 1],
      ['music', 'Musik'],
      ['auto', 'Comic automatisch abspielen'],
      ['holdTime', 'Zeitlupe halten · T und Zeit'],
      ['swapJump', 'G und Leertaste tauschen'],
      ['cinema', 'Filmische Kamera beim letzten Gegner' + (reduce ? ' · reduzierte Bewegung aktiv' : '')],
    ]) {
      const label = document.createElement('label');
      label.className = 'setting';
      label.textContent = name;
      const el = document.createElement('input');
      el.type = max ? 'range' : 'checkbox';
      if (key === 'cinema' && reduce) el.disabled = true;
      if (max) {
        el.min = min;
        el.max = max;
        el.step = 0.05;
        el.value = opts[key];
      } else el.checked = opts[key];
      el.oninput = () => {
        opts[key] = max ? +el.value : el.checked;
        if (key === 'cinema' && game) game.cameraEnabled = opts.cinema && !reduce;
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
    const lines =
      i === 12
        ? ending
        : chapters[i].lines.slice(0, 3).concat((Pain.interludes[i] || []).map(([, line]) => line));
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
      row.classList.toggle('triptych', i !== 12 && start > 0);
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
      audio.stopMessage();
      view ??= new View($('world'));
      view.resize(opts.quality);
      g.cameraEnabled = opts.cinema && !reduce;
      g.reduce = reduce;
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
      if (g.index === 0)
        event(
          'hint',
          mobile ? 'Zum Kühlschrank · Hand' : 'WASD zum Kühlschrank · E untersuchen · Tab Fallakte',
        );
      if (g.index === 1)
        event(
          'hint',
          bindings().time + ' · ' + (mobile ? moves.dive : bindings().dive) + ' + Richtung zum Hechten',
        );
    }
    resume();
  }
  function event(type, value, d) {
    switch (type) {
      case 'whizz':
        audio.pass(value);
        break;
      case 'sound':
        audio.effect(value, d);
        break;
      case 'message':
        audio.message(value);
        // Keep the matching subtitle on top of ambient guard chatter.
        $('line').innerHTML = spoken(lineQueue.pop());
        lineUntil = now + ((Pain.messages[value]?.length || 64000) * 0.75) / 8000;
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
      case 'evidence':
        if (!library.evidence.includes(value)) library.evidence.push(value);
        persist();
        break;
      case 'link':
        if (!library.links.includes(value)) library.links.push(value);
        persist();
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
            blackout: 'relay',
            phone: 'bell',
            dream: 'mrr',
          }[value] || 'creak',
        );
        break;
      case 'checkpoint':
        save();
        if (now >= hintUntil || chapterMsg.startsWith('WASD'))
          event('hint', 'Kontrollpunkt · ' + game.objective);
        break;
      case 'dead': {
        const node = dialog('Montag gewinnt', home, chapters[game.index].title);
        node.innerHTML = stats(game.stats);
        tools(node, [
          ['Kontrollpunkt laden', () => load(0), 'primary'],
          [
            'Kapitel neu starten',
            () =>
              begin(game.index, game.difficulty, {
                stats: game.initialStats,
                timed: game.timed,
                challenge: game.challenge,
              }),
          ],
          ['Hauptmenü', home],
        ]);
        break;
      }
      case 'next':
        if (game.index < 11)
          begin(game.index + 1, game.difficulty, {
            stats: game.stats,
            timed: game.timed,
            challenge: game.challenge,
          });
        else {
          library.finished = true;
          const id = game.challenge || (game.timed ? 'time' : '');
          if (id && !library.cleared.includes(id)) library.cleared.push(id);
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
    'M9 38L17 37L55 20Q96 10 91 4Q85 -2 48 15L14 32L8 32Z',
    'M9 31L83 6L94 9L88 16L13 40Z',
    'M6 8H84L90 18L46 21L39 28H29L24 42H8L15 21H6Z',
    'M2 4H65L68 13H30L20 30H8L13 13H2ZM34 18H96V28H65L58 43H45L50 28H34Z',
    'M3 12H87V17H99V22H68V26H53A14 14 0 1 1 29 23L21 34H6Z',
    'M1 14H36V9H62V14H78V19H96V22H62L65 38H54L49 23H32L25 37H13L21 23H1Z',
    'M2 14L24 17L35 12H80V17H99V22H65L69 40H54L48 24H33L27 37H16L22 23L2 29Z',
    'M2 15H33V6H65V13H75V18H99V21H64V25H52V37H38V24H29L22 38H12L17 25L2 32Z',
    'M2 19H27L31 8H90V28H43L37 38H26L29 28L2 33Z',
    'M30 13L52 3L72 13V33L52 43L30 33ZM34 14L52 23L69 14L52 7Z',
    'M53 1Q79 19 65 36T34 34Q24 21 42 9L43 23Q54 15 53 1Z',
    'M2 14H33Q34 7 43 7L45 2H49L51 7Q59 8 60 14H96V21H38V23H96V30H35L25 41H12L19 29H2Z',
    'M7 7H74L88 14V19H46L38 23H30L24 39H10L17 19H7ZM59 3H73V7H59Z',
    'M5 14H32V3H55V14H85V29H29L21 42H9L15 28H5ZM89 11H98V32H89Z',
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
    $('med').textContent = g.challenge === 'dry' ? '×' : '✚ ' + p.med + (p.healing > 0 ? ' ↑' : '');
    $('scope').hidden = !p.focus || g.inspect;
    $('scope').classList.toggle('prism', w.id === 17);
    $('hud').classList.toggle('cinematic', !!g.footage);
    $('hud').classList.toggle('slow', g.clock !== 'normal');
    $('hud').classList.toggle('airborne', p.pose === 'fly');
    const active = g.timeSwitch ? 'Zeit an' : g.manual ? 'Halten' : p.energy <= 0 ? 'Leer' : '';
    const effect = g.clock === 'special' ? 'Effekt' : g.clock === 'dive' ? moves.dive : '';
    const roll = p.pose === 'roll' ? (p.safe > 0 ? 'Schutz' : 'Erholung') : '';
    $('watch').dataset.mode = [effect || roll, active].filter(Boolean).join(' · ');
    $('watch').classList.toggle('latched', g.timeSwitch);
    document.querySelector('[data-act=slow]').setAttribute('aria-pressed', String(g.timeSwitch));
    for (const el of document.querySelectorAll('[data-act=focus]')) el.hidden = !w.scope;
    $('watch').style.setProperty('--energy', p.energy + '%');
    $('belt').hidden = p.focus || !!g.footage;
    $('cross').hidden = g.inspect || !!g.footage || p.focus;
    $('red').style.opacity = reduce ? 0 : p.hurt * 2;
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
        (w.melee ? '∞' : p.reload ? '··' : a[0]) +
        '</strong>' +
        (w.melee ? '' : ' / ' + a[1]) +
        '</div>';
      const centre = p.owned.indexOf(p.gun);
      const belt =
        p.owned.length <= 7
          ? p.owned
          : Array.from({ length: 7 }, (_, i) => p.owned[(centre - 3 + i + p.owned.length) % p.owned.length]);
      $('belt').innerHTML = now < beltUntil ? belt.map((i) => icon(i, i === p.gun)).join('') : '';
    }
    $('chapter').innerHTML =
      now < titleUntil
        ? '<span>Akt ' + ['I', 'II', 'III'][g.index >> 2] + ' · ' + c.time + '</span><b>' + c.title + '</b>'
        : '';
    const hand = mobile ? 'Hand' : '[E]';
    if (near && (chapterMsg.startsWith('WASD') || near.kind === 'serviceBell')) hintUntil = 0;
    if (
      !g.index &&
      !g.phase &&
      !near &&
      !g.stats.jumps &&
      !g.stats.dives &&
      !g.stats.rolls &&
      g.elapsed > 4 &&
      g.elapsed < 8 &&
      p.x > 0.5 &&
      p.z > -4
    ) {
      chapterMsg =
        bindings().time + ' · ' + (mobile ? 'Sprung · Rolle' : bindings().jump + ' springen · Y/Z rollen');
      hintUntil = now + 0.1;
    }
    if (g.index === 1 && !g.progress.hurdleHint && p.x < -7 && p.z < -14 && p.z > -18) {
      g.progress.hurdleHint = true;
      event(
        'hint',
        (mobile ? 'Hecht' : bindings().dive) +
          ' am gelben Strich · ' +
          (mobile ? 'Sprung' : bindings().jump) +
          ' springen · links vorbei',
      );
    }
    const prone = p.pose === 'prone';
    $('hint').classList.toggle('ground', prone);
    $('hint').textContent =
      g.inspect ||
      (!prone && p.pose !== 'walk') ||
      g.footage ||
      (prone && (p.poseTime < 0.68 || p.cool || g.heldFire || p.reload || now < lineUntil))
        ? ''
        : g.progress.waiting
          ? g.objective
          : now < hintUntil
            ? chapterMsg
            : near && !g.arriving
              ? hand + '  ' + g.actionName(near)
              : prone
                ? (mobile ? 'Hecht' : bindings().dive) + ' · Aufstehen'
                : w.scope && !p.focus && now < beltUntil
                  ? mobile
                    ? 'Optik'
                    : 'X · Optik'
                  : '';
    const watch = g.progress.watch;
    $('status').textContent =
      g.inspect || g.footage
        ? ''
        : watch > 0 && !g.progress.observed
          ? 'Aufnahme · ' + Math.floor(50 * watch) + ' %'
          : now > titleUntil && !g.ending
            ? g.objective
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
      tap: tapFire,
      fire: held.fire || held.mouseFire || tapFire || keys.has('Enter'),
      slow: held.right || (opts.holdTime && (held.slow || keys.has('KeyT'))),
    };
  }
  function action(a) {
    const p = game.p,
      v = input();
    if (a === 'slow' && !opts.holdTime) game.toggleTime();
    if (a === 'dive' || a === 'roll') game.dive(v.side, v.forward, a === 'roll' || p.duck);
    if (a === 'jump') game.jump();
    if (a === 'swap') game.cycle(1);
    if (a === 'reload') game.reload();
    if (a === 'use') game.use();
    if (a === 'heal') game.heal();
    if (a === 'focus' && guns[p.gun].scope) p.focus = !p.focus;
    if (a === 'arsenal') arsenal();
    if (a === 'duck' && p.pose === 'walk') p.duck = !p.duck;
    if (a === 'shoulder') p.shoulder *= -1;
    if (a === 'case') dossier();
    if (a === 'pause') pause();
  }
  function look(x, y) {
    if (!game || mode !== 'play') return;
    const p = game.p,
      rate = (opts.look * (mobile ? 0.005 : 0.0024)) / (p.focus ? guns[p.gun].scope || 1 : 1);
    if (x || y) game.footage = null;
    p.yaw += x * rate;
    p.pitch = clamp(p.pitch - y * rate, -1.13, 0.95);
  }
  const keyMap = {
    get Space() {
      return opts.swapJump ? 'jump' : 'dive';
    },
    get KeyG() {
      return opts.swapJump ? 'dive' : 'jump';
    },
    KeyY: 'roll',
    KeyZ: 'roll',
    KeyT: 'slow',
    KeyR: 'reload',
    KeyE: 'use',
    KeyF: 'heal',
    KeyC: 'duck',
    KeyQ: 'shoulder',
    KeyX: 'focus',
    KeyB: 'arsenal',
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
    if (e.repeat || keys.has(k)) return;
    keys.add(k);
    if (k === 'KeyT' && held.slow) return;
    if (k === 'Enter') tapFire = true;
    if (keyMap[k]) action(keyMap[k]);
    else if (/^Digit/.test(k)) game.equip((Number(k.slice(-1)) + 9) % 10);
  });
  function releaseTime() {
    if (game && !input().slow) game.slowLock = false;
  }
  addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === 'KeyT') releaseTime();
  });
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
    if (e.button === 0) tapFire = held.mouseFire = true;
    if (e.button === 2) held.right = true;
  });
  addEventListener('mouseup', (e) => {
    if (e.sourceCapabilities?.firesTouchEvents) return;
    if (e.button === 0) held.mouseFire = false;
    if (e.button === 2) {
      held.right = false;
      releaseTime();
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
    ...moves,
    reload: 'Laden',
    swap: 'Waffe',
    use: 'Hand',
    heal: '✚',
    pause: 'Ⅱ',
    case: 'Akte',
    focus: 'Optik',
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
      t.x = e.clientX;
      t.y = e.clientY;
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
    e.preventDefault();
    const alreadyDown = held[a] || (a === 'slow' && keys.has('KeyT'));
    touch[e.pointerId] = { id: e.pointerId, el, a, x: e.clientX, y: e.clientY };
    el.setPointerCapture(e.pointerId);
    el.classList.add('down');
    held[a] = true;
    if (a === 'fire') tapFire = true;
    touchMove(e);
    if (!alreadyDown) action(a);
  });
  addEventListener('pointermove', touchMove);
  function release(e) {
    const t = touch[e.pointerId];
    if (!t) return;
    delete touch[e.pointerId];
    const other = Object.values(touch).find((o) => o.a === t.a);
    if (other) {
      if (t.a === 'pad') touchMove({ ...other, pointerId: other.id, clientX: other.x, clientY: other.y });
      return;
    }
    t.el.classList.remove('down');
    held[t.a] = false;
    if (t.a === 'slow') releaseTime();
    if (t.a === 'fire' && e.type !== 'pointerup' && !held.mouseFire && !keys.has('Enter')) {
      tapFire = false;
      game.shotBuffer = 0;
    }
    if (t.a === 'pad') {
      stick.x = stick.y = 0;
      $('pad').firstChild.style.transform = 'none';
    }
  }
  addEventListener('lostpointercapture', release);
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
      game.inspect = keys.has('KeyV') && !held.fire && !held.mouseFire && !keys.has('Enter');
      const aimDt = dt / (p.focus ? guns[p.gun].scope || 1 : 1);
      p.yaw += (+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * aimDt * 1.86;
      p.pitch = clamp(p.pitch + (+keys.has('ArrowUp') - +keys.has('ArrowDown')) * aimDt * 1.32, -1.13, 0.95);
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

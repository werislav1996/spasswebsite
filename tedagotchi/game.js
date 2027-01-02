(() => {
  'use strict';
  const M = window.PetModel;
  const $ = (id) => document.getElementById(id);
  const screen = $('lcd'),
    draw = new TedPixels(screen);
  // Suspending Web Audio freezes scheduled notes as well. Give this game's
  // instruments fresh inputs on pause/mute so old voices cannot resume.
  class PetAudio extends TedAudio {
    _mix(initial = false) {
      if (initial) this.outputs = { song: this.song, sfx: this.sfx };
      if (this.outputs) {
        for (const bus of ['song', 'sfx']) {
          const enabled = bus === 'song' ? this.music : this.effects;
          if (!initial && !this.paused && enabled) continue;
          if (!initial) this[bus].disconnect();
          this[bus] = this.ctx.createGain();
          this[bus].connect(this.outputs[bus]);
        }
      }
      super._mix(initial);
    }
  }
  const audio = new PetAudio('pet'),
    dialog = $('dialog');
  const glyphs = {
    back: 'M20 12H4m7 7-7-7 7-7',
    help: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 M9 9a3 3 0 1 1 5 2.2Q12 12 12 14M12 17h.01',
    full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    pause: 'M7 5h2v14H7zM15 5h2v14h-2z',
    settings: 'M4 7h3m4 0h9M4 17h9m4 0h3M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    undo: 'M8 4 3 9l5 5M4 9h11a5.5 5.5 0 0 1 0 11h-4',
    check: 'm3 12 6 6L21 5',
    next: 'm4 5 7 7-7 7m10-14 7 7-7 7',
    left: 'm16 4-8 8 8 8',
    right: 'm8 4 8 8-8 8',
    close: 'M5 5l14 14M19 5 5 19',
    fish: 'M3 12Q8 4 15 9l2 2 5-4v10l-5-4-2 2Q8 20 3 12ZM9 8l4-3 1 3M8 11.8h.01',
    love: 'M12 21 4 13C-2 5 7 0 12 7 17 0 26 5 20 13Z',
    food: 'M4 11h16l2 8H2ZM5 11q-1-4 3-4 3-6 7-1 5-1 4 5M5 15h14',
    joy: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 14q4 5 8 0M8 9h.01M16 9h.01',
    paw: 'M6 16c-3 5 2 6 6 4 4 2 9 1 6-4-3-6-9-6-12 0ZM2 11a1.6 2.4 0 1 0 3.2 0 1.6 2.4 0 1 0-3.2 0M7 6a1.8 2.8 0 1 0 3.6 0A1.8 2.8 0 1 0 7 6M13.4 6A1.8 2.8 0 1 0 17 6a1.8 2.8 0 1 0-3.6 0M18.8 11a1.6 2.4 0 1 0 3.2 0 1.6 2.4 0 1 0-3.2 0',
    clean: 'M10 5Q9 12 3 13q6 1 7 8 1-7 7-8-6-1-7-8ZM18 2v6M15 5h6M19 17v4M17 19h4',
    sleep: 'M20 15A9 9 0 0 1 8 3a9.5 9.5 0 1 0 12 12ZM14 4h6l-6 6h6',
    energy: 'M14 2 4 14h7l-1 8 10-13h-7Z',
    play: 'M8 6h8c4 0 5 5 6 11 0 4-4 3-6-1H8c-2 4-6 5-6 1C3 11 4 6 8 6ZM6 11h4M8 9v4M15 12h.01M18 10h.01',
    room: 'M3 10 12 3l9 7M5 9v11h14V9m-9 11v-6h4v6',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    album: 'M3 6h4l2-3h6l2 3h4v14H3ZM8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0M18 9h.1',
    lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    trophy: 'M7 4h10v5q0 6-5 6T7 9ZM7 6H3q0 6 5 6M17 6h4q0 6-5 6M12 15v5M8 20h8',
  };
  const icon = (name, weight = 2) =>
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    weight +
    '" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    glyphs[name] +
    '"/></svg>';
  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = icon(el.dataset.icon);
  });
  const esc = (txt) =>
    String(txt).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const portrait = (who) =>
    '<img class="avatar" alt="" src="../assets/cast/' + who.toLowerCase() + '.webp">';
  const clock = (t) => new Date(t).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
  const btn = (op, text, cls = '') =>
    '<button data-op="' + op + '" class="btn ' + cls + '">' + text + '</button>';
  const actionButtons = ['food', 'paw', 'clean', 'sleep'];
  const keyButtons = Array.from(document.querySelectorAll('[data-key]'));
  const careOps = ['care0', 'care1', 'care2', 'care3', 'health', 'games', 'shop', 'book', 'album'];
  const menuNames = [...M.care, 'Pflege', 'Spielen', 'Zimmer', 'WG-Buch', 'WG-Album'];
  $('meters').innerHTML = M.names
    .map(
      (label, i) =>
        '<div class="meter">' +
        icon(['food', 'joy', 'clean', 'energy'][i]) +
        label +
        '<b></b><span class="bar"><i></i></span></div>',
    )
    .join('');
  $('careButtons').innerHTML = M.care
    .map(
      (label, i) => '<button data-op="care' + i + '">' + icon(actionButtons[i], 1.8) + label + '</button>',
    )
    .join('');
  const meters = Array.from($('meters').children);
  let s,
    storage = true,
    hidden = document.hidden,
    popup = '',
    round = null,
    offered = 0,
    chosen = -1,
    countdown = 0;
  let pose = 'idle',
    animTime = 0,
    animLength = 0,
    tint = 1.5,
    last = performance.now(),
    rendered = 0;
  let nextHud = 0,
    saveAfter = 0,
    sounds = [],
    message = '',
    messageTime = 0,
    lastNote = '',
    memoryPage = null,
    memoryClock = 0,
    lastMemory = 0;
  // Only this visit to the living room remembers what Ted just did.
  let followUp = '',
    idleTime = 0,
    petSide = -1;
  function warn(txt) {
    $('warning').hidden = false;
    $('warning').textContent = txt;
  }
  function persist() {
    if (!storage) return;
    // Never move the clock past an unaccounted part of a nap.
    if (!s.sleep) s.saved = Math.max(s.saved, Date.now());
    try {
      localStorage.setItem(M.key, JSON.stringify(s));
    } catch {
      storage = false;
      warn('Speicher voll oder gesperrt. Ted lebt nur in dieser Sitzung weiter.');
    }
  }
  function load() {
    const now = Date.now();
    // Earlier versions remain read-only even after an explicit restart.
    for (const [key, version] of [[M.key, 3], [M.v2Key, 2], [M.legacyKey, 1]]) {
      let raw;
      try {
        raw = localStorage.getItem(key);
      } catch {
        storage = false;
        warn('Speicher gesperrt. Ted lebt nur in dieser Sitzung weiter.');
        break;
      }
      if (raw === null) continue;
      try {
        const restored = M.restore(raw, version);
        const night = restored.night;
        const elapsed = M.away(restored, now);
        s = restored;
        if (night && !s.sleep) say('Guten Morgen, Ted! Die WG hat schon Kaffee.', 6);
        else if (key !== M.key) say('Willkommen zurück! Teds Spielstand ist übernommen.', 6);
        else if (elapsed > 8 * 3600000) say('Lara hat nach Ted gesehen. Gut, dass du zurück bist!', 6);
        break;
      } catch {
        if (!storage) continue;
        try {
          let backup = key + '.backup.' + now;
          for (let n = 1; localStorage.getItem(backup) !== null; n++) backup = key + '.backup.' + now + '.' + n;
          localStorage.setItem(backup, raw);
          warn('Ein Spielstand ist beschädigt. Eine Sicherung wurde abgelegt.');
        } catch {
          storage = false;
          warn('Sicherung fehlgeschlagen. Spielstand bleibt unangetastet. Nur diese Sitzung zählt.');
        }
      }
    }
    if (!s) {
      s = M.fresh(now);
    }
    applySettings();
    persist();
  }
  function silence() {
    sounds = [];
    if (round) round.state.feedback = null;
    audio.pause(true);
  }
  function applySettings() {
    if (!s.effects) sounds = [];
    audio.setMusic(s.music);
    audio.setEffects(s.effects);
    document.body.classList.toggle('reduced', s.reduced);
  }
  function say(text, seconds = 3.8) {
    message = text;
    messageTime = seconds;
  }
  function animate(name, len = 1.65, queue = []) {
    followUp = '';
    idleTime = 0;
    rendered = 0;
    pose = name;
    animTime = 0;
    animLength = len;
    sounds = queue;
  }
  function idleScene(dt) {
    if (pose !== 'idle') return;
    if (s.nature < 0 || s.sleep || s.neglect || Math.min(...s.stats) <= 36 || M.begs(s)) {
      followUp = '';
      idleTime = 0;
      return;
    }
    idleTime += dt;
    const elapsed = idleTime - (followUp ? 0.45 : 5);
    if (elapsed < 0) return;
    if (elapsed < 2.5) {
      return { name: followUp || ['pounce', 'sniff', 'cuddle'][s.nature], p: elapsed / 2.5 };
    }
    followUp = '';
    idleTime = 0;
  }
  function actResult(result) {
    if (!result) return;
    const { action, bonus, daily } = result;
    const suffix = (bonus ? ' · ' + bonus : '') + (daily ? ' · Tagesziel +3!' : '');
    const entries = {
      eat: [
        'Mampf! Der Napf ist wieder leer.',
        'can',
        2.3,
        [
          [0.28, 'bowl'],
          [0.54, 'eat'],
          [1.27, 'eat'],
        ],
      ],
      pet: ['Schnurrr. Genau hinter den Ohren!', 'purr', 2.3],
      box: [
        'Erwischt! Der Karton gefällt ihm. +1 Fischmarke',
        'cardboard',
        2.6,
        [
          [0.5, 'rustle'],
          [0.95, 'purr'],
        ],
      ],
      clean: ['Alles sauber. Für den Moment.', 'wash', 1.8],
      sleep: ['Ted ist eingekuschelt.', 'sleep', 20],
      wake: ['Ausgeschlafen!', 'wake', 1.65],
      tired: ['Ted braucht Hilfe!', 'miaow', 2.5],
      happy: ['Das hat Ted gefallen!', 'bell', 1.4],
      refuse: [
        s.feed
          ? 'Schon um ' + clock(s.feed) + ' gefüttert. Er flunkert!'
          : 'Ted ist satt. Der Napf bleibt stehen.',
        'deny',
        1.5,
        [[0.35, 'bowl']],
      ],
    };
    if (action === 'beg') {
      audio.play('bluff');
      messageTime = 0;
      animate('ask', 1.8, [[0.4, 'miaow']]);
      persist();
      hud();
      return;
    }
    if (action === 'visit') {
      audio.play('bell');
      persist();
      return;
    }
    if (action === 'busy') {
      audio.play('sleep');
      return;
    }
    const [text, sound, duration, queue] = entries[action];
    const feedback = result.text || (result.value !== undefined ? M.names[result.value] + ' +12 · 1 Fischmarke' : text);
    say((result.recovered ? result.recovered + ' ' : '') + feedback + suffix, result.recovered ? 6 : 4);
    animate(action, duration, queue);
    if (action === 'eat' && s.nature === 1) followUp = 'groom';
    if (action === 'pet' && s.nature === 2) followUp = 'cuddle';
    audio.play(sound);
    if (bonus && !bonus.startsWith('+')) sounds.push([1.1, 'level']);
    persist();
  }
  function suggested() {
    if (s.treated) return s.rested ? 'Zur Genesung alle Werte auf 20 bringen.' : 'Medizin wirkt. Lass Ted mindestens 10 Sekunden schlafen.';
    if (s.neglect >= 120) return 'Ted ist krank. Tippe auf Pflege für kostenlose Medizin.';
    if (s.neglect) return 'Ted zittert! Hebe einen niedrigen Wert auf 20.';
    const least = Math.min(...s.stats),
      i = s.stats.indexOf(least);
    if (least <= 36)
      return [
        'Der Napf ist leer. Füttere Ted!',
        'Ted braucht ein paar Streicheleinheiten.',
        'Ganz schön staubig hier. Zeit zum Putzen!',
        'Jetzt wäre ein Nickerchen perfekt.',
      ][i];
    if (s.nature === 0 && s.untilVisit <= 20)
      return '<button data-op="games">' + icon('play') + '«Versteck mich! Spielen wir Kartonkönig?»</button>';
    if (s.nature === 2 && s.stats[1] < 70)
      return '<button data-op="care1">' + icon('love') + '«Hast du einen Platz auf dem Schoss?»</button>';
    if (s.litter) return 'Ted scharrt. Unter «Pflege» kannst du das Katzenklo leeren.';
    if (s.nature === 1) return '«War das eine Dose, die da aufgegangen ist?»';
    if (s.stats[0] >= 80) return 'Ted ist satt. Wer ihn gefüttert hat, steht im WG-Buch.';
    if (!s.playedRounds) return 'Spiel mit der WG und verdiene Fischmarken!';
    if (s.task.count < M.targets[s.task.type]) return 'Heute: ' + M.goals[s.task.type] + '.';
    return 'Schnurrt. Tut so, als wäre es der Kühlschrank.';
  }
  function hud() {
    const age = M.age(s);
    $('stage').textContent = age.name;
    document.querySelector('.profile strong').textContent = M.traits[s.nature] || 'Ted';
    document.querySelector('.profile').classList.toggle('named', s.nature !== -1);
    $('condition').textContent = M.health(s) + (s.neglect && !s.treated ? ' !' : '');
    $('training').textContent = 'Erziehung ' + s.discipline;
    $('health').classList.toggle('aid', !!s.neglect);
    const progress = s.bind + '/' + age.goal;
    if ($('bond').dataset.value !== progress) {
      $('bond').innerHTML = icon('love') + progress;
      $('bond').dataset.value = progress;
      $('bond').setAttribute('aria-label', 'Bindung ' + s.bind + ' von ' + age.goal);
    }
    if ($('fish').dataset.value !== String(s.fish)) {
      $('fish').innerHTML = icon('fish') + s.fish;
      $('fish').dataset.value = s.fish;
      $('fish').setAttribute('aria-label', s.fish + ' Fischmarken. Zimmer einrichten');
    }
    meters.forEach((el, i) => {
      const v = Math.ceil(s.stats[i]);
      if (el.dataset.value !== String(v)) {
        el.dataset.value = v;
        el.querySelector('b').textContent = v;
        el.querySelector('i').style.width = v + '%';
        el.classList.toggle('low', v <= 36);
      }
    });
    const unlocked = M.unlocked(s),
      newPic = unlocked.some((i) => !s.seen.includes(i));
    const count = unlocked.length + ' / ' + M.memories.length;
    if ($('album').dataset.count !== count) {
      $('album').innerHTML = icon('album') + '<span>Album</span>';
      $('album').dataset.count = count;
    }
    $('album').classList.toggle('unread', newPic);
    $('album').setAttribute('aria-label', 'WG-Album ' + count + (newPic ? ' · Neuer Eintrag' : ''));
    const v = M.visit(s, Date.now());
    const note = s.sleep
      ? s.night ? 'Licht aus. Ted schläft bis 07 Uhr.' : 'Pssst … Ted schläft noch ' + Math.ceil(s.sleep) + ' s.'
      : M.begs(s)
        ? '<button data-op="beg">' +
          icon('fish') +
          '<span>«Ich hatte noch nichts!»<br><small>Stimmt das, Ted?</small></span>' +
          icon('right') +
          '</button>'
        : messageTime > 0
          ? message
          : v
            ? '<button data-op="visit">' +
              portrait(v[0]) +
              '<span>' +
              v[0] +
              ' · ' + v[2] + '</span>' +
              icon('right') +
              '</button>'
            : suggested();
    if (note !== lastNote) {
      $('note').innerHTML = note;
      lastNote = note;
    }
    $('careButtons')
      .querySelectorAll('button')
      .forEach((b, i) => {
        b.disabled = s.sleep > 0 && i !== 3;
        if (i === 3 && b.dataset.sleep !== String(!!s.sleep)) {
          b.dataset.sleep = !!s.sleep;
          b.innerHTML = icon('sleep', 1.8) + (s.sleep ? 'Wecken' : 'Schlafen');
        }
      });
    document.querySelector('.menu [data-op=games]').disabled = !!s.sleep;
  }
  function select(i) {
    chosen = i;
    $('lcdChoice').hidden = i === -1;
    const label = menuNames[i];
    if (i !== -1) $('lcdChoice').textContent = i === 3 && s.sleep ? 'Wecken' : label;
    document.querySelectorAll('#careView button').forEach((b) => b.classList.remove('selected'));
    if (i !== -1)
      document.querySelector('#careView [data-op="' + careOps[i] + '"]').classList.add('selected');
  }
  function keyLabels() {
    const labels = round
      ? round.state.mode === 1
        ? ['Ablenken', 'Ablenken', 'Ablenken']
        : round.state.mode === 2
          ? ['Fisch', 'Burger', 'Socke']
          : ['Links', 'Mitte', 'Rechts']
      : ['Zurück', 'Bestätigen', 'Weiter'];
    const icons = round
      ? round.state.mode === 1
        ? ['check', 'check', 'check']
        : ['left', 'check', 'right']
      : ['undo', 'check', 'next'];
    keyButtons.forEach((b, i) => {
      b.setAttribute('aria-label', labels[i]);
      b.title = labels[i];
      b.innerHTML = icon(icons[i], 3.6);
    });
    if (round)
      $('miniKeys').innerHTML =
        round.state.mode === 1
          ? '<button data-lane="1" style="grid-column:1/-1">Ted ablenken</button>'
          : labels.map((t, i) => '<button data-lane="' + i + '">' + t + '</button>').join('');
  }
  function show(kind, title, content) {
    select(-1);
    popup = kind;
    dialog.innerHTML =
      '<div class="between"><h2 id="heading">' +
      title +
      '</h2><button class="close" data-op="close" aria-label="Schliessen">' +
      icon('close') +
      '</button></div><div class="dialogBody">' +
      content +
      '</div>';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    const target =
      dialog.querySelector('.primary:not(:disabled)') ||
      dialog.querySelector('.dialogBody button:not(:disabled)') ||
      dialog.querySelector('.close');
    target.focus({ preventScroll: true });
    if (kind === 'pause') {
      silence();
      persist();
    }
  }
  function close() {
    if (popup === 'pause') {
      audio.pause(hidden);
      if (round) countdown = Math.max(1.5, countdown);
    }
    popup = '';
    memoryPage = null;
    dialog.close();
    if (s.sleep) resumeHome(true);
    last = performance.now();
    hud();
  }
  function games() {
    show(
      'games',
      'Spielen',
      '<p>Drei Mitbewohner, fünf Spiele. Jede Runde dauert 25 Sekunden.</p><div class="stack">' +
        M.games
          .map(
            (g, i) =>
              '<button data-op="intro' +
              i +
              '">' +
              portrait(g.who) +
              '<span>' +
              g.name +
              '<br><small>' +
              g.who +
              ' · Rekord ' +
              s.high[i] +
              '</small></span>' +
              icon('right') +
              '</button>',
          )
          .join('') +
        '</div><p class="muted">Ab einem Treffer erhält Ted +20 Laune, +1 Bindung und bis zu 3 Fischmarken. Energie −8.</p>',
    );
  }
  function intro(i) {
    const g = M.games[i];
    show(
      'intro',
      g.name,
      '<div class="intro">' +
        portrait(g.who) +
        '<div><h3>' +
        g.who +
        '</h3><span class="tag">25 Sekunden</span></div></div><p>' +
        g.help +
        '</p><p class="muted">Für 3 Fischmarken brauchst du ' +
        g.target +
        (i === 4 ? ' Herzen.' : ' Treffer.') +
        ' Auch die Tasten ←, ↓ und → oder 1, 2 und 3 funktionieren.</p><div class="row">' +
        btn('games', 'Zurück') +
        btn('start' + i, 'Los geht’s', 'primary') +
        '</div>',
    );
  }
  function start(i) {
    close();
    select(-1);
    animate('idle', 0);
    round = M.createRound(i);
    round.state.collar = s.collar;
    round.state.reduced = s.reduced;
    countdown = 2.6;
    $('miniView').hidden = false;
    $('careView').hidden = true;
    $('hud').hidden = false;
    const m = M.games[i];
    $('miniView').innerHTML =
      '<div class="intro">' +
      portrait(m.who) +
      '<div><h2>' +
      m.name +
      '</h2><small>' +
      m.who +
      ' · Rekord ' +
      s.high[i] +
      '</small></div></div><p>' +
      m.help +
      '</p><div id="miniKeys" class="choices"></div>' +
      btn('pause', icon('pause') + 'Pause', 'fill');
    screen.setAttribute('aria-label', m.goal + '. ' + m.help);
    keyLabels();
    audio.play('play');
    last = performance.now();
    $('device').scrollIntoView({ block: 'nearest' });
    screen.focus({ preventScroll: true });
    updateRound(0);
  }
  function finishRound() {
    round = null;
    countdown = 0;
    keyLabels();
    for (const b of keyButtons) b.removeAttribute('aria-disabled');
    $('miniView').hidden = true;
    $('careView').hidden = false;
    $('hud').hidden = true;
    $('countdown').hidden = true;
    screen.setAttribute('aria-label', 'Teds Wohnzimmer. Ted antippen zum Kraulen, Napf zum Füttern.');
    hud();
    draw.home(s, tint, 'idle', 0);
  }
  function updateRound(dt) {
    const r = round.state;
    if (countdown > 0) {
      const old = Math.ceil(countdown);
      countdown = Math.max(0, countdown - dt);
      $('countdown').textContent = Math.ceil(countdown);
      $('countdown').hidden = !countdown;
      if (old !== Math.ceil(countdown)) audio.play(countdown ? 'click' : 'confirm');
    } else round.tick(dt);
    if (r.mode === 2) {
      const locked = String(r.waiting || countdown > 0);
      if (keyButtons[0].getAttribute('aria-disabled') !== locked) {
        for (const b of [...keyButtons, ...$('miniKeys').children]) b.setAttribute('aria-disabled', locked);
      }
    }
    if (r.feedback) {
      audio.play(r.feedback === 'return' ? 'tile' : r.feedback);
      if (r.feedback === 'sun' && r.score % 4 === 0) audio.play('purr');
      r.feedback = null;
    }
    $('clock').textContent = Math.ceil(25 - r.time) + ' s';
    $('score').textContent = r.score + (r.mode === 4 ? ' Herzen' : r.mode === 3 ? ' / 5' : ' Treffer');
    draw.game(r);
    if (r.time >= 25) {
      const result = round.finish(s, Date.now());
      persist();
      finishRound();
      const score = r.score;
      audio.play(result.record ? 'level' : score ? 'win' : 'deny');
      if (score) animate('happy', 1.55);
      if (r.mode === 3 && s.nature === 0) followUp = 'peek';
      if (r.mode === 4 && score && s.nature === 2) followUp = 'stretch';
      show(
        'result',
        result.record ? 'Neuer Rekord!' : score ? 'Geschafft!' : 'Knapp daneben',
        '<div class="intro">' +
          portrait(M.games[r.mode].who) +
          '<div><h3>' +
          M.games[r.mode].name +
          '</h3><p>' +
          score +
          (r.mode === 4 ? ' Herzen · Rekord ' : ' Treffer · Rekord ') +
          s.high[r.mode] +
          '</p></div></div>' +
          (score
            ? '<p>' +
              result.fish +
              ' Fischmarken · +1 Bindung<br>Laune +20 · Energie −8</p>' +
              (result.bonus ? '<p>' + result.bonus + '</p>' : '') +
              (result.daily ? '<p>Tagesauftrag geschafft! +3 Fischmarken.</p>' : '') +
              (result.weekly ? '<p>Wochenauftrag geschafft! +5 Fischmarken.</p>' : '') +
              (M.unlocked(s).some((i) => !s.seen.includes(i))
                ? btn('album', icon('album') + ' Neues im WG-Album', 'fill') + '<hr>'
                : '')
            : '<p>Noch eine Runde? Ein Treffer genügt für die erste Fischmarke.</p>') +
          '<div class="row">' +
          btn('close', 'Zu Ted') +
          btn('start' + r.mode, 'Noch mal', 'primary') +
          '</div>',
      );
    }
  }
  function shop() {
    show(
      'shop',
      'Zimmer',
      '<div class="between"><span class="tag">' +
        s.fish +
        ' Fischmarken</span><small>' +
        s.owned.length +
        ' / 12 gesammelt</small></div>' +
        '<p class="muted">Neue Deko kaufst du mit Fischmarken. Tippe ein eigenes Stück an, um es einzusetzen oder wegzuräumen.</p>' +
        M.slots
          .map(
            (name, slot) =>
              '<h4>' +
              name +
              '</h4><div class="shop">' +
              M.items
                .slice(slot * 3, slot * 3 + 3)
                .map(([label, price], off) => {
                  const i = slot * 3 + off,
                    owned = s.owned.includes(i),
                    active = s.wear[slot] === i;
                  return (
                    '<button data-op="item' +
                    i +
                    '" class="' +
                    (active ? 'active' : '') +
                    '" ' +
                    (!owned && s.fish < price ? 'disabled' : '') +
                    '>' +
                    label +
                    '<small>' +
                    (active ? '✓ Im Zimmer' : owned ? 'Einsetzen' : price + ' Marken') +
                    '</small></button>'
                  );
                })
                .join('') +
              '</div>',
          )
          .join('') +
        '<hr>' +
        btn('close', 'Zimmer ansehen', 'primary fill'),
    );
  }
  function mealLine(m) {
    return (
      '<li><time>' +
      new Date(m.time).toLocaleDateString('de-CH') +
      ' · ' +
      clock(m.time) +
      '</time><strong>' +
      esc(m.who) +
      '</strong></li>'
    );
  }
  function foodCheck() {
    if (!M.begs(s)) return;
    audio.play('miaow');
    show(
      'beg',
      'Noch eine Portion?',
      '<div class="intro">' +
        portrait('Ted') +
        '<p>«Mich hat heute überhaupt niemand gefüttert. Wirklich niemand.»</p></div>' +
        '<div class="stack">' +
        btn('book', icon('book') + 'Fütterungsbuch prüfen', 'primary') +
        btn('extra', 'Bewusst nachgeben · Erziehung −10') +
        btn('decline', 'Nachschlag ablehnen') +
        '</div>',
    );
  }
  function health() {
    const atNight = M.nightSeconds(Date.now()) > 20;
    const needs = s.stats.flatMap((v, i) => v < 20 ? [M.names[i]] : []);
    const advice = s.treated
      ? 'Medizin bekommen. ' + (s.rested ? 'Ausgeruht. ' : 'Noch mindestens 10 Sekunden am Stück schlafen. ') +
        (needs.length ? 'Auf mindestens 20 bringen · ' + needs.join(', ') + '.' : 'Alle Werte sind hoch genug.')
      : s.neglect === 120
        ? 'Ted zittert und hat Fieber. Der Tierarzt gibt ihm gratis Medizin. Danach helfen Ruhe und Pflege.'
        : s.neglect
          ? 'Ted zittert! Schon ' + Math.floor(s.neglect) + ' von 120 Sekunden mit mehreren Werten unter 20. Versorge ihn gleich.'
          : 'Ted ist gesund. Nach zwei aktiven Minuten mit mindestens zwei Werten unter 20 wird er krank.';
    show('health', 'Pflege · ' + M.health(s),
      '<p>' + advice + '</p><div class="stack">' +
      (s.sleep ? btn('wake', 'Jetzt wecken', 'primary') :
        (s.neglect === 120 && !s.treated ? btn('vet', 'Zum Tierarzt · Gratis Medizin', 'primary') : '') +
        (s.litter ? btn('litter', 'Katzenklo leeren · Sauberkeit +30') : '') +
        (s.stats[2] <= 65 ? btn('brush', 'Fell bürsten · Sauberkeit +20, Laune +8') : '') +
        btn('nap', 'Nickerchen · 20 Sekunden') +
        (atNight ? btn('night', 'Licht aus · Bis 07 Uhr schlafen') : '')) +
      '</div><p class="muted">' +
      (s.litter ? 'Die Streu ist schmutzig. ' : 'Das Katzenklo ist sauber. ') +
      (s.stats[2] <= 65 ? 'Das Fell braucht eine Bürste. ' : 'Fellpflege ist ab 65 Sauberkeit oder weniger möglich. ') +
      'Nachtschlaf ab 20 Uhr. Alle Pflegeaktionen sind kostenlos.</p>' +
      '<hr><h3>Erziehung · ' + M.manners(s) + ' (' + s.discipline + '/100)</h3>' +
      '<p>Unter 40 bettelt Ted früher. Ab 65 gibt er schneller auf. Prüfe vor dem Ermahnen das Fütterungsbuch.</p>' +
      btn('book', 'WG-Buch öffnen', 'fill'));
  }
  function book(full = false) {
    const a = M.age(s),
      w = s.week;
    M.checkBook(s);
    persist();
    const pending = M.begs(s);
    show(
      'book',
      'WG-Buch',
      (full ? '<img src="../assets/cast/ted.webp" class="original" alt="Teds Originalporträt">' : '') +
        '<div class="row"><h3>Ted · ' +
        a.name +
        '</h3><span class="tag">' +
        s.bind +
        ' / ' +
        a.goal +
        ' Bindung</span></div>' +
        (a.step === 2 ? '<p>' + M.gifts[s.form] + '</p>' :
          '<p>Bei 18 Bindung bestimmt die häufigste Pflegeart die bleibende Form. Spiel, Futter und Trost führen zu Wirbelwind, Chefkoch oder Kuschelkönig. Bei Gleichstand wird Ted Chefkater.</p><p>Ausblick · <strong>' +
          M.forms[M.growthForm(s)] + '</strong> · ' + M.gifts[M.growthForm(s)] + '</p>') +
        '<h4>Fütterungsbuch</h4>' +
        (s.meals.length
          ? '<ul class="journal meals">' + s.meals.map(mealLine).join('') + '</ul>'
          : '<p>Bisher hat niemand Ted gefüttert.</p>') +
        (pending
          ? '<p>Erwischt! Ted hat schon gefressen.</p><div class="stack">' +
            btn('distract', 'Mit Karton ablenken · Erziehung +5', 'primary') +
            btn('scold', 'Ermahnen · Erziehung +10') +
            btn('extra', 'Bewusst nachgeben · Erziehung −10') +
            btn('decline', 'Nachschlag ablehnen') +
            '</div>'
          : !s.sleep && s.stats[0] <= 35 && !s.scolded
            ? '<p>Ted hat wirklich Hunger!</p><div class="stack">' +
              btn('feed', 'Jetzt füttern', 'primary') + btn('scold', 'Trotzdem ermahnen · Erziehung −10') + '</div>'
            : '') +
        '<hr><h3>' + (M.traits[s.nature] || 'Teds Persönlichkeit') + '</h3>' +
        '<p>' + ['Chaos · Runden mit Treffer', 'Gourmet · Hunger gestillt', 'Schmuse · Laune aufgebessert']
          .map((label, i) => label + ' <strong>' + s.habits[i] + '</strong>').join('<br>') + '</p>' +
        '<p class="muted">Ab drei Erlebnissen prägt die häufigste Art Ted. Bei Gleichstand bleibt er wie er ist. Füttern und Kraulen zählen je einmal von höchstens 35 auf mindestens 45.</p>' +
        '<p>' + (['Chaos-Ted bringt öfter Spielideen und die WG vorbei.', 'Gourmet-Ted bewertet jedes Menü. Sättigung +45.', 'Schmuse-Ted sucht Nähe. Kraulen gibt +18 Laune.'][s.nature] || 'Welche Seite von Ted entdeckst du zuerst?') + '</p>' +
        btn('health', 'Pflege · ' + M.health(s) + ' · ' + M.manners(s) + ' (' + s.discipline + ')', 'fill') +
        '<hr><div class="row"><strong>' +
        a.medals +
        ' Napforden</strong><strong>' +
        s.playedRounds +
        ' Spielrunden</strong></div>' +
        '<p class="muted">Mit 6 Bindung wird Ted zum Halbstarken, mit 18 zum Chefkater. Danach gibt es alle 12 Punkte einen Napforden.</p>' +
        btn('album', icon('album') + ' WG-Album · ' + M.unlocked(s).length + ' / ' + M.memories.length, 'fill') +
        '<hr><h3>Tagesauftrag · +3 Fischmarken</h3><p>' +
        M.goals[s.task.type] +
        ' · ' +
        s.task.count +
        '/' +
        M.targets[s.task.type] +
        (s.task.count === M.targets[s.task.type] ? ' ✓' : '') +
        '</p>' +
        '<h3>Wochenauftrag · +5 Fischmarken</h3><p>' +
        M.weeks[w.type][0] +
        ' ' +
        w.count +
        '/' +
        M.weeks[w.type][1] +
        (w.count === M.weeks[w.type][1] ? ' ✓' : '') +
        '<br><small>Jeden Montag wartet ein neuer Auftrag.</small></p>' +
        '<h3>Neues aus der WG</h3><ul class="journal">' +
        s.log.map((x) => '<li><time>' + clock(x.time) + '</time>' + esc(x.text) + '</li>').join('') +
        '</ul>',
    );
  }
  function album() {
    const got = M.unlocked(s);
    memoryPage = null;
    audio.play('album');
    show(
      'album',
      'WG-Album',
      '<div class="row"><span class="tag">' +
        got.length +
        ' / ' + M.memories.length + ' Erinnerungen</span><small>Antippen zum Öffnen</small></div>' +
        '<div class="prints">' +
        M.memories
          .map(
            ([title, goal], i) =>
              '<button data-op="picture' +
              i +
              '" class="print ' +
              (got.includes(i) ? (s.seen.includes(i) ? '' : 'unread') : 'locked') +
              '">' +
              (got.includes(i)
                ? '<canvas id="print' + i + '" aria-hidden="true"></canvas>'
                : '<span class="blank">' + icon('lock') + '</span>') +
              '<span>' +
              title +
              '</span></button>',
          )
          .join('') +
        '</div>' +
        btn('book', icon('book') + 'Aufträge & WG-Buch', 'fill'),
    );
    for (const i of got) new TedPixels($('print' + i)).memory(i, 1.6);
  }
  function viewMemory(i) {
    const [title, hint, line] = M.memories[i],
      canView = M.unlocked(s).includes(i);
    if (!canView) {
      show(
        'hint',
        title,
        '<div class="tag">Noch gesperrt</div><p>' +
          hint +
          '</p>' +
          btn('album', 'Zum Album', 'primary fill'),
      );
      return;
    }
    audio.play('album');
    if (!s.seen.includes(i)) {
      s.seen.push(i);
      persist();
      hud();
    }
    show(
      'memory',
      title,
      '<div class="polaroid"><canvas id="scene" aria-label="' +
        title +
        '"></canvas><p>' +
        line +
        '</p></div>' +
        '<div class="row">' +
        btn('album', icon('album') + ' Album') +
        btn('nextPhoto' + i, 'Weiter ' + icon('right'), 'primary') +
        '</div>',
    );
    memoryPage = { index: i, art: new TedPixels($('scene')) };
    memoryClock = 1.6;
    memoryPage.art.memory(i, memoryClock);
  }
  function settings() {
    show(
      'settings',
      'Einstellungen',
      '<div class="options">' +
        [
          ['music', 'Musik'],
          ['effects', 'Geräusche'],
          ['reduced', 'Weniger Bewegung'],
          ['collar', 'Halsband und Kopfschmuck'],
        ]
          .map(
            ([id, title]) =>
              '<label class="option">' +
              title +
              '<input type="checkbox" data-pref="' +
              id +
              '" ' +
              (s[id] ? 'checked' : '') +
              '></label>',
          )
          .join('') +
        '</div>' +
        '<p class="muted">Dein Spielstand bleibt in diesem Browser auf diesem Gerät. Beim Löschen der Browserdaten geht er verloren.</p>' +
        '<div class="row">' +
        btn('reset', 'Spiel zurücksetzen', 'warn') +
        btn('close', 'Fertig', 'primary') +
        '</div>',
    );
  }
  function help() {
    show(
      'help',
      'So geht’s',
      '<h3>Ted bleibt für immer</h3><p>Füttere, kraule und pflege ihn. Ein Nickerchen dauert 20 Sekunden. Wenn du früh weckst, gibt es nur für die geschlafene Zeit Energie.</p>' +
        '<p>Unter «Pflege» kannst du ab 20 Uhr das Licht ausmachen. Ted schläft bis 07 Uhr, auch im Hintergrund. Ein Nickerchen bringt 40 Energie, eine ganze Nacht 80.</p>' +
        '<p>Nach dem Essen braucht das Katzenklo frische Streu. Ab 65 Sauberkeit oder weniger hilft die Bürste. Liegen zwei Werte zwei aktive Minuten unter 20, wird Ted krank. Lass ihn gratis behandeln, bring alles auf mindestens 20 und lass ihn mindestens 10 Sekunden schlafen.</p>' +
        '<p>Hilf einem roten Wert von höchstens 35 auf mindestens 45 oder erziele in einer Spielrunde einen Treffer. So wächst eure Bindung.</p>' +
        '<h3>Drei Knöpfe</h3><p>Links geht es zurück, rechts weiter. Mit der Mitte bestätigst du. Auch ←, → und Enter funktionieren. Ohne Auswahl nimmst du mit dem Haken das dringendste Bedürfnis.</p>' +
        '<p>Tippe direkt auf Ted zum Kraulen oder auf den Napf zum Füttern. Über das WG-Buch siehst du, wann Ted zuletzt gefressen hat. Er flunkert gern.</p>' +
        '<h3>Der Futterbluff</h3><p>Nach dem Essen verlangt Ted manchmal Nachschlag. Tippe auf die Nachricht, prüfe, wer ihn gefüttert hat, und lenke ihn mit dem Karton ab. Mit dem Glöckchen lockst du ihn gleich nach dem Essen.</p>' +
        '<p>Du kannst ihn auch ermahnen. Unfaire Vorwürfe und Nachgeben verschlechtern die Erziehung. Gut erzogen gibt er schneller auf.</p>' +
        '<p>Chaos, Gourmet oder Schmuse? Im WG-Buch siehst du, wie eure Erlebnisse Ted prägen. Schau auf seine Ohren und Pfoten, wenn er nach dem Spielen oder Fressen zur Ruhe kommt.</p>' +
        '<p>Im WG-Buch stehen auch Tages- und Wochenauftrag. Im WG-Album findest du Tipps für alle elf Erinnerungen.</p>' +
        '<h3>Endlos und entspannt</h3><p>Drück P für Pause. Bei Abwesenheit sinken die Werte langsamer. Nach acht Stunden übernimmt die WG. Du kannst Ted jederzeit wieder aufpäppeln.</p>' +
        btn('close', 'Zu Ted', 'primary fill'),
    );
  }
  function operation(op) {
    const i = Number(op.match(/\d+$/)?.[0] || 0);
    if (!op) return;
    if (op === 'fullscreen') {
      const fn = document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen();
      fn?.catch(() => {
        say('Vollbild ist hier nicht verfügbar.');
        hud();
      });
      return;
    }
    if (op === 'close') {
      close();
      return;
    }
    if (op === 'pause') {
      show(
        'pause',
        'Pause',
        '<p>' +
          (round
            ? 'Die Uhr steht still. Beim Weiterspielen hast du kurz Zeit zum Orientieren.'
            : 'Ted wartet auf dich. Während der Pause sinken seine Werte nicht.') +
          '</p>' +
          '<div class="stack">' +
          btn('close', 'Weiterspielen', 'primary fill') +
          (round ? btn('abort', 'Runde abbrechen') : '') +
          '</div>',
      );
      return;
    }
    if (op === 'abort') {
      close();
      finishRound();
      return;
    }
    if (round) return;
    select(-1);
    if (op === 'health') health();
    else if (['vet', 'litter', 'brush', 'night', 'nap', 'wake', 'feed'].includes(op)) {
      close();
      if (op === 'wake' && !s.sleep) return;
      if (op === 'nap' || op === 'wake') return operation('care3');
      if (op === 'feed') return operation('care0');
      const result = M.special(s, op, Date.now());
      if (result) actResult(result);
      else if (op === 'night') say('Die Sonne geht auf. Zeit für ein Nickerchen?');
    } else if (op.startsWith('care')) {
      if (s.sleep && i === 3) {
        actResult(M.interruptSleep(s, Date.now()));
      } else if (i === 0 && M.begs(s)) foodCheck();
      else actResult(M.act(s, i, Date.now()));
    } else if (op === 'bell') {
      audio.play('bell');
      if (M.askAgain(s)) actResult({ action: 'beg' });
      else if (!s.sleep) {
        animate('ask', 1.1, [[0.18, 'miaow']]);
        say('Du hast geklingelt. Wo bleibt das Essen?');
      }
    } else if (op === 'games' && !s.sleep) games();
    else if (op.startsWith('intro')) intro(i);
    else if (op.startsWith('start')) start(i);
    else if (op === 'shop') {
      audio.play('flip');
      shop();
    } else if (op.startsWith('item')) {
      const scroll = dialog.scrollTop;
      if (M.equip(s, i, Date.now())) {
        persist();
        audio.play('bell');
        shop();
        dialog.querySelector('[data-op="' + op + '"]')?.focus({ preventScroll: true });
        dialog.scrollTop = scroll;
        draw.home(s, tint, 'idle', 0);
      }
    } else if (op === 'album') album();
    else if (op.startsWith('picture')) viewMemory(i);
    else if (op.startsWith('nextPhoto')) {
      const got = M.unlocked(s);
      if (got.length === 1) album();
      else viewMemory(got[(got.indexOf(i) + 1) % got.length]);
    } else if (op === 'beg') foodCheck();
    else if (op === 'distract') {
      close();
      actResult(M.distract(s, Date.now()));
    } else if (op === 'extra' || op === 'scold') {
      close();
      actResult(M.respond(s, op === 'extra' ? 'give' : 'scold', Date.now()));
    } else if (op === 'decline') {
      close();
      actResult(M.act(s, 0, Date.now()));
    } else if (op === 'profile' || op === 'book') {
      audio.play('flip');
      book(op === 'profile');
    } else if (op === 'help') help();
    else if (op === 'settings') settings();
    else if (op === 'reset')
      show(
        'reset',
        'Neu anfangen?',
        '<p>Deine aktuellen Fischmarken, Rekorde und Erinnerungen an Ted werden zurückgesetzt. Alte Spielstände aus Version 1 und 2 bleiben erhalten.</p><div class="row">' +
          btn('settings', 'Abbrechen', 'primary') +
          btn('erase', 'Jetzt löschen', 'warn') +
          '</div>',
      );
    else if (op === 'erase') {
      s = M.fresh(Date.now());
      petSide = -1;
      messageTime = 0;
      animate('idle', 0);
      applySettings();
      persist();
      close();
    } else if (op === 'visit' && s.guest >= 0 && !s.sleep && !M.begs(s)) {
      offered = Date.now();
      const [who, line, label] = M.visit(s, offered);
      show(
        'visit',
        'Besuch von ' + who,
        '<div class="intro">' +
          portrait(who) +
          '<p>«' +
          line +
          '»</p></div><div class="row">' +
          btn('later', 'Später') +
          btn('invite', label, 'primary') +
          '</div>',
      );
    } else if (op === 'invite') {
      close();
      actResult(M.invite(s, Date.now(), offered));
    } else if (op === 'later') {
      s.guest = -1;
      s.duration = 0;
      persist();
      close();
    }
    hud();
  }
  function press(i) {
    if (hidden || dialog.open || countdown > 0 || round?.state.waiting) return;
    const b = keyButtons[i];
    b.classList.add('down');
    const k = $('miniKeys')?.children[round?.state.mode === 1 ? 0 : i];
    k?.classList.add('pressed');
    setTimeout(() => {
      b.classList.remove('down');
      k?.classList.remove('pressed');
    }, 105);
    if (round) {
      round.input(i);
      // Show the contact frame and consume its sound before advancing time.
      if (round.state.mode === 2 || round.state.mode === 4) updateRound(0);
      return;
    }
    if (i === 1) {
      const pick = chosen >= 0 ? chosen : s.sleep ? 3 : s.stats.indexOf(Math.min(...s.stats));
      operation(careOps[pick]);
    } else if (i === 0 && chosen < 0) operation('book');
    else {
      audio.play('click');
      select(i === 2 ? (chosen + 1) % careOps.length : chosen - 1);
    }
  }
  if (!document.fullscreenEnabled) document.querySelector('[data-op=fullscreen]').hidden = true;
  // Judge a touch when it begins. A release after a return or a countdown
  // belongs to the old can, even if the button is playable again by then.
  const controls = '[data-key], [data-lane]';
  document.addEventListener('pointerdown', (e) => {
    audio.unlock();
    const b = e.target.closest(controls);
    if (round && b && e.button === 0) press(Number(b.dataset.key ?? b.dataset.lane));
  }, { passive: true });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (round && b.matches(controls) && e.detail) return; // Keep keyboard and assistive clicks.
    audio.unlock();
    if (b.dataset.key !== undefined) press(+b.dataset.key);
    else if (b.dataset.lane !== undefined) press(+b.dataset.lane);
    else if (b.dataset.op) {
      if (!['pause', 'close', 'bell'].includes(b.dataset.op)) audio.play('click');
      operation(b.dataset.op);
    }
  });
  screen.addEventListener('pointerdown', (e) => {
    const d = screen.getBoundingClientRect(),
      x = (e.clientX - d.left) / d.width,
      y = (e.clientY - d.top) / d.height;
    audio.unlock();
    if (round) press(Math.max(0, Math.min(2, Math.floor(x * 3))));
    else if (s.sleep) audio.play('sleep');
    else if (x > 0.61 && y > 0.65) operation('care0');
    else if (x < 0.2 && y > 0.2) operation('care2');
    else {
      petSide = x * screen.width < 74 ? -1 : 1;
      operation('care1');
    }
  });
  screen.addEventListener('pointermove', (e) => {
    if (pose === 'pet' && e.buttons && Math.abs(e.movementX) >= 2) petSide = Math.sign(e.movementX);
  });
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.repeat) {
      if (e.key === 'Enter' || e.key === ' ') e.preventDefault();
      return;
    }
    audio.unlock();
    if (dialog.open) {
      if (e.key.toLowerCase() === 'p' && popup === 'pause') {
        e.preventDefault();
        close();
      }
      return;
    }
    if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (chosen >= 0) select(-1);
      else operation('pause');
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('button,a') && !round && chosen < 0)
      return;
    const code = {
      ArrowLeft: 0,
      ArrowRight: 2,
      ArrowDown: 1,
      ArrowUp: 1,
      ' ': 1,
      Enter: 1,
      1: 0,
      2: 1,
      3: 2,
    }[e.key];
    if (code !== undefined) {
      e.preventDefault();
      press(code);
    }
  });
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
  });
  dialog.addEventListener('change', (e) => {
    const pref = e.target.dataset.pref;
    if (pref) {
      s[pref] = e.target.checked;
      applySettings();
      audio.play('confirm');
      persist();
    }
  });
  function hide() {
    if (hidden) return;
    hidden = true;
    if (round && !popup) operation('pause');
    else silence();
    persist();
  }
  function resumeHome(paused) {
    const asleep = s.sleep > 0;
    const night = s.night;
    M.away(s, Date.now(), paused);
    if (asleep && !s.sleep) {
      animate('wake', 1.65);
      say(night ? 'Guten Morgen, Ted! Die WG hat schon Kaffee.' : 'Ted hat ausgeschlafen.');
      persist();
    }
  }
  function reveal() {
    if (!hidden || document.hidden) return;
    hidden = false;
    if (!popup) resumeHome(false);
    persist();
    audio.pause(popup === 'pause');
    last = performance.now();
    hud();
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? hide() : reveal()));
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', reveal);
  window.addEventListener('blur', hide);
  window.addEventListener('focus', reveal);
  function frame(ts) {
    const dt = Math.min(0.12, Math.max(0, (ts - last) / 1000));
    last = ts;
    if (!hidden && popup === 'memory' && memoryPage && !s.reduced) {
      memoryClock += dt;
      if (ts >= lastMemory) {
        memoryPage.art.memory(memoryPage.index, memoryClock);
        lastMemory = ts + 80;
      }
    }
    if (!hidden && !popup) {
      if (round) updateRound(dt);
      else {
        const res = M.advance(s, dt, Date.now());
        if (res) actResult(res);
        messageTime -= dt;
        animTime += dt;
        tint += dt;
        while (sounds.length && sounds[0][0] <= animTime) audio.play(sounds.shift()[1]);
        if (animTime >= animLength) pose = 'idle';
        const scene = idleScene(dt);
        if (ts >= nextHud) {
          hud();
          nextHud = ts + 150;
        }
        if (ts >= rendered) {
          const time = s.reduced ? 2.5 : tint;
          const p = s.sleep ? Math.min(1, ((s.night || 20) - s.sleep) / 0.6) : Math.min(1, animTime / (animLength || 1));
          const name = s.sleep ? 'sleep' : scene?.name || pose;
          draw.home(s, time, name, s.reduced ? (s.sleep ? 1 : 0.5) : scene?.p ?? p, petSide);
          rendered = ts + (s.reduced ? 200 : 65);
        }
        if (ts >= saveAfter) {
          persist();
          saveAfter = ts + 12000;
        }
      }
    }
    requestAnimationFrame(frame);
  }
  load();
  hud();
  keyLabels();
  draw.home(s, tint, s.sleep ? 'sleep' : 'idle', s.sleep ? 1 : 0);
  requestAnimationFrame(frame);
})();

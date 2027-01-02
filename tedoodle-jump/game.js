(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { Game, hash, names, enemies, dx, center, W, H } = JumpGame;
  const { Painter, icons } = JumpArt;
  const { MoonGame, sections } = JumpMoon;
  const stamped = (mask, i) => !!(mask & (1 << i));
  const stampCount = (mask) => sections.filter((_, i) => stamped(mask, i)).length + '/6';
  const { read, dateKey, week, goods, palette, prices, badges } = JumpProgress;
  let storage;
  try {
    storage = window.localStorage;
  } catch {}
  const saved = read(storage, false),
    s = saved.s;
  const audio = new JumpSound(),
    panel = $('panel'),
    content = $('content');
  const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
  const button = (act, label, cls = '') =>
    '<button type="button" class="' + cls + '" data-do="' + act + '">' + label + '</button>';
  const actions = (...rows) => '<div class="actions">' + rows.join('') + '</div>';
  const heading = (name) => '<h2 id="heading">' + name + '</h2>';
  const totals = (...items) =>
    '<div class="totals">' +
    items.map(([x, t]) => '<div><b>' + x + '</b><small>' + t + '</small></div>').join('') +
    '</div>';
  const quote = (who, line) =>
    '<div class="quote"><img src="../assets/cast/' +
    who +
    '.webp" alt="' +
    who +
    '"><span>«' +
    line +
    '»</span></div>';
  const portraitLines = [
    ['ted', 'Ich wollte sowieso in den Wäschekorb.'],
    ['martin', 'Die zwei übrigen Schrauben sind bestimmt nur Deko.'],
    ['lara', 'Günther hat alles gesehen. Er sagt nichts.'],
    ['diana', 'Ted! Das war die frisch gewaschene Wäsche.'],
  ];
  const cast = [
    ['martin', 'Die Anleitung war verkehrt herum.'],
    ['lara', 'Vorsicht, Günther fährt heute mit!'],
    ['diana', 'Pfoten weg von den weissen Socken!'],
    ['martin', 'Kannst du von da oben den Napf sehen?'],
    ['lara', 'Nur ein kleines bisschen Milchschaum.'],
    ['ted', 'Im Napf liegt ein Zettel. «Küche, ganz oben.»'],
  ];
  const tips = [
    'Kissenmitten sammeln Maschen.',
    'Die Töpfe gleiten zwischen den Knoten.',
    'Kisten tragen dich nur einmal.',
    'Das Fähnchen zeigt die Windrichtung.',
    'Schaum löst sich beim Absprung auf.',
    'Hinter dem Mond geht’s weiter!',
  ];
  let mode = 'home',
    page = '',
    run = null,
    paint,
    day,
    variant = 'endless',
    frame = 0,
    prev = 0,
    toastUntil = 0,
    finishTime = 0,
    prize,
    recordAtStart = 0,
    section = 0;
  let tilt = 0,
    neutral = null,
    tiltOK = false,
    tiltPending = false,
    askedAt = 0,
    dayShown = '';
  const holdMs = 185,
    dragPx = 12,
    fingers = new Map(),
    keys = new Set(),
    badgesUI = {};
  const today = () => dateKey(new Date());
  const record = (v, d) => v === 'single' ? s.single : (v === 'daily' ? (s.day === d ? s.daily : 0) : s.best);
  const choiceNames = {
    music: 'Musik',
    sfx: 'Geräusche',
    motion: 'Bewegungseffekte',
    hints: 'Sprunghilfen',
    tilt: 'Mit Neigung lenken',
  };
  const settings = () =>
    Object.keys(choiceNames)
      .map(
        (k) =>
          '<button class="opt" data-do="toggle-' +
          k +
          '" aria-pressed="' +
          s[k] +
          '">' +
          choiceNames[k] +
          '<b>' +
          (s[k] ? 'An' : 'Aus') +
          '</b></button>',
      )
      .join('');
  function refresh() {
    dayShown = today();
    $('best').textContent = s.best + ' m';
    document.querySelector('[data-do=single]').title = '1 Herz · Rekord ' + s.single + ' m · Ein Treffer ohne Schutz beendet den Lauf.';
    $('wallet').textContent = s.bank;
    $('today').textContent = record('daily', dayShown) + ' m';
    $('album').textContent = stampCount(saved.moon.stamps) + (saved.moon.complete ? ' ✓' : '');
    $('storage').hidden = saved.writable;
    audio.setMusic(s.music);
    audio.setEffects(s.sfx);
  }
  // A short sample in Help must never wake the paused run's soundtrack.
  let demoAudio, demoFrame, demoCanvas;
  function stopSample() {
    cancelAnimationFrame(demoFrame);
    if (demoCanvas) JumpArt.enemyIcon(demoCanvas, demoCanvas.dataset.enemy);
    demoCanvas = null;
    if (demoAudio) {
      demoAudio.dispose();
      demoAudio = null;
    }
  }
  function sample(kind) {
    stopSample();
    const canvas = (demoCanvas = content.querySelector('[data-enemy="' + kind + '"]'));
    if (s.sfx) {
      demoAudio = new JumpSound();
      demoAudio.setMusic(false);
      demoAudio.unlock();
      demoAudio.event({ type: 'meow' });
    }
    const start = performance.now();
    let answered = false;
    function frame(now) {
      const t = (now - start) / 1000;
      if (t >= 0.22 && !answered) {
        demoAudio?.event({ type: 'shoo', kind });
        answered = true;
      }
      if (t >= 1.28) {
        stopSample();
        return;
      }
      JumpArt.enemyIcon(canvas, kind, s.motion ? t : 0.48);
      demoFrame = requestAnimationFrame(frame);
    }
    demoFrame = requestAnimationFrame(frame);
  }
  function postcard() {
    const labels = ['Mitten', 'Rand', 'Kartons', 'Aufwind', 'Schaum', 'Sterne'];
    const seals = sections.map(({ name }, i) => {
      const got = stamped(run.stamps, i);
      return '<li class="' + (got ? 'inked' : '') + '" title="' + name + '">' + icon('seal' + i) +
        '<span>' + (got ? '✓ ' : '') + labels[i] + '</span></li>';
    }).join('');
    return heading('Mondpost zugestellt!') +
      '<div class="postcard"><p>Liebe WG, der Napf war voll, als ich ankam. Liebe Grüsse, Ted</p>' +
      '<ul>' + seals + '</ul><b>Diese Reise · ' + stampCount(run.stamps) +
      '</b><span>Album · ' + stampCount(saved.moon.stamps) + '</span></div>' +
      actions(button('again', icon('letter') + ' Neue Reise', 'start'), button('home', 'Zum Menü'));
  }
  function popup(view, focus = '', offset = 0) {
    stopSample();
    page = view;
    const close = button('back', 'Fertig', 'daily');
    $('closeBtn').hidden = ['pause', 'end'].includes(view);
    let html = '';
    switch (view) {
      case 'help':
        html =
          heading('So hüpft Ted') +
          quote('martin', 'Ich habe den Kratzbaum falsch aufgebaut. Jetzt reicht er bis zum Mond!') +
          '<p>Ted hüpft von selbst. Halte links oder rechts im Bild gedrückt oder nutze ← → und A D. Am Rand kommst du auf der anderen Seite heraus.</p>' +
          '<p><strong>Drei Leben.</strong> Jeder Treffer kostet ein Herz. Danach bist du 1,5 Sekunden geschützt. Fünf mittige Landungen auf neuen Herzablagen geben dir ein Herz zurück. Ohne Herzen oder bei einem Sturz ohne Netz endet der Lauf.</p>' +
          '<p><strong>Wollnetz.</strong> Drei Landungen im mittleren Drittel neuer Herzablagen fangen dich bei einem Sturz einmal auf. Die breiten Herzablagen bleiben der sichere Weg.</p>' +
          '<p><strong>Sternweg.</strong> Folge dem goldenen Faden über drei schmale Sterne und lande dann wieder auf dem gemeinsamen Herz für drei extra Fischlis. Du kannst jederzeit wechseln. Bereits gesammelte Fischlis bleiben bei dir.</p>' +
          '<p><strong>Gezielt miauen.</strong> Tipp kurz über Ted auf einen Fisch oder ein Hindernis. Ted zielt auf den angetippten Ort, auch wenn das Bild weiterrollt. Ab 185 ms Halten oder über 12 Pixel Ziehen lenkst du. Unterhalb von Ted und auf den Pfeilen lenkst du sofort. Mit einem zweiten Finger kannst du gleichzeitig zielen. Die Pfote, M und die Leertaste schicken die Note nach oben. Das Miau wirkt auch rings um Ted.</p>' +
          '<h3>Mondpost</h3><p>Bring Martins Einladung vom Sofa zum Mondpicknick. Die sechs Stempel sind freiwillig. Der Brief am Rand zeigt dir die Aufgabe. Nach einem Sturz kannst du im selben Zimmer weiterhüpfen. Die Stempel bleiben im Album. Fischlis, Rekorde und Wochenaufträge zählen nur im Endloslauf und im Tagesnapf.</p>' +
          sections.map(({ name, stamp }, i) => '<div class="power">' + icon('seal' + i) +
            '<div><b>' + name + '</b><small>' + stamp + '</small></div></div>').join('') +
          '<h3>Wer ärgert Ted?</h3><p>Tippe auf eine Figur und probiere das Miau aus. Im Spiel warnt die gestrichelte Linie vor dem Angriff. Ted kann auch ausweichen.</p>' +
          Object.entries(enemies)
            .map(
              ([kind, e]) =>
                '<button type="button" class="power guest" data-do="meet-' +
                kind +
                '">' +
                '<canvas width="108" height="108" aria-hidden="true" data-enemy="' +
                kind +
                '"></canvas>' +
                '<span><b>' +
                e.name +
                ' · ab ' +
                e.from +
                ' m</b><small>' +
                e.help +
                '</small></span></button>',
            )
            .join('') +
          '<h3>Unterwegs</h3>' +
          '<p>Bewegliche Kissen haben Schienen. Kartons und Schaum halten einen Sprung. Schornsteine geben Schwung, Fähnchen zeigen Seitenwind an.</p>' +
          '<p>Esc oder P pausiert. Auf dem Handy kannst du unter Einstellungen die Neigung aktivieren.</p><h3>Power-ups</h3>' +
          Object.values(icons)
            .map(
              (a) =>
                '<div class="power">' +
                a.svg +
                '<div><b>' +
                a.title +
                ' · ' +
                a.time +
                '</b><small>' +
                a.desc +
                '</small></div></div>',
            )
            .join('') +
          '<p>Die nächste Flughilfe wartet bis zur Landung. Blase und Magnet bleiben dabei aktiv. Gleiche Funde erneuern die Laufzeit.</p><h3>Napf des Tages</h3><p>Jeden Tag eine neue Strecke mit eigenem Rekord. Die Reihenfolge bleibt bis Mitternacht für jeden Versuch gleich.</p>' +
          actions(close);
        break;
      case 'options':
        html =
          heading('Einstellungen') +
          settings() +
          '<p class="quiet" id="sensor">Halte das Gerät beim Aktivieren in neutraler Position. Die Pfeiltasten bleiben immer verfügbar.</p>' +
          actions(
            ...(document.fullscreenEnabled
              ? [button('full', document.fullscreenElement ? 'Vollbild verlassen' : 'Vollbild')]
              : []),
            close,
          );
        break;
      case 'records': {
        const w = week(new Date());
        html =
          heading('Rekorde & Aufträge') +
          totals([s.best + ' m', 'Endlos'], [record('daily', today()) + ' m', 'Heute'], [s.runs, 'Läufe']) +
          '<p>1 Herz · ' + s.single + ' m · Ein Treffer ohne Schutz beendet den Lauf.</p>' +
          '<h3>Wochenaufträge</h3><p class="quiet">Ab Montag gibt es neue Aufträge. Jeder bringt 15 Fischlis.</p>' +
          w.goals
            .map(([label, , target], i) => {
              const v = s.week === w.id ? s.progress[i] : 0;
              return (
                '<div class="badge ' +
                (v === target ? 'done' : '') +
                '"><i>' +
                (v === target ? '✓' : '☆') +
                '</i><div>' +
                label +
                '<small>' +
                v +
                ' / ' +
                target +
                '</small></div></div>'
              );
            })
            .join('') +
          '<h3>Abzeichen · ' +
          s.badges.length +
          ' / 12</h3><p class="quiet">Für jedes neue Abzeichen bekommst du 5 Fischlis.</p>' +
          badges
            .map(
              ([title, text], i) =>
                '<div class="badge ' +
                (s.badges.includes(i) ? 'done' : '') +
                '"><i>' +
                (s.badges.includes(i) ? '✓' : i + 1) +
                '</i><div><b>' +
                title +
                '</b><small>' +
                text +
                '</small></div></div>',
            )
            .join('') +
          actions(close);
        break;
      }
      case 'shop':
        html =
          heading('Garderobe') +
          '<p><b>' +
          s.bank +
          ' Fischlis</b> · Farben und Muster für Ted und seinen Kratzbaum.</p>';
        goods.forEach((group, i) => {
          html += '<h3>' + ['Halsband', 'Kissenmuster', 'Wollnetz'][i] + '</h3>';
          group.forEach((title, k) => {
            const id = i * 4 + k,
              on = s.wear[i] === k,
              own = s.owned.includes(id);
            html +=
              '<button class="buy" data-do="buy-' +
              id +
              '" aria-pressed="' +
              on +
              '" ' +
              (on || (!own && prices[k] > s.bank) ? 'disabled' : '') +
              '><span><i style="background:' +
              (palette[i]?.[k] || '#ffd890') +
              '">' +
              (i === 1 ? ['♥', '••', '#', '★'][k] : '') +
              '</i>' +
              title +
              '</span><b>' +
              (on ? 'Aktiv' : own ? 'Wählen' : prices[k] + ' Fischlis') +
              '</b></button>';
          });
        });
        html += actions(close);
        break;
      case 'pause':
        html =
          heading('Verschnaufpause') +
          (run.moon ? totals([run.section + 1 + '/6', 'Zimmer'], [stampCount(run.stamps), 'Stempel']) +
            '<p><strong>' + names[run.section] + '</strong> · ' + sections[run.section].stamp + '</p>' :
            totals([run.height + ' m', 'Höhe'], [run.fish, 'Fischlis'], [recordAtStart + ' m', 'Rekord'])) +
          actions(
            button('resume', icon('play') + ' Weiter', 'start'),
            button('options', 'Einstellungen'),
            button('help', 'Spielanleitung'),
            run.moon ? button('retry', 'Zimmer wiederholen') : '',
            button('again', run.moon ? 'Zurück aufs Sofa' : 'Neu starten'),
            button('home', 'Zum Menü'),
          );
        break;
      case 'end':
        if (run.moon) {
          html = run.complete ? postcard() :
            heading('Post für den Mond') +
            quote('ted', 'Der Brief ist trocken geblieben. Weiter geht’s!') +
            '<p><strong>' + names[run.section] + '</strong> · ' + stampCount(run.stamps) + ' Stempel</p>' +
            actions(button('retry', icon('play') + ' Zimmer wiederholen', 'start'),
              button('again', 'Zurück aufs Sofa'), button('home', 'Zum Menü'));
          break;
        }
        html =
          heading(run.height > recordAtStart ? 'Neuer Rekord!' : run.defeatedBy ? 'Keine Herzen mehr' : 'Weich gelandet') +
          (run.defeatedBy ? '<p>Letzter Treffer von <strong>' + enemies[run.defeatedBy].name + '</strong></p>' : '') +
          totals([run.height + ' m', 'Höhe'], [run.fish, 'Fischlis'], [run.bestCombo, 'Herzserie']) +
          '<p class="quiet">' +
          (variant === 'single' ? '1 Herz' : variant === 'daily' ? 'Napf des Tages · ' + dateKey(day) : 'Endloslauf') +
          ' · Rekord ' +
          record(variant, dateKey(day)) +
          ' m</p>' +
          quote(...portraitLines[(s.runs - 1) % 4]) +
          (prize?.reward
            ? '<p class="earn">+' +
              prize.reward +
              ' Fischlis · ' +
              (prize.earned.map((i) => badges[i][0]).join(', ') || 'Wochenauftrag') +
              '</p>'
            : '') +
          actions(button('again', icon('play') + ' Nochmal', 'start'), button('home', 'Zum Menü'));
        break;
    }
    content.innerHTML = html;
    panel.classList.toggle('delivered', view === 'end' && !!run?.complete);
    for (const canvas of content.querySelectorAll('[data-enemy]'))
      JumpArt.enemyIcon(canvas, canvas.dataset.enemy);
    if (!panel.open) panel.showModal();
    const target = focus ? content.querySelector('[data-do="' + focus + '"]:enabled') : null;
    (target || content.querySelector('.start,button:enabled') || $('closeBtn')).focus({
      preventScroll: true,
    });
    panel.scrollTop = offset;
  }
  function closePanel() {
    stopSample();
    if (panel.open) panel.close();
    page = '';
  }
  function back() {
    if (page === 'pause') resume();
    else if (page === 'end') goHome();
    else if (mode === 'paused') popup('pause');
    else closePanel();
  }
  function clear() {
    keys.clear();
    for (const id of fingers.keys())
      if (field.hasPointerCapture(id)) field.releasePointerCapture(id);
    fingers.clear();
    tilt = 0;
    showKeys(0);
  }
  function stopLoop() {
    cancelAnimationFrame(frame);
    clear();
  }
  function settle() {
    if (!run || run.time < 0.08) return;
    const result = saved.finish(run, variant, day);
    if (result) {
      prize = result;
      refresh();
    }
  }
  function goHome() {
    settle();
    stopLoop();
    closePanel();
    mode = 'home';
    audio.running = false;
    audio.pause(true);
    $('playfield').hidden = true;
    $('home').hidden = false;
    refresh();
    document.querySelector('[data-do=endless]').focus({ preventScroll: true });
  }
  function start(v, checkpoint = 0, stamps = 0) {
    settle();
    stopLoop();
    closePanel();
    variant = v;
    day = new Date();
    prize = null;
    finishTime = 0;
    const d = dateKey(day);
    recordAtStart = v === 'moon' ? 0 : record(v, d);
    run = v === 'moon' ? new MoonGame(checkpoint, stamps) : new Game(
      v === 'daily' ? hash('napf-' + d) : Math.floor(Math.random() * 4294967296),
      recordAtStart,
      // Daily runs use the six rivals from 16 December, based on their local start date.
      v === 'daily' && d < '2026-12-16',
      v === 'single',
    );
    $('home').hidden = true;
    $('playfield').hidden = false;
    $('pad').hidden = false;
    if (!paint) paint = new Painter($('canvas'));
    paint.reset();
    paint.resize();
    mode = 'run';
    toastUntil = 0;
    section = -1;
    $('mode').textContent = run.moon ? 'Mondpost' : v === 'single' ? '1 Herz' : v === 'daily' ? 'Napf des Tages' : 'Endloslauf';
    $('envelope').hidden = !run.moon;
    $('counter').setAttribute('href', run.moon ? '#letter' : '#fish');
    audio.begin(s, run.stage);
    if (s.tilt && !tiltOK && !tiltPending) enableTilt();
    processEvents();
    draw(0);
    prev = performance.now();
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (mode !== 'run') return;
    stopLoop();
    mode = 'paused';
    audio.pause(true);
    popup('pause');
  }
  function resume() {
    if (mode !== 'paused') return;
    closePanel();
    mode = 'run';
    clear();
    audio.pause(false);
    paint.resize();
    prev = performance.now();
    frame = requestAnimationFrame(loop);
  }
  function note(text, duration = 1.3, who = '') {
    const el = $('toast');
    el.textContent = '';
    if (who) {
      let face = new Image();
      face.alt = who;
      face.src = '../assets/cast/' + who + '.webp';
      el.append(face);
    }
    const words = document.createElement('span');
    words.textContent = text;
    el.append(words);
    el.hidden = false;
    toastUntil = run.time + duration;
  }
  function processEvents() {
    for (const ev of run.drain()) {
      audio.event(ev);
      if (s.motion) paint.burst(ev, run);
      switch (ev.type) {
        case 'start':
          if (run.moon && !run.section) note('Bring die Einladung zum Mondpicknick!', 2, 'martin');
          break;
        case 'stamp':
          saved.post(run);
          $('storage').hidden = saved.writable;
          note('Gestempelt! · ' + names[ev.section], 1.2);
          break;
        case 'stage': {
          if (run.moon) {
            note((ev.stage + 1) + '/6 · ' + names[ev.stage], 1.05);
            break;
          }
          let [who, text] = cast[ev.stage];
          if (ev.round > 0 && run.height % 500 < 2) {
            who = 'ted';
            text = ['Nachschlag?', 'Wo ist der Dosenöffner?', 'Noch eine Etage!'][(ev.round - 1) % 3];
          }
          note(names[ev.stage] + ' · ' + text, 2.5, who);
          break;
        }
        case 'trail':
          if (!run.moon) note('Sternweg geschafft! +' + ev.amount + ' Fischlis', 1.3);
          break;
        case 'martin':
          if (!run.moon) note('Der Napf war doch eben noch hier!', 1.45, 'martin');
          break;
        case 'power':
          note(icons[ev.kind].title + '!', 1.1);
          break;
        case 'queue':
          note(icons[ev.kind].title + ' wartet', 1.2);
          break;
        case 'heal':
          note('+1 Leben!', 1.2);
          break;
        case 'stitch':
          if (ev.amount === 3) note('Wollnetz bereit!', 1.2);
          break;
        case 'net':
          note('Aufgefangen!', 1);
          break;
        case 'record':
          note('Neuer Rekord!', 1.05);
          break;
        case 'tickle':
          note('Hatschi! Socki kitzelt.', 0.9);
          break;
        case 'stomp':
          note(ev.kind === 'cream' ? 'Schaumsprung!' : 'Hoch mit Brummli!', 0.66);
          break;
        case 'hit':
          note(enemies[ev.kind].name + ' · −1 Leben', 0.9);
          $('hud').animate([{ boxShadow: 'inset 0 0 32px 7px #ef344b' }, { boxShadow: 'none' }], 420);
          if (s.motion) {
            $('canvas').animate(
              [0, -4, 3, -2, 1, 0].map((x) => ({ transform: 'translateX(' + x + 'px)' })),
              190,
            );
            const broken = document.createElement('span');
            broken.className = 'broken';
            broken.textContent = '💔';
            $('knots').append(broken);
            broken.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(42px) rotate(20deg)' }], 650)
              .onfinish = () => broken.remove();
          }
          break;
        case 'pop':
          note('Plopp! Blase verbraucht', 0.96);
          break;
        case 'over':
          mode = 'fall';
          clear();
          settle();
          $('pad').hidden = true;
          break;
      }
    }
  }
  function updateHUD() {
    $('metres').textContent = run.height + ' m';
    $('balance').textContent = run.moon ? stampCount(run.stamps) : run.fish;
    $('toast').hidden = run.time >= toastUntil || mode === 'fall';
    const knots = $('knots');
    const maxLives = run.maxLives ?? 3;
    const status = [maxLives, run.lives, run.healing, run.netCharge, s.motion].join('-');
    if (knots.dataset.n !== status) {
      knots.dataset.n = status;
      $('lives').innerHTML = '<i>' + '♥'.repeat(run.lives) + '</i>' + '♡'.repeat(maxLives - run.lives);
      knots.classList.toggle('last', run.lives === 1 && s.motion);
      knots.classList.toggle('full', run.netCharge === 3);
      $('mesh').textContent = run.netCharge === 3 ? 'Netz ✓' : 'Netz ' + run.netCharge + '/3';
      const progress = run.lives < maxLives ? run.healing + ' von 5 Landungen für ein Leben' : '';
      knots.setAttribute('aria-label', run.lives + ' von ' + maxLives + ' Leben, ' + run.netCharge + ' von 3 Maschen. ' + progress);
      knots.style.setProperty('--healing', 20 * run.healing + '%');
      $('netText').textContent =
        run.netCharge === 3
          ? 'Einmal sicher landen.'
          : 3 - run.netCharge === 1
            ? 'Noch eine Mitte.'
            : 'Noch ' + (3 - run.netCharge) + ' mittige Landungen.';
    }
    if (section !== run.stage) {
      section = run.stage;
      $('room').textContent = names[section];
      $('next').textContent = run.moon ? sections[section].stamp : tips[section];
      if (run.moon) $('seal').setAttribute('href', '#seal' + section);
    }
    if (run.moon) {
      const { stamp, target } = sections[section];
      const done = stamped(run.stamps, section);
      const progress = target > 1 ? ' · ' + run.stampProgress + '/' + target : '';
      const text = done ? names[section] + ' ✓' : stamp + progress;
      if ($('task').textContent !== text) {
        $('task').textContent = text;
        $('envelope').classList.toggle('inked', done);
      }
    }
    for (const [k, total] of Object.entries({ magnet: 8, prop: 3, can: 1.6, bubble: 12, umbrella: 3 })) {
      const el = badgesUI[k],
        value = run.effects[k];
      el.hidden = !value;
      if (!value) continue;
      el.style.setProperty('--a', (360 * value) / total + 'deg');
      el.classList.toggle('last', value <= 1);
      el.lastElementChild.textContent = Math.ceil(value) + (k === 'umbrella' ? '×' : ' s');
    }
    const cue = $('hint');
    const warning = run.foes.find((o) => o.phase === 'warn');
    const stopped = run.foes.find((o) => o.stop > 0 && !o.gone);
    let hint = '';
    const choice = s.hints && !run.flight && run.pads.some((p) =>
      p.leg === 1 && p.bonus && p.y > run.from && p.y - run.from <= 144);
    if (s.hints && run.height < 8 && !run.flight && run.y - run.camera > 193) {
      const target = run.pads.find((p) => p.id > run.highestPad && !p.bonus);
      if (target) {
        const delta = dx(center(target, run.time), run.x);
        hint =
          abs(delta) < target.w * 0.24
            ? 'Auf die Herzen zielen'
            : delta < 0
              ? '← Links halten'
              : 'Rechts halten →';
      }
    } else if (s.hints && run.height >= 9 && run.height < 12 && !run.meowWait && !run.flight && !choice && !run.trail)
      hint = 'Für ein Miau oben antippen';
    else if (s.hints && warning)
      hint = warning.practice ? 'Socki kitzelt nur · Probier Miau!' : enemies[warning.kind].hint;
    else if (s.hints && stopped)
      hint = stopped.kind === 'cream' ? 'Schäumli · Ein Sprung frei!' : 'Brummli steht · Oben drauf!';
    else if (run.wind) hint = run.wind < 0 ? '← Seitenwind' : 'Seitenwind →';
    else if (s.hints && !run.flight && run.trail && run.from === run.pads.find(p => p.id === run.trail.pad)?.y) {
      const { fork, stars, leg, bonus } = run.trail;
      const next = leg === 3 ? fork + 3 : (fork + leg) * (bonus ? -1 : 1);
      const target = run.pads.find(p => p.id === next);
      if (target) {
        const diff = dx(center(target, run.time + 0.12), run.x);
        const direction = abs(diff) < target.w / 4 ? '↑' : diff < 0 ? '←' : '→';
        const label = stars ? '★ ' + stars + '/3' : bonus ? 'Sternweg' : 'Herzweg';
        hint = label + (leg === 3 ? ' · zurück zum Herz ' : '  ') + direction;
      }
    } else if (choice) hint = run.moon ? 'Herzweg oder Sternstempel?' : '♥ Wollnetz oder ★ Fischlis?';
    cue.hidden = !hint || mode === 'fall';
    if (hint) cue.textContent = hint;
    $('meow').classList.toggle('wait', run.meowWait > 0);
    $('meow').lastElementChild.textContent = run.meowWait > 0 ? run.meowWait.toFixed(1) : 'Miau';
  }
  const abs = Math.abs;
  function draw(dt) {
    paint.render(run, dt, s);
    updateHUD();
  }
  function loop(now) {
    const dt = Math.min(0.095, Math.max(0, (now - prev) / 1000));
    prev = now;
    if (mode === 'run') {
      for (const finger of fingers.values())
        if (now - finger.time >= holdMs) finger.steering = true;
      const axis = direction();
      showKeys(axis);
      run.step(dt, axis);
      processEvents();
      draw(dt);
    } else if (mode === 'fall') {
      finishTime += dt;
      paint.render(run, 0, s);
      if (!run.complete) paint.laundry(finishTime, s);
      if (finishTime > 1.23) {
        mode = 'end';
        audio.pause(true);
        popup('end');
        return;
      }
    } else return;
    frame = requestAnimationFrame(loop);
  }
  function sensorMessage(msg) {
    if ($('sensor')) $('sensor').textContent = msg;
    else if (mode === 'run') note(msg, 1.8);
  }
  function orientation(ev) {
    if (!s.tilt || !Number.isFinite(ev.gamma) || !Number.isFinite(ev.beta)) return;
    const a = ((screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI) / 180;
    const value = ev.gamma * Math.cos(a) + ev.beta * Math.sin(a);
    if (neutral === null) {
      neutral = value;
      tiltOK = true;
      tiltPending = false;
      sensorMessage('Neigung aktiv. Die jetzige Haltung ist die Mitte.');
    }
    const d = value - neutral;
    tilt = Math.sign(d) * Math.min(1, Math.max(0, abs(d) - 2.2) / 14);
  }
  function disableTilt() {
    askedAt++;
    s.tilt = tiltOK = tiltPending = false;
    neutral = null;
    tilt = 0;
    window.removeEventListener('deviceorientation', orientation);
  }
  async function enableTilt() {
    const token = ++askedAt;
    tiltPending = true;
    try {
      const sensor = window.DeviceOrientationEvent;
      if (!sensor) throw Error();
      if (sensor.requestPermission && (await sensor.requestPermission()) !== 'granted') throw Error();
      if (token !== askedAt) return;
      neutral = null;
      s.tilt = true;
      tiltOK = false;
      window.addEventListener('deviceorientation', orientation);
      await new Promise((resolve) => setTimeout(resolve, 1650));
      if (token === askedAt && !tiltOK) throw Error();
    } catch {
      if (token !== askedAt) return;
      disableTilt();
      if (page === 'options') popup('options', 'toggle-tilt', panel.scrollTop);
      sensorMessage('Kein Neigungssensor verfügbar. Die Pfeile bleiben aktiv.');
    }
    saved.persist();
    refresh();
  }
  function doAction(act) {
    if (!act) return;
    if (act === 'meow') {
      if (mode === 'run' && run.meow()) processEvents();
      return;
    }
    if (act.startsWith('meet-')) return sample(act.slice(5));
    if (act === 'pause') return pause();
    if (act === 'resume') return resume();
    if (act === 'again') return start(variant);
    if (act === 'retry' && run?.moon) return start('moon', run.section, run.stamps);
    if (act === 'home') return goHome();
    if (act === 'single' || act === 'daily' || act === 'endless' || act === 'moon') return start(act);
    if (act === 'back') return back();
    if (act === 'full') {
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen?.()
      )?.catch(() => {});
      return;
    }
    if (act.startsWith('toggle-')) {
      const k = act.slice(7);
      s[k] = !s[k];
      saved.persist();
      refresh();
      popup('options', act, panel.scrollTop);
      if (k === 'tilt') {
        if (s.tilt) enableTilt();
        else disableTilt();
      }
      if (k === 'sfx' && s.sfx && mode === 'home') {
        audio.unlock();
        audio.pause(false);
        audio.play('confirm');
      }
      return;
    }
    if (act.startsWith('buy-')) {
      if (saved.buy(Number(act.slice(4)))) {
        refresh();
        if (s.sfx) {
          audio.unlock();
          audio.pause(false);
          audio.play('level');
        }
        popup('shop', 'back', panel.scrollTop);
      }
      return;
    }
    popup(act);
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-do]');
    if (btn && !btn.disabled) doAction(btn.dataset.do);
  });
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    back();
  });
  $('fullBtn').hidden = !document.fullscreenEnabled;
  function direction() {
    const left = keys.has('ArrowLeft') || keys.has('KeyA'),
      right = keys.has('ArrowRight') || keys.has('KeyD');
    if (left || right) return Number(right) - Number(left);
    let axis = s.tilt && tiltOK ? tilt : 0;
    for (const finger of fingers.values()) if (finger.steering) axis = finger.dir;
    return axis;
  }
  const arrows = document.querySelectorAll('[data-move]');
  function showKeys(axis = direction()) {
    for (const b of arrows)
      b.classList.toggle('down', mode === 'run' && Math.sign(axis) === Number(b.dataset.move));
  }
  function dragged(finger, e) {
    return Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > dragPx;
  }
  const field = $('playfield');
  field.addEventListener('pointerdown', (e) => {
    if (mode !== 'run' || e.button !== 0) return;
    const act = e.target.closest('[data-do]');
    if (act) {
      if (act.id === 'stop' && e.pointerType === 'touch') {
        e.preventDefault();
        pause();
      }
      return;
    }
    e.preventDefault();
    const rect = $('canvas').getBoundingClientRect();
    const button = Number(e.target.closest('[data-move]')?.dataset.move);
    // The camera can move between press and release. Aim once in world coordinates.
    const aimX = (W * (e.clientX - rect.left)) / rect.width,
      aimY = run.camera + (H * (rect.bottom - e.clientY)) / rect.height;
    const target = !button && aimX >= 0 && aimX <= W && e.clientY >= rect.top &&
      e.clientY <= rect.bottom && aimY > run.y + 50;
    fingers.set(e.pointerId, {
      x: e.clientX, y: e.clientY, time: e.timeStamp, aimX, aimY,
      dir: button || (e.clientX < innerWidth / 2 ? -1 : 1), steering: !target,
    });
    field.setPointerCapture(e.pointerId);
    showKeys();
  });
  field.addEventListener('pointermove', (e) => {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    if (dragged(finger, e) || e.timeStamp - finger.time >= holdMs) finger.steering = true;
    finger.dir = e.clientX < innerWidth / 2 ? -1 : 1;
    showKeys();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    field.addEventListener(type, (e) => {
      const finger = fingers.get(e.pointerId);
      if (!finger) return;
      fingers.delete(e.pointerId);
      showKeys();
      if (type === 'pointerup' && mode === 'run' && !finger.steering &&
          !dragged(finger, e) && e.timeStamp - finger.time < holdMs &&
          run.meow(finger.aimX, finger.aimY)) processEvents();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const code = e.code;
    if (mode === 'paused' && page === 'pause' && code === 'KeyP' && !e.repeat) {
      e.preventDefault();
      resume();
      return;
    }
    if (mode !== 'run') return;
    if (['Escape', 'KeyP'].includes(code)) {
      e.preventDefault();
      if (!e.repeat) pause();
      return;
    }
    if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyM'].includes(code)) {
      e.preventDefault();
      keys.add(code);
      showKeys();
      if (!e.repeat && (code === 'Space' || code === 'KeyM')) doAction('meow');
    }
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    showKeys();
  });
  window.addEventListener('blur', pause);
  window.addEventListener('pagehide', () => {
    stopSample();
    pause();
    audio.pause(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSample();
      pause();
      audio.pause(true);
    } else if (mode === 'home') refresh();
  });
  window.addEventListener('focus', () => {
    if (mode === 'home' && dayShown !== today()) refresh();
  });
  window.addEventListener('resize', () => {
    if (paint && mode !== 'home') {
      paint.resize();
      draw(0);
    }
  });
  function rotated() {
    clear();
    neutral = null;
  }
  screen.orientation?.addEventListener?.('change', rotated);
  matchMedia('(orientation: portrait)').addEventListener?.('change', rotated);
  document.addEventListener('fullscreenchange', () => {
    if (page === 'options') popup('options');
  });
  for (const k of Object.keys(icons)) {
    if (k === 'spring') continue;
    const el = document.createElement('span');
    el.hidden = true;
    el.setAttribute('aria-label', icons[k].title);
    el.innerHTML = '<i>' + icons[k].svg + '</i><b></b>';
    $('effects').append(el);
    badgesUI[k] = el;
  }
  saved.persist();
  refresh();
})();

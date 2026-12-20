'use strict';
(() => {
  const { $, icon, pad, storage, missions, weapons, types } = ST;
  const mobile = matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 0 && innerWidth < 1050);
  const settings = {
    fov: 74,
    cross: 1,
    quality: 0,
    fx: 0.76,
    music: 0.42,
    mute: false,
    motion: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    sensitivity: 1,
    assist: true,
    guide: 1,
    auto: false,
    difficulty: 1,
    ...storage.read('settings', {}),
  };
  if (![0, 1, 2, 3].includes(settings.quality)) settings.quality = 0;
  const audio = ST.audio(settings),
    app = { g: null, screen: 'home', settings, mobile, audio, home, pause, resume, net, wheel, nav, back, active };
  let render;
  try {
    const canvas = $('world');
    if (!canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'high-performance' }))
      throw new Error('WebGL 2 ist nicht verfügbar.');
    render = ST.renderer(canvas, settings);
    render.load(null);
    render.draw(0, 0);
  } catch (err) {
    $('world').hidden = $('loading').hidden = true;
    $('graphics-error').hidden = false;
    $('retry').onclick = () => location.reload();
    $('retry').focus();
    console.warn('Serious Ted: Grafikstart fehlgeschlagen', err);
    return;
  }
  const controls = ST.controls(app),
    panel = $('dialog'),
    menu = $('menu');
  const labels = { campaign: 'Kampagne', survival: 'Überleben', rush: 'Boss-Rush', lab: 'Waffenlabor' };
  const modes = [
    ['play', 'Kampagne', 'single'],
    ['flag', 'Kapitelwahl', 'campaign'],
    ['skull', 'Überleben', 'survival'],
    ['boss', 'Boss-Rush', 'rush'],
    ['gun', 'Waffenlabor', 'lab'],
    ['arsenal', 'Waffenarsenal', 'archive-3'],
    ['scan', 'Gegnerdatenbank', 'archive-2'],
    ['secret', 'Geheimnisse', 'archive-4'],
    ['trophy', 'Bestenlisten', 'scores'],
    ['gear', 'Einstellungen', 'options'],
    ['back', 'Zurück zu Nassfutter Studios', 'back'],
  ];
  let selected = 0,
    idle = 0,
    clock = 0,
    last = 0,
    page = 0,
    index = 0,
    ratio = mobile ? 0.88 : 1.17,
    perfTime = 0,
    frames = 0,
    previous = 'home',
    quote = 0,
    quipUntil = 0;
  let pausedFromNet = false,
    scoreMode = 'campaign',
    missionId = 0,
    local = true;
  const button = (cmd, text, cls = '') => '<button class="' + cls + '" data-cmd="' + cmd + '">' + text + '</button>';
  const actions = (...buttons) => '<div class="actions">' + buttons.join('') + '</div>';
  const backButton = button('back', '‹ Zurück');
  function active() {
    idle = 0;
  }
  function event(k, ...args) {
    if (k === 'found') {
      const s = storage.read('finds', {});
      s[args[0]] = [...new Set([...(s[args[0]] || []), args[1]])];
      if (!storage.write('finds', s)) local = false;
      return;
    }
    if (k === 'save') {
      const save = args[0];
      const rooms = save.rooms.flatMap((r, i) => (r[1] ? [i] : []));
      if (rooms.length) {
        const archive = storage.read('finds', {});
        archive[save.id] = [...new Set([...(archive[save.id] || []), ...rooms])];
        local = storage.write('finds', archive);
      }
      local = storage.write('save', save) && (!rooms.length || local);
      return;
    }
    audio.event(app.g, k, ...args);
    render.event(k, ...args);
  }
  function state(name) {
    if (name !== 'play') audio.stopEngine();
    controls.reset();
    app.screen = name;
    active();
    if (name !== 'play' && document.pointerLockElement) document.exitPointerLock();
    $('home').hidden = name !== 'home';
    $('hud').hidden = name !== 'play';
    $('touch').hidden = !mobile || app.g?.demo;
    $('overlay').hidden = ['home', 'play'].includes(name);
    panel.className = name === 'net' ? 'net' : '';
    panel.scrollTop = 0;
    if (name !== 'play' && name !== 'home') panel.innerHTML = '';
  }
  function select(i, sound = true) {
    selected = (i + modes.length) % modes.length;
    [...menu.children].forEach((b, j) => b.classList.toggle('selected', j === selected));
    if (sound) event('hover');
  }
  function home() {
    const reload = !!app.g;
    app.g = null;
    state('home');
    if (reload) render.load(null);
    $('quip').textContent = '';
    select(0, false);
  }
  function nav(e) {
    if (app.screen === 'home') {
      if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        e.preventDefault();
        audio.unlock();
        select(selected + (e.code === 'ArrowUp' ? -1 : 1));
      }
      if ((e.code === 'Enter' || e.code === 'Space') && !e.target.closest('#tools')) {
        e.preventDefault();
        menu.children[selected].click();
      }
    } else if (['ArrowUp', 'ArrowDown'].includes(e.code) && !['INPUT', 'SELECT'].includes(e.target.tagName)) {
      e.preventDefault();
      const options = [...panel.querySelectorAll('button')];
      options[
        (options.indexOf(document.activeElement) + (e.code === 'ArrowUp' ? -1 : 1) + options.length) % options.length
      ]?.focus();
    }
  }
  function back() {
    if (app.screen === 'play') return pause();
    if (app.screen === 'net' && !app.g) return home();
    if (['net', 'wheel'].includes(app.screen)) return pausedFromNet ? pause() : resume();
    if (app.screen === 'brief') return campaign();
    if (app.screen === 'options' && previous === 'pause') return pause();
    if (app.screen === 'pause') return resume();
    if (app.screen !== 'home') home();
  }
  function start(mode, id = 0, save = null, demo = false) {
    controls.reset();
    app.g = ST.game({ mode, id, save, demo, emit: event, difficulty: settings.difficulty, limit: mobile ? 64 : 200 });
    state('play');
    render.load(app.g);
    render.adapt(ratio);
    if (!demo) controls.lock();
    last = performance.now();
    perfTime = frames = 0;
  }
  function pause() {
    if (!app.g || app.g.status !== 'play' || app.g.demo) return;
    state('pause');
    panel.innerHTML =
      '<small>' +
      labels[app.g.mode] +
      '　//　' +
      app.g.map.m.place +
      '</small><h2>Pause</h2><h3>' +
      ST.objective(app.g) +
      '</h3>' +
      actions(
        button('resume', 'Weiterspielen', 'go'),
        button('net', 'T.E.D.-NET'),
        button('options', 'Optionen'),
        button('retry', app.g.save ? 'Kontrollpunkt' : 'Neustart'),
        button('home', 'Hauptmenü'),
      ) +
      '<p>' +
      (local ? '' : 'Dauerhafter Speicher gesperrt. Fortschritt gilt nur in diesem Tab.') +
      '</p>';
  }
  function resume() {
    state('play');
    last = performance.now();
    controls.lock();
  }
  function wheel() {
    pausedFromNet = false;
    state('wheel');
    const p = app.g.p,
      ids = weapons.filter((w) => p.owned[w.id]);
    panel.innerHTML =
      '<h3>Arsenal　 /　 ' +
      weapons[p.weapon].name +
      '</h3><div class="wheel">' +
      ids
        .map((w) =>
          button(
            'equip-' + w.id,
            ST.gunIcon(w.id) + '<small>' + ST.shortName(w.id) + '</small>',
            p.weapon === w.id ? 'on' : '',
          ),
        )
        .join('') +
      '</div>' +
      backButton;
  }
  function options() {
    previous = app.screen;
    state('options');
    const range = (key, name, min, max, step) =>
      '<label>' +
      name +
      '<input type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" data-opt="' +
      key +
      '" value="' +
      settings[key] +
      '"></label>';
    const check = (key, name) =>
      '<label>' +
      name +
      '<input type="checkbox" data-opt="' +
      key +
      '" ' +
      (settings[key] ? 'checked' : '') +
      '></label>';
    const select = (key, name, values) =>
      '<label>' +
      name +
      '<select data-opt="' +
      key +
      '">' +
      values
        .map(([v, s]) => '<option value="' + v + '" ' + (settings[key] === v ? 'selected' : '') + '>' + s + '</option>')
        .join('') +
      '</select></label>';
    panel.innerHTML =
      '<h2>Optionen</h2>' +
      range('sensitivity', 'Mausempfindlichkeit / Touch', 0.2, 2.4, 0.05) +
      range('cross', 'Fadenkreuz', 0.5, 2, 0.1) +
      range('fov', 'Sichtfeld', 55, 95, 1) +
      range('music', 'Musik', 0, 1, 0.05) +
      range('fx', 'Effekte', 0, 1, 0.05) +
      check('mute', 'Stumm') +
      check('motion', 'Kamerabewegung') +
      check('assist', 'Touch-Zielhilfe') +
      check('auto', 'Touch-Automatikfeuer') +
      select('guide', 'Richtungspfeil', [
        [1, 'Bei Bedarf'],
        [0, 'Nur auf Abruf'],
        [2, 'Immer'],
      ]) +
      select('quality', 'Grafik', [
        [0, 'Dynamisch'],
        [1, 'Normal'],
        [2, 'Hoch'],
        [3, 'Ultra'],
      ]) +
      select('difficulty', 'Schaden ab nächstem Start', [
        [0.55, 'Stubentiger'],
        [1, 'General'],
        [1.55, 'Neun Leben'],
      ]) +
      '<p>WASD laufen · Maus zielen · Leertaste springen · Links feuern · Rechts verstärkter Schuss · 1–0, Umschalt + 1–0 oder Alt + 1–6 Waffen · Rechts am Präzisionsgewehr zoomen · Kanone halten und loslassen · Rad wechseln · Q Arsenal · E benutzen · F Luftschlag · H Richtung · Tab T.E.D.-NET · Esc Pause</p>' +
      actions(backButton);
  }
  panel.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.dataset.opt) return;
    settings[el.dataset.opt] = el.type === 'checkbox' ? el.checked : Number(el.value);
    saveSettings();
  });
  function saveSettings() {
    storage.write('settings', settings);
    render.resize();
    audio.levels();
    $('sound').innerHTML = icon(settings.mute ? 'mute' : 'sound');
  }
  function single() {
    state('single');
    const save = storage.read('save', null);
    const milestone = save?.flight
      ? ' · Verladestege'
      : save?.area === 1 && Array.isArray(save.defended)
        ? ' · ' + save.defended.length + '/3 Schleusen'
        : '';
    panel.innerHTML =
      '<small>Operation Katzenkalypse</small><h2>Kampagne</h2><img class="portrait" src="../assets/cast/ted.webp" alt="General Ted">' +
      '<p>General Ted wird aus dem Mittagsschlaf gerissen. Ausserirdische haben das gesamte Nassfutter der Erde gestohlen. Auch seinen persönlichen Vorrat. Ted erklärt ihnen den Krieg.</p>' +
      '<p>Martin übernimmt den Funk, Diana die Luftunterstützung und Lara die ausserirdische Technik. Ted übernimmt den Rest.</p>' +
      (save
        ? '<h3>Kontrollpunkt　' + pad(save.id + 1) + '　•　' + missions[save.id].areas[save.area] + milestone + '</h3>'
        : '') +
      actions(
        save ? button('continue', 'Fortsetzen', 'go') : '',
        button('brief-0', 'Neues Spiel', save ? '' : 'go'),
        button('lab', 'Training'),
        backButton,
      );
  }
  function campaign() {
    state('campaign');
    const cleared = storage.read('victories', []);
    panel.innerHTML =
      '<small>Einsatz wählen</small><h2>Kapitelwahl</h2><div class="list">' +
      missions
        .map((m) => button('brief-' + m.id, pad(m.id + 1) + '　' + m.name + (cleared.includes(m.id) ? '　✓' : '')))
        .join('') +
      '</div>' +
      actions(backButton);
  }
  function brief(id) {
    missionId = id;
    const m = missions[id];
    state('brief');
    panel.innerHTML =
      '<small>Mission ' +
      pad(id + 1) +
      ' / 08　 //　 ' +
      m.place +
      '</small><h2>' +
      m.name +
      '</h2><img class="portrait" src="../assets/cast/' +
      ['martin', 'diana', 'lara'][id % 3] +
      '.webp" alt="Funk">' +
      '<p>' +
      m.intro +
      '</p><h3>' +
      m.areas.join('　›　') +
      '</h3><p>Halte Ausschau nach offenen Toren. H oder T.E.D.-NET zeigt dir die Richtung. E bedient Siegel und Maschinen. Rote Generatoren musst du zerschiessen. Q öffnet das Arsenal.</p>' +
      '<p>' +
      (mobile
        ? 'Links laufen, rechts wischen. Waffe öffnet das Arsenal. Das Flugzeug ruft Diana.'
        : 'WASD laufen · Maus zielen · Links feuern · Rechts verstärken · Leertaste springen · F Luftschlag · Tab Karte') +
      '</p>' +
      (storage.read('save', null) ? '<p>Der Start ersetzt den bisherigen Kontrollpunkt.</p>' : '') +
      actions(button('launch', 'Einsatz starten', 'go'), backButton);
  }
  function survival() {
    state('survival');
    panel.innerHTML =
      '<h2>Überleben</h2><p>Alle Waffen. Jede fünfte Welle bringt einen Boss. Wähle deinen Schauplatz.</p><div class="list">' +
      missions.map((m) => button('endless-' + m.id, m.place)).join('') +
      '</div>' +
      actions(backButton);
  }
  function result() {
    const g = app.g,
      won = g.status === 'won',
      final = g.id === 7 && g.mode === 'campaign' && won;
    if (g.demo) return home();
    state('result');
    storage.record(g);
    if (won && g.mode === 'campaign') {
      storage.write('victories', [...new Set([...storage.read('victories', []), g.id])]);
      storage.write('save', null);
    }
    panel.innerHTML =
      '<small>' +
      labels[g.mode] +
      '　 //　 ' +
      g.map.m.place +
      '</small><h2>' +
      (final ? 'Nassfutter gerettet' : won ? 'Einsatz geschafft' : 'Neues Leben?') +
      '</h2>' +
      '<p>' +
      (won
        ? g.mode === 'rush'
          ? 'Sieben Bosse, sieben leere Chefsessel.'
          : g.map.m.outro
        : g.loss || 'Ted braucht eine kurze Katzenwäsche.') +
      '</p>' +
      stats(g) +
      actions(
        won && g.mode === 'campaign' && !final ? button('brief-' + (g.id + 1), 'Nächste Mission', 'go') : '',
        button('retry', !won && g.save ? 'Zum Kontrollpunkt' : 'Noch einmal'),
        button('home', 'Hauptmenü'),
      );
  }
  function stats(g) {
    return (
      '<h3>★ ' +
      g.score +
      '　 /　 ' +
      ST.time(g.time) +
      '</h3><p>' +
      g.kills +
      ' Abschüsse　 ·　 Beste Serie ' +
      g.best +
      '　 ·　 ' +
      g.shots +
      ' Schüsse　 ·　 ' +
      g.map.rooms.filter((r) => r.found).length +
      '/5 Geheimnisse</p>'
    );
  }
  function scores() {
    state('scores');
    const data = storage.read('scores', []).filter((e) => e.mode === scoreMode);
    panel.innerHTML =
      '<small>Auf diesem Gerät</small><h2>Bestenlisten</h2>' +
      actions(
        ...['campaign', 'survival', 'rush'].map((k) => button('ranking-' + k, labels[k], scoreMode === k ? 'on' : '')),
      ) +
      (data.length
        ? data
            .map(
              (d, i) =>
                '<p class="row"><b>' +
                pad(i + 1) +
                '　' +
                missions[d.id].place +
                '</b><span>Welle ' +
                d.round +
                '　 /　 ' +
                ST.time(d.time) +
                '　 /　 ★ ' +
                d.score +
                '</span></p>',
            )
            .join('')
        : '<p>Noch kein abgeschlossener Einsatz.</p>') +
      actions(backButton);
  }
  const tabs = ['Auftrag', 'Karte', 'Gegner', 'Waffen', 'Dokumente', 'Statistik', 'Funk'];
  function net() {
    pausedFromNet = app.screen === 'pause';
    page = 0;
    index = 0;
    state('net');
    netPage();
  }
  function netPage() {
    if (app.g) app.g.guideUntil = app.g.time + 6;
    const g = app.g,
      m = g?.map.m,
      items = page === 2 ? types : weapons;
    let content = '';
    if (page === 0)
      content =
        '<h3>' +
        m.name +
        '</h3><p>' +
        m.intro +
        '</p><h3>' +
        ST.objective(g) +
        '</h3><p>' +
        m.areas.join('　›　') +
        '</p><p>' +
        ST.help(g) +
        '</p>';
    if (page === 1) content = ST.mapView(g);
    if (page === 2 || page === 3) {
      index = (index + items.length) % items.length;
      const a = items[index];
      content =
        '<canvas id="preview"></canvas><div class="row">' +
        button('prev', '◀') +
        '<h3>' +
        pad(index + 1) +
        ' / ' +
        items.length +
        '　' +
        a.name +
        '</h3>' +
        button('next', '▶') +
        '</div><p>' +
        a.info +
        '</p><small>' +
        (page === 2
          ? a.family + '　 ·　 ' + a.hp + ' LP'
          : a.damage + ' × ' + a.pellets + ' Schaden　 ·　 ' + (ST.ammo[a.pool] || 'Unbegrenzt')) +
        '</small>';
      render.show(page === 2 ? 'enemy' : 'weapon', index);
    }
    if (page === 4) {
      if (g)
        content =
          g.map.rooms
            .filter((r) => r.found)
            .map((r) => '<h3>' + r.name + '</h3><p>' + r.report + '</p>')
            .join('') || '<p>Untersuche die Seitenwände. Eine geprägte Pfote verrät den Eingang.</p>';
      else {
        const finds = storage.read('finds', {}),
          save = storage.read('save', null);
        content = missions
          .map((m) => {
            const seen = new Set(finds[m.id] || []);
            if (save?.id === m.id)
              save.rooms.forEach((r, j) => {
                if (r[1]) seen.add(j);
              });
            return (
              '<h3>' +
              m.name +
              '　' +
              seen.size +
              '/5</h3><p>' +
              ST.finds[m.id].map((name, j) => (seen.has(j) ? name : '—')).join('　·　') +
              '</p>'
            );
          })
          .join('');
      }
    }
    if (page === 5) content = stats(g);
    if (page === 6)
      content =
        '<div class="messages">' +
        g.log
          .slice()
          .reverse()
          .map(
            (a) =>
              '<p><img src="../assets/cast/' +
              ST.escapeText(a.who) +
              '.webp" alt="">' +
              ST.escapeText(a.who.toUpperCase()) +
              '　' +
              ST.escapeText(a.text) +
              '</p>',
          )
          .join('') +
        '</div>';
    panel.innerHTML =
      '<h2>T.E.D.-NET</h2><small>Taktisches Einsatz- und Dosen-Navigations-Erfassungs-Terminal</small><div class="tabs">' +
      tabs
        .map((s, i) =>
          g || [2, 3, 4].includes(i)
            ? button('tab-' + i, i === 4 && !g ? 'Geheimnisse' : s, i === page ? 'on' : '')
            : '',
        )
        .join('') +
      '</div>' +
      content +
      actions(backButton);
  }
  function dispatch(cmd) {
    audio.unlock();
    event('menu');
    const [a, arg] = cmd.split('-'),
      n = Number(arg);
    switch (a) {
      case 'single':
        single();
        break;
      case 'campaign':
        campaign();
        break;
      case 'brief':
        brief(n);
        break;
      case 'launch':
        start('campaign', missionId);
        break;
      case 'continue':
        start('campaign', 0, storage.read('save'));
        break;
      case 'survival':
        survival();
        break;
      case 'endless':
        start('survival', n);
        break;
      case 'rush':
        start('rush', 7);
        break;
      case 'lab':
        start('lab', 2);
        break;
      case 'options':
        options();
        break;
      case 'ranking':
        scoreMode = arg;
        scores();
        break;
      case 'scores':
        scores();
        break;
      case 'home':
        home();
        break;
      case 'archive':
        pausedFromNet = false;
        page = n;
        index = 0;
        state('net');
        netPage();
        break;
      case 'net':
        net();
        break;
      case 'tab':
        page = n;
        index = page === 3 && app.g ? app.g.p.weapon : 0;
        netPage();
        break;
      case 'prev':
      case 'next':
        index += a === 'next' ? 1 : -1;
        netPage();
        break;
      case 'equip':
        ST.equip(app.g, n);
        resume();
        break;
      case 'resume':
        resume();
        break;
      case 'retry':
        start(app.g.mode, app.g.id, app.g.status === 'won' ? null : app.g.save);
        break;
      case 'back':
        back();
        break;
    }
  }
  menu.innerHTML = modes
    .map(([i, name, k]) =>
      k === 'back' ? '<a href="../index.html#spiele">' + icon(i) + name + '</a>' : button(k, icon(i) + name),
    )
    .join('');
  [...menu.children].forEach((b, i) => {
    b.onpointerenter = () => select(i);
    b.onfocus = () => select(i, false);
  });
  for (const el of [menu, panel])
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cmd]');
      if (b) dispatch(b.dataset.cmd);
    });
  $('sound').onclick = () => {
    audio.unlock();
    settings.mute = !settings.mute;
    saveSettings();
    event('menu');
  };
  $('full').innerHTML = icon('full');
  $('full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
  addEventListener('resize', render.resize);
  function frame(ms) {
    const elapsed = Math.max(0, (ms - last) / 1000);
    if (document.hidden) {
      last = ms;
      requestAnimationFrame(frame);
      return;
    }
    const running = app.screen === 'play',
      menuScene = !app.g;
    if (elapsed < (running ? 0.0065 : 0.03)) {
      requestAnimationFrame(frame);
      return;
    }
    last = ms;
    const dt = Math.min(0.09, elapsed);
    clock += dt;
    const g = app.g;
    audio.tick(g, !menuScene && !running);
    if (app.screen === 'home') {
      idle += elapsed;
      if (idle >= 48) {
        start('survival', 2, null, true);
        requestAnimationFrame(frame);
        return;
      }
      if (clock > quipUntil) $('quip').textContent = '';
      if (idle > 10 && clock > quipUntil + 9) {
        $('quip').textContent = '«' + ST.lines.start[quote++ % 8] + '»';
        quipUntil = clock + 3.4;
      }
    }
    if (running) {
      const steps = Math.ceil(dt * 90);
      for (let j = 0; j < steps; j++) {
        const delta = dt / steps;
        ST.update(g, g.demo ? ST.demoInput(g, delta) : controls.read(delta), delta);
        if (g.status !== 'play') break;
      }
      ST.hud(g, settings);
      if (g.status !== 'play') result();
      else if (g.demo && g.time > 29) home();
      {
        perfTime += elapsed;
        frames++;
        if (perfTime > 2) {
          const fps = frames / perfTime;
          let next = ratio;
          if (fps < 43) next = Math.max(0.63, ratio - 0.12);
          else if (fps > 57) next = Math.min(mobile ? 1 : 1.25, ratio + 0.06);
          if (!settings.quality && next !== ratio) render.adapt((ratio = next));
          g.limit = mobile
            ? ST.clamp(g.limit + (fps < 35 ? -8 : fps > 52 ? 4 : 0), 32, 96)
            : ST.clamp(g.limit + (fps < 37 ? -25 : fps > 54 ? 20 : 0), 100, 300);
          frames = perfTime = 0;
        }
      }
    }
    if (running || menuScene) render.draw(dt, clock);
    if (app.screen === 'net' && $('preview')) {
      const cv = $('preview'),
        box = cv.getBoundingClientRect(),
        src = $('world'),
        s = src.width / innerWidth;
      render.previewFrame(box, clock);
      if (cv.width !== Math.floor(box.width * s)) cv.width = Math.floor(box.width * s);
      if (cv.height !== Math.floor(box.height * s)) cv.height = Math.floor(box.height * s);
      cv.getContext('2d').drawImage(src, box.left * s, box.top * s, cv.width, cv.height, 0, 0, cv.width, cv.height);
    }
    requestAnimationFrame(frame);
  }
  if (new URLSearchParams(location.search).has('test')) window.seriousTed = Object.assign(app, { render, start });
  saveSettings();
  home();
  $('loading').hidden = true;
  last = performance.now();
  requestAnimationFrame(frame);
})();

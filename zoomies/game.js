(() => {
  'use strict';
  const Z = globalThis.Zoomies,
    $ = (id) => document.getElementById(id),
    canvas = $('stage'),
    titleBrush = Z.brush($('sprint').getContext('2d')),
    b = Z.brush(canvas.getContext('2d', { alpha: false }));
  const clock = new Z.Clock(),
    sound = new Z.Sound(),
    keys = new Set(),
    held = new Map(),
    pressed = new Set();
  const pads = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    Space: 'jump',
    ArrowUp: 'jump',
    KeyW: 'jump',
    KeyS: 'down',
    ArrowDown: 'down',
    ShiftLeft: 'dash',
    ShiftRight: 'dash',
    KeyE: 'zoom',
  };
  const modeNames = {
    campaign: 'Kampagne',
    time: 'Zeitrennen',
    damage: 'Schadensjagd',
    endless: 'Endlos-Zoomies',
    rush: 'Boss-Rush',
    training: 'Training',
  };
  let storage;
  try {
    storage = localStorage;
  } catch {}
  const coarse = matchMedia('(pointer:coarse)'),
    save = Z.read(storage, false);
  const clockText = (s) => {
    const ticks = Math.round(s * 100);
    return (
      String(Math.floor(ticks / 6000)).padStart(2, '0') +
      ':' +
      ((ticks % 6000) / 100).toFixed(2).padStart(5, '0')
    );
  };
  const digits = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  const francs = (n) => 'CHF ' + digits(n);
  const number = (id) => 1 + (id >> 2) + '–' + (1 + (id % 4));
  const rank = (n) => '🐾'.repeat(n);
  const btn = (id, label, hot = false) =>
    '<button id="' + id + '" class="' + (hot ? 'primary' : '') + '">' + label + '</button>';
  let W,
    H,
    state = 'home',
    m,
    cam,
    fx,
    ghost,
    stageTime = 0,
    last = 0,
    rush = [],
    rushTime = 0,
    rushStats,
    previousPad = {},
    filmBeat = -1,
    finishResult;
  let until = 0,
    messageUntil = 0,
    nextLine = 0,
    dialogBack,
    previews = [],
    previewAt = -1;
  const counters = {};
  function setup() {
    sound.setMusic(save.music);
    sound.setEffects(save.effects);
    document.body.classList.toggle('touch', save.touch || coarse.matches);
    document.body.classList.toggle('still', !!save.reduced);
  }
  function persist() {
    if (!Z.write(storage, save)) warning();
  }
  function warning() {
    $('status').textContent = 'Speicher nicht verfügbar. Fortschritt gilt für diese Sitzung.';
    $('status').hidden = false;
  }
  function resize() {
    W = innerWidth;
    H = innerHeight;
    // Keep the playfield on a consistent arcade pixel grid, with crisp DOM type.
    const d = Math.min(devicePixelRatio || 1, 1.5, 1024 / W, 960 / H);
    canvas.width = Math.round(W * d);
    canvas.height = Math.round(H * d);
    b.c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    b.c.lineJoin = b.c.lineCap = 'round';
  }
  function release() {
    keys.clear();
    held.clear();
    pressed.clear();
    for (const el of document.querySelectorAll('.held')) el.classList.remove('held');
  }
  function screen(s) {
    state = s;
    previews = [];
    previewAt = -1;
    stageTime = 0;
    release();
    clock.rest = 0;
    $('home').inert = s !== 'home';
    $('home').hidden = s !== 'home' && !(s === 'menu' && !m);
    $('overlay').hidden = s !== 'menu';
    $('hud').hidden = s !== 'play';
    $('skip').hidden = s !== 'intro' && s !== 'ending';
    canvas.hidden = s === 'home' || (s === 'menu' && !m);
    sound.running = s === 'play';
    sound.pause(s === 'menu' || s === 'home');
  }
  function home() {
    screen('home');
    m = null;
    $('start').textContent = save.unlocked ? 'Weiter · ' + number(save.unlocked) : 'Kampagne starten';
  }
  function dialog(title, content, handlers, returnTo = home) {
    screen('menu');
    dialogBack = returnTo;
    $('dialog').classList.toggle('compact', title === 'Pause');
    $('dialog').innerHTML = '<h1 id="heading">' + title + '</h1>' + content;
    previews = [...$('dialog').querySelectorAll('canvas[data-ted]')].map((el) => ({
      b: Z.brush(el.getContext('2d')),
      pose: el.dataset.ted,
      skin: Number(el.dataset.skin ?? save.skin),
    }));
    preview(0);
    for (const [id, fn] of Object.entries(handlers)) $(id).onclick = fn;
    $('dialog').scrollTop = 0;
    $('dialog').querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
  }
  const miniature = (pose, skin = save.skin) =>
    '<canvas width="240" height="136" aria-hidden="true" data-ted="' +
    pose +
    '" data-skin="' +
    skin +
    '"></canvas>';
  function preview(t) {
    if (!previews.length || t < previewAt) return;
    previewAt = t + (save.reduced ? 0.5 : 1 / 24);
    for (const { b, pose, skin } of previews) {
      const active = pose === 'coat' && skin === save.skin;
      const now = save.reduced ? 0 : t;
      const phase = now % 6.5;
      const running = active && phase > 2 && phase < 4;
      b.c.clearRect(0, 0, 240, 136);
      Z.ted(
        b,
        {
          x: 134,
          y: 124,
          rail: true,
          face: 1,
          angle: 0,
          v: running ? 510 : 0,
          steps: running ? (phase - 2) * 510 : 0,
          idle: active && phase >= 4 ? 3.54 + phase - 4 : 0,
          finish: pose === 'prize',
        },
        pose === 'prize' ? now + 1.2 : now,
        save.outfit ? 1.85 : 2.06,
        skin,
        { outfit: save.outfit },
      );
    }
  }
  function options(returnTo) {
    const fields = {
      music: 'Musik',
      effects: 'Geräusche',
      voices: 'Kommentare',
      reduced: 'Weniger Bewegung',
      touch: 'Touch-Tasten immer zeigen',
      ghost: 'Geist im Zeitrennen',
    };
    dialog(
      'Steuerung & Optionen',
      '<p>A / D oder Pfeiltasten zum Laufen. Leertaste, W oder ↑ zum Springen, für hohe Sprünge halten. S oder ↓ zum Rollen. Shift für Dash, E für Zoomies, Esc für Pause.</p>' +
        '<p>Für einen Sprint im Stand ducken und Sprung halten. Zum Start loslassen. An der Leine Sprung halten und zum Absprung lösen.</p>' +
        '<p>Über türkise Pfeile laufen, über goldene rollen. Für einen Sternflug alle drei Sterne in einem Sprung treffen. Das gibt 750 Extrapunkte und füllt die Zoomies-Anzeige schneller.</p>' +
        '<p>An den beiden Wegweisern mit Sprung nach oben oder Rolle nach unten abbiegen. Ohne Eingabe bleibt Ted auf dem aktuellen Weg. Für die nächste Wahl erneut drücken.</p>' +
        '<p>An der Tempoweiche mit Dash nach oben, im Lauf zum Katapult oder mit einer Rolle ins Versteck. Ein Goldfischli schützt vor einem Treffer und öffnet den Bonustunnel. Ein Looping ohne Patzer öffnet ihn ebenfalls.</p>' +
        '<p>Gamepad mit Steuerkreuz oder Stick, A für Sprung, B für Rolle, X für Dash, Y für Zoomies und Start für Pause.</p>' +
        Object.entries(fields)
          .map(
            ([key, label]) =>
              '<label>' +
              label +
              '<input type="checkbox" id="' +
              key +
              'Opt" ' +
              (save[key] ? 'checked' : '') +
              '></label>',
          )
          .join('') +
        btn('back', 'Zurück', true),
      { back: returnTo },
      returnTo,
    );
    for (const key of Object.keys(fields))
      $(key + 'Opt').onchange = (e) => {
        save[key] = e.target.checked;
        persist();
        setup();
      };
  }
  function unlockedBosses() {
    return Z.levels.filter((l) => l.id % 4 === 3 && l.id <= save.unlocked);
  }
  function closet() {
    function change(d) {
      save.outfit = (save.outfit + Z.outfits.length + d) % Z.outfits.length;
      persist();
      closet();
      $(d > 0 ? 'nextOutfit' : 'prevOutfit').focus({ preventScroll: true });
    }
    const handlers = { back: home, prevOutfit: () => change(-1), nextOutfit: () => change(1) };
    const rows = Z.wardrobe(save).map(([name, open, goal], i) => {
      handlers['skin' + i] = () => {
        save.skin = i;
        persist();
        closet();
      };
      return (
        '<button class="coat" id="skin' +
        i +
        '" ' +
        (open ? '' : 'disabled') +
        '>' +
        miniature('coat', i) +
        '<span>' +
        name +
        '<small>' +
        (i === save.skin ? 'Aktiv' : open ? 'Auswählen' : goal) +
        '</small></span></button>'
      );
    });
    const accessories =
      '<div class="accessories">' +
      '<button id="prevOutfit" aria-label="Voriges Kostüm">◀</button>' +
      '<b aria-live="polite">' +
      Z.outfits[save.outfit] +
      '</b>' +
      '<button id="nextOutfit" aria-label="Nächstes Kostüm">▶</button></div>';
    dialog('Teds Fell', accessories + rows.join('') + btn('back', 'Hauptmenü'), handlers);
  }
  function modes() {
    const count = unlockedBosses().length;
    dialog(
      'Spielmodi',
      btn('campaign', 'Kampagne', true) +
        btn('trial', 'Zeitrennen<small>Gegen deine persönliche Bestzeit</small>') +
        btn('damage', 'Schadensjagd<small>Wie teuer wird Teds Ausflug?</small>') +
        btn('scatter', 'Endlos · Alles verlieren<small>Treffer leeren den Vorrat. Fang bis zu 16 Fischlis auf! · ' + save.scatter + ' m</small>') +
        btn('endless', 'Endlos-Zoomies<small>Bestweite · ' + save.endless + ' m</small>') +
        '<button id="rush" ' +
        (!count ? 'disabled' : '') +
        '>Boss-Rush<small>' +
        (count ? count + ' Begegnungen' : 'Ab Level 1–4') +
        '</small></button>' +
        btn('training', 'Trainingsraum<small>Alle Manöver ohne Schaden üben</small>') +
        btn('back', 'Zurück'),
      {
        campaign: () => select('campaign'),
        trial: () => select('time'),
        damage: () => select('damage'),
        scatter: () => start(0, 'endless', true),
        endless: () => start(0, 'endless'),
        rush: () => {
          rush = unlockedBosses().map((l) => l.id);
          rushTime = 0;
          rushStats = { fish: 0, gold: 0, damage: 0, points: 0, peak: 0, bill: {} };
          start(rush.shift(), 'rush');
        },
        training: () => start(-1, 'training'),
        back: home,
      },
    );
  }
  function select(mode, world = save.unlocked >> 2) {
    const items = Z.levels.slice(world * 4, world * 4 + 4),
      handlers = {
        back: modes,
        prev: () => select(mode, (world + 7) % 8),
        next: () => select(mode, (world + 1) % 8),
      };
    const theme = Z.worlds[world];
    let content =
      '<div class="row">' +
      btn('prev', 'Vorige') +
      '<b>Welt ' +
      (world + 1) +
      ' / 8</b>' +
      btn('next', 'Nächste') +
      '</div><h2>' +
      Z.worlds[world].name +
      '</h2>';
    const nodes = Z.worlds.map((v, i) => {
      handlers['world' + i] = () => select(mode, i);
      return (
        '<button title="' +
        v.name +
        '" aria-label="Welt ' +
        (i + 1) +
        ' · ' +
        v.name +
        '" id="world' +
        i +
        '" class="' +
        (i === world ? 'current' : i * 4 > save.unlocked ? 'closed' : '') +
        '" style="--alt:' +
        [29, 53, 36, 62, 48, 25, 43, 65][i] +
        '%">' +
        (i === world ? miniature('map') : '') +
        (i + 1) +
        '</button>'
      );
    });
    content +=
      '<div class="atlas" style="--edge:' +
      theme.accent +
      ';background-image:linear-gradient(#13103938,#050b235e),url(worlds' +
      (world >> 2) +
      '.webp);background-position:' +
      (world % 2) * 100 +
      '% ' +
      ((world >> 1) % 2) * 100 +
      '%">' +
      '<svg viewBox="0 0 800 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="50,29 150,53 250,36 350,62 450,48 550,25 650,43 750,65"/></svg>' +
      nodes.join('') +
      '</div>';
    for (const l of items) {
      const e = save.entries[l.id],
        locked = l.id > save.unlocked;
      const label = locked
        ? 'Noch gesperrt'
        : (mode === 'damage'
            ? francs(e?.damage || 0) + ' / ' + digits(l.damageGoal)
            : (e?.[mode] ? clockText(e[mode]) : 'Keine Zeit') +
              (e?.momentum?.[mode] ? ' · Vor dem Ausbau ' + clockText(e.momentum[mode]) : '') +
              (e?.classic?.[mode] ? ' · Früher ' + clockText(e.classic[mode]) : '')) +
          ((mode === 'damage' ? e?.chaosMedal : e?.medal)
            ? ' · ' + Z.medals[mode === 'damage' ? e.chaosMedal : e.medal]
            : '') +
          (e?.photo ? ' · Foto' : '') +
          (e?.yarn ? ' · Wolle' : '') +
          ' · Wege ' +
          (e?.routes?.length || 0) +
          '/' +
          Z.routeKeys(l.id).length;
      content +=
        '<button id="go' +
        l.id +
        '" class="entry" ' +
        (locked ? 'disabled' : '') +
        '><span>' +
        number(l.id) +
        '</span><span>' +
        l.name +
        '<small>' +
        label +
        '</small></span><b>' +
        rank(e?.paws || 0) +
        '</b></button>';
      handlers['go' + l.id] = () => brief(l.id, mode);
    }
    dialog(modeNames[mode], content + btn('back', 'Spielmodi'), handlers, modes);
  }
  function challenge(l, mode = 'campaign') {
    if (mode === 'endless')
      return 'Mit Schwung fliegt Ted zum Goldfischli. Rolle vor der Rampe für die untere Fischlispur.';
    if (mode === 'damage')
      return (
        'Ramme Möbel und Geschirr. Rolle unter dem Bonustunnel durch.<br>Bronze ' +
        francs(l.damageGoal) +
        ' · Silber ' +
        francs(Math.ceil(l.damageGoal * 1.15)) +
        ' · Gold ' +
        francs(Math.ceil(l.damageGoal * 1.38))
      );
    const [name, n] = l.challenge;
    return (
      'Ziel erreichen · Unter ' +
      l.par +
      ' s · ' +
      (n ? n + ' × ' : '') +
      (name === 'ZOOM' ? 'Buchstaben' : name)
    );
  }
  function taskHint(level) {
    const task = level.task;
    return task ? '<p><b class="hint">Freiwillig · ' + task.name + '</b><br>' + task.hint + '</p>' : '';
  }
  function brief(id, mode) {
    const l = Z.levels[id],
      reopen = () => select(mode, l.world);
    dialog(
      l.name,
      '<p>' +
        number(id) +
        ' · ' +
        Z.worlds[l.world].name +
        '</p><p>' +
        challenge(l, mode) +
        '</p>' +
        taskHint(l) +
        (id === 1
          ? '<p>Nach dem Wandlauf kommt der Couchtisch. Tippe auf den goldenen Pfeilen auf Rollen. Ted bleibt bis zur anderen Seite eingerollt.</p>'
          : '') +
        '<p>Am Wegweiser mit Sprung nach oben oder mit Rolle nach unten abbiegen. Ohne Eingabe bleibt Ted auf seiner Spur. Am zweiten Schild kannst du erneut wechseln.</p>' +
        '<p class="hint">' +
        Z.shortcuts[l.world] +
        ' · Dash für oben, Rolle fürs Versteck</p>' +
        (mode !== 'damage'
          ? '<p>Gold für die Richtzeit mit Goldfischli, ohne Treffer, Absturz oder Neustart.</p>'
          : '') +
        (id % 4 === 3 ? '<h2>' + Z.worlds[l.world].boss + '</h2><p>' + Z.worlds[l.world].tip + '</p>' : '') +
        btn('go', 'Los!', true) +
        btn('back', 'Levelwahl'),
      { go: () => start(id, mode), back: reopen },
      reopen,
    );
  }
  function notice(label, duration = 1.5) {
    $('notice').textContent = label;
    until = m.time + duration;
  }
  function event(name, data, race) {
    sound.cue(name, data, race.p);
    const { p, time } = race;
    if (name === 'land' && !save.reduced) fx.land(p);
    if (name === 'boost') {
      fx.burst(p.x, p.y - 6, save.reduced ? 2 : 10, data.roll ? Z.gold : Z.mint);
      if (time >= until) notice(data.roll ? 'Rollbooster!' : 'Booster!', 0.56);
    }
    if (name === 'star') fx.burst(data.x, data.y, save.reduced ? 2 : 8, '#ff93fd');
    if (name === 'flight') notice('Sternflug!  +750', 0.85);
    if (
      [
        'fish',
        'gold',
        'bonus',
        'guard',
        'c',
        'n',
        'break',
        'hurt',
        'target',
        'zoom',
        'bounce',
        'finish',
        'loop',
      ].includes(name)
    )
      fx.burst(
        name === 'fish' && data ? data.x : p.x,
        name === 'fish' && data ? data.y : p.y - 24,
        save.reduced ? 2 : name === 'fish' ? 4 : 16,
        name === 'hurt' ? Z.red : name === 'zoom' || name === 'fish' ? Z.mint : Z.gold,
      );
    if (name === 'impact') {
      fx.burst(data.x, data.y, 22, Z.gold);
      sound.cue('break');
    }
    if (name === 'reset') {
      cam = {};
      fx = new Z.Effects();
      notice(data + ' · Neustart', 1.65);
    }
    if (name === 'damage') notice(data.label + '  +' + francs(data.value), 0.85);
    if (name === 'gold') notice('Goldfischli · Schutz aktiv');
    if (name === 'guard') notice('Geschützt! Fischli behalten');
    if (name === 'bonus') notice('Bonus · Dosenexpress!');
    if (name === 'zoom') notice('Ted hat die Zoomies!', 1.8);
    if (name === 'ready') notice('Zoomies bereit · E');
    if (name === 'check') notice('Checkpoint', 0.86);
    if (name === 'loop') notice('Looping! +19', 0.7);
    if (name === 'p') notice('Erinnerungsfoto!');
    if (name === 'y') notice('Wollknäuel!');
    if (name === 'n') notice('Katzenminze!');
    if (name === 'escape') notice('Entwischt!');
    if (name === 'bump' && data.kind !== 'gate') notice('Dash oder Sprung');
    if (name === 'M' && race.letters.every(Boolean)) notice('Z O O M !');
    if (name === 'finish') {
      finishResult = Z.result(storage, save, race);
      if (!finishResult.saved) warning();
      screen('finish');
      sound.pause(false);
    }
    const key =
      name === 'damage' ? data.name : name === 'bounce' && p.ignore?.kind === 'branch' ? 'launch' : name;
    const lines = Z.lines[key];
    if (lines && save.voices && time >= nextLine && (!race.boss || race.boss.won)) {
      const n = counters[key] ?? (race.level.id + 1) % lines.length;
      const line = lines[n],
        who = { T: 'ted', M: 'martin', D: 'diana', L: 'lara' }[line[0]];
      counters[key] = (n + 1) % lines.length;
      $('speech').firstElementChild.src = '../assets/cast/' + who + '.webp';
      $('speech').lastElementChild.textContent = line.slice(1);
      messageUntil = time + 2.32;
      nextLine = time + 5.1;
    }
  }
  function start(id, mode = 'campaign', scatter = false) {
    sound.unlock();
    sound.pause(false);
    sound.barStep = 0;
    sound.turbo = false;
    const l = id === -1 ? Z.training : Z.levels[id];
    const level = mode === 'rush' ? { ...l, score: 'B90 ! boss' } : l;
    m = new Z.Race(level, mode, event);
    m.loseAll = scatter;
    if (m.map.table) Z.panorama(m.map.table.name);
    for (const scene of m.map.branch?.scenes || []) Z.panorama(scene.name);
    m.skin = save.skin;
    m.outfit = save.outfit;
    cam = {};
    fx = new Z.Effects();
    ghost = mode === 'time' ? Z.ghost(storage, save, id) : null;
    sound.world = level.world;
    filmBeat = -1;
    messageUntil = 0;
    nextLine = 1.1;
    $('level').textContent =
      (id >= 0 && mode !== 'endless' ? number(id) + ' · ' : '') +
      (scatter ? 'Alles verlieren' : mode === 'endless' ? modeNames.endless : l.name);
    const card = $('introCard');
    card.firstElementChild.textContent =
      mode === 'damage'
        ? francs(l.damageGoal) + ' · Schadensjagd'
        : mode === 'rush'
          ? m.map.theme.boss
          : modeNames[mode] + ' · ' + m.map.theme.name;
    card.lastElementChild.textContent =
      mode === 'rush' ? m.map.theme.tip : mode === 'endless' ? 'Mit Schwung auf die Hochbahn' : l.name;
    card.style.setProperty('--edge', m.map.theme.accent);
    notice('', 0);
    screen(id === 0 && mode === 'campaign' ? 'intro' : 'play');
    updateHud();
  }
  function skip() {
    if (state === 'intro') screen('play');
    else if (state === 'ending') credits();
  }
  function resume() {
    screen('play');
    sound.unlock();
  }
  function pause() {
    if (!m) return;
    if (m.mode === 'endless') Z.result(storage, save, m);
    dialog(
      'Pause',
      '<h2>' +
        (m.loseAll ? 'Alles verlieren' : m.mode === 'endless' ? modeNames.endless : m.level.name) +
        '</h2><p>' +
        challenge(m.level, m.mode) +
        '</p>' +
        (m.level.task
          ? taskHint(m.level)
          : m.map.branch
            ? '<p>Abzweigungen · Sprung nach oben, Rolle nach unten. Für die nächste Abzweigung die Taste erneut drücken.</p>'
            : '') +
        btn('resume', 'Weiter', true) +
        btn('retry', 'Neu starten') +
        btn('config', 'Steuerung & Optionen') +
        btn('quit', 'Hauptmenü'),
      { resume, retry: () => start(m.level.id, m.mode, m.loseAll), config: () => options(pause), quit: home },
      resume,
    );
  }
  function receipt(race, seconds) {
    const { fish, gold, points, damage, bill, peak } = race;
    const item = (title, value) => '<div><span>' + title + '</span><b>' + value + '</b></div>';
    const lines = Object.entries(bill)
      .map(([name, n]) => n + ' × ' + name)
      .join(' · ');
    return (
      '<div class="receipt">' +
      miniature('prize') +
      item('Streckenzeit', clockText(seconds)) +
      (race.map?.branch ? item('Dein Weg', Z.branchName(race.map.branch)) : '') +
      item('Gesammelte Fischli', fish + ' · ' + gold + ' Gold') +
      item('Höchsttempo', Math.round(peak / 10) + ' km/h') +
      item('Punkte', digits(points)) +
      (race.stats?.boosts ? item('Booster', race.stats.boosts) : '') +
      (race.stats?.stars ? item('Sterne · Sternflüge', race.stats.stars + ' · ' + race.stats.flights) : '') +
      item('Sachschaden', francs(damage)) +
      item('Martin informiert', damage ? 'Ja' : 'Nein') +
      '</div>' +
      (lines ? '<p class="inventory">' + lines + '</p>' : '') +
      (finishResult.unlocked.length ? '<h2>Neu · ' + finishResult.unlocked.join(' & ') + '</h2>' : '') +
      (finishResult.ghostFailed ? '<p>Geist konnte nicht gespeichert werden.</p>' : '')
    );
  }
  function award() {
    const r = Z.rating(m);
    if (!['campaign', 'damage', 'time'].includes(m.mode)) return '';
    const medal = r.medal ? Z.medals[r.medal] : 'Ziel verfehlt · ' + francs(m.level.damageGoal);
    return '<h2 class="medal">' + medal + (r.clean ? ' · Fehlerfrei +5’000' : '') + '</h2>';
  }
  function credits() {
    const entries = save.entries.filter((e) => e?.campaign || e?.momentum?.campaign || e?.classic?.campaign);
    dialog(
      '03:24 Uhr',
      '<h2>Sieben ganz normale Minuten im Leben eines Katers.</h2>' +
        award() +
        receipt(m, m.time) +
        '<p>' +
        entries.length +
        '/32 Level · ' +
        entries.reduce((a, e) => a + e.paws, 0) +
        '/96 Pfoten<br>' +
        entries.filter((e) => e.photo).length +
        ' Fotos · ' +
        entries.filter((e) => e.yarn).length +
        ' Wollknäuel<br>Bestzeiten der neuen Strecken · ' +
        clockText(entries.reduce((a, e) => a + (e.campaign || 0), 0)) +
        '</p>' +
        '<p>Mit Ted als Naturgewalt, Martin als Frühaufsteher wider Willen, Diana am Steuer und Lara an der letzten Tür.</p><h2>Nassfutter Studios</h2>' +
        btn('back', 'Hauptmenü', true),
      { back: home },
    );
  }
  function results() {
    const { id } = m.level,
      mode = m.mode,
      r = Z.rating(m);
    if (mode === 'campaign' && id === 31) {
      screen('ending');
      sound.pause(false);
      return;
    }
    if (mode === 'rush') {
      rushTime += m.time;
      for (const key of ['damage', 'points', 'fish', 'gold']) rushStats[key] += m[key];
      rushStats.peak = Math.max(rushStats.peak, m.peak);
      for (const [name, n] of Object.entries(m.bill)) rushStats.bill[name] = (rushStats.bill[name] || 0) + n;
      if (rush.length) {
        start(rush.shift(), 'rush');
        return;
      }
    }
    const advance = mode === 'campaign' && id < 31;
    dialog(
      mode === 'training' ? 'Training geschafft' : mode === 'rush' ? 'Alle erwischt!' : 'Im Ziel!',
      award() +
        (m.taskDone ? '<h2 class="hint">' + m.level.task.name + ' · Geschafft!</h2>' : '') +
        (finishResult.record
          ? '<h2>' + (mode === 'damage' ? 'Neuer Sachrekord!' : 'Bestzeit!') + '</h2>'
          : '') +
        (mode === 'rush' ? receipt(rushStats, rushTime) : receipt(m, m.time)) +
        (mode === 'campaign'
          ? '<h2>' + rank(r.paws) + '</h2><p>' + challenge(m.level) + '<br>' + r.type + ' · ' + r.n + '</p>'
          : '') +
        (mode === 'rush'
          ? ''
          : '<p>' +
            m.cans +
            ' Dosen · ' +
            m.letters.filter(Boolean).length +
            '/4 Buchstaben' +
            (m.photo ? ' · Foto' : '') +
            (m.yarn ? ' · Wolle' : '') +
            '</p>') +
        '<div class="row results">' +
        (advance ? btn('next', 'Nächstes Level', true) : '') +
        (mode !== 'rush' ? btn('retry', 'Noch einmal') : '') +
        btn('back', 'Hauptmenü') +
        '</div>',
      {
        back: home,
        ...(advance ? { next: () => brief(id + 1, mode) } : {}),
        ...(mode !== 'rush' ? { retry: () => start(id, mode) } : {}),
      },
    );
  }
  function bar(el, v) {
    el.style.transform = 'scaleX(' + Z.clamp(v, 0, 1) + ')';
  }
  function label(id, value) {
    if ($(id).textContent !== value) $(id).textContent = value;
  }
  function updateHud() {
    const { p, map, boss } = m;
    label('time', m.mode === 'endless' ? Math.floor(p.x / 10) + ' m' : clockText(m.time));
    label('speed', Math.round(Math.abs(p.v) * 0.1) + ' km/h');
    label('fish', 'Fischli ' + m.fish);
    label('gold', (m.shield ? '◆ ' : '◇ ') + m.gold);
    label('peak', 'Max ' + Math.round(m.peak / 10) + ' km/h');
    label('score', digits(m.points) + ' Pkt.');
    label('cost', francs(m.damage) + (m.mode === 'damage' ? ' / ' + digits(m.level.damageGoal) : ''));
    const introEnd = map.sections[0]?.action || map.sections[0]?.type === 'Y' ? 1.08 : 1.85;
    $('introCard').hidden = m.time > introEnd;
    $('introCard').style.opacity = save.reduced ? 1 : Z.clamp((introEnd - m.time) * 3, 0, 1);
    $('introCard').style.marginLeft = save.reduced ? '0' : -60 * Math.max(0, 1 - 4 * m.time) ** 2 + 'vw';
    label('cans', 'Dose ' + m.cans);
    label('letters', m.letters.map((v, i) => (v ? 'ZOOM'[i] : '·')).join(''));
    bar($('route').firstElementChild, m.mode === 'endless' ? p.x / map.x : p.x / map.goal);
    bar($('charge'), p.zoom ? p.zoom / 6 : m.meter / 100);
    bar($('dashbar').firstElementChild, 1 - p.cooldown / 0.89);
    label(
      'power',
      p.zoom
        ? 'Zoomies · ' + p.zoom.toFixed(1) + ' s'
        : m.meter >= 100
          ? 'E · Zoomies!'
          : 'Zoomies ' + Math.floor(m.meter) + '%',
    );
    document.querySelector('[data-key=zoom]').classList.toggle('ready', m.meter >= 100);
    // At the crown Ted crosses the area normally occupied by the messages.
    const inLoop = p.rail?.kind === 'loop';
    $('notice').hidden = inLoop;
    $('speech').hidden =
      inLoop ||
      map.branch?.choosing ||
      m.time >= messageUntil ||
      !save.voices ||
      m.time < 1.85 ||
      (boss && !boss.won);
    if (m.time > until) label('notice', '');
    const active = boss && !boss.won;
    const gate =
      !active &&
      !p.passage &&
      map.boxes.some((o) => o.kind === 'gate' && p.x < o.x && o.x - p.x < Math.max(660, p.vx * 1.1));
    const roll = document.querySelector('[data-key=down]');
    const ramp = m.mode === 'endless' && map.sections.find(
      (s) => s.type === 'H' && p.x > s.x - 800 && p.x < s.lip,
    );
    const fork = map.branch?.choosing ? map.branch.prompt : '';
    roll.classList.toggle('prompt', gate || fork.includes('↓'));
    document.querySelector('[data-key=jump]').classList.toggle('prompt', fork.includes('↑'));
    $('boss').classList.toggle('junction', !!fork);
    const hint = !gate
      ? ''
      : save.touch || coarse.matches
        ? 'Roll halten!'
        : previousPad.right || previousPad.down
          ? 'B halten · Rollen'
          : 'S oder ↓ halten · Rollen';
    label(
      'boss',
      active
        ? map.theme.tip +
            '  ' +
            (m.level.world === 5
              ? (boss.deadline - m.time + boss.start).toFixed(1) + ' s'
              : [0, 1, 3, 6].includes(m.level.world)
                ? Math.round((p.x - m.bossPose().front) / 10) + ' m'
                : (m.level.world === 7 ? boss.damage : boss.count) + ' / 3')
        : ramp
          ? 'Absprung ca. ' + ramp.target + ' km/h · Dash hilft'
          : hint || (!inLoop && map.branch?.prompt) || '',
    );
  }
  function poll() {
    const pad = navigator.getGamepads?.()?.[0],
      button = (i) => pad?.buttons[i]?.pressed;
    const gp = {
      left: button(14) || pad?.axes[0] < -0.31,
      right: button(15) || pad?.axes[0] > 0.31,
      jump: button(0),
      down: button(1) || button(13),
      dash: button(2),
      zoom: button(3),
      pause: button(9),
    };
    gp.up = button(12) || pad?.axes[1] < -0.55;
    gp.navDown = button(13) || pad?.axes[1] > 0.55;
    if (state === 'menu' || state === 'home') {
      const container = state === 'menu' ? $('dialog') : $('home');
      const targets = [...container.querySelectorAll('button:not(:disabled),input,a')].filter(
        (el) => el.getClientRects().length,
      );
      const index = targets.indexOf(document.activeElement);
      const next = (gp.navDown && !previousPad.navDown) || (gp.right && !previousPad.right);
      const prev = (gp.up && !previousPad.up) || (gp.left && !previousPad.left);
      if (next || prev) targets[(index + (next ? 1 : -1) + targets.length) % targets.length]?.focus();
      if (gp.jump && !previousPad.jump) targets[Math.max(index, 0)]?.click();
      if (gp.down && !previousPad.down && state === 'menu') dialogBack();
    }
    if (gp.pause && !previousPad.pause) {
      if (state === 'play') pause();
      else if (state === 'menu') dialogBack();
      else if (state === 'home') start(save.unlocked);
    }
    if (gp.jump && !previousPad.jump && (state === 'intro' || state === 'ending')) skip();
    previousPad = gp;
    return gp;
  }
  function input(gp) {
    const touch = new Set(held.values()),
      on = (k) => keys.has(k) || touch.has(k) || pressed.has(k) || !!gp[k];
    const k = {
      dir: Number(on('right')) - Number(on('left')),
      jump: on('jump'),
      down: on('down'),
      zoom: on('zoom'),
      dash: on('dash'),
    };
    pressed.clear();
    return k;
  }
  function frame(now) {
    const dt = Math.max(0, Math.min(0.15, (now - last) / 1000));
    last = now;
    const gp = poll();
    stageTime += dt;
    if (state === 'home') {
      Z.titleRun(titleBrush, stageTime, save.skin, save.reduced, save.outfit);
    } else if (state === 'menu') {
      preview(stageTime);
    } else if (state === 'intro' || state === 'ending') {
      const end = state === 'ending';
      if (!end) {
        const beat = stageTime < 1.25 ? 0 : stageTime < 2.4 ? 1 : stageTime < 4.2 ? 2 : 3;
        if (filmBeat !== beat) {
          sound.cue(['snore', 'snore', 'wake', 'boss'][beat]);
          filmBeat = beat;
        }
      }
      Z.film(b, W, H, stageTime, end, save.skin, save.reduced, save.outfit);
      if (stageTime > (end ? 7.3 : 5.95)) skip();
    } else if (state === 'play' || state === 'finish') {
      if (state === 'play') {
        clock.advance(dt, () => {
          if (state === 'play') m.tick(input(gp));
        });
        sound.step(m.p, m.boss);
        updateHud();
      }
      Z.camera(m.p, cam, dt, W / H, save.reduced);
      Z.paint(b, m, cam, W, H, m.time + (state === 'finish' ? stageTime : 0), dt, fx, save.reduced, ghost);
      if (state === 'finish' && stageTime > 1.27) results();
    }
    requestAnimationFrame(frame);
  }
  $('start').onclick = () => start(save.unlocked);
  $('modes').onclick = modes;
  $('levels').onclick = () => select('campaign');
  $('settings').onclick = () => options(home);
  $('closet').onclick = closet;
  $('skip').onclick = skip;
  $('pause').onclick = pause;
  $('full').hidden = !document.fullscreenEnabled;
  $('full').onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  document.addEventListener('fullscreenchange', () => {
    $('full').textContent = document.fullscreenElement ? 'Fenster' : 'Vollbild';
  });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !e.repeat) {
      if (state === 'play') pause();
      else if (state === 'menu') dialogBack();
      else skip();
      return;
    }
    if ((state === 'intro' || state === 'ending') && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      skip();
      return;
    }
    if (state !== 'play') return;
    const key = pads[e.code];
    if (!key) return;
    e.preventDefault();
    if (!e.repeat) pressed.add(key);
    keys.add(key);
  });
  addEventListener('keyup', (e) => keys.delete(pads[e.code]));
  for (const el of document.querySelectorAll('[data-key]')) {
    el.onpointerdown = (e) => {
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      held.set(e.pointerId, el.dataset.key);
      pressed.add(el.dataset.key);
      el.classList.add('held');
    };
    el.onpointerup =
      el.onpointercancel =
      el.onlostpointercapture =
        (e) => {
          held.delete(e.pointerId);
          el.classList.remove('held');
        };
    el.oncontextmenu = (e) => e.preventDefault();
  }
  function inactive() {
    release();
    if (state === 'play') pause();
  }
  addEventListener('blur', inactive);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) inactive();
  });
  addEventListener('resize', resize);
  resize();
  setup();
  home();
  requestAnimationFrame(frame);
})();

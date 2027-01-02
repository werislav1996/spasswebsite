(function () {
  'use strict';
  const $ = (id) => document.getElementById(id),
    { guns, fleet, bosses, lines, maps, challenges, mods } = HeliData,
    { HeliGame, clamp } = HeliSim;
  const shapes = {
    play: 'M6 3 21 12 6 21Z',
    stats: 'M3 20V10H7V20ZM10 20V4H14V20ZM17 20V7H21V20Z',
    target: 'M2 12H8M16 12H22M12 2V8M12 16V22M4 12A8 8 0 1 0 20 12A8 8 0 1 0 4 12',
    map: 'M2 6 8 3 16 6 22 3V18L16 21 8 18 2 21ZM8 3V18M16 6V21',
    survival: 'M12 2 21 6V12Q20 18 12 22Q4 18 3 12V6ZM7 12H17M12 7V17',
    gun: 'M2 7H16V9H22V12H15L13 15H10L12 19H8L6 14H4L2 16ZM7 7V5H13V7M16 9V12',
    boss: 'M5 15Q1 14 3 8Q4 2 12 2Q20 2 21 8Q23 14 19 15L17 16V21H7V16ZM7 10 10 12 7 13ZM17 10 14 12 17 13ZM10 18V21M14 18V21',
    cup: 'M6 3H18V8Q18 15 12 15Q6 15 6 8ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V20M7 21H17',
    settings: 'M4 5H9M13 5H20M4 12H14M18 12H20M4 19H6M10 19H20M9 3H13V7H9ZM14 10H18V14H14ZM6 17H10V21H6Z',
    back: 'M10 5 3 12 10 19M4 12H22',
    full: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
    sound: 'M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
    quiet: 'M3 9H7L12 4V20L7 15H3ZM16 9 22 15M22 9 16 15',
    close: 'M5 5 19 19M5 19 19 5',
    pause: 'M6 4H10V20H6ZM14 4H18V20H14Z',
    jump: 'M12 21V4M4 12 12 4 20 12',
    switch: 'M3 7H21L16 2M21 17H3L8 22',
    roll: 'M4 12H21M14 5 21 12 14 19M3 5 10 12 3 19',
    reload: 'M20 9A9 9 0 1 0 20 16M20 3V9H14',
    slow: 'M4 3H20M6 3Q6 9 12 12Q18 15 18 21M6 21Q6 15 12 12Q18 9 18 3M4 21H20',
    grenade: 'M8 8H16Q22 10 19 19Q12 25 5 19Q2 10 8 8ZM9 8V4H15V8M10 3H18L22 8M5 14H19M12 9V21',
  };
  const svg = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + shapes[k] + '"/></svg>';
  function btn(action, text, icon = '', cls = '', extra = '') {
    return (
      '<button class="control ' +
      cls +
      '" data-do="' +
      action +
      '" ' +
      extra +
      '><span>' +
      (icon ? svg(icon) : '') +
      text +
      (cls.includes('back') ? '' : '<b>›</b>') +
      '</span></button>'
    );
  }
  function square(action, icon, title) {
    return (
      '<button class="square" data-do="' +
      action +
      '" aria-label="' +
      title +
      '"><span>' +
      svg(icon) +
      '</span></button>'
    );
  }
  const key = 'nassfutter.heli-ted.v1';
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(key)) || {};
  } catch {}
  let unlocked = clamp(Math.floor(Number(saved.unlocked) || 0), 0, 12),
    records = saved.records && typeof saved.records === 'object' ? saved.records : {},
    totals = {
      runs: 0,
      wins: 0,
      kills: 0,
      hits: 0,
      shots: 0,
      precision: 0,
      reflected: 0,
      grazes: 0,
      modules: 0,
      slow: 0,
      combo: 0,
      survival: 0,
      ...saved.totals,
    },
    medals = maps.map((m) => clamp(Math.floor(+saved.medals?.[m.id] || 0), 0, 3)),
    variants = guns.map((g) => !!saved.variants?.[g.id]),
    challengeId = 0,
    cp = saved.cp || null,
    loadout = saved.loadout || 0;
  for (const stat of Object.keys(totals)) totals[stat] = Math.max(0, Number(totals[stat]) || 0);
  if (!Number.isInteger(loadout) || !guns[loadout] || guns[loadout].level > unlocked) loadout = 0;
  if (cp && (!cp.stats?.usage || !guns[cp.gun] || !maps[cp.level] || !Number.isFinite(cp.progress)))
    cp = null;
  const medalNames = ['', 'Bronze', 'Silber', 'Gold'];
  const medalCount = () => medals.filter(Boolean).length;
  const modReady = (g) => medalCount() >= mods[g.mod].medals && unlocked >= g.level;
  const settings = {
    volume: 65,
    mute: false,
    music: true,
    voice: true,
    assist: true,
    ultra: false,
    shake: true,
    ...saved.settings,
  };
  const save = () => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ ...saved, unlocked, records, settings, cp, loadout, totals, medals, variants }),
      );
    } catch {
      $('status').textContent = 'SPEICHER GESPERRT';
    }
  };
  const renderer = new HeliRenderer($('field')),
    sound = new HeliAudio(settings);
  const shell = $('shell'),
    panel = $('panel'),
    field = $('field');
  let game = null,
    screen = 'menu',
    chosen = 0,
    lab = 0,
    prior = 'menu',
    mode = 'campaign',
    shownGun = -1,
    touch = matchMedia('(pointer:coarse)').matches;
  let input = {},
    keys = new Set(),
    pointers = new Map(),
    mouseId = null;
  const n2 = (n) => String(n).padStart(2, '0');
  const recordKey = () =>
    game.challenge ? 'c' + challengeId : game.mode === 'campaign' ? 'm' + game.map.id : game.mode;
  const mainEntries = [
    ['start', 'Mission starten', 'play', 'primary'],
    ['campaign', 'Kampagne', 'map'],
    ['survival', 'Survival', 'survival'],
    ['lab', 'Waffenarsenal', 'gun'],
    ['rush', 'Boss-Rush', 'boss'],
    ['challenges', 'Herausforderungen', 'target'],
    ['stats', 'Statistiken', 'stats'],
    ['scores', 'Highscores', 'cup'],
    ['options', 'Optionen', 'settings'],
    ['exit', 'Zurück', 'back', 'back'],
  ];
  $('menu').innerHTML = mainEntries.map((row) => btn(...row)).join('');
  function toolbar() {
    document.querySelector('[data-do=mute]').innerHTML =
      '<span>' + svg(settings.mute ? 'quiet' : 'sound') + '</span>';
    document.querySelector('[data-do=fullscreen]').innerHTML = '<span>' + svg('full') + '</span>';
    $('pause').innerHTML = '<span>' + svg('pause') + '</span>';
    for (const b of document.querySelectorAll('[data-key]')) b.innerHTML = svg(b.dataset.key);
  }
  toolbar();
  function clearInput() {
    keys.clear();
    input = {};
    mouseId = null;
    pointers.clear();
    for (const el of document.querySelectorAll('.stick i')) el.style.transform = '';
    for (const el of document.querySelectorAll('.held')) el.classList.remove('held');
  }
  function show(name) {
    clearInput();
    screen = name;
    shell.dataset.screen = name;
    const home = name === 'menu',
      playing = name === 'play';
    $('hud').hidden = !playing;
    $('touch').hidden = !playing || !touch;
    for (const id of ['home', 'utilities', 'foot']) $(id).hidden = !home;
    panel.hidden = home || playing;
    panel.scrollTop = 0;
    sound.pause(name === 'pause' || (name === 'options' && prior === 'pause'));
    if (home) {
      game = null;
      sound.voice.pause();
      $('status').textContent = unlocked === 12 ? 'KAMPAGNE ABGESCHLOSSEN' : 'SYSTEM BEREIT';
    }
  }
  function windowUI(name, title, content, actions = '', back = 'menu', slim = false) {
    show(name);
    panel.innerHTML =
      '<div class="window ' +
      (slim ? 'slim' : '') +
      '"><header><h2>' +
      title +
      '</h2><i class="stripes"></i>' +
      square(back, 'close', 'Schliessen') +
      '</header>' +
      content +
      (actions ? '<footer>' + actions + '</footer>' : '') +
      '</div>';
  }
  function campaign() {
    windowUI(
      'campaign',
      'Kampagne',
      '<div class="grid">' +
        maps
          .map((m) =>
            btn(
              'mission',
              '<em>' +
                n2(m.id + 1) +
                '</em> ' +
                m.name +
                (medals[m.id]
                  ? ' <small class="medal m' + medals[m.id] + '">' + medalNames[medals[m.id]] + '</small>'
                  : '') +
                (['S', 'A', 'B', 'C', 'D'].includes(records['m' + m.id]?.rank)
                  ? ' · ' + records['m' + m.id].rank
                  : ''),
              '',
              m.id === unlocked ? 'on' : '',
              'data-level="' + m.id + '" ' + (m.id > unlocked ? 'disabled' : ''),
            ),
          )
          .join('') +
        '</div><p>' +
        Math.min(unlocked, 12) +
        ' / 12 gesichert · Dreifachsprung ' +
        (unlocked >= 4 ? 'aktiv' : 'nach Mission 04') +
        '</p>',
      btn('menu', 'Zurück', 'back', 'back'),
    );
  }
  function briefing(level, nextMode = 'campaign') {
    chosen = level;
    mode = nextMode;
    const m = maps[level],
      task = mode === 'challenge' ? challenges[challengeId] : null,
      survive = mode === 'survival',
      rush = mode === 'rush';
    const story = task
      ? 'Feste Ausrüstung mit unbegrenzter Reserve. Keine Granaten, Varianten oder Waffenwechsel.'
      : survive
        ? 'Wie lange hältst du auf dem Dach durch? Alle 24 Sekunden beginnt eine neue Welle.'
        : rush
          ? 'Martin, Diana, Lara und die fliegende Dosenfestung. Vier Bosse, drei Leben, keine Mittagspause.'
          : m.story;
    const title = task
      ? task.name
      : survive
        ? 'Survival'
        : rush
          ? 'Boss-Rush'
          : n2(level + 1) + ' · ' + m.name;
    const target = task
      ? task.text
      : survive
        ? 'Überlebe so lange wie möglich.'
        : rush
          ? 'Besiege alle vier Bosse.'
          : m.objective;
    const restart = mode === 'campaign' && cp?.level === level;
    renderer.load(level, 'art/sector-' + m.art + '.webp');
    windowUI(
      'brief',
      'Einsatzbesprechung',
      '<div class="split"><div><div class="map"><img src="art/sector-' +
        m.art +
        '.webp" alt=""><canvas id="plan" width="640" height="360" aria-label="Einsatzkarte mit Plattformen und Startposition"></canvas><small>SEKTOR ' +
        n2(level + 1) +
        ' // CH</small></div></div><div><div class="intel"><img src="../assets/cast/ted.webp" alt="General Ted"><div><small>General Ted · Funk 01</small><h3>' +
        title +
        '</h3></div></div><p>' +
        story +
        '</p><div class="brief"><small>Auftrag</small><div>' +
        target +
        '</div>' +
        (mode === 'campaign' ? '<div class="amber">Bonus · ' + m.bonus + '</div>' : '') +
        '</div><small>Startwaffe · ' +
        guns[task?.gun ?? loadout].name +
        (!task && variants[loadout] && modReady(guns[loadout]) ? ' · ' + mods[guns[loadout].mod].name : '') +
        '</small></div></div>',
      btn(task ? 'challenges' : 'menu', 'Zurück', 'back', 'back') +
        (restart ? btn('checkpoint', 'Ab Kontrollpunkt' + (m.conveyor
          ? cp.belt?.pending > 0 ? ' · Bandwechsel' : cp.belt?.direction === -1 ? ' · Band links' : ' · Band rechts'
          : ''), 'map') : '') +
        btn('launch', restart ? 'Neu starten' : 'Einsatz starten', 'play', 'primary'),
      task ? 'challenges' : 'menu',
    );
    const c = $('plan').getContext('2d');
    c.scale(0.5, 0.5);
    renderer.scenery(c, m, 0);
    for (const [x, y, w] of m.decks) HeliArt.rect(c, x, y, w, 16, '#c7ff8b', '#122818', 4);
    for (const x of m.boxes) HeliArt.rect(c, x - 24, 565, 48, 53, '#ffc443', '#171d1a', 4);
    HeliArt.oval(c, 563, 575, 25, 25, '#b7ff55', '#101e13', 5);
    HeliArt.path(c, [563, 545, 563, 476, 647, 495, 563, 515], '#b7ff55', '#101e13', 4);
  }
  function labUI(id = lab) {
    lab = (id + guns.length) % guns.length;
    const g = guns[lab],
      ready = unlocked >= g.level,
      mod = mods[g.mod],
      enabled = modReady(g) && variants[lab];
    const opts = guns
      .map(
        (o) =>
          '<option value="' +
          o.id +
          '" ' +
          (o.id === lab ? 'selected' : '') +
          '>' +
          n2(o.id + 1) +
          ' · ' +
          o.name +
          '</option>',
      )
      .join('');
    windowUI(
      'lab',
      'Waffenarsenal',
      '<div class="split"><div><div class="diagram"><canvas id="model" width="840" height="390"></canvas></div><div class="labnav">' +
        square('prev', 'back', 'Vorherige Waffe') +
        '<select id="pick" aria-label="Waffe wählen">' +
        opts +
        '</select>' +
        square('nextgun', 'play', 'Nächste Waffe') +
        '</div>' +
        btn('flyby', 'Überflug · Präzisionsgewehr', 'target') +
        '</div><div><small>ARSENAL // ' +
        n2(lab + 1) +
        ' VON ' +
        guns.length +
        '</small><h3>' +
        g.name +
        '</h3>' +
        rows([
          ['Schaden', g.damage + (g.count > 1 ? ' × ' + g.count : '')],
          ['Feuerrate', g.rate + ' / s'],
          ['Magazin', g.mag],
          ['Nachladen', +(g.reload * (enabled && g.mod === 0 ? 0.7 : 1)).toFixed(2) + ' s'],
          ['Rückstoss', g.kick + ' / 5.5'],
        ]) +
        '<p>' +
        g.note +
        '</p><small class="' +
        (ready ? 'green' : 'amber') +
        '">' +
        (ready ? 'Freigeschaltet' : 'Freigabe nach Mission ' + n2(g.level)) +
        ' · Test immer möglich</small><div class="variant"><strong>' +
        mod.name +
        '</strong> · ' +
        mod.note +
        (modReady(g)
          ? ''
          : '<br><small>Ab ' +
            mod.medals +
            ' Missionsmedaille' +
            (mod.medals === 1 ? '' : 'n') +
            ' und Waffenfreigabe</small>') +
        '</div></div></div>',
      btn('menu', 'Zurück', 'back', 'back') +
        (modReady(g)
          ? btn('variant', enabled ? 'Variante aktiv' : 'Variante aus', 'settings', enabled ? 'on' : '')
          : '') +
        (ready
          ? btn(
              'equip',
              loadout === lab ? 'Ausgerüstet' : 'Als Startwaffe',
              'gun',
              loadout === lab ? 'on' : '',
            )
          : '') +
        btn('train', 'Ausprobieren', 'play', 'primary'),
    );
    HeliArt.icon($('model').getContext('2d'), lab, enabled);
    $('pick').onchange = (e) => labUI(+e.target.value);
  }
  function rows(entries) {
    return entries
      .map(([a, b]) => '<div class="line"><span>' + a + '</span><strong>' + b + '</strong></div>')
      .join('');
  }
  function challengeMenu() {
    windowUI(
      'challenges',
      'Herausforderungen',
      '<div class="challenges">' +
        challenges
          .map((task, id) =>
            btn(
              'challenge',
              '<span>' +
                task.name +
                '<small>' +
                guns[task.gun].name +
                ' · ' +
                task.limit +
                ' s' +
                (records['c' + id] ? ' · Geschafft' : '') +
                '</small></span>',
              'target',
              records['c' + id] ? 'on' : '',
              'data-id="' + id + '"',
            ),
          )
          .join('') +
        '</div>',
      btn('menu', 'Zurück', 'back', 'back'),
      'menu',
      true,
    );
  }
  function statistics() {
    const accuracy = Math.round((100 * totals.hits) / Math.max(1, totals.shots));
    const time = (seconds) => Math.floor(seconds / 60) + ' min ' + Math.floor(seconds % 60) + ' s';
    windowUI(
      'stats',
      'Statistiken',
      '<div class="split"><div><small>Abgerechnete Einsätze</small>' +
        rows([
          ['Einsätze', totals.runs],
          ['Siege', totals.wins],
          ['Abschüsse', totals.kills],
          ['Trefferquote', accuracy + ' %'],
          ['Zeitlupe', time(totals.slow)],
          ['Fokustreffer', totals.precision],
          ['Haarscharf ausgewichen', totals.grazes],
          ['Zurückgesandt', totals.reflected],
          ['Module zerstört', totals.modules],
        ]) +
        '</div><div><small>Persönliche Bestleistungen</small>' +
        rows([
          ['Längste Combo', '×' + totals.combo],
          ['Survival', time(totals.survival)],
          [
            'Herausforderungen',
            challenges.filter((_, i) => records['c' + i]).length + ' / ' + challenges.length,
          ],
          ['Medaillen', medalCount() + ' / 12'],
          ...medalNames.slice(1).map((name, i) => [name, medals.filter((n) => n === i + 1).length]),
        ]) +
        '<p>Ein Sieg bringt Bronze. Bonusziel und mindestens 42 % Treffer ohne Lebensverlust bringen je eine weitere Stufe.</p></div></div>',
      btn('menu', 'Zurück', 'back', 'back'),
    );
  }
  function scores() {
    let data = [
      ...maps.flatMap((m) => [['m' + m.id, m.name], ['life' + m.id, '1 Leben · ' + m.name]]),
      ['survival', 'Survival'],
      ['rush', 'Boss-Rush'],
      ...challenges.map((ch, id) => ['c' + id, ch.name]),
    ]
      .filter(([k]) => records[k])
      .map(([k, title]) => [
        title,
        (['S', 'A', 'B', 'C', 'D'].includes(records[k].rank) ? records[k].rank : '–') +
          ' · ' +
          Number(records[k].score).toLocaleString('de-CH') +
          (records[k].time ? ' · ' + Number(records[k].time).toFixed(1) + ' s' : ''),
      ]);
    windowUI(
      'scores',
      'Highscores',
      data.length
        ? '<small>Rang · Punkte · Bestzeit</small>' + rows(data)
        : '<p>Noch keine Einsätze gewertet.</p>',
      btn('menu', 'Zurück', 'back', 'back'),
      'menu',
      true,
    );
  }
  const guide = () =>
    '<p>' +
    (touch
      ? 'Links laufen, nach unten ducken. Rechts ziehen zum Zielen und Feuern. Für Sprint ganz nach aussen ziehen.'
      : 'A / D laufen · Doppeltippen zum Sprinten · W / Leertaste springen · S ducken / fallen · F rollen · Shift halten für Zeitlupe.') +
    '</p><p>' +
    (touch
      ? 'Links neben der Mitte liegen Zeitlupe, Rolle und Granate. Rechts liegen Nachladen, Wechsel und Sprung.'
      : 'Maus zielen · links feuern · rechts Granate · R nachladen · Q / E oder Rad wechseln · 1–0 Waffen 1–10 · Alt + Ziffer 11–20 · X, V, B, N für 21–24 · Esc Pause.') +
    '</p><p>Im Fokus bringen mittige Treffer +125. Mit dem Präzisionsgewehr zählt die vordere Kanzel und der Schaden verdoppelt sich. Bei Bossen triff den türkisen Kern oder die goldenen Module.</p>';
  function options() {
    const toggle = (k, s) =>
      '<div class="line"><span>' +
      s +
      '</span>' +
      btn('toggle', settings[k] ? 'Ein' : 'Aus', '', '', 'data-setting="' + k + '"') +
      '</div>';
    windowUI(
      'options',
      'Optionen',
      '<div class="split"><div><div class="line">Lautstärke <input type="range" id="volume" aria-label="Lautstärke" value="' +
        settings.volume +
        '"></div>' +
        toggle('music', 'Musik') +
        toggle('voice', 'Funksprüche') +
        toggle('assist', 'Zielhilfe am Stick') +
        toggle('shake', 'Kamerawackeln') +
        // Both profiles share the original renderer, including all weapon trails.
        '<div class="line"><span>Grafikprofil</span>' +
        btn('toggle', settings.ultra ? 'Ultra' : 'Standard', '', '', 'data-setting="ultra"') +
        '</div>' +
        '</div><div><h3>Steuerung</h3>' +
        guide() +
        '</div></div>',
      btn(prior, 'Zurück', 'back', 'back') +
        btn('mute', settings.mute ? 'Ton einschalten' : 'Stummschalten', settings.mute ? 'quiet' : 'sound'),
      prior,
    );
    $('volume').oninput = (e) => {
      settings.volume = +e.target.value;
      sound.volume();
      save();
    };
  }
  function pause() {
    if (!game || game.over) return;
    windowUI(
      'pause',
      'Einsatz pausiert',
      guide(),
      btn('quit', game.training ? 'Waffenarsenal' : 'Hauptmenü', 'back', 'back') +
        btn('options', 'Optionen', 'settings') +
        btn('resume', 'Weiter', 'play', 'primary'),
      'resume',
      true,
    );
  }
  function report() {
    if (game.flyby) {
      const { hits, results } = game.flyby;
      return windowUI(
        'report',
        'Überflug',
        '<h3>Kanzel getroffen · ' + hits + ' / ' + results.length + '</h3>' +
          rows(results.map(({ name, hit }) => [name, hit ? 'Treffer · ' + hit : 'Verpasst'])) +
          '<p>Pro Anflug zählt der erste Treffer ins Cockpit mit dem Präzisionsgewehr. ' +
          'Halte bei schnellen Helis etwas vor oder nutze die Zeitlupe.</p>',
        btn('lab', 'Waffenarsenal', 'back', 'back') + btn('flyby', 'Wiederholen', 'reload', 'primary'),
        'lab',
        true,
      );
    }
    const g = game,
      s = g.stats,
      r = g.report(),
      k = recordKey(),
      l = g.map.id,
      old = unlocked,
      oldMedals = medalCount();
    const previousBest = records[k]?.score ?? -1;
    const scored = g.win || g.mode === 'survival';
    const lifeBest = r.singleLife && g.score > (records['life' + l]?.score ?? -1);
    if (lifeBest) records['life' + l] = { score: g.score, rank: r.rank, time: g.real };
    if (scored) {
      const time = records[k]?.time;
      const bestTime = !time || (g.mode === 'survival' ? g.real > time : g.real < time) ? g.real : time;
      records[k] = {
        ...(g.score > previousBest ? { score: g.score, rank: r.rank } : records[k]),
        time: bestTime,
      };
    }
    totals.runs++;
    if (!g.win && g.checkpoint) g.checkpoint.settled = true;
    if (g.win) totals.wins++;
    for (const key of ['kills', 'hits', 'shots', 'slow', 'reflected', 'grazes', 'precision', 'modules'])
      totals[key] += s[key] - (g.resumedStats?.[key] || 0);
    totals.combo = Math.max(totals.combo, s.combo);
    if (g.mode === 'survival') totals.survival = Math.max(totals.survival, g.real);
    if (g.win && g.mode === 'campaign') {
      unlocked = Math.max(unlocked, l + 1);
      medals[l] = Math.max(medals[l], r.medal);
      if (cp?.level === l) cp = null;
    }
    save();
    const awards = guns.filter((w) => w.level > old && w.level <= unlocked).map((w) => w.name);
    for (const mod of mods) if (oldMedals < mod.medals && medalCount() >= mod.medals) awards.push(mod.name);
    if (old < 4 && unlocked >= 4) awards.push('Dreifachsprung');
    const next = g.win && g.mode === 'campaign' && l < 11;
    windowUI(
      'report',
      'Einsatzbericht',
      '<div class="split"><div><small>' +
        (g.challenge?.name ?? g.map.name) +
        '</small><h3>' +
        (g.win ? 'Mission erfüllt' : g.reason) +
        '</h3><div class="rank">' +
        r.rank +
        '</div><h3>' +
        g.score.toLocaleString('de-CH') +
        ' Punkte</h3>' +
        (r.singleLife ? '<p>Ein Leben · ' + (lifeBest ? 'neuer Rekord' : 'ohne Kontrollpunkt geschafft') + '</p>' : '') +
        (scored && g.score > previousBest ? '<small class="green">Persönliche Bestleistung</small>' : '') +
        (r.medal
          ? '<div class="medal m' + r.medal + '">' + medalNames[r.medal] + ' · Missionsmedaille</div>'
          : '') +
        (g.win && g.mode === 'campaign' && g.bonus ? '<div class="green">Bonusziel +2’500</div>' : '') +
        (awards.length ? '<p>Freigeschaltet · ' + awards.join(', ') + '</p>' : '') +
        (g.win && g.mode === 'campaign' && l === 11
          ? '<p>Vorrat geborgen. Ted öffnet die letzte Dose und schläft noch vor dem ersten Bissen ein.</p>'
          : '') +
        '</div><div>' +
        rows([
          ['Abschüsse', s.kills],
          ['Trefferquote', r.accuracy + ' %'],
          ['Lieblingswaffe', r.favorite],
          ['Max. Combo', '× ' + s.combo],
          ['Schaden', Math.round(s.damage)],
          ['Zeitlupe', s.slow.toFixed(1) + ' s'],
          ['Fokustreffer', s.precision],
          ['Einsatzdauer', Math.floor(g.real) + ' s'],
        ]) +
        '</div></div>',
      btn('menu', 'Hauptmenü', 'back', 'back') +
        (!g.win && g.checkpoint ? btn('checkpoint', 'Kontrollpunkt', 'map') : '') +
        btn('launch', 'Wiederholen', 'reload', next ? '' : 'primary') +
        (next ? btn('next', 'Nächste Mission', 'play', 'primary') : ''),
    );
  }
  function emit(name, value) {
    if (name === 'checkpoint') {
      cp = value;
      save();
    }
    if (name === 'boom') renderer.shake = Math.min(8, value * 0.08);
    if (name === 'hurt') renderer.shake = 6;
    if (name === 'shot') renderer.shake = Math.max(renderer.shake, value.kick * 0.5);
    sound.play(name, value, game?.scale);
  }
  function launch(checkpoint = null, flyby = false) {
    show('play');
    accumulator = 0;
    shownGun = -1;
    sound.voice.pause();
    sound.slow = false;
    game = new HeliGame({
      mode,
      flyby,
      level: chosen,
      unlocked,
      weapon: mode === 'training' ? lab : loadout,
      checkpoint,
      challenge: challengeId,
      variants: guns.map((g) => modReady(g) && variants[g.id]),
      emit,
    });
    $('transition').classList.remove('flash');
    void $('transition').offsetWidth;
    $('transition').classList.add('flash');
    hud();
    renderer.world(game, input, settings);
  }
  function action(id, b) {
    sound.unlock();
    sound.play('click');
    switch (id) {
      case 'menu':
        show('menu');
        break;
      case 'start':
        briefing(Math.min(unlocked, 11));
        break;
      case 'campaign':
        campaign();
        break;
      case 'mission':
        briefing(+b.dataset.level);
        break;
      case 'survival':
        briefing(0, 'survival');
        break;
      case 'rush':
        briefing(2, 'rush');
        break;
      case 'lab':
        labUI();
        break;
      case 'prev':
        labUI(lab - 1);
        break;
      case 'nextgun':
        labUI(lab + 1);
        break;
      case 'variant':
        if (modReady(guns[lab])) variants[lab] = !variants[lab];
        save();
        labUI();
        break;
      case 'challenges':
        challengeMenu();
        break;
      case 'challenge':
        challengeId = Number(b.dataset.id);
        briefing(challenges[challengeId].level, 'challenge');
        break;
      case 'stats':
        statistics();
        break;
      case 'equip':
        loadout = lab;
        save();
        labUI();
        break;
      case 'train':
      case 'flyby':
        mode = 'training';
        chosen = 0;
        launch(null, id === 'flyby');
        break;
      case 'scores':
        scores();
        break;
      case 'options':
        prior = screen;
        options();
        break;
      case 'toggle':
        settings[b.dataset.setting] = !settings[b.dataset.setting];
        if (b.dataset.setting !== 'ultra') sound.volume();
        save();
        options();
        break;
      case 'mute':
        settings.mute = !settings.mute;
        sound.volume();
        save();
        toolbar();
        if (screen === 'options') options();
        break;
      case 'fullscreen':
        if (document.fullscreenElement) document.exitFullscreen();
        else shell.requestFullscreen?.().catch(() => {});
        break;
      case 'pause':
        pause();
        break;
      case 'resume':
        show('play');
        break;
      case 'quit':
        if (game.training) {
          sound.voice.pause();
          labUI();
        } else show('menu');
        break;
      case 'launch':
        launch();
        break;
      case 'checkpoint':
        launch(cp);
        break;
      case 'next':
        briefing(chosen + 1);
        break;
      case 'exit':
        location.href = '../index.html#spiele';
        break;
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (b) action(b.dataset.do, b);
  });
  function put(id, value) {
    const el = $(id);
    if (el.textContent !== String(value)) el.textContent = value;
  }
  function hud() {
    const g = game,
      p = g.player,
      a = p.bag[p.gun],
      gun = g.gun,
      b = g.boss;
    put('hp', Math.ceil(p.hp) + ' HP');
    put('lives', '× ' + p.lives);
    $('life').value = p.hp;
    $('shield').value = p.shield;
    put(
      'mission',
      g.mode === 'campaign'
        ? 'M ' + n2(g.map.id + 1) + '  //  ' + (g.belt ? 'Fabrik · Band ' + (g.belt.direction > 0 ? 'rechts' : 'links') : g.map.name)
        : g.challenge
          ? g.challenge.name
          : g.flyby
            ? 'ÜBERFLUG · ' + g.flyby.round + ' / 3'
            : { training: 'WAFFENARSENAL', rush: 'BOSS-RUSH', survival: 'SURVIVAL' }[g.mode],
    );
    put('objective', g.objective);
    $('progress').value = g.challenge
      ? g.challengeProgress / g.challenge.goal
      : g.mode === 'campaign'
        ? g.progress / g.map.goal
        : g.mode === 'rush'
          ? g.stage / 4
          : g.flyby
            ? g.flyby.hits / 3
            : (g.world % 24) / 24;
    put('points', String(g.score).padStart(7, '0'));
    put('combo', '×' + Math.min(g.combo, 8) + (g.combo > 8 ? ' · ' + g.combo : ''));
    $('chain').value = g.combo ? Math.max(0, g.chain / 5) : 0;
    $('hud').classList.toggle('focus', g.scale < 1);
    put('slowlabel', g.focus ? 'FOKUS' : g.scale < 1 ? 'ZEITLUPE ×5' : 'ZEITLUPE');
    put('best', g.flyby ? 'ÜBUNG' : 'BEST ' + (records[recordKey()]?.score || 0));
    if (shownGun !== p.gun) {
      shownGun = p.gun;
      HeliArt.icon($('gun').getContext('2d'), p.gun, g.variant >= 0);
      put('weapon', gun.id === 11 ? 'Lenkraketen' : gun.name);
      $('weapon').classList.toggle('long', gun.name.length > 18);
    }
    put('ammo', a.mag + ' / ' + (g.infiniteAmmo || !Number.isFinite(a.reserve) ? '∞' : a.reserve));
    $('mag').value = p.reload ? 1 - p.reload / g.reloadTime : a.mag / gun.mag;
    put('energy', Math.ceil(p.energy) + '%');
    $('charge').value = p.energy;
    put('roll', p.evade ? 'ROLLE ' + p.evade.toFixed(1) : 'ROLLE BEREIT');
    put('grenades', g.challenge ? 'FESTE WAFFE' : 'GRANATEN ' + (g.training ? '∞' : p.grenades));
    $('boss').hidden = !b;
    if (b) {
      const [pilot, phases] = bosses[b.def.id - 12];
      put('bossname', pilot + ' · ' + b.def.name);
      put('phase', b.phase + ' / 3 · ' + phases[b.phase - 1]);
      $('bossbar').value = b.hp / b.max;
    }
    const beltAlert = g.beltAlert;
    $('banner').hidden = !beltAlert && g.notice <= 0;
    $('banner').classList.toggle('reversing', !!g.belt?.pending);
    put('banner', beltAlert || g.banner);
    $('radio').hidden = g.talk < 0.55 || g.lastLine < 0;
    put('radio', lines[g.lastLine] || '');
  }

  const taps = {};
  function movement() {
    input.move = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
    input.down = keys.has('KeyS');
    input.slow = keys.has('ShiftLeft') || keys.has('ShiftRight');
    input.sprint = keys.has('KeyC') || keys.has('fastD') || keys.has('fastA');
  }
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !e.repeat) {
      e.preventDefault();
      if (screen === 'play') pause();
      else if (screen === 'pause') show('play');
      else if (screen === 'options' && prior === 'pause') pause();
      else show('menu');
      return;
    }
    if (screen !== 'play' || e.ctrlKey || e.metaKey) return;
    if (
      ['Space', 'KeyW', 'KeyS', 'KeyF', 'KeyR', 'KeyE', 'KeyQ', 'ShiftLeft', 'ShiftRight'].includes(e.code) ||
      e.code.startsWith('Digit')
    )
      e.preventDefault();
    if (e.repeat) return;
    if (['KeyD', 'KeyA'].includes(e.code)) {
      const now = performance.now();
      if (now - taps[e.code] < 260) keys.add('fast' + e.code.at(-1));
      taps[e.code] = now;
    }
    keys.add(e.code);
    movement();
    if (e.code === 'KeyW' || e.code === 'Space') input.jump = true;
    if (e.code === 'KeyF') input.roll = true;
    if (e.code === 'KeyR') input.reload = true;
    if (e.code === 'KeyE' || e.code === 'KeyQ') input.switch = e.code === 'KeyE' ? 1 : -1;
    const bonusKeys = ['KeyX', 'KeyV', 'KeyB', 'KeyN'];
    if (bonusKeys.includes(e.code)) input.slot = 20 + bonusKeys.indexOf(e.code);
    if (e.code.startsWith('Digit')) input.slot = ((Number(e.code.at(-1)) + 9) % 10) + (e.altKey ? 10 : 0);
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (['KeyD', 'KeyA'].includes(e.code)) keys.delete('fast' + e.code.at(-1));
    if (screen === 'play' && !pointers.size) movement();
  });
  function point(e) {
    const r = field.getBoundingClientRect();
    input.x = ((e.clientX - r.left) / r.width) * 1280;
    input.y = ((e.clientY - r.top) / r.height) * 720;
    input.assist = false;
  }
  field.addEventListener('pointerdown', (e) => {
    if (screen !== 'play' || e.pointerType === 'touch') return;
    e.preventDefault();
    field.setPointerCapture(e.pointerId);
    mouseId = e.pointerId;
    point(e);
    if (e.button === 0) input.fire = true;
    if (e.button === 2) input.grenade = true;
  });
  field.addEventListener('pointermove', (e) => {
    if (screen === 'play' && e.pointerType !== 'touch') {
      if (touch && e.pointerType === 'mouse' && !pointers.size) {
        touch = false;
        $('touch').hidden = true;
      }
      point(e);
      if (mouseId === e.pointerId) {
        input.fire = !!(e.buttons & 1);
        if (e.button === 2 && e.buttons & 2) input.grenade = true;
      }
    }
  });
  function release(e) {
    if (e.pointerId === mouseId) {
      input.fire = false;
      mouseId = null;
    }
    const el = pointers.get(e.pointerId);
    if (!el) return;
    pointers.delete(e.pointerId);
    el.classList.remove('held');
    if (el.dataset.key === 'slow') input.slow = false;
    if (el.id === 'move') {
      input.move = 0;
      input.down = false;
      input.sprint = false;
    }
    if (el.id === 'aim') {
      input.fire = false;
      input.assist = false;
    }
    const knob = el.querySelector('i');
    if (knob) knob.style.transform = '';
  }
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) window.addEventListener(ev, release);
  field.addEventListener('contextmenu', (e) => e.preventDefault());
  field.addEventListener(
    'wheel',
    (e) => {
      if (screen === 'play') {
        e.preventDefault();
        input.switch = Math.sign(e.deltaY);
      }
    },
    { passive: false },
  );
  function stick(e, el) {
    const r = el.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2,
      mag = Math.hypot(x, y),
      limit = r.width * 0.34;
    const scale = Math.min(1, limit / Math.max(1, mag));
    el.querySelector('i').style.transform = 'translate(' + x * scale + 'px,' + y * scale + 'px)';
    if (el.id === 'move') {
      input.move = Math.abs(x) < limit * 0.17 ? 0 : clamp(x / limit, -1, 1);
      input.down = y > limit * 0.82;
      input.sprint = Math.abs(x) > limit;
    } else {
      delete input.x;
      delete input.y;
      input.fire = mag > limit * 0.18;
      input.aimX = input.fire ? x : 0;
      input.aimY = input.fire ? y : 0;
      input.assist = settings.assist;
    }
  }
  $('touch').addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.stick,[data-key]');
    if (!el || screen !== 'play') return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, el);
    el.classList.add('held');
    if (el.dataset.key) input[el.dataset.key] = el.dataset.key === 'switch' ? 1 : true;
    else stick(e, el);
  });
  $('touch').addEventListener('pointermove', (e) => {
    const el = pointers.get(e.pointerId);
    if (el && !el.dataset.key) stick(e, el);
  });
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch' && !touch) {
        touch = true;
        if (screen === 'play') $('touch').hidden = false;
      }
    },
    true,
  );
  window.addEventListener('blur', () => {
    if (screen === 'play') pause();
    clearInput();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (screen === 'play') pause();
      sound.pause(true);
    } else if (screen !== 'pause') sound.pause(false);
  });
  let previous = performance.now(),
    accumulator = 0,
    menuTime = 0,
    frameCount = 0;
  const step = 1 / 120;
  function frame(now) {
    const elapsed = clamp((now - previous) / 1000, 0, 0.1);
    previous = now;
    if (screen === 'play') {
      accumulator += elapsed;
      while (accumulator >= step && !game.over) {
        game.step(step, input);
        accumulator -= step;
        for (const k of ['jump', 'roll', 'grenade', 'reload', 'switch', 'slot']) delete input[k];
      }
      renderer.world(game, input, settings);
      if (frameCount++ % 2 === 0) hud();
      if (game.over) report();
    } else if (!['pause', 'report'].includes(screen)) {
      accumulator = 0;
      menuTime += elapsed;
      if (screen === 'menu' || frameCount++ % 4 === 0) renderer.menu(menuTime);
    }
    sound.update(screen === 'play' ? game : null);
    requestAnimationFrame(frame);
  }
  show('menu');
  requestAnimationFrame(frame);
})();

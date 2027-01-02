(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const modal = document.querySelector('dialog'),
    stage = SnakeStage($('stage'));
  const { levels, worlds, mazes } = TedLevels;
  const modes = {
    classic: 'Klassisch',
    wrap: 'Snake II',
    chaos: 'Chaos',
    campaign: 'Kampagne',
    duo: 'Zwei Spieler',
  };
  const key = 'ted-snake.v1';
  const distances = [
    [1, 'Ganz normaler Kater.'],
    [3, 'Tierarzt leicht besorgt.'],
    [5, 'Die Transportbox reicht nicht mehr.'],
    [10, 'Offiziell ein Verkehrshindernis.'],
    [15, 'Der Schwanz wartet noch am Zebrastreifen.'],
    [20, 'Martin hat den Anfang der Katze verloren.'],
    [35, 'Bitte einmal längs staubsaugen.'],
    [50, 'Ted befindet sich in mehreren Gemeinden.'],
    [75, 'Einmal schnurren, zweimal Echo.'],
    [100, 'Das Bundesamt für Verkehr wurde informiert.'],
    [150, 'Die Kabeltrommel hat gekündigt.'],
    [250, 'Die Hinterpfoten haben eine andere Postleitzahl.'],
    [500, 'Für diese Katze wird eine Autobahnvignette benötigt.'],
    [750, 'Der Tierarzt verrechnet jetzt Wegspesen.'],
    [1000, 'Ted wurde als Kantonsstrasse eingetragen.'],
  ];
  const awards = [
    ['Fischereipatent', '10 Fischlis gefressen', (s) => s.fish >= 10],
    ['Längenmass', '20 Meter in einer Runde', (s) => s.best >= 20],
    ['Pelzautobahn', '100 Meter in einer Runde', (s) => s.best >= 100],
    ['Doppelportion', 'Zwei Fischlis gleichzeitig unterwegs', (s) => s.double],
    ['Mit sich selbst verfeindet', '5 Selbstkollisionen', (s) => s.self >= 5],
    ['Neun Leben', '9 Runden gewonnen', (s) => s.wins >= 9],
    ['Stubentiger', 'Alle 30 Level gelöst', (s) => s.completed.length === 30],
    ['Kein Platz für Martin', 'Spielfeld gefüllt', (s) => s.full],
  ];
  const saved = {
    best: 0,
    last: 0,
    fish: 0,
    total: 0,
    survival: 0,
    wins: 0,
    self: 0,
    completed: [],
    high: {},
    results: {},
    sound: true,
    speed: 1,
    maze: 1,
    size: 17,
    level: 0,
    mode: 'classic',
  };
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    if (parsed) {
      // Only restore known keys and valid board sizes, even after manual storage edits.
      for (const name of ['best', 'last', 'fish', 'total', 'survival', 'wins', 'self']) {
        const value = parsed[name];
        if (Number.isFinite(value) && value >= 0) saved[name] = value;
      }
      for (const mode of Object.keys(modes)) {
        const high = parsed.high?.[mode];
        if (Number.isSafeInteger(high) && high >= 0) saved.high[mode] = high;
      }
      for (const [id, score] of Object.entries(parsed.results || {})) {
        const [name,size,speed] = id.split('/');
        if (Object.hasOwn(modes,name) && ['17','25','33'].includes(size) &&
            /^[0-4]$/.test(speed) && Number.isSafeInteger(score) && score >= 0)
          saved.results[id] = score;
      }
      const validIndex = (i, list) => Number.isInteger(i) && i >= 0 && i < list.length;
      if (Array.isArray(parsed.completed)) {
        saved.completed = [...new Set(parsed.completed.filter((i) => validIndex(i, levels)))];
      }
      if (Object.hasOwn(modes, parsed.mode)) saved.mode = parsed.mode;
      if ([17, 25, 33].includes(parsed.size)) saved.size = parsed.size;
      if (validIndex(parsed.speed, Snake.speeds)) saved.speed = parsed.speed;
      if (validIndex(parsed.maze, mazes)) saved.maze = parsed.maze;
      if (validIndex(parsed.level, levels)) saved.level = parsed.level;
      for (const name of ['sound', 'double', 'full']) {
        if (typeof parsed[name] === 'boolean') saved[name] = parsed[name];
      }
    }
  } catch {
    /* A restricted storage origin still supports a complete session. */
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {}
  }
  const clock = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  const number = (n) => String(n).padStart(2, '0');
  const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  const row = (label, value) => '<div class="row">' + label + '<strong>' + value + '</strong></div>';
  let round = null,
    mode = saved.mode,
    level = saved.level,
    phase = 'menu',
    visual = [],
    elapsed = 0,
    step = 0,
    scene = 0,
    mouse = null,
    menuStart = 0,
    menuFx = { seed: Math.random(), pet: -10 },
    petArea = null,
    twitch = -10,
    last = performance.now(),
    lastPaint = -100,
    noticeEnd = 0,
    endTime = 0,
    resultAt = Infinity,
    previous = [];

  let audio, purring;
  const tones = new Set();
  function hush() {
    mew.pause();
    for (const osc of tones) osc.stop();
    tones.clear();
    for (const v of visual) v.nextTone = 0;
    if (purring) {
      purring.gain.cancelScheduledValues(audio.currentTime);
      purring.gain.setTargetAtTime(0.0001, audio.currentTime, 0.022);
      purring = null;
    }
  }
  // Two soft harmonics with a 24 Hz flutter, started only by an explicit touch.
  function purr() {
    if (!saved.sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      hush();
      const now = audio.currentTime,
        gain = audio.createGain(),
        flutter = audio.createGain();
      purring = gain;
      gain.connect(audio.destination);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.073, now + 0.13);
      gain.gain.exponentialRampToValueAtTime(0.046, now + 0.87);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
      flutter.gain.value = 0.42;
      const carrier = audio.createGain();
      carrier.gain.value = 0.52;
      carrier.connect(gain);
      flutter.connect(carrier.gain);
      for (const hz of [24, 96, 192]) {
        const osc = audio.createOscillator();
        osc.frequency.setValueAtTime(hz, now);
        osc.frequency.linearRampToValueAtTime(hz * 0.935, now + 0.69);
        osc.frequency.linearRampToValueAtTime(hz, now + 1.5);
        osc.connect(hz === 24 ? flutter : carrier);
        osc.start(now);
        osc.stop(now + 1.69);
      }
    } catch {
      /* The visual response works with audio disabled. */
    }
  }
  const mew = new Audio('../assets/studio/mew.mp3');
  function sound(notes, base = 0.083, listener) {
    if (!saved.sound || !window.AudioContext) return;
    twitch = scene;
    if (listener) listener.heard = scene;
    else for (const v of visual) v.heard = scene;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      // A slow frame may contain several bites. Keep their attacks distinct per cat.
      const onset = Math.max(audio.currentTime, listener?.nextTone ?? 0);
      if (listener) listener.nextTone = onset + 0.035;
      notes.forEach((freq, i) => {
        const time = onset + i * 0.079;
        const osc = audio.createOscillator(),
          gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.frequency.exponentialRampToValueAtTime(freq * 1.055, time + 0.085);
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.exponentialRampToValueAtTime(base, time + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.19);
        osc.connect(gain).connect(audio.destination);
        tones.add(osc);
        osc.onended = () => tones.delete(osc);
        osc.start(time);
        osc.stop(time + 0.22);
      });
    } catch {
      /* muted browser */
    }
  }
  function audioButton() {
    $('sound').innerHTML = icon(saved.sound ? 'speaker' : 'muted');
    $('sound').title = 'Ton ' + (saved.sound ? 'aus' : 'ein') + 'schalten';
    $('sound').setAttribute('aria-label', $('sound').title);
  }
  $('sound').onclick = () => {
    saved.sound = !saved.sound;
    save();
    audioButton();
    if (!saved.sound) hush();
    else sound([554, 831]);
  };
  audioButton();
  function notice(text, seconds = 1.65) {
    $('toast').textContent = text;
    $('toast').hidden = false;
    noticeEnd = scene + seconds;
  }
  const digits = (value) => String(value).padStart(6, '0');
  const modeOrder = Object.keys(modes);
  const category = id => [id, id === 'classic' ? saved.size : 17, saved.speed].join('/');
  const high = id => saved.results[category(id)] || 0;
  function setMeter() {
    $('best').textContent = digits(high(mode));
    $('meter').style.setProperty('--level', ((saved.speed + 1) * 100) / Snake.speeds.length + '%');
  }
  function choose(next) {
    mode = next;
    saved.mode = next;
    document.body.dataset.boardMode = mode;
    $('position').textContent = number(modeOrder.indexOf(mode) + 1) + ' / ' + number(modeOrder.length);
    setMeter();
    for (const b of document.querySelectorAll('[data-mode]'))
      b.setAttribute('aria-pressed', b.dataset.mode === mode);
    $('sizeBox').hidden = mode !== 'classic';
    $('mazeBox').hidden = mode !== 'wrap';
    $('levels').hidden = mode !== 'campaign';
    const mission = levels[level];
    const timed = mode === 'campaign' && mission.timedFish;
    $('briefing').hidden = !timed;
    $('briefing').textContent = timed ? mission.name + '\n' + Snake.objective({ mission, ms: 0, fishIndex: 0 }) : '';
    if (timed) $('toast').hidden = true;
    $('levels').querySelector('strong').textContent = number(level + 1) + ' / 30';
    $('hint').hidden = !['duo', 'chaos'].includes(mode);
    $('hint').textContent =
      mode === 'duo' ? 'Ted · WASD\nMilo · Pfeiltasten' : '9 Snacks, Portale und Roboter';
    $('start').innerHTML =
      icon('play') + (mode === 'campaign' ? 'Level ' + (level + 1) + ' starten' : 'Spiel starten');
    save();
  }
  for (const b of document.querySelectorAll('[data-mode]')) {
    b.insertAdjacentHTML('beforeend', '<svg class="selected" aria-hidden="true"><use href="#play"/></svg>');
    b.onclick = () => {
      choose(b.dataset.mode);
      sound([493, 659], 0.048);
    };
  }
  mazes.forEach(([name], i) => $('maze').add(new Option(name, i)));
  $('speed').selectedIndex = saved.speed;
  $('size').value = saved.size;
  $('maze').selectedIndex = saved.maze;
  for (const id of ['speed', 'maze', 'size'])
    $(id).onchange = () => {
      saved[id] = id === 'size' ? Number($(id).value) : $(id).selectedIndex;
      setMeter();
      save();
      sound([587], 0.045);
    };
  choose(mode);

  function dialog(title, html, closable = true) {
    $('dialogTitle').textContent = title;
    $('content').innerHTML = html;
    $('dismiss').hidden = !closable;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    (modal.querySelector('.primary') || modal.querySelector('button:not([hidden])'))?.focus({
      preventScroll: true,
    });
  }
  function dismiss() {
    if (phase === 'pause') resume();
    else if (phase === 'ended') menu();
    else modal.close();
  }
  $('dismiss').onclick = dismiss;
  modal.oncancel = (e) => {
    e.preventDefault();
    dismiss();
  };
  $('levels').onclick = () => {
    dialog(
      'Level wählen',
      worlds
        .map(
          (world, w) =>
            '<h3>' +
            (w + 1) +
            ' · ' +
            world +
            '</h3><div class="levels">' +
            levels
              .slice(w * 5, w * 5 + 5)
              .map((m, j) => {
                const i = w * 5 + j,
                  done = saved.completed.includes(i);
                return (
                  '<button data-level="' +
                  i +
                  '" class="' +
                  (i === level ? 'chosen ' : '') +
                  (done ? 'done' : '') +
                  '" title="' +
                  m.name +
                  '" aria-label="Level ' +
                  (i + 1) +
                  ' · ' +
                  m.name +
                  '">' +
                  number(i + 1) +
                  (done ? ' ✓' : '') +
                  '</button>'
                );
              })
              .join('') +
            '</div>'
        )
        .join('') + '<p>Alle Level sind frei wählbar. Ein Häkchen markiert bestandene Missionen.</p>'
    );
    modal.querySelectorAll('[data-level]').forEach(
      (b) =>
        (b.onclick = () => {
          level = Number(b.dataset.level);
          saved.level = level;
          choose('campaign');
          modal.close();
          if (!levels[level].timedFish) notice(levels[level].name);
          sound([587, 784]);
        })
    );
  };
  $('stats').onclick = () => {
    const got = awards.filter((a) => a[2](saved)).length;
    dialog(
      'Statistik',
      row('Letzte Länge', saved.last + ' m') +
        row('Höchstlänge', saved.best + ' m') +
        row('Gefressene Fischlis', saved.fish) +
        row('Gesamtlänge', saved.total + ' m') +
        row('Längste Runde', clock(saved.survival)) +
        row('Gewonnene Runden', saved.wins) +
        row('Selbstkollisionen', saved.self) +
        '<h3>Tempo ' + (saved.speed + 1) + ' · Rekorde</h3>' +
        Object.entries(modes)
          .map(([id, label]) => row(label + ' · ' + (id === 'classic' ? saved.size : 17) + ' Felder breit', high(id)))
          .join('') +
        '<h3>Alle Varianten inkl. früherer Rekorde</h3>' +
        Object.entries(modes)
          .map(([id, label]) => row(label, saved.high[id] || 0))
          .join('') +
        '<h3>Erfolge · ' +
        got +
        ' / ' +
        awards.length +
        '</h3>' +
        awards
          .map(
            ([name, why, test]) =>
              '<div class="row ' +
              (test(saved) ? '' : 'inactive') +
              '">' +
              (test(saved) ? '★' : '☆') +
              '<span>' +
              name +
              '<br><small>' +
              why +
              '</small></span></div>'
          )
          .join('')
    );
  };
  const gateHelp = '<p><strong>Tore A und B</strong> · Die runden Schalter öffnen alle Tore mit demselben Buchstaben und schliessen die anderen. Beide Reihenfolgen gehen. Lauf erneut über einen Schalter, um den Weg zurück zu öffnen. Gelb gestreifte Tore warten auf Teds Schwanz. Nur der erste Besuch zählt für die Tür und die Punkte.</p>';
  $('guide').onclick = () => {
    const details = [
      '+1 Feld',
      '+3 Felder',
      '100 Basispunkte',
      '+4 Felder und dicker Bauch',
      'Tempo hoch',
      'Zeitlupe',
      '−2 Felder, mindestens 1 m',
      'Gold, Zeitlupe oder Schutz',
      'Schützt vor einem Unfall für 9 s',
    ];
    dialog(
      'So geht’s',
      '<p><strong>Menü</strong> · Hoch und runter wählen den Modus, links und rechts das Tempo. Enter startet das Spiel. Tippe im Menü auf Teds Kopf, um ihn zu streicheln.</p><p><strong>Lenken</strong> mit WASD, Pfeiltasten, Wischen oder den Richtungstasten. Ted läuft automatisch. Drei Kurven lassen sich vorplanen. Umkehren geht nur um zwei Ecken.</p>' +
        '<p><strong>P / Leertaste</strong> pausiert. Mit <strong>R</strong> startest du neu. Das Tempo bestimmt den Punktemultiplikator von 1 bis 5.</p>' +
        '<h3>Klassisch</h3><p>Friss die Fischlis und fülle das Feld. Wand und eigener Bauch beenden die Runde. Die ersten drei Felder ergeben einen Meter, danach zählt jedes Feld einen weiteren Meter.</p>' +
        '<h3>Snake II</h3><p>Am gestrichelten Rand geht es auf der Gegenseite weiter. Wähle die freie Bahn oder eines von drei Labyrinthen.</p>' +
        '<h3>Zwei Spieler</h3><p>Ted nutzt WASD, Milo die Pfeiltasten. Wer übrig bleibt, gewinnt. Kopf an Kopf ist unentschieden. Auf dem Handy gehört Ted das linke Steuerkreuz.</p>' +
        '<h3>Kampagne</h3><p>Drücke alle gelben Schalter und lauf zur grünen Tür, wenn die Mission dies verlangt. Auf Eis und Pfützen rutschst du geradeaus. Förderbänder schieben nach rechts, ausser du läufst direkt dagegen.</p>' +
        '<p><strong>Zeit und Fischli</strong> · Überlebe die angezeigte Zeit und friss alle Zielfischli. Vier Ecken kündigen den nächsten Platz an. Das Fischli wartet auf dich, auch nach Ablauf der Zeit. Die rote Schraffur zeigt, wohin ein Hindernis fährt. Gelbes Licht kündigt die Wende an.</p>' +
        gateHelp +
        '<h3>Chaos</h3><p>Weiche Robotern und Wollknäueln aus. Die violetten Portale sind miteinander verbunden.</p>' +
        Snake.foods
          .map(
            ([name], i) =>
              '<div class="row"><i class="snack" style="background-position:' +
              (i % 3) * 50 +
              '% ' +
              Math.floor(i / 3) * 50 +
              '%"></i><span>' +
              name +
              '<br><small>' +
              details[i] +
              '</small></span></div>'
          )
          .join('')
    );
  };
  function switchScreen(playing) {
    document.body.classList.toggle('play', playing);
    $('stage').classList.toggle('playing', playing);
    for (const id of ['menu', 'arcade', 'stats', 'guide']) $(id).hidden = playing;
    for (const id of ['game', 'home', 'pause']) $(id).hidden = !playing;
    $('toast').hidden = true;
    modal.close();
    document.activeElement?.blur();
  }
  function menu() {
    hush();
    visual = [];
    phase = 'menu';
    menuStart = scene;
    menuFx = { seed: Math.random(), pet: -10 };
    petArea = null;
    round = null;
    switchScreen(false);
    choose(mode);
    save();
  }
  function record() {
    saved.last = Math.max(...round.cats.map(Snake.meters));
    saved.best = Math.max(saved.best, saved.last);
    saved.survival = Math.max(saved.survival, round.ms / 1000);
    const points = Math.max(...round.cats.map(c => c.score));
    saved.results[category(mode)] = Math.max(high(mode), points);
    saved.high[mode] = Math.max(saved.high[mode] || 0, points);
    round.cats.forEach((c, i) => {
      const m = Snake.meters(c);
      saved.total += m - previous[i];
      previous[i] = m;
    });
  }
  function start() {
    hush();
    round = Snake.create({ mode, level, speed: saved.speed, size: saved.size, maze: saved.maze });
    visual = round.cats.map(() => ({ swallows: [], bite: -20, death: -20, heard: -20, start: scene }));
    previous = round.cats.map(() => 0);
    phase = 'run';
    step = Snake.interval(round);
    elapsed = 0;
    switchScreen(true);
    makePads();
    record();
    save();
    hud();
    last = performance.now();
    sound([392, 523, 784]);
    if (round.gates.length) notice(round.mission.name + ' · A öffnet A, B öffnet B. Erneut betreten erlaubt!', 3.2);
    else if (mode === 'campaign') notice(worlds[round.mission.world] + ' · ' + round.mission.name, 1.5);
    else if (mode === 'classic' && !saved.fish) notice(distances[0][1], 1.15);
  }
  $('start').onclick = start;
  function hud() {
    const s = round,
      c = s.cats[0],
      duo = mode === 'duo';
    $('modeName').textContent = s.mission ? 'Level ' + number(level + 1) : modes[mode];
    $('scoreLabel').textContent = duo ? 'Ted' : 'Punkte';
    $('lengthLabel').textContent = duo ? 'Milo' : 'Länge';
    const duelScore = (cat) => cat.score + ' · ' + Snake.meters(cat) + ' m';
    $('score').innerHTML = duo ? duelScore(c) : icon('fish') + digits(c.score);
    $('length').textContent = duo ? duelScore(s.cats[1]) : Snake.meters(c) + ' m';
    $('record').innerHTML = icon('cup') + digits(high(mode));
    const label = {
      classic: s.n + ' × ' + s.n + '  /  Tempo ' + (saved.speed + 1),
      wrap: mazes[saved.maze][0],
      duo: 'WASD  /  Pfeiltasten',
      chaos: 'Tempo ' + (saved.speed + 1),
    };
    $('info').toggleAttribute('data-timed', !!s.mission?.timedFish);
    $('mission').textContent = Snake.objective(s) || label[mode];
    for (const [i, pad] of [...$('pads').children].entries()) {
      [...pad.children].forEach((button, dir) =>
        button.toggleAttribute('data-active', dir === s.cats[i].dir)
      );
    }
    const status = [
      [c.shield, 'Schild'],
      [c.fat, 'Burger'],
      [c.rush, 'Zoomies'],
      [c.slow, 'Zeitlupe'],
    ]
      .filter(([end]) => end > s.ms)
      .map(([end, name]) => name + ' ' + Math.ceil((end - s.ms) / 1000) + ' s');
    $('info').toggleAttribute('data-effects', status.length > 0);
    $('status').textContent = status.join(' · ') || clock(s.ms / 1000);
  }
  // Consume each bite once on the pausable scene clock, even across a multi-tick frame.
  function bites(now) {
    for (const [i, v] of visual.entries()) {
      const meal = v.meal;
      if (!meal || meal.closed || now < meal.at) continue;
      meal.closed = true;
      v.swallows.push(meal.at);
      const pitch = i * 98;
      sound([523 + meal.kind * 37 + pitch, 784 + meal.kind * 31 + pitch], 0.083, v);
    }
  }
  function update(tickTime) {
    bites(tickTime);
    const before = round.cats.map(Snake.meters);
    const best = high(mode);
    Snake.tick(round);
    for (const [i, cat] of round.cats.entries()) {
      const v = visual[i];
      TedMotion.advance(v, round, cat);
      if (v.record === undefined && cat.score > best) v.record = tickTime;
    }
    record();
    for (const event of round.events) {
      const { type, i, kind, bonus } = event;
      const v = visual[i];
      if (type === 'eat') {
        if ([0, 2, 5].includes(kind)) saved.fish++;
        const len = round.cats[i].body.length;
        // The new interval includes any speed change applied by this meal.
        const at = tickTime + 0.68 * Snake.interval(round) / 1000;
        v.swallows = v.swallows.filter((t) => (at - t) * 5.3 < len - 0.8);
        if (v.swallows.length) saved.double = true;
        if (v.arrived) for (const time of v.arrived) if (!v.swallows.includes(time)) v.arrived.delete(time);
        v.bite = tickTime;
        v.meal = { kind, bonus, cell: event.cell, at };
        if (kind) notice((kind === 7 ? 'Dose · ' : '') + Snake.foods[bonus][3], 1.18);
      } else if (type === 'switch') {
        sound(event.first ? [698, 880, 1046] : [698, 880]);
        if (event.letter) {
          const waiting = round.gates.find((gate) => gate.state === 'waiting');
          notice(event.letter + ' offen' + (waiting ? ' · ' + waiting.letter + ' wartet auf Ted' : ''), 1.55);
        }
      } else if (type === 'portal') sound([990, 554, 330]);
      else {
        sound([330, 220]);
        notice('Milchschild geplatzt!');
      }
    }
    // Extra tuna and burger growth can cross a milestone several moves after eating.
    if (!round.mission && mode !== 'duo') {
      const length = Snake.meters(round.cats[0]);
      const hit = distances.find(([m]) => before[0] < m && length >= m);
      if (hit) notice(hit[0] + ' m · ' + hit[1]);
    }
    hud();
    if (round.status !== 'playing') {
      phase = 'ending';
      endTime = tickTime;
      $('toast').hidden = true;
      for (const [i, c] of round.cats.entries()) {
        if (!c.dead) continue;
        const to = Snake.nextCell(round, c.body[0], c.dir);
        const arriving = c.dead === 'mover' && round.movers.some((m) => m.pos === to && m.from !== to);
        const v = visual[i];
        v.approach = Snake.interval(round) / 1000 * (arriving ? 1 : 0.5);
        v.death = tickTime + v.approach;
        if (c.dead === 'self') saved.self++;
      }
      // Let the bite or the impact reach the screen before the result melody.
      resultAt = round.cats.some((c) => c.motion)
        ? tickTime + Snake.interval(round) / 1000
        : Math.max(...visual.map((v) => v.death));
      if (round.status === 'won') {
        saved.wins++;
        if (round.mission && !saved.completed.includes(level)) saved.completed.push(level);
        if (round.cats.reduce((n, c) => n + c.body.length, 0) + round.walls.size === round.n ** 2)
          saved.full = true;
      }
      save();
    } else if (round.events.length || round.ticks % 12 === 0) save();
  }
  function finish() {
    phase = 'ended';
    const c = round.cats[0],
      won = round.status === 'won',
      duo = mode === 'duo';
    const reasons = {
      self: 'Einmal Katze im eigenen Saft.',
      wall: 'Die Wand ist nicht ausgewichen.',
      block: 'Möbel gewinnen immer.',
      mover: 'Die Wohnung hat zurückgeschlagen.',
    };
    const next = won && round.mission && level < 29;
    const title = duo
      ? won
        ? ['Ted gewinnt!', 'Milo gewinnt!'][round.winner]
        : 'Unentschieden!'
      : won
        ? round.mission
          ? 'Level geschafft!'
          : 'Alles aufgefressen!'
        : c.dead === 'self'
          ? 'Autsch, das bin ich!'
          : 'Katerstimmung';
    dialog(
      title,
      '<p>' +
        (duo
          ? 'Zwei Katzen, eine Wohnung.'
          : won
            ? round.mission?.name || 'Das ganze Feld gehört Ted.'
            : c.dead === 'block' && round.gates.some((gate) =>
                gate.cells.includes(Snake.nextCell(round, c.body[0], c.dir)))
              ? 'Tor zu! Der runde Schalter mit demselben Buchstaben öffnet es wieder.'
              : reasons[c.dead]) +
        '</p>' +
        round.cats
          .map((cat, i) => row(i ? 'Milo' : 'Ted', cat.score + ' Punkte · ' + Snake.meters(cat) + ' m'))
          .join('') +
        row('Zeit', clock(round.ms / 1000)) +
        row('Rekord', high(mode)) +
        '<button id="again" class="primary">' +
        icon('play') +
        (next ? 'Nächstes Level' : 'Nochmal') +
        '</button>' +
        '<div class="actions"><button id="backMenu">Hauptmenü</button>' +
        (next ? '<button id="repeat">Wiederholen</button>' : '') +
        '</div>'
    );
    $('again').onclick = () => {
      if (next) {
        saved.level = ++level;
        save();
      }
      start();
    };
    if (next) $('repeat').onclick = start;
    $('backMenu').onclick = menu;
  }
  function pause() {
    if (phase !== 'run') return;
    phase = 'pause';
    hush();
    save();
    dialog(
      'Verschnaufpause',
      '<p>' +
        (round.mission ? round.mission.name + ' · ' + Snake.objective(round) : 'Ted hält die Pfoten still.') +
        '</p>' +
        (round.gates.length ? gateHelp : '') +
        '<button id="resume" class="primary">' +
        icon('play') +
        'Weiter</button>' +
        '<div class="actions"><button id="restart">Neustart</button><button id="backMenu">Hauptmenü</button></div>'
    );
    $('resume').onclick = resume;
    $('restart').onclick = start;
    $('backMenu').onclick = menu;
  }
  function resume() {
    modal.close();
    phase = 'run';
    last = performance.now();
  }
  $('pause').onclick = pause;
  $('home').onclick = menu;
  window.addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  addEventListener('pagehide', () => {
    hush();
    save();
  });
  function turn(i, d) {
    if (phase === 'run' && round.cats[i]) Snake.enqueue(round.cats[i], d);
  }
  function makePads() {
    $('pads').replaceChildren();
    round.cats.forEach((_, i) => {
      const pad = document.createElement('div');
      pad.className = 'dpad';
      ['rechts', 'unten', 'links', 'oben'].forEach((name, d) => {
        const b = document.createElement('button');
        b.setAttribute('aria-label', (i ? 'Milo ' : 'Ted ') + name);
        b.innerHTML = icon('arrow');
        b.firstChild.style.transform = 'rotate(' + 90 * d + 'deg)';
        b.onpointerdown = (e) => {
          e.preventDefault();
          turn(i, d);
        };
        b.onclick = (e) => {
          if (!e.detail) turn(i, d);
        };
        pad.append(b);
      });
      $('pads').append(pad);
    });
  }
  const swipes = new Map();
  $('stage').onpointerdown = (e) => {
    if (phase !== 'run') return;
    e.target.setPointerCapture(e.pointerId);
    swipes.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      i: mode === 'duo' && e.clientX > innerWidth / 2 ? 1 : 0,
    });
  };
  $('stage').onpointermove = (e) => {
    const a = swipes.get(e.pointerId);
    if (!a) return;
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
    turn(a.i, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3);
    a.x = e.clientX;
    a.y = e.clientY;
  };
  $('stage').onlostpointercapture = (e) => swipes.delete(e.pointerId);
  addEventListener('pointerdown', (event) => {
    if (
      phase !== 'menu' ||
      modal.open ||
      !petArea ||
      event.button !== 0 ||
      event.target.closest('button,select,a,#panel')
    )
      return;
    const { x, y, r } = petArea;
    const bounds = $('stage').getBoundingClientRect();
    if (Math.hypot(event.clientX - bounds.left - x, event.clientY - bounds.top - y) > r) return;
    menuFx.pet = scene - menuStart;
    purr();
  });
  let target = null;
  addEventListener('pointermove', (e) => {
    target = { x: e.clientX, y: e.clientY };
    if (!mouse) mouse = { ...target };
  });
  document.documentElement.addEventListener('pointerleave', () => {
    mouse = null;
    target = null;
  });
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    if (phase === 'menu') {
      if (modal.open || e.target.closest('select')) return;
      const menuTarget = e.target === document.body || e.target.closest('[data-mode], #start');
      if (menuTarget && ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) {
        e.preventDefault();
        const change = ['ArrowUp', 'KeyW'].includes(e.code) ? -1 : 1;
        const index = (modeOrder.indexOf(mode) + change + modeOrder.length) % modeOrder.length;
        choose(modeOrder[index]);
        document.activeElement?.blur();
        sound([420 + index * 60], 0.045);
        return;
      }
      if (menuTarget && ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(e.code)) {
        e.preventDefault();
        const change = ['ArrowLeft', 'KeyA'].includes(e.code) ? -1 : 1;
        $('speed').selectedIndex = Math.max(0, Math.min(Snake.speeds.length - 1, saved.speed + change));
        $('speed').onchange();
        return;
      }
      if (e.target.closest('[data-mode][aria-pressed="false"]')) return;
      if (menuTarget && ['Enter', 'Space'].includes(e.code)) {
        e.preventDefault();
        start();
      }
      return;
    }
    if (e.code === 'KeyR') {
      e.preventDefault();
      start();
      return;
    }
    if (modal.open && e.code === 'Escape') return;
    if (['KeyP', 'Space', 'Escape'].includes(e.code) && phase !== 'ended') {
      e.preventDefault();
      if (phase === 'pause') resume();
      else pause();
      return;
    }
    if (phase === 'ended' && e.code === 'Space') {
      e.preventDefault();
      $('again').click();
      return;
    }
    const d = ['KeyD', 'KeyS', 'KeyA', 'KeyW', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].indexOf(
      e.code
    );
    if (d >= 0) {
      e.preventDefault();
      turn(mode === 'duo' && d >= 4 ? 1 : 0, d % 4);
    }
  });
  const portrait = matchMedia('(max-aspect-ratio:6/5)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  function frame(now) {
    const dt = Math.max(0, Math.min(now - last, 250));
    last = now;
    if (phase !== 'pause') scene += dt / 1000;
    if (scene > noticeEnd) $('toast').hidden = true;
    if (phase === 'menu') {
      if (mouse && target) {
        const follow = 1 - Math.exp(-dt / 105);
        mouse.x += (target.x - mouse.x) * follow;
        mouse.y += (target.y - mouse.y) * follow;
      }
      if (now - lastPaint >= (reduced.matches ? 150 : 15)) {
        const time = scene - menuStart;
        const fx = reduced.matches ? { pet: time - menuFx.pet < 1.3 ? 1.36 : -10 } : menuFx;
        petArea = stage.menu(
          reduced.matches ? 1.6 : time,
          mouse,
          reduced.matches ? -10 : twitch - menuStart,
          portrait.matches,
          fx
        );
        lastPaint = now;
      }
    } else {
      if (phase === 'run') {
        elapsed += dt;
        while (elapsed >= step && phase === 'run') {
          elapsed -= step;
          update(scene - elapsed / 1000);
          step = Snake.interval(round);
        }
      } else if (phase === 'ending') {
        // The result is final. Only finish the last step, including its original remainder.
        elapsed += dt;
        if (scene - endTime >= 0.76) finish();
      }
      if (phase === 'run' || phase === 'ending') bites(scene);
      if (phase === 'ending' && scene >= resultAt) {
        resultAt = Infinity;
        if (saved.sound && round.cats.some((c) => c.dead === 'self')) {
          mew.currentTime = 0;
          mew.play().catch(() => {});
        }
        sound(round.status === 'won' ? [392, 523, 659, 784, 1046] : [294, 220, 147]);
      }
      if (phase === 'run' || phase === 'ending' || now - lastPaint > 120) {
        const alpha = Math.min(1, elapsed / step);
        stage.game(round, alpha, scene, visual, reduced.matches);
        lastPaint = now;
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

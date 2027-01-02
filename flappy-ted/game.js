(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const { levels, gear, modes, worlds, powers, weather } = Flight;
  const panel = $('#panel'),
    content = $('#content'),
    menu = $('#menu'),
    hud = $('#hud'),
    hint = $('#hint');
  const key = 'nassfutter.flappy-ted.v1';
  let raw;
  try {
    raw = JSON.parse(localStorage.getItem(key));
  } catch {}
  const stats = Flight.profile(raw);
  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(stats));
    } catch {
      $('#storage').hidden = false;
    }
  };
  const lines = {
    menu: [
      'Viel zu wenig Flügel.',
      'Ich habe schwere Knochen.',
      'Aerodynamik ist eine Meinung.',
      'Katzen sind nicht dafür gebaut.',
      'Muss ich das wirklich?',
      'Meine Flügel sind unterdimensioniert.',
    ],
    crash: [
      'Die Schwerkraft ist unfair.',
      'Das war eine kontrollierte Landung.',
      'Ich hätte weniger frühstücken sollen.',
      'Ich wollte genau da hin.',
      'Hat das jemand gesehen?',
      'Den Karton nehme ich mit.',
      'Landung auf allen vier Speckrollen.',
      'Das war die Bodenprobe.',
    ],
    fall: [
      'Landeanflug eingeleitet.',
      'Wo ist die Landebahn?',
      'Martin, fang mich!',
      'Ich sinke mit Würde.',
      'Mayday! Miau!',
      'Die Luft hat ein Loch.',
    ],
    near: [
      'War noch Platz für ein Schnurrhaar.',
      'Das zählt als Bürsten.',
      'Da passt ein Kater durch!',
      'Eingeatmet. Durchgepasst.',
      'Ich habe kurz den Bauch eingezogen.',
      'Mein Fell ist jetzt gescheitelt.',
    ],
    tired: [
      'Wann kommt der Bordservice?',
      'Kurze Pause auf der nächsten Wolke?',
      'Meine Pfoten kribbeln.',
      'Zählt das schon als Sport?',
      'Wer hat den Motor abgestellt?',
      'Ich kündige als Vogel.',
    ],
    record: [
      'Schreib das auf, Martin!',
      'Weltklasse. Zumindest im Wohnzimmer.',
      'Und das ganz ohne Diät.',
      'Sind die Kameras an?',
      'Der Himmel gehört mir.',
    ],
    miss: [
      'Gilt als Aufwärmen.',
      'Das üben wir noch.',
      'Was für ein weiches Hindernis.',
      'Das war nur der Testanflug.',
    ],
    wind: [
      'Föhnfrisur gratis!',
      'Wer hat das Fenster geöffnet?',
      'Das Frühstück zieht nach unten.',
      'Ich werde rückwärts geföhnt.',
    ],
    save: ['Neun Leben, Baby!', 'Versichert bei Martin.', 'Danke, Luftpolster!'],
  };
  const choose = (a) => a[Math.floor(Math.random() * a.length)];
  const advice = {
    calm: 'Fliege durch alle Öffnungen.',
    bob: 'Die Öffnungen schaukeln auf und ab.',
    snow: 'Die Gondeln schaukeln im Schnee.',
    shutters: 'Vorsicht, die Durchgänge ziehen sich zusammen.',
    wind: 'Böen ändern Tempo und Auftrieb.',
    bolt: 'Bei „!“ schlägt gleich oben ein Blitz ein.',
    storm: 'Böen und Blitze! Halte bei „!“ etwas tiefer.',
    orbit: 'Weniger Schwerkraft, längere Flüge.',
    satellite: 'Tore 7–9 · Oben je +3 Punkte, unten mehr Platz.',
    dream: 'Böen und wandernde, enge Lücken.',
  };
  const tasks = {
    26: 'Oben durch · Nimm bei den Toren 7–9 die obere Route.',
    32: 'Haarscharf · Gewinne mit mindestens zwei knappen Durchflügen.',
  };
  const modeHint = {
    classic: 'Ein Punkt pro Durchflug.',
    training: 'Mehr Platz und beliebig viele Versuche.',
    chaos: 'Sammle Extras und achte auf den Wind.',
  };
  const itemHelp = [
    'Temposchub',
    'Leichter fallen',
    'Schützt einmal',
    '3 Bonuspunkte',
    'Autopilot',
    '5 Sekunden Schutz',
  ];
  let f = null,
    fx,
    page = '',
    elapsed = 0,
    last = 0,
    ready = false,
    startPending = false,
    textUntil = 0,
    nextQuote = 0,
    lastUnlock = 0;
  const play = (name) => Sound.play(name, f?.world ?? -1);
  function setText(el, str) {
    if (el.textContent !== str) el.textContent = str;
  }
  function toast(str, seconds = 1.6) {
    const node = $('#toast');
    node.textContent = str;
    node.hidden = false;
    textUntil = elapsed + seconds;
  }
  function quip(id) {
    if (stats.comments && elapsed > textUntil) toast(choose(lines[id]));
  }
  function syncSound() {
    const btn = $('[data-action=sound]');
    btn.setAttribute('aria-label', stats.sound ? 'Ton ausschalten' : 'Ton einschalten');
    btn.querySelector('use').setAttribute('href', stats.sound ? '#volume' : '#mute');
  }
  function syncGuide() {
    const el = $('#hint button');
    el.textContent = 'Flugbahnhilfe ' + (stats.guide ? 'an' : 'aus');
    el.setAttribute('aria-pressed', String(stats.guide));
  }
  function showMenu() {
    save();
    panel.close();
    page = '';
    f = null;
    menu.hidden = false;
    hud.hidden = true;
    $('#toast').hidden = true;
    nextQuote = elapsed + 6;
    $('#quote').textContent = stats.comments ? lines.menu[1] : '';
    syncSound();
  }
  function show(id, title, markup) {
    page = id;
    $('#heading').textContent = title;
    content.innerHTML = markup;
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    panel.querySelector('button').focus({ preventScroll: true });
  }
  function btn(action, title, style = '') {
    return '<button class="tile ' + style + '" data-action="' + action + '">' + title + '</button>';
  }
  function toggle(id, title) {
    return (
      '<button class="toggle" data-action="' +
      id +
      '" aria-pressed="' +
      stats[id] +
      '">' +
      title +
      '<b>' +
      (stats[id] ? 'An' : 'Aus') +
      '</b></button>'
    );
  }
  const unlocked = () => gear.filter((g) => g[2](stats)).length;
  function settings() {
    show(
      'settings',
      'Einstellungen',
      toggle('sound', 'Geräusche') +
        toggle('comments', 'Teds Kommentare') +
        toggle('motion', 'Hintergrund und Bewegungseffekte') +
        toggle('guide', 'Flugbahnhilfe im Training') +
        '<p>Ein Tipp, Klick oder Druck auf die Leertaste hebt Ted an. Gedrückthalten gibt keinen weiteren Schub. Mit P oder Esc pausierst du.</p>' +
        '<p>Bleiben Kopf und Bauch ohne Berührung weniger als 12 Weltpixel vom Hindernis entfernt, zählt der Durchflug als knapp. Eine Rettung sichert dir den normalen Torpunkt.</p>' +
        '<p>In Kurs 26 und 32 wartet nach dem ersten Sieg jeweils eine freiwillige Flugaufgabe.</p>' +
        btn('close', 'Fertig', 'gold'),
    );
  }
  function medal(gates) {
    const rank = Math.min(4, Math.floor(gates / 10));
    const names = ['Keine Medaille', 'Bronze', 'Silber', 'Gold', 'Platin'];
    const colors = ['#99a8aa', '#d3915d', '#c5ced8', '#ffd24a', '#8aede5'];
    return '<p><span aria-hidden="true" style="color:' + colors[rank] + '">◆</span> ' +
      names[rank] + (rank < 4 ? ' · ' + names[rank + 1] + ' ab ' + (rank + 1) * 10 + ' Toren' : ' · 40+ Tore') + '</p>';
  }
  function records() {
    const numbers = [
      ...Object.keys(modes).map((m) => [modes[m], stats.best[m]]),
      ['Flügelschläge', stats.flaps],
      ['Distanz', Math.floor(stats.meters) + ' m'],
      ['Fehlversuche', stats.fails],
      ['Knappe Durchflüge', stats.close],
      ['Durchflogene Tore', stats.gates],
      ['Extras', stats.items],
    ];
    show(
      'records',
      'Rekorde',
      '<h3>Persönliche Bestwerte</h3><div class="stats">' +
        numbers.map(([label, n]) => '<div class="stat"><b>' + n + '</b>' + label + '</div>').join('') +
        '</div><h3>Klassisch</h3>' + medal(stats.best.classic) + '<h3>Erfolge · ' +
        unlocked() +
        ' / 10</h3><p>' +
        stats.done.length +
        ' von 32 Leveln geschafft</p>' +
        gear
          .map(
            ([name, goal, check]) =>
              '<div class="toggle ' +
              (check(stats) ? 'success' : '') +
              '"><span>' +
              goal +
              '</span><span>' +
              (check(stats) ? '✓ ' : '') +
              name +
              '</span></div>',
          )
          .join('') +
        btn('gear', 'Accessoires', 'gold'),
    );
  }
  function wardrobe() {
    const card = (i, name, goal, open) =>
      '<button class="option" data-action="wear' +
      i +
      '" aria-pressed="' +
      (stats.gear === i) +
      '" ' +
      (open ? '' : 'disabled') +
      '>' +
      name +
      '<small>' +
      (stats.gear === i ? '✓ Angelegt' : open ? 'Anlegen' : goal) +
      '</small></button>';
    const y = panel.scrollTop;
    show(
      'gear',
      'Accessoires · ' + unlocked() + ' / 10',
      '<canvas id="preview" width="800" height="240"></canvas><div class="gear">' +
        card(-1, 'Nur Ted', '', true) +
        gear.map(([name, goal, check], i) => card(i, name, goal, check(stats))).join('') +
        '</div>' +
        btn('close', 'Fertig', 'gold'),
    );
    panel.scrollTop = y;
  }
  function campaign() {
    let html = '<p>' + stats.done.length + ' / 32 Level geschafft · Wähle deinen Flug</p>';
    worlds.forEach((world, w) => {
      html +=
        '<section class="route" style="background-image:url(art/world' +
        w +
        '.webp)"><h3>' +
        world +
        '</h3><div>';
      for (let i = 4 * w; i < 4 * w + 4; i++) {
        const done = stats.done.includes(i);
        html +=
          '<button class="tile ' +
          (done ? 'gold' : '') +
          '" data-action="level' +
          i +
          '" title="' +
          levels[i].name +
          '" aria-label="Level ' +
          (i + 1) +
          ' · ' +
          levels[i].name +
          (done ? ' · geschafft' : '') +
          '">' +
          (i + 1) +
          (done ? ' ✓' : '') +
          '</button>';
      }
      html += '</div></section>';
    });
    show('campaign', 'Kampagne', html);
  }
  function start(mode, level = 0) {
    Sound.reset();
    page = '';
    panel.close();
    document.activeElement?.blur();
    startPending = false;
    f = Flight.make(mode, level);
    fx = {
      task: f.plan && stats.done.includes(level) ? tasks[f.plan.number] : null,
      mood: '',
      moodTime: 0,
      lag: 0,
      dead: 0,
      feathers: [],
      record: false,
      initial: gear.filter((g) => g[2](stats)).map((g) => g[0]),
      earned: [],
      fallAt: 2,
      ambientAt: 6,
      landed: false,
    };
    lastUnlock = unlocked();
    menu.hidden = true;
    hud.hidden = false;
    hint.hidden = false;
    $('#toast').hidden = true;
    textUntil = 0;
    $('#hint h2').textContent = f.plan ? f.plan.number + ' · ' + f.plan.name : modes[mode];
    $('#hint span').textContent = fx.task || (f.plan ? advice[f.rule] : modeHint[mode]);
    $('#hint button').hidden = mode !== 'training';
    syncGuide();
    updateHud();
    play('world');
  }
  function pause() {
    if (!f || !['ready', 'flying'].includes(f.state)) return;
    save();
    const extra =
      f.mode === 'training'
        ? toggle('guide', 'Flugbahnhilfe')
        : f.mode === 'chaos'
          ? '<div class="stats">' +
            powers
              .map(
                (name, i) =>
                  '<div class="stat"><i class="sprite" style="--sx:' +
                  (((i + 6) % 4) * 100) / 3 +
                  '%;--sy:' +
                  Math.floor((i + 6) / 4) * 50 +
                  '%"></i><br>' +
                  name +
                  '<br>' +
                  itemHelp[i] +
                  '</div>',
              )
              .join('') +
            '</div>'
          : '';
    show(
      'pause',
      'Pause',
      btn('resume', 'Weiterfliegen', 'gold') +
        toggle('sound', 'Geräusche') +
        extra +
        '<div class="actions">' +
        btn('retry', 'Neustart') +
        btn('menu', 'Hauptmenü') +
        '</div>' +
        (f.plan ? btn('campaign', 'Level wählen') : ''),
    );
  }
  function resume() {
    page = '';
    panel.close();
    document.activeElement?.blur();
    last = performance.now();
  }
  function taskResult(won) {
    const hint = tasks[f.plan?.number];
    if (!hint || !stats.done.includes(f.level)) return '';
    // "Noch mal" flaps immediately, so show the invitation before that tap.
    if (!fx.task) return '<p>Freiwillige Aufgabe für den nächsten Flug<br><b>' + hint + '</b></p>';
    const upper = f.plan.number === 26;
    const success = upper ? f.upperRoute === 3 : won && f.close >= 2;
    const title = success ? (upper ? 'Oben durch' : 'Haarscharf') + ' geschafft!' : hint;
    const detail = upper
      ? `Obere Route ${f.upperRoute}/3`
      : f.tightest
          .map(({ gate, distance }) => `Tor ${gate} · ${distance.toFixed(2).replace('.', ',')} Weltpixel`)
          .join('<br>') || 'Noch kein sauberer Durchflug';
    return `<p${success ? ' class="success"' : ''}><b>${title}</b><br>${detail}</p>`;
  }
  function finish() {
    save();
    $('#toast').hidden = true;
    const won = f.state === 'won',
      next = won && f.level < 31;
    const note = won
      ? stats.done.length === 32
        ? 'Alle 32 Level geschafft!'
        : worlds[f.world] + ' · ' + f.plan.name
      : stats.comments
        ? choose(lines.crash)
        : 'Flug beendet';
    show(
      'result',
      won ? 'Level geschafft!' : fx.record ? 'Neuer Rekord!' : 'Gelandet!',
      '<p>' +
        note +
        '</p><div id="result">' +
        f.score +
        (f.score === 1 ? ' Punkt' : ' Punkte') +
        '</div>' +
        '<p>Rekord ' +
        stats.best[f.mode] +
        ' · ' +
        Math.floor(f.meters) +
        ' m · ' +
        f.flaps +
        (f.flaps === 1 ? ' Flügelschlag' : ' Flügelschläge') +
        '</p>' +
        (f.mode === 'classic' ? medal(f.passed) : '') +
        taskResult(won) +
        fx.earned.map((name) => '<p class="success">Freigeschaltet · ' + name + '</p>').join('') +
        (next ? btn('level' + (f.level + 1), 'Nächstes Level', 'gold') : '') +
        btn('retry', 'Noch mal', next ? '' : 'gold') +
        '<div class="actions">' +
        (f.plan ? btn('campaign', 'Levelwahl') : '') +
        btn('menu', 'Hauptmenü') +
        '</div>',
    );
    play(won ? 'purr' : 'meow');
  }
  function checkRewards() {
    const n = unlocked();
    if (n > lastUnlock) {
      for (const [name, , ok] of gear)
        if (ok(stats) && !fx.initial.includes(name) && !fx.earned.includes(name)) {
          fx.earned.push(name);
          toast('Freigeschaltet · ' + name);
        }
      lastUnlock = n;
      save();
    }
  }
  function puff(n) {
    if (!stats.motion) return;
    for (let i = 0; i < n; i++)
      fx.feathers.push({
        x: -24,
        y: f.y - 12,
        vx: -84 - Math.random() * 137,
        vy: -112 + Math.random() * 100,
        life: 1.26,
        angle: Math.random() * 5,
        size: 10 + Math.random() * 16,
      });
    play('feather');
  }
  function react(mood, time) {
    fx.mood = mood;
    fx.moodTime = time;
  }
  function events() {
    for (const event of f.events) {
      if (event === 'flap') {
        stats.flaps++;
        play('flap');
        if (f.flaps % 3 === 1) puff(1);
      } else if (event === 'point' || event === 'near') {
        stats.gates++;
        play(event);
        if (event === 'near') {
          stats.close++;
          fx.breeze = { gate: f.nearGate, start: elapsed };
          quip('near');
        } else if (f.t > 14 && f.passed % 5 === 0) quip('tired');
      } else if (event.startsWith('item')) {
        const id = Number(event.slice(4));
        stats.items++;
        play('item');
        toast(powers[id] + ' · ' + itemHelp[id]);
      } else if (event === 'miss' || event === 'save') {
        if (event === 'miss') {
          stats.fails++;
          puff(4);
          play('land');
        } else {
          fx.rescue = { ...f.rescue, start: elapsed };
          play('save');
        }
        react('offended', 0.75);
        quip(event);
      } else if (event === 'weather') {
        if (f.t > 1 && stats.comments) {
          const shower = ['Pommes im Anflug!', 'Wolle von oben!', 'Dosenöffner bereithalten!'][f.weather % 3];
          toast(f.weather % 2 ? shower : choose(lines.wind));
        }
      } else if (event === 'crash') {
        stats.fails++;
        play('crash');
        puff(11);
        $('#toast').hidden = true;
      } else if (event === 'won') {
        if (!stats.done.includes(f.level)) stats.done.push(f.level);
        react('grin', 1.1);
        play('won');
      } else play(event);
    }
    if (f.score > stats.best[f.mode]) {
      stats.best[f.mode] = f.score;
      if (!fx.record) {
        fx.record = true;
        if (!f.events.includes('near') && f.state !== 'won') play('record');
        react('grin', 0.85);
        toast('Neuer Rekord!' + (stats.comments ? ' ' + choose(lines.record) : ''));
      }
      save();
    }
    f.events.length = 0;
    checkRewards();
    if (f.state !== 'flying') save();
  }
  function input() {
    if (!f || page) return;
    if (!ready) {
      startPending = true;
      return;
    }
    if (f.state === 'crash' && fx.dead >= 0.8) {
      start(f.mode, f.level);
    }
    if (Flight.flap(f)) {
      fx.from = fx.pose;
      hint.hidden = true;
      events();
    }
  }
  function updateHud() {
    setText($('#score'), String(f.plan ? f.passed : f.score) + (f.plan ? ' / ' + f.plan.route.length : ''));
    setText($('#best span'), String(stats.best[f.mode]));
    const effects = [];
    if (f.weather >= 0) effects.push(weather[f.weather % weather.length][0]);
    for (const [key, i] of [
      ['boost', 0],
      ['light', 1],
      ['auto', 4],
      ['bubble', 5],
    ]) {
      if (f[key] > 0) effects.push(powers[i] + ' ' + Math.ceil(f[key]) + ' s');
    }
    if (f.rule==='satellite') effects.push(f.score+' Punkte');
    if (f.shield) effects.push('Luftballon');
    if (f.mode === 'training') effects.push('Fehlversuche ' + f.fails);
    setText($('#effects'), effects.join(' · '));
  }
  function act(id) {
    Sound.enable(stats.sound);
    play('click');
    if (id === 'close') {
      if (page === 'pause') return resume();
      return showMenu();
    }
    if (id === 'menu') return showMenu();
    if (id === 'resume') return resume();
    if (id === 'pause') return pause();
    if (id === 'campaign') return campaign();
    if (id.startsWith('level')) return start('campaign', Number(id.slice(5)));
    if (id === 'retry') {
      const instant = page === 'result';
      start(f.mode, f.level);
      if (instant) input();
      return;
    }
    if (id in modes) return start(id);
    if (id === 'gear') return wardrobe();
    if (id === 'records') return records();
    if (id === 'settings') return settings();
    if (id.startsWith('wear')) {
      const i = Number(id.slice(4));
      if (i === -1 || gear[i]?.[2](stats)) stats.gear = i;
      play('purr');
      save();
      wardrobe();
      return;
    }
    if (['motion', 'guide', 'comments', 'sound'].includes(id)) {
      stats[id] = !stats[id];
      save();
      if (id === 'sound') {
        Sound.enable(stats.sound);
        play('purr');
        syncSound();
      }
      syncGuide();
      if (page === 'pause') pause();
      if (page === 'settings') settings();
    }
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (el) act(el.dataset.action);
  });
  $('#scene').addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    Sound.enable(stats.sound);
    input();
  });
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    act('close');
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === 'KeyP' || (e.key === 'Escape' && !page)) {
      if (page === 'pause') resume();
      else if (!page) pause();
      return;
    }
    if (e.code !== 'Space') return;
    if (page === 'result') {
      e.preventDefault();
      start(f.mode, f.level);
      input();
      return;
    }
    if (page || (!f && e.target.closest?.('button,a'))) return;
    e.preventDefault();
    Sound.enable(stats.sound);
    if (!f) start('classic');
    input();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      save();
      if (!page && f?.state === 'flying') pause();
    }
  });
  window.addEventListener('pagehide', save);

  function tick(dt) {
    fx.moodTime -= dt;
    if (f.state === 'flying') {
      const before = f.meters;
      Flight.advance(f, dt);
      stats.meters += f.meters - before;
      events();
      if (f.state === 'flying' && f.vy > 400 && f.t > fx.fallAt) {
        quip('fall');
        fx.fallAt = f.t + 6;
      }
      if (f.t >= fx.ambientAt) {
        play('world');
        fx.ambientAt += 8;
        save();
      }
      fx.lag += (f.angle - fx.lag) * (1 - Math.exp(-dt * 8));
      updateHud();
    } else if (f.state === 'crash' || f.state === 'won') {
      fx.dead += dt;
      if (f.state === 'crash' && fx.dead >= Scene.LAND_TIME && !fx.landed) {
        play('land');
        fx.landed = true;
      }
      if (fx.dead >= (f.state === 'won' ? 0.85 : 1.38)) finish();
    }
    for (const a of fx.feathers) {
      a.x += dt * a.vx;
      a.y += dt * a.vy;
      a.vy += dt * 212;
      a.life -= dt;
      a.angle += dt * 4;
    }
    fx.feathers = fx.feathers.filter((a) => a.life > 0);
  }
  function frame(now) {
    const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
    last = now;
    if (!page) elapsed += dt;
    if (elapsed >= textUntil) $('#toast').hidden = true;
    if (page === 'gear') {
      const preview = $('#preview').getContext('2d');
      preview.clearRect(0, 0, 800, 240);
      Ted.draw(preview, 415, 134, 236, now / 1000, { gear: stats.gear, beat: (now / 1000) % 0.5 });
    } else if (!page && !f) {
      Scene.menu(stats.motion ? elapsed : 0, stats);
      if (stats.comments && elapsed >= nextQuote) {
        $('#quote').textContent = choose(lines.menu);
        nextQuote = elapsed + 6;
      }
    } else if (!page) {
      tick(dt);
      Scene.game(f, elapsed, stats, fx);
    }
    requestAnimationFrame(frame);
  }
  showMenu();
  Ted.ready
    .then(() => {
      ready = true;
      if (startPending) input();
      last = performance.now();
      requestAnimationFrame(frame);
    })
    .catch(() => {
      toast('Bilder konnten nicht geladen werden. Bitte lade die Seite neu.', 60);
    });
})();

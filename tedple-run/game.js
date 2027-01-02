(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const home = $('home'),
    hud = $('hud'),
    canvas = $('scene'),
    panel = $('panel'),
    contents = $('contents');
  const cue = $('cue'),
    note = $('note'),
    warning = $('peril'),
    touchpad = $('touchpad');
  const audio = new RunSound();
  const rooms = [
    'Wohnzimmer',
    'Küche',
    'Waschküche',
    'Wintergarten',
    'Paketflur',
    'Balkon',
    'Treppenhaus',
    'Über den Dächern',
    'Keller',
    'Hängebrücke',
    'Supermarkt',
  ];
  const powers = {
    magnet: ['Thunfischmagnet', 'Zieht Fischlis aus allen Spuren an. Folge dem goldenen Faden.'],
    ghost: ['Geisterpfote', 'Lauf durch Hindernisse hindurch. Abbiegen musst du selbst.'],
    boost: ['Zoomies', '30 % schneller, freie Bahn und automatische Kurven.'],
    can: ['Goldene Dose', 'Sofort extra Fischlis für diese Runde.'],
  };
  const tedPortrait = '<img class="portrait" alt="Ted" src="../assets/cast/ted.webp">';
  const collars = [
    ['Sonnengelb', 0xffc531, 0],
    ['Kirschrot', 0xfa3038, 25],
    ['Aquablau', 0x00d5ed, 50],
    ['Waldmeister', 0x62d53e, 85],
    ['Himbeere', 0xed4bc3, 130],
    ['Eisblau', 0xdcfaff, 200],
  ];
  const actors = [
    ['Martin', 'Ich wollte nur die Krümel vom Burger wegsaugen.'],
    ['Lara', 'Ted, du hast das ganze Wohnzimmer umgeräumt.'],
    ['Diana', 'Und das war erst der Eco-Modus.'],
    ['Ted', 'Ich bin nicht geflüchtet. Ich habe die Wohnung inspiziert.'],
  ];
  const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  const settings = {
    music: 'Musik',
    effects: 'Geräusche',
    hints: 'Richtungshilfen',
    buttons: 'Pfeiltasten im Bild',
    motion: 'Kamerabewegung',
  };
  let storage;
  try {
    storage = window.localStorage;
  } catch {
    /* Browser blocks storage access. */
  }
  const progress = TedProgress.read(storage, collars.length, false);
  const save = progress.data;
  let canSave = progress.persist();
  function store() {
    canSave = progress.persist();
    refresh();
  }
  const rings = {};
  for (const kind of TedProgress.kinds) {
    if (kind === 'can') continue;
    const el = document.createElement('div');
    el.style.setProperty('--tint', TedPowerArt[kind].color);
    el.innerHTML = '<img alt="' + powers[kind][0] + '" src="' + TedPowerArt[kind].src + '"><b></b>';
    el.hidden = true;
    $('badges').append(el);
    rings[kind] = el;
  }
  function refresh() {
    $('best').textContent = ($('strict').checked ? save.strict : save.best) + ' m';
    $('balance').textContent = save.bank;
    $('storage').hidden = canSave;
    touchpad.hidden = !save.buttons;
    audio.setEffects(save.effects);
    audio.setMusic(save.music);
  }
  let m,
    world,
    mode = 'home',
    view = '',
    previous = 0,
    frame = 0,
    tap = null;
  let endTime = 0,
    settled = false,
    record = false,
    noteUntil = 0,
    lean = 0,
    look = 0,
    glanceAt = 0,
    nextLook = 1,
    side = 1,
    glanceNo = 0;
  let noiseAt = 0,
    slow = 0,
    intro = 0,
    introSeen = false;
  const introDuration = 1.8;
  const touchScreen = matchMedia('(pointer: coarse)').matches;
  const smooth = (t) => {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  };
  const action = (name, text, primary = false) =>
    '<button data-act="' + name + '"' + (primary ? ' class="primary"' : '') + '>' + text + '</button>';
  const buttons = (...rows) => '<div class="actions">' + rows.join('') + '</div>';
  const stats = () =>
    '<div class="stats"><div><b>' +
    Math.floor(m.distance) +
    ' m</b><small>Distanz</small></div><div><b>' +
    m.fish +
    '</b><small>Fischlis</small></div><div><b>' +
    (m.strict ? save.strict : save.best) +
    ' m</b><small>Rekord</small></div></div>';
  const headline = (s) => '<h2 id="headline">' + s + '</h2>';
  function powerShop() {
    let html =
      headline('Power-ups') +
      '<p class="budget">' +
      icon('fish') +
      save.bank +
      ' Fischlis · Sammle die Abzeichen im Lauf. Verbesserungen bleiben dir erhalten.</p>';
    for (const kind of TedProgress.kinds) {
      const [name, description] = powers[kind],
        level = save.levels[kind],
        cost = TedProgress.prices[level],
        amounts = TedRunModel.effects[kind];
      const unit = kind === 'can' ? ' Fischlis' : ' s';
      const label = amounts[level] + unit + (cost ? ' → ' + amounts[level + 1] + unit : ' · Max.');
      html +=
        '<div class="power"><img alt="" src="' +
        TedPowerArt[kind].src +
        '"><div><b>' +
        name +
        '</b><small>' +
        description +
        '</small><strong>' +
        label +
        '</strong></div>' +
        (cost
          ? '<button data-upgrade="' +
            kind +
            '" aria-label="' +
            name +
            ' für ' +
            cost +
            ' Fischlis verbessern" ' +
            (save.bank < cost ? 'disabled' : '') +
            '>' +
            cost +
            icon('fish') +
            '</button>'
          : '<b class="max">✓</b>') +
        '</div>';
    }
    return html + buttons(action('back', 'Fertig', true));
  }
  function dialog(page) {
    view = page;
    let html = '';
    $('close').hidden = ['end', 'pause'].includes(page);
    if (page === 'powers') html = powerShop();
    else if (page === 'records') {
      html =
        '<div class="titleRow">' +
        tedPortrait +
        headline('Teds Rekorde') +
        '</div>' +
        '<div class="recordList"><p>Endloslauf <b>' +
        save.best +
        ' m</b></p><p>Fehlkurven-Klassik <b>' + save.strict + ' m</b></p><p>Früherer Klassiker <b>' +
        save.classic +
        ' m</b></p><p>Läufe insgesamt <b>' +
        save.runs +
        '</b></p><p>Fischlis <b>' +
        save.bank +
        '</b></p></div>' +
        '<p>Der Klassiker-Rekord stammt aus der ersten, gemütlicheren Version. Für das neue Tempo zählt dein Endloslauf.</p>' +
        buttons(action('back', 'Fertig', true));
    } else if (page === 'help') {
      html =
        headline('So geht’s') +
        '<p>Ted rennt von selbst. Wische im Bild oder nutze die Pfeiltasten und WASD.</p>' +
        '<div class="guide"><b>← →</b><span>Spur wechseln oder der Kurve folgen</span><b>↑</b><span>Über niedrige Hindernisse springen</span><b>↓</b><span>Unter blauen Markierungen durchrutschen</span></div><p>Am Abzweig geht es links gemütlich durchs Wohnzimmer. Rechts bricht die Wand auf. Auf dem Balkon gibt es doppelte Fischlis bei 10 % mehr Tempo. Danach nimmst du den Umweg durch Küche, Waschküche oder Supermarkt. An der nächsten Ecke treffen sich die Wege wieder.</p>' +
        '<p>Gelb zeigt dir, wann du wischen kannst. Kurz vor der Landung kannst du bereits nach unten wischen. Am Ende einer Rutschpartie kannst du den nächsten Sprung genauso vormerken. Ted bleibt tief, bis sein Rücken durch ist.</p>' +
        '<p>Ab 300 m zählen Fischlis doppelt, ab 800 m dreifach.</p>' +
        '<p>Leuchtende Abzeichen geben dir Power-ups. Im Hauptmenü kannst du sie dauerhaft verbessern. Dem Saugroboter kannst du ausweichen oder über ihn springen. Im Paketflur rollt Dianas Wäschewagen über zwei Spuren.</p>' +
        '<p>Folge den goldenen Fischlis über brüchige Böden. Wechsle auf schmalen Stegen früh die Spur. Springe über kurze Dachlücken und weiche kippenden Schränken seitlich aus. Ein Absturz beendet den Lauf sofort. Geist und Zoomies tragen dich über den Abgrund.</p>' +
        '<p>Im Klassikmodus beendet eine verpasste Kurve den Lauf sofort.</p>' +
        '<p>Bei einem Zusammenstoss holt der Sauger auf. Halte sechs Sekunden durch, sonst erwischt er dich beim nächsten Fehler.</p>' +
        '<p>Mit Esc oder P pausierst du. Zusätzliche Pfeiltasten kannst du in den Einstellungen einblenden.</p>' +
        buttons(action('back', 'Alles klar', true));
    } else if (page === 'shop') {
      html =
        headline('Halsbänder') +
        '<p>Du hast ' +
        save.bank +
        ' Fischlis. Alle Farben sind gleich schnell.</p>';
      for (const [i, [name, color, cost]] of collars.entries()) {
        const owned = save.owned.includes(i),
          selected = i === save.collar;
        const label = selected ? 'Trägt Ted' : owned ? 'Anziehen' : cost + ' ' + icon('fish');
        html +=
          '<button class="collar" data-buy="' +
          i +
          '" aria-pressed="' +
          selected +
          '" ' +
          (!owned && cost > save.bank ? 'disabled' : '') +
          '><span><i style="background:#' +
          color.toString(16).padStart(6, '0') +
          '"></i>' +
          name +
          '</span><span>' +
          label +
          '</span></button>';
      }
      html += buttons(action('back', 'Fertig', true));
    } else if (page === 'options') {
      html = headline('Einstellungen');
      for (const [k, label] of Object.entries(settings))
        html +=
          '<button class="option" data-toggle="' +
          k +
          '" aria-pressed="' +
          save[k] +
          '">' +
          label +
          '<span>' +
          (save[k] ? 'An' : 'Aus') +
          '</span></button>';
      if (document.fullscreenEnabled)
        html += buttons(action('fullscreen', document.fullscreenElement ? 'Vollbild verlassen' : 'Vollbild'));
      html += buttons(action('back', 'Fertig', true));
    } else if (page === 'pause') {
      html =
        headline('Verschnaufpause') +
        stats() +
        buttons(
          action('resume', icon('play') + ' Weiter', true),
          action('options', 'Einstellungen'),
          action('help', 'So geht’s'),
          action('again', 'Neu starten'),
          action('home', 'Zum Hauptmenü'),
        );
    } else if (page === 'end') {
      const [name, line] = actors[(save.runs - 1) % actors.length];
      html =
        '<div class="titleRow">' +
        tedPortrait +
        headline(record ? 'Neuer Rekord!' : m.fell ? 'Abgestürzt!' : 'Erwischt!') +
        '</div>' +
        stats() +
        (m.missedTurn ? '<p>Kurve verpasst! Wische vor der Ecke in Pfeilrichtung.</p>' : '') +
        (m.fell ? '<p>Ted ist abgestürzt. Die goldenen Fischlis zeigen den sicheren Weg.</p>' : '') +
        '<div class="quote"><img alt="" src="../assets/cast/' +
        name.toLowerCase() +
        '.webp"><p><strong>' +
        name +
        '</strong>«' +
        line +
        '»</p></div>' +
        buttons(action('again', icon('play') + ' Nochmal', true), action('home', 'Zum Hauptmenü'));
    } else if (page === 'error') {
      html =
        headline('3D nicht verfügbar') +
        '<p>Die Wohnung benötigt WebGL 2. Aktiviere die Grafikbeschleunigung im Browser und lade die Seite neu.</p>' +
        buttons(action('reload', 'Neu laden', true), action('home', 'Zurück'));
    }
    contents.innerHTML = html;
    if (!panel.open) panel.showModal();
    contents.querySelector('.primary,button')?.focus({ preventScroll: true });
    panel.scrollTop = 0;
  }
  function closeDialog() {
    if (panel.open) panel.close();
    view = '';
  }
  function back() {
    if (view === 'pause') resume();
    else if (view === 'end' || view === 'error') goHome();
    else if (mode === 'paused') dialog('pause');
    else closeDialog();
  }
  function toggleFull() {
    const task = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.();
    task?.catch(() => {});
  }
  function settle() {
    if (!m || settled || !m.time) return;
    settled = true;
    const metres = Math.floor(m.distance);
    const key = m.strict ? 'strict' : 'best';
    record = metres > save[key];
    save[key] = Math.max(save[key], metres);
    save.bank += m.fish;
    save.runs++;
    store();
  }
  function goHome() {
    m?.clearInput();
    settle();
    closeDialog();
    cancelAnimationFrame(frame);
    mode = 'home';
    tap = null;
    home.hidden = false;
    hud.hidden = true;
    audio.chase(false);
    audio.pause(true);
    $('start').focus({ preventScroll: true });
  }
  function start() {
    m?.clearInput();
    settle();
    closeDialog();
    cancelAnimationFrame(frame);
    try {
      if (!world) world = new TedWorld(canvas);
      world.resize();
      world.reset(collars[save.collar][1]);
    } catch (err) {
      console.error(err);
      dialog('error');
      return;
    }
    m = new TedRunModel(Math.floor(Math.random() * 4294967296), save.levels, $('strict').checked);
    intro = save.motion && !introSeen ? introDuration : 0;
    introSeen = true;
    settled = record = false;
    mode = 'run';
    home.hidden = true;
    hud.hidden = false;
    cue.hidden = warning.hidden = note.hidden = true;
    hud.classList.remove('warn');
    tap = null;
    endTime = noteUntil = lean = look = glanceNo = slow = noiseAt = 0;
    side = 1;
    glanceAt = -10;
    nextLook = 0.83;
    audio.pause(false);
    audio.unlock();
    audio.resetRun();
    audio.chase(!intro, 0.7);
    audio.play('play');
    if (!intro) announce('Los, Ted!', 0.78);
    updateHUD();
    draw(0);
    previous = performance.now();
    frame = requestAnimationFrame(loop);
  }
  function pause() {
    if (mode !== 'run') return;
    cancelAnimationFrame(frame);
    mode = 'paused';
    tap = null;
    m.clearInput();
    audio.pause(true);
    dialog('pause');
  }
  function resume() {
    if (mode !== 'paused') return;
    closeDialog();
    audio.pause(false);
    mode = 'run';
    previous = performance.now();
    world.resize();
    frame = requestAnimationFrame(loop);
  }
  function move(action) {
    if (mode !== 'run') return;
    if (intro) {
      finishIntro();
      return;
    }
    m.input(action);
  }
  function finishIntro() {
    intro = 0;
    audio.chase(true, 0.7);
    announce('Los, Ted!', 0.78);
  }
  function announce(text, seconds = 1.4) {
    note.textContent = text;
    noteUntil = m.time + seconds;
    note.hidden = false;
  }
  function events() {
    for (const ev of m.drainEvents()) {
      audio.react(ev, m);
      if (['hit', 'fish', 'land', 'over'].includes(ev.type)) world.burst(m, ev.type);
      if ((ev.type === 'fish' || (ev.type === 'power' && ev.kind === 'can')) && save.motion) {
        $('fishCount').animate?.(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.32)', color: '#ffce43' },
            { transform: 'scale(1)' },
          ],
          215,
        );
      }
      if (ev.type === 'power') {
        announce(
          ev.amount
            ? 'Goldene Dose! +' + ev.amount + ' Fischlis'
            : powers[ev.kind][0] + ' · ' + ev.duration + ' s',
        );
      } else if (ev.type === 'expire') {
        if (ev.kind === 'boost') announce('Du steuerst wieder!', 1.2);
      } else if (ev.type === 'room') {
        announce(m.risk ? 'Balkon · Tempo +10 % · Fischlis ×2' : (m.section.detour ? 'Umweg · ' : '') + rooms[ev.room]);
      } else if (ev.type === 'combo') {
        announce(ev.count + ' in Folge!', 0.88);
      } else if (ev.type === 'scene') {
        announce(
          {
            chase: 'Martin holt auf!',
            flood: 'Land unter!',
            parcels: 'Paketlawine!',
            escape: 'Raus durchs Fenster!',
          }[ev.scene],
          1.25,
        );
      } else if (ev.type === 'over') {
        mode = 'caught';
        tap = null;
        settle();
        audio.chase(false);
        cue.hidden = warning.hidden = note.hidden = true;
        hud.classList.remove('warn', 'zoomies');
        $('badges').hidden = true;
      } else if (ev.type === 'hit') {
        tap = null;
        nextLook = m.time + 0.21;
        glanceAt = -10;
      } else if (ev.type === 'safe') announce('Abgehängt!', 1.05);
    }
  }
  function updateHUD() {
    const metres = Math.floor(m.distance) + ' m',
      fish = String(m.fish);
    if ($('meters').textContent !== metres) $('meters').textContent = metres;
    if ($('fishCount').textContent !== fish) $('fishCount').textContent = fish;
    const prompt = intro ? null : m.prompt;
    $('badges').hidden = false;
    for (const kind in rings) {
      const seconds = m.effects[kind],
        badge = rings[kind];
      badge.hidden = !seconds;
      if (!seconds) continue;
      const remaining = seconds / TedRunModel.effects[kind][save.levels[kind]];
      badge.style.setProperty('--angle', Math.ceil(360 * remaining) + 'deg');
      badge.classList.toggle('ending', seconds <= 1);
      const value = Math.ceil(seconds) + ' s';
      if (badge.lastElementChild.textContent !== value) badge.lastElementChild.textContent = value;
    }
    hud.classList.toggle('zoomies', save.motion && m.effects.boost > 0);
    warning.hidden = !m.danger;
    hud.classList.toggle('warn', m.danger > 0);
    if (m.danger) warning.lastElementChild.style.transform = 'scaleX(' + m.danger / 6 + ')';
    cue.hidden = !prompt || (!save.hints && prompt.kind !== 'turn');
    cue.classList.toggle('now', !cue.hidden && !!prompt?.active);
    if (!cue.hidden) {
      cue.firstElementChild.textContent = { left: '←', right: '→', down: '↓', up: '↑' }[prompt.action];
      const swipe = touchScreen && !save.buttons && m.time < 18;
      cue.lastElementChild.textContent = swipe
        ? { left: 'Links wischen', right: 'Rechts wischen', up: 'Hoch wischen', down: 'Runter wischen' }[
            prompt.action
          ]
        : {
            turn: 'Abbiegen',
            box: prompt.prop === 'breach' ? 'Abgrund!' : 'Spur wechseln',
            cart:
              { robot: 'Saugroboter!', chair: 'Bürostuhl!', trolley: 'Einkaufswagen!' }[prompt.prop] ||
              'Wäschewagen!',
            jump: prompt.prop === 'gap' ? 'Dachlücke!' : 'Springen',
            slide: 'Ducken',
          }[prompt.kind];
      cue.classList.toggle('fork', !!prompt.fork);
      if (prompt.fork) {
        cue.firstElementChild.textContent = '← Wohnzimmer';
        cue.lastElementChild.textContent = 'Balkon ×2 →';
      }
    }
    note.hidden = m.time >= noteUntil || !!m.danger;
  }
  function draw(dt) {
    // The head turns independently of locomotion. Interrupt the gesture for
    // jumps and low clearances, then return to alternating shoulder looks.
    const closeGate = m.obstacles.some(
      (o) => !o.passed && Math.abs(o.z - m.distance) < m.speed * 0.74,
    );
    const avoid = intro || !save.motion || m.jump || m.slide || m.over || closeGate ||
      m._shift || m.turns.some((t) => t.z - m.distance < m.speed && m.distance < t.z + 8);
    if (!avoid && m.time >= nextLook) {
      glanceAt = m.time;
      side = glanceNo % 2 ? -1 : 1;
      glanceNo++;
      nextLook = m.time + (m.danger ? 1.84 : 3.14) + (0.62 * (glanceNo % 3)) / 2;
      noiseAt = glanceAt + 0.61;
    }
    const age = m.time - glanceAt;
    if (noiseAt && m.time >= noiseAt) {
      if (!avoid && (m.danger || glanceNo % 2 === 1)) audio.play('miaow');
      noiseAt = 0;
    }
    const wish = avoid ? 0 : side * smooth(age / 0.245) * smooth((1.19 - age) / 0.288);
    look += (wish - look) * (1 - Math.exp(-29 * dt));
    lean += ((m.lane * 1.65 - m.x) * 0.8 - lean) * (1 - Math.exp(-16 * dt));
    const introAge = introDuration - intro;
    const corner = m.turns.find((t) => t.accepted && t.z - m.distance < 2 && m.distance < t.z + 9);
    const bank =
      corner && save.motion
        ? corner.dir * Math.sin((Math.PI * (m.distance - corner.z + 2)) / 11) *
          (corner.chosenAt === undefined ? 1 : smooth((m.time - corner.chosenAt) / 0.18))
        : 0;
    const pose = {
      bank,
      slip: save.motion ? m.slip / 0.8 : 0,
      landing: m.landing / 0.22,
      proud: save.motion ? Math.min(1, m.proud * 2) : 0,
      near: save.motion ? m.closeCall / 0.62 : 0,
      alert: m.danger ? 0.84 : closeGate ? 0.43 : 0,
      intro: intro > 0,
      turn: smooth((introAge - 0.93) / 0.69),
      pullback: smooth((introAge - 0.72) / 1.05),
      panic: m.over
        ? 1
        : intro
          ? smooth((introAge - 0.59) / 0.22)
          : Math.abs(look) * smooth((age - 0.53) / 0.16),
      speed: m.speed,
      distance: m.distance,
      jump: m.jump ? 1 - m.jump / 0.68 : -1,
      tuck: m.tuck,
      sliding: !!m.slide,
      rail: m.jump ? 0 : m.rail,
      x: m.x,
      lean: save.motion ? lean + bank * 0.85 : 0,
      look,
      stumble: m.invulnerable,
      motion: save.motion,
      shake: save.motion ? Math.max(0, 2 * m.invulnerable - 1) : 0,
      idle: !!intro,
      caught: m.over && !m.fell,
      end: smooth(endTime / 0.46),
    };
    const contacts = world.render(m, dt, pose);
    window.TedClearance?.draw(world, m);
    if (!m.over) {
      if (!intro) audio.follow(m, contacts);
      audio.chase(intro < 1.2, world.pressure, m.effects.boost > 0);
    }
  }
  function loop(now) {
    if (mode !== 'run' && mode !== 'caught') return;
    const elapsed = Math.max(0, (now - previous) / 1000),
      dt = Math.min(0.083, elapsed);
    previous = now;
    if (mode === 'run') {
      if (intro) {
        if (intro >= 1.2 && intro - dt < 1.2) audio.play('miaow');
        intro -= dt;
        if (intro <= 0 || !save.motion) finishIntro();
      } else {
        m.step(dt);
        events();
      }
      if (!m.over) updateHUD();
      if (elapsed > 0.037) slow++;
      else slow = Math.max(0, slow - 0.5);
      if (slow > 30 && world.quality > 0.68) {
        world.quality *= 0.81;
        world.resize();
        slow = 0;
      }
    } else {
      endTime += dt;
      if (endTime > 0.73) {
        mode = 'end';
        audio.pause(true);
        dialog('end');
        return;
      }
    }
    draw(dt);
    frame = requestAnimationFrame(loop);
  }
  $('strict').onchange = () => { $('best').textContent = ($('strict').checked ? save.strict : save.best) + ' m'; };
  $('start').onclick = start;
  // After a fast swipe, mobile browsers can suppress the next synthetic click.
  $('stop').onpointerdown = (e) => {
    if (e.isPrimary && e.button === 0) {
      e.preventDefault();
      pause();
    }
  };
  $('stop').onclick = pause;
  $('fullscreen').hidden = !document.fullscreenEnabled;
  $('fullscreen').onclick = toggleFull;
  $('close').onclick = (e) => {
    e.preventDefault();
    back();
  };
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    back();
  });
  home.addEventListener('click', (e) => {
    const target = e.target.closest('[data-open]');
    if (target) dialog(target.dataset.open);
  });
  contents.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const { toggle, buy, act, upgrade } = btn.dataset;
    if (upgrade) {
      if (TedProgress.upgrade(save, upgrade)) {
        const top = panel.scrollTop;
        store();
        if (save.effects) {
          audio.pause(false);
          audio.unlock();
          audio.play('level');
        }
        dialog('powers');
        panel.scrollTop = top;
        const next = contents.querySelector('[data-upgrade="' + upgrade + '"]:enabled');
        next?.focus({ preventScroll: true });
      }
      return;
    }
    if (toggle) {
      save[toggle] = !save[toggle];
      store();
      btn.setAttribute('aria-pressed', String(save[toggle]));
      btn.querySelector('span').textContent = save[toggle] ? 'An' : 'Aus';
    } else if (buy !== undefined) {
      const n = Number(buy);
      if (!save.owned.includes(n)) {
        if (save.bank < collars[n][2]) return;
        save.bank -= collars[n][2];
        save.owned.push(n);
      }
      save.collar = n;
      store();
      dialog('shop');
      contents.querySelector('[data-buy="' + n + '"]').focus();
    } else if (act === 'again') start();
    else if (act === 'resume') resume();
    else if (act === 'home') goHome();
    else if (act === 'back') back();
    else if (act === 'fullscreen') toggleFull();
    else if (act === 'reload') location.reload();
    else if (act) dialog(act);
  });
  const keys = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    KeyA: 'left',
    KeyD: 'right',
    KeyW: 'up',
    KeyS: 'down',
    Space: 'up',
  };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (mode === 'run') {
        e.preventDefault();
        if (!e.repeat) pause();
      } else if (view === 'pause' && e.code === 'KeyP' && !e.repeat) resume();
    } else if (mode === 'run' && keys[e.code]) {
      e.preventDefault();
      if (!e.repeat) move(keys[e.code]);
    }
  });
  canvas.addEventListener('pointerdown', (e) => {
    if (mode !== 'run' || !e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    tap = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  function swipe(e) {
    if (!tap || e.pointerId !== tap.id) return;
    const x = e.clientX - tap.x,
      y = e.clientY - tap.y;
    if (Math.max(Math.abs(x), Math.abs(y)) < Math.min(38, Math.max(20, innerWidth * 0.054))) return;
    tap = null;
    move(Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down');
  }
  canvas.addEventListener('pointermove', swipe);
  canvas.addEventListener('pointerup', (e) => {
    if (!tap || e.pointerId !== tap.id) return;
    if (intro && mode === 'run') finishIntro();
    else swipe(e);
    tap = null;
  });
  function cancelSwipe(e) {
    if (tap?.id === e.pointerId) tap = null;
  }
  canvas.addEventListener('pointercancel', cancelSwipe);
  canvas.addEventListener('lostpointercapture', cancelSwipe);
  for (const b of touchpad.querySelectorAll('button')) {
    b.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      e.preventDefault();
      move(b.dataset.move);
    };
    b.onclick = (e) => {
      if (!e.detail && !e.pointerType) move(b.dataset.move);
    };
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    pause();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (world && m) draw(0);
  });
  addEventListener('resize', () => {
    if (world) {
      world.resize();
      if (m && mode !== 'run' && mode !== 'home') draw(0);
    }
  });
  addEventListener('blur', pause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause();
      audio.pause(true);
    }
  });
  document.addEventListener('fullscreenchange', () => {
    if (view === 'options') dialog('options');
  });
  addEventListener('pagehide', () => {
    pause();
    audio.pause(true);
  });
  refresh();
})();

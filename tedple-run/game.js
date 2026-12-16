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
  const audio = new TedAudio('run'),
    saveKey = 'tedple-run.save.v1';
  const rooms = ['Wohnzimmer', 'Küche', 'Waschküche', 'Wintergarten'];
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
  const total = (n) => (Number.isSafeInteger(n) && n >= 0 ? n : 0);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  const settings = {
    music: 'Musik',
    effects: 'Geräusche',
    hints: 'Richtungshilfen',
    buttons: 'Pfeiltasten im Bild',
    motion: 'Kamerabewegung',
  };
  const save = {
    best: 0,
    bank: 0,
    runs: 0,
    owned: [0],
    collar: 0,
    music: true,
    effects: true,
    hints: true,
    buttons: false,
    motion: !reduced,
  };
  let canSave = true;
  try {
    const v = JSON.parse(localStorage.getItem(saveKey));
    if (v && typeof v === 'object') {
      for (const k of ['best', 'bank', 'runs']) save[k] = total(v[k]);
      if (Array.isArray(v.owned))
        save.owned = collars.map((_, i) => i).filter((i) => i === 0 || v.owned.includes(i));
      if (save.owned.includes(v.collar)) save.collar = v.collar;
      for (const k of Object.keys(settings)) if (typeof v[k] === 'boolean') save[k] = v[k];
    }
  } catch {
    canSave = false;
  }
  function store() {
    if (canSave)
      try {
        localStorage.setItem(saveKey, JSON.stringify(save));
      } catch {
        canSave = false;
      }
    refresh();
  }
  function refresh() {
    $('best').textContent = save.best + ' m';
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
    slow = 0;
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
    save.best +
    ' m</b><small>Rekord</small></div></div>';
  const headline = (s) => '<h2 id="headline">' + s + '</h2>';
  function dialog(page) {
    view = page;
    let html = '';
    $('close').hidden = ['end', 'pause'].includes(page);
    if (page === 'help') {
      html =
        headline('So geht’s') +
        '<p>Ted rennt von selbst. Wische im Bild oder nutze die Pfeiltasten und WASD.</p>' +
        '<div class="guide"><b>← →</b><span>Spur wechseln oder der Kurve folgen</span><b>↑</b><span>Über rote Hürden springen</span><b>↓</b><span>Unter blauen Regalen durchrutschen</span></div>' +
        '<p>Folge den goldenen Fischlis. Bei einer gelben Richtungshilfe ist der richtige Moment zum Ausweichen gekommen.</p>' +
        '<p>Ein Fehler und der Sauger holt auf. Halte sechs Sekunden durch, sonst erwischt er dich beim nächsten Fehler.</p>' +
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
        html += buttons(
          action('fullscreen', document.fullscreenElement ? 'Vollbild verlassen' : 'Vollbild'),
        );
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
        headline(record ? 'Neuer Rekord!' : 'Erwischt!') +
        stats() +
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
    if (!m || settled) return;
    settled = true;
    const metres = Math.floor(m.distance);
    record = metres > save.best;
    save.best = Math.max(save.best, metres);
    save.bank += m.fish;
    save.runs++;
    store();
  }
  function goHome() {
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
    m = new TedRunModel(Math.floor(Math.random() * 4294967296));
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
    audio.chase(true, 0.7);
    audio.play('play');
    announce('Los, Ted!', 0.78);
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
    if (mode === 'run') m.input(action);
  }
  function announce(text, seconds = 1.4) {
    note.textContent = text;
    noteUntil = m.time + seconds;
    note.hidden = false;
  }
  function events() {
    for (const ev of m.drainEvents()) {
      if (['hit', 'fish', 'land', 'over'].includes(ev.type)) world.burst(m, ev.type);
      if (ev.type === 'fish' && save.motion) {
        $('fishCount').animate?.(
          [
            { transform: 'scale(1)' },
            { transform: 'scale(1.32)', color: '#ffce43' },
            { transform: 'scale(1)' },
          ],
          215,
        );
      }
      if (ev.type === 'room') {
        announce(rooms[ev.room]);
        audio.play('confirm');
      } else if (ev.type === 'over') {
        mode = 'caught';
        settle();
        audio.play('over');
        audio.chase(false);
        cue.hidden = warning.hidden = note.hidden = true;
        hud.classList.remove('warn');
      } else {
        if (ev.type === 'hit') {
          nextLook = m.time + 0.21;
          glanceAt = -10;
        } else if (ev.type === 'safe') announce('Abgehängt!', 1.05);
        audio.play(ev.type);
      }
    }
  }
  function updateHUD() {
    const metres = Math.floor(m.distance) + ' m',
      fish = String(m.fish);
    if ($('meters').textContent !== metres) $('meters').textContent = metres;
    if ($('fishCount').textContent !== fish) $('fishCount').textContent = fish;
    const prompt = m.prompt;
    warning.hidden = !m.danger;
    hud.classList.toggle('warn', m.danger > 0);
    if (m.danger) warning.lastElementChild.style.transform = 'scaleX(' + m.danger / 6 + ')';
    cue.hidden = !prompt || (!save.hints && prompt.kind !== 'turn');
    if (!cue.hidden) {
      cue.firstElementChild.textContent = { left: '←', right: '→', down: '↓', up: '↑' }[prompt.action];
      const swipe = touchScreen && !save.buttons && m.time < 18;
      cue.lastElementChild.textContent = swipe
        ? { left: 'Links wischen', right: 'Rechts wischen', up: 'Hoch wischen', down: 'Runter wischen' }[
            prompt.action
          ]
        : { turn: 'Abbiegen', box: 'Spur wechseln', jump: 'Springen', slide: 'Ducken' }[prompt.kind];
      cue.classList.toggle('now', prompt.active);
    }
    note.hidden = m.time >= noteUntil || !!m.danger;
  }
  function draw(dt) {
    // The head turns independently of locomotion. Interrupt the gesture for
    // jumps and low clearances, then return to alternating shoulder looks.
    const avoid = m.jump > 0 || m.slide > 0 || m.over;
    const closeGate = m.obstacles.some(
      (o) => !o.passed && o.kind !== 'box' && Math.abs(o.z - m.distance) < m.speed * 0.74,
    );
    if (!avoid && !closeGate && m.time >= nextLook) {
      glanceAt = m.time;
      side = m.lane || (glanceNo % 2 ? -1 : 1);
      glanceNo++;
      nextLook = m.time + (m.danger ? 1.84 : 3.14) + (0.62 * (glanceNo % 3)) / 2;
      noiseAt = glanceAt + 0.233;
    }
    const age = m.time - glanceAt;
    if (noiseAt && m.time >= noiseAt) {
      if (!avoid && (m.danger || glanceNo % 2 === 1)) audio.play('miaow');
      noiseAt = 0;
    }
    const wish = avoid ? 0 : side * smooth(age / 0.245) * smooth((0.93 - age) / 0.288);
    look += (wish - look) * (1 - Math.exp(-29 * dt));
    lean += ((m.lane * 1.65 - m.x) * 0.8 - lean) * (1 - Math.exp(-16 * dt));
    const pose = {
      speed: m.speed,
      distance: m.distance,
      jump: m.jump ? 1 - m.jump / 0.68 : -1,
      duck: m.slide ? 1 - m.slide / 0.65 : -1,
      lean: save.motion ? lean : 0,
      look,
      stumble: m.invulnerable,
      motion: save.motion,
      shake: save.motion ? Math.max(0, 2 * m.invulnerable - 1) : 0,
      idle: false,
      caught: m.over,
      end: smooth(endTime / 0.46),
    };
    const contacts = world.render(m, dt, pose);
    if (!m.over) {
      for (let i = 0; i < contacts; i++) audio.play(m.room === 1 || m.room === 2 ? 'tile' : 'step');
      audio.chase(true, world.pressure);
    }
  }
  function loop(now) {
    if (mode !== 'run' && mode !== 'caught') return;
    const elapsed = Math.max(0, (now - previous) / 1000),
      dt = Math.min(0.083, elapsed);
    previous = now;
    if (mode === 'run') {
      m.step(dt);
      events();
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
    const { toggle, buy, act } = btn.dataset;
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
    swipe(e);
    tap = null;
  });
  canvas.addEventListener('lostpointercapture', () => (tap = null));
  for (const b of touchpad.querySelectorAll('button')) {
    b.onpointerdown = (e) => {
      e.preventDefault();
      move(b.dataset.move);
    };
    b.onclick = (e) => {
      if (!e.detail) move(b.dataset.move);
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

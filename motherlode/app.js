'use strict';
(() => {
  const $ = (s) => document.querySelector(s),
    panel = $('#panel');
  let game = null,
    slot = 0,
    launch = 0,
    last = 0,
    accumulator = 0,
    lastHUD = 0,
    lastSave = 0;
  let ready = false,
    importSlot = 0,
    lastVolume = 0.48;
  const settings = { vol: 0.48, music: 0.4, radio: true, shake: true };
  try {
    Object.assign(settings, JSON.parse(localStorage.getItem('motherlode.settings')));
  } catch {}
  function applySettings() {
    Sound.set(settings.vol, settings.music);
    try {
      localStorage.setItem('motherlode.settings', JSON.stringify(settings));
    } catch {}
    UI.tools();
  }
  const keys = new Set(),
    touches = new Map();
  const stopInput = () => {
    keys.clear();
    touches.clear();
    document.querySelectorAll('.pressed').forEach((b) => b.classList.remove('pressed'));
  };
  const controls = () => Object.fromEntries([...keys, ...touches.values()].map((k) => [k, true]));
  const running = () => game && !panel.open && !launch;
  async function refresh() {
    try {
      UI.updateSlots(await Saves.slots());
    } catch {
      UI.note('Speicher nicht verfügbar. Nutze den JSON-Export in der Pause.');
    }
    ready = true;
  }
  async function persist() {
    if (!game) return true;
    lastSave = game.s.clock;
    const id = slot;
    try {
      const row = await Saves.save(id, game.s);
      UI.rows[id - 1] = row;
      return true;
    } catch {
      UI.note('Speichern fehlgeschlagen. Exportiere die Expedition.');
      return false;
    }
  }
  UI.setup({
    get game() {
      return game;
    },
    get slot() {
      return slot;
    },
    settings,
    persist,
    stopInput,
  });
  applySettings();
  refresh();
  function enter(id, state) {
    UI.dismiss();
    stopInput();
    accumulator = 0;
    slot = id;
    game = new Mining.Game(crypto.getRandomValues(new Uint32Array(1))[0], state);
    Art.effect({ type: 'travel' });
    launch = state ? 0 : 1.65;
    lastSave = game.s.clock;
    $('#home').hidden = !!state;
    $('#home').classList.toggle('leaving', !state);
    $('#hud').hidden = !state;
    $('#radio').hidden = $('#message').hidden = true;
    if (state?.report) UI.open('rescue');
    else if (state?.log.length) UI.event({ type: 'radio', data: state.log[0] });
    if (!state) persist();
    UI.hud(game);
    Sound.cue('travel');
  }
  function download(id, raw) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    a.download = `Motherlode-${id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function action(command) {
    const [a, value] = command.split(':'),
      i = +value;
    if (!ready) await refresh();
    if (a === 'close') {
      UI.close();
      if (game) UI.hud(game);
      return;
    }
    if (a === 'full') {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else UI.note('Vollbild ist in diesem Browser nicht verfügbar.');
      return;
    }
    if (a === 'mute') {
      if (settings.vol) lastVolume = settings.vol;
      settings.vol = settings.vol ? 0 : lastVolume;
      applySettings();
      return;
    }
    if (a === 'home') {
      if (!(await persist())) return;
      UI.dismiss();
      game = null;
      $('#hud').hidden = true;
      $('#home').classList.remove('leaving');
      $('#home').hidden = false;
      await refresh();
      return;
    }
    if (a === 'save') {
      if (await persist()) UI.note(`Platz ${slot} gespeichert.`);
      return;
    }
    if (a === 'new') {
      const free = [1, 2, 3].find((n) => !UI.rows[n - 1]);
      if (free) enter(free);
      else UI.listSlots(true);
      return;
    }
    if (['newslot', 'import', 'copy'].includes(a) && UI.rows[i - 1]) {
      UI.confirmSlot(
        i,
        'do' + a,
        { newslot: 'Neue Expedition', import: 'Datei wählen', copy: 'Speichern' }[a],
      );
      return;
    }
    if (a === 'newslot' || a === 'donewslot') {
      enter(i);
      return;
    }
    if (a === 'copy' || a === 'docopy') {
      slot = i;
      if (await persist()) {
        UI.listSlots();
        UI.note('Aktiver Platz ' + i);
      }
      return;
    }
    if (a === 'resume' || a === 'load') {
      const row = a === 'load' ? UI.rows[i - 1] : UI.latest();
      if (row) enter(row.id, Saves.decode(row.raw));
      return;
    }
    if (a === 'export') {
      download(i, UI.rows[i - 1].raw);
      return;
    }
    if (a === 'exportCurrent') {
      download(slot, Saves.encode(game.s));
      return;
    }
    if (a === 'import' || a === 'doimport') {
      importSlot = i;
      $('#import').click();
      return;
    }
    if ((a === 'challenge' || a === 'leaveVault') && UI.page === 'vault') {
      if (a === 'challenge') game.awaken();
      else game.interact();
      UI.close();
      drain();
      return;
    }
    if (a === 'rescueNow') {
      game.rescue('Angeforderte Bergung');
      drain();
      return;
    }
    if (a === 'pause') {
      if (running()) {
        UI.open('pause');
        await persist();
      }
      return;
    }
    if (a === 'slots' && game) await persist();
    if (['slots', 'manual', 'options', 'ores', 'stats', 'journal', 'rescueAsk', 'map'].includes(a)) {
      UI.open(a);
      return;
    }
    if (UI.page.startsWith('station')) {
      UI.transact(a, i);
      drain();
      return;
    }
    if (!running()) return;
    if (a === 'use' && !game.use(i)) UI.note('Gerät momentan nicht einsetzbar.');
    if (a === 'special' && !game.special()) UI.note('Impuls benötigt 50 Energie.');
    if (a === 'interact') {
      if (game.atVault && !game.s.wardenDown) return UI.open('vault');
      game.interact();
    }
    drain();
    if (a === 'interact' || a === 'use') persist();
  }
  const run = (cmd) => action(cmd).catch((error) => UI.note(error.message));
  $('#import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const state = Saves.decode(await file.text());
      await Saves.save(importSlot, state);
      await refresh();
      enter(importSlot, state);
    } catch {
      UI.note('Import fehlgeschlagen. Prüfe die Spielstandsdatei.');
    }
  });
  document.addEventListener('input', (e) => {
    const id = e.target.dataset.setting;
    if (!id) return;
    settings[id] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value / 100;
    applySettings();
  });
  document.addEventListener('click', (e) => {
    if (e.target.id === 'machine') {
      UI.selectPart(e);
      return;
    }
    const el = e.target.closest('[data-action]');
    if (!el || el.dataset.drive) return;
    Sound.start();
    Sound.cue('click');
    run(el.dataset.action);
  });
  panel.addEventListener('cancel', (e) => {
    e.preventDefault();
    UI.close();
  });
  const mapping = {
    KeyA: 'left',
    KeyD: 'right',
    KeyS: 'down',
    KeyW: 'up',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
  };
  document.addEventListener('keydown', (e) => {
    if (!running() || e.ctrlKey || e.altKey || e.metaKey) return;
    const code = e.code;
    const cmd =
      code === 'Escape'
        ? 'pause'
        : code === 'KeyM'
          ? 'map'
          : code === 'KeyE'
            ? 'interact'
            : code === 'Space'
              ? 'special'
              : /^Digit[1-9]$/.test(code)
                ? 'use:' + (+code.at(-1) - 1)
                : null;
    if (!mapping[code] && !cmd) return;
    e.preventDefault();
    Sound.start();
    if (mapping[code]) keys.add(mapping[code]);
    if (cmd && !e.repeat) run(cmd);
  });
  document.addEventListener('keyup', (e) => keys.delete(mapping[e.code]));
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-drive]');
    if (!el || !running()) return;
    e.preventDefault();
    Sound.start();
    el.setPointerCapture(e.pointerId);
    el.classList.add('pressed');
    touches.set(e.pointerId, el.dataset.drive);
  });
  for (const event of ['pointercancel', 'pointerup', 'lostpointercapture'])
    document.addEventListener(event, (e) => {
      touches.delete(e.pointerId);
      e.target.closest?.('[data-drive]')?.classList.remove('pressed');
    });
  document.addEventListener('contextmenu', (e) => {
    if (running()) e.preventDefault();
  });
  addEventListener('blur', stopInput);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopInput();
      Sound.update(null);
      if (running()) run('pause');
      else if (game) persist();
    }
  });
  addEventListener('pagehide', () => {
    if (game) persist();
  });
  function drain() {
    for (const e of game.queue.splice(0)) {
      UI.event(e);
      Sound.cue(e.type, e.data);
      if (e.type !== 'hit' || settings.shake) Art.effect(e);
    }
  }
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1),
      t = now / 1000;
    last = now;
    if (!game || launch) Art.menu(t);
    if (game) {
      if (launch) {
        launch = Math.max(0, launch - dt);
        const f = 1 - launch / 1.65;
        game.s.x = 60.5 + 4 * (f * f * (3 - 2 * f));
        if (!launch) {
          game.s.x = 64.5;
          $('#home').hidden = true;
          $('#hud').hidden = false;
        }
      } else if (!panel.open) {
        accumulator += dt;
        const k = controls();
        while (accumulator >= Mining.STEP && !panel.open) {
          game.tick(Mining.STEP, k);
          accumulator -= Mining.STEP;
          drain();
          Art.step(game, Mining.STEP);
        }
        if (game.s.clock - lastSave >= 12) persist();
      }
      Art.draw(game, t, dt, 1 - launch / 1.65);
      if (now - lastHUD > 100) {
        UI.hud(game);
        UI.timers(game.s.clock);
        lastHUD = now;
      }
    }
    if (panel.open) UI.animate(t);
    Sound.update(running() ? game : null);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

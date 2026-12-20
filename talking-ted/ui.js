(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const control = action => $('[data-action="' + action + '"]');
  const key = 'talking-ted.settings.v1';
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function label(el, text) {
    el.title = text;
    el.setAttribute('aria-label', text);
  }

  function icon(el, id) {
    let svg = el.querySelector('.icon');
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'icon');
      svg.setAttribute('viewBox', '0 0 48 48');
      svg.setAttribute('aria-hidden', 'true');
      svg.appendChild(document.createElementNS(svg.namespaceURI, 'use'));
      el.prepend(svg);
    }
    svg.firstChild.setAttribute('href', '#art-' + id);
  }

  function settings() {
    const values = { voice: .9, cat: .7, room: .45, fx: .75, subtitles: true, reduce: systemMotion.matches };
    try {
      const stored = JSON.parse(localStorage.getItem(key));
      for (const name in values) {
        const value = stored?.[name];
        if (typeof value !== typeof values[name]) continue;
        if (typeof value === 'boolean' || (value >= 0 && value <= 1)) values[name] = value;
      }
    } catch { /* Auch mit gesperrtem Speicher oder einer beschädigten Datei spielbar. */ }
    return values;
  }

  // Ein abgeschlossener Druck erzeugt genau eine Antwort. Unterschiedliche Finger
  // und Tastaturbefehle bekommen eigene Zeiten, auch bei gleichzeitiger Eingabe.
  function answerKeys(act, closeMenu) {
    const held = new Map();
    function press(id, button) {
      if (held.has(id)) return;
      closeMenu();
      const entry = { button, start: performance.now(), long: false };
      entry.timer = setTimeout(() => {
        entry.long = true;
        act(button.dataset.action + 'Long');
      }, 550);
      held.set(id, entry);
      button.classList.add('held');
    }
    function release(id, cancelled = false) {
      const entry = held.get(id);
      if (!entry) return;
      const { button, start, long, timer } = entry;
      clearTimeout(timer);
      held.delete(id);
      if (![...held.values()].some(other => other.button === button)) button.classList.remove('held');
      if (cancelled || long) return;
      act(button.dataset.action + (performance.now() - start >= 550 ? 'Long' : ''));
    }
    function cancel() {
      for (const id of held.keys()) release(id, true);
    }
    for (const button of document.querySelectorAll('.answer')) {
      button.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        press(event.pointerId, button);
      });
      button.addEventListener('pointerup', event => release(event.pointerId));
      for (const type of ['pointercancel', 'lostpointercapture']) {
        button.addEventListener(type, event => release(event.pointerId, true));
      }
      button.addEventListener('contextmenu', event => event.preventDefault());
      // Tastatur und Hilfstechniken dürfen auch ein reines click-Ereignis senden.
      button.addEventListener('click', event => {
        if (event.detail === 0 && !event.pointerType) act(button.dataset.action);
      });
    }
    addEventListener('keydown', event => {
      if ($('dialog[open]') || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
      const name = event.key.toLowerCase();
      const answer = name === 'j' ? control('yes') : name === 'n' ? control('no') :
        (name === 'enter' || name === ' ') && event.target.closest?.('.answer');
      if (!answer) return;
      event.preventDefault();
      if (!event.repeat) press(event.code || name, answer);
    });
    addEventListener('keyup', event => release(event.code || event.key.toLowerCase()));
    addEventListener('blur', cancel);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
    return cancel;
  }

  function fullscreen() {
    const button = $('#fullscreen');
    if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen) {
      button.hidden = true;
      return;
    }
    document.addEventListener('fullscreenchange', () => {
      const on = !!document.fullscreenElement;
      icon(button, on ? 'contract' : 'expand');
      label(button, on ? 'Vollbild verlassen' : 'Vollbild');
      button.setAttribute('aria-pressed', String(on));
    });
    button.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        button.hidden = true;
      }
    });
  }

  class TedUI {
    constructor(act) {
      this.settings = settings();
      this.state = {};
      this.timer = 0;
      for (const el of document.querySelectorAll('[data-icon]')) {
        icon(el, el.dataset.icon);
        if (el.ariaLabel) el.title = el.ariaLabel;
      }
      if (document.documentElement.hasAttribute('data-offline')) {
        $('#home').href = 'https://werislav1996.github.io/spasswebsite/#spiele';
        label($('#home'), 'Spieleübersicht (online)');
      }
      fullscreen();

      const dialog = $('#preferences');
      const extra = $('#extra');
      const more = $('#more');
      const menu = (open, refocus = false) => {
        if (extra.hidden === !open) return;
        extra.hidden = !open;
        extra.parentElement.classList.toggle('menu-open', open);
        more.setAttribute('aria-expanded', String(open));
        icon(more, open ? 'close' : 'more');
        label(more, open ? 'Aktionen schliessen' : 'Weitere Aktionen');
        if (open) {
          extra.scrollTop = 0;
          if (refocus) control('dry').focus({ preventScroll: true });
        } else if (refocus) more.focus({ preventScroll: true });
      };
      more.addEventListener('click', event => menu(extra.hidden, event.detail === 0));
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !extra.hidden) {
          event.preventDefault();
          menu(false, true);
        }
      });
      document.addEventListener('pointerdown', event => {
        if (extra.hidden || extra.contains(event.target) || more.contains(event.target)) return;
        menu(false);
        if (event.target.id === 'stage') {
          event.preventDefault();
          event.stopPropagation();
        }
      }, true);
      for (const button of document.querySelectorAll('button[data-action]:not(.answer)')) {
        button.addEventListener('click', () => {
          menu(false, extra.contains(button));
          act(button.dataset.action);
        });
      }
      const cancel = answerKeys(act, () => menu(false));
      const places = $('#places');
      $('#rooms').addEventListener('click', () => {
        cancel();
        menu(false);
        act('pause');
        places.returnValue = '';
        places.showModal();
        places.querySelector('[aria-current="location"]')?.focus({ preventScroll: true });
      });
      $('#closePlaces').addEventListener('click', () => places.close());
      for (const button of places.querySelectorAll('[data-room]')) {
        button.addEventListener('click', () => places.close(button.dataset.room));
      }
      places.addEventListener('close', () => {
        act('resume');
        if (places.returnValue && places.returnValue !== this.state.place) act(places.returnValue);
      });
      $('#context').addEventListener('click', () => {
        menu(false);
        const { stuck, away } = this.state;
        if (stuck || away) act(stuck ? 'help' : 'call');
      });

      $('#testMic').addEventListener('click', () => act('testMic'));
      $('#options').addEventListener('click', () => {
        cancel();
        menu(false);
        act('pause');
        dialog.showModal();
        $('.scroll').scrollTop = 0;
      });
      $('#done').addEventListener('click', () => dialog.close());
      for (const panel of [dialog, places]) {
        panel.addEventListener('click', event => {
          if (event.target !== panel) return;
          const r = panel.getBoundingClientRect();
          if (event.clientX < r.x || event.clientX > r.right || event.clientY < r.y || event.clientY > r.bottom) panel.close();
        });
      }
      dialog.addEventListener('close', () => act('resume'));
      document.documentElement.toggleAttribute('data-reduce', this.settings.reduce);
      for (const input of dialog.querySelectorAll('[data-setting]')) {
        const name = input.dataset.setting;
        const slider = input.type === 'range';
        if (slider) input.value = this.settings[name] * 100;
        else input.checked = this.settings[name];
        input.addEventListener('input', () => {
          this.settings[name] = slider ? input.valueAsNumber / 100 : input.checked;
          if (name === 'reduce') document.documentElement.toggleAttribute('data-reduce', input.checked);
          if (name === 'subtitles' && !input.checked && !this.forced) $('#caption').hidden = true;
          try {
            localStorage.setItem(key, JSON.stringify(this.settings));
            $('#memory').hidden = true;
          } catch { $('#memory').hidden = false; }
          act('settings');
        });
      }
    }

    level(value, test = false) {
      $(test ? '#testLevel' : '#micLevel').value = value;
    }

    test(state, error) {
      const messages = {
        asking: 'Bitte gib das Mikrofon im Browser frei.',
        recording: 'Sprich jetzt. Die Aufnahme läuft drei Sekunden.',
        playing: 'Deine Aufnahme wird abgespielt. Das Mikrofon ist aus.'
      };
      $('#testMic').textContent = messages[state] ? 'Stoppen' : 'Test starten';
      $('#testInfo').textContent = error || messages[state] || 'Test beendet. Die Aufnahme wurde verworfen.';
    }

    caption(text, seconds = 3, force = false) {
      clearTimeout(this.timer);
      const box = $('#caption');
      this.forced = force;
      if (!text || (!force && !this.settings.subtitles)) {
        box.hidden = true;
        return;
      }
      box.textContent = text;
      box.hidden = false;
      this.timer = setTimeout(() => { box.hidden = true; }, Math.max(.35, seconds) * 1000);
    }

    status(next) {
      const state = this.state;
      const { phone, mic, night, away, stuck, ball, raised } = next;
      if (state.raised !== raised) $('.dock').classList.toggle('raised', raised);
      if (state.feeding !== next.feeding) $('.dock').classList.toggle('feeding', next.feeding);
      if (state.phone !== phone) {
        icon(control('phone'), phone ? 'hang' : 'phone');
        label(control('phone'), phone ? 'Auflegen' : 'Ted anrufen');
        control('phone').setAttribute('aria-pressed', String(!!phone));
      }
      if (state.mic !== mic || state.phone !== phone) {
        const messages = {
          asking: 'Mikrofon freigeben',
          listening: phone ? 'Ted hört zu' : 'Sprich einen Satz',
          recording: phone ? 'Ted hört zu' : 'Nimmt auf',
          playing: 'Deine Aufnahme'
        };
        const active = !!messages[mic];
        const message = messages[mic] || (phone ? 'Am Apparat' : '');
        const ready = !phone && mic === 'recording';
        icon(control('mic'), ready ? 'listen' : mic === 'playing' ? 'stop' : 'mic');
        label(control('mic'), ready ? 'Aufnahme beenden und abspielen' :
          mic === 'playing' ? 'Wiedergabe stoppen' : active ? 'Mikrofon ausschalten' :
          phone ? 'Am Telefon das Mikrofon einschalten' : 'Nachsprechen mit Mikrofon');
        control('mic').setAttribute('aria-pressed', String(active));
        $('#signalText').textContent = message;
        $('#micLevel').hidden = mic !== 'recording' && mic !== 'listening';
        $('#signal').hidden = !message;
        $('#signal').classList.toggle('recording', mic === 'recording');
      }
      if (state.night !== night) {
        icon(control('night'), night ? 'day' : 'night');
        control('night').querySelector('span').textContent = night ? 'Wohnzimmer' : 'Schlafzimmer';
      }
      if (state.ball !== ball) {
        $('.dock').classList.toggle('playing', ball);
        control('ball').querySelector('span').textContent = ball ? 'Ball wechseln' : 'Ball';
      }
      if (state.away !== away || state.stuck !== stuck) {
        $('#context').hidden = !stuck && !away;
        $('#context span').textContent = stuck ? 'Pfote lösen' : 'Ted rufen';
      }
      if (state.place !== next.place) {
        for (const button of document.querySelectorAll('[data-room]')) {
          if (button.dataset.room === next.place) button.setAttribute('aria-current', 'location');
          else button.removeAttribute('aria-current');
        }
      }
      if (state.thinking !== next.thinking) {
        $('#decide').setAttribute('aria-busy', String(next.thinking));
        $('#decide span').textContent = next.thinking ? 'TED ÜBERLEGT …' : 'ENTSCHEIDEN';
      }
      Object.assign(state, next);
    }
  }

  globalThis.TedUI = TedUI;
})();

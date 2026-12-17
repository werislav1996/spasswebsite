// Classic desktop controls. The menus forward commands to the existing game.
(() => {
  const $ = selector => document.querySelector(selector);
  const segments = {
    0:'abcdef', 1:'bc', 2:'abdeg', 3:'abcdg', 4:'bcfg', 5:'acdfg',
    6:'acdefg', 7:'abc', 8:'abcdefg', 9:'abcdfg', '-':'g'
  };
  const strokes = {
    a:'M1 0h11L9 3H4Z', b:'M13 1v9l-1 1-2-2V4Z',
    c:'M13 22l-3-3v-5l2-2 1 1Z', d:'M1 23l3-3h5l3 3Z',
    e:'M0 22v-9l1-1 2 2v5Z', f:'M0 1l3 3v5l-2 2-1-1Z',
    g:'M1.5 11.5 3 10h7l1.5 1.5L10 13H3Z'
  };
  function digits(value) {
    return value < 0 ? '-' + String(-value).padStart(2,'0') : String(value).padStart(3,'0');
  }

  function display(el, value) {
    const text = digits(value);
    if (el.textContent === text && el.nextElementSibling) return;
    el.textContent = text;
    const svg = el.nextElementSibling || document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.classList.add('pc-led');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox', '0 0 ' + (text.length * 15 - 2) + ' 23');
    svg.innerHTML = Array.from(text, (ch, i) =>
      '<g transform="translate(' + (i*15) + ' 0)">' + Object.entries(strokes).map(([id, path]) =>
        '<path d="' + path + '" fill="' + (segments[ch].includes(id) ? '#ff1008' : '#350000') + '"/>'
      ).join('') + '</g>').join('');
    if (!svg.parentElement) el.after(svg);
  }

  window.Meow.makePC = function ({data, modes, sizes, select, fit, difficulty, contrast}) {
    const main = $('main'), popup = $('#pc-menu'), bar = $('.pc-bar');
    const menus = [...bar.querySelectorAll('[data-menu]')];
    const active = () => data.theme === 'pc';
    const click = selector => () => $(selector).click();
    const restore = $('#pc-restore'), maximize = $('#pc-max');
    let current;
    function entries(id) {
      const regular = ['classic','logic'].includes(data.mode);
      switch (id) {
        case 'spiel':
          return [
            ['Neu', click('#ted'), false, 'F2'], null,
            ...Meow.presets.map(([w,h], i) => [sizes[i], () => select(regular ? data.mode : 'classic', {size:i}),
              regular && data.size === i, w + ' × ' + h]),
            ['Benutzerdefiniert…', () => {
              difficulty(regular ? data.mode : 'classic');
              $('.fields input').focus();
            }, regular && data.size === 3],
            null, ['Statistiken…', click('#stats')], null, ['Zur Spielauswahl', click('.pc-caption a')]
          ];
        case 'modus':
          return Object.entries(modes).map(([key,name]) =>
            [name + (key === 'campaign' ? '…' : ''), click('[data-mode="' + key + '"]'), data.mode === key]);
        case 'ansicht':
          return [
            ['Themen…', click('#themes')], ['Ton', click('#sound'), data.audio],
            ['Farbblindfreundlich', contrast, data.contrast],
            null, ['Vergrössern', click('#zoom button:first-child'), false, '+'],
            ['Verkleinern', click('#zoom button:last-child'), false, '−'],
            ['Grösse zurücksetzen', () => fit(0)], null, ['Einstellungen…', click('#settings')]
          ];
        case 'hilfe':
          return [['Spielregeln…', click('#help'), false, 'F1'], ['Hinweis', click('#hint')]];
      }
    }

    function close(focus = false) {
      if (!current) return;
      popup.hidden = true;
      current.setAttribute('aria-expanded','false');
      if (focus) current.focus();
      current = null;
    }
    function open(button, keyboard = false) {
      close();
      current = button;
      button.setAttribute('aria-expanded','true');
      popup.replaceChildren();
      for (const entry of entries(button.dataset.menu)) {
        if (!entry) { popup.append(document.createElement('hr')); continue; }
        const [name, action, checked, shortcut] = entry;
        const item = document.createElement('button');
        item.textContent = name;
        if (checked) item.setAttribute('aria-current','true');
        if (shortcut) {
          const key = document.createElement('span');
          key.textContent = shortcut;
          item.append(key);
        }
        if (name === 'Hinweis') item.disabled = $('#hint').disabled;
        if (shortcut === '+') item.disabled = $('#zoom button:first-child').disabled;
        if (shortcut === '−') item.disabled = $('#zoom button:last-child').disabled;
        item.onclick = () => { close(true); action(); };
        popup.append(item);
      }
      popup.hidden = false;
      popup.style.left = Math.max(0, Math.min(button.offsetLeft, bar.clientWidth - popup.offsetWidth)) + 'px';
      if (keyboard) popup.querySelector('button').focus();
    }
    for (const button of menus) {
      button.setAttribute('aria-controls', popup.id);
      button.setAttribute('aria-expanded','false');
      button.onclick = e => current === button ? close() : open(button, e.detail === 0);
      button.onpointerenter = e => {
        if (current && current !== button && e.pointerType === 'mouse') open(button);
      };
    }
    // A click on the field dismisses an open menu without making a move.
    document.addEventListener('pointerdown', e => {
      if (!current || bar.contains(e.target)) return;
      if ($('#pan').contains(e.target)) e.stopPropagation();
      close();
    }, true);
    document.addEventListener('focusin', e => { if (!bar.contains(e.target)) close(); });
    window.addEventListener('blur', () => close());
    document.addEventListener('keydown', e => {
      if (!active() || $('dialog').open || main.hidden || e.ctrlKey || e.metaKey) return;
      const mnemonic = menus.find(el => el.dataset.menu[0] === e.key.toLowerCase());
      if (e.altKey && mnemonic) open(mnemonic, true);
      else if (e.key === 'F2' || e.key === 'F1') {
        close();
        $(e.key === 'F2' ? '#ted' : '#help').click();
      } else if (e.key === 'Escape' && current) close(true);
      else if (bar.contains(e.target) && ['ArrowRight','ArrowLeft'].includes(e.key)) {
        const i = menus.indexOf(current || e.target);
        const next = menus[(i + (e.key === 'ArrowRight' ? 1 : -1) + menus.length) % menus.length];
        if (current) open(next,true);
        else next.focus();
      } else if (bar.contains(e.target) && ['ArrowDown','ArrowUp'].includes(e.key)) {
        if (!current) open(e.target,true);
        else {
          const items = [...popup.querySelectorAll('button:enabled')];
          const index = items.indexOf(e.target);
          items[(index + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
        }
      } else return;
      e.preventDefault();
    });

    $('#pc-min').onclick = () => {
      main.hidden = true;
      restore.hidden = false;
      restore.focus();
    };
    restore.onclick = () => {
      main.hidden = false;
      restore.hidden = true;
      fit();
      $('#pc-min').focus();
    };
    maximize.onclick = () => {
      const large = main.classList.toggle('pc-large');
      maximize.title = large ? 'Wiederherstellen' : 'Maximieren';
      maximize.setAttribute('aria-label', maximize.title);
      fit(0);
    };
    $('.pc-caption').ondblclick = e => { if (!e.target.closest('button,a')) maximize.click(); };

    return {
      counters(n, elapsed) {
        display($('#left'), n);
        display($('#time'), Math.floor(elapsed / 1000));
        $('#time').parentElement.title = 'Spielzeit in Sekunden';
      },
      bounds(width,height,w,h) {
        const big = main.classList.contains('pc-large');
        const maxW = width - 2 * parseFloat(getComputedStyle(document.body).getPropertyValue('--rim')) - 32;
        const maxH = Math.max(144, height - $('#pc-window').offsetHeight - $('.scores').offsetHeight -
          $('.toolbar').offsetHeight - 60);
        const maximum = big ? 76 : height >= 950 ? 56 : 48;
        const minimum = width < 610 ? 28 : 20;
        const auto = Math.max(minimum, Math.min(maximum, Math.floor(maxH/h), Math.floor(maxW/w)));
        return { maxW, maxH, auto };
      }
    };
  };
})();

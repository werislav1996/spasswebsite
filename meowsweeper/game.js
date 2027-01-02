(() => {
  'use strict';
  const M = window.Meow;
  const $ = selector => document.querySelector(selector);
  const icon = name => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  const themes = {pc:'PC-Klassik', box:'Kartonlager', sofa:'Wohnzimmer', night:'Schlafzimmer',
    chalet:'Schweizer Berghütte', cans:'Nassfutterlager', retro:'Retro-Computer'};
  const modes = { classic:'Klassisch', logic:'Ohne Raten', campaign:'Kampagne', daily:'Tagesrätsel' };
  const sizes = ['Kätzchen', 'Hauskater', 'General Ted', 'Eigene Grösse'];
  const pad = n => String(n).padStart(2, '0');
  const clock = ms => pad(Math.floor(ms / 60000)) + ':' + pad(Math.floor(ms / 1000) % 60);
  const precise = ms => clock(ms) + ',' + Math.floor(ms % 1000 / 100);
  const pan = $('#pan'), grid = $('#board'), dialog = $('dialog'), content = $('#content');
  const message = $('#message'), instructions = $('#instructions');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const storageKey = 'nassfutter.meowsweeper.v1';
  let stored;
  try { stored = JSON.parse(localStorage.getItem(storageKey)); } catch { /* private tab */ }
  const data = {
    mode:'classic', size:0, custom:[12, 10, 18], level:0, theme:'pc', audio:true, contrast:false,
    ...stored, saves:stored?.saves || {}, best:stored?.best || {}, days:stored?.days || {},
    stats:{ rounds:0, wins:0, losses:0, chain:0, record:0, awake:0, opened:0, ...stored?.stats }
  };
  if (!Object.hasOwn(modes, data.mode)) data.mode = 'classic';
  // Older saves always stored the default, even if no theme was chosen.
  if (!Object.hasOwn(themes, data.theme) || (!data.hasPC && data.theme === 'box')) data.theme = 'pc';
  data.hasPC = true;
  if (!Array.isArray(data.custom) || !M.valid(...data.custom)) data.custom = [12,10,18];
  if (!Number.isInteger(data.size) || !sizes[data.size]) data.size = 0;
  if (!Number.isInteger(data.level) || !M.campaign[data.level]) data.level = 0;
  const stats = data.stats;
  const ted = window.makeTed($('#ted'));
  window.installTileArt();
  document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
  const touch = matchMedia('(pointer:coarse)').matches;
  if (touch) instructions.innerHTML = '<span>Tippen zum Öffnen</span><span>Halten für eine Pfote</span>';
  let game, key, puzzle, day, tiles, generation, lossTimers = [], modeFlag = false, hintMove;
  let zoom = 0, baseCell, cell, focused, storageOK = true;
  const pc = M.makePC({data, modes, sizes, select, fit, difficulty, contrast});

  function save() {
    if (game?.status === 'playing') data.saves[key] = M.snapshot(game);
    try { localStorage.setItem(storageKey, JSON.stringify(data)); storageOK = true; }
    catch { storageOK = false; }
  }

  function sound(...args) { if (data.audio) M.sound.play(...args); }
  function volume() {
    $('#sound').innerHTML = icon(data.audio ? 'sound' : 'muted');
    $('#sound').title = data.audio ? 'Ton ausschalten' : 'Ton einschalten';
    $('#sound').setAttribute('aria-pressed', String(data.audio));
    if (!data.audio) M.sound.stop();
  }

  function theme() {
    document.body.dataset.theme = data.theme;
    document.body.classList.toggle('contrast', data.contrast);
    $('#theme-name').textContent = themes[data.theme];
    $('meta[name="theme-color"]').content = data.theme === 'pc' ? '#008080' : '#ffe3ab';
    if (tiles) {
      for (const i of game.b.cells) paint(i, tiles[i].dataset.state);
      header();
      fit();
      if (!game.layout) center(focused);
    }
  }

  function contrast() {
    data.contrast = !data.contrast;
    document.body.classList.toggle('contrast', data.contrast);
    save();
  }

  function show(html = '', record = false) {
    message.innerHTML = html;
    message.hidden = !html;
    message.classList.toggle('record', record);
    instructions.hidden = !!html;
    if (html && !dialog.open) requestAnimationFrame(() => {
      if (message.offsetHeight > 45 && message.getBoundingClientRect().bottom > innerHeight)
        message.scrollIntoView({block:'nearest'});
    });
  }

  function modal(title, html) {
    $('#title').textContent = title;
    content.innerHTML = html;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  function clearHint() {
    hintMove = null;
    grid.querySelectorAll('.clue,.target,.known').forEach(t => t.classList.remove('clue','target','known'));
  }

  function header() {
    const n = game.b.count - game.flags.size;
    const elapsed = M.elapsed(game);
    if (data.theme === 'pc') pc.counters(n,elapsed);
    else {
      $('#left').textContent = pad(n);
      $('#left').parentElement.classList.toggle('long', String(n).length > 3);
      $('#time').textContent = clock(elapsed);
      $('#time').parentElement.classList.toggle('long', elapsed >= 6000000);
      $('#time').parentElement.title = 'Spielzeit';
    }
    $('#hint').disabled = $('#flag').disabled = !!generation || ['lost','won'].includes(game.status);
    $('#flag').setAttribute('aria-pressed', String(modeFlag));
    grid.classList.toggle('marking', modeFlag);
  }

  function roomBounds(width,height,w,h,large,value) {
    const phone = width <= 600;
    const rim = parseFloat(getComputedStyle(document.body).getPropertyValue('--rim'));
    const available = Math.floor(width * .96 - 12 - 2 * rim);
    const narrow = width <= 850;
    const tall = el => {
      const style = getComputedStyle(el);
      return el.offsetHeight + parseFloat(style.marginTop) + parseFloat(style.marginBottom);
    };
    const overhead = (narrow ? $('header').offsetHeight : 0) + tall($('h1')) + tall($('nav')) +
      $('.scores').offsetHeight + $('.toolbar').offsetHeight + rim + 12 +
      (narrow && (large || value) ? 46 : 0) + parseFloat(getComputedStyle($('#foot')).marginTop) + 68;
    const landscape = matchMedia('(min-width:610px) and (max-height:550px) and (orientation:landscape)').matches;
    const maxH = landscape ? Math.max(178,height - 142) : Math.max(275,height - overhead);
    const maxW = landscape ? width - $('header').offsetWidth - 108 :
      Math.min(available, Math.max(440, Math.floor(width * .90 - 50)));
    const minCell = phone ? 28 : landscape ? 24 : 20;
    let auto = Math.max(minCell, Math.min(60, Math.floor(maxH / h), Math.floor(maxW / w)));
    if (phone && w <= 9) auto = Math.min(Math.floor(available / w), Math.max(auto, 42));
    if (w <= 9 && !phone && !landscape && h <= 10) auto = Math.max(32, auto);
    return {maxW,maxH,auto};
  }

  function fit(value = zoom, anchor) {
    const { w,h } = game.b;
    const width = document.documentElement.clientWidth, height = document.documentElement.clientHeight;
    const large = w > 9 || h > 10;
    const bounds = data.theme === 'pc' ? pc.bounds : roomBounds;
    const {maxW,maxH,auto} = bounds(width,height,w,h,large,value);
    baseCell = auto;
    zoom = value ? Math.min(76, Math.max(18, Math.round(value))) : 0;
    const oldCell = cell;
    cell = zoom || baseCell;
    const px = anchor?.x ?? pan.clientWidth / 2, py = anchor?.y ?? pan.clientHeight / 2;
    const left = (pan.scrollLeft + px) / oldCell, top = (pan.scrollTop + py) / oldCell;
    document.body.style.setProperty('--cell', cell + 'px');
    pan.style.width = Math.min(cell * w, maxW) + 6 + 'px';
    pan.style.height = Math.min(cell * h, Math.max(maxH, large || data.theme === 'pc' ? 0 : baseCell * h)) + 6 + 'px';
    if (oldCell && value) {
      pan.scrollLeft = left * cell - px;
      pan.scrollTop = top * cell - py;
    }
    $('#zoom').hidden = !large && !zoom;
    $('#zoom button:first-child').disabled = cell >= 76;
    $('#zoom button:last-child').disabled = cell <= 18;
  }

  function focusTile(i, keyboard = false) {
    if (!tiles[i]) return;
    if (tiles[focused]) tiles[focused].tabIndex = -1;
    focused = i;
    tiles[i].tabIndex = 0;
    if (keyboard) {
      tiles[i].focus({preventScroll:true});
      tiles[i].scrollIntoView({block:'nearest', inline:'nearest'});
    }
  }

  function center(i) {
    if (!tiles[i]) return;
    pan.scrollLeft = tiles[i].offsetLeft - (pan.clientWidth - cell) / 2;
    pan.scrollTop = tiles[i].offsetTop - (pan.clientHeight - cell) / 2;
  }

  const descriptions = { closed:'verdeckt', flag:'Pfote', correct:'Katze mit Pfote',
    question:'unsicher', wrong:'falsche Pfote', cat:'Katze', hit:'geweckte Katze' };
  function paint(i, state) {
    const tile = tiles[i], n = game.shown[i];
    state ??= n >= 0 ? 'open' : game.flags.has(i) ? 'flag' : game.questions.has(i) ? 'question' : 'closed';
    if (n >= 0) tile.dataset.n = n;
    else delete tile.dataset.n;
    tile.dataset.state = state;
    const start = game.start === i && !game.layout;
    tile.classList.toggle('start', start);
    window.paintTile(tile);
    if (start) tile.insertAdjacentHTML('beforeend','<span class="pin">' + icon('pin') + '</span>');
    const position = 'Zeile ' + (1 + Math.floor(i / game.b.w)) + ', Spalte ' + (i % game.b.w + 1);
    tile.setAttribute('aria-label', position + ', ' + (start ? 'Start' : descriptions[state] || (n ? 'Zahl ' + n : 'leer')));
  }

  function build() {
    const { b } = game;
    grid.replaceChildren();
    grid.style.setProperty('--cols', b.w);
    tiles = [];
    const fragment = document.createDocumentFragment();
    const rng = M.random('deko' + b.w + '/' + b.h);
    for (const i of b.cells) {
      const tile = tiles[i] = document.createElement('button');
      tile.className = 'tile';
      tile.tabIndex = -1;
      tile.dataset.i = i;
      tile.dataset.v = Math.floor(rng() * 8);
      tile.style.gridArea = (1 + Math.floor(i / b.w)) + '/' + (i % b.w + 1);
      paint(i);
      fragment.append(tile);
    }
    grid.append(fragment);
    focusTile(game.start ?? b.cells[0]);
    fit(0);
    center(focused);
  }

  function cancelGeneration() {
    if (!generation) return;
    generation.worker?.terminate();
    clearTimeout(generation.deadline);
    generation = null;
    grid.removeAttribute('aria-busy');
  }

  function load(restart = false) {
    cancelGeneration();
    for (const t of lossTimers) clearTimeout(t);
    lossTimers = [];
    M.sound.stop();
    ted.react('reset');
    modeFlag = false;
    clearHint();
    const {mode, size, custom, level} = data;
    $('.pc-caption strong').textContent = mode === 'classic' ? 'Meowsweeper' : 'Meowsweeper – ' + modes[mode];
    day = M.dateKey();
    const dims = M.presets[size] || custom;
    puzzle = mode === 'campaign' ? M.puzzle(level) : mode === 'daily' ? M.daily(day) :
      { b:M.board(...dims), start:null };
    const sizeKey = (size === 3 ? 'custom-' : '') + dims.join('x');
    key = mode + '/' + (mode === 'campaign' ? level : mode === 'daily' ? day : sizeKey);
    if (restart) delete data.saves[key];
    game = M.restore(puzzle.b, puzzle.start, data.saves[key]);
    if (waitingForLayout()) game.since = null;
    document.querySelectorAll('nav button').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.mode === mode)));
    const label = mode === 'campaign' ? 'Rätsel ' + (level + 1) : mode === 'daily' ? 'Kalender' : sizes[size];
    $('#choose span').textContent = label;
    $('#choose .icon:first-child use').setAttribute('href', '#i-' + (mode === 'campaign' ? 'map' : mode === 'daily' ? 'day' : 'cat'));
    $('#choose').title = mode === 'campaign' ? puzzle.name : mode === 'daily' ? 'Tagesrätsel' : 'Schwierigkeit ändern';
    build();
    header();
    status();
    save();
  }

  function status() {
    if (puzzle.start !== null) {
      let label = data.mode === 'campaign' ? puzzle.name : 'Tagesrätsel · ' + day.split('-').reverse().join('.');
      if (!game.layout) label += ' · Öffne das Startfeld';
      else if (data.mode === 'campaign') label += ' · 3 Pfoten bis ' + clock(target(game.b));
      else label += ' · Serie ' + M.streak(data.days);
      show(icon('pin') + '<span>' + label + '</span>');
    } else show();
  }

  function select(mode, changes = {}) {
    save();
    Object.assign(data, changes, {mode});
    dialog.close();
    load();
  }

  // Flags may precede the first reveal, even in a restored game. Only
  // randomly generated proof boards wait for a layout before timing.
  function waitingForLayout() {
    return !game.layout && (data.mode === 'logic' || data.mode === 'daily');
  }

  function generate(first) {
    const { b } = game;
    const daily = data.mode === 'daily';
    const seed = daily ? puzzle.seed : Date.now() + '/' + Math.random();
    const attempts = daily ? 400 : b.cells.length > 500 ? 170 : 400;
    const task = generation = {};
    grid.setAttribute('aria-busy', 'true');
    show('Ted prüft das Rätsel …');
    header();
    function finish(layout) {
      if (task !== generation) return;
      cancelGeneration();
      if (layout) reveal(first, layout);
      else {
        header();
        show('Keine sichere Lösung gefunden. Versuche einen anderen Start oder weniger Katzen.');
      }
    }
    // file:// and restrictive CSPs may disallow workers. Yield between proofs there.
    function fallback() {
      if (task !== generation || task.local) return;
      task.worker?.terminate();
      task.local = true;
      const layouts = M.candidates(b, first, seed, attempts);
      function batch() {
        if (task !== generation) return;
        const until = performance.now() + 12;
        do {
          const { value, done } = layouts.next();
          if (done) return finish(null);
          if (M.solve(b, first, M.makeReveal(b, value))) return finish(value);
        } while (performance.now() < until);
        setTimeout(batch, 0);
      }
      setTimeout(batch, 0);
    }
    task.deadline = setTimeout(() => finish(null), 8500);
    try {
      task.worker = new Worker('generator.js');
      task.worker.onmessage = event => finish(event.data);
      task.worker.onerror = event => { event.preventDefault(); fallback(); };
      task.worker.postMessage({ b, first, seed, attempts });
    } catch { fallback(); }
  }

  function act(i, mark = false) {
    if (generation || dialog.open || !game.b.near[i] || ['won','lost'].includes(game.status)) return;
    if (data.mode === 'daily' && day !== M.dateKey()) { select('daily'); return; }
    focusTile(i);
    clearHint();
    if (mark && game.shown[i] < 0) {
      if (!M.mark(game, i, undefined, !!data.questions)) return status();
      if (waitingForLayout()) game.since = null;
      paint(i);
      sound(game.flags.has(i) ? 'blob1' : 'blob0', .27);
      ted.wake();
      status();
      header();
      save();
    } else if (M.canOpen(game, i)) {
      if (waitingForLayout()) generate(i);
      else reveal(i, puzzle.layout);
    } else status();
  }

  function reveal(i, layout) {
    const changed = M.open(game, i, layout);
    if (document.hidden) M.pause(game);
    stats.opened += changed.length;
    for (const j of changed) paint(j);
    if (game.status === 'won' || game.status === 'lost') endGame();
    else {
      status();
      if (changed.length) {
        const big = changed.length >= 8;
        ted.react(big ? 'big' : 'purr');
        sound(big ? 'drop2' : 'drop0', .3);
        if (big || game.opened % 5 === 0) sound('purr', .22);
      }
    }
    header();
    save();
  }

  function target(b) { return Math.ceil(b.cells.length * .62 + b.count * 1.4) * 1000; }
  function rating(b, ms) { return ms <= target(b) ? 3 : ms <= 2 * target(b) ? 2 : 1; }
  function paws(n) {
    return '<span class="rating" aria-label="' + n + ' von 3 Pfoten">' +
      [1,2,3].map(i => '<span class="' + (i <= n ? '' : 'empty') + '">' + icon('paw') + '</span>').join('') + '</span>';
  }

  function celebrate() {
    if (reduced.matches) return;
    const { x,y,width,height } = pan.getBoundingClientRect();
    for (let i = 0; i < 26; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.innerHTML = icon('paw');
      const dir = Math.random() - .5;
      p.style.cssText = 'left:' + (x + width * (.5 + dir * .78)) + 'px;top:' + (y + height * .75) +
        'px;--dx:' + dir * 350 + 'px;--dy:-' + (120 + Math.random() * 460) + 'px;--spin:' +
        (Math.random() * 280 - 140) + 'deg;animation-delay:' + (Math.random() * .46) +
        's;color:' + ['#ef683a','#ffca45','#fff3c2','#107c70'][i % 4];
      p.onanimationend = () => p.remove();
      document.body.append(p);
    }
  }

  function endGame() {
    delete data.saves[key];
    stats.rounds++;
    modeFlag = false;
    const { layout, flags, b, hit } = game;
    if (game.status === 'lost') {
      stats.losses++;
      stats.chain = 0;
      stats.awake += b.count;
      ted.react('loss');
      paint(hit, 'hit');
      const cats = new Set(layout);
      for (const i of flags) if (!cats.has(i)) paint(i,'wrong');
      const others = layout.filter(i => i !== hit);
      others.sort((a,c) => Math.abs(a-hit) - Math.abs(c-hit));
      others.forEach((i,k) => {
        const display = () => paint(i, flags.has(i) ? 'correct' : 'cat');
        if (reduced.matches) display();
        else lossTimers.push(setTimeout(display, 120 + k * Math.min(95, 1300 / b.count)));
      });
      sound('mew', .55, .92);
      if (b.count > 1) lossTimers.push(setTimeout(() => sound('mew', .38, 1.22), 410));
      const remarks = ['Jetzt sind sie alle wach.', 'Das war der einzige ruhige Moment heute.',
        'Gratulation. Du hast ' + b.count + (b.count === 1 ? ' Katze' : ' Katzen') + ' geweckt.',
        'Martin, mach die Tür zu!', 'Ich habe doch gerade erst geschlafen.'];
      show('<span class="text"><strong>Katze geweckt!</strong> ' + remarks[Math.floor(Math.random()*remarks.length)] +
        '</span><button class="primary" id="again">Nochmal</button>');
    } else {
      stats.wins++;
      stats.chain++;
      stats.record = Math.max(stats.record, stats.chain);
      for (const i of flags) paint(i);
      const ms = Math.max(1, M.elapsed(game));
      const record = data.best[key] == null || data.best[key] > ms;
      if (record) data.best[key] = ms;
      if (data.mode === 'daily') data.days[day] = data.best[key];
      ted.react(record ? 'record' : 'win');
      sound('purr', .55);
      sound('mrr', .38);
      celebrate();
      const campaign = data.mode === 'campaign';
      const more = campaign && data.level < M.campaign.length - 1;
      show('<span class="text"><strong>' + (record ? 'Neue Bestzeit!' : 'Alle schlafen!') + '</strong> ' +
        precise(ms) + ' · Bestzeit ' + precise(data.best[key]) + '</span>' +
        (campaign ? paws(rating(b, ms)) : '') + '<button id="again" class="primary">' +
        (more ? 'Nächstes Rätsel' : 'Nochmal') + '</button>', record);
      if (more) {
        $('#again').onclick = () => select('campaign', {level:data.level+1});
        return;
      }
    }
    $('#again').onclick = () => load(true);
  }
  function hint() {
    if (!game.layout) {
      const i = game.start ?? game.b.cells.find(j => !game.flags.has(j));
      if (i === undefined) return show('Nimm zuerst eine Pfote zurück.');
      center(i);
      tiles[i].classList.add('target');
      return show(game.start === null ? 'Dein erstes Aufdecken ist immer sicher.' : 'Das grüne Startfeld ist sicher.');
    }
    clearHint();
    const move = hintMove = M.hint(game.b, game.shown, game.flags);
    if (!move) return show('Aus den sichtbaren Zahlen lässt sich gerade kein weiterer Schritt beweisen.');
    for (const i of move.clues) tiles[i].classList.add('clue');
    for (const i of move.known) tiles[i].classList.add('known');
    if (!move.clues.length) for (const i of move.cells) tiles[i].classList.add('clue');
    center(move.clues[0] ?? move.at);
    const n = move.cells.length;
    const reason = {
      number: move.cat ? 'Jedes noch freie Nachbarfeld der umrandeten Zahl muss eine Katze enthalten.' :
        'Alle Katzen an der umrandeten Zahl sind bereits bestimmt. Die übrigen Nachbarn sind sicher.',
      subset: move.cat ? 'Zieh die kleinere Nachbargruppe von der grösseren ab. Alle übrigen Plätze werden für Katzen gebraucht.' :
        'Die kleinere Gruppe enthält schon alle nötigen Katzen. Die zusätzlichen Felder der grösseren Gruppe sind sicher.',
      overlap: 'Die beiden Gruppen teilen sich Felder. Aus ihren Zahlen folgt für ' + n +
        (n === 1 ? ' Feld' : ' Felder') + (move.cat ? ' zwingend eine Katze pro Feld.' : ' kein Platz für eine Katze.'),
      total: move.cat ? 'Es bleiben so viele Katzen wie freie Plätze ausserhalb der gezählten Gruppe.' :
        'Die bekannten Gruppen enthalten bereits alle Katzen. Die übrigen Felder sind sicher.'
    };
    const known = move.known.length ? ' Rote Punkte zeigen logisch bestätigte Katzen.' : '';
    show('<span class="text">' + reason[move.type] + known + '</span><button id="step" class="primary">' +
      (move.cat ? 'Katze zeigen' : 'Sicheres Feld zeigen') +
      '</button><button class="discard" aria-label="Hinweis schliessen">' + icon('close') + '</button>');
    $('#step').onclick = () => {
      if (move !== hintMove) return;
      tiles[move.at].classList.add('target');
      center(move.at);
      $('#step').textContent = move.cat ? 'Hier markieren' : game.flags.has(move.at) ? 'Pfote entfernen' : 'Hier aufdecken';
      $('#step').onclick = () => act(move.at, move.cat || game.flags.has(move.at));
    };
    $('#message .discard').onclick = () => { clearHint(); status(); };
  }

  function difficulty(mode = data.mode) {
    const [w,h,c] = data.custom;
    modal('Schwierigkeit', M.presets.map(([width,height,cats],i) =>
      '<button class="choice" data-size="' + i + '" aria-current="' + (data.size === i) + '">' + sizes[i] +
      '<small>' + width + ' × ' + height + ' · ' + cats + ' Katzen</small></button>').join('') +
      '<form><h3>Benutzerdefiniert</h3><div class="fields">' +
      [['Breite',3,40,w],['Höhe',3,30,h],['Katzen',1,1199,c]].map(([name,min,max,n]) =>
        '<label>' + name + '<input required type="number" min="' + min + '" max="' + max + '" value="' + n + '"></label>').join('') +
      '</div><small>3–40 Spalten, 3–30 Zeilen und mindestens ein sicheres Feld.</small>' +
      '<button class="primary">Eigene Grösse spielen</button></form>');
    for (const el of content.querySelectorAll('[data-size]')) el.onclick = () => select(mode,{size:+el.dataset.size});
    const form = content.querySelector('form');
    const inputs = [...form.querySelectorAll('input')];
    form.oninput = () => inputs[2].setCustomValidity('');
    form.onsubmit = e => {
      e.preventDefault();
      const custom = inputs.map(input => input.valueAsNumber);
      if (!M.valid(...custom)) {
        inputs[2].setCustomValidity('Lass mindestens ein Feld für Martin frei.');
        return form.reportValidity();
      }
      select(mode, {custom, size:3});
    };
  }

  function levels() {
    modal('Kampagne', '<p>Öffne zuerst das grüne Feld. Jedes Rätsel ist ohne Raten lösbar. Für drei Pfoten zählt die Zielzeit, für zwei die doppelte Zeit.</p><div class="levels">' +
      M.campaign.map((name,i) => {
        const best = data.best['campaign/' + i], b = M.puzzle(i).b;
        return '<button class="choice" data-level="' + i + '" aria-current="' +
          (data.mode === 'campaign' && i === data.level) + '"><span class="id">' + (i+1) +
          '</span><span class="level">' + name + '<small>' + (best ? precise(best) : 'Offen') +
          ' · Ziel ' + clock(target(b)) + '</small></span>' + paws(best ? rating(b,best) : 0) + '</button>';
      }).join('') + '</div>');
    content.querySelectorAll('[data-level]').forEach(el => el.onclick = () => select('campaign',{level:+el.dataset.level}));
    content.querySelector('[aria-current=true]')?.scrollIntoView({block:'center'});
  }

  function calendar(date = new Date()) {
    const y = date.getFullYear(), m = date.getMonth();
    const start = (new Date(y,m,1).getDay() + 6) % 7;
    const today = M.dateKey();
    const label = date.toLocaleDateString('de-CH',{month:'long',year:'numeric'});
    let html = ['Mo','Di','Mi','Do','Fr','Sa','So'].map(d => '<b>' + d + '</b>').join('');
    for (let i = 1; i <= new Date(y,m+1,0).getDate(); i++) {
      const id = M.dateKey(new Date(y,m,i)), best = data.days[id];
      html += '<div ' + (i === 1 ? 'style="grid-column:' + (start+1) + '"' : '') + ' class="' +
        (best ? 'solved ' : '') + (id === today ? 'today' : '') + '">' + i +
        (best ? '<small>' + clock(best) + '</small>' : '') + '</div>';
    }
    const streak = M.streak(data.days);
    modal('Tagesrätsel', '<p>Serie · ' + streak + (streak === 1 ? ' Tag' : ' Tage') + ' in Folge</p><div class="month">' +
      '<button class="key prev" aria-label="Voriger Monat">' + icon('down') + '</button><strong>' + label +
      '</strong><button class="key next" aria-label="Nächster Monat">' + icon('down') + '</button></div>' +
      '<div class="calendar">' + html + '</div><p>' + (data.days[today] ? 'Bestzeit heute · ' + precise(data.days[today]) :
        'Heute wartet ein neues Rätsel auf dich.') + '</p><button class="primary" id="play-day">Heutiges Rätsel spielen</button>');
    $('.month .prev').onclick = () => calendar(new Date(y,m-1,1));
    $('.month .next').onclick = () => calendar(new Date(y,m+1,1));
    $('.month .next').disabled = y === new Date().getFullYear() && m === new Date().getMonth();
    $('#play-day').onclick = () => select('daily');
  }

  function chooseTheme() {
    modal('Themen', '<div class="gallery">' + Object.entries(themes).map(([value,name]) =>
      '<button class="choice" data-look="' + value + '" aria-current="' + (value === data.theme) + '">' +
      (value === 'pc' ? '<span class="pc-preview"><b>1</b><b>2</b><b>3</b><b><svg viewBox="0 0 64 64"><use href="#ms-art-pcFlag"/></svg></b></span>' :
      value === 'retro' ? '<span class="pixel"><svg viewBox="0 0 64 64"><use href="#ms-art-pixelCat"/></svg></span>' :
      '<img src="art/' + value + '.webp" alt="">') + name + '</button>').join('') + '</div>');
    content.querySelectorAll('[data-look]').forEach(el => el.onclick = () => {
      data.theme = el.dataset.look;
      theme();
      dialog.close();
      save();
    });
  }

  const row = (label, value) => '<div class="row"><span>' + label + '</span><strong>' + value + '</strong></div>';
  function statistics() {
    let times = '';
    for (const mode of ['classic','logic']) {
      times += '<h3>' + modes[mode] + '</h3>';
      const dims = M.presets.map(p => p.join('x'));
      for (const id of Object.keys(data.best)) {
        const [prefix, size] = id.split('/');
        if (prefix === mode && /^custom-\d+x\d+x\d+$/.test(size)) dims.push(size);
      }
      times += dims.map((size,i) => {
        const best = data.best[mode + '/' + size];
        const [w,h,n] = size.replace('custom-','').split('x');
        return row(i < 3 ? sizes[i] : w + ' × ' + h + ' · ' + n + ' Katzen', best ? precise(best) : '–');
      }).join('');
    }
    modal('Statistiken', [
      ['Gespielte Runden',stats.rounds],['Siege',stats.wins],['Niederlagen',stats.losses],
      ['Gewinnquote',stats.rounds ? Math.round(100*stats.wins/stats.rounds) + ' %' : '–'],
      ['Längste Siegesserie',stats.record],['Geweckte Katzen',stats.awake],['Aufgedeckte Felder',stats.opened],
      ['Tagesrätsel in Folge',M.streak(data.days)]
    ].map(v => row(...v)).join('') + '<h3>Bestzeiten</h3>' + times +
      '<button class="primary" id="records">Kampagnenzeiten</button><button class="primary" id="dates">Tageskalender</button>');
    $('#records').onclick = levels;
    $('#dates').onclick = () => calendar();
  }

  function settings() {
    const option = (id,text) => '<label class="setting">' + text + '<input type="checkbox" id="opt-' + id +
      '"' + (data[id] ? ' checked' : '') + '></label>';
    modal('Einstellungen',option('audio','Töne und Schnurren') + option('contrast','Farbblindfreundliche Zahlen') +
      option('questions','Markieren · Pfote → ? → leer') +
      '<label class="setting">Feldgrösse<input type="range" id="scale" aria-label="Feldgrösse" min="18" max="76" value="' +
      cell + '"></label><button class="choice" id="auto">Automatische Grösse</button>' +
      '<button class="choice" id="style">Themen <small>' + themes[data.theme] + '</small></button>' +
      '<p>' + (storageOK ? 'Spielstände und Zeiten bleiben in diesem Browser gespeichert.' :
      'Der Browser blockiert das Speichern. Spielstände gelten nur bis zum Neuladen.') + '</p>');
    $('#opt-audio').onchange = e => { data.audio = e.target.checked; volume(); save(); };
    $('#opt-questions').onchange = e => {
      data.questions = e.target.checked;
      if (!data.questions) {
        const cells = [...game.questions];
        game.questions.clear();
        cells.forEach(i => paint(i));
        for (const save of Object.values(data.saves)) if (save) delete save.questions;
      }
      save();
    };
    $('#opt-contrast').onchange = contrast;
    $('#scale').oninput = e => fit(+e.target.value);
    $('#auto').onclick = () => { fit(0); $('#scale').value = cell; };
    $('#style').onclick = chooseTheme;
  }

  function help() {
    modal('So spielst du', '<p>Martin sammelt die Futterdosen ein. Unter Teds Aufsicht musst du alle sicheren Felder öffnen, ohne eine Katze zu wecken.</p>' +
      '<h3>Öffnen und markieren</h3><p>Klicke oder tippe zum Öffnen. Jede Zahl zählt die Katzen auf den bis zu acht Nachbarfeldern, auch diagonal. Bei null öffnen sich freie Nachbarn mit.</p>' +
      '<p>Setze oder entferne eine Pfote per Rechtsklick, durch langes Drücken oder im Modus „Markieren“. Die Anzeige links zählt die übrigen Pfoten.</p>' +
      '<p>Klicke auf eine Zahl, sobald daneben entsprechend viele Pfoten liegen. Alle übrigen Nachbarn gehen auf. Vorsicht bei falsch gesetzten Pfoten!</p>' +
      '<h3>Spielmodi</h3><p>Dein erster Klick ist sicher. „Ohne Raten“ prüft die Lösbarkeit ab diesem Klick. In Kampagne und Tagesrätsel ist der Start grün markiert. Ted startet die Runde neu.</p>' +
      '<h3>Hinweise</h3><p>Ted wertet nur offene Zahlen und die Katzenanzahl aus. Er vertraut keiner gesetzten Pfote. Mit „Sicheres Feld zeigen“ siehst du den nächsten Schritt.</p>' +
      '<h3>Steuerung</h3><p>Pfeiltasten bewegen die Auswahl. Eingabe oder Leertaste öffnet, F setzt eine Pfote. Mit + und − zoomst du. Zwei Finger verschieben oder vergrössern das Brett.</p>');
  }

  $('#themes').onclick = chooseTheme;
  $('#stats').onclick = statistics;
  $('#settings').onclick = settings;
  $('#help').onclick = help;
  $('#sound').onclick = () => { data.audio = !data.audio; volume(); sound('mrr'); save(); };
  $('#ted').onclick = () => { load(true); sound('mrr'); };
  $('#hint').onclick = hint;
  $('#flag').onclick = () => { modeFlag = !modeFlag; header(); sound('blob0',.25); };
  $('#choose').onclick = () => data.mode === 'campaign' ? levels() : data.mode === 'daily' ? calendar() : difficulty();
  $('#zoom button:first-child').onclick = () => fit(cell+5);
  $('#zoom button:last-child').onclick = () => fit(cell-5);
  for (const el of document.querySelectorAll('nav button')) el.onclick = () => {
    const mode = el.dataset.mode;
    if (mode === 'campaign') levels();
    else if (mode === 'daily' && data.mode === 'daily' && day === M.dateKey()) calendar();
    else if (mode !== data.mode || mode === 'daily') select(mode);
    else difficulty();
  };
  $('.dialog-title button').onclick = () => dialog.close();
  dialog.onclick = e => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  };
  function suspend() {
    M.pause(game);
    M.sound.stop();
    save();
  }
  function resume() {
    if (data.mode === 'daily' && day !== M.dateKey()) select('daily');
    if (game.status === 'playing' && !waitingForLayout() && !document.hidden) M.begin(game);
  }
  window.addEventListener('pagehide', suspend);
  window.addEventListener('pageshow', resume);
  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : resume());
  window.addEventListener('resize', () => fit());
  setInterval(() => {
    if (document.hidden) return;
    if (data.mode === 'daily' && day !== M.dateKey()) select('daily');
    if (game.status === 'playing') header();
  }, 250);
  setInterval(() => { if (game.status === 'playing' && !document.hidden) save(); }, 5000);

  volume();
  theme();
  load();
  M.input = {
    act, fit, focusTile, hold:ted.hold, get game() { return game; }, get cell() { return cell; },
    get marking() { return modeFlag; }, get focused() { return focused; }
  };
})();

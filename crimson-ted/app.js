'use strict';
(() => {
  const { $, arenas, weapons, perks, missions, bosses, modes, rules, awards, clock, fmt, imgs } = CT;
  const { sin, cos } = Math;
  const paths = {
    cross: 'M12 2v6m0 8v6M2 12h6m8 0h6 M12 4a8 8 0 1 0 .01 0M11 12h2',
    skull: 'M6 16C-2 10 4 3 12 3s14 7 6 13l-1 5H7zM7 10l3 1v2H7zM17 10l-3 1v2h3zM10 18v3m4-3v3',
    bars: 'M3 5h14l-3 3H3zM3 11h11l-3 3H3zM3 17h8l-3 3H3zM16 13l3-3 3 3-3 3z',
    gun: 'M2 7h13l2 2h5v3h-9l-2 3 2 5H9l-2-7H5l-3 2zM6 5h7M15 13l2 4',
    bolt: 'M13 2 4 14h7l-1 8 10-13h-8z',
    stats: 'M3 20h18M5 17v-6h3v6M11 17V7h3v10M17 17V3h3v14',
    cup: 'M6 3h12v5c0 10-12 10-12 0zM6 5H2q0 8 6 7m10-7h4q0 8-6 7M12 16v5m-5 0h10',
    gear: 'M10 2h4l1 3 3 1 3-1 2 4-3 2v3l2 2-2 3-3-1-3 1-1 3h-3l-1-3-3-1-3 1-2-4 3-2v-3L2 8l2-3 3 1 2-1zM12 8a4 4 0 1 0 .01 0',
    back: 'M10 5l-7 7 7 7M4 12h17',
    full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    sound: 'M3 9h4l5-5v16l-5-5H3zM15 8q4 4 0 8m3-11q7 7 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    close: 'M5 5l14 14M5 19 19 5',
  };
  const icon = (id) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
  const btn = (act, title, primary = false) =>
    `<button class="btn ${primary ? 'primary' : ''}" data-act="${act}">${title}</button>`;
  const pair = (a, b) => `<div class="pair"><span>${a}</span><b>${b}</b></div>`;
  const pad = (n) => String(n).padStart(2, '0');
  const art = (type, id) =>
    `<canvas class="${type}" width="${type === 'weapon' ? 128 : 110}" height="${type === 'weapon' ? 56 : 110}" data-pic="${type}" data-id="${id}"></canvas>`;
  function drawArt() {
    for (const el of document.querySelectorAll('[data-pic]')) {
      const c = el.getContext('2d'),
        id = +el.dataset.id;
      if (el.dataset.pic === 'weapon') c.drawImage(CT.guns[id], 0, 0);
      else if (el.dataset.pic === 'enemy') CT.sprite(c, id, 55, 55, 104);
      else {
        const col = ['#ff975b', '#73dcff', '#dffa83', '#edce81', '#fc935e', '#ef6258', '#bb91ff'][
          id >= 52
            ? Math.floor(id / 9) % 7
            : id < 12
              ? 0
              : id < 21
                ? 1
                : id < 26
                  ? 2
                  : id < 33
                    ? 3
                    : id < 43
                      ? 4
                      : id < 48
                        ? 5
                        : 6
        ];
        c.strokeStyle = col;
        c.lineWidth = 5;
        c.beginPath();
        for (let n = 0; n < 6; n++) {
          const a = (n * Math.PI) / 3;
          c.lineTo(55 + 49 * Math.sin(a), 55 + 49 * Math.cos(a));
        }
        c.closePath();
        c.fillStyle = '#221f24';
        c.fill();
        c.stroke();
        c.fillStyle = col;
        c.textAlign = 'center';
        c.font = 'bold 45px Arial';
        const symbol = [
          '»',
          '✦',
          'Ⅱ',
          'Ⅲ',
          '◎',
          '↠',
          '↯',
          '✹',
          'ϟ',
          '♨',
          '➤',
          '⊕',
          '✚',
          '♥',
          '◆',
          '⬡',
          '◷',
          '♠',
          '+',
          '▼',
          '◉',
          '↟',
          '↻',
          '↔',
          '⇆',
          '➥',
          '▥',
          '⟳',
          '%',
          '★',
          '⤾',
          '±',
          '❄',
          '9',
          '✚',
          '»',
          '□',
          '∩',
          '≈',
          '≋',
          '♣',
          '▲',
          '◴',
          '!',
          '✷',
          '$',
          '×',
          '♥',
          '◉',
          '◴',
          '∞',
          '+',
        ];
        const special = [
          '↧',
          'ϟ',
          '⇉',
          '↠',
          '♟',
          '▤',
          '⇒',
          '½',
          '+1',
          'Ⅳ',
          'Ⅱ',
          '↯',
          '♨',
          '◎',
          '♬',
          '⟳',
          '♻',
          '⇣',
          '♥',
          '◩',
          '⌂',
          '◌',
          '↟',
        ];
        const reward = {
          guard: '◆',
          heal: '✚',
          sprint: '»',
          rapid: '≋',
          fury: '✹',
          lucky: '★',
          pierce: '↠',
          ice: '❄',
          burn: '♨',
          chain: 'ϟ',
          bounce: '↯',
          blast: '✷',
          wide: '◉',
          ring: '✺',
          fan: '⋔',
          rear: '⇇',
          mine: '✸',
          cold: '❅',
          scare: '!',
          push: '⇔',
          pull: '⊛',
          shield: '◈',
          dodge: '↟',
          cool: '◷',
          shock: '↯',
          mark: '⊕',
          fire: '♨',
          glue: '≈',
          streak: '∞',
          wall: '⬡',
          turret: '✦',
          magnet: '∩',
          ammo: '▥',
        };
        const talent = perks[id];
        c.fillText(symbol[id] || special[id - 52] || reward[talent.reward], 55, 68, 62);
        if (talent.trigger) {
          const n = Math.floor((id - 75) / 9);
          for (let j = 0; j < 5; j++) if (((n + 1) >> j) & 1) CT.rect(c, 35 + 9 * j, 22, 6, 4, col);
        }
        CT.label(c, pad(id + 1), 55, 88, 16, col, 'center');
      }
    }
  }
  const profile = new CT.Profile(),
    s = profile.s.settings;
  const audio = new CT.AudioRack(s),
    view = new CT.Renderer($('world'), s);
  const app = { screen: 'home', audio, s, updateTouch, pause, choose, back };
  const input = new CT.Controls(app);
  let g,
    config,
    chapter = 0,
    arena = 0,
    mode = 1,
    acc = 0,
    prev = 0,
    gameT = 0,
    celebration = 0;
  function updateTouch() {
    $('touch').hidden = app.screen !== 'play' || !input.mobile;
  }
  function switchTo(name) {
    document.body.classList.toggle('reduced', s.reduced);
    app.screen = name;
    input.reset();
    updateTouch();
    $('world').hidden = !g;
    $('title').hidden = !!g;
    $('overlay').hidden = name === 'home' || name === 'play';
    $('overlay').classList.toggle('front', !g);
    audio.mix(name === 'pause' || name === 'perk' || document.hidden);
    if (name === 'home' || name === 'play') $('overlay').replaceChildren();
  }
  function modal(name, eyebrow, title, body, foot = '', size = '') {
    switchTo(name);
    $('overlay').innerHTML =
      `<section role="dialog" aria-modal="true" aria-labelledby="heading" class="sheet ${size}"><header><div><small>${eyebrow}</small><h1 id="heading">${title}</h1></div>${name === 'perk' ? '' : '<button id="close" aria-label="Zurück" data-act="back">' + icon('close') + '</button>'}</header><div class="content">${body}</div><footer>${foot}</footer></section>`;
    drawArt();
    $('title').inert = true;
    if (name === 'perk') $('overlay').querySelector('.card').focus({ preventScroll: true });
    else $('overlay').querySelector('#close')?.focus({ preventScroll: true });
  }
  function home() {
    if (g) profile.record(g);
    g = null;
    view.g = null;
    $('title').inert = false;
    switchTo('home');
    status();
  }
  let timer;
  function alertUser(msg) {
    $('alert').textContent = msg;
    clearTimeout(timer);
    timer = setTimeout(() => ($('alert').textContent = ''), 3700);
  }
  function status() {
    if (profile.failed) alertUser('Speicher nicht verfügbar. Fortschritt bleibt in dieser Sitzung.');
  }
  function difficulty() {
    return `<label>Stufe &nbsp;<select data-setting="difficulty">${['Locker', 'Normal', 'Brutal'].map((n, i) => `<option value="${i}" ${s.difficulty === i ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
  }
  function campaign(ch) {
    const next = profile.next;
    chapter = ch ?? (next < 0 ? 7 : Math.floor(next / 6));
    const a = arenas[chapter],
      done = profile.s.missions;
    const select = `<select id="chapter" aria-label="Kapitel">${arenas.map((o, j) => `<option value="${j}" ${j === chapter ? 'selected' : ''} >${pad(j + 1)} / ${o.name}</option>`).join('')}</select>`;
    const rows = missions
      .slice(chapter * 6, chapter * 6 + 6)
      .map((m) => {
        const locked = m.id > 0 && !done[m.id - 1] && !done[m.id];
        return `<button class="row ${done[m.id] ? 'done' : ''}" data-act="brief:${m.id}" ${locked ? 'disabled' : ''}><span class="num">${pad(m.id + 1)}</span><span><strong>${m.name}${done[m.id] ? '  ✓' : ''}</strong><p>${locked ? 'Zuerst Einsatz ' + pad(m.id) + ' abschliessen' : CT.objective(m)}</p></span></button>`;
      })
      .join('');
    modal(
      'campaign',
      'Kampagne   /   ' + Object.keys(done).length + ' von 48',
      'Kapitel ' + pad(chapter + 1),
      `<div class="lead">${select}${difficulty()}</div><div class="grid">${rows}</div>`,
      btn('home', 'Zurück') +
        btn(
          'brief:' + (next < 0 ? 0 : next),
          next === -1 ? 'Erneut spielen' : next ? 'Fortsetzen  »' : 'Einsatz starten  »',
          true,
        ),
    );
  }
  function brief(id) {
    const m = missions[id];
    if (!m || (id && !profile.s.missions[id - 1] && !profile.s.missions[id])) return;
    chapter = m.arena;
    const story = `<div class="dialogue"><img src="../assets/cast/${m.who.toLowerCase()}.webp" alt=""><div><small>Funk  /  ${m.who}</small><p class="speech">«${m.line}»</p></div></div>`;
    const extra =
      m.type === 'boss'
        ? `<div class="row">${art('enemy', 27 + m.arena)}<p>${bosses[m.arena].desc}</p></div>`
        : '';
    modal(
      'brief',
      arenas[m.arena].name + '   /   Einsatz ' + pad(id + 1),
      m.name,
      story +
        `<div class="brief"><small>Auftrag</small><h2>${CT.objective(m)}</h2><p class="text">${m.type === 'fixed' ? 'Fest vorgegeben' : 'Startwaffe'} · ${weapons[m.gun].name}</p></div>${extra}<p class="text">${id === 0 ? 'Nassfutter Extreme – Formel 9 ist ausgelaufen. Besiege alle Mäuse und folge Martins Spur. ' : ''}${input.mobile ? 'Linker Stick zum Laufen, rechter zum Feuern.' : 'WASD zum Laufen, mit der Maus zielen und links feuern.'}</p>`,
      btn('campaign:' + chapter, 'Einsätze') + btn('start:' + id, 'Los geht’s  »', true),
      'narrow',
    );
    audio.event('radio');
  }
  function modesMenu() {
    const items = modes
      .slice(2)
      .map(
        (m, i) =>
          `<button data-act="mode:${i + 2}" class="row"><span class="num">${pad(i + 1)}</span><span><strong>${m}</strong><p>${rules[i + 2]}</p></span></button>`,
      )
      .join('');
    modal(
      'modes',
      'Sonderbetrieb',
      'Weitere Spielmodi',
      '<div class="grid">' + items + '</div>',
      btn('home', 'Zurück'),
    );
  }
  function setup(id) {
    mode = id;
    const d = id === 7 ? CT.daily() : null;
    const choices = arenas
      .map(
        (a) =>
          `<button class="row ${arena === a.id ? 'done' : ''}" data-act="arena:${a.id}"><span class="swatch" style="background-image:url(boeden.webp);background-size:400% 200%;background-position:${((a.id % 4) * 100) / 3}% ${a.id >= 4 ? 100 : 0}%;width:54px;height:54px;flex:none;border:1px solid ${a.color}"></span><span><strong>${a.name}</strong><p>${a.scene}</p></span></button>`,
      )
      .join('');
    const desc = d
      ? `<div class="brief"><small>${d.day}  /  UTC</small><h2>${arenas[d.arena].name}</h2><p class="speech">${weapons[d.gun].name} · ${CT.enemyById.get(d.focus).name} · ${CT.dailyRules[d.rule]}</p></div>`
      : `<div class="grid">${choices}</div>`;
    modal(
      'setup',
      'Rekord   /   ' + fmt((d ? profile.s.daily[d.day] : profile.s.records[id]) || 0),
      modes[id],
      `<div class="lead"><p class="text">${rules[id]}</p>${d ? '' : difficulty()}</div>${desc}`,
      btn(id === 1 ? 'home' : 'modes', 'Zurück') +
        btn('launch', d ? 'Tageslauf starten' : arenas[arena].name + '  »', true),
    );
  }
  function start(conf) {
    if (g) profile.record(g);
    config = conf;
    acc = gameT = celebration = 0;
    g = new CT.Game({
      ...conf,
      recentGuns: Object.values(profile.s.recentGuns).filter((id) => Number.isInteger(id) && weapons[id]),
      emit: (...args) => {
        audio.event(...args);
        view.emit(...args);
      },
    });
    view.begin(g);
    switchTo('play');
    $('title').inert = true;
    if (g.boss) audio.event('boss', g.boss);
    if (input.mobile && document.fullscreenEnabled && !document.fullscreenElement)
      document.documentElement.requestFullscreen().catch(() => {});
  }
  function pause() {
    if (app.screen !== 'play' || g.state !== 'play') return;
    modal(
      'pause',
      modes[g.mode] + '   /   ' + clock(g.time),
      'Pause',
      `<div class="brief"><h2>${g.practice?.name || (g.m ? CT.objective(g.m, g.progress) : arenas[g.arena].name)}</h2><p class="text">${g.practice?.desc || g.gun.name + ' · ' + g.gun.desc}</p><p class="text">${fmt(g.score)} Punkte  ·  ${g.kills} Abschüsse  ·  Stufe ${g.level}</p></div><p class="text">${perks
        .filter((o) => g.k[o.key])
        .map((o) => o.name + ' ' + g.k[o.key])
        .join(
          ' · ',
        )}</p><div class="lead sub">${btn('settings', 'Optionen & Steuerung') + btn('full', 'Vollbild')}</div>`,
      (g.practice ? btn('archiveBack', 'Zum Archiv') : btn('home', 'Beenden')) +
        btn('restart', 'Neustart') +
        btn('resume', 'Weiter  »', true),
      'narrow',
    );
  }
  function offer() {
    const list = g.choices
      .map((o, i) => {
        if (o.key === 'masterShield')
          return `<button data-act="pick:${i}" class="card">${art('perk', perks.find(t=>t.key==='shield').id)}<span class="num">${i+1}</span><strong>Meisterbonus</strong><p>+30 Schild bis maximal 180.</p><small>Einmaliger Schutz</small></button>`;
        const pair = perks.find((t) => t.key === o.pair);
        return `<button data-act="pick:${i}" class="card">${art('perk', o.id)}<span class="num">${i + 1}</span><strong>${o.name}</strong><p>${o.desc}</p><small>Stufe ${g.k[o.key]} / ${o.max}${g.k[o.pair] ? ' · Kombi mit ' + pair.name : ''}</small></button>`;
      })
      .join('');
    modal(
      'perk',
      'Stufe ' + g.level + '   /   Kampf angehalten',
      'Wähle einen Perk',
      '<div class="choices">' + list + '</div>',
      '',
      'wide',
    );
  }
  function choose(i) {
    if (g?.choices[i]) {
      g.select(i);
      switchTo('play');
      acc = 0;
    }
  }
  function finish() {
    const old = profile.s.records[g.mode] || 0,
      fresh = profile.record(g),
      win = g.state === 'won',
      m = g.m,
      last = m?.id === 47;
    let body = `<div class="lead"><h2>${fmt(g.score)} Punkte</h2><small>${g.score > old ? 'Neuer Rekord' : 'Rekord  ' + fmt(old)}</small></div>`;
    if (win && m?.type === 'boss')
      body =
        '<div class="scene"><div style="background-position:' +
        (m.arena % 2) * 100 +
        '% ' +
        (Math.floor(m.arena / 2) * 100) / 3 +
        '%"></div></div>' +
        body;
    if (win && m)
      body += `<div class="brief"><small>${m.name} · Speicherpunkt erreicht</small><p class="speech">${m.type === 'boss' ? CT.endings[m.arena] : 'Einsatz ' + pad(m.id + 2) + ' freigeschaltet.'}</p></div>`;
    body +=
      pair('Überlebt', clock(g.time)) +
      pair('Abschüsse / beste Serie', fmt(g.kills) + ' / ' + g.peak) +
      pair('Trefferquote', Math.round((g.hits / Math.max(1, g.shots)) * 100) + ' %') +
      pair('Sachschaden', 'CHF ' + fmt(g.damage));
    if (fresh.length) body += '<p class="sub">Erfolge · ' + fresh.map((o) => o[0]).join(' / ') + '</p>';
    modal(
      'result',
      g.reason,
      last && win ? 'Feierabend' : win ? 'Schicht geschafft' : 'Schicht beendet',
      body,
      btn('home', 'Hauptmenü') +
        btn('restart', 'Noch einmal', !win || !m || last) +
        (win && m && !last ? btn('next', 'Nächster Einsatz  »', true) : ''),
      'narrow',
    );
    status();
  }
  function settings() {
    const range = (key, title, min = 0, max = 100) =>
      `<label class="pair">${title}<input aria-label="${title}" type="range" min="${min}" max="${max}" value="${s[key]}" data-setting="${key}"></label>`;
    const check = (key, title) =>
      `<label class="pair">${title}<input type="checkbox" data-setting="${key}" ${s[key] ? 'checked' : ''}></label>`;
    modal(
      'settings',
      'Systemsteuerung',
      'Einstellungen',
      `<div class="grid"><div><h2>Audio & Bild</h2><label class="pair">Bildqualität<select data-setting="quality"><option value="auto">Automatisch</option><option value="ultra" ${s.quality === 'ultra' ? 'selected' : ''}>Ultra</option></select></label>${range('music', 'Musik') + range('fx', 'Effekte') + range('voice', 'Funkton & Ted') + check('shake', 'Kamerawackeln') + check('flash', 'Lichtblitze') + check('numbers', 'Schadenszahlen') + check('reduced', 'Effekte reduzieren')}</div><div><h2>Touch</h2>${check('assist', 'Zielhilfe') + range('size', 'Grösse', 78, 132) + range('inset', 'Seitenabstand', 3, 18) + range('height', 'Höhe', 15, 38)}<p class="text">Links bewegen, rechts ziehen zum Zielen und Feuern. Impuls stösst Gegner und Geschosse weg.</p></div></div><h2 class="sub">Steuerung</h2><p class="text">WASD / Pfeile · Laufen &nbsp; Maus · Zielen &nbsp; Links · Feuern &nbsp; Rechts · Impuls &nbsp; R · Nachladen &nbsp; E · Waffe nehmen &nbsp; Leertaste · Sprung &nbsp; Tab · Bilanz &nbsp; Esc · Pause &nbsp; 1–5 · Perk</p><p class="text">Gamepad · Sticks für Bewegung und Zielrichtung. RT oder RB feuert, LB weicht aus, LT löst den Impuls aus. X lädt, Y nimmt Waffen. Steuerkreuz und A wählen, Start pausiert.</p>`,
      btn('full', 'Vollbild') + btn('back', 'Zurück', true),
    );
  }
  const archiveState = {};
  function archive(name, keep = false) {
    const st = profile.s;
    const label = { guns: 'Waffenarsenal', perks: 'Perk-Lexikon', enemies: 'Gegnerarchiv', awards: 'Erfolge' }[
      name
    ];
    const data = { guns: weapons, perks, enemies: [...CT.enemies, ...bosses], awards }[name];
    const kind = { guns: 'weapon', perks: 'perk', enemies: 'enemy' }[name];
    const isAward = name === 'awards';
    const known = (o) =>
      ({
        guns: st.found[o.id],
        perks: st.perks[o.key],
        enemies: st.defeated[o.id],
        awards: st.unlocks[data.indexOf(o)],
      })[name];
    const group = (o) => {
      if (name === 'enemies')
        return o.ai === 'boss' ? 'Bosse' : o.home === 8 ? 'Gäste' : arenas[o.home]?.name || 'Stammbesetzung';
      if (name === 'guns') return o.id < 38 ? 'Klassiker' : o.id < 50 ? 'Werkstatt' : o.desc.split(' · ')[0];
      if (name === 'perks') return o.id < 52 ? 'Klassiker' : !o.trigger ? 'Spezialisten' : o.desc.split(' · ')[0];
      return 'Erfolge';
    };
    const listGroups = [...new Set(data.map(group))];
    if (!keep) archiveState[name] = { page: 0, term: '', group: '', state: '' };
    const state = archiveState[name],
      pageSize = 18;
    const total = data.filter(known).length;
    const tools = `<div class="catalog-tools"><input id="lookup" type="search" aria-label="Name oder Eigenschaft suchen" placeholder="Name oder Eigenschaft …">
      ${isAward ? '' : '<select id="family" aria-label="Kategorie"><option value="">Alle Gruppen</option>' + listGroups.map((g) => '<option>' + g + '</option>').join('') + '</select>'}
      <select id="discovery" aria-label="Fortschritt"><option value="">Alle Einträge</option><option value="known">Entdeckt</option><option value="missing">Noch offen</option></select></div>`;
    modal(
      name,
      'Archiv   /   ' + total + ' von ' + data.length + ' entdeckt',
      label,
      tools + '<div class="grid catalog" id="catalog"></div>',
      btn('home', 'Zurück') +
        (isAward ? '' : '<small class="try-note">▶ Eintrag im Training testen</small>') +
        `<div class="pages"><button id="older" aria-label="Vorige Seite">‹</button><small aria-live="polite" id="pages"></small><button id="newer" aria-label="Nächste Seite">›</button></div>`,
      'wide',
    );
    const content = $('catalog'),
      search = $('lookup'),
      family = $('family'),
      discovery = $('discovery');
    search.value = state.term;
    if (family) family.value = state.group;
    discovery.value = state.state;
    function drawPage(page) {
      const term = search.value.trim().toLocaleLowerCase('de');
      state.term = search.value;
      state.group = family?.value || '';
      state.state = discovery.value;
      const entries = data.filter(
        (o) =>
          (!state.group || group(o) === state.group) &&
          (!state.state || !!known(o) === (state.state === 'known')) &&
          (!term ||
            ((o.name || o[0]) + ' ' + (o.desc || o[1]) + ' ' + group(o)).toLocaleLowerCase('de').includes(term)),
      );
      const pages = Math.max(1, Math.ceil(entries.length / pageSize));
      state.page = Math.min(Math.max(0, page), pages - 1);
      const offset = state.page * pageSize;
      content.innerHTML =
        entries
          .slice(offset, offset + pageSize)
          .map((o) => {
            const done = known(o),
              i = o.id ?? data.indexOf(o);
            const pic = isAward ? `<span class="num">${done ? '✓' : pad(i + 1)}</span>` : art(kind, i);
            const detail =
              name === 'guns'
                ? o.dmg +
                  (o.n > 1 ? ' × ' + o.n : '') +
                  ' DMG  ·  ' +
                  o.rate +
                  '/s  ·  ' +
                  o.mag +
                  ' Schuss  ·  ' +
                  o.load +
                  ' s Laden'
                : name === 'perks'
                  ? 'Max. Stufe ' + o.max
                  : name === 'enemies'
                    ? o.hp + ' LP · ' + group(o)
                    : done
                      ? 'Freigeschaltet'
                      : 'Gesperrt';
            const card = `${pic}<span><strong>${o.name || o[0]}</strong><p>${o.desc || o[1]}</p><small>${detail}</small></span>`;
            return isAward || o.ai === 'boss'
              ? `<div class="row ${done ? 'done' : ''}">${card}</div>`
              : `<button class="row sample ${done ? 'done' : ''}" data-act="try:${i}" title="Im Training ausprobieren">${card}<b aria-hidden="true">▶</b></button>`;
          })
          .join('') || '<p class="text">Kein Treffer. Versuche einen anderen Begriff oder eine andere Gruppe.</p>';
      $('older').disabled = state.page === 0;
      $('newer').disabled = state.page + 1 >= pages;
      $('pages').textContent = entries.length + ' Treffer · ' + (state.page + 1) + ' / ' + pages;
      content.parentElement.scrollTop = 0;
      drawArt();
    }
    search.oninput = discovery.onchange = () => drawPage(0);
    if (family) family.onchange = () => drawPage(0);
    $('older').onclick = () => drawPage(state.page - 1);
    $('newer').onclick = () => drawPage(state.page + 1);
    drawPage(state.page);
    if (keep) content.querySelector('[data-act="try:' + state.last + '"]')?.focus();
  }
  function tryItem(id) {
    const section = app.screen;
    archiveState[section].last = id;
    const item = section === 'guns' ? weapons[id] : section === 'perks' ? perks[id] : CT.enemyById.get(id);
    start({
      mode: 1,
      arena: item.home < 8 ? item.home : 0,
      practice: { id, section, name: item.name, desc: item.desc },
    });
  }
  function leavePractice() {
    const { section } = g.practice;
    g = null;
    view.g = null;
    archive(section, true);
  }
  function stats() {
    const t = profile.s,
      gun = Object.keys(t.guns).sort((a, b) => t.guns[b] - t.guns[a])[0],
      num = (o) => Object.keys(o).length;
    const fields = [
      ['Abschüsse', fmt(t.kills)],
      ['Spielzeit', clock(t.seconds)],
      ['Längster Lauf', clock(t.best)],
      ['Höchste Stufe', t.level],
      ['Punkterekord', fmt(t.score)],
      ['Lieblingswaffe', weapons[gun]?.name || '–'],
      ['Gefundene Waffen', num(t.found) + ' / ' + weapons.length],
      ['Verschiedene Perks', num(t.perks) + ' / ' + perks.length],
      ['Bosse', t.bosses],
      ['Einsätze', num(t.missions) + ' / 48'],
      ['Sachschaden', 'CHF ' + fmt(t.damage)],
      ['Dosen', t.cans],
    ];
    modal(
      'stats',
      'Personalakte   /   Ted',
      'Statistiken',
      '<div class="grid">' +
        fields.map((o) => pair(...o)).join('') +
        '</div><h2 class="sub">Rekorde</h2><div class="grid">' +
        modes.map((m, i) => pair(m, fmt(t.records[i] || 0))).join('') +
        '</div>',
      btn('home', 'Zurück'),
    );
  }
  function back() {
    switch (app.screen) {
      case 'home':
      case 'perk':
        return;
      case 'play':
        return pause();
      case 'pause':
        return switchTo('play');
      case 'settings':
        if (g) {
          app.screen = 'play';
          return pause();
        }
        break;
      case 'brief':
        return campaign(chapter);
      case 'setup':
        if (mode !== 1) return modesMenu();
    }
    home();
  }
  function action(code) {
    const [act, value] = code.split(':'),
      id = Number(value);
    if (act === 'sound') {
      audio.muted = !audio.muted;
      audio.mix();
      document.querySelector('[data-act="sound"]').innerHTML = icon(audio.muted ? 'mute' : 'sound');
      return;
    }
    if (act === 'full') {
      try {
        (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        ).catch(() => alertUser('Vollbild ist hier nicht verfügbar.'));
      } catch {
        alertUser('Vollbild ist hier nicht verfügbar.');
      }
      return;
    }
    audio.event('click');
    switch (act) {
      case 'back':
        return back();
      case 'campaign':
        return campaign(value === undefined ? undefined : id);
      case 'brief':
        return brief(id);
      case 'next': {
        const n = g.m.id + 1;
        g = null;
        view.g = null;
        return brief(n);
      }
      case 'home':
        return home();
      case 'modes':
        return modesMenu();
      case 'survival':
        return setup(1);
      case 'mode':
        return setup(id);
      case 'arena':
        arena = id;
        return setup(mode);
      case 'start':
        return start({ mode: 0, mission: id, difficulty: s.difficulty });
      case 'launch':
        return start({ mode, arena, difficulty: s.difficulty });
      case 'settings':
        return settings();
      case 'stats':
        return stats();
      case 'pause':
        return pause();
      case 'resume':
        return switchTo('play');
      case 'restart':
        return start(config);
      case 'try':
        return tryItem(id);
      case 'archiveBack':
        return leavePractice();
      case 'pick':
        return choose(id);
      default:
        return archive(act);
    }
  }
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    audio.start();
    action(el.dataset.act);
  });
  document.addEventListener('input', (e) => {
    const el = e.target,
      k = el.dataset.setting;
    if (!k) return;
    s[k] = k === 'quality' ? el.value : el.type === 'checkbox' ? el.checked : +el.value;
    profile.save();
    audio.mix();
    input.layout();
    document.body.classList.toggle('reduced', s.reduced);
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'chapter') campaign(+e.target.value);
  });
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted && g && !g.saved) profile.record(g);
  });
  const emb = $('embers').getContext('2d');
  function resize() {
    view.resize();
    emb.canvas.width = innerWidth;
    emb.canvas.height = innerHeight;
  }
  function background(t) {
    const w = innerWidth,
      h = innerHeight;
    emb.clearRect(0, 0, w, h);
    if (s.reduced) return;
    for (let j = 0; j < 6; j++) {
      emb.globalAlpha = 0.09;
      CT.light(
        emb,
        w * (0.29 + sin(t * 0.19 + j) * 0.19),
        h * (0.83 + cos(t * 0.29 + j) * 0.19),
        w * 0.18,
        '#a5948c',
      );
    }
    for (let j = 0; j < 68; j++) {
      const a = (j * 0.39 + t * (0.08 + 0.025 * (j % 5))) % 1;
      const x = w * ((j * 0.617 + 0.08 * a + 0.018 * sin(j + t)) % 1),
        y = h * (1 - 0.85 * a);
      emb.globalAlpha = Math.sin(a * Math.PI) * 0.87;
      CT.line(emb, x, y, x + 2, y - 3 - (j % 4), j % 3 ? '#f55221' : '#ffc56a', (j % 2) + 1);
    }
    const f = t % 12;
    if (f < 2.8) {
      emb.globalAlpha = 0.74;
      CT.sprite(emb, 0, w * (0.69 - f * 0.25), h * 0.878 + sin(t * 27) * 2, 39, Math.PI / 2);
    }
    emb.globalAlpha = 1;
  }
  function frame(now) {
    const t = now / 1000,
      dt = Math.min(0.1, t - prev || 0.016);
    prev = t;
    input.poll();
    audio.tick(g);
    if (!g) {
      if (!document.hidden) background(t);
    } else {
      if (app.screen === 'play') {
        acc += dt;
        gameT += dt;
        while (acc >= 1 / 60 && g.state === 'play') {
          g.step(1 / 60, input.read());
          acc -= 1 / 60;
        }
        if (g.state === 'perk') offer();
        else if (g.state === 'lost' || (g.state === 'won' && (celebration += dt) > 0.75)) finish();
        if (input.mobile) {
          const btns = $('actions').children;
          btns[0].hidden = !g.nearDrop;
          btns[1].textContent = g.p.reload ? '…' : 'Laden';
          btns[2].textContent = g.p.dodge ? g.p.dodge.toFixed(1) : 'Sprung';
          btns[3].textContent = g.p.special ? g.p.special.toFixed(1) : 'Impuls';
        }
      }
      if (g.state === 'won' && app.screen === 'result') gameT += dt;
      view.draw(g, gameT, app.screen === 'play' || g.state === 'won' ? dt : 0, input, input.mobile);
    }
    requestAnimationFrame(frame);
  }
  for (const i of document.querySelectorAll('[data-icon]')) i.innerHTML = icon(i.dataset.icon);
  for (const i of document.querySelectorAll('.tools button')) i.innerHTML = icon(i.dataset.act);
  imgs.sheet.addEventListener('load', drawArt);
  imgs.arsenal.addEventListener('load', drawArt);
  window.addEventListener('resize', resize);
  resize();
  status();
  requestAnimationFrame(frame);
  if (new URLSearchParams(location.search).has('test'))
    window.crimson = {
      app,
      profile,
      input,
      view,
      start,
      get game() {
        return g;
      },
    };
})();

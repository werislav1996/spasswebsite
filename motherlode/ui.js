const UI = (() => {
  const { stations, ores, items, tech, tasks, metrics, upgrades, regions, sites } = Mining;
  const $ = (s) => document.querySelector(s),
    panel = $('#panel'),
    body = $('#body');
  const names = ['General Ted', 'Martin', 'Diana', 'Lara'];
  const icons = {
    play: 'M6 4L20 12 6 20Z',
    resume: 'M5 4l12 8-12 8zM20 4v16',
    save: 'M4 3h13l4 4v14H3V3zM7 3v6h9V3M7 21v-8h10v8',
    book: 'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
    gem: 'M2 9l5-6h10l5 6-10 12zM2 9h20M9 3L7 9l5 12 5-12-2-6',
    stats: 'M3 21V11h4v10zm7 0V4h4v17zm7 0V8h4v13z',
    options: 'M5 3v9m0 4v5M12 3v3m0 4v11M19 3v11m0 4v3M2 12h6v4H2zM9 6h6v4H9zM16 14h6v4h-6z',
    back: 'M20 12H4m7-7-7 7 7 7',
    audio: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
    full: 'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
    pause: 'M8 5v14m8-14v14',
    left: 'M19 6L8 12l11 6zM5 5v14',
    right: 'M5 6l11 6-11 6zM19 5v14',
    down: 'M4 4h16L12 21zM6 8h12M8 12h8M10 16h4',
    up: 'M8 15V8l4-6 4 6v7zM9 15l-5 3 4-9m7 6 5 3-4-9m-5 9 1 4 1-4',
    item0: 'M4 20V4h10v16M2 20h14M7 7h4v3H7zM14 12h3v5q3 3 3-1V8l-3-4',
    item1: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    item2: 'M9 5h6v4q11 10-3 13Q-2 19 9 9zM13 5q1-5 6-2',
    item3: 'M4 3h16v6H4zM4 12h16M4 15h16M7 18l5 4 5-4',
    item4: 'M5 12l7-8 7 8M5 19l7-8 7 8',
    item5: 'M12 2v20M3 7l18 10M3 17 21 7M8 4l4 3 4-3M8 20l4-3 4 3',
    item6: 'M12 12l7-7M21 11a9 9 0 1 1-9-8m4 9a4 4 0 1 1-4-4',
    item7: 'M12 2l9 4-2 10-7 6-7-6L3 6z',
    item8: 'M14 2L4 14h7l-1 8 10-12h-7z',
  };
  const ico = (id) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
  const safe = (t) => String(t).replace(/[&<>"']/g, (a) => `&#${a.charCodeAt(0)};`);
  const money = (n) => Math.round(n).toLocaleString('de-CH') + ' CHF';
  const btn = (a, t, cls = '', disabled = false, extra = '') =>
    `<button data-action="${a}" class="${cls}" ${disabled ? 'disabled' : ''} ${extra}>${t}</button>`;
  const picture = (i) => `<div class="portrait p${i}" role="img" aria-label="${names[i]}"></div>`;
  const speech = (i, t) =>
    `<div class="speaker">${picture(i)}<div><b class="warn">${names[i]}</b><br>${safe(t)}</div></div>`;
  const oreIcon = (i) => `<canvas class="ore" width="64" height="64" data-ore="${i}"></canvas>`;
  const actions = (...list) => `<div class="actions">${list.join('')}</div>`;
  const stats = (rows) =>
    rows.map(([k, v]) => `<div class="stats"><span>${k}</span><span>${v}</span></div>`).join('');
  const row = (txt, small, button = '', icon = '') =>
    `<div class="row">${icon}<div><b>${txt}</b><small>${small}</small></div>${button}</div>`;
  let page = '',
    component = 0,
    parent = '',
    from = 0,
    to = 0,
    anim = 0,
    slots = [],
    app,
    noticeTimer;
  const game = () => app.game;
  function home() {
    const entries = [
      ['new', 'Neue Expedition', 'play'],
      ['resume', 'Fortsetzen', 'resume'],
      ['slots', 'Spielstände', 'save'],
      ['manual', 'Fahrzeughandbuch', 'book'],
      ['ores', 'Rohstofflexikon', 'gem'],
      ['stats', 'Statistiken', 'stats'],
      ['options', 'Optionen', 'options'],
    ];
    $('#menu').innerHTML =
      entries
        .map(([a, t, i]) =>
          btn(a, ico(i) + t, 'key' + (a === 'new' ? ' primary' : ''), a === 'resume' && !latest()),
        )
        .join('') + `<a href="../index.html" class="key">${ico('back')}Zurück</a>`;
    tools();
  }
  function tools() {
    $('#tools').innerHTML =
      btn('mute', ico(app.settings.vol ? 'audio' : 'mute'), '', false, 'aria-label="Ton umschalten"') +
      btn('full', ico('full'), '', false, 'aria-label="Vollbild"');
  }
  function setup(controller) {
    app = controller;
    $('#pause').innerHTML = ico('pause');
    $('#belt').innerHTML = items
      .map(([name, , desc], i) =>
        btn(
          'use:' + i,
          `<small>${i + 1}</small>${ico('item' + i)}<b></b>`,
          '',
          false,
          `title="${name} · ${desc}" aria-label="${name}"`,
        ),
      )
      .join('');
    $('#touch').innerHTML = ['left', 'right', 'special', 'down', 'up']
      .map((a, i) =>
        btn(
          a,
          ico(a === 'special' ? 'item6' : a),
          '',
          false,
          `aria-label="${['Links', 'Rechts', 'Impuls', 'Bohren', 'Fliegen'][i]}" ${a !== 'special' ? `data-drive="${a}"` : ''}`,
        ),
      )
      .join('');
    home();
  }
  const latest = () => slots.filter(Boolean).sort((a, b) => b.date - a.date)[0];
  function updateSlots(rows) {
    slots = rows;
    home();
  }
  function note(message) {
    clearTimeout(noticeTimer);
    if (panel.open) {
      $('#panel-note')?.remove();
      const div = document.createElement('div');
      div.id = 'panel-note';
      div.textContent = message;
      body.append(div);
      noticeTimer = setTimeout(() => div.remove(), 3400);
    } else {
      const out = $('#notice');
      out.textContent = message;
      out.hidden = false;
      noticeTimer = setTimeout(() => (out.hidden = true), 3400);
    }
  }
  function show(id, title, html, footer = '', back = 'Zurück') {
    const prev = page === id ? body.scrollTop : 0;
    page = id;
    $('#caption').textContent = title;
    body.innerHTML = html;
    $('#foot').innerHTML = footer + btn('close', back);
    if (!panel.open) {
      app.stopInput();
      panel.showModal();
    }
    body.querySelectorAll('[data-ore]').forEach((el) => Art.icon(el, +el.dataset.ore));
    body.scrollTop = prev;
  }
  function close() {
    if (!panel.open) return;
    if (page === 'rescue') game().s.report = null;
    if (parent) {
      const next = parent;
      parent = '';
      open(next);
      return;
    }
    if (game()) app.persist();
    panel.close();
    page = '';
    app.stopInput();
  }
  function dismiss() {
    parent = '';
    panel.close();
    page = '';
  }
  function listSlots(create = false) {
    const lines = [1, 2, 3]
      .map((i) => {
        const slot = slots[i - 1],
          date = slot ? new Date(slot.date).toLocaleString('de-CH') : '';
        return row(
          `Platz ${i} · ${slot ? slot.depth + ' m' : 'Frei'}`,
          slot ? `${date} · ${money(slot.money)} · Seed ${slot.seed}` : 'Neue Mine',
          actions(
            create
              ? btn('newslot:' + i, slot ? 'Ersetzen' : 'Starten', 'primary')
              : slot
                ? btn('load:' + i, 'Laden', 'primary')
                : btn('newslot:' + i, 'Neu'),
            !create && slot ? btn('export:' + i, 'Export') : '',
            !create ? btn('import:' + i, 'Import') : '',
            !create && game() ? btn('copy:' + i, 'Hier speichern') : '',
          ),
        );
      })
      .join('');
    show(
      create ? 'new' : 'slots',
      create ? 'Neue Expedition' : 'Spielstände',
      lines +
        '<p>Automatische Sicherung alle 12 Sekunden, bei Pause und beim Verlassen. Exportiert wird eine JSON-Datei.</p>',
    );
  }
  function confirmSlot(i, action, label) {
    show(
      'confirm',
      `Platz ${i} ersetzen?`,
      `<p>Die bisherige Expedition auf Platz ${i} wird überschrieben. Du kannst sie vorher exportieren.</p>` +
        actions(btn('export:' + i, 'Export'), btn(action + ':' + i, label, 'primary')),
    );
  }
  function manual() {
    show(
      'manual',
      'Fahrzeughandbuch',
      speech(
        2,
        'Die Werkstatt steht links von der Tankstelle. Bring die Maschine zuerst zurück, dann darfst du über mein Werkzeug lachen.',
      ) +
        `<h2>Die erste Schicht</h2><p>Starte an Martins Tankstelle. Halte S, bis du die erste Kupferader erreicht hast. Steige mit W durch den freien Schacht auf. Auf der Fahrbahn tragen dich Gitter über offene Schächte. S öffnet das Gitter.</p>` +
        stats([
          ['A / D oder Pfeiltasten', 'Fahren und seitlich bohren'],
          ['S / unten', 'Unterbodenbohrer'],
          ['W / oben', 'Fliegen und Fall bremsen'],
          ['E oder Stationsschild', 'Interagieren'],
          ['Leertaste', 'Ortung und Kurzzeitschild · 50 Energie'],
          ['1 bis 9', 'Vorrat einsetzen'],
          ['Esc', 'Pause und Auftragbuch'],
        ]) +
        `<p>Auf dem Touchscreen links fahren, rechts bohren und fliegen. Der runde Radarschalter löst den Impuls aus. Tippe für die Interaktion auf die eingeblendete Aktion.</p>
      <h2>Die Basis von West nach Ost</h2>` +
        stations
          .map(([x, name], i) =>
            row(
              name,
              `${x - 64} m ab Tankstelle · ${['Fracht gegen CHF tauschen', 'Reparaturen und Fahrzeugumbau', 'Treibstoff für 2 CHF/l', 'Proben analysieren und Technik erforschen', 'Vorräte kaufen', 'Aufträge und Koordinaten prüfen', 'Freigeschaltete Tiefen anfahren'][i]}`,
            ),
          )
          .join('') +
        `<h2>Unter Tage</h2><p>Aufwärts kannst du nur durch offene Stollen. Erz, das nicht mehr in die Maschine passt, bleibt liegen. Fliege bei etwa halbem Tank zurück. Ab 105 °C leidet die Hülle. Halte zum Kühlen an. Der Impuls markiert Gefahren. Ein leerer Tank ruft die Bergung.</p>
      <p>Jedes Relais ab 50 m merkt sich deine Position. Die Bergungsstation bringt dich für 55 CHF dorthin. Der Notfalltransporter bringt dich mit Fracht zurück. Bei einer Bergung bleiben 60 % je Erzart, abgerundet. Sie kostet höchstens 12 % deines Guthabens.</p>
      <p>Untersuche Funde mit E. Sieben goldene Teile entschärfen die Schachtpressen. Im Tresor musst du die drei Antriebe einzeln freilegen und einschalten.</p>` +
        items.map(([n, , desc], i) => row(`${i + 1} · ${n}`, desc, '', ico('item' + i))).join(''),
    );
  }
  function report(g) {
    const s = g.s,
      p = g.progress;
    return stats([
      ['Welt-Seed', s.seed],
      ['Schichtzeit', Math.floor(s.clock / 60) + ' min'],
      ['Tiefster Punkt', p.max + ' m'],
      ['Abgebaute Blöcke', p.blocks],
      ['Verkaufte Stücke', p.sold],
      ['Umsatz', money(p.earned)],
      ['Rohstoffarten', p.types + ' / ' + ores.length],
      ['Umbauten', p.bought],
      ['Bergungen', p.rescues],
      ['Aufträge', s.done.filter(Boolean).length + ' / ' + tasks.length],
      ['Goldene Teile', p.parts + ' / 7'],
      ['Erkundete Gebiete', s.zones.map((z) => regions[z][1]).join(', ')],
    ]);
  }
  function objectives(g) {
    const s = g.s,
      p = g.progress;
    return (
      speech(0, s.won ? 'Ich brauche Nachschub.' : 'Martin, ich sehe noch keinen Fisch.') +
      `<h2>Expeditionskarte · X ${Math.floor(s.x)} · ${s.y > 0 ? Math.max(1, Math.floor(s.y)) : 0} m</h2>` +
      sites
        .map(([x, y, n], i) => row(n, `X ${x} · ${y} m`, s.visited[i] ? '<b class="good">Erfasst</b>' : ''))
        .join('') +
      `<h2>Tresor · X 64 · 1’798 m</h2><p>Aktivierte Antriebe ${s.locks} / 3. Bohre die Siegel in der Reihenfolge links, rechts, Mitte frei und aktiviere jedes mit E. Danach die Dose in der Mitte bergen.</p>` +
      tasks
        .map(
          ([name, k, n, cash], i) =>
            (i === 0 ? '<h2>Hauptaufträge</h2>' : i === 13 ? '<h2>Nebenaufträge</h2>' : '') +
            row(
              name,
              `${Math.min(n, Math.floor(p[k]))} / ${n} ${metrics[k]} · ${money(cash)}`,
              s.done[i] ? '<b class="good">Bezahlt</b>' : '',
            ),
        )
        .join('') +
      '<h2>Funkprotokoll</h2>' +
      s.log.map(([i, t]) => row(names[i], safe(t))).join('')
    );
  }
  function open(id) {
    const g = game();
    if (page === 'pause' && id !== 'pause') parent = 'pause';
    switch (id) {
      case 'pause':
        show(
          id,
          'Schicht angehalten',
          `<div class="scope">Platz ${app.slot} · ${regions[g.zone][1]} · X ${Math.floor(g.s.x)} · ${Math.max(0, Math.floor(g.s.y))} m</div>` +
            actions(
              btn('journal', 'Aufträge & Fundorte', 'primary'),
              btn('manual', 'Fahrzeughandbuch'),
              btn('ores', 'Rohstofflexikon'),
              btn('stats', 'Statistiken'),
              btn('options', 'Optionen'),
              btn('slots', 'Spielstände'),
            ) +
            actions(
              btn('exportCurrent', 'JSON-Export'),
              btn('home', 'Speichern & Hauptmenü'),
              btn('rescueAsk', 'Bergung anfordern'),
            ),
          btn('save', 'Speichern'),
          'Weiterspielen',
        );
        break;
      case 'journal':
        show(id, 'Einsatzzentrale', objectives(g));
        break;
      case 'rescueAsk':
        show(
          id,
          'Bergung anfordern?',
          `<p>Ein Teil der Fracht geht verloren. Kosten bis zu ${money(Math.floor(g.s.money * 0.12))}. Tunnel und Fahrzeugausbau bleiben erhalten.</p>`,
          btn('rescueNow', 'Abschleppen', 'primary'),
        );
        break;
      case 'slots':
        listSlots();
        break;
      case 'manual':
        manual();
        break;
      case 'ores':
        show(
          id,
          'Rohstofflexikon',
          ores
            .map((o, i) =>
              row(
                `${o.name} · ${money(o.price)} · ${o.kg} kg`,
                `${o.from}–${o.to > 1e7 ? '∞' : o.to} m · Härte ${o.hard} · ${o.rate <= 2 ? 'sehr selten' : o.rate <= 4 ? 'selten' : 'häufig'}<br>${o.note}`,
                g?.s.found[i] ? `<b class="good">× ${g.s.found[i]}</b>` : '',
                oreIcon(i),
              ),
            )
            .join(''),
        );
        break;
      case 'stats': {
        const recent = latest();
        const src = g || (recent && new Mining.Game(0, Saves.decode(recent.raw)));
        show(id, 'Statistiken', src ? report(src) : '<p>Noch keine Expedition gestartet.</p>');
        break;
      }
      case 'options':
        show(
          id,
          'Optionen',
          [
            ['vol', 'Gesamtlautstärke'],
            ['music', 'Musik'],
          ]
            .map(
              ([id, t]) =>
                `<label class="row">${t}<input type="range" min="0" max="100" value="${app.settings[id] * 100}" data-setting="${id}"></label>`,
            )
            .join('') +
            `<label class="row">Funksprüche anzeigen<input type="checkbox" data-setting="radio" ${app.settings.radio ? 'checked' : ''}></label>
        <label class="row">Kameraerschütterung<input type="checkbox" data-setting="shake" ${app.settings.shake ? 'checked' : ''}></label>` +
            actions(btn('full', 'Vollbild')),
        );
        break;
      case 'rescue': {
        const r = g.s.report;
        show(
          id,
          'Bergungsbericht',
          speech(0, r.comment) +
            stats([
              ['Ursache', safe(r.cause)],
              ['Erreichte Tiefe', Math.floor(r.depth) + ' m'],
              ['Verlorene Fracht', money(r.lost)],
              ['Reparaturkosten', money(r.cost)],
            ]) +
            speech(2, 'Wie hast du den Bohrer schon wieder kaputtgemacht?') +
            speech(3, 'Die Reparaturkosten übersteigen langsam den Wert deiner Existenz.'),
          '',
          'Zur Basis',
        );
        break;
      }
      case 'won':
        show(
          id,
          'Mission erfüllt',
          `<img id="ending" src="ending.webp" alt="Ted öffnet die Urthunfischdose."><div class="punchline">„Ist das in Öl?“<span>„Ich wollte es im eigenen Saft.“</span></div><p>Der Tresorboden ist entriegelt. Unterhalb von 1’800 m warten Abyssit, Sternenkaviar und die endlose Tiefsee. Die Bergungsstation kennt den Weg zurück.</p>`,
          '',
          'Weiterspielen',
        );
        break;
    }
  }

  function station(i) {
    const g = game(),
      s = g.s;
    const title = stations[i][1],
      balance = `<strong>${money(s.money)}</strong>`;
    let html = '',
      footer = balance;
    switch (i) {
      case 0:
        html =
          `<div class="register"><div class="keys"></div><div class="scope" id="register">KASSE · ${money(s.money)}</div></div>` +
          speech(
            0,
            g.weight ? 'Frisch aus dem Berg. Ich nehme alles.' : 'Dein Frachtraum ist leer. Der Berg ist voll.',
          ) +
          s.cargo
            .map((n, j) =>
              n
                ? row(
                    `${n} × ${ores[j].name}`,
                    `${money(g.price(j))} pro Stück · ${ores[j].kg} kg · Gesamt ${money(g.price(j) * n)}`,
                    btn('sell:' + j, '1 verkaufen'),
                    oreIcon(j),
                  )
                : '',
            )
            .join('') +
          stats([
            ['Gewicht', `${g.weight} / ${g.val(3)} kg`],
            ['Ladungswert', money(g.worth)],
          ]);
        footer += btn('sell:-1', 'Alles verkaufen', 'primary', !g.weight);
        break;
      case 1: {
        const [name, unit, levels, desc] = upgrades[component],
          lv = s.levels[component],
          price = g.cost(component);
        html =
          speech(2, 'Wähle ein Bauteil. Auf dem Prüfstand siehst du den nächsten Umbau.') +
          `<div class="split"><div class="choices">${upgrades.map(([n], j) => btn('part:' + j, `${n} · ${s.levels[j] + 1}`, j === component ? 'selected' : '')).join('')}</div>
          <div><canvas id="machine" width="460" height="290" aria-label="Bauteil auswählen"></canvas><h2>${name} · Stufe ${lv + 1}</h2>
          <p>${desc}</p><div class="scope">${levels[lv]} ${unit} ${isFinite(price) ? `→ ${levels[lv + 1]} ${unit}` : '· MAX'}</div>
          ${actions(btn('upgrade:' + component, isFinite(price) ? 'Einbauen · ' + money(price) : 'Voll ausgebaut', 'primary', s.money < price))}</div></div>`;
        footer += btn(
          'repair',
          `Reparieren · ${money(Math.min(s.money, Math.ceil(g.val(4) - s.hp)))}`,
          '',
          s.hp >= g.val(4) || !s.money,
        );
        break;
      }
      case 2: {
        const diff = g.val(2) - s.fuel;
        html =
          `<div class="split"><canvas id="pump" width="300" height="218"></canvas><div><h2>Alpendiesel · 2 CHF/l</h2>` +
          stats([
            ['Tank', `${s.fuel.toFixed(2)} / ${g.val(2)} l`],
            ['Notfallreserve', `${s.reserve} / ${g.val(9)} l`],
          ]) +
          actions(
            btn('fuel:10', 'Bis 10 l', '', diff < 0.001 || !s.money),
            btn(
              'fuel:0',
              `Volltanken · ${money(Math.ceil(diff * 2))}`,
              'primary',
              s.money < Math.ceil(diff * 2) || diff < 0.001,
            ),
          ) +
          '<small>Teilbeträge auf ganze Franken aufgerundet. Bei vollem Tank laden wir die Reserve gratis.</small></div></div>';
        break;
      }
      case 3: {
        const count = g.progress.analysed;
        html =
          speech(3, 'Jeder Erstfund hinterlässt eine Probe im Labor. Du kannst die Ladung vorher verkaufen.') +
          `<h2>Labor · ${count} Analysen</h2>` +
          (ores
            .map((o, j) =>
              s.found[j] && !s.scanned[j]
                ? row(o.name, 'Unbekannte Probe', btn('analyse:' + j, 'Analysieren', 'primary'), oreIcon(j))
                : '',
            )
            .join('') || '<p>Keine ausstehenden Proben.</p>') +
          '<h2>Forschungsbaum</h2>' +
          tech
            .map(([n, min, cost, parent, desc], j) =>
              row(
                n,
                `${desc}<br>${parent >= 0 ? 'Benötigt ' + tech[parent][0] + ' · ' : ''}${min} Analysen`,
                s.tech[j]
                  ? '<b class="good">Aktiv</b>'
                  : btn(
                      'tech:' + j,
                      money(cost),
                      '',
                      s.money < cost || min > count || (parent >= 0 && !s.tech[parent]),
                    ),
              ),
            )
            .join('');
        break;
      }
      case 4:
        html = items
          .map(([n, price, desc], j) =>
            row(
              `${j + 1} · ${n} × ${s.bag[j]}`,
              desc,
              btn('buy:' + j, money(price), '', s.money < price),
              ico('item' + j),
            ),
          )
          .join('');
        break;
      case 5:
        html = objectives(g);
        break;
      case 6:
        html =
          speech(
            2,
            'Alle 50 m setzen wir ein Relais. Der Lift bringt dich direkt zurück. Du hast fünf Sekunden Schutz beim Aussteigen.',
          ) +
          (s.beacons
            .map(([x, y], j) =>
              row(
                `Relais ${Math.floor(y)} m · X ${Math.floor(x)}`,
                regions[Mining.region(y)][1],
                btn('travel:' + j, s.tech[2] ? 'Abfahren' : 'Fahrt · 55 CHF', '', !s.tech[2] && s.money < 55),
              ),
            )
            .reverse()
            .join('') || '<p>Das erste Relais befindet sich in 50 m Tiefe.</p>');
        break;
    }
    show('station' + i, title, html, footer, 'Ausfahren');
  }
  function transact(a, i) {
    const g = game(),
      s = g.s;
    const current = Number(page.slice(7));
    const operations = {
      upgrade: 'upgrade',
      repair: 'repair',
      buy: 'buy',
      analyse: 'analyse',
      tech: 'research',
      travel: 'travel',
    };
    let ok = true;
    if (a === 'part') component = i;
    else if (a === 'sell' || a === 'fuel') {
      const prop = a === 'sell' ? 'money' : 'fuel';
      from = s[prop];
      ok = a === 'sell' ? g.sell(i) : g.refuel(i || Infinity);
      to = s[prop];
      anim = performance.now();
    } else if (a in operations) ok = g[operations[a]](i);
    else return false;
    if (!ok) note('Vorgang momentan nicht möglich.');
    else if (a === 'travel') close();
    else {
      station(current);
      if (a !== 'part') {
        Sound.cue(a === 'upgrade' ? 'station' : 'reward');
        if (a === 'upgrade')
          $('#machine').animate(
            [{ transform: 'translateY(-5px)' }, { transform: 'translateY(5px)' }, { transform: 'none' }],
            { duration: 130, iterations: 3 },
          );
        app.persist();
      }
    }
    return true;
  }
  function animate(t) {
    if (!panel.open) return;
    const k = Math.min(1, (performance.now() - anim) / 850);
    if (page === 'station1') Art.preview($('#machine'), game().s, component, t);
    if (page === 'station2') {
      const l = k < 1 && to === game().s.fuel ? from + (to - from) * k : game().s.fuel;
      Art.pump($('#pump'), l / game().val(2), l);
    }
    if (page === 'station0' && to === game().s.money)
      $('#register').textContent = 'KASSE · ' + money(from + (to - from) * k);
  }
  function selectPart(e) {
    const rect = e.target.getBoundingClientRect(),
      x = 230 + ((e.clientX - rect.left - rect.width / 2) * 290) / rect.height,
      y = ((e.clientY - rect.top) * 290) / rect.height;
    const dist = [
      [348, 183],
      [127, 162],
      [88, 132],
      [126, 91],
      [199, 187],
      [115, 114],
      [62, 218],
      [183, 40],
      [296, 152],
      [55, 142],
      [168, 228],
      [231, 199],
      [240, 52],
      [60, 215],
    ].map(([a, b]) => Math.hypot(a - x, b - y));
    transact('part', dist.indexOf(Math.min(...dist)));
  }
  function bar(f, color) {
    return `<div class="bar"><i style="width:${Mining.clamp(f * 100, 0, 100)}%;--color:${color}"></i></div>`;
  }
  function hud(g) {
    const s = g.s,
      load = g.weight,
      f = s.fuel / g.val(2);
    const color = f <= 0.1 ? '#ff5240' : f <= 0.25 ? '#ffbd28' : '#7aeda0';
    $('#fuel').innerHTML =
      `<div class="row ${f <= 0.1 ? 'critical' : f <= 0.25 ? 'warn' : ''}">${ico('item0')}<span>TANK</span><span>${s.fuel.toFixed(1)} L</span></div><div class="meter">E ${bar(f, color)} F</div>`;
    $('#account').innerHTML =
      `<span>KONTO</span><strong>${money(s.money)}</strong><span>FRACHT</span><strong>${money(g.worth)}</strong><span>TIEFE</span><strong>${s.y > 0 ? Math.max(1, Math.floor(s.y)) : 0} m</strong>`;
    $('#instruments').innerHTML = [
      ['Fracht', `${load}/${g.val(3)}`, load / g.val(3), '#fdbc4e'],
      ['Hülle', Math.ceil((s.hp / g.val(4)) * 100) + '%', s.hp / g.val(4), '#81e7a0'],
      ['Motor', Math.round(s.heat) + '°C', s.heat / 120, s.heat >= 90 ? '#ff5a40' : '#fa9c3b'],
      ['Bohrer', Math.round(g.power) + ' kW', g.power / 460, '#ffbf54'],
      ['Energie', Math.floor(s.energy) + '%', s.energy / 100, '#63e1fb'],
    ]
      .map(
        ([name, n, f, col], i) =>
          `<div class="${(i === 2 && s.heat >= 90) || (i === 1 && f < 0.2) ? 'critical' : ''}"><span>${name}<b>${n}</b></span>${bar(f, col)}</div>`,
      )
      .join('');
    document.querySelectorAll('#belt button').forEach((b, i) => {
      b.disabled = !s.bag[i];
      b.querySelector('b').textContent = s.bag[i];
    });
    const target = g.target,
      hint = g.hint(),
      el = $('#interact');
    el.hidden = !hint || s.escape;
    const touch = matchMedia('(pointer:coarse), (max-width:780px)').matches;
    el.textContent = (touch ? '' : 'E · ') + hint;
    const nav = g.val(12),
      near = target && target.dist < Math.max(5, nav);
    const timers = [
      ['Schild', s.shield],
      ['Turbo', s.boost],
      ['Scan', s.scan],
    ]
      .filter(([, v]) => v > 0)
      .map(([n, v]) => n + ' ' + Math.ceil(v))
      .join(' · ');
    $('#guide').textContent = s.escape
      ? touch
        ? 'EXPRESSLIFT · Seitlich ausweichen'
        : 'EXPRESSLIFT · A/D ausweichen'
      : timers ||
        (near
          ? `${target.name} · X ${Math.floor(target.x)} · ${target.y} m`
          : s.y <= 0
            ? touch
              ? 'Links fahren · Rechts bohren und fliegen'
              : 'A/D Fahren · S Bohren · W Flug'
            : `${regions[g.zone][1]}${nav || s.y > 1780 ? ' · X ' + Math.floor(s.x) : ''}`);
  }
  let radioTime = 0,
    messageTime = 0;
  function event(e) {
    if (e.type === 'radio' && app.settings.radio) {
      const [i, t] = e.data;
      $('#radio').innerHTML = `${picture(i)}<div><strong>${names[i]}</strong>${safe(t)}</div>`;
      $('#radio').hidden = false;
      radioTime = game().s.clock + 6.5;
    }
    if (e.type === 'info' || e.type === 'reward') {
      $('#message').textContent = e.type === 'reward' ? `${e.data.name} · +${money(e.data.cash)}` : e.data;
      $('#message').hidden = false;
      messageTime = game().s.clock + 3;
    }
    if (e.type === 'station') station(e.data);
    if (e.type === 'rescue' || e.type === 'won') {
      dismiss();
      open(e.type);
      app.persist();
    }
  }
  function timers(t) {
    if (t >= radioTime || !app.settings.radio) $('#radio').hidden = true;
    if (t >= messageTime) $('#message').hidden = true;
  }
  return {
    setup,
    home,
    tools,
    open,
    close,
    dismiss,
    listSlots,
    updateSlots,
    latest,
    note,
    confirmSlot,
    animate,
    selectPart,
    hud,
    timers,
    event,
    transact,
    get page() {
      return page;
    },
    get rows() {
      return slots;
    },
  };
})();

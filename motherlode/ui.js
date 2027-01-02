const UI = (() => {
  const {
    stations,
    ores,
    items,
    tech,
    tasks,
    metrics,
    upgrades,
    regions,
    sites,
    journals,
    vehicles,
    rating,
    orders,
  } = Mining;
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
  const ico = (id) =>
    `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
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
    selectedRig = 0,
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
          ['M oder Pause', 'Tiefenkarte und Sonar'],
          ['1 bis 9', 'Vorrat einsetzen'],
          ['Esc', 'Pause und Auftragbuch'],
        ]) +
        `<p>Auf dem Touchscreen links fahren, rechts bohren und fliegen. Der runde Radarschalter löst den Impuls aus. Tippe für die Interaktion auf die eingeblendete Aktion.</p>
      <h2>Die beiden Versorgungsschächte</h2>
      <p>Auf der Karte stehen die X-Positionen. West führt direkt in den freien Fall. Bremse mit W und folge unten dem Pfeil zu leichten Proben. Im Osten bohrst du zuerst eine Felsdecke auf. Halte für die schweren Funde Platz frei.</p>
      <p>Am grünen Kreuz gibt es Diesel und Reparaturen. Bohre an der goldenen Markierung nach unten. Fliege beladen zum Quergang hoch und mit Seitenschub zum grünen Schacht zurück. Nur ausgebaute Relais bieten einen Rücklift.</p>
      <h2>Die Basis von West nach Ost</h2>` +
        stations
          .map(([x, name], i) => [x, name, i])
          .sort((a, b) => a[0] - b[0])
          .map(([x, name, i]) =>
            row(
              name,
              `${x - 64} m ab Tankstelle · ${['Fracht gegen CHF tauschen', 'Bauteile vergleichen und einbauen', 'Tanken für 2 CHF/l und Nothilfe', 'Proben analysieren und Technik erforschen', 'Vorräte kaufen', 'Handelsaufträge und Versicherung', 'Relais anfahren und ausbauen', 'Hülle für 1 CHF pro Punkt reparieren', 'Fahrzeuge kaufen und wechseln'][i]}`,
            ),
          )
          .join('') +
        `<h2>Unter Tage</h2><p>Aufwärts kannst du nur durch offene Stollen. Erz, das nicht mehr in die Maschine passt, bleibt liegen. Prüfe vor jeder weiteren Ader den Rückweg. Ab 105 °C leidet die Hülle. Halte zum Kühlen an. Der Impuls markiert Gefahren. Sind Tank und Reserve leer, kommt die Bergung.</p>
      <p>Beim Bohren hat die Seite Vorrang vor S. Links und rechts zusammen heben sich auf. W stoppt beide Bohrer. Nur am getroffenen Block siehst du Funken und Bruchspur. Je härter die Schicht, desto mehr Diesel braucht der Bohrer.</p>
      <h2>Direkt hoch</h2><p>Halte W und lass die Lenkung los. Die Liter gelten für einen freien, trockenen Schacht mit der jetzigen Ladung. Die Maschine rollt seitlich aus und sinkt beim Bremsen weiter. Prüfe den Weg auf der Karte. Wasser und Umwege kosten extra. Im See kühlt der Motor ab, in Magma wird er rasch heiss.</p>
      <p>Zum Tank zählt die angezeigte Reserve einmal dazu. Rot bedeutet weniger als den aufgerundeten Bedarf, Gelb weniger als 2 l Spielraum. Das Fragezeichen steht für einen nur teilweise sichtbaren Weg. Bei «Gesperrt» musst du zum offenen Schacht zurück.</p>
      <h2>Relais und Bergung</h2><p>Alle 50 m setzt du ein Relais. Die Bergungsstation fährt es für 55 CHF an. Mit E am Relais kannst du eine Versorgungsstation einrichten. Dort gibt es Diesel, Reparaturen und einen Rücklift für 145 CHF. Der Notfalltransporter funktioniert auch fernab der Relais.</p>
      <p>Bei Bergung verlierst du gerundet 40 % aller Stücke, die billigsten zuerst. Das Abschleppen kostet 35 CHF plus 0.40 CHF pro erreichtem Meter, maximal 12 % des Guthabens. Die Police im Expeditionsbüro schützt einmalig Gebühr und Fracht. Tank, Reserve und Hülle bleiben wie sie sind.</p>
      <p>Die Stromschiene trägt dich auch mit leerem Tank oder defekter Hülle durch die Basis. Verkaufe zuerst deine Fracht. Reicht das Geld für 18 l und 30 Hüllenpunkte nicht, streckt Martin am Tank den fehlenden Betrag vor. Die Hälfte künftiger Einnahmen tilgt die Schuld.</p>
      <h2>Handel</h2><p>Ted zahlt 25 % Aufschlag für einen Rohstoff aus der tiefsten erreichten Schicht. Im Büro kannst du zusätzlich einen Auftrag wählen. Teilverkäufe zählen mit und bleiben bei einem Wechsel vermerkt.</p>
      <p>Untersuche Funde mit E. Sieben goldene Teile entschärfen die Schachtpressen. Im Tresor musst du die drei Antriebe einzeln freilegen und einschalten. Steuere beim Aufstieg für blaue Funksignale kurz in die Mitte, dann wieder aus der Bahn der roten Pressen.</p>` +
        items.map(([n, , desc], i) => row(`${i + 1} · ${n}`, desc, '', ico('item' + i))).join(''),
    );
  }
  function report(g) {
    const s = g.s,
      p = g.progress;
    return stats([
      ['Welt-Seed', s.seed],
      ['Fahrzeug', g.model.name],
      ['Offene Nothilfe', money(s.debt)],
      ['Versorgungsstationen', s.supplies.length],
      ['Handelsaufträge', orders.filter((o, i) => s.delivered[i] === o[2]).length + ' / ' + orders.length],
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
      ['Signale der Expedition 07', s.signals.filter(Boolean).length + ' / 3'],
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
        .map(([x, y, n], i) =>
          row(
            n,
            `X ${x} · ${y} m` + (s.visited[i] && journals[i] ? '<br>' + journals[i] : ''),
            s.visited[i] ? '<b class="good">Erfasst</b>' : '',
          ),
        )
        .join('') +
      `<h2>Tresor · X 64 · 1’798 m</h2><p>Aktivierte Antriebe ${s.locks} / 3. Bohre die Siegel in der Reihenfolge links, rechts, Mitte frei und aktiviere jedes mit E. Danach in der Mitte die Dose bergen. ${s.wardenDown ? 'Die Dosenkrake ist besiegt.' : s.warden ? 'Die Krake ist wach. Bohre bei X ' + g.anchor + ' nach unten.' : 'Vor dem Aufstieg kannst du die Dosenkrake für 18’000 CHF herausfordern.'}</p>` +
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
  function map(g) {
    const s = g.s;
    show(
      'map',
      'Tiefenkarte',
      `
      <div class="scope">X ${Math.floor(s.x)} · ${Math.max(0, Math.floor(s.y))} m · ${regions[g.zone][1]}</div>
      ${s.y > 0 && !s.escape ? flightDetails(g) : ''}
      <canvas id="survey" width="850" height="430" aria-label="Schnitt durch die Mine mit Schächten, Relais und Fahrzeug"></canvas>
      <div class="legend"><b>▲ Fahrzeug</b><span>■ Bohrspur</span><span>◆ Relais</span><span>✚ Versorgung</span><span>● Fundort</span></div>
      <h2>Versorgungsschächte</h2>
      ${g.world.shafts(s.y).map(f => row(
        (f.side < 0 ? 'West · leichte Proben' : 'Ost · schwere Funde') + ' · X ' + f.x,
        'Offen ab ' + f.top + ' m · Versorgung bei ' + f.y + ' m · ' + (f.side < 0 ? '←' : '→') + ' Ader bei X ' + f.vein,
      )).join('')}
      <p>${g.sonar ? `Sonar · ${g.sonar} m. Blaue Flächen zeigen Hohlräume, rote Punkte Gefahren.` : 'Baue ein Sonar ein, um auch unberührte Höhlen und Gefahren zu sehen.'} Der Erzscanner zeigt farbige Vorkommen.</p>
      <h2>Schichten · Tiefenrekord ${Math.floor(s.stats.max)} m</h2>` +
        Mining.strata
          .map((i) => {
            const [y, name, , , col, danger] = regions[i];
            return row(
              `<span style="color:${col}">${y} m</span> · ${s.zones.includes(i) ? name : 'Unkartiert'}`,
              s.zones.includes(i)
                ? danger +
                    ' · ' +
                    ores
                      .filter((o) => o.from <= y && y <= o.to)
                      .sort((a, b) => b.price - a.price)
                      .slice(0, 3)
                      .map((o) => o.name)
                      .join(' / ')
                : 'Kein Funksignal',
              i === g.zone ? '<b class="good">Hier</b>' : '',
            );
          })
          .join(''),
    );
    Art.survey($('#survey'), g);
  }
  function quote(g) {
    const q = g.rescueQuote();
    return (
      stats([
        ['Verlust · ' + q.count + ' Stück', money(q.lost)],
        [
          q.insured ? 'Versichert · Police wird eingelöst' : 'Bergung · höchstens 12 % des Guthabens',
          money(q.cost),
        ],
      ]) +
      '<p>35 CHF Grundgebühr plus 0.40 CHF pro Tiefenmeter. Bei unversicherter Bergung gehen rund 40 % der Stücke verloren, die günstigsten zuerst. Tank, Hülle und Forschung bleiben erhalten.</p>'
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
              btn('map', 'Tiefenkarte · M'),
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
      case 'map':
        map(g);
        break;
      case 'vault':
        show(id, 'Die Dosenkrake',
          '<p>Du kannst sofort aufsteigen. Oder wecke die Krake und sichere dir einmalig 18’000 CHF.</p>' +
          '<p>Fahre zum leuchtenden Anker und halte ↓ zum Bohren. Bei roter Markierung seitlich ausweichen! Jeder gelöste Anker beschleunigt die Angriffe. Dein Bohrfortschritt bleibt beim Ausweichen erhalten.</p>' +
          '<p>Turbo, Schild und Reparatur helfen. Bei Abbruch oder Bergung beginnt der Kampf von vorn. Nach dem Sieg die Dose in der Mitte abholen.</p>' +
          actions(btn('challenge', 'Krake wecken'), btn('leaveVault', 'Direkt aufsteigen', 'primary')));
        break;
      case 'rescueAsk':
        show(id, 'Bergung anfordern?', quote(g), btn('rescueNow', 'Abschleppen', 'primary'));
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
              ...(r.fee == null
                ? []
                : [
                    ['Tarif · 35 CHF + 0.40 CHF/m', money(r.fee)],
                    ['Kostenlimit · 12 %', money(r.cap)],
                  ]),
              [r.count == null ? 'Verlorene Fracht' : 'Verlust · ' + r.count + ' Stück', money(r.lost)],
              [r.insured ? 'Versicherung eingelöst' : 'Abschleppen', money(r.cost)],
              ['Tank · Hülle', `${g.s.fuel.toFixed(1)} l · ${Math.ceil(g.s.hp)} TP`],
            ]) +
            speech(
              2,
              'Die Stromschiene trägt dich auch ohne Motor. Links liegen Handel und Reparatur. Bei Geldmangel verkauf zuerst alles und frag Martin an der Tankstelle nach Nothilfe.',
            ),
          '',
          'Zur Basis',
        );
        break;
      }
      case 'won':
        show(
          id,
          'Mission erfüllt',
          `<img id="ending" src="ending.webp" alt="Ted öffnet die Urthunfischdose."><div class="punchline">„Ist das in Öl?“<span>„Ich wollte es im eigenen Saft.“</span></div>
          <p>${g.s.signals.every(Boolean) ? 'Drei Signale · 12’000 CHF Finderlohn. Die verschollene Crew lebt! Ted schickt seinen Dosenöffner durch das Sternentor. Am Griff hängt eine Rechnung.' : 'Lara hält die Dose ans Ohr. Von einem fernen Mond funkt jemand zurück. „Expedition 07 an Basis. Wer hat unser Mittagessen geklaut?“'}</p>
          <p>Der Tresorboden ist offen. Folge der Thunfischquelle ab 1’800 m bis zum Riss bei 2’050 m. Dort beginnt die freie Suche nach dem Sternenkompass.</p>`,
          '',
          'Weiterspielen',
        );
        break;
    }
  }

  function repairButton(g) {
    const due = Math.ceil((g.val(4) - g.s.hp) * g.repairRate);
    return btn(
      'repair',
      (due > g.s.money ? 'Teilreparatur' : 'Reparieren') + ' · ' + money(Math.min(g.s.money, due)),
      'primary',
      due <= 0 || !g.s.money,
    );
  }
  function office(g) {
    const s = g.s;
    return (
      speech(
        0,
        'Ein Auftrag zur Zeit. Verkauf die Ware bei mir im Handel. Ich schreibe jede Teillieferung auf.',
      ) +
      row(
        'Bergungsversicherung',
        'Deckt die nächste Bergung samt Fracht, ohne Selbstbehalt.',
        s.insured
          ? '<b class="good">Versichert</b>'
          : btn('insure', money(g.premium), 'primary', s.money < g.premium),
      ) +
      '<h2>Handelsaufträge</h2>' +
      orders
        .map(([name, id, n, cash], j) =>
          row(
            name + ' · +' + money(cash),
            `${s.delivered[j]} / ${n} × ${ores[id].name} · ab ${ores[id].from} m`,
            s.delivered[j] === n
              ? '<b class="good">Bezahlt</b>'
              : s.contract === j
                ? btn('order:-1', 'Pausieren', 'selected')
                : btn('order:' + j, s.contract >= 0 ? 'Wechseln' : 'Annehmen'),
            oreIcon(id),
          ),
        )
        .join('')
    );
  }
  function hangar(g) {
    const s = g.s,
      v = vehicles[selectedRig],
      owned = s.fleet[selectedRig],
      active = s.vehicle === selectedRig;
    const next = (i) => rating(s.levels, selectedRig, i);
    const heavy = g.weight > next(3);
    return (
      actions(...vehicles.map((rig, j) => btn('rig:' + j, rig.name, j === selectedRig ? 'selected' : ''))) +
      `<canvas id="hangar" width="820" height="280" aria-label="Prüfstand für ${v.name}"></canvas>
      <h2>${v.name} · ${active ? 'Im Einsatz' : owned ? 'Im Hangar' : money(v.cost)}</h2><p>${v.note}</p>` +
      `<div class="ratings">${[0, 1, 3, 6].map((i) => `<span>${upgrades[i][0]}<b>${active ? '' : g.val(i) + ' → '}${next(i)} ${upgrades[i][1]}</b></span>`).join('')}</div>` +
      actions(
        btn(
          'equip:' + selectedRig,
          active
            ? 'Aktiv'
            : heavy
              ? 'Erst Fracht verkaufen'
              : owned
                ? 'Einsteigen'
                : 'Kaufen & einsteigen · ' + money(v.cost),
          'primary',
          active || heavy || (!owned && s.money < v.cost),
        ),
      ) +
      '<small>Alle Bauteile, Vorräte und Schäden wechseln mit. Einmal gekaufte Fahrzeuge bleiben im Hangar.</small>'
    );
  }
  function station(i) {
    const g = game(),
      s = g.s;
    const depot = g.depot;
    const title = depot ? 'Schachtversorgung · ' + depot.y + ' m' : stations[i]?.[1] ?? 'Relais · ' + (g.relay + 1) * 50 + ' m',
      balance = `<strong>${money(s.money)}</strong>`;
    let html = '',
      footer = balance;
    switch (i) {
      case 0:
        html =
          `<div class="register"><div class="keys"></div><div class="scope" id="register">KASSE · ${money(s.money)}</div></div>` +
          speech(
            0,
            g.weight
              ? 'Frisch aus dem Berg. Ich nehme alles.'
              : 'Dein Frachtraum ist leer. Der Berg ist voll.',
          ) +
          `<p class="warn">Nachfrage · ${ores[g.demand].name} +25 % · ${money(g.price(g.demand))} pro Stück</p>` +
          (s.contract >= 0
            ? `<p>${orders[s.contract][0]} · ${s.delivered[s.contract]} / ${orders[s.contract][2]} × ${ores[orders[s.contract][1]].name}</p>`
            : '') +
          (g.receipt
            ? `<div class="receipt">Letzter Verkauf · ${g.receipt.units} Stück · ${money(g.receipt.cash)}${g.receipt.bonus ? ' · Auftrag +' + money(g.receipt.bonus) : ''}${g.receipt.paid ? ' · Nothilfe −' + money(g.receipt.paid) : ''}</div>`
            : '') +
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
        const [name, unit, , desc] = upgrades[component],
          lv = s.levels[component],
          price = g.cost(component);
        html =
          speech(2, 'Wähle ein Bauteil. Auf dem Prüfstand siehst du den nächsten Umbau.') +
          `<div class="split"><div class="choices">${upgrades.map(([n], j) => btn('part:' + j, `${n} · ${s.levels[j] + 1}`, j === component ? 'selected' : '')).join('')}</div>
          <div><canvas id="machine" width="460" height="290" aria-label="Bauteil auswählen"></canvas><h2>${name} · Stufe ${lv + 1}</h2>
          <p>${desc}</p><div class="scope">${g.val(component)} ${unit} ${isFinite(price) ? `→ ${rating(s.levels, s.vehicle, component, lv + 1)} ${unit}` : '· MAX'}</div>
          ${actions(btn('upgrade:' + component, isFinite(price) ? 'Einbauen · ' + money(price) : 'Voll ausgebaut', 'primary', s.money < price))}</div></div>`;
        footer += repairButton(g);
        break;
      }
      case 2: {
        const diff = g.fuelGap;
        html =
          speech(1, 'Die Zapfsäule füllt zuerst den Haupttank, dann die Notfallreserve.') +
          `<div class="split"><canvas id="pump" width="300" height="218"></canvas><div><h2>Alpendiesel · 2 CHF/l</h2>` +
          stats([
            ['Tank', `${s.fuel.toFixed(2)} / ${g.val(2)} l`],
            ['Notfallreserve', `${s.reserve.toFixed(1)} / ${g.val(9)} l`],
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
          '<small>Teilbeträge auf ganze Franken aufgerundet.</small></div></div>' +
          (s.debt ? stats([['Offene Nothilfe', money(s.debt)]]) : '') +
          (g.reliefCost > s.money
            ? row(
                'Nothilfe · 18 l und 30 TP',
                g.weight
                  ? 'Verkaufe zuerst deine Fracht bei Ted links.'
                  : `Dein Guthaben wird angerechnet. Martin erhält bis zur Tilgung die Hälfte deiner Einnahmen.`,
                btn('relief', 'Vorschuss · ' + money(g.reliefCost - s.money), 'primary', !!g.weight),
              )
            : '');
        break;
      }
      case 3: {
        const count = g.progress.analysed;
        html =
          speech(
            3,
            'Jeder Erstfund hinterlässt eine Probe im Labor. Du kannst die Ladung vorher verkaufen.',
          ) +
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
        html =
          speech(
            2,
            'Die Tasten 1 bis 9 lösen das Gerät sofort aus. Pack für lange Ausflüge einen Transporter ein.',
          ) +
          items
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
        html = office(g) + objectives(g);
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
                regions[Mining.region(y)][1] + (s.supplies.includes(j) ? ' · Versorgung aktiv' : ''),
                actions(
                  !s.supplies.includes(j)
                    ? btn(
                        'install:' + j,
                        'Ausbauen · ' + money(g.supplyCost(j)),
                        '',
                        s.money < g.supplyCost(j),
                      )
                    : '',
                  btn(
                    'travel:' + j,
                    s.tech[2] ? 'Abfahren' : 'Fahrt · 55 CHF',
                    'primary',
                    !s.hp || !s.fuel || (!s.tech[2] && s.money < 55),
                  ),
                ),
              ),
            )
            .reverse()
            .join('') || '<p>Das erste Relais befindet sich in 50 m Tiefe.</p>');
        break;
      case 7:
        html =
          speech(
            2,
            s.hp < g.val(4)
              ? 'Den Rahmen kriegen wir wieder gerade. Ein Franken pro Hüllenpunkt.'
              : 'Kein Kratzer. Du darfst wieder in den Dreck.',
          ) +
          '<canvas id="hangar" width="820" height="280" aria-label="Reparaturbühne"></canvas>' +
          stats([['Hülle · ' + g.model.name, s.hp.toFixed(1) + ' / ' + g.val(4) + ' TP']]) +
          bar(s.hp / g.val(4), '#89ecb5') +
          actions(repairButton(g));
        break;
      case 8:
        html = hangar(g);
        break;
      case 9: {
        const j = g.relay;
        html =
          speech(
            3,
            depot
              ? 'Hier gibt es Diesel und Ersatzteile. Die Ader liegt ' + Math.abs(depot.vein - depot.x) +
                ' m ' + (depot.side < 0 ? 'links' : 'rechts') + '. Für den Rückflug hier bei X ' + depot.x + ' nach oben.'
              : 'Die oberirdische Winde liefert Diesel und Ersatzteile. Für den Rücklift bleibt deine ganze Ladung an Bord.',
          ) +
          (depot || s.supplies.includes(j)
            ? stats([
                ['Tank · 3 CHF/l', s.fuel.toFixed(1) + ' / ' + g.val(2) + ' l'],
                ['Reserve', s.reserve.toFixed(1) + ' / ' + g.val(9) + ' l'],
                ['Hülle · 2 CHF/TP', s.hp.toFixed(1) + ' / ' + g.val(4) + ' TP'],
              ]) + flightDetails(g) +
              actions(
                btn(
                  'fuel:0',
                  'Tanken · ' + money(Math.min(Math.ceil(g.fuelGap * g.fuelRate), s.money)),
                  '',
                  g.fuelGap <= 0 || !s.money,
                ),
                repairButton(g),
                depot ? '' : btn('returnLift', 'Zur Basis · 145 CHF', 'primary', s.money < 145),
              )
            : actions(
                btn(
                  'install:' + j,
                  'Versorgung einrichten · ' + money(g.supplyCost(j)),
                  'primary',
                  s.money < g.supplyCost(j),
                ),
              ));
        break;
      }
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
      equip: 'equip',
      install: 'install',
      returnLift: 'returnLift',
      relief: 'relief',
      order: 'order',
      insure: 'insure',
    };
    let ok = true;
    if (a === 'part') component = i;
    else if (a === 'rig') selectedRig = i;
    else if (a === 'sell' || a === 'fuel') {
      const prop = a === 'sell' ? 'money' : 'fuel';
      from = s[prop];
      ok = a === 'sell' ? g.sell(i) : g.refuel(i || Infinity);
      to = s[prop];
      anim = performance.now();
    } else if (a in operations) ok = g[operations[a]](i);
    else return false;
    if (!ok) note('Vorgang momentan nicht möglich.');
    else if (a === 'travel' || a === 'returnLift') close();
    else {
      station(current);
      if (a !== 'part' && a !== 'rig') {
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
    if (page === 'station7' || page === 'station8')
      Art.hangar($('#hangar'), game().s, page === 'station7' ? game().s.vehicle : selectedRig, t);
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
      [151, 56],
    ].map(([a, b]) => Math.hypot(a - x, b - y));
    transact('part', dist.indexOf(Math.min(...dist)));
  }
  function bar(f, color) {
    return `<div class="bar"><i style="width:${Mining.clamp(f * 100, 0, 100)}%;--color:${color}"></i></div>`;
  }
  const routeLabels = {
    blocked: 'Gesperrt', water: 'Wasser +', drift: 'Querfahrt', unknown: '?', open: '',
  };
  function flightDetails(g) {
    const { litres, available, margin } = g.fuelStatus;
    const path = g.returnPath(Art.headroom());
    const note = {
      blocked: 'Weg nach oben gesperrt. Zurück zum offenen Schacht.',
      water: 'Wasser bremst. Plane mehr Diesel ein.',
      drift: 'Die Maschine rollt seitlich aus. Schacht prüfen.',
      unknown: 'Weg nur teilweise einsehbar. Wasser und Umwege kosten extra.',
      open: 'Für den freien, trockenen Schacht.',
    }[path];
    return row('Direkt hoch · ' + (litres ?? '–') + ' l',
      `${available.toFixed(1)} l inkl. Reserve · ${litres === null ? 'unbekannter Bedarf' :
        margin < 0 ? 'zu wenig Diesel' : margin < 2 ? 'unter 2 l Spielraum' : 'mindestens 2 l Spielraum'}. ${note}`);
  }
  function hud(g) {
    const s = g.s,
      load = g.weight,
      f = s.fuel / g.val(2);
    const color = f <= 0.1 ? '#ff5240' : f <= 0.25 ? '#ffbd28' : '#7aeda0';
    const { litres, risk } = g.fuelStatus;
    const flying = s.y > 0 && !s.escape;
    const path = flying ? g.returnPath(Art.headroom()) : 'open';
    const reserve = s.reserve ? `<small>+${+s.reserve.toFixed(1)} l Res.</small>` : '';
    $('#fuel').innerHTML =
      `<div class="row ${f <= 0.1 ? 'critical' : f <= 0.25 ? 'warn' : ''}">${ico('item0')}<span>TANK</span><span>${s.fuel.toFixed(1)} L</span></div><div class="meter">E ${bar(f, color)} F${reserve}</div>` +
      (flying
        ? `<div class="estimate flight ${risk === 2 ? 'critical' : risk ? 'warn' : ''}">Direkt hoch ${litres ?? '–'} l<b class="${path === 'blocked' ? 'critical' : ''}">${routeLabels[path]}</b></div>`
        : `<div class="estimate">${g.model.name}${s.insured ? ' · Police' : ''}</div>`);
    $('#account').innerHTML =
      `<span>KONTO</span><strong>${money(s.money)}</strong><span>FRACHT</span><strong>${money(g.worth)}</strong><span>TIEFE</span><strong>${s.y > 0 ? Math.max(1, Math.floor(s.y)) : 0} m</strong>`;
    $('#instruments').innerHTML = [
      ['Fracht', `${load}/${g.val(3)}`, load / g.val(3), load >= g.val(3) - 1 ? '#ff754e' : '#fdbc4e'],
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
    const shaft = g.world.shafts(s.y).find((f) =>
      Math.abs(s.x - f.x - 0.5) < 1.5 && s.y >= f.top - 10 && s.y <= f.y
    );
    const shaftTip = shaft && (s.y < shaft.top ? 'Ostschacht · Decke bis ' + shaft.top + ' m' :
      s.y < shaft.y - 3 ? 'Schacht · Fall bremsen ↑ · ' + shaft.y + ' m' :
      (shaft.side < 0 ? '←' : '→') + ' Erzader · X ' + shaft.vein);
    $('#guide').textContent = s.warden
      ? (s.warden.aim !== null ? 'AUSWEICHEN! ' : '↓ Bohren · ') + 'X ' + g.anchor + ' · ' +
        (s.warden.phase + 1) + '/3 · ' + Math.floor(s.warden.drilled * 100) + '%'
      : s.escape
      ? touch
        ? 'EXPRESSLIFT · Seitlich ausweichen'
        : 'EXPRESSLIFT · A/D ausweichen'
      : !s.hp || !s.fuel
        ? load
          ? '← Fracht bei Ted verkaufen'
          : g.reliefCost > s.money
            ? 'Nothilfe an der Tankstelle'
            : !s.hp
              ? '← Reparaturwerkstatt'
              : 'Zur Tankstelle'
        : timers || shaftTip || (s.y > 8 && s.y < 14 && Math.abs(s.x - 64.5) < 2 ? 'Tiefenkarte · Zwei Seitenschächte' : '') ||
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
    if (e.type === 'station') {
      selectedRig = game().s.vehicle;
      station(e.data);
    }
    if (e.type === 'journal') {
      show(
        'archive',
        sites[e.data][2],
        speech(3, journals[e.data]) + '<p>Gesichert im Auftragsbuch unter Fundorte.</p>',
        '',
        'Weiterbohren',
      );
      app.persist();
    }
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

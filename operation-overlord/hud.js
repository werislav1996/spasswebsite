import { choiceLabel } from './touch.js';
import { files, journal, dossier, operationsMap } from './dossier.js';
import { fieldbook, keyName, briefing } from './fieldbook.js';
import { order, chapterNumber, selectedSlot } from './campaign.js';
import { drills, relayDuration, ending, awards, awardNames } from './operations.js';
import { navigation } from './navigation.js';
import { flyover } from './flyover.js';
import { fieldMap } from './map.js';
import {
  chapters,
  active,
  difficulty,
  dist,
  angle,
  bearing,
  ground,
  timeLabel,
  read,
  store,
  clamp,
} from './campaign.js';
import { weapons, current } from './weapons.js';
import { convoyStatus } from './convoy.js';
import { defenceStatus } from './defence.js';
import { inspectWeapon } from './renderer.js';
const $ = (id) => document.getElementById(id),
  num = chapterNumber;
export function hud(g) {
  const paper = $('paper'),
    sheet = $('sheet'),
    menu = $('menu'),
    flag = $('flag'),
    ammo = $('ammo'),
    reticle = $('reticle'),
    point = new THREE.Vector3();
  let back, dispose;
  const book = fieldbook(g, panel, close, settings);
  const airshow = flyover($('flyover'));
  const chart = operationsMap($('operationsMap'));
  chart(0);
  function diary() {
    const back = g.s && !g.finished ? () => pause(true) : close;
    panel('Martins Tagebuch', journal(g.s || read()), [['Zurück', back]], back);
  }
  let navigator,
    waypoints = [],
    repath = 0,
    goal,
    frames = 0,
    start = 0;
  function guide(s, q) {
    if (!g.opts.guide || s.mount || s.activity || q.enemy || s.movie) {
      g.route = [];
      return q;
    }
    if (q.upper && s.p.y < 6.46 && Math.hypot(s.p.x + 19, s.p.z + 952) > 1.6)
      q = { x: -19, z: -951.55, via: true };
    if (dist(s.p, q) < 3) {
      g.route = [];
      return q;
    }
    if (!navigator) navigator = navigation((x, z) => !g.world.blocked(x, z));
    if (s.t >= repath || goal?.x !== q.x || goal?.z !== q.z || s.t < repath - 1) {
      goal = q;
      repath = s.t + 0.55;
      const p = s.p,
        k = Math.min(1, 36 / dist(p, q));
      waypoints = navigator.route(p.x, p.z, p.x + (q.x - p.x) * k, p.z + (q.z - p.z) * k);
      g.route = waypoints;
    }
    const turn = waypoints.find(([x, z]) => Math.hypot(x - s.p.x, z - s.p.z) > 1.25);
    return turn && waypoints.length > 1 ? { x: turn[0], z: turn[1], via: true } : q;
  }
  function fit() {
    for (const tag of ['h1', 'h2']) {
      const h = document.querySelector(tag),
        r = document.createRange();
      r.selectNodeContents(h);
      h.style.transform = '';
      const width = r.getBoundingClientRect().width;
      if (width) h.style.transform = 'scaleX(' + (h.clientWidth * 0.965) / width + ')';
    }
  }
  function close() {
    dispose?.();
    dispose = null;
    sheet.oninput = null;
    paper.close();
    back = null;
  }
  function panel(title, html, buttons = [], onback = close) {
    close();
    back = onback;
    sheet.innerHTML =
      '<div class="file">★ &nbsp; 1st Infantry &nbsp; / &nbsp; Normandie <button aria-label="Schliessen">×</button></div><h3>' +
      title +
      '</h3>' +
      html;
    sheet.querySelector('button').onclick = onback;
    for (const [name, fn, cls] of buttons) {
      const b = document.createElement('button');
      b.className = cls || 'action';
      b.textContent = name;
      b.onclick = fn;
      sheet.appendChild(b);
    }
    paper.showModal();
    paper.scrollTop = 0;
  }
  paper.oncancel = (e) => {
    e.preventDefault();
    back?.();
  };
  const list = (items, idx) =>
    items
      .map((x, i) => '<option value="' + i + '" ' + (i === idx ? 'selected' : '') + '>' + x + '</option>')
      .join('');
  function settings() {
    const opt = g.opts;
    panel(
      'Einstellungen',
      '<label>Grafik<select id="quality">' +
        list(['Niedrig', 'Mittel', 'Hoch', 'Ultra'], opt.quality) +
        '</select></label>' +
        [
          ['sensitivity', 'Empfindlichkeit', 25, 200],
          ['fov', 'Sichtfeld', 55, 100],
          ['resolution', 'Auflösung (%)', 50, 150],
          ['fps', 'FPS anzeigen'],
          ['guide', 'Wegführung'],
          ['volume', 'Lautstärke', 0, 100],
          ['music', 'Musik'],
          ['voices', 'Deutsche Stimmen'],
          ['calm', 'Reduzierte Kamerabewegung'],
          ['assist', 'Zielhilfe'],
        ]
          .map(
            ([key, name, min, max]) =>
              '<label>' +
              name +
              '<input id="' +
              key +
              '" ' +
              (max
                ? 'type="range" min="' + min + '" max="' + max + '" value="' + opt[key] + '"'
                : 'type="checkbox" ' + (opt[key] ? 'checked' : '')) +
              '></label>'
          )
          .join(''),
      [
        ['Tastenbelegung', book.bindings],
        ['Zurück', returnTo, 'row'],
      ],
      returnTo
    );
    for (const b of sheet.querySelectorAll('input[type=range]')) {
      const out = document.createElement('output');
      out.textContent = b.value;
      b.after(out);
      b.oninput = () => (out.textContent = b.value);
    }
    sheet.oninput = (e) => {
      const b = e.target;
      if (!Object.hasOwn(opt, b.id)) return;
      opt[b.id] = b.type === 'checkbox' ? b.checked : +b.value;
      store(opt, 'overlord.opts');
      updateAudio();
      if (['quality', 'resolution', 'fov'].includes(b.id)) g.renderer?.resize();
    };
  }
  function returnTo() {
    if (g.s && !g.finished) pause();
    else close();
  }
  function help() {
    panel(
      'Steuerung',
      '<dl>' +
        (g.touch ? [
          ['Linker Stick', 'Laufen · weit nach vorn ziehen zum Sprinten'],
          ['Freie Fläche', 'Zum Umsehen wischen, auch beim Feuern'],
          ['Soldat', 'Tippen zum Ducken oder Aufstehen · halten zum Hinlegen'],
          ['Pfeil nach oben', 'Im Stehen springen'],
          ['Patronen', 'Feuern · für Dauerfeuer halten'],
          ['Fadenkreuz', 'Zielen ein- oder ausschalten'],
          ['Faust', 'Nahkampf · an Objekten erscheint die passende Aktion'],
          ['Lafette / Ausgang', 'Geschütz bedienen oder verlassen · auf dem Jeep bis zum Halt bleiben'],
          ['Kreispfeil', 'Nachladen'],
          ['Doppelpfeil', 'Waffe wechseln'],
          ['Granate', 'Handgranate werfen'],
          ['Gabelung', 'Alternativen Weg oder Munitionswagen wählen'],
          ['Karte', 'Feldkarte und Missionsübersicht'],
        ] : [
          [['KeyW', 'KeyA', 'KeyS', 'KeyD'].map((k) => keyName(g, k)).join(' '), 'Bewegen'],
          ['Maus / Pfeile', 'Umsehen'],
          ['Links / Rechts', 'Feuern / Zielen'],
          [
            [keyName(g, 'KeyR'), '·', keyName(g, 'Digit1'), '/', keyName(g, 'Digit2')].join(' '),
            'Nachladen · Waffe wechseln',
          ],
          [['ShiftLeft', 'Space'].map((k) => keyName(g, k)).join(' · '), 'Sprint · Springen und Überwinden'],
          [['KeyC', 'KeyX'].map((k) => keyName(g, k)).join(' · '), 'Ducken · Hinlegen'],
          [['KeyE'].map((k) => keyName(g, k)).join(' · '), 'Interagieren · Geschütz ein/aus'],
          [keyName(g, 'KeyQ'), 'Weg wechseln · am Deich Munitionswagen wählen'],
          [['KeyG', 'KeyF'].map((k) => keyName(g, k)).join(' · '), 'Granate · Nahkampf'],
          ['Tab · Esc', 'Auftrag · Pause'],
          ['Enter', 'Film überspringen'],
        ])
          .map(([k, v]) => '<dt>' + k + '</dt><dd>' + v + '</dd>')
          .join('') +
        '</dl><p>Die goldene Raute zeigt den Weg. Ein Seitenpfeil weist auf ein Ziel ausserhalb des Blickfelds. Suche Deckung und warte eine Feuerpause ab, um dich zu erholen.</p>',
      [['Zurück', returnTo]],
      returnTo
    );
  }
  function arsenal() {
    const entries = Object.values(weapons);
    panel(
      'Waffenübersicht',
      '<label>Modell<select id="model">' +
        list(
          entries.map((k) => k.name),
          0
        ) +
        '</select></label><canvas id="display"></canvas><p id="data"></p>',
      [['Zurück', close]]
    );
    function show() {
      dispose?.();
      const canvas = document.createElement('canvas');
      canvas.id = 'display';
      $('display').replaceWith(canvas);
      const def = entries[+$('model').value];
      dispose = inspectWeapon(canvas, def.id);
      $('data').textContent =
        def.kind === 'grenade'
          ? 'Handgranate · ' + (g.touch ? 'Granatensymbol antippen' : keyName(g, 'KeyG') + ' zum Werfen')
          : def.cap +
            ' Schuss · ' +
            def.reload.toLocaleString('de-DE') +
            ' s Ladezeit · ' +
            def.range +
            ' m Spielreichweite';
    }
    $('model').onchange = show;
    show();
  }
  function choose(i) {
    panel(
      chapters[i].name,
      '<p>Kapitel ' +
        num(i) +
        ' von ' +
        order.length +
        ' · Platz ' +
        selectedSlot() +
        '</p>' +
        dossier(i) +
        '<canvas id="brief" width="880" height="202" aria-label="Skizze der fiktiven Einsatzroute"></canvas><p class="intel">' +
        (i < 3
          ? 'Easy Red · Omaha Beach · 6. Juni 1944<br>Der Kieswall und die Strandsperren sind historisch belegt. Die Route von Martin und Ted ist erfunden.'
          : i === 10
            ? 'Bahnhof · Nacht<br>Am Boden bleibst du unter dem Lichtkegel. Schüsse lösen Alarm aus.'
            : i === 11
              ? 'Relaisstation · Gewitter<br>Am Verteiler entscheidest du über die Versorgung am Landgut.'
              : 'Normandie · Fiktiver Einsatzweg') +
        '</p><p>' +
        chapters[i].goals[0].text +
        '.</p><label>Schwierigkeit<select id="difficulty">' +
        list(difficulty, 1) +
        '</select></label>' +
        (read() ? '<p>Beim Start wird der bisherige Kontrollpunkt ersetzt.</p>' : ''),
      [
        [
          'Kampagne starten',
          () => {
            const button = sheet.querySelector('.action'),
              level = +$('difficulty').value;
            button.disabled = true;
            button.textContent = 'Einsatz wird geladen …';
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                if (button.isConnected && paper.open) g.start(i, level);
              })
            );
          },
        ],
        ['Zurück', close, 'row'],
      ]
    );
    briefing(i);
  }
  function select() {
    panel(
      'Missionsakten',
      '<p>Kapitelauswahl · Normandie · Juni 1944</p>',
      order.map((i) => [num(i) + '    ' + chapters[i].name, () => choose(i), 'row'])
    );
    sheet.querySelectorAll('button.row').forEach((b, j) => {
      const label = document.createElement('span');
      label.textContent = files[order[j]][0];
      b.classList.add('fileRow');
      b.append(label);
    });
  }
  function home() {
    close();
    g.stop();
    g.s = null;
    menu.hidden = false;
    book.updateSlots();
    updateAudio();
    $('hud').hidden = true;
    $('continue').disabled = !read();
    fit();
  }
  function pause(map = false) {
    const s = g.s;
    if (!s) return;
    g.stop();
    const chapter = s.activity ? { name: drills[s.activity.mode], goals: [s.activity] } : chapters[s.ch];
    const html =
      '<p>' +
      (s.activity ? '' : num(s.ch)) +
      ' &nbsp; ' +
      chapter.name +
      ' &nbsp; / &nbsp; ' +
      difficulty[s.level] +
      '</p>' +
      (map
        ? '<canvas id="field" aria-label="Feldkarte mit Teds Position, Martin, Deckung und Missionsziel"></canvas>' +
          chapter.goals
            .map(
              (q, i) =>
                '<div class="row ' +
                (i === s.step ? 'active' : '') +
                '">' +
                (i < s.step ? '✓' : i === s.step ? '➤' : '·') +
                ' &nbsp; ' +
                (i === s.step ? g.mission.target().text : q.text) +
                '</div>'
            )
            .join('')
        : '<p>' + g.mission.target().text + '</p>');
    panel(
      map ? 'Missionsübersicht' : 'Pause',
      html,
      [
        ['Weiterspielen', g.play],
        ...(!s.activity ? [['Martins Tagebuch', diary, 'row']] : []),
        ...(s.activity?.mode === 'range' ? [['Waffe wählen', book.rack, 'row']] : []),
        [s.activity ? 'Neu starten' : 'Kontrollpunkt laden', g.retry, 'row'],
        ['Einstellungen', settings, 'row'],
        ['Steuerung', help, 'row'],
        ['Hauptmenü', home, 'row'],
      ],
      g.play
    );
    if (map) fieldMap($('field'), g);
  }
  function death() {
    g.stop();
    panel(
      'Martin ist gefallen',
      g.s.activity
        ? '<p>Wellen überstanden · ' + g.s.activity.cleared + '</p>'
        : '<p>' + chapters[g.s.ch].name + ' · Der Trupp wartet am letzten Kontrollpunkt.</p>',
      [
        ['Erneut versuchen', g.retry],
        ['Hauptmenü', home, 'row'],
      ],
      g.retry
    );
  }
  function finish() {
    g.stop();
    g.finished = true;
    const s = g.s;
    panel(
      'Auftrag erfüllt',
      '<div class="closing"><img src="stills/12.jpg" alt=""><div>Normandie &nbsp; / &nbsp; Juni 1944</div></div><h4>' +
        ending(s)[0] +
        '</h4><p>' +
        ending(s)[1] +
        '</p><p>★ ' +
        awards(s)
          .map((id) => awardNames[id])
          .join(' · ') +
        '</p><dl><dt>Einsatzzeit</dt><dd>' +
        timeLabel(s.t) +
        '</dd><dt>Gerettete Gruppen und Kameraden</dt><dd>' +
        Object.keys(s.rescued).length +
        '</dd><dt>Treffer</dt><dd>' +
        s.stats.hits +
        ' / ' +
        s.stats.shots +
        '</dd><dt>Flugzeuge</dt><dd>' +
        s.stats.planes +
        '</dd><dt>Versuche</dt><dd>' +
        (1 + s.stats.retries) +
        '</dd></dl><p>Für die Menschen, die diesen Morgen erlebt haben.</p>',
      [['Hauptmenü', home]],
      home
    );
  }
  function play() {
    close();
    menu.hidden = true;
    goal = null;
    g.route = [];
    frames = 0;
    start = performance.now();
    $('hud').hidden = false;
    $('hud').classList.toggle('touch', g.touch);
    $('touch').hidden = !g.touch;
    if (g.touch) {
      $('skip').textContent = 'Überspringen';
      g.input.pad.refresh(g.mission.nearby());
    }
  }
  function draw() {
    const s = g.s,
      p = s.p,
      q = g.mission.target(),
      k = current(s),
      def = weapons[k.id],
      mode = active(s).mode,
      movie = s.movie,
      aim = p.aim;
    const sub = $('sub'),
      prog = $('progress'),
      t = s.elapsed,
      near = g.mission.nearby();
    const now = performance.now();
    frames++;
    $('fpsMeter').hidden = !g.opts.fps;
    if (now - start > 600) {
      $('fpsMeter').textContent = Math.round((frames * 1000) / (now - start)) + ' FPS';
      frames = 0;
      start = now;
    }
    const choice = choiceLabel(s, near),
      wagon = choice && s.ch === 11 && s.step === 4,
      keyHint = (code) => g.touch ? '' : '[ ' + keyName(g, code) + ' ]  ';
    if (g.touch) g.input.pad.refresh(near);
    $('chapter').textContent = s.activity ? drills[mode] : num(s.ch) + '   /   ' + chapters[s.ch].name;
    $('task').textContent = movie && movie !== 'intro' ? '' : q.text;
    let text = '',
      progress = 0;
    if (s.front) {
      [text, progress] = defenceStatus(s);
      if (s.mount && q.key) text = keyHint('KeyE') + 'Geschütz verlassen';
    }
    if (mode === 'ride' || mode === 'flak') [text, progress] = convoyStatus(s, mode, keyHint);
    if (q.hint) text = q.hint;
    if (s.assignment?.duration) progress = s.assignment.progress / s.assignment.duration;
    if (s.assignment?.task && s.assignment.progress > 0 && s.assignment.id) {
      const id=s.assignment.id;
      text=id.charAt(0).toUpperCase()+id.slice(1)+' arbeitet · Deckung geben';
    }
    if (s.observation) progress = s.observation;
    if (mode === 'escort')
      text = s.escortThreat ? 'Familie in Deckung' : s.actors.some((a) => a.side === 'civil' && a.static)
        ? 'Warte auf die Familie · gehe zu ihr zurück'
        : 'Bleibe in der Nähe der Familie';
    if (mode === 'range')
      text = s.activity.score + ' Treffer · ' + s.stats.shots + (s.stats.shots === 1 ? ' Schuss' : ' Schüsse');
    if (mode === 'survival')
      text = s.activity.next
        ? 'Nächste Welle in ' + Math.ceil(s.activity.next - s.t) + ' s'
        : 'Welle ' +
          s.activity.wave +
          ' · ' +
          s.actors.filter((a) => a.side === 'axis' && a.hp > 0).length +
          ' Gegner';
    if (mode === 'relay') {
      text =
        dist(p, q) > 23
          ? 'Kehre zur Antenne zurück'
          : s.relayStatus || 'Sichere die Antenne';
      progress = t / relayDuration;
    }
    if (s.ch === 10 && s.step < 2)
      text = s.flags.alarm ? 'Alarm ausgelöst' : 'Suchscheinwerfer meiden · hinlegen';
    if (s.ch === 10 && !s.flags.alarm && s.watch > .05) text = 'Patrouille · geh in Deckung';
    if (choice && !wagon)
      text = [text, (g.touch ? 'Gabelung · ' : keyHint('KeyQ')) + choice].filter(Boolean).join(' · ');
    sub.textContent = text;
    prog.hidden = !progress;
    prog.value = progress;
    const way = guide(s, q);
    const d = dist(p, way),
      delta = angle(bearing(p, way) - p.yaw);
    // Avoid pinning enemy silhouettes or painting over the sight picture.
    const fighting = s.t - Math.max(s.lastHit, s.suppressedAt ?? -Infinity) < 3 || aim > 0.35;
    flag.hidden = !g.opts.guide || !!s.activity || !!movie || !!q.enemy || d < 1.2 ||
      mode === 'ride' || (!!s.mount && !q.key) || fighting;
    if (!flag.hidden) {
      point
        .set(way.x, (way.upper ? 13.2 : ground(way.x, way.z)) + (way.enemy ? 2 : 1.8), way.z)
        .project(g.renderer.cam);
      const behind = point.z > 1,
        edge = behind || Math.abs(point.x) > 0.88;
      flag.style.left = (behind ? (delta < 0 ? 6 : 94) : clamp(50 + point.x * 50, 6, 94)) + '%';
      flag.style.top = (behind ? (g.touch ? 38 : 50) : clamp(50 - point.y * 50, g.touch ? 32 : 18, g.touch ? 40 : 74)) + '%';
      flag.lastElementChild.textContent =
        (edge ? (delta < 0 ? '◀ ' : '▶ ') : '') + (way.via ? '↳ ' : '') + Math.ceil(d) + ' m';
    }
    $('compass').textContent =
      ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'][((Math.round(p.yaw / (Math.PI / 4)) % 8) + 8) % 8] +
      '   ' +
      Math.round(((((p.yaw * 180) / Math.PI) % 360) + 360) % 360) +
      '°';
    const mate = $('comrade');
    mate.hidden = true;
    const hasNotice = s.info?.until > s.t && (s.info.from ?? 0) <= s.t;
    if (!movie && !s.mount && !s.activity && !fighting && !near && !hasNotice) {
      const focus = s.actors.find((a) => {
        if (a.side !== 'us' || !a.hp || a.carried || (!a.core && !a.wounded) || dist(a, p) > 6) return false;
        const h = a.y + (a.down > s.t || a.wounded ? 0.48 : a.id === 'ted' ? 0.98 : 1.72);
        point.set(a.x, h, a.z).project(g.renderer.cam);
        return (
          point.z < 1 &&
          Math.abs(point.x) < 0.17 &&
          Math.abs(point.y) < 0.58 &&
          g.world.sight({ ...p, y: p.y + p.eye }, { x: a.x, y: h, z: a.z })
        );
      });
      if (focus) {
        mate.hidden = false;
        mate.textContent =
          (focus.id === 'ted' ? 'General Ted' : focus.id[0].toUpperCase() + focus.id.slice(1)) +
          (focus.down > s.t || focus.wounded ? ' · verwundet' : '');
        mate.style.left = 50 + point.x * 50 + '%';
        mate.style.top = clamp(44 - point.y * 50, 17, 64) + '%';
      }
    }
    const slate = $('slate');
    const age = s.t - s.enter;
    slate.hidden = !!s.activity || age >= 3 || fighting || (s.ch > 0 && s.ch <= 4) || (!!movie && movie !== 'intro');
    if (!slate.hidden) {
      slate.textContent = num(s.ch) + '  /  ' + files[s.ch][0];
      slate.style.opacity = clamp(Math.min(age * 2.2, 4 - age));
    }
    const speech = $('speech'), line = s.dialog?.until > s.t ? s.dialog : null;
    if (speech.line !== line) {
      speech.line = line;
      speech.replaceChildren();
      if (line) {
        const b = document.createElement('b');
        b.textContent = line.who + '  ';
        b.dataset.speaker = line.who;
        speech.append(b, document.createTextNode(line.text));
      }
    }
    $('prompt').textContent =
      !movie && k.reload
        ? 'Nachladen …'
        : k.hot
          ? 'Lauf kühlt ab'
          : near
            ? s.mount && !q.key && (g.touch || s.elapsed > 5)
              ? ''
              : keyHint('KeyE') + near.text
            : !k.ammo && !movie
              ? keyHint('KeyR') + 'Nachladen'
              : '';
    const checkpoint = s.info?.text === 'Kontrollpunkt gespeichert';
    $('notice').textContent = hasNotice && !(checkpoint && (movie || fighting || s.dialog?.until > s.t))
      ? s.info.text : '';
    if (wagon)
      $('prompt').textContent = g.touch
        ? 'Hand · Sanitätswagen   /   Gabelung · Munitionswagen'
        : keyHint('KeyE') + 'Sanitätswagen   /   ' + keyHint('KeyQ') + 'Munitionswagen';
    reticle.hidden = !!movie || aim > 0.72;
    reticle.style.setProperty('--gap', g.spread.gap(def, aim, g.opts.calm) + 'px');
    $('hit').textContent = s.hit > s.t ? '×' : '';
    $('health').hidden = ammo.hidden = !!movie;
    $('health').querySelector('i').style.width = p.hp + '%';
    $('health').querySelector('small').textContent =
      '✚  ' + Math.ceil(p.hp) + '  ·  ' + ['MARTIN', 'GEDUCKT', 'LIEGEND'][p.stance];
    ammo.querySelector('small').textContent = def.name;
    ammo.querySelector('strong').textContent = k.ammo;
    ammo.querySelector('span').textContent =
      ' / ' +
      k.reserve +
      (s.mount
        ? ''
        : '   ◉ ' + p.grenades + (s.activity?.mode === 'range' ? ' · ' + weapons[p.grenade].name : ''));
    const bar = ammo.querySelector('i');
    bar.style.width = 100 * (k.heat || k.ammo / def.cap) + '%';
    bar.style.background = k.hot ? '#ff533a' : k.heat ? '#ffb260' : '#e8e1c4';
    $('blood').style.opacity = clamp((55 - p.hp) / 55 + Math.max(0, 0.6 - (s.t - s.lastHit) * 1.9));
    $('vignette').style.opacity = 0.38 + 0.62 * clamp(1 - (s.t - (s.suppressedAt ?? -10)) / 1.15);
    $('hud').classList.toggle('film', !!movie);
    $('skip').hidden = !movie;
    $('fade').style.opacity =
      movie === 'outro'
        ? clamp((s.filmTime - 16) / 3)
        : movie === 'pickup'
          ? clamp((s.filmTime - 2.9) / 0.8)
          : 0;
  }
  function updateAudio() {
    $('sound').textContent = g.opts.music && g.unlocked ? '♫  Musik aus' : '♫  Musik an';
  }
  $('sound').onclick = () => {
    g.opts.music = !g.unlocked || !g.opts.music;
    g.audio.start();
    g.unlocked = true;
    store(g.opts, 'overlord.opts');
    updateAudio();
  };
  $('new').onclick = () => choose(0);
  $('continue').onclick = () => g.restore(read());
  $('chapters').onclick = select;
  $('diary').onclick = diary;
  $('arsenal').onclick = arsenal;
  $('config').onclick = settings;
  $('help').onclick = help;
  $('continue').disabled = !read();
  window.addEventListener('resize', fit);
  fit();
  document.fonts.ready.then(fit);
  const wordmark = document.querySelector('h1 img');
  if (wordmark) {
    const fallback = () => {
      wordmark.parentElement.textContent = 'CALL OF TEDDY';
      fit();
    };
    wordmark.onerror = fallback;
    if (wordmark.complete && !wordmark.naturalWidth) fallback();
  }
  const weather = $('weather'),
    ctx = weather.getContext('2d');
  function animate(t) {
    if (menu.hidden || g.opts.calm) return;
    chart(t);
    airshow(t);
    if (weather.width !== innerWidth || weather.height !== innerHeight) {
      weather.width = innerWidth;
      weather.height = innerHeight;
    }
    const w = weather.width,
      h = weather.height;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 115; i++) {
      const x = (i * 937 + t * 0.005) % w,
        y = (i * 101.3 + h - ((t * (0.005 + (i % 4) * 0.004)) % h)) % h;
      ctx.fillStyle = i % 5 ? '#fff4d343' : '#ffb65999';
      ctx.fillRect(x, y, 1 + (i % 2), 1 + (i % 2));
    }
    for (let j = 0; j < 86; j++) {
      const x = (w * 0.12 + j * 73.5 + t * 0.007) % (0.56 * w),
        y = h * (0.56 + 0.078 * Math.sin(j * 96)) + 0.7 * Math.sin(t * 0.002 + j);
      ctx.fillStyle = 'rgba(210,231,225,' + (0.045 + 0.043 * Math.sin(j + t * 0.002)) + ')';
      ctx.fillRect(x, y, 10 + (j % 23), 1);
    }
  }
  return { rack: book.rack, home, draw, death, finish, play, pause, animate, fit, panel };
}

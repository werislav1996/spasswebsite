'use strict';

const { modes, arenas, powers, events, Round, clamp } = Arcade;
const $ = (id) => document.getElementById(id);
const stage = new Stage($('deck'));
const storage = new Map();
function read(key, fallback) {
  try {
    return storage.get(key) ?? JSON.parse(localStorage.getItem('hau-den-martin.' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  storage.set(key, value);
  try {
    localStorage.setItem('hau-den-martin.' + key, JSON.stringify(value));
  } catch {
    /* Sitzungsspeicher */
  }
}
const settings = {
  mute: false,
  volume: 70,
  ambient: true,
  comments: true,
  quiet: false,
  ...read('settings', {}),
};
const sound = new Sound(settings);
const game = {
  phase: 'menu',
  mode: 0,
  arena: 0,
  now: 0,
  phaseStart: 0,
  player: 1,
  round: null,
  quote: '',
  notice: '',
  noticeEnd: 0,
};
const results = (mode = game.mode, arena = game.arena) => {
  const data = read('scores.' + mode + '.' + arena, []);
  return Array.isArray(data)
    ? data.filter((r) => /^[A-Z]{3}$/.test(r?.name) && Number.isSafeInteger(r?.score)).slice(0, 5)
    : [];
};

function updateSettings() {
  save('settings', settings);
  sound.sync();
  $('machine').classList.toggle('quiet', settings.quiet);
  $('audio').classList.toggle('off', settings.mute);
  $('audio').setAttribute('aria-label', settings.mute ? 'Ton einschalten' : 'Ton ausschalten');
}
function cabinet() {
  const bulbs = [];
  for (let i = 0; i < 28; i++) {
    const x = 4 + (i * 92) / 27;
    bulbs.push([x, 6.6], [100 - x, 93.4]);
  }
  for (let i = 1; i < 5; i++) bulbs.push([1.42, 6.6 + i * 17.36], [98.58, 93.4 - i * 17.36]);
  $('lights').innerHTML = bulbs
    .map(([x, y], i) => '<i style="left:' + x + '%;top:' + y + '%;--delay:' + -i * 0.094 + 's"></i>')
    .join('');
  updateSettings();
}

// Sieben Segmente pro Ziffer. Die dunklen unbeleuchteten Segmente bleiben sichtbar.
const segments = [
  '4,1 19,1 22,4 19,7 4,7 1,4',
  '20,7 23,4 26,7 26,20 23,23 20,20',
  '20,26 23,23 26,26 26,39 23,42 20,39',
  '4,39 19,39 22,42 19,45 4,45 1,42',
  '0,26 3,23 6,26 6,39 3,42 0,39',
  '0,7 3,4 6,7 6,20 3,23 0,20',
  '5,20 19,20 22,23 19,26 5,26 2,23',
];
function led(id, value, length) {
  const el = $(id);
  const digits = (value < 0 ? '-' : '') + String(Math.abs(value)).padStart(length - (value < 0 ? 1 : 0), '0');
  if (el.dataset.digits === digits) return;
  el.dataset.digits = digits;
  el.setAttribute('aria-label', String(value));
  const bits = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
  el.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 ' +
    (digits.length * 33 + 4) +
    ' 46"><g transform="translate(4 0) skewX(-5)" fill="currentColor">' +
    [...digits]
      .map(
        (d, i) =>
          '<g transform="translate(' +
          i * 33 +
          ' 0)">' +
          segments
            .map(
              (points, j) =>
                '<polygon points="' +
                points +
                '" opacity="' +
                ((bits[d] ?? 64) & (1 << j) ? 1 : 0.085) +
                '"/>'
            )
            .join('') +
          '</g>'
      )
      .join('') +
    '</g></svg>';
}
function label(id, text) {
  if ($(id).textContent !== text) $(id).textContent = text;
}
function hud(points) {
  const r = game.round,
    mode = game.mode;
  led('score', points ?? r?.score ?? 0, 6);
  led('best', game.high, 6);
  const sec = mode === 2 ? Math.floor(r?.elapsed || 0) : Math.ceil(r?.remaining ?? modes[mode][1]);
  led('time', sec, 2);
  label('timeLabel', mode === 2 ? 'Dauer' : 'Zeit');
  $('time').parentElement.classList.toggle('urgent', mode !== 2 && sec <= 10 && game.phase === 'play');
  if (r && mode !== 2 && sec <= 10 && sec > 0 && sec !== game.lastSecond && game.phase === 'play')
    sound.play('tick');
  game.lastSecond = sec;
  label('combo', '×' + (r?.combo || 0));
  $('machine').classList.toggle('combo', (r?.combo || 0) >= 8);
  const lives = mode === 2 ? (r?.lives ?? 3) : 3;
  if ($('hearts').dataset.lives != lives) {
    $('hearts').dataset.lives = lives;
    $('hearts').innerHTML = [1, 2, 3]
      .map((i) => '<b class="' + (i > lives ? 'lost' : '') + '">♥</b>')
      .join('');
    $('hearts').setAttribute('aria-label', lives + ' Leben');
  }
  const charge = r?.charge || 0,
    threshold = mode === 5 ? 3 : 6;
  if ($('charge').dataset.key !== charge + '/' + threshold) {
    $('charge').dataset.key = charge + '/' + threshold;
    $('charge').innerHTML = Array.from(
      { length: threshold },
      (_, i) => '<i class="' + (i < charge ? 'on' : '') + '"></i>'
    ).join('');
  }
  $('warning').classList.toggle('on', !!r?.holes.some((a) => a?.kind === 'ted' && a.born < r.time));
  if (r) {
    const bonus =
      r.power >= 0 && game.now >= game.noticeEnd
        ? powers[r.power] + ' ' + Math.ceil(r.powerEnd - r.elapsed) + ' s'
        : '';
    const modeName = mode === 6 ? 'Spieler ' + game.player : modes[mode][0];
    const event = r.special ? (bonus ? events[r.special] : r.special + ' · ' + events[r.special]) : '';
    const status =
      game.now < game.noticeEnd ? game.notice : event || modeName + ' · ' + arenas[game.arena][0];
    label('status', [status, bonus].filter(Boolean).join('   ★   '));
    label(
      'quote',
      settings.comments && game.quote
        ? game.quote
        : mode === 2
          ? 'Drei Leben. Verschone Ted!'
          : mode === 6
            ? 'Spieler ' + game.player + ' ist dran!'
            : modes[mode][2]
    );
  }
}
function phase(next) {
  game.phase = next;
  game.phaseStart = game.now;
  $('machine').dataset.phase = next;
  $('menu').hidden = next !== 'menu';
  $('running').hidden = next === 'menu';
  $('pause').hidden = !['play', 'paused'].includes(next);
  $('expandView').hidden = !$('pause').hidden;
  $('expandView').disabled = !document.fullscreenEnabled;
  $('count').hidden = next !== 'count';
  $('slot').disabled = next !== 'menu';
}
function adapt() {
  const [, paint, shade] = arenas[game.arena];
  $('machine').style.setProperty('--paint', paint);
  $('machine').style.setProperty('--shade', shade);
  game.high = results()[0]?.score || 0;
  $('mode').title = modes[game.mode][0];
  $('arena').title = arenas[game.arena][0];
  $('duel').setAttribute('aria-pressed', String(game.mode === 6));
  $('mode').lastChild.textContent = game.mode && game.mode !== 6 ? modes[game.mode][0] : 'Spielmodus';
  $('mode').classList.toggle('long', game.mode === 4);
  $('mode').setAttribute('aria-label', 'Spielmodus · ' + modes[game.mode][0]);
  hud();
}
function menu() {
  $('panel').close();
  game.round = null;
  stage.reset();
  phase('menu');
  adapt();
}
function start(player = 1) {
  if ($('start').disabled) return;
  sound.stop();
  sound.unlock();
  sound.play('coin');
  $('panel').close();
  if (player === 1) {
    game.seed = crypto.getRandomValues(new Uint32Array(1))[0];
    game.first = null;
  }
  game.high = results()[0]?.score || 0;
  Object.assign(game, {
    player,
    round: new Round(game.mode, game.arena, game.seed),
    quote: '',
    noticeEnd: 0,
    tick: -1,
  });
  stage.reset();
  phase('count');
  label('count', '');
  hud();
}
function pause() {
  if (game.phase !== 'play') return;
  phase('paused');
  sound.stop();
  stage.reset();
  panel(
    'Pause',
    '<p>' +
      modes[game.mode][0] +
      ' · ' +
      arenas[game.arena][0] +
      '</p><p>' +
      modes[game.mode][2] +
      '</p>' +
      '<p>Martin +100 · Diana +200 · Lara +150<br>Gold-Martin +1000 · Ted −400</p>' +
      actions([
        ['resume', 'Weiter'],
        ['leave', 'Hauptmenü'],
      ])
  );
  $('resume').onclick = resume;
  $('leave').onclick = menu;
}
function resume() {
  $('panel').close();
  phase('play');
  previous = performance.now();
}
function cues() {
  const r = game.round;
  for (const { type, a, points, key, shot } of r.cues.splice(0)) {
    switch (type) {
      case 'spawn':
        // Die Reservierung kann (besonders bei Lara) vor dem Auftritt liegen.
        a.waiting = true;
        break;
      case 'hit':
        stage.burst(a.i === shot.i ? shot : shot.extra.get(a), a.kind, (points > 0 ? '+' : '') + points);
        sound.play('hit', a.kind, shot.hits.length);
        game.quote = line(
          points < 0 && a.kind !== 'ted' ? 'wrong' : points > 0 && r.combo % 10 === 0 ? 'combo' : a.kind
        );
        break;
      case 'miss': {
        const reason = shot.result;
        sound.play('miss', reason);
        stage.burst(shot, null, { shield: 'BLOCK!', rim: 'RAND', early: 'ZU TIEF', empty: 'DANEBEN' }[reason]);
        game.quote = line(reason === 'shield' ? 'shield' : 'miss');
        break;
      }
      case 'bonus':
        sound.play('bonus');
        game.notice = 'Bonus! ' + powers[key];
        game.noticeEnd = game.now + 1.25;
        break;
      case 'event':
        if (settings.ambient) sound.clip(arenas[game.arena][6], 0.77);
        sound.play('bonus');
        break;
      case 'escape':
        game.quote = line('escape');
        sound.play('lose');
        break;
    }
  }
  for (const a of r.holes) {
    if (!a?.waiting || a.born > r.time) continue;
    a.waiting = false;
    if (!r.over && a.hit == null && r.time - a.born < 0.2) sound.play('spawn');
  }
  if (r.over && game.phase === 'play') {
    phase('finish');
    sound.play('finish');
  }
  hud();
}
function strike(a, x, y, method = 'mouse', missed) {
  if (game.phase !== 'play') return;
  const r = game.round;
  const b = stage.actors.find((item) => item.a === a);
  const side = b ? Math.max(-1, Math.min(1, (x - b.x) / (52 * b.size * b.body))) : 0;
  const extra = new Map();
  if (a && !missed && (r.power === 0 || r.power === 1)) {
    for (const other of stage.nearby(a, r.power)) {
      if (other === a || !r.eligible(other) || !Arcade.goal(r.mode, other.kind)) continue;
      const point = stage.visiblePoint(other);
      if (point) extra.set(other, point);
      if (r.power === 0 && extra.size) break;
    }
  }
  const shot = r.strike(a, extra.keys(), { x, y, method, now: game.now, side, extra, ...missed });
  if (!shot) return;
  if (shot.power === 0 && shot.hits.length > 1) shot.second = extra.get(shot.hits[1].a);
  stage.swing(x, y, game.now, shot);
  cues();
}
$('deck').addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'touch') stage.move(e, game.now);
});
$('deck').addEventListener('pointerdown', (e) => {
  if (game.phase !== 'play' || e.button !== 0 || (!e.isPrimary && e.pointerType !== 'touch')) return;
  e.preventDefault();
  const { x, y } = stage.move(e, game.now);
  const a = stage.pick(x, y);
  strike(a, x, y, e.pointerType, a ? null : stage.missAt(x, y, game.round));
});
$('deck').addEventListener('contextmenu', (e) => e.preventDefault());

function panel(title, html) {
  label('panelTitle', title);
  $('panelBody').innerHTML = html;
  if (!$('panel').open) $('panel').showModal();
  $('panel').scrollTop = 0;
}
function actions(list = [['return', 'Zurück']]) {
  return (
    '<div class="actions">' +
    list
      .map(([id, t], i) => '<button id="' + id + '" class="' + (i ? '' : 'primary') + '">' + t + '</button>')
      .join('') +
    '</div>'
  );
}
function choose(isMode) {
  const items = isMode ? modes : arenas;
  panel(
    isMode ? 'Spielmodus' : 'Arena',
    '<div class="choices">' +
      items
        .map(([name, , hint], i) => {
          const selected = i === (isMode ? game.mode : game.arena);
          const picture =
            '<span class="sticker" style="background-position:' +
            ((i % 4) * 100) / 3 +
            '% ' +
            (i < 4 ? 0 : 100) +
            '%"></span>';
          return (
            '<button data-choice="' +
            i +
            '" aria-pressed="' +
            selected +
            '">' +
            (isMode ? '' : picture) +
            name +
            '<small>' +
            (isMode ? hint : i === 3 ? 'Zwischen die gelben Linien schlagen' :
              i === 4 ? 'Achtung, Tische schliessen!' : arenas[i][5]) +
            '</small></button>'
          );
        })
        .join('') +
      '</div>' +
      actions()
  );
  for (const b of document.querySelectorAll('[data-choice]'))
    b.onclick = () => {
      game[isMode ? 'mode' : 'arena'] = Number(b.dataset.choice);
      $('panel').close();
      adapt();
    };
  $('return').onclick = menu;
}
function options() {
  const toggle = (id, name) =>
    '<label class="setting">' +
    name +
    '<input type="checkbox" id="' +
    id +
    '" ' +
    (settings[id] ? 'checked' : '') +
    '></label>';
  panel(
    'Optionen',
    '<label class="setting">Lautstärke<input type="range" min="0" max="100" id="volume" value="' +
      settings.volume +
      '"></label>' +
      toggle('mute', 'Stumm') +
      toggle('ambient', 'Spielhallengeräusche') +
      toggle('comments', 'Kommentare') +
      toggle('quiet', 'Weniger Bewegung') +
      '<p>Tippe oder klicke auf eine Figur. Mit 1–9 spielst du wie auf dem Ziffernblock. P oder Esc pausiert.</p>' +
      '<p>Martin +100 · Diana +200 · Lara +150 · Gold +1000<br>Ted kostet 400 Punkte und die Combo. Laras Schirm hält den Hammer ab.</p>' +
      '<p>Sechs Treffer laden den Bonus, im Chaos nur drei. Doppel- und Riesenhammer verschonen Ted automatisch.</p>' +
      actions()
  );
  $('panelBody')
    .querySelectorAll('input')
    .forEach(
      (input) =>
        (input.oninput = () => {
          settings[input.id] = input.type === 'range' ? Number(input.value) : input.checked;
          updateSettings();
        })
    );
  $('return').onclick = menu;
}
function scores() {
  const select = (items, id, chosen) =>
    '<select id="' +
    id +
    '" aria-label="' +
    (id === 'byMode' ? 'Spielmodus' : 'Arena') +
    '">' +
    items
      .map(
        ([title], i) =>
          '<option value="' + i + '" ' + (i === chosen ? 'selected' : '') + '>' + title + '</option>'
      )
      .join('') +
    '</select>';
  panel(
    'High Scores',
    '<div class="selects">' +
      select(modes, 'byMode', game.mode) +
      select(arenas, 'byArena', game.arena) +
      '</div><ol id="ranking"></ol>' +
      actions()
  );
  function list() {
    const all = results(+$('byMode').value, +$('byArena').value);
    $('ranking').innerHTML = Array.from(
      { length: 5 },
      (_, i) =>
        '<li>' + (i + 1) + '. <b>' + (all[i]?.name ?? '– – –') + '</b> ' + (all[i]?.score ?? '—') + '</li>'
    ).join('');
  }
  $('byMode').onchange = $('byArena').onchange = list;
  list();
  $('return').onclick = menu;
}
function summary() {
  phase('result');
  stage.reset();
  const r = game.round,
    c = r.counts;
  const top = results();
  const qualify = r.score > 0 && (top.length < 5 || r.score > top[4].score);
  const record = r.score > game.high;
  if (record) sound.play('record');
  const verdict =
    c.ted >= 3
      ? 'Fristlos entlassen.'
      : c.ted
        ? 'Fragwürdige Personalführung.'
        : r.best >= 10
          ? 'Mitarbeiter des Monats.'
          : r.score
            ? 'Probezeit bestanden.'
            : 'Die Geschäftsleitung schläft noch.';
  const next = game.mode === 6 && game.player === 1;
  const duel = game.mode === 6;
  const comparison =
    duel && !next
      ? '<p>Spieler 1 · ' +
        game.first +
        ' &nbsp; ★ &nbsp; Spieler 2 · ' +
        r.score +
        '<br>' +
        (r.score === game.first
          ? 'Unentschieden!'
          : 'Spieler ' + (r.score > game.first ? 2 : 1) + ' gewinnt!') +
        '</p>'
      : '';
  const entry = qualify
    ? '<form id="entry"><label for="initials">' +
      (record ? 'Neuer Highscore!' : 'Top 5!') +
      ' &nbsp;</label><input id="initials" aria-label="Drei Initialen" maxlength="3" pattern="[A-Za-z]{3}" required autocomplete="off" placeholder="AAA"> <button>OK</button></form>'
    : '';
  const times = Object.entries(r.reaction).map(([kind, sample]) => {
    const label = {martin:'Martin', diana:'Diana', lara:'Lara', gold:'Gold'}[kind];
    return label+' '+Math.round(1000*sample.sum/sample.count)+' ms';
  });
  const stats = [
    ['Trefferquote', (r.attempts ? Math.round((100 * r.success) / r.attempts) : 0) + ' %'],
    ['Beste Combo', r.best],
    ['Martin', c.martin],
    ['Diana', c.diana],
    ['Lara', c.lara],
    ['Ted erwischt', c.ted],
  ];
  panel(
    duel ? 'Spieler ' + game.player : 'Spielende',
    '<div class="total">' +
      r.score +
      ' Punkte</div>' +
      comparison +
      '<div class="stats">' +
      stats.map(([title, v]) => '<span>' + title + ' <b>' + v + '</b></span>').join('') +
      '</div>' + (times.length ? '<p>Ø Reaktionszeit · ' + times.join(' · ') + '</p>' : '') + '<p>Teds Urteil · „' +
      verdict +
      '“</p>' +
      entry +
      actions([
        ['again', next ? 'Spieler 2 starten' : 'Noch einmal'],
        ['home', 'Hauptmenü'],
      ])
  );
  if (qualify) {
    $('initials').oninput = (e) => {
      e.target.value = e.target.value
        .toUpperCase()
        .replace(/[^A-Z]/g, '')
        .slice(0, 3);
    };
    $('entry').onsubmit = (e) => {
      e.preventDefault();
      const name = $('initials').value;
      if (!/^[A-Z]{3}$/.test(name)) return;
      top.push({ name, score: r.score });
      top.sort((a, b) => b.score - a.score);
      save('scores.' + game.mode + '.' + game.arena, top.slice(0, 5));
      game.high = top[0].score;
      hud();
      $('entry').replaceWith(document.createTextNode(name + ' eingetragen!'));
    };
  }
  $('again').onclick = () => {
    if (next) game.first = r.score;
    start(next ? 2 : 1);
  };
  $('home').onclick = menu;
}

$('panel').oncancel = (e) => {
  e.preventDefault();
  if (game.phase === 'paused') resume();
  else menu();
};
$('mode').onclick = () => choose(true);
$('arena').onclick = () => choose(false);
$('options').onclick = options;
$('scores').onclick = scores;
$('duel').onclick = () => {
  game.mode = 6;
  adapt();
  start();
};
$('audio').onclick = () => {
  settings.mute = !settings.mute;
  updateSettings();
};
$('expandView').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    /* Das Spiel bleibt ohne Vollbild bedienbar. */
  }
};
if (!document.fullscreenEnabled) $('expandView').disabled = true;
$('pause').onclick = pause;
$('start').onclick = $('slot').onclick = () => start();
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button')) {
      sound.unlock();
      sound.play('switch');
    }
  },
  true
);
document.addEventListener('keydown', (e) => {
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.target.matches('input,select')) return;
  if (game.phase === 'paused' && e.code === 'KeyP') {
    resume();
    return;
  }
  if ($('panel').open) return;
  if (game.phase === 'menu' && e.code === 'Enter' && !e.target.closest('button,a')) start();
  if (game.phase !== 'play') return;
  if (['Escape', 'KeyP'].includes(e.code)) {
    e.preventDefault();
    pause();
    return;
  }
  const key = '789456123'.indexOf(e.key);
  if (key >= 0) {
    const r = game.round;
    const a = r.holes[key];
    const point = stage.visiblePoint(a);
    if (point) strike(a, point.x, point.y, 'keyboard');
    else {
      const { x, y } = stage.location(key, game.arena, r.time);
      strike(a, x, y, 'keyboard', { i: key, miss: a ? 'early' : 'empty' });
    }
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  previous = performance.now();
});
window.addEventListener('blur', pause);
function paint(dt) {
  stage.render({
    arena: game.arena,
    round: game.round,
    now: game.now,
    dt,
    menu: game.phase === 'menu',
    count: game.phase === 'count',
    closing: game.phase === 'result' ? 2 : game.phase === 'finish' ? game.now - game.phaseStart : null,
    quiet: settings.quiet,
  });
}
let previous = performance.now();
function frame(ms) {
  const dt = Math.max(0, (ms - previous) / 1000);
  previous = ms;
  if (!document.hidden && !$('panel').open) {
    game.now += dt;
    const age = game.now - game.phaseStart;
    if (game.phase === 'count') {
      const tick = Math.floor((age - 0.52) / 0.78);
      if (tick !== game.tick) {
        game.tick = tick;
        if (tick >= 3) {
          phase('play');
          sound.play('go');
        } else if (tick >= 0) {
          label('count', 3 - tick);
          sound.play('tick');
        }
      }
    } else if (game.phase === 'play') {
      game.round.advance(dt);
      cues();
    } else if (game.phase === 'finish') {
      const f = clamp((age - 0.42) / 1.2);
      hud(Math.round(game.round.score * (1 - (1 - f) ** 3)));
      if (age > 1.9) summary();
    }
    sound.background(game.arena);
    paint(dt);
  }
  requestAnimationFrame(frame);
}
cabinet();
adapt();
Promise.all([stage.load(), document.fonts.ready])
  .then(() => {
    new ResizeObserver(() => {
      stage.resize();
      paint(0);
    }).observe(stage.canvas);
    $('start').disabled = $('slot').disabled = false;
    previous = performance.now();
    requestAnimationFrame(frame);
  })
  .catch(() => panel('Ladefehler', '<p>Die Spielgrafiken fehlen. Bitte lade die Seite neu.</p>'));

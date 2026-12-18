import { World } from './core/world.js'
import { AudioBus } from './core/audio.js'
import { input } from './core/input.js'
import { cast } from './characters/athlete.js'
import { stage } from './ui/stage.js'
import { sports, icon, logo } from './ui/data.js'
import { places, award, totals, bracket, save, load, labels } from './core/competition.js'
const $ = (s) => document.getElementById(s),
  menu = $('menu'),
  hud = $('hud'),
  nav = $('nav'),
  touch = $('touch')
const saved = load('options')
const prefs = {
  sound: true,
  music: true,
  q: 1,
  voice: 2,
  level: 80,
  captions: false,
  muted: saved.sound === false && saved.music === false,
  ...saved,
}
if (![0, 1, 2].includes(prefs.voice)) prefs.voice = 2
if (!Number.isFinite(prefs.level) || prefs.level < 0 || prefs.level > 100) prefs.level = 80
if (![0, 1, 2].includes(prefs.q)) prefs.q = 1
// Bei älteren Spielständen schaltete das Lautsprechersymbol beide Spuren aus.
if (saved.muted === undefined && prefs.muted) prefs.music = prefs.sound = true
function voiceHint() {
  if (prefs.muted) return 'Ton oben rechts einschalten.'
  if (!prefs.voice) return 'Kommentar auf «Nur Rufe» oder «Bissig» stellen.'
  if (!prefs.level) return 'Lautstärke der Stimme erhöhen.'
  return prefs.voice === 2 ? 'Kurzer Ruf, trockener Nachsatz.' : 'Nur die sportlichen Ansagen.'
}
const audio = new AudioBus(prefs, (text) => {
  const sample = $('sample')
  if (sample) sample.textContent = text || voiceHint()
  const caption = $('comment')
  caption.hidden = !text || !prefs.captions || !['play', 'result', 'home', 'intro'].includes(screen)
  caption.textContent = caption.hidden ? '' : text
})
const audible = () => !prefs.muted && (prefs.sound || prefs.music || audio.announcer.enabled)
let stats = load('stats'),
  stored = true
function stat(id, key, n = 1) {
  if (!stats[id] || typeof stats[id] !== 'object' || Array.isArray(stats[id])) stats[id] = {}
  const d = stats[id]
  const v = Number(d[key]) || 0
  d[key] = key === 'best' ? Math.max(v, n) : key === 'golf' ? Math.min(v || Infinity, n) : v + n
  stored = save('stats', stats)
}
const button = (id, label, style = '') =>
  `<button class="${style}" data-do="${id}">${label}</button>`
const round = (id, key, label) =>
  `<button aria-label="${label}" class="round" data-do="${id}">${icon(key)}</button>`
const back = round('back', 'back', 'Zurück'),
  studio = `<a href="../index.html">${icon('paw')}Nassfutter Studios</a>`
const html = (el, s) => {
  if (el.innerHTML !== s) el.innerHTML = s
}
const clean = (s) =>
  s
    .trim()
    .replace(/[<>"&']/g, '')
    .slice(0, 12)
const short = (p) => (p.name.length > 11 ? p.name.slice(0, 10) + '…' : p.name)
const number = (x) => Number(x.toFixed(2)).toLocaleString('de-CH')
let w,
  screen,
  display,
  game,
  clock = 0,
  prev = 0,
  acc = 0,
  token = 0,
  callTime = 0,
  mode,
  count,
  names = [],
  P = [],
  sport,
  option,
  doubles
let pairs,
  roundIndex,
  values,
  cup,
  duels,
  playoff,
  matchTitle = '',
  active = [],
  pickStat = 0
const training = () => mode === 'training'
function navBar(first = back) {
  nav.className = ''
  nav.innerHTML =
    first +
    round('sound', audible() ? 'sound' : 'mute', 'Ton umschalten') +
    (document.fullscreenEnabled ? round('full', 'full', 'Vollbild') : '')
}
function leave(keepVoice = false) {
  cancel()
  if (game) audio.silence(keepVoice)
  else audio.announcer.stop()
  $('comment').hidden = true
  token++
  game?.dispose?.()
  game = null
  display = null
  acc = 0
  callTime = 0
  touch.className = ''
  hud.hidden = true
  $('turn').hidden = true
  $('tools').hidden = false
  for (const id of ['score', 'call', 'hint', 'tools', 'zones']) $(id).replaceChildren()
}
function show(key, body, first = back, type = 'normal', ranks = []) {
  const reuse = type === 'normal' && display?.type === type ? display : null
  leave(screen === 'play' && ['standing', 'between', 'result', 'tie'].includes(key))
  screen = key
  navBar(first)
  menu.innerHTML = body
  menu.scrollTop = 0
  display = reuse || stage(w, type, P, ranks)
  display.type = type
  display(clock)
}
function sheet(title, body) {
  return `<section class="sheet"><h2>${title}</h2>${body}</section>`
}
function home() {
  const endPractice = screen === 'paused' && training()
  P = []
  cup = null
  playoff = null
  show(
    'home',
    `<section class="home">${logo}${button('play', icon('play') + 'Spielen', 'primary')}${button('training', icon('tennis') + 'Training')}${button('cup', icon('cup') + 'Gesamtturnier')}<div class="row">${button('stats', icon('stats') + 'Statistiken')}${button('settings', icon('gear') + 'Einstellungen')}</div></section>`,
    studio,
  )
  if (endPractice) audio.announcer.after('finale', 'training', 0.24)
}
function participants() {
  show(
    'count',
    sheet(
      mode === 'cup' ? 'Nassfutter Meisterschaft' : 'Wer spielt mit?',
      `<p>Wie viele spielen an diesem Gerät?</p><div class="row">${[2, 3, 4].map((i) => button('count' + i, i + ' Spieler')).join('')}</div>`,
    ),
  )
}
function naming() {
  show(
    'names',
    sheet(
      'Eure Namen',
      `<div class="names">${Array.from({ length: count }, (_, i) => `<input maxlength="12" autocomplete="off" aria-label="Spieler ${i + 1}" placeholder="Spieler ${i + 1}" value="${names[i] || ''}">`).join('')}</div>${button('pick', 'Figuren wählen', 'primary')}`,
    ),
  )
}
function choose() {
  const head = `<div class="pickhead">${names[P.length] || 'Spieler ' + (P.length + 1)} ist dran</div>`
  show(
    'pick',
    head +
      `<div class="picklist">${cast
        .map((a, id) => {
          const who = P.find((p) => p.id === id)
          return `<button style="--c:${a.color}" data-do="cast${id}" ${who ? 'disabled' : ''}>${a.name}${who ? '<small>' + short(who) + '</small>' : ''}</button>`
        })
        .join('')}</div>`,
    back,
    'pick',
  )
}
function select() {
  cup = null
  playoff = null
  show(
    'sports',
    `<h2 class="pickhead">${training() ? 'Training' : 'Sport wählen'}</h2><div class="cards">${sports.map((s, i) => `<button class="card" data-do="sport${i}" style="--delay:-${i * 0.43}s;--c:${['#3253c7', '#009b7a', '#049bcb', '#d85130', '#962e89'][i]}"><span class="art">${icon(s.key)}</span><b>${s.name}</b><small>${training() ? 'Solo · Training' : '2–4 · ' + s.time}</small><span>${s.desc}</span></button>`).join('')}</div>`,
  )
}
function options() {
  const modes = training() ? sport.training : sport.options
  const tennis = sport.key === 'tennis' && count === 4
  show(
    'options',
    sheet(
      sport.name,
      `<p>${training() ? 'Wähle eine Übung' : sport.desc}</p><div class="row">${modes.map((v, i) => button('opt' + i, v, i === option ? 'active' : '')).join('')}</div>${tennis ? '<div class="row">' + button('double', 'Doppel', doubles ? 'active' : '') + button('single', 'Einzelturnier', !doubles ? 'active' : '') + '</div>' : ''}${button('begin', 'Weiter', 'primary')}`,
    ),
  )
}
function settings() {
  show(
    'settings',
    sheet(
      'Einstellungen',
      `<div class="controls">
<div class="setting">Musik ${button('music', prefs.music ? 'Ein' : 'Aus')}</div>
<div class="setting">Geräusche ${button('fx', prefs.sound ? 'Ein' : 'Aus')}</div>
<div class="setting">Kommentar ${button('voice', ['Aus', 'Nur Rufe', 'Bissig'][prefs.voice])}</div>
<div class="setting">Untertitel ${button('captions', prefs.captions ? 'Ein' : 'Aus')}</div>
<label class="setting volume">Stimme <input id="level" type="range" min="0" max="100" value="${prefs.level}" aria-label="Lautstärke der Stimme"></label>
<div class="setting">Grafik ${button('quality', ['Sparsam', 'Normal', 'Hoch'][prefs.q])}</div>
</div>
<div class="row">${button('sampleVoice', 'Hörprobe', 'primary')}${button('keys', 'Tastaturbelegung')}</div>
<output id="sample" class="small" aria-live="polite">${voiceHint()}</output>`,
    ),
  )
}
function statistics() {
  show(
    'stats',
    sheet(
      'Statistiken',
      `<div class="row">${cast.map((a, i) => button('stat' + i, a.name, i === pickStat ? 'active' : '')).join('')}</div><div class="table">${Object.entries(
        labels,
      )
        .map(
          ([k, l]) => `<div class="setting">${l}<b>${Number(stats[pickStat]?.[k]) || 0}</b></div>`,
        )
        .join(
          '',
        )}</div>${stored ? '' : '<small>Speicher gesperrt. Werte gelten für diese Sitzung.</small>'}${button('confirm', 'Alle Statistiken zurücksetzen')}`,
    ),
  )
}
function begin() {
  pairs = playoff ? [playoff] : bracket(count, sport.key, doubles)
  roundIndex = 0
  values = P.map(() => 0)
  duels = []
  intro()
}
function intro() {
  active = pairs[roundIndex].map((i) => P[i])
  const title = playoff ? 'Bowling-Stechen' : training() ? sport.training[option] : sport.name
  matchTitle = active.map(short).join(' · ')
  if (sport.key === 'boxing' && count === 4)
    matchTitle = ['Halbfinal 1', 'Halbfinal 2', 'Platz 3', 'Final'][roundIndex] + ' · ' + matchTitle
  const tip = training()
    ? [
        'Triff die Pins. Das Training läuft bis zur Pause.',
        'Mit «Gleicher Ball» übst du dasselbe Zuspiel.',
        'Teste Distanz und Präzision ohne Gegenspieler.',
        'Je höher du wischst, desto höher fliegt der Ball.',
        'Übe links. Bei der Reaktion die angezeigte Bewegung ausführen.',
      ][sports.indexOf(sport)]
    : sport.tip
  const how = training()
    ? [
        sport.how,
        'Beim grünen Ring zum Gegner wischen. Der gelbe Kreis ist dein Ziel.',
        sport.how,
        'Die Maschine wirft automatisch. Bei Grün in die gewünschte Richtung wischen.',
        sport.how,
      ][sports.indexOf(sport)]
    : sport.how
  const zones =
    sport.key === 'tennis' && active.length === 4
      ? 'Oben spielen ' +
        short(active[0]) +
        ' und ' +
        short(active[1]) +
        ', unten ' +
        short(active[2]) +
        ' und ' +
        short(active[3]) +
        '. '
      : ''
  show(
    'intro',
    `<section class="options"><h2>${title}</h2><h3>${matchTitle}</h3><div class="gesture ${sport.key}"></div><p>${zones}${how}</p><p class="small">${playoff ? 'Ein Wurf pro Person. Wer die meisten Pins trifft, gewinnt.' : tip}</p>${button('start', training() ? 'Übung starten' : 'Spiel starten', 'primary')}</section>`,
    round('home', 'back', 'Hauptmenü'),
  )
  audio.announcer.prepare(sport.key)
  if (playoff) audio.announcer.say('finale', 'tiebreak', { priority: 2 })
}
function flash(message, seconds = 1.15) {
  $('call').textContent = message
  callTime = seconds
}
function score(parts, hint = '', zones = [], focus = -1) {
  html($('score'), parts.map((s, i) => `<span>${s}</span>`).join(''))
  if ($('hint').textContent !== hint) $('hint').textContent = hint
  html(
    $('zones'),
    zones
      .map(
        (i) =>
          `<b${i === focus ? ' class="next"' : ''} style="--c:${cast[active[i].id].color}">${short(active[i])}</b>`,
      )
      .join(''),
  )
}
async function start() {
  leave()
  const mine = token
  screen = 'loading'
  menu.innerHTML = sheet(sport.name, 'Arena wird vorbereitet …')
  try {
    const module = await import('./sports/' + sport.key + '.js')
    if (mine !== token) return
    w.reset()
    menu.innerHTML = ''
    hud.dataset.sport = sport.key
    audio.silence()
    audio.announcer.reset()
    game = module.create({
      w,
      P: active,
      elimination: count === 4,
      option,
      training: training(),
      cup: !!cup,
      tie: !!playoff,
      flash,
      score,
      tools: $('tools'),
      sound: (k, pan) => {
        if (k === 'tennis') audio.announcer.stop()
        w.react(k)
        audio.play(k, pan)
      },
      say: (event, options) => audio.announcer.say(sport.key, event, options),
      stat: (i, k, n) => {
        if (!training() && !playoff) stat(active[i].id, k, n)
      },
      done: (v, description) => {
        if (mine === token) finish(v, description)
      },
    })
    resume()
  } catch (e) {
    console.error(e)
    show(
      'error',
      sheet(
        'Arena nicht verfügbar',
        '<p>Prüfe die lokalen Spieldateien.</p>' + button('start', 'Erneut versuchen'),
      ),
      studio,
    )
  }
}
function pause() {
  if (screen !== 'play') return
  cancel()
  screen = 'paused'
  touch.className = ''
  hud.hidden = true
  audio.silence()
  game.pause?.()
  menu.innerHTML = sheet(
    'Pause',
    `<p>${sport.how}</p>${button('resume', 'Weiterspielen', 'primary')}<div class="row">${mode === 'cup' ? '' : button('switch', 'Sportart wechseln')}${button('home', training() ? 'Training beenden' : 'Hauptmenü')}</div>`,
  )
  navBar(studio)
}
function resume() {
  screen = 'play'
  menu.innerHTML = ''
  nav.className = 'inplay'
  nav.innerHTML = round('pause', 'pause', 'Pause')
  touch.className = 'on'
  hud.hidden = false
  audio.enter(sport.key)
  game.resume?.()
  rotate()
}
function rotate() {
  w.resize(prefs.q)
  const vertical = innerHeight > innerWidth
  if (vertical) pause()
  $('turn').hidden = !(vertical && game)
}
function ranking(v, details, ids = P.map((_, i) => i)) {
  const r = places(v)
  return (
    '<div class="rows">' +
    ids
      .map((id, i) => ({ id, i }))
      .sort((a, b) => r[a.i] - r[b.i])
      .map(
        ({ id, i }, j) =>
          `<div class="line" style="--c:${cast[P[id].id].color};--delay:${j * 0.14}s"><span>${r[i] + 1}. ${P[id].name}</span><b>${details[i]}</b></div>`,
      )
      .join('') +
    '</div>'
  )
}
function finish(v, description) {
  if (screen !== 'play') return
  const ids = pairs[roundIndex],
    r = places(v)
  if (playoff) {
    const winners = ids.filter((id, i) => !r[i])
    if (winners.length > 1) {
      playoff = winners
      return show(
        'tie',
        sheet(
          'Erneut gleichauf',
          ranking(v, v, ids) + button('begin', 'Stechen wiederholen', 'primary'),
        ),
        studio,
      )
    }
    return finalCup(winners[0])
  }
  ids.forEach((id, i) => {
    const player = P[id].id,
      win = r[i] === 0 && v.some((x) => x < v[i])
    stat(player, 'played')
    if (win) {
      stat(player, 'wins')
      if (['tennis', 'boxing'].includes(sport.key)) stat(player, sport.key)
    } else if (r[i] > 0) stat(player, 'losses')
    values[id] += pairs.length === 1 ? v[i] : win ? 3 : r[i] === 0 ? 1 : 0
  })
  if (sport.key === 'boxing' && count === 4) {
    const first = v[0] > v[1] ? 0 : 1
    duels.push([ids[first], ids[1 - first]])
    if (roundIndex === 1) pairs.push([duels[0][1], duels[1][1]], [duels[0][0], duels[1][0]])
    if (roundIndex === 3) [...duels[3], ...duels[2]].forEach((id, i) => (values[id] = 4 - i))
  }

  if (++roundIndex < pairs.length) {
    const next = pairs[roundIndex].map((i) => short(P[i])).join(' · ')
    return show(
      'between',
      sheet(
        description,
        ranking(v, v, ids) + `<p>Danach spielen ${next}</p>${button('next', 'Weiter', 'primary')}`,
      ),
      studio,
    )
  }
  if (cup) {
    const points = award(values),
      ranks = places(values)
    points.forEach((v, i) => {
      cup.points[i] += v
      if (!ranks[i]) cup.wins[i]++
    })
    cup.history.push({ sport: sport.name, points })
    cup.index++
    const next = sports[cup.index]
    const results = ranking(
      values,
      points.map((p, i) => number(Math.abs(values[i])) + '  ·  +' + number(p)),
    )
    const table = ranking(
      totals(cup.points, cup.wins),
      cup.points.map((p) => number(p) + ' Pkt.'),
    )
    return show(
      'standing',
      sheet(
        sport.name + ' · Ergebnis',
        results +
          '<h3>Meisterschaft</h3>' +
          table +
          button('advance', next ? 'Weiter zu ' + next.name : 'Gesamtwertung', 'primary'),
      ),
      studio,
    )
  }
  result(
    values,
    values.map((x) => number(Math.abs(x))),
    pairs.length > 1 ? sport.name + ' · Turnier' : description,
  )
}
function result(v, details, title) {
  const r = places(v),
    top = r.indexOf(0)
  show(
    'result',
    `<section class="result"><h2>${title}</h2>${ranking(v, details)}${cup ? '<details><summary>Alle fünf Wertungen</summary>' + cup.history.map((a) => '<div class="setting">' + a.sport + '<b>' + a.points.map(number).join(' / ') + '</b></div>').join('') + '<small>' + P.map(short).join(' / ') + '</small></details>' : ''}<p class="small">${doubles ? 'Sieg im Doppel' : r.filter((x) => !x).length > 1 ? 'Geteilter Sieg' : cast[P[top].id].win}</p><div class="row">${button('again', 'Revanche', 'primary')}${button('switch', 'Sportart wechseln')}${button('home', 'Hauptmenü')}</div></section>`,
    studio,
    'podium',
    r,
  )
  audio.play('victory')
  let event = ['martin', 'diana', 'lara', 'ted'][P[top].id]
  if (cup) event = 'cup'
  else if (doubles) event = 'team'
  else if (r.filter((x) => !x).length > 1) event = 'tie'
  else if (P[top].name !== cast[P[top].id].name) event = 'win'
  const headToHead =
    !cup && P.length === 2 && r[0] !== r[1] && P.every((p) => p.name === cast[p.id].name)
  const rival = headToHead ? 'duel' + P[top].id + P[1 - top].id : undefined
  audio.announcer.after('finale', event, 1.1, rival)
}
function finalCup(winner) {
  const v = totals(cup.points, cup.wins)
  if (winner !== undefined) v[winner] += 0.5
  stat(P[v.indexOf(Math.max(...v))].id, 'cups')
  result(
    v,
    cup.points.map(
      (p, i) => number(p) + ' Pkt. · ' + cup.wins[i] + (cup.wins[i] === 1 ? ' Sieg' : ' Siege'),
    ),
    'Nassfutter Meisterschaft',
  )
}
function advance() {
  if (cup.index === sports.length) {
    const ranks = places(totals(cup.points, cup.wins))
    playoff = P.map((_, i) => i).filter((i) => !ranks[i])
    if (playoff.length === 1) return finalCup()
    sport = sports[0]
  } else sport = sports[cup.index]
  option = 0
  doubles = false
  begin()
}
function championship() {
  mode = 'cup'
  playoff = null
  cup = { index: 0, history: [], points: P.map(() => 0), wins: P.map(() => 0) }
  advance()
}
function goBack() {
  if (screen === 'play') return pause()
  if (screen === 'paused') return resume()
  if (screen === 'names' && !training()) return participants()
  if (screen === 'pick') {
    if (P.length) {
      P.pop()
      return choose()
    }
    return naming()
  }
  if (screen === 'sports') {
    P.pop()
    return choose()
  }
  if (screen === 'options') return select()
  if (screen === 'confirm') return statistics()
  if (screen === 'keys') return settings()
  if (screen !== 'title') home()
}
const actions = {
  home,
  back: goBack,
  keys: () =>
    show(
      'keys',
      sheet(
        'Tastatur',
        `<p>Links A S D F G · Rechts J K L Ö H</p><p>Beim Doppel kommen unten Q W E R T und Y U I O P dazu.</p><p class="small">D und L schlagen gerade. Die Nachbartasten lenken zur Seite. Zum Ausholen länger drücken. Beim Baseball wirft D, L schlägt.</p><p class="small">Beim Boxen liegen Deckung, Haken, Gerade, Aufwärtshaken und Ausweichen in dieser Reihenfolge. Esc pausiert.</p>${button('settings', 'Verstanden', 'primary')}`,
      ),
    ),
  play: () => {
    mode = 'play'
    participants()
  },
  cup: () => {
    mode = 'cup'
    participants()
  },
  training: () => {
    mode = 'training'
    count = 1
    naming()
  },
  pick: () => {
    names = [...menu.querySelectorAll('input')].map((e) => clean(e.value))
    P = []
    choose()
  },
  double: () => {
    doubles = true
    options()
  },
  single: () => {
    doubles = false
    options()
  },
  begin,
  start,
  pause,
  resume,
  next: intro,
  advance,
  switch: () => {
    if (!training()) mode = 'play'
    select()
  },
  again: () => (cup ? championship() : begin()),
  stats: statistics,
  settings,
  confirm: () =>
    show(
      'confirm',
      sheet(
        'Wirklich löschen?',
        '<p>Alle Werte der vier Figuren werden gelöscht.</p><div class="row">' +
          button('stats', 'Abbrechen') +
          button('clear', 'Ja, löschen') +
          '</div>',
      ),
    ),
  clear: () => {
    stats = {}
    stored = save('stats', stats)
    statistics()
  },
  full: async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {}
  },
}
document.addEventListener('click', (e) => {
  const id = e.target.closest('[data-do]')?.dataset.do
  if (!id) return
  audio.unlock()
  if (id === 'sampleVoice') {
    if (!audio.announcer.enabled || !audio.ctx) {
      $('sample').textContent = audio.ctx ? voiceHint() : 'Audio ist hier nicht verfügbar.'
      return
    }
    audio.announcer.preview()
    return
  }
  audio.play(id.startsWith('cast') || id.startsWith('sport') ? 'select' : 'click')
  if (actions[id]) return actions[id]()
  const i = Number(id.at(-1))
  if (id.startsWith('count')) {
    count = i
    naming()
  } else if (id.startsWith('cast')) {
    if (P.some((p) => p.id === i)) return
    P.push({ id: i, name: names[P.length] || cast[i].name, color: cast[i].color })
    if (P.length < count) choose()
    else if (mode === 'cup') championship()
    else select()
  } else if (id.startsWith('sport')) {
    sport = sports[i]
    option = !training() && [0, 3].includes(i) ? 1 : 0
    doubles = i === 1 && count === 4
    options()
  } else if (id.startsWith('opt')) {
    option = i
    options()
  } else if (id.startsWith('stat')) {
    pickStat = i
    statistics()
  } else if (['music', 'fx', 'quality', 'sound', 'voice', 'captions'].includes(id)) {
    if (id === 'quality') {
      prefs.q = (prefs.q + 1) % 3
      w.resize(prefs.q)
    }
    if (id === 'music') prefs.music = !prefs.music
    if (id === 'fx') prefs.sound = !prefs.sound
    if (id === 'voice') prefs.voice = (prefs.voice + 1) % 3
    if (id === 'captions') prefs.captions = !prefs.captions
    if (id === 'sound') {
      prefs.muted = audible()
      if (!prefs.muted && !prefs.music && !prefs.sound && (!prefs.voice || !prefs.level))
        prefs.sound = prefs.music = true
    }
    if (['music', 'fx', 'voice'].includes(id)) prefs.muted = false
    audio.update()
    save('options', prefs)
    if (screen === 'settings') settings()
    else nav.querySelector('[data-do=sound]').innerHTML = icon(audible() ? 'sound' : 'mute')
  }
})
document.addEventListener('input', (e) => {
  if (e.target.id !== 'level') return
  prefs.level = +e.target.value
  audio.update()
  if (!audio.announcer.active.size) $('sample').textContent = voiceHint()
  nav.querySelector('[data-do=sound]').innerHTML = icon(audible() ? 'sound' : 'mute')
  save('options', prefs)
})
const cancel = input(
  touch,
  (type, s) => {
    if (screen === 'play') game.input(type, s)
  },
  goBack,
  () => audio.unlock(),
)
function frame(now) {
  const dt = Math.min(0.1, (now - prev) / 1000 || 0)
  prev = now
  if (screen !== 'paused' && !document.hidden) {
    clock += dt
    if (screen === 'play') {
      acc += dt
      while (acc >= 1 / 120 && screen === 'play') {
        acc -= 1 / 120
        game.step(1 / 120)
      }
      if (callTime > 0 && (callTime -= dt) <= 0) $('call').textContent = ''
      if (screen === 'play') game.draw?.(dt)
    } else display?.(clock)
    w.draw(dt, clock)
    audio.step(
      ['title', 'home', 'pick', 'sports', 'settings', 'names', 'count', 'options'].includes(screen),
    )
  }
  requestAnimationFrame(frame)
}
async function init() {
  try {
    w = new World($('world'), prefs.q)
    await MT.faces.ready
    show(
      'title',
      `<section class="hero">${logo}${button('home', icon('play') + 'Starten', 'primary')}</section>`,
      studio,
      'title',
    )
    window.addEventListener('resize', rotate)
    window.addEventListener('blur', () => {
      pause()
      audio.announcer.stop()
    })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pause()
        audio.silence()
        audio.ctx?.suspend()
      } else audio.ctx?.resume().catch(() => {})
    })
    requestAnimationFrame(frame)
  } catch (e) {
    console.error(e)
    menu.innerHTML = sheet(
      'Spielstart nicht möglich',
      '<p>Dieses Spiel braucht WebGL 2 und die lokalen Spieldateien. Aktiviere die Grafikbeschleunigung und lade die Seite neu.</p>' +
        studio,
    )
  }
}
init()

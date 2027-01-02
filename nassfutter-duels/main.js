import { games } from './games/catalog.js'
import { actor, names } from './characters/actors.js'
import { stage } from './characters/ceremony.js'
import { say } from './characters/comments.js'
import { read, save, award } from './core/storage.js'
import { Engine } from './core/engine.js'
import { AudioBus } from './core/audio.js'
import { loadImage } from './core/paint.js'

const $ = (s) => document.querySelector(s),
  data = read(),
  audio = new AudioBus(data.audio)
const dialog = $('#sheet'),
  arena = $('#arena'),
  play = $('#play')
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const label = (p) => data.names[p] || names[data.chars[p]]
const art = (i) =>
  `<span class="art" style="background-image:url(assets/cards${i < 6 ? 'A' : i < 12 ? 'B' : 'C'}.webp);${i === 12 ? 'background-size:cover' : 'background-position:' + (i % 2) * 100 + '% ' + Math.floor((i % 6) / 2) * 50 + '%'}"></span>`
const figure = (id, p, pose) =>
  `<canvas width="270" height="238" data-id="${id}" data-p="${p}" data-pose="${pose}"></canvas>`
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let figures = [],
  current,
  level,
  first,
  scroll = 0
function show(content, buttons, cancel) {
  audio.dialogue.stop()
  dialog.innerHTML =
    content +
    '<div class="buttons">' +
    buttons.map(([title], i) => `<button class="${i ? '' : 'primary'}">${title}</button>`).join('') +
    '</div>'
  dialog.querySelectorAll('.buttons button').forEach((b, i) => (b.onclick = buttons[i][1]))
  dialog.oncancel = (e) => {
    e.preventDefault()
    cancel?.()
  }
  figures = [...dialog.querySelectorAll('canvas[data-id]')]
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function close() {
  audio.dialogue.stop()
  figures = []
  dialog.close()
}
function menuFrame(t) {
  for (const cv of figures) {
    const c = cv.getContext('2d'),
      { id, p, pose } = cv.dataset
    c.clearRect(0, 0, 270, 238)
    c.lineCap = c.lineJoin = 'round'
    const track = (cv.track ??= {})
    const ceremony = cv.closest('.actors') !== null
    const energy = audio.dialogue.energy(+id)
    const speaking = !!audio.dialogue.source && audio.dialogue.line.id === +id
    cv.parentElement.classList.toggle('speaking', speaking)
    if (ceremony) stage(c, +p, pose, t - (track.start ?? t), reduced.matches)
    actor(c, +id, +p, 135, ceremony ? 125 : 120, ceremony ? 1.35 : 1.48, t, pose, '', {
      track,
      ceremony,
      energy,
      reduced: reduced.matches,
    })
  }
}
const engine = new Engine($('#field'), audio, pause, menuFrame)
document.addEventListener(
  'click',
  (e) => {
    audio.unlock()
    if (e.target.closest('button')) audio.fx('menu', 0.48)
  },
  true,
)
const total = () =>
  `<div class="total"><b class="p0">${data.score[0]}</b>·<b class="p1">${data.score[1]}</b></div>`
function scores() {
  const who = (p) =>
    `<button class="who p${p}" aria-label="Spieler ${p + 1} ändern"><i class="face" style="background-position:${(data.chars[p] % 2) * 100}% ${Math.floor(data.chars[p] / 2) * 100}%"></i><span><small>Spieler ${p + 1}</small>${escape(label(p))}</span></button>`
  $('#scores').innerHTML = who(0) + total() + who(1)
  document.querySelectorAll('.who').forEach((b, p) => (b.onclick = () => choose(p)))
}
function choose(p) {
  let chosen = data.chars[p]
  show(
    `<h2>Spieler ${p + 1}</h2><div class="choices p${p}">${names.map((n, i) => `<button data-choice="${i}" aria-pressed="${chosen === i}" ${data.chars[1 - p] === i ? 'disabled' : ''}>${figure(i, p, chosen === i ? 'joy' : 'idle')}${n}</button>`).join('')}</div><p class="note">${say(chosen, 2)}</p><label>Dein Name<input maxlength="14" autocomplete="off" id="nickname" placeholder="${names[chosen]}" value="${escape(data.names[p])}"></label>`,
    [
      [
        'Übernehmen',
        () => {
          data.chars[p] = chosen
          data.names[p] = $('#nickname').value.trim()
          save(data)
          scores()
          close()
        },
      ],
      ['Zurück', close],
    ],
    close,
  )
  audio.dialogue.speak([[chosen, $('.note').textContent]])
  const buttons = [...dialog.querySelectorAll('[data-choice]')]
  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        chosen = i
        if (i === 3) audio.fx('cat')
        else audio.voice(i)
        $('.note').textContent = say(i, 2)
        audio.dialogue.speak([[i, $('.note').textContent]], 0.26)
        $('#nickname').placeholder = names[i]
        buttons.forEach((el, j) => {
          el.setAttribute('aria-pressed', j === chosen)
          figures[j].dataset.pose = j === chosen ? 'joy' : 'idle'
        })
      }),
  )
}
function settings() {
  if (!audio.ctx && !audio.dialogue.mediaOnly) {
    show(
      '<h2>Einstellungen</h2><p>In diesem Browser ist kein Ton verfügbar. Die Kommentare bleiben als Text sichtbar.</p>',
      [['Fertig', close]],
      close,
    )
    return
  }
  const labels = {
    master: 'Gesamt',
    music: 'Musik',
    fx: 'Effekte',
    voice: 'Figuren',
    speech: 'Sprachkommentare',
    mute: 'Stumm',
  }
  if (audio.dialogue.mediaOnly) {
    delete labels.fx
    delete labels.music
  }
  show(
    `<h2>Einstellungen</h2>${audio.dialogue.mediaOnly ? '<p>Dieser Browser spielt nur die Sprachkommentare ab.</p>' : ''}${Object.entries(
      labels,
    )
      .map(
        ([k, v]) =>
          `<label>${v}<input name="${k}" ${typeof data.audio[k] === 'boolean' ? 'type="checkbox" ' + (data.audio[k] ? 'checked' : '') : 'type="range" value="' + data.audio[k] + '"'}></label>`,
      )
      .join('')}<button id="listen">Stimmprobe</button><p id="sample" aria-live="polite"></p>
      <p>Spieler 1 sitzt unten, Spieler 2 oben. Die farbige Leiste zeigt den nächsten Zug.</p>`,
    [['Fertig', close]],
    close,
  )
  let next = data.chars[0],
    played = false
  const listen = $('#listen')
  const update = () => {
    listen.disabled = !data.audio.speech || data.audio.mute || !data.audio.master || !data.audio.voice
    listen.textContent = (played ? 'Nächste Stimme · ' : 'Stimmprobe · ') + names[next]
    if (listen.disabled) $('#sample').textContent = ''
  }
  listen.onclick = () => {
    const text = say(next, 2)
    $('#sample').textContent = names[next] + ' · «' + text + '»'
    audio.dialogue.speak([[next, text]])
    played = true
    next = (next + 1) % 4
    update()
  }
  update()
  dialog.querySelectorAll('input').forEach(
    (el) =>
      (el.oninput = () => {
        data.audio[el.name] = el.type === 'checkbox' ? el.checked : +el.value
        audio.mix()
        save(data)
        if (el.name === 'mute' && !el.checked) audio.foley.prepare(audio.scene)
        if (el.name === 'voice' && !audio.dialogue.source) audio.voice(data.chars[0])
        update()
      }),
  )
}
function preview(g) {
  const id = data.chars[data.first]
  const note = say(id, 4, g.i)
  show(
    art(g.i) +
      `<h2>${g.name}</h2><p>${g.rules}</p>
 <div class="tutorial"><i class="tip ${['Wählen', 'Tippen'].includes(g.gesture) ? '' : 'drag'}"></i>${g.hint} · ${g.live ? 'gleichzeitig' : 'abwechselnd'}</div>
 ${g.levels.length > 1 ? `<label>Schauplatz<select id="place">${g.levels.map((n, i) => `<option value="${i}">${n}</option>`).join('')}</select></label>` : `<p>${g.levels[0]}</p>`}
 <p class="note">${names[id]} · «${note}»</p>
 <details><summary>Tastatur &amp; Maus</summary>Unten mit WASD und Leertaste, oben mit Pfeiltasten und Enter. Beim Ziehen die Aktionstaste halten. Die Maus bedient die berührte Seite oder den aktiven Zug. Esc pausiert.</details>`,
    [
      ['Spiel starten', () => start(g, +($('#place')?.value || 0))],
      ['Zurück', close],
    ],
    close,
  )
  audio.dialogue.speak([[id, note]])
}
function home() {
  cup = null
  close()
  engine.stop()
  play.hidden = true
  arena.hidden = false
  scores()
  window.scrollTo(0, scroll)
}
function reset() {
  const cancel = engine.game ? () => renderResult(engine.game.receipt) : close
  show(
    '<h2>Neue Begegnung?</h2><p>Die Punkte beider Plätze werden zurückgesetzt. Figuren und Namen bleiben erhalten.</p>',
    [
      [
        'Punkte zurücksetzen',
        () => {
          data.score = [0, 0]
          data.first = 0
          save(data)
          if (engine.game) home()
          else {
            scores()
            close()
          }
        },
      ],
      ['Zurück', cancel],
    ],
    cancel,
  )
}
let cup = null
function nextDiscipline() {
  if (!cup.pool.length) cup.pool = games.filter(g => g !== current)
  const [g] = cup.pool.splice(Math.floor(Math.random() * cup.pool.length), 1)
  start(g, Math.floor(Math.random() * g.levels.length))
}
function tournament() {
  cup = { pool: games.slice(), wins: [0, 0] }
  nextDiscipline()
}
function random() {
  const list = games.filter((g) => g !== current)
  const g = list[Math.floor(Math.random() * list.length)]
  start(g, Math.floor(Math.random() * g.levels.length))
}
async function start(g, l = 0, replay = null) {
  if (!arena.hidden) scroll = window.scrollY
  close()
  arena.hidden = true
  play.hidden = false
  current = g
  level = l
  first = data.first
  try {
    await engine.start({
      meta: g,
      level,
      first,
      replayData: replay,
      ids: data.chars.slice(),
      labels: [label(0), label(1)],
      complete: result,
    })
  } catch (e) {
    console.error(e)
    show(
      '<h2>Spiel konnte nicht laden</h2>',
      [
        ['Erneut versuchen', () => start(g, l)],
        ['Zur Arena', home],
      ],
      home,
    )
  }
}
function pause() {
  if (!engine.pause()) return
  const resume = () => {
    close()
    engine.resume()
  }
  show(
    `<h2>Pause · ${current.name}</h2><p>${current.rules}</p><p class="note">${current.levels[level]}</p>`,
    [
      ['Weiterspielen', resume],
      ['Abbrechen und zur Arena', home],
    ],
    resume,
  )
}
function result(receipt) {
  if (!engine.game || engine.game.receipt) return
  engine.input.clear()
  const { winner } = receipt
  engine.game.receipt = receipt
  if (cup && winner >= 0) cup.wins[winner]++
  award(data, winner)
  data.first = 1 - first
  save(data)
  audio.change(-1)
  audio.fx(winner < 0 ? 'draw' : 'win')
  if (winner >= 0 && data.chars.includes(3)) audio.fx(data.chars[winner] === 3 ? 'catWin' : 'catLoss', 0.75)
  if (winner >= 0 && !data.audio.speech) audio.voice(data.chars[winner])
  const closeGame = Math.abs(receipt.score[0] - receipt.score[1]) <= 1
  receipt.lines = data.chars.map((id, p) =>
    say(id, winner < 0 || (closeGame && winner === p) ? 3 : winner === p ? 0 : 1),
  )
  renderResult(receipt)
  const order = winner < 0 ? [first, 1 - first] : [winner, 1 - winner]
  audio.dialogue.speak(
    order.map((p) => [data.chars[p], receipt.lines[p]]),
    0.64,
  )
}
function renderResult({ winner, score, stat, replay, reveal, lines }) {
  const champion = cup?.wins.indexOf(3) ?? -1
  const title = champion >= 0 ? escape(label(champion)) + ' gewinnt das Turnier!' : winner < 0 ? 'Unentschieden' : escape(label(winner)) + ' gewinnt!'
  const panels = data.chars.map((id, p) => {
    const state = winner < 0 ? 'surprise' : winner === p ? 'win' : 'loss'
    const content =
      figure(id, p, state) +
      '<span>' +
      escape(label(p)) +
      ' · ' +
      score[p] +
      '</span><small>«' +
      lines[p] +
      '»</small>'
    if (!audio.dialogue.enabled) return `<div class="podium p${p} ${state}">${content}</div>`
    return `<button type="button" class="podium p${p} ${state}" data-speaker="${p}" aria-label="${names[id]} nochmals hören. ${lines[p]}">${content}</button>`
  })
  show(
    `<small class="venue">${current.name} · ${current.levels[level]}</small><h2>${title}</h2>
 <div class="actors">${panels.join('')}</div>
 <p>${escape(stat)}</p>${reveal || ''}${cup ? '<h3>Turnier · ' + cup.wins.join(' : ') + ' · 3 Siege nötig</h3>' : ''}<span>Gesamtstand</span><div style="display:flex;justify-content:center">${total()}</div>`,
    cup ? [
      champion >= 0 ? ['Neues Turnier', tournament] : ['Nächste Disziplin', nextDiscipline],
      [champion >= 0 ? 'Zur Arena' : 'Turnier abbrechen', home],
    ] : [
      ['Revanche', () => start(current, level, replay)],
      ['Zur Arena', home],
      ['Zufallsspiel', random],
      ['Begegnung beenden', reset],
    ],
    home,
  )
  for (const b of dialog.querySelectorAll('[data-speaker]'))
    b.onclick = () => {
      const p = +b.dataset.speaker
      audio.dialogue.speak([[data.chars[p], lines[p]]])
    }
}
await Promise.all(['cast', 'victory', 'defeat', 'shock'].map((k) => loadImage(k, 'assets/' + k + '.webp')))
scores()
for (const g of games) {
  const b = document.createElement('button')
  b.className = 'card'
  b.dataset.game = g.id
  b.innerHTML =
    art(g.i).replace('</span>', `<em>${g.theme}</em></span>`) +
    `<strong>${g.name}</strong><small><b>${g.gesture}</b>${g.duration}</small>`
  b.onclick = () => preview(g)
  $('#cards').append(b)
}
$('#settings').onclick = settings
$('#reset').onclick = reset
$('#random').onclick = random
$('#cup').onclick = tournament
document.querySelectorAll('.pause').forEach((b) => (b.onclick = pause))

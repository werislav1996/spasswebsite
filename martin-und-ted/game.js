;(() => {
  const {
    $,
    icon,
    worlds,
    skills,
    games,
    open,
    total,
    count,
    percent,
    clamp,
    Adventure,
    fresh,
    Stage,
    Score,
    Mini,
  } = MT
  const prefix = 'tedland.v1.'
  let memoryOnly = false
  const protectedSlots = new Set()
  function read(key, alt) {
    try {
      return JSON.parse(localStorage.getItem(prefix + key)) ?? alt
    } catch {
      memoryOnly = true
      return alt
    }
  }
  function store(key, value) {
    if (protectedSlots.has(key)) return
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value))
    } catch {
      memoryOnly = true
    }
  }
  function loadSlot(i) {
    const key = 'slot' + i
    try {
      const original = localStorage.getItem(prefix + key)
      if (original === null || original === 'null') return null
      let raw = null
      try {
        raw = JSON.parse(original)
      } catch {
        /* Preserve malformed text before offering a new game. */
      }
      const restored = MT.restore(raw)
      if (!restored || raw.version === 1) {
        try {
          const backup = prefix + key + '.before2'
          if (localStorage.getItem(backup) === null || localStorage.getItem(backup) === 'null')
            localStorage.setItem(backup, original)
        } catch {
          protectedSlots.add(key)
          memoryOnly = true
        }
      }
      return restored
    } catch {
      protectedSlots.add(key)
      memoryOnly = true
      return null
    }
  }
  const slots = [0, 1, 2].map(loadSlot)
  const prefs = { music: true, mute: false, quality: 1, invert: false, ...read('prefs', {}) }
  if (![0, 1, 2].includes(prefs.quality)) prefs.quality = 1
  const last = read('last', 0)
  let slot = [0, 1, 2].includes(last) ? last : 0,
    mode = 'menu',
    a,
    selected = 0,
    frames = 0,
    now = 0,
    stamp = 0,
    lastSave = 0,
    run = 0,
    mini,
    gameIndex,
    gameSlot,
    miniBack,
    dialog = [],
    afterTalk,
    pickTime = 0,
    hintTime = 0,
    areaTime = 0,
    startAction,
    testSkill = -1
  const sound = new Score(prefs),
    touchInput = matchMedia('(pointer:coarse)'),
    overlay = $('overlay'),
    canvas = $('view')
  let stage
  try {
    stage = new Stage(canvas)
  } catch (err) {
    $('boot').innerHTML = 'WebGL 2 wird benötigt.<br>Bitte aktiviere die Grafikbeschleunigung.'
    throw err
  }
  stage.quality = prefs.quality
  stage.resize()
  const keys = new Set(),
    pad = { x: 0, z: 0 },
    joy = { x: 0, z: 0 },
    gamepadKeys = new Set()
  const keyboard = {
    Space: 'jump',
    KeyE: 'use',
    KeyC: 'crouch',
    ShiftLeft: 'run',
    ShiftRight: 'run',
    KeyR: 'radar',
    KeyT: 'split',
    KeyG: 'join',
    KeyH: 'follow',
    KeyQ: 'next',
    KeyF: 'attack',
    KeyX: 'dash',
    KeyJ: 'throw',
    KeyZ: 'retry',
    KeyV: 'rope',
    KeyB: 'box',
    KeyW: 'up',
    KeyA: 'left',
    KeyS: 'down',
    KeyD: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    Escape: 'pause',
    Tab: 'map',
    Enter: 'ok',
  }
  const time = (t) =>
    Math.floor(t / 3600) +
    ':' +
    String(Math.floor(t / 60) % 60).padStart(2, '0') +
    ':' +
    String(Math.floor(t % 60)).padStart(2, '0')
  const button = (action, text, css = '') =>
    '<button class="pill ' + css + '" data-do="' + action + '">' + text + '</button>'
  const img = (name) => '<img src="../assets/cast/' + name.toLowerCase() + '.webp" alt="">'
  const meter = (k, n, max) =>
    '<span class="meter"><i>' + icon(k) + '</i>' + n + (max ? ' / ' + max : '') + '</span>'
  function save() {
    if (a) {
      slots[slot] = a.save
      store('slot' + slot, a.save)
      store('last', slot)
      $('storage').hidden = !memoryOnly
      lastSave = a.save.time
    }
  }
  function playing() {
    return mode === 'play'
  }
  function setMode(next) {
    mode = next
    if (next !== 'menu') {
      stage.hover = null
      canvas.title = ''
      canvas.style.cursor = ''
      stage.tedGaze = null
    }
    keys.clear()
    pad.x = pad.z = joy.x = joy.z = 0
    selected = 0
    $('garden').hidden = next !== 'menu'
    $('hud').hidden = next !== 'play'
    $('bubble').hidden = next !== 'talk'
    overlay.hidden = !['slots', 'delete', 'album', 'mini', 'result', 'end'].includes(next)
    if (overlay.hidden) overlay.innerHTML = ''
    if (next !== 'talk') {
      stage.talk = null
      sound.stopSpeech()
    }
    if (next !== 'play' && document.pointerLockElement) document.exitPointerLock()
  }
  function home() {
    save()
    a = null
    setMode('menu')
    stage.build()
    canvas.style.filter = ''
    if (!slots[slot]) slot = slots.findIndex(Boolean)
    if (slot < 0) slot = 0
    document.querySelector('[data-do="continue"]').disabled = !slots[slot]
    document.querySelector('[data-do="sound"] i').innerHTML = icon(prefs.mute ? 'mute' : 'sound')
  }
  function slotsPage(action) {
    setMode('slots')
    overlay.innerHTML =
      '<div class="sheet"><h2>' +
      (action === 'new' ? 'Neues Abenteuer' : 'Spielstände') +
      '</h2><div class="slots">' +
      slots
        .map((s, i) => {
          return (
            '<article><h3>Platz ' +
            (i + 1) +
            '</h3><canvas class="camp" aria-label="' +
            ['Lagerfeuer', 'Futternapf', 'Zelt'][i] +
            '"></canvas><div class="stats">' +
            (s
              ? time(s.time) +
                ' · ' +
                percent(s) +
                ' %<br>' +
                total(s, 'can') +
                ' Dosen · ' +
                (s.visited.length - 1) +
                ' Welten<br>' +
                total(s, 'secret') +
                ' Geheimnisse'
              : 'Freier Platz<br>Sonntag im Garten') +
            '</div>' +
            button('slot' + i, s ? 'Fortsetzen' : 'Beginnen', 'primary') +
            (s ? button('delete' + i, 'Löschen', 'minor') : '') +
            '</article>'
          )
        })
        .join('') +
      '</div>' +
      (memoryOnly ? '<p>Speicher blockiert. Fortschritt gilt nur in diesem Tab.</p>' : '') +
      button('home', 'Zurück') +
      '</div>'
  }
  function begin(i) {
    slot = i
    const s = slots[i] || fresh(),
      first = !slots[i]
    const launch = () => {
      setMode('run')
      run = 0
      startAction = () => {
        setMode('play')
        a = new Adventure(s, notify)
        refresh()
        save()
      }
    }
    if (first) talk(MT.intro, launch)
    else launch()
  }
  function talk(lines, after = () => setMode('play')) {
    dialog = lines.slice()
    afterTalk = after
    setMode('talk')
    advance()
  }
  function advance() {
    if (!dialog.length) {
      afterTalk()
      return
    }
    const [name, text] = dialog.shift()
    stage.talk = name
    const known = ['Diana', 'Martin', 'Lara', 'Ted'].includes(name)
    $('bubble').innerHTML =
      '<div class="portrait">' +
      (name === 'Ted'
        ? '<canvas id="talkTed" width="152" height="152" aria-label="Ted"></canvas>'
        : known
          ? img(name)
          : '<canvas id="face" width="152" height="152"></canvas>') +
      '</div><div><h3>' +
      name +
      '</h3><div>' +
      text +
      '</div></div><button data-do="read" aria-label="Weiter">▼</button><button class="skip" data-do="skip">Überspringen</button>'
    if (!known) $('face').dataset.speaker = name
    sound.speak(name, text)
  }
  function face(el, name) {
    const id = a.id,
      role =
        name === MT.journeys[id]?.guest
          ? 'guest'
          : name === worlds[id].boss
            ? 'boss'
            : name === MT.friends[id]
              ? 'friend'
              : 'npc'
    MT.castPortrait(stage, el, id, role, now)
  }
  function notice(id, text, dur = 3) {
    const e = $(id)
    e.textContent = text
    e.classList.remove('on')
    void e.offsetWidth
    e.classList.add('on')
    if (id === 'message') hintTime = now + dur
    else areaTime = now + dur
  }
  function notify(type, x, y) {
    if (type === 'enter') {
      const active = a && a.id === x ? a : null
      if (active) {
        stage.build(active)
        refresh()
      } else
        queueMicrotask(() => {
          if (a) {
            stage.build(a)
            refresh()
          }
        })
      notice('region', worlds[x].title)
      if (a?.map.room) {
        notice('region', a.map.title)
        if (a.map.arena) {
          $('message').classList.remove('on')
          hintTime = 0
        } else notice('message', a.map.instruction, 8)
        return
      }
      const info = skills.filter((s) => s[3] === x).map((s) => s[0] + ' · ' + s[1])
      if (x === 8) info.push('Weltraumproviant · ein zusätzlicher Burger für alle Welten!')
      const touch = touchInput.matches
      const firstGate = touch
        ? 'Zur Windmühle links vom Napf · E am Tor'
        : 'Zur Windmühle links vom Napf · E am Tor · Tab für die Karte'
      notice(
        'message',
        x === 0
          ? total(slots[slot] || fresh(), 'can') < 3
            ? firstGate
            : 'E an den Toren · Reisealbum für die Karte'
          : y
            ? info.join('   /   ')
            : worlds[x].entry,
        6,
      )
    } else if (type === 'dialog') talk(x)
    else if (type === 'finale')
      talk(x, () => {
        save()
        setMode('end')
        sound.play('can')
        overlay.innerHTML =
          '<div class="sheet ending"><h2>Alles Gute, Ted!</h2><p>Die goldene Dose ist wieder da.</p>' +
          button('resume', 'Weiter sammeln', 'primary') +
          button('home', 'Zum Garten') +
          '</div>'
      })
    else if (type === 'home') home()
    else if (type === 'album') album(x)
    else if (type === 'mini') startMini(x, y)
    else if (type === 'photo') {
      stage.draw(now, 0)
      const photo = document.createElement('canvas')
      photo.width = 390
      photo.height = Math.round((390 * canvas.height) / canvas.width)
      photo.getContext('2d').drawImage(canvas, 0, 0, photo.width, photo.height)
      a.record.photo = photo.toDataURL('image/webp', 0.71)
      save()
      sound.play('relic')
      notice('message', 'Foto im Reisealbum gespeichert!')
    } else if (type === 'sound') sound.play(x)
    else if (type === 'toast') notice('message', x)
    else if (type === 'save') save()
    else if (type === 'area') notice('region', x.name, 2)
    else if (type === 'collect') {
      sound.play(x)
      stage.sparkle?.(x)
      refresh()
      pickTime = now + 1.65
      const k = $('pickup')
      k.innerHTML = meter(x, total(a.save, x))
      k.classList.remove('on')
      void k.offsetWidth
      k.classList.add('on')
    } else if (type === 'learned' && testSkill === x) {
      notice('message', 'Geschafft! ' + skills[x][0])
      testSkill = -1
    }
  }
  function refresh() {
    if (!a) return
    $('score').innerHTML = ['can', 'fish', 'cat', 'relic'].map((k) => meter(k, total(a.save, k))).join('')
    $('health').innerHTML =
      '<div class="portrait">' +
      img('Martin') +
      '<canvas id="littleTed" width="96" height="96" aria-label="Ted"></canvas>' +
      '</div>' +
      Array.from(
        { length: a.maxHp },
        (_, i) => '<i style="opacity:' + (i < a.hp ? 1 : 0.27) + '">' + icon('burger') + '</i>',
      ).join('')
    $('ability').innerHTML = a.ted
      ? (a.activeTed ? 'Ted solo' : 'Martin solo') + ' · ' + skills[a.special][0] + ' · G vereint'
      : 'Q · ' + skills[a.special][0]
    const touch = [
      ['jump', '↑'],
      ['attack', '✦'],
      ['ted', 'Ted'],
      ['next', 'Q'],
      ['use', 'E'],
      ['crouch', 'C'],
      ['run', '»'],
    ]
    if (a.has(10)) touch.push(['split', 'T'], ['join', 'G'])
    const html = touch.map(([k, t]) => '<button data-key="' + k + '">' + t + '</button>').join('')
    if ($('pad').dataset.n !== String(touch.length)) {
      $('pad').dataset.n = touch.length
      $('pad').innerHTML = html
    }
  }
  function hud() {
    const q = a.nearest(),
      p = $('prompt')
    const grip = !!(a.p.swing || a.p.climb)
    $('hud').classList.toggle('gripping', grip)
    const wall =
      a.has(3) &&
      a.map.pads.some((tile) => tile.kind === 'climb' && MT.inside(a.p, tile, 0.9) && a.p.y < tile.y)
    let prompt =
      q?.type === 'switch' && !a.record.can2
        ? a.id === 7 ? MT.shiftPrompt(a, q) : q.label + ' · ' + MT.journeys[a.id].lights[1]
        : a.driving
          ? 'E · Absteigen'
          : a.ride
            ? 'E · Aussteigen'
            : wall
              ? 'E halten · Klettern'
              : q
                ? 'E  ·  ' + (q.type === 'guide' ? 'Teamprüfung' : q.label)
                : ''
    if (grip) prompt = ''
    else if ((!q || q.type === 'guide') && a.map.hook && a.has(7) && MT.distance(a.p, a.map.hook) < 7)
      prompt = touchInput.matches
        ? a.special === 7 ? 'Ted halten · Wollfaden' : 'Q · Wollfaden wählen'
        : 'V / RT halten · Wollfaden'
    if (p.textContent !== prompt) p.textContent = prompt
    p.hidden = !prompt
    for (const [name, end] of [
      ['message', hintTime],
      ['region', areaTime],
      ['pickup', pickTime],
    ])
      if (now > end) $(name).classList.remove('on')
    const b = a.boss
    $('enemy').hidden = !b
    const runLine = $('runLine')
    let status = ''
    if (a.timer > 0)
      status =
        MT.journeys[a.id].job +
        ' · ' +
        a.route +
        ' / ' +
        a.map.targets.length +
        ' · ' +
        a.timer.toFixed(1) +
        ' s'
    else if (a.driving) status = 'Hühner · ' + a.route + ' / 3'
    else if (a.id === 2 && !a.map.room && !a.record.can10 && MT.distance(a.p, a.map.islet) < 7)
      status = a.tide < 0.4 ? 'Ebbe · R zum Graben' : 'Flut · Warte auf Ebbe'
    else if (a.map.room && !b && !a.map.vault && a.rings > 0) status = 'Prüfung · ' + a.rings + ' / 3'
    if (runLine.textContent !== status) runLine.textContent = status
    runLine.hidden = !status
    if (b) {
      const html =
        '<b>' +
        worlds[a.id].boss +
        ' · ' +
        b.phase +
        '</b><span>' +
        ('◆'.repeat(b.hp) + '◇'.repeat(3 - b.hp)) +
        '</span><small>' +
        (b.tip || MT.hints[a.id]) +
        '</small>'
      if ($('enemy').dataset.phase !== html) {
        $('enemy').dataset.phase = html
        $('enemy').innerHTML = '<canvas id="bossFace" width="152" height="152"></canvas>' + html
        face($('bossFace'), worlds[a.id].boss)
      }
    }
    if (b && $('bossFace') && frames % 6 === 0) face($('bossFace'), worlds[a.id].boss)
    const h = a.hp + '-' + a.special + '-' + !!a.ted + '-' + a.activeTed
    if ($('health').dataset.id !== h) {
      $('health').dataset.id = h
      refresh()
    }
  }
  function chart(c) {
    const m = a?.map || MT.course(0),
      w = m.world,
      ctx = c.getContext('2d')
    ctx.translate(210, 210)
    ctx.scale(4.9, 4.9)
    ctx.fillStyle = w.grass
    ctx.beginPath()
    ctx.roundRect(-41, -41, 82, 82, 8)
    ctx.fill()
    ctx.fillStyle = '#52cadd'
    for (const q of m.water) ctx.fillRect(q.x - q.w / 2, q.z - q.d / 2, q.w, q.d)
    ctx.strokeStyle = '#ffdfa5'
    ctx.lineWidth = 1.5
    for (const [u, v] of m.paths) {
      ctx.beginPath()
      ctx.moveTo(u.x, u.z)
      ctx.lineTo(v.x, v.z)
      ctx.stroke()
    }
    const dot = (q, str, color, r = 2.49) => {
      ctx.beginPath()
      ctx.arc(q.x, q.z, r, 0, 7)
      ctx.fillStyle = color
      ctx.fill()
      ctx.fillStyle = 'white'
      ctx.textAlign = 'center'
      ctx.font = '3.5px Lilita'
      ctx.fillText(str, q.x, q.z + 1.21)
    }
    for (const q of m.pads) dot(q, '', '#bd7634', 1.35)
    if (m.job && !a.record.can10) {
      for (const target of m.targets) if (!target.done) dot(target, '·', '#c73759', 1.5)
      dot(m.job, 'A', '#b52643')
    }
    for (const q of m.items)
      if (!(q.type === 'summit' ? a?.record.can1 : a?.record[q.key]))
        dot(q, '', q.type === 'fish' ? '#fa7e13' : '#e9445c', q.type === 'fish' ? 0.49 : 1.44)
    for (const q of m.spots)
      if (q.type !== 'seal' && !(q.type === 'boss' && a.record.can9))
        dot(
          q,
          q.type === 'portal'
            ? q.n
            : q.type === 'switch'
              ? a.id === 7 ? (MT.lightOn(a, q.n) ? '✓' : ['T', 'M', 'P'][q.n]) : q.n + 1
              : q.type === 'secret'
                ? '?'
                : q.type === 'mini'
                  ? '★'
                  : q.type === 'boss'
                    ? '!'
                    : q.label[0],
          '#254572',
        )
    if (a?.ted) dot(a.activeTed ? a.martin : a.ted, 'Ⅱ', '#aa2a81')
    dot(a?.p || m.spawn, '●', '#ee402b')
  }
  const pages = [
    'Karte',
    'Sammlung',
    'Figuren',
    'Erinnerungen',
    'Minispiele',
    'Optionen',
    'Porträts',
    'Geheimnisse',
  ]
  function albumMeters(s, id) {
    return MT.categories
      .map((k) => {
        const max = id ? MT.quota(id, k) : MT.goals[k]
        return max ? meter(k, id ? count(s.records[id], k) : total(s, k), max) : ''
      })
      .join('')
  }
  function routeNotes(s, id) {
    const j = MT.journeys[id],
      r = s.records[id],
      w = worlds[id]
    const from = id === 1 ? 8 : id - 1
    const check = (k) => (r[k] ? '✓ ' : '○ ')
    return (
      '<section class="entry"><h3>' +
      w.entry +
      '</h3><p>' +
      check('can2') +
      j.lights[0] +
      ' · ' +
      j.lights[1] +
      (id === 7 ? '<br>' + MT.shiftNote(r) : '') +
      '</p><p>' +
      check('can10') +
      j.job +
      ' · ' +
      j.task +
      '</p>' +
      '<p>' +
      check('can11') +
      j.building +
      ' · ' +
      j.indoor +
      '</p>' +
      '<p>' +
      check('secret0') +
      w.zones[0] +
      ' · ' +
      check('secret1') +
      w.zones[4] +
      ' · R</p>' +
      '<p>' +
      check('secret2') +
      j.cave +
      ' · ' +
      (r.seal
        ? 'Offen'
        : MT.maxWorld(s) < j.need
          ? MT.skills[j.gate][0] + ' ab ' + worlds[j.need].entry
          : j.seal) +
      '</p><p>' +
      check('can12') +
      (r.portrait2 ? j.guest : 'Verborgener Bewohner') +
      ' · ' +
      j.prize +
      ' · Tunnel nach ' +
      worlds[j.to].entry +
      '</p>' +
      '<p>' +
      check('post0') +
      'Post für ' +
      w.npc +
      ' · ' +
      (s.records[from].can10
        ? 'Mit ' + w.npc + ' reden'
        : 'Erst ' + MT.journeys[from].job + ' abschliessen') +
      '</p></section>'
    )
  }
  function portraitBook(s, first) {
    return worlds
      .slice(first, first + 4)
      .map((w) => {
        const id = w.id
        return (
          '<h3>' +
          w.entry +
          '</h3><div class="cast">' +
          [w.npc, MT.friends[id], MT.journeys[id].guest]
            .map((name, i) => {
              const ok = s.records[id]['portrait' + i]
              return (
                '<div>' +
                (ok
                  ? '<canvas width="108" height="108" data-actor="' +
                    id +
                    '" data-role="' +
                    ['npc', 'friend', 'guest'][i] +
                    '"></canvas>'
                  : '<i>?</i>') +
                '<small>' +
                (ok ? name : ['Auftraggeber', 'Nachbar', 'Geheimnis'][i]) +
                '</small></div>'
              )
            })
            .join('') +
          '</div>'
        )
      })
      .join('')
  }
  function album(i = 0) {
    save()
    setMode('album')
    sound.play('paper')
    const s = a?.save || slots[slot] || fresh(),
      id = a?.id || 0,
      w = worlds[id],
      r = s.records[id]
    let l = '',
      right = ''
    if (i === 0) {
      l =
        '<h3>' +
        w.title +
        '</h3><canvas id="chart" width="420" height="420"></canvas><small>● Du · ★ Spiel · ! Boss · ? Geheimnis · A Auftrag' +
        (id === 7 && !a.map.room ? '<br>T Scanner · M Hebel · P Pausenglocke · ✓ erledigt' : '') + '</small>'
      right = id
        ? '<h3>' +
          w.entry +
          '</h3>' +
          albumMeters(s, id) +
          '<p>' +
          (a.map.instruction || (!r.can10 ? MT.journeys[id].task : 'Hinweise unter Geheimnisse')) +
          '</p>' +
          '<p>' +
          w.zones.filter((_, n) => r['zone' + n]).join(' · ') +
          '</p><div class="checklist">' +
          MT.canNames
            .map(
              (x, n) =>
                (r['can' + n] ? '✓ ' : '○ ') + (n === 6 || n === 7 ? games[w.games[n - 6]] : a.taskName(n)),
            )
            .join('<br>') +
          '</div><p>' +
          MT.trials[id] +
          '</p>'
        : '<h3>Attraktionen</h3>' +
          worlds
            .slice(1)
            .map(
              (v) =>
                '<p>' +
                v.id +
                ' · ' +
                v.title +
                '<br><small>' +
                (open(s, v.id) ? 'Geöffnet' : v.cost + ' Dosen benötigt') +
                '</small></p>',
            )
            .join('')
      right +=
        '<small>' +
        skills
          .filter((k) => k[3] <= MT.maxWorld(s))
          .map((k) => k[0])
          .join(' · ') +
        '</small>'
    } else if (i === 1) {
      l =
        '<h3>Gesamtfortschritt</h3><div class="progress">' +
        percent(s) +
        ' %</div>' +
        albumMeters(s, 0) +
        '<p>' +
        MT.found(s) +
        ' / ' +
        MT.full +
        ' Funde</p>' +
        '<p>Je zwei Herzstücke geben einen Burger. Vier Rucksackfunde verbessern Wurf, Gleiten, Radar und Sprint.</p>' +
        '<p>' +
        time(s.time) +
        ' · ' +
        (s.visited.length - 1) +
        ' / 8 Welten</p><p>Besiege alle acht Wächter. Diana wartet in der Garage von TEDLAND.</p>'
      right = worlds
        .slice(1)
        .map((v) => '<p>' + v.title + '<br>' + albumMeters(s, v.id) + '</p>')
        .join('')
    } else if (i === 2) {
      l =
        '<h3>Martin &amp; Ted</h3><div class="friends">' +
        ['Martin', 'Ted', 'Lara', 'Diana'].map((n) => img(n)).join('') +
        '</div><p>WASD gehen · Umschalt rennen · Maus ziehen für die Kamera · E ansprechen · C ducken oder im Laufen rollen</p><p>Q wählt eine Fähigkeit. Rechtsklick führt sie aus. T wechselt, G vereint, H lässt den Partner folgen.</p><p>Wähle rechts eine Übung aus und probiere sie in der Welt aus.</p>'
      right = skills
        .map(([name, key, , level], n) =>
          level <= MT.maxWorld(s)
            ? '<button class="skill" data-do="skill' +
              n +
              '">' +
              (s.trained.includes(n) ? '✓ ' : '') +
              name +
              ' · ' +
              key +
              '</button>'
            : '<p>Ab Welt ' + level + ' · ' + name + '</p>',
        )
        .join('')
    } else if (i === 3) {
      l =
        '<h3>Erinnerungsfotos</h3><div class="photo"><img src="../assets/thumbnails/720/martin-und-ted.webp" alt="Martin und Ted auf Schatzsuche">Sonntag in TEDLAND</div>'
      l += '<p>Erreiche die Kameras auf den Nebenwegen und drücke E für ein Foto.</p>'
      for (const v of worlds.slice(1)) {
        const src = s.records[v.id].photo
        if (typeof src === 'string' && /^data:image\/(webp|png);base64,[a-z0-9+/=]+$/i.test(src))
          l += '<div class="photo"><img alt="" src="' + src + '">' + v.title + '</div>'
      }
      right = worlds
        .slice(1)
        .map(
          (v) =>
            '<p>' +
            v.entry +
            '<br><small>' +
            v.relics.map((x, j) => (s.records[v.id]['relic' + j] ? x : '?')).join(' · ') +
            '</small></p>',
        )
        .join('')
    } else if (i === 4) {
      l =
        '<h3>Spielhalle</h3><p>Entdecke die Buden auf deinen Reisen. Jede gewonnene Partie an einer neuen Bude bringt eine Dose. Wiederholungen hier dienen dem Training.</p><p>' +
        s.badges.length +
        ' / 12 Abzeichen</p>'
      right = games
        .map((n, j) =>
          s.visited.some((k) => worlds[k].games.includes(j)) || j === 1
            ? '<button class="skill" data-do="mini' +
              j +
              '">' +
              (s.badges.includes(j) ? '★ ' : '') +
              n +
              '</button>'
            : '<p>☆ ' + n + '</p>',
        )
        .join('')
    } else if (i === 6) {
      l = portraitBook(s, 1)
      right = portraitBook(s, 5)
    } else if (i === 7) {
      const rows = worlds.slice(1).map((w) => routeNotes(s, w.id))
      if (id) rows.unshift(...rows.splice(id - 1, 1))
      l = rows.slice(0, 4).join('')
      right = rows.slice(4).join('')
    } else {
      l =
        '<h3>Optionen</h3>' +
        button('sound', 'Ton · ' + (prefs.mute ? 'Aus' : 'An')) +
        button('music', 'Musik · ' + (prefs.music ? 'An' : 'Aus')) +
        button('quality', 'Grafik · ' + ['Sparsam', 'Normal', 'Hoch'][prefs.quality]) +
        button('invert', 'Kamera Y · ' + (prefs.invert ? 'Umgekehrt' : 'Normal'))
      right =
        '<h3>Steuerung</h3><p>Maus ziehen oder ins Bild klicken für freie Sicht. Esc löst die Maus und pausiert. Tab öffnet das Album.</p><p>Controller · Linker Stick laufen, rechter Stick Kamera. A springt, B wirbelt, X interagiert, Y nutzt Teds Trick. LB wechselt, RB sprintet. LT duckt, RT hält den Wollfaden. Steuerkreuz hoch wechselt, unten ruft Ted.</p><p>Am Handy links laufen, rechts wischen. Halte ↑ zum Gleiten. Mit Q den Wollfaden wählen, dann Ted halten. Am Ring lässt du im Aufschwung los, um weiterzufliegen.</p>'
    }
    overlay.innerHTML =
      '<div class="album"><div class="tabs">' +
      pages.map((p, j) => button('page' + j, p, j === i ? 'active' : '')).join('') +
      '</div><div class="pages"><article>' +
      l +
      '</article><article>' +
      right +
      '</article></div><footer>' +
      button(a ? 'resume' : 'home', a ? 'Weiterspielen' : 'Zurück', 'primary') +
      (a
        ? (a.retryTime > 0 ? button('ledge', 'Letzte Plattform') : '') +
          button('reset', 'Zum Eingang') +
          (id ? button('hub', 'TEDLAND') : '') +
          button('home', 'Garten')
        : '') +
      '</footer></div>'
    if (!i) chart($('chart'))
    if (i === 6) {
      for (const el of overlay.querySelectorAll('[data-actor]'))
        MT.castPortrait(stage, el, +el.dataset.actor, el.dataset.role, now)
      stage.draw(now, 0)
    }
  }
  function startMini(id, n) {
    gameIndex = id
    gameSlot = n
    mini = new Mini(id, n >= 0 ? a.id : 0)
    miniBack = n < 0 && mode === 'album'
    setMode('mini')
    overlay.innerHTML =
      '<div class="sheet arcade"><h3>' +
      games[id] +
      ' <span id="timer"></span></h3><p>' +
      mini.instruction +
      '</p><canvas id="arcade" width="600" height="300"></canvas><div class="arrows">' +
      ['left', 'up', 'down', 'right', 'ok']
        .map(
          (k, j) =>
            '<button class="pill" data-key="' + k + '">' + ['←', '↑', '↓', '→', 'Aktion'][j] + '</button>',
        )
        .join('') +
      '</div>' +
      button('stop', 'Zurück', 'minor') +
      '</div>'
  }
  function endMini() {
    if (mini.won) {
      sound.play('can')
      if (a) a.winMini(gameSlot, gameIndex)
      else if (slots[slot] && !slots[slot].badges.includes(gameIndex)) {
        slots[slot].badges.push(gameIndex)
        store('slot' + slot, slots[slot])
      }
    }
    setMode('result')
    overlay.innerHTML =
      '<div class="sheet"><h2>' +
      (mini.won ? 'Geschafft!' : 'Fast!') +
      '</h2><p>' +
      games[gameIndex] +
      ' · ' +
      mini.score +
      ' / ' +
      mini.goal +
      '</p>' +
      button('stop', 'Zurück', 'primary') +
      button('retry', 'Noch einmal') +
      '</div>'
  }
  function click(k) {
    sound.start()
    if (k === 'pet') {
      if (mode === 'menu' && stage.petTed?.()) sound.play('mew')
      return
    }
    sound.play('button')
    if (k === 'back') {
      location.href = '../index.html'
      return
    }
    if (k === 'new' || k === 'saves') slotsPage(k)
    if (k === 'continue' && slots[slot]) begin(slot)
    if (k === 'home') home()
    if (k.startsWith('slot')) begin(+k.slice(4))
    if (k.startsWith('delete')) {
      const i = +k.slice(6)
      setMode('delete')
      overlay.innerHTML =
        '<div class="sheet"><h2>Platz ' +
        (i + 1) +
        ' wirklich löschen?</h2><p>Alle Funde und die Spielzeit gehen verloren.</p>' +
        button('saves', 'Abbrechen', 'primary') +
        button('remove' + i, 'Dauerhaft löschen') +
        '</div>'
    }
    if (k.startsWith('remove')) {
      const i = +k.slice(6)
      slots[i] = null
      protectedSlots.delete('slot' + i)
      store('slot' + i, null)
      store('slot' + i + '.before2', null)
      slotsPage('saves')
    }
    if (k === 'read') advance()
    if (k === 'skip') {
      dialog = []
      advance()
    }
    if (k === 'pause' || k === 'map' || k === 'worlds') album()
    if (k === 'collection') album(1)
    if (k === 'options') album(5)
    if (k.startsWith('page')) album(+k.slice(4))
    if (k.startsWith('skill')) {
      const i = +k.slice(5),
        skill = skills[i]
      if (a) {
        testSkill = i
        if (MT.specials.includes(i)) a.special = i
        setMode('play')
        notice('message', skill[1] + ' · ' + skill[2], 9)
      } else slotsPage('saves')
    }
    if (k.startsWith('mini')) startMini(+k.slice(4), -1)
    if (k === 'stop') {
      if (miniBack) album(4)
      else setMode('play')
    }
    if (k === 'retry') {
      const back = miniBack
      startMini(gameIndex, gameSlot)
      miniBack = back
    }
    if (k === 'ledge') {
      a.act('retry')
      setMode('play')
    }
    if (k === 'resume') setMode('play')
    if (k === 'reset' || k === 'hub') {
      a.enter(k === 'hub' ? 0 : a.id)
      setMode('play')
    }
    if (['quality', 'music', 'sound', 'invert'].includes(k)) {
      if (k === 'quality') {
        prefs.quality = (prefs.quality + 1) % 3
        stage.quality = prefs.quality
        stage.resize()
      }
      if (k === 'sound') {
        prefs.mute = !prefs.mute
        sound.start()
        document.querySelector('[data-do="sound"] i').innerHTML = icon(prefs.mute ? 'mute' : 'sound')
      }
      if (k === 'music') prefs.music = !prefs.music
      if (k === 'invert') prefs.invert = !prefs.invert
      store('prefs', prefs)
      if (mode === 'album') album(5)
    }
  }
  function buttons() {
    const root = mode === 'menu' ? $('garden') : overlay
    return [...root.querySelectorAll('button[data-do]:enabled')].filter((b) => b.getClientRects().length)
  }
  function choose(d) {
    const bs = buttons()
    if (!bs.length) return
    selected = (selected + d + bs.length) % bs.length
    bs.forEach((b, i) => b.classList.toggle('chosen', i === selected))
    bs[selected].scrollIntoView({ block: 'nearest' })
  }
  function press(key, fromPad = false) {
    if (!key) return
    sound.start()
    if (playing()) {
      if (['pause', 'map'].includes(key)) {
        album()
        return
      }
      if (!fromPad) keys.add(key)
      a.act(key === 'ok' ? 'use' : key)
    } else if (mode === 'talk') {
      if (key === 'pause') click('skip')
      else if (['ok', 'use', 'jump', 'attack'].includes(key)) advance()
    } else if (mode === 'run') {
      if (key === 'pause' || key === 'ok') run = 1
    } else if (mode === 'mini') {
      if (key === 'pause') {
        click('stop')
        return
      }
      if (!fromPad) keys.add(key)
      mini.press(['jump', 'use', 'attack'].includes(key) ? 'ok' : key)
    } else if (key === 'pause' || (key === 'map' && mode === 'album')) {
      if (mode === 'delete') slotsPage('saves')
      else if (mode === 'result') click('stop')
      else if (a) setMode('play')
      else if (mode !== 'menu') home()
    } else if (key === 'up' || key === 'left') choose(-1)
    else if (key === 'down' || key === 'right') choose(1)
    else if (['ok', 'jump', 'use'].includes(key)) {
      const bs = buttons(),
        focused = bs.includes(document.activeElement) ? document.activeElement : null
      if (mode === 'album' && !focused && !overlay.querySelector('.chosen')) click(a ? 'resume' : 'home')
      else (focused || bs[selected] || bs[0])?.click()
    }
  }
  const down = (k) => keys.has(k) || gamepadKeys.has(k)
  function poll(dt) {
    const gp = navigator.getGamepads?.()?.[0]
    if (!gp) {
      gamepadKeys.clear()
      pad.x = pad.z = 0
      return
    }
    const stick = (v) => (Math.abs(v) > 0.17 ? v : 0)
    pad.x = stick(gp.axes[0])
    pad.z = stick(gp.axes[1])
    if (playing()) rotate(stick(gp.axes[2]) * dt * 610, stick(gp.axes[3]) * dt * 540)
    const mapped = [
      'jump',
      'attack',
      'use',
      'ted',
      'next',
      'run',
      'crouch',
      'rope',
      'map',
      'pause',
      'follow',
      'radar',
      playing() ? 'split' : 'up',
      playing() ? 'join' : 'down',
      'left',
      'right',
    ]
    for (const key of gamepadKeys) if (!mapped.includes(key)) gamepadKeys.delete(key)
    mapped.forEach((k, i) => {
      if (gp.buttons[i]?.pressed) {
        if (!gamepadKeys.has(k)) {
          gamepadKeys.add(k)
          press(k, true)
        }
      } else gamepadKeys.delete(k)
    })
  }
  function rotate(x, y) {
    if (x || y) stage.manualOrbit = true
    stage.yaw -= x * 0.005
    stage.pitch = clamp(stage.pitch + y * 0.004 * (prefs.invert ? -1 : 1), -0.074, 1.168)
  }
  let drag, stickId, stickMid, mouse
  function stickMove(e) {
    const x = e.clientX - stickMid.x,
      z = e.clientY - stickMid.y,
      k = Math.max(37, Math.hypot(x, z))
    joy.x = x / k
    joy.z = z / k
    $('stick').firstChild.style.transform = 'translate(' + joy.x * 34 + 'px,' + joy.z * 34 + 'px)'
  }
  window.addEventListener('keydown', (e) => {
    if (mode === 'menu' && e.code === 'KeyK' && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey)
      return click('pet')
    if (e.altKey || e.ctrlKey || e.metaKey || !keyboard[e.code]) return
    if (e.code === 'Tab' && mode !== 'play' && mode !== 'album') return
    e.preventDefault()
    if (!e.repeat) press(keyboard[e.code])
  })
  window.addEventListener('keyup', (e) => keys.delete(keyboard[e.code]))
  window.addEventListener('blur', () => {
    keys.clear()
    gamepadKeys.clear()
    $('stick').firstChild.style.transform = ''
    drag = stickId = null
    joy.x = joy.z = 0
    if (playing()) album()
    save()
  })
  window.addEventListener('pagehide', save)
  window.addEventListener('resize', () => stage.resize())
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]')
    if (b) {
      click(b.dataset.do)
      return
    }
    if (mode === 'talk' && e.target.closest('#bubble')) advance()
    if (mode === 'mini' && e.target.id === 'arcade') {
      const r = e.target.getBoundingClientRect()
      mini.tap(((e.clientX - r.x) * 600) / r.width, ((e.clientY - r.y) * 300) / r.height)
    }
  })
  document.addEventListener('contextmenu', (e) => e.preventDefault())
  document.addEventListener('pointerdown', (e) => {
    sound.start()
    const b = e.target.closest('[data-key]')
    if (b) {
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      press(b.dataset.key)
      return
    }
    if (e.target.closest('#stick')) {
      e.preventDefault()
      const r = $('stick').getBoundingClientRect()
      stickId = e.pointerId
      stickMid = { x: r.x + r.width / 2, y: r.y + r.height / 2 }
      $('stick').setPointerCapture(stickId)
      stickMove(e)
      return
    }
    if (e.target !== canvas) return
    if (mode === 'menu') {
      const id = stage.pick(e.clientX, e.clientY)
      if (id) click(id)
      return
    }
    if (mode === 'talk') {
      advance()
      return
    }
    if (!playing()) return
    if (e.pointerType === 'mouse') {
      if (e.button === 2) press('ted')
      else if (!e.button) {
        press('attack')
        if (document.pointerLockElement !== canvas) canvas.requestPointerLock?.()?.catch(() => {})
      }
    }
    drag = e.pointerId
    mouse = [e.clientX, e.clientY]
  })
  document.addEventListener('pointermove', (e) => {
    if (mode === 'menu') {
      const b = e.target.closest('[data-do]')
      stage.hover = b?.dataset.do || stage.pick(e.clientX, e.clientY)
      if (e.pointerType === 'mouse' && stage.tedHit?.radius > 0) {
        const face = stage.tedHit.center.clone().project(stage.camera)
        const x = ((2 * e.clientX) / innerWidth - 1 - face.x) * stage.camera.aspect
        const y = (2 * e.clientY) / innerHeight - 1 + face.y
        stage.tedGaze = { x: Math.tanh(x * 1.65) * 0.43, y: Math.tanh(y * 1.8) * 0.25, age: 0 }
      }
      canvas.title = stage.hover === 'pet' ? 'Ted kraulen · K' : ''
      canvas.style.cursor = stage.hover ? 'pointer' : 'default'
      for (const item of buttons()) item.classList.toggle('chosen', item.dataset.do === stage.hover)
    } else if (canvas.title) canvas.title = ''
    if (!playing()) return
    if (e.pointerId === stickId) stickMove(e)
    else if (document.pointerLockElement === canvas) rotate(e.movementX, e.movementY)
    else if (drag === e.pointerId) {
      rotate(e.clientX - mouse[0], e.clientY - mouse[1])
      mouse = [e.clientX, e.clientY]
    }
  })
  for (const event of ['pointerup', 'pointercancel'])
    document.addEventListener(event, (e) => {
      const key = e.target.closest('[data-key]')?.dataset.key
      if (key) keys.delete(key)
      if (e.pointerId === stickId) {
        joy.x = joy.z = 0
        stickId = null
        $('stick').firstChild.style.transform = ''
      }
      if (e.pointerId === drag) drag = null
      if (e.pointerType === 'mouse') keys.delete(e.button === 2 ? 'ted' : 'attack')
    })
  canvas.addEventListener('wheel', (e) => {
    stage.range = clamp(stage.range + e.deltaY * 0.006, 4, 13)
  })
  document.addEventListener('pointerlockchange', () => {
    if (!document.pointerLockElement && playing()) album()
  })
  function loop(ms) {
    const dt = Math.min(0.1, (ms - stamp) / 1000)
    stamp = ms
    now += dt
    frames++
    poll(dt)
    const x = clamp(+down('right') - down('left') + joy.x + pad.x, -1, 1),
      z = clamp(+down('down') - down('up') + joy.z + pad.z, -1, 1)
    if (mode === 'run') {
      run += dt * 0.64
      stage.run = Math.min(1, run)
      if (run >= 1) startAction()
    }
    if (playing()) {
      const c = Math.cos(stage.yaw),
        s = Math.sin(stage.yaw)
      const u = {
        x: x * c + z * s,
        z: z * c - x * s,
        jump: down('jump'),
        crouch: down('crouch'),
        run: down('run') || Math.hypot(joy.x, joy.z) > 0.91,
        use: down('use'),
        rope: down('rope') || (a.special === 7 && down('ted')),
      }
      const steps = Math.ceil(dt * 90)
      for (let i = 0; i < steps && playing(); i++) a.tick(dt / steps, u)
      if (a && a.save.time - lastSave > 4) save()
      if (a) hud()
    } else if (mode === 'mini') {
      for (let j = 0; j < 5; j++) mini.tick(dt / 5, x, z)
      mini.draw($('arcade').getContext('2d'))
      $('timer').textContent = mini.score + ' / ' + mini.goal + '  ·  ' + Math.ceil(mini.left) + ' s'
      if (mini.done) endMini()
    } else if (mode === 'talk' && $('face') && frames % 3 === 0) face($('face'), stage.talk)
    sound.tick(a, !playing())
    if (mode === 'slots' && (frames % 5 === 0 || !document.querySelector('.camp.ready'))) {
      MT.dioramas(stage, now)
      document.querySelector('.camp').classList.add('ready')
      stage.draw(now, dt)
    }
    if (playing() || (mode === 'talk' && stage.talk === 'Ted')) {
      const el = $(playing() ? 'littleTed' : 'talkTed')
      if (el && (!el.dataset.drawn || frames % (playing() ? 5 : 2) === 0)) {
        MT.tedPortrait(stage, el)
        el.dataset.drawn = '1'
      }
    }
    if (['menu', 'play', 'talk', 'run'].includes(mode) || frames % 15 === 0) stage.draw(now, dt)
    requestAnimationFrame(loop)
  }
  Object.assign(MT, {
    runtime: {
      stage,
      slots,
      get mode() {
        return mode
      },
      get game() {
        return a
      },
      get mini() {
        return mini
      },
    },
  })
  Promise.all([document.fonts.ready, MT.faces.ready]).then(() => {
    home()
    stage.draw(0, 0)
    $('boot').hidden = true
    requestAnimationFrame(loop)
  })
})()

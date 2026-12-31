import { flugliste88 } from '../../werkhof-flug88.js'
import { himmel, ziffern } from '../tageslauf.js'
import { createMap } from './karte.js'
import { createHud, stationed } from './anzeige.js'
import { byDistance, dist } from './auftraege.js'
import { systems, label } from './luft.js'
const tabs = {
  map: 'Karte',
  jobs: 'Einsätze',
  arms: 'Arsenal',
  air: 'Luftunterstützung',
  cars: 'Fahrzeuge',
  intel: 'Aufklärung',
  pause: 'System',
}
const nav = Object.entries(tabs)
  .map(([key, name]) => `<button data-page="${key}">${name}</button>`)
  .join('')
const menu = '<a class="opHome" href="../">← Hauptmenü</a>'
const credits =
  '<div class="opCredits">©swisstopo · Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern</div>'
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const card = (k, title, text, button = '') =>
  `<div class="opCard"><small>${k}</small><h3>${esc(title)}</h3><p>${esc(text)}</p>${button}</div>`
const section = (title, info) => `<div class="opSection"><h2>${title}</h2><span>${info}</span></div>`
export function createTablet(ctx) {
  const { player: p, missions: m, infantry: army, vehicles, flight } = ctx
  const root = document.createElement('div')
  root.id = 'op'
  document.body.append(root)
  root.innerHTML = `<div id="opHud" hidden></div><div id="opModal" role="dialog" aria-modal="true" aria-label="Einsatz"></div>
   <div id="opToast" role="status" hidden></div>${credits}`
  const $ = (q) => root.querySelector(q),
    modal = $('#opModal'),
    hud = $('#opHud'),
    notice = $('#opToast')
  const display = createHud(ctx, hud),
    map = createMap(ctx)
  let page = null,
    content,
    timer
  const btn = (id, name, cls = '') => `<button id="op_${id}" class="${cls}">${name}</button>`
  const click = (id, fn) => {
    $('#op_' + id).onclick = fn
  }
  function toast(s) {
    notice.hidden = false
    notice.textContent = s
    clearTimeout(timer)
    timer = setTimeout(() => (notice.hidden = true), 3300)
  }
  function pause(key, style) {
    page = key
    ctx.paused = true
    ctx.resetInput()
    ctx.ton.pause(true)
    ctx.audioContext?.suspend().catch(() => {})
    hud.hidden = true
    modal.hidden = false
    modal.className = style
  }
  function close() {
    if (page === 'arms') ctx.save(true)
    page = null
    ctx.paused = false
    ctx.resetInput()
    ctx.ton.pause(false)
    if (!ctx.muted) ctx.audioContext?.resume().catch(() => {})
    hud.hidden = false
    modal.hidden = true
    modal.replaceChildren()
    ctx.canvas.focus()
  }
  function dismiss() {
    if (['intro', 'dead'].includes(page)) return
    close()
  }
  function intro() {
    pause('intro', 'opLanding')
    const saved = !!ctx.saved.version
    modal.innerHTML = `<div class="opBrief"><div class="opStrip"><b>FEHLDRUCK</b>BE &nbsp; / &nbsp; OPEN WORLD</div>
     <div class="opPrint"><small>Operation 01 &nbsp; / &nbsp; Morgenrot</small>
     <h1>Huttwil</h1><h2>${saved ? 'Zurück im Einsatz' : 'Erster Brückenkopf'}</h2>
     <p>${saved ? m.bases().length + ' von ' + army.posts.length + ' Posten gesichert · ' + m.completed + ' Folgeaufträge abgeschlossen.' : 'Übernimm die AC-130. Spring aus dem Black Hawk ab und sichere einen beliebigen Aussenposten.'}</p>
     <div class="opSteps">${saved ? 'Weltstand · Auf diesem Gerät' : '01 &nbsp; Luftunterstützung &nbsp; / &nbsp; 02 &nbsp; Absprung &nbsp; / &nbsp; 03 &nbsp; Einnahme'}</div>
     ${btn('begin', saved ? 'Fortsetzen →' : 'Mit AC-130 starten →', 'primary')}
     ${saved ? btn('restart', 'Neue Welt') : '<p class="opTip">Tab öffnet dein Tablet für Karte, Ausrüstung und unbegrenzte Unterstützung.</p>'}
     ${menu}</div></div>`
    click('begin', () => ctx.start())
    if (saved)
      click('restart', () => {
        const b = $('#op_restart')
        b.textContent = 'Spielstand löschen und neu beginnen'
        b.onclick = () => ctx.start(true)
      })
  }
  function dead(reason) {
    pause('dead', 'opResult')
    modal.innerHTML = `<div class="opNotice"><small>Einsatz unterbrochen</small><h2>Ausgefallen</h2>
     <p>${esc(reason)} · Dein Weltfortschritt bleibt erhalten.</p>
     ${btn('again', m.hasStory ? 'Ab Kontrollpunkt' : m.spawn() ? 'Bei ' + esc(m.spawn().name) + ' starten' : 'Erneut abspringen', 'primary')}${menu}</div>`
    click('again', ctx.respawn)
  }
  function storyReport(title, r, kind) {
    pause('report', 'opResult')
    modal.innerHTML = `<div class="opNotice"><small>Auftrag abgeschlossen · ${r.completed}. Durchgang</small><h2>${esc(title)}</h2>
    <p>${r.saved} von ${r.people} Menschen ${kind === 'konvoi' ? 'am Bahnhof angekommen' : 'in Sicherheit'}. ${kind === 'konvoi' ? 'In Adlerauge schützt du ihre Weiterfahrt.' : 'Der Zug hat Huttwil verlassen.'}</p>
    ${btn('free', 'Frei weiterspielen', 'primary')}${btn('map', 'Zur Karte')}</div>`
    click('free', close)
    click('map', () => open('map'))
  }
  function captured(post, first) {
    ctx.save(true)
    pause('won', 'opResult')
    modal.innerHTML = `<div class="opNotice"><small>${first ? 'Mission 01 abgeschlossen' : 'Aussenposten gesichert'} · ${m.bases().length} / ${army.posts.length}</small>
    <h2>${esc(post.name)} gesichert</h2>
    <p>${first ? 'Ab jetzt kannst du Folgeaufträge starten oder Huttwil frei erkunden.' : 'Dieser Posten ist für Schnellreise und neue Aufträge bereit.'}</p>
    ${btn('jobs', 'Einsätze auswählen', 'primary')}${btn('free', 'Frei weiterspielen')}</div>`
    click('free', close)
    click('jobs', () => open('jobs'))
  }
  function renderMap() {
    content.innerHTML = `<div class="opMap"><div class="opAtlas"><canvas aria-label="Ortsplan, zum Markieren antippen"></canvas>
   <div class="opZoom"><button data-map="in">+</button><button data-map="out">−</button>
   <button data-map="location">Ich</button><button data-map="all">Alle</button></div><b>N ↑</b></div>
   <div class="opList"><div id="opFocus"></div><div class="opListLabel">Posten · ${m.bases().length} / ${army.posts.length}</div><div id="opPosts"></div></div></div>`
    const detail = $('#opFocus'),
      list = $('#opPosts')
    function select(q) {
      const own = q.captured
      detail.innerHTML = `<small>${q.id ? (own ? 'Gesichert' : 'Besetzt') : 'Markierung'} &nbsp; / &nbsp; ${Math.round(dist(p, q))} m</small>
       <h3>${esc(q.name)}</h3><p>${q.id ? stationed(ctx, q) : 'Tippe auf die Karte, um ein Ziel zu wählen.'}</p>
       ${!m.current ? btn('mark', ctx.phase === 'ac130' && q.id ? 'Als Absprungziel wählen' : 'Ziel setzen', 'primary') : ''}
       ${flight.air() ? btn('look', 'Sensor ausrichten') : ''}
       ${!m.story && own && ['foot', 'vehicle'].includes(ctx.phase) ? btn('go', 'Schnellreise') : ''}
       ${!m.current && m.bases().length ? btn('clear', 'Ziel löschen') : ''}`
      if (!m.current)
        click('mark', () => {
          m.waypoint(q)
          if (flight.air()) flight.focus(q)
          close()
        })
      if (flight.air())
        click('look', () => {
          flight.focus(q)
          close()
        })
      if ($('#op_go')) click('go', () => ctx.travel(q))
      if ($('#op_clear'))
        click('clear', () => {
          m.waypoint(null)
          close()
        })
      for (const row of list.children) row.classList.toggle('chosen', row.dataset.id === q.id)
    }
    for (const post of [...army.posts].sort(byDistance(p))) {
      const row = document.createElement('button')
      row.dataset.id = post.id
      row.innerHTML = `<i class="${post.captured ? 'own' : ''}"></i><span>${esc(post.name)}</span><small>${Math.round(dist(p, post))} m</small>`
      row.onclick = () => {
        select(post)
        map.choose(post)
        detail.parentNode.scrollTop = 0
      }
      list.append(row)
    }
    map.mount(content, select)
  }
  function jobs() {
    const base = m.base(),
      current = m.current,
      stories = m.storyChoices(),
      choices = m.choices()
    let html = section('Einsätze', m.completed + ' abgeschlossen · ' + m.bases().length + ' Posten gesichert')
    if (!m.bases().length)
      html += card(
        'Mission 01',
        'Erster Brückenkopf',
        'Nimm einen der 20 Posten ein. Räume alle Stockwerke, Dach und Umfeld, wehre die Verstärkung ab und betrete die Zone. Danach sind Folgeaufträge und freies Spiel verfügbar.',
        btn('map', 'Posten wählen'),
      )
    else if (current)
      html += card(
        'Aktiv · ' + esc(m.objective().name),
        current.title,
        m.story
          ? m.story.status() + ' · ' + Math.round(m.story.progress() * 100) + ' % · ' + current.brief
          : current.brief,
        btn('resume', 'Weiter', 'primary') + btn('cancel', 'Auftrag abbrechen'),
      )
    else if (!base)
      html += card(
        'Freies Spiel',
        'Zum Posten zurückkehren',
        'Neue Aufträge starten in einem gesicherten Posten. Gehe dorthin oder nutze die Schnellreise auf der Karte.',
        btn('map', 'Karte öffnen'),
      )
    else
      html += `<div class="opStories">${stories
        .map((j, i) => {
          const stats = m.records[j.kind]
          const note = stats ? ' · Zuletzt ' + stats.saved + '/' + stats.people + ' gerettet' : ''
          return card(
            '0' + (i + 2) + ' / ' + (j.kind === 'konvoi' ? 'Geschützturm' : 'Soldatendenkmal') + note,
            j.title,
            j.brief,
            btn(j.kind, 'Einsatz starten →', 'primary'),
          )
        })
        .join(
          '',
        )}</div><p>Aufträge ab ${esc(base.name)} · Zum freien Erkunden das Tablet schliessen.</p><div class="opCards">${choices.map((j, i) => card(esc(m.get(j.target).name) + ' · ' + Math.round(dist(base, m.get(j.target))) + ' m', j.title, j.brief, btn('job' + i, 'Starten →', 'primary'))).join('')}</div>`
    content.innerHTML = html
    if ($('#op_map')) click('map', () => open('map'))
    if (current) {
      click('resume', close)
      click('cancel', () => {
        m.cancel()
        jobs()
      })
    }
    for (const j of stories)
      click(j.kind, () => {
        if (m.start(j.kind)) close()
      })
    choices.forEach((j, i) =>
      click('job' + i, () => {
        if (m.start(j.kind)) {
          close()
          toast(j.title + ' · ' + m.objective().name)
        }
      }),
    )
  }
  function air() {
    const entries = flugliste88.map((id) => [id, systems[id]])
    content.innerHTML =
      section('Luftunterstützung', '7 Systeme · Unbegrenzt verfügbar') +
      '<p>1–7 wechseln die Station. B wechselt die Waffe oder Kamera. R schaltet das Wärmebild ein, V kehrt es um. M oder Mausrad wechselt die AC-130-Optik. K aktiviert die Beobachtung, I wechselt das Ziel. Leertaste zeigt die Aussenansicht. F beendet die Fernsteuerung. Nach der Landung bleibt dein Soldat am Boden angreifbar.</p><div class="opCards">' +
      entries
        .map(([key, s], i) =>
          card(
            '0' + (i + 1) + ' / ' + s.modi.length + (s.modi.length === 1 ? ' Modus' : ' Modi'),
            s.name,
            s.modi.map(label).join(' · '),
            btn(key, 'Übernehmen →', 'primary'),
          ),
        )
        .join('') +
      '</div>'
    for (const [id] of entries)
      click(id, () => {
        if (flight.select(id)) close()
        else
          toast(
            ctx.arsenal.remote
              ? 'Zuerst mit F zum Spieler zurückkehren'
              : 'Nach der Landung wieder verfügbar',
          )
      })
  }
  function cars() {
    const base = m.base()
    const list = vehicles.list.filter((v) => v.hp > 0 && !v.hostile).sort(byDistance(p))
    const stock = [
      ['Humvee', 'Humvee'],
      ['BTR80', 'BTR-80'],
      ['Steinbock', 'K-71 Steinbock'],
      ['UH60', 'UH-60 Black Hawk'],
      ['Mi8', 'Mi-8AMTSh'],
    ]
    content.innerHTML =
      section('Fahrzeuge', base ? 'Ausgabe · ' + esc(base.name) : 'Standorte') +
      '<p>E zum Ein- oder Aussteigen · Q wechselt den Sitz. WASD zum Steuern. Helis steigen mit der Leertaste und sinken mit Strg. Am Geschütz mit der Maus zielen und feuern.</p>' +
      (base
        ? stock.map(([id, name]) => btn('car' + id, name + ' anfordern')).join('')
        : '<p>An eigenen Posten kannst du Fahrzeuge anfordern. Einen Black Hawk kannst du auch über die Luftunterstützung bestellen.</p>') +
      '<div class="opCards">' +
      list
        .map((v, i) =>
          card(
            Math.round(dist(p, v)) + ' m · ' + Math.ceil((100 * v.hp) / v.maxHp) + ' %',
            v.name,
            v === vehicles.current ? v.role : v.mode === 'arrival' ? 'Im Anflug' : 'Verfügbar',
            !m.current ? btn('v' + i, 'Markieren') : '',
          ),
        )
        .join('') +
      '</div>'
    if (base)
      for (const [kind] of stock)
        click('car' + kind, () => {
          const q =
            kind === 'UH60' || kind === 'Mi8'
              ? vehicles.invite(base.x, base.z, kind)
              : vehicles.supply(kind, base.x, base.z)
          if (!q) {
            toast('Keine freie Stellfläche')
            return
          }
          if (!m.current) m.waypoint({ ...q, name: stock.find((a) => a[0] === kind)[1] })
          close()
          toast('Fahrzeug · ' + Math.round(dist(p, q)) + ' m')
        })
    if (!m.current)
      list.forEach((v, i) =>
        click('v' + i, () => {
          m.waypoint(v)
          close()
        }),
      )
  }
  function intel() {
    const units = army.units.filter((u) => u.hp > 0 && u.spotted > ctx.time).sort(byDistance(p))
    content.innerHTML =
      section(
        'Aufklärung',
        'Alarm ' + army.alarm + ' / 5 · ' + vehicles.airborne() + ' Verstärkungen unterwegs',
      ) +
      '<p>Das Wärmebild der Luftunterstützung markiert sichtbare Gegner für 15 Sekunden. Feindliche Schüsse verraten kurz die Position.</p><div class="opCards">' +
      (units.length
        ? units
            .map((u) =>
              card(
                Math.round(dist(p, u)) + ' m',
                u.role,
                u.layer === 'roof' ? 'Auf dem Dach' : u.layer === 'street' ? 'Auf der Strasse' : 'Im Gebäude',
              ),
            )
            .join('')
        : card('Funk', 'Keine aktuellen Kontakte', 'Überprüfe die Verteidiger im Bereich Karte.')) +
      '</div>'
  }
  function system() {
    const s = ctx.clock
    content.innerHTML =
      section(
        'System',
        ctx.storageError ? 'Speichern nicht möglich' : 'Automatischer Spielstand · dieses Gerät',
      ) +
      btn('back', 'Weiterspielen', 'primary') +
      btn('save', 'Speichern') +
      btn('mute', ctx.muted ? 'Ton einschalten' : 'Ton ausschalten') +
      menu +
      `<div class="opWeather"><label>Kontaktstreifen <select id="opStripMode"><option value="full">Voll</option><option value="compact">Kompakt</option><option value="off">Aus</option></select></label></div>
      <div class="opWeather"><label>Wetter <select id="opWeather">${Object.entries(himmel)
        .map(([id, name]) => `<option value="${id}">${name}</option>`)
        .join('')}</select></label>
     <label>Uhrzeit <input type="time" id="opTime" value="${ziffern(s.stunde)}"></label><select aria-label="Tageslauf" id="opRate"><option value="lauf">Tageslauf</option><option value="fest">Zeit anhalten</option><option value="ch">Ortszeit</option></select></div>
     <div class="opCards">${card('01 / Unterwegs', 'Bewegung', 'WASD gehen · Shift rennen · C ducken · G Greifhaken oder vom Dach abseilen · E Lift oder Fahrzeug · Q Sitzwechsel.')}
     ${card('02 / Arsenal', 'Waffen', 'Linksklick feuern · Rechtsklick zielen · R laden · 1 / 2 wechseln · B Alternativfunktion · X Unterlauf · V Optik · I inspizieren.')}
     ${card('03 / Tablet', 'Schnellzugriff', 'Tab oder M Karte · U Arsenal · T Luftunterstützung · J Aufträge · Esc Pause. Auf dem Touchscreen rechts wischen zum Zielen.')}</div>
     <p><a href="./einsatz/modelle/README.md" target="_blank" rel="noopener">Fahrzeugmodelle und Lizenzen</a> · Denkmalposition <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap-Mitwirkende</a> · ©swisstopo · Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern</p>`
    $('#opStripMode').value = ctx.options.strip
    $('#opWeather').value = s.wetter
    $('#opRate').value = s.modus
    for (const field of root.querySelectorAll('.opWeather select,.opWeather input'))
      field.onchange = () => {
        if (field.id === 'opStripMode') {
          ctx.options.strip = field.value
          ctx.strip.reset()
          try {
            const key = 'nassfutter.fehldruck.options.v1'
            const options = JSON.parse(localStorage.getItem(key)) || {}
            localStorage.setItem(key, JSON.stringify({ ...options, strip: field.value }))
          } catch {
            ctx.toast('Einstellung gilt für diese Runde')
          }
          return
        }
        const [hh, mm] = $('#opTime').value.split(':').map(Number)
        ctx.uhr.stellen($('#opRate').value, hh + mm / 60, $('#opWeather').value, true)
        ctx.clock = ctx.uhr.tick()
        ctx.dirty()
      }
    click('back', close)
    click('save', () => {
      ctx.save(true)
      toast(ctx.storageError ? 'Speichern fehlgeschlagen' : 'Weltstand gespeichert')
    })
    click('mute', () => {
      ctx.muted = !ctx.muted
      ctx.audio()
      ctx.dirty()
      system()
    })
  }
  function open(key) {
    if (['intro', 'dead'].includes(ctx.phase)) return
    pause(key, 'opOverlay')
    modal.innerHTML = `<div class="opTablet">
    <div class="opHead"><b>HUTTWIL <em>/</em> BE</b><span>${ziffern(ctx.clock.stunde)} &nbsp; · &nbsp; PAUSIERT</span>${btn('dismiss', 'Zurück ×')}</div>
    <div class="opTabs">${nav}</div><div id="opContent" data-tab="${key}"></div></div>`
    click('dismiss', close)
    const tab = modal.querySelector('[data-page="' + key + '"]')
    tab.setAttribute('aria-current', 'page')
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    content = $('#opContent')
    ;({ map: renderMap, jobs, air, cars, intel, pause: system, arms: () => ctx.arsenal.mount(content) })[
      key
    ]()
  }
  root.addEventListener('click', (e) => {
    const q = e.target.closest('[data-page]')
    if (q) open(q.dataset.page)
    if (e.target.closest('.opHome')) ctx.save(true)
  })
  return {
    intro,
    open,
    dismiss,
    close,
    toast,
    storyReport,
    captured,
    dead,
    update: display.update,
    resize() {
      display.resize()
      map.resize()
    },
  }
}

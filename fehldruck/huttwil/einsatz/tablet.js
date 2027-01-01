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
  .map(([key, name]) => `<button data-page="${key}" aria-pressed="false">${name}</button>`)
  .join('')
const menu = '<a class="opHome" href="./">← Hauptmenü</a>'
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
  root.innerHTML = `<div id="opModal" role="dialog" aria-modal="true" aria-label="Einsatz"></div>
   <div id="opToast" role="status" hidden></div>${credits}`
  const $ = (q) => root.querySelector(q),
    modal = $('#opModal'),
    notice = $('#opToast')
  // FEHLDRUCK behält das Dialogelement, die Bedienleiste und die Register.
  // Nur der Inhalt wechselt zwischen den eigenen Aufträgen und dem Werkhof.
  const id = (name) => document.getElementById(name)
  const shop = id('hofShop'),
    slot = id('kommando10'),
    back = id('hofZu')
  let restore = null
  function dock() {
    if (restore) return
    const previous = {
      cancel: shop.oncancel,
      click: back.onclick,
      title: id('hofTitel').textContent,
      time: id('hofZeit').textContent,
      back: back.textContent,
      hidden: slot.hidden,
      luft: id('luftwahl').hidden,
    }
    restore = () => {
      if (shop.open) shop.close()
      document.body.append(root)
      slot.hidden = previous.hidden
      id('luftwahl').hidden = previous.luft
      back.onclick = previous.click
      back.textContent = previous.back
      id('hofTitel').textContent = previous.title
      id('hofZeit').textContent = previous.time
      shop.oncancel = previous.cancel
      shop.classList.remove('tablet10', 'morgenrot')
      restore = null
    }
    slot.append(root)
    slot.hidden = false
    id('luftwahl').hidden = true
    shop.classList.add('tablet10', 'morgenrot')
    id('hofTitel').textContent = 'Kommando · Huttwil'
    id('hofZeit').textContent = ziffern(ctx.clock.stunde) + ' · Pause'
    back.textContent = 'Schliessen'
    back.onclick = close
    shop.oncancel = (event) => {
      event.preventDefault()
      close()
    }
    shop.showModal()
    back.focus({ preventScroll: true })
  }
  const display = createHud(ctx),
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
    if (style !== 'opOverlay') restore?.()
    page = key
    ctx.suspend('tablet')
    modal.hidden = false
    modal.className = style
  }
  function close() {
    if (page === 'arms') ctx.save(true)
    page = null
    modal.hidden = true
    restore?.()
    modal.replaceChildren()
    ctx.resume()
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
     <p>${saved ? m.bases().length + ' von ' + army.posts.length + ' Posten gesichert · ' + m.completed + ' Folgeaufträge abgeschlossen.' : 'Bediene die Bordwaffen der kreisenden AC-130. Spring aus dem Black Hawk ab und sichere einen beliebigen Aussenposten.'}</p>
     <div class="opSteps">${saved ? 'Weltstand · Auf diesem Gerät' : '01 &nbsp; Luftunterstützung &nbsp; / &nbsp; 02 &nbsp; Absprung &nbsp; / &nbsp; 03 &nbsp; Einnahme'}</div>
     ${btn('begin', saved ? 'Fortsetzen →' : 'Mit AC-130 starten →', 'primary')}
     ${saved ? btn('restart', 'Neue Welt') : '<p class="opTip">Im Tablet findest du Karte, Arsenal und Luftunterstützung.</p>'}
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
    modal.innerHTML = `<div class="opNotice dialog"><small>Einsatz unterbrochen</small><h2>Ausgefallen</h2>
     <p>${esc(reason)} · Dein Weltfortschritt bleibt erhalten.</p>
     ${btn('again', m.hasStory ? 'Ab Kontrollpunkt' : m.spawn() ? 'Bei ' + esc(m.spawn().name) + ' starten' : 'Erneut abspringen', 'primary')}${menu}</div>`
    click('again', ctx.respawn)
  }
  function ausgabe(r) {
    const { titel, gehalten, gefallen, gerettet, posten, zug } = r.paper
    return `<article class="opZeitung">
      <header><span>Nr. ${esc(r.completed)} · Sonderausgabe</span><span>Huttwil · 05:00</span></header>
      <div class="opKopf">Huttwiler Morgenblatt</div>
      <h2>${esc(titel)}</h2>
      <p><strong>HUTTWIL.</strong> ${zug ? 'Ein Frachtbrief aus dem gestoppten Güterzug führte zur Spinnerei.' : 'In der Spinnerei läuft die Druckmaschine wieder.'} Die erste Ausgabe seit Beginn der Angriffe liegt vor. <strong>${esc(gehalten.join(', '))}</strong> ${gehalten.length === 1 ? 'meldet' : 'melden'} Entwarnung.</p>
      ${gefallen.length ? `<p>Der Kontakt zu ${esc(gefallen.join(' und '))} ist abgebrochen. Die Posten sind wieder in gegnerischer Hand.</p>` : ''}
      <footer><b>${esc(posten)} / ${army.posts.length} Posten gesichert</b><b>${esc(gerettet)} gerettet</b></footer>
      ${btn('free', 'Frei weiterspielen', 'primary')}${btn('map', 'Zur Karte')}
    </article>`
  }
  function storyReport(title, r, kind) {
    pause('report', 'opResult')
    modal.innerHTML = r.paper
      ? ausgabe(r)
      : `<div class="opNotice dialog"><small>Auftrag abgeschlossen · ${r.completed}. Durchgang</small><h2>${esc(title)}</h2>
    <p>${r.summary ? esc(r.summary) : `${r.saved} von ${r.people} Menschen ${kind === 'konvoi' ? 'am Bahnhof angekommen' : 'in Sicherheit'}. ${kind === 'konvoi' ? 'In Adlerauge schützt du ihre Weiterfahrt.' : 'Der Zug hat Huttwil verlassen.'}`}</p>
    ${btn('free', 'Frei weiterspielen', 'primary')}${btn('map', 'Zur Karte')}</div>`
    click('free', close)
    click('map', () => open('map'))
  }
  function captured(post, first, etappe) {
    ctx.save(true)
    pause('won', 'opResult')
    modal.innerHTML = `<div class="opNotice dialog"><small>${first ? 'Mission 01 abgeschlossen' : 'Aussenposten gesichert'} · ${m.bases().length} / ${army.posts.length}</small>
    <h2>${esc(post.name)} gesichert</h2>
    <p>${first ? 'Ab jetzt kannst du Folgeaufträge starten oder Huttwil frei erkunden.' : 'Dieser Posten ist für Schnellreise und neue Aufträge bereit.'}</p>
    ${etappe ? '<p class="opEtappe">' + esc(etappe) + '</p>' : ''}
    ${btn('jobs', 'Einsätze auswählen', 'primary')}${btn('free', 'Frei weiterspielen')}</div>`
    click('free', close)
    click('jobs', () => open('jobs'))
  }
  function renderMap(fokus) {
    const lage = ctx.welt.lage()
    const ziele = ctx.welt.ziele()
    const angriff = !lage.pausiert && lage.angriff
    content.innerHTML = `<div class="opMap"><div class="opAtlas"><canvas aria-label="Ortsplan, zum Markieren antippen"></canvas>
   <div class="opZoom"><button data-map="in">+</button><button data-map="out">−</button>
   <button data-map="location">Ich</button><button data-map="all">Alle</button></div><b>N ↑</b></div>
   <div class="opList"><div id="opFocus"></div><div id="opZiele"></div><div class="opListLabel">Posten · ${m.bases().length} / ${army.posts.length}</div><div id="opPosts"></div></div></div>`
    const detail = $('#opFocus'),
      list = $('#opPosts'),
      punkte = $('#opZiele')
    function select(q) {
      const own = q.captured
      const art =
        q === angriff
          ? 'Angriff · ' + lage.rest + ' s'
          : own
            ? q.id === lage.hauptposten
              ? 'Hauptposten'
              : 'Gesichert'
            : q.id
              ? 'Besetzt'
              : q.welt
                ? 'Einsatzziel'
                : 'Markierung'
      const info = q.info
        ? esc(q.info)
        : q.id
          ? stationed(ctx, q) + (own ? ' · ' + ctx.besatzung.staerke(q) + ' Wachen' : '')
          : 'Tippe auf die Karte, um ein Ziel zu wählen.'
      detail.innerHTML = `<small>${art} &nbsp; / &nbsp; ${Math.round(dist(p, q))} m</small>
       <h3>${esc(q.name)}</h3><p>${info}</p>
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
      for (const row of punkte.children) row.classList.toggle('chosen', row.dataset.welt === q.welt)
    }
    for (const q of ziele) {
      const row = document.createElement('button')
      row.dataset.welt = q.welt
      row.innerHTML = `<i class="${q.range ? 'opFlak' : 'opLaster'}"></i><span>${esc(q.name)}</span><small>${Math.round(dist(p, q))} m</small>`
      row.onclick = () => {
        select(q)
        map.choose(q)
        detail.parentNode.scrollTop = 0
      }
      punkte.append(row)
    }
    const reihenfolge = byDistance(p)
    for (const post of [...army.posts].sort(
      (a, b) => Number(b === angriff) - Number(a === angriff) || reihenfolge(a, b),
    )) {
      const row = document.createElement('button')
      row.dataset.id = post.id
      if (post === angriff) row.className = 'opUmkaempft'
      row.innerHTML = `<i class="${post.captured ? 'own' : ''}"></i><span>${esc(post.name)}</span><small>${post === angriff ? 'Angriff · ' + lage.rest + ' s' : Math.round(dist(p, post)) + ' m'}</small>`
      row.onclick = () => {
        select(post)
        map.choose(post)
        detail.parentNode.scrollTop = 0
      }
      list.append(row)
    }
    if (flight.air()) {
      const airButton = document.createElement('button')
      airButton.dataset.page = 'air'
      airButton.textContent = 'Flugpult'
      $('.opZoom').append(airButton)
    }
    map.mount(content, select)
    if (fokus) {
      select(fokus)
      map.choose(fokus)
    }
  }

  function feldzug(lage, konvoi) {
    const { jetzt, gesamt, angriff, rest, ziel, pausiert } = lage
    if (!jetzt) return ''
    const titel = jetzt === gesamt ? 'Huttwil befreit' : 'Nächstes Ziel · ' + ziel + ' Posten halten'
    const flakHinweis =
      lage.flak === lage.stellungen
        ? 'Alle Flak-Stellungen sind ausgeschaltet.'
        : 'Die übrigen Flak-Stellungen kannst du auf der Karte markieren und ausschalten.'
    const hinweis =
      jetzt === gesamt
        ? '<p>Alle Posten sind gesichert. Solange du sie hältst, gibt es keine automatischen Gegenangriffe. Du kannst Huttwil weiter erkunden und Aufträge starten.</p>'
        : `<p>Dein Hauptposten ${esc(m.get(lage.hauptposten)?.name)} bleibt sicher. Hilf den Wachen an den übrigen Posten. Nach 120 Sekunden zählt, ob noch Feinde in der Zone sind. Abgefangener Nachschub verzögert den nächsten Angriff.</p>`
    const leiste = Array.from(
      { length: gesamt },
      (_, i) => '<i class="' + (i < jetzt ? 'own' : i < ziel ? 'next' : '') + '"></i>',
    ).join('')
    let html = `<div class="opFeldzug"><details>
      <summary><b>${titel}</b><span>${jetzt} / ${gesamt} Posten · ${lage.flak} / ${lage.stellungen} Flak${pausiert ? ' · pausiert' : ''}</span>
      <div class="opFortschritt" aria-hidden="true">${leiste}</div></summary>
      ${hinweis}
      <p>${flakHinweis} Die Luftunterstützung bleibt jederzeit verfügbar.</p>
      <p>Beststand ${lage.rekord} / ${gesamt} · ${lage.verteidigt} verteidigt · ${lage.verloren} verloren · ${lage.rueckerobert} zurückerobert · ${lage.abgefangen} Lieferungen gestoppt · ${lage.geliefert} durchgekommen</p>
      ${!pausiert ? btn('lage', 'Auf Karte zeigen') : ''}
      </details>`
    if (angriff && !pausiert)
      html += `<div class="opEreignis dringend"><strong>Angriff · ${esc(angriff.name)} · ${rest} s</strong>
       ${btn('abwehr', 'Auf Karte zeigen')}${['vehicle', 'foot'].includes(ctx.phase) ? btn('verteidigen', 'Schnellreise', 'primary') : ''}</div>`
    if (konvoi)
      html += `<div class="opEreignis"><strong>${esc(konvoi.name)}</strong>${btn('lieferung', 'Verfolgen')}</div>`
    if (lage.hilfe && !pausiert)
      html += `<div class="opEreignis"><strong>Alarm ${lage.alarm} · Verstärkung bei ${esc(lage.hilfe.name)}</strong>${btn('alarm', 'Auf Karte zeigen')}</div>`
    return html + '</div>'
  }

  function jobs() {
    const base = m.base(),
      current = m.current,
      stories = m.storyChoices(),
      choices = m.choices(),
      fronten = m.story?.fronten?.() ?? []
    let html = section('Einsätze', m.completed + ' abgeschlossen · ' + m.bases().length + ' Posten gesichert')
    const lage = ctx.welt.lage()
    const konvoi = ctx.welt.ziele().find((q) => q.welt.startsWith('konvoi/'))
    html += feldzug(lage, konvoi)
    const angebot = m.empfang()
    if (angebot) {
      const q = m.get(angebot.target)
      html += card(
        'Funk · ' + esc(q.name) + ' · ' + Math.round(dist(q, ctx.player)) + ' m',
        angebot.title,
        angebot.brief,
        btn('funk', 'Annehmen', 'primary') + btn('ignorieren', 'Ablehnen'),
      )
    }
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
          const note = stats
            ? j.label
              ? ' · ' + stats.completed + '× geschafft'
              : ' · Zuletzt ' + stats.saved + '/' + stats.people + ' gerettet'
            : ''
          return card(
            String(i + 2).padStart(2, '0') +
              ' / ' +
              (j.label || (j.kind === 'konvoi' ? 'Geschützturm' : 'Soldatendenkmal')) +
              note,
            j.title,
            j.brief,
            btn(j.kind, 'Einsatz starten →', 'primary'),
          )
        })
        .join(
          '',
        )}</div><p>Aufträge ab ${esc(base.name)} · Zum freien Erkunden das Tablet schliessen.</p><div class="opCards">${choices.map((j, i) => card(esc(m.get(j.target).name) + ' · ' + Math.round(dist(base, m.get(j.target))) + ' m', j.title, j.brief, btn('job' + i, 'Starten →', 'primary'))).join('')}</div>`
    if (fronten.length)
      html += card(
        '05:00 · Verteidigung',
        'Front markieren',
        'Das Ziel folgt dem nächsten Angreifer am gewählten Posten.',
        fronten
          .map((f, i) =>
            btn(
              'front' + i,
              esc(f.name) + ' · ' + (f.count ? f.count + ' Gegner' : 'sicher'),
              f.active ? 'primary' : '',
            ),
          )
          .join(''),
      )
    if (!current && m.records.ausgabe?.paper) html += btn('zeitung', 'Letzte Ausgabe lesen')
    content.innerHTML = html
    if ($('#op_lage')) click('lage', () => open('map', lage.angriff || ctx.welt.ziele()[0]))
    if ($('#op_abwehr')) click('abwehr', () => open('map', lage.angriff))
    if ($('#op_verteidigen')) click('verteidigen', () => ctx.travel(lage.angriff))
    if ($('#op_alarm')) click('alarm', () => open('map', lage.hilfe))
    if (konvoi)
      click('lieferung', () => {
        m.waypoint(konvoi)
        if (flight.air()) flight.focus(konvoi)
        close()
      })
    if (angebot) {
      click('funk', () => {
        if (m.start(angebot.kind)) close()
      })
      click('ignorieren', () => {
        m.ablehnen()
        jobs()
      })
    }
    if ($('#op_zeitung'))
      click('zeitung', () => storyReport('Die letzte Ausgabe', m.records.ausgabe, 'ausgabe'))
    fronten.forEach((f, i) => {
      if (f.count)
        click('front' + i, () => {
          m.story.waehlen(i)
          close()
        })
      else $('#op_front' + i).disabled = true
    })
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
    if (flight.air()) {
      content.innerHTML = '<div id="opFlightPanel"></div>'
      flight.panel($('#opFlightPanel'), () => open('map'))
      return
    }
    const entries = flugliste88.map((id) => [id, systems[id]])
    content.innerHTML =
      section('Luftunterstützung', '7 Systeme · Unbegrenzt verfügbar') +
      (ctx.mobile
        ? '<p>Station wählen und über die Karte ausrichten. Ziehe zum Nachführen direkt auf der Feuertaste. Dein Soldat bleibt am Boden angreifbar.</p>'
        : '<p>1–7 Station · B Kaliber · R Wärmebild · V Polarität · M oder Mausrad Zoom · K Kreisen · I Ziel · Leertaste Aussenansicht · F Zurück. Dein Soldat bleibt am Boden angreifbar.</p>') +
      '<div class="opCards">' +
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
      (ctx.mobile
        ? '<p>Am Fahrzeug einsteigen und den Sitz mit der Wechseltaste wählen. Halte im Heli die Pfeiltasten zum Steigen oder Sinken.</p>'
        : '<p>F Ein- und Aussteigen · Q Sitzwechsel · WASD Steuern · Leertaste und Strg Flughöhe · B Geschütz · R Laden · M Optik.</p>') +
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
      '<p>Die Minikarte zeigt Gegner bis 75 m zu Fuss und 150 m im Fahrzeug, auch hinter Mauern. Rote Dreiecke zeigen nach oben oder unten, wenn ein Gegner höher oder tiefer steht. Orange markiert Fahrzeuge und Helis. Tippe für die Karte oder halte den Kreis gedrückt, um ihn anzupassen.</p>' +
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
     <div class="opCards">${
       ctx.mobile
         ? card(
             '01 / Unterwegs',
             'Bewegung',
             'Links ziehen zum Gehen. Über den Ring ziehen zum Sprinten. Rechts wischen zum Umsehen. Im Sprint ducken zum Rutschen.',
           ) +
           card(
             '02 / Arsenal',
             'Waffen',
             'Auf der Feuertaste ziehen zum Nachführen. Wechsel halten für Waffenrad, Umbau und Feldbefehle.',
           ) +
           card(
             '03 / Optionen',
             'Touch-Profil',
             'Über Pause und Optionen kannst du Tasten verschieben und die Seiten vertauschen.',
           )
         : card(
             '01 / Unterwegs',
             'Bewegung',
             'WASD gehen · Shift sprinten · C ducken · Leertaste springen · Q/E lehnen · F benutzen · L Gämse.',
           ) +
           card(
             '02 / Arsenal',
             'Waffen',
             '1–4 oder Rad wechseln · B Funktion · R laden · U umbauen · T Unterlauf · M Optik · G Granate · V Nahkampf · Z Fokus.',
           ) +
           card(
             '03 / Tablet',
             'Schnellzugriff',
             'Tab Karte · O Luftunterstützung · J Einsätze · N Feldbefehle · Esc Pause.',
           )
     }</div>
     <p><a href="./huttwil/einsatz/modelle/README.md" target="_blank" rel="noopener">Fahrzeugmodelle und Lizenzen</a> · Denkmalposition <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap-Mitwirkende</a> · ©swisstopo · Amtliche Vermessung vereinfacht © Amt für Geoinformation des Kantons Bern</p>`
    $('#opStripMode').value = ctx.options.strip
    $('#opWeather').value = s.wetter
    $('#opRate').value = s.modus
    for (const field of root.querySelectorAll('.opWeather select,.opWeather input'))
      field.onchange = () => {
        if (field.id === 'opStripMode') {
          const pref = document.getElementById('pref-strip')
          pref.value = field.value
          pref.dispatchEvent(new Event('input'))
          ctx.strip.reset()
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
  function open(key, fokus) {
    if (['intro', 'dead'].includes(ctx.phase)) return
    pause(key, 'opOverlay')
    dock()
    modal.innerHTML = `<div class="tabs10 opTabs">${nav}</div><div id="opContent" data-tab="${key}"></div>`
    const tab = modal.querySelector('[data-page="' + key + '"]')
    tab.setAttribute('aria-pressed', 'true')
    tab.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    content = $('#opContent')
    ;({
      map: () => renderMap(fokus),
      jobs,
      air,
      cars,
      intel,
      pause: system,
      arms: () => ctx.arsenal.mount(content),
    })[key]()
    content.scrollTop = 0
  }
  root.addEventListener('click', (e) => {
    const q = e.target.closest('[data-page]')
    if (q) open(q.dataset.page)
    if (e.target.closest('.opHome')) {
      e.preventDefault()
      ctx.menu('huttwil')
    }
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
    sync: display.sync,
    verbergen: display.verbergen,
    dispose() {
      clearTimeout(timer)
      display.dispose()
      restore?.()
      root.remove()
    },
    resize() {
      map.resize()
    },
  }
}

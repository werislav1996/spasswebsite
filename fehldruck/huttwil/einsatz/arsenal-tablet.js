import { fitsSlot, slotNumber, groups, waehleTeil, validConfig } from '../../ausruestung.js'
import { capacity, GUNS, weaponSpec, werkstattWerte, loadTypes, loadName, VARIANTS } from '../../weapons.js'
import { unterTypen, unterName } from '../../unterlauf.js'
import { werkbankKlassen, werkbankKlasse } from '../../werkstatt-klassen.js'
import { bank3D } from '../../werkstatt-bank-3d.js'
import { ausruesten, einsatzweite, katalog, profil, titel } from './arsenal-lager.js'

const varianten = (id) => Object.entries(VARIANTS).filter(([, v]) => v.id === id)
const normal = (text) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
const suchtext = new Map(
  katalog.map((id) => [
    id,
    normal(
      [GUNS[id].name, id, werkbankKlasse.get(id).label, ...varianten(id).map(([, v]) => v.name)].join(' '),
    ),
  ]),
)
const plätze = ['Seitenwaffe', 'Hauptwaffe A', 'Hauptwaffe B', 'Taktisches Gerät']
const sondertext = {
  chronos: 'B schaltet die Zielmarkierung ein. Feuer halten, bis zu fünf Ziele markieren und loslassen.',
  throwing: 'Feuer wirft ein Messer. B löst einen Hieb aus.',
  tomahawk: 'B kurz drücken zum Werfen, halten für die Parade. Zum Beil gehen, um es aufzuheben.',
  luchs:
    'Mit T Normalbolzen, Kamera, Seil oder Geräuschsensor wählen. Nach einem Kameratreffer mit B verbinden, mit T die Kamera wechseln.',
  gaemse: 'Feuer setzt den Greifhaken. B löst das Seil.',
  alpenblick:
    'B wechselt den Luftauftrag. Feuer bis zur Bestätigung halten und loslassen. F beendet die Kamera.',
  hornisse:
    'B wählt Angriff oder Aufklärung. Mit Feuer starten, mit WASD fliegen. Mit Leertaste steigen, mit C sinken. R ruft die Aufklärungsdrohne zurück.',
  murmeltier:
    'Feuer setzt die Raupe ab. WASD fährt, B wechselt die Sicht. T schaltet Wache, Folgen und Handbetrieb durch. R ruft zurück.',
  steinwaechter:
    'Mit T auf einer ebenen Fläche aufstellen oder wieder aufnehmen. B schaltet auf die Turmkamera, F zurück zur Wache.',
  intervention:
    'Beim Zielen misst das Visier automatisch. B hält die Entfernung fest oder gibt sie wieder frei. M wechselt den Zoom.',
  sticky:
    'Bis zu sechs Haftladungen setzen. T schaltet zwischen allen, einzelnen, Näherung und Lichtschranke um. B zündet.',
  tvrocket:
    'Feuer startet die Rakete. Über die Bordkamera lenken. F löst die Verbindung und die Rakete fliegt weiter.',
  javelin:
    'Ziel im Visier halten. B wechselt vor dem Schuss den Anflug, danach die Flugkamera. F kehrt zurück.',
  mortar:
    'Zielen zeigt die Flugbahn. B wählt den Bogen. T übernimmt ein markiertes Ziel oder wählt den Doppelschlag.',
  billard:
    'B wechselt zwischen direktem Aufschlag und einem Abpraller. Zielen zeigt Flugbahn und Kontaktpunkt.',
  shield: 'B hebt oder senkt den Schild. Während des Schusses ist die Deckung offen.',
  quad: 'B schaltet die Zielsuche ein. Visier bis zur Bestätigung auf dem Gegner halten, dann feuern.',
  taser: 'Treffer halten den Kontakt. B löst den Folgeimpuls aus.',
}
const zeichnen = (tag, text, klasse) => {
  const e = document.createElement(tag)
  if (text) e.textContent = text
  if (klasse) e.className = klasse
  return e
}
const steuertipp = (text) => text || ''

export function werkbank(lager, beziehen, auffuellen) {
  const vier = lager.w.slots.length === 4
  const reihe = vier ? [1, 2, 0, 3] : [0, 1]
  const nummer = (i) => (vier ? slotNumber(i) : i + 1)
  const name = (i) => (vier ? plätze[i] : ['Primärwaffe', 'Sekundärwaffe'][i])
  const root = zeichnen('div', null, 'ars')
  root.innerHTML = `
    <div class="ars-gepaeck">
      ${reihe.map((i) => `<button type="button" data-platz="${i}"><small>0${nummer(i)} · ${name(i)}</small><strong></strong></button>`).join('')}
      <button type="button" class="ars-vorrat" aria-label="Reserve füllen" title="Waffen, Unterläufe und Granaten auffüllen">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18v12H3zm2 0V4h14v4m-7 3v6m-3-3h6"/></svg>
        <span>Reserve füllen</span>
      </button>
    </div>
    <div class="ars-korpus">
      <section class="ars-auswahl" aria-label="Waffenkatalog">
        <div class="ars-filter">
          <label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>
            <input type="search" aria-label="Waffen suchen" placeholder="Waffe suchen" autocomplete="off"></label>
          <select class="ars-klasse" aria-label="Waffenklasse"></select>
        </div>
        <div class="ars-zeile"><small class="ars-anzahl"></small>
          <button class="ars-leeren" type="button">Filter löschen</button></div>
        <div class="ars-liste"></div>
        <select class="ars-kompakt" aria-label="Waffe wählen"></select>
      </section>
      <section class="ars-detail" aria-label="Waffe bearbeiten">
        <div class="ars-kopf">
          <div><small class="ars-typ"></small><h3></h3></div>
          <button type="button" class="ars-beziehen">Ausrüsten</button>
        </div>
        <div class="ars-buehne">
          <canvas tabindex="0" aria-label="3D-Modell mit Maus oder Pfeiltasten drehen"></canvas>
          <div class="ars-zoom">
            <button type="button" data-zoom="-15" aria-label="Verkleinern">−</button>
            <button type="button" class="bankZentrum" title="Ansicht zurücksetzen">100 %</button>
            <button type="button" data-zoom="15" aria-label="Vergrössern">+</button>
          </div>
        </div>
        <div class="ars-werte"></div>
        <div class="ars-zeile"><small>Werkbank</small>
          <button class="ars-serie" type="button">Serienzustand</button></div>
        <div class="ars-umbau">
          <div class="ars-teile"></div>
          <p class="ars-hinweis"></p>
        </div>
        <div role="status" class="ars-meldung"></div>
      </section>
    </div>`
  const el = (sel) => root.querySelector(sel)
  const suche = el('input'),
    filter = el('.ars-klasse'),
    liste = el('.ars-liste'),
    kompakt = el('.ars-kompakt')
  const teile = el('.ars-teile'),
    aktion = el('.ars-beziehen'),
    hinweis = el('.ars-hinweis')
  const plätzeElement = [...root.querySelectorAll('[data-platz]')]
  let bank, platz, id, entwurf, g
  filter.add(new Option('Alle Klassen', ''))
  for (const k of werkbankKlassen) filter.add(new Option(k.label, k.key))
  function meldung(text) {
    el('.ars-meldung').textContent = text
  }
  function auswahl() {
    const suchwort = normal(suche.value)
    const ids = katalog.filter(
      (k) =>
        (!filter.value || werkbankKlasse.get(k).key === filter.value) && suchtext.get(k).includes(suchwort),
    )
    liste.replaceChildren()
    kompakt.replaceChildren()
    kompakt.add(new Option(ids.length ? 'Waffe wählen …' : 'Keine Treffer', ''))
    el('.ars-anzahl').textContent = ids.length + ' / ' + katalog.length + ' Waffen'
    el('.ars-leeren').hidden = !(filter.value || suche.value)
    for (const k of ids) {
      const name = titel(k, lager.w.mods[k]?.variant)
      const b = zeichnen('button')
      b.type = 'button'
      b.dataset.waffe = k
      b.setAttribute('aria-pressed', String(k === id))
      const j = lager.w.slots.findIndex((g) => g?.id === k)
      b.append(zeichnen('strong', name), zeichnen('span', werkbankKlasse.get(k).label))
      if (j >= 0) b.append(zeichnen('i', String(nummer(j))))
      liste.append(b)
      kompakt.add(new Option(name, k, false, k === id))
    }
    if (!ids.length) liste.append(zeichnen('p', 'Keine passende Waffe.'))
    if (!ids.includes(id)) kompakt.value = ''
  }
  function positionieren() {
    const b = liste.querySelector('[aria-pressed="true"]')
    if (!b) return
    const oben = b.getBoundingClientRect().top - liste.getBoundingClientRect().top
    if (oben < 0 || oben + b.offsetHeight > liste.clientHeight) {
      const start = b.previousElementSibling?.previousElementSibling ?? b.previousElementSibling ?? b
      liste.scrollTop += start.getBoundingClientRect().top - liste.getBoundingClientRect().top
    }
  }
  function ausstattung() {
    plätzeElement.forEach((b) => {
      const i = Number(b.dataset.platz)
      const k = lager.w.slots[i]?.id
      b.querySelector('strong').textContent = k ? titel(k, lager.w.mods[k]?.variant) : 'Leer'
      b.setAttribute('aria-pressed', String(i === platz))
    })
  }
  function ansicht() {
    const v = entwurf.variant,
      w = { ...lager.w, slot: 0, slots: [g], mods: { [id]: entwurf } }
    const werte = werkstattWerte(w),
      spec = weaponSpec(w)
    const titelText = titel(id, v)
    el('h3').textContent = titelText
    el('.ars-typ').textContent = werkbankKlasse.get(id).label + ' · ' + name(platz)
    aktion.textContent = 'Ausrüsten'
    aktion.title = titelText + ' als ' + name(platz) + ' ausrüsten'
    const stats = el('.ars-werte')
    stats.replaceChildren()
    const schaden =
      spec.pellets > 1 ? spec.pellets + ' × ' + Math.round(spec.damage) : Math.round(spec.damage)
    const magazin = id === 'bar' ? '∞' : (g.akimbo ? '2 × ' : '') + capacity(g, v)
    for (const [label, wert] of [
      ['Schaden', schaden],
      ['Reichweite', einsatzweite(id, werte.range) + ' m'],
      ['Magazin', magazin],
      ['Schuss/min', werte.rate ? Math.round(60 / werte.rate) : '–'],
    ]) {
      const stat = zeichnen('div')
      stat.append(zeichnen('span', label), zeichnen('strong', String(wert)))
      stats.append(stat)
    }
    const pos = el('.ars-umbau').scrollTop
    teile.replaceChildren()
    const modelle = varianten(id)
    if (modelle.length)
      feld(
        'variant',
        'Ausführung',
        [
          { value: null, label: 'Serie' },
          ...modelle.map(([value, q]) => ({ value, label: q.name, hint: q.hint })),
        ],
        v,
      )
    const sorten = loadTypes(id, v)
    if (sorten.length > 1)
      feld(
        'load',
        'Munition',
        sorten.map((value) => ({ value, label: loadName(id, value) })),
        entwurf.load,
      )
    if (unterTypen(g).length > 1)
      feld(
        'underLoad',
        'Unterlaufmunition',
        unterTypen(g).map((value) => ({ value, label: unterName(g, value) })),
        entwurf.underLoad,
      )
    for (const row of groups(g, v)) feld(row.key, row.label, row.options, entwurf.config[row.key])
    el('.ars-umbau').scrollTop = pos
    hinweis.textContent = sondertext[id] || steuertipp((VARIANTS[v] || GUNS[id]).hint)
    bank.zeige({ ...g, variant: v })
  }
  function feld(key, label, options, aktuell) {
    const box = zeichnen('label'),
      wahl = zeichnen('select')
    wahl.dataset.teil = key
    box.append(zeichnen('span', label), wahl)
    for (const [i, o] of options.entries()) {
      const opt = new Option(o.label, String(i), false, o.value === aktuell)
      opt.disabled = !!o.disabled
      opt.title = steuertipp(o.disabled || o.hint)
      wahl.add(opt)
    }
    wahl.title = wahl.selectedOptions[0]?.title || label
    wahl.onchange = () => {
      const o = options[wahl.selectedIndex]
      if (key === 'variant') entwurf = { variant: o.value }
      else if (key === 'load' || key === 'underLoad') entwurf[key] = o.value
      else {
        const c = waehleTeil(g, key, o.value, entwurf.variant)
        if (!validConfig(g, entwurf.variant, c)) {
          wahl.selectedIndex = options.findIndex((a) => a.value === aktuell)
          meldung('Dieses Teil passt nicht zum aktuellen Aufbau.')
          return
        }
        entwurf.config = c
      }
      entwurfSetzen()
      meldung(steuertipp(o.hint) || 'Änderungen mit «Ausrüsten» übernehmen.')
      teile.querySelector('[data-teil="' + key + '"]')?.focus({ preventScroll: true })
    }
    teile.append(box)
  }
  function entwurfSetzen() {
    const v = entwurf.variant
    g = ausruesten(id, entwurf)
    entwurf = profil(g, v)
    ansicht()
  }
  function wählen(k) {
    id = k
    if (vier) {
      const getragen = lager.w.slots.findIndex((g) => g?.id === id)
      const tausch =
        getragen < 0 || (lager.w.slots[platz] ? fitsSlot(lager.w.slots[platz].id, getragen) : getragen !== 0)
      if (!fitsSlot(id, platz) || !tausch)
        platz = getragen >= 0 ? getragen : reihe.find((i) => fitsSlot(id, i))
    }
    entwurf = { ...lager.w.mods[id] }
    el('.ars-umbau').scrollTop = 0
    meldung('')
    ausstattung()
    auswahl()
    positionieren()
    entwurfSetzen()
  }
  function zurücksetzen() {
    suche.value = ''
    filter.value = ''
    auswahl()
    positionieren()
  }
  liste.onclick = (e) => {
    const b = e.target.closest('[data-waffe]')
    if (b) wählen(b.dataset.waffe)
  }
  kompakt.onchange = () => {
    if (kompakt.value) wählen(kompakt.value)
  }
  suche.oninput = filter.onchange = () => {
    auswahl()
    liste.scrollTop = 0
  }
  suche.onkeydown = (e) => {
    if (e.key === 'Enter') {
      const b = liste.querySelector('button')
      if (b) wählen(b.dataset.waffe)
    }
  }
  el('.ars-leeren').onclick = zurücksetzen
  plätzeElement.forEach(
    (b) =>
      (b.onclick = () => {
        platz = Number(b.dataset.platz)
        zurücksetzen()
        wählen(
          lager.w.slots[platz]?.id ??
            katalog.find((k) => fitsSlot(k, platz) && !lager.w.slots.some((g) => g?.id === k)),
        )
      }),
  )
  el('.ars-vorrat').onclick = () => {
    auffuellen()
    meldung('Reserven und Granaten aufgefüllt.')
  }
  el('.ars-serie').onclick = () => {
    entwurf = {}
    entwurfSetzen()
    meldung('Serienzustand gewählt. Mit «Ausrüsten» übernehmen.')
  }
  aktion.onclick = () => {
    beziehen(platz, id, entwurf)
    ausstattung()
    auswahl()
    positionieren()
    meldung(titel(id, entwurf.variant) + ' als ' + name(platz) + ' ausgerüstet.')
  }
  return {
    dispose() {
      bank?.dispose()
    },
    zeige(container) {
      container.replaceChildren(root)
      bank ??= bank3D(root)
      platz = lager.w.slot
      wählen(lager.w.slots[platz].id)
    },
  }
}

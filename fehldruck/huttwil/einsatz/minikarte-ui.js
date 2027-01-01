import { minikarte } from './minikarte.js'

const key = 'fehldruck.huttwil.minikarte.v1'
const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
const format = () => innerWidth >= innerHeight ? 'landscape' : 'portrait'

// Die Tastenpositionen gehören FEHLDRUCK. Nur die Karte weicht aus.
// Die nächste freie Position liegt am Wunschort oder an einem Rand
// eines Hindernisses. Das gilt auch bei selbst verschobenen Tasten.
function platz(x, y, w, h, rand, felder, abstand = 6) {
  const rechts = innerWidth - rand - w, unten = innerHeight - rand - h
  if (rechts < rand || unten < rand) return
  x = clamp(x, rand, rechts)
  y = clamp(y, rand, unten)
  const xs = [x, rand, rechts], ys = [y, rand, unten]
  for (const f of felder) {
    xs.push(f.left - abstand - 1 - w, f.right + abstand + 1)
    ys.push(f.top - abstand - 1 - h, f.bottom + abstand + 1)
  }
  let punkt, distanz = Infinity
  for (const a of xs) {
    if (a < rand || a > rechts) continue
    for (const b of ys) {
      if (b < rand || b > unten) continue
      const d = (a - x) ** 2 + (b - y) ** 2
      if (d >= distanz) continue
      if (felder.some(f => a < f.right + abstand && a + w > f.left - abstand && b < f.bottom + abstand && b + h > f.top - abstand)) continue
      punkt = { left: a, top: b, right: a + w, bottom: b + h }
      if (d === 0) return punkt
      distanz = d
    }
  }
  return punkt
}

export function minikartenUI(ctx) {
  const game = document.getElementById('game')
  const knopf = document.createElement('button')
  knopf.id = 'opMinikarte'
  knopf.type = 'button'
  knopf.hidden = true
  knopf.title = 'Karte öffnen · Halten, um Position und Grösse anzupassen'
  knopf.setAttribute('aria-label', knopf.title)
  knopf.setAttribute('aria-haspopup', 'dialog')
  knopf.setAttribute('aria-controls', 'opMiniWerkzeug')
  knopf.setAttribute('aria-expanded', 'false')
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  knopf.append(canvas)
  const leiste = document.createElement('div')
  leiste.id = 'opMiniWerkzeug'
  leiste.hidden = true
  leiste.setAttribute('role', 'group')
  leiste.setAttribute('aria-label', 'Minikarte verschieben oder Grösse anpassen')
  leiste.innerHTML = `
    <button type="button" id="opMiniMinus" aria-label="Minikarte verkleinern">−</button>
    <button type="button" id="opMiniPlus" aria-label="Minikarte vergrössern">+</button>
    <button type="button" id="opMiniStandard" aria-label="Standard" title="Standard">Standard</button>
    <button type="button" id="opMiniFertig">Fertig</button>`
  const [minus, plus, standard, fertig] = leiste.children
  game.querySelector('#touch').before(knopf, leiste)
  const karte = minikarte(ctx, canvas)
  const hud = document.querySelectorAll(
    '#goal,#auftrag,#health,#alarm,#armament,#pause,#tabletTaste10,#fahrzustand,#abwehr,#anflug,' +
    '#stick,#touch > button,#strip,#cyclePrompt,#kurzbefehle,#dragMouse,#radio7,#prompt,#hint,#bubble,#salvage,#opToast',
  )
  const profile = { landscape: {}, portrait: {} }
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    for (const [name, profil] of Object.entries(profile)) {
      const s = saved?.[name]
      if (Number.isFinite(s?.skala)) profil.skala = clamp(s.skala, 0.75, 1.5)
      if ([s?.x, s?.y].every(v => Number.isFinite(v) && v >= 0 && v <= 1)) {
        profil.x = s.x
        profil.y = s.y
      }
    }
  } catch {}

  let profil = profile[format()], felder, bedienung, fadenkreuz, rand, position, kontakt, timer, werkzeug
  let sichtbar = false, neu = true, letzterRadius
  // Kein Auslesen des DOM im laufenden Kartenbild. Nur wenn das HUD seine
  // Abmessungen ändert, werden die gesperrten Bereiche neu bestimmt.
  function messen() {
    const css = getComputedStyle(document.getElementById('touch'))
    rand = Math.max(10, ...['Left', 'Right', 'Top', 'Bottom'].map(k => parseFloat(css['padding' + k]) || 0))
    felder = []
    bedienung = []
    for (const el of hud) {
      if (el.hidden) continue
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) continue
      felder.push(r)
      if (el.matches('button,#stick,#armament,#goal')) bedienung.push(r)
    }
    const x = innerWidth / 2, y = innerHeight / 2
    fadenkreuz = { left: x - 37, right: x + 37, top: y - 37, bottom: y + 37 }
    neu = false
  }
  function setzen(knoten, p) {
    knoten.style.left = p.left + 'px'
    knoten.style.top = p.top + 'px'
  }
  function layout(x, y) {
    if (!sichtbar) return
    if (neu) messen()
    const basis = clamp(Math.min(innerWidth, innerHeight) * 0.27, 102, 166)
    const skala = profil.skala ?? 1
    const gesperrt = [...felder, fadenkreuz]
    const ziel = Math.round(basis * skala)
    function suche(d) {
      const a = x ?? (profil.x != null ? profil.x * innerWidth : rand + d / 2)
      const b = y ?? (profil.y != null ? profil.y * innerHeight : rand + d / 2)
      return platz(a - d / 2, b - d / 2, d, d, rand, gesperrt)
    }
    let p = suche(ziel)
    if (!p) {
      // Auch im engsten Tastenprofil darf „+“ die Karte nie verkleinern.
      let min = 60, max = ziel - 1
      while (min <= max) {
        const d = Math.floor((min + max) / 2), q = suche(d)
        if (q) {
          p = q
          min = d + 1
        } else max = d - 1
      }
    }
    if (!p) {
      knopf.hidden = true
      schliessen()
      return
    }
    knopf.hidden = false
    position = p
    setzen(knopf, p)
    const d = Math.round(p.right - p.left)
    knopf.style.width = knopf.style.height = d + 'px'
    if (!leiste.hidden) {
      minus.disabled = d <= Math.round(basis * 0.75)
      plus.disabled = skala >= 1.5 || d < ziel
      werkzeug.skala = Math.min(skala, Math.ceil(d / basis * 8) / 8)
      const { width: w, height: h } = werkzeug
      const a = p.left + (d - w) / 2, b = p.bottom + 9
      // Auf sehr kleinen Displays darf beim Bearbeiten das Fadenkreuz
      // kurz verdeckt sein. Die Karte selbst bleibt zum Ziehen frei.
      const ort = platz(a, b, w, h, rand, [...gesperrt, p]) ??
        platz(a, b, w, h, rand, [...felder, p], 0) ??
        platz(a, b, w, h, rand, [...bedienung, p], 0)
      if (ort) setzen(leiste, ort)
      else schliessen()
    }
  }
  function loslassen() {
    clearTimeout(timer)
    if (kontakt && knopf.hasPointerCapture(kontakt.id)) knopf.releasePointerCapture(kontakt.id)
    kontakt = null
  }
  function schliessen() {
    loslassen()
    if (leiste.hidden) return
    leiste.hidden = true
    knopf.setAttribute('aria-expanded', 'false')
    try {
      localStorage.setItem(key, JSON.stringify(profile))
    } catch {}
  }
  function bearbeiten() {
    if (!sichtbar || ctx.paused) return
    leiste.hidden = false
    werkzeug = { width: leiste.offsetWidth, height: leiste.offsetHeight }
    knopf.setAttribute('aria-expanded', 'true')
    layout()
  }
  function oeffnen() {
    if (sichtbar && leiste.hidden && !ctx.paused) ctx.ui.open('map')
  }
  knopf.onpointerdown = (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (kontakt || e.button !== 0) return
    knopf.setPointerCapture(e.pointerId)
    kontakt = {
      id: e.pointerId, x: e.clientX, y: e.clientY,
      mitteX: (position.left + position.right) / 2, mitteY: (position.top + position.bottom) / 2,
    }
    if (leiste.hidden) timer = setTimeout(bearbeiten, 500)
  }
  knopf.onpointermove = (e) => {
    if (kontakt?.id !== e.pointerId) return
    e.stopPropagation()
    const dx = e.clientX - kontakt.x, dy = e.clientY - kontakt.y
    if (!kontakt.bewegt && dx * dx + dy * dy < 8 ** 2) return
    kontakt.bewegt = true
    clearTimeout(timer)
    if (leiste.hidden) return
    layout(kontakt.mitteX + dx, kontakt.mitteY + dy)
    profil.x = (position.left + position.right) / (2 * innerWidth)
    profil.y = (position.top + position.bottom) / (2 * innerHeight)
  }
  knopf.onpointerup = (e) => {
    if (kontakt?.id !== e.pointerId) return
    e.stopPropagation()
    const tippen = !kontakt.bewegt && leiste.hidden
    loslassen()
    if (tippen) oeffnen()
  }
  knopf.onpointercancel = knopf.onlostpointercapture = (e) => {
    if (kontakt?.id === e.pointerId) loslassen()
  }
  knopf.oncontextmenu = e => e.preventDefault()
  // Tastatur und Vorlesehilfen senden auch Klicks ohne Pointer-Ereignis.
  knopf.onclick = e => { if (e.detail === 0) oeffnen() }
  leiste.onpointerdown = e => e.stopPropagation()
  for (const el of [knopf, leiste]) {
    el.onkeydown = e => {
      if (e.code === 'Space' || e.code === 'Enter') e.stopPropagation()
    }
  }
  function groesse(delta) {
    profil.skala = clamp(werkzeug.skala + delta, 0.75, 1.5)
    layout()
  }
  minus.onclick = () => groesse(-0.125)
  plus.onclick = () => groesse(0.125)
  standard.onclick = () => {
    profil = profile[format()] = {}
    layout()
  }
  fertig.onclick = schliessen
  const beobachten = new ResizeObserver(() => { neu = true })
  for (const feld of hud) beobachten.observe(feld)
  function resize() {
    schliessen()
    profil = profile[format()]
    neu = true
  }
  window.addEventListener('resize', resize)
  return {
    update(zeigen, radius) {
      if (sichtbar !== zeigen) {
        sichtbar = zeigen
        neu = true
        if (!zeigen) {
          schliessen()
          knopf.hidden = true
        }
      }
      if (!zeigen) return
      if (radius !== letzterRadius) {
        letzterRadius = radius
        knopf.dataset.radius = radius
        knopf.setAttribute('aria-label', `Minikarte, Umkreis ${radius} Meter. ${knopf.title}`)
      }
      if (neu && !kontakt) layout()
      if (!knopf.hidden) karte.zeichnen(radius)
    },
    dispose() {
      schliessen()
      beobachten.disconnect()
      window.removeEventListener('resize', resize)
      karte.dispose()
      knopf.remove()
      leiste.remove()
    },
  }
}

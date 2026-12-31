// Dieselben Modelle und Montageregeln wie in der FEHLDRUCK-Werkstatt.
// Eine Bestellung liefert ein neues Exemplar. Der Wechsel zwischen den
// beiden tatsächlich getragenen Waffen behält dagegen alle Patronen bei.
import { config, validConfig } from '../../ausruestung.js'
import {
  capacity,
  createWeapons,
  GUNS,
  loadTypes,
  makeGun,
  maxReserve,
  nachtrag,
  planGun,
  reserveOf,
  VARIANTS,
} from '../../weapons.js'
import { initialAmmo } from '../../munition.js'
import { bestuecken128 } from '../../mechanik128.js'
import { ausgabe, unterKapazität, unterTypen } from '../../unterlauf.js'
import { werkbankKlassen, werkbankKlasse } from '../../werkstatt-klassen.js'

export const katalog = werkbankKlassen.flatMap((k) => k.ids)
export const titel = (id, v) => VARIANTS[v]?.name ?? GUNS[id].name
const menge = (n, max) => (Number.isInteger(n) && n >= 0 && n <= max ? n : max)

export function profil(g, variant = null) {
  return {
    variant,
    config: config(g, variant),
    load: g.selected ?? 'normal',
    ...(g.under ? { underLoad: g.under.selected } : {}),
  }
}

export function ausruesten(id, profil = {}, bestand = {}) {
  const g = makeGun(id)
  const v = VARIANTS[profil.variant]?.id === id ? profil.variant : null
  const c = validConfig(g, v, profil.config) ? profil.config : config(g, v)
  const a = planGun(g, v, c, true).gun ?? g
  const sorten = loadTypes(id, v)
  const k = sorten.includes(profil.load) ? profil.load : sorten[0]
  const cap = capacity(a, v)
  a.mag = menge(bestand.mag, cap)
  a.left = a.akimbo ? menge(bestand.left, cap) : 0
  a.leftLoaded = !!a.akimbo
  for (const [rad, n] of [
    [a.chambers, a.mag],
    [a.leftChambers, a.left],
  ]) {
    if (rad) rad.forEach((_, i) => (rad[i] = i < n ? 'live' : 'spent'))
  }
  if (a.chambers) a.spent = cap - a.mag
  if (a.leftChambers) a.leftSpent = cap - a.left
  if (a.magazine === 'coupled') {
    a.zweitMag = menge(bestand.zweitMag, cap)
    if (k !== 'normal') a.zweitRounds = Array(a.zweitMag).fill(k)
  }
  if (a.under) {
    const u = a.under
    if (unterTypen(a).includes(profil.underLoad)) u.selected = profil.underLoad
    u.rounds = Array(menge(bestand.unter, unterKapazität[a.support])).fill(u.selected)
  }
  initialAmmo(a, k)
  bestuecken128(a)
  a.reserve = menge(bestand.reserve, maxReserve(id))
  return a
}

function bestand(g) {
  return {
    id: g.id,
    mag: g.mag,
    left: g.left,
    zweitMag: g.zweitMag,
    reserve: reserveOf(g),
    unter: g.under?.rounds.length,
  }
}

export function lager(saved) {
  let w = createWeapons()
  const profile = {}
  for (const [id, p] of Object.entries(saved?.profile ?? {})) {
    if (!werkbankKlasse.has(id) || !p || !validConfig({ id }, p.variant, p.config)) continue
    profile[id] = profil(ausruesten(id, p), p.variant)
  }
  w.mods = profile
  w.slot = saved?.slot === 1 ? 1 : 0
  w.slots = ['sg550', 'pistol'].map((basis, i) => {
    const b = saved?.slots?.[i]
    const id = werkbankKlasse.has(b?.id) ? b.id : basis
    return ausruesten(id, profile[id], b ?? {})
  })
  for (const [key, a] of Object.entries(w.underStock)) {
    a.normal = menge(saved?.unter?.[key], a.normal)
  }

  function merken() {
    for (const g of w.slots) profile[g.id] = profil(g, profile[g.id]?.variant)
  }
  function save() {
    merken()
    const unter = Object.fromEntries(Object.entries(w.underStock).map(([k, b]) => [k, b.normal]))
    return { slot: w.slot, slots: w.slots.map(bestand), unter, profile: { ...profile } }
  }
  // Die andere Handwaffe bleibt erhalten. Erneutes Anfordern derselben
  // Waffe an einem anderen Platz tauscht die beiden Exemplare.
  function beziehen(slot, id, p, t) {
    merken()
    const g = ausruesten(id, p)
    profile[id] = profil(g, p.variant)
    const slots = w.slots.slice()
    if (slots[1 - slot].id === id) slots[1 - slot] = slots[slot]
    slots[slot] = g
    w = { ...createWeapons(), slots, slot, mods: profile, draw: t, ready: t + 0.32, serial: w.serial }
  }
  function auffuellen() {
    merken()
    for (const g of w.slots) {
      const n = Math.max(0, maxReserve(g.id) - reserveOf(g))
      g.reserve += n
      nachtrag(w, g, n)
    }
    w.underStock = ausgabe()
  }
  return {
    get w() {
      return w
    },
    merken,
    save,
    beziehen,
    auffuellen,
  }
}

// Spielfeld und Sichtweiten sind hier grösser als im Druckereihof.
// Die Werkbank und die Trefferprüfung verwenden dieselben Einsatzwerte.
const faktor = {
  gewehre: 3,
  lmg: 3,
  mg: 3,
  mp: 1.7,
  pistolen: 1.35,
  revolver: 1.5,
  granat: 2,
  rakete: 3,
  sonstige: 2,
}
export function praezision(id) {
  const klasse = werkbankKlasse.get(id)?.key
  return klasse === 'sniper' || klasse === 'dmr'
}
export function einsatzweite(id, range) {
  const klasse = werkbankKlasse.get(id)?.key
  // Am Denkmal liegen die Ziele jenseits der ursprünglichen Hofgrenze.
  // Auch bei kurzen Läufen bleibt die effektive Reichweite des Laufs relevant.
  const reichweite = praezision(id)
    ? (klasse === 'sniper' ? 670 : 610) + 3 * range
    : range * (faktor[klasse] || 1)
  return Math.round(reichweite * 10) / 10
}

// Dieselben Modelle und Montageregeln wie in der FEHLDRUCK-Werkstatt.
// Eine Bestellung liefert ein neues Exemplar. Der Wechsel zwischen den
// tatsächlich getragenen Waffen behält dagegen alle Patronen bei.
import { maxAblagen142 } from '../../ablage142.js'
import { config, validConfig, fitsSlot } from '../../ausruestung.js'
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
  if (!g) return null
  return {
    id: g.id,
    mag: g.mag,
    left: g.left,
    zweitMag: g.zweitMag,
    reserve: reserveOf(g),
    unter: g.under?.rounds.length,
  }
}

// Die ersten beiden Fassungen speicherten zwei freie Plätze. Diese bleiben
// beim Laden beide erhalten, auch wenn etwa zwei Pistolen getragen wurden.
function belegen(saved) {
  const slots = new Array(4)
  const alt = saved?.slots ?? []
  let slot = 1
  for (const k of [0, 1, 2, 3]) {
    const b = alt[k]
    // Nur ausdrücklich geleerte Plätze bleiben leer. Alte Zweier-Sätze
    // erhalten wie bisher ihre zusätzlichen Waffen.
    if (k > 0 && alt.length === 4 && b === null) {
      slots[k] = null
      continue
    }
    if (!werkbankKlasse.has(b?.id) || slots.some((q) => q?.id === b.id)) continue
    const j =
      alt.length === 4
        ? k
        : ([0, 1, 2, 3].find((i) => !slots[i] && fitsSlot(b.id, i)) ?? slots.findIndex((q) => !q))
    if (j < 0) continue
    slots[j] = b
    if (k === (saved?.slot ?? 0)) slot = j
  }
  const vorgeschlagen = [
    ['pistol', 'compact', 'revolver'],
    ['sg550', 'akm', 'carbine', 'mp'],
    ['gaemse', 'rifle', 'mp', 'lmg'],
    ['hornisse', 'murmeltier', 'alpenblick'],
  ]
  for (const i of [3, 0, 1, 2]) {
    const id = vorgeschlagen[i].find((id) => !slots.some((q) => q?.id === id))
    if (slots[i] === undefined && id) slots[i] = { id }
  }
  return { slots, slot: slots[slot] ? slot : 0 }
}

export function lager(saved, vier = saved?.slots?.length === 4) {
  let w = createWeapons()
  const profile = {}
  for (const [id, p] of Object.entries(saved?.profile ?? {})) {
    if (!werkbankKlasse.has(id) || !p || !validConfig({ id }, p.variant, p.config)) continue
    profile[id] = profil(ausruesten(id, p), p.variant)
  }
  w.mods = profile
  const daten = vier ? belegen(saved) : saved
  w.slot = vier ? daten.slot : saved?.slot === 1 ? 1 : 0
  w.grenades = menge(saved?.grenades, 2)
  w.slots = (vier ? ['pistol', 'sg550', 'gaemse', 'hornisse'] : ['sg550', 'pistol']).map((basis, i) => {
    const b = daten?.slots?.[i]
    if (vier && b === null) return null
    const id = werkbankKlasse.has(b?.id) ? b.id : basis
    return ausruesten(id, profile[id], b ?? {})
  })
  for (const [key, a] of Object.entries(w.underStock)) {
    a.normal = menge(saved?.unter?.[key], a.normal)
  }

  function merken() {
    for (const g of w.slots) if (g) profile[g.id] = profil(g, w.mods?.[g.id]?.variant)
  }
  function ablagen() {
    const liste = Array.isArray(saved?.abgelegt142) ? saved.abgelegt142 : []
    return liste
      .slice(0, maxAblagen142)
      .filter(
        (q) =>
          q &&
          [q.x, q.y, q.z, q.yaw].every(Number.isFinite) &&
          [1, 2, 3].includes(q.platz) &&
          werkbankKlasse.has(q.gun?.id),
      )
      .map(({ x, y, z, yaw, platz, gun }) => ({
        x,
        y,
        z,
        yaw,
        platz,
        gun: ausruesten(gun.id, gun.profil ?? profile[gun.id], gun),
      }))
  }
  function save(boden = []) {
    merken()
    const unter = Object.fromEntries(Object.entries(w.underStock).map(([k, b]) => [k, b.normal]))
    const abgelegt142 = boden.map(({ x, y, z, yaw, platz, gun }) => ({
      x,
      y,
      z,
      yaw,
      platz,
      gun: { ...bestand(gun), profil: profil(gun, profile[gun.id]?.variant) },
    }))
    return {
      slot: w.slot,
      grenades: w.grenades,
      slots: w.slots.map(bestand),
      unter,
      profile: { ...profile },
      ...(abgelegt142.length ? { abgelegt142 } : {}),
    }
  }
  // Die andere Handwaffe bleibt erhalten. Erneutes Anfordern derselben
  // Waffe an einem anderen Platz tauscht die beiden Exemplare.
  function beziehen(slot, id, p, t) {
    merken()
    const g = ausruesten(id, p)
    profile[id] = profil(g, p.variant)
    const slots = w.slots.slice()
    const vorher = slots.findIndex((q) => q?.id === id)
    if (vorher >= 0 && vorher !== slot) slots[vorher] = slots[slot]
    slots[slot] = g
    w = {
      ...createWeapons(),
      slots,
      slot,
      mods: profile,
      draw: t,
      ready: t + 0.32,
      serial: w.serial,
      grenades: w.grenades,
      underStock: w.underStock,
    }
  }
  function auffuellen() {
    merken()
    for (const g of w.slots) {
      if (!g) continue
      const n = Math.max(0, maxReserve(g.id) - reserveOf(g))
      g.reserve += n
      nachtrag(w, g, n)
    }
    w.grenades = 2
    w.underStock = ausgabe()
  }
  return {
    get w() {
      return w
    },
    übernehmen(waffen) {
      w = waffen
      merken()
      w.mods = profile
    },
    merken,
    ablagen,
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

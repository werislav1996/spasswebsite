import { path } from '../../space.js'
// Standort eines Soldaten oder eines Aufprallpunkts in der offenen Welt.
// Die Etage kommt vom jeweiligen Akteur, niemals vom Spieler am anderen Ende der Karte.
export function dienstBoden(ctx, owners) {
  function floorAt(x, z, y) {
    const deck = ctx.zug?.boden(x, z)
    if (deck !== undefined && y >= deck - 0.4) return deck
    const roof = ctx.netz?.stand?.(x, z)
    if (roof && y >= roof.y - 0.4) return roof.y
    return ctx.floor?.stand?.({ x, z, ebene: y }) ?? ctx.height?.(x, z) ?? y
  }
  function stand(x, y, z) {
    return !!ctx.floor?.valid?.(x, z, false, y) && !ctx.vehicles?.contains?.(x, z)
  }
  function move(e, dx, dz) {
    const u = owners.get(e)
    if (u?.layer === 'roof') return false
    const x = e.x + dx,
      z = e.z + dz
    if (!stand(x, e.y, z)) return false
    const y = floorAt(x, z, e.y)
    if (Math.abs(y - e.y) > 0.29) return false
    if (u?.layer === 'room' && Math.abs(e.y - y) > 0.18) return false
    if (ctx.arsenal?.deckt?.({ x: e.x, y: e.y + 0.5, z: e.z }, { x, y: y + 0.5, z })) return false
    Object.assign(e, { x, y, z })
    return true
  }
  const inside = (x, z) => ctx.floor?.inside?.(x, z) ?? true
  return { floorAt, stand, move, inside, ground: () => 'concrete' }
}

// Vor dem Treppenantritt navigiert der normale FEHLDRUCK-Pfad im lokalen
// Grundriss. Zwei Rasterpunkte pro Meter lassen Platz für schmale Gänge.
// Die Stiegen selbst brauchen die vorige Standhöhe für jede einzelne Stufe.
function zugang(r, von, ziel, y) {
  function frei(x, d) {
    const h = r.boden(x, d, y)
    return d >= 0 && h != null && Math.abs(h - y) < 0.05
  }
  function direkt(a, b) {
    const n = Math.ceil(Math.hypot(a.x - b.x, a.d - b.d) / 0.095)
    for (let i = 1; i <= n; i++)
      if (!frei(a.x + ((b.x - a.x) * i) / n, a.d + ((b.d - a.d) * i) / n)) return false
    return true
  }
  if (direkt(von, ziel)) return [ziel]
  const fuss = {
    floorAt: () => 0,
    stand: (x, _y, z) => frei(x / 2, z / 2),
  }
  const feld = { hof: {}, schwer142: { fuss } }
  const raster = (q) => ({ x: q.x * 2, y: 0, z: q.d * 2 })
  const weg = path(feld, raster(von), raster(ziel), 460).map((q) => ({ x: q.x / 2, d: q.z / 2 }))
  weg.push(ziel)
  const ziele = []
  let a = von
  for (let i = 0; i < weg.length;) {
    let j = weg.length - 1
    while (j >= i && !direkt(a, weg[j])) j--
    if (j < i) return
    a = weg[j]
    ziele.push(a)
    i = j + 1
  }
  return ziele
}
export function treppenweg(r, u, ziel) {
  if (!r?.laeufe?.length) return
  const auf = ziel.y > u.y
  const lauf = r.laeufe.find((q) => Math.abs(u.y - r.Y - (auf ? q.stiege.fuss : q.y)) < 0.08)
  if (!lauf) return
  const dy = auf ? lauf.y : lauf.stiege.fuss
  if (Math.abs(ziel.y - r.Y - dy) >= Math.abs(ziel.y - u.y)) return
  const { l, r: rechts, mitte, v, t, ende } = lauf.stiege
  const x = (l + mitte) / 2,
    b = (rechts + mitte) / 2,
    d = v - 0.67,
    podest = (ende + t) / 2
  const treppe = [
    { x, d },
    { x, d: podest },
    { x: b, d: podest },
    { x: b, d },
  ]
  if (!auf) treppe.reverse()
  const [left, tiefe] = r.lokal(u.x, u.z)
  const vor = zugang(r, { x: left, d: tiefe }, treppe.shift(), u.y)
  if (!vor) return
  const weg = [...vor, ...treppe].map((p) => {
    const [x, , z] = r.p(p.x, 0, p.d)
    return { x, z, y: u.y }
  })
  weg.at(-1).level = auf ? lauf.nr : lauf.nr - 1
  weg.at(-1).y = r.Y + dy
  return weg
}

// Kamera und Spielfigur verwenden dieselbe Standhöhe. Auch bei langsamen
// Bildern wird ein Weg in Teilschritten geprüft und nie durch ein Möbel
// oder die Treppenwange abgekürzt.
export function stufenSchritt(r, u, x, z) {
  const n = Math.max(1, Math.ceil(Math.hypot(x - u.x, z - u.z) / 0.069))
  let y = u.y
  for (let i = 1; i <= n; i++) {
    const [sx, d] = r.lokal(u.x + ((x - u.x) * i) / n, u.z + ((z - u.z) * i) / n)
    const h = r.boden(sx, d, y)
    if (h == null || Math.abs(h - y) > 0.181) return
    y = h
  }
  return y
}

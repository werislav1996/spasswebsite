import { path } from '../../space.js'
import { dist } from './auftraege.js'

// Beim Landen muss auch der Rumpf des eigenen Helis umgangen werden.
// Freie Flächen werden gegen dieselben Gebäude, Sperren und Wracks geprüft
// wie beim Spieler. Auf der Treppe entscheidet die letzte Standhöhe.
function frei(ctx, x, z, etage, radius = 0.41, ausnahme) {
  return (
    (etage == null ? ctx.floor.frei(x, z) : ctx.floor.valid(x, z, false, etage)) &&
    !ctx.vehicles.contains(x, z, radius, ausnahme)
  )
}

export function warteplatz(ctx, ort, belegt = []) {
  const ok = (x, z) => frei(ctx, x, z) && belegt.every((q) => Math.hypot(x - q.x, z - q.z) > 0.81)
  const q = ok(ort.x, ort.z) ? ort : ctx.vehicles.space.place(ort, ok, 0.45, 13, 0.45)
  return q && { x: q.x, y: ctx.height(q.x, q.z), z: q.z }
}

// Kurze Schritte auf der Spur des Spielers prüfen auch schmale Türrahmen.
export function gehen(ctx, a, b, innen = false, spielraum = false, ausnahme) {
  const d = dist(a, b)
  const n = Math.max(1, Math.ceil(d / (innen ? 0.055 : 0.13)))
  // Ein kleiner seitlicher Abstand beim Glätten verhindert, dass sich
  // ein anderer Zeitschritt später genau an einer Mauerecke verfängt.
  const rand = spielraum && !innen && d > 0.15 ? 0.072 / d : 0
  const dx = (a.z - b.z) * rand,
    dz = (b.x - a.x) * rand
  let y = a.y
  for (let i = 1; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    if (!frei(ctx, x, z, innen ? y : undefined, spielraum ? 0.37 : 0.29, ausnahme)) return
    if (rand && i < n && (!ctx.floor.frei(x + dx, z + dz) || !ctx.floor.frei(x - dx, z - dz))) return
    const h = innen ? ctx.floor.stand({ x, z, ebene: y }) : ctx.height(x, z)
    if (Math.abs(y - h) >= 0.3) return
    y = h
  }
  return { x: b.x, y, z: b.z }
}

// Setzt der Spieler genau auf dem Warteplatz auf, beim Sinken aus dem
// Rumpfbereich laufen. Einzig der landende Heli darf beim Ausweichen den
// Weg nicht selbst sperren. Der kürzere Weg zum nächsten Rand hat Vorrang.
export function ausweichen(ctx, a, v, c, strecke) {
  if (!strecke || v.y - a.y > 8 || dist(a, v) > 7) return
  const sin = Math.sin(v.yaw),
    cos = Math.cos(v.yaw)
  const x = (a.x - v.x) * cos + (a.z - v.z) * sin,
    z = (a.z - v.z) * cos - (a.x - v.x) * sin
  const breite = c.width / 2 + 0.32,
    tiefe = c.length / 2 + 0.32
  if (Math.abs(x) > breite || Math.abs(z) > tiefe) return
  const wege = [
    [breite - x, cos, sin],
    [breite + x, -cos, -sin],
    [tiefe - z, -sin, cos],
    [tiefe + z, sin, -cos],
  ]
  for (const [d, dx, dz] of wege.sort((l, r) => l[0] - r[0])) {
    const bis = (t) => gehen(ctx, a, { x: a.x + dx * t, z: a.z + dz * t }, false, false, v)
    if (bis(d + 0.14)) return bis(Math.min(strecke, d + 0.14))
  }
}

export function umweg(ctx, von, ziel, innen = false) {
  // Auf freiem Feld entfällt die Suche. Für enge Durchgänge im Hotel
  // bzw. zwischen zwei Fahrzeugen den FEHLDRUCK-Pfad im lokalen Raster nutzen.
  if (!frei(ctx, ziel.x, ziel.z, innen ? ziel.y : undefined)) return
  const ende = gehen(ctx, von, ziel, innen, true)
  if (ende && Math.abs(ende.y - ziel.y) < 0.3) return [ende]
  const schritt = innen ? 0.32 : 0.54
  const ort = (x, z) => ({ x: ziel.x + x * schritt, z: ziel.z + z * schritt })
  const start = { x: (von.x - ziel.x) / schritt, z: (von.z - ziel.z) / schritt, y: 0 }
  const fuss = {
    floorAt: () => 0,
    stand(x, _, z) {
      const p = ort(x, z)
      if (!frei(ctx, p.x, p.z, innen ? von.y : undefined)) return false
      return !innen || Math.abs(ctx.floor.stand({ ...p, ebene: von.y }) - von.y) < 0.28
    },
  }
  const weg = path({ hof: {}, schwer142: { fuss } }, start, { x: 0, y: 0, z: 0 }, 650)
  if (!weg.length || weg.at(-1).x || weg.at(-1).z) return
  // Nur nachweislich begehbare Abkürzungen verwenden.
  const result = []
  let a = von
  for (let i = 0; i < weg.length; ) {
    let ende
    for (let j = Math.min(i + 10, weg.length - 1); j >= i; j--) {
      const q = weg[j]
      ende = gehen(ctx, a, ort(q.x, q.z), innen, true)
      if (ende) {
        i = j + 1
        break
      }
    }
    if (!ende) return
    result.push(ende)
    a = ende
  }
  if (Math.abs(a.y - ziel.y) < 0.3) return result
}

// Der Spieler kann mit einem Schritt eine rechtwinklige Ecke streifen.
// Die Eskorte erreicht die Stiege oft mit einer anderen Restschrittlänge.
// Deshalb zuerst entlang der beiden Raumachsen um die Ecke gehen. Auch
// spätere Spurpunkte auf den nächsten Stufen bleiben mögliche Anschlüsse.
export function anschluss(ctx, raum, a, weg) {
  const [x, d] = raum.lokal(a.x, a.z)
  for (let i = 0; i < Math.min(weg.length, 14); i++) {
    const b = weg[i]
    if (dist(a, b) > 4) break
    const [u, v] = raum.lokal(b.x, b.z)
    const plan = []
    // Der direkte Abschnitt zum ersten Punkt ist bereits gescheitert.
    if (i > 0) plan.push(a)
    for (const [rechts, tiefe] of [
      [u, d],
      [x, v],
    ]) {
      const ecke = raum.sicht(rechts, tiefe)
      if (dist(a, ecke) < 0.001 || dist(b, ecke) < 0.001) continue
      const q = gehen(ctx, a, ecke, true)
      if (q) plan.push(q)
    }
    for (const q of plan) {
      const ende = gehen(ctx, q, b, true)
      if (!ende || Math.abs(ende.y - b.y) > 0.2) continue
      if (q === a) weg.splice(0, i + 1, ende)
      else weg.splice(0, i + 1, q, ende)
      return true
    }
  }
  // Für grössere Hindernisse auf einer Etage einen lokalen Weg berechnen.
  // Nie den gerade blockierten Abschnitt unverändert erneut einreihen.
  for (const i of new Set([0, Math.min(weg.length - 1, 9), Math.min(weg.length - 1, 27)])) {
    if (Math.abs(a.y - weg[i].y) > 0.31) continue
    const neu = umweg(ctx, a, weg[i], true)
    if (!neu || (!i && neu.length === 1)) continue
    weg.splice(0, i + 1, ...neu)
    return true
  }
  return false
}

// Ein blockierter Abschnitt bleibt erhalten, bis ein neuer Weg gefunden
// wurde. Weder ein Umweg noch ein einzelnes langes Bild versetzen die Figur.
export function folge(ctx, a, weg, strecke, innen = false) {
  let q = a,
    meter = 0
  while (weg.length && strecke > 0.0001) {
    const b = weg[0]
    const d = dist(q, b)
    const t = d > strecke ? strecke / d : 1
    const neu = gehen(ctx, q, { x: q.x + (b.x - q.x) * t, z: q.z + (b.z - q.z) * t }, innen)
    if (!neu || (t === 1 && Math.abs(neu.y - b.y) > 0.32)) return { q, meter, blockiert: true }
    meter += d * t
    strecke -= d * t
    q = neu
    if (t === 1) weg.shift()
  }
  return { q, meter, blockiert: false }
}

import { sichtweite } from './fahrzeuge-modelle.js'

function sanft(von, bis, wert) {
  if (wert <= von) return 0
  if (wert >= bis) return 1
  const t = (wert - von) / (bis - von)
  return t * t * (3 - 2 * t)
}

// Gleiche Entfernung und Dunstkurve wie im Kartenshader in ink.js.
function streuung(dunst) {
  return 1 + 2.12 * dunst + 7.6 * dunst ** 3
}

// Die Figuren und GLB-Modelle haben eigene Materialien. Am Ende der
// Nebelkurve darf kein Modell frei vor dem unsichtbaren Boden schweben.
export function nebelgrenze(dunst = 0) {
  return 1190 / streuung(dunst)
}

export function nebeldichte(meter, dunst) {
  const weite = meter * streuung(dunst)
  return 0.4 * sanft(45, 485, weite) + 0.6 * sanft(300, 1190, weite)
}

// Gemeinsame optische Grenze für Pfeile, Aufklärung und Zielverfolgung.
// Die Sicht der KI und die Flugbahn eines abgefeuerten Geschosses bleiben
// unabhängig von der Auflösung des Spielers.
export function kontrast(ctx, station, auge, ziel, punkt) {
  // Innenräume werden während der Fernsteuerung ausgeblendet. Für
  // instanzierte Fernfiguren ist ein fehlendes eigenes Skelett normal.
  if (ziel.layer === 'room' || ziel.rig?.node?.visible === false) return 0
  if (ziel.h) {
    const mitte = ctx.flight?.center ?? station
    if ((ziel.x - mitte.x) ** 2 + (ziel.z - mitte.z) ** 2 >= sichtweite(ziel, ctx.time) ** 2) return 0
  }
  const meter = Math.sqrt((punkt.x - auge.x) ** 2 + (punkt.y - auge.y) ** 2 + (punkt.z - auge.z) ** 2)
  const nebel = nebeldichte(meter, ctx.clock?.dunst ?? 0)
  const ir = station.waerme
  const rest = 1 - (ir ? sanft(0.56, 0.94, nebel) : sanft(0.35, 0.78, nebel))
  if (rest === 0) return 0
  // Die Lupe ändert den Bildwinkel, aber nicht die Dichte des Nebels.
  // Die aktuelle Pufferhöhe folgt auch der adaptiven Auflösung.
  const hoehe = ziel.h || 1.7 * (1 - 0.3 * (ziel.crouch || 0))
  const pixel = (hoehe * (ctx.canvas?.height || 540) * ctx.camera.projectionMatrix.elements[5]) / (2 * meter)
  // Eine helle IR-Silhouette mit zwei Pixeln bleibt in der Übersicht
  // gut erkennbar, die dunklere Tagesansicht braucht etwas mehr Fläche.
  const alpha = rest * (ir ? sanft(0.95, 2.45, pixel) : sanft(1.35, 3.25, pixel))
  // Bei kaum sichtbaren Resten eines Zeichens keine Ziele mehr erfassen.
  return alpha >= 0.1 ? alpha : 0
}

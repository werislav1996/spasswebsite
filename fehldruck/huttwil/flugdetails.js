// In der AC-130 wandert der Sensor in einem Bild über mehrere Strassen.
// Die Karte bleibt liegen. Nur fehlende grafische Details werden nach
// Entfernung zum Ziel sortiert. Kollisionen und Gebäude nutzen nie die Liste.
export function flugdetails() {
  let x,
    z,
    ox,
    oz,
    stufe,
    cursor = 0,
    sortieren = false
  const arbeit = []
  return {
    get stufe() {
      return stufe
    },
    get ox() {
      return ox
    },
    get oz() {
      return oz
    },
    planen(a) {
      const neu = a.bildwinkel < 10 ? 2 : a.bildwinkel < 24 ? 1 : 0
      const schritt = neu === 2 ? 12 : 30
      if (
        stufe === neu &&
        ox === a.origin.x &&
        oz === a.origin.z &&
        (x - a.x) ** 2 + (z - a.z) ** 2 < schritt ** 2
      )
        return false
      x = a.x
      z = a.z
      ox = a.origin.x
      oz = a.origin.z
      stufe = neu
      cursor = arbeit.length = 0
      return true
    },
    merken(abstand, bauen) {
      arbeit.push({ abstand, bauen })
      sortieren = true
    },
    weiter() {
      if (cursor === arbeit.length) return
      if (sortieren) {
        arbeit.sort((a, b) => a.abstand - b.abstand)
        sortieren = false
      }
      const ende = performance.now() + 1.5
      // Auch auf schnellen Rechnern keine Lawine neuer GPU-Puffer.
      for (let n = 0; n < 3 && cursor < arbeit.length; n++) {
        if (arbeit[cursor].bauen(ende) === false) break
        arbeit[cursor++] = null
        if (performance.now() >= ende) break
      }
    },
    verlassen() {
      cursor = arbeit.length = 0
      stufe = undefined
    },
  }
}

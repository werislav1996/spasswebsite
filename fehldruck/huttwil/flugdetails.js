// Direkt die gewünschte Stufe vorbereiten. Beim Durchfahren der
// Zwischenwinkel keine weiteren Aufträge erzeugen.
function zielstufe(a, landung) {
  if (landung) return 2
  if (a?.art === 'ac') return a.stufe ?? (a.bildwinkel < 10 ? 2 : a.bildwinkel < 24 ? 1 : 0)
  return a?.zoom && !a.aussen88 && !a.flug ? 2 : 1
}

// Nur fehlende grafische Details nach Entfernung zum Ziel sortieren.
// Der Sensor, die Schussachse und die begehbare Welt lesen diese Liste nie.
export function flugdetails() {
  let x,
    z,
    ox,
    oz,
    stufe,
    boden = false,
    ruhig = 0,
    cursor = 0,
    sortieren = false
  const arbeit = []
  return {
    get aktiv() {
      return stufe !== undefined
    },
    get boden() {
      return boden
    },
    // Bei ruhigem Sensor schon vor dem Antippen die Details direkt
    // unter dem Fadenkreuz in das normale Zeitbudget aufnehmen.
    get vorlauf() {
      return ruhig >= 8 ? 24 : 0
    },
    get stufe() {
      return stufe
    },
    get ox() {
      return ox
    },
    get oz() {
      return oz
    },
    planen(a, kamera, zielX = a.x, zielZ = a.z, landung = false) {
      // Der AC-Orbit hat ein festes Zentrum. Die übrigen Plattformen
      // bewegen sich frei, auch bei feststehendem Ziel. Eine kleine
      // Bewegung darf den laufenden Geländeaufbau nicht zurücksetzen.
      const ac = a?.art === 'ac'
      const ort = ac ? a.origin : kamera?.position ?? a.optik
      const neu = zielstufe(a, landung)
      const schritt = landung ? 4 : neu === 2 || stufe === 2 ? 12 : ac ? 30 : 16
      const gleich = boden === landung && stufe !== undefined &&
        (ort.x - ox) ** 2 + (ort.z - oz) ** 2 < 80 ** 2 &&
        (x - zielX) ** 2 + (z - zielZ) ** 2 < schritt ** 2
      if (gleich) {
        // Beim Herauszoomen die fertigen Kacheln bis zum nächsten
        // Schwenk behalten. Schnell wiederholtes Zoomen bleibt billig.
        const vorladen = a && !a.flug && !a.aussen88 && stufe < 2 && ruhig < 8 && ++ruhig === 8
        if (neu <= stufe && !vorladen) return false
      } else ruhig = 0
      x = zielX
      z = zielZ
      ox = ort.x
      oz = ort.z
      boden = landung
      stufe = gleich ? Math.max(neu, stufe) : neu
      cursor = arbeit.length = 0
      return true
    },
    merken(abstand, bauen) {
      arbeit.push({ abstand, bauen })
      sortieren = true
    },
    weiter(sparsam = false) {
      if (cursor === arbeit.length) return true
      if (sortieren) {
        arbeit.sort((a, b) => a.abstand - b.abstand)
        sortieren = false
      }
      const ende = performance.now() + (sparsam ? 0.9 : 1.5)
      // Auch auf schnellen Rechnern keine Lawine neuer GPU-Puffer.
      for (let n = 0; n < (sparsam ? 1 : 3) && cursor < arbeit.length; n++) {
        if (arbeit[cursor].bauen(ende) === false) break
        arbeit[cursor++] = null
        if (performance.now() >= ende) break
      }
      return cursor === arbeit.length
    },
    verlassen() {
      cursor = arbeit.length = 0
      stufe = undefined
      ruhig = 0
      boden = sortieren = false
    },
  }
}

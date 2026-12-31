// Die Ressourcen noch vor dem WebGL-Neustart von Three.js abmelden.
// dispose entfernt die GPU-Kopie, die Daten der Figur oder Kachel bleiben
// für den erneuten Upload erhalten. Die Szene wird nicht umgehängt.
export function grafikFreigeben(ctx) {
  const benutzt = new Set()
  function freigeben(objekt) {
    if (!objekt || benutzt.has(objekt)) return
    benutzt.add(objekt)
    objekt.dispose?.()
  }
  function material(m) {
    if (!m || benutzt.has(m)) return
    for (const v of Object.values(m)) if (v?.isTexture) freigeben(v)
    if (m.uniforms) {
      for (const u of Object.values(m.uniforms)) {
        const v = u?.value
        if (v?.isTexture && !v.isRenderTargetTexture) freigeben(v)
      }
    }
    freigeben(m)
  }
  function besuch(o) {
    if (o.isInstancedMesh) freigeben(o)
    freigeben(o.geometry)
    if (Array.isArray(o.material)) o.material.forEach(material)
    else material(o.material)
  }
  ctx.einsammeln(besuch)
  ctx.scene.traverse(besuch)
  ctx.shade.dispose?.()
  ctx.renderer.renderLists.dispose()
}

// Die Auflösung der Karte ist unabhängig von der des Hauptspiels.
// Die Eingaben, der HUD-Massstab und die Projektionswinkel bleiben in
// CSS-Pixeln. Nur der Zeichenpuffer wird bei anhaltender Last kleiner.
export function kartenGrafik(ctx) {
  const { renderer, options } = ctx
  let breite, hoehe, dpr, mobil, qualitaet
  let faktor = 1, ausfaelle = 0
  let dauer = 0, bilder = 0, langsam = 0, schnell = 0
  const messung = () => {
    dauer = bilder = langsam = schnell = 0
  }
  function anpassen() {
    // Nach einem Kontextverlust die grosse Karte auch bei explizitem
    // Ultra zunächst mit weniger Speicher betreiben. Die Option bleibt.
    const ultra = qualitaet === 'ultra' && !ausfaelle
    const maximum = ausfaelle ? (mobil ? 960 : 1440) : mobil && !ultra ? 1280 : 1920
    const ratio = Math.min(dpr, maximum / Math.max(breite, hoehe)) * faktor
    options.low = ausfaelle > 0 || faktor < 0.72
    const canvas = renderer.domElement
    if (
      renderer.getPixelRatio() !== ratio ||
      canvas.width !== Math.floor(breite * ratio) ||
      canvas.height !== Math.floor(hoehe * ratio)
    ) renderer.setDrawingBufferSize(breite, hoehe, ratio)
  }
  function resize(w, h, pixel, touch) {
    if (mobil !== touch || qualitaet !== options.quality) faktor = ausfaelle ? 0.8 : 1
    breite = w
    hoehe = h
    dpr = pixel
    mobil = touch
    qualitaet = options.quality
    messung()
    anpassen()
  }
  function messen(ms) {
    if (qualitaet === 'ultra' && !ausfaelle) return
    if (ms <= 0) return
    const ziel = mobil ? 1000 / 30 : 1000 / 60
    // Einen langen Ladevorgang nicht mit dauerhafter Last verwechseln.
    dauer += Math.min(ms, 4 * ziel)
    bilder++
    if (ms > 1.3 * ziel) langsam++
    if (dauer < 950 || bilder < 8) return
    const mittel = dauer / bilder
    const druck = langsam / bilder
    dauer = bilder = langsam = 0
    schnell = mittel < ziel * (mobil ? 0.82 : 1.05) && druck < 0.1 ? schnell + 1 : 0
    const alt = faktor
    if (druck > 0.26 || mittel > ziel * 1.4) {
      faktor = Math.max(mobil ? 0.55 : 0.65, faktor - (druck > 0.65 ? 0.16 : 0.08))
    } else if (schnell >= 3) {
      faktor = Math.min(ausfaelle ? 0.8 : 1, faktor + 0.05)
      schnell = 0
    }
    if (alt !== faktor) anpassen()
  }
  function verlust() {
    ausfaelle++
    faktor = Math.max(mobil ? 0.55 : 0.65, Math.min(0.8, faktor - 0.15))
    messung()
  }
  return {
    resize,
    messen,
    verlust,
    get schonend() { return ausfaelle > 0 },
    get ausfaelle() { return ausfaelle },
  }
}

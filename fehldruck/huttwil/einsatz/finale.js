import { dist, byDistance } from './auftraege.js'
import { forward } from './fahrzeuge-raum.js'
import { ziel, innenziel, augen } from './kapitel.js'

// Eine Stunde Spielzeit im normalen Tageslauf von Huttwil.
const frist = 150,
  radius = 90,
  luftreichweite = 188 // wie die Zielerfassung der Helis in fahrzeuge.js
const drucker = new WeakMap()
function presse(ctx, q, yaw) {
  let g = drucker.get(ctx.model)
  if (!g) {
    const { kit } = ctx.model,
      { box, cyl } = kit
    g = kit.begin()
    g.name = 'Morgenausgabe · Abzug'
    box(0, 0.49, 0, 1.08, 0.98, 0.68, 0x214540)
    box(0, 1.02, 0, 1.16, 0.11, 0.8, 0x343332)
    for (const s of [-1, 1]) {
      box(s * 0.474, 1.21, -0.14, 0.12, 0.38, 0.43, 0x347060)
      box(s * 0.24, 0.51, 0.34, 0.444, 0.74, 0.041, 0x416e63)
    }
    cyl(0, 1.238, -0.14, 0.24, 0.87, 0.24, 0x151817, 5, 0, 0, Math.PI / 2)
    box(0, 1.101, 0.18, 0.593, 0.06, 0.46, 0xfff6d7)
    box(0, 1.134, 0.04, 0.5, 0.003, 0.054, 0x27291e)
    for (let i = 0; i < 3; i++)
      box(0.162 * (i - 1), 1.134, 0.219, 0.146, 0.003, 0.236, i === 1 ? 0x9d9890 : 0x696760)
    cyl(0.485, 1.411, -0.1, 0.129, 0.058, 0.129, 0xff6233, 8)
    kit.end()
    kit.finish()
    drucker.set(ctx.model, g)
  }
  ctx.scene.add(g)
  g.position.set(q.x, q.y, q.z)
  g.rotation.y = -yaw
  return g
}

export function finale(m) {
  const { ctx, job, cars, tag, army, p } = m
  const { get, bases, records } = ctx.missions
  const ort = get('wolle'),
    halle = ctx.innen.raeume.find((r) => r.key === 'wolle')
  const maschine = innenziel(halle, 0, 15.4, 0, 'Druckabzug')
  const ursprung = get(job.origin)
  job.felder ??= bases()
    .sort(byDistance(ursprung))
    .slice(0, 3)
    .map((q) => q.id)
  const felder = job.felder.map(get)
  let index = 0,
    gruppe,
    transporter,
    ziele = []
  const gegner = (i) => ziele.filter((u) => u.front === i)
  function fronten() {
    return m.stufe
      ? []
      : felder.map((q, i) => ({ name: q.name, count: gegner(i).length, active: i === index }))
  }
  function waehlen(i) {
    if (m.stufe || !felder[i] || !gegner(i).length) return
    index = i
    ctx.toast('Ziel · ' + felder[i].name)
  }
  function frontVon(ort) {
    let beste = -1,
      entfernung = radius
    for (let i = 0; i < felder.length; i++) {
      const d = dist(ort, felder[i])
      if (d <= entfernung) {
        beste = i
        entfernung = d
      }
    }
    return beste
  }
  function front(u) {
    if (u.remove || u.mode === 'depart' || u.mode === 'withdraw') return -1
    // Anflug und Luftdeckung verhindern ein vorzeitiges Einsatzende, auch
    // wenn der letzte Gegner am Boden fällt. Um 05:00 zählt nur der Standort.
    if (m.zeit < frist && (u.kind === 'Mi8' || u.kind === 'Apache')) {
      if (u.mode === 'arrival' || u.mode === 'deploy') {
        if (dist(u, u.target) <= luftreichweite) return frontVon(u.home)
      }
      if (u.mode === 'cover' && dist(u, u.home) <= luftreichweite) return frontVon(u.home)
    }
    return frontVon(u)
  }
  function lage() {
    ziele = []
    for (const u of m.feinde()) {
      // Nachzügler und Truppen aus dem Mi-8 zählen pro Tick zum nächstgelegenen Posten.
      u.front = front(u)
      if (u.front !== -1) ziele.push(u)
    }
    if (ziele.length && !gegner(index).length) waehlen(ziele[0].front)
  }
  function angriff(q, i) {
    const yaw = (job.route + i) * 2.39
    for (let n = 0; n < 3; n++) m.wache(forward(q, yaw + n * 1.7, 27 + n * 5), ['sturm', 'mg', 'soldat'][n])
    const fahrzeug = m.feind(forward(q, yaw, 55), ['Mi8', 'BTR80', 'Apache'][i], !i)
    if (fahrzeug?.kind === 'Apache' || fahrzeug?.kind === 'Mi8') fahrzeug.home = ziel(q, q.name)
    if (fahrzeug?.kind === 'Mi8') transporter = fahrzeug
  }
  function drucksaal() {
    gruppe = presse(ctx, maschine, halle.yaw)
    for (const [x, d, k] of [
      [0.1, 5, 'soldat'],
      [-3.2, 12, 'mg'],
      [3, 15, 'sturm'],
      [-4, 20, 'funker'],
    ]) {
      const q = innenziel(halle, x, d)
      if (q) m.wache(q, k)
    }
    ziele = m.feinde()
  }
  function start(retry) {
    if (retry) m.versetzen(m.stufe === 2 ? ort : ursprung, maschine)
    if (!m.stufe) {
      m.zeitSetzen(4, 'klar')
      felder.forEach(angriff)
      lage()
      const warnung = transporter ? 'Mi-8 mit Abseilern im Anflug auf ' : 'Angriff auf '
      ctx.toast(warnung + felder[0].name + (felder.length > 1 ? ' · Front im Tablet wählen' : ''))
    } else {
      m.zeitSetzen(5, 'klar')
      if (m.stufe === 2) drucksaal()
    }
  }
  function morgen() {
    const gehalten = felder.filter((_, i) => !gegner(i).length)
    if (!gehalten.length) return m.verloren('Kein Posten hat gehalten')
    job.gehalten = gehalten.map((q) => q.id)
    job.gefallen = felder.filter((q) => !gehalten.includes(q)).map((q) => q.id)
    cars.storyClear(tag)
    army.storyClear(tag)
    ziele = []
    m.zeitSetzen(5, 'klar')
    m.weiter(
      1,
      '05:00 · ' + gehalten.length + '/' + felder.length + ' Posten gehalten · Weiter zur Spinnerei',
    )
  }
  function update() {
    if (!m.stufe) {
      lage()
      // Ein abgeschossener Mi-8 ist kein Ziel mehr. Soldaten, die schon am Seil
      // hängen, erscheinen erst bei Bodenkontakt als eigenständige Gegner.
      if (m.zeit >= frist || (!ziele.length && !transporter?.drop)) morgen()
    } else if (m.stufe === 1) {
      if (ctx.phase === 'foot' && dist(p, ort) < 34) {
        drucksaal()
        m.weiter(2, 'Spinnerei · Wachen ausschalten und Druckabzug holen')
      }
    } else ziele = m.feinde()
  }
  function prompt() {
    if (m.stufe === 2 && !ziele.length && m.bei(maschine, 2.65) && ctx.visible(augen(p), augen(maschine)))
      return 'Drucken'
  }
  function use() {
    // Besitzwechsel erst beim erfolgreichen Abschluss. Kein Verlust bei Abbruch oder Neustart.
    for (const id of job.gefallen) {
      const q = get(id)
      q.captured = false
      for (const art of ['soldat', 'mg', 'sturm']) army.deploy(q.x, q.y, q.z, id, art)
    }
    const namen = (ids) => ids.map((id) => get(id).name)
    // Die Reisenden gelangen mit dem Konvoi zum Zug und zählen nur einmal.
    const gerettet =
      ['rettung', 'nachtschicht', 'tiefflug'].reduce((n, k) => n + (records[k]?.saved ?? 0), 0) +
      (records.adlerauge?.saved ?? records.konvoi?.saved ?? 0)
    const gehalten = namen(job.gehalten),
      gefallen = namen(job.gefallen)
    const titel = gefallen.length
      ? 'Huttwil hält stand'
      : gehalten.length > 1
        ? 'Alle Posten halten bis zum Morgen'
        : 'Der Morgen gehört Huttwil'
    m.fertig(titel, 0, {
      titel,
      gehalten,
      gefallen,
      gerettet,
      posten: bases().length,
      zug: !!records.geisterzug,
    })
  }
  return {
    start,
    update,
    fronten,
    waehlen,
    prompt,
    use,
    stop: () => gruppe?.removeFromParent(),
    objective() {
      if (!m.stufe) return ziel(gegner(index).sort(byDistance(p))[0] ?? felder[index], felder[index].name)
      if (m.stufe === 1) return ort
      return ziele.length ? ziel(ziele.slice().sort(byDistance(p))[0], 'Wache · Spinnerei') : maschine
    },
    title: () =>
      !m.stufe
        ? 'Posten halten · ' + Math.ceil(frist - m.zeit) + ' s'
        : m.stufe === 1
          ? 'Zur Spinnerei'
          : ziele.length
            ? 'Drucksaal sichern'
            : 'Ausgabe drucken',
    status: () =>
      !m.stufe
        ? !ziele.length && transporter?.drop
          ? 'Absetzstelle prüfen'
          : fronten().filter((f) => !f.count).length +
            '/' +
            felder.length +
            ' sicher · ' +
            Math.ceil(frist - m.zeit) +
            ' s'
        : m.stufe === 1
          ? 'Zur Spinnerei'
          : ziele.length
            ? ziele.length + ' Wachen'
            : 'Zeitung drucken',
    progress: () =>
      m.stufe === 2 ? (ziele.length ? 0.8 : 0.96) : m.stufe === 1 ? 0.65 : (0.58 * m.zeit) / frist,
  }
}

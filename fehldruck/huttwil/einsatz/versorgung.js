// Im Freispiel fährt der Nachschub über die vermessenen Strassenachsen.
// Nur gemeinsame Stützpunkte bilden Kreuzungen, keine Abkürzung über Felder
// oder von einer Brücke auf die darunter verlaufende Strasse.
import { dist } from './fahrzeuge-raum.js'
import { fuhrpark } from './fahrzeuge-modelle.js'

// Nur Achsen mit genügend Platz für beide Fahrzeuge berücksichtigen. So
// bedient der BTR etwa FLYER von der Luzernstrasse statt über die Schwende.
const fahrbahnen = new Set([
  'Bahnhofstrasse',
  'Bernstrasse',
  'Langenthalstrasse',
  'Luzernstrasse',
  'Marktgasse',
  'Spitalstrasse',
  'Hofmattstrasse',
  'Oberdorfstrasse',
  'Dornackerweg',
  'Friedhofweg',
  'Industriestrasse',
  'Ziegelbachstrasse',
])

function strassennetz(streets, posts) {
  const netz = new Map()
  for (const { name, lines } of streets) {
    if (!fahrbahnen.has(name)) continue
    for (const line of lines) {
      let vorher
      for (let i = 0; i < line.length; i += 2) {
        const x = line[i],
          z = line[i + 1],
          id = x + '/' + z
        if (!netz.has(id)) netz.set(id, { x, z, nachbarn: [] })
        const punkt = netz.get(id)
        if (vorher && vorher !== punkt) {
          vorher.nachbarn.push(punkt)
          punkt.nachbarn.push(vorher)
        }
        vorher = punkt
      }
    }
  }
  const halte = new Map()
  for (const post of posts) {
    let nah = (post.radius + 12) ** 2
    for (const q of netz.values()) {
      const d = (q.x - post.x) ** 2 + (q.z - post.z) ** 2
      if (d >= nah) continue
      halte.set(post.id, q)
      nah = d
    }
  }
  return halte
}

// Kürzester Weg zum gewählten Posten, nur beim Start einer Fahrt.
function strecke(start, ziel) {
  const offen = [start],
    kosten = new Map([[start, 0]]),
    vorher = new Map()
  for (const p of offen) {
    if (p === ziel) continue
    for (const q of p.nachbarn) {
      const d = kosten.get(p) + dist(p, q)
      if (d >= (kosten.get(q) ?? 1800) || d >= (kosten.get(ziel) ?? Infinity)) continue
      vorher.set(q, p)
      kosten.set(q, d)
      offen.push(q)
    }
  }
  if (!vorher.has(ziel) || kosten.get(ziel) < 70) return
  const punkte = []
  for (let p = ziel; p; p = vorher.get(p)) punkte.push(p)
  punkte.reverse()
  // Kurze Schritte und geglättete Kurven wie bei der Konvoi-Mission.
  let weg = [{ x: start.x, z: start.z }]
  for (let i = 1; i < punkte.length; i++) {
    const a = punkte[i - 1],
      b = punkte[i],
      n = Math.ceil(dist(a, b) / 3)
    for (let j = 1; j <= n; j++) {
      weg.push({ x: a.x + ((b.x - a.x) * j) / n, z: a.z + ((b.z - a.z) * j) / n })
    }
  }
  for (let k = 0; k < 2; k++) {
    weg = weg.map((q, i) => {
      const a = weg[i - 1],
        b = weg[i + 1]
      if (!a || !b) return q
      return {
        x: Math.round((a.x + 2 * q.x + b.x) * 25) / 100,
        z: Math.round((a.z + 2 * q.z + b.z) * 25) / 100,
      }
    })
  }
  return weg
}

export function versorgung(ctx, saved = {}) {
  const { vehicles, infantry, player } = ctx
  const posten = (id) => infantry.posts.find((p) => p.id === id)
  const mobil = (id) => vehicles.list.find((v) => v.id === id)
  let aktiv = saved?.aktiv ? { ...saved.aktiv } : null
  let patrouille = saved?.patrouille ? { ...saved.patrouille } : null
  let streifeIn = saved?.streifeIn ?? 55
  let halte,
    pausiert = false

  function bedarf(post) {
    // Pro Posten höchstens ein lebender Nachschubtrupp. Reguläre
    // Verstärkungen der Welt zählen mit, zeitlich begrenzte Aufträge nicht.
    return !infantry.units.some((u) => u.hp > 0 && u.deployed && !u.story && u.postId === post.id)
  }
  function route(streife, von, nach) {
    halte ??= strassennetz(ctx.model.ways.land.streets, infantry.posts)
    const feind = infantry.posts.filter((p) => !p.captured && halte.has(p.id))
    const ziele = feind.filter((p) => (!nach || p.id === nach.id) && (streife || bedarf(p)))
    // Keine Patrouille im Gegenverkehr auf der einspurigen Konvoiroute.
    const zelle = (p) => Math.floor(p.x / 8) * 4096 + Math.floor(p.z / 8)
    const belegt = new Set()
    for (const v of vehicles.list) {
      if (!v.hostile || !(streife ? v.nachschub : v.streife)) continue
      for (const p of v.path) belegt.add(zelle(p))
    }
    const paare = []
    for (const a of feind) {
      if (von ? a.id !== von.id : dist(a, player) < 115) continue
      for (const b of ziele) {
        const d = dist(a, b)
        if (a === b || d > (streife ? 850 : 1650) || ((!von || !nach) && d < 145)) continue
        if (belegt.has(zelle(halte.get(a.id))) || belegt.has(zelle(halte.get(b.id)))) continue
        paare.push({ a, b, wert: dist(b, player) + Math.random() * 850 })
      }
    }
    paare.sort((a, b) => a.wert - b.wert)
    const modell = streife ? fuhrpark.Humvee : fuhrpark.BTR80
    for (const { a, b } of paare.slice(0, 6)) {
      const path = strecke(halte.get(a.id), halte.get(b.id))
      if (
        !path ||
        path.some((p, i) => {
          if (belegt.has(zelle(p)) || vehicles.contains(p.x, p.z, modell.width * 0.55)) return true
          const prev = path[i - 1],
            q = path[i + 1] ?? prev
          const yaw = Math.atan2(q.x - p.x, p.z - q.z)
          // Auf geraden Abschnitten nur Stichproben der Bodenfreiheit
          // vorplanen. Während der Fahrt prüft road() ausnahmslos jeden Schritt.
          if (i > 8 && i < path.length - 9 && i % 8) {
            const quer = (p.x - prev.x) * Math.cos(yaw) + (p.z - prev.z) * Math.sin(yaw)
            if (Math.abs(quer) < 0.14) return false
          }
          return !vehicles.space.fits(p.x, p.z, yaw, modell)
        })
      )
        continue
      return { a, b, path }
    }
  }
  function start(von, nach) {
    if (aktiv || pausiert || vehicles.list.filter((v) => v.nachschub && v.hostile).length > 2) return false
    const plan = route(false, von, nach)
    if (!plan) return false
    const { a, b, path } = plan
    const vorne = path.findIndex((q) => dist(q, path[0]) >= 16)
    const hinten = path.findLastIndex((q) => dist(q, path.at(-1)) >= 16)
    if (vorne < 1 || hinten <= vorne) return false
    const wagen = vehicles.fernfahrt(path.slice(vorne), b)
    const schutz = vehicles.fernfahrt(path.slice(0, hinten + 1), b, { voraus: wagen.id })
    aktiv = { von: a.id, nach: b.id, wagen: wagen.id, schutz: schutz.id }
    ctx.dirty()
    return true
  }
  function halt(v) {
    if (!v?.hostile || v.hp <= 0) return
    // Bei einem Überfall sichert die Eskorte den Ort des Angriffs, auch
    // wenn der Zielposten noch mehrere hundert Meter entfernt ist.
    v.home = { x: v.x, y: v.y, z: v.z }
    Object.assign(v, { mode: 'guard', age: 0, troops: false, drop: null, speed: 0, turn: 0 })
  }
  function streife(dt) {
    if (pausiert) return
    if (patrouille) {
      const v = mobil(patrouille.wagen)
      if (
        v?.hostile &&
        v.path[v.next] &&
        !v.antriebsausfall &&
        !(v.blocked > 8) &&
        v.age < 340 &&
        !posten(patrouille.von)?.captured &&
        !posten(patrouille.nach)?.captured
      )
        return
      halt(v)
      patrouille = null
      streifeIn = 115
      ctx.dirty()
      return
    }
    if ((streifeIn -= dt) > 0) return
    streifeIn = 45
    if (vehicles.list.some((v) => v.streife && v.hostile)) return
    const plan = route(true)
    if (!plan) return
    const { a, b, path } = plan
    const v = vehicles.fernfahrt(path, b, { streife: true })
    patrouille = { von: a.id, nach: b.id, wagen: v.id }
    ctx.dirty()
  }
  function ende(art) {
    const { von, nach, wagen, schutz } = aktiv
    aktiv = null
    for (const id of [wagen, schutz]) {
      const v = mobil(id)
      if (!v?.hostile || v.hp <= 0) continue
      // Auch nach Verlust des Partners bleibt jedes Fahrzeug angreifbar.
      // Der leere Begleitwagen setzt nie einen zweiten Trupp ab.
      halt(v)
      if (art === 'angekommen' && dist(v, posten(nach)) < 48) v.postId = nach
    }
    ctx.dirty()
    return { art, von, nach }
  }
  function update() {
    if (!aktiv || pausiert) return
    const wagen = mobil(aktiv.wagen),
      post = posten(aktiv.nach)
    if (!wagen?.hostile || wagen.hp <= 0) return ende('abgefangen')
    if (wagen.mode === 'deploy') return
    if (wagen.mode === 'guard' || wagen.mode === 'withdraw') return ende('angekommen')
    if (wagen.antriebsausfall || !post || post.captured || posten(aktiv.von)?.captured)
      return ende('abgefangen')
    if (wagen.blocked > 8 || wagen.age > 520 || !bedarf(post)) return ende('abbruch')
    if (wagen.path[wagen.next]) return
    if (dist(wagen, post) > post.radius + 12) return ende('abbruch')
    // Ein Zielposten wird erst bei tatsächlicher Ankunft blockiert.
    wagen.postId = post.id
    vehicles.storyUnload(wagen)
  }
  function marker(fahrt, art) {
    if (!fahrt || pausiert) return null
    const v = mobil(fahrt.wagen),
      post = posten(fahrt.nach)
    if (!v?.hostile || !post) return null
    return { id: v.id, x: v.x, y: v.y, z: v.z, name: art + ' → ' + post.name }
  }
  function pause() {
    pausiert = true
    vehicles.nachschubPause(true)
  }
  function resume() {
    if (!pausiert) return
    vehicles.nachschubPause(false)
    pausiert = false
  }
  function stop() {
    resume()
    if (patrouille) {
      halt(mobil(patrouille.wagen))
      patrouille = null
    }
    if (aktiv) return ende('abbruch')
  }
  return {
    start,
    update,
    streife,
    pause,
    resume,
    stop,
    ziel: () => marker(aktiv, 'Nachschub'),
    streifenziel: () => marker(patrouille, 'Patrouille'),
    get aktiv() {
      return aktiv
    },
    save: () => ({ aktiv: aktiv && { ...aktiv }, patrouille: patrouille && { ...patrouille }, streifeIn }),
  }
}

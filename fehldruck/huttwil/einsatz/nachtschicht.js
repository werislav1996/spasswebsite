import { dist } from './auftraege.js'
import { ziel, richtung, rettung, innenziel, augen } from './kapitel.js'
import { folge, anschluss } from './rettungswege.js'
import { forward } from './fahrzeuge-raum.js'

// Die Namen und Türen entsprechen den Schildern in krone.js.
const zimmer = [
  ['Rosenbeet', -1, 2.58],
  ['Alte Zeiten', 1, 5.75],
  ['Blauer Traum', -1, 10.15],
  ['Vogelnest', 1, 2.38],
  ['Goldene Träume', -1, 14.68],
  ['Blättertanz', 1, 8.97],
  ['Grüne Oase', -1, 6.36],
]
export function nachtschicht(m) {
  const { ctx, job, p, cars } = m
  const r = ctx.innen.raeume.find((r) => r.key === 'krone'),
    eingang = ctx.missions.get('krone')
  const [name, seite, tiefe] = zimmer[job.route % zimmer.length]
  const z = innenziel(r, seite < 0 ? -0.52 : 3.68, tiefe, 1, name + ' · 1. OG')
  const trupp = rettung(ctx, 1, 'Informant'),
    l = trupp.leute[0]
  const weg = []
  let alarm = false,
    entdeckt = 0,
    humvee,
    naechsteWahl = 0,
    naechsterWeg = 0,
    meldung = 0,
    schritt = 0,
    posten = [],
    warten = false
  const person = {
    ...ziel(z, 'Informant'),
    yaw: richtung(z, eingang),
    h: 1.66,
    eye: 1.2,
    hp: 100,
    hit(n) {
      if (!alarm || m.stufe !== 2 || !this.hp) return
      this.hp = Math.max(0, this.hp - Math.round(n))
      if (this.hp && ctx.time >= meldung) {
        meldung = ctx.time + 1.3
        ctx.toast('Informant unter Beschuss · ' + this.hp + ' %')
      }
    },
  }
  function angriff() {
    job.alarm = alarm = true
    naechsteWahl = ctx.time + 2
    ctx.dirty()
    const q = forward(eingang, r.yaw, -39)
    humvee = m.feind(q, 'Humvee')
    for (const i of [-1, 1]) m.wache(forward(q, r.yaw, 3, 4 * i), 'sturm')
    ctx.toast('Alarm · Verstärkung vor der Krone')
  }
  function start() {
    m.zeitSetzen(2, 'regen')
    job.treff ??= ziel(
      cars.space.place(
        eingang,
        (x, z) => ctx.floor.frei(x, z) && !ctx.netz.flaeche(x, z) && cars.space.clear(x, z),
        30,
        59,
      ) ?? eingang,
      'Treffpunkt',
    )
    if (m.stufe === 2) {
      // Nach dem Befreien am gleichen Ort und auf derselben Etage fortsetzen.
      const q = innenziel(r, 1.54, tiefe, 1)
      m.versetzen(eingang)
      Object.assign(p, { x: q.x, y: q.y, z: q.z, ebene: q.y, yaw: richtung(q, z), pitch: -0.05 })
      weg.push(ziel(p, 'Flur'))
    } else if (m.stufe === 1) m.versetzen(eingang, z)
    trupp.stellen(0, z, -richtung(z, innenziel(r, 1.55, tiefe, 1)), 0, m.stufe === 2 ? 0 : 0.7)
    for (const [x, d, n, k] of [
      [0, 3, 0, 'soldat'],
      [1.46, 9, 0, 'funker'],
      [1.5, 8, 1, 'sturm'],
      [1.36, 13.28, 1, 'soldat'],
    ]) {
      const q = innenziel(r, x, d, n)
      if (q && dist(q, z) > 1.55) {
        const u = m.wache(q, k)
        if (u) posten.push(u)
      }
    }
    if (job.alarm) angriff()
    else ctx.toast('Krone · ' + name + ' im ersten Stock')
  }
  function prompt() {
    if (m.stufe === 1 && m.bei(z, 2.1) && ctx.visible(augen(p), augen(z))) return 'Befreien'
  }
  function use() {
    weg.push(ziel(p, 'Flur'))
    naechsteWahl = ctx.time + 2
    m.weiter(2, 'Folge mir · Zu Fuss zum Treffpunkt')
  }
  // Nur eine Wache kann sich vom Spieler abwenden. Dazu muss der
  // Informant näher stehen oder als einziger ein freies Schussfeld bieten.
  // Der Treffer selbst wird erst beim Schuss gegen die aktuelle Deckung geprüft.
  function zielwahl() {
    if (!alarm || ctx.time < naechsteWahl) return
    naechsteWahl = ctx.time + 0.45
    const sichtbar = (u, d) =>
      u?.hp > 0 &&
      dist(u, person) < d &&
      (dist(u, person) + 0.35 < dist(u, p) || !ctx.visible(augen(u), augen(p))) &&
      ctx.visible(augen(u), augen(person))
    let naechste
    for (const u of m.army.storyAlive(m.tag)) {
      if (sichtbar(u, naechste ? dist(naechste, person) : 20)) naechste = u
    }
    if (naechste && naechste !== person.angreifer) {
      naechste.next = Math.max(naechste.next, ctx.time + 0.95)
      naechste.think = 0
      naechste.burst = 0
    }
    person.angreifer = naechste
    if (humvee) {
      const ziel = !naechste && sichtbar(humvee, 65) ? person : null
      if (ziel && !humvee.storyTarget) humvee.delay = Math.max(humvee.delay, 0.9)
      humvee.storyTarget = ziel
    }
  }
  function eskortieren(dt) {
    if (!person.hp) return m.verloren('Informant verloren')
    // Die tatsächlich gelaufene Spur enthält Türen, Treppen und Podeste.
    const a = l.platz,
      letzter = weg.at(-1) ?? a
    const luecke = dist(letzter, p)
    // Eine Seilfahrt oder Fahrzeugstrecke kann der Informant nicht zu Fuss nachlaufen.
    warten = luecke > 4 || Math.abs(letzter.y - p.y) > 2.25
    if (!warten && ctx.phase === 'foot' && !ctx.haken.fahrt && luecke > 0.13) weg.push(ziel(p, 'Weg'))
    if (weg.length > 2048) return m.verloren('Kontakt zum Informanten abgerissen')
    if (weg.length && (weg.length > 8 || dist(a, p) > 1.25 || warten)) {
      const { q, meter, blockiert } = folge(ctx, a, weg, dt * 3.7, true)
      if (meter > 0) {
        schritt += meter * 3.35
        person.yaw = richtung(a, q)
        trupp.stellen(0, q, -person.yaw, Math.sin(schritt))
        Object.assign(person, q)
      }
      if (blockiert && ctx.time >= naechsterWeg) {
        // Ein umgestellter Wagen oder eine abgekürzte Ecke darf die
        // durchgehende Spur hinter der Engstelle nicht unbrauchbar machen.
        naechsterWeg = ctx.time + 0.48
        if (!anschluss(ctx, r, q, weg)) {
          weg.length = 0
          warten = true
        }
      }
    } else if (l.schritt !== schritt) {
      l.schritt = schritt
      trupp.stellen(0, a, -richtung(a, p))
    }
    zielwahl()
    if (
      !warten &&
      m.bei(job.treff, 5) &&
      dist(person, job.treff) < 6 &&
      Math.abs(person.y - job.treff.y) < 2.4
    )
      m.fertig(
        'Informant evakuiert · ' +
          (alarm ? 'Alarm ausgelöst' : 'unentdeckt geblieben') +
          '. Er meldet Panzer auf dem Weg zum Werkhof.',
        1,
      )
  }
  function update(dt) {
    if (!m.stufe && dist(p, eingang) < 20 && ctx.phase === 'foot') m.weiter(1, '1. OG · Zimmer ' + name)
    if (!alarm && m.stufe) {
      const wachen = posten.filter((u) => u.hp > 0 && u.see)
      entdeckt = wachen.length ? entdeckt + dt : 0
      if (entdeckt > 1.4 || wachen.some((u) => ctx.time - u.shot < 0.8)) angriff()
    }
    if (m.stufe === 2) eskortieren(dt)
  }
  return {
    start,
    update,
    prompt,
    use,
    schutzperson: () => (alarm && m.stufe === 2 && person.hp ? person : null),
    stop() {
      if (humvee) humvee.storyTarget = null
      person.angreifer = null
      trupp.stop()
    },
    objective: () =>
      !m.stufe
        ? eingang
        : m.stufe === 1
          ? z
          : warten
            ? ziel(weg.at(-1) ?? l.platz, 'Wieder anschliessen')
            : job.treff,
    title: () => (!m.stufe ? 'Zur Krone' : m.stufe === 1 ? 'Informant · ' + name : 'Zu Fuss zum Treffpunkt'),
    status: () =>
      warten
        ? 'Zum Informanten zurück'
        : m.stufe === 2
          ? 'Informant ' + person.hp + ' % · ' + Math.ceil(dist(l.platz, p)) + ' m'
          : (alarm ? 'Alarm' : '1. OG') + ' · ' + name,
    progress: () => [0.05, 0.35, 0.74][m.stufe],
  }
}

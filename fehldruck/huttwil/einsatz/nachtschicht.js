import { dist } from './auftraege.js'
import { ziel, grad, richtung, rettung, innenziel, augen } from './kapitel.js'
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
    gefahr = 0,
    gesund = 100,
    posten = [],
    warten = false
  function angriff() {
    alarm = true
    const q = forward(eingang, r.yaw, -39)
    m.feind(q, 'Humvee')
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
    job.alarm = alarm
    m.weiter(2, 'Folge mir · Zu Fuss zum Treffpunkt')
  }
  function eskortieren(dt) {
    // Die tatsächlich gelaufene Spur enthält Türen, Treppen und Podeste.
    const a = l.platz,
      letzter = weg.at(-1) ?? a
    const luecke = dist(letzter, p)
    // Eine Seilfahrt oder Fahrzeugstrecke kann der Informant nicht zu Fuss nachlaufen.
    warten = luecke > 4 || Math.abs(letzter.y - p.y) > 2.25
    if (!warten && ctx.phase === 'foot' && !ctx.haken.fahrt && luecke > 0.32) weg.push(ziel(p, 'Weg'))
    if (weg.length > 1024) return m.verloren('Kontakt zum Informanten abgerissen')
    if (weg.length && (weg.length > 3 || dist(a, p) > 1.35)) {
      const b = weg[0],
        t = grad((3.7 * dt) / Math.max(0.01, Math.hypot(dist(a, b), a.y - b.y)))
      trupp.stellen(
        0,
        { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t },
        -richtung(a, b),
        Math.sin(ctx.time * 11),
      )
      if (t === 1) weg.shift()
    }
    if (alarm && m.feinde().some((u) => u.see && dist(u, a) < 13 && ctx.visible(augen(u), augen(a)))) {
      gefahr += dt
      if (gefahr > 3) {
        gesund -= 20
        gefahr = 0
        if (!gesund) return m.verloren('Informant verloren')
        ctx.toast('Informant unter Beschuss · ' + gesund + ' %')
      }
    } else gefahr = 0
    if (!warten && m.bei(job.treff, 5) && dist(a, job.treff) < 6 && Math.abs(a.y - job.treff.y) < 2.4)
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
    stop: trupp.stop,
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
          ? 'Informant ' + gesund + ' % · ' + Math.ceil(dist(l.platz, p)) + ' m'
          : (alarm ? 'Alarm' : '1. OG') + ' · ' + name,
    progress: () => [0.05, 0.35, 0.74][m.stufe],
  }
}

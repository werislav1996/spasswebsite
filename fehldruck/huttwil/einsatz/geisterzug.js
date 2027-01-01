import { gueterzug } from './gueterwagen.js'
import { soldierActor } from './soldatentreffer.js'
import { ziel, grad } from './kapitel.js'
import { forward } from './fahrzeuge-raum.js'
import { dist } from './auftraege.js'

const grenze = 1530,
  tempo = 10.5,
  // Vom Dach sind es noch 40 m und vier Wachen bis zum Bremspult.
  mindestzeit = 30
export function geisterzug(m) {
  const { ctx, job, cars, p, tag } = m
  const zug = gueterzug(ctx),
    wachen = []
  let heli,
    folge,
    abgesetzt,
    dachErreicht,
    stopp = false,
    speed = tempo
  function start() {
    ctx.zug = zug
    // Nur alte Spielstände ohne Gleisposition nutzen noch ihren bisherigen Einstieg.
    const dach = job.dach ?? { station: 593, s: 25, x: 0 }
    zug.fahren([116, dach.station, job.halt][m.stufe])
    abgesetzt = !!m.stufe
    dachErreicht = !!m.stufe
    zug.stand.fest = !abgesetzt
    zug.stand.s = [-3, dach.s, 64][m.stufe]
    zug.stand.x = m.stufe === 1 ? dach.x : 0
    const q = zug.ort(zug.stand.s, zug.stand.x)
    const yaw = zug.wagen(zug.stand.s).yaw
    m.versetzen(q)
    Object.assign(p, q, { yaw, pitch: -0.12 })
    if (!m.stufe) {
      heli = cars.storyVehicle({ ...q, y: q.y + 14, yaw }, 'UH60', tag, 'flyby')
      p.y += 13
      p.pitch = -0.78
      heli.openFor = 6
      ctx.toast('Rutsche aufs Zugende · Vorwärts bis zur Lok')
    }
    if (m.stufe === 2) {
      stopp = true
      speed = 0
    }
    for (const [s, x, art] of [
      [7, 0.74, 'soldat'],
      [16, -0.55, 'sturm'],
      [36, 0.61, 'mg'],
      [47, -0.77, 'soldat'],
      [57, 0.68, 'sturm'],
      [63, -0.5, 'funker'],
    ]) {
      if (m.stufe === 2 || (m.stufe === 1 && s < 25)) continue
      const ort = zug.ort(s, x)
      const u = m.wache({ ...ort, wagen: true }, art)
      if (u) {
        u.yaw = -zug.wagen(s).yaw + Math.PI
        u.stunnedUntil = ctx.time + (m.stufe ? 1.25 : 5.1)
        wachen.push({ u, s, x, ort })
      }
    }
    ctx.airSound?.cue?.('railPoints')
  }
  function drive(dt) {
    if (stopp) speed = Math.max(0, speed - 3 * dt)
    const stand = zug.stand
    zug.tragen(p, zug.station + speed * dt)
    if (!abgesetzt) {
      const q = zug.ort(stand.s)
      const yaw = zug.wagen(stand.s).yaw
      Object.assign(heli, forward(q, yaw, 2, 2), { yaw, y: q.y + 14, speed })
      p.y = q.y + 13 * (1 - grad(m.zeit / 4.2))
      ctx.shieldUntil = ctx.time + 1.6
      if (m.zeit >= 4.2) {
        abgesetzt = true
        stand.fest = false
        heli.home = ziel(heli, 'Absetzen')
        heli.mode = 'depart'
        heli.age = 0
        p.pitch = -0.09
      }
    }
    // Die Geschwindigkeit der Plattform ist kein zusätzlicher Trefferimpuls.
    for (const w of wachen) {
      const q = zug.ort(w.s, w.x),
        u = w.u
      const delta = { x: q.x - w.ort.x, y: q.y - w.ort.y, z: q.z - w.ort.z }
      if (u.hp) Object.assign(u, q)
      else {
        const e = soldierActor(u, ctx.time),
          b = e.bodyFall
        for (const teil of [u, e, ...(b?.nodes ?? b?.simple ?? [])]) {
          teil.x += delta.x
          teil.y += delta.y
          teil.z += delta.z
        }
      }
      w.ort = q
    }
    if (folge?.hp) folge.home = ziel(p, 'Zug')
    ctx.airSound?.loop?.('railRun', speed * 0.038, 0, 0.12, 5400, 0.54 + speed * 0.05, 'geisterzug')
  }
  function update() {
    if (!abgesetzt) return
    if (zug.station >= grenze && !stopp) return m.verloren('Der Zug hat Huttwil verlassen')
    if (!dachErreicht && zug.stand.s >= 24) {
      dachErreicht = true
      // Bei sehr später Ankunft kann der Zug noch gebremst werden. Für einen
      // erneuten Versuch bleibt dann der frühere, spielbare Einstieg bestehen.
      if (grenze - zug.station >= mindestzeit * tempo) {
        job.dach = { station: zug.station, s: zug.stand.s, x: zug.stand.x }
        m.weiter(1)
      }
    }
    if (dachErreicht && !folge && !stopp) {
      folge = m.feind(forward(p, zug.wagen(zug.stand.s).yaw, -24, 72), 'Apache')
      ctx.toast(
        m.stufe === 1
          ? 'Kontrollpunkt · Apache am Zug · Deckung im Güterwagen'
          : 'Apache am Zug · Zu wenig Zeit für einen neuen Kontrollpunkt',
      )
    }
    if (m.stufe !== 2 && stopp && speed === 0) {
      job.halt = zug.station
      if (folge?.hp) {
        folge.mode = 'depart'
        folge.age = 0
      }
      m.weiter(2, 'Zug gestoppt · Gelbe Kiste im Wagen hinter der Lok sichern')
      ctx.airSound?.cue?.('coupler')
    }
  }
  function prompt() {
    if (ctx.phase !== 'foot' || ctx.arsenal.remote || !abgesetzt) return
    if (dachErreicht && !stopp && zug.stand.s > 64 && !wachen.some((w) => w.s >= 57 && w.u.hp > 0))
      return 'Bremsen'
    if (m.stufe === 2 && dist(p, zug.ort(49.2, 0.91)) < 2.3) return 'Sichern'
  }
  function use() {
    if (m.stufe === 2) {
      m.fertig('Güterzug gestoppt und Frachtbrief gefunden. Die Lieferung ist für die Spinnerei bestimmt.')
    } else {
      stopp = true
      ctx.airSound?.cue?.('airValve')
      ctx.toast('Bremsen angelegt')
    }
  }
  function stop() {
    ctx.airSound?.loop?.('railRun', 0, 0, 0.12, 5400, 1, 'geisterzug')
    delete ctx.zug
    zug.stop()
    m.versetzen(p)
  }
  return {
    start,
    stop,
    drive,
    update,
    prompt,
    use,
    objective: () =>
      m.stufe === 2 ? ziel(zug.ort(49.2, 0.91), 'Ladung') : ziel(zug.ort(66.8), 'Lok · Bremse'),
    title: () =>
      !abgesetzt
        ? 'Absetzen aufs Zugende'
        : m.stufe === 2
          ? 'Gelbe Kiste sichern'
          : stopp
            ? 'Bremsweg'
            : zug.stand.s >= 57
              ? 'Lok sichern und bremsen'
              : 'Über die Wagen zur Lok',
    status: () =>
      stopp
        ? speed
          ? 'Bremsen'
          : 'Zur gelben Kiste'
        : (zug.stand.s >= 57 ? 'Lok sichern' : 'Zur Lok') +
          ' · ' +
          Math.ceil((grenze - zug.station) / tempo) +
          ' s',
    progress: () => (m.stufe === 2 ? 0.9 : 0.76 * grad(zug.stand.s / 66)),
  }
}

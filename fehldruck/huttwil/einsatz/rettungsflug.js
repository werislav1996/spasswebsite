import { dist } from './auftraege.js'
import { forward } from './fahrzeuge-raum.js'
import { ziel, richtung, grad, rettung } from './kapitel.js'

export function rettungsflug(m) {
  const { ctx, job, tag, cars, p } = m
  let wrack, heli, trupp, abwehr, stopp
  const orte = ['campus', 'landi', 'flyer', 'schuerch']
  function start() {
    if (!job.ort) {
      for (let i = 0; i < orte.length; i++) {
        const ort = ctx.missions.get(orte[(i + job.route) % orte.length])
        const a = m.platz(ort)
        const b = a && m.platz(a, a)
        if (!b) continue
        job.ort = ziel(a, 'Absturzstelle · ' + ort.name)
        job.landeplatz = b
        break
      }
    }
    if (!job.ort) return false
    const { ort: a, landeplatz: b } = job
    const yaw = richtung(a, b),
      blick = forward(a, yaw, 34, 18)
    trupp = rettung(ctx, 2, 'Pilot')
    const q = forward(a, yaw, m.stufe ? 0 : -31)
    wrack = cars.storyVehicle({ ...q, y: a.y + (m.stufe ? 0 : 27), yaw }, 'UH60', tag, 'flyby')
    if (!m.stufe) {
      delete job.kontakt
      m.versetzen(blick, wrack)
      ctx.toast('Notruf · Falke 2 verliert den Antrieb')
      wrack.speed = 7
    } else {
      cars.damage(wrack, wrack.maxHp * 4)
      m.versetzen(forward(a, yaw, 10, 5), b)
      verteidigen()
    }
  }
  function bereit() {
    const yaw = richtung(wrack, job.landeplatz)
    for (let i = 0; i < 2; i++) {
      const q = forward(wrack, yaw, 6, i ? 1.3 : -1.3)
      q.y = ctx.height(q.x, q.z)
      trupp.stellen(i, q, -yaw, 0, 0.6)
    }
    job.kontakt = ziel(trupp.leute[0].platz, 'Piloten')
  }
  function verteidigen() {
    bereit()
    abwehr = true
    const b = job.landeplatz
    const yaw = richtung(job.ort, b)
    m.feind(forward(b, yaw, 56, 26), 'Mi8', true)
    for (const [i, k] of ['mg', 'sturm', 'soldat'].entries()) m.wache(forward(b, yaw, 36 + i * 3, -25), k)
    if (m.stufe === 2) anflug()
  }
  function anflug() {
    heli = cars.storyVehicle(job.landeplatz, 'UH60', tag, 'arrival')
  }
  function update(dt) {
    if (!m.stufe) {
      if (wrack.hp) {
        Object.assign(wrack, forward(wrack, wrack.yaw, 7 * dt))
        if (m.zeit >= 2.1) cars.damage(wrack, wrack.maxHp * 4)
      }
      if (wrack.mode === 'wreck' && !job.kontakt) {
        bereit()
        ctx.toast('Zwei Überlebende · Zu Fuss zu den Piloten')
      }
      if (job.kontakt && m.bei(job.kontakt, 4)) {
        m.weiter(1, 'Piloten gefunden · Landezone 24 Sekunden halten')
        verteidigen()
      }
    } else if (m.stufe === 1) {
      if (m.zeit >= 24 && dist(p, job.ort) < 90) {
        m.weiter(2, 'Rettung im Anflug · Einstieg decken')
        anflug()
      }
    } else {
      if (!heli.hp) return m.verloren('Rettungsheli ausgefallen')
      if (heli.mode === 'park' && trupp.einsteigen(heli, dt)) {
        stopp ??= ctx.time
        if (ctx.time - stopp > 1.9) {
          heli.home = ziel(heli, 'Rettung')
          heli.mode = 'depart'
          heli.age = 0
          ctx.toast('Beide Piloten an Bord · Abflug sichern')
        }
      }
      if (heli.mode === 'depart') {
        trupp.einsteigen(heli, dt)
        if (heli.age > 4 || heli.remove)
          m.fertig(
            'Beide Piloten sind in Sicherheit. Der Flugschreiber verweist auf einen Informanten im Hotel Krone.',
            2,
          )
      }
    }
  }
  return {
    start,
    update,
    stop() {
      trupp?.stop()
    },
    objective: () => (!abwehr ? (job.kontakt ?? ziel(wrack, 'Falke 2')) : ziel(job.landeplatz, 'Landezone')),
    title: () =>
      !abwehr
        ? job.kontakt
          ? 'Die Piloten erreichen'
          : 'Falke 2 im Blick behalten'
        : !heli
          ? 'Landezone halten'
          : heli.mode === 'depart'
            ? 'Abflug sichern'
            : 'Rettungsteam decken',
    status: () =>
      !abwehr
        ? job.kontakt
          ? '2 Überlebende'
          : 'Notruf'
        : !heli
          ? dist(p, job.ort) > 90
            ? 'Zurück zum Wrack'
            : Math.max(0, Math.ceil(24 - m.zeit)) + ' s'
          : trupp.anBord + '/2 an Bord',
    progress: () =>
      !abwehr
        ? job.kontakt
          ? 0.2
          : 0.08
        : !heli
          ? 0.3 + 0.35 * grad(m.zeit / 24)
          : 0.68 + 0.14 * trupp.anBord,
  }
}

import { byDistance } from './auftraege.js'
import { ziel, grad } from './kapitel.js'
import { forward } from './fahrzeuge-raum.js'
import { fuhrpark } from './fahrzeuge-modelle.js'

export function stahlgewitter(m) {
  const { ctx, job, cars, tag, p } = m
  let eigen,
    ziele = [],
    nachhut = false
  const hof = ctx.missions.get('werkhof')
  function welle(zweite) {
    const ort = job.stand
    const seitlich = job.route % 2 ? 1 : -1
    ziele = []
    for (const [typ, d, s] of zweite
      ? [
          ['Steinbock', 103, 28],
          ['BTR80', 79, -53],
        ]
      : [
          ['BTR80', 77, 20],
          ['Steinbock', 114, -14],
        ]) {
      const q = forward(ort, ort.yaw, d, s * seitlich)
      const v = cars.storyColumn(q, typ, tag)
      if (v) ziele.push(v)
    }
    if (zweite) {
      const q = forward(ort, ort.yaw, -99, 60)
      const heli = m.feind(q, 'Apache')
      heli.home = ziel(ort, 'Werkhof')
      ziele.push(heli)
    }
    if (!ziele.length) ziele.push(m.feind(forward(ort, ort.yaw, 98), 'Apache'))
    for (const v of ziele) v.spotted = ctx.time + 6
    nachhut = zweite
  }
  function start() {
    job.stand ??= cars.space.park(hof, fuhrpark.Steinbock)
    if (!job.stand) return false
    m.versetzen(hof)
    if (!job.verloren) {
      eigen = cars.storyVehicle(job.stand, 'Steinbock', tag, 'park', true)
      eigen.hp = job.zustand ?? eigen.maxHp
    }
    welle(!!m.stufe)
    ctx.toast(
      eigen
        ? 'Werkhof · Sitz wechseln für Kanone, MG und Wärmebild'
        : 'Steinbock verloren · Ausrüstung im Tablet',
    )
  }
  function update() {
    ziele = ziele.filter((v) => v.hp > 0 && !v.remove)
    if (ziele.length) return
    if (!nachhut) {
      job.verloren = !eigen?.hp
      if (eigen?.hp) job.zustand = Math.max(Math.round(eigen.maxHp * 0.55), eigen.hp)
      m.weiter(1, 'Zweite Kolonne · Kampfheli im Anflug')
      welle(true)
    } else
      m.fertig(
        'Beide Kolonnen gestoppt. ' +
          (eigen?.hp ? 'Der Steinbock ist einsatzbereit.' : 'Der Steinbock ging verloren.') +
          ' Der Flugkorridor ist frei.',
      )
  }
  return {
    start,
    update,
    objective: () => {
      const q = [...ziele].sort(byDistance(p))[0]
      return q ? ziel(q, q.name) : hof
    },
    title: () => (nachhut ? 'Zweite Kolonne und Apache stoppen' : 'Vorstoss auf den Werkhof stoppen'),
    status: () => (nachhut ? '2/2' : '1/2') + ' · ' + ziele.length + ' Ziele',
    progress: () => (nachhut ? 0.5 : 0) + 0.5 * grad(1 - ziele.length / (nachhut ? 3 : 2)),
  }
}
